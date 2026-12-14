"""Umumiy ma'lumotlar, sahifa shabloni va komponentlar.
Matnlar 1995-yilgi lotin yozuvida ASCII apostrof bilan yoziladi; build.py ularni gen/alifbo.py orqali o'tkazadi."""
import hashlib
import html
import io
import json
import keyword
import random
import re
import tokenize
import builtins

# Yangi alifbo (Ö, Ğ, Ş, Ç) — 'yangi'; 1995-yilgi yozuv — 'eski'
ALIFBO = 'yangi'

SITE = dict(
    title="Astronomiyada kompyuter usullari",
    title_up="ASTRONOMIYADA KOMPYUTER USULLARI",
    tagline="Interaktiv elektron darslik · Bakalavriat",
    code="AKU1405", direction="60530700 — Astronomiya", plan_no="60530700 - 1.18", ects=5, hours=150, semester=4, year="2026/2027",
    univ="Qo'qon davlat universiteti", dept="Fizika va astronomiya kafedrasi", fac="Tabiiy fanlar va iqtisodiyot fakulteti",
    author="Meliqo'ziyev Dadaqo'zi Jo'raqo'ziyevich", author_short="D.J. Meliqo'ziyev",
    author_role="Fizika va astronomiya kafedrasi v.v.b. dotsenti, pedagogika fanlari bo'yicha falsafa doktori (PhD)",
    orcid="https://orcid.org/0009-0006-2704-7134",
    doi="10.5281/zenodo.25154216",  # Zenodo (GitHub reliz v1.0)
    reviewer="M. Qo'chqorov", reviewer_role="f.-m.f.b.f.d. (PhD), dotsent, Qo'qon davlat universiteti Fizika va astronomiya kafedrasi mudiri",
    dean="Xo'jayev Vahobjon Umarovich",
    url="https://dadaxon82.github.io/ASTRONOMIYADA-KOMPYUTER-USULLARI/",
    repo="https://github.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI",
    colab="https://colab.research.google.com/github/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/blob/main/notebooks/",
    portal="https://eshboltayev.github.io/Elektron_Darsliklar/",
)

TN = {
    'TN1': "Zamonaviy astronomiyada qo'llaniladigan hisoblash usullari, sonli algoritmlar va ularning matematik asoslari to'g'risida bilimga ega bo'lishi",
    'TN2': "Python dasturlash tili va uning ilmiy kutubxonalari (NumPy, SciPy, Astropy, Pandas, Matplotlib) haqida bilimga ega bo'lishi",
    'TN3': "Astronomik ma'lumotlar formatlari (FITS, VOTable), ularni saqlash va qayta ishlash tamoyillari haqida bilimga ega bo'lishi",
    'TN4': "Statistik xulosa chiqarish, ehtimollik nazariyasi va Bayes yondashuvining astronomik masalalarga tatbiqi to'g'risida bilimga ega bo'lishi",
    'TN5': "Mashinali o'qitish va chuqur o'qitishning astronomik tasniflash hamda aniqlash masalalaridagi o'rni haqida bilimga ega bo'lishi",
    'TN6': "Yuqori unumdorlikli hisoblash va parallel dasturlashning zamonaviy astrofizik tadqiqotlardagi ahamiyati haqida bilimga ega bo'lishi",
    'TN7': "Python tilida astronomik ma'lumotlarni yig'ish, tozalash, tahlil qilish va vizualizatsiya qila olishi",
    'TN8': "Sonli usullar (differensiallash, integrallash, differensial tenglamalarni yechish) yordamida astrofizik jarayonlarni modellashtira olishi",
    'TN9': "MCMC va boshqa statistik usullar yordamida kuzatuv ma'lumotlaridan fizik parametrlarni baholay olishi",
    'TN10': "Mashinali o'qitish algoritmlarini astronomik obyektlarni tasniflash va anomaliyalarni aniqlash masalalariga qo'llay olishi",
}
TN_SHORT = {
    'TN1': "Hisoblash usullari va sonli algoritmlar", 'TN2': "Python va ilmiy kutubxonalar", 'TN3': "FITS, VOTable formatlari",
    'TN4': "Statistik xulosa va Bayes yondashuvi", 'TN5': "Mashinali va chuqur o'qitish", 'TN6': "Yuqori unumdorlikli hisoblash",
    'TN7': "Ma'lumotlarni yig'ish, tozalash, vizualizatsiya", 'TN8': "Sonli modellashtirish", 'TN9': "MCMC va parametrlarni baholash",
    'TN10': "ML bilan tasniflash va anomaliyalar",
}
# TN — nazorat matritsasi (fan dasturi, 9-bo'lim)
TN_MATRIX = {'TN1': '+++', 'TN2': '+++', 'TN3': '+++', 'TN4': '+++', 'TN5': '+++', 'TN6': '+++', 'TN7': '+--', 'TN8': '+--', 'TN9': '+++', 'TN10': '+--'}

