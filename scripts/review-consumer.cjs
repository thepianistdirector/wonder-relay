"use strict";

const { bodyHash, decide, full, ownerRecords } = require("./review-bound.cjs");
const { verifiedHistory } = require("./review-history.cjs");

// The conversation is mutable. A previous review-bound result can veto
// missing evidence on this PR and head, but can never supply a vote.
const marked = (body) =>
  typeof body === "string" && body.trimStart().startsWith("<!-- review-bound v1 -->");
const removed = (number) => "Owner receipt removed on PR #" + number;
function changedReceipt(payload, actor) {
  const { action, comment, changes } = payload;
  if (comment?.user?.id !== actor.id || !["edited", "deleted"].includes(action)) return false;
  return (
    marked(comment.body) ||
    marked(changes?.body?.from) ||
    (action === "edited" && typeof changes?.body?.from !== "string") ||
    typeof comment.body !== "string"
  );
}

function checkpoint(number, rows) {
  return "Owner records #" + number + " " + rows.length + " " + bodyHash(JSON.stringify(rows));
}

async function checkContinuity(github, repo, number, head, rows) {
  const statuses = await github.paginate(github.rest.repos.listCommitStatusesForRef, {
    ...repo,
    ref: head,
    per_page: 100,
  });
  if (!Array.isArray(statuses)) throw Error("Missing status history");
  for (const status of statuses) {
    if (status.context !== "review-bound") continue;
    if (!status.creator?.login) throw Error("Missing status provenance");
    if (status.creator.login !== "github-actions[bot]") continue;
    const label = status.description;
    if (label === removed(number)) throw Error("Owner receipt was removed");
    const prefix = "Owner records #" + number + " ";
    if (!label?.startsWith(prefix)) continue;
    const count = Number(label.slice(prefix.length).split(" ")[0]);
    if (
      !Number.isSafeInteger(count) ||
      count < 1 ||
      count > rows.length ||
      checkpoint(number, rows.slice(0, count)) !== label
    )
      throw Error("Owner receipt history changed");
  }
}

// A deletion can precede the first run or a queued webhook can be superseded.
// GitHub does not expose the deleted body. A deletion by an unknown author
// or of an owner's comment during the evidence window must block reuse.
async function checkDeletions(github, repo, number, since) {
  const query = `query($owner:String!, $repo:String!, $number:Int!, $after:String) {
   repository(owner:$owner,name:$repo) {
     pullRequest(number:$number) {
       timelineItems(first:100,after:$after,itemTypes:[COMMENT_DELETED_EVENT]) {
         nodes { ... on CommentDeletedEvent { createdAt deletedCommentAuthor { login } } }
         pageInfo { hasNextPage endCursor }
       }
     }
   }
 }`;
  let after = null;
  const seen = new Set();
  do {
    const data = await github.graphql(query, { ...repo, number, after });
    const { nodes, pageInfo } = data.repository.pullRequest.timelineItems;
    if (!Array.isArray(nodes) || typeof pageInfo.hasNextPage !== "boolean")
      throw Error("Incomplete deletion history");
    for (const event of nodes) {
      const date = Date.parse(event.createdAt);
      const login = event.deletedCommentAuthor?.login;
      if (
        !Number.isFinite(date) ||
        (date >= since && (!login || login.toLowerCase() === repo.owner.toLowerCase()))
      )
        throw Error("Cannot exclude a missing withdrawal");
    }
    if (!pageInfo.hasNextPage) return;
    after = pageInfo.endCursor;
    if (typeof after !== "string" || !after || seen.has(after))
      throw Error("Invalid deletion cursor");
    seen.add(after);
  } while (true);
}

