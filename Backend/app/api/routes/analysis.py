from fastapi import APIRouter, HTTPException
from app.schemas.analysis_schema import (
    SequenceAnalysisRequest,
    SequenceValidationResponse
)
from app.services.analysis_service import validate_sequence_input

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])


@router.post(
    "/validate",
    response_model=SequenceValidationResponse
)
def validate_sequence(request: SequenceAnalysisRequest):
    try:
        return validate_sequence_input(request.sequence)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))