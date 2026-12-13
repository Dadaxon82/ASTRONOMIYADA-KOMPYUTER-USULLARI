"""M11–M15 ma'ruzalari mazmuni."""

L11 = dict(
    n=11, tn=['TN1', 'TN7', 'TN8'], lit=[1, 2, 7, 11], extra=['bt', 'manim', 'aarseth'],
    goal="Yulduz tizimlari dinamikasining asosiy tushunchalari (kesishish va relaksatsiya vaqti, virial teorema, Plummer modeli, aylanish egri chiziqlari) hamda astronomik jarayonlarni Manim kutubxonasi yordamida ilmiy aniq animatsiya qilishni o'rgatish.",
    outcomes=["to'qnashuvsiz va relaksatsiyalangan yulduz tizimlarini kesishish va relaksatsiya vaqtlari orqali farqlaydi;",
              "virial teorema va Plummer modelidan massa, potensial va aylanma tezlikni baholaydi;",
              "Manim'da sahna, obyekt (Mobject), animatsiya va yangilovchi (updater) tushunchalarini qo'llaydi;",
              "avval sonli hisoblab, so'ng kadrlarga o'tkazish tamoyili asosida ilmiy aniq animatsiya yaratadi."],
    plan=["Yulduz dinamikasi: to'qnashuvsiz tizimlar, kesishish va relaksatsiya vaqti", "Virial teorema, Plummer modeli va aylanish egri chiziqlari",
          "Manim: o'rnatish, Scene, Mobject, animatsiyalar, updater'lar", "Ilmiy animatsiya tamoyillari: fizika → kadrlar, masshtab, imzolar",
          "Alternativalar: matplotlib.animation, 3D sahnalar"],
    concepts=["to'qnashuvsiz tizim", r"kesishish vaqti \(t_{\text{cross}}\)", r"relaksatsiya vaqti \(t_{\text{relax}}\)", "virial teorema", "Plummer modeli", "aylanish egri chizig'i", "Manim", "Scene / Mobject", "updater", "ValueTracker", "FuncAnimation", "kadr tezligi (fps)"],
    theory=r"""
<h3>11.1. Yulduz tizimlari dinamikasi</h3>
<p>Galaktika va yulduz to'dalaridagi yulduzlar umumiy gravitatsion potensialda harakatlanadi. Har bir yulduzga boshqalarning silliq o'rtacha maydoni hamda yaqin o'tishlar ta'sir qiladi. Tizimni kesib o'tish vaqti \(t_{\text{cross}}=R/v\), juft o'tishlar natijasida yulduz tezligi sezilarli o'zgaradigan vaqt esa relaksatsiya vaqti deyiladi:</p>
$$t_{\text{relax}}\approx\frac{N}{8\ln N}\,t_{\text{cross}}.$$
<p>Galaktikalar uchun \(t_{\text{relax}}\) Olam yoshidan ko'p tartibga katta — ular <b>to'qnashuvsiz</b> tizimlar: yulduzlar o'rtacha maydonda harakatlanadi. Sharsimon to'dalarda esa \(t_{\text{relax}}\sim1\) mlrd yil, shuning uchun ularda massalarning ajralishi (og'ir yulduzlar markazga cho'kadi) va yadroning qulashi kuzatiladi. Bu farq simulyatsiya usulini ham belgilaydi: galaktikalar uchun yumshatilgan daraxt kodlari, to'dalar uchun yuqori aniqlikdagi to'g'ridan-to'g'ri yig'indi.</p>
<h3>11.2. Virial teorema, Plummer modeli va aylanish egri chiziqlari</h3>
<p>Muvozanatdagi tizimda kinetik va potensial energiyalar bog'langan: \(2K+W=0\). Bundan massa bahosi kelib chiqadi: \(M\sim\langle v^{2}\rangle R/G\) — xuddi shu yo'l bilan Tsvikki 1933-yilda Veronika Sochi to'dasida qorong'i materiya borligini taxmin qilgan. Sharsimon to'dalar uchun oddiy analitik model — <b>Plummer sferasi</b>:</p>
$$\Phi(r)=-\frac{GM}{\sqrt{r^{2}+a^{2}}},\qquad \rho(r)=\frac{3M}{4\pi a^{3}}\left(1+\frac{r^{2}}{a^{2}}\right)^{-5/2},\qquad v_c^{2}(r)=\frac{GMr^{2}}{(r^{2}+a^{2})^{3/2}}.$$
<p>Spiral galaktikalarda gaz va yulduzlarning aylanma tezligi markazdan uzoqda kamaymasdan deyarli o'zgarmas qoladi (tekis aylanish egri chiziqlari). Ko'rinadigan massa bilan kutilgan Kepler kamayishi \(v\propto r^{-1/2}\) va kuzatuv orasidagi farq qorong'i materiya gardishi bilan tushuntiriladi.</p>
<h3>11.3. Manim — matematik animatsiya dvigateli</h3>
<p><b>Manim</b> — Python'da ilmiy va matematik animatsiyalar yaratish kutubxonasi (hamjamiyat versiyasi — Manim Community). O'rnatish: <code>pip install manim</code> (video yozish uchun FFmpeg, formulalar uchun LaTeX kerak). Asosiy tushunchalar:</p>
<ul>
<li><b>Scene</b> — sahna sinfi; animatsiya <code>construct()</code> metodida yoziladi;</li>
<li><b>Mobject</b> — ekrandagi obyektlar: <code>Dot</code>, <code>Circle</code>, <code>Ellipse</code>, <code>Line</code>, <code>Arrow</code>, <code>Axes</code>, <code>MathTex</code>, <code>Text</code>;</li>
<li><b>animatsiyalar</b> — <code>Create</code>, <code>Write</code>, <code>FadeIn</code>, <code>Transform</code>, <code>MoveAlongPath</code>, <code>Rotate</code>; ular <code>self.play(...)</code> bilan bajariladi, <code>run_time</code> va <code>rate_func</code> davomiylik va tezlik profilini belgilaydi;</li>
<li><b>updater</b> va <b>ValueTracker</b> — obyektni har kadrda parametrga bog'lab yangilash (masalan, vaqtga bog'liq sayyora o'rni);</li>
<li><b>ThreeDScene</b> — 3D sahnalar, kamera burchagi <code>set_camera_orientation</code>.</li>
</ul>
<p>Video terminalda chiqariladi: <code>manim -pql fayl.py SahnaNomi</code> (<code>-p</code> — ko'rsatish, <code>-ql</code> — past sifat, tez; <code>-qh</code> — yuqori sifat).</p>
<h3>11.4. Ilmiy animatsiya tamoyillari</h3>
<p>Ilmiy animatsiya chiroyli bo'lishi bilan birga to'g'ri bo'lishi shart. Asosiy qoida: <b>avval fizika, keyin kadrlar</b>. Trayektoriya sonli usul bilan (Kepler tenglamasi, RK4, N-jism) hisoblanadi, so'ng vaqt kadrlarga bir xil qadamda akslantiriladi. Masshtablar (masalan, Oy orbitasining kattalashtirilishi) imzoda ochiq ko'rsatiladi, o'qlar va birliklar yoziladi, animatsiya tezligi tushunarli tanlanadi. Keplerning 2-qonuni, qo'shaloq yulduz va massa markazi, Oy fazalari, pretsessiya — o'quv animatsiyalarining klassik mavzulari. Yengil alternativa — <code>matplotlib.animation.FuncAnimation</code>: u Jupyter ichida GIF yoki MP4 hosil qiladi.</p>
<h3>11.5. Keplerning 2-qonunini animatsiyalash</h3>
<p>Sektorial tezlik o'zgarmas: \(dA/dt=h/2=\pi ab/T\). Animatsiyada orbita teng vaqt oraliqlariga bo'linadi — har bir oraliq uchun o'rtacha anomaliya \(M\) teng qadamda oshiriladi, Kepler tenglamasi yechilib, sayyora o'rni topiladi. Natijada perigeliy yaqinidagi sektorlar qisqa va keng, afeliydagilari uzun va tor bo'ladi, ammo yuzalari bir xil.</p>
""",
    example=dict(
        title="Ishlangan misol: relaksatsiya vaqtlari",
        cond=r"Sharsimon to'da: \(N=10^{5}\), \(R=10\) pk, \(v=10\) km/s. Galaktika: \(N=10^{11}\), \(R=10\) kpk, \(v=200\) km/s. Ikkala tizim uchun kesishish va relaksatsiya vaqtlarini baholang (\(1\) pk/(km/s) \(\approx0{,}978\) mln yil).",
        sol=r"""<p>To'da: \(t_{\text{cross}}=10/10\cdot0{,}978\approx0{,}98\) mln yil; \(t_{\text{relax}}=\frac{10^{5}}{8\ln10^{5}}\cdot0{,}98\approx1086\cdot0{,}98\approx1{,}06\) mlrd yil — to'da yoshidan kichik, demak u relaksatsiyalangan.</p>
<p>Galaktika: \(t_{\text{cross}}=10^{4}/200\cdot0{,}978\approx49\) mln yil; \(t_{\text{relax}}\approx\frac{10^{11}}{8\cdot25{,}3}\cdot49\) mln yil \(\approx2\cdot10^{16}\) yil — Olam yoshidan (\(1{,}38\cdot10^{10}\) yil) million marta katta: galaktika to'qnashuvsiz.</p>""",
        check="Shuning uchun galaktika simulyatsiyalarida yumshatish qo'llaniladi, to'dalarda esa yaqin o'tishlar aniq hisoblanadi."),
    code=dict(title="Manim sahnasi: Keplerning 2-qonuni", norun=True, src=r'''
# fayl: kepler2.py     ishga tushirish: manim -pql kepler2.py TengYuzalar
import numpy as np
from manim import *

def kepler_E(M, e):
    E = M if e < 0.8 else np.pi
    for _ in range(30):
        E -= (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    return E

class TengYuzalar(Scene):
    def construct(self):
        a, e, n = 3.0, 0.6, 8                          # katta yarim o'q, ekssentrisitet, sektorlar
        b = a * np.sqrt(1 - e**2)
        pos = lambda M: np.array([a * (np.cos(kepler_E(M, e)) - e), b * np.sin(kepler_E(M, e)), 0])
        orbit = Ellipse(width=2 * a, height=2 * b, color=GREY).shift(LEFT * a * e)
        sun = Dot(ORIGIN, color=YELLOW).scale(2)
        title = Text("Keplerning 2-qonuni: teng vaqtda teng yuzalar", font_size=30).to_edge(UP)
        self.play(Create(orbit), FadeIn(sun), Write(title))
        planet = Dot(pos(0), color=BLUE)
        self.add(planet)
        for k in range(n):                             # har bir sektor — bir xil vaqt (1 s)
            Ms = np.linspace(2 * np.pi * k / n, 2 * np.pi * (k + 1) / n, 30)
            sector = Polygon(ORIGIN, *[pos(M) for M in Ms], color=BLUE_B, fill_opacity=0.35, stroke_width=1)
            path = VMobject().set_points_smoothly([pos(M) for M in Ms])
            self.play(Create(sector), MoveAlongPath(planet, path), run_time=1.0, rate_func=linear)
        self.wait()
'''),
    code_alt=dict(title="Manim'siz variant: matplotlib FuncAnimation (brauzerda va Colab'da ishlaydi)", src=r'''
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation, PillowWriter

a, e, n = 1.0, 0.6, 8                                  # katta yarim o'q, ekssentrisitet, sektorlar soni
b = a * np.sqrt(1 - e**2)

def kepler_E(M, e):
    E = M if e < 0.8 else np.pi
    for _ in range(30):
        E -= (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    return E

def pos(M):                                            # Quyosh fokusda (0, 0)
    E = kepler_E(M, e)
    return a * (np.cos(E) - e), b * np.sin(E)

# Har bir sektor teng vaqt (teng ΔM) oralig'iga mos; yuzani ko'pburchak formulasi bilan hisoblaymiz
yuzalar = []
for k in range(n):
    xy = np.array([pos(M) for M in np.linspace(2 * np.pi * k / n, 2 * np.pi * (k + 1) / n, 200)])
    x, y = np.r_[0, xy[:, 0]], np.r_[0, xy[:, 1]]
    yuzalar.append(0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))))
print("sektor yuzalari:", np.round(yuzalar, 5), "| πab/n =", round(np.pi * a * b / n, 5))
assert np.allclose(yuzalar, np.pi * a * b / n, rtol=1e-3)

fig, ax = plt.subplots(figsize=(5, 4))
t = np.linspace(0, 2 * np.pi, 400)
ax.plot(a * (np.cos(t) - e), b * np.sin(t), color="grey", lw=1)
ax.plot(0, 0, "*", color="orange", ms=14)
ax.set_aspect("equal"); ax.set_title("Keplerning 2-qonuni: teng vaqtda teng yuzalar")
nuqta, = ax.plot([], [], "o", color="tab:blue")
kadr = 12                                              # har bir sektorga 12 kadr

def yangila(i):
    k, j = divmod(i, kadr)
    M = 2 * np.pi * (k + (j + 1) / kadr) / n
    nuqta.set_data([pos(M)[0]], [pos(M)[1]])
    if j == kadr - 1:                                  # sektor tugadi — uni bo'yaymiz
        xy = np.array([pos(m) for m in np.linspace(2 * np.pi * k / n, 2 * np.pi * (k + 1) / n, 40)])
        ax.fill(np.r_[0, xy[:, 0]], np.r_[0, xy[:, 1]], alpha=0.35)
    return nuqta,

anim = FuncAnimation(fig, yangila, frames=n * kadr, interval=33)
anim.save("kepler2.gif", writer=PillowWriter(fps=12))  # Jupyter'da: from IPython.display import Image; Image("kepler2.gif")
print("kepler2.gif saqlandi")
'''),
    model_intro="Model Manim'da yaratiladigan animatsiyaning brauzerdagi uch o'lchamli ko'rinishi. Ikki sahna: teng vaqtda chizilgan sektorlar va orbitadagi tezlik.",
    tour=[({'s': 'sektorlar', 'e': 0.6, 'n': 8, 'sp': 1}, "Bu Keplerning ikkinchi qonuni modeli. Orbita sakkizta teng vaqt oralig'iga bo'lingan. Perigeliy yaqinidagi sektorlar qisqa va keng, afeliydagilari esa uzun va tor, lekin ularning yuzalari bir xil."),
          ({'e': 0.9}, "Ekssentrisitetni nol butun to'qqizga oshiramiz. Perigeliy va afeliydagi tezliklar nisbati o'n to'qqizga yetdi, ammo sektorlar yuzasi baribir teng."),
          ({'e': 0, 'n': 12}, "Aylana orbitada barcha sektorlar bir xil shaklda, chunki tezlik o'zgarmas."),
          ({'s': 'tezlik', 'e': 0.6, 'sp': 3}, "Ikkinchi sahnada orbita tezlik bo'yicha bo'yalgan, grafikda masofa va tezlikning vaqtga bog'liqligi. Bu Manim'dagi kabi animatsiyaning asosiy tamoyili: avval fizika hisoblanadi, keyin kadrlar chiziladi.")],
    model_tasks=["e = 0,3; 0,6; 0,9 uchun v_perigeliy/v_afeliy nisbatini modeldan yozing va (1+e)/(1−e) formulasi bilan tekshiring.",
                 "Manim sahnasini o'zgartirib, sektorlar soni va ekssentrisitetni parametr qiling; sektor yuzalarini Python'da hisoblab, tengligini isbotlang.",
                 "Xuddi shu animatsiyani matplotlib.animation.FuncAnimation bilan GIF ko'rinishida yarating (A11 ga qarang)."],
    ai=dict(task="SI bilan animatsiya ssenariysini (storyboard) tuzing: har bir sahna nimani ko'rsatishi va qaysi fizik formula ishlatilishini aniqlang, so'ng Manim kodini o'zingiz yozing.",
            prompt="Men Manim yordamida 45 soniyalik o'quv animatsiyasi tayyorlamoqchiman: \"Qo'shaloq yulduz va massa markazi\". 5 ta sahnadan iborat ssenariy tuz: har bir sahnada ekranda nima bo'lishi, qaysi formula ko'rsatilishi (LaTeX), qancha davom etishi. Fizik jihatdan to'g'ri bo'lishi uchun qaysi parametrlarni (massalar nisbati, ekssentrisitet, davr) tanlashni tavsiya qil. Kod yozma."),
    mistakes=[("«Galaktikadagi yulduzlar bir-biri bilan tez-tez to'qnashadi.»", "Yulduzlar orasidagi masofa juda katta; galaktikalar amalda to'qnashuvsiz tizim."),
              ("«Animatsiyada sayyorani o'zgarmas tezlikda harakatlantirish mumkin.»", "Elliptik orbitada tezlik o'zgaradi; vaqt bo'yicha o'rin Kepler tenglamasidan topiladi."),
              ("«Masshtabni ko'rsatish shart emas.»", "Kattalashtirilgan masofa yoki o'lcham imzoda ochiq yozilmasa, tomoshabin noto'g'ri tasavvurga ega bo'ladi."),
              ("«Manim faqat chiroyli video uchun.»", "Manim parametrlarga bog'langan, takrorlanadigan ilmiy vizualizatsiya vositasi; kod natijani hujjatlashtiradi."),
              ("«Tekis aylanish egri chizig'i Kepler qonunlariga zid.»", "U ko'rinmas (qorong'i) massa mavjudligini bildiradi; Kepler qonuni ko'rinadigan massa bilan buziladi.")],
    quiz=[("Relaksatsiya vaqti taxminan qanday baholanadi?", [r"\(t_{\text{relax}}\approx\frac{N}{8\ln N}t_{\text{cross}}\)", r"\(t_{\text{relax}}=N\,t_{\text{cross}}\)", r"\(t_{\text{relax}}=t_{\text{cross}}/N\)", r"\(t_{\text{relax}}=\ln N\)"], "Juft o'tishlarning yig'ma ta'siri."),
          ("Nima uchun galaktikalar to'qnashuvsiz tizim hisoblanadi?", ["Relaksatsiya vaqti Olam yoshidan ko'p marta katta", 'Yulduzlar massasi galaktikaga nisbatan juda kichik', 'Galaktikalar umuman aylanmaydi va muvozanatda', "Yulduzlar orasida gravitatsiya ta'sir qilmaydi"], "Yulduzlar o'rtacha potensialda harakatlanadi."),
          ("Virial teorema qaysi?", ["2K + W = 0", "K = W", "K + W = 0 har doim", "2W = K"], "Muvozanatdagi bog'langan tizim uchun."),
          ("Plummer potensiali qaysi?", [r"\(\Phi=-GM/\sqrt{r^{2}+a^{2}}\)", r"\(\Phi=-GM/r^{2}\)", r"\(\Phi=GMr\)", r"\(\Phi=-GM\ln r\)"], "Markazda chekli qiymatga ega."),
          ("Manim'da animatsiya qaysi metod ichida yoziladi?", ["construct()", "__init__()", "render_all()", "main()"], "Scene sinfining metodi."),
          ("Manim sahnasini past sifatda tez ko'rish buyrug'i qaysi?", ["manim -pql fayl.py Sahna", "python fayl.py --video", "manim --export pdf", "pip run manim"], "-p ko'rsatish, -ql past sifat."),
          ("Obyektni har kadrda parametrga bog'lab yangilash uchun nima ishlatiladi?", ["updater (add_updater) va ValueTracker", 'Write va Create animatsiyalari', 'FadeIn va FadeOut juftligi', 'Text va MathTex obyektlari'], "Masalan, vaqtga bog'liq sayyora o'rni."),
          ("Ilmiy animatsiyaning asosiy tamoyili qaysi?", ["Avval fizika sonli hisoblanadi, keyin kadrlarga o'tkaziladi", "Avval chiroyli kadrlar, keyin formula", "Masshtabni yashirib, tomoshabinni chalg'itmaslik", 'Har doim faqat 3D sahnalardan foydalanish'], "Aniqlik birinchi o'rinda."),
          ("Tekis aylanish egri chiziqlari nimadan dalolat beradi?", ["Qorong'i materiya gardishidan", "Yulduzlar yo'qligidan", "Gravitatsiya kuchsizligidan", "O'lchov xatosidan"], "Ko'rinadigan massa yetarli emas."),
          ("Keplerning 2-qonuni bo'yicha sektorial tezlik nimaga teng?", [r"\(h/2=\pi ab/T\)", r"\(v^{2}/2\)", r"\(GM/r\)", r"\(2\pi a/T\)"], "Impuls momenti saqlanishi.")],
    blitz=["Sharsimon to'da va galaktika dinamikasining asosiy farqi nimada?",
           "Virial teoremadan massani qanday baholash mumkin?",
           "Qorong'i materiyaning dinamik dalillarini ayting.",
           "Manim va matplotlib.animation qachon qaysi biri qulay?",
           "Animatsiyada vaqtni kadrlarga akslantirish qanday bajariladi?",
           "Ilmiy animatsiyada qaysi ma'lumotlar albatta imzoda ko'rsatiladi?"],
)

