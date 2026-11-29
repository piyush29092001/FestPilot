/**
 * FestPilot Analytical Engine
 * Deterministic calculation tools, dataset querying, campaign comparisons,
 * and live application grounding for AI Growth Copilot.
 */

/**
 * Gathers complete live application state into a clean grounding payload
 * for the server-side AI Copilot.
 */
export function assembleCopilotContext(state) {
  if (!state) return {};

  const {
    dataset = {},
    campaigns = [],
    tasks = [],
    experiments = [],
    funnelMetrics = {},
    budgetAllocation = {},
    historicalActuals = {},
    activeTarget = { target: 2200, name: 'Historical Revised Target', targetVersion: 'revised' },
    isPlanningMode = false
  } = state;

  // Ground truth baseline figures verified against Excel dataset
  const groundTruth = {
    uniqueExternalAttendees: historicalActuals.uniqueExternalAttendees || 2050,
    registeredAttendees: historicalActuals.registeredAttendees || 1925,
    walkIns: historicalActuals.walkInAttendees || 125,
    externalRegistrations: historicalActuals.externalRegistrations || 2800,
    trueRegisteredShowUpRate: '68.75%',
    blendedRatio: '73.21%',
    totalMarketingSpend: '₹274,000.00',
    blendedCAC: '₹133.66',
    campaignCAC: '₹142.34',
    totalImpressions: '1,029,015',
    totalClicks: '32,070',
    trueCTR: '3.12%',
    aggregateReportedReach: '666,297',
    dailyMarketingRows: 483,
    uniqueDailyMarketingIds: 481,
    budgetSimulationAttendees: 2496,
    budgetSimulationDelta: '+446',
    budgetSimulationCAC: '₹109.78'
  };

  // Clean campaign summary for token efficiency
  const sanitizedCampaigns = campaigns.map(c => ({
    campaignId: c.campaignId,
    campaignName: c.campaignName,
    channel: c.channel,
    owner: c.ownerName,
    spend: c.spend,
    reach: c.reach,
    impressions: c.impressions,
    clicks: c.clicks,
    ctr: c.ctr != null ? `${c.ctr}%` : 'N/A',
    registrations: c.registrations,
    uniqueAttendees: c.uniqueAttendees,
    cac: c.costPerAttendee > 0 ? `₹${c.costPerAttendee.toFixed(2)}` : 'N/A',
    showUpRate: c.registrations > 0 && c.attendanceToRegRate != null ? `${c.attendanceToRegRate}%` : 'N/A',
    recommendation: c.recommendation,
    status: c.status || 'Active'
  }));

  // Clean task summary
  const sanitizedTasks = tasks.map(t => ({
    id: t.id,
    title: t.title,
    campaign: t.campaign,
    owner: t.owner,
    deadline: t.deadline,
    priority: t.priority,
    status: t.status
  }));

  // Clean experiment summary
  const sanitizedExperiments = experiments.map(e => ({
    id: e.id,
    name: e.name,
    kpi: e.kpi,
    baseline: e.baseline,
    currentResult: e.currentResult,
    decision: e.decision,
    scaleThreshold: e.scaleThreshold,
    stopThreshold: e.stopThreshold
  }));

  // Known boundaries
  const attributionCaveats = [
    'First-touch attribution only; cross-channel influence not tracked in schema.',
    'No Instagram story-specific metrics, demographic breakdowns, or platform device OS exist in dataset.',
    'Check-in anomalies (50 denied Day 1 10:05 AM, 30 pending Day 2 16:20 PM) are unverified status logs; no server or scanner hardware error logs exist in dataset.',
    'Walk-in visitors (125) arrived directly on-site; pre-registration show-up rate is mathematically N/A.'
  ];

  return {
    isPlanningMode,
    activeTarget,
    groundTruth,
    campaigns: sanitizedCampaigns,
    tasks: sanitizedTasks,
    experiments: sanitizedExperiments,
    funnel: funnelMetrics,
    budgetAllocation,
    attributionCaveats
  };
}

/**
 * Deterministic campaign ranking by CAC, showUpRate, spend, or attendance
 */
export function rankCampaigns(campaigns, sortBy = 'cac', ascending = true) {
  if (!Array.isArray(campaigns)) return [];

  const copy = [...campaigns];
  copy.sort((a, b) => {
    let valA, valB;
    switch (sortBy) {
      case 'cac':
        valA = a.costPerAttendee || 0;
        valB = b.costPerAttendee || 0;
        break;
      case 'showUpRate':
        valA = a.attendanceToRegRate || 0;
        valB = b.attendanceToRegRate || 0;
        break;
      case 'spend':
        valA = a.spend || 0;
        valB = b.spend || 0;
        break;
      case 'attendees':
        valA = a.uniqueAttendees || 0;
        valB = b.uniqueAttendees || 0;
        break;
      case 'registrations':
        valA = a.registrations || 0;
        valB = b.registrations || 0;
        break;
      default:
        valA = a.uniqueAttendees || 0;
        valB = b.uniqueAttendees || 0;
    }
    return ascending ? valA - valB : valB - valA;
  });

  return copy;
}

/**
 * Deterministic comparison of two campaigns
 */
