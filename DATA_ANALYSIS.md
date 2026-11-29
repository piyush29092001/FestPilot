# FestPilot: Empirical Data Analysis & Funnel Audit Report (Audited & Verified)

**Project:** FestPilot – AI Growth Command Center  
**Role:** Associate Product Manager – Growth (RISA Labs Recruitment Assignment)  
**Track:** Challenge A – Attendee Growth  
**Target Market:** Bengaluru, Karnataka, India  
**Event:** CampusFest 2025 (Fictional 2-Day College Festival, April 12–13, 2025)  
**Dataset Reference:** `Attendee Dataset.xlsx` (11 Sheets, 15 Jan 2025 – 20 Apr 2025)  
**Date of Audit & Verification:** November 30, 2026  

---

## 1. Executive Summary & Objective

The primary objective of **Challenge A** is to **maximize the number of unique external attendees** attending CampusFest 2025 in Bengaluru, India through data-driven growth strategies, disciplined budget allocation, and actionable execution.

This empirical analysis presents an end-to-end audit of the historical acquisition dataset provided in `Attendee Dataset.xlsx`. Every metric reported in this document is derived directly from raw historical transaction logs without synthetic interpolation or silent data filling.

### High-Level Performance Scorecard (Audited)

| Dimension | Target (Launch Plan) | Target (Revised Plan) | Actual Delivered | Variance vs Launch | Variance vs Revised |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Identified External Audience** | 3,200 | 3,600 | **3,625** | +13.3% | +0.7% |
| **External Registrations** | 2,800 | 3,200 | **2,800** | 0.0% (Met) | -12.5% (Missed) |
| **Total System Registrations** | — | — | **2,840** (2,800 Ext + 40 Int) | — | — |
| **Unique External Attendees** | 1,800 | 2,200 | **2,050** | **+13.9% (Exceeded)** | **-6.8% (Missed)** |
| **— Pre-Registered External Attendees** | — | — | **1,925** | — | — |
| **— On-Site Walk-In Attendees** | — | — | **125** | — | — |
| **True Registered Show-Up Rate** | — | — | **68.75%** (1,925 / 2,800) | — | — |
| **Blended Attendee-to-Registration Ratio** | 64.3% | 68.8% | **73.21%** (2,050 / 2,800) | +8.9% pts | +4.4% pts |
| **Total Check-in Admissions** | — | — | **3,310 Raw** (3,290 Dedup) | — | — |
| **Marketing Spend (INR)** | ₹240,000 | ₹300,000 | **₹274,000** | +14.2% (Overspend) | -8.7% (Under budget) |
| **Cost per External Registration** | ₹85.71 | ₹93.75 | **₹97.86** | +14.2% | +4.4% |
| **Blended CAC (Cost / Unique Attendee)** | ₹133.33 | ₹136.36 | **₹133.66** | +0.2% | -2.0% (More Efficient) |
| **Campaign-Only CAC (Cost / Pre-Reg Att.)**| — | — | **₹142.34** (₹274k / 1,925) | — | — |

---

## 2. Dataset Architecture & Sheet Schema

The original dataset is preserved completely unchanged in `reference/Attendee Dataset.xlsx`. It comprises 11 sheets covering marketing telemetry, audience identification, registration states, and on-site hardware check-ins:

```
Attendee Dataset.xlsx
├── Read me                    (Context, temporal coverage, synthetic nature of records)
├── Field guide                (Data dictionary across tables, fields, data types)
├── Event                      (Event metadata, location, dates, currency)
├── Targets                    (Launch vs Revised targets for audience, regs, visitors, budget)
├── Campaigns                  (7 growth campaigns, channels, owners, objectives, dates)
├── Daily Marketing            (483 daily records of spend, impressions, clicks, sessions, starts)
├── People                     (3,685 unique individuals, person types, first touch sources)
├── Interest and Engagement    (11,650 behavioral event logs: visits, emails, brochures)
├── Registrations              (2,840 registration records linking people to campaigns)
├── Registration History       (5,911 state transitions: interested, confirmed, waitlist, cancelled)
└── Check-ins                  (3,390 physical gate check-in attempts over 12–13 April 2025)
```

### Table Specifications & Record Counts

