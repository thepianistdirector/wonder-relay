"use strict";

// Executed only from the default branch. Target policy can veto, never grant.
const bodyHash = (body) =>
  require("node:crypto").createHash("sha256").update(body.trim()).digest("hex");
const astra = "gpt-6.3-astra";
const opus = "claude-opus-5-5";
const enough = (effort) => effort === "high" || effort === "xhigh";
const full = (value) => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);
const text = (value) => typeof value === "string" && value.trim().length > 0;
const failed = (reason) => ({ state: "failure", reason });
const families = new Set(["openai", "anthropic", "google"]);
function family(trusted, target, id) {
  if (
    !text(id) ||
    id === "gemini-4-neon-medium" ||
    !trusted ||
    !target ||
    !Object.hasOwn(trusted, id) ||
    !Object.hasOwn(target, id)
  )
    return;
  if (trusted[id] === target[id] && families.has(trusted[id])) return trusted[id];
}

function record(comment, owner) {
  if (!owner?.id || comment.user?.id !== owner.id || comment.user.login !== owner.login) return;
  const lines = String(comment.body || "")
    .trim()
    .split(/\r?\n/);
  if (!lines[0].startsWith("<!-- review-bound v1 -->")) return;
  if (
    lines[0] !== "<!-- review-bound v1 -->" ||
    !Number.isSafeInteger(comment.id) ||
    comment.id <= 0 ||
    !text(comment.created_at) ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(comment.created_at) ||
    !Number.isFinite(Date.parse(comment.created_at)) ||
    comment.created_at !== comment.updated_at
  )
    throw Error("Expected an original owner comment");
  if (lines[1] !== "```json" || lines.at(-1) !== "```") throw Error("Invalid owner receipt");
  const body = lines.slice(2, -1).join("\n");
  const value = JSON.parse(body);
  // Preserve formatting freedom, reject duplicate or ambiguous keys.
  const compact = body.replace(/"(?:[^"\\]|\\.)*"|\s+/g, (token) =>
    token.startsWith('"') ? token : "",
  );
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    JSON.stringify(value) !== compact
  )
    throw Error("Ambiguous owner receipt");
  return value;
}

function ownerRecords(comments, owner, windowStart) {
  const rows = new Map();
  let last = 0;
  for (const comment of comments) {
    // A later edit may have removed the marker from a withdrawal.
    if (
      windowStart !== undefined &&
      comment.id >= windowStart &&
      comment.user?.id === owner.id &&
      comment.updated_at !== comment.created_at
    )
      throw Error("Owner history contains an edit");
    const entry = record(comment, owner);
    if (!entry) continue;
    if (comment.id <= last) throw Error("Invalid owner comment order");
    last = comment.id;
    rows.set(comment.id, entry);
  }
  return rows;
}

function identity(pr) {
  const lines = String(pr.body || "").split(/\r?\n/);
  const field = (key) => {
    const matches = lines.filter((line) => line.trimStart().startsWith(key + ":"));
    if (matches.length !== 1 || !matches[0].startsWith(key + ":")) return;
    const value = matches[0].slice(key.length + 1).trim();
    return /^\S+$/.test(value) ? value : undefined;
  };
  const model = field("Built-by");
  const effort = field("Built-effort");
  if (lines.some((line) => line.trimStart().startsWith("Built-by-effort:"))) return;
  const declaredEffort = lines.some((line) => line.trimStart().startsWith("Built-effort:"));
  if (!model || ((model === astra || declaredEffort) && !enough(effort))) return;
  return { model, effort };
}

function inScope(v, pr, mergeBase) {
  return (
    v?.pr_number === pr.number &&
    v.head_sha === pr.head.sha &&
    v.base_sha === pr.base.sha &&
    v.merge_base_sha === mergeBase &&
    v.pr_body_sha256 === bodyHash(pr.body)
  );
}
function matchesBuilder(v, builder) {
  return builder && v.author_model === builder.model && v.author_effort === builder.effort;
}

function correction(v) {
  if (
    v.round !== 3 ||
    Object.hasOwn(v, "reviewer_model") ||
    !Array.isArray(v.history) ||
    v.history.length !== 3 ||
    !Array.isArray(v.corrections) ||
    !v.corrections.length
  )
    return false;
  const findings = new Map();
  for (const [i, h] of v.history.entries()) {
    if (
      h?.round !== i + 1 ||
      !full(h.reviewed_sha) ||
      h.reviewed_sha === v.head_sha ||
      !full(h.merge_base_sha) ||
      !full(h.base_sha) ||
      h.author_model !== v.author_model ||
      h.author_effort !== v.author_effort ||
      h.opus?.model !== opus ||
      !enough(h.opus.effort) ||
      !["APPROVE", "CHANGES", "NEEDS_EVIDENCE"].includes(h.opus.verdict) ||
      h.astra?.model !== astra ||
      !enough(h.astra.effort) ||
      !["CLEAR", "FINDINGS", "UNVERIFIED"].includes(h.astra.outcome) ||
      !Array.isArray(h.findings)
    )
      return false;
    if ((h.opus.verdict !== "APPROVE" || h.astra.outcome !== "CLEAR") && !h.findings.length)
      return false;
    for (const item of h.findings) {
      if (!text(item?.id) || !text(item.summary)) return false;
      findings.set(item.id, h.reviewed_sha);
    }
  }
  const proof = (result, sha, outcome) =>
    result?.sha === sha &&
    text(result?.command) &&
    result.result === outcome &&
    text(result.observation);
  for (const item of v.corrections) {
    if (
      !findings.has(item?.id) ||
      !text(item.change) ||
      !proof(item.before, findings.get(item.id), "FAIL") ||
      !proof(item.after, v.head_sha, "PASS")
    )
      return false;
    findings.delete(item.id);
  }
  return findings.size === 0;
}

