from collections import defaultdict
from datetime import datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.entities import Country, DataSource, HealthIndicator, Observation


def get_overview(db: Session) -> dict:
    total_countries = db.query(func.count(Country.id)).scalar() or 0
    total_indicators = db.query(func.count(HealthIndicator.id)).scalar() or 0
    total_observations = db.query(func.count(Observation.id)).scalar() or 0
    last = db.query(func.max(Observation.year)).scalar()
    warnings = []
    data_status = "ready" if total_observations > 0 else "no_data_loaded"
    if total_observations == 0:
        warnings.append("No official dataset has been ingested yet. Place files in data/raw and run the ingestion pipeline.")
    sources = [
        {
            "name": s.name,
            "url": s.url,
            "description": s.description,
            "license": s.license,
            "imported_at": s.imported_at.isoformat() if s.imported_at else None,
        }
        for s in db.query(DataSource).order_by(DataSource.id.desc()).all()
    ]

    # Top countries by a meaningful indicator (elective wait or ICU occupancy)
    top_pressure_countries = []
    if total_observations > 0:
        for key in ("elective_wait_weeks", "icu_occupancy_pct", "beds_per_1000"):
            ind = db.query(HealthIndicator).filter(HealthIndicator.key == key).first()
            if not ind:
                continue
            rows = (
                db.query(Observation, Country)
                .join(Country, Observation.country_id == Country.id)
                .filter(Observation.indicator_id == ind.id)
                .order_by(Observation.year.desc(), Observation.value.desc())
                .all()
            )
            seen = set()
            for o, c in rows:
                if c.code in seen:
                    continue
                seen.add(c.code)
                top_pressure_countries.append(
                    {
                        "country_code": c.code,
                        "country_name": c.name,
                        "year": o.year,
                        "value": float(o.value),
                        "indicator_key": key,
                    }
                )
                if len(top_pressure_countries) >= 10:
                    break
            if top_pressure_countries:
                break

    coverage = []
    if total_observations > 0:
        for indicator in db.query(HealthIndicator).all():
            years = (
                db.query(func.count(func.distinct(Observation.year)))
                .filter(Observation.indicator_id == indicator.id)
                .scalar()
            )
            coverage.append({"indicator_key": indicator.key, "years": years or 0})

    return {
        "total_countries": total_countries,
        "total_indicators": total_indicators,
        "total_observations": total_observations,
        "last_updated": None,
        "data_status": data_status,
        "warnings": warnings,
        "last_observation_year": last,
        "sources": sources,
        "top_pressure_countries": top_pressure_countries,
        "coverage": coverage,
    }


def list_countries(db: Session):
    return db.query(Country).order_by(Country.name).all()


def list_indicators(db: Session):
    return db.query(HealthIndicator).order_by(HealthIndicator.category, HealthIndicator.name).all()


def list_observations(db: Session, indicator_key: str | None = None, country_code: str | None = None, year_from: int | None = None, year_to: int | None = None):
    q = (
        db.query(Observation, Country, HealthIndicator, DataSource)
        .join(Country, Observation.country_id == Country.id)
        .join(HealthIndicator, Observation.indicator_id == HealthIndicator.id)
        .outerjoin(DataSource, Observation.source_id == DataSource.id)
    )
    if indicator_key:
        q = q.filter(HealthIndicator.key == indicator_key)
    if country_code:
        q = q.filter(Country.code == country_code.upper())
    if year_from:
        q = q.filter(Observation.year >= year_from)
    if year_to:
        q = q.filter(Observation.year <= year_to)
    rows = q.order_by(Country.name, HealthIndicator.key, Observation.year, Observation.period).all()
    return [
        {
            "country_code": c.code,
            "country_name": c.name,
            "indicator_key": i.key,
            "indicator_name": i.name,
            "period": o.period,
            "year": o.year,
            "value": o.value,
            "unit": o.unit or i.unit,
            "data_quality": o.data_quality,
            "provenance": o.provenance,
            "source": s.name if s else None,
        }
        for o, c, i, s in rows
    ]


