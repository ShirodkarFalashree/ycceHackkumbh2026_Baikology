
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dna,
  AlertTriangle,
  HeartPulse,
  ShieldCheck,
  Upload,
  Trash2,
  Play,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Info,
  GitBranch,
  Activity,
  ShieldAlert,
  Loader2,
  FlaskConical,
  FileText,
  Microscope,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { useAnalysis } from "../hooks/useAnalysis";
import dashboardData from "../data/dashboard.json";
import mutationsData from "../data/mutations.json";
import tropismData from "../data/tropism.json";
import simulatorData from "../data/simulator.json";
import vulnerabilitiesData from "../data/vulnerabilities.json";

const VALID_AMINO_ACIDS = new Set("ACDEFGHIKLMNPQRSTVWY".split(""));

const FASTA_PLACEHOLDER = `>sp|P0DTC2|SPIKE_SARS2 Example protein sequence
MFVFLVLLPLVSSQCVNLTTRTQLPPAYTNSFTRGVYYPDKVFRSSVLHSTQDLFLPFFSNVTWFHAIHVSGTNGTKRFDNPVLPFNDGVYFASTEKSNIIRGWIFGTTLDSKTQSLLIVNNATNVVIKVCEFQFCNDPFLGVYYHKNNKSWMESEFRVYSSANNCTFEYVSQPFLMDLEGKQGNFKNLREFVFKNIDGYFKIYSKHTPINLVRDLPQGFSALEPLVDLPIGINITRFQTLLALHRSYLTPGDSSSGWTAGAAAYYVGYLQPRTFLLKYNENGTITDAVDCALDPLSETKCTLKSFTVEKGIYQTSNFRVQPTESIVRFPNITNLCPFGEVFNATRFASVYAWNRKRISNCVADYSVLYNSASFSTFKCYGVSPTKLNDLCFTNVYADSFVIRGDEVRQIAPGQTGKIADYNYKLPDDFTGCVIAWNSNNLDSKVGGNYNYLYRLFRKSNLKPFERDISTEIYQAGSTPCNGVEGFNCYFPLQSYGFQPTNGVGYQPYRVVVLSFELLHAPATVCGPKKSTNLVKNKCVNF`;

const PATHOGEN_TYPES = [
  "Coronavirus (e.g. SARS-CoV-2)",
  "Influenza Virus",
  "Respiratory Syncytial Virus (RSV)",
  "Flavivirus",
  "Other Viral Pathogen",
];

const surface = {
  backgroundColor: "var(--bg-surface)",
  borderColor: "var(--border-primary)",
};

const mutedSurface = {
  backgroundColor: "var(--bg-elevated)",
  borderColor: "var(--border-primary)",
};

