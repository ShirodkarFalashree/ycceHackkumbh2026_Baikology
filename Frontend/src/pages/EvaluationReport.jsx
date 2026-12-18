import {
  ClipboardCheck,
  BarChart3,
  Settings2,
  BookOpen,
  AlertTriangle,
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
  Legend,
} from "recharts";

const SAMPLE_METRICS = [
  {
    id: "auroc",
    name: "AUROC",
    score: 0.86,
    baseline: 0.5,
    summary: "Class separation across classification thresholds.",
    explanation:
      "Measures how well a model distinguishes between classes across different thresholds.",
  },
  {
    id: "recall",
    name: "Recall",
    score: 0.81,
    baseline: 0.5,
    summary: "Proportion of actual positive cases detected.",
    explanation:
      "Measures how many actual positive cases the model correctly identifies.",
  },
  {
    id: "precision",
    name: "Precision",
    score: 0.84,
    baseline: 0.5,
    summary: "Proportion of positive predictions that are correct.",
    explanation:
      "Measures how many predicted positive cases are actually positive.",
  },
  {
    id: "f1",
    name: "F1 Score",
    score: 0.82,
    baseline: 0.5,
    summary: "Balanced summary of precision and recall.",
    explanation: "Harmonic mean of precision and recall.",
  },
];

const EVALUATION_CONFIG = [
  { label: "Evaluation Method", value: "Temporal Holdout" },
  { label: "Dataset Split", value: "Illustrative Train / Validation / Test" },
  { label: "Evaluation Status", value: "Demo / Not Connected" },
  { label: "Model Name", value: "MED-02 Prototype Classifier (Placeholder)" },
];

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function EvaluationReport() {
  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Evaluation Report
            </h2>
            <SampleBadge label="Sample Data" />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Review illustrative model-performance indicators and baseline comparisons.
          </p>
        </div>
      </div>

      {/* 2. Model Performance Summary Cards */}
      <section aria-label="Model performance summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SAMPLE_METRICS.map((metric) => (
            <div
              key={metric.id}
              className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                </div>
                <SampleBadge />
              </div>

              <div className="mt-4">
                <p className="font-mono text-2xl font-semibold tracking-tight text-[#172B3A]">
                  {metric.score.toFixed(2)}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                  {metric.name}
                </p>
                <p className="mt-0.5 text-xs text-[#718096]">
                  {metric.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Model vs Baseline Comparison & 4. Evaluation Configuration Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Model vs Baseline Comparison Chart */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Model vs. Baseline Comparison
                </h3>
                <p className="mt-0.5 text-xs text-[#718096]">
                  Illustrative sample comparison between Proposed Model and Random Baseline.
                </p>
              </div>
            </div>
            <SampleBadge />
          </div>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAMPLE_METRICS}
                margin={{ top: 10, right: 16, left: -8, bottom: 12 }}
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
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F5F7F8" }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} (Sample)`,
                  ]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5EAF0",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#172B3A",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar
                  dataKey="score"
                  name="Proposed Model (Sample)"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  barSize={28}
                />
                <Bar
                  dataKey="baseline"
                  name="Random Baseline (Sample)"
                  fill="#94A3B8"
                  radius={[6, 6, 0, 0]}
                  barSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Evaluation Configuration Panel */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                <Settings2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Evaluation Configuration
                </h3>
                <p className="mt-0.5 text-xs text-[#718096]">
                  Static V1 labels — no live evaluation pipeline connected.
                </p>
              </div>
            </div>
            <SampleBadge label="Static Labels" />
          </div>

          <dl className="mt-4 space-y-3">
            {EVALUATION_CONFIG.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 px-3.5 py-2.5"
              >
                <dt className="text-xs text-[#718096]">{item.label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-[#172B3A]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* 5. Evaluation Metrics Explanation */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-[#E5EAF0] pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Evaluation Metrics Reference
            </h3>
            <p className="mt-0.5 text-xs text-[#718096]">
              Definitions of the standard classification metrics displayed in this report.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SAMPLE_METRICS.map((metric) => (
            <div
              key={metric.id}
              className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/50 p-4"
            >
              <h4 className="text-sm font-semibold text-[#172B3A]">
                {metric.name}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#718096]">
                {metric.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Evaluation Status / Limitations Notice */}
      <section
        aria-label="Evaluation status and limitations"
        className="rounded-xl border border-amber-200 bg-amber-50/60 p-5"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-[#172B3A]">
              Evaluation Status &amp; Limitations Notice
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172B3A]/85">
              <li>All metrics displayed on this page are illustrative sample values.</li>
              <li>
                Actual evaluation requires the backend model and held-out test data.
              </li>
              <li>
                Real performance must be measured on an appropriate temporal holdout dataset.
              </li>
              <li>
                No scientific performance claim should be inferred from this prototype.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default EvaluationReport;
