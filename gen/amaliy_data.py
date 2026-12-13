"""A1–A15 amaliy mashg'ulotlar mazmuni.
Har bir mashg'ulot: maqsad, qisqa nazariya, ishlangan masalalar, mustaqil masalalar (javoblari bilan),
Jupyter bosqichlari (kod — Colab daftari ham shulardan yaratiladi), nazorat savollari va hisobot talablari."""

D = "https://raw.githubusercontent.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/main/data/"

A1 = dict(
    n=1, tn=['TN2', 'TN7'], tools="Google Colab yoki Anaconda (JupyterLab); NumPy, Matplotlib, Astropy",
    goal="Jupyter/Colab muhitida ishlashni o'zlashtirish, NumPy massivlari va Matplotlib grafiklari yordamida birinchi astronomik hisoblarni (Kepler 3-qonuni, orbital va qochish tezliklari, yorug'lik vaqti) bajarish hamda astropy.units bilan birliklarni nazorat qilish.",
    theory=r"""<p>Jupyter daftari <b>Markdown</b> (izoh, formula) va <b>Code</b> (Python) kataklaridan iborat; katak <code>Shift+Enter</code> bilan bajariladi. Colab'da qo'shimcha paket <code>!pip install astroquery</code> bilan o'rnatiladi, <code>%timeit</code> sehrli buyrug'i esa kod tezligini o'lchaydi. Daftar topshirilishidan oldin «Restart &amp; Run All» bilan to'liq qayta bajariladi.</p>
<p>Bugungi hisoblar uchun asosiy formulalar: Keplerning 3-qonuni (Quyosh atrofidagi sayyoralar uchun) \(T[\text{yil}]=a[\text{a.b.}]^{3/2}\); aylana orbitadagi o'rtacha tezlik \(v=2\pi a/T\); qochish (ikkinchi kosmik) tezligi \(v_q=\sqrt{2GM/R}\); yorug'lik vaqti \(t=d/c\). Logarifmik koordinatalarda \(\lg T=1{,}5\lg a\) — to'g'ri chiziq, uning qiyaligi 1,5.</p>""",
    worked=[(r"Sayyoralarning katta yarim o'qlari (a.b.): Merkuriy 0,387; Venera 0,723; Yer 1; Mars 1,524; Yupiter 5,203; Saturn 9,537. Ularning orbital davrlarini toping.",
             r"\(T=a^{3/2}\): 0,241; 0,615; 1,000; 1,881; 11,87; 29,45 yil. NumPy'da bitta ifoda: <code>T = a**1.5</code>."),
            (r"Yerning orbital tezligini km/s da toping (\(a=1{,}496\cdot10^{8}\) km, \(T=365{,}25\) sutka).",
             r"\(v=2\pi a/T=2\pi\cdot1{,}496\cdot10^{8}/(365{,}25\cdot86\,400)\approx29{,}79\) km/s."),
            (r"Quyosh sirtidan qochish tezligini toping (\(GM_\odot=1{,}3271\cdot10^{11}\) km³/s², \(R_\odot=695\,700\) km — IAU nominal qiymati, Astropy ham shuni ishlatadi).",
             r"\(v_q=\sqrt{2\cdot1{,}3271\cdot10^{11}/695\,700}\approx617{,}7\) km/s — 2-qadamdagi kod natijasi bilan bir xil.")],
    tasks=[("Mars qarama-qarshi turishda Yerdan 0,52 a.b. uzoqlikda. Radio signal Marsga qancha vaqtda yetib boradi?", "≈ 259 s ≈ 4,3 daqiqa."),
           ("Yupiterning o'rtacha orbital tezligini toping (a = 5,203 a.b., T = 11,86 yil).", "≈ 13,1 km/s."),
           (r"Yer sirtidan qochish tezligini hisoblang (\(GM_\oplus=3{,}986\cdot10^{5}\) km³/s², R = 6371 km).", "≈ 11,19 km/s."),
           ("Neptunning orbital davrini toping (a = 30,07 a.b.).", "≈ 164,9 yil."),
           ("Python tsikli va NumPy vektorlashtirishi bilan 10⁶ ta yulduz uchun 10^(−0,4m) ni hisoblash vaqtini solishtiring.", "NumPy odatda 20–100 marta tezroq (kompyuterga bog'liq).")],
    steps=[dict(title="Muhitni tekshirish", text="Versiyalarni yozib qo'ying — bu takrorlanuvchanlikning birinchi sharti.", code=r'''
import sys, numpy as np, matplotlib, astropy
print("Python", sys.version.split()[0], "| NumPy", np.__version__, "| Matplotlib", matplotlib.__version__, "| Astropy", astropy.__version__)
'''),
           dict(title="Kepler 3-qonuni: massivlar va log–log grafik", text="Sayyoralar ma'lumotini massivga yozamiz, davrni hisoblaymiz va qiyalikni chiziqli regressiya bilan tekshiramiz.", code=r'''
import numpy as np
import matplotlib.pyplot as plt

nom = ["Merkuriy", "Venera", "Yer", "Mars", "Yupiter", "Saturn", "Uran", "Neptun"]
a = np.array([0.387, 0.723, 1.0, 1.524, 5.203, 9.537, 19.19, 30.07])     # a.b.
T = a ** 1.5                                                              # yil
k, b = np.polyfit(np.log10(a), np.log10(T), 1)
print("davrlar (yil):", np.round(T, 3))
print(f"log-log qiyalik = {k:.4f} (nazariya: 1,5)")

fig, ax = plt.subplots(figsize=(6, 4))
ax.loglog(a, T, "o")
for x, y, s in zip(a, T, nom):
    ax.annotate(s, (x, y), textcoords="offset points", xytext=(5, -10), fontsize=8)
ax.set(xlabel="a (a.b.)", ylabel="T (yil)", title="Keplerning 3-qonuni")
fig.savefig("kepler3.png", dpi=200, bbox_inches="tight")
''', out='''davrlar (yil): [  0.241   0.615   1.      1.881  11.868  29.452  84.064 164.892]
log-log qiyalik = 1.5000 (nazariya: 1,5)'''),
           dict(title="astropy.units bilan tezliklar", text="Birliklar avtomatik tekshiriladi va o'tkaziladi.", code=r'''
import numpy as np
import astropy.units as u
from astropy.constants import G, M_sun, R_sun, M_earth, R_earth, c

v_orb = (2 * np.pi * 1 * u.au / (1 * u.yr)).to(u.km / u.s)
v_q_sun = np.sqrt(2 * G * M_sun / R_sun).to(u.km / u.s)
v_q_earth = np.sqrt(2 * G * M_earth / R_earth).to(u.km / u.s)
t_mars = (0.52 * u.au / c).to(u.min)
print(f"Yer orbital tezligi: {v_orb:.2f}")
print(f"Qochish tezligi: Quyosh {v_q_sun:.1f}, Yer {v_q_earth:.2f}")
print(f"Marsgacha signal: {t_mars:.2f}")
''', out='''Yer orbital tezligi: 29.79 km / s
Qochish tezligi: Quyosh 617.7 km / s, Yer 11.18 km / s
Marsgacha signal: 4.32 min'''),
           dict(title="Vektorlashtirish tezligi", text="Bir xil hisobni Python tsikli va NumPy bilan bajaramiz.", code=r'''
import time
import numpy as np

m = np.random.default_rng(0).uniform(0, 20, 1_000_000)         # yulduz kattaliklari
t = time.perf_counter(); f1 = [10 ** (-0.4 * x) for x in m]; t1 = time.perf_counter() - t
t = time.perf_counter(); f2 = 10 ** (-0.4 * m); t2 = time.perf_counter() - t
print(f"tsikl: {t1:.3f} s, NumPy: {t2:.4f} s, tezlanish ≈ {t1 / t2:.0f} marta; natijalar mos: {np.allclose(f1, f2)}")
''')],
    questions=["Jupyter'da Markdown va Code kataklari qanday farqlanadi?", "Colab'da yangi paket qanday o'rnatiladi?",
               "Nima uchun Kepler 3-qonuni log–log grafikda to'g'ri chiziq beradi va uning qiyaligi nimaga teng?", "astropy.units qanday xatolardan himoya qiladi?",
               "Vektorlashtirish nima uchun tezroq?", "Topshirishdan oldin «Restart & Run All» nima uchun bajariladi?"],
)

A2 = dict(
    n=2, tn=['TN2', 'TN3', 'TN7'], tools="Pandas, NumPy, Matplotlib; Gaia DR3 namunalari (data/ papkasida)",
    goal="Gaia DR3 katalogidan olingan haqiqiy ma'lumotlarni Pandas bilan o'qish, sifat bo'yicha filtrlash, Pleyadalar to'dasi a'zolarini xususiy harakat va parallaks bo'yicha ajratish hamda to'da masofasini statistik baholash.",
    theory=r"""<p>Gaia DR3 jadvalida har bir qator — bitta manba. Biz ikkita namuna bilan ishlaymiz: <code>gaia_dr3_pleiades_maydoni.csv</code> (Pleyadalar markazidan 1,5° radiusdagi G &lt; 15 bo'lgan 3497 yulduz) va <code>gaia_dr3_100pc_namuna.csv</code> (Quyoshdan 100 pk ichidagi 3354 yulduz, GCNS katalogidan tasodifiy tanlanma). To'da yulduzlari fazoda birga harakatlanadi, shuning uchun ular xususiy harakat tekisligida zich guruh hosil qiladi va parallakslari bir xil.</p>
<p>Asosiy formulalar: \(d=1000/\varpi\), tortilgan o'rtacha \(\bar\varpi=\sum w_i\varpi_i/\sum w_i\) (\(w_i=1/\sigma_i^2\)), tangensial tezlik \(v_t=4{,}74\,\mu\,d\) (μ — ″/yil, d — pk). Gaia parallakslarida ≈ 0,01–0,02 mas tizimli siljish bor (Lindegren va boshq., 2021), shuning uchun minglab yulduz uchun formal xato bundan kichik bo'lsa ham, haqiqiy aniqlik tizimli xato bilan cheklanadi.</p>""",
    worked=[("Pleyadalar maydonidan |μ − (20,0; −45,5)| < 6 mas/yil, 6,4 < ϖ < 8,4 mas, RUWE < 1,4 shartlari bilan a'zolarni ajrating. O'rtacha parallaks va masofa qancha?",
             "Shartlarga 225 yulduz mos keladi; ϖ̄ = 7,358 ± 0,013 mas (σ/√N), d = 1000/7,358 ≈ 135,9 pk, masofa moduli μ ≈ 5,67."),
            ("Xuddi shu a'zolar uchun tortilgan o'rtacha parallaksni toping. Formal xato nimani anglatadi?",
             "ϖ̄_w = 7,370 ± 0,001 mas → d ≈ 135,7 pk. Formal xato juda kichik, lekin Gaia'ning tizimli xatosi (≈0,01–0,02 mas) masofa aniqligini ≈ ±0,3 pk bilan cheklaydi."),
            ("Pleyadalarning tangensial tezligini toping (μα* = 20,0; μδ = −45,5 mas/yil, d = 135,9 pk).",
             r"\(\mu=\sqrt{20^2+45{,}5^2}\approx49{,}7\) mas/yil; \(v_t=4{,}74\cdot0{,}0497\cdot135{,}9\approx32{,}0\) km/s.")],
    tasks=[("RUWE shartini olib tashlasangiz, a'zolar soni qancha bo'ladi?", "305 ta (sifat sharti bilan 225 ta)."),
           ("A'zolar orasida G < 12 bo'lgan yorqin yulduzlar soni nechta?", "113 ta."),
           ("100 pk namunasidagi eng yaqin uchta yulduzning masofasini toping.", "≈ 8,08; 8,12; 8,34 pk (parallaks 123,8; 123,2; 119,9 mas)."),
           ("100 pk namunasida oq mittilar (wd_prob > 0,5) ulushi qancha?", "235 / 3354 ≈ 7,0 %."),
           ("A'zolarni G bo'yicha 4 guruhga bo'lib (pd.cut), har birida o'rtacha parallaks xatosini hisoblang. Qanday qonuniyat bor?", "Xira yulduzlarda parallaks xatosi ortadi (fotonlar kam).")],
    steps=[dict(title="Ma'lumotlarni o'qish va ko'zdan kechirish", text="Fayllar GitHub'dan to'g'ridan-to'g'ri o'qiladi.", code=rf'''
import pandas as pd
D = "{D}"
pl = pd.read_csv(D + "gaia_dr3_pleiades_maydoni.csv")
near = pd.read_csv(D + "gaia_dr3_100pc_namuna.csv")
print(pl.shape, near.shape)
print(pl.isna().sum()[["parallax", "phot_bp_mean_mag", "phot_rp_mean_mag"]])
print(pl[["parallax", "pmra", "pmdec", "ruwe"]].describe().loc[["mean", "50%", "std"]].round(3))
'''),
           dict(title="Maska bilan a'zolarni ajratish va masofa", text="Har bir filtrdan keyingi qatorlar sonini yozib boramiz.", code=rf'''
import numpy as np, pandas as pd
pl = pd.read_csv("{D}gaia_dr3_pleiades_maydoni.csv").dropna(subset=["parallax"])
m_pm = np.hypot(pl.pmra - 20.0, pl.pmdec + 45.5) < 6
m_plx = pl.parallax.between(6.4, 8.4)
m_q = pl.ruwe < 1.4
for nom, m in [("xususiy harakat", m_pm), ("+ parallaks", m_pm & m_plx), ("+ RUWE", m_pm & m_plx & m_q)]:
    print(f"{{nom:16s}}: {{m.sum()}}")
toda = pl[m_pm & m_plx & m_q].copy()
w = 1 / toda.parallax_error ** 2
p_w = (w * toda.parallax).sum() / w.sum()
print(f"oddiy o'rtacha: {{toda.parallax.mean():.3f}} mas, tortilgan: {{p_w:.3f}} ± {{w.sum() ** -0.5:.4f}} mas")
print(f"masofa: {{1000 / p_w:.1f}} pk; v_t = {{4.74047 * np.hypot(20, 45.5) / 1000 * 1000 / p_w:.1f}} km/s")
''', out='''xususiy harakat : 314
+ parallaks     : 305
+ RUWE          : 225
oddiy o'rtacha: 7.358 mas, tortilgan: 7.370 ± 0.0013 mas
masofa: 135.7 pk; v_t = 32.0 km/s'''),
           dict(title="Grafiklar: harakat tekisligi va rang–kattalik diagrammasi", text="Ajratilgan a'zolar bosh ketma-ketlikni hosil qilishini tekshiring.", code=rf'''
import numpy as np, pandas as pd, matplotlib.pyplot as plt
pl = pd.read_csv("{D}gaia_dr3_pleiades_maydoni.csv")
pl["bp_rp"] = pl.phot_bp_mean_mag - pl.phot_rp_mean_mag
m = (np.hypot(pl.pmra - 20, pl.pmdec + 45.5) < 6) & pl.parallax.between(6.4, 8.4) & (pl.ruwe < 1.4)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4.5))
a1.scatter(pl.pmra, pl.pmdec, s=2, c="0.7"); a1.scatter(pl.pmra[m], pl.pmdec[m], s=6, c="tab:blue")
a1.set(xlim=(-15, 50), ylim=(-75, 15), xlabel=r"$\mu_{{\alpha*}}$ (mas/yil)", ylabel=r"$\mu_\delta$ (mas/yil)")
a2.scatter(pl.bp_rp, pl.phot_g_mean_mag, s=2, c="0.7"); a2.scatter(pl.bp_rp[m], pl.phot_g_mean_mag[m], s=6, c="tab:blue")
a2.invert_yaxis(); a2.set(xlabel="BP − RP (mag)", ylabel="G (mag)", title="Pleyadalar a'zolari")
fig.tight_layout(); fig.savefig("pleyadalar.png", dpi=200)
print("Rasm saqlandi: pleyadalar.png")
'''),
           dict(title="Guruhlash: kattalik bo'yicha parallaks xatosi", text="pd.cut va groupby bilan statistik jadval tuzamiz.", code=rf'''
import numpy as np, pandas as pd
pl = pd.read_csv("{D}gaia_dr3_pleiades_maydoni.csv")
m = (np.hypot(pl.pmra - 20, pl.pmdec + 45.5) < 6) & pl.parallax.between(6.4, 8.4) & (pl.ruwe < 1.4)
t = pl[m].copy()
t["G_oraliq"] = pd.cut(t.phot_g_mean_mag, [0, 9, 11, 13, 15])
print(t.groupby("G_oraliq", observed=True).agg(soni=("parallax", "size"), plx=("parallax", "mean"), plx_xato=("parallax_error", "median")).round(4))
''')],
    questions=["Nima uchun to'da a'zolari xususiy harakat tekisligida zich guruh hosil qiladi?", "RUWE qanday holatlarda katta bo'ladi?",
               "Oddiy va tortilgan o'rtacha qachon farq qiladi?", "Formal statistik xato va tizimli xato farqi nimada?",
               "Ajratilgan namunaning «ifloslanishi»ni qanday baholash mumkin?", "Natijani takrorlanuvchan qilish uchun hisobotda nimalarni yozasiz?"],
)

