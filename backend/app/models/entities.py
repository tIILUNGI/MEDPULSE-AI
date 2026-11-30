from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(255), default="Administrator")
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(50), default="admin")
    is_active: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Country(Base):
    __tablename__ = "countries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_country_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    code: Mapped[str] = mapped_column(String(16), unique=True, index=True)  # iso3
    name: Mapped[str] = mapped_column(String(255), index=True)
    region: Mapped[str | None] = mapped_column(String(255), nullable=True)  # who_region
    income_group: Mapped[str | None] = mapped_column(String(64), nullable=True)
    is_oecd_member: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    is_eu_member: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    healthcare_model: Mapped[str | None] = mapped_column(String(64), nullable=True)
    population_millions: Mapped[float | None] = mapped_column(Float, nullable=True)

    observations: Mapped[list["Observation"]] = relationship(back_populates="country")


class DateQuarter(Base):
    __tablename__ = "date_quarters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_date_id: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    quarter_start_date: Mapped[str] = mapped_column(String(10))
    quarter_end_date: Mapped[str] = mapped_column(String(10))
    year: Mapped[int] = mapped_column(Integer, index=True)
    quarter: Mapped[int] = mapped_column(Integer)
    year_quarter: Mapped[str] = mapped_column(String(16), index=True)
    uk_fiscal_year: Mapped[str | None] = mapped_column(String(16), nullable=True)
    pandemic_phase: Mapped[str | None] = mapped_column(String(32), nullable=True)
    is_acute_pandemic: Mapped[bool] = mapped_column(Boolean, default=False)


class HealthSystem(Base):
    __tablename__ = "health_systems"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_system_id: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    country_id: Mapped[int] = mapped_column(ForeignKey("countries.id"), index=True)
    system_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    system_name: Mapped[str] = mapped_column(String(255))
    area_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    population_thousands: Mapped[int | None] = mapped_column(Integer, nullable=True)
    hospitals_count: Mapped[int | None] = mapped_column(Integer, nullable=True)

    country: Mapped[Country] = relationship()


class HealthPerformance(Base):
    __tablename__ = "health_performance"
    __table_args__ = (UniqueConstraint("system_id", "date_id", name="uq_perf_system_date"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_perf_id: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    system_id: Mapped[int] = mapped_column(ForeignKey("health_systems.id"), index=True)
    country_id: Mapped[int] = mapped_column(ForeignKey("countries.id"), index=True)
    date_id: Mapped[int] = mapped_column(ForeignKey("date_quarters.id"), index=True)

    beds_per_1000: Mapped[float | None] = mapped_column(Float, nullable=True)
    icu_occupancy_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    ed_4hr_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    elective_wait_weeks: Mapped[float | None] = mapped_column(Float, nullable=True)
    excess_mortality_per_100k: Mapped[float | None] = mapped_column(Float, nullable=True)
    mortality_per_1000: Mapped[float | None] = mapped_column(Float, nullable=True)
    readmission_30d_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    avg_length_of_stay_days: Mapped[float | None] = mapped_column(Float, nullable=True)
    cardiovascular_prevalence_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    diabetes_prevalence_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    cancer_incidence_per_100k: Mapped[float | None] = mapped_column(Float, nullable=True)
    respiratory_illness_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    health_spend_per_capita_usd: Mapped[float | None] = mapped_column(Float, nullable=True)

    system: Mapped[HealthSystem] = relationship()
    country: Mapped[Country] = relationship()
    date: Mapped[DateQuarter] = relationship()


class Workforce(Base):
    __tablename__ = "workforce"
    __table_args__ = (UniqueConstraint("system_id", "survey_year", name="uq_workforce_system_year"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_workforce_id: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    system_id: Mapped[int] = mapped_column(ForeignKey("health_systems.id"), index=True)
    country_id: Mapped[int] = mapped_column(ForeignKey("countries.id"), index=True)
    date_id: Mapped[int] = mapped_column(ForeignKey("date_quarters.id"), index=True)
    survey_year: Mapped[int] = mapped_column(Integer, index=True)

    doctors_per_1000: Mapped[float | None] = mapped_column(Float, nullable=True)
    nurses_per_1000: Mapped[float | None] = mapped_column(Float, nullable=True)
    vacancy_rate_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    burnout_index: Mapped[float | None] = mapped_column(Float, nullable=True)
    international_recruit_pct: Mapped[float | None] = mapped_column(Float, nullable=True)

    system: Mapped[HealthSystem] = relationship()
    country: Mapped[Country] = relationship()
    date: Mapped[DateQuarter] = relationship()


class DataSource(Base):
    __tablename__ = "data_sources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    license: Mapped[str | None] = mapped_column(String(255), nullable=True)
    imported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class HealthIndicator(Base):
    __tablename__ = "indicators"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    key: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    unit: Mapped[str | None] = mapped_column(String(64), nullable=True)
    category: Mapped[str | None] = mapped_column(String(128), nullable=True)


class Observation(Base):
    __tablename__ = "observations"
    __table_args__ = (
        UniqueConstraint("country_id", "indicator_id", "period", "source_id", name="uq_observation"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    country_id: Mapped[int] = mapped_column(ForeignKey("countries.id"), index=True)
    indicator_id: Mapped[int] = mapped_column(ForeignKey("indicators.id"), index=True)
    source_id: Mapped[int | None] = mapped_column(ForeignKey("data_sources.id"), nullable=True)
    period: Mapped[str] = mapped_column(String(32), index=True)  # YYYY or YYYY-QN
    year: Mapped[int] = mapped_column(Integer, index=True)
    value: Mapped[float] = mapped_column(Float)
    unit: Mapped[str | None] = mapped_column(String(64), nullable=True)
    data_quality: Mapped[str] = mapped_column(String(32), default="unknown")  # real/demo/simulated/unknown
    provenance: Mapped[str] = mapped_column(String(32), default="real")

    country: Mapped[Country] = relationship(back_populates="observations")
    indicator: Mapped[HealthIndicator] = relationship()
    source: Mapped[DataSource | None] = relationship()


class ModelEvaluation(Base):
    __tablename__ = "model_evaluations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    model_name: Mapped[str] = mapped_column(String(128))
    indicator_key: Mapped[str] = mapped_column(String(128), index=True)
    country_code: Mapped[str | None] = mapped_column(String(16), nullable=True)
    mae: Mapped[float | None] = mapped_column(Float, nullable=True)
    rmse: Mapped[float | None] = mapped_column(Float, nullable=True)
    r2: Mapped[float | None] = mapped_column(Float, nullable=True)
    train_rows: Mapped[int] = mapped_column(Integer, default=0)
    test_rows: Mapped[int] = mapped_column(Integer, default=0)
    trained_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    indicator_key: Mapped[str] = mapped_column(String(128), index=True)
    country_code: Mapped[str] = mapped_column(String(16), index=True)
    period: Mapped[str] = mapped_column(String(32))
    predicted_value: Mapped[float] = mapped_column(Float)
    lower_bound: Mapped[float | None] = mapped_column(Float, nullable=True)
    upper_bound: Mapped[float | None] = mapped_column(Float, nullable=True)
    model_name: Mapped[str] = mapped_column(String(128))
    provenance: Mapped[str] = mapped_column(String(32), default="model")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor: Mapped[str] = mapped_column(String(255))
    action: Mapped[str] = mapped_column(String(255))
    detail: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    token: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user: Mapped[User] = relationship()
