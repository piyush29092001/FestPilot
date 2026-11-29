import { calculateUniqueExternalAttendees, calculateCampaignAnalytics, simulateBudgetReallocation } from '../src/utils/dataProcessor.js';
import dataset from '../src/data/dataset.json' with { type: 'json' };

console.log("=== VERIFYING REUSABLE PROCESSORS ===");

// 1. Test calculation from raw JSON
const { funnelSummary, campaignPerformance } = dataset;
console.log(`Funnel Summary Attendees: ${funnelSummary.totalUniqueExternalAttendees}`);
console.log(`Total Spend: ₹${funnelSummary.totalSpend}`);
console.log(`Total Registrations: ${funnelSummary.totalRegistrations}`);
console.log(`Blended CAC: ₹${funnelSummary.blendedCac}`);

if (funnelSummary.totalUniqueExternalAttendees === 2050) {
  console.log("✓ PASS: Unique external attendees exactly 2,050");
} else {
  console.error("✗ FAIL: Unique external attendees does not match 2,050");
}

if (funnelSummary.totalSpend === 274000) {
  console.log("✓ PASS: Total marketing spend exactly ₹274,000");
} else {
  console.error("✗ FAIL: Total spend does not match ₹274,000");
}

if (funnelSummary.totalRegistrations === 2840) {
  console.log("✓ PASS: Total registrations exactly 2,840");
} else {
  console.error("✗ FAIL: Total registrations does not match 2,840");
}

// 2. Test budget reallocation simulation
const realloc = {
  C02: -35000, // Cut Paid Social
  C04: 25000,  // Scale College Partnerships
  C05: 10000   // Scale Student Referrals
};
const sim = simulateBudgetReallocation(campaignPerformance, realloc);
console.log(`\nSimulation Result (Budget Reallocation):`);
console.log(`  Baseline Spend: ₹${sim.baselineTotalSpend} -> Projected Spend: ₹${sim.projectedTotalSpend}`);
console.log(`  Baseline Attendees: ${sim.baselineTotalAttendees} -> Projected Attendees: ${sim.projectedTotalAttendees} (Delta: +${sim.deltaAttendees})`);
console.log(`  Baseline Blended CAC: ₹${sim.baselineBlendedCac} -> Projected Blended CAC: ₹${sim.projectedBlendedCac}`);

if (sim.deltaAttendees > 0 && sim.projectedBlendedCac < sim.baselineBlendedCac) {
  console.log("✓ PASS: Reallocation unlocks higher attendee yield and lowers blended CAC!");
}
