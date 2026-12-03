// Live preview for the operator editor (/operators/edit/): this is the real trek page with a blank operator ('Your company').
// The editor posts what the operator types; this fills the operator's parts (marked data-op) the same way the published page shows them.
// Text only (textContent), never HTML from the form.
(() => {
  const PH = 'Your company', $ = (q) => document.querySelector(q);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const list = (items, no) => { const ul = el('ul', 'tick' + (no ? ' no' : '')); items.forEach((x) => ul.append(el('li', '', x))); return ul; };
  const fill = (q, kids) => { const box = $(q); if (box) box.replaceChildren(...kids); };
  document.head.append(Object.assign(document.createElement('style'), { textContent: 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}' }));   // inside the editor's phone: no scrollbar, like a real phone
  const named = [];   // every text that names the operator: by-line, FAQ, footer...
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) if (n.nodeValue.includes(PH)) named.push([n, n.nodeValue]);
  const h1 = $('main h1'), title0 = h1.textContent;
  const stops = [...($('[data-op=days]')?.childNodes || [])].map((x) => x.cloneNode(true));   // Treqz's own days, kept to restore or tuck away
  // prices in the trip's currency (same symbols as the editor and tools/operator_pages.py money())
  const CUR = { INR: '₹', NPR: 'रू', BTN: 'Nu.', LKR: 'Rs', PKR: 'Rs', BDT: '৳', USD: '$', EUR: '€', GBP: '£', AUD: 'A$', CAD: 'C$', NZD: 'NZ$', CHF: 'CHF ', AED: 'AED ', JPY: '¥', CNY: '¥', THB: '฿', IDR: 'Rp', MYR: 'RM', SGD: 'S$',
    VND: '₫', PHP: '₱', PEN: 'S/', CLP: 'CLP ', ARS: 'ARS ', BRL: 'R$', MXN: 'MX$', ZAR: 'R', KES: 'KSh ', TZS: 'TSh ', MAD: 'MAD ', TRY: '₺', GEL: '₾', KGS: 'KGS ', MNT: '₮', ISK: 'ISK ', NOK: 'NOK ' };
  const fmt = (n, c = 'INR') => (c === 'INR' ? '₹' + Number(n).toLocaleString('en-IN') : (CUR[c] || c + ' ') + Number(n).toLocaleString('en-US'));
  let cur = 'INR';   // the trip being previewed: its currency
  const plist = (xs) => { const ul = el('ul', 'plist'); xs.forEach((x) => { const li = el('li'); li.append(el('span', '', x.label), el('b', '', x.price ? fmt(x.price, cur) : '')); ul.append(li); }); return ul; };
  // the operator's look and links, as tools/operator_pages.py writes them (same themes, same readable() steps)
  const THEMES = { forest: ['#03342a', '#e5fcc9'], ocean: ['#0b4a6f', '#dbeffd'], sunset: ['#9a3412', '#ffedd5'], berry: ['#7a1f52', '#fce7f3'], slate: ['#1f2937', '#e5e7eb'], earth: ['#5b4636', '#f3ebe1'] };
  const readable = (hex) => {
    let c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const lum = (c) => c.reduce((s, v, i) => { v /= 255; return s + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
    while (1.05 / (lum(c) + 0.05) < 4.5) c = c.map((v) => Math.floor(v * 0.92));
    const h = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
    return [h(c), h(c.map((v) => Math.round(v + (255 - v) * 0.86)))];
  };
  const look = (lk = {}) => {
    const R = document.documentElement, acc = THEMES[lk.theme] || (lk.theme === 'custom' && /^#[0-9a-f]{6}$/i.test(lk.color || '') ? readable(lk.color) : null);
    if (acc && lk.theme !== 'forest') { R.style.setProperty('--acc', acc[0]); R.style.setProperty('--acc2', acc[1]); } else { R.style.removeProperty('--acc'); R.style.removeProperty('--acc2'); }
    if (lk.buttons === 'round' || lk.buttons === 'square') R.dataset.btn = lk.buttons; else delete R.dataset.btn;
  };
  const LINKS = { instagram: '📸 Instagram', youtube: '▶️ YouTube', facebook: '👍 Facebook', website: '🌐 Website', email: '✉️ Email', maps: '📍 Find us', reviews: '⭐ Google reviews' };
  const links = (ls = []) => ls.filter((l) => !l.off && LINKS[l.type] && (l.type === 'email' || /^https:\/\//.test(l.url))).map((l) => { const a = el('a', '', LINKS[l.type]); a.href = (l.type === 'email' ? 'mailto:' : '') + l.url; a.target = '_blank'; a.rel = 'noopener nofollow ugc'; return a; });
  const DIFF = ['', 'Easy', 'Easy–moderate', 'Moderate', 'Moderate–hard', 'Hard'], got = {}, grab = (u, f) => (got[u] ||= fetch(u).then((r) => (r.ok ? f(r) : null)).catch(() => null));
  let want = '';   // the trek the latest message is about, so a slow fetch for an older pick is dropped
  const isCo = !!$('[data-op=cohead]');   // the company page preview (operators/preview/company/), else a trek page preview
  const cover0 = $('[data-op=cover]')?.innerHTML, src0 = $('p.src')?.innerHTML || '', still0 = !!$('.track.still'), CRED = /Photos: .*?\)\.\s*(?=Nearby|<a href="mailto)/;   // CRED: the photo credits part of the footer
  const kb = (rows) => { const dl = el('dl', 'kb'); rows.filter((r) => r[2]).forEach(([e, l, v]) => { const d = el('div'); d.append(el('span', 'e', e), el('dt', '', l), el('dd', '', v)); dl.append(d); }); return dl; };

  addEventListener('message', (e) => {
    const o = e.data;
    if (e.origin !== location.origin || !o || o.type !== 'tq-preview') return;
    const p = o.pkg || {}, name = o.name || PH, phone = o.phone || '', has = (k) => !o.asked || o.asked.includes(k);   // has(k): that step is answered
    named.forEach(([n, t]) => (n.nodeValue = t.split(PH).join(name)));
    look(o.look);
    cur = p.currency || 'INR';
    if (!isCo) h1.textContent = p.title || title0;
    if (!isCo && p.custom) {   // a trip the operator described: their place and days; no Treqz trail facts on this page
      const days = Math.max(p.custom.days || 1, p.plan?.length || 0), by0 = $('main .by'), bylink = by0.querySelector('a')?.closest('span');
      by0.replaceChildren(...[p.custom.place && el('span', '', '📍 ' + p.custom.place), el('span', '', days + ' days')].filter(Boolean), ...(bylink ? [bylink] : []));
      const tl = $('.tldr ul'); if (tl) tl.replaceChildren(el('li', '', `🗓️ ${days} days${p.custom.place ? ', ' + p.custom.place : ''}`), el('li', '', `💬 Run by ${name}${o.city ? ', ' + o.city : ''}`));
    }
    const by = $('main .by'); by.querySelector('.ok')?.remove(); if (o.registered) by.append(el('span', 'ok', '✓ ' + o.registered));
    fill('[data-op=hl]', p.highlights?.length ? [el('h3', '', 'Why people love it'), list(p.highlights)] : []);
    const inc = el('section'); inc.id = 'package'; inc.append(el('h2', '', "What's included"));
    if (p.included?.length) inc.append(el('h3', '', 'Included'), list(p.included));
    if (p.excluded?.length) inc.append(el('h3', '', 'Not included'), list(p.excluded, true));
    fill('[data-op=inc]', p.included?.length || p.excluded?.length ? [inc] : []);
    // trip details: the operator's own plan (same markup as the generator)
    const tk = [['🚐', 'Pickup', p.pickup], ['🏁', 'Drop', p.drop], ['🗓️', 'Trip length', (() => { const n = p.custom ? Math.max(p.custom.days || 1, p.plan?.length || 0) : p.plan?.length || 0; return n ? n + (n === 1 ? ' day' : ' days') : ''; })()],
                ['👥', 'Group size', p.group ? 'Up to ' + p.group : ''], ['🎂', 'Minimum age', p.minAge ? p.minAge + ' years' : ''], ['💪', 'Fitness', p.fitness]];
    const trip = el('section'); trip.id = 'trip'; trip.append(el('h2', '', 'Trip details'), el('p', 'dnote', 'From ' + name));
    if (tk.some((r) => r[2])) trip.append(kb(tk));
    if (p.options?.length) trip.append(el('h3', '', 'Price options'), plist(p.options));
    if (p.addons?.length) trip.append(el('h3', '', 'Add-ons'), plist(p.addons));
    if (p.know) trip.append(el('h3', '', 'Things to know'), el('p', '', p.know));
    fill('[data-op=trip]', trip.children.length > 2 ? [trip] : []);
    // day by day: the operator's plan, with Treqz's stops one tap away; or Treqz's stops as they were
    if (p.custom) {   // a described trip: its own days, or blank days to fill in
      const plan = [...(p.plan || []), ...Array.from({ length: Math.max(0, (p.custom.days || 1) - (p.plan?.length || 0)) }, () => ({ title: '', text: '' }))];   // the declared days, filled or not
      fill('[data-op=days]', plan.map((d, i) => {
        const det = el('details', 'day'); if (!i) det.open = true;
        const sm = el('summary'), tag = el('i', '', 'Day ' + (i + 1)), sp = el('span'); tag.dataset.day = i + 1; sp.append(el('b', '', d.title || 'Day ' + (i + 1))); sm.append(tag, sp);
        const inn = el('div', 'in'); inn.append(el('p', '', d.text || '')); det.append(sm, inn); return det;
      }));
    } else if (p.plan?.length) {
      const more = el('details', 'more stops'); more.append(el('summary', '', 'Route stops by Treqz'), ...stops.map((x) => x.cloneNode(true)));
      fill('[data-op=days]', [el('p', 'dnote', `Day-by-day plan by ${name}. Heights, distances and the map are Treqz's.`), ...p.plan.map((d, i) => {
        const det = el('details', 'day'); if (!i) det.open = true;
        const sm = el('summary'), tag = el('i', '', 'Day ' + (i + 1)), sp = el('span'); tag.dataset.day = i + 1; sp.append(el('b', '', d.title || 'Day ' + (i + 1))); sm.append(tag, sp);
        const inn = el('div', 'in'); inn.append(el('p', '', d.text || '')); det.append(sm, inn); return det;
      }), more]);
    } else fill('[data-op=days]', stops.map((x) => x.cloneNode(true)));
    // trek page: their trip photos replace Treqz's (PREVIEW-RULES 11); Treqz's photo credits go with them
    const mine = p.photos || [], track = isCo ? null : $('.track');
    if (track) {
      track.querySelectorAll('img.op').forEach((x) => x.remove());
      track.querySelectorAll('img:not(.op), .dup').forEach((x) => (x.hidden = mine.length > 0));
      track.classList.toggle('still', mine.length > 0 || still0);
      [...mine].reverse().forEach((u) => { const im = el('img', 'op'); im.src = u; im.alt = ''; track.prepend(im); });
    }
    const fp = $('p.src'), named0 = (h) => h.split(PH).join(name.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`));   // the footer is re-set from its first copy, so put their name back in
    if (!isCo && fp) fp.innerHTML = named0(mine.length ? src0.replace(CRED, '') : src0);
    if (!isCo) { back.replaceChildren(el('span', 'tqchev', '‹'), el('span', '', 'Back to ' + ((o.name || '').trim() || 'company page'))); back.hidden = !(o.name || '').trim(); }
    const pol = el('section'); pol.id = 'policy'; pol.append(el('h2', '', 'Cancellation policy'), el('p', '', p.cancellation || ''));
    fill('[data-op=policy]', p.cancellation ? [pol] : []);
    const chips = () => { const d = el('div', 'dates'); (p.dates || []).forEach((x) => { const b = el('button', 'chip bt', x); b.type = 'button'; d.append(b); }); return d; };
    const sel = chips(); sel.classList.add('bsel');
    fill('[data-op=bsel]', p.dates?.length ? [el('p', 'dnote', 'Pick your trip dates to see the date of each day:'), sel] : []);
    // booking card and the phone bar, as the generator writes them
    const price = p.price ? fmt(p.price, cur) : 'Ask for price', from = p.from ? 'From ' + p.from : 'Per person';
    const pr = el('p', 'price', price); if (p.price) pr.append(' ', el('small', '', '/person'));
    const wa = el('a', 'btn', '💬 WhatsApp'), call = el('a', 'btn line', '📞 Call'), share = el('button', 'share', '🔗 Share'); wa.href = 'https://wa.me/' + phone; call.href = 'tel:+' + phone; share.type = 'button';
    const who = el('div', 'who'), av = o.logo ? Object.assign(el('img', 'av'), { src: o.logo, alt: '' }) : el('span', 'av', name.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase());
    const wt = el('span'), wb = el('b', '', o.person || name); wb.style.color = 'var(--ink)'; wt.append(wb, el('br'), [name, o.address].filter(Boolean).join(' · ')); who.append(av, wt);
    if (isCo) fill('[data-op=book]', [el('p', 'from', 'Talk to us'), wa, call, share, who]);   // company page: contact only, as the published page
    else fill('[data-op=book]', [...(p.full ? [el('p', 'fullnote', 'Fully booked right now. Message us for the next dates.')] : []), el('p', 'from', from), pr, ...(p.dates?.length ? [chips()] : []), ...(p.options?.length ? [plist(p.options)] : []), wa, call, share, who]);
    const bs = el('span'); if (has('price')) bs.append(el('small', '', from), el('b', '', price));
    const acts = el('span', 'acts2'), bshare = el('button', 'share', '🔗'), bwa = el('a', 'btn', '💬 WhatsApp'); bshare.type = 'button'; bwa.href = wa.href; acts.append(bshare, bwa);
    fill('[data-op=bar]', [bs, acts]);
    // links: a small row in the contact card, big buttons on the company page
    const lrow = el('div', 'lks sm'); lrow.dataset.op = 'lks'; $('[data-op=book] .who')?.before(lrow);
    document.querySelectorAll('[data-op=lks]').forEach((b) => b.replaceChildren(...links(o.links)));
    if (isCo) {   // company page: cover, logo, town, about, and this trek's card
      // top of the page (PREVIEW-RULES 12): their cover, else their trip photos, else their company photos, else Treqz's photos of the trek they picked.
      // This page is built with Kedarkantha, so Treqz's photos for any other trek come from that trek's own preview page.
      const cv = $('[data-op=cover]'), tid = p.trek || ''; want = tid;
      const own = (urls) => { const g = el('div', 'gal'), t = el('div', 'track still'); urls.forEach((u) => t.append(Object.assign(el('img'), { src: u, alt: '' }))); g.append(t); return g; };
      if (o.cover) { const d = el('div', 'cover'), im = el('img'); im.src = o.cover; im.alt = ''; d.append(im); cv.replaceChildren(d); }
      else if (mine.length) cv.replaceChildren(own(mine));
      else if ((o.gallery || []).length) cv.replaceChildren(own(o.gallery));
      const usesTreqz = !o.cover && !mine.length && !(o.gallery || []).length;
      // Treqz's page for a trek (its photos and credits): this page is built with Kedarkantha, any other trek comes from its own preview page
      // (a trip the operator described, 'x-…', has no Treqz page to fetch)
      const page = (t) => t.startsWith('x-') ? Promise.resolve(null) : t === 'kedarkantha' ? Promise.resolve(new DOMParser().parseFromString(`<div>${cover0}</div><p class="src">${src0}</p>`, 'text/html'))
        : grab(`/operators/preview/${t}/`, (r) => r.text()).then((h) => h && new DOMParser().parseFromString(h, 'text/html'));
      // one card per trek on their page; tapping a card opens that trek's page in the preview (no tabs)
      const cards = (o.cards || (tid ? [{ trek: tid, title: p.title, price: p.price, full: p.full, photo: mine[0] }] : [])).filter((x) => x.trek);
      const near = $('#treks .near'), list = cards.map((x) => {
        const a = el('a'); a.href = '#'; a.dataset.trek = x.trek;
        if (x.photo || !x.custom) { const im = el('img'); im.alt = ''; if (x.photo) im.src = x.photo; a.append(im); }   // a described trip without photos: no empty picture box
        if (x.full) a.append(el('i', 'full', 'Fully booked'));
        a.append(el('b', '', x.title || ''), el('span')); return a; });
      near?.replaceChildren(...list);
      const mark = cards.map((x) => x.trek).join();
      Promise.all([grab('/treks.json', (r) => r.json()), ...cards.map((x) => (x.photo || x.custom ? null : page(x.trek))), tid && usesTreqz ? page(tid) : null]).then(([d, ...docs]) => {
        if (cards.map((x) => x.trek).join() !== mark || want !== tid) return;   // an older message: a newer one is drawing
        const T = Array.isArray(d) ? d : d?.treks || [], cover = docs.pop(), cred = [];
        list.forEach((a, i) => {
          const x = cards[i], t = T.find((y) => y.id === x.trek), doc = docs[i];
          if (!x.title && (t || x.custom)) a.querySelector('b').textContent = x.custom ? x.custom.name : t.name + ' Trek';
          const facts = x.custom ? [x.custom.place, x.custom.days + ' days'] : [t && (DIFF[t.diff || 0] || 'Not graded'), t && t.days + ' days'];
          a.querySelector('span').textContent = [...facts, has('price') && (x.price ? fmt(x.price, x.currency || 'INR') : 'Ask for price')].filter(Boolean).join(' · ');
          if (doc) { const src = doc.querySelector('.gal img')?.getAttribute('src'); if (src) a.querySelector('img').src = src; cred.push((doc.querySelector('p.src')?.innerHTML.match(CRED) || [''])[0]); }
        });
        if (cover) { const g = cover.querySelector('.gal'); cv.replaceChildren(...(g ? [g] : [])); cred.unshift((cover.querySelector('p.src')?.innerHTML.match(CRED) || [''])[0]); }
        else if (usesTreqz) cv.replaceChildren();
        // credit only the Treqz photos actually shown, each photographer once
        const who = [...new Set(cred.flatMap((c) => c.replace(/^Photos: |\.\s*$/g, '').split(/,\s*(?=<a )/)).filter(Boolean))];
        if (fp) fp.innerHTML = named0(src0.replace(CRED, who.length ? 'Photos: ' + who.join(', ') + '. ' : ''));
        build(o);
      });
      const hd = $('[data-op=cohead]'); hd.querySelector('.oplogo')?.remove();   // their logo, else their initials in their colour (from the name they typed)
      if (o.logo) { const im = el('img', 'oplogo'); im.src = o.logo; im.alt = ''; hd.prepend(im); } else if ((o.name || '').trim()) hd.prepend(el('span', 'oplogo ini', o.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()));
      const by1 = $('main .by span'); if (by1) by1.textContent = o.city || '';
      const ab = el('section'); ab.id = 'about'; ab.append(el('h2', '', 'About'), el('p', '', o.about || '')); fill('[data-op=about]', o.about ? [ab] : []);
      // company extras: since + languages, photos, video, questions, team
      const sn = $('[data-op=since]'); if (sn) sn.textContent = o.since ? 'Since ' + o.since : '';
      const lg = $('[data-op=langs]'); if (lg) lg.textContent = (o.languages || []).join(', ');
      const sec = (id, title, kids) => { const x = el('section'); x.id = id; x.append(el('h2', '', title), ...kids); return [x]; };
      const g = (o.gallery || []).map((u) => Object.assign(el('img'), { src: u, alt: '' })), gw = el('div', 'cgal'); gw.append(...g);
      fill('[data-op=gallery]', g.length ? sec('gallery', 'Photos', [gw]) : []);
      const vid = /^[A-Za-z0-9_-]{11}$/.test(o.video || '') ? o.video : '';
      if (($('[data-op=video] iframe')?.src || '').split('/embed/')[1] !== vid) { const vw = el('div', 'vid'), f = el('iframe'); if (vid) { f.src = 'https://www.youtube-nocookie.com/embed/' + vid; f.title = 'Video'; f.allowFullscreen = true; vw.append(f); } fill('[data-op=video]', vid ? sec('video', 'Video', [vw]) : []); }
      fill('[data-op=faqs]', (o.faqs || []).length ? sec('cofaq', 'Questions', o.faqs.map((x) => { const d = el('details', 'faq'); d.append(el('summary', '', x.q), el('p', '', x.a)); return d; })) : []);
      const tw = el('div', 'team'); (o.team || []).forEach((m) => { const c = el('div', 'tm'); c.append(m.photo ? Object.assign(el('img'), { src: m.photo, alt: '' }) : el('span', '', m.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()), el('b', '', m.name)); if (m.role) c.append(el('small', '', m.role)); if (m.note) c.append(el('p', '', m.note)); tw.append(c); });
      fill('[data-op=team]', (o.team || []).length ? sec('team', 'Our team', [tw]) : []);
      const bx = $('[data-op=blocks]'); (o.blocks || []).forEach((b) => { const n = bx?.querySelector(`[data-b=${b.type}]`); if (n) { bx.append(n); n.hidden = !b.on; } });   // the operator's order, on/off
      const tw2 = $('#treks'); if (tw2) tw2.hidden = !cards.length;   // no trek picked yet: no trek cards
      const cnt = $('main .by span:nth-child(2)'), n = cards.length; if (cnt) cnt.textContent = n ? n + (n > 1 ? ' treks' : ' trek') : '';
    }
    $$dates(); build(o);
  });
  const $$dates = () => window.tqDates && window.tqDates();
  // the preview builds as they answer (operators/edit/PREVIEW-RULES.md 1-10): blank at first, each part builds in after its step,
  // 'Building…' until Review & submit, then the Treqz footer. A part shows only when the operator gave it, never as a placeholder.
  const PARTS = isCo
    ? ['[data-op=cover]', '.oplogo', 'main h1', 'main .by', '[data-op=lks]', '[data-op=about]', '[data-op=gallery]', '[data-op=video]', '[data-op=faqs]', '[data-op=team]', '#treks', 'p.src', 'footer.brand', '.bar']
    : ['.gal', 'main h1', 'main .by', '#overview', '[data-op=trip]', '#facts', '#map', '#itinerary', '[data-op=bsel]', '[data-op=inc]', '#when', '#difficulty', '#pack', '[data-op=policy]', '#faq', '#near', '[data-op=book]', 'p.src', 'footer.brand', '.bar'];
  const sig = (n) => (n.textContent.trim() + [...(n.matches('img') ? [n] : []), ...n.querySelectorAll('img:not([hidden]),iframe')].map((x) => x.getAttribute('src')).join()).replace(/\s+/g, ' ');   // a part that is itself a picture (the logo) counts too
  const seen = new Map(), skel = el('div', 'tqskel'), pill = el('p', 'tqbuild', '✨ Building your page…');
  let first = true, footerOn = false, calm = 0;
  skel.innerHTML = '<p></p><i></i><i></i><i></i>';
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    '.tqh{display:none!important}.tqborn{animation:tqborn .7s cubic-bezier(.2,.8,.2,1) both}@keyframes tqborn{from{opacity:0;transform:translateY(14px) scale(.98);filter:blur(8px)}}'
    + '.tqskel{padding:28px 0}.tqskel p{font-weight:600;color:var(--acc,#03342a);margin:0 0 18px}.tqskel i{display:block;height:14px;border-radius:8px;margin:12px 0;background:linear-gradient(90deg,#eef2ef 25%,#dfe8e2 50%,#eef2ef 75%);background-size:200% 100%;animation:tqsh 1.4s linear infinite}'
    + '.tqskel i:nth-child(2){width:70%;height:28px}.tqskel i:nth-child(3){width:45%}.tqskel i:nth-child(4){width:85%}@keyframes tqsh{to{background-position:-200% 0}}'
    + '.tqbuild{text-align:center;font-size:13px;font-weight:600;color:var(--acc,#03342a);opacity:.75;margin:28px 0;animation:tqpulse 1.6s ease-in-out infinite}@keyframes tqpulse{50%{opacity:.35}}'
    + '.tqback{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:8px;width:100%;margin:0;padding:11px 16px;font:inherit;font-size:14px;font-weight:600;text-align:left;border:0;border-bottom:1px solid #0000000f;background:#fffffff0;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--acc,#03342a);cursor:pointer}'
    + '.tqback:hover{background:#fff}.tqback .tqchev{font-size:22px;line-height:1;margin-top:-2px}.tqback[hidden]{display:none}'
    + '.tqnote{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:30;margin:0;padding:8px 14px;border-radius:99px;background:#101828;color:#fff;font-size:13px;white-space:nowrap}.tqnote[hidden]{display:none}'
    + '#treks .near a{cursor:pointer}'
    + '.tqborn{scroll-margin-top:16px}'
    + '.tqwrite{outline:2px dashed color-mix(in srgb,var(--acc,#03342a) 45%,transparent);outline-offset:6px;border-radius:6px;scroll-margin-top:20px}'
    + ':is(h1,h2,h3,p).tqwrite::after{content:"";display:inline-block;width:2px;height:.9em;margin-left:3px;vertical-align:-.1em;background:var(--acc,#03342a);animation:tqblink 1s steps(1) infinite}@keyframes tqblink{50%{opacity:0}}'
    + '@media (prefers-reduced-motion:reduce){.tqborn,.tqskel i,.tqbuild{animation:none}}' }));
  $('main')?.prepend(skel); ($('p.src') || $('footer.brand'))?.before(pill);
  const back = el('button', 'tqback'); back.type = 'button'; back.hidden = true; if (!isCo) document.body.prepend(back);
  const tip = el('p', 'tqnote'); tip.hidden = true; document.body.append(tip);
  let tipT = 0; const note = (t) => { tip.textContent = t; tip.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => (tip.hidden = true), 1800); };
  function build(o, blank) {
    const asked = (k) => !o.asked || o.asked.includes(k), named = !!(o.name || '').trim();
    if (o.final) footerOn = true;   // the Treqz footer comes last, and stays once shown
    if (!blank && first && !isCo && !o.final) {   // trek picked: a moment of 'Adding your trek…', then the page builds in like a wave
      first = false; skel.firstChild.textContent = '✨ Adding your trek…'; skel.classList.remove('tqh'); setTimeout(() => build(o), 700); return;
    }
    if (!blank && first && o.final) calm = Date.now() + 2000;   // a page that is already complete (the dashboard): shown at once, photos that load a moment later too
    const instant = Date.now() < calm;
    if (!blank) first = false;
    if (isCo || blank) skel.firstChild.textContent = '✨ Creating your page…';
    skel.classList.toggle('tqh', !blank && (named || !isCo));
    pill.classList.toggle('tqh', blank || footerOn || (isCo && !named));
    const gate = { 'p.src': footerOn, 'footer.brand': footerOn, '.bar': asked('phone'), 'main h1': isCo ? named : true, '[data-op=book]': isCo ? asked('phone') : asked('price') };
    if (!o.typing) document.querySelectorAll('.tqwrite').forEach((n) => n.classList.remove('tqwrite'));   // they pressed Continue (or moved on): the writing marker goes
    let k = 0; const born = [];
    for (const q of PARTS) document.querySelectorAll(q).forEach((n, i) => {   // keyed by place, not node: a part the page redraws (the logo) is not new
      const s2 = sig(n), on = !blank && !n.hidden && (q in gate ? gate[q] : !!s2), was = seen.get(q + i);
      n.classList.toggle('tqh', !on);
      if (on && o.typing && was !== s2 && s2.includes(o.typing.replace(/\s+/g, ' '))) {   // being typed right now: no build-in animation, a writing marker, kept in view (phones: above the composer)
        n.classList.add('tqwrite'); const r = n.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .35) n.scrollIntoView({ block: 'start', behavior: 'smooth' });
      } else if (on && !instant && was !== s2) { n.classList.remove('tqborn'); void n.offsetWidth; n.style.animationDelay = Math.min(k++, 12) * 90 + 'ms'; n.classList.add('tqborn'); born.push(n); }   // new or changed: build it in, one after another
      seen.set(q + i, on ? s2 : '');
    });
    const nw = born.length <= 3 && born.find((n) => getComputedStyle(n).position !== 'fixed');   // one answer added a part below the fold (on a phone, behind the question): bring it into view. Not the trek's first wave
    if (nw) show(lastNew = nw);
  }
  let lastNew = null;
  const show = (n) => { const r = n.getBoundingClientRect(); if (r.top > innerHeight * .55 || r.bottom < 0) n.scrollIntoView({ block: 'start', behavior: 'smooth' }); };   // low half: the page's own call bar may cover it
  addEventListener('resize', () => lastNew && show(lastNew));   // the next question's sheet is taller: the page shrank under the newest part
  build({}, true);   // nothing until the editor speaks
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a, button'); if (!t || !document.body.contains(t)) return;
    const go = (to, trek) => { e.preventDefault(); e.stopImmediatePropagation(); parent.postMessage({ type: 'tq-nav', to, trek }, location.origin); };
    if (t.dataset.trek) return go('trek', t.dataset.trek);
    if (t === back || (!isCo && t.closest('main .by a'))) return go('co');
    const h = t.getAttribute('href') || '';
    if (t.matches('.share')) { e.preventDefault(); e.stopImmediatePropagation(); return note('Share works on your live page'); }
    if (/^(tel:|mailto:|https:\/\/wa\.me)/.test(h)) { e.preventDefault(); e.stopImmediatePropagation(); return note(h.startsWith('tel:') ? 'Clients tap this to call you' : 'Clients tap this to message you'); }
    if (t.tagName === 'A' && t.target !== '_blank' && !h.startsWith('#')) { e.preventDefault(); e.stopImmediatePropagation(); }   // the preview never navigates away
  }, true);
  parent.postMessage({ type: 'tq-preview-ready' }, location.origin);
})();
