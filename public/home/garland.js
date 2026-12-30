/* The first screen: a 3D marigold and mango leaf toran, with flower strings down both sides.
   Decoration only: if WebGL is missing, the page is simply as it was. */
import * as T from './vendor/three.min.js';

const hero = document.querySelector('.hero');
if (hero) start();

function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'garland';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return; }
  hero.prepend(canvas);

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 10, 8000);
  const sun = new T.DirectionalLight(0xffffff, 1.5);
  sun.position.set(-0.4, 0.7, 1);
  scene.add(new T.HemisphereLight(0xffffff, 0xd9a066, 2.1), sun);

  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const shapes = { marigold: bloom(70, 0.55, 0.42), rose: bloom(26, 0.8, 0.62), bud: bud(), leaf: leaf() };

  let meshes = [], strands = [], w = 0, h = 0, top = 0;
  const dummy = new T.Object3D(), colour = new T.Color();
  const pointer = { x: -1e4, y: -1e4, vx: 0 };

  /* ── shapes, one unit across ── */

  function geometry(position, shade) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
    g.computeVertexNormals();
    return g;
  }

  // A flower head: cupped petals spread over a ball, darker at the heart.
  function bloom(count, length, width) {
    const position = [], shade = [];
    const put = (p, s) => { position.push(p[0], p[1], p[2]); shade.push(s, s, s); };
    for (let i = 0; i < count; i++) {
      const y = 1 - (i + 0.5) * 2 / count, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      const n = [Math.cos(a) * r, y, Math.sin(a) * r];
      const u = norm([-n[2], 0.001, n[0]]), v = cross(n, u);
      const at = (out, side, up) => [0, 1, 2].map(k => n[k] * out + u[k] * side + v[k] * up);
      const curl = 0.04 * Math.sin(i * 7);
      const root = at(0.16, 0, 0), left = at(0.42 + curl, -width / 2, 0.08), right = at(0.42 - curl, width / 2, 0.08);
      const tip = at(0.16 + length * 0.55, 0, length * 0.3), mid = at(0.38, 0, 0.05);
      [[root, left, mid], [root, mid, right]].forEach(t => { put(t[0], 0.62); put(t[1], 0.92); put(t[2], 0.86); });
      [[left, tip, mid], [mid, tip, right]].forEach(t => t.forEach(p => put(p, p === tip ? 1.08 : 0.9)));
    }
    return geometry(position, shade);
  }

  function bud() {
    const g = new T.IcosahedronGeometry(0.5, 1).toNonIndexed();
    g.scale(0.62, 1, 0.62);
    g.setAttribute('color', new T.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(1), 3));
    return g;
  }

  // A mango leaf, hanging from its stalk and folded along the middle.
  function leaf() {
    const position = [], shade = [], steps = 9;
    const at = (t, side) => {
      const half = 0.2 * Math.pow(Math.sin(Math.PI * Math.min(t, 0.98)), 0.8) * (1 - t * 0.35);
      return [side * half, -t, side ? 0.07 * Math.sin(Math.PI * t) : 0];
    };
    for (let i = 0; i < steps; i++) {
      const a = i / steps, b = (i + 1) / steps;
      for (const side of [-1, 1]) {
        const s = side < 0 ? 1.05 : 0.82;
        [at(a, 0), at(a, side), at(b, side), at(a, 0), at(b, side), at(b, 0)].forEach(p => {
          position.push(...p); shade.push(s, s, s);
        });
      }
    }
    return geometry(position, shade);
  }

  function norm(v) { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  /* ── what hangs where, in screen pixels inside the canvas ── */

  const gold = '#f4ab12', saffron = '#ee8a0f', yellow = '#f7c62c', pink = '#c8357f', white = '#f3ead2';
  const greens = ['#2f7a45', '#3d8b4c', '#24693f'];

  // one string hanging from (x, y) down to y + length
  function hanging(x, y, length, size, z, phase) {
    const items = [];
    let d = size * 0.45, i = 0;
    while (d < length) {
      const jasmine = i % 6 === 4 || i % 6 === 5;
      if (jasmine) {
        items.push({ shape: 'bud', d, size: size * 0.55, color: white, side: -size * 0.16 });
        items.push({ shape: 'bud', d: d + size * 0.1, size: size * 0.55, color: white, side: size * 0.16 });
        d += size * 0.55;
      } else {
        items.push({ shape: 'marigold', d, size, color: i % 6 < 2 ? gold : saffron, side: 0 });
        d += size * 0.82;
      }
      i++;
    }
    items.push({ shape: 'leaf', d, size: size * 1.25, color: greens[0], side: 0, turn: -0.35 });
    items.push({ shape: 'leaf', d, size: size * 1.25, color: greens[1], side: 0, turn: 0.35 });
    items.push({ shape: 'rose', d: d + size * 0.1, size: size * 1.2, color: pink, side: 0 });
    return { x, y, z, phase, length: d, items, push: 0, speed: 0 };
  }

  // a scallop of the toran between two points at the top
  function swag(x0, x1, y, sag, size, phase) {
    const items = [], span = x1 - x0, count = Math.max(4, Math.round(Math.hypot(span, sag * 2) / (size * 0.72)));
    for (let i = 0; i < count; i++) {
      const u = i / count;
      items.push({ shape: 'marigold', u, x: x0 + span * u, y: y + Math.sin(Math.PI * u) * sag, size, color: i % 3 === 1 ? yellow : gold });
    }
    const leaves = Math.max(3, Math.round(span / (size * 1.05)));
    for (let i = 0; i < leaves; i++) {
      const u = (i + 0.5) / leaves;
      items.push({ shape: 'leaf', u, x: x0 + span * u, y: y + Math.sin(Math.PI * u) * sag + size * 0.2, z: -size * 0.6,
        size: size * (1.7 + 0.25 * (i % 2)), color: greens[i % 3], turn: (i % 2 ? 0.14 : -0.14) });
    }
    items.push({ shape: 'rose', u: 0, x: x0, y: y + 2, z: size * 0.5, size: size * 1.45, color: pink });
    return { phase, items, swag: true };
  }

  function build() {
    const box = hero.getBoundingClientRect();
    const view = document.documentElement.clientWidth;
    const nav = document.querySelector('nav');
    w = view;
    h = Math.round(box.height);
    top = Math.max(0, (nav ? nav.getBoundingClientRect().height : 64) - 2);
    canvas.style.left = (box.width - view) / 2 + 'px';
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.set(0, 0, h / 2 / Math.tan(Math.PI / 12));
    camera.updateProjectionMatrix();

    const small = w < 900;
    const size = small ? 15 : 20;
    strands = [];
    const spans = Math.max(2, Math.round(w / (small ? 130 : 210)));
    for (let i = 0; i < spans; i++) strands.push(swag(i * w / spans, (i + 1) * w / spans, top + 4, small ? 16 : 26, size * 0.9, i * 1.3));
    strands.push({ phase: 0, swag: true, items: [{ shape: 'rose', u: 0, x: w - 2, y: top + 6, z: 8, size: size * 1.3, color: pink }] });

    // the side strings hang only where the margin is wide enough, never over the words
    const copy = document.querySelector('.hero-copy').getBoundingClientRect();
    const photo = document.querySelector('.hero-photo').getBoundingClientRect();
    const free = Math.min(copy.left, view - photo.right);
    if (!small && free >= 64) {
      const margin = Math.max(22, free - 42);
      const count = Math.max(2, Math.min(5, Math.round(margin / 52)));
      const room = h - top;
      for (let i = 0; i < count; i++) {
        const x = 8 + i * (margin - 8) / (count - 1);
        const length = room * (0.78 - i * (0.5 / count) - (i % 2) * 0.1);
        const s = size * (1.12 - i * 0.07);
        strands.push(hanging(x, top + 6, length, s, -i * 14, i * 0.9));
        strands.push(hanging(w - x, top + 6, length * (i % 2 ? 1.06 : 0.94), s, -i * 14, i * 0.9 + 2.2));
      }
    }

    meshes.forEach(m => { scene.remove(m.mesh); m.mesh.dispose(); });
    meshes = Object.keys(shapes).map(shape => {
      const items = strands.flatMap(s => s.items.filter(p => p.shape === shape).map(p => ({ p, s })));
      const mesh = new T.InstancedMesh(shapes[shape], material, Math.max(1, items.length));
      mesh.count = items.length;
      mesh.frustumCulled = false;
      items.forEach((it, i) => mesh.setColorAt(i, colour.set(it.p.color)));
      scene.add(mesh);
      return { shape, mesh, items };
    });
    draw(0);
  }

  /* ── movement: a slow breeze, and a brush of the pointer ── */

  let drawn = 0;
  function draw(time) {
    if (time && time - drawn < 32) return; // 30 frames a second is enough for a breeze
    drawn = time;
    const t = time / 1000;
    for (const s of strands) {
      if (s.swag) continue;
      const near = Math.abs(pointer.x - s.x) < 40 && pointer.y > s.y && pointer.y < s.y + s.length;
      if (near) s.speed += pointer.vx * 0.05;
      s.speed += -s.push * 0.012;
      s.speed *= 0.965;
      s.push = Math.max(-24, Math.min(24, s.push + s.speed));
    }
    pointer.vx *= 0.8;

    for (const { shape, mesh, items } of meshes) {
      items.forEach(({ p, s }, i) => {
        let x, y, z, lean = 0;
        if (s.swag) {
          const wave = Math.sin(t * 1.1 + s.phase + p.u * 2.4) * Math.sin(Math.PI * p.u);
          x = p.x; y = p.y + wave * 2; z = (p.z || 0) + wave * 9;
          if (shape === 'leaf') lean = Math.sin(t * 1.4 + s.phase + p.u * 9) * 0.12 + p.turn;
        } else {
          const u = p.d / s.length;
          const sway = Math.sin(t * 0.85 + s.phase - u * 1.7) * 13 * u + s.push * u * u;
          x = s.x + sway + p.side; y = s.y + p.d; z = s.z + Math.cos(t * 0.7 + s.phase - u * 2) * 16 * u;
          lean = sway * 0.006 + (p.turn || 0);
        }
        dummy.position.set(x - w / 2, h / 2 - y, z);
        const spin = i * 1.7 + (shape === 'leaf' ? Math.sin(t * 0.9 + i) * 0.5 : t * 0.22 + Math.sin(i) * 0.4);
        dummy.rotation.set(shape === 'leaf' ? 0 : 0.5, shape === 'leaf' ? Math.sin(spin) * 0.6 : spin, lean);
        dummy.scale.setScalar(p.size * (shape === 'leaf' || shape === 'bud' ? 1 : 1.04));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  /* ── run only while the first screen is in view ── */

  let seen = true;
  const run = () => renderer.setAnimationLoop(seen && !document.hidden && !still.matches ? draw : null);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  still.addEventListener('change', () => { run(); draw(0); });

  hero.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left;
    pointer.vx = Math.max(-30, Math.min(30, x - pointer.x));
    pointer.x = x;
    pointer.y = e.clientY - r.top;
  }, { passive: true });

  let last = '', timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const next = document.documentElement.clientWidth + 'x' + Math.round(hero.offsetHeight);
      if (next !== last) { last = next; build(); }
    }, 120);
  }).observe(hero);

  build();
  run();
  canvas.classList.add('is-on');
}
