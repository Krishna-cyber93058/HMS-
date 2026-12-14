import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarClock,
  Stethoscope,
  Users,
  BedDouble,
  Activity,
  FlaskConical,
  Pill,
  Siren,
  ReceiptIndianRupee,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  X,
} from 'lucide-react';
import { HospitalLogo } from '../common/HospitalLogo';
import { useAuth } from '../../context/AuthContext';

export const NAV_GROUPS = [
  {
    group: 'Executive',
    items: [
      { key: 'overview', label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    group: 'Clinical Operations',
    items: [
      { key: 'appointments', label: 'OPD Queue & Appts', to: '/dashboard/appointments', icon: CalendarClock },
      { key: 'emr', label: 'Doctor EMR & Rx', to: '/dashboard/emr', icon: Stethoscope },
      { key: 'patients', label: 'Patient Registry', to: '/dashboard/patients', icon: Users },
      { key: 'wards', label: 'IPD Ward & Beds', to: '/dashboard/wards', icon: BedDouble },
      { key: 'nursing', label: 'Nursing & Vitals', to: '/dashboard/nursing', icon: Activity },
    ],
  },
  {
    group: 'Diagnostics & Pharmacy',
    items: [
      { key: 'lab', label: 'Pathology & Lab', to: '/dashboard/lab', icon: FlaskConical },
      { key: 'pharmacy', label: 'Pharmacy & POS', to: '/dashboard/pharmacy', icon: Pill },
      { key: 'emergency', label: 'Emergency & Blood', to: '/dashboard/emergency', icon: Siren },
    ],
  },
  {
    group: 'Finance & Admin',
    items: [
      { key: 'billing', label: 'Billing & GST', to: '/dashboard/billing', icon: ReceiptIndianRupee },
      { key: 'staff', label: 'Staff & HR Roster', to: '/dashboard/staff', icon: UserCog },
      { key: 'settings', label: 'Settings & Audit', to: '/dashboard/settings', icon: Settings },
    ],
  },
];

export function DashboardSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { hasAccess, logout } = useAuth();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
          <HospitalLogo variant="dark" compact={collapsed} />
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role-Filtered Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((section) => {
          const visibleItems = section.items.filter((item) => hasAccess(item.key));
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.group}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {section.group}
                </p>
              )}
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.key}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                          isActive
                            ? 'bg-[#0F766E] text-white shadow-sm'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        } ${collapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Shortcuts */}
      <div className="border-t border-slate-800 p-3 space-y-1">
        <Link
          to="/"
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-[#CCFBF1] ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title="Public Portal"
        >
          <Globe className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Public Hospital Portal</span>}
        </Link>
        <button
          type="button"
          onClick={logout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-950/40 hover:text-red-300 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title="Logout"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout Session</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed/Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block no-print ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
