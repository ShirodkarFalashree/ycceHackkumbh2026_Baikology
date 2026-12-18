const EMPTY_LIST = [];

/**
 * Resolves whether a scientific module should render future analysis-specific
 * results or fall back to illustrative reference data.
 */
export function resolveModuleDataSource({
  selectedAnalysis,
  resultKey,
  sampleData,
  sampleLabel = "Illustrative Reference Data",
}) {
  const analysisResult = selectedAnalysis?.results?.[resultKey] ?? null;
  const fallbackData = sampleData ?? EMPTY_LIST;

  if (!selectedAnalysis) {
    return {
      availabilityState: "no-analysis",
      hasAnalysisResult: false,
      isSampleData: true,
      sourceLabel: sampleLabel,
      data: fallbackData,
    };
  }

  if (analysisResult !== null && analysisResult !== undefined) {
    return {
      availabilityState: "analysis-result",
      hasAnalysisResult: true,
      isSampleData: false,
      sourceLabel: `Analysis Result (${selectedAnalysis.id})`,
      data: analysisResult,
    };
  }

  return {
    availabilityState: "results-unavailable",
    hasAnalysisResult: false,
    isSampleData: true,
    sourceLabel: sampleLabel,
    data: fallbackData,
  };
}