| Table Name | Header Row | Total Rows | Primary Key | Key Relationships & Foreign Keys |
| :--- | :---: | :---: | :--- | :--- |
| **Event** | 8 cols | 1 | `event_name` | Single row entity defining Bengaluru timezone & dates |
| **Targets** | 6 cols | 2 | `target_version` | Effective date-stamped planning baselines |
| **Campaigns** | 10 cols | 7 | `campaign_id` | `owner_id` -> Team member |
| **Daily Marketing** | 13 cols | 483 | `activity_id` | `campaign_id`, `owner_id` |
| **People** | 9 cols | 3,685 | `person_id` | `first_campaign_id`, `owner_id` |
| **Interest & Engagement** | 10 cols | 11,650 | `interaction_id` | `person_id`, `campaign_id`, `owner_id` |
| **Registrations** | 8 cols | 2,840 | `registration_id` | `person_id`, `campaign_id`, `owner_id` |
| **Registration History** | 10 cols | 5,911 | `history_id` | `registration_id`, `person_id`, `campaign_id` |
| **Check-ins** | 12 cols | 3,390 | `event_id` | `person_id`, `registration_id`, `campaign_id` |

---

## 3. Data Integrity Audit, Missing Values & Duplicate Records

A comprehensive row-by-row data audit revealed key structural anomalies and data quality considerations:

### A. Duplicate Primary Key Analysis
1. **Daily Marketing (`activity_id`):** 
   - Total rows in `Daily Marketing` sheet: **483 records**.
   - Distinct `activity_id` values: **481 unique records**.
   - **2 duplicate activity ID keys found:**
     - `AD-C03-0213` (Creator Partners, 2025-02-13): Identical row entered twice. `marketing_spend_inr = ₹0.0`.
     - `AD-C01-0228` (Campus Ambassadors, 2025-02-28): Identical row entered twice. `marketing_spend_inr = ₹0.0`.
   - **Spend Impact:** Because both duplicate rows had ₹0.0 spend, total marketing spend is **identically ₹274,000.00** before and after deduplication.
   - **Volume Impact:** Removing the 2 duplicate rows slightly adjusts impressions from 1,032,918 to 1,029,015 (-3,903), clicks from 32,188 to 32,070 (-118), and reported reach from 668,711 to 666,297 (-2,414).
2. **Registration History (`history_id`):** 4 duplicate keys found:
   - `RH000101`, `RH000556`, `RH001112`, `RH002023`: Exact row duplicates representing idempotent log re-writes.
3. **Check-ins (`event_id`):** 20 duplicate keys found:
   - `CHK000001` through `CHK000020` each appear twice in the dataset with identical timestamps, person IDs, and scanner telemetry.
   - Removing the 20 duplicate event IDs brings raw check-in records from **3,390 down to 3,370 deduplicated records**, and raw admitted admissions from **3,310 down to 3,290 deduplicated admissions**.
   - Whether raw or deduplicated, **unique external attendees is exactly 2,050**.

### B. Missing Values & Unattributed Records
1. **People (`first_campaign_name`, `first_campaign_id`):** 145 records have `NULL` values.
   - **Reason:** 125 are on-site walk-ins (`first_touch_source == 'walk_in'`); 20 are internal operations / event access personnel.
2. **Check-ins (`campaign_name`, `registration_id`, `campaign_id`):** 170 records have `NULL` values.
   - **Reason:** 150 check-ins belong to on-site walk-ins (125 unique visitors, 25 repeat admissions); 10 belong to staff; 10 belong to test accounts.
   - None of these are "missing data errors"; they accurately represent on-site gate admissions that bypassed digital pre-registration.

---

## 4. Ground-Truth Calculation: Unique External Attendees & Reconciliation

### Definition of Terms
- **Raw Check-in Records:** `3,390` total rows in the `Check-ins` table.
- **Deduplicated Check-in Events:** `3,370` events (after removing 20 exact duplicate `event_id` records `CHK000001`–`CHK000020`).
- **Admitted Check-in Events:**
  - Raw: `3,310` events (3,270 external + 40 non-external).
  - Deduplicated: `3,290` events (3,250 external + 40 non-external).
- **Non-Admitted Events:** `80` records (50 denied at 10:05 AM Day 1 + 30 pending/unverified at 16:20 Day 2).
- **Unique External Attendees:** Distinct external individuals with at least one admitted check-in = **2,050 individuals**.

### The Mathematical Formula

$$\text{Unique External Attendees} = \Big| \Big\{ \text{person\_id} \;\Big|\; \exists \, c \in \text{Check-ins}: c.\text{result} = \text{'admitted'} \;\land\; \text{People}[\text{person\_id}].\text{person\_type} = \text{'external'} \Big\} \Big|$$

