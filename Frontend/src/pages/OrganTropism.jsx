import { useMemo, useState } from "react";
import {
  Wind,
  Activity,
  FlaskConical,
  Brain,
  Stethoscope,
  Info,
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
  nasal: { icon: Wind, barClass: "bg-red-600" },
  lung: { icon: Activity, barClass: "bg-red-600" },
  gut: { icon: FlaskConical, barClass: "bg-amber-500" },
  cns: { icon: Brain, barClass: "bg-emerald-600" },
  liver: { icon: Stethoscope, barClass: "bg-amber-500" },
};

const REFERENCE_ORGANS = tropismData?.organs ?? [];
const SAMPLE_STATUS_LABEL =
  tropismData?.dataStatus || "Illustrative Reference Data";

function SampleBadge({ label = "Illustrative Sample Data" }) {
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

  const activeOrgans = dataSource.data;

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

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Organ Tropism
            </h2>
            <SampleBadge label={dataSource.sourceLabel} />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Explore illustrative organ-level pathogen distribution patterns.
          </p>
        </div>
      </div>

      {/* Shared Analysis Context */}
      <AnalysisContextBanner moduleKey="tropism" />

      {/* 2. Organ Overview Cards */}
      <section aria-label="Organ tropism overview cards">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {activeOrgans.map((organ) => {
            const ui = ORGAN_UI_META[organ.id] || {
              icon: Activity,
              barClass: "bg-slate-500",
            };
            const Icon = ui.icon;
            const isSelected = organ.id === selectedOrgan?.id;

            return (
              <button
                key={organ.id}
                type="button"
                onClick={() => setSelectedOrganId(organ.id)}
                aria-pressed={isSelected}
                className={`w-full rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-[#2563EB] bg-[#2563EB]/[0.03] ring-2 ring-[#2563EB]/20 shadow-xs"
                    : "border-[#E5EAF0] bg-white shadow-xs hover:border-[#CBD5E1] hover:bg-[#F5F7F8]/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                      isSelected
                        ? "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#2563EB]"
                        : "border-[#E5EAF0] bg-[#F5F7F8] text-[#172B3A]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <RiskBadge category={organ.riskCategory} />
                </div>

                <div className="mt-3">
                  <p className="text-sm font-semibold text-[#172B3A]">
                    {organ.name}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-xl font-semibold text-[#172B3A]">
                      {organ.score}%
                    </span>
                    <span className="text-[11px] text-[#718096]">
                      Sample score
                    </span>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
                  <div
                    className={`h-full rounded-full ${ui.barClass}`}
                    style={{ width: `${organ.score}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Organ Distribution Chart & 4. Organ Details Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Organ Distribution Chart */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Organ Distribution Chart
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Illustrative tropism scores (%) across five host organ compartments.
              </p>
            </div>
            <SampleBadge />
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeOrgans}
                margin={{ top: 10, right: 16, left: 0, bottom: 16 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5EAF0"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={{ stroke: "#E5EAF0" }}
                  tickLine={false}
                  label={{
                    value: "Organ System",
                    position: "insideBottom",
                    offset: -10,
                    fill: "#718096",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: "Score (%)",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#718096",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  cursor={{ fill: "#F5F7F8" }}
                  formatter={(value) => [`${value}% (Sample)`, "Tropism Score"]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5EAF0",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#172B3A",
                  }}
                />
                <Bar
                  dataKey="score"
                  name="Sample Tropism Score"
                  radius={[6, 6, 0, 0]}
                  barSize={44}
                >
                  {activeOrgans.map((organ) => (
                    <Cell
                      key={organ.id}
                      fill={organ.color}
                      fillOpacity={organ.id === selectedOrgan?.id ? 1 : 0.72}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Organ Details Section */}
        <section
          aria-label="Selected organ details"
          className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Organ Details
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Click an organ card or table row to update this panel.
              </p>
            </div>
            <SampleBadge />
          </div>

          {selectedOrgan ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-white text-[#2563EB]">
                    <SelectedIcon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-medium uppercase tracking-wider text-[#718096]">
                      Selected Organ
                    </span>
                    <span className="text-base font-semibold text-[#172B3A]">
                      {selectedOrgan.name}
                    </span>
                  </div>
                </div>
                <RiskBadge category={selectedOrgan.riskCategory} />
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">
                    Illustrative Tropism Score
                  </dt>
                  <dd className="mt-1 font-mono text-lg font-semibold text-[#172B3A]">
                    {selectedOrgan.score}%
                  </dd>
                </div>

                <div className="rounded-lg border border-[#E5EAF0] bg-white p-3">
                  <dt className="text-xs text-[#718096]">Risk Category</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#172B3A]">
                    {selectedOrgan.riskCategory}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-[#E5EAF0] bg-white p-3.5 text-xs leading-relaxed text-[#718096]">
                {selectedOrgan.description}
              </div>

              <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/80 p-3 text-xs leading-relaxed text-[#718096]">
                <span className="font-medium text-[#172B3A]">
                  Illustrative Sample Data:{" "}
                </span>
                All values shown for {selectedOrgan.name} are static placeholder
                metrics for interface demonstration and do not represent a clinical
                or biological conclusion.
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#718096]">
              No organ tropism records available.
            </p>
          )}
        </section>
      </div>

      {/* 5. Organ Comparison Table */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Organ Comparison Table
            </h3>
            <p className="mt-0.5 text-xs text-[#718096]">
              Illustrative sample values across all five compartments.
            </p>
          </div>
          <SampleBadge />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5EAF0] bg-[#F5F7F8] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                <th className="px-5 py-3">Organ</th>
                <th className="px-5 py-3">Tropism Score</th>
                <th className="px-5 py-3">Risk Category</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {activeOrgans.map((organ) => {
                const isSelected = organ.id === selectedOrgan?.id;
                return (
                  <tr
                    key={organ.id}
                    onClick={() => setSelectedOrganId(organ.id)}
                    aria-selected={isSelected}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-[#2563EB]/8" : "hover:bg-[#F5F7F8]/70"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? "bg-[#2563EB]" : "bg-transparent"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{organ.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#172B3A]">
                      {organ.score}%
                    </td>
                    <td className="px-5 py-3.5">
                      <RiskBadge category={organ.riskCategory} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#718096]">
                      {organ.status}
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

export default OrganTropism;
