import { test, expect, vi } from "vitest";
import gate from "../scripts/review-bound.cjs";
import { preflight } from "../scripts/review-preflight.cjs";
import policy from "../.github/review-models.json";

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const digest = (s) => createHash("sha256").update(s.trim()).digest("hex");
const root = "thepianistdirector/wonder-relay";
const sha = (char) => char.repeat(40);
const owner = { id: 7, login: "thepianistdirector" };
const author = "gpt-6.3-astra",
  opus = "claude-opus-5-5",
  neon = "gemini-4-neon";
const head = sha("a"),
  base = sha("b"),
  mergeBase = sha("c");
const issue = {
  number: 29,
  user: owner,
  state: "open",
  head: { sha: head, repo: { full_name: root } },
  base: { ref: "stack", sha: base, repo: { full_name: root } },
  body: "Built-by: " + author + "\nBuilt-effort: high",
};
const scope = {
  pr_number: 29,
  pr_body_sha256: digest(issue.body),
  head_sha: head,
  base_sha: base,
  merge_base_sha: mergeBase,
  author_model: author,
  author_effort: "high",
  evidence_id: "0123456789abcdef",
  round: 3,
};
const approve = (model) => ({
  ...scope,
  reviewer_model: model,
  reviewer_effort: "high",
  verdict: "APPROVE",
});
const votes = [approve(opus), approve(neon)];
const comment = (record, i = 0) => ({
  id: i + 10,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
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
  const record = comment(plan);
  const status = {
    context: "review-bound",
    creator: { login: "github-actions[bot]" },
    state: "pending",
    target_url: "https://github.com/" + root + "/actions/runs/123",
    description: decision([plan]).reason,
  };
  const data = {
    "": { default_branch: "main", owner, full_name: root, permissions: { push: true } },
    "/pulls/29": issue,
    "/user": owner,
    "/branches/stack": { commit: { sha: base } },
    "/issues/29/comments?per_page=100&page=1": [record],
    ["/contents/.github/review-models.json?ref=" + base]: {
      content: Buffer.from(JSON.stringify(policy)).toString("base64"),
    },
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
      status: "completed",
      path: ".github/workflows/review-bound.yml",
      event: "issue_comment",
      head_sha: sha("8"),
    },
    ["/commits/" + head + "/status"]: { statuses: [status] },
    "/issues/comments/10": {
      ...record,
      issue_url: "https://api.github.com/repos/" + root + "/issues/29",
    },
  };
  const check = (d) =>
    preflight(
      (path) => {
        if (!d[path] && path.startsWith("/contents/") && path.endsWith("?ref=" + sha("8")))
          return { content: readFileSync(path.slice(10).split("?")[0]).toString("base64") };
        return d[path];
      },
      29,
      10,
    );
  expect(decision([plan]).state).toBe("pending");
  expect(check(data).head).toBe(head);
  for (const alter of [
    (d) => (d["/user"] = { id: 22 }),
    (d) => (d["/contents/scripts/review-history.cjs?ref=" + sha("8")] = { content: "" }),
    (d) =>
      d["/issues/29/comments?per_page=100&page=1"].push(
        comment({ ...scope, verdict: "REJECT" }, 1),
      ),
    (d) => (d["/issues/29/comments?per_page=100&page=1"] = []),
    (d) => (d["/pulls/29"].locked = true),
    (d) => (d["/pulls/29"].body += "changed"),
    (d) => (d["/branches/stack"].commit.sha = sha("3")),
    (d) => (d["/actions/runs/123"].path = "elsewhere"),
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

test("the deployed reader uses a fixed archive and the metadata event runs without a checkout", () => {
  const archive = JSON.parse(readFileSync(".github/grouped-reviews.json", "utf8"));
  expect(digest(JSON.stringify(archive))).toBe(
    "21ee451c2cf772e6060207b34cb76cde8570ec551a793ae42f2e388cd994b2d8",
  );
  expect(workflow).toContain("workflows: [CI, Review metadata]");
  const metadata = readFileSync(".github/workflows/review-metadata.yml", "utf8");
  expect(metadata).toContain("permissions: {}");
  expect(metadata).not.toMatch(/uses:|pull_request_target/);
});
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
    rest: {
      pulls: {},
      repos: { getBranch: async () => ({ data: { commit: { sha: base } } }) },
    },
    paginate: async () => [
      issue,
      { ...issue, number: 30, head: { sha: base }, base: { sha: head, ref: "parent" } },
      { number: 31, head: { sha: base }, base: { sha: base, ref: "other" } },
    ],
  };
  const ctx = {
    repo: { owner: owner.login, repo: "wonder-relay" },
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

function deletionPage(nodes = [], next = null) {
  return {
    repository: {
      pullRequest: {
        timelineItems: { nodes, pageInfo: { hasNextPage: next !== null, endCursor: next } },
      },
    },
  };
}
const deleted = {
  createdAt: "2026-01-01T00:05:00Z",
  deletedCommentAuthor: { login: owner.login },
};
async function simulate({
  records = votes,
  comments = records.map(comment),
  eventData = {},
  history = [],
  timeline = async () => deletionPage(),
  targetSha = base,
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
    graphql: timeline,
    rest: {
      pulls: {
        get: async () => ({
          data:
            ++reads > 1 && drift ? { ...issue, base: { ...issue.base, sha: sha("1") } } : issue,
        }),
      },
      issues: { listComments: async () => {} },
      repos: {
        listCommitStatusesForRef: "statuses",
        getBranch: async ({ branch }) => ({
          data: { commit: { sha: branch === "main" ? sha("8") : targetSha } },
        }),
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
    paginate: async (path) =>
      path === "statuses"
        ? history
        : path === github.rest.issues.listComments
          ? comments
          : [issue],
  };
  const context = {
    eventName: event,
    runId: 123,
    sha: sha("8"),
    repo: { owner: owner.login, repo: "wonder-relay" },
    ref: wrongRef ? "refs/heads/feature" : "refs/heads/main",
    payload: {
      issue: { number: 29, pull_request: {} },
      ...eventData,
      repository: { full_name: root, owner, default_branch: "main" },
    },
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
  expect(refs).toEqual([targetSha]);
  expect(statuses).toHaveLength(1);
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

test("ordinary receipts must be original and bind the exact description, effort and current scope", () => {
  for (const patch of [
    { pr_body_sha256: "0".repeat(64) },
    { reviewer_effort: "medium" },
    { reviewer_model: "gemini-4-neon-medium" },
    { reviewer_effort: ["high"] },
    { findings: ["open"] },
  ]) {
    expect(decision([votes[0], { ...votes[1], ...patch }]).state).toBe("failure");
  }
  for (const patch of [{ updated_at: "changed" }, { id: 10 }, { created_at: undefined }]) {
    const s = snapshot();
    Object.assign(s.comments[1], patch);
    expect(gate.decide(s).state).toBe("failure");
  }
  for (const row of [
    { verdict: "REVOKE" },
    { ...votes[1], verdict: "CHANGES", base_sha: sha("0") },
  ])
    expect(decision([...votes, row]).state).toBe("failure");
});

// All votes, authors and GitHub responses below are synthetic.
function batch(corrected = false) {
  const archive = JSON.parse(readFileSync(".github/grouped-reviews.json", "utf8"));
  const number = corrected ? 21 : 19;
  const pin = archive.pulls[number];
  const pr = structuredClone(issue);
  pr.number = number;
  pr.head.sha = pin.candidate;
  const binding = {
    author_model: author,
    author_effort: "high",
    pr_body_sha256: digest(pr.body),
    base_sha: pin.base,
  };
  const rows = [];
  const rounds = (corrected ? [1, 2, 3] : [3]).map((round) => {
    const step = {
      round,
      head_sha: round === 3 ? pin.reviewed : sha(String(round)),
      base_sha: pin.base,
    };
    const technical = 10 + rows.length;
    const common = { ...binding, ...step, effort: "xhigh", evidence_sha256: pin.digest };
    rows.push(
      {
        ...common,
        reviewer_model: opus,
        review_id: archive.sources[round].opus,
        verdict: round === 1 ? "CHANGES" : "APPROVE",
        findings: round === 1 ? ["early"] : [],
      },
      {
        ...common,
        reviewer_model: author,
        review_id: archive.sources[round].astra,
        verdict: corrected ? "FINDINGS" : "CLEAR",
        findings: corrected ? ["late"] : [],
      },
    );
    return { ...step, technical, supplementary: technical + 1 };
  });
  const final = {
    ...binding,
    head_sha: pin.candidate,
    round: 3,
    repo: root,
    pull_number: number,
    target_sha: base,
    mode: "neon-quota-outage",
    evidence_sha256: pin.digest,
    quota_evidence_sha256: archive.quotaEvidence,
  };
  if (corrected)
    Object.assign(final, {
      kind: "builder_correction",
      verdict: "BUILDER_FIXED",
      rounds,
      reviewed_parent: pin.reviewed,
      checks: "CI validate",
      check_run_id: 77,
      fixes: ["early", "late"].map((id, i) => ({
        id,
        finding: "missing relay",
        test: "npm test",
        correction: "restore the relay",
        before: { sha: i ? pin.reviewed : sha("1"), result: "FAIL", observation: "empty" },
        after: { sha: pin.candidate, result: "PASS", observation: "restored" },
      })),
    });
  else Object.assign(final, { kind: "grouped_review", verdict: "RECORDED", ...rounds[0] });
  rows.push(final);
  const run = {
    id: 77,
    path: ".github/workflows/ci.yml",
    status: "completed",
    event: "pull_request",
    conclusion: "success",
    head_sha: pin.candidate,
    head_repository: { full_name: root },
    repository: { full_name: root },
    pull_requests: [{ number }],
  };
  const commit = { sha: pin.candidate, parents: [{ sha: pin.reviewed }] };
  return {
    archive,
    pr,
    pin,
    rows,
    final,
    run,
    commit,
    comments: () => rows.map(comment),
    live: base,
    tip: sha("8"),
    target: policy,
    open: [pr],
  };
}

async function exercise(b) {
  const statuses = [];
  const github = {
    graphql: b.timeline ?? (async () => deletionPage()),
    rest: {
      pulls: { get: async () => ({ data: b.pr }), list: "open" },
      issues: { listComments: "comments" },
      repos: {
        listCommitStatusesForRef: "statuses",
        getContent: async () => ({
          data: { content: Buffer.from(JSON.stringify(b.target)).toString("base64") },
        }),
        getBranch: async ({ branch }) => ({
          data: { commit: { sha: branch === "main" ? b.tip : b.live } },
        }),
        getCommit: async () => ({ data: b.commit }),
        createCommitStatus: async (s) => statuses.push(s),
        compareCommitsWithBasehead: async ({ basehead }) => {
          const [left, right] = basehead.split("...");
          return {
            data: {
              merge_base_commit: { sha: b.badBase || (left === base ? b.pin.base : left) },
              status: b.badHistory ? "diverged" : "ahead",
            },
          };
        },
      },
    },
    paginate: async (key) =>
      key === "statuses" ? (b.statuses ?? []) : key === "open" ? b.open : b.comments(),
  };
  const context = {
    eventName: "issue_comment",
    ref: "refs/heads/main",
    sha: sha("8"),
    repo: { owner: owner.login, repo: "wonder-relay" },
    payload: {
      issue: { number: b.pr.number, pull_request: {} },
      repository: { owner, full_name: root, default_branch: "main" },
    },
  };
  const files = {
    "./scripts/review-consumer.cjs": consumer,
    "./.github/review-models.json": policy,
    "./.github/grouped-reviews.json": b.archive,
  };
  vi.stubGlobal("fetch", async (url, options) => {
    if (
      url !== "https://api.github.com/repos/" + root + "/actions/runs/77" ||
      options.headers ||
      options.redirect !== "error"
    )
      throw Error("Unexpected CI read");
    return { ok: true, json: async () => b.run };
  });
  try {
    await writer(
      github,
      context,
      { setFailed() {} },
      { env: { PR_NUMBER: String(b.pr.number) } },
      (path) => files[path],
    );
  } finally {
    vi.unstubAllGlobals();
  }

  expect(statuses).toHaveLength(1);
  b.lastStatus = statuses[0];
  return statuses[0].state;
}
test.each([false, true])(
  "archive binds the original ordered owner comments and live PR (corrected %s)",
  async (corrected) => {
    expect(await exercise(batch(corrected))).toBe("success");
    for (const change of [
      (b) => (b.archive = {}),
      (b) => (b.archive.repository = "other"),
      (b) => (b.pin.candidate = head),
      (b) => (b.pin.digest = "0".repeat(64)),
      (b) => (b.final.quota_evidence_sha256 = "1".repeat(64)),
      (b) => (b.final.target_sha = head),
      (b) => (b.final.mode = "other"),
      (b) => (b.pr.body += " revised"),
      (b) => (b.rows[0].author_effort = "medium"),
      (b) => (b.pr.body += "\nBuilt-by-effort: medium"),
      (b) => (b.rows[1].review_id = b.rows[0].review_id),
      (b) => (b.rows[0].evidence_sha256 = "0".repeat(64)),
      (b) => (b.final.reviewer_model = author),
      (b) => (b.final.author_effort = "xhigh"),
      (b) => (b.pr.head.sha = sha("9")),
      (b) => (b.pr.user = { id: 8 }),
      (b) => (b.pr.body = "Built-by: gpt-6"),
      (b) => (b.pr.head.repo.full_name = "fork"),
      (b) => (b.pr.number = 31),
      (b) => (b.tip = head),
      (b) => (b.live = head),
      (b) => (b.badBase = head),
      (b) => b.open.push({ ...b.pr, number: 32 }),
      (b) => (b.target = { models: {} }),
      (b) => (b.rows[0].review_id = "1".repeat(64)),
      (b) => (b.rows[1].reviewer_model = "gpt-6.2-astra"),
      (b) => (b.rows[0].effort = "low"),
      (b) => (b.rows[1].verdict = "UNVERIFIED"),
      (b) => (b.rows.at(-2).verdict = "APPROVE"),
      (b) => (b.rows.at(-3).findings = ["unresolved"]),
      (b) => (b.rows.at(-3).verdict = "CHANGES"),
      (b) => b.rows.push({ verdict: "REVOKED" }),
      (b) => b.rows.pop(),
      (b) => b.rows.shift(),
      (b) =>
        (b.comments = () => {
          const c = b.rows.map(comment);
          c[0].user.id++;
          return c;
        }),
      (b) =>
        (b.comments = () => {
          const c = b.rows.map(comment);
          c[0].updated_at = "edited";
          return c;
        }),
      (b) =>
        (b.comments = () => {
          const c = b.rows.map(comment);
          c.at(-1).body += "bad";
          return c;
        }),
      (b) => {
        let n = 0;
        b.comments = () =>
          (++n === 1 ? b.rows : [...b.rows, { verdict: "REVOKED" }]).map(comment);
      },
      (b) => {
        const pair = corrected ? b.final.rounds[2] : b.final;
        b.rows.splice(-2, 0, { ...b.rows.at(-3), verdict: "REVOKED" });
        pair.supplementary++;
      },
    ]) {
      const b = batch(corrected);
      change(b);
      expect(await exercise(b), String(change)).toBe("failure");
    }
  },
);
test("correction requires the reviewed single parent, every finding, observations and matching successful CI", async () => {
  for (const change of [
    (b) => b.final.rounds.shift(),
    (b) => (b.final.rounds[1].round = 1),
    (b) => (b.badHistory = true),
    (b) => b.final.fixes.pop(),
    (b) => (b.final.fixes[0].before.sha = head),
    (b) => (b.final.fixes[1].after.result = "FAIL"),
    (b) => (b.final.fixes[1].test = " "),
    (b) => (b.final.fixes[1].after.observation = "empty"),
    (b) => b.final.fixes.push(b.final.fixes[0]),
    (b) => (b.rows[2].pr_body_sha256 = "f".repeat(64)),
    (b) => b.commit.parents.push({ sha: head }),
    (b) => (b.commit.parents[0].sha = head),
    (b) => (b.final.reviewed_parent = head),
    (b) => b.run.id++,
    (b) => (b.run.status = "queued"),
    (b) => (b.run.head_sha = head),
    (b) => (b.run.path = "other"),
    (b) => (b.run.event = "push"),
    (b) => (b.run.pull_requests = []),
    (b) => (b.run.head_repository.full_name = "fork"),
    (b) => (b.run.repository.full_name = "other"),
    (b) => (b.run.conclusion = "failure"),
  ]) {
    const b = batch(true);
    change(b);
    expect(await exercise(b), String(change)).toBe("failure");
  }
});

const withdrawal = comment({ ...votes[0], verdict: "REJECT" }, 2);
const erased = { ...withdrawal, body: "Removed marker", updated_at: "2026-01-01T00:05:00Z" };
const persisted = (status) => ({ ...status, creator: { login: "github-actions[bot]" } });

test("F1 deleted withdrawal cannot revive the ordinary approvals on a later CI event", async () => {
  const blocked = await simulate({ comments: [...votes.map(comment), withdrawal] });
  expect(blocked.state).toBe("failure");
  const history = [persisted(blocked)];
  expect((await simulate({ history })).state).toBe("failure");
  // A genuine new vote with the original record intact still works.
  expect(
    (
      await simulate({
        history,
        records: [...votes, { ...votes[0], verdict: "REJECT" }, votes[0]],
      })
    ).state,
  ).toBe("success");
});

test("F1 removing the marker from a withdrawal cannot revive votes", async () => {
  expect((await simulate({ comments: [...votes.map(comment), erased] })).state).toBe("failure");
  expect(
    (
      await simulate({
        comments: [...votes.map(comment), { ...erased, user: { id: 8, login: "other" } }],
      })
    ).state,
  ).toBe("success");
});
test.each(["deleted", "edited"])(
  "F1 %s owner receipt leaves a veto even if the first consumer already sees only approvals",
  async (action) => {
    const eventData =
      action === "deleted"
        ? { action, comment: withdrawal }
        : { action, comment: erased, changes: { body: { from: withdrawal.body } } };
    const blocked = await simulate({ event: "issue_comment", eventData });
    expect(blocked.state).toBe("failure");
    expect((await simulate({ history: [persisted(blocked)] })).state).toBe("failure");
    expect(
      (
        await simulate({
          event: "issue_comment",
          eventData: {
            ...eventData,
            comment: { ...eventData.comment, user: { id: 9, login: "other" } },
          },
        })
      ).state,
    ).toBe("success");
  },
);

test.each([false, true])(
  "F1 missing withdrawal after an archived decision stays blocked (corrected %s)",
  async (corrected) => {
    const b = batch(corrected);
    const revoked = { ...b.final, verdict: "REVOKED" };
    b.rows.push(revoked);
    expect(await exercise(b)).toBe("failure");
    b.statuses = [persisted(b.lastStatus)];
    b.rows.pop();
    expect(await exercise(b)).toBe("failure");
  },
);
test("F1 the PR timeline catches an unobserved deleted withdrawal and fails closed on incomplete history", async () => {
  const secondPage = async (query, vars) => {
    if (!query.includes("COMMENT_DELETED_EVENT") || vars.number !== 29)
      throw Error("wrong query");
    return vars.after === "next" ? deletionPage([deleted]) : deletionPage([], "next");
  };
  expect((await simulate({ timeline: secondPage })).state).toBe("failure");
  for (const timeline of [
    async () => null,
    async () => {
      throw Error("unavailable");
    },
    async () => deletionPage([{ ...deleted, deletedCommentAuthor: null }]),
  ])
    expect((await simulate({ timeline })).state).toBe("failure");
  expect(
    (
      await simulate({
        timeline: async () =>
          deletionPage([{ ...deleted, deletedCommentAuthor: { login: "other" } }]),
      })
    ).state,
  ).toBe("success");
  const b = batch(true);
  b.timeline = async () => deletionPage([deleted]);
  expect(await exercise(b)).toBe("failure");
});

test("F2 a stacked child with a stale cached base reaches live invalidation", async () => {
  const moved = sha("d");
  const context = {
    repo: { owner: owner.login, repo: "wonder-relay" },
    eventName: "workflow_run",
    payload: { workflow_run: { head_sha: moved, pull_requests: [] } },
  };
  const github = {
    rest: {
      pulls: {},
      repos: {
        getBranch: async ({ branch }) => ({
          data: { commit: { sha: branch === "stack" ? moved : base } },
        }),
      },
    },
    paginate: async () => [
      issue,
      { number: 30, head: { sha: sha("9") }, base: { ref: "unrelated", sha: base } },
    ],
  };
  expect(await select(github, context)).toEqual([29]);
  expect((await simulate({ targetSha: moved })).state).toBe("failure");
  github.rest.repos.getBranch = async () => {
    throw Error("cannot resolve branch");
  };
  expect(await select(github, context)).toContain(29);
});

test("F1 incomplete status history cannot approve, and old unrelated deletions do not veto fresh evidence", async () => {
  expect((await simulate({ history: null })).state).toBe("failure");
  expect(
    (
      await simulate({
        timeline: async () => deletionPage([{ ...deleted, createdAt: "2025-12-31T23:00:00Z" }]),
      })
    ).state,
  ).toBe("success");
  const partial = await simulate({ records: [votes[0]] });
  expect((await simulate({ history: [persisted(partial)] })).state).toBe("success");
});

test("F2 a permissionless notification also covers target pushes without a parent PR", () => {
  const metadata = readFileSync(".github/workflows/review-metadata.yml", "utf8");
  expect(metadata).toContain("  push:");
  expect(metadata).toContain("permissions: {}");
  expect(metadata).not.toMatch(/uses:|pull_request_target/);
});
