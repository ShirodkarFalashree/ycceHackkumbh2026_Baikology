
import pandas as pd
import numpy as np
from pathlib import Path

path = Path(
    "backend/data/raw/viral/evescape/extracted/escape_data_20220109.csv"
)

df = pd.read_csv(
    path,
    dtype={"condition_alias": "string"},
    low_memory=False
)

print("=" * 60)
print("EVESCAPE DATASET PROFILE")
print("=" * 60)

# 1. Target distribution
print("\nMUT_ESCAPE STATISTICS")
print(df["mut_escape"].describe(percentiles=[
    0.25, 0.50, 0.75, 0.90, 0.95, 0.99
]))

print("\nZERO VS NON-ZERO")
print(df["mut_escape"].eq(0).value_counts())

print("\nUNIQUE ESCAPE VALUES:")
print(df["mut_escape"].nunique())

# 2. Experimental structure
for col in [
    "condition_type",
    "condition_subtype",
    "eliciting_virus",
    "study",
    "lab",
    "protein_chain"
]:
    print(f"\nUNIQUE VALUES: {col}")
    print(df[col].value_counts().head(20))

# 3. Mutation-level structure
print("\nUNIQUE MUTATIONS:", df["mutation"].nunique())
print("UNIQUE SITES:", df["site"].nunique())
print("UNIQUE CONDITIONS:", df["condition"].nunique())

print("\nRECORDS PER CONDITION")
print(df.groupby("condition").size().describe())

print("\nRECORDS PER STUDY")
print(df.groupby("study").size().sort_values(ascending=False))

# 4. Duplicate checks
keys = ["condition", "site", "wildtype", "mutation"]

print("\nDUPLICATE CONDITION-SITE-MUTATION ROWS:")
print(df.duplicated(keys).sum())

# 5. Site-level aggregate consistency
print("\nSITE AGGREGATE EXAMPLE:")
print(
    df.groupby("site")["mut_escape"]
    .agg(["count", "mean", "sum", "max"])
    .head(10)
)

# 6. Save a compact profiling report
output = Path("backend/data/processed")
output.mkdir(parents=True, exist_ok=True)

df.groupby("study")["mut_escape"].agg(
    ["count", "mean", "median", "std", "min", "max"]
).to_csv(output / "evescape_study_statistics.csv")

print("\nSaved study statistics.")
