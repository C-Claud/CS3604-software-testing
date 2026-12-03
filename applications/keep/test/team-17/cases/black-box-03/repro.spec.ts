// Team 17 / black-box-03 / REQ-2.6 + REQ-2.7
// Reproduces: open a note's background-color palette, archive that note, then
// open Archived. The palette must not survive the navigation into Archived.
import { randomBytes } from 'node:crypto';
import { test, expect, type Locator, type Page } from '@playwright/test';

const runId = randomBytes(4).toString('hex');

test('REQ-2.6: Archived view does not keep the note color palette open', async ({ page }) => {
  const title = `AA [a17-02-${runId}]`;
  const action = (scope: Page | Locator, name: string) =>
    scope.getByRole('button', { name, exact: true });
  const note = page.getByRole('region', { name: title, exact: true });
  const palette = page.getByRole('group', { name: 'Background color', exact: true });

  await page.goto('/');
  await expect(action(page, 'Take a note')).toBeVisible();

  // Create an ordinary active note through the UI.
  await action(page, 'Take a note').click();
  const editor = page.getByRole('dialog', { name: 'Note editor', exact: true });
  await expect(editor).toBeVisible();
  await editor.getByRole('textbox', { name: 'Title', exact: true }).fill(title);
  await editor.getByRole('textbox', { name: 'Content', exact: true }).fill('palette persists after archive');
  await action(editor, 'Close').click();
  await expect(editor).toBeHidden();
  await expect(note).toBeVisible();

  // Step 1: open the note's background-color palette.
  await note.hover();
  await action(note, `Background color ${title}`).click();
  await expect(palette).toBeVisible();

  // Step 2: archive the note while the palette is still open.
  await action(note, `Archive ${title}`).click();
  await expect(note).toHaveCount(0);

  // Step 3: open Archived and locate the archived note.
  await action(page, 'Archived').click();
  const archivedNotes = page.getByRole('region', { name: 'Archived notes', exact: true });
  await expect(archivedNotes).toBeVisible();
  const archivedNote = archivedNotes.getByRole('region', { name: title, exact: true });
  await expect(archivedNote).toBeVisible();
  await expect(action(archivedNote, `Unarchive ${title}`)).toBeVisible();

  // The palette belongs to the note action in Notes; it must not remain open
  // after the note has left Notes and the user navigated to Archived.
  await expect(palette).toHaveCount(0);
});
