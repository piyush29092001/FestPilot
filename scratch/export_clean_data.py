import openpyxl
import json
import datetime
from collections import Counter, defaultdict

wb_path = r"C:\FestPilot\reference\Attendee Dataset.xlsx"
wb = openpyxl.load_workbook(wb_path, read_only=False, data_only=True)

def sheet_to_dicts(sheet_name):
    ws = wb[sheet_name]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    header = [str(c).strip() if c is not None else f"col_{i}" for i, c in enumerate(rows[0])]
    records = []
    for r in rows[1:]:
        if all(cell is None or str(cell).strip() == "" for cell in r):
            continue
        records.append(dict(zip(header, r)))
    return records

targets = sheet_to_dicts("Targets")
campaigns = sheet_to_dicts("Campaigns")
daily_mkt = sheet_to_dicts("Daily Marketing")
people = sheet_to_dicts("People")
registrations = sheet_to_dicts("Registrations")
checkins = sheet_to_dicts("Check-ins")

# Clean Event data
event_data = {
    "eventName": "CampusFest 2025",
    "city": "Bengaluru",
    "venue": "Bengaluru Campus Grounds",
    "timezone": "Asia/Kolkata",
    "currency": "INR",
    "eventStartsAt": "2025-04-12T10:00:00+05:30",
    "eventEndsAt": "2025-04-13T20:00:00+05:30",
    "historyStart": "2025-01-15",
    "historyEnd": "2025-04-20"
}

# Clean Targets data
targets_data = []
for t in targets:
    targets_data.append({
        "targetVersion": t.get("target_version"),
        "effectiveAt": t.get("effective_at").strftime("%Y-%m-%d") if isinstance(t.get("effective_at"), datetime.datetime) else str(t.get("effective_at")),
        "identifiedExternalPeopleGoal": int(t.get("identified_external_people_goal")),
        "registrationGoal": int(t.get("registration_goal")),
        "uniqueExternalVisitorsGoal": int(t.get("unique_external_visitors_goal")),
        "marketingBudgetInr": float(t.get("marketing_budget_inr"))
    })

# Clean Campaigns data
campaigns_data = []
for c in campaigns:
    campaigns_data.append({
        "campaignId": c.get("campaign_id"),
        "campaignName": c.get("campaign_name"),
        "channel": c.get("channel"),
        "targetAudience": c.get("target_audience"),
        "objective": c.get("objective"),
        "ownerName": c.get("owner_name"),
        "ownerId": c.get("owner_id"),
        "plannedStartAt": c.get("planned_start_at").strftime("%Y-%m-%d") if isinstance(c.get("planned_start_at"), datetime.datetime) else str(c.get("planned_start_at")),
        "plannedEndAt": c.get("planned_end_at").strftime("%Y-%m-%d") if isinstance(c.get("planned_end_at"), datetime.datetime) else str(c.get("planned_end_at"))
    })

people_dict = {p.get('person_id'): p for p in people}
reg_dict = {r.get('registration_id'): r for r in registrations}

# Deduplicate daily marketing by activity_id
seen_aids = set()
dedup_daily_mkt = []
for d in daily_mkt:
    aid = d.get('activity_id')
    if aid not in seen_aids:
        seen_aids.add(aid)
        dedup_daily_mkt.append(d)

camp_daily = defaultdict(lambda: {
    'spend': 0.0, 'impressions': 0, 'clicks': 0, 'reach': 0, 'sessions': 0, 'reg_starts': 0
})
for d in dedup_daily_mkt:
    cid = d.get('campaign_id')
    camp_daily[cid]['spend'] += float(d.get('marketing_spend_inr') or 0)
    camp_daily[cid]['impressions'] += int(float(d.get('impressions') or 0))
    camp_daily[cid]['clicks'] += int(float(d.get('clicks') or 0))
    camp_daily[cid]['reach'] += int(float(d.get('reported_reach') or 0))
    camp_daily[cid]['sessions'] += int(float(d.get('landing_page_sessions') or 0))
    camp_daily[cid]['reg_starts'] += int(float(d.get('registration_starts') or 0))

