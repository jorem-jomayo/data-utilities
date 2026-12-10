// Runs first (in <head>): sets the theme and Liquid Glass level before the page paints, so there is no flash.
  // set theme + glass before first paint (no flash)
  (function () {
    var d = document.documentElement, mode = 'auto', g = 0.5;
    try {
      var v = localStorage.getItem('theme');
      if (v === 'light' || v === 'dark' || v === 'auto') mode = v; else if (v === 'dim') mode = 'dark';
      var s = localStorage.getItem('glass'); if (s !== null && !isNaN(+s)) g = Math.min(1, Math.max(0, +s));
    } catch (e) {}
    d.dataset.theme = mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
    d.style.setProperty('--g', g);
  })();
