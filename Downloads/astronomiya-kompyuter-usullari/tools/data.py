# -*- coding: utf-8 -*-
"""Fan dasturi (PDF) asosidagi kontent. Mavzu nomlari va soatlar PDF'dan olingan."""

LECTURES = [
 dict(n=1, title="Astronomiyada kompyuter usullari va zamonaviy AT ning o‘rni. Python dasturlash muhitiga kirish",
  points=["Python muhitini o‘rnatish", "Kutubxonalarni o‘rganish", "Ilmiy hisoblash asoslari"],
  intro="Zamonaviy astronomiya ma’lumotlar hajmi jihatidan eng katta fanlardan biri: kuzatuvlar raqamli tasvir, spektr va katalog ko‘rinishida saqlanadi. Shu sababli tadqiqotchi uchun dasturlash — teleskopdan keyingi ikkinchi asosiy asbob. Kursda Python tanlangan: u ochiq, o‘qilishi oson va astronomiya uchun tayyor kutubxonalarga (NumPy, SciPy, Astropy, Pandas, Matplotlib) ega.",
  details=["Muhit: Anaconda yoki brauzerdagi Google Colab. Har bir loyiha uchun alohida virtual muhit (conda/venv) yaratish takrorlanuvchi natija beradi.",
           "Asosiy paketlar: numpy (massivlar), scipy (sonli usullar), astropy (birliklar, koordinatalar, FITS), pandas (jadvallar), matplotlib (grafiklar).",
           "Ilmiy hisoblashda birliklar muhim: astropy.units yordamida kattalik birligi bilan birga saqlanadi va noto‘g‘ri birlik aralashishi xato sifatida chiqadi."],
  code="""import numpy as np
import astropy.units as u
from astropy import constants as const

# Yerning Quyosh atrofidagi doiraviy orbita tezligi: v = sqrt(GM/r)
v = np.sqrt(const.G * const.M_sun / (1 * u.AU)).to(u.km / u.s)
print(f"v = {v:.2f}")   # taxminan 29.8 km/s""",
  q=["Nima uchun ilmiy hisoblashda birliklar bilan ishlash (astropy.units) muhim?", "Jupyter Notebook oddiy .py skriptidan nimasi bilan farq qiladi?", "Virtual muhit nima va nima uchun kerak?"], lab=1),
 dict(n=2, title="Astrometrik va fotometrik ma’lumotlarni qayta ishlash: NumPy va Pandas kutubxonalaridan foydalanish",
  points=["NumPy massivlari", "Pandas bilan jadvallar", "Astronomik ma’lumotlarni tozalash"],
  intro="Yulduz kataloglari — bu jadval: har bir qator bitta obyekt, ustunlar esa koordinata, parallaks, yorqinlik kabi kattaliklar. NumPy massivlari bu kattaliklar ustida tezkor vektorli hisob beradi, Pandas esa jadvalni filtrlash va guruhlash uchun qulay.",
  details=["Ko‘rinma kattalik m va mutlaq kattalik M orasidagi bog‘lanish: M = m − 5·lg(d/10 pk), bunda d — parsekdagi masofa.",
           "Masofa parallaksdan topiladi: d [pk] = 1 / p [ang. soniya]. Parallaksi manfiy yoki juda kichik (xatosi katta) yozuvlar tozalashda chiqarib tashlanadi.",
           "Tozalash: NaN qiymatlarni olib tashlash, takrorlanuvchi qatorlarni o‘chirish, xato/signal nisbati bo‘yicha sifat filtri."],
  code="""import numpy as np
import pandas as pd

df = pd.read_csv("catalog.csv")            # ustunlar: parallax_mas, g_mag, ...
df = df.dropna(subset=["parallax_mas", "g_mag"])
df = df[df["parallax_mas"] > 0]            # musbat parallaks

d_pc = 1000.0 / df["parallax_mas"]         # mas -> masofa (pk)
df["M_abs"] = df["g_mag"] - 5 * np.log10(d_pc / 10.0)
cols = ["g_mag", "M_abs"]
print(df[cols].describe())""",
  q=["Parallaksi manfiy yozuvlar bilan nima qilinadi va nima uchun?", "Ko‘rinma va mutlaq kattalik farqi nimani bildiradi?", "NumPy massivi Python ro‘yxatidan nimasi bilan tezroq?"], lab=2),
 dict(n=3, title="Astronomik ma’lumotlarni vizuallashtirish: Matplotlib va Seaborn yordamida grafik va tasvirlarni qurish",
  points=["Matplotlib grafiklari", "Seaborn vizuallari", "Ma’lumotlarni interpretatsiya qilish"],
  intro="Grafik — ma’lumotdagi qonuniyatni ko‘rishning eng tez yo‘li. Astronomiyada klassik misol — Gertsshprung–Resell (HR) diagrammasi: yulduzlarning harorati (yoki rang ko‘rsatkichi) va yorqinligi (mutlaq kattalik) bog‘lanishi bosh ketma-ketlik, ulkan va oq mittilar guruhlarini ko‘rsatadi.",
  details=["HR diagrammada mutlaq kattalik o‘qi odatda teskari yo‘naltiriladi (yorqin yulduzlar tepada), harorat esa chapga qarab ortadi.",
           "Ko‘p nuqtali ma’lumotda scatter o‘rniga shaffoflik (alpha) yoki 2D gistogramma (hexbin) ishlatiladi, aks holda nuqtalar bir-birini yopib qo‘yadi.",
           "Har bir grafikda o‘q nomi, birlik va izoh bo‘lishi shart; rang xaritasi ma’lumotning ma’nosini ko‘rsatsin."],
  code="""import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 7))
hb = ax.hexbin(df["bp_rp"], df["M_abs"], gridsize=80, bins="log", cmap="viridis")
ax.invert_yaxis()                      # yorqinroq yulduz tepada
ax.set_xlabel("BP − RP (rang ko‘rsatkichi)")
ax.set_ylabel("Mutlaq kattalik M_G")
fig.colorbar(hb, label="log10(yulduzlar soni)")
fig.savefig("hr_diagramma.png", dpi=200)""",
  sim="planck", q=["HR diagrammada nima uchun mutlaq kattalik o‘qi teskari?", "hexbin va scatter grafigi qachon qaysi biri afzal?", "Bosh ketma-ketlikdan chetda joylashgan yulduzlar nimani bildiradi?"], lab=3),
 dict(n=4, title="Astropy kutubxonasi yordamida koordinatalar tizimi va vaqt shkalalari bilan ishlash",
  points=["Astropy kutubxonasi", "Koordinatalar tizimi", "Vaqt tahlili"],
  intro="Osmon obyektining o‘rni qaysi koordinatalar tizimida berilganiga bog‘liq: ekvatorial (RA, Dec), ekliptik, galaktik (l, b) yoki gorizontal (azimut, balandlik). Astropy ularni bir-biriga ishonchli o‘tkazadi va vaqt shkalalarini ham to‘g‘ri boshqaradi.",
  details=["Ekvatorial tizim Yer ekvatori va bahorgi tengkunlik nuqtasiga, ekliptik tizim Yer orbita tekisligiga, galaktik tizim Somon yo‘li tekisligiga bog‘langan.",
           "Vaqt shkalalari: UTC (fuqarolik vaqti, kabisa soniyali), TT (yer vaqti), TDB (Quyosh tizimi massa markazi vaqti). Astropy.time.Time ularni o‘zaro o‘tkazadi.",
           "Yulduzlar koordinatasi epoxaga bog‘liq (prekessiya, xususiy harakat), shuning uchun epoxa (J2000 va h.k.) har doim ko‘rsatiladi."],
  code="""from astropy.coordinates import SkyCoord
from astropy.time import Time
import astropy.units as u

c = SkyCoord(ra=10.684 * u.deg, dec=41.269 * u.deg, frame="icrs")
print(c.galactic)                 # galaktik koordinatalar (l, b)
print(c.barycentrictrueecliptic)  # ekliptik koordinatalar

t = Time("2026-11-25 12:00:00", scale="utc")
print(t.jd, t.tt.iso, t.tdb.iso)  # Yulian sanasi va boshqa shkalalar""",
  q=["UTC, TT va TDB vaqt shkalalari qanday farqlanadi?", "Nima uchun koordinata bilan birga epoxa ham ko‘rsatiladi?", "Galaktik koordinatalar tizimining asosiy tekisligi nima?"], lab=4),
 dict(n=5, title="FITS (Flexible Image Transport System) fayllari formati, ularni o‘qish va tasvirlarga ishlov berish",
  points=["FITS fayl tuzilishi", "Tasvirlarni o‘qish", "Ma’lumotlarni filtrlash"],
  intro="FITS — astronomiyada tasvir, spektr va jadvallarni saqlashning xalqaro standart formati. Fayl bir yoki bir nechta HDU (Header Data Unit) dan iborat: har birida matnli sarlavha (header) va ma’lumot massivi bo‘ladi.",
  details=["Sarlavhada kalit–qiymat juftliklari saqlanadi: kuzatuv sanasi, ekspozitsiya, filtr, WCS (koordinata bog‘lanishi) va boshqalar.",
           "Xom CCD kadrni tozalash: natija = (xom − bias) / (flat), bunda bias — nol ekspozitsiyadagi shovqin darajasi, dark — issiqlik signali, flat — pikselning sezgirlik xaritasi.",
           "Shovqinni kamaytirish uchun medianali filtr yoki Gauss silliqlash, ko‘rinishni yaxshilash uchun kontrastni cho‘zish (percentil bo‘yicha) qo‘llanadi."],
  code="""from astropy.io import fits
import numpy as np
import matplotlib.pyplot as plt

with fits.open("image.fits") as hdul:
    hdul.info()
    header = hdul[0].header
    data = hdul[0].data.astype(float)

print(header.get("EXPTIME"), header.get("FILTER"))

bias = fits.getdata("bias.fits").astype(float)   # tayyor master-bias kadr
clean = data - bias
lo, hi = np.percentile(clean, [1, 99])
plt.imshow(clean, vmin=lo, vmax=hi, origin="lower", cmap="gray")
plt.colorbar(label="ADU"); plt.show()""",
  q=["FITS faylidagi HDU nima?", "Bias, dark va flat kadrlar nima uchun kerak?", "Percentil bo‘yicha kontrast cho‘zish oddiy min–max dan nimasi bilan yaxshi?"], lab=5),
 dict(n=6, title="Ikki jism masalasi va Kepler orbitalarini sonli modellashtirish (differensial tenglamalar va Runge–Kutta usullari)",
  points=["Ikki jism masalasi", "Runge–Kutta usuli", "Differensial tenglamalarni yechish"],
  intro="Ikki jism masalasi (Quyosh–sayyora) analitik yechimga ega — Kepler orbitalari. Lekin uni sonli yechish barcha murakkabroq masalalar (N jism, g‘alayonlar) uchun asos. Tenglama: r̈ = −GM·r / |r|³. Birliklar tizimida GM = 1, katta yarim o‘q a = 1 desak, aylanish davri 2π.",
  details=["Eyler usuli birinchi tartibli: xatosi qadam h ga proporsional, orbita energiyasi bir tomonga siljiydi va orbita ochilib ketadi.",
           "RK4 to‘rtinchi tartibli: bir qadamda to‘rt marta o‘ng tomon hisoblanadi, mahalliy xato ~h⁵, global xato ~h⁴. Bir xil hisob xarajatida aniqlik ancha yuqori.",
           "Sifat mezoni: to‘liq energiya E = v²/2 − GM/r va burchak momenti L = x·vy − y·vx saqlanishi. Ularning nisbiy o‘zgarishi usul aniqligini ko‘rsatadi."],
  code="""import numpy as np

def f(s):                      # s = [x, y, vx, vy], GM = 1
    x, y, vx, vy = s
    r3 = (x*x + y*y) ** 1.5
    return np.array([vx, vy, -x / r3, -y / r3])

def rk4(s, h):
    k1 = f(s)
    k2 = f(s + 0.5 * h * k1)
    k3 = f(s + 0.5 * h * k2)
    k4 = f(s + h * k3)
    return s + h * (k1 + 2*k2 + 2*k3 + k4) / 6

e = 0.5
s = np.array([1 - e, 0.0, 0.0, np.sqrt((1 + e) / (1 - e))])   # perigeliy
h = 2 * np.pi / 500
for _ in range(2000):
    s = rk4(s, h)""",
  sim="orbit", q=["Nima uchun Eyler usulida orbita ochilib ketadi?", "RK4 ning global xato tartibi nechaga teng?", "Orbitaning to‘g‘riligini tekshirish uchun qaysi saqlanuvchi kattaliklar ishlatiladi?"], lab=6),
 dict(n=7, title="N-jism masalasi (N-body problem) va Quyosh tizimi dinamikasini kompyuterda simulyatsiya qilish",
  points=["N-jism masalasi nazariyasi", "Gravitatsion simulyatsiya", "Quyosh tizimi modeli"],
  intro="Uch va undan ortiq jism uchun masalaning umumiy analitik yechimi yo‘q — faqat sonli integrallash mumkin. Har bir jismga qolgan barcha jismlarning tortishish kuchi ta’sir qiladi, shuning uchun hisob xarajati jismlar soni kvadratiga (N²) proporsional.",
  details=["Uzoq vaqtli simulyatsiyada simplektik integratorlar (leapfrog / Verle) afzal: energiya vaqt o‘tishi bilan bir tomonga siljimaydi, balki chegaralangan chegarada tebranadi.",
           "Quyosh tizimi modeli: boshlang‘ich holat (koordinata va tezlik) NASA JPL Horizons xizmatidan olinadi; massa markaziga o‘tish tavsiya etiladi.",
           "Yaqin o‘tishlarda kuch cheksizga intiladi, shuning uchun yumshatish parametri (softening) yoki o‘zgaruvchan qadam ishlatiladi."],
  code="""import numpy as np

def accel(pos, m, G=1.0, eps=1e-3):
    d = pos[None, :, :] - pos[:, None, :]            # r_j - r_i
    r2 = (d ** 2).sum(-1) + eps ** 2
    inv_r3 = r2 ** -1.5
    np.fill_diagonal(inv_r3, 0.0)
    return G * (d * (m[None, :, None] * inv_r3[..., None])).sum(1)

def leapfrog(pos, vel, m, h):
    vel_half = vel + 0.5 * h * accel(pos, m)
    pos_new = pos + h * vel_half
    vel_new = vel_half + 0.5 * h * accel(pos_new, m)
    return pos_new, vel_new""",
  sim="nbody", q=["N-jism masalasi nima uchun analitik yechilmaydi (N ≥ 3)?", "Leapfrog usulining RK4 dan afzalligi nimada?", "Yumshatish parametri (softening) nima uchun kerak?"], lab=7),
 dict(n=8, title="Kepler va Nyuton tenglamalarini yechishda sonli usullar (Nyuton–Rafson va iteratsion usullar)",
  points=["Nyuton–Rafson usuli", "Iteratsion yaqinlashish", "Tenglamalar tizimini yechish"],
  intro="Orbita bo‘ylab harakat vaqtini bilgan holda sayyora o‘rnini topish uchun Kepler tenglamasi yechiladi: M = E − e·sin E, bunda M — o‘rtacha anomaliya (vaqtga proporsional), E — ekssentrik anomaliya, e — ekssentrisitet. Tenglama E ga nisbatan transsendent, shuning uchun faqat sonli usullar bilan yechiladi.",
  details=["Nyuton–Rafson: E_{n+1} = E_n − f(E_n)/f′(E_n), bu yerda f(E) = E − e·sin E − M va f′(E) = 1 − e·cos E. Yaqinlashish kvadratik: har qadamda to‘g‘ri raqamlar soni taxminan ikki barobar ortadi.",
           "Boshlang‘ich yaqinlashish muhim: e kichik bo‘lsa E₀ = M, e katta bo‘lsa (e > 0,8) E₀ = π xavfsizroq.",
           "Ikkiga bo‘lish (bisection) usuli sekin (har qadamda bitta ikkilik raqam), lekin yaqinlashishi kafolatli; Nyuton usuli esa f′ nolga yaqin bo‘lsa beqaror bo‘lishi mumkin."],
  code="""import numpy as np

def kepler_newton(M, e, tol=1e-12, itmax=50):
    E = M if e < 0.8 else np.pi
    for i in range(itmax):
        dE = (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
        E -= dE
        if abs(dE) < tol:
            return E, i + 1
    raise RuntimeError("yaqinlashmadi")

E, n = kepler_newton(M=1.0, e=0.6)
nu = 2 * np.arctan2(np.sqrt(1 + 0.6) * np.sin(E / 2),
                    np.sqrt(1 - 0.6) * np.cos(E / 2))   # haqiqiy anomaliya""",
  sim="kepler", q=["Nyuton–Rafson usuli nima uchun kvadratik yaqinlashadi?", "e = 0,95 bo‘lganda boshlang‘ich qiymatni qanday tanlash kerak?", "Ekssentrik va haqiqiy anomaliya orasidagi farq nima?"], lab=8),
 dict(n=9, title="Yulduzlar spektroskopiyasi va spektral ma’lumotlarni sonli tahlil qilish (SciPy / Curve fitting)",
  points=["Spektroskopiya asoslari", "SciPy bilan moslashtirish", "Spektral ma’lumotlarni tahlil qilish"],
  intro="Yulduz nurini to‘lqin uzunligi bo‘yicha yoyib, yutilish va nurlanish chiziqlari o‘rganiladi. Chiziq markazining siljishidan radial tezlik (Doppler effekti), kengligidan harorat va bosim, chuqurligidan elementning miqdori haqida xulosa chiqariladi.",
  details=["Doppler siljishi (kichik tezliklarda): Δλ/λ₀ = v/c. Qizil siljish yulduz uzoqlashayotganini, binafsha siljish yaqinlashayotganini bildiradi.",
           "Chiziq profili Gauss (issiqlik kengayishi) yoki Lorents (bosim kengayishi) funksiyasi bilan yaqinlashtiriladi; ikkalasining aralashmasi — Foygt profili.",
           "scipy.optimize.curve_fit eng kichik kvadratlar usulida parametrlar va ularning kovariatsiya matritsasini (xato bahosini) beradi."],
  code="""import numpy as np
from scipy.optimize import curve_fit

def gauss(lam, a, lam0, sigma, c):
    return c - a * np.exp(-0.5 * ((lam - lam0) / sigma) ** 2)   # yutilish chizig‘i

lam = np.linspace(6540, 6590, 300)            # Å
flux = gauss(lam, 0.5, 6563.2, 2.0, 1.0)
flux += np.random.normal(0, 0.01, lam.size)   # shovqin

p0 = [0.4, 6560, 3, 1]
popt, pcov = curve_fit(gauss, lam, flux, p0=p0)
perr = np.sqrt(np.diag(pcov))
v = 299792.458 * (popt[1] - 6562.8) / 6562.8   # km/s (Hα laboratoriya to‘lqin uzunligi)""",
  q=["Doppler siljishidan tezlik qanday topiladi?", "Gauss va Lorents profillari qaysi fizik jarayonlarga mos keladi?", "pcov matritsasi nimani ifodalaydi?"], lab=9),
 dict(n=10, title="Ekzoplanetalarni qidirishda tranzit usulini modellashtirish va yorug‘lik egri chiziqlarini (Light curves) tahlil qilish",
  points=["Tranzit usuli", "Yorug‘lik egri chiziqlari", "Ekzoplanetalarni aniqlash"],
  intro="Sayyora yulduz diski oldidan o‘tganda yulduz yorug‘ligi biroz susayadi. Susayish chuqurligi sayyora va yulduz radiuslari nisbatiga bog‘liq, takrorlanish oralig‘i esa orbita davrini beradi. Kepler va TESS teleskoplari ming-minglab ekzoplanetani aynan shu usulda topgan.",
  details=["Chuqurlik (limb darkeningsiz yaqinlashish): ΔF/F ≈ (R_p/R_*)². Yer kattaligidagi sayyora Quyosh kabi yulduz oldidan o‘tganda ≈ 0,008 % (taxminan 84 ppm).",
           "Yulduz diskining chekkasi markazidan xiraroq (limb darkening), shuning uchun egri chiziq tubi yassi emas, egilgan bo‘ladi.",
           "Davrni topish uchun Lomb–Skargl yoki BLS (Box Least Squares) periodogrammasi qo‘llanadi; so‘ng parametrlar model bilan moslashtiriladi."],
  code="""import numpy as np

def transit_flux(t, P, t0, k, a_rs, b, u1=0.4, u2=0.25, n=120):
    # Yulduz diskini setka bilan integrallash (kvadratik qoraytirish qonuni)
    g = np.linspace(-1, 1, n)
    X, Y = np.meshgrid(g, g)
    R2 = X**2 + Y**2
    star = R2 <= 1
    mu = np.sqrt(np.clip(1 - R2, 0, 1))
    I = np.where(star, 1 - u1 * (1 - mu) - u2 * (1 - mu) ** 2, 0.0)
    total = I.sum()
    flux = np.ones_like(t)
    phase = 2 * np.pi * (t - t0) / P
    px, py = a_rs * np.sin(phase), b * np.cos(phase)
    for i in np.where(np.cos(phase) > 0)[0]:
        blocked = I[(X - px[i]) ** 2 + (Y - py[i]) ** 2 <= k * k].sum()
        flux[i] = 1 - blocked / total
    return flux""",
  sim="transit", q=["Tranzit chuqurligi nimaga bog‘liq?", "Limb darkening tranzit shakliga qanday ta’sir qiladi?", "Tranzit usuli radial tezlik usulidan qanday farq qiladi?"], lab=10),
 dict(n=11, title="Stellar dinamika va Manim (Mathematical Animation Engine) kutubxonasi yordamida astronomik jarayonlarni animatsiya qilish",
  points=["Stellar dinamika", "Animation Engine", "Astronomik jarayonlarni animatsiyalash"],
  intro="Stellar dinamika yulduzlar tizimlarining (shar va ochiq to‘dalar, galaktikalar) tortishish ta’siridagi harakatini o‘rganadi. Manim — matematik animatsiya kutubxonasi: u formulalar, grafiklar va jismlar harakatini sifatli videoga aylantiradi, shuning uchun ma’ruza va ilmiy tushuntirishlarda keng qo‘llanadi.",
  details=["Manim sahnasi Scene sinfidan meros olinadi; construct() ichida obyektlar yaratiladi va self.play() bilan animatsiya qilinadi.",
           "Fizik ma’noli animatsiya uchun traektoriya oldindan sonli hisoblanadi (masalan RK4 bilan), so‘ng nuqtalar ketma-ketligi yo‘l sifatida chiziladi.",
           "Natija: `manim -pql fayl.py SahnaNomi` buyrug‘i bilan video fayl (MP4) hosil bo‘ladi."],
  code="""from manim import *

class SayyoraOrbitasi(Scene):
    def construct(self):
        quyosh = Dot(color=YELLOW).scale(2.5)
        orbita = Ellipse(width=6, height=4, color=GRAY)
        sayyora = Dot(color=BLUE).move_to(orbita.point_from_proportion(0))
        self.add(quyosh, orbita, sayyora)
        self.play(MoveAlongPath(sayyora, orbita), run_time=6, rate_func=linear)""",
  q=["Manimda Scene va construct() qanday vazifani bajaradi?", "Nima uchun traektoriyani oldindan hisoblab, so‘ng animatsiya qilish qulay?", "Stellar dinamikada qanday obyektlar o‘rganiladi?"], lab=11),
 dict(n=12, title="Astronomiyada mashinali o‘rgatish (Machine Learning) va neyron tarmoqlarini qo‘llash (galaktikalarni klassifikatsiya qilish)",
  points=["Mashinali o‘qitish kirish", "Neyron tarmoqlar", "Galaktikalar klassifikatsiyasi"],
  intro="Mashinali o‘qitishda model ma’lumotdan qonuniyatni o‘zi o‘rganadi. Astronomiyada u galaktika morfologiyasini (spiral, elliptik) tasniflash, tranzit signalini qidirish va anomaliyalarni aniqlash uchun ishlatiladi; Galaxy Zoo loyihasida ko‘ngillilar belgilagan tasvirlar o‘qitish ma’lumoti bo‘lgan.",
  details=["Nazoratli o‘qitish: belgilangan (label) namunalar bo‘yicha; nazoratsiz: klasterlash (K-Means) va anomaliyalarni qidirish.",
           "Haddan tashqari moslashishning (overfitting) oldini olish uchun ma’lumot o‘qitish va sinov qismlarga ajratiladi; sifat aniqlik, to‘liqlik (recall) va chalkashlik matritsasi bilan baholanadi.",
           "Tasvirlar uchun konvolyutsion neyron tarmoqlar (CNN) afzal: ular tasvirdagi mahalliy shakllarni o‘zi ajratib oladi."],
  code="""from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

# X: har bir galaktika uchun belgilar (rang, konsentratsiya, assimetriya...), y: sinf
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)

model = RandomForestClassifier(n_estimators=300, random_state=0)
model.fit(X_tr, y_tr)
print(classification_report(y_te, model.predict(X_te)))""",
  q=["Overfitting nima va qanday oldi olinadi?", "Aniqlik (precision) va to‘liqlik (recall) orasidagi farq nima?", "Nima uchun tasvir klassifikatsiyasida CNN afzal?"], lab=12),
 dict(n=13, title="Astrostatistika: astronomik kuzatuvlarda xatoliklar va statistik tahlil, Monte-Karlo usullari",
  points=["Statistika asoslari", "Xatoliklar tahlili", "Monte-Karlo simulyatsiyasi"],
  intro="Har bir kuzatuv xatoga ega: tasodifiy xato takroriy o‘lchashda tarqaladi, tizimli xato esa natijani bir tomonga siljitadi. Natija xatosiz bayon etilmaydi. Monte-Karlo usuli noaniqlikni tasodifiy namunalar orqali baholaydi: kirish kattaliklarini taqsimotdan ko‘p marta olib, natijaning taqsimotini hosil qiladi.",
  details=["Namunaviy o‘rtacha xatosi 1/√N qonuniyatiga bo‘ysunadi: aniqlikni 10 marta oshirish uchun o‘lchashlar sonini 100 marta ko‘paytirish kerak.",
           "Xatolarni tarqatish formulasi chiziqsiz bog‘lanishda yaqinlashtirma; Monte-Karlo esa istalgan murakkab bog‘lanishda ishlaydi.",
           "Bayes yondashuvi: P(θ|D) ∝ P(D|θ)·P(θ). Ketma-ket namuna olish (MCMC, masalan emcee paketi) murakkab parametrlar fazosida posterior taqsimotni topadi."],
  code="""import numpy as np

rng = np.random.default_rng(42)
N = 100_000

# Parallaks va uning xatosidan masofa taqsimoti (musbat parallaks uchun)
p, sigma = 5.0, 0.5                      # mas
samples = rng.normal(p, sigma, N)
samples = samples[samples > 0]
d = 1000.0 / samples                     # pk

lo, med, hi = np.percentile(d, [16, 50, 84])
print(f"d = {med:.1f} +{hi - med:.1f} -{med - lo:.1f} pk")""",
  sim="montecarlo", q=["Tasodifiy va tizimli xato orasidagi farq nima?", "O‘lchashlar sonini 4 barobar oshirsak, o‘rtacha xatosi necha marta kamayadi?", "Bayes teoremasi qanday yoziladi va qismlari nimani anglatadi?"], lab=13),
 dict(n=14, title="Katta astronomik ma’lumotlar bazalari (SDSS, Gaia, NASA Exoplanet Archive) bilan Astroquery va SQL orqali ishlash",
  points=["Ma’lumotlar bazalari", "Astroquery", "SQL so‘rovlari"],
  intro="Zamonaviy kataloglar millionlab va milliardlab qatordan iborat — ularni to‘liq yuklab olish shart emas. Astroquery paketi SIMBAD, VizieR, Gaia, NASA Exoplanet Archive kabi servislarga to‘g‘ridan-to‘g‘ri Python orqali so‘rov yuboradi; filtrlash esa SQL (astronomiyada ADQL) tilida serverda bajariladi.",
  details=["SQL asosiy tuzilma: SELECT (ustunlar) FROM (jadval) WHERE (shart) ORDER BY ... LIMIT/TOP. Filtrni serverda berish tarmoq trafigini keskin kamaytiradi.",
           "Gaia uchun ADQL: konus qidiruv (CONTAINS(POINT, CIRCLE)) va parallaks sifati sharti (parallax_over_error > 5).",
           "Olingan jadval astropy.table.Table yoki Pandas DataFrame ko‘rinishida keyingi tahlilga tayyor bo‘ladi."],
  code="""from astroquery.simbad import Simbad
from astroquery.gaia import Gaia
from astroquery.ipac.nexsci.nasa_exoplanet_archive import NasaExoplanetArchive

print(Simbad.query_object("Sirius"))

job = Gaia.launch_job(\"\"\"
    SELECT TOP 100 source_id, ra, dec, parallax, phot_g_mean_mag
    FROM gaiadr3.gaia_source
    WHERE parallax_over_error > 10
    ORDER BY phot_g_mean_mag
\"\"\")
tbl = job.get_results().to_pandas()

ex = NasaExoplanetArchive.query_criteria(
    table="pscomppars", select="pl_name,pl_rade,pl_orbper", where="pl_rade < 2")""",
  q=["Filtrni serverda (SQL) berish nima uchun muhim?", "ADQL oddiy SQL dan nimasi bilan farq qiladi?", "Astroquery qaysi servislarga so‘rov yuborishi mumkin?"], lab=14),
 dict(n=15, title="Astronomiyada kompyuter modellashtirishning istiqbollari, superkompyuterlar va taqsimlangan hisoblashlar (Distributed Computing)",
  points=["Superkompyuterlar", "Taqsimlangan hisoblash", "Kelajak texnologiyalari"],
  intro="Kosmologik simulyatsiyalar, galaktikalar evolyutsiyasi va katta tasvir kataloglari bitta kompyuter imkoniyatidan oshadi. Yechim — hisobni ko‘p protsessor yadrolari, klasterlar yoki grafik protsessorlar (GPU) o‘rtasida taqsimlash.",
  details=["Parallellik turlari: umumiy xotirali (ko‘p yadro, threading/multiprocessing) va taqsimlangan xotirali (MPI). Mustaqil topshiriqlar (masalan Monte-Karlo) ideal parallellashadi.",
           "Amdal qonuni: parallellashtirib bo‘lmaydigan qism ulushi s bo‘lsa, tezlanish 1/(s + (1−s)/p) dan oshmaydi.",
           "Istiqbol: GPU hisob (CUDA, JAX), tasvir tahlilida sun’iy intellekt, volontyor hisoblash (BOINC) va bulutli hisob."],
  code="""import numpy as np
from concurrent.futures import ProcessPoolExecutor

def pi_hissa(seed, n=2_000_000):
    rng = np.random.default_rng(seed)
    x, y = rng.random(n), rng.random(n)
    return int(((x * x + y * y) <= 1.0).sum()), n

if __name__ == "__main__":
    with ProcessPoolExecutor() as ex:
        natija = list(ex.map(pi_hissa, range(8)))
    ichkarida = sum(a for a, _ in natija)
    jami = sum(b for _, b in natija)
    print(4 * ichkarida / jami)""",
  sim="montecarlo", q=["Amdal qonuni nimani cheklaydi?", "Qaysi turdagi masalalar oson parallellashadi?", "GPU hisob CPU dan qaysi holatlarda afzal?"], lab=15),
]

