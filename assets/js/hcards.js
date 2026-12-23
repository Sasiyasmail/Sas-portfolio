/* Hero cards drift a little with the pointer (closer cards move more). */
(function () {
  var h = document.querySelector('.hero--cards'); if (!h) return;
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0, mx = 0, my = 0;
  h.addEventListener('pointermove', function (e) {
    var b = h.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width - .5) * 2; my = ((e.clientY - b.top) / b.height - .5) * 2;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; h.style.setProperty('--mx', mx.toFixed(3)); h.style.setProperty('--my', my.toFixed(3)); });
  });
  h.addEventListener('pointerleave', function () { h.style.setProperty('--mx', 0); h.style.setProperty('--my', 0); });
})();
