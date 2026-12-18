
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
  Clock3,
  Layers3,
  FlaskConical,
  RotateCcw,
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
    <span
      className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-semibold tracking-wide"
      style={{
        background: "var(--bg-elevated)",
        borderColor: "var(--border-primary)",
        color: "var(--text-muted)",
      }}
    >
      <Info className="h-3 w-3" />
      {label}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${className}`}
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-primary)",
        boxShadow: "var(--shadow-soft)",
      }}
    >
      {children}
    </section>
  );
}

function SectionHeading({ icon: Icon, eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
          style={{
            background: "var(--bg-elevated)",
            borderColor: "var(--border-primary)",
            color: "var(--accent-primary)",
          }}
        >
          <Icon className="h-[18px] w-[18px]" />
        </div>

        <div>
          <p
            className="text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: "var(--text-muted)" }}
          >
            {eyebrow}
          </p>
          <h3
            className="mt-1 text-base font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {title}
          </h3>
          <p
            className="mt-1 text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {description}
          </p>
        </div>
      </div>

      {action}
    </div>
  );
}

function TrendBadge({ trend }) {
  const config = {
    Increasing: {
      icon: TrendingUp,
      color: "var(--status-danger)",
    },
    Decreasing: {
      icon: TrendingDown,
      color: "var(--status-success)",
    },
    Stable: {
      icon: Minus,
      color: "var(--status-warning)",
    },
  };

  const current = config[trend] || config.Stable;
  const Icon = current.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-semibold"
      style={{
        background: "var(--bg-elevated)",
        borderColor: "var(--border-primary)",
        color: current.color,
      }}
    >
      <Icon className="h-3 w-3" />
      {trend || "Stable"}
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
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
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

  const handleReset = () => {
    setDuration(DURATIONS[1] ?? 14);
    setInitialLoad(DEFAULT_INITIAL_LOAD);
    setSelectedCompartments(DEFAULT_SELECTED_COMPARTMENTS);
    setDemoConfirmed(false);
  };

  const selectedNames = COMPARTMENTS.filter((c) =>
    selectedCompartments.includes(c.id)
  ).map((c) => c.name);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">

      {/* HERO */}
      <section
        className="relative overflow-hidden rounded-2xl border p-6 sm:p-8"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--border-primary)",
        }}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full blur-3xl opacity-10"
          style={{ background: "var(--accent-primary)" }}
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className="rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{
                  background: "var(--bg-elevated)",
                  color: "var(--accent-primary)",
                }}
              >
                MED-02 / Simulation
              </span>
              <SampleBadge label={dataSource.sourceLabel} />
            </div>

            <h2
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              In-Body <span style={{ color: "var(--accent-primary)" }}>Simulator</span>
            </h2>

            <p
              className="mt-3 max-w-xl text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore illustrative time-course patterns across selected
              biological compartments using configurable visualization controls.
            </p>
          </div>

          <div
            className="flex min-w-[190px] items-center gap-3 rounded-xl border p-4"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-primary)",
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                background: "var(--bg-surface)",
                color: "var(--accent-primary)",
              }}
            >
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Simulation engine
              </p>
              <p
                className="mt-0.5 text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Reference Preview
              </p>
            </div>
          </div>
        </div>
      </section>

      <AnalysisContextBanner moduleKey="simulation" />

      {/* CONFIGURATION + INFORMATION */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        <Panel className="xl:col-span-8">
          <SectionHeading
            icon={SlidersHorizontal}
            eyebrow="Simulation controls"
            title="Configure your simulation view"
            description="Adjust display parameters and choose which reference curves to inspect."
            action={<SampleBadge label="UI Preview Controls" />}
          />

          {/* Duration */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Time horizon
                </label>
                <Clock3
                  className="h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
              </div>

              <div
                className="flex rounded-xl border p-1.5"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-primary)",
                }}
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
                      aria-pressed={active}
                      className="flex-1 rounded-lg py-2.5 text-xs font-semibold transition-all"
                      style={{
                        background: active
                          ? "var(--accent-primary)"
                          : "transparent",
                        color: active
                          ? "var(--accent-contrast)"
                          : "var(--text-secondary)",
                        boxShadow: active ? "var(--shadow-soft)" : "none",
                      }}
                    >
                      {days}d
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Initial Load */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label
                  htmlFor="initial-load-input"
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Initial load
                </label>
                <span
                  className="text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Relative units
                </span>
              </div>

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
                className="w-full rounded-xl border px-4 py-3 font-mono text-sm outline-none transition-all focus:ring-2"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-primary)",
                  color: "var(--text-primary)",
                  "--tw-ring-color": "var(--accent-primary)",
                }}
              />

              <p
                className="mt-2 text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                Display parameter only. Does not rescale reference data.
              </p>
            </div>
          </div>

          {/* Compartments */}
          <div
            className="mt-6 border-t pt-5"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <label
                className="text-xs font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Biological compartments
              </label>
              <span
                className="text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                {selectedCompartments.length} selected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {COMPARTMENTS.map((comp) => {
                const active = selectedCompartments.includes(comp.id);

                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => toggleCompartment(comp.id)}
                    aria-pressed={active}
                    className="flex items-center gap-2 rounded-xl border px-3 py-3 text-left transition-all"
                    style={{
                      background: active
                        ? "var(--bg-elevated)"
                        : "transparent",
                      borderColor: active
                        ? "var(--accent-primary)"
                        : "var(--border-primary)",
                      color: active
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                    }}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: active
                          ? comp.color
                          : "var(--text-muted)",
                      }}
                    />
                    <span className="truncate text-xs font-semibold">
                      {comp.name}
                    </span>
                    {active && (
                      <CheckCircle2
                        className="ml-auto h-3.5 w-3.5 shrink-0"
                        style={{ color: "var(--accent-primary)" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div
            className="mt-6 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <p
              className="max-w-sm text-xs leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Controls update the displayed reference curves only.
              No biological simulation is executed.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-primary)",
                  color: "var(--text-secondary)",
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={handleRunSimulation}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-all hover:brightness-110"
                style={{
                  background: "var(--accent-primary)",
                  color: "var(--accent-contrast)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <Play className="h-3.5 w-3.5" />
                Update preview
              </button>
            </div>
          </div>

          {demoConfirmed && (
            <div
              role="status"
              className="mt-4 flex items-start gap-3 rounded-xl border p-4"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--border-primary)",
              }}
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: "var(--status-success)" }}
              />
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Reference preview updated for {duration} days.
                Displaying {selectedNames.length > 0
                  ? selectedNames.join(", ")
                  : "no selected compartments"}.
                This is a UI preview, not an executed ODE simulation.
              </p>
            </div>
          )}
        </Panel>

        {/* INFORMATION */}
        <Panel className="xl:col-span-4">
          <SectionHeading
            icon={Layers3}
            eyebrow="Current setup"
            title="Simulation information"
            description="A snapshot of the selected visualization parameters."
            action={<SampleBadge />}
          />

          <div className="mt-5 space-y-3">
            {[
              {
                label: "Time horizon",
                value: `${duration} Days`,
                icon: Clock3,
              },
              {
                label: "Initial load input",
                value: initialLoad || "Not set",
                icon: Activity,
              },
              {
                label: "Compartments",
                value: `${selectedCompartments.length} / ${COMPARTMENTS.length}`,
                icon: Layers3,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
                  style={{
                    background: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className="h-4 w-4"
                      style={{ color: "var(--accent-primary)" }}
                    />
                    <span
                      className="text-xs"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.value}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className="mt-5 rounded-xl border p-4"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-primary)",
            }}
          >
            <div className="flex items-center gap-2">
              <Info
                className="h-4 w-4"
                style={{ color: "var(--accent-primary)" }}
              />
              <span
                className="text-xs font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Integration status
              </span>
            </div>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Real compartment dynamics will require a validated backend
              model. Current data represents illustrative reference curves.
            </p>
          </div>
        </Panel>
      </div>

      {/* TIME SERIES CHART */}
      <Panel>
        <SectionHeading
          icon={Activity}
          eyebrow="Time-course visualization"
          title="Compartment trajectories"
          description={`Illustrative reference curves across a ${duration}-day observation window.`}
          action={<SampleBadge />}
        />

        <div className="mt-6">
          {selectedCompartments.length === 0 ? (
            <div
              className="flex h-72 flex-col items-center justify-center rounded-xl border text-center"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--border-primary)",
              }}
            >
              <Layers3
                className="mb-3 h-8 w-8"
                style={{ color: "var(--text-muted)" }}
              />
              <p
                className="text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                No compartments selected
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Select at least one compartment to display its reference curve.
              </p>
            </div>
          ) : (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={visibleSeries}
                  margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="var(--border-subtle)"
                    strokeDasharray="4 5"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    tick={{
                      fill: "var(--text-secondary)",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `D${value}`}
                  />

                  <YAxis
                    domain={[0, 100]}
                    tick={{
                      fill: "var(--text-muted)",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={38}
                  />

                  <Tooltip
                    labelFormatter={(day) => `Day ${day} · Sample`}
                    formatter={(value) => [
                      `${value} relative units`,
                      "Illustrative value",
                    ]}
                    contentStyle={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border-primary)",
                      borderRadius: "12px",
                      color: "var(--text-primary)",
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "var(--text-primary)" }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: 11,
                      color: "var(--text-secondary)",
                      paddingTop: 14,
                    }}
                  />

                  {COMPARTMENTS.filter((comp) =>
                    selectedCompartments.includes(comp.id)
                  ).map((comp) => (
                    <Line
                      key={comp.id}
                      type="monotone"
                      dataKey={comp.id}
                      name={comp.name}
                      stroke={comp.color}
                      strokeWidth={2.5}
                      dot={{ r: 3, strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div
          className="mt-4 rounded-xl border p-3.5"
          style={{
            background: "var(--bg-elevated)",
            borderColor: "var(--border-primary)",
          }}
        >
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            <Info className="mr-1.5 inline h-3.5 w-3.5" />
            These curves are static illustrative data. They do not represent
            measured pathogen loads, infection progression or clinical forecasts.
          </p>
        </div>
      </Panel>

      {/* COMPARTMENT SUMMARY */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: "var(--text-muted)" }}
            >
              Compartment breakdown
            </p>
            <h3
              className="mt-1 text-base font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Reference snapshot
            </h3>
          </div>
          <SampleBadge />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {COMPARTMENTS.map((comp) => {
            const currentLoad = latestPoint ? latestPoint[comp.id] : "—";
            const isActive = selectedCompartments.includes(comp.id);

            return (
              <div
                key={comp.id}
                className="rounded-2xl border p-4 transition-all"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: isActive
                    ? "var(--accent-primary)"
                    : "var(--border-primary)",
                  opacity: isActive ? 1 : 0.65,
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: comp.color }}
                    />
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {comp.name}
                    </span>
                  </div>
                  <TrendBadge trend={comp.trend} />
                </div>

                <div className="mt-5">
                  <p
                    className="text-[10px] uppercase tracking-wider"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Reference value · Day {latestPoint?.day ?? 0}
                  </p>
                  <p
                    className="mt-1 text-2xl font-bold tracking-tight"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {currentLoad ?? "—"}
                  </p>
                  <p
                    className="mt-1 text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Relative illustrative units
                  </p>
                </div>

                <div
                  className="mt-4 h-1 overflow-hidden rounded-full"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, Number(currentLoad) || 0)
                      )}%`,
                      background: comp.color,
                    }}
                  />
                </div>

                <p
                  className="mt-3 text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {isActive ? "Included in chart" : "Hidden from chart"}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default InBodySimulator;
