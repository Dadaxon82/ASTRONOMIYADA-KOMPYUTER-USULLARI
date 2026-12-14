"""Elektron darslik sahifalarini yaratadi.

Ishlatish (repozitoriya ildizida):  python gen/build.py
Natija: index.html, annotatsiya.html, lecture1..15.html, amaliy1..15.html, mustaqil.html, baholash.html,
oqituvchi.html, glossariy.html, vositalar.html, 404.html, eski manzillar uchun yo'naltirish sahifalari va notebooks/*.ipynb.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import common as C  # noqa: E402
from common import (SITE, TN, LECTURES, AMALIY, MODEL_NAMES, MODEL_PAGE, MODEL_DATA, LIT, esc, page, hero, sec, doc, pager,  # noqa: E402
                    chips, tn_chips, chip, callout, example, code, quiz, model, table, lit_list, jsonld_lr, strip_tags, ai_html)
from alifbo import convert_html  # noqa: E402

ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
OUT = {}


MATH = re.compile(r'\\\(.*?\\\)|\$\$.*?\$\$', re.S)


def write(name, html):
    html = convert_html(html, new=(C.ALIFBO == 'yangi'))
    # formulalardagi '<' — haqiqiy HTML uchun &lt; (KaTeX matnni o'qiydi, natija o'zgarmaydi)
    if name != '404.html' and 'rel="canonical"' not in html:
        url = SITE['url'] + name
        ld = ''
        if 'ld+json' not in html:  # umumiy sahifalar: WebPage, kurs qismi sifatida
            t = re.search(r'<title>(.*?)</title>', html).group(1)
            ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebPage", "name": t, "url": url, "inLanguage": "uz",
                                                                       "license": "https://creativecommons.org/licenses/by-sa/4.0/",
                                                                       "isPartOf": {"@type": "Course", "name": SITE['title'], "courseCode": SITE['code']}}, ensure_ascii=False) + '</script>\n'
        html = html.replace('</head>', f'<link rel="canonical" href="{url}">\n{ld}</head>', 1)
    html = MATH.sub(lambda m: m.group(0).replace('<', '&lt;') if '</' not in m.group(0) else m.group(0), html)
    (ROOT / name).write_text(html, encoding='utf-8')
    OUT[name] = len(html)


def load_lectures():
    out = {}
    for mod in ('lec_a', 'lec_b', 'lec_c'):
        try:
            m = __import__(mod)
        except ModuleNotFoundError:
            continue
        for L in getattr(m, 'LECTURES_' + mod[-1].upper()):
            out[L['n']] = L
    return out


def data_for(keys):
    return [MODEL_DATA[k] for k in keys if k in MODEL_DATA]


def teacher_plan(L, mname):
    """Mavzuga xos 80 daqiqalik reja: bosqichlar ma'ruzaning o'z mazmunidan olinadi."""
    plan = '; '.join(strip_tags(p) for p in L['plan'][:3])
    return [("0–8", "Kirish", f"Blits-so'rov (9-bo'lim): «{strip_tags(L['blitz'][0])}» — talabalarning dastlabki tasavvurini aniqlash"),
            ("8–33", "Nazariya", f"3-bo'lim, doskada: {plan}"),
            ("33–43", "Ishlangan misol", f"4-bo'lim: «{strip_tags(L['example']['title']).split(': ', 1)[-1]}» — talabalar avval natijani taxmin qiladi, so'ng birga yechiladi"),
            ("43–53", "Jonli kod", f"4-bo'lim: «{strip_tags(L['code'].get('title', 'kod'))}» — «Ishga tushirish» yoki Colab, natijani misol javobi bilan solishtirish"),
            ("53–63", "Model", f"5-bo'lim: «{mname}» — {strip_tags(L['model_tasks'][0])}"),
            ("63–70", "SI topshirig'i", "6-bo'lim: promptni proyektorda ko'rsatish, SI javobini tekshirish ro'yxati bo'yicha birga baholash"),
            ("70–80", "Yakun", f"Nazorat testi (8-bo'lim, 10 savol), tipik xato: «{strip_tags(L['mistakes'][0][0]).strip('«»')}», A{L['n']} amaliyotiga topshiriq")]


def mistakes_html(ms):
    rows = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in ms)
    return f'<div class="tw"><table class="t"><thead><tr><th>Noto\'g\'ri tasavvur</th><th>To\'g\'ri tushuncha</th></tr></thead><tbody>{rows}</tbody></table></div>'


def lecture_page(L, prev_, next_):
    n = L['n']
    _, short, full, subs, mkey = LECTURES[n - 1]
    lit_txt = ', '.join(f'[{i}]' for i in L['lit'][:4])
    ch = chips([(f'M{n}', 'c'), ("2 akademik soat (80 daqiqa)", ''), (f"Model: {MODEL_NAMES[mkey]}", 'v'), (f"Adabiyot: {lit_txt}", 'a'), (f"Amaliy: A{n}", 'g', None, f'amaliy{n}.html')])
    h = hero([("Bosh sahifa", 'index.html'), ("Ma'ruzalar", 'index.html#maruzalar'), (f"{n}-ma'ruza", None)], f"{n}-ma'ruza · M{n}", full, ch,
             read="maqsad,reja,nazariya,misol,xatolar")
    tnrow = f'<div class="container" style="padding-top:1rem">{tn_chips(L["tn"])}</div>'
    tn_txt = ', '.join(f'<b>{t}</b> — {TN[t]}' for t in L['tn'])
    s1 = sec('maqsad', "Maqsad va kutilayotgan natijalar", f'<p>{L["goal"]}</p><h3>Mashg\'ulotdan so\'ng talaba:</h3><ul>{"".join(f"<li>{o}</li>" for o in L["outcomes"])}</ul>'
             f'<p class="muted">Fan dasturidagi ta\'lim natijalari: {tn_txt}.</p>', 1)
    subs_txt = '; '.join(f'{i + 1}) {s}' for i, s in enumerate(subs))
    s2 = sec('reja', "Reja va tayanch tushunchalar", f'<ol>{"".join(f"<li>{p}</li>" for p in L["plan"])}</ol><h3>Tayanch tushunchalar</h3>{chips([(c, "c") for c in L["concepts"]])}'
             f'<p class="muted" style="margin-top:1rem">Fan dasturidagi mavzu tarkibi: {subs_txt}.</p>', 2)
    s3 = sec('nazariya', "Nazariy qism", L['theory'], 3)
    ex = L['example']
    cd = L['code']
    s4 = sec('misol', "Ishlangan misol va Python kodi",
             example(ex['title'], ex['cond'], ex['sol'], ex.get('check')) + f'<h3>Python: {cd.get("title", "kod")}</h3>'
             + code(cd['src'], 'python', out=cd.get('out'), colab=f'M{n:02d}.ipynb')
             + (f'<h3>{L["code_alt"]["title"]}</h3>' + code(L['code_alt']['src'], 'python', colab=f'M{n:02d}.ipynb') if L.get('code_alt') else '')
             + f'<p class="muted" style="font-size:.86rem">Kodni «Ishga tushirish» tugmasi bilan shu sahifada (brauzerda) bajarish yoki Google Colab, Jupyter\'da ishga tushirish mumkin. Ushbu mavzu <a href="amaliy{n}.html">A{n} amaliy mashg\'ulotida</a> chuqurlashtiriladi.</p>', 4)
    mt = ''.join(f'<li>{t}</li>' for t in L['model_tasks'])
    m2 = ''
    if L.get('model2'):
        k2, steps2, intro2 = L['model2']
        m2 = f'<h3>Qo\'shimcha 3D model: {MODEL_NAMES[k2]}</h3>' + model(k2, steps2, intro=intro2)
    s5 = sec('model', f"3D Interaktiv model: {MODEL_NAMES[mkey]}", model(mkey, L['tour'], intro=L.get('model_intro')) + m2
             + f'<h3>Model bilan topshiriqlar</h3><ol>{mt}</ol><p class="muted" style="font-size:.85rem">Model o\'quv maqsadida soddalashtirilgan; ilmiy natijalar uchun Python kodi va rasmiy kutubxonalardan foydalaning.</p>', 5)
    s6 = sec('si', "Sun'iy intellekt bilan ishlash topshirig'i", ai_html(L['ai'], f'm{n}'), 6)
    s7 = sec('xatolar', "Tipik xato tushunchalar", mistakes_html(L['mistakes']), 7)
    s8 = sec('test', "Nazorat testi (10 savol, o'z-o'zini tekshirish)", quiz(f'm{n}', L['quiz']), 8)
    s9 = sec('blits', "Blits-so'rov va muhokama savollari", f'<ol>{"".join(f"<li>{b}</li>" for b in L["blitz"])}</ol>', 9)
    s10 = sec('adabiyot', "Adabiyotlar", lit_list(L['lit'], L.get('extra', ())) + '<p class="muted" style="font-size:.85rem">[1]–[2] — asosiy, [3]–[7] — qo\'shimcha adabiyotlar, [8]–[12] — axborot manbalari (fan dasturi raqamlanishi). Xalqaro manbalar mustaqil chuqurlashtirish uchun tavsiya etiladi.</p>', 10)
    tp = L.get('teacher') or teacher_plan(L, MODEL_NAMES[mkey])
    s11 = sec('oqituvchi', "O'qituvchi uchun: 80 daqiqalik dars rejasi", table(["Vaqt (daq.)", "Bosqich", "Faoliyat"], tp) + '<p class="muted">Batafsil: <a href="oqituvchi.html">o\'qituvchi qo\'llanmasi</a>.</p>', None, 'teacher-note')
    toc = [('maqsad', "Maqsad va natijalar"), ('reja', "Reja va tushunchalar"), ('nazariya', "Nazariy qism"), ('misol', "Ishlangan misol va kod"), ('model', "3D interaktiv model"),
           ('si', "SI bilan ishlash"), ('xatolar', "Tipik xatolar"), ('test', "Nazorat testi"), ('blits', "Blits-so'rov"), ('adabiyot', "Adabiyotlar"), ('oqituvchi', "O'qituvchi uchun")]
    pg = pager(prev_, next_)
    body = h + tnrow + doc(toc, s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10 + s11, pg)
    keys = [mkey] + ([L['model2'][0]] if L.get('model2') else [])
    title = f"{n}-ma'ruza: {short} — {SITE['title']}"
    write(f'lecture{n}.html', page(title, L['goal'], body, active='index.html#maruzalar', sims=True, data=data_for(keys),
                                   jsonld=jsonld_lr(f"{n}-ma'ruza: {full}", strip_tags(L['goal']), f'lecture{n}.html')))


def build_lectures(LS):
    for n in range(1, 16):
        if n not in LS:
            continue
        prev_ = ('annotatsiya.html', "Darslik haqida", "Annotatsiya va mundarija") if n == 1 else (f'lecture{n - 1}.html', f"{n - 1}-ma'ruza", LECTURES[n - 2][1])
        next_ = ('amaliy1.html', "Amaliy mashg'ulotlar", "A1 dan boshlash") if n == 15 else (f'lecture{n + 1}.html', f"{n + 1}-ma'ruza", LECTURES[n][1])
        lecture_page(LS[n], prev_, next_)


def main():
    LS = load_lectures()
    build_lectures(LS)
    try:
        import pages_other
        pages_other.build_all(write, LS)
    except ModuleNotFoundError:
        pass
    import m3d_pages
    m3d_pages.build(write)
    for k, v in sorted(OUT.items()):
        print(f'{v:>8}  {k}')
    print(f'Jami {len(OUT)} sahifa.')


if __name__ == '__main__':
    main()
