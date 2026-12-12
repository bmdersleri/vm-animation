import { test, expect, type Page } from '@playwright/test';
import { open, outsideStage, overlaps, pageOverflow, paramsOutside, settled } from './helpers';

const PAGE = '/duzenlilestirme/';
const READY = 'svg.dz-plot';
const IDS = ['ekk', 'ridge', 'lasso', 'cv', 'bir-se'];
const STEPS = IDS.length;
const LABELS = 'svg.dz-plot text:not(.probe):not(.axis-title)';

test.use({ reducedMotion: 'reduce' });

/** Goes to step n (1-based) and lets the scene come to rest. */
async function step(page: Page, n: number) {
  await page.locator('.step-dot').nth(n - 1).click();
  await expect(page.locator('.step-count')).toHaveText(`Adım ${n} / ${STEPS}`);
  await expect(page.locator('.dz-scene')).toHaveAttribute('data-step', IDS[n - 1]);
  // the sweep steps (2, 3) play to their last alpha: wait for the end of the sweep
  if (n === 2 || n === 3) await expect(page.locator('.dz-nonzero')).toHaveAttribute('data-count', n === 2 ? '8' : '0', { timeout: 20_000 });
  await settled(() => page.locator('.dz-scene').innerHTML());
}

async function geometry(page: Page) {
  expect(await overlaps(page, LABELS)).toEqual([]);
  expect(await outsideStage(page, `${LABELS}, .dz-nonzero`)).toEqual([]);
  expect((await pageOverflow(page)).x).toBeLessThanOrEqual(0);
}

test('duzenlilestirme: page opens with the Bölüm 7 heading and five steps', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('h1.title')).toHaveText('Düzenlileştirme: ridge ve lasso katsayı yolu');
  await expect(page.locator('.chapter')).toHaveText('Bölüm 7 · Regresyon Analizi');
  await expect(page.locator('.step-count')).toHaveText(`Adım 1 / ${STEPS}`);
  await expect(page.locator('svg.dz-plot path.lc-series')).toHaveCount(9);
});

test('ders: the play button walks the steps and the lasso step ends with every coefficient zero', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, PAGE, 'ders', READY);
  await page.locator('button.next').click();
  await expect(page.locator('.step-count')).toHaveText(`Adım 2 / ${STEPS}`);
  await page.locator('button.next').click();
  await expect(page.locator('.dz-scene')).toHaveAttribute('data-step', 'lasso');
  await expect(page.locator('.dz-nonzero')).toHaveAttribute('data-count', '0', { timeout: 20_000 });
  await page.locator('button.play').click();
  await expect(page.locator('.step-count')).toHaveText(`Adım ${STEPS} / ${STEPS}`, { timeout: 20_000 });
  // 1-SE step: two zeroed features, the threshold line and both markers
  await expect(page.locator('.dz-scene')).toHaveAttribute('data-step', 'bir-se');
  await expect(page.locator('.dz-nonzero')).toHaveAttribute('data-count', '6');
  await expect(page.locator('.dz-legend li[data-zero="1"]')).toHaveCount(2);
  await expect(page.locator('svg.dz-plot circle.lc-pin')).toHaveCount(2);
  await expect(page.locator('svg.dz-plot line.lc-ref')).toHaveCount(1);
});

for (const mode of ['ders', 'lab'] as const) {
  test(`${mode}: all steps fit the stage with no label collisions`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, PAGE, mode, READY);
    for (let n = 1; n <= STEPS; n++) {
      await step(page, n);
      await geometry(page);
      if (mode === 'lab') expect(await paramsOutside(page)).toEqual([]);
    }
  });
}

test('the Ders / Laboratuvar toggle switches the mode and shows the controls', async ({ page }) => {
  await open(page, PAGE, 'ders', READY);
  await expect(page.locator('input[data-param="ai"]')).toBeHidden();
  await page.locator('[data-mode-btn="lab"]').click();
  await expect(page.locator('.concept-page')).toHaveAttribute('data-mode', 'lab');
  await expect(page.locator('input[data-param="ai"]')).toBeVisible();
  await expect(page.locator('input[data-param="method"]')).toHaveCount(2);
});

test('lab: the alpha slider changes the number of non-zero coefficients (lasso) and ridge never reaches zero', async ({ page }) => {
  await open(page, PAGE, 'lab', READY);
  await step(page, 1);
  const count = page.locator('.dz-nonzero');
  await page.locator('input[data-param="method"][value="lasso"]').check();
  const slider = page.locator('input[data-param="ai"]');
  await slider.fill('0');
  await expect(count).toHaveAttribute('data-count', '8');
  await slider.fill('60');
  await expect(count).toHaveAttribute('data-count', '2');
  await expect(page.locator('.dz-legend li[data-zero="1"]')).toHaveCount(6);
  await slider.fill('118');
  await expect(count).toHaveAttribute('data-count', '0');
  await page.locator('input[data-param="method"][value="ridge"]').check();
  await expect(count).toHaveAttribute('data-count', '8');
  await expect(page.locator('.dz-params [data-nonzero]')).toHaveAttribute('data-nonzero', '8');
});

test.describe('narrow screen', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const mode of ['ders', 'lab'] as const) {
    test(`${mode}: no horizontal overflow and the plot keeps its size`, async ({ page }) => {
      await open(page, PAGE, mode, READY);
      await step(page, 5);
      expect((await pageOverflow(page)).x).toBeLessThanOrEqual(0);
      const box = await page.locator('svg.dz-plot').boundingBox();
      expect(box!.width).toBeGreaterThan(200);
      expect(box!.height).toBeGreaterThan(200);
    });
  }
});
