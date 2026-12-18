// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const nav = document.getElementById('nav');

if (mobileMenuBtn && nav) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        nav.classList.toggle('active');
    });
    
    // Close mobile menu when clicking on a nav link
    const navLinks = nav.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('active');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('active');
        }
    });
}

// Header scroll effect
const header = document.getElementById('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 2px 8px rgba(47, 74, 99, 0.08)';
    } else {
        header.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

// Contact Form Handler
const contactForm = document.getElementById('contacto-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('email').value;
        const mensaje = document.getElementById('mensaje').value;
        
        // Create WhatsApp message
        const whatsappMessage = `Hola Angie, soy ${nombre}.%0A%0A${mensaje}%0A%0AMi email es: ${email}`;
        const whatsappUrl = `https://wa.me/542617685148?text=${whatsappMessage}`;
        
        // Open WhatsApp
        window.open(whatsappUrl, '_blank');
        
        // Show confirmation
        alert('Te voy a redirigir a WhatsApp para enviar tu consulta.');
        
        // Reset form
        contactForm.reset();
    });
}

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        
        // Don't prevent default for just "#"
        if (href === '#') return;
        
        // Don't prevent default for project routes
        if (href.startsWith('#/obra/') || href.startsWith('#/proyecto/') || href.startsWith('#/actividad/')) return;
        
        e.preventDefault();

        // Update hash so SPA routing can leave project/activity views.
        // route() then shows the main site and smooth-scrolls to the section.
        if (window.location.hash !== href) {
            window.location.hash = href;
            return;
        }
        
        const target = document.querySelector(href);
        if (target) {
            const headerHeight = header.offsetHeight;
            const targetPosition = target.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Add loading animation for images
document.addEventListener('DOMContentLoaded', () => {
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        img.addEventListener('load', () => {
            img.style.opacity = '0';
            setTimeout(() => {
                img.style.transition = 'opacity 0.3s';
                img.style.opacity = '1';
            }, 50);
        });
    });
});

// Project data store
const projectsData = {};

// Activities data store
const activitiesData = {
    'reorganizacion-espacio': {
        slug: 'reorganizacion-espacio',
        name: 'Reorganización del espacio',
        intro: 'Analizo y redistribuyo los espacios existentes para optimizar su funcionalidad y adaptarlos a nuevas necesidades.'
    },
    'diseno-mobiliario': {
        slug: 'diseno-mobiliario',
        name: 'Diseño de mobiliario',
        intro: 'Diseño muebles y amoblamientos a medida que se integran perfectamente con el espacio y su materialidad.'
    },
    'direccion-de-obra': {
        slug: 'direccion-de-obra',
        name: 'Dirección de obra',
        intro: 'Supervisé la correcta colocación de los artefactos y cerámicos. Y división de los espacios.'
    },
    'computo-materiales': {
        slug: 'computo-materiales',
        name: 'Cómputo de materiales',
        intro: 'M2 cerámicos, bocas, tomas, puntos. Litros de pintura. M³ de mezcla para revoque texturado.'
    },
    'proyecto': {
        slug: 'proyecto',
        name: 'Proyecto',
        intro: '[REEMPLAZAR: intro de Proyecto]'
    },
    'remodelaciones': {
        slug: 'remodelaciones',
        name: 'Remodelaciones',
        intro: '[REEMPLAZAR: intro de Remodelaciones]'
    },
    'amoblamiento': {
        slug: 'amoblamiento',
        name: 'Amoblamiento',
        intro: '[REEMPLAZAR: intro de Amoblamiento]'
    }
};

// Work-Activities join table (many-to-many relationship)
// Each entry describes what she did in that activity for that work
const workActivities = [
    { 
        workSlug: 'bano', 
        activitySlug: 'reorganizacion-espacio', 
        text: 'Zonificación del espacio: de unificado tradicional a sectorizado por diferentes usos. Ideal para adaptarlo a un grupo familiar y hacer un uso más dinámico.' 
    },
    { 
        workSlug: 'bano', 
        activitySlug: 'diseno-mobiliario', 
        text: 'Diseño compositivo y materialidad a usar: entre puertas, mesada, espejo, revestimientos, elección de grifería y adaptación de la antigua.' 
    },
    { 
        workSlug: 'bano', 
        activitySlug: 'direccion-de-obra', 
        text: 'Supervisé la correcta colocación de los artefactos y cerámicos. Y división de los espacios.' 
    },
    { 
        workSlug: 'bano', 
        activitySlug: 'computo-materiales', 
        text: 'M2 cerámicos, bocas, tomas, puntos. Litros de pintura. M³ de mezcla para revoque texturado.' 
    }
];

