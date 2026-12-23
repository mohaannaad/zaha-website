(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, rtl = document.dir === 'rtl', wide = matchMedia('(min-width:821px)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* Smooth scroll */
  let lenis = null;
  if (!still) {
    lenis = new Lenis({ lerp: .09, anchors: true });
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  /* Header */
  const header = $('.header'), burger = $('.burger'), nav = $('.nav'), glow = $('.glow'), subBtn = $('.sub-btn'), sub = $('.sub');
  const setSub = o => { sub.classList.toggle('open', o); subBtn.setAttribute('aria-expanded', o); };
  const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); if (!o) setSub(false); if (lenis) o ? lenis.stop() : lenis.start(); };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  subBtn.addEventListener('click', () => setSub(!sub.classList.contains('open')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  document.addEventListener('click', e => { if (!e.target.closest('.has-sub')) setSub(false); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (sub.classList.contains('open')) { setSub(false); subBtn.focus(); } else if (nav.classList.contains('open')) { menu(false); burger.focus(); }
  });
  /* The light under the bar slides to the section being read */
  const items = $$('[data-spy]'); let current;
  const light = () => {
    if (!current) { glow.style.opacity = 0; return; }
    const r = current.getBoundingClientRect(), h = header.getBoundingClientRect();
    glow.style.opacity = 1; glow.style.width = r.width + 'px'; glow.style.transform = `translateX(${r.left - h.left}px)`;
  };
  const spy = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    const mid = innerHeight * .45; let next = items[0];
    items.forEach(i => { const s = i.dataset.spy && $(i.dataset.spy); if (s && s.getBoundingClientRect().top <= mid) next = i; });
    if ($('#contact').getBoundingClientRect().top <= mid) next = null;
    if (next !== current) { current = next; items.forEach(i => i.classList.toggle('now', i === current)); light(); }
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', light); spy(); document.fonts.ready.then(light);

  /* Particle story follows the scroll */
  const cloud = ZahaCloud($('.sky canvas'), { rtl, still }), steps = $$('.step'), dots = $$('.rail i'), rail = $('.rail'), heroIn = $('.hero .wrap');
  const follow = () => {
    const h = innerHeight; let v = 0;
    steps.forEach(s => { const r = s.getBoundingClientRect(); v += Math.max(0, Math.min(1, (h * .95 - r.top) / (h * .75))); });
    const edge = Math.max(0, Math.min(h * 1.2, steps[0].getBoundingClientRect().top));
    const out = Math.max(0, Math.min(1, (h * (wide ? .8 : .88) - edge) / (h * .28)));
    heroIn.style.opacity = 1 - out; heroIn.style.visibility = out === 1 ? 'hidden' : '';
    cloud && cloud.set(v); const n = Math.round(v) - 1; rail.classList.toggle('show', n >= 0 && edge < h * .4); dots.forEach((d, i) => d.classList.toggle('on', i === n));
  };
  addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();

  document.fonts.ready.then(() => {
    if (still) { $$('[data-rise]').forEach(e => e.style.visibility = 'visible'); return; }
    /* Headlines rise line by line out of a mask */
    $$('[data-rise]').forEach(el => {
      const hero = el.closest('.hero');
      SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln', onSplit: s => {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(s.lines, { yPercent: 115, duration: 1.25, ease: 'expo.out', stagger: .09, delay: hero ? .35 : 0, scrollTrigger: hero ? null : { trigger: el, start: 'top 88%', once: true } });
      } });
    });
    gsap.from('.hero-row>*', { opacity: 0, y: 30, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .95 });
    steps.forEach(s => gsap.from($$('p,.tags li', s), { opacity: 0, y: 26, duration: 1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: $('p', s), start: 'top 88%', once: true } }));

    /* On phones the text fades before it crosses the cloud */
    if (!wide) $$('.step-in').forEach(s => gsap.fromTo(s, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: s, start: 'top 46%', end: 'top 24%', scrub: true } }));

    /* Numbers count up once */
    $$('[data-count]').forEach(el => { const end = +el.dataset.count, o = { v: 0 }; gsap.to(o, { v: end, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => el.textContent = Math.round(o.v) }); });
    gsap.from('.ring .v', { strokeDasharray: '0 100', duration: 2, ease: 'expo.out', scrollTrigger: { trigger: '.ring', start: 'top 85%', once: true } });
    if (wide) gsap.from('.cell', { y: i => 60 + (i % 3) * 60, ease: 'none', scrollTrigger: { trigger: '.bento', start: 'top bottom', end: 'top 25%', scrub: true } });

    /* First regulator card recedes as the second lands on it */
    if (wide) gsap.to('.reg.a', { scale: .93, ease: 'none', scrollTrigger: { trigger: '.reg.b', start: 'top bottom', end: 'top 100px', scrub: true } });

    /* Statement brightens with the scroll */
    const say = SplitText.create('.say', { type: 'words' });
    gsap.from(say.words, { opacity: .16, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    const live = $('.route .live'), len = live.getTotalLength();
    gsap.fromTo(live, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.route', start: 'top 85%', end: 'bottom 55%', scrub: true } });
    ScrollTrigger.refresh();
  });

  /* Process lists advance while visible */
  $$('.ui').forEach(ui => {
    const rows = $$('.row', ui); let i = still ? rows.length - 1 : 0, t;
    const draw = () => rows.forEach((r, k) => { r.classList.toggle('done', k < i); r.classList.toggle('now', k === i); }); draw();
    if (!still) new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(() => { i = (i + 1) % rows.length; draw(); }, 1700); }, { threshold: .4 }).observe(ui);
  });

  /* Magnetic buttons */
  if (!still && matchMedia('(hover:hover)').matches) $$('[data-magnet]').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  const stop = $('.stopbtn'); stop.addEventListener('click', () => { const s = $('.clients').classList.toggle('stop'); stop.textContent = s ? stop.dataset.play : stop.dataset.pause; });
  $$('.client img').forEach(i => { const bad = () => i.remove(); i.complete && !i.naturalWidth ? bad() : i.addEventListener('error', bad); });
})();
