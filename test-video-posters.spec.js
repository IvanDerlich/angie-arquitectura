const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/';

test('verify video poster frames', async ({ page }) => {
  // Fachada 03 includes gallery videos with poster frames
  await page.goto(`${BASE_URL}#/proyecto/fachada-03`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);

  const viewer = page.locator('#gallery-viewer-main');
  await expect(viewer).toBeVisible();

  // Step through single-image viewer until the gallery video is shown
  let foundVideo = false;
  for (let i = 0; i < 8; i++) {
    const videoCount = await viewer.locator('.gallery-viewer-stage video').count();
    if (videoCount > 0) {
      foundVideo = true;
      break;
    }
    await viewer.locator('.gallery-viewer-next').click();
    await page.waitForTimeout(150);
  }
  expect(foundVideo).toBe(true);

  const videoThumbnail = viewer.locator('.gallery-viewer-stage video').first();
  await expect(videoThumbnail).toBeVisible({ timeout: 10000 });

  const poster = await videoThumbnail.getAttribute('poster');
  expect(poster).toBeTruthy();
  expect(poster).toContain('-poster.jpg');

  const hasValidPoster = await videoThumbnail.evaluate(video => {
    return video.poster && video.poster.length > 0;
  });
  expect(hasValidPoster).toBe(true);

  await viewer.locator('.gallery-viewer-stage').click();
  await page.waitForTimeout(500);

  const lightboxVideo = page.locator('.lightbox-stage video');
  await expect(lightboxVideo).toBeVisible();
  const lightboxPoster = await lightboxVideo.getAttribute('poster');
  expect(lightboxPoster).toBeTruthy();
});
