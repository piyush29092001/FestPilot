import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const SCREENSHOTS_DIR = 'c:/FestPilot/screenshots';
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function run() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    console.error('PAGE UNCAUGHT ERROR:', err.message, err.stack);
  });

  console.log('Navigating to http://127.0.0.1:3000/...');
  await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle0' });

  // 1. Overview Tab
  console.log('Testing Overview Tab...');
  await page.waitForSelector('aside');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_overview.png'), fullPage: false });
  console.log('Saved 01_overview.png');

  // Helper to click sidebar nav
  const clickNav = async (label) => {
    const buttons = await page.$$('aside nav button');
    for (const b of buttons) {
      const text = await page.evaluate(el => el.textContent, b);
      if (text.includes(label)) {
        await b.click();
        await new Promise(r => setTimeout(r, 600));
        return true;
      }
    }
    return false;
  };

  // 2. Funnel Tab
  console.log('Testing Funnel Analytics Tab...');
  await clickNav('Funnel');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02_funnel.png'), fullPage: false });
  console.log('Saved 02_funnel.png');

  // 3. Campaigns Tab
  console.log('Testing Campaigns Tab...');
  await clickNav('Campaigns');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03_campaigns.png'), fullPage: false });
  console.log('Saved 03_campaigns.png');

  // 4. Budget Planner Tab
  console.log('Testing Budget Planner Tab...');
  await clickNav('Budget');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_budget_baseline.png'), fullPage: false });
  console.log('Saved 04_budget_baseline.png');

  // Click quick preset
  const presetBtns = await page.$$('button');
  for (const pb of presetBtns) {
    const text = await page.evaluate(el => el.textContent, pb);
    if (text.includes('Load Recommended Shift')) {
      await pb.click();
      await new Promise(r => setTimeout(r, 600));
      break;
    }
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_budget_simulated.png'), fullPage: false });
  console.log('Saved 04_budget_simulated.png');

  // 5. Tasks Tab
  console.log('Testing Tasks Tab...');
  await clickNav('Tasks');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05_tasks.png'), fullPage: false });
  console.log('Saved 05_tasks.png');

  // 6. Growth Experiments Tab
  console.log('Testing Growth Experiments Tab...');
  await clickNav('Growth Experiments');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06_experiments.png'), fullPage: false });
  console.log('Saved 06_experiments.png');

  // 7. AI Copilot Tab
  console.log('Testing AI Copilot Tab...');
  await clickNav('AI Copilot');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07_copilot_initial.png'), fullPage: false });
  console.log('Saved 07_copilot_initial.png');

  // Click suggested chip
  const chips = await page.$$('button');
  for (const c of chips) {
    const text = await page.evaluate(el => el.textContent, c);
    if (text.includes('Diagnose why we missed')) {
      await c.click();
      await new Promise(r => setTimeout(r, 1200));
      break;
    }
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07_copilot_answered.png'), fullPage: false });
  console.log('Saved 07_copilot_answered.png');

  // 8. Data Explorer Tab
  console.log('Testing Data Explorer Tab...');
  await clickNav('Data Explorer');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08_data_explorer.png'), fullPage: false });
  console.log('Saved 08_data_explorer.png');

  console.log('\n=== TEST AUDIT SUMMARY ===');
  console.log('Screenshots captured: 9');
  console.log(`Browser console severe errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    consoleErrors.forEach(err => console.error('  Console Error:', err));
  } else {
    console.log('✓ Zero console runtime errors detected!');
  }

  await browser.close();
  console.log('Test suite finished cleanly.');
}

run().catch(err => {
  console.error('Puppeteer test failed:', err);
  process.exit(1);
});
