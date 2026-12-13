/* 3D model: ADQL so'rov konstruktori — NASA Exoplanet Archive (14-ma'ruza).
   Sahnalar: 1 — so'rov fazosi: davr × masofa × radius (log), WHERE va TOP N natijalari, ADQL matni;
   2 — Quyosh atrofidagi 3D xarita: sayyorali yulduzlar haqiqiy (RA, Dec, d) bo'yicha;
   3 — kashf usullarini taqqoslash: yillar bo'yicha ustunlar va usullarning «tanlash effekti». */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, D2R = Math.PI / 180;
  const METH = ['Barchasi', 'Transit', 'Radial Velocity', 'Microlensing', 'Imaging', 'Transit Timing Variations'];
  const MC = { 'Transit': '#5ee7f7', 'Radial Velocity': '#f5c45e', 'Imaging': '#ff7b9c', 'Transit Timing Variations': '#4ef2b0', 'Eclipse Timing Variations': '#b9a2ff', 'Microlensing': '#ffffff' };
  const GREY = [0.3, 0.35, 0.44], CY = [0.37, 0.9, 0.97], AM = [0.96, 0.77, 0.37];
  let ax1, all1, hit1, top1, drops, cut, sun, shells = [], all2, top2, ax3, bars3;
  const lr = d => 0.45 * Math.log10(1 + d / 2); // xarita: masofaning logarifmik radiusi
  const at2 = r => { const ra = r[11] * D2R, de = r[12] * D2R, R = lr(r[9] || 1); return [R * Math.cos(de) * Math.cos(ra), R * Math.sin(de), -R * Math.cos(de) * Math.sin(ra)]; };
  const med = a => { const s = a.filter(v => v !== null && Number.isFinite(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
  M3D.run({
    key: 'adql', sub: 'TAP · pscomppars jadvali · 700 ta sayyoralik namuna', maxDist: 14,
    scenes: [
      { id: 'sorov', label: 'So‘rov fazosi', kicker: 'SELECT … WHERE … ORDER BY', h: 'Har bir shart — fazoni kesish',
        p: 'Nuqtalar — namunadagi 700 ta sayyora: orbital davr P, tizimgacha masofa d va radius R (uchala o‘q logarifmik). WHERE shartlari fazodan «quti» qirqadi: mos qatorlar havorang, ORDER BY va TOP N tanlagan natijalar — sariq sharlar. Pastda konstruktor yozgan haqiqiy ADQL so‘rovi va natija jadvali.',
        cam: [2.3, 1.6, 2.6, 0, 0, 0], ctl: ['m', 'r0', 'r1', 'lp', 'ld', 'y0', 'o', 'top'], extra: true, extraTitle: 'ADQL so‘rovi va natija' },
      { id: 'xarita', label: 'Osmon xaritasi', small: '(RA, Dec, d)', kicker: 'Quyosh atrofida', h: 'Sayyorali yulduzlar fazoda',
        p: 'Markazda — Quyosh. Har bir yulduz o‘zining haqiqiy rektaszensiya, og‘ish va masofasi bo‘yicha joylashgan (radius logarifmik: halqalar — 10, 100 va 1000 pk). Transit sayyoralarining zich «dastasi» — Kepler teleskopi kuzatgan Lira–Oqqush maydoni; radial tezlik usuli esa yaqin, yorqin yulduzlarni topadi.',
        cam: [1.6, 1.2, 2.2, 0, 0, 0], ctl: ['m', 'ld', 'top', 'o'] },
      { id: 'usullar', label: 'Kashf usullari', kicker: 'Usullarni taqqoslash', h: 'Har bir usul nimani yaxshi topadi?',
        p: 'Ustunlar — namunadagi sayyoralarning kashf yili va usuli bo‘yicha soni. Jadvalda usullarning «tanlash effekti»: transit — qisqa davrli, uzoqdagi sayyoralarni, radial tezlik — yaqin yulduzlarning massiv sayyoralarini, to‘g‘ridan-to‘g‘ri tasvirlash — juda uzoq orbitadagi gigantlarni topadi.',
        cam: [2.4, 1.8, 2.6, 0, 0, 0], ctl: ['y0'], charts: ['rh'], cards: ['meth'], facts: false }
    ],
    build(K) {
      const T = K.THREE, X = K.st.X;
      ax1 = K.axes3({ x: [0.2, 2e4, 'orbital davr P (sutka)', true], y: [1, 1e4, 'masofa d (pk)', true], z: [0.3, 30, 'radius R (R⊕)', true], box: [1.3, 0.8, 1.0] });
      all1 = K.points(X.length, 0.04, { normal: true }); hit1 = K.points(X.length, 0.06); top1 = K.balls(40, { seg: 16, emissive: 0x332200 }); drops = K.line(80, 0xf5c45e, { segments: true, opacity: 0.4 });
      cut = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xb9a2ff, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); cut.rotation.x = -Math.PI / 2;
      K.scene.add(all1, hit1, top1, drops, cut);
      sun = K.star(0.05, 0xffe2a0, { glowSize: 0.6 }); K.scene.add(sun);
      [10, 100, 1000].forEach(d => { const l = K.line(129, 0x6f86b8, { opacity: 0.5, dash: [0.03, 0.03] }), q = []; for (let i = 0; i <= 128; i++) { const t = i / 128 * Math.PI * 2; q.push(K.v3(lr(d) * Math.cos(t), 0, lr(d) * Math.sin(t))); } l.set(q); l.d = d; shells.push(l); K.scene.add(l); });
      all2 = K.points(X.length, 0.05); top2 = K.balls(40, { seg: 14, emissive: 0x332200 }); K.scene.add(all2, top2);
      const yrs = [1995, 2000, 2005, 2010, 2015, 2020, 2025];
      ax3 = K.axes3({ x: [1995, 2030, 'kashf yili'], y: [0, 1, 'sayyoralar soni'], z: [-0.5, 2.5, 'usul'], fx: v => (yrs.includes(Math.round(v)) ? String(Math.round(v)) : ''), fz: v => (Number.isInteger(v) && v >= 0 && v < 3 ? ['Transit', 'Radial Vel.', 'boshqa'][v] : ''), box: [1.4, 0.75, 0.9] });
      bars3 = K.bars(60, -0.75); K.scene.add(bars3);
      K.scene.add(K.floor(-0.86, 5));
    },
    update(K) {
      const { st, p, S } = K, X = st.X, s1 = S === 'sorov', s2 = S === 'xarita', s3 = S === 'usullar';
      ax1.group.visible = all1.visible = hit1.visible = top1.visible = drops.visible = s1; cut.visible = s1 && p.ld < 3.69;
      sun.visible = all2.visible = top2.visible = s2; shells.forEach(l => { l.visible = s2; }); ax3.group.visible = bars3.visible = s3;
      const key = `${S}|${st.q}`, cl = (v, a, b) => Math.max(a, Math.min(b, v));
      if (s1 && all1.key !== key) { all1.key = key; const hit = new Set(st.hit), top = new Set(st.res), P = r => ax1.M(cl(r[4], 0.21, 1.9e4), cl(r[9] || 1, 1.01, 9.9e3), cl(r[5], 0.31, 29));
        all1.set(X.filter(r => !hit.has(r)).map(r => P(r).toArray()), GREY); hit1.set(st.hit.filter(r => !top.has(r)).map(r => P(r).toArray()), CY);
        top1.set(st.res.map(r => { const q = P(r); return [q.x, q.y, q.z, 0.032]; }), AM); const sg = []; st.res.forEach(r => { const q = P(r); sg.push(q, K.v3(q.x, ax1.M(1, 1, 1).y, q.z)); }); drops.set(sg.length ? sg : [K.v3(0, -9, 0), K.v3(0, -9, 0)]);
        const y = ax1.M(1, 10 ** p.ld, 1).y; cut.position.set(0, y, 0); cut.scale.set(2.6, 2.0, 1); }
      if (s1) { st.res.slice(0, 5).forEach((r, i) => K.label('t' + i, r[0], '#f5c45e', ax1.M(cl(r[4], 0.21, 1.9e4), cl(r[9] || 1, 1.01, 9.9e3), cl(r[5], 0.31, 29)).add(K.v3(0, 0.07, 0)), 'tk')); if (cut.visible) K.label('cut', `sy_dist ≤ ${fmt(10 ** p.ld, 0)} pk`, '#b9a2ff', K.v3(1.3, cut.position.y + 0.04, 1.0)); ax1.labels('a1'); }
      if (s2) {
        if (all2.key !== key) { all2.key = key; const hit = new Set(st.hit);
          all2.set(X.map(at2), X.map(r => (hit.has(r) ? M3D.hex3(MC[r[2]] || '#ffffff') : GREY))); all2.material.size = 0.045;
          top2.set(st.res.map(r => { const q = at2(r); return [q[0], q[1], q[2], 0.022]; }), AM); }
        shells.forEach(l => K.label('sh' + l.d, `${l.d} pk`, '#8fa3c7', K.v3(lr(l.d), 0.02, 0), 'tk'));
        st.res.slice(0, 6).forEach((r, i) => { const q = at2(r); K.label('m' + i, r[0], '#f5c45e', K.v3(q[0], q[1] + 0.05, q[2]), 'tk'); });
        K.label('sun', 'Quyosh', '#ffe2a0', K.v3(0, 0.09, 0));
        K.label('kep', 'Kepler maydoni (Lira–Oqqush)', '#5ee7f7', K.v3(...at2([0, 0, 0, 0, 0, 0, 0, 0, 0, 800, 0, 290.7, 44.5])).add(K.v3(0, 0.12, 0)));
      }
      if (s3) {
        if (bars3.key !== `${p.y0}`) { bars3.key = `${p.y0}`; const grp = r => (r[2] === 'Transit' ? 0 : r[2] === 'Radial Velocity' ? 1 : 2), B = {}, H = ax3.M(0, 1, 0).y - ax3.M(0, 0, 0).y;
          X.forEach(r => { const y0 = Math.floor((r[3] - 1995) / 2.5), k = `${grp(r)}|${y0}`; B[k] = (B[k] || 0) + 1; }); const mx = Math.max(...Object.values(B), 1), bs = [], cs = [];
          Object.entries(B).forEach(([k, c]) => { const [g, y0] = k.split('|').map(Number), yr = 1995 + y0 * 2.5 + 1.25, q = ax3.M(yr, 0, g); bs.push([q.x, q.z, H * c / mx, 0.09, 0.22]); cs.push(M3D.hex3(['#5ee7f7', '#f5c45e', '#ff7b9c'][g]).map(v => v * (yr >= p.y0 ? 1 : 0.35))); });
          bars3.set(bs, cs); bars3.mx = mx; }
        K.label('mx', `eng baland ustun: ${bars3.mx} ta`, '#a9b8d6', ax3.M(1996, 1.05, 2.5), 'tk'); K.label('k2', 'Kepler (2014–2016)', '#5ee7f7', ax3.M(2015, 0.95, 0)); ax3.labels('a3');
      }
    },
    charts: {
      rh: { title: 'Radius taqsimoti: transit va radial tezlik', big: true, legend: [['Transit', '#5ee7f7'], ['Radial Velocity', '#f5c45e']],
        draw(x, w, h, K) { const { U, st } = K, B = 24, l0 = Math.log10(0.3), l1 = Math.log10(30), hh = { 'Transit': new Array(B).fill(0), 'Radial Velocity': new Array(B).fill(0) };
          st.X.forEach(r => { if (hh[r[2]] && r[5]) { const b = Math.floor((Math.log10(r[5]) - l0) / (l1 - l0) * B); if (b >= 0 && b < B) hh[r[2]][b]++; } });
          const n = { T: hh.Transit.reduce((a, b) => a + b, 0) || 1, R: hh['Radial Velocity'].reduce((a, b) => a + b, 0) || 1 }, fT = hh.Transit.map(v => v / n.T), fR = hh['Radial Velocity'].map(v => v / n.R), mx = Math.max(...fT, ...fR);
          const F = U.frame(x, w, h, { x0: 0.3, x1: 30, y0: 0, y1: mx * 1.1, logx: true, xl: 'R (R⊕)', yl: 'ulush', pad: { l: 40, b: 28, t: 6, r: 8 }, nty: 3 });
          F.clip(); [[fT, '#5ee7f7'], [fR, '#f5c45e']].forEach(([f, c]) => { const q = []; f.forEach((v, b) => { const a = 10 ** (l0 + (l1 - l0) * b / B), e = 10 ** (l0 + (l1 - l0) * (b + 1) / B); q.push([F.px(a), F.py(v)], [F.px(e), F.py(v)]); }); U.path(x, q, c, 2); }); F.unclip(); } }
    },
    cards: {
      meth: { title: 'Usullar: namuna va arxiv', html(K) { const { A, st } = K, meta = (window.ASTRO_DATA && window.ASTRO_DATA.exoMeta) || { methods: [] }, tot = Object.fromEntries(meta.methods);
        const ms = ['Transit', 'Radial Velocity', 'Imaging', 'Transit Timing Variations'], rows = ms.map(m => { const R = st.X.filter(r => r[2] === m); return [m, R.length, tot[m] || '—', med(R.map(r => r[4])), med(R.map(r => r[5])), med(R.map(r => r[9]))]; });
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>${A('namuna')}</th><th>${A('arxiv')}</th><th>P̃, ${A('sut')}</th><th>R̃, R⊕</th><th>d̃, pk</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${fmt(r[3], 1)}</td><td>${fmt(r[4], 2)}</td><td>${fmt(r[5], 0)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A(`Tilda (~) — mediana. Arxivda jami ${meta.n_total || '—'} ta sayyora (${meta.olingan || ''} holatiga). Bir usul bilan tuzilgan katalog butun sayyoralar populyatsiyasini aks ettirmaydi — statistikada tanlash effektini hisobga oling.`)}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('ADQL so‘rovi')}</div>${A('mos qatorlar')}: <b>${st.hit.length}</b> / ${st.X.length} · TOP <b>${p.top}</b> · ${A(METH[+p.m])}`; }
  });
})();
