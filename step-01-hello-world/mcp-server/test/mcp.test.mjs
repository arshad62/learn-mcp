import { test } from 'node:test';
import assert from 'node:assert/strict';

// Override with MCP_URL=http://localhost:8787/mcp when testing `wrangler dev`.
const URL_ = process.env.MCP_URL || 'https://mcp-server.arshadasiddiqui.workers.dev/mcp';

const rpc = async (payload) => {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  // Streamable HTTP may return SSE (`event: message\ndata: {...}`). Handle both.
  const dataLine = text.split('\n').find(l => l.startsWith('data:'))?.slice(5).trim();
  const body = JSON.parse(dataLine ?? text);
  return { status: res.status, body };
};

test('tools/list returns greet and get_time', async () => {
  const { status, body } = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.equal(status, 200);
  assert.equal(body.error, undefined, JSON.stringify(body.error));
  const names = body.result.tools.map(t => t.name);
  assert.deepEqual(names.sort(), ['get_time', 'greet']);
  assert.deepEqual(body.result.tools.every(t => t.description), true);
});

test('greet returns a greeting for the name', async () => {
  const { status, body } = await rpc({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: { name: 'greet', arguments: { name: 'Alice' } },
  });
  assert.equal(status, 200);
  assert.equal(body.error, undefined, JSON.stringify(body.error));
  assert.match(body.result.content[0].text, /Hello, Alice!/);
});

test('get_time defaults to UTC', async () => {
  const { body } = await rpc({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'get_time', arguments: {} },
  });
  assert.match(body.result.content[0].text, /Current time: .*UTC/);
});

test('get_time honours an IANA timezone', async () => {
  const { body } = await rpc({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'get_time', arguments: { timezone: 'America/New_York' } },
  });
  assert.match(body.result.content[0].text, /Current time: /);
});

test('get_time rejects an invalid timezone', async () => {
  const { body } = await rpc({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'get_time', arguments: { timezone: 'Not/AZone' } },
  });
  assert.equal(body.result.isError, true);
  assert.match(body.result.content[0].text, /Invalid timezone/);
});