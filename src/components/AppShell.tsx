import { useState, type ReactNode } from 'react';
import {
  LayoutDashboard,
  PlayCircle,
  GitBranch,
  Radio,
  BrainCircuit,
  Map as MapIcon,
  ShieldAlert,
  Bell,
  Wrench,
  BarChart3,
  Layers,
  IndianRupee,
  Leaf,
  Milestone,
  FileSpreadsheet,
  Settings,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';
import { Logo } from './Logo';
import { roleLabel } from './StatusText';
import type { PageId, UserRole } from '../types';

interface NavGroup {
  heading: string;
  items: { id: PageId; label: string; icon: typeof LayoutDashboard; roles?: UserRole[] }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Operations',
    items: [
      { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
      { id: 'simulator', label: 'Pipeline Simulator', icon: PlayCircle },
      { id: 'surge_engine', label: '3-State Engine', icon: GitBranch },
      { id: 'gis_map', label: 'GIS Pipeline Map', icon: MapIcon },
      { id: 'alerts', label: 'Alert Center', icon: Bell },
    ],
  },
  {
    heading: 'Monitoring',
    items: [
      { id: 'sensors', label: 'Sensors', icon: Radio },
      { id: 'ai_engine', label: 'AI Anomaly Engine', icon: BrainCircuit },
      { id: 'contamination', label: 'Contamination Risk', icon: ShieldAlert },
      { id: 'analytics', label: 'Flow Analytics', icon: BarChart3 },
    ],
  },
  {
    heading: 'Field & Planning',
    items: [
      { id: 'technicians', label: 'Technicians & Tasks', icon: Wrench },
      { id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet },
      { id: 'architecture', label: 'System Architecture', icon: Layers },
      { id: 'feasibility', label: 'Economics & ROI', icon: IndianRupee },
      { id: 'impact', label: 'Impact Calculator', icon: Leaf },
      { id: 'roadmap', label: 'Roadmap', icon: Milestone },
    ],
  },
  {
    heading: 'Administration',
    items: [
      { id: 'admin', label: 'Admin Console', icon: Settings, roles: ['super_admin'] },
      { id: 'profile', label: 'Profile', icon: User },
    ],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Municipal Overview',
  simulator: 'Interactive Pipeline Simulator',
  surge_engine: 'Three-State Surge-Aware Engine',
  sensors: 'IoT Sensor Management',
  ai_engine: 'Simulated AI Anomaly Detection',
  gis_map: 'GIS Pipeline Map & Localization',
  contamination: 'Contamination Early Warning',
  alerts: 'Alert & Notification Center',
  technicians: 'Field Technicians & Tasks',
  analytics: 'Water Flow Analytics',
  architecture: 'System Architecture',
  feasibility: 'Feasibility & Economic Viability',
  impact: 'Impact & Water-Saving Calculator',
  roadmap: 'Implementation Roadmap',
  reports: 'Reports & CSV Exports',
  admin: 'Administrator Management',
  profile: 'User Profile',
};

export function AppShell({ children }: { children: ReactNode }) {
  const { user, activePage, setActivePage, logout, alerts } = useAquaPulse();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingAlerts = alerts.filter((a) => a.status === 'pending' || a.status === 'acknowledged').length;

  const navigate = (page: PageId) => {
    setActivePage(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0b1628] text-slate-300">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button onClick={() => navigate('dashboard')} className="cursor-pointer focus:outline-none">
          <Logo dark />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.roles || (user && item.roles.includes(user.role))
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.heading}>
              <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400 tracking-wide">
                {group.heading}
              </div>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-500/15 text-teal-300'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'alerts' && pendingAlerts > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-red-400 tabular-nums">
                          {pendingAlerts}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <img
            src="/src/assets/images/avatar_engineer_1798786413765.jpg"
            alt={user?.name || 'User avatar'}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
            <div className="text-[11px] text-slate-400 truncate">
              {user ? roleLabel(user.role).split('/')[0].trim() : ''}
            </div>
          </div>
        </div>
        <button
          onClick={() => void logout()}
          className="mt-1 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7fa]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{renderSidebarContent()}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-slate-900 truncate whitespace-nowrap">
              {PAGE_TITLES[activePage]}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('simulator')}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0b1628] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Demo
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