A3 = dict(
    n=3, tn=['TN2', 'TN7'], tools="Matplotlib, Seaborn, Pandas; Gaia DR3 namunalari",
    goal="Gaia DR3 ma'lumotlari asosida nashrga tayyor Gersshprung–Rassel (rang–kattalik) diagrammasini qurish, Seaborn yordamida zichlik grafiklarini yaratish va bosh ketma-ketlikni moslash orqali Pleyadalar masofasini mustaqil baholash.",
    theory=r"""<p>Rang–kattalik diagrammasida (CMD) gorizontal o'q — \(G_{BP}-G_{RP}\) rang, vertikal o'q — mutlaq kattalik \(M_G=G+5\lg\varpi[\text{mas}]-10\). Quyosh Gaia CMD da taxminan \(G_{BP}-G_{RP}\approx0{,}82\), \(M_G\approx4{,}67\) nuqtada joylashadi. Zich sohalarni ko'rsatish uchun nuqtalar o'rniga <code>hexbin</code>, <code>hist2d</code> yoki Seaborn <code>kdeplot</code> ishlatiladi.</p>
<p><b>Bosh ketma-ketlikni moslash</b>: to'da yulduzlarining ko'rinma kattaligi G va yaqin yulduzlarning mutlaq kattaligi \(M_G\) bir xil rangda solishtiriladi. Farq masofa modulini beradi: \(\mu=G-M_G=5\lg d-5\). Bu Gaia'dan oldin to'dalar masofasini o'lchashning asosiy usuli bo'lgan.</p>""",
    worked=[("Yulduz uchun G = 10,5, ϖ = 25 mas. Mutlaq kattalikni toping.", r"\(M_G=10{,}5+5\lg25-10=10{,}5+6{,}99-10\approx7{,}49\) — K yoki erta M sinfli mitti."),
            ("Rang oralig'i 1,4 < BP−RP < 1,6 da Pleyadalar a'zolarining median G qiymati 12,79, 100 pk namunasidagi bosh ketma-ketlik yulduzlarining median M_G qiymati 7,12. Masofa modulini va masofani toping.",
             r"\(\mu=12{,}79-7{,}12=5{,}66\Rightarrow d=10^{(\mu+5)/5}\approx136\) pk — parallaksdan topilgan qiymat bilan mos."),
            ("Nima uchun moslash uchun bir nechta rang oralig'i ishlatiladi?", "Har bir oraliq (0,6–0,8; 0,9–1,1; 1,4–1,6) μ ≈ 5,73; 5,74; 5,66 beradi; o'rtacha va tarqoqlik baho xatosini ko'rsatadi. Farq yoshdagi va metallilikdagi tafovutlarni aks ettiradi.")],
    tasks=[("100 pk namunasi uchun CMD ni viridis rang xaritali hexbin bilan chizing va PDF formatda saqlang.", "Kod 3-bosqichda; o'qlar va birliklar yozilganini tekshiring."),
           ("Oq mittilar ketma-ketligi bosh ketma-ketlikdan qancha past joylashgan (BP−RP ≈ 0,5 da)?", "≈ 7–8 kattalik."),
           ("Quyoshni (0,82; 4,67) diagrammaga yulduzcha bilan qo'shing.", "ax.plot(0.82, 4.67, '*', ms=14)."),
           ("Seaborn jointplot bilan BP−RP va M_G ning birgalikdagi taqsimotini quring.", "sns.jointplot(data=df, x='bp_rp', y='M_G', kind='hex')."),
           ("Uchta rang oralig'i bo'yicha Pleyadalar masofa modulini toping va o'rtachasini parallaks bahosi bilan solishtiring.", "μ ≈ 5,71 ± 0,02 → d ≈ 139 ± 1 pk (statistik); parallaksdan 135,9 pk — farq yosh va metallilik tafovutlarini aks ettiradi.")],
    steps=[dict(title="100 pk namunasi: CMD va hexbin", text="Zichlikni ko'rsatish uchun hexbin va logarifmik rang shkalasi.", code=rf'''
import numpy as np, pandas as pd, matplotlib.pyplot as plt
df = pd.read_csv("{D}gaia_dr3_100pc_namuna.csv")
df["bp_rp"] = df.phot_bp_mean_mag - df.phot_rp_mean_mag
df["M_G"] = df.phot_g_mean_mag + 5 * np.log10(df.parallax) - 10
fig, ax = plt.subplots(figsize=(6, 7))
hb = ax.hexbin(df.bp_rp, df.M_G, gridsize=70, bins="log", cmap="viridis", mincnt=1)
ax.plot(0.82, 4.67, "*", ms=14, mec="k", mfc="gold", label="Quyosh")
ax.invert_yaxis(); ax.legend()
ax.set(xlabel=r"$G_{{BP}}-G_{{RP}}$ (mag)", ylabel=r"$M_G$ (mag)", title="Gaia DR3: d < 100 pk")
fig.colorbar(hb, label="yulduzlar soni (log)")
fig.savefig("cmd_100pc.pdf", bbox_inches="tight")
print(len(df), "yulduz; M_G oralig'i:", round(df.M_G.min(), 2), "...", round(df.M_G.max(), 2))
'''),
           dict(title="Seaborn: zichlik va taqsimotlar", text="Oq mittilar va bosh ketma-ketlikni ranglar bilan ajratamiz.", code=rf'''
import numpy as np, pandas as pd, seaborn as sns, matplotlib.pyplot as plt
df = pd.read_csv("{D}gaia_dr3_100pc_namuna.csv")
df["bp_rp"] = df.phot_bp_mean_mag - df.phot_rp_mean_mag
df["M_G"] = df.phot_g_mean_mag + 5 * np.log10(df.parallax) - 10
df["tur"] = np.where(df.wd_prob > 0.5, "oq mitti", "boshqa")
g = sns.jointplot(data=df, x="bp_rp", y="M_G", hue="tur", s=6, height=6)
g.ax_joint.invert_yaxis(); g.savefig("joint.png", dpi=150)
print(df.tur.value_counts())
'''),
           dict(title="Bosh ketma-ketlikni moslash: Pleyadalar masofasi", text="Uchta rang oralig'ida μ = G − M_G ni hisoblaymiz.", code=rf'''
import numpy as np, pandas as pd
pl = pd.read_csv("{D}gaia_dr3_pleiades_maydoni.csv")
f = pd.read_csv("{D}gaia_dr3_100pc_namuna.csv")
for t in (pl, f):
    t["bp_rp"] = t.phot_bp_mean_mag - t.phot_rp_mean_mag
f["M_G"] = f.phot_g_mean_mag + 5 * np.log10(f.parallax) - 10
mem = pl[(np.hypot(pl.pmra - 20, pl.pmdec + 45.5) < 6) & pl.parallax.between(6.4, 8.4) & (pl.ruwe < 1.4)]
mus = []
for lo, hi in [(0.6, 0.8), (0.9, 1.1), (1.4, 1.6)]:
    G = mem[mem.bp_rp.between(lo, hi)].phot_g_mean_mag.median()
    M = f[f.bp_rp.between(lo, hi) & (f.wd_prob < 0.5) & (f.M_G > 2)].M_G.median()
    mus.append(G - M); print(f"{{lo}}–{{hi}}: G = {{G:.2f}}, M_G = {{M:.2f}}, μ = {{G - M:.2f}}")
mu, s = np.mean(mus), np.std(mus, ddof=1) / np.sqrt(len(mus))
print(f"μ = {{mu:.2f}} ± {{s:.2f}} → d = {{10 ** ((mu + 5) / 5):.0f}} pk (parallaksdan: 135,9 pk)")
''', out='''0.6–0.8: G = 9.72, M_G = 3.99, μ = 5.73
0.9–1.1: G = 11.18, M_G = 5.44, μ = 5.74
1.4–1.6: G = 12.79, M_G = 7.12, μ = 5.66
μ = 5.71 ± 0.02 → d = 139 pk (parallaksdan: 135,9 pk)''')],
    questions=["CMD va nazariy HR diagramma qanday farqlanadi?", "Nima uchun zich ma'lumotda hexbin oddiy scatter'dan yaxshiroq?",
               "Bosh ketma-ketlikni moslash usulining tamoyilini tushuntiring.", "Masofa moduli bahosiga yutilish qanday ta'sir qiladi?",
               "Oq mittilar nima uchun bosh ketma-ketlikdan pastda?", "Nashrga tayyor grafikning qaysi elementlari majburiy?"],
)

A4 = dict(
    n=4, tn=['TN1', 'TN2', 'TN7'], tools="Astropy (coordinates, time), NumPy, Matplotlib",
    goal="Ekvatorial, ekliptik va galaktik koordinatalar orasida o'tkazish dasturini burish matritsalari asosida mustaqil yozish, uni Astropy natijalari bilan tekshirish hamda Qo'qon uchun yulduzlarning balandlik grafiklarini qurish.",
    theory=r"""<p>Burchakli koordinatalar birlik vektorga aylantiriladi: \(\mathbf r=(\cos\delta\cos\alpha,\ \cos\delta\sin\alpha,\ \sin\delta)\). Galaktik tizimga o'tish matritsasi (ICRS → Galactic) Astropy'dagi kabi olinadi, ekliptik tizimga o'tish esa \(x\) o'qi atrofida \(\varepsilon=23{,}4392911^\circ\) ga burishdir. Teskari o'tish uchun transponirlangan matritsa ishlatiladi (ortogonal matritsa). Natijani tekshirishda burchak farqi <code>SkyCoord.separation()</code> bilan o'lchanadi.</p>
<p>Yulduzning kuzatuvchi uchun balandligi vaqt bo'yicha o'zgaradi; uning eng katta qiymati (yuqori kulminatsiya) \(h_{\max}=90^\circ-|\varphi-\delta|\). Havo massasi taxminan \(X\approx\sec z=1/\sin h\) — past balandlikda atmosfera yutilishi kuchli.</p>""",
    worked=[("Sirius (α = 101,2872°, δ = −16,7161°) ning galaktik koordinatalarini toping.", "Astropy: l = 227,230°, b = −8,890° — Somon yo'li tekisligi yaqinida, Galaktika antimarkazi tomonida."),
            ("Galaktika markazi (l = 0, b = 0) qaysi ekvatorial koordinatalarga mos?", "α = 266,405°, δ = −28,936° (Qavs yulduz turkumi)."),
            ("Siriusning Qo'qondagi (φ = 40,53°) eng katta balandligi qancha?", r"\(h_{\max}=90^\circ-40{,}53^\circ-16{,}72^\circ\approx32{,}75^\circ\).")],
    tasks=[("Orion tumanligi (05h35m17,3s, −05°23′28″) ning galaktik koordinatalarini toping.", "l ≈ 209,01°, b ≈ −19,38°."),
           ("Regul (α = 152,093°, δ = 11,967°) ning ekliptik kengligini toping. Nima uchun u kichik?", "β ≈ 0,46°: Regul ekliptika yaqinida, Oy uni tez-tez to'sadi."),
           ("O'zingiz yozgan eq2gal funksiyasi va Astropy natijalari 1000 ta tasodifiy nuqtada qancha farq qiladi?", "≈ 0,02″: FK5 (J2000) asosidagi matritsa va Astropy'ning ICRS tizimi orasidagi kichik burilish (frame bias) tufayli — amaliy masalalar uchun ahamiyatsiz."),
           ("Vega va Siriusning 2026-yil 15-dekabr kechasi Qo'qondagi balandlik grafigini chizing.", "Kod 3-bosqichda; Sirius yarim tundan keyin janubda ≈ 33° ga ko'tariladi."),
           ("Shimoliy galaktik qutbning ekvatorial koordinatalarini toping.", "α ≈ 192,86°, δ ≈ +27,13°.")],
    steps=[dict(title="SkyCoord bilan o'tkazishlar", text="Satrdagi soat–gradus yozuvini o'qish va tizimlarga o'tkazish.", code=r'''
import astropy.units as u
from astropy.coordinates import SkyCoord, BarycentricMeanEcliptic

for nom, s in [("Sirius", "06h45m08.92s -16d42m58.0s"), ("M42", "05h35m17.3s -05d23m28s"), ("Vega", "18h36m56.34s +38d47m01.3s")]:
    c = SkyCoord(s, frame="icrs")
    g, e = c.galactic, c.transform_to(BarycentricMeanEcliptic())
    print(f"{nom:7s} α = {c.ra.deg:8.3f}°, δ = {c.dec.deg:7.3f}° | l = {g.l.deg:7.3f}°, b = {g.b.deg:7.3f}° | λ = {e.lon.deg:7.3f}°, β = {e.lat.deg:7.3f}°")
'''),
           dict(title="O'z funksiyamiz: burish matritsasi", text="Natijani Astropy bilan solishtiramiz.", code=r'''
import numpy as np
import astropy.units as u
from astropy.coordinates import SkyCoord

R_GAL = np.array([[-0.0548755604162154, -0.8734370902348850, -0.4838350155487132],
                  [ 0.4941094278755837, -0.4448296299600112,  0.7469822444972189],
                  [-0.8676661490190047, -0.1980763734312015,  0.4559837761750669]])

def eq2gal(ra, dec):                                 # gradusda, massivlar ham bo'lishi mumkin
    a, d = np.radians(ra), np.radians(dec)
    v = np.array([np.cos(d) * np.cos(a), np.cos(d) * np.sin(a), np.sin(d)])
    x, y, z = R_GAL @ v
    return np.degrees(np.arctan2(y, x)) % 360, np.degrees(np.arcsin(z))

rng = np.random.default_rng(1)
ra, dec = rng.uniform(0, 360, 1000), np.degrees(np.arcsin(rng.uniform(-1, 1, 1000)))
l, b = eq2gal(ra, dec)
ref = SkyCoord(ra=ra * u.deg, dec=dec * u.deg).galactic
sep = SkyCoord(l=l * u.deg, b=b * u.deg, frame="galactic").separation(ref).arcsec
print(f"maksimal farq: {sep.max():.2e}″")
'''),
           dict(title="Qo'qon osmoni: balandlik grafigi", text="Bir kecha davomida Vega va Siriusning balandligi.", code=r'''
import numpy as np, matplotlib.pyplot as plt
import astropy.units as u
from astropy.coordinates import SkyCoord, EarthLocation, AltAz
from astropy.time import Time

qoqon = EarthLocation(lat=40.53 * u.deg, lon=70.94 * u.deg, height=410 * u.m)
t = Time("2026-12-15 12:00:00") + np.linspace(0, 14, 200) * u.hour     # 17:00 dan 07:00 gacha (UTC+5)
frame = AltAz(obstime=t, location=qoqon)
fig, ax = plt.subplots(figsize=(7, 4))
for nom, c in [("Vega", SkyCoord(279.2347, 38.7837, unit="deg")), ("Sirius", SkyCoord(101.2872, -16.7161, unit="deg"))]:
    alt = c.transform_to(frame).alt.deg
    ax.plot((t.datetime64 - np.datetime64("2026-12-15T19:00")) / np.timedelta64(1, "h"), alt, label=nom)
    print(f"{nom}: maksimal balandlik {alt.max():.1f}°")
ax.axhline(0, c="k", lw=0.8); ax.set(xlabel="soat (mahalliy, 00 = yarim tun)", ylabel="balandlik (°)", ylim=(-30, 90)); ax.legend()
fig.savefig("balandlik.png", dpi=150)
''')],
    questions=["Koordinata tizimlari orasida o'tkazish nima uchun burish matritsasi bilan bajariladi?", "Ortogonal matritsaning teskarisi nimaga teng?",
               "Kulminatsiya balandligi formulasini keltirib chiqaring.", "Havo massasi nima va u kuzatuvga qanday ta'sir qiladi?",
               "Astropy natijasi bilan o'z funksiyangiz natijasi nega juda kichik farq qiladi?", "Ekliptik koordinatalar qaysi masalalarda qulay?"],
)

