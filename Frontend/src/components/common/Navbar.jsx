import { useLocation } from "react-router-dom";
import { Bell, Menu, ChevronRight } from "lucide-react";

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
  const meta = ROUTE_META[pathname] || ROUTE_META["/"];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E5EAF0] bg-white px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile menu toggle + Breadcrumb / Page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex items-center justify-center rounded-lg border border-[#E5EAF0] bg-white p-2 text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="hidden items-center gap-1 text-[11px] font-medium text-[#718096] sm:flex">
            <span>MED-02</span>
            <ChevronRight className="h-3 w-3 text-[#718096]" aria-hidden="true" />
            <span>{meta.section}</span>
          </div>
          <h1 className="truncate text-base font-semibold tracking-tight text-[#172B3A] sm:text-lg">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Right: Status indicator, Notification icon, User profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div
          className="hidden items-center gap-2 rounded-full border border-[#E5EAF0] bg-[#F5F7F8] px-3 py-1 text-xs font-medium text-[#172B3A] sm:inline-flex"
          title="Simulation workspace status"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="text-[#718096]">Workspace:</span>
          <span>Ready</span>
        </div>

        <button
          type="button"
          className="relative rounded-lg border border-[#E5EAF0] bg-white p-2 text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A]"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 border-l border-[#E5EAF0] pl-2 sm:pl-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB]/10 text-xs font-semibold text-[#2563EB]">
            DR
          </div>
          <div className="hidden leading-tight md:block">
            <p className="text-xs font-semibold text-[#172B3A]">Dr. Researcher</p>
            <p className="text-[11px] text-[#718096]">Bioinformatics Lab</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
