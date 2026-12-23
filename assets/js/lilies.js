/* Dot-matrix lilies beside the hero title. Each lily is drawn once on a hidden canvas,
   turned into a dithered grid of dots, and the dots scatter away from the pointer and spring back. */
(function () {
  var canvases = document.querySelectorAll('canvas.lily');
  if (!canvases.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* ---------- drawing (hidden canvas, 300 x 420 box; alpha = how dark) ---------- */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  var R1 = rnd(7);

  // a lily petal: base at (x, y), pointing along `ang`. `bend` curves it sideways,
  // `rec` (0..1) curls the tip back on itself, like the reference lilies.
  function petalShape(g, len, wid, bend) {
    // broad lily petal: narrow claw at the throat, widest just before the middle, long pointed tip
    g.beginPath();
    g.moveTo(0, -wid * 0.12);
    g.bezierCurveTo(len * 0.18, -wid * 0.95, len * 0.55, -wid * 1.05 + bend * 0.5, len, bend);
    g.bezierCurveTo(len * 0.62, wid * 0.85 + bend * 0.5, len * 0.2, wid * 0.9, 0, wid * 0.12);
    g.closePath();
  }
  function petal(g, x, y, ang, len, wid, bend, rec, tone) {
    g.save(); g.translate(x, y); g.rotate(ang);
    // knock out what is behind, so front petals cover back ones cleanly
    g.globalCompositeOperation = 'destination-out'; petalShape(g, len, wid, bend); g.fillStyle = '#000'; g.fill();
    g.globalCompositeOperation = 'source-over';
    // body: light in the middle band, darker towards the throat and the edges
    var lg = g.createLinearGradient(0, 0, len, 0);
    lg.addColorStop(0, 'rgba(0,0,0,' + (tone + 0.3) + ')');
    lg.addColorStop(0.3, 'rgba(0,0,0,' + (tone * 0.6) + ')');
    lg.addColorStop(0.7, 'rgba(0,0,0,' + (tone * 0.45) + ')');
    lg.addColorStop(1, 'rgba(0,0,0,' + (tone + 0.15) + ')');
    petalShape(g, len, wid, bend); g.fillStyle = lg; g.fill();
    g.save(); petalShape(g, len, wid, bend); g.clip();
    // 3D: the petal folds along its midrib, so one half sits in shade ...
    var sh = g.createLinearGradient(0, 0, 0, wid);
    sh.addColorStop(0, 'rgba(0,0,0,0.34)'); sh.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = sh; g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.55, bend * 0.3 - wid * 0.05, len, bend); g.lineTo(len, wid * 1.2); g.lineTo(0, wid * 1.2); g.closePath(); g.fill();
    // ... and the lit half catches a highlight that fades out towards the edge
    g.globalCompositeOperation = 'destination-out';
    var hl = g.createLinearGradient(0, -wid * 0.1, 0, -wid * 0.75);
    hl.addColorStop(0, 'rgba(0,0,0,0)'); hl.addColorStop(0.45, 'rgba(0,0,0,0.6)'); hl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hl; g.beginPath(); g.ellipse(len * 0.5, -wid * 0.38, len * 0.34, wid * 0.32, bend / len, 0, 6.3); g.fill();
    g.globalCompositeOperation = 'source-over';
    // shaded edges
    g.lineWidth = wid * 0.34; g.strokeStyle = 'rgba(0,0,0,0.32)'; petalShape(g, len, wid, bend); g.stroke();
    // groove along the middle and fine veins
    g.lineWidth = 2.2; g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(len * 0.55, bend * 0.3 - wid * 0.05, len * 0.98, bend); g.stroke();
    g.lineWidth = 0.9; g.strokeStyle = 'rgba(0,0,0,0.35)';
    for (var v = -2; v <= 2; v++) { if (!v) continue;
      g.beginPath(); g.moveTo(len * 0.08, v * 2); g.quadraticCurveTo(len * 0.5, v * wid * 0.22 + bend * 0.3, len * 0.88, v * wid * 0.08 + bend * 0.9); g.stroke(); }
    // tiger-lily speckles on the inner half
    g.fillStyle = 'rgba(0,0,0,0.95)';
    for (var i = 0; i < 16; i++) {
      var t = 0.12 + R1() * 0.45, off = (R1() - 0.5) * wid * (0.9 - t);
      g.beginPath(); g.ellipse(len * t, off, 2 + R1() * 1.6, 1.4 + R1() * 0.6, 0, 0, 6.3); g.fill();
    }
    g.restore();
    // outline
    g.lineWidth = 2.2; g.strokeStyle = 'rgba(0,0,0,1)'; petalShape(g, len, wid, bend); g.stroke();
    // curled-back tip: a darker little flap turning under
    if (rec > 0) {
      var tx = len * (1 - 0.2 * rec), ty = bend * 0.8, s = wid * 0.38 * rec;
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.ellipse(len * 0.98, bend, s * 1.1, s * 0.8, 0.4, 0, 6.3); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(0,0,0,0.55)';
      g.beginPath(); g.moveTo(tx - s, ty - s * 0.6);
      g.quadraticCurveTo(tx + s * 1.3, ty - s * 1.1, tx + s * 0.9, ty + s * 0.4);
      g.quadraticCurveTo(tx + s * 0.2, ty + s * 0.9, tx - s * 0.2, ty + s * 0.2);
      g.quadraticCurveTo(tx + s * 0.2, ty - s * 0.1, tx - s, ty - s * 0.6); g.fill();
      g.lineWidth = 1.1; g.strokeStyle = 'rgba(0,0,0,0.9)'; g.stroke();
    }
    g.restore();
  }

  function stamens(g, x, y, ang, n, len) {
    g.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var a = ang + (i - (n - 1) / 2) * 0.16, l = len * (0.85 + R1() * 0.25);
      var ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
      g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a - 0.25) * l * 0.6, y + Math.sin(a - 0.25) * l * 0.6, ex, ey); g.stroke();
      g.save(); g.translate(ex, ey); g.rotate(a + Math.PI / 2 + (R1() - 0.5) * 0.6);
      g.fillStyle = 'rgba(0,0,0,1)'; g.beginPath(); g.ellipse(0, 0, 6.5, 2.2, 0, 0, 6.3); g.fill(); g.restore();
    }
    // pistil with a three-lobed tip
    var px = x + Math.cos(ang) * len * 1.15, py = y + Math.sin(ang) * len * 1.15;
    g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(ang + 0.2) * len * 0.6, y + Math.sin(ang + 0.2) * len * 0.6, px, py); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.9)'; g.beginPath(); g.arc(px, py, 3.2, 0, 6.3); g.fill();
    // throat
    var tg = g.createRadialGradient(x, y, 0, x, y, 16);
    tg.addColorStop(0, 'rgba(0,0,0,0.85)'); tg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tg; g.beginPath(); g.arc(x, y, 16, 0, 6.3); g.fill();
  }

  function stem(g, pts, w) {
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.9)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(pts[0] - w / 2, pts[1]); g.bezierCurveTo(pts[2] - w / 2, pts[3], pts[4] - w / 2, pts[5], pts[6] - w / 2, pts[7]); g.stroke();
  }

  // long arching leaf along a curve from (x0,y0) to (x1,y1), bowed by (cx,cy)
  function leaf(g, x0, y0, cx, cy, x1, y1, wid) {
    var n = 40, L = [], Rr = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      var px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      var dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), d = Math.hypot(dx, dy) || 1;
      var w = wid * Math.sin(Math.PI * Math.pow(t, 0.8)) * (t < 0.1 ? t / 0.1 * 0.6 + 0.4 : 1);
      L.push([px - dy / d * w, py + dx / d * w]); Rr.push([px + dy / d * w * 0.7, py - dx / d * w * 0.7]);
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    L.forEach(function (p) { g.lineTo(p[0], p[1]); }); Rr.reverse().forEach(function (p) { g.lineTo(p[0], p[1]); }); g.closePath();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill();
    g.save(); g.clip(); g.lineWidth = wid * 0.7; g.strokeStyle = 'rgba(0,0,0,0.3)'; g.stroke(); g.restore();
    g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,1)'; g.stroke();
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(0,0,0,0.85)';
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  }

  function bloom(g, x, y, rot, k, order) {
    // order: list of [angle, length, width, bend, recurve, tone]; drawn back to front
    order.forEach(function (p) { petal(g, x, y, rot + p[0], p[1] * k, p[2] * k, p[3] * k, p[4], p[5]); });
  }

  // Two lilies on one stem, after the watercolour reference: one high and open, one lower and turned
  function lilyPair(g) {
    R1 = rnd(7);
    // stems
    stem(g, [168, 420, 160, 330, 196, 240, 190, 140], 4.5);
    stem(g, [166, 350, 150, 320, 120, 300, 98, 272], 3.5);
    // leaves
    leaf(g, 172, 330, 230, 270, 292, 214, 9);
    leaf(g, 170, 372, 236, 330, 286, 300, 8);
    leaf(g, 186, 232, 120, 188, 62, 214, 8);
    // lower bloom (left, turned slightly down)
    var lower = [
      [-2.35, 62, 26, -10, 0.0, 0.22], [-1.2, 58, 25, 8, 0.0, 0.2], [-0.15, 66, 27, -12, 0.7, 0.24],
      [-3.0, 72, 29, 14, 1.0, 0.28], [0.85, 76, 31, 14, 0.8, 0.26], [1.95, 70, 30, -14, 0.9, 0.28]
    ];
    bloom(g, 96, 272, 0, 1.15, lower);
    stamens(g, 96, 272, -0.75, 6, 52);
    // upper bloom (right, bigger, facing up)
    var upper = [
      [-2.7, 80, 32, 16, 1.0, 0.24], [-1.7, 76, 30, -10, 0.3, 0.2], [-0.7, 84, 33, 14, 0.6, 0.22],
      [0.3, 96, 38, -16, 1.0, 0.28], [1.25, 92, 38, 18, 0.9, 0.26], [2.25, 86, 36, -16, 0.9, 0.28]
    ];
    bloom(g, 190, 126, 0, 1.15, upper);
    stamens(g, 190, 126, -1.15, 6, 60);
  }

  /* ---------- stargazer lily: one big bloom, front view, deep 3D shading ---------- */
  function p2Shape(g, len, wid, bend) {
    g.beginPath();
    g.moveTo(0, -wid * 0.14);
    g.bezierCurveTo(len * 0.2, -wid * 1.0, len * 0.6, -wid * 1.08 + bend * 0.5, len, bend);
    g.bezierCurveTo(len * 0.64, wid * 0.95 + bend * 0.5, len * 0.22, wid * 0.98, 0, wid * 0.14);
    g.closePath();
  }
  // curl: 'dir' +1 or -1 picks which way the tip rolls back
  function petal2(g, x, y, ang, len, wid, bend, curl, dir) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.globalCompositeOperation = 'destination-out'; p2Shape(g, len, wid, bend); g.fillStyle = '#000'; g.fill();
    g.globalCompositeOperation = 'source-over';
    // base tone: dark at the throat, paler towards the tip
    var lg = g.createLinearGradient(0, 0, len, 0);
    lg.addColorStop(0, 'rgba(0,0,0,0.75)'); lg.addColorStop(0.35, 'rgba(0,0,0,0.3)');
    lg.addColorStop(0.8, 'rgba(0,0,0,0.12)'); lg.addColorStop(1, 'rgba(0,0,0,0.2)');
    p2Shape(g, len, wid, bend); g.fillStyle = lg; g.fill();
    g.save(); p2Shape(g, len, wid, bend); g.clip();
    // a deep band down the middle that softens out to pale edges: this is what gives the petal its volume
    var mid = function () { g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(len * 0.55, bend * 0.35 - wid * 0.06, len * 1.02, bend); };
    g.lineCap = 'round';
    [[1.3, 0.07], [0.95, 0.08], [0.65, 0.1], [0.4, 0.12], [0.2, 0.16]].forEach(function (b) {
      g.lineWidth = wid * b[0]; g.strokeStyle = 'rgba(0,0,0,' + b[1] + ')'; mid(); g.stroke();
    });
    // the groove itself, with a highlight just beside it
    g.lineWidth = 1.8; g.strokeStyle = 'rgba(0,0,0,0.75)'; mid(); g.stroke();
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.beginPath(); g.moveTo(len * 0.15, -wid * 0.12); g.quadraticCurveTo(len * 0.55, bend * 0.35 - wid * 0.2, len * 0.85, bend * 0.85 - wid * 0.1); g.stroke();
    // pale margin
    g.lineWidth = wid * 0.28; g.strokeStyle = 'rgba(0,0,0,0.35)'; p2Shape(g, len, wid, bend); g.stroke();
    g.globalCompositeOperation = 'source-over';
    // speckles, denser near the throat
    g.fillStyle = 'rgba(0,0,0,0.95)';
    for (var i = 0; i < 34; i++) {
      var t = 0.1 + Math.pow(R1(), 1.4) * 0.62, off = (R1() - 0.5) * wid * 1.5 * (1 - t * 0.6);
      g.beginPath(); g.ellipse(len * t, off + bend * t * t, 1.6 + R1() * 1.2, 1.1 + R1() * 0.5, 0, 0, 6.3); g.fill();
    }
    g.restore();
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(0,0,0,0.9)'; p2Shape(g, len, wid, bend); g.stroke();
    // tip rolling back on itself: a narrow hooked band showing the paler underside
    if (curl) {
      var r = wid * 0.42 * curl, cx = len - r * 0.55, cy = bend + dir * r * 0.95;
      var a0 = dir > 0 ? -1.75 : 1.75, a1 = dir > 0 ? 1.35 : -1.35;
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(cx, cy, r * 1.02, 0, 6.3); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.beginPath();
      g.arc(cx, cy, r, a0, a1, dir < 0);
      g.arc(cx - r * 0.18, cy - dir * r * 0.05, r * 0.5, a1, a0, dir > 0);
      g.closePath();
      var cg = g.createLinearGradient(cx, cy - r, cx, cy + r);
      cg.addColorStop(0, 'rgba(0,0,0,' + (dir > 0 ? 0.12 : 0.55) + ')'); cg.addColorStop(1, 'rgba(0,0,0,' + (dir > 0 ? 0.55 : 0.12) + ')');
      g.fillStyle = cg; g.fill(); g.lineWidth = 1.3; g.strokeStyle = 'rgba(0,0,0,0.9)'; g.stroke();
    }
    g.restore();
  }
  function bigLeaf(g, x0, y0, cx, cy, x1, y1, wid) {
    var n = 50, L = [], Rr = [], mid = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      var px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      var dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), d = Math.hypot(dx, dy) || 1;
      var w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.7);
      L.push([px - dy / d * w, py + dx / d * w]); Rr.push([px + dy / d * w, py - dx / d * w]); mid.push([px, py]);
    }
    function outline() { g.beginPath(); g.moveTo(L[0][0], L[0][1]); L.forEach(function (p) { g.lineTo(p[0], p[1]); });
      Rr.slice().reverse().forEach(function (p) { g.lineTo(p[0], p[1]); }); g.closePath(); }
    outline(); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fill();
    // one half of the leaf in shade, folded along the midrib
    g.beginPath(); g.moveTo(mid[0][0], mid[0][1]); mid.forEach(function (p) { g.lineTo(p[0], p[1]); });
    L.slice().reverse().forEach(function (p) { g.lineTo(p[0], p[1]); }); g.closePath(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill();
    g.save(); outline(); g.clip();
    g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,0.4)';
    for (var k = -2; k <= 2; k++) { if (!k) continue; g.beginPath();
      mid.forEach(function (p, i) { var t = i / n, o = k * wid * 0.3 * Math.sin(Math.PI * t); var q = (k < 0 ? L : Rr)[i];
        var x = p[0] + (q[0] - p[0]) * Math.abs(k) * 0.3, y = p[1] + (q[1] - p[1]) * Math.abs(k) * 0.3; if (!i) g.moveTo(x, y); else g.lineTo(x, y); });
      g.stroke(); }
    g.restore();
    outline(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,0.95)'; g.stroke();
    g.beginPath(); mid.forEach(function (p, i) { if (!i) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); });
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(0,0,0,0.8)'; g.stroke();
  }
  function stamens2(g, x, y) {
    var tips = [[-58, -96], [-38, -110], [-14, -82], [24, -112], [44, -96], [10, -70]];
    g.lineCap = 'round';
    tips.forEach(function (t) {
      var ex = x + t[0] * 0.62, ey = y + t[1] * 0.62;
      g.strokeStyle = 'rgba(0,0,0,0.8)'; g.lineWidth = 1.7;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + t[0] * 0.15, y + t[1] * 0.45, ex, ey); g.stroke();
      g.save(); g.translate(ex, ey); g.rotate(Math.atan2(t[1], t[0]) + Math.PI / 2 + 0.3);
      var ag = g.createLinearGradient(-8, 0, 8, 0); ag.addColorStop(0, 'rgba(0,0,0,0.6)'); ag.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = ag; g.beginPath(); g.ellipse(0, 0, 3.4, 9, 0, 0, 6.3); g.fill(); g.restore();
    });
    // pistil, taller than the stamens, with a round tip
    g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 4, y - 50, x + 2, y - 86); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.9)'; g.beginPath(); g.arc(x + 2, y - 88, 5, 0, 6.3); g.fill();
    var tg = g.createRadialGradient(x, y, 0, x, y, 22); tg.addColorStop(0, 'rgba(0,0,0,0.9)'); tg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tg; g.beginPath(); g.arc(x, y, 22, 0, 6.3); g.fill();
  }
  function lilyStar(g) {
    R1 = rnd(11);
    var cx = 150, cy = 196;
    // stem and two broad leaves
    g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.bezierCurveTo(168, 270, 162, 330, 140, 418); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.95)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 3, cy); g.bezierCurveTo(165, 270, 159, 330, 137, 418); g.stroke();
    bigLeaf(g, 150, 330, 70, 316, 34, 410, 20);
    bigLeaf(g, 158, 322, 230, 330, 252, 412, 30);
    // petals, back ones first
    petal2(g, cx, cy, -1.95, 112, 42, 10, 0.8, -1);   // up-left
    petal2(g, cx, cy, -1.05, 108, 40, -12, 1.0, 1);   // up-right
    petal2(g, cx, cy, 3.0, 128, 40, -16, 1.0, 1);     // left
    petal2(g, cx, cy, -0.12, 132, 42, 16, 1.0, 1);    // right
    petal2(g, cx, cy, 0.95, 124, 44, 18, 0.9, 1);     // down-right
    petal2(g, cx, cy, 2.05, 120, 48, -14, 0.7, -1);   // front, down-left
    stamens2(g, cx, cy);
  }

  /* ---------- dots ---------- */
  function build(cv) {
    var W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return null;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var off = document.createElement('canvas'); off.width = 600; off.height = 840;
    var g = off.getContext('2d'); g.scale(2, 2);
    g.drawImage(LILY, 0, 0, 300, 420);
    var data = g.getImageData(0, 0, 600, 840).data;
    var scale = Math.min(W / 300, H / 420);
    var ox = (W - 300 * scale) / 2, oy = (H - 420 * scale) / 2;
    var step = Math.max(2.4, 2.5 * scale);        // dot pitch in CSS px: a touch airier
    var dots = [], R1 = rnd(11 + (cv.hasAttribute('data-flip') ? 7 : 0));
    // pass 1: darkness of every cell
    var cols = Math.ceil(W / step), rows = Math.ceil(H / step), A = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = c * step, y = r * step;
        var x0 = Math.floor((x - step / 2 - ox) / scale * 2), y0 = Math.floor((y - step / 2 - oy) / scale * 2);
        var cs = Math.max(1, Math.round(step / scale * 2)), sum = 0, cnt = 0;
        for (var yy = y0; yy < y0 + cs; yy++) { if (yy < 0 || yy >= 840) continue;
          for (var xx = x0; xx < x0 + cs; xx++) { if (xx < 0 || xx >= 600) continue; sum += data[(yy * 600 + xx) * 4 + 3]; cnt++; } }
        A[r * cols + c] = cnt ? Math.min(1, Math.pow(sum / cnt / 255, 1.15) * 1.2) : 0;
      }
    }
    function at(r, c) { return r < 0 || c < 0 || r >= rows || c >= cols ? 0 : A[r * cols + c]; }
    // pass 2: dots, with the outlines (where darkness changes fast) drawn darker and fuller
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var a = A[r2 * cols + c2];
        var edge = Math.max(Math.abs(at(r2, c2 - 1) - at(r2, c2 + 1)), Math.abs(at(r2 - 1, c2) - at(r2 + 1, c2)),
          Math.abs(at(r2 - 1, c2 - 1) - at(r2 + 1, c2 + 1)) * 0.8, Math.abs(at(r2 - 1, c2 + 1) - at(r2 + 1, c2 - 1)) * 0.8);
        var isEdge = edge > 0.32 && a > 0.12;
        var th = (BAYER[(r2 % 4) * 4 + (c2 % 4)] + 0.5) / 16;
        if (isEdge || a > 0.45 || a > th * 0.85) {
          var x2 = c2 * step, y2 = r2 * step;
          var rad = step * (isEdge ? Math.min(0.5, 0.3 + 0.35 * Math.sqrt(a)) : 0.14 + 0.4 * Math.sqrt(a));
          var tone = isEdge ? 0 : a > 0.78 ? 0 : a > 0.55 ? 1 : a > 0.32 ? 2 : 3;
          var sx = x2 + (R1() - 0.5) * W * 1.1, sy = y2 + (R1() - 0.2) * H * 0.9;
          dots.push({ hx: x2, hy: y2, x: sx, y: sy, vx: 0, vy: 0, r: rad, t: tone,
            delay: 150 + (1 - y2 / H) * 900 + R1() * 350, ph: R1() * 6.28 });
        }
      }
    }
    return { cv: cv, ctx: cv.getContext('2d'), dpr: dpr, W: W, H: H, dots: dots, px: -9999, py: -9999,
      flip: cv.hasAttribute('data-flip'), t0: performance.now(), visible: true, running: false };
  }

  var css = getComputedStyle(document.documentElement);
  var INK = '#431407', ORANGE = (css.getPropertyValue('--orange').trim() || '#FF5900');
  // four tones from ink to a warm terracotta, plus orange for dots the pointer has stirred
  var TONES = ['rgba(67,20,7,1)', 'rgba(92,34,14,.92)', 'rgba(140,58,24,.8)', 'rgba(196,96,52,.62)'];

  function draw(s) {
    var c = s.ctx; c.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    c.clearRect(0, 0, s.W, s.H);
    for (var k = 0; k < 5; k++) {
      c.beginPath();
      for (var i = 0; i < s.dots.length; i++) {
        var d = s.dots[i], stirred = d.heat > 0.35;
        if ((stirred ? 4 : d.t) !== k) continue;
        var rr = d.r * (1 + (d.heat || 0) * 0.3);
        c.moveTo(d.x + rr, d.y); c.arc(d.x, d.y, rr, 0, 6.2832);
      }
      c.fillStyle = k === 4 ? ORANGE : TONES[k]; c.fill();
    }
  }

  var R = 72;
  function tick(s, now) {
    var el = now - s.t0, sway = reduce ? 0 : 1;
    for (var i = 0; i < s.dots.length; i++) {
      var d = s.dots[i];
      if (el < d.delay) continue;
      // idle: a slow breeze, stronger towards the flower heads than at the stem
      var lift = 1 - d.hy / s.H;
      var tx = d.hx + sway * Math.sin(now * 0.0011 + d.hy * 0.011) * 3.2 * lift;
      var ty = d.hy + sway * Math.cos(now * 0.0009 + d.hx * 0.013 + d.ph * 0.15) * 1.4 * lift;
      var dx = d.x - s.px, dy = d.y - s.py, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < R && dist > 0.01) {
        var f = (1 - dist / R); f = f * f * 4.6;
        d.vx += dx / dist * f + (Math.random() - 0.5) * 0.7;
        d.vy += dy / dist * f + (Math.random() - 0.5) * 0.7;
        d.heat = Math.min(1, (d.heat || 0) + f * 0.22);
      }
      d.vx += (tx - d.x) * 0.05; d.vy += (ty - d.y) * 0.05;
      d.vx *= 0.85; d.vy *= 0.85;
      d.x += d.vx; d.y += d.vy;
      if (d.heat) d.heat = Math.max(0, d.heat - 0.018);
    }
    draw(s);
    if (s.visible && !reduce) requestAnimationFrame(function (t) { tick(s, t); });
    else s.running = false;
  }
  function kick(s) { if (!s.running) { s.running = true; requestAnimationFrame(function (t) { tick(s, t); }); } }

  var LILY = new Image();
  var states = [];
  function init() {
    states = [];
    canvases.forEach(function (cv) {
      var s = build(cv); if (!s) return;
      states.push(s);
      if (reduce) { s.dots.forEach(function (d) { d.x = d.hx; d.y = d.hy; }); draw(s); return; }
      cv.addEventListener('pointermove', function (e) {
        var b = cv.getBoundingClientRect();
        s.px = s.flip ? b.right - e.clientX : e.clientX - b.left; s.py = e.clientY - b.top;
      });
      cv.addEventListener('pointerleave', function () { s.px = s.py = -9999; });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { es.forEach(function (en) { s.visible = en.isIntersecting; if (s.visible) kick(s); }); }).observe(cv);
      } else kick(s);
    });
  }
  var rt, lastW = innerWidth;
  window.addEventListener('resize', function () { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(function () {
    states.forEach(function (s) { s.visible = false; });
    canvases.forEach(function (cv) { var n = cv.cloneNode(false); cv.parentNode.replaceChild(n, cv); });
    canvases = document.querySelectorAll('canvas.lily'); init();
  }, 200); });
  var src = canvases[0].getAttribute('data-src');
  LILY.onload = function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init(); };
  LILY.src = src;
})();
