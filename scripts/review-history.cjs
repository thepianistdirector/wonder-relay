"use strict";

// Historical records have their own wire format. Never insert them into
// the ordinary vote map, including the Opus APPROVE on a reviewed parent.
const {
  identity,
  ownerRecords,
  bodyHash,
  family,
  astra,
  opus,
  enough,
  text,
  full,
} = require("./review-bound.cjs");
const digest = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const project = "thepianistdirector/wonder-relay";

function proof(fixes, findings, head) {
  if (!Array.isArray(fixes) || !findings.size || fixes.length !== findings.size) return false;
  for (const fix of fixes) {
    if (
      !findings.has(fix?.id) ||
      !text(fix.finding) ||
      !text(fix.correction) ||
      !text(fix.test) ||
      fix.before?.sha !== findings.get(fix.id) ||
      fix.after?.sha !== head ||
      fix.before.result !== "FAIL" ||
      fix.after.result !== "PASS" ||
      !text(fix.before.observation) ||
      !text(fix.after.observation) ||
      fix.before.observation.trim() === fix.after.observation.trim()
    )
      return false;
    findings.delete(fix.id);
  }
  return findings.size === 0;
}

// Public, fixed repository and numeric ID only. No token or additional workflow grants.
async function readPublicRun(id) {
  const response = await fetch(
    "https://api.github.com/repos/" + project + "/actions/runs/" + id,
    { redirect: "error", signal: AbortSignal.timeout(15000) },
  );
  if (!response.ok) throw Error("CI unavailable");
  return response.json();
}

async function verifiedHistory({
  pr,
  owner,
  comments,
  mergeBase,
  trusted,
  target,
  archive,
  compare,
  getCommit,
}) {
  const rows = ownerRecords(comments, owner);
  const final = [...rows.values()].at(-1);
  const pin = archive?.pulls?.[pr.number];
  const author = identity(pr);
  const head = pr.head.sha;
  if (
    !pin ||
    pr.number === 31 ||
    archive.repository !== project ||
    pr.base.repo.full_name !== project ||
    pr.head.repo?.full_name !== project ||
    pr.user.id !== owner.id ||
    author?.model !== astra ||
    family(trusted, target, astra) !== "openai" ||
    family(trusted, target, opus) !== "anthropic" ||
    !final ||
    final.repo !== project ||
    final.pull_number !== pr.number ||
    final.target_sha !== pr.base.sha ||
    final.mode !== "neon-quota-outage" ||
    final.round !== 3 ||
    pin.round !== 3 ||
    final.author_model !== astra ||
    final.author_effort !== author.effort ||
    final.pr_body_sha256 !== bodyHash(pr.body) ||
    final.reviewer_model !== undefined ||
    final.head_sha !== head ||
    pin.candidate !== head ||
    final.base_sha !== mergeBase ||
    !digest(pin.digest) ||
    final.evidence_sha256 !== pin.digest ||
    !digest(archive.quotaEvidence) ||
    final.quota_evidence_sha256 !== archive.quotaEvidence ||
    pin.digest === archive.quotaEvidence
  )
    return false;

  const fixed = final.kind === "builder_correction" && final.verdict === "BUILDER_FIXED";
  if (!fixed && (final.kind !== "grouped_review" || final.verdict !== "RECORDED")) return false;
  const steps = fixed ? final.rounds : [final];
  if (
    !Array.isArray(steps) ||
    steps.length !== (fixed ? 3 : 1) ||
    pin.reviewed !== steps.at(-1)?.head_sha ||
    pin.base !== steps.at(-1)?.base_sha ||
    pin.opus !== "APPROVE" ||
    pin.astra !== (fixed ? "FINDINGS" : "CLEAR")
  )
    return false;

  // Resolve the exact owner-comment suffix in order. This also rejects a
  // withdrawal between results, after the pair, or after the attestation.
  const ids = [...rows.keys()];
  const first = ids.length - 1 - steps.length * 2;
  if (first < 0) return false;
  const reviewed = new Set([head, ...steps.map((step) => step?.head_sha)]);
  for (const id of ids.slice(0, first)) {
    const row = rows.get(id);
    if (!full(row.head_sha) || reviewed.has(row.head_sha)) return false;
  }
  const findings = new Map(),
    sources = new Set();
  let prior;
  for (const [index, step] of steps.entries()) {
    const round = fixed ? index + 1 : 3;
    if (
      step?.round !== round ||
      !full(step.head_sha) ||
      !full(step.base_sha) ||
      step.technical !== ids[first + index * 2] ||
      step.supplementary !== ids[first + index * 2 + 1]
    )
      return false;
    const technical = rows.get(step.technical),
      extra = rows.get(step.supplementary);
    if (
      !["APPROVE", "CHANGES", "NEEDS_EVIDENCE"].includes(technical.verdict) ||
      !["CLEAR", "FINDINGS"].includes(extra.verdict) ||
      technical.pr_body_sha256 !== extra.pr_body_sha256 ||
      (round === 3 && (technical.verdict !== pin.opus || extra.verdict !== pin.astra))
    )
      return false;
    for (const [row, model, key] of [
      [technical, opus, "opus"],
      [extra, astra, "astra"],
    ]) {
      if (
        row.round !== round ||
        row.head_sha !== step.head_sha ||
        row.base_sha !== step.base_sha ||
        row.author_model !== astra ||
        row.author_effort !== author.effort ||
        row.reviewer_model !== model ||
        !enough(row.effort) ||
        !digest(row.pr_body_sha256) ||
        !digest(row.review_id) ||
        row.review_id !== archive.sources?.[round]?.[key] ||
        sources.has(row.review_id) ||
        !Array.isArray(row.findings) ||
        row.findings.some((id) => !text(id) || id !== id.trim()) ||
        new Set(row.findings).size !== row.findings.length ||
        ["APPROVE", "CLEAR"].includes(row.verdict) !== (row.findings.length === 0) ||
        row.evidence_sha256 !== pin.digest ||
        (!fixed && row.pr_body_sha256 !== final.pr_body_sha256)
      )
        return false;
      sources.add(row.review_id);
      for (const finding of row.findings) findings.set(finding, step.head_sha);
    }
    if (fixed) {
      if (
        step.head_sha === head ||
        (await compare(pr.base.sha, step.head_sha)).merge_base_commit.sha !== step.base_sha
      )
        return false;
      if (
        prior &&
        prior !== step.head_sha &&
        (await compare(prior, step.head_sha)).status !== "ahead"
      )
        return false;
      prior = step.head_sha;
    }
  }
  if (!fixed) return pin.reviewed === head;
  if (
    !proof(final.fixes, findings, head) ||
    final.reviewed_parent !== prior ||
    !text(final.checks) ||
    !Number.isSafeInteger(final.check_run_id) ||
    final.check_run_id <= 0
  )
    return false;
  const commit = await getCommit(head);
  if (commit.sha !== head || commit.parents.length !== 1 || commit.parents[0].sha !== prior)
    return false;
  const run = await readPublicRun(final.check_run_id);
  return (
    run?.id === final.check_run_id &&
    run.path === ".github/workflows/ci.yml" &&
    run.event === "pull_request" &&
    run.repository?.full_name === project &&
    run.head_repository?.full_name === project &&
    run.head_sha === head &&
    run.status === "completed" &&
    run.conclusion === "success" &&
    Array.isArray(run.pull_requests) &&
    run.pull_requests.some((p) => p.number === pr.number)
  );
}
module.exports = { verifiedHistory };
