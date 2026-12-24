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
  /* Light / dark: remembered on this device */
  const root = document.documentElement, mode = $('.mode'), tint = $('meta[name=theme-color]');
  const label = () => { const d = root.dataset.theme === 'dark', t = d ? mode.dataset.light : mode.dataset.dark; mode.title = t; mode.setAttribute('aria-label', t); if (tint) tint.content = d ? '#080b22' : '#f1f3f7'; };
  mode.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark', set = () => { root.dataset.theme = next; label(); }, r = mode.getBoundingClientRect();
    try { localStorage.setItem('zaha-theme', next); } catch (e) {}
    if (still || !document.startViewTransition) return set();
    root.style.setProperty('--tx', r.left + r.width / 2 + 'px'); root.style.setProperty('--ty', r.top + r.height / 2 + 'px');
    root.classList.add('theming'); document.startViewTransition(set).finished.finally(() => root.classList.remove('theming'));
  });
  if (!root.dataset.theme) root.dataset.theme = 'light';
  label();
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (sub.classList.contains('open')) { setSub(false); subBtn.focus(); } else if (nav.classList.contains('open')) { menu(false); burger.focus(); }
  });
  /* The light under the bar marks the current page */
  const here = $('[data-here]');
  const light = () => {
    if (!here) { glow.style.opacity = 0; return; }
    const r = here.getBoundingClientRect(), h = header.getBoundingClientRect();
    glow.style.opacity = 1; glow.style.width = r.width + 'px'; glow.style.transform = `translateX(${r.left - h.left}px)`;
  };
  const top = () => header.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', top, { passive: true }); addEventListener('resize', light); top(); light(); document.fonts.ready.then(light);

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

  /* Process tracks: the line fills step by step while visible */
  $$('.track').forEach((track, q) => {
    const steps = $$('li', track), n = steps.length; let i = still ? n - 1 : 0, t;
    const draw = () => { track.style.setProperty('--p', i / (n - 1)); steps.forEach((r, k) => { r.classList.toggle('done', k < i); r.classList.toggle('now', k === i); }); }; draw();
    if (!still) new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(() => { i = (i + 1) % n; draw(); }, 1900 + q * 250); }, { threshold: .4 }).observe(track);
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
    $$('.date input', form).forEach(d => { const mark = () => d.parentNode.classList.toggle('has', !!d.value); d.addEventListener('input', mark); mark(); });
    fields.forEach(f => f.addEventListener('blur', () => f.value && check(f)));
    form.addEventListener('submit', e => {
      e.preventDefault(); const bad = fields.filter(f => !check(f));
      if (bad.length) { bad[0].focus(); return; }
      send(fields.filter(f => f.value).map(f => `${$(`label[for=${f.id}]`).textContent}: ${f.value}`)); status.textContent = form.dataset.done;
    });
  });

  /* Clients page: the light visits every client in a scattered order (5 and 16 share no factor) */
  $$('.whos').forEach(box => {
    const li = $$('li', box); let i = 0, timer;
    if (still) return;
    const step = () => { li[i].classList.remove('lit'); i = (i + 5) % li.length; li[i].classList.add('lit'); };
    new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) { li[i].classList.add('lit'); timer = setInterval(step, 1900); } }, { threshold: .15 }).observe(box);
  });

  /* Careers traits: 11 x 7 dots, one behaviour each. fn returns [glow 0..1, shift x, shift y] */
  const X = 11, Y = 7, mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), near = (d, w) => Math.max(0, 1 - Math.abs(d) / w);
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  const shapes = [(x, y) => Math.hypot(x, y) - 2.9, (x, y) => Math.max(Math.abs(x), Math.abs(y)) - 2, (x, y) => (Math.abs(x) + Math.abs(y)) - 3];
  const acts = [
    (x, y, t) => { const p = t / 2.2, i = Math.floor(p) % 3, k = ease(Math.min(1, (p % 1) * 2)); return [near(mix(shapes[(i + 2) % 3](x, y), shapes[i](x, y), k), 1), 0, 0]; },
    (x, y, t) => { const p = t / 2.6 + hash(x, y), g = hash(x + Math.floor(p) * 3, y + 9); return [g > .74 ? Math.sin((p % 1) * Math.PI) ** 2 : 0, 0, 0]; },
    (x, y, t) => { const d = (rtl ? -x : x) + Math.abs(y) * .9, h = ((t * 3.4) % 15) - 6; return [Math.max(near(d - h, 1), near(d - h + 2.6, 1) * .45), 0, 0]; },
    (x, y, t) => { const w = Math.sin(x * .62 + t * 1.7) * 1.25; return [Math.max(near(y, 1), near(y, 2) * .5), 0, w]; },
    (x, y, t, m) => { const d = Math.hypot(x - m[0], y - m[1]), r = (t * 3.6) % 9, g = near(d - r, 1.3) * Math.min(1, 1.5 - r / 6); return [Math.max(g, near(d, .9)), 0, 0]; },
    /* About: a person comes into view under a passing scan; rings close in on one point; steps climb */
    (x, y, t) => { const on = Math.hypot(x, y + 1.8) < 1.4 || (y >= 1 && Math.abs(x) <= y + .5), s = Math.sin(t * 1.1) * 6.5, k = near(x - s, 2.6); return [on ? .72 + k * .28 : k * .3, 0, 0]; },
    (x, y, t) => { const d = Math.hypot(x, y), r = 6 - (t * 2.6) % 6; return [Math.max(near(d - r, 1) * Math.min(1, 1.35 - r / 6), near(d, .9)), 0, 0]; },
    (x, y, t) => { const c = ((rtl ? -x : x) + 5) / 2, i = Math.round(c), up = 3 - y; if (Math.abs(c - i) > .1 || c < 0) return [0, 0, 0]; const q = (t * .9) % 6.5, h = 1 + (i * 1.2) * ease(Math.max(0, Math.min(1, q - i * .4))) * ease(Math.min(1, 6.5 - q)); return [Math.max(0, Math.min(1, h - up)), 0, 0]; }
  ];
  $$('canvas[data-fit]').forEach(cv => {
    const c = cv.getContext('2d'), act = acts[+cv.dataset.fit], card = cv.closest('li'); let w, u, on = false, m = [0, 0], to = [0, 0], t0 = 0, raf;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; cv.width = w * d; cv.height = w * Y / X * d; c.setTransform(d, 0, 0, d, 0, 0); u = w / X; };
    const paint = t => {
      c.clearRect(0, 0, w, w); m[0] += (to[0] - m[0]) * .12; m[1] += (to[1] - m[1]) * .12;
      for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) {
        const [g, sx, sy] = act(i - (X - 1) / 2, j - (Y - 1) / 2, t, m);
        c.fillStyle = `rgba(${mix(143, 245, g) | 0},${mix(155, 143, g) | 0},${mix(224, 41, g) | 0},${mix(.38, 1, g)})`;
        c.beginPath(); c.arc((i + .5 + sx) * u, (j + .5 + sy * .8) * u, u * mix(.1, .27, g), 0, 7); c.fill();
      }
    };
    const loop = n => { paint(n / 1000 - t0); raf = on && requestAnimationFrame(loop); };
    size(); paint(1.6); new ResizeObserver(() => { size(); paint(1.6); }).observe(cv);
    if (still) return;
    new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(cv);
    card.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); to = [Math.max(-5, Math.min(5, (e.clientX - r.left) / u - X / 2)), Math.max(-3, Math.min(3, (e.clientY - r.top) / u - Y / 2))]; });
    card.addEventListener('pointerleave', () => { to = [0, 0]; });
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
    const go = to => { goal = to; tween && tween.kill(); if (still) { at.p = to; draw(); } else tween = gsap.to(at, { p: to, duration: .85, ease: 'power3.inOut', onUpdate: draw }); };
    cards[0].style.setProperty('--k', 0); size(); addEventListener('resize', size);
    let clock; const run = () => { clearInterval(clock); if (seen && !busy && !still) clock = setInterval(() => go(goal + 1), 2200); };
    $('.next', section).addEventListener('click', () => { go(goal + 1); run(); }); $('.prev', section).addEventListener('click', () => { go(goal - 1); run(); });
    let drag = null;
    deck.addEventListener('pointerdown', e => { drag = { x: e.clientX, p: at.p, moved: 0, id: e.pointerId, card: e.target.closest('li') }; busy = true; run(); });
    deck.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (drag.moved > 6) { if (!deck.hasPointerCapture(drag.id)) deck.setPointerCapture(drag.id); tween && tween.kill(); at.p = drag.p - dx * dir / step; draw(); } });
    const drop = e => {
      if (!drag) return; const { moved, card, p } = drag; drag = null;
      if (moved > 6) go(Math.round(at.p + (at.p - p) * .25)); else if (card && e.type === 'pointerup') { let d = ((cards.indexOf(card) - goal) % n + n) % n; if (d > n / 2) d -= n; go(goal + d); }
      busy = false; run();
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
