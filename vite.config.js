import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleCopilotRequest } from './server/copilotHandler.js';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'festpilot-copilot-middleware',
      configureServer(server) {
        server.middlewares.use('/api/copilot', async (req, res, next) => {
          if (req.method === 'POST' || req.method === 'OPTIONS') {
            try {
              await handleCopilotRequest(req, res);
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Server internal error', message: err.message }));
            }
          } else {
            next();
          }
        });
      }
    }
  ],
  server: {
    port: 3000,
    open: false
  }
});
