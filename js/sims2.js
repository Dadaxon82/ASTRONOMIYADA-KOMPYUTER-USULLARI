/* Astronomiyada kompyuter usullari — interaktiv modellar (2-qism): M9–M15.
   sims.js dan keyin yuklanadi va uning yordamchi funksiyalaridan (AKU_SIM_UTIL) foydalanadi. */
(() => {
  'use strict';
  const SIMS = window.AKU_SIMS = window.AKU_SIMS || {};
  const U = window.AKU_SIM_UTIL; if (!U) return;
  const { fmt, sci, frame, path, dot, label, legend, rng, gauss, clamp, bbColor, C, TAU, D2R } = U;
  const CKMS = 299792.458;

  /* ======================= M9. Spektral chiziqni moslashtirish ======================= */
  const L0 = 656.28;
  function profile(kind, x, c, d, w) { const t = x - c; return kind === 0 ? 1 - d * Math.exp(-t * t / (2 * w * w)) : 1 - d * w * w / (t * t + w * w); }
  function specData(st, p) {
    const r = rng(st.seed), n = 140; st.x = []; st.y = [];
    for (let i = 0; i < n; i++) { const x = 655.0 + 2.6 * i / (n - 1); st.x.push(x); st.y.push(profile(0, x, st.tc, st.td, st.tw) + gauss(r) / p.snr); }
    st.sig = 1 / p.snr;
  }
  function lmFit(st, kind, q0) {
    const n = st.x.length, f = q => st.x.map(x => profile(kind, x, q[0], q[1], q[2]));
    let q = q0.slice(), lam = 1e-3;
    const chi = q => { const m = f(q); let s = 0; for (let i = 0; i < n; i++) s += ((st.y[i] - m[i]) / st.sig) ** 2; return s; };
    let c0 = chi(q), JTJ = null;
    for (let it = 0; it < 60; it++) {
      const m = f(q), J = q.map((v, j) => { const dq = q.slice(), h = Math.abs(v) * 1e-6 + 1e-7; dq[j] += h; const m2 = f(dq); return m2.map((v2, i) => (v2 - m[i]) / h); });
      JTJ = [0, 1, 2].map(a => [0, 1, 2].map(b => J[a].reduce((s, v, i) => s + v * J[b][i], 0) / st.sig ** 2));
      const g = [0, 1, 2].map(a => J[a].reduce((s, v, i) => s + v * (st.y[i] - m[i]), 0) / st.sig ** 2);
      const Aa = JTJ.map((row, a) => row.map((v, b) => (a === b ? v * (1 + lam) : v)));
      const dq = solve3(Aa, g); if (!dq) break;
      const qn = q.map((v, j) => v + dq[j]); qn[2] = Math.abs(qn[2]) || 1e-3;
      const c1 = chi(qn);
      if (c1 < c0) { q = qn; lam /= 3; if (Math.abs(c0 - c1) < 1e-9 * c0) { c0 = c1; break; } c0 = c1; } else lam *= 4;
    }
    const cov = inv3(JTJ);
    return { q, chi2: c0, err: cov ? [0, 1, 2].map(j => Math.sqrt(Math.abs(cov[j][j]))) : [NaN, NaN, NaN] };
  }
  function det3(m) { return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }
  function solve3(Am, b) { const d = det3(Am); if (!d) return null; return [0, 1, 2].map(j => det3(Am.map((row, i) => row.map((v, k) => (k === j ? b[i] : v)))) / d); }
  function inv3(m) { if (!m) return null; const d = det3(m); if (!d) return null; const c = (r, k) => { const s = [0, 1, 2].filter(x => x !== r), t = [0, 1, 2].filter(x => x !== k); return (m[s[0]][t[0]] * m[s[1]][t[1]] - m[s[0]][t[1]] * m[s[1]][t[0]]) * ((r + k) % 2 ? -1 : 1); }; return [0, 1, 2].map(i => [0, 1, 2].map(j => c(j, i) / d)); }
  SIMS.specfit = {
    title: 'Spektral chiziqni moslashtirish: Gauss va Lorens profillari', sub: 'Hα (656,28 nm) · χ² minimallashtirish',
    controls: [
      { k: 'prof', type: 'select', label: 'Model profili', options: ['Gauss profili', 'Lorens profili'], val: 0 },
      { k: 'c', label: 'Markaz λc, nm', min: 655.8, max: 656.8, step: 0.002, val: 656.20, f: v => fmt(v, 3) },
      { k: 'd', label: 'Chuqurlik d', min: 0.05, max: 1, step: 0.01, val: 0.4 },
      { k: 'w', label: 'Kenglik σ yoki γ, nm', min: 0.02, max: 0.4, step: 0.002, val: 0.15, f: v => fmt(v, 3) },
      { k: 'snr', label: 'Signal/shovqin (S/N)', min: 10, max: 300, step: 5, val: 60 }
    ],
    buttons: [{ act: 'fit', label: 'Avtomatik moslash (LM)', primary: true }, { act: 'new', label: 'Yangi spektr' }],
    note: 'Levenberg–Marquardt usuli χ² ni minimallashtiradi; parametr xatolari kovariatsiya matritsasidan (JᵀJ)⁻¹ olinadi.',
    init(st, p) { st.seed = 101; const r = rng(st.seed + 7); st.tv = (r() - 0.5) * 200; st.tc = L0 * (1 + st.tv / CKMS); st.td = 0.62; st.tw = 0.085; st.fit = null; specData(st, p); },
    compute(st, p, ch) { if (ch === 'snr') specData(st, p); if (['c', 'd', 'w', 'prof', 'snr', 'new', 'reset'].includes(ch)) st.fit = null; let s = 0; st.y.forEach((y, i) => { s += ((y - profile(+p.prof, st.x[i], p.c, p.d, p.w)) / st.sig) ** 2; }); st.chi2 = s; st.nu = st.x.length - 3; },
    action(st, p, act, sim) {
      if (act === 'new') { st.seed = (st.seed * 7 + 13) % 99991; const r = rng(st.seed); st.tv = (r() - 0.5) * 220; st.tc = L0 * (1 + st.tv / CKMS); st.td = 0.35 + 0.5 * r(); st.tw = 0.05 + 0.1 * r(); st.fit = null; specData(st, p); }
      if (act === 'fit') { const R = lmFit(st, +p.prof, [p.c, p.d, p.w]); st.fit = R; [p.c, p.d, p.w] = [clamp(R.q[0], 655.8, 656.8), clamp(R.q[1], 0.05, 1), clamp(R.q[2], 0.02, 0.4)]; ['c', 'd', 'w'].forEach(k => { const el = sim.box.querySelector(`[data-k="${k}"]`); if (el) el.value = p[k]; }); }
    },
    readout(st, p) {
      const v = CKMS * (p.c - L0) / L0, fw = +p.prof === 0 ? 2.3548 * p.w : 2 * p.w, ew = +p.prof === 0 ? p.d * p.w * Math.sqrt(TAU) : p.d * Math.PI * p.w;
      const e = st.fit ? st.fit.err : null;
      return [['χ²_ν = χ²/(N − 3)', fmt(st.chi2 / st.nu, 2)], ['Radial tezlik v_r', `${fmt(v, 1)}${e ? ' ± ' + fmt(CKMS * e[0] / L0, 1) : ''} km/s`], ['λc', `${fmt(p.c, 4)}${e ? ' ± ' + fmt(e[0], 4) : ''} nm`], ['FWHM', `${fmt(fw, 3)} nm`], ['Ekvivalent kenglik W', `${fmt(ew * 1000, 1)} pm`], ['Haqiqiy v (yashirin)', st.fit ? `${fmt(st.tv, 1)} km/s` : 'moslashdan keyin']];
    },
    draw(ctx, W, H, st, p) {
      const top = H * 0.68;
      const F = frame(ctx, W, top, { x0: 655, x1: 657.6, y0: 0.2, y1: 1.18, xl: '', yl: 'normallangan oqim', pad: { b: 22 } });
      F.clip();
      path(ctx, [[F.px(L0), F.P.t], [F.px(L0), F.P.t + F.ih]], '#64748b', 1, [4, 4]);
      st.x.forEach((x, i) => { const y = st.y[i]; path(ctx, [[F.px(x), F.py(y - st.sig)], [F.px(x), F.py(y + st.sig)]], '#22d3ee44', 1); dot(ctx, F.px(x), F.py(y), 2.2, C.cyan); });
      const m = []; for (let i = 0; i <= 300; i++) { const x = 655 + 2.6 * i / 300; m.push([F.px(x), F.py(profile(+p.prof, x, p.c, p.d, p.w))]); } path(ctx, m, C.amber, 2.2);
      F.unclip(); label(ctx, 'λ₀ = 656,28 nm (laboratoriya)', F.px(L0) + 6, F.P.t + 14, C.dim, 'left', 10);
      const G = frame(ctx, W, H, { x0: 655, x1: 657.6, y0: -4, y1: 4, xl: 'to‘lqin uzunligi λ (nm)', yl: 'qoldiq/σ', pad: { t: top + 8 }, nty: 2 });
      G.clip(); st.x.forEach((x, i) => { const r = (st.y[i] - profile(+p.prof, x, p.c, p.d, p.w)) / st.sig; dot(ctx, G.px(x), G.py(clamp(r, -4, 4)), 1.8, Math.abs(r) > 3 ? C.pink : C.green); }); G.unclip();
    }
  };

  /* ======================= Plank nurlanishi va Vin qonuni ======================= */
  const hP = 6.62607015e-34, cL = 2.99792458e8, kB = 1.380649e-23;
  const Blam = (lnm, T) => { const l = lnm * 1e-9; return 2 * hP * cL * cL / l ** 5 / (Math.expm1(hP * cL / (l * kB * T))) * 1e-9; };
  SIMS.planck = {
    title: 'Plank nurlanishi: qora jism spektri va Vin qonuni', sub: 'B_λ(T) · W·m⁻²·sr⁻¹·nm⁻¹',
    controls: [
      { k: 'lt', label: 'Harorat log₁₀ T', min: 3.3, max: 4.6, step: 0.005, val: 3.761, f: v => `${Math.round(10 ** v)} K` },
      { k: 'sc', type: 'select', label: 'Shkala', options: ['Chiziqli (maksimumga normallangan)', 'Logarifmik (absolyut qiymat)'], val: 0 },
      { k: 'ref', type: 'check', label: '3000 K, 5772 K, 10 000 K egri chiziqlarini ko‘rsatish', val: true }
    ],
    compute(st, p) { st.T = 10 ** p.lt; st.lmax = 2.897771955e6 / st.T; },
    readout: st => [['Harorat T', `${Math.round(st.T)} K`], ['Vin: λ_max = b/T', `${fmt(st.lmax, 1)} nm`], ['Stefan–Bolsman: σT⁴', `${sci(5.670374e-8 * st.T ** 4)} W/m²`], ['R = R☉ uchun L/L☉', sci((st.T / 5772) ** 4)], ['B_λ maksimumi', sci(Blam(st.lmax, st.T))], ['Rang (taxminiy)', st.T > 10000 ? 'havorang-oq' : st.T > 7000 ? 'oq' : st.T > 5200 ? 'sarg‘ish-oq' : st.T > 3700 ? 'zarg‘aldoq' : 'qizil']],
    draw(ctx, W, H, st, p) {
      const log = +p.sc === 1, T = st.T;
      const F = log ? frame(ctx, W, H, { x0: 80, x1: 20000, y0: 1e-6, y1: 1e7, logx: true, logy: true, xl: 'λ (nm)', yl: 'B_λ' }) : frame(ctx, W, H, { x0: 100, x1: 3000, y0: 0, y1: 1.08, xl: 'λ (nm)', yl: 'B_λ / B_λ,max' });
      const vis = [[380, '#7c3aed'], [450, '#2563eb'], [495, '#06b6d4'], [570, '#22c55e'], [590, '#eab308'], [620, '#f97316'], [750, '#dc2626']];
      for (let i = 0; i < vis.length - 1; i++) { ctx.fillStyle = vis[i][1] + '2e'; const x0 = F.px(vis[i][0]), x1 = F.px(vis[i + 1][0]); ctx.fillRect(x0, F.P.t, x1 - x0, F.ih); }
      F.clip();
      const curve = (TT, col, w, dash) => { const pts = []; const peak = Blam(2.897771955e6 / TT, TT); for (let i = 0; i <= 400; i++) { const l = log ? 80 * (20000 / 80) ** (i / 400) : 100 + 2900 * i / 400; const v = Blam(l, TT); pts.push([F.px(l), F.py(log ? Math.max(v, 1e-6) : v / peak)]); } path(ctx, pts, col, w, dash); };
      if (p.ref) [[3000, C.pink], [5772, C.amber], [10000, C.blue]].forEach(([TT, c]) => curve(TT, c + '88', 1.3, [5, 4]));
      curve(T, bbColor(T), 3);
      path(ctx, [[F.px(st.lmax), F.P.t], [F.px(st.lmax), F.P.t + F.ih]], '#ffffff88', 1, [3, 4]);
      F.unclip();
      label(ctx, `λ_max = ${fmt(st.lmax, 0)} nm`, F.px(st.lmax) + 6, F.P.t + 16, C.white);
      dot(ctx, W - 40, 44, 22, bbColor(T), '#fff');
      if (p.ref) legend(ctx, [['3000 K', C.pink, [5, 4]], ['5772 K (Quyosh)', C.amber, [5, 4]], ['10 000 K', C.blue, [5, 4]]], F.P.l + F.iw - 190, F.P.t + 44);
    }
  };

  /* ======================= M10. Ekzoplaneta tranziti ======================= */
  function transitFlux(z, k, u) {
    if (z >= 1 + k) return 1;
    const N = 220; let tot = 0, blk = 0;
    for (let j = 0; j < N; j++) {
      const r = (j + 0.5) / N, I = 1 - u * (1 - Math.sqrt(1 - r * r)), dr = 1 / N; tot += I * TAU * r * dr;
      let th; if (r + z <= k) th = Math.PI; else if (r >= z + k || r <= z - k) th = 0; else th = Math.acos(clamp((r * r + z * z - k * k) / (2 * r * z), -1, 1));
      blk += I * 2 * th * r * dr;
    }
    return 1 - blk / tot;
  }
  SIMS.transit = {
    title: 'Ekzoplaneta tranziti va yorug‘lik egri chizig‘i', sub: 'aylana orbita · chekka qorayishi I(μ) = 1 − u(1 − μ)', animate: true,
    controls: [
      { k: 'k', label: 'Radiuslar nisbati k = Rp/R*', min: 0.02, max: 0.2, step: 0.002, val: 0.1, f: v => fmt(v, 3) },
      { k: 'ar', label: 'Orbita radiusi a/R*', min: 3, max: 40, step: 0.1, val: 9.7, f: v => fmt(v, 1) },
      { k: 'b', label: 'Ta’sir parametri b', min: 0, max: 1.2, step: 0.01, val: 0.3 },
      { k: 'u', label: 'Chekka qorayishi koeffitsiyenti u', min: 0, max: 1, step: 0.01, val: 0.55 },
      { k: 'P', label: 'Orbital davr P, sutka', min: 0.5, max: 30, step: 0.1, val: 3.5 },
      { k: 'ppm', label: 'Fotometrik shovqin, ppm', min: 0, max: 3000, step: 50, val: 600 }
    ],
    note: 'Seager va Mallén-Ornelas (2003): δ ≈ k², T₁₄ = (P/π)·arcsin[(R*/a)·√((1+k)² − b²)/sin i], ρ* = 3π(a/R*)³/(GP²).',
    init(st) { st.ph = -0.5; const r = rng(77); st.nz = Array.from({ length: 400 }, () => gauss(r)); },
    compute(st, p) {
      const k = p.k, ar = p.ar, b = Math.min(p.b, ar * 0.999), cosi = b / ar, sini = Math.sqrt(1 - cosi * cosi), P = p.P;
      const arg14 = Math.sqrt(Math.max((1 + k) ** 2 - b * b, 0)) / (ar * sini), arg23 = (1 - k) > b ? Math.sqrt((1 - k) ** 2 - b * b) / (ar * sini) : NaN;
      st.T14 = arg14 > 0 ? P / Math.PI * Math.asin(Math.min(arg14, 1)) * 24 : 0; st.T23 = Number.isFinite(arg23) ? P / Math.PI * Math.asin(Math.min(arg23, 1)) * 24 : NaN;
      st.win = Math.max(st.T14 / 24 / P * 1.6, 0.02); st.cosi = cosi;
      st.z = ph => { const a = TAU * ph; return Math.cos(a) > 0 ? ar * Math.sqrt(Math.sin(a) ** 2 + (cosi * Math.cos(a)) ** 2) : 99; };
      st.lc = []; for (let i = 0; i < 400; i++) { const ph = -st.win + 2 * st.win * i / 399; st.lc.push([ph, transitFlux(st.z(ph), k, p.u)]); }
      st.depth = 1 - Math.min(...st.lc.map(q => q[1]));
      st.rho = 3 * Math.PI * ar ** 3 / (6.674e-11 * (P * 86400) ** 2) / 1000;
    },
    step(st, p, dt) { st.ph += dt * st.win / 3; if (st.ph > st.win) st.ph = -st.win; },
    readout: (st, p) => [['Chuqurlik (model)', `${fmt(st.depth * 1e6, 0)} ppm`], ['k² (taxmin)', `${fmt(p.k * p.k * 1e6, 0)} ppm`], ['T₁₄ (to‘liq tranzit)', st.T14 ? `${fmt(st.T14, 2)} soat` : 'tranzit yo‘q'], ['T₂₃ (to‘liq qoplangan)', Number.isFinite(st.T23) ? `${fmt(st.T23, 2)} soat` : '— (sirpanma)'], ['Tranzit ehtimoli R*/a', `${fmt(100 / p.ar, 1)} %`], ['Rp (R* = R☉ bo‘lsa)', `${fmt(p.k * 109.08, 2)} R⊕ = ${fmt(p.k * 9.731, 2)} R_J`], ['Yulduz zichligi ρ*', `${fmt(st.rho, 2)} g/sm³`]],
    draw(ctx, W, H, st, p) {
      const top = H * 0.42, cx = W / 2, cy = top / 2 + 6, R = top * 0.4;
      for (let j = 40; j >= 1; j--) { const r = j / 40, I = 1 - p.u * (1 - Math.sqrt(1 - r * r)); ctx.beginPath(); ctx.arc(cx, cy, R * r, 0, TAU); ctx.fillStyle = `rgb(${255 * I | 0},${(205 * I + 20) | 0},${(120 * I + 30) | 0})`; ctx.fill(); }
      const a = TAU * st.ph, X = p.ar * Math.sin(a), Yp = -p.ar * st.cosi * Math.cos(a);
      if (Math.abs(X) < 3) { dot(ctx, cx + X * R, cy - Yp * R, Math.max(p.k * R, 1.5), '#020617', '#475569'); }
      path(ctx, [[cx - 3 * R, cy + p.b * R], [cx + 3 * R, cy + p.b * R]], '#47556988', 1, [4, 4]);
      label(ctx, `b = ${fmt(p.b, 2)}`, cx + 3 * R + 6, cy + p.b * R + 4, C.dim, 'left', 10);
      const F = frame(ctx, W, H, { x0: -st.win * p.P * 24, x1: st.win * p.P * 24, y0: 1 - Math.max(st.depth * 1.5, 0.003) - 4 * p.ppm * 1e-6, y1: 1 + 0.25 * Math.max(st.depth, 0.002) + 4 * p.ppm * 1e-6, xl: 'tranzit o‘rtasidan vaqt (soat)', yl: 'nisbiy oqim', pad: { t: top + 10 }, fy: v => fmt(v, 4) });
      F.clip();
      st.lc.forEach(([ph, f], i) => { if (i % 2) return; dot(ctx, F.px(ph * p.P * 24), F.py(f + st.nz[i] * p.ppm * 1e-6), 1.6, '#22d3ee88'); });
      path(ctx, st.lc.map(([ph, f]) => [F.px(ph * p.P * 24), F.py(f)]), C.amber, 2.2);
      const xt = F.px(st.ph * p.P * 24); path(ctx, [[xt, F.P.t], [xt, F.P.t + F.ih]], C.violet, 1.2);
      F.unclip();
    }
  };

  /* ======================= M11. Keplerning 2-qonuni (teng yuzalar) ======================= */
  const solveE = (M, e) => { let E = e > 0.8 ? Math.PI : M; for (let k = 0; k < 30; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; } return E; };
  SIMS.kepler2 = {
    title: 'Keplerning 2-qonuni: teng vaqtda teng yuzalar', sub: 'dA/dt = L/(2m) = const', animate: true,
    controls: [
      { k: 'e', label: 'Ekssentrisitet e', min: 0, max: 0.9, step: 0.01, val: 0.6 },
      { k: 'n', label: 'Sektorlar soni (teng vaqt oraliqlari)', min: 4, max: 16, step: 1, val: 8 },
      { k: 'sp', label: 'Animatsiya tezligi (aylanish/10 s)', min: 0.2, max: 4, step: 0.1, val: 1 }
    ],
    init(st) { st.t = 0; },
    compute(st, p) { st.ab = Math.PI * Math.sqrt(1 - p.e * p.e); },
    step(st, p, dt) { st.t = (st.t + dt * p.sp / 10) % 1; },
    readout(st, p) { const E = solveE(TAU * st.t, p.e), r = 1 - p.e * Math.cos(E); return [['Har bir sektor yuzasi', `${fmt(st.ab / p.n, 4)} a²`], ['Ellips yuzasi πab', `${fmt(st.ab, 4)} a²`], ['v_perigeliy / v_afeliy', fmt((1 + p.e) / (1 - p.e), 3)], ['Joriy masofa r/a', fmt(r, 3)], ['Joriy tezlik v/v_o‘rt (vis-viva)', fmt(Math.sqrt(2 / r - 1), 3)], ['Vaqt t/T', fmt(st.t, 3)]]; },
    draw(ctx, W, H, st, p) {
      const e = p.e, b = Math.sqrt(1 - e * e), sc = Math.min(W / 2.5, H / (2.3 * b)), cx = W / 2 + e * sc, cy = H / 2;
      const pos = M => { const E = solveE(M, e); return [cx + sc * (Math.cos(E) - e), cy - sc * b * Math.sin(E)]; };
      const n = p.n, cols = ['#2563eb55', '#06b6d455'];
      for (let k = 0; k < n; k++) { const m0 = TAU * k / n, m1 = TAU * (k + 1) / n, cur = st.t * TAU; if (m0 > cur) break; const end = Math.min(m1, cur); ctx.beginPath(); ctx.moveTo(cx, cy); for (let s = 0; s <= 40; s++) { const q = pos(m0 + (end - m0) * s / 40); ctx.lineTo(q[0], q[1]); } ctx.closePath(); ctx.fillStyle = cols[k % 2]; ctx.fill(); ctx.strokeStyle = '#22d3ee66'; ctx.stroke(); }
      ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.ellipse(cx - e * sc, cy, sc, sc * b, 0, 0, TAU); ctx.stroke();
      for (let k = 0; k < n; k++) { const q = pos(TAU * k / n); dot(ctx, q[0], q[1], 2.5, '#e2e8f0'); }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 14); g.addColorStop(0, '#fff7cc'); g.addColorStop(0.45, '#fbbf24'); g.addColorStop(1, '#fbbf2400'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, TAU); ctx.fill();
      const q = pos(st.t * TAU), q2 = pos(st.t * TAU + 0.02); const vx = q2[0] - q[0], vy = q2[1] - q[1], vl = Math.hypot(vx, vy) || 1, E = solveE(TAU * st.t, e), v = Math.sqrt(2 / (1 - e * Math.cos(E)) - 1);
      path(ctx, [[q[0], q[1]], [q[0] + vx / vl * 26 * v, q[1] + vy / vl * 26 * v]], C.green, 2.2);
      dot(ctx, q[0], q[1], 6, C.blue, '#fff');
      label(ctx, 'teng vaqt oraliqlarida chizilgan sektorlar yuzasi teng', 12, H - 12, C.text, 'left', 10);
    }
  };

  /* ======================= M12. Galaktikalarni tasniflash (ML) ======================= */
  function galData(st, p) {
    const r = rng(st.seed), mid = [2.25, 2.7], S = p.sep, D = [];
    const mk = (mx, my, sx, sy, cls, n) => { for (let i = 0; i < n; i++) D.push({ x: mid[0] + S * (mx - mid[0]) + sx * gauss(r), y: mid[1] + S * (my - mid[1]) + sy * gauss(r), c: cls, tr: r() < 0.7 }); };
    mk(1.75, 2.35, 0.33, 0.22, 0, 220); mk(2.75, 3.05, 0.22, 0.2, 1, 220); st.D = D;
  }
  function knn(D, x, y, k) { const d = []; for (const q of D) if (q.tr) d.push([(q.x - x) ** 2 + ((q.y - y) * 1.2) ** 2, q.c]); d.sort((a, b) => a[0] - b[0]); let s = 0; for (let i = 0; i < k && i < d.length; i++) s += d[i][1]; return s / Math.min(k, d.length); }
  function logreg(D) { let w0 = 0, w1 = 0, w2 = 0; const T = D.filter(q => q.tr), mx = 2.25, my = 2.7; for (let it = 0; it < 400; it++) { let g0 = 0, g1 = 0, g2 = 0; T.forEach(q => { const z = w0 + w1 * (q.x - mx) + w2 * (q.y - my), pr = 1 / (1 + Math.exp(-z)), e = pr - q.c; g0 += e; g1 += e * (q.x - mx); g2 += e * (q.y - my); }); const n = T.length; w0 -= 0.5 * g0 / n; w1 -= 0.5 * g1 / n * 4; w2 -= 0.5 * g2 / n * 4; } return (x, y) => 1 / (1 + Math.exp(-(w0 + w1 * (x - mx) + w2 * (y - my)))); }
  SIMS.mlgal = {
    title: 'Galaktikalarni tasniflash: k-NN, logistik regressiya, k-means', sub: 'belgilar: u − r rang va konsentratsiya indeksi C',
    controls: [
      { k: 'alg', type: 'select', label: 'Algoritm', options: ['k-eng yaqin qo‘shni (k-NN) — nazoratli', 'Logistik regressiya — nazoratli', 'k-means klasterlash — nazoratsiz'], val: 0 },
      { k: 'k', label: 'k-NN: qo‘shnilar soni k', min: 1, max: 41, step: 2, val: 7 },
      { k: 'K', label: 'k-means: klasterlar soni K', min: 2, max: 5, step: 1, val: 2 },
      { k: 'sep', label: 'Sinflar ajralganligi', min: 0.3, max: 1.4, step: 0.05, val: 1 }
    ],
    buttons: [{ act: 'step', label: 'k-means: 1 qadam' }, { act: 'run', label: 'k-means: yakunigacha', primary: true }, { act: 'new', label: 'Yangi namuna' }],
    note: 'Ko‘k — spiral (yosh yulduzlar, kichik C), qizg‘ish — elliptik galaktikalar. Test to‘plami (30 %) o‘qitishda ishlatilmaydi.',
    init(st, p) { st.seed = 5; galData(st, p); st.cent = null; st.iter = 0; },
    compute(st, p, ch) {
      if (ch === 'sep') galData(st, p);
      if (ch === 'K' || ch === 'sep' || ch === 'alg' || !st.cent) { const r = rng(st.seed + p.K); st.cent = []; const pts = st.D; st.cent.push([pts[(r() * pts.length) | 0].x, pts[(r() * pts.length) | 0].y]); while (st.cent.length < p.K) { const d2 = pts.map(q => Math.min(...st.cent.map(c => (q.x - c[0]) ** 2 + (q.y - c[1]) ** 2))); const s = d2.reduce((a, b) => a + b, 0); let u = r() * s, i = 0; while (u > d2[i] && i < d2.length - 1) { u -= d2[i]; i++; } st.cent.push([pts[i].x, pts[i].y]); } st.iter = 0; SIMS.mlgal.assign(st); }
      if (+p.alg === 1) st.lr = logreg(st.D);
      const pred = q => (+p.alg === 0 ? (knn(st.D, q.x, q.y, p.k) > 0.5 ? 1 : 0) : +p.alg === 1 ? (st.lr(q.x, q.y) > 0.5 ? 1 : 0) : q.cl);
      let tp = 0, fp = 0, fn = 0, tn = 0;
      if (+p.alg === 2) { const map = {}; for (let c = 0; c < p.K; c++) { const m = st.D.filter(q => q.cl === c); map[c] = m.filter(q => q.c === 1).length > m.length / 2 ? 1 : 0; } st.D.forEach(q => { q.pr = map[q.cl]; }); } else st.D.forEach(q => { if (!q.tr) q.pr = pred(q); });
      st.D.forEach(q => { if (+p.alg !== 2 && q.tr) return; if (q.pr === 1 && q.c === 1) tp++; else if (q.pr === 1) fp++; else if (q.c === 1) fn++; else tn++; });
      st.cm = [tp, fp, fn, tn];
    },
    assign(st) { st.D.forEach(q => { let b = 0, bd = 1e9; st.cent.forEach((c, i) => { const d = (q.x - c[0]) ** 2 + (q.y - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); q.cl = b; }); st.J = st.D.reduce((s, q) => s + (q.x - st.cent[q.cl][0]) ** 2 + (q.y - st.cent[q.cl][1]) ** 2, 0); },
    action(st, p, act, sim) {
      if (act === 'new') { st.seed += 17; galData(st, p); st.cent = null; }
      if (act === 'step' || act === 'run') {
        if (+p.alg !== 2) { p.alg = 2; const el = sim.box.querySelector('[data-k="alg"]'); if (el) el.selectedIndex = 2; }
        const n = act === 'run' ? 50 : 1;
        for (let it = 0; it < n; it++) { SIMS.mlgal.assign(st); const old = JSON.stringify(st.cent); st.cent = st.cent.map((c, i) => { const m = st.D.filter(q => q.cl === i); return m.length ? [m.reduce((s, q) => s + q.x, 0) / m.length, m.reduce((s, q) => s + q.y, 0) / m.length] : c; }); st.iter++; SIMS.mlgal.assign(st); if (JSON.stringify(st.cent) === old) break; }
      }
    },
    readout(st, p) {
      const [tp, fp, fn, tn] = st.cm, n = tp + fp + fn + tn, acc = (tp + tn) / n, pr = tp / (tp + fp), rc = tp / (tp + fn), f1 = 2 * pr * rc / (pr + rc);
      const base = +p.alg === 2 ? [['k-means iteratsiyasi', String(st.iter)], ['Inersiya J = Σ‖x − μ‖²', fmt(st.J, 2)]] : [['O‘qitish / test', `${st.D.filter(q => q.tr).length} / ${st.D.filter(q => !q.tr).length}`]];
      return [...base, ['Aniqlik (accuracy)', fmt(acc, 3)], ['Precision (elliptik)', fmt(pr, 3)], ['Recall (elliptik)', fmt(rc, 3)], ['F1-o‘lchov', fmt(f1, 3)], ['Xatoliklar matritsasi TP/FP/FN/TN', `${tp}/${fp}/${fn}/${tn}`]];
    },
    draw(ctx, W, H, st, p) {
      const F = frame(ctx, W, H, { x0: 0.6, x1: 3.9, y0: 1.6, y1: 3.8, xl: 'u − r rang (mag)', yl: 'konsentratsiya indeksi C = R₉₀/R₅₀' });
      const alg = +p.alg;
      if (alg < 2) { const nx = 66, ny = 40; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = 0.6 + 3.3 * (i + 0.5) / nx, y = 1.6 + 2.2 * (j + 0.5) / ny, v = alg === 0 ? knn(st.D, x, y, p.k) : st.lr(x, y); ctx.fillStyle = v > 0.5 ? `rgba(251,113,133,${0.08 + 0.18 * (v - 0.5) * 2})` : `rgba(96,165,250,${0.08 + 0.18 * (0.5 - v) * 2})`; const x0 = F.px(0.6 + 3.3 * i / nx), x1 = F.px(0.6 + 3.3 * (i + 1) / nx), y0 = F.py(1.6 + 2.2 * (j + 1) / ny), y1 = F.py(1.6 + 2.2 * j / ny); ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); } }
      F.clip();
      const KC = ['#60a5fa', '#fb7185', '#34d399', '#fbbf24', '#a78bfa'];
      st.D.forEach(q => { const col = alg === 2 ? KC[q.cl] : (q.c ? '#fb7185' : '#60a5fa'); ctx.beginPath(); ctx.arc(F.px(q.x), F.py(q.y), q.tr ? 2.6 : 3.4, 0, TAU); if (q.tr || alg === 2) { ctx.fillStyle = col; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(); if (q.pr !== q.c) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(F.px(q.x) - 4, F.py(q.y) - 4); ctx.lineTo(F.px(q.x) + 4, F.py(q.y) + 4); ctx.stroke(); } } });
      if (alg === 2 && st.cent) st.cent.forEach((c, i) => { dot(ctx, F.px(c[0]), F.py(c[1]), 8, KC[i], '#fff'); });
      F.unclip();
      legend(ctx, alg === 2 ? [['klaster markazlari (oq chegarali)', '#e2e8f0']] : [['spiral (0)', '#60a5fa'], ['elliptik (1)', '#fb7185'], ['○ test, ● o‘qitish, × xato', '#e2e8f0']], F.P.l + 12, F.P.t + 18);
    }
  };

  /* ======================= M13. Monte-Karlo: parallaksdan masofa ======================= */
  SIMS.mcdist = {
    title: 'Monte-Karlo: parallaks xatosining masofaga ta’siri', sub: 'd = 1000/ϖ · N ta tasodifiy tajriba',
    controls: [
      { k: 'plx', label: 'Parallaks ϖ, mas', min: 1, max: 20, step: 0.1, val: 10 },
      { k: 'sp', label: 'Parallaks xatosi σϖ, mas', min: 0.1, max: 6, step: 0.05, val: 2 },
      { k: 'lN', label: 'Tajribalar soni log₁₀ N', min: 2, max: 5.3, step: 0.1, val: 4, f: v => String(Math.round(10 ** v)) }
    ],
    buttons: [{ act: 'new', label: 'Qayta tanlash (yangi seed)' }],
    note: 'σϖ/ϖ > 0,1–0,2 bo‘lsa 1/ϖ siljigan va asimmetrik baho beradi; Gaia uchun Bayes yondashuvi tavsiya etiladi (Bailer-Jones va boshq.).',
    init(st) { st.seed = 1; },
    action(st, p, act) { if (act === 'new') st.seed++; },
    compute(st, p) {
      const r = rng(st.seed * 7919), N = Math.round(10 ** p.lN), d = []; let neg = 0;
      for (let i = 0; i < N; i++) { const w = p.plx + p.sp * gauss(r); if (w <= 0) { neg++; continue; } d.push(1000 / w); }
      d.sort((a, b) => a - b); const q = f => d[clamp(Math.floor(f * (d.length - 1)), 0, d.length - 1)];
      st.d = d; st.neg = neg; st.N = N; st.mean = d.reduce((a, b) => a + b, 0) / d.length; st.med = q(0.5); st.q16 = q(0.16); st.q84 = q(0.84);
      st.d0 = 1000 / p.plx; st.sd0 = st.d0 * p.sp / p.plx;
    },
    readout: (st, p) => [['Nisbiy xato f = σϖ/ϖ', fmt(p.sp / p.plx, 3)], ['Oddiy baho 1000/ϖ ± σ', `${fmt(st.d0, 1)} ± ${fmt(st.sd0, 1)} pk`], ['MC o‘rtacha qiymat', `${fmt(st.mean, 1)} pk`], ['MC mediana', `${fmt(st.med, 1)} pk`], ['16–84 % oralig‘i', `${fmt(st.q16, 1)} – ${fmt(st.q84, 1)} pk`], ['Manfiy ϖ ulushi', `${fmt(100 * st.neg / st.N, 2)} %`]],
    draw(ctx, W, H, st, p) {
      const xmax = Math.min(st.d0 * 3.2, 3000), bins = 80, h = new Array(bins).fill(0);
      st.d.forEach(v => { const b = Math.floor(v / xmax * bins); if (b >= 0 && b < bins) h[b]++; });
      const bw = xmax / bins, dens = h.map(c => c / (st.N * bw)), ymax = Math.max(...dens, 1e-9) * 1.15;
      const F = frame(ctx, W, H, { x0: 0, x1: xmax, y0: 0, y1: ymax, xl: 'masofa d (pk)', yl: 'ehtimollik zichligi', fy: v => sci(v, 1) });
      dens.forEach((v, b) => { ctx.fillStyle = '#22d3ee77'; const x0 = F.px(b * bw), x1 = F.px((b + 1) * bw); ctx.fillRect(x0 + 0.5, F.py(v), x1 - x0 - 1, F.py(0) - F.py(v)); });
      F.clip();
      const g = []; for (let i = 0; i <= 300; i++) { const x = xmax * i / 300; g.push([F.px(x), F.py(Math.exp(-0.5 * ((x - st.d0) / st.sd0) ** 2) / (st.sd0 * Math.sqrt(TAU)))]); } path(ctx, g, C.amber, 2, [6, 4]);
      [[st.d0, C.amber, '1000/ϖ'], [st.med, C.green, 'mediana'], [st.mean, C.pink, 'o‘rtacha']].forEach(([x, c, t], k) => { path(ctx, [[F.px(x), F.P.t], [F.px(x), F.P.t + F.ih]], c, 1.6); label(ctx, t, F.px(x) + 4, F.P.t + 14 + k * 14, c, 'left', 10); });
      F.unclip();
      legend(ctx, [['MC gistogramma', '#22d3ee'], ['chiziqli xato tarqalishi (Gauss)', C.amber, [6, 4]]], F.P.l + F.iw - 280, F.P.t + F.ih - 30);
    }
  };

  /* ======================= M13. MCMC: Metropolis–Hastings ======================= */
  SIMS.mcmc = {
    title: 'MCMC (Metropolis–Hastings): sefeidlar davr–yorqinlik bog‘lanishi', sub: 'M_V = a·(log P − 1) + b · tekis prior', animate: true,
    controls: [
      { k: 'ls', label: 'Taklif qadami log₁₀ s', min: -2.5, max: 0, step: 0.05, val: -1.2, f: v => fmt(10 ** v, 3) },
      { k: 'lN', label: 'Zanjir uzunligi log₁₀ N', min: 2.5, max: 4.5, step: 0.1, val: 3.7, f: v => String(Math.round(10 ** v)) },
      { k: 'sig', label: 'Kuzatuv xatosi σ, mag', min: 0.05, max: 0.5, step: 0.01, val: 0.15 }
    ],
    buttons: [{ act: 'restart', label: 'Zanjirni qayta boshlash', primary: true }],
    note: 'Haqiqiy qiymatlar (Benedict va boshq. 2007): a = −2,43, b = −4,05. Qabul qilish ulushi ≈ 0,2–0,5 bo‘lgani ma’qul; dastlabki 10 % «qizish» (burn-in) tashlanadi.',
    init(st, p) { const r = rng(42); st.x = []; st.y = []; for (let i = 0; i < 24; i++) { const lp = 0.4 + 1.4 * r(); st.x.push(lp); st.y.push(-2.43 * (lp - 1) - 4.05 + p.sig * gauss(r)); } SIMS.mcmc.restart(st, p); },
    restart(st) { st.r = rng(Date.now() & 0xffff); st.cur = [0, 0]; st.lp = SIMS.mcmc.logp(st, st.cur); st.ch = []; st.acc = 0; },
    logp(st, q) { let s = 0; for (let i = 0; i < st.x.length; i++) s += ((st.y[i] - q[0] * (st.x[i] - 1) - q[1]) / st.sig) ** 2; return -0.5 * s; },
    compute(st, p, ch) { st.sig = p.sig; if (ch === 'sig') SIMS.mcmc.init(st, p); else if (ch === 'ls' || ch === 'restart') SIMS.mcmc.restart(st, p); st.N = Math.round(10 ** p.lN); },
    action(st, p, act) { if (act === 'restart') SIMS.mcmc.restart(st, p); },
    step(st, p) {
      const s = 10 ** p.ls;
      for (let k = 0; k < 60 && st.ch.length < st.N; k++) { const q = [st.cur[0] + s * gauss(st.r), st.cur[1] + s * gauss(st.r)], lq = SIMS.mcmc.logp(st, q); if (Math.log(st.r()) < lq - st.lp) { st.cur = q; st.lp = lq; st.acc++; } st.ch.push(st.cur.slice()); }
    },
    stats(st) { const b = Math.floor(st.ch.length * 0.1), c = st.ch.slice(b); if (c.length < 5) return null; const m = [0, 1].map(j => c.reduce((s, q) => s + q[j], 0) / c.length); const sd = [0, 1].map(j => Math.sqrt(c.reduce((s, q) => s + (q[j] - m[j]) ** 2, 0) / (c.length - 1))); return { m, sd }; },
    readout(st) { const S = SIMS.mcmc.stats(st); return [['Qadamlar', `${st.ch.length} / ${st.N}`], ['Qabul qilish ulushi', fmt(st.acc / Math.max(st.ch.length, 1), 3)], ['a (qiyalik)', S ? `${fmt(S.m[0], 3)} ± ${fmt(S.sd[0], 3)}` : '—'], ['b (M_V, log P = 1)', S ? `${fmt(S.m[1], 3)} ± ${fmt(S.sd[1], 3)}` : '—'], ['Haqiqiy a, b', '−2,43; −4,05']]; },
    draw(ctx, W, H, st) {
      const S = SIMS.mcmc.stats(st), lw = W * 0.5;
      const F = frame(ctx, W, H, { x0: 0.3, x1: 1.9, y0: -0.8, y1: -7.6, xl: 'log₁₀ P (sutka)', yl: 'M_V (mag)', pad: { r: W - lw + 10 } });
      F.clip();
      if (st.ch.length > 50) { const r = rng(3); for (let k = 0; k < 25; k++) { const q = st.ch[Math.floor(st.ch.length * (0.1 + 0.9 * r()))]; path(ctx, [[F.px(0.3), F.py(q[0] * (0.3 - 1) + q[1])], [F.px(1.9), F.py(q[0] * (1.9 - 1) + q[1])]], '#a78bfa33', 1); } }
      path(ctx, [[F.px(0.3), F.py(-2.43 * (0.3 - 1) - 4.05)], [F.px(1.9), F.py(-2.43 * (1.9 - 1) - 4.05)]], C.amber, 1.6, [6, 4]);
      st.x.forEach((x, i) => { path(ctx, [[F.px(x), F.py(st.y[i] - st.sig)], [F.px(x), F.py(st.y[i] + st.sig)]], '#22d3ee66', 1); dot(ctx, F.px(x), F.py(st.y[i]), 3, C.cyan); });
      F.unclip();
      const G = frame(ctx, W, H, { x0: -3.2, x1: -1.6, y0: -4.5, y1: -3.6, xl: 'a', yl: 'b', pad: { l: lw + 46 } });
      G.clip(); const n = st.ch.length, stp = Math.max(1, Math.floor(n / 3000));
      for (let i = 0; i < n; i += stp) { const q = st.ch[i]; ctx.fillStyle = i < n * 0.1 ? '#fb718566' : '#22d3ee55'; ctx.fillRect(G.px(q[0]) - 1, G.py(q[1]) - 1, 2, 2); }
      if (n) { const q = st.ch[n - 1]; dot(ctx, G.px(q[0]), G.py(q[1]), 4, '#fff'); }
      dot(ctx, G.px(-2.43), G.py(-4.05), 5, C.amber, '#000');
      if (S) { ctx.strokeStyle = C.green; ctx.beginPath(); ctx.ellipse(G.px(S.m[0]), G.py(S.m[1]), Math.abs(G.px(S.m[0] + 2 * S.sd[0]) - G.px(S.m[0])), Math.abs(G.py(S.m[1] + 2 * S.sd[1]) - G.py(S.m[1])), 0, 0, TAU); ctx.stroke(); }
      G.unclip(); label(ctx, 'zanjir: qizil — burn-in, havorang — posterior', lw + 50, H - 46, C.text, 'left', 10);
    }
  };

  /* ======================= M14. ADQL / SQL so'rov konstruktori ======================= */
  const METH = ['Barchasi', 'Transit', 'Radial Velocity', 'Microlensing', 'Imaging', 'Transit Timing Variations'];
  const ORD = [['sy_dist', 'ASC', 9, 1], ['pl_rade', 'DESC', 5, -1], ['pl_orbper', 'ASC', 4, 1], ['disc_year', 'DESC', 3, -1], ['pl_eqt', 'DESC', 7, -1]];
  SIMS.adql = {
    title: 'ADQL so‘rov konstruktori: NASA Exoplanet Archive', sub: 'TAP · pscomppars jadvali (700 ta sayyoralik namuna)',
    controls: [
      { k: 'm', type: 'select', label: 'discoverymethod (kashf usuli)', options: METH, val: 1 },
      { k: 'r0', label: 'pl_rade ≥ (Yer radiusida)', min: 0.3, max: 10, step: 0.1, val: 0.8 },
      { k: 'r1', label: 'pl_rade ≤ (Yer radiusida)', min: 0.5, max: 30, step: 0.1, val: 1.6 },
      { k: 'lp', label: 'pl_orbper ≤ (sutka), log₁₀', min: 0, max: 4, step: 0.05, val: 2.6, f: v => fmt(10 ** v, 1) },
      { k: 'ld', label: 'sy_dist ≤ (pk), log₁₀', min: 0.7, max: 3.7, step: 0.05, val: 3.7, f: v => fmt(10 ** v, 0) },
      { k: 'y0', label: 'disc_year ≥', min: 1992, max: 2026, step: 1, val: 2010, f: v => String(v) },
      { k: 'o', type: 'select', label: 'ORDER BY', options: ['sy_dist ASC (eng yaqin)', 'pl_rade DESC (eng katta)', 'pl_orbper ASC (eng qisqa davr)', 'disc_year DESC (eng yangi)', 'pl_eqt DESC (eng issiq)'], val: 0 },
      { k: 'top', label: 'TOP N', min: 5, max: 40, step: 1, val: 12 }
    ],
    note: 'Konstruktor haqiqiy ADQL so‘rovini yozadi; uni Astroquery yoki TAP orqali to‘liq arxivga yuborish mumkin. Bu yerda so‘rov 700 ta sayyoradan iborat namunada bajariladi.',
    compute(st, p) {
      const X = (window.ASTRO_DATA && window.ASTRO_DATA.exo) || []; st.X = X;
      const m = +p.m, P1 = 10 ** p.lp, D1 = 10 ** p.ld, [col, dir, ix, sg] = ORD[+p.o];
      const ok = r => (m === 0 || r[2] === METH[m]) && r[5] >= p.r0 && r[5] <= p.r1 && r[4] <= P1 && r[9] <= D1 && r[3] >= p.y0;
      st.hit = X.filter(ok); const key = r => (r[ix] === null ? (sg > 0 ? 1e99 : -1e99) : r[ix]);
      st.res = st.hit.slice().sort((a, b) => sg * (key(a) - key(b))).slice(0, p.top);
      const w = [m ? `discoverymethod = '${METH[m]}'` : null, `pl_rade BETWEEN ${p.r0.toFixed(1)} AND ${p.r1.toFixed(1)}`, `pl_orbper <= ${P1.toFixed(1)}`, `sy_dist <= ${D1.toFixed(0)}`, `disc_year >= ${p.y0}`].filter(Boolean);
      st.q = `SELECT TOP ${p.top} pl_name, hostname, discoverymethod, disc_year,\n       pl_orbper, pl_rade, pl_bmasse, pl_eqt, st_teff, sy_dist\nFROM pscomppars\nWHERE ${w.join('\n  AND ')}\nORDER BY ${col} ${dir}`;
    },
    readout(st) { const r = st.hit.map(q => q[5]).sort((a, b) => a - b); return [['Shartga mos qatorlar', `${st.hit.length} / ${st.X.length}`], ['Radius medianasi', r.length ? `${fmt(r[r.length >> 1], 2)} R⊕` : '—'], ['Eng yaqin tizim', st.hit.length ? st.hit.reduce((a, b) => (a[9] < b[9] ? a : b))[1] : '—'], ['Arxivdagi jami sayyoralar', String((window.ASTRO_DATA && window.ASTRO_DATA.exoMeta && window.ASTRO_DATA.exoMeta.n_total) || '—')]]; },
    extra(st, p, el) {
      const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const rows = st.res.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[2])}</td><td>${r[3]}</td><td>${fmt(r[4], 3)}</td><td>${fmt(r[5], 2)}</td><td>${r[6] === null ? '—' : fmt(r[6], 1)}</td><td>${r[7] === null ? '—' : r[7]}</td><td>${r[8]}</td><td>${fmt(r[9], 1)}</td></tr>`).join('');
      el.innerHTML = `<pre class="adql notranslate" translate="no">${esc(st.q)}</pre><div class="sim-table notranslate" translate="no"><table><thead><tr><th>pl_name</th><th>usul</th><th>yil</th><th>P, sut</th><th>R, R⊕</th><th>M, M⊕</th><th>T_eq, K</th><th>T*, K</th><th>d, pk</th></tr></thead><tbody>${rows || '<tr><td colspan="9">Natija yo‘q — shartlarni yumshating</td></tr>'}</tbody></table></div>`;
    },
    draw(ctx, W, H, st) {
      const F = frame(ctx, W, H, { x0: 0.2, x1: 2e4, y0: 0.3, y1: 30, logx: true, logy: true, xl: 'orbital davr P (sutka)', yl: 'radius (R⊕)' });
      F.clip(); const top = new Set(st.res);
      st.X.forEach(r => dot(ctx, F.px(Math.max(r[4], 0.21)), F.py(clamp(r[5], 0.31, 29)), 1.6, '#47556999'));
      st.hit.forEach(r => dot(ctx, F.px(Math.max(r[4], 0.21)), F.py(clamp(r[5], 0.31, 29)), 2.4, C.cyan));
      top.forEach(r => dot(ctx, F.px(Math.max(r[4], 0.21)), F.py(clamp(r[5], 0.31, 29)), 4, C.amber, '#000'));
      [[1, 'Yer'], [3.9, 'Neptun'], [11.2, 'Yupiter']].forEach(([r, n]) => { path(ctx, [[F.P.l, F.py(r)], [F.P.l + F.iw, F.py(r)]], '#64748b66', 1, [3, 5]); label(ctx, n, F.P.l + F.iw - 4, F.py(r) - 4, C.dim, 'right', 10); });
      F.unclip(); legend(ctx, [['barcha (namuna)', C.dim], ['WHERE shartiga mos', C.cyan], ['TOP N natija', C.amber]], F.P.l + 10, F.P.t + 18);
    }
  };

  /* ======================= M15. Parallel hisoblash: Amdal va Gustafson ======================= */
  SIMS.scaling = {
    title: 'Parallel tezlanish: Amdal va Gustafson qonunlari', sub: 'S(N) · samaradorlik E = S/N',
    controls: [
      { k: 'p', label: 'Parallellashadigan ulush p', min: 0.5, max: 0.999, step: 0.001, val: 0.95, f: v => fmt(v, 3) },
      { k: 'lN', label: 'Protsessorlar soni log₂ N', min: 0, max: 14, step: 1, val: 6, f: v => String(2 ** v) },
      { k: 'c', label: 'Aloqa (kommunikatsiya) xarajati c', min: 0, max: 0.02, step: 0.0005, val: 0.002, f: v => fmt(v, 4) }
    ],
    note: 'Amdal: S = 1/[(1 − p) + p/N] (masala o‘lchami o‘zgarmas). Gustafson: S = (1 − p) + pN (masala N bilan o‘sadi). Aloqa xarajati: + c·log₂N.',
    compute(st, p) { const N = 2 ** p.lN; st.N = N; st.SA = 1 / ((1 - p.p) + p.p / N); st.SG = (1 - p.p) + p.p * N; st.SC = 1 / ((1 - p.p) + p.p / N + p.c * Math.log2(Math.max(N, 1))); st.Smax = 1 / (1 - p.p); st.Nh = (2 - p.p) / (1 - p.p); },
    readout: st => [['N', String(st.N)], ['Amdal tezlanishi S_A', fmt(st.SA, 2)], ['Samaradorlik E = S_A/N', `${fmt(100 * st.SA / st.N, 1)} %`], ['Aloqa bilan S_c', fmt(st.SC, 2)], ['Gustafson S_G', fmt(st.SG, 1)], ['Chegara S_max = 1/(1 − p)', fmt(st.Smax, 1)], ['E = 50 % bo‘ladigan N', fmt(st.Nh, 1)]],
    draw(ctx, W, H, st, p) {
      const F = frame(ctx, W, H, { x0: 1, x1: 16384, y0: 1, y1: 16384, logx: true, logy: true, xl: 'protsessorlar soni N', yl: 'tezlanish S' });
      F.clip(); const cur = (f, col, w, dash) => { const pts = []; for (let i = 0; i <= 140; i++) { const N = 2 ** (14 * i / 140); pts.push([F.px(N), F.py(Math.max(f(N), 1))]); } path(ctx, pts, col, w, dash); };
      cur(N => N, '#64748b', 1.2, [4, 4]); cur(N => (1 - p.p) + p.p * N, C.green, 2); cur(N => 1 / ((1 - p.p) + p.p / N), C.cyan, 2.4); cur(N => 1 / ((1 - p.p) + p.p / N + p.c * Math.log2(N)), C.pink, 2);
      path(ctx, [[F.P.l, F.py(st.Smax)], [F.P.l + F.iw, F.py(st.Smax)]], '#22d3ee55', 1, [2, 4]);
      path(ctx, [[F.px(st.N), F.P.t], [F.px(st.N), F.P.t + F.ih]], C.violet, 1.4);
      dot(ctx, F.px(st.N), F.py(st.SA), 5, C.cyan, '#fff'); dot(ctx, F.px(st.N), F.py(st.SC), 5, C.pink, '#fff'); dot(ctx, F.px(st.N), F.py(st.SG), 5, C.green, '#fff');
      F.unclip();
      legend(ctx, [['ideal S = N', '#64748b', [4, 4]], ['Gustafson', C.green], ['Amdal', C.cyan], ['Amdal + aloqa xarajati', C.pink]], F.P.l + 12, F.P.t + 18);
    }
  };
})();

/* ======================= A15. Sun'iy yo'ldosh: yer ustidagi izi va kuzatuvchidan ko'rinishi ======================= */
(() => {
  'use strict';
  const SIMS = window.AKU_SIMS, U = window.AKU_SIM_UTIL; if (!U) return;
  const { fmt, path, dot, label, legend, C, TAU, D2R } = U;
  const MUE = 398600.4418, RE = 6378.137, TSID = 86164.0905, WE = TAU / TSID, QLAT = 40.53 * D2R, QLON = 70.94 * D2R;
  const LAND = [
    [[-17, 15], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -15], [35, -25], [20, -35], [12, -18], [9, 4], [-8, 4], [-17, 15]],
    [[-10, 36], [-9, 43], [-2, 48], [5, 52], [10, 55], [5, 58], [12, 60], [25, 70], [40, 67], [60, 70], [80, 73], [105, 78], [140, 72], [180, 68], [180, 62], [160, 60], [140, 50], [130, 42], [122, 40], [121, 30], [110, 20], [105, 10], [100, 13], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [50, 30], [48, 29], [55, 26], [57, 22], [52, 17], [44, 12], [35, 28], [35, 32], [28, 36], [27, 40], [20, 40], [15, 38], [12, 44], [5, 43], [-1, 37], [-10, 36]],
    [[-168, 66], [-140, 70], [-95, 72], [-80, 73], [-62, 60], [-55, 50], [-66, 44], [-75, 35], [-81, 25], [-97, 26], [-97, 18], [-87, 16], [-83, 9], [-78, 8], [-92, 15], [-105, 20], [-112, 30], [-118, 34], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60], [-168, 66]],
    [[-78, 8], [-60, 10], [-50, 0], [-35, -5], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-73, -37], [-71, -18], [-81, -5], [-78, 8]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [115, -34], [114, -22]],
    [[-50, 60], [-43, 60], [-20, 70], [-20, 82], [-60, 82], [-72, 77], [-55, 68], [-50, 60]]
  ];
  SIMS.sputnik = {
    title: 'Sun’iy yo‘ldosh: yer ustidagi izi va Qo‘qondan ko‘rinishi', sub: 'aylana orbita · Yer aylanishi hisobga olingan', animate: true,
    controls: [
      { k: 'lh', label: 'Balandlik log₁₀(h/km)', min: 2.3, max: 4.56, step: 0.005, val: 2.623, f: v => `${Math.round(10 ** v)} km` },
      { k: 'inc', label: 'Orbita og‘ishi i, °', min: 0, max: 100, step: 0.5, val: 51.5 },
      { k: 'raan', label: 'Ko‘tariluvchi tugun uzunlamasi Ω, °', min: 0, max: 360, step: 1, val: 30 },
      { k: 'sp', label: 'Tezlik (daqiqa/sekund)', min: 1, max: 120, step: 1, val: 20 },
      { k: 'elmin', label: 'Minimal balandlik burchagi, °', min: 0, max: 30, step: 1, val: 10 }
    ],
    note: 'Sxematik xarita. a = R⊕ + h, T = 2π√(a³/μ⊕); har aylanishda iz Yer aylanishi hisobiga g‘arbga Δλ = 360°·T/T_sid siljiydi.',
    init(st) { st.t = 0; st.trail = []; st.tvis = 0; },
    compute(st, p, ch) { const a = RE + 10 ** p.lh; st.a = a; st.T = TAU * Math.sqrt(a ** 3 / MUE); st.v = Math.sqrt(MUE / a); st.n = TAU / st.T; if (ch && !['sp', 'elmin', 'init'].includes(ch)) { st.t = 0; st.trail = []; st.tvis = 0; } st.cur = SIMS.sputnik.pos(st, p, st.t); },
    pos(st, p, t) {
      const u = st.n * t, i = p.inc * D2R, Om = p.raan * D2R;
      const x = st.a * (Math.cos(Om) * Math.cos(u) - Math.sin(Om) * Math.sin(u) * Math.cos(i));
      const y = st.a * (Math.sin(Om) * Math.cos(u) + Math.cos(Om) * Math.sin(u) * Math.cos(i));
      const z = st.a * Math.sin(u) * Math.sin(i);
      const th = WE * t, xe = x * Math.cos(th) + y * Math.sin(th), ye = -x * Math.sin(th) + y * Math.cos(th);
      const ox = RE * Math.cos(QLAT) * Math.cos(QLON), oy = RE * Math.cos(QLAT) * Math.sin(QLON), oz = RE * Math.sin(QLAT);
      const rx = xe - ox, ry = ye - oy, rz = z - oz, rr = Math.hypot(rx, ry, rz);
      const el = Math.asin((rx * Math.cos(QLAT) * Math.cos(QLON) + ry * Math.cos(QLAT) * Math.sin(QLON) + rz * Math.sin(QLAT)) / rr);
      return { lat: Math.asin(z / st.a), lon: Math.atan2(ye, xe), el, rr };
    },
    step(st, p, dt) { const ds = dt * p.sp * 60; st.t += ds; const q = SIMS.sputnik.pos(st, p, st.t); st.cur = q; st.trail.push([q.lon, q.lat, q.el > p.elmin * D2R]); if (st.trail.length > 1800) st.trail.shift(); if (q.el > p.elmin * D2R) st.tvis += ds; },
    readout(st, p) {
      const q = st.cur; const dl = 360 * st.T / TSID;
      return [['Orbita radiusi a', `${fmt(st.a, 0)} km`], ['Davr T', `${fmt(st.T / 60, 1)} daqiqa`], ['Orbital tezlik v', `${fmt(st.v, 2)} km/s`], ['Sutkada aylanishlar', fmt(TSID / st.T, 2)], ['Iz siljishi (har aylanishda)', `${fmt(dl, 1)}° g‘arbga`], ['Joriy kenglik; uzunlik', `${fmt(q.lat / D2R, 1)}°; ${fmt(q.lon / D2R, 1)}°`], ['Qo‘qondan balandlik burchagi', `${fmt(q.el / D2R, 1)}°`], ['Ko‘rinish vaqti (jami)', `${fmt(st.tvis / 60, 1)} daqiqa`]];
    },
    draw(ctx, W, H, st, p) {
      const X = lo => (lo / D2R + 180) / 360 * W, Y = la => (90 - la / D2R) / 180 * H, Xd = lo => (lo + 180) / 360 * W, Yd = la => (90 - la) / 180 * H;
      ctx.fillStyle = '#071226'; ctx.fillRect(0, 0, W, H);
      LAND.forEach(poly => { ctx.beginPath(); poly.forEach(([lo, la], k) => (k ? ctx.lineTo(Xd(lo), Yd(la)) : ctx.moveTo(Xd(lo), Yd(la)))); ctx.closePath(); ctx.fillStyle = '#16304d'; ctx.fill(); ctx.strokeStyle = '#1f4a73'; ctx.stroke(); });
      ctx.fillStyle = '#16304d'; ctx.fillRect(0, Yd(-70), W, H - Yd(-70));
      ctx.strokeStyle = '#1b2740'; for (let lo = -150; lo <= 150; lo += 30) { ctx.beginPath(); ctx.moveTo(Xd(lo), 0); ctx.lineTo(Xd(lo), H); ctx.stroke(); } for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); ctx.moveTo(0, Yd(la)); ctx.lineTo(W, Yd(la)); ctx.stroke(); }
      const eps = p.elmin * D2R, lam = Math.acos(Math.min(1, RE * Math.cos(eps) / st.a)) - eps, circ = [];
      for (let k = 0; k <= 120; k++) { const th = TAU * k / 120, la2 = Math.asin(Math.sin(QLAT) * Math.cos(lam) + Math.cos(QLAT) * Math.sin(lam) * Math.cos(th)); let lo2 = QLON + Math.atan2(Math.sin(th) * Math.sin(lam) * Math.cos(QLAT), Math.cos(lam) - Math.sin(QLAT) * Math.sin(la2)); lo2 = ((lo2 + Math.PI) % TAU + TAU) % TAU - Math.PI; circ.push([X(lo2), Y(la2)]); }
      const cpts = []; circ.forEach((c, k) => { if (k && Math.abs(c[0] - circ[k - 1][0]) > W / 2) cpts.push([NaN, NaN]); cpts.push(c); }); path(ctx, cpts, '#fbbf24aa', 1.4, [5, 4]);
      let seg = [], vis = null; const flush = () => { if (seg.length > 1) path(ctx, seg, vis ? C.green : '#22d3eeaa', vis ? 2.4 : 1.4); seg = []; };
      st.trail.forEach(([lo, la, v], k) => { const q = [X(lo), Y(la)]; if (k && (Math.abs(q[0] - X(st.trail[k - 1][0])) > W / 2 || v !== vis)) { if (v !== vis && seg.length) seg.push(q); flush(); } vis = v; seg.push(q); }); flush();
      dot(ctx, X(QLON), Y(QLAT), 4.5, C.amber, '#000'); label(ctx, 'Qo‘qon', X(QLON) + 7, Y(QLAT) - 6, C.amber, 'left', 11);
      if (st.cur) dot(ctx, X(st.cur.lon), Y(st.cur.lat), 6, '#fff', C.cyan);
      legend(ctx, [['Qo‘qondan ko‘rinadigan qism', C.green], ['yer ustidagi iz', C.cyan], ['ko‘rinish chegarasi', C.amber, [5, 4]]], 12, H - 50);
    }
  };
})();

if (document.readyState === 'complete' && window.AKU_BOOT) window.AKU_BOOT();
