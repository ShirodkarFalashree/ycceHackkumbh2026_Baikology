
import { useMemo, useState, useEffect } from "react";
import {
  GitBranch,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Search,
  Info,
  ArrowRight,
  RotateCcw,
  Dna,
  ChevronRight,
  Activity,
  Microscope,
  Target,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

import mutationsData from "../data/mutations.json";
import AnalysisContextBanner from "../components/common/AnalysisContextBanner";
import { useAnalysis } from "../hooks/useAnalysis";
import { resolveModuleDataSource } from "../utils/formatters";

const REFERENCE_MUTATIONS = mutationsData?.mutations ?? [];
const RISK_FILTERS = mutationsData?.riskFilters ?? [
  "All",
  "Low",
  "Moderate",
  "High",
];
const SAMPLE_STATUS_LABEL =
  mutationsData?.dataStatus || "Illustrative Reference Data";

const RISK_META = {
  High: {
    icon: AlertTriangle,
    color: "#E87979",
    bg: "bg-red-500/10",
    border: "border-red-500/25",
    text: "text-red-400",
  },
  Moderate: {
    icon: ShieldAlert,
    color: "#D6A85F",
    bg: "bg-amber-500/10",
    border: "border-amber-500/25",
    text: "text-amber-500",
  },
  Low: {
    icon: ShieldCheck,
    color: "#34B38A",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/25",
    text: "text-emerald-500",
  },
};

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[var(--text-muted)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-warning,#D6A85F)]" />
      {label}
    </span>
  );
}

