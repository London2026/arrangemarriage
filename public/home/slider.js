/* Video meeting photos: swipe, drag or use the arrows. Still moves on every 5 seconds.
   Without this script the photos cross-fade as before. */
(function () {
  var box = document.querySelector('.meeting-slideshow');
  if (!box || !window.Smooothy) return;

  var track = document.createElement('div');
  track.className = 'meeting-track';
  while (box.firstChild) track.appendChild(box.firstChild);
  box.appendChild(track);
  box.classList.add('is-slider');
  var photos = [].slice.call(track.children);
  photos.forEach(function (img) { img.draggable = false; });

  var slider = new window.Smooothy(track, { infinite: true, snap: true, lerpFactor: 0.3 });

  // the photo stays under the finger: one box width of dragging is one photo
  function fit() { if (box.clientWidth) slider.config.dragSensitivity = 1 / box.clientWidth; }
  fit();
  new ResizeObserver(fit).observe(box);

  // a short, quick flick also moves one photo
  var from = null;
  box.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('button')) from = { x: e.clientX, at: Date.now(), slide: Math.round(slider.target) };
  });
  window.addEventListener('pointerup', function (e) {
    if (!from) return;
    var moved = e.clientX - from.x;
    if (Date.now() - from.at < 300 && Math.abs(moved) > 30) slider.target = from.slide + (moved > 0 ? 1 : -1);
    from = null;
    waited = 0;
  });
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var seen = false, held = false, waited = 0, last = 0, frame = 0;

  [['prev', 'Previous photo', 'goToPrev', 'M15 5l-7 7 7 7'], ['next', 'Next photo', 'goToNext', 'M9 5l7 7-7 7']].forEach(function (b) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'meeting-arrow meeting-arrow--' + b[0];
    button.setAttribute('aria-label', b[1]);
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + b[3] + '"/></svg>';
    button.addEventListener('click', function () { slider[b[2]](); waited = 0; });
    box.appendChild(button);
  });

  box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') held = true; });
  box.addEventListener('pointerleave', function () { held = false; });

  function tick(now) {
    var passed = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (!still.matches && !held && !slider.isDragging) waited += passed;
    if (waited >= 5000) { waited = 0; slider.goToNext(); }
    slider.update();
    frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(function (entries) {
    var on = entries[0].isIntersecting;
    if (on === seen) return;
    seen = on;
    if (on) { photos.forEach(function (img) { img.loading = 'eager'; }); last = 0; frame = requestAnimationFrame(tick); }
    else cancelAnimationFrame(frame);
  }, { rootMargin: '100px' }).observe(box);
})();
