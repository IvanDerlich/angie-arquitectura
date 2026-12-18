const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/';

const obraProjects = [
    { slug: 'bano', title: 'Interiorismo - Sanitario', section: '#obras' }
];

const proyectoProjects = [
    { slug: 'fachada-01', title: 'Puesta en Valor . Fachada 01', section: '#proyectos' },
    { slug: 'fachada-02', title: 'Puesta en Valor . Fachada 02', section: '#proyectos' },
    { slug: 'fachada-03', title: 'Puesta en Valor . Fachada 03', section: '#proyectos' },
    { slug: 'dormitorios', title: 'Diseño de dormitorios', section: '#proyectos' },
    { slug: 'cocina', title: 'Amoblamiento de cocina', section: '#proyectos' }
];

test.describe('Ángeles Arquitectura - Desktop', () => {
    test.use({ viewport: { width: 1920, height: 1080 } });

    test('homepage loads correctly', async ({ page }) => {
        await page.goto(BASE_URL);
        await expect(page).toHaveTitle(/Ángeles Arquitectura/);
        
        await expect(page.locator('#hero')).toBeVisible();
        await expect(page.locator('#obras')).toBeVisible();
        await expect(page.locator('#sobre-mi')).toBeVisible();
        await expect(page.locator('#unwoven-stage')).toBeVisible();
    });

    test('card hover shows zoom effect', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        const firstCard = page.locator('#obras .project-card').first();
        
        await expect(firstCard.locator('.project-image-wrapper')).toHaveCSS('cursor', 'zoom-in');
        
        await firstCard.hover();
        await page.waitForTimeout(500);
    });

    for (const project of obraProjects) {
        test(`quick-view opens for obra ${project.title}`, async ({ page }) => {
            await page.goto(BASE_URL);
            await page.locator(project.section).scrollIntoViewIfNeeded();
            
            await page.locator(`.project-card[data-slug="${project.slug}"]`).click();
            
            const quickView = page.locator('#quick-view');
            await expect(quickView).not.toHaveAttribute('hidden');
            
            await expect(quickView.locator('.quick-view-title')).toContainText(project.title);
            await expect(quickView.locator('.quick-view-image')).toBeVisible();
            await expect(quickView.locator('.quick-view-full')).toContainText('Ver proyecto completo');
            
            await page.keyboard.press('Escape');
            await expect(quickView).toHaveAttribute('hidden');
        });

        test(`navigates to full obra page for ${project.slug}`, async ({ page }) => {
            await page.goto(BASE_URL);
            await page.locator(project.section).scrollIntoViewIfNeeded();
            
            await page.locator(`.project-card[data-slug="${project.slug}"]`).click();
            await page.locator('.quick-view-full').click();
            
            await expect(page).toHaveURL(`${BASE_URL}#/obra/${project.slug}`);
            await expect(page).toHaveTitle(new RegExp(project.title));
            
            const projectView = page.locator('#project-view');
            await expect(projectView).not.toHaveAttribute('hidden');
            await expect(projectView.locator('.project-page-title')).toContainText(project.title);
            
            await expect(projectView.locator('#gallery-viewer-main')).toBeVisible();
            
            await expect(page.locator('header')).toHaveAttribute('hidden');
            await expect(page.locator('#obras')).toHaveAttribute('hidden');
        });

        test(`deep link works for obra ${project.slug}`, async ({ page }) => {
            await page.goto(`${BASE_URL}#/obra/${project.slug}`);
            
            await expect(page).toHaveTitle(new RegExp(project.title));
            const projectView = page.locator('#project-view');
            await expect(projectView).not.toHaveAttribute('hidden');
            await expect(projectView.locator('.project-page-title')).toContainText(project.title);
        });
    }

    for (const project of proyectoProjects) {
        test(`quick-view opens for proyecto ${project.title}`, async ({ page }) => {
            await page.goto(BASE_URL);
            await page.locator(project.section).scrollIntoViewIfNeeded();
            
            await page.locator(`.project-card[data-slug="${project.slug}"]`).click();
            
            const quickView = page.locator('#quick-view');
            await expect(quickView).not.toHaveAttribute('hidden');
            
            await expect(quickView.locator('.quick-view-title')).toContainText(project.title);
            await expect(quickView.locator('.quick-view-image')).toBeVisible();
            await expect(quickView.locator('.quick-view-full')).toContainText('Ver proyecto completo');
            
            await page.keyboard.press('Escape');
            await expect(quickView).toHaveAttribute('hidden');
        });

        test(`navigates to full proyecto page for ${project.slug}`, async ({ page }) => {
            await page.goto(BASE_URL);
            await page.locator(project.section).scrollIntoViewIfNeeded();
            
            await page.locator(`.project-card[data-slug="${project.slug}"]`).click();
            await page.locator('.quick-view-full').click();
            
            await expect(page).toHaveURL(`${BASE_URL}#/proyecto/${project.slug}`);
            await expect(page).toHaveTitle(new RegExp(project.title));
            
            const projectView = page.locator('#project-view');
            await expect(projectView).not.toHaveAttribute('hidden');
            await expect(projectView.locator('.project-page-title')).toContainText(project.title);
            
            await expect(projectView.locator('#gallery-viewer-main')).toBeVisible();
            
            await expect(page.locator('header')).toHaveAttribute('hidden');
            await expect(page.locator('#proyectos')).toHaveAttribute('hidden');
        });

        test(`deep link works for proyecto ${project.slug}`, async ({ page }) => {
            await page.goto(`${BASE_URL}#/proyecto/${project.slug}`);
            
            await expect(page).toHaveTitle(new RegExp(project.title));
            const projectView = page.locator('#project-view');
            await expect(projectView).not.toHaveAttribute('hidden');
            await expect(projectView.locator('.project-page-title')).toContainText(project.title);
        });
    }

    test('browser back button works', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#proyectos').scrollIntoViewIfNeeded();
        
        await page.locator('.project-card[data-slug="fachada-02"]').click();
        await page.locator('.quick-view-full').click();
        await expect(page).toHaveURL(/\/proyecto\/fachada-02/);
        
        await page.goBack();
        await expect(page).toHaveURL(BASE_URL);
        await expect(page.locator('header')).not.toHaveAttribute('hidden');
        await expect(page.locator('#proyectos')).toBeVisible();
    });

    test('volver a obras link works', async ({ page }) => {
        await page.goto(`${BASE_URL}#/obra/bano`);
        
        await page.locator('#project-view .project-back').click();
        await expect(page).toHaveURL(`${BASE_URL}#obras`);
        await expect(page.locator('#obras')).toBeVisible();
    });

    test('lightbox opens from project gallery', async ({ page }) => {
        await page.goto(`${BASE_URL}#/proyecto/fachada-03`);
        
        await page.locator('#gallery-viewer-main .gallery-viewer-stage').click();
        
        const lightbox = page.locator('#lightbox');
        await expect(lightbox).not.toHaveAttribute('hidden');
        await expect(lightbox.locator('.lightbox-stage img, .lightbox-stage video')).toBeVisible();
        await expect(lightbox.locator('.lightbox-next')).toHaveText('>');
        
        await page.keyboard.press('Escape');
        await expect(lightbox).toHaveAttribute('hidden');
    });

    test('Angie photo appears in Sobre mí and not in contact', async ({ page }) => {
        await page.goto(BASE_URL);
        
        // Unwoven hero uses text-only greeting card (no photo)
        await expect(page.locator('.hero-card-img')).toHaveCount(0);
        
        await page.locator('#sobre-mi').scrollIntoViewIfNeeded();
        const sobreMiImg = page.locator('.sobre-mi-image[src="assets/angie-sobre-mi.jpg"]');
        await expect(sobreMiImg).toBeVisible();
        await expect(page.locator('.sobre-mi-photo-overlay')).toHaveCount(0);
        
        await page.locator('#contacto').scrollIntoViewIfNeeded();
        const contactImg = page.locator('.contacto-image img[src*="angie"]');
        await expect(contactImg).toHaveCount(0);
    });
});

