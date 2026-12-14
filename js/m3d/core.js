/* Astronomiyada kompyuter usullari — 3D laboratoriya yadrosi (Three.js r128).
   Har bir model-*.html sahifasi: sims.js/sims2.js (hisob: controls, compute, step, readout) + shu yadro + js/m3d/<kalit>.js (3D sahna).
   Yadro beradi: WebGL sahna (soyalar, yulduzli fon, OrbitControls), sahnalar (1, 2, 3 …), o'ngdagi shisha panel (boshqaruv,
   jonli grafiklar, natija kartalari, o'lchov jadvali), pastki HUD, 3D yorliqlar, to'liq ekran, klaviatura va ota sahifadagi
   «Ovozli namoyish» buyruqlari (postMessage, faqat shu sayt manbasidan). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const AL = window.AKU_ALIF || { A: s => s };
  const A = s => AL.A(String(s));
  const U = window.AKU_SIM_UTIL, SIMS = window.AKU_SIMS || {};
  const INFRAME = window.parent !== window;
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ORIGIN = location.origin === 'null' ? '*' : location.origin;

  function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.35)') {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(0.22, mid); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }

  function run(def) {
    const M = SIMS[def.key];
    if (!M) { fail('Model topilmadi: ' + def.key); return; }
    if (!window.THREE || !window.WebGLRenderingContext) { fail('Brauzeringiz WebGL’ni qo‘llab-quvvatlamaydi.'); return; }
    const p = {}, st = {}, DEF = {};
    M.controls.forEach(c => { p[c.k] = c.val; DEF[c.k] = c.val; });
    const shim = { box: document.createElement('div'), p, st };
    const K = { def, M, p, st, A, U, esc, clamp, RM, S: def.scenes[0].id, t: 0, frame: 0 };
    window.M3D_K = K;

    /* ---------- three.js ---------- */
    const stage = $('#stage');
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }); } catch (e) { fail('WebGL ishga tushmadi. Brauzeringiz yoki videokarta drayverini yangilang.'); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement); renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene(); scene.background = new THREE.Color(def.bg ?? 0x040815);
    const camera = new THREE.PerspectiveCamera(def.fov || 45, innerWidth / innerHeight, def.near || 0.01, def.far || 5000);
    const c0 = def.scenes[0].cam || [3, 2, 4, 0, 0, 0]; camera.position.set(c0[0], c0[1], c0[2]);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(c0[3], c0[4], c0[5]);
    controls.minDistance = def.minDist || 0.3; controls.maxDistance = def.maxDist || 40;
    controls.addEventListener('start', () => { camAnim = null; });
    const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x0b1020, 0.75); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 0.95); sun.position.set(-3, 6, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 25 }); sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);
    // yulduzli fon
    const sg = new THREE.BufferGeometry(), sp = [], scl = [];
    for (let i = 0; i < 2200; i++) { const u = Math.random() * 2 * Math.PI, v = Math.random() * 2 - 1, r = 1500, w = Math.sqrt(1 - v * v); sp.push(r * Math.cos(u) * w, r * v, r * Math.sin(u) * w); const b = 0.45 + 0.55 * Math.random(), tint = Math.random(); scl.push(b * (0.8 + 0.2 * tint), b * 0.88, b * (1.05 - 0.2 * tint)); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(scl, 3));
    const STARS = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false }));
    scene.add(STARS);
    Object.assign(K, { THREE, scene, camera, renderer, controls, sunLight: sun, hemi, stars: STARS });

    /* ---------- yordamchi 3D obyektlar ---------- */
    const GLOW = glowTexture();
    K.glowTex = GLOW;
    K.col = c => new THREE.Color(c);
    K.v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    K.glow = (color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };
    // chiziq: dinamik geometriya, n ta nuqtagacha; fade — oxiriga qarab yorqinlashadi
    K.line = (n, color, o = {}) => {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      let mat;
      if (o.fade || o.colors) { g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: o.opacity ?? 1, depthWrite: !o.noDepth }); }
      else if (o.dash) mat = new THREE.LineDashedMaterial({ color, dashSize: o.dash[0], gapSize: o.dash[1], transparent: true, opacity: o.opacity ?? 1 });
      else mat = new THREE.LineBasicMaterial({ color, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, depthTest: !o.top });
      const L = o.segments ? new THREE.LineSegments(g, mat) : new THREE.Line(g, mat); L.frustumCulled = false; if (o.top) L.renderOrder = 20;
      const base = new THREE.Color(color);
      L.set = pts => {
        const m = Math.min(pts.length, n);
        for (let i = 0; i < m; i++) { const q = pts[i]; if (q.isVector3) { pos[3 * i] = q.x; pos[3 * i + 1] = q.y; pos[3 * i + 2] = q.z; } else { pos[3 * i] = q[0]; pos[3 * i + 1] = q[1]; pos[3 * i + 2] = q[2]; } }
        if (o.fade) { const ca = g.attributes.color.array; for (let i = 0; i < m; i++) { const f = o.fade === 'flat' ? 1 : Math.pow((i + 1) / m, 1.3); ca[3 * i] = base.r * f; ca[3 * i + 1] = base.g * f; ca[3 * i + 2] = base.b * f; } g.attributes.color.needsUpdate = true; }
        g.setDrawRange(0, m); g.attributes.position.needsUpdate = true; if (o.dash) L.computeLineDistances(); g.computeBoundingSphere(); return L;
      };
      L.colors = cols => { const ca = g.attributes.color.array; cols.forEach((c, i) => { if (i < n) { ca[3 * i] = c[0]; ca[3 * i + 1] = c[1]; ca[3 * i + 2] = c[2]; } }); g.attributes.color.needsUpdate = true; };
      return L;
    };
    // kuch/vektor strelkasi (silindr + konus)
    K.arrow = (color, o = {}) => {
      const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.5, depthTest: !o.top, transparent: !!o.top });
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), m), hd = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 16), m); if (o.top) sh.renderOrder = hd.renderOrder = 10; g.add(sh, hd);
      g.set = (from, vec, w = 0.012) => { const L = vec.length(); if (L < 1e-5) { g.visible = false; return g; } g.visible = true; g.position.copy(from); const hl = Math.min(L * 0.4, w * 6); sh.scale.set(w, Math.max(L - hl, 1e-4), w); sh.position.y = (L - hl) / 2; hd.scale.set(w * 2.6, hl, w * 2.6); hd.position.y = L - hl / 2; g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize()); return g; };
      return g;
    };
    // yulduz: chekka qorayishi (limb darkening) bilan yorug' sfera + gardish (glow)
    K.star = (radius, color, o = {}) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: { col: { value: new THREE.Color(color) }, u: { value: o.u ?? 0.6 }, gain: { value: o.gain ?? 1.15 } },
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'uniform vec3 col; uniform float u; uniform float gain; varying vec3 vN; varying vec3 vV; void main(){ float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0); float I = 1.0 - u*(1.0 - mu); vec3 c = col*I*gain + vec3(0.12)*pow(I,6.0); gl_FragColor = vec4(c, 1.0); }'
      });
      const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), mat);
      if (o.glow !== false) { const gl = K.glow(color, radius * (o.glowSize || 5.5), o.glowOpacity ?? 0.85); s.add(gl); s.userData.glow = gl; }
      s.setColor = c => { mat.uniforms.col.value.set(c); if (s.userData.glow) s.userData.glow.material.color.set(c); };
      s.setU = v => { mat.uniforms.u.value = v; };
      return s;
    };
    // sayyora: protsedurali tekstura (chiziqlar/dog'lar)
    K.planetTex = (cols, o = {}) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
      const r = U.rng(o.seed || 3), base = cols[0];
      x.fillStyle = base; x.fillRect(0, 0, 512, 256);
      for (let i = 0; i < (o.bands || 18); i++) { const y = r() * 256, h = 4 + r() * 22; x.fillStyle = cols[1 + (i % (cols.length - 1))]; x.globalAlpha = 0.25 + 0.45 * r(); x.fillRect(0, y, 512, h); }
      x.globalAlpha = 0.18; for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? '#000' : '#fff'; x.beginPath(); x.ellipse(r() * 512, r() * 256, 2 + r() * 18, 1 + r() * 4, 0, 0, Math.PI * 2); x.fill(); }
      x.globalAlpha = 1; const t = new THREE.CanvasTexture(c); return t;
    };
    K.planet = (radius, cols, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), new THREE.MeshStandardMaterial({ map: K.planetTex(cols, o), roughness: 0.85, metalness: 0 })); m.castShadow = !!o.shadow; return m; };
    // sirt: (nu+1)×(nv+1) to'r, fn(u,v) → [x,y,z], col(u,v,y) → [r,g,b] (0..1)
    K.surface = (nu, nv, o = {}) => {
      const g = new THREE.PlaneGeometry(1, 1, nu, nv), n = (nu + 1) * (nv + 1);
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0.08, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, flatShading: !!o.flat }));
      mesh.receiveShadow = true; mesh.castShadow = !!o.cast;
      let wire = null; if (o.wire) { wire = new THREE.LineSegments(new THREE.WireframeGeometry(g), new THREE.LineBasicMaterial({ color: o.wire, transparent: true, opacity: o.wireOpacity ?? 0.25 })); mesh.add(wire); }
      mesh.setFn = (fn, col) => {
        const P = g.attributes.position.array, Cc = g.attributes.color.array;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const k = j * (nu + 1) + i, q = fn(i / nu, j / nv); P[3 * k] = q[0]; P[3 * k + 1] = q[1]; P[3 * k + 2] = q[2];
          const c = col(i / nu, j / nv, q); Cc[3 * k] = c[0]; Cc[3 * k + 1] = c[1]; Cc[3 * k + 2] = c[2];
        }
        g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
        if (wire) { wire.geometry.dispose(); wire.geometry = new THREE.WireframeGeometry(g); }
        return mesh;
      };
      return mesh;
    };
    // nuqtalar buluti (yorug' disklar): set([[x,y,z], …], [[r,g,b], …])
    K.points = (n, size = 0.05, o = {}) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const P = new THREE.Points(g, new THREE.PointsMaterial({ size, map: GLOW, vertexColors: true, transparent: true, depthWrite: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, sizeAttenuation: o.att ?? true, opacity: o.opacity ?? 1 }));
      P.frustumCulled = false;
      P.set = (pts, cols) => { const a = g.attributes.position.array, c = g.attributes.color.array, m = Math.min(n, pts.length); for (let i = 0; i < m; i++) { a[3 * i] = pts[i][0]; a[3 * i + 1] = pts[i][1]; a[3 * i + 2] = pts[i][2]; const q = Array.isArray(cols[0]) ? cols[i] : cols; c[3 * i] = q[0]; c[3 * i + 1] = q[1]; c[3 * i + 2] = q[2]; } g.setDrawRange(0, m); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; return P; };
      return P;
    };
    // ko'p sharchalar (InstancedMesh): set([[x,y,z,r], …], [[r,g,b], …])
    K.balls = (n, o = {}) => {
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, o.seg || 16, o.seg ? o.seg * 0.75 : 12), new THREE.MeshStandardMaterial({ roughness: o.rough ?? 0.35, metalness: 0.1, emissive: o.emissive || 0x000000, emissiveIntensity: 0.35 }), n);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.castShadow = !!o.shadow; mesh.frustumCulled = false; mesh.count = 0;
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); // shader rangni birinchi kadrdanoq bilsin
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      mesh.set = (pts, cols) => { const m = Math.min(n, pts.length); for (let i = 0; i < m; i++) { const q = pts[i]; m4.makeScale(q[3], q[3], q[3]); m4.setPosition(q[0], q[1], q[2]); mesh.setMatrixAt(i, m4); const c = Array.isArray(cols[0]) ? cols[i] : cols; col.setRGB(c[0], c[1], c[2]); mesh.setColorAt(i, col); } mesh.count = m; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; return mesh; };
      return mesh;
    };
    // ustunlar (InstancedMesh): set([[x, z, h, w, d], …], cols) — tagi y0 da
    K.bars = (n, y0 = 0, o = {}) => {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, emissive: o.emissive || 0, emissiveIntensity: 0.25 }), n);
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0;
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      mesh.set = (bs, cols) => { const m = Math.min(n, bs.length); for (let i = 0; i < m; i++) { const [x, z, h, w, d] = bs[i], hh = Math.max(h, 1e-4); m4.makeScale(w, hh, d ?? w); m4.setPosition(x, y0 + hh / 2, z); mesh.setMatrixAt(i, m4); const c = Array.isArray(cols[0]) ? cols[i] : cols; col.setRGB(c[0], c[1], c[2]); mesh.setColorAt(i, col); } mesh.count = m; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; return mesh; };
      return mesh;
    };
    // "laboratoriya" poli: aks ettiruvchi qorong'i disk va to'r
    K.floor = (y = -1, R = 6, o = {}) => {
      const g = new THREE.Group();
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const gr = x.createRadialGradient(256, 256, 0, 256, 256, 256);
      gr.addColorStop(0, o.c0 || '#16223d'); gr.addColorStop(0.7, o.c1 || '#0a1226'); gr.addColorStop(1, 'rgba(4,8,21,0)'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
      const t = new THREE.CanvasTexture(c);
      const disk = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); disk.rotation.x = -Math.PI / 2; disk.position.y = y; disk.receiveShadow = true; g.add(disk);
      if (o.grid !== false) { const gh = new THREE.PolarGridHelper(R * 0.92, 16, 8, 64, 0x223459, 0x16223d); gh.position.y = y + 0.002; gh.material.transparent = true; gh.material.opacity = 0.55; g.add(gh); }
      return g;
    };

    /* ---------- 3D o'qlar qutisi (grafik) ---------- */
    K.axes3 = (o) => {
      const grp = new THREE.Group(); scene.add(grp);
      const ax = {};
      ax.build = (o2) => {
        Object.assign(o, o2 || {}); while (grp.children.length) { const c = grp.children.pop(); c.geometry?.dispose(); }
        const [bx, by, bz] = o.box || [1.4, 0.9, 1], c = o.center || [0, 0, 0];
        const mk = k => { const a = o[k], lg = !!a[3], t = lg ? Math.log10 : v => v; return { a: t(a[0]), b: t(a[1]), t, lg, name: a[2], f: o['f' + k] }; };
        const X = mk('x'), Y = mk('y'), Z = mk('z'); ax.X = X; ax.Y = Y; ax.Z = Z; ax.box = [bx, by, bz];
        const u = (A1, v) => (A1.t(v) - A1.a) / (A1.b - A1.a);
        ax.M = (x, y, z) => new THREE.Vector3(c[0] + (-1 + 2 * u(X, x)) * bx, c[1] + (-1 + 2 * clamp(u(Y, y), -0.03, 1.03)) * by, c[2] + (-1 + 2 * u(Z, z)) * bz);
        ax.Mu = (ux, uy, uz) => new THREE.Vector3(c[0] + (-1 + 2 * ux) * bx, c[1] + (-1 + 2 * uy) * by, c[2] + (-1 + 2 * uz) * bz);
        const tk = A1 => { if (A1.lg) { const out = [], s = Math.max(1, Math.ceil((Math.floor(A1.b) - Math.ceil(A1.a)) / 5)); for (let k = Math.ceil(Math.min(A1.a, A1.b) - 1e-9); k <= Math.floor(Math.max(A1.a, A1.b) + 1e-9); k += s) out.push(k); return out; } const lo = Math.min(A1.a, A1.b), hi = Math.max(A1.a, A1.b), s = U.niceStep(hi - lo, 4), out = []; for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + s * 1e-6; v += s) out.push(+v.toFixed(10)); return out; };
        const uw = (A1, v) => -1 + 2 * (v - A1.a) / (A1.b - A1.a);
        ax.ticks = { X: tk(X).map(v => [v, uw(X, v)]), Y: tk(Y).map(v => [v, uw(Y, v)]), Z: tk(Z).map(v => [v, uw(Z, v)]) };
        const seg = [];
        const L = (a, b) => seg.push(c[0] + a[0], c[1] + a[1], c[2] + a[2], c[0] + b[0], c[1] + b[1], c[2] + b[2]);
        ax.ticks.X.forEach(([, w]) => { L([w * bx, -by, -bz], [w * bx, -by, bz]); L([w * bx, -by, -bz], [w * bx, by, -bz]); });
        ax.ticks.Z.forEach(([, w]) => { L([-bx, -by, w * bz], [bx, -by, w * bz]); L([-bx, -by, w * bz], [-bx, by, w * bz]); });
        ax.ticks.Y.forEach(([, w]) => { L([-bx, w * by, -bz], [bx, w * by, -bz]); L([-bx, w * by, -bz], [-bx, w * by, bz]); });
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
        grp.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x2a3d66, transparent: true, opacity: 0.75 })));
        const e = []; const E = (a, b) => e.push(c[0] + a[0], c[1] + a[1], c[2] + a[2], c[0] + b[0], c[1] + b[1], c[2] + b[2]);
        E([-bx, -by, bz], [bx, -by, bz]); E([bx, -by, -bz], [bx, -by, bz]); E([-bx, -by, -bz], [-bx, by, -bz]); E([-bx, -by, -bz], [bx, -by, -bz]); E([-bx, -by, -bz], [-bx, -by, bz]);
        const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(e, 3));
        grp.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x6f86b8 })));
        // orqa devorlar (yarim shaffof)
        const wall = (w, h, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0x0d1733, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9 })); m.position.set(c[0] + pos[0], c[1] + pos[1], c[2] + pos[2]); if (rot) m.rotation.set(...rot); m.receiveShadow = true; grp.add(m); };
        if (o.walls !== false) { wall(2 * bx, 2 * bz, [0, -by, 0], [-Math.PI / 2, 0, 0]); wall(2 * bx, 2 * by, [0, 0, -bz]); wall(2 * bz, 2 * by, [-bx, 0, 0], [0, Math.PI / 2, 0]); }
        return ax;
      };
      const fmtT = (A1, v) => (A1.lg ? '10' + U.sup(v) : (A1.f ? A1.f(v) : U.fmtTick(v)));
      ax.labels = (id = 'ax') => {
        if (!grp.visible) return;
        const [bx, by, bz] = ax.box, c = o.center || [0, 0, 0], V = (x, y, z) => new THREE.Vector3(c[0] + x, c[1] + y, c[2] + z);
        ax.ticks.X.forEach(([v, w], i) => K.label(`${id}x${i}`, fmtT(ax.X, v), null, V(w * bx, -by - 0.04, bz + 0.1), 'tk'));
        ax.ticks.Z.forEach(([v, w], i) => K.label(`${id}z${i}`, fmtT(ax.Z, v), null, V(bx + 0.1, -by - 0.04, w * bz), 'tk'));
        ax.ticks.Y.forEach(([v, w], i) => K.label(`${id}y${i}`, fmtT(ax.Y, v), null, V(-bx - 0.04, w * by, bz + 0.02), 'tk'));
        if (ax.X.name) K.label(`${id}X`, ax.X.name, null, V(0, -by - 0.2, bz + 0.3), 'ax');
        if (ax.Z.name) K.label(`${id}Z`, ax.Z.name, null, V(bx + 0.35, -by - 0.2, 0), 'ax');
        if (ax.Y.name) K.label(`${id}Y`, ax.Y.name, null, V(-bx, by + 0.14, -bz), 'ax');
      };
      ax.group = grp;
      return ax.build();
    };

    /* ---------- 3D yorliqlar (HTML) ---------- */
    const LBL = {}, labelsEl = $('#labels'); let used = new Set();
    const tmp = new THREE.Vector3();
    // occ — markazi koordinata boshida bo'lgan sfera radiusi: nuqta shu sfera orqasida qolsa yorliq yashiriladi
    const hiddenBy = (pos, R) => { const c = camera.position, dx = pos.x - c.x, dy = pos.y - c.y, dz = pos.z - c.z, a = dx * dx + dy * dy + dz * dz, b = 2 * (c.x * dx + c.y * dy + c.z * dz), cc = c.x * c.x + c.y * c.y + c.z * c.z - R * R, D = b * b - 4 * a * cc; if (D <= 0) return false; const t = (-b - Math.sqrt(D)) / (2 * a); return t > 0 && t < 0.999; };
    K.hiddenBy = hiddenBy;
    K.label = (id, txt, color, pos, cls, occ) => {
      used.add(id);
      if (occ && hiddenBy(pos, occ)) { if (LBL[id]) LBL[id].style.display = 'none'; return; }
      let e = LBL[id]; if (!e) { e = LBL[id] = document.createElement('div'); e.className = 'lb' + (cls ? ' ' + cls : ''); labelsEl.appendChild(e); }
      const t = A(txt); if (e._t !== t) { e._t = t; e.textContent = t; }
      if (color && e._c !== color) { e._c = color; e.style.color = color; }
      tmp.copy(pos).project(camera);
      if (tmp.z > 1 || tmp.z < -1) { e.style.display = 'none'; return; }
      const x = (tmp.x + 1) / 2 * innerWidth, y = (1 - tmp.y) / 2 * innerHeight;
      e.style.display = 'block'; e.style.transform = `translate(${Math.round(x + 6)}px,${Math.round(y - 8)}px)`;
    };
    function labelsEnd() { for (const id in LBL) if (!used.has(id)) LBL[id].style.display = 'none'; used = new Set(); }

    /* ---------- kamera ---------- */
    let camAnim = null;
    K.flyTo = (cam, dur = 1.4) => {
      const tp = new THREE.Vector3(cam[0], cam[1], cam[2]), tt = new THREE.Vector3(cam[3], cam[4], cam[5]), fov = cam[6] || def.fov || 45;
      if (RM || dur <= 0) { camera.position.copy(tp); controls.target.copy(tt); camera.fov = fov; camera.updateProjectionMatrix(); camAnim = null; return; }
      camAnim = { t0: performance.now() / 1000, dur, fp: camera.position.clone(), ft: controls.target.clone(), tp, tt, f0: camera.fov, f1: fov };
    };
    function viewOffset() {
      const W = innerWidth, H = innerHeight, r = $('#side').getBoundingClientRect(), right = r.left > W * 0.4 && r.top < H * 0.3;
      const ox = right ? (W - r.left) / 2 : 0, oy = right ? 0 : Math.max(0, H - r.top) / 2;
      camera.setViewOffset(W, H, ox, oy, W, H); camera.updateProjectionMatrix();
    }

    /* ---------- panel ---------- */
    const side = $('#sideInner');
    shim.box = side;
    const sc = () => def.scenes.find(s => s.id === K.S) || def.scenes[0];
    const ctlFor = s => (s.ctl ? s.ctl.map(k => M.controls.find(c => c.k === k)).filter(Boolean) : M.controls);
    const fmtOut = c => (c.f ? c.f(+p[c.k], p) : U.fmt(+p[c.k], (String(c.step).split('.')[1] || '').length));
    function ctlHtml(c) {
      const id = 'c-' + c.k;
      if (c.type === 'select') {
        if (c.options.length <= 4 && !c.long) return `<div class="lbl" id="${id}-l"><span>${esc(A(c.label))}</span></div><div class="seg" role="group" aria-labelledby="${id}-l" data-seg="${c.k}">${c.options.map((o, i) => `<button type="button" class="btn" data-k="${c.k}" data-v="${i}" aria-pressed="false">${esc(A(o))}</button>`).join('')}</div>`;
        return `<label class="lbl" for="${id}"><span>${esc(A(c.label))}</span></label><select class="sel" id="${id}" data-k="${c.k}">${c.options.map((o, i) => `<option value="${i}">${esc(A(o))}</option>`).join('')}</select>`;
      }
      if (c.type === 'check') return `<label class="chk"><input type="checkbox" data-k="${c.k}"><span>${esc(A(c.label))}</span></label>`;
      return `<label class="lbl" for="${id}"><span>${esc(A(c.label))}</span><output data-o="${c.k}" for="${id}"></output></label><input type="range" id="${id}" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${p[c.k]}">`;
    }
    function syncControls() {
      $$('[data-k]', side).forEach(el => {
        const k = el.dataset.k, v = p[k];
        if (el.dataset.v !== undefined) { const on = +el.dataset.v === +v; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); }
        else if (el.type === 'checkbox') el.checked = !!v;
        else if (el.tagName === 'SELECT') el.selectedIndex = +v;
        else if (document.activeElement !== el || tween) el.value = v;
      });
      $$('output[data-o]', side).forEach(o => { const c = M.controls.find(q => q.k === o.dataset.o); if (c) o.textContent = A(fmtOut(c)); });
    }
    function chartHtml(id) { const c = def.charts[id]; return `<div class="card"><h3>${esc(A(c.title))}</h3><canvas class="plot${c.big ? ' big' : ''}" data-chart="${id}" role="img" aria-label="${esc(A(c.title))}"></canvas>${c.legend ? `<div class="legend">${c.legend.map(([t, col]) => `<span><i style="background:${col}"></i>${esc(A(t))}</span>`).join('')}</div>` : ''}</div>`; }
    function renderPanel() {
      const s = sc(), ctls = ctlFor(s), acts = (M.buttons || []).filter(b => !(def.buttons || []).some(d => d.act === b.act) && (!s.acts || s.acts.includes(b.act))).concat((def.buttons || []).filter(b => !b.scenes || b.scenes.includes(s.id)));
      const n = def.scenes.indexOf(s) + 1;
      let h = `<div class="kicker">${n}-${esc(A('sahna'))} · ${esc(A(s.kicker || s.label))}</div><h2>${A(s.h || s.label)}</h2>${s.p ? `<p>${A(s.p)}</p>` : ''}`;
      if (ctls.length || acts.length) {
        h += `<div class="card"><h3>${esc(A(s.ctlTitle || 'Tajriba'))}</h3>${ctls.map(ctlHtml).join('')}`;
        h += `<div class="row">${acts.map(b => `<button type="button" class="btn${b.primary ? ' gold' : ''}" data-act="${b.act}">${b.primary ? '▶ ' : ''}${esc(A(b.label))}${b.primary && def.space !== false ? ` <small>(${esc(A('probel'))})</small>` : ''}</button>`).join('')}<button type="button" class="btn" data-act="reset">↺ ${esc(A('Qaytadan'))} <small>(R)</small></button></div></div>`;
      }
      (s.charts || []).forEach(id => { h += chartHtml(id); });
      (s.cards || []).forEach(id => { h += `<div class="card"><h3>${esc(A(def.cards[id].title))}</h3><div data-card="${id}"></div></div>`; });
      if (s.facts !== false && M.readout) h += `<div class="card"><h3>${esc(A(s.factsTitle || 'O‘lchov natijalari'))}</h3><span class="vtag">${esc(A('virtual o‘lchash (model)'))}</span><div class="sim-table notranslate" translate="no" tabindex="0" role="region" aria-label="${esc(A('Natijalar jadvali'))}"><table><tbody data-facts></tbody></table></div></div>`;
      if (s.extra && M.extra) h += `<div class="card"><h3>${esc(A(s.extraTitle || 'Jadval'))}</h3><div data-extra></div></div>`;
      if (s.note !== false && (s.note || M.note)) h += `<p class="note">${A(s.note || M.note)}</p>`;
      side.innerHTML = h; side.scrollTop = 0;
      syncControls(); refresh(true);
    }
    let lastRef = 0;
    function refresh(force) {
      const now = performance.now(); if (!force && now - lastRef < 160) return; lastRef = now;
      const fb = $('[data-facts]', side);
      if (fb && M.readout) { const hh = M.readout(st, p).map(([a, b]) => `<tr><td>${esc(A(a))}</td><td>${esc(b)}</td></tr>`).join(''); if (fb._h !== hh) { fb._h = hh; fb.innerHTML = hh; } }
      const ex = $('[data-extra]', side); if (ex && M.extra) M.extra(st, p, ex);
      $$('[data-card]', side).forEach(el => { const hh = def.cards[el.dataset.card].html(K); if (el._h !== hh) { el._h = hh; el.innerHTML = hh; $$('.sim-table', el).forEach(t => { t.tabIndex = 0; t.setAttribute('role', 'region'); t.setAttribute('aria-label', A(def.cards[el.dataset.card].title)); }); } }); // keng jadval klaviaturadan aylantiriladi (WCAG)
      $$('canvas[data-chart]', side).forEach(cv => {
        const r = cv.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(devicePixelRatio || 1, 2);
        if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
        const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, r.width, r.height);
        try { def.charts[cv.dataset.chart].draw(x, r.width, r.height, K); } catch (e) { console.error(e); }
      });
      const hud = $('#hud'); const hh = def.hud ? def.hud(K) : ''; if (hud._h !== hh) { hud._h = hh; hud.innerHTML = hh; hud.hidden = !hh; }
    }
    K.refresh = () => refresh(true);
    function compute(ch) { if (M.compute) M.compute(st, p, ch); if (def.onCompute) def.onCompute(K, ch); K.dirty = true; }
    K.compute = compute;
    function setParam(k, v, ch = true) {
      const c = M.controls.find(q => q.k === k); if (!c) return; p[k] = c.type === 'check' ? !!v : +String(v).replace('#', ''); if (!ch) return; compute(k);
      // sahnaga bog'langan parametr (masalan, ko'rinish) o'zgarsa — mos sahnaga o'tish
      const cur = sc(); if (cur.set && k in cur.set && +cur.set[k] !== +p[k]) { const t = def.scenes.find(s => s.set && +s.set[k] === +p[k]); if (t) setScene(t.id); }
    }
    K.set = (o) => { Object.entries(o).forEach(([k, v]) => setParam(k, v)); syncControls(); };
    function act(a) {
      if (a === 'reset') { M.controls.forEach(c => { p[c.k] = DEF[c.k]; }); if (M.init) M.init(st, p); if (def.onReset) def.onReset(K); compute('reset'); syncControls(); toast('Boshlang‘ich holat'); return; }
      if (def.action && def.action(K, a)) { syncControls(); refresh(true); return; }
      if (M.action) M.action(st, p, a, shim); compute(a); syncControls(); refresh(true);
    }
    K.act = act;
    side.addEventListener('input', e => { const k = e.target.dataset?.k; if (!k || e.target.dataset.v !== undefined) return; setParam(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); syncControls(); refresh(true); });
    side.addEventListener('change', e => { const k = e.target.dataset?.k; if (!k || e.target.dataset.v !== undefined) return; setParam(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); syncControls(); refresh(true); });
    side.addEventListener('click', e => {
      const sb = e.target.closest('[data-v]'); if (sb) { setParam(sb.dataset.k, sb.dataset.v); syncControls(); refresh(true); return; }
      const a = e.target.closest('[data-act]'); if (a) act(a.dataset.act);
    });

    /* ---------- sahnalar ---------- */
    const scenesEl = $('#scenes');
    scenesEl.innerHTML = def.scenes.map((s, i) => `<button type="button" class="btn" data-s="${s.id}" aria-pressed="false">${i + 1} · ${esc(A(s.label))}${s.small ? `<small> ${esc(A(s.small))}</small>` : ''}</button>`).join('');
    scenesEl.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) setScene(b.dataset.s); });
    function setScene(id, o = {}) {
      const s = def.scenes.find(q => q.id === id); if (!s) return;
      K.S = id; $$('#scenes .btn').forEach(b => { const on = b.dataset.s === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (s.set) Object.entries(s.set).forEach(([k, v]) => setParam(k, v, false));
      if (s.set) compute('scene');
      if (def.onScene) def.onScene(K, id);
      renderPanel(); viewOffset();
      if (s.cam && o.fly !== false) K.flyTo(typeof s.cam === 'function' ? s.cam(K) : s.cam, o.dur ?? 1.4);
      if (location.hash.slice(1) !== id && !INFRAME) history.replaceState(null, '', '#' + id);
    }
    K.setScene = setScene;

    /* ---------- toast, to'liq ekran ---------- */
    let tT = 0;
    function toast(m, ms = 2600) { const e = $('#toast'); e.textContent = A(m); e.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => e.classList.remove('show'), ms); }
    K.toast = toast;
    const fsBtn = $('#soloFull');
    function fullscreen() { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => toast('To‘liq ekran bu yerda ruxsat etilmagan')); }
    fsBtn.addEventListener('click', fullscreen);
    document.addEventListener('fullscreenchange', () => fsBtn.classList.toggle('on', !!document.fullscreenElement));

    /* ---------- klaviatura ---------- */
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target, tag = tg.tagName;
      if (tag === 'SELECT' || tag === 'TEXTAREA' || (tag === 'INPUT' && tg.type !== 'checkbox')) return;
      const k = e.key;
      if (/^[1-9]$/.test(k) && def.scenes[+k - 1]) { setScene(def.scenes[+k - 1].id); e.preventDefault(); return; }
      if (k === ' ' && tag !== 'BUTTON' && tag !== 'INPUT') {
        const s = sc(); const pb = (def.space && def.space(K)) || [...(M.buttons || []), ...(def.buttons || [])].find(b => b.primary && (!s.acts || s.acts.includes(b.act)) && (!b.scenes || b.scenes.includes(s.id)));
        if (pb && pb.act) act(pb.act); e.preventDefault(); return;
      }
      if (k === 'r' || k === 'R') { act('reset'); e.preventDefault(); }
      else if (k === 'f' || k === 'F') { fullscreen(); e.preventDefault(); }
    });

    /* ---------- ota sahifa buyruqlari (ovozli namoyish) ---------- */
    let tween = null;
    function command(cmd) {
      if (cmd.s && cmd.s !== K.S) setScene(cmd.s);
      const nums = [], clicks = [].concat(cmd._click || []);
      Object.entries(cmd).forEach(([k, v]) => {
        if (k === 'k3d' || k === 's' || k === '_click' || k === 'toast') return;
        const c = M.controls.find(q => q.k === k); if (!c) return;
        if (c.type === 'select' || c.type === 'check' || RM) setParam(k, v); else nums.push({ k, from: +p[k], to: +v });
      });
      syncControls();
      if (cmd.toast) toast(cmd.toast, 5000);
      if (nums.length) tween = { t0: performance.now(), nums, clicks }; else { clicks.forEach(act); refresh(true); }
    }
    K.command = command;
    addEventListener('message', e => {
      if (ORIGIN !== '*' && e.origin !== location.origin) return;
      if (e.source !== window.parent) return;
      const d = e.data; if (!d || !d.k3d) return;
      if (d.k3d === 'ping') { tellParent(); return; }
      command(d);
    });
    function tellParent() { if (INFRAME) try { window.parent.postMessage({ k3d: 'ready' }, ORIGIN); } catch (e) { /* */ } }

    /* ---------- tsikl ---------- */
    let last = performance.now();
    function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; K.t += dt; K.frame++;
      if (tween) {
        const u = clamp((now - tween.t0) / 1000, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        tween.nums.forEach(j => setParam(j.k, j.from + (j.to - j.from) * e));
        syncControls();
        if (u >= 1) { const cl = tween.clicks; tween = null; cl.forEach(act); }
        refresh(true);
      }
      if (M.animate && M.step && !K.paused && !document.hidden) { M.step(st, p, dt); K.dirty = true; }
      if (camAnim) { const u = clamp((now / 1000 - camAnim.t0) / camAnim.dur, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; controls.target.lerpVectors(camAnim.ft, camAnim.tt, e); camera.position.lerpVectors(camAnim.fp, camAnim.tp, e); if (camAnim.f0 !== camAnim.f1) { camera.fov = camAnim.f0 + (camAnim.f1 - camAnim.f0) * e; camera.updateProjectionMatrix(); } if (u >= 1) camAnim = null; }
      controls.update();
      try { def.update(K, dt); } catch (err) { console.error(err); }
      labelsEnd();
      if (K.dirty) { refresh(false); }
      renderer.render(scene, camera);
    }

    /* ---------- ishga tushirish ---------- */
    const isub = $('#introSub'); if (isub && def.sub) isub.textContent = A(def.sub);
    if (M.init) M.init(st, p);
    compute('init');
    try { def.build(K); } catch (err) { console.error(err); fail('3D sahnani qurishda xato: ' + err.message); return; }
    addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; renderer.setSize(innerWidth, innerHeight); viewOffset(); refresh(true); });
    const h0 = location.hash.slice(1), first = def.scenes.find(s => s.id === h0) ? h0 : def.scenes[0].id;
    setScene(first, { fly: false });
    const s0 = sc(); if (s0.cam) K.flyTo(typeof s0.cam === 'function' ? s0.cam(K) : s0.cam, 0);
    requestAnimationFrame(loop);
    const ld = $('#loader'); ld.style.opacity = '0'; setTimeout(() => ld.remove(), 1000);
    const intro = !RM && !h0 && !/[?&]nointro/.test(location.search);
    if (intro) { if (def.introCam) { K.flyTo(def.introCam, 0); setTimeout(() => K.flyTo(typeof s0.cam === 'function' ? s0.cam(K) : s0.cam, 2.6), 300); } setTimeout(() => document.body.classList.remove('intro'), 1900); }
    else document.body.classList.remove('intro');
    tellParent(); document.documentElement.dataset.m3d = 'ready'; // tools/check_pages.py uchun
  }

  function fail(msg) {
    const ld = $('#loader'); if (!ld) return;
    ld.innerHTML = `<div class="err">${esc(A(msg))}</div>`; ld.style.opacity = '1';
  }

  /* rang yordamchilari: [r,g,b] 0..1 */
  const hex3 = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const bb3 = T => { const m = U.bbColor(T).match(/\d+/g).map(Number); return [m[0] / 255, m[1] / 255, m[2] / 255]; };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // ilmiy rang shkalasi (viridis'ga yaqin), t ∈ [0,1]
  const VIR = [[0.267, 0.005, 0.329], [0.283, 0.141, 0.458], [0.254, 0.265, 0.53], [0.207, 0.372, 0.553], [0.164, 0.471, 0.558], [0.128, 0.567, 0.551], [0.135, 0.659, 0.518], [0.267, 0.749, 0.441], [0.478, 0.821, 0.318], [0.741, 0.873, 0.15], [0.993, 0.906, 0.144]];
  const vir = t => { t = clamp(t, 0, 1) * (VIR.length - 1); const i = Math.min(VIR.length - 2, Math.floor(t)); return mix3(VIR[i], VIR[i + 1], t - i); };
  window.M3D = { run, A, hex3, bb3, mix3, vir, esc };
})();
