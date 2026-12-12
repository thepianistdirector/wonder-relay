/// <reference types="vite/client" />
import { expect, test } from "vitest";
import policy from "../.github/review-models.json";
import workflow from "../.github/workflows/review-bound.yml?raw";

// Exercise the checked-in reader with synthetic objects and no GitHub connection.
const script = workflow.split("          script: |\n")[1]!;
const run = new Function(
  "github",
  "context",
  "core",
  "return (async () => {\n" + script + "\n})()",
);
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
) {
  const comments = votes.map((v) => ({
    user: { login: v.login ?? owner },
    body: [
      "<!-- review-bound v1 -->",
      "```json",
      JSON.stringify({
        head_sha: v.sha ?? head,
        round: 1,
        author_model: v.author ?? author,
        reviewer_model: v.model,
        reviewer_effort: v.effort,
        verdict: v.revoke ? "REJECT" : "APPROVE",
      }),
      "```",
    ].join("\n"),
  }));
  const pr = {
    head: { sha: head },
    base: { ref: "trusted-base" },
    body: "Built-by: " + author + "\n" + effort,
  };
  const statuses: string[] = [];
  const failures: string[] = [];
  const github = {
    rest: {
      pulls: { get: async () => ({ data: pr }) },
      repos: {
        getContent: async ({ ref, path }: { ref: string; path: string }) => {
          expect(ref).toBe("trusted-base");
          expect(path).toBe(".github/review-models.json");
          return { data: { content: btoa(JSON.stringify({ models })) } };
        },
        createCommitStatus: async ({
          sha,
          state,
        }: {
          sha: string;
          state: string;
        }) => {
          expect(sha).toBe(head);
          statuses.push(state);
        },
      },
      issues: { listComments: () => comments },
    },
    paginate: async () => comments,
  };
  await run(
    github,
    {
      repo: { owner, repo: "fixture" },
      eventName: "pull_request_target",
      payload: { pull_request: { number: 1 } },
    },
    { setFailed: (reason: string) => failures.push(reason) },
  );
  expect(statuses).toHaveLength(1);
  expect(failures).toHaveLength(statuses[0] === "success" ? 0 : 1);
  return statuses[0];
}

test("the exact Astra key takes two distinct independent families", async () => {
  for (const effort of ["high", "xhigh"]) {
    expect(await check(astra, "Built-effort: " + effort)).toBe("success");
    expect(
      await check(opus, "", [{ model: astra, effort }, { model: neon }]),
    ).toBe("success");
  }
});

test("unknown, retired and family-only labels cannot sign for the current policy", async () => {
  for (const model of [old, "gpt-6", "gpt-6.3-astra-high", "GPT-6.3-Astra"]) {
    expect(await check(model, "Built-effort: high")).toBe("failure");
    expect(
      await check(opus, "", [{ model, effort: "high" }, { model: neon }]),
    ).toBe("failure");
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
    expect(
      await check(opus, "", [{ model: astra, effort }, { model: neon }]),
    ).toBe("failure");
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
      await check(astra, "Built-effort: high", [
        { model: neon },
        { model: opus, ...other },
      ]),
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
  expect(await check(astra, "Built-effort: high", pair, previous)).toBe(
    "failure",
  );
  expect(await check(old, "", pair, previous)).toBe("success");
});

test.each([
  [opus, astra],
  [astra, opus],
  [astra, astra],
])(
  "reject conflicting or repeated author lines (%s then %s)",
  async (author, second) => {
    const votes =
      author === opus
        ? [{ model: astra, effort: "high" }, { model: neon }]
        : pair;
    expect(await check(author, "Built-effort: high", votes)).toBe("success");
    for (const declaration of [
      "Built-by: " + second,
      "Built-by:",
      "  Built-by: " + second,
    ]) {
      expect(
        await check(author, "Built-effort: high\r\n" + declaration, votes),
      ).toBe("failure");
    }
  },
);
