/* Home page motion (GSAP). Without it, or with reduced motion, the page is complete and still. */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var frame = document.querySelector('.hero-photo');
    var photo = frame && frame.querySelector('img');
    var petals = frame && frame.querySelector('.petals');

    /* 1. every few seconds the wedding photo opens out from the couple and petals fall */
    if (photo) {
      var closed = 'inset(12% 20% 12% 20% round 200px)', open = 'inset(0% 0% 0% 0% round 8px)';
      var loop = gsap.timeline({ repeat: -1 })
        .fromTo(frame, { clipPath: closed }, { clipPath: open, duration: 1.8, ease: 'power3.inOut' })
        .fromTo(photo, { scale: 1.22 }, { scale: 1.04, duration: 2.6, ease: 'power2.out' }, 0)
        .call(shower, [petals, frame], 1.1)
        .to(frame, { clipPath: closed, duration: 1.2, ease: 'power3.inOut' }, 6.5)
        .to(photo, { scale: 1.22, duration: 1.2, ease: 'power2.inOut' }, 6.5);

      /* rest while the photo is out of view */
      ScrollTrigger.create({
        trigger: frame, start: 'top bottom', end: 'bottom top',
        onToggle: function (self) { if (self.isActive) loop.play(); else loop.pause(); }
      });

      /* and it draws gently closer as the page is scrolled */
      gsap.fromTo(frame, { '--zoom': 1 }, {
        '--zoom': 1.1, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top 88px', end: 'bottom top', scrub: 0.6 }
      });
    }

    /* 2. the six steps light up one after another, again and again */
    var section = document.getElementById('how');
    var nodes = gsap.utils.toArray('.flow-node'), arrows = gsap.utils.toArray('.flow-arrow'), cards = gsap.utils.toArray('.step-item');
    function light(at) {
      nodes.forEach(function (el, i) { el.classList.toggle('on', i <= at); el.classList.toggle('now', i === at); });
      arrows.forEach(function (el, i) { el.classList.toggle('on', i < at); });
      cards.forEach(function (el, i) { el.classList.toggle('now', i === at); });
    }
    var walk = gsap.timeline({ repeat: -1, paused: true });
    cards.forEach(function (_, i) { walk.call(light, [i], i * 2 + 0.01); });
    walk.to({}, { duration: 2 }, (cards.length - 1) * 2);
    ScrollTrigger.create({
      trigger: section, start: 'top 70%', end: 'bottom 30%',
      onToggle: function (self) { if (self.isActive) walk.play(); else walk.pause(); }
    });
    /* pointing at a step holds it there, so it can be read */
    cards.forEach(function (card, i) {
      card.addEventListener('pointerenter', function () { walk.pause(); light(i); });
      card.addEventListener('pointerleave', function () { walk.seek(i * 2 + 0.02).play(); });
    });

    return function () { if (petals) petals.textContent = ''; light(-1); };
  });

  function shower(layer, frame) {
    if (!layer) return;
    var w = frame.clientWidth, h = frame.clientHeight;
    for (var n = 0; n < 36; n++) {
      var petal = layer.appendChild(document.createElement('i'));
      gsap.set(petal, { x: gsap.utils.random(0, w), scale: gsap.utils.random(0.6, 1.2), rotation: gsap.utils.random(0, 360) });
      gsap.to(petal, {
        y: h + 48, x: '+=' + gsap.utils.random(-90, 90), rotation: '+=' + gsap.utils.random(-260, 260), rotationX: gsap.utils.random(180, 540),
        duration: gsap.utils.random(3.2, 5.5), delay: gsap.utils.random(0, 2.2), ease: 'sine.in',
        onComplete: function () { this.targets()[0].remove(); }
      });
    }
  }
})();