function ticket(comment) {
  const hash = require("node:crypto").createHash("sha256").update(comment.body).digest("hex");
  return "Preflight " + comment.id + " " + hash;
}

function decide({ pr, owner, comments, mergeBase, trusted, target }) {
  if (!full(pr.head.sha) || !full(pr.base.sha) || !full(mergeBase))
    return failed("Incomplete GitHub scope");
  const builder = identity(pr);
  const lookup = (id) => family(trusted, target, id);
  const authorFamily = lookup(builder?.model);
  if (!authorFamily) return failed("Unknown or ambiguous builder or effort");
  // The declaration alone grants nothing. Each owner record must attest it.
  const votes = new Map();
  let group,
    round = 0,
    fixed,
    plan;
  let previous = 0;
  for (const comment of comments) {
    let v;
    try {
      v = record(comment, owner);
    } catch {
      return failed("Malformed owner receipt");
    }
    if (!v) continue;
    if (comment.id <= previous || !full(v.head_sha))
      return failed("Unbound or duplicate owner evidence");
    previous = comment.id;
    if (v.head_sha !== pr.head.sha) continue;
    if (!inScope(v, pr, mergeBase)) {
      // Never preserve approvals through an unbound objection on this head.
      votes.clear();
      plan = undefined;
      group = undefined;
      continue;
    }
    if (v.kind !== undefined || v.review_id !== undefined || v.mode !== undefined)
      return failed("Mixed receipt formats");
    if (!matchesBuilder(v, builder) || !Number.isInteger(v.round) || v.round < 1 || v.round > 3)
      return failed("Invalid owner evidence");
    if (v.round < round) return failed("Out-of-order round");
    if (v.round !== round) {
      round = v.round;
      votes.clear();
      group = undefined;
      plan = undefined;
    }
    if (v.verdict === "PREFLIGHT") {
      const reviewers = v.reviewers;
      if (
        !Array.isArray(reviewers) ||
        reviewers.length !== 2 ||
        !reviewers.every((r) => lookup(r?.model) && enough(r.effort)) ||
        new Set([authorFamily, ...reviewers.map((r) => lookup(r.model))]).size !== 3 ||
        votes.size ||
        fixed ||
        !Number.isSafeInteger(comment.id)
      )
        return failed("Unsupported audit plan");
      plan = comment;
      continue;
    }
    if (typeof v.evidence_id !== "string" || !/^[0-9a-f]{16,64}$/.test(v.evidence_id))
      return failed("Invalid evidence ID");
    group ??= v.evidence_id;
    if (group !== v.evidence_id) return failed("Mixed evidence IDs");
    if (v.verdict === "BUILDER_FIXED") {
      if (fixed || !correction(v)) return failed("Incomplete final correction");
      fixed = v;
      continue;
    }
    const reviewer = lookup(v.reviewer_model);
    if (!reviewer || reviewer === authorFamily) return failed("Reviewer must be independent");
    if (v.verdict !== "APPROVE") {
      votes.delete(reviewer);
      plan = undefined;
      continue;
    }
    if (
      !enough(v.reviewer_effort) ||
      (v.findings !== undefined && (!Array.isArray(v.findings) || v.findings.length))
    )
      return failed("Insufficient reviewer effort");
    if (
      plan &&
      !record(plan, owner).reviewers.some(
        (r) => r.model === v.reviewer_model && r.effort === v.reviewer_effort,
      )
    )
      return failed("Unexpected reviewer");
    votes.set(reviewer, v.reviewer_model);
  }
  // Historical technical labels, even APPROVE, never enter the current vote map.
  if (votes.size === 2)
    return { state: "success", reason: "Two independent owner-attested approvals", fixed };
  if (fixed)
    return {
      state: "pending",
      reason: "Final correction recorded. Independent approvals pending",
      fixed,
    };
  if (plan && !votes.size) return { state: "pending", reason: ticket(plan) };
  return failed("Two eligible current approvals required");
}

module.exports = {
  bodyHash,
  ownerRecords,
  family,
  astra,
  opus,
  enough,
  text,
  decide,
  record,
  identity,
  matchesBuilder,
  inScope,
  ticket,
  full,
};
