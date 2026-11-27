import unittest
from ml_engine import engine
from clinical_data import GENUINE_GENOMIC_RECORDS, CLASS_ONTOLOGY

class TestPrecisionOncologyPipeline(unittest.TestCase):
    def test_training_metrics(self):
        metrics = engine.train()
        self.assertGreater(metrics["accuracy"], 90.0)
        self.assertEqual(metrics["classes_represented"], 9)
        self.assertGreater(metrics["vocabulary_size"], 100)

    def test_braf_v600e_prediction(self):
        res = engine.evaluate_variant("BRAF", "V600E", "Exon 15 activating mutation driving MAPK cascade phosphorylation")
        self.assertEqual(res["classification"]["class_id"], 7)
        self.assertIn("Dabrafenib + Trametinib", res["precision_therapeutics"]["fda_approved_drugs"])
        self.assertGreaterEqual(res["classification"]["confidence_score"], 90.0)

    def test_brca1_loss_of_function(self):
        res = engine.evaluate_variant("BRCA1", "185delAG", "Frameshift mutation in BRCA1 disabling homologous recombination double-strand repair")
        self.assertEqual(res["classification"]["class_id"], 4)
        self.assertTrue(any("Olaparib" in drug for drug in res["precision_therapeutics"]["fda_approved_drugs"]))

    def test_idh1_switch_of_function(self):
        res = engine.evaluate_variant("IDH1", "R132H", "Active site catalytic mutation producing 2-hydroxyglutarate oncometabolite accumulation")
        self.assertEqual(res["classification"]["class_id"], 9)
        self.assertTrue(any("Ivosidenib" in drug for drug in res["precision_therapeutics"]["fda_approved_drugs"]))

if __name__ == "__main__":
    unittest.main()
