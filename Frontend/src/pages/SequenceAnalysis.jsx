import { useMemo, useRef, useState } from "react";
import {
  Upload,
  Trash2,
  Play,
  CheckCircle2,
  AlertCircle,
  Dna,
  SlidersHorizontal,
  FileText,
} from "lucide-react";

const VALID_AMINO_ACIDS = new Set("ACDEFGHIKLMNPQRSTVWY".split(""));

const FASTA_PLACEHOLDER = `>sp|P0DTC2|SPIKE_SARS2 Spike glycoprotein (example)
MFVFLVLLPLVSSQCVNLTTRTQLPPAYTNSFTRGVYYPDKVFRSSVLHSTQDLFLPFFSNVTWFHAIHVSGTNGTKRFDNPVLPFNDGVYFASTEKSNIIRGWIFGTTLDSKTQSLLIVNNATNVVIKVCEFQFCNDPFLGVYYHKNNKSWMESEFRVYSSANNCTFEYVSQPFLMDLEGKQGNFKNLREFVFKNIDGYFKIYSKHTPINLVRDLPQGFSALEPLVDLPIGINITRFQTLLALHRSYLTPGDSSSGWTAGAAAYYVGYLQPRTFLLKYNENGTITDAVDCALDPLSETKCTLKSFTVEKGIYQTSNFRVQPTESIVRFPNITNLCPFGEVFNATRFASVYAWNRKRISNCVADYSVLYNSASFSTFKCYGVSPTKLNDLCFTNVYADSFVIRGDEVRQIAPGQTGKIADYNYKLPDDFTGCVIAWNSNNLDSKVGGNYNYLYRLFRKSNLKPFERDISTEIYQAGSTPCNGVEGFNCYFPLQSYGFQPTNGVGYQPYRVVVLSFELLHAPATVCGPKKSTNLVKNKCVNF`;

const PATHOGEN_TYPES = [
  "Coronavirus (e.g. SARS-CoV-2)",
  "Influenza Virus",
  "Respiratory Syncytial Virus (RSV)",
  "Flavivirus",
  "Other Viral Pathogen",
];

function analyzeSequenceInput(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isEmpty: true,
      format: "—",
      sequenceLength: 0,
      aminoAcidCount: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage: "",
    };
  }

  const lines = rawInput.split(/\r?\n/);
  const headerLines = lines.filter((line) => line.trim().startsWith(">"));
  const hasFastaHeader = headerLines.length > 0;
  const format = hasFastaHeader
    ? headerLines.length > 1
      ? "Multi-FASTA (Unsupported)"
      : "FASTA"
    : "Raw Sequence";

  if (headerLines.length > 1) {
    return {
      isEmpty: false,
      format,
      sequenceLength: 0,
      aminoAcidCount: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage: `Multiple FASTA records detected (${headerLines.length}). Please submit a single protein sequence per analysis.`,
    };
  }

  // Exclude FASTA header lines starting with '>' and strip whitespace/line breaks
  const sequenceBody = lines
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/\s+/g, "")
    .toUpperCase();

  const sequenceLength = sequenceBody.length;
  let aminoAcidCount = 0;
  const invalidSet = new Set();
  let invalidCount = 0;

  for (const ch of sequenceBody) {
    if (VALID_AMINO_ACIDS.has(ch)) {
      aminoAcidCount += 1;
    } else {
      invalidSet.add(ch);
      invalidCount += 1;
    }
  }

  const invalidCharacters = Array.from(invalidSet);

  if (sequenceLength === 0) {
    return {
      isEmpty: false,
      format,
      sequenceLength: 0,
      aminoAcidCount: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage:
        "FASTA header detected, but no amino acid residues were found below the header.",
    };
  }

  if (invalidCharacters.length > 0) {
    return {
      isEmpty: false,
      format,
      sequenceLength,
      aminoAcidCount,
      invalidCharacters,
      invalidCount,
      isValid: false,
      validationMessage: `Invalid character(s) detected: ${invalidCharacters.join(
        ", "
      )}. Only standard 20 amino acids (ACDEFGHIKLMNPQRSTVWY) are allowed.`,
    };
  }

  return {
    isEmpty: false,
    format,
    sequenceLength,
    aminoAcidCount,
    invalidCharacters: [],
    invalidCount: 0,
    isValid: true,
    validationMessage:
      "Valid amino acid sequence. Ready to submit for analysis.",
  };
}