A5 = dict(
    n=5, tn=['TN2', 'TN3', 'TN7'], tools="astropy.io.fits, astropy.visualization, NumPy, SciPy (ndimage)",
    goal="FITS fayllarni o'qish va yozish, bias, dark va flat kadrlardan master kadrlar tuzish, ilmiy kadrni kalibrlash, shovqinni filtrlash va tasvirni to'g'ri kontrast bilan ko'rsatish.",
    theory=r"""<p>Kalibrlash zanjiri: (1) bir nechta bias kadrning medianasi — master-bias; (2) dark kadrlardan bias ayirilib, ekspozitsiyaga normallangan master-dark (e⁻/s); (3) flat kadrlardan bias va dark ayirilib, medianasi o'z o'rtachasiga bo'lingan master-flat; (4) ilmiy kadr: \(S=(S_{\text{xom}}-B-D\,t)/F\). Mediana kosmik nurlarni yo'qotadi, ko'p kadrlarni birlashtirish esa tasodifiy shovqinni taxminan \(\sqrt N\) marta kamaytiradi.</p>
<p>Natija sarlavhasiga bajarilgan amallar <code>HISTORY</code> kartalari bilan yoziladi. Ko'rsatish uchun <code>ImageNormalize(interval=ZScaleInterval(), stretch=AsinhStretch())</code> qulay; o'lchashlar esa kalibrlangan chiziqli ma'lumotda bajariladi.</p>""",
    worked=[("BITPIX = 16, BZERO = 32768, BSCALE = 1. Saqlangan qiymat −32768 bo'lsa fizik qiymat qancha? Saqlangan 1000, BSCALE = 2, BZERO = 100 bo'lsa-chi?", "0 va 2100. Fizik = BZERO + BSCALE × saqlangan."),
            ("Master-dark 120 s da pikselga 6 e⁻ beradi. 60 s ekspozitsiyali kadr uchun qancha dark ayiriladi?", "Dark vaqtga proporsional: 6 · 60/120 = 3 e⁻."),
            (r"Yulduz signali \(N_*=2500\) e⁻, \(n_{\text{piks}}=30\), \(N_S=50\), \(N_D=2\), \(N_R=8\) e⁻. S/N ni toping.", r"\(2500/\sqrt{2500+30\,(52+64)}=2500/\sqrt{5980}\approx32{,}3\).")],
    tasks=[("5 ta sintetik bias kadrning o'rtachasi va medianasi standart chetlanishini solishtiring.", "Ikkalasi ham ≈ σ/√5 atrofida; mediana ≈ 1,25 marta kattaroq tarqoqlik beradi, lekin kosmik nurlarga chidamli."),
           ("Kalibrlangan kadrni FITS ga yozib, sarlavhasiga OBSERVER, FILTER va HISTORY qo'shing.", "hdr['FILTER'] = 'V'; hdr.add_history('...')."),
           ("Master-flatni normallashtirmasdan bo'lsangiz natija qanday o'zgaradi?", "Butun tasvir doimiy ko'paytuvchiga o'zgaradi — fotometrik nol nuqta buziladi."),
           ("HorseHead.fits faylini (internet orqali) ochib, NAXIS1, NAXIS2 va WCS markazini toping.", "astropy.wcs.WCS(hdr).pixel_to_world(nx/2, ny/2)."),
           ("Gauss filtri (σ = 1,5 piks) yulduz FWHM ini qancha kattalashtiradi?", r"FWHM'lar kvadratik qo'shiladi: \(\sqrt{\text{FWHM}_0^2+(2{,}355\cdot1{,}5)^2}\).")],
    steps=[dict(title="Sintetik bias, dark va flat kadrlar", text="Real kuzatuvda bu kadrlar teleskopda olinadi; biz ularni modellashtiramiz.", code=r'''
import numpy as np
rng = np.random.default_rng(2)
ny, nx = 100, 160
y, x = np.mgrid[:ny, :nx]
bias_true = 400 + 6 * np.sin(0.9 * x)
dark_rate = 0.04 + 2.0 * (rng.random((ny, nx)) < 0.01)            # e-/s
flat_true = 1 - 0.32 * (((x - nx/2) / (nx/2))**2 + ((y - ny/2) / (ny/2))**2)
RN = 8.0
biases = [bias_true + rng.normal(0, RN, (ny, nx)) for _ in range(9)]
darks = [bias_true + dark_rate * 120 + rng.normal(0, RN, (ny, nx)) for _ in range(5)]        # 120 s
flats = [bias_true + flat_true * 20000 + rng.normal(0, 150, (ny, nx)) for _ in range(5)]
mbias = np.median(biases, axis=0)
mdark = np.median([d - mbias for d in darks], axis=0) / 120                                  # e-/s
mflat = np.median([f - mbias for f in flats], axis=0); mflat /= mflat.mean()
print(f"bias shovqini: 1 kadr {np.std(biases[0] - bias_true):.2f}, master {np.std(mbias - bias_true):.2f}")
print(f"master-dark o'rtachasi {mdark.mean():.3f} e-/s; flat oralig'i {mflat.min():.2f}–{mflat.max():.2f}")
np.savez("master.npz", bias=mbias, dark=mdark, flat=mflat)
'''),
           dict(title="Ilmiy kadrni kalibrlash va FITS ga yozish", text="Kalibrlash formulasini qo'llaymiz va sarlavhaga tarixni yozamiz.", code=r'''
import numpy as np
from astropy.io import fits
from scipy.ndimage import median_filter

rng = np.random.default_rng(3)
ny, nx, t = 100, 160, 60.0
y, x = np.mgrid[:ny, :nx]
bias = 400 + 6 * np.sin(0.9 * x); dark = 0.04 * np.ones((ny, nx))
flat = 1 - 0.32 * (((x - nx/2) / (nx/2))**2 + ((y - ny/2) / (ny/2))**2)
star = 2600 * t * np.exp(-((x - 96)**2 + (y - 44)**2) / (2 * 1.3**2)) / (2 * np.pi * 1.3**2)
sig = flat * (6 * t + star) + dark * t
raw = bias + sig + rng.normal(0, np.sqrt(sig + 64))
cal = median_filter((raw - bias - dark * t) / flat, size=3)

hdr = fits.Header(); hdr["OBJECT"] = "SINTETIK"; hdr["EXPTIME"] = (t, "s"); hdr["FILTER"] = "V"
hdr.add_history("bias, dark, flat tuzatildi; median 3x3")
fits.HDUList([fits.PrimaryHDU(cal.astype("float32"), header=hdr)]).writeto("ilmiy_kal.fits", overwrite=True)
with fits.open("ilmiy_kal.fits") as h:
    h.info(); print(repr(h[0].header)[-240:])
'''),
           dict(title="Ko'rsatish: ZScale va asinh", text="Bir xil ma'lumotni turli kontrastlarda solishtiring.", code=r'''
import numpy as np, matplotlib.pyplot as plt
from astropy.io import fits
from astropy.visualization import ImageNormalize, ZScaleInterval, AsinhStretch, LinearStretch, PercentileInterval

rng = np.random.default_rng(4)
img = rng.normal(100, 5, (100, 160))
yy, xx = np.mgrid[:100, :160]
for x0, y0, f in [(96, 44, 30000), (40, 70, 3000), (120, 20, 800)]:
    img += f * np.exp(-((xx - x0)**2 + (yy - y0)**2) / (2 * 1.4**2))
fig, axs = plt.subplots(1, 2, figsize=(10, 3.5))
for ax, (nom, nrm) in zip(axs, [("chiziqli, 99,5 %", ImageNormalize(img, interval=PercentileInterval(99.5), stretch=LinearStretch())),
                               ("ZScale + asinh", ImageNormalize(img, interval=ZScaleInterval(), stretch=AsinhStretch()))]):
    ax.imshow(img, origin="lower", cmap="gray", norm=nrm); ax.set_title(nom)
fig.savefig("kontrast.png", dpi=150); print("saqlandi: kontrast.png")
'''),
           dict(title="Haqiqiy FITS: Ot boshi tumanligi (internet kerak)", text="Astropy ma'lumotlar serveridagi namunaviy tasvir.", net=True, code=r'''
from astropy.io import fits
from astropy.utils.data import download_file
from astropy.wcs import WCS
fn = download_file("https://data.astropy.org/tutorials/FITS-images/HorseHead.fits", cache=True)
with fits.open(fn) as hdul:
    hdul.info()
    hdr = hdul[0].header
print(hdr["NAXIS1"], hdr["NAXIS2"], hdr.get("TELESCOP"))
w = WCS(hdr); print(w.pixel_to_world(hdr["NAXIS1"] / 2, hdr["NAXIS2"] / 2))
''')],
    questions=["Master-bias nima uchun o'rtacha emas, mediana bilan olinadi?", "Dark kadr nima uchun ekspozitsiya vaqtiga normallanadi?",
               "Flat-field qanday optik nuqsonlarni tuzatadi?", "HISTORY kartalari nima uchun kerak?",
               "ZScale va chiziqli kontrast farqi nimada?", "Median filtrni fotometriyadan oldin qo'llash xavfi nimada?"],
)

A6 = dict(
    n=6, tn=['TN1', 'TN8'], tools="NumPy, SciPy (integrate), Matplotlib",
    goal="Umumiy RK4 integratorini dasturlash, ikki jism masalasida orbitani sonli hisoblash, energiya va impuls momenti saqlanishini tekshirish, yaqinlashish tartibini aniqlash va cho'zilgan orbitalar uchun moslashuvchan qadamli usulni qo'llash.",
    theory=r"""<p>Holat vektori \(\mathbf y=(x,y,v_x,v_y)\), tenglama \(\dot{\mathbf y}=\mathbf f(\mathbf y)\), \(\mathbf f=(v_x,v_y,-\mu x/r^{3},-\mu y/r^{3})\). RK4 qadami 6-ma'ruzada berilgan. Tekshiruvlar: (1) \(\varepsilon=v^{2}/2-\mu/r\) va \(h=xv_y-yv_x\) saqlanishi; (2) bir davrdan keyin boshlang'ich nuqtaga qaytish; (3) qadamni ikki marta kamaytirganda o'rin xatosi ≈ 16 marta kamayishi (4-tartib).</p>
<p>Perigeliydagi tezlik \(v_p=\sqrt{\dfrac{\mu}{a}\,\dfrac{1+e}{1-e}}\), afeliydagi \(v_a=\sqrt{\dfrac{\mu}{a}\,\dfrac{1-e}{1+e}}\). Cho'zilgan orbitalarda (kometalar) doimiy qadam samarasiz — <code>solve_ivp(method="DOP853")</code> perigeliyda qadamni avtomatik kichraytiradi.</p>""",
    worked=[("Merkuriy (a = 0,387 a.b., e = 0,2056) ning perigeliydagi tezligini toping.", r"\(v_p=2\pi\sqrt{\frac{1{,}2056}{0{,}387\cdot0{,}7944}}\approx12{,}44\) a.b./yil \(\approx58{,}98\) km/s (1 a.b./yil = 4,7405 km/s)."),
            ("Galley kometasi (a = 17,83 a.b., e = 0,967): perigeliy va afeliy masofalari, davri, tezliklari.", "q = 0,588 a.b., Q = 35,07 a.b., T ≈ 75,3 yil; v_p ≈ 54,5 km/s, v_a ≈ 0,91 km/s."),
            ("6-ma'ruzadagi RK4 natijalaridan (n = 500, 1000, 2000) o'rin xatolarining nisbatini toping.", "5,52·10⁻⁸ / 3,25·10⁻⁹ ≈ 17 va 3,25·10⁻⁹ / 1,97·10⁻¹⁰ ≈ 16,5 — to'rtinchi tartib tasdiqlandi.")],
    tasks=[("RK4 bilan Yer orbitasini h = 0,01 yil qadamda 100 yil integrallang. |ΔE/E| qancha?", "≈ 10⁻⁵ tartibida (yig'ilib boradi); leapfrog'da ≈ 10⁻¹¹ tartibida tebranadi."),
           ("Galley kometasini doimiy qadamli RK4 va DOP853 bilan bir davr integrallang. Qadamlar sonini solishtiring.", "DOP853 taxminan 100 ta qadam bilan |ΔE/E| ≈ 10⁻⁹ ga erishadi; doimiy qadamli RK4 bunday aniqlik uchun o'n minglab qadam talab qiladi."),
           ("Orbitani qutb koordinatalarida r(ν) = a(1−e²)/(1+e cos ν) formulasi bilan chizib, sonli natija bilan ustma-ust qo'ying.", "Egri chiziqlar mos tushishi kerak."),
           ("Impuls momenti saqlanishi Keplerning qaysi qonuniga mos?", "2-qonun (teng yuzalar)."),
           ("Qadamni h = 0,05 yil qilsangiz Eyler usulida orbita necha aylanishdan keyin «qochib» ketadi?", "1–2 aylanishda spiral bo'lib uzoqlashadi.")],
    steps=[dict(title="Umumiy RK4 va ikki jism funksiyasi", text="Funksiyani istalgan tizim uchun qayta ishlatish mumkin.", code=r'''
import numpy as np

MU = 4 * np.pi**2
def f(t, y):
    r3 = np.hypot(y[0], y[1]) ** 3
    return np.array([y[2], y[3], -MU * y[0] / r3, -MU * y[1] / r3])

def rk4(f, y0, t0, t1, n):
    h = (t1 - t0) / n; y = np.array(y0, float); out = [y.copy()]
    for i in range(n):
        t = t0 + i * h
        k1 = f(t, y); k2 = f(t + h/2, y + h/2 * k1); k3 = f(t + h/2, y + h/2 * k2); k4 = f(t + h, y + h * k3)
        y = y + h / 6 * (k1 + 2*k2 + 2*k3 + k4); out.append(y.copy())
    return np.array(out)

a, e = 0.387, 0.2056                                   # Merkuriy
rp = a * (1 - e); vp = np.sqrt(MU / a * (1 + e) / (1 - e))
Y = rk4(f, [rp, 0, 0, vp], 0, a**1.5, 4000)
E = 0.5 * (Y[:, 2]**2 + Y[:, 3]**2) - MU / np.hypot(Y[:, 0], Y[:, 1])
L = Y[:, 0] * Y[:, 3] - Y[:, 1] * Y[:, 2]
print(f"v_p = {vp:.3f} a.b./yil = {vp * 4.7405:.2f} km/s")
print(f"|ΔE/E| maks = {np.max(np.abs(E / E[0] - 1)):.1e}, |ΔL/L| maks = {np.max(np.abs(L / L[0] - 1)):.1e}")
print(f"afeliy (sonli) = {np.hypot(Y[:, 0], Y[:, 1]).max():.5f}, nazariy = {a * (1 + e):.5f} a.b.")
'''),
           dict(title="Yaqinlashish testi (log–log grafik)", text="Bir davrdan keyingi o'rin xatosini qadamga qarab chizamiz; qiyalik 4 bo'lishi kerak.", code=r'''
import numpy as np, matplotlib.pyplot as plt
MU = 4 * np.pi**2
def f(y):
    r3 = np.hypot(y[0], y[1]) ** 3
    return np.array([y[2], y[3], -MU * y[0] / r3, -MU * y[1] / r3])
def rk4_end(y0, T, n):
    h = T / n; y = np.array(y0, float)
    for _ in range(n):
        k1 = f(y); k2 = f(y + h/2 * k1); k3 = f(y + h/2 * k2); k4 = f(y + h * k3)
        y = y + h / 6 * (k1 + 2*k2 + 2*k3 + k4)
    return y
y0 = [1.0, 0.0, 0.0, 1.15 * 2 * np.pi]; a = 1 / (2 - 1.15**2); T = a**1.5
ns = np.array([250, 500, 1000, 2000, 4000]); err = np.array([np.hypot(*(rk4_end(y0, T, n)[:2] - np.array([1, 0]))) for n in ns])
k = np.polyfit(np.log10(T / ns), np.log10(err), 1)[0]
print("xatolar:", [f"{x:.2e}" for x in err]); print(f"qiyalik ≈ {k:.2f} (RK4 uchun 4)")
plt.loglog(T / ns, err, "o-"); plt.xlabel("qadam h (yil)"); plt.ylabel("o'rin xatosi (a.b.)"); plt.savefig("yaqinlashish.png", dpi=150)
'''),
           dict(title="Galley kometasi: moslashuvchan qadam", text="DOP853 perigeliyda qadamni o'zi kichraytiradi.", code=r'''
import numpy as np
from scipy.integrate import solve_ivp
MU = 4 * np.pi**2
f = lambda t, y: [y[2], y[3], -MU * y[0] / np.hypot(y[0], y[1])**3, -MU * y[1] / np.hypot(y[0], y[1])**3]
a, e = 17.83, 0.967; T = a**1.5
y0 = [a * (1 - e), 0, 0, np.sqrt(MU / a * (1 + e) / (1 - e))]
sol = solve_ivp(f, (0, T), y0, method="DOP853", rtol=1e-10, atol=1e-12, dense_output=True)
r = np.hypot(sol.y[0], sol.y[1]); dt = np.diff(sol.t)
E = lambda y: 0.5 * (y[2]**2 + y[3]**2) - MU / np.hypot(y[0], y[1])
print(f"qadamlar: {sol.t.size - 1}, eng kichik/katta qadam: {dt.min() * 365.25:.2f} sut / {dt.max():.2f} yil")
print(f"afeliy: {r.max():.3f} a.b., |ΔE/E| = {abs(E(sol.y[:, -1]) / E(sol.y[:, 0]) - 1):.1e}")
''')],
    questions=["RK4 da k₂ va k₃ nima uchun qadam o'rtasida hisoblanadi?", "Energiya va impuls momenti saqlanishi qanday tekshiriladi?",
               "Yaqinlashish testi natijasidan usul tartibini qanday aniqlaysiz?", "Nima uchun kometalar uchun moslashuvchan qadam kerak?",
               "rtol va atol parametrlari nimani belgilaydi?", "Leapfrog va RK4 ni qaysi masalada tanlaysiz?"],
)

