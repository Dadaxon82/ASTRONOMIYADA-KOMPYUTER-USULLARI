/* 3D model: Keplerning 2-qonuni — teng vaqtda teng yuzalar (11-ma'ruza).
   Sahnalar: 1 — teng vaqt oraliqlaridagi sektorlar (3D plitalar) va har birining hisoblangan yuzasi;
   2 — tezlik: orbita tezlik bo'yicha bo'yalgan, vis-viva v(t) va r(t) grafiklari. */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, TAU = Math.PI * 2;
  const solveE = (M, e) => { let E = e > 0.8 ? Math.PI : M; for (let k = 0; k < 30; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; } return E; };
  const SC = 1.3;
  let sunS, planet, orbit, sectors, vel, speedTube, areas = [];
  function sectorGeo(K) {
    const T = K.THREE, { p } = K, e = p.e, b = Math.sqrt(1 - e * e), n = p.n, pos = [], col = [], c1 = M3D.hex3('#2563eb'), c2 = M3D.hex3('#06b6d4'); areas = [];
    const F = [e * SC, 0];
    for (let k = 0; k < n; k++) {
      const m = 24, c = k % 2 ? c2 : c1; let A = 0, prev = null;
      for (let j = 0; j <= m; j++) {
        const E = solveE(TAU * (k + j / m) / n, e), x = (Math.cos(E)) * SC, z = -b * Math.sin(E) * SC;
        if (prev) { pos.push(F[0], 0, 0, prev[0], 0, prev[1], x, 0, z); col.push(...c, ...c, ...c); A += 0.5 * Math.abs((prev[0] - F[0]) * z - (x - F[0]) * prev[1]); }
        prev = [x, z];
      }
      areas.push(A / (SC * SC));
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    return g;
  }
  let key = '';
  M3D.run({
    key: 'kepler2', sub: 'dA/dt = L/(2m) = const · vis-viva v² = GM(2/r − 1/a)', maxDist: 20,
    scenes: [
      { id: 'sektorlar', label: 'Teng yuzalar', kicker: 'Ikkinchi qonun', h: 'Teng vaqtda teng yuzalar',
        p: 'Orbita davri n ta teng vaqt oralig‘iga bo‘lingan. Har bir oraliqda radius-vektor chizgan sektor alohida rangda: Quyoshga yaqin sektorlar kalta va keng, uzoqdagilari uzun va ingichka, lekin yuzalari bir xil. Bu impuls momentining saqlanishidir.',
        cam: [0.3, 2.9, 2.2, 0, 0, 0], ctl: ['e', 'n', 'sp'], cards: ['area'] },
      { id: 'tezlik', label: 'Tezlik', small: '(vis-viva)', kicker: 'Perigeliy va afeliy', h: 'Tezlik orbita bo‘ylab qanday o‘zgaradi?',
        p: 'Orbita rangi — sayyora tezligi (sariq — tez, ko‘k — sekin). Perigeliyda tezlik eng katta, afeliyda eng kichik: v_p/v_a = (1+e)/(1−e). Grafikda bir davr davomida r(t) va v(t).',
        cam: [1.6, 2.2, 2.4, 0, 0, 0], ctl: ['e', 'sp'], charts: ['vr'] }
    ],
    build(K) {
      const T = K.THREE;
      sunS = K.star(0.08, 0xffc65a, { u: 0.5, glowSize: 7 }); K.scene.add(sunS); sunS.add(new T.PointLight(0xffe2b0, 1.5, 0, 2));
      planet = new T.Mesh(new T.SphereGeometry(0.055, 32, 24), new T.MeshStandardMaterial({ map: K.planetTex(['#a5532a', '#d08a4f', '#7d3c1d']), roughness: 0.8 })); K.scene.add(planet);
      orbit = K.line(361, 0x9cc8ff); K.scene.add(orbit);
      sectors = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.55, roughness: 0.5, depthWrite: false })); K.scene.add(sectors);
      vel = K.arrow(0x4ef2b0); K.scene.add(vel);
      speedTube = K.line(361, 0xffffff, { colors: true }); K.scene.add(speedTube);
      K.scene.add(K.floor(-0.3, 4.5));
    },
    update(K) {
      const { st, p, S } = K, e = p.e, b = Math.sqrt(1 - e * e);
      const k2 = `${e}|${p.n}`; if (k2 !== key) { key = k2; sectors.geometry.dispose(); sectors.geometry = sectorGeo(K); K.refresh(); }
      const W = E => K.v3(Math.cos(E) * SC, 0, -b * Math.sin(E) * SC);
      sunS.position.set(e * SC, 0, 0);
      const pts = []; for (let i = 0; i <= 360; i++) pts.push(W(i / 360 * TAU)); orbit.set(pts);
      const E = solveE(TAU * st.t, e), P = W(E); planet.position.copy(P);
      const r = 1 - e * Math.cos(E), v = Math.sqrt(2 / r - 1), tg = K.v3(-Math.sin(E), 0, -b * Math.cos(E)).normalize();
      vel.set(P, tg.multiplyScalar(0.28 * v), 0.01);
      sectors.visible = S === 'sektorlar'; orbit.visible = S === 'sektorlar'; speedTube.visible = S === 'tezlik';
      if (S === 'tezlik') { const vmax = Math.sqrt((1 + e) / (1 - e)) || 1, vmin = Math.sqrt((1 - e) / (1 + e)); speedTube.set(pts); speedTube.colors(pts.map((_, i) => { const E2 = i / 360 * TAU, vv = Math.sqrt(2 / (1 - e * Math.cos(E2)) - 1); return M3D.mix3([0.36, 0.6, 1], [1, 0.8, 0.3], vmax > vmin ? (vv - vmin) / (vmax - vmin) : 0.5); })); }
      K.label('sun', 'Quyosh', '#ffd27a', sunS.position.clone().add(K.v3(0, 0.14, 0)));
      K.label('v', `v = ${fmt(v, 2)} v₀`, '#4ef2b0', P.clone().add(K.v3(0, 0.12, 0)));
      K.label('peri', 'perigeliy', '#a9b8d6', W(0).add(K.v3(0.12, 0, 0))); K.label('afe', 'afeliy', '#a9b8d6', W(Math.PI).add(K.v3(-0.3, 0, 0)));
    },
    charts: {
      vr: { title: 'r(t) va v(t) bir davr davomida', big: true, legend: [['r / a', '#9cc8ff'], ['v / v_o‘rt', '#f5c45e'], ['joriy holat', '#ff7b7b']],
        draw(x, w, h, K) { const U = K.U, e = K.p.e, n = 200, R = [], V = [];
          for (let i = 0; i <= n; i++) { const E = solveE(TAU * i / n, e), r = 1 - e * Math.cos(E); R.push([i / n, r]); V.push([i / n, Math.sqrt(2 / r - 1)]); }
          const ym = Math.max(2, Math.sqrt((1 + e) / (1 - e)) * 1.05);
          const F = U.frame(x, w, h, { x0: 0, x1: 1, y0: 0, y1: Math.min(ym, 5), xl: 't / T', pad: { l: 40, b: 30, t: 8, r: 8 } });
          F.clip(); U.path(x, R.map(q => [F.px(q[0]), F.py(q[1])]), '#9cc8ff', 2); U.path(x, V.map(q => [F.px(q[0]), F.py(q[1])]), '#f5c45e', 2);
          const t = K.st.t, E = solveE(TAU * t, e), r = 1 - e * Math.cos(E); U.dot(x, F.px(t), F.py(r), 4, '#ff7b7b', '#fff'); U.dot(x, F.px(t), F.py(Math.sqrt(2 / r - 1)), 4, '#ff7b7b', '#fff'); F.unclip(); } }
    },
    cards: {
      area: { title: 'Sektorlar yuzasi (hisoblangan)', html(K) { const A = K.A, ab = Math.PI * Math.sqrt(1 - K.p.e ** 2), mx = Math.max(...areas), mn = Math.min(...areas);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('sektor')}</th><th>${A('yuza, a²')}</th><th>${A('ulushi')}</th></tr></thead><tbody>${areas.map((a, i) => `<tr><td>${i + 1}</td><td>${fmt(a, 5)}</td><td>${fmt(a / ab, 4)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A(`πab/n = ${fmt(ab / K.p.n, 5)} a²; eng katta va eng kichik sektor farqi ${fmt(mx > 0 ? (mx - mn) / mx * 100 : 0, 2)} % — faqat sektorni uchburchaklarga bo‘lishdagi sonli xato.`)}</div>`; } }
    },
    hud(K) { const { st, p, A } = K, E = solveE(TAU * st.t, p.e), r = 1 - p.e * Math.cos(E); return `<div class="k">${A('Keplerning 2-qonuni')}</div>e = <b>${fmt(p.e, 2)}</b> · t/T = <b>${fmt(st.t, 3)}</b> · r/a = <b>${fmt(r, 3)}</b> · v/v₀ = <b>${fmt(Math.sqrt(2 / r - 1), 3)}</b><br>v_p / v_a = <b>${fmt((1 + p.e) / (1 - p.e), 3)}</b>`; }
  });
})();
