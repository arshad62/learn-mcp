import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

// Override with MCP_URL=http://localhost:8787/mcp when testing `cf dev`.
const URL_ = process.env.MCP_URL || 'https://learn-mcp-step-02.arshadasiddiqui.workers.dev/mcp';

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

// Helper: delete all notes in the account (with timeout so it doesn't hang tests)
async function deleteAllNotes() {
  try {
    // Use a short timeout so network issues don't block the suite
    const listPromise = rpc({
      jsonrpc: '2.0',
      id: 0,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    const list = await Promise.race([
      listPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000)),
    ]);
    if (list.body?.result?.structuredContent?.notes) {
      for (const note of list.body.result.structuredContent.notes) {
        await rpc({
          jsonrpc: '2.0',
          id: 0,
          method: 'tools/call',
          params: { name: 'delete_note', arguments: { id: note.id } },
        });
      }
    }
  } catch {
    // If cleanup fails (e.g., no network), just continue — tests will still run
    console.warn('Cleanup skipped (timeout or network error)');
  }
}

// Helper: call list_notes with retry for eventual consistency
async function listNotesWithRetry(maxRetries = 15, delayMs = 1000) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 0,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    if (body.result?.structuredContent?.notes?.length) {
      return body.result.structuredContent.notes;
    }
    if (attempt < maxRetries - 1) {
      console.log(`  list_notes retry ${attempt + 1}/${maxRetries} (waiting ${delayMs * (attempt + 1)}ms)...`);
      await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
    }
  }
  // Final attempt without delay
  const { body } = await rpc({
    jsonrpc: '2.0',
    id: 0,
    method: 'tools/call',
    params: { name: 'list_notes', arguments: {} },
  });
  return body.result?.structuredContent?.notes ?? [];
}

let createdId;

describe('notes toolset', () => {
  // Clean up before all tests to start with a fresh account
  before(async () => {
    await deleteAllNotes();
  });

  test('tools/list returns list_notes, get_note, create_note, delete_note', async () => {
    const { status, body } = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    assert.strictEqual(status, 200);
    assert.strictEqual(body.error, undefined, JSON.stringify(body.error));
    const names = body.result.tools.map(t => t.name).sort();
    assert.deepStrictEqual(names, ['create_note', 'delete_note', 'get_note', 'list_notes']);
    assert.ok(body.result.tools.every(t => t.description));
  });

  test('list_notes on a fresh account returns no notes', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    assert.strictEqual(body.error, undefined, JSON.stringify(body.error));
    assert.strictEqual(body.result.structuredContent.notes.length, 0);
  });

  test('create_note stores a note and returns its ID', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'create_note',
        arguments: {
          title: 'Karachi Foods price list',
          body: 'Called Ali at Karachi Foods, wants a price list on Friday.',
        },
      },
    });
    assert.strictEqual(body.error, undefined, JSON.stringify(body.error));
    assert.ok(/Note created/.test(body.result.content[0].text));
    assert.ok(/^[0-9a-f-]{36}$/.test(body.result.structuredContent.id));
    createdId = body.result.structuredContent.id;
  });

  test('get_note reads the created note back', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_note', arguments: { id: createdId } },
    });
    assert.strictEqual(body.error, undefined, JSON.stringify(body.error));
    assert.strictEqual(body.result.structuredContent.id, createdId);
    assert.ok(/Karachi Foods/.test(body.result.structuredContent.title));
    assert.ok(/price list/.test(body.result.structuredContent.body));
  });

  test('list_notes now returns the created note', async () => {
    // Workers KV list is eventually consistent; retry with backoff
    const notes = await listNotesWithRetry(15, 1000);
    const ids = notes.map(n => n.id);
    assert.ok(ids.includes(createdId), `Expected created note ${createdId} in list, got: ${ids.join(', ')}`);
  });

  test('get_note on a missing ID returns a recoverable error', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'get_note', arguments: { id: 'does-not-exist' } },
    });
    assert.strictEqual(body.result.isError, true);
    assert.ok(/No note has the ID/.test(body.result.content[0].text));
  });

  test('delete_note removes the created note', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'delete_note', arguments: { id: createdId } },
    });
    assert.strictEqual(body.error, undefined, JSON.stringify(body.error));
    assert.strictEqual(body.result.structuredContent.deleted, true);
    assert.ok(/Note deleted/.test(body.result.content[0].text));
  });

  test('list_notes after delete no longer returns the note', async () => {
    // Also retry after delete for eventual consistency
    const notes = await listNotesWithRetry(15, 1000);
    const ids = notes.map(n => n.id);
    assert.ok(!ids.includes(createdId), `Deleted note ${createdId} still in list: ${ids.join(', ')}`);
  });

  test('delete_note on a missing ID returns a recoverable error', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: { name: 'delete_note', arguments: { id: 'does-not-exist' } },
    });
    assert.strictEqual(body.result.isError, true);
    assert.ok(/No note has the ID/.test(body.result.content[0].text));
  });
});