# FestPilot: Application Architecture & Implementation Plan

**Project:** FestPilot – AI Growth Command Center  
**Role:** Associate Product Manager – Growth (RISA Labs Recruitment Assignment)  
**Track:** Challenge A – Attendee Growth (Bengaluru, India)  
**Technology Stack:** React 18, Vite 5, Tailwind CSS, Recharts, Lucide React, SheetJS (`xlsx`), LocalStorage / Session Persistence, Google Gemini API (Phase 2)  
**Document Version:** 1.0 (Phase 1 Baseline)  
**Date:** November 30, 2026  

---

## 1. System Architecture Overview

FestPilot is designed as a high-performance **Growth Command Center** that bridges data analytics, strategic decision-making, and execution management. The architecture is engineered around the principle of **Ground-Truth Data Integrity**: all dashboard visualizations, predictive scenario simulations, and AI copilot diagnoses are computed dynamically from actual transaction records rather than mock placeholders.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                      FestPilot React Application Layer                    │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                    Top Navigation & Context Bar                     │  │
│  │  [Festival Selector] [Target Version Toggle] [Data Source Pill]     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                       Primary Tab Navigation                        │  │
│  │  [Overview] [Funnel] [Campaigns] [Simulator] [Tasks] [AI Copilot]   │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                           │
│  ┌───────────────────────┐ ┌───────────────────────┐ ┌──────────────────┐ │
│  │ Module 1: Overview    │ │ Module 2: Funnel      │ │ Module 3: Camp.  │ │
│  │ • 4 Core KPI Cards    │ │ • 6-Stage Waterfall   │ │ • Sortable Table │ │
│  │ • Targets vs Actuals  │ │ • Drop-off Rates      │ │ • Scale/Stop Tag │ │
│  │ • Daily Reg Velocity  │ │ • Conversion Rates    │ │ • Unit Economics │ │
│  └───────────────────────┘ └───────────────────────┘ └──────────────────┘ │
│  ┌───────────────────────┐ ┌───────────────────────┐ ┌──────────────────┐ │
│  │ Module 4: Simulator   │ │ Module 5: Campaign    │ │ Module 6: Tasks  │ │
│  │ • Budget Reallocator  │ │   Management Modal    │ │ • Kanban / List  │ │
│  │ • Marginal CAC Curve  │ │ • Create & Edit Form  │ │ • Status & Owner │ │
│  │ • Delta Attendee Math │ │ • Live Recalculation  │ │ • Action Bridge  │ │
│  └───────────────────────┘ └───────────────────────┘ └──────────────────┘ │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ Module 7: Embedded AI Growth Copilot (Data Grounded)                │  │
│  │ • Direct Access to Live Dataset State & Calculation Engine          │  │
│  │ • Pre-built Quick Prompts ("Diagnose drop-off", "Suggest shifts")  │  │
│  │ • Action Confirmation Bridge ("Create task for Meera Iyer")         │  │
│  │ • Uncertainty & Missing Data Handling Protocol                      │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ Module 8: SheetJS Excel Import / Export Engine                      │  │
│  │ • Live drag-and-drop .xlsx parser for new attendee batches          │  │
│  │ • Automated Schema & Primary Key Integrity Auditor                  │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Underlying Calculation & State Engine                  │
│                                                                           │
│  [dataProcessor.js]           [excelParser.js]           [localStorage]    │
│  • Deduplication Engine       • SheetJS reader           • Persistent      │
│  • Funnel Math & CAC          • Integrity validator        campaign edits  │
│  • Budget Yield Simulator     • Type coercion            • Created tasks   │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Hierarchy & Directory Structure

