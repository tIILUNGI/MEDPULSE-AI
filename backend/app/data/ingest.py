from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.entities import (
    Country,
    DataSource,
    DateQuarter,
    HealthIndicator,
    HealthPerformance,
    HealthSystem,
    Observation,
    Workforce,
)
from app.services.bootstrap import ensure_bootstrap

PERFORMANCE_METRICS = [
    "beds_per_1000",
    "icu_occupancy_pct",
    "ed_4hr_pct",
    "elective_wait_weeks",
    "excess_mortality_per_100k",
    "mortality_per_1000",
    "readmission_30d_pct",
    "avg_length_of_stay_days",
    "cardiovascular_prevalence_pct",
    "diabetes_prevalence_pct",
    "cancer_incidence_per_100k",
    "respiratory_illness_pct",
    "health_spend_per_capita_usd",
]

WORKFORCE_METRICS = [
    "doctors_per_1000",
    "nurses_per_1000",
    "vacancy_rate_pct",
    "burnout_index",
    "international_recruit_pct",
]


def _to_bool(v) -> bool:
    if isinstance(v, bool):
        return v
    return str(v).strip().lower() in {"true", "1", "yes"}


def _load_csv(raw_dir: Path, name: str) -> pd.DataFrame | None:
    p = raw_dir / name
    if not p.exists():
        return None
    return pd.read_csv(p)


def _upsert_source(db: Session, name: str, description: str) -> DataSource:
    src = db.query(DataSource).filter(DataSource.name == name).first()
    if not src:
        src = DataSource(name=name, description=description, license="Synthetic challenge dataset", url=None)
        db.add(src)
        db.commit()
        db.refresh(src)
    return src