# Adabiyotlar: [1]–[2] asosiy, [3]–[7] qo'shimcha, [8]–[12] axborot manbalari (fan dasturi, 10-bo'lim; dasturdagi [1] va [2] bitta kitob bo'lgani uchun birlashtirilgan)
LIT = {
    1: "Ziyaxanov R.F., Nuritdinov S.N., Tadjibayev I.U. Amaliy va umumiy astrofizika. I qism: darslik. — Toshkent: Fan va texnologiya, 2017. — 244 b. — ISBN 978-9943-11-698-6.",
    2: "Xaydarova S. Kompyuterli modellashtirish. — 2025.",
    3: '<span lang="en">Press W.H., Teukolsky S.A., Vetterling W.T., Flannery B.P. Numerical Recipes: The Art of Scientific Computing. 3rd ed. — Cambridge University Press, 2007.</span>',
    4: '<span lang="en">Feigelson E.D., Babu G.J. Modern Statistical Methods for Astronomy: With R Applications. — Cambridge University Press, 2012.</span>',
    5: '<span lang="en">Foreman-Mackey D., Hogg D.W., Lang D., Goodman J. emcee: The MCMC Hammer // PASP, 2013, 125, 306–312.</span>',
    6: '<span lang="en">Hogg D.W., Bovy J., Lang D. Data analysis recipes: Fitting a model to data. arXiv:1008.4686 (2010); Hogg D.W., Foreman-Mackey D. Data analysis recipes: Using Markov chain Monte Carlo // ApJS, 2018, 236, 11.</span>',
    7: '<span lang="en">Bodenheimer P., Laughlin G.P., Różyczka M., Yorke H.W. Numerical Methods in Astrophysics: An Introduction. — CRC Press / Taylor &amp; Francis, 2007.</span>',
    8: '<a href="https://docs.astropy.org" rel="noopener">docs.astropy.org</a> — Astropy rasmiy texnik hujjatlari.',
    9: '<a href="https://numpy.org/doc/" rel="noopener">numpy.org/doc</a> — NumPy rasmiy hujjatlari.',
    10: '<a href="https://scipy.org/" rel="noopener">scipy.org</a> — SciPy rasmiy hujjatlari.',
    11: '<a href="https://astro-330.github.io/intro.html" rel="noopener">astro-330.github.io</a> — «Astro 330: Scientific Computing in Astrophysics» kurs materiallari.',
    12: '<a href="https://ocw.mit.edu/courses/12-010-computational-methods-of-scientific-programming-fall-2024/" rel="noopener">MIT OpenCourseWare 12.010</a> — Computational Methods of Scientific Programming (2024).',
}
# Xalqaro qo'shimcha manbalar (mavzularda tavsiya qilinadi)
X = {
    'ivezic': 'Ivezić Ž., Connolly A.J., VanderPlas J.T., Gray A. Statistics, Data Mining, and Machine Learning in Astronomy. 2nd ed. — Princeton University Press, 2020.',
    'vdp': 'VanderPlas J. Python Data Science Handbook. 2nd ed. — O’Reilly, 2022 (onlayn: jakevdp.github.io/PythonDataScienceHandbook).',
    'astropy22': 'Astropy Collaboration (Price-Whelan A.M. et al.). The Astropy Project: Sustaining and Growing a Community-oriented Open-source Project // ApJ, 2022, 935, 167.',
    'numpy': 'Harris C.R. et al. Array programming with NumPy // Nature, 2020, 585, 357–362.',
    'scipy': 'Virtanen P. et al. SciPy 1.0: fundamental algorithms for scientific computing in Python // Nature Methods, 2020, 17, 261–272.',
    'mpl': 'Hunter J.D. Matplotlib: A 2D graphics environment // Computing in Science & Engineering, 2007, 9(3), 90–95.',
    'sns': 'Waskom M.L. seaborn: statistical data visualization // JOSS, 2021, 6(60), 3021.',
    'pandas': 'McKinney W. Data Structures for Statistical Computing in Python // Proc. 9th Python in Science Conf., 2010, 56–61.',
    'gaia23': 'Gaia Collaboration, Vallenari A. et al. Gaia Data Release 3: Summary of the content and survey properties // A&A, 2023, 674, A1.',
    'gcns': 'Gaia Collaboration, Smart R.L. et al. Gaia Early Data Release 3: The Gaia Catalogue of Nearby Stars // A&A, 2021, 649, A6.',
    'meeus': 'Meeus J. Astronomical Algorithms. 2nd ed. — Willmann-Bell, 1998.',
    'expsupp': 'Urban S.E., Seidelmann P.K. (eds.) Explanatory Supplement to the Astronomical Almanac. 3rd ed. — University Science Books, 2013.',
    'fits': 'Pence W.D. et al. Definition of the Flexible Image Transport System (FITS), version 3.0 // A&A, 2010, 524, A42.',
    'howell': 'Howell S.B. Handbook of CCD Astronomy. 2nd ed. — Cambridge University Press, 2006.',
    'hairer': 'Hairer E., Nørsett S.P., Wanner G. Solving Ordinary Differential Equations I: Nonstiff Problems. 2nd ed. — Springer, 1993.',
    'murray': 'Murray C.D., Dermott S.F. Solar System Dynamics. — Cambridge University Press, 1999.',
    'aarseth': 'Aarseth S.J. Gravitational N-Body Simulations: Tools and Algorithms. — Cambridge University Press, 2003.',
    'rebound': 'Rein H., Liu S.-F. REBOUND: an open-source multi-purpose N-body code for collisional dynamics // A&A, 2012, 537, A128.',
    'barnes': 'Barnes J., Hut P. A hierarchical O(N log N) force-calculation algorithm // Nature, 1986, 324, 446–449.',
    'danby': 'Danby J.M.A. Fundamentals of Celestial Mechanics. 2nd ed. — Willmann-Bell, 1988.',
    'gray': 'Gray D.F. The Observation and Analysis of Stellar Photospheres. 3rd ed. — Cambridge University Press, 2005.',
    'seager': 'Seager S., Mallén-Ornelas G. A Unique Solution of Planet and Star Parameters from an Extrasolar Planet Transit Light Curve // ApJ, 2003, 585, 1038.',
    'winn': 'Winn J.N. Transits and Occultations // in: Exoplanets (ed. S. Seager), University of Arizona Press, 2010; arXiv:1001.2010.',
    'mandel': 'Mandel K., Agol E. Analytic Light Curves for Planetary Transit Searches // ApJ, 2002, 580, L171.',
    'bls': 'Kovács G., Zucker S., Mazeh T. A box-fitting algorithm in the search for periodic transits // A&A, 2002, 391, 369.',
    'batman': 'Kreidberg L. batman: BAsic Transit Model cAlculatioN in Python // PASP, 2015, 127, 1161.',
    'bt': 'Binney J., Tremaine S. Galactic Dynamics. 2nd ed. — Princeton University Press, 2008.',
    'manim': 'The Manim Community Developers. Manim — Mathematical Animation Framework (dasturiy ta’minot), manim.community.',
    'lintott': 'Lintott C.J. et al. Galaxy Zoo: morphologies derived from visual inspection of galaxies from the SDSS // MNRAS, 2008, 389, 1179.',
    'dieleman': 'Dieleman S., Willett K.W., Dambre J. Rotation-invariant convolutional neural networks for galaxy morphology prediction // MNRAS, 2015, 450, 1441.',
    'sklearn': 'Pedregosa F. et al. Scikit-learn: Machine Learning in Python // JMLR, 2011, 12, 2825–2830.',
    'baron': 'Baron D. Machine Learning in Astronomy: a practical overview. arXiv:1904.07248 (2019).',
    'metropolis': 'Metropolis N. et al. Equation of State Calculations by Fast Computing Machines // J. Chem. Phys., 1953, 21, 1087; Hastings W.K. // Biometrika, 1970, 57, 97.',
    'bj': 'Bailer-Jones C.A.L. Estimating Distances from Parallaxes // PASP, 2015, 127, 994.',
    'astroquery': 'Ginsburg A. et al. astroquery: An Astronomical Web-querying Package in Python // AJ, 2019, 157, 98.',
    'exoarch': 'Akeson R.L. et al. The NASA Exoplanet Archive: Data and Tools for Exoplanet Research // PASP, 2013, 125, 989.',
    'adql': 'IVOA. Astronomical Data Query Language (ADQL), Version 2.1. IVOA Recommendation, 2023.',
    'simbad': 'Wenger M. et al. The SIMBAD astronomical database // A&AS, 2000, 143, 9.',
    'sdss': 'York D.G. et al. The Sloan Digital Sky Survey: Technical Summary // AJ, 2000, 120, 1579.',
    'amdahl': 'Amdahl G.M. Validity of the single processor approach to achieving large scale computing capabilities // AFIPS Conf. Proc., 1967, 30, 483; Gustafson J.L. Reevaluating Amdahl’s law // CACM, 1988, 31(5), 532.',
    'springel': 'Springel V. The cosmological simulation code GADGET-2 // MNRAS, 2005, 364, 1105.',
    'lsst': 'Ivezić Ž. et al. LSST: From Science Drivers to Reference Design and Anticipated Data Products // ApJ, 2019, 873, 111.',
    'ballesteros': 'Ballesteros F.J. New insights into black bodies // EPL, 2012, 97, 34008.',
    'benedict': 'Benedict G.F. et al. Hubble Space Telescope Fine Guidance Sensor Parallaxes of Galactic Cepheid Variable Stars: Period-Luminosity Relations // AJ, 2007, 133, 1810.',
    'curtis': 'Curtis H.D. Orbital Mechanics for Engineering Students. 4th ed. — Butterworth-Heinemann, 2020.',
    'vallado': 'Vallado D.A. Fundamentals of Astrodynamics and Applications. 4th ed. — Microcosm Press, 2013.',
    'lomb': 'VanderPlas J.T. Understanding the Lomb–Scargle Periodogram // ApJS, 2018, 236, 16.',
    'goodman': 'Goodman J., Weare J. Ensemble samplers with affine invariance // Comm. App. Math. Comp. Sci., 2010, 5, 65.',
    'wisdom': 'Wisdom J., Holman M. Symplectic maps for the N-body problem // AJ, 1991, 102, 1528.',
    'carpentries': 'The Carpentries. Programming with Python / Plotting and Programming in Python (ochiq o‘quv darslari), carpentries.org.',
}

