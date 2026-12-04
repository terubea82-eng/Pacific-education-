import importlib.util
import unittest

SPEC = importlib.util.spec_from_file_location("engine", "automation/pacedu_worksheet_production_engine.py")
engine = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(engine)

class EngineTests(unittest.TestCase):
    def test_batch_day_ranges(self):
        self.assertEqual(engine.BATCHES["A"], (1, 50))
        self.assertEqual(engine.BATCHES["B"], (51, 100))
        self.assertEqual(engine.BATCHES["C"], (101, 115))

    def test_all_fourteen_level_labels(self):
        self.assertEqual(len(engine.LEVELS), 14)
        self.assertEqual(engine.LEVELS[0], "ECE")
        self.assertEqual(engine.LEVELS[-1], "Form 7")

    def test_fald_and_pathways(self):
        self.assertEqual(len(engine.FALD), 6)
        self.assertEqual(set(engine.PATHWAYS), {"copper", "bronze", "silver", "gold"})

if __name__ == "__main__":
    unittest.main()
