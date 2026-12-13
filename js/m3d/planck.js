/* 3D model: Plank nurlanishi, Vin va Stefan–Bolsman qonunlari (9-ma'ruza, qo'shimcha model).
   Sahnalar: 1 — qora jism (yulduz) va uning spektri — to'lqin uzunligi rangidagi «parda»; 2 — B_λ(λ, T) sirti va Vin chizig'i;
   3 — taqqoslash: Plank, Reley–Jins va Vin yaqinlashishlari (qaysi sohada qaysi biri to'g'ri). */
(() => {
  const { fmt, sci, bbColor } = window.AKU_SIM_UTIL;
  const hP = 6.62607015e-34, cL = 2.99792458e8, kB = 1.380649e-23, bW = 2.897771955e6;
  const B = (l, T) => { const x = l * 1e-9; return 2 * hP * cL * cL / x ** 5 / Math.expm1(hP * cL / (x * kB * T)) * 1e-9; };
  const RJ = (l, T) => { const x = l * 1e-9; return 2 * cL * kB * T / x ** 4 * 1e-9; };
  const WI = (l, T) => { const x = l * 1e-9; return 2 * hP * cL * cL / x ** 5 * Math.exp(-hP * cL / (x * kB * T)) * 1e-9; };
  // to'lqin uzunligi → rang (ko'rinadigan soha; UF — binafsha xira, IQ — to'q qizil)
  function wl(l) { let r = 0, g = 0, b = 0; if (l < 380) return [0.25, 0.1, 0.4]; if (l > 750) return [0.35, 0.05, 0.05];
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    const f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (750 - l) / 50 : 1; return [r * f, g * f, b * f]; }
  const L0 = 100, L1 = 3000, XS = 1.6;
  const X = l => -XS + 2 * XS * (l - L0) / (L1 - L0);
  let star, curtain, strip, peak, ax, surf, wien, slice, cmp = [], key = '', key2 = '';
  M3D.run({
    key: 'planck', sub: 'B_λ(T) · Vin: λ_max = b/T · Stefan–Bolsman: σT⁴', maxDist: 16,
    scenes: [
      { id: 'jism', label: 'Qora jism', small: 'va spektr', kicker: 'Nurlanish spektri', h: 'Harorat — rang — spektr',
        p: 'Qizdirilgan jism barcha to‘lqin uzunliklarida nurlanadi. Parda balandligi — Plank funksiyasi B_λ(T) (maksimumga normallangan), rangi — to‘lqin uzunligi. Harorat oshsa maksimum qisqa to‘lqinlarga siljiydi (Vin qonuni) va jism rangi qizildan oq-havorangga o‘tadi.',
        cam: [0.4, 1.1, 3.6, 0, 0.3, 0], ctl: ['lt'] },
      { id: 'sirt', label: 'B(λ, T) sirti', kicker: 'Ikki o‘zgaruvchili funksiya', h: 'Plank sirti va Vin chizig‘i',
        p: 'Sirt — B_λ ning to‘lqin uzunligi va haroratga bog‘liqligi. Oq chiziq — har bir T dagi maksimumlar (Vin qonuni λ_max = 2898 μm·K / T), yorqin kesim — tanlangan harorat. Logarifmik shkalada σT⁴ (sirt ostidagi yuza) harorat bilan qanchalik tez o‘sishi ko‘rinadi.',
        cam: [2.8, 2.0, 2.9, 0, 0, 0], ctl: ['lt', 'sc', 'ref'] },
      { id: 'taqqoslash', label: 'Yaqinlashishlar', small: '(RJ, Vin)', kicker: 'Klassik va kvant', h: 'Plank, Reley–Jins va Vin',
        p: 'Reley–Jins formulasi (klassik fizika) uzun to‘lqinlarda to‘g‘ri, qisqa to‘lqinlarda cheksiz o‘sib ketadi («ultrabinafsha halokat»). Vin formulasi qisqa to‘lqinlarda aniq. Plank formulasi ikkalasini birlashtiradi: hc/λkT ≫ 1 da Vin, ≪ 1 da Reley–Jins.',
        cam: [0.3, 1.2, 3.6, 0, 0.35, 0], ctl: ['lt'], charts: ['cmp'], cards: ['err'], facts: false }
    ],
    build(K) {
      const T = K.THREE;
      star = K.star(0.38, 0xffffff, { u: 0.5, glowSize: 4 }); star.position.set(-2.4, 0.9, -0.6); K.scene.add(star);
      curtain = K.surface(240, 1, { rough: 0.4 }); curtain.material.side = T.DoubleSide; curtain.material.emissive = new T.Color(0x111111); K.scene.add(curtain);
      strip = K.surface(240, 1, {}); K.scene.add(strip);
      strip.setFn((u, v) => [X(L0 + (L1 - L0) * u), -0.001, -0.25 + 0.5 * v], (u) => wl(L0 + (L1 - L0) * u).map(c => c * 0.55));
      peak = K.line(2, 0xff7b7b, { dash: [0.05, 0.04] }); K.scene.add(peak);
      ax = K.axes3({ x: [L0, L1, 'λ (nm)'], y: [0, 1.08, 'B_λ / B_max'], z: [3.3, 4.6, 'log₁₀ T (K)'], box: [1.5, 0.8, 1.0] });
      surf = K.surface(90, 40, { wire: 0x0b1226, wireOpacity: 0.2 }); K.scene.add(surf);
      wien = K.line(60, 0xffffff); slice = K.line(200, 0xffffff); K.scene.add(wien, slice);
      ['#ffffff', '#5ee7f7', '#f5c45e'].forEach((c, i) => { const s = K.surface(200, 1, { opacity: i ? 0.55 : 0.9 }); s.material.depthWrite = i === 0; K.scene.add(s); cmp.push(s); });
      K.scene.add(K.floor(-0.82, 5));
      K.hemi.intensity = 0.9;
    },
    update(K) {
      const { st, p, S } = K, Tk = st.T, j = S === 'jism', s2 = S === 'sirt', c3 = S === 'taqqoslash';
      star.visible = j || c3; star.setColor(bbColor(Tk)); curtain.visible = strip.visible = peak.visible = j;
      ax.group.visible = surf.visible = wien.visible = slice.visible = s2; cmp.forEach(c => { c.visible = c3; });
      const m = B(bW / Tk, Tk);
      if (j) {
        const k = `${Tk}`; if (k !== key) { key = k; curtain.setFn((u, v) => { const l = L0 + (L1 - L0) * u; return [X(l), v * 1.3 * B(l, Tk) / m, 0]; }, (u, v) => wl(L0 + (L1 - L0) * u).map(c => c * (0.35 + 0.65 * v))); }
        const lm = st.lmax; peak.visible = lm < L1; peak.set([[X(lm), 0, 0.02], [X(lm), 1.38, 0.02]]);
        K.label('pk', `λ_max = ${fmt(lm, 0)} nm`, '#ff7b7b', K.v3(X(Math.min(lm, L1)), 1.45, 0));
        [[400, 'UB'], [550, 'ko‘rinadigan'], [1500, 'infraqizil']].forEach(([l, t]) => K.label('w' + l, t, '#a9b8d6', K.v3(X(l), -0.02, 0.35), 'tk'));
        K.label('st', `${Math.round(Tk)} K`, '#ffffff', star.position.clone().add(K.v3(0, 0.55, 0)));
      }
      if (s2) {
        const log = +p.sc === 1, k2 = `${log}`;
        const val = (l, lt) => { const TT = 10 ** lt, v = B(l, TT); return log ? Math.max(0, (Math.log10(Math.max(v, 1e-30)) + 6) / 13) : v / B(bW / TT, TT); };
        if (k2 !== key2) { key2 = k2; ax.build({ y: log ? [-6, 7, 'log₁₀ B_λ'] : [0, 1.08, 'B_λ / B_max'] }); surf.setFn((u, v) => { const l = L0 + (L1 - L0) * u, lt = 3.3 + 1.3 * v, y = val(l, lt); return ax.M(l, log ? y * 13 - 6 : y, lt).toArray(); }, (u, v) => { const c = M3D.bb3(10 ** (3.3 + 1.3 * v)); const y = val(L0 + (L1 - L0) * u, 3.3 + 1.3 * v); return c.map(q => q * (0.25 + 0.75 * Math.min(1, y))); }); }
        const wp = []; for (let i = 0; i <= 59; i++) { const lt = 3.3 + 1.3 * i / 59, TT = 10 ** lt, l = bW / TT; if (l >= L0 && l <= L1) { const y = val(l, lt); wp.push(ax.M(l, log ? y * 13 - 6 : y, lt).add(K.v3(0, 0.01, 0))); } } wien.set(wp);
        const sp = []; for (let i = 0; i < 200; i++) { const l = L0 + (L1 - L0) * i / 199, y = val(l, p.lt); sp.push(ax.M(l, log ? y * 13 - 6 : y, p.lt).add(K.v3(0, 0.012, 0))); } slice.set(sp);
        K.label('wien', 'Vin chizig‘i', '#ffffff', wp.length ? wp[Math.floor(wp.length / 2)].clone().add(K.v3(0, 0.1, 0)) : K.v3(0, 0, 0)); ax.labels();
      }
      if (c3) {
        const fns = [B, RJ, WI], k3 = `${Tk}`;
        if (cmp.key !== k3) { cmp.key = k3; cmp.forEach((s, i) => s.setFn((u, v) => { const l = L0 + (L1 - L0) * u; return [X(l), v * Math.min(1.6, 1.3 * fns[i](l, Tk) / m), -0.35 + 0.35 * i]; }, (u, v) => M3D.hex3(['#ffffff', '#5ee7f7', '#f5c45e'][i]).map(c => c * (0.35 + 0.65 * v)))); }
        K.label('c0', 'Plank', '#ffffff', K.v3(X(bW / Tk) + 0.05, 1.4, -0.35)); K.label('c1', 'Reley–Jins', '#5ee7f7', K.v3(X(Math.min(L1, bW / Tk * 3)), 1.55, 0)); K.label('c2', 'Vin', '#f5c45e', K.v3(X(bW / Tk) - 0.25, 1.35, 0.35));
      }
    },
    charts: {
      cmp: { title: 'B_λ: Plank va yaqinlashishlar (log–log)', big: true, legend: [['Plank', '#ffffff'], ['Reley–Jins', '#5ee7f7'], ['Vin', '#f5c45e']],
        draw(x, w, h, K) { const U = K.U, T = K.st.T, m = B(bW / T, T); const F = U.frame(x, w, h, { x0: 50, x1: 1e5, y0: 1e-6, y1: 1e2, logx: true, logy: true, xl: 'λ (nm)', pad: { l: 44, b: 30, t: 8, r: 8 } });
          F.clip(); [[B, '#ffffff', 2.4], [RJ, '#5ee7f7', 1.8], [WI, '#f5c45e', 1.8]].forEach(([f, c, wd]) => { const pts = []; for (let i = 0; i <= 200; i++) { const l = 50 * (2000) ** (i / 200); pts.push([F.px(l), F.py(Math.max(f(l, T) / m, 1e-7))]); } U.path(x, pts, c, wd); }); F.unclip(); } }
    },
    cards: {
      err: { title: 'Yaqinlashish xatosi (joriy T)', html(K) { const T = K.st.T, A = K.A, ls = [100, bW / T, 3 * bW / T, 10 * bW / T, 100 * bW / T];
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>λ, nm</th><th>hc/λkT</th><th>RJ/Plank</th><th>Vin/Plank</th></tr></thead><tbody>${ls.map(l => { const xx = hP * cL / (l * 1e-9 * kB * T); return `<tr><td>${fmt(l, 0)}</td><td>${fmt(xx, 2)}</td><td>${sci(RJ(l, T) / B(l, T))}</td><td>${fmt(WI(l, T) / B(l, T), 4)}</td></tr>`; }).join('')}</tbody></table></div><div class="res">${A('Maksimumda (hc/λkT ≈ 4,97) Vin formulasining xatosi atigi ~0,7 %, Reley–Jins esa ~4 marta ortiq beradi.')}</div>`; } }
    },
    hud(K) { const { st, A } = K; return `<div class="k">${A('Qora jism nurlanishi')}</div>T = <b>${Math.round(st.T)} K</b> · λ_max = <b>${fmt(st.lmax, 1)} nm</b> · σT⁴ = <b>${sci(5.670374e-8 * st.T ** 4)} W/m²</b>`; }
  });
})();