# (raqam, qisqa nom, fan dasturidagi to'liq nom, kichik mavzular, model kaliti)
LECTURES = [
    (1, "Kompyuter usullari va Python muhiti", "Astronomiyada kompyuter usullari va zamonaviy AT ning o'rni. Python dasturlash muhitiga kirish", ["Python muhitini o'rnatish", "Kutubxonalarni o'rganish", "Ilmiy hisoblash asoslari"], 'numderiv'),
    (2, "NumPy va Pandas: astrometriya va fotometriya", "Astrometrik va fotometrik ma'lumotlarni qayta ishlash: NumPy va Pandas kutubxonalaridan foydalanish", ["NumPy massivlari", "Pandas bilan jadvallar", "Astronomik ma'lumotlarni tozalash"], 'pleiades'),
    (3, "Vizuallashtirish: Matplotlib va Seaborn", "Astronomik ma'lumotlarni vizuallashtirish: Matplotlib va Seaborn yordamida grafik va tasvirlarni qurish", ["Matplotlib grafiklari", "Seaborn vizuallari", "Ma'lumotlarni interpretatsiya qilish"], 'hr'),
    (4, "Astropy: koordinatalar va vaqt shkalalari", "Astropy kutubxonasi yordamida koordinatalar tizimi va vaqt shkalalari bilan ishlash", ["Astropy kutubxonasi", "Koordinatalar tizimi", "Vaqt tahlili"], 'sky'),
    (5, "FITS fayllari va tasvirlarga ishlov berish", "FITS (Flexible Image Transport System) fayllari formati, ularni o'qish va tasvirlarga ishlov berish", ["FITS fayl tuzilishi", "Tasvirlarni o'qish", "Ma'lumotlarni filtrlash"], 'ccd'),
    (6, "Ikki jism masalasi va Runge–Kutta usullari", "Ikki jism masalasi va Kepler orbitalarini sonli modellashtirish (differensial tenglamalar va Runge–Kutta usullari)", ["Ikki jism masalasi", "Runge–Kutta usuli", "Differensial tenglamalarni yechish"], 'orbit'),
    (7, "N-jism masalasi va Quyosh tizimi", "N-jism masalasi (N-body problem) va Quyosh tizimi dinamikasini kompyuterda simulyatsiya qilish", ["N-jism masalasi nazariyasi", "Gravitatsion simulyatsiya", "Quyosh tizimi modeli"], 'nbody'),
    (8, "Kepler tenglamasi va Nyuton–Rafson usuli", "Kepler va Nyuton tenglamalarini yechishda sonli usullar (Nyuton–Rafson va iteratsion usullar)", ["Nyuton–Rafson usuli", "Iteratsion yaqinlashish", "Tenglamalar tizimini yechish"], 'kepler'),
    (9, "Spektroskopiya va egri chiziqqa moslashtirish", "Yulduzlar spektroskopiyasi va spektral ma'lumotlarni sonli tahlil qilish (SciPy / curve fitting)", ["Spektroskopiya asoslari", "SciPy bilan moslashtirish", "Spektral ma'lumotlarni tahlil qilish"], 'specfit'),
    (10, "Ekzoplanetalar: tranzit usuli", "Ekzoplanetalarni qidirishda tranzit usulini modellashtirish va yorug'lik egri chiziqlarini (light curves) tahlil qilish", ["Tranzit usuli", "Yorug'lik egri chiziqlari", "Ekzoplanetalarni aniqlash"], 'transit'),
    (11, "Stellar dinamika va Manim animatsiyalari", "Stellar dinamika va Manim (Mathematical Animation Engine) kutubxonasi yordamida astronomik jarayonlarni animatsiya qilish", ["Stellar dinamika", "Animation Engine (Manim)", "Astronomik jarayonlarni animatsiyalash"], 'kepler2'),
    (12, "Mashinali o'qitish: galaktikalarni tasniflash", "Astronomiyada mashinali o'qitish (Machine Learning) va neyron tarmoqlarini qo'llash (galaktikalarni klassifikatsiya qilish)", ["Mashinali o'qitishga kirish", "Neyron tarmoqlar", "Galaktikalar klassifikatsiyasi"], 'mlgal'),
    (13, "Astrostatistika va Monte-Karlo usullari", "Astrostatistika: astronomik kuzatuvlarda xatoliklar va statistik tahlil, Monte-Karlo usullari", ["Statistika asoslari", "Xatoliklar tahlili", "Monte-Karlo simulyatsiyasi"], 'mcdist'),
    (14, "Katta ma'lumotlar bazalari: Astroquery va SQL", "Katta astronomik ma'lumotlar bazalari (SDSS, Gaia, NASA Exoplanet Archive) bilan Astroquery va SQL orqali ishlash", ["Ma'lumotlar bazalari", "Astroquery", "SQL so'rovlari"], 'adql'),
    (15, "Superkompyuterlar va taqsimlangan hisoblash", "Astronomiyada kompyuter modellashtirishning istiqbollari, superkompyuterlar va taqsimlangan hisoblashlar (Distributed Computing)", ["Superkompyuterlar", "Taqsimlangan hisoblash", "Kelajak texnologiyalari"], 'scaling'),
]
# (raqam, fan dasturidagi nom, bog'liq ma'ruza, model kaliti)
AMALIY = [
    (1, "Python muhiti (Jupyter/Colab) va NumPy, Matplotlib kutubxonalarini sozlash, birinchi astronomik hisoblashlar", 1, 'orbit'),
    (2, "NumPy/Pandas: Gaia DR3 / Hipparcos katalog ma'lumotlarini o'qish, filtrlash, statistik qayta ishlash", 2, 'pleiades'),
    (3, "Matplotlib/Seaborn: Gersshprung–Rassel (HR) diagrammasini yaratish", 3, 'hr'),
    (4, "Astropy: ekvatorial, ekliptik, galaktik koordinata tizimlari o'rtasida o'tkazish dasturi", 4, 'sky'),
    (5, "FITS tasvirlarni o'qish, kadrni tozalash (bias/dark subtract) va vizuallashtirish", 5, 'ccd'),
    (6, "Runge–Kutta 4-tartib usuli: ikki jism masalasi va orbitani sonli hisoblash", 6, 'orbit'),
    (7, "N-jism masalasi: Quyosh–Yer–Oy uch jism tizimi harakatini simulyatsiya qilish", 7, 'lagrange'),
    (8, "Kepler tenglamasini (M = E − e·sin E) Nyuton–Rafson usulida yechish", 8, 'kepler'),
    (9, "SciPy curve_fit: Gauss va Lorens profillarini spektral chiziqlarga moslashtirish", 9, 'specfit'),
    (10, "Ekzoplaneta tranzit yorug'lik egri chizig'ini modellashtirish, radius va davrni aniqlash", 10, 'transit'),
    (11, "Manim kutubxonasi: Quyosh tizimi va sun'iy yo'ldoshlar harakatini 2D/3D animatsiya qilish", 11, 'kepler2'),
    (12, "Scikit-Learn: galaktika va yulduz tasvirlarini avtomatik klassifikatsiya qilish (ML amaliyoti)", 12, 'mlgal'),
    (13, "Astrostatistika: kuzatuv xatoliklari va Monte-Karlo usulida noaniqlikni baholash", 13, 'mcmc'),
    (14, "Astroquery: NASA Exoplanet Archive va SIMBAD bazalariga so'rov, SQL-filtrlash", 14, 'adql'),
    (15, "Yakuniy loyiha: sun'iy yo'ldosh/asteroid trayektoriyasini hisoblash va avtomatlashtirilgan hisobot tayyorlash", 15, 'sputnik'),
]
MODEL_NAMES = {
    'numderiv': "Sonli hosila xatoligi", 'pleiades': "Pleyadalar: Gaia DR3 filtrlash", 'hr': "HR diagramma", 'sky': "Osmon koordinatalari",
    'ccd': "CCD kadrni kalibrlash", 'orbit': "Orbita integratorlari", 'nbody': "N-jism simulyatori", 'kepler': "Kepler tenglamasi yechuvchisi",
    'lagrange': "Lagranj nuqtalari", 'specfit': "Spektral chiziqni moslashtirish", 'planck': "Plank nurlanishi", 'transit': "Tranzit yorug'lik egri chizig'i",
    'kepler2': "Keplerning 2-qonuni", 'mlgal': "Galaktikalarni tasniflash (ML)", 'mcdist': "Monte-Karlo: masofa xatosi", 'mcmc': "MCMC: Metropolis–Hastings",
    'adql': "ADQL so'rov konstruktori", 'scaling': "Amdal va Gustafson qonunlari", 'sputnik': "Sun'iy yo'ldosh izi va ko'rinishi",
}
MODEL_PAGE = {'numderiv': 'lecture1.html', 'pleiades': 'lecture2.html', 'hr': 'lecture3.html', 'sky': 'lecture4.html', 'ccd': 'lecture5.html', 'orbit': 'lecture6.html',
              'nbody': 'lecture7.html', 'kepler': 'lecture8.html', 'lagrange': 'amaliy7.html', 'specfit': 'lecture9.html', 'planck': 'lecture9.html', 'transit': 'lecture10.html',
              'kepler2': 'lecture11.html', 'mlgal': 'lecture12.html', 'mcdist': 'lecture13.html', 'mcmc': 'lecture13.html', 'adql': 'lecture14.html', 'scaling': 'lecture15.html',
              'sputnik': 'amaliy15.html'}
