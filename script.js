/**
 * ELT 8214 Academic e-Portfolio — Shared Vanilla JavaScript
 * Features:
 * - Sticky header elevation & accessible mobile navigation drawer
 * - Local PDF collection renderer from documents.js (iframes, pop-out, download)
 * - Full-screen native <dialog> PDF lightbox viewer
 * - Curriculum Vitae PDF sync (iframe, pop-out, download)
 * - Category filtering & live search
 * - Reading progress bar & active TOC highlight (Reflections)
 * - Subtle scroll reveal animations (reduced-motion safe)
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     SVG Icon Helper (Safe DOM creation)
     ------------------------------------------------------------------------ */
  function createSvgIcon(paths, size) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(size || 16));
    svg.setAttribute('height', String(size || 16));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    paths.forEach((def) => {
      const el = document.createElementNS(svgNS, def.tag);
      Object.keys(def.attrs).forEach((k) => el.setAttribute(k, def.attrs[k]));
      svg.appendChild(el);
    });
    return svg;
  }

  const ICONS = {
    popout: () =>
      createSvgIcon(
        [
          { tag: 'path', attrs: { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' } },
          { tag: 'polyline', attrs: { points: '15 3 21 3 21 9' } },
          { tag: 'line', attrs: { x1: '10', y1: '14', x2: '21', y2: '3' } },
        ],
        15
      ),
    expand: () =>
      createSvgIcon(
        [
          { tag: 'polyline', attrs: { points: '15 3 21 3 21 9' } },
          { tag: 'polyline', attrs: { points: '9 21 3 21 3 15' } },
          { tag: 'line', attrs: { x1: '21', y1: '3', x2: '14', y2: '10' } },
          { tag: 'line', attrs: { x1: '3', y1: '21', x2: '10', y2: '14' } },
        ],
        15
      ),
    download: () =>
      createSvgIcon(
        [
          { tag: 'path', attrs: { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' } },
          { tag: 'polyline', attrs: { points: '7 10 12 15 17 10' } },
          { tag: 'line', attrs: { x1: '12', y1: '15', x2: '12', y2: '3' } },
        ],
        15
      ),
    doc: () =>
      createSvgIcon(
        [
          { tag: 'path', attrs: { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' } },
          { tag: 'polyline', attrs: { points: '14 2 14 8 20 8' } },
        ],
        15
      ),
  };

  /* ------------------------------------------------------------------------
     1. Sticky Header Elevation on Scroll
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onHeaderScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onHeaderScroll, { passive: true });
    onHeaderScroll();
  }

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const navClose = document.getElementById('navClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  if (navToggle && mobileDrawer && mobileBackdrop) {
    let lastFocusedElement = null;

    const openDrawer = () => {
      lastFocusedElement = document.activeElement;
      mobileDrawer.classList.add('is-open');
      mobileBackdrop.classList.add('is-open');
      mobileDrawer.setAttribute('aria-hidden', 'false');
      mobileBackdrop.setAttribute('aria-hidden', 'false');
      navToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (navClose) navClose.focus();
    };

    const closeDrawer = () => {
      mobileDrawer.classList.remove('is-open');
      mobileBackdrop.classList.remove('is-open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
      mobileBackdrop.setAttribute('aria-hidden', 'true');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    };

    navToggle.addEventListener('click', openDrawer);
    if (navClose) navClose.addEventListener('click', closeDrawer);
    mobileBackdrop.addEventListener('click', closeDrawer);

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Native <dialog> Full-Screen PDF Lightbox Viewer
     ------------------------------------------------------------------------ */
  const pdfDialog = document.getElementById('pdfLightboxDialog');
  const pdfDialogBadge = document.getElementById('pdfDialogBadge');
  const pdfDialogTitle = document.getElementById('pdfDialogTitle');
  const pdfDialogFrame = document.getElementById('pdfDialogFrame');
  const pdfDialogNote = document.getElementById('pdfDialogNote');
  const pdfDialogPopout = document.getElementById('pdfDialogPopout');
  const pdfDialogDownload = document.getElementById('pdfDialogDownload');
  const pdfDialogClose = document.getElementById('pdfDialogClose');

  function openPdfLightbox(docItem) {
    const previewUrl = encodeURI(docItem.previewPdfPath || docItem.pdfPath);
    const downloadUrl = encodeURI(docItem.downloadPath || docItem.pdfPath);

    if (!pdfDialog || typeof pdfDialog.showModal !== 'function') {
      window.open(previewUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (pdfDialogBadge) pdfDialogBadge.textContent = docItem.badgeText || `${docItem.tag} · ${docItem.categoryLabel}`;
    if (pdfDialogTitle) pdfDialogTitle.textContent = docItem.title || docItem.name;
    if (pdfDialogNote) {
      pdfDialogNote.textContent = docItem.noteText || 'Embedded Local PDF Viewer';
    }
    if (pdfDialogFrame) {
      pdfDialogFrame.setAttribute('src', `${previewUrl}#view=FitH`);
      pdfDialogFrame.setAttribute('title', `${docItem.title || docItem.name} — Full PDF Viewer`);
    }
    if (pdfDialogPopout) {
      pdfDialogPopout.setAttribute('href', previewUrl);
    }
    if (pdfDialogDownload) {
      const isPptxDownload = downloadUrl.toLowerCase().endsWith('.pptx');
      pdfDialogDownload.setAttribute('href', downloadUrl);
      pdfDialogDownload.setAttribute('download', docItem.downloadName || '');
      pdfDialogDownload.textContent = docItem.downloadLabel || (isPptxDownload ? 'Download PPTX' : 'Download PDF');
    }

    pdfDialog.showModal();
  }

  if (pdfDialog) {
    if (pdfDialogClose) {
      pdfDialogClose.addEventListener('click', () => pdfDialog.close());
    }

    // Light-dismiss backdrop click fallback
    pdfDialog.addEventListener('click', (event) => {
      if (event.target === pdfDialog) {
        pdfDialog.close();
      }
    });

    pdfDialog.addEventListener('close', () => {
      if (pdfDialogFrame) pdfDialogFrame.setAttribute('src', 'about:blank');
    });
  }

  /* ------------------------------------------------------------------------
     4. Local PDF Collection Renderer (Presentations & Class Outputs)
     ------------------------------------------------------------------------ */
  const docsRegistry = window.PORTFOLIO_DOCUMENTS;
  const pdfCollectionGrid = document.querySelector('[data-pdf-collection]');

  if (pdfCollectionGrid && docsRegistry) {
    const collectionKey = pdfCollectionGrid.dataset.pdfCollection;
    const entries = Array.isArray(docsRegistry[collectionKey]) ? docsRegistry[collectionKey] : [];

    // Update "All" filter count dynamically if present
    const allFilterBtn = document.querySelector('[data-filter="all"]');
    if (allFilterBtn && entries.length > 0) {
      const baseText = allFilterBtn.textContent.replace(/\s*\(\d+\)\s*$/, '').trim();
      allFilterBtn.textContent = `${baseText} (${entries.length})`;
    }

    const fragment = document.createDocumentFragment();

    entries.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'pdf-card reveal';
      article.setAttribute('data-filter-item', '');
      article.dataset.category = item.category || '';
      article.dataset.keywords = item.keywords || '';

      // Top Viewer Toolbar
      const toolbar = document.createElement('div');
      toolbar.className = 'pdf-toolbar';

      const label = document.createElement('div');
      label.className = 'pdf-toolbar__label';
      label.appendChild(ICONS.doc());
      const labelText = document.createElement('span');
      labelText.textContent = `${item.tag} · PDF Document`;
      label.appendChild(labelText);

      const toolbarActions = document.createElement('div');
      toolbarActions.className = 'pdf-toolbar__actions';

      const expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'pdf-icon-btn';
      expandBtn.setAttribute('aria-label', `Expand ${item.title} in larger viewer`);
      expandBtn.appendChild(ICONS.expand());
      const expandSpan = document.createElement('span');
      expandSpan.textContent = 'Expand';
      expandBtn.appendChild(expandSpan);
      expandBtn.addEventListener('click', () => openPdfLightbox(item));

      const popoutTop = document.createElement('a');
      popoutTop.className = 'pdf-icon-btn';
      popoutTop.href = item.pdfPath;
      popoutTop.target = '_blank';
      popoutTop.rel = 'noopener noreferrer';
      popoutTop.setAttribute('aria-label', `Pop out ${item.title} in a new browser tab`);
      popoutTop.appendChild(ICONS.popout());
      const popoutTopSpan = document.createElement('span');
      popoutTopSpan.textContent = 'Pop Out';
      popoutTop.appendChild(popoutTopSpan);

      toolbarActions.appendChild(expandBtn);
      toolbarActions.appendChild(popoutTop);
      toolbar.appendChild(label);
      toolbar.appendChild(toolbarActions);

      // Embedded Local PDF Iframe
      const frameWrap = document.createElement('div');
      frameWrap.className = 'pdf-frame-wrap';

      const iframe = document.createElement('iframe');
      iframe.className = 'pdf-frame';
      iframe.src = `${item.pdfPath}#view=FitH`;
      iframe.title = `${item.title} — Embedded PDF`;
      iframe.loading = 'lazy';
      frameWrap.appendChild(iframe);

      // Card Body
      const body = document.createElement('div');
      body.className = 'pdf-card__body';

      const meta = document.createElement('div');
      meta.className = 'card__meta';
      const badge = document.createElement('span');
      badge.className = `badge ${item.badgeClass || 'badge--mango'}`;
      badge.textContent = item.categoryLabel || 'PDF';
      const metaSpan = document.createElement('span');
      metaSpan.textContent = item.meta || 'Local PDF';
      meta.appendChild(badge);
      meta.appendChild(metaSpan);

      const title = document.createElement('h2');
      title.className = 'card__title';
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.className = 'card__desc';
      desc.textContent = item.description;

      // Bottom Actions: Pop Out + Download PDF
      const actions = document.createElement('div');
      actions.className = 'pdf-card__actions';

      const popoutBtn = document.createElement('a');
      popoutBtn.className = 'btn btn--green btn--sm';
      popoutBtn.href = encodeURI(item.pdfPath);
      popoutBtn.target = '_blank';
      popoutBtn.rel = 'noopener noreferrer';
      popoutBtn.appendChild(ICONS.popout());
      popoutBtn.appendChild(document.createTextNode('Open in New Tab'));

      const downloadBtn = document.createElement('a');
      downloadBtn.className = 'btn btn--outline btn--sm';
      downloadBtn.href = encodeURI(item.downloadPath || item.pdfPath);
      downloadBtn.setAttribute('download', item.downloadName || '');
      downloadBtn.appendChild(ICONS.download());
      downloadBtn.appendChild(
        document.createTextNode(
          (item.downloadPath || '').toLowerCase().endsWith('.pptx') ? 'Download PPTX' : 'Download PDF'
        )
      );

      actions.appendChild(popoutBtn);
      actions.appendChild(downloadBtn);

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(actions);

      article.appendChild(toolbar);
      article.appendChild(frameWrap);
      article.appendChild(body);
      fragment.appendChild(article);
    });

    pdfCollectionGrid.textContent = '';
    pdfCollectionGrid.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     5. Sync Curriculum Vitae PDF Links & Embedded Iframe from documents.js
     ------------------------------------------------------------------------ */
  if (docsRegistry && docsRegistry.curriculumVitae) {
    const cv = docsRegistry.curriculumVitae;
    document.querySelectorAll('[data-cv-iframe]').forEach((frame) => {
      frame.setAttribute('src', `${cv.pdfPath}#view=FitH`);
      frame.setAttribute('title', `${cv.title} — Embedded PDF`);
    });
    document.querySelectorAll('[data-cv-popout]').forEach((link) => {
      link.setAttribute('href', cv.pdfPath);
    });
    document.querySelectorAll('[data-cv-download]').forEach((link) => {
      link.setAttribute('href', cv.pdfPath);
      link.setAttribute('download', cv.downloadName || 'Curriculum-Vitae.pdf');
    });
  }

  /* ------------------------------------------------------------------------
     6. Category Filter & Live Search (Presentations, Outputs, Reflections)
     ------------------------------------------------------------------------ */
  const filterContainer = document.querySelector('[data-filter-container]');
  const filterGrid = document.querySelector('[data-filter-grid]');

  if (filterContainer && filterGrid) {
    const filterButtons = Array.from(filterContainer.querySelectorAll('[data-filter]'));
    const searchInput = filterContainer.querySelector('[data-search-input]');
    const items = Array.from(filterGrid.querySelectorAll('[data-filter-item]'));
    const emptyState = document.querySelector('[data-empty-state]');

    let activeCategory = 'all';
    let searchQuery = '';

    const applyFilters = () => {
      let visibleCount = 0;
      const query = searchQuery.trim().toLowerCase();

      items.forEach((item) => {
        const category = (item.dataset.category || '').toLowerCase();
        const keywords = (item.dataset.keywords || '').toLowerCase();
        const text = (item.textContent || '').toLowerCase();

        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        const matchesQuery = !query || keywords.includes(query) || text.includes(query);
        const shouldShow = matchesCategory && matchesQuery;

        item.classList.toggle('is-hidden', !shouldShow);
        if (shouldShow) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.classList.toggle('is-hidden', visibleCount > 0);
      }
    };

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        activeCategory = (button.dataset.filter || 'all').toLowerCase();
        filterButtons.forEach((btn) => {
          const isCurrent = btn === button;
          btn.classList.toggle('is-active', isCurrent);
          btn.setAttribute('aria-pressed', String(isCurrent));
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (event) => {
        searchQuery = event.target.value;
        applyFilters();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Animated Rotating Quote Showcase (Reflections & Synthesis)
     ------------------------------------------------------------------------ */
  const quoteShowcase = document.getElementById('quoteShowcase');
  const quoteContent = document.getElementById('quoteContent');
  const quoteTextEl = document.getElementById('quoteText');
  const quoteAuthorEl = document.getElementById('quoteAuthor');
  const quoteSourceEl = document.getElementById('quoteSource');
  const quotePrevBtn = document.getElementById('quotePrev');
  const quoteNextBtn = document.getElementById('quoteNext');
  const quoteCounterEl = document.getElementById('quoteCounter');
  const quoteDotsEl = document.getElementById('quoteDots');

  if (quoteShowcase && quoteContent && quoteTextEl) {
    const quotes =
      docsRegistry && Array.isArray(docsRegistry.reflectionQuotes) && docsRegistry.reflectionQuotes.length
        ? docsRegistry.reflectionQuotes
        : [
            {
              quote: quoteTextEl.textContent.trim(),
              author: quoteAuthorEl ? quoteAuthorEl.textContent.trim() : '',
              source: quoteSourceEl ? quoteSourceEl.textContent.trim() : '',
            },
          ];

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const AUTO_ROTATE_MS = 7000;
    const FADE_MS = reducedMotion ? 0 : 280;

    let currentIdx = 0;
    let autoTimer = null;
    let fadeTimer = null;
    const dotButtons = [];

    const formatNum = (n) => String(n).padStart(2, '0');

    const updateControls = () => {
      if (quoteCounterEl) {
        quoteCounterEl.textContent = `${formatNum(currentIdx + 1)} / ${formatNum(quotes.length)}`;
      }
      dotButtons.forEach((dot, idx) => {
        const isCurrent = idx === currentIdx;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
      });
    };

    const renderQuote = (nextIndex, isUserAction) => {
      const normalized = (nextIndex + quotes.length) % quotes.length;
      if (normalized === currentIdx && isUserAction) return;

      const applyContent = () => {
        const entry = quotes[normalized];
        quoteTextEl.textContent = entry.quote || '';
        if (quoteAuthorEl) quoteAuthorEl.textContent = entry.author || '';
        if (quoteSourceEl) quoteSourceEl.textContent = entry.source || '';
        currentIdx = normalized;
        updateControls();
        quoteContent.setAttribute('aria-live', isUserAction ? 'polite' : 'off');
      };

      if (fadeTimer) window.clearTimeout(fadeTimer);

      if (FADE_MS === 0) {
        applyContent();
        return;
      }

      // Fade only the quotation text/attribution; keep profile.jpg steadily visible
      quoteContent.classList.add('is-fading');

      fadeTimer = window.setTimeout(() => {
        applyContent();
        quoteContent.classList.remove('is-fading');
      }, FADE_MS);
    };

    // Build pagination indicator dots
    if (quoteDotsEl) {
      quoteDotsEl.textContent = '';
      quotes.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'quote-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Show quotation ${idx + 1} of ${quotes.length}`);
        dot.addEventListener('click', () => {
          renderQuote(idx, true);
          restartAutoRotate();
        });
        quoteDotsEl.appendChild(dot);
        dotButtons.push(dot);
      });
    }

    const stopAutoRotate = () => {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    const startAutoRotate = () => {
      stopAutoRotate();
      if (reducedMotion || quotes.length <= 1) return;
      autoTimer = window.setInterval(() => {
        renderQuote(currentIdx + 1, false);
      }, AUTO_ROTATE_MS);
    };

    const restartAutoRotate = () => {
      stopAutoRotate();
      startAutoRotate();
    };

    if (quotePrevBtn) {
      quotePrevBtn.addEventListener('click', () => {
        renderQuote(currentIdx - 1, true);
        restartAutoRotate();
      });
    }

    if (quoteNextBtn) {
      quoteNextBtn.addEventListener('click', () => {
        renderQuote(currentIdx + 1, true);
        restartAutoRotate();
      });
    }

    quoteShowcase.addEventListener('mouseenter', stopAutoRotate);
    quoteShowcase.addEventListener('mouseleave', startAutoRotate);
    quoteShowcase.addEventListener('focusin', stopAutoRotate);
    quoteShowcase.addEventListener('focusout', (event) => {
      if (!quoteShowcase.contains(event.relatedTarget)) {
        startAutoRotate();
      }
    });

    quoteShowcase.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        renderQuote(currentIdx - 1, true);
        restartAutoRotate();
      } else if (event.key === 'ArrowRight') {
        renderQuote(currentIdx + 1, true);
        restartAutoRotate();
      }
    });

    // Initialize first quote immediately without fade
    const first = quotes[0];
    quoteTextEl.textContent = first.quote || '';
    if (quoteAuthorEl) quoteAuthorEl.textContent = first.author || '';
    if (quoteSourceEl) quoteSourceEl.textContent = first.source || '';
    updateControls();
    startAutoRotate();
  }

  /* ------------------------------------------------------------------------
     8. Reflections Reading Progress Bar & Active TOC Highlight
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('readingProgress');
  if (progressBar) {
    const updateReadingProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
      progressBar.style.width = `${ratio}%`;
    };
    window.addEventListener('scroll', updateReadingProgress, { passive: true });
    window.addEventListener('resize', updateReadingProgress, { passive: true });
    updateReadingProgress();
  }

  const tocList = document.getElementById('tocList');
  if (tocList && 'IntersectionObserver' in window) {
    const tocLinks = Array.from(tocList.querySelectorAll('a[href^="#"]'));
    const sections = tocLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            tocLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );

    sections.forEach((section) => tocObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     8. Curriculum Vitae Print / Save as PDF Trigger
     ------------------------------------------------------------------------ */
  const printCvBtn = document.getElementById('printCvBtn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  /* ------------------------------------------------------------------------
     8B. Embedded Google Drive Folder List/Grid Toggle (All Workshop Files)
     ------------------------------------------------------------------------ */
  const workshopDriveFrame = document.getElementById('workshopDriveFrame');
  if (workshopDriveFrame) {
    const folderId = workshopDriveFrame.dataset.folderId;
    const driveViewButtons = Array.from(document.querySelectorAll('[data-drive-view]'));
    driveViewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.driveView === 'grid' ? 'grid' : 'list';
        workshopDriveFrame.setAttribute(
          'src',
          `https://drive.google.com/embeddedfolderview?id=${folderId}#${mode}`
        );
        driveViewButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Subtle Scroll Reveal Animations (Reduced-Motion & Tall-Element Safe)
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealNodes.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
    } else {
      document.documentElement.classList.add('js-reveal');

      const revealIfVisible = (node) => {
        const rect = node.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60 || rect.height > window.innerHeight * 0.8) {
          node.classList.add('is-visible');
          return true;
        }
        return false;
      };

      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: '0px 0px 80px 0px' }
      );

      revealNodes.forEach((node) => {
        if (!revealIfVisible(node)) {
          revealObserver.observe(node);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Footer Dynamic Year
     ------------------------------------------------------------------------ */
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = currentYear;
  });
})();
