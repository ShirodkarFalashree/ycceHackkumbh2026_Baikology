
import { useMemo, useState } from "react";
import {
  Wind,
  Activity,
  FlaskConical,
  Brain,
  Stethoscope,
  Info,
  ArrowUpRight,
  Dna,
  ChevronRight,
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

import tropismData from "../data/tropism.json";
import AnalysisContextBanner from "../components/common/AnalysisContextBanner";
import { useAnalysis } from "../hooks/useAnalysis";
import { resolveModuleDataSource } from "../utils/formatters";

const ORGAN_UI_META = {
  nasal: { icon: Wind, accent: "#60A5FA" },
  lung: { icon: Activity, accent: "#38BDF8" },
  gut: { icon: FlaskConical, accent: "#D6A85F" },
  cns: { icon: Brain, accent: "#34B38A" },
  liver: { icon: Stethoscope, accent: "#B69AE8" },
};

const REFERENCE_ORGANS = tropismData?.organs ?? [];
const SAMPLE_STATUS_LABEL =
  tropismData?.dataStatus || "Illustrative Reference Data";

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[var(--text-muted)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-warning,#D6A85F)]" />
      {label}
    </span>
  );
}

function RiskBadge({ category }) {
  const styles = {
    High: "border-red-500/25 bg-red-500/10 text-red-500",
    Moderate: "border-amber-500/25 bg-amber-500/10 text-amber-500",
    Low: "border-emerald-500/25 bg-emerald-500/10 text-emerald-500",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        styles[category] ||
        "border-[var(--border-primary)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
      }`}
    >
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

function OrganTropism() {
  const { selectedAnalysis } = useAnalysis();

  const dataSource = useMemo(
    () =>
      resolveModuleDataSource({
        selectedAnalysis,
        resultKey: "tropism",
        sampleData: REFERENCE_ORGANS,
        sampleLabel: SAMPLE_STATUS_LABEL,
      }),
    [selectedAnalysis]
  );

  const activeOrgans = dataSource.data ?? [];

  const [selectedOrganId, setSelectedOrganId] = useState(
    activeOrgans[0]?.id ?? ""
  );

  const selectedOrgan = useMemo(
    () =>
      activeOrgans.find((organ) => organ.id === selectedOrganId) ||
      activeOrgans[0],
    [activeOrgans, selectedOrganId]
  );

  const SelectedIcon = ORGAN_UI_META[selectedOrgan?.id]?.icon || Activity;
  const selectedMeta = ORGAN_UI_META[selectedOrgan?.id];

  const chartData = activeOrgans.map((organ) => ({
    ...organ,
    chartColor:
      ORGAN_UI_META[organ.id]?.accent || organ.color || "#829477",
  }));

  return (
    <div className="space-y-6 pb-8">
      {/* PAGE HEADER */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent-primary)] opacity-[0.07] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
                <Dna size={12} />
                MED-02 / MODULE 04
              </span>
              <SampleBadge label={dataSource.sourceLabel} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Organ Tropism
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Explore illustrative organ-level distribution patterns and
              compare relative scores across host organ compartments.
            </p>
          </div>

          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] sm:flex">
            <Activity
              size={30}
              strokeWidth={1.4}
              className="text-[var(--accent-primary)]"
            />
          </div>
        </div>
      </div>

      <AnalysisContextBanner moduleKey="tropism" />

      {/* ORGAN OVERVIEW */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-secondary)]">
              Compartment overview
            </p>
            <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
              Explore organ systems
            </h3>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {activeOrgans.length} compartments
          </span>
        </div>

        {activeOrgans.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {activeOrgans.map((organ, index) => {
              const meta = ORGAN_UI_META[organ.id] || {
                icon: Activity,
                accent: "#829477",
              };
              const Icon = meta.icon;
              const isSelected = organ.id === selectedOrgan?.id;
              const score = Math.max(0, Math.min(100, Number(organ.score) || 0));

              return (
                <button
                  key={organ.id}
                  type="button"
                  onClick={() => setSelectedOrganId(organ.id)}
                  aria-pressed={isSelected}
                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-[var(--accent-primary)] bg-[var(--bg-elevated)] shadow-md"
                      : "border-[var(--border-primary)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--accent-secondary)]"
                  }`}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px] opacity-0 transition-opacity"
                    style={{
                      backgroundColor: meta.accent,
                      opacity: isSelected ? 1 : 0,
                    }}
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        color: meta.accent,
                        borderColor: `${meta.accent}40`,
                        backgroundColor: `${meta.accent}12`,
                      }}
                    >
                      <Icon size={19} strokeWidth={1.8} />
                    </div>

                    <RiskBadge category={organ.riskCategory} />
                  </div>

                  <div className="mt-5">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {organ.name}
                    </p>
                    <div className="mt-1 flex items-end justify-between gap-2">
                      <span className="font-mono text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                        {organ.score}
                        <span className="ml-0.5 text-sm text-[var(--text-muted)]">
                          %
                        </span>
                      </span>
                      <span className="pb-1 text-[10px] text-[var(--text-muted)]">
                        Sample score
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${score}%`,
                        backgroundColor: meta.accent,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {isSelected ? "Currently selected" : `Compartment 0${index + 1}`}
                    </span>
                    <ChevronRight
                      size={14}
                      className={`transition-transform ${
                        isSelected
                          ? "translate-x-0.5 text-[var(--accent-primary)]"
                          : "text-[var(--text-muted)] group-hover:translate-x-0.5"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <Panel className="p-8 text-center">
            <p className="text-sm text-[var(--text-muted)]">
              No organ tropism records available.
            </p>
          </Panel>
        )}
      </div>

      {/* CHART + DETAILS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* DISTRIBUTION CHART */}
        <Panel className="p-5 xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              eyebrow="Visual analysis"
              title="Organ distribution"
              description="Illustrative scores across available organ compartments."
            />
            <SampleBadge />
          </div>

          <div className="h-[290px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 12, right: 12, left: -12, bottom: 12 }}
                  barCategoryGap="28%"
                >
                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="var(--border-primary)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{
                      fill: "var(--text-muted)",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 20, 40, 60, 80, 100]}
                    tick={{
                      fill: "var(--text-muted)",
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--bg-elevated)", opacity: 0.65 }}
                    formatter={(value) => [
                      `${value}% · Illustrative`,
                      "Tropism score",
                    ]}
                    contentStyle={{
                      backgroundColor: "var(--bg-elevated)",
                      border: "1px solid var(--border-primary)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "var(--text-primary)",
                      boxShadow: "var(--shadow-soft)",
                    }}
                    labelStyle={{
                      color: "var(--text-primary)",
                      fontWeight: 600,
                      marginBottom: 4,
                    }}
                  />
                  <Bar
                    dataKey="score"
                    name="Illustrative score"
                    radius={[7, 7, 2, 2]}
                    maxBarSize={54}
                  >
                    {chartData.map((organ) => (
                      <Cell
                        key={organ.id}
                        fill={organ.chartColor}
                        fillOpacity={
                          organ.id === selectedOrgan?.id ? 1 : 0.58
                        }
                        stroke={
                          organ.id === selectedOrgan?.id
                            ? organ.chartColor
                            : "transparent"
                        }
                        strokeWidth={2}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                No chart data available.
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              Selected compartment highlighted
            </div>
            <span className="text-[10px] text-[var(--text-muted)]">
              Scale: 0–100 · Sample values
            </span>
          </div>
        </Panel>

        {/* ORGAN DETAILS */}
        <Panel className="p-5 xl:col-span-5">
          <div className="mb-5">
            <SectionHeading
              eyebrow="Selected compartment"
              title="Organ intelligence"
              description="Details for the currently selected organ system."
            />
          </div>

          {selectedOrgan ? (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-4">
                <div
                  className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-10 blur-2xl"
                  style={{
                    backgroundColor: selectedMeta?.accent || "#829477",
                  }}
                />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl border"
                      style={{
                        color: selectedMeta?.accent || "#829477",
                        borderColor: `${selectedMeta?.accent || "#829477"}40`,
                        backgroundColor: `${selectedMeta?.accent || "#829477"}12`,
                      }}
                    >
                      <SelectedIcon size={21} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Active compartment
                      </p>
                      <h4 className="mt-0.5 text-lg font-bold text-[var(--text-primary)]">
                        {selectedOrgan.name}
                      </h4>
                    </div>
                  </div>
                  <RiskBadge category={selectedOrgan.riskCategory} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Sample score
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-[var(--text-primary)]">
                    {selectedOrgan.score}
                    <span className="text-sm text-[var(--text-muted)]">%</span>
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-elevated)] p-3.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    Risk category
                  </p>
                  <div className="mt-3">
                    <RiskBadge category={selectedOrgan.riskCategory} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-primary)] p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Info
                    size={14}
                    className="text-[var(--accent-secondary)]"
                  />
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Compartment description
                  </p>
                </div>
                <p className="text-xs leading-[1.8] text-[var(--text-secondary)]">
                  {selectedOrgan.description || "No description available."}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5">
                <div className="flex items-start gap-2.5">
                  <Info
                    size={15}
                    className="mt-0.5 shrink-0 text-amber-500"
                  />
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Data limitation:{" "}
                    </span>
                    The displayed values are static illustrative metrics.
                    They do not establish actual tissue tropism, organ damage,
                    or clinical risk.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center text-center">
              <Activity
                size={28}
                className="mb-3 text-[var(--text-muted)]"
              />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No compartment selected
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Select an organ to inspect its details.
              </p>
            </div>
          )}
        </Panel>
      </div>

      {/* COMPARISON TABLE */}
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-primary)] p-5">
          <SectionHeading
            eyebrow="Comparative overview"
            title="Compartment comparison"
            description="Side-by-side view of the available illustrative records."
          />
          <SampleBadge />
        </div>

        {activeOrgans.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-primary)] bg-[var(--bg-elevated)]">
                  {["Organ system", "Sample score", "Risk category", "Record status", ""].map(
                    (heading, index) => (
                      <th
                        key={index}
                        className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {activeOrgans.map((organ) => {
                  const isSelected = organ.id === selectedOrgan?.id;
                  const meta = ORGAN_UI_META[organ.id] || {
                    icon: Activity,
                    accent: "#829477",
                  };
                  const Icon = meta.icon;

                  return (
                    <tr
                      key={organ.id}
                      onClick={() => setSelectedOrganId(organ.id)}
                      aria-selected={isSelected}
                      className={`cursor-pointer border-b border-[var(--border-subtle)] transition-colors last:border-0 ${
                        isSelected
                          ? "bg-[var(--accent-primary)]/[0.07]"
                          : "hover:bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{
                              color: meta.accent,
                              backgroundColor: `${meta.accent}15`,
                            }}
                          >
                            <Icon size={15} />
                          </div>
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {organ.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                          {organ.score}%
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <RiskBadge category={organ.riskCategory} />
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs text-[var(--text-secondary)]">
                          {organ.status || "Reference record"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <ArrowUpRight
                          size={15}
                          className={
                            isSelected
                              ? "text-[var(--accent-primary)]"
                              : "text-[var(--text-muted)]"
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-sm text-[var(--text-muted)]">
            No comparison records available.
          </p>
        )}

        <div className="border-t border-[var(--border-primary)] bg-[var(--bg-elevated)]/50 px-5 py-3">
          <p className="text-[10px] leading-relaxed text-[var(--text-muted)]">
            All displayed scores and risk labels are illustrative interface
            data. They should not be interpreted as experimentally validated
            measurements or medical conclusions.
          </p>
        </div>
      </Panel>
    </div>
  );
}

export default OrganTropism;