A7 = dict(
    n=7, tn=['TN1', 'TN8', 'TN6'], tools="NumPy, SciPy (optimize), Matplotlib, Numba (parallel JIT)",
    goal="Quyosh–Yer–Oy uch jism tizimini leapfrog usuli bilan simulyatsiya qilish, Oyning sinodik oyini simulyatsiyadan o'lchash, cheklangan uch jism masalasining effektiv potensialini kontur grafikda tasvirlash va Lagranj nuqtalarini sonli topish.",
    theory=r"""<p>N-jism kodining asosiy qismlari: tezlanishni hisoblash (vektorlashtirilgan juftliklar), KDK leapfrog qadami va saqlanish qonunlarini nazorat qilish (7-ma'ruza). Oyning Yer atrofidagi aylanish davri yulduzlarga nisbatan (siderik) 27,32 sutka, Quyoshga nisbatan (sinodik, fazalar davri) esa \(1/P_{\text{sin}}=1/P_{\text{sid}}-1/P_{\text{yil}}\Rightarrow P_{\text{sin}}\approx29{,}53\) sutka.</p>
<p>Aylanuvchi tizimda effektiv potensial \(\Phi=-\frac{1-\mu}{r_1}-\frac{\mu}{r_2}-\frac{x^2+y^2}{2}\). L1, L2, L3 nuqtalari \(\partial\Phi/\partial x=0\) tenglamasining \(y=0\) dagi ildizlari bo'lib, <code>scipy.optimize.brentq</code> bilan topiladi; L4, L5 esa \((\tfrac12-\mu,\ \pm\tfrac{\sqrt3}{2})\). Kontur grafik <code>plt.contour</code> va <code>contourf</code> bilan quriladi.</p>""",
    worked=[("Yer–Oy tizimi uchun μ = 0,01214. L1 nuqtasi Yerdan qancha uzoqda?", "brentq: x(L1) = 0,8369 (massa markazidan) → Yer markazidan ≈ 326 400 km, Oydan ≈ 58 000 km; L2 Oydan ≈ 64 500 km narida."),
            ("Quyosh–Yer L2 nuqtasi Yerdan qancha uzoqda?", "≈ 1,50 mln km (≈ 0,01 a.b.) — JWST shu nuqta atrofidagi orbitada."),
            ("Siderik oy 27,3217 sutka. Sinodik oyni toping.", r"\(P_{\text{sin}}=1/(1/27{,}3217-1/365{,}2564)\approx29{,}53\) sutka.")],
    tasks=[("Quyosh–Yupiter tizimi uchun (μ = 9,546·10⁻⁴) L1 va L2 koordinatalarini toping.", "x(L1) ≈ 0,9323, x(L2) ≈ 1,0688 (Hill radiusi ≈ 0,068)."),
           ("Simulyatsiyada Oyning ikki yangi oy holati orasidagi vaqtni o'lchang.", "≈ 29,2 sutka; haqiqiy o'rtacha 29,53 sutka. Farq soddalashtirilgan boshlang'ich shartlar va Quyosh g'alayonlaridan: real oy uzunligi ham 29,3–29,8 sutka oralig'ida o'zgaradi."),
           ("Leapfrog qadamini 2 marta oshirib, energiya xatosi necha marta ortishini tekshiring.", "≈ 4 marta (2-tartib)."),
           ("Yakobi doimiysi C_J(L1) dan biroz katta qiymat uchun nol tezlik egri chizig'ini chizing va talqin qiling.", "Ikki jism atrofidagi alohida «Hill sohalari» — o'tish mumkin emas."),
           ("L4 nuqtasida turgan jismga kichik turtki bering. U barqaror tebranadimi (μ = 0,001)?", "Ha, μ < 0,0385 bo'lgani uchun taqasimon/qoshiqsimon tebranish.")],
    steps=[dict(title="Quyosh–Yer–Oy: 1 yillik simulyatsiya", text="Leapfrog va sinodik oyni o'lchash.", code=r'''
import numpy as np
G = 4 * np.pi**2
m = np.array([1.0, 3.003e-6, 3.694e-8])
r = np.array([[0.0, 0.0], [1.0, 0.0], [1.00257, 0.0]])
v = np.array([[0.0, 0.0], [0.0, 2 * np.pi], [0.0, 2 * np.pi + np.sqrt(G * (m[1] + m[2]) / 0.00257)]])   # Yer–Oy aylana tezligi
v -= (m[:, None] * v).sum(0) / m.sum()
def acc(r):
    d = r[None] - r[:, None]; r2 = (d**2).sum(-1); np.fill_diagonal(r2, np.inf)
    return G * (m[None, :, None] * d / r2[..., None]**1.5).sum(1)
h, n = 1e-4, 10000; a = acc(r); ang = []
for _ in range(n):
    v += 0.5 * h * a; r += h * v; a = acc(r); v += 0.5 * h * a
    es, em = r[0] - r[1], r[2] - r[1]                       # Yerdan Quyosh va Oy yo'nalishlari
    ang.append(np.arctan2(es[0] * em[1] - es[1] * em[0], es @ em))
ang = np.array(ang); t = np.arange(1, n + 1) * h
new = t[1:][(np.abs(ang[1:]) < 0.3) & (np.sign(ang[1:]) != np.sign(ang[:-1]))]   # yangi oy: burchak nol orqali o'tadi
print("yangi oylar (sutka):", np.round(new * 365.25, 1))
print(f"sinodik oy ≈ {np.mean(np.diff(new)) * 365.25:.2f} sutka")
'''),
           dict(title="Effektiv potensial va Lagranj nuqtalari", text="Kontur grafik va brentq.", code=r'''
import numpy as np, matplotlib.pyplot as plt
from scipy.optimize import brentq
mu = 0.01214                                            # Yer–Oy
dphi = lambda x: x - (1 - mu) * (x + mu) / abs(x + mu)**3 - mu * (x - 1 + mu) / abs(x - 1 + mu)**3
L1 = brentq(dphi, -mu + 1e-6, 1 - mu - 1e-6); L2 = brentq(dphi, 1 - mu + 1e-6, 2); L3 = brentq(dphi, -2, -mu - 1e-6)
print(f"L1 = {L1:.4f}, L2 = {L2:.4f}, L3 = {L3:.4f} (Yer–Oy masofasi birligida)")
print(f"L1 Yerdan {(L1 + mu) * 384400:,.0f} km")
x, y = np.meshgrid(np.linspace(-1.5, 1.5, 600), np.linspace(-1.2, 1.2, 480))
phi = -(1 - mu) / np.hypot(x + mu, y) - mu / np.hypot(x - 1 + mu, y) - 0.5 * (x**2 + y**2)
fig, ax = plt.subplots(figsize=(7, 5.6))
ax.contourf(x, y, np.clip(phi, -3, -1.4), 40, cmap="viridis"); ax.contour(x, y, phi, levels=np.linspace(-1.7, -1.45, 12), colors="w", linewidths=0.5)
for n, (px, py) in {"L1": (L1, 0), "L2": (L2, 0), "L3": (L3, 0), "L4": (0.5 - mu, 3**0.5 / 2), "L5": (0.5 - mu, -3**0.5 / 2)}.items():
    ax.plot(px, py, "rx"); ax.annotate(n, (px, py), xytext=(4, 4), textcoords="offset points", color="w")
ax.set_aspect("equal"); ax.set(xlabel="x", ylabel="y", title="Yer–Oy: effektiv potensial"); fig.savefig("lagranj.png", dpi=150)
'''),
           dict(title="Yuqori unumdorlik: tsikl, NumPy va Numba (parallel)", text="Bir xil N-jism tezlanishini uch usulda hisoblab, vaqt va natijani solishtiramiz (15-ma'ruza). Numba Colab'da o'rnatilgan; u bo'lmasa (masalan, brauzerda) shu qism o'tkazib yuboriladi.", code=r'''
import time
import numpy as np
rng = np.random.default_rng(1)
N, eps = 400, 1e-2
r = rng.normal(size=(N, 3)); m = np.full(N, 1.0 / N)

def acc_loop(r, m):                                      # sof Python: O(N²) ikki ichma-ich tsikl
    a = np.zeros_like(r)
    for i in range(len(m)):
        for j in range(len(m)):
            if i != j:
                d = r[j] - r[i]; a[i] += m[j] * d / (d @ d + eps**2)**1.5
    return a

def acc_numpy(r, m):                                     # vektorlashtirilgan: (N, N, 3) massiv
    d = r[None] - r[:, None]; r2 = (d**2).sum(-1) + eps**2
    np.fill_diagonal(r2, np.inf)
    return (m[None, :, None] * d / r2[..., None]**1.5).sum(1)

def vaqt(f, *a, k=3):
    t = time.perf_counter()
    for _ in range(k): f(*a)
    return (time.perf_counter() - t) / k

t_loop = vaqt(acc_loop, r, m, k=1); t_np = vaqt(acc_numpy, r, m)
print(f"Python tsikli: {t_loop * 1e3:8.1f} ms")
print(f"NumPy        : {t_np * 1e3:8.1f} ms  (≈ {t_loop / t_np:.0f}× tez)")
assert np.allclose(acc_loop(r[:50], m[:50]), acc_numpy(r[:50], m[:50]))

try:
    from numba import njit, prange
    @njit(parallel=True, fastmath=True)
    def acc_numba(r, m):                                 # har bir i alohida yadroda (prange)
        n = r.shape[0]; a = np.zeros_like(r)
        for i in prange(n):
            for j in range(n):
                if i != j:
                    dx = r[j, 0] - r[i, 0]; dy = r[j, 1] - r[i, 1]; dz = r[j, 2] - r[i, 2]
                    w = m[j] / (dx * dx + dy * dy + dz * dz + eps * eps)**1.5
                    a[i, 0] += w * dx; a[i, 1] += w * dy; a[i, 2] += w * dz
        return a
    acc_numba(r, m)                                      # birinchi chaqiruv — JIT kompilyatsiya
    t_nb = vaqt(acc_numba, r, m)
    print(f"Numba (parallel): {t_nb * 1e3:5.1f} ms  (≈ {t_loop / t_nb:.0f}× tez)")
    assert np.allclose(acc_numba(r, m), acc_numpy(r, m))
except ImportError:
    print("Numba o'rnatilmagan: bu qismni Colab'da bajaring (pip install numba).")
''')],
    questions=["Siderik va sinodik oy nima uchun farq qiladi?", "Leapfrog qadamini qanday tanlash kerak?", "Effektiv potensialdagi markazdan qochma had qayerdan kelib chiqadi?",
               "Yakobi doimiysi qanday fizik ma'noga ega?", "Nima uchun L1, L2, L3 beqaror?", "Kosmik apparatlar L2 nuqtasiga nima uchun joylashtiriladi?"],
)