LABS = [
 ("Python muhiti (Jupyter/Colab) va NumPy, Matplotlib kutubxonalarini sozlash, birinchi astronomik hisoblashlar.",
  ["Colab yoki Anaconda'da yangi daftar (notebook) oching.", "numpy, scipy, astropy, pandas, matplotlib versiyalarini chop eting.", "Quyosh va sayyoralar orbita tezligini v = √(GM/r) formulasi bilan hisoblang.", "Natijani jadval va grafik ko‘rinishida chiqaring."]),
 ("NumPy/Pandas: Gaia DR3 / Hipparcos katalog ma’lumotlarini o‘qish, filtrlash, statistik qayta ishlash.",
  ["Katalog namunasini CSV sifatida yuklab oling.", "Parallaks bo‘yicha sifat filtrini qo‘llang.", "Masofa va mutlaq kattalikni hisoblang.", "Asosiy statistik ko‘rsatkichlarni (o‘rtacha, mediana, std) chiqaring."]),
 ("Matplotlib/Seaborn: Gertsshprung–Resell (HR) diagrammasini yaratish.",
  ["Rang ko‘rsatkichi va mutlaq kattalik ustunlarini tayyorlang.", "hexbin yoki scatter grafigini quring, y-o‘qini teskari qiling.", "Bosh ketma-ketlik, ulkanlar va oq mittilar sohalarini belgilang.", "Grafikka izoh va rang shkalasini qo‘shing."]),
 ("Astropy: ekvatorial, ekliptik, galaktik koordinata tizimlari o‘rtasida o‘tkazish dasturi.",
  ["Kamida 5 ta obyekt koordinatasini ro‘yxatga kiriting.", "SkyCoord bilan uchala tizimga o‘tkazing.", "Natijani jadvalga yig‘ib CSV ga saqlang.", "Teskari o‘tkazish bilan to‘g‘riligini tekshiring."]),
 ("FITS tasvirlarni o‘qish, kadrni tozalash (bias/dark subtract) va vizuallashtirish.",
  ["FITS faylni oching va sarlavhasini o‘qing.", "Bias va dark kadrlarni ayiring.", "Percentil bo‘yicha kontrastni cho‘zing.", "Tozalashdan oldingi va keyingi tasvirni yonma-yon ko‘rsating."]),
 ("Runge–Kutta 4-tartib usuli: ikki jism masalasi va orbitani sonli hisoblash.",
  ["RK4 funksiyasini yozing (GM = 1).", "e = 0,0; 0,5; 0,9 uchun orbitani chizing.", "Eyler va RK4 energiya xatosini taqqoslang.", "Qadamni kamaytirib, xato h⁴ ga mos kamayishini ko‘rsating."]),
 ("N-jism masalasi: Quyosh–Yer–Oy uch jism tizimi harakatini simulyatsiya qilish.",
  ["Boshlang‘ich shartlarni massa markazi tizimida tayyorlang.", "Leapfrog integratorini yozing.", "Yer–Oy traektoriyasini Quyosh atrofida chizing.", "To‘liq energiya xatosini vaqt bo‘yicha ko‘rsating."]),
 ("Kepler tenglamasini (M = E − e·sinE) Nyuton–Rafson usulida yechish.",
  ["Nyuton–Rafson funksiyasini yozing.", "e va M bo‘yicha iteratsiyalar sonini jadval qiling.", "Bisection usuli bilan natijani solishtiring.", "Haqiqiy anomaliya va sayyora koordinatasini toping."]),
 ("SciPy curve_fit: Gauss va Lorents profillarini spektral chiziqlarga moslashtirish.",
  ["Sun’iy shovqinli chiziq hosil qiling yoki haqiqiy spektr oling.", "Gauss va Lorents modellarini moslashtiring.", "Parametr xatolarini kovariatsiya matritsasidan toping.", "χ² bo‘yicha modellarni solishtiring, Doppler tezligini hisoblang."]),
 ("Ekzoplaneta tranzit yorug‘lik egri chizig‘ini modellashtirish, radius va davrni aniqlash.",
  ["Tranzit modelini yarating (R_p/R_*, a/R_*, b).", "Shovqin qo‘shing va chuqurlikni o‘lchang.", "R_p/R_* = √chuqurlik munosabatidan radiusni baholang.", "Davrni periodogramma (BLS) bilan toping."]),
 ("Manim kutubxonasi: Quyosh tizimi va sun’iy yo‘ldoshlar harakatini 2D/3D animatsiya qilish.",
  ["Manim Community muhitini o‘rnating.", "Sayyora orbitasi sahnasini yozing.", "Yo‘ldosh harakatini qo‘shing.", "Videoni MP4 sifatida render qiling."]),
 ("Scikit-Learn: galaktika va yulduz tasvirlarini avtomatik klassifikatsiya qilish (ML amaliyoti).",
  ["Belgilangan ma’lumot to‘plamini tayyorlang.", "O‘qitish va sinov qismlarga ajrating.", "Kamida ikkita klassifikatorni o‘qiting.", "Chalkashlik matritsasi va aniqlikni taqqoslang."]),
 ("Astrostatistika: kuzatuv xatoliklari va Monte-Karlo usulida noaniqlikni baholash.",
  ["O‘lchangan kattalik va xatosini belgilang.", "10⁵ ta tasodifiy namuna oling.", "Natija kattalik taqsimotini va ishonch oralig‘ini toping.", "Analitik xato tarqalishi bilan solishtiring."]),
 ("Astroquery: NASA Exoplanet Archive va SIMBAD bazalariga so‘rov, SQL-filtrlash.",
  ["SIMBAD'dan bitta obyekt ma’lumotini oling.", "Exoplanet Archive'dan shart bilan jadval yuklang.", "SQL/ADQL so‘rovida filtr va saralash qo‘llang.", "Natijani Pandas bilan tahlil qiling."]),
 ("Yakuniy loyiha: sun’iy yo‘ldosh/asteroid trayektoriyasini hisoblash va avtomatlashtirilgan hisobot tayyorlash.",
  ["Obyekt va boshlang‘ich shartlarni tanlang.", "Trayektoriyani sonli integrallang.", "Noaniqlikni Monte-Karlo bilan baholang.", "Grafiklar va xulosalarni Jupyter hisobotiga yig‘ing."]),
]

