import { test, expect } from "vitest";
import gate from "../scripts/review-bound.cjs";
import { preflight } from "../scripts/review-preflight.cjs";
import policy from "../.github/review-models.json";

const sha = (char) => char.repeat(40);
const owner = { id: 7, login: "fixture" };
const author = "gpt-6.3-astra",
  opus = "claude-opus-5-5",
  neon = "gemini-4-neon";
const head = sha("a"),
  base = sha("b"),
  mergeBase = sha("c");
const issue = {
  number: 29,
  state: "open",
  head: { sha: head },
  base: { ref: "stack", sha: base },
  body: "Built-by: " + author + "\nBuilt-effort: high",
};
const scope = {
  pr_number: 29,
  head_sha: head,
  base_sha: base,
  merge_base_sha: mergeBase,
  author_model: author,
  author_effort: "high",
  evidence_id: "0123456789abcdef",
  round: 3,
};
const approve = (model) => ({ ...scope, reviewer_model: model, verdict: "APPROVE" });
const votes = [approve(opus), approve(neon)];
const comment = (record, i = 0) => ({
  id: i + 10,
  user: { ...owner },
  body: [
    "<!-- review-bound v1 -->",
    "\u0060\u0060\u0060json",
    JSON.stringify(record),
    "\u0060\u0060\u0060",
  ].join("\n"),
});
const snapshot = (records = votes) => ({
  owner,
  pr: issue,
  mergeBase,
  trusted: policy.models,
  target: policy.models,
  comments: records.map(comment),
});
const decision = (records) => gate.decide(snapshot(records));
const fix = () => ({
  ...scope,
  verdict: "BUILDER_FIXED",
  history: [1, 2, 3].map((round, i) => ({
    round,
    reviewed_sha: sha("def"[i]),
    base_sha: base,
    merge_base_sha: mergeBase,
    author_model: author,
    author_effort: "high",
    opus: { model: opus, effort: "high", verdict: i === 0 ? "CHANGES" : "APPROVE" },
    astra: { model: author, effort: "high", outcome: "FINDINGS" },
    findings: [{ id: "handoff", summary: "A delayed reply was missing on save." }],
  })),
  corrections: [
    {
      id: "handoff",
      change: "Keep the matching arrival until the book is verified.",
      before: {
        sha: sha("f"),
        command: "python3 check.py",
        result: "FAIL",
        observation: "The saved reply count was zero.",
      },
      after: {
        sha: head,
        command: "python3 check.py",
        result: "PASS",
        observation: "The saved reply count was one.",
      },
    },
  ],
});
const plan = {
  ...scope,
  verdict: "PREFLIGHT",
  reviewers: [
    { model: opus, effort: "high" },
    { model: neon, effort: "high" },
  ],
};

