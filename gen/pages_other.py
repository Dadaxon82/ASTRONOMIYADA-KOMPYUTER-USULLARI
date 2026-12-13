"""Bosh sahifa, amaliy mashg'ulotlar, annotatsiya, mustaqil ta'lim, baholash, o'qituvchi, lug'at, vositalar sahifalari,
yo'naltirish sahifalari, Colab daftarlari, sitemap va robots fayllari."""
import json
import re
import html as H
from pathlib import Path

import common as C
from common import (ai_html, quiz, SITE, TN, TN_MATRIX, LECTURES, AMALIY, MUSTAQIL, MODEL_NAMES, MODEL_PAGE, MODEL_DATA, LIT, ICON, esc, page, hero, sec, doc,
                    pager, chips, tn_chips, chip, callout, example, code, quiz, model, table, lit_list, jsonld_course, jsonld_lr, strip_tags)
import amaliy_data
from amaliy_extra import AMALIY_EXTRA
_OUTS_F = Path(__file__).resolve().parent / 'outputs.json'
OUTS = json.loads(_OUTS_F.read_text(encoding='utf-8')) if _OUTS_F.exists() else {}  # tools/run_examples.py --save
import other_data as O
from alifbo import norm_apos, to_new

ROOT = Path(__file__).resolve().parent.parent


def data_for(keys):
    return [MODEL_DATA[k] for k in keys if k in MODEL_DATA]


# ---------------- Ekstra ovozli namoyishlar (ma'ruzalarda bo'lmagan modellar) ----------------
TOUR_LAGRANGE = [({'s': 'tizim', 'lm': -3, 'cj': 3.04}, "Bu cheklangan uch jism masalasi effektiv potensialining uch o'lchamli sirti. Ikkinchi jism massasi birinchisining mingdan bir qismi. Beshta Lagranj nuqtasi alohida belgilangan."),
                 ({'cj': 3.2}, "Yakobi doimiysini oshiramiz: nol tezlik chizig'i bilan chegaralangan taqiqlangan soha kengaydi va jism faqat ikki massa atrofidagi kichik sohalarda harakatlana oladi."),
                 ({'cj': 2.98}, "Yakobi doimiysi kichik bo'lsa, taqiqlangan soha faqat L to'rt va L besh atrofida qoladi: jism deyarli butun tekislik bo'ylab harakatlanishi mumkin."),
                 ({'s': 'yaqin', 'cj': 3.04}, 'Ikkinchi jism atrofini kattalashtiramiz. L bir va L ikki nuqtalari taxminan Hill radiusi masofasida joylashgan.'),
                 ({'s': 'tajriba', '_click': 'launch'}, "Uchinchi sahnada sinov zarrasi L to'rt nuqtasi yaqinidan uchiriladi. Massalar nisbati kichik bo'lganda zarra nuqta atrofida tebranib qoladi: L to'rt barqaror. Nisbat nol butun nol uch sakkiz beshdan oshganda L to'rt va L besh beqaror bo'ladi.")]
TOUR_SPUTNIK = [({'s': 'orbita', 'lh': 2.623, 'inc': 51.5, 'raan': 30, 'sp': 20, 'elmin': 10}, "Bu aylanuvchi Yer shari atrofidagi, Xalqaro kosmik stansiyaga o'xshash yo'ldosh: balandligi to'rt yuz yigirma kilometr, orbita og'ishi ellik bir butun besh gradus."),
                ({'s': 'iz'}, "Ikkinchi sahnada yo'ldoshning Yer ustidagi izi. Iz har aylanishda Yer aylanishi hisobiga g'arbga siljiydi."),
                ({'inc': 98}, "Og'ishni to'qson sakkiz gradusga oshiramiz. Bu qutbiy, Quyosh bilan sinxron orbita: yo'ldosh deyarli butun Yer sirti ustidan o'tadi."),
                ({'s': 'kuzatuv', 'lh': 4.3, 'inc': 55}, "Uchinchi sahnada Qo'qondagi kuzatuvchining osmoni. Balandlikni yigirma ming kilometrga oshiramiz: GPS yo'ldoshlari shunday orbitada, davr o'n ikki soatga yaqin, ko'rinish sohasi esa juda keng."),
                ({'s': 'orbita', 'lh': 4.555, 'inc': 0}, "Geostatsionar orbita: o'ttiz besh ming yetti yuz kilometr balandlikda yo'ldosh Yer bilan birga aylanadi va osmonda qotib turgandek ko'rinadi.")]


def tour_for(key, LS):
    for L in LS.values():
        if LECTURES[L['n'] - 1][4] == key:
            return L['tour']
        if L.get('model2') and L['model2'][0] == key:
            return L['model2'][1]
    return {'lagrange': TOUR_LAGRANGE, 'sputnik': TOUR_SPUTNIK}.get(key)


# ---------------- Amaliy mashg'ulotlar ----------------
RUBRIC_DF = [("Kod ishlaydi va takrorlanadi", "Daftar «Restart & Run All» bilan xatosiz bajariladi, versiyalar va ma'lumot manbalari ko'rsatilgan", "5"),
             ("Fizik va matematik to'g'rilik", "Formulalar, birliklar va sonli usul to'g'ri tanlangan; natija tekshirilgan (saqlanish qonuni, analitik yechim, adabiyot)", "6"),
             ("Vizuallashtirish", "Grafiklarda o'qlar, birliklar, imzolar bor; rang xaritasi va masshtab o'rinli", "4"),
             ("Talqin va xulosa", "Natija fizik ma'noda izohlangan, cheklovlar va xatolar muhokama qilingan", "5")]


def amaliy_page(A, LS, prev_, next_):
    n = A['n']
    _, title, lec, mkey = AMALIY[n - 1]
    ch = chips([(f'A{n}', 'c'), ("2 akademik soat (80 daqiqa)", ''), (f"Model: {MODEL_NAMES[mkey]}", 'v'), (f"Ma'ruza: M{lec}", 'g', None, f'lecture{lec}.html'),
                ("Colab daftari", 'a', None, f'{SITE["colab"]}A{n:02d}.ipynb')])
    h = hero([("Bosh sahifa", 'index.html'), ("Amaliy mashg'ulotlar", 'index.html#amaliy'), (f"A{n}", None)], f"{n}-amaliy mashg'ulot · A{n}", title, ch, read="maqsad,nazariy,ishlangan")
    tnrow = f'<div class="container" style="padding-top:1rem">{tn_chips(A["tn"])}</div>'
    s1 = sec('maqsad', "Mashg'ulot maqsadi", f'<p>{A["goal"]}</p>'
             + table(["Parametr", "Qiymat"], [["Bog'liq ma'ruza", f'<a href="lecture{lec}.html">M{lec}. {LECTURES[lec - 1][1]}</a>'], ["Vositalar", A['tools']],
                                             ["Ta'lim natijalari", ', '.join(f'{t} — {TN[t]}' for t in A['tn'])],
                                             ["Natija shakli", "Jupyter daftari (.ipynb) va uning HTML/PDF nusxasi: kod, grafiklar va Markdown izohlar bilan"]]), 1)
    s2 = sec('nazariy', "Qisqacha nazariy asos", A['theory'], 2)
    w = ''.join(f'<div class="example"><div class="ex-h">{i + 1}-masala</div><div class="ex-b"><p>{c}</p><p><b>Yechim.</b> {s}</p></div></div>' for i, (c, s) in enumerate(A['worked']))
    s3 = sec('ishlangan', "Ishlangan masalalar", w, 3)
    t = ''.join(f'<li><p>{c}</p><details class="sol"><summary>Javob</summary><p>{a}</p></details></li>' for c, a in A['tasks'])
    s4 = sec('mustaqil', "Darsda mustaqil yechish uchun masalalar", f'<ol>{t}</ol>', 4)
    tour = tour_for(mkey, LS)
    s5 = sec('model', f"3D Interaktiv model: {MODEL_NAMES[mkey]}", model(mkey, tour, tid=f'tour-a{n}') + f'<p class="muted" style="font-size:.85rem">Modelning batafsil tahlili: <a href="{MODEL_PAGE.get(mkey, "index.html")}">tegishli ma\'ruza</a>.</p>', 5)
    steps = ''
    for i, st in enumerate(A['steps']):
        tag = ' <span class="badge a">internet kerak</span>' if st.get('net') else (' <span class="badge v">Manim kerak</span>' if st.get('norun') else '')
        steps += f'<h3>{i + 1}-qadam. {st["title"]}{tag}</h3><p>{st["text"]}</p>' + code(st['code'], 'python', out=st.get('out') or OUTS.get(f'A{n}.{i + 1}'), colab=f'A{n:02d}.ipynb')
    s6 = sec('kod', "Kompyuterda modellashtirish (Jupyter / Colab)", f'<p class="btn-row"><a class="primary" href="{SITE["colab"]}A{n:02d}.ipynb" target="_blank" rel="noopener">Google Colab’da ochish</a>'
             f'<a class="secondary" href="notebooks/A{n:02d}.ipynb" download>.ipynb faylini yuklab olish</a></p>' + steps, 6)
    q = ''.join(f'<li>{x}</li>' for x in A['questions'])
    s7 = sec('savollar', "Nazorat savollari", f'<ol>{q}</ol>', 7)
    s8 = sec('baho', "Darsdagi faollikni baholash (JN tarkibida)", '<p>Amaliy mashg\'ulotdagi ish joriy nazoratning «Astronomik masalalarni tahlil qilish va yechish modelini tuzish» mezoni (20 ball) bo\'yicha baholanadi. Har bir mashg\'ulot 20 ballik shkala bo\'yicha baholanib, semestr oxirida o\'rtachasi olinadi.</p>'
             + table(["Mezon", "Talab", "Ball"], [list(r) for r in RUBRIC_DF], center=(2,)) + '<p class="muted" style="font-size:.85rem">Batafsil rubrika: <a href="baholash.html#jn">baholash sahifasi</a>. Rasmiy baholar HEMIS tizimida qayd etiladi.</p>', 8)
    X = AMALIY_EXTRA[n]
    s9 = sec('si', "Sun'iy intellekt bilan ishlash topshirig'i", ai_html(X['ai'], f'a{n}'), 9)
    s10 = sec('test', "Nazorat testi (5 savol, o'z-o'zini tekshirish)", quiz(f'a{n}', X['quiz']), 10)
    tp = [("0–10", "Kirish", f"Nazorat savoli: «{strip_tags(A['questions'][0])}»; M{lec} bilan bog'lash, maqsad va natija shakli"),
          ("10–25", "Ishlangan masalalar", f"3-bo'lim, doskada: «{strip_tags(A['worked'][0][0])[:110]}» va boshqalar"),
          ("25–50", "Kompyuterda", f"6-bo'lim, Colab: {'; '.join(strip_tags(st['title']) for st in A['steps'][:3])}"),
          ("50–62", "Mustaqil yechish", f"4-bo'lim: talabalar juftlikda masalalarni yechadi, javob «Javob» tugmasi bilan tekshiriladi"),
          ("62–70", "Model va SI", f"5-bo'lim: «{MODEL_NAMES[mkey]}» modelida natijani tekshirish; 9-bo'lim: SI promptini tekshirish ro'yxati bo'yicha baholash"),
          ("70–80", "Yakun", "Nazorat testi (10-bo'lim), daftarni «Restart & Run All» bilan tekshirib topshirish, rubrika bo'yicha baholash (8-bo'lim)")]
    s11 = sec('oqituvchi', "O'qituvchi uchun: 80 daqiqalik dars rejasi", table(["Vaqt (daq.)", "Bosqich", "Faoliyat"], tp) + '<p class="muted">Batafsil: <a href="oqituvchi.html">o\'qituvchi qo\'llanmasi</a>.</p>', None, 'teacher-note')
    toc = [('maqsad', "Maqsad"), ('nazariy', "Nazariy asos"), ('ishlangan', "Ishlangan masalalar"), ('mustaqil', "Mustaqil masalalar"), ('model', "3D interaktiv model"),
           ('kod', "Jupyter / Colab"), ('savollar', "Nazorat savollari"), ('baho', "Baholash"), ('si', "SI bilan ishlash"), ('test', "Nazorat testi"), ('oqituvchi', "O'qituvchi uchun")]
    body = h + tnrow + doc(toc, s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10 + s11, pager(prev_, next_))
    return page(f"A{n}: {title} — {SITE['title']}", A['goal'], body, active='index.html#amaliy', sims=True, data=data_for([mkey]),
                jsonld=jsonld_lr(f"A{n}: {title}", strip_tags(A['goal']), f'amaliy{n}.html', kind='Practice'))


