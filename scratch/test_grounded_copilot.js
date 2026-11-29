import https from 'https';
import fs from 'fs';

// Load GEMINI_API_KEY from .env
if (!process.env.GEMINI_API_KEY && fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('GEMINI_API_KEY=')) {
      process.env.GEMINI_API_KEY = trimmed.split('=')[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

const key = process.env.GEMINI_API_KEY;

const systemPrompt = `You are FestPilot AI Growth Copilot, an expert Associate Product Manager (Growth) grounded in verified festival data for CampusFest 2025 in Bengaluru.
STRICT FACTUAL GROUNDING RULES:
1. Ground every claim strictly in the provided application context.
2. Never invent unrecorded metrics (e.g., ticket abandonment, weather, external marketing CTR).
3. If data is not in the dataset (e.g., Instagram story engagement, student demographics, device breakdowns), explicitly state that the dataset does not contain that information.
4. Core Historical Ground Truth:
   - Unique External Attendees: 2,050 (1,925 pre-registered + 125 on-site walk-ins).
   - Target: 2,200 (Shortfall: 150 attendees, or 6.8%).
   - External Registrations: 2,800.
   - True Registered Show-Up Rate: 68.75% (1,925 / 2,800). Walk-ins (125) arrived directly at gates with no pre-registration (show-up rate is N/A).
   - Total Marketing Spend: ₹274,000. Blended CAC: ₹133.66.
   - Paid Social (C02): Spend ₹93,000 (33.9% of budget), Regs 680, Attendees 340, Show-up 50.0%, CAC ₹273.53 (REVIEW_STOP).
   - Creator Partners (C03): Spend ₹59,000 (21.5% of budget), Regs 350, Attendees 175, Show-up 50.0%, CAC ₹337.14 (REVIEW_STOP).
   - College Partnerships (C04): Spend ₹31,000, Regs 450, Attendees 385, Show-up 85.6%, CAC ₹80.52 (SCALE).
   - Student Referrals (C05): Spend ₹19,000, Regs 350, Attendees 275, Show-up 78.6%, CAC ₹69.09 (SCALE).
   - Campus Ambassadors (C01): Spend ₹42,000, Regs 520, Attendees 390, Show-up 75.0%, CAC ₹107.69 (OPTIMIZE).
   - Organic Search (C06): Spend ₹14,000, Regs 250, Attendees 195, Show-up 78.0%, CAC ₹71.79 (SCALE).
   - Community Groups (C07): Spend ₹16,000, Regs 200, Attendees 165, Show-up 82.5%, CAC ₹96.97 (SCALE).`;

const postData = JSON.stringify({
  systemInstruction: { parts: [{ text: systemPrompt }] },
  contents: [{ role: 'user', parts: [{ text: 'Why did we miss our attendance target of 2,200 attendees? Our actual was 2,050.' }] }],
  generationConfig: { temperature: 0.1, maxOutputTokens: 1000 }
});

const req = https.request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + key, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('STATUS:', res.statusCode);
      console.log('Grounded Reply:\n', json.candidates[0].content.parts[0].text);
    } catch (e) {
      console.error(e.message, data);
    }
  });
});
req.write(postData);
req.end();