async function consume({ github, context, core, number, trusted, archive }) {
  const { owner, repo } = context.repo;
  const repository = context.payload.repository;
  const project = owner + "/" + repo;
  const actor = repository.owner;
  if (
    !["issue_comment", "workflow_run"].includes(context.eventName) ||
    (context.eventName === "issue_comment" &&
      (!context.payload.issue?.pull_request || context.payload.issue.number !== number)) ||
    context.ref !== "refs/heads/" + repository.default_branch ||
    repository.full_name !== project ||
    actor.login !== owner ||
    !Number.isSafeInteger(actor.id) ||
    actor.id <= 0 ||
    !Number.isSafeInteger(number) ||
    number <= 0
  )
    throw Error("Expected the default-branch consumer");
  const { pulls, repos, issues } = github.rest;
  const get = async () => (await pulls.get({ owner, repo, pull_number: number })).data;
  const branch = async (name) =>
    (await repos.getBranch({ owner, repo, branch: name })).data.commit.sha;
  const comments = () =>
    github.paginate(issues.listComments, { owner, repo, issue_number: number, per_page: 100 });
  const compare = async (left, right) => {
    if (!full(left) || !full(right)) throw Error("Invalid revision");
    return (
      await repos.compareCommitsWithBasehead({
        owner,
        repo,
        basehead: left + "..." + right,
        per_page: 1,
      })
    ).data;
  };
  const pr = await get();
  if (pr.state !== "open" || pr.merged) return;
  const head = pr.head.sha;
  if (!full(head) || pr.number !== number) throw Error("Invalid pull request");
  let mutation =
    context.eventName === "issue_comment" && changedReceipt(context.payload, actor);
  let result, rows;
  try {
    if (
      !full(context.sha) ||
      (await branch(repository.default_branch)) !== context.sha ||
      pr.base.repo.full_name !== project ||
      !Number.isSafeInteger(pr.user.id) ||
      pr.user.id <= 0
    )
      throw Error("Invalid policy or PR origin");
    // GitHub can cache an older base.sha on stacked pulls.
    const base = await branch(pr.base.ref);
    const mergeBase = (await compare(base, head)).merge_base_commit.sha;
    if (!full(mergeBase)) throw Error("Missing merge base");
    const file = await repos.getContent({
      owner,
      repo,
      path: ".github/review-models.json",
      ref: base,
    });
    const target = JSON.parse(Buffer.from(file.data.content, "base64").toString("utf8")).models;
    const records = await comments();
    // The create webhook may already be stale when its queued job starts.
    const { action, comment } = context.payload;
    if (
      context.eventName === "issue_comment" &&
      action === "created" &&
      comment?.user?.id === actor.id &&
      marked(comment.body) &&
      !records.some(
        (c) => c.id === comment.id && c.user?.id === actor.id && c.body === comment.body,
      )
    )
      mutation = true;
    const input = {
      pr: { ...pr, base: { ...pr.base, sha: base } },
      owner: actor,
      comments: records,
      mergeBase,
      trusted,
      target,
    };
    rows = [...ownerRecords(records, actor)];
    const evidence = JSON.stringify(rows);
    result = decide(input);
    if (result.fixed) {
      const history = result.fixed.history;
      for (const [i, row] of history.entries()) {
        const successor = history[i + 1]?.reviewed_sha ?? head;
        if (
          (await compare(row.base_sha, row.reviewed_sha)).merge_base_commit.sha !==
            row.merge_base_sha ||
          (await compare(row.reviewed_sha, successor)).merge_base_commit.sha !==
            row.reviewed_sha
        )
          throw Error("Unverified review history");
      }
    }
    if (
      result.state === "failure" &&
      (await verifiedHistory({
        ...input,
        archive,
        compare,
        getCommit: async (ref) => (await repos.getCommit({ owner, repo, ref })).data,
      }))
    ) {
      result = {
        state: "success",
        reason: "Verified archived Opus review and supplemental evidence for this candidate",
      };
    }
    if (mutation) throw Error("Owner receipt was removed");
    if (result.state !== "failure") {
      // Start at the first owner record for this head or its archived review.
      const relevant = new Set([head]);
      if (archive?.pulls?.[number]?.candidate === head) {
        const last = rows.at(-1)?.[1];
        if (last?.kind === "builder_correction")
          for (const step of last.rounds) relevant.add(step.head_sha);
      }
      const first = rows.find(([, v]) => relevant.has(v.head_sha))?.[0];
      const since = Date.parse(records.find((c) => c.id === first)?.created_at);
      if (!Number.isFinite(since)) throw Error("Missing evidence window");
      ownerRecords(records, actor, first);
      await checkContinuity(github, context.repo, number, head, rows);
      await checkDeletions(github, context.repo, number, since);
      const open = await github.paginate(pulls.list, {
        owner,
        repo,
        state: "open",
        per_page: 100,
      });
      const matches = open.filter((p) => p.head.sha === head);
      if (
        matches.length !== 1 ||
        matches[0].number !== number ||
        (await branch(repository.default_branch)) !== context.sha ||
        (await branch(pr.base.ref)) !== base ||
        JSON.stringify([...ownerRecords(await comments(), actor, first)]) !== evidence
      )
        throw Error("Ambiguous or changed evidence");
    }
    const latest = await get();
    if (latest.state !== "open" || latest.merged || latest.head.sha !== head) return;
    if (
      latest.base.sha !== pr.base.sha ||
      latest.base.ref !== pr.base.ref ||
      latest.base.repo.full_name !== project ||
      latest.user.id !== pr.user.id ||
      latest.body !== pr.body ||
      latest.head.repo?.full_name !== pr.head.repo?.full_name
    )
      throw Error("PR changed during verification");
  } catch {
    result = {
      state: "failure",
      reason: "Could not verify the current PR, merge base or review history",
    };
  }
  // Keep one status. Preserve the preflight ticket verbatim. For a blocked
  // decision, retain only the count and digest of the observed owner prefix.
  let description = result.reason;
  if (mutation) description = removed(number);
  else if (
    rows?.length &&
    (result.state === "failure" || (result.state === "pending" && result.fixed))
  )
    description = checkpoint(number, rows);
  await repos.createCommitStatus({
    owner,
    repo,
    sha: head,
    context: "review-bound",
    state: result.state,
    description: description.slice(0, 140),
    target_url: "https://github.com/" + project + "/actions/runs/" + context.runId,
  });
  if (result.state === "failure") core.setFailed(result.reason);
}
module.exports = { consume };
