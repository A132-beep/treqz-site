// Operator pages (profile + packages): share, section tabs, packing checklist. Each part runs only if its markup is on the page.
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];

// share: the phone's share sheet where there is one, else copy the link
$$('.share').forEach((b) => b.addEventListener('click', async () => {
  const data = { title: document.title, url: location.href.split('#')[0] };
  if (navigator.share) return navigator.share(data).catch(() => {});
  try { await navigator.clipboard.writeText(data.url); } catch { return; }
  const t = b.textContent; b.textContent = b.closest('.bar') ? '✓' : '✓ Link copied'; setTimeout(() => (b.textContent = t), 1800);
}));

// tabs: highlight the section crossing the upper middle of the screen, and slide its tab into view
const nav = $('.tabs');
if (nav) {
  const tabs = [...nav.querySelectorAll('a')].filter((a) => document.querySelector(a.hash));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const on = tabs.find((a) => a.hash === '#' + e.target.id);
    tabs.forEach((a) => a.classList.toggle('on', a === on));
    nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }), { rootMargin: '-30% 0px -60% 0px' });
  tabs.forEach((a) => io.observe(document.querySelector(a.hash)));
}

// packing list: ticks remembered on this device; save sends the list to the phone's notes app (or copies it)
const box = $$('.pl input');
if (box.length) {
  const KEY = 'tq-pack:' + location.pathname;
  const count = () => { const k = box.filter((b) => b.checked).length; $('.plc b').textContent = k; $('.plbar i').style.width = (k / box.length * 100) + '%'; };
  const keep = () => { count(); try { localStorage.setItem(KEY, JSON.stringify(box.flatMap((b, i) => (b.checked ? [i] : [])))); } catch {} };
  try { (JSON.parse(localStorage.getItem(KEY)) || []).forEach((i) => box[i] && (box[i].checked = true)); } catch {}
  box.forEach((b) => b.addEventListener('change', keep)); count();
  $('.plreset').addEventListener('click', () => { box.forEach((b) => (b.checked = false)); keep(); });
  $('.plsave').addEventListener('click', async (e) => {
    const title = $('.pl').dataset.title;
    const text = title + '\n' + $$('.pl fieldset').map((f) => '\n' + f.querySelector('legend').textContent.toUpperCase() + '\n' +
      [...f.querySelectorAll('label')].map((l) => (l.querySelector('input').checked ? '☑ ' : '☐ ') + l.textContent).join('\n')).join('\n') + '\n\n' + location.href.split('#')[0];
    if (navigator.share) return navigator.share({ title, text }).catch(() => {});
    try { await navigator.clipboard.writeText(text); } catch { return; }
    const b = e.currentTarget, t = b.textContent; b.textContent = '✓ Copied: paste into Notes or Keep'; setTimeout(() => (b.textContent = t), 2200);
  });
}

// batch dates: tap one (or the first upcoming one is picked) and each day in Day by day shows its date
function tqDates() {   // also re-run by preview.js after it swaps in the operator's dates
const bts = $$('.bt'), dayTags = $$('[data-day]');
dayTags.forEach((i) => (i.textContent = 'Day ' + i.dataset.day));
if (bts.length && dayTags.length) {
  const MO = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const startOf = (label) => {   // '20–24 Dec 2026', '30 Dec 2026 – 3 Jan 2027', '28 Nov – 2 Dec 2026', '20 Dec' -> its first day (same rule as the editor)
    const t = String(label), d = t.match(/\d{1,2}/), m = t.match(/[A-Za-z]{3}/), y = t.match(/\d{4}/), mi = m ? MO.indexOf(m[0].toLowerCase()) : -1;
    if (!d || mi < 0) return null;
    const dt = new Date(y ? +y[0] : new Date().getFullYear(), mi, +d[0]);
    if (!y && dt < new Date()) dt.setFullYear(dt.getFullYear() + 1);
    return dt;
  };
  const choose = (label) => {
    const st = startOf(label); if (!st) return;
    bts.forEach((b) => b.classList.toggle('on', b.textContent === label));
    dayTags.forEach((i) => { const n = +i.dataset.day; i.textContent = `Day ${n} · ` + new Date(st.getFullYear(), st.getMonth(), st.getDate() + n - 1).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); });
  };
  bts.forEach((b) => b.addEventListener('click', () => choose(b.textContent)));
  const today = new Date(new Date().toDateString());
  choose((bts.find((b) => startOf(b.textContent) >= today) || bts[0]).textContent);
}
}
tqDates();
window.tqDates = tqDates;

// taps: one count per tap on WhatsApp, Call or the operator's own links, so they see roughly how many people reached out. No cookie, nothing about the visitor.
const tapTo = document.body.dataset.tap, tapApi = document.body.dataset.api;
if (tapTo && tapApi) document.addEventListener('click', (e) => {
  const a = e.target.closest('a'); if (!a) return;
  const k = a.href.startsWith('https://wa.me/') ? 'wa' : a.href.startsWith('tel:') ? 'call' : a.closest('.lks') ? 'link' : '';
  if (k) navigator.sendBeacon?.(`${tapApi}?tap=${encodeURIComponent(tapTo)}&k=${k}`);
});
