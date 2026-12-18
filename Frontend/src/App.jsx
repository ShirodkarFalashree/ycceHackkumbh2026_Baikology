
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AnalysisProvider } from "./context/AnalysisContext";
import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import SequenceAnalysis from "./pages/SequenceAnalysis";
import MutationIntelligence from "./pages/MutationIntelligence";
import OrganTropism from "./pages/OrganTropism";
import InBodySimulator from "./pages/InBodySimulator";
import VulnerabilityExplorer from "./pages/VulnerabilityExplorer";
import EvaluationReport from "./pages/EvaluationReport";

function App() {
  return (
    <AnalysisProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="sequence-analysis" element={<SequenceAnalysis />} />
            <Route path="mutations" element={<MutationIntelligence />} />
            <Route path="organ-tropism" element={<OrganTropism />} />
            <Route path="simulator" element={<InBodySimulator />} />
            <Route path="vulnerabilities" element={<VulnerabilityExplorer />} />
            <Route path="evaluation" element={<EvaluationReport />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AnalysisProvider>
  );
}

export default App;
