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

    /* 2. the voice draws first, then the photo comes into focus */
    var line = document.querySelector('.unveil-voice path');
    var hidden = document.querySelector('.unveil-photo img');
    if (line && hidden) {
      var len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      gsap.timeline({ scrollTrigger: { trigger: '.how-body', start: 'top 85%', end: 'top 30%', scrub: 0.5 } })
        .to(line, { strokeDashoffset: 0, ease: 'none', duration: 1 })
        .fromTo(hidden, { filter: 'blur(22px)', scale: 1.12 }, { filter: 'blur(0px)', scale: 1, ease: 'none', duration: 0.8 });
    }

    return function () { if (petals) petals.textContent = ''; };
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
