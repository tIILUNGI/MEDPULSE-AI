# MEDPULSE AI — Implementation Plan

**Version:** 0.2  
**Date:** 2026-11-30  
**Phase:** Audit and preparation (feature freeze on new pages)  
**Goal:** Deliver a credible, data-grounded MVP within seven days.

## 1. Guiding principles

- Real data first; no invented statistics.
- Clear provenance: `real`, `demo`, `simulated`, `model`.
- Functional software, not a static mockup.
- Real ML with temporal validation and baseline comparison.
- Explainability and limitations on every analytical surface.
- Core operation without paid AI APIs.
- Complete MVP over feature count.

## 2. Current state

A working scaffold exists at `C:\Users\us\Documents\Default Project\medpulse-ai`:

- FastAPI backend with auth, protected routes, overview/countries/indicators/observations/comparison/data-quality/predictions/assistant/reports endpoints.
- SQLAlchemy schema for users, countries, data sources, indicators, observations, model evaluations, predictions, audit logs.
- Ingestion pipeline for CSV/XLSX/Parquet/JSON with provenance labels.
- ML pipeline: temporal split, LinearRegression baseline, RandomForest, GradientBoosting, MAE/RMSE/R², model selection by RMSE, Joblib artifacts.
- React/TypeScript/Vite/Tailwind/Recharts frontend with landing, login, protected app shell, and module pages using honest empty/error/loading states.
- Frontend build passes; backend imports and starts after dependency alignment.

**Important:** the official dataset is not ingested. No analytical claims are valid yet. Per instruction, further page construction is paused until the data audit is complete.

## 3. Priority framework

| Priority | Outcome | Rationale |
|---|---|---|
| P0 | Dataset and functional pipeline | Everything analytical depends on it |
| P0 | Validated predictive model | Core differentiator; must be defensible |
| P0 | Dashboard with real data | Primary user value |
| P0 | International comparison | Core product capability |
| P1 | Grounded AI assistant | High value, depends on P0 data |
| P1 | Efficiency analysis | Requires multiple validated indicators |
| P2 | Reports and resource extensions | Valuable but secondary |

## 4. Phase plan

### Phase 1 — Audit and preparation (current)

Deliverables:
- `docs/DATA_DICTIONARY.md`
- `docs/DATA_QUALITY_REPORT.md`
- `docs/IMPLEMENTATION_PLAN.md`
- Dataset inventory and mapping (blocked until files are available)

Exit criteria:
- Official files present in `data/raw/`.
- File/schema inventory documented.
- Country/period/indicator/unit mapping confirmed.
- Data-quality report updated with actual findings.
- First ML target selected with sufficient temporal depth.

### Phase 2 — Data science

Tasks:
1. Build/confirm ingestion mapping.
2. Produce EDA: distributions, missingness, trends, correlations, outliers.
3. Define supported KPIs and derived indicators.
4. Select first target (e.g., beds, admissions, expenditure, workforce) based on data depth.
5. Train baseline and candidates with temporal split.
6. Evaluate MAE/RMSE/R² on held-out observations.
7. Document model limitations and uncertainty approach.
8. Save model artifacts and evaluation records.

Exit criteria:
- Reproducible training script/notebook.
- Model evaluation table with baseline comparison.
- No leakage; temporal split documented.
- Predictions clearly labeled as model outputs.

### Phase 3 — Backend

Tasks:
- Finalize database models/migrations.
- Harden auth, CORS, validation, error handling, logging.
- Implement analytics endpoints for supported indicators.
- Implement prediction persistence and retrieval.
- Implement grounded assistant over loaded data.
- Add pagination/filtering where needed.
- Add data-quality endpoint with real checks.

Exit criteria:
- OpenAPI docs complete.
- Endpoints tested with real ingested data.
- Errors are explicit and non-leaking.

### Phase 4 — Frontend

Tasks:
- Keep the existing shell; connect modules to real API responses.
- Replace placeholder states with real charts/tables where supported.
- Add indicator definitions, units, sources, and data-quality badges.
- Add country comparison controls and historical trends.
- Add model evaluation view and prediction visualization.
- Add assistant conversation history and suggested questions.
- Add report export UI.
- Ensure responsive/accessibility states.

Exit criteria:
- No chart uses invented data.
- Empty/loading/error states are consistent.
- Core flows work on desktop and mobile.

### Phase 5 — Integration

Tasks:
- End-to-end login → overview → comparison → prediction → assistant → report.
- Verify provenance labels across UI.
- Verify API contracts and error propagation.

Exit criteria:
- Demo can run locally without external paid services.
- All core flows pass manual QA.

### Phase 6 — QA

Tasks:
- Backend unit/API/data-validation/model tests.
- Frontend navigation/form/API integration tests.
- System tests for login, filtering, prediction, assistant, export.
- Fix defects before deployment.

Exit criteria:
- Essential tests pass.
- Known limitations documented.

### Phase 7 — Deployment

Tasks:
- Vercel frontend.
- Render backend + managed PostgreSQL.
- Environment variables and secrets.
- Database migration/seed instructions.
- Model loading instructions.
- Production smoke test.

Exit criteria:
- Public URLs work.
- Demo account works.
- Documentation is current.

## 5. Seven-day schedule (adjusted)

| Day | Focus | Deliverable |
|---|---|---|
| 1 | Audit, dataset inventory, mapping | Data dictionary + quality report |
| 2 | Ingestion + EDA + KPI availability | Processed data + EDA notebook |
| 3 | ML baseline + candidates + evaluation | Validated first model |
| 4 | Backend analytics/prediction/assistant | Tested API |
| 5 | Frontend integration with real data | Working dashboard/comparison |
| 6 | Assistant, reports, QA | MVP + tests |
| 7 | Deploy, docs, demo | Final delivery |

## 6. Acceptance criteria

- Landing page works.
- Authentication and protected routes work.
- Real data is displayed with provenance.
- Country comparisons work.
- Predictive model is trained and evaluated on unseen observations.
- Prediction API works and labels model outputs.
- Efficiency analytics are implemented only where data supports them.
- Assistant answers are grounded and cite indicators/limitations.
- Resource module is honest about missing data.
- Reports can be generated with source/period/methodology.
- Responsive design works.
- Essential tests pass.
- Deployment and documentation are complete.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Dataset absent/late | Keep feature freeze; prepare mapping and UI states; do not fabricate |
| Schema mismatch | Manual mapping review; ingestion report; reject ambiguous rows |
| Sparse series | Require minimum observations; report insufficient data |
| Unit inconsistency | Preserve units; block incompatible comparisons |
| Small sample clustering | Disable or label exploratory only |
| LLM hallucination | Deterministic analytics first; LLM optional for wording only |
| Deployment drift | Environment templates, smoke tests, documented migrations |

## 8. Immediate next actions

1. Obtain official dataset files and place them in `data/raw/`.
2. Run ingestion and inspect `docs/ingestion-report.json`.
3. Complete the mapping table in `docs/DATA_DICTIONARY.md`.
4. Update `docs/DATA_QUALITY_REPORT.md` with actual findings.
5. Select the first ML target and train/evaluate it.
6. Resume frontend integration only for data-supported features.