def build_amaliy(write, LS):
    AL = amaliy_data.AMALIY_LIST
    for i, A in enumerate(AL):
        n = A['n']
        prev_ = ('lecture15.html', "15-ma'ruza", LECTURES[14][1]) if n == 1 else (f'amaliy{n - 1}.html', f"A{n - 1}", AMALIY[n - 2][1][:70] + '…')
        next_ = ('mustaqil.html', "Mustaqil ta'lim", "30 mavzu va keys-stadilar") if n == 15 else (f'amaliy{n + 1}.html', f"A{n + 1}", AMALIY[n][1][:70] + '…')
        write(f'amaliy{n}.html', amaliy_page(A, LS, prev_, next_))


# ---------------- Bosh sahifa ----------------
def build_index(write, LS):
    exo_n = 6473
    ico = {  # kartalar belgilari: kitob, noutbuk, tekshirilgan topshiriq, qatlamlar
        'book': '<path d="M3 5.6c3.2-1.3 6.2-1 9 .9v13c-2.8-1.9-5.8-2.2-9-.9zM21 5.6c-3.2-1.3-6.2-1-9 .9v13c2.8-1.9 5.8-2.2 9-.9z"/>',
        'laptop': '<rect x="4.5" y="5" width="15" height="10.5" rx="1.4"/><path d="M2.5 18.5h19l-1.6-3H4.1z"/>',
        'task': '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3.6c0-.3.3-.6.6-.6h4.8c.3 0 .6.3.6.6v.9M8.8 13.1l2.3 2.3 4.3-4.6"/>',
        'layers': '<path d="m12 3.5 8.5 4.6-8.5 4.6-8.5-4.6zM3.5 12.2l8.5 4.6 8.5-4.6M3.5 16.2l8.5 4.6 8.5-4.6"/>'}
    hero_html = ('<section class="home-hero"><div class="container wide"><div class="hero-top">'
                 '<img class="hero-art" src="img/galaktika.webp" alt="" width="1400" height="1200" fetchpriority="high">'
                 f'<div class="hero-copy"><div class="eyebrow">{SITE["direction"]} · Bakalavriat · {SITE["code"]}</div>'
                 '<h1>Koinotni hisoblang,<br>modellashtiring va tushuning.</h1>'
                 f'<p class="lead">Python, sonli usullar, astrostatistika, raqamli texnologiyalar asosida o\'qitish va katta ma\'lumotlar bazalari — fan dasturi asosidagi ochiq interaktiv elektron darslik. '
                 f'Gaia DR3 va NASA Exoplanet Archive\'ning haqiqiy ma\'lumotlari, o\'zbekcha ovozli o\'qish va brauzerda ishlaydigan modellar. Baholash va rasmiy topshiriqlar HEMIS orqali amalga oshiriladi.</p>'
                 f'<div class="btn-row"><a class="primary" href="lecture1.html">1-ma\'ruzadan boshlash</a><a class="secondary" href="annotatsiya.html">Darslik haqida</a><a class="secondary" href="baholash.html">Baholash tizimi</a></div></div></div>'
                 '<div class="hero-cards">'
                 + ''.join(f'<a class="hero-card" href="{h}"><div class="k">{k}</div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">{ico[i]}</svg>'
                           f'<h2>{t}</h2><p>{d}</p></a>' for k, t, d, h, i in [
                     ("01", "15 ta ma'ruza", "30 soat: nazariya, ishlangan misol, Python kodi, ovozli o'qish va 10 savolli test.", "#maruzalar", 'book'),
                     ("02", "15 ta amaliy", "30 soat: masalalar, javoblar va har biri uchun Google Colab daftari.", "#amaliy", 'laptop'),
                     ("03", "30 ta mustaqil ish", "90 soat: topshiriqlar, taqdimot talablari va 8 ta keys-stadi.", "mustaqil.html", 'task'),
                     ("04", "19 ta 3D model", "Brauzerda ishlaydigan uch o'lchamli interaktiv modellar, ovozli namoyish bilan.", "#modellar", 'layers')])
                 + '</div></div></section>')
    about = [("Kirish", "Annotatsiya, mundarija va xalqaro standartlar", "Bibliografik ma'lumot, uch tildagi annotatsiya, ta'lim natijalari va sifat mezonlariga muvofiqlik.", "annotatsiya.html"),
             ("Baholash", "JN · ON · YaN rubrikalari", "100 ballik tizim, saralash ballari, TN–nazorat matritsasi, tayyorgarlik testi va baho kalkulyatori.", "baholash.html"),
             ("O'qituvchi", "O'qituvchi uchun qo'llanma", "15 haftalik taqvim, dars rejasi shablonlari, modellardan foydalanish va SI siyosati.", "oqituvchi.html"),
             ("Mustaqil ta'lim", "30 mavzu va keys-stadi banki", "Har bir mavzu uchun vazifa, natija shakli va manbalar; 8 ta tadqiqot keysi.", "mustaqil.html"),
             ("1-ilova", "Atamalar lug'ati", f"{len(O.GLOSSARY)} ta atama: o'zbekcha–inglizcha, qisqa ta'rif va mavzu havolasi.", "glossariy.html"),
             ("2-ilova", "Dasturiy vositalar va arxivlar", "Python ekotizimi, astronomik dasturlar, ma'lumotlar arxivlari va SI yordamchilari.", "vositalar.html")]
    s_about = (f'<section class="section" id="haqida"><div class="container"><div class="section-head"><div class="eyebrow">Darslik haqida</div><h2>Annotatsiya, baholash va ilovalar</h2>'
               f'<p class="muted">{SITE["ects"]} ECTS kredit ({SITE["hours"]} soat), {SITE["semester"]}-semestr, {SITE["year"]} o\'quv yili. Darslik tasdiqlangan fan dasturi, ECTS va xalqaro sifat mezonlariga muvofiq tuzilgan.</p></div>'
               f'<div class="grid grid-3">' + ''.join(f'<a class="card" href="{h}"><span class="badge">{b}</span><h3 style="margin-top:.8rem">{t}</h3><p class="muted">{d}</p></a>' for b, t, d, h in about) + '</div></div></section>')
    steps = [("Diagnostika", "Blits-so'rov va 10 savolli test bilan boshlang'ich bilimni aniqlash."), ("Nazariya", "Asosiy formulalar keltirib chiqariladi; matnni ovozli tinglash mumkin."),
             ("Jonli kod", "Har bir mavzuda ishlaydigan va sinovdan o'tgan Python kodi, Colab daftari."), ("3D interaktiv model", "19 ta uch o'lchamli brauzer modeli: bashorat qiling, o'zgartiring, aylantirib tekshiring."),
             ("Haqiqiy ma'lumot", f"Gaia DR3 (6851 yulduz) va NASA Exoplanet Archive ({exo_n} ta sayyora) bilan ishlash."), ("Loyiha va keys", "Muammoni mustaqil hal qilish, taqdimot va yakuniy loyiha himoyasi.")]
    s_model = (f'<section class="section"><div class="container"><div class="section-head"><div class="eyebrow">O\'quv modeli</div><h2>Har bir mavzu bo\'yicha olti qadam</h2>'
               f'<p class="muted">Nazariya, kod, interaktiv model va haqiqiy ma\'lumot bitta o\'quv sikliga birlashtirilgan.</p></div><div class="grid grid-3">'
               + ''.join(f'<div class="card"><span class="badge">QADAM {i + 1}</span><h3 style="margin-top:.8rem">{t}</h3><p class="muted">{d}</p></div>' for i, (t, d) in enumerate(steps)) + '</div></div></section>')
    lec_cards = ''.join(f'<a class="card" href="lecture{n}.html" data-page="lecture{n}.html"><span class="badge">{n}-ma\'ruza</span><h3 style="margin-top:.7rem">{short}</h3>'
                        f'<p class="muted" style="font-size:.88rem">{strip_tags(LS[n]["goal"])[:150]}…</p></a>' for n, short, *_ in LECTURES if n in LS)
    s_lec = (f'<section class="section" id="maruzalar"><div class="container"><div class="section-head"><div class="eyebrow">Ma\'ruzalar · 30 soat</div><h2>15 ta ma\'ruza</h2>'
             f'<p class="muted">Har bir ma\'ruzada: maqsad va TN, reja, nazariya, ishlangan misol va Python kodi, interaktiv model, SI topshirig\'i, tipik xatolar, test, blits-so\'rov, adabiyotlar va o\'qituvchi uchun dars rejasi. ✓ belgisi shu brauzerda ochilgan mavzu va test natijasini ko\'rsatadi.</p></div>'
             f'<div class="grid grid-3">{lec_cards}</div></div></section>')
    am_cards = ''.join(f'<a class="card" href="amaliy{n}.html" data-page="amaliy{n}.html"><span class="badge g">A{n}</span><h3 style="margin-top:.7rem;font-size:.98rem">{t}</h3>'
                       f'<p class="muted" style="font-size:.85rem">Bog\'liq ma\'ruza: M{lec} · model: {MODEL_NAMES[k]}</p></a>' for n, t, lec, k in AMALIY)
    s_am = (f'<section class="section" id="amaliy"><div class="container"><div class="section-head"><div class="eyebrow">Amaliy mashg\'ulotlar · 30 soat</div><h2>15 ta amaliy mashg\'ulot</h2>'
            f'<p class="muted">Har birida ishlangan masalalar, javobli mustaqil masalalar, interaktiv model va bosqichma-bosqich Jupyter kodi (Google Colab\'da bir tugma bilan ochiladi).</p></div>'
            f'<div class="grid grid-3">{am_cards}</div></div></section>')
    keys = list(MODEL_NAMES.keys())
    mod_cards = ''.join(f'<a class="card" href="{MODEL_PAGE[k]}#model"><span class="badge v">model</span><h3 style="margin-top:.7rem;font-size:1rem">{MODEL_NAMES[k]}</h3><p class="muted" style="font-size:.85rem">Sahifada ochish →</p></a>' for k in keys)
    s_mod = (f'<section class="section" id="modellar"><div class="container"><div class="section-head"><div class="eyebrow">3D interaktiv modellar</div><h2>Brauzerdagi astronomik laboratoriya</h2>'
             f'<p class="muted">Quyida ikkita model; qolganlari tegishli mavzu sahifasida. «Ovozli namoyish» tugmasi modelni o\'zi boshqarib, natijalarni tushuntiradi.</p></div>'
             + model('orbit', LS[6]['tour'], tid='tour-i-orbit') + '<div style="height:1.4rem"></div>' + model('transit', LS[10]['tour'], tid='tour-i-transit')
             + f'<div class="grid grid-3" style="margin-top:1.6rem">{mod_cards}</div></div></section>')
    data_rows = [("Gaia DR3 — 100 pk ichidagi yulduzlar", "3354 ta yulduz (GCNS katalogidan tasodifiy tanlanma): astrometriya, fotometriya, RUWE, oq mitti ehtimoli", "data/gaia_dr3_100pc_namuna.csv"),
                 ("Gaia DR3 — Pleyadalar maydoni", "3497 ta yulduz (markazdan 1,5°, G < 15): to'da a'zolarini ajratish uchun", "data/gaia_dr3_pleiades_maydoni.csv"),
                 ("NASA Exoplanet Archive (pscomppars)", f"{exo_n} ta tasdiqlangan sayyora, 27 ta ustun (2026-yil 26-noyabr holatiga)", "data/nasa_ekzoplanetalar.csv")]
    s_data = (f'<section class="section" id="malumotlar"><div class="container"><div class="section-head"><div class="eyebrow">Ochiq ma\'lumotlar</div><h2>Haqiqiy astronomik ma\'lumotlar bilan ishlang</h2>'
              f'<p class="muted">Amaliy mashg\'ulotlar va modellar quyidagi ochiq kataloglardan olingan namunalarda ishlaydi. Fayllarni yuklab olish yoki Colab\'da to\'g\'ridan-to\'g\'ri o\'qish mumkin.</p></div><div class="grid grid-3">'
              + ''.join(f'<a class="card" href="{f}" download><span class="badge a">CSV</span><h3 style="margin-top:.7rem">{t}</h3><p class="muted">{d}</p></a>' for t, d, f in data_rows)
              + '</div><p class="muted" style="font-size:.85rem;margin-top:1rem">Manbalar: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO); Gaia Collaboration, Smart va boshq. (2021); NASA Exoplanet Archive, NExScI/Caltech. Batafsil: <a href="https://github.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/tree/main/data">data/README.md</a>.</p></div></section>')
    topics = ''.join(f'<option>{short}</option>' for _, short, *_ in LECTURES)
    s_ai = (f'<section class="section" id="si"><div class="container"><div class="section-head"><div class="eyebrow">SI integratsiyasi</div><h2>Prompt generatori</h2>'
            f'<p class="muted">Mavzu, daraja va rolni tanlang — tekshiruv qoidalari kiritilgan tayyor prompt hosil bo\'ladi. SI javobi har doim mustaqil tekshiriladi.</p></div>'
            f'<div class="card"><div class="grid grid-4"><label class="control"><span>Mavzu</span><select id="p-topic">{topics}</select></label>'
            f'<label class="control"><span>Daraja</span><select id="p-level"><option>boshlang\'ich</option><option selected>o\'rta</option><option>ilg\'or</option></select></label>'
            f'<label class="control"><span>Rol</span><select id="p-role"><option value="student">talaba</option><option value="teacher">o\'qituvchi</option></select></label>'
            f'<label class="control"><span>Topshiriq (talaba)</span><select id="p-task"><option value="tushuntirish">tushuntirish (sokratik)</option><option value="kod">kod taqrizi</option><option value="tekshirish">natijani tekshirish</option></select></label></div>'
            f'<div class="btn-row"><button class="primary" type="button" id="gen-prompt">Prompt yaratish</button><button class="secondary" type="button" data-copy="p-out">Nusxa olish</button></div>'
            f'<pre class="prompt-output" id="p-out" style="margin-top:1rem">Prompt shu yerda ko\'rinadi…</pre></div></div></section>')
    s_hemis = ('<section class="section"><div class="container"><div class="section-head"><div class="eyebrow">Rasmiy jarayonlar</div><h2>Baholash va topshiriqlarni topshirish — HEMIS platformasi orqali amalga oshiriladi</h2>'
               '<p class="muted">Ushbu sayt ochiq o\'quv materiallari to\'plami bo\'lib, hisob yaratmaydi va baho qo\'ymaydi. Testlar natijasi faqat shu brauzerda saqlanadi. 1-MT (5-hafta), 2-MT (10-hafta), oraliq nazorat testi (12-hafta) va yakuniy nazorat natijalari universitetning HEMIS axborot tizimida belgilangan tartibda yuritiladi.</p></div></div></section>')
    s_author = (f'<section class="section" id="muallif"><div class="container"><div class="card author-card"><img class="author-photo" src="img/muallif.webp" alt="{SITE["author_short"]} — muallif surati" width="293" height="219" loading="lazy">'
                f'<div class="author-info"><div class="eyebrow">Muallif</div><h2>{SITE["author_short"]}</h2><p class="author-role">{SITE["author_role"]}</p>'
                f'<p class="muted">{SITE["univ"]}, {SITE["dept"]}. «{SITE["title"]}» fani o\'quv dasturi (AKU1405) tuzuvchisi.</p>'
                f'<p class="muted">ORCID: <a href="{SITE["orcid"]}" rel="noopener">{SITE["orcid"].split("/")[-1]}</a> · DOI: <a href="https://doi.org/{SITE["doi"]}">{SITE["doi"]}</a></p>'
                f'<p class="muted">Taqrizchi: {SITE["reviewer"]} — {SITE["reviewer_role"]}.</p>'
                '</div></div></div></section>')
    body = hero_html + s_about + s_model + s_lec + s_am + s_mod + s_data + s_ai + s_hemis + s_author
    write('index.html', page(f"{SITE['title']} — interaktiv elektron darslik", "Astronomiyada kompyuter usullari: Python, sonli usullar, astrostatistika, mashinali o'qitish va katta ma'lumotlar — 15 ma'ruza, 15 amaliy mashg'ulot, 30 mustaqil ish, 19 ta 3D interaktiv model, ovozli o'qish.",
                             body, sims=True, jsonld=jsonld_course()))


