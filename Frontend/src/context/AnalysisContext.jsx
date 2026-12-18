import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnalysisContext } from "../hooks/useAnalysis";
import dashboardData from "../data/dashboard.json";

const STORAGE_ANALYSES_KEY = "med02_v2_demo_analyses";
const STORAGE_SELECTED_ID_KEY = "med02_v2_selected_analysis_id";

function isValidAnalysisRecord(item) {
  return (
    item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    item.id.trim().length > 0 &&
    typeof item.name === "string"
  );
}

function normalizeAnalysisResults(results) {
  return {
    mutations: results?.mutations ?? null,
    tropism: results?.tropism ?? null,
    simulation: results?.simulation ?? null,
    vulnerabilities: results?.vulnerabilities ?? null,
  };
}

function loadStoredAnalyses() {
  try {
    const raw = window.localStorage.getItem(STORAGE_ANALYSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidAnalysisRecord).map((item) => ({
      ...item,
      results: normalizeAnalysisResults(item.results),
    }));
  } catch {
    return [];
  }
}

function loadStoredSelectedId() {
  try {
    const raw = window.localStorage.getItem(STORAGE_SELECTED_ID_KEY);
    if (!raw || typeof raw !== "string") return null;
    return raw.trim() || null;
  } catch {
    return null;
  }
}

function generateUniqueDemoId(existingAnalyses) {
  const existingIds = new Set(existingAnalyses.map((a) => a.id));
  let counter = 201 + existingAnalyses.length;
  while (existingIds.has(`DEMO-${counter}`)) {
    counter += 1;
  }
  return `DEMO-${counter}`;
}

export function AnalysisProvider({ children }) {
  const [analyses, setAnalyses] = useState(loadStoredAnalyses);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(
    loadStoredSelectedId
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_ANALYSES_KEY,
        JSON.stringify(analyses)
      );
    } catch {
      // Ignore storage quota or private-mode errors safely
    }
  }, [analyses]);

  useEffect(() => {
    try {
      if (selectedAnalysisId) {
        window.localStorage.setItem(
          STORAGE_SELECTED_ID_KEY,
          selectedAnalysisId
        );
      } else {
        window.localStorage.removeItem(STORAGE_SELECTED_ID_KEY);
      }
    } catch {
      // Ignore storage errors safely
    }
  }, [selectedAnalysisId]);

  const historicalSamples = useMemo(
    () =>
      (dashboardData?.recentAnalyses ?? []).map((item) => ({
        id: item.id,
        name: item.sequence,
        sequence: item.sequence,
        sequenceLength: null,
        sequenceFormat: "FASTA (Sample)",
        pathogenType: "Sample Dataset",
        analysisMode: "Illustrative Sample",
        status: item.status,
        dataStatus: dashboardData?.dataStatus || "Illustrative Sample Data",
        mutations: item.mutations,
        risk: item.risk,
        isHistoricalSample: true,
        createdAt: null,
        results: normalizeAnalysisResults(null),
      })),
    []
  );

  const selectedAnalysis = useMemo(() => {
    if (!selectedAnalysisId) return null;
    return (
      analyses.find((item) => item.id === selectedAnalysisId) ||
      historicalSamples.find((item) => item.id === selectedAnalysisId) ||
      null
    );
  }, [analyses, historicalSamples, selectedAnalysisId]);

  const createDemoAnalysis = useCallback(
    ({
      name,
      sequence,
      sequenceLength,
      sequenceFormat,
      pathogenType,
      analysisMode,
    }) => {
      const id = generateUniqueDemoId(analyses);
      const newEntry = {
        id,
        name: name || "Demo Analysis",
        sequence: sequence || "",
        sequenceLength: sequenceLength ?? 0,
        sequenceFormat: sequenceFormat || "Raw Sequence",
        pathogenType: pathogenType || "Coronavirus (e.g. SARS-CoV-2)",
        analysisMode: analysisMode || "Full Analysis",
        status: "Demo Pending",
        dataStatus: "Frontend Demo Only",
        createdAt: new Date().toISOString(),
        results: normalizeAnalysisResults(null),
      };

      setAnalyses((prev) => [newEntry, ...prev]);
      setSelectedAnalysisId(id);
      return newEntry;
    },
    [analyses]
  );

  const selectAnalysis = useCallback((id) => {
    if (!id || typeof id !== "string") return;
    setSelectedAnalysisId(id);
  }, []);

  const clearSelectedAnalysis = useCallback(() => {
    setSelectedAnalysisId(null);
  }, []);

  const value = useMemo(
    () => ({
      analyses,
      selectedAnalysisId,
      selectedAnalysis,
      createDemoAnalysis,
      selectAnalysis,
      clearSelectedAnalysis,
    }),
    [
      analyses,
      selectedAnalysisId,
      selectedAnalysis,
      createDemoAnalysis,
      selectAnalysis,
      clearSelectedAnalysis,
    ]
  );

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}