MUSTAQIL = [
 ("Python dasturlash muhitini (Google Colab / Anaconda Jupyter) sozlash va ilmiy paketlarni o‘rnatish", 4),
 ("Astronomik o‘zgarmaslar va o‘lchov birliklari kalkulyatorini yaratish", 4),
 ("NumPy massivlari bilan yulduzlar ko‘rinma va mutlaq kattaliklarini hisoblash", 4),
 ("Pandas kutubxonasi yordamida CSV formatidagi astronomik ma’lumotlar bazasini o‘qish va filtrlash", 4),
 ("Yulduzgacha bo‘lgan masofani yillik parallaks bo‘yicha aniqlash algoritmi", 4),
 ("Astropy Time moduli yordamida vaqt shkalalarini (UTC, TDB, Julian Date) o‘tkazish", 4),
 ("Ekvatorial koordinatalardan Galaktik koordinatalarga o‘tish dasturiy kodi", 4),
 ("Matplotlib yordamida Gertsshprung–Resell (HR) diagrammasini qurish va vizuallashtirish", 2),
 ("Stellarium planetariy dasturida Quyosh va sayyoralarning ko‘rinma harakatini simulyatsiya qilish", 4),
 ("Astropy FITS moduli yordamida teleskop tasviri sarlavhalarini (Header) tahlil qilish", 4),
 ("Astronomik FITS tasvirlaridagi shovqinlarni filtrlash va kontrastni oshirish", 4),
 ("Keplerning 1-qonuni bo‘yicha elliptik orbitani qutb va Dekart koordinatalarida qurish", 2),
 ("Keplerning 2-qonunini (sektorial tezlik) sonli modellashtirish", 2),
 ("Keplerning 3-qonunidan foydalanib qo‘shaloq yulduzlar va sayyoralar massasini hisoblash", 2),
 ("Kepler tenglamasini yarimga bo‘lish (Bisection) usuli bilan yechish", 2),
 ("Kepler tenglamasini Nyuton–Rafson usuli bilan yechish dasturini tuzish", 2),
 ("Differensial tenglamalarni Eyler va Runge–Kutta (RK2) usullari bilan yechishni taqqoslash", 2),
 ("Runge–Kutta 4-tartibli (RK4) usuli bilan ikki jism gravitatsion masalasini yechish", 2),
 ("3-jism masalasi (Quyosh–Yer–Oy) uchun cheklangan harakat tenglamalarini modellashtirish", 2),
 ("Lagranj nuqtalari (L1–L5) va ularning potensial maydonini 2D/3D kontur grafikda tasvirlash", 2),
 ("Yulduzlar spektridagi yutilish chiziqlarini SciPy yordamida aniqlash va Doppler siljishini hisoblash", 2),
 ("Yulduz nurlanish spektrini Plank qonuni bo‘yicha modellashtirish va Vin qonuni bilan haroratni topish", 2),
 ("Ekzoplaneta tranzit yorug‘lik egri chizig‘i (Light curve) modelini yaratish", 2),
 ("Manim kutubxonasi yordamida gravitatsiya va Nyuton qonunlariga oid 2D animatsion rolik yaratish", 4),
 ("Manim kutubxonasida sayyoralar va ularning sun’iy yo‘ldoshlari harakatini 3D modellashtirish", 2),
 ("Scikit-Learn yordamida yulduz va galaktikalar ma’lumotlarini K-Means klasterlash usuli bilan klassifikatsiya qilish", 4),
 ("Astronomik kuzatuvlardagi tasodifiy va tizimli xatoliklarni statistik baholash", 2),
 ("Monte-Karlo usulini qo‘llab asteroid orbital parametrlarining ehtimollik taqsimotini hisoblash", 4),
 ("Astroquery yordamida NASA Exoplanet Archive bazasidan onlayn ma’lumotlarni yuklab olish", 4),
 ("Sun’iy yo‘ldosh orbital harakati va kuzatuv imkoniyatlarini kompleks kompyuter modelida jamlash", 4),
]