A8 = dict(
    n=8, tn=['TN1', 'TN8'], tools="NumPy, SciPy (optimize), Matplotlib",
    goal="Kepler tenglamasini Nyuton–Rafson usulida skalyar va vektorlashtirilgan ko'rinishda yechish, iteratsiyalar sonini usullar bo'yicha taqqoslash hamda orbital elementlardan sayyora va kometa o'rnini vaqt bo'yicha hisoblash.",
    theory=r"""<p>Orbitadagi o'rinni topish algoritmi: (1) \(n=2\pi/T\), \(M=n(t-\tau)\); (2) Kepler tenglamasidan \(E\); (3) \(x=a(\cos E-e)\), \(y=a\sqrt{1-e^2}\sin E\); (4) \(r=a(1-e\cos E)\), \(\nu=\operatorname{atan2}(y,x)\). Vektorlashtirilgan Nyuton usuli bir vaqtda millionlab M qiymatlari uchun ishlaydi: yangilanish butun massivga qo'llanadi va iteratsiya barcha elementlar yaqinlashguncha davom etadi.</p>
<p>Iteratsiyalar soni tahlili: Nyuton — 3–7, oddiy iteratsiya — e katta bo'lsa yuzlab, bisektsiya — \(\log_2(2e/\delta)\approx40\).</p>""",
    worked=[("Mars (a = 1,5237 a.b., e = 0,0934, T = 686,98 sutka) perigeliydan 100 sutka keyin qayerda?", "M = 52,40°, E = 56,89°, ν = 61,49°, r = 1,446 a.b."),
            ("e = 0,2, M = 60° uchun ekssentrik anomaliyani toping.", "E ≈ 1,2361 rad ≈ 70,82°."),
            ("Galley kometasi (a = 17,83 a.b., e = 0,967, T = 75,32 yil) perigeliydan 1 yil keyin Quyoshdan qancha uzoqda?", "M ≈ 4,78°, E ≈ 41,47°, r ≈ 4,91 a.b., ν ≈ 142,2°.")],
    tasks=[("10⁶ ta M qiymati uchun vektorlashtirilgan Nyuton yechuvchisi vaqtini o'lchang.", "Odatda 0,1–0,5 s; skalyar tsikl yuzlab marta sekinroq."),
           ("Bisektsiya iteratsiyalari sonini formula bilan baholang (e = 0,5, δ = 10⁻¹²).", r"\(\log_2(1/10^{-12})\approx40\)."),
           ("Nyuton usulida |ΔE| ketma-ketligi kvadratik kamayishini log grafikda ko'rsating.", "Har qadamda daraja taxminan ikki barobar ortadi."),
           ("Yer orbitasida (e = 0,0167) M va ν orasidagi maksimal farq (markaz tenglamasi) qancha?", "≈ 1,92° (≈ 2e radian)."),
           ("Galley kometasi orbitasini 20 ta teng vaqt nuqtasi bilan chizing. Nuqtalar qayerda zich?", "Afeliy yaqinida — u yerda kometa sekin harakatlanadi.")],
    steps=[dict(title="Vektorlashtirilgan Nyuton yechuvchisi", text="Bitta funksiya skalyar ham, massiv ham qabul qiladi.", code=r'''
import time
import numpy as np

def kepler(M, e, tol=1e-13, maxit=50):
    M = np.asarray(M, float)
    E = np.where(e < 0.8, M, np.pi)
    for k in range(maxit):
        dE = (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
        E = E - dE
        if np.all(np.abs(dE) < tol):
            return E, k + 1
    raise RuntimeError("yaqinlashmadi")

M = np.random.default_rng(0).uniform(0, 2 * np.pi, 1_000_000)
t = time.perf_counter(); E, k = kepler(M, 0.5); dt = time.perf_counter() - t
print(f"10^6 ta yechim: {dt:.2f} s, {k} iteratsiya, maks. qoldiq = {np.max(np.abs(E - 0.5 * np.sin(E) - M)):.1e}")
print("e = 0,2; M = 60°:", np.degrees(kepler(np.radians(60), 0.2)[0]).round(4), "°")
'''),
           dict(title="Orbital elementlardan o'rin: Mars va Galley kometasi", text="Teng vaqt oraliqlaridagi nuqtalarni chizamiz.", code=r'''
import numpy as np, matplotlib.pyplot as plt
def kepler(M, e):
    E = np.where(e < 0.8, M, np.pi) * np.ones_like(M)
    for _ in range(60):
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    return E
def orbit(a, e, T, t):
    E = kepler(2 * np.pi * np.asarray(t) / T % (2 * np.pi), e)
    return a * (np.cos(E) - e), a * np.sqrt(1 - e**2) * np.sin(E)
x, y = orbit(1.5237, 0.0934, 686.98, 100.0)
print(f"Mars, t = 100 sut: r = {np.hypot(x, y):.4f} a.b., ν = {np.degrees(np.arctan2(y, x)):.2f}°")
x, y = orbit(17.83, 0.967, 75.32, 1.0)
print(f"Galley, t = 1 yil: r = {np.hypot(x, y):.3f} a.b., ν = {np.degrees(np.arctan2(y, x)):.2f}°")
t = np.linspace(0, 75.32, 21)[:-1]; X, Y = orbit(17.83, 0.967, 75.32, t)
plt.figure(figsize=(7, 3)); plt.plot(X, Y, "o"); plt.plot(0, 0, "y*", ms=14); plt.gca().set_aspect("equal")
plt.title("Galley kometasi: 20 ta teng vaqt nuqtasi"); plt.savefig("galley.png", dpi=150)
''', out='''Mars, t = 100 sut: r = 1.4460 a.b., ν = 61.49°
Galley, t = 1 yil: r = 4.911 a.b., ν = 142.22°'''),
           dict(title="Usullarni taqqoslash: iteratsiyalar soni", text="e ortishi bilan oddiy iteratsiya sekinlashadi.", code=r'''
import numpy as np
def newton(M, e):
    E = M if e < 0.8 else np.pi
    for k in range(1, 100):
        d = (E - e * np.sin(E) - M) / (1 - e * np.cos(E)); E -= d
        if abs(d) < 1e-12: return k
def fixed(M, e):
    E = M
    for k in range(1, 100000):
        En = M + e * np.sin(E)
        if abs(En - E) < 1e-12: return k
        E = En
def bisect(M, e):
    a, b, k = M - e, M + e, 0
    while b - a > 1e-12:
        c = (a + b) / 2; k += 1
        if (a - e * np.sin(a) - M) * (c - e * np.sin(c) - M) <= 0: b = c
        else: a = c
    return k
M = np.radians(10)
for e in (0.1, 0.5, 0.9, 0.99):
    print(f"e = {e:4}: Nyuton {newton(M, e):2d}, oddiy iteratsiya {fixed(M, e):5d}, bisektsiya {bisect(M, e):2d}")
''')],
    questions=["O'rtacha anomaliya vaqtga qanday bog'langan?", "Vektorlashtirilgan Nyuton usulida to'xtash sharti qanday yoziladi?",
               "Nima uchun oddiy iteratsiya e → 1 da sekinlashadi?", "Markaz tenglamasi nima?", "Kometa afeliy yaqinida nima uchun uzoq vaqt bo'ladi?",
               "Orbital elementlardan uch o'lchamli o'rinni topish uchun qaysi qo'shimcha burchaklar kerak?"],
)

A9 = dict(
    n=9, tn=['TN4', 'TN8'], tools="SciPy (optimize, special, signal), NumPy, Matplotlib; haqiqiy spektr: astroquery.sdss (SDSS DR17)",
    goal="SciPy curve_fit yordamida spektral chiziqlarga Gauss, Lorens va Foygt profillarini moslash, kontinuumni normallashtirish, qoldiqlarni tahlil qilish, modellarni χ² va AIC bilan taqqoslash hamda Doppler siljishidan radial tezlikni aniqlash.",
    theory=r"""<p>Ish tartibi: (1) kontinuumni chiziqsiz sohalarga past darajali polinom moslab normallashtirish; (2) model funksiyasini yozish; (3) boshlang'ich qiymatlar \(p_0\) va chegaralar (bounds); (4) <code>curve_fit(..., sigma, absolute_sigma=True)</code>; (5) qoldiqlar va \(\chi^2_\nu\); (6) modellarni taqqoslash: \(\text{AIC}=\chi^2+2k\) (k — parametrlar soni) — kichigi afzal.</p>
<p>Foygt profili Gauss va Lorens profillarining o'ramasi: <code>scipy.special.voigt_profile(x, sigma, gamma)</code>. Ekvivalent kenglik: Gauss uchun \(W=d\sigma\sqrt{2\pi}\).</p>""",
    worked=[("d = 0,62, σ = 0,085 nm bo'lgan Gauss chizig'ining ekvivalent kengligi qancha?", r"\(W=0{,}62\cdot0{,}085\cdot\sqrt{2\pi}\approx0{,}132\) nm = 132 pm."),
            ("Chiziq markazi 656,39 nm (λ₀ = 656,28 nm). Radial tezlik?", "v ≈ 50,2 km/s; 9-ma'ruzadagi moslash natijasi 49,6 ± 0,6 km/s bilan 1σ ichida mos."),
            ("Gauss uchun χ²_ν = 1,16, Lorens uchun 2,55. Qaysi model ma'qul va nima uchun?", "Gauss: χ²_ν ≈ 1 va qoldiqlar tasodifiy; Lorens qanotlari ma'lumotga mos emas (AIC farqi ≈ 190).")],
    tasks=[("Spektrga 2-darajali kontinuum qo'shing va uni chiziqsiz sohalardan polinom moslab normallashtiring.", "np.polyfit(lam[mask], flux[mask], 2)."),
           ("Foygt modelini moslab, Gauss va Lorens bilan AIC bo'yicha solishtiring.", "Sof Gauss ma'lumotda Foygt γ ≈ 0 ga intiladi va AIC deyarli Gaussnikiga teng."),
           ("Natriy D dubleti (589,00 va 589,59 nm) ga ikki Gausslik model moslang.", "Markazlar orasidagi farqni fiksirlash parametrlar sonini kamaytiradi."),
           ("S/N ni 10 dan 200 gacha o'zgartirib, tezlik xatosining S/N ga bog'liqligini log–log grafikda chizing.", "σ_v ∝ (S/N)⁻¹ — qiyalik ≈ −1."),
           ("Kovariatsiya matritsasidan d va σ orasidagi korrelyatsiya koeffitsiyentini toping.", "ρ = C₁₂/√(C₁₁C₂₂); odatda manfiy.")],
    steps=[dict(title="Kontinuumni normallashtirish va Gauss/Lorens moslash", text="Haqiqatga yaqin spektr: og'ma kontinuum va shovqin.", code=r'''
import numpy as np
from scipy.optimize import curve_fit
rng = np.random.default_rng(5)
lam = np.linspace(654.8, 657.8, 300)
cont = 1.0 + 0.03 * (lam - 656.3)                                       # og'ma kontinuum
flux = cont * (1 - 0.6 * np.exp(-(lam - 656.40)**2 / (2 * 0.09**2))) + rng.normal(0, 0.015, lam.size)
line_free = np.abs(lam - 656.4) > 0.6
c = np.polyval(np.polyfit(lam[line_free], flux[line_free], 2), lam)
fn, sig = flux / c, 0.015 / c
G = lambda x, lc, d, s: 1 - d * np.exp(-(x - lc)**2 / (2 * s**2))
L = lambda x, lc, d, g: 1 - d * g**2 / ((x - lc)**2 + g**2)
for nom, f in [("Gauss", G), ("Lorens", L)]:
    p, C = curve_fit(f, lam, fn, p0=[656.3, 0.5, 0.1], sigma=sig, absolute_sigma=True)
    chi2 = np.sum(((fn - f(lam, *p)) / sig)**2)
    print(f"{nom:6s}: λc = {p[0]:.4f} ± {np.sqrt(C[0, 0]):.4f}, χ²_ν = {chi2 / (lam.size - 3):.2f}, AIC = {chi2 + 6:.1f}, "
          f"v = {299792.458 * (p[0] - 656.28) / 656.28:.1f} km/s")
'''),
           dict(title="Foygt profili va qoldiqlar grafigi", text="scipy.special.voigt_profile bilan.", code=r'''
import numpy as np, matplotlib.pyplot as plt
from scipy.optimize import curve_fit
from scipy.special import voigt_profile
rng = np.random.default_rng(6)
lam = np.linspace(655.0, 657.6, 260)
V = lambda x, lc, A, s, g: 1 - A * voigt_profile(x - lc, s, g)
flux = V(lam, 656.35, 0.08, 0.05, 0.04) + rng.normal(0, 0.01, lam.size)
p, C = curve_fit(V, lam, flux, p0=[656.3, 0.05, 0.05, 0.05], sigma=np.full(lam.size, 0.01), absolute_sigma=True, bounds=([655, 0, 1e-4, 1e-4], [658, 1, 1, 1]))
print("parametrlar:", np.round(p, 4), "xatolar:", np.round(np.sqrt(np.diag(C)), 4))
fig, (a1, a2) = plt.subplots(2, 1, figsize=(7, 5), sharex=True, gridspec_kw={"height_ratios": [3, 1]})
a1.errorbar(lam, flux, 0.01, fmt=".", ms=3, alpha=0.5); a1.plot(lam, V(lam, *p), "r")
a2.plot(lam, (flux - V(lam, *p)) / 0.01, "."); a2.axhline(0, c="k"); a2.set(xlabel="λ (nm)", ylabel="qoldiq/σ")
fig.savefig("voigt.png", dpi=150)
'''),
           dict(title="Haqiqiy SDSS spektri: Hα chizig'iga Gauss moslash (internet)", text="SDSS DR17 dan yorqin A sinfli yulduz spektri olinadi (to'lqin uzunligi vakuumda, loglam = lg λ [Å]). Kontinuum normallanib, Hα ga Gauss moslanadi va radial tezlik SDSS ning o'z qizil siljishi bilan solishtiriladi.", net=True, code=r'''
# !pip install astroquery
import numpy as np, matplotlib.pyplot as plt
from scipy.optimize import curve_fit
from astroquery.sdss import SDSS
q = ("SELECT TOP 1 plate, mjd, fiberID, z, subClass FROM SpecObj "
     "WHERE class = 'STAR' AND subClass LIKE 'A0%' AND snMedian > 30 ORDER BY snMedian DESC")
m = SDSS.query_sql(q, data_release=17); print(m)
sp = SDSS.get_spectra(matches=m, data_release=17)[0]
d = sp[1].data; lam = 10**d["loglam"]; flux = d["flux"]; ivar = d["ivar"]
L0 = 6564.61                                            # Hα, vakuumdagi to'lqin uzunligi (Å)
w = (lam > L0 - 80) & (lam < L0 + 80) & (ivar > 0)
x, y, s = lam[w], flux[w], 1 / np.sqrt(ivar[w])
cont = np.abs(x - L0) > 40                              # chiziqsiz qanotlar — kontinuum
c = np.polyval(np.polyfit(x[cont], y[cont], 1), x); y, s = y / c, s / c
G = lambda x, lc, dd, sg: 1 - dd * np.exp(-(x - lc)**2 / (2 * sg**2))
p, C = curve_fit(G, x, y, p0=[L0, 0.5, 10], sigma=s, absolute_sigma=True)
v = 299792.458 * (p[0] - L0) / L0; dv = 299792.458 * np.sqrt(C[0, 0]) / L0
print(f"Hα markazi = {p[0]:.2f} ± {np.sqrt(C[0, 0]):.2f} Å, v_r = {v:.1f} ± {dv:.1f} km/s; SDSS: cz = {299792.458 * m['z'][0]:.1f} km/s")
plt.errorbar(x, y, s, fmt=".", ms=2, alpha=0.4); plt.plot(x, G(x, *p), "r"); plt.xlabel("λ, vakuum (Å)"); plt.ylabel("normallangan oqim")
plt.savefig("sdss_halpha.png", dpi=150)
''')],
    questions=["Kontinuum nima uchun chiziqsiz sohalardan baholanadi?", "absolute_sigma=True nimani o'zgartiradi?", "AIC qanday ishlatiladi?",
               "Foygt profili qachon kerak?", "Qoldiqlardagi tizimli naqsh nimani bildiradi?", "Radial tezlik xatosi S/N ga qanday bog'liq?"],
)

