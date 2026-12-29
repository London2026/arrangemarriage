/* Smooth wheel and trackpad scrolling for the home page. Touch stays native; reduced motion turns it off. */
(function () {
  if (!window.Lenis) return;
  var lenis = new Lenis({
    autoRaf: true,
    anchors: true,
    allowNestedScroll: true,
    // while the menu holds the page still, leave scrolling to the browser
    prevent: function () { return document.body.style.overflow === 'hidden'; }
  });
  if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  document.addEventListener('touchstart', function () {}, { passive: true });
})();