# ---------------- Annotatsiya ----------------
def build_annotatsiya(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("Darslik haqida", None)], "Kirish", "Annotatsiya, so'z boshi va mundarija",
             chips([(SITE['code'], 'c'), (f"{SITE['ects']} ECTS · {SITE['hours']} soat", ''), ("O'zbek tili", 'v'), ("CC BY-SA 4.0", 'a')]), read="ann,soz")
    bib = table(["Maydon", "Ma'lumot"], [["Nomi", f"«{SITE['title']}» — interaktiv elektron darslik"], ["Turi", "Elektron o'quv nashri (veb-darslik): ma'ruzalar, amaliy mashg'ulotlar, mustaqil ta'lim, interaktiv modellar, ovozli o'qish"],
                                         ["Muallif", f"{SITE['author']} — {SITE['author_role']}"], ["Taqrizchi", f"{SITE['reviewer']} — {SITE['reviewer_role']}"],
                                         ["Tashkilot", f"{SITE['univ']}, {SITE['fac']}, {SITE['dept']}"],
                                         ["Asos", "Fan o'quv dasturi (2026-yil 1-avgustda fakultet dekani tomonidan tasdiqlangan; QDU CAMS tizimida ERI bilan tasdiqlangan, ID 2630)"],
                                         ["Yo'nalish", f"{SITE['direction']} (kunduzgi), bilim sohasi 500 000 — Tabiiy fanlar, matematika va statistika; ta'lim sohasi 530 000 — Fizika va tabiiy fanlar"],
                                         ["Veb-manzil", f'<a href="{SITE["url"]}">{SITE["url"]}</a>'], ["Manba kodi", f'<a href="{SITE["repo"]}">{SITE["repo"]}</a>'],
                                         ["DOI", f'<a href="https://doi.org/{SITE["doi"]}">{SITE["doi"]}</a> (Zenodo)'],
                                         ["Iqtibos", f'{SITE["author_short"]} {SITE["title"]}: interaktiv elektron darslik. — {SITE["univ"]}, 2026. — DOI: {SITE["doi"]}'],
                                         ["Litsenziya", 'Matn va kod: <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uz">CC BY-SA 4.0</a>; ma\'lumotlar — manba litsenziyalari bo\'yicha; KaTeX — MIT'],
                                         ["Versiya", "2.0 (2026-yil noyabr)"]])
    s1 = sec('bib', "Bibliografik ma'lumot", bib, 1)
    s2 = sec('ann', "Annotatsiya", f'<div class="ann"><h3>O\'zbekcha</h3><p>{O.ANN_UZ}</p><h3 lang="ru" class="notranslate">Русский</h3><p lang="ru" class="notranslate">{O.ANN_RU}</p><h3 lang="en" class="notranslate">English</h3><p lang="en" class="notranslate">{O.ANN_EN}</p></div>', 2)
    foreword = ("<p>Zamonaviy astronomiya teleskop bilan bir qatorda kompyuterda «kuzatadi»: milliardlab yulduzlar katalogi, millionlab yorug'lik egri chiziqlari va galaktikalar evolyutsiyasining simulyatsiyalari faqat dasturlash, sonli usullar va statistika yordamida tahlil qilinadi. "
                "Ushbu darslik bo'lajak astronomlarga aynan shu ko'nikmalarni — fizik masalani algoritmga aylantirish, kod yozish, natijani tekshirish va ilmiy asoslangan xulosa chiqarishni — bosqichma-bosqich o'rgatish maqsadida yaratildi.</p>"
                "<p>Darslikning o'ziga xos jihatlari: har bir formula ishlaydigan Python kodi bilan qo'llab-quvvatlanadi va barcha kod misollari avtomatik sinovdan o'tkazilgan; amaliy mashg'ulotlar Gaia DR3 va NASA Exoplanet Archive kabi haqiqiy ochiq ma'lumotlarga tayanadi; "
                "brauzerdagi interaktiv modellar «bashorat qil — tekshir — tushuntir» tamoyili asosida ishlaydi va o'zbekcha ovozli namoyish bilan ta'minlangan; sun'iy intellektdan mas'uliyat bilan foydalanish har bir mavzuda alohida o'rgatiladi.</p>"
                "<p>Darslik o'qituvchilar uchun ham mo'ljallangan: har bir ma'ruzada 80 daqiqalik dars rejasi, 15 haftalik taqvim, baholash rubrikalari va keys-stadi banki berilgan. Taklif va tuzatishlarni GitHub orqali yuborishingiz mumkin — darslik ochiq va doimiy yangilanadi.</p>")
    s3 = sec('soz', "So'z boshi", foreword, 3)
    fan = table(["Ko'rsatkich", "Qiymat"], [["Fan/modul kodi", SITE['code']], ["O'quv yili / semestr", f"{SITE['year']} / {SITE['semester']}-semestr"], ["ECTS kreditlar", str(SITE['ects'])],
                                           ["Fan turi", "Majburiy"], ["Ta'lim tili", "O'zbek"], ["O'quv rejadagi tartib raqami", SITE['plan_no']], ["Haftalik dars soatlari", "4"],
                                           ["Jami yuklama", "150 soat: ma'ruza 30, amaliy 30, mustaqil ta'lim 90"]])
    pre = '<h3>Boshlang\'ich bilimlar (prerekvizitlar)</h3><ol><li>Oliy matematika (MA 11210)</li><li>Mexanika va molekulyar fizika (MMF 11212)</li><li>Umumiy astronomiya (FP 11234562)</li><li>Informatika va dasturlash asoslari</li></ol>'
    goal = ("<p><b>Fanning maqsadi</b> — zamonaviy astronomiya sohasida faoliyat yurituvchi mutaxassis (tadqiqotchi, muhandis yoki pedagog) uchun zarur bo'lgan darajada talabalarda hisoblash usullari, dasturlash vositalari va sun'iy intellekt texnologiyalariga oid bilim, ko'nikma va amaliy kompetensiyalarni astronomik ma'lumotlarni tahlil qilish tajribasi asosida shakllantirish.</p>"
            "<p><b>Fanning vazifasi</b> — talabalarni sonli usullar, statistik xulosa chiqarish, mashinali va chuqur o'qitish, generativ sun'iy intellekt (LLM) asoslari bilan qurollantirish, ularda Python dasturlash tili va uning ilmiy kutubxonalari (NumPy, SciPy, Astropy va boshqalar) hamda SI vositalari yordamida astronomik masalalarni mustaqil yechish, kuzatuv ma'lumotlarini tahlil qilish va natijalarni ilmiy asoslangan hamda tanqidiy baholangan holda taqdim etish ko'nikmasini hosil qilish.</p>")
    s4 = sec('fan', "Fan ma'lumotlari", goal + fan + pre, 4)
    where = {t: [] for t in TN}
    for n, L in LS.items():
        for t in L['tn']:
            where[t].append(f'<a href="lecture{n}.html">M{n}</a>')
    for A in amaliy_data.AMALIY_LIST:
        for t in A['tn']:
            where[t].append(f'<a href="amaliy{A["n"]}.html">A{A["n"]}</a>')
    tn_rows = [[f'<span class="tn">{t}</span>', ("Bilim: " if int(t[2:]) <= 6 else "Ko'nikma: ") + TN[t] + ";", ', '.join(where[t])] for t in TN]
    komp = ("<h3>Umumiy kompetensiyalar (QF-EHEA, Dublin deskriptorlari)</h3>"
            "<p>TN1–TN10 fan dasturidagi bilim va ko'nikmalardir. Ular bilan birga darslik quyidagi kompetensiyalarni shakllantiradi va baholaydi:</p>"
            + table(["Kod", "Kompetensiya", "Qayerda shakllanadi va baholanadi"], [
                ["K1", "Mustaqil ilmiy xulosa: hisoblash natijasining ishonchliligini (xato, noaniqlik, model cheklovi) baholab, asoslangan xulosa chiqara olish", "Ishlangan misollar, «tipik xatolar», A13 (Monte-Karlo), YaN keysi"],
                ["K2", "Kommunikatsiya: natijalarni grafik, jadval va qisqa hisobot ko'rinishida mutaxassis va nomutaxassisga tushuntira olish", "1-MT taqdimoti va himoyasi, A15 avtomatik hisobot"],
                ["K3", "O'rganish ko'nikmasi va akademik halollik: hujjatlar va SI vositalaridan mas'uliyat bilan foydalanib, yangi kutubxonani mustaqil o'zlashtira olish", "Har mavzudagi SI topshirig'i, 2-MT keys-stadi, <a href=\"mustaqil.html#halollik\">halollik qoidalari</a>"]]))
    s5 = sec('tn', "Ta'lim natijalari (TN1–TN10)", table(["Kod", "Ta'lim natijasi", "Qaysi mavzularda shakllanadi"], tn_rows) + komp, 5)
    s6 = sec('std', "Xalqaro ta'lim talablariga muvofiqlik", '<p>Darslik quyidagi xalqaro hujjatlar va amaliyotlar talablarini hisobga olgan holda tuzilgan:</p>'
             + table(["Standart / hujjat", "Darslikda qanday aks etgan", "Qayerda"], [list(r) for r in O.STANDARDS]), 6)
    lec_li = ''.join(f'<li><a href="lecture{n}.html">{n}-ma\'ruza. {full}</a></li>' for n, _, full, *_ in LECTURES)
    am_li = ''.join(f'<li><a href="amaliy{n}.html">A{n}. {t}</a></li>' for n, t, *_ in AMALIY)
    mund = (f'<h3>I. Ma\'ruzalar (30 soat)</h3><ol>{lec_li}</ol><h3>II. Amaliy mashg\'ulotlar (30 soat)</h3><ol>{am_li}</ol>'
            '<h3>III. Mustaqil ta\'lim va baholash</h3><ul><li><a href="mustaqil.html">Mustaqil ta\'lim topshiriqlari (90 soat) va keys-stadi banki</a></li><li><a href="baholash.html">Talaba bilimini baholash mezonlari</a></li><li><a href="oqituvchi.html">O\'qituvchi uchun qo\'llanma</a></li></ul>'
            '<h3>Ilovalar</h3><ul><li><a href="glossariy.html">1-ilova. Atamalar lug\'ati</a></li><li><a href="vositalar.html">2-ilova. Dasturiy vositalar va arxivlar</a></li><li><a href="index.html#malumotlar">3-ilova. Ochiq ma\'lumotlar to\'plamlari</a></li></ul>')
    s7 = sec('mund', "Mundarija", mund, 7)
    use = ("<ul><li><b>Tinglash.</b> Har bir ma'ruza va amaliy sahifaning yuqorisidagi «Tinglash» tugmasi matnni o'zbek tilida ovozli o'qiydi; istalgan xatboshini bosib, «Shu yerdan o'qish»ni tanlash, pauza, oldingi/keyingi xatboshi va tezlikni o'zgartirish mumkin.</li>"
           "<li><b>Modellar.</b> Slayderlarni o'zgartirib natijani kuzating; «Ovozli namoyish» modelni o'zi boshqarib tushuntiradi. Modellar elektron doska va telefonda ham ishlaydi.</li>"
           "<li><b>Kod.</b> Kod bloklaridagi «Nusxa olish» va «Colab'da ochish» tugmalaridan foydalaning. Amaliy mashg'ulotlar daftarlari <code>notebooks/</code> papkasida.</li>"
           "<li><b>Testlar.</b> Natija faqat shu brauzerda saqlanadi; bosh sahifadagi ✓ belgilari o'z-o'zini nazorat qilishga yordam beradi.</li>"
           "<li><b>Til va alifbo.</b> Yuqoridagi UZ/RU/EN tugmalari sahifani tarjima qiladi (Google Translate); «O‘» tugmasi lotin alifbosining 1995-yilgi va yangi shakllari orasida almashtiradi.</li>"
           "<li><b>Kun/tun rejimi</b> va chop etish uchun maxsus uslub mavjud; sayt internetsiz ham ochiladi (formulalar mahalliy KaTeX bilan).</li></ul>")
    s8 = sec('foyd', "Foydalanish tavsiyalari", use, 8)
    acc = ("<p>Darslik <b>WCAG 2.1 AA</b> darajasiga moslab tuzilgan va axe-core bilan avtomatik tekshirilgan: matn kontrasti kamida 4,5:1, barcha boshqaruvlar klaviatura bilan ishlaydi, kod bloklariga Tab bilan o'tish mumkin, "
           "harakatni kamaytirish (<code>prefers-reduced-motion</code>) sozlamasi hisobga olinadi, matnni o'zbekcha ovozli tinglash mumkin.</p>"
           "<p><b>Ma'lum cheklovlar.</b> 3D interaktiv modellar (canvas) ekran o'qish dasturlari uchun to'liq ochiq emas — ularning mazmuni sahifa matnida va ovozli namoyishda bayon qilingan; "
           "RU/EN tarjimasi Google Translate orqali avtomatik bajariladi; ovozli o'qish sun'iy ovoz bilan tayyorlangan.</p>"
           "<p><b>Fikr-mulohaza.</b> Foydalanishda qiyinchilik bo'lsa, <a href=\"index.html#muallif\">muallifga</a> yoki kafedraga murojaat qiling — muammo keyingi tahrirda tuzatiladi. Bayonot sanasi: 2026-yil dekabr.</p>")
    s9 = sec('imkon', "Foydalanish imkoniyati bayonoti", acc, 9)
    toc = [('bib', "Bibliografik ma'lumot"), ('ann', "Annotatsiya"), ('soz', "So'z boshi"), ('fan', "Fan ma'lumotlari"), ('tn', "Ta'lim natijalari"), ('std', "Xalqaro talablar"), ('mund', "Mundarija"), ('foyd', "Foydalanish"), ('imkon', "Foydalanish imkoniyati")]
    body = h + doc(toc, s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9, pager(('index.html', "Bosh sahifa", "Darslik tuzilishi"), ('lecture1.html', "1-ma'ruza", LECTURES[0][1])))
    write('annotatsiya.html', page(f"Annotatsiya va mundarija — {SITE['title']}", O.ANN_UZ, body, active='annotatsiya.html'))


