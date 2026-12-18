import { useMemo, useState } from "react";
import {
  GitBranch,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Search,
  Info,
  ArrowRight,
  RotateCcw,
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

function SampleBadge({ label = "Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function RiskBadge({ category }) {
  const styles = {
    High: "bg-red-50 text-red-700 border-red-200",
    Moderate: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[category] || "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {category}
    </span>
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

  const activeMutations = dataSource.data;

  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(
    activeMutations[0]?.id ?? ""
  );

  const summaryCounts = useMemo(() => {
    const high = activeMutations.filter((m) => m.riskCategory === "High").length;
    const moderate = activeMutations.filter(
      (m) => m.riskCategory === "Moderate"
    ).length;
    const low = activeMutations.filter((m) => m.riskCategory === "Low").length;
    return {
      total: activeMutations.length,
      high,
      moderate,
      low,
    };
  }, [activeMutations]);

  const chartData = useMemo(
    () => [
      { category: "Low Risk", count: summaryCounts.low, color: "#10B981" },
      {
        category: "Moderate Risk",
        count: summaryCounts.moderate,
        color: "#D97706",
      },
      { category: "High Risk", count: summaryCounts.high, color: "#DC2626" },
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
        item.id.toLowerCase().includes(query) ||
        item.refAA.toLowerCase().includes(query) ||
        item.mutAA.toLowerCase().includes(query) ||
        String(item.position).includes(query)
      );
    });
  }, [activeMutations, searchQuery, riskFilter]);

  const selectedMutation = useMemo(
    () =>
      activeMutations.find((item) => item.id === selectedId) ||
      activeMutations[0],
    [activeMutations, selectedId]
  );

  const summaryCards = [
    {
      id: "total",
      label: "Total Mutations Detected",
      value: summaryCounts.total,
      subtitle: "Demo dataset entries",
      icon: GitBranch,
      iconColor: "text-[#2563EB]",
    },
    {
      id: "high",
      label: "High Escape Risk",
      value: summaryCounts.high,
      subtitle: "Sample high-tier loci",
      icon: AlertTriangle,
      iconColor: "text-red-600",
    },
    {
      id: "moderate",
      label: "Moderate Escape Risk",
      value: summaryCounts.moderate,
      subtitle: "Sample moderate-tier loci",
      icon: ShieldAlert,
      iconColor: "text-amber-600",
    },
    {
      id: "low",
      label: "Low Escape Risk",
      value: summaryCounts.low,
      subtitle: "Sample low-tier loci",
      icon: ShieldCheck,
      iconColor: "text-emerald-600",
    },
  ];

  const handleResetFilters = () => {
    setSearchQuery("");
    setRiskFilter("All");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Mutation Intelligence
            </h2>
            <SampleBadge label={dataSource.sourceLabel} />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Explore mutation-level risk, immune escape potential and pathogen viability.
          </p>
        </div>
      </div>

      {/* Shared Analysis Context */}
      <AnalysisContextBanner moduleKey="mutations" />

      {/* Summary Cards */}
      <section aria-label="Mutation summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(({ id, label, value, subtitle, icon: Icon, iconColor }) => (
            <div
              key={id}
              className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] ${iconColor}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <SampleBadge label="Demo Data" />
              </div>

              <div className="mt-4">
                <p className="text-2xl font-semibold tracking-tight text-[#172B3A]">
                  {value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#172B3A]">
                  {label}
                </p>
                <p className="mt-0.5 text-xs text-[#718096]">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Chart + Details Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mutation Risk Distribution Chart */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Mutation Risk Distribution
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Illustrative breakdown across Low, Moderate, and High escape-risk tiers.
              </p>
            </div>
            <SampleBadge label="Illustrative Sample Data" />
          </div>

          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5EAF0"
                />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={{ stroke: "#E5EAF0" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F5F7F8" }}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5EAF0",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#172B3A",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Sample Mutations"
                  radius={[6, 6, 0, 0]}
                  barSize={48}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Mutation Details Panel */}
        <section
          aria-label="Selected mutation details"
          className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Mutation Details
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Select any row in the table below to inspect sample values.
              </p>
            </div>
            <SampleBadge />
          </div>

          {selectedMutation ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] px-4 py-3">
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-[#718096]">
                    Mutation Identifier
                  </span>
                  <span className="font-mono text-base font-semibold text-[#2563EB]">
                    {selectedMutation.id}
                  </span>
                </div>
                <RiskBadge category={selectedMutation.riskCategory} />
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">Substitution</dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#172B3A]">
                    <span>{selectedMutation.refAA}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#718096]" aria-hidden="true" />
                    <span>{selectedMutation.mutAA}</span>
                  </dd>
                </div>

                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">Position</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-[#172B3A]">
                    {selectedMutation.position}
                  </dd>
                </div>

                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">Sample Escape Risk</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-[#172B3A]">
                    {(selectedMutation.escapeRisk * 100).toFixed(0)}%{" "}
                    <span className="text-xs font-normal text-[#718096]">
                      ({selectedMutation.escapeRisk.toFixed(2)})
                    </span>
                  </dd>
                </div>

                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">Sample Viability Score</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-[#172B3A]">
                    {(selectedMutation.viabilityScore * 100).toFixed(0)}%{" "}
                    <span className="text-xs font-normal text-[#718096]">
                      ({selectedMutation.viabilityScore.toFixed(2)})
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/70 p-3 text-xs leading-relaxed text-[#718096]">
                <span className="font-medium text-[#172B3A]">Illustrative Note: </span>
                The scores and substitution metrics shown above for{" "}
                <span className="font-mono font-medium text-[#172B3A]">
                  {selectedMutation.id}
                </span>{" "}
                are static sample data for UI demonstration and do not represent actual biological predictions.
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#718096]">
              No mutation records available to inspect.
            </p>
          )}
        </section>
      </div>

      {/* Filters + Mutation Results Table */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white shadow-xs">
        <div className="flex flex-col gap-4 border-b border-[#E5EAF0] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#172B3A]">
                Mutation Results
              </h3>
              <SampleBadge label="Sample Data — Not Biological Predictions" />
            </div>
            <p className="mt-0.5 text-xs text-[#718096]">
              Showing {filteredMutations.length} of {activeMutations.length}{" "}
              {dataSource.isSampleData ? "illustrative reference" : "analysis"} entries. Click a row to inspect details.
            </p>
          </div>

          {/* Frontend-only Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#718096]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID or amino acid..."
                aria-label="Search mutations by identifier or amino acid"
                className="w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/50 py-1.5 pl-8 pr-3 text-xs text-[#172B3A] placeholder:text-[#718096] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 sm:w-56"
              />
            </div>

            <div
              className="inline-flex rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] p-0.5"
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
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-white text-[#2563EB] shadow-xs"
                        : "text-[#718096] hover:text-[#172B3A]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5EAF0] bg-[#F5F7F8] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                <th className="px-5 py-3">Mutation ID</th>
                <th className="px-5 py-3">Reference Amino Acid</th>
                <th className="px-5 py-3">Position</th>
                <th className="px-5 py-3">Mutant Amino Acid</th>
                <th className="px-5 py-3">Immune Escape Risk</th>
                <th className="px-5 py-3">Viability Score</th>
                <th className="px-5 py-3">Risk Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {filteredMutations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center">
                    <p className="text-sm font-medium text-[#172B3A]">
                      No sample mutations match your current filters.
                    </p>
                    <p className="mt-1 text-xs text-[#718096]">
                      Try clearing the search query or selecting &ldquo;All&rdquo; risk categories.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A] transition-colors hover:bg-[#F5F7F8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#718096]" aria-hidden="true" />
                      <span>Reset Filters</span>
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
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#2563EB]/8"
                          : "hover:bg-[#F5F7F8]/70"
                      }`}
                      aria-selected={isSelected}
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#2563EB]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isSelected ? "bg-[#2563EB]" : "bg-transparent"
                            }`}
                            aria-hidden="true"
                          />
                          <span>{row.id}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-medium text-[#172B3A]">
                        {row.refAA}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#718096]">
                        {row.position}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-medium text-[#172B3A]">
                        {row.mutAA}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#172B3A]">
                        {row.escapeRisk.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#172B3A]">
                        {row.viabilityScore.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5">
                        <RiskBadge category={row.riskCategory} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default MutationIntelligence;
