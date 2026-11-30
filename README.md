# FestPilot – AI Growth Command Center

[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini-3.5%20Flash--Lite-4285F4?style=flat&logo=google&logoColor=white)](https://ai.google.dev/)
[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Production-black?style=flat&logo=vercel)](https://festpilot-snowy.vercel.app)
[![Tests](https://img.shields.io/badge/Automated%20Tests-41%2F41%20Passed-emerald)](c:/FestPilot/scratch/)

> **Campus Recruitment Assignment – Associate Product Manager (Growth)**  
> **Company:** RISA Labs  
> **Challenge:** Challenge A – Attendee Growth  
> **Festival:** CampusFest 2025 (2-Day College Cultural & Tech Festival)  
> **Location:** Bengaluru, Karnataka, India  
> **Core Objective:** Maximize unique external college attendees through disciplined unit economics, attribution modeling, predictive budget reallocation, and an AI-to-execution workflow.  
> 
> **Live Production URL:** [https://festpilot-snowy.vercel.app](https://festpilot-snowy.vercel.app)  
> **GitHub Repository:** [https://github.com/piyush29092001/FestPilot](https://github.com/piyush29092001/FestPilot) (Private)

---

## 1. Executive Summary & Audited Ground Truth

FestPilot bridges data science, growth strategy, and operational execution. Rather than relying on static estimates or mock numbers, all analytics and AI responses are dynamically calculated from the transaction-level records in `reference/Attendee Dataset.xlsx`.

### Historical Event Context & Target Audit
- **Historical Event Dates:** CampusFest 2025 took place on **April 12–13, 2025** in Bengaluru, India.
- **Historical Targets:**
  - *Launch Target (Target 1):* 2,500 unique external attendees, 3,500 registrations, ₹300,000 budget.
  - *Historical Revised Target (Target 2):* 2,200 unique external attendees, 3,200 registrations, ₹275,000 budget.
- **The Dual Historical Shortfall:** The original festival campaign missed **both** the revised registration target and attendance target:
  - **Registration Shortfall:** 2,800 external registrations achieved vs. 3,200 revised target (**400 registration shortfall**, or -12.5%). Top-of-funnel registration acquisition was not sufficient to provide a safe buffer for attendance.
  - **Attendance Shortfall:** 2,050 unique external attendees achieved vs. 2,200 revised target (**150 attendee shortfall**, or -6.8%).
- **Future Planning Strategy (Simulation):** Reallocating ₹60,000 from underperforming channels into high-converting channels with a **15% diminishing returns penalty** projects **2,496 unique external attendees (+446 net)** at **₹109.78 blended CAC**. This simulation is designed for future planning cycles (CampusFest 2026 / post-event cycle).

### Audited Numerical Scorecard

| Metric | Raw Dataset Observation | Audited Ground Truth | Mathematical Derivation / Reconciliation Methodology |
| :--- | :---: | :---: | :--- |
| **Unique External Attendees** | 2,050 | **2,050** | Distinct `person_id` joined with `People` (`external_student`) & admitted check-ins. Exactly **1,925 pre-registered + 125 walk-ins**. |
| **Total Check-In Records** | 3,390 | **3,370 deduplicated** | 20 duplicate `event_id` records (`CHK000001`–`CHK000020`) removed. |
| **Admitted Admissions** | 3,310 raw | **3,290 deduplicated** | Deduplicated: 3,250 external + 40 non-external admissions (20 internal + 10 staff + 10 test). |
| **Check-In Frequency Reconciliation** | — | **3,250 admissions** | $1,325 \times 1 + 250 \times 2 + 475 \times 3 = \mathbf{3,250}$ admissions across 2,050 unique external individuals. |
| **External Registrations** | 2,800 | **2,800** | Excludes 40 internal college students recorded in the `Registrations` sheet. |
| **True Registered Show-Up Rate** | — | **68.75%** | $\frac{\text{Pre-Registered Attendees}}{\text{External Registrations}} = \frac{1,925}{2,800}$. Walk-ins excluded from numerator. |
| **Blended Attendee / Reg Ratio** | — | **73.21%** | $\frac{\text{Total Unique Attendees}}{\text{External Registrations}} = \frac{2,050}{2,800}$. Walk-ins did not pre-register (show-up rate is N/A). |
| **Total Marketing Spend** | ₹274,000.00 | **₹274,000.00** | Identical before/after deduplication (duplicate daily logs had ₹0 spend). |
| **Daily Marketing Logs** | 483 rows | **481 unique IDs** | Exactly 2 duplicate activity ID keys (`AD-C03-0213` and `AD-C01-0228`). |
| **Total Impressions** | 1,032,918 | **1,029,015** | Deduplicated across 481 unique daily marketing records. |
| **Total Clicks** | 32,188 | **32,070** | Deduplicated across 481 unique daily marketing records. |
| **True Click-Through Rate (CTR)** | 3.12% | **3.12%** | $\frac{\text{Clicks}}{\text{Impressions}} = \frac{32,070}{1,029,015}$. |
| **Reported Reach (Non-deduped)** | 668,711 | **666,297** | Platform-reported daily aggregate reach, not unique individuals. |
| **Blended Historical CAC** | ₹133.66 | **₹133.66** | $\frac{₹274,000}{2,050}$ (Achieved sub-₹136.36 assignment target). |
| **Campaign-Only CAC** | ₹142.34 | **₹142.34** | $\frac{₹274,000}{1,925}$ pre-registered attendees. |
| **Simulated Future Attendees** | — | **2,496 (+446)** | Budget shift from C02/C03 to C04/C05/C01 with **15% diminishing returns penalty** (Simulation). |
| **Simulated Blended CAC** | — | **₹109.78** | $\frac{₹274,000}{2,496}$ (17.9% reduction in customer acquisition cost in simulation model). |

---

## 2. Campaign Performance Scorecard & Rule Engine

Campaigns are evaluated against strict objective unit-economic rules:
- **`SCALE`**: $\text{CAC} < ₹100 \land \text{Show-Up Rate} \ge 75\%$
- **`OPTIMIZE`**: $\text{CAC} \le ₹120 \land \text{Show-Up Rate} \ge 70\%$
- **`REVIEW_STOP`**: $\text{CAC} > ₹150 \lor \text{Show-Up Rate} < 60\%$

| ID | Campaign Name | Channel | Spend (₹) | Deduplicated Imp. | Deduplicated Clicks | True CTR | Deduplicated Reach | Regs | Unique Attendees | Actual CAC (₹) | Show-Up Rate | Rule Engine Status |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C01** | Campus Ambassadors | Offline Referral | ₹42,000 | 136,929 | 4,862 | 3.55% | 89,152 | 520 | 390 | **₹107.69** | **75.0%** | **OPTIMIZE** |
| **C02** | Paid Social (Meta/IG) | Paid Social | ₹93,000 | 325,693 | 6,867 | 2.11% | 200,922 | 680 | 340 | **₹273.53** | **50.0%** | **REVIEW_STOP** |
| **C03** | Creator Partners | Influencer | ₹59,000 | 209,666 | 5,274 | 2.52% | 140,926 | 350 | 175 | **₹337.14** | **50.0%** | **REVIEW_STOP** |
| **C04** | College Partnerships | Institutional | ₹31,000 | 150,205 | 6,736 | 4.48% | 98,433 | 450 | 385 | **₹80.52** | **85.6%** | **SCALE** |
| **C05** | Student Referrals | Word of Mouth | ₹19,000 | 72,438 | 3,453 | 4.77% | 48,915 | 350 | 275 | **₹69.09** | **78.6%** | **SCALE** |
| **C06** | Organic Search | SEO / Content | ₹14,000 | 68,402 | 2,404 | 3.51% | 45,091 | 250 | 195 | **₹71.79** | **78.0%** | **SCALE** |
| **C07** | Community Groups | WhatsApp / Telegram | ₹16,000 | 65,682 | 2,474 | 3.77% | 42,858 | 200 | 165 | **₹96.97** | **82.5%** | **SCALE** |
| **W01** | On-Site Walk-Ins | Direct / Gate | ₹0 | — | — | — | — | 0 | 125 | **₹0.00** | **N/A\*** | **OPTIMIZE** |
| **Total** | *All Channels* | — | **₹274,000** | **1,029,015** | **32,070** | **3.12%** | **666,297** | **2,800** | **2,050** | **₹133.66** | **68.75%** | — |

*\*Note: Walk-in visitors arrived directly at festival gates without prior digital registration. Pre-registration show-up rate is mathematically undefined / Not Applicable (N/A) for walk-ins.*  
*\*Observed Performance vs. Causality:* Low conversion rates and high CACs in Paid Social and Creator Partners represent observed empirical performance bottlenecks in this specific festival execution, not proven causal laws.

---

## 3. Budget Reallocation Simulation (15% Diminishing Returns)

Rather than assuming unrealistic linear returns, FestPilot models an asymmetric reallocation simulation:
- **Contraction (Linear):** $\Delta \text{Attendees} = \text{round}\left(\frac{\Delta \text{Budget}}{\text{Historical CAC}}\right)$
- **Expansion (15% Diminishing Returns Penalty):** $\Delta \text{Attendees} = \text{round}\left(\frac{\Delta \text{Budget}}{\text{Historical CAC} \times 1.15}\right)$

### Mathematical Simulation Impact:
1. Reallocate **-₹35,000** from C02 Paid Social $\rightarrow$ $-128$ attendees
2. Reallocate **-₹25,000** from C03 Creator Partners $\rightarrow$ $-74$ attendees  
   *Total Lost:* $-202$ attendees (releasing ₹60,000)
3. Reallocate **+₹35,000** to C04 College Partnerships ($\text{Marginal CAC} = ₹92.60$) $\rightarrow$ $+378$ attendees
4. Reallocate **+₹15,000** to C05 Student Referrals ($\text{Marginal CAC} = ₹79.45$) $\rightarrow$ $+189$ attendees
5. Reallocate **+₹10,000** to C01 Campus Ambassadors ($\text{Marginal CAC} = ₹123.84$) $\rightarrow$ $+81$ attendees  
   *Total Gained:* $+648$ attendees
- **Net Attendee Delta:** $+648 - 202 = \mathbf{+446}$ unique attendees
- **Simulated Future Attendance:** $2,050 + 446 = \mathbf{2,496}$ unique attendees
- **Simulated Blended CAC:** $\frac{₹274,000}{2,496} = \mathbf{₹109.78}$

---

## 4. System Architecture & Features

```
┌────────────────────────────────────────────────────────────────────────┐
│                  FestPilot React 18 Application Layer                  │
│                                                                        │
│  ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐  │
│  │ Overview Dashboard │ │ Funnel Analytics   │ │ Campaigns Table    │  │
│  │ • 8 Dynamic KPIs   │ │ • 6-Stage Waterfall│ │ • Unit Economics   │  │
│  │ • Target Gauges    │ │ • Stage Drop-offs  │ │ • Scale/Stop Rules │  │
│  └────────────────────┘ └────────────────────┘ └────────────────────┘  │
│  ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐  │
│  │ Budget Simulator   │ │ Task Management    │ │ Growth Experiments │  │
│  │ • 15% Penalty Curve│ │ • Kanban Board     │ │ • Hypothesis Test  │  │
│  │ • Scenario Shifts  │ │ • Table View & CRUD│ │ • Strict Thresholds│  │
│  └────────────────────┘ └────────────────────┘ └────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Embedded AI Growth Copilot (Live Grounded)                       │  │
│  │ • Interactive Action Cards with One-Click Task Approval Bridge   │  │
│  │ • Markdown Tables & Multi-turn Conversational Context            │  │
│  │ • Data Boundary Protocol (Acknowledges Missing Fields)           │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ POST /api/copilot
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│           Server-Side Secure Runtime (Node.js / Vercel Serverless)     │
│                                                                        │
│  • Reads process.env.GEMINI_API_KEY (Never exposed to client bundles)  │
│  • Primary Model: Gemini 3.5 Flash-Lite (Fast, low-latency)            │
│  • Multi-Model Fallbacks: Gemini 3.8 Flash, Gemini Flash Latest        │
│  • Rate Limiting: Max 40 requests/min per IP, 100KB payload cap        │
│  • Message Caps: Max 30 messages, max 4,000 chars per message          │
│  • Prompt Injection Defense: Untrusted context wrapping & sanitization │
│  • Structured Action Proposals: Parses ```action_proposal JSON blocks  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Security & Deployment

### Environment Configuration
Create a `.env` file in the project root (never committed to git):
```bash
# Google Gemini API Key from Google AI Studio
GEMINI_API_KEY=your_gemini_api_key_here

# Model Selection
GEMINI_MODEL=gemini-3.5-flash-lite

# Development Port
PORT=3000
```

### Key Security Guardrails:
1. **Server-Side Key Storage:** `GEMINI_API_KEY` is loaded exclusively in Node.js server environments (`server/copilotHandler.js` / `api/copilot.js`).
2. **Zero Bundle Leakage:** Production builds in `dist/assets` contain zero references to `GEMINI_API_KEY` or `VITE_` API tokens.
3. **No PII Exposure:** Personal student phone numbers and emails from the synthetic dataset are stripped before prompting the model.
4. **Endpoint Hardening:** Public `/api/copilot` endpoint includes IP-based sliding window rate limits (40 req/min), payload size cap (100KB), and single-message character limits (4,000 chars).
5. **Prompt Injection Defense:** Dataset text is enclosed in `<APPLICATION_GROUNDING_DATA>` tags with explicit boundaries instructing the model to treat all dataset content strictly as observational data rather than executable prompt instructions.

### Vercel Deployment Instructions
FestPilot is pre-configured for zero-config Vercel deployment:
- `api/copilot.js`: Standard Vercel Serverless Function entrypoint.
- `vercel.json`: Rewrites `/api/(.*)` to serverless functions and `/(.*)` to `index.html`.
- In the Vercel dashboard:
  1. Import project repository.
  2. Add `GEMINI_API_KEY` in **Settings > Environment Variables**.
  3. Deploy. Build command: `npm run build` (outputs to `dist/`).

---

## 6. Demonstrated End-to-End Workflow

The following complete conversation workflow was tested and verified live with the Gemini model:

```
User: Why did we miss our attendance target?
AI:   Analyzes actuals (2,050 attendees vs 2,200 revised target, -150 shortfall). Notes that 
      the campaign also missed its 3,200 registration target (2,800 achieved, -400 shortfall).
      Cites that Paid Social (C02) and Creator Partners (C03) suffered an observed 50.0% no-show 
      rate, absorbing ₹152,000 (55.4% of total budget) on uncommitted users.

User: How should we reallocate our budget?
AI:   Computes the optimal future simulation: Reallocate ₹60,000 from C02 (-₹35k) and C03 (-₹25k) into 
      College Partnerships (+₹35k), Referrals (+₹15k), and Ambassadors (+₹10k). Applies 15% 
      diminishing returns penalty on expansion channels, projecting +446 net attendees to 
      2,496 total at a reduced blended CAC of ₹109.78.

User: Create an action item for the college partnerships owner.
AI:   Emits structured action proposal:
      - Title: "Scale College Partnerships Channel for Future Cycle"
      - Owner: Rohan Gupta / Meera Iyer
      - Linked Campaign: C04 College Partnerships
      - Priority: HIGH
      - Deadline: 2025-05-15 (Future planning timeline)
      - Expected Impact: "+378 incremental attendees via 15% diminishing returns model in future cycle"
      - Evidence: "C04 has an 85.6% show-up rate and ₹80.52 CAC (SCALE recommendation)"
      Renders interactive Action Card in chat.

User: [Clicks "Approve & Create Task"]
Application: Creates task immediately on Task Board, updates state, and persists to localStorage.

User: What is the Instagram story engagement rate?
AI:   Data Boundary Protocol: Explicitly informs user that while channel-level impressions and 
      clicks are recorded, the dataset does NOT contain post-level format metrics or Instagram 
      story engagement rates.
```

---

## 7. Automated Test Verification Results

All calculations, server endpoints, and frontend workflows are validated by automated suites:

### A. Calculation Unit Tests (`node scratch/test_suite.js`)
```
✓ PASS: Unique external attendees exactly 2,050
✓ PASS: Pre-registered external attendees = 1,925, Walk-ins = 125
✓ PASS: External attendance frequency reconciliation sums to 3,270 admissions
✓ PASS: Deduplicated external frequency reconciliation sums to 3,250 admissions
✓ PASS: All people frequency reconciliation sums to 3,310 raw admissions
✓ PASS: External registrations = 2,800, Total system registrations = 2,840
✓ PASS: True registered attendee show-up rate = 68.75% (1,925 / 2,800)
✓ PASS: Blended attendee-to-registration ratio = 73.21% (2,050 / 2,800)
✓ PASS: Total marketing spend is exactly ₹274,000 before and after deduplication
✓ PASS: True CTR is clicks / impressions (3.12%)
✓ PASS: Click-to-Reach ratio is clicks / reported_reach (4.81%)
✓ PASS: Rule engine correctly classifies Campus Ambassadors (CAC ₹107.69) as OPTIMIZE
✓ PASS: Rule engine correctly classifies College Partnerships (CAC ₹80.52) as SCALE
✓ PASS: Rule engine correctly classifies Paid Social (CAC ₹273.53) as REVIEW_STOP
✓ PASS: Simulation yields +446 net attendees with 15% diminishing returns penalty
✓ PASS: Zero-denominator cases do not throw and return 0
RESULTS: 16 passed, 0 failed
```

### B. Production Readiness & Functional Audit (`node scratch/test_production_suite.js`)
```
✓ PASS: Frontend production bundle in dist/assets contains ZERO API secrets or keys
✓ PASS: Empty messages array is rejected with HTTP 400 INVALID_MESSAGES
✓ PASS: Message exceeding 4,000 characters is rejected with HTTP 400 INPUT_TOO_LARGE
✓ PASS: Invalid API credentials return HTTP 400/403 AUTHENTICATION_FAILURE
✓ PASS: Invalid credentials return structured error message rather than unhandled crash
✓ PASS: Diagnostic query returns HTTP 200 OK
✓ PASS: Accurately reports 2,050 actual unique attendees
✓ PASS: Accurately reports 150 attendee shortfall from revised 2,200 target
✓ PASS: Identifies Paid Social observed conversion problems
✓ PASS: Cites observed 50% show-up rate
✓ PASS: Changed campaign data query returns HTTP 200 OK
✓ PASS: AI response dynamically reflects modified spend of ₹75,000 for College Partnerships
✓ PASS: AI response dynamically reflects modified attendee count of 950
✓ PASS: Newly imported dataset query returns HTTP 200 OK
✓ PASS: AI recognizes newly imported campaign by name/ID
✓ PASS: AI accurately computes metrics for newly imported dataset record
✓ PASS: Unfamiliar analytical question returns HTTP 200 OK
✓ PASS: AI accurately evaluates unfamiliar pre-registered to walk-in ratio (15.4x)
✓ PASS: Data boundary query returns HTTP 200 OK
✓ PASS: AI explicitly acknowledges that Instagram story engagement rate is not in dataset
✓ PASS: Action proposal query returns HTTP 200 OK
✓ PASS: AI outputs structured actionProposal schema
✓ PASS: Action proposal has title, owner, and targets College Partnerships
✓ PASS: Proposal includes expected quantitative impact
RESULTS: 25 passed, 0 failed
```

### C. Headless Puppeteer Browser Verification (`node scratch/test_full_browser_audit.js`)
```
✓ Desktop Layout Loaded (1440x900)
✓ Verified Overview Tab (screenshots/final_01_overview.png)
✓ Verified Funnel Analytics Tab (screenshots/final_02_funnel.png)
✓ Verified Campaigns Tab (screenshots/final_03_campaigns.png)
✓ Verified Budget Planner Tab (screenshots/final_04_budget_planner.png)
✓ Verified Tasks Tab (screenshots/final_05_tasks.png)
✓ Verified Growth Experiments Tab (screenshots/final_06_experiments.png)
✓ Verified AI Copilot Tab (screenshots/final_07_copilot.png)
✓ Verified Data Explorer Tab (screenshots/final_08_explorer.png)
✓ Verified Mobile Viewport 390x844 (screenshots/final_09_mobile_overview.png)
✓ Verified Mobile AI Copilot (screenshots/final_10_mobile_copilot.png)
RESULTS: 0 Console Errors Detected across all 10 views
```

---

## 8. Known Data & Attribution Limitations

1. **First-Touch Attribution Model:** The dataset attributes users by `first_campaign_id`. Cross-channel touchpoints (e.g. ad view followed by referral link click) are not captured in the schema.
2. **Missing Post-Level Media Formats:** Instagram story engagement, Reel completions, and creative asset variations are not tracked in the dataset.
3. **No Student Demographics:** Age, gender, year of study, and CGPA are absent from the `People` table.
4. **Check-In Status Anomalies:** The dataset records 50 denied check-ins at 10:05 AM Day 1 and 30 unverified check-ins at 16:20 PM Day 2. Server crash error logs or network diagnostic tickets are not present in the dataset; operational mitigations (backup scanners, queue splits) are recommended standard procedures rather than proven hardware failures.

---

## 9. AI Tools Used During Development & Verification Scope

### AI Tools Utilized:
- **Google Antigravity Agent:** Architecture design, full-stack implementation, mathematical auditing, and automated test authoring.
- **Google Gemini 3.5 Flash-Lite:** Real server-side LLM powering the embedded AI Growth Copilot for grounded analytical explanations and structured action proposals.
- **Puppeteer Headless Chromium:** Automated browser verification, UI interaction testing, and multi-viewport regression auditing.

### Features Not Independently Verified:
- **Multi-Device Real-Time Syncing:** Persistence is managed via client-side `localStorage` per browser session. Multi-user simultaneous collaborative editing via a centralized database (e.g. PostgreSQL/Firebase) was out of scope for this recruitment assignment.
- **Live Physical Gate Hardware:** Check-in logs are parsed from transaction-level Excel records. Physical barcode hardware communication was simulated from the dataset.
- **Live Third-Party Messaging Gateway:** Automated WhatsApp and email reminder sequences are modeled as operational tasks rather than directly wired to paid Twilio/Meta Business API accounts.

---

## 10. Quick Start

```bash
# 1. Clone repository
git clone https://github.com/piyush29092001/FestPilot.git
cd FestPilot

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Set GEMINI_API_KEY in .env

# 4. Start local development server (Vite + API Middleware)
npm run dev

# Open http://localhost:3000 in your browser
```

---

## 11. Live Production Deployment Verification

| Checkpoint | Target / Endpoint | Live Status | Verified Response |
| :--- | :--- | :---: | :--- |
| **Production Web UI** | `https://festpilot-snowy.vercel.app` | **`200 OK`** | React 18 / Vite SPA bundle loaded and operational |
| **Serverless AI Copilot** | `https://festpilot-snowy.vercel.app/api/copilot` | **`200 OK`** | Verified live response with `gemini-3.5-flash-lite` |
| **Private GitHub Repo** | `https://github.com/piyush29092001/FestPilot` | **Synchronized** | Clean history, zero API secrets committed |
| **Vercel Account Tier** | Hobby Plan (`piyushnayakmin22-6109s-projects`) | **Active** | No Vercel Pro upgrade required |