A10 = dict(
    n=10, tn=['TN4', 'TN7', 'TN8'], tools="NumPy, SciPy, astropy.timeseries (BoxLeastSquares), Matplotlib; ixtiyoriy: lightkurve, batman",
    goal="Chekka qorayishini hisobga olgan tranzit modelini yozish, sintetik yorug'lik egri chizig'ida BLS bilan davrni topish, faza bo'yicha yig'ish, modelni moslab sayyora radiusi, a/R* va yulduz zichligini aniqlash.",
    theory=r"""<p>Tranzit modeli (aylana orbita): markazlar orasidagi masofa \(z(t)=\frac{a}{R_*}\sqrt{\sin^2\phi+\cos^2 i\cos^2\phi}\), \(\phi=2\pi(t-t_0)/P\). Oqim — yulduz diskining ochiq qismidagi yorqinlik integrali (chekka qorayishi bilan). b = 0 bo'lsa, tranzit davomiyligidan: \(\frac{a}{R_*}\approx\frac{1+k}{\sin(\pi T_{14}/P)}\).</p>
<p>Haqiqiy ma'lumot uchun <code>lightkurve</code> paketi TESS/Kepler egri chiziqlarini yuklaydi (<code>lk.search_lightcurve("TOI-700", mission="TESS")</code>), <code>batman</code> esa Mandel–Agol modelini hisoblaydi.</p>""",
    worked=[("BLS natijasi: P = 3,4994 sut, chuqurlik 10 078 ppm. Rp/R* va radiusni toping (R* = R☉).", "k = √0,010078 ≈ 0,100; Rp ≈ 11,0 R⊕ ≈ 0,98 R_J."),
            ("T₁₄ = 0,127 sut, P = 3,5 sut, k = 0,1, b = 0. a/R* ni toping.", r"\(a/R_*\approx1{,}1/\sin(\pi\cdot0{,}127/3{,}5)\approx9{,}67\)."),
            ("a/R* = 9,7, P = 3,5 sut bo'lsa yulduz zichligi qancha?", r"\(\rho_*=3\pi(a/R_*)^3/(GP^2)\approx1{,}41\) g/sm³ — Quyoshsimon yulduz.")],
    tasks=[("Shovqinni 0,003 dan 0,01 ga oshiring. BLS davrni hali ham topadimi?", "Ha, lekin cho'qqi pasayadi; SNR ≈ (δ/σ)√N_ichki."),
           ("Faza bo'yicha yig'ilgan egri chiziqqa trapetsiya modelini curve_fit bilan moslang.", "Parametrlar: t₀, chuqurlik, T₁₄, T₂₃."),
           ("BLS periodogrammasida P/2 va 2P da ham cho'qqilar bormi? Nima uchun?", "Garmonikalar — haqiqiy davrni tanlashda ehtiyot bo'ling."),
           ("lightkurve bilan haqiqiy sayyora (masalan, Kepler-10 yoki TOI-700) egri chizig'ini yuklab, BLS bajaring (internet).", "Natija arxivdagi davr bilan solishtiriladi."),
           ("Yer–Quyosh analogi uchun 1 yillik kuzatuvda nechta tranzit bo'ladi va SNR qancha (σ = 100 ppm, 30 daqiqalik kadens)?", "1 ta tranzit; ~26 nuqta, SNR ≈ 0,84·√26 ≈ 4,3 — aniqlash qiyin.")],
    steps=[dict(title="Chekka qorayishli tranzit modeli", text="Halqalar bo'yicha integrallash (9-ma'ruzadagi modeldagi kabi).", code=r'''
import numpy as np
def transit_flux(z, k, u=0.5, N=300):
    r = (np.arange(N) + 0.5) / N; I = 1 - u * (1 - np.sqrt(1 - r**2)); dr = 1 / N
    z = np.atleast_1d(z)[:, None]
    th = np.where(r + z <= k, np.pi, 0.0)
    part = (np.abs(r - z) < k) & (r + z > k)
    cosv = np.clip((r**2 + z**2 - k**2) / (2 * r * np.maximum(z, 1e-12)), -1, 1)
    th = np.where(part, np.arccos(cosv), th)
    return 1 - (I * 2 * th * r * dr).sum(1) / (I * 2 * np.pi * r * dr).sum()
P, t0, k, ar, b = 3.5, 1.2, 0.1, 9.7, 0.3
t = np.linspace(-0.15, 0.15, 7)
phi = 2 * np.pi * t / P; ci = b / ar
z = ar * np.sqrt(np.sin(phi)**2 + (ci * np.cos(phi))**2)
print("t (sut):", t.round(3)); print("oqim   :", transit_flux(z, k).round(5))
'''),
           dict(title="Sintetik kuzatuv, BLS va faza bo'yicha yig'ish", text="60 sutkalik kuzatuv, 0,3 % shovqin.", code=r'''
import numpy as np, matplotlib.pyplot as plt
from astropy.timeseries import BoxLeastSquares
rng = np.random.default_rng(7)
P, t0, dur, depth = 3.5, 1.2, 0.127, 0.01
t = np.sort(rng.uniform(0, 60, 6000))
ph = ((t - t0 + 0.5 * P) % P) - 0.5 * P
f = 1 - depth * (np.abs(ph) < dur / 2) + rng.normal(0, 0.003, t.size)
bls = BoxLeastSquares(t, f, dy=np.full(t.size, 0.003)); res = bls.autopower(0.12, minimum_period=1, maximum_period=10)
i = np.argmax(res.power); Pb, tb = res.period[i], res.transit_time[i]
print(f"BLS: P = {Pb:.4f} sut, t0 = {tb:.3f}, chuqurlik = {res.depth[i] * 1e6:.0f} ppm, SNR ≈ {res.depth_snr[i]:.1f}")
phase = ((t - tb + 0.5 * Pb) % Pb) - 0.5 * Pb
fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 3.5))
a1.plot(res.period, res.power, lw=0.7); a1.set(xlabel="davr (sut)", ylabel="BLS quvvati")
a2.plot(phase * 24, f, ".", ms=2, alpha=0.4); a2.set(xlim=(-6, 6), xlabel="tranzitdan vaqt (soat)", ylabel="oqim")
fig.savefig("bls.png", dpi=150)
'''),
           dict(title="Parametrlarni baholash", text="Chuqurlik va davomiylikdan sayyora va yulduz xossalari.", code=r'''
import numpy as np
P, depth, T14 = 3.4994, 0.010078, 0.127                    # BLS va faza grafigidan
k = np.sqrt(depth)
ar = (1 + k) / np.sin(np.pi * T14 / P)                      # b = 0 faraz qilinadi
rho = 3 * np.pi * ar**3 / (6.674e-11 * (P * 86400)**2) / 1000
print(f"k = {k:.3f}, Rp = {k * 109.08:.1f} R⊕ = {k * 9.731:.2f} R_J (R* = R☉)")
print(f"a/R* = {ar:.2f}, ρ* = {rho:.2f} g/sm³, tranzit ehtimoli = {100 / ar:.1f} %")
''', out='''k = 0.100, Rp = 11.0 R⊕ = 0.98 R_J (R* = R☉)
a/R* = 9.67, ρ* = 1.40 g/sm³, tranzit ehtimoli = 10.3 %'''),
           dict(title="Haqiqiy TESS ma'lumoti (ixtiyoriy, internet)", text="lightkurve paketini o'rnatib, haqiqiy sayyorani tahlil qiling.", net=True, code=r'''
# !pip install lightkurve
import lightkurve as lk
lc = lk.search_lightcurve("Kepler-10", mission="Kepler", quarter=3).download().remove_nans().normalize().flatten(window_length=401)
pg = lc.to_periodogram(method="bls", period=[0.5, 1.2], frequency_factor=500)
print("BLS davri:", pg.period_at_max_power, "| arxiv: Kepler-10 b ≈ 0,8375 sut")
lc.fold(period=pg.period_at_max_power, epoch_time=pg.transit_time_at_max_power).scatter()
''')],
    questions=["Tranzit chuqurligi va sayyora radiusi qanday bog'langan?", "BLS qanday ishlaydi?", "Faza bo'yicha yig'ish nima uchun kerak?",
               "Davomiylikdan a/R* ni topishda qanday faraz qilinadi?", "Yulduz zichligi bahosi qanday foyda beradi?", "Garmonik davrlarni qanday ajratasiz?"],
)

A11 = dict(
    n=11, tn=['TN7', 'TN8'], tools="Matplotlib (animation), Manim Community; ixtiyoriy: FFmpeg",
    goal="Quyosh tizimi va sun'iy yo'ldoshlar harakatini avval sonli hisoblab, so'ng Matplotlib FuncAnimation va Manim yordamida 2D/3D animatsiya qilish, animatsiyaning ilmiy aniqligini (masshtab, vaqt, imzolar) ta'minlash.",
    theory=r"""<p>Animatsiya kadrlari soni: davomiylik × kadr tezligi (masalan, 10 s × 30 fps = 300 kadr). Har bir kadrga fizik vaqt mos qo'yiladi: \(t_k=k\,\Delta t\); o'rinlar oldindan hisoblangan massivdan olinadi. Masshtablar farqi katta bo'lsa (Quyosh–Oy), ko'rinish masshtabi o'zgartiriladi va bu imzoda yoziladi.</p>
<p>Colab'da Manim'ni o'rnatish uchun rasmiy hujjatdagi (docs.manim.community) ko'rsatmalarga amal qilinadi: tizim kutubxonalari (cairo, pango, ffmpeg) va <code>pip install manim</code>; so'ng <code>%%manim -qm SahnaNomi</code> sehrli buyrug'i bilan katak ichida render qilinadi. 3D sahnalar uchun <code>ThreeDScene</code>, kamera uchun <code>set_camera_orientation(phi, theta)</code> ishlatiladi.</p>""",
    worked=[("10 soniyalik, 30 fps animatsiyada Yer orbitasining bir aylanishi ko'rsatiladi. Bir kadrga qancha fizik vaqt to'g'ri keladi?", "300 kadr → 365,25/300 ≈ 1,22 sutka/kadr."),
            ("Oy orbitasi (0,00257 a.b.) Yer orbitasi rasmida ko'rinishi uchun necha marta kattalashtirish kerak (ekranda kamida 0,1 a.b.)?", "≈ 40 marta; imzoda «Oy orbitasi 40× kattalashtirilgan» deb yoziladi."),
            ("Animatsiyada sayyora tezligi to'g'ri bo'lishi uchun nima qilinadi?", "O'rinlar Kepler tenglamasi bilan teng vaqt qadamlarida hisoblanadi (ekranda teng masofada emas).")],
    tasks=[("FuncAnimation bilan Quyosh–Yer–Oy animatsiyasini GIF ga saqlang (Oy orbitasi kattalashtirilgan).", "PillowWriter(fps=30)."),
           ("Manim'da qo'shaloq yulduz va massa markazini ko'rsatuvchi sahna yarating (m₁/m₂ = 2).", "Har bir yulduz massa markazi atrofida aylanadi; radiuslar massalarga teskari proporsional."),
           ("ThreeDScene bilan og'ma orbitadagi sun'iy yo'ldosh (i = 51,6°) harakatini ko'rsating.", "set_camera_orientation(phi=70*DEGREES, theta=30*DEGREES)."),
           ("Animatsiya ssenariysini 5 sahnadan iborat jadval ko'rinishida yozing.", "Har sahna: mazmun, formula, davomiylik, masshtab izohi."),
           ("Nyuton tortishish qonunini ko'rsatuvchi 2D rolik: kuch vektorlari masofa kvadratiga teskari kichrayadi.", "Arrow uzunligi ∝ 1/r² (mustaqil ta'lim 24).")],
    steps=[dict(title="FuncAnimation: Quyosh–Yer–Oy (GIF)", text="Avval o'rinlar hisoblanadi, keyin kadrlar chiziladi.", code=r'''
import numpy as np, matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation, PillowWriter
t = np.linspace(0, 1, 240)                                   # 1 yil, 240 kadr
xe, ye = np.cos(2 * np.pi * t), np.sin(2 * np.pi * t)        # Yer (aylana orbita, a.b.)
km = 40 * 0.00257                                            # Oy orbitasi 40× kattalashtirilgan
xm, ym = xe + km * np.cos(2 * np.pi * t * 365.25 / 27.32), ye + km * np.sin(2 * np.pi * t * 365.25 / 27.32)
fig, ax = plt.subplots(figsize=(5, 5)); ax.set_aspect("equal"); ax.set(xlim=(-1.3, 1.3), ylim=(-1.3, 1.3))
ax.plot(0, 0, "o", ms=16, c="gold"); ax.plot(xe, ye, lw=0.5, c="0.6")
earth, = ax.plot([], [], "o", c="tab:blue"); moon, = ax.plot([], [], "o", ms=3, c="0.3")
ax.set_title("Quyosh–Yer–Oy (Oy orbitasi 40× kattalashtirilgan)", fontsize=9)
def upd(k):
    earth.set_data([xe[k]], [ye[k]]); moon.set_data([xm[k]], [ym[k]]); return earth, moon
anim = FuncAnimation(fig, upd, frames=len(t), interval=33, blit=True)
anim.save("quyosh_yer_oy.gif", writer=PillowWriter(fps=30)); print("saqlandi: quyosh_yer_oy.gif,", len(t), "kadr")
'''),
           dict(title="Manim: Quyosh tizimi sahnasi (ValueTracker bilan)", text="Manim o'rnatilgan muhitda: manim -pql fayl.py IchkiSayyoralar", norun=True, code=r'''
from manim import *
import numpy as np

class IchkiSayyoralar(Scene):
    def construct(self):
        t = ValueTracker(0)                                   # vaqt, yil
        sayyoralar = [("Merkuriy", 0.387, GREY), ("Venera", 0.723, ORANGE), ("Yer", 1.0, BLUE), ("Mars", 1.524, RED)]
        s = 2.2                                               # 1 a.b. = 2,2 birlik
        self.add(Dot(color=YELLOW).scale(2.5))
        for nom, a, rang in sayyoralar:
            self.add(Circle(radius=a * s, color=rang, stroke_width=1, stroke_opacity=0.5))
            d = Dot(color=rang)
            d.add_updater(lambda m, a=a: m.move_to(a * s * np.array([np.cos(2 * np.pi * t.get_value() / a**1.5),
                                                                    np.sin(2 * np.pi * t.get_value() / a**1.5), 0])))
            self.add(d)
        yorliq = always_redraw(lambda: Text(f"t = {t.get_value():.2f} yil", font_size=28).to_corner(UL))
        self.add(yorliq)
        self.play(t.animate.set_value(2), run_time=12, rate_func=linear)
'''),
           dict(title="Manim: 3D sun'iy yo'ldosh orbitasi", text="ThreeDScene va kamera burchaklari.", norun=True, code=r'''
from manim import *
import numpy as np

class YoldoshOrbitasi(ThreeDScene):
    def construct(self):
        self.set_camera_orientation(phi=70 * DEGREES, theta=30 * DEGREES)
        yer = Sphere(radius=1, resolution=(24, 48)).set_color(BLUE_D)
        i = 51.6 * DEGREES; R = 1.07                          # ISS: h ≈ 420 km → R ≈ 1,07 R⊕
        orb = ParametricFunction(lambda u: R * np.array([np.cos(u), np.sin(u) * np.cos(i), np.sin(u) * np.sin(i)]),
                                 t_range=[0, TAU], color=YELLOW)
        sat = Dot3D(orb.get_start(), color=RED, radius=0.05)
        self.add(ThreeDAxes(), yer, orb, sat)
        self.begin_ambient_camera_rotation(rate=0.1)
        self.play(MoveAlongPath(sat, orb), run_time=8, rate_func=linear)
''')],
    questions=["Animatsiyada kadr va fizik vaqt qanday bog'lanadi?", "Masshtabni o'zgartirish qachon kerak va qanday ko'rsatiladi?",
               "FuncAnimation va Manim qanday farqlanadi?", "ValueTracker va updater qanday ishlaydi?", "3D sahnada kamera burchaklari nimani belgilaydi?",
               "Animatsiyaning ilmiy to'g'riligini qanday tekshirasiz?"],
)

