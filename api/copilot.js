import { handleCopilotRequest } from '../server/copilotHandler.js';

/**
 * Vercel Serverless Function entrypoint for /api/copilot
 */
export default async function handler(req, res) {
  return handleCopilotRequest(req, res);
}
