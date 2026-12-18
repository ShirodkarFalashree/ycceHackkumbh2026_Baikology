
from ml_engine.prediction.predict_evescape import predict_evescape


def predict_mutation_escape(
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
) -> dict:

    if site <= 0:
        raise ValueError("Protein site must be positive.")

    amino_acids = set("ACDEFGHIKLMNPQRSTVWY")

    wildtype = wildtype.upper()
    mutation = mutation.upper()

    if len(wildtype) != 1 or len(mutation) != 1:
        raise ValueError("Wildtype and mutation must be single amino-acid codes.")

    if wildtype not in amino_acids or mutation not in amino_acids:
        raise ValueError("Invalid amino-acid code.")

    if wildtype == mutation:
        raise ValueError("Wildtype and mutation must be different.")

    return predict_evescape(
        site=site,
        wildtype=wildtype,
        mutation=mutation,
        condition_type=condition_type,
        condition_subtype=condition_subtype,
        eliciting_virus=eliciting_virus,
        neutralizes_omicron=neutralizes_omicron,
        condition_year=condition_year,
        study=study,
        lab=lab,
    )
