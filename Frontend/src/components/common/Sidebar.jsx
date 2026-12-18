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
          className="fixed inset-0 z-30 bg-[#172B3A]/25 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E5EAF0] bg-white transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary navigation"
      >
        {/* Top Branding */}
        <div className="flex h-16 items-center justify-between border-b border-[#E5EAF0] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
              <Microscope className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-[#172B3A]">
                PathogenSim
              </span>
              <span className="block text-[11px] font-medium text-[#718096]">
                Intelligence Suite
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#718096] transition-colors hover:bg-[#F5F7F8] hover:text-[#172B3A] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
            Modules
          </p>
          {NAV_ITEMS.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                  isActive
                    ? "bg-[#2563EB]/8 font-medium text-[#2563EB]"
                    : "font-normal text-[#718096] hover:bg-[#F5F7F8] hover:text-[#172B3A]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                      isActive
                        ? "text-[#2563EB]"
                        : "text-[#718096] group-hover:text-[#172B3A]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Compact Project Identification */}
        <div className="border-t border-[#E5EAF0] p-4">
          <div className="rounded-lg border border-[#E5EAF0] bg-[#F5F7F8] px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#172B3A]">
                MED-02
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#718096] border border-[#E5EAF0]">
                v1.0
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#718096]">
              Pathogen Intelligence Simulator
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
