const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const mongoose = require('mongoose');
const ToolRegistry = require('../src/services/tools/ToolRegistry');
const AIService = require('../src/services/ai/AIService');
const app = require('../src/app');

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('   JARVIS AI Assistant - Automated Verification Suite');
  console.log('======================================================\n');

  // Initialize DB (MongoDB or embedded fallback)
  await connectDB();

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  // 1. ToolRegistry Tests
  console.log('\n--- 1. Testing ToolRegistry Security & Execution ---');

  await test('getCurrentTime returns current timestamp and timezone', async () => {
    const res = await ToolRegistry.executeTool('getCurrentTime', {}, 'guest_user_default');
    assert.strictEqual(res.success, true);
    assert.ok(res.currentTime);
    assert.ok(res.timezone);
  });

  await test('openWebsite accepts valid HTTPS URL', async () => {
    const res = await ToolRegistry.executeTool('openWebsite', { url: 'https://github.com' }, 'guest_user_default');
    assert.strictEqual(res.success, true);
    assert.ok(res.message.includes('https://github.com'));
  });

  await test('openWebsite auto-prepends https to domain without protocol', async () => {
    const res = await ToolRegistry.executeTool('openWebsite', { url: 'example.org' }, 'guest_user_default');
    assert.strictEqual(res.success, true);
    assert.ok(res.message.includes('https://example.org'));
  });

  await test('openWebsite blocks dangerous non-HTTP/HTTPS protocols (e.g. javascript:)', async () => {
    const res = await ToolRegistry.executeTool('openWebsite', { url: 'javascript:alert(1)' }, 'guest_user_default');
    assert.strictEqual(res.success, false);
    assert.ok(res.message.includes('Blocked URL protocol') || res.message.includes('Invalid URL'));
  });

  await test('openApplication blocks unauthorized binaries', async () => {
    const res = await ToolRegistry.executeTool('openApplication', { appName: 'malicious_app.exe' }, 'guest_user_default');
    assert.strictEqual(res.success, false);
    assert.ok(res.message.includes('not in approved list'));
  });

  await test('openApplication approves allowlisted apps (e.g. calculator)', async () => {
    const res = await ToolRegistry.executeTool('openApplication', { appName: 'calc' }, 'guest_user_default');
    assert.strictEqual(res.success, true);
    assert.ok(res.message.includes('calc'));
  });

  await test('createTask creates and stores a task with flexible user ID', async () => {
    const res = await ToolRegistry.executeTool('createTask', {
      title: 'Review JARVIS code updates',
      priority: 'high',
      category: 'Development'
    }, 'guest_user_default');
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.data.title, 'Review JARVIS code updates');
    assert.strictEqual(res.data.priority, 'high');
  });

  // 2. AIService Intent & Parsing Tests
  console.log('\n--- 2. Testing AIService Intent Engine & Tool Parsing ---');

  await test('Deterministic intent handles "what is the time" instantly', async () => {
    const res = await AIService.checkDeterministicIntent('what is the time', 'guest_user_default');
    assert.ok(res);
    assert.strictEqual(res.providerUsed, 'system_automation');
    assert.ok(res.content.includes('current time'));
    assert.strictEqual(res.toolCalls[0].tool, 'getCurrentTime');
  });

  await test('Deterministic intent handles "create task <name>" instantly', async () => {
    const res = await AIService.checkDeterministicIntent('create task deploy update', 'guest_user_default');
    assert.ok(res);
    assert.strictEqual(res.providerUsed, 'system_automation');
    assert.ok(res.content.includes('deploy update'));
    assert.strictEqual(res.toolCalls[0].tool, 'createTask');
  });

  await test('AIService.parseToolCall handles markdown-wrapped JSON code blocks with nested args', () => {
    const sampleOutput = `Here is your reminder:\nTOOL_CALL: \`\`\`json\n{"tool": "createReminder", "args": {"title": "Team Standup", "datetime": "2026-11-21T09:00:00"}}\n\`\`\``;
    const result = AIService.parseToolCall(sampleOutput);
    assert.ok(result, 'Tool call should parse successfully');
    assert.strictEqual(result.toolData.tool, 'createReminder');
    assert.strictEqual(result.toolData.args.title, 'Team Standup');
    assert.strictEqual(result.toolData.args.datetime, '2026-11-21T09:00:00');
    const cleaned = sampleOutput.replace(result.rawBlock, '').trim();
    assert.strictEqual(cleaned, 'Here is your reminder:');
  });

  await test('AIService.parseToolCall handles plain JSON with nested objects', () => {
    const sampleOutput = `Done!\nTOOL_CALL: {"tool": "createTask", "args": {"title": "Review updates", "details": {"priority": "high"}}}`;
    const result = AIService.parseToolCall(sampleOutput);
    assert.ok(result, 'Nested JSON should parse successfully');
    assert.strictEqual(result.toolData.tool, 'createTask');
    assert.strictEqual(result.toolData.args.details.priority, 'high');
  });

  // 3. Express App & Endpoint Verification
  console.log('\n--- 3. Testing Express App Architecture ---');

  await test('Express app has health check endpoint', () => {
    const routes = app._router.stack
      .filter(r => r.route)
      .map(r => r.route.path);
    assert.ok(routes.includes('/api/health'));
  });

  console.log('\n======================================================');
  console.log(`   Suite Results: ${passed} Passed, ${failed} Failed`);
  console.log('======================================================\n');

  if (mongoose.connection && mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