MODEL_DATA = {'pleiades': 'data/pleiades.js', 'hr': 'data/hr-100pc.js', 'adql': 'data/exo.js'}

# (raqam, mavzu, soat, ma'ruza)
MUSTAQIL = [
    (1, "Python dasturlash muhitini (Google Colab / Anaconda Jupyter) sozlash va ilmiy paketlarni o'rnatish", 4, 1),
    (2, "Astronomik o'zgarmaslar va o'lchov birliklari kalkulyatorini yaratish", 4, 1),
    (3, "NumPy massivlari bilan yulduzlar ko'rinma va mutlaq kattaliklarini hisoblash", 4, 2),
    (4, "Pandas kutubxonasi yordamida CSV formatidagi astronomik ma'lumotlar bazasini o'qish va filtrlash", 4, 2),
    (5, "Yulduzgacha bo'lgan masofani yillik parallaks bo'yicha aniqlash algoritmi", 4, 2),
    (6, "Astropy Time moduli yordamida vaqt shkalalarini (UTC, TDB, Julian Date) o'tkazish", 4, 4),
    (7, "Ekvatorial koordinatalardan galaktik koordinatalarga o'tish dasturiy kodi", 4, 4),
    (8, "Matplotlib yordamida Gersshprung–Rassel (HR) diagrammasini qurish va vizuallashtirish", 2, 3),
    (9, "Stellarium planetariy dasturida Quyosh va sayyoralarning ko'rinma harakatini simulyatsiya qilish", 4, 4),
    (10, "Astropy FITS moduli yordamida teleskop tasviri sarlavhalarini (Header) tahlil qilish", 4, 5),
    (11, "Astronomik FITS tasvirlaridagi shovqinlarni filtrlash va kontrastni oshirish", 4, 5),
    (12, "Keplerning 1-qonuni bo'yicha elliptik orbitani qutb va Dekart koordinatalarida qurish", 2, 6),
    (13, "Keplerning 2-qonunini (sektorial tezlik) sonli modellashtirish", 2, 11),
    (14, "Keplerning 3-qonunidan foydalanib qo'shaloq yulduzlar va sayyoralar massasini hisoblash", 2, 6),
    (15, "Kepler tenglamasini yarimga bo'lish (bisektsiya) usuli bilan yechish", 2, 8),
    (16, "Kepler tenglamasini Nyuton–Rafson usuli bilan yechish dasturini tuzish", 2, 8),
    (17, "Differensial tenglamalarni Eyler va Runge–Kutta (RK2) usullari bilan yechishni taqqoslash", 2, 6),
    (18, "Runge–Kutta 4-tartibli (RK4) usuli bilan ikki jism gravitatsion masalasini yechish", 2, 6),
    (19, "3-jism masalasi (Quyosh–Yer–Oy) uchun cheklangan harakat tenglamalarini modellashtirish", 2, 7),
    (20, "Lagranj nuqtalari (L1–L5) va ularning potensial maydonini 2D/3D kontur grafikda tasvirlash", 2, 7),
    (21, "Yulduzlar spektridagi yutilish chiziqlarini SciPy yordamida aniqlash va Doppler siljishini hisoblash", 2, 9),
    (22, "Yulduz nurlanish spektrini Plank qonuni bo'yicha modellashtirish va Vin qonuni bilan haroratni topish", 2, 9),
    (23, "Ekzoplaneta tranzit yorug'lik egri chizig'i (light curve) modelini yaratish", 2, 10),
    (24, "Manim kutubxonasi yordamida gravitatsiya va Nyuton qonunlariga oid 2D animatsion rolik yaratish", 4, 11),
    (25, "Manim kutubxonasida sayyoralar va ularning sun'iy yo'ldoshlari harakatini 3D modellashtirish", 2, 11),
    (26, "Scikit-Learn yordamida yulduz va galaktikalar ma'lumotlarini K-Means klasterlash usuli bilan klassifikatsiya qilish", 4, 12),
    (27, "Astronomik kuzatuvlardagi tasodifiy va tizimli xatoliklarni statistik baholash", 2, 13),
    (28, "Monte-Karlo usulini qo'llab asteroid orbital parametrlarining ehtimollik taqsimotini hisoblash", 4, 13),
    (29, "Astroquery yordamida NASA Exoplanet Archive bazasidan onlayn ma'lumotlarni yuklab olish", 4, 14),
    (30, "Sun'iy yo'ldosh orbital harakati va kuzatuv imkoniyatlarini kompleks kompyuter modelida jamlash", 4, 15),
]

