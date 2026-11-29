import React, { useState } from 'react';
import { 
  GitMerge, 
  ArrowDown, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  HelpCircle,
  TrendingDown,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

export default function FunnelTab() {
  const { summaryMetrics, campaigns, walkInPerformance } = useGrowth();
  const [selectedCampaignId, setSelectedCampaignId] = useState('ALL');

  // Selected campaign or festival overall
  const activeCamp = selectedCampaignId === 'ALL' 
    ? null 
    : campaigns.find(c => c.campaignId === selectedCampaignId);

  // Compute funnel steps for selected context
  const reach = activeCamp ? activeCamp.reach : summaryMetrics.totalReach;
  const clicks = activeCamp ? activeCamp.clicks : summaryMetrics.totalClicks;
  const sessions = activeCamp ? activeCamp.sessions : summaryMetrics.totalSessions;
  const regStarts = activeCamp ? activeCamp.regStarts : summaryMetrics.totalRegStarts;
  const registrations = activeCamp ? activeCamp.registrations : summaryMetrics.totalExternalRegs;
  const attendees = activeCamp ? activeCamp.uniqueAttendees : summaryMetrics.totalUniqueExternalAttendees;
  const preRegAttendees = activeCamp ? activeCamp.uniqueAttendees : summaryMetrics.totalCampaignAttendees;

  const funnelSteps = [
    {
      id: 'reach',
      label: 'Reported Reach',
      volume: reach,
      subtext: 'Non-deduplicated daily aggregate reach across channels',
      conversionNext: reach > 0 ? Number(((clicks / reach) * 100).toFixed(2)) : 0,
      dropoffNext: reach > 0 ? Number(((1 - clicks / reach) * 100).toFixed(2)) : 0,
      metricLabel: 'Clicks / Reported Reach (CTR on Imp: 3.12%)'
    },
    {
      id: 'clicks',
      label: 'Link Clicks',
      volume: clicks,
      subtext: 'Traffic arriving via campaign URLs / tracking tags',
      conversionNext: clicks > 0 ? Number(((sessions / clicks) * 100).toFixed(1)) : 0,
      dropoffNext: clicks > 0 ? Number(((1 - sessions / clicks) * 100).toFixed(1)) : 0,
      metricLabel: 'Click-to-Session Landing'
    },
    {
      id: 'sessions',
      label: 'Landing Page Sessions',
      volume: sessions,
      subtext: 'Verified visits on fest portal information pages',
      conversionNext: sessions > 0 ? Number(((regStarts / sessions) * 100).toFixed(1)) : 0,
      dropoffNext: sessions > 0 ? Number(((1 - regStarts / sessions) * 100).toFixed(1)) : 0,
      metricLabel: 'Session-to-Intent Conversion'
    },
    {
      id: 'regStarts',
      label: 'Registration Starts',
      volume: regStarts,
      subtext: 'Students initiating ticket checkout / signup forms',
      conversionNext: regStarts > 0 ? Number(((registrations / regStarts) * 100).toFixed(1)) : 0,
      dropoffNext: regStarts > 0 ? Number(((1 - registrations / regStarts) * 100).toFixed(1)) : 0,
      metricLabel: 'Form Completion Rate'
    },
    {
      id: 'registrations',
      label: 'Completed Registrations',
      volume: registrations,
      subtext: 'Verified external students with confirmed entry passes',
      conversionNext: registrations > 0 ? Number(((preRegAttendees / registrations) * 100).toFixed(1)) : 0,
      dropoffNext: registrations > 0 ? Number(((1 - preRegAttendees / registrations) * 100).toFixed(1)) : 0,
      metricLabel: 'Registered Show-Up Rate'
    },
    {
      id: 'attendees',
      label: 'Unique Admitted Attendees',
      volume: attendees,
      subtext: selectedCampaignId === 'ALL' ? '1,925 pre-registered + 125 on-site walk-ins' : 'Physical gate verification on campus grounds',
      conversionNext: null,
      dropoffNext: null,
      metricLabel: 'Final Outcome'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title & Campaign Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Acquisition & Attendance Funnel</h2>
          <p className="text-xs text-slate-500">
            End-to-end conversion waterfall from brand reach to physical check-in on campus grounds
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-slate-500">Filter Funnel By Campaign:</span>
          <select
            value={selectedCampaignId}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm"
          >
            <option value="ALL">All Festival Campaigns (Overall Funnel)</option>
            {campaigns.map(c => (
              <option key={c.campaignId} value={c.campaignId}>
                {c.campaignId} - {c.campaignName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Attribution Limitation Notice Box */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 space-y-1">
          <span className="font-bold text-slate-900 block">Attribution Caveat & Methodological Integrity</span>
          <p className="leading-relaxed">
            Historical records map individuals to campaigns via primary first-touch tracking. Unregistered on-site walk-ins (<strong>125 unique visitors</strong>) bypassed the digital reach-to-registration funnel and checked in directly on festival days via manual verification (managed by Dev Malhotra).
          </p>
        </div>
      </div>

      {/* Funnel Waterfall Display */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-3">
        {funnelSteps.map((step, idx) => {
          const maxVolume = funnelSteps[0].volume || 1;
          const relativeWidth = Math.max(12, Math.round((step.volume / maxVolume) * 100));

          return (
            <div key={step.id} className="relative bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                    Stage {idx + 1}
                  </span>
                  {idx < funnelSteps.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden lg:block -mr-1" />
                  )}
                </div>

                <h4 className="text-xs font-bold text-slate-900 mb-1">{step.label}</h4>
                <div className="text-lg font-bold font-mono text-slate-900 mb-2">
                  {step.volume.toLocaleString()}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug mb-3">
                  {step.subtext}
                </p>
              </div>

              {/* Transition Metric to Next Stage */}
              {step.conversionNext !== null ? (
                <div className="pt-2.5 border-t border-slate-100 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Progress:</span>
                    <span className="font-mono font-bold text-emerald-600">{step.conversionNext}%</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Drop-off:</span>
                    <span className="font-mono font-bold text-rose-600">{step.dropoffNext}%</span>
                  </div>
                </div>
              ) : (
                <div className="pt-2.5 border-t border-slate-100 text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Funnel Destination
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Major Funnel Bottlenecks Diagnostic Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Top 3 Measurable Funnel Bottlenecks</h3>
            <p className="text-xs text-slate-500">Critical attrition points where the growth engine experiences friction</p>
          </div>
          <AlertTriangle className="w-4 h-4 text-amber-500" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Bottleneck 1 */}
          <div className="p-4 rounded-lg bg-rose-50/50 border border-rose-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-900">1. Mid-Funnel Session Bounce</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                77.5% Loss
              </span>
            </div>
            <p className="text-xs text-rose-900 leading-relaxed">
              Out of <strong>24,736 landing page sessions</strong>, only <strong>5,574 initiated registration</strong>. 19,162 interested visitors bounced on the festival homepage without beginning checkout.
            </p>
            <div className="text-[11px] text-rose-800 font-medium pt-1">
              • Action: Implement 1-click mobile WhatsApp registration links.
            </div>
          </div>

          {/* Bottleneck 2 */}
          <div className="p-4 rounded-lg bg-amber-50/50 border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900">2. Paid & Creator No-Show Rate</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                50.0% No-Show
              </span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              <strong>Paid Social (C02)</strong> and <strong>Creator Partners (C03)</strong> lost 1 out of every 2 registered students (515 attendees out of 1,030 registrations). Weak commitment leads to wasted ad spend.
            </p>
            <div className="text-[11px] text-amber-800 font-medium pt-1">
              • Action: Reallocate ₹60,000 to College Partnerships & Referrals.
            </div>
          </div>

          {/* Bottleneck 3 */}
          <div className="p-4 rounded-lg bg-blue-50/50 border border-blue-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900">3. Peak Gate Influx Queuing</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                400 Entries/Hr
              </span>
            </div>
            <p className="text-xs text-blue-900 leading-relaxed">
              At <strong>6:00 PM on Day 1</strong>, scanner influx peaked at 400 entries/hr. Check-in logs also record 50 denied attempts at 10:05 AM Day 1 and 30 unverified pending records on Day 2. Physical gate throughput formed a measurable choke-point.
            </p>
            <div className="text-[11px] text-blue-800 font-medium pt-1">
              • Action: Deploy dedicated QR fast-track express lanes at Main Gate.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