### Exact Mathematical Reconciliation Proof

#### A. External Attendees Only (3,270 Raw Admitted Admissions across 2,050 Unique People)
```
Attendance Frequency (Raw External Admissions):
├── Attended exactly 1 time:   1,321 people  × 1 = 1,321 admissions
├── Attended exactly 2 times:    246 people  × 2 =   492 admissions
├── Attended exactly 3 times:    475 people  × 3 = 1,425 admissions
└── Attended exactly 4 times:      8 people  × 4 =    32 admissions
Sum: 1,321 + 492 + 1,425 + 32 = 3,270 external admissions!
Total Unique External Individuals: 1,321 + 246 + 475 + 8 = EXACTLY 2,050.
```

#### B. Deduplicated External Admissions (3,250 Deduplicated Admissions across 2,050 Unique People)
Removing the 20 duplicate event IDs (which represented duplicate log entries for 8 people with a 4th admission and 4 people with a 3rd admission):
```
Attendance Frequency (Deduplicated External Admissions):
├── Attended exactly 1 time:   1,325 people  × 1 = 1,325 admissions
├── Attended exactly 2 times:    250 people  × 2 =   500 admissions
└── Attended exactly 3 times:    475 people  × 3 = 1,425 admissions
Sum: 1,325 + 500 + 1,425 = 3,250 deduplicated external admissions!
Total Unique External Individuals: 1,325 + 250 + 475 = EXACTLY 2,050.
```

#### C. Non-External Personnel Admissions (40 Admissions across 40 Unique People)
- Internal college students (`person_type == 'internal'`): **20 people**, each admitted 1 time = 20 admissions.
- Event staff (`person_type == 'staff'`): **10 people**, each admitted 1 time = 10 admissions.
- Test accounts (`person_type == 'test'`): **10 people**, each admitted 1 time = 10 admissions.
- Sum: $20 + 10 + 10 = 40$ non-external admissions.

#### D. Grand Total Reconciliation
- Raw Admitted Admissions: $3,270 \text{ (external)} + 40 \text{ (non-external)} = \mathbf{3,310}$ admissions across **2,090 unique individuals**.
- Deduplicated Admitted Admissions: $3,250 \text{ (external)} + 40 \text{ (non-external)} = \mathbf{3,290}$ admissions across **2,090 unique individuals**.
- When filtering for external attendees: **EXACTLY 2,050 UNIQUE EXTERNAL ATTENDEES**.

### Breakdown by Origin Channel
- **Pre-Registered Campaign Attendees:** **1,925** unique external attendees.
- **On-Site Walk-In Attendees:** **125** unique external attendees.
- **Total Unique External Attendees:** **2,050**.

---

## 5. Historical Funnel Metrics & Conversion Ratios

### Important Metrics Distinctions
1. **Click-Through Rate (CTR):** Clicks divided by Impressions = $\frac{32,070}{1,029,015} = \mathbf{3.12\%}$.
2. **Clicks / Reported Reach Ratio:** Clicks divided by reported reach = $\frac{32,070}{666,297} = \mathbf{4.81\%}$. *(Reported reach is the non-deduplicated aggregate of daily platform-reported reach values, not unique individuals).*
3. **True Registered Attendee Show-Up Rate:** Pre-registered attendees divided by external registrations = $\frac{1,925}{2,800} = \mathbf{68.75\%}$.
4. **Blended Attendee-to-Registration Ratio:** Total unique attendees (including 125 walk-ins) divided by registrations = $\frac{2,050}{2,800} = \mathbf{73.21\%}$.

### Complete Acquisition Funnel Table

| Funnel Stage | Volume (Dedup) | Volume (Raw) | Stage Transition Metric | Formula / Meaning |
| :--- | :---: | :---: | :---: | :--- |
| **Marketing Spend** | ₹274,000 | ₹274,000 | — | Total expenditure across 7 campaigns |
| **Impressions** | 1,029,015 | 1,032,918 | — | CPM: ₹266.27 |
| **Reported Reach** | 666,297 | 668,711 | — | Non-deduplicated daily aggregate reach |
| **Link Clicks** | 32,070 | 32,188 | **3.12% CTR** | Clicks / Impressions (Click-to-Reach: 4.81%) |
| **Landing Page Sessions** | 24,645 | 24,736 | **76.85%** | Sessions / Clicks (Bounce: 23.15%) |
| **Registration Starts** | 5,548 | 5,574 | **22.51%** | Starts / Sessions (Mid-funnel drop: 77.49%) |
| **Identified External People** | 3,625 | 3,625 | — | Cost per Identified Lead: ₹75.59 |
| **Completed External Regs** | 2,800 | 2,800 | **50.47%** | Regs / Starts (Form friction drop: 49.53%) |
| **Pre-Registered Attendees** | 1,925 | 1,925 | **68.75% True Show-Up** | Pre-Reg Attendees / External Regs |
| **On-Site Walk-In Attendees** | 125 | 125 | — | Unregistered on-site gate entrants |
| **Total Unique External Attendees** | **2,050** | **2,050** | **73.21% Blended Ratio** | All Attendees / External Regs |

