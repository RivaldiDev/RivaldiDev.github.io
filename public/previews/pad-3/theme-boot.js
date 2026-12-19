// Applies the theme before the first paint, so nobody sees a flash of the wrong theme.
// It is a file (not an inline script) because the production CSP allows scripts from this origin only.
// The default (dark) must match DEFAULT in src/state/theme.ts.
(function () {
  var t = 'dark';
  try {
    var v = localStorage.getItem('site.theme');
    if (v === 'light' || v === 'dark' || v === 'system') t = v;
  } catch (e) {
    /* storage blocked: use the default */
  }
  var dark = t === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : t === 'dark';
  if (dark) document.documentElement.classList.add('dark');
})();
