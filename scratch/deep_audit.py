import openpyxl
from collections import Counter, defaultdict
import datetime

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

checkins = sheet_to_dicts("Check-ins")
people = sheet_to_dicts("People")
daily_mkt = sheet_to_dicts("Daily Marketing")
registrations = sheet_to_dicts("Registrations")
campaigns = sheet_to_dicts("Campaigns")

people_map = {p['person_id']: p for p in people}
reg_map = {r['registration_id']: r for r in registrations}

print("==================================================")
print("1. CHECK-INS AUDIT: RAW VS DEDUPLICATED")
print("==================================================")
print(f"Total raw check-in records: {len(checkins)}")

# Check duplicate event_ids
event_ids = [c['event_id'] for c in checkins]
event_id_counts = Counter(event_ids)
dup_event_ids = {k: v for k, v in event_id_counts.items() if v > 1}
print(f"Unique event_ids: {len(event_id_counts)}")
print(f"Duplicate event_ids count: {len(dup_event_ids)} keys appearing {sum(dup_event_ids.values())} times total")

# Are duplicate event_id rows identical?
seen_eids = set()
dedup_checkins = []
for c in checkins:
    eid = c['event_id']
    if eid not in seen_eids:
        seen_eids.add(eid)
        dedup_checkins.append(c)

print(f"Deduplicated check-in records: {len(dedup_checkins)}")

# Results breakdown in Raw vs Deduplicated
print("\nRaw check-ins by result:")
print(Counter(c['result'] for c in checkins))
print("\nDeduplicated check-ins by result:")
print(Counter(c['result'] for c in dedup_checkins))

raw_admitted = [c for c in checkins if c['result'] == 'admitted']
dedup_admitted = [c for c in dedup_checkins if c['result'] == 'admitted']
print(f"\nRaw admitted check-ins: {len(raw_admitted)}")
print(f"Deduplicated admitted check-ins: {len(dedup_admitted)}")

# Did the 20 duplicate event_ids belong to admitted check-ins?
dup_results = Counter(c['result'] for c in checkins if c['event_id'] in dup_event_ids)
print(f"Results of records with duplicate event_ids: {dup_results}")

print("\n==================================================")
print("2. PERSON TYPES IN ADMITTED CHECK-INS")
print("==================================================")
# Raw admitted by person_type
raw_admit_ptypes = Counter(people_map[c['person_id']]['person_type'] for c in raw_admitted)
print(f"Raw admitted check-ins by person_type: {raw_admit_ptypes}")

# Deduplicated admitted by person_type
dedup_admit_ptypes = Counter(people_map[c['person_id']]['person_type'] for c in dedup_admitted)
print(f"Deduplicated admitted check-ins by person_type: {dedup_admit_ptypes}")

# Unique people admitted by person_type
unique_people_raw_admitted = defaultdict(set)
for c in raw_admitted:
    pid = c['person_id']
    ptype = people_map[pid]['person_type']
    unique_people_raw_admitted[ptype].add(pid)

print("\nUnique people admitted (Raw Admitted):")
for ptype, pset in sorted(unique_people_raw_admitted.items()):
    print(f"  {ptype}: {len(pset)}")

unique_people_dedup_admitted = defaultdict(set)
for c in dedup_admitted:
    pid = c['person_id']
    ptype = people_map[pid]['person_type']
    unique_people_dedup_admitted[ptype].add(pid)

print("\nUnique people admitted (Deduplicated Admitted):")
for ptype, pset in sorted(unique_people_dedup_admitted.items()):
    print(f"  {ptype}: {len(pset)}")

print("\n==================================================")
print("3. EXACT ADMISSION FREQUENCY BREAKDOWN")
print("==================================================")
# A. For ALL admitted people (Raw)
all_people_freq_raw = Counter(Counter(c['person_id'] for c in raw_admitted).values())
print(f"ALL admitted people frequency (Raw): {all_people_freq_raw}")
# Sum verification
sum_events_all_raw = sum(freq * count for freq, count in all_people_freq_raw.items())
print(f"  Sum of all admissions: {sum_events_all_raw}")

