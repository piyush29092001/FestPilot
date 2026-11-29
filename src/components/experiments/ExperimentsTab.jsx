import React, { useState } from 'react';
import { 
  FlaskConical, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  TrendingUp, 
  Clock, 
  Edit3, 
  Trash2,
  X,
  ShieldCheck,
  Scale
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

export default function ExperimentsTab() {
  const { experiments, addExperiment, updateExperiment, deleteExperiment } = useGrowth();

  const [decisionFilter, setDecisionFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    hypothesis: '',
    targetAudience: '',
    primaryKpi: 'Registration-to-Attendance Rate',
    baseline: 68.8,
    successThreshold: 80.0,
    failureThreshold: 65.0,
    budget: 15000,
    timeline: '2025-03-15 to 2025-04-12',
    currentResult: 75.0,
    status: 'In Progress',
    decision: 'Optimize',
    notes: ''
  });

  const filteredExperiments = experiments.filter(e => {
    return decisionFilter === 'ALL' || e.decision === decisionFilter;
  });

  const openCreateModal = () => {
    setEditingExp(null);
    setFormData({
      name: '',
      hypothesis: '',
      targetAudience: '',
      primaryKpi: 'Registration-to-Attendance Rate',
      baseline: 68.8,
      successThreshold: 80.0,
      failureThreshold: 65.0,
      budget: 15000,
      timeline: '2025-03-15 to 2025-04-12',
      currentResult: 75.0,
      status: 'In Progress',
      decision: 'Optimize',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (exp) => {
    setEditingExp(exp);
    setFormData({ ...exp });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingExp) {
      updateExperiment(editingExp.id, formData);
    } else {
      addExperiment(formData);
    }
    setIsModalOpen(false);
  };

  const getDecisionBadge = (decision) => {
    if (decision === 'Scale') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" /> Scale Experiment
        </span>
      );
    }
    if (decision === 'Optimize') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <TrendingUp className="w-3 h-3" /> Optimize Funnel
        </span>
      );
    }
    if (decision === 'Stop') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <AlertTriangle className="w-3 h-3" /> Stop / Terminate
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <HelpCircle className="w-3 h-3" /> Insufficient Evidence
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Growth Experimentation Matrix</h2>
          <p className="text-xs text-slate-500">
            Formulate hypotheses, define measurable thresholds, and enforce disciplined scale/stop decisions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={decisionFilter}
            onChange={(e) => setDecisionFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Decisions ({experiments.length})</option>
            <option value="Scale">Scale Only</option>
            <option value="Optimize">Optimize Only</option>
            <option value="Stop">Stop Only</option>
            <option value="Insufficient Evidence">Insufficient Evidence</option>
          </select>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Experiment</span>
          </button>
        </div>
      </div>

      {/* Statistical Rigor Governance Box */}
      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-slate-900">Statistical Decision Principles:</span>
          <p className="text-[11px] leading-relaxed text-slate-600">
            Correlation is never treated as proof of causality. Scaling is strictly gated by verified baseline lift (lift &ge; threshold) and adequate sample size (n &ge; 250). If logging tracking links fail, the experiment is flagged as <em>Insufficient Evidence</em> rather than prematurely scaled.
          </p>
        </div>
      </div>

      {/* Experiments Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredExperiments.map(exp => (
          <div 
            key={exp.id}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-300 transition-all space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {exp.id}
                </span>
                <h3 className="text-sm font-bold text-slate-900">{exp.name}</h3>
              </div>
              <div className="flex items-center gap-3">
                {getDecisionBadge(exp.decision)}
                <div className="flex items-center gap-1 text-slate-400">
                  <button onClick={() => openEditModal(exp)} className="p-1 hover:text-indigo-600 rounded">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteExperiment(exp.id)} className="p-1 hover:text-rose-600 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hypothesis & Audience */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-1">
                <span className="font-semibold text-slate-500 block uppercase text-[10px]">Hypothesis</span>
                <p className="text-slate-800 leading-relaxed font-medium">{exp.hypothesis}</p>
                <div className="text-[11px] text-slate-500 pt-1">
                  <strong>Target Audience:</strong> {exp.targetAudience}
                </div>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <span className="font-semibold text-slate-500 block uppercase text-[10px]">Execution Parameters</span>
                <div className="flex justify-between py-0.5">
                  <span className="text-slate-600">Primary KPI:</span>
                  <span className="font-semibold text-slate-900">{exp.primaryKpi}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-slate-600">Budget:</span>
                  <span className="font-mono font-bold text-slate-900">₹{exp.budget.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-slate-600">Timeline:</span>
                  <span className="font-mono text-slate-700">{exp.timeline}</span>
                </div>
              </div>
            </div>

            {/* Thresholds & Current Result */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-center text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Historical Baseline</span>
                <span className="font-mono font-bold text-slate-700 text-sm">{exp.baseline}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100">
                <span className="text-emerald-700 block text-[10px] uppercase font-semibold">Success Threshold</span>
                <span className="font-mono font-bold text-emerald-700 text-sm">≥ {exp.successThreshold}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-50/50 border border-rose-100">
                <span className="text-rose-700 block text-[10px] uppercase font-semibold">Failure Threshold</span>
                <span className="font-mono font-bold text-rose-700 text-sm">&lt; {exp.failureThreshold}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100">
                <span className="text-indigo-700 block text-[10px] uppercase font-semibold">Observed Result</span>
                <span className="font-mono font-bold text-indigo-700 text-sm">{exp.currentResult}%</span>
              </div>
            </div>

            {/* Findings & Notes */}
            {exp.notes && (
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                <strong>Audit Notes:</strong> {exp.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingExp ? 'Edit Experiment' : 'Create Growth Experiment'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Experiment Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Hypothesis</label>
                <textarea
                  rows="2"
                  required
                  value={formData.hypothesis}
                  onChange={(e) => setFormData({ ...formData, hypothesis: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Audience</label>
                  <input
                    type="text"
                    required
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Budget (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Baseline</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.baseline}
                    onChange={(e) => setFormData({ ...formData, baseline: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Success Thr.</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.successThreshold}
                    onChange={(e) => setFormData({ ...formData, successThreshold: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Failure Thr.</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.failureThreshold}
                    onChange={(e) => setFormData({ ...formData, failureThreshold: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Result</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.currentResult}
                    onChange={(e) => setFormData({ ...formData, currentResult: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Decision</label>
                  <select
                    value={formData.decision}
                    onChange={(e) => setFormData({ ...formData, decision: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Scale">Scale</option>
                    <option value="Optimize">Optimize</option>
                    <option value="Stop">Stop</option>
                    <option value="Insufficient Evidence">Insufficient Evidence</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  {editingExp ? 'Save Changes' : 'Create Experiment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
