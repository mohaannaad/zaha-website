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
  /* With a mouse the list closes soon after the pointer leaves it; the short wait lets the pointer cross the gap below the button */
  const hasSub = $('.has-sub'); let leave = 0;
  hasSub.addEventListener('pointerenter', () => clearTimeout(leave));
  addEventListener('wheel', e => { if (!nav.classList.contains('open') && !hasSub.contains(e.target)) setSub(false); }, { passive: true });
  hasSub.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !nav.classList.contains('open')) leave = setTimeout(setSub, 260, false); });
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
  let from = scrollY;
  const top = () => {
    const y = scrollY; header.classList.toggle('scrolled', y > 30);
    if (y < 120) header.classList.remove('away');
    else if (Math.abs(y - from) < 6) return;
    else { const down = y > from; header.classList.toggle('away', down); }
    from = y;
    if (!nav.classList.contains('open') && !hasSub.matches(':hover') && !$(':focus-visible', hasSub)) setSub(false);
  };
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
    /* Home, from the numbers down: every block settles into place as the page moves, and lifts away again on the way back */
    if ($('.meter')) {
      const groups = [['.figs .head p'], ['.meter'], ['.nat'], ['.story-row .more'], ['.world'], ['.serv li'], ['.names .row'], ['.belt'], ['.ask']];
      groups.forEach(([q]) => $$(q).forEach(el => {
        const flat = el.matches('p,a.more,.row,.belt'), first = Math.min(...[...el.parentNode.children].filter(k => k.matches(q) && Math.abs(k.offsetTop - el.offsetTop) < 8).map(k => k.offsetLeft)), across = wide ? Math.abs(el.offsetLeft - first) / innerWidth : 0, late = rtl ? 0 : across;
        const lag = 130 * (rtl && wide ? Math.max(0, .6 - across) : late);
        gsap.from(el, { y: wide ? 110 : 60, scale: flat ? 1 : .93, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: `clamp(top bottom-=${10 + lag})`, end: `clamp(top bottom-=${innerHeight * .24 + lag})`, scrub: 1.1 } });
      }));
    }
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
    const run = () => { halt(); if (visible && !stopped) { box.classList.add('auto'); timer = setInterval(() => go((i + 1) % btns.length), +box.dataset.cycle || 3200); } };
    if ('hover' in box.dataset && matchMedia('(hover:hover)').matches) {
      btns.forEach((b, k) => b.addEventListener('pointerenter', () => { halt(); go(k); })); box.addEventListener('pointerleave', run);
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: .35 }).observe(box);
    go(0);
  });

  /* Meter: digits roll to the next figure; the running line under the figure keeps the time */
  $$('.meter').forEach(box => {
    const data = JSON.parse(box.dataset.meter), odo = $('.odo', box), caps = $$('.caps p', box), segs = $$('.segs button', box), arabic = u => u > '\u0600';
    const slot = (cls, order, list) => { const s = document.createElement('span'); s.className = cls; s.style.setProperty('--k', order); s.innerHTML = '<i>' + list.map(t => `<b>${t}</b>`).join('') + '</i>'; odo.append(s); return s; };
    const word = data.some(d => arabic(d[1])) ? slot('u w', 3, data.map(d => arabic(d[1]) ? d[1] : '')) : null;
    const digits = [0, 1, 2].map(k => slot('d', 2 - k, [...'0123456789'])), mark = slot('u', 3, data.map(d => arabic(d[1]) ? '' : d[1]));
    const size = (s, t) => { const b = document.createElement('b'); b.className = 'probe'; b.textContent = t; s.append(b); const w = b.getBoundingClientRect().width; b.remove(); return w; };
    const roll = (s, n, t) => { s.style.width = (t ? size(s, t) + (s === word ? parseFloat(getComputedStyle(odo).fontSize) * .16 : 0) : 0) + 'px'; s.style.opacity = t ? 1 : 0; s.firstChild.style.transform = `translateY(calc(var(--h) * ${-n}))`; };
    let i = 0;
    const show = n => {
      i = n; const [v, u] = data[n], p = v.padStart(3, ' ');
      digits.forEach((s, k) => roll(s, +p[k] || 0, p[k].trim())); roll(mark, n, arabic(u) ? '' : u); if (word) roll(word, n, arabic(u) ? u : '');
      caps.forEach((e, k) => e.classList.toggle('on', k === n)); segs.forEach((e, k) => { e.classList.toggle('on', k === n); e.setAttribute('aria-pressed', k === n); });
    };
    /* The section holds still while the scroll walks through the six figures, then the page moves on.
       Where the block is taller than the screen, or motion is reduced, it stays a normal section. */
    const figs = box.closest('.figs'), inner = box.parentNode; let hold = false, st;
    if (figs && !still) {
      const top = () => $('.header').offsetHeight, travel = () => innerHeight * .34 * data.length;
      const measure = () => {
        const h = inner.offsetHeight, room = innerHeight - top(); hold = h + 24 <= room;
        figs.classList.toggle('hold', hold); figs.style.setProperty('--pin', top() + (room - h) / 2 + 'px'); figs.style.setProperty('--travel', (hold ? travel() : 0) + 'px');
        box.classList.toggle('run', !hold && box.classList.contains('run'));
      };
      const lead = () => parseFloat(getComputedStyle(figs).paddingTop) - parseFloat(figs.style.getPropertyValue('--pin'));
      const walk = p => {
        if (!hold) return;
        const at = Math.min(p * data.length, data.length - .001), n = Math.floor(at);
        segs.forEach((e, k) => e.style.setProperty('--f', k < n ? 1 : k > n ? 0 : p === 1 ? 1 : at - n)); if (n !== i) show(n);
      };
      measure(); ScrollTrigger.addEventListener('refreshInit', measure);
      st = ScrollTrigger.create({ trigger: figs, start: () => `top top-=${lead()}`, end: () => `+=${travel()}`, invalidateOnRefresh: true, onUpdate: t => walk(t.progress), onRefresh: t => walk(t.progress) });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    segs.forEach((b, k) => b.addEventListener('click', () => { if (hold) lenis.scrollTo(st.start + (st.end - st.start) * (k + .5) / data.length); else show(k); }));
    box.addEventListener('animationend', e => { if (e.animationName === 'seg') show((i + 1) % data.length); });
    document.fonts.ready.then(() => { show(i); addEventListener('resize', () => show(i)); });
    if (!still) new IntersectionObserver(([e]) => box.classList.toggle('run', e.isIntersecting && !hold), { threshold: .4 }).observe(box);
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


  /* Magnetic buttons */
  if (!still && matchMedia('(hover:hover)').matches) $$('[data-magnet]').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  $$('.client img').forEach(i => { const bad = () => i.remove(); i.complete && !i.naturalWidth ? bad() : i.addEventListener('error', bad); });
})();