---

## 6. Campaign-Level Performance & Corrected Recommendation Engine

### Recommendation Thresholds & Rules
- **`SCALE`:** $\text{CAC} < ₹100 \;\land\; \text{Show-Up Rate} \ge 75\%$
- **`OPTIMIZE`:** $\text{CAC} \le ₹120 \;\land\; \text{Show-Up Rate} \ge 70\%$
- **`REVIEW_STOP`:** $\text{CAC} > ₹150 \;\lor\; \text{Show-Up Rate} < 60\%$

*Correction Note on Campus Ambassadors (C01):* Campus Ambassadors has a CAC of **₹107.69**. Because ₹107.69 is $> ₹100$ and $\le ₹120$, it evaluates to **`OPTIMIZE`**, NOT `SCALE`.

### Campaign Performance Table (Deduplicated Daily Marketing)

| ID | Campaign Name | Channel | Spend (INR) | Impressions | Clicks | CTR (%) | Reach | Clk/Rch (%) | External Regs | Cost/Reg | Unique Att. | CAC (INR) | True Show-Up (%) | Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C01** | Campus Ambassadors | ambassadors | ₹42,000 | 136,929 | 4,862 | 3.55% | 89,152 | 5.45% | 520 | ₹80.77 | 390 | ₹107.69 | 75.0% | **OPTIMIZE** |
| **C02** | Paid Social | paid_social | ₹93,000 | 325,693 | 6,867 | 2.11% | 200,922 | 3.42% | 680 | ₹136.76 | 340 | ₹273.53 | 50.0% | **REVIEW_STOP** |
| **C03** | Creator Partners | creators | ₹59,000 | 209,666 | 5,274 | 2.52% | 140,926 | 3.74% | 350 | ₹168.57 | 175 | ₹337.14 | 50.0% | **REVIEW_STOP** |
| **C04** | College Partnerships | college_partners | ₹31,000 | 150,205 | 6,736 | 4.48% | 98,433 | 6.84% | 450 | ₹68.89 | 385 | ₹80.52 | 85.6% | **SCALE** |
| **C05** | Student Referrals | referrals | ₹19,000 | 72,438 | 3,453 | 4.77% | 48,915 | 7.06% | 350 | ₹54.29 | 275 | ₹69.09 | 78.6% | **SCALE** |
| **C06** | Organic Search | organic | ₹14,000 | 68,402 | 2,404 | 3.51% | 45,091 | 5.33% | 250 | ₹56.00 | 195 | ₹71.79 | 78.0% | **SCALE** |
| **C07** | Community Groups | community | ₹16,000 | 65,682 | 2,474 | 3.77% | 42,858 | 5.77% | 200 | ₹80.00 | 165 | ₹96.97 | 82.5% | **SCALE** |
| **WALK** | On-Site Walk-ins | walk_in | ₹0 | — | — | — | — | — | 0 | — | 125 | ₹0.00 | N/A* | **OPTIMIZE** |
| **TOTAL** | **Festival Totals** | **All Channels** | **₹274,000** | **1,029,015** | **32,070** | **3.12%** | **666,297** | **4.81%** | **2,800** | **₹97.86** | **2,050** | **₹133.66** | **68.75%** | — |

*\*Note: Walk-ins arrived directly on-site without prior digital registration. Pre-registration show-up rate is mathematically undefined / not applicable (N/A) for walk-ins. The pre-registered campaign attendee show-up rate is 68.75% (1,925 / 2,800), while the blended attendee-to-registration ratio is 73.21% (2,050 / 2,800).*

---

## 7. Factual Operational Observations & Attribution Boundaries

