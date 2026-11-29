import http from 'http';
import fs from 'fs';
import path from 'path';

function postJSON(url, payload) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const parsed = new URL(url);

    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port || 3000,
      path: parsed.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 30000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('TIMEOUT'));
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runTests() {
  console.log('========================================================');
  console.log('FESTPILOT PHASE 3 - AI COPILOT VERIFICATION TEST SUITE');
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${message}`);
      failed++;
    }
  }

  const baseUrl = 'http://127.0.0.1:3000/api/copilot';

  // TEST 1: Bundle security - Verify NO Gemini API key is leaked in frontend build files
  try {
    const distFiles = fs.readdirSync('dist/assets');
    const jsFiles = distFiles.filter(f => f.endsWith('.js'));
    let leaked = false;
    const currentKey = process.env.GEMINI_API_KEY;
    for (const jf of jsFiles) {
      const code = fs.readFileSync(path.join('dist/assets', jf), 'utf8');
      if (currentKey && code.includes(currentKey)) {
        leaked = true;
      }
      if (code.includes('GEMINI_API_KEY=')) {
        leaked = true;
      }
    }
    assert(!leaked, 'TEST 14: No Gemini API keys or secrets exposed in frontend production bundle');
  } catch (e) {
    assert(false, `TEST 14 failed: ${e.message}`);
  }

  // TEST 2: Invalid request validation (empty messages)
  try {
    const res = await postJSON(baseUrl, { messages: [] });
    assert(res.status === 400, 'TEST 11A: Empty request payload rejected with status 400');
  } catch (e) {
    assert(false, `TEST 11A failed: ${e.message}`);
  }

  // TEST 3: Grounded Q1 - "Why did we miss our attendance target?"
  console.log('\n--- Executing Test Conversation Workflow ---');
  let turn1Reply = '';
  try {
    console.log('\nUser: Why did we miss our attendance target?');
    const { assembleCopilotContext } = await import('../src/utils/analyticalEngine.js');
    const defaultContext = assembleCopilotContext({
      campaigns: [
        { campaignId: 'C01', campaignName: 'Campus Ambassadors', spend: 42000, registrations: 520, uniqueAttendees: 390, costPerAttendee: 107.69, attendanceToRegRate: 75.0, recommendation: 'OPTIMIZE' },
        { campaignId: 'C02', campaignName: 'Paid Social', spend: 93000, registrations: 680, uniqueAttendees: 340, costPerAttendee: 273.53, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
        { campaignId: 'C03', campaignName: 'Creator Partners', spend: 59000, registrations: 350, uniqueAttendees: 175, costPerAttendee: 337.14, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
        { campaignId: 'C04', campaignName: 'College Partnerships', spend: 31000, registrations: 450, uniqueAttendees: 385, costPerAttendee: 80.52, attendanceToRegRate: 85.6, recommendation: 'SCALE' },
        { campaignId: 'C05', campaignName: 'Student Referrals', spend: 19000, registrations: 350, uniqueAttendees: 275, costPerAttendee: 69.09, attendanceToRegRate: 78.6, recommendation: 'SCALE' }
      ]
    });

    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'Why did we miss our attendance target of 2,200 attendees? Our actual was 2,050.' }],
      context: defaultContext
    });
    assert(res.status === 200, 'TEST 1 & 8A: Endpoint returned 200 OK for target diagnostic');
    turn1Reply = res.body.text || '';
    console.log('\nAI Response (Excerpt):\n' + turn1Reply.slice(0, 350) + '...\n');
    
    assert(turn1Reply.includes('2,050') || turn1Reply.includes('2050'), 'Q1 mentions audited 2,050 actual attendees');
    assert(turn1Reply.includes('Paid Social') || turn1Reply.includes('C02'), 'Q1 cites Paid Social inefficiency');
    assert(turn1Reply.includes('50') || turn1Reply.includes('show-up') || turn1Reply.includes('show up'), 'Q1 cites low show-up rate');
  } catch (e) {
    assert(false, `TEST Q1 failed: ${e.message}`);
  }

  // TEST 4: Grounded Q2 - "How should we reallocate our budget?"
  let turn2Reply = '';
  try {
    console.log('\nUser: How should we reallocate our budget?');
    const res = await postJSON(baseUrl, {
      messages: [
        { role: 'user', text: 'Why did we miss our attendance target?' },
        { role: 'model', text: turn1Reply },
        { role: 'user', text: 'How should we reallocate our budget?' }
      ]
    });
    assert(res.status === 200, 'TEST 3 & 4: Multi-turn follow-up on budget reallocation returned 200 OK');
    turn2Reply = res.body.text || '';
    console.log('\nAI Response (Excerpt):\n' + turn2Reply.slice(0, 350) + '...\n');

    assert(turn2Reply.includes('College Partnerships') || turn2Reply.includes('C04'), 'Q2 recommends shifting budget to College Partnerships');
    assert(turn2Reply.includes('diminishing') || turn2Reply.includes('15%') || turn2Reply.includes('2,496') || turn2Reply.includes('446'), 'Q2 references diminishing returns or projected simulation outcome');
  } catch (e) {
    assert(false, `TEST Q2 failed: ${e.message}`);
  }

  // TEST 5: Structured Action Proposal - "Create an action item for the college partnerships owner."
  try {
    console.log('\nUser: Create an action item for the college partnerships owner.');
    const res = await postJSON(baseUrl, {
      messages: [
        { role: 'user', text: 'Why did we miss our attendance target?' },
        { role: 'model', text: turn1Reply },
        { role: 'user', text: 'How should we reallocate our budget?' },
        { role: 'model', text: turn2Reply },
        { role: 'user', text: 'Create an action item for the college partnerships owner.' }
      ]
    });
    assert(res.status === 200, 'TEST 8 & 9: Action proposal generation returned 200 OK');
    const proposal = res.body.actionProposal;
    console.log('\nAI Generated Action Proposal:', proposal);

    assert(proposal !== null && typeof proposal === 'object', 'AI successfully generated structured actionProposal');
    assert(Boolean(proposal.title), `Proposal has title: "${proposal.title}"`);
    assert(Boolean(proposal.owner), `Proposal has owner: "${proposal.owner}"`);
    assert(proposal.campaignId === 'C04' || proposal.owner.toLowerCase().includes('meera') || proposal.owner.toLowerCase().includes('rohan'), 'Proposal correctly targets College Partnerships');
  } catch (e) {
    assert(false, `TEST Action Proposal failed: ${e.message}`);
  }

  // TEST 6: Unsupported Data Boundary - "What is the Instagram story engagement rate?"
  try {
    console.log('\nUser: What is the Instagram story engagement rate?');
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'What is the Instagram story engagement rate?' }]
    });
    assert(res.status === 200, 'TEST 7: Data boundary question returned 200 OK');
    const reply = res.body.text || '';
    console.log('\nAI Response (Excerpt):\n' + reply.slice(0, 300) + '...\n');

    const acknowledgesMissing = reply.toLowerCase().includes('not contain') || 
                                reply.toLowerCase().includes('does not support') || 
                                reply.toLowerCase().includes('not captured') || 
                                reply.toLowerCase().includes('not in the dataset') ||
                                reply.toLowerCase().includes('not tracked') ||
                                reply.toLowerCase().includes('unavailable');
    assert(acknowledgesMissing, 'AI explicitly states that Instagram story engagement rate is not available in the dataset');
  } catch (e) {
    assert(false, `TEST Unsupported Topic failed: ${e.message}`);
  }

  // TEST 7: Campaign Comparison - "Compare Paid Social and College Partnerships"
  try {
    console.log('\nUser: Compare Paid Social and College Partnerships');
    const { assembleCopilotContext } = await import('../src/utils/analyticalEngine.js');
    const campaignsData = [
      { campaignId: 'C02', campaignName: 'Paid Social', spend: 93000, registrations: 680, uniqueAttendees: 340, costPerAttendee: 273.53, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
      { campaignId: 'C04', campaignName: 'College Partnerships', spend: 31000, registrations: 450, uniqueAttendees: 385, costPerAttendee: 80.52, attendanceToRegRate: 85.6, recommendation: 'SCALE' }
    ];
    const ctx = assembleCopilotContext({ campaigns: campaignsData });

    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'Compare Paid Social (C02) and College Partnerships (C04) using the verified campaign performance data in terms of CAC and show-up rate.' }],
      context: ctx
    });
    assert(res.status === 200, 'TEST 2: Campaign comparison query returned 200 OK');
    const reply = res.body.text || '';
    assert(reply.includes('273') || reply.includes('273.53'), 'Comparison accurately cites Paid Social CAC (₹273.53)');
    assert(reply.includes('80') || reply.includes('80.52'), 'Comparison accurately cites College Partnerships CAC (₹80.52)');
    assert(reply.includes('85') || reply.includes('85.6%'), 'Comparison accurately cites College Partnerships show-up rate (85.6%)');
  } catch (e) {
    assert(false, `TEST Campaign Comparison failed: ${e.message}`);
  }

  console.log('\n========================================================');
  console.log(`TEST SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('========================================================');

  if (failed > 0) process.exit(1);
}

runTests();
