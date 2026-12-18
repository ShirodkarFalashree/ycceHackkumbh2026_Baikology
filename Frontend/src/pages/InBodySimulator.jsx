import { useMemo, useState } from "react";
import {
  Activity,
  Play,
  Info,
  CheckCircle2,
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import simulatorData from "../data/simulator.json";
import AnalysisContextBanner from "../components/common/AnalysisContextBanner";
import { useAnalysis } from "../hooks/useAnalysis";
import { resolveModuleDataSource } from "../utils/formatters";

const DURATIONS = simulatorData?.durations ?? [7, 14, 21, 28];
const COMPARTMENTS = simulatorData?.compartments ?? [];
const REFERENCE_SERIES = simulatorData?.timeSeries ?? [];
const DEFAULT_INITIAL_LOAD = simulatorData?.defaultInitialLoad ?? "100";
const DEFAULT_SELECTED_COMPARTMENTS =
  simulatorData?.defaultSelectedCompartments ?? ["nasal", "lung", "gut"];
const SAMPLE_STATUS_LABEL =
  simulatorData?.dataStatus || "Illustrative Reference Data";

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function TrendBadge({ trend }) {
  if (trend === "Increasing") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
        <TrendingUp className="h-3 w-3" aria-hidden="true" />
        Increasing
      </span>
    );
  }
  if (trend === "Decreasing") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
        <TrendingDown className="h-3 w-3" aria-hidden="true" />
        Decreasing
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
      <Minus className="h-3 w-3" aria-hidden="true" />
      Stable
    </span>
  );
}

