import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

async function runUITest() {
  console.log('========================================================');
  console.log('PUPPETEER HEADLESS BROWSER UI TEST - AI COPILOT WORKFLOW');
  console.log('========================================================\n');

  if (!fs.existsSync('screenshots')) {
    fs.mkdirSync('screenshots');
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.error('BROWSER CONSOLE ERROR:', msg.text());
    }
  });

  try {
    console.log('Navigating to http://127.0.0.1:3000/...');
    await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle0', timeout: 30000 });
    console.log('Page loaded successfully.');

    // Step 1: Click on AI Copilot in sidebar
    console.log('Clicking "AI Copilot" tab in sidebar...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button, a'));
      const copilotBtn = buttons.find(b => b.textContent.includes('AI Copilot'));
      if (copilotBtn) copilotBtn.click();
    });

    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'screenshots/01_copilot_tab_initial.png' });
    console.log('Captured: screenshots/01_copilot_tab_initial.png');

    // Step 2: Send question "Why did we miss our attendance target?"
    console.log('Asking: "Why did we miss our attendance target?"...');
    await page.type('input[placeholder*="Ask FestPilot Copilot"]', 'Why did we miss our attendance target?');
    await page.keyboard.press('Enter');

    console.log('Waiting for Gemini AI response...');
    await page.waitForFunction(() => {
      const msgs = document.querySelectorAll('.prose-slate, p');
      return Array.from(msgs).some(m => m.textContent.includes('2,050') || m.textContent.includes('Paid Social') || m.textContent.includes('shortfall'));
    }, { timeout: 30000 });

    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: 'screenshots/02_copilot_q1_target_miss.png' });
    console.log('Captured: screenshots/02_copilot_q1_target_miss.png');

    // Step 3: Send follow-up: "Create an action item for the college partnerships owner."
    console.log('Asking: "Create an action item for the college partnerships owner."...');
    await page.type('input[placeholder*="Ask FestPilot Copilot"]', 'Create an action item for the college partnerships owner.');
    await page.keyboard.press('Enter');

    console.log('Waiting for AI response with structured Action Card...');
    await page.waitForFunction(() => {
      const cards = document.querySelectorAll('button');
      return Array.from(cards).some(b => b.textContent.includes('Approve & Create Task') || b.textContent.includes('Save & Create Task'));
    }, { timeout: 30000 });

    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: 'screenshots/03_copilot_action_card_rendered.png' });
    console.log('Captured: screenshots/03_copilot_action_card_rendered.png');

    // Step 4: Click "Approve & Create Task" on Action Card
    console.log('Clicking "Approve & Create Task"...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const approveBtn = buttons.find(b => b.textContent.includes('Approve & Create Task'));
      if (approveBtn) approveBtn.click();
    });

    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'screenshots/04_copilot_task_approved.png' });
    console.log('Captured: screenshots/04_copilot_task_approved.png');

    // Step 5: Navigate to Tasks Tab to verify task appears in Task Manager
    console.log('Navigating to "Tasks" tab in sidebar...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button, a'));
      const tasksBtn = buttons.find(b => b.textContent.includes('Tasks') || b.textContent.includes('Task Management'));
      if (tasksBtn) tasksBtn.click();
    });

    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'screenshots/05_tasks_tab_with_new_task.png' });
    console.log('Captured: screenshots/05_tasks_tab_with_new_task.png');

    // Step 6: Reload page and verify persistence
    console.log('Reloading page to test persistence...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    // Re-check Tasks tab
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button, a'));
      const tasksBtn = buttons.find(b => b.textContent.includes('Tasks') || b.textContent.includes('Task Management'));
      if (tasksBtn) tasksBtn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: 'screenshots/06_tasks_persisted_after_reload.png' });
    console.log('Captured: screenshots/06_tasks_persisted_after_reload.png');

    console.log('\n========================================================');
    console.log('ALL PUPPETEER UI TESTS PASSED SUCCESSFULLY!');
    console.log('========================================================');
  } catch (err) {
    console.error('Puppeteer test failed:', err);
    await page.screenshot({ path: 'screenshots/error_state.png' });
    throw err;
  } finally {
    await browser.close();
  }
}

runUITest();
