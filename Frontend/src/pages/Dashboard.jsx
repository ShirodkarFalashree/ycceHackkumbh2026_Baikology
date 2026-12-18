import {
  Dna,
  AlertTriangle,
  HeartPulse,
  ShieldCheck,
  Plus,
  FlaskConical,
  Wind,
  Activity,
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

const SUMMARY_METRICS = [
  {
    id: "sequences",
    label: "Sequences Analysed",
    value: "24",
    context: "Demo FASTA cohort",
    icon: Dna,
  },
  {
    id: "mutations",
    label: "High-Risk Mutations",
    value: "7",
    context: "Sample flagged loci",
    icon: AlertTriangle,
  },
  {
    id: "organs",
    label: "Organs Affected",
    value: "5",
    context: "Target compartments",
    icon: HeartPulse,
  },
  {
    id: "vulnerabilities",
    label: "Conserved Vulnerability Sites",
    value: "12",
    context: "Candidate regions",
    icon: ShieldCheck,
  },
];

const RISK_DISTRIBUTION_DATA = [
  { category: "Low", count: 14, color: "#10B981" },
  { category: "Moderate", count: 8, color: "#D97706" },
  { category: "High", count: 7, color: "#DC2626" },
];

const ORGAN_TROPISM_DATA = [
  {
    name: "Nasal",
    risk: "High",
    score: 82,
    icon: Wind,
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    barClass: "bg-red-600",
  },
  {
    name: "Lung",
    risk: "High",
    score: 76,
    icon: Activity,
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    barClass: "bg-red-600",
  },
  {
    name: "Gut",
    risk: "Moderate",
    score: 48,
    icon: FlaskConical,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    barClass: "bg-amber-500",
  },
  {
    name: "CNS",
    risk: "Low",
    score: 21,
    icon: Brain,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barClass: "bg-emerald-600",
  },
  {
    name: "Liver",
    risk: "Moderate",
    score: 39,
    icon: Stethoscope,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    barClass: "bg-amber-500",
  },
];

const RECENT_ANALYSES = [
  {
    id: "DEMO-104",
    sequence: "Sample_Pathogen_Alpha_S1.fasta",
    mutations: 9,
    risk: "High",
    status: "Completed (Demo)",
  },
  {
    id: "DEMO-103",
    sequence: "Sample_Pathogen_Beta_RBD.fasta",
    mutations: 5,
    risk: "Moderate",
    status: "Completed (Demo)",
  },
  {
    id: "DEMO-102",
    sequence: "Sample_Reference_WT_02.fasta",
    mutations: 2,
    risk: "Low",
    status: "Completed (Demo)",
  },
  {
    id: "DEMO-101",
    sequence: "Sample_Variant_Gamma_N.fasta",
    mutations: 6,
    risk: "Moderate",
    status: "Completed (Demo)",
  },
];

function RiskPill({ risk }) {
  const styles = {
    High: "bg-red-50 text-red-700 border-red-200",
    Moderate: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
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

function SampleBadge({ label = "Sample Data" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#E5EAF0] bg-[#F5F7F8] px-2 py-0.5 text-[11px] font-medium text-[#718096]">
      <Info className="h-3 w-3 text-[#718096]" aria-hidden="true" />
      {label}
    </span>
  );
}

function Dashboard() {
  return (
    <div className="space-y-6">
      {/* 1. Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-[#172B3A] sm:text-2xl">
              Pathogen Intelligence Overview
            </h2>
            <SampleBadge label="Illustrative Demo View" />
          </div>
          <p className="mt-1 text-sm text-[#718096]">
            Monitor mutation risk, host-entry potential and in-body pathogen behaviour.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* 2. Summary Metric Cards */}
      <section aria-label="Summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SUMMARY_METRICS.map(({ id, label, value, context, icon: Icon }) => (
            <div
              key={id}
              className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] text-[#2563EB]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <SampleBadge />
              </div>

              <div className="mt-4">
                <p className="text-2xl font-semibold tracking-tight text-[#172B3A]">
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

      {/* 3. Analysis Overview & 4. Organ Tropism Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mutation Risk Distribution */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Analysis Overview — Mutation Risk Distribution
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Illustrative sample data showing variant counts across risk tiers.
              </p>
            </div>
            <SampleBadge label="Illustrative Sample Data" />
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={RISK_DISTRIBUTION_DATA}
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
                <Bar dataKey="count" name="Sample Variants" radius={[6, 6, 0, 0]} barSize={48}>
                  {RISK_DISTRIBUTION_DATA.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#E5EAF0] pt-4">
            {RISK_DISTRIBUTION_DATA.map((item) => (
              <div key={item.category} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <span className="font-medium text-[#172B3A]">
                    {item.category}:{" "}
                  </span>
                  <span className="text-[#718096]">{item.count} (sample)</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Organ Tropism Overview */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5EAF0] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#172B3A]">
                Organ Tropism Overview
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                Sample host-compartment risk indicators (demo values).
              </p>
            </div>
            <SampleBadge />
          </div>

          <div className="mt-4 space-y-3">
            {ORGAN_TROPISM_DATA.map(
              ({ name, risk, score, icon: Icon, badgeClass, barClass }) => (
                <div
                  key={name}
                  className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8]/60 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5EAF0] bg-white text-[#172B3A]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-medium text-[#172B3A]">
                        {name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#718096]">
                        {score}% (sample)
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {risk}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EAF0]">
                    <div
                      className={`h-full rounded-full ${barClass}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        </section>
      </div>

      {/* 5. Recent Analyses */}
      <section className="rounded-xl border border-[#E5EAF0] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF0] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#172B3A]">
              Recent Analyses
            </h3>
            <p className="mt-0.5 text-xs text-[#718096]">
              Demo sequence runs for layout verification; not live model output.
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
              {RECENT_ANALYSES.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#F5F7F8]/60"
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#2563EB]">
                    {row.id}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                    {row.sequence}
                  </td>
                  <td className="px-5 py-3.5 text-[#718096]">
                    {row.mutations}
                  </td>
                  <td className="px-5 py-3.5">
                    <RiskPill risk={row.risk} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#718096]">
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
