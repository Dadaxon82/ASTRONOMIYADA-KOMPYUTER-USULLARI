/* 3D model: Ikki jism masalasi — Eyler, RK2, RK4, Leapfrog (6-ma'ruza).
   Birliklar: a.b., yil, μ = 4π². Sahnalar: 1 — tanlangan usul bilan orbita va energiya xatosi; 2 — to'rt usul bir vaqtda
   (bir xil h); 3 — bir aylanishdagi xatoning qadamga bog'liqligi (yaqinlashish tartibi) 3D ustunlar va log–log grafik. */
(() => {
  const { fmt, sci } = window.AKU_SIM_UTIL, SIMS = window.AKU_SIMS, TAU = Math.PI * 2;
  const O = SIMS.orbit, NM = ['Eyler', 'RK2', 'RK4', 'Leapfrog'], ORD = [1, 2, 4, 2], COLS = ['#ff7b7b', '#ffad5c', '#5ee7f7', '#4ef2b0'];
  const S0 = f => [1, 0, 0, f * TAU];
  const Lz = s => s[0] * s[3] - s[1] * s[2];
  let sunM, planet, trail, ell, vel, cmpP = [], cmpT = [], bars, axB, sunGlow;
  const C = { runs: null, conv: null };
  function resetCmp(K) { const s = S0(K.p.f); C.runs = [0, 1, 2, 3].map(m => ({ s: s.slice(), E0: O.energy(s), L0: Lz(s), tr: [], err: [], t: 0, acc: 0 })); }
  // bir aylanishdan keyingi holat xatosi (aniq yechim — boshlang'ich nuqtaga qaytish)
  function convergence(K) {
    const f = K.p.f, a = 1 / (2 - f * f); if (!(a > 0)) { C.conv = null; return; }
    const T = a ** 1.5, hs = [], out = [];
    for (let lh = -1.2; lh >= -4.01; lh -= 0.4) hs.push(10 ** lh);
    for (let m = 0; m < 4; m++) out.push(hs.map(h0 => { const n = Math.max(8, Math.round(T / h0)), h = T / n; let s = S0(f); for (let i = 0; i < n; i++) s = O.stepOrbit(s, h, m); const e = Math.hypot(s[0] - 1, s[1]); return [Math.log10(h), Number.isFinite(e) ? Math.max(e, 1e-14) : 10]; }));
    C.conv = { hs, out, T };
  }
  M3D.run({
    key: 'orbit', sub: 'Eyler · RK2 · RK4 · Leapfrog — bir xil qadamda energiya saqlanishi', maxDist: 30,
    scenes: [
      { id: 'orbita', label: 'Orbita', small: '(bitta usul)', kicker: 'Tanlangan sonli usul', h: 'Sayyora orbitasi va energiya xatosi',
        p: 'Sayyora Quyosh atrofida aylanadi; uzuq chiziq — aniq Kepler ellipsi. Sonli usul har qadamda kichik xato qo‘shadi: Eyler orbitasi ochilib ketadi, RK4 juda aniq, Leapfrog esa energiyani uzoq vaqt chegarada ushlab turadi.',
        cam: [0.4, 2.9, 3.4, 0, 0, 0], ctl: ['m', 'f', 'lh', 'sp'], charts: ['dE'], acts: ['restart'] },
      { id: 'taqqoslash', label: 'Taqqoslash', small: '(4 usul)', kicker: 'Bir xil qadam — to‘rt usul', h: 'Usullarni yonma-yon solishtirish',
        p: 'To‘rt sayyora bir xil boshlang‘ich holat va bir xil h bilan to‘rt usulda integrallanadi. Jadvalda energiya va impuls momenti xatolari, grafikda |ΔE/E₀| ning vaqt bo‘yicha o‘sishi.',
        cam: [0.2, 3.3, 3.0, 0, 0, 0], ctl: ['f', 'lh', 'sp'], acts: [], charts: ['dE4'], cards: ['tab4'], facts: false },
      { id: 'tartib', label: 'Tartib', small: '(xato ~ hᵖ)', kicker: 'Yaqinlashish tartibi', h: 'Qadamni kamaytirsak xato qanday kamayadi?',
        p: 'Bir to‘liq aylanishdan keyin sayyora boshlang‘ich nuqtaga qaytishi kerak. Ustun balandligi — shu nuqtadan chetlanish (log), x o‘qi — qadam h. Log–log grafikda chiziq qiyaligi usul tartibi p ni beradi: Eyler 1, RK2 va Leapfrog 2, RK4 4.',
        cam: [2.9, 2.7, 3.1, 0, 0, 0], ctl: ['f'], acts: [], charts: ['conv'], cards: ['ord'], facts: false }
    ],
    onCompute(K, ch) { if (!C.runs || ['f', 'lh', 'reset', 'restart', 'init'].includes(ch)) resetCmp(K); if (!C.conv || ch === 'f' || ch === 'reset' || ch === 'init') convergence(K); },
    action(K, a) { if (a === 'restart') { O.init(K.st, K.p); resetCmp(K); K.dirty = true; return true; } return false; },
    buttons: [{ act: 'restart', label: 'Qaytadan boshlash', primary: true, scenes: ['taqqoslash'] }],
    build(K) {
      const T = K.THREE;
      sunM = K.star(0.09, 0xffc65a, { u: 0.5, glowSize: 7 }); K.scene.add(sunM);
      sunGlow = new T.PointLight(0xffe2b0, 2.2, 0, 2); sunM.add(sunGlow); K.hemi.intensity = 0.35;
      planet = new T.Mesh(new T.SphereGeometry(0.05, 32, 24), new T.MeshStandardMaterial({ map: K.planetTex(['#2b5fa8', '#3f8f5a', '#2a4f86', '#c8d6e8'], { seed: 4 }), roughness: 0.7 })); K.scene.add(planet);
      trail = K.line(3000, 0x5ee7f7, { fade: true }); K.scene.add(trail);
      ell = K.line(361, 0xf5c45e, { dash: [0.06, 0.05], opacity: 0.8 }); K.scene.add(ell);
      vel = K.arrow(0x4ef2b0); K.scene.add(vel);
      for (let m = 0; m < 4; m++) { const b = new T.Mesh(new T.SphereGeometry(0.045, 24, 18), new T.MeshStandardMaterial({ color: COLS[m], emissive: COLS[m], emissiveIntensity: 0.35 })); K.scene.add(b); cmpP.push(b); const l = K.line(1500, COLS[m], { fade: true }); K.scene.add(l); cmpT.push(l); }
      const fl = K.floor(-0.35, 5, { grid: true }); K.scene.add(fl); K.floorG = fl;
      bars = K.bars(64, -0.75); K.scene.add(bars);
      axB = K.axes3({ x: [-4.2, -1, 'log₁₀ h (yil)'], y: [-14, 1, 'log₁₀ |xato| (a.b.)'], z: [-0.5, 3.5, 'usul'], fz: v => (Number.isInteger(v) && v >= 0 && v < 4 ? NM[v] : ''), box: [1.5, 0.75, 1.0], center: [0, 0, 0] });
    },
    update(K, dt) {
      const { st, p, S } = K, sc = st.a > 0 ? 1.45 / (st.a * (1 + st.e)) : 0.7, W = (x, y) => K.v3(x * sc, 0, -y * sc);
      const orb = S !== 'tartib';
      [sunM, K.floorG].forEach(o => { o.visible = orb; });
      planet.visible = trail.visible = vel.visible = S === 'orbita'; ell.visible = orb && st.a > 0;
      cmpP.forEach((b, m) => { b.visible = cmpT[m].visible = S === 'taqqoslash'; });
      bars.visible = axB.group.visible = S === 'tartib';
      // aniq ellips
      if (st.a > 0) { const a = st.a, e = st.e, b = a * Math.sqrt(Math.max(1 - e * e, 0)), cx = 1 - a, pts = []; for (let i = 0; i <= 360; i++) { const t = i / 360 * TAU; pts.push(W(cx + a * Math.cos(t), b * Math.sin(t))); } ell.set(pts); }
      if (S === 'orbita') {
        const [x, y, vx, vy] = st.s; planet.position.copy(W(x, y)); planet.rotation.y += dt;
        trail.set(st.trail.map(q => W(q[0], q[1])).concat([W(x, y)]));
        vel.set(planet.position, K.v3(vx, 0, -vy).multiplyScalar(0.045 * sc), 0.008);
        K.label('sun', 'Quyosh', '#ffd27a', K.v3(0, 0.16, 0)); K.label('pl', `${NM[p.m]} · t = ${fmt(st.t, 2)} yil`, '#9cc8ff', planet.position.clone().add(K.v3(0, 0.1, 0)));
        K.label('v', 'v', '#4ef2b0', planet.position.clone().add(K.v3(vx, 0, -vy).multiplyScalar(0.05 * sc)));
      }
      if (S === 'taqqoslash' && C.runs) {
        const h = 10 ** p.lh;
        C.runs.forEach((R, m) => {
          R.acc += dt * p.sp; let k = 0;
          while (R.acc >= h && k < 20000) { R.s = O.stepOrbit(R.s, h, m); R.t += h; R.acc -= h; k++; if (k % 4 === 0) { R.tr.push([R.s[0], R.s[1]]); if (R.tr.length > 1500) R.tr.shift(); } }
          if (!Number.isFinite(R.s[0]) || Math.hypot(R.s[0], R.s[1]) > 40) { R.dead = true; R.s = [NaN, NaN, 0, 0]; }
          if (!R.dead) { R.dE = Math.abs((O.energy(R.s) - R.E0) / R.E0); R.dL = Math.abs((Lz(R.s) - R.L0) / R.L0); if (!R.err.length || R.t - R.err[R.err.length - 1][0] > 0.02) { R.err.push([R.t, R.dE]); if (R.err.length > 600) R.err.shift(); } }
          const P = R.dead ? K.v3(0, -50, 0) : W(R.s[0], R.s[1]); cmpP[m].position.copy(P); cmpT[m].set(R.tr.map(q => W(q[0], q[1])));
          if (!R.dead) K.label('c' + m, NM[m], COLS[m], P.clone().add(K.v3(0, 0.09, 0)));
        });
        K.label('sun', 'Quyosh', '#ffd27a', K.v3(0, 0.16, 0));
        K.dirty = true;
      }
      if (S === 'tartib' && C.conv) {
        const bs = [], cs = [];
        C.conv.out.forEach((row, m) => row.forEach(([lh, e]) => { const q = axB.M(lh, Math.log10(e), m); bs.push([q.x, q.z, q.y + 0.75, 0.13, 0.13]); cs.push(M3D.hex3(COLS[m])); }));
        bars.set(bs, cs); axB.labels();
      }
    },
    charts: {
      dE: { title: 'Energiya xatosi |ΔE/E₀| (log)', legend: [['tanlangan usul', '#5ee7f7']],
        draw(x, w, h, K) { const st = K.st, U = K.U, E = st.err; const t1 = Math.max(1, E.length ? E[E.length - 1][0] : 1), t0 = E.length ? E[0][0] : 0;
          const F = U.frame(x, w, h, { x0: t0, x1: t1, y0: 1e-14, y1: 1, logy: true, xl: 't (yil)', pad: { l: 46, b: 30, t: 8, r: 8 } }); F.clip(); U.path(x, E.map(([t, e]) => [F.px(t), F.py(Math.max(e, 1e-14))]), '#5ee7f7', 2); F.unclip(); } },
      dE4: { title: '|ΔE/E₀| — to‘rt usul (log)', big: true, legend: NM.map((n, m) => [n, COLS[m]]),
        draw(x, w, h, K) { if (!C.runs) return; const U = K.U, t1 = Math.max(1, ...C.runs.map(R => R.t)), t0 = Math.min(...C.runs.map(R => (R.err[0] || [0])[0]));
          const F = U.frame(x, w, h, { x0: t0, x1: t1, y0: 1e-14, y1: 1, logy: true, xl: 't (yil)', pad: { l: 46, b: 30, t: 8, r: 8 } }); F.clip(); C.runs.forEach((R, m) => U.path(x, R.err.map(([t, e]) => [F.px(t), F.py(Math.max(e, 1e-14))]), COLS[m], 2)); F.unclip(); } },
      conv: { title: 'Bir aylanishdagi xato va qadam (log–log)', big: true, legend: NM.map((n, m) => [n, COLS[m]]),
        draw(x, w, h, K) { if (!C.conv) return; const U = K.U; const F = U.frame(x, w, h, { x0: 1e-4, x1: 10 ** -1.2, y0: 1e-14, y1: 10, logx: true, logy: true, xl: 'qadam h (yil)', pad: { l: 46, b: 30, t: 8, r: 8 } });
          F.clip(); C.conv.out.forEach((row, m) => { U.path(x, row.map(([lh, e]) => [F.px(10 ** lh), F.py(e)]), COLS[m], 2); row.forEach(([lh, e]) => U.dot(x, F.px(10 ** lh), F.py(e), 2.6, COLS[m])); }); F.unclip(); } }
    },
    cards: {
      tab4: { title: 'Joriy xatolar (bir xil h)', html(K) { if (!C.runs) return ''; const A = K.A, best = C.runs.reduce((b, R, m) => (!R.dead && (b < 0 || R.dE < C.runs[b].dE) ? m : b), -1);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>${A('tartib')}</th><th>|ΔE/E₀|</th><th>|ΔL/L₀|</th></tr></thead><tbody>${C.runs.map((R, m) => `<tr class="${m === best ? 'best' : R.dead ? 'bad' : ''}"><td>${NM[m]}</td><td>${ORD[m]}${m === 3 ? ' (simpl.)' : ''}</td><td>${R.dead ? A('uchib ketdi') : sci(R.dE || 0)}</td><td>${R.dead ? '—' : sci(R.dL || 0)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A('Leapfrog impuls momentini mashina aniqligida saqlaydi va energiya xatosi o‘smaydi (simplektik). RK4 qisqa vaqtda aniqroq, lekin uning xatosi asta to‘planadi.')}</div>`; } },
      ord: { title: 'Qiyalik — usul tartibi', html(K) { if (!C.conv) return `<div class="res warn">${K.A('Orbita bog‘lanmagan (v₀ ≥ √2·v_aylana): aylanish davri yo‘q.')}</div>`; const A = K.A;
        const rows = C.conv.out.map((row, m) => { const ok = row.filter(q => q[1] > 1e-12 && q[1] < 0.3); let s = NaN; if (ok.length >= 2) { const a = ok[0], b = ok[ok.length - 1]; s = (b[1] === a[1]) ? NaN : (Math.log10(b[1]) - Math.log10(a[1])) / (b[0] - a[0]); } return `<tr><td>${NM[m]}</td><td>${ORD[m]}</td><td>${Number.isFinite(s) ? fmt(s, 2) : '—'}</td></tr>`; }).join('');
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>${A('nazariy p')}</th><th>${A('o‘lchangan qiyalik')}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="note">${A(`Davr T = ${fmt(C.conv.T, 3)} yil; qiyalik xato 10⁻¹²…0,3 oralig‘idagi nuqtalardan. Juda kichik h da yaxlitlash xatosi ustun keladi.`)}</p>`; } }
    },
    hud(K) { const { st, p, A, S } = K; if (S === 'tartib') return `<div class="k">${A('Yaqinlashish tartibi')}</div>${A('Har ustun — bitta (usul, h) juftligi uchun bir aylanishdan keyingi xato')}`;
      return `<div class="k">${A('Ikki jism · sonli integrallash')}</div>e = <b>${fmt(st.e, 3)}</b> · a = <b>${st.a > 0 ? fmt(st.a, 3) + ' a.b.' : A('bog‘lanmagan')}</b> · h = <b>${sci(10 ** p.lh)} ${A('yil')}</b><br>${S === 'orbita' ? `${NM[p.m]}: t = <b>${fmt(st.t, 2)} ${A('yil')}</b> · |ΔE/E₀| = <b>${sci(st.dE || 0)}</b>` : A('to‘rt usul bir vaqtda')}`; }
  });
})();
