import React, { useState } from 'react';
import { 
  Database, 
  FileSpreadsheet, 
  Search, 
  Upload, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Download,
  BookOpen
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';
import { parseAttendeeExcel, validateDatasetIntegrity } from '../../utils/excelParser';

export default function DataExplorerTab() {
  const { historicalBaseline, campaigns, event, targets } = useGrowth();

  const [activeSheet, setActiveSheet] = useState('Campaigns');
  const [searchTerm, setSearchTerm] = useState('');
  const [importStatus, setImportStatus] = useState(null);

  // Available sheets to explore
  const sheets = [
    { id: 'Campaigns', name: 'Campaigns (7 rows)' },
    { id: 'Targets', name: 'Targets & Plans (2 rows)' },
    { id: 'Daily Marketing', name: 'Daily Marketing (483 rows)' },
    { id: 'Check-ins Telemetry', name: 'Check-ins Telemetry (3,390 rows)' },
    { id: 'Data Dictionary', name: 'Field Guide & Schema' },
    { id: 'Attribution Rules', name: 'Attribution Methodology' }
  ];

  // Handle Excel Upload with SheetJS
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result;
        const parsed = parseAttendeeExcel(buffer);
        const validation = validateDatasetIntegrity(parsed);

        setImportStatus({
          fileName: file.name,
          success: validation.isValid,
          sheetCount: parsed.sheetNames.length,
          warnings: validation.warnings,
          issues: validation.issues,
          message: validation.isValid 
            ? `Successfully parsed ${file.name}. Schema integrity verified.` 
            : `Validation warning in ${file.name}`
        });
      } catch (err) {
        setImportStatus({
          fileName: file.name,
          success: false,
          issues: [err.message],
          warnings: [],
          message: `Failed to parse Excel file: ${err.message}`
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Dataset Explorer & Schema Inspector</h2>
          <p className="text-xs text-slate-500">
            Inspect raw ground-truth tables, data dictionaries, attribution rules, and upload external Excel workbooks
          </p>
        </div>

        {/* Upload Excel Button */}
        <label className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-sm cursor-pointer transition-colors">
          <Upload className="w-4 h-4 text-indigo-600" />
          <span>Upload Custom Excel (.xlsx)</span>
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Import Status Alert */}
      {importStatus && (
        <div className={`p-4 rounded-xl border text-xs space-y-2 ${
          importStatus.success ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <div className="flex items-center gap-2 font-bold">
            {importStatus.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
            <span>{importStatus.message}</span>
          </div>
          {importStatus.warnings?.length > 0 && (
            <div className="pl-6 space-y-0.5 text-[11px]">
              {importStatus.warnings.map((w, idx) => (
                <div key={idx}>• {w}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sheet Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 text-xs">
        {sheets.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSheet(s.id)}
            className={`px-3 py-2 rounded-t-lg font-semibold transition-colors whitespace-nowrap ${
              activeSheet === s.id
                ? 'bg-white border-t border-x border-slate-200 text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Sheet View: Campaigns Table */}
      {activeSheet === 'Campaigns' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-900">Campaigns Master Table (7 records)</span>
            <span className="text-slate-400 font-mono">Source: Campaigns Sheet</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Campaign Name</th>
                  <th className="py-2.5 px-3">Channel</th>
                  <th className="py-2.5 px-3">Target Audience</th>
                  <th className="py-2.5 px-3">Owner</th>
                  <th className="py-2.5 px-3 text-right">Spend</th>
                  <th className="py-2.5 px-3 text-right">Attendees</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map(c => (
                  <tr key={c.campaignId} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-600">{c.campaignId}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{c.campaignName}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{c.channel}</td>
                    <td className="py-2.5 px-3 text-slate-500">{c.targetAudience}</td>
                    <td className="py-2.5 px-3 text-slate-700">{c.ownerName}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{c.spend.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">{c.uniqueAttendees}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sheet View: Targets Table */}
      {activeSheet === 'Targets' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-900">Targets Master Table</span>
            <span className="text-slate-400 font-mono">Source: Targets Sheet</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {targets.map(t => (
              <div key={t.targetVersion} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-slate-900 text-sm">{t.targetVersion}</span>
                  <span className="text-[11px] font-mono text-slate-500">Effective: {t.effectiveAt}</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Identified Audience Goal:</span>
                    <span className="font-mono font-bold text-slate-900">{t.identifiedExternalPeopleGoal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Registration Goal:</span>
                    <span className="font-mono font-bold text-slate-900">{t.registrationGoal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Unique External Attendees Goal:</span>
                    <span className="font-mono font-bold text-emerald-600">{t.uniqueExternalVisitorsGoal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Approved Marketing Budget:</span>
                    <span className="font-mono font-bold text-slate-900">₹{t.marketingBudgetInr.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sheet View: Daily Marketing Sample */}
      {activeSheet === 'Daily Marketing' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-slate-900">Daily Marketing Telemetry (483 records)</span>
              <p className="text-slate-500 text-[11px]">Displaying recent daily spend and traffic records</p>
            </div>
            <span className="text-slate-400 font-mono">15 Jan – 13 Apr 2025</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Spend (₹)</th>
                  <th className="py-2.5 px-3 text-right">Daily Regs</th>
                  <th className="py-2.5 px-3 text-right">Cum. Regs</th>
                  <th className="py-2.5 px-3 text-right">Clicks</th>
                  <th className="py-2.5 px-3 text-right">Sessions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {historicalBaseline.dailyTimeline.slice(-15).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-slate-800">{row.date}</td>
                    <td className="py-2.5 px-3 text-right text-slate-900">₹{row.spend.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-indigo-600">{row.registrations}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{row.cumulativeRegistrations.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">{row.clicks.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">{row.sessions.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sheet View: Check-ins Telemetry */}
      {activeSheet === 'Check-ins Telemetry' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-slate-900">Hardware Gate Telemetry (Sanitized)</span>
              <p className="text-slate-500 text-[11px]">3,390 records • Deduplicated to 2,050 unique external individuals</p>
            </div>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              PII Sanitized
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Admitted Records</span>
              <span className="font-bold font-mono text-base text-slate-900">3,310</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Denied Attempts</span>
              <span className="font-bold font-mono text-base text-rose-600">50 (10:05 AM Day 1)</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Pending / Unverified</span>
              <span className="font-bold font-mono text-base text-amber-600">30 (Day 2 Station 3)</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Unique External</span>
              <span className="font-bold font-mono text-base text-emerald-600">2,050 Individuals</span>
            </div>
          </div>
        </div>
      )}

      {/* Sheet View: Data Dictionary */}
      {activeSheet === 'Data Dictionary' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Field Guide & Table Specifications</span>
          </div>

          <div className="space-y-3 leading-relaxed text-slate-700">
            <div>
              <strong className="text-slate-900">People Table:</strong> Stores individual attributes (`person_id`, `person_type`, `first_touch_source`, `first_campaign_id`). `person_type` differentiates `external` attendees (3,625) from `internal` college organizing students (40), `staff` (10), and `test` credentials (10).
            </div>
            <div>
              <strong className="text-slate-900">Check-ins Table:</strong> Stores timestamped scanner admissions. Multiple admissions per person are common due to 2-day passes and gate re-entry. Only `result == 'admitted'` records linked to `person_type == 'external'` are counted toward actual attendance.
            </div>
            <div>
              <strong className="text-slate-900">Registrations Table:</strong> Stores confirmed event registrations (2,840 records: 2,800 external, 40 internal).
            </div>
          </div>
        </div>
      )}

      {/* Sheet View: Attribution Methodology */}
      {activeSheet === 'Attribution Rules' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Attribution & Deduplication Methodology</span>
          </div>

          <div className="space-y-3 leading-relaxed text-slate-700">
            <p>
              1. <strong>Primary Source Attribution:</strong> Attendance and registrations are attributed to campaigns via `registration.campaign_id` (or `person.first_campaign_id` for pre-registered attendees).
            </p>
            <p>
              2. <strong>Walk-In Handling:</strong> 125 external attendees entered the grounds with no pre-existing campaign registration (`first_touch_source == 'walk_in'`). Rather than falsely attributing these to digital campaigns, they are tracked as a separate on-site acquisition channel.
            </p>
            <p>
              3. <strong>Zero-Imputation Policy:</strong> Missing or duplicate IDs are handled transparently. 2 duplicate marketing log rows and 20 duplicate check-in events are deduplicated without altering raw underlying transaction counts.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