# B. For ALL admitted people (Deduplicated)
all_people_freq_dedup = Counter(Counter(c['person_id'] for c in dedup_admitted).values())
print(f"ALL admitted people frequency (Deduplicated): {all_people_freq_dedup}")
sum_events_all_dedup = sum(freq * count for freq, count in all_people_freq_dedup.items())
print(f"  Sum of all deduplicated admissions: {sum_events_all_dedup}")

# C. For EXTERNAL people ONLY (Raw)
ext_raw_admitted = [c for c in raw_admitted if people_map[c['person_id']]['person_type'] == 'external']
ext_freq_raw = Counter(Counter(c['person_id'] for c in ext_raw_admitted).values())
print(f"\nEXTERNAL people frequency (Raw, total events = {len(ext_raw_admitted)}):")
for freq in sorted(ext_freq_raw.keys()):
    print(f"  Attended {freq} time(s): {ext_freq_raw[freq]} people -> {freq * ext_freq_raw[freq]} admissions")
sum_ext_raw = sum(freq * count for freq, count in ext_freq_raw.items())
print(f"  Sum of external raw admissions: {sum_ext_raw} (should equal {len(ext_raw_admitted)})")
print(f"  Total unique external people: {sum(ext_freq_raw.values())}")

# D. For EXTERNAL people ONLY (Deduplicated checkins)
ext_dedup_admitted = [c for c in dedup_admitted if people_map[c['person_id']]['person_type'] == 'external']
ext_freq_dedup = Counter(Counter(c['person_id'] for c in ext_dedup_admitted).values())
print(f"\nEXTERNAL people frequency (Deduplicated, total events = {len(ext_dedup_admitted)}):")
for freq in sorted(ext_freq_dedup.keys()):
    print(f"  Attended {freq} time(s): {ext_freq_dedup[freq]} people -> {freq * ext_freq_dedup[freq]} admissions")
sum_ext_dedup = sum(freq * count for freq, count in ext_freq_dedup.items())
print(f"  Sum of external deduplicated admissions: {sum_ext_dedup} (should equal {len(ext_dedup_admitted)})")
print(f"  Total unique external people: {sum(ext_freq_dedup.values())}")

# E. Non-external breakdown
non_ext_admitted = [c for c in raw_admitted if people_map[c['person_id']]['person_type'] != 'external']
non_ext_by_pid = Counter(c['person_id'] for c in non_ext_admitted)
print(f"\nNon-external admitted count: {len(non_ext_admitted)} events across {len(non_ext_by_pid)} people")
for pid, cnt in non_ext_by_pid.items():
    print(f"  {pid} ({people_map[pid]['person_type']}): {cnt} admission(s)")

print("\n==================================================")
print("4. PRE-REGISTERED VS WALK-IN UNIQUE ATTENDEES")
print("==================================================")
ext_admitted_pids = set(c['person_id'] for c in raw_admitted if people_map[c['person_id']]['person_type'] == 'external')
walk_in_admitted = [pid for pid in ext_admitted_pids if people_map[pid].get('first_touch_source') == 'walk_in']
prereg_admitted = [pid for pid in ext_admitted_pids if people_map[pid].get('first_touch_source') != 'walk_in']

print(f"Total unique external attendees: {len(ext_admitted_pids)}")
print(f"  Pre-registered external attendees: {len(prereg_admitted)}")
print(f"  Walk-in external attendees: {len(walk_in_admitted)}")

# Total external registrations
ext_regs = [r for r in registrations if people_map[r['person_id']]['person_type'] == 'external']
print(f"\nTotal external registrations: {len(ext_regs)}")

# True Registered Show-Up Rate
true_prereg_showup_rate = len(prereg_admitted) / len(ext_regs) * 100
print(f"True registered attendee show-up rate: {len(prereg_admitted)} / {len(ext_regs)} = {true_prereg_showup_rate:.2f}%")