# ---------------- Mustaqil ta'lim ----------------
PRES_RUBRIC = [("Yuqori daraja (5)", "Mavzu zamonaviy adabiyotlardan foydalanib to'liq yoritilgan, dastur kodlari, ma'lumotlarni qayta ishlash jarayoni va algoritmlar mantiqiy izchil bayon qilingan; himoyada erkin fikr bildiradi."),
               ("Yetarli daraja (4)", "Mavzu asosan yoritilgan, taqdimot va kodlar tushunarli, ammo darsliklar bilan cheklangan; himoyada kodni tushuntirishda kichik noaniqliklarga yo'l qo'yadi."),
               ("Minimal daraja (3)", "Taqdimot yuzaki, dastur kodlari to'liq tahlil qilinmagan; slaydlarda vizual (grafik, diagramma) yo'q, mavzuni tushuntirib bera olmaydi."),
               ("Erishilmagan (0–2)", "Taqdimot yoki kod umuman tayyorlanmagan yoki belgilangan muddatda HEMIS tizimiga yuklanmagan.")]
KEYS_RUBRIC = [("Yuqori daraja (5)", "Muammoli vaziyat chuqur tahlil qilingan, ML yoki statistik usullar asosida ijodiy yechim taklif etilgan, kod ishlaydi, natijalar ilmiy asoslangan."),
               ("Yetarli daraja (4)", "Keys to'g'ri tahlil qilingan, kerakli kutubxonalar qo'llangan, lekin ma'lumotlarni filtrlash yoki vizualizatsiyada kamchiliklar bor."),
               ("Minimal daraja (3)", "Muammo mohiyati qisman tushunilgan, kodda xatolar bor, tahlil faqat nazariy."),
               ("Erishilmagan (0–2)", "Keys topshirig'i bajarilmagan yoki muddatida topshirilmagan.")]


