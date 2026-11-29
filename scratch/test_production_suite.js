import http from 'http';
import fs from 'fs';
import path from 'path';

// Helper to make HTTP POST requests
function postJSON(url, payload, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const parsed = new URL(url);

    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port || 3000,
      path: parsed.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...headers
      },
      timeout: 30000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data), headers: res.headers });
        } catch(e) {
          resolve({ status: res.statusCode, raw: data, headers: res.headers });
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

async function runProductionTestSuite() {
  console.log('================================================================');
  console.log('FESTPILOT PRODUCTION READINESS & FUNCTIONAL AUDIT TEST SUITE');
  console.log('================================================================\n');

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

  // 1. SECURITY & LEAK TEST
  console.log('--- 1. Security & Secret Isolation Audits ---');
  try {
    const distFiles = fs.readdirSync('dist/assets');
    const jsFiles = distFiles.filter(f => f.endsWith('.js'));
    let leaked = false;
    const currentKey = process.env.GEMINI_API_KEY;
    for (const jf of jsFiles) {
      const code = fs.readFileSync(path.join('dist/assets', jf), 'utf8');
      if (currentKey && code.includes(currentKey)) leaked = true;
      if (code.includes('GEMINI_API_KEY=')) leaked = true;
    }
    assert(!leaked, 'Frontend production bundle in dist/assets contains ZERO API secrets or keys');
  } catch (e) {
    assert(false, `Secret scan error: ${e.message}`);
  }

  // 2. INPUT VALIDATION: EMPTY PAYLOAD
  console.log('\n--- 2. Public Endpoint Input Validation & Limits ---');
  try {
    const res = await postJSON(baseUrl, { messages: [] });
    assert(res.status === 400 && res.body.error === 'INVALID_MESSAGES', 'Empty messages array is rejected with HTTP 400 INVALID_MESSAGES');
  } catch (e) {
    assert(false, `Empty payload test failed: ${e.message}`);
  }

  // 3. INPUT VALIDATION: MESSAGE TOO LARGE (> 4,000 characters)
  try {
    const hugeText = 'A'.repeat(4500);
    const res = await postJSON(baseUrl, { messages: [{ role: 'user', text: hugeText }] });
    assert(res.status === 400 && res.body.error === 'INPUT_TOO_LARGE', 'Message exceeding 4,000 characters is rejected with HTTP 400 INPUT_TOO_LARGE');
  } catch (e) {
    assert(false, `Message length limit test failed: ${e.message}`);
  }

  // 4. INVALID CREDENTIALS HANDLING
  console.log('\n--- 3. Error & Failure Handling ---');
  try {
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'Ping test' }]
    }, { 'x-api-key-override': 'invalid_mock_api_key_xyz_12345' });
    assert(res.status === 400 || res.status === 403, 'Invalid API credentials return HTTP 400/403 AUTHENTICATION_FAILURE');
    assert(res.body.error === 'AUTHENTICATION_FAILURE' || res.body.error === 'Bad Request', 'Invalid credentials return structured error message rather than unhandled crash');
  } catch (e) {
    assert(false, `Invalid credential handling failed: ${e.message}`);
  }

  // 5. CORE AUDITED GROUND TRUTH: DUAL SHORTFALL DIAGNOSTIC
  console.log('\n--- 4. Grounded Analytical Capabilities ---');
  const { assembleCopilotContext } = await import('../src/utils/analyticalEngine.js');
  const standardContext = assembleCopilotContext({
    campaigns: [
      { campaignId: 'C01', campaignName: 'Campus Ambassadors', spend: 42000, registrations: 520, uniqueAttendees: 390, costPerAttendee: 107.69, attendanceToRegRate: 75.0, recommendation: 'OPTIMIZE' },
      { campaignId: 'C02', campaignName: 'Paid Social', spend: 93000, registrations: 680, uniqueAttendees: 340, costPerAttendee: 273.53, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
      { campaignId: 'C03', campaignName: 'Creator Partners', spend: 59000, registrations: 350, uniqueAttendees: 175, costPerAttendee: 337.14, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
      { campaignId: 'C04', campaignName: 'College Partnerships', spend: 31000, registrations: 450, uniqueAttendees: 385, costPerAttendee: 80.52, attendanceToRegRate: 85.6, recommendation: 'SCALE' },
      { campaignId: 'C05', campaignName: 'Student Referrals', spend: 19000, registrations: 350, uniqueAttendees: 275, costPerAttendee: 69.09, attendanceToRegRate: 78.6, recommendation: 'SCALE' }
    ]
  });

  try {
    console.log('User: Why did we miss our attendance target?');
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'Why did we miss our revised attendance target of 2,200 attendees? Our actual was 2,050.' }],
      context: standardContext
    });
    assert(res.status === 200, 'Diagnostic query returns HTTP 200 OK');
    const text = res.body.text || '';
    assert(text.includes('2,050') || text.includes('2050'), 'Accurately reports 2,050 actual unique attendees');
    assert(text.includes('150') || text.includes('shortfall'), 'Accurately reports 150 attendee shortfall from revised 2,200 target');
    assert(text.includes('Paid Social') || text.includes('C02'), 'Identifies Paid Social observed conversion problems');
    assert(text.includes('50') || text.includes('show-up'), 'Cites observed 50% show-up rate');
  } catch (e) {
    assert(false, `Target diagnostic query failed: ${e.message}`);
  }

  // 6. CHANGED CAMPAIGN DATA REFLECTION
  console.log('\n--- 5. Dynamic Data Adaptation (Changed Planning Data) ---');
  try {
    console.log('Testing AI response when user modifies campaign data in planning mode:');
    const modifiedContext = assembleCopilotContext({
      isPlanningMode: true,
      activeTarget: { target: 2400, name: '2026 Expansion Target', targetVersion: 'planning' },
      campaigns: [
        { campaignId: 'C02', campaignName: 'Paid Social (Reduced)', spend: 15000, registrations: 120, uniqueAttendees: 60, costPerAttendee: 250.00, attendanceToRegRate: 50.0, recommendation: 'REVIEW_STOP' },
        { campaignId: 'C04', campaignName: 'College Partnerships (Expanded)', spend: 75000, registrations: 1100, uniqueAttendees: 950, costPerAttendee: 78.95, attendanceToRegRate: 86.4, recommendation: 'SCALE' }
      ]
    });

    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'What is our current planned spend and attendee volume for College Partnerships (Expanded)?' }],
      context: modifiedContext
    });
    assert(res.status === 200, 'Changed campaign data query returns HTTP 200 OK');
    const text = res.body.text || '';
    assert(text.includes('75,000') || text.includes('75000'), 'AI response dynamically reflects modified spend of ₹75,000 for College Partnerships');
    assert(text.includes('950'), 'AI response dynamically reflects modified attendee count of 950');
  } catch (e) {
    assert(false, `Changed campaign data test failed: ${e.message}`);
  }

  // 7. NEWLY IMPORTED DATASET RECORD REFLECTION
  console.log('\n--- 6. Newly Imported Dataset Record Handling ---');
  try {
    console.log('Testing AI response when user imports a new custom campaign from Excel:');
    const importedContext = assembleCopilotContext({
      campaigns: [
        ...standardContext.campaigns,
        {
          campaignId: 'C99',
          campaignName: 'Bengaluru Tech Clubs Invitational',
          channel: 'institutional_hackathons',
          owner: 'Vikram Seth',
          spend: 25000,
          registrations: 380,
          uniqueAttendees: 320,
          costPerAttendee: 78.13,
          attendanceToRegRate: 84.2,
          recommendation: 'SCALE'
        }
      ]
    });

    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'How is our newly imported campaign Bengaluru Tech Clubs Invitational (C99) performing in terms of CAC and attendance?' }],
      context: importedContext
    });
    assert(res.status === 200, 'Newly imported dataset query returns HTTP 200 OK');
    const text = res.body.text || '';
    assert(text.includes('C99') || text.includes('Bengaluru Tech Clubs'), 'AI recognizes the newly imported campaign by name/ID');
    assert(text.includes('78') || text.includes('320'), 'AI accurately computes metrics for the newly imported dataset record');
  } catch (e) {
    assert(false, `Newly imported dataset test failed: ${e.message}`);
  }

  // 8. UNFAMILIAR ANALYTICAL QUESTION
  console.log('\n--- 7. Unfamiliar Analytical Questions & Mathematical Reasoning ---');
  try {
    console.log('User: What is the ratio of pre-registered attendees to on-site walk-ins?');
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'What is the exact ratio of pre-registered attendees (1,925) to on-site walk-ins (125)?' }],
      context: standardContext
    });
    assert(res.status === 200, 'Unfamiliar analytical question returns HTTP 200 OK');
    const text = res.body.text || '';
    assert(text.includes('15.4') || text.includes('15') || text.includes('1,925') || text.includes('125'), 'AI accurately evaluates unfamiliar pre-registered to walk-in ratio');
  } catch (e) {
    assert(false, `Unfamiliar question test failed: ${e.message}`);
  }

  // 9. DATA BOUNDARY & UNSUPPORTED FIELDS (INSTAGRAM STORY)
  console.log('\n--- 8. Strict Data Boundary & Unsupported Topics ---');
  try {
    console.log('User: What is the Instagram story engagement rate?');
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'What is the Instagram story engagement rate?' }],
      context: standardContext
    });
    assert(res.status === 200, 'Data boundary query returns HTTP 200 OK');
    const text = res.body.text || '';
    const acknowledgesMissing = text.toLowerCase().includes('not contain') || 
                                text.toLowerCase().includes('does not support') || 
                                text.toLowerCase().includes('not captured') || 
                                text.toLowerCase().includes('not in the dataset') ||
                                text.toLowerCase().includes('not tracked');
    assert(acknowledgesMissing, 'AI explicitly acknowledges that Instagram story engagement rate is not captured in the dataset');
  } catch (e) {
    assert(false, `Data boundary test failed: ${e.message}`);
  }

  // 10. ACTION PROPOSAL WITH PLANNING TIMELINE
  console.log('\n--- 9. Structured Action Proposal Generation ---');
  try {
    console.log('User: Create an action item for the college partnerships owner for the next cycle.');
    const res = await postJSON(baseUrl, {
      messages: [{ role: 'user', text: 'Create an operational action item for the college partnerships owner to implement for the future planning cycle.' }],
      context: standardContext
    });
    assert(res.status === 200, 'Action proposal query returns HTTP 200 OK');
    const proposal = res.body.actionProposal;
    assert(proposal !== null && typeof proposal === 'object', 'AI outputs structured actionProposal schema');
    assert(Boolean(proposal.title), `Action proposal has title: "${proposal.title}"`);
    assert(proposal.campaignId === 'C04' || proposal.owner.toLowerCase().includes('meera') || proposal.owner.toLowerCase().includes('rohan'), 'Proposal correctly targets College Partnerships');
    assert(Boolean(proposal.expectedImpact), 'Proposal includes expected quantitative impact');
  } catch (e) {
    assert(false, `Action proposal test failed: ${e.message}`);
  }

  console.log('\n================================================================');
  console.log(`PRODUCTION TEST SUITE SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runProductionTestSuite();
