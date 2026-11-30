# MEDPULSE AI — Data Quality Report

**Report date:** 2026-11-30  
**Scope:** 10alytics Track 1 challenge dataset ingestion and platform validation  
**Dataset:** UK and Global Health System Performance, 2018-2024 (synthetic, simulated for training challenge)

## 1. Executive summary

The official challenge CSV files provided by the user were ingested from `data/raw/` into MEDPULSE AI. The dataset is **synthetic/simulated for a training challenge** and does not report real-world performance of any country or health system. All observations are labeled with `provenance=challenge_synthetic` and `data_quality=synthetic_challenge`. No mock/demo runtime data is used.

## 2. Files ingested

| File | Rows | Status |
|---|---:|---|
| `country.csv` | 32 | Ingested |
| `date.csv` | 28 | Ingested |
| `health_system.csv` | 212 | Ingested |
| `fact_health_performance.csv` | 5,936 | Ingested |
| `workforce.csv` | — | **Missing** (not provided) |

Source files copied to: `data/raw/`.

## 3. Ingestion results

| Entity | Count |
|---|---:|
| Countries | 32 |
| Date quarters | 28 (2018 Q1 – 2024 Q4) |
| Health systems (regions) | 212 |
| Health performance fact rows | 5,936 |
| Workforce rows | 0 |
| Compatibility observations (country-quarter/country-year means) | 11,648 |

Observations are aggregated to country level for existing analytics endpoints: quarterly performance metrics are averaged across health system regions per country-quarter; workforce metrics would be averaged per country-year when `workforce.csv` is provided.

## 4. Provenance and quality

| Check | Result |
|---|---|
| Provenance label | `challenge_synthetic` on all observations |
| Data quality label | `synthetic_challenge` on all observations |
| Source recorded | `10alytics Track 1 Challenge Dataset` |
| Mock/demo runtime data | None |
| Invented KPIs | None; all displayed values come from ingested data or explicit model outputs |

## 5. Coverage checks

- **Temporal coverage:** 2018 Q1 through 2024 Q4 (28 quarters), includes Pre-Pandemic, Acute Pandemic, Recovery, Post-Recovery phases.
- **Country coverage:** 32 countries across WHO regions/income groups as provided.
- **Indicator coverage:** 13 quarterly performance indicators ingested; 5 workforce indicators defined but unavailable until `workforce.csv` is provided.
- **Missingness:** Performance fact rows loaded as provided; null numeric values, if any, are not coerced into fabricated values.

## 6. Known limitations

1. **Synthetic data:** Not real-world evidence. Do not cite as actual country/health-system performance.
2. **Workforce missing:** `workforce.csv` was not provided; workforce indicators are unavailable.
3. **Aggregation:** Country-level observations are means across fictional health-system regions; regional variation is present in fact table but not yet exposed in all UI views.
4. **Derived efficiency score:** Analytical index (min-max normalized, direction-aware mean). Not an official WHO/OECD benchmark.
5. **Predictive models:** Temporal train/test split with MAE/RMSE reported; forecasts are model-based estimates with uncertainty, not guarantees.
6. **Resources module:** No supply-chain/medicine/energy/water dataset provided; module remains honestly unavailable.

## 7. Data-quality gates

| Gate | Status |
|---|---|
| Official files present and documented | Pass (challenge files provided) |
| Country/period/value mapping confirmed | Pass |
| Units and definitions documented | Pass (per challenge data dictionary) |
| Duplicate handling | Pass (`source_perf_id`/unique constraints; observation upsert) |
| Indicator availability matrix | Pass |
| ML target has sufficient temporal depth | Pass for quarterly indicators aggregated by year (7 years) |
| Provenance labels applied | Pass |
| UI displays limitations and provenance | Pass |

## 8. Transparency statement

MEDPULSE AI presents this dataset as a **synthetic challenge dataset**. All analytics, comparisons, predictions, and reports are derived from ingested data and are labeled accordingly. No values are fabricated. Where data is missing (workforce, operational resources), the platform shows explicit unavailable states.