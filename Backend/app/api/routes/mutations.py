
from fastapi import APIRouter, HTTPException
from app.services.mutation_service import predict_mutation_escape
router = APIRouter(
    prefix="/api/mutations",
    tags=["Mutation Prediction"]
)


@router.post("/predict")
def predict_mutation_endpoint(request: dict):
    try:
        required_fields = [
            "site",
            "wildtype",
            "mutation",
            "condition_type",
            "condition_subtype",
            "eliciting_virus",
            "neutralizes_omicron",
        ]

        missing = [
            field for field in required_fields
            if field not in request
        ]

        if missing:
            raise HTTPException(
                status_code=422,
                detail=f"Missing fields: {', '.join(missing)}"
            )

        return predict_mutation_escape(**request)

    except HTTPException:
        raise

    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(exc)}"
        )
