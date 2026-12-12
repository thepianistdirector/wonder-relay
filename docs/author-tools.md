# One editable room, four local operations

Use Node 22. Run `npm ci` and `npm run build:author`. The author tools run separately from the web build. They operate only on the bounded JSON brief you supply. They cannot open an editor, accept a proposal, claim work, contact a provider or post a room.

In **Remix a room → Check my remix**, save Room JSON and Brief Markdown. Keep the tab open or [save a private working copy](clockwork-demo.md#when-the-other-editor-needs-more-time). Use the same brief across clients or pass the two files to a human collaborator offline. The example below contains no pair names. Change the revision to the one in your own file before testing a returned proposal in your editor.

```json
{"format":"wr-room/1","revision":"demo-1","parent":0,"rule":"hold","room":{"slot":2,"cue":"plain"},"lineage":[]}
```

| Operation | Result |
| --- | --- |
| `room.remix` | A proposed socket and cue, preserving a manual plate change and the hold rule |
| `accessibility.check` | Whether both seat assignments reach pickup, and whether a crate can obscure the plate |
| `clue.preview` | A non-directional prompt for the author |
| `trail.trace` | Only the ordered nicknames explicitly included in the export |

## Run a check or propose a change

```sh
node scripts/author.mjs accessibility.check < draft.room.json
node scripts/author.mjs room.remix < draft.room.json
```

Paste the second command's JSON in the editor. Preview the difference. Change the plate yourself, then try that same proposal. It should be stale. Re-export, review the updated proposal, apply it and undo it. The game still requires a fresh win before sending a chapter.

For an in-process client, import `operate` from `src/author/guide.ts` in TypeScript or `dist-author/guide.js` in Node after the build. Call `operate("room.remix", brief)`.

## Optional local clients

- **HTTP** — Run `node scripts/author.mjs api`. POST the same JSON to `/v1/room.remix` or another named operation at the printed loopback address. Send `Content-Type: application/json`. The listener has no account system or saved data. Use only on a trusted machine. Browser origins are refused. Stop with Ctrl+C. Do not proxy it to the web.
- **MCP** — A compatible stdio client can launch `node` with arguments `/absolute/path/to/scripts/author.mjs` and `mcp`. Discover tools, then supply `{"brief": …}` with the exported object in place of the ellipsis. The server offers read-only tools. No tool takes a filename, token or callback. Build before launching. CLI and HTTP inputs are limited to 8192 bytes.

The automated check uses the official MCP TypeScript SDK client against the stdio server. Run `npm test -- tests/ports.test.ts`. Codex, Claude Code, Antigravity and T3 Code are interoperability targets. Verify each client's actual tool support before use. No vendor account has been tested here. Each client keeps its permitted sign-in locally. Using a connected agent could send its context off-device. Review the data and cost before authorizing any such use. There is no hosted inference, subscription relay or automatic fallback.
