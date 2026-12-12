"use strict";
const { execFileSync } = require("node:child_process");
const {
  record,
  identity,
  matchesBuilder,
  inScope,
  ticket,
  full,
} = require("./review-bound.cjs");
const root = "thepianistdirector/wonder-relay";

function preflight(read, number, commentId) {
  const requireCheck = (ok, why) => {
    if (!ok) throw Error(why);
  };
  requireCheck(
    [number, commentId].every((n) => Number.isSafeInteger(n) && n > 0),
    "Expected a PR number and owner preflight comment ID",
  );
  const repo = read("");
  requireCheck(repo.full_name === root, "Unexpected repository");
  const pr = read("/pulls/" + number);
  requireCheck(
    pr.number === number && pr.state === "open" && full(pr.head.sha) && full(pr.base.sha),
    "Missing open PR",
  );
  const mergeBase = read("/compare/" + pr.base.sha + "..." + pr.head.sha).merge_base_commit.sha;
  const comment = read("/issues/comments/" + commentId);
  requireCheck(
    comment.id === commentId &&
      comment.issue_url === "https://api.github.com/repos/" + root + "/issues/" + number,
    "Wrong receipt path",
  );
  const plan = record(comment, repo.owner);
  requireCheck(
    full(mergeBase) &&
      inScope(plan, pr, mergeBase) &&
      plan.verdict === "PREFLIGHT" &&
      matchesBuilder(plan, identity(pr)),
    "Missing or stale owner plan",
  );
  const workflow = read("/actions/workflows/review-bound.yml");
  requireCheck(
    workflow.state === "active" && workflow.path === ".github/workflows/review-bound.yml",
    "Reader inactive",
  );
  const status = read("/commits/" + pr.head.sha + "/status").statuses.find(
    (item) => item.context === "review-bound",
  );
  // Only the installed consumer can acknowledge this exact owner plan.
  requireCheck(
    status?.creator?.login === "github-actions[bot]" &&
      status.state === "pending" &&
      status.description === ticket(comment),
    "No matching live model and receipt check",
  );
  const prefix = "https://github.com/" + root + "/actions/runs/";
  const runId = String(status.target_url).slice(prefix.length);
  requireCheck(
    status.target_url === prefix + runId && /^[1-9][0-9]*$/.test(runId),
    "Invalid run URL",
  );
  const run = read("/actions/runs/" + runId);
  const tip = read("/commits/" + encodeURIComponent(repo.default_branch)).sha;
  requireCheck(
    full(tip) &&
      run.head_sha === tip &&
      run.conclusion === "success" &&
      run.event === "issue_comment" &&
      run.workflow_id === workflow.id &&
      String(run.id) === runId,
    "Consumer has not processed the plan on the current default branch",
  );
  return {
    pr: number,
    head: pr.head.sha,
    base: pr.base.sha,
    mergeBase,
    round: plan.round,
    reviewers: plan.reviewers,
  };
}
module.exports = { preflight };
if (require.main === module) {
  try {
    const read = (path) =>
      JSON.parse(
        execFileSync("gh", ["api", "--hostname", "github.com", "repos/" + root + path], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        }),
      );
    console.log(
      JSON.stringify(preflight(read, Number(process.argv[2]), Number(process.argv[3]))),
    );
  } catch (err) {
    console.error("Audit blocked.", err.status ? "GitHub read failed." : err.message);
    process.exitCode = 1;
  }
}
