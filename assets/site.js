// Concrete World — motion and small enhancements. The page reads fine without this file.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var WHATSAPP_NUMBER = '918660775309';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Mobile menu ----------
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  // ---------- Quote form -> WhatsApp ----------
  // AUDIT FIX [2.4 / UX 1.3, 1.5, 5.2, 7.3]: specific, visible form errors
  var form = document.getElementById('quote-form');
  if (form) {
    var field = function (id) { return document.getElementById(id); };
    var setErr = function (id, msg) {
      var input = field(id), out = field(id + '-err');
      if (!input || !out) return;
      if (msg) { out.textContent = msg; out.hidden = false; input.setAttribute('aria-invalid', 'true'); }
      else { out.textContent = ''; out.hidden = true; input.removeAttribute('aria-invalid'); }
    };
    var cleanPhone = function (raw) {
      var d = raw.replace(/\D/g, '');
      if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
      else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
      return /^[6-9]\d{9}$/.test(d) ? d : '';
    };
    ['q-name', 'q-phone'].forEach(function (id) {
      var el = field(id);
      if (el) el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setErr(id, ''); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { var el = field(id); return el ? el.value.trim() : ''; };
      var name = v('q-name'), rawPhone = v('q-phone'), cat = v('q-category'), details = v('q-details');
      var phone = cleanPhone(rawPhone), first = null;
      if (!name) { setErr('q-name', 'Please enter your name.'); first = first || 'q-name'; } else setErr('q-name', '');
      if (!rawPhone) { setErr('q-phone', 'Please enter your mobile number.'); first = first || 'q-phone'; }
      else if (!phone) { setErr('q-phone', 'Please enter a 10-digit mobile number, like 98450 12345.'); first = first || 'q-phone'; }
      else setErr('q-phone', '');
      if (first) { field(first).focus(); return; }
      var lines = ['Namaste Concrete World, I would like a quote.', '', 'Name: ' + name, 'Phone: ' + phone];
      if (cat) lines.push('Category: ' + cat);
      if (details) lines.push('Details: ' + details);
      window.location.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    });
  }

  // AUDIT FIX [9.1]: Google Maps loads only when the visitor asks for it
  var mapBox = document.querySelector('.map[data-map-src]');
  if (mapBox) {
    var loadBtn = mapBox.querySelector('.map-load');
    if (loadBtn) loadBtn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = 'Map showing Concrete World on Bagalkot Road, Aminagad';
      f.src = mapBox.getAttribute('data-map-src');
      f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      f.setAttribute('allowfullscreen', '');
      mapBox.replaceChildren(f);
      f.focus();
    });
  }

  // AUDIT FIX [2.2 / UX 2.1]: highlight the section you are reading in the main nav
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = byId[en.target.id]; if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var sec = document.getElementById(id); if (sec) spy.observe(sec); });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  // ---------- Reveal on scroll (staggered within each group) ----------
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var groups = new Map();
  items.forEach(function (el) {
    var p = el.parentElement, i = groups.get(p) || 0;
    el.style.setProperty('--d', (Math.min(i, 6) * 0.08) + 's');
    groups.set(p, i + 1);
  });

  // ---------- Count-up numbers ----------
  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    var from = parseInt(el.getAttribute('data-from') || '0', 10);
    if (reduce || isNaN(to)) { el.textContent = String(to); return; }
    var start = null, dur = 1600;
    function tick(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / dur, 1);
      var e = 1 - Math.pow(1 - k, 4);
      el.textContent = String(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- Scroll-linked: progress bar, header, steps line, parallax ----------
  var bar = document.querySelector('.progress');
  var hdr = document.querySelector('.hdr');
  var steps = document.querySelector('.steps');
  var stepEls = steps ? steps.querySelectorAll('.step') : [];
  var frameImg = document.querySelector('.frame img');
  var frame = document.querySelector('.frame');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var sy = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.setProperty('--p', max > 0 ? (sy / max).toFixed(4) : '0');
    if (hdr) hdr.classList.toggle('solid', sy > 40);

    if (steps) {
      var r = steps.getBoundingClientRect();
      var p = Math.min(Math.max((vh * 0.75 - r.top) / (r.height + vh * 0.25), 0), 1);
      steps.style.setProperty('--sp', reduce ? '1' : p.toFixed(3));
      stepEls.forEach(function (s, i) { s.classList.toggle('on', reduce || p >= (i / stepEls.length) + 0.05); });
    }
    if (frameImg && frame && !reduce) {
      var fr = frame.getBoundingClientRect();
      if (fr.bottom > 0 && fr.top < vh) {
        var c = (fr.top + fr.height / 2 - vh / 2) / vh; // -1..1
        frameImg.style.setProperty('--py', (c * -8).toFixed(2) + '%');
      }
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Light / dark theme toggle
  var themeBtn = document.querySelector('.theme-btn');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#F5F3EE' : '#0E0F10');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      themeBtn.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
    }
  }
  applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('cw-theme', next); } catch (e) {}
      if (document.startViewTransition && !reduce) {
        var r = themeBtn.getBoundingClientRect();
        var x = r.left + r.width / 2, y = r.top + r.height / 2;
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        var vt = document.startViewTransition(function () { applyTheme(next); });
        vt.ready.then(function () {
          document.documentElement.animate(
            { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(function () {});
      } else {
        var root = document.documentElement;
        if (!reduce) root.classList.add('theme-fade');
        applyTheme(next);
        setTimeout(function () { root.classList.remove('theme-fade'); }, 600);
      }
    });
  }
  var schemeMq = window.matchMedia('(prefers-color-scheme: light)');
  var onScheme = function (e) {
    var saved = null;
    try { saved = localStorage.getItem('cw-theme'); } catch (err) {}
    if (saved !== 'light' && saved !== 'dark') applyTheme(e.matches ? 'light' : 'dark');
  };
  if (schemeMq.addEventListener) schemeMq.addEventListener('change', onScheme);

  if (reduce || !finePointer) return;

  // ---------- Spotlight that follows the cursor on tiles ----------
  document.querySelectorAll('.tile').forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // ---------- 3D tilt of the hero drawing ----------
  var visual = document.querySelector('.visual');
  var hero = document.querySelector('.hero');
  if (visual && hero) {
    var raf = 0;
    hero.addEventListener('pointermove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        visual.style.transform = 'perspective(1000px) rotateY(' + (dx * 14).toFixed(2) + 'deg) rotateX(' + (dy * -14).toFixed(2) + 'deg)';
      });
    });
    hero.addEventListener('pointerleave', function () { visual.style.transform = ''; });
  }

  // ---------- Magnetic buttons ----------
  document.querySelectorAll('.hero-actions .btn, .cta-big .btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.transform = 'translate(' + (dx * 0.18).toFixed(1) + 'px,' + (dy * 0.25).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
})();
