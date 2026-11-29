import React from 'react';
import { 
  Users, 
  Target, 
  UserCheck, 
  TrendingUp, 
  IndianRupee, 
  Wallet, 
  Zap, 
  CheckCircle2, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  HelpCircle,
  Clock,
  ShieldCheck,
  Building
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  Legend, 
  Cell 
} from 'recharts';
import { useGrowth } from '../../context/GrowthContext';

export default function OverviewTab() {
  const { 
    summaryMetrics, 
    campaigns, 
    dailyTimeline, 
    hourlyCheckins, 
    planningMode,
    simulationResult,
    activeTarget
  } = useGrowth();

  const isLivePlanning = planningMode === 'live_planning';
  const displayedAttendees = isLivePlanning 
    ? simulationResult.projectedTotalAttendees + summaryMetrics.walkInAttendees
    : summaryMetrics.totalUniqueExternalAttendees;

  const displayedSpend = isLivePlanning 
    ? simulationResult.projectedTotalSpend 
    : summaryMetrics.totalSpend;

  const displayedCac = displayedAttendees > 0 
    ? Number((displayedSpend / displayedAttendees).toFixed(2)) 
    : 0;

  // Chart data for daily velocity
  const timelineData = dailyTimeline.slice(-30).map(d => ({
    date: d.date.slice(5),
    registrations: d.registrations,
    cumulativeRegs: d.cumulativeRegistrations,
    spend: d.spend,
    cumulativeSpend: d.cumulativeSpend
  }));

  // Campaign comparison bar data
  const campaignBarData = campaigns.map(c => ({
    name: c.campaignName.replace('Campaigns', '').replace('Partners', '').trim(),
    spend: c.spend,
    attendees: c.uniqueAttendees,
    cac: c.costPerAttendee,
    channel: c.channel
  }));

  // Channel color mapping
  const CHANNEL_COLORS = {
    ambassadors: '#4f46e5',
    paid_social: '#0284c7',
    creators: '#9333ea',
    college_partners: '#16a34a',
    referrals: '#d97706',
    organic: '#0d9488',
    community: '#e11d48',
    walk_in: '#64748b'
  };

  return (
    <div className="space-y-6">
      {/* Planning Mode Banner if Active */}
      {isLivePlanning && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">Live Scenario Planning Mode Active</h4>
              <p className="text-xs text-amber-700">
                Displaying simulated outcomes based on active budget reallocations. Baseline historical actuals remain protected.
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold uppercase text-amber-700">Projected Delta</span>
            <div className="text-base font-bold text-amber-900">
              {simulationResult.deltaAttendees >= 0 ? `+${simulationResult.deltaAttendees}` : simulationResult.deltaAttendees} Attendees
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Strip - 8 Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Unique External Attendees */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Unique Attendees</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {displayedAttendees.toLocaleString()}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {summaryMetrics.attendeeTargetAttainment}% of Target
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Deduplicated external count</span>
            <span className="text-slate-700 font-medium">3,310 total entries</span>
          </div>
        </div>

        {/* Card 2: Attendance Target & Variance */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Attendance Target</span>
            <Target className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {activeTarget.uniqueExternalVisitorsGoal.toLocaleString()}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              displayedAttendees >= activeTarget.uniqueExternalVisitorsGoal
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
              {displayedAttendees - activeTarget.uniqueExternalVisitorsGoal >= 0 ? '+' : ''}
              {(displayedAttendees - activeTarget.uniqueExternalVisitorsGoal).toLocaleString()} gap
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Benchmark: {activeTarget.targetVersion}</span>
            <span className="font-semibold text-slate-700">12–13 Apr 2025</span>
          </div>
        </div>

        {/* Card 3: Total Registrations & Show-Up Rate */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">External Registrations</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {summaryMetrics.totalExternalRegs.toLocaleString()}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {summaryMetrics.trueRegisteredShowUpRate}% Show-up
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>True registered show-up (1,925 / 2,800)</span>
            <span className="text-slate-700 font-medium">₹{summaryMetrics.blendedCostPerReg}/reg</span>
          </div>
        </div>

        {/* Card 4: Blended Cost per Attendee (CAC) */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Blended CAC</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              ₹{displayedCac.toFixed(2)}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              Target: ₹136.36
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Cost per verified attendee</span>
            <span className="text-emerald-600 font-semibold">-2.0% vs target</span>
          </div>
        </div>

        {/* Card 5: Total Marketing Spend */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Spend</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              ₹{displayedSpend.toLocaleString()}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {summaryMetrics.budgetUtilizationPct}% Spent
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Budget: ₹{activeTarget.marketingBudgetInr.toLocaleString()}</span>
            <span className="text-emerald-700 font-medium">₹{summaryMetrics.remainingBudget.toLocaleString()} left</span>
          </div>
        </div>

        {/* Card 6: Remaining Budget */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Unallocated Capital</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              ₹{summaryMetrics.remainingBudget.toLocaleString()}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Reserve Fund
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Safe contingency capacity</span>
            <span className="text-slate-700 font-medium">8.7% buffer</span>
          </div>
        </div>

        {/* Card 7: Top Performing Channel */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Star Channel</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900 truncate">
              College Partnerships
            </span>
            <span className="text-xs font-mono font-bold text-emerald-600">
              85.6% Show
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>385 Attendees • ₹80.52 CAC</span>
            <span className="text-emerald-600 font-semibold">Scale</span>
          </div>
        </div>

        {/* Card 8: Capital Drag Channel */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Underperforming Drag</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900 truncate">
              Creator Partners
            </span>
            <span className="text-xs font-mono font-bold text-rose-600">
              ₹337 CAC
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>₹59k spent • only 175 attended</span>
            <span className="text-rose-600 font-semibold">Cut/Stop</span>
          </div>
        </div>
      </div>

      {/* Main Section: Two-Column Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Registration Velocity & Cumulative Trajectory */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Registration Velocity & Spend Pacing</h3>
              <p className="text-xs text-slate-500">Daily registrations and marketing burn leading up to April 12 festival start</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-indigo-500 inline-block"></span> Daily Registrations
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span> Cumulative Regs
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRegs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(val, name) => [val.toLocaleString(), name === 'registrations' ? 'Daily Registrations' : 'Cumulative Registrations']}
                />
                <Area type="monotone" dataKey="registrations" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRegs)" />
                <Area type="monotone" dataKey="cumulativeRegs" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCum)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-slate-500 block">Peak Daily Volume</span>
              <span className="font-bold font-mono text-slate-800 text-sm">184 Regs/day</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-slate-500 block">Avg Marketing CPL</span>
              <span className="font-bold font-mono text-slate-800 text-sm">₹97.86 / reg</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-slate-500 block">Late Surge (Apr 1-12)</span>
              <span className="font-bold font-mono text-emerald-600 text-sm">41.2% of Total</span>
            </div>
          </div>
        </div>

        {/* Right Col: Target Progress Gauge & Summary */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Target vs Actual Attainment</h3>
              <span className="text-xs px-2 py-0.5 rounded font-mono bg-slate-100 text-slate-600 font-semibold">
                {activeTarget.targetVersion}
              </span>
            </div>

            {/* Target Progress Bar */}
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-600">Unique External Attendees</span>
                  <span className="font-mono text-slate-900">
                    {displayedAttendees.toLocaleString()} / {activeTarget.uniqueExternalVisitorsGoal.toLocaleString()} ({summaryMetrics.attendeeTargetAttainment}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200/60">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, summaryMetrics.attendeeTargetAttainment)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-600">External Registrations</span>
                  <span className="font-mono text-slate-900">
                    {summaryMetrics.totalExternalRegs.toLocaleString()} / {activeTarget.registrationGoal.toLocaleString()} (87.5%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200/60">
                  <div 
                    className="h-full rounded-full bg-blue-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, (summaryMetrics.totalExternalRegs / activeTarget.registrationGoal) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-600">Marketing Budget Utilized</span>
                  <span className="font-mono text-slate-900">
                    ₹{displayedSpend.toLocaleString()} / ₹{activeTarget.marketingBudgetInr.toLocaleString()} ({summaryMetrics.budgetUtilizationPct}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200/60">
                  <div 
                    className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, summaryMetrics.budgetUtilizationPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Audit Verification Note */}
          <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200/80 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Deduplication & Rigor Audit</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              External check-in records (1,321 singles, 246 doubles, 475 triples, 8 quadruples) deduplicate to exactly <strong>2,050 unique external attendees</strong> (1,925 pre-registered + 125 walk-ins). 40 non-external attendees (20 internal, 10 staff, 10 test) are excluded.
            </p>
          </div>
        </div>
      </div>

      {/* Second Row: Campaign Performance Breakdown & Gate Congestion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Campaign Comparison Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Campaign Efficiency Comparison</h3>
              <p className="text-xs text-slate-500">Spend vs Delivered Attendees across acquisition campaigns</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-indigo-600 inline-block"></span> Spend (₹)
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span> Attendees Delivered
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignBarData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-15} textAnchor="end" tickLine={false} />
                <YAxis yAxisId="left" stroke="#6366f1" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(val, name) => [name === 'spend' ? `₹${val.toLocaleString()}` : val.toLocaleString(), name === 'spend' ? 'Spend' : 'Attendees']}
                />
                <Bar yAxisId="left" dataKey="spend" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="attendees" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Col: Gate Congestion Telemetry */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Gate Check-in Influx</h3>
              <p className="text-xs text-slate-500">Hourly traffic on 12–13 April</p>
            </div>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-2.5">
            {hourlyCheckins.slice(0, 7).map((h, idx) => {
              const maxVal = 400; // Peak at 18:00
              const pct = (h.total / maxVal) * 100;
              const isPeak = h.total >= 300;

              return (
                <div key={h.time} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-slate-600">{h.time}</span>
                    <span className="font-semibold text-slate-800">
                      {h.total} entries {isPeak && <span className="text-[10px] text-rose-600 font-bold ml-1">(Peak Bottleneck)</span>}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                    <div 
                      className={`h-full ${isPeak ? 'bg-rose-500' : 'bg-indigo-500'} rounded-full`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800 space-y-1">
            <span className="font-bold block">Gate Admission Telemetry</span>
            <p className="text-[11px] leading-relaxed">
              Logs record 50 denied attempts at 10:05 AM Day 1 and 30 unverified pending records at 16:20 Day 2. The dataset does not state confirmed mechanical/network causes. Operational recommendation: deploy 2 offline backup fast-track scanners.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
