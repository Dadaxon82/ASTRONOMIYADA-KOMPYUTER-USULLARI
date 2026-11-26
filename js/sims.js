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
  const U = { fmt, sci, sup, frame, path, dot, label, legend, rng, gauss, clamp, bbColor, C, TAU, D2R, R2D, A, niceStep };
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
      + `<div class="card canvas-card"><div class="toolbar"><span>${esc(A(M.title))}</span><span class="stat">${esc(A(M.sub || 'model'))}</span></div><canvas role="img" aria-label="${esc(A(M.title))}"></canvas><div class="sim-extra"></div></div></div>`;
    const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), ro = box.querySelector('.readout'), extra = box.querySelector('.sim-extra');
    if (M.aspect) cv.style.aspectRatio = String(1 / M.aspect);
    const outs = {}; box.querySelectorAll('output[data-o]').forEach(o => { outs[o.dataset.o] = o; });
    const showOut = () => M.controls.forEach(c => { if (outs[c.k]) outs[c.k].textContent = c.f ? c.f(+p[c.k], p) : fmt(+p[c.k], (String(c.step).split('.')[1] || '').length); });
    let W = 0, H = 0;
    const size = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth || 600; H = cv.clientHeight || Math.round(W * (M.aspect || 0.62)); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const render = () => {
      size(); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#030712'; ctx.fillRect(0, 0, W, H);
      try { M.draw(ctx, W, H, st, p); } catch (e) { console.error(key, e); }
      if (M.readout) ro.innerHTML = M.readout(st, p).map(([a, b]) => `<span>${esc(A(a))}</span><b>${esc(b)}</b>`).join('');
      if (M.extra) M.extra(st, p, extra);
    };
    const recompute = (changed) => { if (M.compute) M.compute(st, p, changed); showOut(); render(); };
    const sim = { p, st, render, recompute, box };
    box.__sim = sim;
    box.addEventListener('input', e => { const k = e.target.dataset?.k; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; recompute(k); });
    box.addEventListener('change', e => { const k = e.target.dataset?.k; if (!k) return; p[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; recompute(k); });
    box.addEventListener('click', e => {
      const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
      if (act === 'reset') { M.controls.forEach(c => { p[c.k] = c.val; const el = box.querySelector(`[data-k="${c.k}"]`); if (!el) return; if (c.type === 'check') el.checked = !!c.val; else if (c.type === 'select') el.selectedIndex = c.val; else el.value = c.val; }); if (M.init) M.init(st, p); recompute('reset'); return; }
      if (M.action) { M.action(st, p, act, sim); recompute(act); }
    });
    if (M.init) M.init(st, p);
    if (M.compute) M.compute(st, p, 'init');
    showOut();
    let visible = false, raf = 0, last = 0;
    const loop = ts => { raf = 0; if (!visible || document.hidden) return; const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts; if (M.step) M.step(st, p, dt); render(); raf = requestAnimationFrame(loop); };
    const kick = () => { if (M.animate && visible && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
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
    title: 'Sonli hosila: kesish va yaxlitlash xatosi', sub: 'log₁₀|xato| — log₁₀ h',
    controls: [
      { k: 'fn', type: 'select', label: 'Funksiya va nuqta', options: ['f(x) = sin x, x₀ = 1', 'f(x) = eˣ, x₀ = 1', 'f(x) = √x, x₀ = 2'], val: 0 },
      { k: 'prec', type: 'select', label: 'Son formati (IEEE 754)', options: ['float64 — ikkilangan aniqlik', 'float32 — oddiy aniqlik'], val: 0 },
      { k: 'lh', label: 'Qadam log₁₀ h', min: -16, max: 0, step: 0.1, val: -5, f: v => fmt(v, 1) }
    ],
    note: 'Oldinga ayirma xatosi ~ h, markaziy ayirmaniki ~ h²; juda kichik h da yaxlitlash xatosi ε/h ustun keladi.',
    compute(st, p) {
      const F = [[Math.sin, Math.cos, 1], [Math.exp, Math.exp, 1], [Math.sqrt, x => 0.5 / Math.sqrt(x), 2]][p.fn];
      const R = +p.prec === 1 ? Math.fround : (v => v);
      const exact = F[1](F[2]);
      const err = (lh, central) => {
        const h = R(10 ** lh), x = R(F[2]);
        const d = central ? R(R(R(F[0](R(x + h))) - R(F[0](R(x - h)))) / R(2 * h)) : R(R(R(F[0](R(x + h))) - R(F[0](x))) / h);
        return Math.abs(d - exact);
      };
      st.curve = []; for (let i = 0; i <= 320; i++) { const lh = -16 + i * 0.05; st.curve.push([lh, err(lh, false), err(lh, true)]); }
      st.cur = [err(p.lh, false), err(p.lh, true)];
      st.eps = +p.prec === 1 ? 1.1920929e-7 : 2.220446049250313e-16;
    },
    readout: (st, p) => [['h', sci(10 ** p.lh)], ['Mashina epsiloni ε', sci(st.eps)], ['Xato (oldinga ayirma)', sci(st.cur[0])], ['Xato (markaziy ayirma)', sci(st.cur[1])], ['h_opt oldinga ≈ √ε', sci(Math.sqrt(st.eps))], ['h_opt markaziy ≈ ∛ε', sci(Math.cbrt(st.eps))]],
    draw(ctx, W, H, st, p) {
      const F = frame(ctx, W, H, { x0: -16, x1: 0, y0: -17, y1: 1, xl: 'log₁₀ h', yl: 'log₁₀ |xato|' });
      const lg = v => (v > 0 ? Math.max(Math.log10(v), -17) : -17);
      F.clip();
      path(ctx, st.curve.map(c => [F.px(c[0]), F.py(lg(c[1]))]), C.cyan, 2);
      path(ctx, st.curve.map(c => [F.px(c[0]), F.py(lg(c[2]))]), C.amber, 2);
      const he = Math.log10(Math.sqrt(st.eps)), hc = Math.log10(Math.cbrt(st.eps));
      path(ctx, [[F.px(he), F.P.t], [F.px(he), F.P.t + F.ih]], C.cyan + '66', 1, [4, 4]);
      path(ctx, [[F.px(hc), F.P.t], [F.px(hc), F.P.t + F.ih]], C.amber + '66', 1, [4, 4]);
      path(ctx, [[F.px(p.lh), F.P.t], [F.px(p.lh), F.P.t + F.ih]], C.violet, 1.5);
      dot(ctx, F.px(p.lh), F.py(lg(st.cur[0])), 5, C.cyan, '#fff'); dot(ctx, F.px(p.lh), F.py(lg(st.cur[1])), 5, C.amber, '#fff');
      F.unclip();
      legend(ctx, [['oldinga ayirma  ~h', C.cyan], ['markaziy ayirma ~h²', C.amber], ['tanlangan h', C.violet]], F.P.l + F.iw - 210, F.P.t + F.ih - 44);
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
    draw(ctx, W, H, st, p) {
      const D = st.D; if (!D.length) { label(ctx, 'Ma’lumot yuklanmadi (data/pleiades.js)', 20, 30, C.pink); return; }
      if (+p.view === 0) {
        const F = frame(ctx, W, H, { x0: -15, x1: 50, y0: -75, y1: 15, xl: 'μα* (mas/yil)', yl: 'μδ (mas/yil)' }); F.clip();
        D.forEach((r, i) => { if (!st.sel[i]) dot(ctx, F.px(r[0]), F.py(r[1]), 1.4, '#475569aa'); });
        D.forEach((r, i) => { if (st.sel[i]) dot(ctx, F.px(r[0]), F.py(r[1]), 2.2, C.cyan); });
        ctx.save(); ctx.strokeStyle = C.amber; ctx.setLineDash([5, 4]); ctx.beginPath();
        const cx = F.px(20), cy = F.py(-45.5), rx = Math.abs(F.px(20 + p.r) - cx), ry = Math.abs(F.py(-45.5 + p.r) - cy); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.restore();
        F.unclip(); label(ctx, 'Pleyadalar to‘dasi', F.px(22) + rx * 0.7, F.py(-45.5) - ry - 6, C.amber);
      } else if (+p.view === 1) {
        const F = frame(ctx, W, H, { x0: -0.3, x1: 3.3, y0: 2.5, y1: 15.2, invY: true, xl: 'BP − RP (mag)', yl: 'G (mag)' }); F.clip();
        D.forEach((r, i) => { if (!st.sel[i]) dot(ctx, F.px(r[4]), F.py(r[3]), 1.3, '#47556999'); });
        D.forEach((r, i) => { if (st.sel[i]) dot(ctx, F.px(r[4]), F.py(r[3]), 2.3, C.cyan); });
        F.unclip(); legend(ctx, [['a’zolar — bosh ketma-ketlik', C.cyan], ['maydon yulduzlari', C.dim]], F.P.l + 12, F.P.t + 18);
      } else {
        const F = frame(ctx, W, H, { x0: 0, x1: 14, y0: 0, y1: 1.05, xl: 'parallaks ϖ (mas)', yl: 'nisbiy soni' });
        const bins = 56, hA = new Array(bins).fill(0), hS = new Array(bins).fill(0);
        D.forEach((r, i) => { const b = Math.floor(r[2] / 0.25); if (b >= 0 && b < bins) { if (Math.hypot(r[0] - 20, r[1] + 45.5) < p.r) hA[b]++; if (st.sel[i]) hS[b]++; } });
        const mx = Math.max(...hA, 1);
        hA.forEach((v, b) => { ctx.fillStyle = '#47556988'; const x0 = F.px(b * 0.25), x1 = F.px(b * 0.25 + 0.25); ctx.fillRect(x0 + 1, F.py(v / mx), x1 - x0 - 2, F.py(0) - F.py(v / mx)); });
        hS.forEach((v, b) => { ctx.fillStyle = C.cyan; const x0 = F.px(b * 0.25), x1 = F.px(b * 0.25 + 0.25); ctx.fillRect(x0 + 1, F.py(v / mx), x1 - x0 - 2, F.py(0) - F.py(v / mx)); });
        path(ctx, [[F.px(p.p0), F.P.t], [F.px(p.p0), F.P.t + F.ih]], C.amber, 1.5, [5, 4]); path(ctx, [[F.px(p.p1), F.P.t], [F.px(p.p1), F.P.t + F.ih]], C.amber, 1.5, [5, 4]);
        legend(ctx, [['harakat bo‘yicha tanlanganlar', C.dim], ['to‘liq maska', C.cyan]], F.P.l + F.iw - 250, F.P.t + 18);
      }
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
    draw(ctx, W, H, st, p) {
      if (+p.view === 1) {
        const D = (window.ASTRO_DATA && window.ASTRO_DATA.hr) || [];
        const F = frame(ctx, W, H, { x0: -0.5, x1: 4.6, y0: -2, y1: 17.5, invY: true, xl: 'BP − RP (mag)', yl: 'M_G (mag)' }); F.clip();
        D.forEach(r => { dot(ctx, F.px(r[0]), F.py(r[1]), 1.25, r[2] ? '#a78bfa' : '#38bdf8aa'); });
        F.unclip();
        label(ctx, 'bosh ketma-ketlik', F.px(1.9), F.py(8.2), C.white); label(ctx, 'qizil gigantlar', F.px(1.15), F.py(0.4), C.amber); label(ctx, 'oq mittilar', F.px(-0.35), F.py(14.4), C.violet);
        label(ctx, `N = ${D.length} (Gaia DR3 / GCNS)`, F.P.l + F.iw - 8, F.P.t + 16, C.text, 'right');
        return;
      }
      const F = frame(ctx, W, H, { x0: 3.4, x1: 4.65, y0: -4.5, y1: 6.5, invX: true, xl: 'log₁₀ T (K)', yl: 'log₁₀ (L/L☉)' });
      F.clip();
      [-2, -1, 0, 1, 2, 3].forEach(lr => { const pts = []; for (let lt = 3.4; lt <= 4.65; lt += 0.05) pts.push([F.px(lt), F.py(2 * lr + 4 * (lt - Math.log10(5772)))]); path(ctx, pts, '#334155', 1, [3, 5]); const lt = 3.43; const y = 2 * lr + 4 * (lt - Math.log10(5772)); if (y > -4.4 && y < 6.4) label(ctx, `${10 ** lr} R☉`, F.px(lt) - 4, F.py(y) - 4, C.dim, 'right', 10); });
      // bosh ketma-ketlik (taxminiy ZAMS)
      const ms = [[3.48, -3.0], [3.52, -2.2], [3.57, -1.3], [3.63, -0.7], [3.70, -0.25], [3.76, 0.05], [3.82, 0.5], [3.88, 0.95], [3.97, 1.55], [4.05, 2.1], [4.2, 3.0], [4.35, 3.9], [4.5, 4.9], [4.6, 5.6]];
      path(ctx, ms.map(([a, b]) => [F.px(a), F.py(b)]), '#1d4ed8', 14); path(ctx, ms.map(([a, b]) => [F.px(a), F.py(b)]), '#3b82f655', 26);
      REF_STARS.forEach(([n, T, L]) => { const x = F.px(Math.log10(T)), y = F.py(Math.log10(L)); dot(ctx, x, y, 4, bbColor(T)); label(ctx, n, x + 7, y + 4, C.text, 'left', 10); });
      const x = F.px(p.lt), y = F.py(Math.log10(st.L)); dot(ctx, x, y, 9, bbColor(st.T), '#fff');
      F.unclip();
      label(ctx, 'bosh ketma-ketlik', F.px(4.25), F.py(2.0), '#93c5fd', 'left');
      label(ctx, '← issiqroq', F.P.l + 8, F.P.t + F.ih - 8, C.dim);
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
    draw(ctx, W, H, st, p) {
      const galMode = +p.proj === 1, cx = W / 2, cy = H / 2 + 4, S2 = Math.SQRT2;
      const s = Math.min((W / 2 - 16) / (2 * S2), (H / 2 - 20) / S2);
      const proj = (lon, lat) => { let L = ((lon * R2D + 180) % 360 + 360) % 360 - 180; L = -L * D2R; const z = Math.sqrt(1 + Math.cos(lat) * Math.cos(L / 2)); return [cx + s * 2 * S2 * Math.cos(lat) * Math.sin(L / 2) / z, cy - s * S2 * Math.sin(lat) / z]; };
      const toMap = (a, d) => (galMode ? eq2gal(a, d) : [a, d]);
      const line = (fn, n, col, w, dash) => { const pts = []; let prev = null; for (let i = 0; i <= n; i++) { const [lo, la] = fn(i / n); const q = proj(lo, la); if (prev && Math.abs(q[0] - prev[0]) > s * 2) pts.push([NaN, NaN]); pts.push(q); prev = q; } path(ctx, pts, col, w, dash); };
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, s * 2 * S2, s * S2, 0, 0, TAU); ctx.fillStyle = '#060d1c'; ctx.fill(); ctx.strokeStyle = C.axis; ctx.stroke(); ctx.restore();
      for (let la = -60; la <= 60; la += 30) line(t => [t * TAU - Math.PI + 1e-6, la * D2R], 90, C.grid, 1);
      for (let lo = -150; lo <= 180; lo += 30) line(t => [lo * D2R, (t - 0.5) * Math.PI], 60, C.grid, 1);
      line(t => toMap(...ecl2eq(t * TAU, 0)), 180, C.amber, 1.6, [6, 4]);
      line(t => toMap(...gal2eq(t * TAU, 0)), 180, C.violet, 2.2);
      line(t => toMap(t * TAU, 0), 180, C.blue, 1.2, [2, 4]);
      BRIGHT.forEach(([n, a, d]) => { const q = proj(...toMap(a * D2R, d * D2R)); dot(ctx, q[0], q[1], 2.4, '#e2e8f0'); label(ctx, n, q[0] + 5, q[1] - 4, C.dim, 'left', 9); });
      const gc = proj(...toMap(...gal2eq(0, 0))); dot(ctx, gc[0], gc[1], 5, C.violet); label(ctx, 'Galaktika markazi', gc[0] + 7, gc[1] + 12, C.violet, 'left', 10);
      const q = proj(...toMap(p.ra * D2R, p.dec * D2R)); dot(ctx, q[0], q[1], 7, C.cyan, '#fff');
      legend(ctx, [['ekliptika', C.amber, [6, 4]], ['galaktik tekislik', C.violet], ['osmon ekvatori', C.blue, [2, 4]]], 14, 20);
      label(ctx, galMode ? 'l = 0° markazda, l chapga o‘sadi' : 'α = 0h markazda, α chapga o‘sadi', W - 14, H - 10, C.dim, 'right', 10);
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
    draw(ctx, W, H, st, p) {
      const { w, h, cal } = st; const im = ctx.createImageData(w, h); const lo = st.lo, hi = Math.max(st.hi, lo + 1e-6);
      for (let i = 0; i < w * h; i++) { let u = clamp((cal[i] - lo) / (hi - lo), 0, 1); if (+p.str === 1) u = Math.log10(1 + 999 * u) / 3; else if (+p.str === 2) u = Math.asinh(10 * u) / Math.asinh(10); const g = u * 255; im.data[4 * i] = g * 0.92; im.data[4 * i + 1] = g * 0.97; im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; }
      const off = document.createElement('canvas'); off.width = w; off.height = h; off.getContext('2d').putImageData(im, 0, 0);
      const sc = Math.min((W - 20) / w, (H - 20) / h), dw = w * sc, dh = h * sc, ox = (W - dw) / 2, oy = (H - dh) / 2;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, ox, oy, dw, dh);
      ctx.strokeStyle = '#22d3ee88'; ctx.strokeRect(ox + 4 * sc, oy + 4 * sc, 26 * sc, 16 * sc); label(ctx, 'fon maydoni', ox + 4 * sc, oy + 4 * sc - 4, C.cyan, 'left', 10);
      ctx.beginPath(); ctx.arc(ox + 96.5 * sc, oy + 44.5 * sc, 3.5 * sc, 0, TAU); ctx.strokeStyle = C.amber; ctx.stroke(); ctx.beginPath(); ctx.arc(ox + 96.5 * sc, oy + 44.5 * sc, 10 * sc, 0, TAU); ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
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
    draw(ctx, W, H, st, p) {
      const a = st.a > 0 ? st.a : 2, e = st.e, b = a * Math.sqrt(Math.max(1 - e * e, 0)), c0 = p.f >= 1 ? -a * e : a * e;
      const sc = Math.min(W * 0.66 / (2 * a * 1.1), H / (2 * Math.max(b, 0.3) * 1.15)), cx = W * 0.35 - c0 * sc, cy = H / 2;
      const X = x => cx + x * sc, Y = y => cy - y * sc;
      if (st.a > 0) { ctx.save(); ctx.strokeStyle = '#64748b'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.ellipse(X(c0), Y(0), a * sc, b * sc, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
      path(ctx, st.trail.map(([x, y]) => [X(x), Y(y)]), C.cyan, 1.6);
      const g = ctx.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), 16); g.addColorStop(0, '#fff7cc'); g.addColorStop(0.4, '#fbbf24'); g.addColorStop(1, '#fbbf2400'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X(0), Y(0), 16, 0, TAU); ctx.fill();
      dot(ctx, X(st.s[0]), Y(st.s[1]), 5.5, C.blue, '#fff');
      const ix = W * 0.7, iw = W * 0.28, iy = 18, ih = H * 0.42;
      const F = frame(ctx, W, H, { x0: 0, x1: Math.max(2, st.t), y0: 1e-16, y1: 1, logy: true, pad: { l: ix, r: W - ix - iw, t: iy, b: H - iy - ih }, xl: '', yl: '', ntx: 3 });
      F.clip(); path(ctx, st.err.filter(q => q[1] > 0).map(([t, v]) => [F.px(t), F.py(Math.max(v, 1e-16))]), C.amber, 1.8); F.unclip();
      label(ctx, '|ΔE/E₀| (vaqt bo‘yicha)', ix, iy + ih + 26, C.amber, 'left', 10);
      label(ctx, ['Eyler', 'RK2', 'RK4', 'Leapfrog'][+p.m] + `, h = ${sci(10 ** p.lh)} yil`, 12, H - 12, C.white);
    }
  };

  /* ======================= M7. N-jism simulyatori ======================= */
  function nbAcc(B, G, eps2) { const n = B.length; for (const b of B) { b.ax = 0; b.ay = 0; } for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = B[j].x - B[i].x, dy = B[j].y - B[i].y, r2 = dx * dx + dy * dy + eps2, inv = G / (r2 * Math.sqrt(r2)); B[i].ax += dx * inv * B[j].m; B[i].ay += dy * inv * B[j].m; B[j].ax -= dx * inv * B[i].m; B[j].ay -= dy * inv * B[i].m; } }
  function nbEnergy(B, G, eps2) { let K = 0, P = 0; for (let i = 0; i < B.length; i++) { K += 0.5 * B[i].m * (B[i].vx ** 2 + B[i].vy ** 2); for (let j = i + 1; j < B.length; j++) P -= G * B[i].m * B[j].m / Math.sqrt((B[j].x - B[i].x) ** 2 + (B[j].y - B[i].y) ** 2 + eps2); } return K + P; }
  const SCEN = ['Quyosh–Yer–Oy (Oy orbitasi 40× kattalashtirilgan)', 'Quyosh–Yupiter–Troyan asteroidlar (L4, L5)', '«Sakkizsimon» uch jism yechimi', 'Yulduz to‘dasi: 40 ta yulduz (yumshatilgan tortishish)'];
  function nbInit(st, p) {
    const sc = +p.sc, B = []; st.G = 1; st.eps = 0; st.mag = 1; st.unit = 'yil';
    if (sc === 0) { st.G = MU; const vE = TAU, vM = Math.sqrt(MU * (3.003e-6 + 3.694e-8) / 0.00257); B.push({ m: 1, x: 0, y: 0, vx: 0, vy: 0, c: '#fbbf24', r: 9, n: 'Quyosh' }, { m: 3.003e-6, x: 1, y: 0, vx: 0, vy: vE, c: '#60a5fa', r: 5, n: 'Yer' }, { m: 3.694e-8, x: 1.00257, y: 0, vx: 0, vy: vE + vM, c: '#e2e8f0', r: 3, n: 'Oy' }); st.view = 1.35; st.h0 = 4e-4; st.mag = 40; }
    else if (sc === 1) { st.G = MU; const a = 5.2, v = TAU / Math.sqrt(a), mJ = 9.546e-4; B.push({ m: 1, x: 0, y: 0, vx: 0, vy: 0, c: '#fbbf24', r: 9, n: 'Quyosh' }, { m: mJ, x: a, y: 0, vx: 0, vy: v, c: '#fb923c', r: 6, n: 'Yupiter' }); const r = rng(3); [60, -60].forEach(L => { for (let k = 0; k < 7; k++) { const th = (L + (r() - 0.5) * 24) * D2R, rr = a * (1 + (r() - 0.5) * 0.02), vv = TAU / Math.sqrt(rr); B.push({ m: 1e-13, x: rr * Math.cos(th), y: rr * Math.sin(th), vx: -vv * Math.sin(th), vy: vv * Math.cos(th), c: L > 0 ? '#34d399' : '#a78bfa', r: 2.2 }); } }); st.view = 6.6; st.h0 = 0.01; }
    else if (sc === 2) { const x1 = 0.97000436, y1 = -0.24308753, vx3 = -0.93240737, vy3 = -0.86473146; B.push({ m: 1, x: x1, y: y1, vx: -vx3 / 2, vy: -vy3 / 2, c: '#22d3ee', r: 6 }, { m: 1, x: -x1, y: -y1, vx: -vx3 / 2, vy: -vy3 / 2, c: '#fbbf24', r: 6 }, { m: 1, x: 0, y: 0, vx: vx3, vy: vy3, c: '#fb7185', r: 6 }); st.view = 1.35; st.h0 = 0.002; st.unit = 'b.v.'; }
    else { const r = rng(21), n = 40; st.eps = 0.05; for (let i = 0; i < n; i++) { const rr = Math.sqrt(r()) * 1.0, th = r() * TAU; B.push({ m: 1 / n, x: rr * Math.cos(th), y: rr * Math.sin(th), vx: 0, vy: 0, c: '#c4b5fd', r: 2.6 }); } let px = 0, py = 0; B.forEach(b => { const s = 0.42; b.vx = gauss(r) * s; b.vy = gauss(r) * s; px += b.m * b.vx; py += b.m * b.vy; }); B.forEach(b => { b.vx -= px; b.vy -= py; }); st.view = 2.2; st.h0 = 0.002; st.unit = 'b.v.'; }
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
      for (let k = 0; k < p.sp; k++) { for (const b of B) { b.vx += h / 2 * b.ax; b.vy += h / 2 * b.ay; b.x += h * b.vx; b.y += h * b.vy; } nbAcc(B, st.G, e2); for (const b of B) { b.vx += h / 2 * b.ax; b.vy += h / 2 * b.ay; } st.t += h; }
      const th = p.rot && B.length > 1 ? Math.atan2(B[1].y - B[0].y, B[1].x - B[0].x) : 0;
      B.forEach((b, i) => { let x = b.x, y = b.y; if (+p.sc === 0 && i === 2) { x = B[1].x + (b.x - B[1].x) * st.mag; y = B[1].y + (b.y - B[1].y) * st.mag; } if (th) { const c = Math.cos(-th), s = Math.sin(-th); [x, y] = [x * c - y * s, x * s + y * c]; } const T = st.trails[i]; T.push([x, y]); if (T.length > (B.length > 10 ? 120 : 700)) T.shift(); });
      st.dE = Math.abs((nbEnergy(B, st.G, e2) - st.E0) / st.E0);
    },
    readout: st => [['Jismlar soni N', String(st.B.length)], ['Vaqt t', `${fmt(st.t, 3)} ${st.unit}`], ['Juftliklar (kuch hisobi)', String(st.B.length * (st.B.length - 1) / 2)], ['|ΔE/E₀|', sci(st.dE || 0)], ['Yumshatish ε', st.eps ? fmt(st.eps, 2) : '0']],
    draw(ctx, W, H, st, p) {
      const sc = Math.min(W, H) / (2 * st.view), cx = W / 2, cy = H / 2;
      const th = p.rot && st.B.length > 1 ? Math.atan2(st.B[1].y - st.B[0].y, st.B[1].x - st.B[0].x) : 0;
      st.trails.forEach((T, i) => path(ctx, T.map(([x, y]) => [cx + x * sc, cy - y * sc]), st.B[i].c + '99', st.B.length > 10 ? 1 : 1.5));
      st.B.forEach((b, i) => { let x = b.x, y = b.y; if (+p.sc === 0 && i === 2) { x = st.B[1].x + (b.x - st.B[1].x) * st.mag; y = st.B[1].y + (b.y - st.B[1].y) * st.mag; } if (th) { const c = Math.cos(-th), s = Math.sin(-th); [x, y] = [x * c - y * s, x * s + y * c]; } dot(ctx, cx + x * sc, cy - y * sc, b.r, b.c); if (b.n) label(ctx, b.n, cx + x * sc + b.r + 4, cy - y * sc - 4, C.text, 'left', 10); });
      if (+p.sc === 1 && p.rot) { const a = 5.2; [['L4', 60], ['L5', -60], ['L3', 180]].forEach(([n, d]) => label(ctx, n, cx + a * Math.cos(d * D2R) * sc, cy - a * Math.sin(d * D2R) * sc - 10, C.amber, 'center', 10)); }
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
      el.innerHTML = `<div class="sim-table notranslate"><table><thead><tr><th>k</th><th>${+p.meth === 2 ? 'a_k' : 'E_k'}</th><th>${+p.meth === 2 ? 'b_k' : 'E_{k+1}'}</th><th>${+p.meth === 2 ? 'b − a' : '|ΔE|'}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    draw(ctx, W, H, st, p) {
      const e = p.e, M = p.M * D2R, pw = W * 0.62;
      const F = frame(ctx, W, H, { x0: 0, x1: TAU, y0: -Math.PI - 0.3, y1: Math.PI + 0.3, pad: { l: 50, r: W - pw + 10, t: 14, b: 38 }, xl: 'E (rad)', yl: +p.meth === 1 ? 'y' : 'f(E)', ntx: 6 });
      F.clip();
      if (+p.meth === 1) {
        const g = []; const id = []; for (let i = 0; i <= 200; i++) { const E = i / 200 * TAU; g.push([F.px(E), F.py(M + e * Math.sin(E) - M + 0)]); id.push([F.px(E), F.py(E - M)]); }
        path(ctx, id, '#64748b', 1.5, [4, 4]); path(ctx, g, C.cyan, 2);
        const pts = []; st.it.slice(0, 30).forEach(([a, b]) => { pts.push([F.px(a), F.py(a - M)], [F.px(a), F.py(b - M)], [F.px(b), F.py(b - M)]); }); path(ctx, pts, C.amber, 1.4);
        label(ctx, 'y = e·sin E (siljitilgan)', F.P.l + 10, F.P.t + 16, C.cyan); label(ctx, 'y = E − M', F.P.l + 10, F.P.t + 32, C.dim);
      } else {
        const c = []; for (let i = 0; i <= 240; i++) { const E = i / 240 * TAU; c.push([F.px(E), F.py(E - e * Math.sin(E) - M)]); }
        path(ctx, [[F.px(0), F.py(0)], [F.px(TAU), F.py(0)]], '#64748b', 1); path(ctx, c, C.cyan, 2);
        if (+p.meth === 0) st.it.slice(0, 8).forEach(([a, b], k) => { const fa = a - e * Math.sin(a) - M; path(ctx, [[F.px(a), F.py(0)], [F.px(a), F.py(fa)], [F.px(b), F.py(0)]], k ? C.amber : C.pink, 1.5); dot(ctx, F.px(a), F.py(fa), 3.5, C.amber); });
        else st.it.slice(0, 14).forEach(([a, b], k) => { const y = F.py(-Math.PI + 0.1 + k * 0.2); path(ctx, [[F.px(a), y], [F.px(b), y]], C.amber, 3); });
      }
      dot(ctx, F.px(st.E), F.py(+p.meth === 1 ? st.E - M : 0), 6, C.green, '#fff');
      F.unclip();
      const ox = pw + (W - pw) / 2, oy = H / 2, R = Math.min((W - pw) / 2 - 14, H / 2 - 30), b = Math.sqrt(1 - e * e);
      ctx.strokeStyle = '#334155'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(ox, oy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.cyan; ctx.beginPath(); ctx.ellipse(ox, oy, R, R * b, 0, 0, TAU); ctx.stroke();
      const fx = ox + R * e; dot(ctx, fx, oy, 6, '#fbbf24');
      const Px = ox + R * Math.cos(st.E), Py = oy - R * b * Math.sin(st.E), Qx = ox + R * Math.cos(st.E), Qy = oy - R * Math.sin(st.E);
      path(ctx, [[ox, oy], [Qx, Qy]], C.violet, 1.3); path(ctx, [[Qx, Qy], [Px, Py]], '#64748b', 1, [2, 3]); path(ctx, [[fx, oy], [Px, Py]], C.green, 1.6);
      dot(ctx, Px, Py, 5, C.blue, '#fff');
      label(ctx, 'E', ox + 14, oy - 6, C.violet); label(ctx, 'ν', fx + 10, oy - 6, C.green); label(ctx, 'yordamchi aylana va orbita', ox, oy + R + 22, C.text, 'center', 10);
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
    draw(ctx, W, H, st, p) {
      const mu = st.mu, zoom = +p.zoom === 1, hw = zoom ? Math.max(0.25, 3 * Math.cbrt(mu / 3)) : 1.6, hh = hw * H / W, x0c = zoom ? 1 - mu : 0;
      const gw = Math.min(260, W | 0), gh = Math.round(gw * H / W), img = ctx.createImageData(gw, gh);
      const phi = (x, y) => -(1 - mu) / Math.hypot(x + mu, y) - mu / Math.hypot(x - 1 + mu, y) - 0.5 * (x * x + y * y);
      const lev = -p.cj / 2;
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const x = x0c - hw + 2 * hw * i / (gw - 1), y = hh - 2 * hh * j / (gh - 1), v = phi(x, y), k = 4 * (j * gw + i);
        const u = clamp((v + 2.2) / 0.8, 0, 1), band = Math.abs(((v * 40) % 1 + 1) % 1 - 0.5) < 0.06;
        let r = 20 + 60 * u, g = 30 + 90 * u, b = 70 + 150 * u; if (v > lev) { r = 120 + 90 * u; g = 80 + 60 * u; b = 20; }
        if (band) { r += 30; g += 30; b += 30; }
        img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = b; img.data[k + 3] = 255;
      }
      const off = document.createElement('canvas'); off.width = gw; off.height = gh; off.getContext('2d').putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
      const X = x => (x - (x0c - hw)) / (2 * hw) * W, Y = y => (hh - y) / (2 * hh) * H;
      dot(ctx, X(-mu), Y(0), 8, '#fbbf24', '#fff'); dot(ctx, X(1 - mu), Y(0), 5, '#60a5fa', '#fff');
      [['L1', st.L1, 0], ['L2', st.L2, 0], ['L3', st.L3, 0], ['L4', 0.5 - mu, Math.sqrt(3) / 2], ['L5', 0.5 - mu, -Math.sqrt(3) / 2]].forEach(([n, x, y]) => { const sx = X(x), sy = Y(y); if (sx < -10 || sx > W + 10) return; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 5, sy - 5); ctx.lineTo(sx + 5, sy + 5); ctx.moveTo(sx + 5, sy - 5); ctx.lineTo(sx - 5, sy + 5); ctx.stroke(); label(ctx, n, sx + 7, sy - 7, '#fff', 'left', 12); });
      label(ctx, 'sariq — taqiqlangan soha (Φ_eff > −C_J/2)', 12, H - 12, '#fde68a', 'left', 10);
    }
  };
})();
