// Global navigation: one bar on every page (Trek, Run, Crew, Blog, Free tools, Contact), each with a short dropdown, and a burger menu below 1200px.
// Inner pages get the whole header from here; the home page keeps its own header markup and only gets the bar's content (header.css styles both).
// The iPhone app (TREKPEEK_APP) brings its own chrome.
(() => {
  if (window.TREKPEEK_APP || document.getElementById('hmenu')) return;   // only our own menu means "already added", not any class="hd" on the page
  if (new URLSearchParams(location.search).has('embed')) {   // the 3D map inside an operator's site (/embed/): no site chrome, no rival operators, links open a new tab
    document.head.insertAdjacentHTML('beforeend', '<style>#s-ops,#s-ops~*:not(footer){display:none!important}</style>');
    document.querySelector('base')?.setAttribute('target', '_blank');
    return;
  }
  const d = document, p = location.pathname, home = p.replace(/index\.html$/, '') === '/' && d.getElementById('top');
  const month = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'][new Date().getMonth()];
  const S = [   // [name, link, dropdown links]
    ['Trek', '/treks/', [['All treks', '/treks/'], ['This month', `/treks-in-${month}/`], ['Guides', '/guides/'], ['Trek finder', '/free-tools/trek-finder/']]],
    ['Run', '/run/', [['How it works', '/run/#how'], ['Run clubs', '/run-clubs/'], ['Run today?', '/today/'], ['Early access', '/run/#join']]],
    ['Crew', '/crew/', [['Run club page', '/clubs/'], ['Register your crew', '/crew/#join'], ['Brands', '/crew/#brands']]],
    ['Blog', '/blog/', [['Running', '/blog/running/'], ['Trekking', '/blog/trek-guides/'], ['For operators', '/blog/for-trek-operators/'], ['All posts', '/blog/']]],
    ['Free tools', '/free-tools/', [['5 km plan', '/free-tools/5k-running-plan/'], ['Pace calculator', '/free-tools/running-pace-calculator/'], ['Trek finder', '/free-tools/trek-finder/'], ['Club names', '/free-tools/run-club-name-generator/'], ['Run club page', '/clubs/'], ['Itinerary builder', '/operators/']]],
    ['Contact', '/#contact', []],
  ];
  const cur = home || /^\/(privacy|links)\//.test(p) ? -1 : /^\/(run|today)/.test(p) ? 1 : /^\/(crew|clubs?)\//.test(p) ? 2 : p.startsWith('/blog/') ? 3 : p.startsWith('/free-tools') ? 4 : 0;   // the trek hub also holds the guides and month pages
  const bar = '<span class="tpill"></span>' + S.map(([n, h, k], i) => `<div class="ti"><a href="${h}"${i === cur ? ' aria-current="page"' : ''}>${n}</a>${k.length ? `<div class="dd">${k.map(([a, b], j) => `<a href="${b}" style="--i:${j}">${a}</a>`).join('')}</div>` : ''}</div>`).join('');
  const burger = S.map(([n, h], i) => `<a href="${h}" style="--i:${i}">${n}</a>`).join('');
  if (home) {
    d.querySelector('.tnav').innerHTML = bar; d.querySelector('#menu nav').innerHTML = burger;
    const sync = () => home.classList.toggle('s', scrollY > 40);   // text must not run through the bar
    addEventListener('scroll', sync, { passive: true }); sync();
  } else {
    const join = d.getElementById('join'), cta = join ? [d.body.dataset.cta || 'Get early access', '#join'] : ['Join waitlist', '/#waitlist'];
    const link = d.createElement('link'); link.rel = 'stylesheet'; link.href = '/header.css'; d.head.append(link);
    d.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to content</a><header class="hd"><a class="logo" href="/" aria-label="Treqz home"><img src="/img/treqz-cream.svg" alt="Treqz" width="187" height="40"></a>
<nav class="tnav" aria-label="Main">${bar}</nav>
<div class="acts"><a class="btn" href="${cta[1]}">${cta[0]}</a><button class="burger" type="button" popovertarget="hmenu" aria-label="Open menu"><i></i></button></div></header>
<div class="hmenu" id="hmenu" popover data-lenis-prevent><button class="x" type="button" popovertarget="hmenu" popovertargetaction="hide" aria-label="Close menu">×</button>
<nav aria-label="Menu">${burger}</nav><p>The outdoor app for the world. Free, works with no network.</p></div>`);
    const mn = d.querySelector('main'); if (mn && !mn.id) mn.id = 'main';   // the skip link's target
    const hd = d.querySelector('.hd'), m = d.getElementById('hmenu');
    hd.style.visibility = 'hidden'; m.style.visibility = 'hidden';   // until header.css lands, so the dropdown lists never flash unstyled
    const reveal = () => { hd.style.visibility = ''; m.style.visibility = ''; };
    link.addEventListener('load', reveal); link.addEventListener('error', reveal); setTimeout(reveal, 2000);
    m.addEventListener('click', (e) => { if (e.target.closest('nav a')) m.hidePopover(); });   // a link closes the menu on its way
    const logo = hd.querySelector('.logo img'), light = d.body.dataset.hd === 'light';   // data-hd="light": a pale hero, so dark ink until the page scrolls
    const sync = () => { const s = scrollY > 40; hd.classList.toggle('s', s); hd.classList.toggle('lt', light && !s); logo.src = light && !s ? '/img/treqz-green.svg' : '/img/treqz-cream.svg'; };
    addEventListener('scroll', sync, { passive: true }); sync();
  }
  // the cream pill slides to the hovered item and rests on the current section
  const tn = d.querySelector('.tnav'), pill = tn.querySelector('.tpill'), items = [...tn.querySelectorAll('.ti')];
  const at = (el, snap) => {   // snap: place it without gliding (first paint, resize, font swap), so it never animates from a size measured while the bar was hidden
    items.forEach((i) => i.classList.toggle('on', i === el)); pill.style.opacity = el ? 1 : 0;
    if (!el) return;
    if (snap) pill.style.transition = 'none';
    pill.style.left = el.offsetLeft + 'px'; pill.style.width = el.offsetWidth + 'px';
    if (snap) { void pill.offsetWidth; pill.style.transition = ''; }
  };
  const rest = (snap) => at(items[cur], snap === true);
  items.forEach((i) => i.addEventListener('mouseenter', () => at(i)));
  tn.addEventListener('mouseleave', () => rest());
  tn.addEventListener('focusin', (e) => at(e.target.closest('.ti')));
  tn.addEventListener('focusout', (e) => { if (!tn.contains(e.relatedTarget)) rest(); });
  rest(true); addEventListener('resize', () => rest(true)); d.fonts?.ready.then(() => rest(true));   // the font swap changes the widths
  addEventListener('load', () => rest(true));   // inner pages add header.css themselves; before it lands every item is full width, so measure again once it has

  // Signed in = a passport saved on this device by /passport/. Then the header shows the profile picture (or initial), which opens the passport;
  // before that, "Sign in" goes to /passport/ (which is the sign-in, so it isn't offered there).
  const acts = d.querySelector('.hd .acts, #top .acts');
  const paint = () => {
    let s = null; try { s = JSON.parse(localStorage.getItem('tq-passport') || 'null'); } catch {}
    let a = acts.querySelector('.me');
    if (!s && p.startsWith('/passport')) { a?.remove(); return; }
    if (!a) {
      a = d.createElement('a'); a.className = 'me'; a.href = '/passport/'; acts.prepend(a);   // without me.js the link still works
      a.addEventListener('click', (e) => { if (!window.TQPass) return; e.preventDefault(); a.classList.contains('in') ? TQPass.openPassport() : TQPass.signInPanel(a); });
    }
    a.classList.toggle('in', !!s); a.replaceChildren();
    const cta = acts.querySelector('.btn'); if (cta) cta.style.display = s && p.startsWith('/passport') ? 'none' : '';   // "Get your passport" when you already have it
    if (s) {
      a.setAttribute('aria-label', `${s.name}: open your Treqz passport`); a.title = 'Your passport';
      if (s.picture) { const i = d.createElement('img'); i.src = s.picture; i.alt = ''; i.referrerPolicy = 'no-referrer'; a.append(i); }
      else a.textContent = (s.name || 'T').trim()[0].toUpperCase();
    } else {
      a.removeAttribute('title'); a.setAttribute('aria-label', 'Get your Trek Passport');
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8 15.5l2.6-4 1.6 2.2 1.3-1.7 2.5 3.5z"/><path d="M9 18.5h6"/></svg><span>Get passport</span>';   // a passport booklet with a mountain
    }
  };
  paint();
  if (!d.querySelector('script[src="/me.js"]')) { const s = d.createElement('script'); s.src = '/me.js'; s.async = true; d.head.append(s); }   // Google sign-in and the full-screen passport
  addEventListener('storage', (e) => { if (e.key === 'tq-passport') paint(); });   // signed in or out in another tab
  addEventListener('tq-passport', paint);   // /passport/ fires this right after sign-up or sign-out
})();
