import unicodedata

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.entities import Country, HealthIndicator, Observation

INDICATOR_LABELS = {
    "beds_per_1000": {"en": "Hospital beds per 1,000 people", "pt": "Camas hospitalares por 1.000 habitantes"},
    "icu_occupancy_pct": {"en": "ICU occupancy", "pt": "Ocupação de UCI"},
    "ed_4hr_pct": {"en": "A&E 4-hour performance", "pt": "Desempenho 4h em urgências"},
    "elective_wait_weeks": {"en": "Elective wait time", "pt": "Tempo de espera eletiva"},
    "excess_mortality_per_100k": {"en": "Excess mortality", "pt": "Mortalidade em excesso"},
    "mortality_per_1000": {"en": "Crude mortality rate", "pt": "Taxa bruta de mortalidade"},
    "readmission_30d_pct": {"en": "30-day readmission rate", "pt": "Taxa de readmissão em 30 dias"},
    "avg_length_of_stay_days": {"en": "Average length of stay", "pt": "Duração média de internamento"},
    "cardiovascular_prevalence_pct": {"en": "Cardiovascular prevalence", "pt": "Prevalência cardiovascular"},
    "diabetes_prevalence_pct": {"en": "Diabetes prevalence", "pt": "Prevalência de diabetes"},
    "cancer_incidence_per_100k": {"en": "Cancer incidence", "pt": "Incidência de cancro"},
    "respiratory_illness_pct": {"en": "Respiratory illness prevalence", "pt": "Prevalência de doença respiratória"},
    "health_spend_per_capita_usd": {"en": "Health spend per capita", "pt": "Despesa em saúde per capita"},
    "doctors_per_1000": {"en": "Doctors per 1,000 people", "pt": "Médicos por 1.000 habitantes"},
    "nurses_per_1000": {"en": "Nurses per 1,000 people", "pt": "Enfermeiros por 1.000 habitantes"},
    "vacancy_rate_pct": {"en": "Clinical vacancy rate", "pt": "Taxa de vagas clínicas"},
    "burnout_index": {"en": "Staff burnout index", "pt": "Índice de burnout do pessoal"},
    "international_recruit_pct": {"en": "International recruitment", "pt": "Recrutamento internacional"},
}

UNIT_LABELS = {
    "beds/1,000": {"pt": "camas/1.000"},
    "per 1,000": {"pt": "por 1.000"},
    "% GDP": {"pt": "% PIB"},
    "days": {"pt": "dias"},
    "count/rate": {"pt": "contagem/taxa"},
    "units": {"pt": "unidades"},
    "index": {"pt": "índice"},
}


def _normalize(text: str) -> str:
    return "".join(
        char
        for char in unicodedata.normalize("NFKD", text.lower())
        if not unicodedata.combining(char)
    )


def _label(indicator: HealthIndicator, language: str) -> str:
    return INDICATOR_LABELS.get(indicator.key, {}).get(language, indicator.name)


def _unit(indicator: HealthIndicator, language: str) -> str:
    unit = indicator.unit or ("unidade não especificada" if language == "pt" else "unit not specified")
    return UNIT_LABELS.get(unit, {}).get(language, unit)


def _find_indicator(db: Session, question: str):
    q = _normalize(question)
    mapping = [
        (("bed", "cama", "leito"), "beds_per_1000"),
        (("icu", "uci", "uti", "intensive"), "icu_occupancy_pct"),
        (("emergency", "a&e", "4hr", "urgenc"), "ed_4hr_pct"),
        (("elective", "wait", "espera", "eletiva"), "elective_wait_weeks"),
        (("excess mortality", "mortalidade em excesso"), "excess_mortality_per_100k"),
        (("mortality", "mortalidade"), "mortality_per_1000"),
        (("readmission", "readmiss"), "readmission_30d_pct"),
        (("length of stay", "duracao", "permanencia", "alos"), "avg_length_of_stay_days"),
        (("cardiovascular", "cardio"), "cardiovascular_prevalence_pct"),
        (("diabetes", "diabet"), "diabetes_prevalence_pct"),
        (("cancer", "cancro", "tumor"), "cancer_incidence_per_100k"),
        (("respiratory", "respirat"), "respiratory_illness_pct"),
        (("spend", "expenditure", "despesa", "gasto", "per capita"), "health_spend_per_capita_usd"),
        (("doctor", "physician", "medico"), "doctors_per_1000"),
        (("nurse", "enfermeir"), "nurses_per_1000"),
        (("vacancy", "vaga"), "vacancy_rate_pct"),
        (("burnout", "esgot"), "burnout_index"),
        (("international recruit", "recrutamento internacional", "foreign"), "international_recruit_pct"),
    ]
    for needles, key in mapping:
        if any(needle in q for needle in needles):
            indicator = db.query(HealthIndicator).filter(HealthIndicator.key == key).first()
            if indicator:
                return indicator
    for indicator in db.query(HealthIndicator).all():
        if _normalize(indicator.name) in q or _normalize(indicator.key.replace("_", " ")) in q:
            return indicator
    return None


