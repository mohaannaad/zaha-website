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

  /* Clients orbit the mark: two tilted rings turning together, nearer discs are larger and in front */
  $$('.orbit').forEach(box => {
    const list = $$('li', box), who = $('.who', box.closest('section')), rings = $$('ellipse', box);
    const split = [5, 0, 10], speed = .11, tilt = -.2 * (rtl ? -1 : 1); let W, H, D, R;
    const items = []; split.forEach((n, r) => { for (let k = 0; k < n; k++) items.push({ r, a: k / n * Math.PI * 2 + (r ? 0 : Math.PI / 10), // offset keeps the rings from lining up
       s: 1, el: null }); });
    items.sort((p, q) => (p.a * 7 + p.r) % 5 - (q.a * 7 + q.r) % 5).forEach((it, i) => { it.el = list[i]; });
    box.classList.add('live');
    const size = () => {
      W = box.clientWidth; H = box.clientHeight; D = list[0].offsetWidth; const x = W / 2 - D * .62, y = H / 2 - D * .8;
      R = [.56, .78, 1].map(k => [x * k, y * k * (k < 1 ? .94 : 1)]);
      rings.forEach((e, i) => { e.setAttribute('cx', W / 2); e.setAttribute('cy', H / 2); e.setAttribute('rx', R[i][0]); e.setAttribute('ry', R[i][1]); e.setAttribute('transform', `rotate(${tilt * R[i][1] / R[i][0] * 57.3} ${W / 2} ${H / 2})`); });
    };
    let now = 0, held = false, pace = 1, shown = false, timer;
    const show = i => {
      now = i; list.forEach((l, k) => l.classList.toggle('on', k === i)); who.classList.add('swap');
      clearTimeout(timer); timer = setTimeout(() => { who.textContent = $('.nm', list[i]).textContent; who.classList.remove('swap'); }, 230);
    };
    const draw = dt => {
      pace += ((held ? .08 : 1) - pace) * .06;
      items.forEach(it => {
        it.a += dt * speed * pace * (rtl ? -1 : 1);
        const [rx, ry] = R[it.r], t = tilt * ry / rx, x = Math.cos(it.a) * rx, y = Math.sin(it.a) * ry, z = (Math.sin(it.a) + 1) / 2, on = it.el === list[now];
        it.s += ((on ? 1.32 : .62 + z * .46) - it.s) * (dt ? .09 : 1);
        it.el.style.transform = `translate(${W / 2 + x * Math.cos(t) - y * Math.sin(t) - D / 2}px,${H / 2 + x * Math.sin(t) + y * Math.cos(t) - D / 2}px) scale(${it.s})`;
        it.el.style.zIndex = on ? 120 : Math.round(z * 100); it.el.style.filter = on ? 'none' : `brightness(${.8 + z * .2})`;
      });
    };
    size(); show(0); draw(0); addEventListener('resize', () => { size(); draw(0); });
    if (still) { list.forEach((l, i) => l.addEventListener('pointerenter', () => { show(i); draw(0); })); return; }
    list.forEach((l, i) => { l.addEventListener('pointerenter', () => { held = true; show(i); }); l.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') held = false; }); });
    box.addEventListener('pointerleave', () => { held = false; });
    let clock = 0;
    gsap.ticker.add((t, ms) => { if (!shown) return; const dt = Math.min(ms, 50) / 1000; draw(dt); if (!held && (clock += dt) > 2.6) { clock = 0; show((now + 1) % list.length); } });
    new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(box);
  });

  /* Magnetic buttons */
  if (!still && matchMedia('(hover:hover)').matches) $$('[data-magnet]').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  $$('.client img,.orbit li img').forEach(i => { const bad = () => i.remove(); i.complete && !i.naturalWidth ? bad() : i.addEventListener('error', bad); });
})();
