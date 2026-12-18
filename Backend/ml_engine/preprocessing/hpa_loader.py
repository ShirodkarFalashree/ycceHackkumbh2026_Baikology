
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]

INPUT = ROOT / "data/processed/hpa_candidate_host_factors.csv"
OUTPUT_DIR = ROOT / "data/processed"

LEVEL_MAP = {
    "Not detected": 0,
    "Low": 1,
    "Medium": 2,
    "High": 3,
}

def main():
    if not INPUT.exists():
        raise FileNotFoundError(f"Missing input file: {INPUT}")

    df = pd.read_csv(INPUT)

    required = {
        "Gene name", "Tissue", "Cell type",
        "Level", "Reliability"
    }

    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df["expression_level"] = df["Level"].map(LEVEL_MAP)

    df = df.dropna(subset=["expression_level"]).copy()
    df["expression_level"] = df["expression_level"].astype(int)

    # Keep cell-level evidence unchanged.
    detailed_path = OUTPUT_DIR / "hpa_host_factor_cell_evidence.csv"
    df.to_csv(detailed_path, index=False)

    # Aggregate by gene and tissue.
    summary = (
        df.groupby(["Gene name", "Tissue"], as_index=False)
        .agg(
            max_expression=("expression_level", "max"),
            mean_expression=("expression_level", "mean"),
            cell_types=("Cell type", lambda x: "; ".join(sorted(set(x)))),
            evidence_records=("Cell type", "count"),
            reliability=("Reliability", lambda x: "; ".join(sorted(set(x))))
        )
    )

    summary["max_expression_label"] = summary["max_expression"].map(
        {0: "Not detected", 1: "Low", 2: "Medium", 3: "High"}
    )

    summary_path = OUTPUT_DIR / "hpa_host_factor_tissue_summary.csv"
    summary.to_csv(summary_path, index=False)

    print("HPA preprocessing completed")
    print("Detailed records:", len(df))
    print("Unique genes:", df["Gene name"].nunique())
    print("Unique tissues:", df["Tissue"].nunique())
    print("Summary rows:", len(summary))
    print("Saved:", detailed_path)
    print("Saved:", summary_path)

if __name__ == "__main__":
    main()
