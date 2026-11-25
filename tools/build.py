# -*- coding: utf-8 -*-
"""Statik sahifalarni yaratadi: python3 tools/build.py  (loyiha ildizidan)"""
import html, re, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from data import LECTURES, LABS, MUSTAQIL, GLOSSARY

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TITLE = "Astronomiyada kompyuter usullari"
DESC = "“Astronomiyada kompyuter usullari” fanining elektron o‘quv platformasi: 15 ma’ruza, 15 amaliy mashg‘ulot, 30 mustaqil topshiriq, Python kodlari va interaktiv simulyatorlar."
e = lambda s: html.escape(s, quote=True)

SIMS = {
 "orbit": ("Ikki jism: Eyler va Runge–Kutta 4 usullarini taqqoslash", "Ekssentrisitet va qadam sonini o‘zgartiring. Eyler usulida orbita ochilib ketadi va energiya xatosi o‘sadi; RK4 da esa xato juda kichik qoladi. Nuqtali ellips — Keplerning aniq yechimi.", 6),
 "nbody": ("N-jism simulyatsiyasi (leapfrog integratori)", "Chenciner–Montgomery «sakkiz» yechimi va Quyosh–sayyora–yo‘ldosh tizimi. Leapfrog energiyani uzoq vaqt saqlaydi.", 7),
 "kepler": ("Kepler tenglamasi: Nyuton–Rafson iteratsiyalari", "M va e ni o‘zgartiring: jadvalda har iteratsiyada E qanday aniqlashishi ko‘rinadi, rasmda ekssentrik anomaliya aks etadi.", 8),
 "transit": ("Ekzoplaneta tranzit yorug‘lik egri chizig‘i", "Yulduz diski kvadratik limb darkening bilan sonli integrallanadi. Chuqurlik taxminan (R_p/R_*)² ga teng.", 10),
 "planck": ("Plank nurlanishi, Vin va Stefan–Bolsman qonunlari", "Haroratni o‘zgartirib spektr cho‘qqisi siljishini kuzating; radius bilan birga yulduz yorqinligi hisoblanadi.", 3),
 "montecarlo": ("Monte-Karlo usuli: π ni baholash va xatoning 1/√N qonuni", "Nuqtalar sonini oshirgan sari xato 1/√N qonuni bo‘yicha kamayadi — astrostatistikada noaniqlikni baholash asosi.", 13),
}

def hl(code):
    s = html.escape(code, quote=False)
    kw = r"\b(import|from|def|return|for|in|if|else|elif|with|as|class|while|raise|not|and|or|True|False|None|if|break|lambda|print)\b"
    pat = re.compile(r'(?P<c>#[^\n]*)|(?P<s>"""[\s\S]*?"""|f?"[^"\n]*"|f?\'[^\'\n]*\')|(?P<k>' + kw + r')|(?P<n>\b\d[\d_]*\.?\d*(?:e-?\d+)?\b)')
    def sub(m):
        for g, cl in (("c", "c"), ("s", "s"), ("k", "k"), ("n", "n")):
            if m.group(g) is not None:
                return '<span class="%s">%s</span>' % (cl, m.group(0))
        return m.group(0)
    return pat.sub(sub, s)

def code_block(code, label="Python"):
    return '<div class="code"><span class="lab">%s</span><button class="copy" type="button" aria-label="Kodni nusxalash">Nusxa</button><pre><code>%s</code></pre></div>' % (label, hl(code))

LOGO = '<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#0B1E3A"/><ellipse cx="20" cy="20" rx="14" ry="6" fill="none" stroke="#7DD3FC" stroke-width="1.6" transform="rotate(-25 20 20)"/><circle cx="20" cy="20" r="5" fill="#FCD34D"/><circle cx="31" cy="14" r="2.4" fill="#fff"/></svg>'

NAV = [("fan-dasturi.html", "Fan dasturi"), ("index.html#maruzalar", "Ma’ruzalar"), ("index.html#amaliyot", "Amaliyot"), ("mustaqil.html", "Mustaqil ta’lim"), ("simulyatorlar.html", "Simulyatorlar"), ("glossariy.html", "Lug‘at")]

