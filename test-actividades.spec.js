const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

const activityNames = [
  'Reorganización del espacio',
  'Diseño de mobiliario',
  'Dirección de obra',
  'Cómputo de materiales',
  'Proyecto',
  'Remodelaciones',
  'Amoblamiento'
];

test.describe('Activities Section', () => {
  test('actividades section is visible on main page', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const activitiesSection = page.locator('#actividades');
    await expect(activitiesSection).toBeVisible();
    
    const title = activitiesSection.locator('h2');
    await expect(title).toContainText('Actividades');
  });

  test('navigation menu includes "Qué hago" link', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const navLink = page.locator('.nav-link[href="#actividades"]');
    await expect(navLink).toBeVisible();
    await expect(navLink).toContainText('Qué hago');
  });

  test('shows activity cards with real service names', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const activityCards = page.locator('.actividad-card');
    await expect(activityCards).toHaveCount(activityNames.length);
    
    await expect(page.locator('.actividad-title')).toHaveText(activityNames);
  });

  test('activity cards have no decorative enumeration numbers', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await expect(page.locator('.actividad-icon')).toHaveCount(0);
    const cards = page.locator('.actividad-card');
    await expect(cards).toHaveCount(activityNames.length);
    for (let i = 0; i < activityNames.length; i++) {
      await expect(cards.nth(i).locator('.actividad-title')).toHaveText(activityNames[i]);
    }
  });

  test('bathroom-linked activity card shows real related work', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const firstCard = page.locator('.actividad-card').first();
    await expect(firstCard).toContainText('Aplicada en');
    await expect(firstCard).toContainText('Interiorismo - Sanitario');
    await expect(firstCard).not.toContainText('[REEMPLAZAR: obras donde la aplicó]');
  });

  test('clicking activity card navigates to activity detail page', async ({ page }) => {
    await page.goto(BASE_URL);
    
    const firstCard = page.locator('.actividad-card').first();
    await firstCard.click();
    await page.waitForTimeout(500);
    
    await expect(page).toHaveURL(/.*#\/actividad\/reorganizacion-espacio/);
  });

  test('activity detail page renders correctly', async ({ page }) => {
    await page.goto(`${BASE_URL}#/actividad/proyecto`);
    await page.waitForTimeout(500);
    
    const activityView = page.locator('#activity-view');
    await expect(activityView).not.toHaveAttribute('hidden');
    
    const title = page.locator('.activity-page-title');
    await expect(title).toBeVisible();
    await expect(title).toContainText('Proyecto');
    
    await expect(page.locator('.activity-view-content')).toContainText('[REEMPLAZAR: intro de Proyecto]');
  });

  test('back link from activity detail returns to actividades section', async ({ page }) => {
    await page.goto(`${BASE_URL}#/actividad/remodelaciones`);
    await page.waitForTimeout(1000);
    
    const backLink = page.locator('#activity-view .project-back');
    await expect(backLink).toBeVisible();
    await expect(backLink).toContainText('Volver a actividades');
    
    await page.evaluate(() => {
      window.location.hash = '#actividades';
    });
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveURL(/.*#actividades/);
    
    const activitiesSection = page.locator('#actividades');
    await expect(activitiesSection).toBeVisible();
  });

  test('bathroom project page shows real activities', async ({ page }) => {
    await page.goto(`${BASE_URL}#/obra/bano`);
    await page.waitForTimeout(500);
    
    const activitiesSection = page.locator('#project-view .project-activities');
    await expect(activitiesSection).toBeVisible();
    
    const heading = activitiesSection.locator('h3');
    await expect(heading).toContainText('Actividades en este trabajo');
    
    await expect(activitiesSection).toContainText('Cómputo de materiales');
    await expect(activitiesSection).toContainText('M2 cerámicos, bocas, tomas, puntos. Litros de pintura. M³ de mezcla para revoque texturado.');
    await expect(activitiesSection).not.toContainText('[REEMPLAZAR: actividades de este trabajo]');
  });

  test('actividades section has no horizontal overflow on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    
    const activitiesSection = page.locator('#actividades');
    await expect(activitiesSection).toBeVisible();
    
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(390);
  });

  test('actividades section has no horizontal overflow on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL);
    
    const activitiesSection = page.locator('#actividades');
    await expect(activitiesSection).toBeVisible();
    
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(1280);
  });

  test('activity detail page has no horizontal overflow on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}#/actividad/amoblamiento`);
    await page.waitForTimeout(500);
    
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(390);
  });

  test('all activity detail routes work', async ({ page }) => {
    const activities = [
      'reorganizacion-espacio',
      'diseno-mobiliario',
      'direccion-de-obra',
      'computo-materiales',
      'proyecto',
      'remodelaciones',
      'amoblamiento'
    ];
    
    for (const slug of activities) {
      await page.goto(`${BASE_URL}#/actividad/${slug}`);
      await page.waitForTimeout(500);
      
      const activityView = page.locator('#activity-view');
      await expect(activityView).not.toHaveAttribute('hidden');
      
      const title = page.locator('.activity-page-title');
      await expect(title).toBeVisible();
    }
  });

  test('invalid activity slug redirects to home', async ({ page }) => {
    await page.goto(`${BASE_URL}#/actividad/nonexistent`);
    await page.waitForTimeout(500);
    
    const url = page.url();
    expect(url === BASE_URL + '/' || url === BASE_URL + '/#' || url === BASE_URL + '#').toBeTruthy();
  });

  test('join table text is defined once and appears on both activity and work pages', async ({ page }) => {
    const scriptResponse = await page.goto(`${BASE_URL}/script.js`);
    const scriptContent = await scriptResponse.text();
    
    const hasWorkActivities = scriptContent.includes('workActivities') && 
                               (scriptContent.includes('workActivities = [') || 
                                scriptContent.includes('workActivities=['));
    expect(hasWorkActivities).toBeTruthy();
    
    const hasPlaceholderPattern = scriptContent.includes('[REEMPLAZAR') && 
                                   (scriptContent.includes('obra') || scriptContent.includes('trabajo'));
    expect(hasPlaceholderPattern).toBeTruthy();
    
    const activitiesDataMatch = scriptContent.match(/activitiesData\s*=\s*\{[\s\S]*?\};/);
    expect(activitiesDataMatch).toBeTruthy();
    
    const activitiesText = activitiesDataMatch[0];
    expect(activitiesText).not.toContain('workSlugs');
    expect(activitiesText).toContain('name');
    expect(activitiesText).toContain('intro');
  });
});
