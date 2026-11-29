import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Edit3, 
  X, 
  Check, 
  Calendar, 
  User, 
  Target, 
  TrendingUp, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function ActionCard({ 
  proposal, 
  onApprove, 
  onDismiss, 
  isAdded = false,
  campaigns = [] 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const [formData, setFormData] = useState({
    title: proposal.title || 'Growth Action Item',
    description: proposal.description || '',
    campaignId: proposal.campaignId || 'C04',
    campaignName: proposal.campaignName || 'College Partnerships',
    owner: proposal.owner || 'Meera Iyer',
    deadline: proposal.deadline || '2025-05-15',
    priority: proposal.priority || 'High',
    impact: proposal.expectedImpact || proposal.impact || '',
    evidence: proposal.supportingEvidence || proposal.evidence || ''
  });

  if (isDismissed) {
    return null;
  }

  const priorityColor = {
    High: 'bg-rose-50 text-rose-700 border-rose-200',
    HIGH: 'bg-rose-50 text-rose-700 border-rose-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-blue-50 text-blue-700 border-blue-200',
    LOW: 'bg-blue-50 text-blue-700 border-blue-200'
  }[formData.priority] || 'bg-slate-100 text-slate-700 border-slate-200';

  const handleApprove = () => {
    onApprove({
      id: proposal.id || `TASK-AI-${Date.now().toString().slice(-4)}`,
      title: formData.title,
      description: formData.description,
      campaignId: formData.campaignId,
      campaignName: formData.campaignName,
      owner: formData.owner,
      deadline: formData.deadline,
      priority: formData.priority,
      status: 'To Do',
      impact: formData.impact,
      evidence: formData.evidence
    });
    setIsEditing(false);
  };

  const handleCampaignChange = (e) => {
    const selectedId = e.target.value;
    const match = campaigns.find(c => c.campaignId === selectedId);
    setFormData(prev => ({
      ...prev,
      campaignId: selectedId,
      campaignName: match ? match.campaignName : prev.campaignName
    }));
  };

  return (
    <div className="mt-3.5 rounded-xl border border-indigo-200 bg-white shadow-sm overflow-hidden text-xs transition-all">
      {/* Card Header */}
      <div className="bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/40 px-3.5 py-2.5 border-b border-indigo-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-indigo-600 text-white shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="font-bold text-indigo-950 uppercase tracking-wider text-[10px]">
            AI Growth Proposal
          </span>
          <span className="font-medium text-slate-400 text-[10px]">• Requires Confirmation</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${priorityColor}`}>
            {formData.priority} Priority
          </span>
          {!isAdded && !isEditing && (
            <button
              onClick={() => setIsDismissed(true)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-100"
              title="Dismiss proposal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 space-y-3">
        {isEditing ? (
          <div className="space-y-2.5">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Task Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full mt-0.5 px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-semibold text-slate-900 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Operational Brief</label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full mt-0.5 px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Linked Campaign</label>
                <select
                  value={formData.campaignId}
                  onChange={handleCampaignChange}
                  className="w-full mt-0.5 px-2 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800 bg-white"
                >
                  {campaigns.map(c => (
                    <option key={c.campaignId} value={c.campaignId}>
                      {c.campaignName} ({c.campaignId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Owner</label>
                <input
                  type="text"
                  value={formData.owner}
                  onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                  className="w-full mt-0.5 px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Deadline</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full mt-0.5 px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full mt-0.5 px-2 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800 bg-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Expected Impact</label>
              <input
                type="text"
                value={formData.impact}
                onChange={(e) => setFormData({ ...formData, impact: e.target.value })}
                className="w-full mt-0.5 px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-slate-800"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-sm">{formData.title}</h4>
            <p className="text-slate-600 text-xs leading-relaxed">{formData.description}</p>

            {/* 2x2 Metadata Grid */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-600">
                <Target className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-medium">Campaign:</span>
                <span className="font-semibold text-slate-900 truncate">{formData.campaignName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <User className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-medium">Owner:</span>
                <span className="font-semibold text-slate-900">{formData.owner}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-medium">Deadline:</span>
                <span className="font-semibold text-slate-900">{formData.deadline}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-medium">Impact:</span>
                <span className="font-semibold text-emerald-700 truncate">{formData.impact || 'High'}</span>
              </div>
            </div>

            {formData.evidence && (
              <div className="p-2 rounded bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600 flex items-start gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                <span><strong className="text-slate-700">Evidence:</strong> {formData.evidence}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Footer / Actions */}
      <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        {isAdded ? (
          <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Approved & Created in Task Manager (Persisted)</span>
          </div>
        ) : isEditing ? (
          <div className="flex items-center justify-end gap-2 w-full">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-medium text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApprove}
              className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save & Create Task</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <button
              onClick={() => setIsEditing(true)}
              className="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded text-xs font-medium flex items-center gap-1 transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Details</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDismissed(true)}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 rounded text-xs font-medium transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={handleApprove}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Approve & Create Task</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
