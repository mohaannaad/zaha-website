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
  const items = $$('[data-spy]'), here = $('[data-here]'); let current;
  const light = () => {
    if (!current) { glow.style.opacity = 0; return; }
    const r = current.getBoundingClientRect(), h = header.getBoundingClientRect();
    glow.style.opacity = 1; glow.style.width = r.width + 'px'; glow.style.transform = `translateX(${r.left - h.left}px)`;
  };
  const spy = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    if (here || !items.length) { if (!here) return; if (!current) { current = here; light(); } return; }
    const mid = innerHeight * .45; let next = items[0];
    items.forEach(i => { const s = i.dataset.spy && $(i.dataset.spy); if (s && s.getBoundingClientRect().top <= mid) next = i; });
    if ($('#contact').getBoundingClientRect().top <= mid) next = null;
    if (next !== current) { current = next; items.forEach(i => i.classList.toggle('now', i === current)); light(); }
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', light); spy(); document.fonts.ready.then(light);

  /* Particle story follows the scroll */
  $$('canvas[data-shape]').forEach(c => ZahaCloud(c, { rtl, still, solo: c.dataset.shape }));
  const cloud = $('.sky') && ZahaCloud($('.sky canvas'), { rtl, still }), steps = $$('.step'), dots = $$('.rail i'), rail = $('.rail'), heroIn = $('.hero .wrap');
  const follow = () => {
    const h = innerHeight; let v = 0;
    steps.forEach(s => { const r = s.getBoundingClientRect(); v += Math.max(0, Math.min(1, (h * .95 - r.top) / (h * .75))); });
    const edge = Math.max(0, Math.min(h * 1.2, steps[0].getBoundingClientRect().top));
    const out = Math.max(0, Math.min(1, (h * (wide ? .8 : .88) - edge) / (h * .28)));
    heroIn.style.opacity = 1 - out; heroIn.style.visibility = out === 1 ? 'hidden' : '';
    cloud && cloud.set(v); const n = Math.round(v) - 1; rail.classList.toggle('show', n >= 0 && edge < h * .4); dots.forEach((d, i) => d.classList.toggle('on', i === n));
  };
  if (steps.length) { addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow(); }

  document.fonts.ready.then(() => {
    if (still) { $$('[data-rise]').forEach(e => e.style.visibility = 'visible'); return; }
    /* Headlines rise line by line out of a mask */
    $$('[data-rise]').forEach(el => {
      const hero = el.closest('.hero,.inner');
      SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln', onSplit: s => {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(s.lines, { yPercent: 115, duration: 1.25, ease: 'expo.out', stagger: .09, delay: hero ? .35 : 0, scrollTrigger: hero ? null : { trigger: el, start: 'top 88%', once: true } });
      } });
    });
    if ($('.hero-row')) gsap.from('.hero-row>*', { opacity: 0, y: 30, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .95 });
    steps.forEach(s => gsap.from($$('p,.tags li', s), { opacity: 0, y: 26, duration: 1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: $('p', s), start: 'top 88%', once: true } }));

    /* On phones the text fades before it crosses the cloud */
    if (!wide) $$('.step-in').forEach(s => gsap.fromTo(s, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: s, start: 'top 46%', end: 'top 24%', scrub: true } }));

    /* Numbers count up once */
    $$('[data-count]').forEach(el => { const end = +el.dataset.count, o = { v: 0 }; gsap.to(o, { v: end, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => el.textContent = Math.round(o.v) }); });

    /* First regulator card recedes as the second lands on it */
    if (wide && $('.reg.a')) gsap.to('.reg.a', { scale: .93, ease: 'none', scrollTrigger: { trigger: '.reg.b', start: 'top bottom', end: 'top 100px', scrub: true } });

    /* Statement brightens with the scroll */
    if ($('.say')) {
    const say = SplitText.create('.say', { type: 'words' });
    gsap.from(say.words, { opacity: .16, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    }
    const live = $('.world .live');
    if (live) { const len = live.getTotalLength(); gsap.fromTo(live, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.world', start: 'top 75%', once: true } }); }
    /* Lists arrive in sequence */
    $$('[data-list]').forEach(l => gsap.from(l.children, { opacity: 0, y: 34, duration: 1, ease: 'expo.out', stagger: .06, clearProps: 'transform,opacity', scrollTrigger: { trigger: l, start: 'top 86%', once: true } }));
    ScrollTrigger.refresh();
  });

  /* Process lists advance while visible */
  $$('.ui').forEach(ui => {
    const rows = $$('.row', ui); let i = still ? rows.length - 1 : 0, t;
    const draw = () => rows.forEach((r, k) => { r.classList.toggle('done', k < i); r.classList.toggle('now', k === i); }); draw();
    if (!still) new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(() => { i = (i + 1) % rows.length; draw(); }, 1700); }, { threshold: .4 }).observe(ui);
  });

  /* Step visuals: advance while on screen, stop for good once someone picks a step */
  $$('[data-cycle]').forEach(box => {
    const btns = $$('button[aria-pressed]', box), seal = $('.seal', box), rows = $$('.id dl div', box);
    let i = 0, timer, stopped = still;
    const go = n => {
      i = n; btns.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
      if (seal) { seal.dataset.step = n; $('output', seal).textContent = btns[n].dataset.note; }
      rows.forEach((r, k) => r.classList.toggle('on', k <= n));
    };
    const halt = () => { clearInterval(timer); box.classList.remove('auto'); };
    btns.forEach((b, k) => b.addEventListener('click', () => { stopped = true; halt(); go(k); }));
    let visible = false;
    const run = () => { halt(); if (visible && !stopped) { box.classList.add('auto'); timer = setInterval(() => go((i + 1) % btns.length), 3200); } };
    if ('hover' in box.dataset && matchMedia('(hover:hover)').matches) {
      btns.forEach((b, k) => b.addEventListener('pointerenter', () => { halt(); go(k); })); box.addEventListener('pointerleave', run);
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: .35 }).observe(box);
    go(0);
  });

  /* One dot per million records, filled when seen */
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: .3 });
  $$('.dots').forEach(d => seen.observe(d));

  /* Forms open the visitor's email app. Replace send() with an API call in development. */
  $$('form[data-mail]').forEach(form => {
    const status = $('.form-status', form), fields = $$('input,select,textarea', form);
    const send = lines => { location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(lines.join('\n'))}`; };
    const check = f => {
      const msg = f.validity.valueMissing ? form.dataset.required : f.validity.typeMismatch ? form.dataset.email : '';
      document.getElementById(f.id + '-err').textContent = msg; f.setAttribute('aria-invalid', !!msg); return !msg;
    };
    fields.forEach(f => f.addEventListener('blur', () => f.value && check(f)));
    form.addEventListener('submit', e => {
      e.preventDefault(); const bad = fields.filter(f => !check(f));
      if (bad.length) { bad[0].focus(); return; }
      send(fields.filter(f => f.value).map(f => `${$(`label[for=${f.id}]`).textContent}: ${f.value}`)); status.textContent = form.dataset.done;
    });
  });

  /* Clients deck: endless, moves one card at a time, can be dragged */
  $$('.deck').forEach(deck => {
    const cards = $$('li', deck), n = cards.length, dir = rtl ? -1 : 1, section = deck.closest('section');
    let step, grow, goal = 0, busy = false, seen = false, tween; const at = { p: 0 };
    deck.classList.add('live');
    const draw = () => cards.forEach((c, i) => {
      let d = ((i - at.p) % n + n) % n; if (d > n / 2) d -= n;
      const near = Math.max(0, 1 - Math.abs(d)), k = near * near * (3 - 2 * near);
      c.style.setProperty('--k', k.toFixed(4));
      const x = d * step + Math.sign(d) * Math.min(1, Math.abs(d)) * grow / 2;
      c.style.transform = `translate(-50%,-50%) translateX(${(x * dir).toFixed(2)}px)`; c.style.visibility = Math.abs(d) > n / 2 - .6 ? 'hidden' : 'visible';
    });
    const size = () => { const s = getComputedStyle(cards[0]), w = parseFloat(s.width) / (1 + parseFloat(s.getPropertyValue('--k') || 0) * .85); step = w + parseFloat(getComputedStyle($('ul', deck)).columnGap || 12); grow = w * .85; draw(); };
    const go = to => { goal = to; tween && tween.kill(); if (still) { at.p = to; draw(); } else tween = gsap.to(at, { p: to, duration: 1.15, ease: 'power3.inOut', onUpdate: draw }); };
    cards[0].style.setProperty('--k', 0); size(); addEventListener('resize', size);
    let clock; const run = () => { clearInterval(clock); if (seen && !busy && !still) clock = setInterval(() => go(goal + 1), 2900); };
    $('.next', section).addEventListener('click', () => { go(goal + 1); run(); }); $('.prev', section).addEventListener('click', () => { go(goal - 1); run(); });
    deck.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { busy = true; run(); } });
    deck.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { busy = false; run(); } });
    let drag = null;
    deck.addEventListener('pointerdown', e => { drag = { x: e.clientX, p: at.p, moved: 0, id: e.pointerId, card: e.target.closest('li') }; busy = true; run(); });
    deck.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (drag.moved > 6) { if (!deck.hasPointerCapture(drag.id)) deck.setPointerCapture(drag.id); tween && tween.kill(); at.p = drag.p - dx * dir / step; draw(); } });
    const drop = e => {
      if (!drag) return; const { moved, card, p } = drag; drag = null;
      if (moved > 6) go(Math.round(at.p + (at.p - p) * .25)); else if (card && e.type === 'pointerup') { let d = ((cards.indexOf(card) - goal) % n + n) % n; if (d > n / 2) d -= n; go(goal + d); }
      busy = e.pointerType === 'mouse' && deck.matches(':hover'); run();
    };
    deck.addEventListener('pointerup', drop); deck.addEventListener('pointercancel', drop);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .3 }).observe(deck);
  });

  /* Magnetic buttons */
  if (!still && matchMedia('(hover:hover)').matches) $$('[data-magnet]').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  $$('.client img').forEach(i => { const bad = () => i.remove(); i.complete && !i.naturalWidth ? bad() : i.addEventListener('error', bad); });
})();
