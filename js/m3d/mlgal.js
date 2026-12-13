/* 3D model: Galaktikalarni mashinali o'qitish bilan tasniflash (12-ma'ruza).
   Sahnalar: 1 — k-NN ehtimollik sirti; 2 — logistik regressiya (sigmoid sirt); 3 — k-means klasterlash (qadamlab);
   4 — uch algoritmni bir xil ma'lumotda taqqoslash (aniqlik, precision, recall, F1) va k ni tanlash. */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, ML = window.AKU_SIMS.mlgal;
  const KC = ['#60a5fa', '#fb7185', '#34d399', '#fbbf24', '#a78bfa'], AN = ['k-NN', 'Logistik regressiya', 'k-means'], AC = ['#5ee7f7', '#f5c45e', '#b9a2ff'];
  const BLUE = [0.38, 0.65, 0.98], RED = [0.98, 0.44, 0.52];
  let ax, surf, half, pts, cols, vor, ax4, bars;
  const C = { pk: '', grid: null, ek: '', ev: null, kk: '', kc: null };
  const shim = { box: document.createElement('div') };
  function metrics(cm) { const [tp, fp, fn, tn] = cm, n = tp + fp + fn + tn, pr = tp / (tp + fp || 1), rc = tp / (tp + fn || 1); return { acc: (tp + tn) / n, pr, rc, f1: 2 * pr * rc / (pr + rc || 1) }; }
  function evalAll(st, p) { // har bir algoritm — ma'lumotning alohida nusxasida
    return [0, 1, 2].map(a => { const s = Object.assign({}, st, { D: st.D.map(q => Object.assign({}, q)), cent: null }), q = Object.assign({}, p, { alg: a });
      ML.compute(s, q, 'alg'); if (a === 2) { ML.action(s, q, 'run', shim); ML.compute(s, q, 'run'); } return metrics(s.cm); });
  }
  M3D.run({
    key: 'mlgal', sub: 'belgilar: u − r rang va konsentratsiya indeksi C · 440 galaktika', maxDist: 14,
    scenes: [
      { id: 'knn', label: 'k-NN', kicker: 'Nazoratli o‘qitish', h: 'k eng yaqin qo‘shni',
        p: 'Tekislik — ikki belgi: rang u − r va konsentratsiya C. Balandlik — P(elliptik): har bir nuqtaning k ta eng yaqin o‘qitish qo‘shnisi ichidagi elliptiklar ulushi. Kichik k da sirt «tishli» (ortiqcha moslashish), katta k da silliq. Shaffof tekislik — 0,5 chegarasi. Katta sharlar — test to‘plami, oqlari — xato tasniflanganlar.',
        set: { alg: 0 }, cam: [2.3, 1.8, 2.6, 0, 0, 0], ctl: ['k', 'sep'] },
      { id: 'logreg', label: 'Logistik regressiya', kicker: 'Nazoratli o‘qitish', h: 'Sigmoid sirti',
        p: 'Logistik regressiya P = 1/(1 + e^−(w₀ + w₁x + w₂C)) ni gradiyent tushish bilan o‘rganadi. Sirt — silliq sigmoid «zinapoya», uning 0,5 tekislik bilan kesishishi — chiziqli ajratuvchi chegara. Sinflar yaqinlashganda (ajralganlik kichik) xatolar ortadi.',
        set: { alg: 1 }, cam: [2.3, 1.8, 2.6, 0, 0, 0], ctl: ['sep'] },
      { id: 'kmeans', label: 'k-means', kicker: 'Nazoratsiz o‘qitish', h: 'Klasterlash: markazlar siljishi',
        p: 'k-means yorliqlardan foydalanmaydi. Har bir galaktika eng yaqin markazga biriktiriladi (rangli sohalar — Voronoy kataklari), keyin markazlar o‘z klasteri o‘rtachasiga ko‘chadi. «1 qadam» bilan jarayonni kuzating: inersiya J har qadamda kamayadi.',
        set: { alg: 2 }, cam: [0.2, 3.2, 1.9, 0, 0, 0], ctl: ['K', 'sep'] },
      { id: 'natija', label: 'Taqqoslash', kicker: 'Natija', h: 'Qaysi algoritm yaxshiroq?',
        p: 'Uchala algoritm bir xil namunada: ustunlar — aniqlik, precision, recall va F1 (elliptik sinf uchun). Nazoratli usullar test to‘plamida baholanadi; k-means esa yorliqsiz o‘rganadi, klasterlarga sinf ko‘pchilik ovoz bilan beriladi. Grafik — k-NN test aniqligining k ga bog‘liqligi.',
        cam: [0.9, 2.3, 3.1, 0, -0.1, 0], ctl: ['k', 'K', 'sep'], charts: ['kacc'], cards: ['cmp'], facts: false }
    ],
    buttons: [{ act: 'step', label: 'k-means: 1 qadam', scenes: ['kmeans'] }, { act: 'run', label: 'k-means: yakunigacha', primary: true, scenes: ['kmeans'] }],
    onCompute(K) {
      const { st, p } = K, a = +p.alg, key = `${a}|${p.k}|${st.seed}|${p.sep}`;
      if (a < 2 && key !== C.pk) { C.pk = key; const nu = 40, nv = 28, g = []; for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) { const x = 0.6 + 3.3 * i / nu, y = 1.6 + 2.2 * j / nv; row.push(a === 0 ? ML.knn(st.D, x, y, p.k) : st.lr(x, y)); } g.push(row); } C.grid = { g, nu, nv }; surf && (surf.key = ''); }
      const ek = `${p.k}|${p.K}|${st.seed}|${p.sep}`; if (ek !== C.ek) { C.ek = ek; C.ev = evalAll(st, p); }
      const kk = `${st.seed}|${p.sep}`; if (kk !== C.kk) { C.kk = kk; const T = st.D.filter(q => !q.tr); C.kc = []; for (let k = 1; k <= 41; k += 2) C.kc.push([k, T.filter(q => (ML.knn(st.D, q.x, q.y, k) > 0.5 ? 1 : 0) === q.c).length / T.length]); }
    },
    build(K) {
      const T = K.THREE;
      ax = K.axes3({ x: [0.6, 3.9, 'u − r rang (mag)'], y: [0, 1, 'P(elliptik)'], z: [1.6, 3.8, 'konsentratsiya C'], box: [1.4, 0.7, 1.0] });
      surf = K.surface(40, 28, { wire: 0x0b1226, wireOpacity: 0.3, opacity: 0.6 }); surf.material.depthWrite = false; surf.material.side = T.DoubleSide; K.scene.add(surf);
      half = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false })); half.rotation.x = -Math.PI / 2; K.scene.add(half);
      pts = K.balls(460, { seg: 12, emissive: 0x111111 }); K.scene.add(pts);
      cols = []; for (let i = 0; i < 5; i++) { const g = new T.Group(), c = M3D.hex3(KC[i]);
        const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.5, 12), new T.MeshBasicMaterial({ color: new T.Color(...c) })); rod.position.y = 0.25;
        const b = new T.Mesh(new T.SphereGeometry(0.06, 24, 16), new T.MeshStandardMaterial({ color: new T.Color(...c), emissive: new T.Color(...c), emissiveIntensity: 0.6 })); b.position.y = 0.5;
        g.add(rod, b, K.glow(KC[i], 0.5, 0.5)); g.children[2].position.y = 0.5; cols.push(g); K.scene.add(g); }
      vor = K.surface(70, 46, { flat: true }); K.scene.add(vor);
      ax4 = K.axes3({ x: [-0.5, 3.5, 'ko‘rsatkich'], y: [0, 1, 'qiymat'], z: [-0.5, 2.5, 'algoritm'], fx: v => (Number.isInteger(v) && v >= 0 && v < 4 ? ['aniqlik', 'precision', 'recall', 'F1'][v] : ''), fz: v => (Number.isInteger(v) && v >= 0 && v < 3 ? AN[v] : ''), box: [1.3, 0.7, 1.0] });
      bars = K.bars(12, -0.7); K.scene.add(bars);
      K.scene.add(K.floor(-0.72, 5));
    },
    update(K) {
      const { st, p, S } = K, a = +p.alg, sup = S === 'knn' || S === 'logreg', km = S === 'kmeans', nt = S === 'natija';
      ax.group.visible = sup || km; surf.visible = half.visible = sup; pts.visible = sup || km; vor.visible = km; cols.forEach((c, i) => { c.visible = km && !!st.cent && i < st.cent.length; });
      ax4.group.visible = bars.visible = nt;
      if (sup && C.grid) {
        const G = C.grid; if (surf.key !== C.pk) { surf.key = C.pk; surf.setFn((u, v) => ax.M(0.6 + 3.3 * u, G.g[Math.round(v * G.nv)][Math.round(u * G.nu)], 1.6 + 2.2 * v).toArray(), (u, v) => { const t = G.g[Math.round(v * G.nv)][Math.round(u * G.nu)]; return M3D.mix3(BLUE, RED, t).map(c => c * 0.8); }); }
        const c = ax.M(2.25, 0.5, 2.7), w = ax.M(3.9, 0, 0).x - ax.M(0.6, 0, 0).x, d = Math.abs(ax.M(0, 0, 3.8).z - ax.M(0, 0, 1.6).z); half.position.copy(c); half.scale.set(w, d, 1);
        pts.set(st.D.map(q => { const r = ax.M(q.x, q.c, q.y); return [r.x, r.y, r.z, q.tr ? 0.018 : 0.03]; }), st.D.map(q => (!q.tr && q.pr !== q.c ? [1, 1, 1] : q.c ? RED : BLUE)));
        K.label('sp', 'spirallar (P = 0)', '#60a5fa', ax.M(0.9, 0.05, 1.7)); K.label('el', 'elliptiklar (P = 1)', '#fb7185', ax.M(3.6, 1.05, 3.7)); K.label('h', '0,5 chegara', '#e2e8f0', ax.M(3.9, 0.53, 1.6), 'tk');
        ax.labels('a');
      }
      if (km && st.cent) {
        const ck = JSON.stringify(st.cent) + p.sep + st.seed;
        if (vor.key !== ck) { vor.key = ck; const nearest = (x, y) => { let b = 0, bd = 1e9; st.cent.forEach((c, i) => { const dd = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (dd < bd) { bd = dd; b = i; } }); return b; };
          vor.setFn((u, v) => ax.M(0.6 + 3.3 * u, -0.005, 1.6 + 2.2 * v).toArray(), (u, v) => M3D.hex3(KC[nearest(0.6 + 3.3 * u, 1.6 + 2.2 * v)]).map(c => c * 0.28)); }
        pts.set(st.D.map(q => { const r = ax.M(q.x, 0.02, q.y); return [r.x, r.y, r.z, 0.02]; }), st.D.map(q => M3D.hex3(KC[q.cl])));
        st.cent.forEach((c, i) => { cols[i].position.copy(ax.M(c[0], 0, c[1])); K.label('c' + i, `μ${'₁₂₃₄₅'[i]}`, KC[i], cols[i].position.clone().add(K.v3(0, 0.62, 0))); });
        K.label('it', `iteratsiya ${st.iter} · J = ${fmt(st.J, 1)}`, '#e2e8f0', ax.M(3.9, 0.3, 1.6));
        ax.labels('a');
      }
      if (nt && C.ev) {
        const bs = [], cs = []; C.ev.forEach((m, ai) => [m.acc, m.pr, m.rc, m.f1].forEach((v, j) => { const q = ax4.M(j, 0, ai), H = ax4.M(0, 1, 0).y - ax4.M(0, 0, 0).y; bs.push([q.x, q.z, H * v, 0.28, 0.28]); cs.push(M3D.hex3(AC[ai])); }));
        bars.set(bs, cs); C.ev.forEach((m, ai) => K.label('v' + ai, `${fmt(m.acc * 100, 1)} %`, AC[ai], ax4.M(0, m.acc + 0.08, ai)));
        ax4.labels('a4');
      }
    },
    charts: {
      kacc: { title: 'k-NN: test aniqligi va k', big: true, legend: [['aniqlik', '#5ee7f7'], ['joriy k', '#f5c45e']],
        draw(x, w, h, K) { if (!C.kc) return; const U = K.U, lo = Math.min(...C.kc.map(c => c[1])) - 0.02, F = U.frame(x, w, h, { x0: 0, x1: 42, y0: Math.max(0, lo), y1: 1, xl: 'k (qo‘shnilar soni)', pad: { l: 40, b: 28, t: 6, r: 8 }, nty: 4 });
          F.clip(); U.path(x, C.kc.map(c => [F.px(c[0]), F.py(c[1])]), '#5ee7f7', 2); C.kc.forEach(c => U.dot(x, F.px(c[0]), F.py(c[1]), 2.2, '#5ee7f7'));
          const cur = C.kc.find(c => c[0] === +K.p.k); if (cur) U.dot(x, F.px(cur[0]), F.py(cur[1]), 4.5, '#f5c45e'); F.unclip(); } }
    },
    cards: {
      cmp: { title: 'Algoritmlar natijasi', html(K) { if (!C.ev) return ''; const { A } = K, b = C.ev.reduce((bi, m, i) => (m.f1 > C.ev[bi].f1 ? i : bi), 0);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('algoritm')}</th><th>${A('aniqlik')}</th><th>P</th><th>R</th><th>F1</th></tr></thead><tbody>${C.ev.map((m, i) => `<tr class="${i === b ? 'best' : ''}"><td>${A(AN[i])}</td><td>${fmt(m.acc, 3)}</td><td>${fmt(m.pr, 3)}</td><td>${fmt(m.rc, 3)}</td><td>${fmt(m.f1, 3)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A('Sinflar yaxshi ajralganda uchala usul yaqin natija beradi. Ajralganlikni kamaytiring: k-means (yorliqsiz) birinchi bo‘lib yomonlashadi, chunki klasterlar chegarasi sinflar chegarasiga mos kelmaydi.')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K, m = metrics(st.cm); return `<div class="k">${A('Galaktikalar tasnifi')}</div>${A(AN[+p.alg])} · ${A('aniqlik')} = <b>${fmt(m.acc * 100, 1)} %</b> · F1 = <b>${fmt(m.f1, 3)}</b>${+p.alg === 2 ? ` · ${A('iteratsiya')} <b>${st.iter}</b>` : ''}`; }
  });
})();
