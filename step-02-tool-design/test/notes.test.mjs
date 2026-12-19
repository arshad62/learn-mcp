import { test, describe, assert } from 'node:test';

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

let createdId;

describe('notes toolset', () => {
  test('tools/list returns list_notes, get_note, create_note, delete_note', async () => {
    const { status, body } = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    assert.equal(status, 200);
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    const names = body.result.tools.map(t => t.name).sort();
    assert.deepEqual(names, ['create_note', 'delete_note', 'get_note', 'list_notes']);
    assert.deepEqual(body.result.tools.every(t => t.description), true);
  });

  test('list_notes on a fresh account returns no notes', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    assert.equal(body.result.structuredContent.notes.length, 0);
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
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    assert.match(body.result.content[0].text, /Note created/);
    assert.match(body.result.structuredContent.id, /^[0-9a-f-]{36}$/);
    createdId = body.result.structuredContent.id;
  });

  test('get_note reads the created note back', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_note', arguments: { id: createdId } },
    });
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    assert.equal(body.result.structuredContent.id, createdId);
    assert.match(body.result.structuredContent.title, /Karachi Foods/);
    assert.match(body.result.structuredContent.body, /price list/);
  });

  test('list_notes now returns the created note', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    const ids = body.result.structuredContent.notes.map(n => n.id);
    assert.include(ids, createdId);
  });

  test('get_note on a missing ID returns a recoverable error', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'get_note', arguments: { id: 'does-not-exist' } },
    });
    assert.equal(body.result.isError, true);
    assert.match(body.result.content[0].text, /No note has the ID/);
  });

  test('delete_note removes the created note', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'delete_note', arguments: { id: createdId } },
    });
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    assert.equal(body.result.structuredContent.deleted, true);
    assert.match(body.result.content[0].text, /Note deleted/);
  });

  test('list_notes after delete no longer returns the note', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: { name: 'list_notes', arguments: {} },
    });
    assert.equal(body.error, undefined, JSON.stringify(body.error));
    const ids = body.result.structuredContent.notes.map(n => n.id);
    assert.notInclude(ids, createdId);
  });

  test('delete_note on a missing ID returns a recoverable error', async () => {
    const { body } = await rpc({
      jsonrpc: '2.0',
      id: 9,
      method: 'tools/call',
      params: { name: 'delete_note', arguments: { id: 'does-not-exist' } },
    });
    assert.equal(body.result.isError, true);
    assert.match(body.result.content[0].text, /No note has the ID/);
  });
});
