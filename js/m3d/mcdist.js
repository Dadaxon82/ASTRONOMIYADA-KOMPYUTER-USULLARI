/* 3D model: Monte-Karlo — parallaks xatosining masofaga ta'siri (13-ma'ruza).
   Sahnalar: 1 — o'zgaruvchini almashtirish: ϖ ~ N(ϖ₀, σ) → d = 1000/ϖ (chekka gistogrammalar devorlarda);
   2 — p(d | σϖ) sirti va joriy MC gistogramma; 3 — chiziqli xato tarqatish va Monte-Karloni taqqoslash. */
(() => {
  const { fmt, rng, gauss } = window.AKU_SIM_UTIL, TAU = Math.PI * 2;
  const CY = [0.37, 0.9, 0.97], VI = [0.73, 0.64, 1], AM = '#f5c45e', GR = '#4ef2b0', PK = '#ff7b9c';
  let ax1, cloud, curve, hw, hd, ax2, surf, bars2, gl2, mk = [], ax3, crv3 = [], now3;
  const C = { bias: null };
  const pdf = (d, plx, s) => (d > 0 ? Math.exp(-0.5 * ((1000 / d - plx) / s) ** 2) / (s * Math.sqrt(TAU)) * 1000 / (d * d) : 0);
  function biasCurves() { // d/d₀ faqat f = σϖ/ϖ ga bog'liq — bir marta hisoblanadi
    const r = rng(2024), out = [];
    for (let f = 0.02; f <= 0.6001; f += 0.02) { const d = []; let neg = 0; for (let i = 0; i < 6000; i++) { const w = 1 + f * gauss(r); if (w <= 0) { neg++; continue; } d.push(1 / w); } d.sort((a, b) => a - b); out.push([f, d.reduce((s, v) => s + v, 0) / d.length, d[d.length >> 1], d[Math.floor(0.16 * d.length)], d[Math.floor(0.84 * d.length)], neg / 6000]); }
    return out;
  }
  M3D.run({
    key: 'mcdist', sub: 'd = 1000/ϖ · N ta tasodifiy tajriba', maxDist: 14,
    scenes: [
      { id: 'almashtirish', label: 'ϖ → d', small: 'almashtirish', kicker: 'Monte-Karlo tajribasi', h: 'Simmetrik xato — nosimmetrik masofa',
        p: 'Har bir nuqta — bitta tasodifiy tajriba: parallaks ϖ normal taqsimotdan olinadi va d = 1000/ϖ ga aylantiriladi (polda — shu egri chiziq). Orqa devorda ϖ gistogrammasi (simmetrik, Gauss), o‘ng devorda d gistogrammasi — uzun «dumli», nosimmetrik. σϖ ni oshiring: dum uzayadi.',
        cam: [2.8, 1.8, 2.4, 0, -0.1, 0], ctl: ['plx', 'sp', 'lN'] },
      { id: 'sirt', label: 'p(d | σϖ)', small: 'sirti', kicker: 'Taqsimotlar oilasi', h: 'Masofa taqsimotining sirti',
        p: 'Sirt — analitik zichlik p(d) = N(1000/d; ϖ, σ)·1000/d² turli σϖ uchun (har bir kesim maksimumga normallangan). Havorang ustunlar — joriy σϖ dagi Monte-Karlo gistogrammasi, sariq uzuq chiziq — chiziqli xato tarqatish beradigan Gauss. Vertikal chiziqlar: 1000/ϖ, mediana va o‘rtacha.',
        cam: [2.4, 1.7, 2.8, 0, -0.1, 0], ctl: ['sp', 'plx', 'lN'] },
      { id: 'taqqoslash', label: 'Gauss va MC', kicker: 'Usullarni taqqoslash', h: 'Chiziqli xato tarqatish qachon ishlamaydi?',
        p: 'Egri chiziqlar — nisbiy xato f = σϖ/ϖ ga bog‘liq ravishda MC o‘rtacha va mediana masofasining 1000/ϖ ga nisbati, soya — 16–84 % oralig‘i. f < 0,1 da chiziqli yondashuv yetarli; f > 0,2 da o‘rtacha keskin siljiydi va Gauss taqsimoti asimmetriyani umuman ko‘rsatmaydi.',
        cam: [0.4, 1.3, 3.4, 0, 0, 0], ctl: ['sp', 'plx', 'lN'], charts: ['pd'], cards: ['cmp'], facts: false }
    ],
    onCompute(K) { if (!C.bias) C.bias = biasCurves(); K.k1 = ''; },
    build(K) {
      const T = K.THREE;
      ax1 = K.axes3({ x: [0, 1, 'parallaks ϖ (mas)'], y: [0, 1.1, 'zichlik'], z: [0, 1, 'masofa d (pk)'], box: [1.3, 0.7, 1.3] });
      cloud = K.points(2000, 0.05, { normal: true }); curve = K.line(200, 0xffffff, { opacity: 0.8 }); K.scene.add(cloud, curve);
      hw = K.bars(50, -0.7); hd = K.bars(50, -0.7); K.scene.add(hw, hd);
      ax2 = K.axes3({ x: [0, 1, 'masofa d (pk)'], y: [0, 1.15, 'zichlik (normallangan)'], z: [0.1, 6, 'σϖ (mas)'], box: [1.4, 0.7, 1.1] });
      surf = K.surface(60, 30, { wire: 0x0b1226, wireOpacity: 0.3, opacity: 0.6 }); surf.material.depthWrite = false; surf.material.side = T.DoubleSide; K.scene.add(surf);
      bars2 = K.bars(50, -0.7); gl2 = K.line(121, 0xf5c45e, { dash: [0.04, 0.03] }); K.scene.add(bars2, gl2);
      [AM, GR, PK].forEach(c => { const l = K.line(2, c); mk.push(l); K.scene.add(l); });
      ax3 = K.axes3({ x: [0, 0.6, 'nisbiy xato f = σϖ/ϖ'], y: [0.6, 2.2, 'd / (1000/ϖ)'], z: [-1, 1, ''], fz: () => '', box: [1.4, 0.75, 0.5] });
      const band = K.surface(30, 1, { opacity: 0.25 }); band.material.side = T.DoubleSide; band.material.depthWrite = false; crv3.push(band); K.scene.add(band);
      [PK, GR, '#ffffff'].forEach(c => { const l = K.line(30, c); crv3.push(l); K.scene.add(l); });
      now3 = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xb9a2ff, transparent: true, opacity: 0.15, side: T.DoubleSide, depthWrite: false })); now3.rotation.y = Math.PI / 2; K.scene.add(now3);
      K.scene.add(K.floor(-0.72, 5));
    },
    update(K) {
      const { st, p, S } = K, s1 = S === 'almashtirish', s2 = S === 'sirt', s3 = S === 'taqqoslash';
      ax1.group.visible = cloud.visible = curve.visible = hw.visible = hd.visible = s1;
      ax2.group.visible = surf.visible = bars2.visible = gl2.visible = s2; mk.forEach(l => { l.visible = s2; });
      ax3.group.visible = now3.visible = s3; crv3.forEach(l => { l.visible = s3; });
      const xmax = Math.min(st.d0 * 3.2, 3000), key = `${S}|${p.plx}|${p.sp}|${p.lN}|${st.seed}`;
      if (s1 && K.k1 !== key) { K.k1 = key;
        const w0 = Math.max(0.05, p.plx - 4 * p.sp), w1 = p.plx + 4 * p.sp;
        ax1.build({ x: [w0, w1, 'parallaks ϖ (mas)'], z: [0, xmax, 'masofa d (pk)'] });
        const n = st.d.length, stp = Math.max(1, Math.floor(n / 2000)), pts = [], cs = [];
        for (let i = 0; i < n; i += stp) { const d = st.d[i], w = 1000 / d; if (d > xmax || w < w0) continue; pts.push(ax1.M(w, 0.004, d).toArray()); cs.push(Math.abs(w - p.plx) < p.sp ? CY : VI); }
        cloud.set(pts, cs);
        const q = []; for (let i = 0; i < 200; i++) { const w = w0 + (w1 - w0) * i / 199, d = 1000 / w; if (d <= xmax) q.push(ax1.M(w, 0.002, d)); } curve.set(q);
        const B = 40, hW = new Array(B).fill(0), hD = new Array(B).fill(0);
        st.d.forEach(d => { const w = 1000 / d, a = Math.floor((w - w0) / (w1 - w0) * B), b = Math.floor(d / xmax * B); if (a >= 0 && a < B) hW[a]++; if (b >= 0 && b < B) hD[b]++; });
        const mW = Math.max(...hW, 1), mD = Math.max(...hD, 1), H = ax1.M(0, 1, 0).y - ax1.M(0, 0, 0).y, bw = (ax1.M(w1, 0, 0).x - ax1.M(w0, 0, 0).x) / B, bd = (ax1.M(0, 0, xmax).z - ax1.M(0, 0, 0).z) / B;
        const zb = ax1.M(w0, 0, xmax).z + 0.04, xb = ax1.M(w1, 0, 0).x + 0.04;
        hw.set(hW.map((c, i) => [ax1.M(w0 + (i + 0.5) * (w1 - w0) / B, 0, 0).x, zb, H * c / mW, Math.abs(bw) * 0.85, 0.05]).filter(b => b[2] > 0), [0.37, 0.9, 0.97]);
        hd.set(hD.map((c, i) => [xb, ax1.M(0, 0, (i + 0.5) * xmax / B).z, H * c / mD, 0.05, Math.abs(bd) * 0.85]).filter(b => b[2] > 0), [0.73, 0.64, 1]);
      }
      if (s1) { K.label('hw', 'ϖ — simmetrik', '#5ee7f7', ax1.M(p.plx, 1.12, xmax)); K.label('hd', 'd — uzun dum', '#b9a2ff', ax1.M(Math.max(0.05, p.plx - 4 * p.sp) + 8 * p.sp, 0.6, st.d0 * 1.6), ''); K.label('cv', 'd = 1000/ϖ', '#ffffff', ax1.M(p.plx + 2 * p.sp, 0.05, 1000 / (p.plx + 2 * p.sp))); ax1.labels('a1'); }
      if (s2) {
        if (K.k2 !== key) { K.k2 = key; ax2.build({ x: [0, xmax, 'masofa d (pk)'] });
          const nu = 60, nv = 30, g = []; for (let j = 0; j <= nv; j++) { const s = 0.1 + 5.9 * j / nv, row = []; for (let i = 0; i <= nu; i++) row.push(pdf(xmax * i / nu, p.plx, s)); const m = Math.max(...row, 1e-30); g.push(row.map(v => v / m)); }
          surf.setFn((u, v) => ax2.M(xmax * u, g[Math.round(v * nv)][Math.round(u * nu)], 0.1 + 5.9 * v).toArray(), (u, v) => M3D.mix3([0.16, 0.12, 0.4], [0.73, 0.64, 1], g[Math.round(v * nv)][Math.round(u * nu)]));
          const B = 50, h = new Array(B).fill(0), bw = xmax / B; st.d.forEach(v => { const b = Math.floor(v / bw); if (b >= 0 && b < B) h[b]++; });
          const dens = h.map(c => c / (st.N * bw)); let pm = 0; for (let i = 0; i <= 400; i++) pm = Math.max(pm, pdf(xmax * i / 400, p.plx, p.sp)); const nrm = Math.max(pm, ...dens, 1e-30), H = ax2.M(0, 1, 0).y - ax2.M(0, 0, 0).y;
          bars2.set(dens.map((v, b) => { const q = ax2.M((b + 0.5) * bw, 0, p.sp); return [q.x, q.z, H * Math.min(v / nrm, 1.15), (ax2.M(bw, 0, 0).x - ax2.M(0, 0, 0).x) * 0.8, 0.09]; }).filter(b => b[2] > 0), CY);
          const g2 = []; for (let i = 0; i <= 120; i++) { const x = xmax * i / 120; g2.push(ax2.M(x, Math.min(1.15, Math.exp(-0.5 * ((x - st.d0) / st.sd0) ** 2) / (st.sd0 * Math.sqrt(TAU)) / nrm), p.sp + 0.12)); } gl2.set(g2);
          [st.d0, st.med, st.mean].forEach((x, k) => mk[k].set([ax2.M(Math.min(x, xmax), 0, p.sp), ax2.M(Math.min(x, xmax), 1.15, p.sp)])); }
        [[st.d0, AM, '1000/ϖ'], [st.med, GR, 'mediana'], [st.mean, PK, 'o‘rtacha']].forEach(([x, c, t], k) => K.label('m' + k, t, c, ax2.M(Math.min(x, xmax), 1.2 + 0.09 * k, p.sp)));
        ax2.labels('a2');
      }
      if (s3 && C.bias) {
        if (K.k3 !== 'ok') { K.k3 = 'ok'; const B = C.bias, cl = v => Math.min(2.2, v);
          crv3[0].setFn((u, v) => { const r = B[Math.round(u * (B.length - 1))]; return ax3.M(r[0], cl(r[3] + (r[4] - r[3]) * v), 0).toArray(); }, () => [0.4, 0.3, 0.7]);
          crv3[1].set(B.map(r => ax3.M(r[0], cl(r[1]), 0.02))); crv3[2].set(B.map(r => ax3.M(r[0], cl(r[2]), 0.02))); crv3[3].set(B.map(r => ax3.M(r[0], 1, 0.02))); }
        const f = Math.min(0.6, p.sp / p.plx); now3.position.copy(ax3.M(f, 1.4, 0)); now3.scale.set(0.8, ax3.M(0, 2.2, 0).y - ax3.M(0, 0.6, 0).y, 1);
        K.label('f', `joriy f = ${fmt(p.sp / p.plx, 3)}`, '#b9a2ff', ax3.M(f, 2.28, 0));
        K.label('l1', 'MC o‘rtacha', PK, ax3.M(0.5, Math.min(2.15, C.bias[24][1]) + 0.05, 0)); K.label('l2', 'MC mediana', GR, ax3.M(0.56, C.bias[27][2] - 0.08, 0)); K.label('l3', 'chiziqli: 1000/ϖ', '#ffffff', ax3.M(0.48, 0.93, 0)); K.label('l4', '16–84 %', '#b9a2ff', ax3.M(0.35, C.bias[16][4] + 0.05, 0), 'tk');
        ax3.labels('a3');
      }
    },
    charts: {
      pd: { title: 'p(d): Monte-Karlo, analitik va Gauss', big: true, legend: [['MC gistogramma', '#5ee7f7'], ['analitik', '#b9a2ff'], ['chiziqli (Gauss)', AM]],
        draw(x, w, h, K) { const { U, st, p } = K, xmax = Math.min(st.d0 * 3.2, 3000), B = 60, bw = xmax / B, hh = new Array(B).fill(0); st.d.forEach(v => { const b = Math.floor(v / bw); if (b >= 0 && b < B) hh[b]++; });
          const dens = hh.map(c => c / (st.N * bw)), ga = d => Math.exp(-0.5 * ((d - st.d0) / st.sd0) ** 2) / (st.sd0 * Math.sqrt(TAU)); let mx = Math.max(...dens); for (let i = 0; i <= 200; i++) mx = Math.max(mx, pdf(xmax * i / 200, p.plx, p.sp), ga(xmax * i / 200));
          const F = U.frame(x, w, h, { x0: 0, x1: xmax, y0: 0, y1: mx * 1.1, xl: 'd (pk)', pad: { l: 14, b: 28, t: 6, r: 8 }, nty: 0 });
          F.clip(); dens.forEach((v, b) => { x.fillStyle = 'rgba(94,231,247,0.45)'; x.fillRect(F.px(b * bw) + 0.5, F.py(v), Math.max(1, F.px(bw) - F.px(0) - 1), F.py(0) - F.py(v)); });
          const A = [], G = []; for (let i = 0; i <= 200; i++) { const d = xmax * i / 200; A.push([F.px(d), F.py(pdf(d, p.plx, p.sp))]); G.push([F.px(d), F.py(ga(d))]); } U.path(x, A, '#b9a2ff', 2); U.path(x, G, AM, 1.8, [6, 4]); F.unclip(); } }
    },
    cards: {
      cmp: { title: 'Ikki yondashuv natijasi', html(K) { const { A, st, p } = K, f = p.sp / p.plx;
        const rows = [['Chiziqli: 1000/ϖ ± σ_d', `${fmt(st.d0, 1)} ± ${fmt(st.sd0, 1)}`, `${fmt(st.d0 - st.sd0, 1)} – ${fmt(st.d0 + st.sd0, 1)}`], ['MC o‘rtacha', fmt(st.mean, 1), '—'], ['MC mediana (16–84 %)', fmt(st.med, 1), `${fmt(st.q16, 1)} – ${fmt(st.q84, 1)}`]];
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>d, pk</th><th>${A('oraliq')}, pk</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${i === 2 ? 'best' : ''}"><td>${A(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res${f > 0.2 ? ' warn' : ''}">${A(f > 0.2 ? `f = ${fmt(f, 2)} > 0,2: 1/ϖ bahosi ishonchsiz, manfiy ϖ ulushi ${fmt(100 * st.neg / st.N, 1)} %. Bayes usuli (masofa priori bilan) kerak.` : `f = ${fmt(f, 2)}: chiziqli xato tarqatish va MC yaqin natija beradi.`)}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Monte-Karlo')}</div>N = <b>${st.N}</b> · f = σϖ/ϖ = <b>${fmt(p.sp / p.plx, 3)}</b> · 1000/ϖ = <b>${fmt(st.d0, 1)} pk</b> · ${A('mediana')} <b>${fmt(st.med, 1)}</b> · ${A('o‘rtacha')} <b>${fmt(st.mean, 1)}</b>`; }
  });
})();
