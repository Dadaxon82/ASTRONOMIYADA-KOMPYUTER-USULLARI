/* 3D model: CCD kadrini kalibrlash — bias, dark, flat, median (3-ma'ruza).
   Sahnalar: 1 — CCD sensor (korpus, kontaktlar) va undagi kadr; 2 — kadr «relyefi» (balandlik = ADU), apertura va fon maydoni;
   3 — kalibrlash bosqichlarini ketma-ket taqqoslash (beshta kadr va sifat ko'rsatkichlari). */
(() => {
  const { fmt, sci, clamp } = window.AKU_SIM_UTIL, CCD = window.AKU_SIMS.ccd, TAU = Math.PI * 2;
  const STAGES = [['xom kadr', {}], ['− bias', { bias: true }], ['− dark', { bias: true, dark: true }], ['÷ flat', { bias: true, dark: true, flat: true }], ['median 3×3', { bias: true, dark: true, flat: true, med: true }]];
  const BX = 1.3, BZ = BX * 100 / 160;
  let chip, chipTex, chipCv, pkg, surf, ringA, ringS, boxL, stageM = [];
  const C = { stages: null, sk: '' };
  function paint(cv, cal, lo, hi, str) { // kadrni tanlangan kontrastda kulrang rasmga aylantirish
    const w = 160, h = 100, x = cv.getContext('2d'), im = x.createImageData(w, h), d = im.data, span = Math.max(hi - lo, 1e-6);
    for (let i = 0; i < w * h; i++) { let u = clamp((cal[i] - lo) / span, 0, 1); if (+str === 1) u = Math.log10(1 + 999 * u) / 3; else if (+str === 2) u = Math.asinh(10 * u) / Math.asinh(10); const g = 255 * u; d[4 * i] = g * 0.93; d[4 * i + 1] = g * 0.97; d[4 * i + 2] = g; d[4 * i + 3] = 255; }
    x.putImageData(im, 0, 0);
  }
  const mkCanvas = () => { const c = document.createElement('canvas'); c.width = 160; c.height = 100; return c; };
  const median = a => { const s = Array.from(a).sort((p, q) => p - q); return s[s.length >> 1]; };
  function stats(st) { // fonning bir jinsliligi: markaziy va burchak hududlari medianalari nisbati
    const w = st.w, reg = (x0, x1, y0, y1) => { const v = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) v.push(st.cal[y * w + x]); return median(v); };
    const c = reg(66, 86, 62, 82), k = reg(2, 22, 80, 98); return { flatErr: Math.abs(c / Math.max(k, 1e-6) - 1) * 100 };
  }
  M3D.run({
    key: 'ccd', sub: 'sintetik kadr 160×100 · (xom − bias − dark·t) / flat', maxDist: 14,
    scenes: [
      { id: 'sensor', label: 'CCD sensor', kicker: 'Qurilma va kadr', h: 'Sensordagi xom kadr',
        p: 'Teleskop fokusidagi CCD — 160×100 piksellik matritsa. Har bir piksel fotonlarni elektronga aylantirib to‘playdi. Xom kadrda yulduzlardan tashqari elektron siljish (bias), issiqlik toki (dark, «issiq piksellar»), sezgirlik notekisligi (flat: chetlari qorong‘iroq, chang halqalari) va kosmik nur izlari bor. Belgilarni yoqib, kadr qanday tozalanishini kuzating.',
        cam: [0.3, 2.9, 2.6, 0, 0, 0.1], ctl: ['t', 'bias', 'dark', 'flat', 'med', 'str'], charts: ['row'] },
      { id: 'relyef', label: 'Kadr relyefi', kicker: 'Piksel qiymatlari', h: 'Balandlik — ADU',
        p: 'Har bir piksel qiymati balandlik sifatida. Yulduzlar — cho‘qqilar, kosmik nurlar — ingichka «devorlar», issiq piksellar — yakka ignalar. Sariq halqa — fotometrik apertura (r = 3,5 piks), uzuq halqa — osmon fonini o‘lchash halqasi, havorang to‘rtburchak — fon shovqini o‘lchanadigan maydon.',
        cam: [1.9, 1.7, 2.2, 0, 0, 0], ctl: ['t', 'bias', 'dark', 'flat', 'med', 'str'] },
      { id: 'taqqoslash', label: 'Bosqichlar', small: 'taqqoslash', kicker: 'Kalibrlash quvuri', h: 'Har bir qadam nima beradi?',
        p: 'Bir xil xom kadr ketma-ket kalibrlanadi: bias ayirish → dark ayirish → flat’ga bo‘lish → median filtr. Jadvalda har bosqichdan keyingi fon sathi, fon shovqini σ, fon notekisligi va yorqin yulduzning SNR qiymati. Median filtr kosmik nurlarni yo‘qotadi, lekin yulduz profilini ham biroz yassilaydi.',
        cam: [0, 1.4, 3.3, 0, 0.1, -0.6], ctl: ['t', 'str'], cards: ['stg'], facts: false }
    ],
    onCompute(K) {
      const { st, p } = K, k = `${p.t}|${p.str}`;
      if (k !== C.sk) { C.sk = k; C.stages = STAGES.map(([n, o]) => { const s = Object.assign({}, st), q = Object.assign({}, p, { bias: false, dark: false, flat: false, med: false }, o); CCD.compute(s, q); return { n, cal: s.cal, lo: s.lo, hi: s.hi, bgm: s.bgm, bgs: s.bgs, snr: s.snr, fe: stats(s).flatErr }; }); C.dirty = true; }
      K.calDirty = true;
    },
    build(K) {
      const T = K.THREE;
      pkg = new T.Group(); K.scene.add(pkg);
      const body = new T.Mesh(new T.BoxGeometry(2 * BX + 0.5, 0.12, 2 * BZ + 0.5), new T.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.6, metalness: 0.2 })); body.position.y = -0.08; body.receiveShadow = true; pkg.add(body);
      const frame = new T.Mesh(new T.BoxGeometry(2 * BX + 0.12, 0.03, 2 * BZ + 0.12), new T.MeshStandardMaterial({ color: 0xc9a54a, roughness: 0.3, metalness: 0.8 })); frame.position.y = -0.01; pkg.add(frame);
      const pin = new T.MeshStandardMaterial({ color: 0xe0c070, roughness: 0.25, metalness: 0.9 });
      for (let i = 0; i < 14; i++) [-1, 1].forEach(s => { const m = new T.Mesh(new T.BoxGeometry(0.06, 0.03, 0.22), pin); m.position.set(-BX + 2 * BX * (i + 0.5) / 14, -0.12, s * (BZ + 0.33)); pkg.add(m); });
      chipCv = mkCanvas(); chipTex = new T.CanvasTexture(chipCv); chipTex.magFilter = T.NearestFilter; chipTex.minFilter = T.LinearFilter;
      chip = new T.Mesh(new T.PlaneGeometry(2 * BX, 2 * BZ), new T.MeshBasicMaterial({ map: chipTex })); chip.rotation.x = -Math.PI / 2; chip.position.y = 0.006; pkg.add(chip);
      const glass = new T.Mesh(new T.PlaneGeometry(2 * BX + 0.1, 2 * BZ + 0.1), new T.MeshStandardMaterial({ color: 0x9cc8ff, transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0.9, depthWrite: false })); glass.rotation.x = -Math.PI / 2; glass.position.y = 0.04; pkg.add(glass);
      surf = K.surface(80, 50, { wire: 0x0b1226, wireOpacity: 0.25 }); K.scene.add(surf);
      ringA = K.line(41, 0xf5c45e); ringS = K.line(41, 0xf5c45e, { dash: [0.03, 0.025] }); boxL = K.line(5, 0x5ee7f7); K.scene.add(ringA, ringS, boxL);
      STAGES.forEach((s, i) => { const cv = mkCanvas(), tx = new T.CanvasTexture(cv); tx.magFilter = T.NearestFilter;
        const g = new T.Group(), pl = new T.Mesh(new T.PlaneGeometry(1, 0.625), new T.MeshBasicMaterial({ map: tx })), bd = new T.Mesh(new T.BoxGeometry(1.08, 0.7, 0.04), new T.MeshStandardMaterial({ color: 0xc9a54a, metalness: 0.8, roughness: 0.3 }));
        bd.position.z = -0.025; g.add(bd, pl); const a = (i - 2) * 0.4; g.position.set(Math.sin(a) * 3.2, 0.15, -3.6 + Math.cos(a) * 3.2); g.rotation.y = a; K.scene.add(g); stageM.push({ g, cv, tx }); });
      K.scene.add(K.floor(-0.45, 5));
    },
    update(K) {
      const { st, p, S } = K, s1 = S === 'sensor', s2 = S === 'relyef', s3 = S === 'taqqoslash';
      pkg.visible = s1; surf.visible = ringA.visible = ringS.visible = boxL.visible = s2; stageM.forEach(m => { m.g.visible = s3; });
      const at = (x, y, u) => K.v3(-BX + 2 * BX * x / 160, -0.4 + 0.75 * u, -BZ + 2 * BZ * y / 100);
      if (K.calDirty && (s1 || s2)) {
        K.calDirty = false; paint(chipCv, st.cal, st.lo, st.hi, p.str); chipTex.needsUpdate = true;
        const nx = 80, ny = 50, hg = new Float32Array((nx + 1) * (ny + 1)), lo = st.lo, hi = Math.max(st.hi, lo + 1e-6);
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let m = -1e30; for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) m = Math.max(m, st.cal[Math.min(99, j * 2 + dy) * 160 + Math.min(159, i * 2 + dx)]); let u = clamp((m - lo) / (hi - lo), 0, 1); if (+p.str === 1) u = Math.log10(1 + 999 * u) / 3; else if (+p.str === 2) u = Math.asinh(10 * u) / Math.asinh(10); hg[j * (nx + 1) + i] = u; }
        const H = (u, v) => hg[Math.round(v * ny) * (nx + 1) + Math.round(u * nx)];
        surf.setFn((u, v) => at(u * 160, v * 100, H(u, v)).toArray(), (u, v) => { const g = 0.12 + 0.88 * H(u, v); return [g * 0.8, g * 0.9, g]; });
      }
      if (s1) {
                K.label('st', 'yorqin yulduz', '#f5c45e', at(96, 44, 0).setY(0.12));
        if (!p.flat) K.label('dust', 'chang halqasi (flat)', '#a9b8d6', at(40, 70, 0).setY(0.08), 'tk');
        K.label('pins', 'CCD korpusi va kontaktlar', '#e0c070', K.v3(-BX, -0.1, BZ + 0.5), 'tk');
      }
      if (s2) {
        const ring = r => { const q = []; for (let k = 0; k <= 40; k++) { const t = TAU * k / 40; q.push(at(96.5 + r * Math.cos(t), 44.5 + r * Math.sin(t), 1.02)); } return q; };
        ringA.set(ring(3.5)); ringS.set(ring(10)); boxL.set([at(4, 4, 1.02), at(30, 4, 1.02), at(30, 20, 1.02), at(4, 20, 1.02), at(4, 4, 1.02)]);
        K.label('ap', 'apertura', '#f5c45e', at(108, 44, 1.08)); K.label('bg', 'fon maydoni', '#5ee7f7', at(4, 2, 1.08));
      }
      if (s3 && C.stages) {
        if (C.dirty) { C.dirty = false; C.stages.forEach((s, i) => { paint(stageM[i].cv, s.cal, s.lo, s.hi, p.str); stageM[i].tx.needsUpdate = true; }); }
        C.stages.forEach((s, i) => K.label('s' + i, `${i + 1}. ${s.n}`, i === 4 ? '#4ef2b0' : '#f5c45e', stageM[i].g.position.clone().add(K.v3(0, 0.45, 0))));
      }
    },
    charts: {
      row: { title: 'Yulduz orqali kesim (y = 44): kadr qiymati', big: true, legend: [['joriy kadr', '#f5c45e'], ['xom kadr', '#64748b']],
        draw(x, w, h, K) { const { U, st } = K, raw = C.stages && C.stages[0].cal; if (!raw) return; let lo = Infinity, hi = -Infinity; for (let i = 0; i < 160; i++) { [raw, st.cal].forEach(a => { const v = a[44 * 160 + i]; lo = Math.min(lo, v); hi = Math.max(hi, v); }); }
          const F = U.frame(x, w, h, { x0: 0, x1: 160, y0: Math.max(lo, 1), y1: hi * 1.2, logy: true, xl: 'x (piksel)', pad: { l: 46, b: 28, t: 6, r: 8 } });
          F.clip(); [[raw, '#64748b', 1.2], [st.cal, '#f5c45e', 1.8]].forEach(([a, c, wd]) => { const q = []; for (let i = 0; i < 160; i++) q.push([F.px(i), F.py(Math.max(a[44 * 160 + i], lo, 1))]); U.path(x, q, c, wd); }); F.unclip(); } }
    },
    cards: {
      stg: { title: 'Kalibrlash bosqichlari', html(K) { if (!C.stages) return ''; const { A } = K, best = C.stages.reduce((b, s, i) => (s.snr > C.stages[b].snr ? i : b), 0);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('bosqich')}</th><th>${A('fon')}</th><th>σ ${A('fon')}</th><th>${A('notekislik')}</th><th>SNR</th></tr></thead><tbody>${C.stages.map((s, i) => `<tr class="${i === best ? 'best' : ''}"><td>${i + 1}. ${A(s.n)}</td><td>${fmt(s.bgm, 0)}</td><td>${fmt(s.bgs, 1)}</td><td>${fmt(s.fe, 1)} %</td><td>${fmt(s.snr, 1)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A('Bias ~400 ADU siljishni, dark — issiq piksellarni, flat — fonning ~30 % gacha notekisligini yo‘qotadi. Median filtr shovqin σ ni kamaytiradi va kosmik nurlarni o‘chiradi, ammo yulduz cho‘qqisini pasaytiradi — fotometriyada ehtiyot bo‘ling.')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('CCD kadr')}</div>t = <b>${p.t} s</b> · ${A('fon')} = <b>${fmt(st.bgm, 1)} ± ${fmt(st.bgs, 1)}</b> ADU · SNR = <b>${fmt(st.snr, 1)}</b> · ${A('kosmik nurlar')}: <b>${st.ncr}</b> · S = <b>${sci(st.S)}</b>`; }
  });
})();
