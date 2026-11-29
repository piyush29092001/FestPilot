import React, { useState } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  RotateCcw, 
  Check, 
  Sliders, 
  AlertCircle, 
  Sparkles,
  ArrowRight,
  Info,
  IndianRupee,
  ShieldAlert
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

export default function BudgetPlannerTab() {
  const { 
    campaigns, 
    reallocations, 
    setReallocation, 
    resetReallocations, 
    applyReallocationsToCampaigns,
    simulationResult,
    summaryMetrics,
    activeTarget
  } = useGrowth();

  const [notification, setNotification] = useState(null);

  // Preset quick strategy scenarios
  const applyPreset = (presetName) => {
    resetReallocations();
    if (presetName === 'OPTIMIZED_SHIFT') {
      // Shift 35k from Paid Social and 25k from Creator Partners to College Partnerships and Referrals
      setReallocation('C02', -35000);
      setReallocation('C03', -25000);
      setReallocation('C04', 35000);
      setReallocation('C05', 15000);
      setReallocation('C01', 10000);
      showNotification('Applied "Strategic High-Yield Shift" scenario (-₹60k from paid ads to partnerships & referrals)');
    } else if (presetName === 'AGGRESSIVE_STRETCH') {
      // Expansion scenario (+₹26,000 remaining buffer deployed)
      setReallocation('C02', -20000);
      setReallocation('C03', -15000);
      setReallocation('C04', 35000);
      setReallocation('C05', 26000); // Deploy reserve
      showNotification('Applied "Aggressive Stretch Target" scenario (+₹26k reserve deployed to top channels)');
    }
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleApply = () => {
    applyReallocationsToCampaigns();
    showNotification('Simulated budget allocations committed to active planning state!');
  };

  return (
    <div className="space-y-6">
      {/* Title & Notification Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Budget Allocation & Growth Simulator</h2>
          <p className="text-xs text-slate-500">
            Model capital reallocation, test marginal diminishing returns, and project incremental attendee yield
          </p>
        </div>

        {/* Quick Scenario Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => applyPreset('OPTIMIZED_SHIFT')}
            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold transition-colors"
          >
            Load Recommended Shift (-₹60k)
          </button>
          <button
            onClick={resetReallocations}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors"
          >
            Reset Sliders
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-2.5 rounded-lg flex items-center justify-between">
          <span className="font-medium">{notification}</span>
        </div>
      )}

      {/* Projection Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-slate-500 block mb-1">Baseline Attendees</span>
          <div className="text-2xl font-bold font-mono text-slate-700">
            {summaryMetrics.totalUniqueExternalAttendees.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Historical actuals (deduplicated)</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-indigo-600 block mb-1">Projected Attendees</span>
          <div className="text-2xl font-bold font-mono text-indigo-600">
            {(simulationResult.projectedTotalAttendees + summaryMetrics.walkInAttendees).toLocaleString()}
          </div>
          <span className="text-[11px] text-indigo-600 font-semibold">
            {simulationResult.deltaAttendees >= 0 ? `+${simulationResult.deltaAttendees}` : simulationResult.deltaAttendees} Net Incremental
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-slate-500 block mb-1">Simulated Spend</span>
          <div className="text-2xl font-bold font-mono text-slate-900">
            ₹{simulationResult.projectedTotalSpend.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-500">
            Budget: ₹{activeTarget.marketingBudgetInr.toLocaleString()}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase text-purple-600 block mb-1">Projected CAC</span>
          <div className="text-2xl font-bold font-mono text-purple-600">
            ₹{simulationResult.projectedBlendedCac}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {simulationResult.projectedBlendedCac < simulationResult.baselineBlendedCac ? 'Efficiency gain achieved' : 'Under evaluation'}
          </span>
        </div>
      </div>

      {/* Diminishing Returns Warning */}
      <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Diminishing Returns & Audience Saturation Model Applied:</span>
          <p className="text-[11px] leading-relaxed mt-0.5">
            Expanding campaigns incorporates a conservative <strong>15% CAC penalty factor</strong> to simulate audience exhaustion and ad fatigue. Projections are indicative planning models and should not be confused with historical ground truth.
          </p>
        </div>
      </div>

      {/* Sliders Grid for 7 Campaigns */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">Campaign Allocation Sliders</h3>
          <span className="text-xs text-slate-500">Adjust spend deltas (₹) to model attendee impact</span>
        </div>

        <div className="space-y-5">
          {simulationResult.campaignProjections.map(proj => {
            const camp = campaigns.find(c => c.campaignId === proj.campaignId);
            const delta = reallocations[proj.campaignId] || 0;
            const minDelta = -proj.oldSpend;
            const maxDelta = 50000;

            return (
              <div key={proj.campaignId} className="space-y-1.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                  <div>
                    <span className="font-bold text-slate-900">{proj.campaignName}</span>
                    <span className="text-slate-500 font-mono ml-2">
                      (Historical: ₹{proj.oldSpend.toLocaleString()} • CAC ₹{camp?.costPerAttendee.toFixed(2)})
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-mono font-bold ${
                      delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-rose-600' : 'text-slate-600'
                    }`}>
                      {delta > 0 ? `+₹${delta.toLocaleString()}` : delta < 0 ? `-₹${Math.abs(delta).toLocaleString()}` : '₹0'}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="font-mono font-bold text-slate-900">
                      New Spend: ₹{proj.newSpend.toLocaleString()}
                    </span>
                    <span className="font-mono font-semibold text-indigo-600">
                      ({proj.newAttendees} Attendees, {proj.deltaAttendees >= 0 ? `+${proj.deltaAttendees}` : proj.deltaAttendees})
                    </span>
                  </div>
                </div>

                {/* Range Slider */}
                <div className="flex items-center gap-4 pt-1">
                  <input
                    type="range"
                    min={minDelta}
                    max={maxDelta}
                    step={1000}
                    value={delta}
                    onChange={(e) => setReallocation(proj.campaignId, Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Button: Apply Simulation */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Applying this reallocation updates the active planning state for all dashboard views.
          </div>
          <button
            onClick={handleApply}
            disabled={Object.values(reallocations).every(v => v === 0)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors ${
              Object.values(reallocations).every(v => v === 0)
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>Apply Reallocation to Planning State</span>
          </button>
        </div>
      </div>
    </div>
  );
}
