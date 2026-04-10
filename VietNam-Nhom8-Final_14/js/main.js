/* ============================================================
   main.js v3 — Navbar, Reveal, Season Badge, Callout,
                Back-to-top, Lightbox, Drag scroll, Counter,
                Scroll Progress Bar
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Scroll Progress Bar ────────────────────────────────── */
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ── Hamburger ─────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.querySelector('.nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open);
    });
    navMenu.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => {
      navMenu.classList.remove('open'); hamburger.classList.remove('open');
    }));
    document.addEventListener('click', e => {
      if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.remove('open'); hamburger.classList.remove('open');
      }
    });
  }

  /* ── Navbar scroll shadow + region colour ──────────────── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });

    const sections = document.querySelectorAll('[data-region]');
    if (sections.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            navbar.classList.remove('region-home','region-bac','region-trung','region-nam');
            navbar.classList.add(`region-${e.target.dataset.region}`);
          }
        });
      }, { threshold: 0.25, rootMargin: '-68px 0px 0px 0px' });
      sections.forEach(s => io.observe(s));
    }
  }

  /* ── Scroll Reveal ─────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (revealEls.length) {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(el => ro.observe(el));
  }

  /* ── Callout Box reveal ─────────────────────────────────── */
  document.querySelectorAll('.callout-box').forEach(box => {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); co.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    co.observe(box);
  });

  /* ── Season Badge ───────────────────────────────────────── */
  const month = new Date().getMonth() + 1;
  const MONTH_NAMES = ['T.1','T.2','T.3','T.4','T.5','T.6','T.7','T.8','T.9','T.10','T.11','T.12'];
  document.querySelectorAll('.season-badge').forEach(b => {
    const months = (b.dataset.months || '').split(',').map(m => parseInt(m.trim(), 10)).filter(Boolean);
    if (!months.length) return;
    if (months.includes(month)) {
      b.textContent = '✓ Đang vào mùa đẹp';
      b.classList.add('is-season');
    } else {
      b.textContent = `Mùa đẹp: ${MONTH_NAMES[months[0]-1]}`;
      b.classList.add('off-season');
    }
  });

  /* ── Month bar highlight (current month) ────────────────── */
  document.querySelectorAll('.month-item').forEach(item => {
    if (parseInt(item.dataset.month) === month) {
      item.style.outline = '2px solid var(--gold)';
      item.style.outlineOffset = '2px';
    }
  });

  /* ── Parallax on hero bg ─────────────────────────────────── */
  const heroBg = document.querySelector('.hero-bg, .region-hero-bg');
  if (heroBg && window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
      heroBg.style.transform = `translateY(${window.scrollY * 0.22}px)`;
    }, { passive: true });
  }

  /* ── Counter animation ─────────────────────────────────── */
  function animateCounter(el, target, suffix = '') {
    const duration = 1600;
    const start = performance.now();
    const update = now => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(ease * target) + suffix;
      if (t < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }
  const counterEls = document.querySelectorAll('.stat-number[data-count]');
  if (counterEls.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el = e.target;
          animateCounter(el, parseInt(el.dataset.count), el.dataset.suffix || '');
          cio.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => cio.observe(el));
  }

  /* ── Back to Top ─────────────────────────────────────────── */
  const btt = document.getElementById('back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Lightbox ────────────────────────────────────────────── */
  const lightbox    = document.getElementById('lightbox');
  const lbImg       = document.getElementById('lb-img');
  const lbCaption   = document.getElementById('lb-caption');
  const lbClose     = document.getElementById('lb-close');
  const lbPrev      = document.getElementById('lb-prev');
  const lbNext      = document.getElementById('lb-next');

  if (lightbox && lbImg) {
    let gallery = [];
    let current = 0;

    function openLightbox(items, idx) {
      gallery = items; current = idx;
      showSlide(current);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    function showSlide(idx) {
      if (!gallery[idx]) return;
      lbImg.src = gallery[idx].src;
      lbImg.alt = gallery[idx].alt || '';
      if (lbCaption) lbCaption.textContent = gallery[idx].caption || gallery[idx].alt || '';
    }

    document.querySelectorAll('.gallery-item[data-src]').forEach(item => {
      item.addEventListener('click', () => {
        const container = item.closest('.detail-gallery');
        const items = container
          ? [...container.querySelectorAll('.gallery-item[data-src]')].map(i => ({
              src: i.dataset.src, alt: i.dataset.alt, caption: i.dataset.caption
            }))
          : [{ src: item.dataset.src, alt: item.dataset.alt, caption: item.dataset.caption }];
        const idx = container
          ? [...container.querySelectorAll('.gallery-item[data-src]')].indexOf(item)
          : 0;
        openLightbox(items, idx);
      });
    });

    document.querySelectorAll('.strip-item[data-src]').forEach(item => {
      item.addEventListener('click', () => {
        openLightbox([{ src: item.dataset.src, alt: item.dataset.alt, caption: item.dataset.caption }], 0);
      });
    });

    lbClose && lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    lbPrev && lbPrev.addEventListener('click', () => { current = (current - 1 + gallery.length) % gallery.length; showSlide(current); });
    lbNext && lbNext.addEventListener('click', () => { current = (current + 1) % gallery.length; showSlide(current); });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft')  { current = (current - 1 + gallery.length) % gallery.length; showSlide(current); }
      if (e.key === 'ArrowRight') { current = (current + 1) % gallery.length; showSlide(current); }
    });
  }

  /* ── Drag-scroll for photo strip ───────────────────────── */
  const strip = document.querySelector('.photo-strip-scroll');
  if (strip) {
    let isDown = false, startX, scrollLeft;
    strip.addEventListener('mousedown',  e => { isDown=true; strip.classList.add('grabbing'); startX=e.pageX-strip.offsetLeft; scrollLeft=strip.scrollLeft; });
    strip.addEventListener('mouseleave', () => { isDown=false; strip.classList.remove('grabbing'); });
    strip.addEventListener('mouseup',    () => { isDown=false; strip.classList.remove('grabbing'); });
    strip.addEventListener('mousemove',  e => { if(!isDown)return; e.preventDefault(); strip.scrollLeft = scrollLeft - (e.pageX-strip.offsetLeft-startX)*1.2; });
  }

  /* ── Active nav link ─────────────────────────────────────── */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === page || (page === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

});
