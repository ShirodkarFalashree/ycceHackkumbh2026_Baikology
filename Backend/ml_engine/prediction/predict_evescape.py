
from pathlib import Path

import joblib
import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    ROOT / "backend/models/checkpoints/evescape_two_stage.joblib"
)

_model_bundle = None


def load_model():
    """Load the trained model once and reuse it."""

    global _model_bundle

    if _model_bundle is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Trained model not found: {MODEL_PATH}"
            )

        _model_bundle = joblib.load(MODEL_PATH)

    return _model_bundle


def predict_evescape(
    site: int,
    wildtype: str,
    mutation: str,
    condition_type: str,
    condition_subtype: str,
    eliciting_virus: str,
    neutralizes_omicron: bool,
    condition_year: int = 2021,
    study: str = "2021_Cao_Omicron",
    lab: str = "Xie_XS",
):
    """
    Predict EVEscape experimental escape measurement.

    This predicts an assay-derived escape measurement,
    not clinical immune escape or transmission risk.
    """

    bundle = load_model()

    preprocessor = bundle["preprocessor"]
    classifier = bundle["classifier"]
    regressor = bundle["regressor"]
    features = bundle["features"]

    input_data = pd.DataFrame([{
        "site": site,
        "wildtype": wildtype,
        "mutation": mutation,
        "condition_type": condition_type,
        "condition_subtype": condition_subtype,
        "eliciting_virus": eliciting_virus,
        "neutralizes_Omicron": neutralizes_omicron,
        "condition_year": condition_year,
        "study": study,
        "lab": lab,
    }])

    # Ensure exactly the feature columns used during training.
    input_data = input_data[features]

    X = preprocessor.transform(input_data)

    # Stage 1: probability of non-zero assay measurement.
    probability = float(
        classifier.predict_proba(X)[0, 1]
    )

    # Stage 2: predicted magnitude conditional on a positive measurement.
    positive_magnitude = float(
        np.expm1(regressor.predict(X)[0])
    )

    positive_magnitude = max(positive_magnitude, 0.0)

    # Expected-value prediction.
    expected_escape = probability * positive_magnitude

    return {
        "model": "EVEscape Two-Stage Model",
        "site": int(site),
        "mutation": f"{wildtype}{site}{mutation}",
        "escape_probability": round(probability, 6),
        "predicted_positive_magnitude": round(
            positive_magnitude, 6
        ),
        "predicted_escape_score": round(
            expected_escape, 6
        ),
        "prediction_type": "Experimental assay measurement estimate",
        "warning": (
            "Research estimate only. Not a clinical immune escape "
            "or infection-risk prediction."
        ),
    }


if __name__ == "__main__":

    result = predict_evescape(
        site=484,
        wildtype="E",
        mutation="K",
        condition_type="antibody",
        condition_subtype="class 1",
        eliciting_virus="SARS-CoV-2",
        neutralizes_omicron=True,
    )

    print("\n========== EVEscape Prediction ==========")

    for key, value in result.items():
        print(f"{key}: {value}")
