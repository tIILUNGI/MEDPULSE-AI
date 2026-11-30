from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    email: EmailStr
    full_name: str
    role: str


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=16, max_length=512)
    new_password: str = Field(min_length=8, max_length=128)


class DataQuality(BaseModel):
    provenance: str = "unknown"  # real/demo/simulated/unknown
    source: str | None = None
    note: str | None = None


class CountryOut(BaseModel):
    code: str
    name: str
    region: str | None = None


class IndicatorOut(BaseModel):
    key: str
    name: str
    description: str | None = None
    unit: str | None = None
    category: str | None = None


class ObservationOut(BaseModel):
    country_code: str
    country_name: str
    indicator_key: str
    indicator_name: str
    period: str
    year: int
    value: float
    unit: str | None = None
    data_quality: str
    provenance: str
    source: str | None = None


class OverviewOut(BaseModel):
    total_countries: int
    total_indicators: int
    total_observations: int
    last_updated: datetime | None = None
    data_status: str
    warnings: list[str] = Field(default_factory=list)
    last_observation_year: int | None = None
    sources: list[dict] = Field(default_factory=list)
    top_pressure_countries: list[dict] = Field(default_factory=list)
    coverage: list[dict] = Field(default_factory=list)


class PredictionRequest(BaseModel):
    country_code: str
    indicator_key: str
    horizon: int = Field(default=3, ge=1, le=10)


class PredictionPoint(BaseModel):
    period: str
    predicted_value: float
    lower_bound: float | None = None
    upper_bound: float | None = None


class PredictionOut(BaseModel):
    country_code: str
    indicator_key: str
    model_name: str
    provenance: str
    generated_at: datetime
    evaluation: dict | None = None
    predictions: list[PredictionPoint]
    warnings: list[str] = Field(default_factory=list)


class AssistantQuery(BaseModel):
    question: str = Field(min_length=3, max_length=1000)
    language: Literal["en", "pt"] = "en"


class AssistantResponse(BaseModel):
    answer: str
    indicators_used: list[str] = Field(default_factory=list)
    data_points: list[dict] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    provenance: str = "real"
