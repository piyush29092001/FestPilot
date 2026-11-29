import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

async function runBrowserAudit() {
  console.log('================================================================');
  console.log('PUPPETEER FULL DESKTOP & MOBILE BROWSER VERIFICATION AUDIT');
  console.log('================================================================\n');

  if (!fs.existsSync('screenshots')) {
    fs.mkdirSync('screenshots');
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Track browser errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
      console.error('BROWSER ERROR:', msg.text());
    }
  });

  try {
    // --- PART 1: DESKTOP AUDIT (1440x900) ---
    console.log('--- PART 1: Desktop Layout & Navigation Audit (1440x900) ---');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle0', timeout: 30000 });
    console.log('Desktop root loaded.');

    // 1. Overview Tab
    await page.screenshot({ path: 'screenshots/final_01_overview.png' });
    console.log('✓ Captured: screenshots/final_01_overview.png');

    // 2. Funnel Analytics Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Funnel Analytics') || el.textContent.includes('Funnel'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_02_funnel.png' });
    console.log('✓ Captured: screenshots/final_02_funnel.png');

    // 3. Campaigns Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Campaigns'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_03_campaigns.png' });
    console.log('✓ Captured: screenshots/final_03_campaigns.png');

    // 4. Budget Planner Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Budget Planner') || el.textContent.includes('Simulator'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_04_budget_planner.png' });
    console.log('✓ Captured: screenshots/final_04_budget_planner.png');

    // 5. Tasks Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Tasks') || el.textContent.includes('Task Management'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_05_tasks.png' });
    console.log('✓ Captured: screenshots/final_05_tasks.png');

    // 6. Growth Experiments Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Experiments') || el.textContent.includes('Growth Experiments'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_06_experiments.png' });
    console.log('✓ Captured: screenshots/final_06_experiments.png');

    // 7. AI Copilot Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('AI Copilot'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_07_copilot.png' });
    console.log('✓ Captured: screenshots/final_07_copilot.png');

    // 8. Data Explorer Tab
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('Data Explorer') || el.textContent.includes('Explorer'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_08_explorer.png' });
    console.log('✓ Captured: screenshots/final_08_explorer.png');

    // --- PART 2: MOBILE AUDIT (390x844 - iPhone 14) ---
    console.log('\n--- PART 2: Mobile Responsive Layout Audit (390x844) ---');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_09_mobile_overview.png' });
    console.log('✓ Captured: screenshots/final_09_mobile_overview.png');

    // Navigate to Copilot on mobile
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const b = btns.find(el => el.textContent.includes('AI Copilot'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'screenshots/final_10_mobile_copilot.png' });
    console.log('✓ Captured: screenshots/final_10_mobile_copilot.png');

    console.log('\n================================================================');
    console.log(`BROWSER AUDIT COMPLETE. Console Errors Detected: ${errors.length}`);
    console.log('================================================================');

    if (errors.length > 0) {
      console.warn('Review console errors above.');
    }
  } catch (err) {
    console.error('Browser audit failed:', err);
    throw err;
  } finally {
    await browser.close();
  }
}

runBrowserAudit();
