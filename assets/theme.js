/* Reuse Luxe — theme scripts (no dependencies) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- drawer / search toggles ---------- */
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-drawer-open]');
    const close = e.target.closest('[data-drawer-close]');
    if (open) {
      const d = document.getElementById(open.dataset.drawerOpen);
      if (d) { d.classList.add('is-open'); document.body.classList.add('is-locked'); open.setAttribute('aria-expanded', 'true'); }
    }
    if (close) {
      const d = close.closest('.drawer, .facets');
      if (d) { d.classList.remove('is-open'); document.body.classList.remove('is-locked'); }
    }
    const search = e.target.closest('[data-search-toggle]');
    if (search) {
      const bar = document.getElementById('HeaderSearch');
      if (bar) {
        const opened = bar.classList.toggle('is-open');
        search.setAttribute('aria-expanded', String(opened));
        if (opened) bar.querySelector('input')?.focus();
      }
    }
    const facetsOpen = e.target.closest('[data-facets-open]');
    if (facetsOpen) { $('#Facets')?.classList.add('is-open'); document.body.classList.add('is-locked'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.drawer.is-open, .facets.is-open').forEach((d) => d.classList.remove('is-open'));
    document.body.classList.remove('is-locked');
  });

  /* ---------- carousel (scroll-snap + arrows) ---------- */
  const initCarousel = (root) => {
    const track = $('.carousel__track', root);
    const prev = $('.carousel__arrow--prev', root);
    const next = $('.carousel__arrow--next', root);
    if (!track) return;
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 24 : 300) * 2;
    const update = () => {
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  };

  /* ---------- hero slider ---------- */
  const initHero = (root) => {
    const track = $('.hero__track', root);
    const slides = $$('.hero__slide', root);
    const dots = $$('.hero__dot', root);
    if (!track || slides.length < 2) return;
    let i = 0;
    let timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translateX(${-100 * i}%)`;
      dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
      slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== i)));
    };
    const speed = Number(root.dataset.speed || 5) * 1000;
    const play = () => { if (root.dataset.autoplay === 'true') { clearInterval(timer); timer = setInterval(() => go(i + 1), speed); } };
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); play(); }));
    $('.hero__arrow--prev', root)?.addEventListener('click', () => { go(i - 1); play(); });
    $('.hero__arrow--next', root)?.addEventListener('click', () => { go(i + 1); play(); });
    let sx = 0;
    track.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { go(dx < 0 ? i + 1 : i - 1); play(); }
    });
    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', play);
    go(0); play();
  };

  /* ---------- tabs ---------- */
  const initTabs = (root) => {
    const btns = $$('[role="tab"]', root);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => {
        const on = x === b;
        x.setAttribute('aria-selected', String(on));
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    }));
  };

  /* ---------- product gallery ---------- */
  const initGallery = (root) => {
    const track = $('.gallery__track', root);
    const thumbs = $$('.gallery__thumb', root);
    const counter = $('.gallery__counter', root);
    if (!track) return;
    const total = track.children.length;
    const sync = () => {
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === idx));
      if (counter) counter.textContent = `${idx + 1} / ${total}`;
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => track.scrollTo({ left: track.clientWidth * k, behavior: 'smooth' })));
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    sync();
  };

  /* ---------- variant select (simple) ---------- */
  const initVariants = (root) => {
    const json = $('[data-variants]', root);
    if (!json) return;
    const variants = JSON.parse(json.textContent);
    const selects = $$('[data-option-index]', root);
    const idInput = $('input[name="id"]', root);
    const btn = $('[data-add-button]', root);
    const priceEl = $('[data-price]', root);
    const fmt = (c) => '¥' + Math.round(c / 100).toLocaleString('ja-JP');
    selects.forEach((s) => s.addEventListener('change', () => {
      const opts = selects.map((x) => x.value);
      const v = variants.find((x) => x.options.every((o, k) => o === opts[k]));
      if (!v) { if (btn) btn.disabled = true; return; }
      idInput.value = v.id;
      if (priceEl) priceEl.innerHTML = `${fmt(v.price)}<small>${priceEl.dataset.tax || ''}</small>`;
      if (btn) { btn.disabled = !v.available; btn.textContent = v.available ? btn.dataset.labelAdd : btn.dataset.labelSold; }
      const url = new URL(location.href); url.searchParams.set('variant', v.id); history.replaceState({}, '', url);
    }));
  };

  /* ---------- favorites (localStorage) ---------- */
  const FAV_KEY = 'rl_favorites';
  const getFav = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; } };
  const renderFav = () => {
    const list = getFav();
    $$('[data-fav]').forEach((b) => {
      const on = list.includes(b.dataset.fav);
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $$('[data-fav-count]').forEach((c) => { c.textContent = list.length; c.hidden = list.length === 0; });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    const list = getFav();
    const h = b.dataset.fav;
    const i = list.indexOf(h);
    i > -1 ? list.splice(i, 1) : list.unshift(h);
    localStorage.setItem(FAV_KEY, JSON.stringify(list.slice(0, 200)));
    renderFav();
  });

  /* favorites page: fetch product cards by handle */
  const initFavPage = async (root) => {
    const list = getFav();
    const grid = $('.product-grid', root);
    const empty = $('[data-fav-empty]', root);
    if (!list.length) { if (empty) empty.hidden = false; return; }
    const htmls = await Promise.all(list.map((h) =>
      fetch(`${window.routes.root}products/${h}?view=card`).then((r) => (r.ok ? r.text() : '')).catch(() => '')));
    grid.innerHTML = htmls.join('');
    renderFav();
  };

  /* ---------- quantity buttons ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-qty]');
    if (!b) return;
    const input = b.parentElement.querySelector('input');
    const v = Math.max(0, Number(input.value) + Number(b.dataset.qty));
    input.value = v;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  $$('[data-cart-autosubmit]').forEach((f) => f.addEventListener('change', () => f.submit()));

  /* ---------- sort select ---------- */
  $$('[data-sort]').forEach((s) => s.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('sort_by', s.value);
    url.searchParams.delete('page');
    location.href = url.toString();
  }));

  /* ---------- SP buy bar ---------- */
  const initBuybar = () => {
    const bar = $('.buybar');
    const target = $('[data-add-button]');
    if (!bar || !target || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([en]) => bar.classList.toggle('is-visible', !en.isIntersecting && en.boundingClientRect.top < 0))
      .observe(target);
  };

  /* ---------- reveal on scroll ---------- */
  const initReveal = () => {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach((el) => io.observe(el));
  };

  const init = (scope = document) => {
    $$('[data-carousel]', scope).forEach(initCarousel);
    $$('[data-hero]', scope).forEach(initHero);
    $$('[data-tabs]', scope).forEach(initTabs);
    $$('[data-gallery]', scope).forEach(initGallery);
    $$('[data-product-form]', scope).forEach(initVariants);
    $$('[data-favorites-page]', scope).forEach(initFavPage);
    renderFav();
    initReveal();
  };

  document.addEventListener('DOMContentLoaded', () => { init(); initBuybar(); });
  /* theme editor support */
  document.addEventListener('shopify:section:load', (e) => init(e.target));
})();
