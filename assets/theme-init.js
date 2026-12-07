// Applies the saved (or system) colour theme before first paint, so the page never flashes.
(function () {
  var t;
  try { t = localStorage.getItem('cw-theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t === 'light' ? '#F5F3EE' : '#0E0F10');
})();