def page(fname, title, body, desc=DESC, head_extra="", scripts=("js/app.js",)):
    nav = "".join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if h == fname else "", t) for h, t in NAV)
    sc = "".join('<script src="%s" defer></script>' % s for s in scripts)
    full = """<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:type" content="website">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/main.css">
</head>
<body>
<a class="skip" href="#main">Asosiy mazmunga o‘tish</a>
<header class="site-head"><div class="wrap head-in">
<a class="brand" href="index.html">%(logo)s<span>%(site)s<small>Qo‘qon davlat universiteti · Astronomiya</small></span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menyu</button>
<nav class="nav-links" id="nav" aria-label="Asosiy navigatsiya">%(nav)s</nav>
</div></header>
<main id="main">
%(body)s
</main>
<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div><h3>%(site)s</h3><p>Qo‘qon davlat universiteti, Tabiiy fanlar va iqtisodiyot fakulteti. Ta’lim yo‘nalishi: 60530700 – Astronomiya (kunduzgi). Fan kodi: AKU1405.</p></div>
<div><h3>Bo‘limlar</h3><ul><li><a href="fan-dasturi.html">Fan dasturi va baholash</a></li><li><a href="mustaqil.html">Mustaqil ta’lim</a></li><li><a href="simulyatorlar.html">Simulyatorlar</a></li><li><a href="glossariy.html">Atamalar lug‘ati</a></li></ul></div>
<div><h3>Rasmiy hujjatlar</h3><ul><li><a href="https://docs.astropy.org">Astropy hujjatlari</a></li><li><a href="https://numpy.org/doc/">NumPy hujjatlari</a></li><li><a href="https://scipy.org/">SciPy</a></li></ul></div>
</div>
<div class="copy-line">Dastur tuzuvchisi: Meliqo‘ziyev D. J., Qo‘qon DU Fizika va astronomiya kafedrasi. © 2026</div>
</div></footer>
%(sc)s
</body>
</html>
""" % dict(title=e(title), desc=e(desc), logo=LOGO, site=TITLE, nav=nav, body=body, sc=sc)
    with open(os.path.join(ROOT, fname), "w", encoding="utf-8") as f:
        f.write(full)

def sim_box(key, num=True):
    t, d, _ = SIMS[key]
    return '<section class="sim" aria-label="%s"><div class="sim-title">%s</div><p>%s</p><div data-sim="%s"></div></section>' % (e(t), e(t), e(d), key)

def head(crumbs, h1, chips):
    cr = " › ".join(crumbs)
    return '<section class="page-head"><div class="wrap"><div class="crumbs">%s</div><h1>%s</h1><ul class="chips">%s</ul></div></section>' % (cr, e(h1), "".join("<li>%s</li>" % e(c) for c in chips))