test("only owner records with exact current scope contribute", () => {
  expect(decision(votes).state).toBe("success");
  for (const change of [
    { head_sha: sha("f") },
    { base_sha: sha("d") },
    { merge_base_sha: sha("e") },
    { evidence_id: "" },
    { pr_number: 1 },
    { author_effort: "medium" },
    { author_model: opus },
    { round: 4 },
    { round: 1.5 },
    { round: 2 },
    { reviewer_model: author },
    { reviewer_model: "gemini-4-neon-medium" },
    { verdict: "CLEAR" },
    { verdict: "APPROVE", evidence_id: "f".repeat(16) },
  ]) {
    expect(decision([{ ...votes[0], ...change }, votes[1]]).state).not.toBe("success");
  }
  const x = snapshot();
  x.comments[0].user = { ...owner, id: 8 };
  expect(gate.decide(x).state).toBe("failure");
  expect(
    gate.decide({ ...snapshot(), target: { ...policy.models, [opus]: "different" } }).state,
  ).toBe("failure");
  const bad = snapshot();
  bad.trusted = { ...bad.trusted };
  delete bad.trusted[author];
  expect(gate.decide(bad).state).toBe("failure");
  const onlyBody = snapshot([]);
  onlyBody.pr = {
    ...issue,
    body: issue.body + "\n" + votes.map((v) => comment(v).body).join("\n"),
  };
  expect(gate.decide(onlyBody).state).toBe("failure");
});
test("unknown, duplicate and withdrawn evidence fails closed", () => {
  const x = snapshot();
  x.comments[0].body = x.comments[0].body.replace(
    '{"pr_number":',
    '{"pr_number":1,"pr_number":',
  );
  expect(gate.decide(x).state).toBe("failure");
  expect(decision([...votes, { ...votes[0], verdict: "REJECT" }]).state).toBe("failure");
  expect(decision([...votes, { ...votes[1], verdict: "CHANGES" }]).state).toBe("failure");
});
test("final correction retains three technical rounds but grants no reviewer vote", () => {
  const rec = fix();
  expect(decision([rec]).state).toBe("pending");
  expect(decision([rec, votes[0]]).state).not.toBe("success");
  const yes = decision([rec, ...votes]);
  expect(yes.state).toBe("success");
  expect(yes.fixed.history[0].opus.verdict).toBe("CHANGES");
  expect(yes.fixed.history[2].astra.outcome).toBe("FINDINGS");
  for (const alter of [
    (r) => r.history.pop(),
    (r) => (r.history[1].round = 1),
    (r) => (r.history[2].reviewed_sha = head),
    (r) => (r.history[0].opus.model = author),
    (r) => (r.history[0].astra.effort = "low"),
    (r) => (r.history[1].author_model = opus),
    (r) => (r.history[1].findings = []),
    (r) => (r.history[2].merge_base_sha = ""),
    (r) => (r.history[1].astra.outcome = "APPROVE"),
    (r) => r.history[2].findings.push({ id: "two", summary: "Other issue" }),
    (r) => (r.corrections[0].change = " "),
    (r) => (r.corrections[0].before.sha = head),
    (r) => (r.corrections[0].before.result = "PASS"),
    (r) => (r.corrections[0].after.sha = sha("f")),
    (r) => (r.corrections[0].after.observation = ""),
    (r) => (r.corrections[0].after.command = ""),
    (r) => (r.round = 2),
    (r) => (r.reviewer_model = opus),
  ]) {
    const invalid = fix();
    alter(invalid);
    expect(decision([invalid, ...votes]).state, String(alter)).toBe("failure");
  }
});
test("preflight needs an active current consumer, official receipt path and eligible families", async () => {
  const root = "thepianistdirector/wonder-relay";
  const record = comment(plan);
  const status = {
    context: "review-bound",
    creator: { login: "github-actions[bot]" },
    state: "pending",
    target_url: "https://github.com/" + root + "/actions/runs/123",
    description: decision([plan]).reason,
  };
  const data = {
    "": { default_branch: "main", owner, full_name: root },
    "/pulls/29": issue,
    ["/compare/" + base + "..." + head]: { merge_base_commit: { sha: mergeBase } },
    "/commits/main": { sha: sha("8") },
    "/actions/workflows/review-bound.yml": {
      id: 42,
      state: "active",
      path: ".github/workflows/review-bound.yml",
    },
    "/actions/runs/123": {
      id: 123,
      conclusion: "success",
      workflow_id: 42,
      event: "issue_comment",
      head_sha: sha("8"),
    },
    ["/commits/" + head + "/status"]: { statuses: [status] },
    "/issues/comments/10": {
      ...record,
      issue_url: "https://api.github.com/repos/" + root + "/issues/29",
    },
  };
  const check = (d) => preflight((path) => d[path], 29, 10);
  expect(decision([plan]).state).toBe("pending");
  expect(check(data).head).toBe(head);
  for (const alter of [
    (d) => (d["/actions/workflows/review-bound.yml"].state = "disabled_manually"),
    (d) => (d["/actions/runs/123"].event = "pull_request"),
    (d) => (d["/actions/runs/123"].head_sha = sha("1")),
    (d) => (d["/actions/runs/123"].conclusion = "startup_failure"),
    (d) => (d["/issues/comments/10"].user.id = 9),
    (d) => (d["/commits/" + head + "/status"].statuses = []),
    (d) => (d["/issues/comments/10"].body += "malformed"),
    (d) => (d["/pulls/29"].base.sha = sha("2")),
    (d) => (d["/issues/comments/10"].issue_url = "elsewhere"),
  ]) {
    const changed = structuredClone(data);
    alter(changed);
    expect(() => check(changed), String(alter)).toThrow();
  }
  for (const reviewers of [
    [],
    [{ model: author, effort: "high" }, { model: opus }],
    [{ model: "other" }, { model: neon }],
    [{ model: neon }, { model: neon }],
  ]) {
    expect(decision([{ ...plan, reviewers }]).state).toBe("failure");
  }
});
import consumer from "../scripts/review-consumer.cjs";
import workflow from "../.github/workflows/review-bound.yml?raw";

const parts = workflow.split("          script: |\n");
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const select = new AsyncFunction(
  "github",
  "context",
  parts[1].split("\n  verify-review-bound:")[0],
);
const writer = new AsyncFunction("github", "context", "core", "process", "require", parts[2]);

