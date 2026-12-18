
import json
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from scipy.stats import spearmanr
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = (
    ROOT / "data/raw/viral/evescape/extracted/"
    "escape_data_20220109.csv"
)

MODEL_DIR = ROOT / "models/checkpoints"
REPORT_DIR = ROOT / "reports"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)

print("Loading EVEscape dataset...")

df = pd.read_csv(
    DATA_PATH,
    dtype={"condition_alias": "string"},
    low_memory=False
)

# Construct substitution identity.
df["substitution"] = (
    df["wildtype"].astype(str)
    + df["site"].astype(str)
    + df["mutation"].astype(str)
)

# Only use features available before predicting escape.
numeric_features = ["site", "condition_year"]

categorical_features = [
    "wildtype",
    "mutation",
    "condition_type",
    "condition_subtype",
    "eliciting_virus",
    "neutralizes_Omicron",
    "study",
    "lab"
]

features = numeric_features + categorical_features

df = df.dropna(subset=features + ["mut_escape", "substitution"])

X = df[features].copy()
y = df["mut_escape"].astype(float)
groups = df["site"]

print("Total usable rows:", len(df))
print("Unique substitutions:", groups.nunique())

# Hold out entire substitutions, not individual rows.
splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.20,
    random_state=42
)

train_idx, test_idx = next(
    splitter.split(X, y, groups=groups)
)

X_train = X.iloc[train_idx]
X_test = X.iloc[test_idx]

y_train = y.iloc[train_idx]
y_test = y.iloc[test_idx]

print("Training rows:", len(X_train))
print("Testing rows:", len(X_test))
print("Training substitutions:", groups.iloc[train_idx].nunique())
print("Testing substitutions:", groups.iloc[test_idx].nunique())

# Cap training rows for faster CPU training.
# The test set remains untouched.
MAX_TRAIN_ROWS = 250_000

if len(X_train) > MAX_TRAIN_ROWS:
    rng = np.random.default_rng(42)

    selected = rng.choice(
        len(X_train),
        size=MAX_TRAIN_ROWS,
        replace=False
    )

    X_train = X_train.iloc[selected]
    y_train = y_train.iloc[selected]

print("Rows used for model fitting:", len(X_train))

# One-hot encode categorical features.
preprocessor = ColumnTransformer(
    transformers=[
        ("numeric", "passthrough", numeric_features),
        (
            "categorical",
            OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=False
            ),
            categorical_features
        )
    ],
    remainder="drop"
)

model = Pipeline([
    ("preprocessor", preprocessor),
    (
        "regressor",
        HistGradientBoostingRegressor(
            max_iter=100,
            learning_rate=0.08,
            max_leaf_nodes=31,
            l2_regularization=1.0,
            early_stopping=True,
            random_state=42
        )
    )
])

# Log transform reduces the influence of extreme escape values.
y_train_log = np.log1p(y_train)

print("\nTraining HistGradientBoostingRegressor...")
start = time.time()

model.fit(X_train, y_train_log)

print("Training time:", round(time.time() - start, 2), "seconds")

# Evaluate on untouched held-out substitutions.
print("\nEvaluating...")

pred_log = model.predict(X_test)
pred = np.maximum(np.expm1(pred_log), 0)

# Baselines
zero_pred = np.zeros(len(y_test))
median_pred = np.full(len(y_test), y_train.median())

def evaluate(name, actual, predicted):
    return {
        "model": name,
        "MAE": float(mean_absolute_error(actual, predicted)),
        "RMSE": float(np.sqrt(mean_squared_error(actual, predicted))),
        "R2": float(r2_score(actual, predicted)),
        "Spearman": float(
            spearmanr(actual, predicted).statistic
        )
    }

results = [
    evaluate("Always predict zero", y_test, zero_pred),
    evaluate("Training median", y_test, median_pred),
    evaluate("HistGradientBoosting", y_test, pred)
]

print("\nRESULTS")
for result in results:
    print("\n", result)

# Save trained model.
model_path = MODEL_DIR / "evescape_site_holdout.joblib"
joblib.dump(model, model_path)

# Save reproducibility and evaluation report.
report = {
    "dataset": "EVEscape escape_data_20220109.csv",
    "target": "mut_escape",
    "target_transform": "log1p",
    "split": "GroupShuffleSplit by protein site",
    "random_state": 42,
    "training_rows_used": len(X_train),
    "test_rows": len(X_test),
    "features": features,
    "results": results,
    "warning": (
        "Held-out substitutions at sites that may occur in training. "
        "Not evidence of generalisation to unseen sites or other pathogens."
    )
}

report_path = REPORT_DIR / "evescape_site_holdout_report.json"

with open(report_path, "w") as f:
    json.dump(report, f, indent=4)

print("\nMODEL SAVED:", model_path)
print("REPORT SAVED:", report_path)
print("\nTRAINING PIPELINE COMPLETED.")
