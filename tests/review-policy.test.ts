/// <reference types="vite/client" />
import { expect, test, vi } from "vitest";
import policy from "../.github/review-models.json";
import workflow from "../.github/workflows/review-bound.yml?raw";

// Run the same decision code as the default-branch job, with inert fixtures.
const { decide, bodyHash } = await vi.importActual<{
  decide: (input: unknown) => { state: string };
  bodyHash: (body: string) => string;
}>("../scripts/review-bound.cjs");
const base = "b".repeat(40);
const mergeBase = "c".repeat(40);
const astra = "gpt-6.3-astra";
const old = "gpt-6.2-astra";
const opus = "claude-opus-5-5";
const neon = "gemini-4-neon";
const head = "a".repeat(40);
const owner = "fixture";
type Vote = {
  model: string;
  effort?: string;
  sha?: string;
  author?: string;
  login?: string;
  revoke?: boolean;
};
const pair = [{ model: opus }, { model: neon }];

async function check(
  author: string,
  effort: string,
  votes: Vote[] = pair,
  models: Record<string, string> = policy.models,
  bound = true,
) {
  const body = "Built-by: " + author + "\n" + effort;
  const comments = votes.map((v, i) => ({
    id: i + 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    user: { id: 7, login: v.login ?? owner },
    body: [
      "<!-- review-bound v1 -->",
      "```json",
      JSON.stringify({
        pr_number: 1,
        pr_body_sha256: bodyHash(body),
        evidence_id: "abcd".repeat(4),
        base_sha: base,
        merge_base_sha: bound ? mergeBase : undefined,
        author_effort: effort.split(": ")[1],
        head_sha: v.sha ?? head,
        round: 1,
        author_model: v.author ?? author,
        reviewer_model: v.model,
        reviewer_effort: v.model === astra ? v.effort : (v.effort ?? "high"),
        verdict: v.revoke ? "REJECT" : "APPROVE",
      }),
      "```",
    ].join("\n"),
  }));
  const pr = {
    number: 1,
    head: { sha: head },
    base: { sha: base, ref: "trusted-base" },
    body,
  };
  return decide({
    pr,
    owner: { login: owner, id: 7 },
    mergeBase,
    comments,
    trusted: models,
    target: models,
  }).state;
}

test("the writer never runs on a pull request target", () => {
  expect(workflow).not.toMatch(/pull_request_target/);
  expect(workflow).toContain("workflow_run:");
  expect(workflow).toContain("issue_comment:");
  expect(workflow).not.toContain("download-artifact");
});

test("owner comments without merge-base evidence cannot pass", async () => {
  expect(await check(astra, "Built-effort: high", pair, policy.models, false)).toBe("failure");
});

test("the exact Astra key takes two distinct independent families", async () => {
  for (const effort of ["high", "xhigh"]) {
    expect(await check(astra, "Built-effort: " + effort)).toBe("success");
    expect(await check(opus, "", [{ model: astra, effort }, { model: neon }])).toBe("success");
  }
});

test("unknown, retired and family-only labels cannot sign for the current policy", async () => {
  for (const model of [old, "gpt-6", "gpt-6.3-astra-high", "GPT-6.3-Astra"]) {
    expect(await check(model, "Built-effort: high")).toBe("failure");
    expect(await check(opus, "", [{ model, effort: "high" }, { model: neon }])).toBe("failure");
  }
});

test("Astra effort must be explicit and unambiguous", async () => {
  for (const line of [
    "",
    "Built-effort: medium",
    "Built-effort: high\nBuilt-effort: low",
    "Built-effort: high\n  Built-effort: medium",
  ]) {
    expect(await check(astra, line)).toBe("failure");
  }
  for (const effort of [undefined, "medium", "unknown"]) {
    expect(await check(opus, "", [{ model: astra, effort }, { model: neon }])).toBe("failure");
  }
});

test("a stale, mismatched, unrelated or withdrawn vote never supplies the other family", async () => {
  for (const other of [
    { sha: "b".repeat(40) },
    { author: old },
    { login: "stranger" },
    { model: astra, effort: "high" },
    { model: "gemini-4-neon-high" },
  ]) {
    expect(
      await check(astra, "Built-effort: high", [{ model: neon }, { model: opus, ...other }]),
    ).toBe("failure");
  }
  expect(
    await check(opus, "", [
      { model: neon },
      { model: astra, effort: "high" },
      { model: astra, revoke: true },
    ]),
  ).toBe("failure");
});

test("the PR cannot switch its own base policy or relabel an older decision", async () => {
  const previous = { [old]: "openai", [neon]: "google", [opus]: "anthropic" };
  expect(await check(astra, "Built-effort: high", pair, previous)).toBe("failure");
  expect(await check(old, "", pair, previous)).toBe("success");
});

test.each([
  [opus, astra],
  [astra, opus],
  [astra, astra],
])("reject conflicting or repeated author lines (%s then %s)", async (author, second) => {
  const votes = author === opus ? [{ model: astra, effort: "high" }, { model: neon }] : pair;
  expect(await check(author, "Built-effort: high", votes)).toBe("success");
  for (const declaration of ["Built-by: " + second, "Built-by:", "  Built-by: " + second]) {
    expect(await check(author, "Built-effort: high\r\n" + declaration, votes)).toBe("failure");
  }
});
