// The local transports offer pure operations. Only the in-game editor applies changes.
import { createServer } from "node:http";
import { operate, operations } from "../dist-author/guide.js";

const limit = 8192;
async function input(stream) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) throw Error("Brief too large.");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Error("Expected a JSON brief.");
  }
}

function api() {
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    function reply(status, value) {
      res.writeHead(status);
      res.end(JSON.stringify(value));
    }
    const { port } = server.address();
    if (
      req.headers.host !== "127.0.0.1:" + port ||
      req.headers.origin !== undefined ||
      req.headers["sec-fetch-site"]
    )
      return reply(403, { error: "Local clients only." });
    if (
      req.method !== "POST" ||
      !/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(
        req.headers["content-type"] ?? "",
      )
    )
      return reply(400, { error: "POST application/json required." });
    const op = req.url?.slice(4);
    if (!req.url?.startsWith("/v1/") || !Object.hasOwn(operations, op))
      return reply(404, { error: "Unknown operation." });
    if (Number(req.headers["content-length"]) > limit)
      return reply(413, { error: "Brief too large." });
    try {
      reply(200, operate(op, await input(req)));
    } catch {
      reply(400, { error: "Invalid brief." });
    }
  });
  server.listen(0, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + server.address().port),
  );
}

async function mcp() {
  const { Server } = await import("@modelcontextprotocol/sdk/server/index.js");
  const { StdioServerTransport } =
    await import("@modelcontextprotocol/sdk/server/stdio.js");
  const { CallToolRequestSchema, ListToolsRequestSchema } =
    await import("@modelcontextprotocol/sdk/types.js");
  const server = new Server(
    { name: "wonder-relay", version: "1.0.0" },
    { capabilities: { tools: {} } },
  );
  const slot = { type: "integer", minimum: 0, maximum: 2 };
  const object = (properties) => ({
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  });
  const schema = object({
    brief: object({
      format: { type: "string", const: "wr-room/1" },
      revision: { type: "string", pattern: "^[a-zA-Z0-9_-]{1,64}$" },
      parent: slot,
      rule: { type: "string", const: "hold" },
      room: object({ slot, cue: { type: "string", enum: ["plain", "rings"] } }),
      lineage: {
        type: "array",
        maxItems: 4,
        items: { type: "string", pattern: "^[a-zA-Z0-9_-]{1,16}$" },
      },
    }),
  });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: Object.entries(operations).map(([name, description]) => ({
      name,
      description,
      inputSchema: schema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    })),
  }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    try {
      const args = params.arguments;
      if (
        !args ||
        Object.keys(args).length !== 1 ||
        !Object.hasOwn(args, "brief")
      )
        throw Error();
      const result = operate(params.name, args.brief);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    } catch {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "Unsupported operation or invalid room brief.",
          },
        ],
      };
    }
  });
  await server.connect(new StdioServerTransport());
}

const op = process.argv[2];
try {
  if (op === "api") api();
  else if (op === "mcp") await mcp();
  else if (Object.hasOwn(operations, op))
    console.log(JSON.stringify(operate(op, await input(process.stdin))));
  else throw Error("Choose api, mcp or a domain operation.");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
