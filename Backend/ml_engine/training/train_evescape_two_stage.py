
import json
import time
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from scipy.stats import spearmanr

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import (
    HistGradientBoostingClassifier,
    HistGradientBoostingRegressor,
)
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score,
    roc_auc_score,
    average_precision_score,
    precision_score,
    recall_score,
    f1_score,
)

warnings.filterwarnings("ignore", category=RuntimeWarning)

ROOT = Path(__file__).resolve().parents[3]

DATA_PATH = (
    ROOT / "backend/data/raw/viral/evescape/"
    "extracted/escape_data_20220109.csv"
)

MODEL_DIR = ROOT / "backend/models/checkpoints"
REPORT_DIR = ROOT / "backend/reports"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)

NUMERIC_FEATURES = ["site", "condition_year"]

CATEGORICAL_FEATURES = [
    "wildtype",
    "mutation",
    "condition_type",
    "condition_subtype",
    "eliciting_virus",
    "neutralizes_Omicron",
    "study",
    "lab",
]

FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

RANDOM_STATE = 42
MAX_TRAIN_ROWS = 250_000


def safe_spearman(actual, predicted):
    result = spearmanr(actual, predicted).statistic
    return float(result) if np.isfinite(result) else None


def regression_metrics(actual, predicted):
    return {
        "MAE": float(mean_absolute_error(actual, predicted)),
        "RMSE": float(np.sqrt(mean_squared_error(actual, predicted))),
        "R2": float(r2_score(actual, predicted)),
        "Spearman": safe_spearman(actual, predicted),
    }


print("Loading EVEscape dataset...")

df = pd.read_csv(
    DATA_PATH,
    dtype={"condition_alias": "string"},
    low_memory=False,
)

df["mut_escape"] = pd.to_numeric(
    df["mut_escape"], errors="coerce"
)

df = df.dropna(
    subset=FEATURES + ["mut_escape", "site"]
).copy()

df = df[df["mut_escape"] >= 0].copy()

print("Usable rows:", len(df))
print("Unique sites:", df["site"].nunique())

# Target: whether the experimental measurement is non-zero.
df["escape_detected"] = (
    df["mut_escape"] > 0
).astype(int)

# Split by complete protein sites.
splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.20,
    random_state=RANDOM_STATE,
)

train_idx, test_idx = next(
    splitter.split(
        df,
        groups=df["site"],
    )
)

train = df.iloc[train_idx].copy()
test = df.iloc[test_idx].copy()

print("Training rows:", len(train))
print("Testing rows:", len(test))
print("Training sites:", train["site"].nunique())
print("Testing sites:", test["site"].nunique())

# Limit training rows to control memory and training time.
if len(train) > MAX_TRAIN_ROWS:
    train = train.sample(
        n=MAX_TRAIN_ROWS,
        random_state=RANDOM_STATE,
    )

print("Rows used for fitting:", len(train))
print(
    "Positive training rows:",
    int(train["escape_detected"].sum()),
)

# Fit feature transformation only on training data.
preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=False,
            ),
            CATEGORICAL_FEATURES,
        ),
        (
            "numeric",
            "passthrough",
            NUMERIC_FEATURES,
        ),
    ],
)

print("\nTransforming features...")

X_train = preprocessor.fit_transform(train[FEATURES])
X_test = preprocessor.transform(test[FEATURES])

y_train = train["mut_escape"].to_numpy()
y_test = test["mut_escape"].to_numpy()

binary_train = train["escape_detected"].to_numpy()
binary_test = test["escape_detected"].to_numpy()

start = time.time()

# STAGE 1: Detect non-zero experimental escape measurements.
print("\nTraining Stage 1: Escape classifier...")

classifier = HistGradientBoostingClassifier(
    max_iter=100,
    learning_rate=0.08,
    max_leaf_nodes=31,
    l2_regularization=1.0,
    early_stopping=True,
    random_state=RANDOM_STATE,
)

classifier.fit(X_train, binary_train)

probability = classifier.predict_proba(X_test)[:, 1]
class_predictions = (probability >= 0.5).astype(int)

# STAGE 2: Predict magnitude using positive training observations only.
print("\nTraining Stage 2: Positive escape regressor...")

