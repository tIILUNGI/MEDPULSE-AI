<div align="center">

# MEDPULSE AI

**Healthcare Intelligence, Predictive Analytics & Decision Support**

*Transforming healthcare data into clear, evidence-led decisions.*

[English](#english) · [Português](#português)

</div>

---

## English

### Overview

**MEDPULSE AI** is a bilingual (EN/PT) healthcare intelligence platform built with React, FastAPI, and machine learning. It ingests health-system performance datasets, exposes traceable analytics, runs temporally validated predictive models, and generates decision-support reports — with explicit provenance, data-quality labeling, and limitations.

> **Data provenance notice:** The current implementation runs on the 10alytics Track 1 challenge dataset, which is **synthetic/simulated**. All observations are labeled `provenance=challenge_synthetic` and `data_quality=synthetic_challenge`. The platform never presents simulated values as real-world evidence.

### Key Capabilities

| Area | What it delivers |
|---|---|
| **Overview** | Control center for dataset readiness, coverage, key indicators, and recent observations. |
| **Global Health** | Cross-country comparison and trend exploration with country/indicator filters. |
| **Predictive Analytics** | Temporal train/test forecasting with model comparison, MAE/RMSE/R², reliability summary, and uncertainty notes. |
| **Efficiency Intelligence** | Derived, direction-aware efficiency index with transparent methodology and warnings. |
| **Resource Intelligence** | Honest "not available" module until operational stock/energy/water datasets are ingested. |
| **AI Decision Assistant** | Grounded bilingual assistant answering from ingested data only, with limitations and provenance. |
| **Reports** | Exportable report summaries in **Excel (.xlsx)** and **PDF** (no JSON export). |
| **Settings** | Profile management and password change. |
| **Bilingual UI** | Full EN/PT interface with persistent language selection. |

### Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide, React Router, TanStack Query
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy, Pandas, NumPy, Scikit-learn, Joblib
- **Database:** SQLite (default local) / PostgreSQL-compatible configuration
- **Export:** SheetJS (`xlsx`) and jsPDF for report downloads

### Project Structure

```text
medpulse-ai/
├── backend/                 # FastAPI app, models, services, ingestion, tests
│   ├── app/
│   │   ├── api/routes/      # auth, core endpoints
│   │   ├── core/            # config, security
│   │   ├── data/            # ingest.py
│   │   ├── models/          # SQLAlchemy entities
│   │   ├── schemas/         # Pydantic schemas
│   │   └── services/        # analytics, assistant, bootstrap
│   └── medpulse.db          # Local SQLite DB (ingested dataset)
├── data/
│   ├── raw/                 # Source CSVs / data dictionary
│   └── processed/
├── docs/                    # Data dictionary, quality report, implementation plan
├── frontend/                # React + Vite app
│   ├── public/
│   │   ├── brand/           # Place official logo at medpulse-logo.png
│   │   └── images/
│   └── src/
│       ├── components/      # Layout, BrandLogo, ErrorBoundary, etc.
│       ├── pages/           # Landing, Login, Overview, GlobalHealth, Predictive...
│       └── lib/             # API client
├── docker-compose.yml
└── .env.example
```

### Quick Start

#### Prerequisites

- **Node.js** 20+
- **Python** 3.11+
- npm

#### 1) Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env   # adjust if needed
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

API: `http://127.0.0.1:8000`  
Docs: `http://127.0.0.1:8000/docs`

#### 2) Frontend

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

App: `http://127.0.0.1:5173`

#### 3) Data Ingestion (if rebuilding DB)

Place source CSV files in `data/raw/`, then run:

```bash
cd backend
python -m app.data.ingest
```

The ingestion pipeline loads the real CSV schema, builds indicators/observations, and stores provenance/quality metadata.

### Environment Variables

See [.env.example](.env.example). Key variables:

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Database connection | SQLite local DB |
| `SECRET_KEY` | JWT signing key | change in production |
| `ADMIN_EMAIL` | Bootstrap admin email | `admin@medpulse.ai` |
| `ADMIN_PASSWORD` | Bootstrap admin password | `change-me-strong-password` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `VITE_API_URL` | Frontend API base URL | `http://localhost:8000/api/v1` |

### Default Development Credentials

> For local development only. Change before any shared deployment.

- **Email:** `admin@medpulse.ai`
- **Password:** `change-me-strong-password`

### Data, Provenance & Limitations

- The current dataset is the **10alytics Track 1 challenge dataset** (synthetic/simulated).
- Observations are labeled with `provenance=challenge_synthetic` and `data_quality=synthetic_challenge`.
- Predictive outputs are **indicative decision support**, not clinical certainties.
- Efficiency scores are **derived analytical indexes** (min-max normalized, direction-aware), not official published rankings.
- The Resources module remains unavailable until operational supply/energy/water data is ingested.
- No mock/demo/fabricated KPIs are presented as real data.

### Reports

Reports can be downloaded from the Reports module as:
- **Excel (`.xlsx`)** — structured summary, findings, and limitations.
- **PDF** — formatted report for sharing and review.

### Security & Governance

- Do not commit real secrets; use `.env` locally (ignored by git).
- Admin credentials are environment-configured.
- Aggregated/non-identifiable dataset usage intended for analytics.
- UI includes `notranslate` safeguards to reduce browser-translation DOM issues.

### Documentation

- [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md)
- [docs/DATA_QUALITY_REPORT.md](docs/DATA_QUALITY_REPORT.md)
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)