L12 = dict(
    n=12, tn=['TN5', 'TN10', 'TN7'], lit=[4, 8, 11, 12], extra=['ivezic', 'sklearn', 'lintott', 'dieleman', 'baron'],
    goal="Mashinali o'qitishning asosiy tushunchalari, nazoratli va nazoratsiz algoritmlar, baholash metrikalari va neyron tarmoqlar tamoyillarini hamda ularni galaktikalarni tasniflash va anomaliyalarni aniqlash masalalariga scikit-learn yordamida qo'llashni o'rgatish.",
    outcomes=["nazoratli va nazoratsiz o'qitish, o'qitish/tekshirish/test to'plamlari va ortiqcha moslashishni tushuntiradi;",
              "k-NN, logistik regressiya, tasodifiy o'rmon va k-means algoritmlarini scikit-learn bilan qo'llaydi;",
              "xatoliklar matritsasi, aniqlik, precision, recall va F1 bo'yicha modelni baholaydi, sinflar nomutanosibligini hisobga oladi;",
              "neyron tarmoq va konvolyutsion tarmoqlarning tamoyilini hamda ularning galaktikalar morfologiyasidagi qo'llanilishini tushuntiradi."],
    plan=["Mashinali o'qitishga kirish: vazifalar, belgilar, to'plamlarni ajratish", "Algoritmlar: k-NN, logistik regressiya, daraxtlar, k-means",
          "Baholash metrikalari va kross-validatsiya", "Neyron tarmoqlar: neyron, faollashtirish, gradient tushish, CNN",
          "Galaktikalar tasnifi, anomaliyalarni aniqlash va generativ SI"],
    concepts=["nazoratli o'qitish", "nazoratsiz o'qitish", "belgi (feature)", "o'qitish / test to'plami", "ortiqcha moslashish", "kross-validatsiya", "k-NN", "logistik regressiya", "tasodifiy o'rmon", "k-means", "xatoliklar matritsasi", "precision / recall / F1", "neyron tarmoq", "CNN", "Habbl ketma-ketligi"],
    theory=r"""
<h3>12.1. Mashinali o'qitishga kirish</h3>
<p>Mashinali o'qitish (ML) — ma'lumotlardan qonuniyatlarni avtomatik o'rganadigan algoritmlar. <b>Nazoratli</b> o'qitishda har bir obyekt uchun to'g'ri javob (belgi, label) ma'lum: tasniflash (galaktika turi, yulduz yoki kvazar) va regressiya (fotometrik qizil siljish). <b>Nazoratsiz</b> o'qitishda javob yo'q: klasterlash (k-means) va o'lchamni kamaytirish (PCA). Model sifatini xolis baholash uchun ma'lumot <b>o'qitish</b>, <b>tekshirish</b> va <b>test</b> to'plamlariga bo'linadi; test to'plami modelni tanlashda ishlatilmaydi. Model o'qitish to'plamini «yodlab olsa», yangi ma'lumotda yomon ishlaydi — bu <b>ortiqcha moslashish</b> (overfitting). Undan saqlanish uchun k-qatlamli kross-validatsiya, regulyarizatsiya va soddaroq modellar qo'llaniladi. Belgilar turli shkalada bo'lsa, ular standartlashtiriladi (<code>StandardScaler</code>).</p>
<h3>12.2. Asosiy algoritmlar</h3>
<p><b>k-eng yaqin qo'shni (k-NN)</b> yangi obyektni eng yaqin k ta o'qitish obyektlarining ko'pchilik ovozi bilan tasniflaydi; kichik k ortiqcha moslashishga, katta k haddan tashqari silliqlashga olib keladi. <b>Logistik regressiya</b> ehtimolni sigmoid funksiya bilan modellashtiradi va chiziqli chegara hosil qiladi:</p>
$$p(y=1\mid\mathbf x)=\sigma(\mathbf w\cdot\mathbf x+b)=\frac{1}{1+e^{-(\mathbf w\cdot\mathbf x+b)}},\qquad L=-\frac1N\sum_i\big[y_i\ln p_i+(1-y_i)\ln(1-p_i)\big].$$
<p><b>Qaror daraxtlari</b> va ularning ansambli <b>tasodifiy o'rmon</b> nochiziqli chegaralarni o'rganadi va belgilar ahamiyatini ko'rsatadi. <b>k-means</b> nazoratsiz algoritm bo'lib, nuqtalarni K ta klasterga ajratadi va inersiyani minimallashtiradi:</p>
$$J=\sum_{k=1}^{K}\ \sum_{\mathbf x\in C_k}\lVert\mathbf x-\boldsymbol\mu_k\rVert^{2}.$$
<p>Lloyd algoritmi ikki qadamni almashtiradi: har bir nuqtani eng yaqin markazga biriktirish va markazlarni qayta hisoblash. K soni «tirsak» usuli yoki silhouette ko'rsatkichi bilan tanlanadi.</p>
<h3>12.3. Baholash metrikalari</h3>
<p>Ikki sinfli tasnif natijasi <b>xatoliklar matritsasi</b>da jamlanadi: TP, FP, FN, TN. Undan metrikalar hisoblanadi:</p>
$$\text{Aniqlik}=\frac{TP+TN}{N},\qquad P=\frac{TP}{TP+FP},\qquad R=\frac{TP}{TP+FN},\qquad F_1=\frac{2PR}{P+R}.$$
<p>Astronomiyada qiziqarli obyektlar ko'pincha kam uchraydi (masalan, kvazarlar yoki supernovalar). Agar obyektlarning 1 % i kvazar bo'lsa, «hech biri kvazar emas» degan model 99 % aniqlik beradi, lekin recall nolga teng. Shuning uchun nomutanosib sinflarda precision, recall, F1 va ROC egri chizig'i ostidagi yuza (AUC) ishlatiladi.</p>
<h3>12.4. Neyron tarmoqlar</h3>
<p>Sun'iy neyron kirishlarning tortilgan yig'indisini hisoblab, nochiziqli faollashtirish funksiyasidan (ReLU, sigmoid, softmax) o'tkazadi: \(a=g(\mathbf w\cdot\mathbf x+b)\). Ko'p qatlamli perseptron shunday neyronlar qatlamlaridan iborat. Og'irliklar xato funksiyasini gradient tushish bilan kamaytirib o'rganiladi: \(\mathbf w\leftarrow\mathbf w-\eta\,\nabla_{\mathbf w}L\), gradientlar esa teskari tarqalish (backpropagation) algoritmi bilan hisoblanadi. Tasvirlar uchun <b>konvolyutsion neyron tarmoqlar</b> (CNN) qo'llaniladi: konvolyutsiya qatlamlari mahalliy naqshlarni (spiral qo'llar, markaziy bo'rtiq) aniqlaydi, pooling o'lchamni kamaytiradi. Galaxy Zoo loyihasida ko'ngillilar yuz minglab SDSS galaktikalarini tasniflagan (Lintott va boshq., 2008), keyinchalik CNN modellari bu tasniflarni yuqori aniqlik bilan takrorlagan (Dieleman va boshq., 2015). Amaliy vositalar: PyTorch, TensorFlow/Keras.</p>
<h3>12.5. Galaktikalarni tasniflash va anomaliyalar</h3>
<p>Habbl ketma-ketligi galaktikalarni elliptik (E), linzasimon (S0), spiral (S, SB) va noto'g'ri (Irr) turlarga ajratadi. Oddiy, ammo samarali belgilar: \(u-r\) rang (elliptiklar qizilroq; \(u-r\approx2{,}22\) chegarasi — Strateva va boshq., 2001) va konsentratsiya indeksi \(C=R_{90}/R_{50}\) (elliptiklarda kattaroq). Murakkabroq yondashuvlar galaktika tasvirining o'zidan CNN bilan o'qitadi. Nazoratsiz usullar (izolyatsiya o'rmoni, avtokodlovchilar) noodatiy obyektlarni — anomaliyalarni — topishda qo'llaniladi. Generativ SI va katta til modellari adabiyot tahlili va kod yozishda yordam beradi, ammo ularning natijalari tekshirilishi, ma'lumotlarning «oqib ketishi» (test ma'lumotining o'qitishga tushishi) va tanlanma siljishi esa nazorat qilinishi shart.</p>
""",
    example=dict(
        title="Ishlangan misol: tasnif metrikalari",
        cond=r"Elliptik galaktikalarni (musbat sinf) aniqlovchi model 1000 ta test galaktikasida: TP = 420, FP = 30, FN = 50, TN = 500 natija berdi. Aniqlik, precision, recall va F1 ni toping. Agar namunadagi galaktikalarning atigi 1 % i noyob turga mansub bo'lsa, «hammasi oddiy» degan model aniqligi qancha?",
        sol=r"""<p>Aniqlik \(=(420+500)/1000=0{,}92\); \(P=420/450\approx0{,}933\); \(R=420/470\approx0{,}894\); \(F_1=2\cdot0{,}933\cdot0{,}894/(0{,}933+0{,}894)\approx0{,}913\).</p>
<p>Noyob tur uchun «hammasi oddiy» modeli 99 % aniqlik beradi, lekin recall = 0 — birorta ham noyob obyekt topilmaydi. Aniqlik metrikasi bu holda yaroqsiz.</p>""",
        check="Precision — topilganlarning qanchasi to'g'ri; recall — haqiqiylarning qanchasi topildi."),
    code=dict(title="scikit-learn: k-NN, tasodifiy o'rmon va k-means", src=r'''
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.metrics import confusion_matrix, classification_report

rng = np.random.default_rng(0)
n = 600                                                   # har bir sinfda
spiral = np.column_stack([rng.normal(1.75, 0.33, n), rng.normal(2.35, 0.22, n)])   # (u−r, C)
ellipt = np.column_stack([rng.normal(2.75, 0.22, n), rng.normal(3.05, 0.20, n)])
X = np.vstack([spiral, ellipt]); y = np.r_[np.zeros(n), np.ones(n)]   # 0 — spiral, 1 — elliptik
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

for name, clf in [("k-NN (k = 7)", make_pipeline(StandardScaler(), KNeighborsClassifier(7))),
                  ("Tasodifiy o'rmon", RandomForestClassifier(200, random_state=0))]:
    cv = cross_val_score(clf, X_tr, y_tr, cv=5).mean()
    clf.fit(X_tr, y_tr)
    print(f"{name}: 5 qatlamli CV = {cv:.3f}, test aniqligi = {clf.score(X_te, y_te):.3f}")

print(confusion_matrix(y_te, clf.predict(X_te)))
print(classification_report(y_te, clf.predict(X_te), target_names=["spiral", "elliptik"], digits=3))

km = KMeans(n_clusters=2, n_init=10, random_state=0).fit(X)          # nazoratsiz
print("k-means markazlari:", km.cluster_centers_.round(2).tolist(), " inersiya:", round(km.inertia_, 1))
''', out='''k-NN (k = 7): 5 qatlamli CV = 0.993, test aniqligi = 0.992
Tasodifiy o'rmon: 5 qatlamli CV = 0.989, test aniqligi = 0.986
[[179   1]
 [  4 176]]
              precision    recall  f1-score   support

      spiral      0.978     0.994     0.986       180
    elliptik      0.994     0.978     0.986       180

    accuracy                          0.986       360
   macro avg      0.986     0.986     0.986       360
weighted avg      0.986     0.986     0.986       360

k-means markazlari: [[2.74, 3.03], [1.73, 2.34]]  inersiya: 143.8'''),
    model_intro="Model to'rt sahnadan iborat: k eng yaqin qo'shni, logistik regressiya, k-means klasterlash va uch algoritmni taqqoslash. Sirt balandligi elliptik galaktika ehtimolini, katta sharlar test to'plamini, oq sharlar esa xato tasnifni bildiradi.",
    tour=[({'alg': '#0', 'k': 7, 'K': 2, 'sep': 1}, "Bu galaktikalarning ikki belgisi: u minus r rang va konsentratsiya indeksi. Ko'k sharlar spiral, qizg'ish sharlar elliptik galaktikalar. k eng yaqin qo'shni algoritmi ehtimollik sirtini qurdi: spirallar pastda, elliptiklar tepada, shaffof tekislik esa nol butun besh chegarasi."),
          ({'k': 1}, "Qo'shnilar sonini birga kamaytiramiz. Sirt juda notekis bo'ldi: model o'qitish to'plamini yodlab oldi. Bu ortiqcha moslashish deyiladi."),
          ({'k': 25}, "Qo'shnilar sonini yigirma beshga oshiramiz: sirt silliqlandi va test to'plamidagi natija barqarorlashdi."),
          ({'alg': '#1'}, "Logistik regressiya silliq sigmoid sirtini quradi va sinflarni to'g'ri chiziq bilan ajratadi. Bu model sodda va uni talqin qilish oson."),
          ({'alg': '#2', '_click': 'run'}, "Endi k-means klasterlash: yorliqlar ishlatilmaydi, algoritm nuqtalarni o'zi ikki guruhga ajratdi. Rangli sohalar Voronoy kataklari, ustunlar klaster markazlari. Natija haqiqiy sinflarga ancha yaqin."),
          ({'s': 'natija', 'sep': 0.5}, "To'rtinchi sahnada uch algoritm taqqoslanadi. Sinflar ajralganligini kamaytirsak, har qanday algoritmning aniqligi pasayadi, k-means esa birinchi bo'lib yomonlashadi. Yaxshi belgilarni tanlash algoritm tanlashdan ham muhimroq.")],
    model_tasks=["k-NN uchun k = 1, 3, 7, 15, 41 da test aniqligi va F1 ni jadvalga yozing. Optimal k ni asoslang.",
                 "Logistik regressiya va k-NN natijalarini bir xil ajralganlikda solishtiring. Qaysi biri qaysi holatda yaxshi?",
                 "k-means da K = 3 va K = 4 ni sinab ko'ring: inersiya qanday o'zgaradi va bu klasterlar fizik ma'noga egami?"],
    ai=dict(task="SI ga ML loyihangiz rejasini taqriz qildiring: ma'lumot oqib ketishi, sinf nomutanosibligi va metrika tanlash bo'yicha xatolarni topsin.",
            prompt="Men SDSS galaktikalarini (u−r rang, konsentratsiya indeksi, Sersik indeksi) spiral va elliptikka ajratadigan model qurmoqchiman. Rejam: [REJA]. Iltimos, taqrizchi sifatida: (1) ma'lumot oqib ketishi (data leakage) xavflarini, (2) sinf nomutanosibligi bo'lsa qaysi metrikalar kerakligini, (3) kross-validatsiyani qanday tashkil qilishni, (4) natijani fizik jihatdan qanday tekshirishni ayt. Kod yozma, faqat tanqidiy tahlil qil."),
    mistakes=[("«O'qitish to'plamidagi yuqori aniqlik — yaxshi model.»", "Yakuniy baho faqat ko'rilmagan test to'plamida olinadi; aks holda ortiqcha moslashish yashirin qoladi."),
              ("«Aniqlik (accuracy) har doim yetarli metrika.»", "Nomutanosib sinflarda u chalg'itadi; precision, recall, F1 va AUC kerak."),
              ("«k-means sinflarni topadi.»", "k-means faqat masofaga asoslangan klasterlarni topadi; ular fizik sinflarga mos kelishi kafolatlanmagan."),
              ("«Belgilarni standartlashtirish shart emas.»", "Masofaga asoslangan algoritmlar (k-NN, k-means) shkalaga sezgir."),
              ("«Neyron tarmoq qancha katta bo'lsa, shuncha yaxshi.»", "Katta tarmoq ko'p ma'lumot talab qiladi va ortiqcha moslashadi; oddiy modeldan boshlang.")],
    quiz=[("Qaysi algoritm nazoratsiz o'qitishga misol?", ["k-means", "Logistik regressiya", "k-NN tasniflagich", "Tasodifiy o'rmon tasniflagichi"], "Javoblar (belgilar) ishlatilmaydi."),
          ("Ortiqcha moslashish (overfitting) belgisi qaysi?", ["O'qitishda aniqlik yuqori, testda past", "Ikkala to'plamda ham past", "Testda o'qitishdan yuqori", "Kross-validatsiya natijasi barqaror"], "Model shovqinni yodlab olgan."),
          ("Precision formulasi qaysi?", [r"\(TP/(TP+FP)\)", r"\(TP/(TP+FN)\)", r"\((TP+TN)/N\)", r"\(FP/(FP+TN)\)"], "Topilganlar ichida to'g'rilari ulushi."),
          ("Logistik regressiyada qaysi funksiya ehtimol beradi?", ["Sigmoid", "ReLU", "Sinus", "Signum"], r"\(\sigma(z)=1/(1+e^{-z})\)."),
          ("k-NN da k = 1 bo'lsa, qaysi xavf ko'proq?", ['Ortiqcha moslashish', "Haddan tashqari silliqlash", 'Hisob juda sekin, xotira yetmaydi', "Xavf yo'q, eng yaxshi tanlov"], "Chegara juda notekis bo'ladi."),
          ("k-means minimallashtiradigan kattalik qaysi?", ["Klaster ichidagi kvadratik masofalar yig'indisi (inersiya)", "Klasterlar orasidagi masofalar yig'indisi", 'Klasterlar sonining kvadrati (K²)', "Belgilar dispersiyalari yig'indisi (variatsiya)"], "Lloyd algoritmi."),
          ("Galaktika tasvirlarini tasniflash uchun eng mos neyron tarmoq turi?", ["Konvolyutsion (CNN)", "Faqat chiziqli regressiya", "k-means", "Monte-Karlo"], "Mahalliy naqshlarni aniqlaydi."),
          ("Galaxy Zoo loyihasining asosiy g'oyasi nima edi?", ["Ko'ngillilar galaktikalarni ko'z bilan tasniflagan", "Galaktikalar massasini dinamika bo'yicha o'lchash", "Ko'ngillilar uchun yangi teleskop qurish", "Galaktikalar spektrlarini qo'lda yozib olish"], "Fuqarolar ilmi (citizen science)."),
          ("Elliptik galaktikalar u − r rang bo'yicha qanday?", ["Qizilroq (u − r kattaroq)", "Ko'kroq", "Spirallar bilan bir xil", "Rangga ega emas"], "Eski yulduzlar populyatsiyasi."),
          ("Test to'plami nima uchun alohida saqlanadi?", ["Yangi ma'lumotda xolis baholash uchun", "Modelni o'qitish jarayonini tezlashtirish uchun", 'Kompyuter xotirasini tejab, kamroq yuklash uchun', "Natijalarni chiroyli grafikda ko'rsatish uchun"], "Model tanlashda ishlatilmasligi kerak.")],
    blitz=["Nazoratli va nazoratsiz o'qitish farqini misol bilan tushuntiring.",
           "Kross-validatsiya qanday o'tkaziladi?",
           "Nomutanosib sinflarda qaysi metrikalar ishonchli?",
           "Neyron tarmoq qanday «o'rganadi»?",
           "Astronomiyada anomaliyalarni aniqlashga misol keltiring.",
           "Generativ SI natijalarini ilmiy ishda ishlatishda qanday ehtiyot choralari kerak?"],
)

