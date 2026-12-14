/* 3D model: Sun'iy yo'ldosh — orbita, yer ustidagi izi va Qo'qondan ko'rinishi (A15).
   Dunyo birligi = Yer radiusi; inersial tizim: Yer sutkalik aylanadi, orbita tekisligi qo'zg'almas.
   Sahnalar: 1 — orbita va aylanuvchi Yer; 2 — yer ustidagi iz (3D shar + tekis xarita); 3 — Qo'qon kuzatuvchisi:
   ko'rinish konusi va osmondagi yo'l (azimut–balandlik diagrammasi). */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, SIMS = window.AKU_SIMS, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const RE = 6378.137, TSID = 86164.0905, WE = TAU / TSID, QLAT = 40.53 * D2R, QLON = 70.94 * D2R;
  const LAND = [
    [[-17, 15], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -15], [35, -25], [20, -35], [12, -18], [9, 4], [-8, 4], [-17, 15]],
    [[-10, 36], [-9, 43], [-2, 48], [5, 52], [10, 55], [5, 58], [12, 60], [25, 70], [40, 67], [60, 70], [80, 73], [105, 78], [140, 72], [180, 68], [180, 62], [160, 60], [140, 50], [130, 42], [122, 40], [121, 30], [110, 20], [105, 10], [100, 13], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [50, 30], [48, 28], [56, 24], [59, 22], [52, 16], [43, 13], [35, 28], [34, 32], [28, 37], [26, 41], [22, 37], [14, 40], [8, 44], [3, 42], [-10, 36]],
    [[-168, 66], [-140, 70], [-95, 72], [-80, 73], [-62, 60], [-55, 50], [-66, 44], [-75, 35], [-81, 25], [-97, 26], [-97, 18], [-87, 16], [-83, 9], [-78, 8], [-92, 15], [-105, 20], [-112, 30], [-118, 34], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60], [-168, 66]],
    [[-78, 8], [-60, 10], [-50, 0], [-35, -5], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-73, -37], [-71, -18], [-81, -5], [-78, 8]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [115, -34], [114, -22]],
    [[-50, 60], [-43, 60], [-20, 70], [-20, 82], [-60, 82], [-72, 77], [-55, 68], [-50, 60]],
    [[-180, -70], [-90, -72], [0, -69], [90, -67], [180, -70], [180, -90], [-180, -90], [-180, -70]]
  ];
  function earthTex(T) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#0d2f5c'); g.addColorStop(0.5, '#124a86'); g.addColorStop(1, '#0d2f5c'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
    const P = ([lo, la]) => [(lo + 180) / 360 * 2048, (90 - la) / 180 * 1024];
    LAND.forEach((poly, i) => { x.beginPath(); poly.forEach((q, j) => { const [a, b] = P(q); j ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fillStyle = i === 6 ? '#e8eef6' : i === 5 ? '#dfe8f2' : '#3d7a43'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.stroke(); });
    const r = window.AKU_SIM_UTIL.rng(5); x.globalAlpha = 0.07; for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? '#0b2a1a' : '#9b7b4a'; x.beginPath(); x.arc(r() * 2048, 150 + r() * 724, 2 + r() * 8, 0, TAU); x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1.2; for (let lo = -180; lo <= 180; lo += 30) { const [a] = P([lo, 0]); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, 1024); x.stroke(); } for (let la = -60; la <= 60; la += 30) { const [, b] = P([0, la]); x.beginPath(); x.moveTo(0, b); x.lineTo(2048, b); x.stroke(); }
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // ECEF (km) → Yer ichidagi lokal koordinatalar (Yer radiusi birlik, y — shimol)
  const LL = (lon, lat, r = 1) => [r * Math.cos(lat) * Math.cos(lon), r * Math.sin(lat), -r * Math.cos(lat) * Math.sin(lon)];
  function azel(st, p, t) {
    const u = st.n * t, i = p.inc * D2R, Om = p.raan * D2R;
    const x = st.a * (Math.cos(Om) * Math.cos(u) - Math.sin(Om) * Math.sin(u) * Math.cos(i)), y = st.a * (Math.sin(Om) * Math.cos(u) + Math.cos(Om) * Math.sin(u) * Math.cos(i)), z = st.a * Math.sin(u) * Math.sin(i);
    const th = WE * t, xe = x * Math.cos(th) + y * Math.sin(th), ye = -x * Math.sin(th) + y * Math.cos(th);
    const o = [RE * Math.cos(QLAT) * Math.cos(QLON), RE * Math.cos(QLAT) * Math.sin(QLON), RE * Math.sin(QLAT)], d = [xe - o[0], ye - o[1], z - o[2]], rr = Math.hypot(...d);
    const up = [Math.cos(QLAT) * Math.cos(QLON), Math.cos(QLAT) * Math.sin(QLON), Math.sin(QLAT)], east = [-Math.sin(QLON), Math.cos(QLON), 0], north = [-Math.sin(QLAT) * Math.cos(QLON), -Math.sin(QLAT) * Math.sin(QLON), Math.cos(QLAT)];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return { el: Math.asin(dot(d, up) / rr), az: (Math.atan2(dot(d, east), dot(d, north)) + TAU) % TAU, rr, inert: [x, y, z] };
  }
  let earth, atm, sat, satGlow, orbitL, track, cone, obs, pass = [], sunL;
  M3D.run({
    key: 'sputnik', sub: 'aylanuvchi Yer · orbita tekisligi · Qo‘qondan ko‘rinish', maxDist: 40, near: 0.01,
    scenes: [
      { id: 'orbita', label: 'Orbita', kicker: 'Inersial tizim', h: 'Yo‘ldosh orbitasi va aylanuvchi Yer',
        p: 'Orbita tekisligi yulduzlarga nisbatan qo‘zg‘almas (Ω, i), Yer esa uning ostida sutkada bir marta aylanadi. Davr T = 2π√(a³/μ⊕) balandlik bilan o‘sadi; quyi orbitada yo‘ldosh sutkada ~16 marta aylanadi.',
        cam: K => { const a = K.st.a / RE; return [a * 1.9 + 1, a * 1.1 + 0.6, a * 2.2 + 1.5, 0, 0, 0]; }, ctl: ['lh', 'inc', 'raan', 'sp'] },
      { id: 'iz', label: 'Yer ustidagi iz', kicker: 'Ground track', h: 'Yer ustidagi iz',
        p: 'Iz har aylanishda Yer aylanishi hisobiga g‘arbga Δλ = 360°·T/T_sid ga siljiydi. Izning eng shimoliy va janubiy kengligi orbita og‘ishi i ga teng (i ≤ 90° da). Yashil — Qo‘qondan ko‘rinadigan qism.',
        cam: [1.2, 1.9, 2.6, 0, 0, 0], ctl: ['lh', 'inc', 'raan', 'sp', 'elmin'], charts: ['map'] },
      { id: 'kuzatuv', label: 'Qo‘qondan', small: 'ko‘rinishi', kicker: 'Kuzatuvchi', h: 'Qo‘qon osmonidagi yo‘l',
        p: 'Konus — Qo‘qondan yo‘ldosh minimal balandlik burchagidan yuqorida ko‘rinadigan hudud. Yo‘ldosh shu konusga kirsa, osmonda g‘arbdan sharqqa qarab o‘tadi. Diagramma — osmon gumbazi: markaz zenit, chekka ufq.',
        cam: K => { const v = LL(QLON, QLAT, 1); return [v[0] * 2.6 + 0.6, v[1] * 2.6 + 0.5, v[2] * 2.6, v[0] * 0.8, v[1] * 0.8, v[2] * 0.8]; }, ctl: ['lh', 'inc', 'raan', 'sp', 'elmin'], charts: ['sky'] }
    ],
    onCompute(K, ch) { if (ch && !['sp', 'elmin', 'scene'].includes(ch)) pass = []; },
    build(K) {
      const T = K.THREE;
      earth = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.MeshStandardMaterial({ map: earthTex(T), roughness: 0.85, metalness: 0.02 })); K.scene.add(earth);
      atm = new T.Mesh(new T.SphereGeometry(1.025, 64, 48), new T.MeshBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0.12, side: T.BackSide })); K.scene.add(atm);
      const g = K.glow(0x6fb7ff, 2.9, 0.35); K.scene.add(g);
      K.sunLight.position.set(8, 3, 5); K.sunLight.intensity = 1.35; K.hemi.intensity = 0.28;
      sat = new T.Group(); const body = new T.Mesh(new T.BoxGeometry(0.04, 0.025, 0.025), new T.MeshStandardMaterial({ color: 0xd8dee9, metalness: 0.6, roughness: 0.3 }));
      const panel = new T.Mesh(new T.BoxGeometry(0.15, 0.002, 0.035), new T.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.4, roughness: 0.4, emissive: 0x0b1a44 })); sat.add(body, panel); K.scene.add(sat);
      satGlow = K.glow(0xffffff, 0.18, 0.9); sat.add(satGlow);
      orbitL = K.line(241, 0xf5c45e, { opacity: 0.85 }); K.scene.add(orbitL);
      track = K.line(1800, 0x5ee7f7, { colors: true }); earth.add(track);
      obs = new T.Mesh(new T.SphereGeometry(0.018, 16, 12), new T.MeshBasicMaterial({ color: 0xff7b7b })); earth.add(obs); obs.position.set(...LL(QLON, QLAT, 1.003));
      cone = new T.Mesh(new T.ConeGeometry(1, 1, 64, 1, true), new T.MeshBasicMaterial({ color: 0x4ef2b0, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false })); earth.add(cone);
    },
    update(K) {
      const { st, p, S } = K, th = WE * st.t, a = st.a / RE;
      earth.rotation.y = th; // Yer o'qi atrofida aylanadi (ECEF → inersial)
      const pts = []; for (let k = 0; k <= 240; k++) { const u = TAU * k / 240, i = p.inc * D2R, Om = p.raan * D2R; const x = Math.cos(Om) * Math.cos(u) - Math.sin(Om) * Math.sin(u) * Math.cos(i), y = Math.sin(Om) * Math.cos(u) + Math.cos(Om) * Math.sin(u) * Math.cos(i), z = Math.sin(u) * Math.sin(i); pts.push([x * a, z * a, -y * a]); }
      orbitL.set(pts);
      const q = azel(st, p, st.t), I = q.inert.map(v => v / RE); sat.position.set(I[0], I[2], -I[1]); sat.lookAt(0, 0, 0);
      const tr = st.trail.map(([lo, la]) => LL(lo, la, 1.006)); track.set(tr); track.colors(st.trail.map(t => (t[2] ? [0.31, 0.95, 0.69] : [0.37, 0.72, 0.97])));
      // ko'rinish konusi: Qo'qondan el ≥ elmin bo'lgan hudud chegarasi — orbitaning balandligida
      const eps = p.elmin * D2R, lam = Math.acos(Math.min(1, Math.cos(eps) / a)) - eps, R0 = a * Math.sin(lam), H0 = a * Math.cos(lam) - 1;
      cone.visible = S !== 'orbita'; const up = K.v3(...LL(QLON, QLAT, 1)).normalize(); cone.scale.set(R0, H0, R0);
      cone.quaternion.setFromUnitVectors(K.v3(0, -1, 0), up); cone.position.copy(up.clone().multiplyScalar(1 + H0 / 2));
      if (q.el > eps) { if (!pass.length || st.t - pass[pass.length - 1][2] > 5) pass.push([q.az, q.el, st.t]); if (pass.length > 600) pass.shift(); }
      K.label('sat', q.el > eps ? 'yo‘ldosh — Qo‘qondan ko‘rinadi' : 'yo‘ldosh', q.el > eps ? '#4ef2b0' : '#f5c45e', sat.position.clone().add(K.v3(0, 0.08, 0)), null, 1);
      K.label('q', 'Qo‘qon', '#ff7b7b', obs.getWorldPosition(K.v3(0, 0, 0)).multiplyScalar(1.02), null, 1);
      if (S === 'orbita') K.label('h', `h = ${fmt(st.a - RE, 0)} km · T = ${fmt(st.T / 60, 1)} daq`, '#f5c45e', K.v3(pts[60][0], pts[60][1] + 0.1, pts[60][2]));
    },
    charts: {
      map: { title: 'Yer ustidagi iz (tekis xarita)', big: true, legend: [['iz', '#5ee7f7'], ['Qo‘qondan ko‘rinadi', '#4ef2b0'], ['Qo‘qon', '#ff7b7b']],
        draw(x, w, h, K) { const U = K.U, st = K.st; const F = U.frame(x, w, h, { x0: -180, x1: 180, y0: -90, y1: 90, xl: 'uzunlik λ, °', pad: { l: 36, b: 28, t: 6, r: 6 }, ntx: 6 });
          x.save(); x.fillStyle = 'rgba(61,122,67,.55)'; LAND.forEach(poly => { x.beginPath(); poly.forEach(([lo, la], j) => (j ? x.lineTo(F.px(lo), F.py(la)) : x.moveTo(F.px(lo), F.py(la)))); x.closePath(); x.fill(); }); x.restore();
          F.clip(); let prev = null; st.trail.forEach(([lo, la, v]) => { const L = lo / D2R, B = la / D2R; if (prev && Math.abs(L - prev[0]) < 180) U.path(x, [[F.px(prev[0]), F.py(prev[1])], [F.px(L), F.py(B)]], v ? '#4ef2b0' : '#5ee7f7', v ? 2.4 : 1.3); prev = [L, B]; });
          U.dot(x, F.px(QLON / D2R), F.py(QLAT / D2R), 4, '#ff7b7b', '#fff'); if (st.cur) U.dot(x, F.px(st.cur.lon / D2R), F.py(st.cur.lat / D2R), 4, '#f5c45e', '#fff'); F.unclip(); } },
      sky: { title: 'Qo‘qon osmoni: azimut–balandlik', big: true, legend: [['yo‘ldosh yo‘li', '#4ef2b0'], ['minimal balandlik', '#f5c45e']],
        draw(x, w, h, K) { const cx = w / 2, cy = h / 2 + 10, R = Math.min(w, h) / 2 - 24, P = (az, el) => { const r = R * (1 - el / (Math.PI / 2)); return [cx + r * Math.sin(az), cy - r * Math.cos(az)]; };
          x.strokeStyle = '#2a3d66'; x.lineWidth = 1; [0, 30, 60].forEach(e => { x.beginPath(); x.arc(cx, cy, R * (1 - e / 90), 0, TAU); x.stroke(); });
          x.strokeStyle = '#f5c45e'; x.setLineDash([4, 4]); x.beginPath(); x.arc(cx, cy, R * (1 - K.p.elmin / 90), 0, TAU); x.stroke(); x.setLineDash([]);
          x.fillStyle = '#a9b8d6'; x.font = '11px Inter, sans-serif'; x.textAlign = 'center'; [['Sh', 0], ['Q', Math.PI / 2], ['J', Math.PI], ['G‘', 3 * Math.PI / 2]].forEach(([t, a]) => { const [px, py] = P(a, -0.16); x.fillText(K.A(t), px, py + 4); });
          let prev = null; pass.forEach(([az, el, t]) => { const q = P(az, el); if (prev && t - prev[2] < 400) { x.strokeStyle = '#4ef2b0'; x.lineWidth = 2; x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(q[0], q[1]); x.stroke(); } prev = [q[0], q[1], t]; });
          const q = azel(K.st, K.p, K.st.t); if (q.el > 0) { const [px, py] = P(q.az, q.el); x.fillStyle = '#f5c45e'; x.beginPath(); x.arc(px, py, 4.5, 0, TAU); x.fill(); }
          x.fillStyle = '#d7e0f3'; x.textAlign = 'left'; x.font = '10.5px Inter, sans-serif'; x.fillText(K.A(`h ${fmt(q.el / D2R, 1)}° · A ${fmt(q.az / D2R, 1)}° · ${fmt(q.rr, 0)} km`), 6, 12); } }
    },
    hud(K) { const { st, p, A } = K, q = azel(st, p, st.t); return `<div class="k">${A('Sun’iy yo‘ldosh · aylana orbita')}</div>h = <b>${fmt(st.a - RE, 0)} km</b> · T = <b>${fmt(st.T / 60, 1)} ${A('daqiqa')}</b> · v = <b>${fmt(st.v, 2)} km/s</b><br>${A('Qo‘qondan')}: ${A('balandlik')} <b>${fmt(q.el / D2R, 1)}°</b> · ${A('ko‘rinishda jami')} <b>${fmt(st.tvis / 60, 1)} ${A('daqiqa')}</b>`; }
  });
})();