function analyzeSequenceInput(rawInput) {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isEmpty: true,
      format: "—",
      sequenceLength: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage: "",
      headerLabel: "",
    };
  }

  const lines = rawInput.split(/\r?\n/);
  const headerLines = lines.filter((line) => line.trim().startsWith(">"));
  const headerLine = headerLines[0];
  const hasFastaHeader = headerLines.length > 0;
  const format = hasFastaHeader
    ? headerLines.length > 1
      ? "Multi-FASTA"
      : "FASTA"
    : "Raw Sequence";

  if (headerLines.length > 1) {
    return {
      isEmpty: false,
      format,
      sequenceLength: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage: "Multiple FASTA records detected. Submit one protein sequence at a time.",
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  const sequenceBody = lines
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/\s+/g, "")
    .toUpperCase();

  const invalidSet = new Set();
  let invalidCount = 0;

  for (const ch of sequenceBody) {
    if (!VALID_AMINO_ACIDS.has(ch)) {
      invalidSet.add(ch);
      invalidCount += 1;
    }
  }

  const invalidCharacters = Array.from(invalidSet);

  if (!sequenceBody.length) {
    return {
      isEmpty: false,
      format,
      sequenceLength: 0,
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage: "No amino acid residues were found.",
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  if (invalidCount > 0) {
    return {
      isEmpty: false,
      format,
      sequenceLength: sequenceBody.length,
      invalidCharacters,
      invalidCount,
      isValid: false,
      validationMessage: `Invalid characters: ${invalidCharacters.join(", ")}. Only the 20 standard amino acids are accepted.`,
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  return {
    isEmpty: false,
    format,
    sequenceLength: sequenceBody.length,
    invalidCharacters: [],
    invalidCount: 0,
    isValid: true,
    validationMessage: "Valid protein alphabet. Ready for frontend demo submission.",
    headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
  };
}

function SampleBadge({ label = "Illustrative Data" }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-primary)",
        color: "var(--text-muted)",
      }}
    >
      <Info className="h-3 w-3" />
      {label}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p
            className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: "var(--accent-primary)" }}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className="text-lg font-semibold tracking-tight sm:text-xl"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="mt-1 text-xs sm:text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function ModuleCard({ icon: Icon, title, description, children, to }) {
  return (
    <article
      className="flex min-w-0 flex-col rounded-2xl border p-5 shadow-sm"
      style={surface}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={mutedSurface}
          >
            <Icon
              className="h-[18px] w-[18px]"
              style={{ color: "var(--accent-primary)" }}
            />
          </div>
          <div>
            <h3
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {title}
            </h3>
            <p
              className="mt-0.5 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              {description}
            </p>
          </div>
        </div>
        <SampleBadge label="Sample" />
      </div>

      <div className="flex-1 py-5">{children}</div>

      <div
        className="border-t pt-3"
        style={{ borderColor: "var(--border-primary)" }}
      >
        <Link
          to={to}
          className="inline-flex items-center gap-2 text-xs font-semibold transition-opacity hover:opacity-70"
          style={{ color: "var(--accent-primary)" }}
        >
          Explore module <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

function Dashboard() {
  const {
    analyses,
    selectedAnalysisId,
    selectedAnalysis,
    createDemoAnalysis,
    selectAnalysis,
    clearSelectedAnalysis,
  } = useAnalysis();

  const [sequenceInput, setSequenceInput] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [pathogenType, setPathogenType] = useState(PATHOGEN_TYPES[0]);
  const [analysisMode, setAnalysisMode] = useState("mutation-screening");
  const [isProcessingDemo, setIsProcessingDemo] = useState(false);
  const [demoSubmission, setDemoSubmission] = useState(null);

  const fileInputRef = useRef(null);

  const sequenceStats = useMemo(
    () => analyzeSequenceInput(sequenceInput),
    [sequenceInput]
  );

  const mutations = mutationsData?.mutations ?? [];
  const organs = tropismData?.organs ?? [];
  const compartments = simulatorData?.compartments ?? [];
  const timeSeries = simulatorData?.timeSeries ?? [];
  const sites = vulnerabilitiesData?.sites ?? [];

  const mutationSummary = useMemo(() => ({
    total: mutations.length,
    high: mutations.filter((m) => m.riskCategory === "High").length,
    moderate: mutations.filter((m) => m.riskCategory === "Moderate").length,
    low: mutations.filter((m) => m.riskCategory === "Low").length,
  }), [mutations]);

  const topOrgan = [...organs].sort((a, b) => b.score - a.score)[0];

  const conservedSites = sites.filter(
    (site) => site.classification === "Conserved"
  );

  const previewDuration = simulatorData?.durations?.[1] ?? 14;
  const previewSeries = timeSeries.filter((point) => point.day <= previewDuration);

  const recentAnalyses = [
    ...analyses.map((item) => ({
      id: item.id,
      sequence: item.name,
      mutations: "—",
      risk: "Not evaluated",
      status: "Frontend Demo Entry",
      isDemo: true,
    })),
    ...(dashboardData?.recentAnalyses ?? []).map((item) => ({
      ...item,
      isDemo: false,
    })),
  ];

  const handleSequenceChange = (event) => {
    setSequenceInput(event.target.value);
    setFileError("");
    setDemoSubmission(null);
  };

  const loadFile = async (file) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFileError("File exceeds the 5 MB upload limit.");
      return;
    }

    try {
      const content = await file.text();
      setSequenceInput(content);
      setUploadedFileName(file.name);
      setFileError("");
      setDemoSubmission(null);
    } catch {
      setFileError("Unable to read this file. Please try another file.");
    }
  };

  const handleFileChange = async (event) => {
    await loadFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleClear = () => {
    setSequenceInput("");
    setUploadedFileName("");
    setFileError("");
    setDemoSubmission(null);
  };

  const handleStartAnalysis = () => {
    if (!sequenceStats.isValid || isProcessingDemo) return;

    setIsProcessingDemo(true);
    setDemoSubmission(null);

    const label =
      uploadedFileName ||
      (sequenceStats.headerLabel
        ? sequenceStats.headerLabel.slice(0, 36)
        : `Submitted_${sequenceStats.format.replace(" ", "_")}`);

    window.setTimeout(() => {
      const entry = createDemoAnalysis({
        name: label,
        sequence: sequenceInput.trim(),
        sequenceLength: sequenceStats.sequenceLength,
        sequenceFormat: sequenceStats.format,
        pathogenType,
        analysisMode:
          analysisMode === "mutation-screening"
            ? "Mutation Screening"
            : "Full Analysis",
      });

      setDemoSubmission(entry);
      setIsProcessingDemo(false);
    }, 350);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-9 pb-10">

      {/* PAGE INTRO */}
      <section className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.17em]"
              style={{ color: "var(--accent-primary)" }}
            >
              <Microscope className="h-3.5 w-3.5" />
              MED-02 / Research Workspace
            </span>
            <SampleBadge label="Prototype Environment" />
          </div>

          <h2
            className="max-w-3xl text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Pathogen Intelligence
            <span style={{ color: "var(--accent-primary)" }}> Command Centre</span>
          </h2>

          <p
            className="mt-2 max-w-2xl text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Explore protein sequence screening, mutation intelligence,
            biological modeling and candidate vulnerability regions in one workspace.
          </p>
        </div>

        <div
          className="flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border p-4"
          style={surface}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={mutedSurface}
          >
            <FileText
              className="h-5 w-5"
              style={{ color: "var(--accent-primary)" }}
            />
          </div>
          <div className="min-w-0">
            <p
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Active analysis context
            </p>
            {selectedAnalysis ? (
              <>
                <p
                  className="mt-1 truncate font-mono text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {selectedAnalysis.id}
                </p>
                <button
                  type="button"
                  onClick={clearSelectedAnalysis}
                  className="mt-1 text-[10px] underline underline-offset-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  Clear selection
                </button>
              </>
            ) : (
              <p
                className="mt-1 text-sm font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                No analysis selected
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SEQUENCE SUBMISSION */}
      <section
        className="overflow-hidden rounded-2xl border shadow-sm"
        style={surface}
        aria-label="Sequence submission"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-5 sm:px-7"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl"
              style={mutedSurface}
            >
              <Dna
                className="h-5 w-5"
                style={{ color: "var(--accent-primary)" }}
              />
            </div>
            <div>
              <h3
                className="text-base font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Sequence Submission
              </h3>
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Submit a single protein sequence for a frontend demo entry.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".fasta,.fa,.faa,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload protein sequence file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-75"
              style={mutedSurface}
            >
              <Upload className="h-4 w-4" />
              Upload FASTA
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={sequenceStats.isEmpty && !uploadedFileName}
              className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                borderColor: "var(--border-primary)",
                color: "var(--text-secondary)",
              }}
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">

          {/* SEQUENCE EDITOR */}
          <div className="space-y-4 lg:col-span-7">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setIsDragging(false);
              }}
              onDrop={async (event) => {
                event.preventDefault();
                setIsDragging(false);
                await loadFile(event.dataTransfer.files?.[0]);
              }}
              className="rounded-2xl border border-dashed p-3 transition-colors sm:p-4"
              style={{
                backgroundColor: isDragging
                  ? "var(--bg-elevated)"
                  : "var(--bg-primary)",
                borderColor: isDragging
                  ? "var(--accent-primary)"
                  : "var(--border-primary)",
              }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <label
                  htmlFor="dashboard-sequence-input"
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Protein sequence input
                </label>
                {uploadedFileName && (
                  <span
                    className="max-w-full truncate text-[10px] font-medium"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    {uploadedFileName}
                  </span>
                )}
              </div>

              <textarea
                id="dashboard-sequence-input"
                rows={10}
                value={sequenceInput}
                onChange={handleSequenceChange}
                placeholder={FASTA_PLACEHOLDER}
                spellCheck={false}
                className="w-full resize-y rounded-xl border p-4 font-mono text-[11px] leading-6 outline-none transition-colors focus:ring-2"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-primary)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--accent-primary)",
                }}
              />

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                <span>Accepted alphabet: ACDEFGHIKLMNPQRSTVWY</span>
                <span>Maximum file size: 5 MB</span>
              </div>
            </div>

            {/* VALIDATION METRICS */}
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Format", sequenceStats.format],
                ["Residues", sequenceStats.sequenceLength],
                ["Invalid", sequenceStats.invalidCount],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border p-3"
                  style={mutedSurface}
                >
                  <p
                    className="text-[10px] font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {label}
                  </p>
                  <p
                    className="mt-1 truncate font-mono text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {fileError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border p-3 text-xs"
                style={{
                  borderColor: "var(--status-danger)",
                  color: "var(--status-danger)",
                }}
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {fileError}
              </div>
            )}

            {!sequenceStats.isEmpty && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border p-3 text-xs"
                style={{
                  borderColor: sequenceStats.isValid
                    ? "var(--status-success)"
                    : "var(--status-danger)",
                  color: sequenceStats.isValid
                    ? "var(--status-success)"
                    : "var(--status-danger)",
                }}
              >
                {sequenceStats.isValid ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{sequenceStats.validationMessage}</span>
              </div>
            )}

            <p
              className="text-[10px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Note: This validates the standard amino acid alphabet only. It does
              not establish pathogen identity or verify that the selected pathogen
              matches the submitted sequence.
            </p>
          </div>

          {/* CONFIGURATION */}
          <div
            className="flex flex-col justify-between gap-6 rounded-2xl border p-5 lg:col-span-5"
            style={mutedSurface}
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="dashboard-pathogen-type"
                  className="mb-2 block text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Pathogen context
                </label>
                <select
                  id="dashboard-pathogen-type"
                  value={pathogenType}
                  onChange={(event) => setPathogenType(event.target.value)}
                  className="w-full rounded-xl border px-3 py-3 text-xs outline-none"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-primary)",
                    color: "var(--text-primary)",
                  }}
                >
                  {PATHOGEN_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <p
                  className="mt-2 text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  User-selected context; not sequence identification.
                </p>
              </div>

              <div>
                <p
                  className="mb-2 text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Analysis configuration
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      id: "mutation-screening",
                      title: "Mutation Screening",
                      subtitle: "Mutation-focused workflow",
                    },
                    {
                      id: "full-analysis",
                      title: "Full Analysis",
                      subtitle: "All four modules",
                    },
                  ].map((mode) => {
                    const active = analysisMode === mode.id;

                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setAnalysisMode(mode.id)}
                        className="rounded-xl border p-3 text-left transition-colors"
                        style={{
                          backgroundColor: active
                            ? "var(--bg-surface)"
                            : "transparent",
                          borderColor: active
                            ? "var(--accent-primary)"
                            : "var(--border-primary)",
                          boxShadow: active
                            ? "inset 0 0 0 1px var(--accent-primary)"
                            : "none",
                        }}
                      >
                        <span
                          className="block text-xs font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {mode.title}
                        </span>
                        <span
                          className="mt-1 block text-[10px]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {mode.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              className="space-y-3 border-t pt-5"
              style={{ borderColor: "var(--border-primary)" }}
            >
              <button
                type="button"
                onClick={handleStartAnalysis}
                disabled={!sequenceStats.isValid || isProcessingDemo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ backgroundColor: "var(--accent-primary)" }}
              >
                {isProcessingDemo ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating demo entry...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Create Demo Entry
                  </>
                )}
              </button>

              <div className="flex items-start gap-2">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: "var(--text-muted)" }}
                />
                <p
                  className="text-[10px] leading-relaxed"
                  style={{ color: "var(--text-muted)" }}
                >
                  Frontend demonstration only. This action stores a demo record;
                  it does not execute an ML model or generate predictions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {demoSubmission && (
          <div
            role="status"
            className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 sm:mx-7"
            style={{
              ...mutedSurface,
              borderColor: "var(--status-success)",
            }}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: "var(--status-success)" }}
              />
              <div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Demo entry created: {demoSubmission.id}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {demoSubmission.name} · {demoSubmission.sequenceLength} amino
                  acid residues · No model prediction generated.
                </p>
              </div>
            </div>
            <SampleBadge label="Frontend Demo" />
          </div>
        )}
      </section>

      {/* SAMPLE DATA NOTICE */}
      <section
        className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
        style={mutedSurface}
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: "var(--bg-surface)",
            color: "var(--accent-primary)",
          }}
        >
          <FlaskConical className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Research preview · Illustrative datasets
          </p>
          <p
            className="mt-1 text-xs leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            The intelligence summaries below are static sample data. They are
            not calculated from the sequence submitted above and should not be
            interpreted as biological or clinical predictions.
          </p>
        </div>
        <SampleBadge label="Not Live Model Output" />
      </section>

      {/* INTELLIGENCE MODULES */}
      <section className="space-y-5">
        <SectionHeading
          eyebrow="Platform intelligence"
          title="Explore the modules"
          description="An overview of the currently available illustrative datasets."
        />

        <div className="grid gap-4 xl:grid-cols-2">

          {/* MUTATION INTELLIGENCE */}
          <ModuleCard
            icon={GitBranch}
            title="Mutation Intelligence"
            description={`${mutationSummary.total} records in sample dataset`}
            to="/mutations"
          >
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Low", mutationSummary.low, "var(--status-success)"],
                ["Moderate", mutationSummary.moderate, "var(--status-warning)"],
                ["High", mutationSummary.high, "var(--status-danger)"],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  className="rounded-xl border p-3"
                  style={mutedSurface}
                >
                  <p className="text-[10px] font-medium" style={{ color }}>
                    {label}
                  </p>
                  <p
                    className="mt-2 font-mono text-2xl font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <p
              className="mt-4 text-xs leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              These counts describe the sample mutation records only. They are
              not findings from the uploaded sequence.
            </p>
          </ModuleCard>

          {/* ORGAN TROPISM */}
          <ModuleCard
            icon={HeartPulse}
            title="Organ Tropism"
            description={`${organs.length} sample compartments`}
            to="/organ-tropism"
          >
            <div className="space-y-4">
              <div>
                <p
                  className="text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Highest sample score
                </p>
                <p
                  className="mt-1 text-xl font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {topOrgan?.name ?? "—"}
                  <span
                    className="ml-2 font-mono text-sm"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    {topOrgan ? `${topOrgan.score}%` : ""}
                  </span>
                </p>
              </div>

              <div className="space-y-3">
                {organs.map((organ) => (
                  <div key={organ.id} className="flex items-center gap-3">
                    <span
                      className="w-16 shrink-0 text-xs"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {organ.name}
                    </span>
                    <div
                      className="h-2 flex-1 overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--bg-elevated)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${organ.score}%`,
                          backgroundColor: organ.color,
                        }}
                      />
                    </div>
                    <span
                      className="w-9 text-right font-mono text-[11px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {organ.score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ModuleCard>

          {/* SIMULATOR */}
          <ModuleCard
            icon={Activity}
            title="In-Body Simulator"
            description={`Illustrative trajectories · ${previewDuration}-day window`}
            to="/simulator"
          >
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={previewSeries}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                    axisLine={{ stroke: "var(--border-primary)" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(day) => `Day ${day} · Illustrative`}
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-primary)",
                      borderRadius: "10px",
                      color: "var(--text-primary)",
                      fontSize: "11px",
                    }}
                  />
                  {compartments.slice(0, 3).map((compartment) => (
                    <Line
                      key={compartment.id}
                      type="monotone"
                      dataKey={compartment.id}
                      name={compartment.name}
                      stroke={compartment.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p
              className="mt-2 text-[10px]"
              style={{ color: "var(--text-muted)" }}
            >
              Sample values have no validated biological units or predictive interpretation.
            </p>
          </ModuleCard>

          {/* VULNERABILITY EXPLORER */}
          <ModuleCard
            icon={ShieldAlert}
            title="Vulnerability Explorer"
            description={`${sites.length} sample regions`}
            to="/vulnerabilities"
          >
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border p-3" style={mutedSurface}>
                <p
                  className="text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Conserved regions
                </p>
                <p
                  className="mt-1 font-mono text-2xl font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {conservedSites.length}
                </p>
              </div>
              <div className="rounded-xl border p-3" style={mutedSurface}>
                <p
                  className="text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Total regions
                </p>
                <p
                  className="mt-1 font-mono text-2xl font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {sites.length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {conservedSites.slice(0, 3).map((site) => (
                <div
                  key={site.id}
                  className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                  style={mutedSurface}
                >
                  <span
                    className="truncate text-xs font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <span
                      className="font-mono"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      {site.id}
                    </span>
                    {" · "}
                    {site.region}
                  </span>
                  <span
                    className="shrink-0 font-mono text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {site.conservationScore.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </ModuleCard>
        </div>
      </section>

      {/* RECENT ANALYSES */}
      <section
        className="overflow-hidden rounded-2xl border shadow-sm"
        style={surface}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-5 sm:px-6"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Recent Analysis Records
            </h2>
            <p
              className="mt-1 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              Frontend demo submissions and historical sample records.
            </p>
          </div>
          <SampleBadge label="Mixed Demo Records" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr
                className="border-b text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-primary)",
                  color: "var(--text-muted)",
                }}
              >
                <th className="px-5 py-4">Analysis ID</th>
                <th className="px-5 py-4">Sequence</th>
                <th className="px-5 py-4">Mutations</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Record Type</th>
              </tr>
            </thead>

            <tbody>
              {recentAnalyses.map((row) => {
                const isSelected = row.id === selectedAnalysisId;

                return (
                  <tr
                    key={row.id}
                    onClick={() => selectAnalysis(row.id)}
                    aria-selected={isSelected}
                    className="cursor-pointer border-b transition-colors hover:opacity-75"
                    style={{
                      borderColor: "var(--border-primary)",
                      backgroundColor: isSelected
                        ? "var(--bg-elevated)"
                        : "transparent",
                    }}
                  >
                    <td
                      className="px-5 py-4 font-mono font-semibold"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      {row.id}
                    </td>
                    <td
                      className="max-w-[260px] truncate px-5 py-4 font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {row.sequence}
                    </td>
                    <td
                      className="px-5 py-4 font-mono"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {row.mutations}
                    </td>
                    <td
                      className="px-5 py-4"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {row.risk}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className="rounded-full border px-2.5 py-1 text-[10px] font-medium"
                        style={{
                          borderColor: "var(--border-primary)",
                          color: "var(--text-muted)",
                          backgroundColor: "var(--bg-elevated)",
                        }}
                      >
                        {row.isDemo ? "Frontend Demo" : "Historical Sample"}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {recentAnalyses.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center"
                    style={{ color: "var(--text-muted)" }}
                  >
                    No analysis records available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