# Blended Attendee-to-Registration Ratio (Walk-ins included)
blended_ratio = len(ext_admitted_pids) / len(ext_regs) * 100
print(f"Blended attendee-to-registration ratio (including walk-ins): {len(ext_admitted_pids)} / {len(ext_regs)} = {blended_ratio:.2f}%")

print("\n==================================================")
print("5. DAILY MARKETING AUDIT & DUPLICATES CHECK")
print("==================================================")
print(f"Total raw daily marketing rows: {len(daily_mkt)}")
act_ids = [d['activity_id'] for d in daily_mkt]
act_id_counts = Counter(act_ids)
dup_act_ids = {k: v for k, v in act_id_counts.items() if v > 1}
print(f"Unique activity_ids: {len(act_id_counts)}")
print(f"Duplicate activity_ids ({len(dup_act_ids)}): {dup_act_ids}")

for k in dup_act_ids:
    matches = [d for d in daily_mkt if d['activity_id'] == k]
    print(f"\nDuplicate Key: {k}")
    for m in matches:
        print(f"  Campaign: {m['campaign_id']} ({m['campaign_name']}), Date: {m['activity_date']}, Spend: {m['marketing_spend_inr']}, Imp: {m['impressions']}, Clicks: {m['clicks']}, Reach: {m['reported_reach']}")

# Spend, impressions, clicks before and after removing duplicates
raw_spend = sum(float(d['marketing_spend_inr'] or 0) for d in daily_mkt)
raw_imp = sum(float(d['impressions'] or 0) for d in daily_mkt)
raw_clicks = sum(float(d['clicks'] or 0) for d in daily_mkt)
raw_reach = sum(float(d['reported_reach'] or 0) for d in daily_mkt)
raw_sessions = sum(float(d['landing_page_sessions'] or 0) for d in daily_mkt)
raw_starts = sum(float(d['registration_starts'] or 0) for d in daily_mkt)

seen_acts = set()
dedup_daily_mkt = []
for d in daily_mkt:
    aid = d['activity_id']
    if aid not in seen_acts:
        seen_acts.add(aid)
        dedup_daily_mkt.append(d)

dedup_spend = sum(float(d['marketing_spend_inr'] or 0) for d in dedup_daily_mkt)
dedup_imp = sum(float(d['impressions'] or 0) for d in dedup_daily_mkt)
dedup_clicks = sum(float(d['clicks'] or 0) for d in dedup_daily_mkt)
dedup_reach = sum(float(d['reported_reach'] or 0) for d in dedup_daily_mkt)
dedup_sessions = sum(float(d['landing_page_sessions'] or 0) for d in dedup_daily_mkt)
dedup_starts = sum(float(d['registration_starts'] or 0) for d in dedup_daily_mkt)

print(f"\nRaw Totals:")
print(f"  Spend: ₹{raw_spend:,.2f}")
print(f"  Impressions: {raw_imp:,.0f}")
print(f"  Clicks: {raw_clicks:,.0f}")
print(f"  Reported Reach: {raw_reach:,.0f}")
print(f"  Sessions: {raw_sessions:,.0f}")
print(f"  Starts: {raw_starts:,.0f}")

print(f"\nDeduplicated Totals (after removing duplicate activity_ids):")
print(f"  Spend: ₹{dedup_spend:,.2f} (Delta: ₹{dedup_spend - raw_spend})")
print(f"  Impressions: {dedup_imp:,.0f} (Delta: {dedup_imp - raw_imp})")
print(f"  Clicks: {dedup_clicks:,.0f} (Delta: {dedup_clicks - raw_clicks})")
print(f"  Reported Reach: {dedup_reach:,.0f} (Delta: {dedup_reach - raw_reach})")
print(f"  Sessions: {dedup_sessions:,.0f} (Delta: {dedup_sessions - raw_sessions})")
print(f"  Starts: {dedup_starts:,.0f} (Delta: {dedup_starts - raw_starts})")
