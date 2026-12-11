// Runs first (in <head>): picks the theme before the page paints, and follows the parent page when embedded.
(function(){var d=document.documentElement;try{if(window.top!==window)d.classList.add('embedded')}catch(e){d.classList.add('embedded')}var t=null;try{t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('theme')}catch(e){}d.dataset.theme=(t==='light'||t==='dark')?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');addEventListener('message',function(e){if(e.data&&e.data.theme)d.dataset.theme=e.data.theme})})();
// When shown inside the Home page, say when this page is ready so the loading skeleton can go away.
(function () {
  if (window.top === window) return;
  document.addEventListener('DOMContentLoaded', function () {
    requestAnimationFrame(function () { try { parent.postMessage({ ready: true }, '*'); } catch (e) {} });
  });
})();
