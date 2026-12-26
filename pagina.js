/* Menu, titoli che si alzano come tessere, schermate di SuiteASD, tessere che si girano. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, menu = document.getElementById('menu'), open = document.getElementById('apri');
  const set = on => { root.classList.toggle('menu', on); open.setAttribute('aria-expanded', on); open.textContent = on ? 'Chiudi' : 'Menu'; };
  open.addEventListener('click', () => set(!root.classList.contains('menu')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });

  // la testata prende il colore di ciò che ha sotto
  const top = document.querySelector('.top'), light = [...document.querySelectorAll('[data-chiaro]')];
  const tint = () => {
    const y = top.offsetHeight / 2;
    top.classList.toggle('scura', light.some(s => { const r = s.getBoundingClientRect(), f = s.dataset.chiaro; return f && r.height > innerHeight + 1 ? -r.top / (r.height - innerHeight) > +f && r.bottom > y : r.top <= y && r.bottom > y; }));
  };
  addEventListener('scroll', tint, { passive: true }); tint();

  // ogni parola di un titolo si alza come un tassello
  if (!calm) {
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('su'); seen.unobserve(e.target); } }), { threshold: .35 });
    document.querySelectorAll('.alza').forEach(h => {
      const t = h.textContent.trim().split(/\s+/); h.setAttribute('aria-label', t.join(' ')); if (!/^H\d$/.test(h.tagName)) h.setAttribute('role', 'text');
      h.replaceChildren(...t.flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); return i ? [' ', s] : [s]; }));
      root.classList.add('js'); seen.observe(h);
    });
  }

  // SuiteASD: le schermate salgono con la pagina, si alzano e si coricano come tasselli
  document.querySelectorAll('.passi').forEach(box => {
    const t = [...box.querySelectorAll('.voci li')], s = [...box.querySelectorAll('.schermate li')], voci = box.querySelector('.voci');
    let act = -1, raf = 0;
    const move = () => {
      raf = 0; const top = voci.offsetWidth > box.offsetWidth * .8 ? voci.offsetHeight : 0, mid = top + (innerHeight - top) / 2;
      let best = 0, near = 1e9;
      s.forEach((li, i) => {
        const r = li.getBoundingClientRect(), d = (r.top + r.height / 2 - mid) / innerHeight;
        if (Math.abs(d) < near) { near = Math.abs(d); best = i; }
        if (calm || Math.abs(d) > 1.6) return;
        const q = Math.max(0, Math.abs(d) - .12), im = li.firstElementChild;
        im.style.transform = q ? `rotateX(${(d > 0 ? -1 : 1) * Math.min(62, q * 78)}deg)` : 'none';
        im.style.transformOrigin = d > 0 ? '50% 0' : '50% 100%';
        im.style.filter = `brightness(${Math.max(.25, 1 - q * 1.1)})`;
      });
      if (best !== act) { act = best; t.forEach((x, i) => { x.classList.toggle('on', i === act); x.classList.toggle('prima', i < act); }); }
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
    addEventListener('resize', move); move();
  });

  // servizi: il problema si gira e diventa la soluzione
  const flip = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { flip.unobserve(e.target); setTimeout(() => e.target.classList.add('girata'), calm ? 0 : 700 + 260 * e.target.dataset.n); } }), { threshold: .6 });
  document.querySelectorAll('.tessera').forEach((t, i) => { t.dataset.n = innerWidth < 760 ? 0 : i; flip.observe(t); t.addEventListener('click', () => t.classList.toggle('girata')); });
})();
