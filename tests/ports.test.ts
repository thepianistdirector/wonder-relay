import { beforeAll, expect, test } from "vitest";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { brief, operations, operate } from "../src/author/guide";

const input = brief(
  "test-1",
  { slot: 2, cue: "plain" },
  [{ slot: 1, by: "Moss" }],
  false,
);
const text = JSON.stringify(input);
const command = "scripts/author.mjs";
beforeAll(() => {
  execFileSync("npm", ["run", "build:author"]);
}, 20000);

test("the CLI returns the same proposal, refusing extra fields", () => {
  for (const op of Object.keys(operations)) {
    const result = execFileSync(process.execPath, [command, op], {
      input: text,
    });
    expect(JSON.parse(result.toString())).toEqual(operate(op, input));
  }
  for (const data of [
    text + "x",
    JSON.stringify({ ...input, trace: "do not echo" }),
    "x".repeat(11000),
  ]) {
    const bad = spawnSync(process.execPath, [command, "room.remix"], {
      input: data,
    });
    expect(bad.status).not.toBe(0);
    expect(bad.stderr.toString()).not.toContain("do not echo");
  }
}, 15000);

test("loopback API answers all operations and rejects browser requests", async () => {
  const proc = spawn(process.execPath, [command, "api"]);
  try {
    const [ready] = await once(proc.stdout, "data");
    const base = ready.toString().trim();
    expect(base).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    for (const op of Object.keys(operations)) {
      const response = await fetch(base + "/v1/" + op, {
        method: "POST",
        body: text,
        headers: { "Content-Type": "application/json" },
      });
      expect(await response.json()).toEqual(operate(op, input));
    }
    for (const [type, status] of [
      ["application/json; charset=utf-8", 200],
      ['Application/JSON; Charset="UTF-8"', 200],
      ["application/json; charset=utf-16", 400],
      ["application/jsonp", 400],
      ["text/plain", 400],
    ] as const) {
      const res = await fetch(base + "/v1/room.remix", {
        method: "POST",
        headers: { "Content-Type": type },
        body: text,
      });
      expect(res.status, type).toBe(status);
    }
    for (const origin of ["https://example.org", "null"]) {
      const r = await fetch(base + "/v1/room.remix", {
        method: "POST",
        body: text,
        headers: { "Content-Type": "application/json", origin },
      });
      expect(r.status).toBe(403);
    }
  } finally {
    proc.kill();
  }
}, 12000);

test("the MCP SDK negotiates a proposal-only stdio session", async () => {
  const client = new Client({ name: "local-check", version: "1.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [command, "mcp"],
    env: {},
  });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual(Object.keys(operations));
    for (const t of tools) {
      expect(t.annotations?.readOnlyHint).toBe(true);
      const result = await client.callTool({
        name: t.name,
        arguments: { brief: input },
      });
      expect(result.structuredContent).toEqual(operate(t.name, input));
    }
    const failed = await client.callTool({
      name: "room.remix",
      arguments: { brief: { ...input, rule: "solo" } },
    });
    expect(failed.isError).toBe(true);
  } finally {
    await client.close();
  }
}, 12000);
