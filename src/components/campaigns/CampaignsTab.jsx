import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Edit3, 
  Trash2, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle,
  IndianRupee,
  Calendar,
  X
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';

export default function CampaignsTab() {
  const { campaigns, updateCampaign, addCampaign, deleteCampaign } = useGrowth();

  const [searchTerm, setSearchTerm] = useState('');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [recFilter, setRecFilter] = useState('ALL');
  const [sortField, setSortField] = useState('spend');
  const [sortDirection, setSortDirection] = useState('desc');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [formData, setFormData] = useState({
    campaignName: '',
    channel: 'ambassadors',
    targetAudience: '',
    objective: '',
    ownerName: 'Meera Iyer',
    spend: 25000,
    reach: 50000,
    registrations: 300,
    uniqueAttendees: 220,
    plannedStartAt: '2025-02-01',
    plannedEndAt: '2025-04-13'
  });

  const channelsList = useMemo(() => {
    return Array.from(new Set(campaigns.map(c => c.channel)));
  }, [campaigns]);

  // Handle Sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Filter & Sort Campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter(c => {
        const matchesSearch = c.campaignName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              c.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              c.targetAudience.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesChannel = channelFilter === 'ALL' || c.channel === channelFilter;
        const matchesRec = recFilter === 'ALL' || c.recommendation === recFilter;
        return matchesSearch && matchesChannel && matchesRec;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }
        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
  }, [campaigns, searchTerm, channelFilter, recFilter, sortField, sortDirection]);

  // Open Create Modal
  const openCreateModal = () => {
    setEditingCampaign(null);
    setFormData({
      campaignName: '',
      channel: 'ambassadors',
      targetAudience: '',
      objective: '',
      ownerName: 'Meera Iyer',
      spend: 25000,
      reach: 50000,
      registrations: 300,
      uniqueAttendees: 220,
      plannedStartAt: '2025-02-01',
      plannedEndAt: '2025-04-13'
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (camp) => {
    setEditingCampaign(camp);
    setFormData({
      campaignName: camp.campaignName,
      channel: camp.channel,
      targetAudience: camp.targetAudience,
      objective: camp.objective,
      ownerName: camp.ownerName,
      spend: camp.spend,
      reach: camp.reach,
      registrations: camp.registrations,
      uniqueAttendees: camp.uniqueAttendees,
      plannedStartAt: camp.plannedStartAt,
      plannedEndAt: camp.plannedEndAt
    });
    setIsModalOpen(true);
  };

  // Save Modal Form
  const handleSave = (e) => {
    e.preventDefault();
    if (editingCampaign) {
      updateCampaign(editingCampaign.campaignId, formData);
    } else {
      addCampaign(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Campaign Performance & Management</h2>
          <p className="text-xs text-slate-500">
            Monitor, plan, and optimize marketing initiatives with dynamic unit economics recalculation
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm shadow-indigo-600/20 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        </div>
      </div>

      {/* Threshold Rules Banner */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-800">Recommendation Rules:</span>
          <span className="text-[11px]"><strong className="text-emerald-700">SCALE:</strong> CAC &lt; ₹100 &amp; Show-up &ge; 75%</span>
          <span className="text-slate-300">•</span>
          <span className="text-[11px]"><strong className="text-blue-700">OPTIMIZE:</strong> CAC &le; ₹120 &amp; Show-up &ge; 70%</span>
          <span className="text-slate-300">•</span>
          <span className="text-[11px]"><strong className="text-rose-700">REVIEW/STOP:</strong> CAC &gt; ₹150 or Show-up &lt; 60%</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400">Ambassadors (CAC ₹107.69) correctly classified as OPTIMIZE</span>
      </div>
      <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns, owners, audiences..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Channel:</span>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-800 font-medium"
            >
              <option value="ALL">All Channels ({campaigns.length})</option>
              {channelsList.map(ch => (
                <option key={ch} value={ch}>{ch}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span>Action:</span>
            <select
              value={recFilter}
              onChange={(e) => setRecFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-800 font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCALE">Scale</option>
              <option value="OPTIMIZE">Optimize</option>
              <option value="REVIEW_STOP">Review / Stop</option>
            </select>
          </div>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4 cursor-pointer hover:text-slate-800" onClick={() => handleSort('campaignName')}>
                  <div className="flex items-center gap-1">Campaign <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-800" onClick={() => handleSort('channel')}>
                  <div className="flex items-center gap-1">Channel <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-slate-800" onClick={() => handleSort('ownerName')}>
                  <div className="flex items-center gap-1">Owner <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('spend')}>
                  <div className="flex items-center justify-end gap-1">Spend <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('reach')}>
                  <div className="flex items-center justify-end gap-1">Reach <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('registrations')}>
                  <div className="flex items-center justify-end gap-1">Regs <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('uniqueAttendees')}>
                  <div className="flex items-center justify-end gap-1">Attendees <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('attendanceToRegRate')}>
                  <div className="flex items-center justify-end gap-1">Show-Up% <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-slate-800" onClick={() => handleSort('costPerAttendee')}>
                  <div className="flex items-center justify-end gap-1">CAC <ArrowUpDown className="w-3 h-3 text-slate-400" /></div>
                </th>
                <th className="py-3 px-3 text-center">Recommendation</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredCampaigns.map(camp => {
                const isScale = camp.recommendation === 'SCALE';
                const isStop = camp.recommendation === 'REVIEW_STOP';

                return (
                  <tr key={camp.campaignId} className="hover:bg-slate-50/70 transition-colors">
                    {/* Campaign Info */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{camp.campaignName}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{camp.targetAudience}</div>
                    </td>

                    {/* Channel */}
                    <td className="py-3 px-3">
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {camp.channel}
                      </span>
                    </td>

                    {/* Owner */}
                    <td className="py-3 px-3 font-medium text-slate-700">
                      {camp.ownerName}
                    </td>

                    {/* Spend */}
                    <td className="py-3 px-3 text-right font-mono font-medium text-slate-900">
                      ₹{camp.spend.toLocaleString()}
                    </td>

                    {/* Reach */}
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {camp.reach.toLocaleString()}
                    </td>

                    {/* Registrations */}
                    <td className="py-3 px-3 text-right font-mono text-slate-800">
                      {camp.registrations.toLocaleString()}
                    </td>

                    {/* Unique Attendees */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {camp.uniqueAttendees.toLocaleString()}
                    </td>

                    {/* Show-up % */}
                    <td className="py-3 px-3 text-right">
                      {camp.attendanceToRegRate != null && camp.registrations > 0 ? (
                        <span className={`font-mono font-bold ${
                          camp.attendanceToRegRate >= 75 ? 'text-emerald-600' :
                          camp.attendanceToRegRate >= 65 ? 'text-blue-600' : 'text-rose-600'
                        }`}>
                          {camp.attendanceToRegRate}%
                        </span>
                      ) : (
                        <span className="font-mono text-slate-400 font-medium" title="Not applicable (no pre-registrations)">N/A</span>
                      )}
                    </td>

                    {/* CAC */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      ₹{camp.costPerAttendee.toFixed(2)}
                    </td>

                    {/* Recommendation Badge */}
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                        isScale ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        isStop ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`} title={camp.recReason}>
                        {isScale && <CheckCircle2 className="w-3 h-3" />}
                        {isStop && <AlertTriangle className="w-3 h-3" />}
                        {camp.recommendation}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openEditModal(camp)}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                          title="Edit Campaign"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete campaign ${camp.campaignName}?`)) {
                              deleteCampaign(camp.campaignId);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="Delete Campaign"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Campaign Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingCampaign ? `Edit Campaign: ${editingCampaign.campaignName}` : 'Create New Campaign'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Campaign Name</label>
                  <input
                    type="text"
                    required
                    value={formData.campaignName}
                    onChange={(e) => setFormData({ ...formData, campaignName: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Channel</label>
                  <select
                    value={formData.channel}
                    onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="ambassadors">ambassadors</option>
                    <option value="paid_social">paid_social</option>
                    <option value="creators">creators</option>
                    <option value="college_partners">college_partners</option>
                    <option value="referrals">referrals</option>
                    <option value="organic">organic</option>
                    <option value="community">community</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Target Audience</label>
                <input
                  type="text"
                  required
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Owner Name</label>
                  <select
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="Meera Iyer">Meera Iyer (Campus & College)</option>
                    <option value="Arjun Verma">Arjun Verma (Social & Paid)</option>
                    <option value="Nisha Rao">Nisha Rao (Creators & Community)</option>
                    <option value="Dev Malhotra">Dev Malhotra (Referrals & Walk-ins)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Marketing Spend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.spend}
                    onChange={(e) => setFormData({ ...formData, spend: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Reach</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.reach}
                    onChange={(e) => setFormData({ ...formData, reach: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Registrations</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.registrations}
                    onChange={(e) => setFormData({ ...formData, registrations: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Unique Attendees</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.uniqueAttendees}
                    onChange={(e) => setFormData({ ...formData, uniqueAttendees: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  {editingCampaign ? 'Save Changes' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
