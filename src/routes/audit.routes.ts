import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { runFullAudit } from '../graph/auditorGraph.js';

export const auditRouter = Router();

const AuditRequestBodySchema = z.object({
  jdText: z.string().min(20, 'Job description must be at least 20 characters long'),
  username: z.string().min(1, 'GitHub candidate username is required'),
});

/**
 * POST /api/audit
 * Initiates an end-to-end 5-node audit and streams real-time progress via Server-Sent Events (SSE).
 */
auditRouter.post('/audit', async (req: Request, res: Response) => {
  // Validate request body
  const parsedBody = AuditRequestBodySchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({
      error: 'Invalid request payload',
      details: parsedBody.error.format(),
    });
    return;
  }

  const { jdText, username } = parsedBody.data;

  // Set Server-Sent Events headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for Nginx/proxies
  res.flushHeaders?.();

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    sendEvent('start', {
      candidateUsername: username,
      timestamp: new Date().toISOString(),
      message: `Starting GitHub Proof-of-Work audit for @${username}...`,
    });

    // Execute full 5-node pipeline with live SSE streaming callbacks
    const report = await runFullAudit(jdText, username, {
      onProgress: (step, nodeName, description) => {
        sendEvent('progress', {
          step,
          nodeName,
          description,
          timestamp: new Date().toISOString(),
        });
      },
    });

    // Stream final completion event
    sendEvent('complete', {
      success: true,
      report,
    });

    res.end();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    sendEvent('error', {
      success: false,
      error: message,
    });
    res.end();
  }
});
