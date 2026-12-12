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
        waves = self.contracts["waves"]
        self.assertEqual(6, len(waves))
        for wave in waves:
            for field in ("name", "done", "observe"):
                self.assertIn(wave[field], roadmap)
            self.assertIn(", ".join(q[4:] for q in wave["quests"]), roadmap)
        for item in self.plan["milestones"]:
            self.assertIn(item["target"], roadmap)
        for year in (2029, 2031, 2036):
            self.assertIn(str(year), roadmap)
        for metric in self.plan["annualTargets"]:
            self.assertIn(f'{metric["count"]:,} {metric["unit"]}', roadmap)

    def test_proposed_checks_reference_current_briefs(self):
        active = {q["id"]: q for q in self.contracts["quests"]}
        for key, item in self.contracts["reviewNotes"].items():
            self.assertEqual(active[key]["revision_id"], item["against"])
            self.assertTrue(item["check"] and item["exclude"])
        self.assertIn("WR-Q83", self.contracts["reviewNotes"])
