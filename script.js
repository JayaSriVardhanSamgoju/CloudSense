/* =========================================================
   Cirrus — script.js
   Vanilla JS, modular IIFEs, zero dependencies.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Theme ---------- */
  (function theme() {
    const root = document.documentElement;
    const btn = document.getElementById('themeToggle');
    const urlTheme = new URLSearchParams(location.search).get('theme');
    const stored = urlTheme || localStorage.getItem('cirrus-theme');
    const initial = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.setAttribute('data-theme', initial);
    btn?.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('cirrus-theme', next);
    });
  })();

  /* ---------- Sticky nav state ---------- */
  (function stickyNav() {
    const nav = document.getElementById('nav');
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  })();

  /* ---------- Mobile burger ---------- */
  (function burger() {
    const btn = document.getElementById('burger');
    const links = document.querySelector('.nav__links');
    if (!btn || !links) return;
    btn.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  })();

  /* ---------- Reveal on scroll + count-up + bars + chart ---------- */
  (function reveal() {
    const els = document.querySelectorAll('[data-reveal]');
    const counters = document.querySelectorAll('[data-count]');
    const bars = document.querySelectorAll('[data-bar]');

    const animateCount = (el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const target = +el.dataset.count;
      const prefix = el.dataset.prefix || '';
      const dur = 1600;
      const start = performance.now();
      const fmt = (n) => prefix + Math.round(n).toLocaleString('en-US');
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = +el.dataset.revealDelay || 0;
        setTimeout(() => el.classList.add('is-revealed'), delay);

        // counters within
        el.querySelectorAll('[data-count]').forEach(animateCount);
        // bars within
        el.querySelectorAll('[data-bar]').forEach((b) => { b.style.width = b.dataset.bar + '%'; });

        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    els.forEach((el) => io.observe(el));

    // Stragglers (counters/bars not nested under [data-reveal])
    counters.forEach((c) => { if (!c.closest('[data-reveal]')) animateCount(c); });
    bars.forEach((b) => { if (!b.closest('[data-reveal]')) b.style.width = b.dataset.bar + '%'; });
  })();

  /* ---------- Smooth anchor offset for sticky nav ---------- */
  (function smoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  })();

  /* ---------- Ripple ---------- */
  (function ripple() {
    document.querySelectorAll('.ripple').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const r = btn.getBoundingClientRect();
        const dot = document.createElement('span');
        dot.className = 'ripple-dot';
        const size = Math.max(r.width, r.height);
        dot.style.width = dot.style.height = size + 'px';
        dot.style.left = (e.clientX - r.left - size / 2) + 'px';
        dot.style.top = (e.clientY - r.top - size / 2) + 'px';
        btn.appendChild(dot);
        setTimeout(() => dot.remove(), 600);
      });
    });
  })();

  /* ---------- Hero parallax ---------- */
  (function parallax() {
    const visual = document.querySelector('.hero__visual');
    const cards = document.querySelectorAll('.float-card');
    if (!visual || !cards.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    visual.addEventListener('mousemove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cards.forEach((c, i) => {
        const depth = (i + 1) * 6;
        c.style.translate = `${x * depth}px ${y * depth}px`;
      });
    });
    visual.addEventListener('mouseleave', () => {
      cards.forEach((c) => (c.style.translate = '0 0'));
    });
  })();

  /* ---------- Dashboard interactions ---------- */
  (function dashboard() {
    const root = document.getElementById('dashboard');
    if (!root) return;

    // line chart reveal
    const lineChart = root.querySelector('.line-chart');
    const donut = root.querySelector('.donut');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          lineChart?.classList.add('is-revealed');
          root.classList.add('is-revealed');
          io.disconnect();
        }
      });
    }, { threshold: 0.3 });
    io.observe(root);

    // provider tabs
    const tabs = root.querySelectorAll('.tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        root.classList.remove('is-aws', 'is-azure', 'is-gcp');
        root.classList.add('is-' + tab.dataset.provider);
      });
    });

    // recommendations feed
    const feed = document.getElementById('feedList');
    if (!feed) return;
    const items = [
      { icon: 'AI', cls: '', title: 'Right-size <em>db-prod-01</em> from r5.2xl → r5.xl', save: '$142/mo' },
      { icon: '!', cls: 'warn', title: 'Idle EC2 <em>i-0a3f9b</em> · stopped 11 days', save: '$89/mo' },
      { icon: '✓', cls: 'ok', title: 'Switch <em>backup-bucket</em> to S3 IA tier', save: '$54/mo' },
      { icon: 'AI', cls: '', title: 'Apply Savings Plan to <em>web-cluster</em>', save: '$312/mo' },
      { icon: '!', cls: 'warn', title: 'Unattached EBS volume <em>vol-7d2f</em> · 500GB', save: '$48/mo' },
      { icon: '✓', cls: 'ok', title: 'Schedule <em>staging-rds</em> off nights & weekends', save: '$176/mo' },
      { icon: 'AI', cls: '', title: 'Migrate <em>analytics-job</em> to Spot instances', save: '$224/mo' },
    ];
    let idx = 0;
    const MAX = 4;

    const render = () => {
      feed.innerHTML = '';
      for (let i = 0; i < MAX; i++) {
        const item = items[(idx + i) % items.length];
        const li = document.createElement('li');
        li.className = 'feed__row';
        li.style.animationDelay = (i * 80) + 'ms';
        li.innerHTML = `
          <div class="feed__icon ${item.cls}">${item.icon}</div>
          <div class="feed__title">${item.title}</div>
          <div class="feed__save">${item.save}</div>
          <button class="feed__action">Apply</button>
        `;
        feed.appendChild(li);
      }
    };
    render();

    // rotate feed every 4s once dashboard is visible
    let interval = null;
    const startCycle = () => {
      if (interval) return;
      interval = setInterval(() => { idx = (idx + 1) % items.length; render(); }, 4500);
    };
    const visIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) startCycle();
        else { clearInterval(interval); interval = null; }
      });
    }, { threshold: 0.1 });
    visIO.observe(root);

    // click "Apply" → fade row out
    feed.addEventListener('click', (e) => {
      if (!e.target.classList.contains('feed__action')) return;
      const row = e.target.closest('.feed__row');
      row.style.transition = 'opacity .3s, transform .3s';
      row.style.opacity = '0';
      row.style.transform = 'translateX(20px)';
      setTimeout(() => { idx = (idx + 1) % items.length; render(); }, 300);
    });
  })();

  /* ---------- Testimonial carousel ---------- */
  (function carousel() {
    const track = document.getElementById('carouselTrack');
    const dotsWrap = document.getElementById('carouselDots');
    const prev = document.getElementById('prevSlide');
    const next = document.getElementById('nextSlide');
    if (!track) return;

    const slides = track.children;
    const total = slides.length;
    let i = 0;

    // dots
    for (let n = 0; n < total; n++) {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Slide ' + (n + 1));
      b.addEventListener('click', () => go(n));
      dotsWrap.appendChild(b);
    }
    const dots = dotsWrap.children;

    const go = (n) => {
      i = (n + total) % total;
      track.style.transform = `translateX(${-i * 100}%)`;
      [...dots].forEach((d, k) => d.classList.toggle('is-active', k === i));
    };
    go(0);

    prev?.addEventListener('click', () => go(i - 1));
    next?.addEventListener('click', () => go(i + 1));

    // auto
    let auto = setInterval(() => go(i + 1), 6000);
    track.parentElement.addEventListener('mouseenter', () => clearInterval(auto));
    track.parentElement.addEventListener('mouseleave', () => { auto = setInterval(() => go(i + 1), 6000); });

    // swipe
    let sx = 0;
    track.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    });
  })();

  /* ---------- Pricing toggle ---------- */
  (function pricing() {
    const sw = document.getElementById('billingSwitch');
    if (!sw) return;
    const labels = document.querySelectorAll('.billing-toggle [data-billing]');
    const amounts = document.querySelectorAll('.plan__price .amount[data-monthly]');
    sw.addEventListener('click', () => {
      const annual = sw.classList.toggle('is-on');
      labels.forEach((l) => l.classList.toggle('is-active',
        (annual && l.dataset.billing === 'annual') ||
        (!annual && l.dataset.billing === 'monthly')
      ));
      amounts.forEach((a) => {
        a.style.opacity = '0';
        setTimeout(() => {
          a.textContent = annual ? a.dataset.annual : a.dataset.monthly;
          a.style.opacity = '1';
        }, 150);
      });
    });
    amounts.forEach((a) => { a.style.transition = 'opacity .15s'; });
  })();
})();
