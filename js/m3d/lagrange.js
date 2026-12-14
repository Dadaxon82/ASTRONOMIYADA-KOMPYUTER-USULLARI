/* 3D model: Cheklangan uch jism — effektiv potensial va L1–L5 (A7).
   Aylanuvchi tizim, G = M = a = 1. Sahnalar: 1 — butun tizim potensial sirti va nol tezlik chegarasi;
   2 — 2-jism atrofi (L1, L2, Hill sferasi); 3 — tajriba: L4 dan biroz siljitilgan zarracha harakati (barqarorlik). */
(() => {
  const { fmt, sci } = window.AKU_SIM_UTIL;
  const NX = 110, NY = 90;
  let surf, contour, m1, m2, Lp, test, testTr, key = '';
  const X = { s: null, tr: [], t: 0, d: [] };
  const phi = (mu, x, y) => -(1 - mu) / Math.hypot(x + mu, y) - mu / Math.hypot(x - 1 + mu, y) - 0.5 * (x * x + y * y);
  function view(K) { const mu = K.st.mu, z = +K.p.zoom === 1, hw = z ? Math.max(0.25, 3 * Math.cbrt(mu / 3)) : 1.6, x0 = z ? 1 - mu : 0, lev = -K.p.cj / 2; return { mu, hw, x0, lev, lo: z ? Math.min(lev - 0.25, -1.75) : -2.4, hi: z ? lev + 0.15 : -1.35 }; }
  const S3 = 1.5;
  function W(v, x, y, ph) { const h = ph === undefined ? 0 : (Math.max(v.lo, Math.min(v.hi, ph)) - v.lo) / (v.hi - v.lo); return [(x - v.x0) / v.hw * S3, -0.55 + 1.0 * h, -(y / v.hw) * S3]; }
  // L4 sinovi: aylanuvchi tizimdagi harakat tenglamalari (Koriolis bilan), RK4
  function deriv(mu, s) { const [x, y, vx, vy] = s, r1 = Math.hypot(x + mu, y), r2 = Math.hypot(x - 1 + mu, y); const ox = x - (1 - mu) * (x + mu) / r1 ** 3 - mu * (x - 1 + mu) / r2 ** 3, oy = y - (1 - mu) * y / r1 ** 3 - mu * y / r2 ** 3; return [vx, vy, 2 * vy + ox, -2 * vx + oy]; }
  function rk4(mu, s, h) { const a = deriv(mu, s), b = deriv(mu, s.map((v, i) => v + h / 2 * a[i])), c = deriv(mu, s.map((v, i) => v + h / 2 * b[i])), d = deriv(mu, s.map((v, i) => v + h * c[i])); return s.map((v, i) => v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); }
  function launch(K) { const mu = K.st.mu, L4 = [0.5 - mu, Math.sqrt(3) / 2]; X.s = [L4[0] + 0.01, L4[1] + 0.005, 0, 0]; X.tr = []; X.t = 0; X.d = []; X.L4 = L4; }
  M3D.run({
    key: 'lagrange', sub: 'aylanuvchi tizim · effektiv potensial · Yakobi integrali', maxDist: 25,
    scenes: [
      { id: 'tizim', label: 'Butun tizim', kicker: 'Effektiv potensial', h: 'Potensial sirti va Lagranj nuqtalari',
        p: 'Sirt balandligi — aylanuvchi tizimdagi effektiv potensial Φ_eff (tortishish + markazdan qochma). Beshta Lagranj nuqtasida kuchlar muvozanatda: L1–L3 egar nuqtalari, L4 va L5 tepaliklar. Sariq hudud — berilgan Yakobi doimiysida jism kira olmaydigan joy.',
        set: { zoom: 0 }, cam: [0.4, 2.3, 2.9, 0, -0.1, 0], ctl: ['lm', 'cj'] },
      { id: 'yaqin', label: '2-jism atrofi', small: '(L1, L2)', kicker: 'Hill sferasi', h: 'L1 va L2 atrofi',
        p: 'Kichik jism atrofidagi chuqurlik — uning tortishish hukmron bo‘lgan hudud (Hill sferasi, r ≈ a·∛(μ/3)). C_J ni kamaytirsangiz, nol tezlik chegarasi avval L1 da, so‘ng L2 da ochiladi: zarracha bir hududdan boshqasiga o‘ta oladi.',
        set: { zoom: 1 }, cam: [0.3, 2.0, 2.6, 0, -0.1, 0], ctl: ['lm', 'cj'] },
      { id: 'tajriba', label: 'L4 tajribasi', kicker: 'Barqarorlik', h: 'L4 nuqtasi barqarormi?',
        p: 'Zarracha L4 dan juda oz siljitilib qo‘yib yuboriladi va aylanuvchi tizimda (Koriolis kuchi bilan) integrallanadi. μ < 0,0385 bo‘lsa u L4 atrofida «itbaliq» (tadpole) orbitasida qoladi, katta μ da esa uzoqlashib ketadi.',
        set: { zoom: 0 }, cam: [0.9, 2.2, 2.2, 0.3, -0.1, -0.6], ctl: ['lm'], acts: [], charts: ['dist'], cards: ['stab'] }
    ],
    buttons: [{ act: 'launch', label: 'Zarrachani qo‘yib yuborish', primary: true, scenes: ['tajriba'] }],
    action(K, a) { if (a === 'launch') { launch(K); return true; } return false; },
    onCompute(K, ch) { if (ch === 'lm' || ch === 'reset' || ch === 'init') launch(K); },
    build(K) {
      const T = K.THREE;
      surf = K.surface(NX - 1, NY - 1, { wire: 0x0a1226, wireOpacity: 0.22 }); K.scene.add(surf);
      contour = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffd166 })); K.scene.add(contour);
      m1 = K.star(0.07, 0xffc65a, { u: 0.5, glowSize: 6 }); K.scene.add(m1); m1.add(new T.PointLight(0xffe2b0, 0.8, 0, 2));
      m2 = new T.Mesh(new T.SphereGeometry(0.035, 24, 18), new T.MeshStandardMaterial({ map: K.planetTex(['#a86b3c', '#d9a66c', '#6b3f22']), roughness: 0.7 })); K.scene.add(m2);
      Lp = [0, 1, 2, 3, 4].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.026, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fb6e8, emissiveIntensity: 0.55, roughness: 0.4 })); K.scene.add(m); return m; });
      test = new T.Mesh(new T.SphereGeometry(0.025, 16, 12), new T.MeshStandardMaterial({ color: 0x4ef2b0, emissive: 0x4ef2b0, emissiveIntensity: 0.6 })); K.scene.add(test);
      testTr = K.line(4000, 0x4ef2b0, { fade: true }); K.scene.add(testTr);
      K.sunLight.position.set(-2, 5, 3);
    },
    update(K, dt) {
      const { st, p, S } = K, v = view(K), mu = v.mu;
      const k2 = `${mu}|${p.cj}|${p.zoom}`;
      if (k2 !== key) {
        key = k2; const G = [];
        surf.setFn((u, w) => { const x = v.x0 - v.hw + 2 * v.hw * u, y = -v.hw + 2 * v.hw * w, ph = phi(mu, x, y); G.push(ph); return W(v, x, y, ph); },
          (u, w) => { const x = v.x0 - v.hw + 2 * v.hw * u, y = -v.hw + 2 * v.hw * w, ph = phi(mu, x, y), t = Math.max(0, Math.min(1, (ph - v.lo) / (v.hi - v.lo))); return ph > v.lev ? M3D.mix3([0.75, 0.5, 0.12], [1, 0.86, 0.4], t) : M3D.vir(0.15 + 0.75 * t); });
        // nol tezlik chizig'i: Φ = −C_J/2 (marching squares)
        const seg = [], val = (i, j) => phi(mu, v.x0 - v.hw + 2 * v.hw * i / (NX - 1), -v.hw + 2 * v.hw * j / (NY - 1)) - v.lev;
        const P = (i, j) => { const x = v.x0 - v.hw + 2 * v.hw * i / (NX - 1), y = -v.hw + 2 * v.hw * j / (NY - 1); const q = W(v, x, y, v.lev); return [q[0], q[1] + 0.006, q[2]]; };
        for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
          const a = val(i, j), b = val(i + 1, j), c = val(i + 1, j + 1), d = val(i, j + 1), pts = [];
          const ed = (f0, f1, p0, p1) => { if ((f0 > 0) !== (f1 > 0)) { const t = f0 / (f0 - f1); pts.push(P(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t)); } };
          ed(a, b, [i, j], [i + 1, j]); ed(b, c, [i + 1, j], [i + 1, j + 1]); ed(c, d, [i + 1, j + 1], [i, j + 1]); ed(d, a, [i, j + 1], [i, j]);
          if (pts.length >= 2) seg.push(...pts[0], ...pts[1]); if (pts.length === 4) seg.push(...pts[2], ...pts[3]);
        }
        contour.geometry.dispose(); const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(seg, 3)); contour.geometry = g;
      }
      const on = (x, y) => { const q = W(v, x, y, phi(mu, x, y)); return K.v3(q[0], q[1] + 0.03, q[2]); };
      const inV = (x, y) => Math.abs(x - v.x0) <= v.hw && Math.abs(y) <= v.hw;
      m1.visible = inV(-mu, 0); if (m1.visible) m1.position.copy(K.v3(...W(v, -mu, 0, v.lo)).add(K.v3(0, 0.08, 0)));
      m2.position.copy(K.v3(...W(v, 1 - mu, 0, v.lo)).add(K.v3(0, 0.05, 0)));
      const L = [['L1', st.L1, 0], ['L2', st.L2, 0], ['L3', st.L3, 0], ['L4', 0.5 - mu, Math.sqrt(3) / 2], ['L5', 0.5 - mu, -Math.sqrt(3) / 2]].filter(q => inV(q[1], q[2]));
      Lp.forEach((m, i) => { m.visible = i < L.length; if (i < L.length) m.position.copy(on(L[i][1], L[i][2])); });
      L.forEach(q => K.label(q[0], q[0], '#ffffff', on(q[1], q[2]).add(K.v3(0, 0.06, 0))));
      if (m1.visible) K.label('m1', '1-jism', '#ffd27a', m1.position.clone().add(K.v3(0, 0.12, 0)));
      K.label('m2', `2-jism (μ = ${sci(mu, 2)})`, '#e0b07a', m2.position.clone().add(K.v3(0, 0.08, 0)));
      const ex = S === 'tajriba'; test.visible = testTr.visible = ex;
      if (ex && X.s) {
        for (let k = 0; k < 40; k++) { X.s = rk4(mu, X.s, 0.01); X.t += 0.01; if (k % 4 === 0) { X.tr.push([X.s[0], X.s[1]]); if (X.tr.length > 4000) X.tr.shift(); } }
        const d = Math.hypot(X.s[0] - X.L4[0], X.s[1] - X.L4[1]); if (!X.d.length || X.t - X.d[X.d.length - 1][0] > 0.2) { X.d.push([X.t, d]); if (X.d.length > 800) X.d.shift(); }
        if (!Number.isFinite(d) || d > 3) launch(K);
        test.position.copy(on(X.s[0], X.s[1])); testTr.set(X.tr.filter(q => inV(q[0], q[1])).map(q => on(q[0], q[1])));
        K.label('tp', 'zarracha', '#4ef2b0', test.position.clone().add(K.v3(0, 0.07, 0))); K.dirty = true;
      }
    },
    charts: {
      dist: { title: 'L4 dan uzoqlik |r − r_L4| (aylanuvchi tizim)', big: true, legend: [['masofa', '#4ef2b0']],
        draw(x, w, h, K) { const U = K.U, D = X.d; if (D.length < 2) return; const ym = Math.max(0.05, ...D.map(q => q[1])) * 1.1;
          const F = U.frame(x, w, h, { x0: D[0][0], x1: D[D.length - 1][0], y0: 0, y1: Math.min(ym, 3), xl: 't (1/Ω birlikda)', pad: { l: 44, b: 30, t: 8, r: 8 } }); F.clip(); U.path(x, D.map(q => [F.px(q[0]), F.py(q[1])]), '#4ef2b0', 2); F.unclip(); } }
    },
    cards: {
      stab: { title: 'Barqarorlik sharti', html(K) { const mu = K.st.mu, ok = mu < 0.0385, A = K.A, d = X.d.length ? X.d[X.d.length - 1][1] : 0;
        return `<div class="sim-table notranslate" translate="no"><table><tbody><tr><td>μ</td><td>${sci(mu, 3)}</td></tr><tr><td>${A('Rauss sharti μ < 0,0385')}</td><td>${ok ? A('bajariladi') : A('bajarilmaydi')}</td></tr><tr><td>${A('joriy uzoqlik')}</td><td>${fmt(d, 4)}</td></tr><tr><td>t</td><td>${fmt(X.t, 1)}</td></tr></tbody></table></div><div class="res${ok ? '' : ' warn'}">${A(ok ? 'Koriolis kuchi zarrachani L4 atrofida ushlab turadi — Yupiterning Troyan asteroidlari shunday harakatlanadi.' : 'μ katta: L4 beqaror, zarracha asta uzoqlashadi.')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Cheklangan uch jism · aylanuvchi tizim')}</div>μ = <b>${sci(st.mu, 3)}</b> · C_J = <b>${fmt(p.cj, 3)}</b> · C_J(L1) = <b>${fmt(st.CJ(st.L1), 4)}</b> · C_J(L2) = <b>${fmt(st.CJ(st.L2), 4)}</b><br>${A('Hill radiusi')} ≈ <b>${fmt(Math.cbrt(st.mu / 3), 4)}</b> · L4/L5: <b>${A(st.mu < 0.0385 ? 'barqaror' : 'beqaror')}</b>`; }
  });
})();