1. **Hardware Gate Telemetry:**
   - On **Saturday, April 12 at 18:00 (6:00 PM)**, check-in influx reached **400 admissions/hour** (against an average flow of 196 admissions/hr).
   - Check-in logs record **50 entries with `result == 'denied'` at 10:05 AM on Day 1** across Campus Ambassador registrants.
   - Check-in logs record **30 entries with `result == 'pending'` and `verification == 'unverified'` at 16:20 on Day 2** at Station 3.
   - *Factual Governance:* The dataset contains no server error logs or diagnostic tickets confirming network or scanner hardware failure as verified root causes. Operational mitigations (e.g. provisioning 2 offline backup scanners) are recommended operational hypotheses.
2. **First-Touch Attribution Model:** The dataset attributes individuals primarily via `first_campaign_id`. Cross-channel attribution (e.g., student viewed Paid Social ad but registered via friend's Referral link) is not recorded in the source schema.
3. **Walk-In Segmentation:** 125 attendees registered directly on-site (`first_touch_source == 'walk_in'`). These are treated as a distinct acquisition cohort without arbitrary marketing imputation.

---

## 8. Budget Simulation & Reallocation Mathematical Model

$$\Delta \text{Attendees} = \sum_{c \in \text{Scaled}} \left\lfloor \frac{\Delta \text{Budget}_c}{\text{CAC}_c \times (1 + \alpha)} \right\rfloor - \sum_{c \in \text{Reduced}} \left\lfloor \frac{|\Delta \text{Budget}_c|}{\text{CAC}_c} \right\rfloor$$
*(Where $\alpha = 0.15$ accounts for marginal diminishing returns on channel expansion).*

### Step-by-Step Reallocation Derivation

#### Contraction Channels (Linear Contraction):
- **C02 (Paid Social):** $\Delta \text{Budget} = -₹35,000$. $\text{CAC} = ₹273.53$.  
  $\Delta \text{Attendees} = \text{round}(-35,000 / 273.53) = \mathbf{-128 \text{ attendees}}$.
- **C03 (Creator Partners):** $\Delta \text{Budget} = -₹25,000$. $\text{CAC} = ₹337.14$.  
  $\Delta \text{Attendees} = \text{round}(-25,000 / 337.14) = \mathbf{-74 \text{ attendees}}$.
- **Total Lost from Contraction:** $-128 + (-74) = \mathbf{-202 \text{ attendees}}$.

#### Expansion Channels (15% Diminishing Returns Penalty on Marginal CAC):
- **C04 (College Partnerships):** $\Delta \text{Budget} = +₹35,000$. Base CAC = ₹80.52. Marginal CAC = $80.52 \times 1.15 = ₹92.60$.  
  $\Delta \text{Attendees} = \text{round}(+35,000 / 92.60) = \mathbf{+378 \text{ attendees}}$.
- **C05 (Student Referrals):** $\Delta \text{Budget} = +₹15,000$. Base CAC = ₹69.09. Marginal CAC = $69.09 \times 1.15 = ₹79.45$.  
  $\Delta \text{Attendees} = \text{round}(+15,000 / 79.45) = \mathbf{+189 \text{ attendees}}$.
- **C01 (Campus Ambassadors):** $\Delta \text{Budget} = +₹10,000$. Base CAC = ₹107.69. Marginal CAC = $107.69 \times 1.15 = ₹123.85$.  
  $\Delta \text{Attendees} = \text{round}(+10,000 / 123.85) = \mathbf{+81 \text{ attendees}}$.
- **Total Gained from Expansion:** $+378 + 189 + 81 = \mathbf{+648 \text{ attendees}}$.

#### Net Projected Outcome:
- **Net Incremental Attendees:** $+648 - 202 = \mathbf{+446 \text{ attendees}}$.
- **Baseline Campaign Attendees:** $1,925 \rightarrow \mathbf{2,371 \text{ pre-registered attendees}}$.
- **Total Unique Attendees (incl. 125 walk-ins):** $2,050 + 446 = \mathbf{2,496 \text{ unique external attendees}}$.
- **Total Marketing Spend:** $₹274,000 \rightarrow \mathbf{₹274,000}$ (Net ₹0 budget increase).
- **Projected Blended CAC (All Attendees):** $\frac{₹274,000}{2,496} = \mathbf{₹109.78}$ (a 17.9% efficiency improvement).
- **Projected CAC (Campaign Attendees):** $\frac{₹274,000}{2,371} = \mathbf{₹115.56}$ (down from ₹142.34).
