
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Dna,
  GitBranch,
  HeartPulse,
  Activity,
  ShieldAlert,
  ClipboardCheck,
  Microscope,
  X,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Overview", path: "/", icon: LayoutDashboard, end: true },
  { label: "Sequence Analysis", path: "/sequence-analysis", icon: Dna },
  { label: "Mutation Intelligence", path: "/mutations", icon: GitBranch },
  { label: "Organ Tropism", path: "/organ-tropism", icon: HeartPulse },
  { label: "In-Body Simulator", path: "/simulator", icon: Activity },
  { label: "Vulnerability Explorer", path: "/vulnerabilities", icon: ShieldAlert },
  { label: "Evaluation Report", path: "/evaluation", icon: ClipboardCheck },
];

function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundColor: "var(--bg-sidebar)",
          borderColor: "var(--border-primary)",
        }}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <div
          className="flex h-[76px] shrink-0 items-center justify-between border-b px-5"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--bg-elevated)",
                color: "var(--accent-primary)",
                border: "1px solid var(--border-primary)",
              }}
            >
              <Microscope className="h-5 w-5" />
            </div>

            <div className="leading-tight">
              <span
                className="block text-[15px] font-bold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                PathogenSim
              </span>
              <span
                className="mt-1 block text-[10px] font-medium tracking-[0.13em] uppercase"
                style={{ color: "var(--text-muted)" }}
              >
                Intelligence Suite
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 transition-colors hover:bg-[var(--bg-elevated)] lg:hidden"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p
            className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: "var(--text-muted)" }}
          >
            Workspace Modules
          </p>

          {NAV_ITEMS.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={onClose}
              className="group relative flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] transition-all duration-200"
              style={({ isActive }) => ({
                backgroundColor: isActive
                  ? "var(--bg-elevated)"
                  : "transparent",
                color: isActive
                  ? "var(--accent-primary)"
                  : "var(--text-secondary)",
                fontWeight: isActive ? 600 : 450,
                boxShadow: isActive
                  ? "inset 3px 0 0 var(--accent-primary)"
                  : "none",
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className="h-[18px] w-[18px] shrink-0"
                    style={{
                      color: isActive
                        ? "var(--accent-primary)"
                        : "var(--text-muted)",
                    }}
                    aria-hidden="true"
                  />

                  <span className="min-w-0 flex-1 truncate">
                    {label}
                  </span>

                  {isActive && (
                    <ChevronRight
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--accent-primary)" }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Project Identity */}
        <div
          className="shrink-0 border-t p-4"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div
            className="rounded-xl border p-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-primary)",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: "var(--status-success)" }}
                />
                <span
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: "var(--text-primary)" }}
                >
                  MED-02
                </span>
              </div>

              <span
                className="rounded-md border px-2 py-1 text-[9px] font-semibold"
                style={{
                  color: "var(--text-muted)",
                  borderColor: "var(--border-primary)",
                }}
              >
                v1.0
              </span>
            </div>

            <p
              className="mt-2 text-[10px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Pathogen Intelligence Simulator
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
