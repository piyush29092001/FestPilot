import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Sparkles, 
  SlidersHorizontal, 
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

export default function Header() {
  const { 
    event, 
    activeTargetVersion, 
    setActiveTargetVersion, 
    planningMode, 
    setPlanningMode, 
    resetToDefaultData,
    summaryMetrics
  } = useGrowth();

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between flex-shrink-0 z-10">
      {/* Left: Event & Venue Context */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-slate-900 tracking-tight">
              {event.eventName}
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Challenge A: Attendee Growth
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {event.city}, India
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              12–13 April 2025
            </span>
          </div>
        </div>
      </div>

      {/* Right: Operational Controls & Target Selectors */}
      <div className="flex items-center gap-3">
        {/* Mode Toggle: Historical vs Live Planning */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            onClick={() => setPlanningMode('historical')}
            className={`px-3 py-1 rounded-md transition-all ${
              planningMode === 'historical'
                ? 'bg-white text-slate-900 shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Historical Actuals
          </button>
          <button
            onClick={() => setPlanningMode('live_planning')}
            className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
              planningMode === 'live_planning'
                ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            Live Planning
          </button>
        </div>

        {/* Target Version Selector */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg text-xs">
          <span className="text-slate-500 font-medium">Benchmark:</span>
          <select
            value={activeTargetVersion}
            onChange={(e) => setActiveTargetVersion(e.target.value)}
            className="bg-transparent font-semibold text-slate-800 outline-none cursor-pointer"
          >
            <option value="revised">Revised Plan (2,200 Goal • ₹300k Budget)</option>
            <option value="launch">Launch Plan (1,800 Goal • ₹240k Budget)</option>
          </select>
        </div>

        {/* Reset State Action */}
        <button
          onClick={() => setShowResetConfirm(true)}
          title="Reset changes to default historical data"
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4 text-rose-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-base font-bold text-slate-900">Reset Application State?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              This will restore all campaigns, budget reallocations, tasks, and experiments to the original validated historical dataset. Any custom edits will be cleared.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetToDefaultData();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
