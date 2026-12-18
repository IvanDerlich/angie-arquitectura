const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/';

test.describe('Ángeles Arquitectura - Simplified', () => {
    test('desktop - card click opens quick view', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.goto(BASE_URL);
        
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        await page.locator('#obras .project-card').first().click();
        
        const quickView = page.locator('#quick-view');
        await expect(quickView).not.toHaveAttribute('hidden');
        await expect(quickView.locator('.quick-view-image')).toBeVisible();
        
        await page.keyboard.press('Escape');
        await expect(quickView).toHaveAttribute('hidden');
    });

    test('mobile - card click opens quick view', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto(BASE_URL);
        
        await page.locator('#obras').scrollIntoViewIfNeeded();
        await page.locator('#obras .project-card').first().click();
        
        const quickView = page.locator('#quick-view');
        await expect(quickView).not.toHaveAttribute('hidden');
    });

    test('remaining placeholders are marked with brackets', async ({ page }) => {
        await page.goto(BASE_URL);
        
        // Angie's delivered copy must not use bracket placeholders
        await expect(page.locator('.hero-tagline')).not.toContainText('[TAGLINE');
        await expect(page.locator('#sobre-mi')).not.toContainText('[REEMPLAZAR');
        
        // Incomplete sections keep visible bracket markers (content branch convention)
        const visibleText = await page.evaluate(() => {
            const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null
            );
            let text = '';
            let node;
            while (node = walker.nextNode()) {
                text += node.textContent;
            }
            return text;
        });
        
        // Numbered placeholders Angie can fill by item number
        expect(visibleText).toMatch(/\[\d+ · .+\]/);
        expect(visibleText).toContain('[5 · Render o foto de Casa Country]');
        expect(visibleText).toContain('Reformas y obras ejecutadas con seguimiento técnico');
    });

    test('project cards with images have clean covers', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        const cardsWithImages = page.locator('.project-card .project-image-wrapper img');
        const count = await cardsWithImages.count();
        
        // Bathroom + 5 proyectos (Casa Country is an en-obra placeholder without an image)
        expect(count).toBe(6);
        
        for (let i = 0; i < count; i++) {
            await expect(cardsWithImages.nth(i)).toBeVisible();
        }
    });

    test('lightbox navigation works from project gallery', async ({ page }) => {
        await page.goto(`${BASE_URL}#/proyecto/fachada-03`);
        
        await page.locator('#gallery-viewer-main .gallery-viewer-stage').click();
        
        const lightbox = page.locator('#lightbox');
        await expect(lightbox).not.toHaveAttribute('hidden');
        
        const nextBtn = lightbox.locator('.lightbox-next');
        await expect(nextBtn).toBeVisible();
        await expect(nextBtn).toHaveText('>');
        
        await nextBtn.click();
        await page.waitForTimeout(300);
        
        await expect(lightbox).not.toHaveAttribute('hidden');
        
        await page.keyboard.press('Escape');
        await expect(lightbox).toHaveAttribute('hidden');
    });

    test('card hover shows zoom effect', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        const card = page.locator('#obras .project-card').first();
        const imageWrapper = card.locator('.project-image-wrapper');
        
        const cursor = await imageWrapper.evaluate(el => 
            window.getComputedStyle(el).cursor
        );
        expect(cursor).toBe('zoom-in');
    });
});