A12 = dict(
    n=12, tn=['TN5', 'TN10', 'TN7'], tools="scikit-learn, Pandas, NumPy, Matplotlib; Gaia DR3 100 pk namunasi",
    goal="Haqiqiy Gaia ma'lumotlarida oq mittilarni bosh ketma-ketlik yulduzlaridan avtomatik ajratish (nomutanosib sinflar), modellarni kross-validatsiya va metrikalar bilan baholash, k-means bilan rang–kattalik diagrammasini klasterlash va izolyatsiya o'rmoni bilan anomaliyalarni topish.",
    theory=r"""<p>Namunada oq mittilar ≈ 7 % — sinflar nomutanosib. Shuning uchun <code>train_test_split(..., stratify=y)</code>, <code>class_weight="balanced"</code> va precision/recall/F1 ishlatiladi. Belgilar: \(G_{BP}-G_{RP}\) va \(M_G\). Model sifati 5 qatlamli kross-validatsiya bilan baholanadi; yakuniy natija faqat test to'plamida olinadi.</p>
<p>Nazoratsiz tahlil: k-means CMD ni klasterlarga ajratadi (masalan, bosh ketma-ketlikning issiq va sovuq qismlari, oq mittilar). <code>IsolationForest</code> kam uchraydigan nuqtalarni (anomaliyalarni) ajratadi — ular ko'pincha qo'shaloq yulduzlar, noto'g'ri o'lchovlar yoki noyob obyektlar bo'ladi.</p>""",
    worked=[("Test to'plamida 71 ta oq mitti va 936 ta boshqa yulduz bor. Logistik regressiya 71 ta oq mittining hammasini topdi, lekin 3 ta boshqa yulduzni ham oq mitti deb belgiladi. Metrikalarni toping.", "TP = 71, FP = 3, FN = 0: precision = 71/74 ≈ 0,959, recall = 1,000, F1 ≈ 0,979 (2-bosqichdagi kod natijasi)."),
            ("Hamma yulduzni «oq mitti emas» deb tasniflovchi model aniqligi qancha?", "936/1007 ≈ 93 % — lekin recall = 0. Shuning uchun aniqlik yetarli metrika emas."),
            ("CMD ni k-means bilan klasterlashda K = 2…6 uchun inersiya: 3034, 1928, 1027, 702, 564; silhouette: 0,527; 0,588; 0,536; 0,523; 0,479. Qaysi K ma'qul?", "Silhouette maksimumi K = 3 da (0,588): bosh ketma-ketlikning issiq va sovuq qismlari hamda oq mittilar.")],
    tasks=[("Logistik regressiya va tasodifiy o'rmonni class_weight bilan va usiz solishtiring.", "balanced og'irlik recall ni oshiradi."),
           ("Tasodifiy o'rmonning belgilar ahamiyatini (feature_importances_) toping.", "M_G odatda muhimroq."),
           ("ROC egri chizig'ini chizing va AUC ni hisoblang.", "roc_auc_score(y_te, proba)."),
           ("IsolationForest topgan 10 ta eng anomal nuqtani CMD da belgilang va talqin qiling.", "Ko'pincha bosh ketma-ketlikdan yuqoridagi qo'shaloqlar yoki pastdagi subdwarflar."),
           ("Silhouette ko'rsatkichi bilan optimal K ni toping.", "silhouette_score(X, labels).")],
    steps=[dict(title="Ma'lumot, belgilar va nomutanosib sinflar", text="Oq mitti belgisi GCNS katalogidagi wd_prob ustunidan olinadi.", code=rf'''
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, roc_auc_score
df = pd.read_csv("{D}gaia_dr3_100pc_namuna.csv")
df["bp_rp"] = df.phot_bp_mean_mag - df.phot_rp_mean_mag
df["M_G"] = df.phot_g_mean_mag + 5 * np.log10(df.parallax) - 10
X, y = df[["bp_rp", "M_G"]].values, (df.wd_prob > 0.5).astype(int).values
print(f"oq mittilar: {{y.sum()}} / {{len(y)}} ({{100 * y.mean():.1f}} %)")
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)
models = {{"Logistik regressiya": make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")),
          "Tasodifiy o'rmon": RandomForestClassifier(300, class_weight="balanced", random_state=1)}}
for nom, m in models.items():
    cv = cross_val_score(m, X_tr, y_tr, cv=5, scoring="f1").mean(); m.fit(X_tr, y_tr)
    print(f"\n{{nom}}: CV F1 = {{cv:.3f}}, test AUC = {{roc_auc_score(y_te, m.predict_proba(X_te)[:, 1]):.3f}}")
    print(classification_report(y_te, m.predict(X_te), target_names=["boshqa", "oq mitti"], digits=3))
'''),
           dict(title="k-means va izolyatsiya o'rmoni", text="Nazoratsiz tahlil: klasterlar va anomaliyalar.", code=rf'''
import numpy as np, pandas as pd, matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score
df = pd.read_csv("{D}gaia_dr3_100pc_namuna.csv")
df["bp_rp"] = df.phot_bp_mean_mag - df.phot_rp_mean_mag
df["M_G"] = df.phot_g_mean_mag + 5 * np.log10(df.parallax) - 10
X = StandardScaler().fit_transform(df[["bp_rp", "M_G"]])
for K in range(2, 7):
    km = KMeans(K, n_init=10, random_state=0).fit(X)
    print(f"K = {{K}}: inersiya = {{km.inertia_:8.1f}}, silhouette = {{silhouette_score(X, km.labels_):.3f}}")
lab = KMeans(3, n_init=10, random_state=0).fit_predict(X)
iso = IsolationForest(contamination=0.01, random_state=0).fit(X); out = iso.predict(X) == -1
fig, ax = plt.subplots(figsize=(6, 6.5))
ax.scatter(df.bp_rp, df.M_G, c=lab, s=3, cmap="viridis"); ax.scatter(df.bp_rp[out], df.M_G[out], s=40, facecolors="none", edgecolors="r", label="anomaliyalar")
ax.invert_yaxis(); ax.legend(); ax.set(xlabel="BP − RP", ylabel="$M_G$"); fig.savefig("klasterlar.png", dpi=150)
print("anomaliyalar soni:", out.sum())
''')],
    questions=["Nomutanosib sinflarda nima uchun stratify va class_weight kerak?", "Kross-validatsiya natijasi va test natijasi nega farq qilishi mumkin?",
               "ROC AUC nimani o'lchaydi?", "k-means klasterlari fizik sinflarga mos keladimi?", "Silhouette ko'rsatkichi qanday talqin qilinadi?",
               "Anomaliya — har doim ham qiziqarli obyektmi?"],
)

A13 = dict(
    n=13, tn=['TN4', 'TN9'], tools="NumPy, SciPy (stats), Matplotlib; ixtiyoriy: emcee, corner",
    goal="Kuzatuv xatoliklarining tarqalishini analitik va Monte-Karlo usulida baholash, bootstrap bilan ishonch oralig'ini topish, asteroid orbital parametrlarining ehtimollik taqsimotini hisoblash va emcee bilan MCMC tahlilini bajarish.",
    theory=r"""<p>Monte-Karlo tarqalishi algoritmi: (1) har bir kirish kattaligi o'z taqsimotidan \(N\) marta tanlanadi; (2) har bir to'plam uchun natija hisoblanadi; (3) natija taqsimotining mediana va 16–84 % kvantillari keltiriladi. <b>Bootstrap</b> esa mavjud o'lchovlarni qaytarib tanlash orqali statistikaning tarqoqligini baholaydi. Keplerning 3-qonuni bo'yicha qo'shaloq yulduz massasi \(M=a^{3}/P^{2}\) (a.b., yil, M☉) — ko'paytma va darajalar tufayli nisbiy xatolar kuchayadi: \(\sigma_M/M=\sqrt{(3\sigma_a/a)^2+(2\sigma_P/P)^2}\).</p>""",
    worked=[("Qo'shaloq yulduz: a = 20 ± 1 a.b., P = 50 ± 0,5 yil. Umumiy massa va uning xatosi?", r"\(M=8000/2500=3{,}2\,M_\odot\); \(\sigma_M=3{,}2\sqrt{0{,}15^2+0{,}02^2}\approx0{,}48\,M_\odot\). Monte-Karlo: mediana 3,20, 16–84 %: 2,74–3,71 — taqsimot biroz asimmetrik."),
            ("Asteroid: a = 2,77 ± 0,01 a.b., e = 0,0785 ± 0,005. Perigeliy masofasi va davr taqsimoti?", "MC: q = 2,553 ± 0,017 a.b., T = 4,610 ± 0,025 yil, afeliy ≈ 2,99 a.b. (Ceresga o'xshash)."),
            ("Pleyadalar a'zolari parallakslarining bootstrap bahosi qanday bajariladi?", "225 ta qiymatdan 225 tasi qaytarib tanlanadi, o'rtacha hisoblanadi; 10 000 marta takrorlab, o'rtachalar tarqoqligi olinadi (≈ 0,013 mas).")],
    tasks=[("Qo'shaloq yulduz uchun σ_a = 3 a.b. bo'lsa, analitik va MC natijalari qanchalik farq qiladi?", "Nisbiy xato 15 % → 45 %; MC taqsimoti sezilarli asimmetrik."),
           ("Tasodifiy xato (σ = 0,05 mag) va tizimli siljish (+0,1 mag) bo'lgan 100 ta o'lchovni modellashtiring. O'rtacha qaysi xatoni kamaytiradi?", "Faqat tasodifiyni (σ/√N); siljish qoladi."),
           ("emcee bilan sefeidlar davr–yorqinlik bog'lanishini moslang va corner grafik chizing.", "a ≈ −2,4 ± 0,1, b ≈ −4,05 ± 0,04 (ma'lumotga bog'liq)."),
           ("Monte-Karlo bilan π ni N = 10², 10⁴, 10⁶ nuqtada baholang; xato ∝ N^(−1/2) ekanini tekshiring.", "Log–log qiyalik ≈ −0,5."),
           ("Bootstrap va analitik σ/√N natijalarini Pleyadalar uchun solishtiring.", "Ikkalasi ≈ 0,013 mas.")],
    steps=[dict(title="Monte-Karlo: qo'shaloq yulduz massasi", text="Analitik formula bilan solishtiramiz.", code=r'''
import numpy as np
rng = np.random.default_rng(1)
N = 200_000
a, P = rng.normal(20, 1, N), rng.normal(50, 0.5, N)
M = a**3 / P**2
lin = 3.2 * np.sqrt((3 * 1 / 20)**2 + (2 * 0.5 / 50)**2)
lo, med, hi = np.percentile(M, [16, 50, 84])
print(f"analitik: 3.20 ± {lin:.2f} M☉ | MC: mediana {med:.2f}, -{med - lo:.2f}/+{hi - med:.2f} M☉, o'rtacha {M.mean():.3f}")
'''),
           dict(title="Asteroid orbital parametrlari taqsimoti", text="Mustaqil ta'lim 28-mavzusi uchun asos.", code=r'''
import numpy as np, matplotlib.pyplot as plt
rng = np.random.default_rng(1)
a = rng.normal(2.77, 0.01, 200_000); e = rng.normal(0.0785, 0.005, 200_000)
q, Q, T = a * (1 - e), a * (1 + e), a**1.5
for nom, v in [("q (a.b.)", q), ("Q (a.b.)", Q), ("T (yil)", T)]:
    print(f"{nom:9s}: {v.mean():.4f} ± {v.std():.4f}")
print("korrelyatsiya(q, T) =", np.corrcoef(q, T)[0, 1].round(3))
plt.hist2d(q, T, bins=80, cmap="viridis"); plt.xlabel("perigeliy q (a.b.)"); plt.ylabel("davr T (yil)"); plt.savefig("asteroid_mc.png", dpi=150)
'''),
           dict(title="Bootstrap: Pleyadalar parallaksi", text="Qaytarib tanlash bilan o'rtacha qiymat xatosi.", code=rf'''
import numpy as np, pandas as pd
pl = pd.read_csv("{D}gaia_dr3_pleiades_maydoni.csv")
m = (np.hypot(pl.pmra - 20, pl.pmdec + 45.5) < 6) & pl.parallax.between(6.4, 8.4) & (pl.ruwe < 1.4)
p = pl.parallax[m].values; rng = np.random.default_rng(0)
boot = np.array([rng.choice(p, p.size).mean() for _ in range(10_000)])
print(f"N = {{p.size}}, o'rtacha = {{p.mean():.4f}}, bootstrap σ = {{boot.std():.4f}}, analitik σ/√N = {{p.std(ddof=1) / np.sqrt(p.size):.4f}} mas")
'''),
           dict(title="emcee: davr–yorqinlik bog'lanishi (ixtiyoriy)", text="emcee internet talab qilmaydi, faqat o'rnatish kerak: <code>pip install emcee corner</code> (Colab daftarida birinchi katakda bor).", code=r'''
import numpy as np, emcee
rng = np.random.default_rng(42)
x = rng.uniform(0.4, 1.8, 24); s = 0.15; y = -2.43 * (x - 1) - 4.05 + rng.normal(0, s, x.size)
def log_prob(q):
    a, b = q
    if not (-5 < a < 0 and -6 < b < -2): return -np.inf          # tekis prior
    return -0.5 * np.sum(((y - a * (x - 1) - b) / s)**2)
nw = 32; p0 = np.array([-2.0, -4.0]) + 1e-3 * rng.normal(size=(nw, 2))
sampler = emcee.EnsembleSampler(nw, 2, log_prob); sampler.run_mcmc(p0, 3000, progress=False)
ch = sampler.get_chain(discard=500, flat=True)
print("avtokorrelyatsiya vaqti:", sampler.get_autocorr_time(quiet=True).round(1))
for nom, c in zip("ab", ch.T):
    lo, med, hi = np.percentile(c, [16, 50, 84]); print(f"{nom} = {med:.3f} +{hi - med:.3f} −{med - lo:.3f}")
# import corner; corner.corner(ch, labels=["a", "b"], truths=[-2.43, -4.05])
''')],
    questions=["Analitik xato tarqalishi qachon yaroqsiz bo'ladi?", "Bootstrap qanday ishlaydi?", "MC tajribalar sonini qanday tanlaysiz?",
               "Tasodifiy va tizimli xato o'rtachalashda qanday farqlanadi?", "emcee da yuruvchilar soni va burn-in qanday tanlanadi?", "Natija nima uchun mediana va kvantillar bilan beriladi?"],
)