// Initialize project data from cards
document.querySelectorAll('.project-card').forEach(card => {
    const slug = card.dataset.slug;
    const coverImgEl = card.querySelector('.project-image-wrapper img');
    const coverImg = coverImgEl ? coverImgEl.src : '';
    
    projectsData[slug] = {
        slug,
        type: card.dataset.type || 'proyecto', // 'obra' or 'proyecto'
        title: card.dataset.title,
        category: card.dataset.category || card.querySelector('.project-location')?.textContent || '',
        location: card.dataset.location || '',
        description: card.dataset.description || card.querySelector('.project-description')?.textContent || '',
        gallery: JSON.parse(card.dataset.gallery || '[]'),
        design: card.dataset.design ? JSON.parse(card.dataset.design) : null,
        real: card.dataset.real ? JSON.parse(card.dataset.real) : null,
        coverImage: coverImg,
        isPlaceholder: card.classList.contains('project-card-en-obra')
    };
});

// Render activities grid
(() => {
    const activitiesGrid = document.getElementById('actividades-grid');
    if (!activitiesGrid) return;
    
    Object.values(activitiesData).forEach((activity, index) => {
        const card = document.createElement('article');
        card.className = 'actividad-card';
        card.dataset.slug = activity.slug;
        
        const icon = document.createElement('div');
        icon.className = 'actividad-icon';
        icon.textContent = (index + 1).toString();
        
        const title = document.createElement('h3');
        title.className = 'actividad-title';
        title.textContent = activity.name;
        
        const intro = document.createElement('p');
        intro.className = 'actividad-description';
        intro.textContent = activity.intro;
        
        // Find works for this activity from join table
        const relatedWorks = workActivities.filter(wa => wa.activitySlug === activity.slug);
        
        const worksLabel = document.createElement('p');
        worksLabel.className = 'actividad-works';
        worksLabel.textContent = relatedWorks.length > 0 
            ? 'Aplicada en:' 
            : '[REEMPLAZAR: obras donde la aplicó]';
        
        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(intro);
        card.appendChild(worksLabel);
        
        if (relatedWorks.length > 0) {
            const worksList = document.createElement('ul');
            worksList.className = 'actividad-works-list';
            
            relatedWorks.forEach(wa => {
                const work = projectsData[wa.workSlug];
                if (work) {
                    const li = document.createElement('li');
                    const link = document.createElement('a');
                    link.className = 'actividad-work-link';
                    link.href = `#/${work.type}/${wa.workSlug}`;
                    link.textContent = work.title;
                    li.appendChild(link);
                    worksList.appendChild(li);
                }
            });
            
            card.appendChild(worksList);
        }
        
        // Click handler for activity card
        card.addEventListener('click', (e) => {
            if (e.target.tagName !== 'A') {
                window.location.hash = `/actividad/${activity.slug}`;
            }
        });
        
        activitiesGrid.appendChild(card);
    });
})();

