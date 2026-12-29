// Run club pages: shared by the editor (/clubs/edit/) and the public club page (/club/).
// CLUBS_API = the Clubs.gs web app (social/email/apps-script/SETUP.md, "Run club pages"): the one place to change it.
// ?mock (localhost only) swaps it for a copy kept in this browser's localStorage, with no Google sign-in, to try every screen before deploying.
window.CLUBS_API = /* CLUBS */ 'https://script.google.com/macros/s/AKfycby4xfi7Ng4HBL-Bea_1FXvL5Gmnw0tOoxNpZsuTsO0cFYuZL16l_UX-mj4_lRJVOswl/exec';
(() => {
  const MOCK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mock\b/.test(location.search);
  const KEY = 'tq-clubs-mock', db = () => JSON.parse(localStorage.getItem(KEY) || '{"clubs":{},"runs":{},"going":[]}'), put = (d) => localStorage.setItem(KEY, JSON.stringify(d));
  const yday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const runsOf = (d, c, names) => Object.entries(d.runs).filter(([, r]) => r.slug === c && r.date >= yday()).map(([id, r]) => {
    const g = d.going.filter((x) => x.run === id); return { ...r, id, going: g.length, ...(names ? { names: g.map((x) => x.name) } : {}) };
  }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  function mock(m) {   // mirrors Clubs.gs closely enough to click through every screen
    const d = db(), me = 'you@example.com', own = Object.entries(d.clubs).find(([, c]) => c.owner === me);
    if (m.get) { const c = d.clubs[m.get]; return c ? { club: { ...c, slug: m.get }, runs: runsOf(d, m.get, false) } : { gone: true }; }
    if (m.a === 'me') return own ? { club: { ...own[1], slug: own[0] }, runs: runsOf(d, own[0], true) } : {};
    if (m.a === 'club') { if (!m.club.name || !m.club.city) return { error: 'Add the club name and city.' };
      const slug = own ? own[0] : m.club.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); d.clubs[slug] = { ...m.club, owner: me }; put(d); return { ok: true, slug }; }
    if (m.a === 'save') { const r = { ...m.run }; delete r.id;
      if (!r.date || !r.time) return { error: 'Pick a date and a start time.' };
      if (m.run.id) { const was = d.runs[m.run.id]; r.changed = was.changed || ['date', 'time', 'meet'].some((k) => was[k] !== r[k]) || JSON.stringify(was.route) !== JSON.stringify(r.route); d.runs[m.run.id] = { ...r, slug: own[0] }; }
      else for (let k = 0; k < (m.repeat || 1); k++) { const day = new Date(new Date(r.date + 'T00:00:00Z').getTime() + k * 7 * 864e5).toISOString().slice(0, 10); d.runs['r' + Math.random().toString(36).slice(2, 10)] = { ...r, date: day, slug: own[0] }; }
      put(d); return { ok: true }; }
    if (m.a === 'del') { delete d.runs[m.id]; d.going = d.going.filter((x) => x.run !== m.id); put(d); return { ok: true }; }
    if (m.a === 'rsvp' || m.a === 'unrsvp') {
      const r = d.runs[m.s]; if (!r || r.slug !== m.c) return { error: 'That run is gone.' }; if (r.cancelled) return { error: 'This run is cancelled or over.' };
      const i = d.going.findIndex((x) => x.run === m.s && x.dev === m.dev);
      if (m.a === 'unrsvp') { if (i >= 0) d.going.splice(i, 1); } else if (i < 0) { if (!m.name) return { error: 'Add your first name.' }; d.going.push({ run: m.s, dev: m.dev, name: m.name }); }
      put(d); return { ok: true, going: d.going.filter((x) => x.run === m.s).length }; }
    return { error: 'unknown action' };
  }
  // Apps Script: a GET for the public page, a POST with a text body (no CORS preflight) for everything else
  const EV = { club: 'club_page_saved', save: 'club_run_saved', rsvp: 'club_rsvp' };   // GA4: the steps that show a club page is in use
  window.clubsApi = async (m) => { const d = await api(m); if (d && !d.error && EV[m.a]) window.gtag?.('event', EV[m.a]); return d; };
  const api = async (m) => {
    if (MOCK) return mock(m);
    if (!window.CLUBS_API) return { error: 'Run club pages are not switched on yet.' };
    const r = m.get ? await fetch(CLUBS_API + '?club=' + encodeURIComponent(m.get)) : await fetch(CLUBS_API, { method: 'POST', body: JSON.stringify(m) });
    return r.json();
  };
  window.CLUBS_MOCK = MOCK;
})();