test.describe('Ángeles Arquitectura - Mobile', () => {
    test.use({ viewport: { width: 375, height: 667 } });

    test('mobile homepage loads correctly', async ({ page }) => {
        await page.goto(BASE_URL);
        await expect(page).toHaveTitle(/Ángeles Arquitectura/);
        await expect(page.locator('#hero')).toBeVisible();
        await expect(page.locator('#unwoven-stage')).toBeVisible();
    });

    test('mobile quick-view works', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        await page.locator('.project-card[data-slug="bano"]').click();
        
        const quickView = page.locator('#quick-view');
        await expect(quickView).not.toHaveAttribute('hidden');
        await expect(quickView.locator('.quick-view-title')).toBeVisible();
    });

    test('mobile project page works', async ({ page }) => {
        await page.goto(`${BASE_URL}#/proyecto/cocina`);
        
        const projectView = page.locator('#project-view');
        await expect(projectView).not.toHaveAttribute('hidden');
        await expect(projectView.locator('.project-page-title')).toBeVisible();
        await expect(projectView.locator('#gallery-viewer-main')).toBeVisible();
    });

    test('mobile lightbox works', async ({ page }) => {
        await page.goto(`${BASE_URL}#/proyecto/dormitorios`);
        
        await page.locator('#gallery-viewer-main .gallery-viewer-stage').click();
        
        const lightbox = page.locator('#lightbox');
        await expect(lightbox).not.toHaveAttribute('hidden');
        
        await page.keyboard.press('Escape');
        await expect(lightbox).toHaveAttribute('hidden');
    });
});

test.describe('Cover Images Quality', () => {
    test.use({ viewport: { width: 1920, height: 1080 } });

    test('all cover images load without 404', async ({ page }) => {
        await page.goto(BASE_URL);
        await page.locator('#obras').scrollIntoViewIfNeeded();
        
        const coverImages = [
            'assets/obras/fachada1.jpg',
            'assets/obras/fachada2.jpg',
            'assets/obras/fachada3-b.jpg',
            'assets/obras/dormitorio-2.jpg',
            'assets/obras/bano-foto-2.jpg',
            'assets/obras/cocina-2.jpg'
        ];
        
        for (const src of coverImages) {
            const response = await page.goto(`${BASE_URL}${src}`);
            expect(response?.status()).toBe(200);
        }
    });
});
