/* Astronomiyada kompyuter usullari — umumiy sahifa skripti.
   Kun/tun rejimi, alifbo (Ö/O‘), UZ/RU/EN (Google Translate), formulalar (KaTeX), testlar, baho kalkulyatori,
   SI prompt generatori, o'zlashtirish belgilari, ovozli o'qish (oldindan yozilgan o'zbekcha MP3 + Web Speech API)
   va interaktiv modellarning ovozli namoyishi. Server, API kalit va ro'yxatdan o'tish talab qilinmaydi. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const AL = window.AKU_ALIF || { A: s => s, toOld: s => s, toNew: s => s };
  const A = AL.A;
  const html = document.documentElement;
  const LANG = html.dataset.tl || 'uz';
  const store = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* xotira yopiq */ } }
  };
  const PAGE = (location.pathname.split('/').pop() || 'index.html').replace(/\?.*$/, '') || 'index.html';

  /* ---------- Kun / tun rejimi ---------- */
  $$('.theme-btn').forEach(b => b.addEventListener('click', () => {
    const t = html.dataset.theme === 'light' ? 'dark' : 'light';
    html.dataset.theme = t; store.set('aku-theme', t);
    window.dispatchEvent(new Event('resize'));
  }));

  /* ---------- Alifbo: yangi (Ö, Ğ, Ş, Ç) yoki 1995-yilgi (O‘, G‘, Sh, Ch) ---------- */
  function revertAlphabet() {
    const skip = el => el.closest('script,style,.katex,pre,code,.notranslate,[lang="en"]');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => { if (n.parentElement && !skip(n.parentElement)) n.nodeValue = AL.toOld(n.nodeValue); });
    $$('[title],[placeholder],[aria-label]').forEach(el => !el.closest('[data-noalif]') && ['title', 'placeholder', 'aria-label'].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, AL.toOld(el.getAttribute(a))); }));
    document.title = AL.toOld(document.title);
  }
  const alifOld = html.classList.contains('alif-old');
  $$('.alif-btn').forEach(b => {
    b.textContent = alifOld ? 'Ö' : 'O‘';
    b.title = alifOld ? 'Yangi alifboga o‘tish (Ö, Ğ, Ş, Ç)' : 'Lotin alifbosining 1995-yilgi shakli (O‘, G‘, Sh, Ch)';
    b.setAttribute('aria-label', b.textContent + ' — ' + b.title);
    if (LANG !== 'uz') b.hidden = true;
    b.addEventListener('click', () => { store.set('aku-alif', alifOld ? 'new' : 'old'); location.reload(); });
  });

  /* ---------- Til: UZ / RU / EN (Google Translate) ---------- */
  const setCookie = v => {
    const exp = v ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    const val = v ? `/uz/${v}` : '';
    document.cookie = `googtrans=${val}; path=/${exp}`;
    document.cookie = `googtrans=${val}; path=/; domain=${location.hostname}${exp}`;
  };
  $$('.lang-switch button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
    b.addEventListener('click', () => { const l = b.dataset.lang; if (l === LANG) return; setCookie(l === 'uz' ? '' : l); location.reload(); });
  });
  function startTranslate() {
    if (LANG === 'uz') return;
    const holder = document.createElement('div'); holder.id = 'gt-el'; document.body.appendChild(holder);
    window.gtInit = () => { try { new google.translate.TranslateElement({ pageLanguage: 'uz', includedLanguages: 'en,ru', autoDisplay: false }, 'gt-el'); } catch (e) { /* tarmoq yo'q */ } };
    const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; s.async = true;
    s.onerror = () => toast('Tarjima xizmatiga ulanib bo‘lmadi. Internet aloqasini tekshiring.');
    document.body.appendChild(s);
  }

  /* ---------- Formulalar (KaTeX) ---------- */
  let mathDone = false;
  const afterMath = () => {
    if (mathDone) return; mathDone = true;
    if (window.renderMathInElement) {
      try { renderMathInElement(document.body, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, ignoredClasses: ['nomath', 'code-wrap'] }); } catch (e) { /* formula xatosi */ }
    }
    $$('.katex').forEach(k => { k.classList.add('notranslate'); k.setAttribute('translate', 'no'); });
    $$('pre.code, .code-wrap').forEach(p => { p.classList.add('notranslate'); p.setAttribute('translate', 'no'); });
    if (alifOld) revertAlphabet();
    startTranslate();
    document.dispatchEvent(new Event('aku:math'));
  };
  if (document.readyState === 'complete') afterMath(); else window.addEventListener('load', afterMath);

  /* ---------- Mundarija ---------- */
  const tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { tocLinks.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }), { rootMargin: '-30% 0px -60% 0px' });
    map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Nusxa olish ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const src = document.getElementById(b.dataset.copy); const t = src ? (src.dataset.raw || src.innerText) : '';
    const label = b.textContent;
    try { await navigator.clipboard.writeText(t); b.textContent = A('Nusxalandi ✓'); } catch (e) { b.textContent = A('Qo‘lda belgilang'); }
    setTimeout(() => { b.textContent = label; }, 1800);
  }));

  /* ---------- Python kodini brauzerda ishga tushirish (Pyodide, birinchi bosishda yuklanadi) ---------- */
  const PYO = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
  let pyReady = null;
  const loadPy = () => pyReady || (pyReady = new Promise((ok, no) => {
    if (window.loadPyodide) return ok();
    const s = document.createElement('script'); s.src = PYO + 'pyodide.js';
    s.onload = ok; s.onerror = () => no(new Error(A('Pyodide yuklanmadi: internet aloqasini tekshiring.')));
    document.head.appendChild(s);
  }).then(() => window.loadPyodide({ indexURL: PYO })).then(async py => {
    await py.loadPackage(['micropip', 'pyodide-http'], { messageCallback: () => {} });
    // Agg: grafiklar PNG qilib chiqariladi; pyodide_http: pd.read_csv("https://...") brauzerda ishlashi uchun
    await py.runPythonAsync("import os; os.environ['MPLBACKEND'] = 'Agg'\nimport pyodide_http; pyodide_http.patch_all()\nimport warnings\nwarnings.filterwarnings('ignore', message='JsProxy.as_object_map')\nwarnings.filterwarnings('ignore', message='Tried to get polar motions')");
    return py;
  }).catch(e => { pyReady = null; throw e; }));
  const FIGS = `
import sys, io, base64
_r = []
if 'matplotlib.pyplot' in sys.modules:
    import matplotlib.pyplot as _plt
    for _n in _plt.get_fignums():
        _b = io.BytesIO(); _plt.figure(_n).savefig(_b, format='png', dpi=100, bbox_inches='tight')
        _r.append(base64.b64encode(_b.getvalue()).decode())
    _plt.close('all')
_r`;
  const pyErr = m => {  // Pyodide ichki qatorlarini olib tashlab, faqat foydalanuvchi kodiga oid izni qoldiradi
    const L = String(m).split('\n'), i = L.findIndex(l => l.includes('File "<exec>"'));
    return (i > 0 ? [L[0], ...L.slice(i)] : L).join('\n').trim();
  };
  $$('[data-run]').forEach(b => b.addEventListener('click', async () => {
    const src = document.getElementById(b.dataset.run), wrap = b.closest('.code-wrap');
    if (!src || b.disabled) return;
    let box = $('.run-out', wrap);
    if (!box) { box = document.createElement('div'); box.className = 'run-out'; box.setAttribute('aria-live', 'polite'); wrap.appendChild(box); }
    box.textContent = '';
    const pre = document.createElement('pre'); pre.className = 'out live notranslate'; box.appendChild(pre);
    const say = t => { pre.textContent += t + '\n'; };
    const label = b.textContent; b.disabled = true;
    // Jupyter buyruqlari (!pip, %matplotlib) brauzerda kerak emas
    const code = src.innerText.replace(/^(\s*)([!%].*)$/gm, '$1pass  # $2');
    try {
      b.textContent = A('Yuklanmoqda…'); say(A('Python muhiti yuklanmoqda (birinchi marta 10–40 soniya)…'));
      const py = await loadPy();
      await py.loadPackagesFromImports(code, { messageCallback: () => {} });
      b.textContent = A('Bajarilmoqda…'); pre.textContent = '';
      await new Promise(r => setTimeout(r, 30));
      py.setStdout({ batched: say }); py.setStderr({ batched: say });
      const ns = py.globals.get('dict')(); ns.set('__name__', '__main__');
      const t0 = performance.now();
      if (/astropy/.test(code)) await py.runPythonAsync('from astropy.utils import iers\niers.conf.auto_download = False\niers.conf.auto_max_age = None');
      try {
        for (let k = 0; ; k++) {
          try { await py.runPythonAsync(code, { globals: ns }); break; } catch (e) {
            const mod = /ModuleNotFoundError: No module named '([\w.]+)'/.exec(e.message || '');
            if (!mod || k > 2) throw e;
            // Pyodide'da yo'q kutubxonani PyPI'dan o'rnatib ko'ramiz (seaborn, emcee kabi sof Python paketlar)
            b.textContent = A('O‘rnatilmoqda…'); pre.textContent = '';
            try { await py.pyimport('micropip').install(mod[1].split('.')[0]); } catch (e2) { throw e; }
            ns.clear(); ns.set('__name__', '__main__'); b.textContent = A('Bajarilmoqda…');
          }
        }
      } catch (e) {
        const m = pyErr(e.message || e);
        say('\n' + m);
        if (/ModuleNotFoundError|URLError|OSError|NotImplementedError|ConnectionError|NetworkError|HTTPSHandler/.test(m)) say(A('\nBu misol brauzerda mavjud bo‘lmagan kutubxona, tashqi arxivga ulanish yoki ko‘p jarayonli hisoblashni talab qiladi — uni Colab’da ishga tushiring.'));
        pre.classList.add('err');
      } finally { ns.destroy(); }
      const figs = py.runPython(FIGS, { globals: py.globals.get('dict')() }).toJs();
      figs.forEach((d, i) => { const im = new Image(); im.src = 'data:image/png;base64,' + d; im.alt = A(`Kod chizgan grafik ${i + 1}`); box.appendChild(im); });
      if (!pre.textContent.trim()) pre.textContent = figs.length ? '' : A('(kod hech narsa chiqarmadi)');
      if (!pre.textContent) pre.hidden = true;
      const t = document.createElement('div'); t.className = 'run-note';
      t.textContent = A(`Brauzerda bajarildi (Pyodide, ${((performance.now() - t0) / 1000).toFixed(1)} s). Versiyalar Colab’dagidan farq qilishi mumkin.`);
      box.appendChild(t);
    } catch (e) {
      pre.textContent = A('Xato: ') + (e.message || e); pre.classList.add('err');
    } finally { b.textContent = label; b.disabled = false; }
  }));

  /* ---------- Testlar (natija brauzerda saqlanadi) ---------- */
  $$('.quiz').forEach(qz => {
    const key = `aku-q:${PAGE}:${qz.dataset.quiz || ''}`;
    $('[data-check]', qz)?.addEventListener('click', () => {
      const qs = $$('.q', qz); let ok = 0, ans = 0;
      qs.forEach(q => { q.classList.remove('right', 'wrong'); const sel = $('input:checked', q); if (!sel) return; ans++; const r = sel.value === q.dataset.a; if (r) ok++; q.classList.add(r ? 'right' : 'wrong'); });
      const out = $('.quiz-result', qz); const pct = Math.round(ok / qs.length * 100);
      out.textContent = ans < qs.length ? A(`Javob berilgan: ${ans}/${qs.length}. To‘g‘ri: ${ok} ta.`) : A(`Natija: ${ok}/${qs.length} (${pct}%)`) + (pct >= 60 ? ' ✓' : '');
      if (ans === qs.length) { const best = +store.get(key, 0); if (pct > best) store.set(key, String(pct)); store.set(`aku-best:${PAGE}`, String(Math.max(pct, +store.get(`aku-best:${PAGE}`, 0)))); }
    });
    $('[data-reset-quiz]', qz)?.addEventListener('click', () => { $$('.q', qz).forEach(q => q.classList.remove('right', 'wrong')); $$('input', qz).forEach(i => { i.checked = false; }); $('.quiz-result', qz).textContent = ''; });
  });
  if (/^(lecture|amaliy)\d+\.html$/.test(PAGE)) store.set(`aku-v:${PAGE}`, '1');
  $$('[data-page]').forEach(c => {
    const p = c.dataset.page, best = store.get(`aku-best:${p}`), seen = store.get(`aku-v:${p}`);
    if (!best && !seen) return;
    const b = document.createElement('span'); b.className = 'done-badge notranslate';
    b.textContent = best ? `✓ ${best}%` : '✓'; b.title = A(best ? 'Test natijangiz (shu brauzerda saqlangan)' : 'Ochilgan mavzu');
    c.appendChild(b);
  });

  /* ---------- Qidiruv filtri ---------- */
  $$('input[data-filter]').forEach(inp => inp.addEventListener('input', () => {
    const norm = s => AL.toOld(s).toLowerCase().replace(/[‘’ʻ'`]/g, '');
    const v = norm(inp.value.trim()); let n = 0;
    $$(inp.dataset.filter).forEach(el => { const hit = !v || norm(el.textContent).includes(v); el.hidden = !hit; if (hit) n++; });
    const c = document.getElementById(inp.dataset.count || ''); if (c) c.textContent = A(`${n} ta natija`);
  }));

  /* ---------- Baho kalkulyatori ---------- */
  const calc = $('#grade-calc');
  if (calc) {
    const upd = () => {
      const v = k => Number($(`#${k}`, calc).value);
      const jn = v('jn-mt1') + v('jn-df') + v('jn-mt2'), on = v('on'), yn = v('yn');
      $$('output[data-for]', calc).forEach(o => { o.textContent = $(`#${o.dataset.for}`, calc).value; });
      const total = jn + on + yn, pass = jn >= 18 && on >= 12 && yn >= 30;
      const grade = !pass ? 'Qoniqarsiz (saralash bali yetmagan)' : total >= 90 ? 'A’lo (5)' : total >= 70 ? 'Yaxshi (4)' : total >= 60 ? 'Qoniqarli (3)' : 'Qoniqarsiz (2)';
      $('#calc-total').textContent = `${total} / 100`;
      $('#calc-grade').textContent = A(grade);
      $('#calc-detail').textContent = A(`JN = ${jn} / 30 (saralash 18) · ON = ${on} / 20 (saralash 12) · YaN = ${yn} / 50 (saralash 30)`);
    };
    calc.addEventListener('input', upd); upd();
  }

  /* ---------- SI uchun prompt generatori ---------- */
  $('#gen-prompt')?.addEventListener('click', () => {
    const topic = $('#p-topic').value, lvl = $('#p-level').value, role = $('#p-role').value, task = $('#p-task')?.value || 'tushuntirish';
    const T = {
      teacher: `Sen bakalavriat bosqichida "Astronomiyada kompyuter usullari" fanidan dars beruvchi tajribali dotsent-metodistsan.\nMavzu: ${topic}.\nTalabalar darajasi: ${lvl}.\nVazifa:\n1) 2 akademik soatlik (80 daqiqa) dars rejasi: kirish → nazariya → jonli kod (Jupyter) → interaktiv model → blits-so‘rov.\n2) 5 ta blits-savol va 3 ta hisoblash masalasi (javoblari, birliklari va Python tekshiruv kodi bilan).\n3) Talabalar ko‘p yo‘l qo‘yadigan 3 ta xato tushuncha va ularni tuzatish usuli.\n4) NumPy/SciPy/Astropy bilan 15 daqiqalik amaliy topshiriq va baholash mezoni.\nCheklovlar: formulalarni LaTeX’da yoz; har bir son qiymatni manba yoki hisob bilan asosla; kodda faqat ochiq kutubxonalardan foydalan; ishonching komil bo‘lmagan joyni ochiq ayt.`,
      student: {
        tushuntirish: `Sen astronomiya va ilmiy hisoblash bo‘yicha sokratik repetitorsan.\nMavzu: ${topic}. Mening darajam: ${lvl}.\nQoidalar:\n- Javobni darhol berma; avval 2–3 ta yo‘naltiruvchi savol ber.\n- Har bir formulada kattaliklar va birliklarni (SI, a.b., pk, mas) ko‘rsat.\n- Men yozgan hisob yoki kodni o‘lchamlilik, limit holatlar va sonli barqarorlik bo‘yicha tekshir.\n- Oxirida mavzu bo‘yicha 3 ta o‘z-o‘zini tekshirish savolini ber.\nMuhim: baholanadigan topshiriqni sen bilan yozmayman — faqat tushunishim uchun foydalanaman.`,
        kod: `Sen Python (NumPy, SciPy, Astropy, Matplotlib) bo‘yicha tajribali kod-taqrizchisan.\nMavzu: ${topic}. Mening darajam: ${lvl}.\nQuyida o‘zim yozgan kodni beraman. Vazifang:\n1) Xatolarni topib, nima uchun xato ekanini tushuntir (to‘g‘ri kodni darhol yozib berma).\n2) Birliklar (astropy.units), sonli aniqlik va vektorlashtirish bo‘yicha tavsiya ber.\n3) Natijani mustaqil tekshirish uchun 2 ta oddiy test (assert) taklif qil.\n4) Kod ilmiy qayta takrorlanuvchan bo‘lishi uchun nimalar kerakligini ayt (seed, versiyalar, ma’lumot manbasi).\n[KODIM:]`,
        tekshirish: `Sen astronomik hisoblarni tekshiruvchi ekspertsan.\nMavzu: ${topic}. Mening darajam: ${lvl}.\nMen olgan natijani va hisob yo‘limni yozaman. Vazifang:\n- Natija tartibini (order of magnitude) baholab, real ekanini tekshir.\n- Birliklar va formulani qadam-baqadam tekshir.\n- Natijani adabiyot yoki katalog (Gaia, SIMBAD, NASA Exoplanet Archive) qiymati bilan solishtirish yo‘lini ko‘rsat.\n- Xato bo‘lsa, qayerdaligini ko‘rsat, lekin to‘g‘ri javobni o‘zim topay.\n[NATIJAM VA HISOBIM:]`
      }
    };
    const txt = role === 'teacher' ? T.teacher : (T.student[task] || T.student.tushuntirish);
    $('#p-out').textContent = A(txt);
  });

  /* =================== OVOZ =================== */
  const synth = window.speechSynthesis;
  const BCP = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' };
  let warned = false, session = 0;
  let SPEED = +store.get('aku-speed', 1) || 1;

  function toast(msg, ms = 7000) {
    let t = $('.aku-toast'); if (!t) { t = document.createElement('div'); t.className = 'aku-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = A(msg); t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, ms);
  }
  const getVoices = () => new Promise(res => {
    if (!synth) return res([]);
    const v = synth.getVoices(); if (v.length) return res(v);
    const h = () => { synth.removeEventListener('voiceschanged', h); res(synth.getVoices()); };
    synth.addEventListener('voiceschanged', h); setTimeout(() => res(synth.getVoices()), 1500);
  });
  const rank = v => (/Natural|Online|Neural/i.test(v.name) ? 2 : 0) + (/Google|Microsoft/i.test(v.name) ? 1 : 0);
  async function pickVoice(lang) {
    const vs = await getVoices();
    const by = p => vs.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(p)).sort((a, b) => rank(b) - rank(a))[0];
    let v = by(lang); if (v) return { v, mode: 'native' };
    if (lang === 'uz') { v = by('tr'); if (v) return { v, mode: 'tr' }; }
    return { v: null, mode: 'none' };
  }
  function chunks(text) {
    const parts = text.replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]*|[.!?;:]+/g) || [];
    const out = []; let cur = '';
    parts.forEach(p => { if ((cur + p).length > 220 && cur) { out.push(cur.trim()); cur = p; } else cur += p; });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  /* ---- Formulani so'z bilan aytish (TeX → so'zlar) ---- */
  const DICT = {
    uz: { over: 'bo‘lingan', sqrt: 'kvadrat ildiz', pow: 'darajasi', sq: 'kvadrati', cube: 'kubi', eq: 'teng', approx: 'taxminan', lt: 'kichik', gt: 'katta', le: 'kichik yoki teng', ge: 'katta yoki teng', ne: 'teng emas', plus: 'plyus', minus: 'minus', times: 'ko‘paytirilgan', exp: 'eksponenta', ln: 'natural logarifm', log: 'logarifm', lg: 'o‘nli logarifm', sin: 'sinus', cos: 'kosinus', tan: 'tangens', arcsin: 'arksinus', arccos: 'arkkosinus', arctan: 'arktangens', propto: 'proporsional', to: 'intiladi', infty: 'cheksizlik', pm: 'plyus-minus', partial: 'xususiy', int: 'integral', sum: 'yig‘indi', prod: 'ko‘paytma', dots: 'va hokazo', max: 'maksimum', min: 'minimum', nabla: 'nabla', in: 'tegishli', mid: 'shart ostida', Rightarrow: 'demak', equiv: 'aynan teng', circ: 'gradus', prime: 'shtrix', odot: 'Quyosh', oplus: 'Yer', star: 'yulduz', argmax: 'argmaks', det: 'determinant', mathrm: '' },
    ru: { over: 'делённое на', sqrt: 'корень из', pow: 'в степени', sq: 'в квадрате', cube: 'в кубе', eq: 'равно', approx: 'приблизительно', lt: 'меньше', gt: 'больше', le: 'меньше или равно', ge: 'больше или равно', ne: 'не равно', plus: 'плюс', minus: 'минус', times: 'умножить на', exp: 'экспонента', ln: 'натуральный логарифм', log: 'логарифм', lg: 'десятичный логарифм', sin: 'синус', cos: 'косинус', tan: 'тангенс', arcsin: 'арксинус', arccos: 'арккосинус', arctan: 'арктангенс', propto: 'пропорционально', to: 'стремится к', infty: 'бесконечность', pm: 'плюс-минус', partial: 'частная', int: 'интеграл', sum: 'сумма', prod: 'произведение', dots: 'и так далее', max: 'максимум', min: 'минимум', nabla: 'набла', in: 'принадлежит', mid: 'при условии', Rightarrow: 'следовательно', equiv: 'тождественно', circ: 'градусов', prime: 'штрих', odot: 'Солнца', oplus: 'Земли', star: 'звезды', argmax: 'аргмакс', det: 'определитель', mathrm: '' },
    en: { over: 'over', sqrt: 'square root of', pow: 'to the power', sq: 'squared', cube: 'cubed', eq: 'equals', approx: 'approximately', lt: 'less than', gt: 'greater than', le: 'less than or equal to', ge: 'greater than or equal to', ne: 'not equal to', plus: 'plus', minus: 'minus', times: 'times', exp: 'exponential', ln: 'natural log', log: 'log', lg: 'log base ten', sin: 'sine', cos: 'cosine', tan: 'tangent', arcsin: 'arcsine', arccos: 'arccosine', arctan: 'arctangent', propto: 'is proportional to', to: 'tends to', infty: 'infinity', pm: 'plus or minus', partial: 'partial', int: 'integral', sum: 'sum', prod: 'product', dots: 'and so on', max: 'max', min: 'min', nabla: 'nabla', in: 'in', mid: 'given', Rightarrow: 'therefore', equiv: 'is identical to', circ: 'degrees', prime: 'prime', odot: 'solar', oplus: 'Earth', star: 'star', argmax: 'argmax', det: 'determinant', mathrm: '' }
  };
  const GREEK = {
    uz: { alpha: 'alfa', beta: 'beta', gamma: 'gamma', Gamma: 'gamma', delta: 'delta', Delta: 'delta', epsilon: 'epsilon', varepsilon: 'epsilon', zeta: 'dzeta', eta: 'eta', theta: 'teta', Theta: 'teta', vartheta: 'teta', kappa: 'kappa', lambda: 'lyambda', Lambda: 'lyambda', mu: 'myu', nu: 'nyu', xi: 'ksi', pi: 'pi', Pi: 'pi', varpi: 'parallaks', rho: 'ro', sigma: 'sigma', Sigma: 'sigma', tau: 'tau', phi: 'fi', varphi: 'fi', Phi: 'fi', chi: 'xi', psi: 'psi', Psi: 'psi', omega: 'omega', Omega: 'katta omega', ell: 'el', hbar: 'h chiziqli' },
    ru: { alpha: 'альфа', beta: 'бета', gamma: 'гамма', Gamma: 'гамма', delta: 'дельта', Delta: 'дельта', epsilon: 'эпсилон', varepsilon: 'эпсилон', zeta: 'дзета', eta: 'эта', theta: 'тета', Theta: 'тета', vartheta: 'тета', kappa: 'каппа', lambda: 'лямбда', Lambda: 'лямбда', mu: 'мю', nu: 'ню', xi: 'кси', pi: 'пи', Pi: 'пи', varpi: 'параллакс', rho: 'ро', sigma: 'сигма', Sigma: 'сигма', tau: 'тау', phi: 'фи', varphi: 'фи', Phi: 'фи', chi: 'хи', psi: 'пси', Psi: 'пси', omega: 'омега', Omega: 'омега', ell: 'эль', hbar: 'аш с чертой' },
    en: { alpha: 'alpha', beta: 'beta', gamma: 'gamma', Gamma: 'gamma', delta: 'delta', Delta: 'delta', epsilon: 'epsilon', varepsilon: 'epsilon', zeta: 'zeta', eta: 'eta', theta: 'theta', Theta: 'theta', vartheta: 'theta', kappa: 'kappa', lambda: 'lambda', Lambda: 'lambda', mu: 'mu', nu: 'nu', xi: 'xi', pi: 'pi', Pi: 'pi', varpi: 'parallax', rho: 'rho', sigma: 'sigma', Sigma: 'sigma', tau: 'tau', phi: 'phi', varphi: 'phi', Phi: 'phi', chi: 'chi', psi: 'psi', Psi: 'psi', omega: 'omega', Omega: 'Omega', ell: 'ell', hbar: 'h-bar' }
  };
  const TXT = { cross: 'kesib o‘tish', relax: 'relaksatsiya', side: 'sayd', const: 'konstanta', tr: 'tranzit', max: 'maksimum', min: 'minimum', kal: 'kalibrlangan', mash: 'mashina', opt: 'optimal', ayl: 'aylana', kuz: 'kuzatilgan', sin: 'sinodik', sid: 'siderik', eff: 'effektiv', bol: 'bolometrik', piks: 'piksel', pk: 'parsek', mas: 'yoy millisekundi', nm: 'nanometr', km: 'kilometr', K: 'kelvin', m: 'metr', s: 'sekund' };
  const HMS = { h: 'soat', m: 'daqiqa', s: 'sekund' };
  const spellVar = tok => (tok.match(/\d+(?:[.,]\d+)?|[A-Za-z]+/g) || [tok]).map(r => (/^[A-Za-z]{2,3}$/.test(r) ? r.split('').join(' ') : r)).join(' ');
  function tex2words(tex, lang, textMode) {
    const W = DICT[lang] || DICT.uz, G = GREEK[lang] || GREEK.uz;
    let i = 0; const s = tex.replace(/\{,\}/g, ',').replace(/\\,|\\;|\\!|\\ /g, ' ').replace(/\\left|\\right|\\big|\\Big|\\bigg|\\Bigg/g, '');
    const group = () => {
      while (s[i] === ' ') i++;
      if (s[i] === '{') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) break; } const g = s.slice(i + 1, j); i = j + 1; return g; }
      if (s[i] === '\\') { let j = i + 1; while (/[a-zA-Z]/.test(s[j] || '')) j++; const g = s.slice(i, Math.max(j, i + 2)); i = Math.max(j, i + 2); return g; }
      return s[i++] || '';
    };
    const out = []; let lim = 0; // ∑/∏/∫ chegaralari: «i teng 1 dan en gacha»
    while (i < s.length) {
      const c = s[i];
      if (c !== '_' && c !== '^' && c !== ' ' && !s.startsWith('\\limits', i)) lim = 0;
      if (c === '\\') {
        let j = i + 1; while (/[a-zA-Z]/.test(s[j] || '')) j++;
        if (j === i + 1) { i = j + 1; continue; }
        const name = s.slice(i + 1, j); i = j;
        if (/^(d|t)?frac$/.test(name)) { const a = tex2words(group(), lang), b = tex2words(group(), lang); out.push(`${a}, ${W.over} ${b},`); }
        else if (name === 'sqrt') { let n = ''; if (s[i] === '[') { const k = s.indexOf(']', i); n = s.slice(i + 1, k); i = k + 1; } out.push(`${n && lang === 'uz' ? n + '-darajali ildiz' : W.sqrt} ${tex2words(group(), lang)},`); }
        else if (/^(text|mathrm|operatorname|textbf|textit)$/.test(name)) out.push(tex2words(group(), lang, true));
        else if (/^(mathbf|mathit|boldsymbol|mathcal|vec|bm)$/.test(name)) out.push(tex2words(group(), lang));
        else if (name === 'dot' && lang === 'uz') out.push(`${tex2words(group(), lang)} ning vaqt bo‘yicha hosilasi`);
        else if (name === 'ddot' && lang === 'uz') out.push(`${tex2words(group(), lang)} ning ikkinchi hosilasi`);
        else if (name === 'hat' && lang === 'uz') out.push(`${tex2words(group(), lang)} baho`);
        else if (name === 'bar' && lang === 'uz') out.push(`o‘rtacha ${tex2words(group(), lang)}`);
        else if (/^(dot|ddot|hat|bar|tilde|overline|widehat)$/.test(name)) out.push(tex2words(group(), lang));
        else if (/^(quad|qquad|displaystyle|limits|nolimits|textstyle|,|;)$/.test(name)) { /* bo'shliq */ }
        else if (name === 'cdot' || name === 'times') out.push(W.times);
        else if (name === 'lt') out.push(W.lt); else if (name === 'gt') out.push(W.gt);
        else if (name === 'le' || name === 'leq' || name === 'leqslant') out.push(W.le);
        else if (name === 'ge' || name === 'geq' || name === 'geqslant') out.push(W.ge);
        else if (name === 'ne' || name === 'neq') out.push(W.ne);
        else if (name === 'll') out.push(W.lt); else if (name === 'gg') out.push(W.gt);
        else if (name === 'sim' || name === 'simeq' || name === 'approx') out.push(W.approx);
        else if (name === 'rightarrow' || name === 'to' || name === 'longrightarrow') out.push(W.to);
        else if (/^(ldots|cdots|dots|vdots)$/.test(name)) out.push(W.dots);
        else if (/^(langle|rangle|lfloor|rfloor|lceil|rceil|vert|Vert|lvert|rvert|lVert|rVert)$/.test(name)) out.push(' ');
        else if (W[name] !== undefined) out.push(W[name]);
        else if (G[name]) out.push(G[name]);
        else out.push(name);
        if (lang === 'uz' && /^(sum|prod|int|oint|iint)$/.test(name)) lim = name;
        continue;
      }
      if (c === '^') {
        i++; const g = group();
        if (lim) { out.push(`${tex2words(g, lang)} gacha`); lim = 0; }
        else if (g === '2') out.push(W.sq); else if (g === '3') out.push(W.cube);
        else if (g === '\\circ') out.push(W.circ);
        else if (g === '\\prime' || g === "'") out.push(W.prime);
        else if (g === '\\star' || g === '*') out.push('');
        else if (lang === 'uz' && HMS[g.replace(/\\(text|mathrm)\s*|[{}\s]/g, '')]) { const b = out.pop() || ''; out.push(`${b} ${HMS[g.replace(/\\(text|mathrm)\s*|[{}\s]/g, '')]}`); }
        else if (lang === 'uz') { const e = tex2words(g, lang); const simple = /^(minus )?[A-Za-z0-9]{1,3}$/.test(e); const b = out.pop() || ''; out.push(`${b} ning ${e}${simple ? '-darajasi' : ' darajasi,'}`); }
        else out.push(`${W.pow} ${tex2words(g, lang)}`);
        continue;
      }
      if (c === '_' && lim) { i++; const g = group(); out.push(`${tex2words(g, lang)} ${/=/.test(g) || /int/.test(lim) ? 'dan' : 'bo‘yicha'}`); continue; }
      if (c === '_') { i++; const g = group(); out.push(/^\d{2,}$/.test(g) ? g.split('').join(' ') : tex2words(g, lang)); continue; } // T_{14} → «te 1 4»
      if (c === '(' && lang === 'uz') { // qavs ichidagi ifoda: «qavs ichida …,» — ko'paytma/daraja to'g'ri eshitilishi uchun
        let d = 0, k = i; for (; k < s.length; k++) { if (s[k] === '(') d++; else if (s[k] === ')' && --d === 0) break; }
        const inner = s.slice(i + 1, k), w = tex2words(inner, lang); i = k + 1;
        out.push(/[+=<>−-]|\\(frac|cdot|times|pm|sqrt)|\//.test(inner) ? `qavs ichida ${w},` : w); continue;
      }
      if (c === '{' || c === '}') { i++; continue; }
      if (c === '=') out.push(W.eq); else if (c === '+') out.push(W.plus); else if (c === '-' || c === '−') out.push(W.minus);
      else if (c === '<') out.push(W.lt); else if (c === '>') out.push(W.gt); else if (c === '/') out.push(W.over);
      else if (c === '&' || c === '~') out.push(' ');
      else if (/[()[\]|]/.test(c)) out.push(' ');
      else if (c === "'") out.push(W.prime);
      else if (c === '!') out.push(lang === 'uz' ? 'faktorial' : lang === 'ru' ? 'факториал' : 'factorial');
      else if (c === '*') out.push(lang === 'uz' ? 'yulduz' : '');
      else if (/[A-Za-z0-9]/.test(c)) { let j = i; while (j < s.length && /[A-Za-z0-9.,]/.test(s[j])) j++; let tok = s.slice(i, j); while (/[.,]$/.test(tok)) { tok = tok.slice(0, -1); j--; } out.push(textMode ? (TXT[tok] || tok) : spellVar(tok)); i = j; continue; }
      else out.push(c);
      i++;
    }
    return out.join(' ').replace(/\s+([,.])/g, '$1').replace(/\s{2,}/g, ' ').replace(/(\d) , (\d)/g, '$1,$2').replace(/,\s*,/g, ',').trim();
  }
  function textOf(el, inner) {
    let t = '';
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) t += n.nodeValue;
      else if (n.nodeType === 1) {
        if (n.classList.contains('katex')) { const a = n.querySelector('annotation'); t += ' ' + (a ? tex2words(a.textContent, LANG) : n.textContent) + ' '; }
        else if (n.classList.contains('num') || n.classList.contains('noread')) t += '';
        else if (n.tagName === 'SUP') t += '^{' + n.textContent + '}';
        else if (n.tagName === 'SUB') t += ' ' + n.textContent + ' ';
        else if (n.tagName === 'BR') t += '. ';
        else if (!/^(BUTTON|SCRIPT|STYLE|INPUT|SELECT|CANVAS|SVG|svg|PRE)$/.test(n.tagName)) t += textOf(n, true) + (/^(P|LI|TD|TH|H2|H3|H4|DIV|DT|DD)$/.test(n.tagName) ? '. ' : '');
      }
    });
    return inner ? t : t.replace(/\s+/g, ' ').trim();
  }

  /* ---- O'zbekcha nutq uchun matnni tayyorlash (sonlar, birliklar, qisqartmalar) ---- */
  const SUPD = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  const UNIT2 = [ // murakkab birliklar (avval)
    [/km\/s\/Mpk/g, 'kilometr sekundiga megaparsekka'], [/km\/s/g, 'kilometr sekundiga'], [/m\/s²/g, 'metr sekund kvadratiga'], [/m\/s/g, 'metr sekundiga'],
    [/mas\/yil/g, 'yoy millisekundi yiliga'], [/e⁻\/piks/g, 'elektron pikselga'], [/e⁻\/s/g, 'elektron sekundiga'], [/e⁻/g, 'elektron'],
    [/W\/m²/g, 'vatt kvadrat metrga'], [/nm·K/g, 'nanometr-kelvin'], [/m·K/g, 'metr-kelvin'], [/a\.b\./g, 'astronomik birlik'], [/yo\.y\./g, 'yorug‘lik yili'],
    [/M☉/g, 'Quyosh massasi'], [/R☉/g, 'Quyosh radiusi'], [/L☉/g, 'Quyosh yorqinligi'], [/M⊕/g, 'Yer massasi'], [/R⊕/g, 'Yer radiusi'],
    [/M_J\b/g, 'Yupiter massasi'], [/R_J\b/g, 'Yupiter radiusi'], [/☉/g, ' Quyosh '], [/⊕/g, ' Yer '], [/°C/g, ' gradus Selsiy'],
    [/″/g, ' yoy sekundi'], [/′/g, ' yoy minuti'], [/°/g, ' gradus'], [/Å/g, ' angstrem'], [/ϖ/g, ' parallaks ']
  ];
  const UNIT = { AU: 'astronomik birlik', pk: 'parsek', kpk: 'kiloparsek', Mpk: 'megaparsek', pc: 'parsek', kpc: 'kiloparsek', Mpc: 'megaparsek', ly: 'yorug‘lik yili', mas: 'yoy millisekundi', mag: 'yulduz kattaligi',
    km: 'kilometr', m: 'metr', sm: 'santimetr', mm: 'millimetr', mkm: 'mikrometr', nm: 'nanometr', K: 'kelvin', kg: 'kilogramm', g: 'gramm', s: 'sekund', ms: 'millisekund', mks: 'mikrosekund', ns: 'nanosekund', min: 'daqiqa', soat: 'soat', sut: 'sutka', kun: 'kun', yil: 'yil',
    J: 'joul', W: 'vatt', Vt: 'vatt', kVt: 'kilovatt', MVt: 'megavatt', eV: 'elektron-volt', keV: 'kiloelektron-volt', Hz: 'gers', kHz: 'kilogers', MHz: 'megagers', GHz: 'gigagers', Gs: 'gers',
    bayt: 'bayt', KB: 'kilobayt', MB: 'megabayt', GB: 'gigabayt', TB: 'terabayt', PB: 'petabayt', EB: 'ekzabayt', Gbit: 'gigabit', FLOPS: 'flops', GFLOPS: 'gigaflops', TFLOPS: 'teraflops', PFLOPS: 'petaflops', EFLOPS: 'ekzaflops',
    rad: 'radian', sr: 'steradian', mln: 'million', mlrd: 'milliard', ming: 'ming', Gyr: 'milliard yil', Myr: 'million yil' };
  const DEN = ['', 'o‘ndan', 'yuzdan', 'mingdan', 'o‘n mingdan', 'yuz mingdan', 'milliondan'];
  const LET = { a: 'a', b: 'be', c: 'se', d: 'de', e: 'e', f: 'ef', g: 'ge', h: 'ha', i: 'i', j: 'je', k: 'ka', l: 'el', m: 'em', n: 'en', o: 'o', p: 'pe', q: 'qu', r: 'er', s: 'es', t: 'te', u: 'u', v: 've', w: 'dubl-ve', x: 'iks', y: 'igrek', z: 'zet' };
  const UPL = { a: 'a', b: 'be', c: 'se', d: 'de', e: 'e', f: 'ef', g: 'ge', h: 'ha', i: 'i', j: 'je', k: 'ka', l: 'el', m: 'em', n: 'en', o: 'o', p: 'pe', q: 'qu', r: 'er', s: 'es', t: 'te', u: 'u', v: 've', w: 'dubl-ve', x: 'xa', y: 'ye', z: 'ze', ya: 'ya', yu: 'yu', ch: 'che', sh: 'sha' };
  const UGR = { 'α': 'alfa', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'Δ': 'delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'teta', 'κ': 'kappa', 'λ': 'lyambda', 'μ': 'myu', 'ν': 'nyu', 'π': 'pi', 'ρ': 'ro', 'σ': 'sigma', 'Σ': 'sigma', 'τ': 'tau', 'φ': 'fi', 'Φ': 'fi', 'χ': 'xi', 'ψ': 'psi', 'ω': 'omega', 'Ω': 'katta omega', '∞': 'cheksizlik', '±': 'plyus-minus', '∝': 'proporsional', '√': 'kvadrat ildiz', '∑': 'yig‘indi', '≠': 'teng emas', '∈': 'tegishli' };
  const PRON = { Python: 'Payton', NumPy: 'Nampay', SciPy: 'Saypay', Astropy: 'Astropay', Astroquery: 'Astrokveri', Matplotlib: 'Matplotlib', Seaborn: 'Siborn', Jupyter: 'Yupiter', JupyterLab: 'Yupiter Lab', Colab: 'Kolab', Pandas: 'Pandas', pandas: 'pandas',
    'scikit-learn': 'saykit-lern', 'Scikit-Learn': 'saykit-lern', Google: 'Gugl', GitHub: 'Githab', Gaia: 'Gaya', SIMBAD: 'Simbad', VizieR: 'Vizier', emcee: 'emsi', TOPCAT: 'Topkat', Anaconda: 'Anakonda', Miniconda: 'Minikonda', conda: 'konda', PyTorch: 'Paytorch', TensorFlow: 'Tenzorflou',
    Keras: 'Keras', Numba: 'Numba', Dask: 'Dask', CUDA: 'Kuda', OpenMP: 'Open em pe', LSST: 'el-es-es-te', JWST: 'Jeyms Uebb teleskopi', Hubble: 'Xabbl', Hipparcos: 'Gipparkos', astropy: 'astropay', numpy: 'nampay', scipy: 'saypay', matplotlib: 'matplotlib',
    lightkurve: 'laytkerv', batman: 'betmen', REBOUND: 'ribaund', Manim: 'Manim', Stellarium: 'Stellarium', Linux: 'Linuks', Windows: 'Vindovs', Excel: 'Eksel', Copilot: 'Kopilot', ChatGPT: 'Chat-ji-pi-ti', Claude: 'Klod', Gemini: 'Jemini', VS: 've-es', Code: 'Kod', VOTable: 've-o jadval', TESS: 'Tess', Kepler: 'Kepler',
    SI: 'sun’iy intellekt', AT: 'axborot texnologiyalari', LLM: 'katta til modeli', SNR: 'signal-shovqin nisbati', HR: 'ha-er', 'RK4': 'er-ka to‘rt', RK2: 'er-ka ikki', RK45: 'er-ka to‘rt-besh', DS9: 'de-es to‘qqiz', NaN: 'nan', JSON: 'jeyson', HEMIS: 'Hemis', ECTS: 'e-se-te-es', sin: 'sinus', cos: 'kosinus', arcsin: 'arksinus', arctan: 'arktangens', max: 'maksimum', NASA: 'NASA', ESA: 'ESA', FITS: 'fits', SKA: 'es-ka-a', MAST: 'Mast', IRSA: 'Irsa', NED: 'Ned', HEALPix: 'xilpiks', Rubin: 'Rubin', Frontier: 'Frontir', Barnes: 'Barns', Hut: 'Xat', pk: 'parsek', kpk: 'kiloparsek', Mpk: 'megaparsek', mas: 'yoy millisekundi' };
  Object.assign(PRON, { SELECT: 'selekt', FROM: 'from', WHERE: 'ver', ORDER: 'order', GROUP: 'grup', BY: 'bay', JOIN: 'joyn', COUNT: 'kaunt', TOP: 'top', AND: 'end', LIMIT: 'limit', HAVING: 'heving', UNION: 'yunion', AS: 'ez', ON: 'on', BETWEEN: 'bituin', CONTAINS: 'konteyns', POINT: 'poynt', CIRCLE: 'serkl' }); // SQL so'zlari harflab emas, so'z bo'lib
  const KEEP = new Set(['NASA', 'ESA', 'FITS', 'Gaia', 'Kepler', 'TESS', 'Plank', 'Kepler', 'Fermi']);
  function spell(w) {
    const parts = w.match(/Ya|Yu|Ch|Sh|\d+|[A-Za-z]/g) || [];
    let out = '', prevNum = false;
    parts.forEach((x, k) => { const num = /^\d/.test(x); out += (k ? (num || prevNum ? ' ' : '-') : '') + (num ? x : UPL[x.toLowerCase()]); prevNum = num; });
    return out;
  }
  function normUz(t) {
    t = t.replace(/(\S)\u0304/g, ' o‘rtacha $1') // ϖ̄ → o'rtacha parallaks
      .replace(/[₀-₉]+/g, m => ' ' + [...m].map(c => c.charCodeAt(0) - 0x2080).join(' ') + ' ') // T₁₄ → T 1 4
      .replace(/([A-Za-zα-ωϖ])\*(?!\*)\s?(ni|ning|ga|da|dan|dagi)?(?![\wʻ‘’])/g, (m, a, sf) => `${a} yulduz${sf || ''} `); // R* → er yulduz
    t = t.replace(/(^|[^\w])2D\s*\/\s*3D(?=[^\w]|$)/g, '$1ikki va uch o‘lchamli').replace(/(^|[^\w])([23])D(?=[^\w]|$)/g, (m, p, d) => `${p}${d === '2' ? 'ikki' : 'uch'} o‘lchamli`).replace(/(^|[.!?]\s+)(ikki|uch) o‘lchamli/g, (m, p, w) => `${p}${w[0].toUpperCase()}${w.slice(1)} o‘lchamli`);
    UNIT2.forEach(([re, w]) => { t = t.replace(re, ' ' + w + ' '); });
    t = t.replace(/\(\s*(?:\.\.\.|…)\s*,\s*/g, '(').replace(/([A-Za-z]{2,})_(?=[A-Za-z]{2,})/g, '$1 '); // train_test_split(..., x) → train test split(x)
    t = t.replace(/([^\s_])\s*_([A-Za-z0-9α-ωΑ-Ω]{1,3})(?![A-Za-z0-9_])/g, '$1 $2'); // χ²_ν, M_G
    t = t.replace(/([A-Za-z‘’'ʻ][A-Za-z0-9‘’'ʻ]+)\s*\/\s*(?=[A-Za-z‘’'ʻ][A-Za-z0-9‘’'ʻ]+)/g, '$1 yoki ').replace(/([A-Za-z‘’])–([A-Za-z])/g, '$1-$2');
    t = t.replace(/[αβγδΔεηθκλμνπρσΣτφΦχψωΩ∞±∝√∑≠∈]/g, c => ' ' + UGR[c] + ' ');
    let s = ' ' + t.replace(/^\s*\d+(\.\d+)+\.?\s+/, '') + ' ';
    s = s.replace(/scikit-learn|Scikit-Learn/g, 'saykit-lern').replace(/\b[A-Za-z][A-Za-z0-9]*\b/g, w => {
      if (PRON[w] !== undefined) return PRON[w];
      const m = w.match(/^([A-Za-z][A-Za-z0-9]*?)(da|dan|dagi|ni|ning|ga|lar|larda|larni|lari|larining|ning)$/);
      return m && PRON[m[1]] !== undefined && m[1].length > 1 ? PRON[m[1]] + m[2] : w;
    });
    s = s.replace(/\(\s*[–−-]\s*\)/g, '(manfiy)').replace(/\(\s*\+\s*\)/g, '(musbat)').replace(/(^|[\s(=;,])[−–-](\d)/g, '$1minus $2').replace(/−/g, ' minus ');
    s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, m => '^{' + [...m].map(c => SUPD[c]).join('') + '}').replace(/\s+\^\{/g, '^{');
    s = s.replace(/(\d)\s*[·×]\s*10\^\{(-?)(\d+)\}/g, (m, d, mn, e) => `${d} ko‘paytirilgan 10 ning ${mn ? 'minus ' : ''}${e}-darajasi`);
    s = s.replace(/(^|[\s(])10\^\{(-?)(\d+)\}/g, (m, p, mn, e) => `${p}10 ning ${mn ? 'minus ' : ''}${e}-darajasi`);
    s = s.replace(/(\d|darajasi)(\s*)([A-Za-z]{1,6})(?=[\s.,;:)\/]|$)/g, (m, d, sp, u) => UNIT[u] && (u.length > 1 || (sp && (u === 'K' || u === 's'))) ? `${d} ${UNIT[u]}` : m);
    s = s.replace(/([^\s·×]+)\^\{2\}/g, '$1 kvadrat').replace(/([^\s·×]+)\^\{3\}/g, '$1 kub');
    s = s.replace(/([^\s·×]+)\^\{(-?)(\d+)\}/g, (m, b, mn, e) => `${b} ning ${mn ? 'minus ' : ''}${e}-darajasi`);
    s = s.replace(/(\d)\s*[·×]\s*(\d)/g, '$1 ko‘paytirilgan $2').replace(/(\d)\s*×(?=\s|$)/g, '$1 marta').replace(/\s*[·×]\s*/g, ' ko‘paytirilgan ');
    s = s.replace(/(^|[\s(=;,\/])\+(?=\d)/g, '$1plyus ').replace(/\s\+\s/g, ' plyus ').replace(/(\d)\s*…\s*(\d)/g, '$1 dan $2 gacha').replace(/…/g, ' ');
    s = s.replace(/(\d)\s*%/g, '$1 foiz');
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*[–—]\s*(\d+(?:[.,]\d+)?)/g, '$1 dan $2 gacha');
    const dec = (m, a, b) => (b.length < DEN.length ? `${a} butun ${DEN[b.length]} ${parseInt(b, 10)}` : /^0+$/.test(b) ? a : `${a} butun ${b.split('').join(' ')}`);
    s = s.replace(/(\d+),(\d+)/g, dec);
    s = s.replace(/(\d+)\.(\d+)(?!\.)/g, dec);
    s = s.replace(/\s*\/\s*/g, ' bo‘lingan ').replace(/\s*=\s*/g, ' teng ').replace(/\s*≈\s*/g, ' taxminan ').replace(/\s*~\s*(?=\d)/g, ' taxminan ').replace(/\s*[→⇒]\s*/g, ', keyin ').replace(/\s*≤\s*/g, ' kichik yoki teng ').replace(/\s*≥\s*/g, ' katta yoki teng ').replace(/\s*<\s*/g, ' kichik ').replace(/\s*>\s*/g, ' katta ');
    const low = new Set((s.match(/(?:^|[\s(,–-])[a-z](?=[\s),.;:–-]|$)/g) || []).map(x => x.slice(-1)));
    s = s.replace(/(^|[\s(,–«“"-])([A-Za-z][A-Za-z0-9]{0,6})(?=[\s),.;:–-]|$)/g, (m, p, w) => {
      if (w.length === 1 && !/[uoUO]/.test(w)) return p + (/[A-Z]/.test(w) && low.has(w.toLowerCase()) ? 'katta ' : '') + LET[w.toLowerCase()]; // M va m farqlanadi
      if (/^[a-zA-Z]\d$/.test(w)) return p + LET[w[0].toLowerCase()] + ' ' + w[1];
      if (KEEP.has(w)) return m;
      const sf = w.match(/^((?:[A-Z]|Ya|Yu|Ch|Sh){2,})(ning|ni|da|dan|dagi|ga|lar|larda|lari|larini|larni|lardan|i|idan|ining|ini|ida)$/);
      if (sf && !KEEP.has(sf[1])) return p + spell(sf[1]) + '-' + sf[2];
      if (sf) return m;
      if (/^(?:[A-Z]|Ya|Yu|Ch|Sh)(?:[A-Z]|Ya|Yu|Ch|Sh|\d)+$/.test(w)) return p + spell(w);
      return m;
    });
    s = s.replace(/texnologiyalari ning/g, 'texnologiyalarining').replace(/teleskopi teleskopi/g, 'teleskopi').replace(/(qavs ichida )+/g, 'qavs ichida ').replace(/,\s*([;:.!?])/g, '$1').replace(/\s*[—–]\s*/g, ', ').replace(/[«»“”"]/g, '').replace(/\s+([,.;:!?])/g, '$1').replace(/([,.;:])\1+/g, '$1').replace(/\.\s*\./g, '.').replace(/,\s*\./g, '.').replace(/\s{2,}/g, ' ');
    return s.trim();
  }
  function h32(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
  const uzSpeech = t => normUz(AL.toOld(t));

  /* ---- Oldindan tayyorlangan o'zbekcha neyron ovoz (MP3) ---- */
  const TTS = { base: 'audio/uz/', set: null, el: null, bi: -1 };
  const ttsReady = (LANG === 'uz' && window.fetch && location.protocol !== 'file:'
    ? fetch(TTS.base + 'manifest.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
    : Promise.resolve({})).then(j => { TTS.set = new Set(j.files || []); });
  async function mp3For(text) { if (LANG !== 'uz') return null; await ttsReady; const k = h32(text); return TTS.set.has(k) ? `${TTS.base}${k}.mp3` : null; }
  function audioEl() { if (!TTS.el) { TTS.el = new Audio(); TTS.el.preload = 'auto'; } return TTS.el; }
  const prefetch = url => { if (url && window.fetch) fetch(url).catch(() => {}); };
  function playMp3(url, sid, resume) {
    const a = audioEl();
    return new Promise(res => {
      let fin = false; const done = r => { if (fin) return; fin = true; clearInterval(h); a.onended = a.onerror = null; res(r); };
      if (!resume || !a.src.endsWith(url)) { a.src = url; a.currentTime = 0; }
      a.playbackRate = SPEED; a.onended = () => done('end'); a.onerror = () => done('err');
      const h = setInterval(() => { if (sid !== session) { a.pause(); done('stop'); } }, 100);
      const p = a.play(); if (p && p.catch) p.catch(() => done('err'));
    });
  }
  function audioStop() { if (TTS.el) TTS.el.pause(); TTS.bi = -1; }
  // Blokning o'z tili (masalan, ruscha annotatsiya: <p lang="ru">) — o'sha tildagi ovoz bilan o'qiladi
  const blockLang = el => { const l = el.closest('[lang]'); return l && l !== document.documentElement ? l.getAttribute('lang').slice(0, 2).toLowerCase() : LANG; };
  const speechOf = (t, l) => (l === 'uz' ? uzSpeech(t) : t.replace(/[«»“”"]/g, '').replace(/\s+/g, ' ').trim());
  async function sayChunk(text, v, mode, sid, lang = LANG) {
    if (sid !== session) return;
    if (!synth || (!v && !(synth.getVoices() || []).length)) { await sleepR(Math.min(text.length * 60, 12000) / SPEED, sid); return; }
    await new Promise(res => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = v ? v.lang : (mode === 'tr' ? 'tr-TR' : BCP[lang] || BCP[LANG]); if (v) u.voice = v;
      u.rate = (lang === 'uz' ? 0.95 : 1) * SPEED;
      const guard = setTimeout(res, 30000 + text.length * 120);
      u.onend = u.onerror = () => { clearTimeout(guard); res(); };
      synth.speak(u);
    });
  }
  const sleepR = (ms, sid) => new Promise(r => { const t0 = Date.now(); const h = setInterval(() => { if (sid !== session || Date.now() - t0 >= ms) { clearInterval(h); r(); } }, 100); });
  async function speak(text, sid) {
    if (LANG === 'uz') { const url = await mp3For(uzSpeech(text)); if (sid !== session) return; if (url && (await playMp3(url, sid)) !== 'err') return 'mp3'; }
    if (!synth) { toast('Bu brauzer ovozli o‘qishni qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’dan foydalaning.'); return; }
    const { v, mode } = await pickVoice(LANG);
    warnVoice(mode);
    const say = LANG === 'uz' ? uzSpeech(text) : text;
    for (const c of chunks(say)) { if (sid !== session) return; await sayChunk(c, v, mode, sid); }
  }
  function warnVoice(mode) {
    if (LANG !== 'uz' || mode === 'native' || warned || (TTS.set && TTS.set.size)) return;
    warned = true;
    toast(mode === 'tr' ? 'Qurilmada o‘zbekcha ovoz topilmadi — vaqtincha turkcha ovoz ishlatilmoqda. O‘zbekcha tabiiy ovozlar (Madina, Sardor) Microsoft Edge brauzerida mavjud.' : 'Qurilmada o‘zbekcha ovoz topilmadi. Microsoft Edge brauzerida o‘zbekcha tabiiy ovozlar (Madina, Sardor) mavjud.', 11000);
  }

  // Ovoz matnlarini yig'ish (tools/tts_extract.py va GitHub Actions uchun)
  window.AKU_TTS = {
    h32, normUz, tex2words,
    items() {
      const out = [], seen = new Set();
      const add = (t, l = 'uz') => { const s = speechOf(t, l); if (s.replace(/[^A-Za-z0-9‘’'\u0400-\u04FF]/g, '').length > 1) { const h = h32(s); if (!seen.has(h)) { seen.add(h); out.push(l === 'uz' ? { h, t: s } : { h, t: s, l }); } } };
      if (RD.btn) collectBlocks(true).forEach(el => add(textOf(el), blockLang(el)));
      $$('.tour-steps li').forEach(li => add(textOf(li)));
      if ($$('.tour-steps').length) add(FIN);
      return out;
    }
  };

  /* ---- Sahifani o'qish: pauza, davom, oldingi/keyingi, tezlik, istalgan joydan boshlash ---- */
  const ICON = {
    prev: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>'
  };
  const RD = { blocks: [], bi: 0, ci: 0, state: 'idle', btn: $('.voice-btn[data-read]'), bar: null, chip: null };
  function collectBlocks(all) { // all: yopiq <details> (yechimlar) ichini ham — MP3 oldindan tayyor bo'lishi uchun
    const b = RD.btn; if (!b) return [];
    const secs = (b.dataset.read || '').split(',').map(id => document.getElementById(id.trim())).filter(Boolean);
    const title = $('.page-hero h1'); const out = title ? [title] : [];
    secs.forEach(sec => $$('h2, h3, h4, p, li, tr, .katex-display', sec).forEach(el => {
      if (el.closest('.sim-box,.quiz,.prompt-box,.tour-bar,.tour-cap,.vh,.code-wrap,.noread') || (!all && el.closest('details:not([open])'))) return;
      if (el.matches('.katex-display') && el.closest('p,li,td')) return;
      if (el.matches('p,li,h3,h4') && el.parentElement.closest('li,td')) return;
      if (el.matches('tr') && el.querySelector('th')) return;
      if (!textOf(el).replace(/[^A-Za-z0-9ÖöĞğŞşÇç‘’'\u0400-\u04FF]/g, '').length) return;
      out.push(el);
    }));
    return out;
  }
  function heroLabel() {
    const sp = RD.btn && $('span', RD.btn); if (!sp) return;
    sp.textContent = A(RD.state === 'playing' ? 'Pauza' : RD.state === 'paused' ? 'Davom etish' : (RD.btn.dataset.label || 'Tinglash'));
    RD.btn.classList.toggle('on', RD.state === 'playing');
  }
  function ensureBar() {
    if (RD.bar) return RD.bar;
    const bar = document.createElement('div'); bar.className = 'aku-player notranslate'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', A('Ovozli o‘qish boshqaruvi')); bar.setAttribute('translate', 'no');
    bar.innerHTML = `<button type="button" data-p="prev" title="${A('Oldingi xatboshi')}" aria-label="${A('Oldingi xatboshi')}">${ICON.prev}</button>`
      + `<button type="button" data-p="toggle" class="main" title="${A('Pauza / davom etish')}" aria-label="${A('Pauza / davom etish')}">${ICON.pause}</button>`
      + `<button type="button" data-p="next" title="${A('Keyingi xatboshi')}" aria-label="${A('Keyingi xatboshi')}">${ICON.next}</button>`
      + `<button type="button" data-p="stop" title="${A('To‘xtatish')}" aria-label="${A('To‘xtatish')}">${ICON.stop}</button>`
      + `<button type="button" data-p="speed" class="speed" title="${A('O‘qish tezligi')}" aria-label="${A('O‘qish tezligi')}">${SPEED}×</button>`
      + `<span class="info"><b class="pos"></b><span class="hint">${A('Istalgan xatboshini bosing — o‘sha joydan o‘qiladi')}</span></span>`;
    bar.addEventListener('click', e => {
      const k = e.target.closest('[data-p]')?.dataset.p; if (!k) return;
      if (k === 'toggle') (RD.state === 'playing' ? readerPause() : readLoop());
      else if (k === 'prev') readerJump(RD.bi - 1);
      else if (k === 'next') readerJump(RD.bi + 1);
      else if (k === 'stop') readerStop();
      else if (k === 'speed') { const L = [0.8, 1, 1.15, 1.3, 1.5]; SPEED = L[(L.indexOf(SPEED) + 1) % L.length]; store.set('aku-speed', String(SPEED)); $('[data-p="speed"]', bar).textContent = `${SPEED}×`; if (TTS.el) TTS.el.playbackRate = SPEED; }
    });
    document.body.appendChild(bar); RD.bar = bar; return bar;
  }
  function updateBar() {
    const bar = ensureBar(); bar.hidden = RD.state === 'idle';
    $('[data-p="toggle"]', bar).innerHTML = RD.state === 'playing' ? ICON.pause : ICON.play;
    $('.pos', bar).textContent = RD.blocks.length ? `${Math.min(RD.bi + 1, RD.blocks.length)} / ${RD.blocks.length}` : '';
    document.body.classList.toggle('has-player', RD.state !== 'idle');
    heroLabel();
  }
  function mark(el) { $$('.reading').forEach(e => e.classList.remove('reading')); if (el) { el.classList.add('reading'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  async function readLoop() {
    if (!synth && LANG !== 'uz') { toast('Bu brauzer ovozli o‘qishni qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’dan foydalaning.'); return; }
    if (!RD.blocks.length) RD.blocks = collectBlocks();
    if (RD.bi >= RD.blocks.length) { RD.bi = 0; RD.ci = 0; }
    session++; synth?.cancel(); const sid = session;
    RD.state = 'playing'; updateBar();
    const { v, mode } = await pickVoice(LANG);
    await ttsReady; warnVoice(mode);
    while (RD.bi < RD.blocks.length) {
      if (sid !== session) return;
      const el = RD.blocks[RD.bi]; mark(el); updateBar();
      const raw = textOf(el), bl = blockLang(el), say = speechOf(raw, bl);
      if (LANG === 'uz') {
        const url = await mp3For(say);
        if (sid !== session) return;
        if (url) {
          const nx = RD.blocks[RD.bi + 1]; if (nx) mp3For(speechOf(textOf(nx), blockLang(nx))).then(prefetch);
          const r = await playMp3(url, sid, TTS.bi === RD.bi); TTS.bi = RD.bi;
          if (sid !== session) return;
          if (r !== 'err') { RD.ci = 0; RD.bi++; TTS.bi = -1; continue; }
        }
      }
      const cs = chunks(bl === 'uz' ? say : raw);
      const lv = bl === LANG ? { v, mode } : await pickVoice(bl);
      for (; RD.ci < cs.length; RD.ci++) { if (sid !== session) return; await sayChunk(cs[RD.ci], lv.v, lv.mode, sid, bl); }
      if (sid !== session) return;
      RD.ci = 0; RD.bi++;
    }
    readerStop();
  }
  function readerPause() { if (RD.state !== 'playing') return; const keep = TTS.bi; session++; synth?.cancel(); TTS.el?.pause(); RD.state = 'paused'; TTS.bi = keep; updateBar(); }
  function readerJump(i) {
    if (!RD.blocks.length) RD.blocks = collectBlocks();
    RD.bi = Math.max(0, Math.min(i, RD.blocks.length - 1)); RD.ci = 0; TTS.bi = -1;
    if (RD.state === 'paused') { mark(RD.blocks[RD.bi]); updateBar(); return; }
    readLoop();
  }
  function readerStop() { session++; synth?.cancel(); audioStop(); RD.state = 'idle'; RD.bi = 0; RD.ci = 0; mark(null); updateBar(); }
  function stopAll() {
    session++; synth?.cancel(); audioStop();
    if (RD.state !== 'idle') { RD.state = 'idle'; RD.bi = 0; RD.ci = 0; if (RD.bar) RD.bar.hidden = true; document.body.classList.remove('has-player'); heroLabel(); }
    $$('.reading').forEach(e => e.classList.remove('reading'));
    $$('[data-tour].on,[data-tour3d].on').forEach(b => { b.classList.remove('on'); const s = $('span', b); if (s && b.dataset.label) s.textContent = b.dataset.label; });
    $$('.sim-box.touring').forEach(b => b.classList.remove('touring'));
  }

  if (RD.btn) {
    RD.btn.dataset.label = $('span', RD.btn)?.textContent || '';
    RD.btn.addEventListener('click', () => {
      if (RD.state === 'playing') readerPause();
      else if (RD.state === 'paused') readLoop();
      else { stopAll(); RD.blocks = collectBlocks(); RD.bi = 0; RD.ci = 0; readLoop(); }
    });
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'aku-here notranslate'; chip.hidden = true;
    chip.innerHTML = `${ICON.play}<span>${A('Shu yerdan o‘qish')}</span>`; document.body.appendChild(chip); RD.chip = chip;
    let target = -1;
    document.addEventListener('click', e => {
      if (e.target.closest('.aku-here,.aku-player')) return;
      chip.hidden = true;
      if (e.target.closest('a,button,input,select,label,summary,textarea,.sim-box,.quiz,.code-wrap')) return;
      if (String(window.getSelection?.() || '').length > 2) return;
      if (!RD.blocks.length) RD.blocks = collectBlocks();
      const el = e.target.closest('h1, h2, h3, h4, p, li, tr, .katex-display');
      let i = el ? RD.blocks.indexOf(el) : -1;
      if (i < 0 && el) i = RD.blocks.findIndex(b => b.contains(el) || el.contains(b));
      if (i < 0) return;
      target = i;
      const r = RD.blocks[i].getBoundingClientRect();
      chip.style.top = `${window.scrollY + r.top - 40}px`;
      chip.style.left = `${Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - 200))}px`;
      chip.hidden = false;
    });
    chip.addEventListener('click', () => {
      chip.hidden = true; if (target < 0) return;
      if (RD.state === 'idle') { stopAll(); RD.blocks = collectBlocks(); }
      RD.bi = target; RD.ci = 0; TTS.bi = -1; readLoop();
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && RD.state !== 'idle') readerStop(); });
    // Elektron doska uchun o'ng tomonda qotirilgan nusxa tugma
    const dock = document.createElement('button'); dock.type = 'button'; dock.className = 'voice-btn voice-dock notranslate'; dock.setAttribute('translate', 'no');
    const sync = () => { dock.innerHTML = RD.btn.innerHTML; dock.classList.toggle('on', RD.btn.classList.contains('on')); dock.title = ($('span', RD.btn)?.textContent || '').trim(); dock.setAttribute('aria-label', dock.title); };
    sync(); new MutationObserver(sync).observe(RD.btn, { attributes: true, childList: true, subtree: true, characterData: true });
    dock.addEventListener('click', e => { e.stopPropagation(); RD.btn.click(); });
    document.body.appendChild(dock);
  }

  /* ---- Modellarning ovozli avtomatik namoyishi ---- */
  const FIN = 'Namoyish tugadi. Endi parametrlarni o‘zingiz o‘zgartirib ko‘ring — natijalar darhol yangilanadi.';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function animateTo(box, set, ms = 1100) {
    await animateVals(box, set, ms);
    Object.entries(set).filter(([k]) => k === '_click').forEach(([, v]) => [].concat(v).forEach(a => box.querySelector(`[data-act="${a}"]`)?.click()));
  }
  function animateVals(box, set, ms) {
    const jobs = Object.entries(set).filter(([k]) => k !== '_click').map(([k, v]) => {
      const el = box.querySelector(`[data-k="${k}"]`); if (!el) return null;
      if (el.tagName === 'SELECT') { el.selectedIndex = +String(v).replace('#', ''); el.dispatchEvent(new Event('change', { bubbles: true })); return null; }
      if (el.type === 'checkbox') { el.checked = !!v; el.dispatchEvent(new Event('change', { bubbles: true })); return null; }
      return { el, from: +el.value, to: +v };
    }).filter(Boolean);
    if (!jobs.length) return Promise.resolve();
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        jobs.forEach(j => { j.el.value = j.from + (j.to - j.from) * e; j.el.dispatchEvent(new Event('input', { bubbles: true })); });
        if (p < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  }
  $$('[data-tour]').forEach(b => {
    b.dataset.label = $('span', b)?.textContent || '';
    b.addEventListener('click', async () => {
      if (b.classList.contains('on')) { stopAll(); return; }
      stopAll(); const sid = session;
      const wrap = b.closest('.sim-wrap'), box = $('.sim-box', wrap), cap = $('.tour-cap', wrap), list = document.getElementById(b.dataset.tour);
      if (!box || !list) return;
      b.classList.add('on'); box.classList.add('touring'); const sp = $('span', b); if (sp) sp.textContent = A('To‘xtatish');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' }); await sleep(500);
      for (const li of $$('li', list)) {
        if (sid !== session) return;
        let set = {}; try { set = JSON.parse(li.dataset.set || '{}'); } catch (e) { /* noto'g'ri qadam */ }
        await animateTo(box, set);
        const t = textOf(li); cap.textContent = li.textContent.trim();
        const ro = $('.readout', box); ro?.classList.add('reading');
        const t0 = performance.now(); const how = await speak(t, sid);
        const need = t.length * 55 / SPEED - (performance.now() - t0);
        if (how !== 'mp3' && need > 0 && sid === session && !synth?.speaking) await sleep(Math.min(need, 9000));
        ro?.classList.remove('reading'); await sleep(450);
      }
      if (sid === session) { const fin = A(FIN); cap.textContent = fin; await speak(fin, sid); if (sid === session) { stopAll(); cap.textContent = fin; } }
    });
  });
  /* ---- 3D modellar (model-*.html, iframe) ovozli namoyishi: har bir qadam (li[data-cmd]) iframe'ga buyruq yuboradi
     (sahna, parametrlar, tugma), so'ng izoh ovoz bilan o'qiladi. Model faqat shu sayt manbasidan buyruq qabul qiladi. */
  const ORIGIN = location.origin === 'null' ? '*' : location.origin;
  function ready3d(frame, sid) {
    return new Promise(res => {
      let fin = false; const t0 = Date.now();
      const on = e => { if (e.source === frame.contentWindow && e.data && e.data.k3d === 'ready') done(true); };
      const done = v => { if (fin) return; fin = true; clearInterval(h); window.removeEventListener('message', on); res(v); };
      window.addEventListener('message', on);
      const h = setInterval(() => {
        if (sid !== session) return done(false);
        if (Date.now() - t0 > 25000) return done(false);
        try { frame.contentWindow?.postMessage({ k3d: 'ping' }, ORIGIN); } catch (e) { /* hali yuklanmagan */ }
      }, 400);
    });
  }
  $$('[data-tour3d]').forEach(b => {
    b.dataset.label = $('span', b)?.textContent || '';
    b.addEventListener('click', async () => {
      if (b.classList.contains('on')) { stopAll(); return; }
      stopAll(); const sid = session;
      const box = b.closest('.sim3d'), frame = box && $('iframe', box), cap = box && $('.tour-cap', box), list = document.getElementById(b.dataset.tour3d);
      if (!frame || !cap || !list) return;
      b.classList.add('on'); const sp = $('span', b); if (sp) sp.textContent = A('To‘xtatish');
      frame.loading = 'eager';
      ($('.sim3d-stage', box) || frame).scrollIntoView({ behavior: 'smooth', block: 'center' });
      cap.textContent = A('3D model yuklanmoqda…');
      const ok = await ready3d(frame, sid);
      if (sid !== session) return;
      if (!ok) { stopAll(); cap.textContent = A('3D model yuklanmadi. Sahifani yangilang yoki brauzeringiz WebGL’ni qo‘llab-quvvatlashini tekshiring.'); return; }
      for (const li of $$('li', list)) {
        if (sid !== session) return;
        let cmd = {}; try { cmd = JSON.parse(li.dataset.cmd || '{}'); } catch (e) { /* noto'g'ri qadam */ }
        try { frame.contentWindow.postMessage(Object.assign({ k3d: 1 }, cmd), ORIGIN); } catch (e) { /* iframe yopilgan */ }
        cap.textContent = li.textContent.trim();
        await sleep(1300);
        if (sid !== session) return;
        const t = textOf(li), t0 = performance.now(), how = await speak(t, sid);
        const need = t.length * 55 / SPEED - (performance.now() - t0);
        if (how !== 'mp3' && need > 0 && sid === session && !synth?.speaking) await sleep(Math.min(need, 9000));
        await sleep(450);
      }
      if (sid === session) { const fin = A(FIN); cap.textContent = fin; await speak(fin, sid); if (sid === session) { stopAll(); cap.textContent = fin; } }
    });
  });
  window.addEventListener('pagehide', () => { synth?.cancel(); TTS.el?.pause(); });
  if (synth) getVoices();
})();
