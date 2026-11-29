/**
 * FestPilot - Corrected Data Processing Engine
 * Reusable analytical calculations for funnel metrics, campaign KPIs,
 * budget simulation, and unique external attendee deduplication.
 */

/**
 * Deduplicate check-ins and compute unique external attendees
 * Distinguishes raw check-in records, deduplicated check-in events, admitted events, and unique attendees.
 * 
 * @param {Array} checkins - Check-in event records
 * @param {Array|Map} peopleMap - People map keyed by person_id or people array
 * @returns {Object} Verified attendance metrics & frequency breakdown
 */
export function calculateUniqueExternalAttendees(checkins, peopleMap) {
  const pMap = peopleMap instanceof Map 
    ? peopleMap 
    : new Map(Array.isArray(peopleMap) ? peopleMap.map(p => [p.person_id || p.personId, p]) : []);

  // Filter admitted checkins
  const admittedCheckins = checkins.filter(c => (c.result || c.Result) === 'admitted');
  
  const attendeeCounts = new Map(); // personId -> number of admissions
  const campaignAttribution = new Map(); // personId -> campaignId
  const externalAttendeesSet = new Set();
  let externalAdmissionsCount = 0;
  
  admittedCheckins.forEach(c => {
    const pid = c.person_id || c.personId;
    const person = pMap.get(pid);
    const pType = person ? (person.person_type || person.personType) : 'external';
    
    // Only count external attendees
    if (pType === 'external') {
      externalAttendeesSet.add(pid);
      externalAdmissionsCount++;
      attendeeCounts.set(pid, (attendeeCounts.get(pid) || 0) + 1);
      
      const cid = c.campaign_id || c.campaignId || (person ? (person.first_campaign_id || person.firstCampaignId) : 'WALK_IN');
      if (!campaignAttribution.has(pid)) {
        campaignAttribution.set(pid, cid || 'WALK_IN');
      }
    }
  });

  // Frequency breakdown strictly for EXTERNAL attendees
  const externalFrequencyBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, '5+': 0 };
  attendeeCounts.forEach(count => {
    if (count === 1) externalFrequencyBreakdown[1]++;
    else if (count === 2) externalFrequencyBreakdown[2]++;
    else if (count === 3) externalFrequencyBreakdown[3]++;
    else if (count === 4) externalFrequencyBreakdown[4]++;
    else externalFrequencyBreakdown['5+']++;
  });

  const totalRawCheckins = checkins.length;
  const totalAdmissionsAll = admittedCheckins.length;
  const uniqueCount = externalAttendeesSet.size;

  return {
    uniqueCount,
    externalAttendeesSet,
    totalRawCheckins,
    totalAdmissionsAll,
    externalAdmissionsCount,
    externalFrequencyBreakdown,
    campaignAttribution
  };
}

/**
 * Evaluate actionable recommendation for a campaign based on CAC and Show-up rate
 * 
 * Rules:
 * - SCALE: CAC < ₹100 AND Show-Up Rate >= 75% (e.g. College Partnerships ₹80.52, Student Referrals ₹69.09, Organic Search ₹71.79, Community Groups ₹96.97)
 * - OPTIMIZE: CAC <= ₹120 AND Show-Up Rate >= 70% (e.g. Campus Ambassadors ₹107.69)
 * - REVIEW_STOP: CAC > ₹150 OR Show-Up Rate < 60% (e.g. Paid Social ₹273.53, Creator Partners ₹337.14)
 */
export function evaluateCampaignRecommendation(costPerAttendee, showUpRate, costPerReg) {
  if (costPerAttendee < 100 && showUpRate >= 75) {
    return {
      recommendation: 'SCALE',
      badgeColor: 'emerald',
      action: 'Increase Budget',
      reason: `Highly capital-efficient (CAC ₹${costPerAttendee.toFixed(2)} < ₹100) and strong show-up rate (${showUpRate.toFixed(1)}% ≥ 75%). Primary candidate for expanded budget.`
    };
  } else if (costPerAttendee <= 120 && showUpRate >= 70) {
    return {
      recommendation: 'OPTIMIZE',
      badgeColor: 'blue',
      action: 'Streamline Conversion',
      reason: `Solid channel performance (CAC ₹${costPerAttendee.toFixed(2)} between ₹100-₹120, ${showUpRate.toFixed(1)}% show-up). Streamline mid-funnel nurture to lift conversion.`
    };
  } else {
    return {
      recommendation: 'REVIEW_STOP',
      badgeColor: 'rose',
      action: 'Cap / Deprioritize',
      reason: `Unfavorable acquisition economics (CAC ₹${costPerAttendee.toFixed(2)}) and high drop-off (${(100 - showUpRate).toFixed(1)}% no-show). Reallocate capital to top channels.`
    };
  }
}

