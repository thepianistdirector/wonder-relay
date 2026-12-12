"""Keep published tasks, proposed evidence and the long horizon distinguishable."""
import json
import unittest
from validate_repo import REPO_ROOT


class ReturnJourneyTest(unittest.TestCase):
    def setUp(self):
        self.plan = json.loads((REPO_ROOT / "project-plan.json").read_text())
        self.contracts = json.loads((REPO_ROOT / "tanduna/quests.json").read_text())

    def test_milestones_map_every_active_and_later_contract_once(self):
        self.assertEqual("tanduna/quests.json", self.plan["questFile"])
        self.assertEqual("ROADMAP.md", self.plan["roadmapFile"])
        items = self.plan["milestones"]
        self.assertEqual([f"M{i}" for i in range(1, 9)], [m["id"] for m in items])
        self.assertEqual("11122334", "".join(m["quarter"][1] for m in items))
        current = self.contracts["quests"] + self.contracts["later"]
        self.assertCountEqual([(q["milestone"], q["id"]) for q in current],
                              [(m["id"], q) for m in items for q in m["questIds"]])
        self.assertEqual([], items[-1]["questIds"])
        self.assertTrue(set(items[-1]["evidenceFrom"]) <= {q["id"] for q in current})
        self.assertIn("WR-Q83", items[-1]["evidenceFrom"])
        self.assertIn("offline", items[-1]["target"])

    def test_demo_text_and_quest_membership_match(self):
        roadmap = (REPO_ROOT / self.plan["roadmapFile"]).read_text()
        self.assert_demo_rows(roadmap)
        for item in self.plan["milestones"]:
            self.assertIn(item["target"], roadmap)
        for year in (2029, 2031, 2036):
            self.assertIn(str(year), roadmap)
        for metric in self.plan["annualTargets"]:
            self.assertIn(f'{metric["count"]:,} {metric["unit"]}', roadmap)

    def assert_demo_rows(self, roadmap):
        waves = self.contracts["waves"]
        self.assertEqual(6, len(waves))
        expected = []
        for wave in waves:
            ids = ", ".join(q[4:] for q in wave["quests"])
            expected.append(
                f'| {wave["dates"]} | **{wave["name"]}** · {ids} | '
                f'{wave["done"]} | {wave["observe"]} |'
            )
        header = "| Window | Demo and quest numbers | Show this | Observe together |"
        lines = roadmap.splitlines()
        self.assertEqual(1, lines.count(header))
        start = lines.index(header) + 2
        self.assertEqual(expected, lines[start:start + len(waves)])
        self.assertFalse(lines[start + len(waves)].startswith("|"))

    def test_swapping_observations_fails_even_if_all_words_remain(self):
        roadmap = (REPO_ROOT / self.plan["roadmapFile"]).read_text()
        first, second = (w["observe"] for w in self.contracts["waves"][:2])
        swapped = roadmap.replace(first, "@@FIRST@@").replace(second, first)
        with self.assertRaises(AssertionError):
            self.assert_demo_rows(swapped.replace("@@FIRST@@", second))

    def test_proposed_checks_reference_current_briefs(self):
        active = {q["id"]: q for q in self.contracts["quests"]}
        for key, item in self.contracts["reviewNotes"].items():
            self.assertEqual(active[key]["revision_id"], item["against"])
            self.assertTrue(item["check"] and item["exclude"])
        self.assertIn("WR-Q83", self.contracts["reviewNotes"])

    def test_gallery_success_fixture_has_a_separate_owner(self):
        active = {q["id"]: q for q in self.contracts["quests"]}
        fixture = "tests/server/gallery.test.ts"
        self.assertIn(fixture, active["WR-Q62"]["scope_paths"])
        proof = active["WR-Q87"]
        self.assertIn("WR-Q62", proof["depends_on"])
        self.assertIn(fixture, proof["test_command"])
        self.assertNotIn(fixture, proof["scope_paths"])
        note = self.contracts["reviewNotes"]["WR-Q87"]
        self.assertIn(fixture, note["check"])
        self.assertIn("422", note["check"])