```
c:\FestPilot\
├── reference/                           # Original raw datasets (unmodified)
│   ├── Attendee Dataset.xlsx            # Primary historical Excel file
│   ├── Sponsor Dataset (1).xlsx         # Reference file
│   └── IIT BHU - RISA Labs ...pdf       # Official APM prompt
├── src/
│   ├── assets/                          # Static branding & icons
│   ├── components/                      # Modular UI components
│   │   ├── common/                      # Reusable atoms & primitives
│   │   │   ├── StatCard.jsx             # KPI metric display with trend badge
│   │   │   ├── Badge.jsx                # Scale, Optimize, Stop badges
│   │   │   ├── Modal.jsx                # Accessible overlay modal
│   │   │   └── TabNavigation.jsx        # Module switcher
│   │   ├── dashboard/                   # Module 1: Growth Overview
│   │   │   ├── OverviewHeader.jsx       # Event countdown & target tracker
│   │   │   ├── TargetProgressGauge.jsx  # Launch vs Revised plan attainment
│   │   │   ├── DailyVelocityChart.jsx   # Registrations & spend timeline
│   │   │   └── TrafficHeatmap.jsx       # Hourly check-in congestion
│   │   ├── funnel/                      # Module 2: Acquisition Funnel
│   │   │   ├── FunnelWaterfall.jsx      # Recharts visual funnel bar/waterfall
│   │   │   ├── StageConversionTable.jsx # Granular step drop-offs & ratios
│   │   │   └── DropoffDiagnosis.jsx     # Root cause annotations
│   │   ├── campaigns/                   # Module 3: Campaign Performance
│   │   │   ├── CampaignTable.jsx        # Sortable, filterable metrics table
│   │   │   ├── UnitEconomicsScatter.jsx # CAC vs Volume quadrant chart
│   │   │   └── CampaignFormModal.jsx    # Add/Edit campaign drawer
│   │   ├── simulator/                   # Module 4: Budget Simulator
│   │   │   ├── BudgetSliderGroup.jsx    # Interactive reallocation sliders
│   │   │   ├── MarginalYieldCurve.jsx   # Diminishing returns curve
│   │   │   └── ProjectedOutcomeCard.jsx # Delta attendees & new blended CAC
│   │   ├── tasks/                       # Module 6: Execution & Tasks
│   │   │   ├── TaskKanbanBoard.jsx      # Filter by owner, priority, status
│   │   │   ├── TaskItemCard.jsx         # Task card with campaign badge
│   │   │   └── CreateTaskModal.jsx      # Fast action capture
│   │   ├── copilot/                     # Module 7: AI Growth Copilot
│   │   │   ├── CopilotDrawer.jsx        # Floating / embedded chat interface
│   │   │   ├── ChatMessageList.jsx      # Markdown message rendering
│   │   │   ├── ActionCard.jsx           # Interactive "Approve Task" card
│   │   │   └── QuickPromptChips.jsx     # Pre-engineered diagnostic questions
│   │   └── excel/                       # Module 8: Excel Parser & Upload
│   │       ├── FileDropzone.jsx         # SheetJS drag-and-drop zone
│   │       └── AuditReportModal.jsx     # Upload validation summary
│   ├── data/                            # Processed baseline datasets
│   │   ├── dataset.json                 # Pre-audited baseline dataset
│   │   └── initialTasks.json            # Seed operational growth tasks
│   ├── utils/                           # Core calculation & business logic
│   │   ├── dataProcessor.js             # Funnel formulas, CAC, deduplication
│   │   ├── excelParser.js               # SheetJS loader & validation
│   │   ├── storage.js                   # LocalStorage persistence manager
│   │   └── geminiClient.js              # Secure AI prompt constructor
│   ├── App.jsx                          # Main container & state hub
│   ├── main.jsx                         # React 18 DOM root
│   └── index.css                        # Tailwind directives & typography
├── DATA_ANALYSIS.md                     # Phase 1 Data Audit & Metrics
├── IMPLEMENTATION_PLAN.md               # Application Architecture Plan
├── package.json                         # Dependencies & scripts
├── tailwind.config.js                   # Design tokens & color palette
└── vite.config.js                       # Build tool configuration
```

---

## 3. Detailed Specification for Remaining Modules

### Module 1: Growth Overview Dashboard
- **Purpose:** Provide an instant executive pulse check on festival attendee numbers, budget pacing, and conversion efficiency.
- **Key Components:**
  1. **Top KPI Strip:**
     - *Unique External Attendees:* 2,050 (Attainment: 93.2% of 2,200 Revised Target).
     - *Total External Registrations:* 2,800 (Attainment: 87.5% of 3,200 Revised Target).
     - *Marketing Spend:* ₹274,000 (Pacing: 91.3% of ₹300,000 Revised Budget).
     - *Blended CAC:* ₹133.66 per unique attendee (Target: sub-₹136).
  2. **Targets vs Actuals Attainment Bar:** Interactive switch between *Launch Plan* (1,800 attendees, ₹240k budget) and *Revised Plan* (2,200 attendees, ₹300k budget).
  3. **Daily Registration & Spend Velocity (Recharts Area/Line Chart):** Dual-axis timeline plotting daily registrations against marketing burn from January to April.
  4. **Festival Hourly Influx (Bar Chart):** Day 1 vs Day 2 hourly check-in distribution highlighting the 6:00 PM peak bottleneck.