def comparison(db: Session, indicator_key: str, year: int | None = None):
    q = (
        db.query(Observation, Country, HealthIndicator)
        .join(Country, Observation.country_id == Country.id)
        .join(HealthIndicator, Observation.indicator_id == HealthIndicator.id)
        .filter(HealthIndicator.key == indicator_key)
    )
    if year:
        q = q.filter(Observation.year == year)
    rows = q.all()
    by_country = defaultdict(list)
    for o, c, _ in rows:
        by_country[(c.code, c.name)].append(o)
    result = []
    for (code, name), obs in by_country.items():
        latest = sorted(obs, key=lambda x: (x.year, x.period))[-1]
        result.append({"country_code": code, "country_name": name, "year": latest.year, "period": latest.period, "value": latest.value})
    result.sort(key=lambda x: x["value"], reverse=True)
    return {"indicator_key": indicator_key, "year": year, "items": result, "provenance": "challenge_synthetic" if result else "unknown"}


def data_quality_report(db: Session):
    total = db.query(func.count(Observation.id)).scalar() or 0
    by_provenance = dict(db.query(Observation.provenance, func.count(Observation.id)).group_by(Observation.provenance).all())
    by_quality = dict(db.query(Observation.data_quality, func.count(Observation.id)).group_by(Observation.data_quality).all())
    sources = db.query(DataSource).all()
    return {
        "total_observations": total,
        "by_provenance": by_provenance,
        "by_data_quality": by_quality,
        "sources": [{"name": s.name, "url": s.url, "description": s.description, "license": s.license} for s in sources],
        "warnings": [] if total else ["No data loaded. All analytics are unavailable until official data is ingested."],
    }


def _latest_country_values(db: Session, indicator_key: str) -> dict[str, float]:
    """Return latest-period value per country for an indicator."""
    ind = db.query(HealthIndicator).filter(HealthIndicator.key == indicator_key).first()
    if not ind:
        return {}
    rows = (
        db.query(Observation, Country)
        .join(Country, Observation.country_id == Country.id)
        .filter(Observation.indicator_id == ind.id)
        .order_by(Country.code, Observation.year.desc(), Observation.period.desc())
        .all()
    )
    out = {}
    for o, c in rows:
        if c.code not in out:
            out[c.code] = float(o.value)
    return out


def efficiency_analysis(db: Session) -> dict:
    total = db.query(func.count(Observation.id)).scalar() or 0
    if total == 0:
        return {"status": "unavailable", "reason": "No data loaded. Efficiency analysis requires ingested indicators.", "items": [], "provenance": "no_data"}

    # Indicators used for a transparent derived efficiency view
    # Positive = higher is better; Negative = lower is better
    indicator_spec = [
        ("ed_4hr_pct", "positive"),
        ("elective_wait_weeks", "negative"),
        ("icu_occupancy_pct", "negative"),
        ("readmission_30d_pct", "negative"),
        ("mortality_per_1000", "negative"),
        ("health_spend_per_capita_usd", "negative"),  # cost efficiency: lower spend for similar outcomes is better in this simple view
        ("beds_per_1000", "positive"),
        ("doctors_per_1000", "positive"),
        ("nurses_per_1000", "positive"),
    ]
    available = []
    values_by_indicator = {}
    for key, direction in indicator_spec:
        vals = _latest_country_values(db, key)
        if vals:
            available.append((key, direction))
            values_by_indicator[key] = vals

    if len(available) < 3:
        return {
            "status": "unavailable",
            "reason": "Insufficient indicators loaded for efficiency analysis.",
            "items": [],
            "indicators_used": [k for k, _ in available],
            "provenance": "challenge_synthetic",
        }

    countries = db.query(Country).order_by(Country.name).all()
    # build per-country raw values
    items = []
    for c in countries:
        row = {"country_code": c.code, "country_name": c.name, "region": c.region}
        missing = False
        for key, _ in available:
            v = values_by_indicator[key].get(c.code)
            row[key] = v
            if v is None:
                missing = True
        row["_missing"] = missing
        items.append(row)

    # keep countries with complete data for the score; still report others
    complete = [r for r in items if not r["_missing"]]
    # normalize and score
    scores = {}
    if len(complete) >= 2:
        for key, direction in available:
            vals = [r[key] for r in complete]
            lo, hi = min(vals), max(vals)
            span = hi - lo if hi != lo else 1.0
            for r in complete:
                norm = (r[key] - lo) / span
                if direction == "negative":
                    norm = 1.0 - norm
                scores.setdefault(r["country_code"], []).append(norm)
    for r in items:
        sc = scores.get(r["country_code"])
        r["efficiency_score"] = round(sum(sc) / len(sc) * 100, 1) if sc else None
        r["score_components"] = len(sc) if sc else 0
        del r["_missing"]

    items.sort(key=lambda x: (x["efficiency_score"] is None, -(x["efficiency_score"] or 0)))
    return {
        "status": "ok",
        "provenance": "challenge_synthetic",
        "methodology": "Derived analytical index (0-100). Each available indicator is min-max normalized across countries with complete data; negative indicators are inverted. Score is the mean of normalized components. This is not an official WHO/OECD metric.",
        "indicators_used": [{"key": k, "direction": d} for k, d in available],
        "items": items,
        "warnings": [
            "Efficiency score is a derived analytical view for decision support only.",
            "Dataset is synthetic challenge data and does not represent real-world performance.",
            "Countries missing any component indicator have no composite score.",
        ],
    }


