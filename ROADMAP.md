# Wonder Relay Roadmap

## What Wonder Relay changes

Most co-op games end when the credits roll. Friends finish an evening of puzzles together and the world stops there; making the next puzzle for someone else takes a game engine, weeks of learning and a store account.

Wonder Relay turns playing together into making together. Two to four friends open a link in a browser, with nothing to install and nothing to buy, and solve small hands-on puzzle rooms with crates, springs, plates and gates. Then they spend three minutes changing one room in a toy-simple editor and send it to another group as the next chapter, with their names on it. Rooms travel from group to group like a relay, and every room remembers who made it and what it was remixed from.

It is open source (GNU AGPL-3.0), written in TypeScript for the browser, and has no marketplace, no paid items, no tokens and no AI-generated worlds.

---

## The next 3 months (December 2026 to early March 2027)

The quarter is planned as seven waves of one to two weeks. Every wave ends with something a person can check. All quests for these waves are published on [Tanduna](https://tanduna.com/projects/wonder-relay), and their full text lives in [`tanduna/quests.json`](tanduna/quests.json).

### Month 1 (mid-December to mid-January): the rules and the rooms

The first month makes the game real without a screen. The design documents land first, then the puzzle rules: walking, carrying and tossing crates, plates and switches that power gates, springs that launch things, and an instant reset. By mid-January the three starter rooms exist as checked data, and an automated run proves that two players can finish each one and recover from mistakes.

- **Wave 1: Starter quests** (Dec 8 to Dec 13). Done when the play rules, accessible symbols, co-op pings, English and Spanish strings and room test fixtures are written down, so the code waves build on agreed designs.
- **Wave 2: The puzzle rules run** (Dec 14 to Dec 27). Done when players can move, carry and toss crates, press plates, flip switches, ride springs, open gates and finish a room in automated tests, and the same inputs always give the same result.
- **Wave 3: Three rooms you can finish** (Dec 28 to Jan 10). Done when the three starter rooms exist as checked data, an automated run proves two players can solve each one, and every room recovers from mistakes with one reset.

### Month 2 (mid-January to mid-February): play it in the browser, together

The second month puts the game in front of people. First two friends share one keyboard in a browser tab and play all three rooms, with every piece readable without color or sound. Then they move to two computers: a four-letter code brings a friend into the room, and the server keeps both screens in step through lag and dropped Wi-Fi.

- **Wave 4: Play in a browser tab** (Jan 11 to Jan 24). Done when two people sharing one keyboard can open the web page and play all three rooms from start to finish, with every piece readable without color or sound.
- **Wave 5: Play together online** (Jan 25 to Feb 7). Done when two people on different computers join the same room with a four-letter code and finish the three rooms together, even through lag and a dropped connection.

### Month 3 (mid-February to early March): remix it and pass it on

The third month delivers the promise of the project. After the finale, players open any room in the editor, move and wire pieces with undo, read plain warnings when something would break, and test their change at once. Then they send the room to friends as a file or a link, and the next group plays it and sees who made it. Basic accounts and the public gallery follow in March, completing the first release.

- **Wave 6: Remix a room in three minutes** (Feb 8 to Feb 21). Done when a player can open any starter room in the editor, place and wire pieces with undo, read plain-language warnings, and test the change instantly.
- **Wave 7: Pass it on** (Feb 22 to Mar 7). Done when a group can share its remixed room as a file or a link, and another group opens it, plays it and sees who made it, while broken or hostile files are rejected safely.

---

## The next 12 months (December 2026 to December 2027)

### Quarter 1 (December to March): v0.1, play, remix, pass it on

At the end of the quarter, two friends can open a link, solve three co-op rooms in about five minutes, remix one room in three minutes and send it to another group, who plays it without installing anything and sees who made it. Basic accounts and a public gallery let creators publish rooms under their name. Today none of this is playable; only the design and the room format exist.

### Quarter 2 (April to June): v0.3, build together

At the end of the quarter, two to four friends can build a room together live in the same editor, flipping between building and testing in one key press. They can use a gamepad or a tablet as well as a keyboard, talk without words through pings, and use a dozen new pieces such as pulleys, conveyor belts, timed chimes and mirror beams. Published rooms link into branching trails of chapters.

### Quarter 3 (July to September): v0.6, trust what you play

At the end of the quarter, every room in the public gallery comes with a recorded run that proves it can be finished, so nobody wastes an evening on an impossible room. Stuck groups can ask for a ghost hint. Players can play in English, Spanish and community languages, with motor, reading and timing assists checked in real sessions, and can report a broken or abusive room without breaking the trail it belongs to.

### Quarter 4 (October to December): v1.0, run your own relay

At the end of the quarter, a teacher, a library or a friend group can run their own Wonder Relay server with one command, back it up and restore it with every creator's credit intact, and share trails with other servers. Creators can publish visual theme packs made of plain data. The project publishes what it really costs to host and moderate.

### Milestones behind the quarters

| Quarter | Milestone | Observable outcome |
|---|---|---|
| Q1 | M1 Rules and starter rooms | The same inputs always give the same game; the three rooms are proven solvable and recoverable. |
| Q1 | M2 Playable co-op in the browser | Two players finish all three rooms on one keyboard and online, through lag and disconnects. |
| Q1 | M3 Editor, packages, accounts and gallery | A remix is built, checked, shared and finished by another group; hostile files are rejected. |
| Q2 | M4 Live co-op editing and a bigger toybox | Concurrent edits converge; every new piece passes replay and reset tests; keyboard, gamepad and touch all work. |
| Q2 | M5 Trails and credit | A missing chapter shows a clear skip path; every chapter shows its author, remix history and license. |
| Q3 | M6 Proven rooms and ghost hints | An impossible room is kept out of the gallery with a clear reason; proven rooms replay identically everywhere. |
| Q3 | M7 Safe curation, languages and accessibility | A removed room leaves a placeholder that keeps its trail playable; the top barriers from real sessions are fixed. |
| Q4 | M8 Self-hosting, federation and open costs | An independent operator restores a backup on a new host with every credit intact; hosting and moderation costs are published. |

---

## In 3 years (end of 2029)

Wonder Relay is where friends make small games for each other on the open web. Tens of thousands of rooms, each proven solvable and each carrying its full credit trail, are linked into trails in many languages. A group that finishes a trail on a Friday night adds its own chapter before going to bed, and a group on another continent plays it the next morning. Schools, libraries and clubs run their own servers and trade trails with each other, so a class can build a puzzle trail together and send it to a partner class abroad. People who have never written code create new piece packs and themes as plain data that anyone can use. The game runs well on a cheap phone and on a school laptop, and every assist that helps one disabled player is on by default for everyone who needs it.

## In 5 years (end of 2031)

Making a co-op puzzle for friends is as ordinary as sharing a photo, and it belongs to the people who make it. The Wonder Relay room format is an open standard that other games and tools read and write, so a room built here can be played elsewhere and the other way round. Worlds outlive any company because they are open data on servers that anyone can run, with credit preserved across every remix. A whole generation of players has learned logic, cooperation and design by passing puzzles to each other, and the network is run by its community of creators, teachers and server operators, with no ads, no paid boosts and no generated filler.

---

## Out of scope

Marketplaces, paid cosmetics, tokens or any speculative economy; AI-generated worlds; open unmoderated public chat for children.