export function compareCampaigns(campaigns, idA, idB) {
  const campA = campaigns.find(c => c.campaignId === idA || c.campaignName.toLowerCase().includes(idA.toLowerCase()));
  const campB = campaigns.find(c => c.campaignId === idB || c.campaignName.toLowerCase().includes(idB.toLowerCase()));

  if (!campA || !campB) {
    return { error: `Could not find campaigns matching ${idA} and ${idB}` };
  }

  const cacDelta = campB.costPerAttendee - campA.costPerAttendee;
  const showUpDelta = (campB.attendanceToRegRate || 0) - (campA.attendanceToRegRate || 0);

  return {
    campaignA: {
      id: campA.campaignId,
      name: campA.campaignName,
      spend: campA.spend,
      registrations: campA.registrations,
      attendees: campA.uniqueAttendees,
      cac: campA.costPerAttendee,
      showUpRate: campA.attendanceToRegRate,
      recommendation: campA.recommendation
    },
    campaignB: {
      id: campB.campaignId,
      name: campB.campaignName,
      spend: campB.spend,
      registrations: campB.registrations,
      attendees: campB.uniqueAttendees,
      cac: campB.costPerAttendee,
      showUpRate: campB.attendanceToRegRate,
      recommendation: campB.recommendation
    },
    delta: {
      cacDiff: Number(cacDelta.toFixed(2)),
      showUpDiff: Number(showUpDelta.toFixed(1)),
      moreEfficient: campA.costPerAttendee < campB.costPerAttendee ? campA.campaignName : campB.campaignName
    }
  };
}

/**
 * Deterministic budget reallocation calculator with 15% diminishing returns penalty on expansion
 */
export function calculateBudgetReallocation(campaigns, shifts) {
  // shifts: [ { campaignId: 'C02', deltaSpend: -35000 }, { campaignId: 'C04', deltaSpend: 35000 } ]
  let totalDeltaSpend = 0;
  let totalLostAttendees = 0;
  let totalGainedAttendees = 0;
  const details = [];

  for (const shift of shifts) {
    const camp = campaigns.find(c => c.campaignId === shift.campaignId);
    if (!camp) continue;

    const delta = shift.deltaSpend;
    totalDeltaSpend += delta;
    const baseCac = camp.costPerAttendee;

    if (delta < 0) {
      // Contraction: linear
      const lost = baseCac > 0 ? Math.round(delta / baseCac) : 0;
      totalLostAttendees += lost; // negative
      details.push({
        campaignId: camp.campaignId,
        campaignName: camp.campaignName,
        deltaSpend: delta,
        marginalCAC: baseCac,
        deltaAttendees: lost
      });
    } else if (delta > 0) {
      // Expansion: 15% diminishing returns penalty
      const marginalCac = baseCac * 1.15;
      const gained = marginalCac > 0 ? Math.round(delta / marginalCac) : 0;
      totalGainedAttendees += gained;
      details.push({
        campaignId: camp.campaignId,
        campaignName: camp.campaignName,
        deltaSpend: delta,
        marginalCAC: Number(marginalCac.toFixed(2)),
        deltaAttendees: gained
      });
    }
  }

  const netDeltaAttendees = totalGainedAttendees + totalLostAttendees;
  const baselineAttendees = 2050;
  const projectedAttendees = baselineAttendees + netDeltaAttendees;
  const totalSpend = 274000 + totalDeltaSpend;
  const projectedCAC = projectedAttendees > 0 ? Number((totalSpend / projectedAttendees).toFixed(2)) : 0;

  return {
    totalDeltaSpend,
    totalLostAttendees: Math.abs(totalLostAttendees),
    totalGainedAttendees,
    netDeltaAttendees,
    projectedAttendees,
    projectedCAC,
    details
  };
}

/**
 * Checks if a question topic is supported by the dataset
 */
export function checkDatasetCapability(query) {
  const q = (query || '').toLowerCase();

  const unsupportedTopics = [
    {
      keywords: ['instagram story', 'story engagement', 'story view', 'swipe up'],
      reason: 'The dataset contains channel-level aggregates for Paid Social and Creator Partners, but does not track post formats or Instagram story-specific metrics.'
    },
    {
      keywords: ['demographics', 'age', 'gender', 'year of study', 'cgpa'],
      reason: 'The People sheet tracks student name, college, email, phone, city, and person_type, but does not capture age, gender, CGPA, or year of study.'
    },
    {
      keywords: ['device', 'operating system', 'ios', 'android', 'browser type'],
      reason: 'Web analytics logs track landing page sessions and registration starts, but device OS and browser breakdowns are not included.'
    },
    {
      keywords: ['weather', 'rain', 'temperature'],
      reason: 'External meteorological data is not recorded in the dataset.'
    },
    {
      keywords: ['scanner hardware crash', 'wifi outage', 'network failure', 'server down'],
      reason: 'The dataset logs 50 denied check-ins at 10:05 Day 1 and 30 unverified check-ins at 16:20 Day 2, but does not include server diagnostic logs or network outage telemetry.'
    }
  ];

  for (const topic of unsupportedTopics) {
    if (topic.keywords.some(k => q.includes(k))) {
      return {
        isSupported: false,
        reason: topic.reason
      };
    }
  }

  return { isSupported: true };
}