NAV = [('annotatsiya.html', "Darslik haqida"), ('index.html#maruzalar', "Ma'ruzalar"), ('index.html#amaliy', "Amaliy mashg'ulotlar"),
       ('mustaqil.html', "Mustaqil ta'lim"), ('index.html#modellar', "Modellar"), ('baholash.html', "Baholash"), ('oqituvchi.html', "O'qituvchi uchun"),
       ('glossariy.html', "Lug'at"), ('vositalar.html', "Vositalar"), ('index.html#muallif', "Muallif")]

ICON = {
    # Sayyora va halqa: halqaning old yoyi sayyora ustidan fon rangidagi «tirqish» bilan o'tadi
    'brand': ('<svg class="brand-logo" viewBox="0 0 96 62" aria-hidden="true"><defs><clipPath id="pl"><circle cx="48" cy="31" r="16.5"/></clipPath></defs>'
              '<ellipse cx="48" cy="31" rx="43" ry="14.5" transform="rotate(-16 48 31)" fill="none" stroke="currentColor" stroke-width="4.6"/>'
              '<circle cx="48" cy="31" r="16.5" fill="currentColor"/><g clip-path="url(#pl)" fill="none" stroke-linecap="round">'
              '<path d="M27 27c7-5 13 4 21-1s12-4 20 0" stroke="#5b8cff" stroke-width="4.2"/><path d="M29 36.5c7-3 12 2 19-1s10-3 18 0" stroke="#3a64e8" stroke-width="2.6"/></g>'
              '<path d="M27.56 49.22A43 14.5 -16 0 0 74.98 35.62" fill="none" style="stroke:var(--hdr-bg)" stroke-width="9.5"/>'
              '<path d="M27.56 49.22A43 14.5 -16 0 0 74.98 35.62" fill="none" stroke="currentColor" stroke-width="4.6"/>'
              '<circle cx="14.3" cy="48.3" r="5.2" fill="currentColor" style="stroke:var(--hdr-bg)" stroke-width="2.6"/></svg>'),
    'voice': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    'back': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    'moon': '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    'sun': '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
}

