from io import StringIO
from Bio import SeqIO


def parse_fasta_input(raw_input: str) -> list[dict]:
    if not raw_input or not raw_input.strip():
        raise ValueError("Sequence input cannot be empty.")

    content = raw_input.strip()

    # Support raw protein sequence as well as FASTA.
    if not content.startswith(">"):
        return [{
            "id": "query_sequence",
            "description": "Raw protein sequence",
            "sequence": "".join(content.split()).upper()
        }]

    try:
        records = list(SeqIO.parse(StringIO(content), "fasta"))
    except Exception as exc:
        raise ValueError(f"Unable to parse FASTA: {exc}") from exc

    if not records:
        raise ValueError("No valid FASTA records found.")

    parsed_records = []

    for record in records:
        sequence = "".join(str(record.seq).split()).upper()

        parsed_records.append({
            "id": record.id,
            "description": record.description,
            "sequence": sequence
        })

    return parsed_records