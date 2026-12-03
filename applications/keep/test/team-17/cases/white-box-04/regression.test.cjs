// REQ-2.2 / REQ-2.3: reopening a note must preserve its multiline content.
// Run from repository root; requires the existing whitebox-demo Playwright install.
// No baseline tests are imported or executed. All note data is created through UI.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const root = path.resolve(__dirname, '../../../../../..');
const { chromium } = require(path.join(root, 'tools/whitebox-demo/node_modules/playwright'));

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('B: open and close without editing preserves the leading blank line', { timeout: 60000 }, async t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'keep-team17-b-'));
  const evidence = process.env.KEEP_EVIDENCE_DIR ? path.resolve(process.env.KEEP_EVIDENCE_DIR) : path.join(temp, 'evidence');
  fs.mkdirSync(evidence, { recursive: true });
  const port = await freePort();
  const url = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, [path.join(root, 'applications/keep/backend/server.cjs')], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), LINGCORE_STATE_FILE: path.join(temp, 'state.json') },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverOutput = '';
  server.stdout.on('data', d => { serverOutput += d; });
  server.stderr.on('data', d => { serverOutput += d; });
  let browser;
  t.after(async () => {
    try { if (browser) await browser.close(); }
    finally {
      if (server.exitCode === null) {
        await new Promise(resolve => { server.once('exit', resolve); server.kill(); });
      }
      fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  });
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error(`Server exited: ${serverOutput}`);
    try { if ((await fetch(url + '/healthz')).ok) { ready = true; break; } } catch {}
    await delay(50);
  }
  assert.ok(ready, `Server not ready: ${serverOutput}`);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(5000);
  await page.goto(url);
  const button = (scope, name) => scope.getByRole('button', { name, exact: true });
  const editor = () => page.getByRole('dialog', { name: 'Note editor', exact: true });
  const note = title => page.getByRole('region', { name: title, exact: true });
  async function create(title, content, initialScreenshot) {
    await button(page, 'Take a note').click();
    await editor().getByRole('textbox', { name: 'Title', exact: true }).fill(title);
    await editor().getByRole('textbox', { name: 'Content', exact: true }).fill(content);
    const entered = await editor().getByRole('textbox', { name: 'Content', exact: true }).inputValue();
    if (initialScreenshot) await page.screenshot({ path: path.join(evidence, initialScreenshot) });
    await button(editor(), 'Close').click();
    return entered;
  }
  // Read-only check of this test instance's persisted state, never used to seed data.
  function persistedContent(title) {
    const envelope = JSON.parse(fs.readFileSync(path.join(temp, 'state.json'), 'utf8'));
    const stored = envelope['keep-notes-v1'];
    const prefix = '\u001eLingCoreJSON1:';
    assert.ok(typeof stored === 'string' && stored.startsWith(prefix));
    const state = JSON.parse(stored.slice(prefix.length));
    return state.notes.find(n => n.title === title).content;
  }
  const controlTitle = 'Project ideas [b17-control]';
  const controlContent = 'First line\nSecond line';
  await create(controlTitle, controlContent);
  await button(note(controlTitle), `Open ${controlTitle}`).click();
  const controlReopened = await editor().getByRole('textbox', { name: 'Content', exact: true }).inputValue();
  await button(editor(), 'Close').click();
  assert.equal(controlReopened, controlContent, 'ordinary multiline control must pass');

  const title = 'Persistent note [b17-04]';
  const original = '\nFirst line\nSecond line';
  const entered = await create(title, original, '00-initial-editor-with-blank-line.png');
  assert.equal(entered, original, 'the initial UI input contains the leading LF');
  const savedBeforeReopen = await note(title).locator('.note-content').textContent();
  const persistedBeforeReopen = persistedContent(title);
  assert.equal(savedBeforeReopen, original, 'UI-created note initially retains leading newline');
  assert.equal(persistedBeforeReopen, original, 'first save persists the exact original input');
  await page.screenshot({ path: path.join(evidence, '01-saved-before-reopen.png') });
  await button(note(title), `Open ${title}`).click();
  const reopened = await editor().getByRole('textbox', { name: 'Content', exact: true }).inputValue();
  await page.screenshot({ path: path.join(evidence, '02-reopened-editor-actual.png') });
  // Do not edit any field. Close reads the textarea and silently persists the loss.
  await button(editor(), 'Close').click();
  await page.reload();
  const persistedAfterClose = await note(title).locator('.note-content').textContent();
  const storedAfterClose = persistedContent(title);
  await page.screenshot({ path: path.join(evidence, '03-after-close-and-reload.png') });
  const actual = { controlReopened, entered, savedBeforeReopen, persistedBeforeReopen, reopened, persistedAfterClose, storedAfterClose };
  const expected = { controlReopened: controlContent, entered: original, savedBeforeReopen: original, persistedBeforeReopen: original, reopened: original, persistedAfterClose: original, storedAfterClose: original };
  const environment = { node: process.version, playwright: require(path.join(root, 'tools/whitebox-demo/node_modules/playwright/package.json')).version, chromium: browser.version(), viewport: { width: 1280, height: 720 } };
  fs.writeFileSync(path.join(evidence, 'observations.json'), JSON.stringify({ title, original, environment, actual, expected }, null, 2) + '\n');
  console.log('environment:', JSON.stringify(environment));
  console.log('actual:', JSON.stringify(actual));
  console.log('expected:', JSON.stringify(expected));
  assert.deepEqual(actual, expected);
});
