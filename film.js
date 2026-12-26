/* Le scene 3D del domino. Sono filmati senza testo (cartella film/):
   - .apertura parte da sola una volta;
   - .scena segue lo scorrimento della pagina, avanti e indietro. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tall = matchMedia('(max-aspect-ratio: 4/5)');
  const url = n => `film/${n}-${tall.matches ? 'v' : 'o'}`;

  const open = document.querySelector('.apertura video');
  const start = () => {
    open.poster = url('apertura') + '.webp'; if (calm) return;
    open.src = url('apertura') + '.mp4'; const p = open.play(); if (p) p.catch(() => {});
  };
  start(); tall.addEventListener('change', start);

  document.querySelectorAll('.scena').forEach(s => {
    const v = s.querySelector('video'), words = s.querySelectorAll('[data-da]'), name = s.dataset.film;
    let want = 0, cur = 0, raf = 0, ready = false, asked = '';
    const prog = () => { const r = s.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))); };
    const text = p => words.forEach(w => w.classList.toggle('on', calm ? w.hasAttribute('data-fermo') : p >= +w.dataset.da && p < +w.dataset.a)) || s.style.setProperty('--p', calm ? 1 : p.toFixed(3));
    v.poster = url(name) + (calm ? '-fine' : '') + '.webp'; text(prog());
    if (calm) return s.classList.add('ferma');
    // il file si scarica per intero: così il video risponde subito in entrambe le direzioni
    const load = async () => {
      const u = url(name); if (asked === u) return; asked = u;
      try {
        const b = await (await fetch(u + '.mp4')).blob(); v.src = URL.createObjectURL(b);
      } catch { v.src = u + '.mp4'; }
      v.load(); v.addEventListener('loadeddata', () => { ready = true; const p = v.play(); if (p) p.then(() => { v.pause(); tick(); }).catch(() => {}); tick(); }, { once: true });
    };
    const tick = () => {
      raf = 0; want = prog(); cur += (want - cur) * .16; if (Math.abs(want - cur) < .0008) cur = want; text(cur);
      if (ready && !v.seeking) { const t = Math.min(v.duration - .02, cur * v.duration); if (Math.abs(t - v.currentTime) > .012) v.currentTime = t; }
      if (cur !== want || v.seeking) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(e => { if (e[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(s);
    tall.addEventListener('change', () => { v.poster = url(name) + '.webp'; if (asked) { ready = false; load(); } });
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  });
})();
