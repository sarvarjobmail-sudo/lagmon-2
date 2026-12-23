/* Noodles you can pull: soft ropes held by chopsticks above a photographed bowl */
(function (w) {
  "use strict";
  w.NoodlePull = function (cv, opt) {
    var x = cv.getContext("2d"), W, H, dpr, ropes = [], puffs = [], grab = null, lift = 0, liftV = 0, t = 0, on = true, raf = 0, calm = w.LM && LM.calm();
    var N = 15, HOLD = 10; // points per rope, and which point rests on the chopsticks
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function stickY() { return H * opt.hold - lift + (calm ? 0 : Math.sin(t * 1.1) * 5); }
    function build() {
      ropes = []; var n = opt.count || 11, cx = W / 2;
      for (var i = 0; i < n; i++) {
        var u = i / (n - 1) - .5, r = { p: [], wd: rnd(.86, 1.12) * Math.max(8, W * .0235), tone: Math.random(), hx: cx + u * W * .2 + rnd(-3, 3), bx: cx + u * W * .3 + rnd(-6, 6) };
        var y0 = H * opt.dip, y1 = H * opt.hold, seg = (y0 - y1) / HOLD * rnd(1.0, 1.05); r.seg = seg; r.by = y0 + rnd(-4, 10); r.tail = rnd(.45, .95);
        for (var k = 0; k < N; k++) {
          var f = Math.min(1, k / HOLD), X = r.bx + (r.hx - r.bx) * f, Y = k <= HOLD ? y0 + (y1 - y0) * f : y1 + (k - HOLD) * seg * r.tail;
          r.p.push({ x: X + (k > HOLD ? 2 : 0), y: Y, ox: X, oy: Y });
        }
        ropes.push(r);
      }
      ropes.sort(function () { return Math.random() - .5; });
      puffs = []; for (var j = 0; j < 12; j++) puffs.push(puff(true));
    }
    function puff(init) { return { x: W / 2 + rnd(-.24, .24) * W, y: H * opt.dip - (init ? rnd(0, H * .5) : 0), r: rnd(.07, .15) * W, a: 0, m: rnd(.05, .11), v: rnd(.25, .6), s: rnd(0, 6.28) }; }
    function size() {
      var b = cv.getBoundingClientRect(); if (!b.width) return;
      dpr = Math.min(w.devicePixelRatio || 1, 2); W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); build();
      for (var i = 0; i < 60; i++) step();
      draw();
    }
    function step() {
      t += 1 / 60; liftV += (-lift * .05) - liftV * .12; lift += liftV; var sy = stickY();
      ropes.forEach(function (r, ri) {
        var wind = calm ? 0 : Math.sin(t * .8 + ri * .7) * .02;
        r.p.forEach(function (p, k) {
          var vx = (p.x - p.ox) * .965, vy = (p.y - p.oy) * .965; p.ox = p.x; p.oy = p.y; p.x += vx + wind * (k > HOLD ? 2.4 : 1); p.y += vy + (k > HOLD ? .32 : .1);
        });
        for (var it = 0; it < 5; it++) {
          for (var k = 0; k < N - 1; k++) {
            var a = r.p[k], b = r.p[k + 1], L = r.seg * (k >= HOLD ? r.tail : 1), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - L) / d * (grab ? .32 : .46);
            a.x += dx * e; a.y += dy * e; b.x -= dx * e; b.y -= dy * e;
          }
          if (grab && grab.w[ri]) for (var g = 1; g < HOLD; g++) {
            var f = grab.w[ri] * Math.max(0, 1 - Math.abs(g - grab.k) / 3.2); if (f <= 0) continue;
            var q = r.p[g]; q.x += (grab.x + grab.o[ri] - q.x) * f * .5; q.y += (grab.y + (grab.k - g) * r.seg * .7 - q.y) * f * .5;
          }
          var s = r.p[0]; s.x = r.bx; s.y = r.by; var h = r.p[HOLD]; h.x = r.hx; h.y = sy - (r.hx - W / 2) * .2;
        }
      });
      if (!calm) puffs.forEach(function (p, i) { p.y -= p.v; p.s += .012; p.x += Math.sin(p.s) * .22; p.r += .1; var f = (H * opt.dip - p.y) / (H * .56); p.a = p.m * Math.sin(Math.min(1, f) * Math.PI); if (f >= 1) puffs[i] = puff(false); });
    }
    function trace(p, a, b) {
      x.beginPath(); x.moveTo(p[a].x, p[a].y);
      for (var k = a + 1; k < b; k++) x.quadraticCurveTo(p[k].x, p[k].y, (p[k].x + p[k + 1].x) / 2, (p[k].y + p[k + 1].y) / 2);
      x.lineTo(p[b].x, p[b].y);
    }
    function strand(r, a, b, back) {
      var len = 0; for (var k = a; k < b; k++) len += Math.hypot(r.p[k + 1].x - r.p[k].x, r.p[k + 1].y - r.p[k].y);
      var st = Math.max(1, len / ((b - a) * r.seg * (back ? r.tail : 1))), wd = r.wd / Math.pow(st, .75);
      var g = x.createLinearGradient(0, H * opt.hold, 0, H * opt.dip), hi = back ? "#c99e5e" : (r.tone > .5 ? "#f7dfb0" : "#f0d29a");
      g.addColorStop(0, hi); g.addColorStop(.62, back ? "#b98647" : "#ebc286"); g.addColorStop(1, back ? "#8a4d1f" : "#d28a45");
      x.lineCap = "round"; x.lineJoin = "round";
      trace(r.p, a, b); x.strokeStyle = "rgba(38,14,3,.92)"; x.lineWidth = wd + 2.6; x.stroke();
      x.strokeStyle = back ? "#7c4c20" : "#a96a2d"; x.lineWidth = wd; x.stroke();
      x.save(); x.translate(-wd * .1, 0); x.strokeStyle = g; x.lineWidth = wd * .72; x.stroke(); x.restore();
      if (!back) { x.save(); x.translate(-wd * .2, 0); x.strokeStyle = "rgba(255,250,232,.62)"; x.lineWidth = wd * .17; x.stroke(); x.restore(); }
    }
    function stick(y, dy, dark) {
      var cx = W / 2, ang = -.2, L = W * .78, x0 = cx - W * .2;
      x.save(); x.translate(x0, y + dy - (x0 - cx) * .2); x.rotate(ang + (dark ? .035 : 0));
      var th = Math.max(4, W * .0125), te = Math.max(8, W * .027);
      x.beginPath(); x.moveTo(0, -th / 2); x.lineTo(L, -te / 2); x.lineTo(L, te / 2); x.lineTo(0, th / 2); x.arc(0, 0, th / 2, Math.PI / 2, Math.PI * 1.5); x.closePath();
      x.fillStyle = dark ? "#4a130c" : "#7d1e12"; x.fill();
      x.beginPath(); x.moveTo(4, -th * .22); x.lineTo(L, -te * .26); x.lineWidth = th * .22; x.strokeStyle = dark ? "rgba(255,190,150,.22)" : "rgba(255,214,180,.5)"; x.stroke();
      x.fillStyle = "#e9b957"; x.fillRect(L * .74, -te * .47, 5, te * .94); x.fillRect(L * .77, -te * .48, 2, te * .96);
      x.restore();
    }
    function draw() {
      x.clearRect(0, 0, W, H); var sy = stickY();
      ropes.forEach(function (r) { strand(r, HOLD, N - 1, true); });
      stick(sy, 9, true); stick(sy, 1, false);
      ropes.forEach(function (r) { strand(r, 0, HOLD, false); });
      puffs.forEach(function (p) { if (p.a <= 0) return; var g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, "rgba(255,240,220," + p.a + ")"); g.addColorStop(1, "rgba(255,240,220,0)"); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); });
    }
    function loop() { raf = 0; step(); draw(); if (on && !(calm && !grab)) raf = requestAnimationFrame(loop); }
    function wake() { if (!raf && on) raf = requestAnimationFrame(loop); }
    function pos(e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    function take(p) {
      var f = Math.min(.95, Math.max(.05, (H * opt.dip - p.y) / (H * opt.dip - H * opt.hold)));
      grab = { x: p.x, y: p.y, sx: p.x, sy: p.y, k: Math.max(2, Math.min(HOLD - 2, Math.round(f * HOLD))), w: [], o: [], far: 0 };
      ropes.forEach(function (r) { var q = r.p[grab.k], d = Math.abs(q.x - p.x); grab.w.push(d < W * .24 ? 1 - d / (W * .3) : 0); grab.o.push((q.x - p.x) * .45); });
      wake();
    }
    function drop() {
      if (!grab) return; var far = grab.far, tap = far < 8; grab = null; liftV += tap ? 3 : Math.min(9, far * .05); wake();
      if (opt.onPull && (tap || far > 40)) opt.onPull();
    }
    var hit = opt.hit || cv;
    hit.addEventListener("pointerdown", function (e) { if (e.button) return; try { hit.setPointerCapture(e.pointerId); } catch (x) {} take(pos(e)); if (opt.onGrab) opt.onGrab(); });
    hit.addEventListener("pointermove", function (e) { if (!grab) return; var p = pos(e); grab.x = p.x; grab.y = p.y; grab.far = Math.max(grab.far, Math.hypot(p.x - grab.sx, p.y - grab.sy)); });
    hit.addEventListener("pointerup", drop);
    hit.addEventListener("pointercancel", function () { grab = null; });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting && !document.hidden; if (on) wake(); }).observe(cv);
    document.addEventListener("visibilitychange", function () { on = !document.hidden; if (on) wake(); });
    var lastW = 0; new ResizeObserver(function () { var b = cv.getBoundingClientRect().width; if (Math.abs(b - lastW) > 1) { lastW = b; size(); } }).observe(cv);
    size(); wake();
    return {
      /* the same pull for people who press the button or use a keyboard */
      pull: function () { take({ x: W / 2, y: H * (opt.hold + (opt.dip - opt.hold) * .5) }); var n = 0, id = setInterval(function () { if (!grab) return clearInterval(id); n++; grab.x = W / 2 + Math.sin(n / 14 * 1.57) * W * .24; grab.far = 60; if (n > 16) { clearInterval(id); drop(); } }, 16); }
    };
  };
})(window);
