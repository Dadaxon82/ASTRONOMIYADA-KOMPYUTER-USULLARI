/* O'zbek lotin alifbosi: yangi (Ö, Ğ, Ş, Ç) va 1995-yilgi (O‘, G‘, Sh, Ch) shakllar orasida o'tkazish.
   AKU_ALIF.A(s)     — dinamik matnni joriy alifboga moslaydi (yangi alifbo yoki eski).
   AKU_ALIF.toOld(s) — yangi → eski (Google Translate, o'zbekcha ovoz va «O‘/G‘» rejimi uchun).
   AKU_ALIF.toNew(s) — eski → yangi. Inglizcha so'zlar istisno ro'yxati gen/alifbo.py bilan bir xil. */
(() => {
  const EXC = new Set(['push', 'pull', 'touch', 'match', 'batch', 'watch', 'fresh', 'english', 'chip', 'cache', 'chrome', 'chat', 'chatgpt', 'shift',
    'bench', 'search', 'switch', 'patch', 'branch', 'each', 'hash', 'bash', 'shell', 'check', 'chart', 'child', 'tech', 'much', 'such', 'which',
    'machine', 'shared', 'fetch', 'chunk', 'chunks', 'scheme', 'schema', 'school', 'scholar', 'chandra', 'cheops', 'mesh', 'flash', 'shape',
    'show', 'share', 'sharp', 'schwarzschild', 'chebyshev', 'cholesky', 'church', 'charge', 'charged', 'coach', 'reach', 'speech', 'synthesis',
    'speechsynthesis', 'shapley', 'chaos', 'chain', 'chains', 'checkpoint', 'kochanek', 'harrison', 'archive', 'archives', 'research', 'scheduler',
    'publish', 'dashboard', 'sharma', 'lightcurve', 'chisq', 'chi2', 'chi', 'fish', 'english', 'shot', 'shots', 'christian', 'marshall',
    'bachelor', 'macho', 'echo', 'teach', 'teaching', 'technical', 'technology', 'mechanics', 'chemistry', 'physics', 'astrophysics', 'shield',
    'schmidt', 'michelson', 'mitchell', 'bosch', 'sachs', 'zach', 'ochsenbein', 'ivezich', 'mischa', 'sheet', 'datasheet', 'snapshot',
    'reshape', 'shuffle', 'shuffled', 'shading', 'shade', 'shadow', 'fishing', 'washington', 'schuster', 'chicago', 'stochastic', 'epoch',
    'epochs', 'attach', 'catch', 'launch', 'sketch', 'stretch', 'mismatch', 'matching', 'matched', 'searching', 'sharing', 'showing', 'shows',
    'checking', 'checks', 'checked', 'sharex', 'sharey', 'zshow', 'ashes', 'crash', 'crashes', 'pushing', 'brush', 'smooth', 'charts']);
  const WORD = /[A-Za-zÀ-ž‘ʻ’'`]+/g;
  const toNew = s => String(s).replace(WORD, w => {
    if (EXC.has(w.toLowerCase().replace(/[‘ʻ’'`]/g, ''))) return w;
    return w.replace(/([oOgG])[‘ʻ'`]/g, (m, c) => ({ o: 'ö', O: 'Ö', g: 'ğ', G: 'Ğ' })[c])
      .replace(/SH/g, 'Ş').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş')
      .replace(/CH/g, 'Ç').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç');
  });
  const toOld = s => String(s).replace(/Ö/g, 'O‘').replace(/ö/g, 'o‘').replace(/Ğ/g, 'G‘').replace(/ğ/g, 'g‘')
    .replace(/Ş(?=[A-ZÇŞÖĞ])/g, 'SH').replace(/Ş/g, 'Sh').replace(/ş/g, 'sh')
    .replace(/Ç(?=[A-ZÇŞÖĞ])/g, 'CH').replace(/Ç/g, 'Ch').replace(/ç/g, 'ch');
  const old = () => document.documentElement.classList.contains('alif-old');
  window.AKU_ALIF = { toNew, toOld, EXC, A: s => (old() ? String(s) : toNew(s)) };
})();
