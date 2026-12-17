// Category filter for the advisories list. The list works without it.
(function () {
  var bar = document.querySelector('[data-filter]');
  if (!bar) return;
  var rows = document.querySelectorAll('li[data-cat]');
  var count = document.querySelector('[data-count]');
  var tpl = (document.currentScript && document.currentScript.dataset.template) || '{n}';
  bar.hidden = false;
  bar.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    var cat = btn.dataset.cat;
    bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    var n = 0;
    rows.forEach(function (r) { var show = cat === 'all' || r.dataset.cat === cat; r.hidden = !show; if (show) n++; });
    if (count) count.textContent = tpl.replace('{n}', n);
  });
})();