def build_mustaqil(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("Mustaqil ta'lim", None)], "Mustaqil ta'lim · 90 soat", "Mustaqil ta'lim topshiriqlari va keys-stadi banki",
             chips([("30 ta mavzu", 'c'), ("90 soat", ''), ("1-MT: 5 ball", 'g'), ("2-MT: 5 ball", 'g'), ("8 ta keys", 'v')]), read="umumiy")
    gen = ("<p>Mustaqil ta'lim fan umumiy yuklamasining 60 % ini (90 soat) tashkil etadi va auditoriya mashg'ulotlarini to'ldiradi. Har bir topshiriq haftalik taqvim bo'yicha bajariladi (<a href=\"oqituvchi.html#taqvim\">taqvimga qarang</a>).</p>"
           "<ul><li><b>Format:</b> Jupyter daftari (.ipynb) va uning HTML yoki PDF nusxasi; daftar «Restart &amp; Run All» bilan xatosiz bajarilishi shart.</li>"
           "<li><b>Tuzilma:</b> maqsad → usul → kod → natijalar (grafik, jadval) → talqin va xulosa → manbalar.</li>"
           "<li><b>Nomlash:</b> <code>Familiya_MT07.ipynb</code>; ma'lumot manbalari va paket versiyalari daftarda ko'rsatiladi.</li>"
           "<li><b>Topshirish:</b> faqat HEMIS tizimi orqali, belgilangan muddatda.</li>"
           "<li><b>Baholash:</b> mustaqil ish natijalari joriy nazoratning 1-MT (taqdimot, 5 ball) va 2-MT (keys-stadi, 5 ball) mezonlarida hamda amaliy ishlar (20 ball) tarkibida hisobga olinadi.</li></ul>")
    s1 = sec('umumiy', "Umumiy talablar", gen, 1)
    acc = ''
    for name, rng_ in O.MODULES:
        items = ''
        for n in rng_:
            _, t, hrs, lec = MUSTAQIL[n - 1]
            q, res, src = O.MUSTAQIL_DETAIL[n]
            items += (f'<details class="mt"><summary>{n}. {t}<span class="h">{hrs} soat · M{lec}</span></summary><div class="body"><p><b>Vazifa.</b> {q}</p>'
                      f'<p><b>Natija.</b> {res}</p><p class="muted"><b>Manbalar:</b> {src} · <a href="lecture{lec}.html">{lec}-ma\'ruza</a></p></div></details>')
        acc += f'<h3>{name}</h3><div class="acc">{items}</div>'
    tot = sum(m[2] for m in MUSTAQIL)
    s2 = sec('mavzular', "Mustaqil ta'lim mavzulari", f'<input class="search" type="search" placeholder="Mavzu bo\'yicha qidirish…" data-filter="details.mt" data-count="mt-count" aria-label="Mavzularni qidirish"><p class="muted" id="mt-count">{len(MUSTAQIL)} ta mavzu, jami {tot} soat</p>' + acc, 2)
    pres = ("<p><b>Mavzu:</b> «Python kutubxonalari va astronomik algoritmlarni mustaqil o'rganish» (1–11-mustaqil mavzulardan biri asosida). <b>Muddat:</b> 5-hafta.</p>"
            "<ul><li>10–12 slayd, 7 daqiqa taqdimot + 3 daqiqa savol-javob;</li><li>kamida bitta ishlaydigan kod namoyishi (Colab) va 2–3 ta grafik;</li>"
            "<li>manbalar ro'yxati (kamida 1 ta xalqaro manba), SI dan foydalanilgan bo'lsa — qanday foydalanilgani ko'rsatiladi.</li></ul>"
            + table(["Daraja", "Mezon"], [list(r) for r in PRES_RUBRIC]))
    s3 = sec('taqdimot', "1-MT: taqdimot va himoya talablari (5 ball)", pres, 3)
    kh = '<p><b>Mavzu:</b> «Katta astronomik ma\'lumotlarni tahlil qilish yoki SI vositalarini tatbiq etish». <b>Muddat:</b> 10-hafta. Talaba yoki 2–3 kishilik guruh bitta keysni tanlaydi.</p>'
    for k, t, d, data, out in O.KEYS:
        kh += f'<div class="example"><div class="ex-h">{k}. {t}</div><div class="ex-b"><p>{d}</p><p class="muted"><b>Ma\'lumot va vositalar:</b> {data}. <b>Kutilgan natija:</b> {out}</p></div></div>'
    kh += table(["Daraja", "Mezon"], [list(r) for r in KEYS_RUBRIC])
    s4 = sec('keys', "2-MT: keys-stadi banki (5 ball)", kh, 4)
    hal = ("<p>Akademik halollik — kreditlarni olishning majburiy sharti. Quyidagilar taqiqlanadi: boshqa talabaning kodi yoki hisobotini o'ziniki sifatida topshirish, manbasiz nusxa ko'chirish, natijalarni o'ylab topish.</p>"
           "<h3>Sun'iy intellektdan foydalanish siyosati</h3><div class=\"tw\"><table class=\"t\"><thead><tr><th>Ruxsat etiladi</th><th>Taqiqlanadi</th></tr></thead><tbody>"
           "<tr><td>Tushunchalarni tushuntirishni so'rash, xato xabarini izohlatish, kodni taqriz qildirish, adabiyot qidirishda yordam</td><td>Baholanadigan topshiriq yoki hisobotni to'liq SI ga yozdirish</td></tr>"
           "<tr><td>SI taklif qilgan kodni o'qib, tushunib, testlar bilan tekshirib ishlatish</td><td>Tekshirilmagan SI natijasini ilmiy xulosa sifatida keltirish</td></tr>"
           "<tr><td>Hisobotda SI dan qanday foydalanilganini ochiq ko'rsatish (vosita, maqsad, tekshiruv)</td><td>SI dan foydalanganini yashirish; SI «to'qib chiqargan» manbalarga havola berish</td></tr></tbody></table></div>"
           "<p class=\"muted\">Himoyada talaba topshirgan har bir kod qatorini tushuntira olishi kerak. Shubhali holatlarda o'qituvchi qo'shimcha og'zaki tekshiruv o'tkazadi.</p>")
    s5 = sec('halollik', "Akademik halollik va sun'iy intellekt", hal, 5)
    toc = [('umumiy', "Umumiy talablar"), ('mavzular', "30 ta mavzu"), ('taqdimot', "1-MT: taqdimot"), ('keys', "2-MT: keys-stadi"), ('halollik', "Halollik va SI")]
    body = h + doc(toc, s1 + s2 + s3 + s4 + s5, pager(('amaliy15.html', "A15", "Yakuniy loyiha"), ('baholash.html', "Baholash", "JN · ON · YaN")))
    write('mustaqil.html', page(f"Mustaqil ta'lim — {SITE['title']}", "Mustaqil ta'lim: 30 ta mavzu (90 soat), taqdimot va keys-stadi talablari, akademik halollik va SI siyosati.", body, active='mustaqil.html'))


