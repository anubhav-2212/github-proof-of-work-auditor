import http from 'node:http';
import { app } from '../src/index.js';

async function runApiServerTest() {
  console.log('🧪 Running automated verification for Express SSE API Server...\n');

  const testPort = 4001;
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(testPort, () => {
      console.log(`📡 Test server listening on http://localhost:${testPort}`);
      resolve();
    });
  });

  try {
    // 1. Healthcheck Test
    console.log('1️⃣ Testing GET /health endpoint...');
    const healthRes = await fetch(`http://localhost:${testPort}/health`);
    const healthJson = (await healthRes.json()) as { status: string; service: string };

    if (healthRes.status !== 200 || healthJson.status !== 'ok') {
      throw new Error(`Healthcheck failed with status ${healthRes.status}`);
    }
    console.log(`✅ Healthcheck PASSED: status = "${healthJson.status}", service = "${healthJson.service}"`);

    // 2. Validation Test (Invalid Payload)
    console.log('\n2️⃣ Testing POST /api/audit payload validation (empty body)...');
    const invalidRes = await fetch(`http://localhost:${testPort}/api/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    if (invalidRes.status !== 400) {
      throw new Error(`Expected status 400 for empty body, got ${invalidRes.status}`);
    }
    console.log('✅ Validation correctly rejected invalid payload with HTTP 400');

    // 3. SSE Stream Connection Test
    console.log('\n3️⃣ Testing POST /api/audit Server-Sent Events (SSE) connection & headers...');
    const sseRes = await fetch(`http://localhost:${testPort}/api/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jdText: 'Looking for a Senior Backend Engineer with Go, PostgreSQL, and Kubernetes experience.',
        username: 'anubhav-2212',
      }),
    });

    const contentType = sseRes.headers.get('content-type');
    if (!contentType?.includes('text/event-stream')) {
      throw new Error(`Expected Content-Type "text/event-stream", got "${contentType}"`);
    }
    console.log(`✅ SSE Headers Confirmed: Content-Type = "${contentType}"`);

    // Read the first event from the live stream
    const reader = sseRes.body?.getReader();
    if (!reader) throw new Error('Could not get response stream reader');

    const decoder = new TextDecoder();
    const { value } = await reader.read();
    const initialChunk = decoder.decode(value);

    console.log('📨 First SSE Event Packet Received:');
    console.log(initialChunk.trim());

    if (!initialChunk.includes('event: start')) {
      throw new Error('Expected initial event "start" from SSE stream');
    }
    console.log('✅ SSE Stream successfully established and initialized!');

    // Cancel reader to avoid running entire audit during test
    await reader.cancel();
    console.log('\n🎉 ALL EXPRESS SSE API SERVER CHECKS PASSED!');
  } finally {
    server.close();
  }
}

runApiServerTest().catch((err) => {
  console.error('\n❌ API Server Test failed with error:', err);
  process.exit(1);
});
