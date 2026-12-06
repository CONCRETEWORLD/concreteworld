// Concrete World — small progressive enhancements. The page works without this file.
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var WHATSAPP_NUMBER = '918660775309';

  // Mobile menu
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

  // Quote form: build a WhatsApp message from every field
  var form = document.getElementById('quote-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var name = v('q-name'), phone = v('q-phone'), cat = v('q-category'), details = v('q-details');
      if (!name || !phone) {
        (name ? document.getElementById('q-phone') : document.getElementById('q-name')).focus();
        return;
      }
      var lines = ['Namaste Concrete World, I would like a quote.', '', 'Name: ' + name, 'Phone: ' + phone];
      if (cat) lines.push('Category: ' + cat);
      if (details) lines.push('Details: ' + details);
      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      window.location.href = url;
    });
  }

  // Gentle reveal as sections scroll into view
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Keep the footer year current
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