# ---------------- Baholash ----------------
def build_baholash(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("Baholash", None)], "Baholash", "Talaba bilimini baholash mezonlari",
             chips([("JN 30 / saralash 18", 'c'), ("ON 20 / saralash 12", 'v'), ("YaN 50 / saralash 30", 'a'), ("Jami 100 ball", 'g')]), read="tartib,matritsa,jn,on,yn,baho,ects,apel")
    gen = ("<p>Fan bo'yicha talabalarning o'zlashtirish darajasini baholash 100 ballik tizimda amalga oshiriladi va uchta asosiy bosqichni qamrab oladi: joriy nazorat (maksimal 30 ball), oraliq nazorat (maksimal 20 ball) va yakuniy nazorat (maksimal 50 ball). "
           "Talaba har bir nazorat turidan muvaffaqiyatli o'tishi uchun ajratilgan maksimal ballning kamida 60 % ini, ya'ni tegishli saralash ballarini (JN uchun 18, ON uchun 12, YaN uchun 30 ball) to'plashi shart.</p>"
           "<p>Joriy nazoratda mustaqil ta'lim topshiriqlari (taqdimot himoyasi va keys-stadi tahlili) hamda darsdagi faollik (astronomik masalalarni algoritmik tahlil qilish va kompyuter modelini tuzish) baholanadi. Oraliq nazorat yozma ish yoki test shaklida, yakuniy nazorat esa yozma ish yoki loyiha himoyasi orqali o'tkaziladi.</p>"
           + table(["Nazorat turi", "Maksimal ball", "Saralash bali", "Baholash vositalari"], [
               ["Joriy nazorat (JN)", "30", "18", "1-MT: mustaqil ta'lim taqdimoti va himoyasi (5); DF: fizik masalalarni tahlil qilish va yechish modelini tuzish (20); 2-MT: keys-stadi tahlili va yechimi (5)"],
               ["Oraliq nazorat (ON)", "20", "12", "Oraliq nazorat testi (HEMIS, 12-hafta, 20 savol)"],
               ["Yakuniy nazorat (YaN)", "50", "30", "Yozma ish yoki loyiha himoyasi: 3 ta nazariy/algoritmik savol (3×10) + 1 ta amaliy keys (20)"],
               ["Jami", "100", "—", "—"]], center=(1, 2)))
    s1 = sec('tartib', "Baholashning umumiy tartibi", gen, 1)
    rows = []
    for t in TN:
        m = TN_MATRIX[t]
        vos = "Amaliy mashg'ulot, mustaqil ta'lim, test, yozma ish" if m == '+++' else "Amaliy mashg'ulot, mustaqil ta'lim"
        rows.append([f'<span class="tn">{t}</span>', f'{TN[t]}<br><span class="muted" style="font-size:.82rem">Vosita: {vos}.</span>']
                    + [f'<span class="{"plus" if c == "+" else "minus"}">{"+" if c == "+" else "—"}</span>' for c in m])
    s2 = sec('matritsa', "Ta'lim natijasi — baholash vositasi muvofiqligi", "<p>Har bir ta'lim natijasi qaysi nazorat turida baholanishi quyidagi matritsada ko'rsatilgan (fan dasturi, 9-bo'lim).</p>"
             + table(["TN", "Baholanadigan bilim / ko'nikma", "JN", "ON", "YaN"], rows, center=(2, 3, 4))
             + "<p class=\"muted\" style=\"font-size:.85rem\">Izoh: YaN dagi 20 ballik amaliy keys (4-savol: FITS tozalash, Runge–Kutta, N-jism yoki ML tasniflash) amalda TN7, TN8 va TN10 ko'nikmalarini ham tekshiradi. Fan dasturi qayta ko'rib chiqilganda buni matritsada «+» bilan aks ettirish tavsiya etiladi.</p>", 2)
    jn = table(["Baholash mezoni", "Ball", "Yuqori daraja", "Yetarli daraja", "Minimal daraja", "Erishilmagan"], [
        ["Mustaqil ta'lim taqdimoti va himoyasi (1-MT: Python kutubxonalari va algoritmlarni mustaqil o'rganish)", "5",
         "Zamonaviy adabiyotlar asosida mukammal taqdimot; kodlar va algoritmlar izchil bayon qilingan, erkin fikr bildiradi", "Mavzu yoritilgan, lekin darsliklar bilan cheklangan; kodni tushuntirishda noaniqliklar",
         "Taqdimot yuzaki, kodlar tahlil qilinmagan, vizual yo'q", "Tayyorlanmagan yoki HEMIS ga yuklanmagan"],
        ["Astronomik masalalarni tahlil qilish va yechish modelini tuzish (orbitani hisoblash, FITS o'qish, sonli usullar va grafiklar)", "20",
         "Kutubxonalar aniq tanlangan, Kepler/Nyuton tenglamalari va simulyatsiyalar bexato, mustaqil algoritm", "Algoritm yozilgan, murakkab tozalash yoki Runge–Kutta qo'llashda o'qituvchi yordami kerak",
         "Faqat sodda shablon kodlarni ishlata oladi, o'zgaruvchilar va xatolarni bartaraf etishda qiynaladi", "Masala shartini tushunmaydi, algoritm tuza olmaydi"],
        ["Keys-stadi tahlili va yechimi (2-MT: katta ma'lumotlar yoki SI vositalari)", "5",
         "Chuqur tahlil, ML yoki statistik usullar asosida ijodiy yechim, natijalar ilmiy asoslangan", "To'g'ri tahlil, lekin filtrlash yoki vizualizatsiyada kamchiliklar",
         "Qisman tushunilgan, kodda xatolar, tahlil nazariy", "Bajarilmagan yoki muddatida topshirilmagan"],
        ["Jami", "30", "", "", "", ""]], center=(1,))
    s3 = sec('jn', "Joriy nazorat rubrikasi — 30 ball", "<p>Rubrika talabaning ilmiy algoritmlarni tushunishi, kompyuter kodlarini qo'llay olishi va amaliy mashg'ulotlardagi faolligini baholaydi; ma'lumotlar bazalari (SQL, Astroquery) bilan ishlash va natijalarni Jupyter'da takrorlanuvchan hujjatlashtirish ko'nikmalari ham hisobga olinadi.</p>" + jn, 3)
    import lec_a, lec_b
    sample = []
    for L in (lec_a.LECTURES_A + lec_b.LECTURES_B):
        sample += [L['quiz'][0], L['quiz'][3]]
    on = table(["Natija", "Ball", "Tavsif"], [["18–20 to'g'ri javob", "90–100 %", "Fanning algoritmik mohiyatini to'liq tushunadi, mustaqil mushohada yuritadi"],
                                             ["14–17 to'g'ri javob", "70–89,9 %", "Mohiyatni tushunadi, murakkab sonli usullar yoki ML nazariyasida ba'zi xatolar"],
                                             ["12–13 to'g'ri javob", "60–69,9 %", "Amaliy tushunchalarni qisman egallagan, bazaviy sintaksis savollariga javob beradi"],
                                             ["0–11 to'g'ri javob", "0–59,9 %", "Fan dasturini o'zlashtirmagan"]])
    s4 = sec('on', "Oraliq nazorat rubrikasi — 20 ball", "<p>Oraliq nazorat 12-haftada HEMIS tizimida 20 ta test savoli shaklida o'tkaziladi. Savollar Astropy, SciPy va Pandas bilan ishlash prinsiplari, koordinatalarni o'zgartirish qonuniyatlari va sonli usullarni qamrab oladi.</p>"
             + on + "<h3>Tayyorgarlik testi (M1–M10 mavzulari bo'yicha 20 savol)</h3><p class=\"muted\">Bu o'z-o'zini tekshirish uchun namunaviy test; rasmiy test HEMIS'da o'tkaziladi.</p>" + quiz('on-mashq', sample), 4)
    yn = table(["Baholash mezoni", "Ball", "Yuqori", "Yetarli", "Minimal", "Erishilmagan"], [
        ["Nazariy va algoritmik savollar (1–3-savollar, har biri 10 ball): algoritmni yoritish, tayanch kutubxonalarni to'g'ri qo'llash, mantiqiy izchil bayon", "30", "27–30", "21–26", "18–20", "0–17"],
        ["Keys topshirig'i (4-savol: FITS tozalash, Runge–Kutta, N-jism yoki ML tasniflash — Python dasturida yechish)", "20", "18–20", "14–17", "12–13", "0–11"],
        ["Jami", "50", "", "", "", ""]], center=(1, 2, 3, 4, 5))
    sample_case = ("<h3>Namunaviy yakuniy variant</h3><ol>"
                   "<li>Runge–Kutta 4-tartib usulining formulalarini yozing, uning lokal va global xato tartibini tushuntiring. Nima uchun uzoq muddatli orbital hisoblarda simplektik usullar afzal? (10 ball)</li>"
                   "<li>FITS formatining tuzilishini (HDU, sarlavha, BITPIX, WCS) tushuntiring va CCD kadrni kalibrlash formulasini asoslang. (10 ball)</li>"
                   "<li>Metropolis–Hastings algoritmining qadamlarini yozing; qabul qilish ulushi va burn-in qanday tanlanadi? (10 ball)</li>"
                   "<li><b>Keys (20 ball).</b> Gaia DR3 namunasidan Pleyadalar a'zolarini ajratib, to'da masofasini va uning xatosini baholang; natijani rang–kattalik diagrammasi bilan asoslang va Python kodini izohlang.</li></ol>")
    s5 = sec('yn', "Yakuniy nazorat rubrikasi — 50 ball", "<p>Yakuniy nazorat attestatsiya haftasida yozma ish yoki amaliy yakuniy loyiha himoyasi shaklida o'tkaziladi. Har bir variant 4 ta topshiriqdan iborat: 3 ta nazariy/algoritmik savol va 1 ta amaliy keys.</p>" + yn + sample_case, 5)
    s6 = sec('baho', "Fan bo'yicha bahoni aniqlash", table(["Jami ball", "Baho", "Ta'lim natijalariga erishilganlik tavsifi"], [
        ["90–100", "A'lo (5)", "Ta'lim natijalarini yuqori darajada egallagan; bilimini mustaqil tahlil qiladi va yangi vaziyatlarda qo'llaydi"],
        ["70–89,9", "Yaxshi (4)", "Asosiy ta'lim natijalarini barqaror egallagan; bilim va ko'nikmalarni amaliy vaziyatlarda qo'llaydi"],
        ["60–69,9", "Qoniqarli (3)", "Minimal talab etiladigan natijalarga erishgan, biroq tahlil, asoslash yoki mustaqil qo'llashda cheklovlar mavjud"],
        ["0–59,9", "Qoniqarsiz (2)", "Minimal ta'lim natijalariga yetarli darajada erishmagan"]], center=(0, 1)) +
        callout('warn', "Eslatma", "<p>JN, ON va YaN bo'yicha saralash talabi alohida qo'llaniladi. Bir nazorat turidagi yetishmagan ball boshqa nazorat turidagi yuqori ball hisobiga qoplanmaydi. Barcha topshiriqlarni muvaffaqiyatli bajargan va yetarli ball to'plagan talabaga 5 ECTS kredit beriladi.</p>"), 6)
    calc = ('<div id="grade-calc" class="card"><div class="grid grid-3">'
            + ''.join(f'<label class="control"><span>{t}: <output data-for="{i}"></output> / {mx}</span><input type="range" id="{i}" min="0" max="{mx}" step="1" value="{v}"></label>'
                      for t, i, mx, v in [("1-MT (taqdimot)", 'jn-mt1', 5, 4), ("DF (amaliy ishlar)", 'jn-df', 20, 15), ("2-MT (keys-stadi)", 'jn-mt2', 5, 4), ("Oraliq nazorat", 'on', 20, 15), ("Yakuniy nazorat", 'yn', 50, 38)])
            + '</div><div class="grid grid-2" style="margin-top:1rem"><div class="kpi"><div class="v" id="calc-total">—</div><div class="l">jami ball</div></div><div class="kpi"><div class="v" id="calc-grade" style="font-size:1.3rem">—</div><div class="l">baho</div></div></div>'
            + '<p class="muted" id="calc-detail" style="text-align:center"></p></div>')
    ects = ("<p>Akademik mobillik (kredit ko'chirish) uchun 100 ballik natija ECTS harfli shkalasiga quyidagicha taxminiy muvofiqlashtiriladi. Rasmiy transkriptda OTM tasdiqlagan ECTS baholar taqsimoti jadvali (<span lang=\"en\">grading table</span>, ECTS foydalanuvchi qo'llanmasi, 2015) qo'llaniladi.</p>"
            + table(["Jami ball", "Milliy baho", "ECTS", "Tavsif"], [["90–100", "5", "A", "A'lo"], ["80–89,9", "4", "B", "Juda yaxshi"], ["70–79,9", "4", "C", "Yaxshi"],
                                                               ["65–69,9", "3", "D", "Qoniqarli"], ["60–64,9", "3", "E", "Yetarli"], ["0–59,9", "2", "F (FX)", "Qoniqarsiz: qayta topshirish kerak"]], center=(0, 1, 2)))
    s7a = sec('ects', "ECTS baholash shkalasi", ects, 7)
    apel = ("<ul><li><b>Apellyatsiya.</b> Talaba nazorat natijasiga rozi bo'lmasa, natija e'lon qilingandan keyin OTM nizomida belgilangan muddatda fakultet apellyatsiya komissiyasiga yozma ariza beradi; komissiya ishni qayta ko'rib, qarorini talabaga ma'lum qiladi.</li>"
            "<li><b>Qayta topshirish.</b> Saralash balini to'plamagan nazorat turi (JN, ON yoki YaN) OTM nizomiga muvofiq belgilangan muddatda qayta topshiriladi; boshqa nazorat turlarining ballari saqlanadi.</li>"
            "<li><b>SI va plagiat.</b> SI vositalaridan foydalanish ruxsat etiladi, lekin hisobotda ochiq ko'rsatilishi shart; boshqa birovning kodi yoki matnini manbasiz berish, tekshirilmagan SI natijasini ilmiy xulosa sifatida keltirish topshiriq bahosini bekor qiladi. Batafsil: <a href=\"mustaqil.html#halollik\">akademik halollik va SI qoidalari</a>.</li></ul>")
    s7b = sec('apel', "Apellyatsiya, qayta topshirish va akademik halollik", apel, 8)
    s7 = sec('kalk', "Baho kalkulyatori", "<p>Slayderlar yordamida ballarni kiriting: kalkulyator saralash shartlarini tekshirib, yakuniy bahoni hisoblaydi.</p>" + calc, 9)
    toc = [('tartib', "Umumiy tartib"), ('matritsa', "TN matritsasi"), ('jn', "JN rubrikasi"), ('on', "ON rubrikasi"), ('yn', "YaN rubrikasi"), ('baho', "Bahoni aniqlash"), ('ects', "ECTS shkalasi"), ('apel', "Apellyatsiya"), ('kalk', "Kalkulyator")]
    body = h + doc(toc, s1 + s2 + s3 + s4 + s5 + s6 + s7a + s7b + s7, pager(('mustaqil.html', "Mustaqil ta'lim", "30 mavzu"), ('oqituvchi.html', "O'qituvchi uchun", "Taqvim va tavsiyalar")))
    write('baholash.html', page(f"Baholash mezonlari — {SITE['title']}", "JN 30, ON 20, YaN 50 ball: rubrikalar, TN–nazorat matritsasi, tayyorgarlik testi va baho kalkulyatori.", body, active='baholash.html'))