test("trusted selectors find a PR with empty run metadata and its stacked children", async () => {
  const github = {
    rest: { pulls: {} },
    paginate: async () => [
      issue,
      { ...issue, number: 30, head: { sha: base }, base: { sha: head } },
      { number: 31, head: { sha: base }, base: { sha: base } },
    ],
  };
  const ctx = {
    repo: { owner: owner.login, repo: "game" },
    eventName: "workflow_run",
    payload: { workflow_run: { head_sha: head, pull_requests: [] } },
  };
  expect(await select(github, ctx)).toEqual([29, 30]);
  expect(
    await select({}, { eventName: "issue_comment", payload: { issue: { number: 31 } } }),
  ).toEqual([31]);
  expect(workflow).toContain("ref: ${{ github.sha }}");
  expect(workflow).toContain("persist-credentials: false");
  expect(workflow).not.toMatch(
    /pull_request_target|head\.ref|workflow_run\.head_branch|npm (ci|install)|run: \|/,
  );
});

async function simulate({
  records = votes,
  event = "workflow_run",
  wrongBase = false,
  drift = false,
  wrongHistory = false,
  missingMap = false,
  wrongRef = false,
} = {}) {
  const statuses = [],
    refs = [],
    failed = [];
  let reads = 0;
  const github = {
    rest: {
      pulls: {
        get: async () => ({
          data:
            ++reads > 1 && drift ? { ...issue, base: { ...issue.base, sha: sha("1") } } : issue,
        }),
      },
      issues: { listComments: async () => {} },
      repos: {
        getContent: async ({ ref }) => {
          refs.push(ref);
          if (missingMap) throw Error("unavailable");
          return { data: { content: Buffer.from(JSON.stringify(policy)).toString("base64") } };
        },
        compareCommitsWithBasehead: async ({ basehead }) => {
          const [left, right] = basehead.split("...");
          const value = left === base ? mergeBase : left;
          return {
            data: {
              merge_base_commit: {
                sha:
                  (wrongBase && right === head) || (wrongHistory && right === sha("d"))
                    ? sha("9")
                    : value,
              },
            },
          };
        },
        createCommitStatus: async (s) => statuses.push(s),
      },
    },
    paginate: async () => records.map(comment),
  };
  const context = {
    eventName: event,
    runId: 123,
    repo: { owner: owner.login, repo: "game" },
    ref: wrongRef ? "refs/heads/feature" : "refs/heads/main",
    payload: { repository: { full_name: "fixture/game", owner, default_branch: "main" } },
  };
  const files = {
    "./scripts/review-consumer.cjs": consumer,
    "./.github/review-models.json": policy,
  };
  await writer(
    github,
    context,
    { setFailed: (r) => failed.push(r) },
    { env: { PR_NUMBER: "29" } },
    (path) => files[path],
  );
  expect(refs).toEqual([base]);
  expect(statuses[0].state).toBe("pending");
  expect(statuses.every((s) => s.sha === head && s.context === "review-bound")).toBe(true);
  expect(failed.length).toBe(statuses.at(-1).state === "failure" ? 1 : 0);
  return statuses.at(-1);
}

test("the actual workflow entry writes only against the live head after comparing bases", async () => {
  expect((await simulate()).state).toBe("success");
  expect((await simulate({ event: "issue_comment", records: [plan] })).state).toBe("pending");
  for (const opts of [
    { records: [] },
    { records: [votes[1]] },
    { wrongBase: true },
    { drift: true },
    { missingMap: true },
    { records: [fix(), ...votes], wrongHistory: true },
  ]) {
    expect((await simulate(opts)).state).toBe("failure");
  }
  expect((await simulate({ records: [fix()] })).state).toBe("pending");
  expect((await simulate({ records: [fix(), ...votes] })).state).toBe("success");
  await expect(simulate({ event: "pull_request" })).rejects.toThrow();
  await expect(simulate({ wrongRef: true })).rejects.toThrow();
});

test("audit planning cannot borrow an evidence digest from an unfinished review", () => {
  const { evidence_id, ...request } = plan;
  expect(decision([request]).state).toBe("pending");
  expect(decision([request, ...votes]).state).toBe("success");
  const wrongEffort = {
    ...request,
    reviewers: [
      { model: opus, effort: "low" },
      { model: neon, effort: "high" },
    ],
  };
  expect(decision([wrongEffort]).state).toBe("failure");
  expect(decision([{ ...request, author_model: "gpt-6" }]).state).toBe("failure");
  expect(decision([request, { ...votes[0], reviewer_model: author }, votes[1]]).state).toBe(
    "failure",
  );
});