GLOSSARY = [
 ("Astropy", "Astronomiya uchun Python kutubxonasi: birliklar, koordinatalar, vaqt, FITS bilan ishlash."),
 ("Bayes yondashuvi", "Ma’lumot asosida parametr haqidagi ishonchni yangilash usuli: posterior ∝ likelihood × prior."),
 ("Bias kadr", "Nol ekspozitsiyada olingan CCD kadr; o‘qish shovqini va elektron siljishni ko‘rsatadi."),
 ("Doppler effekti", "Manba harakati tufayli to‘lqin uzunligining siljishi: Δλ/λ₀ ≈ v/c."),
 ("Ekssentrik anomaliya (E)", "Kepler tenglamasi (M = E − e·sin E) tarkibidagi yordamchi burchak."),
 ("Ekssentrisitet (e)", "Orbita cho‘zinchoqligi: e = 0 — aylana, 0 < e < 1 — ellips."),
 ("FITS", "Flexible Image Transport System — astronomik tasvir va jadvallar standart formati."),
 ("Flat kadr", "Bir tekis yoritilgan maydon kadri; piksellar sezgirligining notekisligini tuzatadi."),
 ("Gaia", "Yulduzlarning o‘rni, parallaksi va xususiy harakatini o‘lchovchi Yevropa kosmik kuzatuvxonasi."),
 ("HR diagramma", "Yulduzlar yorqinligi (mutlaq kattalik) va harorati (rang) bog‘lanishi grafigi."),
 ("Julian sanasi (JD)", "Davomiy kunlar hisobi; vaqt farqlarini hisoblashda qulay."),
 ("Kepler tenglamasi", "M = E − e·sin E; orbitada vaqt bo‘yicha o‘rinni topishda yechiladi."),
 ("Leapfrog", "Simplektik ikkinchi tartibli integrator; uzoq vaqtli dinamikada energiyani yaxshi saqlaydi."),
 ("Limb darkening", "Yulduz diski chekkasining markazdan xiraroq ko‘rinishi."),
 ("Manim", "Matematik animatsiyalar yaratish uchun Python kutubxonasi."),
 ("MCMC", "Murakkab taqsimotdan namuna oluvchi Markov zanjirli Monte-Karlo usullari oilasi."),
 ("Monte-Karlo usuli", "Tasodifiy namunalar yordamida sonli natija va uning noaniqligini baholash."),
 ("N-jism masalasi", "N ta jismning o‘zaro tortishish ta’siridagi harakatini topish masalasi."),
 ("Nyuton–Rafson usuli", "Tenglama ildizini f(x)/f′(x) qadamlari bilan topuvchi iteratsion usul."),
 ("Overfitting", "Model o‘qitish ma’lumotiga ortiqcha moslashib, yangi ma’lumotda yomon ishlashi."),
 ("Parallaks", "Kuzatuvchi o‘rni o‘zgarganda yulduzning ko‘rinma siljishi; masofani aniqlashda ishlatiladi."),
 ("Parsek (pk)", "Parallaksi 1″ bo‘lgan masofa; taxminan 3,26 yorug‘lik yili."),
 ("Plank qonuni", "Mutlaq qora jism nurlanish spektrini haroratga bog‘laydi."),
 ("Runge–Kutta (RK4)", "Differensial tenglamalarni yechishning to‘rtinchi tartibli bir qadamli usuli."),
 ("SciPy", "Sonli usullar (optimallashtirish, integrallash, interpolyatsiya) uchun Python kutubxonasi."),
 ("Tranzit", "Sayyoraning yulduz diski oldidan o‘tishi; yorug‘likning vaqtincha susayishiga olib keladi."),
 ("UTC / TT / TDB", "Mos ravishda fuqarolik, yer va barisentrik dinamik vaqt shkalalari."),
 ("Vin qonuni", "Nurlanish maksimumi to‘lqin uzunligi haroratga teskari proporsional: λ_max·T = b."),
 ("WCS", "FITS tasvirida piksel o‘rni va osmon koordinatalari orasidagi bog‘lanish."),
]
