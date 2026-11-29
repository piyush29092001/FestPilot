import React from 'react';
import { 
  LayoutDashboard, 
  GitMerge, 
  Megaphone, 
  Calculator, 
  CheckSquare, 
  FlaskConical, 
  Sparkles, 
  Database,
  Building2,
  MapPin,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'funnel', label: 'Funnel Analytics', icon: GitMerge },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'budget', label: 'Budget Planner', icon: Calculator },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'experiments', label: 'Growth Experiments', icon: FlaskConical },
  { id: 'copilot', label: 'AI Copilot', icon: Sparkles, badge: 'Phase 2' },
  { id: 'explorer', label: 'Data Explorer', icon: Database },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { summaryMetrics, tasks, experiments, campaigns } = useGrowth();

  const pendingTasksCount = tasks.filter(t => t.status !== 'Completed').length;
  const activeExperimentsCount = experiments.filter(e => e.status !== 'Completed').length;

  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col border-r border-slate-800/80 flex-shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20 font-bold text-lg tracking-wider">
            FP
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white tracking-tight text-base">FestPilot</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                v2.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium truncate">AI Growth Command Center</p>
          </div>
        </div>

        {/* Selected City & Event Indicator */}
        <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 text-slate-300 font-medium">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" /> CampusFest 2025
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
            <MapPin className="w-3.5 h-3.5" /> Bengaluru, Karnataka
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Growth Navigation
        </div>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          let countBadge = null;
          if (item.id === 'campaigns') countBadge = campaigns.length;
          if (item.id === 'tasks') countBadge = pendingTasksCount;
          if (item.id === 'experiments') countBadge = activeExperimentsCount;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {countBadge !== null && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    isActive ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {countBadge}
                  </span>
                )}
                {item.badge && (
                  <span className={`text-[9px] px-1 py-0.5 rounded font-mono font-bold uppercase tracking-wider ${
                    isActive ? 'bg-indigo-800 text-white' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Quick Footer Summary */}
      <div className="p-3.5 border-t border-slate-800/80 bg-slate-950/60">
        <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Unique Attendees</span>
            <span className="text-white font-bold font-mono">
              {summaryMetrics.totalUniqueExternalAttendees.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, summaryMetrics.attendeeTargetAttainment)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Target: {summaryMetrics.activeTarget.uniqueExternalVisitorsGoal.toLocaleString()}</span>
            <span className="text-emerald-400 font-semibold">{summaryMetrics.attendeeTargetAttainment}%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
