/* 3D model: Ekzoplaneta tranziti va yorug'lik egri chizig'i (10-ma'ruza).
   Dunyo birligi = R* (yulduz radiusi); kuzatuvchi +z yo'nalishida. Sayyora orbitasi haqiqiy masshtabda: a/R*, b = (a/R*)·cos i.
   Sahnalar: 1 — tizim (orbita, sayyora, kuzatuvchi yo'nalishi), 2 — kuzatuvchi ko'rinishi (yulduz diski oldidan o'tish),
   3 — natija: egri chiziqdan parametrlarni teskari tiklash (Seager va Mallén-Ornelas, 2003) va chekka qorayishi ta'siri. */
(() => {
  const { fmt } = window.AKU_SIM_UTIL, SIMS = window.AKU_SIMS, TAU = Math.PI * 2;
  const FX = (z, k, u) => SIMS.transit.flux(z, k, u);
  const H = (st, p) => p.P * 24;                    // davr, soat
  // egri chiziqdan teskari baholash: δ → k, T14 va T23 → b, a/R*, ρ*
  function invert(st, p) {
    const d = st.depth, k = Math.sqrt(d), P = p.P * 24, t14 = st.T14, t23 = st.T23;
    if (!(t14 > 0) || !Number.isFinite(t23)) return { k };
    const s14 = Math.sin(Math.PI * t14 / P) ** 2, s23 = Math.sin(Math.PI * t23 / P) ** 2;
    const b2 = ((1 - k) ** 2 - (s23 / s14) * (1 + k) ** 2) / (1 - s23 / s14);
    const b = Math.sqrt(Math.max(b2, 0));
    const ar = Math.sqrt(((1 + k) ** 2 - b * b * (1 - s14)) / s14);
    return { k, b, ar, rho: 3 * Math.PI * ar ** 3 / (6.674e-11 * (p.P * 86400) ** 2) / 1000 };
  }
  let star, planet, pGlow, ring, los, shadowDisk;
  M3D.run({
    key: 'transit', sub: 'yulduz diski · sayyora soyasi · yorug‘lik egri chizig‘i · δ ≈ k²', bg: 0x02040b, maxDist: 160, near: 0.005,
    scenes: [
      { id: 'tizim', label: 'Tizim', small: '(orbita)', kicker: 'Yulduz va sayyora orbitasi', h: 'Tranzit geometriyasi',
        p: 'Sayyora yulduz va kuzatuvchi orasidan o‘tganda yulduz diskining k² = (Rp/R*)² qismini to‘sadi. Ta’sir parametri b = (a/R*)·cos i sayyora diskni qaysi balandlikda kesib o‘tishini belgilaydi; b > 1 + k bo‘lsa tranzit bo‘lmaydi.',
        cam: K => { const a = K.p.ar; return [a * 0.55 + 2.5, a * 0.32 + 1.6, a * 0.75 + 4, 0, 0, a * 0.3]; }, ctl: ['k', 'ar', 'b', 'P'], charts: ['lc'] },
      { id: 'kuzatuvchi', label: 'Kuzatuvchi', small: 'ko‘rinishi', kicker: 'Teleskopdan qarash', h: 'Disk oldidan o‘tish',
        p: 'Teleskopdan qaraganda sayyora yulduz diski bo‘ylab qora dog‘ bo‘lib siljiydi. Disk chekkasi markazdan xira (chekka qorayishi), shuning uchun egri chiziq tubi yassi emas, yumaloq bo‘ladi.',
        cam: K => { const D = K.p.ar * 3 + 12; return [0, 0, D, 0, 0, 0, 2 * Math.atan(1.9 / D) * 180 / Math.PI]; }, ctl: ['k', 'b', 'u', 'ppm'], charts: ['lc'] },
      { id: 'natija', label: 'Natija', small: 'va taqqoslash', kicker: 'Teskari masala', h: 'Egri chiziqdan parametrlarni tiklash',
        p: 'Kuzatuvchi faqat egri chiziqni ko‘radi: chuqurlik δ, to‘liq davomiylik T₁₄ va tubining davomiyligi T₂₃. Ulardan k, b, a/R* va yulduz zichligi ρ* tiklanadi. Chekka qorayishi hisobga olinmasa k = √δ bahosi siljiydi.',
        cam: K => { const a = K.p.ar; return [a * 0.5 + 2, a * 0.25 + 1.5, a * 0.9 + 6, 0, 0, a * 0.3]; }, ctl: ['u', 'k', 'b'], charts: ['cmp'], cards: ['inv'] }
    ],
    onCompute(K) { const st = K.st; if (!(st.ph >= -st.win && st.ph <= st.win)) st.ph = -st.win; },
    build(K) {
      const T = K.THREE;
      star = K.star(1, 0xffd89a, { u: K.p.u, glowSize: 6 }); K.scene.add(star);
      const pl = new T.PointLight(0xffe2b0, 1.6, 0, 2); star.add(pl); K.sunLight.intensity = 0.15; K.hemi.intensity = 0.25;
      planet = K.planet(1, ['#24324f', '#3b5784', '#1c2742', '#5a7bb0'], { seed: 9, bands: 14 }); K.scene.add(planet);
      pGlow = K.glow(0x7fb6ff, 1, 0.35); K.scene.add(pGlow);
      ring = K.line(241, 0x6f9bd8, { opacity: 0.7 }); K.scene.add(ring);
      los = K.line(2, 0x4ef2b0, { dash: [0.4, 0.3], opacity: 0.85 }); K.scene.add(los);
      // kuzatuvchi ko'rinishida sayyora "soyasi" — diskdagi qora doira (yulduz sirtiga proeksiya)
      shadowDisk = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0, depthTest: false }));
      shadowDisk.renderOrder = 5; K.scene.add(shadowDisk);
    },
    update(K, dt) {
      const { st, p } = K, k = p.k, ar = p.ar, b = Math.min(p.b, ar * 0.999), cosi = b / ar, sini = Math.sqrt(1 - cosi * cosi);
      star.setU(p.u);
      const pos = ph => { const a = TAU * ph; return [ar * Math.sin(a), ar * cosi * Math.cos(a), ar * sini * Math.cos(a)]; };
      const pts = []; for (let i = 0; i <= 240; i++) pts.push(pos(i / 240)); ring.set(pts);
      const q = pos(st.ph); planet.position.set(q[0], q[1], q[2]); planet.scale.setScalar(k); planet.rotation.y += dt * 0.4;
      pGlow.position.copy(planet.position); pGlow.scale.setScalar(Math.max(k * 5, ar * 0.035));
      pGlow.visible = K.S !== 'kuzatuvchi';
      star.userData.glow.material.opacity = K.S === 'kuzatuvchi' ? 0.22 : 0.85;
      los.set([[0, 0, 0], [0, 0, ar + 6]]); los.visible = K.S !== 'kuzatuvchi';
      shadowDisk.visible = false;
      const tr = st.z(st.ph) < 1 + k;
      K.label('star', 'yulduz R*', '#ffd89a', K.v3(0, 1.25, 0));
      if (K.S !== 'kuzatuvchi') {
        K.label('pl', `sayyora (Rp = ${fmt(k, 3)} R*)`, '#9cc8ff', K.v3(q[0], q[1] + Math.max(k * 1.6, ar * 0.04), q[2]));
        K.label('obs', 'kuzatuvchiga →', '#4ef2b0', K.v3(0, 0.15, ar + 6));
        K.label('a', `a = ${fmt(ar, 1)} R*`, '#a9c7ff', K.v3(ar * 0.72, 0, -ar * 0.72));
      } else if (tr) K.label('pl', 'sayyora soyasi', '#9cc8ff', K.v3(q[0], q[1] + k + 0.12, 1.1));
    },
    charts: {
      lc: { title: 'Yorug‘lik egri chizig‘i F(t)', big: true, legend: [['model', '#f5c45e'], ['kuzatuv (shovqin bilan)', '#5ee7f7'], ['joriy holat', '#ff7b7b']],
        draw(x, w, h, K) {
          const { st, p } = K, U = K.U, Ph = H(st, p), lo = Math.min(1 - st.depth * 1.25, 1 - 3e-4 - 4 * p.ppm * 1e-6), hi = 1 + Math.max(4 * p.ppm * 1e-6, st.depth * 0.25, 3e-4);
          const F = U.frame(x, w, h, { x0: -st.win * Ph, x1: st.win * Ph, y0: lo, y1: hi, xl: 't − t₀ (soat)', yl: 'F / F₀', pad: { l: 62, b: 30, t: 8, r: 8 }, fy: v => U.fmt(v, 3) });
          F.clip();
          st.lc.forEach(([ph, f], i) => { if (i % 2) return; U.dot(x, F.px(ph * Ph), F.py(f + st.nz[i] * p.ppm * 1e-6), 1.5, 'rgba(94,231,247,.75)'); });
          U.path(x, st.lc.map(([ph, f]) => [F.px(ph * Ph), F.py(f)]), '#f5c45e', 2);
          const f0 = FX(st.z(st.ph), p.k, p.u); U.dot(x, F.px(st.ph * Ph), F.py(f0), 4.5, '#ff7b7b', '#fff');
          F.unclip();
        } },
      cmp: { title: 'Chekka qorayishi ta’siri: u va u = 0', big: true, legend: [['joriy u', '#f5c45e'], ['u = 0 (bir tekis disk)', '#b9a2ff'], ['1 − k²', '#4ef2b0']],
        draw(x, w, h, K) {
          const { st, p } = K, U = K.U, Ph = H(st, p);
          const c0 = st.lc.map(([ph]) => [ph, FX(st.z(ph), p.k, 0)]), lo = Math.min(...c0.map(q => q[1]), ...st.lc.map(q => q[1]));
          const F = U.frame(x, w, h, { x0: -st.win * Ph, x1: st.win * Ph, y0: lo - (1 - lo) * 0.15 - 1e-4, y1: 1 + (1 - lo) * 0.12 + 1e-4, xl: 't − t₀ (soat)', yl: 'F / F₀', pad: { l: 62, b: 30, t: 8, r: 8 }, fy: v => U.fmt(v, 3) });
          F.clip();
          U.path(x, [[F.px(-st.win * Ph), F.py(1 - p.k * p.k)], [F.px(st.win * Ph), F.py(1 - p.k * p.k)]], '#4ef2b0', 1.2, [4, 4]);
          U.path(x, c0.map(([ph, f]) => [F.px(ph * Ph), F.py(f)]), '#b9a2ff', 2, [6, 4]);
          U.path(x, st.lc.map(([ph, f]) => [F.px(ph * Ph), F.py(f)]), '#f5c45e', 2.2);
          F.unclip();
        } }
    },
    cards: {
      inv: { title: 'Teskari baho va haqiqiy qiymat',
        html(K) {
          const { st, p, A } = K, R = invert(st, p), row = (n, est, tru, d) => `<tr><td>${A(n)}</td><td>${est}</td><td>${tru}</td></tr>`;
          const okb = R.b !== undefined;
          const rel = Math.abs(R.k - p.k) / p.k;
          return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>${A('Kattalik')}</th><th>${A('egri chiziqdan')}</th><th>${A('model')}</th></tr></thead><tbody>`
            + row('k = √δ', fmt(R.k, 4), fmt(p.k, 4)) + row('ta’sir parametri b', okb ? fmt(R.b, 3) : '—', fmt(p.b, 3)) + row('a / R*', okb ? fmt(R.ar, 2) : '—', fmt(p.ar, 2))
            + row('ρ*, g/sm³', okb ? fmt(R.rho, 2) : '—', fmt(st.rho, 2)) + `</tbody></table></div>`
            + `<div class="res${rel > 0.05 ? ' warn' : ''}">${A(`k bahosining nisbiy xatosi: <b>${fmt(rel * 100, 1)} %</b>. `)}${A(p.u > 0.05 ? 'Chekka qorayishi diskning markazini yorqinroq qiladi: markazdan o‘tgan sayyora k² dan chuqurroq, chekkadan o‘tgan sayyora sayozroq tranzit beradi.' : 'u = 0 da chuqurlik aynan k² ga teng (sayyora to‘liq disk ichida bo‘lsa).')}</div>`;
        } }
    },
    hud(K) {
      const { st, p, A } = K, f = FX(st.z(st.ph), p.k, p.u), tr = st.z(st.ph) < 1 + p.k;
      return `<div class="k">${A('Tranzit · virtual fotometriya (model)')}</div>${A('vaqt')} t − t₀ = <b>${fmt(st.ph * H(st, p), 2)} ${A('soat')}</b> · F/F₀ = <b>${fmt(f, 5)}</b> · ${tr ? A('<b>sayyora disk oldida</b>') : A('disk tashqarisida')}<br>δ = <b>${fmt(st.depth * 1e6, 0)} ppm</b> · T₁₄ = <b>${st.T14 ? fmt(st.T14, 2) : '—'} ${A('soat')}</b> · b = <b>${fmt(p.b, 2)}</b>`;
    }
  });
})();