# ---------------- O'qituvchi uchun ----------------
def build_oqituvchi(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("O'qituvchi uchun", None)], "O'qituvchi uchun", "O'qituvchi uchun qo'llanma", chips([("15 hafta", 'c'), ("haftasiga 4 soat", ''), ("80 daqiqalik dars rejalari", 'a')]), read="taqvim,shablon,model,si,baholash,moslash")
    rows = []
    for w, mt, ctl in O.CALENDAR:
        rows.append([str(w), f'<a href="lecture{w}.html">M{w}. {LECTURES[w - 1][1]}</a>', f'<a href="amaliy{w}.html">A{w}</a>',
                     ', '.join(f'{k} ({MUSTAQIL[k - 1][2]} s)' for k in mt), ctl or '—'])
    s1 = sec('taqvim', "15 haftalik o'quv taqvimi (haftada 4 soat)", table(["Hafta", "Ma'ruza (2 soat)", "Amaliy (2 soat)", "Mustaqil ta'lim mavzulari", "Nazorat"], rows, center=(0, 2)) +
             '<p class="muted" style="font-size:.85rem">Mustaqil ta\'lim jami 90 soat (haftasiga o\'rtacha 6 soat). Nazorat muddatlari HEMIS jadvali bilan muvofiqlashtiriladi.</p>', 1)
    tpl = ('<h3>Ma\'ruza (80 daqiqa)</h3>' + table(["Vaqt", "Bosqich", "Faoliyat"], [["0–10", "Kirish", "Blits-so'rov, motivatsion savol (masalan: «Gaia ma'lumotini qo'lda qayta ishlash mumkinmi?»)"],
                                                                                   ["10–40", "Nazariya", "Asosiy formulalarni keltirib chiqarish; sahifadagi ovozli o'qishdan uyda takrorlash uchun foydalanish"],
                                                                                   ["40–55", "Jonli kod", "Colab'da kodni birga bajarish, parametrni o'zgartirib natijani muhokama qilish"],
                                                                                   ["55–70", "Model", "3D interaktiv model: avval bashorat, keyin tekshiruv; «Ovozli namoyish» proyektorda"],
                                                                                   ["70–80", "Yakun", "10 savolli test (2–3 savol birga), tipik xatolar, mustaqil ish topshirig'i"]])
           + '<h3>Amaliy mashg\'ulot (80 daqiqa)</h3>' + table(["Vaqt", "Bosqich", "Faoliyat"], [["0–10", "Tayyorgarlik", "Colab daftarini ochish, ma'lumotlarni yuklash, maqsadni aniqlash"],
                                                                                                  ["10–30", "Ishlangan masalalar", "O'qituvchi bilan birga 2–3 ta masala, birliklar va tekshiruv usullari"],
                                                                                                  ["30–65", "Kompyuterda modellashtirish", "Juftlikda kod yozish (pair programming), natijani grafikda tekshirish"],
                                                                                                  ["65–75", "O'zaro taqriz", "Juftliklar bir-birining kodini rubrika bo'yicha ko'rib chiqadi (peer review)"],
                                                                                                  ["75–80", "Yakun", "Nazorat savollari, hisobotni HEMIS ga topshirish tartibi"]]))
    s2 = sec('shablon', "Ma'ruza va amaliy dars rejasi shablonlari", tpl, 2)
    mdl = ("<ul><li><b>Bashorat — kuzatish — tushuntirish (POE).</b> Parametrni o'zgartirishdan oldin talabalar natijani bashorat qiladi, so'ng model bilan tekshiriladi va farq muhokama qilinadi.</li>"
           "<li><b>Ovozli namoyish.</b> Har bir modelda 4–6 qadamli avtomatik tushuntirish bor: elektron doskada «Ovozli namoyish» tugmasini bosing; tugagach, boshqaruv talabalarga o'tadi.</li>"
           "<li><b>Model + kod.</b> Model natijasini darhol Python kodi bilan takrorlash talabaga «qora quti» emasligini ko'rsatadi.</li>"
           "<li><b>Cheklovlar.</b> Modellar o'quv maqsadida soddalashtirilgan; ilmiy natijalar uchun Astropy, SciPy va arxiv ma'lumotlaridan foydalanishni eslating.</li></ul>")
    s3 = sec('model', "Interaktiv modellardan foydalanish", mdl, 3)
    si = ("<p>Tavsiya etilgan siyosat: SI — <b>yordamchi</b>, natija uchun javobgar — talaba. Har bir ma'ruzadagi «SI bilan ishlash» bo'limi SI dan to'g'ri foydalanishni (sokratik suhbat, kod taqrizi, natijani tekshirish) o'rgatadi.</p>"
          "<ul><li>Talabalar hisobotda SI dan qanday foydalanganini ko'rsatadi (vosita, maqsad, tekshiruv usuli).</li><li>Himoyada har bir kod qatorini tushuntirish talab qilinadi.</li>"
          "<li>Topshiriqlarni SI osonlikcha yecha olmaydigan qilib loyihalang: haqiqiy ma'lumot, shaxsiy parametrlar (masalan, guruh raqamiga bog'liq), natijani talqin qilish talabi.</li>"
          "<li><a href=\"mustaqil.html#halollik\">Akademik halollik va SI siyosati</a> sahifasini birinchi darsda tanishtiring.</li></ul>")
    s4 = sec('si', "Sun'iy intellekt bo'yicha kurs siyosati (tavsiya)", si, 4)
    bh = ("<ul><li>1-MT (5-hafta) va 2-MT (10-hafta) muddatlarini birinchi haftada e'lon qiling; rubrikalarni oldindan tarqating.</li>"
          "<li>Amaliy ishlar (DF, 20 ball) har mashg'ulotda 20 ballik shkala bo'yicha baholanib, o'rtachasi olinadi; kechikkan ishlar uchun jarima qoidasini oldindan belgilang.</li>"
          "<li>Oraliq nazorat testi savollarini ma'ruzalardagi test va tayyorgarlik testi asosida tuzish mumkin; savollar bankini har yili yangilang.</li>"
          "<li>Yakuniy loyiha (A15) uchun individual variantlar bering va himoyani 5 daqiqalik taqdimot shaklida o'tkazing.</li></ul>")
    s5 = sec('baholash', "Baholashni tashkil etish bo'yicha tavsiyalar", bh, 5)
    ms = ("<p>Darslik ochiq va moslashuvchan. Mazmun <code>gen/</code> papkasidagi Python fayllarida saqlanadi:</p><ul>"
          "<li><code>gen/lec_a.py</code>, <code>gen/lec_b.py</code>, <code>gen/lec_c.py</code> — ma'ruzalar (nazariya, misollar, testlar, ovozli namoyishlar);</li>"
          "<li><code>gen/amaliy_data.py</code> — amaliy mashg'ulotlar va Colab daftarlari; <code>gen/other_data.py</code> — mustaqil ta'lim, lug'at, vositalar, taqvim;</li>"
          "<li><code>js/sims.js</code>, <code>js/sims2.js</code> — interaktiv modellar.</li></ul>"
          "<p>O'zgartirishdan so'ng repozitoriya ildizida <code>python gen/build.py</code> buyrug'i barcha sahifalarni, <code>python tools/run_examples.py</code> esa kod misollarini tekshiradi. GitHub'ga yuklangandan keyin o'zgargan xatboshilar uchun o'zbekcha ovoz fayllari GitHub Actions orqali avtomatik yaratiladi.</p>")
    s6 = sec('moslash', "Darslikni moslashtirish va yangilash", ms, 6)
    toc = [('taqvim', "15 haftalik taqvim"), ('shablon', "Dars rejasi shablonlari"), ('model', "Modellardan foydalanish"), ('si', "SI siyosati"), ('baholash', "Baholash tavsiyalari"), ('moslash', "Moslashtirish")]
    body = h + doc(toc, s1 + s2 + s3 + s4 + s5 + s6, pager(('baholash.html', "Baholash", "Rubrikalar"), ('glossariy.html', "Lug'at", "Atamalar")))
    write('oqituvchi.html', page(f"O'qituvchi uchun qo'llanma — {SITE['title']}", "15 haftalik taqvim, dars rejasi shablonlari, interaktiv modellardan foydalanish, SI siyosati va baholash bo'yicha tavsiyalar.", body, active='oqituvchi.html'))


# ---------------- Lug'at ----------------
def build_glossariy(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("Lug'at", None)], "1-ilova", "Atamalar lug'ati", chips([(f"{len(O.GLOSSARY)} ta atama", 'c'), ("o'zbekcha – inglizcha", 'v')]), read="lugat")
    items = sorted(O.GLOSSARY, key=lambda g: g[0].lower().replace("'", ''))
    rows = ''.join(f'<tr class="g-row"><td><b>{a}</b></td><td><span lang="en">{b}</span></td><td>{c}</td><td><a href="lecture{m}.html">M{m}</a></td></tr>' for a, b, c, m in items)
    tbl = (f'<input class="search" type="search" placeholder="Atama bo\'yicha qidirish (o\'zbekcha yoki inglizcha)…" data-filter="tr.g-row" data-count="g-count" aria-label="Atamalarni qidirish">'
           f'<p class="muted" id="g-count">{len(items)} ta natija</p><div class="tw"><table class="t"><thead><tr><th>Atama</th><th>Inglizcha</th><th>Ta\'rif</th><th>Mavzu</th></tr></thead><tbody>{rows}</tbody></table></div>')
    body = h + f'<div class="container" style="padding:2.2rem 0 3rem"><section class="doc-sec" id="lugat"><h2>Atamalar</h2>{tbl}</section></div>'
    write('glossariy.html', page(f"Atamalar lug'ati — {SITE['title']}", "Astronomiyada kompyuter usullari fanining o'zbekcha–inglizcha atamalar lug'ati, qisqa ta'riflar va mavzu havolalari bilan.", body, active='glossariy.html'))