L13 = dict(
    n=13, tn=['TN4', 'TN9', 'TN1'], lit=[4, 5, 6, 10], extra=['ivezic', 'metropolis', 'goodman', 'bj', 'benedict'],
    goal="Astronomik kuzatuvlardagi tasodifiy va tizimli xatoliklarni statistik baholash, xatoliklar tarqalishi va tortilgan o'rtacha, Bayes yondashuvi, Monte-Karlo usullari hamda MCMC (Metropolis–Hastings, emcee) yordamida fizik parametrlarni baholashni o'rgatish.",
    outcomes=["Gauss va Puasson taqsimotlarini, mediana va MAD kabi robust baholarni qo'llaydi;",
              "xatoliklar tarqalishi formulasi, tortilgan o'rtacha va ishonch oraliqlarini hisoblaydi;",
              "Bayes teoremasi asosida aposterior taqsimotni yozadi va Monte-Karlo bilan nochiziqli xatoliklarni baholaydi;",
              "Metropolis–Hastings algoritmini dasturlaydi, zanjir diagnostikasini o'tkazadi va emcee paketidan foydalanadi."],
    plan=["Statistika asoslari: taqsimotlar, markaziy baholar, MAD", "Xatoliklar: tasodifiy va tizimli; tarqalish formulasi; tortilgan o'rtacha",
          "Bayes yondashuvi: haqiqatga o'xshashlik, prior, posterior", "Monte-Karlo: tasodifiy sonlar, integrallash, xatolik tarqalishi",
          "MCMC: Metropolis–Hastings, qizish, avtokorrelyatsiya, emcee"],
    concepts=["Gauss taqsimoti", "Puasson taqsimoti", "MAD", "tasodifiy va tizimli xato", "xatoliklar tarqalishi", "tortilgan o'rtacha", "haqiqatga o'xshashlik", "prior / posterior", "Monte-Karlo", "MCMC", "qabul qilish ulushi", "burn-in", "emcee"],
    theory=r"""
<h3>13.1. Statistika asoslari</h3>
<p>O'lchov natijasi tasodifiy kattalik sifatida qaraladi. Ko'p mustaqil omillar yig'indisi markaziy limit teoremasiga ko'ra <b>Gauss</b> (normal) taqsimotga yaqinlashadi; fotonlar soni esa <b>Puasson</b> taqsimotiga bo'ysunadi:</p>
$$p(x)=\frac{1}{\sqrt{2\pi}\,\sigma}\,e^{-(x-\mu)^{2}/2\sigma^{2}},\qquad P(k\mid\lambda)=\frac{\lambda^{k}e^{-\lambda}}{k!},\quad \sigma=\sqrt{\lambda}.$$
<p>Gauss taqsimotida \(\mu\pm\sigma\) oralig'iga 68,3 %, \(\mu\pm2\sigma\) ga 95,4 % qiymatlar tushadi. Chetga chiqqan nuqtalarga chidamli baholar — <b>mediana</b> va <b>median absolyut chetlanish</b> (MAD); Gauss taqsimoti uchun \(\sigma\approx1{,}4826\cdot\text{MAD}\).</p>
<h3>13.2. Xatoliklar tahlili</h3>
<p><b>Tasodifiy xatolar</b> o'lchovlar sonini oshirganda kamayadi (\(\propto1/\sqrt N\)); <b>tizimli xatolar</b> (noto'g'ri kalibrlash, yutilishni hisobga olmaslik, model xatosi) esa kamaymaydi va ularni boshqa usullar bilan solishtirib aniqlash kerak. Funksiya \(f(x_1,\dots,x_n)\) xatosi kichik va mustaqil xatolar uchun:</p>
$$\sigma_f^{2}=\sum_{i}\left(\frac{\partial f}{\partial x_i}\right)^{2}\sigma_i^{2},\qquad \bar x=\frac{\sum_i w_ix_i}{\sum_i w_i},\quad w_i=\frac{1}{\sigma_i^{2}},\quad \sigma_{\bar x}=\Big(\sum_i w_i\Big)^{-1/2}.$$
<p>Masalan, oqimdan kattalikka o'tishda \(\sigma_m\approx1{,}0857\,\sigma_F/F\). Biroq bu formula chiziqli yaqinlashishga asoslangan: nisbiy xato katta bo'lsa (masalan, \(d=1/\varpi\)), natija noto'g'ri — bunday hollarda Monte-Karlo usuli qo'llaniladi.</p>
<h3>13.3. Bayes yondashuvi</h3>
<p>Parametrlar \(\boldsymbol\theta\) haqidagi bilim ehtimollik taqsimoti bilan ifodalanadi. Bayes teoremasi:</p>
$$p(\boldsymbol\theta\mid D)=\frac{p(D\mid\boldsymbol\theta)\,p(\boldsymbol\theta)}{p(D)},\qquad p(D\mid\boldsymbol\theta)\propto e^{-\chi^{2}(\boldsymbol\theta)/2}\ \ (\text{Gauss xatolari}).$$
<p>Bu yerda \(p(D\mid\boldsymbol\theta)\) — <b>haqiqatga o'xshashlik</b>, \(p(\boldsymbol\theta)\) — <b>prior</b> (oldingi bilim), \(p(\boldsymbol\theta\mid D)\) — <b>posterior</b>. Natija sifatida posteriorning medianasi va 16–84 % kvantillari keltiriladi; ortiqcha parametrlar bo'yicha integrallanadi (marginallash). Gaia parallakslaridan masofani baholashda yulduzlar fazoviy taqsimotini ifodalovchi prior ishlatiladi (Bailer-Jones va boshq.).</p>
<h3>13.4. Monte-Karlo usullari</h3>
<p>Monte-Karlo usullari tasodifiy sonlar yordamida hisoblaydi. NumPy'da zamonaviy generator: <code>rng = np.random.default_rng(seed)</code>; seed natijani takrorlanuvchan qiladi. Integral o'rtacha qiymat sifatida baholanadi va xatosi \(\sigma/\sqrt N\) — o'lchamlar soniga bog'liq emas, shuning uchun ko'p o'lchamli integrallarda qulay. <b>Xatoliklarni Monte-Karlo tarqalishi</b>: kirish kattaliklari o'z taqsimotlaridan ko'p marta tanlanadi, natija har biri uchun hisoblanadi va hosil bo'lgan taqsimotdan mediana va kvantillar olinadi. Nochiziqli funksiyalarda natija taqsimoti asimmetrik bo'lishi mumkin.</p>
<h3>13.5. MCMC: Markov zanjiri Monte-Karlo</h3>
<p>Ko'p o'lchamli posteriordan to'g'ridan-to'g'ri tanlab olish qiyin. <b>Metropolis–Hastings</b> algoritmi Markov zanjirini quradi: joriy nuqtadan taklif \(\boldsymbol\theta'\) yasaladi va u quyidagi ehtimol bilan qabul qilinadi:</p>
$$\alpha=\min\!\left(1,\ \frac{p(\boldsymbol\theta'\mid D)}{p(\boldsymbol\theta\mid D)}\right).$$
<p>Zanjirning boshlang'ich qismi (<b>burn-in</b>) tashlab yuboriladi; qolgan nuqtalar posteriordan olingan tanlanma hisoblanadi. Diagnostika: iz grafiklari, qabul qilish ulushi (taxminan 0,2–0,5), avtokorrelyatsiya vaqti va samarali tanlanma hajmi, bir nechta zanjir uchun Gelman–Rubin \(\hat R\) ko'rsatkichi. <b>emcee</b> paketi «ansambl» sampleri (Goodman–Weare) bo'lib, ko'plab «yuruvchilar» bilan ishlaydi va astronomiyada eng ko'p ishlatiladigan MCMC vositalaridan biri; natijalar <code>corner</code> grafiklarida ko'rsatiladi.</p>
""",
    example=dict(
        title="Ishlangan misol: tortilgan o'rtacha va Monte-Karlo",
        cond=r"Yulduz parallaksi uch marta o'lchandi: \(10{,}2\pm0{,}2\), \(9{,}8\pm0{,}4\), \(10{,}5\pm0{,}5\) mas. Tortilgan o'rtacha va uning xatosini toping. So'ng boshqa yulduz uchun \(\varpi=10\pm2\) mas bo'lsa, masofa taqsimotini Monte-Karlo bilan baholang.",
        sol=r"""<p>Og'irliklar: \(w=1/\sigma^{2}=25;\ 6{,}25;\ 4\). \(\bar\varpi=(25\cdot10{,}2+6{,}25\cdot9{,}8+4\cdot10{,}5)/35{,}25\approx10{,}16\) mas, \(\sigma_{\bar\varpi}=1/\sqrt{35{,}25}\approx0{,}17\) mas.</p>
<p>Oddiy baho: \(d=100\pm20\) pk. Monte-Karlo (10⁵ ta tajriba): o'rtacha ≈ 104,8 pk, mediana ≈ 100,2 pk, 16–84 % oralig'i ≈ 83,4–125,0 pk. Taqsimot asimmetrik: yuqori chegara uzoqroq.</p>""",
        check="Nisbiy xato 20 %: chiziqli formula ±20 pk beradi, Monte-Karlo esa −17/+25 pk."),
    code=dict(title="Monte-Karlo va Metropolis–Hastings", src=r'''
import numpy as np
rng = np.random.default_rng(42)

# 1) Monte-Karlo: parallaksdan masofa (ϖ = 10 ± 2 mas)
w = rng.normal(10.0, 2.0, 100_000)
d = 1000 / w[w > 0]
print(f"oddiy baho 100 ± 20 pk | MC: o'rtacha = {d.mean():.1f}, mediana = {np.median(d):.1f}, "
      f"16–84 % = {np.percentile(d, 16):.1f}–{np.percentile(d, 84):.1f} pk")

# 2) Metropolis–Hastings: sefeidlar M_V = a·(log P − 1) + b, tekis prior
x = rng.uniform(0.4, 1.8, 24); s = 0.15
y = -2.43 * (x - 1) - 4.05 + rng.normal(0, s, x.size)
logp = lambda q: -0.5 * np.sum(((y - q[0] * (x - 1) - q[1]) / s) ** 2)

q = np.array([0.0, 0.0]); lp = logp(q); chain, acc = [], 0
for i in range(20_000):
    qn = q + rng.normal(0, 0.05, 2)                  # taklif
    lpn = logp(qn)
    if np.log(rng.random()) < lpn - lp:              # qabul qilish sharti
        q, lp, acc = qn, lpn, acc + 1
    chain.append(q)
chain = np.array(chain[2000:])                       # burn-in tashlanadi
print(f"qabul qilish ulushi = {acc / 20_000:.2f}")
for name, col in zip("ab", chain.T):
    lo, med, hi = np.percentile(col, [16, 50, 84])
    print(f"{name} = {med:.3f} (+{hi - med:.3f} / −{med - lo:.3f})")
''', out='''oddiy baho 100 ± 20 pk | MC: o'rtacha = 104.8, mediana = 100.2, 16–84 % = 83.4–125.0 pk
qabul qilish ulushi = 0.50
a = -2.563 (+0.080 / −0.076)
b = -4.022 (+0.037 / −0.039)'''),
    model_intro="Birinchi model parallaks xatosining masofaga ta'sirini Monte-Karlo bilan ko'rsatadi (uch sahna: o'zgaruvchini almashtirish, taqsimotlar sirti va Gauss bilan taqqoslash); ikkinchisi MCMC zanjiri qanday ishlashini namoyish qiladi.",
    tour=[({'s': 'almashtirish', 'plx': 10, 'sp': 2, 'lN': 4}, "Bu Monte-Karlo tajribasi: parallaks o'n mas, xatosi ikki mas, ya'ni nisbiy xato yigirma foiz. Har bir nuqta bitta tasodifiy tajriba, polda masofa bir mingni parallaksga bo'lish egri chizig'i. Orqa devorda parallaks gistogrammasi simmetrik, o'ng devorda masofa gistogrammasi esa uzun dumli."),
          ({'sp': 0.5}, "Xatoni nol butun besh masga kamaytiramiz: ikkala taqsimot ham tor va simmetrik bo'ldi, oddiy formula ham, Monte-Karlo ham bir xil natija beradi."),
          ({'s': 'sirt', 'sp': 4}, "Ikkinchi sahnada masofa taqsimoti parallaks xatosiga bog'liq sirt sifatida. Nisbiy xato qirq foiz: taqsimot asimmetrik, o'rtacha qiymat oddiy bahodan ancha katta va manfiy parallakslar paydo bo'ldi."),
          ({'s': 'taqqoslash', 'lN': 2, 'sp': 2}, "Uchinchi sahnada chiziqli xato tarqatish Monte-Karlo bilan taqqoslanadi. Tajribalar sonini yuzga kamaytirsak, gistogramma notekis bo'ladi: Monte-Karlo xatosi tajribalar soni kvadrat ildiziga teskari proporsional.")],
    model2=('mcmc', [({'s': 'zanjir', 'ls': -1.2, 'lN': 3.7, 'sig': 0.15, '_click': 'restart'}, "Bu Metropolis–Hastings zanjiri. U sefeidlar davr va yorqinlik bog'lanishining qiyaligi va ozod hadini baholaydi. Qizil nuqtalar qizish bosqichi, havorang nuqtalar esa posterior taqsimot: ular uch o'lchamli posterior tepalik ustida yotadi."),
                       ({'s': 'iz'}, "Ikkinchi sahnada zanjir izi: har bir qadam vaqt o'qi bo'ylab joylashgan. Boshida zanjir posterior sohasiga tushadi, keyin statsionar taqsimot atrofida tebranadi."),
                       ({'s': 'taqqoslash'}, 'Uchinchi sahnada uch zanjir taqqoslanadi. Juda kichik qadamda deyarli barcha takliflar qabul qilinadi, lekin zanjir sekin siljiydi. Juda katta qadamda takliflar rad etiladi va zanjir joyida turib qoladi. Optimal qabul qilish ulushi taxminan yigirmadan ellik foizgacha, samarali namunalar soni esa eng katta.')],
            "Uch sahna: posterior sirti ustidagi zanjir, zanjir izi va uch xil taklif qadamini taqqoslash. Qadam o'lchamini o'zgartirib, qabul qilish ulushi va natija aniqligini kuzating."),
    model_tasks=["σϖ/ϖ = 0,05; 0,1; 0,2; 0,4 uchun MC mediana va o'rtacha qiymatni oddiy baho bilan solishtiring. Qaysi nisbiy xatodan boshlab 1/ϖ ishonchsiz?",
                 "MCMC modelida qadamni o'zgartirib, qabul qilish ulushi 0,2–0,5 oralig'ida bo'ladigan qiymatni toping.",
                 "Kuzatuv xatosi σ ni oshirib, a va b ning posterior kengligi qanday o'zgarishini yozing."],
    ai=dict(task="SI bilan Bayes yondashuvi va emcee dan foydalanish bo'yicha suhbat qiling, so'ng o'z kodingizni yozing va natijani tekshiring.",
            prompt="Men emcee yordamida chiziqli modelni (y = a·x + b) xatolari bo'lgan ma'lumotlarga moslamoqchiman. Tushuntir: (1) log_prior, log_likelihood va log_probability funksiyalari qanday yoziladi; (2) yuruvchilar soni va boshlang'ich nuqtalar qanday tanlanadi; (3) burn-in va avtokorrelyatsiya vaqtini qanday baholayman; (4) natijani eng kichik kvadratlar yechimi bilan qanday solishtiraman. Tayyor kod yozma — faqat tushuntir va 3 ta tekshiruv savoli ber."),
    mistakes=[("«Xatoliklar tarqalishi formulasi har doim to'g'ri.»", "U chiziqli yaqinlashish; katta nisbiy xatolarda Monte-Karlo yoki Bayes usuli kerak."),
              ("«Tizimli xatoni ko'p o'lchash bilan kamaytirish mumkin.»", "Ko'p o'lchash faqat tasodifiy xatoni kamaytiradi; tizimli xato kalibrlash va mustaqil usullar bilan aniqlanadi."),
              ("«MCMC zanjirining barcha nuqtalari posteriordan olingan.»", "Boshlang'ich qism (burn-in) tashlanadi va avtokorrelyatsiya hisobga olinadi."),
              ("«Qabul qilish ulushi 1 ga yaqin bo'lsa, zanjir yaxshi.»", "Bu qadam juda kichikligini va zanjir sekin aralashayotganini bildiradi."),
              ("«Prior tanlash natijaga ta'sir qilmaydi.»", "Ma'lumot kam bo'lganda prior muhim; uni asoslab, natijaga ta'sirini tekshirish kerak.")],
    quiz=[("Gauss taqsimotida μ ± σ oralig'iga qiymatlarning taxminan qancha ulushi tushadi?", ["68,3 %", "95,4 %", "50 %", "99,7 %"], "μ ± 2σ — 95,4 %, μ ± 3σ — 99,7 %."),
          ("Puasson taqsimotida o'rtacha λ bo'lsa, standart chetlanish qancha?", [r"\(\sqrt{\lambda}\)", r"\(\lambda\)", r"\(\lambda^{2}\)", r"\(1/\lambda\)"], "Fotonlar sonining shovqini."),
          ("Tortilgan o'rtachada og'irlik qanday tanlanadi?", [r"\(w_i=1/\sigma_i^{2}\)", r"\(w_i=\sigma_i\)", r"\(w_i=1\)", r"\(w_i=\sigma_i^{2}\)"], "Aniqroq o'lchov ko'proq hissa qo'shadi."),
          ("Bayes teoremasida p(θ|D) nima deb ataladi?", ["Posterior", "Prior", "Haqiqatga o'xshashlik", "Evidensiya"], "Ma'lumotdan keyingi bilim."),
          ("Monte-Karlo integrallash xatosi N ga qanday bog'liq?", [r"\(\propto1/\sqrt N\)", r"\(\propto1/N\)", r"\(\propto N\)", "bog'liq emas"], "O'lchamlar soniga bog'liq emas."),
          ("Metropolis algoritmida qabul qilish ehtimoli qaysi?", [r"\(\min(1,\ p(\theta')/p(\theta))\)", r"\(p(\theta')\)", r"\(1/2\)", r"\(\max(0,\ p(\theta)-p(\theta'))\)"], "Yaxshiroq nuqta har doim qabul qilinadi."),
          ("Burn-in nima?", ['Zanjirning posteriorga yetmagan boshi', 'Uzoq hisobda protsessor qizib ketishi', "Ma'lumotdan oldingi prior taqsimot", 'Zanjirning oxirgi, yakuniy qismi'], "Tahlildan chiqariladi."),
          ("Qaysi Python paketi astronomiyada ansambl MCMC sampleri sifatida mashhur?", ["emcee", "seaborn", "astroquery", "manim"], "Foreman-Mackey va boshq., 2013."),
          ("Gauss taqsimoti uchun σ va MAD orasidagi bog'lanish?", ["σ ≈ 1,4826·MAD", "σ = MAD", "σ ≈ 0,67·MAD", "σ = 2·MAD"], "Robust baho."),
          ("Nima uchun ϖ = 10 ± 4 mas uchun d = 1/ϖ yaxshi baho emas?", ['Nisbiy xato katta, taqsimot asimmetrik', "Parallaks hech qachon manfiy bo'la olmaydi", "d = 1/ϖ formulasi umuman noto'g'ri", "Bunday yulduz masofasini o'lchab bo'lmaydi"], "1/x nochiziqli funksiya.")],
    blitz=["Tasodifiy va tizimli xatoga bittadan misol keltiring.",
           "Nima uchun mediana o'rtachadan robust?",
           "Prior va posterior farqini oddiy tilda tushuntiring.",
           "Monte-Karlo usulida seed nima uchun kerak?",
           "MCMC zanjiri yaqinlashganini qanday bilamiz?",
           "emcee da «yuruvchilar» nima?"],
)

