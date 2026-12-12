"""Keep the demo plan executable without reviving retired work."""
import json
import unittest

from validate_repo import REPO_ROOT, validate_quests


class RelayPlanTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((REPO_ROOT / "tanduna/quests.json").read_text())

    def test_reconciled(self):
        active = self.data["quests"]
        self.assertEqual(36, len(active))
        self.assertEqual(49, len(self.data["replaced"]))
        self.assertEqual({"WR-Q02", "WR-Q04", "WR-Q64", "WR-Q70"},
                         {q["id"] for q in active if not q["depends_on"]})

    def test_invalid_edges(self):
        for edge in ("WR-Q13", "WR-Q99", self.data["quests"][0]["id"]):
            with self.subTest(edge=edge):
                self.data["quests"][0]["depends_on"] = [edge]
                errors = []
                validate_quests(self.data, errors)
                self.assertTrue(errors)

    def test_duplicate_or_missing_demo(self):
        for ids in ([], ["WR-Q64", "WR-Q64"]):
            self.data["waves"][0]["quests"] = ids
            errors = []
            validate_quests(self.data, errors)
            self.assertTrue(errors)

    def test_wave_keys_are_unique_even_when_memberships_agree(self):
        original, other = self.data["waves"][:2]
        original["key"] = other["key"]
        for quest in self.data["quests"]:
            if quest["id"] in original["quests"]:
                quest["wave"] = original["key"]
        errors = []
        validate_quests(self.data, errors)
        self.assertIn("Missing or duplicate demo key: W2", errors)

    def test_replacement_ids_are_independent_of_task_ids(self):
        first, second = self.data["replaced"][:2]
        self.assertNotEqual(first["tanduna_task_id"], second["tanduna_task_id"])
        self.assertNotEqual(first["replaced_by"], second["replaced_by"])
        for bad in (first["id"], "", "   ", None):
            with self.subTest(bad=bad):
                second["id"] = bad
                errors = []
                validate_quests(self.data, errors)
                self.assertIn("Missing or duplicate replacement quest ID", errors)
