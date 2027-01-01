import json
import subprocess
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from src.sales_prediction import (
    MIN_DAYS_FOR_MODEL,
    clean_and_aggregate_sales,
    predict_sales_for_business,
)


def _make_tx(
    tx_id: str,
    business_id: str,
    tx_type: str,
    category: str,
    amount,
    tx_date: str,
):
    return {
        "id": tx_id,
        "businessId": business_id,
        "transactionType": tx_type,
        "category": category,
        "amount": amount,
        "transactionDate": tx_date,
        "paymentMethod": "Cash",
    }


class TestSalesPredictionPipeline(unittest.TestCase):
    def setUp(self):
        self.biz_id = "11111111-1111-4111-8111-111111111111"
        self.other_biz_id = "22222222-2222-4222-8222-222222222222"

    def test_empty_transactions_returns_insufficient_data(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            res = predict_sales_for_business([], self.biz_id, models_dir=tmpdir)
            self.assertEqual(res["status"], "insufficient_data")
            self.assertFalse(res["canPredict"])
            self.assertEqual(res["reliability"], "unavailable")
            self.assertEqual(res["predictions"], [])
            self.assertIsNone(res["metrics"])
            self.assertIsNone(res["modelUsed"])

    def test_filtering_cleaning_ist_aggregation_and_insufficient_days(self):
        # 5 transactions across only 3 distinct IST days, plus Expense, non-Sales, duplicate, invalid
        txs = [
            _make_tx("1", self.biz_id, "Income", "Sales", 1200, "2026-12-01T10:00:00Z"),
            _make_tx("1", self.biz_id, "Income", "Sales", 1200, "2026-12-01T10:00:00Z"),  # duplicate id
            _make_tx("2", self.biz_id, "Income", " sales ", 800, "2026-12-01T14:00:00Z"),  # same IST day
            # 2026-12-01T19:00:00Z is 2026-12-02 00:30 IST!
            _make_tx("3", self.biz_id, "Income", "Sales", 1500, "2026-12-01T19:00:00Z"),
            _make_tx("4", self.biz_id, "Expense", "Sales", 900, "2026-12-03T09:00:00Z"),   # Expense ignored
            _make_tx("5", self.biz_id, "Income", "Daily Income", 2500, "2026-12-03T10:00:00Z"),  # non-Sales ignored
            _make_tx("6", self.biz_id, "Income", "Sales", -100, "2026-12-04T10:00:00Z"),   # invalid negative
            _make_tx("7", self.biz_id, "Income", "Sales", 2000, "2026-12-03T10:00:00Z"),   # day 3
            _make_tx("8", self.biz_id, "Income", "Sales", 5000, "2026-12-03T10:00:00Z"),   # other business
        ]
        txs[-1]["businessId"] = self.other_biz_id

        daily_df, report = clean_and_aggregate_sales(txs, business_id=self.biz_id)
        self.assertEqual(report.active_sales_days, 3)
        self.assertEqual(report.duplicate_records_removed, 1)
        self.assertEqual(report.sales_income_records, 4)
        self.assertEqual(len(daily_df), 3)
        self.assertEqual(daily_df.iloc[0]["date"].isoformat(), "2026-12-01")
        self.assertAlmostEqual(daily_df.iloc[0]["daily_sales"], 2000.0)
        self.assertEqual(daily_df.iloc[1]["date"].isoformat(), "2026-12-02")
        self.assertAlmostEqual(daily_df.iloc[1]["daily_sales"], 1500.0)

        with tempfile.TemporaryDirectory() as tmpdir:
            res = predict_sales_for_business(txs, self.biz_id, models_dir=tmpdir)
            self.assertEqual(res["status"], "insufficient_data")
            self.assertFalse(res["canPredict"])
            self.assertEqual(res["reliability"], "insufficient")
            self.assertEqual(res["minimumDaysRequired"], MIN_DAYS_FOR_MODEL)
            self.assertEqual(res["predictions"], [])
            self.assertEqual(res["historicalSummary"]["totalSales"], 5500.0)

    def test_limited_data_uses_linear_regression_and_marks_low_reliability(self):
        start = date(2026, 12, 1)
        txs = [
            _make_tx(
                f"tx-{i}",
                self.biz_id,
                "Income",
                "Sales",
                1000 + i * 100,
                f"{(start + timedelta(days=i)).isoformat()}T10:00:00+05:30",
            )
            for i in range(9)
        ]
        with tempfile.TemporaryDirectory() as tmpdir:
            res = predict_sales_for_business(
                txs, self.biz_id, models_dir=tmpdir, reference_date="2026-12-09"
            )
            self.assertEqual(res["status"], "limited_data")
            self.assertTrue(res["canPredict"])
            self.assertEqual(res["reliability"], "low")
            self.assertEqual(res["modelUsed"], "LinearRegression")
            self.assertEqual(len(res["predictions"]), 7)
            self.assertEqual(len(res["modelComparison"]), 1)
            self.assertIsNotNone(res["metrics"]["mae"])
            self.assertIsNotNone(res["metrics"]["rmse"])
            self.assertIsNotNone(res["metrics"]["r2"])
            self.assertTrue((Path(tmpdir) / f"sales_model_{self.biz_id}.joblib").exists())

    def test_sufficient_data_compares_models_caches_joblib_and_retrains_on_change(self):
        start = date(2026, 11, 1)
        txs = []
        for i in range(30):
            d = start + timedelta(days=i)
            weekend_boost = 450 if d.weekday() >= 5 else 0
            amount = 1500 + i * 35 + weekend_boost
            txs.append(
                _make_tx(
                    f"tx-{i}",
                    self.biz_id,
                    "Income",
                    "Sales",
                    amount,
                    f"{d.isoformat()}T11:00:00+05:30",
                )
            )

        with tempfile.TemporaryDirectory() as tmpdir:
            first = predict_sales_for_business(
                txs, self.biz_id, models_dir=tmpdir, reference_date="2026-11-30"
            )
            self.assertEqual(first["status"], "ready")
            self.assertTrue(first["canPredict"])
            self.assertIn(first["reliability"], ("moderate", "good"))
            self.assertFalse(first["modelLoadedFromCache"])
            self.assertEqual(len(first["predictions"]), 7)
            self.assertEqual(first["predictions"][0]["date"], "2026-12-01")
            self.assertEqual(first["predictions"][-1]["date"], "2026-12-07")
            self.assertGreaterEqual(len(first["modelComparison"]), 4)
            model_names = {m["modelName"] for m in first["modelComparison"]}
            self.assertIn("LinearRegression", model_names)
            self.assertIn("RidgeRegression", model_names)
            self.assertIn("RandomForestRegressor", model_names)
            self.assertIn("GradientBoostingRegressor", model_names)

            # Second call with identical data must reuse Joblib artifact
            second = predict_sales_for_business(
                txs, self.biz_id, models_dir=tmpdir, reference_date="2026-11-30"
            )
            self.assertTrue(second["modelLoadedFromCache"])
            self.assertEqual(second["predictions"], first["predictions"])

            # Adding a new Sales transaction invalidates fingerprint & retrains
            txs.append(
                _make_tx(
                    "tx-30",
                    self.biz_id,
                    "Income",
                    "Sales",
                    2800,
                    "2026-12-01T12:00:00+05:30",
                )
            )
            third = predict_sales_for_business(
                txs, self.biz_id, models_dir=tmpdir, reference_date="2026-12-01"
            )
            self.assertFalse(third["modelLoadedFromCache"])
            self.assertEqual(third["dataQuality"]["activeSalesDays"], 31)

    def test_cli_stdin_execution(self):
        start = date(2026, 12, 1)
        txs = [
            _make_tx(
                f"cli-{i}",
                self.biz_id,
                "Income",
                "Sales",
                1200 + i * 50,
                f"{(start + timedelta(days=i)).isoformat()}T09:00:00+05:30",
            )
            for i in range(16)
        ]
        ml_dir = Path(__file__).resolve().parent
        with tempfile.TemporaryDirectory() as tmpdir:
            proc = subprocess.run(
                [
                    sys.executable,
                    str(ml_dir / "src" / "sales_prediction.py"),
                    "--business-id",
                    self.biz_id,
                    "--stdin",
                    "--models-dir",
                    tmpdir,
                ],
                input=json.dumps({"businessId": self.biz_id, "transactions": txs, "referenceDate": "2026-12-16"}),
                text=True,
                capture_output=True,
                check=True,
            )
            output = json.loads(proc.stdout)
            self.assertTrue(output["canPredict"])
            self.assertEqual(len(output["predictions"]), 7)


if __name__ == "__main__":
    unittest.main()
