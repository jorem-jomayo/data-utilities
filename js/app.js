// Home page behaviour: sidebar, routing (#tool-name), appearance popover, Liquid Glass slider.
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic = window.icon;
const slug = h => h.replace(/\.html$/, '');
const $ = id => document.getElementById(id);
const frame = $('frame'), title = $('title'), tag = $('tag'), root = document.documentElement;

// sidebar (colored icons) + tab bar on phones
$('nav').innerHTML =
  `<a data-s="home" href="#home" title="Home" aria-label="Home"><span class="ic" style="color:var(--teal)">${ic('home')}</span><span class="lb">Home</span></a>` +
  `<div class="sec">Tools</div>` +
  TOOLS.map(t => `<a data-s="${esc(slug(t.href))}" href="#${esc(slug(t.href))}" title="${esc(t.name)}" aria-label="${esc(t.name)}"><span class="ic" style="color:var(--${t.color})">${ic(t.icon)}</span><span class="lb">${esc(t.name)}</span></a>`).join('');

// home: tools list + get started
$('inside').innerHTML = TOOLS.map(t =>
  `<a class="row" href="#${esc(slug(t.href))}"><span class="sq" style="--c:var(--${t.color})">${ic(t.icon)}</span><span class="rt"><b>${esc(t.name)}</b><p>${esc(t.desc)}</p></span><span class="go">${ic('chevron')}</span></a>`
).join('');
$('start').setAttribute('href', '#' + slug(TOOLS[0].href));

// appearance: Auto / Light / Dark + Liquid Glass slider
const mq = matchMedia('(prefers-color-scheme: dark)');
const segBtns = document.querySelectorAll('#seg button');
let mode = 'auto';
try { const v = localStorage.getItem('theme'); if (v === 'light' || v === 'dark' || v === 'auto') mode = v; else if (v === 'dim') mode = 'dark'; } catch (e) {}
function applyTheme() {
  const t = mode === 'auto' ? (mq.matches ? 'dark' : 'light') : mode;
  root.dataset.theme = t;
  segBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.set === mode));
  try { frame.contentWindow.postMessage({ theme: t }, '*'); } catch (e) {}
}
segBtns.forEach(b => b.addEventListener('click', () => { mode = b.dataset.set; try { localStorage.setItem('theme', mode); } catch (e) {} applyTheme(); }));
mq.addEventListener('change', () => { if (mode === 'auto') applyTheme(); });
applyTheme();

const glass = $('glass');
glass.value = Math.round(parseFloat(getComputedStyle(root).getPropertyValue('--g') || .5) * 100);
glass.addEventListener('input', () => {
  root.style.setProperty('--g', glass.value / 100);
  try { localStorage.setItem('glass', glass.value / 100); } catch (e) {}
});

const pop = $('pop'), apBtn = $('apBtn');
function togglePop(open) { pop.hidden = !open; apBtn.setAttribute('aria-expanded', String(open)); }
apBtn.addEventListener('click', e => { e.stopPropagation(); togglePop(pop.hidden); });
document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target)) togglePop(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') togglePop(false); });

// skeleton while a tool loads: hidden when the tool says it is ready, when the frame loads, or after 10 s
let loadTimer;
function setLoading(on) {
  document.body.classList.toggle('loading', on);
  clearTimeout(loadTimer);
  if (on) loadTimer = setTimeout(() => setLoading(false), 10000);
}
const reveal = () => requestAnimationFrame(() => setLoading(false));
frame.addEventListener('load', () => { if (frame.getAttribute('src')) reveal(); });
addEventListener('message', e => { if (e.source === frame.contentWindow && e.data && e.data.ready) reveal(); });

// warm the cache with each tool's libraries while the browser is idle, so the next tool opens faster
(window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => {
  const seen = new Set();
  TOOLS.forEach(t => (t.libs || []).forEach(u => {
    if (seen.has(u)) return; seen.add(u);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = u; document.head.appendChild(l);
  }));
});

// home by default; a tool opens in the content area
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  const t = TOOLS.find(x => slug(x.href) === id);
  document.body.classList.toggle('tool-open', !!t);
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.s === (t ? slug(t.href) : 'home')));
  togglePop(false);
  if (t) {
    title.textContent = t.name;
    tag.textContent = t.tag;
    document.title = t.name + ' · Jomayo Tools';
    if (frame.dataset.src !== t.href) { frame.dataset.src = t.href; setLoading(true); frame.src = t.href + '?theme=' + root.dataset.theme; }
  } else {
    title.textContent = 'Home';
    tag.textContent = 'Welcome';
    document.title = 'Jomayo Tools';
    frame.removeAttribute('src'); delete frame.dataset.src; setLoading(false);
    $('home').scrollIntoView && $('home').parentElement.scrollTo(0, 0);
  }
}
addEventListener('hashchange', route);
route();