### License

Internal/hackathon project unless otherwise specified.

---

## Português

### Visão Geral

O **MEDPULSE AI** é uma plataforma bilingue (EN/PT) de inteligência em saúde construída com React, FastAPI e machine learning. Ingere conjuntos de dados de desempenho do sistema de saúde, expõe análises rastreáveis, executa modelos preditivos com validação temporal e gera relatórios de apoio à decisão — com proveniência explícita, rotulagem de qualidade de dados e limitações.

> **Aviso de proveniência de dados:** A implementação atual utiliza o conjunto de dados do desafio 10alytics Track 1, que é **sintético/simulado**. Todas as observações estão rotuladas como `provenance=challenge_synthetic` e `data_quality=synthetic_challenge`. A plataforma nunca apresenta valores simulados como evidência do mundo real.

### Capacidades Principais

| Área | O que entrega |
|---|---|
| **Visão Geral** | Centro de controlo para prontidão do dataset, cobertura, indicadores-chave e observações recentes. |
| **Saúde Global** | Comparação entre países e exploração de tendências com filtros de país/indicador. |
| **Análise Preditiva** | Previsão com divisão temporal treino/teste, comparação de modelos, MAE/RMSE/R², resumo de confiabilidade e notas de incerteza. |
| **Inteligência de Eficiência** | Índice de eficiência derivado, sensível à direção, com metodologia transparente e avisos. |
| **Inteligência de Recursos** | Módulo honestamente “indisponível” até existirem dados operacionais de stock/energia/água. |
| **Assistente de Decisão IA** | Assistente bilingue fundamentado apenas nos dados ingeridos, com limitações e proveniência. |
| **Relatórios** | Exportação de relatórios em **Excel (.xlsx)** e **PDF** (sem exportação JSON). |
| **Configurações** | Gestão de perfil e alteração de senha. |
| **Interface Bilingue** | Interface completa EN/PT com seleção de idioma persistente. |

### Stack Tecnológica

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide, React Router, TanStack Query
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy, Pandas, NumPy, Scikit-learn, Joblib
- **Base de dados:** SQLite (local padrão) / configuração compatível com PostgreSQL
- **Exportação:** SheetJS (`xlsx`) e jsPDF para download de relatórios

### Início Rápido

#### Pré-requisitos

- **Node.js** 20+
- **Python** 3.11+
- npm

#### 1) Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

API: `http://127.0.0.1:8000`  
Documentação: `http://127.0.0.1:8000/docs`

#### 2) Frontend

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Aplicação: `http://127.0.0.1:5173`

#### 3) Ingestão de Dados (se reconstruir a BD)

Coloque os ficheiros CSV em `data/raw/` e execute:

```bash
cd backend
python -m app.data.ingest
```

### Variáveis de Ambiente

Consulte [.env.example](.env.example). Variáveis principais:

| Variável | Finalidade | Padrão |
|---|---|---|
| `DATABASE_URL` | Ligação à base de dados | SQLite local |
| `SECRET_KEY` | Chave de assinatura JWT | alterar em produção |
| `ADMIN_EMAIL` | Email do admin bootstrap | `admin@medpulse.ai` |
| `ADMIN_PASSWORD` | Senha do admin bootstrap | `change-me-strong-password` |
| `CORS_ORIGINS` | Origens frontend permitidas | `http://localhost:5173,http://127.0.0.1:5173` |
| `VITE_API_URL` | URL base da API no frontend | `http://localhost:8000/api/v1` |

### Credenciais Padrão de Desenvolvimento

> Apenas para desenvolvimento local. Alterar antes de qualquer implantação partilhada.

- **Email:** `admin@medpulse.ai`
- **Senha:** `change-me-strong-password`

### Dados, Proveniência e Limitações

- O conjunto de dados atual é o **desafio 10alytics Track 1** (sintético/simulado).
- As observações estão rotuladas com `provenance=challenge_synthetic` e `data_quality=synthetic_challenge`.
- Os resultados preditivos são **apoio à decisão indicativo**, não certezas clínicas.
- Os scores de eficiência são **índices analíticos derivados** (normalização min-max, sensível à direção), não rankings oficiais.
- O módulo de Recursos permanece indisponível até serem ingeridos dados operacionais de suprimentos/energia/água.
- Nenhum KPI mock/demo/fabricado é apresentado como dado real.

### Relatórios

Os relatórios podem ser descarregados no módulo de Relatórios em:
- **Excel (`.xlsx`)** — resumo estruturado, conclusões e limitações.
- **PDF** — relatório formatado para partilha e revisão.

### Segurança e Governança

- Não faça commit de segredos reais; use `.env` localmente (ignorado pelo git).
- Credenciais de admin são configuradas por ambiente.
- Uso previsto para dados agregados/não identificáveis.
- A UI inclui salvaguardas `notranslate` para reduzir problemas de DOM causados por tradução automática do browser.

### Documentação

- [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md)
- [docs/DATA_QUALITY_REPORT.md](docs/DATA_QUALITY_REPORT.md)
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)

### Licença

Projeto interno/hackathon, salvo indicação em contrário.