def ingest() -> dict:
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    report = {"files": [], "inserted": {}, "warnings": []}
    try:
        ensure_bootstrap(db)
        raw_dir = settings.resolve_path(settings.data_raw_dir)
        raw_dir.mkdir(parents=True, exist_ok=True)

        country_df = _load_csv(raw_dir, "country.csv")
        date_df = _load_csv(raw_dir, "date.csv")
        system_df = _load_csv(raw_dir, "health_system.csv")
        perf_df = _load_csv(raw_dir, "fact_health_performance.csv")
        wf_df = _load_csv(raw_dir, "workforce.csv")

        if country_df is None or date_df is None or system_df is None or perf_df is None:
            report["warnings"].append("Required files missing. Need country.csv, date.csv, health_system.csv, fact_health_performance.csv in data/raw.")
            return report

        src = _upsert_source(db, "10alytics Track 1 Challenge Dataset", "Synthetic challenge dataset: UK and Global Health System Performance, 2018-2024. Simulated for training challenge; not real-world evidence.")

        # Countries
        country_map: dict[int, Country] = {}
        for _, r in country_df.iterrows():
            sid = int(r["country_id"])
            iso3 = str(r["iso3"]).strip().upper()
            c = db.query(Country).filter(Country.code == iso3).first()
            if not c:
                c = Country(code=iso3, name=str(r["country_name"]).strip())
                db.add(c)
                db.commit()
                db.refresh(c)
            c.source_country_id = sid
            c.name = str(r["country_name"]).strip()
            c.region = str(r.get("who_region") or "") or None
            c.income_group = str(r.get("income_group") or "") or None
            c.is_oecd_member = _to_bool(r.get("is_oecd_member"))
            c.is_eu_member = _to_bool(r.get("is_eu_member"))
            c.healthcare_model = str(r.get("healthcare_model") or "") or None
            c.population_millions = float(r["population_millions"]) if pd.notna(r.get("population_millions")) else None
            db.commit()
            country_map[sid] = c
        report["inserted"]["countries"] = len(country_map)

        # Date quarters
        date_map: dict[int, DateQuarter] = {}
        for _, r in date_df.iterrows():
            sid = int(r["date_id"])
            dq = db.query(DateQuarter).filter(DateQuarter.source_date_id == sid).first()
            if not dq:
                dq = DateQuarter(source_date_id=sid, quarter_start_date=str(r["quarter_start_date"]), quarter_end_date=str(r["quarter_end_date"]), year=int(r["year"]), quarter=int(r["quarter"]), year_quarter=str(r["year_quarter"]), uk_fiscal_year=str(r.get("uk_fiscal_year") or "") or None, pandemic_phase=str(r.get("pandemic_phase") or "") or None, is_acute_pandemic=_to_bool(r.get("is_acute_pandemic")))
                db.add(dq)
                db.commit()
                db.refresh(dq)
            else:
                dq.pandemic_phase = str(r.get("pandemic_phase") or "") or None
                dq.is_acute_pandemic = _to_bool(r.get("is_acute_pandemic"))
                db.commit()
            date_map[sid] = dq
        report["inserted"]["date_quarters"] = len(date_map)

        # Health systems
        system_map: dict[int, HealthSystem] = {}
        for _, r in system_df.iterrows():
            sid = int(r["system_id"])
            hs = db.query(HealthSystem).filter(HealthSystem.source_system_id == sid).first()
            cid = int(r["country_id"])
            country = country_map.get(cid)
            if not country:
                continue
            if not hs:
                hs = HealthSystem(source_system_id=sid, country_id=country.id, system_code=str(r["system_code"]), system_name=str(r["system_name"]))
                db.add(hs)
                db.commit()
                db.refresh(hs)
            hs.country_id = country.id
            hs.system_code = str(r["system_code"])
            hs.system_name = str(r["system_name"])
            hs.area_type = str(r.get("area_type") or "") or None
            hs.population_thousands = int(r["population_thousands"]) if pd.notna(r.get("population_thousands")) else None
            hs.hospitals_count = int(r["hospitals_count"]) if pd.notna(r.get("hospitals_count")) else None
            db.commit()
            system_map[sid] = hs
        report["inserted"]["health_systems"] = len(system_map)

        # Health performance
        perf_inserted = 0
        for _, r in perf_df.iterrows():
            spid = int(r["perf_id"])
            if db.query(HealthPerformance).filter(HealthPerformance.source_perf_id == spid).first():
                continue
            sys_id = int(r["system_id"])
            cid = int(r["country_id"])
            did = int(r["date_id"])
            hs = system_map.get(sys_id)
            country = country_map.get(cid)
            dq = date_map.get(did)
            if not hs or not country or not dq:
                continue
            row = HealthPerformance(
                source_perf_id=spid,
                system_id=hs.id,
                country_id=country.id,
                date_id=dq.id,
            )
            for m in PERFORMANCE_METRICS:
                val = r.get(m)
                setattr(row, m, float(val) if pd.notna(val) else None)
            db.add(row)
            perf_inserted += 1
            if perf_inserted % 500 == 0:
                db.commit()
        db.commit()
        report["inserted"]["health_performance"] = perf_inserted

        # Workforce (optional)
        wf_inserted = 0
        if wf_df is not None:
            for _, r in wf_df.iterrows():
                swid = int(r["workforce_id"])
                if db.query(Workforce).filter(Workforce.source_workforce_id == swid).first():
                    continue
                hs = system_map.get(int(r["system_id"]))
                country = country_map.get(int(r["country_id"]))
                dq = date_map.get(int(r["date_id"]))
                if not hs or not country or not dq:
                    continue
                row = Workforce(
                    source_workforce_id=swid,
                    system_id=hs.id,
                    country_id=country.id,
                    date_id=dq.id,
                    survey_year=int(r["survey_year"]),
                )
                for m in WORKFORCE_METRICS:
                    val = r.get(m)
                    setattr(row, m, float(val) if pd.notna(val) else None)
                db.add(row)
                wf_inserted += 1
            db.commit()
        report["inserted"]["workforce"] = wf_inserted
        if wf_df is None:
            report["warnings"].append("workforce.csv not found; workforce indicators will be unavailable until provided.")

        # Build compatibility observations (country-quarter mean) for existing analytics endpoints
        obs_inserted = 0
        indicator_by_key = {i.key: i for i in db.query(HealthIndicator).all()}
        # Performance metrics: aggregate across regions per country+quarter
        for metric in PERFORMANCE_METRICS:
            ind = indicator_by_key.get(metric)
            if not ind:
                continue
            # group by country_id, date_id
            grouped = perf_df.groupby(["country_id", "date_id"])[metric].mean().reset_index()
            for _, gr in grouped.iterrows():
                cid = int(gr["country_id"])
                did = int(gr["date_id"])
                val = gr[metric]
                if pd.isna(val):
                    continue
                country = country_map.get(cid)
                dq = date_map.get(did)
                if not country or not dq:
                    continue
                period = dq.year_quarter
                exists = db.query(Observation).filter_by(country_id=country.id, indicator_id=ind.id, period=period, source_id=src.id).first()
                if exists:
                    exists.value = float(val)
                    exists.year = dq.year
                    exists.unit = ind.unit
                    exists.data_quality = "synthetic_challenge"
                    exists.provenance = "challenge_synthetic"
                    continue
                db.add(Observation(country_id=country.id, indicator_id=ind.id, source_id=src.id, period=period, year=dq.year, value=float(val), unit=ind.unit, data_quality="synthetic_challenge", provenance="challenge_synthetic"))
                obs_inserted += 1
            db.commit()

        # Workforce metrics: annual (Q4 survey) - one per country-year
        if wf_df is not None:
            for metric in WORKFORCE_METRICS:
                ind = indicator_by_key.get(metric)
                if not ind:
                    continue
                grouped = wf_df.groupby(["country_id", "survey_year"])[metric].mean().reset_index()
                for _, gr in grouped.iterrows():
                    cid = int(gr["country_id"])
                    year = int(gr["survey_year"])
                    val = gr[metric]
                    if pd.isna(val):
                        continue
                    country = country_map.get(cid)
                    if not country:
                        continue
                    period = str(year)
                    exists = db.query(Observation).filter_by(country_id=country.id, indicator_id=ind.id, period=period, source_id=src.id).first()
                    if exists:
                        exists.value = float(val)
                        exists.year = year
                        exists.data_quality = "synthetic_challenge"
                        exists.provenance = "challenge_synthetic"
                        continue
                    db.add(Observation(country_id=country.id, indicator_id=ind.id, source_id=src.id, period=period, year=year, value=float(val), unit=ind.unit, data_quality="synthetic_challenge", provenance="challenge_synthetic"))
                    obs_inserted += 1
                db.commit()

        report["inserted"]["observations"] = obs_inserted
        report["source"] = src.name
        report["provenance"] = "challenge_synthetic"
    finally:
        db.close()

    out = settings.resolve_path("../docs/ingestion-report.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2, default=str), encoding="utf-8")
    return report


if __name__ == "__main__":
    result = ingest()
    print(json.dumps(result, indent=2, default=str))
