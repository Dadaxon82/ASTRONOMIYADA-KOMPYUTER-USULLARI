/* 3D model: Spektral chiziqni moslashtirish — Gauss va Lorens profillari (9-ma'ruza).
   Sahnalar: 1 — spektr: o'lchangan nuqtalar, model «pardasi», qoldiqlar va spektrograf tasmasi;
   2 — χ²(λc, σ) landshafti, joriy va moslangan parametrlar; 3 — ikki profilni bir xil ma'lumotga moslab taqqoslash. */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, SF = window.AKU_SIMS.specfit, prof = SF.profile;
  const L0 = 656.28, CK = 299792.458, PN = ['Gauss', 'Lorens'], PC = ['#5ee7f7', '#b9a2ff'];
  const fwhm = (k, w) => (k === 0 ? 2.3548 * w : 2 * w), ew = (k, d, w) => (k === 0 ? d * w * Math.sqrt(2 * Math.PI) : d * Math.PI * w);
  let ax1, ax2, data, ribbon, strip, stems, rest, cen, surf, cur, best, guide, cmpR = [], cmpS = [], cmpD;
  const C = { grid: null, gk: '', both: null, bk: '' };
  function both(st) { // ikkala profilni ham bir xil boshlang'ich taxmindan moslash
    let i0 = 0; st.y.forEach((y, i) => { if (y < st.y[i0]) i0 = i; });
    return [0, 1].map(k => SF.lmFit(st, k, [st.x[i0], Math.max(0.05, 1 - st.y[i0]), 0.1]));
  }
  M3D.run({
    key: 'specfit', sub: 'Hα (656,28 nm) · χ² minimallashtirish · Levenberg–Marquardt', maxDist: 14,
    scenes: [
      { id: 'spektr', label: 'Spektr', small: 'va model', kicker: 'O‘lchash va model', h: 'Yutilish chizig‘ini moslashtirish',
        p: 'Havorang sharchalar — shovqinli o‘lchangan oqim, «parda» — tanlangan profil (Gauss yoki Lorens) modeli, oldingi qatordagi chiziqchalar — qoldiqlar (o‘lchash − model, 4 marta kattalashtirilgan). Orqadagi tasma — spektrograf ko‘rsatadigan qorong‘i chiziq. Markaz siljishi Doppler effekti bo‘yicha radial tezlikni beradi.',
        cam: [0.5, 1.1, 3.4, 0, 0, 0], ctl: ['prof', 'c', 'd', 'w', 'snr'] },
      { id: 'landshaft', label: 'χ² landshafti', kicker: 'Minimallashtirish', h: 'χ²(λc, σ) sirti',
        p: 'Sirt balandligi — log₁₀ χ²/ν, chuqurlik d joriy qiymatda qotirilgan. Sariq shar — siz tanlagan parametrlar, yashil — Levenberg–Marquardt topgan minimum. Sirt «vodiy» shaklida: λc bo‘yicha tor, kenglik bo‘yicha yassiroq — demak markaz kenglikdan aniqroq o‘lchanadi.',
        cam: [2.4, 2.1, 2.7, 0, -0.1, 0], ctl: ['prof', 'c', 'w', 'd', 'snr'], charts: ['sp'] },
      { id: 'taqqoslash', label: 'Gauss va Lorens', kicker: 'Ikki usulni taqqoslash', h: 'Qaysi profil ma’lumotga mos?',
        p: 'Bir xil spektr ikkala profil bilan avtomatik moslanadi. Orqadagi «parda» — Gauss, oldingisi — Lorens. Lorens profilining qanotlari keng: agar haqiqiy chiziq Gauss shaklida bo‘lsa (issiqlik Doppler kengayishi), qanotlarda qoldiqlar tizimli bo‘lib, χ²_ν birdan katta chiqadi.',
        cam: [0.2, 1.3, 3.6, 0, 0, 0], ctl: ['snr'], charts: ['res'], cards: ['gl'], facts: false }
    ],
    buttons: [{ act: 'fit', label: 'Avtomatik moslash (LM)', primary: true, scenes: ['spektr', 'landshaft'] }, { act: 'new', label: 'Yangi spektr' }],
    onCompute(K, ch) {
      const { st, p } = K;
      if (ch === 'fit' && st.fit) K.toast(`LM: χ²_ν = ${fmt(st.fit.chi2 / st.nu, 2)}, v_r = ${fmt(CK * (st.fit.q[0] - L0) / L0, 1)} km/s`);
      const gk = `${p.prof}|${p.d}|${st.y[0]}|${st.y[7]}`;
      if (gk !== C.gk) { C.gk = gk; const nu = 36, nv = 26, g = []; let mn = Infinity, mx = -Infinity;
        for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) { const c = 655.8 + i / nu, w = 0.02 + 0.38 * j / nv; let s = 0; for (let k = 0; k < st.x.length; k++) s += ((st.y[k] - prof(+p.prof, st.x[k], c, p.d, w)) / st.sig) ** 2; const v = Math.log10(s / st.nu); row.push(v); mn = Math.min(mn, v); mx = Math.max(mx, v); } g.push(row); }
        C.grid = { g, nu, nv, mn, mx }; }
      const bk = `${st.y[0]}|${st.y[7]}`; if (bk !== C.bk) { C.bk = bk; C.both = both(st); }
    },
    build(K) {
      const T = K.THREE;
      ax1 = K.axes3({ x: [655, 657.6, 'λ (nm)'], y: [0, 1.2, 'oqim'], z: [-1, 1, ''], fz: () => '', box: [1.5, 0.75, 0.6] });
      data = K.balls(300, { seg: 10, emissive: 0x0a2a33 }); K.scene.add(data);
      ribbon = K.surface(220, 1, { opacity: 0.55, rough: 0.5 }); ribbon.material.side = T.DoubleSide; ribbon.material.depthWrite = false; K.scene.add(ribbon);
      strip = K.surface(260, 1, {}); strip.material.side = T.DoubleSide; K.scene.add(strip);
      stems = K.line(400, 0xff9d7a, { segments: true, opacity: 0.9 }); K.scene.add(stems);
      rest = K.line(2, 0x8fa3c7, { dash: [0.04, 0.03] }); cen = K.line(2, 0xf5c45e, { dash: [0.05, 0.03] }); K.scene.add(rest, cen);
      ax2 = K.axes3({ x: [655.8, 656.8, 'λc (nm)'], y: [0, 3, 'log₁₀ χ²/ν'], z: [0.02, 0.4, 'σ yoki γ (nm)'], box: [1.4, 0.75, 1.0] });
      surf = K.surface(36, 26, { wire: 0x0b1226, wireOpacity: 0.35, opacity: 0.95 }); K.scene.add(surf);
      cur = new T.Mesh(new T.SphereGeometry(0.045, 24, 16), new T.MeshStandardMaterial({ color: 0xf5c45e, emissive: 0xf5c45e, emissiveIntensity: 0.5 }));
      best = new T.Mesh(new T.SphereGeometry(0.04, 24, 16), new T.MeshStandardMaterial({ color: 0x4ef2b0, emissive: 0x4ef2b0, emissiveIntensity: 0.6 }));
      guide = K.line(2, 0xf5c45e, { dash: [0.04, 0.03] }); K.scene.add(cur, best, guide);
      [0, 1].forEach(k => { const r = K.surface(220, 1, { opacity: 0.5 }); r.material.side = T.DoubleSide; r.material.depthWrite = false; K.scene.add(r); cmpR.push(r);
        const s = K.line(300, PC[k], { segments: true, opacity: 0.95 }); K.scene.add(s); cmpS.push(s); });
      cmpD = K.balls(300, { seg: 10, emissive: 0x0a2a33 }); K.scene.add(cmpD);
      K.scene.add(K.floor(-0.8, 5));
    },
    update(K) {
      const { st, p, S } = K, s1 = S === 'spektr', s2 = S === 'landshaft', s3 = S === 'taqqoslash', k = +p.prof;
      ax1.group.visible = data.visible = ribbon.visible = strip.visible = stems.visible = rest.visible = cen.visible = s1;
      ax2.group.visible = surf.visible = cur.visible = guide.visible = s2; best.visible = s2 && !!st.fit;
      cmpR.forEach(r => { r.visible = s3; }); cmpS.forEach(r => { r.visible = s3; }); cmpD.visible = s3;
      const mdl = x => prof(k, x, p.c, p.d, p.w);
      if (s1) {
        const key = `${k}|${p.c}|${p.d}|${p.w}|${st.y[0]}`;
        if (ribbon.key !== key) { ribbon.key = key;
          ribbon.setFn((u, v) => { const x = 655 + 2.6 * u; return ax1.M(x, v * mdl(x), 0).toArray(); }, (u, v) => M3D.mix3([0.35, 0.22, 0.05], [1, 0.75, 0.3], v));
          strip.setFn((u, v) => { const x = 655 + 2.6 * u; return ax1.M(x, 0.25 + 0.9 * v, -0.95).toArray(); }, (u) => { const f = mdl(655 + 2.6 * u); return [0.95 * f, 0.12 * f, 0.08 * f]; });
          data.set(st.x.map((x, i) => { const q = ax1.M(x, st.y[i], 0.02); return [q.x, q.y, q.z, 0.014]; }), st.x.map(() => [0.37, 0.9, 0.97]));
          const seg = []; st.x.forEach((x, i) => { const r = (st.y[i] - mdl(x)) * 4; seg.push(ax1.M(x, 0.12, 0.85), ax1.M(x, 0.12 + r, 0.85)); }); stems.set(seg);
        }
        rest.set([ax1.M(L0, 0, 0), ax1.M(L0, 1.2, 0)]); cen.set([ax1.M(p.c, 0, 0.05), ax1.M(p.c, 1.15, 0.05)]);
        K.label('rest', 'Hα tinch holatda 656,28', '#a9b8d6', ax1.M(L0, 1.27, 0), 'tk');
        K.label('cen', `λc → v_r = ${fmt(CK * (p.c - L0) / L0, 1)} km/s`, '#f5c45e', ax1.M(p.c, 1.2, 0.05));
        K.label('res', 'qoldiqlar ×4', '#ff9d7a', ax1.M(655.1, 0.3, 0.85), 'tk');
        K.label('str', 'spektrograf tasmasi', '#ff7b7b', ax1.M(657.3, 1.22, -0.95), 'tk');
        ax1.labels('a1');
      }
      if (s2 && C.grid) {
        const G = C.grid, sc = v => (v - G.mn) / (G.mx - G.mn + 1e-9) * 3;
        if (surf.key !== C.gk) { surf.key = C.gk;
          surf.setFn((u, v) => ax2.M(655.8 + u, sc(G.g[Math.round(v * G.nv)][Math.round(u * G.nu)]), 0.02 + 0.38 * v).toArray(),
            (u, v) => { const t = sc(G.g[Math.round(v * G.nv)][Math.round(u * G.nu)]) / 3; return M3D.mix3(M3D.mix3([0.1, 0.25, 0.75], [0.25, 0.85, 0.7], Math.min(1, t * 2)), [1, 0.55, 0.25], Math.max(0, t * 2 - 1)); }); }
        const yv = sc(Math.log10(Math.max(st.chi2, 1e-9) / st.nu)), y = Math.max(0, Math.min(3, yv));
        cur.position.copy(ax2.M(p.c, y, p.w)).add(K.v3(0, 0.05, 0)); guide.set([ax2.M(p.c, 0, p.w), ax2.M(p.c, y, p.w)]);
        K.label('cur', `χ²_ν = ${fmt(st.chi2 / st.nu, 2)}`, '#f5c45e', cur.position.clone().add(K.v3(0, 0.12, 0)));
        if (st.fit) { best.position.copy(ax2.M(st.fit.q[0], Math.max(0, sc(Math.log10(st.fit.chi2 / st.nu))), st.fit.q[2])).add(K.v3(0, 0.04, 0)); K.label('best', 'LM minimumi', '#4ef2b0', best.position.clone().add(K.v3(0, 0.1, 0))); }
        ax2.labels('a2');
      }
      if (s3 && C.both) {
        const zs = [-0.45, 0.45], key = C.bk;
        if (cmpD.key !== key) { cmpD.key = key; const bs = [], cs = [];
          C.both.forEach((R, kk) => { const [c, d, w] = R.q, z = zs[kk];
            cmpR[kk].setFn((u, v) => { const x = 655 + 2.6 * u; return ax1.M(x, v * prof(kk, x, c, d, w), z).toArray(); }, (u, v) => M3D.hex3(PC[kk]).map(q => q * (0.3 + 0.7 * v)));
            const seg = []; st.x.forEach((x, i) => { const r = (st.y[i] - prof(kk, x, c, d, w)) * 4; seg.push(ax1.M(x, 0.12, z + 0.3), ax1.M(x, 0.12 + r, z + 0.3)); const q = ax1.M(x, st.y[i], z + 0.02); bs.push([q.x, q.y, q.z, 0.012]); cs.push([0.95, 0.95, 0.95]); });
            cmpS[kk].set(seg); });
          cmpD.set(bs, cs); }
        const ch = C.both.map(R => R.chi2 / st.nu);
        C.both.forEach((R, kk) => K.label('g' + kk, `${PN[kk]}: χ²_ν = ${fmt(ch[kk], 2)}`, PC[kk], ax1.M(R.q[0], 1.22, zs[kk])));
      }
    },
    charts: {
      sp: { title: 'Spektr: o‘lchash va model', legend: [['o‘lchash', '#5ee7f7'], ['model', '#f5c45e']],
        draw(x, w, h, K) { const { U, st, p } = K, F = U.frame(x, w, h, { x0: 655, x1: 657.6, y0: 0.2, y1: 1.15, xl: 'λ (nm)', pad: { l: 40, b: 28, t: 6, r: 8 }, nty: 3 });
          F.clip(); st.x.forEach((xx, i) => U.dot(x, F.px(xx), F.py(st.y[i]), 1.6, '#5ee7f7'));
          const m = []; for (let i = 0; i <= 260; i++) { const l = 655 + 2.6 * i / 260; m.push([F.px(l), F.py(prof(+p.prof, l, p.c, p.d, p.w))]); } U.path(x, m, '#f5c45e', 2); F.unclip(); } },
      res: { title: 'Qoldiqlar (o‘lchash − model) / σ', big: true, legend: PN.map((n, k) => [n, PC[k]]),
        draw(x, w, h, K) { if (!C.both) return; const { U, st } = K, F = U.frame(x, w, h, { x0: 655, x1: 657.6, y0: -5, y1: 5, xl: 'λ (nm)', pad: { l: 34, b: 28, t: 6, r: 8 }, nty: 4 });
          F.clip(); U.path(x, [[F.px(655), F.py(0)], [F.px(657.6), F.py(0)]], '#64748b', 1, [4, 4]);
          C.both.forEach((R, k) => { const [c, d, ww] = R.q, pts = [];
            // shovqinni silliqlash uchun 7 nuqtali o'rtacha — tizimli qoldiqlar aniq ko'rinadi
            const r = st.x.map((xx, i) => (st.y[i] - prof(k, xx, c, d, ww)) / st.sig);
            r.forEach((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(r.length - 1, i + 3); j++) { s += r[j]; n++; } pts.push([F.px(st.x[i]), F.py(s / n * Math.sqrt(n))]); });
            U.path(x, pts, PC[k], 2); }); F.unclip(); } }
    },
    cards: {
      gl: { title: 'Moslash natijalari', html(K) { if (!C.both) return ''; const { A, st } = K, ch = C.both.map(R => R.chi2 / st.nu), b = ch[0] <= ch[1] ? 0 : 1;
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('profil')}</th><th>χ²_ν</th><th>v_r, km/s</th><th>FWHM, nm</th><th>W, pm</th></tr></thead><tbody>${C.both.map((R, k) => { const [c, d, w] = R.q; return `<tr class="${k === b ? 'best' : 'bad'}"><td>${PN[k]}</td><td>${fmt(ch[k], 2)}</td><td>${fmt(CK * (c - L0) / L0, 1)} ± ${fmt(CK * R.err[0] / L0, 1)}</td><td>${fmt(fwhm(k, w), 3)}</td><td>${fmt(ew(k, d, w) * 1000, 1)}</td></tr>`; }).join('')}</tbody></table></div>`
          + `<div class="res${b ? ' warn' : ''}">${A(`Yaxshiroq: ${PN[b]} profili (χ²_ν ≈ 1 — model shovqin darajasida mos). Haqiqiy tezlik: ${fmt(st.tv, 1)} km/s. Grafikdagi silliqlangan qoldiqlar tizimli «to‘lqin» hosil qilsa — profil shakli noto‘g‘ri tanlangan.`)}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('Spektral chiziq')}</div>${A(PN[+p.prof])} · λc = <b>${fmt(p.c, 3)} nm</b> · v_r = <b>${fmt(CK * (p.c - L0) / L0, 1)} km/s</b> · χ²_ν = <b>${fmt(st.chi2 / st.nu, 2)}</b> · S/N = <b>${p.snr}</b>`; }
  });
})();
