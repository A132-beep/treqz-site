// Comparison pages: read both treks' height at the pointer on the elevation chart.
document.querySelectorAll('.prof').forEach((p) => {
  const d = JSON.parse(p.dataset.p), svg = p.querySelector('svg'), tip = p.querySelector('.tip'), x = p.querySelector('.x');
  const at = (r, k) => { if (k > r[r.length - 1][0]) return null; const i = Math.max(1, r.findIndex((q) => q[0] >= k)), [a, b] = [r[i - 1], r[i]]; return Math.round(a[1] + (b[1] - a[1]) * (k - a[0]) / (b[0] - a[0] || 1)); };
  const off = () => { tip.hidden = true; x.style.opacity = 0; };
  p.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 1000, k = (u - d.l) / (1000 - d.l) * d.km;
    if (k < 0 || k > d.km) return off();
    tip.textContent = ''; tip.append(`${k.toFixed(1)} km`);
    d.t.forEach((t) => { const h = at(t.r, k); if (h !== null) tip.append(document.createElement('br'), `${t.n}: ${h.toLocaleString('en-IN')} m`); });
    tip.hidden = false; tip.style.left = Math.min(r.width - 90, Math.max(90, e.clientX - r.left)) + 'px';
    x.setAttribute('x1', u); x.setAttribute('x2', u); x.style.opacity = 1;
  });
  p.addEventListener('pointerleave', off);
});
