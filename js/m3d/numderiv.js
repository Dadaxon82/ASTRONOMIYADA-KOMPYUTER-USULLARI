/* 3D model: Sonli hosila — kesish va yaxlitlash xatosi (4-ma'ruza).
   Sahnalar: 1 — geometrik ma'no: urinma, oldinga va markaziy kesuvchilar; 2 — log h × funksiya × log|xato| landshafti;
   3 — float64 va float32 da ikki usulni taqqoslash (h_opt va erishiladigan eng kichik xato). */
(() => {
  const { fmt, sci } = window.AKU_SIM_UTIL, ND = window.AKU_SIMS.numderiv;
  const FS = [[Math.sin, Math.cos, 1, 'sin x'], [Math.exp, Math.exp, 1, 'eˣ'], [Math.sqrt, x => 0.5 / Math.sqrt(x), 2, '√x']];
  const CF = '#5ee7f7', CC = '#f5c45e', CT = '#4ef2b0';
  const lg = v => (v > 0 ? Math.max(Math.log10(v), -17) : -17);
  let ax1, fcur, rods = {}, dots = {}, ax2, cur2 = [], plane, b2 = [], ax3, cur3 = [], b3;
  const C = { prec: null, pk: '' };
  function rod(K, color, r = 0.012) { const T = K.THREE, m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35 })), up = new T.Vector3(0, 1, 0);
    m.set = (a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(L, 1e-4), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); return m; }; return m; }
  M3D.run({
    key: 'numderiv', sub: 'oldinga ayirma ~h · markaziy ayirma ~h² · yaxlitlash ~ε/h', maxDist: 14,
    scenes: [
      { id: 'geometriya', label: 'Geometrik ma’no', kicker: 'Urinma va kesuvchilar', h: 'Hosila — urinmaning qiyaligi',
        p: 'Yashil — aniq urinma (f′(x₀)). Havorang — oldinga ayirma kesuvchisi (x₀ va x₀ + h nuqtalar), sariq — markaziy ayirma kesuvchisi (x₀ − h va x₀ + h). h kichraygan sari ikkala kesuvchi urinmaga yaqinlashadi, markaziysi esa ancha tez: uning xatosi h² ga proporsional. Juda kichik h da sahnada h ko‘rinishi uchun kattalashtiriladi.',
        cam: [0.2, 0.6, 3.4, 0, 0, 0], ctl: ['fn', 'lh', 'prec'], charts: ['err'] },
      { id: 'xato', label: 'Xato landshafti', kicker: 'Kesish va yaxlitlash', h: 'V shaklidagi xato egri chizig‘i',
        p: 'Har bir «parda» — bitta funksiya uchun |xato|(h) (log–log). O‘ngda (katta h) kesish xatosi: oldinga ayirmada qiyalik 1, markaziyda 2. Chapda (kichik h) yaxlitlash xatosi ε/h ustun keladi va egri chiziq «shovqinli» o‘sadi. Binafsha tekislik — tanlangan h; minimum — optimal qadam h_opt.',
        cam: [0.9, 1.3, 3.3, -0.1, -0.1, 0], ctl: ['lh', 'fn', 'prec'] },
      { id: 'taqqoslash', label: 'float64 va float32', kicker: 'Usullar va aniqlik', h: 'Qaysi kombinatsiya aniqroq?',
        p: 'Ikki usul ikki son formatida. Oddiy aniqlikda (float32, ε ≈ 1,2·10⁻⁷) yaxlitlash xatosi ancha erta ustun keladi: h_opt kattalashadi, erishiladigan eng kichik xato esa 10⁻⁴…10⁻⁵ atrofida qoladi. Markaziy ayirma har ikkala formatda oldinga ayirmadan aniqroq.',
        cam: [1.0, 1.7, 4.3, 0, -0.1, 0], ctl: ['fn', 'lh'], charts: ['cmp4'], cards: ['opt'], facts: false }
    ],
    onCompute(K) {
      const { st, p } = K, k = `${p.fn}`;
      if (k !== C.pk) { C.pk = k; C.prec = [0, 1].map(pr => { const s = {}; ND.compute(s, Object.assign({}, p, { prec: pr })); return { all: s.all, eps: s.eps }; }); C.dirty = true; }
    },
    build(K) {
      ax1 = K.axes3({ x: [0, 1, 'x'], y: [0, 1, 'f(x)'], z: [-1, 1, ''], fz: () => '', box: [1.4, 0.75, 0.3] });
      fcur = K.line(200, 0xffffff); K.scene.add(fcur);
      rods.t = rod(K, 0x4ef2b0); rods.f = rod(K, 0x5ee7f7); rods.c = rod(K, 0xf5c45e); Object.values(rods).forEach(r => K.scene.add(r));
      ['x0', 'xf', 'xm'].forEach((k, i) => { const T = K.THREE; dots[k] = new T.Mesh(new T.SphereGeometry(0.04, 20, 14), new T.MeshStandardMaterial({ color: ['#ffffff', CF, CC][i], emissive: ['#ffffff', CF, CC][i], emissiveIntensity: 0.4 })); K.scene.add(dots[k]); });
      ax2 = K.axes3({ x: [-16, 0, 'log₁₀ h'], y: [-17, 1, 'log₁₀ |xato|'], z: [-0.5, 2.5, 'funksiya'], fz: v => (Number.isInteger(v) && v >= 0 && v <= 2 ? FS[v][3] : ''), box: [1.5, 0.8, 1.0] });
      for (let i = 0; i < 6; i++) { const s = K.surface(320, 1, { opacity: 0.5 }); s.material.side = K.THREE.DoubleSide; s.material.depthWrite = false; K.scene.add(s); cur2.push(s); }
      plane = new K.THREE.Mesh(new K.THREE.PlaneGeometry(1, 1), new K.THREE.MeshBasicMaterial({ color: 0xb9a2ff, transparent: true, opacity: 0.12, side: K.THREE.DoubleSide, depthWrite: false })); plane.rotation.y = Math.PI / 2; K.scene.add(plane);
      b2 = K.balls(2, { seg: 16, emissive: 0x222222 }); K.scene.add(b2);
      ax3 = K.axes3({ x: [-16, 0, 'log₁₀ h'], y: [-17, 1, 'log₁₀ |xato|'], z: [-0.5, 3.5, ''], fz: v => (Number.isInteger(v) && v >= 0 && v < 4 ? ['oldinga · f64', 'markaziy · f64', 'oldinga · f32', 'markaziy · f32'][v] : ''), box: [1.5, 0.8, 1.1] });
      for (let i = 0; i < 4; i++) { const s = K.surface(320, 1, { opacity: 0.55 }); s.material.side = K.THREE.DoubleSide; s.material.depthWrite = false; K.scene.add(s); cur3.push(s); }
      b3 = K.balls(4, { seg: 16, emissive: 0x332200 }); K.scene.add(b3);
      K.scene.add(K.floor(-0.85, 5));
    },
    update(K) {
      const { st, p, S } = K, s1 = S === 'geometriya', s2 = S === 'xato', s3 = S === 'taqqoslash', fi = +p.fn, F = FS[fi];
      ax1.group.visible = fcur.visible = s1; Object.values(rods).forEach(r => { r.visible = s1; }); Object.values(dots).forEach(r => { r.visible = s1; });
      ax2.group.visible = plane.visible = b2.visible = s2; cur2.forEach(s => { s.visible = s2; }); ax3.group.visible = b3.visible = s3; cur3.forEach(s => { s.visible = s3; });
      if (s1) {
        const x0 = F[2], a = x0 - 1.1, b = x0 + 1.1, f = F[0], d = F[1](x0);
        if (ax1.fk !== fi) { ax1.fk = fi; let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const v = f(a + (b - a) * i / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); } const pad = (hi - lo) * 0.25; ax1.build({ x: [a, b, 'x'], y: [lo - pad, hi + pad, `f(x) = ${F[3]}`] }); ax1.ylo = lo - pad; ax1.yhi = hi + pad;
          const q = []; for (let i = 0; i < 200; i++) { const x = a + (b - a) * i / 199; q.push(ax1.M(x, f(x), 0)); } fcur.set(q); }
        const h = 10 ** p.lh, hv = Math.min(1, Math.max(h, 0.3)), cl = y => Math.max(ax1.ylo, Math.min(ax1.yhi, y));
        const seg = (s, y0) => { // to'g'ri chiziqni grafik oynasi bo'yicha kesish
          let x1 = a, x2 = b; const y1 = y0 + s * (x1 - x0), y2 = y0 + s * (x2 - x0);
          if (cl(y1) !== y1) x1 = x0 + (cl(y1) - y0) / s; if (cl(y2) !== y2) x2 = x0 + (cl(y2) - y0) / s; return [ax1.M(x1, y0 + s * (x1 - x0), 0), ax1.M(x2, y0 + s * (x2 - x0), 0)]; };
        const sF = (f(x0 + hv) - f(x0)) / hv, sC = (f(x0 + hv) - f(x0 - hv)) / (2 * hv);
        rods.t.set(...seg(d, f(x0))); rods.f.set(...seg(sF, f(x0)).map(v => v.add(K.v3(0, 0, 0.03))));
        // markaziy kesuvchi (x0 ± h) nuqtalaridan o'tadi
        const yc = (f(x0 + hv) + f(x0 - hv)) / 2; rods.c.set(...seg(sC, yc).map(v => v.add(K.v3(0, 0, -0.03))));
        dots.x0.position.copy(ax1.M(x0, f(x0), 0)); dots.xf.position.copy(ax1.M(x0 + hv, f(x0 + hv), 0)); dots.xm.position.copy(ax1.M(x0 - hv, f(x0 - hv), 0));
        K.label('x0', 'x₀', '#ffffff', dots.x0.position.clone().add(K.v3(0, -0.12, 0)));
        K.label('xf', 'x₀ + h', CF, dots.xf.position.clone().add(K.v3(0, 0.1, 0))); K.label('xm', 'x₀ − h', CC, dots.xm.position.clone().add(K.v3(0, 0.1, 0)));
        K.label('hv', h < 0.3 ? `h = ${sci(h)} (sahnada kattalashtirilgan)` : `h = ${fmt(h, 3)}`, '#b9a2ff', ax1.M(a + 0.1, ax1.yhi, 0), 'tk');
        K.label('lt', `urinma: f′ = ${fmt(d, 6)}`, CT, ax1.M(b, ax1.ylo + (ax1.yhi - ax1.ylo) * 0.08, 0), 'tk');
        ax1.labels('a1');
      }
      if (s2) {
        if (C.dirty2 !== `${p.prec}`) { C.dirty2 = `${p.prec}`;
          st.all.forEach((A1, f) => [1, 2].forEach((k, j) => { const s = cur2[f * 2 + j], c = j ? CC : CF; s.setFn((u, v) => { const r = A1.curve[Math.round(u * 320)]; return ax2.M(r[0], -17 + v * (lg(r[k]) + 17), f + (j ? 0.12 : -0.12)).toArray(); }, (u, v) => M3D.hex3(c).map(q => q * (0.25 + 0.75 * v))); })); }
        cur2.forEach((s, i) => { s.material.opacity = Math.floor(i / 2) === fi ? 0.7 : 0.07; });
        const c = ax2.M(p.lh, -8, 1); plane.position.copy(c); plane.scale.set(ax2.M(0, 0, 2.5).z - ax2.M(0, 0, -0.5).z, ax2.M(0, 1, 0).y - ax2.M(0, -17, 0).y, 1);
        const q1 = ax2.M(p.lh, lg(st.cur[0]), fi - 0.12), q2 = ax2.M(p.lh, lg(st.cur[1]), fi + 0.12); b2.set([[q1.x, q1.y, q1.z, 0.04], [q2.x, q2.y, q2.z, 0.04]], [M3D.hex3(CF), M3D.hex3(CC)]);
        const he = Math.log10(Math.sqrt(st.eps)), hc = Math.log10(Math.cbrt(st.eps));
        K.label('he', `h_opt ≈ √ε`, CF, ax2.M(he, 1.6, fi)); K.label('hc', `h_opt ≈ ∛ε`, CC, ax2.M(hc, 2.6, fi));
        K.label('k1', 'kesish xatosi', '#a9b8d6', ax2.M(-1.5, -3, 2.6), 'tk'); K.label('k2', 'yaxlitlash xatosi ~ε/h', '#a9b8d6', ax2.M(-14.5, -3, 2.6), 'tk');
        ax2.labels('a2');
      }
      if (s3 && C.prec) {
        if (C.dirty) { C.dirty = false;
          [[0, 1, CF], [0, 2, CC], [1, 1, CF], [1, 2, CC]].forEach(([pr, k, c], i) => { const A1 = C.prec[pr].all[fi]; cur3[i].setFn((u, v) => { const r = A1.curve[Math.round(u * 320)]; return ax3.M(r[0], -17 + v * (lg(r[k]) + 17), i).toArray(); }, (u, v) => M3D.hex3(c).map(q => q * (pr ? 0.55 : 1) * (0.25 + 0.75 * v))); }); }
        const mins = [[0, 1], [0, 2], [1, 1], [1, 2]].map(([pr, k], i) => { const cv = C.prec[pr].all[fi].curve; let b = cv[0]; cv.forEach(r => { if (r[k] > 0 && (r[k] < b[k] || !(b[k] > 0))) b = r; }); const q = ax3.M(b[0], lg(b[k]), i); return [q.x, q.y + 0.03, q.z, 0.045, b, k]; });
        b3.set(mins.map(m => m.slice(0, 4)), [0, 1, 2, 3].map(() => [0.31, 0.95, 0.69]));
        mins.forEach((m, i) => K.label('m' + i, `min ${sci(m[4][m[5]])}`, '#4ef2b0', K.v3(m[0], m[1] + 0.12, m[2])));
        ax3.labels('a3');
      }
    },
    charts: {
      err: { title: '|xato| va h (log–log), joriy funksiya', big: true, legend: [['oldinga', CF], ['markaziy', CC]],
        draw(x, w, h, K) { const { U, st, p } = K, F = U.frame(x, w, h, { x0: 1e-16, x1: 1, y0: 1e-17, y1: 10, logx: true, logy: true, xl: 'h', pad: { l: 44, b: 28, t: 6, r: 8 } });
          F.clip(); [[1, CF], [2, CC]].forEach(([k, c]) => U.path(x, st.curve.map(r => [F.px(10 ** r[0]), F.py(Math.max(r[k], 1e-17))]), c, 1.8));
          U.path(x, [[F.px(10 ** p.lh), F.P.t], [F.px(10 ** p.lh), F.P.t + F.ih]], '#b9a2ff', 1.2, [4, 4]); F.unclip(); } },
      cmp4: { title: 'float64 (yorqin) va float32 (xira)', big: true, legend: [['oldinga', CF], ['markaziy', CC]],
        draw(x, w, h, K) { if (!C.prec) return; const { U, p } = K, fi = +p.fn, F = U.frame(x, w, h, { x0: 1e-16, x1: 1, y0: 1e-17, y1: 10, logx: true, logy: true, xl: 'h', pad: { l: 44, b: 28, t: 6, r: 8 } });
          F.clip(); [[0, 1, CF, 2], [0, 2, CC, 2], [1, 1, CF + '88', 1.4], [1, 2, CC + '88', 1.4]].forEach(([pr, k, c, wd]) => U.path(x, C.prec[pr].all[fi].curve.map(r => [F.px(10 ** r[0]), F.py(Math.max(r[k], 1e-17))]), c, wd)); F.unclip(); } }
    },
    cards: {
      opt: { title: 'Optimal qadam: nazariya va tajriba', html(K) { if (!C.prec) return ''; const { A, p } = K, fi = +p.fn;
        const rows = [[0, 1], [0, 2], [1, 1], [1, 2]].map(([pr, k]) => { const cv = C.prec[pr].all[fi].curve, eps = C.prec[pr].eps; let b = cv[0]; cv.forEach(r => { if (r[k] > 0 && (r[k] < b[k] || !(b[k] > 0))) b = r; }); return [pr ? 'float32' : 'float64', k === 1 ? 'oldinga' : 'markaziy', k === 1 ? Math.sqrt(eps) : Math.cbrt(eps), 10 ** b[0], b[k]]; });
        const best = rows.reduce((bi, r, i) => (r[4] < rows[bi][4] ? i : bi), 0);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('format')}</th><th>${A('usul')}</th><th>h_opt ${A('nazariy')}</th><th>h_opt ${A('tajriba')}</th><th>min |xato|</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${i === best ? 'best' : ''}"><td>${r[0]}</td><td>${A(r[1])}</td><td>${sci(r[2])}</td><td>${sci(r[3])}</td><td>${sci(r[4])}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A('Nazariy baho: oldinga ayirmada h_opt ≈ √ε, markaziyda ≈ ∛ε (f va hosilalari ~1 bo‘lganda). Eng kichik xato mos ravishda ~√ε va ~ε^(2/3).')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Sonli hosila')}</div>${FS[+p.fn][3]} · h = <b>${sci(10 ** p.lh)}</b> · ${A('oldinga')}: <b>${sci(st.cur[0])}</b> · ${A('markaziy')}: <b>${sci(st.cur[1])}</b> · ε = <b>${sci(st.eps)}</b>`; }
  });
})();
