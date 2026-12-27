/* Particle engine: one cloud of points that becomes the ZAHA mark, then each product.
   No dependencies. window.ZahaCloud(canvas, {rtl}) -> {set(position)}. Pass {solo: 'shape'} for a page that shows one shape. */
window.ZahaCloud = (canvas, { rtl = false, still = false, solo = '' } = {}) => {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  const small = innerWidth < 821, N = solo ? (small ? 12000 : 26000) : small ? 14000 : 38000, R = Math.random, TAU = Math.PI * 2;
  const QR = window.ZAHA_QR, qrOn = [];
  QR.forEach((r, y) => [...r].forEach((c, x) => c === '1' && qrOn.push([x, y])));
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const petals = [56.6, 26.7, -33.4, -63.3].map(d => d * Math.PI / 180);

  /* Build a shape from lines [x1,y1,x2,y2], rectangles {x,y,w,h} and discs {x,y,r}; k sets how dense each one is */
  const line = (k, ...pts) => pts.slice(1).map((p, i) => ({ l: [...pts[i], ...p], k }));
  const draw = parts => {
    const all = parts.flat(), w = []; let sum = 0;
    all.forEach(p => { sum += (p.l ? Math.hypot(p.l[2] - p.l[0], p.l[3] - p.l[1]) : p.r ? p.r * p.r * 8 : p.w * p.h * 3) * (p.k || 1); w.push(sum); });
    return () => {
      const u = R() * sum, p = all[w.findIndex(x => x >= u)], z = (R() - .5) * .1 + (p.z || 0), j = () => (R() - .5) * .025;
      if (p.l) { const t = R(); return [p.l[0] + (p.l[2] - p.l[0]) * t + j(), p.l[1] + (p.l[3] - p.l[1]) * t + j(), z]; }
      if (p.r) { const a = R() * (p.half ? Math.PI : TAU), r = Math.sqrt(R()) * p.r; return [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, z]; }
      return [p.x + R() * p.w, p.y + R() * p.h, z];
    };
  };
  const box = (k, x, y, w, h) => line(k, [x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]);
  const person = (x, y, s, z) => [{ x, y: y + .36 * s, r: .24 * s, z, k: 1.4 }, { x, y: y - .5 * s, r: .46 * s, half: 1, z, k: 1.1 }];
  const sat = [...Array(7)].map((_, i) => { const a = i / 7 * TAU + .3, d = i % 2 ? .98 : .8; return [Math.cos(a) * d, Math.sin(a) * d, Math.sin(a * 2) * .3]; });

  const shapes = {
    institution: draw([line(2.2, [-1.08, .42], [0, 1], [1.08, .42], [-1.08, .42]), { x: 0, y: .6, r: .11, k: 2 }, { x: -1, y: .27, w: 2, h: .1, k: 1.6 },
      [-.86, -.43, 0, .43, .86].map(x => ({ x: x - .1, y: -.6, w: .2, h: .82, k: 1.5 })), { x: -1.02, y: -.76, w: 2.04, h: .1, k: 1.7 }, { x: -1.16, y: -.93, w: 2.32, h: .1, k: 1.7 }]),
    invoice: draw([line(2.4, [-.72, -.86], [-.72, 1], [.72, 1], [.72, -.86], [.48, -1], [.24, -.86], [0, -1], [-.24, -.86], [-.48, -1], [-.72, -.86]), { x: -.7, y: -.84, w: 1.4, h: 1.82, k: .28 },
      { x: -.5, y: .6, w: .5, h: .16, k: 3 }, [.3, .08, -.14].map((y, i) => [{ x: -.5, y, w: [.58, .42, .5][i], h: .07, k: 3 }, { x: .28, y, w: .22, h: .07, k: 3 }]).flat(), { x: .36, y: -.52, r: .2, z: .16, k: 2 }, { x: -.5, y: -.55, w: .4, h: .1, k: 3 }]),
    envelope: draw([box(2.4, -1.1, -.72, 2.2, 1.44), line(2.4, [-1.1, .72], [0, -.12], [1.1, .72]), line(1.5, [-1.1, -.72], [-.3, .11]), line(1.5, [1.1, -.72], [.3, .11]), { x: -1.1, y: -.72, w: 2.2, h: 1.44, k: .55 }]),
    people: draw([person(-.86, .12, .78, -.25), person(.86, .12, .78, -.25), person(0, -.1, 1.15, .2)]),
    hub: draw([{ x: 0, y: 0, r: .34, k: 1.5 }, sat.map(([x, y, z], i) => [{ x, y, z, r: i % 2 ? .15 : .2, k: 2.2 }, { l: [0, 0, x, y], k: 1.1, z: z / 2 }]).flat()]),
    globe() { // sphere with its grid
      const g = R(); let a = R() * TAU, t = Math.acos(1 - 2 * R());
      if (g < .34) t = (1 + (R() * 7 | 0)) / 8 * Math.PI; else if (g < .72) a = (R() * 12 | 0) / 12 * TAU;
      return [Math.sin(t) * Math.cos(a) * 1.02, Math.cos(t) * 1.02, Math.sin(t) * Math.sin(a) * 1.02];
    },
    mark(i) { // four ellipses and a circle, taken from the logo geometry, each tilted in depth
      const k = i % 9, core = k === 8, edge = R() < .36, t = R() * TAU, r = edge ? 1 - R() * .025 : Math.sqrt(R());
      if (core) return [Math.cos(t) * .455 * r, Math.sin(t) * .455 * r, (R() - .5) * .12];
      const p = k % 4, x = Math.cos(t) * 1.08 * r, y = Math.sin(t) * .62 * r, tilt = (p % 2 ? 1 : -1) * .42;
      const [a, b] = rot(x, y * Math.cos(tilt), petals[p]); return [a, b, y * Math.sin(tilt)];
    },
    drop() { // water
      const t = Math.acos(1 - 2 * R()), a = R() * TAU, s = Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6) * .98, k = R() < .72 ? 1 : Math.cbrt(R());
      return [s * Math.cos(a) * k, Math.cos(t) * 1.12 * k + .05, s * Math.sin(a) * k];
    },
    card() { // membership card
      const w = 1.18, h = .74, z = (R() - .5) * .05, u = R();
      if (u < .3) { const p = R() * (w + h) * 2, j = () => (R() - .5) * .02; return p < w * 2 ? [p - w, (R() < .5 ? h : -h) + j(), z] : [(R() < .5 ? w : -w) + j(), p - w * 2 - h, z]; }
      if (u < .45) { const a = R() * TAU, r = Math.sqrt(R()) * .2; return [-.66 + Math.cos(a) * r, .2 + Math.sin(a) * r, z + .1]; }
      if (u < .62) { const a = R() * Math.PI, r = Math.sqrt(R()) * .37; return [-.66 + Math.cos(a) * r, -.44 + Math.sin(a) * r * .95, z + .1]; }
      if (u < .84) { const l = R() * 4 | 0, L = [.92, .62, .78, .4][l]; return [-.06 + R() * L, .36 - l * .24 + (R() - .5) * .07, z + .1]; }
      return [(R() * 2 - 1) * w, (R() * 2 - 1) * h, z];
    },
    care() { // medical cross
      const a = 1.05, b = .36, z = (R() - .5) * .5, v = R() < .5;
      let x = (R() * 2 - 1) * a, y = (R() * 2 - 1) * b;
      if (R() < .62) { if (Math.abs(x) > b && R() < .75) y = Math.sign(y) * b; else if (Math.abs(x) > b) x = Math.sign(x) * a; }
      return v ? [y, x, z] : [x, y, z];
    },
    move(i) { // two databases and the stream between them
      if (i % 10 < 3) { const t = R(), l = (i % 5) - 2; return [-.62 + t * 1.24, Math.sin(t * Math.PI) * (.3 + l * .17) + l * .04, (R() - .5) * .1 + l * .1]; }
      const s = R() < .5 ? -1 : 1, d = R() * 3 | 0, a = R() * TAU, top = R() < .45, r = top ? Math.sqrt(R()) * .42 : .42;
      return [s * .98 + Math.cos(a) * r, (d - 1) * .47 + (top ? .19 : (R() - .5) * .38), Math.sin(a) * r];
    },
    code(i) { // QR
      const [x, y] = qrOn[i % qrOn.length], s = 1.86 / 21; return [(x - 10 + (R() - .5) * .86) * s, (10 - y + (R() - .5) * .86) * s, (R() - .5) * .07];
    }
  };
  const order = solo ? [solo, solo] : ['mark', 'drop', 'card', 'care', 'move', 'code'];
  const pts = order.map(n => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(shapes[n](i), i * 3); return a; });
  const seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = R();

  const VS = `attribute vec3 a,b,s;uniform float m,t,asp,scale,dpr,intro,sway;uniform vec2 off,mouse;varying vec3 c;varying float al;
  void main(){
    float p=smoothstep(0.,1.,clamp(m*1.7-s.x*.7,0.,1.));
    vec3 q=mix(a,b,p);float go=sin(p*3.14159);
    vec3 sw=vec3(sin(q.y*3.+t*.6+s.y*6.),cos(q.x*3.+t*.5+s.z*6.),sin(q.x*2.+s.x*6.));
    q+=sw*(.009+go*.34);
    float far=(1.-intro)*(1.+s.y*2.);q=mix(q,normalize(s-.5)*3.2,clamp(far-s.x*(1.-intro),0.,1.));
    float r=sin(t*.35)*.38*sway+mouse.x*.3+go*.5,u=mouse.y*.22;
    q.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*q.xz;q.yz=mat2(cos(u),-sin(u),sin(u),cos(u))*q.yz;
    float d=3.4/(3.4-q.z);vec2 xy=q.xy*scale*d;
    gl_Position=vec4(xy.x/asp+off.x,xy.y+off.y,0.,1.);
    gl_PointSize=dpr*(1.05+s.y*s.y*1.7)*d;
    c=s.z<.62?vec3(.961,.561,.161):(s.z<.84?vec3(.94,.45,.09):vec3(.99,.73,.47));
    al=(.34+.4*s.x)*clamp(d*d*.95,.3,1.2)*min(1.,intro*1.6);
  }`;
  const FS = `precision mediump float;varying vec3 c;varying float al;void main(){float d=length(gl_PointCoord-.5),a=min(1.,al*1.75)*smoothstep(.5,.28,d);gl_FragColor=vec4(c*a,a);}`;
  // everything that lives on the graphics card; built again whenever the browser takes the card away and gives it back
  let buf, u, at, live = false;
  const build = () => {
    const put = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; };
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return false;
    gl.useProgram(P); buf = pts.map(put);
    u = Object.fromEntries('m t asp scale dpr intro sway off mouse'.split(' ').map(n => [n, gl.getUniformLocation(P, n)]));
    at = (n, b) => { const l = gl.getAttribLocation(P, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); };
    at('s', put(seed)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  };

  // stand-in drawn without the graphics card, so the shape never disappears
  const flat = canvas.cloneNode(), pen = flat.getContext('2d'), N2 = Math.min(N, small ? 6000 : 11000), tint = ['#f58f29', '#f07317', '#fcba78'];
  const swap = gpu => { live = gpu; canvas.style.display = gpu ? '' : 'none'; if (gpu) flat.remove(); else canvas.after(flat); };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const sketch = (i, f, t, sc, ox, oy, intro) => {
    const A = pts[i], B = pts[i + 1], w = flat.width, h = flat.height; pen.clearRect(0, 0, w, h); pen.globalAlpha = .8 * Math.min(1, intro * 1.6);
    for (let k = 0; k < 3; k++) {
      pen.fillStyle = tint[k];
      for (let n = 0; n < N2; n++) {
        const j = n * 3, s0 = seed[j], s1 = seed[j + 1], s2 = seed[j + 2]; if ((s2 < .62 ? 0 : s2 < .84 ? 1 : 2) !== k) continue;
        let p = clamp(f * 1.7 - s0 * .7); p = p * p * (3 - 2 * p); const go = Math.sin(p * Math.PI), g = .009 + go * .34;
        let x = A[j] + (B[j] - A[j]) * p, y = A[j + 1] + (B[j + 1] - A[j + 1]) * p, z = A[j + 2] + (B[j + 2] - A[j + 2]) * p;
        const X = x, Y = y; x += Math.sin(Y * 3 + t * .6 + s1 * 6) * g; y += Math.cos(X * 3 + t * .5 + s2 * 6) * g; z += Math.sin(X * 2 + s0 * 6) * g;
        const r = Math.sin(t * .35) * .38 + mx * .3 + go * .5, v = my * .22, c = Math.cos(r), q = Math.sin(r), cv = Math.cos(v), sv = Math.sin(v);
        const x1 = c * x + q * z, z1 = -q * x + c * z, y1 = cv * y + sv * z1, z2 = -sv * y + cv * z1, d = 3.4 / (3.4 - z2), e = dpr * (1.1 + s1 * s1 * 1.5) * d;
        pen.fillRect((x1 * sc * d / asp + ox + 1) / 2 * w, (1 - y1 * sc * d - oy) / 2 * h, e, e);
      }
    }
  };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); swap(false); size(); });
  canvas.addEventListener('webglcontextrestored', () => { if (build()) { swap(true); size(); } });

  let dpr, asp, W, H;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); const c = live ? canvas : flat; W = c.clientWidth; H = c.clientHeight; asp = W / H;
    c.width = W * dpr; c.height = H * dpr; if (live) gl.viewport(0, 0, c.width, c.height);
  };
  swap(!!gl && !gl.isContextLost() && build()); size(); addEventListener('resize', size);

  let target = 0, pos = 0, mx = 0, my = 0, tx = 0, ty = 0, on = true, t0 = performance.now();
  if (!still) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  // where the cloud sits at each stop: hero to the end side, then alternating
  const place = i => {
    if (solo) return [0, 0, asp * ({ move: .6, card: .7, envelope: .72, institution: .7 }[solo] || .76)];
    if (W < 821) return [0, i ? .32 : .34, asp * (i === 4 ? .46 : .54)];
    const x = .47 * Math.min(W * .92, 1376) / W; // keeps the shape next to its text on wide screens
    return [(i % 2 ? -x : i ? x : x + .045) * (rtl ? -1 : 1), i ? 0 : -.03, Math.min(i ? .48 : .54, asp * .29) * (i === 4 ? .9 : 1)];
  };
  const frame = now => {
    if (on) {
      const t = (now - t0) / 1000; pos += (target - pos) * (still ? 1 : .085); mx += (tx - mx) * .05; my += (ty - my) * .05;
      const i = Math.min(order.length - 2, Math.floor(pos)), f = Math.min(1, pos - i), e = f * f * (3 - 2 * f), A = place(i), B = place(i + 1), L = k => A[k] + (B[k] - A[k]) * e;
      const intro = still ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.4), 4);
      if (!live) sketch(i, f, still ? 0 : t, L(2), L(0), L(1), intro); else {
      at('a', buf[i]); at('b', buf[i + 1]);
      gl.uniform1f(u.m, f); gl.uniform1f(u.t, still ? 0 : t); gl.uniform1f(u.asp, asp); gl.uniform1f(u.scale, L(2)); gl.uniform1f(u.dpr, dpr * (small ? .85 : 1) * 1.05); gl.uniform1f(u.intro, intro); gl.uniform1f(u.sway, 1);
      gl.uniform2f(u.off, L(0), L(1)); gl.uniform2f(u.mouse, mx, my);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(canvas.parentElement.parentElement);
  return { set: v => { target = Math.max(0, Math.min(order.length - 1, v)); } };
};