# ---------- ma'ruzalar ----------
for i, L in enumerate(LECTURES):
    n = L["n"]
    prev = '<a href="lecture%d.html">← M%d</a>' % (n - 1, n - 1) if n > 1 else '<a href="index.html#maruzalar">← Barcha ma’ruzalar</a>'
    nxt = '<a href="lecture%d.html">M%d →</a>' % (n + 1, n + 1) if n < 15 else '<a href="index.html#amaliyot">Amaliyotlar →</a>'
    pts = "".join("<li>%s</li>" % e(p) for p in L["points"])
    det = "".join("<li>%s</li>" % e(p) for p in L["details"])
    qs = "".join("<li>%s</li>" % e(q) for q in L["q"])
    sim = sim_box(L["sim"]) if L.get("sim") else ""
    body = head(['<a href="index.html">Bosh sahifa</a>', '<a href="index.html#maruzalar">Ma’ruzalar</a>', "M%d" % n], "M%d. %s" % (n, L["title"]), ["Ma’ruza", "2 soat", "M%d / 15" % n])
    body += """<div class="wrap layout"><article class="prose">
<h2>Mavzu rejasi</h2><ol>%s</ol>
<h2>Asosiy g‘oya</h2><p>%s</p>
<h2>Muhim tushunchalar</h2><ul>%s</ul>
<h2>Python kodi</h2>%s
%s
<h2>Mustahkamlash savollari</h2><ol>%s</ol>
<div class="pager">%s%s</div>
</article>
<aside class="side">
<div class="panel"><h3>Shu mavzu bo‘yicha</h3><ul><li><a href="lab%d.html">Amaliy mashg‘ulot A%d</a></li><li><a href="mustaqil.html">Mustaqil ta’lim topshiriqlari</a></li><li><a href="glossariy.html">Atamalar lug‘ati</a></li></ul></div>
<div class="panel"><h3>Tavsiya etilgan manbalar</h3><ul><li><a href="https://docs.astropy.org">Astropy hujjatlari</a></li><li><a href="https://numpy.org/doc/">NumPy hujjatlari</a></li><li><a href="https://scipy.org/">SciPy</a></li></ul></div>
</aside></div>""" % (pts, e(L["intro"]), det, code_block(L["code"]), sim, qs, prev, nxt, L["lab"], L["lab"])
    page("lecture%d.html" % n, "M%d. %s — %s" % (n, L["title"].split(".")[0].split(" (")[0][:70], TITLE), body, desc=L["intro"][:155], scripts=("js/app.js", "js/sims.js") if L.get("sim") else ("js/app.js",))

# ---------- amaliyotlar ----------
for i, (title, steps) in enumerate(LABS):
    n = i + 1
    L = LECTURES[i]
    prev = '<a href="lab%d.html">← A%d</a>' % (n - 1, n - 1) if n > 1 else '<a href="index.html#amaliyot">← Barcha amaliyotlar</a>'
    nxt = '<a href="lab%d.html">A%d →</a>' % (n + 1, n + 1) if n < 15 else '<a href="mustaqil.html">Mustaqil ta’lim →</a>'
    st = "".join("<li>%s</li>" % e(s) for s in steps)
    sim = sim_box(L["sim"]) if L.get("sim") else ""
    body = head(['<a href="index.html">Bosh sahifa</a>', '<a href="index.html#amaliyot">Amaliyot</a>', "A%d" % n], "A%d. %s" % (n, title), ["Amaliy mashg‘ulot", "2 soat", "A%d / 15" % n])
    body += """<div class="wrap layout"><article class="prose">
<h2>Topshiriq bosqichlari</h2><ol>%s</ol>
<h2>Kod shabloni</h2><p>Boshlang‘ich kod M%d ma’ruzada keltirilgan. Uni Jupyter/Colab daftariga ko‘chirib, o‘z ma’lumotingiz bilan to‘ldiring.</p>%s
%s
<h2>Hisobotga qo‘yiladigan talab</h2><ul><li>Kod ishlaydigan va izohlangan bo‘lishi kerak (Jupyter Notebook).</li><li>Har bir grafikda o‘q nomi va birligi ko‘rsatilsin.</li><li>Natijaning to‘g‘riligi tekshiruv orqali asoslansin (masalan, energiya saqlanishi, qiymatning ma’lum qiymat bilan solishtirilishi).</li><li>Xulosada usulning cheklovi va xatoligi qayd etilsin.</li></ul>
<div class="pager">%s%s</div>
</article>
<aside class="side"><div class="panel"><h3>Bog‘liq materiallar</h3><ul><li><a href="lecture%d.html">Ma’ruza M%d</a></li><li><a href="mustaqil.html">Mustaqil ta’lim</a></li><li><a href="fan-dasturi.html#baholash">Baholash mezonlari</a></li></ul></div></aside></div>""" % (st, n, code_block(L["code"]), sim, prev, nxt, n, n)
    page("lab%d.html" % n, "A%d. %s — %s" % (n, title[:60], TITLE), body, desc=title[:155], scripts=("js/app.js", "js/sims.js") if L.get("sim") else ("js/app.js",))

