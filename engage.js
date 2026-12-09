// "Going to <trek>?" block on every trek guide (build_dist adds this script to pages that use trek-guide.css).
// Two next steps instead of a bare waitlist: the offline map (email, through me.js) and Instagram. The itinerary link already sits in the overview buttons just above.
// Lives outside tools/trek_guides.py on purpose: the guides are regenerated often and this needs no rebuild of them.
(() => {
  const ov = document.getElementById('overview'), h1 = document.querySelector('h1');
  if (!ov || !h1 || document.getElementById('go')) return;
  const id = location.pathname.split('/')[1], name = h1.textContent.trim();
  const ev = (n, p) => window.tqEv?.(n, Object.assign({ trek: id }, p));
  document.head.insertAdjacentHTML('beforeend', `<style>
.go{margin:0 var(--pad,16px);padding:clamp(20px,3vw,32px);border-radius:24px;background:#e5fcc9;color:#054634;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:12px 40px;align-items:start}
.go h2{margin:0;color:#054634;font-size:clamp(26px,3vw,40px);line-height:1.05;letter-spacing:-.03em}
.go>div>p{margin:10px 0 0;color:rgba(5,70,52,.75);max-width:24em}
.go ul{list-style:none;margin:0;padding:0}
.go li{border-top:1px solid rgba(5,70,52,.16)}.go li:first-child{border-top:0}
.go a.r,.go .r{display:grid;grid-template-columns:28px 1fr auto;gap:12px;align-items:center;padding:14px 0;color:inherit;text-decoration:none;font-weight:600}
.go .r small{display:block;font-weight:400;font-size:13px;color:rgba(5,70,52,.7)}
.go .r svg{width:22px;height:22px}
.go a.r:hover .ar{transform:translateX(4px)}.go .ar{transition:transform .2s}
.go form{display:flex;gap:8px;margin:0 0 14px 40px}
.go input{flex:1;min-width:0;height:44px;padding:0 14px;border:1px solid rgba(5,70,52,.25);border-radius:99px;background:#fff;color:#054634;font:inherit}
.go form button{height:44px;padding:0 18px;border:0;border-radius:99px;background:#054634;color:#e5fcc9;font:600 15px inherit;cursor:pointer}
.go .ok{margin:0 0 14px 40px;font-weight:600}
@media (max-width:800px){.go{grid-template-columns:1fr}.go form,.go .ok{margin-left:0}}
</style>`);
  const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const arrow = '<span class="ar" aria-hidden="true">→</span>';
  const sec = document.createElement('section');
  sec.id = 'go'; sec.className = 'go'; sec.setAttribute('aria-label', `Plan ${name}`);
  sec.innerHTML = `<div><h2>Going to ${name}?</h2><p>Take it with you, even with no signal.</p></div>
<ul>
<li><button class="r" type="button" data-ev="go_offline_open" style="width:100%;background:none;border:0;font:inherit;text-align:left;cursor:pointer">${ic('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>')}<span>The offline map for this trail<small>The Treqz app works with no network. Get it first, free.</small></span>${arrow}</button>
<form hidden aria-label="Offline map early access"><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px"><input type="email" name="email" required placeholder="Your email" aria-label="Your email" autocomplete="email"><button>Send it to me</button></form></li>
<li><a class="r" data-ev="go_instagram" href="https://www.instagram.com/treqz_india/" rel="noopener" target="_blank">${ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>')}<span>Treks in 3D on Instagram<small>Trek flythroughs and trail news. Follow @treqz_india.</small></span>${arrow}</a></li>
</ul>`;
  ov.after(sec);
  const form = sec.querySelector('form'), open = sec.querySelector('button.r');
  open.addEventListener('click', () => { form.hidden = false; form.email.focus(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = form.querySelector('button'); b.textContent = 'Adding you…';
    const ok = window.TQPass ? await TQPass.post(form.email.value, `trek: ${id} | offline map | ${location.search}`.slice(0, 500), form) : false;
    if (ok) { form.outerHTML = '<p class="ok">You\'re on the list. We\'ll email you when the offline map is ready.</p>'; ev('go_offline_joined'); }
    else b.textContent = 'Try again';
  });
})();
