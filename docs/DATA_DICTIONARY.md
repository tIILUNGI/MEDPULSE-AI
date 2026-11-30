# MEDPULSE AI — Data Dictionary

**Version:** 1.0  
**Status:** Aligned to ingested 10alytics Track 1 challenge dataset (synthetic)  
**Last updated:** 2026-11-30

## 1. Purpose

Defines the internal data model, indicator catalog, provenance rules, and mapping for the 10alytics Global Hackathon Track 1 dataset as ingested by MEDPULSE AI.

## 2. Dataset status

- **Source:** User-provided challenge files in `C:\Users\us\Downloads\` (copied to `data/raw/`).
- **Dataset:** UK and Global Health System Performance, 2018-2024. **Synthetic/simulated for training challenge; not real-world evidence.**
- **Files:** `country.csv`, `date.csv`, `health_system.csv`, `fact_health_performance.csv`, `DATA_DICTIONARY.md`. `workforce.csv` not provided.

## 3. Provenance and quality labels

| Label | Meaning |
|---|---|
| `challenge_synthetic` | Loaded from the synthetic challenge dataset. Not real-world evidence. |
| `synthetic_challenge` | Data-quality label for challenge synthetic observations. |
| `model` / `model_trained_on_challenge_synthetic` | Model output trained on challenge synthetic data. |
| `no_data` | No ingested data available. |

Rules: never present synthetic challenge data as real-world fact; always label provenance; never fabricate missing values.

## 4. Internal schema (key tables)

### `countries`
`id, source_country_id, code(iso3), name, region(who_region), income_group, is_oecd_member, is_eu_member, healthcare_model, population_millions`

### `date_quarters`
`id, source_date_id, quarter_start_date, quarter_end_date, year, quarter, year_quarter, uk_fiscal_year, pandemic_phase, is_acute_pandemic`

### `health_systems`
`id, source_system_id, country_id, system_code, system_name, area_type, population_thousands, hospitals_count`

### `health_performance`
`id, source_perf_id, system_id, country_id, date_id, beds_per_1000, icu_occupancy_pct, ed_4hr_pct, elective_wait_weeks, excess_mortality_per_100k, mortality_per_1000, readmission_30d_pct, avg_length_of_stay_days, cardiovascular_prevalence_pct, diabetes_prevalence_pct, cancer_incidence_per_100k, respiratory_illness_pct, health_spend_per_capita_usd`

### `workforce` (schema ready; data not provided)
`id, source_workforce_id, system_id, country_id, date_id, survey_year, doctors_per_1000, nurses_per_1000, vacancy_rate_pct, burnout_index, international_recruit_pct`

### `observations` (compatibility layer for analytics)
`id, country_id, indicator_id, source_id, period, year, value, unit, data_quality, provenance`  
Unique: `(country_id, indicator_id, period, source_id)`. Quarterly performance metrics aggregated as mean across regions per country-quarter; workforce would be country-year.

### `model_evaluations`, `predictions`, `data_sources`, `users`, `audit_logs`
As implemented in `backend/app/models/entities.py`.

## 5. Indicator catalog (ingested)

| Key | Name | Unit | Category | Granularity |
|---|---|---|---|---|
| `beds_per_1000` | Hospital beds per 1,000 people | beds/1,000 | capacity | quarterly |
| `icu_occupancy_pct` | ICU occupancy | % | capacity | quarterly |
| `ed_4hr_pct` | A&E 4-hour performance | % | access | quarterly |
| `elective_wait_weeks` | Elective wait time | weeks | access | quarterly |
| `excess_mortality_per_100k` | Excess mortality | per 100k/qtr | outcomes | quarterly |
| `mortality_per_1000` | Crude mortality rate | per 1,000/yr | outcomes | quarterly |
| `readmission_30d_pct` | 30-day readmission rate | % | quality | quarterly |
| `avg_length_of_stay_days` | Average length of stay | days | operations | quarterly |
| `cardiovascular_prevalence_pct` | Cardiovascular prevalence | % | disease_burden | quarterly |
| `diabetes_prevalence_pct` | Diabetes prevalence | % | disease_burden | quarterly |
| `cancer_incidence_per_100k` | Cancer incidence | per 100k/yr | disease_burden | quarterly |
| `respiratory_illness_pct` | Respiratory illness prevalence | % | disease_burden | quarterly |
| `health_spend_per_capita_usd` | Health spend per capita | USD | finance | quarterly |
| `doctors_per_1000` | Doctors per 1,000 people | per 1,000 | workforce | annual (pending workforce.csv) |
| `nurses_per_1000` | Nurses per 1,000 people | per 1,000 | workforce | annual (pending) |
| `vacancy_rate_pct` | Clinical vacancy rate | % | workforce | annual (pending) |
| `burnout_index` | Staff burnout index | 0-100 | workforce | annual (pending) |
| `international_recruit_pct` | International recruitment | % | workforce | annual (pending) |

## 6. Source-to-schema mapping

| Source file | Key columns | Internal target |
|---|---|---|
| `country.csv` | country_id, iso3, country_name, who_region, income_group, is_oecd_member, is_eu_member, healthcare_model, population_millions | `countries` |
| `date.csv` | date_id, quarter_start_date, quarter_end_date, year, quarter, year_quarter, uk_fiscal_year, pandemic_phase, is_acute_pandemic | `date_quarters` |
| `health_system.csv` | system_id, country_id, system_code, system_name, area_type, population_thousands, hospitals_count | `health_systems` |
| `fact_health_performance.csv` | perf_id, system_id, country_id, date_id, metric columns | `health_performance` + aggregated `observations` |
| `workforce.csv` (missing) | workforce_id, system_id, country_id, date_id, survey_year, metrics | `workforce` + aggregated `observations` |

## 7. Derived analytics

- **Efficiency score:** Derived analytical index (0-100), min-max normalized across countries with complete data; negative-direction indicators inverted. Not an official metric. Labeled in UI/API.
- **Predictions:** ML model trained on historical observations with temporal split; MAE/RMSE reported. Provenance `model_trained_on_challenge_synthetic`.

## 8. Change control

Any schema/indicator change must update this dictionary, ingestion, data-quality report, and relevant tests.