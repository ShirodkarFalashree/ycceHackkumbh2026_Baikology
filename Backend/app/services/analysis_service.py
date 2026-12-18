from app.utils.fasta_parser import parse_fasta_input
from app.utils.sequence_utils import (
    validate_protein_sequence,
    clean_protein_sequence
)


def validate_sequence_input(raw_input: str) -> dict:
    records = parse_fasta_input(raw_input)

    results = []

    for record in records:
        sequence = clean_protein_sequence(record["sequence"])
        validation = validate_protein_sequence(sequence)

        results.append({
            "id": record["id"],
            "description": record["description"],
            "sequence_length": validation["length"],
            "valid": validation["valid"],
            "invalid_characters": validation["invalid_characters"],
            "message": validation["message"]
        })

    all_valid = all(record["valid"] for record in results)

    return {
        "status": "valid" if all_valid else "invalid",
        "total_records": len(results),
        "records": results
    }