import { z } from 'zod';
import { runFullAudit } from '@/lib/auditor/graph/auditorGraph';

export const maxDuration = 120;

const AuditRequestBodySchema = z.object({
  jdText: z.string().min(20, 'Job description must be at least 20 characters long'),
  username: z.string().min(1, 'GitHub candidate username is required'),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const parsedBody = AuditRequestBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      {
        error: 'Invalid request payload',
        details: parsedBody.error.format(),
      },
      { status: 400 }
    );
  }

  const { jdText, username } = parsedBody.data;
  const encoder = new TextEncoder();
  const abortController = new AbortController();

  const onClientAbort = () => abortController.abort();
  req.signal.addEventListener('abort', onClientAbort, { once: true });

  const stream = new ReadableStream({
    async start(controller) {
      let isClosed = false;

      const sendEvent = (event: string, data: unknown) => {
        if (isClosed || abortController.signal.aborted) return;
        const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(payload));
      };

      const closeStream = () => {
        if (!isClosed) {
          isClosed = true;
          req.signal.removeEventListener('abort', onClientAbort);
          try {
            controller.close();
          } catch {
            // Stream already closed
          }
        }
      };

      try {
        sendEvent('start', {
          candidateUsername: username,
          timestamp: new Date().toISOString(),
          message: `Starting CodeVouch audit for @${username}...`,
        });

        const report = await runFullAudit(jdText, username, {
          signal: abortController.signal,
          onProgress: (step, nodeName, description) => {
            sendEvent('progress', {
              step,
              nodeName,
              description,
              timestamp: new Date().toISOString(),
            });
          },
        });

        sendEvent('complete', {
          success: true,
          report,
        });
      } catch (error: unknown) {
        if (abortController.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        sendEvent('error', {
          success: false,
          error: message,
        });
      } finally {
        closeStream();
      }
    },
    cancel() {
      abortController.abort();
      req.signal.removeEventListener('abort', onClientAbort);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
