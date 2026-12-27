(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, rtl = document.dir === 'rtl', wide = matchMedia('(min-width:821px)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* Smooth scroll */
  let lenis = null;
  if (!still) {
    lenis = new Lenis({ lerp: .15, wheelMultiplier: 1.15, anchors: true });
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
      const hero = el.closest('.hero,.inner'), step = el.closest('.step');
      SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln', onSplit: s => {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(s.lines, { yPercent: 115, duration: .9, ease: step ? 'power2.out' : 'expo.out', stagger: .09, delay: hero ? .35 : 0, scrollTrigger: hero ? null : step ? { trigger: el, start: 'top 92%', end: wide ? 'top 62%' : 'top 74%', scrub: .35 } : { trigger: el, start: 'top 88%', once: true } });
      } });
    });
    if ($('.hero-row')) gsap.from('.hero-row>*', { opacity: 0, y: 30, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .95 });
    /* Each solution's text settles in line by line with the scroll */
    steps.forEach(s => gsap.from($$('p,.tags li,.more', s), { opacity: 0, y: 30, duration: 1, ease: 'power2.out', stagger: .14, scrollTrigger: { trigger: $('h2', s), start: wide ? 'top 80%' : 'top 90%', end: wide ? 'top 54%' : 'top 66%', scrub: .35 } }));

    /* On phones the text fades before it crosses the cloud */
    if (!wide) $$('.step-in').forEach(s => gsap.fromTo(s, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: s, start: 'top 46%', end: 'top 24%', scrub: true } }));

    /* Numbers count up once */
    $$('[data-count]').forEach(el => { const end = +el.dataset.count, o = { v: 0 }; gsap.to(o, { v: end, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => el.textContent = Math.round(o.v) }); });


    /* Statement brightens with the scroll */
    if ($('.say')) {
    const say = SplitText.create('.say', { type: 'words' });
    gsap.from(say.words, { opacity: .16, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    }
    /* What it covers: the words light up one after another */
    $$('.cloud').forEach(l => gsap.from(l.children, { opacity: .14, stagger: .12, ease: 'none', scrollTrigger: { trigger: l, start: 'top 82%', end: 'bottom 58%', scrub: true } }));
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
        gsap.from(el, { y: wide ? 70 : 44, scale: flat ? 1 : .93, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: `clamp(top bottom-=${10 + lag})`, end: `clamp(top bottom-=${innerHeight * .18 + lag})`, scrub: .35 } });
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

  /* A held section: it rests on screen while the scroll walks through its n steps, then the page moves on.
     Where the block is taller than the screen, or motion is reduced, it stays a normal section. */
  const holdOn = (host, inner, n, each, step, change = () => {}) => {
    const api = { on: false, to: k => lenis.scrollTo(st.start + (st.end - st.start) * (k + .5) / n) }; let st;
    if (still) return api;
    const travel = () => innerHeight * each * n;
    const measure = () => {
      const top = $('.header').offsetHeight, h = inner.offsetHeight, room = innerHeight - top; api.on = h + 24 <= room;
      host.classList.toggle('hold', api.on); host.style.setProperty('--pin', top + (room - h) / 2 + 'px'); host.style.setProperty('--travel', (api.on ? travel() : 0) + 'px'); change(api.on);
    };
    const lead = () => parseFloat(getComputedStyle(host).paddingTop) - parseFloat(host.style.getPropertyValue('--pin'));
    const walk = t => { if (!api.on) return; const at = Math.min(t.progress * n, n - .001), k = Math.floor(at); step(k, t.progress === 1 ? 1 : at - k); };
    measure(); ScrollTrigger.addEventListener('refreshInit', measure);
    st = ScrollTrigger.create({ trigger: host, start: () => `top top-=${lead()}`, end: () => `+=${travel()}`, invalidateOnRefresh: true, onUpdate: walk, onRefresh: walk });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return api;
  };

  /* Dot pictures: small line drawings sampled onto a grid of dots, which ripple from one picture to the next. w is pale, o is orange */
  const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const art = {
    invoice: { w: 'M5 2h14v20l-3.500-2.500L12 22l-3.500-2.500L5 22z', o: 'M9 8h6M9 13h6' },
    collect: { w: 'M3 14v7h18v-7', o: 'M12 2v13M7 10l5 5 5-5' },
    settle: { w: ring(12, 12, 10), o: 'M7 12.500l4 4 7-8' },
    report: { w: 'M3 2v19h19', o: 'M8 17v-4M13 17V7M18 17V11' },
    approve: { w: 'M12 2l9 3v6c0 6-4 9-9 11-5-2-9-5-9-11V5z', o: 'M8 12l3 3 5-6' },
    claim: { w: 'M4 2h11l5 5v15H4z', o: 'M12 10v8M8 14h8' },
    audit: { w: ring(10, 10, 8) + 'M16 16l6 6', o: 'M6.500 10h7' },
    archive: { w: 'M2 3h20v6H2zM4 9v12h16V9', o: 'M9 14h6' },
    paper: { w: 'M8 6V2h13v16h-4M3 6h14v16H3z', o: 'M7 11h6M7 16h6' },
    workflow: { w: 'M12 5v7M4 19v-7h16v7', o: ring(12, 4, 1.500) + ring(4, 20, 1.500) + ring(20, 20, 1.500) },
    connect: { w: ring(8, 12, 6.500), o: ring(16, 12, 6.500) },
    submit: { w: 'M3 14v7h18v-7', o: 'M12 16V3M7 8l5-5 5 5' },
    track: { w: ring(12, 12, 10), o: 'M12 6v6l4 3' },
    adjust: { w: 'M20 3L4 21', o: 'M6 2v8M2 6h8M14 18h8' },
    drop: { w: 'M12 2c4 5 7.500 8.500 7.500 12.500a7.500 7.500 0 0 1-15 0C4.500 10.500 8 7 12 2z', o: 'M8.500 14.500a3.500 3.500 0 0 0 3.500 3.500' },
    card: { w: 'M2 4h20v16H2z', o: ring(8, 11, 1.500) + 'M14 10h4M14 14h4M6 16h4' },
    care: { w: ring(12, 12, 10), o: 'M12 7v10M7 12h10' },
    move: { w: 'M2 7h18M15 2l5 5-5 5', o: 'M22 17H4M9 12l-5 5 5 5' },
    code: { w: 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3z', o: 'M15 15h2M21 15v2M15 21h2M21 21h.1' },
    institution: { w: 'M2 8l10-6 10 6zM2 22h20', o: 'M6 12v6M12 12v6M18 12v6' },
    tax: { w: 'M19 9V2H5v20l3.500-2.500L12 22', o: 'M8.500 8h6M13 16l3 3 6-7' } };
  const N = 27, plots = {};
  const plot = name => {
    if (plots[name]) return plots[name];
    const q = 6, c = Object.assign(document.createElement('canvas'), { width: N * q, height: N * q }), g = c.getContext('2d', { willReadFrequently: true }), out = {};
    for (const tone of ['w', 'o']) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N * q, N * q); g.setTransform(q, 0, 0, q, 1.500 * q, 1.500 * q); g.lineWidth = 1.250; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(art[name][tone]));
      const d = g.getImageData(0, 0, N * q, N * q).data, v = out[tone] = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) { let sum = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) sum += d[(((i / N | 0) * q + y) * N * q + (i % N) * q + x) * 4 + 3]; v[i] = Math.min(1, sum / (q * q * 255) * 1.700); }
    }
    return plots[name] = out;
  };
  $$('canvas.glyph').forEach(cv => {
    const names = cv.dataset.glyphs.split(' '), c = cv.getContext('2d'), host = cv.closest('a') || cv, W = new Float32Array(N * N), O = new Float32Array(N * N);
    let to = plot(names[0]), born = -9, from = null, w = 0, on = false, raf, over = 0, aim = 0, now = 0;
    const paint = t => {
      now = t; const u = w / N, mid = (N - 1) / 2; over += (aim - over) * .08; c.clearRect(0, 0, w, w);
      for (let i = 0; i < N * N; i++) {
        const x = i % N, y = i / N | 0, d = Math.hypot(x - mid, y - mid), k = Math.max(0, Math.min(1, (t - born) * 2 - d * .055)), e = k * k * (3 - 2 * k);
        W[i] = from ? from.w[i] + (to.w[i] - from.w[i]) * e : to.w[i]; O[i] = from ? from.o[i] + (to.o[i] - from.o[i]) * e : to.o[i];
        const v = Math.max(W[i], O[i]), edge = Math.max(0, 1 - Math.pow(d / (N * .56), 4)), wave = still ? 0 : Math.max(0, Math.sin(d * .55 - t * 2.200)) ** 6, bump = from && k < 1 ? Math.sin(k * Math.PI) * .22 : 0;
        const r = u * (.085 + .3 * v + (.05 + .09 * over) * wave * (1 - v) + bump * (1 - v)), a = (.2 + .22 * wave * (1 + over)) * edge * (1 - v) + v;
        c.fillStyle = O[i] >= W[i] && O[i] > .04 ? `rgba(245,143,41,${a})` : `rgba(${143 + 100 * W[i] | 0},${155 + 89 * W[i] | 0},${224 + 27 * W[i] | 0},${a})`;
        if (a > .01) { c.beginPath(); c.arc((x + .5) * u, (y + .5) * u, r, 0, 7); c.fill(); }
      }
    };
    const loop = n => { paint(n / 1000); raf = on && requestAnimationFrame(loop); };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; cv.width = cv.height = w * d; c.setTransform(d, 0, 0, d, 0, 0); paint(now); }).observe(cv);
    cv.pick = n => { const next = plot(names[n]); if (next === to) return; from = { w: W.slice(), o: O.slice() }; to = next; born = performance.now() / 1000; if (still) { from = null; paint(0); } };
    if (still) return;
    new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(cv);
    host.addEventListener('pointerenter', () => aim = 1); host.addEventListener('pointerleave', () => aim = 0);
  });

  /* A soft light follows the pointer over the panels; the member card leans towards it */
  $$('.bento a,.mesh li,.nums li,.moves article').forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px'); }));
  if (!still) $$('.view:has(.id)').forEach(v => {
    v.addEventListener('pointermove', e => { const r = v.getBoundingClientRect(); v.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 22 + 'deg'); v.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 18 + 'deg'); });
    v.addEventListener('pointerleave', () => { v.style.removeProperty('--rx'); v.style.removeProperty('--ry'); });
  });

  /* Step visuals: advance while on screen, stop for good once someone picks a step */
  $$('[data-cycle]').forEach(box => {
    const btns = $$('button[aria-pressed]', box), seal = $('.seal', box), rows = $$('.id dl div', box);
    const cv = $('canvas.glyph', box); let i = 0, timer, stopped = still;
    const go = n => {
      i = n; btns.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
      if (seal) { seal.dataset.step = n; $('output', seal).textContent = btns[n].dataset.note; }
      rows.forEach((r, k) => r.classList.toggle('on', k <= n)); if (cv && cv.pick) cv.pick(n);
    };
    const halt = () => { clearInterval(timer); box.classList.remove('auto'); };
    const held = holdOn(box, box.firstElementChild, btns.length, .28, (n, f) => { btns.forEach((b, k) => b.style.setProperty('--f', k < n ? 1 : k > n ? 0 : f)); if (n !== i) go(n); }, on => on && halt());
    btns.forEach((b, k) => b.addEventListener('click', () => { if (held.on) return held.to(k); stopped = true; halt(); go(k); }));
    let visible = false;
    const run = () => { halt(); if (visible && !stopped && !held.on) { box.classList.add('auto'); timer = setInterval(() => go((i + 1) % btns.length), +box.dataset.cycle || 3200); } };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: .35 }).observe(box);
    go(0);
  });

  /* Meter: digits roll to the next figure; the page scrolls through all six before it moves on */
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
    const figs = box.closest('.figs'), held = figs && holdOn(figs, box.parentNode, data.length, .2, (n, f) => {
      segs.forEach((e, k) => e.style.setProperty('--f', k < n ? 1 : k > n ? 0 : f)); if (n !== i) show(n);
    }, on => { if (on) box.classList.remove('run'); });
    segs.forEach((b, k) => b.addEventListener('click', () => { if (held && held.on) held.to(k); else show(k); }));
    box.addEventListener('animationend', e => { if (e.animationName === 'seg') show((i + 1) % data.length); });
    document.fonts.ready.then(() => { show(i); addEventListener('resize', () => show(i)); });
    if (!still) new IntersectionObserver(([e]) => box.classList.toggle('run', e.isIntersecting && !(held && held.on)), { threshold: .4 }).observe(box);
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
