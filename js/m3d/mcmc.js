/* 3D model: MCMC (Metropolis–Hastings) — sefeidlar davr–yorqinlik bog'lanishi (13-ma'ruza).
   Sahnalar: 1 — posterior sirti ustida yurayotgan zanjir; 2 — zanjir izi (qadam × a × b) va trace grafiklari;
   3 — uch xil taklif qadami bilan zanjirlarni taqqoslash (qabul ulushi, avtokorrelyatsiya, ESS). */
(() => {
  const { fmt, rng, gauss } = window.AKU_SIM_UTIL, MC = window.AKU_SIMS.mcmc, TAU = Math.PI * 2;
  const A0 = -3.2, A1 = -1.6, B0 = -4.5, B1 = -3.6, SS = [[0.005, 'kichik', '#ff7b9c'], [0.06, 'optimal', '#4ef2b0'], [0.8, 'katta', '#b9a2ff']];
  let ax, surf, chainP, chainL, head, truth, ell, ax2, path3, ax3, surfs = [], cl3 = [];
  const C = { cmp: null, ck: '', lmx: 0 };
  const post = (st, a, b) => Math.exp(MC.logp(st, [a, b]) - C.lmx);
  function acf(x, kmax) { const n = x.length, m = x.reduce((s, v) => s + v, 0) / n, v0 = x.reduce((s, v) => s + (v - m) ** 2, 0) / n || 1, out = []; for (let k = 0; k <= kmax; k++) { let s = 0; for (let i = 0; i + k < n; i++) s += (x[i] - m) * (x[i + k] - m); out.push(s / n / v0); } return out; }
  function runChain(st, s, N, seed) { const r = rng(seed); let cur = [-2, -4.2], lp = MC.logp(st, cur), acc = 0; const ch = []; for (let i = 0; i < N; i++) { const q = [cur[0] + s * gauss(r), cur[1] + s * gauss(r)], lq = MC.logp(st, q); if (Math.log(r()) < lq - lp) { cur = q; lp = lq; acc++; } ch.push(cur.slice()); }
    const a = ch.slice(N / 10).map(q => q[0]), rho = acf(a, 200); let tau = 1; for (let k = 1; k < rho.length && rho[k] > 0.05; k++) tau += 2 * rho[k];
    const m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); return { ch, acc: acc / N, rho, tau, ess: a.length / tau, m, sd }; }
  M3D.run({
    key: 'mcmc', sub: 'M_V = a·(log P − 1) + b · Metropolis–Hastings · tekis prior', maxDist: 14,
    scenes: [
      { id: 'zanjir', label: 'Posterior', small: 'va zanjir', kicker: 'Markov zanjiri', h: 'Zanjir posterior bo‘ylab yuradi',
        p: 'Sirt — posterior p(a, b | D) (24 ta sefeid ma’lumoti bo‘yicha). Zanjir (0; 0) dan boshlanib, har qadamda tasodifiy taklif qiladi: ehtimollik oshsa — albatta, kamaysa — nisbat ehtimoli bilan qabul qiladi. Qizil — dastlabki 10 % («qizish», burn-in), havorang — posterior namunalari, yashil ellips — 2σ, sariq — haqiqiy qiymat.',
        cam: [2.1, 1.9, 2.5, 0, -0.1, 0], ctl: ['ls', 'lN', 'sig'], charts: ['fit'] },
      { id: 'iz', label: 'Zanjir izi', small: '(trace)', kicker: 'Yaqinlashishni tekshirish', h: 'Qadam × a × b',
        p: 'Zanjirning har bir qadami vaqt o‘qi bo‘ylab joylashgan: boshida zanjir haqiqiy sohaga «tushadi» (burn-in), keyin statsionar taqsimot atrofida tebranadi. Yaxshi zanjir — «tukli qurt» kabi, sekin siljiydigan to‘lqinlarsiz.',
        cam: [0.6, 1.3, 3.3, 0, 0, 0], ctl: ['ls', 'lN'], charts: ['trace'] },
      { id: 'taqqoslash', label: 'Qadam o‘lchami', small: 'taqqoslash', kicker: 'Uch zanjir', h: 'Qaysi taklif qadami samaraliroq?',
        p: 'Bir xil ma’lumotda uch zanjir (har biri 3000 qadam). Juda kichik qadam: deyarli hamma taklif qabul qilinadi, lekin zanjir sekin siljiydi. Juda katta qadam: takliflar rad etiladi, zanjir bir joyda «qotadi». Optimal qadamda qabul ulushi ~0,2–0,5 va samarali namunalar soni (ESS) eng katta.',
        cam: [0, 2.4, 2.6, 0, -0.2, 0], ctl: ['sig'], charts: ['acf'], cards: ['cmp'], facts: false }
    ],
    onCompute(K) {
      const { st } = K; if (!Number.isFinite(st.lp)) MC.restart(st); // init sig o'rnatilmasdan chaqiriladi // tekis priorda posterior maksimumi = eng kichik kvadratlar yechimi
      const n = st.x.length, X = st.x.map(v => v - 1), mxx = X.reduce((s, v) => s + v, 0) / n, my = st.y.reduce((s, v) => s + v, 0) / n;
      const a = X.reduce((s, v, i) => s + (v - mxx) * (st.y[i] - my), 0) / X.reduce((s, v) => s + (v - mxx) ** 2, 0); C.lmx = MC.logp(st, [a, my - a * mxx]);
      const k = st.y.join(','); if (k !== C.ck) { C.ck = k; C.cmp = SS.map(([s], i) => runChain(st, s, 3000, 77 + i)); C.dirty = true; }
    },
    build(K) {
      const T = K.THREE;
      ax = K.axes3({ x: [A0, A1, 'a (qiyalik)'], y: [0, 1.05, 'posterior'], z: [B0, B1, 'b'], box: [1.3, 0.7, 1.0] });
      surf = K.surface(40, 30, { wire: 0x0b1226, wireOpacity: 0.35, opacity: 0.85 }); K.scene.add(surf);
      chainP = K.points(2000, 0.035); chainL = K.line(400, 0xffffff, { opacity: 0.55 }); K.scene.add(chainP, chainL);
      head = new T.Mesh(new T.SphereGeometry(0.035, 20, 14), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 })); head.add(K.glow('#ffffff', 0.3, 0.6)); K.scene.add(head);
      truth = K.line(2, 0xf5c45e, { dash: [0.03, 0.025] }); ell = K.line(49, 0x4ef2b0); K.scene.add(truth, ell);
      ax2 = K.axes3({ x: [0, 1, 'qadam'], y: [A0, A1, 'a'], z: [B0, B1, 'b'], box: [1.5, 0.7, 0.7] });
      path3 = K.line(3000, 0x5ee7f7, { opacity: 0.9, colors: true }); K.scene.add(path3);
      ax3 = K.axes3({ x: [-0.5, 2.5, ''], y: [0, 1, ''], z: [0, 1, ''], fx: () => '', fy: () => '', fz: () => '', box: [1.6, 0.5, 0.6] }); ax3.group.visible = false;
      SS.forEach((s, i) => { const g = K.surface(30, 24, { opacity: 0.8 }); K.scene.add(g); surfs.push(g); const l = K.line(3000, s[2], { opacity: 0.85 }); K.scene.add(l); cl3.push(l); });
      K.scene.add(K.floor(-0.72, 5));
    },
    update(K) {
      const { st, S } = K, s1 = S === 'zanjir', s2 = S === 'iz', s3 = S === 'taqqoslash', n = st.ch.length;
      ax.group.visible = surf.visible = chainP.visible = chainL.visible = head.visible = truth.visible = s1; ell.visible = s1;
      ax2.group.visible = path3.visible = s2; surfs.forEach(g => { g.visible = s3; }); cl3.forEach(l => { l.visible = s3; });
      const inb = q => q[0] >= A0 && q[0] <= A1 && q[1] >= B0 && q[1] <= B1;
      if (s1) {
        if (surf.key !== C.ck + C.lmx) { surf.key = C.ck + C.lmx; surf.setFn((u, v) => ax.M(A0 + (A1 - A0) * u, post(st, A0 + (A1 - A0) * u, B0 + (B1 - B0) * v), B0 + (B1 - B0) * v).toArray(), (u, v) => { const t = post(st, A0 + (A1 - A0) * u, B0 + (B1 - B0) * v); return M3D.mix3([0.12, 0.18, 0.45], [0.55, 0.75, 1], t); }); }
        const stp = Math.max(1, Math.ceil(n / 2000)), P = [], Cs = []; for (let i = 0; i < n; i += stp) { const q = st.ch[i]; if (!inb(q)) continue; P.push(ax.M(q[0], post(st, q[0], q[1]) + 0.015, q[1]).toArray()); Cs.push(i < n * 0.1 ? [1, 0.45, 0.55] : [0.37, 0.9, 0.97]); } chainP.set(P, Cs);
        const tail = st.ch.slice(Math.max(0, n - 400)).filter(inb).map(q => ax.M(q[0], post(st, q[0], q[1]) + 0.015, q[1])); chainL.set(tail.length ? tail : [K.v3(0, -5, 0)]);
        const last = n ? st.ch[n - 1] : [0, 0]; head.visible = inb(last); if (head.visible) head.position.copy(ax.M(last[0], post(st, last[0], last[1]) + 0.03, last[1]));
        if (!head.visible && n) K.label('out', 'zanjir hali posterior sohasiga yetmadi…', '#ff7b9c', ax.M((A0 + A1) / 2, 1.1, B1));
        truth.set([ax.M(-2.43, 0, -4.05), ax.M(-2.43, 1.05, -4.05)]); K.label('tr', 'haqiqiy (a, b)', '#f5c45e', ax.M(-2.43, 1.1, -4.05));
        const S0 = MC.stats(st); ell.visible = !!S0; if (S0) { const e = []; for (let k = 0; k <= 48; k++) { const t = TAU * k / 48; e.push(ax.M(S0.m[0] + 2 * S0.sd[0] * Math.cos(t), 0.005, S0.m[1] + 2 * S0.sd[1] * Math.sin(t))); } ell.set(e); }
        ax.labels('a1');
      }
      if (s2) {
        const N = st.N; ax2.build({ x: [0, N, 'qadam'] });
        const stp = Math.max(1, Math.ceil(n / 3000)), P = [], Cs = []; for (let i = 0; i < n; i += stp) { const q = st.ch[i]; P.push(ax2.M(i, Math.max(A0, Math.min(A1, q[0])), Math.max(B0, Math.min(B1, q[1])))); Cs.push(i < n * 0.1 ? [1, 0.45, 0.55] : [0.37, 0.9, 0.97]); }
        path3.set(P.length ? P : [K.v3(0, -5, 0)]); path3.colors(Cs);
        K.label('bi', 'burn-in', '#ff7b9c', ax2.M(N * 0.05, A1, B1)); ax2.labels('a2');
      }
      if (s3 && C.cmp) {
        if (C.dirty) { C.dirty = false;
          SS.forEach((s, i) => { const ox = (i - 1) * 1.15, W = 0.5, M = (a, b, y) => K.v3(ox + (a - A0) / (A1 - A0) * 2 * W - W, y, ((b - B0) / (B1 - B0) * 2 - 1) * 0.5);
            surfs[i].setFn((u, v) => M(A0 + (A1 - A0) * u, B0 + (B1 - B0) * v, -0.7 + 0.35 * post(st, A0 + (A1 - A0) * u, B0 + (B1 - B0) * v)).toArray(), (u, v) => M3D.mix3([0.1, 0.14, 0.32], [0.45, 0.6, 0.9], post(st, A0 + (A1 - A0) * u, B0 + (B1 - B0) * v)));
            cl3[i].set(C.cmp[i].ch.filter(inb).map(q => M(q[0], q[1], -0.7 + 0.35 * post(st, q[0], q[1]) + 0.02))); surfs[i].ox = ox; }); }
        SS.forEach((s, i) => K.label('s' + i, `s = ${s[0]} (${s[1]}) · qabul ${fmt(C.cmp[i].acc, 2)}`, s[2], K.v3(surfs[i].ox, -0.2, -0.55)));
      }
    },
    charts: {
      fit: { title: 'Ma’lumotlar va posteriordan olingan chiziqlar', legend: [['sefeidlar', '#5ee7f7'], ['haqiqiy', '#f5c45e'], ['zanjir namunalari', '#b9a2ff']],
        draw(x, w, h, K) { const { U, st } = K, F = U.frame(x, w, h, { x0: 0.3, x1: 1.9, y0: -0.8, y1: -7.6, xl: 'log P', yl: 'M_V', pad: { l: 36, b: 28, t: 6, r: 8 }, ntx: 3, nty: 4 });
          F.clip(); if (st.ch.length > 50) { const r = rng(3); for (let k = 0; k < 24; k++) { const q = st.ch[Math.floor(st.ch.length * (0.1 + 0.9 * r()))]; U.path(x, [[F.px(0.3), F.py(q[0] * -0.7 + q[1])], [F.px(1.9), F.py(q[0] * 0.9 + q[1])]], '#b9a2ff44', 1); } }
          U.path(x, [[F.px(0.3), F.py(-2.43 * -0.7 - 4.05)], [F.px(1.9), F.py(-2.43 * 0.9 - 4.05)]], '#f5c45e', 1.4, [6, 4]); st.x.forEach((xx, i) => U.dot(x, F.px(xx), F.py(st.y[i]), 2.6, '#5ee7f7')); F.unclip(); } },
      trace: { title: 'Trace: a (yuqori) va b (pastki)', big: true, legend: [['a', '#5ee7f7'], ['b', '#f5c45e']],
        draw(x, w, h, K) { const { U, st } = K, n = st.ch.length; if (!n) return; const half = h / 2;
          [[0, A0, A1, '#5ee7f7', -2.43], [1, B0, B1, '#f5c45e', -4.05]].forEach(([j, lo, hi, c, tv], k) => { const F = U.frame(x, w, h, { x0: 0, x1: st.N, y0: lo, y1: hi, pad: { l: 40, b: (1 - k) * half + 22, t: 6 + k * half, r: 8 }, nty: 2, ntx: k ? 4 : 0 });
            F.clip(); const stp = Math.max(1, Math.ceil(n / 800)), q = []; for (let i = 0; i < n; i += stp) q.push([F.px(i), F.py(st.ch[i][j])]); U.path(x, q, c, 1.2); U.path(x, [[F.px(0), F.py(tv)], [F.px(st.N), F.py(tv)]], '#ffffff88', 1, [4, 4]); F.unclip(); }); } },
      acf: { title: 'Avtokorrelyatsiya ρ(k), parametr a', big: true, legend: SS.map(s => [`s = ${s[0]}`, s[2]]),
        draw(x, w, h, K) { if (!C.cmp) return; const U = K.U, F = U.frame(x, w, h, { x0: 0, x1: 200, y0: -0.2, y1: 1, xl: 'lag k', pad: { l: 36, b: 28, t: 6, r: 8 }, nty: 3 });
          F.clip(); U.path(x, [[F.px(0), F.py(0)], [F.px(200), F.py(0)]], '#64748b', 1, [4, 4]); C.cmp.forEach((c, i) => U.path(x, c.rho.map((v, k) => [F.px(k), F.py(v)]), SS[i][2], 2)); F.unclip(); } }
    },
    cards: {
      cmp: { title: 'Zanjirlar samaradorligi', html(K) { if (!C.cmp) return ''; const { A } = K, b = C.cmp.reduce((bi, c, i) => (c.ess > C.cmp[bi].ess ? i : bi), 0);
        return `<div class="sim-table notranslate" translate="no"><table><thead><tr><th>s</th><th>${A('qabul')}</th><th>τ</th><th>ESS</th><th>a</th></tr></thead><tbody>${C.cmp.map((c, i) => `<tr class="${i === b ? 'best' : c.ess < 30 ? 'bad' : ''}"><td>${SS[i][0]}</td><td>${fmt(c.acc, 2)}</td><td>${fmt(c.tau, 1)}</td><td>${fmt(c.ess, 0)}</td><td>${fmt(c.m, 2)} ± ${fmt(c.sd, 2)}</td></tr>`).join('')}</tbody></table></div>`
          + `<div class="res">${A('τ — integral avtokorrelyatsiya vaqti: har τ qadamda bitta mustaqil namuna olinadi. ESS = N/τ. Haqiqiy a = −2,43.')}</div>`; } }
    },
    hud(K) { const { st, p, A } = K, S0 = MC.stats(st); return `<div class="k">${A('Metropolis–Hastings')}</div>s = <b>${fmt(10 ** p.ls, 3)}</b> · ${A('qadamlar')} <b>${st.ch.length}</b>/${st.N} · ${A('qabul')} <b>${fmt(st.acc / Math.max(st.ch.length, 1), 2)}</b>${S0 ? ` · a = <b>${fmt(S0.m[0], 2)} ± ${fmt(S0.sd[0], 2)}</b> · b = <b>${fmt(S0.m[1], 2)} ± ${fmt(S0.sd[1], 2)}</b>` : ''}`; }
  });
})();
