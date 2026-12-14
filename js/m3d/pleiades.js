/* 3D model: Pleyadalar (M45) — Gaia DR3 ma'lumotlarini maskalash (2-ma'ruza).
   Sahnalar: 1 — (μα*, ϖ, μδ) bulutidagi tanlash silindri; 2 — rang–kattalik diagrammasi ϖ chuqurligi bilan;
   3 — parallaks gistogrammasi va masofani uch usulda baholash (1/⟨ϖ⟩, ⟨1/ϖ⟩, mediana). */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, TAU = Math.PI * 2, PA = 20, PD = -45.5;
  const CY = [0.37, 0.9, 0.97], GR = [0.32, 0.37, 0.46];
  let cloud, cyl, rings = [], ax1, ax2, ax3, cmd, barsA, barsS, planes = [], seq;
  const R = { est: null };
  M3D.run({
    key: 'pleiades', sub: 'Gaia DR3 · 1,5° radius · G < 15 · NumPy mantiqiy maska', maxDist: 16,
    scenes: [
      { id: 'harakat', label: 'Xususiy harakat', small: '(μ, ϖ)', kicker: 'Fazoviy tanlash', h: 'Tanlash silindri',
        p: 'Har bir nuqta — Gaia yulduzi: gorizontal tekislik — xususiy harakat (μα*, μδ), balandlik — parallaks ϖ. Pleyadalar a’zolari osmonda birga harakatlanadi, shuning uchun ular ixcham to‘da hosil qiladi. Sariq silindr — maska: radiusi r va ϖ₀ < ϖ < ϖ₁ oralig‘i. Ichidagi yulduzlar havorang.',
        set: { view: 0 }, cam: [1.5, 1.0, 1.6, -0.2, -0.1, 0.1], ctl: ['r', 'p0', 'p1', 'ru'] },
      { id: 'cmd', label: 'Rang–kattalik', small: 'diagrammasi', kicker: 'Fizik tekshiruv', h: 'Bosh ketma-ketlik bir tekislikda',
        p: 'X — rang BP−RP, Y — ko‘rinma kattalik G, chuqurlik — parallaks. To‘da a’zolari bir xil masofada, shuning uchun ϖ ≈ 7,4 mas tekisligida yupqa bosh ketma-ketlik hosil qiladi; maydon yulduzlari esa chuqurlik bo‘ylab sochilgan. Old tomondan qarang (2D diagramma) — tanlov to‘g‘riligi ko‘rinadi.',
        set: { view: 1 }, cam: [2.6, 1.2, 2.4, 0, 0, 0], ctl: ['r', 'p0', 'p1', 'ru'], charts: ['cmd'] },
      { id: 'masofa', label: 'Parallaks va masofa', kicker: 'Natija va usullarni taqqoslash', h: 'Masofani qanday hisoblash kerak?',
        p: 'Orqa qator — faqat harakat bo‘yicha tanlanganlar, old qator — to‘liq maska. Masofa uch usulda: 1/⟨ϖ⟩ (avval o‘rtacha, keyin teskari — to‘g‘ri), ⟨1/ϖ⟩ (har yulduz masofasining o‘rtachasi — 1/ϖ chiziqli emasligi va shovqin tufayli siljigan) va mediana (chetlanishlarga chidamli). Adabiyot qiymati: ≈ 135–136 pk (Gaia).',
        set: { view: 2 }, cam: [0.4, 1.4, 3.4, 0, 0, 0], ctl: ['r', 'p0', 'p1', 'ru'], cards: ['dist'] }
    ],
    onCompute(K) {
      const { st } = K, ps = []; st.D.forEach((r, i) => { if (st.sel[i]) ps.push(r[2]); }); ps.sort((a, b) => a - b);
      if (!ps.length) { R.est = null; return; }
      const m = ps.reduce((s, v) => s + v, 0) / ps.length, inv = ps.reduce((s, v) => s + 1000 / v, 0) / ps.length, med = ps[ps.length >> 1];
      R.est = { n: ps.length, a: 1000 / m, b: inv, c: 1000 / med, e: 1000 / m * (st.sd / Math.sqrt(ps.length)) / m };
      K.dirtyCloud = true;
    },
    build(K) {
      const T = K.THREE, n = K.st.D.length;
      ax1 = K.axes3({ x: [-15, 50, 'μα* (mas/yil)'], y: [0, 14, 'ϖ (mas)'], z: [15, -75, 'μδ (mas/yil)'], box: [1.3, 0.8, 1.3] });
      cloud = K.points(n, 0.06, { normal: true }); K.scene.add(cloud);
      cyl = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 64, 1, true), new T.MeshBasicMaterial({ color: 0xf5c45e, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); K.scene.add(cyl);
      for (let i = 0; i < 2; i++) { const l = K.line(65, 0xf5c45e); rings.push(l); K.scene.add(l); }
      ax2 = K.axes3({ x: [-0.3, 3.3, 'BP − RP (mag)'], y: [15.2, 2.5, 'G (mag)'], z: [0, 14, 'ϖ (mas)'], box: [1.2, 0.85, 1.1] });
      cmd = K.points(n, 0.06, { normal: true }); K.scene.add(cmd);
      seq = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x5ee7f7, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false })); K.scene.add(seq);
      ax3 = K.axes3({ x: [0, 14, 'parallaks ϖ (mas)'], y: [0, 1.05, 'nisbiy soni'], z: [-1, 1, ''], fz: () => '', box: [1.5, 0.7, 0.6] });
      barsA = K.bars(60, -0.7); barsS = K.bars(60, -0.7); K.scene.add(barsA, barsS);
      for (let i = 0; i < 2; i++) { const pl = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xf5c45e, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); pl.rotation.y = Math.PI / 2; planes.push(pl); K.scene.add(pl); }
      K.scene.add(K.floor(-0.86, 5));
    },
    update(K) {
      const { st, p, S } = K, D = st.D, s1 = S === 'harakat', s2 = S === 'cmd', s3 = S === 'masofa';
      ax1.group.visible = cloud.visible = cyl.visible = s1; rings.forEach(l => { l.visible = s1; });
      ax2.group.visible = cmd.visible = seq.visible = s2; ax3.group.visible = barsA.visible = barsS.visible = s3; planes.forEach(q => { q.visible = s3; });
      const key = `${S}|${p.r}|${p.p0}|${p.p1}|${p.ru}`;
      if (s1) {
        if (cloud.key !== key) { cloud.key = key; const pts = [], cs = [];
          D.forEach((r, i) => { if (r[0] < -15 || r[0] > 50 || r[1] < -75 || r[1] > 15 || r[2] > 14) return; pts.push(ax1.M(r[0], Math.max(0, r[2]), r[1]).toArray()); cs.push(st.sel[i] ? CY : GR); });
          cloud.set(pts, cs); cloud.material.size = 0.055; }
        const a = ax1.M(PA, p.p0, PD), b = ax1.M(PA, p.p1, PD), rr = ax1.M(PA + p.r, p.p0, PD).x - a.x;
        cyl.position.set(a.x, (a.y + b.y) / 2, a.z); cyl.scale.set(rr, b.y - a.y, Math.abs(ax1.M(PA, p.p0, PD + p.r).z - a.z));
        [p.p0, p.p1].forEach((y, k) => { const pts = []; for (let i = 0; i <= 64; i++) { const t = TAU * i / 64; pts.push(ax1.M(PA + p.r * Math.cos(t), y, PD + p.r * Math.sin(t))); } rings[k].set(pts); });
        K.label('cyl', `Pleyadalar: ${st.n} yulduz`, '#f5c45e', b.clone().add(K.v3(0, 0.12, 0)));
        ax1.labels('a1');
      }
      if (s2) {
        if (cmd.key !== key) { cmd.key = key; const pts = [], cs = [];
          D.forEach((r, i) => { pts.push(ax2.M(Math.max(-0.3, Math.min(3.3, r[4])), Math.max(2.5, Math.min(15.2, r[3])), Math.max(0, Math.min(14, r[2]))).toArray()); cs.push(st.sel[i] ? CY : GR); });
          cmd.set(pts, cs); }
        const c = ax2.M(1.5, 8.85, st.mean || 7.4), w = ax2.M(3.3, 2.5, 0).x - ax2.M(-0.3, 2.5, 0).x, h = ax2.M(0, 2.5, 0).y - ax2.M(0, 15.2, 0).y;
        seq.position.copy(c); seq.scale.set(w, h, 1);
        K.label('seq', `ϖ̄ = ${fmt(st.mean, 2)} mas tekisligi`, '#5ee7f7', ax2.M(3.3, 3.2, st.mean || 7.4));
        ax2.labels('a2');
      }
      if (s3) {
        if (barsS.key !== key) { barsS.key = key;
          const bins = 56, hA = new Array(bins).fill(0), hS = new Array(bins).fill(0);
          D.forEach((r, i) => { const b = Math.floor(r[2] / 0.25); if (b >= 0 && b < bins) { if (Math.hypot(r[0] - PA, r[1] - PD) < p.r) hA[b]++; if (st.sel[i]) hS[b]++; } });
          const mx = Math.max(...hA, 1), bw = ax3.M(0.22, 0, 0).x - ax3.M(0, 0, 0).x, H = ax3.M(0, 1, 0).y - ax3.M(0, 0, 0).y;
          const mk = (h, z) => h.map((c, b) => { const q = ax3.M(b * 0.25 + 0.125, 0, z); return [q.x, q.z, H * c / mx, bw, 0.3]; }).filter(q => q[2] > 0);
          barsA.set(mk(hA, -0.5), [0.42, 0.47, 0.56]); barsS.set(mk(hS, 0.5), CY);
        }
        [p.p0, p.p1].forEach((x, k) => { const q = ax3.M(x, 0.525, 0); planes[k].position.copy(q); planes[k].scale.set(1.25, ax3.M(0, 1.05, 0).y - ax3.M(0, 0, 0).y, 1); });
        K.label('pa', 'faqat harakat bo‘yicha', '#a9b8d6', ax3.M(11.5, 0.12, -0.5), 'tk');
        K.label('ps', 'to‘liq maska', '#5ee7f7', ax3.M(11.5, 0.12, 0.5), 'tk');
        if (R.est) K.label('d', `d = ${fmt(R.est.a, 1)} pk`, '#f5c45e', ax3.M(st.mean, 1.1, 0.5));
        ax3.labels('a3');
      }
    },
    charts: {
      cmd: { title: 'Rang–kattalik diagrammasi (2D)', big: true, legend: [['a’zolar', '#5ee7f7'], ['maydon', '#64748b']],
        draw(x, w, h, K) { const { U, st } = K, F = U.frame(x, w, h, { x0: -0.3, x1: 3.3, y0: 15.2, y1: 2.5, xl: 'BP − RP', yl: 'G', pad: { l: 34, b: 28, t: 6, r: 8 }, nty: 4 });
          F.clip(); st.D.forEach((r, i) => { if (!st.sel[i]) U.dot(x, F.px(r[4]), F.py(r[3]), 1, '#475569'); }); st.D.forEach((r, i) => { if (st.sel[i]) U.dot(x, F.px(r[4]), F.py(r[3]), 1.6, '#5ee7f7'); }); F.unclip(); } }
    },
    cards: {
      dist: { title: 'Masofa: uch usul', html(K) { const { A } = K; if (!R.est) return `<div class="res warn">${A('Maska bo‘sh — chegaralarni kengaytiring.')}</div>`; const E = R.est, lit = 135.8;
        const rows = [['1/⟨ϖ⟩', E.a, 'to‘g‘ri'], ['⟨1/ϖ⟩', E.b, 'siljigan'], ['1/mediana(ϖ)', E.c, 'chidamli']];
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('usul')}</th><th>d, pk</th><th>Δ, pk</th><th>${A('izoh')}</th></tr></thead><tbody>${rows.map(([n, d, t], k) => `<tr class="${k === 0 ? 'best' : ''}"><td>${n}</td><td>${fmt(d, 1)}</td><td>${fmt(d - lit, 1)}</td><td>${A(t)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A(`N = ${E.n}; 1/⟨ϖ⟩ statistik xatosi ≈ ±${fmt(E.e, 2)} pk. Δ — adabiyotdagi ≈ ${lit} pk dan farq. Maskani toraytirsangiz maydon yulduzlari kamayadi, lekin N ham kamayadi.`)}</div>`; } }
    },
    hud(K) { const { st, A } = K; return `<div class="k">${A('Pleyadalar maskasi')}</div>${A('tanlangan')}: <b>${st.n}</b> / ${st.D.length} · ϖ̄ = <b>${fmt(st.mean, 3)} mas</b> · d = <b>${fmt(1000 / st.mean, 1)} pk</b>`; }
  });
})();
