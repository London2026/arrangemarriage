/* Home page motion: the antarpat cloth and the two GSAP moments.

   The cloth simulation is adapted from "Cloth Study" in ThreeUI Community
   (https://github.com/MengTo/threeui), recoloured, reshaped and relettered.

   MIT License. Copyright (c) 2026 Meng To
   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
   associated documentation files (the "Software"), to deal in the Software without restriction,
   including without limitation the rights to use, copy, modify, merge, publish, distribute,
   sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions: The above copyright notice and this
   permission notice shall be included in all copies or substantial portions of the Software.
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
   NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
   NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
   DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
(function () {
  'use strict';

  var GX = 21, GY = 19;   /* GX - 1 divisible by 4, so both top corners are pinned */
  /* the same "your life partner is here" lines the hero cycles through */
  var LINES = [
    'आपका जीवनसाथी यहाँ है',
    'உங்கள் வாழ்க்கைத் துணை இங்கே',
    'ਤੁਹਾਡਾ ਜੀਵਨ ਸਾਥੀ ਇੱਥੇ ਹੈ',
    'আপনার জীবনসাথী এখানে আছেন',
    'તમારો જીવનસાથી અહીં છે',
    'तुमचा जीवनसाथी इथे आहे'
  ];
  var FACE = "'Mukta','Noto Sans Devanagari','Noto Sans Tamil','Noto Sans Gurmukhi','Noto Sans Bengali','Noto Sans Gujarati',sans-serif";

  function graphemes(text) {
    if (window.Intl && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(text), function (s) { return s.segment; });
    }
    return Array.from(text);
  }

  function startCloth(host) {
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setAttribute('aria-hidden', 'true');
    var box = host.querySelector('.antarpat-cloth');
    var rows = LINES.map(function (l) { return graphemes(l + ' · ' + l); });
    var w = 0, h = 0, rest = 0, pts = [], pointer = null, wind = 0, lift = 0;
    var visible = true, frameId = 0, prev = 0, acc = 0, STEP = 1 / 120;

    function build() {
      var r = box.getBoundingClientRect();
      if (!r.width) return;
      w = r.width; h = r.height;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rest = w * 0.94 / (GX - 1);
      var x0 = w * 0.03, y0 = h * 0.028, restY = h * 0.93 / (GY - 1);
      pts = [];
      for (var j = 0; j < GY; j++) for (var i = 0; i < GX; i++) {
        var x = x0 + i * rest, y = y0 + j * restY;
        pts.push({ x: x, y: y, px: x, py: y, hx: x, hy: y, ry: restY, pin: j === 0 && i % 4 === 0 });
      }
    }
    function P(i, j) { return pts[j * GX + i]; }

    function solve(a, b, len) {
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4;
      var f = (d - len) / d * 0.5, ox = dx * f, oy = dy * f;
      if (!a.pin) { a.x += ox; a.y += oy; }
      if (!b.pin) { b.x -= ox; b.y -= oy; }
    }

    function substep() {
      wind += STEP;
      var g = w * 1.6, hh = STEP * STEP, restY = pts[0].ry;
      for (var k = 0; k < pts.length; k++) {
        var p = pts[k];
        if (p.pin) { p.x = p.px = p.hx; p.y = p.py = p.hy; continue; }
        var vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
        p.px = p.x; p.py = p.y;
        var breeze = (Math.sin(wind * 1.6 + p.y * 0.022 + p.x * 0.011) * 0.6 + Math.sin(wind * 0.7) * 0.4) * w * 0.34;
        p.x += vx + breeze * hh;
        p.y += vy + g * hh;
        if (pointer) {
          var dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy), rr = w * 0.14;
          if (d < rr && d > 0.001) {
            var push = (1 - d / rr) * (1 - d / rr) * w * 0.009;
            p.x += dx / d * push; p.y += dy / d * push;
          }
        }
      }
      for (var it = 0; it < 7; it++) {
        for (var j = 0; j < GY; j++) for (var i = 0; i < GX; i++) {
          if (i < GX - 1) solve(P(i, j), P(i + 1, j), rest);
          if (j < GY - 1) solve(P(i, j), P(i, j + 1), restY);
        }
      }
    }

    /* lift 0..1 draws the cloth up toward the rod, in swags. It only changes where the
       cloth is painted, so the simulation can never tangle on the way back down. */
    function view() {
      var top = pts[0].hy;
      return pts.map(function (p, k) {
        var i = k % GX, j = (k - i) / GX;
        var swag = lift * Math.abs(Math.sin(i / 4 * Math.PI)) * h * 0.05 * (j / (GY - 1));
        return { x: p.x, y: top + (p.y - top) * (1 - lift * 0.82) + swag };
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var v = view(), i, j;
      function P(i, j) { return v[j * GX + i]; }
      for (j = 0; j < GY - 1; j++) {
        var border = j === 1 || j === GY - 3;
        for (i = 0; i < GX - 1; i++) {
          var a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1);
          /* narrower than at rest means the cloth is folding away from the light */
          var open = Math.min(1.08, Math.max(0.55, (b.x - a.x + d.x - c.x) / (2 * rest)));
          var shade = 1 - (1 - open) * 1.3;
          ctx.fillStyle = border
            ? 'rgb(' + Math.round(201 * shade) + ',' + Math.round(150 * shade) + ',' + Math.round(47 * shade) + ')'
            : 'rgb(' + Math.round(140 * shade) + ',' + Math.round(35 * shade) + ',' + Math.round(35 * shade) + ')';
          ctx.strokeStyle = ctx.fillStyle;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(d.x, d.y); ctx.lineTo(c.x, c.y);
          ctx.closePath(); ctx.fill(); ctx.lineWidth = 1; ctx.stroke();
        }
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + (rest * 0.76).toFixed(1) + 'px ' + FACE;
      ctx.fillStyle = 'rgba(251,236,200,' + (0.92 - lift * 0.5).toFixed(2) + ')';
      for (j = 2; j < GY - 3; j += 2) {
        var row = rows[(j / 2 - 1) % rows.length];
        for (i = 1; i < GX - 2; i++) {   /* a plain selvedge either side */
          var p = P(i, j), q = P(i + 1, j), r = P(i, j + 1), s = P(i + 1, j + 1);
          ctx.fillText(row[(i - 1) % row.length], (p.x + q.x + r.x + s.x) / 4, (p.y + q.y + r.y + s.y) / 4);
        }
      }
    }

    function frame(now) {
      frameId = 0;
      acc += Math.min(50, now - (prev || now)) / 1000; prev = now;
      var guard = 0;
      while (acc >= STEP && guard++ < 4) { acc -= STEP; substep(); }
      draw();
      if (visible && !document.hidden) frameId = requestAnimationFrame(frame);
    }
    function run() { if (!frameId && visible && pts.length) { prev = 0; frameId = requestAnimationFrame(frame); } }

    function ready() {
      build();
      if (!pts.length) return;
      for (var n = 0; n < 240; n++) substep();   /* let it hang before first paint */
      draw();
      box.appendChild(canvas);
      host.classList.add('is-live');
      run();
    }

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; run(); }).observe(host);
    }
    document.addEventListener('visibilitychange', run);
    host.addEventListener('pointermove', function (e) {
      var r = box.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    host.addEventListener('pointerleave', function () { pointer = null; });
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (box.getBoundingClientRect().width !== w) { build(); run(); }
      }, 150);
    });

    var fonts = document.fonts
      ? Promise.all(LINES.map(function (l) { return document.fonts.load("600 16px " + FACE, l); }))
      : Promise.resolve();
    fonts.then(ready, ready);
    return { lift: function (v) { lift = v; } };
  }

  if (!window.gsap || !window.ScrollTrigger) return;   /* page stays complete and still */
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var host = document.querySelector('.antarpat');
    var cloth = host && startCloth(host);

    /* 1. the curtain lifts as you scroll past the opening */
    if (cloth) {
      var state = { v: 0 };
      var narrow = window.matchMedia('(max-width: 900px)').matches;
      gsap.to(state, {
        v: 1, ease: 'none',
        onUpdate: function () { cloth.lift(state.v); },
        scrollTrigger: narrow
          ? { trigger: host, start: 'top 45%', end: 'bottom 55%', scrub: 0.4 }
          : { trigger: '.hero', start: 'top top', end: '+=300', scrub: 0.4 }
      });
    }

    /* 2. the voice draws first, then the photo is uncovered */
    var line = document.querySelector('.unveil-voice path');
    var cover = document.querySelector('.unveil-cover');
    if (line && cover) {
      var len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      gsap.set(cover, { y: 0, yPercent: 0 });
      gsap.timeline({ scrollTrigger: { trigger: '.how-body', start: 'top 85%', end: 'top 30%', scrub: 0.5 } })
        .to(line, { strokeDashoffset: 0, ease: 'none', duration: 1 })
        .to(cover, { yPercent: -101, ease: 'power2.inOut', duration: 0.8 });
    }
  });
})();
