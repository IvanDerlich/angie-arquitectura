const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Obras and Proyectos Sections', () => {
  test('should have both Obras and Proyectos in nav menu', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check desktop nav
    const navObras = page.locator('nav a[href="#obras"]');
    const navProyectos = page.locator('nav a[href="#proyectos"]');
    
    await expect(navObras).toBeVisible();
    await expect(navProyectos).toBeVisible();
    
    // Verify order (Obras before Proyectos)
    const navLinks = await page.locator('nav a').allTextContents();
    const obrasIndex = navLinks.indexOf('Obras');
    const proyectosIndex = navLinks.indexOf('Proyectos');
    
    expect(obrasIndex).toBeGreaterThanOrEqual(0);
    expect(proyectosIndex).toBeGreaterThanOrEqual(0);
    expect(obrasIndex).toBeLessThan(proyectosIndex);
  });

  test('should have Obras section with Baño and Casa Country', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await page.locator('#obras').scrollIntoViewIfNeeded();
    
    // Check section exists
    await expect(page.locator('#obras')).toBeVisible();
    
    // Count cards in Obras (should be 2: Baño + Casa Country)
    const obrasCards = page.locator('#obras .project-card');
    await expect(obrasCards).toHaveCount(2);
    
    // Verify Sanitario is present (featured first)
    await expect(obrasCards.first()).toContainText('Interiorismo - Sanitario');
    await expect(obrasCards.first()).toContainText('Interiorismo · Ciudad de Mendoza');
    
    // Verify Casa Country is present (marked as En obra)
    await expect(obrasCards.nth(1)).toContainText('Casa Country');
    await expect(obrasCards.nth(1)).toContainText('En obra');
  });

  test('should have Proyectos section with 5 projects', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await page.locator('#proyectos').scrollIntoViewIfNeeded();
    
    // Check section exists
    await expect(page.locator('#proyectos')).toBeVisible();
    
    // Count cards in Proyectos (should be 5)
    const proyectosCards = page.locator('#proyectos .project-card');
    await expect(proyectosCards).toHaveCount(5);
    
    // Verify project titles
    await expect(proyectosCards.nth(0)).toContainText('Puesta en Valor . Fachada');
    await expect(proyectosCards.nth(1)).toContainText('Puesta en Valor . Fachada');
    await expect(proyectosCards.nth(2)).toContainText('Puesta en Valor . Fachada');
    await expect(proyectosCards.nth(3)).toContainText('Diseño de dormitorios');
    await expect(proyectosCards.nth(4)).toContainText('Amoblamiento de cocina');
  });

  test('should open quick-view modal on card click', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Click Sanitario card
    await page.locator('#obras .project-card').first().click();
    
    // Quick view should be visible
    const quickView = page.locator('#quick-view');
    await expect(quickView).toBeVisible();
    
    // Check content
    await expect(quickView.locator('.quick-view-title')).toContainText('Interiorismo - Sanitario');
    await expect(quickView.locator('.quick-view-category')).toContainText('Interiorismo');
    await expect(quickView.locator('.quick-view-description')).toContainText('Reforma integral de un baño antiguo');
    
    // Close modal
    await page.locator('.quick-view-close').click();
    await expect(quickView).toBeHidden();
  });

  test('should navigate to Obra detail page from quick-view', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Click Sanitario card
    await page.locator('#obras .project-card').first().click();
    
    // Wait for quick view to be visible
    const quickView = page.locator('#quick-view');
    await expect(quickView).toBeVisible();
    
    // Click "Ver proyecto completo" and wait for navigation
    await page.locator('.quick-view-full').click();
    await page.waitForTimeout(500); // Wait for hash change
    
    // Should navigate to #/obra/bano
    await expect(page).toHaveURL(/.*#\/obra\/bano/);
    
    // Project view should be visible
    await expect(page.locator('#project-view')).toBeVisible();
    await expect(page.locator('.project-page-title')).toContainText('Interiorismo - Sanitario');
  });

  test('should navigate to Proyecto detail page from quick-view', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Click Cocina card
    await page.locator('#proyectos .project-card').last().click();
    
    // Wait for quick view to be visible
    const quickView = page.locator('#quick-view');
    await expect(quickView).toBeVisible();
    
    // Click "Ver proyecto completo" and wait for navigation
    await page.locator('.quick-view-full').click();
    await page.waitForTimeout(500); // Wait for hash change
    
    // Should navigate to #/proyecto/cocina
    await expect(page).toHaveURL(/.*#\/proyecto\/cocina/);
    
    // Project view should be visible
    await expect(page.locator('#project-view')).toBeVisible();
    await expect(page.locator('.project-page-title')).toContainText('Amoblamiento de cocina');
  });

  test('should show "Diseño → Resultado real" section for Baño', async ({ page }) => {
    await page.goto(`${BASE_URL}#/obra/bano`);
    
    // Wait for project view to load
    await expect(page.locator('.project-page-title')).toBeVisible();
    
    // Check for comparison section
    const comparisonSection = page.locator('.project-comparison-section');
    await expect(comparisonSection).toBeVisible();
    
    // Check section title
    await expect(comparisonSection.locator('.project-section-title')).toContainText('Diseño → Resultado real');
    
    // Check both columns
    await expect(comparisonSection.locator('.project-comparison-subtitle').nth(0)).toContainText('Renders del diseño');
    await expect(comparisonSection.locator('.project-comparison-subtitle').nth(1)).toContainText('Fotos del resultado');
    
    // Each column uses a single-image viewer
    const designViewer = comparisonSection.locator('#gallery-viewer-design');
    const realViewer = comparisonSection.locator('#gallery-viewer-real');
    
    await expect(designViewer.locator('.gallery-viewer-stage img, .gallery-viewer-stage video')).toBeVisible();
    await expect(realViewer.locator('.gallery-viewer-stage img, .gallery-viewer-stage video')).toBeVisible();
  });

  test('should NOT show comparison section for render-only projects', async ({ page }) => {
    await page.goto(`${BASE_URL}#/proyecto/cocina`);
    
    // Wait for project view to load
    await expect(page.locator('.project-page-title')).toBeVisible();
    
    // Comparison section should NOT exist
    const comparisonSection = page.locator('.project-comparison-section');
    await expect(comparisonSection).toHaveCount(0);
  });

  test('should have back link with correct text for Obra', async ({ page }) => {
    await page.goto(`${BASE_URL}#/obra/bano`);
    
    // Wait for project view to load
    await expect(page.locator('.project-page-title')).toBeVisible();
    
    // Check back link
    const backLink = page.locator('.project-back-link a');
    await expect(backLink).toContainText('Volver a obras');
    await expect(backLink).toHaveAttribute('href', '#obras');
  });

  test('should have back link with correct text for Proyecto', async ({ page }) => {
    await page.goto(`${BASE_URL}#/proyecto/fachada-01`);
    
    // Wait for project view to load
    await expect(page.locator('.project-page-title')).toBeVisible();
    
    // Check back link
    const backLink = page.locator('.project-back-link a');
    await expect(backLink).toContainText('Volver a proyectos');
    await expect(backLink).toHaveAttribute('href', '#proyectos');
  });

  test('should open lightbox from gallery', async ({ page }) => {
    await page.goto(`${BASE_URL}#/obra/bano`);
    
    // Wait for project view to load
    await expect(page.locator('.project-page-title')).toBeVisible();
    await page.waitForTimeout(500); // Wait for gallery viewer to render
    
    // Click current large gallery image to open lightbox
    await page.locator('#gallery-viewer-main .gallery-viewer-stage').click();
    
    // Lightbox should be visible with minimalist arrows
    const lightbox = page.locator('#lightbox');
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator('.lightbox-next')).toHaveText('>');
    await expect(lightbox.locator('.lightbox-prev')).toHaveText('<');
    
    // Close lightbox
    await page.locator('.lightbox-close').click();
    await expect(lightbox).toBeHidden();
  });

  test('should preserve remaining numbered placeholders', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check for numbered placeholder brackets in visible text
    const body = await page.locator('body').textContent();
    
    // Items 1, 2, 6–12 are filled; remaining numbered placeholders stay
    expect(body).toContain('Reformas y obras ejecutadas con seguimiento técnico');
    expect(body).toContain('Reforma integral de un baño antiguo');
    expect(body).toContain('Desarrollo de anteproyectos, renders y criterios de intervención');
    expect(body).toContain('Castelar esq. Pje. E. del Campo (4ta Sección - Mendoza)');
    expect(body).toContain('4ta Este - Mendoza');
    expect(body).toContain('Castelar esq. Ramirez (4ta. Sección - Mendoza)');
    expect(body).not.toContain('[1 · Intro de la sección Obras — texto de Angie]');
    expect(body).not.toContain('[2 · Descripción de Remodelación de sanitario]');
    expect(body).not.toContain('[6 · Intro de la sección Proyectos — texto de Angie]');
    expect(body).toContain('[4 · Descripción de Casa Country]');
    expect(body).toContain('[5 · Render o foto de Casa Country]');
    expect(body).toContain('[13 · Ubicación de Dormitorios]');
    expect(body).toContain('[17 · Descripción del servicio Amoblamiento]');
    
    // Verify Casa Country location in data attribute (for quick-view / SPA)
    const casaCountryCard = page.locator('#obras .project-card').nth(1);
    const locationData = await casaCountryCard.getAttribute('data-location');
    expect(locationData).toBe('[3 · Ubicación de Casa Country]');
    expect(await casaCountryCard.getAttribute('data-description')).toBe('[4 · Descripción de Casa Country]');
    expect(await casaCountryCard.getAttribute('data-gallery')).toContain('[5 · Render o foto de Casa Country]');
  });

  test('Fachada 03 single-image gallery uses minimalist < > controls', async ({ page }) => {
    await page.goto(`${BASE_URL}#/proyecto/fachada-03`);
    await expect(page.locator('#project-view')).toBeVisible();
    await expect(page.locator('.project-page-title')).toContainText('Puesta en Valor . Fachada');

    const viewer = page.locator('#gallery-viewer-main');
    await expect(viewer).toBeVisible();
    await expect(viewer.locator('.gallery-viewer-next')).toHaveText('>');
    await expect(viewer.locator('.gallery-viewer-prev')).toHaveText('<');
    await expect(viewer.locator('.gallery-viewer-stage img, .gallery-viewer-stage video')).toHaveCount(1);

    await viewer.locator('.gallery-viewer-next').click();
    await page.waitForTimeout(200);
    await expect(viewer.locator('.gallery-viewer-stage img, .gallery-viewer-stage video')).toHaveCount(1);

    await viewer.locator('.gallery-viewer-stage').click();
    const lightbox = page.locator('#lightbox');
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator('.lightbox-next')).toBeVisible();
    await expect(lightbox.locator('.lightbox-next')).toHaveText('>');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    await expect(lightbox).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();
  });

  test('should have unnumbered section labels', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Decorative section enumeration removed; labels are plain titles
    await expect(page.locator('#sobre-mi .section-label')).toHaveText('SOBRE MÍ');
    await expect(page.locator('#obras .section-label')).toHaveText('OBRAS');
    await expect(page.locator('#proyectos .section-label')).toHaveText('PROYECTOS');
    await expect(page.locator('#actividades .section-label')).toHaveText('QUÉ HAGO');
    await expect(page.locator('#servicios .section-label')).toHaveText('SERVICIOS');
    await expect(page.locator('.precios .section-label')).toHaveText('PRESUPUESTO');
    await expect(page.locator('.contacto .section-label')).toHaveText('CONTACTO');
  });

  test('Sobre mí is first section with photo name overlay before Unwoven hero', async ({ page }) => {
    await page.goto(BASE_URL);

    const order = await page.evaluate(() => {
      const sections = [...document.querySelectorAll('main section, body > section')].map((el) => el.id);
      const sobre = document.querySelector('#sobre-mi');
      const hero = document.querySelector('#hero');
      return {
        sections,
        sobreBeforeHero: !!(sobre && hero && (sobre.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING)),
        firstIsSobre: document.querySelector('body > section')?.id === 'sobre-mi',
        heroFollowsSobre: sobre?.nextElementSibling?.id === 'hero',
      };
    });
    expect(order.firstIsSobre).toBe(true);
    expect(order.heroFollowsSobre).toBe(true);
    expect(order.sobreBeforeHero).toBe(true);

    await expect(page.locator('.sobre-mi-badge')).toHaveCount(0);
    await expect(page.locator('.sobre-mi-photo-overlay')).toHaveCount(0);
    await expect(page.locator('.sobre-mi-photo-name')).toHaveCount(0);
    await expect(page.locator('#sobre-mi .sobre-mi-image')).toHaveAttribute('src', /angie-sobre-mi\.jpg/);
    await expect(page.locator('.logo')).toHaveAttribute('href', '#sobre-mi');
    await expect(page.locator('.sobre-mi-text')).toContainText('atención virtual a distancia');

    const navHrefs = await page.locator('#nav .nav-link').evaluateAll((els) =>
      els.map((el) => el.getAttribute('href'))
    );
    expect(navHrefs[0]).toBe('#sobre-mi');
  });

  test('should show only ONE photo of Angie', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Count images with Angie's portrait
    const angiePhotos = page.locator('#sobre-mi img.sobre-mi-image');
    await expect(angiePhotos).toHaveCount(1);
    await expect(angiePhotos).toHaveAttribute('src', /angie-sobre-mi\.jpg/);
  });

  test('mobile: should show both sections in mobile nav', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);
    
    // Open mobile menu
    await page.locator('#mobile-menu-btn').click();
    
    // Check nav links
    const nav = page.locator('#nav');
    await expect(nav.locator('a[href="#obras"]')).toBeVisible();
    await expect(nav.locator('a[href="#proyectos"]')).toBeVisible();
  });

  test('deep link to obra should work', async ({ page }) => {
    await page.goto(`${BASE_URL}#/obra/bano`);
    
    // Should show project view directly
    await expect(page.locator('#project-view')).toBeVisible();
    await expect(page.locator('.project-page-title')).toContainText('Interiorismo - Sanitario');
  });

  test('deep link to proyecto should work', async ({ page }) => {
    await page.goto(`${BASE_URL}#/proyecto/dormitorios`);
    
    // Should show project view directly
    await expect(page.locator('#project-view')).toBeVisible();
    await expect(page.locator('.project-page-title')).toContainText('Diseño de dormitorios');
  });

  test('browser back should work from obra detail', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Navigate to obra
    await page.locator('#obras .project-card').first().click();
    await expect(page.locator('#quick-view')).toBeVisible();
    await page.locator('.quick-view-full').click();
    await page.waitForTimeout(500);
    
    // Should be on detail page
    await expect(page).toHaveURL(/.*#\/obra\/bano/);
    
    // Go back
    await page.goBack();
    await page.waitForTimeout(500);
    
    // Should be back on main site
    await expect(page.locator('#obras')).toBeVisible();
  });

  test('should not use captioned image filenames in Obras section', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Get all image src attributes in Obras section
    const imageSrcs = await page.locator('#obras img').evaluateAll(imgs => 
      imgs.map(img => img.getAttribute('src') || '')
    );
    
    // Check that no image filename matches the caption pattern
    const captionPattern = /fachada|antes|despues/i;
    const captionedImages = imageSrcs.filter(src => {
      const filename = src.split('/').pop() || '';
      return captionPattern.test(filename);
    });
    
    expect(captionedImages).toHaveLength(0);
  });

  test('should show bathroom activities', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await page.locator('#obras').scrollIntoViewIfNeeded();
    
    const banoCard = page.locator('#obras .project-card').first();
    
    // Check for activities text
    const activitiesText = await banoCard.locator('.project-activities').textContent();
    
    expect(activitiesText).toContain('Dirección de obra');
  });

  test('should show location for bathroom obra', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await page.locator('#obras').scrollIntoViewIfNeeded();
    
    const banoCard = page.locator('#obras .project-card').first();
    
    // Check that location is shown
    const cardText = await banoCard.textContent();
    expect(cardText).toContain('Ciudad de Mendoza');
  });

  test('mobile: images should be full-width and crisp at 390x844', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    
    await page.locator('#obras').scrollIntoViewIfNeeded();
    
    // Check bathroom image wrapper width
    const banoImageWrapper = page.locator('#obras .project-card').first().locator('.project-image-wrapper');
    const imageWrapperWidth = await banoImageWrapper.evaluate(el => el.offsetWidth);
    
    // Should be at least 340px wide
    expect(imageWrapperWidth).toBeGreaterThanOrEqual(340);
    
    // Check that image fills the wrapper
    const banoImage = banoImageWrapper.locator('img');
    const imageWidth = await banoImage.evaluate(el => el.offsetWidth);
    
    expect(imageWidth).toBeGreaterThanOrEqual(340);
  });

  test('should have Presupuesto section without prices', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check nav item
    const navPresupuesto = page.locator('nav a[href="#precios"]');
    await expect(navPresupuesto).toBeVisible();
    await expect(navPresupuesto).toContainText('Presupuesto');
    
    // Check section exists
    await page.locator('#precios').scrollIntoViewIfNeeded();
    await expect(page.locator('#precios')).toBeVisible();
    
    // Check section label
    await expect(page.locator('#precios .section-label')).toContainText('PRESUPUESTO');
    
    // Check WhatsApp button exists
    const whatsappBtn = page.locator('#precios a.btn-primary');
    await expect(whatsappBtn).toBeVisible();
    await expect(whatsappBtn).toContainText('Consultame por WhatsApp');
    
    // Verify no price placeholders or prices are shown
    const sectionText = await page.locator('#precios').textContent();
    expect(sectionText).not.toContain('$[PRECIO]');
    expect(sectionText).not.toContain('Desde $');
    expect(sectionText).not.toContain('precio-item');
  });
});
