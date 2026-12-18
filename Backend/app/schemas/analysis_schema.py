from pydantic import BaseModel, Field


class SequenceAnalysisRequest(BaseModel):
    sequence: str = Field(
        ...,
        min_length=1,
        description="Raw protein sequence or FASTA input"
    )


class SequenceRecordResult(BaseModel):
    id: str
    description: str
    sequence_length: int
    valid: bool
    invalid_characters: list[str]
    message: str


class SequenceValidationResponse(BaseModel):
    status: str
    total_records: int
    records: list[SequenceRecordResult]