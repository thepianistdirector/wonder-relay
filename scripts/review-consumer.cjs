"use strict";

const { decide, full, ownerRecords } = require("./review-bound.cjs");
const { verifiedHistory } = require("./review-history.cjs");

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
  let result;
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
    const input = {
      pr: { ...pr, base: { ...pr.base, sha: base } },
      owner: actor,
      comments: records,
      mergeBase,
      trusted,
      target,
    };
    const snapshot = (rows) => JSON.stringify([...ownerRecords(rows, actor)]);
    const evidence = snapshot(records);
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
    if (result.state !== "failure") {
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
        snapshot(await comments()) !== evidence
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
  await repos.createCommitStatus({
    owner,
    repo,
    sha: head,
    context: "review-bound",
    state: result.state,
    description: result.reason.slice(0, 140),
    target_url: "https://github.com/" + project + "/actions/runs/" + context.runId,
  });
  if (result.state === "failure") core.setFailed(result.reason);
}
module.exports = { consume };
