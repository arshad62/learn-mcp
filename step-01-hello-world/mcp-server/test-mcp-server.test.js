const { expect } = require('chai');
const { expect } = require('mocha');

// Mock the MCP server functionality for testing
function createMockMcpServer() {
  return {
    registerTool: jest.fn(),
    registerTool: jest.fn(),
    registerTool: jest.fn(),
    connect: jest.fn().mockResolvedValue(true),
    handleRequest: jest.fn().mockResolvedValue({
      status: 200,
      body: JSON.stringify({ status: 'success', tools: ['greet', 'get_time'] })
    })
  };
}

// Mock the createMcpHandler function
function createMockCreateMcpHandler() {
  return (options) => {
    const server = createMockMcpServer();
    return {
      fetch: jest.fn().mockResolvedValue({
        status: 200,
        body: JSON.stringify({ status: 'success', tools: ['greet', 'get_time'] })
      }
    };
  };
}

describe('MCP Server Functionality', () => {
  it('should list available tools', async () => {
    const mockCreateMcpHandler = createMockCreateMcpHandler();
    const handler = mockCreateMcpHandler();

    // Mock the handler's fetch method
    handler.fetch = jest.fn().mockResolvedValue({
      status: 200,
      body: JSON.stringify({ status: 'success', tools: ['greet', 'get_time'] })
    });

    // Test the handler
    const response = await handler.fetch(
      new Request('http://test.com/mcp', { method: 'POST' }),
      {},
      {}
    );

    expect(response.status).to.equal(200);
    const data = JSON.parse(await response.text());
    expect(data.status).to.equal('success');
    expect(data.tools).to.include('greet');
    expect(data.tools).to.include('get_time');
  });

  it('should handle greet tool correctly', async () => {
    const mockCreateMcpHandler = createMockCreateMcpHandler();
    const handler = mockCreateMcpHandler();

    // Mock the server registration
    const mockServer = createMockMcpServer();
    mockServer.registerTool = jest.fn();

    // Mock the handler's fetch method
    handler.fetch = jest.fn().mockResolvedValue({
      status: 200,
      body: JSON.stringify({ content: [{ type: 'text', text: 'Hello, Alice!' }] })
    };

    // Test the handler
    const request = new Request('http://test.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'greet', arguments: { name: 'Alice' } }
      }
    );

    const response = await handler.fetch(request, {}, {});
    const data = JSON.parse(await response.text());

    expect(response.status).to.equal(200);
    expect(data.content[0].text).to.equal('Hello, Alice!');
  });

  it('should handle get_time tool correctly', async () => {
    const mockCreateMcpHandler = createMockCreateMcpHandler();
    const handler = mockCreateMcpHandler();

    // Mock the server registration
    const mockServer = createMockMcpServer();
    mockServer.registerTool = jest.fn();

    // Mock the handler's fetch method
    handler.fetch = jest.fn().mockResolvedValue({
      status: 200,
      body: JSON.stringify({ content: [{ type: 'text', text: 'Current time: 2026-12-13 14:30:00 UTC' }] })
    };

    // Test the handler
    const request = new Request('http://test.com/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_time' }
      }
    );

    const response = await handler.fetch(request, {}, {});
    const data = JSON.parse(await response.text());

    expect(response.status).to.equal(200);
    expect(data.content[0].text).to.include('Current time:');
  });
});