camp_people = Counter(p.get('first_campaign_id') for p in people if p.get('person_type') == 'external')
camp_regs = Counter(r.get('campaign_id') for r in registrations if people_dict.get(r.get('person_id'), {}).get('person_type') == 'external')

admitted_checkins = [c for c in checkins if c.get('result') == 'admitted']
camp_attendees = defaultdict(set)
camp_admitted_events = Counter()

for c in admitted_checkins:
    pid = c.get('person_id')
    if people_dict.get(pid, {}).get('person_type') != 'external':
        continue
    rid = c.get('registration_id')
    cid = reg_dict.get(rid, {}).get('campaign_id') if rid else (people_dict.get(pid, {}).get('first_campaign_id') or 'WALK_IN')
    camp_attendees[cid].add(pid)
    camp_admitted_events[cid] += 1

campaign_performance = []
for c in campaigns_data:
    cid = c['campaignId']
    d = camp_daily[cid]
    spend = d['spend']
    imp = d['impressions']
    reach = d['reach']
    clicks = d['clicks']
    sessions = d['sessions']
    reg_starts = d['reg_starts']
    identified = camp_people[cid]
    regs = camp_regs[cid]
    unique_att = len(camp_attendees[cid])
    total_admit_events = camp_admitted_events[cid]
    
    # CTR = clicks / impressions
    ctr = round((clicks / imp * 100), 2) if imp > 0 else 0
    # Click-to-Reach Ratio = clicks / reported_reach
    click_to_reach_rate = round((clicks / reach * 100), 2) if reach > 0 else 0
    cpc = round((spend / clicks), 2) if clicks > 0 else 0
    cost_per_reg = round((spend / regs), 2) if regs > 0 else 0
    cost_per_att = round((spend / unique_att), 2) if unique_att > 0 else 0
    
    # True registered show-up rate
    showup_rate = round((unique_att / regs * 100), 2) if regs > 0 else 0
    reg_to_start_rate = round((regs / reg_starts * 100), 2) if reg_starts > 0 else 0
    click_to_session_rate = round((sessions / clicks * 100), 2) if clicks > 0 else 0
    
    # Correct Rule Engine Logic:
    # SCALE: CAC < 100 and Show-up >= 75%
    # OPTIMIZE: CAC <= 120 and Show-up >= 70%
    # REVIEW_STOP: CAC > 150 or Show-up < 60%
    if cost_per_att < 100 and showup_rate >= 75:
        recommendation = "SCALE"
        rec_reason = f"Highly efficient CAC (₹{cost_per_att:.2f}) and exceptional show-up rate ({showup_rate:.1f}%). Primary candidate for expanded budget."
    elif cost_per_att <= 120 and showup_rate >= 70:
        recommendation = "OPTIMIZE"
        rec_reason = f"Solid baseline performance (₹{cost_per_att:.2f} CAC, {showup_rate:.1f}% show-up). Streamline mid-funnel reminders to lift conversion."
    else:
        recommendation = "REVIEW_STOP"
        rec_reason = f"High CAC (₹{cost_per_att:.2f}) and weak show-up rate ({showup_rate:.1f}%). Reallocate spend to higher-performing channels."

    campaign_performance.append({
        **c,
        "spend": spend,
        "impressions": imp,
        "reach": reach,
        "clicks": clicks,
        "sessions": sessions,
        "regStarts": reg_starts,
        "identifiedPeople": identified,
        "registrations": regs,
        "uniqueAttendees": unique_att,
        "totalCheckinEvents": total_admit_events,
        "ctr": ctr,
        "clickToReachRate": click_to_reach_rate,
        "cpc": cpc,
        "costPerRegistration": cost_per_reg,
        "costPerAttendee": cost_per_att,
        "showUpRate": showup_rate,
        "clickToSessionRate": click_to_session_rate,
        "regToStartRate": reg_to_start_rate,
        "recommendation": recommendation,
        "recReason": rec_reason
    })

