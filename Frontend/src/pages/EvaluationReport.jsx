
import {
  ClipboardCheck,
  BarChart3,
  Settings2,
  BookOpen,
  AlertTriangle,
  Info,
  Clock,
  Split,
  Scale,
  ShieldCheck,
  Activity,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import evaluationData from "../data/evaluation.json";
import AnalysisContextBanner from "../components/common/AnalysisContextBanner";

const SAMPLE_METRICS = evaluationData?.metrics ?? [];
const EVALUATION_CONFIG = evaluationData?.configuration ?? [];
const LIMITATIONS_NOTICE = evaluationData?.limitationsNotice ?? [];

const SAMPLE_STATUS_LABEL =
  evaluationData?.dataStatus || "Illustrative Sample Data";

const IS_SAMPLE_DATA = evaluationData?.isSampleData ?? true;

const METRIC_ICONS = [Activity, ClipboardCheck, Scale, BarChart3];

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
          {description && (
            <p
              className="mt-1 text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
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

function EvaluationReport() {
  const datasetSplitConfig =
    EVALUATION_CONFIG.find((item) => item.label === "Dataset Split")?.value ||
    "Illustrative Train / Validation / Test";

  const getMetricIcon = (index) => METRIC_ICONS[index % METRIC_ICONS.length];

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">

      {/* PAGE INTRO */}
      <section className="relative overflow-hidden rounded-2xl border p-6 sm:p-8"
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
                MED-02 / Validation
              </span>
              {IS_SAMPLE_DATA && <SampleBadge label={SAMPLE_STATUS_LABEL} />}
            </div>

            <h2
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              Evaluation <span style={{ color: "var(--accent-primary)" }}>Report</span>
            </h2>

            <p
              className="mt-3 max-w-xl text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Examine model evaluation metrics, validation methodology,
              dataset configuration and current evaluation readiness.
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
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Evaluation status
              </p>
              <p
                className="mt-0.5 text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Demo / Not executed
              </p>
            </div>
          </div>
        </div>
      </section>

      <AnalysisContextBanner isEvaluationPage />

      {/* METRIC CARDS */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: "var(--text-muted)" }}
            >
              Performance indicators
            </p>
            <h3
              className="mt-1 text-base font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Metric overview
            </h3>
          </div>
          <SampleBadge label="Sample scores" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SAMPLE_METRICS.map((metric, index) => {
            const Icon = getMetricIcon(index);

            return (
              <div
                key={metric.id}
                className="group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--border-primary)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      background: "var(--bg-elevated)",
                      color: "var(--accent-primary)",
                    }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <span
                    className="font-mono text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    METRIC 0{index + 1}
                  </span>
                </div>

                <div className="mt-5 flex items-end justify-between gap-2">
                  <div>
                    <p
                      className="text-3xl font-bold tracking-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {Number(metric.score).toFixed(2)}
                    </p>
                    <p
                      className="mt-1 text-sm font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {metric.name}
                    </p>
                  </div>
                  <span
                    className="mb-1 rounded-md border px-2 py-1 text-[10px]"
                    style={{
                      color: "var(--text-muted)",
                      borderColor: "var(--border-primary)",
                      background: "var(--bg-elevated)",
                    }}
                  >
                    Sample
                  </span>
                </div>

                <p
                  className="mt-2 min-h-8 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {metric.summary}
                </p>

                <div
                  className="mt-4 border-t pt-3"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex justify-between text-xs">
                    <span style={{ color: "var(--text-muted)" }}>
                      Illustrative reference
                    </span>
                    <span
                      className="font-mono font-semibold"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {Number(metric.baseline).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CHART + CONFIGURATION */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* PERFORMANCE CHART */}
        <Panel className="xl:col-span-7">
          <SectionHeading
            icon={BarChart3}
            eyebrow="Metric visualization"
            title="Performance comparison"
            description="Illustrative model scores and reference values. Not measured evaluation results."
            action={<SampleBadge />}
          />

          <div className="mt-6 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAMPLE_METRICS}
                margin={{ top: 12, right: 8, left: -18, bottom: 5 }}
                barGap={8}
              >
                <CartesianGrid
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "var(--text-secondary)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickCount={6}
                />
                <Tooltip
                  cursor={{ fill: "var(--bg-elevated)" }}
                  formatter={(value) => [
                    Number(value).toFixed(2),
                    "Illustrative score",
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
                    paddingTop: 15,
                  }}
                />
                <Bar
                  dataKey="score"
                  name="Sample model score"
                  fill="var(--accent-primary)"
                  radius={[5, 5, 0, 0]}
                  barSize={25}
                />
                <Bar
                  dataKey="baseline"
                  name="Illustrative reference"
                  fill="var(--accent-secondary)"
                  radius={[5, 5, 0, 0]}
                  barSize={25}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className="mt-3 rounded-xl border p-3 text-xs leading-relaxed"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-primary)",
              color: "var(--text-secondary)",
            }}
          >
            <Info className="mr-1 inline h-3.5 w-3.5" />
            The 0.50 reference is illustrative only. A valid baseline must be
            defined separately for each metric and evaluation task.
          </div>
        </Panel>

        {/* DATASET CONFIG */}
        <Panel className="xl:col-span-5">
          <SectionHeading
            icon={Settings2}
            eyebrow="Experiment configuration"
            title="Dataset & validation"
            description="Current prototype configuration and execution state."
            action={<SampleBadge label="Static config" />}
          />

          <div className="mt-5 space-y-3">
            {EVALUATION_CONFIG.map((item, index) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-4 rounded-xl border p-3.5"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="min-w-0">
                  <p
                    className="text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.label}
                  </p>
                  <p
                    className="mt-1 break-words text-sm font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.value}
                  </p>
                </div>
                <span
                  className="font-mono text-[10px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  0{index + 1}
                </span>
              </div>
            ))}
          </div>

          <div
            className="mt-5 rounded-xl border p-4"
            style={{
              background: "var(--bg-elevated)",
              borderColor: "var(--border-primary)",
            }}
          >
            <p
              className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ color: "var(--text-muted)" }}
            >
              Runtime readiness
            </p>

            {[
              ["Evaluation pipeline", "Not executed", "warning"],
              ["Backend model", "Demo / Disconnected", "neutral"],
              ["Dataset validation", "Not verified", "warning"],
            ].map(([label, value, status]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span
                  className="text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {label}
                </span>
                <span
                  className="text-right text-xs font-semibold"
                  style={{
                    color:
                      status === "warning"
                        ? "var(--status-warning)"
                        : "var(--text-muted)",
                  }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* METHODOLOGY */}
      <Panel>
        <SectionHeading
          icon={BookOpen}
          eyebrow="Scientific approach"
          title="Evaluation methodology"
          description="Principles that should guide a reproducible model evaluation."
        />

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Clock,
              title: "Temporal holdout",
              number: "01",
              description:
                "Train on earlier observations and evaluate on later, unseen observations. This helps assess generalization across time.",
            },
            {
              icon: Split,
              title: "Dataset separation",
              number: "02",
              description:
                "Keep training, validation and test sets separate. Report sample counts, date cutoffs and leakage controls.",
            },
            {
              icon: Scale,
              title: "Baseline comparison",
              number: "03",
              description:
                "Compare against appropriate task-specific baselines. Different metrics may require different reference strategies.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.number}
                className="rounded-xl border p-5 transition-colors"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-primary)",
                }}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      background: "var(--bg-surface)",
                      color: "var(--accent-primary)",
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className="font-mono text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.number}
                  </span>
                </div>

                <h4
                  className="mt-4 text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h4>

                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* METRIC DEFINITIONS */}
        <div
          className="mt-6 border-t pt-5"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <p
            className="mb-4 text-[10px] font-bold uppercase tracking-[0.15em]"
            style={{ color: "var(--text-muted)" }}
          >
            Metric definitions
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {SAMPLE_METRICS.map((metric) => (
              <div
                key={metric.id}
                className="rounded-xl border p-4"
                style={{
                  background: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <h4
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {metric.name}
                </h4>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {metric.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {/* LIMITATIONS */}
      <section
        className="overflow-hidden rounded-2xl border"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--status-warning)",
        }}
      >
        <div
          className="flex items-center gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              background: "var(--bg-elevated)",
              color: "var(--status-warning)",
            }}
          >
            <AlertTriangle className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h3
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Evaluation limitations
            </h3>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              Important scientific and implementation constraints
            </p>
          </div>
        </div>

        <div className="p-5">
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {LIMITATIONS_NOTICE.map((notice, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 rounded-xl p-3"
                style={{ background: "var(--bg-elevated)" }}
              >
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--status-warning)" }}
                />
                <span
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {notice}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default EvaluationReport;