/**
 * Recompute full campaign analytics with dynamic adjustments
 */
export function calculateCampaignAnalytics(campaignsList, dailyMarketingData, registrations, checkins, people) {
  const peopleMap = new Map((people || []).map(p => [p.person_id || p.personId, p]));
  const regMap = new Map((registrations || []).map(r => [r.registration_id || r.registrationId, r]));
  
  // Aggregate daily marketing by campaign (deduplicating by activity_id)
  const seenAids = new Set();
  const dailyByCamp = new Map();
  
  (dailyMarketingData || []).forEach(d => {
    const aid = d.activity_id || d.activityId;
    if (aid && seenAids.has(aid)) return; // prevent duplicate activity row counting
    if (aid) seenAids.add(aid);

    const cid = d.campaign_id || d.campaignId;
    if (!dailyByCamp.has(cid)) {
      dailyByCamp.set(cid, { spend: 0, reach: 0, impressions: 0, clicks: 0, sessions: 0, regStarts: 0 });
    }
    const c = dailyByCamp.get(cid);
    c.spend += Number(d.marketing_spend_inr || d.spend || 0);
    c.impressions += Number(d.impressions || 0);
    c.clicks += Number(d.clicks || 0);
    c.reach += Number(d.reported_reach || d.reach || 0);
    c.sessions += Number(d.landing_page_sessions || d.sessions || 0);
    c.regStarts += Number(d.registration_starts || d.regStarts || 0);
  });

  // Count identified people per campaign
  const peopleByCamp = new Map();
  (people || []).forEach(p => {
    if ((p.person_type || p.personType) === 'external') {
      const cid = p.first_campaign_id || p.firstCampaignId;
      if (cid) {
        peopleByCamp.set(cid, (peopleByCamp.get(cid) || 0) + 1);
      }
    }
  });

  // Count external registrations per campaign
  const regsByCamp = new Map();
  (registrations || []).forEach(r => {
    const pid = r.person_id || r.personId;
    const person = peopleMap.get(pid);
    if (!person || (person.person_type || person.personType) === 'external') {
      const cid = r.campaign_id || r.campaignId;
      if (cid) {
        regsByCamp.set(cid, (regsByCamp.get(cid) || 0) + 1);
      }
    }
  });

  // Unique external attendees per campaign
  const attendeesByCamp = new Map();
  const admittedEventsByCamp = new Map();

  (checkins || []).forEach(c => {
    if ((c.result || c.Result) === 'admitted') {
      const pid = c.person_id || c.personId;
      const person = peopleMap.get(pid);
      if (!person || (person.person_type || person.personType) === 'external') {
        const rid = c.registration_id || c.registrationId;
        const reg = rid ? regMap.get(rid) : null;
        const cid = (reg ? (reg.campaign_id || reg.campaignId) : null) 
          || (person ? (person.first_campaign_id || person.firstCampaignId) : null)
          || c.campaign_id || c.campaignId || 'WALK_IN';

        if (!attendeesByCamp.has(cid)) attendeesByCamp.set(cid, new Set());
        attendeesByCamp.get(cid).add(pid);
        admittedEventsByCamp.set(cid, (admittedEventsByCamp.get(cid) || 0) + 1);
      }
    }
  });

  return campaignsList.map(camp => {
    const cid = camp.campaignId || camp.campaign_id;
    const daily = dailyByCamp.get(cid) || { spend: camp.spend || 0, impressions: camp.impressions || 0, reach: camp.reach || 0, clicks: camp.clicks || 0, sessions: camp.sessions || 0, regStarts: camp.regStarts || 0 };
    
    const spend = daily.spend;
    const impressions = daily.impressions;
    const reach = daily.reach;
    const clicks = daily.clicks;
    const sessions = daily.sessions;
    const regStarts = daily.regStarts;
    const identified = peopleByCamp.get(cid) || camp.identifiedPeople || 0;
    const regs = regsByCamp.get(cid) || camp.registrations || 0;
    const uniqueAttendeesSet = attendeesByCamp.get(cid) || new Set();
    const uniqueAttendees = uniqueAttendeesSet.size || camp.uniqueAttendees || 0;
    const totalCheckins = admittedEventsByCamp.get(cid) || camp.totalCheckinEvents || 0;

    // CTR = clicks / impressions
    const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
    // Click-to-Reach Ratio = clicks / reported_reach
    const clickToReachRate = reach > 0 ? Number(((clicks / reach) * 100).toFixed(2)) : 0;
    const cpc = clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0;
    const costPerReg = regs > 0 ? Number((spend / regs).toFixed(2)) : 0;
    const costPerAtt = uniqueAttendees > 0 ? Number((spend / uniqueAttendees).toFixed(2)) : 0;
    // True registered show-up rate
    const showUpRate = regs > 0 ? Number(((uniqueAttendees / regs) * 100).toFixed(1)) : 0;
    const clickToSessionRate = clicks > 0 ? Number(((sessions / clicks) * 100).toFixed(1)) : 0;
    const sessionToStartRate = sessions > 0 ? Number(((regStarts / sessions) * 100).toFixed(1)) : 0;
    const startToRegRate = regStarts > 0 ? Number(((regs / regStarts) * 100).toFixed(1)) : 0;

    const evalRec = evaluateCampaignRecommendation(costPerAtt, showUpRate, costPerReg);

    return {
      ...camp,
      spend,
      impressions,
      reach,
      clicks,
      sessions,
      regStarts,
      identifiedPeople: identified,
      registrations: regs,
      uniqueAttendees,
      totalCheckinEvents: totalCheckins,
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
      recommendation: evalRec.recommendation,
      badgeColor: evalRec.badgeColor,
      recReason: evalRec.reason,
      recAction: evalRec.action
    };
  });
}

