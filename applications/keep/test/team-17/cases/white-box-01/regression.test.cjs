// Team 17 / white-box-01 / REQ-4.1 + REQ-2.1
// Run from repository root:
// node --test applications/keep/test/team-17/cases/white-box-01/regression.test.cjs
// No third-party packages, server, browser or persistent-data writes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sourcePath = path.resolve(__dirname, '../../../../frontend/app.js');
const source = fs.readFileSync(sourcePath, 'utf8');

// Execute the functions read from the implementation, not a copied/repaired version.
// Explicit function boundaries deliberately fail fast if the source is reorganized.
function extractBetween(start, end) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, `Cannot locate source boundaries: ${start} / ${end}`);
  return source.slice(a, b);
}
const context = vm.createContext({
  // Presentation-only dependencies of renderNoteCard; cases have no labels/menus.
  ICONS: { pin: '', palette: '', archive: '', more: '' },
  ui: { openMenuNoteId: null, openColorNoteId: null },
  getLabel: () => null,
});
vm.runInContext([
  extractBetween('function esc(str)', 'function getLabel(id)'),
  extractBetween('function highlightContent(text, q)', 'function renderNoteCard('),
  extractBetween('function renderNoteCard(', 'function renderColorPalette('),
].join('\n'), context, { filename: sourcePath, timeout: 1000 });

// Inputs contain no HTML entities. Removing tags recovers literal visible text
// for these specific ASCII test fixtures; this is not a general HTML parser.
const visibleText = html => html.replace(/<[^>]*>/g, '');
const fragment = html => {
  const match = html.match(/<mark\b[^>]*>([\s\S]*?)<\/mark>/);
  assert.ok(match, 'Expected a matching highlight fragment');
  return visibleText(match[1]);
};
function record(label, actual, expected) {
  console.log(`${label}: actual=${JSON.stringify(actual)}; expected=${JSON.stringify(expected)}`);
}

test('A1: title search st preserves the original fragment St', () => {
  const original = 'Study schedule [a17-01]';
  const html = context.highlightContent(original, 'st');
  record('title display', visibleText(html), original);
  record('title fragment', fragment(html), 'St');
  assert.strictEqual(fragment(html), 'St');
  assert.strictEqual(visibleText(html), original);
});

test('A2: content search RE preserves the original fragment Re', () => {
  const original = 'Reminder content';
  const html = context.highlightContent(original, 'RE');
  record('content display', visibleText(html), original);
  record('content fragment', fragment(html), 'Re');
  assert.strictEqual(fragment(html), 'Re');
  assert.strictEqual(visibleText(html), original);
});

test('A3: searched note accessible name equals its visible title', () => {
  const title = 'Study schedule [a17-01]';
  const html = context.renderNoteCard({
    id: 'a17-01', title, content: 'Math on Monday', labelIds: [], pinned: false,
  }, 'st');
  const article = html.match(/<article\b[^>]*aria-label="([^"]*)"/);
  const button = html.match(/<button\b[^>]*class="note-title-btn"[^>]*>([\s\S]*?)<\/button>/);
  assert.ok(article && button, 'Expected note region and visible title button');
  const name = article[1];
  const visible = visibleText(button[1]);
  record('note accessible name', name, title);
  record('note visible title', visible, name);
  assert.strictEqual(visible, name);
});

// Same lowercase-title / uppercase-query combination as the user-supplied screenshots.
// The deterministic suffix isolates future UI reproductions; it contains no "st".
test('A4: screenshot scenario search ST preserves lowercase title fragment st', () => {
  const original = 'study schedule [a17-03]';
  const html = context.highlightContent(original, 'ST');
  record('screenshot-scenario title display', visibleText(html), original);
  record('screenshot-scenario fragment', fragment(html), 'st');
  assert.strictEqual(fragment(html), 'st');
  assert.strictEqual(visibleText(html), original);
});

test('control: empty query preserves the original text', () => {
  const original = 'Study schedule [a17-01]';
  assert.strictEqual(visibleText(context.highlightContent(original, '')), original);
});

test('control: same-case query preserves the original text', () => {
  const original = 'Study schedule [a17-01]';
  const html = context.highlightContent(original, 'St');
  assert.strictEqual(fragment(html), 'St');
  assert.strictEqual(visibleText(html), original);
});