A14 = dict(
    n=14, tn=['TN2', 'TN3', 'TN7'], tools="Pandas, urllib (TAP), Astroquery (SDSS SkyServer, SIMBAD, Gaia, NASA Exoplanet Archive)",
    goal="NASA Exoplanet Archive va SIMBAD bazalariga ADQL/SQL so'rovlarini yuborish, natijalarni Pandas'da filtrlash va guruhlash, lokal katalog bilan SQL so'rovlarining Pandas ekvivalentlarini yozish hamda so'rovlarni takrorlanuvchan saqlash.",
    theory=r"""<p>Har bir SQL amali Pandas'da ekvivalentga ega: <code>WHERE</code> → mantiqiy maska yoki <code>query()</code>; <code>ORDER BY</code> → <code>sort_values()</code>; <code>GROUP BY … COUNT(*)</code> → <code>groupby().size()</code>; <code>JOIN</code> → <code>merge()</code>; <code>TOP N</code> → <code>head(N)</code>. Arxivga so'rov TAP xizmati orqali yuboriladi; natija CSV yoki VOTable ko'rinishida olinadi.</p>
<p>Ma'lumotlar bazasi bilan ishlash odobi: avval kichik so'rov (<code>TOP 10</code>), faqat kerakli ustunlar, katta so'rovlar asinxron; so'rov matni, sana va natija fayli birga saqlanadi.</p>""",
    worked=[("NASA arxivida usullar bo'yicha sayyoralar sonini qaytaradigan ADQL so'rovini yozing.", "SELECT discoverymethod, COUNT(*) AS n FROM pscomppars GROUP BY discoverymethod ORDER BY n DESC → Transit 4800, Radial Velocity 1204, Microlensing 296, Imaging 99, … (2026-11-26)."),
            ("Muvozanat harorati 180–310 K va radiusi 2 R⊕ dan kichik sayyoralar nechta? Eng yaqinlari?", "62 ta; eng yaqinlari: Proxima Cen d va b (1,30 pk), Ross 128 b (3,37 pk), tau Cet f (3,60 pk), GJ 1061 c va d (3,67 pk); radial tezlik bilan topilganlarning radiusi massadan baholangan."),
            ("Tranzit usulida topilgan, radiusi 1,6 R⊕ dan kichik va 50 pk ichidagi sayyoralar soni?", "127 ta (2026-11-26 holatiga).")],
    tasks=[("Lokal CSV da yillar bo'yicha kashfiyotlar sonini toping. Eng samarali yil qaysi?", "2016 — 1504 ta (asosan Kepler statistik validatsiyasi)."),
           ("Xuddi shu natijani TAP orqali ADQL GROUP BY bilan oling (internet).", "SELECT disc_year, COUNT(*) ... GROUP BY disc_year ORDER BY disc_year."),
           ("SIMBAD dan Pleyadalarning eng yorqin 5 yulduzini query_region bilan oling.", "Simbad.query_region('M45', radius='1d')."),
           ("Gaia so'rovi natijasini lokal Pleyadalar fayli bilan source_id bo'yicha merge qiling.", "Mos qatorlar soni so'rov radiusiga bog'liq."),
           ("So'rov natijasini sana va so'rov matni bilan birga CSV va JSON metama'lumot fayliga saqlang.", "df.to_csv(); json.dump({'query': ..., 'date': ...}).")],
    steps=[dict(title="Lokal katalogda «SQL» amallari Pandas bilan", text="Internet bo'lmasa ham ishlaydi.", code=rf'''
import pandas as pd
ex = pd.read_csv("{D}nasa_ekzoplanetalar.csv")
print("jami:", len(ex))
print(ex.groupby("discoverymethod").size().sort_values(ascending=False).head(6))      # GROUP BY
hz = ex.query("180 <= pl_eqt <= 310 and pl_rade < 2").sort_values("sy_dist")           # WHERE + ORDER BY
print("\nyashashga yaroqli zonaga o'xshash:", len(hz)); print(hz[["pl_name", "pl_rade", "pl_eqt", "sy_dist"]].head(5).to_string(index=False))
print("\neng samarali yillar:\n", ex.disc_year.value_counts().head(3))
'''),
           dict(title="TAP orqali ADQL so'rovi (internet)", text="Qo'shimcha paket talab qilinmaydi.", net=True, code=r'''
import urllib.parse, json, datetime
import pandas as pd
q = "SELECT discoverymethod, COUNT(*) AS n FROM pscomppars GROUP BY discoverymethod ORDER BY n DESC"
url = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync?" + urllib.parse.urlencode({"query": q, "format": "csv"})
df = pd.read_csv(url); print(df.head(8).to_string(index=False))
df.to_csv("usullar.csv", index=False)
json.dump({"query": q, "service": url.split("?")[0], "date": datetime.datetime.now(datetime.timezone.utc).isoformat()}, open("usullar.json", "w"))
'''),
           dict(title="Astroquery: SIMBAD va Gaia (internet)", text="pip install astroquery", net=True, code=r'''
from astroquery.simbad import Simbad
from astroquery.gaia import Gaia
s = Simbad(); s.add_votable_fields("V")
print(s.query_region("M45", radius="1d")[:5])
job = Gaia.launch_job("SELECT TOP 10 source_id, ra, dec, parallax, phot_g_mean_mag FROM gaiadr3.gaia_source "
                      "WHERE 1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 56.75, 24.12, 0.2)) ORDER BY phot_g_mean_mag")
print(job.get_results())
'''),
           dict(title="SDSS SkyServer: galaktikalar fotometriyasi va qizil siljishi (internet)", text="SDSS DR17 jadvallari: PhotoObj (ugriz fotometriya) va SpecObj (spektral qizil siljish) bestObjID bo'yicha JOIN qilinadi. u − r = 2,22 chegarasi (Strateva va boshq., 2001) galaktikalarni «qizil» va «ko'k» turlarga ajratadi (12-ma'ruza).", net=True, code=r'''
# !pip install astroquery
import numpy as np, matplotlib.pyplot as plt
from astroquery.sdss import SDSS
q = """SELECT TOP 5000 p.objID, p.ra, p.dec, p.modelMag_u AS u, p.modelMag_r AS r, s.z
FROM PhotoObj AS p JOIN SpecObj AS s ON s.bestObjID = p.objID
WHERE s.class = 'GALAXY' AND s.zWarning = 0 AND s.z BETWEEN 0.02 AND 0.1 AND p.modelMag_r < 17.7"""
t = SDSS.query_sql(q, data_release=17).to_pandas()
t["u_r"] = t.u - t.r
qizil = (t.u_r > 2.22).mean()
print(len(t), "ta galaktika; qizil (u − r > 2,22) ulushi:", round(qizil, 3))
print(t.groupby(t.u_r > 2.22)["z"].describe()[["count", "mean", "50%"]])
plt.hist(t.u_r, bins=60, range=(0.5, 3.5)); plt.axvline(2.22, c="r"); plt.xlabel("u − r"); plt.ylabel("soni")
plt.savefig("sdss_rang.png", dpi=150)
''')],
    questions=["SQL amallarining Pandas ekvivalentlarini sanang.", "TAP va Astroquery orasidagi bog'liqlik qanday?", "Asinxron so'rov qachon kerak?",
               "So'rovni takrorlanuvchan saqlash uchun nimalar yoziladi?", "pscomppars va ps jadvallari qanday farqlanadi?", "Nima uchun RV sayyoralarining radiusi «baholangan» deyiladi?"],
)

A15 = dict(
    n=15, tn=['TN1', 'TN6', 'TN7', 'TN8'], tools="NumPy, SciPy, Matplotlib (PdfPages); ixtiyoriy: sgp4, astroquery.jplhorizons",
    goal="Yakuniy loyiha: sun'iy yo'ldosh yoki asteroid trayektoriyasini sonli hisoblash, yer ustidagi izi va Qo'qondan ko'rinish oraliqlarini aniqlash hamda natijalarni avtomatik ravishda grafiklar va jadvallardan iborat hisobotga (PDF/HTML) jamlash.",
    theory=r"""<p>Loyiha bosqichlari: (1) masalani qo'yish va farazlar (ikki jism, Yer aylanishi, atmosfera hisobga olinmaydi); (2) model: aylana yoki elliptik orbita, \(T=2\pi\sqrt{a^3/\mu_\oplus}\), \(\mu_\oplus=398\,600{,}44\) km³/s²; (3) sonli integratsiya yoki analitik Kepler yechimi; (4) koordinatalar: inersial → Yer bilan aylanuvchi (yulduz vaqti) → kenglik/uzunlik; (5) kuzatuvchidan balandlik burchagi; (6) tekshiruv (energiya, davr); (7) avtomatik hisobot. Haqiqiy yo'ldoshlar uchun ikki qatorli elementlar (TLE) va SGP4 modeli, asteroidlar uchun JPL Horizons efemeridalari ishlatiladi.</p>
<p>Hisobot avtomatlashtirish: <code>matplotlib.backends.backend_pdf.PdfPages</code> bilan ko'p sahifali PDF, yoki Jupyter daftarini <code>jupyter nbconvert --to html</code> bilan HTML ga o'tkazish; parametrlar fayl boshida beriladi — ularni o'zgartirib, butun hisobotni bir buyruq bilan qayta yaratish mumkin.</p>""",
    worked=[("XKS (ISS): h = 420 km. Orbita radiusi, davri, tezligi va sutkadagi aylanishlar soni?", "a = 6798 km, T ≈ 92,97 daqiqa, v ≈ 7,66 km/s, ~15,5 aylanish/sutka; iz har aylanishda ≈ 23,3° g'arbga siljiydi."),
            ("Geostatsionar orbita (h = 35 786 km) uchun davr va izning siljishi?", "T ≈ 1436 daqiqa (yulduz sutkasi), Yer bilan birga aylanadi, shuning uchun iz bir nuqtada qoladi (g'arbga siljish ≈ 0°) — yo'ldosh osmonda «qotib» turadi."),
            ("(1) Ceres: a = 2,77 a.b., e = 0,0785. Davr, perigeliy va afeliy?", "T ≈ 4,61 yil, q ≈ 2,55 a.b., Q ≈ 2,99 a.b.")],
    tasks=[("Loyiha variantini tanlang: (a) XKS ning Qo'qondan ko'rinishi; (b) Molniya orbitasi; (c) GPS sun'iy yo'ldoshi; (d) Ceres yoki Vesta orbitasi va qarama-qarshi turishi; (e) Apophis asteroidining 2029-yilgi yaqinlashuvi (JPL Horizons).", "Variant o'qituvchi bilan kelishiladi."),
           ("Modelni tekshiring: davr formulasi va sonli integratsiya natijasi 10⁻⁶ aniqlikda mos kelsin.", "Energiya saqlanishi ham tekshiriladi."),
           ("Hisobotga kamida 4 ta grafik (orbita, yer ustidagi iz, balandlik–vaqt, energiya xatosi) va parametrlar jadvalini kiriting.", "Hisobot bitta buyruq bilan qayta yaratilishi kerak."),
           ("Natijani real ma'lumot (TLE/SGP4 yoki JPL Horizons) bilan solishtiring va farqni izohlang.", "Farq: atmosfera qarshiligi, Yer qutbiy siqilishi (J2) va boshqa g'alayonlar."),
           ("Loyihani 5 daqiqalik taqdimot bilan himoya qiling.", "Baholash: quyidagi rubrika.")],
    steps=[dict(title="Orbita, yer ustidagi iz va ko'rinish", text="Aylana orbita va Yer aylanishi; Qo'qondan balandlik burchagi.", code=r'''
import numpy as np
MU, RE, TSID = 398600.4418, 6378.137, 86164.0905
h, inc, raan = 420.0, np.radians(51.6), np.radians(30)          # XKS ga o'xshash
a = RE + h; T = 2 * np.pi * np.sqrt(a**3 / MU); n = 2 * np.pi / T
t = np.arange(0, 86400, 20.0)                                    # 1 sutka, 20 s qadam
u = n * t
x = a * (np.cos(raan) * np.cos(u) - np.sin(raan) * np.sin(u) * np.cos(inc))
y = a * (np.sin(raan) * np.cos(u) + np.cos(raan) * np.sin(u) * np.cos(inc))
z = a * np.sin(u) * np.sin(inc)
th = 2 * np.pi * t / TSID                                        # Yer aylanishi
xe, ye = x * np.cos(th) + y * np.sin(th), -x * np.sin(th) + y * np.cos(th)
lat, lon = np.degrees(np.arcsin(z / a)), np.degrees(np.arctan2(ye, xe))
phi, lam = np.radians(40.53), np.radians(70.94)                  # Qo'qon
o = RE * np.array([np.cos(phi) * np.cos(lam), np.cos(phi) * np.sin(lam), np.sin(phi)])
rel = np.vstack([xe, ye, z]).T - o
el = np.degrees(np.arcsin(rel @ (o / RE) / np.linalg.norm(rel, axis=1)))
vis = el > 10
print(f"a = {a:.0f} km, T = {T / 60:.2f} daqiqa, v = {np.sqrt(MU / a):.2f} km/s, sutkada {86400 / T:.2f} aylanish")
print(f"Qo'qondan ko'rinish (balandlik > 10°): {vis.sum() * 20 / 60:.1f} daqiqa, o'tishlar soni: {np.sum(np.diff(vis.astype(int)) == 1)}")
np.savez("sputnik.npz", t=t, lat=lat, lon=lon, el=el)
'''),
           dict(title="Avtomatik PDF hisobot", text="Parametrlarni o'zgartirib, hisobotni qayta yarating.", code=r'''
import numpy as np, matplotlib.pyplot as plt, datetime
from matplotlib.backends.backend_pdf import PdfPages
MU, RE, TSID = 398600.4418, 6378.137, 86164.0905
PARAM = dict(nom="XKS (model)", h=420.0, inc=51.6, raan=30.0)
a = RE + PARAM["h"]; T = 2 * np.pi * np.sqrt(a**3 / MU); t = np.arange(0, 3 * T, 10.0); u = 2 * np.pi * t / T
i, O = np.radians(PARAM["inc"]), np.radians(PARAM["raan"])
x = a * (np.cos(O) * np.cos(u) - np.sin(O) * np.sin(u) * np.cos(i)); y = a * (np.sin(O) * np.cos(u) + np.cos(O) * np.sin(u) * np.cos(i)); z = a * np.sin(u) * np.sin(i)
th = 2 * np.pi * t / TSID; xe, ye = x * np.cos(th) + y * np.sin(th), -x * np.sin(th) + y * np.cos(th)
lat, lon = np.degrees(np.arcsin(z / a)), np.degrees(np.arctan2(ye, xe))
with PdfPages("hisobot.pdf") as pdf:
    fig = plt.figure(figsize=(8.3, 5.8)); fig.text(0.1, 0.9, f"Yakuniy loyiha: {PARAM['nom']}", fontsize=16)
    rows = [("Balandlik h", f"{PARAM['h']:.0f} km"), ("Og'ish i", f"{PARAM['inc']:.1f}°"), ("Davr T", f"{T / 60:.2f} daqiqa"),
            ("Tezlik v", f"{np.sqrt(MU / a):.3f} km/s"), ("Iz siljishi", f"{(360 * T / TSID + 180) % 360 - 180:.2f}°/aylanish"), ("Sana", datetime.date.today().isoformat())]
    for k, (a1, b1) in enumerate(rows): fig.text(0.1, 0.78 - 0.07 * k, f"{a1}: {b1}", fontsize=12)
    pdf.savefig(fig); plt.close(fig)
    fig, ax = plt.subplots(figsize=(8.3, 4.5))
    jump = np.abs(np.diff(lon)) > 180; lon_p = lon.copy(); lon_p[1:][jump] = np.nan
    ax.plot(lon_p, lat, lw=1); ax.plot(70.94, 40.53, "r*", ms=12, label="Qo'qon")
    ax.set(xlim=(-180, 180), ylim=(-90, 90), xlabel="uzunlik (°)", ylabel="kenglik (°)", title="Yer ustidagi iz (3 aylanish)"); ax.legend(); ax.grid(alpha=0.3)
    pdf.savefig(fig); plt.close(fig)
print("hisobot.pdf yaratildi (2 sahifa)")
''')],
    questions=["Loyiha modelida qanday farazlar qilingan va ular natijaga qanday ta'sir qiladi?", "Yer ustidagi iz nima uchun har aylanishda siljiydi?",
               "Ko'rinish uchun minimal balandlik burchagi nima uchun 10° olinadi?", "TLE va SGP4 nima?", "Hisobotni avtomatlashtirishning afzalliklari qanday?",
               "Natijani mustaqil ravishda qanday tekshirasiz?"],
)

AMALIY_LIST = [A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15]
