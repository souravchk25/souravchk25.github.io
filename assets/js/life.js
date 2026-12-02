/* Conway's Game of Life on a strip at the end of the home page (_includes/landing/life.html).
   Style from data-style: "dots" (round dots, like a dot-matrix display) or "grid" (pencil squares on graph paper).
   The strip wraps top to bottom and side to side. Live cells are ink, newborn cells take the first theme colour,
   cells that just died fade out. A quiet strip gets a new seed. Colours are read from the CSS variables, so the
   theme switch recolours it. It steps only while visible, and starts paused under prefers-reduced-motion. */
(function () {
  var box = document.querySelector('.life'); if (!box) return;
  var R = document.documentElement, grid = box.getAttribute('data-style') === 'grid';
  var cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), btn = box.querySelector('.life-play');
  var P = grid ? 8 : 7, ROWS = 8, FPS = 8, W, A, B, born, fade, playing = true, seen = false, last = 0, col;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function v(n) { return getComputedStyle(R).getPropertyValue(n).trim(); }
  function colors() { col = { off: v('--rule'), on: v('--ink'), nu: v('--t1'), gone: v('--edge'), muted: v('--muted') }; }
  function size() {
    var dpr = window.devicePixelRatio || 1, w = box.clientWidth;
    W = Math.max(20, Math.floor(w / P));
    cv.width = w * dpr; cv.height = (ROWS * P + 1) * dpr; cv.style.height = (ROWS * P + 1) + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, Math.round((w - W * P) / 2) * dpr, 0);
    A = new Uint8Array(W * ROWS); B = new Uint8Array(W * ROWS); born = new Uint8Array(W * ROWS); fade = new Float32Array(W * ROWS);
    for (var i = 0; i < A.length; i++) A[i] = Math.random() < 0.3 ? 1 : 0;
    for (var k = 0; k < 30; k++) step();
  }
  var SHAPES = [[[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]]];   /* glider, R-pentomino */
  function drop(x, y, k) {
    var s = SHAPES[k || 0], fx = Math.random() < 0.5 ? 1 : -1, fy = Math.random() < 0.5 ? 1 : -1;
    s.forEach(function (p) { var i = ((y + fy * p[1] + ROWS * 4) % ROWS) * W + (x + fx * p[0] + W * 4) % W; A[i] = 1; born[i] = 1; });
  }
  function step() {
    var alive = 0;
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < W; x++) {
      var n = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) n += A[((y + dy + ROWS) % ROWS) * W + (x + dx + W) % W];
      var i = y * W + x, a = A[i], b = (n === 3 || (a && n === 2)) ? 1 : 0;
      B[i] = b; born[i] = b && !a ? 1 : 0; fade[i] = a && !b ? 1 : fade[i] * 0.55; alive += b;
    }
    var t = A; A = B; B = t;
    if (alive < W * ROWS * 0.05) drop(Math.floor(Math.random() * W), Math.floor(Math.random() * ROWS), 1);
  }
  function draw() {
    ctx.clearRect(-P, 0, W * P + 2 * P, ROWS * P + 1);
    if (grid) {
      ctx.globalAlpha = 0.55; ctx.strokeStyle = col.off; ctx.lineWidth = 0.6; ctx.beginPath();
      for (var gx = 0; gx <= W; gx++) { ctx.moveTo(gx * P + 0.5, 0); ctx.lineTo(gx * P + 0.5, ROWS * P); }
      for (var gy = 0; gy <= ROWS; gy++) { ctx.moveTo(0, gy * P + 0.5); ctx.lineTo(W * P, gy * P + 0.5); }
      ctx.stroke();
    }
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < W; x++) {
      var i = y * W + x, c = null, a = 1;
      if (A[i]) { c = born[i] ? col.nu : (grid ? col.muted : col.on); a = born[i] ? (grid ? 0.5 : 0.8) : (grid ? 0.72 : 0.5); }
      else if (fade[i] > 0.06) { c = col.gone; a = 0.15 + 0.35 * fade[i]; }
      if (grid) {
        if (!c) continue;
        ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(x * P + 1.5, y * P + 1.5, P - 2, P - 2);
      } else {
        ctx.globalAlpha = c ? a : 1; ctx.fillStyle = c || col.off;
        ctx.beginPath(); ctx.arc(x * P + P / 2, y * P + P / 2, c ? (A[i] ? 2.3 : 1.1 + 1.2 * fade[i]) : 1.1, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) {
    if (playing && seen && !document.hidden && t - last > 1000 / FPS) { step(); draw(); last = t; }
    requestAnimationFrame(loop);
  }
  function setPlaying(p) { playing = p; btn.textContent = p ? 'Pause' : 'Play'; btn.setAttribute('aria-pressed', p ? 'false' : 'true'); }
  colors(); size(); draw();
  if (still) setPlaying(false);
  btn.addEventListener('click', function () { setPlaying(!playing); });
  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect(), off = Math.round((r.width - W * P) / 2);
    drop(Math.floor((e.clientX - r.left - off) / P), Math.floor((e.clientY - r.top) / P), 0); draw();
  });
  document.addEventListener('themechange', function () { colors(); draw(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(cv); else seen = true;
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(); }, 200); });
  requestAnimationFrame(loop);
})();
