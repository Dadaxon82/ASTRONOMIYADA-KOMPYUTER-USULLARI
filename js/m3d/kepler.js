/* 3D model: Kepler tenglamasi M = E − e·sin E (8-ma'ruza).
   Sahnalar: 1 — orbita, yordamchi aylana va uchta anomaliya (M, E, ν); 2 — f(E, e) sirti va tanlangan usul iteratsiyalari;
   3 — Nyuton, oddiy iteratsiya va bisektsiyani taqqoslash (yaqinlashish grafigi va e bo'yicha iteratsiyalar soni ustunlari). */
(() => {
  const { fmt, sci } = window.AKU_SIM_UTIL, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const NM = ['Nyuton–Rafson', 'Oddiy iteratsiya', 'Bisektsiya'], COLS = ['#5ee7f7', '#ffad5c', '#b9a2ff'];
  // uchala usul: E_k ketma-ketligi
  function solve(meth, e, M, e0) {
    const f = E => E - e * Math.sin(E) - M, df = E => 1 - e * Math.cos(E); let E = [M, M + e * Math.sin(M), Math.PI][e0]; const seq = [E];
    if (meth === 0) for (let k = 0; k < 60; k++) { const En = E - f(E) / df(E); seq.push(En); if (Math.abs(En - E) < 1e-12) break; E = En; }
    else if (meth === 1) for (let k = 0; k < 2000; k++) { const En = M + e * Math.sin(E); seq.push(En); if (Math.abs(En - E) < 1e-12) break; E = En; }
    else { let a = M - e - 1e-9, b = M + e + 1e-9; seq.length = 0; for (let k = 0; k < 60; k++) { const c = (a + b) / 2; seq.push(c); if (f(a) * f(c) <= 0) b = c; else a = c; if (b - a < 1e-12) break; } }
    return seq;
  }
  let orbit, aux, sunS, planet, mean, qpt, lines = {}, surf, ax, its, itLine, bars, ax3, play = false;
  const C = { cmp: null, land: null };
  M3D.run({
    key: 'kepler', sub: 'o‘rtacha, ekssentrik va haqiqiy anomaliya · uch usul', maxDist: 25,
    scenes: [
      { id: 'orbita', label: 'Orbita', small: 'va anomaliyalar', kicker: 'Geometriya', h: 'M, E va ν anomaliyalari',
        p: 'Sayyora fokusdagi Quyosh atrofida ellips bo‘ylab harakatlanadi. O‘rtacha anomaliya M vaqtga proporsional (xayoliy «o‘rtacha sayyora»), ekssentrik anomaliya E — yordamchi aylanadagi nuqta burchagi, haqiqiy anomaliya ν — Quyoshdan sayyoraga yo‘nalish. E ni M dan topish uchun Kepler tenglamasi yechiladi.',
        cam: [0.2, 3.0, 2.4, 0, 0, 0], ctl: ['e', 'M'] },
      { id: 'iteratsiya', label: 'Iteratsiyalar', small: '(f(E) sirti)', kicker: 'Tenglama ildizi', h: 'f(E) = E − e·sin E − M = 0',
        p: 'Sirt — f(E) funksiyasi turli e uchun; yorqin chiziq — joriy e kesimi. Sharchalar — tanlangan usulning ketma-ket yaqinlashishlari E₀, E₁, …; ular f = 0 tekisligidagi ildizga tushadi.',
        cam: [2.6, 1.9, 2.8, 0, 0, 0], ctl: ['meth', 'e0', 'e', 'M'], extra: true, extraTitle: 'Iteratsiyalar jadvali' },
      { id: 'taqqoslash', label: 'Taqqoslash', small: '(3 usul)', kicker: 'Usullarni solishtirish', h: 'Qaysi usul tezroq yaqinlashadi?',
        p: 'Ustunlar — 10⁻¹² aniqlikka yetish uchun kerakli iteratsiyalar soni (e va usul bo‘yicha, joriy M da). Nyuton kvadratik yaqinlashadi (har qadamda to‘g‘ri raqamlar ikki baravar), oddiy iteratsiya — chiziqli, koeffitsiyent ≈ e, bisektsiya — har qadamda oraliq ikki marta qisqaradi.',
        cam: [2.7, 2.2, 2.9, 0, 0, 0], ctl: ['e', 'M', 'e0'], charts: ['conv'], cards: ['cmp'], facts: false }
    ],
    buttons: [{ act: 'play', label: 'Harakatlantirish', primary: true, scenes: ['orbita'] }],
    action(K, a) { if (a === 'play') { play = !play; K.toast(play ? 'M vaqt bilan tekis o‘sadi — sayyora perigeliyda tezroq' : 'To‘xtatildi'); return true; } return false; },
    onCompute(K) {
      const { p } = K, M = p.M * D2R;
      C.cmp = [0, 1, 2].map(m => solve(m, p.e, M, +p.e0));
      const es = []; for (let e = 0.05; e < 0.995; e += 0.1) es.push(+e.toFixed(2));
      C.land = { es, n: [0, 1, 2].map(m => es.map(e => solve(m, e, M, +p.e0).length - 1)) };
    },
    build(K) {
      const T = K.THREE;
      sunS = K.star(0.07, 0xffc65a, { u: 0.5, glowSize: 7 }); K.scene.add(sunS); sunS.add(new T.PointLight(0xffe2b0, 1.4, 0, 2));
      planet = new T.Mesh(new T.SphereGeometry(0.05, 32, 24), new T.MeshStandardMaterial({ map: K.planetTex(['#2b5fa8', '#3f8f5a', '#c8d6e8']), roughness: 0.7 })); K.scene.add(planet);
      mean = new T.Mesh(new T.SphereGeometry(0.03, 20, 16), new T.MeshStandardMaterial({ color: 0xff7b7b, emissive: 0xff7b7b, emissiveIntensity: 0.5, transparent: true, opacity: 0.85 })); K.scene.add(mean);
      qpt = new T.Mesh(new T.SphereGeometry(0.025, 16, 12), new T.MeshBasicMaterial({ color: 0xf5c45e })); K.scene.add(qpt);
      orbit = K.line(361, 0x9cc8ff); aux = K.line(361, 0x6f86b8, { dash: [0.05, 0.04], opacity: 0.8 }); K.scene.add(orbit, aux);
      ['E', 'nu', 'MQ', 'drop', 'apse'].forEach((k, i) => { lines[k] = K.line(64, ['#f5c45e', '#4ef2b0', '#ff7b7b', '#a9b8d6', '#3b4f7a'][i], { opacity: 0.95 }); K.scene.add(lines[k]); });
      K.scene.add(K.floor(-0.25, 4.5));
      ax = K.axes3({ x: [0, TAU, 'E (rad)'], y: [-7, 7, 'f(E)'], z: [0, 1, 'ekssentrisitet e'], box: [1.5, 0.8, 1.0], fx: v => U2(v) });
      surf = K.surface(60, 24, { wire: 0x0b1530, wireOpacity: 0.3, opacity: 0.92 }); K.scene.add(surf);
      const zero = new T.Mesh(new T.PlaneGeometry(3, 2), new T.MeshBasicMaterial({ color: 0x4ef2b0, transparent: true, opacity: 0.08, side: T.DoubleSide, depthWrite: false })); zero.rotation.x = -Math.PI / 2; K.zero = zero; K.scene.add(zero);
      its = K.balls(80, { seg: 16, emissive: 0x332200 }); K.scene.add(its);
      itLine = K.line(80, 0xffffff, { opacity: 0.9 }); K.scene.add(itLine);
      K.cut = K.line(121, 0xffffff); K.scene.add(K.cut);
      bars = K.bars(40, -0.8); K.scene.add(bars);
      ax3 = K.axes3({ x: [0, 1, 'ekssentrisitet e'], y: [0, 60, 'iteratsiyalar soni'], z: [-0.5, 2.5, 'usul'], fz: v => (Number.isInteger(v) && v >= 0 && v < 3 ? NM[2 - v] : ''), box: [1.4, 0.8, 0.9] });
    },
    update(K, dt) {
      const { st, p, S } = K, e = p.e, E = st.E, b = Math.sqrt(1 - e * e), a = 1.25;
      if (play && S === 'orbita') { K.set({ M: (p.M + dt * 40) % 360 }); }
      const o = S === 'orbita', it = S === 'iteratsiya', cp = S === 'taqqoslash';
      [sunS, planet, mean, qpt, orbit, aux].forEach(q => { q.visible = o; }); Object.values(lines).forEach(l => { l.visible = o; });
      ax.group.visible = surf.visible = its.visible = itLine.visible = K.cut.visible = K.zero.visible = it;
      bars.visible = ax3.group.visible = cp;
      if (o) {
        const W = (x, y) => K.v3(x * a, 0, -y * a); // markaz (0,0), fokus (e, 0)
        const pts = [], pa = []; for (let i = 0; i <= 360; i++) { const t = i / 360 * TAU; pts.push(W(Math.cos(t), b * Math.sin(t))); pa.push(W(Math.cos(t), Math.sin(t))); }
        orbit.set(pts); aux.set(pa); sunS.position.copy(W(e, 0));
        const P = W(Math.cos(E), b * Math.sin(E)), Q = W(Math.cos(E), Math.sin(E)), Mr = p.M * D2R, Mm = W(e + (1 - e) * 0 + Math.cos(Mr) * 0, 0);
        planet.position.copy(P); qpt.position.copy(Q);
        mean.position.copy(W(Math.cos(Mr), Math.sin(Mr)));
        lines.E.set([W(0, 0), Q]); lines.nu.set([W(e, 0), P]); lines.MQ.set([W(0, 0), mean.position.clone().divideScalar(a).multiplyScalar(a)]); lines.drop.set([Q, P]); lines.apse.set([W(-1.05, 0), W(1.05, 0)]);
        void Mm;
        K.label('sun', 'Quyosh (fokus)', '#ffd27a', sunS.position.clone().add(K.v3(0, 0.12, 0)));
        K.label('P', 'sayyora', '#9cc8ff', P.clone().add(K.v3(0, 0.1, 0)));
        K.label('Q', 'E', '#f5c45e', Q.clone().add(K.v3(0, 0.07, 0)));
        K.label('M', 'M (o‘rtacha sayyora)', '#ff7b7b', mean.position.clone().add(K.v3(0, 0.08, 0)));
        K.label('nu', 'ν', '#4ef2b0', W(e, 0).lerp(P, 0.55).add(K.v3(0, 0.05, 0)));
        K.label('peri', 'perigeliy', '#a9b8d6', W(1.08, 0));
      }
      if (it) {
        const M = p.M * D2R, yb = 7;
        surf.setFn((u, v) => { const EE = u * TAU, ee = v * 0.99; return ax.M(EE, Math.max(-yb, Math.min(yb, EE - ee * Math.sin(EE) - M)), ee).toArray(); },
          (u, v) => { const EE = u * TAU, ee = v * 0.99, f = EE - ee * Math.sin(EE) - M; return f > 0 ? M3D.mix3([0.12, 0.2, 0.45], [0.36, 0.6, 1], Math.min(f / 6, 1)) : M3D.mix3([0.45, 0.16, 0.12], [1, 0.62, 0.3], Math.min(-f / 6, 1)); });
        const cut = []; for (let i = 0; i <= 120; i++) { const EE = i / 120 * TAU; cut.push(ax.M(EE, Math.max(-yb, Math.min(yb, EE - e * Math.sin(EE) - M)), e).add(K.v3(0, 0.01, 0))); } K.cut.set(cut);
        K.zero.position.copy(ax.M(Math.PI, 0, 0.5)); K.zero.scale.set(1, 1, 1);
        const seq = C.cmp[+p.meth], col = M3D.hex3(COLS[+p.meth]);
        const ps = seq.slice(0, 40).map(EE => { const q = ax.M(Math.max(0, Math.min(TAU, EE)), Math.max(-yb, Math.min(yb, EE - e * Math.sin(EE) - M)), e); return q; });
        its.set(ps.map((q, i) => [q.x, q.y, q.z, 0.05 * (1 - 0.5 * i / ps.length)]), ps.map((_, i) => M3D.mix3(col, [1, 1, 1], i / Math.max(1, ps.length - 1) * 0.6)));
        itLine.set(ps); ps.slice(0, 6).forEach((q, i) => K.label('k' + i, `E${'₀₁₂₃₄₅'[i]}`, COLS[+p.meth], q.clone().add(K.v3(0, 0.07, 0))));
        const r = ax.M(E, 0, e); K.label('root', `ildiz E* = ${fmt(E, 6)}`, '#4ef2b0', r.add(K.v3(0, -0.12, 0)));
        ax.labels();
      }
      if (cp && C.land) {
        const bs = [], cs = []; C.land.n.forEach((row, m) => row.forEach((n, i) => { const q = ax3.M(C.land.es[i], Math.min(n, 60), 2 - m); bs.push([q.x, q.z, q.y + 0.8, 0.12, 0.16]); cs.push(M3D.hex3(COLS[m])); }));
        bars.set(bs, cs); ax3.labels('a3');
        C.land.n.forEach((row, m) => { const last = row[row.length - 1]; if (last > 60) K.label('cap' + m, `${last}!`, COLS[m], ax3.M(C.land.es[row.length - 1], 60, 2 - m).add(K.v3(0, 0.08, 0))); });
      }
    },
    charts: {
      conv: { title: 'Xato |E_k − E*| (log) va iteratsiya k', big: true, legend: NM.map((n, m) => [n, COLS[m]]),
        draw(x, w, h, K) { if (!C.cmp) return; const U = K.U, Es = K.st.E, n = Math.min(40, Math.max(...C.cmp.map(s => s.length)));
          const F = U.frame(x, w, h, { x0: 0, x1: n, y0: 1e-16, y1: 10, logy: true, xl: 'iteratsiya k', pad: { l: 46, b: 30, t: 8, r: 8 } });
          F.clip(); C.cmp.forEach((s, m) => { const pts = s.slice(0, 41).map((E, k) => [F.px(k), F.py(Math.max(Math.abs(E - Es), 1e-16))]); U.path(x, pts, COLS[m], 2); pts.forEach(q => U.dot(x, q[0], q[1], 2.2, COLS[m])); }); F.unclip(); } }
    },
    cards: {
      cmp: { title: 'Iteratsiyalar soni (10⁻¹² gacha)', html(K) { if (!C.cmp) return ''; const A = K.A, ns = C.cmp.map(s => s.length - 1), best = ns.indexOf(Math.min(...ns));
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>${A('iteratsiya')}</th><th>${A('yaqinlashish')}</th></tr></thead><tbody>${C.cmp.map((s, m) => `<tr class="${m === best ? 'best' : ''}"><td>${A(NM[m])}</td><td>${ns[m]}</td><td>${A(['kvadratik', `chiziqli, ≈ e = ${fmt(K.p.e, 2)}`, 'chiziqli, ½'][m])}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A(`E* = ${fmt(K.st.E, 10)} rad. e → 1 da oddiy iteratsiya juda sekinlashadi, E₀ = M boshlang‘ich qiymati esa Nyuton usulini ham sekinlatishi mumkin — E₀ = π ishonchli tanlov.`)}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Kepler tenglamasi')}</div>e = <b>${fmt(p.e, 2)}</b> · M = <b>${fmt(p.M, 0)}°</b> → E = <b>${fmt(st.E / D2R, 4)}°</b> · ν = <b>${fmt(((st.nu / D2R) + 360) % 360, 3)}°</b><br>r/a = <b>${fmt(st.r, 4)}</b> · ${A(NM[+p.meth])}: <b>${st.it.length}</b> ${A('iteratsiya')} · |f(E)| = <b>${sci(st.res)}</b>`; }
  });
  function U2(v) { return window.AKU_SIM_UTIL.fmt(v, 1); }
})();
