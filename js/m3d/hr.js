/* 3D model: Gersshprung–Rassel diagrammasi (3-ma'ruza).
   Sahnalar: 1 — nazariy HR: log T × log L × log R fazosi, ma'lum yulduzlar, asosiy ketma-ketlik va teng radius tekisligi;
   2 — Gaia DR3 (100 pk) kuzatuv diagrammasi: 3D Hess diagrammasi (zichlik ustunlari); 3 — tanlangan yulduz Quyosh bilan yonma-yon va uning spektri. */
(() => {
  const { fmt, sci, bbColor } = window.AKU_SIM_UTIL;
  const REF = [['Quyosh', 5772, 1], ['Sirius A', 9940, 25.4], ['Vega', 9600, 40], ['Betelgeyze', 3600, 1.0e5], ['Rigel', 12100, 1.2e5], ['Proksima', 3042, 0.0017], ['Sirius B', 25200, 0.056],
    ['Aldebaran', 3900, 440], ['Arktur', 4290, 170], ['Antares', 3570, 7.5e4], ['Spika', 25300, 2.0e4], ['Deneb', 8500, 2.0e5], ['Qutb yulduzi', 6000, 1260], ['Barnard yulduzi', 3134, 0.0035]];
  const MS = [[3.48, -3.0], [3.52, -2.2], [3.57, -1.3], [3.63, -0.7], [3.70, -0.25], [3.76, 0.05], [3.82, 0.5], [3.88, 0.95], [3.97, 1.55], [4.05, 2.1], [4.2, 3.0], [4.35, 3.9], [4.5, 4.9], [4.6, 5.6]];
  const LT0 = Math.log10(5772);
  const lr = (T, L) => 0.5 * Math.log10(L) - 2 * (Math.log10(T) - LT0);
  const hP = 6.62607015e-34, cL = 2.99792458e8, kB = 1.380649e-23, Bl = (l, T) => { const x = l * 1e-9; return 1 / x ** 5 / Math.expm1(hP * cL / (x * kB * T)); };
  let ax, refB, msL, iso, cur, curGlow, ax2, hess, wdP, starBig, sunSm, key = '';
  M3D.run({
    key: 'hr', sub: 'L = 4πR²σT⁴ · Gaia DR3 (100 pk ichidagi yulduzlar)', maxDist: 18,
    scenes: [
      { id: 'nazariy', label: 'Nazariy HR', small: '(T, L, R)', kicker: 'Stefan–Bolsman qonuni', h: 'Harorat, yorqinlik va radius',
        p: 'Har bir yulduz uch o‘lchamli fazoda nuqta: log T (o‘ngga sovuqroq), log L va log R. L = 4πR²σT⁴ bo‘lgani uchun barcha yulduzlar bitta qiya tekislikda (shaffof sirt) yotadi. Oq chiziq — tanlangan R li yulduzlar, sariq chiziq — asosiy ketma-ketlik.',
        set: { view: 0 }, cam: [2.9, 1.5, 3.2, 0, 0, 0], ctl: ['lt', 'lr'] },
      { id: 'gaia', label: 'Gaia CMD', small: '(kuzatuv)', kicker: 'Gaia DR3 · 100 pk', h: 'Kuzatuv diagrammasi (Hess diagrammasi)',
        p: 'Quyoshdan 100 pk ichidagi 3354 yulduz: x — rang BP−RP, y — absolyut kattalik M_G, ustun balandligi — shu katakdagi yulduzlar soni (log). Asosiy ketma-ketlik tizmasi, gigantlar shoxi va pastda alohida oq mittilar ketma-ketligi (oq nuqtalar) ko‘rinadi.',
        set: { view: 1 }, cam: [0.6, 2.4, 3.3, 0, -0.2, 0], ctl: [], facts: false, note: false, cards: ['gaia'] },
      { id: 'yulduz', label: 'Yulduz', small: '(Quyosh bilan)', kicker: 'O‘lcham va rang', h: 'Tanlangan yulduz va Quyosh',
        p: 'Chapda — tanlangan T va R li yulduz, o‘ngda — Quyosh (o‘lcham log masshtabda siqilgan). Rang qora jism haroratidan: issiq yulduzlar havorang-oq, sovuqlari to‘q sariq-qizil. Grafikda — uning Plank spektri va ko‘rinadigan diapazon.',
        set: { view: 0 }, cam: [0, 0.4, 3.6, 0, 0.1, 0], ctl: ['lt', 'lr'], charts: ['spec'] }
    ],
    build(K) {
      const T = K.THREE;
      ax = K.axes3({ x: [4.65, 3.4, 'log₁₀ T (K)'], y: [-4.5, 6.5, 'log₁₀ L/L☉'], z: [-2, 3, 'log₁₀ R/R☉'], box: [1.4, 0.95, 1.0], fx: v => fmt(v, 1) });
      refB = K.balls(REF.length, { seg: 24, emissive: 0x444444 }); K.scene.add(refB);
      refB.set(REF.map(([, t, L]) => { const q = ax.M(Math.log10(t), Math.log10(L), Math.max(-2, Math.min(3, lr(t, L)))); return [q.x, q.y, q.z, 0.03 + 0.012 * (lr(t, L) + 2)]; }), REF.map(([, t]) => M3D.bb3(t)));
      msL = K.line(MS.length, 0xf5c45e); K.scene.add(msL); K.isoL = K.line(41, 0xffffff, { opacity: 0.9 }); K.scene.add(K.isoL);
      iso = K.surface(24, 24, { opacity: 0.35, rough: 0.6 }); iso.material.depthWrite = false; K.scene.add(iso);
      cur = new T.Mesh(new T.SphereGeometry(0.055, 32, 24), new T.MeshBasicMaterial({ color: 0xffffff })); K.scene.add(cur); curGlow = K.glow(0xffffff, 0.45, 0.9); cur.add(curGlow);
      ax2 = K.axes3({ x: [-0.5, 4.6, 'BP − RP (mag)'], y: [0, 1, 'log soni'], z: [-2, 17.5, 'M_G (mag)'], box: [1.4, 0.55, 1.3], fy: () => '' });
      const D = (window.ASTRO_DATA && window.ASTRO_DATA.hr) || [], nx = 34, nz = 39, G = Array.from({ length: nz }, () => new Array(nx).fill(0));
      D.forEach(r => { const i = Math.floor((r[0] + 0.5) / 5.1 * nx), j = Math.floor((r[1] + 2) / 19.5 * nz); if (i >= 0 && i < nx && j >= 0 && j < nz) G[j][i]++; });
      const mx = Math.log1p(Math.max(1, ...G.flat())), bs = [], cs = [];
      G.forEach((row, j) => row.forEach((c, i) => { if (!c) return; const x = -0.5 + 5.1 * (i + 0.5) / nx, m = -2 + 19.5 * (j + 0.5) / nz, q = ax2.M(x, 0, m), hgt = Math.log1p(c) / mx * 1.1; bs.push([q.x, q.z, hgt, 0.075, 0.062]); cs.push(M3D.bb3(Math.max(2600, Math.min(30000, 9000 / (0.92 * x + 1.7))))); }));
      hess = K.bars(bs.length, -0.55); hess.set(bs, cs); K.scene.add(hess);
      const wd = D.filter(r => r[2]); wdP = K.points(wd.length, 0.07); wdP.set(wd.map(r => { const q = ax2.M(r[0], 0.04, r[1]); return [q.x, q.y + 0.02, q.z]; }), [1, 1, 1]); K.scene.add(wdP);
      starBig = K.star(0.6, 0xffffff, { u: 0.55, glowSize: 3.2 }); K.scene.add(starBig);
      sunSm = K.star(0.2, 0xffe6b8, { u: 0.55, glowSize: 3.2 }); K.scene.add(sunSm);
      K.scene.add(K.floor(-1.05, 5));
    },
    update(K) {
      const { st, p, S } = K;
      const n1 = S === 'nazariy', n2 = S === 'gaia', n3 = S === 'yulduz';
      ax.group.visible = refB.visible = msL.visible = iso.visible = cur.visible = K.isoL.visible = n1;
      ax2.group.visible = hess.visible = wdP.visible = n2;
      starBig.visible = sunSm.visible = n3;
      if (n1) {
        msL.set(MS.map(([t, l]) => ax.M(t, l, Math.max(-2, Math.min(3, 0.5 * l - 2 * (t - LT0))))));
        if (!key) { key = 1; iso.setFn((u, v) => { const lt = 4.65 - 1.25 * u, r = -2 + 5 * v, ll = Math.max(-4.6, Math.min(6.6, 2 * r + 4 * (lt - LT0))); return ax.M(lt, ll, r).toArray(); }, (u) => M3D.bb3(10 ** (4.65 - 1.25 * u))); }
        const isoR = []; for (let i = 0; i <= 40; i++) { const lt = 4.65 - 1.25 * i / 40, ll = 2 * p.lr + 4 * (lt - LT0); if (ll > -4.5 && ll < 6.5) isoR.push(ax.M(lt, ll, p.lr)); } K.isoL.set(isoR);
        const q = ax.M(Math.log10(st.T), Math.log10(st.L), Math.log10(st.R)); cur.position.copy(q); cur.material.color.set(bbColor(st.T)); curGlow.material.color.set(bbColor(st.T));
        REF.forEach(([n, t, L], i) => { if (i % 1 === 0) K.label('r' + i, n, '#d7e0f3', ax.M(Math.log10(t), Math.log10(L), Math.max(-2, Math.min(3, lr(t, L)))).add(K.v3(0, 0.07, 0)), 'tk'); });
        K.label('cur', `T = ${Math.round(st.T)} K, R = ${sci(st.R)} R☉`, '#ffffff', q.clone().add(K.v3(0, 0.12, 0)));
        K.label('ms', 'asosiy ketma-ketlik', '#f5c45e', ax.M(4.2, 3.6, 0.6));
        ax.labels();
      }
      if (n2) { ax2.labels('b'); K.label('g1', 'asosiy ketma-ketlik', '#f5c45e', ax2.M(1.6, 1, 8.5)); K.label('g2', 'oq mittilar', '#ffffff', ax2.M(0.4, 0.3, 13.5)); K.label('g3', 'gigantlar', '#ffad5c', ax2.M(1.3, 0.6, 0.5)); }
      if (n3) {
        const size = R => Math.max(0.04, Math.min(1.5, 0.3 * Math.pow(R, 0.3)));
        starBig.scale.setScalar(size(st.R) / 0.6); starBig.position.set(-0.6 - size(st.R), 0.1, 0); starBig.setColor(bbColor(st.T));
        sunSm.position.set(0.9, 0.1, 0); sunSm.scale.setScalar(size(1) / 0.2);
        K.label('s1', `tanlangan: ${Math.round(st.T)} K, ${sci(st.R)} R☉`, '#ffffff', starBig.position.clone().add(K.v3(0, size(st.R) + 0.15, 0)));
        K.label('s2', 'Quyosh: 5772 K, 1 R☉', '#ffe6b8', sunSm.position.clone().add(K.v3(0, size(1) + 0.15, 0)));
      }
    },
    charts: {
      spec: { title: 'Plank spektri B_λ(T) (normallangan)', big: true, legend: [['yulduz', '#ffffff'], ['Quyosh 5772 K', '#f5c45e'], ['λ_max', '#ff7b7b']],
        draw(x, w, h, K) { const U = K.U, T = K.st.T, F = U.frame(x, w, h, { x0: 100, x1: 2500, y0: 0, y1: 1.1, xl: 'λ (nm)', pad: { l: 36, b: 30, t: 8, r: 8 } });
          const vis = [[380, '#7c3aed'], [450, '#2563eb'], [495, '#06b6d4'], [570, '#22c55e'], [590, '#eab308'], [620, '#f97316'], [750, '#dc2626']];
          for (let i = 0; i < vis.length - 1; i++) { x.fillStyle = vis[i][1] + '55'; x.fillRect(F.px(vis[i][0]), F.P.t, F.px(vis[i + 1][0]) - F.px(vis[i][0]), F.ih); }
          const cur = (TT, col, wd) => { const m = Bl(2.897771955e6 / TT, TT), pts = []; for (let l = 100; l <= 2500; l += 10) pts.push([F.px(l), F.py(Bl(l, TT) / m)]); U.path(x, pts, col, wd); };
          F.clip(); cur(5772, '#f5c45e', 1.5); cur(T, '#ffffff', 2.4); const lm = 2.897771955e6 / T; if (lm < 2500) U.path(x, [[F.px(lm), F.P.t], [F.px(lm), F.P.t + F.ih]], '#ff7b7b', 1.2, [4, 4]); F.unclip(); } }
    },
    cards: {
      gaia: { title: 'Ma’lumot manbai', html(K) { const D = (window.ASTRO_DATA && window.ASTRO_DATA.hr) || [], A = K.A; return `<div class="sim-table notranslate" translate="no"><table><tbody><tr><td>${A('Yulduzlar soni')}</td><td>${D.length}</td></tr><tr><td>${A('Oq mitti (P_WD > 0,75)')}</td><td>${D.filter(r => r[2]).length}</td></tr><tr><td>${A('Tanlanma')}</td><td>GCNS, d &lt; 100 pk</td></tr></tbody></table></div><p class="note">${A('Gaia DR3: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO); Gaia Collaboration, Smart va boshq. (2021).')}</p>`; } }
    },
    hud(K) { const { st, A, S } = K; if (S === 'gaia') return `<div class="k">${A('Gaia DR3 · 100 pk')}</div>${A('x — BP−RP rang, chuqurlik — M_G, balandlik — yulduzlar soni')}`; return `<div class="k">${A('HR diagramma')}</div>T = <b>${Math.round(st.T)} K</b> · R = <b>${sci(st.R)} R☉</b> · L = <b>${sci(st.L)} L☉</b><br>M_bol = <b>${fmt(st.Mb, 2)}</b> · λ_max = <b>${fmt(2.8978e6 / st.T, 0)} nm</b>`; }
  });
})();
