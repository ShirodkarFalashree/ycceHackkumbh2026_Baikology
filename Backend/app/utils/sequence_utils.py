STANDARD_AMINO_ACIDS = set("ACDEFGHIKLMNPQRSTVWY")


def validate_protein_sequence(sequence: str) -> dict:
    if not sequence:
        return {
            "valid": False,
            "length": 0,
            "invalid_characters": [],
            "message": "Sequence is empty."
        }

    normalized = "".join(sequence.split()).upper()

    invalid = sorted(set(normalized) - STANDARD_AMINO_ACIDS)

    return {
        "valid": len(invalid) == 0,
        "length": len(normalized),
        "invalid_characters": invalid,
        "message": (
            "Valid protein sequence."
            if not invalid
            else f"Unsupported characters found: {', '.join(invalid)}"
        )
    }


def clean_protein_sequence(sequence: str) -> str:
    return "".join(sequence.split()).upper()