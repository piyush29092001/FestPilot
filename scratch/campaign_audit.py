import openpyxl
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

daily_mkt = sheet_to_dicts("Daily Marketing")
people = sheet_to_dicts("People")
registrations = sheet_to_dicts("Registrations")
checkins = sheet_to_dicts("Check-ins")
campaigns = sheet_to_dicts("Campaigns")

people_map = {p['person_id']: p for p in people}
reg_map = {r['registration_id']: r for r in registrations}

# Deduplicate daily marketing by activity_id
seen_aids = set()
dedup_daily = []
for d in daily_mkt:
    aid = d['activity_id']
    if aid not in seen_aids:
        seen_aids.add(aid)
        dedup_daily.append(d)

camp_mkt_raw = defaultdict(lambda: {'spend': 0.0, 'imp': 0, 'clicks': 0, 'reach': 0, 'sessions': 0, 'starts': 0})
for d in daily_mkt:
    cid = d['campaign_id']
    camp_mkt_raw[cid]['spend'] += float(d['marketing_spend_inr'] or 0)
    camp_mkt_raw[cid]['imp'] += int(float(d['impressions'] or 0))
    camp_mkt_raw[cid]['clicks'] += int(float(d['clicks'] or 0))
    camp_mkt_raw[cid]['reach'] += int(float(d['reported_reach'] or 0))
    camp_mkt_raw[cid]['sessions'] += int(float(d['landing_page_sessions'] or 0))
    camp_mkt_raw[cid]['starts'] += int(float(d['registration_starts'] or 0))

camp_mkt_dedup = defaultdict(lambda: {'spend': 0.0, 'imp': 0, 'clicks': 0, 'reach': 0, 'sessions': 0, 'starts': 0})
for d in dedup_daily:
    cid = d['campaign_id']
    camp_mkt_dedup[cid]['spend'] += float(d['marketing_spend_inr'] or 0)
    camp_mkt_dedup[cid]['imp'] += int(float(d['impressions'] or 0))
    camp_mkt_dedup[cid]['clicks'] += int(float(d['clicks'] or 0))
    camp_mkt_dedup[cid]['reach'] += int(float(d['reported_reach'] or 0))
    camp_mkt_dedup[cid]['sessions'] += int(float(d['landing_page_sessions'] or 0))
    camp_mkt_dedup[cid]['starts'] += int(float(d['registration_starts'] or 0))

# Pre-registered attendees per campaign
camp_attendees = defaultdict(set)
for c in checkins:
    if c['result'] == 'admitted':
        pid = c['person_id']
        if people_map[pid]['person_type'] == 'external':
            rid = c.get('registration_id')
            reg = reg_map.get(rid) if rid else None
            cid = reg.get('campaign_id') if reg else (people_map[pid].get('first_campaign_id') or 'WALK_IN')
            camp_attendees[cid].add(pid)

# External registrations per campaign
camp_regs = Counter(r['campaign_id'] for r in registrations if people_map[r['person_id']]['person_type'] == 'external')

print("CAMPAIGN METRICS AUDIT (Deduplicated Daily Marketing):")
print(f"{'ID':<4} {'Name':<22} {'Spend':<8} {'Imp':<9} {'Clicks':<7} {'CTR%':<6} {'Reach':<8} {'Clk/Rch%':<9} {'CPC':<6} {'Regs':<5} {'Cost/Reg':<9} {'Att':<5} {'CAC':<8} {'Show-Up%':<9} {'Status'}")
print("-" * 145)

for c in campaigns:
    cid = c['campaign_id']
    cname = c['campaign_name']
    m = camp_mkt_dedup[cid]
    spend = m['spend']
    imp = m['imp']
    clicks = m['clicks']
    reach = m['reach']
    ctr = (clicks / imp * 100) if imp > 0 else 0
    clk_reach = (clicks / reach * 100) if reach > 0 else 0
    cpc = (spend / clicks) if clicks > 0 else 0
    regs = camp_regs[cid]
    cost_per_reg = (spend / regs) if regs > 0 else 0
    att = len(camp_attendees[cid])
    cac = (spend / att) if att > 0 else 0
    showup = (att / regs * 100) if regs > 0 else 0

    # Let's inspect rule engine logic:
    # Rule: If CAC < 100 and Show-up >= 75% -> SCALE
    # If CAC <= 120 and Show-up >= 70% -> OPTIMIZE
    # Else -> REVIEW_STOP
    if cac < 100 and showup >= 75:
        status = "SCALE"
    elif cac <= 120 and showup >= 70:
        status = "OPTIMIZE"
    else:
        status = "REVIEW_STOP"

    print(f"{cid:<4} {cname:<22} {spend:>7,.0f} {imp:>8,.0f} {clicks:>6,.0f} {ctr:>5.2f}% {reach:>7,.0f} {clk_reach:>7.2f}% {cpc:>6.2f} {regs:>5} {cost_per_reg:>8.2f} {att:>5} {cac:>7.2f} {showup:>7.1f}% {status}")

print("\nCompare with RAW Daily Marketing for C01 and C03 (the two campaigns with duplicate rows):")
for cid in ['C01', 'C03']:
    mr = camp_mkt_raw[cid]
    md = camp_mkt_dedup[cid]
    print(f"{cid} Raw:   Spend={mr['spend']}, Imp={mr['imp']}, Clicks={mr['clicks']}, Reach={mr['reach']}")
    print(f"{cid} Dedup: Spend={md['spend']}, Imp={md['imp']}, Clicks={md['clicks']}, Reach={md['reach']}")
