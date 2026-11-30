from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.ml.predict import train_and_predict
from app.schemas.common import AssistantQuery, AssistantResponse, OverviewOut, PredictionOut, PredictionRequest
from app.services import analytics
from app.services.assistant import answer_question

router = APIRouter(tags=["core"])


@router.get("/health")
def health():
    return {"status": "ok", "service": "medpulse-ai", "timestamp": datetime.now(timezone.utc).isoformat()}


@router.get("/overview", response_model=OverviewOut)
def overview(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.get_overview(db)


@router.get("/countries")
def countries(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return [{"code": c.code, "name": c.name, "region": c.region} for c in analytics.list_countries(db)]


@router.get("/indicators")
def indicators(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return [{"key": i.key, "name": i.name, "description": i.description, "unit": i.unit, "category": i.category} for i in analytics.list_indicators(db)]


@router.get("/observations")
def observations(indicator_key: str | None = None, country_code: str | None = None, year_from: int | None = None, year_to: int | None = None, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.list_observations(db, indicator_key=indicator_key, country_code=country_code, year_from=year_from, year_to=year_to)


@router.get("/analytics/comparison")
def comparison(indicator_key: str, year: int | None = None, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.comparison(db, indicator_key=indicator_key, year=year)


@router.get("/analytics/efficiency")
def efficiency(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.efficiency_analysis(db)


@router.post("/predictions", response_model=PredictionOut)
def predict(payload: PredictionRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    result = train_and_predict(db, payload.country_code, payload.indicator_key, payload.horizon)
    if result.get("status") != "ok":
        raise HTTPException(status_code=400, detail=result)
    return result


@router.get("/data-quality")
def data_quality(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.data_quality_report(db)


@router.post("/assistant/query", response_model=AssistantResponse)
def assistant(payload: AssistantQuery, db: Session = Depends(get_db), _=Depends(get_current_user)):
    return answer_question(db, payload.question, payload.language)


@router.get("/reports")
def reports(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.reports_summary(db)
