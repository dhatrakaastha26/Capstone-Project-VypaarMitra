"""
Vyapar Mitra - Sales Prediction Machine Learning Pipeline.

Consumes historical financial transactions fetched from PostgreSQL (via Prisma/Node.js
or JSON input), filters Income transactions categorized as Sales, aggregates daily
sales totals per business in Asia/Kolkata (IST), cleans and preprocesses the data,
trains and compares scikit-learn regression models, evaluates using MAE / RMSE / R^2,
persists the best model with Joblib, and forecasts the next 7 days of sales.

Insufficient historical data is handled explicitly and never disguised as reliable.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

IST_TIMEZONE = ZoneInfo("Asia/Kolkata")
MIN_DAYS_FOR_MODEL = 7
MIN_DAYS_FOR_COMPARISON = 14
RECOMMENDED_DAYS_FOR_GOOD_FIT = 30
FORECAST_HORIZON_DAYS = 7

DEFAULT_MODELS_DIR = Path(__file__).resolve().parent.parent / "models"


@dataclass
class CleaningReport:
    raw_records_received: int
    sales_income_records: int
    invalid_or_filtered_records: int
    duplicate_records_removed: int
    active_sales_days: int
    calendar_span_days: int
    missing_calendar_days: int
    outliers_detected: int

    def to_dict(self) -> dict[str, int]:
        return {
            "rawRecordsReceived": self.raw_records_received,
            "salesIncomeRecords": self.sales_income_records,
            "invalidOrFilteredRecords": self.invalid_or_filtered_records,
            "duplicateRecordsRemoved": self.duplicate_records_removed,
            "activeSalesDays": self.active_sales_days,
            "calendarSpanDays": self.calendar_span_days,
            "missingCalendarDays": self.missing_calendar_days,
            "outliersDetected": self.outliers_detected,
        }


def _safe_business_filename(business_id: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "_", str(business_id or "default"))
    return f"sales_model_{cleaned}.joblib"


def _round2(value: float) -> float:
    if value is None or not math.isfinite(float(value)):
        return 0.0
    return round(float(value), 2)


def _round4(value: float) -> float:
    if value is None or not math.isfinite(float(value)):
        return 0.0
    return round(float(value), 4)


def _parse_reference_date(reference_date: str | date | None) -> date:
    if reference_date is None:
        return datetime.now(IST_TIMEZONE).date()
    if isinstance(reference_date, datetime):
        return reference_date.astimezone(IST_TIMEZONE).date()
    if isinstance(reference_date, date):
        return reference_date
    parsed = pd.to_datetime(reference_date, errors="coerce")
    if pd.isna(parsed):
        return datetime.now(IST_TIMEZONE).date()
    return parsed.date()


def clean_and_aggregate_sales(
    transactions: list[dict[str, Any]],
    business_id: str | None = None,
) -> tuple[pd.DataFrame, CleaningReport]:
    """
    Filter transactions to Income + Sales category, clean invalid amounts/dates,
    convert timestamps to IST (Asia/Kolkata), and aggregate daily totals per business.
    """
    raw_count = len(transactions) if transactions else 0

    if not transactions:
        empty_df = pd.DataFrame(
            columns=["businessId", "date", "daily_sales", "transaction_count"]
        )
        return empty_df, CleaningReport(0, 0, 0, 0, 0, 0, 0, 0)

    df = pd.DataFrame(transactions)

    required_cols = {"transactionType", "category", "amount", "transactionDate"}
    if not required_cols.issubset(set(df.columns)):
        missing = sorted(required_cols - set(df.columns))
        raise ValueError(f"Transactions payload missing required fields: {', '.join(missing)}")

    if "businessId" not in df.columns:
        if business_id is None:
            raise ValueError("Transactions payload missing 'businessId' field.")
        df["businessId"] = str(business_id)

    df["businessId"] = df["businessId"].astype(str).str.strip()
    if business_id is not None:
        target_biz = str(business_id).strip()
        df = df[df["businessId"] == target_biz].copy()

    # Deduplicate by transaction id when present
    duplicates_removed = 0
    if "id" in df.columns:
        non_null_ids = df["id"].notna() & (df["id"].astype(str).str.strip() != "")
        if non_null_ids.any():
            before_dedup = len(df)
            df_with_id = df[non_null_ids].drop_duplicates(subset=["id"], keep="first")
            df_without_id = df[~non_null_ids]
            df = pd.concat([df_with_id, df_without_id], ignore_index=True)
            duplicates_removed = before_dedup - len(df)

    # Filter strictly to Income transactions categorized as Sales
    tx_type_norm = df["transactionType"].astype(str).str.strip().str.lower()
    category_norm = df["category"].astype(str).str.strip().str.lower()
    sales_mask = (tx_type_norm == "income") & (category_norm == "sales")
    df_sales = df[sales_mask].copy()

    # Clean amount & date
    df_sales["amount_num"] = pd.to_numeric(df_sales["amount"], errors="coerce")
    df_sales["parsed_dt"] = pd.to_datetime(
        df_sales["transactionDate"], errors="coerce", utc=True
    )

    valid_mask = (
        df_sales["amount_num"].notna()
        & np.isfinite(df_sales["amount_num"])
        & (df_sales["amount_num"] > 0)
        & df_sales["parsed_dt"].notna()
        & (df_sales["businessId"] != "")
    )
    df_clean = df_sales[valid_mask].copy()

    invalid_or_filtered = (raw_count - duplicates_removed) - len(df_clean)

    if df_clean.empty:
        empty_df = pd.DataFrame(
            columns=["businessId", "date", "daily_sales", "transaction_count"]
        )
        return empty_df, CleaningReport(
            raw_records_received=raw_count,
            sales_income_records=0,
            invalid_or_filtered_records=max(0, invalid_or_filtered),
            duplicate_records_removed=duplicates_removed,
            active_sales_days=0,
            calendar_span_days=0,
            missing_calendar_days=0,
            outliers_detected=0,
        )

    # Normalize timestamps to IST (Asia/Kolkata) calendar dates
    df_clean["date"] = (
        df_clean["parsed_dt"].dt.tz_convert(IST_TIMEZONE).dt.date
    )

    # Aggregate daily sales per business
    daily_df = (
        df_clean.groupby(["businessId", "date"], as_index=False)
        .agg(
            daily_sales=("amount_num", "sum"),
            transaction_count=("amount_num", "count"),
        )
        .sort_values(["businessId", "date"], ascending=True)
        .reset_index(drop=True)
    )
    daily_df["daily_sales"] = daily_df["daily_sales"].round(2)

    active_days = int(len(daily_df))
    if active_days > 0:
        min_d = daily_df["date"].min()
        max_d = daily_df["date"].max()
        span_days = int((max_d - min_d).days) + 1
        missing_days = max(0, span_days - active_days)
    else:
        span_days = 0
        missing_days = 0

    # Detect statistical outliers via IQR for diagnostics (never silently dropped)
    outliers_detected = 0
    if active_days >= 4:
        q1 = float(daily_df["daily_sales"].quantile(0.25))
        q3 = float(daily_df["daily_sales"].quantile(0.75))
        iqr = q3 - q1
        if iqr > 0:
            lower = q1 - 1.5 * iqr
            upper = q3 + 1.5 * iqr
            outliers_detected = int(
                ((daily_df["daily_sales"] < lower) | (daily_df["daily_sales"] > upper)).sum()
            )

    report = CleaningReport(
        raw_records_received=raw_count,
        sales_income_records=int(len(df_clean)),
        invalid_or_filtered_records=max(0, invalid_or_filtered),
        duplicate_records_removed=duplicates_removed,
        active_sales_days=active_days,
        calendar_span_days=span_days,
        missing_calendar_days=missing_days,
        outliers_detected=outliers_detected,
    )
    return daily_df, report


def _build_features(dates: pd.Series | list[date], start_date: date, feature_columns: list[str]) -> pd.DataFrame:
    date_list = list(dates)
    rows = []
    for d in date_list:
        dow = d.weekday()
        angle = 2.0 * math.pi * dow / 7.0
        row = {
            "day_index": (d - start_date).days,
            "day_of_week": dow,
            "is_weekend": 1 if dow >= 5 else 0,
            "dow_sin": math.sin(angle),
            "dow_cos": math.cos(angle),
            "day_of_month": d.day,
            "month": d.month,
        }
        rows.append({col: row[col] for col in feature_columns})
    return pd.DataFrame(rows, columns=feature_columns)


def _compute_data_fingerprint(daily_df: pd.DataFrame) -> str:
    payload = [
        {
            "date": row["date"].isoformat(),
            "daily_sales": float(row["daily_sales"]),
            "transaction_count": int(row["transaction_count"]),
        }
        for _, row in daily_df.iterrows()
    ]
    encoded = json.dumps(payload, sort_keys=True).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


def _evaluate_predictions(y_true: np.ndarray, y_pred: np.ndarray) -> dict[str, Any]:
    y_pred_clamped = np.maximum(0.0, np.asarray(y_pred, dtype=float))
    y_true_arr = np.asarray(y_true, dtype=float)

    mae = float(mean_absolute_error(y_true_arr, y_pred_clamped))
    rmse = float(math.sqrt(mean_squared_error(y_true_arr, y_pred_clamped)))

    r2_note = None
    if len(y_true_arr) < 2:
        r2 = None
        r2_note = "R^2 requires at least 2 validation days."
    elif float(np.var(y_true_arr)) == 0.0:
        r2 = 1.0 if np.allclose(y_true_arr, y_pred_clamped) else 0.0
        r2_note = "Validation sales had zero variance; R^2 reflects exact-match indicator."
    else:
        r2_raw = float(r2_score(y_true_arr, y_pred_clamped))
        r2 = _round4(r2_raw) if math.isfinite(r2_raw) else None

    return {
        "mae": _round2(mae),
        "rmse": _round2(rmse),
        "r2": r2,
        **({"r2Note": r2_note} if r2_note else {}),
    }


def _candidate_models(n_days: int) -> list[tuple[str, Any]]:
    candidates: list[tuple[str, Any]] = [
        (
            "LinearRegression",
            Pipeline([("scaler", StandardScaler()), ("regressor", LinearRegression())]),
        )
    ]

    if n_days >= MIN_DAYS_FOR_COMPARISON:
        candidates.extend(
            [
                (
                    "RidgeRegression",
                    Pipeline([("scaler", StandardScaler()), ("regressor", Ridge(alpha=1.0))]),
                ),
                (
                    "RandomForestRegressor",
                    RandomForestRegressor(
                        n_estimators=100,
                        max_depth=6,
                        min_samples_leaf=2,
                        random_state=42,
                    ),
                ),
                (
                    "GradientBoostingRegressor",
                    GradientBoostingRegressor(
                        n_estimators=80,
                        learning_rate=0.08,
                        max_depth=3,
                        random_state=42,
                    ),
                ),
            ]
        )
    return candidates


def _determine_reliability(n_days: int, best_metrics: dict[str, Any]) -> tuple[str, str]:
    if n_days < MIN_DAYS_FOR_MODEL:
        return "insufficient", "insufficient_data"
    if n_days < MIN_DAYS_FOR_COMPARISON:
        return "low", "limited_data"
    if n_days < RECOMMENDED_DAYS_FOR_GOOD_FIT:
        return "moderate", "ready"

    r2_val = best_metrics.get("r2")
    if r2_val is not None and r2_val >= 0.3:
        return "good", "ready"
    return "moderate", "ready"


def _build_descriptive_summary(daily_df: pd.DataFrame) -> dict[str, Any]:
    if daily_df.empty:
        return {
            "totalSales": 0.0,
            "averageDailySales": 0.0,
            "minDailySales": 0.0,
            "maxDailySales": 0.0,
            "firstSaleDate": None,
            "lastSaleDate": None,
        }
    sales = daily_df["daily_sales"].astype(float)
    return {
        "totalSales": _round2(float(sales.sum())),
        "averageDailySales": _round2(float(sales.mean())),
        "minDailySales": _round2(float(sales.min())),
        "maxDailySales": _round2(float(sales.max())),
        "firstSaleDate": daily_df["date"].min().isoformat(),
        "lastSaleDate": daily_df["date"].max().isoformat(),
    }


def train_and_save_model(
    daily_df: pd.DataFrame,
    business_id: str,
    models_dir: Path | str = DEFAULT_MODELS_DIR,
) -> dict[str, Any]:
    """
    Train regression model(s) on aggregated daily sales, evaluate on chronological
    holdout split using MAE, RMSE, and R^2, refit best model on full dataset,
    and persist artifact via Joblib.
    """
    n_days = len(daily_df)
    if n_days < MIN_DAYS_FOR_MODEL:
        raise ValueError(
            f"At least {MIN_DAYS_FOR_MODEL} distinct days of Sales transactions are required; found {n_days}."
        )

    daily_df = daily_df.sort_values("date").reset_index(drop=True)
    start_date: date = daily_df["date"].iloc[0]
    last_observed_date: date = daily_df["date"].iloc[-1]

    feature_columns = (
        ["day_index", "dow_sin", "dow_cos", "is_weekend"]
        if n_days < MIN_DAYS_FOR_COMPARISON
        else ["day_index", "day_of_week", "is_weekend", "dow_sin", "dow_cos", "day_of_month"]
    )

    X_all = _build_features(daily_df["date"], start_date, feature_columns)
    y_all = daily_df["daily_sales"].to_numpy(dtype=float)

    # Chronological holdout split (never random shuffle for time-series)
    test_size = max(2, min(7, int(round(0.2 * n_days))))
    if n_days - test_size < 5:
        test_size = max(2, n_days - 5)

    split_idx = n_days - test_size
    X_train, X_test = X_all.iloc[:split_idx], X_all.iloc[split_idx:]
    y_train, y_test = y_all[:split_idx], y_all[split_idx:]

    comparison_results = []
    fitted_candidates: dict[str, tuple[Any, dict[str, Any]]] = {}

    for model_name, estimator in _candidate_models(n_days):
        estimator.fit(X_train, y_train)
        y_pred = estimator.predict(X_test)
        metrics = _evaluate_predictions(y_test, y_pred)
        entry = {
            "modelName": model_name,
            "trainDays": int(len(X_train)),
            "testDays": int(len(X_test)),
            **metrics,
        }
        comparison_results.append(entry)
        fitted_candidates[model_name] = (estimator, entry)

    # Rank models by lowest RMSE, preferring LinearRegression on exact ties
    ranked = sorted(
        comparison_results,
        key=lambda m: (m["rmse"], 0 if m["modelName"] == "LinearRegression" else 1),
    )
    best_summary = ranked[0]
    best_model_name = best_summary["modelName"]

    # Refit winning estimator architecture on 100% of historical daily sales
    best_estimator = dict(_candidate_models(n_days))[best_model_name]
    best_estimator.fit(X_all, y_all)

    models_path = Path(models_dir)
    models_path.mkdir(parents=True, exist_ok=True)
    artifact_path = models_path / _safe_business_filename(business_id)

    reliability, status = _determine_reliability(n_days, best_summary)
    fingerprint = _compute_data_fingerprint(daily_df)

    bundle = {
        "businessId": str(business_id),
        "modelName": best_model_name,
        "model": best_estimator,
        "featureColumns": feature_columns,
        "startDate": start_date.isoformat(),
        "lastObservedDate": last_observed_date.isoformat(),
        "trainingDays": n_days,
        "trainSplitDays": int(len(X_train)),
        "testSplitDays": int(len(X_test)),
        "metrics": {
            "mae": best_summary["mae"],
            "rmse": best_summary["rmse"],
            "r2": best_summary["r2"],
            **({"r2Note": best_summary["r2Note"]} if "r2Note" in best_summary else {}),
        },
        "modelComparison": ranked,
        "reliability": reliability,
        "status": status,
        "dataFingerprint": fingerprint,
        "trainedAt": datetime.now(IST_TIMEZONE).isoformat(),
    }

    joblib.dump(bundle, artifact_path, compress=3)
    bundle["artifactPath"] = str(artifact_path)
    return bundle


def load_saved_model(
    business_id: str,
    models_dir: Path | str = DEFAULT_MODELS_DIR,
) -> dict[str, Any] | None:
    artifact_path = Path(models_dir) / _safe_business_filename(business_id)
    if not artifact_path.exists():
        return None
    bundle = joblib.load(artifact_path)
    bundle["artifactPath"] = str(artifact_path)
    return bundle


def forecast_next_days(
    bundle: dict[str, Any],
    horizon_days: int = FORECAST_HORIZON_DAYS,
    reference_date: str | date | None = None,
) -> tuple[list[dict[str, Any]], date]:
    start_date = date.fromisoformat(bundle["startDate"])
    last_observed_date = date.fromisoformat(bundle["lastObservedDate"])
    ref_date = _parse_reference_date(reference_date)

    # Forecast starts tomorrow relative to reference_date when data is recent;
    # if data is older than 14 days relative to ref_date, anchor after last_observed_date
    # to avoid unbounded linear extrapolation while explicitly warning in limitations.
    days_since_last = (ref_date - last_observed_date).days
    if days_since_last > 14:
        forecast_start = last_observed_date + timedelta(days=1)
    else:
        forecast_start = max(ref_date, last_observed_date) + timedelta(days=1)

    target_dates = [
        forecast_start + timedelta(days=offset) for offset in range(horizon_days)
    ]

    X_future = _build_features(target_dates, start_date, bundle["featureColumns"])
    raw_preds = bundle["model"].predict(X_future)

    predictions = []
    for target_date, pred in zip(target_dates, raw_preds):
        clamped = max(0.0, float(pred)) if math.isfinite(float(pred)) else 0.0
        predictions.append(
            {
                "date": target_date.isoformat(),
                "dayOfWeek": target_date.strftime("%A"),
                "predictedSales": _round2(clamped),
                "isEstimate": True,
            }
        )

    return predictions, forecast_start


def predict_sales_for_business(
    transactions: list[dict[str, Any]],
    business_id: str,
    models_dir: Path | str = DEFAULT_MODELS_DIR,
    force_retrain: bool = False,
    horizon_days: int = FORECAST_HORIZON_DAYS,
    reference_date: str | date | None = None,
) -> dict[str, Any]:
    """
    End-to-end orchestration for a single business:
    1. Filter & clean Income/Sales transactions
    2. Aggregate daily sales totals in IST
    3. Guard against insufficient historical data (< 7 active sales days)
    4. Load matching Joblib model or train/compare & save via Joblib
    5. Generate 7-day sales predictions and return structured diagnostics
    """
    if not business_id or not str(business_id).strip():
        raise ValueError("business_id is required.")

    biz_id = str(business_id).strip()
    daily_df, cleaning_report = clean_and_aggregate_sales(transactions, business_id=biz_id)
    historical_summary = _build_descriptive_summary(daily_df)
    n_days = cleaning_report.active_sales_days

    historical_daily = [
        {
            "date": row["date"].isoformat(),
            "dayOfWeek": row["date"].strftime("%A"),
            "totalSales": _round2(float(row["daily_sales"])),
            "transactionCount": int(row["transaction_count"]),
        }
        for _, row in daily_df.tail(30).iterrows()
    ]

    # Graceful insufficient-data handling
    if n_days < MIN_DAYS_FOR_MODEL:
        days_needed = MIN_DAYS_FOR_MODEL - n_days
        limitations = []
        if n_days == 0:
            limitations.append(
                "No recorded Income transactions categorized as 'Sales' were found for this business."
            )
        else:
            limitations.append(
                f"Only {n_days} distinct day(s) of Sales income recorded. At least {MIN_DAYS_FOR_MODEL} distinct days are required before generating regression predictions."
            )
        limitations.append(
            f"Record Sales income for at least {days_needed} more day(s) (14+ days recommended for multi-model comparison and higher reliability)."
        )

        return {
            "businessId": biz_id,
            "status": "insufficient_data",
            "canPredict": False,
            "reliability": "unavailable" if n_days == 0 else "insufficient",
            "horizonDays": horizon_days,
            "minimumDaysRequired": MIN_DAYS_FOR_MODEL,
            "recommendedDays": MIN_DAYS_FOR_COMPARISON,
            "modelUsed": None,
            "modelLoadedFromCache": False,
            "artifactPath": None,
            "metrics": None,
            "modelComparison": [],
            "dataQuality": cleaning_report.to_dict(),
            "historicalSummary": historical_summary,
            "historicalDailySales": historical_daily,
            "predictions": [],
            "predictedTotal7Days": 0.0,
            "predictedAverageDailySales": 0.0,
            "limitations": limitations,
            "disclaimer": (
                "Insufficient historical Sales data. Predictions are withheld rather than fabricated when training data is below the minimum threshold."
            ),
        }

    # Check Joblib cache vs retrain requirement
    fingerprint = _compute_data_fingerprint(daily_df)
    loaded_from_cache = False
    bundle = None

    if not force_retrain:
        existing = load_saved_model(biz_id, models_dir=models_dir)
        if existing and existing.get("dataFingerprint") == fingerprint:
            bundle = existing
            loaded_from_cache = True

    if bundle is None:
        train_and_save_model(daily_df, biz_id, models_dir=models_dir)
        # Reload from Joblib artifact to ensure persisted model is verified
        bundle = load_saved_model(biz_id, models_dir=models_dir)
        if bundle is None:
            raise RuntimeError("Failed to reload saved Joblib sales prediction model.")
        loaded_from_cache = False

    predictions, forecast_start = forecast_next_days(
        bundle, horizon_days=horizon_days, reference_date=reference_date
    )

    ref_date = _parse_reference_date(reference_date)
    last_obs = date.fromisoformat(bundle["lastObservedDate"])
    days_since_last = (ref_date - last_obs).days

    limitations = []
    if n_days < MIN_DAYS_FOR_COMPARISON:
        limitations.append(
            f"Limited training history ({n_days} sales days). Using baseline LinearRegression only; reliability is low until at least {MIN_DAYS_FOR_COMPARISON} sales days are recorded."
        )
    elif n_days < RECOMMENDED_DAYS_FOR_GOOD_FIT:
        limitations.append(
            f"Moderate training history ({n_days} sales days). Accuracy improves as you accumulate {RECOMMENDED_DAYS_FOR_GOOD_FIT}+ days of Sales transactions."
        )

    if cleaning_report.missing_calendar_days > 0:
        limitations.append(
            f"{cleaning_report.missing_calendar_days} calendar day(s) within the observed date span had no Sales entries and were not fabricated as zero."
        )

    if days_since_last > 14:
        limitations.append(
            f"Latest recorded sale was on {last_obs.isoformat()} ({days_since_last} days ago). Forecast is anchored after your latest recorded sale ({forecast_start.isoformat()}) to prevent unbounded extrapolation."
        )

    if cleaning_report.outliers_detected > 0:
        limitations.append(
            f"Detected {cleaning_report.outliers_detected} unusually high/low sales day(s) (IQR check); retained in training as actual recorded sales."
        )

    limitations.append(
        "External factors such as local festivals, weather, pricing changes, and stockouts are not included in this model."
    )

    predicted_total = _round2(sum(p["predictedSales"] for p in predictions))
    predicted_avg = _round2(predicted_total / len(predictions)) if predictions else 0.0

    return {
        "businessId": biz_id,
        "status": bundle["status"],
        "canPredict": True,
        "reliability": bundle["reliability"],
        "horizonDays": horizon_days,
        "minimumDaysRequired": MIN_DAYS_FOR_MODEL,
        "recommendedDays": MIN_DAYS_FOR_COMPARISON,
        "modelUsed": bundle["modelName"],
        "modelLoadedFromCache": loaded_from_cache,
        "artifactPath": str(Path(bundle["artifactPath"]).name),
        "trainedAt": bundle.get("trainedAt"),
        "metrics": bundle["metrics"],
        "modelComparison": bundle["modelComparison"],
        "dataQuality": cleaning_report.to_dict(),
        "historicalSummary": historical_summary,
        "historicalDailySales": historical_daily,
        "predictions": predictions,
        "predictedTotal7Days": predicted_total,
        "predictedAverageDailySales": predicted_avg,
        "limitations": limitations,
        "disclaimer": (
            "ML sales predictions are statistical estimates learned from your actual recorded 'Sales' Income transactions and are not guaranteed outcomes."
        ),
    }


def _parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Vyapar Mitra Sales Prediction ML Pipeline"
    )
    parser.add_argument("--business-id", required=True, help="Target business UUID")
    parser.add_argument(
        "--input",
        help="Path to JSON file containing historical transactions array",
    )
    parser.add_argument(
        "--stdin",
        action="store_true",
        help="Read JSON payload { businessId, transactions, forceRetrain, referenceDate } from stdin",
    )
    parser.add_argument(
        "--models-dir",
        default=str(DEFAULT_MODELS_DIR),
        help="Directory to store/load Joblib models",
    )
    parser.add_argument(
        "--retrain",
        action="store_true",
        help="Force model retraining instead of reusing cached Joblib model",
    )
    parser.add_argument(
        "--horizon",
        type=int,
        default=FORECAST_HORIZON_DAYS,
        help="Number of future days to predict (default: 7)",
    )
    parser.add_argument(
        "--reference-date",
        default=None,
        help="Optional reference date (YYYY-MM-DD) for deterministic forecasting",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(argv)

    if args.stdin:
        raw_text = sys.stdin.read()
        payload = json.loads(raw_text) if raw_text.strip() else {}
        transactions = payload.get("transactions", [])
        business_id = payload.get("businessId") or args.business_id
        force_retrain = bool(payload.get("forceRetrain", args.retrain))
        reference_date = payload.get("referenceDate", args.reference_date)
        horizon_days = int(payload.get("horizonDays", args.horizon))
    elif args.input:
        input_path = Path(args.input)
        if input_path.suffix.lower() == ".csv":
            csv_df = pd.read_csv(input_path)
            transactions = csv_df.where(pd.notna(csv_df), None).to_dict(orient="records")
            force_retrain = args.retrain
            reference_date = args.reference_date
            horizon_days = args.horizon
        else:
            with open(input_path, "r", encoding="utf-8") as fh:
                payload = json.load(fh)
            if isinstance(payload, list):
                transactions = payload
                force_retrain = args.retrain
                reference_date = args.reference_date
                horizon_days = args.horizon
            else:
                transactions = payload.get("transactions", [])
                force_retrain = bool(payload.get("forceRetrain", args.retrain))
                reference_date = payload.get("referenceDate", args.reference_date)
                horizon_days = int(payload.get("horizonDays", args.horizon))
        business_id = args.business_id
    else:
        print(
            json.dumps({"error": "Either --stdin or --input must be provided."}),
            file=sys.stderr,
        )
        return 1

    result = predict_sales_for_business(
        transactions=transactions,
        business_id=business_id,
        models_dir=args.models_dir,
        force_retrain=force_retrain,
        horizon_days=horizon_days,
        reference_date=reference_date,
    )
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
