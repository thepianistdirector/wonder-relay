"use strict";
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { execFileSync } = require("node:child_process");
const {
  record,
  decide,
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
  requireCheck(
    repo.full_name === root &&
      repo.default_branch === "main" &&
      Number.isSafeInteger(repo.owner.id) &&
      repo.owner.id > 0 &&
      repo.permissions?.push === true &&
      read("/user").id === repo.owner.id,
    "Owner receipt path unavailable",
  );
  const tip = read("/commits/main").sha;
  requireCheck(full(tip), "Invalid default revision");
  const content = (path, ref) =>
    Buffer.from(read("/contents/" + path + "?ref=" + ref).content, "base64");
  const local = (path) => readFileSync(join(__dirname, "..", path));
  for (const path of [
    ".github/workflows/review-bound.yml",
    ".github/workflows/review-metadata.yml",
    ".github/review-models.json",
    ".github/grouped-reviews.json",
    "scripts/review-bound.cjs",
    "scripts/review-consumer.cjs",
    "scripts/review-history.cjs",
    "scripts/review-preflight.cjs",
  ]) {
    requireCheck(local(path).equals(content(path, tip)), "Consumer differs from main");
  }
  const pr = read("/pulls/" + number);
  requireCheck(
    pr.number === number &&
      pr.state === "open" &&
      !pr.locked &&
      !pr.merged &&
      pr.base.repo.full_name === root &&
      full(pr.head.sha) &&
      full(pr.base.sha),
    "Missing open PR",
  );
  const targetTip = () => read("/branches/" + encodeURIComponent(pr.base.ref)).commit.sha;
  requireCheck(targetTip() === pr.base.sha, "Target not settled");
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
  const path = ".github/review-models.json";
  const comments = [];
  for (let page = 1; ; page++) {
    const items = read("/issues/" + number + "/comments?per_page=100&page=" + page);
    requireCheck(Array.isArray(items), "Owner receipt path unavailable");
    comments.push(...items);
    if (items.length < 100) break;
  }
  const result = decide({
    pr,
    owner: repo.owner,
    comments,
    mergeBase,
    trusted: JSON.parse(local(path)).models,
    target: JSON.parse(content(path, pr.base.sha)).models,
  });
  requireCheck(
    result.state === "pending" && result.reason === ticket(comment),
    "Unsupported plan",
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

  requireCheck(
    full(tip) &&
      run.head_sha === tip &&
      run.status === "completed" &&
      run.path === workflow.path &&
      run.conclusion === "success" &&
      run.event === "issue_comment" &&
      run.workflow_id === workflow.id &&
      String(run.id) === runId,
    "Consumer has not processed the plan on the current default branch",
  );
  const current = read("/pulls/" + number);
  requireCheck(
    current.state === "open" &&
      !current.locked &&
      !current.merged &&
      current.head.sha === pr.head.sha &&
      current.body === pr.body &&
      current.user.id === pr.user.id &&
      current.base.ref === pr.base.ref &&
      current.base.sha === pr.base.sha &&
      targetTip() === pr.base.sha &&
      read("/commits/main").sha === tip,
    "PR changed during preflight",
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
        execFileSync(
          "gh",
          [
            "api",
            "--method",
            "GET",
            "--hostname",
            "github.com",
            path === "/user" ? "user" : "repos/" + root + path,
          ],
          {
            encoding: "utf8",
            timeout: 15000,
            maxBuffer: 16 * 1024 * 1024,
            stdio: ["ignore", "pipe", "ignore"],
          },
        ),
      );
    console.log(
      JSON.stringify(preflight(read, Number(process.argv[2]), Number(process.argv[3]))),
    );
  } catch (err) {
    console.error("Audit blocked.", err.status ? "GitHub read failed." : err.message);
    process.exitCode = 1;
  }
}
