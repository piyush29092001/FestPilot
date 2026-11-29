from collections import Counter, defaultdict

# Exact verification script
realloc = {
    'C02': -35000,
    'C03': -25000,
    'C04': 35000,
    'C05': 15000,
    'C01': 10000,
    'C06': 0,
    'C07': 0
}

cacs = {
    'C01': 42000 / 390,
    'C02': 93000 / 340,
    'C03': 59000 / 175,
    'C04': 31000 / 385,
    'C05': 19000 / 275,
    'C06': 14000 / 195,
    'C07': 16000 / 165
}

base_att = {
    'C01': 390,
    'C02': 340,
    'C03': 175,
    'C04': 385,
    'C05': 275,
    'C06': 195,
    'C07': 165
}

base_spend = {
    'C01': 42000,
    'C02': 93000,
    'C03': 59000,
    'C04': 31000,
    'C05': 19000,
    'C06': 14000,
    'C07': 16000
}

alpha = 0.15

print("Simulation Math Breakdown:")
total_delta_att = 0
for cid in ['C02', 'C03', 'C04', 'C05', 'C01']:
    delta_s = realloc[cid]
    cac = cacs[cid]
    if delta_s < 0:
        # Contraction: linear
        delta_a = round(delta_s / cac)
        print(f"  {cid} Reduced: Delta Spend={delta_s}, CAC={cac:.2f} -> Delta Attendees={delta_a}")
    else:
        # Expansion: 15% diminishing returns penalty on marginal CAC
        marginal_cac = cac * (1 + alpha)
        delta_a = round(delta_s / marginal_cac)
        print(f"  {cid} Scaled: Delta Spend=+{delta_s}, Base CAC={cac:.2f}, Marginal CAC={marginal_cac:.2f} -> Delta Attendees=+{delta_a}")
    total_delta_att += delta_a

print(f"Net Delta Attendees: {total_delta_att:+d}")
baseline_camp_att = sum(base_att.values())
print(f"Baseline Campaign Attendees: {baseline_camp_att}")
print(f"New Campaign Attendees: {baseline_camp_att + total_delta_att}")
print(f"With Walk-Ins (125): Baseline Total = {baseline_camp_att + 125}, Projected Total = {baseline_camp_att + total_delta_att + 125}")

total_spend = sum(base_spend.values())
new_spend = total_spend + sum(realloc.values())
print(f"Total Spend: ₹{total_spend:,} -> New Spend: ₹{new_spend:,}")
print(f"Projected Blended CAC (Campaign Attendees): ₹{new_spend / (baseline_camp_att + total_delta_att):.2f}")
print(f"Projected Blended CAC (All Attendees incl Walk-ins): ₹{new_spend / (baseline_camp_att + total_delta_att + 125):.2f}")