function InBodySimulator() {
  const { selectedAnalysis } = useAnalysis();
  const dataSource = useMemo(
    () =>
      resolveModuleDataSource({
        selectedAnalysis,
        resultKey: "simulation",
        sampleData: REFERENCE_SERIES,
        sampleLabel: SAMPLE_STATUS_LABEL,
      }),
    [selectedAnalysis]
  );

  const activeSeries = dataSource.data;

  const [duration, setDuration] = useState(DURATIONS[1] ?? 14);
  const [initialLoad, setInitialLoad] = useState(DEFAULT_INITIAL_LOAD);
  const [selectedCompartments, setSelectedCompartments] = useState(
    DEFAULT_SELECTED_COMPARTMENTS
  );
  const [demoConfirmed, setDemoConfirmed] = useState(false);

  const visibleSeries = useMemo(
    () => activeSeries.filter((point) => point.day <= duration),
    [activeSeries, duration]
  );

  const latestPoint =
    visibleSeries[visibleSeries.length - 1] || activeSeries[0];

  const toggleCompartment = (id) => {
    setSelectedCompartments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setDemoConfirmed(false);
  };

  const handleDurationChange = (days) => {
    setDuration(days);
    setDemoConfirmed(false);
  };

  const handleRunSimulation = () => {
    setDemoConfirmed(true);
  };

  const selectedNames = COMPARTMENTS.filter((c) =>
    selectedCompartments.includes(c.id)
  ).map((c) => c.name);

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              In-Body Simulator
            </h2>
            <SampleBadge label={dataSource.sourceLabel} />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Visualize illustrative pathogen-load trends across body compartments.
          </p>
        </div>
      </div>

      {/* Shared Analysis Context */}
      <AnalysisContextBanner moduleKey="simulation" />

      {/* 2. Simulation Configuration Panel + 5. Simulation Information Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Simulation Configuration Panel */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Simulation Configuration
                </h3>
                <p className="text-xs text-[#718096]">
                  UI-only parameters for inspecting the illustrative compartment curves.
                </p>
              </div>
            </div>
            <SampleBadge label="UI Preview Controls" />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Duration Selector */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[#172B3A]">
                Simulation Duration
              </span>
              <div
                className="inline-flex w-full rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] p-1"
                role="group"
                aria-label="Simulation duration"
              >
                {DURATIONS.map((days) => {
                  const active = duration === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      onClick={() => handleDurationChange(days)}
                      className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-white text-[#2563EB] shadow-xs"
                          : "text-[#718096] hover:text-[#172B3A]"
                      }`}
                    >
                      {days} Days
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Initial Load Input */}
            <div>
              <label
                htmlFor="initial-load-input"
                className="mb-2 block text-xs font-medium text-[#172B3A]"
              >
                Initial Load{" "}
                <span className="font-normal text-[#718096]">
                  (illustrative relative units)
                </span>
              </label>
              <input
                id="initial-load-input"
                type="number"
                min="1"
                step="10"
                value={initialLoad}
                onChange={(e) => {
                  setInitialLoad(e.target.value);
                  setDemoConfirmed(false);
                }}
                className="w-full rounded-lg border border-[#E5EAF0] bg-white px-3 py-1.5 font-mono text-sm text-[#172B3A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>

          {/* Compartment Selector */}
          <div className="mt-5">
            <span className="mb-2 block text-xs font-medium text-[#172B3A]">
              Compartment Selector
            </span>
            <div className="flex flex-wrap gap-2">
              {COMPARTMENTS.map((comp) => {
                const isSelected = selectedCompartments.includes(comp.id);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => toggleCompartment(comp.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-[#2563EB] bg-[#2563EB]/8 text-[#172B3A]"
                        : "border-[#E5EAF0] bg-white text-[#718096] hover:bg-[#F5F7F8] hover:text-[#172B3A]"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: isSelected ? comp.color : "#CBD5E1",
                      }}
                      aria-hidden="true"
                    />
                    <span>{comp.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Run Button & Demo Confirmation */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF0] pt-4">
            <p className="text-xs text-[#718096]">
              Selected compartments control which sample curves are displayed below.
            </p>
            <button
              type="button"
              onClick={handleRunSimulation}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run Simulation</span>
            </button>
          </div>

          {demoConfirmed && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/8 px-4 py-2.5 text-xs font-medium text-[#172B3A]"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
              <span>
                Demo simulation view updated (UI preview only — no ODE solver executed). Showing illustrative reference curves for{" "}
                {duration} days ({selectedNames.length > 0 ? selectedNames.join(", ") : "no compartments selected"}).
              </span>
            </div>
          )}
        </section>

        {/* Simulation Information Panel */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5EAF0] pb-4">
            <h3 className="text-base font-semibold text-[#172B3A]">
              Simulation Information
            </h3>
            <SampleBadge />
          </div>

          <dl className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 px-3 py-2.5 text-xs">
              <dt className="text-[#718096]">Simulation Duration</dt>
              <dd className="font-mono font-semibold text-[#172B3A]">
                {duration} Days
              </dd>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 px-3 py-2.5 text-xs">
              <dt className="text-[#718096]">Data Status</dt>
              <dd className="font-medium text-[#172B3A]">
                Illustrative Sample Data
              </dd>
            </div>

            <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 px-3 py-2.5 text-xs">
              <dt className="text-[#718096]">Selected Compartments</dt>
              <dd className="mt-1 font-medium text-[#172B3A]">
                {selectedNames.length > 0
                  ? selectedNames.join(", ")
                  : "None selected"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/80 p-3 text-xs leading-relaxed text-[#718096]">
            <span className="font-medium text-[#172B3A]">Backend Integration Note: </span>
            Real compartment dynamics and time-course simulation results will be
            supplied by the backend ODE model in a future integration phase.
          </div>
        </section>
      </div>

      {/* 3. Pathogen Load Over Time Chart */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Pathogen Load Over Time
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Static illustrative curves across {duration} days — not actual biological predictions.
              </p>
            </div>
          </div>
          <SampleBadge />
        </div>

        {selectedCompartments.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-center">
            <p className="text-sm text-[#718096]">
              Select at least one compartment above to display illustrative load curves.
            </p>
          </div>
        ) : (
          <div className="mt-5 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={visibleSeries}
                margin={{ top: 10, right: 20, left: 6, bottom: 18 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={{ stroke: "#E5EAF0" }}
                  tickLine={false}
                  label={{
                    value: "Time (Days)",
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
                    value: "Illustrative Relative Pathogen Load",
                    angle: -90,
                    position: "insideLeft",
                    offset: 4,
                    style: { textAnchor: "middle" },
                    fill: "#718096",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  labelFormatter={(day) => `Day ${day} (Sample)`}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5EAF0",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#172B3A",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                {COMPARTMENTS.filter((comp) =>
                  selectedCompartments.includes(comp.id)
                ).map((comp) => (
                  <Line
                    key={comp.id}
                    type="monotone"
                    dataKey={comp.id}
                    name={`${comp.name} (Sample)`}
                    stroke={comp.color}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 4. Compartment Summary Cards */}
      <section aria-label="Compartment summary cards">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#172B3A]">
            Compartment Summary
          </h3>
          <SampleBadge />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COMPARTMENTS.map((comp) => {
            const currentLoad = latestPoint ? latestPoint[comp.id] : "—";
            const isActive = selectedCompartments.includes(comp.id);

            return (
              <div
                key={comp.id}
                className={`rounded-xl border bg-white p-4 shadow-xs transition-colors ${
                  isActive ? "border-[#E5EAF0]" : "border-[#E5EAF0] opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: comp.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-[#172B3A]">
                      {comp.name}
                    </span>
                  </div>
                  <TrendBadge trend={comp.trend} />
                </div>

                <div className="mt-3">
                  <p className="text-[11px] text-[#718096]">
                    Illustrative Load (Day {latestPoint?.day ?? 0})
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-semibold text-[#172B3A]">
                    {currentLoad}{" "}
                    <span className="text-xs font-normal text-[#718096]">
                      rel. units
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default InBodySimulator;