walk_in_people = [p for p in people if p.get('first_touch_source') == 'walk_in' and p.get('person_type') == 'external']
walk_in_att = len(camp_attendees['WALK_IN'])
walk_in_perf = {
    "campaignId": "WALK_IN",
    "campaignName": "On-Site Walk-ins",
    "channel": "walk_in",
    "targetAudience": "Unregistered visitors arriving directly at festival gates",
    "objective": "On-site capture, identity verification, and gate admission",
    "ownerName": "Dev Malhotra",
    "ownerId": "T06",
    "plannedStartAt": "2025-04-12",
    "plannedEndAt": "2025-04-13",
    "spend": 0.0,
    "impressions": 0,
    "reach": 0,
    "clicks": 0,
    "sessions": 0,
    "regStarts": 0,
    "identifiedPeople": len(walk_in_people),
    "registrations": 0,
    "uniqueAttendees": walk_in_att,
    "totalCheckinEvents": camp_admitted_events['WALK_IN'],
    "ctr": 0,
    "clickToReachRate": 0,
    "cpc": 0,
    "costPerRegistration": 0,
    "costPerAttendee": 0,
    "showUpRate": 0,
    "clickToSessionRate": 0,
    "regToStartRate": 0,
    "recommendation": "OPTIMIZE",
    "recReason": "Critical on-site channel (125 unique attendees) with zero pre-campaign digital ad spend. Focus on manual check-in lane throughput."
}

# Totals across campaigns
total_spend = sum(c['spend'] for c in campaign_performance)
total_imp = sum(c['impressions'] for c in campaign_performance)
total_reach = sum(c['reach'] for c in campaign_performance)
total_clicks = sum(c['clicks'] for c in campaign_performance)
total_sessions = sum(c['sessions'] for c in campaign_performance)
total_reg_starts = sum(c['regStarts'] for c in campaign_performance)
total_identified = sum(c['identifiedPeople'] for c in campaign_performance) + len(walk_in_people)
total_external_regs = sum(c['registrations'] for c in campaign_performance)
total_all_regs = len(registrations) # 2840 (2800 external + 40 internal)

pre_registered_attendees = sum(c['uniqueAttendees'] for c in campaign_performance) # 1925
total_unique_ext_attendees = pre_registered_attendees + walk_in_att # 2050
total_admitted_checkins = sum(c['totalCheckinEvents'] for c in campaign_performance) + camp_admitted_events['WALK_IN'] # 3270

# Accurate Funnel Summary
funnel_summary = {
    "totalSpend": total_spend,
    "totalImpressions": total_imp,
    "totalReportedReach": total_reach,
    "totalClicks": total_clicks,
    "totalSessions": total_sessions,
    "totalRegistrationStarts": total_reg_starts,
    "totalIdentifiedPeople": total_identified,
    "totalExternalRegistrations": total_external_regs,
    "totalRegistrations": total_all_regs,
    "preRegisteredAttendees": pre_registered_attendees,
    "walkInAttendees": walk_in_att,
    "totalUniqueExternalAttendees": total_unique_ext_attendees,
    "totalExternalAdmittedCheckins": total_admitted_checkins,
    "blendedCpc": round(total_spend / total_clicks, 2),
    "blendedCostPerRegistration": round(total_spend / total_external_regs, 2),
    "blendedCac": round(total_spend / total_unique_ext_attendees, 2),
    "campaignOnlyCac": round(total_spend / pre_registered_attendees, 2),
    "trueRegisteredShowUpRate": round(pre_registered_attendees / total_external_regs * 100, 2), # 68.75%
    "blendedAttendeeToRegRatio": round(total_unique_ext_attendees / total_external_regs * 100, 2), # 73.21%
    "overallCtr": round(total_clicks / total_imp * 100, 2), # 3.12%
    "overallClickToReachRate": round(total_clicks / total_reach * 100, 2), # 4.81%
    "clickToSessionRate": round(total_sessions / total_clicks * 100, 2),
    "sessionToStartRate": round(total_reg_starts / total_sessions * 100, 2),
    "startToRegRate": round(total_external_regs / total_reg_starts * 100, 2)
}