PRE_INIT = ("<script>(function(){var d=document.documentElement;try{d.dataset.theme=localStorage.getItem('aku-theme')||'light';"
            "if(localStorage.getItem('aku-alif')==='old')d.classList.add('alif-old');}catch(e){d.dataset.theme='light';}"
            "var m=document.cookie.match(/googtrans=\\/uz\\/(ru|en)/);if(m){d.classList.add('alif-old');d.dataset.tl=m[1];}})();</script>")
UPDATED = '2026-12-13'  # sitemap lastmod: mazmun o'zgarganda yangilang
V = '19'  # kesh versiyasi


def esc(s):
    return html.escape(str(s), quote=True)


def strip_tags(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s)).strip()


def header(active=None):
    cur = ' aria-current="page"'
    links = ''.join(f'<a href="{h}"{cur if h == active else ""}>{t}</a>' for h, t in NAV)
    return (f'<header class="site-header"><div class="container wide topbar"><a class="brand" href="index.html">{ICON["brand"]}'
            f'<span class="brand-text"><b>{SITE["title_up"]}</b><small>{SITE["tagline"]}</small></span></a>'
            f'<div class="hdr-tools notranslate" translate="no">'
            f'<a class="portal-btn" href="{SITE["portal"]}" title="Darslikdan chiqish — kafedraning elektron darsliklar portaliga qaytish" aria-label="Portal — darslikdan chiqish, elektron darsliklar portaliga qaytish">{ICON["back"]}<span>Portal</span></a>'
            f'<div class="lang-switch" role="group" aria-label="Til / Язык / Language"><button type="button" data-lang="uz">UZ</button><button type="button" data-lang="ru">RU</button><button type="button" data-lang="en">EN</button></div>'
            f'<button class="icon-btn alif-btn" type="button" data-noalif>O‘</button>'
            f'<button class="icon-btn theme-btn" type="button" aria-label="Kun va tun rejimini almashtirish" title="Kun / tun rejimi">{ICON["moon"]}{ICON["sun"]}</button></div></div></header>'
            f'<nav class="site-nav" aria-label="Asosiy navigatsiya"><div class="container wide nav-links">{links}</div></nav>')


def footer():
    return (f'<footer class="footer"><div class="container">{SITE["title"]} — ochiq interaktiv elektron darslik · {SITE["univ"]}, {SITE["dept"]} · 2026 · '
            f'Muallif: <a href="index.html#muallif">{SITE["author_short"]}</a> · Litsenziya: <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uz" rel="license">CC BY-SA 4.0</a><br>'
            'Rasmiy topshiriqlar va baholash faqat HEMIS axborot tizimida yuritiladi.</div></footer>')


def page(title, desc, main_html, *, active=None, sims=False, data=(), jsonld=None, katex=True):
    data_tags = sim_tags = ''  # modellar endi model-*.html (iframe) ichida yuklanadi
    kx = ('<link rel="stylesheet" href="vendor/katex/katex.min.css"><script defer src="vendor/katex/katex.min.js"></script>'
          '<script defer src="vendor/katex/contrib/auto-render.min.js"></script>') if katex else ''
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ''
    d = esc(strip_tags(desc))[:300]
    return (f'<!doctype html>\n<html lang="uz">\n<head>\n<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{title}</title>\n<meta name="description" content="{d}">\n<meta name="author" content="{SITE["author"]}">\n'
            f'<meta property="og:title" content="{esc(strip_tags(title))}"><meta property="og:description" content="{d}"><meta property="og:type" content="website"><meta property="og:locale" content="uz_UZ">\n'
            f'<meta name="theme-color" content="#faf7f1"><link rel="icon" href="img/favicon.svg" type="image/svg+xml">\n'
            f'{PRE_INIT}\n<script src="js/alifbo.js?v={V}"></script>\n<link rel="stylesheet" href="css/styles.css?v={V}">\n<link rel="stylesheet" href="css/darslik.css?v={V}">\n{kx}\n{ld}\n</head>\n'
            f'<body>\n<a class="skip-link" href="#main">Asosiy mazmunga o\'tish</a>\n{header(active)}\n<main id="main">{main_html}</main>{footer()}\n'
            f'{data_tags}{sim_tags}<script src="js/app.js?v={V}" defer></script>\n</body></html>\n')


# ---------------- Komponentlar ----------------
def chip(t, cls='', title=None, href=None):
    tt = f' title="{esc(title)}"' if title else ''
    if href:
        return f'<a class="chip {cls}" href="{href}"{tt}>{t}</a>'
    return f'<span class="chip {cls}"{tt}>{t}</span>'


def chips(items):
    return '<div class="chips">' + ''.join(chip(*i) if isinstance(i, tuple) else chip(i) for i in items) + '</div>'


def tn_chips(tns):
    return chips([(t, 'g', TN[t]) for t in tns])


def voice_btn(read, label='Tinglash'):
    return (f'<div class="hero-tools"><button class="voice-btn" type="button" data-read="{read}" aria-label="Mavzuni ovozli tinglash">'
            f'{ICON["voice"]}<span>{label}</span></button></div>')


def hero(crumbs, eyebrow, h1, chips_html='', read=None, extra=''):
    cr = ' / '.join(f'<a href="{h}">{t}</a>' if h else f'<span>{t}</span>' for t, h in crumbs)
    vb = voice_btn(read) if read else ''
    return (f'<section class="page-hero"><div class="container">{vb}<nav class="crumbs" aria-label="Yo\'l">{cr}</nav>'
            f'<div class="eyebrow" style="margin-top:1rem">{eyebrow}</div><h1>{h1}</h1>{chips_html}{extra}</div></section>')


def sec(id_, title, body, num=None, cls=''):
    n = f'<span class="num">{num}</span>' if num is not None else ''
    return f'<section class="doc-sec {cls}" id="{id_}"><h2>{n}{title}</h2>{body}</section>'


def doc(toc, body, pager_html=''):
    t = ''.join(f'<li><a href="#{i}">{n}</a></li>' for i, n in toc)
    return (f'<div class="container doc-layout"><aside class="toc" aria-label="Sahifa mundarijasi"><h2>Mundarija</h2><ol>{t}</ol></aside>'
            f'<div class="doc">{body}{pager_html}</div></div>')


