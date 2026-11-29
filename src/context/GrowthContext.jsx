import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import defaultDataset from '../data/dataset.json';
import initialTasks from '../data/initialTasks.json';
import initialExperiments from '../data/initialExperiments.json';
import { 
  calculateCampaignAnalytics, 
  simulateBudgetReallocation,
  evaluateCampaignRecommendation 
} from '../utils/dataProcessor';

const STORAGE_KEY = 'festpilot_v2_state';
const CURRENT_VERSION = '2.0.0';

const GrowthContext = createContext(null);

export function GrowthProvider({ children }) {
  // Load saved state or fall back to defaults
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.version === CURRENT_VERSION) {
          return {
            campaigns: parsed.campaigns || defaultDataset.campaignPerformance,
            tasks: parsed.tasks || initialTasks,
            experiments: parsed.experiments || initialExperiments,
            activeTargetVersion: parsed.activeTargetVersion || 'revised',
            planningMode: parsed.planningMode || 'historical',
            reallocations: parsed.reallocations || {},
            planningAssumptions: parsed.planningAssumptions || {
              diminishingReturnsRate: 0.15,
              totalPlanningBudget: 300000
            }
          };
        }
      }
    } catch (e) {
      console.warn('Failed to load FestPilot state from localStorage:', e);
    }

    return {
      campaigns: defaultDataset.campaignPerformance,
      tasks: initialTasks,
      experiments: initialExperiments,
      activeTargetVersion: 'revised',
      planningMode: 'historical',
      reallocations: {},
      planningAssumptions: {
        diminishingReturnsRate: 0.15,
        totalPlanningBudget: 300000
      }
    };
  });

  // Save to localStorage on state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: CURRENT_VERSION,
        ...state
      }));
    } catch (e) {
      console.error('Failed to persist FestPilot state:', e);
    }
  }, [state]);

  // Read-only reference to original historical ground truth
  const historicalBaseline = defaultDataset;

  // Active Target definition
  const activeTarget = useMemo(() => {
    const isRevised = state.activeTargetVersion === 'revised';
    return defaultDataset.targets.find(t => 
      isRevised ? t.targetVersion.includes('revised') : t.targetVersion.includes('launch')
    ) || defaultDataset.targets[1];
  }, [state.activeTargetVersion]);

  // Dynamic campaign metrics with recommendation tagging
  const processedCampaigns = useMemo(() => {
    return state.campaigns.map(camp => {
      const spend = Number(camp.spend) || 0;
      const impressions = Number(camp.impressions) || 0;
      const reach = Number(camp.reach) || 0;
      const clicks = Number(camp.clicks) || 0;
      const sessions = Number(camp.sessions) || 0;
      const regStarts = Number(camp.regStarts) || 0;
      const regs = Number(camp.registrations) || 0;
      const attendees = Number(camp.uniqueAttendees) || 0;

      // CTR = clicks / impressions
      const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
      // Click-to-Reach Ratio = clicks / reported_reach
      const clickToReachRate = reach > 0 ? Number(((clicks / reach) * 100).toFixed(2)) : 0;
      const cpc = clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0;
      const costPerReg = regs > 0 ? Number((spend / regs).toFixed(2)) : 0;
      const costPerAtt = attendees > 0 ? Number((spend / attendees).toFixed(2)) : 0;
      // True registered show-up rate (null if no pre-registrations exist, e.g. walk-ins)
      const showUpRate = regs > 0 ? Number(((attendees / regs) * 100).toFixed(1)) : null;
      const clickToSessionRate = clicks > 0 ? Number(((sessions / clicks) * 100).toFixed(1)) : 0;
      const sessionToStartRate = sessions > 0 ? Number(((regStarts / sessions) * 100).toFixed(1)) : 0;
      const startToRegRate = regStarts > 0 ? Number(((regs / regStarts) * 100).toFixed(1)) : 0;

      const rec = evaluateCampaignRecommendation(costPerAtt, showUpRate, costPerReg);

      return {
        ...camp,
        spend,
        impressions,
        reach,
        clicks,
        sessions,
        regStarts,
        registrations: regs,
        uniqueAttendees: attendees,
        ctr,
        clickToReachRate,
        cpc,
        costPerRegistration: costPerReg,
        costPerAttendee: costPerAtt,
        showUpRate,
        attendanceToRegRate: showUpRate,
        clickToSessionRate,
        sessionToStartRate,
        startToRegRate,
        recommendation: rec.recommendation,
        badgeColor: rec.badgeColor,
        recReason: rec.reason,
        recAction: rec.action
      };
    });
  }, [state.campaigns]);

  // Overall Funnel & KPI summary
  const summaryMetrics = useMemo(() => {
    const totalSpend = processedCampaigns.reduce((sum, c) => sum + c.spend, 0);
    const totalImpressions = processedCampaigns.reduce((sum, c) => sum + (c.impressions || 0), 0);
    const totalReach = processedCampaigns.reduce((sum, c) => sum + c.reach, 0);
    const totalClicks = processedCampaigns.reduce((sum, c) => sum + c.clicks, 0);
    const totalSessions = processedCampaigns.reduce((sum, c) => sum + c.sessions, 0);
    const totalRegStarts = processedCampaigns.reduce((sum, c) => sum + c.regStarts, 0);
    const totalIdentified = processedCampaigns.reduce((sum, c) => sum + (c.identifiedPeople || 0), 0) + (defaultDataset.walkInPerformance.identifiedPeople || 125);
    const totalExternalRegs = processedCampaigns.reduce((sum, c) => sum + c.registrations, 0);
    
    // Pre-registered attendees (1,925) + Walk-ins (125) = 2,050 unique external attendees
    const walkInAttendees = defaultDataset.walkInPerformance.uniqueAttendees || 125;
    const totalCampaignAttendees = processedCampaigns.reduce((sum, c) => sum + c.uniqueAttendees, 0);
    const totalUniqueExternalAttendees = totalCampaignAttendees + walkInAttendees;

    const remainingBudget = Math.max(0, activeTarget.marketingBudgetInr - totalSpend);
    const budgetUtilizationPct = activeTarget.marketingBudgetInr > 0 
      ? Number(((totalSpend / activeTarget.marketingBudgetInr) * 100).toFixed(1)) 
      : 0;

    const attendeeTargetAttainment = activeTarget.uniqueExternalVisitorsGoal > 0
      ? Number(((totalUniqueExternalAttendees / activeTarget.uniqueExternalVisitorsGoal) * 100).toFixed(1))
      : 0;

    const blendedCac = totalUniqueExternalAttendees > 0 
      ? Number((totalSpend / totalUniqueExternalAttendees).toFixed(2)) 
      : 0;

    const campaignOnlyCac = totalCampaignAttendees > 0
      ? Number((totalSpend / totalCampaignAttendees).toFixed(2))
      : 0;

    const blendedCostPerReg = totalExternalRegs > 0
      ? Number((totalSpend / totalExternalRegs).toFixed(2))
      : 0;

    // True registered show-up rate = registered attendees / external registrations
    const trueRegisteredShowUpRate = totalExternalRegs > 0
      ? Number(((totalCampaignAttendees / totalExternalRegs) * 100).toFixed(1))
      : 0;

    // Blended attendee-to-registration ratio (includes 125 walk-ins)
    const blendedAttendeeToRegRatio = totalExternalRegs > 0
      ? Number(((totalUniqueExternalAttendees / totalExternalRegs) * 100).toFixed(1))
      : 0;

    // True CTR = clicks / impressions
    const overallCtr = totalImpressions > 0
      ? Number(((totalClicks / totalImpressions) * 100).toFixed(2))
      : 0;

    // Click-to-Reach Ratio = clicks / reported_reach
    const overallClickToReachRate = totalReach > 0
      ? Number(((totalClicks / totalReach) * 100).toFixed(2))
      : 0;

    return {
      totalSpend,
      totalImpressions,
      totalReach,
      totalClicks,
      totalSessions,
      totalRegStarts,
      totalIdentified,
      totalExternalRegs,
      totalSystemRegs: totalExternalRegs + 40, // 40 internal registrations in source
      totalCampaignAttendees,
      walkInAttendees,
      totalUniqueExternalAttendees,
      remainingBudget,
      budgetUtilizationPct,
      attendeeTargetAttainment,
      blendedCac,
      campaignOnlyCac,
      blendedCostPerReg,
      trueRegisteredShowUpRate,
      blendedAttendeeToRegRatio,
      blendedAttendanceRate: blendedAttendeeToRegRatio, // compatibility alias
      overallCtr,
      overallClickToReachRate,
      activeTarget
    };
  }, [processedCampaigns, activeTarget]);

  // Simulation outcome calculated from current reallocations
  const simulationResult = useMemo(() => {
    return simulateBudgetReallocation(processedCampaigns, state.reallocations);
  }, [processedCampaigns, state.reallocations]);

  // State mutators
  const updateCampaign = (id, updates) => {
    setState(prev => ({
      ...prev,
      campaigns: prev.campaigns.map(c => c.campaignId === id ? { ...c, ...updates } : c)
    }));
  };

  const addCampaign = (newCamp) => {
    const id = newCamp.campaignId || `C${String(state.campaigns.length + 1).padStart(2, '0')}`;
    const formatted = {
      campaignId: id,
      campaignName: newCamp.campaignName || 'New Campaign',
      channel: newCamp.channel || 'custom',
      targetAudience: newCamp.targetAudience || 'Target Audience',
      objective: newCamp.objective || 'Growth & Acquisition',
      ownerName: newCamp.ownerName || 'Unassigned',
      ownerId: 'T99',
      plannedStartAt: newCamp.plannedStartAt || '2025-03-01',
      plannedEndAt: newCamp.plannedEndAt || '2025-04-13',
      spend: Number(newCamp.spend) || 0,
      reach: Number(newCamp.reach) || 0,
      impressions: Number(newCamp.impressions) || 0,
      clicks: Number(newCamp.clicks) || 0,
      sessions: Number(newCamp.sessions) || 0,
      regStarts: Number(newCamp.regStarts) || 0,
      identifiedPeople: Number(newCamp.identifiedPeople) || 0,
      registrations: Number(newCamp.registrations) || 0,
      uniqueAttendees: Number(newCamp.uniqueAttendees) || 0,
      totalCheckinEvents: Number(newCamp.uniqueAttendees) || 0
    };

    setState(prev => ({
      ...prev,
      campaigns: [...prev.campaigns, formatted]
    }));
  };

  const deleteCampaign = (id) => {
    setState(prev => ({
      ...prev,
      campaigns: prev.campaigns.filter(c => c.campaignId !== id)
    }));
  };

  const updateTask = (id, updates) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const addTask = (newTask) => {
    const id = newTask.id || `TASK-${Date.now().toString().slice(-4)}`;
    setState(prev => ({
      ...prev,
      tasks: [{ ...newTask, id }, ...prev.tasks]
    }));
  };

  const deleteTask = (id) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  const updateExperiment = (id, updates) => {
    setState(prev => ({
      ...prev,
      experiments: prev.experiments.map(e => e.id === id ? { ...e, ...updates } : e)
    }));
  };

  const addExperiment = (newExp) => {
    const id = newExp.id || `EXP-${String(state.experiments.length + 1).padStart(2, '0')}`;
    setState(prev => ({
      ...prev,
      experiments: [{ ...newExp, id }, ...prev.experiments]
    }));
  };

  const deleteExperiment = (id) => {
    setState(prev => ({
      ...prev,
      experiments: prev.experiments.filter(e => e.id !== id)
    }));
  };

  const setReallocation = (campaignId, deltaAmount) => {
    setState(prev => ({
      ...prev,
      reallocations: {
        ...prev.reallocations,
        [campaignId]: Number(deltaAmount)
      }
    }));
  };

  const resetReallocations = () => {
    setState(prev => ({ ...prev, reallocations: {} }));
  };

  const applyReallocationsToCampaigns = () => {
    setState(prev => {
      const updatedCampaigns = prev.campaigns.map(camp => {
        const delta = prev.reallocations[camp.campaignId] || 0;
        if (delta === 0) return camp;
        const newSpend = Math.max(0, camp.spend + delta);
        // Estimate new attendees with 15% diminishing returns
        const marginalCac = delta > 0 ? camp.costPerAttendee * 1.15 : camp.costPerAttendee;
        const deltaAtt = marginalCac > 0 ? Math.round(delta / marginalCac) : 0;
        const newAttendees = Math.max(0, camp.uniqueAttendees + deltaAtt);
        const newRegs = Math.max(0, Math.round(newAttendees / (camp.attendanceToRegRate / 100 || 0.75)));

        return {
          ...camp,
          spend: newSpend,
          uniqueAttendees: newAttendees,
          registrations: newRegs
        };
      });

      return {
        ...prev,
        campaigns: updatedCampaigns,
        reallocations: {}
      };
    });
  };

  const setActiveTargetVersion = (version) => {
    setState(prev => ({ ...prev, activeTargetVersion: version }));
  };

  const setPlanningMode = (mode) => {
    setState(prev => ({ ...prev, planningMode: mode }));
  };

  const resetToDefaultData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      campaigns: defaultDataset.campaignPerformance,
      tasks: initialTasks,
      experiments: initialExperiments,
      activeTargetVersion: 'revised',
      planningMode: 'historical',
      reallocations: {},
      planningAssumptions: {
        diminishingReturnsRate: 0.15,
        totalPlanningBudget: 300000
      }
    });
  };

  const value = {
    // Data State
    event: defaultDataset.event,
    targets: defaultDataset.targets,
    dailyTimeline: defaultDataset.dailyTimeline,
    hourlyCheckins: defaultDataset.hourlyCheckins,
    walkInPerformance: defaultDataset.walkInPerformance,
    historicalBaseline,
    
    // Dynamic Application State
    campaigns: processedCampaigns,
    tasks: state.tasks,
    experiments: state.experiments,
    activeTargetVersion: state.activeTargetVersion,
    activeTarget,
    planningMode: state.planningMode,
    reallocations: state.reallocations,
    planningAssumptions: state.planningAssumptions,
    
    // Computed Analytics Single Source of Truth
    summaryMetrics,
    simulationResult,

    // Actions
    updateCampaign,
    addCampaign,
    deleteCampaign,
    updateTask,
    addTask,
    deleteTask,
    updateExperiment,
    addExperiment,
    deleteExperiment,
    setReallocation,
    resetReallocations,
    applyReallocationsToCampaigns,
    setActiveTargetVersion,
    setPlanningMode,
    resetToDefaultData
  };

  return (
    <GrowthContext.Provider value={value}>
      {children}
    </GrowthContext.Provider>
  );
}

export function useGrowth() {
  const context = useContext(GrowthContext);
  if (!context) {
    throw new Error('useGrowth must be used within a GrowthProvider');
  }
  return context;
}
