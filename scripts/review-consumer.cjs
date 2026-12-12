"use strict";

const { decide, full } = require("./review-bound.cjs");

async function consume({ github, context, core, number, trusted }) {
  const { owner, repo } = context.repo;
  const repository = context.payload.repository;
  if (
    !["issue_comment", "workflow_run"].includes(context.eventName) ||
    context.ref !== "refs/heads/" + repository.default_branch ||
    repository.full_name !== owner + "/" + repo ||
    !Number.isSafeInteger(number)
  )
    throw Error("Expected the default-branch consumer");
  const get = async () =>
    (await github.rest.pulls.get({ owner, repo, pull_number: number })).data;
  const pr = await get();
  if (pr.state !== "open") return;
  const head = pr.head.sha;
  const base = pr.base.sha;
  if (!full(head) || !full(base) || pr.number !== number) throw Error("Invalid pull request");
  const compare = async (left, right) => {
    if (!full(left) || !full(right)) throw Error("Invalid revision");
    const result = await github.rest.repos.compareCommitsWithBasehead({
      owner,
      repo,
      basehead: left + "..." + right,
      per_page: 1,
    });
    return result.data.merge_base_commit.sha;
  };
  const status = async (state, reason) => {
    await github.rest.repos.createCommitStatus({
      owner,
      repo,
      sha: head,
      context: "review-bound",
      state,
      description: reason.slice(0, 140),
      target_url: "https://github.com/" + owner + "/" + repo + "/actions/runs/" + context.runId,
    });
  };
  // Supersede any previous green result before reading mutable evidence.
  await status("pending", "Checking owner receipts");
  let result;
  try {
    const mergeBase = await compare(base, head);
    const file = await github.rest.repos.getContent({
      owner,
      repo,
      path: ".github/review-models.json",
      ref: base,
    });
    const target = JSON.parse(Buffer.from(file.data.content, "base64").toString("utf8")).models;
    const comments = await github.paginate(github.rest.issues.listComments, {
      owner,
      repo,
      issue_number: number,
      per_page: 100,
    });
    result = decide({ pr, owner: repository.owner, comments, mergeBase, trusted, target });
    if (result.fixed) {
      const history = result.fixed.history;
      for (const [i, row] of history.entries()) {
        const successor = history[i + 1]?.reviewed_sha ?? head;
        if (
          (await compare(row.base_sha, row.reviewed_sha)) !== row.merge_base_sha ||
          (await compare(row.reviewed_sha, successor)) !== row.reviewed_sha
        )
          throw Error("Unverified review history");
      }
    }
    const latest = await get();
    if (
      latest.state !== "open" ||
      latest.head.sha !== head ||
      latest.base.sha !== base ||
      latest.base.ref !== pr.base.ref ||
      latest.body !== pr.body
    )
      throw Error("PR changed during verification");
  } catch {
    result = {
      state: "failure",
      reason: "Could not verify the current PR, merge base or review history",
    };
  }
  await status(result.state, result.reason);
  if (result.state === "failure") core.setFailed(result.reason);
}
module.exports = { consume };
