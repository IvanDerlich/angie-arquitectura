const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/';

test('verify video poster frames', async ({ page }) => {
  // Fachada 03 includes gallery videos with poster frames
  await page.goto(`${BASE_URL}#/proyecto/fachada-03`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  const videoThumbnail = page.locator('#project-view .project-gallery video.gallery-thumbnail').first();
  await expect(videoThumbnail).toBeVisible({ timeout: 10000 });

  const poster = await videoThumbnail.getAttribute('poster');
  expect(poster).toBeTruthy();
  expect(poster).toContain('-poster.jpg');

  const hasValidPoster = await videoThumbnail.evaluate(video => {
    return video.poster && video.poster.length > 0;
  });
  expect(hasValidPoster).toBe(true);

  const videoItem = page.locator('#project-view .project-gallery .gallery-item').filter({ has: page.locator('video') }).first();
  await videoItem.click();
  await page.waitForTimeout(500);

  const lightboxVideo = page.locator('.lightbox-stage video');
  await expect(lightboxVideo).toBeVisible();
  const lightboxPoster = await lightboxVideo.getAttribute('poster');
  expect(lightboxPoster).toBeTruthy();
});