# ---------- mustaqil ----------
tot = sum(h for _, h in MUSTAQIL)
rows = "".join('<div class="task" id="mt-%02d"><b class="n">%d</b><span>%s</span><span class="hrs">%d soat</span></div>' % (i + 1, i + 1, e(t), h) for i, (t, h) in enumerate(MUSTAQIL))
body = head(['<a href="index.html">Bosh sahifa</a>', "Mustaqil ta’lim"], "Mustaqil ta’lim topshiriqlari", ["%d ta topshiriq" % len(MUSTAQIL), "%d soat" % tot, "Joriy nazoratda baholanadi"])
body += '<div class="wrap" style="padding:2.5rem 0 3rem"><p class="sub" style="max-width:70ch">Mustaqil ta’lim topshiriqlari natijasi taqdimot yoki Jupyter hisobot ko‘rinishida himoya qilinadi (1-MT). Har bir topshiriq mos ma’ruza va amaliyotdagi usullarga tayanadi.</p>%s</div>' % rows
page("mustaqil.html", "Mustaqil ta’lim — " + TITLE, body, desc="30 ta mustaqil ta’lim topshirig‘i, jami %d soat." % tot)

# ---------- simulyatorlar ----------
body = head(['<a href="index.html">Bosh sahifa</a>', "Simulyatorlar"], "Interaktiv simulyatorlar", ["%d ta simulyator" % len(SIMS), "Brauzerda ishlaydi", "Telefon va kompyuter"])
body += '<div class="wrap" style="padding:2.5rem 0 3rem"><p class="sub" style="max-width:70ch">Har bir simulyator ma’ruzadagi sonli usulni ishlatadi. Parametrlarni o‘zgartirib, usulning aniqligi va fizik qonuniyatlarni kuzating.</p>%s</div>' % "".join(sim_box(k) + '<p><a href="lecture%d.html">Tegishli ma’ruzani ochish (M%d) →</a></p>' % (SIMS[k][2], SIMS[k][2]) for k in SIMS)
page("simulyatorlar.html", "Simulyatorlar — " + TITLE, body, desc="Kepler orbitasi, N-jism, tranzit, Plank va Monte-Karlo simulyatorlari.", scripts=("js/app.js", "js/sims.js"))

# ---------- glossariy ----------
gl = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(a), e(b)) for a, b in GLOSSARY)
body = head(['<a href="index.html">Bosh sahifa</a>', "Lug‘at"], "Atamalar lug‘ati", ["%d ta atama" % len(GLOSSARY)])
body += '<div class="wrap" style="padding:2.5rem 0 3rem"><label for="gl-q" class="sim-lab">Atama qidirish</label><br><input id="gl-q" class="search" type="search" placeholder="Masalan: parallaks"><dl class="gl">%s</dl></div>' % gl
page("glossariy.html", "Atamalar lug‘ati — " + TITLE, body, desc="Fan atamalari: parallaks, FITS, Kepler tenglamasi, Monte-Karlo va boshqalar.")