def pager(prev, nxt):
    def card(x, cls, badge):
        if not x:
            return '<span></span>'
        h, t, s = x
        return f'<a class="card {cls}" href="{h}"><span class="badge">{badge}</span><h3>{t}</h3><p class="muted">{s}</p></a>'
    return f'<nav class="pager" aria-label="Sahifalar">{card(prev, "", "← Oldingi")}{card(nxt, "next", "Keyingi →")}</nav>'


def callout(kind, title, body):
    return f'<div class="callout {kind}"><b>{title}</b>{body}</div>'


def formula(tex, cap=None):
    c = f'<span class="cap">{cap}</span>' if cap else ''
    return f'<div class="formula">$${tex}$${c}</div>'


def example(title, cond, sol, check=None):
    ch = f'<p class="muted" style="font-size:.88rem"><b>Tekshirish:</b> {check}</p>' if check else ''
    return (f'<div class="example"><div class="ex-h">{title}</div><div class="ex-b"><p><b>Shart.</b> {cond}</p>'
            f'<details><summary>Yechimni ko\'rsatish</summary>{sol}</details>{ch}</div></div>')


def table(head, rows, cls='t', center=()):
    th = ''.join(f'<th>{h}</th>' for h in head)
    cc = ' class="c"'
    tr = ''.join('<tr>' + ''.join(f'<td{cc if j in center else ""}>{c}</td>' for j, c in enumerate(r)) + '</tr>' for r in rows)
    return f'<div class="tw"><table class="{cls}"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


BUILTIN_NAMES = set(dir(builtins))


def hl_python(src):
    lines = src.splitlines(keepends=True)
    offs = [0]
    for ln in lines:
        offs.append(offs[-1] + len(ln))

    def pos(rc):
        r, c = rc
        return offs[r - 1] + c if r - 1 < len(offs) else len(src)
    out, last, prev = [], 0, None
    try:
        for tok in tokenize.generate_tokens(io.StringIO(src).readline):
            t, s, start, end = tok.type, tok.string, tok.start, tok.end
            if t == tokenize.ENDMARKER:
                break
            a, b = pos(start), pos(end)
            if a > last:
                out.append(html.escape(src[last:a], quote=False))
            seg = html.escape(src[a:b], quote=False)
            cls = None
            if t == tokenize.COMMENT:
                cls = 'c'
            elif t == tokenize.STRING or t in (getattr(tokenize, 'FSTRING_START', -1), getattr(tokenize, 'FSTRING_MIDDLE', -1), getattr(tokenize, 'FSTRING_END', -1)):
                cls = 's'
            elif t == tokenize.NUMBER:
                cls = 'n'
            elif t == tokenize.NAME:
                if prev in ('def', 'class'):
                    cls = 'f'
                elif keyword.iskeyword(s):
                    cls = 'k'
                elif s in BUILTIN_NAMES:
                    cls = 'b'
            elif t == tokenize.OP and s == '@':
                cls = 'd'
            out.append(f'<span class="{cls}">{seg}</span>' if cls and seg else seg)
            last = max(last, b)
            if t not in (tokenize.NL, tokenize.NEWLINE, tokenize.INDENT, tokenize.DEDENT, tokenize.COMMENT):
                prev = s
    except (tokenize.TokenError, IndentationError, SyntaxError):
        return html.escape(src, quote=False)
    out.append(html.escape(src[last:], quote=False))
    return ''.join(out)


SQL_KW = r'\b(SELECT|TOP|FROM|WHERE|AND|OR|NOT|ORDER BY|GROUP BY|HAVING|ASC|DESC|AS|JOIN|ON|LEFT|INNER|BETWEEN|IN|IS|NULL|LIMIT|COUNT|AVG|MIN|MAX|SUM|DISTINCT|CONTAINS|POINT|CIRCLE|DISTANCE|LIKE)\b'


def hl_sql(src):
    s = html.escape(src, quote=False)
    s = re.sub(r"('[^']*')", r'<span class="s">\1</span>', s)
    s = re.sub(SQL_KW, r'<span class="k">\1</span>', s)
    s = re.sub(r'(--[^\n]*)', r'<span class="c">\1</span>', s)
    return s


_code_n = [0]


def code(src, lang='python', title=None, out=None, colab=None):
    src = src.strip('\n')
    _code_n[0] += 1
    cid = f'code-{_code_n[0]}'
    body = hl_python(src) if lang == 'python' else hl_sql(src) if lang in ('sql', 'adql') else html.escape(src, quote=False)
    name = {'python': 'Python', 'sql': 'SQL', 'adql': 'ADQL', 'bash': 'Terminal', 'text': 'Matn'}.get(lang, lang)
    cl = f'<a class="secondary" href="{SITE["colab"]}{colab}" target="_blank" rel="noopener">Colab’da ochish</a>' if colab else ''
    o = f'<pre class="out">{html.escape(out.strip(chr(10)), quote=False)}</pre>' if out else ''
    t = f' · {title}' if title else ''
    run = f'<button type="button" class="primary run" data-run="{cid}" title="Kodni shu sahifada, brauzerda bajarish (Pyodide)">Ishga tushirish</button>' if lang == 'python' else ''
    return (f'<div class="code-wrap"><div class="code-h"><span>{name}{t}</span><span class="actions">{cl}'
            f'<button type="button" class="secondary copy" data-copy="{cid}">Nusxa olish</button>{run}</span></div>'
            f'<pre class="code" id="{cid}" tabindex="0" role="region" aria-label="{html.escape(f"{name} kodi{t} (№{_code_n[0]})")}"><code class="hl">{body}</code></pre>{o}</div>')


def quiz(key, items):
    """items: (savol, [to'g'ri, xato1, xato2, xato3], izoh). Javoblar deterministik aralashtiriladi."""
    h = [f'<div class="quiz" data-quiz="{key}"><p class="muted" style="font-size:.85rem">Bu — o\'z-o\'zini tekshirish testi (javoblar sahifa kodida bor). Rasmiy oraliq va yakuniy nazorat HEMIS tizimida o\'tkaziladi.</p>']
    for i, (q, opts, ex) in enumerate(items):
        seed = int(hashlib.md5((key + q).encode('utf-8')).hexdigest()[:8], 16)
        order = list(range(len(opts)))
        random.Random(seed).shuffle(order)
        correct = order.index(0)
        h.append(f'<div class="q" data-a="{correct}"><p>{i + 1}. {q}</p>')
        for j, oi in enumerate(order):
            h.append(f'<label><input type="radio" name="{key}-{i}" value="{j}"> <span>{"ABCD"[j]}) {opts[oi]}</span></label>')
        h.append(f'<div class="fb">To\'g\'ri javob: <b>{"ABCD"[correct]}</b>. {ex}</div></div>')
    h.append('<div class="actions"><button class="primary" type="button" data-check>Tekshirish</button>'
             '<button class="secondary" type="button" data-reset-quiz>Qayta boshlash</button></div><div class="quiz-result" aria-live="polite"></div></div>')
    return ''.join(h)


