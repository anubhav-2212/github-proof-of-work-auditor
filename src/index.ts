import express from 'express';
import cors from 'cors';
import { auditRouter } from './routes/audit.routes.js';
import { getConfig } from './config/env.js';

const config = getConfig();
const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Root info endpoint (helpful for Render root URL checks)
app.get('/', (_req, res) => {
  res.json({
    service: 'codevouch-api',
    status: 'ok',
    endpoints: {
      health: 'GET /health',
      auditStream: 'POST /api/audit',
    },
  });
});

// Healthcheck
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'codevouch-api',
    model: config.geminiModel,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Mount audit routes
app.use('/api', auditRouter);

// Start server
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`\n🚀 CodeVouch API running on http://localhost:${port}`);
    console.log(`📡 SSE Stream Endpoint: POST http://localhost:${port}/api/audit`);
    console.log(`🩺 Health Check:        GET  http://localhost:${port}/health\n`);
  });
}

export { app };