# ---------- fan dasturi ----------
TN = [
 ("TN1", "Bilim", "Zamonaviy astronomiyada qo‘llaniladigan hisoblash usullari, sonli algoritmlar va ularning matematik asoslari to‘g‘risida bilimga ega bo‘lishi kerak"),
 ("TN2", "Bilim", "Python dasturlash tili va uning ilmiy kutubxonalari (NumPy, SciPy, Astropy, Pandas, Matplotlib) haqida bilimga ega bo‘lishi kerak"),
 ("TN3", "Bilim", "Astronomik ma’lumotlar formatlari (FITS, VOTable), ularni saqlash va qayta ishlash tamoyillari haqida bilimga ega bo‘lishi kerak"),
 ("TN4", "Bilim", "Statistik xulosa chiqarish, ehtimollik nazariyasi va Bayes yondashuvining astronomik masalalarga tatbiqi to‘g‘risida bilimga ega bo‘lishi kerak"),
 ("TN5", "Bilim", "Mashinali o‘qitish va chuqur o‘qitishning astronomik tasniflash hamda aniqlash masalalaridagi o‘rni haqida bilimga ega bo‘lishi kerak"),
 ("TN6", "Bilim", "Yuqori unumdorlikli hisoblash va parallel dasturlashning zamonaviy astrofizik tadqiqotlardagi ahamiyati haqida bilimga ega bo‘lishi kerak"),
 ("TN7", "Ko‘nikma", "Python tilida astronomik ma’lumotlarni yig‘ish, tozalash, tahlil qilish va vizualizatsiya qila oladi"),
 ("TN8", "Ko‘nikma", "Sonli usullar (differensiallash, integrallash, differensial tenglamalarni yechish) yordamida astrofizik jarayonlarni modellashtira oladi"),
 ("TN9", "Ko‘nikma", "MCMC va boshqa statistik usullar yordamida kuzatuv ma’lumotlaridan fizik parametrlarni baholay oladi"),
 ("TN10", "Ko‘nikma", "Mashinali o‘qitish algoritmlarini astronomik obyektlarni tasniflash va anomaliyalarni aniqlash masalalariga qo‘llay oladi"),
]
tn = "".join("<tr><td><b>%s</b></td><td>%s</td><td>%s</td></tr>" % (a, b, e(c)) for a, b, c in TN)
body = head(['<a href="index.html">Bosh sahifa</a>', "Fan dasturi"], "“Astronomiyada kompyuter usullari” fanining o‘quv dasturi", ["Majburiy fan", "4-semestr", "5 ECTS", "150 soat"])
body += """<div class="wrap layout"><article class="prose">
<h2>Fan ma’lumotlari</h2>
<div class="tw"><table><tbody>
<tr><th>Fan kodi</th><td>AKU1405</td></tr>
<tr><th>O‘quv yili / semestr</th><td>2026/2027 · 4-semestr</td></tr>
<tr><th>Ta’lim yo‘nalishi</th><td>60530700 – Astronomiya (kunduzgi ta’lim shakli)</td></tr>
<tr><th>Ta’lim tili</th><td>O‘zbek</td></tr>
<tr><th>Haftalik dars soati</th><td>4 soat</td></tr>
<tr><th>Jami yuklama</th><td>150 soat: ma’ruza 30, amaliy 30, mustaqil ta’lim 90</td></tr>
<tr><th>Kredit</th><td>5 ECTS</td></tr>
</tbody></table></div>
<h2>Fanning maqsadi</h2>
<p>Zamonaviy astronomiya sohasida faoliyat yurituvchi mutaxassis (tadqiqotchi, muhandis yoki pedagog) uchun zarur darajada talabalarda hisoblash usullari, dasturlash vositalari va sun’iy intellekt texnologiyalariga oid bilim, ko‘nikma va amaliy kompetensiyalarni astronomik ma’lumotlarni tahlil qilish tajribasi asosida shakllantirish.</p>
<p>Fanning vazifasi — talabalarni sonli usullar, statistik xulosa chiqarish, mashinali va chuqur o‘qitish hamda generativ sun’iy intellekt (LLM) asoslari bilan qurollantirish, ularda Python va uning ilmiy kutubxonalari (NumPy, SciPy, Astropy) yordamida astronomik masalalarni mustaqil yechish va natijalarni tanqidiy baholagan holda taqdim etish ko‘nikmasini hosil qilish.</p>
<h2>Boshlang‘ich bilimlar</h2>
<ul><li>Oliy matematika (MA 11210)</li><li>Mexanika va molekulyar fizika (MMF 11212)</li><li>Umumiy astronomiya (FP 11234562)</li><li>Informatika va dasturlash asoslari</li></ul>
<h2>Ta’lim natijalari</h2>
<div class="tw"><table><thead><tr><th>Kod</th><th>Tur</th><th>Mazmuni</th></tr></thead><tbody>%s</tbody></table></div>
<h2 id="baholash">Baholash tartibi</h2>
<p>Baholash 100 ballik tizimda: joriy, oraliq va yakuniy nazorat. Har bir nazorat turidan o‘tish uchun maksimal ballning kamida 60 foizi to‘planishi shart; bir turdagi yetishmagan ball boshqasi hisobiga qoplanmaydi.</p>
<div class="tw"><table><thead><tr><th>Nazorat turi</th><th class="r">Maks. ball</th><th class="r">Saralash balli</th><th>Shakli</th></tr></thead><tbody>
<tr><td>Joriy nazorat (JN)</td><td class="r">30</td><td class="r">18</td><td>Mustaqil ta’lim taqdimoti va himoyasi, fizik masalani tahlil qilish va yechim modelini tuzish, keys-stadi tahlili</td></tr>
<tr><td>Oraliq nazorat (ON)</td><td class="r">20</td><td class="r">12</td><td>Test</td></tr>
<tr><td>Yakuniy nazorat (YaN)</td><td class="r">50</td><td class="r">30</td><td>Yozma ish yoki amaliy yakuniy loyiha himoyasi</td></tr>
<tr><td><b>Jami</b></td><td class="r"><b>100</b></td><td class="r">—</td><td></td></tr>
</tbody></table></div>
<div class="tw"><table><thead><tr><th>Jami ball</th><th>Baho</th></tr></thead><tbody>
<tr><td>90–100</td><td>A’lo</td></tr><tr><td>70–89,9</td><td>Yaxshi</td></tr><tr><td>60–69,9</td><td>Qoniqarli</td></tr><tr><td>0–59,9</td><td>Qoniqarsiz</td></tr></tbody></table></div>
<h2>Ta’lim texnologiyalari</h2>
<ul><li>Ma’ruzalar (multimedia taqdimotlar bilan)</li><li>Amaliy mashg‘ulotlar (Jupyter Notebook asosida kod yozish va ishga tushirish)</li><li>Loyihaga asoslangan o‘qitish</li><li>Interfaol keys-stadilar va muammoli vaziyatlarni tahlil qilish</li><li>Hamkorlikda ishlash, kodni o‘zaro taqrizlash (peer-review)</li><li>Ilmiy hisobotlar tayyorlash va yakuniy loyihani himoya qilish</li></ul>
<h2>Foydalanilgan adabiyotlar</h2>
<h3>Asosiy</h3>
<ol><li>R.F. Ziyaxanov, S.N. Nuritdinov, I.U. Tadjibayev. Amaliy va umumiy astrofizika. I-qism. — Toshkent, 2017.</li><li>S. Xaydarova. Kompyuterli modellashtirish. — 2025.</li></ol>
<h3>Qo‘shimcha</h3>
<ol><li>Press W.H., Teukolsky S.A., Vetterling W.T., Flannery B.P. Numerical Recipes: The Art of Scientific Computing, 3rd Edition. — Cambridge University Press, 2007.</li><li>Feigelson E.D., Babu G.J. Modern Statistical Methods for Astronomy: With R Applications. — Cambridge University Press, 2012.</li><li>Foreman-Mackey D. va boshq. emcee: The MCMC Hammer // Publications of the Astronomical Society of the Pacific, 2013.</li><li>Hogg D.W., Foreman-Mackey D. va boshq. Data Analysis Recipes maqolalar seriyasi // arXiv, 2010–2018.</li><li>Bodenheimer P., Laughlin G., Różyczka M., Yorke H.W. Numerical Methods in Astrophysics: An Introduction. — CRC Press / Taylor &amp; Francis, 2007.</li></ol>
<h3>Axborot manbalari</h3>
<ol><li><a href="https://docs.astropy.org">docs.astropy.org</a> — Astropy rasmiy texnik hujjatlari</li><li><a href="https://numpy.org/doc/">numpy.org/doc</a> — NumPy rasmiy hujjatlari</li><li><a href="https://scipy.org/">scipy.org</a> — SciPy rasmiy hujjatlari</li><li><a href="https://astro-330.github.io/intro.html">astro-330.github.io</a> — Garvard universiteti «Astro 330: Scientific Computing in Astrophysics» kursi</li><li><a href="https://ocw.mit.edu/courses/12-010-computational-methods-of-scientific-programming-fall-2024/">MIT OpenCourseWare 12.010</a> — Computational Methods of Scientific Programming</li></ol>
</article>
<aside class="side"><div class="panel"><h3>Tuzuvchi va taqrizchi</h3><ul><li>Tuzuvchi: Meliqo‘ziyev Dadaqo‘zi Jo‘raqo‘ziyevich — Qo‘qon DU Fizika va astronomiya kafedrasi v.v.b. dotsenti, PhD</li><li>Taqrizchi: M. Qo‘chqorov — f.-m.f.b.f.d. (PhD), dotsent, Fizika va astronomiya kafedrasi mudiri</li></ul></div>
<div class="panel"><h3>Tezkor havolalar</h3><ul><li><a href="index.html#maruzalar">15 ta ma’ruza</a></li><li><a href="index.html#amaliyot">15 ta amaliyot</a></li><li><a href="mustaqil.html">Mustaqil ta’lim</a></li></ul></div></aside></div>""" % tn
page("fan-dasturi.html", "Fan dasturi — " + TITLE, body, desc="Fanning maqsadi, ta’lim natijalari, soatlar taqsimoti, baholash mezonlari va adabiyotlar.")