def reports_summary(db: Session) -> dict:
    total = db.query(func.count(Observation.id)).scalar() or 0
    if total == 0:
        return {"items": [], "provenance": "no_data", "note": "No data loaded. Reports will be available after ingestion."}

    countries = db.query(func.count(Country.id)).scalar() or 0
    indicators = db.query(func.count(HealthIndicator.id)).scalar() or 0
    years = db.query(func.min(Observation.year), func.max(Observation.year)).first()
    sources = db.query(DataSource).all()
    by_prov = dict(db.query(Observation.provenance, func.count(Observation.id)).group_by(Observation.provenance).all())

    # Key findings from real data
    findings = []
    for key, label in [("elective_wait_weeks", "Elective wait weeks"), ("icu_occupancy_pct", "ICU occupancy %"), ("health_spend_per_capita_usd", "Health spend per capita USD")]:
        vals = _latest_country_values(db, key)
        if not vals:
            continue
        sorted_vals = sorted(vals.items(), key=lambda x: x[1], reverse=True)
        hi_code, hi_val = sorted_vals[0]
        lo_code, lo_val = sorted_vals[-1]
        hi_name = db.query(Country.name).filter(Country.code == hi_code).scalar() or hi_code
        lo_name = db.query(Country.name).filter(Country.code == lo_code).scalar() or lo_code
        findings.append({
            "indicator": key, "label": label,
            "highest": {"country_code": hi_code, "country_name": hi_name, "value": round(hi_val, 2)},
            "lowest": {"country_code": lo_code, "country_name": lo_name, "value": round(lo_val, 2)},
        })

    report = {
        "title": "MEDPULSE AI - Health System Performance Summary",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "provenance": "challenge_synthetic",
        "dataset": {
            "name": sources[0].name if sources else "Unknown",
            "description": sources[0].description if sources else None,
            "license": sources[0].license if sources else None,
            "countries": countries,
            "indicators": indicators,
            "observations": total,
            "year_min": years[0] if years else None,
            "year_max": years[1] if years else None,
            "provenance_breakdown": by_prov,
        },
        "key_findings": findings,
        "limitations": [
            "Dataset is synthetic and simulated for a training challenge; it does not report real-world performance.",
            "Comparisons are descriptive and do not adjust for demographic, structural, or policy differences.",
            "Derived efficiency scores are analytical aids, not official benchmarks.",
            "Predictive outputs are model-based estimates with uncertainty and should not be used as clinical guidance.",
        ],
    }
    return {"items": [report], "provenance": "challenge_synthetic"}