function RiskBadge({ category }) {
  const meta = RISK_META[category];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        meta
          ? `${meta.bg} ${meta.border} ${meta.text}`
          : "border-[var(--border-primary)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
      }`}
    >
      {meta && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />}
      {category || "Unclassified"}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-secondary)]">
            {eyebrow}
          </p>
        )}
        <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function MutationIntelligence() {
  const { selectedAnalysis } = useAnalysis();

  const dataSource = useMemo(
    () =>
      resolveModuleDataSource({
        selectedAnalysis,
        resultKey: "mutations",
        sampleData: REFERENCE_MUTATIONS,
        sampleLabel: SAMPLE_STATUS_LABEL,
      }),
    [selectedAnalysis]
  );

  const activeMutations = dataSource.data ?? [];

  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(
    activeMutations[0]?.id ?? ""
  );

  const summaryCounts = useMemo(() => {
    return {
      total: activeMutations.length,
      high: activeMutations.filter((m) => m.riskCategory === "High").length,
      moderate: activeMutations.filter((m) => m.riskCategory === "Moderate").length,
      low: activeMutations.filter((m) => m.riskCategory === "Low").length,
    };
  }, [activeMutations]);

  const chartData = useMemo(
    () => [
      { category: "Low Risk", count: summaryCounts.low, color: "#34B38A" },
      { category: "Moderate Risk", count: summaryCounts.moderate, color: "#D6A85F" },
      { category: "High Risk", count: summaryCounts.high, color: "#E87979" },
    ],
    [summaryCounts]
  );

  const filteredMutations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeMutations.filter((item) => {
      const matchesRisk =
        riskFilter === "All" || item.riskCategory === riskFilter;

      if (!matchesRisk) return false;
      if (!query) return true;

      return (
        String(item.id ?? "").toLowerCase().includes(query) ||
        String(item.refAA ?? "").toLowerCase().includes(query) ||
        String(item.mutAA ?? "").toLowerCase().includes(query) ||
        String(item.position ?? "").includes(query)
      );
    });
  }, [activeMutations, searchQuery, riskFilter]);

  const selectedMutation = useMemo(
    () =>
      activeMutations.find((item) => item.id === selectedId) ||
      activeMutations[0],
    [activeMutations, selectedId]
  );

  // Keep the selected record valid when the analysis dataset changes.
  useEffect(() => {
    if (!activeMutations.some((item) => item.id === selectedId)) {
      setSelectedId(activeMutations[0]?.id ?? "");
    }
  }, [activeMutations, selectedId]);

  const summaryCards = [
    {
      id: "total",
      label: "Total Mutations",
      value: summaryCounts.total,
      subtitle: "Available dataset entries",
      icon: GitBranch,
      accent: "#60A5FA",
    },
    {
      id: "high",
      label: "High Risk",
      value: summaryCounts.high,
      subtitle: "Sample high-tier entries",
      icon: AlertTriangle,
      accent: "#E87979",
    },
    {
      id: "moderate",
      label: "Moderate Risk",
      value: summaryCounts.moderate,
      subtitle: "Sample moderate-tier entries",
      icon: ShieldAlert,
      accent: "#D6A85F",
    },
    {
      id: "low",
      label: "Low Risk",
      value: summaryCounts.low,
      subtitle: "Sample low-tier entries",
      icon: ShieldCheck,
      accent: "#34B38A",
    },
  ];

  const handleResetFilters = () => {
    setSearchQuery("");
    setRiskFilter("All");
  };

  const safeNumber = (value) =>
    Number.isFinite(Number(value)) ? Number(value) : null;

  const formatScore = (value) => {
    const number = safeNumber(value);
    return number === null ? "—" : number.toFixed(2);
  };

  const formatPercent = (value) => {
    const number = safeNumber(value);
    return number === null ? "—" : `${(number * 100).toFixed(0)}%`;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* HERO HEADER */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent-primary)] opacity-[0.07] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
                <Dna size={12} />
                MED-02 / MODULE 02
              </span>
              <SampleBadge label={dataSource.sourceLabel} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Mutation Intelligence
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Examine amino acid substitutions, compare illustrative escape-risk
              categories, and inspect mutation-level reference records.
            </p>
          </div>

          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] sm:flex">
            <GitBranch
              size={30}
              strokeWidth={1.4}
              className="text-[var(--accent-primary)]"
            />
          </div>
        </div>
      </div>

      <AnalysisContextBanner moduleKey="mutations" />

      {/* SUMMARY METRICS */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-secondary)]">
              Dataset overview
            </p>
            <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
              Mutation summary
            </h3>
          </div>
          <SampleBadge label="Dataset counts" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(({ id, label, value, subtitle, icon: Icon, accent }) => (
            <div
              key={id}
              className="group rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border"
                  style={{
                    color: accent,
                    borderColor: `${accent}40`,
                    backgroundColor: `${accent}12`,
                  }}
                >
                  <Icon size={18} />
                </div>
                <span className="text-[10px] font-medium text-[var(--text-muted)]">
                  {dataSource.isSampleData ? "Sample" : "Analysis"}
                </span>
              </div>

              <div className="mt-5">
                <p className="font-mono text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  {value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {label}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CHART + DETAILS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* RISK DISTRIBUTION */}
        <Panel className="p-5 xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              eyebrow="Risk overview"
              title="Mutation risk distribution"
              description="Count of dataset entries grouped by their assigned risk category."
            />
            <SampleBadge />
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 12, left: -12, bottom: 8 }}
                barCategoryGap="32%"
              >
                <CartesianGrid
                  strokeDasharray="3 5"
                  vertical={false}
                  stroke="var(--border-primary)"
                />
                <XAxis
                  dataKey="category"
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 10,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--bg-elevated)", opacity: 0.65 }}
                  formatter={(value) => [`${value} entries`, "Dataset count"]}
                  contentStyle={{
                    backgroundColor: "var(--bg-elevated)",
                    border: "1px solid var(--border-primary)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                    boxShadow: "var(--shadow-soft)",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Dataset entries"
                  radius={[7, 7, 2, 2]}
                  maxBarSize={64}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={entry.color}
                      fillOpacity={0.9}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-4">
            {chartData.map((entry) => (
              <div key={entry.category} className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-[10px] text-[var(--text-muted)]">
                  {entry.category}
                </span>
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {entry.count}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        {/* SELECTED MUTATION */}
        <Panel className="p-5 xl:col-span-5">
          <div className="mb-5">
            <SectionHeading
              eyebrow="Mutation inspection"
              title="Selected mutation"
              description="Inspect the substitution and associated reference scores."
            />
          </div>

          {selectedMutation ? (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-4">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--accent-primary)] opacity-[0.08] blur-2xl" />

                <div className="relative flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Mutation identifier
                    </p>
                    <h4 className="mt-1 font-mono text-xl font-bold text-[var(--accent-primary)]">
                      {selectedMutation.id}
                    </h4>
                  </div>
                  <RiskBadge category={selectedMutation.riskCategory} />
                </div>

                <div className="relative mt-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] font-mono text-xl font-bold text-[var(--text-primary)]">
                    {selectedMutation.refAA || "?"}
                  </div>
                  <div className="flex flex-1 items-center gap-2">
                    <div className="h-px flex-1 bg-[var(--border-primary)]" />
                    <ArrowRight
                      size={17}
                      className="shrink-0 text-[var(--accent-secondary)]"
                    />
                    <div className="h-px flex-1 bg-[var(--border-primary)]" />
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 font-mono text-xl font-bold text-[var(--accent-primary)]">
                    {selectedMutation.mutAA || "?"}
                  </div>
                </div>

                <div className="mt-2 flex justify-between text-[10px] text-[var(--text-muted)]">
                  <span>Reference amino acid</span>
                  <span>Mutant amino acid</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                    <Target size={12} />
                    <p className="text-[10px] font-medium uppercase tracking-wider">
                      Position
                    </p>
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold text-[var(--text-primary)]">
                    {selectedMutation.position ?? "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                    <Activity size={12} />
                    <p className="text-[10px] font-medium uppercase tracking-wider">
                      Escape score
                    </p>
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold text-[var(--text-primary)]">
                    {formatScore(selectedMutation.escapeRisk)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                    {formatPercent(selectedMutation.escapeRisk)}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Viability score
                  </p>
                  <p className="mt-2 font-mono text-xl font-bold text-[var(--text-primary)]">
                    {formatScore(selectedMutation.viabilityScore)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                    {formatPercent(selectedMutation.viabilityScore)}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Risk category
                  </p>
                  <div className="mt-3">
                    <RiskBadge category={selectedMutation.riskCategory} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5">
                <div className="flex items-start gap-2.5">
                  <Info size={15} className="mt-0.5 shrink-0 text-amber-500" />
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Interpretation note:{" "}
                    </span>
                    These values are illustrative reference scores. They do
                    not establish experimentally measured immune escape or
                    biological viability.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center text-center">
              <Microscope
                size={28}
                className="mb-3 text-[var(--text-muted)]"
              />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No mutation selected
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Mutation details will appear here when records are available.
              </p>
            </div>
          )}
        </Panel>
      </div>

      {/* MUTATION TABLE */}
      <Panel className="overflow-hidden">
        <div className="border-b border-[var(--border-primary)] p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <SectionHeading
              eyebrow="Data explorer"
              title="Mutation records"
              description={`${filteredMutations.length} of ${activeMutations.length} records currently displayed.`}
              action={<SampleBadge label={dataSource.sourceLabel} />}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search mutation..."
                  aria-label="Search mutations by identifier, amino acid or position"
                  className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/15 sm:w-56"
                />
              </div>

              <div
                className="flex flex-wrap rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-1"
                role="group"
                aria-label="Filter by risk category"
              >
                {RISK_FILTERS.map((category) => {
                  const active = riskFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setRiskFilter(category)}
                      aria-pressed={active}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        active
                          ? "bg-[var(--accent-primary)] text-white shadow-sm"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-primary)] bg-[var(--bg-elevated)]">
                {[
                  "Mutation",
                  "Reference",
                  "Position",
                  "Substitution",
                  "Escape score",
                  "Viability",
                  "Risk tier",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredMutations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <Search
                      size={24}
                      className="mx-auto mb-3 text-[var(--text-muted)]"
                    />
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      No matching mutation records
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Try a different search term or risk category.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <RotateCcw size={13} />
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredMutations.map((row) => {
                  const isSelected = row.id === selectedMutation?.id;

                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedId(row.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isSelected}
                      className={`cursor-pointer border-b border-[var(--border-subtle)] transition-colors last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)] ${
                        isSelected
                          ? "bg-[var(--accent-primary)]/[0.08]"
                          : "hover:bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSelected
                                ? "bg-[var(--accent-primary)]"
                                : "bg-transparent"
                            }`}
                          />
                          <span className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                            {row.id}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {row.refAA}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-[var(--text-secondary)]">
                        {row.position}
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-[var(--text-primary)]">
                          <span>{row.refAA}</span>
                          <ArrowRight size={12} className="text-[var(--text-muted)]" />
                          <span className="text-[var(--accent-primary)]">
                            {row.mutAA}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-[var(--text-primary)]">
                        {formatScore(row.escapeRisk)}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-[var(--text-primary)]">
                        {formatScore(row.viabilityScore)}
                      </td>

                      <td className="px-5 py-4">
                        <RiskBadge category={row.riskCategory} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-primary)] bg-[var(--bg-elevated)]/50 px-5 py-3">
          <p className="text-[10px] text-[var(--text-muted)]">
            Select a record to inspect its details.
          </p>
          <p className="text-[10px] text-[var(--text-muted)]">
            {filteredMutations.length} records · Frontend filters
          </p>
        </div>
      </Panel>
    </div>
  );
}

export default MutationIntelligence;