### Module 2: Acquisition & Attendance Funnel
- **Purpose:** Diagnose where prospective attendees drop off between brand exposure and physical festival check-in.
- **Key Components:**
  1. **Interactive Waterfall / Stepped Funnel:**
     - Reported Reach (668,711) $\rightarrow$ Clicks (32,188) $\rightarrow$ Sessions (24,736) $\rightarrow$ Reg Starts (5,574) $\rightarrow$ Registrations (2,800) $\rightarrow$ Attendees (2,050).
  2. **Stage Drop-Off Breakdown:**
     - *Click-to-Session Loss:* 23.1% bounce rate.
     - *Session-to-Start Loss:* 77.5% top-funnel drop-off.
     - *Start-to-Completion Loss:* 49.8% form friction drop-off.
     - *Registration-to-Attendance Loss:* 26.8% no-show rate.
  3. **Channel-Level Funnel Comparisons:** Filter the funnel view by specific campaign to demonstrate why Paid Social suffered a 50% no-show rate while College Partnerships converted at 85.6%.

### Module 3: Campaign Performance Analytics
- **Purpose:** Evaluate campaign unit economics and provide clear **SCALE**, **OPTIMIZE**, and **STOP** recommendations.
- **Key Components:**
  1. **Sortable & Filterable Table:** Columns for Campaign, Channel, Owner, Spend, Reach, Clicks, CTR, CPC, Regs, Cost/Reg, Attendees, CAC, Show-Up Rate, and Action Badge.
  2. **Action Badges with Grounded Rule Engine:**
     - `SCALE` (Emerald): CAC < ₹100 AND Show-Up Rate $\ge$ 75% (*College Partnerships, Student Referrals, Campus Ambassadors*).
     - `OPTIMIZE` (Blue): CAC $\le$ ₹120 AND Show-Up Rate $\ge$ 70% (*Organic Search, Community Groups, On-Site Walk-ins*).
     - `STOP / REVIEW` (Rose): CAC > ₹150 OR Show-Up Rate < 60% (*Paid Social, Creator Partners*).
  3. **Cost vs Volume Quadrant Chart:** Recharts ScatterPlot displaying CAC on the Y-axis and Unique Attendees on the X-axis, with reference threshold lines at ₹100 and ₹150 CAC.

### Module 4: Budget Management & Scenario Simulator
- **Purpose:** Empower growth managers to model "what-if" scenarios before reallocating marketing capital.
- **Key Components:**
  1. **Reallocation Sliders:** Sliders for each of the 7 campaigns allowing real-time adjustment of spend (e.g. reduce Paid Social by -₹35,000, increase College Partnerships by +₹35,000).
  2. **Live Marginal Yield Math:**
     $$\Delta \text{Attendees} = \frac{\Delta \text{Budget}}{\text{Historical CAC} \times (1 + \text{Diminishing Factor})}$$
  3. **Dynamic Projection Scorecard:** Instant display of Projected Spend, Projected Attendees, Projected Blended CAC, and Net Attendees Gained.
  4. **"Apply Reallocation" Button:** Persists simulated budget adjustments to active application state with one click.

### Module 5: Campaign Creation & Editing
- **Purpose:** Full CRUD operations for campaign tracking with persistent storage.
- **Key Components:**
  1. **Edit Campaign Modal:** Adjust planned budget, target audience, owner, or objective.
  2. **Create New Campaign Modal:** Add a new experimental campaign (e.g. "Bengaluru Tech Park Roadshows").
  3. **Instant Recalculation:** Trigger `calculateCampaignAnalytics()` to update overall festival totals immediately upon save.
  4. **Persistence:** Saved into browser `localStorage`, ensuring user modifications survive page refresh.

### Module 6: Task Management with Execution Linkage
- **Purpose:** Translate analytical growth insights into accountable team actions.
- **Key Components:**
  1. **Task Board (Kanban / Filterable List):** Columns for *Pending*, *In Progress*, and *Completed*.
  2. **Task Metadata:** Title, Description, Campaign Linkage, Owner (Meera Iyer, Arjun Verma, Nisha Rao, Dev Malhotra), Deadline, Priority (*High, Medium, Low*), and Estimated Impact.
  3. **Filter by Owner & Campaign:** Team members can filter view to their personal action items.
  4. **Execution Bridge:** Direct link to create tasks from campaign recommendations or AI Copilot suggestions.

### Module 7: Embedded AI Growth Copilot
- **Purpose:** Deliver a conversational growth analyst that answers questions using current application state, diagnoses anomalies, and proposes trackable tasks.
- **Key Design Principles:**
  1. **Grounding in Actual Data:** System prompt injects the full current metrics JSON (funnel, campaign CACs, targets, tasks). No generic hallucinated marketing generalities.
  2. **Mathematical Rigor:** Strictly references calculated values (e.g., "Creator Partners has a CAC of ₹337.14 with a 50% show-up rate").
  3. **Honest Handling of Uncertainty:** When asked about unrecorded data (e.g., "What was the Instagram story engagement rate?" or "Which individual college sent the most students?"), explicitly states that the dataset does not contain this granular breakdown.
  4. **Insight-to-Action Bridge:** The copilot can output an interactive `<ActionCard>` proposing a task with title, owner, and deadline. The user can click **"Add to Task Board"** to commit it directly into Module 6!
  5. **Quick Prompt Chips:**
     - *"Diagnose why we missed the revised attendee target"*
     - *"Compare College Partnerships vs Paid Social ROI"*
     - *"What are the biggest operational bottlenecks at the gates?"*
     - *"Recommend budget reallocations to reach 2,400 attendees"*