// Quick View Modal
(() => {
    const quickView = document.getElementById('quick-view');
    if (!quickView) return;
    
    const qvImage = quickView.querySelector('.quick-view-image');
    const qvTitle = quickView.querySelector('.quick-view-title');
    const qvCategory = quickView.querySelector('.quick-view-category');
    const qvDescription = quickView.querySelector('.quick-view-description');
    const qvFullBtn = quickView.querySelector('.quick-view-full');
    const qvCloseBtn = quickView.querySelector('.quick-view-close');
    const qvOverlay = quickView.querySelector('.quick-view-overlay');
    
    let currentSlug = '';
    let currentType = 'proyecto';
    
    const openQuickView = (card) => {
        const slug = card.dataset.slug;
        const project = projectsData[slug];
        if (!project) return;
        
        // Don't open quick view for placeholder projects
        if (project.isPlaceholder) return;
        
        currentSlug = slug;
        currentType = project.type;
        qvImage.src = project.coverImage;
        qvImage.alt = project.title;
        qvTitle.textContent = project.title;
        
        // Show category with location if location exists and is confirmed
        if (project.location && project.location !== '[UBICACIÓN — A CONFIRMAR]' && !project.location.includes('REEMPLAZAR')) {
            qvCategory.textContent = `${project.category} · ${project.location}`;
        } else {
            qvCategory.textContent = project.category;
        }
        
        qvDescription.textContent = project.description;
        
        quickView.hidden = false;
        document.body.style.overflow = 'hidden';
    };
    
    const closeQuickView = () => {
        quickView.hidden = true;
        document.body.style.overflow = '';
        currentSlug = '';
    };
    
    // Open quick view when clicking project card
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Don't open if clicking on a link that has its own action
            if (e.target.tagName === 'A' && e.target.href && !e.target.classList.contains('project-link')) {
                return;
            }
            e.preventDefault();
            openQuickView(card);
        });
    });
    
    // Navigate to full project page
    qvFullBtn.addEventListener('click', () => {
        // Capture values before closing
        const targetSlug = currentSlug;
        const targetType = currentType;
        closeQuickView();
        window.location.hash = `/${targetType}/${targetSlug}`;
    });
    
    // Close handlers
    qvCloseBtn.addEventListener('click', closeQuickView);
    qvOverlay.addEventListener('click', closeQuickView);
    
    // Keyboard handler
    document.addEventListener('keydown', (e) => {
        if (!quickView.hidden && e.key === 'Escape') {
            closeQuickView();
        }
    });
})();

// Project gallery lightbox
(() => {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    const stage = lb.querySelector('.lightbox-stage');
    const caption = lb.querySelector('.lightbox-caption');
    let items = [], idx = 0, title = '';

    const render = () => {
        stage.innerHTML = '';
        const src = items[idx];
        let el;
        if (/\.mp4$/i.test(src)) {
            el = document.createElement('video');
            el.src = src;
            el.controls = true;
            el.playsInline = true;
            el.preload = 'metadata';
            // Add poster frame
            const posterSrc = src.replace('.mp4', '-poster.jpg');
            el.poster = posterSrc;
            el.style.maxWidth = '100%';
            el.style.maxHeight = '100%';
        } else {
            el = document.createElement('img');
            el.src = src;
            el.alt = title;
        }
        stage.appendChild(el);
        caption.textContent = `${title} · ${idx + 1} / ${items.length}`;
        const multi = items.length > 1;
        lb.querySelector('.lightbox-prev').hidden = !multi;
        lb.querySelector('.lightbox-next').hidden = !multi;
    };

    window.openLightbox = (gallery, projectTitle, startIdx = 0) => {
        items = gallery;
        if (!items.length) return;
        title = projectTitle;
        idx = startIdx;
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        render();
    };

    const close = () => {
        lb.hidden = true;
        stage.innerHTML = '';
        document.body.style.overflow = '';
    };

    const step = (d) => {
        idx = (idx + d + items.length) % items.length;
        render();
    };

    // Lightbox controls
    lb.querySelector('.lightbox-close').addEventListener('click', close);
    lb.querySelector('.lightbox-prev').addEventListener('click', () => step(-1));
    lb.querySelector('.lightbox-next').addEventListener('click', () => step(1));
    
    // Click outside to close
    lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target === stage) {
            close();
        }
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
    });
})();