function SequenceAnalysis() {
  const [sequenceInput, setSequenceInput] = useState("");
  const [analysisName, setAnalysisName] = useState("");
  const [pathogenType, setPathogenType] = useState(PATHOGEN_TYPES[0]);
  const [analysisMode, setAnalysisMode] = useState("mutation-screening");
  const [isReadyConfirmed, setIsReadyConfirmed] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef(null);

  const stats = useMemo(
    () => analyzeSequenceInput(sequenceInput),
    [sequenceInput]
  );

  const handleInputChange = (e) => {
    setSequenceInput(e.target.value);
    setFileError("");
    if (isReadyConfirmed) {
      setIsReadyConfirmed(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      setSequenceInput(content);
      setUploadedFileName(file.name);
      setFileError("");
      setIsReadyConfirmed(false);
    } catch {
      setFileError("Unable to read the selected file. Please check the file and try again.");
    } finally {
      e.target.value = "";
    }
  };

  const handleClear = () => {
    setSequenceInput("");
    setUploadedFileName("");
    setFileError("");
    setIsReadyConfirmed(false);
  };

  const handleAnalyze = () => {
    if (!stats.isValid) return;
    setIsReadyConfirmed(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
          Sequence Analysis
        </h2>
        <p className="mt-1 text-sm text-[#718096]">
          Submit a protein sequence to begin pathogen intelligence analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Sequence Input Card */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <Dna className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Sequence Input
                </h3>
                <p className="text-xs text-[#718096]">
                  Paste a FASTA-formatted or raw protein sequence (20 standard amino acids).
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".fasta,.fa,.faa,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload FASTA file"
            />
            <button
              type="button"
              onClick={handleUploadClick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A] transition-colors hover:bg-[#F5F7F8]"
            >
              <Upload className="h-3.5 w-3.5 text-[#718096]" aria-hidden="true" />
              <span>Upload FASTA</span>
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="fasta-sequence-input"
                className="block text-xs font-medium text-[#172B3A]"
              >
                FASTA / Amino Acid Sequence
              </label>
              {uploadedFileName && (
                <span className="truncate text-xs text-[#718096]">
                  Loaded: <span className="font-medium text-[#172B3A]">{uploadedFileName}</span>
                </span>
              )}
            </div>
            <textarea
              id="fasta-sequence-input"
              rows={11}
              value={sequenceInput}
              onChange={handleInputChange}
              placeholder={FASTA_PLACEHOLDER}
              spellCheck={false}
              className="w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/50 p-3.5 font-mono text-xs leading-relaxed text-[#172B3A] placeholder:text-[#718096]/60 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          {/* File Read Error */}
          {fileError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{fileError}</span>
            </div>
          )}

          {/* Validation Feedback */}
          {!stats.isEmpty && (
            <div
              role="status"
              className={`mt-3 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
                stats.isValid
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {stats.isValid ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
              )}
              <span>{stats.validationMessage}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF0] pt-4">
            <button
              type="button"
              onClick={handleClear}
              disabled={stats.isEmpty}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs font-medium text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!stats.isValid}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 disabled:cursor-not-allowed disabled:bg-[#2563EB]/40"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analyze Sequence</span>
            </button>
          </div>

          {/* Ready Confirmation Banner */}
          {isReadyConfirmed && stats.isValid && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/8 px-4 py-3 text-sm font-medium text-[#172B3A]"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
              <span>Sequence is ready for analysis.</span>
            </div>
          )}
        </section>

        {/* Right Column: Sequence Information & Analysis Configuration */}
        <div className="space-y-6 lg:col-span-5">
          {/* Sequence Information */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-[#E5EAF0] pb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Sequence Information
                </h3>
                <p className="text-xs text-[#718096]">
                  Live metrics derived from your current input.
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 p-3">
                <dt className="text-xs text-[#718096]">Sequence Length</dt>
                <dd className="mt-1 font-mono text-lg font-semibold text-[#172B3A]">
                  {stats.sequenceLength}
                </dd>
              </div>

              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 p-3">
                <dt className="text-xs text-[#718096]">Amino Acid Count</dt>
                <dd className="mt-1 font-mono text-lg font-semibold text-[#172B3A]">
                  {stats.aminoAcidCount}
                </dd>
              </div>

              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 p-3">
                <dt className="text-xs text-[#718096]">Invalid Characters</dt>
                <dd
                  className={`mt-1 font-mono text-lg font-semibold ${
                    stats.invalidCount > 0 ? "text-red-600" : "text-[#172B3A]"
                  }`}
                >
                  {stats.invalidCount}
                  {stats.invalidCharacters.length > 0 && (
                    <span className="ml-1.5 text-xs font-normal text-red-600">
                      ({stats.invalidCharacters.join(", ")})
                    </span>
                  )}
                </dd>
              </div>

              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 p-3">
                <dt className="text-xs text-[#718096]">Sequence Format</dt>
                <dd className="mt-1 text-sm font-semibold text-[#172B3A]">
                  {stats.format}
                </dd>
              </div>
            </dl>
          </section>

          {/* Analysis Configuration */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-[#E5EAF0] pb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Analysis Configuration
                </h3>
                <p className="text-xs text-[#718096]">
                  Optional metadata and screening parameters.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {/* Analysis Name */}
              <div>
                <label
                  htmlFor="analysis-name"
                  className="mb-1.5 block text-xs font-medium text-[#172B3A]"
                >
                  Analysis Name{" "}
                  <span className="font-normal text-[#718096]">(optional)</span>
                </label>
                <input
                  id="analysis-name"
                  type="text"
                  value={analysisName}
                  onChange={(e) => setAnalysisName(e.target.value)}
                  placeholder="e.g., Spike RBD Variant Screen"
                  className="w-full rounded-lg border border-[#E5EAF0] bg-white px-3 py-2 text-sm text-[#172B3A] placeholder:text-[#718096]/60 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              {/* Pathogen Type */}
              <div>
                <label
                  htmlFor="pathogen-type"
                  className="mb-1.5 block text-xs font-medium text-[#172B3A]"
                >
                  Pathogen Type
                </label>
                <select
                  id="pathogen-type"
                  value={pathogenType}
                  onChange={(e) => setPathogenType(e.target.value)}
                  className="w-full rounded-lg border border-[#E5EAF0] bg-white px-3 py-2 text-sm text-[#172B3A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {PATHOGEN_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Analysis Mode */}
              <div>
                <span className="mb-1.5 block text-xs font-medium text-[#172B3A]">
                  Analysis Mode
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAnalysisMode("mutation-screening")}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      analysisMode === "mutation-screening"
                        ? "border-[#2563EB] bg-[#2563EB]/6"
                        : "border-[#E5EAF0] bg-white hover:bg-[#F5F7F8]"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#172B3A]">
                      Mutation Screening
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#718096]">
                      Rapid variant &amp; risk triage
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnalysisMode("full-analysis")}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      analysisMode === "full-analysis"
                        ? "border-[#2563EB] bg-[#2563EB]/6"
                        : "border-[#E5EAF0] bg-white hover:bg-[#F5F7F8]"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#172B3A]">
                      Full Analysis
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#718096]">
                      Tropism, simulation &amp; targets
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default SequenceAnalysis;
