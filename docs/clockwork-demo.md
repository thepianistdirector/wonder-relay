# Try the Clockwork handoff

This draft is a local, two-seat demonstration of The Clockwork Relay. Use Node 22 in a cloud workspace. Run `npm ci` and `npm run dev`. Open the URL Vite prints. Give each player one side of a keyboard. A tap takes one turn, so the order of the taps matters.

| Role | Move and face | Take or place | Toss or flip |
| --- | --- | --- | --- |
| Amber | W A S D | F | E |
| Coral | Arrow keys | K | L |

**Who stays on A?** Either seat can do it. Try Amber first. Step up once. Coral goes right twice, up twice to face the crate, then presses K. Go down once to clear the gate. Amber steps back. Coral moves left twice, up once and left once. Press K to set the weight on the plate. Step down, then walk right to the checkered exit. Amber follows. The two players need separate spots on the cross around the flag.

To strand the carrier, take the crate one step farther into the alcove before releasing A. Rescue them by stepping back on A or use R to restore just this room. Replay repeats the current recording. The spring room asks you to launch the weight across the opening. In the vault, activate the upper switch and send the weight across the lower spring.

## Change what the next pair inherits

1. After the vault, choose **Remix a room**. Move the first plate to **South**, undo and redo. Start **Test this route**.
2. Try the old route. The gate stays shut. Reset and send Amber down instead of up. When Coral returns, step up with Amber and approach A from the right, one row below the start. Solve together.
3. Choose a nickname, make the link and save a relay file. Links contain a random origin code, the shared gate rule, plate positions and pair nicknames. The sender checks the win locally. The recording stays in memory and is excluded from the link and file. Anyone can edit the credits. Use a fictional credit. No identity check is provided.
4. Give the second pair the file and access to this same build. They choose **Open a relay** and select the file. A link also works when both pairs can reach the same origin. A localhost link only works on a computer serving the same build at that address.
5. Verify the new plate, the credit and a fresh two-seat start. Try another remix. The holder must still be on A when their partner lifts the crate. Try Far south and send a second version back. The original pair can open the reply in their sending tab to see **Your room came home**. This compares the branch prefix with the sent room in the current book. The new room always starts fresh.

The draft supports one plate, three sockets, four changes per chain and 300 turns per room between resets. It loads only built-in content. Version 3 assigns a random origin to each new chain. A version 2 reply stays in version 2. Use the same build for both pairs. Only Rings-capable readers can open a chapter with the `.rings` suffix. The earliest version 2 reader accepts plain chapters only. These older chains have no origin. Save each reply as its own file and open each older book in a fresh tab. Matching names cannot identify related books.Version 1 files containing moves are refused. The receiver checks structure and the fixed rule, with no proof of authorship or verification of a stranger’s win. Its short code is specific to this demo. It cannot import arbitrary assets or general room packages. Closing a tab loses unsaved progress. Remote multiplayer, rejoin, a full editor, remapping, accounts and gallery publishing remain open.

### Discover the difference together

In an incoming room, **Ask for a clue** offers a question about the current board. Wait until both players want help. Playing received rooms leaves route advice off. After winning, choose **Compare with the parent**. The engine plays your own turns against the previous plate position and tells you when the two gates first disagreed. Did your approach also solve their parent? No original recording travels. Reset clears the comparison.

Run `python3 scripts/check_surprise.py` against the preview to verify the clue leaves the board untouched and a failed run cannot reveal the comparison.

## Come home after the tab closes

After making a link, open **Our reply book** and choose **Save our book**. Keep the `.book` file. Send just the `.relay` file. When the other pair returns a changed chapter, restore the book in a fresh tab on the same build. Use **Open a relay** for their file. Look for **Your room came home**. Invite another pair to try the same starting file. Each distinct reply gets a button with the final nickname. Play them in either order. Save the book again to include both.

A book holds one sent room and up to eight distinct descendants, including nicknames and the choices in their chains. Until the first reply, a new send becomes the home chapter. A book with replies stays intact. Keep a different send and its reply as separate files or use a fresh tab. A restored copy merges with the same root only. Restoring never opens a chapter by itself. Choosing a chapter replaces your board. Keep the book private. Each file uses canonical JSON with a SHA-256 checksum to detect damage. Anyone can change the credits and calculate another checksum. Saving and restoring require Web Crypto on HTTPS or localhost.