// SPA Router for project pages
(() => {
    const mainSections = document.querySelectorAll('section, header, footer');
    const projectView = document.getElementById('project-view');
    const projectContent = projectView.querySelector('.project-view-content');
    
    const showMainSite = () => {
        mainSections.forEach(section => section.hidden = false);
        projectView.hidden = true;
        activityView.hidden = true;
        document.title = 'Ángeles Arquitectura | Angie Serrano Squadrito - Arquitecta en Mendoza';
    };
    
    const activityView = document.getElementById('activity-view');
    const activityContent = activityView.querySelector('.activity-view-content');
    
    const showActivityPage = (slug) => {
        const activity = activitiesData[slug];
        if (!activity) {
            // 404 - go home
            window.location.hash = '';
            return;
        }
        
        mainSections.forEach(section => section.hidden = true);
        projectView.hidden = true;
        activityView.hidden = false;
        document.title = `${activity.name} | Ángeles Arquitectura`;
        
        let html = `
            <h1 class="activity-page-title">${activity.name}</h1>
            <p class="activity-page-description">${activity.intro}</p>
        `;
        
        // Find works for this activity from join table
        const relatedWorks = workActivities.filter(wa => wa.activitySlug === slug);
        
        if (relatedWorks.length > 0) {
            html += `
                <div class="activity-works-section">
                    <h3>Aplicada en estos proyectos:</h3>
                    <div class="activity-works-grid">
            `;
            
            relatedWorks.forEach(wa => {
                const work = projectsData[wa.workSlug];
                if (work) {
                    html += `
                        <a href="#/${work.type}/${wa.workSlug}" class="activity-work-card">
                            <h4>${work.title}</h4>
                            <p class="activity-work-text">${wa.text}</p>
                        </a>
                    `;
                }
            });
            
            html += `
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="activity-works-section">
                    <p class="activity-page-description">[REEMPLAZAR: obras donde la aplicó]</p>
                </div>
            `;
        }
        
        activityContent.innerHTML = html;
        window.scrollTo(0, 0);
    };
    
    const showProjectPage = (slug, type) => {
        const project = projectsData[slug];
        if (!project) {
            // 404 - go home
            window.location.hash = '';
            return;
        }
        
        mainSections.forEach(section => section.hidden = true);
        projectView.hidden = false;
        document.title = `${project.title} | Ángeles Arquitectura`;
        
        const buildGalleryViewer = (gallery, viewerId, titleLabel) => {
            const multi = gallery.length > 1;
            return `
                <div class="gallery-viewer" id="${viewerId}" data-title="${titleLabel.replace(/"/g, '&quot;')}">
                    <button type="button" class="gallery-viewer-nav gallery-viewer-prev" aria-label="Anterior"${multi ? '' : ' hidden'}>&lt;</button>
                    <div class="gallery-viewer-stage" role="button" tabindex="0" aria-label="Ampliar imagen"></div>
                    <button type="button" class="gallery-viewer-nav gallery-viewer-next" aria-label="Siguiente"${multi ? '' : ' hidden'}>&gt;</button>
                </div>
                <p class="gallery-viewer-meta" data-viewer-meta="${viewerId}"></p>
            `;
        };

        const mountGalleryViewer = (viewerId, gallery, titleLabel) => {
            const root = document.getElementById(viewerId);
            if (!root || !gallery.length) return;
            const stage = root.querySelector('.gallery-viewer-stage');
            const prevBtn = root.querySelector('.gallery-viewer-prev');
            const nextBtn = root.querySelector('.gallery-viewer-next');
            const meta = document.querySelector(`[data-viewer-meta="${viewerId}"]`);
            let idx = 0;

            const paint = () => {
                const src = gallery[idx];
                stage.innerHTML = '';
                if (/\.mp4$/i.test(src)) {
                    const video = document.createElement('video');
                    video.src = src;
                    video.controls = true;
                    video.playsInline = true;
                    video.preload = 'metadata';
                    video.poster = src.replace('.mp4', '-poster.jpg');
                    stage.appendChild(video);
                } else {
                    const img = document.createElement('img');
                    img.src = src;
                    img.alt = `${titleLabel} · ${idx + 1}`;
                    stage.appendChild(img);
                }
                if (meta) {
                    meta.textContent = gallery.length > 1
                        ? `${idx + 1} / ${gallery.length}`
                        : '';
                }
            };

            const step = (delta) => {
                idx = (idx + delta + gallery.length) % gallery.length;
                paint();
            };

            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                step(-1);
            });
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                step(1);
            });
            const openFull = () => window.openLightbox(gallery, titleLabel, idx);
            stage.addEventListener('click', openFull);
            stage.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openFull();
                }
            });
            paint();
        };

        // Build "Diseño → Resultado real" section if both design and real photos exist
        let designRealHTML = '';
        if (project.design && project.real) {
            designRealHTML = `
                <div class="project-comparison-section">
                    <h2 class="project-section-title">Diseño → Resultado real</h2>
                    <div class="project-comparison-grid">
                        <div class="project-comparison-column">
                            <h3 class="project-comparison-subtitle">Renders del diseño</h3>
                            ${buildGalleryViewer(project.design, 'gallery-viewer-design', `${project.title} - Diseño`)}
                        </div>
                        <div class="project-comparison-column">
                            <h3 class="project-comparison-subtitle">Fotos del resultado</h3>
                            ${buildGalleryViewer(project.real, 'gallery-viewer-real', `${project.title} - Resultado real`)}
                        </div>
                    </div>
                </div>
            `;
        }
        
        const backLink = type === 'obra' ? '#obras' : '#proyectos';
        const backText = type === 'obra' ? 'Volver a obras' : 'Volver a proyectos';
        
        projectContent.innerHTML = `
            <div class="project-hero">
                <img src="${project.coverImage}" alt="${project.title}" class="project-hero-image">
            </div>
            <div class="project-info">
                <h1 class="project-page-title">${project.title}</h1>
                <p class="project-page-category">${project.category}${project.location && project.location !== '[UBICACIÓN — A CONFIRMAR]' && !project.location.includes('REEMPLAZAR') ? ' · ' + project.location : ''}</p>
                <div class="project-page-description">
                    <p>${project.description}</p>
                </div>
            </div>
            ${designRealHTML}
            <div class="project-gallery-section">
                <h2 class="project-gallery-title">Galería completa</h2>
                ${buildGalleryViewer(project.gallery, 'gallery-viewer-main', project.title)}
            </div>
            <div class="project-back-link">
                <a href="${backLink}" class="btn btn-secondary">${backText}</a>
            </div>
        `;
        
        // Add activities section using join table
        const projectActivities = workActivities.filter(wa => wa.workSlug === slug);
        
        if (projectActivities.length > 0) {
            projectContent.innerHTML += `
                <div class="project-activities">
                    <h3>Actividades en este trabajo</h3>
                    <ul class="project-activities-list">
                        ${projectActivities.map(wa => {
                            const activity = activitiesData[wa.activitySlug];
                            if (!activity) return '';
                            return `
                                <li>
                                    <a href="#/actividad/${wa.activitySlug}" class="project-activity-link">
                                        <strong>${activity.name}</strong>
                                        <span class="project-activity-text">${wa.text}</span>
                                    </a>
                                </li>
                            `;
                        }).join('')}
                    </ul>
                </div>
            `;
        } else {
            projectContent.innerHTML += `
                <div class="project-activities">
                    <h3>Actividades en este trabajo</h3>
                    <p>[REEMPLAZAR: actividades de este trabajo]</p>
                </div>
            `;
        }
        
        projectView.querySelector('.project-back').href = backLink;
        projectView.querySelector('.project-back').textContent = `← ${backText}`;
        
        // Mount single-image viewers (main + comparison columns)
        setTimeout(() => {
            mountGalleryViewer('gallery-viewer-main', project.gallery, project.title);
            if (project.design && project.real) {
                mountGalleryViewer('gallery-viewer-design', project.design, `${project.title} - Diseño`);
                mountGalleryViewer('gallery-viewer-real', project.real, `${project.title} - Resultado real`);
            }
        }, 0);
        
        window.scrollTo(0, 0);
    };
    
    const route = () => {
        const hash = window.location.hash;
        
        if (hash.startsWith('#/obra/')) {
            const slug = hash.replace('#/obra/', '');
            showProjectPage(slug, 'obra');
        } else if (hash.startsWith('#/proyecto/')) {
            const slug = hash.replace('#/proyecto/', '');
            showProjectPage(slug, 'proyecto');
        } else if (hash.startsWith('#/actividad/')) {
            const slug = hash.replace('#/actividad/', '');
            showActivityPage(slug);
        } else {
            showMainSite();
            
            // Handle section scroll
            if (hash && hash.length > 1 && !hash.startsWith('#/')) {
                setTimeout(() => {
                    const target = document.querySelector(hash);
                    if (target) {
                        const headerHeight = header ? header.offsetHeight : 0;
                        const targetPosition = target.offsetTop - headerHeight;
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                }, 100);
            }
        }
    };
    
    // Handle hash changes
    window.addEventListener('hashchange', route);
    
    // Initial route
    route();
})();
