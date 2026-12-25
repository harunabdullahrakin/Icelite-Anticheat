(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = (seed, n) => { const r = rng(seed), p = Array.from({ length: n + 2 }, r); return x => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return p[i % n] * (1 - t) + p[(i + 1) % n] * t; }; };

  /* ---------- pixel mountain scene ---------- */
  const C = { far: '#0d1d32', hill: '#102844', dark: '#173452', mid: '#24496d', lit: '#3b6c99', snow: '#b9e7ff', snowS: '#76b8e8', tree: '#091522', ground: '#07101c', flag: '#65b6ff', pole: '#e0f4ff' };
  function drawScene(cv) {
    const PX = innerWidth < 700 ? 4 : 6, seed = +cv.dataset.seed || 7, tall = cv.dataset.scene === 'summit';
    const cols = Math.ceil(innerWidth / PX), rows = 64;
    cv.width = cols; cv.height = rows; cv.style.aspectRatio = `${cols} / ${rows}`;
    const g = cv.getContext('2d'), n2 = noise(seed + 9, 64), n1 = noise(seed, 64);
    const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    let fl = 0; const base = rows - 6, cx = Math.round(cols / 2), hw = Math.min(46, cols * .4), h = tall ? 46 : 42, peakY = base - h;
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (x < 0 || x >= cols) continue;
      const d = Math.abs(x - cx) / hw, jag = Math.round((n2(x / 3) - .5) * 4);
      const top = Math.round(peakY + d * h + jag * d);
      for (let y = top; y < base; y++) {
        const depth = y - top, left = x < cx; let col = left ? C.dark : C.mid;
        if (depth < 9 - d * 6 + jag) col = left ? C.snowS : C.snow;
        else if ((x + y) % 2 === 0 && depth < 14) col = left ? C.dark : C.lit;
        px(x, y, col);
      }
      if (x === cx) fl = top;
    }
    for (let y = fl - 10; y < fl; y++) px(cx, y, C.pole); for (let fx = 1; fx < 7; fx++) for (let fy = 0; fy < 3; fy++) px(cx + fx, fl - 10 + fy, C.flag);
    for (let x = 0; x < cols; x++) { const t = base - 1 - Math.round(n1(x / 20) * 4); for (let y = t; y < rows; y++) px(x, y, C.ground); }
  }
 ;
  /* ---------- stars (fixed, drifts slowly with scroll) ---------- */
  const sc = $('#stars'); let stars = [], sctx, sw, sh;
  function initStars() {
    if (!sc) return; const S = 3; sw = Math.ceil(innerWidth / S); sh = Math.ceil(innerHeight / S);
    sc.width = sw; sc.height = sh; sctx = sc.getContext('2d'); const R = rng(42);
    stars = Array.from({ length: Math.round(sw * sh / 4500) }, () => ({ x: Math.floor(R() * sw), y: Math.floor(R() * sh), a: .25 + R() * .6, b: R() > .86 }));
  }
  function paintStars(off) {
    if (!sctx) return; sctx.clearRect(0, 0, sw, sh);
    for (const s of stars) { const y = ((s.y - off) % sh + sh) % sh; sctx.fillStyle = s.b ? `rgba(119,205,255,${s.a + .2})` : `rgba(201,229,255,${s.a})`; sctx.fillRect(s.x, Math.floor(y), 1, 1); }
  }

  /* ---------- smooth scroll-linked motion ---------- */
  const scenes = $$('canvas.pixel'), hero = $('.hero-section'), nav = $('.nav-wrapper');
  let cur = scrollY, raf = 0;
  function frame() {
    const target = scrollY; cur += (target - cur) * .09; if (Math.abs(target - cur) < .1) cur = target;
    paintStars(cur * .05);
    if (hero && !reduce) { const p = Math.min(cur, hero.offsetHeight); $('.hero-scene').style.transform = `translate3d(0,${p * .16}px,0)`; $('.hero-content').style.transform = `translate3d(0,${p * -.08}px,0)`; $('.hero-content').style.opacity = 1 - Math.min(.6, p / hero.offsetHeight * .9); }
    raf = cur === target ? 0 : requestAnimationFrame(frame);
  }
  const kick = () => { nav && nav.classList.toggle('nav-scrolled', scrollY > 16); if (!raf) raf = requestAnimationFrame(frame); };

  function setup() { scenes.forEach(drawScene); initStars(); paintStars(0); kick(); }
  addEventListener('scroll', kick, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 150); });
  setup();

  /* ---------- reveal, faq, mobile menu ---------- */
  const rv = $$('.reveal');
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('reveal-active'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px' }); rv.forEach(el => io.observe(el)); } else rv.forEach(el => el.classList.add('reveal-active'));
  document.addEventListener('click', e => {
    const t = e.target.closest('.faq-trigger');
    if (t) { const item = t.closest('.faq-item'), open = !item.classList.contains('active'); $$('.faq-item', item.parentElement).forEach(i => { i.classList.remove('active'); $('.faq-trigger', i).setAttribute('aria-expanded', 'false'); }); if (open) { item.classList.add('active'); t.setAttribute('aria-expanded', 'true'); } return; }
    const links = $('.nav-links'); if (!links) return;
    if (e.target.closest('.mobile-toggle')) { const open = links.classList.toggle('open'); $('.mobile-toggle').setAttribute('aria-expanded', String(open)); } else { links.classList.remove('open'); const toggle = $('.mobile-toggle'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
  });
})();
