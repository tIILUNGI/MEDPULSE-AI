from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.entities import Country, HealthIndicator, ModelEvaluation, Observation


def _load_series(db: Session, country_code: str, indicator_key: str) -> pd.DataFrame:
    rows = (
        db.query(Observation.year, Observation.value)
        .join(Country, Observation.country_id == Country.id)
        .join(HealthIndicator, Observation.indicator_id == HealthIndicator.id)
        .filter(Country.code == country_code.upper(), HealthIndicator.key == indicator_key)
        .order_by(Observation.year)
        .all()
    )
    df = pd.DataFrame(rows, columns=["year", "value"]).dropna()
    if not df.empty:
        df = df.groupby("year", as_index=False)["value"].mean()
    return df


def train_and_predict(db: Session, country_code: str, indicator_key: str, horizon: int = 3) -> dict:
    df = _load_series(db, country_code, indicator_key)
    if len(df) < 6:
        return {
            "status": "insufficient_data",
            "reason": "At least 6 historical observations are required for temporal training/evaluation.",
            "observations": len(df),
        }

    df = df.sort_values("year").reset_index(drop=True)
    # temporal split: last 20% or at least 2 points for test
    test_size = max(2, int(len(df) * 0.2))
    train_df = df.iloc[:-test_size]
    test_df = df.iloc[-test_size:]
    if len(train_df) < 3:
        return {"status": "insufficient_data", "reason": "Not enough data for temporal train/test split.", "observations": len(df)}

    X_train = train_df[["year"]].values
    y_train = train_df["value"].values
    X_test = test_df[["year"]].values
    y_test = test_df["value"].values

    candidates = {
        "LinearRegression": LinearRegression(),
        "RandomForestRegressor": RandomForestRegressor(n_estimators=300, random_state=42, min_samples_leaf=1),
        "GradientBoostingRegressor": GradientBoostingRegressor(random_state=42),
    }

    results = []
    best_name = None
    best_model = None
    best_rmse = float("inf")
    for name, model in candidates.items():
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        mae = float(mean_absolute_error(y_test, preds))
        rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
        r2 = float(r2_score(y_test, preds)) if len(y_test) > 1 else None
        results.append({"model": name, "mae": mae, "rmse": rmse, "r2": r2})
        if rmse < best_rmse:
            best_rmse = rmse
            best_name = name
            best_model = model

    assert best_model is not None and best_name is not None
    # retrain on full data for future forecast
    X_all = df[["year"]].values
    y_all = df["value"].values
    best_model.fit(X_all, y_all)

    provenance_row = (
        db.query(Observation.provenance)
        .join(Country, Observation.country_id == Country.id)
        .join(HealthIndicator, Observation.indicator_id == HealthIndicator.id)
        .filter(Country.code == country_code.upper(), HealthIndicator.key == indicator_key)
        .distinct()
        .first()
    )
    provenance = provenance_row[0] if provenance_row else "real"

    last_year = int(df["year"].max())
    future_years = np.array([[last_year + i] for i in range(1, horizon + 1)])
    future_preds = best_model.predict(future_years)

    # simple residual-based uncertainty (not a clinical/guaranteed interval)
    in_sample_preds = best_model.predict(X_all)
    residual_std = float(np.std(y_all - in_sample_preds))
    interval_supported = len(df) >= 8
    predictions = []
    for yr, val in zip(future_years.flatten(), future_preds):
        lower = float(val - 1.96 * residual_std) if interval_supported else None
        upper = float(val + 1.96 * residual_std) if interval_supported else None
        predictions.append({"period": str(int(yr)), "predicted_value": float(val), "lower_bound": lower, "upper_bound": upper})

    models_dir = settings.resolve_path(settings.models_dir)
    models_dir.mkdir(parents=True, exist_ok=True)
    artifact = models_dir / f"{country_code.upper()}_{indicator_key}_{best_name}.joblib"
    joblib.dump({"model": best_model, "model_name": best_name, "country_code": country_code.upper(), "indicator_key": indicator_key}, artifact)

    eval_row = ModelEvaluation(
        model_name=best_name,
        indicator_key=indicator_key,
        country_code=country_code.upper(),
        mae=next(r["mae"] for r in results if r["model"] == best_name),
        rmse=next(r["rmse"] for r in results if r["model"] == best_name),
        r2=next(r["r2"] for r in results if r["model"] == best_name),
        train_rows=len(train_df),
        test_rows=len(test_df),
        notes=f"Candidates evaluated: {results}",
    )
    db.add(eval_row)
    db.commit()

    return {
        "status": "ok",
        "country_code": country_code.upper(),
        "indicator_key": indicator_key,
        "model_name": best_name,
        "provenance": f"model_trained_on_{provenance}",
        "generated_at": datetime.now(timezone.utc),
        "evaluation": {
            "selected_model": best_name,
            "mae": eval_row.mae,
            "rmse": eval_row.rmse,
            "r2": eval_row.r2,
            "train_rows": len(train_df),
            "test_rows": len(test_df),
            "candidates": results,
            "interval_method": "residual_std_1.96" if interval_supported else "not_supported_insufficient_history",
        },
        "predictions": predictions,
        "warnings": [] if interval_supported else ["Uncertainty interval omitted/limited due to limited historical depth; predictions are indicative, not certain."],
    }
