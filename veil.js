// Page veil: five light columns lift away on arrival (left first), in under half a second. Links open at once, with no cover.
// Loaded sync in <head> on every page (build_dist.py adds it in dist/); the html::after cover stops a flash before the columns exist.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = document, de = d.documentElement;
  de.classList.add('vl');
  d.head.insertAdjacentHTML('beforeend', `<style>
html.vl::after{content:'';position:fixed;inset:0;z-index:2147483647;background:#f2f8ec}
.veil{position:fixed;inset:0;z-index:2147483647;display:flex;pointer-events:none}
.veil i{flex:1;background:#f2f8ec;border-left:1px solid rgba(3,52,42,.08);transform-origin:top;transition:transform .28s cubic-bezier(.7,0,.2,1) calc(var(--k) * 25ms)}
.veil.up i{transform:scaleY(0)}
.veil img{position:absolute;left:50%;top:50%;width:150px;translate:-50% -50%;transition:opacity .15s}
.veil.up img{opacity:0}
</style>`);
  const v = d.createElement('div');
  v.className = 'veil';
  v.setAttribute('aria-hidden', 'true');
  v.innerHTML = [0, 1, 2, 3, 4].map((k) => `<i style="--k:${k}"></i>`).join('') + '<img src="/img/logo-green.svg" alt="" width="150" height="40">';
  d.addEventListener('DOMContentLoaded', () => { if (!de.classList.contains('vl')) return; d.body.append(v); de.classList.remove('vl'); void v.offsetWidth; v.classList.add('up'); });   // reflow first so the lift transitions
  setTimeout(() => de.classList.remove('vl'), 1000);   // a slow page shows what it has after a second, never a long cover
  addEventListener('pageshow', (e) => { if (e.persisted) v.classList.remove('go'), v.classList.add('up'); });   // back button: never return to a covered page
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;   // other sites and in-page jumps go straight through
    e.preventDefault();
    v.classList.remove('up'); v.classList.add('go');
    setTimeout(() => { location.href = u.href; }, 600 + 4 * 90);
    setTimeout(() => { v.classList.remove('go'); v.classList.add('up'); }, 4000);   // a link that doesn't replace the page (a download) must not leave the cover up
  });
})();