/**
 * Simulate the growth outcome of budget reallocations across campaigns
 * Formula:
 * For contraction (delta < 0): deltaAttendees = round(deltaSpend / CAC)
 * For expansion (delta > 0): deltaAttendees = round(deltaSpend / (CAC * 1.15))
 * 
 * @param {Array} currentCampaigns - Baseline campaign performance array
 * @param {Object} reallocations - Object mapping campaignId -> delta INR (e.g. { C02: -35000, C04: +35000 })
 * @returns {Object} Simulation result with projected attendees, new CAC, delta attendees
 */
export function simulateBudgetReallocation(currentCampaigns, reallocations) {
  let baselineTotalSpend = 0;
  let baselineTotalAttendees = 0;
  let projectedTotalSpend = 0;
  let projectedTotalAttendees = 0;

  const campaignProjections = currentCampaigns.map(camp => {
    const cid = camp.campaignId;
    const deltaSpend = Number(reallocations[cid] || 0);
    const newSpend = Math.max(0, camp.spend + deltaSpend);
    
    baselineTotalSpend += camp.spend;
    baselineTotalAttendees += camp.uniqueAttendees;
    projectedTotalSpend += newSpend;

    let deltaAttendees = 0;
    if (deltaSpend < 0) {
      // Linear contraction
      deltaAttendees = camp.costPerAttendee > 0 ? Math.round(deltaSpend / camp.costPerAttendee) : 0;
    } else if (deltaSpend > 0) {
      // Expansion with 15% diminishing returns penalty
      const marginalCac = camp.costPerAttendee * 1.15;
      deltaAttendees = marginalCac > 0 ? Math.round(deltaSpend / marginalCac) : 0;
    }

    const newAttendees = Math.max(0, camp.uniqueAttendees + deltaAttendees);
    projectedTotalAttendees += newAttendees;

    return {
      campaignId: cid,
      campaignName: camp.campaignName,
      oldSpend: camp.spend,
      newSpend,
      deltaSpend,
      oldAttendees: camp.uniqueAttendees,
      newAttendees,
      deltaAttendees,
      newCac: newAttendees > 0 ? Number((newSpend / newAttendees).toFixed(2)) : 0
    };
  });

  const deltaAttendees = projectedTotalAttendees - baselineTotalAttendees;
  const baselineBlendedCac = baselineTotalAttendees > 0 ? Number((baselineTotalSpend / baselineTotalAttendees).toFixed(2)) : 0;
  const projectedBlendedCac = projectedTotalAttendees > 0 ? Number((projectedTotalSpend / projectedTotalAttendees).toFixed(2)) : 0;

  return {
    baselineTotalSpend,
    projectedTotalSpend,
    baselineTotalAttendees,
    projectedTotalAttendees,
    deltaAttendees,
    baselineBlendedCac,
    projectedBlendedCac,
    campaignProjections
  };
}
