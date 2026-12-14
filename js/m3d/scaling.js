/* 3D model: Parallel hisoblash — Amdal va Gustafson qonunlari (15-ma'ruza).
   Sahnalar: 1 — klaster yadrolarining vaqt diagrammasi (ketma-ket qism, parallel ish, aloqa, bo'sh turish);
   2 — Amdal sirti S(N, p) va joriy p dagi egri chiziqlar; 3 — Amdal, aloqali Amdal va Gustafsonni taqqoslash. */
(() => {
  const { fmt } = window.AKU_SIM_UTIL;
  const CS = { ser: [1, 0.42, 0.52], par: [0.37, 0.9, 0.97], com: [0.73, 0.64, 1], idle: [0.16, 0.19, 0.27] };
  const amd = (N, p, c = 0) => 1 / ((1 - p) + p / N + c * Math.log2(Math.max(N, 1)));
  let boxes, cursor, ax2, surf, crv = [], plane2, dots2, ax3, rib = [];
  const MAXC = 256;
  function boxMesh(K, n) { const T = K.THREE, m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.2, transparent: true, opacity: 0.95 }), n);
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; const M4 = new T.Matrix4(), col = new T.Color();
    m.set = bs => { const k = Math.min(n, bs.length); for (let i = 0; i < k; i++) { const [x, y, z, w, h, d, c] = bs[i]; M4.makeScale(w, Math.max(h, 1e-4), d); M4.setPosition(x, y, z); m.setMatrixAt(i, M4); col.setRGB(c[0], c[1], c[2]); m.setColorAt(i, col); } m.count = k; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }; return m; }
  M3D.run({
    key: 'scaling', sub: 'S(N) · samaradorlik E = S/N · aloqa xarajati c·log₂N', maxDist: 14,
    scenes: [
      { id: 'klaster', label: 'Klaster', small: 'vaqt diagrammasi', kicker: 'Yadrolar qanday ishlaydi?', h: 'Ish vaqtining taqsimlanishi',
        p: 'Har bir ustun — bitta yadro, balandligi — vaqt (pastdan yuqoriga). Qizil — faqat bitta yadroda bajariladigan ketma-ket qism (1 − p), qolgan yadrolar bu vaqtda bo‘sh turadi (to‘q). Havorang — parallel ish p/N, binafsha — yadrolararo aloqa c·log₂N. Oq ustun — xuddi shu masalaning bitta yadrodagi vaqti T(1) (vertikal masshtab T(N) ga moslanadi). N ni oshiring: parallel qism yupqalashadi, ketma-ket qism esa o‘zgarmaydi.',
        cam: [2.2, 2.3, 3.6, 0.2, 0.7, 0], ctl: ['lN', 'p', 'c'] },
      { id: 'sirt', label: 'Amdal sirti', kicker: 'S(N, p)', h: 'Tezlanish chegarasi 1/(1 − p)',
        p: 'Sirt — Amdal tezlanishi N va p bo‘yicha (log–log). Har bir p uchun tezlanish 1/(1 − p) ga «to‘yinadi». Joriy p kesimida: kulrang — ideal S = N, havorang — Amdal, pushti — aloqa xarajati bilan, yashil — Gustafson (masala N bilan o‘sadi).',
        cam: [2.5, 1.8, 2.7, 0, 0, 0], ctl: ['p', 'lN', 'c'] },
      { id: 'taqqoslash', label: 'Taqqoslash', kicker: 'Uch model', h: 'Ko‘proq yadro har doim foydalimi?',
        p: 'Uch model bir xil p da. Aloqa xarajati bilan tezlanish ma’lum N dan keyin kamaya boshlaydi — yadrolarni ko‘paytirish sekinlashtiradi! Gustafson qonuni esa masala o‘lchami ham o‘ssa, tezlanish deyarli chiziqli bo‘lishini ko‘rsatadi (katta simulyatsiyalar uchun).',
        cam: [0.4, 1.4, 3.4, 0, 0, 0], ctl: ['p', 'c', 'lN'], charts: ['eff'], cards: ['tab'], facts: false }
    ],
    build(K) {
      const T = K.THREE;
      boxes = boxMesh(K, MAXC * 4 + 2); K.scene.add(boxes);
      cursor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, side: T.DoubleSide, depthWrite: false })); cursor.rotation.x = -Math.PI / 2; K.scene.add(cursor);
      ax2 = K.axes3({ x: [1, 16384, 'protsessorlar soni N', true], y: [1, 16384, 'tezlanish S', true], z: [0.5, 1, 'parallel ulush p'], box: [1.4, 0.8, 1.0] });
      surf = K.surface(40, 26, { wire: 0x0b1226, wireOpacity: 0.3, opacity: 0.6 }); surf.material.depthWrite = false; surf.material.side = T.DoubleSide; K.scene.add(surf);
      ['#94a3b8', '#5ee7f7', '#ff7b9c', '#4ef2b0'].forEach((c, i) => { const l = K.line(71, c, i ? {} : { dash: [0.03, 0.03] }); crv.push(l); K.scene.add(l); });
      plane2 = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xb9a2ff, transparent: true, opacity: 0.08, side: T.DoubleSide, depthWrite: false })); plane2.rotation.y = Math.PI / 2; K.scene.add(plane2);
      dots2 = K.balls(3, { seg: 16, emissive: 0x222222 }); K.scene.add(dots2);
      ax3 = K.axes3({ x: [1, 16384, 'N', true], y: [1, 16384, 'tezlanish S', true], z: [-0.5, 3.5, ''], fz: v => (Number.isInteger(v) && v >= 0 && v < 4 ? ['ideal S = N', 'Amdal', 'Amdal + aloqa', 'Gustafson'][v] : ''), box: [1.4, 0.8, 1.0] });
      ['#94a3b8', '#5ee7f7', '#ff7b9c', '#4ef2b0'].forEach(c => { const s = K.surface(70, 1, { opacity: 0.45 }); s.material.side = T.DoubleSide; s.material.depthWrite = false; s.c = c; rib.push(s); K.scene.add(s); });
      K.scene.add(K.floor(-0.02, 5));
    },
    update(K, dt) {
      const { st, p, S } = K, s1 = S === 'klaster', s2 = S === 'sirt', s3 = S === 'taqqoslash', N = st.N;
      boxes.visible = cursor.visible = s1; ax2.group.visible = surf.visible = plane2.visible = dots2.visible = s2; crv.forEach(l => { l.visible = s2; }); ax3.group.visible = s3; rib.forEach(r => { r.visible = s3; });
      const key = `${p.p}|${p.lN}|${p.c}`;
      if (s1) {
        const n = Math.min(N, MAXC), Hs = 1.2 / ((1 - p.p) + p.p / N + p.c * Math.log2(Math.max(N, 1))), side = Math.ceil(Math.sqrt(n)), gap = Math.min(0.3, 2.2 / side), w = gap * 0.78, ser = 1 - p.p, par = p.p / N, com = p.c * Math.log2(Math.max(N, 1)), Tt = ser + par + com;
        if (boxes.key !== key) { boxes.key = key; const bs = [];
          for (let i = 0; i < n; i++) { const x = (i % side - (side - 1) / 2) * gap, z = ((side - 1) / 2 - Math.floor(i / side)) * gap; let y = 0;
            const seg = (h, c, ww = w) => { if (h > 1e-5) bs.push([x, (y + h / 2) * Hs, z, ww, h * Hs, ww, c]); y += h; };
            seg(ser, i === 0 ? CS.ser : CS.idle, i === 0 ? w : w * 0.7); seg(par, CS.par); seg(com, CS.com); }
          const gx = (side / 2 + 0.6) * gap; const rh = Math.min(Hs, 2.4); bs.push([gx + 0.15, rh / 2, 0, 0.14, rh, 0.14, [0.85, 0.88, 0.95]]); boxes.rh = rh; boxes.set(bs); boxes.gx = gx + 0.15; }
        K.tc = ((K.tc || 0) + dt * 0.35) % Math.max(Tt, 1e-3); const sz = Math.max(0.6, side * gap + 0.3); cursor.scale.set(sz, sz, 1); cursor.position.set(0, K.tc * Hs + 0.002, 0);
        K.label('ser', `ketma-ket: ${fmt(ser * 100, 1)} %`, '#ff6b85', K.v3(-(side - 1) / 2 * gap, ser * Hs + 0.08, (side - 1) / 2 * gap + 0.05));
        K.label('top', `T(N) = ${fmt(Tt, 4)} → S = ${fmt(1 / Tt, 1)}`, '#5ee7f7', K.v3(0, Tt * Hs + 0.18, 0));
        K.label('one', Hs > 2.4 ? `T(1) = 1 — ${fmt(1 / Tt, 1)} marta uzun (qirqilgan)` : 'T(1) = 1', '#d9e0f0', K.v3(boxes.gx, boxes.rh + 0.08, 0));
        K.label('n', N > MAXC ? `ko‘rsatilgan ${MAXC} / ${N} yadro` : `${N} yadro`, '#a9b8d6', K.v3(0, -0.02, (side / 2 + 0.5) * gap), 'tk');
      }
      if (s2) {
        if (surf.key !== key) { surf.key = key;
          surf.setFn((u, v) => { const n = 2 ** (14 * u), pp = 0.5 + 0.499 * v; return ax2.M(n, amd(n, pp), pp).toArray(); }, (u, v) => M3D.mix3([0.12, 0.2, 0.5], [0.4, 0.85, 1], Math.log2(amd(2 ** (14 * u), 0.5 + 0.499 * v)) / 10));
          const fs = [n => n, n => amd(n, p.p), n => amd(n, p.p, p.c), n => (1 - p.p) + p.p * n];
          fs.forEach((f, i) => { const q = []; for (let j = 0; j <= 70; j++) { const n = 2 ** (14 * j / 70); q.push(ax2.M(n, Math.max(1, Math.min(16384, f(n))), p.p).add(K.v3(0, 0.006, 0))); } crv[i].set(q); }); }
        plane2.position.copy(ax2.M(N, 128, 0.75)); plane2.scale.set(ax2.M(1, 1, 1).z - ax2.M(1, 1, 0.5).z, ax2.M(1, 16384, 1).y - ax2.M(1, 1, 1).y, 1); plane2.scale.x = Math.abs(plane2.scale.x);
        const q = [[st.SA, '#5ee7f7'], [st.SC, '#ff7b9c'], [Math.min(st.SG, 16384), '#4ef2b0']].map(([s]) => { const v = ax2.M(N, Math.max(1, s), p.p); return [v.x, v.y, v.z, 0.035]; }); dots2.set(q, [M3D.hex3('#5ee7f7'), M3D.hex3('#ff7b9c'), M3D.hex3('#4ef2b0')]);
        K.label('smax', `S_max = 1/(1 − p) = ${fmt(st.Smax, 1)}`, '#5ee7f7', ax2.M(16384, st.Smax, p.p).add(K.v3(0, 0.07, 0)));
        ax2.labels('a2');
      }
      if (s3) {
        if (rib[0].key !== key) { rib[0].key = key; const fs = [n => n, n => amd(n, p.p), n => amd(n, p.p, p.c), n => (1 - p.p) + p.p * n];
          rib.forEach((r, i) => r.setFn((u, v) => { const n = 2 ** (14 * u), f = Math.max(1, Math.min(16384, fs[i](n))); return ax3.M(n, Math.pow(f, v), i).toArray(); }, (u, v) => M3D.hex3(r.c).map(c => c * (0.3 + 0.7 * v)))); }
        let nb = 1, sb = 0; for (let j = 0; j <= 14; j++) { const s = amd(2 ** j, p.p, p.c); if (s > sb) { sb = s; nb = 2 ** j; } }
        K.label('best', `aloqa bilan eng yaxshi: N = ${nb}, S = ${fmt(sb, 1)}`, '#ff7b9c', ax3.M(nb, sb, 2).add(K.v3(0, 0.1, 0)));
        ax3.labels('a3');
      }
    },
    charts: {
      eff: { title: 'Samaradorlik E = S/N', big: true, legend: [['Amdal', '#5ee7f7'], ['Amdal + aloqa', '#ff7b9c'], ['Gustafson', '#4ef2b0']],
        draw(x, w, h, K) { const { U, p, st } = K, F = U.frame(x, w, h, { x0: 1, x1: 16384, y0: 0, y1: 1.05, logx: true, xl: 'N', pad: { l: 36, b: 28, t: 6, r: 8 }, nty: 4 });
          F.clip(); [[n => amd(n, p.p) / n, '#5ee7f7'], [n => amd(n, p.p, p.c) / n, '#ff7b9c'], [n => ((1 - p.p) + p.p * n) / n, '#4ef2b0']].forEach(([f, c]) => { const q = []; for (let j = 0; j <= 140; j++) { const n = 2 ** (14 * j / 140); q.push([F.px(n), F.py(f(n))]); } U.path(x, q, c, 2); });
          U.path(x, [[F.px(st.N), F.P.t], [F.px(st.N), F.P.t + F.ih]], '#b9a2ff', 1.2, [4, 4]); F.unclip(); } }
    },
    cards: {
      tab: { title: 'Tezlanish jadvali (joriy p, c)', html(K) { const { A, p, st } = K, Ns = [1, 4, 16, 64, 256, 1024, 4096, 16384];
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>N</th><th>${A('Amdal')}</th><th>+ ${A('aloqa')}</th><th>Gustafson</th><th>E ${A('Amdal')}</th></tr></thead><tbody>${Ns.map(n => `<tr class="${n === st.N ? 'best' : ''}"><td>${n}</td><td>${fmt(amd(n, p.p), 1)}</td><td>${fmt(amd(n, p.p, p.c), 1)}</td><td>${fmt((1 - p.p) + p.p * n, 0)}</td><td>${fmt(100 * amd(n, p.p) / n, 1)} %</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A(`p = ${fmt(p.p, 3)} da Amdal chegarasi ${fmt(st.Smax, 1)} marta; samaradorlik 50 % ga N ≈ ${fmt(st.Nh, 0)} da tushadi. Ketma-ket qismni kamaytirish yadro qo‘shishdan foydaliroq.`)}</div>`; } }
    },
    hud(K) { const { st, A } = K; return `<div class="k">${A('Parallel tezlanish')}</div>N = <b>${st.N}</b> · S_A = <b>${fmt(st.SA, 2)}</b> · E = <b>${fmt(100 * st.SA / st.N, 1)} %</b> · ${A('aloqa bilan')} <b>${fmt(st.SC, 2)}</b> · Gustafson <b>${fmt(st.SG, 1)}</b>`; }
  });
})();