After `npm run build`, run `python3 scripts/check_restore.py`. It starts successive local servers itself. The source shuts down before two fresh Chromium profiles open the sent file. Each solves and sends back a different change. A fresh profile restores both replies and another rejects a damaged copy in mid-game. The test compares final game states from scripted inputs kept outside the book. This exercises separate origins on one machine. Independent operators, licenses per creation, migration between engine versions and recovery of a hosted service are still untested.

## Reproduce the automated evidence

Run `npm run typecheck && npm test && npm run build`. Start `npx vite preview --port 4173 --strictPort`. In another terminal run `python3 scripts/check_handoff.py` with Python Playwright and Chromium installed. The script looks for Chromium on PATH, or use `CHROMIUM` to specify its executable. The Cloud run used Python 3.12, Playwright 1.62 and Chromium 156. This optional check runs outside repository CI.

The script drives real key presses, strands a carrier, resets, replays the win, reaches the vault, moves the plate, checks undo and redo, and rejects a bad version without changing the draft. It verifies that the old route fails, then compares the new win with results from two independent browser contexts opening the file and link. A separate oversized file must leave the original board untouched. The TypeScript tests compare per-turn hashes across three runs of each authored room.

These are scripted checks. They measure neither enjoyment nor the time a pair needs to discover the solution. Independent network clients, loss of connection and a human two-pair study remain untested.

### Make the shared gate readable

Choose **Rings** in the remix editor to draw a persistent border around plates and gates. The pattern identifies the channel. A check marks power and a short bar marks idle. A crate cannot cover these marks. Use Undo and Redo to compare. The marker choice travels with the room. Open **Read board positions** for text descriptions and **Tap controls for both players** for separate buttons with no held inputs. Use Grab to pick up or place, and Use to toss or flip.

Run `python3 scripts/check_cues.py` against the preview for a two-seat touch check in Chromium. This scripted check does not establish screen reader usability or replace an accessibility study.

### Invite a second editor without sharing a solution

Open **Check my remix** in the editor. **Suggest locally** searches with the game engine on this device. It compares the shortest approaches to the first pickup with each seat holding the plate, preferring the lower worst-case cost. A manual change of position takes priority. The search suggests a persistent border when a weight could hide the mark. It cannot judge a player's needs or certify a win. No model download, remote inference, account or network call is involved.

For help outside the game, download **Room JSON** and **Brief Markdown**. The editable room is a constrained variation of the built-in Threshold. Parent nicknames are optional and excluded by default. Send only the files you choose. Keep the draft open or save a private working copy. The other editor can return the example JSON change in the brief with the slot or cue adjusted. A proposal cannot change the rule or the credits.

Paste the response and choose **Preview proposal**. Try changing `"hold"` to `"solo"`. Expect a refusal with your work intact. Change a socket manually, then try the old proposal again. A stale revision requires a new export even after undo. Compare the suggested changes, discard or apply, undo if needed and win the new room before sending it. Only the pair can apply a proposal. Closing the tab loses unsaved work.

### When the other editor needs more time

Use **Save working copy** in the guide at the same revision as the exported Room JSON. Keep the `.workshop` file private. It contains the current design, revision and credited parent chain, including marker choices. It excludes moves, undos, the proposed response and your new nickname. Only the separate author brief omits prior nicknames by default.

After closing the tab, choose **Resume a remix** on the same build, check the preview and choose **Keep this board** to cancel or **Resume editing** to replace it. A reply for that revision still works. Making another edit retires the revision. Save and export again before seeking another suggestion. The checksum detects damage, not authorship. Anyone can create a working copy. Opening one gives no proof of play. A fresh win is required to send.

Run `npm run build:author` and `python3 scripts/check_resume.py` against the built preview. The script closes the original profile, runs the local command with the anonymous export, rejects a broken save and previews the proposed marker in a clean editor. A subsequent manual edit invalidates the old suggestion. Undo, test and check the parent credit on the new relay.

Run `npm run build:author` for the [local tools](author-tools.md), then `python3 scripts/check_guide.py` against the preview to reproduce rejection, recovery, a new win and the recording-free reply.
