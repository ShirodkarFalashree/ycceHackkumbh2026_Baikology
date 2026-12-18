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

function SampleBadge({ label = "Illustrative Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function EvaluationReport() {
  const datasetSplitConfig =
    EVALUATION_CONFIG.find((item) => item.label === "Dataset Split")?.value ||
    "Illustrative Train / Validation / Test";

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Evaluation Report
            </h2>
            {IS_SAMPLE_DATA && <SampleBadge label={SAMPLE_STATUS_LABEL} />}
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Model-level evaluation overview, baseline comparisons, methodology, and validation status.
          </p>
        </div>
      </div>

      {/* 7. Analysis Context (Model-level, not sequence-specific) */}
      <AnalysisContextBanner isEvaluationPage />

      {/* 2. Evaluation Overview — Four Primary Metric Cards */}
      <section aria-label="Model performance summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SAMPLE_METRICS.map((metric) => {
            const delta = metric.score - metric.baseline;
            const formattedDelta = `${delta >= 0 ? "+" : ""}${delta.toFixed(2)}`;

            return (
              <div
                key={metric.id}
                className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <SampleBadge label="Illustrative Sample" />
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-mono text-2xl font-semibold tracking-tight text-[#172B3A]">
                      {metric.score.toFixed(2)}
                    </p>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-emerald-700">
                      {formattedDelta} vs baseline
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-[#172B3A]">
                    {metric.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#718096]">
                    {metric.summary}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-[#E5EAF0] pt-2.5 text-xs">
                    <span className="text-[#718096]">Random Baseline</span>
                    <span className="font-mono font-medium text-[#172B3A]">
                      {metric.baseline.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Performance Comparison & 5. Dataset / Validation Information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Comparative Bar Chart */}
        <section className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Model vs. Random Baseline Comparison
                </h3>
                <p className="mt-0.5 text-xs text-[#718096]">
                  Illustrative sample comparison across AUROC, Recall, Precision, and F1 Score.
                </p>
              </div>
            </div>
            <SampleBadge />
          </div>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SAMPLE_METRICS}
                margin={{ top: 10, right: 16, left: 4, bottom: 18 }}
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
                    value: "Evaluation Metric",
                    position: "insideBottom",
                    offset: -10,
                    fill: "#718096",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fill: "#718096", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: "Score (0.00 – 1.00)",
                    angle: -90,
                    position: "insideLeft",
                    style: { textAnchor: "middle" },
                    fill: "#718096",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  cursor={{ fill: "#F5F7F8" }}
                  formatter={(value) => [`${Number(value).toFixed(2)} (Sample)`]}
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

        {/* Dataset & Validation Information */}
        <section className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F7F8] text-[#2563EB]">
                <Settings2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#172B3A]">
                  Dataset &amp; Validation Information
                </h3>
                <p className="mt-0.5 text-xs text-[#718096]">
                  Configured evaluation setup vs. current runtime state.
                </p>
              </div>
            </div>
            <SampleBadge label="Static Labels" />
          </div>

          <dl className="mt-4 space-y-2.5">
            {EVALUATION_CONFIG.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/60 px-3.5 py-2.5"
              >
                <dt className="text-xs text-[#718096]">{item.label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-[#172B3A]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 space-y-2 rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/80 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#718096]">Configured Methodology</span>
              <span className="font-medium text-[#172B3A]">Temporal Holdout</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#718096]">Completed Evaluation</span>
              <span className="font-medium text-amber-700">
                Not yet executed
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#718096]">Backend Model State</span>
              <span className="font-medium text-[#718096]">
                Demo / Disconnected
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Evaluation Methodology */}
      <section className="rounded-2xl border border-[#E5EAF0] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-[#E5EAF0] pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F7F8] text-[#2563EB]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Evaluation Methodology
            </h3>
            <p className="mt-0.5 text-xs text-[#718096]">
              Validation design principles and metric definitions.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/50 p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#172B3A]">
                Temporal Holdout
              </h4>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#718096]">
              The model is evaluated on temporally held-out data so that
              observations from later time periods are tested separately from
              earlier training data, assessing generalization to future variants.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/50 p-4">
            <div className="flex items-center gap-2">
              <Split className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#172B3A]">
                Dataset Splitting
              </h4>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#718096]">
              Configured split label:{" "}
              <span className="font-medium text-[#172B3A]">
                {datasetSplitConfig}
              </span>
              . Specific split sizes and date cutoffs will be reported once the
              backend evaluation pipeline is connected.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F7F8]/50 p-4">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#172B3A]">
                Random Baseline
              </h4>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#718096]">
              Comparing against a random baseline establishes a non-informative
              performance floor, making it clear how much signal a model
              captures beyond chance.
            </p>
          </div>
        </div>

        {/* Metric Definitions */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E5EAF0] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_METRICS.map((metric) => (
            <div
              key={metric.id}
              className="rounded-xl border border-[#E5EAF0] bg-white p-3.5"
            >
              <h4 className="text-xs font-semibold text-[#172B3A]">
                {metric.name}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#718096]">
                {metric.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Limitations */}
      <section
        aria-label="Evaluation status and limitations"
        className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-semibold text-[#172B3A]">
              Evaluation Limitations &amp; Validation Notice
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172B3A]/85">
              {LIMITATIONS_NOTICE.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default EvaluationReport;