# ---------------- Vositalar ----------------
def build_vositalar(write, LS):
    h = hero([("Bosh sahifa", 'index.html'), ("Vositalar", None)], "2-ilova", "Dasturiy vositalar va ma'lumotlar arxivlari", chips([("Python ekotizimi", 'c'), ("bepul va ochiq", 'g'), ("arxivlar", 'v')]), read="t1,t2,t3,t4,t5")
    body_s, toc = '', []
    for i, (sid, name, items) in enumerate(O.TOOLS):
        rows = [[f'<b>{n}</b>', p, lic, f'<a href="{u}" rel="noopener">{u.replace("https://", "")[:40]}</a>' if u.startswith('http') else f'<a href="{u}">ichki sahifa</a>', f'<a href="lecture{m}.html">M{m}</a>'] for n, p, lic, u, m in items]
        body_s += sec(sid, name, table(["Vosita", "Vazifasi", "Litsenziya / narx", "Manzil", "Mavzu"], rows), i + 1)
        toc.append((sid, name))
    note = callout('info', "O'rnatish bo'yicha maslahat", "<p>Boshlash uchun eng oddiy yo'l — Google Colab (o'rnatish talab qilinmaydi). Kompyuterda ishlash uchun Miniconda o'rnatib, quyidagi buyruqni bajaring:</p>" +
                   code("conda create -n astro -c conda-forge python=3.12 numpy scipy pandas matplotlib seaborn astropy astroquery scikit-learn emcee jupyterlab\nconda activate astro\njupyter lab", 'bash'))
    body = h + doc(toc, note + body_s, pager(('glossariy.html', "Lug'at", "Atamalar"), ('index.html', "Bosh sahifa", "Darslik tuzilishi")))
    write('vositalar.html', page(f"Dasturiy vositalar — {SITE['title']}", "Python ekotizimi, astronomik dasturlar (Stellarium, DS9, TOPCAT), ma'lumotlar arxivlari (Gaia, SDSS, NASA Exoplanet Archive) va SI yordamchilari.", body, active='vositalar.html'))


# ---------------- 404 va yo'naltirishlar ----------------
def build_misc(write):
    body = ('<section class="page-hero"><div class="container"><div class="eyebrow">404</div><h1>Sahifa topilmadi</h1><p class="lead">So\'ralgan sahifa mavjud emas yoki ko\'chirilgan. Quyidagi bo\'limlardan foydalaning:</p>'
            '<div class="btn-row"><a class="primary" href="index.html">Bosh sahifa</a><a class="secondary" href="index.html#maruzalar">Ma\'ruzalar</a><a class="secondary" href="index.html#amaliy">Amaliy mashg\'ulotlar</a><a class="secondary" href="glossariy.html">Lug\'at</a></div></div></section>')
    write('404.html', page(f"Sahifa topilmadi — {SITE['title']}", "Sahifa topilmadi.", body, katex=False))
    red = {f'lab{n}.html': (f'amaliy{n}.html', f"A{n} amaliy mashg'uloti") for n in range(1, 16)}
    red.update({'fan-dasturi.html': ('annotatsiya.html#fan', "Fan ma'lumotlari"), 'simulyatorlar.html': ('index.html#modellar', "Interaktiv modellar"), 'main_portal.html': ('index.html', "Bosh sahifa")})
    for src, (dst, name) in red.items():
        write(src, f'<!doctype html><html lang="uz"><head><meta charset="UTF-8"><title>{name} — {SITE["title"]}</title><meta http-equiv="refresh" content="0; url={dst}">'
                   f'<link rel="canonical" href="{dst}"><meta name="robots" content="noindex"></head><body><p>Sahifa ko\'chirildi: <a href="{dst}">{name}</a>.</p></body></html>\n')


def build_seo(root):
    pages = ['index.html', 'annotatsiya.html'] + [f'lecture{n}.html' for n in range(1, 16)] + [f'amaliy{n}.html' for n in range(1, 16)] + ['mustaqil.html', 'baholash.html', 'oqituvchi.html', 'glossariy.html', 'vositalar.html']
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE["url"]}{p}</loc><lastmod>{C.UPDATED}</lastmod></url>\n' for p in pages) + '</urlset>\n'
    (root / 'sitemap.xml').write_text(sm, encoding='utf-8')
    (root / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE["url"]}sitemap.xml\n', encoding='utf-8')


# ---------------- Colab daftarlari ----------------
def md(s):
    s = re.sub(r'<code>(.*?)</code>', r'`\1`', s)
    s = re.sub(r'<b>(.*?)</b>', r'**\1**', s)
    s = re.sub(r'<li>', '- ', s)
    s = re.sub(r'</(p|li|h3|div)>', '\n', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = H.unescape(s)
    s = s.replace(r'\(', '$').replace(r'\)', '$')
    parts = re.split(r'(\$[^$]*\$)', s)
    s = ''.join(p if p.startswith('$') else to_new(norm_apos(p)) for p in parts)
    return re.sub(r'\n{3,}', '\n\n', s).strip()


def nb(cells):
    out = []
    for i, (kind, src) in enumerate(cells):
        lines = src.strip('\n').split('\n')
        src_l = [ln + '\n' for ln in lines[:-1]] + [lines[-1]]
        c = {"cell_type": kind, "id": f"c{i:02d}", "metadata": {}, "source": src_l}
        if kind == 'code':
            c.update({"execution_count": None, "outputs": []})
        out.append(c)
    return {"cells": out, "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}, "colab": {"provenance": []}},
            "nbformat": 4, "nbformat_minor": 5}


def manim_cell(src):
    """Colab/Jupyter'da Manim sahnasini render qilish: %%manim katak sehrli buyrug'i (birinchi qatorda bo'lishi shart)."""
    scene = re.search(r'class (\w+)\(', src).group(1)
    return f"%%manim -qm -v WARNING {scene}\n" + src.strip('\n')


def build_notebooks(root, LS):
    d = root / 'notebooks'
    d.mkdir(exist_ok=True)
    head = md(f"*{SITE['title']}* — interaktiv elektron darslik ({SITE['univ']}). Litsenziya: CC BY-SA 4.0. Onlayn: {SITE['url']}\n\n*Sinovdan o'tgan versiyalar:* Python 3.13, NumPy 2.5, SciPy 1.18, pandas 3.0, Matplotlib 3.11, Astropy 8.0, scikit-learn 1.10 ([requirements.txt]({SITE['repo']}/blob/main/requirements.txt)). Natija farq qilsa, versiyalarni `import numpy; print(numpy.__version__)` bilan tekshiring.")
    for A in amaliy_data.AMALIY_LIST:
        n = A['n']
        cells = [('markdown', f"# A{n}. {md(AMALIY[n - 1][1])}\n\n{head}\n\n**Maqsad.** {md(A['goal'])}\n\nSahifa: {SITE['url']}amaliy{n}.html")]
        setup = []
        if n == 9:
            setup.append("!pip install -q astroquery   # 3-qadam (SDSS spektri) uchun")
        if n == 13:
            setup.append("!pip install -q emcee corner")
        if n == 14:
            setup.append("!pip install -q astroquery")
        if n == 10:
            setup.append("!pip install -q lightkurve   # 4-qadam uchun")
        if n == 11:
            setup.append("# Manim (2- va 3-qadamlar uchun), qo'llanma: https://docs.manim.community\n!sudo apt-get -qq install -y libcairo2-dev libpango1.0-dev ffmpeg > /dev/null\n!pip install -q manim   # Colab: bir marta, ≈ 1–2 daqiqa\nfrom manim import *   # %%manim sehrli buyrug'ini yoqadi")
        if setup:
            cells.append(('code', '\n'.join(setup)))
        cells.append(('markdown', "## Qisqacha nazariya\n\n" + md(A['theory'])))
        for i, st in enumerate(A['steps']):
            note = " *(internet talab qilinadi)*" if st.get('net') else (" *(Manim o'rnatilgan muhitda: `%%manim -qm SahnaNomi` yoki terminalda `manim -pql`)*" if st.get('norun') else '')
            cells.append(('markdown', f"## {i + 1}-qadam. {md(st['title'])}{note}\n\n{md(st['text'])}"))
            cells.append(('code', manim_cell(st['code']) if st.get('norun') else st['code'].strip('\n')))
        q = '\n'.join(f"{k + 1}. {md(x)}" for k, x in enumerate(A['questions']))
        cells.append(('markdown', f"## Nazorat savollari\n\n{q}\n\n## Xulosa\n\n*(Natijalaringizni shu yerda izohlang: nima topildi, qanday tekshirildi, qanday cheklovlar bor.)*"))
        (d / f'A{n:02d}.ipynb').write_text(json.dumps(nb(cells), ensure_ascii=False, indent=1), encoding='utf-8')
    for n, L in LS.items():
        cells = [('markdown', f"# M{n}. {md(LECTURES[n - 1][2])}\n\n{head}\n\n**Maqsad.** {md(L['goal'])}\n\nSahifa: {SITE['url']}lecture{n}.html"),
                 ('markdown', f"## Ishlangan misol\n\n{md(L['example']['cond'])}")]
        if L['code'].get('norun'):
            cells.append(('markdown', "*Manim sahnasi: avval quyidagi katakda Manim o'rnatiladi (Colab), so'ng `%%manim` katagi videoni shu yerda ko'rsatadi. Manim'siz variant — keyingi bo'limda.*"))
            cells.append(('code', "!sudo apt-get -qq install -y libcairo2-dev libpango1.0-dev ffmpeg > /dev/null\n!pip install -q manim   # Colab: bir marta, ≈ 1–2 daqiqa\nfrom manim import *   # %%manim sehrli buyrug'ini yoqadi"))
        if L['code'].get('net'):
            cells.append(('markdown', "*Internet talab qilinadi; astroquery kerak bo'lsa: `!pip install astroquery`.*"))
        cells.append(('code', manim_cell(L['code']['src']) if L['code'].get('norun') else L['code']['src'].strip('\n')))
        if L.get('code_alt'):
            cells += [('markdown', f"## {md(L['code_alt']['title'])}"), ('code', L['code_alt']['src'].strip('\n'))]
        tasks = '\n'.join(f"{k + 1}. {md(t)}" for k, t in enumerate(L['model_tasks']))
        cells.append(('markdown', f"## Mustaqil topshiriqlar\n\n{tasks}"))
        (d / f'M{n:02d}.ipynb').write_text(json.dumps(nb(cells), ensure_ascii=False, indent=1), encoding='utf-8')


def build_all(write, LS):
    build_amaliy(write, LS)
    build_index(write, LS)
    build_annotatsiya(write, LS)
    build_mustaqil(write, LS)
    build_baholash(write, LS)
    build_oqituvchi(write, LS)
    build_glossariy(write, LS)
    build_vositalar(write, LS)
    build_misc(write)
    build_seo(ROOT)
    build_notebooks(ROOT, LS)