### Module 8: SheetJS Excel Importer & Exporter
- **Purpose:** Provide live ingestion of external Excel files or export of current state.
- **Key Components:**
  1. **Drag-and-Drop Ingestion:** Users can drop any `.xlsx` file formatted according to the assignment schema.
  2. **Automated Audit Telemetry:** Displays sheet validation, row counts, duplicate key detection, and unique attendee re-computation.
  3. **Export Reporting:** Export current campaign metrics and task lists to formatted Excel sheets.

---

## 4. State Management & Persistence Design

FestPilot uses a lightweight, highly responsive **Context + Custom Hook** architecture with zero heavy external state management boilerplate:

```
[LocalStorage Engine]
       ↕
[GrowthDataContext] ─── Provides:
       ├── event (Festival metadata)
       ├── targets (Launch vs Revised baselines)
       ├── activeTargetVersion ("revised" | "launch")
       ├── campaigns (Active campaign list with overrides)
       ├── tasks (Active task list with CRUD methods)
       ├── reallocations (Current simulator delta map)
       ├── updateCampaign(id, changes)
       ├── addCampaign(newCampaign)
       ├── addTask(newTask)
       ├── updateTaskStatus(id, newStatus)
       ├── applyBudgetReallocation(deltaMap)
       └── resetToOriginalData()
```

---

## 5. Delivery Milestones & Verification Status

| Phase | Scope & Deliverables | Verification Milestone | Status |
| :---: | :--- | :--- | :---: |
| **Phase 1** | • Complete assignment PDF analysis<br>• Full row-by-row dataset audit across all 11 sheets<br>• Mathematical deduplication derivation (2,050 attendees)<br>• Reusable calculation engine & clean JSON extraction<br>• Comprehensive `DATA_ANALYSIS.md` & `IMPLEMENTATION_PLAN.md` | `✓ Built in 7.48s`<br>`✓ Verified 2,050 attendees`<br>`✓ Verified ₹274,000 spend` | **COMPLETED** |
| **Phase 2** | • Professional SaaS Design System (Linear/Stripe aesthetic)<br>• Module 1: Overview Dashboard (8 KPI cards, Velocity chart, Gate Telemetry)<br>• Module 2: Funnel Analytics (6-Stage Waterfall, Drop-offs, Bottlenecks)<br>• Module 3: Campaigns Management (Sort, Filter, Scale/Stop Rules, Modals)<br>• Module 4: Budget Planner Simulator (15% Diminishing Returns Model)<br>• Module 5: Task Management (Kanban Board + Table View, Owner Filters)<br>• Module 6: Growth Experiments (Configurable Statistical Thresholds)<br>• Module 7: Data Explorer (Sanitized Tables, Attribution Rules, SheetJS Upload) | `✓ 16/16 Unit Tests Passed`<br>`✓ Puppeteer 8/8 Tabs Verified`<br>`✓ Zero console errors` | **COMPLETED** |
| **Phase 3** | • Secure Server-Side Gemini API Integration (`/api/copilot` endpoint)<br>• Vercel Serverless Function & Vite dev server middleware<br>• Live Data Grounding Engine (`analyticalEngine.js`)<br>• Structured Action Proposals with interactive `ActionCard`<br>• One-click Task Approval bridge to persistent Task Manager<br>• Zero API keys exposed to frontend bundles (`.env` server-side only)<br>• Explicit data boundary recognition (Instagram stories, demographics) | `✓ 20/20 Test Suite Passed`<br>`✓ End-to-end Puppeteer UI Passed`<br>`✓ Task Created & Persisted` | **COMPLETED** |

---

## 6. Verification & Quality Gates

1. **Calculation Consistency:** Blended CAC equals `Total Spend / Unique External Attendees` ($₹274,000 / 2,050 = ₹133.66$). True registered show-up rate equals $1,925 / 2,800 = 68.75%$.
2. **Deduplication Safety:** Repeat check-in events (3,310 raw / 3,290 deduplicated admissions) are strictly reconciled across 2,050 unique external individuals.
3. **Execution Linkage:** Approving an AI Action Proposal inside Copilot instantly writes to `tasks` state and persists to `localStorage` (`festpilot_v2_state`), immediately appearing on the Kanban board.
4. **Data Privacy & API Security:** `GEMINI_API_KEY` is loaded strictly server-side in Node.js. Production bundles in `dist/assets` contain zero API secrets. No student PII is exposed to third parties.
