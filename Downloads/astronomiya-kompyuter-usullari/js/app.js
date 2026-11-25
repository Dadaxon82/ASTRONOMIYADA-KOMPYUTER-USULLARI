(function () {
  'use strict';
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && nav && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  });
  [].forEach.call(document.querySelectorAll('.copy'), function (b) {
    b.addEventListener('click', function () {
      var t = b.parentNode.querySelector('pre').innerText;
      var done = function () { b.textContent = 'Nusxalandi'; setTimeout(function () { b.textContent = 'Nusxa'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  });
  var q = document.getElementById('gl-q');
  if (q) {
    var items = [].slice.call(document.querySelectorAll('dl.gl div'));
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase();
      items.forEach(function (d) { d.hidden = s && d.textContent.toLowerCase().indexOf(s) < 0; });
    });
  }
})();
