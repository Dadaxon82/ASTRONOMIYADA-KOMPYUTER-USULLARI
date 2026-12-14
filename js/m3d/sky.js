/* 3D model: Osmon koordinatalari — ekvatorial, gorizontal (Qo'qon) va galaktik tizimlar (4-ma'ruza).
   Bitta osmon sferasi; sahna almashganda sfera tegishli tizim «tepaga» qaraydigan qilib silliq buriladi:
   1 — olam qutbi tepada (α, δ), 2 — zenit tepada, ufq tekisligi (A, h), 3 — galaktika shimoliy qutbi tepada (l, b). */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, TAU = Math.PI * 2, D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const GAL = [[-0.0548755604162154, -0.8734370902348850, -0.4838350155487132], [0.4941094278755837, -0.4448296299600112, 0.7469822444972189], [-0.8676661490190047, -0.1980763734312015, 0.4559837761750669]];
  const EPS = 23.4392911 * D2R, PHI = 40.53 * D2R, RS = 1.5;
  const BRIGHT = [['Sirius', 101.287, -16.716], ['Kanopus', 95.988, -52.696], ['Arktur', 213.915, 19.182], ['Vega', 279.235, 38.784], ['Kapella', 79.172, 45.998], ['Rigel', 78.634, -8.202], ['Protsion', 114.826, 5.225], ['Betelgeyze', 88.793, 7.407],
    ['Axernar', 24.429, -57.237], ['Altair', 297.696, 8.868], ['Aldebaran', 68.980, 16.509], ['Antares', 247.352, -26.432], ['Spika', 201.298, -11.161], ['Polluks', 116.329, 28.026], ['Fomalgaut', 344.413, -29.622], ['Deneb', 310.358, 45.280], ['Regul', 152.093, 11.967], ['Qutb yulduzi', 37.955, 89.264]];
  const vec = (a, d) => [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  const B = (v, r = RS) => [v[0] * r, v[2] * r, -v[1] * r]; // ekvatorial dekart → dunyo (z → yuqori)
  const nrm = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const slerp = (a, b, t) => { const om = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); if (om < 1e-6) return a; const s = Math.sin(om); return a.map((c, i) => (Math.sin((1 - t) * om) * c + Math.sin(t * om) * b[i]) / s); };
  const circle = (f, n = 180) => { const pts = []; for (let k = 0; k <= n; k++) pts.push(B(f(k / n * TAU))); return pts; };
  let grp, sel, selGlow, lines = {}, stars, horizon, compass, earth, qT = null;
  function frameR(K, S) { // R qatorlari — yangi tizim o'qlari (ekvatorial koordinatalarda)
    if (S === 'galaktik') return GAL;
    if (S === 'ufq') { const up = vec(K.p.lst * 15 * D2R, PHI), n = nrm([0 - up[2] * up[0], 0 - up[2] * up[1], 1 - up[2] * up[2]]), e = cross(n, up); return [e, n, up]; }
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  }
  function quatFor(K, S) { const T = K.THREE, R = frameR(K, S), Bm = new T.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1), Rm = new T.Matrix4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1);
    const M = Bm.clone().multiply(Rm).multiply(Bm.clone().invert()); return new T.Quaternion().setFromRotationMatrix(M); }
  M3D.run({
    key: 'sky', sub: 'ekvatorial · gorizontal (Qo‘qon, φ = 40,53°) · galaktik', maxDist: 14,
    scenes: [
      { id: 'ekvatorial', label: 'Ekvatorial', small: '(α, δ)', kicker: 'Olam qutbi tepada', h: 'Ekvatorial tizim: α va δ',
        p: 'Osmon sferasi Yer o‘qi atrofida aylanadi; olam ekvatori (ko‘k) va olam qutbi tizim asosidir. To‘g‘ri chiqish α ekvator bo‘ylab bahor nuqtasidan, og‘ish δ ekvatordan qutbgacha o‘lchanadi. Sariq — ekliptika (ε = 23,44°), binafsha — galaktika tekisligi.',
        set: { proj: 0 }, cam: [3.2, 1.6, 3.4, 0, 0, 0], ctl: ['star', 'ra', 'dec'] },
      { id: 'ufq', label: 'Gorizontal', small: '(Qo‘qon)', kicker: 'Zenit tepada', h: 'Gorizontal tizim: azimut va balandlik',
        p: 'Kuzatuvchi uchun asosiy tekislik — ufq. Balandlik h ufqdan, azimut A shimoldan sharqqa o‘lchanadi. Yulduz vaqti o‘tgan sari butun sfera olam qutbi (Qutb yulduzi yonida, h = φ) atrofida aylanadi: yulduz sharqdan chiqib, meridianda eng baland bo‘ladi.',
        set: { proj: 0 }, cam: [2.6, 1.2, 3.2, 0, 0.2, 0], ctl: ['star', 'lst'], charts: ['alt'] },
      { id: 'galaktik', label: 'Galaktik', small: '(l, b)', kicker: 'Galaktika qutbi tepada', h: 'Galaktik tizim: l va b',
        p: 'Asosiy tekislik — Somon yo‘li tekisligi, l = 0° Galaktika markazi (Qavs yulduz turkumi) yo‘nalishi. O‘tkazish — 3×3 aylantirish matritsasi bilan (Astropy ICRS → Galactic bilan bir xil). Xaritada Hammer–Aitoff proyeksiyasi.',
        set: { proj: 1 }, cam: [3.0, 1.4, 3.3, 0, 0, 0], ctl: ['star', 'ra', 'dec'], charts: ['map'] }
    ],
    build(K) {
      const T = K.THREE;
      grp = new T.Group(); K.scene.add(grp);
      const sph = new T.Mesh(new T.SphereGeometry(RS, 64, 48), new T.MeshPhysicalMaterial({ color: 0x1b3a7a, transparent: true, opacity: 0.12, roughness: 0.1, metalness: 0, side: T.DoubleSide, depthWrite: false })); grp.add(sph);
      const grid = []; for (let d = -60; d <= 60; d += 30) grid.push(circle(t => vec(t, d * D2R), 96)); for (let h = 0; h < 24; h += 2) { const pts = []; for (let k = 0; k <= 48; k++) pts.push(B(vec(h * 15 * D2R, -Math.PI / 2 + Math.PI * k / 48))); grid.push(pts); }
      grid.forEach(pts => { const l = K.line(pts.length, 0x33507f, { opacity: 0.5 }); l.set(pts); grp.add(l); });
      const add = (k, pts, col, o) => { lines[k] = K.line(pts.length || 400, col, o); if (pts.length) lines[k].set(pts); grp.add(lines[k]); };
      add('eq', circle(t => vec(t, 0)), 0x5ee7f7);
      add('ecl', circle(t => { const v = vec(t, 0); return [v[0], v[1] * Math.cos(EPS) - v[2] * Math.sin(EPS), v[1] * Math.sin(EPS) + v[2] * Math.cos(EPS)]; }), 0xf5c45e, { dash: [0.08, 0.05] });
      add('gal', circle(t => { const g = vec(t, 0); return [GAL[0][0] * g[0] + GAL[1][0] * g[1] + GAL[2][0] * g[2], GAL[0][1] * g[0] + GAL[1][1] * g[1] + GAL[2][1] * g[2], GAL[0][2] * g[0] + GAL[1][2] * g[1] + GAL[2][2] * g[2]]; }), 0xb9a2ff);
      ['ha', 'dc', 'vert', 'hz'].forEach((k, i) => add(k, [], [0x4ef2b0, 0xff7b7b, 0x4ef2b0, 0xff9f43][i], { opacity: 0.95 }));
      const axis = K.line(2, 0xa9b8d6, { dash: [0.05, 0.04] }); axis.set([B([0, 0, -1.25]), B([0, 0, 1.25])]); grp.add(axis);
      // Somon yo'li — galaktik tekislik bo'ylab yorug' nuqtalar buluti
      const r = K.U.rng(11), mw = [], mc = []; for (let i = 0; i < 2400; i++) { const l = r() * TAU, b = K.U.gauss(r) * (0.06 + 0.1 * Math.exp(-((l > Math.PI ? l - TAU : l) ** 2) / 0.8)), g = vec(l, b); const e = [GAL[0][0] * g[0] + GAL[1][0] * g[1] + GAL[2][0] * g[2], GAL[0][1] * g[0] + GAL[1][1] * g[1] + GAL[2][1] * g[2], GAL[0][2] * g[0] + GAL[1][2] * g[1] + GAL[2][2] * g[2]]; mw.push(B(e, RS * 0.995)); const k = 0.25 + 0.35 * r(); mc.push([k * 0.8, k * 0.75, k]); }
      const mwP = K.points(2400, 0.05); mwP.set(mw, mc); grp.add(mwP);
      stars = K.points(BRIGHT.length, 0.12); stars.set(BRIGHT.map(b => B(vec(b[1] * D2R, b[2] * D2R), RS * 1.002)), BRIGHT.map(() => [1, 0.95, 0.85])); grp.add(stars);
      sel = new T.Mesh(new T.SphereGeometry(0.035, 20, 16), new T.MeshBasicMaterial({ color: 0xff7b7b })); grp.add(sel); selGlow = K.glow(0xff7b7b, 0.3, 0.9); sel.add(selGlow);
      earth = new T.Mesh(new T.SphereGeometry(0.22, 48, 32), new T.MeshStandardMaterial({ map: K.planetTex(['#174a7e', '#2f7a46', '#1d5d99', '#e8eef6'], { seed: 7, bands: 10 }), roughness: 0.8 })); grp.add(earth);
      horizon = new T.Mesh(new T.CircleGeometry(RS, 96), new T.MeshStandardMaterial({ color: 0x1f3a2a, transparent: true, opacity: 0.55, side: T.DoubleSide, roughness: 0.9, depthWrite: false })); horizon.rotation.x = -Math.PI / 2; K.scene.add(horizon);
      compass = K.line(97, 0x6fbf73); compass.set(Array.from({ length: 97 }, (_, k) => [RS * Math.cos(k / 96 * TAU), 0.002, RS * Math.sin(k / 96 * TAU)])); K.scene.add(compass);
      K.hemi.intensity = 0.8;
    },
    update(K, dt) {
      const { st, p, S } = K, T = K.THREE;
      const qt = quatFor(K, S); grp.quaternion.slerp(qt, K.RM ? 1 : Math.min(1, dt * 3));
      const a = p.ra * D2R, d = p.dec * D2R, s = vec(a, d);
      sel.position.set(...B(s, RS * 1.004));
      // soat doirasi (qutbdan yulduz orqali ekvatorgacha) va og'ish yoyi
      const pole = [0, 0, 1], eqp = vec(a, 0), ha = [], dc = []; for (let k = 0; k <= 40; k++) { ha.push(B(slerp(pole, eqp, k / 40), RS * 1.003)); dc.push(B(slerp(eqp, s, k / 40), RS * 1.006)); }
      lines.ha.set(ha); lines.dc.set(dc);
      const up = vec(p.lst * 15 * D2R, PHI), hp = nrm(s.map((c, i) => c - dot(s, up) * up[i])), vt = [], hz = [];
      for (let k = 0; k <= 40; k++) vt.push(B(slerp(hp, s, k / 40), RS * 1.006));
      const n = nrm([-up[2] * up[0], -up[2] * up[1], 1 - up[2] * up[2]]); for (let k = 0; k <= 40; k++) hz.push(B(slerp(n, hp, k / 40), RS * 1.006));
      lines.vert.set(vt); lines.hz.set(hz);
      const hor = S === 'ufq'; lines.vert.visible = lines.hz.visible = hor; lines.ha.visible = lines.dc.visible = !hor; horizon.visible = compass.visible = hor; earth.visible = !hor;
      earth.rotation.y = 0;
      const W = v => K.v3(...B(v, RS * 1.08)).applyQuaternion(grp.quaternion);
      BRIGHT.forEach((b, i) => { const v = vec(b[1] * D2R, b[2] * D2R); K.label('s' + i, b[0], '#e8e2cf', W(v), 'tk'); });
      const nm = +p.star > 0 ? BRIGHT[+p.star - 1][0] : 'tanlangan nuqta';
      K.label('sel', nm, '#ff7b7b', K.v3(...B(s, RS * 1.12)).applyQuaternion(grp.quaternion));
      if (!hor) { K.label('ncp', 'olam shimoliy qutbi', '#a9b8d6', K.v3(...B([0, 0, 1], 1.32)).applyQuaternion(grp.quaternion)); K.label('eq', 'olam ekvatori', '#5ee7f7', W(vec(200 * D2R, 0))); K.label('ecl', 'ekliptika', '#f5c45e', W(vec(240 * D2R, -20 * D2R))); }
      const g60 = vec(60 * D2R, 0); K.label('gal', 'Somon yo‘li (b = 0°)', '#b9a2ff', W([0, 1, 2].map(i => GAL[0][i] * g60[0] + GAL[1][i] * g60[1] + GAL[2][i] * g60[2])));
      if (hor) { [['Sh', [0, 0, -1]], ['J', [0, 0, 1]], ['Sharq', [1, 0, 0]], ['G‘arb', [-1, 0, 0]]].forEach(([t, v]) => K.label('c' + t, t, '#9fe0a3', K.v3(v[0] * RS * 1.08, 0.04, v[2] * RS * 1.08))); K.label('zen', 'zenit', '#a9b8d6', K.v3(0, RS * 1.08, 0)); K.label('h', `h = ${fmt(st.alt * R2D, 1)}°`, '#4ef2b0', K.v3(...B(slerp(hp, s, 0.5), RS * 1.1)).applyQuaternion(grp.quaternion)); }
      void T;
    },
    charts: {
      alt: { title: 'Yulduz balandligi sutka davomida (Qo‘qon)', big: true, legend: [['balandlik h', '#4ef2b0'], ['joriy yulduz vaqti', '#ff7b7b']],
        draw(x, w, h, K) { const U = K.U, p = K.p, d = p.dec * D2R, pts = []; for (let i = 0; i <= 96; i++) { const lst = i / 4, H = (lst * 15 - p.ra) * D2R; pts.push([lst, Math.asin(Math.sin(PHI) * Math.sin(d) + Math.cos(PHI) * Math.cos(d) * Math.cos(H)) * R2D]); }
          const F = U.frame(x, w, h, { x0: 0, x1: 24, y0: -90, y1: 90, xl: 'mahalliy yulduz vaqti (soat)', pad: { l: 40, b: 30, t: 8, r: 8 } });
          x.fillStyle = 'rgba(31,58,42,.55)'; x.fillRect(F.P.l, F.py(0), F.iw, F.py(-90) - F.py(0));
          F.clip(); U.path(x, pts.map(q => [F.px(q[0]), F.py(q[1])]), '#4ef2b0', 2.2); U.dot(x, F.px(p.lst), F.py(K.st.alt * R2D), 4.5, '#ff7b7b', '#fff'); F.unclip(); } },
      map: { title: 'Galaktik xarita (Hammer–Aitoff)', big: true, legend: [['yorqin yulduzlar', '#e8e2cf'], ['tanlangan', '#ff7b7b'], ['ekliptika', '#f5c45e']],
        draw(x, w, h, K) { const cx = w / 2, cy = h / 2, R = Math.min(w / 2 - 8, h - 16) * 0.98;
          const P = (l, b) => { let L = l > Math.PI ? l - TAU : l; L = -L; const z = Math.sqrt(1 + Math.cos(b) * Math.cos(L / 2)); return [cx + R * Math.cos(b) * Math.sin(L / 2) / z, cy - R / 2 * Math.sin(b) / z]; };
          x.strokeStyle = '#33507f'; x.lineWidth = 1; x.beginPath(); for (let k = 0; k <= 180; k++) { const t = k / 180 * TAU, q = [cx + R * Math.cos(t), cy + R / 2 * Math.sin(t)]; k ? x.lineTo(...q) : x.moveTo(...q); } x.stroke();
          x.strokeStyle = 'rgba(185,162,255,.6)'; x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.stroke();
          const g = (a, dd) => { const v = vec(a, dd), q = [0, 1, 2].map(i => GAL[i][0] * v[0] + GAL[i][1] * v[1] + GAL[i][2] * v[2]); let l = Math.atan2(q[1], q[0]); if (l < 0) l += TAU; return [l, Math.asin(q[2])]; };
          x.fillStyle = '#f5c45e'; for (let k = 0; k < 180; k++) { const t = k / 180 * TAU, v = vec(t, 0), e = [v[0], v[1] * Math.cos(EPS) - v[2] * Math.sin(EPS), v[1] * Math.sin(EPS) + v[2] * Math.cos(EPS)], l = Math.atan2(e[1], e[0]); const [ll, bb] = g(l, Math.asin(e[2])); const [px, py] = P(ll, bb); x.fillRect(px, py, 1.5, 1.5); }
          x.font = '10px Inter, sans-serif'; BRIGHT.forEach(b => { const [l, bb] = g(b[1] * D2R, b[2] * D2R), [px, py] = P(l, bb); x.fillStyle = '#e8e2cf'; x.beginPath(); x.arc(px, py, 2, 0, TAU); x.fill(); });
          const [l, bb] = g(K.p.ra * D2R, K.p.dec * D2R), [px, py] = P(l, bb); x.fillStyle = '#ff7b7b'; x.beginPath(); x.arc(px, py, 4.5, 0, TAU); x.fill();
          x.fillStyle = '#d7e0f3'; x.textAlign = 'center'; x.fillText(K.A('l = 0° (Galaktika markazi)'), cx, cy + 12); } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Osmon koordinatalari · J2000')}</div>α = <b>${fmt(p.ra, 2)}°</b>, δ = <b>${fmt(p.dec, 2)}°</b> · l = <b>${fmt(st.l * R2D, 2)}°</b>, b = <b>${fmt(st.b * R2D, 2)}°</b><br>${A('Qo‘qon')}: A = <b>${fmt(st.az, 1)}°</b>, h = <b>${fmt(st.alt * R2D, 1)}°</b> · ${A(st.alt > 0 ? 'ufqdan yuqorida' : 'ufqdan pastda')}`; }
  });
})();
