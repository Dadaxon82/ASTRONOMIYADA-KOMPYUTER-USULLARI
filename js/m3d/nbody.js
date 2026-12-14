/* 3D model: N-jism masalasi — to'g'ridan-to'g'ri yig'indi + KDK Leapfrog (7-ma'ruza).
   Sahnalar: 1 — inersial sanoq tizimi; 2 — 2-jism bilan aylanuvchi tizim (Troyanlar L4/L5 da qotib turadi);
   3 — energiya nazorati: |ΔE/E₀| tarixi, O(N²) juftliklar va bir qadam uchun hisob vaqti. */
(() => {
  const { fmt, sci } = window.AKU_SIM_UTIL, SIMS = window.AKU_SIMS;
  let star, balls, glows, trails = [], hist = [], tStep = 0, lastSc = -1;
  const MAXB = 48;
  const rgb = c => M3D.hex3(c);
  M3D.run({
    key: 'nbody', sub: 'O(N²) tortishish · KDK Leapfrog · energiya saqlanishi', maxDist: 30,
    scenes: [
      { id: 'inersial', label: 'Inersial', small: 'tizim', kicker: 'Simulyatsiya', h: 'Jismlarning o‘zaro tortishishi',
        p: 'Har qadamda N(N−1)/2 juftlik uchun Nyuton kuchi hisoblanadi va KDK Leapfrog sxemasi (yarim tezlik — siljish — yarim tezlik) bilan holatlar yangilanadi. Izlar jismlarning oxirgi yo‘lini ko‘rsatadi.',
        set: { rot: 0 }, cam: [0.3, 2.6, 2.9, 0, 0, 0], ctl: ['sc', 'hm', 'sp'], charts: ['dE'] },
      { id: 'aylanuvchi', label: 'Aylanuvchi', small: 'tizim', kicker: '2-jism bilan birga aylanish', h: 'Aylanuvchi sanoq tizimi',
        p: 'Kamera ikkinchi jism (Yer yoki Yupiter) bilan birga aylanadi. Bunday tizimda Troyan asteroidlari L4 va L5 nuqtalari atrofida «qotib» qoladi, Oy esa Yer atrofida sirtmoq chizadi.',
        set: { rot: 1 }, cam: [0, 3.4, 1.2, 0, 0, 0], ctl: ['sc', 'hm', 'sp'], charts: ['dE'] },
      { id: 'energiya', label: 'Energiya', small: 'va qadam', kicker: 'Aniqlik nazorati', h: 'Energiya saqlanishi va hisob narxi',
        p: 'Yopiq tizimda to‘liq energiya saqlanishi kerak; |ΔE/E₀| — sonli usul sifatining asosiy ko‘rsatkichi. Qadamni oshirsangiz hisob tezlashadi, ammo xato o‘sadi; jismlar soni ikki marta oshsa, kuch hisobi to‘rt marta qimmatlashadi.',
        cam: [1.4, 1.9, 2.6, 0, 0, 0], ctl: ['sc', 'hm', 'sp'], charts: ['dE'], cards: ['cost'] }
    ],
    onCompute(K, ch) { if (ch !== 'sp' && ch !== 'rot' && ch !== 'scene') { hist = []; } },
    build(K) {
      const T = K.THREE;
      star = K.star(0.07, 0xffc65a, { u: 0.5, glowSize: 8 }); K.scene.add(star); const pl = new T.PointLight(0xffe2b0, 1.8, 0, 2); star.add(pl);
      balls = K.balls(MAXB, { seg: 20, emissive: 0x222222 }); K.scene.add(balls);
      glows = K.points(MAXB, 0.16); K.scene.add(glows);
      for (let i = 0; i < MAXB; i++) { const l = K.line(700, 0x9cc8ff, { fade: true }); K.scene.add(l); trails.push(l); }
      K.scene.add(K.floor(-0.6, 5)); K.hemi.intensity = 0.55;
    },
    update(K) {
      const { st, p } = K, B = st.B, sc = 1.25 / st.view, n = B.length, sun = +p.sc <= 1;
      if (lastSc !== +p.sc) { lastSc = +p.sc; hist = []; }
      const t0 = performance.now(); // qadam vaqti (sims.js step tsiklda bajariladi) — taxminiy: shu kadrdagi yangilanishgacha
      const th = p.rot && n > 1 ? Math.atan2(B[1].y - B[0].y, B[1].x - B[0].x) : 0, c = Math.cos(-th), s = Math.sin(-th);
      const W = (x, y, z) => K.v3(x * sc, z * sc, -y * sc);
      const pos = B.map((b, i) => { let x = b.x, y = b.y, z = b.z; if (+p.sc === 0 && i === 2) { x = B[1].x + (b.x - B[1].x) * st.mag; y = B[1].y + (b.y - B[1].y) * st.mag; z = B[1].z + (b.z - B[1].z) * st.mag; } if (th) [x, y] = [x * c - y * s, x * s + y * c]; return W(x, y, z); });
      star.visible = sun; if (sun) star.position.copy(pos[0]);
      const bs = [], cs = [], gp = [], gc = [];
      B.forEach((b, i) => { if (sun && i === 0) return; const r = 0.012 + (b.r || 3) * 0.006; bs.push([pos[i].x, pos[i].y, pos[i].z, r]); cs.push(rgb(b.c)); gp.push([pos[i].x, pos[i].y, pos[i].z]); gc.push(rgb(b.c).map(v => v * 0.6)); });
      balls.set(bs, cs); glows.set(gp, gc);
      trails.forEach((L, i) => { L.visible = i < n; if (i < n) { const T = st.trails[i] || []; const base = rgb(B[i].c); L.set(T.map(q => W(q[0], q[1], q[2]))); const ca = L.geometry.attributes.color.array, m = Math.min(T.length, 700); for (let j = 0; j < m; j++) { const f = Math.pow((j + 1) / m, 1.4) * 0.9; ca[3 * j] = base[0] * f; ca[3 * j + 1] = base[1] * f; ca[3 * j + 2] = base[2] * f; } } });
      B.forEach((b, i) => { if (b.n) K.label('b' + i, b.n + (+p.sc === 0 && i === 2 ? ' (×40)' : ''), b.c, pos[i].clone().add(K.v3(0, 0.08, 0))); });
      if (+p.sc === 1 && p.rot) { K.label('L4', 'L4', '#f5c45e', W(5.2 * Math.cos(Math.PI / 3), 5.2 * Math.sin(Math.PI / 3), 0).add(K.v3(0, 0.12, 0))); K.label('L5', 'L5', '#f5c45e', W(5.2 * Math.cos(-Math.PI / 3), 5.2 * Math.sin(-Math.PI / 3), 0).add(K.v3(0, 0.12, 0))); }
      if (!hist.length || st.t - hist[hist.length - 1][0] > (st.h0 * p.hm * p.sp) * 2) { hist.push([st.t, st.dE || 1e-16]); if (hist.length > 500) hist.shift(); }
      tStep = 0.9 * tStep + 0.1 * (performance.now() - t0);
    },
    charts: {
      dE: { title: 'Energiya xatosi |ΔE/E₀| (log)', legend: [['Leapfrog, joriy h', '#f5c45e']],
        draw(x, w, h, K) { const U = K.U, E = hist; if (E.length < 2) return; const F = U.frame(x, w, h, { x0: E[0][0], x1: E[E.length - 1][0] || 1, y0: 1e-12, y1: 1, logy: true, xl: `t (${K.st.unit})`, pad: { l: 46, b: 30, t: 8, r: 8 }, fx: v => U.fmt(v, 2) });
          F.clip(); U.path(x, E.map(([t, e]) => [F.px(t), F.py(clamp(e, 1e-12, 1))]), '#f5c45e', 2); F.unclip(); } }
    },
    cards: {
      cost: { title: 'Hisob narxi', html(K) { const { st, p, A } = K, n = st.B.length, pairs = n * (n - 1) / 2;
        return `<div class="sim-table notranslate" translate="no"><table><tbody><tr><td>${A('Jismlar soni N')}</td><td>${n}</td></tr><tr><td>${A('Juftliklar N(N−1)/2')}</td><td>${pairs}</td></tr><tr><td>${A('Kadrdagi qadamlar')}</td><td>${p.sp}</td></tr><tr><td>${A('Kadrdagi kuch hisoblari')}</td><td>${(pairs * p.sp).toLocaleString('ru-RU')}</td></tr><tr><td>${A('Qadam h')}</td><td>${sci(st.h0 * p.hm)} ${A(st.unit)}</td></tr><tr><td>|ΔE/E₀|</td><td>${sci(st.dE || 0)}</td></tr></tbody></table></div>`
          + `<div class="res${(st.dE || 0) > 1e-3 ? ' warn' : ''}">${A((st.dE || 0) > 1e-3 ? 'Xato katta: qadamni kamaytiring yoki yumshatishni oshiring (yaqin uchrashuvlar).' : 'Leapfrog simplektik: energiya xatosi tebranadi, lekin vaqt o‘tishi bilan o‘smaydi.')} ${A('N = 10⁶ uchun to‘g‘ridan-to‘g‘ri yig‘indi ~5·10¹¹ juftlik — shuning uchun daraxt (Barnes–Hut) va FMM usullari kerak.')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K; return `<div class="k">${A('N-jism · Leapfrog (KDK)')}</div>N = <b>${st.B.length}</b> · t = <b>${fmt(st.t, 3)} ${A(st.unit)}</b> · |ΔE/E₀| = <b>${sci(st.dE || 0)}</b><br>${A(p.rot ? 'aylanuvchi sanoq tizimi' : 'inersial sanoq tizimi')}`; }
  });
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
})();
