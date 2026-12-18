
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
  Activity,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  FileCheck2,
  Microscope,
  GitBranch, // add this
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
  const format =
    headerLines.length > 0
      ? headerLines.length > 1
        ? "Multi-FASTA"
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
      validationMessage: `Multiple FASTA records detected (${headerLines.length}). Please submit one protein sequence per analysis.`,
    };
  }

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
      validationMessage: `Invalid character(s) detected: ${invalidCharacters.join(", ")}. Only standard 20 amino acids (ACDEFGHIKLMNPQRSTVWY) are allowed.`,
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
      "Valid amino acid sequence. Ready for the next analysis step.",
  };
}

const panelStyle = {
  background: "var(--bg-surface)",
  borderColor: "var(--border-primary)",
  boxShadow: "var(--shadow-soft)",
};

const fieldStyle = {
  background: "var(--bg-elevated)",
  borderColor: "var(--border-primary)",
  color: "var(--text-primary)",
};

function SectionIcon({ icon: Icon }) {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
      style={{
        background: "var(--bg-elevated)",
        borderColor: "var(--border-subtle)",
        color: "var(--accent-primary)",
      }}
    >
      <Icon size={18} />
    </div>
  );
}

function SectionHeader({ icon, title, description, trailing }) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="flex items-center gap-3">
        <SectionIcon icon={icon} />
        <div>
          <h3
            className="text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {title}
          </h3>
          <p
            className="mt-0.5 text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            {description}
          </p>
        </div>
      </div>
      {trailing}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, accent, detail }) {
  return (
    <div
      className="rounded-xl border p-3.5"
      style={{
        background: "var(--bg-elevated)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
        <Icon size={15} style={{ color: accent }} />
      </div>
      <div
        className="mt-2 text-xl font-semibold tracking-tight"
        style={{ color: "var(--text-primary)" }}
      >
        {value}
      </div>
      <p className="mt-0.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
        {detail}
      </p>
    </div>
  );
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
    setUploadedFileName("");
    setIsReadyConfirmed(false);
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
      setFileError(
        "Unable to read the selected file. Please check the file and try again."
      );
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

  const inputBorder = stats.isEmpty
    ? "var(--border-primary)"
    : stats.isValid
      ? "var(--status-success, #16A34A)"
      : "var(--status-danger, #DC2626)";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-2xl border p-5 sm:p-7"
        style={{
          background:
            "linear-gradient(120deg, var(--bg-surface), var(--bg-elevated))",
          borderColor: "var(--border-primary)",
          boxShadow: "var(--shadow-soft)",
        }}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full blur-3xl opacity-20"
          style={{ background: "var(--accent-primary)" }}
        />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest"
              style={{
                color: "var(--accent-primary)",
                borderColor: "var(--border-primary)",
                background: "var(--bg-elevated)",
              }}
            >
              <Dna size={13} />
              Molecular intelligence
            </div>

            <h2
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              Sequence Analysis
            </h2>
            <p
              className="mt-2 max-w-xl text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Start with a protein sequence. Validate its structure, configure
              your screening parameters, and prepare it for downstream analysis.
            </p>
          </div>

          <div
            className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-2xl border sm:flex"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-primary)",
              color: "var(--accent-primary)",
            }}
          >
            <Microscope size={42} strokeWidth={1.2} />
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--status-success, #16A34A)" }} />
            Protein alphabet validation
          </div>
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <FileCheck2 size={13} />
            FASTA supported
          </div>
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <ShieldCheck size={13} />
            Single-record screening
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Main sequence workspace */}
        <section
          className="rounded-2xl border p-5 sm:p-6 xl:col-span-7"
          style={panelStyle}
        >
          <SectionHeader
            icon={Dna}
            title="Sequence Workspace"
            description="Paste a protein sequence or upload a FASTA file."
            trailing={
              <span
                className="rounded-lg border px-2.5 py-1 text-[10px] font-medium"
                style={{
                  color: "var(--text-muted)",
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-elevated)",
                }}
              >
                20 standard amino acids
              </span>
            }
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".fasta,.fa,.faa,.txt"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload FASTA file"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="fasta-sequence-input"
              className="text-xs font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              INPUT SEQUENCE
            </label>

            <button
              type="button"
              onClick={handleUploadClick}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition hover:opacity-80"
              style={{
                ...fieldStyle,
                borderStyle: "dashed",
                color: "var(--accent-primary)",
              }}
            >
              <Upload size={14} />
              Upload FASTA
            </button>
          </div>

          {uploadedFileName && (
            <div
              className="mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              <FileText size={14} style={{ color: "var(--accent-primary)" }} />
              <span className="min-w-0 flex-1 truncate">{uploadedFileName}</span>
              <span style={{ color: "var(--status-success, #16A34A)" }}>Loaded</span>
            </div>
          )}

          <div
            className="relative mt-3 overflow-hidden rounded-xl border transition-colors"
            style={{
              background: "var(--bg-primary)",
              borderColor: inputBorder,
            }}
          >
            <div
              className="flex items-center justify-between border-b px-3.5 py-2"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span
                  className="ml-2 text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Sequence editor
                </span>
              </div>
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                {stats.sequenceLength.toLocaleString()} residues
              </span>
            </div>

            <textarea
              id="fasta-sequence-input"
              rows={15}
              value={sequenceInput}
              onChange={handleInputChange}
              placeholder={FASTA_PLACEHOLDER}
              spellCheck={false}
              autoCapitalize="characters"
              className="w-full resize-y border-0 bg-transparent p-4 font-mono text-xs leading-[1.9] outline-none placeholder:opacity-35 focus:ring-0"
              style={{
                color: "var(--text-primary)",
                minHeight: "310px",
              }}
            />

            <div
              className="flex items-center justify-between border-t px-3.5 py-2"
              style={{
                borderColor: "var(--border-subtle)",
                background: "var(--bg-elevated)",
              }}
            >
              <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                FASTA header excluded from residue count
              </span>
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                {stats.format}
              </span>
            </div>
          </div>

          {/* Validation feedback */}
          {!stats.isEmpty && (
            <div
              role="status"
              className="mt-4 flex items-start gap-3 rounded-xl border p-3.5"
              style={{
                background: stats.isValid
                  ? "color-mix(in srgb, var(--status-success, #16A34A) 9%, var(--bg-surface))"
                  : "color-mix(in srgb, var(--status-danger, #DC2626) 9%, var(--bg-surface))",
                borderColor: stats.isValid
                  ? "var(--status-success, #16A34A)"
                  : "var(--status-danger, #DC2626)",
                color: "var(--text-primary)",
              }}
            >
              {stats.isValid ? (
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0"
                  style={{ color: "var(--status-success, #16A34A)" }}
                />
              ) : (
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                  style={{ color: "var(--status-danger, #DC2626)" }}
                />
              )}
              <div>
                <p className="text-xs font-semibold">
                  {stats.isValid ? "Sequence validation passed" : "Validation issue detected"}
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {stats.validationMessage}
                </p>
              </div>
            </div>
          )}

          {fileError && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg border p-3 text-xs"
              style={{
                borderColor: "var(--status-danger, #DC2626)",
                color: "var(--text-primary)",
                background: "var(--bg-elevated)",
              }}
            >
              <AlertCircle size={15} style={{ color: "var(--status-danger, #DC2626)" }} />
              {fileError}
            </div>
          )}

          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={handleClear}
              disabled={stats.isEmpty}
              className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                ...fieldStyle,
                color: "var(--text-secondary)",
              }}
            >
              <Trash2 size={14} />
              Clear sequence
            </button>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!stats.isValid}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                background: "var(--accent-primary)",
                color: "var(--accent-contrast, #ffffff)",
              }}
            >
              <Play size={14} fill="currentColor" />
              Validate & Continue
              <ChevronRight size={14} />
            </button>
          </div>

          {isReadyConfirmed && stats.isValid && (
            <div
              role="status"
              className="mt-4 flex items-center gap-3 rounded-xl border p-3.5"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--status-success, #16A34A)",
              }}
            >
              <CheckCircle2
                size={19}
                style={{ color: "var(--status-success, #16A34A)" }}
              />
              <div>
                <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  Sequence is ready for the next step
                </p>
                <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Input validation is complete. No backend prediction has been initiated.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Right column */}
        <div className="space-y-5 xl:col-span-5">
          {/* Live sequence statistics */}
          <section className="rounded-2xl border p-5"
            style={panelStyle}
          >
            <SectionHeader
              icon={Activity}
              title="Sequence Diagnostics"
              description="Live statistics calculated from your input."
            />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <MetricCard
                label="Sequence Length"
                value={stats.sequenceLength.toLocaleString()}
                icon={Dna}
                accent="var(--accent-primary)"
                detail="Total characters"
              />
              <MetricCard
                label="Valid Residues"
                value={stats.aminoAcidCount.toLocaleString()}
                icon={CheckCircle2}
                accent="var(--status-success, #16A34A)"
                detail="Standard amino acids"
              />
              <MetricCard
                label="Invalid Characters"
                value={stats.invalidCount}
                icon={AlertCircle}
                accent={stats.invalidCount ? "var(--status-danger, #DC2626)" : "var(--text-muted)"}
                detail="Validation check"
              />
              <MetricCard
                label="Input Format"
                value={stats.format}
                icon={FileText}
                accent="var(--accent-secondary)"
                detail="Detected format"
              />
            </div>

            <div
              className="mt-4 rounded-xl border p-3.5"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  Alphabet validation
                </span>
                <span
                  className="text-xs font-semibold"
                  style={{
                    color: stats.isEmpty
                      ? "var(--text-muted)"
                      : stats.isValid
                        ? "var(--status-success, #16A34A)"
                        : "var(--status-danger, #DC2626)",
                  }}
                >
                  {stats.isEmpty ? "Awaiting input" : stats.isValid ? "Passed" : "Failed"}
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full"
                style={{ background: "var(--border-primary)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: stats.isEmpty
                      ? "0%"
                      : `${(stats.aminoAcidCount / stats.sequenceLength) * 100}%`,
                    background: stats.isValid
                      ? "var(--status-success, #16A34A)"
                      : "var(--status-danger, #DC2626)",
                  }}
                />
              </div>
              <p className="mt-2 text-[10px]" style={{ color: "var(--text-muted)" }}>
                Checks character validity only. It does not identify or verify the pathogen.
              </p>
            </div>
          </section>

          {/* Analysis configuration */}
          <section className="rounded-2xl border p-5"
            style={panelStyle}
          >
            <SectionHeader
              icon={SlidersHorizontal}
              title="Analysis Configuration"
              description="Set metadata and screening preferences."
              trailing={
                <span
                  className="rounded-md px-2 py-1 text-[10px] font-medium"
                  style={{
                    color: "var(--accent-primary)",
                    background: "var(--bg-elevated)",
                  }}
                >
                  Optional
                </span>
              }
            />

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="analysis-name"
                  className="mb-2 block text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Analysis Name
                </label>
                <input
                  id="analysis-name"
                  type="text"
                  value={analysisName}
                  onChange={(e) => setAnalysisName(e.target.value)}
                  placeholder="e.g. Spike RBD Variant Screen"
                  className="w-full rounded-lg border px-3 py-2.5 text-xs outline-none transition focus:border-[var(--accent-primary)]"
                  style={fieldStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="pathogen-type"
                  className="mb-2 block text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Pathogen Category
                </label>
                <select
                  id="pathogen-type"
                  value={pathogenType}
                  onChange={(e) => setPathogenType(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2.5 text-xs outline-none"
                  style={fieldStyle}
                >
                  {PATHOGEN_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                  User-selected metadata; not inferred from the sequence.
                </p>
              </div>

              <div>
                <span
                  className="mb-2 block text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Screening Mode
                </span>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      id: "mutation-screening",
                      title: "Mutation Screening",
                      description: "Variant and mutation review",
                      icon: GitBranch,
                    },
                    {
                      id: "full-analysis",
                      title: "Full Analysis",
                      description: "Explore all available modules",
                      icon: Sparkles,
                    },
                  ].map(({ id, title, description, icon: Icon }) => {
                    const active = analysisMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAnalysisMode(id)}
                        aria-pressed={active}
                        className="rounded-xl border p-3 text-left transition-all"
                        style={{
                          background: active
                            ? "color-mix(in srgb, var(--accent-primary) 9%, var(--bg-surface))"
                            : "var(--bg-elevated)",
                          borderColor: active
                            ? "var(--accent-primary)"
                            : "var(--border-subtle)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Icon
                            size={17}
                            style={{
                              color: active
                                ? "var(--accent-primary)"
                                : "var(--text-muted)",
                            }}
                          />
                          {active && (
                            <CheckCircle2
                              size={14}
                              style={{ color: "var(--accent-primary)" }}
                            />
                          )}
                        </div>
                        <p
                          className="mt-3 text-xs font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {title}
                        </p>
                        <p
                          className="mt-1 text-[10px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Integrity note */}
          <div
            className="flex items-start gap-3 rounded-xl border p-4"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <ShieldCheck
              size={17}
              className="mt-0.5 shrink-0"
              style={{ color: "var(--accent-secondary)" }}
            />
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Validation ≠ biological identification
              </p>
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                A valid protein sequence confirms that the characters belong to
                the accepted amino acid alphabet. Pathogen identity and biological
                predictions require separate analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SequenceAnalysis;
 