L14 = dict(
    n=14, tn=['TN2', 'TN3', 'TN7'], lit=[8, 11, 12], extra=['astroquery', 'adql', 'sdss', 'gaia23', 'exoarch', 'simbad'],
    goal="Katta astronomik obzorlar va arxivlar (SDSS, Gaia, NASA Exoplanet Archive, SIMBAD, VizieR, MAST) tuzilishini, Virtual observatoriya standartlarini (TAP, ADQL, VOTable) hamda Astroquery va SQL/ADQL so'rovlari yordamida ma'lumotlarni olish, filtrlash va takrorlanuvchan saqlashni o'rgatish.",
    outcomes=["asosiy astronomik arxivlar va ularning mazmunini taqqoslaydi;",
              "IVOA standartlari (TAP, ADQL, VOTable, Cone Search, SAMP) vazifalarini tushuntiradi;",
              "SELECT, WHERE, ORDER BY, GROUP BY, JOIN va geometrik ADQL funksiyalari bilan so'rov yozadi;",
              "Astroquery orqali SIMBAD, Gaia va NASA Exoplanet Archive'dan ma'lumot oladi va so'rovni hujjatlashtiradi."],
    plan=["Katta obzorlar va arxivlar: SDSS, Gaia, NASA Exoplanet Archive, SIMBAD, VizieR, MAST", "Virtual observatoriya: TAP, ADQL, VOTable, SAMP",
          "SQL va ADQL: SELECT, WHERE, ORDER BY, GROUP BY, JOIN, geometrik funksiyalar", "Astroquery: modullar va asinxron so'rovlar",
          "Takrorlanuvchanlik, iqtibos va ma'lumotlardan foydalanish odobi"],
    concepts=["arxiv", "katalog", "TAP", "ADQL", "VOTable", "Cone Search", "SAMP", "SELECT / WHERE / ORDER BY", "JOIN", "CONTAINS / CIRCLE", "asinxron so'rov", "Astroquery", "HEALPix", "ma'lumotlar relizi (DR)"],
    theory=r"""
<h3>14.1. Katta obzorlar va arxivlar</h3>
<p>Zamonaviy astronomiya ochiq arxivlarga tayanadi. <b>SDSS</b> (Sloan raqamli osmon obzori, 2000-yildan) — osmonning katta qismi uchun \(ugriz\) fotometriyasi va millionlab spektrlar; ma'lumotlar SkyServer va CasJobs orqali SQL bilan olinadi. <b>Gaia</b> (ESA) — 1,8 milliard yulduzning astrometriyasi va fotometriyasi; Gaia arxivi ADQL so'rovlarini qabul qiladi. <b>NASA Exoplanet Archive</b> — tasdiqlangan ekzoplanetalar parametrlari (<code>ps</code> va <code>pscomppars</code> jadvallari). <b>SIMBAD</b> — obyektlar nomlari, turlari va bibliografiyasi; <b>VizieR</b> — o'n minglab nashr etilgan kataloglar; <b>MAST</b> — Habbl, JWST, Kepler va TESS ma'lumotlari; <b>JPL Horizons</b> — Quyosh tizimi jismlari efemeridalari.</p>
<h3>14.2. Virtual observatoriya standartlari</h3>
<p>Xalqaro virtual observatoriya ittifoqi (IVOA) arxivlarning bir xil «tilda» ishlashini ta'minlaydi. <b>TAP</b> (Table Access Protocol) — jadvallarga so'rov yuborish protokoli; <b>ADQL</b> — osmon geometriyasi funksiyalari qo'shilgan SQL; <b>VOTable</b> — birliklar va metama'lumotlarni saqlovchi XML jadval formati; <b>Cone Search</b> — berilgan nuqta atrofidagi obyektlarni olish; <b>SAMP</b> — TOPCAT, Aladin, DS9 kabi dasturlar orasida ma'lumot almashish. Bu standartlar FAIR tamoyillariga (topiladigan, kirish mumkin, o'zaro mos, qayta foydalaniladigan) xizmat qiladi.</p>
<h3>14.3. SQL va ADQL so'rovlari</h3>
<p>So'rov tuzilishi: <code>SELECT</code> ustunlar <code>FROM</code> jadval <code>WHERE</code> shartlar <code>ORDER BY</code> saralash; ADQL'da natijalar soni <code>TOP N</code> bilan cheklanadi. Agregat funksiyalar (<code>COUNT</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>) <code>GROUP BY</code> bilan guruhlar bo'yicha statistika beradi; <code>JOIN</code> ikki jadvalni umumiy kalit bo'yicha birlashtiradi. Osmon geometriyasi: <code>1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 56.75, 24.12, 1.5))</code> — markaz atrofidagi 1,5° doira; <code>DISTANCE()</code> — burchak masofa. Yaxshi amaliyot: faqat kerakli ustunlarni so'rash, avval <code>TOP 10</code> bilan sinash, katta so'rovlarni asinxron rejimda yuborish va sifat shartlarini so'rovning o'zida berish.</p>
<p>Burchak masofa sferik geometriyada gaversinus formulasi bilan hisoblanadi (kichik burchaklarda ham aniq):</p>
$$\theta=2\arcsin\sqrt{\sin^{2}\frac{\Delta\delta}{2}+\cos\delta_1\cos\delta_2\sin^{2}\frac{\Delta\alpha}{2}}.$$
<p>Butun osmonni teng yuzali piksellarga bo'lish uchun HEALPix sxemasi ishlatiladi: \(N_{\text{piks}}=12\,N_{\text{side}}^{2}\); Gaia <code>source_id</code> raqami ham HEALPix indeksini o'z ichiga oladi.</p>
<h3>14.4. Astroquery</h3>
<p>Astroquery — Astropy'ga hamkor paket bo'lib, o'nlab arxivlarga yagona Python interfeysi beradi: <code>Simbad.query_object()</code>, <code>Vizier.query_region()</code>, <code>Gaia.launch_job_async(adql)</code>, <code>NasaExoplanetArchive.query_criteria()</code>, <code>Observations</code> (MAST), <code>Horizons</code>. Natija <code>astropy.table.Table</code> ko'rinishida qaytadi va <code>to_pandas()</code> bilan Pandas'ga o'tkaziladi. So'rovlar keshlanadi; xizmatlarga ortiqcha yuklama bermaslik uchun so'rovlar soni cheklanadi. Astroquery mavjud bo'lmasa, TAP xizmatiga to'g'ridan-to'g'ri HTTP so'rov yuborib, natijani CSV ko'rinishida olish mumkin.</p>
<h3>14.5. Takrorlanuvchanlik va iqtibos</h3>
<p>Ilmiy maqolada so'rov matni, so'rov sanasi, ma'lumotlar relizi (masalan, Gaia DR3) va arxivning tavsiya qilingan iqtibosi keltiriladi. Ma'lumot litsenziyasi (masalan, Gaia uchun CC BY-SA 3.0 IGO) va minnatdorchilik matnlariga rioya qilinadi. Shunda boshqa tadqiqotchi aynan shu tanlanmani qayta olishi mumkin.</p>
""",
    example=dict(
        title="Ishlangan misol: burchak masofa va ADQL so'rovi",
        cond=r"Betelgeyze (\(\alpha=88{,}7929^\circ\), \(\delta=+7{,}4071^\circ\)) va Rigel (\(\alpha=78{,}6345^\circ\), \(\delta=-8{,}2016^\circ\)) orasidagi burchak masofani toping. So'ng Pleyadalar markazidan 1° radiusdagi, parallaksi 6–9 mas bo'lgan Gaia yulduzlarini tanlovchi ADQL so'rovini yozing.",
        sol=r"""<p>Gaversinus formulasi: \(\Delta\delta=-15{,}609^\circ\), \(\Delta\alpha=-10{,}158^\circ\); \(\theta=2\arcsin\sqrt{\sin^{2}7{,}80^\circ+\cos7{,}41^\circ\cos8{,}20^\circ\sin^{2}5{,}08^\circ}\approx18{,}61^\circ\) (Astropy: 18,606°).</p>
<pre class="code"><code>SELECT source_id, ra, dec, parallax, pmra, pmdec, phot_g_mean_mag
FROM gaiadr3.gaia_source
WHERE 1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 56.75, 24.12, 1.0))
  AND parallax BETWEEN 6 AND 9
ORDER BY phot_g_mean_mag</code></pre>""",
        check="So'rovni avval TOP 10 bilan sinab ko'ring, so'ng asinxron rejimda to'liq bajaring."),
    code=dict(title="TAP va Astroquery bilan so'rovlar", net=True, src=r'''
import urllib.parse
import pandas as pd

# 1) NASA Exoplanet Archive TAP xizmati (qo'shimcha paket talab qilinmaydi)
adql = ("SELECT pl_name, hostname, pl_rade, pl_orbper, pl_eqt, sy_dist FROM pscomppars "
        "WHERE discoverymethod = 'Transit' AND pl_rade < 1.6 AND sy_dist < 50 ORDER BY sy_dist")
url = ("https://exoplanetarchive.ipac.caltech.edu/TAP/sync?"
       + urllib.parse.urlencode({"query": adql, "format": "csv"}))
df = pd.read_csv(url)
print(len(df), "ta sayyora"); print(df.head(5).to_string(index=False))

# 2) Astroquery (pip install astroquery): SIMBAD va Gaia
from astroquery.simbad import Simbad
print(Simbad.query_object("M45"))

from astroquery.gaia import Gaia
job = Gaia.launch_job_async("""
SELECT TOP 2000 source_id, ra, dec, parallax, pmra, pmdec, phot_g_mean_mag
FROM gaiadr3.gaia_source
WHERE 1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 56.75, 24.12, 1.0))
  AND parallax BETWEEN 6 AND 9
""")
gaia = job.get_results().to_pandas()
print(gaia[["parallax", "pmra", "pmdec"]].describe().loc[["count", "mean", "std"]])
'''),
    model_intro="Model uch sahnadan iborat: so'rov fazosi va ADQL matni, sayyorali yulduzlarning Quyosh atrofidagi 3D xaritasi hamda kashf usullarini taqqoslash. Konstruktor haqiqiy ADQL so'rovini yozadi va uni NASA Exoplanet Archive'dan olingan 700 ta sayyoralik namunada bajaradi.",
    tour=[({'s': 'sorov', 'm': '#1', 'r0': 0.8, 'r1': 1.6, 'lp': 2.6, 'ld': 3.7, 'y0': 2010, 'o': '#0', 'top': 12}, "Bu ADQL so'rov konstruktori. Hozirgi so'rov: tranzit usulida topilgan, radiusi Yer radiusining nol butun sakkizdan bir butun oltigacha bo'lgan sayyoralar, eng yaqinlari birinchi. Havorang nuqtalar shartga mos qatorlar, sariq sharlar natija."),
          ({'ld': 1.7}, "Masofani ellik parsek bilan cheklaymiz: binafsha tekislik fazoni kesdi va natijalar soni keskin kamaydi. Shart qo'shish WHERE bo'limida AND operatori bilan bajariladi."),
          ({'s': 'xarita', 'ld': 3.7, 'm': '#0'}, "Ikkinchi sahnada sayyorali yulduzlar haqiqiy koordinatalari va masofalari bo'yicha Quyosh atrofida joylashgan. Tranzit sayyoralarining zich dastasi Kepler teleskopi kuzatgan Lira va Oqqush yulduz turkumlari maydoni."),
          ({'s': 'sorov', 'r0': 8, 'r1': 25, 'o': '#4'}, "Endi radiusi sakkizdan katta, ya'ni Yupiterga o'xshash sayyoralarni eng issiqlaridan boshlab saralaymiz. Ular qisqa davr va katta radius burchagida to'planadi: bu issiq Yupiterlar."),
          ({'s': 'usullar'}, "Uchinchi sahnada kashf usullari taqqoslanadi: ustunlar yillar bo'yicha topilgan sayyoralar soni. Tranzit usuli qisqa davrli sayyoralarni, radial tezlik usuli esa yaqin yulduzlarning massiv sayyoralarini topadi. Bu tanlash effekti.")],
    model_tasks=["Konstruktorda Yerga o'xshash (0,8–1,6 R⊕), davri 400 sutkadan kichik sayyoralarni toping. Eng yaqin tizim qaysi?",
                 "Yaratilgan ADQL so'rovini nusxalab, kod misolidagi TAP manziliga to'liq arxivda yuboring va natijalar sonini solishtiring.",
                 "So'rovga GROUP BY discoverymethod va COUNT(*) qo'shib, har bir usul bo'yicha sayyoralar sonini hisoblaydigan ADQL yozing."],
    ai=dict(task="SI yordamida murakkab ADQL so'rovi tuzing, so'ng uni TOP 10 bilan sinab, har bir shartni o'zingiz tekshiring.",
            prompt="Gaia DR3 (gaiadr3.gaia_source) uchun ADQL so'rovi kerak: Quyoshdan 50 pk ichidagi (parallax > 20 mas), parallax_over_error > 10, ruwe < 1.4 bo'lgan va BP−RP rangi mavjud yulduzlar; ustunlar: source_id, ra, dec, parallax, phot_g_mean_mag, bp_rp. Mutlaq kattalikni so'rov ichida hisoblovchi ifoda qo'sh. Har bir shart nima uchun kerakligini izohla. So'rovni bajarishdan oldin nimalarni tekshirishim kerakligini ayt."),
    mistakes=[("«SELECT * — eng qulay so'rov.»", "Katta jadvallarda barcha ustunlarni olish sekin va ortiqcha; faqat kerakli ustunlarni so'rang."),
              ("«Burchak masofani Δα va Δδ dan Pifagor bilan topish mumkin.»", "Sferada cos δ ko'paytuvchi va sferik formula kerak; aks holda qutblar yaqinida katta xato."),
              ("«ADQL — oddiy SQL, geometriya yo'q.»", "ADQL'da POINT, CIRCLE, CONTAINS, DISTANCE kabi osmon geometriyasi funksiyalari bor."),
              ("«Arxivdan olingan ma'lumot o'zgarmaydi, so'rovni saqlash shart emas.»", "Arxivlar yangilanadi; so'rov matni, sana va relizni saqlash takrorlanuvchanlik uchun zarur."),
              ("«Astroquery ishlamasa, ma'lumot olib bo'lmaydi.»", "TAP xizmatiga to'g'ridan-to'g'ri HTTP so'rov yuborish yoki VizieR ko'zgularidan foydalanish mumkin.")],
    quiz=[("ADQL nima?", ['Osmon geometriyali SQL tili', 'Astronomik tasvirlar uchun grafik format', 'Teleskoplarni masofadan boshqarish tili', 'FITS sarlavhasidagi kalitlar standarti'], "IVOA standarti."),
          ("TAP protokoli nimaga xizmat qiladi?", ["Arxiv jadvallariga so'rov yuborishga", 'FITS tasvirlarini siqishga', "Teleskopni yo'naltirishga", 'Dastur kodini avtomatik sinashga'], "Table Access Protocol."),
          ("Berilgan nuqta atrofidagi doirada tanlash uchun qaysi ADQL ifodasi ishlatiladi?", ["CONTAINS(POINT(...), CIRCLE(...))", 'WHERE ra BETWEEN ... AND dec', 'GROUP BY CIRCLE(ra, dec, r)', 'ORDER BY DISTANCE(POINT(...))'], "1 = CONTAINS(...) sharti."),
          ("Natijalar sonini ADQL'da cheklovchi kalit so'z qaysi?", ["TOP", "MAX", "LIMIT ONLY", "COUNT"], "SELECT TOP 100 ..."),
          ("Ekzoplanetalar parametrlarining kompozit (har sayyora uchun bitta qator) jadvali qaysi?", ["pscomppars", "gaia_source", "PhotoObj", "basic"], "NASA Exoplanet Archive."),
          ("VOTable formati nima?", ["Metama'lumotli XML jadval formati", 'Astronomik video yozuvlar formati', 'Jadvallar uchun Python kutubxonasi', 'ADQL dagi agregat SQL funksiyasi'], "Birliklar va ustun tavsiflari saqlanadi."),
          ("Ikki jadvalni umumiy kalit bo'yicha birlashtiruvchi SQL operatori?", ["JOIN", "UNION", "ORDER BY", "HAVING"], "Masalan, source_id bo'yicha."),
          ("HEALPix sxemasida piksellar soni qanday?", [r"\(12N_{\text{side}}^{2}\)", r"\(4\pi N_{\text{side}}\)", r"\(N_{\text{side}}^{3}\)", r"\(360\cdot180\)"], "Teng yuzali piksellar."),
          ("Astroquery'da SIMBAD dan obyekt haqida ma'lumot olish funksiyasi?", ["Simbad.query_object()", "Simbad.download_all()", "Gaia.query_object_async(name)", "Vizier.sql()"], "Obyekt nomi bo'yicha."),
          ("Ilmiy ishda arxiv ma'lumotini ishlatganda nimalar ko'rsatiladi?", ["So'rov matni, sana, reliz va arxiv iqtibosi", "Faqat jadval nomi va ustunlar ro'yxati", 'Hech narsa: arxiv ochiq, iqtibos shart emas', 'Kompyuter turi va operatsion tizim'], "Takrorlanuvchanlik va mualliflik huquqi.")],
    blitz=["SDSS va Gaia ma'lumotlarining asosiy farqi nimada?",
           "Nima uchun katta so'rovlar asinxron rejimda yuboriladi?",
           "Cone Search qanday ishlaydi?",
           "TOPCAT dasturi bilan nimalar qilish mumkin?",
           "FAIR tamoyillarini sanab bering.",
           "Gaia source_id raqamida qanday ma'lumot yashiringan?"],
)

