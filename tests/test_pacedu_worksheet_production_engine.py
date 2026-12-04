import importlib.util
import unittest
SPEC = importlib.util.spec_from_file_location("engine", "automation/pacedu_worksheet_production_engine.py")
engine = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(engine)

class EngineTests(unittest.TestCase):
    def test_batch_day_ranges(self):
        self.assertEqual(list(engine.range(*[1, 51])), list(range(1, 51)))
        self.assertEqual(list(engine.range(*[51, 101])), list(range(51, 101)))
        self.assertEqual(list(engine.range(*[101, 116])), list(range(101, 116)))

    def test_all_fourteen_level_labels(self):
        self.assertEqual(len(engine.LEVELS), 14)
        self.assertEqual(engine.LEVELS[0], "ECE")
        self.assertEqual(engine.LEVELS[-1], "Form 7")

    def test_eces_no_ranked_pathways(self):
        self.assertEqual(len(engine.FALD), 6)
        self.assertNotIn("gold", engine.FALD)

if __name__ == "__main__":
    unittest.main()
