from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.entities import HealthIndicator, User

# Indicators aligned with the 10alytics Track 1 challenge dataset.
DEFAULT_INDICATORS = [
    # Health performance (quarterly)
    ("beds_per_1000", "Hospital beds per 1,000 people", "Hospital beds per 1,000 population", "beds/1,000", "capacity"),
    ("icu_occupancy_pct", "ICU occupancy", "Average share of intensive care beds occupied in the quarter", "%", "capacity"),
    ("ed_4hr_pct", "A&E 4-hour performance", "Share of emergency department patients admitted, transferred or discharged within 4 hours", "%", "access"),
    ("elective_wait_weeks", "Elective wait time", "Median wait for planned (elective) hospital treatment, in weeks", "weeks", "access"),
    ("excess_mortality_per_100k", "Excess mortality", "Deaths above 2015-2019 expected level per 100,000 people; can be negative", "per 100k/qtr", "outcomes"),
    ("mortality_per_1000", "Crude mortality rate", "All-cause death rate, annualised, per 1,000 people (crude, not age-standardised)", "per 1,000/yr", "outcomes"),
    ("readmission_30d_pct", "30-day readmission rate", "Share of discharged patients readmitted as an emergency within 30 days", "%", "quality"),
    ("avg_length_of_stay_days", "Average length of stay", "Average inpatient length of stay in days", "days", "operations"),
    ("cardiovascular_prevalence_pct", "Cardiovascular prevalence", "Share of population with recorded cardiovascular disease (crude)", "%", "disease_burden"),
    ("diabetes_prevalence_pct", "Diabetes prevalence", "Share of adults 20-79 with diabetes, age-adjusted", "%", "disease_burden"),
    ("cancer_incidence_per_100k", "Cancer incidence", "Recorded new cancer diagnoses, annualised, per 100,000 people (crude)", "per 100k/yr", "disease_burden"),
    ("respiratory_illness_pct", "Respiratory illness prevalence", "Share of population with a recorded consultation for respiratory illness in the quarter", "%", "disease_burden"),
    ("health_spend_per_capita_usd", "Health spend per capita", "Current health spending per person, annualised, in US dollars", "USD", "finance"),
    # Workforce (annual)
    ("doctors_per_1000", "Doctors per 1,000 people", "Practising doctors per 1,000 population", "per 1,000", "workforce"),
    ("nurses_per_1000", "Nurses per 1,000 people", "Practising nurses and midwives per 1,000 population", "per 1,000", "workforce"),
    ("vacancy_rate_pct", "Clinical vacancy rate", "Funded clinical posts vacant at survey date, percent", "%", "workforce"),
    ("burnout_index", "Staff burnout index", "Staff burnout index from annual survey, 0 (none) to 100 (severe)", "0-100", "workforce"),
    ("international_recruit_pct", "International recruitment", "Share of practising doctors trained abroad", "%", "workforce"),
]


def ensure_bootstrap(db: Session) -> None:
    admin = db.query(User).filter(User.email == settings.admin_email).first()
    if not admin:
        db.add(
            User(
                email=settings.admin_email,
                full_name="MEDPULSE Administrator",
                hashed_password=get_password_hash(settings.admin_password),
                role="admin",
                is_active=1,
            )
        )
    for key, name, desc, unit, cat in DEFAULT_INDICATORS:
        if not db.query(HealthIndicator).filter(HealthIndicator.key == key).first():
            db.add(HealthIndicator(key=key, name=name, description=desc, unit=unit, category=cat))
    db.commit()
