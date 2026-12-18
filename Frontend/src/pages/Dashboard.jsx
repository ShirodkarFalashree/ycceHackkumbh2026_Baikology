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
      ? "Multi-FASTA (Unsupported)"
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
      validationMessage: `Multiple FASTA records detected (${headerLines.length}). Please submit a single protein sequence per analysis.`,
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  const sequenceBody = lines
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/\s+/g, "")
    .toUpperCase();

  const sequenceLength = sequenceBody.length;
  const invalidSet = new Set();
  let invalidCount = 0;

  for (const ch of sequenceBody) {
    if (!VALID_AMINO_ACIDS.has(ch)) {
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
      invalidCharacters: [],
      invalidCount: 0,
      isValid: false,
      validationMessage:
        "FASTA header detected, but no amino acid residues were found below the header.",
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  if (invalidCharacters.length > 0) {
    return {
      isEmpty: false,
      format,
      sequenceLength,
      invalidCharacters,
      invalidCount,
      isValid: false,
      validationMessage: `Invalid character(s) detected: ${invalidCharacters.join(
        ", "
      )}. Only standard 20 amino acids (ACDEFGHIKLMNPQRSTVWY) are accepted.`,
      headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
    };
  }

  return {
    isEmpty: false,
    format,
    sequenceLength,
    invalidCharacters: [],
    invalidCount: 0,
    isValid: true,
    validationMessage: "Valid amino acid sequence ready for demo submission.",
    headerLabel: headerLine ? headerLine.trim().slice(1).trim() : "",
  };
}

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function RiskPill({ risk }) {
  const styles = {
    High: "bg-red-50 text-red-700 border-red-200",
    Moderate: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Demo Pending": "bg-blue-50 text-[#2563EB] border-blue-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[risk] || "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {risk}
    </span>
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

  // Sequence Input & Demo Submission State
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

  // Imported JSON datasets
  const mutations = useMemo(() => mutationsData?.mutations ?? [], []);
  const organs = useMemo(() => tropismData?.organs ?? [], []);
  const compartments = useMemo(() => simulatorData?.compartments ?? [], []);
  const timeSeries = useMemo(() => simulatorData?.timeSeries ?? [], []);
  const sites = useMemo(() => vulnerabilitiesData?.sites ?? [], []);
  const baseRecentAnalyses = useMemo(
    () => dashboardData?.recentAnalyses ?? [],
    []
  );
  const sampleLabel = dashboardData?.dataStatus || "Illustrative Sample Data";

  // Derived module preview summaries from existing JSON
  const mutationSummary = useMemo(() => {
    const high = mutations.filter((m) => m.riskCategory === "High").length;
    const moderate = mutations.filter(
      (m) => m.riskCategory === "Moderate"
    ).length;
    const low = mutations.filter((m) => m.riskCategory === "Low").length;
    return { total: mutations.length, high, moderate, low };
  }, [mutations]);

  const topOrgan = useMemo(() => {
    if (organs.length === 0) return null;
    return [...organs].sort((a, b) => b.score - a.score)[0];
  }, [organs]);

  const simulatorPreviewDuration = simulatorData?.durations?.[1] ?? 14;
  const simulatorPreviewSeries = useMemo(
    () => timeSeries.filter((pt) => pt.day <= simulatorPreviewDuration),
    [timeSeries, simulatorPreviewDuration]
  );

  const vulnerabilitySummary = useMemo(() => {
    const conserved = sites.filter((s) => s.classification === "Conserved");
    const lowerRisk = sites.filter(
      (s) => s.reviewStatus === "Lower Relative Risk"
    );
    return {
      conservedCount: conserved.length,
      lowerRiskCount: lowerRisk.length,
      conservedSites: conserved.slice(0, 3),
    };
  }, [sites]);

  const combinedRecentAnalyses = useMemo(() => {
    const mappedDemos = analyses.map((item) => ({
      id: item.id,
      sequence: item.name,
      mutations: "—",
      risk: "Demo Pending",
      status: item.status || "Demo Pending",
      isDemoSubmission: true,
    }));
    return [...mappedDemos, ...baseRecentAnalyses];
  }, [analyses, baseRecentAnalyses]);

  const summaryCards = [
    {
      id: "total-mutations",
      label: "Total Mutations Detected",
      value: mutationSummary.total,
      context: "From sample mutation dataset",
      icon: Dna,
    },
    {
      id: "high-escape",
      label: "High Escape-Risk Mutations",
      value: mutationSummary.high,
      context: "High-tier sample loci",
      icon: AlertTriangle,
    },
    {
      id: "organs-evaluated",
      label: "Organs Evaluated",
      value: organs.length,
      context: "Sample tropism compartments",
      icon: HeartPulse,
    },
    {
      id: "conserved-sites",
      label: "Conserved Vulnerability Sites",
      value: vulnerabilitySummary.conservedCount,
      context: "Conserved sample regions",
      icon: ShieldCheck,
    },
  ];

  // Handlers
  const handleSequenceChange = (e) => {
    setSequenceInput(e.target.value);
    setFileError("");
    if (demoSubmission) setDemoSubmission(null);
  };

  const loadFile = async (file) => {
    if (!file) return;
    try {
      const content = await file.text();
      setSequenceInput(content);
      setUploadedFileName(file.name);
      setFileError("");
      setDemoSubmission(null);
    } catch {
      setFileError(
        "Unable to read the selected file. Please check the file and try again."
      );
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    await loadFile(file);
    e.target.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    await loadFile(file);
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
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Pathogen Intelligence Command Centre
            </h2>
            <SampleBadge label={sampleLabel} />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Submit a protein sequence for demo screening or explore illustrative intelligence across all four modules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-xs shadow-xs">
          <span className="text-[#718096]">Active Context:</span>
          {selectedAnalysis ? (
            <>
              <span className="font-mono font-semibold text-[#2563EB]">
                {selectedAnalysis.id}
              </span>
              <span className="rounded bg-[#F5F7F8] px-1.5 py-0.5 text-[11px] font-medium text-[#172B3A]">
                {selectedAnalysis.status}
              </span>
              <button
                type="button"
                onClick={clearSelectedAnalysis}
                className="ml-1 text-[11px] font-medium text-[#718096] underline-offset-2 hover:text-[#172B3A] hover:underline"
              >
                Clear
              </button>
            </>
          ) : (
            <span className="font-medium text-[#172B3A]">None selected</span>
          )}
        </div>
      </div>

      {/* 2. Sequence Input Panel */}
      <section
        aria-label="Sequence submission panel"
        className="rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Dna className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Sequence Submission &amp; Configuration
              </h3>
              <p className="text-xs text-[#718096]">
                Upload or paste a FASTA / amino acid sequence (20 standard residues).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] px-3 py-1.5 text-xs font-medium text-[#172B3A] transition-colors hover:bg-[#E5EAF0]/60"
            >
              <Upload className="h-3.5 w-3.5 text-[#718096]" aria-hidden="true" />
              <span>Upload FASTA</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={sequenceStats.isEmpty && !uploadedFileName}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Dropzone + Textarea */}
          <div className="space-y-3 lg:col-span-7">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-xl border border-dashed p-3 transition-colors ${
                isDragging
                  ? "border-[#2563EB] bg-blue-50/50"
                  : "border-[#E5EAF0] bg-[#F5F7F8]/50"
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="dashboard-sequence-input"
                  className="font-medium text-[#172B3A]"
                >
                  Paste Sequence or Drag &amp; Drop a FASTA File
                </label>
                {uploadedFileName && (
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#2563EB] border border-[#E5EAF0]">
                    File: {uploadedFileName}
                  </span>
                )}
              </div>

              <textarea
                id="dashboard-sequence-input"
                rows={7}
                value={sequenceInput}
                onChange={handleSequenceChange}
                placeholder={FASTA_PLACEHOLDER}
                spellCheck={false}
                className="w-full rounded-lg border border-[#E5EAF0] bg-white p-3 font-mono text-xs leading-relaxed text-[#172B3A] placeholder:text-[#718096]/60 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            {/* Live Sequence Metrics */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#718096]">
              <span className="rounded-lg bg-[#F5F7F8] px-2.5 py-1 font-medium text-[#172B3A]">
                Format: {sequenceStats.format}
              </span>
              <span className="rounded-lg bg-[#F5F7F8] px-2.5 py-1 font-medium text-[#172B3A]">
                Length:{" "}
                <span className="font-mono">{sequenceStats.sequenceLength}</span>{" "}
                aa
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 font-medium ${
                  sequenceStats.invalidCount > 0
                    ? "bg-red-50 text-red-700"
                    : "bg-[#F5F7F8] text-[#172B3A]"
                }`}
              >
                Invalid Characters:{" "}
                <span className="font-mono">{sequenceStats.invalidCount}</span>
                {sequenceStats.invalidCharacters.length > 0 &&
                  ` (${sequenceStats.invalidCharacters.join(", ")})`}
              </span>
            </div>

            {/* File Error or Validation Status */}
            {fileError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <span>{fileError}</span>
              </div>
            )}

            {!sequenceStats.isEmpty && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  sequenceStats.isValid
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                    : "border-red-200 bg-red-50/70 text-red-800"
                }`}
              >
                {sequenceStats.isValid ? (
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
                <span>{sequenceStats.validationMessage}</span>
              </div>
            )}
          </div>

          {/* Right: Configuration & Start Analysis */}
          <div className="flex flex-col justify-between space-y-4 rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/60 p-4 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="dashboard-pathogen-type"
                  className="mb-1.5 block text-xs font-medium text-[#172B3A]"
                >
                  Pathogen Type
                </label>
                <select
                  id="dashboard-pathogen-type"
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

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[#172B3A]">
                  Analysis Mode
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAnalysisMode("mutation-screening")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      analysisMode === "mutation-screening"
                        ? "border-[#2563EB] bg-white text-[#172B3A] ring-1 ring-[#2563EB]/30"
                        : "border-[#E5EAF0] bg-white/70 text-[#718096] hover:bg-white"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#172B3A]">
                      Mutation Screening
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#718096]">
                      Variant &amp; risk triage
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnalysisMode("full-analysis")}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      analysisMode === "full-analysis"
                        ? "border-[#2563EB] bg-white text-[#172B3A] ring-1 ring-[#2563EB]/30"
                        : "border-[#E5EAF0] bg-white/70 text-[#718096] hover:bg-white"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#172B3A]">
                      Full Analysis
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#718096]">
                      All 4 simulator modules
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E5EAF0] pt-4">
              <button
                type="button"
                onClick={handleStartAnalysis}
                disabled={!sequenceStats.isValid || isProcessingDemo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 disabled:cursor-not-allowed disabled:bg-[#2563EB]/40"
              >
                {isProcessingDemo ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Creating Demo Entry...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start Analysis</span>
                  </>
                )}
              </button>

              <p className="text-[11px] leading-relaxed text-[#718096]">
                Frontend-only mode: creates a labelled DEMO entry without calling a backend ML engine.
              </p>
            </div>
          </div>
        </div>

        {/* Demo Submission Confirmation */}
        {demoSubmission && (
          <div
            role="status"
            className="mt-5 flex flex-col gap-1 rounded-xl border border-[#2563EB]/25 bg-blue-50/50 px-4 py-3 text-xs text-[#172B3A] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Demo Entry Created:{" "}
                  <span className="font-mono text-[#2563EB]">
                    {demoSubmission.id}
                  </span>{" "}
                  ({demoSubmission.name}, {demoSubmission.sequenceLength} aa)
                </p>
                <p className="mt-0.5 text-[#718096]">
                  Mode: {demoSubmission.analysisMode} • {demoSubmission.pathogenType}.
                  Module previews below remain static illustrative sample data until backend integration.
                </p>
              </div>
            </div>
            <SampleBadge label="Frontend Demo Entry" />
          </div>
        )}
      </section>

      {/* 4. Overall Intelligence Summary */}
      <section aria-label="Overall intelligence summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(({ id, label, value, context, icon: Icon }) => (
            <div
              key={id}
              className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F7F8] text-[#2563EB]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <SampleBadge label="Sample Data" />
              </div>

              <div className="mt-4">
                <p className="font-mono text-2xl font-semibold tracking-tight text-[#172B3A]">
                  {value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#172B3A]">
                  {label}
                </p>
                <p className="mt-0.5 text-xs text-[#718096]">{context}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Four Intelligence Module Previews */}
      <section aria-label="Intelligence module previews" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Intelligence Module Previews
            </h3>
            <p className="text-xs text-[#718096]">
              Compact summaries from each module&apos;s illustrative sample dataset.
            </p>
          </div>
          <SampleBadge label={sampleLabel} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Preview 1: Mutation Intelligence */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <GitBranch className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#172B3A]">
                      Mutation Intelligence
                    </h4>
                    <p className="text-xs text-[#718096]">
                      {mutationSummary.total} sample mutations
                    </p>
                  </div>
                </div>
                <SampleBadge label="Sample" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-emerald-50/70 p-3">
                  <span className="block text-[11px] font-medium text-emerald-700">
                    Low Risk
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-semibold text-[#172B3A]">
                    {mutationSummary.low}
                  </span>
                </div>
                <div className="rounded-xl bg-amber-50/70 p-3">
                  <span className="block text-[11px] font-medium text-amber-700">
                    Moderate
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-semibold text-[#172B3A]">
                    {mutationSummary.moderate}
                  </span>
                </div>
                <div className="rounded-xl bg-red-50/70 p-3">
                  <span className="block text-[11px] font-medium text-red-700">
                    High Risk
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-semibold text-[#172B3A]">
                    {mutationSummary.high}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#718096]">
                <span className="font-medium text-[#172B3A]">Sample Insight: </span>
                {mutationSummary.high} of {mutationSummary.total} sample mutations fall in the High escape-risk tier.
              </p>
            </div>

            <div className="mt-4 border-t border-[#E5EAF0] pt-3">
              <Link
                to="/mutations"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
              >
                <span>View Detailed Analysis</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Preview 2: Organ Tropism */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <HeartPulse className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#172B3A]">
                      Organ Tropism
                    </h4>
                    <p className="text-xs text-[#718096]">
                      Highest-scoring:{" "}
                      {topOrgan
                        ? `${topOrgan.name} (${topOrgan.score}%)`
                        : "—"}
                    </p>
                  </div>
                </div>
                <SampleBadge label="Sample" />
              </div>

              <div className="mt-4 space-y-2">
                {organs.map((organ) => (
                  <div key={organ.id} className="flex items-center gap-3 text-xs">
                    <span className="w-12 shrink-0 font-medium text-[#172B3A]">
                      {organ.name}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5F7F8]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${organ.score}%`,
                          backgroundColor: organ.color,
                        }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono text-[#718096]">
                      {organ.score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-[#E5EAF0] pt-3">
              <Link
                to="/organ-tropism"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
              >
                <span>View Detailed Analysis</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Preview 3: In-Body Simulator */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#172B3A]">
                      In-Body Simulator
                    </h4>
                    <p className="text-xs text-[#718096]">
                      Preview duration: {simulatorPreviewDuration} Days
                    </p>
                  </div>
                </div>
                <SampleBadge label="Sample" />
              </div>

              <div className="mt-4 h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={simulatorPreviewSeries}
                    margin={{ top: 4, right: 8, left: -24, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="day"
                      tick={{ fill: "#718096", fontSize: 11 }}
                      axisLine={{ stroke: "#E5EAF0" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "#718096", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(d) => `Day ${d} (Sample)`}
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "#E5EAF0",
                        borderRadius: "8px",
                        fontSize: "11px",
                      }}
                    />
                    {compartments.slice(0, 3).map((comp) => (
                      <Line
                        key={comp.id}
                        type="monotone"
                        dataKey={comp.id}
                        name={comp.name}
                        stroke={comp.color}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4 border-t border-[#E5EAF0] pt-3">
              <Link
                to="/simulator"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
              >
                <span>View Simulator</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Preview 4: Vulnerability Explorer */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#172B3A]">
                      Vulnerability Explorer
                    </h4>
                    <p className="text-xs text-[#718096]">
                      {sites.length} evaluated sample regions
                    </p>
                  </div>
                </div>
                <SampleBadge label="Sample" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F5F7F8] p-3">
                  <span className="block text-[11px] font-medium text-[#718096]">
                    Conserved Sites
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-semibold text-[#172B3A]">
                    {vulnerabilitySummary.conservedCount}
                  </span>
                </div>
                <div className="rounded-xl bg-[#F5F7F8] p-3">
                  <span className="block text-[11px] font-medium text-[#718096]">
                    Lower-Relative-Risk
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-semibold text-[#172B3A]">
                    {vulnerabilitySummary.lowerRiskCount}
                  </span>
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                {vulnerabilitySummary.conservedSites.map((site) => (
                  <div
                    key={site.id}
                    className="flex items-center justify-between rounded-lg bg-[#F5F7F8]/70 px-3 py-1.5 text-xs"
                  >
                    <span className="truncate font-medium text-[#172B3A]">
                      <span className="font-mono text-[#2563EB]">{site.id}</span>{" "}
                      • {site.region}
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-[#718096]">
                      {site.conservationScore.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-[#E5EAF0] pt-3">
              <Link
                to="/vulnerabilities"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
              >
                <span>View Vulnerabilities</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Recent Analyses */}
      <section className="rounded-2xl border border-[#E5EAF0] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Recent Analyses
            </h3>
            <p className="mt-0.5 text-xs text-[#718096]">
              Illustrative sample records from dashboard.json alongside any frontend demo submissions.
            </p>
          </div>
          <SampleBadge label="Demo Entries" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5EAF0] bg-[#F5F7F8] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                <th className="px-5 py-3">Analysis ID</th>
                <th className="px-5 py-3">Pathogen / Sequence</th>
                <th className="px-5 py-3">Mutations Detected</th>
                <th className="px-5 py-3">Risk Category</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {combinedRecentAnalyses.map((row) => {
                const isSelected = row.id === selectedAnalysisId;
                return (
                  <tr
                    key={row.id}
                    onClick={() => selectAnalysis(row.id)}
                    aria-selected={isSelected}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#2563EB]/8"
                        : row.isDemoSubmission
                          ? "bg-blue-50/40 hover:bg-blue-50/70"
                          : "hover:bg-[#F5F7F8]/60"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#2563EB]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? "bg-[#2563EB]" : "bg-transparent"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{row.id}</span>
                        {row.isDemoSubmission && (
                          <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            NEW DEMO
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                      {row.sequence}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#718096]">
                      {row.mutations}
                    </td>
                    <td className="px-5 py-3.5">
                      <RiskPill risk={row.risk} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#718096]">
                      {row.status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
