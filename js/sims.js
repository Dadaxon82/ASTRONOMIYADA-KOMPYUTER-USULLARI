/* Astronomiyada kompyuter usullari — interaktiv modellar (1-qism): karkas va M1–M8 modellari.
   Har bir model .sim-box[data-sim="kalit"] ichida quriladi; parametrlar data-k atributli boshqaruvlarda
   (ovozli namoyish ularni o'zi o'zgartiradi). Barcha hisoblar brauzerda bajariladi. */
(() => {
  'use strict';
  const AL = window.AKU_ALIF || { A: s => s };
  const A = s => AL.A(s);
  const SIMS = window.AKU_SIMS = window.AKU_SIMS || {};
  const TAU = Math.PI * 2, D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const C = { grid: '#1b2740', axis: '#3b4a63', text: '#94a3b8', white: '#e2e8f0', cyan: '#22d3ee', blue: '#60a5fa', green: '#34d399', amber: '#fbbf24', pink: '#fb7185', violet: '#a78bfa', dim: '#475569', orange: '#fb923c' };
  const SUP = { '-': '⁻', '−': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
  const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('-', '−').replace('.', ',') : '—');
  function sci(v, d = 2) {
    if (!Number.isFinite(v)) return '—'; if (v === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(v)));
    if (e >= -2 && e <= 4) return fmt(v, Math.max(0, d - Math.max(e, 0)));
    return `${fmt(v / 10 ** e, d)}·10${sup(e)}`;
  }
  const fmtTick = v => { const s = Math.abs(v) < 1e-12 ? '0' : (+v.toPrecision(6)).toString(); return s.replace('-', '−').replace('.', ','); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  function niceStep(range, n = 5) { const raw = range / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }

  /* ---------- Grafik ramkasi (o'qlar, to'r, belgilar) ---------- */
  function frame(ctx, W, H, o) {
    const P = Object.assign({ l: 56, r: 14, t: 14, b: 38 }, o.pad || {});
    const tx = o.logx ? Math.log10 : v => v, ty = o.logy ? Math.log10 : v => v;
    const X0 = tx(o.x0), X1 = tx(o.x1), Y0 = ty(o.y0), Y1 = ty(o.y1);
    const iw = W - P.l - P.r, ih = H - P.t - P.b;
    const ux = v => (tx(v) - X0) / (X1 - X0), uy = v => (ty(v) - Y0) / (Y1 - Y0);
    const px = v => P.l + (o.invX ? 1 - ux(v) : ux(v)) * iw;
    const py = v => P.t + (o.invY ? uy(v) : 1 - uy(v)) * ih;
    const ticks = (a0, a1, log, nt) => {
      const lo = Math.min(a0, a1), hi = Math.max(a0, a1), out = [];
      if (log) { const nd = Math.floor(hi + 1e-9) - Math.ceil(lo - 1e-9), st = Math.max(1, Math.ceil(nd / (nt || 8))); for (let k = Math.ceil(lo - 1e-9); k <= Math.floor(hi + 1e-9); k += st) out.push(k); return out; }
      const st = niceStep(hi - lo, Math.min(nt || 5, 7)); for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-6; v += st) out.push(+v.toFixed(10)); return out;
    };
    ctx.save(); ctx.font = '11px "JetBrains Mono", monospace'; ctx.lineWidth = 1;
    ctx.strokeStyle = C.grid; ctx.fillStyle = C.text;
    if (!o.noGrid) {
      ticks(X0, X1, o.logx, o.ntx || Math.max(2, Math.floor(iw / 60))).forEach(v => { const x = px(o.logx ? 10 ** v : v); ctx.beginPath(); ctx.moveTo(x, P.t); ctx.lineTo(x, P.t + ih); ctx.stroke(); ctx.textAlign = 'center'; ctx.fillText(o.logx ? '10' + sup(v) : (o.fx ? o.fx(v) : fmtTick(v)), x, P.t + ih + 15); });
      ticks(Y0, Y1, o.logy, o.nty || Math.max(2, Math.floor(ih / 22))).forEach(v => { const y = py(o.logy ? 10 ** v : v); ctx.beginPath(); ctx.moveTo(P.l, y); ctx.lineTo(P.l + iw, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(o.logy ? '10' + sup(v) : (o.fy ? o.fy(v) : fmtTick(v)), P.l - 6, y + 4); });
    }
    ctx.strokeStyle = C.axis; ctx.strokeRect(P.l + 0.5, P.t + 0.5, iw, ih);
    ctx.fillStyle = C.white;
    if (o.xl) { ctx.textAlign = 'center'; ctx.fillText(A(o.xl), P.l + iw / 2, H - 6); }
    if (o.yl) { ctx.save(); ctx.translate(13, P.t + ih / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(A(o.yl), 0, 0); ctx.restore(); }
    ctx.restore();
    return { px, py, P, iw, ih, clip() { ctx.save(); ctx.beginPath(); ctx.rect(P.l, P.t, iw, ih); ctx.clip(); }, unclip() { ctx.restore(); } };
  }
  function path(ctx, pts, color, w = 2, dash) {
    if (!pts.length) return; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); let pen = false;
    pts.forEach(([x, y]) => { if (!Number.isFinite(x) || !Number.isFinite(y)) { pen = false; return; } if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; } });
    ctx.stroke(); ctx.restore();
  }
  function dot(ctx, x, y, r, color, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
  function label(ctx, txt, x, y, color = C.white, align = 'left', size = 11) { ctx.save(); ctx.font = `${size}px "JetBrains Mono", monospace`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(A(txt), x, y); ctx.restore(); }
  function legend(ctx, items, x, y) { ctx.save(); ctx.font = '11px "JetBrains Mono", monospace'; items.forEach(([t, c, dash], k) => { ctx.strokeStyle = c; ctx.lineWidth = 2.5; if (dash) ctx.setLineDash(dash); else ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x, y + k * 16 - 4); ctx.lineTo(x + 18, y + k * 16 - 4); ctx.stroke(); ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.fillText(A(t), x + 24, y + k * 16); }); ctx.restore(); }
  function bbColor(T) { // qora jism rangi (taxminiy, Tanner Helland algoritmi)
    const t = T / 100; let r, g, b;
    if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
    else { r = 329.7 * (t - 60) ** -0.1332; g = 288.12 * (t - 60) ** -0.0755; b = 255; }
    return `rgb(${clamp(r, 0, 255) | 0},${clamp(g, 0, 255) | 0},${clamp(b, 0, 255) | 0})`;
  }
  /* ---------- 3D sahna: perspektiv kamera + chuqurlik bo'yicha saralash (painter algoritmi) ----------
     Dunyo koordinatalari: x — o'ngga, y — yuqoriga, z — kuzatuvchiga. cam = { yaw, pitch, zoom }. */
  const hexA = (c, a) => { if (c[0] !== '#') return c; const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`; };
  const shade = (c, k) => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return c; const [r, g, b] = m.map(Number), a = m.length > 3 ? m[3] : 1; const f = v => clamp(Math.round(v * k), 0, 255); return `rgba(${f(r)},${f(g)},${f(b)},${a})`; };
  const toRgb = c => (c[0] === '#' ? hexA(c, 1) : c);
  function scene(ctx, W, H, cam, o = {}) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const D = o.dist || 6, f = Math.min(W, H * 1.5) * 0.235 * (cam.zoom || 1) * (o.scale || 1);
    const ox = W * (0.5 + (o.cx || 0)), oy = H * (0.5 + (o.cy ?? -0.04));
    const P = (x, y, z) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = D / Math.max(D - z2, 0.05); return [ox + x1 * f * k, oy - y2 * f * k, z2, k]; };
    const Q = [], O = [];
    const eye = [D * cp * sy, D * sp, D * cp * cy];
    const S = {
      P, f, eye, W, H, ctx,
      add(z, fn) { Q.push([z, fn]); },
      over(fn) { O.push(fn); },
      line(pts, col, w = 1.5, dash, seg) {
        const q = pts.map(v => P(v[0], v[1], v[2]));
        if (seg) { for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if (!Number.isFinite(a[0] + b[0])) continue; Q.push([(a[2] + b[2]) / 2, () => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); } return; }
        let z = 0, n = 0; q.forEach(v => { if (Number.isFinite(v[2])) { z += v[2]; n++; } });
        Q.push([n ? z / n : 0, () => path(ctx, q, col, w, dash)]);
      },
      poly(pts, fill, stroke, lw = 1, zb = 0) {
        const q = pts.map(v => P(v[0], v[1], v[2])); const z = q.reduce((s, v) => s + v[2], 0) / q.length + zb;
        Q.push([z, () => { ctx.beginPath(); q.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.setLineDash([]); ctx.stroke(); } }]);
      },
      dot(x, y, z, r, col, stroke) { const q = P(x, y, z); Q.push([q[2], () => dot(ctx, q[0], q[1], r, col, stroke)]); },
      ball(x, y, z, r, col, o2 = {}) { // r — dunyo birligida (o2.px bo'lsa pikselda)
        const q = P(x, y, z), R = Math.max(o2.px ? r * q[3] / 1.2 : r * f * q[3], 0.8), c = toRgb(col);
        Q.push([q[2] + (o2.zb || 0), () => {
          if (o2.glow) { const g = ctx.createRadialGradient(q[0], q[1], R * 0.6, q[0], q[1], R * o2.glow); g.addColorStop(0, shade(c, 1).replace(/[\d.]+\)$/, '0.55)')); g.addColorStop(1, shade(c, 1).replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], R * o2.glow, 0, TAU); ctx.fill(); }
          const g = ctx.createRadialGradient(q[0] - R * 0.35, q[1] - R * 0.4, R * 0.08, q[0], q[1], R);
          if (o2.flat) { g.addColorStop(0, shade(c, 1.25)); g.addColorStop(1, shade(c, 0.95)); } else { g.addColorStop(0, shade(c, 1.6)); g.addColorStop(0.45, c); g.addColorStop(1, shade(c, 0.32)); }
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], R, 0, TAU); ctx.fill();
          if (o2.stroke) { ctx.strokeStyle = o2.stroke; ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.stroke(); }
        }]);
        return q;
      },
      text(x, y, z, t, col = C.white, align = 'left', size = 11, top) { const q = P(x, y, z); (top ? O : Q).push(top ? () => label(ctx, t, q[0], q[1], col, align, size) : [q[2] + 0.01, () => label(ctx, t, q[0], q[1], col, align, size)]); },
      cube(a, b, col, stroke) {
        const [x0, y0, z0] = a, [x1, y1, z1] = b, c = toRgb(col);
        [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 1.15], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0.85], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], 0.85],
          [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.65], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], 0.65]].forEach(f => S.poly(f.slice(0, 4), shade(c, f[4]), stroke || null, 0.6));
      },
      arrow(a, b, col, w = 2) {
        const p0 = P(...a), p1 = P(...b);
        Q.push([(p0[2] + p1[2]) / 2 + 0.02, () => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, hl = Math.min(10, l * 0.4); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0] - ux * hl * 0.6, p1[1] - uy * hl * 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p1[0] - ux * hl - uy * hl * 0.5, p1[1] - uy * hl + ux * hl * 0.5); ctx.lineTo(p1[0] - ux * hl + uy * hl * 0.5, p1[1] - uy * hl - ux * hl * 0.5); ctx.closePath(); ctx.fill(); }]);
      },
      // Sirt: fn(u, v) -> [x, y, z], u,v ∈ [0,1]; col(u, v, p) -> rang; yorug'lik bo'yicha soyalanadi
      surface(nu, nv, fn, col, o3 = {}) {
        const G = []; for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv)); G.push(row); }
        const L = o3.light || [0.35, 0.85, 0.4];
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i];
          if (![a, b, c, d].every(v => Number.isFinite(v[0] + v[1] + v[2]))) continue;
          const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = b[0] - d[0], vy = b[1] - d[1], vz = b[2] - d[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const lam = 0.45 + 0.75 * Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
          const base = toRgb(col((i + 0.5) / nu, (j + 0.5) / nv, a));
          S.poly([a, b, c, d], shade(base, lam), o3.wire ? hexA(o3.wire, 0.35) : shade(base, lam * 1.05), 0.6, o3.zb || 0);
        }
        return G;
      },
      flush() {
        Q.sort((a, b) => a[0] - b[0]);
        ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        for (const [, fn] of Q) { ctx.save(); fn(); ctx.restore(); }
        for (const fn of O) { ctx.save(); fn(); ctx.restore(); }
        ctx.restore(); Q.length = 0; O.length = 0;
      }
    };
    return S;
  }
  // 3D grafik qutisi: o = { x: [a, b, nom, log], y: [...], z: [...], box: [bx, by, bz], fx, fy, fz }
  function plot3(S, o) {
    const [bx, by, bz] = o.box || [1.25, 0.8, 0.85];
    const ax = k => { const a = o[k]; const lg = !!a[3]; const t = lg ? Math.log10 : v => v; return { a: t(a[0]), b: t(a[1]), t, lg, name: a[2] }; };
    const X = ax('x'), Y = ax('y'), Z = ax('z');
    const u = (A1, v) => (A1.t(v) - A1.a) / (A1.b - A1.a);
    const M = (x, y, z) => [(-1 + 2 * u(X, x)) * bx, (-1 + 2 * clamp(u(Y, y), -0.02, 1.02)) * by, (-1 + 2 * u(Z, z)) * bz];
    const tk = A1 => { if (A1.lg) { const out = []; const st = Math.max(1, Math.ceil((Math.floor(A1.b) - Math.ceil(A1.a)) / 5)); for (let k = Math.ceil(A1.a - 1e-9); k <= Math.floor(A1.b + 1e-9); k += st) out.push(k); return out; } const lo = Math.min(A1.a, A1.b), hi = Math.max(A1.a, A1.b), s = niceStep(hi - lo, 4), out = []; for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + s * 1e-6; v += s) out.push(+v.toFixed(10)); return out; };
    const wx = S.eye[0] > 0 ? -bx : bx, wz = S.eye[2] > 0 ? -bz : bz, fy = -by;
    const g = C.grid, e = '#334155';
    const uw = (A1, v) => -1 + 2 * (v - A1.a) / (A1.b - A1.a);
    const lbl = (A1, v, fmtf) => (A1.lg ? '10' + sup(v) : (fmtf ? fmtf(v) : fmtTick(v)));
    if (!o.noWalls) {
      S.poly([[-bx, fy, -bz], [bx, fy, -bz], [bx, fy, bz], [-bx, fy, bz]], 'rgba(15,23,42,0.55)', null, 1, -50);
      S.poly([[wx, -by, -bz], [wx, by, -bz], [wx, by, bz], [wx, -by, bz]], 'rgba(15,23,42,0.35)', null, 1, -50);
      S.poly([[-bx, -by, wz], [bx, -by, wz], [bx, by, wz], [-bx, by, wz]], 'rgba(15,23,42,0.35)', null, 1, -50);
    }
    tk(X).forEach(v => { const w = uw(X, v) * bx; S.line([[w, fy, -bz], [w, fy, bz]], g, 1, null, false); S.line([[w, -by, wz], [w, by, wz]], g, 1); });
    tk(Z).forEach(v => { const w = uw(Z, v) * bz; S.line([[-bx, fy, w], [bx, fy, w]], g, 1); S.line([[wx, -by, w], [wx, by, w]], g, 1); });
    tk(Y).forEach(v => { const w = uw(Y, v) * by; S.line([[wx, w, -bz], [wx, w, bz]], g, 1); S.line([[-bx, w, wz], [bx, w, wz]], g, 1); });
    [[[-bx, fy, -wz], [bx, fy, -wz]], [[-wx, fy, -bz], [-wx, fy, bz]], [[wx, -by, -wz], [wx, by, -wz]]].forEach(l => S.line(l, e, 1.2));
    S.over(() => {
      const ctx2 = S.ctx;
      const put = (p3, t, col, al) => { const q = S.P(...p3); label(ctx2, t, q[0], q[1], col, al, 10); };
      tk(X).forEach(v => put([uw(X, v) * bx, fy - 0.06, -wz * 1.12], lbl(X, v, o.fx), C.text, 'center'));
      tk(Z).forEach(v => put([-wx * 1.1, fy - 0.06, uw(Z, v) * bz], lbl(Z, v, o.fz), C.text, 'center'));
      tk(Y).forEach(v => put([wx, uw(Y, v) * by + 0.01, -wz * 1.08], lbl(Y, v, o.fy), C.text, 'center'));
      if (X.name) put([0, fy - 0.2, -wz * 1.3], X.name, C.white, 'center');
      if (Z.name) put([-wx * 1.32, fy - 0.2, 0], Z.name, C.white, 'center');
      if (Y.name) put([wx, by + 0.14, -wz], Y.name, C.white, 'center');
    });
    return M;
  }
  // Ekranga tekis (2D) kichik oyna: 3D sahna ustida yordamchi grafik
  function inset(ctx, x, y, w, h) { ctx.save(); ctx.fillStyle = 'rgba(3,7,18,0.82)'; ctx.strokeStyle = '#1e293b'; ctx.fillRect(x, y, w, h); ctx.strokeRect(x + 0.5, y + 0.5, w, h); ctx.restore(); }
  const U = { fmt, sci, sup, frame, path, dot, label, legend, rng, gauss, clamp, bbColor, C, TAU, D2R, R2D, A, niceStep, scene, plot3, inset, hexA, shade, fmtTick };
  window.AKU_SIM_UTIL = U;

  /* ---------- Modelni sahifaga o'rnatish ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function mount(box) {
    const key = box.dataset.sim, M = SIMS[key];
    if (!M || box.dataset.ready) return; box.dataset.ready = '1';
    const p = {}; M.controls.forEach(c => { p[c.k] = c.val; });
    const st = {};
    const ctl = M.controls.map(c => {
      if (c.type === 'select') return `<label class="control"><span>${esc(A(c.label))}</span><select data-k="${c.k}">${c.options.map((o, i) => `<option value="${i}"${i === c.val ? ' selected' : ''}>${esc(A(o))}</option>`).join('')}</select></label>`;
      if (c.type === 'check') return `<label class="control" style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" data-k="${c.k}"${c.val ? ' checked' : ''}><span>${esc(A(c.label))}</span></label>`;
      return `<label class="control"><span>${esc(A(c.label))}: <output data-o="${c.k}"></output></span><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}"></label>`;
    }).join('');
    const btns = (M.buttons || []).map(b => `<button type="button" class="${b.primary ? 'primary' : 'secondary'}" data-act="${b.act}">${esc(A(b.label))}</button>`).join('');
    box.innerHTML = `<div class="sim-layout"><div class="card controls"><h3 style="margin:0;font-size:1rem">${esc(A(M.title))}</h3>${ctl}<div class="btns">${btns}<button type="button" class="secondary" data-act="reset">${esc(A('Boshlang‘ich qiymatlar'))}</button></div><div class="readout" aria-live="polite"></div>${M.note ? `<p class="sim-note">${esc(A(M.note))}</p>` : ''}</div>`
      + `<div class="card canvas-card"><div class="toolbar"><span>${esc(A(M.title))}</span><span class="stat">${esc(A(M.sub || 'model'))}</span></div><canvas role="img" tabindex="0" aria-label="${esc(A(M.title + ' — 3D model'))}"></canvas><div class="sim-hint">${esc(A('3D: sichqoncha yoki barmoq bilan aylantiring · g‘ildirak yoki +/− — yaqinlashtirish · 2 marta bosish — dastlabki ko‘rinish'))}</div><div class="sim-extra"></div></div></div>`;
    const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), ro = box.querySelector('.readout'), extra = box.querySelector('.sim-extra');
    if (M.aspect) cv.style.aspectRatio = String(1 / M.aspect);
    const outs = {}; box.querySelectorAll('output[data-o]').forEach(o => { outs[o.dataset.o] = o; });
    const showOut = () => M.controls.forEach(c => { if (outs[c.k]) outs[c.k].textContent = c.f ? c.f(+p[c.k], p) : fmt(+p[c.k], (String(c.step).split('.')[1] || '').length); });
    let W = 0, H = 0;
    const size = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth || 600; H = cv.clientHeight || Math.round(W * (M.aspect || 0.62)); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    // 3D kamera: sudrash — aylantirish, g'ildirak/+/− — masshtab, 2 marta bosish — tiklash; harakatsiz bo'lsa sekin tebranadi
    const cam0 = { yaw: (M.cam || [-0.55, 0.42])[0], pitch: (M.cam || [-0.55, 0.42])[1], zoom: (M.cam || [])[2] || 1 };
    const cam = Object.assign({ auto: !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), t: 0 }, cam0);
    const camReset = () => { Object.assign(cam, cam0, { auto: !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), t: 0 }); };
    let roHtml = '';
    const render = (camOnly) => {
      size(); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#030712'; ctx.fillRect(0, 0, W, H);
      const c = cam.auto ? Object.assign({}, cam, { yaw: cam.yaw + 0.38 * Math.sin(cam.t * 0.32) }) : cam;
      try { M.draw(ctx, W, H, st, p, c); } catch (e) { console.error(key, e); }
      if (M.readout) { const h = M.readout(st, p).map(([a, b]) => `<span>${esc(A(a))}</span><b>${esc(b)}</b>`).join(''); if (h !== roHtml) { ro.innerHTML = h; roHtml = h; } }
      if (M.extra && (!camOnly || M.animate)) M.extra(st, p, extra);
    };
    const recompute = (changed) => { if (M.compute) M.compute(st, p, changed); showOut(); render(); };
    const sim = { p, st, render, recompute, box };
    box.__sim = sim;
    box.addEventListener('input', e => { const k = e.target.dataset?.k; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; recompute(k); });
    box.addEventListener('change', e => { const k = e.target.dataset?.k; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; recompute(k); });
    box.addEventListener('click', e => {
      const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
      if (act === 'reset') { M.controls.forEach(c => { p[c.k] = c.val; const el = box.querySelector(`[data-k="${c.k}"]`); if (!el) return; if (c.type === 'check') el.checked = !!c.val; else if (c.type === 'select') el.selectedIndex = c.val; else el.value = c.val; }); if (M.init) M.init(st, p); camReset(); recompute('reset'); kick(); return; }
      if (M.action) { M.action(st, p, act, sim); recompute(act); }
    });
    if (M.init) M.init(st, p);
    if (M.compute) M.compute(st, p, 'init');
    showOut();
    let visible = false, raf = 0, last = 0;
    const loop = ts => { raf = 0; if (!visible || document.hidden) return; const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts; if (M.animate && M.step) M.step(st, p, dt); if (cam.auto) cam.t += dt; render(true); if (M.animate || cam.auto) raf = requestAnimationFrame(loop); };
    const kick = () => { if ((M.animate || cam.auto) && visible && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const camDraw = () => { if (!raf) render(true); };
    let drag = null;
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; if (cam.auto) { cam.yaw += 0.38 * Math.sin(cam.t * 0.32); cam.auto = false; } try { cv.setPointerCapture(e.pointerId); } catch (_) { /* */ } });
    cv.addEventListener('pointermove', e => { if (!drag) return; cam.yaw += (e.clientX - drag[0]) * 0.01; cam.pitch = clamp(cam.pitch + (e.clientY - drag[1]) * 0.01, -1.45, 1.45); drag = [e.clientX, e.clientY]; camDraw(); });
    const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { if (document.activeElement !== cv) return; e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * 0.0012), 0.45, 4); camDraw(); }, { passive: false });
    cv.addEventListener('dblclick', () => { camReset(); kick(); camDraw(); });
    cv.addEventListener('keydown', e => {
      const k = e.key, d = 0.08; let hit = true; if (cam.auto && k !== 'Tab') cam.auto = false;
      if (k === 'ArrowLeft') cam.yaw -= d; else if (k === 'ArrowRight') cam.yaw += d; else if (k === 'ArrowUp') cam.pitch = clamp(cam.pitch - d, -1.45, 1.45); else if (k === 'ArrowDown') cam.pitch = clamp(cam.pitch + d, -1.45, 1.45);
      else if (k === '+' || k === '=') cam.zoom = clamp(cam.zoom * 1.12, 0.45, 4); else if (k === '-') cam.zoom = clamp(cam.zoom / 1.12, 0.45, 4); else if (k === '0') { camReset(); kick(); } else hit = false;
      if (hit) { e.preventDefault(); camDraw(); }
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) { render(); kick(); } }), { rootMargin: '80px' }).observe(box);
    else { visible = true; kick(); }
    document.addEventListener('visibilitychange', kick);
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (!M.animate || !visible) render(); }).observe(cv);
    window.addEventListener('resize', () => render());
    render();
  }
  window.AKU_MOUNT = mount;
  const boot = () => document.querySelectorAll('.sim-box[data-sim]').forEach(mount);
  window.AKU_BOOT = boot;
  if (document.readyState === 'complete') setTimeout(boot, 0);
  else { document.addEventListener('DOMContentLoaded', boot); window.addEventListener('load', boot); }

  /* ======================= M1. Sonli hosila xatoligi ======================= */
  SIMS.numderiv = {
    title: 'Sonli hosila: kesish va yaxlitlash xatosi', sub: '3D: log₁₀ h × funksiya × log₁₀|xato|', cam: [-0.5, 0.3],
    controls: [
      { k: 'fn', type: 'select', label: 'Funksiya va nuqta', options: ['f(x) = sin x, x₀ = 1', 'f(x) = eˣ, x₀ = 1', 'f(x) = √x, x₀ = 2'], val: 0 },
      { k: 'prec', type: 'select', label: 'Son formati (IEEE 754)', options: ['float64 — ikkilangan aniqlik', 'float32 — oddiy aniqlik'], val: 0 },
      { k: 'lh', label: 'Qadam log₁₀ h', min: -16, max: 0, step: 0.1, val: -5, f: v => fmt(v, 1) }
    ],
    note: 'Oldinga ayirma xatosi ~ h, markaziy ayirmaniki ~ h²; juda kichik h da yaxlitlash xatosi ε/h ustun keladi. 3D sahnada uchala funksiyaning xato egri chiziqlari yonma-yon turadi.',
    compute(st, p) {
      const FS = [[Math.sin, Math.cos, 1], [Math.exp, Math.exp, 1], [Math.sqrt, x => 0.5 / Math.sqrt(x), 2]];
      const R = +p.prec === 1 ? Math.fround : (v => v);
      const mk = F => {
        const exact = F[1](F[2]);
        const err = (lh, central) => {
          const h = R(10 ** lh), x = R(F[2]);
          const d = central ? R(R(R(F[0](R(x + h))) - R(F[0](R(x - h)))) / R(2 * h)) : R(R(R(F[0](R(x + h))) - R(F[0](x))) / h);
          return Math.abs(d - exact);
        };
        const curve = []; for (let i = 0; i <= 320; i++) { const lh = -16 + i * 0.05; curve.push([lh, err(lh, false), err(lh, true)]); }
        return { curve, cur: [err(p.lh, false), err(p.lh, true)] };
      };
      st.all = FS.map(mk); st.curve = st.all[p.fn].curve; st.cur = st.all[p.fn].cur;
      st.eps = +p.prec === 1 ? 1.1920929e-7 : 2.220446049250313e-16;
    },
    readout: (st, p) => [['h', sci(10 ** p.lh)], ['Mashina epsiloni ε', sci(st.eps)], ['Xato (oldinga ayirma)', sci(st.cur[0])], ['Xato (markaziy ayirma)', sci(st.cur[1])], ['h_opt oldinga ≈ √ε', sci(Math.sqrt(st.eps))], ['h_opt markaziy ≈ ∛ε', sci(Math.cbrt(st.eps))]],
    draw(ctx, W, H, st, p, cam) {
      const S = scene(ctx, W, H, cam, { cy: 0.02 });
      const M = plot3(S, { x: [-16, 0, 'log₁₀ h'], y: [-17, 1, 'log₁₀ |xato|'], z: [-0.5, 2.5, 'funksiya'], fz: v => (Number.isInteger(v) && v >= 0 && v <= 2 ? ['sin x', 'eˣ', '√x'][v] : '') });
      const lg = v => (v > 0 ? Math.max(Math.log10(v), -17) : -17);
      st.all.forEach((A1, fi) => {
        const on = fi === +p.fn, z = fi;
        [[1, C.cyan], [2, C.amber]].forEach(([k, col]) => {
          const pts = A1.curve.map(c => M(c[0], lg(c[k]), z));
          if (on) S.poly([...pts.filter((_, i) => i % 4 === 0), M(0, -17, z), M(-16, -17, z)], hexA(col, 0.08), null);
          S.line(pts, on ? col : hexA(col, 0.35), on ? 2.4 : 1.2);
        });
      });
      const z = +p.fn, he = Math.log10(Math.sqrt(st.eps)), hc = Math.log10(Math.cbrt(st.eps));
      S.line([M(he, -17, z), M(he, 1, z)], hexA(C.cyan, 0.45), 1, [4, 4]); S.line([M(hc, -17, z), M(hc, 1, z)], hexA(C.amber, 0.45), 1, [4, 4]);
      S.poly([M(p.lh, -17, -0.5), M(p.lh, 1, -0.5), M(p.lh, 1, 2.5), M(p.lh, -17, 2.5)], hexA(C.violet, 0.1), hexA(C.violet, 0.7), 1);
      S.ball(...M(p.lh, lg(st.cur[0]), z), 0.035, C.cyan); S.ball(...M(p.lh, lg(st.cur[1]), z), 0.035, C.amber);
      S.flush();
      legend(ctx, [['oldinga ayirma  ~h', C.cyan], ['markaziy ayirma ~h²', C.amber], ['tanlangan h (tekislik)', C.violet]], 12, 18);
    }
  };

  /* ======================= M2. Pleyadalar: maskalash va statistika ======================= */
  SIMS.pleiades = {
    title: 'Pleyadalar (M45): Gaia DR3 ma’lumotlarini filtrlash', sub: 'Gaia DR3 · 1,5° radius · G < 15',
    controls: [
      { k: 'view', type: 'select', label: 'Ko‘rinish', options: ['Xususiy harakat tekisligi (μα*, μδ)', 'Rang–kattalik diagrammasi (BP−RP, G)', 'Parallaks gistogrammasi'], val: 0 },
      { k: 'r', label: 'Xususiy harakat radiusi, mas/yil', min: 1, max: 20, step: 0.5, val: 6 },
      { k: 'p0', label: 'Parallaks min, mas', min: 3, max: 7.3, step: 0.05, val: 6.4 },
      { k: 'p1', label: 'Parallaks max, mas', min: 7.4, max: 12, step: 0.05, val: 8.4 },
      { k: 'ru', label: 'RUWE max', min: 1, max: 3, step: 0.05, val: 1.4 }
    ],
    note: 'Markaz: μα* = +20,0, μδ = −45,5 mas/yil. Maska = (|Δμ| < r) & (ϖ₀ < ϖ < ϖ₁) & (RUWE < max) — xuddi NumPy dagi mantiqiy indekslash.',
    compute(st, p) {
      const D = (window.ASTRO_DATA && window.ASTRO_DATA.pleiades) || [];
      st.D = D; st.sel = new Uint8Array(D.length); let n = 0, s = 0, s2 = 0, pa = 0, pd = 0;
      D.forEach((r, i) => { const ok = Math.hypot(r[0] - 20, r[1] + 45.5) < p.r && r[2] > p.p0 && r[2] < p.p1 && r[5] < p.ru; if (ok) { st.sel[i] = 1; n++; s += r[2]; s2 += r[2] * r[2]; pa += r[0]; pd += r[1]; } });
      st.n = n; st.mean = n ? s / n : NaN; st.sd = n > 1 ? Math.sqrt((s2 - n * st.mean * st.mean) / (n - 1)) : NaN; st.pa = pa / n; st.pd = pd / n;
    },
    readout(st) {
      const d = 1000 / st.mean;
      return [['Jami yulduzlar', String(st.D.length)], ['Tanlangan (a’zolar)', String(st.n)], ['ϖ̄ ± σ, mas', `${fmt(st.mean, 3)} ± ${fmt(st.sd, 3)}`], ['O‘rtacha xatosi σ/√N', fmt(st.sd / Math.sqrt(st.n), 4)], ['Masofa d = 1000/ϖ̄, pk', fmt(d, 1)], ['Masofa moduli μ', fmt(5 * Math.log10(d) - 5, 2)], ['μα*, μδ (o‘rtacha)', `${fmt(st.pa, 2)}; ${fmt(st.pd, 2)}`]];
    },
    draw(ctx, W, H, st, p, cam) {
      const D = st.D; if (!D.length) { label(ctx, 'Ma’lumot yuklanmadi (data/pleiades.js)', 20, 30, C.pink); return; }
      const S = scene(ctx, W, H, cam), v = +p.view;
      if (v === 0) {
        const M = plot3(S, { x: [-15, 50, 'μα* (mas/yil)'], y: [0, 14, 'ϖ (mas)'], z: [15, -75, 'μδ (mas/yil)'] });
        D.forEach((r, i) => { if (r[0] < -15 || r[0] > 50 || r[1] < -75 || r[1] > 15) return; S.dot(...M(r[0], r[2], r[1]), st.sel[i] ? 2.3 : 1.3, st.sel[i] ? C.cyan : '#47556999'); });
        const ring = y => { const pts = []; for (let k = 0; k <= 48; k++) { const t = TAU * k / 48; pts.push(M(20 + p.r * Math.cos(t), y, -45.5 + p.r * Math.sin(t))); } return pts; };
        S.line(ring(p.p0), C.amber, 1.6, [5, 4], true); S.line(ring(p.p1), C.amber, 1.6, [5, 4], true);
        [0, 12, 24, 36].forEach(k => { const t = TAU * k / 48; S.line([M(20 + p.r * Math.cos(t), p.p0, -45.5 + p.r * Math.sin(t)), M(20 + p.r * Math.cos(t), p.p1, -45.5 + p.r * Math.sin(t))], hexA(C.amber, 0.6), 1); });
        S.text(...M(20 + p.r, p.p1 + 0.8, -45.5), 'Pleyadalar: tanlash silindri', C.amber, 'left', 10);
      } else if (v === 1) {
        const M = plot3(S, { x: [-0.3, 3.3, 'BP − RP (mag)'], y: [15.2, 2.5, 'G (mag)'], z: [0, 14, 'ϖ (mas)'] });
        D.forEach((r, i) => { S.dot(...M(r[4], r[3], clamp(r[2], 0, 14)), st.sel[i] ? 2.3 : 1.2, st.sel[i] ? C.cyan : '#47556988'); });
        S.over(() => legend(ctx, [['a’zolar — bitta masofada (ϖ ≈ 7,4 mas)', C.cyan], ['maydon yulduzlari — turli masofada', C.dim]], 12, 18));
      } else {
        const M = plot3(S, { x: [0, 14, 'parallaks ϖ (mas)'], y: [0, 1.05, 'nisbiy soni'], z: [-0.5, 1.5, ''], fz: () => '' });
        const bins = 56, hA = new Array(bins).fill(0), hS = new Array(bins).fill(0);
        D.forEach((r, i) => { const b = Math.floor(r[2] / 0.25); if (b >= 0 && b < bins) { if (Math.hypot(r[0] - 20, r[1] + 45.5) < p.r) hA[b]++; if (st.sel[i]) hS[b]++; } });
        const mx = Math.max(...hA, 1);
        hA.forEach((c, b) => { if (c) S.cube(M(b * 0.25 + 0.02, 0, 0.75), M(b * 0.25 + 0.23, c / mx, 1.25), '#64748b'); });
        hS.forEach((c, b) => { if (c) S.cube(M(b * 0.25 + 0.02, 0, -0.25), M(b * 0.25 + 0.23, c / mx, 0.25), C.cyan); });
        [p.p0, p.p1].forEach(x => S.poly([M(x, 0, -0.5), M(x, 1.05, -0.5), M(x, 1.05, 1.5), M(x, 0, 1.5)], hexA(C.amber, 0.08), hexA(C.amber, 0.8), 1));
        S.over(() => legend(ctx, [['orqa qator: harakat bo‘yicha tanlanganlar', '#64748b'], ['old qator: to‘liq maska', C.cyan], ['parallaks chegaralari', C.amber]], 12, 18));
      }
      S.flush();
    }
  };

  /* ======================= M3. HR diagramma ======================= */
  const REF_STARS = [['Quyosh', 5772, 1], ['Sirius A', 9940, 25.4], ['Vega', 9600, 40], ['Betelgeyze', 3600, 1.0e5], ['Rigel', 12100, 1.2e5], ['Proksima', 3042, 0.0017], ['Sirius B', 25200, 0.056],
    ['Aldebaran', 3900, 440], ['Arktur', 4290, 170], ['Antares', 3570, 7.5e4], ['Spika', 25300, 2.0e4], ['Deneb', 8500, 2.0e5], ['Qutb yulduzi', 6000, 1260], ['Barnard yulduzi', 3134, 0.0035]];
  function specClass(T) { const L = [['O', 30000, 60000], ['B', 10000, 30000], ['A', 7500, 10000], ['F', 6000, 7500], ['G', 5200, 6000], ['K', 3700, 5200], ['M', 2400, 3700]]; for (const [c, lo, hi] of L) if (T >= lo) { const sub = clamp(Math.floor(10 * (hi - T) / (hi - lo)), 0, 9); return c + sub; } return 'M9+'; }
  SIMS.hr = {
    title: 'Gersshprung–Rassel diagrammasi', sub: 'L = 4πR²σT⁴ · Gaia DR3 (100 pk)',
    controls: [
      { k: 'view', type: 'select', label: 'Ko‘rinish', options: ['Nazariy HR: log T — log L', 'Kuzatuv CMD: Gaia DR3, 100 pk ichidagi yulduzlar'], val: 0 },
      { k: 'lt', label: 'Harorat log₁₀ T', min: 3.4, max: 4.6, step: 0.005, val: 3.761, f: v => `${Math.round(10 ** v)} K` },
      { k: 'lr', label: 'Radius log₁₀ (R/R☉)', min: -2, max: 3, step: 0.01, val: 0, f: v => `${sci(10 ** v)} R☉` }
    ],
    note: 'Bir xil radiusli yulduzlar diagrammada to‘g‘ri chiziq bo‘ylab yotadi: log L = 2 log R + 4 log (T/T☉).',
    compute(st, p) { st.T = 10 ** p.lt; st.R = 10 ** p.lr; st.L = st.R ** 2 * (st.T / 5772) ** 4; st.Mb = 4.74 - 2.5 * Math.log10(st.L); },
    readout: st => [['Harorat T', `${Math.round(st.T)} K`], ['Radius R', `${sci(st.R)} R☉`], ['Yorqinlik L', `${sci(st.L)} L☉`], ['Bolometrik kattalik M_bol', fmt(st.Mb, 2)], ['Vin: λ_max', `${fmt(2.8978e6 / st.T, 0)} nm`], ['Spektral sinf (taxminiy)', specClass(st.T)]],
    draw(ctx, W, H, st, p, cam) {
      const S = scene(ctx, W, H, cam);
      if (+p.view === 1) {
        const D = (window.ASTRO_DATA && window.ASTRO_DATA.hr) || [];
        const M = plot3(S, { x: [-0.5, 4.6, 'BP − RP (mag)'], y: [0, 1, 'yulduzlar zichligi'], z: [-2, 17.5, 'M_G (mag)'], fy: () => '' });
        const nx = 34, nz = 39, G = Array.from({ length: nz }, () => new Array(nx).fill(0));
        D.forEach(r => { const i = Math.floor((r[0] + 0.5) / 5.1 * nx), j = Math.floor((r[1] + 2) / 19.5 * nz); if (i >= 0 && i < nx && j >= 0 && j < nz) G[j][i]++; });
        const mx = Math.log1p(Math.max(...G.flat()));
        S.surface(nx - 1, nz - 1, (u, v) => { const i = Math.round(u * (nx - 1)), j = Math.round(v * (nz - 1)); return M(-0.5 + 5.1 * (i + 0.5) / nx, Math.log1p(G[j][i]) / mx, -2 + 19.5 * (j + 0.5) / nz); },
          (u, v) => { const c = -0.5 + 5.1 * u; return bbColor(clamp(9000 / (0.92 * c + 1.7) + 0, 2600, 30000)); }, { wire: '#0f172a' });
        S.over(() => { label(ctx, 'Hess diagrammasi: balandlik — yulduzlar soni (log)', 12, 18, C.white, 'left', 11); label(ctx, `N = ${D.length} (Gaia DR3 / GCNS)`, 12, 34, C.text, 'left', 10); });
        S.flush(); return;
      }
      const LT0 = Math.log10(5772);
      const M = plot3(S, { x: [4.65, 3.4, 'log₁₀ T (K)'], y: [-4.5, 6.5, 'log₁₀ (L/L☉)'], z: [-2, 3, 'log₁₀ (R/R☉)'] });
      S.surface(20, 16, (u, v) => { const lt = 4.65 - 1.25 * u, lr = -2 + 5 * v, ll = 2 * lr + 4 * (lt - LT0); return ll < -4.5 || ll > 6.5 ? [NaN, NaN, NaN] : M(lt, ll, lr); },
        (u) => hexA(bbColor(10 ** (4.65 - 1.25 * u)), 0.28), { wire: '#94a3b8' });
      const ms = [[3.48, -3.0], [3.52, -2.2], [3.57, -1.3], [3.63, -0.7], [3.70, -0.25], [3.76, 0.05], [3.82, 0.5], [3.88, 0.95], [3.97, 1.55], [4.05, 2.1], [4.2, 3.0], [4.35, 3.9], [4.5, 4.9], [4.6, 5.6]];
      S.line(ms.map(([a, b]) => M(a, b, (b - 4 * (a - LT0)) / 2)), '#60a5fa', 5);
      REF_STARS.forEach(([n, T, L]) => { const lt = Math.log10(T), ll = Math.log10(L), lr = (ll - 4 * (lt - LT0)) / 2; S.ball(...M(lt, ll, lr), 0.035, bbColor(T)); S.line([M(lt, ll, lr), M(lt, -4.5, lr)], '#33415588', 1, [2, 3]); S.text(...M(lt, ll, lr), '  ' + n, C.text, 'left', 10); });
      const ll = Math.log10(st.L);
      S.ball(...M(p.lt, ll, p.lr), 0.03 + 0.025 * (p.lr + 2) / 5, bbColor(st.T), { glow: 2.2, stroke: '#fff' });
      S.line([M(p.lt, ll, p.lr), M(p.lt, -4.5, p.lr)], C.violet, 1.2, [3, 3]);
      S.flush();
      legend(ctx, [['L = 4πR²σT⁴ tekisligi', '#94a3b8'], ['bosh ketma-ketlik', '#60a5fa'], ['tanlangan yulduz', C.violet]], 12, 18);
    }
  };

  /* ======================= M4. Osmon koordinatalari ======================= */
  const GAL = [[-0.0548755604162154, -0.8734370902348850, -0.4838350155487132], [0.4941094278755837, -0.4448296299600112, 0.7469822444972189], [-0.8676661490190047, -0.1980763734312015, 0.4559837761750669]];
  const EPS = 23.4392911 * D2R, PHI = 40.53 * D2R;
  const vec = (a, d) => [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  const ang = v => { let a = Math.atan2(v[1], v[0]); if (a < 0) a += TAU; return [a, Math.asin(clamp(v[2], -1, 1))]; };
  const mul = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const tr = M => [0, 1, 2].map(j => [M[0][j], M[1][j], M[2][j]]);
  const eq2gal = (a, d) => ang(mul(GAL, vec(a, d)));
  const gal2eq = (l, b) => ang(mul(tr(GAL), vec(l, b)));
  const eq2ecl = (a, d) => { const v = vec(a, d); return ang([v[0], v[1] * Math.cos(EPS) + v[2] * Math.sin(EPS), -v[1] * Math.sin(EPS) + v[2] * Math.cos(EPS)]); };
  const ecl2eq = (l, b) => { const v = vec(l, b); return ang([v[0], v[1] * Math.cos(EPS) - v[2] * Math.sin(EPS), v[1] * Math.sin(EPS) + v[2] * Math.cos(EPS)]); };
  const BRIGHT = [['Sirius', 101.287, -16.716], ['Kanopus', 95.988, -52.696], ['Arktur', 213.915, 19.182], ['Vega', 279.235, 38.784], ['Kapella', 79.172, 45.998], ['Rigel', 78.634, -8.202], ['Protsion', 114.826, 5.225], ['Betelgeyze', 88.793, 7.407],
    ['Axernar', 24.429, -57.237], ['Altair', 297.696, 8.868], ['Aldebaran', 68.980, 16.509], ['Antares', 247.352, -26.432], ['Spika', 201.298, -11.161], ['Polluks', 116.329, 28.026], ['Fomalgaut', 344.413, -29.622], ['Deneb', 310.358, 45.280], ['Regul', 152.093, 11.967], ['Qutb yulduzi', 37.955, 89.264]];
  SIMS.sky = {
    title: 'Osmon koordinatalari: ekvatorial ↔ ekliptik ↔ galaktik', sub: 'Hammer–Aitoff proyeksiyasi · J2000',
    controls: [
      { k: 'star', type: 'select', label: 'Yulduzni tanlash', options: ['— qo‘lda —', ...BRIGHT.map(b => b[0])], val: 4 },
      { k: 'ra', label: 'To‘g‘ri chiqish α, °', min: 0, max: 360, step: 0.1, val: 279.2, f: v => `${fmt(v, 1)}° (${Math.floor(v / 15)}h ${fmt((v / 15 % 1) * 60, 1)}m)` },
      { k: 'dec', label: 'Og‘ish δ, °', min: -90, max: 90, step: 0.1, val: 38.8, f: v => `${fmt(v, 1)}°` },
      { k: 'lst', label: 'Qo‘qon mahalliy yulduz vaqti, soat', min: 0, max: 24, step: 0.05, val: 18.6, f: v => `${Math.floor(v)}h ${String(Math.round((v % 1) * 60)).padStart(2, '0')}m` },
      { k: 'proj', type: 'select', label: 'Xarita', options: ['Ekvatorial koordinatalarda', 'Galaktik koordinatalarda'], val: 0 }
    ],
    note: 'Galaktik o‘tkazish matritsasi Astropy (ICRS → Galactic) bilan bir xil; ekliptika J2000 o‘rtacha og‘ishi ε = 23,4392911°.',
    compute(st, p, ch) {
      if (ch === 'star' && +p.star > 0) { const b = BRIGHT[+p.star - 1]; p.ra = b[1]; p.dec = b[2]; }
      if ((ch === 'ra' || ch === 'dec') && +p.star > 0) { p.star = 0; }
      const a = p.ra * D2R, d = p.dec * D2R;
      [st.l, st.b] = eq2gal(a, d); [st.lam, st.bet] = eq2ecl(a, d);
      const Hh = ((p.lst * 15 - p.ra) % 360 + 540) % 360 - 180; st.H = Hh;
      const Hr = Hh * D2R;
      st.alt = Math.asin(Math.sin(PHI) * Math.sin(d) + Math.cos(PHI) * Math.cos(d) * Math.cos(Hr));
      st.az = (Math.atan2(-Math.cos(d) * Math.sin(Hr), Math.sin(d) * Math.cos(PHI) - Math.cos(d) * Math.cos(Hr) * Math.sin(PHI)) * R2D + 360) % 360;
    },
    readout: st => [['Ekliptik λ, β', `${fmt(st.lam * R2D, 3)}°; ${fmt(st.bet * R2D, 3)}°`], ['Galaktik l, b', `${fmt(st.l * R2D, 3)}°; ${fmt(st.b * R2D, 3)}°`], ['Soat burchagi H', `${fmt(st.H / 15, 2)} soat`], ['Balandlik h (Qo‘qon)', `${fmt(st.alt * R2D, 2)}°`], ['Azimut A (shimoldan)', `${fmt(st.az, 2)}°`], ['Ko‘rinishi', st.alt > 0 ? 'ufqdan yuqorida' : 'ufqdan pastda']],
    draw(ctx, W, H, st, p, cam) {
      const galMode = +p.proj === 1;
      const S = scene(ctx, W, H, cam, { scale: 1.15, cy: 0 });
      const w = v => { const q = galMode ? mul(GAL, v) : v; return [q[0], q[2], -q[1]]; };
      const at = (a, d, r = 1) => w(vec(a, d)).map(c => c * r);
      // osmon sferasi (shaffof) — orqa va old yarim sferalar to'g'ri saralanadi
      S.ball(0, 0, 0, 1, 'rgba(30,58,138,0.16)', { flat: true });
      for (let la = -60; la <= 60; la += 30) { const pts = []; for (let k = 0; k <= 72; k++) pts.push(w(vec(k / 72 * TAU, la * D2R))); S.line(pts, la ? C.grid : '#60a5fa', la ? 1 : 1.4, la ? null : [2, 4], true); }
      for (let lo = 0; lo < 360; lo += 30) { const pts = []; for (let k = 0; k <= 36; k++) pts.push(w(vec(lo * D2R, (k / 36 - 0.5) * Math.PI))); S.line(pts, C.grid, 1, null, true); }
      const circ = (fn, col, wd, dash) => { const pts = []; for (let k = 0; k <= 120; k++) pts.push(w(vec(...fn(k / 120 * TAU)))); S.line(pts, col, wd, dash, true); };
      circ(t => ecl2eq(t, 0), C.amber, 1.8, [6, 4]); circ(t => gal2eq(t, 0), C.violet, 2.4);
      // Qo'qon ufqi (mahalliy yulduz vaqti bo'yicha) va zenit
      const zen = vec(p.lst * 15 * D2R, PHI), Z = w(zen);
      const u1 = [-Math.sin(p.lst * 15 * D2R), Math.cos(p.lst * 15 * D2R), 0], u2 = [zen[1] * u1[2] - zen[2] * u1[1], zen[2] * u1[0] - zen[0] * u1[2], zen[0] * u1[1] - zen[1] * u1[0]];
      const hz = []; for (let k = 0; k <= 72; k++) { const t = k / 72 * TAU; hz.push(w([u1[0] * Math.cos(t) + u2[0] * Math.sin(t), u1[1] * Math.cos(t) + u2[1] * Math.sin(t), u1[2] * Math.cos(t) + u2[2] * Math.sin(t)])); }
      for (let k = 0; k < 72; k += 2) S.poly([[0, 0, 0], hz[k], hz[k + 2]], 'rgba(52,211,153,0.07)', null);
      S.line(hz, C.green, 1.6, null, true);
      S.line([[0, 0, 0], Z.map(c => c * 1.12)], hexA(C.green, 0.7), 1.2, [3, 3]); S.text(...Z.map(c => c * 1.16), 'zenit (Qo‘qon)', C.green, 'center', 10);
      const NP = w([0, 0, 1]); S.line([NP.map(c => -c * 1.15), NP.map(c => c * 1.15)], '#64748b', 1, [2, 4]); S.text(...NP.map(c => c * 1.2), 'Shimoliy olam qutbi', C.text, 'center', 10);
      BRIGHT.forEach(([n, a, d]) => { const q = at(a * D2R, d * D2R); S.dot(...q, 2.4, '#e2e8f0'); S.text(...q, ' ' + n, C.dim, 'left', 9); });
      const gc = at(...gal2eq(0, 0)); S.ball(...gc, 0.04, C.violet); S.text(...gc, '  Galaktika markazi', C.violet, 'left', 10);
      const q = at(p.ra * D2R, p.dec * D2R); S.line([[0, 0, 0], q], hexA(C.cyan, 0.8), 1.4); S.ball(...q, 0.045, C.cyan, { glow: 2.4, stroke: '#fff' });
      S.ball(0, 0, 0, 0.025, C.amber);
      S.flush();
      legend(ctx, [['ekliptika', C.amber, [6, 4]], ['galaktik tekislik', C.violet], ['osmon ekvatori', C.blue, [2, 4]], ['Qo‘qon ufqi', C.green]], 12, 18);
      label(ctx, galMode ? 'Galaktik tekislik — gorizontal' : 'Osmon ekvatori — gorizontal', W - 12, H - 10, C.dim, 'right', 10);
    }
  };

  /* ======================= M5. CCD kadrni kalibrlash ======================= */
  SIMS.ccd = {
    title: 'CCD kadr: bias, dark, flat va filtrlash', sub: '160×100 piksel · sintetik kadr',
    controls: [
      { k: 't', label: 'Ekspozitsiya t, s', min: 1, max: 300, step: 1, val: 60 },
      { k: 'bias', type: 'check', label: 'Bias (master-bias) ayirish', val: false },
      { k: 'dark', type: 'check', label: 'Dark (qorong‘ilik toki) ayirish', val: false },
      { k: 'flat', type: 'check', label: 'Flat-field’ga bo‘lish', val: false },
      { k: 'med', type: 'check', label: 'Median filtr 3×3', val: false },
      { k: 'str', type: 'select', label: 'Kontrast (stretch)', options: ['Chiziqli (0,5–99,5 %)', 'Logarifmik', 'asinh', 'ZScale’ga o‘xshash (2–98 %)'], val: 0 }
    ],
    note: 'Xom kadr = bias + dark·t + flat·(yulduzlar + osmon)·t + shovqin. Kalibrlash: (xom − bias − dark·t) / flat.',
    init(st) {
      const w = 160, h = 100, r = rng(7); st.w = w; st.h = h;
      st.stars = []; for (let i = 0; i < 46; i++) st.stars.push([r() * w, r() * h, 30 * Math.pow(r(), -1.25)]);
      st.stars.push([96, 44, 2600]);
      st.flatF = new Float32Array(w * h); st.biasF = new Float32Array(w * h); st.hot = new Float32Array(w * h);
      const dust = [[40, 70, 7], [120, 25, 5], [70, 30, 4]];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, rr = ((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2; let f = 1 - 0.32 * rr;
        dust.forEach(([dx, dy, s]) => { const q = Math.hypot(x - dx, y - dy); if (q < s) f *= 0.86 + 0.08 * (q / s); });
        st.flatF[i] = f; st.biasF[i] = 400 + 6 * Math.sin(x * 0.9) + 0.05 * y; st.hot[i] = r() < 0.012 ? 2 + 30 * r() : 0.04;
      }
      st.noise = new Float32Array(w * h * 2); const rn = rng(11); for (let i = 0; i < st.noise.length; i++) st.noise[i] = gauss(rn);
      st.cr = []; const rc = rng(5); for (let i = 0; i < 60; i++) st.cr.push([rc() * w, rc() * h, (rc() - 0.5) * 6, (rc() - 0.5) * 6, 400 + 1500 * rc()]);
    },
    compute(st, p) {
      const { w, h } = st, t = p.t, n = w * h, sky = 6, RN = 8;
      const img = new Float32Array(n);
      for (let i = 0; i < n; i++) img[i] = sky * t;
      st.stars.forEach(([sx, sy, f]) => { const x0 = Math.max(0, sx - 6 | 0), x1 = Math.min(w - 1, sx + 6 | 0), y0 = Math.max(0, sy - 6 | 0), y1 = Math.min(h - 1, sy + 6 | 0), s2 = 2 * 1.3 * 1.3; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) img[y * w + x] += f * t * Math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / s2) / (Math.PI * s2); });
      const raw = new Float32Array(n);
      for (let i = 0; i < n; i++) { const sig = img[i] * st.flatF[i] + st.hot[i] * t; raw[i] = st.biasF[i] + sig + st.noise[i] * Math.sqrt(Math.max(sig, 0) + RN * RN); }
      const ncr = Math.round(t / 5); st.ncr = Math.min(ncr, st.cr.length);
      for (let k = 0; k < st.ncr; k++) { const [cx, cy, dx, dy, a] = st.cr[k]; for (let s = 0; s <= 1; s += 0.2) { const x = Math.round(cx + dx * s), y = Math.round(cy + dy * s); if (x >= 0 && x < w && y >= 0 && y < h) raw[y * w + x] += a; } }
      let cal = raw.slice();
      for (let i = 0; i < n; i++) { if (p.bias) cal[i] -= st.biasF[i]; if (p.dark) cal[i] -= st.hot[i] * t; if (p.flat) cal[i] /= st.flatF[i]; }
      if (p.med) { const o = new Float32Array(n), win = new Float32Array(9); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let k = 0; for (let j = -1; j <= 1; j++) for (let ii = -1; ii <= 1; ii++) win[k++] = cal[clamp(y + j, 0, h - 1) * w + clamp(x + ii, 0, w - 1)]; o[y * w + x] = win.sort()[4]; } cal = o; }
      st.cal = cal;
      const box = []; for (let y = 4; y < 20; y++) for (let x = 4; x < 30; x++) box.push(cal[y * w + x]);
      const m = box.reduce((a, b) => a + b, 0) / box.length; st.bgm = m; st.bgs = Math.sqrt(box.reduce((a, b) => a + (b - m) ** 2, 0) / (box.length - 1));
      let ap = 0, na = 0; const sk = []; for (let y = 34; y <= 54; y++) for (let x = 86; x <= 106; x++) { const q = Math.hypot(x - 96, y - 44); if (q <= 3.5) { ap += cal[y * w + x]; na++; } else if (q > 6 && q < 10) sk.push(cal[y * w + x]); }
      sk.sort((a, b) => a - b); const skym = sk[sk.length >> 1]; const S = ap - na * skym; st.snr = S / Math.sqrt(Math.max(S, 1) + na * (sky * t + 0.04 * t + RN * RN)); st.S = S;
      const sorted = Array.from(cal).sort((a, b) => a - b), q = f => sorted[clamp(Math.floor(f * (n - 1)), 0, n - 1)];
      st.lo = [q(0.005), q(0.005), q(0.005), q(0.02)][p.str]; st.hi = [q(0.995), q(0.9995), q(0.9995), q(0.98)][p.str];
    },
    readout: (st, p) => [['Ekspozitsiya', `${p.t} s`], ['Fon: o‘rtacha / σ (ADU)', `${fmt(st.bgm, 1)} / ${fmt(st.bgs, 1)}`], ['Yorqin yulduz signali', `${sci(st.S)} e⁻`], ['SNR (apertura r = 3,5 piks)', fmt(st.snr, 1)], ['Kosmik nur izlari', String(st.ncr)], ['Qadamlar', [p.bias && 'bias', p.dark && 'dark', p.flat && 'flat', p.med && 'median'].filter(Boolean).join(' + ') || 'xom kadr']],
    draw(ctx, W, H, st, p, cam) {
      const { w, h, cal } = st, lo = st.lo, hi = Math.max(st.hi, lo + 1e-6), nx = 80, ny = 50;
      if (st.hk !== cal) { // 2×2 maksimum bo'yicha kichraytirilgan balandlik xaritasi
        st.hk = cal; st.hg = new Float32Array((nx + 1) * (ny + 1));
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let m = -1e30; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const x = Math.min(w - 1, i * 2 + dx), y = Math.min(h - 1, j * 2 + dy); m = Math.max(m, cal[y * w + x]); } let u = clamp((m - lo) / (hi - lo), 0, 1); if (+p.str === 1) u = Math.log10(1 + 999 * u) / 3; else if (+p.str === 2) u = Math.asinh(10 * u) / Math.asinh(10); st.hg[j * (nx + 1) + i] = u; }
      }
      const S = scene(ctx, W, H, cam, { cy: 0.02 }), bx = 1.3, bz = bx * h / w, hy = 0.75;
      const at = (x, y, u) => [-bx + 2 * bx * x / w, -0.45 + hy * u, -bz + 2 * bz * y / h];
      S.poly([at(0, 0, 0), at(w, 0, 0), at(w, h, 0), at(0, h, 0)], '#0b1220', '#334155', 1, -20);
      S.surface(nx, ny, (u, v) => { const i = Math.round(u * nx), j = Math.round(v * ny); return at(i * 2, j * 2, st.hg[j * (nx + 1) + i]); }, (u, v) => { const i = Math.min(nx, Math.round(u * nx)), j = Math.min(ny, Math.round(v * ny)); const g = 40 + 215 * st.hg[j * (nx + 1) + i]; return `rgb(${g * 0.92 | 0},${g * 0.97 | 0},${g | 0})`; });
      const ring = (r, col, dash) => { const pts = []; for (let k = 0; k <= 40; k++) { const t = TAU * k / 40; pts.push(at(96.5 + r * Math.cos(t), 44.5 + r * Math.sin(t), 1.04)); } S.line(pts, col, 1.6, dash); };
      ring(3.5, C.amber); ring(10, C.amber, [3, 3]);
      S.line([at(4, 4, 1.04), at(30, 4, 1.04), at(30, 20, 1.04), at(4, 20, 1.04), at(4, 4, 1.04)], C.cyan, 1.4);
      S.text(...at(4, 4, 1.1), 'fon maydoni', C.cyan, 'left', 10); S.text(...at(106, 44, 1.1), 'apertura', C.amber, 'left', 10);
      S.flush();
      label(ctx, 'balandlik — piksel qiymati (ADU), tanlangan kontrastda', 12, 18, C.white, 'left', 11);
    }
  };

  /* ======================= M6. Ikki jism: integratorlar ======================= */
  const MU = 4 * Math.PI * Math.PI;
  const acc2 = (x, y) => { const r3 = Math.pow(x * x + y * y, 1.5); return [-MU * x / r3, -MU * y / r3]; };
  function stepOrbit(s, h, m) {
    const [x, y, vx, vy] = s;
    if (m === 0) { const [ax, ay] = acc2(x, y); return [x + h * vx, y + h * vy, vx + h * ax, vy + h * ay]; }
    if (m === 1) { const [ax, ay] = acc2(x, y); const xm = x + h / 2 * vx, ym = y + h / 2 * vy, vxm = vx + h / 2 * ax, vym = vy + h / 2 * ay; const [bx, by] = acc2(xm, ym); return [x + h * vxm, y + h * vym, vx + h * bx, vy + h * by]; }
    if (m === 2) {
      const f = q => { const [ax, ay] = acc2(q[0], q[1]); return [q[2], q[3], ax, ay]; };
      const k1 = f(s), k2 = f(s.map((v, i) => v + h / 2 * k1[i])), k3 = f(s.map((v, i) => v + h / 2 * k2[i])), k4 = f(s.map((v, i) => v + h * k3[i]));
      return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    const [ax, ay] = acc2(x, y); const vhx = vx + h / 2 * ax, vhy = vy + h / 2 * ay; const nx = x + h * vhx, ny = y + h * vhy; const [bx, by] = acc2(nx, ny); return [nx, ny, vhx + h / 2 * bx, vhy + h / 2 * by];
  }
  const energy2 = s => 0.5 * (s[2] ** 2 + s[3] ** 2) - MU / Math.hypot(s[0], s[1]);
  SIMS.orbit = {
    title: 'Ikki jism masalasi: Eyler, RK2, RK4 va Leapfrog', sub: 'a.b., yil · μ = 4π² a.b.³/yil²', animate: true,
    controls: [
      { k: 'm', type: 'select', label: 'Sonli usul', options: ['Eyler (1-tartib)', 'RK2 — o‘rta nuqta (2-tartib)', 'RK4 — Runge–Kutta (4-tartib)', 'Leapfrog / Verle (simplektik)'], val: 2 },
      { k: 'f', label: 'Boshlang‘ich tezlik v₀ / v_aylana', min: 0.6, max: 1.35, step: 0.01, val: 1.15 },
      { k: 'lh', label: 'Qadam log₁₀ (h / yil)', min: -4, max: -1, step: 0.05, val: -2, f: v => `${sci(10 ** v)} yil` },
      { k: 'sp', label: 'Tezlik (yil/sekund)', min: 0.2, max: 5, step: 0.1, val: 1.2 }
    ],
    buttons: [{ act: 'restart', label: 'Qaytadan boshlash', primary: true }],
    init(st, p) { st.s = [1, 0, 0, p.f * TAU]; st.t = 0; st.n = 0; st.E0 = energy2(st.s); st.L0 = st.s[0] * st.s[3] - st.s[1] * st.s[2]; st.trail = []; st.err = []; st.acc = 0; },
    compute(st, p, ch) { if (ch === 'f' || ch === 'm' || ch === 'lh' || ch === 'restart') SIMS.orbit.init(st, p); const f2 = p.f * p.f; st.a = 1 / (2 - f2); st.e = Math.abs(f2 - 1); st.T = st.a > 0 ? Math.pow(st.a, 1.5) : NaN; },
    action(st, p, act) { if (act === 'restart') SIMS.orbit.init(st, p); },
    step(st, p, dt) {
      const h = 10 ** p.lh; st.acc += dt * p.sp; let k = 0;
      while (st.acc >= h && k < 20000) { st.s = stepOrbit(st.s, h, +p.m); st.t += h; st.n++; st.acc -= h; k++; if (st.n % 4 === 0) { st.trail.push([st.s[0], st.s[1]]); if (st.trail.length > 3000) st.trail.shift(); } }
      if (!Number.isFinite(st.s[0]) || Math.hypot(st.s[0], st.s[1]) > 60 || Math.hypot(st.s[0], st.s[1]) < 1e-3) SIMS.orbit.init(st, p);
      const dE = Math.abs((energy2(st.s) - st.E0) / st.E0); st.dE = dE; st.dL = Math.abs((st.s[0] * st.s[3] - st.s[1] * st.s[2] - st.L0) / st.L0);
      if (!st.err.length || st.t - st.err[st.err.length - 1][0] > 0.02) { st.err.push([st.t, dE]); if (st.err.length > 600) st.err.shift(); }
    },
    readout: st => [['Ekssentrisitet e', fmt(st.e, 3)], ['Katta yarim o‘q a', st.a > 0 ? `${fmt(st.a, 3)} a.b.` : 'bog‘lanmagan'], ['Davr T', st.a > 0 ? `${fmt(st.T, 3)} yil` : '—'], ['Vaqt t', `${fmt(st.t, 2)} yil`], ['Qadamlar soni', String(st.n)], ['|ΔE/E₀|', sci(st.dE || 0)], ['|ΔL/L₀|', sci(st.dL || 0)]],
    draw(ctx, W, H, st, p, cam) {
      const a = st.a > 0 ? st.a : 2, e = st.e, b = a * Math.sqrt(Math.max(1 - e * e, 0)), c0 = p.f >= 1 ? -a * e : a * e;
      const sc = 1.25 / (a * (1 + e) * 1.05 || 1), cx = -c0 * sc * 0.5;
      const S = scene(ctx, W * 0.7, H, cam, { scale: 1.1 });
      const M = (x, y, z = 0) => [cx + x * sc, z * sc, -y * sc];
      for (let k = -6; k <= 6; k++) { S.line([M(k * a / 4, -1.6 * a), M(k * a / 4, 1.6 * a)].map(q => [q[0], -0.02, q[2]]), C.grid, 1); S.line([M(-1.6 * a, k * a / 4), M(1.6 * a, k * a / 4)].map(q => [q[0], -0.02, q[2]]), C.grid, 1); }
      if (st.a > 0) { const el = []; for (let k = 0; k <= 96; k++) { const t = TAU * k / 96; el.push(M(c0 + a * Math.cos(t), b * Math.sin(t))); } S.line(el, '#64748b', 1, [4, 5], true); }
      S.line(st.trail.map(([x, y]) => M(x, y)), C.cyan, 1.8);
      S.ball(...M(0, 0), 0.09, '#fbbf24', { glow: 2.6 });
      const [x, y, vx, vy] = st.s, v = Math.hypot(vx, vy) || 1;
      S.ball(...M(x, y), 0.045, C.blue);
      S.arrow(M(x, y), M(x + vx / v * 0.35 * a, y + vy / v * 0.35 * a), C.green, 2);
      const L = st.s[0] * st.s[3] - st.s[1] * st.s[2], Lr = L / (st.L0 || 1);
      S.arrow(M(0, 0), M(0, 0, 0.9 * a * clamp(Lr, -2, 2)), C.pink, 2.4); S.text(...M(0, 0, 0.95 * a * clamp(Lr, -2, 2)), '  L (impuls momenti)', C.pink, 'left', 10);
      S.line([M(x, y), M(x, y, -0.0)], C.blue, 1);
      S.flush();
      const ix = W * 0.71, iw = W * 0.27, iy = 18, ih = H * 0.42;
      inset(ctx, ix - 44, iy - 8, iw + 52, ih + 46);
      const F = frame(ctx, W, H, { x0: 0, x1: Math.max(2, st.t), y0: 1e-16, y1: 1, logy: true, pad: { l: ix, r: W - ix - iw, t: iy, b: H - iy - ih }, xl: '', yl: '', ntx: 3 });
      F.clip(); path(ctx, st.err.filter(q => q[1] > 0).map(([t, v2]) => [F.px(t), F.py(Math.max(v2, 1e-16))]), C.amber, 1.8); F.unclip();
      label(ctx, '|ΔE/E₀| (vaqt bo‘yicha)', ix, iy + ih + 26, C.amber, 'left', 10);
      label(ctx, ['Eyler', 'RK2', 'RK4', 'Leapfrog'][+p.m] + `, h = ${sci(10 ** p.lh)} yil`, 12, H - 12, C.white);
      legend(ctx, [['orbita izi', C.cyan], ['tezlik v', C.green], ['L vektori (o‘zgarmas bo‘lishi kerak)', C.pink]], 12, 18);
    }
  };

  SIMS.orbit.stepOrbit = stepOrbit; SIMS.orbit.energy = energy2;

  /* ======================= M7. N-jism simulyatori ======================= */
  function nbAcc(B, G, eps2) { const n = B.length; for (const b of B) { b.ax = 0; b.ay = 0; b.az = 0; } for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = B[j].x - B[i].x, dy = B[j].y - B[i].y, dz = B[j].z - B[i].z, r2 = dx * dx + dy * dy + dz * dz + eps2, inv = G / (r2 * Math.sqrt(r2)); B[i].ax += dx * inv * B[j].m; B[i].ay += dy * inv * B[j].m; B[i].az += dz * inv * B[j].m; B[j].ax -= dx * inv * B[i].m; B[j].ay -= dy * inv * B[i].m; B[j].az -= dz * inv * B[i].m; } }
  function nbEnergy(B, G, eps2) { let K = 0, P = 0; for (let i = 0; i < B.length; i++) { K += 0.5 * B[i].m * (B[i].vx ** 2 + B[i].vy ** 2 + B[i].vz ** 2); for (let j = i + 1; j < B.length; j++) P -= G * B[i].m * B[j].m / Math.sqrt((B[j].x - B[i].x) ** 2 + (B[j].y - B[i].y) ** 2 + (B[j].z - B[i].z) ** 2 + eps2); } return K + P; }
  const SCEN = ['Quyosh–Yer–Oy (Oy orbitasi 40× kattalashtirilgan)', 'Quyosh–Yupiter–Troyan asteroidlar (L4, L5)', '«Sakkizsimon» uch jism yechimi', 'Yulduz to‘dasi: 40 ta yulduz, 3D (yumshatilgan tortishish)'];
  function nbInit(st, p) {
    const sc = +p.sc, B = []; st.G = 1; st.eps = 0; st.mag = 1; st.unit = 'yil';
    if (sc === 0) { st.G = MU; const vE = TAU, vM = Math.sqrt(MU * (3.003e-6 + 3.694e-8) / 0.00257); B.push({ m: 1, x: 0, y: 0, vx: 0, vy: 0, c: '#fbbf24', r: 9, n: 'Quyosh' }, { m: 3.003e-6, x: 1, y: 0, vx: 0, vy: vE, c: '#60a5fa', r: 5, n: 'Yer' }, { m: 3.694e-8, x: 1.00257, y: 0, vx: 0, vy: vE + vM, c: '#e2e8f0', r: 3, n: 'Oy' }); st.view = 1.35; st.h0 = 4e-4; st.mag = 40; }
    else if (sc === 1) { st.G = MU; const a = 5.2, v = TAU / Math.sqrt(a), mJ = 9.546e-4; B.push({ m: 1, x: 0, y: 0, vx: 0, vy: 0, c: '#fbbf24', r: 9, n: 'Quyosh' }, { m: mJ, x: a, y: 0, vx: 0, vy: v, c: '#fb923c', r: 6, n: 'Yupiter' }); const r = rng(3); [60, -60].forEach(L => { for (let k = 0; k < 7; k++) { const th = (L + (r() - 0.5) * 24) * D2R, rr = a * (1 + (r() - 0.5) * 0.02), vv = TAU / Math.sqrt(rr); B.push({ m: 1e-13, x: rr * Math.cos(th), y: rr * Math.sin(th), vx: -vv * Math.sin(th), vy: vv * Math.cos(th), c: L > 0 ? '#34d399' : '#a78bfa', r: 2.2 }); } }); st.view = 6.6; st.h0 = 0.01; }
    else if (sc === 2) { const x1 = 0.97000436, y1 = -0.24308753, vx3 = -0.93240737, vy3 = -0.86473146; B.push({ m: 1, x: x1, y: y1, vx: -vx3 / 2, vy: -vy3 / 2, c: '#22d3ee', r: 6 }, { m: 1, x: -x1, y: -y1, vx: -vx3 / 2, vy: -vy3 / 2, c: '#fbbf24', r: 6 }, { m: 1, x: 0, y: 0, vx: vx3, vy: vy3, c: '#fb7185', r: 6 }); st.view = 1.35; st.h0 = 0.002; st.unit = 'b.v.'; }
    else { const r = rng(21), n = 40; st.eps = 0.05; for (let i = 0; i < n; i++) { const rr = Math.cbrt(r()) * 1.0, ct = 2 * r() - 1, st2 = Math.sqrt(1 - ct * ct), th = r() * TAU; B.push({ m: 1 / n, x: rr * st2 * Math.cos(th), y: rr * st2 * Math.sin(th), z: rr * ct, vx: 0, vy: 0, vz: 0, c: '#c4b5fd', r: 2.6 }); } let px = 0, py = 0, pz = 0; B.forEach(b => { const s = 0.36; b.vx = gauss(r) * s; b.vy = gauss(r) * s; b.vz = gauss(r) * s; px += b.m * b.vx; py += b.m * b.vy; pz += b.m * b.vz; }); B.forEach(b => { b.vx -= px; b.vy -= py; b.vz -= pz; }); st.view = 2.2; st.h0 = 0.002; st.unit = 'b.v.'; }
    B.forEach(b => { b.z = b.z || 0; b.vz = b.vz || 0; });
    st.B = B; st.t = 0; st.trails = B.map(() => []); st.acc = 0; nbAcc(B, st.G, st.eps ** 2); st.E0 = nbEnergy(B, st.G, st.eps ** 2);
  }
  SIMS.nbody = {
    title: 'N-jism masalasi: to‘g‘ridan-to‘g‘ri yig‘indi + Leapfrog', sub: 'O(N²) kuch hisobi · KDK leapfrog', animate: true,
    controls: [
      { k: 'sc', type: 'select', label: 'Ssenariy', options: SCEN, val: 0 },
      { k: 'hm', label: 'Qadam ko‘paytuvchisi h/h₀', min: 0.25, max: 8, step: 0.25, val: 1 },
      { k: 'sp', label: 'Simulyatsiya tezligi (qadam/kadr)', min: 1, max: 400, step: 1, val: 25 },
      { k: 'rot', type: 'check', label: 'Aylanuvchi sanoq tizimi (2-jism bilan)', val: false }
    ],
    buttons: [{ act: 'restart', label: 'Qaytadan boshlash', primary: true }],
    init: nbInit,
    compute(st, p, ch) { if (ch === 'sc' || ch === 'restart' || ch === 'hm') nbInit(st, p); },
    action(st, p, act) { if (act === 'restart') nbInit(st, p); },
    step(st, p) {
      const B = st.B, h = st.h0 * p.hm, e2 = st.eps ** 2;
      for (let k = 0; k < p.sp; k++) { for (const b of B) { b.vx += h / 2 * b.ax; b.vy += h / 2 * b.ay; b.vz += h / 2 * b.az; b.x += h * b.vx; b.y += h * b.vy; b.z += h * b.vz; } nbAcc(B, st.G, e2); for (const b of B) { b.vx += h / 2 * b.ax; b.vy += h / 2 * b.ay; b.vz += h / 2 * b.az; } st.t += h; }
      const th = p.rot && B.length > 1 ? Math.atan2(B[1].y - B[0].y, B[1].x - B[0].x) : 0;
      B.forEach((b, i) => { let x = b.x, y = b.y, z = b.z; if (+p.sc === 0 && i === 2) { x = B[1].x + (b.x - B[1].x) * st.mag; y = B[1].y + (b.y - B[1].y) * st.mag; z = B[1].z + (b.z - B[1].z) * st.mag; } if (th) { const c = Math.cos(-th), s = Math.sin(-th); [x, y] = [x * c - y * s, x * s + y * c]; } const T = st.trails[i]; T.push([x, y, z]); if (T.length > (B.length > 10 ? 120 : 700)) T.shift(); });
      st.dE = Math.abs((nbEnergy(B, st.G, e2) - st.E0) / st.E0);
    },
    readout: st => [['Jismlar soni N', String(st.B.length)], ['Vaqt t', `${fmt(st.t, 3)} ${st.unit}`], ['Juftliklar (kuch hisobi)', String(st.B.length * (st.B.length - 1) / 2)], ['|ΔE/E₀|', sci(st.dE || 0)], ['Yumshatish ε', st.eps ? fmt(st.eps, 2) : '0']],
    draw(ctx, W, H, st, p, cam) {
      const S = scene(ctx, W, H, cam, { scale: 1.1 }), sc = 1.25 / st.view;
      const th = p.rot && st.B.length > 1 ? Math.atan2(st.B[1].y - st.B[0].y, st.B[1].x - st.B[0].x) : 0;
      const M = (x, y, z) => [x * sc, z * sc, -y * sc];
      const gl = 1.25; for (let k = -4; k <= 4; k++) { S.line([[k * gl / 4, -0.01, -gl], [k * gl / 4, -0.01, gl]], C.grid, 1); S.line([[-gl, -0.01, k * gl / 4], [gl, -0.01, k * gl / 4]], C.grid, 1); }
      st.trails.forEach((T, i) => S.line(T.map(([x, y, z]) => M(x, y, z)), hexA(st.B[i].c, 0.6), st.B.length > 10 ? 1 : 1.5));
      st.B.forEach((b, i) => {
        let x = b.x, y = b.y, z = b.z; if (+p.sc === 0 && i === 2) { x = st.B[1].x + (b.x - st.B[1].x) * st.mag; y = st.B[1].y + (b.y - st.B[1].y) * st.mag; z = st.B[1].z + (b.z - st.B[1].z) * st.mag; }
        if (th) { const c = Math.cos(-th), s = Math.sin(-th); [x, y] = [x * c - y * s, x * s + y * c]; }
        S.ball(...M(x, y, z), b.r, b.c, { px: true, glow: i === 0 && +p.sc < 2 ? 2.4 : 0 });
        if (Math.abs(z) > 1e-3) S.line([M(x, y, z), M(x, y, 0)], hexA(b.c, 0.25), 1);
        if (b.n) S.text(...M(x, y, z), '   ' + b.n, C.text, 'left', 10);
      });
      if (+p.sc === 1 && p.rot) { const a = 5.2; [['L4', 60], ['L5', -60], ['L3', 180]].forEach(([n, d]) => S.text(...M(a * Math.cos(d * D2R), a * Math.sin(d * D2R), 0.6), n, C.amber, 'center', 10)); }
      S.flush();
      label(ctx, SCEN[+p.sc], 12, H - 12, C.white, 'left', 11);
    }
  };

  /* ======================= M8. Kepler tenglamasi ======================= */
  SIMS.kepler = {
    title: 'Kepler tenglamasi M = E − e·sin E', sub: 'Nyuton–Rafson · oddiy iteratsiya · bisektsiya',
    controls: [
      { k: 'e', label: 'Ekssentrisitet e', min: 0, max: 0.99, step: 0.01, val: 0.5 },
      { k: 'M', label: 'O‘rtacha anomaliya M, °', min: 0, max: 360, step: 1, val: 57 },
      { k: 'meth', type: 'select', label: 'Usul', options: ['Nyuton–Rafson', 'Oddiy iteratsiya E = M + e·sin E', 'Bisektsiya (yarimga bo‘lish)'], val: 0 },
      { k: 'e0', type: 'select', label: 'Boshlang‘ich yaqinlashish E₀', options: ['E₀ = M', 'E₀ = M + e·sin M', 'E₀ = π'], val: 0 }
    ],
    note: 'To‘xtash sharti: |E_{k+1} − E_k| < 10⁻¹² rad. Nyuton usuli kvadratik, oddiy iteratsiya chiziqli (koeffitsiyent ≈ e) yaqinlashadi.',
    compute(st, p) {
      const e = p.e, M = p.M * D2R, f = E => E - e * Math.sin(E) - M, df = E => 1 - e * Math.cos(E);
      let E = [M, M + e * Math.sin(M), Math.PI][p.e0]; const it = [];
      if (+p.meth === 0) { for (let k = 0; k < 50; k++) { const En = E - f(E) / df(E); it.push([E, En]); if (Math.abs(En - E) < 1e-12) { E = En; break; } E = En; } }
      else if (+p.meth === 1) { for (let k = 0; k < 400; k++) { const En = M + e * Math.sin(E); it.push([E, En]); if (Math.abs(En - E) < 1e-12) { E = En; break; } E = En; } }
      else { let a = M - e - 1e-9, b = M + e + 1e-9; for (let k = 0; k < 60; k++) { const c = (a + b) / 2; it.push([a, b]); if (f(a) * f(c) <= 0) b = c; else a = c; if (b - a < 1e-12) break; } E = (a + b) / 2; }
      st.E = E; st.it = it; st.res = Math.abs(f(E));
      st.nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)); st.r = 1 - e * Math.cos(E);
    },
    readout: (st, p) => [['Ekssentrik anomaliya E', `${fmt(st.E, 10)} rad`], ['E, gradusda', `${fmt(st.E * R2D, 6)}°`], ['Haqiqiy anomaliya ν', `${fmt(((st.nu * R2D) + 360) % 360, 4)}°`], ['r / a = 1 − e·cos E', fmt(st.r, 6)], ['Iteratsiyalar soni', String(st.it.length)], ['Qoldiq |f(E)|', sci(st.res)]],
    extra(st, p, el) {
      const rows = st.it.slice(0, 12).map(([a, b], k) => (+p.meth === 2 ? `<tr><td>${k}</td><td>${fmt(a, 10)}</td><td>${fmt(b, 10)}</td><td>${sci(b - a)}</td></tr>` : `<tr><td>${k}</td><td>${fmt(a, 12)}</td><td>${fmt(b, 12)}</td><td>${sci(Math.abs(b - a))}</td></tr>`)).join('');
      el.innerHTML = `<div class="sim-table notranslate" tabindex="0" role="region" aria-label="Iteratsiyalar jadvali"><table><thead><tr><th>k</th><th>${+p.meth === 2 ? 'a_k' : 'E_k'}</th><th>${+p.meth === 2 ? 'b_k' : 'E_{k+1}'}</th><th>${+p.meth === 2 ? 'b − a' : '|ΔE|'}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    draw(ctx, W, H, st, p, cam) {
      const e = p.e, M0 = p.M * D2R, meth = +p.meth;
      const S = scene(ctx, W, H, cam, { cx: -0.1 });
      const Mp = plot3(S, { x: [0, TAU, 'E (rad)'], y: [-Math.PI - 0.6, Math.PI + 0.6, 'f(E)'], z: [0, 1, 'ekssentrisitet e'] });
      const fy = (E, ee) => clamp(E - ee * Math.sin(E) - M0, -Math.PI - 0.6, Math.PI + 0.6);
      S.surface(36, 12, (u, v) => Mp(u * TAU, fy(u * TAU, v * 0.99), v * 0.99), (u, v) => { const val = fy(u * TAU, v * 0.99); return val > 0 ? 'rgba(96,165,250,0.55)' : 'rgba(251,113,133,0.45)'; }, { wire: '#0f172a' });
      S.poly([Mp(0, 0, 0), Mp(TAU, 0, 0), Mp(TAU, 0, 1), Mp(0, 0, 1)], 'rgba(148,163,184,0.08)', '#64748b', 1, 0.3);
      const root = []; for (let k = 0; k <= 40; k++) { const ee = 0.99 * k / 40; let E = M0; for (let j = 0; j < 40; j++) E -= (E - ee * Math.sin(E) - M0) / (1 - ee * Math.cos(E)); root.push(Mp(E, 0, ee)); } S.line(root, C.green, 2.2);
      const sl = []; for (let i = 0; i <= 120; i++) { const E = i / 120 * TAU; sl.push(Mp(E, fy(E, e), e)); } S.line(sl, C.cyan, 2.6);
      if (meth === 0) st.it.slice(0, 8).forEach(([a, b], k) => { const fa = a - e * Math.sin(a) - M0; S.line([Mp(a, 0, e), Mp(a, fy(a, e), e), Mp(b, 0, e)], k ? C.amber : C.pink, 1.8); S.ball(...Mp(a, fy(a, e), e), 0.025, C.amber); });
      else if (meth === 1) S.line(st.it.slice(0, 30).map(([a]) => Mp(a, 0, e)), C.amber, 1.6);
      else st.it.slice(0, 14).forEach(([a, b], k) => S.line([Mp(a, -Math.PI + 0.2 * k, e), Mp(b, -Math.PI + 0.2 * k, e)], C.amber, 3));
      S.ball(...Mp(st.E, 0, e), 0.04, C.green, { stroke: '#fff' });
      S.flush();
      legend(ctx, [['f(E; e) sirti', '#60a5fa'], ['tanlangan e kesimi', C.cyan], ['yechim E(e): f = 0', C.green], ['iteratsiyalar', C.amber]], 12, 18);
      // yordamchi aylana va orbita (tekis oyna)
      const R = Math.min(W * 0.13, H * 0.22), ox = W - R - 22, oy = R + 26, bb = Math.sqrt(1 - e * e);
      inset(ctx, ox - R - 12, oy - R - 14, 2 * R + 24, 2 * R + 40);
      ctx.strokeStyle = '#334155'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(ox, oy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.ellipse(ox, oy, R, R * bb, 0, 0, TAU); ctx.stroke();
      const fx = ox + R * e; dot(ctx, fx, oy, 5, '#fbbf24');
      const Px = ox + R * Math.cos(st.E), Py = oy - R * bb * Math.sin(st.E), Qx = ox + R * Math.cos(st.E), Qy = oy - R * Math.sin(st.E);
      path(ctx, [[ox, oy], [Qx, Qy]], C.violet, 1.3); path(ctx, [[Qx, Qy], [Px, Py]], '#64748b', 1, [2, 3]); path(ctx, [[fx, oy], [Px, Py]], C.green, 1.6);
      dot(ctx, Px, Py, 4.5, C.blue, '#fff');
      label(ctx, 'E', ox + 12, oy - 5, C.violet); label(ctx, 'ν', fx + 9, oy - 5, C.green); label(ctx, 'orbita (yuqoridan)', ox, oy + R + 18, C.text, 'center', 10);
    }
  };

  /* ======================= Lagranj nuqtalari va effektiv potensial ======================= */
  SIMS.lagrange = {
    title: 'Cheklangan uch jism: effektiv potensial va L1–L5', sub: 'aylanuvchi tizim · G = M = a = 1',
    controls: [
      { k: 'lm', label: 'Massalar nisbati log₁₀ μ, μ = m₂/(m₁+m₂)', min: -5, max: -0.5, step: 0.05, val: -3, f: v => sci(10 ** v, 3) },
      { k: 'cj', label: 'Yakobi doimiysi C_J', min: 2.8, max: 4.2, step: 0.005, val: 3.04, f: v => fmt(v, 3) },
      { k: 'zoom', type: 'select', label: 'Ko‘lam', options: ['Butun tizim', '2-jism atrofi (L1, L2)'], val: 0 }
    ],
    note: 'Nol tezlik egri chizig‘i 2Φ_eff = −C_J ichiga (sariq) jism kira olmaydi. μ < 0,0385 bo‘lsa L4, L5 barqaror.',
    compute(st, p) {
      const mu = 10 ** p.lm; st.mu = mu;
      const dPhi = x => { const r1 = Math.abs(x + mu), r2 = Math.abs(x - 1 + mu); return x - (1 - mu) * (x + mu) / r1 ** 3 - mu * (x - 1 + mu) / r2 ** 3; };
      const root = (a, b) => { let fa = dPhi(a); for (let k = 0; k < 200; k++) { const c = (a + b) / 2, fc = dPhi(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } return (a + b) / 2; };
      const eps = 1e-9; st.L1 = root(-mu + eps, 1 - mu - eps); st.L2 = root(1 - mu + eps, 2.5); st.L3 = root(-2.5, -mu - eps);
      st.CJ = x => { const r1 = Math.abs(x + mu), r2 = Math.abs(x - 1 + mu); return x * x + 2 * (1 - mu) / r1 + 2 * mu / r2; };
    },
    readout: (st, p) => [['μ', sci(st.mu, 3)], ['L1, L2 (x)', `${fmt(st.L1, 4)}; ${fmt(st.L2, 4)}`], ['L3 (x)', fmt(st.L3, 4)], ['Hill radiusi ≈ ∛(μ/3)', fmt(Math.cbrt(st.mu / 3), 4)], ['C_J(L1), C_J(L2)', `${fmt(st.CJ(st.L1), 4)}; ${fmt(st.CJ(st.L2), 4)}`], ['L4/L5 barqarorligi', st.mu < 0.0385 ? 'barqaror' : 'beqaror']],
    draw(ctx, W, H, st, p, cam) {
      const mu = st.mu, zoom = +p.zoom === 1, hw = zoom ? Math.max(0.25, 3 * Math.cbrt(mu / 3)) : 1.6, x0c = zoom ? 1 - mu : 0;
      const phi = (x, y) => -(1 - mu) / Math.hypot(x + mu, y) - mu / Math.hypot(x - 1 + mu, y) - 0.5 * (x * x + y * y);
      const lev = -p.cj / 2, lo = zoom ? Math.min(lev - 0.25, -1.75) : -2.4, hi = zoom ? lev + 0.15 : -1.35;
      const S = scene(ctx, W, H, cam, { cy: 0.0 }), bx = 1.3, bz = 1.05;
      const M = (x, y, v) => [(x - x0c) / hw * bx, -0.55 + 1.0 * (clamp(v, lo, hi) - lo) / (hi - lo), -(y / hw) * bz];
      S.surface(56, 44, (u, v) => { const x = x0c - hw + 2 * hw * u, y = -hw + 2 * hw * v; return M(x, y, phi(x, y)); }, (u, v) => {
        const x = x0c - hw + 2 * hw * u, y = -hw + 2 * hw * v, val = phi(x, y), t = clamp((val - lo) / (hi - lo), 0, 1);
        return val > lev ? `rgb(${200 + 40 * t | 0},${140 + 60 * t | 0},40)` : `rgb(${30 + 60 * t | 0},${60 + 110 * t | 0},${130 + 110 * t | 0})`;
      }, { wire: '#0f172a' });
      S.ball(...M(-mu, 0, lo), 0.07, '#fbbf24', { glow: 2 }); S.ball(...M(1 - mu, 0, lo), 0.045, '#60a5fa');
      [['L1', st.L1, 0], ['L2', st.L2, 0], ['L3', st.L3, 0], ['L4', 0.5 - mu, Math.sqrt(3) / 2], ['L5', 0.5 - mu, -Math.sqrt(3) / 2]].forEach(([n, x, y]) => {
        if (Math.abs(x - x0c) > hw || Math.abs(y) > hw) return; const q = M(x, y, phi(x, y)); S.ball(q[0], q[1] + 0.02, q[2], 0.028, '#ffffff'); S.line([q, [q[0], q[1] + 0.22, q[2]]], '#ffffffaa', 1); S.text(q[0], q[1] + 0.26, q[2], n, '#fff', 'center', 12);
      });
      S.flush();
      label(ctx, 'sirt — effektiv potensial Φ_eff(x, y); sariq — taqiqlangan soha (Φ_eff > −C_J/2)', 12, H - 12, '#fde68a', 'left', 10);
    }
  };
})();
