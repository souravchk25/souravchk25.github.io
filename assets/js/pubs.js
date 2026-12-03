/* Publications page: order, grouping, and the thread and Start here filters.
   The state lives in the address (?order=old&group=thread&t=graphs,marl&start=1), so any combination
   can be linked to, e.g. /publications/?t=quantum. Without JavaScript the page is the list, newest first. */
(function () {
  'use strict';
  var wrap = document.getElementById('plist'), ctl = document.getElementById('pctl');
  if (!wrap || !ctl) return;
  var TH = JSON.parse(document.getElementById('pubs-threads').textContent);
  var order = Object.keys(TH);
  var items = [].slice.call(wrap.querySelectorAll('.pub'));
  var empty = document.querySelector('.pempty'), count = ctl.querySelector('.pcount'), startBtn = ctl.querySelector('.startbtn');
  var st = { order: 'new', group: 'year', t: [], start: false };
  var q = new URLSearchParams(location.search);
  if (q.get('order') === 'old') st.order = 'old';
  if (q.get('group') === 'thread') st.group = 'thread';
  if (q.get('t')) st.t = q.get('t').split(',').filter(function (x) { return TH[x]; });
  if (q.get('start') === '1' && startBtn) st.start = true;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function match(it) { return (!st.t.length || st.t.indexOf(it.dataset.t) >= 0) && (!st.start || it.dataset.start === '1'); }
  function header(key) {
    var h = el('h3', 'pg-h');
    if (st.group === 'thread') {
      var t = TH[key];
      h.className += ' th' + t.color;
      h.innerHTML = '<svg aria-hidden="true"><use href="#' + t.glyph + '"/></svg><span class="pg-t">' + t.title + '</span>' +
        '<a class="pg-read" href="' + t.url + '">Read the thread</a>';
    } else {
      h.innerHTML = '<span class="pg-t">' + (key === 'rev' ? 'Under review' : key) + '</span>';
    }
    return h;
  }
  function render() {
    var list = items.slice().sort(function (a, b) { return (st.order === 'new' ? -1 : 1) * (a.dataset.n - b.dataset.n); });
    var groups = [], byKey = {};
    list.forEach(function (it) {
      var k = st.group === 'thread' ? it.dataset.t : (it.dataset.rev ? 'rev' : it.dataset.year);
      if (!byKey[k]) { byKey[k] = []; groups.push(k); }
      byKey[k].push(it);
    });
    if (st.group === 'thread') groups.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    wrap.innerHTML = '';
    wrap.className = 'plist-wrap g-' + st.group;
    var shown = 0;
    groups.forEach(function (k) {
      var g = el('section', 'pg' + (k === 'rev' ? ' pg-rev' : '')), h = header(k), vis = 0;
      g.appendChild(h);
      byKey[k].forEach(function (it) { var ok = match(it); it.hidden = !ok; if (ok) vis++; g.appendChild(it); });
      g.hidden = !vis;
      shown += vis;
      wrap.appendChild(g);
    });
    var filtered = st.t.length || st.start;
    ctl.querySelector('.pcount-m').textContent = filtered ? 'filtered' : '';
    count.innerHTML = filtered ? '<button type="button" class="pclear">Show all papers</button>' : '';
    empty.hidden = shown > 0;
    [].forEach.call(ctl.querySelectorAll('.seg'), function (s) {
      [].forEach.call(s.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(st[s.dataset.k] === b.dataset.v)); });
    });
    if (startBtn) startBtn.setAttribute('aria-pressed', String(st.start));
    [].forEach.call(ctl.querySelectorAll('.tchip'), function (b) { b.setAttribute('aria-pressed', String(st.t.indexOf(b.dataset.t) >= 0)); });
    var p = new URLSearchParams();
    if (st.order === 'old') p.set('order', 'old');
    if (st.group === 'thread') p.set('group', 'thread');
    if (st.t.length) p.set('t', st.t.join(','));
    if (st.start) p.set('start', '1');
    var s = p.toString().replace(/%2C/g, ',');
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  ctl.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('pctl-tog')) { b.setAttribute('aria-expanded', String(ctl.classList.toggle('open'))); return; }
    var seg = b.closest('.seg');
    if (seg) st[seg.dataset.k] = b.dataset.v;
    else if (b === startBtn) st.start = !st.start;
    else if (b.classList.contains('tchip')) {
      var i = st.t.indexOf(b.dataset.t);
      if (i >= 0) st.t.splice(i, 1); else st.t.push(b.dataset.t);
    } else if (b.classList.contains('pclear')) { st.t = []; st.start = false; }
    render();
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('.pempty .pclear')) { st.t = []; st.start = false; render(); }
    var s = e.target.closest('.psum');
    if (s) {
      var it = s.closest('.pub'), open = !it.classList.contains('open');
      it.classList.toggle('open', open);
      s.setAttribute('aria-expanded', String(open));
      s.textContent = open ? 'Hide summary' : 'Summary';
    }
  });
  ctl.hidden = false;
  render();
})();