def model(key, steps=None, tid=None, intro=None):
    """3D laboratoriya modeli (model-<kalit>.html, Three.js) — iframe ichida; ovozli namoyish qadamlari iframe'ga buyruq yuboradi."""
    tid = tid or f'tour-{key}'
    name = MODEL_NAMES[key]
    tour = ''
    if steps:
        lis = ''.join(f"<li data-cmd='{json.dumps(s, ensure_ascii=False)}'>{t}</li>" for s, t in steps)
        tour = (f'<div class="tour-bar"><button class="voice-btn" type="button" data-tour3d="{tid}">{ICON["voice"]}<span>Ovozli namoyish</span></button>'
                f'<span class="muted" style="font-size:.82rem">Model o\'zi parametrlarni o\'zgartirib, natijani tushuntiradi; so\'ng boshqaruv sizga o\'tadi.</span>'
                f'<a class="sim3d-open" href="model-{key}.html" target="_blank" rel="noopener">To\'liq ekranda ochish ↗</a></div>'
                f'<div class="tour-cap" aria-live="polite"></div><ol class="vh tour-steps" id="{tid}">{lis}</ol>')
    else:
        tour = f'<div class="tour-bar"><a class="sim3d-open" href="model-{key}.html" target="_blank" rel="noopener">To\'liq ekranda ochish ↗</a></div>'
    i = f'<p>{intro}</p>' if intro else ''
    help_ = ('<p class="muted sim3d-help">Boshqaruv: 1, 2, 3 — sahnalar; probel — asosiy tajriba; R — qaytadan; F — to\'liq ekran; '
             'sichqoncha yoki barmoq bilan sahnani aylantirish, g\'ildirak bilan yaqinlashtirish mumkin. Model Three.js (WebGL) kutubxonasi bilan ishlaydi va internetsiz ham ochiladi.</p>')
    return (f'{i}<div class="sim3d"><div class="sim3d-stage"><iframe src="model-{key}.html?embed=1" loading="lazy" '
            f'title="{esc(name)} — interaktiv 3D model" allow="fullscreen" allowfullscreen></iframe></div>{tour}{help_}</div>')


def lit_list(nums, extra=()):
    items = ''.join(f'<li>[{n}] {LIT[n]}</li>' for n in nums)
    items += ''.join(f'<li><span lang="en">{X[k]}</span></li>' for k in extra)
    return f'<ul class="data-list">{items}</ul>'


AUTHOR_LD = {"@type": "Person", "name": SITE['author'], "jobTitle": "dotsent v.v.b., PhD", "sameAs": SITE['orcid'],
             "affiliation": {"@type": "CollegeOrUniversity", "name": "Qo'qon davlat universiteti", "department": SITE['dept']}}


def jsonld_course():
    return {
        "@context": "https://schema.org", "@type": "Course", "name": SITE['title'], "courseCode": SITE['code'],
        "description": "Python, sonli usullar, astrostatistika, mashinali o'qitish va katta ma'lumotlar bazalari yordamida astronomik ma'lumotlarni tahlil qilish va jarayonlarni modellashtirish bo'yicha interaktiv elektron darslik.",
        "inLanguage": "uz", "educationalLevel": "Bakalavriat", "numberOfCredits": {"@type": "StructuredValue", "value": 5, "name": "ECTS"},
        "timeRequired": "PT150H", "license": "https://creativecommons.org/licenses/by-sa/4.0/", "isAccessibleForFree": True,
        "url": SITE['url'], "identifier": f"https://doi.org/{SITE['doi']}", "author": AUTHOR_LD,
        "provider": {"@type": "CollegeOrUniversity", "name": "Qo'qon davlat universiteti", "url": "https://kokandsu.uz"},
        "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "blended", "courseWorkload": "PT150H"},
        "teaches": [strip_tags(v) for v in TN.values()],
    }


def jsonld_lr(name, desc, url, kind='Lecture', minutes=80):
    return {"@context": "https://schema.org", "@type": "LearningResource", "name": name, "description": desc, "inLanguage": "uz",
            "learningResourceType": kind, "educationalLevel": "Bakalavriat", "timeRequired": f"PT{minutes}M", "url": SITE['url'] + url,
            "license": "https://creativecommons.org/licenses/by-sa/4.0/", "isAccessibleForFree": True,
            "isPartOf": {"@type": "Course", "name": SITE['title'], "courseCode": SITE['code']}, "author": AUTHOR_LD}


def ai_html(ai, key):
    pid = f'prompt-{key}'
    checks = ai.get('check') or ["SI javobidagi har bir formula birliklari mos kelishini tekshiring.",
                                 "Natija tartibini (order of magnitude) mustaqil baholang.",
                                 "Kodni o'zingiz ishga tushirib, kamida bitta oddiy test (assert) yozing.",
                                 "Manba yoki rasmiy hujjat (docs.astropy.org, numpy.org) bilan solishtiring.",
                                 "SI dan foydalanganingizni hisobotda ochiq ko'rsating."]
    li = ''.join(f'<li>{c}</li>' for c in checks)
    return (callout('ai', "Topshiriq", f'<p>{ai["task"]}</p>')
            + f'<div class="prompt-box"><button class="secondary copy" type="button" data-copy="{pid}">Nusxa olish</button><pre id="{pid}">{esc(ai["prompt"])}</pre></div>'
            + f'<h3>Natijani tekshirish ro\'yxati</h3><ol>{li}</ol>'
            + '<p class="muted" style="font-size:.85rem">Batafsil: <a href="mustaqil.html#halollik">akademik halollik va SI siyosati</a>. Baholanadigan topshiriqni SI ga yozdirish taqiqlanadi.</p>')
