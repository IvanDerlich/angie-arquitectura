const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Hero photo card', () => {
  test('desktop hero shows Angie photo with overlay text and readable CTA', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL);

    const photo = page.locator('.hero-photo');
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute('src', 'assets/angie-foto.png');

    const card = page.locator('.hero-photo-card');
    await expect(card).toBeVisible();
    await expect(page.locator('.hero-photo-name')).toHaveText('ANGIE SERRANO SQUADRITO');
    await expect(page.locator('.hero-photo-role-text')).toHaveText('ARQUITECTA');
    await expect(page.locator('.hero-photo-overlay')).not.toContainText('independiente');
    await expect(page.locator('.hero-photo-overlay')).not.toContainText('Mendoza');
    await expect(page.locator('.sobre-mi-badge')).toHaveCount(0);

    // No Unwoven canvas
    await expect(page.locator('#unwoven-stage')).toHaveCount(0);
    await expect(page.locator('.hero canvas')).toHaveCount(0);

    const title = page.locator('.hero-title');
    const cta = page.locator('.hero-buttons a[href*="wa.me"]').first();
    await expect(title).toBeVisible();
    await expect(cta).toBeVisible();

    const layout = await page.evaluate(() => {
      const photoCard = document.querySelector('.hero-photo-card');
      const content = document.querySelector('.hero-content');
      const img = document.querySelector('.hero-photo');
      const photoRect = photoCard.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const imgRect = img.getBoundingClientRect();
      const overlapX = Math.max(0, Math.min(contentRect.right, photoRect.right) - Math.max(contentRect.left, photoRect.left));
      const overlapY = Math.max(0, Math.min(contentRect.bottom, photoRect.bottom) - Math.max(contentRect.top, photoRect.top));
      return {
        photoHeight: photoRect.height,
        photoWidth: photoRect.width,
        imgHeight: imgRect.height,
        contentLeft: contentRect.left,
        photoLeft: photoRect.left,
        overlapArea: overlapX * overlapY,
        aspect: photoRect.width / photoRect.height
      };
    });

    expect(layout.photoHeight).toBeGreaterThan(420);
    expect(layout.imgHeight).toBeGreaterThan(420);
    expect(layout.photoLeft).toBeGreaterThan(layout.contentLeft);
    expect(layout.overlapArea).toBeLessThan(4000);
    expect(layout.aspect).toBeGreaterThan(0.5);
    expect(layout.aspect).toBeLessThan(0.75);
  });

  test('mobile hero shows tall full-width photo card first', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 915 });
    await page.goto(BASE_URL);

    const photo = page.locator('.hero-photo');
    await expect(photo).toBeVisible();
    await expect(page.locator('.hero-photo-name')).toBeVisible();
    await expect(page.locator('.hero-title')).toBeVisible();

    const layout = await page.evaluate(() => {
      const photoCard = document.querySelector('.hero-photo-card');
      const content = document.querySelector('.hero-content');
      const photoRect = photoCard.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const styles = window.getComputedStyle(photoCard);
      return {
        photoTop: photoRect.top,
        contentTop: contentRect.top,
        photoWidth: photoRect.width,
        viewportWidth: window.innerWidth,
        borderRadius: styles.borderRadius,
        photoHeight: photoRect.height
      };
    });

    expect(layout.photoTop).toBeLessThan(layout.contentTop);
    expect(layout.photoWidth).toBeGreaterThan(layout.viewportWidth * 0.85);
    expect(layout.photoHeight).toBeGreaterThan(layout.photoWidth);
    expect(parseFloat(layout.borderRadius)).toBeGreaterThanOrEqual(16);
  });

  test('hero photo does not use a white name badge box', async ({ page }) => {
    await page.goto(BASE_URL);
    const overlayBg = await page.locator('.hero-photo-overlay').evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    // Overlay may be transparent / gradient; must not be solid white
    expect(overlayBg.replace(/\s/g, '')).not.toBe('rgb(255,255,255)');
    await expect(page.locator('.hero-photo-overlay')).not.toHaveClass(/badge/);
  });
});
