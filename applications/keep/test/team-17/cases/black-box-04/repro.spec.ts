// Team 17 / black-box-04 / REQ-2.6 + REQ-2.4 + REQ-2.8
// Reproduces: open a note's "More options" menu, archive that note, then open
// Archived. The actions menu must not survive the navigation into Archived.
import { randomBytes } from 'node:crypto';
import { test, expect, type Locator, type Page } from '@playwright/test';

const runId = randomBytes(4).toString('hex');

test('REQ-2.6: Archived view does not keep a note actions menu open', async ({ page }) => {
  const title = `MM [a17-03-${runId}]`;
  const action = (scope: Page | Locator, name: string) =>
    scope.getByRole('button', { name, exact: true });
  const note = page.getByRole('region', { name: title, exact: true });

  await page.goto('/');
  await expect(action(page, 'Take a note')).toBeVisible();

  // Create an ordinary active note through the UI.
  await action(page, 'Take a note').click();
  const editor = page.getByRole('dialog', { name: 'Note editor', exact: true });
  await expect(editor).toBeVisible();
  await editor.getByRole('textbox', { name: 'Title', exact: true }).fill(title);
  await editor.getByRole('textbox', { name: 'Content', exact: true }).fill('menu persists after archive');
  await action(editor, 'Close').click();
  await expect(editor).toBeHidden();
  await expect(note).toBeVisible();

  // Step 1: open the note's "More options" actions menu.
  await note.hover();
  await action(note, `More options ${title}`).click();
  const menu = note.getByRole('menu', { exact: true });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Delete Note', exact: true })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Change labels', exact: true })).toBeVisible();

  // Step 2: archive the note while the actions menu is still open.
  await action(note, `Archive ${title}`).click();
  await expect(note).toHaveCount(0);

  // Step 3: open Archived and locate the archived note.
  await action(page, 'Archived').click();
  const archivedNotes = page.getByRole('region', { name: 'Archived notes', exact: true });
  await expect(archivedNotes).toBeVisible();
  const archivedNote = archivedNotes.getByRole('region', { name: title, exact: true });
  await expect(archivedNote).toBeVisible();
  await expect(action(archivedNote, `Unarchive ${title}`)).toBeVisible();

  // The actions menu belongs to the note in Notes; it must not remain open
  // after the note has left Notes and the user navigated to Archived.
  await expect(archivedNote.getByRole('menu', { exact: true })).toHaveCount(0);
});