def answer_question(db: Session, question: str, language: str = "en") -> dict:
    lang = "pt" if language == "pt" else "en"
    total_obs = db.query(func.count(Observation.id)).scalar() or 0

    if total_obs == 0:
        if lang == "pt":
            return {
                "answer": "Ainda não posso fornecer insights baseados em dados porque nenhum dataset oficial foi ingerido no MEDPULSE AI. Carregue os dados oficiais do hackathon em data/raw e execute o pipeline de ingestão; depois volte a perguntar.",
                "indicators_used": [],
                "data_points": [],
                "limitations": [
                    "Não existem observações disponíveis na base de dados.",
                    "As respostas devem basear-se em dados reais ingeridos; nenhuma estatística foi inventada.",
                ],
                "provenance": "no_data",
            }
        return {
            "answer": "I cannot provide data-driven insights yet because no official dataset has been ingested into MEDPULSE AI. Load the official hackathon data into data/raw and run the ingestion pipeline, then ask again.",
            "indicators_used": [],
            "data_points": [],
            "limitations": [
                "No observations available in the database.",
                "Responses must be grounded in ingested real data; no statistics were invented.",
            ],
            "provenance": "no_data",
        }

    indicator = _find_indicator(db, question)
    if not indicator:
        if lang == "pt":
            return {
                "answer": "Encontrei dados carregados, mas não consegui mapear a sua pergunta para um indicador específico. Pergunte sobre um indicador suportado, como camas hospitalares, despesa, força de trabalho, internamentos, duração de internamento ou tempos de espera.",
                "indicators_used": [],
                "data_points": [],
                "limitations": [
                    "O mapeamento da pergunta para um indicador foi ambíguo.",
                    "Apenas indicadores presentes na base de dados podem ser analisados.",
                ],
                "provenance": "challenge_synthetic",
            }
        return {
            "answer": "I found loaded data, but I could not confidently map your question to a specific indicator. Please ask about a supported indicator such as hospital beds, expenditure, workforce, admissions, length of stay, or waiting times.",
            "indicators_used": [],
            "data_points": [],
            "limitations": [
                "Question-to-indicator mapping was ambiguous.",
                "Only indicators present in the database can be analyzed.",
            ],
            "provenance": "challenge_synthetic",
        }

    rows = (
        db.query(Observation, Country)
        .join(Country, Observation.country_id == Country.id)
        .filter(Observation.indicator_id == indicator.id)
        .order_by(Observation.year.desc(), Observation.value.desc())
        .all()
    )
    if not rows:
        if lang == "pt":
            return {
                "answer": f"O indicador '{_label(indicator, 'pt')}' existe no catálogo, mas não há observações carregadas para ele.",
                "indicators_used": [indicator.key],
                "data_points": [],
                "limitations": ["O indicador não tem observações ingeridas."],
                "provenance": "challenge_synthetic",
            }
        return {
            "answer": f"The indicator '{indicator.name}' exists in the catalog, but there are no observations loaded for it.",
            "indicators_used": [indicator.key],
            "data_points": [],
            "limitations": ["Indicator has no ingested observations."],
            "provenance": "challenge_synthetic",
        }

    latest_year = max(o.year for o, _ in rows)
    latest_year_rows = [(o, c) for o, c in rows if o.year == latest_year]
    # Dedupe by country within year: keep latest period
    by_country: dict[str, tuple] = {}
    for o, c in sorted(latest_year_rows, key=lambda item: (item[1].code, item[0].period), reverse=True):
        if c.code not in by_country:
            by_country[c.code] = (o, c)
    deduped = list(by_country.values())
    deduped.sort(key=lambda item: item[0].value, reverse=True)
    top = deduped[:5]
    bottom = sorted(deduped, key=lambda item: item[0].value)[:5]

    data_points = [
        {
            "country": c.name,
            "country_code": c.code,
            "year": o.year,
            "period": o.period,
            "value": o.value,
            "unit": o.unit or indicator.unit,
        }
        for o, c in top
    ]

    source_note = "synthetic challenge dataset (10alytics Track 1, 2018-2024); not real-world evidence"
    if lang == "pt":
        answer = (
            f"Para {_label(indicator, 'pt')} ({_unit(indicator, 'pt')}), o ano mais recente carregado é {latest_year}. "
            "Valores mais elevados observados (último período por país): "
            + ", ".join(f"{c.name} ({o.value})" for o, c in top)
            + ". Valores mais baixos observados: "
            + ", ".join(f"{c.name} ({o.value})" for o, c in bottom)
            + f". Fonte: {source_note}."
        )
        limitations = [
            "A resposta baseia-se apenas em observações ingeridas para o indicador selecionado.",
            "Os dados são sintéticos do desafio e não representam desempenho real de países ou sistemas de saúde.",
            "As comparações não ajustam diferenças demográficas, económicas ou estruturais, a menos que esses indicadores estejam carregados e modelados.",
            "Isto é apoio à decisão, não orientação clínica ou médica autónoma.",
        ]
    else:
        answer = (
            f"For {_label(indicator, 'en')} ({_unit(indicator, 'en')}), the latest loaded year is {latest_year}. "
            "Highest observed values (latest period per country): "
            + ", ".join(f"{c.name} ({o.value})" for o, c in top)
            + ". Lowest observed values: "
            + ", ".join(f"{c.name} ({o.value})" for o, c in bottom)
            + f". Source: {source_note}."
        )
        limitations = [
            "Answer is based only on ingested observations for the selected indicator.",
            "Data is synthetic challenge data and does not report real-world performance of any country or health system.",
            "Comparisons do not adjust for demographic, economic or structural differences unless those indicators are loaded and modeled.",
            "This is decision support, not clinical or autonomous medical guidance.",
        ]

    return {
        "answer": answer,
        "indicators_used": [indicator.key],
        "data_points": data_points,
        "limitations": limitations,
        "provenance": "challenge_synthetic",
    }