// helpers shared by both pages
const TQC = {
  esc: (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  day: (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
  time: (t) => new Date('2000-01-01T' + t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
  km(route) { let m = 0; for (let i = 1; i < route.length; i++) { const [a, b] = [route[i - 1], route[i]], R = 6371e3, r = Math.PI / 180,
    x = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; m += 2 * R * Math.asin(Math.sqrt(x)); } return m / 1000; },
  link: (c, s) => `${location.origin}/club/?c=${encodeURIComponent(c)}${s ? '&s=' + encodeURIComponent(s) : ''}${window.CLUBS_MOCK ? '&mock' : ''}`,
  wa(club, r, c) {   // the message organisers paste into their WhatsApp group
    return [`*${r.title}* · ${club.name}`, `${TQC.day(r.date)}, ${TQC.time(r.time)}`, r.meet && `Meet: ${r.meet}`, [r.km ? r.km.toFixed(1) + ' km' : '', r.paces && 'pace groups ' + r.paces].filter(Boolean).join(' · '),
            r.cancelled ? 'CANCELLED' : `Coming? Tap "I'm in": ${TQC.link(c, r.id)}`].filter(Boolean).join('\n');
  },
  ics(club, r, c) {   // floating local time: the calendar shows the clock time the club set
    const st = r.date.replace(/-/g, '') + 'T' + r.time.replace(':', '') + '00', end = new Date(new Date(r.date + 'T' + r.time).getTime() + 90 * 6e4);
    const p = (n) => String(n).padStart(2, '0'), en = `${end.getFullYear()}${p(end.getMonth() + 1)}${p(end.getDate())}T${p(end.getHours())}${p(end.getMinutes())}00`;
    const t = (s) => String(s || '').replace(/[\\,;]/g, (x) => '\\' + x).replace(/\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Treqz//Run club//EN', 'BEGIN:VEVENT', `UID:${r.id}@treqz.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
            `DTSTART:${st}`, `DTEND:${en}`, `SUMMARY:${t(r.title + ' · ' + club.name)}`, `LOCATION:${t(r.meet)}`, `DESCRIPTION:${t(TQC.link(c, r.id))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  },
  gpx: (r) => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Treqz" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${TQC.esc(r.title)}</name><trkseg>`
    + r.route.map(([a, b]) => `<trkpt lat="${a}" lon="${b}"/>`).join('') + '</trkseg></trk></gpx>',
  readGpx(text) {   // track points, else route points; thinned to at most 1,500 so it fits one sheet cell
    const x = new DOMParser().parseFromString(text, 'application/xml'); let p = [...x.querySelectorAll('trkpt')]; if (!p.length) p = [...x.querySelectorAll('rtept')];
    const all = p.map((n) => [+n.getAttribute('lat'), +n.getAttribute('lon')]).filter(([a, b]) => isFinite(a) && isFinite(b)), step = Math.ceil(all.length / 1500) || 1;
    return all.filter((_, i) => i % step === 0 || i === all.length - 1);
  },
  save(name, type, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); },
  map(el, route, opts = {}) {   // Leaflet with OpenStreetMap tiles; the start is the first point
    const m = L.map(el, { scrollWheelZoom: false, ...opts }).setView(route[0] || [20.6, 78.9], route.length ? 14 : 4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    return m;
  },
};
console.assert(Math.abs(TQC.km([[12.97, 77.59], [12.98, 77.59]]) - 1.112) < 0.01, 'km: 0.01° of latitude is about 1.11 km');
console.assert(TQC.ics({ name: 'A' }, { id: 'r1', title: 'T', date: '2027-01-03', time: '05:45', meet: 'Gate, 2' }, 'a').includes('DTSTART:20270103T054500') , 'ics start');