# ---------- bosh sahifa ----------
lec_cards = "".join('<li><a href="lecture%d.html"><span class="num">M%d</span><span class="tt">%s</span><span class="hr">2 soat</span></a></li>' % (L["n"], L["n"], e(L["title"])) for L in LECTURES)
lab_cards = "".join('<li><a href="lab%d.html"><span class="num">A%d</span><span class="tt">%s</span><span class="hr">2 soat</span></a></li>' % (i + 1, i + 1, e(t)) for i, (t, _) in enumerate(LABS))
sim_cards = "".join('<li><a href="simulyatorlar.html"><span class="num">M%d</span><span class="tt"><b>%s</b><br>%s</span></a></li>' % (SIMS[k][2], e(SIMS[k][0]), e(SIMS[k][1])) for k in SIMS)
mt_cards = ""
HERO_ART = """<svg class="hero-art" viewBox="0 0 400 400" role="img" aria-label="Quyosh atrofida aylanuvchi sayyoralar orbitalari"><circle cx="200" cy="200" r="60" fill="none" stroke="#fff" stroke-opacity=".25"/><circle cx="200" cy="200" r="110" fill="none" stroke="#fff" stroke-opacity=".25"/><ellipse cx="200" cy="200" rx="180" ry="120" fill="none" stroke="#fff" stroke-opacity=".25" transform="rotate(-20 200 200)"/><circle cx="200" cy="200" r="22" fill="#FCD34D"/><g class="orb b"><circle cx="260" cy="200" r="7" fill="#7DD3FC"/></g><g class="orb"><circle cx="310" cy="200" r="10" fill="#F9A8D4"/></g><g class="orb c"><circle cx="20" cy="200" r="8" fill="#86EFAC"/></g></svg>"""
body = """<section class="hero"><div class="stars"></div><div class="wrap hero-grid"><div>
<span class="kicker">Qo‘qon davlat universiteti · Astronomiya yo‘nalishi</span>
<h1>Astronomiyada kompyuter usullari</h1>
<p class="lead">Python, sonli usullar, astrostatistika va mashinali o‘qitish yordamida astronomik ma’lumotlarni tahlil qilish va jarayonlarni modellashtirish bo‘yicha elektron o‘quv platformasi.</p>
<div class="cta"><a class="btn primary" href="#maruzalar">Ma’ruzalarni ochish</a><a class="btn secondary" href="fan-dasturi.html">Fan dasturi</a></div>
</div>%s</div></section>
<section class="stats" aria-label="Fan hajmi"><div class="wrap"><ul><li><b>15</b><span>ma’ruza (30 soat)</span></li><li><b>15</b><span>amaliy mashg‘ulot (30 soat)</span></li><li><b>30</b><span>mustaqil topshiriq (90 soat)</span></li><li><b>5</b><span>ECTS kredit</span></li></ul></div></section>
<section class="section"><div class="wrap"><h2>Platforma bo‘limlari</h2><p class="sub">Dastur mazmuni, interaktiv simulyatorlar va atamalar lug‘ati bir joyda.</p><div class="cards">
<a class="card" href="fan-dasturi.html"><span class="num">Dastur</span><h3>Fan dasturi, ta’lim natijalari va baholash</h3><p>Maqsad, TN1–TN10, JN/ON/YaN ballari, adabiyotlar.</p></a>
<a class="card tint-green" href="simulyatorlar.html"><span class="num">Interaktiv</span><h3>Simulyatorlar</h3><p>RK4 orbita, N-jism, Kepler tenglamasi, tranzit, Plank, Monte-Karlo.</p></a>
<a class="card tint-gold" href="glossariy.html"><span class="num">Lug‘at</span><h3>Atamalar lug‘ati</h3><p>Fan atamalari qisqa izohlar bilan, qidiruv mavjud.</p></a>
</div></div></section>
<section id="maruzalar" class="section alt"><div class="wrap"><h2>15 ta ma’ruza</h2><p class="sub">Har bir ma’ruza uchun mavzu rejasi, asosiy tushunchalar, ishlaydigan Python kodi va mustahkamlash savollari berilgan.</p><ul class="list">%s</ul></div></section>
<section id="amaliyot" class="section"><div class="wrap"><h2>15 ta amaliy mashg‘ulot</h2><p class="sub">Jupyter/Colab muhitida bajariladigan topshiriqlar; natija ilmiy hisobot sifatida topshiriladi.</p><ul class="list">%s</ul></div></section>
<section id="simulyatorlar" class="section alt"><div class="wrap"><h2>Interaktiv simulyatorlar</h2><p class="sub">Brauzerning o‘zida ishlaydi: parametrni o‘zgartiring va sonli usulning aniqligini ko‘ring.</p><ul class="list">%s</ul></div></section>
<section id="mustaqil" class="section"><div class="wrap"><h2>30 ta mustaqil ta’lim topshirig‘i</h2><p class="sub">Jami 90 soat: 30 ta topshiriq (2–4 soatlik), masalan parallaks bo‘yicha masofa, FITS tasvirlarni filtrlash, Kepler tenglamasini yechish, tranzit modeli va Monte-Karlo baholash.</p><p><a class="btn primary" style="background:var(--brand);color:#fff" href="mustaqil.html">Barcha 30 topshiriq</a></p></div></section>
<section class="section alt"><div class="wrap"><h2>Baholash</h2><p class="sub">100 ballik tizim. Har bir nazorat turidan o‘tish uchun kamida 60 foiz to‘plash shart.</p>
<div class="tw"><table><thead><tr><th>Nazorat</th><th class="r">Maks. ball</th><th class="r">Saralash</th></tr></thead><tbody><tr><td>Joriy nazorat</td><td class="r">30</td><td class="r">18</td></tr><tr><td>Oraliq nazorat (test)</td><td class="r">20</td><td class="r">12</td></tr><tr><td>Yakuniy nazorat</td><td class="r">50</td><td class="r">30</td></tr></tbody></table></div>
<p><a href="fan-dasturi.html#baholash">Batafsil baholash tartibi →</a></p></div></section>""" % (HERO_ART, lec_cards, lab_cards, sim_cards)
page("index.html", TITLE + " — elektron o‘quv platformasi", body)

open(os.path.join(ROOT, "favicon.svg"), "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#0B1E3A"/><ellipse cx="20" cy="20" rx="14" ry="6" fill="none" stroke="#7DD3FC" stroke-width="1.6" transform="rotate(-25 20 20)"/><circle cx="20" cy="20" r="5" fill="#FCD34D"/><circle cx="31" cy="14" r="2.4" fill="#fff"/></svg>')
print("OK")