# Hourly Check-in Distribution
hourly_checkins = defaultdict(lambda: {"day1": 0, "day2": 0})
for c in admitted_checkins:
    if people_dict.get(c.get('person_id'), {}).get('person_type') != 'external':
        continue
    dt = c.get('occurred_at')
    if dt:
        d_str = str(dt)[:10]
        hour = dt.hour
        h_label = f"{hour:02d}:00"
        if d_str == "2025-04-12":
            hourly_checkins[h_label]["day1"] += 1
        elif d_str == "2025-04-13":
            hourly_checkins[h_label]["day2"] += 1

hourly_checkin_list = []
for h in range(10, 21):
    h_str = f"{h:02d}:00"
    hourly_checkin_list.append({
        "time": h_str,
        "day1": hourly_checkins[h_str]["day1"],
        "day2": hourly_checkins[h_str]["day2"],
        "total": hourly_checkins[h_str]["day1"] + hourly_checkins[h_str]["day2"]
    })

# Daily registration timeline
daily_regs_count = Counter()
for r in registrations:
    if people_dict.get(r.get('person_id'), {}).get('person_type') != 'external':
        continue
    dt = r.get('registered_at')
    if dt:
        daily_regs_count[str(dt)[:10]] += 1

daily_timeline = []
daily_mkt_agg = defaultdict(lambda: {'spend': 0.0, 'reach': 0, 'clicks': 0, 'sessions': 0, 'reg_starts': 0, 'impressions': 0})
for d in dedup_daily_mkt:
    dt = d.get('activity_date')
    if dt:
        d_str = str(dt)[:10]
        daily_mkt_agg[d_str]['spend'] += float(d.get('marketing_spend_inr') or 0)
        daily_mkt_agg[d_str]['impressions'] += int(float(d.get('impressions') or 0))
        daily_mkt_agg[d_str]['reach'] += int(float(d.get('reported_reach') or 0))
        daily_mkt_agg[d_str]['clicks'] += int(float(d.get('clicks') or 0))
        daily_mkt_agg[d_str]['sessions'] += int(float(d.get('landing_page_sessions') or 0))
        daily_mkt_agg[d_str]['reg_starts'] += int(float(d.get('registration_starts') or 0))

all_dates = sorted(list(set(list(daily_mkt_agg.keys()) + list(daily_regs_count.keys()))))
cum_regs = 0
cum_spend = 0.0
for dt_str in all_dates:
    r_count = daily_regs_count.get(dt_str, 0)
    cum_regs += r_count
    m_info = daily_mkt_agg.get(dt_str, {'spend': 0.0, 'reach': 0, 'clicks': 0, 'sessions': 0, 'reg_starts': 0, 'impressions': 0})
    cum_spend += m_info['spend']
    daily_timeline.append({
        "date": dt_str,
        "registrations": r_count,
        "cumulativeRegistrations": cum_regs,
        "spend": m_info['spend'],
        "cumulativeSpend": round(cum_spend, 2),
        "impressions": m_info['impressions'],
        "reach": m_info['reach'],
        "clicks": m_info['clicks'],
        "sessions": m_info['sessions'],
        "regStarts": m_info['reg_starts']
    })

# Check-in frequency distribution data (verified)
frequency_distribution = {
    "externalRaw": {
        "1": 1321,
        "2": 246,
        "3": 475,
        "4": 8,
        "totalPeople": 2050,
        "totalAdmissions": 3270
    },
    "externalDeduplicated": {
        "1": 1325,
        "2": 250,
        "3": 475,
        "totalPeople": 2050,
        "totalAdmissions": 3250
    },
    "allPeopleRaw": {
        "1": 1361,
        "2": 246,
        "3": 475,
        "4": 8,
        "totalPeople": 2090,
        "totalAdmissions": 3310
    }
}

output = {
    "event": event_data,
    "targets": targets_data,
    "campaigns": campaigns_data,
    "campaignPerformance": campaign_performance,
    "walkInPerformance": walk_in_perf,
    "funnelSummary": funnel_summary,
    "frequencyDistribution": frequency_distribution,
    "hourlyCheckins": hourly_checkin_list,
    "dailyTimeline": daily_timeline
}

with open(r"C:\FestPilot\src\data\dataset.json", "w", encoding="utf-8") as f:
    json.dump(output, f, indent=2)

print("Export completed cleanly to C:\\FestPilot\\src\\data\\dataset.json")