positive_mask = y_train > 0

if positive_mask.sum() < 100:
    raise ValueError(
        "Not enough positive training observations."
    )

regressor = HistGradientBoostingRegressor(
    max_iter=100,
    learning_rate=0.08,
    max_leaf_nodes=31,
    l2_regularization=1.0,
    early_stopping=True,
    random_state=RANDOM_STATE,
)

regressor.fit(
    X_train[positive_mask],
    np.log1p(y_train[positive_mask]),
)

positive_magnitude = np.expm1(
    regressor.predict(X_test)
)

positive_magnitude = np.maximum(
    positive_magnitude, 0
)

# Expected-value prediction:
# probability of non-zero measurement × predicted positive magnitude.
combined_predictions = (
    probability * positive_magnitude
)

training_time = time.time() - start

print("\nEvaluating...")

# Regression comparison.
zero_predictions = np.zeros_like(y_test)

combined_results = regression_metrics(
    y_test,
    combined_predictions,
)

zero_results = regression_metrics(
    y_test,
    zero_predictions,
)

# Evaluate positive magnitude only on positive test observations.
positive_test_mask = y_test > 0

if positive_test_mask.sum() > 0:
    magnitude_results = regression_metrics(
        y_test[positive_test_mask],
        positive_magnitude[positive_test_mask],
    )
else:
    magnitude_results = None

# Classification evaluation.
classification_results = {
    "positive_test_prevalence": float(binary_test.mean()),
    "precision_at_0.5": float(
        precision_score(
            binary_test,
            class_predictions,
            zero_division=0,
        )
    ),
    "recall_at_0.5": float(
        recall_score(
            binary_test,
            class_predictions,
            zero_division=0,
        )
    ),
    "f1_at_0.5": float(
        f1_score(
            binary_test,
            class_predictions,
            zero_division=0,
        )
    ),
    "roc_auc": (
        float(roc_auc_score(binary_test, probability))
        if len(np.unique(binary_test)) == 2
        else None
    ),
    "average_precision": (
        float(average_precision_score(binary_test, probability))
        if len(np.unique(binary_test)) == 2
        else None
    ),
}

report = {
    "dataset": "EVEscape escape_dms_data_20220109",
    "split": "GroupShuffleSplit by protein site",
    "random_state": RANDOM_STATE,
    "training_rows": int(len(train)),
    "testing_rows": int(len(test)),
    "training_sites": int(train["site"].nunique()),
    "testing_sites": int(test["site"].nunique()),
    "training_positive_rows": int(binary_train.sum()),
    "testing_positive_rows": int(binary_test.sum()),
    "training_time_seconds": round(training_time, 2),
    "classification": classification_results,
    "positive_magnitude_regression": magnitude_results,
    "combined_regression": combined_results,
    "zero_baseline": zero_results,
    "interpretation": (
        "Predicts non-zero experimental assay measurements "
        "and their magnitude. Not a clinical immune escape predictor."
    ),
}

model_bundle = {
    "preprocessor": preprocessor,
    "classifier": classifier,
    "regressor": regressor,
    "features": FEATURES,
    "target": "mut_escape",
    "split": "site_group_holdout",
    "random_state": RANDOM_STATE,
}

model_path = MODEL_DIR / "evescape_two_stage.joblib"
report_path = REPORT_DIR / "evescape_two_stage_report.json"

joblib.dump(model_bundle, model_path)

with open(report_path, "w", encoding="utf-8") as file:
    json.dump(report, file, indent=4)

print("\n========== TWO-STAGE RESULTS ==========")

print("\nStage 1: Classification")
print(json.dumps(classification_results, indent=4))

print("\nStage 2: Positive magnitude regression")
print(json.dumps(magnitude_results, indent=4))

print("\nCombined regression:")
print(json.dumps(combined_results, indent=4))

print("\nZero baseline:")
print(json.dumps(zero_results, indent=4))

print("\nTraining time:", round(training_time, 2), "seconds")
print("MODEL SAVED:", model_path)
print("REPORT SAVED:", report_path)
print("\nTWO-STAGE TRAINING COMPLETED.")
