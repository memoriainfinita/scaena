import { expect, test, type Page } from '@playwright/test';

test('an error while drawing shows the error screen with a way out, not a blank page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Banda de rock/ }).click();
  await expect(page.getByText('35 elementos')).toBeVisible();
  // Make the next draw throw: the status bar and the inspector format numbers.
  await page.evaluate(() => {
    const boom = () => {
      throw new Error('boom de prueba');
    };
    Number.prototype.toFixed = boom;
    Intl.NumberFormat = boom as never;
    Number.prototype.toLocaleString = boom;
  });
  await page.keyboard.press('Control+a'); // selects everything: the inspector and the status bar draw again
  const crashed = page.getByRole('alert').filter({ hasText: 'Algo ha fallado' });
  await expect(crashed).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar una copia (.scaena)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recargar scaena' })).toBeVisible();
  await page.getByText('Detalle técnico').click();
  await expect(page.locator('pre')).toContainText(/\w+/); // the technical detail is there for whoever reports it
});

/** Makes the next draw throw: the status bar and the inspector format numbers. Returns to normal with `mend`. */
const breakDrawing = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { mend: () => void };
    const kept = [Number.prototype.toFixed, Intl.NumberFormat, Number.prototype.toLocaleString] as const;
    const boom = () => {
      throw new Error('boom de prueba');
    };
    Number.prototype.toFixed = boom;
    Intl.NumberFormat = boom as never;
    Number.prototype.toLocaleString = boom;
    w.mend = () => {
      Number.prototype.toFixed = kept[0];
      Intl.NumberFormat = kept[1];
      Number.prototype.toLocaleString = kept[2];
    };
  });

test('the error screen leads to the start screen, for a show that fails again after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Banda de rock/ }).click();
  await expect(page.getByText('35 elementos')).toBeVisible();
  await breakDrawing(page);
  await page.keyboard.press('Control+a');
  await expect(page.getByRole('alert')).toContainText('Tu montaje está guardado en este navegador');
  await page.evaluate(() => (window as unknown as { mend: () => void }).mend());
  await page.getByRole('button', { name: 'Ir al inicio' }).click();
  await expect(page.getByRole('heading', { name: 'Nuevo montaje' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('without a local library the error screen says the show is not saved', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }));
  await page.goto('/');
  await page.getByRole('button', { name: /Banda de rock/ }).click();
  await expect(page.getByText('35 elementos')).toBeVisible();
  await breakDrawing(page);
  await page.keyboard.press('Control+a');
  await expect(page.getByRole('alert')).toContainText('no están guardados en este navegador. Descarga una copia');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar una copia (.scaena)' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.scaena$/);
});