L15 = dict(
    n=15, tn=['TN6', 'TN1', 'TN5'], lit=[3, 7, 12], extra=['amdahl', 'springel', 'lsst', 'barnes'],
    goal="Astronomiyada yuqori unumdorlikli hisoblashning o'rni, superkompyuterlar arxitekturasi, parallel va taqsimlangan hisoblash paradigmalari, masshtablash qonunlari hamda kelajak texnologiyalari (SI, bulutli platformalar, kvant hisoblash) istiqbollarini o'rgatish.",
    outcomes=["superkompyuterlar unumdorligi (FLOPS), arxitekturasi va astrofizik qo'llanilishini tushuntiradi;",
              "umumiy va taqsimlangan xotirali parallellik (OpenMP, MPI, GPU) hamda Python vositalarini (multiprocessing, Numba, Dask, mpi4py) farqlaydi;",
              "Amdal va Gustafson qonunlari bo'yicha tezlanish va samaradorlikni baholaydi;",
              "katta ma'lumotlar davrida takrorlanuvchanlik, ochiq fan va SI dan mas'uliyatli foydalanish tamoyillarini asoslaydi."],
    plan=["Superkompyuterlar: FLOPS, TOP500, ekzaskeyl, arxitektura", "Parallellik: OpenMP, MPI, GPU; Python vositalari",
          "Masshtablash: Amdal va Gustafson qonunlari, kuchli va kuchsiz masshtablash", "Taqsimlangan va bulutli hisoblash, ko'ngilli hisoblash",
          "Kelajak texnologiyalari: SI, poydevor modellar, kvant hisoblash, «yashil» hisoblash"],
    concepts=["FLOPS", "ekzaskeyl", "TOP500", "tugun (node)", "GPU", "OpenMP", "MPI", "domen dekompozitsiyasi", "Amdal qonuni", "Gustafson qonuni", "kuchli / kuchsiz masshtablash", "Dask", "Numba", "bulutli platforma", "konteyner"],
    theory=r"""
<h3>15.1. Superkompyuterlar</h3>
<p>Hisoblash quvvati sekundiga bajariladigan suzuvchi nuqtali amallar — <b>FLOPS</b> bilan o'lchanadi. Dunyodagi eng kuchli tizimlar TOP500 ro'yxatida qayd etiladi. 2022-yilda Frontier (AQSh) birinchi bo'lib ekzaskeyl darajasidan (\(10^{18}\) FLOPS) o'tdi; 2024-yilda El Capitan (~1,7 EFLOPS) ro'yxat boshiga chiqdi, 2025-yilda Yevropaning birinchi ekzaskeyl kompyuteri JUPITER ishga tushirildi. Superkompyuter minglab <b>tugunlar</b>dan (har birida CPU va ko'pincha GPU) iborat bo'lib, ular yuqori tezlikli tarmoq bilan bog'langan va parallel fayl tizimidan foydalanadi; vazifalar navbatga SLURM kabi rejalashtiruvchi orqali qo'yiladi. Astrofizikada ular kosmologik simulyatsiyalar (Millennium, IllustrisTNG, EAGLE — milliardlab zarra va gidrodinamika), yulduzlar evolyutsiyasi, gravitatsion to'lqinlar manbalari modellari va katta obzorlarni qayta ishlash uchun ishlatiladi.</p>
<h3>15.2. Parallel hisoblash</h3>
<p><b>Umumiy xotirali</b> parallellikda bir tugundagi yadrolar umumiy xotiradan foydalanadi (OpenMP, oqimlar). <b>Taqsimlangan xotirali</b> parallellikda jarayonlar xabar almashadi — <b>MPI</b> standarti; masala odatda fazoviy sohalarga bo'linadi (domen dekompozitsiyasi). <b>GPU</b>lar minglab sodda yadrolar bilan bir xil amallarni ko'p ma'lumotda bajaradi (CUDA, CuPy, JAX). Python vositalari: <code>multiprocessing</code> va <code>concurrent.futures</code> (bitta kompyuterda jarayonlar), <b>Numba</b> (<code>@njit</code> bilan JIT-kompilyatsiya, <code>prange</code> parallel tsikllari), <b>Dask</b> (xotiraga sig'maydigan massivlar va jadvallar, klasterda taqsimlangan hisob), <b>mpi4py</b> (MPI). Ko'p astronomik vazifalar «tabiiy parallel»: millionta yorug'lik egri chizig'ini mustaqil tahlil qilish bir-biriga bog'liq emas.</p>
<h3>15.3. Masshtablash qonunlari</h3>
<p>Dasturning \(p\) ulushi parallellashsa va masala hajmi o'zgarmas bo'lsa, \(N\) protsessordagi tezlanish <b>Amdal qonuni</b> bilan chegaralangan:</p>
$$S(N)=\frac{1}{(1-p)+p/N},\qquad S_{\max}=\frac{1}{1-p},\qquad E=\frac{S}{N}.$$
<p>Masalan, \(p=0{,}95\) da hatto cheksiz protsessorlar ham 20 martadan ortiq tezlanish bermaydi. Agar masala hajmi protsessorlar soni bilan birga o'ssa, <b>Gustafson qonuni</b> amal qiladi: \(S=(1-p)+pN\). Birinchi holat <b>kuchli masshtablash</b>, ikkinchisi <b>kuchsiz masshtablash</b> deyiladi. Real tizimlarda aloqa (kommunikatsiya) va yuklamaning notekis taqsimlanishi qo'shimcha yo'qotish beradi. Eng katta yutuq ko'pincha algoritmdan keladi: N-jism masalasida \(O(N^{2})\) dan \(O(N\log N)\) ga o'tish bir million zarra uchun hisobni o'n minglab marta kamaytiradi.</p>
<h3>15.4. Taqsimlangan va bulutli hisoblash</h3>
<p>Katta ma'lumotlar davrida «kodni ma'lumot yoniga olib borish» tamoyili ustun: Rubin Science Platform, ESA Datalabs kabi ilmiy platformalar foydalanuvchiga arxiv yonidagi hisoblash resursini beradi. Bulutli hisoblash (AWS, Google Cloud) zarur paytda minglab yadrolarni ijaraga olish imkonini beradi. Ko'ngilli hisoblash (BOINC, Einstein@Home) millionlab shaxsiy kompyuterlar kuchini birlashtirib, yangi pulsarlar topishga hissa qo'shgan. Takrorlanuvchanlik uchun dasturiy muhit konteynerlarga (Docker, Apptainer) joylanadi.</p>
<h3>15.5. Kelajak texnologiyalari</h3>
<p>Rubin observatoriyasining LSST obzori har kecha ~20 TB ma'lumot va millionlab ogohlantirishlar, SKA esa yiliga yuzlab petabayt ma'lumot beradi — ularni faqat avtomatlashtirilgan konveyerlar va ML qayta ishlay oladi. Astronomiya uchun «poydevor» SI modellari (spektr va tasvirlarning universal ko'rinishlari), katta til modellariga asoslangan tahlil agentlari rivojlanmoqda, lekin ularning natijalari mustaqil tekshiruvni talab qiladi. Kvant hisoblash ba'zi optimallashtirish va simulyatsiya masalalari uchun istiqbolli, ammo hozircha amaliy astronomiyada cheklangan. Hisoblashning energiya xarajati va uglerod izi ham e'tiborga olinmoqda («yashil» hisoblash). Kelajak astronomi uchun dasturlash, statistika, parallel hisoblash, ML va ilmiy etika ko'nikmalari birdek zarur.</p>
""",
    example=dict(
        title="Ishlangan misol: Amdal qonuni va algoritm tanlash",
        cond=r"Dasturning 95 % qismi parallellashadi. 64 protsessorda tezlanish va samaradorlik qancha? Maksimal tezlanish va samaradorlik 50 % ga tushadigan protsessorlar soni-chi? \(10^{6}\) zarrali N-jism masalasida to'g'ridan-to'g'ri yig'indi va daraxt usuli amallarini solishtiring.",
        sol=r"""<p>\(S(64)=1/(0{,}05+0{,}95/64)=1/0{,}06484\approx15{,}4\); \(E=15{,}4/64\approx24\,\%\). \(S_{\max}=1/0{,}05=20\). \(E=0{,}5\) uchun \(N=(2-p)/(1-p)=21\).</p>
<p>Gustafson bo'yicha (masala o'sganda) \(S=0{,}05+0{,}95\cdot64\approx60{,}9\).</p>
<p>N-jism: \(N^{2}/2=5\cdot10^{11}\) juftlik va \(N\log_2N\approx2\cdot10^{7}\) — daraxt usuli taxminan 25 000 marta kamroq amal bajaradi.</p>""",
        check="Ketma-ket qismni 5 % dan 1 % ga kamaytirish chegarani 20 dan 100 gacha oshiradi."),
    code=dict(title="jarayonlar bilan parallel Monte-Karlo va masshtablash", src=r'''
import time
import numpy as np
from concurrent.futures import ProcessPoolExecutor

def mc_pi(n, seed, chunk=1_000_000):               # Monte-Karlo bilan π ni baholash
    rng = np.random.default_rng(seed); hit = 0
    for k in range(0, n, chunk):
        m = min(chunk, n - k)
        x, y = rng.random(m), rng.random(m)
        hit += np.count_nonzero(x * x + y * y < 1)
    return 4 * hit / n

if __name__ == "__main__":                          # Windows/Jupyter da funksiyani alohida .py faylga qo'ying
    N, P = 20_000_000, 4                            # kichik masalada jarayon yaratish xarajati foydadan katta bo'lishi mumkin
    t = time.perf_counter(); pi1 = mc_pi(N, 0); t1 = time.perf_counter() - t
    t = time.perf_counter()
    with ProcessPoolExecutor(P) as ex:
        pis = list(ex.map(mc_pi, [N // P] * P, range(1, P + 1)))
    t2 = time.perf_counter() - t
    print(f"1 jarayon: π ≈ {pi1:.5f} ({t1:.2f} s) | {P} jarayon: π ≈ {np.mean(pis):.5f} ({t2:.2f} s), tezlanish ≈ {t1 / t2:.1f}×")
    p = 0.95
    for n in (1, 4, 16, 64, 256, 1024):
        print(f"N = {n:4d}: Amdal S = {1 / ((1 - p) + p / n):5.2f}, Gustafson S = {(1 - p) + p * n:7.1f}")
''', out='''1 jarayon: π ≈ 3.14175 (…) | 4 jarayon: π ≈ 3.14173 (…), tezlanish kompyuter va OS ga bog'liq
N =    1: Amdal S =  1.00, Gustafson S =     1.0
N =    4: Amdal S =  3.48, Gustafson S =     3.8
N =   16: Amdal S =  9.14, Gustafson S =    15.2
N =   64: Amdal S = 15.42, Gustafson S =    60.8
N =  256: Amdal S = 18.62, Gustafson S =   243.2
N = 1024: Amdal S = 19.64, Gustafson S =   972.8'''),
    model_intro="Model uch sahnadan iborat: klaster yadrolarining vaqt diagrammasi, Amdal sirti hamda Amdal, aloqali Amdal va Gustafson modellarini taqqoslash. Parallel ulush, protsessorlar soni va aloqa xarajatini o'zgartirib, tezlanishni kuzating.",
    tour=[({'s': 'klaster', 'p': 0.95, 'lN': 6, 'c': 0.002}, "Bu oltmish to'rt yadroli klaster. Har bir ustun bitta yadroning ish vaqti: qizil qism faqat bitta yadroda bajariladigan ketma-ket kod, havorang parallel ish, binafsha yadrolararo aloqa. Ketma-ket qism vaqtida qolgan yadrolar bo'sh turadi."),
          ({'s': 'sirt'}, "Ikkinchi sahnada Amdal qonunining sirti: tezlanish protsessorlar soni va parallel ulushga bog'liq. Dasturning to'qson besh foizi parallellashadi: oltmish to'rt protsessorda tezlanish taxminan o'n besh, maksimal chegara esa yigirma."),
          ({'p': 0.99}, "Parallel ulushni to'qson to'qqiz foizga oshirsak, chegara yuzga ko'tariladi. Ketma-ket qismni kamaytirish eng samarali optimallashtirishdir."),
          ({'s': 'taqqoslash', 'lN': 12, 'c': 0.01}, "Uchinchi sahnada uch model taqqoslanadi. To'rt ming to'qson olti protsessorda aloqa xarajati bilan tezlanish hatto pasayadi: qo'shimcha protsessorlar hisobni sekinlashtiradi. Gustafson qonuni esa masala hajmi o'sganda tezlanish deyarli chiziqli bo'lishini ko'rsatadi.")],
    model_tasks=["p = 0,9; 0,95; 0,99 uchun S(64) va S_max ni jadvalga yozing va xulosa chiqaring.",
                 "Aloqa xarajati c = 0,005 bo'lganda tezlanish maksimal bo'ladigan N ni grafikdan aniqlang.",
                 "O'z kompyuteringizda kod misolini 1, 2, 4, 8 jarayon bilan bajarib, haqiqiy tezlanishni Amdal egri chizig'i bilan solishtiring va p ni baholang."],
    ai=dict(task="SI bilan katta astronomik hisobni (masalan, 10⁶ yorug'lik egri chizig'ini BLS bilan tahlil qilish) parallellashtirish rejasini tuzing va uning cheklovlarini tanqidiy baholang.",
            prompt="Menda 10⁶ ta TESS yorug'lik egri chizig'i bor, har birini BLS bilan tahlil qilish ~2 s oladi. 64 yadroli klaster mavjud. Parallellashtirish rejasini tuz: (1) qaysi vosita (multiprocessing, Dask, mpi4py, SLURM massivlari) qulay va nima uchun; (2) kutilayotgan vaqt va Amdal bo'yicha cheklovlar; (3) kirish-chiqish (I/O) va xotira muammolari; (4) natijalarni takrorlanuvchan saqlash. Raqamli baholaringni qanday hisoblaganingni ko'rsat."),
    mistakes=[("«Protsessorlar sonini ikki marta oshirsa, dastur ikki marta tezlashadi.»", "Ketma-ket qism va aloqa xarajati tezlanishni chegaralaydi (Amdal qonuni)."),
              ("«GPU har qanday dasturni tezlashtiradi.»", "GPU bir xil amallarni ko'p ma'lumotda bajarishga mos; tarmoqlanuvchi, ketma-ket kod uchun foyda kam."),
              ("«Parallellashtirish algoritmni yaxshilashdan muhimroq.»", "Ko'pincha algoritm murakkabligini kamaytirish (O(N²) → O(N log N)) ancha katta yutuq beradi."),
              ("«Python parallel hisoblashga yaroqsiz.»", "NumPy, Numba, Dask, mpi4py va GPU kutubxonalari Python'da yuqori unumdorlik beradi."),
              ("«Bulutda hisoblash bepul va cheksiz.»", "Bulut resurslari pullik, energiya xarajati bor; hisobni rejalashtirish va optimallashtirish kerak.")],
    quiz=[("Amdal qonuni bo'yicha p = 0,9 bo'lsa, maksimal tezlanish qancha?", ["10", "9", "90", "cheksiz"], r"\(S_{\max}=1/(1-p)\)."),
          ("Ekzaskeyl hisoblash qancha FLOPS ga mos keladi?", [r"\(10^{18}\)", r"\(10^{15}\)", r"\(10^{12}\)", r"\(10^{21}\)"], "Ekza = 10¹⁸."),
          ("Taqsimlangan xotirali parallel dasturlash standarti qaysi?", ["MPI", "OpenGL", "HTML", "JSON"], "Message Passing Interface."),
          ("Gustafson qonuni qaysi holatni ifodalaydi?", ["Masala protsessorlar bilan o'sganda", "Masala hajmi o'zgarmas bo'lganda", 'Faqat bitta protsessorli kompyuterda', 'Faqat GPU va CUDA dasturlari uchun'], "Kuchsiz masshtablash."),
          ("Python'da JIT-kompilyatsiya qiluvchi paket qaysi?", ["Numba", "Pandas", "Seaborn", "Astroquery"], "@njit dekoratori."),
          ("Dask kutubxonasining asosiy afzalligi?", ["Xotiraga sig'maydigan ma'lumotni parallel ishlash", 'Interaktiv ilmiy grafiklarni chizish va saqlash', "FITS fayllarni o'qish va sarlavhalarni tahrirlash", "Osmon koordinatalarini tizimlar orasida o'tkazish"], "Massiv va DataFrame interfeyslari."),
          ("Parallel samaradorlik qanday ta'riflanadi?", ["E = S/N", "E = N/S", "E = S·N", "E = 1 − p"], "Protsessor boshiga tezlanish."),
          ("«Kodni ma'lumot yoniga olib borish» tamoyiliga misol?", ['Arxiv yonidagi platformada (Rubin) hisoblash', "Barcha ma'lumotni noutbukka yuklab olish", "Ma'lumotni qog'ozga chop etish", "Faqat SQL so'rovlari bilan ishlash, Python'siz"], "Katta hajmni ko'chirish o'rniga."),
          ("Konteynerlar (Docker) nima uchun ishlatiladi?", ["Dasturiy muhitni takrorlanuvchan qilish uchun", "Ma'lumotlarni shifrlab, himoyalash uchun", 'Videokarta (GPU) tezligini oshirish uchun', 'Arxivlarga internet ulanishini tezlatish uchun'], "Bir xil muhit istalgan joyda."),
          ("Bir million zarra uchun daraxt usuli to'g'ridan-to'g'ri yig'indidan taxminan necha marta kam amal bajaradi?", ["~10⁴ marta", "2 marta", "10 marta", "Farq yo'q"], r"\(5\cdot10^{11}/2\cdot10^{7}\approx2{,}5\cdot10^{4}\).")],
    blitz=["Superkompyuter oddiy kompyuterdan nimasi bilan farq qiladi?",
           "Kuchli va kuchsiz masshtablash farqi nimada?",
           "Qaysi astronomik vazifalar «tabiiy parallel»?",
           "GPU qaysi masalalarda samarali?",
           "LSST obzori qanday hisoblash muammolarini keltirib chiqaradi?",
           "SI agentlaridan ilmiy tahlilda foydalanishning xavflari qanday?"],
)

LECTURES_C = [L11, L12, L13, L14, L15]
