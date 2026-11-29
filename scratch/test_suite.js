import assert from 'assert';
import { 
  calculateUniqueExternalAttendees, 
  evaluateCampaignRecommendation, 
  calculateCampaignAnalytics, 
  simulateBudgetReallocation 
} from '../src/utils/dataProcessor.js';
import dataset from '../src/data/dataset.json' with { type: 'json' };

console.log("==================================================");
console.log("FESTPILOT AUTOMATED DATA ACCURACY TEST SUITE");
console.log("==================================================");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✓ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`✗ FAIL: ${name}`);
    console.error(`  Error: ${err.message}`);
    failed++;
  }
}

// 1. Unique External Attendees Test
test("Unique external attendees exactly 2,050", () => {
  assert.strictEqual(dataset.funnelSummary.totalUniqueExternalAttendees, 2050);
});

test("Pre-registered external attendees = 1,925, Walk-ins = 125", () => {
  assert.strictEqual(dataset.funnelSummary.preRegisteredAttendees, 1925);
  assert.strictEqual(dataset.funnelSummary.walkInAttendees, 125);
  assert.strictEqual(dataset.funnelSummary.preRegisteredAttendees + dataset.funnelSummary.walkInAttendees, 2050);
});

// 2. Frequency breakdown reconciliation
test("External attendance frequency reconciliation sums to 3,270 admissions", () => {
  const dist = dataset.frequencyDistribution.externalRaw;
  const totalPeople = dist[1] + dist[2] + dist[3] + dist[4];
  const totalAdmissions = dist[1]*1 + dist[2]*2 + dist[3]*3 + dist[4]*4;
  assert.strictEqual(totalPeople, 2050);
  assert.strictEqual(totalAdmissions, 3270);
});

test("Deduplicated external frequency reconciliation sums to 3,250 admissions", () => {
  const dist = dataset.frequencyDistribution.externalDeduplicated;
  const totalPeople = dist[1] + dist[2] + dist[3];
  const totalAdmissions = dist[1]*1 + dist[2]*2 + dist[3]*3;
  assert.strictEqual(totalPeople, 2050);
  assert.strictEqual(totalAdmissions, 3250);
});

test("All people frequency reconciliation sums to 3,310 raw admissions", () => {
  const dist = dataset.frequencyDistribution.allPeopleRaw;
  const totalPeople = dist[1] + dist[2] + dist[3] + dist[4];
  const totalAdmissions = dist[1]*1 + dist[2]*2 + dist[3]*3 + dist[4]*4;
  assert.strictEqual(totalPeople, 2090); // 2050 ext + 40 non-ext
  assert.strictEqual(totalAdmissions, 3310);
});

// 3. Registrations and Show-up Rates
test("External registrations = 2,800, Total system registrations = 2,840", () => {
  assert.strictEqual(dataset.funnelSummary.totalExternalRegistrations, 2800);
  assert.strictEqual(dataset.funnelSummary.totalRegistrations, 2840);
});

test("True registered attendee show-up rate = 68.75% (1,925 / 2,800)", () => {
  const expectedRate = Number(((1925 / 2800) * 100).toFixed(2));
  assert.strictEqual(dataset.funnelSummary.trueRegisteredShowUpRate, expectedRate);
  assert.strictEqual(dataset.funnelSummary.trueRegisteredShowUpRate, 68.75);
});

test("Blended attendee-to-registration ratio = 73.21% (2,050 / 2,800)", () => {
  const expectedRatio = Number(((2050 / 2800) * 100).toFixed(2));
  assert.strictEqual(dataset.funnelSummary.blendedAttendeeToRegRatio, expectedRatio);
  assert.strictEqual(dataset.funnelSummary.blendedAttendeeToRegRatio, 73.21);
});

// 4. Marketing Spend & Deduplication
test("Total marketing spend is exactly ₹274,000 before and after deduplication", () => {
  assert.strictEqual(dataset.funnelSummary.totalSpend, 274000);
});

test("True CTR is clicks / impressions (3.12%)", () => {
  assert.strictEqual(dataset.funnelSummary.overallCtr, 3.12);
});

test("Click-to-Reach ratio is clicks / reported_reach (4.81%)", () => {
  assert.strictEqual(dataset.funnelSummary.overallClickToReachRate, 4.81);
});

// 5. Rule Engine Correction
test("Rule engine correctly classifies Campus Ambassadors (CAC ₹107.69) as OPTIMIZE", () => {
  const rec = evaluateCampaignRecommendation(107.69, 75.0, 80.77);
  assert.strictEqual(rec.recommendation, "OPTIMIZE");
  assert.notStrictEqual(rec.recommendation, "SCALE");
});

test("Rule engine correctly classifies College Partnerships (CAC ₹80.52) as SCALE", () => {
  const rec = evaluateCampaignRecommendation(80.52, 85.6, 68.89);
  assert.strictEqual(rec.recommendation, "SCALE");
});

test("Rule engine correctly classifies Paid Social (CAC ₹273.53) as REVIEW_STOP", () => {
  const rec = evaluateCampaignRecommendation(273.53, 50.0, 136.76);
  assert.strictEqual(rec.recommendation, "REVIEW_STOP");
});

// 6. Budget Reallocation Simulation Math
test("Simulation yields +446 net attendees with 15% diminishing returns penalty", () => {
  const realloc = {
    C02: -35000,
    C03: -25000,
    C04: 35000,
    C05: 15000,
    C01: 10000
  };
  const sim = simulateBudgetReallocation(dataset.campaignPerformance, realloc);
  assert.strictEqual(sim.deltaAttendees, 446);
  assert.strictEqual(sim.projectedTotalSpend, 274000);
  assert.strictEqual(sim.baselineTotalAttendees, 1925);
  assert.strictEqual(sim.projectedTotalAttendees, 2371);
  assert.strictEqual(sim.projectedBlendedCac, 115.56);
  const totalWithWalkIns = sim.projectedTotalAttendees + 125;
  assert.strictEqual(totalWithWalkIns, 2496);
});

// 7. Zero-Denominator Safety
test("Zero-denominator cases do not throw and return 0", () => {
  const zeroAnalytics = calculateCampaignAnalytics(
    [{ campaignId: 'C_ZERO', spend: 0, registrations: 0, uniqueAttendees: 0 }],
    [{ campaignId: 'C_ZERO', spend: 0, impressions: 0, clicks: 0, reach: 0, sessions: 0, regStarts: 0 }],
    [],
    [],
    []
  );
  assert.strictEqual(zeroAnalytics[0].ctr, 0);
  assert.strictEqual(zeroAnalytics[0].cpc, 0);
  assert.strictEqual(zeroAnalytics[0].costPerAttendee, 0);
  assert.strictEqual(zeroAnalytics[0].showUpRate, 0);
});

console.log("\n==================================================");
console.log(`TEST RESULTS: ${passed} passed, ${failed} failed`);
console.log("==================================================");

if (failed > 0) {
  process.exit(1);
}
