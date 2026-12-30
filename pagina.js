/* Menu, titoli che si alzano come tessere, servizi che si girano, video di Instagram. */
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

  // icone degli sport: cambiano da sole finché si vedono; "Ferma" le blocca insieme al nastro
  const icone = document.querySelector('.icone');
  if (icone && !calm) {
    const im = [...icone.children], stop = document.querySelector('.pausa'); let k = 0, vista = false;
    new IntersectionObserver(e => { vista = e[0].isIntersecting; }, { threshold: .25 }).observe(icone);
    setInterval(() => {
      const n = (k + 1) % im.length; if (!vista || document.hidden || !im[n].complete || stop.textContent !== 'Ferma') return;
      im.forEach((f, i) => { f.className = i === k ? 'via' : i === n ? 'on' : ''; }); k = n;
    }, 2200);
  }

  // il video fra le tessere di Instagram parte solo quando si vede
  const clip = document.querySelector('.fila video');
  if (clip && !calm) new IntersectionObserver(e => { if (e[0].isIntersecting) clip.play().catch(() => {}); else clip.pause(); }, { threshold: .3 }).observe(clip);

  // servizi: il problema si gira e diventa la soluzione
  const flip = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { flip.unobserve(e.target); setTimeout(() => e.target.classList.add('girata'), calm ? 0 : 700 + 260 * e.target.dataset.n); } }), { threshold: .6 });
  document.querySelectorAll('.tessera').forEach((t, i) => { t.dataset.n = innerWidth < 760 ? 0 : i; flip.observe(t); t.addEventListener('click', () => t.classList.toggle('girata')); });
})();
