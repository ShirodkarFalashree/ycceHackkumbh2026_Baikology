import { Link } from "react-router-dom";
import { Info, ArrowLeft, X } from "lucide-react";
import { useAnalysis } from "../../hooks/useAnalysis";

function AnalysisContextBanner({
  isEvaluationPage = false,
  moduleKey = null,
}) {
  const { selectedAnalysis, clearSelectedAnalysis } = useAnalysis();

  if (!selectedAnalysis) {
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-[#E5EAF0] bg-white px-4 py-3 text-xs text-[#718096] shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />
          <span>
            No analysis is currently selected. Illustrative reference datasets below are displayed for exploration.
          </span>
        </div>
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Go to Dashboard</span>
        </Link>
      </div>
    );
  }

  const hasModuleResult =
    Boolean(moduleKey) &&
    selectedAnalysis.results?.[moduleKey] !== null &&
    selectedAnalysis.results?.[moduleKey] !== undefined;

  let statusMessage =
    "Selected analysis context is available. Scientific results are illustrative sample data and are not yet linked to this sequence.";

  if (isEvaluationPage) {
    statusMessage =
      "Evaluation metrics describe model-level performance and are not specific to the selected sequence.";
  } else if (hasModuleResult) {
    statusMessage = `Displaying analysis-specific results for ${selectedAnalysis.id}.`;
  } else if (moduleKey) {
    statusMessage = `Scientific results are not yet available for ${selectedAnalysis.id}. The data below is illustrative reference data only and does not belong to this sequence.`;
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#2563EB]/25 bg-blue-50/40 px-4 py-3 text-xs text-[#172B3A] shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
          aria-hidden="true"
        />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-[#2563EB]">
              {selectedAnalysis.id}
            </span>
            <span className="font-medium text-[#172B3A]">
              {selectedAnalysis.name}
            </span>
            {selectedAnalysis.pathogenType && (
              <span className="text-[#718096]">
                • {selectedAnalysis.pathogenType}
              </span>
            )}
            <span className="rounded-md border border-[#E5EAF0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#718096]">
              {hasModuleResult
                ? "Analysis Result"
                : selectedAnalysis.dataStatus || "Frontend Demo Only"}
            </span>
          </div>
          <p className="mt-1 text-[#718096]">{statusMessage}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={clearSelectedAnalysis}
        className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border border-[#E5EAF0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A] sm:self-center"
      >
        <X className="h-3 w-3" aria-hidden="true" />
        <span>Clear Selection</span>
      </button>
    </div>
  );
}

export default AnalysisContextBanner;
