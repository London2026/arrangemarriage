/* Vercel Web Analytics: counts page views without cookies.
   Addresses are trimmed first, so sign-in codes and member links are never sent. */
(function () {
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (event) {
    var url = new URL(event.url);
    if (url.pathname.indexOf('/admin') === 0) return null;
    Array.from(url.searchParams.keys()).forEach(function (key) {
      if (key.indexOf('utm_') !== 0) url.searchParams.delete(key);
    });
    url.hash = '';
    return Object.assign({}, event, { url: url.toString() });
  });
  var script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.defer = true;
  document.head.appendChild(script);
})();
