
import { useLocation } from "react-router-dom";
import {
  Menu,
  ChevronRight,
  Sun,
  Moon,
  FlaskConical,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ROUTE_META = {
  "/": { section: "Platform", title: "Overview" },
  "/sequence-analysis": { section: "Analysis", title: "Sequence Analysis" },
  "/mutations": { section: "Intelligence", title: "Mutation Intelligence" },
  "/organ-tropism": { section: "Modeling", title: "Organ Tropism" },
  "/simulator": { section: "Simulation", title: "In-Body Simulator" },
  "/vulnerabilities": { section: "Targets", title: "Vulnerability Explorer" },
  "/evaluation": { section: "Validation", title: "Evaluation Report" },
};

function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();

  const meta = ROUTE_META[pathname] || ROUTE_META["/"];
  const isDark = theme === "dark";

  return (
    <header
      className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b px-4 sm:px-6 lg:px-8"
      style={{
        backgroundColor: "var(--bg-sidebar)",
        borderColor: "var(--border-primary)",
      }}
    >
      {/* Page identity */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex items-center justify-center rounded-xl border p-2 transition-colors lg:hidden"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-primary)",
            color: "var(--text-secondary)",
          }}
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div
            className="hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] sm:flex"
            style={{ color: "var(--text-muted)" }}
          >
            <span>MED-02</span>
            <ChevronRight className="h-3 w-3" />
            <span>{meta.section}</span>
          </div>

          <h1
            className="truncate text-base font-semibold tracking-tight sm:mt-1 sm:text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Workspace information and controls */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div
          className="hidden items-center gap-2 rounded-full border px-3 py-2 md:flex"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-primary)",
          }}
        >
          <FlaskConical
            className="h-3.5 w-3.5"
            style={{ color: "var(--accent-primary)" }}
          />
          <span
            className="text-[11px] font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Prototype Workspace
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 hover:scale-[1.03]"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-primary)",
            color: "var(--text-secondary)",
          }}
          aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
          title={`Switch to ${isDark ? "light" : "dark"} theme`}
        >
          {isDark ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
