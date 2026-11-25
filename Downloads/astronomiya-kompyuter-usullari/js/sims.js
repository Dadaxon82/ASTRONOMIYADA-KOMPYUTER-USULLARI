/* Astronomiyada kompyuter usullari — interaktiv simulyatorlar (vanilla JS, canvas).
   Har bir simulyator [data-sim="nom"] elementiga o‘rnatiladi. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var C = { ink: '#11182B', mute: '#66708A', blue: '#1C4E9E', gold: '#B45309', green: '#047857', rose: '#BE123C', grid: 'rgba(17,24,43,.12)', bg: '#0B1E3A' };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function makeCanvas(box, ratio) {
    var cv = el('canvas', 'sim-canvas');
    box.appendChild(cv);
    var ctx = cv.getContext('2d');
    var o = { cv: cv, ctx: ctx, w: 0, h: 0 };
    function fit() {
      var w = box.clientWidth || 320, dpr = window.devicePixelRatio || 1;
      o.w = w; o.h = Math.round(w * ratio);
      cv.style.height = o.h + 'px';
      cv.width = Math.round(o.w * dpr); cv.height = Math.round(o.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (o.onresize) o.onresize();
    }
    window.addEventListener('resize', fit);
    o.fit = fit; fit();
    return o;
  }

  function slider(box, id, label, min, max, step, val, fmt) {
    var row = el('label', 'sim-row');
    var out = el('output', 'sim-val');
    var inp = el('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val; inp.id = id;
    row.appendChild(el('span', 'sim-lab', label)); row.appendChild(inp); row.appendChild(out);
    function show() { out.textContent = fmt ? fmt(+inp.value) : inp.value; }
    inp.addEventListener('input', show); show();
    box.appendChild(row);
    return inp;
  }
  function button(box, text, fn) { var b = el('button', 'btn-sim', text); b.type = 'button'; b.addEventListener('click', fn); box.appendChild(b); return b; }
  function select(box, label, opts) {
    var row = el('label', 'sim-row'); var s = el('select');
    opts.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; s.appendChild(op); });
    row.appendChild(el('span', 'sim-lab', label)); row.appendChild(s); box.appendChild(row); return s;
  }
  function axisText(ctx, t, x, y, al) { ctx.fillStyle = C.mute; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = al || 'left'; ctx.fillText(t, x, y); }

  /* ---------- 1. Ikki jism: Eyler va RK4 ---------- */
  function orbit(box) {
    var cvs = makeCanvas(box, 0.75), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var rd = el('div', 'sim-read'); box.appendChild(rd);
    var se = slider(ctl, 'o-e', 'Ekssentrisitet e', 0, 0.9, 0.05, 0.5, function (v) { return v.toFixed(2); });
    var sn = slider(ctl, 'o-n', 'Bir davrdagi qadamlar soni N', 20, 1000, 10, 200, function (v) { return v; });
    var sm = select(ctl, 'Usul', [['rk4', 'Runge–Kutta 4'], ['euler', 'Eyler']]);
    button(ctl, 'Qayta boshlash', reset);
    var s, E0, trail, acc, t;
    function f(q) { var r3 = Math.pow(q[0] * q[0] + q[1] * q[1], 1.5); return [q[2], q[3], -q[0] / r3, -q[1] / r3]; }
    function add(a, b, k) { return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2], a[3] + k * b[3]]; }
    function step(q, h) {
      if (sm.value === 'euler') return add(q, f(q), h);
      var k1 = f(q), k2 = f(add(q, k1, h / 2)), k3 = f(add(q, k2, h / 2)), k4 = f(add(q, k3, h));
      return [0, 1, 2, 3].map(function (i) { return q[i] + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6; });
    }
    function energy(q) { return 0.5 * (q[2] * q[2] + q[3] * q[3]) - 1 / Math.hypot(q[0], q[1]); }
    function reset() {
      var e = +se.value; s = [1 - e, 0, 0, Math.sqrt((1 + e) / (1 - e))];
      E0 = energy(s); trail = []; acc = 0; t = 0;
    }
    [se, sn, sm].forEach(function (x) { x.addEventListener('change', reset); });
    reset();
    function draw() {
      var e = +se.value, N = +sn.value, h = TAU / N;
      acc += N / 360;                       // taxminan 6 s da bir davr (60 kadr/s)
      var m = Math.floor(acc); acc -= m;
      for (var i = 0; i < m; i++) { s = step(s, h); t += h; if (i === m - 1 || N < 360) trail.push([s[0], s[1]]); }
      if (trail.length > 1500) trail.splice(0, trail.length - 1500);
      var w = cvs.w, hh = cvs.h, sc = Math.min(w, hh) / 2 / 2.2;
      ctx.clearRect(0, 0, w, hh); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, hh);
      var cx = w / 2 - 0.0 * sc, cy = hh / 2;
      // haqiqiy (Kepler) ellips — nuqtali
      var a = 1, b = Math.sqrt(1 - e * e);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([4, 5]); ctx.beginPath();
      ctx.ellipse(cx - e * a * sc, cy, a * sc, b * sc, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 1.5; ctx.beginPath();
      trail.forEach(function (p, i) { var X = cx + p[0] * sc, Y = cy - p[1] * sc; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      ctx.stroke();
      ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + s[0] * sc, cy - s[1] * sc, 5, 0, TAU); ctx.fill();
      var dE = Math.abs((energy(s) - E0) / E0), L = s[0] * s[3] - s[1] * s[2], L0 = (1 - e) * Math.sqrt((1 + e) / (1 - e));
      rd.innerHTML = 'Vaqt: <b>' + (t / TAU).toFixed(2) + '</b> davr · Energiya xatosi |ΔE/E₀|: <b>' + dE.toExponential(2) + '</b> · Burchak momenti xatosi: <b>' + Math.abs((L - L0) / L0).toExponential(2) + '</b>';
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- 2. Kepler tenglamasi: Nyuton–Rafson ---------- */
  function kepler(box) {
    var cvs = makeCanvas(box, 0.6), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var sM = slider(ctl, 'k-m', 'O‘rtacha anomaliya M', 0, 360, 1, 60, function (v) { return v + '°'; });
    var sE = slider(ctl, 'k-e', 'Ekssentrisitet e', 0, 0.99, 0.01, 0.6, function (v) { return v.toFixed(2); });
    var tb = el('div', 'sim-table'); box.appendChild(tb);
    function draw() {
      var M = +sM.value * Math.PI / 180, e = +sE.value, E = e < 0.8 ? M : Math.PI, rows = [], i, dE;
      for (i = 1; i <= 30; i++) {
        dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= dE;
        rows.push('<tr><td>' + i + '</td><td>' + E.toFixed(12) + '</td><td>' + Math.abs(dE).toExponential(2) + '</td></tr>');
        if (Math.abs(dE) < 1e-12) break;
      }
      tb.innerHTML = '<table><thead><tr><th>Iteratsiya</th><th>E (rad)</th><th>|ΔE|</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
      var nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
      var w = cvs.w, h = cvs.h, a = Math.min(w / 2.4, h / 2.1), b = a * Math.sqrt(1 - e * e);
      var cx = w / 2, cy = h / 2, fx = cx + a * e;     // fokus (Quyosh) o‘ngda
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#F6F7F9'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.arc(cx, cy, a, 0, TAU); ctx.stroke();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = 1;
      var px = cx + a * Math.cos(E), py = cy - b * Math.sin(E);
      ctx.strokeStyle = C.mute; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx + a * Math.cos(E), cy - a * Math.sin(E)); ctx.moveTo(cx, cy); ctx.lineTo(cx + a * Math.cos(E), cy - a * Math.sin(E)); ctx.moveTo(fx, cy); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#F59E0B'; ctx.beginPath(); ctx.arc(fx, cy, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(px, py, 6, 0, TAU); ctx.fill();
      axisText(ctx, 'E = ' + (E * 180 / Math.PI).toFixed(2) + '°   ν = ' + (((nu * 180 / Math.PI) + 360) % 360).toFixed(2) + '°   r = ' + (a / a * (1 - e * Math.cos(E))).toFixed(3) + ' a', 10, 20);
    }
    cvs.onresize = draw; sM.addEventListener('input', draw); sE.addEventListener('input', draw); draw();
  }

  /* ---------- 3. Tranzit yorug‘lik egri chizig‘i ---------- */
  function transit(box) {
    var cvs = makeCanvas(box, 0.6), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var sk = slider(ctl, 't-k', 'Radiuslar nisbati R_p/R_*', 0.01, 0.2, 0.005, 0.1, function (v) { return v.toFixed(3); });
    var sb = slider(ctl, 't-b', 'Zarb parametri b', 0, 0.95, 0.05, 0.3, function (v) { return v.toFixed(2); });
    var sa = slider(ctl, 't-a', 'Orbita radiusi a/R_*', 3, 30, 0.5, 10, function (v) { return v.toFixed(1); });
    var sp = slider(ctl, 't-p', 'Davr P (kun)', 1, 10, 0.1, 3, function (v) { return v.toFixed(1); });
    var rd = el('div', 'sim-read'); box.appendChild(rd);
    var N = 56, u1 = 0.4, u2 = 0.25, grid = [], tot = 0, i, j;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
      var x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r2 = x * x + y * y;
      if (r2 <= 1) { var mu = Math.sqrt(1 - r2), I = 1 - u1 * (1 - mu) - u2 * (1 - mu) * (1 - mu); grid.push([x, y, I]); tot += I; }
    }
    function flux(px, py, k) {
      var bl = 0, k2 = k * k;
      for (var n = 0; n < grid.length; n++) { var g = grid[n], dx = g[0] - px, dy = g[1] - py; if (dx * dx + dy * dy <= k2) bl += g[2]; }
      return 1 - bl / tot;
    }
    function draw() {
      var k = +sk.value, b = +sb.value, a = +sa.value, P = +sp.value;
      var w = cvs.w, h = cvs.h, L = 56, R = 12, T = 14, B = 34, pw = w - L - R, ph = h - T - B;
      var arg = Math.sqrt(Math.max((1 + k) * (1 + k) - b * b, 0)) / a, sini = Math.sqrt(1 - Math.pow(b / a, 2));
      var T14 = P / Math.PI * Math.asin(Math.min(arg / sini, 1)) * 24;           // soat
      var half = Math.max(T14 * 0.75, 0.5), pts = 160, xs = [], ys = [], fmin = 1;
      for (i = 0; i <= pts; i++) {
        var th = -half + 2 * half * i / pts, ph0 = TAU * th / (P * 24);
        var f = flux(a * Math.sin(ph0), b * Math.cos(ph0), k); xs.push(th); ys.push(f); if (f < fmin) fmin = f;
      }
      var depth = 1 - fmin, lo = Math.min(fmin, 1 - k * k * 1.2) - depth * 0.15, hi = 1 + depth * 0.15 + 1e-6;
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for (i = 0; i <= 4; i++) { var yy = T + ph * i / 4; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(w - R, yy); ctx.stroke(); axisText(ctx, (hi - (hi - lo) * i / 4).toFixed(4), L - 6, yy + 4, 'right'); }
      for (i = 0; i <= 4; i++) { var xx = L + pw * i / 4; axisText(ctx, (-half + 2 * half * i / 4).toFixed(1), xx, h - 16, 'center'); }
      axisText(ctx, 'Tranzit markazidan vaqt (soat)', L + pw / 2, h - 2, 'center');
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
      xs.forEach(function (x, n) { var X = L + (x + half) / (2 * half) * pw, Y = T + (hi - ys[n]) / (hi - lo) * ph; if (n) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      ctx.stroke();
      rd.innerHTML = 'Chuqurlik: <b>' + (depth * 1e6).toFixed(0) + ' ppm</b> (k² = ' + (k * k * 1e6).toFixed(0) + ' ppm) · Tranzit davomiyligi T₁₄: <b>' + T14.toFixed(2) + ' soat</b>' + (b > 1 - k ? ' · <i>chekka (grazing) tranzit</i>' : '');
    }
    cvs.onresize = draw; [sk, sb, sa, sp].forEach(function (x) { x.addEventListener('input', draw); }); draw();
  }

  /* ---------- 4. N-jism (leapfrog) ---------- */
  function nbody(box) {
    var cvs = makeCanvas(box, 0.75), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var sel = select(ctl, 'Ssenariy', [['eight', 'Sakkiz shaklidagi uch jism (Chenciner–Montgomery)'], ['sps', 'Quyosh–sayyora–yo‘ldosh (shartli birliklar)']]);
    button(ctl, 'Qayta boshlash', reset);
    var rd = el('div', 'sim-read'); box.appendChild(rd);
    var B, E0, trails, view, h, spf, cols = ['#FBBF24', '#7DD3FC', '#F9A8D4'];
    function reset() {
      if (sel.value === 'eight') {
        var p = [-0.97000436, 0.24308753], v3 = [-0.93240737, -0.86473146];
        B = [{ m: 1, x: p[0], y: p[1], vx: -v3[0] / 2, vy: -v3[1] / 2 }, { m: 1, x: -p[0], y: -p[1], vx: -v3[0] / 2, vy: -v3[1] / 2 }, { m: 1, x: 0, y: 0, vx: v3[0], vy: v3[1] }];
        view = 1.6; h = 0.002; spf = 6;
      } else {
        var M = 1000, r = 10, vp = Math.sqrt(M / r), d = 0.25, vm = Math.sqrt(1 / d);
        B = [{ m: M, x: 0, y: 0, vx: 0, vy: 0 }, { m: 1, x: r, y: 0, vx: 0, vy: vp }, { m: 0.001, x: r + d, y: 0, vx: 0, vy: vp + vm }];
        var px = 0, py = 0, mt = 0; B.forEach(function (b) { px += b.m * b.vx; py += b.m * b.vy; mt += b.m; }); B.forEach(function (b) { b.vx -= px / mt; b.vy -= py / mt; });
        view = 12; h = 0.002; spf = 6;
      }
      trails = B.map(function () { return []; }); E0 = en();
    }
    sel.addEventListener('change', reset);
    function acc() {
      var a = B.map(function () { return [0, 0]; });
      for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) {
        var dx = B[j].x - B[i].x, dy = B[j].y - B[i].y, r2 = dx * dx + dy * dy + 1e-8, ir3 = Math.pow(r2, -1.5);
        a[i][0] += B[j].m * dx * ir3; a[i][1] += B[j].m * dy * ir3; a[j][0] -= B[i].m * dx * ir3; a[j][1] -= B[i].m * dy * ir3;
      }
      return a;
    }
    function en() {
      var e = 0, i, j; for (i = 0; i < B.length; i++) { e += 0.5 * B[i].m * (B[i].vx * B[i].vx + B[i].vy * B[i].vy); for (j = i + 1; j < B.length; j++) e -= B[i].m * B[j].m / Math.sqrt(Math.pow(B[i].x - B[j].x, 2) + Math.pow(B[i].y - B[j].y, 2) + 1e-8); }
      return e;
    }
    function stepLF() {
      var a = acc(); B.forEach(function (b, i) { b.vx += 0.5 * h * a[i][0]; b.vy += 0.5 * h * a[i][1]; b.x += h * b.vx; b.y += h * b.vy; });
      a = acc(); B.forEach(function (b, i) { b.vx += 0.5 * h * a[i][0]; b.vy += 0.5 * h * a[i][1]; });
    }
    reset();
    var n = 0;
    function draw() {
      for (var k = 0; k < spf; k++) stepLF();
      var w = cvs.w, hh = cvs.h, sc = Math.min(w, hh) / 2 / view;
      var ox = 0, oy = 0; if (sel.value === 'sps') { ox = B[1].x; oy = B[1].y; }   // kamera sayyorada
      var vw = sel.value === 'sps' ? 0.8 : view; sc = Math.min(w, hh) / 2 / vw;
      B.forEach(function (b, i) { trails[i].push([b.x - ox, b.y - oy]); if (trails[i].length > 700) trails[i].shift(); });
      ctx.clearRect(0, 0, w, hh); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, hh);
      B.forEach(function (b, i) {
        ctx.strokeStyle = cols[i]; ctx.globalAlpha = 0.7; ctx.beginPath();
        trails[i].forEach(function (p, q) { var X = w / 2 + p[0] * sc, Y = hh / 2 - p[1] * sc; if (q) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(w / 2 + (b.x - ox) * sc, hh / 2 - (b.y - oy) * sc, i === 0 && sel.value === 'sps' ? 3 : 6, 0, TAU); ctx.fill();
      });
      if (++n % 6 === 0) rd.innerHTML = 'Energiya nisbiy o‘zgarishi: <b>' + Math.abs((en() - E0) / E0).toExponential(2) + '</b>' + (sel.value === 'sps' ? ' · ko‘rinish sayyorani markaz qilib olingan' : '');
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- 5. Plank nurlanishi va yulduz yorqinligi ---------- */
  function planck(box) {
    var cvs = makeCanvas(box, 0.55), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var sT = slider(ctl, 'p-t', 'Harorat T (K)', 2000, 40000, 100, 5772, function (v) { return v + ' K'; });
    var sR = slider(ctl, 'p-r', 'Radius R (R☉)', 0.1, 100, 0.1, 1, function (v) { return v.toFixed(1) + ' R☉'; });
    var rd = el('div', 'sim-read'); box.appendChild(rd);
    var h = 6.62607015e-34, c = 2.99792458e8, kB = 1.380649e-23;
    function B(lam, T) { var l = lam * 1e-9; return 2 * h * c * c / Math.pow(l, 5) / (Math.exp(h * c / (l * kB * T)) - 1); }
    function visColor(nm) {
      var r = 0, g = 0, b = 0;
      if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else { r = 1; }
      return 'rgb(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ')';
    }
    function draw() {
      var T = +sT.value, R = +sR.value, w = cvs.w, hh = cvs.h, Lm = 14, Rm = 12, Tm = 14, Bm = 34, pw = w - Lm - Rm, ph = hh - Tm - Bm;
      var lmin = 100, lmax = 2500, peak = 2.897771955e-3 / T * 1e9, Bp = B(peak, T);
      ctx.clearRect(0, 0, w, hh); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hh);
      for (var nm = 380; nm <= 750; nm += 5) { ctx.globalAlpha = 0.28; ctx.fillStyle = visColor(nm); ctx.fillRect(Lm + (nm - lmin) / (lmax - lmin) * pw, Tm, 5 / (lmax - lmin) * pw + 1, ph); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(Lm, Tm + ph); ctx.lineTo(w - Rm, Tm + ph); ctx.stroke();
      [500, 1000, 1500, 2000, 2500].forEach(function (v) { axisText(ctx, v, Lm + (v - lmin) / (lmax - lmin) * pw, hh - 16, 'center'); });
      axisText(ctx, 'To‘lqin uzunligi λ (nm) — rangli yo‘l ko‘rinadigan nur', Lm + pw / 2, hh - 2, 'center');
      ctx.strokeStyle = C.rose; ctx.lineWidth = 2; ctx.beginPath();
      for (var l = lmin; l <= lmax; l += 8) { var X = Lm + (l - lmin) / (lmax - lmin) * pw, Y = Tm + ph - B(l, T) / Bp * ph * 0.92; if (l > lmin) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
      ctx.stroke(); ctx.lineWidth = 1;
      var xp = Lm + (peak - lmin) / (lmax - lmin) * pw; ctx.strokeStyle = C.ink; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xp, Tm); ctx.lineTo(xp, Tm + ph); ctx.stroke(); ctx.setLineDash([]);
      var Lrel = R * R * Math.pow(T / 5772, 4);
      rd.innerHTML = 'Vin qonuni: λ<sub>max</sub> = 2,898·10⁻³ / T = <b>' + peak.toFixed(0) + ' nm</b> · Stefan–Bolsman: L/L☉ = R²·(T/5772)⁴ = <b>' + (Lrel >= 100 ? Lrel.toExponential(2) : Lrel.toFixed(3)) + '</b>';
    }
    cvs.onresize = draw; sT.addEventListener('input', draw); sR.addEventListener('input', draw); draw();
  }

  /* ---------- 6. Monte-Karlo: π va xato ~ 1/√N ---------- */
  function montecarlo(box) {
    var cvs = makeCanvas(box, 0.6), ctx = cvs.ctx;
    var ctl = el('div', 'sim-ctl'); box.appendChild(ctl);
    var rd = el('div', 'sim-read'); box.appendChild(rd);
    var sq = 0, inn = 0, hist = [];
    var half = function () { return Math.min(cvs.w * 0.45, cvs.h - 8); };
    function sqSize() { return Math.min(cvs.h - 8, cvs.w * 0.5); }
    function clear() { sq = 0; inn = 0; hist = []; frame(true); }
    function add(n) {
      var S = sqSize(), x0 = 4, y0 = 4;
      for (var i = 0; i < n; i++) {
        var x = Math.random(), y = Math.random(), hit = x * x + y * y <= 1; sq++; if (hit) inn++;
        if (i < 600) { ctx.fillStyle = hit ? C.blue : C.rose; ctx.fillRect(x0 + x * S, y0 + (1 - y) * S, 2, 2); }
        if (sq % Math.max(1, Math.floor(sq / 60) || 1) === 0 || sq < 60) hist.push([sq, Math.abs(4 * inn / sq - Math.PI)]);
      }
      frame(false);
    }
    function frame(full) {
      var S = sqSize(), w = cvs.w, hh = cvs.h;
      if (full) {
        ctx.clearRect(0, 0, w, hh); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hh);
        ctx.strokeStyle = C.ink; ctx.strokeRect(4, 4, S, S); ctx.strokeStyle = C.mute; ctx.beginPath(); ctx.arc(4, 4 + S, S, -Math.PI / 2, 0); ctx.stroke();
      }
      // o‘ng tomonda xato grafigi (log–log) — qayta chiziladi
      var gx = S + 40, gw = w - gx - 10, gh = hh - 40, gy = 12;
      ctx.fillStyle = '#fff'; ctx.fillRect(S + 10, 0, w - S - 10, hh);
      if (gw > 60) {
        ctx.strokeStyle = C.grid; ctx.strokeRect(gx, gy, gw, gh); axisText(ctx, 'log N', gx + gw / 2, hh - 6, 'center'); axisText(ctx, '|π̂ − π| (log)', gx - 4, gy + 10, 'right');
        var lx = function (n) { return gx + Math.log10(n) / 6 * gw; }, ly = function (e) { return gy + gh * (1 - (Math.log10(Math.max(e, 1e-6)) + 6) / 6); };
        ctx.strokeStyle = C.mute; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(lx(1), ly(1.6)); ctx.lineTo(lx(1e6), ly(1.6e-3)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.blue; ctx.beginPath(); hist.forEach(function (p, i) { var X = lx(p[0]), Y = ly(p[1]); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
      }
      var est = sq ? 4 * inn / sq : 0;
      rd.innerHTML = 'N = <b>' + sq.toLocaleString('en-US').replace(/,/g, ' ') + '</b> · π ≈ <b>' + (sq ? est.toFixed(5) : '—') + '</b> · xato: <b>' + (sq ? Math.abs(est - Math.PI).toExponential(2) : '—') + '</b> · nazariy ≈ 1,6/√N = <b>' + (sq ? (1.6 / Math.sqrt(sq)).toExponential(2) : '—') + '</b>';
    }
    button(ctl, '+ 100 nuqta', function () { add(100); });
    button(ctl, '+ 10 000 nuqta', function () { add(10000); });
    button(ctl, '+ 1 000 000 nuqta', function () { add(1000000); });
    button(ctl, 'Tozalash', clear);
    cvs.onresize = function () { sq = 0; inn = 0; hist = []; frame(true); };
    frame(true);
  }

  var REG = { orbit: orbit, kepler: kepler, transit: transit, nbody: nbody, planck: planck, montecarlo: montecarlo };
  function boot() {
    [].forEach.call(document.querySelectorAll('[data-sim]'), function (box) {
      var fn = REG[box.getAttribute('data-sim')]; if (fn && !box.dataset.ready) { box.dataset.ready = '1'; fn(box); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
