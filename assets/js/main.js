/* ============================================
   MAISON D'ÉLATIF — main.js
   Interactions, Store (Bag / Wishlist), Search & Validation
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATALOG = Array.isArray(window.MAISON_PRODUCTS) ? window.MAISON_PRODUCTS : [];
  const CATALOG_MAP = new Map(CATALOG.map(p => [Number(p.id), p]));

  const BAG_KEY = 'maison_bag_v1';
  const WISHLIST_KEY = 'maison_wishlist_v1';

  const safeRead = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const safeWrite = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / private mode errors
    }
  };

  const formatDA = (amount) => {
    const num = Number(amount) || 0;
    const parts = Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${parts}.00 DA`;
  };

  const escapeHtml = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const normalizeText = (str) => String(str ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // ── Global Toast ──
  const toast = document.getElementById('productToast');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer;

  const showToast = (msg = 'Article ajouté au panier.') => {
    if (!toast) return;
    if (toastMsg) toastMsg.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  };

  // ── Unified Overlay / Drawer Manager ──
  const drawerOverlay = document.getElementById('drawerOverlay');
  const menuBtn = document.getElementById('menuBtn');
  const navDrawer = document.getElementById('drawer');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');

  const searchOpenBtn = document.getElementById('searchOpenBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchCloseBtn = document.getElementById('searchCloseBtn');
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const searchResults = document.getElementById('searchResults');
  const searchMeta = document.getElementById('searchMeta');

  const wishlistOpenBtn = document.getElementById('wishlistOpenBtn');
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  const wishlistDrawerBody = document.getElementById('wishlistDrawerBody');
  const wishlistDrawerFooter = document.getElementById('wishlistDrawerFooter');
  const wishlistBadge = document.getElementById('wishlistBadge');

  const bagOpenBtn = document.getElementById('bagOpenBtn');
  const bagDrawer = document.getElementById('bagDrawer');
  const bagDrawerBody = document.getElementById('bagDrawerBody');
  const bagDrawerFooter = document.getElementById('bagDrawerFooter');
  const bagSubtotalEl = document.getElementById('bagSubtotal');
  const bagBadge = document.getElementById('bagBadge');

  const sizeGuideOverlay = document.getElementById('sizeGuideOverlay');

  let activePanel = null;
  let lastTrigger = null;

  const isAnyModalOpen = () => Boolean(activePanel || sizeGuideOverlay?.classList.contains('open'));

  const setTriggerExpanded = (btn, state) => {
    if (btn) btn.setAttribute('aria-expanded', state ? 'true' : 'false');
  };

  const closeAllPanels = (restoreFocus = true) => {
    menuBtn?.classList.remove('open');
    setTriggerExpanded(menuBtn, false);
    setTriggerExpanded(searchOpenBtn, false);
    setTriggerExpanded(wishlistOpenBtn, false);
    setTriggerExpanded(bagOpenBtn, false);

    [navDrawer, searchOverlay, wishlistDrawer, bagDrawer].forEach(panel => {
      if (!panel) return;
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
    });

    drawerOverlay?.classList.remove('open');
    if (!sizeGuideOverlay?.classList.contains('open')) {
      document.body.style.overflow = '';
    }

    const triggerToFocus = restoreFocus ? lastTrigger : null;
    activePanel = null;
    lastTrigger = null;
    if (triggerToFocus && typeof triggerToFocus.focus === 'function') {
      triggerToFocus.focus();
    }
  };

  const openPanel = (panel, triggerBtn, focusTarget = null) => {
    if (!panel) return;
    if (activePanel === panel) {
      closeAllPanels(true);
      return;
    }

    closeAllPanels(false);
    activePanel = panel;
    lastTrigger = triggerBtn || document.activeElement;

    if (panel === navDrawer) menuBtn?.classList.add('open');
    setTriggerExpanded(triggerBtn, true);

    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    drawerOverlay?.classList.add('open');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      const target = focusTarget || panel.querySelector('button, input, a');
      if (target && typeof target.focus === 'function') target.focus();
    });
  };

  menuBtn?.addEventListener('click', () => openPanel(navDrawer, menuBtn, drawerCloseBtn));
  drawerCloseBtn?.addEventListener('click', () => closeAllPanels(true));
  navDrawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeAllPanels(false)));

  searchOpenBtn?.addEventListener('click', () => {
    renderSearchResults(searchInput?.value || '');
    openPanel(searchOverlay, searchOpenBtn, searchInput);
  });
  searchCloseBtn?.addEventListener('click', () => closeAllPanels(true));

  wishlistOpenBtn?.addEventListener('click', () => {
    renderWishlistDrawer();
    openPanel(wishlistDrawer, wishlistOpenBtn);
  });

  bagOpenBtn?.addEventListener('click', () => {
    renderBagDrawer();
    openPanel(bagDrawer, bagOpenBtn);
  });

  document.querySelectorAll('[data-close-panel]').forEach(btn => {
    btn.addEventListener('click', () => closeAllPanels(true));
  });

  drawerOverlay?.addEventListener('click', () => closeAllPanels(true));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activePanel) {
      e.preventDefault();
      closeAllPanels(true);
    }
  });

  // ── Bag & Wishlist State (localStorage) ──
  let bag = safeRead(BAG_KEY, []);
  let wishlist = safeRead(WISHLIST_KEY, []);

  // Sanitize persisted entries against current catalog
  if (CATALOG.length) {
    bag = bag.filter(item => CATALOG_MAP.has(Number(item.id)) && Number(item.qty) > 0);
    wishlist = [...new Set(wishlist.map(Number).filter(id => CATALOG_MAP.has(id)))];
  }

  const pulseBadge = (el) => {
    if (!el || el.hidden || prefersReducedMotion) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  };

  const updateBadges = (animateTarget = null) => {
    const bagCount = bag.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    if (bagBadge) {
      bagBadge.textContent = String(bagCount);
      bagBadge.hidden = bagCount === 0;
      if (animateTarget === 'bag') pulseBadge(bagBadge);
    }

    const wishCount = wishlist.length;
    if (wishlistBadge) {
      wishlistBadge.textContent = String(wishCount);
      wishlistBadge.hidden = wishCount === 0;
      if (animateTarget === 'wishlist') pulseBadge(wishlistBadge);
    }
  };

  const syncWishlistButtons = () => {
    document.querySelectorAll('[data-wishlist-toggle]').forEach(btn => {
      const id = Number(btn.dataset.wishlistToggle);
      const isActive = wishlist.includes(id);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      const labelSpan = btn.querySelector('.product-wishlist-btn__text');
      if (labelSpan) {
        labelSpan.textContent = isActive ? 'Saved in Wishlist' : 'Add To Wishlist';
      }
    });
  };

  const toggleWishlist = (productId) => {
    const id = Number(productId);
    if (!CATALOG_MAP.has(id)) return;
    const exists = wishlist.includes(id);
    if (exists) {
      wishlist = wishlist.filter(item => item !== id);
      showToast('Retiré de la liste de souhaits.');
    } else {
      wishlist = [...wishlist, id];
      showToast('Ajouté à votre liste de souhaits.');
    }
    safeWrite(WISHLIST_KEY, wishlist);
    updateBadges(exists ? null : 'wishlist');
    syncWishlistButtons();
    if (activePanel === wishlistDrawer) renderWishlistDrawer();
  };

  const addToBag = (productId, size) => {
    const id = Number(productId);
    const product = CATALOG_MAP.get(id);
    if (!product) return;

    const existing = bag.find(item => Number(item.id) === id && item.size === size);
    if (existing) {
      existing.qty += 1;
    } else {
      bag.push({ id, size, qty: 1 });
    }
    safeWrite(BAG_KEY, bag);
    updateBadges('bag');
    renderBagDrawer();
  };

  const updateBagQty = (productId, size, delta) => {
    const id = Number(productId);
    const idx = bag.findIndex(item => Number(item.id) === id && item.size === size);
    if (idx === -1) return;
    bag[idx].qty += delta;
    if (bag[idx].qty <= 0) {
      bag.splice(idx, 1);
    }
    safeWrite(BAG_KEY, bag);
    updateBadges();
    renderBagDrawer();
  };

  const removeBagItem = (productId, size) => {
    const id = Number(productId);
    bag = bag.filter(item => !(Number(item.id) === id && item.size === size));
    safeWrite(BAG_KEY, bag);
    updateBadges();
    renderBagDrawer();
  };

  const renderBagDrawer = () => {
    if (!bagDrawerBody) return;
    if (!bag.length) {
      bagDrawerBody.innerHTML = `
        <div class="side-drawer__empty">
          <p class="side-drawer__empty-title">Votre panier est vide</p>
          <p class="side-drawer__empty-text">Explorez la collection Jardin d'Amour et sélectionnez vos créations préférées.</p>
          <a href="tarifs.php" class="side-drawer__cta side-drawer__cta--ghost">Découvrir la collection</a>
        </div>
      `;
      if (bagDrawerFooter) bagDrawerFooter.hidden = true;
      return;
    }

    let subtotal = 0;
    const html = bag.map((item, idx) => {
      const p = CATALOG_MAP.get(Number(item.id));
      if (!p) return '';
      subtotal += (Number(p.price_num) || 0) * (Number(item.qty) || 1);
      return `
        <div class="drawer-item" style="--item-idx:${idx}">
          <a href="product.php?id=${p.id}" class="drawer-item__img">
            <img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.name)}">
          </a>
          <div class="drawer-item__info">
            <div>
              <div class="drawer-item__top">
                <a href="product.php?id=${p.id}" class="drawer-item__name">${escapeHtml(p.name)}</a>
                <button type="button" class="drawer-item__remove" data-bag-remove="${p.id}" data-size="${escapeHtml(item.size)}" aria-label="Retirer ${escapeHtml(p.name)}">Retirer</button>
              </div>
              <p class="drawer-item__meta">Taille ${escapeHtml(item.size)} · ${escapeHtml(p.color_label)}</p>
            </div>
            <div class="drawer-item__bottom">
              <div class="drawer-qty" aria-label="Quantité">
                <button type="button" data-bag-qty="-1" data-id="${p.id}" data-size="${escapeHtml(item.size)}" aria-label="Diminuer la quantité">−</button>
                <span>${Number(item.qty)}</span>
                <button type="button" data-bag-qty="1" data-id="${p.id}" data-size="${escapeHtml(item.size)}" aria-label="Augmenter la quantité">+</button>
              </div>
              <span class="drawer-item__price">${escapeHtml(p.price)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bagDrawerBody.innerHTML = html;
    if (bagSubtotalEl) bagSubtotalEl.textContent = formatDA(subtotal);
    if (bagDrawerFooter) bagDrawerFooter.hidden = false;
  };

  bagDrawerBody?.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-bag-qty]');
    if (qtyBtn) {
      updateBagQty(qtyBtn.dataset.id, qtyBtn.dataset.size, Number(qtyBtn.dataset.bagQty));
      return;
    }
    const removeBtn = e.target.closest('[data-bag-remove]');
    if (removeBtn) {
      removeBagItem(removeBtn.dataset.bagRemove, removeBtn.dataset.size);
    }
  });

  const renderWishlistDrawer = () => {
    if (!wishlistDrawerBody) return;
    if (!wishlist.length) {
      wishlistDrawerBody.innerHTML = `
        <div class="side-drawer__empty">
          <p class="side-drawer__empty-title">Votre liste est vide</p>
          <p class="side-drawer__empty-text">Enregistrez vos robes coups de cœur pour les retrouver facilement lors de votre essayage.</p>
          <a href="tarifs.php" class="side-drawer__cta side-drawer__cta--ghost">Explorer la collection</a>
        </div>
      `;
      if (wishlistDrawerFooter) wishlistDrawerFooter.hidden = true;
      return;
    }

    wishlistDrawerBody.innerHTML = wishlist.map((id, idx) => {
      const p = CATALOG_MAP.get(Number(id));
      if (!p) return '';
      return `
        <div class="drawer-item" style="--item-idx:${idx}">
          <a href="product.php?id=${p.id}" class="drawer-item__img">
            <img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.name)}">
          </a>
          <div class="drawer-item__info">
            <div>
              <div class="drawer-item__top">
                <a href="product.php?id=${p.id}" class="drawer-item__name">${escapeHtml(p.name)}</a>
                <button type="button" class="drawer-item__remove" data-wish-remove="${p.id}" aria-label="Retirer ${escapeHtml(p.name)}">Retirer</button>
              </div>
              <p class="drawer-item__meta">${escapeHtml(p.color_label)}</p>
            </div>
            <div class="drawer-item__bottom">
              <span class="drawer-item__price">${escapeHtml(p.price)}</span>
              <a href="product.php?id=${p.id}" class="drawer-item__action-link">Voir la robe</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (wishlistDrawerFooter) wishlistDrawerFooter.hidden = false;
  };

  wishlistDrawerBody?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-wish-remove]');
    if (removeBtn) {
      toggleWishlist(removeBtn.dataset.wishRemove);
    }
  });

  // Global delegation for card & product wishlist toggle buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wishlist-toggle]');
    if (!btn) return;
    e.preventDefault();
    toggleWishlist(btn.dataset.wishlistToggle);
  });

  // Initialize badges & active heart states on load
  updateBadges();
  syncWishlistButtons();

  // ── Search Overlay (instant filtering) ──
  const renderSearchResults = (query) => {
    if (!searchResults) return;
    const trimmed = query.trim();
    if (searchClearBtn) searchClearBtn.hidden = trimmed.length === 0;

    const normQuery = normalizeText(trimmed);
    const matches = !normQuery
      ? CATALOG
      : CATALOG.filter(p => {
          const haystack = normalizeText(`${p.name} ${p.color_label} ${p.short_desc} ${p.description}`);
          return haystack.includes(normQuery);
        });

    if (searchMeta) {
      if (!trimmed) {
        searchMeta.textContent = `Collection Jardin d'Amour — ${matches.length} créations`;
      } else {
        searchMeta.textContent = matches.length === 1
          ? `1 création trouvée pour « ${trimmed} »`
          : `${matches.length} créations trouvées pour « ${trimmed} »`;
      }
    }

    if (!matches.length) {
      searchResults.innerHTML = `
        <div class="search-empty">
          <p class="search-empty__title">Aucune création trouvée</p>
          <p class="search-empty__text">Essayez un autre mot-clé (ex. « Ivoire », « Velours », « Dentelle » ou « Royale »).</p>
        </div>
      `;
      return;
    }

    searchResults.innerHTML = matches.map((p, idx) => `
      <a href="product.php?id=${p.id}" class="search-result-card" style="--item-idx:${idx}">
        <div class="search-result-card__img">
          <img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.name)}" loading="lazy">
        </div>
        <p class="search-result-card__name">${escapeHtml(p.name)}</p>
        <p class="search-result-card__meta">${escapeHtml(p.color_label)} · ${escapeHtml(p.price)}</p>
      </a>
    `).join('');
  };

  searchInput?.addEventListener('input', (e) => renderSearchResults(e.target.value));
  searchClearBtn?.addEventListener('click', () => {
    if (!searchInput) return;
    searchInput.value = '';
    renderSearchResults('');
    searchInput.focus();
  });

  // ── Collection carousel ──
  const carousel = document.getElementById('collectionCarousel');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (carousel && prevBtn && nextBtn) {
    const scrollAmount = () => {
      const card = carousel.querySelector('.collection-card');
      if (!card) return 300;
      return card.offsetWidth + 24;
    };

    const updateButtons = () => {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth - 2;
      prevBtn.disabled = carousel.scrollLeft <= 2;
      nextBtn.disabled = carousel.scrollLeft >= maxScroll;
    };

    prevBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      carousel.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
    });

    carousel.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    updateButtons();
  }

  // ── Enhanced scroll reveal system (fail-safe) ──
  const revealSelectors = [
    '.reveal',
    '.reveal-fade-left',
    '.reveal-fade-right',
    '.reveal-scale',
    '.reveal-blur',
    '.clip-reveal',
    '.stagger-children',
    '.line-reveal'
  ];

  const allRevealElements = Array.from(document.querySelectorAll(revealSelectors.join(',')));

  if (allRevealElements.length) {
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      allRevealElements.forEach(el => el.classList.add('visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.01,
        rootMargin: '0px 0px 0px 0px'
      });

      allRevealElements.forEach(el => revealObserver.observe(el));

      // Fail-safe sweep so fast scrolls never leave elements above/in viewport hidden
      const sweepVisible = () => {
        const vh = window.innerHeight || 800;
        allRevealElements.forEach(el => {
          if (el.classList.contains('visible')) return;
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.98) {
            el.classList.add('visible');
            revealObserver.unobserve(el);
          }
        });
      };

      requestAnimationFrame(sweepVisible);
      window.addEventListener('scroll', sweepVisible, { passive: true });
      window.addEventListener('resize', sweepVisible, { passive: true });
    }
  }

  // ── Unified Scroll Engine: Header Glassmorphism, Progress Hairline & GPU Parallax ──
  const siteHeader = document.getElementById('siteHeader');
  const headerSpacer = document.getElementById('headerSpacer');
  const scrollProgress = document.getElementById('scrollProgress');
  const heroImg = document.querySelector('.hero-bridal__img');
  const ctaBg = document.querySelector('.cta-blur__bg');
  const headerScrollThreshold = 80;
  let scrollTicking = false;

  const desktopMQ = window.matchMedia('(min-width: 768px)');

  const handleScrollFrame = () => {
    const scrollY = window.scrollY;

    // 1. Sticky glassmorphism header
    if (siteHeader) {
      if (scrollY > headerScrollThreshold) {
        if (!siteHeader.classList.contains('scrolled')) {
          siteHeader.classList.add('scrolled');
          if (headerSpacer) headerSpacer.classList.add('active');
        }
      } else if (siteHeader.classList.contains('scrolled')) {
        siteHeader.classList.remove('scrolled');
        if (headerSpacer) headerSpacer.classList.remove('active');
      }
    }

    // 2. Hairline scroll progress indicator (GPU scaleX)
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }

    // 3. GPU-composited editorial parallax (desktop + reduced-motion safe)
    if (!prefersReducedMotion && desktopMQ.matches) {
      if (heroImg) {
        const rect = heroImg.parentElement?.getBoundingClientRect();
        if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
          const offset = Math.min(rect.height * 0.14, scrollY * 0.12);
          const scale = 1 + Math.min(0.04, scrollY * 0.00006);
          heroImg.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
          heroImg.style.setProperty('--parallax-scale', scale.toFixed(4));
        }
      }
      if (ctaBg) {
        const rect = ctaBg.parentElement?.getBoundingClientRect();
        if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
          const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
          const offset = (progress - 0.5) * 44;
          ctaBg.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
        }
      }
    } else {
      heroImg?.style.removeProperty('--parallax-y');
      heroImg?.style.removeProperty('--parallax-scale');
      ctaBg?.style.removeProperty('--parallax-y');
    }

    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(handleScrollFrame);
      scrollTicking = true;
    }
  }, { passive: true });
  handleScrollFrame();

  // ── Hero text split animation — Line Mask Reveal ──
  const heroEyebrow = document.querySelector('.hero-bridal__eyebrow');
  const heroCta = document.querySelector('.hero-bridal__cta');

  const splitTextLineMask = (element, baseDelay = 0) => {
    if (!element || prefersReducedMotion) return;
    const text = element.textContent.trim();
    element.textContent = '';
    element.setAttribute('aria-label', text);
    element.style.display = 'flex';
    element.style.flexWrap = 'wrap';
    element.style.justifyContent = 'center';
    element.style.gap = '0';

    const words = text.split(' ');
    let charIndex = 0;
    words.forEach((word, wIdx) => {
      const wordEl = document.createElement('span');
      wordEl.style.display = 'inline-flex';
      wordEl.style.whiteSpace = 'nowrap';

      [...word].forEach((char) => {
        const delay = baseDelay + charIndex * 0.045;
        charIndex += 1;

        const mask = document.createElement('span');
        mask.classList.add('hero-char__mask');

        const charSpan = document.createElement('span');
        charSpan.classList.add('hero-char');
        charSpan.textContent = char;
        charSpan.style.animationDelay = `${delay}s`;

        mask.appendChild(charSpan);
        wordEl.appendChild(mask);
      });

      element.appendChild(wordEl);

      if (wIdx < words.length - 1) {
        const space = document.createElement('span');
        space.style.display = 'inline-block';
        space.style.width = '0.35em';
        element.appendChild(space);
      }
    });
  };

  if (heroEyebrow || heroCta) {
    splitTextLineMask(heroEyebrow, 0.15);
    splitTextLineMask(heroCta, 0.65);
  }

  // ── Contact form validation, prefill & submission ──
  const form = document.getElementById('contactForm');
  if (form) {
    // Auto-prefill when coming from Bag drawer
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'bag' && bag.length) {
      const serviceSelect = document.getElementById('service');
      const messageField = document.getElementById('message');
      if (serviceSelect) {
        serviceSelect.value = "Essayage collection Jardin d'Amour";
      }
      if (messageField && !messageField.value.trim()) {
        const lines = bag.map(item => {
          const p = CATALOG_MAP.get(Number(item.id));
          return p ? `- ${p.name} (Taille ${item.size}, Qté : ${item.qty})` : '';
        }).filter(Boolean);
        if (lines.length) {
          messageField.value = `Bonjour,\n\nJe souhaite réserver un essayage pour les créations suivantes :\n${lines.join('\n')}\n`;
        }
      }
    }

    const validators = {
      prenom: (val) => val.trim().length >= 2 ? '' : 'Veuillez renseigner votre prénom.',
      nom: (val) => val.trim().length >= 2 ? '' : 'Veuillez renseigner votre nom.',
      email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Veuillez saisir une adresse email valide.',
      tel: (val) => {
        const trimmed = val.trim();
        if (!trimmed) return '';
        return /^[+\d\s().-]{8,20}$/.test(trimmed) ? '' : 'Veuillez saisir un numéro de téléphone valide.';
      },
    };

    const setFieldError = (field, message) => {
      const errorEl = document.getElementById(`${field.id}Error`);
      if (message) {
        field.classList.add('form-control--error');
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) errorEl.textContent = message;
      } else {
        field.classList.remove('form-control--error');
        field.removeAttribute('aria-invalid');
        if (errorEl) errorEl.textContent = '';
      }
    };

    Object.keys(validators).forEach(name => {
      const field = form.elements[name];
      if (!field) return;
      field.addEventListener('blur', () => {
        setFieldError(field, validators[name](field.value));
      });
      field.addEventListener('input', () => {
        if (field.classList.contains('form-control--error')) {
          setFieldError(field, validators[name](field.value));
        }
      });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const msgSuccess = document.getElementById('formSuccess');
      const msgError = document.getElementById('formError');

      let firstInvalid = null;
      Object.keys(validators).forEach(name => {
        const field = form.elements[name];
        if (!field) return;
        const err = validators[name](field.value);
        setFieldError(field, err);
        if (err && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (msgSuccess) msgSuccess.style.display = 'none';
        if (msgError) {
          msgError.textContent = 'Veuillez corriger les champs indiqués ci-dessus.';
          msgError.style.display = 'block';
        }
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Envoi en cours...';
      btn.disabled = true;
      if (msgSuccess) msgSuccess.style.display = 'none';
      if (msgError) msgError.style.display = 'none';

      try {
        const resp = await fetch('php/send-mail.php', {
          method: 'POST',
          body: new FormData(form)
        });
        const data = await resp.json();
        if (data.success) {
          if (msgSuccess) msgSuccess.style.display = 'block';
          form.reset();
        } else {
          throw new Error(data.message || 'Erreur lors de l\'envoi.');
        }
      } catch (err) {
        if (msgError) {
          msgError.textContent = err?.message && err.message !== 'Failed to fetch'
            ? err.message
            : 'Une erreur s\'est produite. Veuillez réessayer ou nous appeler directement.';
          msgError.style.display = 'block';
        }
      } finally {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  }

  // ── PRODUCT PAGE interactions ──
  const productPage = document.querySelector('.product-page');
  if (productPage) {
    const productId = Number(productPage.dataset.productId);

    // --- Image gallery ---
    const slides = document.querySelectorAll('.product-main-img__slide');
    const thumbs = document.querySelectorAll('.product-thumb');
    const dots = document.querySelectorAll('.product-dot');
    const prevImg = document.getElementById('imgPrev');
    const nextImg = document.getElementById('imgNext');
    const thumbUp = document.getElementById('thumbUp');
    const thumbDown = document.getElementById('thumbDown');
    const thumbStrip = document.getElementById('productThumbs');
    let currentIdx = 0;

    const showSlide = (idx) => {
      if (!slides.length) return;
      slides.forEach((s, i) => s.classList.toggle('product-main-img__slide--active', i === idx));
      thumbs.forEach((t, i) => t.classList.toggle('product-thumb--active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('product-dot--active', i === idx));
      currentIdx = idx;
    };

    thumbs.forEach((t, i) => t.addEventListener('click', () => showSlide(i)));
    dots.forEach((d, i) => d.addEventListener('click', () => showSlide(i)));

    prevImg?.addEventListener('click', () => {
      showSlide((currentIdx - 1 + slides.length) % slides.length);
    });
    nextImg?.addEventListener('click', () => {
      showSlide((currentIdx + 1) % slides.length);
    });

    thumbUp?.addEventListener('click', () => {
      thumbStrip?.scrollBy({ top: -100, behavior: 'smooth' });
    });
    thumbDown?.addEventListener('click', () => {
      thumbStrip?.scrollBy({ top: 100, behavior: 'smooth' });
    });

    // Keyboard navigation on main image (disabled when modals or inputs are active)
    document.addEventListener('keydown', (e) => {
      if (isAnyModalOpen()) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') showSlide((currentIdx - 1 + slides.length) % slides.length);
      if (e.key === 'ArrowRight') showSlide((currentIdx + 1) % slides.length);
    });

    // Touch swipe on main image
    const mainImgEl = document.getElementById('productMainImg');
    if (mainImgEl) {
      let touchStartX = 0;
      mainImgEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      mainImgEl.addEventListener('touchend', e => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) showSlide((currentIdx + 1) % slides.length);
          else showSlide((currentIdx - 1 + slides.length) % slides.length);
        }
      }, { passive: true });
    }

    // --- Size picker ---
    const sizeBtns = document.querySelectorAll('.product-size:not(.product-size--unavailable)');
    const sizeLabel = document.getElementById('sizeLabel');

    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => {
          b.classList.remove('product-size--selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('product-size--selected');
        btn.setAttribute('aria-pressed', 'true');
        if (sizeLabel) sizeLabel.textContent = btn.dataset.size;
      });
    });

    // --- Add to bag ---
    const addBtn = document.getElementById('addToCartBtn');
    addBtn?.addEventListener('click', () => {
      const selectedSize = document.querySelector('.product-size--selected');
      if (!selectedSize) {
        showToast('Veuillez sélectionner une taille.');
        const sizesEl = document.getElementById('productSizes');
        if (sizesEl) {
          sizesEl.classList.remove('shake');
          void sizesEl.offsetWidth;
          sizesEl.classList.add('shake');
          setTimeout(() => sizesEl.classList.remove('shake'), 500);
        }
        return;
      }

      addToBag(productId, selectedSize.dataset.size);
      showToast(`Taille ${selectedSize.dataset.size} — ajouté au panier.`);
      openPanel(bagDrawer, bagOpenBtn);
    });

    // --- Size guide modal ---
    const sizeGuideBtn = document.getElementById('sizeGuideBtn');
    const sizeGuideClose = document.getElementById('sizeGuideClose');

    const openSizeGuide = (e) => {
      e?.preventDefault();
      if (!sizeGuideOverlay) return;
      closeAllPanels(false);
      sizeGuideOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => sizeGuideClose?.focus());
    };

    const closeSizeGuide = () => {
      if (!sizeGuideOverlay?.classList.contains('open')) return;
      sizeGuideOverlay.classList.remove('open');
      document.body.style.overflow = '';
      sizeGuideBtn?.focus();
    };

    sizeGuideBtn?.addEventListener('click', openSizeGuide);
    sizeGuideClose?.addEventListener('click', closeSizeGuide);
    sizeGuideOverlay?.addEventListener('click', (e) => {
      if (e.target === sizeGuideOverlay) closeSizeGuide();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sizeGuideOverlay?.classList.contains('open')) {
        e.preventDefault();
        closeSizeGuide();
      }
    });
  }
});
