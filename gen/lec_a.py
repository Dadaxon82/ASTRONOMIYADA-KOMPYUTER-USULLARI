"""M1–M5 ma'ruzalari mazmuni."""

L1 = dict(
    n=1, tn=['TN1', 'TN2', 'TN7'], lit=[2, 3, 8, 9, 11, 12], extra=['vdp', 'numpy', 'carpentries'],
    goal="Zamonaviy astronomiyada hisoblash usullari va axborot texnologiyalarining (shu jumladan sun'iy intellektning) o'rnini tushuntirish, Python ilmiy hisoblash muhitini o'rnatish va suzuvchi nuqtali arifmetikadagi xatolik manbalarini tahlil qilishni o'rgatish.",
    outcomes=[
        "astronomiyada nazariya, kuzatuv va kompyuter modellashtirish o'rtasidagi bog'liqlikni misollar bilan tushuntiradi;",
        "Anaconda/Miniconda, Jupyter yoki Google Colab muhitini sozlaydi, virtual muhit yaratadi va paket versiyalarini qayd etadi;",
        "NumPy, SciPy, Astropy, Pandas va Matplotlib kutubxonalarining vazifalarini farqlaydi;",
        "IEEE 754 standartidagi sonlar, mashina epsiloni, yaxlitlash va kesish xatolarini baholaydi.",
    ],
    plan=["Astronomiyada hisoblashning o'rni: kuzatuv, nazariya, simulyatsiya va ma'lumotlar",
          "Zamonaviy AT va sun'iy intellekt: imkoniyatlar va cheklovlar",
          "Python ilmiy ekotizimi; conda, pip, Jupyter va Colab",
          "Suzuvchi nuqtali arifmetika va mashina epsiloni",
          "Xatolik turlari: yaxlitlash, kesish va sonli beqarorlik"],
    concepts=["ilmiy hisoblash", r"algoritm murakkabligi \(O(N)\)", "virtual muhit", "Jupyter daftari", "IEEE 754", r"mashina epsiloni \(\varepsilon\)", "yaxlitlash xatosi", "kesish xatosi", "vektorlashtirish", "takrorlanuvchanlik"],
    theory=r"""
<h3>1.1. Astronomiya — ma'lumotlarga boy fan</h3>
<p>Zamonaviy astronomiyada kashfiyotlar teleskop, nazariya va kompyuter hamkorligida tug'iladi. Gaia kosmik observatoriyasining uchinchi relizi (Gaia DR3, 2022) 1,8 milliarddan ortiq manbaning o'rni, parallaksi va yorqinligini o'z ichiga oladi. Rubin observatoriyasining LSST obzori har kecha taxminan 20 TB ma'lumot to'playdi, SKA radioteleskoplari esa yiliga yuzlab petabayt ma'lumot ishlab chiqarishi kutilmoqda. Bunday hajmni qo'lda qayta ishlab bo'lmaydi: ma'lumotlarni yig'ish, tozalash, modellashtirish va statistik xulosa chiqarish dasturlar orqali bajariladi.</p>
<p>Ilm-fan tarixida to'rtta usul (paradigma) ajratiladi: kuzatuv va tajriba, nazariya, kompyuter simulyatsiyasi hamda katta ma'lumotlarga asoslangan kashfiyot. Masalan, galaktikalar to'qnashuvini laboratoriyada takrorlab bo'lmaydi, lekin N-jism simulyatsiyasi uni milliard yillar davomida «ko'rsatadi»; ekzoplanetalarning aksariyati esa millionlab yorug'lik egri chiziqlarini avtomatik tahlil qilish orqali topilgan.</p>
<h3>1.2. Zamonaviy axborot texnologiyalari va sun'iy intellekt</h3>
<p>Mashinali o'qitish (ML) galaktikalarni tasniflash, o'zgaruvchan yulduzlar va tranzientlarni aniqlash, fotometrik qizil siljishni baholashda keng qo'llaniladi. Katta til modellari (LLM) — ChatGPT, Claude, Gemini kabi generativ SI tizimlari — kod yozish, xatolarni tushuntirish va hujjatlarni o'qishda yordamchi bo'la oladi. Biroq ular ishonchli ko'rinadigan, lekin noto'g'ri javob («gallyutsinatsiya») berishi mumkin. Shuning uchun ilmiy ishda quyidagi qoida amal qiladi: <b>SI — yordamchi, natija uchun javobgar — tadqiqotchi</b>. SI taklif qilgan har bir formula birliklar bo'yicha, har bir kod esa oddiy test va limit holatlar bilan tekshiriladi.</p>
<h3>1.3. Python ilmiy ekotizimi</h3>
<p>Python ochiq, o'qilishi oson va astronomiya hamjamiyatida standartga aylangan til. Uning kuchi — kutubxonalar ekotizimida:</p>
<ul>
<li><b>NumPy</b> — ko'p o'lchamli massivlar va vektorlashtirilgan hisoblar;</li>
<li><b>SciPy</b> — integrallash, differensial tenglamalar, optimallashtirish, interpolyatsiya, signal va statistika;</li>
<li><b>Pandas</b> — jadval ko'rinishidagi kataloglar bilan ishlash;</li>
<li><b>Matplotlib</b> va <b>Seaborn</b> — ilmiy grafiklar;</li>
<li><b>Astropy</b> — fizik birliklar, koordinatalar, vaqt shkalalari, FITS fayllar, kosmologiya;</li>
<li><b>Astroquery</b>, <b>scikit-learn</b>, <b>emcee</b> — arxivlarga so'rov, mashinali o'qitish va MCMC.</li>
</ul>
<p>Muhitni o'rnatishning ikki qulay yo'li bor. Birinchisi — <b>Miniconda</b> yoki Anaconda: alohida virtual muhit yaratiladi va kerakli paketlar o'rnatiladi. Ikkinchisi — <b>Google Colab</b>: brauzerda ishlaydigan bepul Jupyter muhiti, o'rnatish talab qilinmaydi. Ilmiy natija takrorlanuvchan bo'lishi uchun Python va paketlar versiyalari, ma'lumot manbasi va tasodifiy sonlar generatorining boshlang'ich qiymati (seed) albatta qayd etiladi.</p>
<h3>1.4. Suzuvchi nuqtali sonlar va mashina epsiloni</h3>
<p>Kompyuter haqiqiy sonlarni IEEE 754 standarti bo'yicha cheklangan ikkilik razryadlarda saqlaydi. Ikkilangan aniqlikdagi <code>float64</code> sonida 1 ta ishora, 11 ta tartib va 52 ta mantissa biti bor: bu 15–16 ta o'nli raqam aniqligini va taxminan \(10^{-308}\) dan \(10^{308}\) gacha diapazonni beradi. 1 va undan keyingi eng yaqin float soni orasidagi masofa mashina epsiloni deyiladi (1 ga qo'shilganda natijani o'zgartiradigan eng kichik son esa taxminan \(\varepsilon/2\)):</p>
$$\varepsilon_{\text{mash}} = 2^{-52} \approx 2{,}22\cdot 10^{-16}\quad(\text{float64}),\qquad \varepsilon_{\text{mash}} = 2^{-23}\approx 1{,}19\cdot10^{-7}\quad(\text{float32}).$$
<p>O'nli kasr 0,1 ikkilik sanoqda cheksiz davriy kasr bo'lgani uchun aniq saqlanmaydi, shu sababli Python'da <code>0.1 + 0.2 == 0.3</code> ifodasi yolg'on qiymat beradi. Haqiqiy sonlarni solishtirishda <code>np.isclose</code> kabi nisbiy xatoga asoslangan funksiyalardan foydalaniladi. Astronomiyada juda katta va juda kichik sonlar uchrashadi (Quyosh massasi \(1{,}989\cdot10^{30}\) kg, gravitatsiya doimiysi \(6{,}674\cdot10^{-11}\) m³·kg⁻¹·s⁻²), shuning uchun toshib ketish va yo'qolib ketishdan saqlanish uchun astronomik birliklar (a.b., yil, M☉), logarifmlar yoki <code>astropy.units</code> ishlatiladi.</p>
<h3>1.5. Xatolik turlari va sonli hosila</h3>
<p>Sonli natijaning xatosi ikki asosiy manbadan kelib chiqadi. <b>Yaxlitlash xatosi</b> sonlarni cheklangan razryadda saqlashdan, <b>kesish xatosi</b> esa cheksiz jarayonni (masalan, Teylor qatorini) chekli ifoda bilan almashtirishdan paydo bo'ladi. Buni sonli hosila misolida ko'raylik. Oldinga ayirma formulasi uchun:</p>
$$f'(x)\approx\frac{f(x+h)-f(x)}{h},\qquad E(h)\approx\frac{h}{2}\,|f''(x)|+\frac{2\,\varepsilon\,|f(x)|}{h}.$$
<p>Birinchi had qadam kichrayganda kamayadi, ikkinchisi esa ortadi: juda yaqin ikki sonni ayirganda qimmatli raqamlar yo'qoladi (katastrofik yo'qotish). Ikkala hadni tenglashtirib, optimal qadamni topamiz: \(h_{\text{opt}}\sim\sqrt{\varepsilon}\approx10^{-8}\). Markaziy ayirma aniqroq — uning kesish xatosi qadam kvadratiga proporsional:</p>
$$f'(x)\approx\frac{f(x+h)-f(x-h)}{2h},\qquad E(h)\approx\frac{h^{2}}{6}\,|f'''(x)|+\frac{\varepsilon\,|f(x)|}{h},\qquad h_{\text{opt}}\sim\varepsilon^{1/3}\approx 6\cdot10^{-6}.$$
<p>Xulosa: «qadam qancha kichik bo'lsa, shuncha aniq» degan fikr noto'g'ri. Har bir sonli usulning tartibi (xato qadamning qaysi darajasiga proporsionalligi) va barqarorligi tahlil qilinadi.</p>
<h3>1.6. Algoritm murakkabligi va vektorlashtirish</h3>
<p>Algoritmning bajarilish vaqti kirish hajmi \(N\) ga qanday bog'liqligi «katta O» belgisi bilan yoziladi: bir martalik o'tish \(O(N)\), juft-juft taqqoslash \(O(N^{2})\), saralash \(O(N\log N)\). Bir million yulduz uchun \(O(N^{2})\) algoritm \(5\cdot10^{11}\) juftlikni ko'rib chiqadi, shuning uchun algoritm tanlash kompyuter tezligidan ham muhimroq. Python'dagi oddiy <code>for</code> tsikllari sekin; NumPy esa butun massiv ustidagi amalni kompilyatsiya qilingan C kodida bajaradi. Bu vektorlashtirish deyiladi va odatda o'n–yuz barobar tezlik beradi.</p>
""",
    example=dict(
        title="Ishlangan misol: sinus hosilasini sonli hisoblash",
        cond=r"\(f(x)=\sin x\) funksiyasining \(x_0=1\) nuqtadagi hosilasini oldinga va markaziy ayirmalar bilan \(h=10^{-2},\,10^{-5},\,10^{-8},\,10^{-11}\) qadamlarda hisoblang va aniq qiymat \(\cos 1\) bilan solishtiring. Qaysi qadam eng yaxshi natija beradi?",
        sol=r"""<p>Aniq qiymat \(\cos 1 = 0{,}540302\ldots\). Kodni bajarib (pastga qarang) quyidagi absolyut xatolarni olamiz:</p>
<div class="tw"><table class="t"><thead><tr><th>h</th><th>oldinga ayirma</th><th>markaziy ayirma</th></tr></thead><tbody>
<tr><td>10⁻²</td><td>4,22·10⁻³</td><td>9,00·10⁻⁶</td></tr><tr><td>10⁻⁵</td><td>4,21·10⁻⁶</td><td>1,11·10⁻¹¹</td></tr>
<tr><td>10⁻⁸</td><td>2,97·10⁻⁹</td><td>2,58·10⁻⁹</td></tr><tr><td>10⁻¹¹</td><td>1,17·10⁻⁶</td><td>1,17·10⁻⁶</td></tr></tbody></table></div>
<p>Oldinga ayirma \(h\approx10^{-8}\) da eng aniq (\(\sqrt{\varepsilon}\) bilan mos), markaziy ayirma esa \(h\approx10^{-5}\) da — o'n bir xonali aniqlik beradi. \(h=10^{-11}\) da ikkala usul ham yaxlitlash xatosi tufayli yomonlashadi: yaxlitlash xatosining yuqori chegarasi \(\varepsilon/h\approx2\cdot10^{-5}\).</p>""",
        check=r"Kesish xatosi bahosi: \(h=10^{-2}\) da \(\tfrac{h}{2}|\sin 1|\approx4{,}2\cdot10^{-3}\) — jadvaldagi qiymatga mos."),
    code=dict(title="muhitni tekshirish va sonli hosila", src=r'''
import sys
import numpy as np, scipy, astropy, matplotlib

print("Python", sys.version.split()[0], "| NumPy", np.__version__, "| SciPy", scipy.__version__,
      "| Astropy", astropy.__version__, "| Matplotlib", matplotlib.__version__)

print(0.1 + 0.2 == 0.3, np.isclose(0.1 + 0.2, 0.3))
print("float64 eps =", np.finfo(np.float64).eps, "| float32 eps =", np.finfo(np.float32).eps)

x = 1.0
for h in [1e-2, 1e-5, 1e-8, 1e-11]:
    fwd = (np.sin(x + h) - np.sin(x)) / h            # oldinga ayirma
    cen = (np.sin(x + h) - np.sin(x - h)) / (2 * h)  # markaziy ayirma
    print(f"h={h:.0e}  oldinga: {abs(fwd - np.cos(x)):.2e}  markaziy: {abs(cen - np.cos(x)):.2e}")
''', out='''Python 3.12.x | NumPy 2.x | SciPy 1.x | Astropy 7.x | Matplotlib 3.x   (versiyalar sizda boshqacha bo'lishi mumkin)
False True
float64 eps = 2.220446049250313e-16 | float32 eps = 1.1920929e-07
h=1e-02  oldinga: 4.22e-03  markaziy: 9.00e-06
h=1e-05  oldinga: 4.21e-06  markaziy: 1.11e-11
h=1e-08  oldinga: 2.97e-09  markaziy: 2.58e-09
h=1e-11  oldinga: 1.17e-06  markaziy: 1.17e-06'''),
    model_intro="Model uch sahnadan iborat: urinma va kesuvchilar, xato landshafti hamda float64 va float32 da ikki usulni taqqoslash. Qadamni o'zgartirib, kesish va yaxlitlash xatolari qanday muvozanatlashishini kuzating.",
    tour=[({'s': 'geometriya', 'fn': '#0', 'prec': '#0', 'lh': -0.5}, "Bu sonli hosilaning geometrik ma'nosi. Oq egri chiziq sinus funksiyasi, yashil chiziq x nol nuqtadagi haqiqiy urinma. Havorang chiziq oldinga ayirma kesuvchisi, sariq chiziq markaziy ayirma kesuvchisi. Qadam katta: oldinga ayirma urinmadan sezilarli og'adi, markaziy ayirma esa ancha yaqin."),
          ({'s': 'xato', 'lh': -5}, "Ikkinchi sahna xato landshafti. Har bir parda bitta funksiya uchun xatoning qadamga bog'liqligi, o'qlar logarifmik. O'ngda kesish xatosi, chapda yaxlitlash xatosi ustun. Binafsha tekislik tanlangan qadam: o'n ning minus beshinchi darajasi."),
          ({'lh': -8}, "Qadamni o'n ning minus sakkizinchi darajasigacha kamaytiramiz. Oldinga ayirma xatosi eng kichik qiymatga yetdi: bu mashina epsilonining kvadrat ildizi atrofidagi optimal qadam."),
          ({'lh': -12}, "Qadamni yanada kamaytirsak, xato yana o'sadi. Endi yaxlitlash xatosi ustun: bir-biriga juda yaqin ikki sonni ayirganda qimmatli raqamlar yo'qoladi."),
          ({'s': 'taqqoslash', 'lh': -5}, "Uchinchi sahnada ikki usul ikki son formatida taqqoslanadi. Oddiy aniqlikdagi float o'ttiz ikki formatida mashina epsiloni o'n ning minus yettinchi darajasi atrofida: optimal qadam katta, eng kichik xato esa ancha yomon. Yashil sharlar har bir egri chiziqning minimumi."),
          ({'fn': '#1'}, "Eksponenta funksiyasida ham manzara o'xshash. Xulosa: qadamni ko'r-ko'rona kichraytirish emas, balki xatoning ikki manbasini muvozanatlash kerak.")],
    model_tasks=[r"Uchala funksiya uchun oldinga va markaziy ayirmalarning optimal qadamini grafikdan aniqlang va \(\sqrt{\varepsilon}\), \(\varepsilon^{1/3}\) bilan solishtiring.",
                 "float32 rejimida erishiladigan eng kichik xatoni yozing. Nima uchun astrometriya dasturlarida float64 ishlatiladi?",
                 "Log–log grafikda xato qiyaligi oldinga ayirma uchun 1, markaziy ayirma uchun 2 ekanini tekshiring."],
    ai=dict(task="SI yordamida loyiha uchun <code>environment.yml</code> faylini tuzing, so'ng uni mustaqil tekshiring: har bir paket nima uchun kerakligini yozing, muhitni yarating va yuqoridagi tekshiruv kodini ishga tushiring.",
            prompt="Men astronomiya talabasiman. \"Astronomiyada kompyuter usullari\" kursi uchun conda muhit fayli (environment.yml) kerak: Python 3.12, numpy, scipy, pandas, matplotlib, seaborn, astropy, astroquery, scikit-learn, emcee, jupyterlab.\n1) Faylni yoz va har bir paket nima uchun kerakligini bir jumlada izohla.\n2) Versiyalarni qanday qayd etishni (conda env export) tushuntir.\n3) Muhit to'g'ri ishlashini tekshiradigan 5 qatorlik Python test yoz.\nIshonching komil bo'lmagan versiya raqamlarini yozma — buni ochiq ayt."),
    mistakes=[("«0.1 + 0.2 == 0.3 rost bo'lishi kerak.»", "0,1 ikkilik sanoqda aniq ifodalanmaydi; haqiqiy sonlarni <code>np.isclose</code> yoki nisbiy xato bilan solishtiring."),
              ("«Qadam qancha kichik bo'lsa, sonli hosila shuncha aniq.»", r"Juda kichik \(h\) da yaxlitlash xatosi \(\varepsilon/h\) o'sadi; optimal qadam mavjud."),
              ("«float32 tezroq, demak har doim yaxshi.»", r"float32 faqat ~7 ta raqam beradi: 1 mas burchak \(4{,}85\cdot10^{-9}\) rad ga teng va float32 epsilonidan (\(1{,}2\cdot10^{-7}\)) kichik, shuning uchun float32'da saqlangan koordinataga qo'shilgan 1 mas farq yo'qolib ketadi."),
              ("«Jupyter daftaridagi natija har doim takrorlanadi.»", "Kataklar tartibsiz bajarilgan bo'lishi mumkin. Topshirishdan oldin «Restart &amp; Run All» bajaring va versiyalarni yozib qo'ying."),
              ("«SI yozgan kod to'g'ri, chunki u ishlayapti.»", "Kod xatosiz ishlashi natija to'g'riligini kafolatlamaydi: birliklar, limit holatlar va mustaqil test bilan tekshiring.")],
    quiz=[(r"float64 formatidagi mashina epsiloni taxminan nechaga teng?", [r"\(2{,}22\cdot10^{-16}\)", r"\(1{,}19\cdot10^{-7}\)", r"\(10^{-308}\)", r"\(2^{-23}\)"], r"\(\varepsilon=2^{-52}\approx2{,}22\cdot10^{-16}\); \(2^{-23}\) — float32 uchun."),
          ("Python'da <code>0.1 + 0.2 == 0.3</code> ifodasining natijasi qanday?", ["False", "True", "Xatolik (exception)", "None"], "Yig'indi 0,30000000000000004 ga teng, shuning uchun False."),
          ("Oldinga ayirma formulasining kesish xatosi qadam h ga qanday bog'liq?", ["h ga proporsional", "h² ga proporsional", "1/h ga proporsional", "h ga bog'liq emas"], r"Teylor qatoridan \(E\approx\tfrac{h}{2}|f''|\)."),
          ("float64 da markaziy ayirma uchun optimal qadam taxminan qancha?", [r"\(\varepsilon^{1/3}\sim6\cdot10^{-6}\)", r"\(\varepsilon\sim10^{-16}\)", "0,1", "Qadam qancha kichik bo'lsa, shuncha yaxshi"], r"Kesish \(h^2\) va yaxlitlash \(\varepsilon/h\) hadlarini tenglashtirish \(h\sim\varepsilon^{1/3}\) beradi."),
          ("Qaysi kutubxona astronomik birliklar, koordinatalar va FITS fayllar bilan ishlash uchun mo'ljallangan?", ["Astropy", "Pandas", "Seaborn", "Requests"], "Astropy — astronomiya hamjamiyatining asosiy Python paketi."),
          ("Virtual muhit (conda env) nima uchun kerak?", ['Paket versiyalarini ajratish va takrorlanuvchanlik uchun', 'Hisoblarni protsessorning barcha yadrolarida bajarish uchun', 'Paketlarni internetsiz avtomatik yangilab turish uchun', 'Videokarta (GPU) drayverlarini avtomatik yoqish uchun'], "Har bir loyiha o'z versiyalari bilan ishlaydi va boshqa loyihalarni buzmaydi."),
          ("Ikki yaqin sonni ayirishda qimmatli raqamlarning yo'qolishi qanday ataladi?", ["Katastrofik yo'qotish", 'Toshib ketish', "Kesish xatosi", 'Sintaksis xatosi (SyntaxError)'], "Natijada faqat bir necha ishonchli raqam qoladi."),
          ("Yorug'lik 1 a.b. masofani taxminan qancha vaqtda bosib o'tadi?", ['≈ 499 s', '≈ 1,3 s', '≈ 3600 s', '≈ 86 400 s'], r"\(t=1\,\text{a.b.}/c=1{,}496\cdot10^{8}\,\text{km}/(3\cdot10^{5}\,\text{km/s})\approx499\) s."),
          ("NumPy vektorlashtirishning asosiy afzalligi nimada?", ['Tsikl C kodida bajariladi, tezlik ortadi', "Xotira cheksiz bo'lib qoladi", "Hamma hisoblar avtomatik float128 da bajariladi", 'Grafiklar avtomatik ravishda chiroyli chiqadi'], "Butun massiv ustidagi amallar bir chaqiruvda bajariladi."),
          ("SI yozgan kodni ilmiy ishda ishlatishdan oldin eng to'g'ri harakat qaysi?", ["O'qib, birliklar va testlar bilan tekshirish", "Darhol topshiriq sifatida topshirish", "Faqat izohlarni o'chirish", "Boshqa SI dan so'rab, tekshirmasdan ishlatish"], "Natija uchun javobgarlik tadqiqotchida qoladi.")],
    blitz=["Nima uchun astronomiyada SI birliklari o'rniga ko'pincha a.b., parsek va Quyosh massasi ishlatiladi?",
           "Gaia katalogini «qo'lda» qayta ishlash nega amalda mumkin emas?",
           "Kodning takrorlanuvchanligi uchun qaysi uchta narsani saqlash kerak?",
           "Mashina epsiloni nimani bildiradi?",
           "Jupyter daftarini topshirishdan oldin nima uchun «Restart & Run All» bajariladi?",
           "SI yordamchisi xato javob berganini qanday aniqlaysiz?"],
)

L2 = dict(
    n=2, tn=['TN2', 'TN3', 'TN7'], lit=[1, 9, 11], extra=['vdp', 'pandas', 'gaia23', 'bj'],
    goal="Astrometrik (o'rin, parallaks, xususiy harakat) va fotometrik (yulduz kattaligi, rang) ma'lumotlarni NumPy massivlari va Pandas jadvallari yordamida o'qish, tozalash va statistik qayta ishlashni o'rgatish.",
    outcomes=["yulduz kattaliklari, masofa moduli va parallaks orasidagi bog'lanishlarni hisoblaydi;",
              "NumPy massivlarida vektorlashtirilgan amallar, broadcasting va mantiqiy maskalardan foydalanadi;",
              "Pandas yordamida katalogni o'qiydi, filtrlaydi, guruhlaydi va yangi ustunlar hosil qiladi;",
              "sifat mezonlari (parallaks/xato, RUWE) va sigma-qirqim bilan ma'lumotlarni tozalaydi hamda har bir qadamni qayd etadi."],
    plan=["Astrometriya va fotometriya: Gaia katalogi ustunlari", "Yulduz kattaliklari, masofa moduli va parallaks",
          "NumPy massivlari: dtype, shakl, broadcasting, maskalar, NaN", "Pandas: DataFrame, filtrlash, guruhlash, birlashtirish",
          "Ma'lumotlarni tozalash: sifat mezonlari, sigma-qirqim, hujjatlashtirish"],
    concepts=["astrometriya", "fotometriya", r"parallaks \(\varpi\)", r"xususiy harakat \(\mu\)", "ko'rinma kattalik m", "mutlaq kattalik M", "masofa moduli", "ndarray", "broadcasting", "mantiqiy maska", "DataFrame", "RUWE", "sigma-qirqim"],
    theory=r"""
<h3>2.1. Astrometriya va fotometriya ma'lumotlari</h3>
<p><b>Astrometriya</b> osmon jismlarining o'rni va harakatini o'lchaydi: ekvatorial koordinatalar \((\alpha,\delta)\), yillik parallaks \(\varpi\) va xususiy harakat \((\mu_{\alpha*},\mu_\delta)\). <b>Fotometriya</b> esa jismdan keladigan nurlanish oqimini, odatda yulduz kattaliklarida o'lchaydi. Gaia DR3 katalogida bu kattaliklar quyidagi ustunlarda saqlanadi: <code>ra</code>, <code>dec</code> (gradus), <code>parallax</code> (mas — yoy millisekundi), <code>pmra</code>, <code>pmdec</code> (mas/yil), <code>phot_g_mean_mag</code>, <code>phot_bp_mean_mag</code>, <code>phot_rp_mean_mag</code> (mag) va astrometrik yechim sifatini ko'rsatuvchi <code>ruwe</code>.</p>
<h3>2.2. Yulduz kattaliklari, masofa moduli va parallaks</h3>
<p>Ko'rinma kattalik oqim logarifmi bilan aniqlanadi (Pogson shkalasi): besh kattalik farqi aynan yuz marta oqim farqiga mos keladi.</p>
$$m_1-m_2=-2{,}5\,\lg\frac{F_1}{F_2},\qquad \frac{F_1}{F_2}=10^{-0{,}4\,(m_1-m_2)}.$$
<p>Mutlaq kattalik \(M\) — yulduz 10 parsek masofada bo'lganda ega bo'ladigan kattalik. Ko'rinma va mutlaq kattalik farqi masofa moduli deyiladi; yutilish \(A\) ham hisobga olinadi:</p>
$$m-M=5\lg d-5+A,\qquad d\,[\text{pk}]=\frac{1000}{\varpi\,[\text{mas}]},\qquad M=m+5\lg\varpi[\text{mas}]-10.$$
<p>Xususiy harakat va masofadan yulduzning ko'rish nuriga tik tezligi topiladi: \(v_t=4{,}74\,\mu\,d\) km/s, bu yerda \(\mu\) — yiliga yoy sekundida, \(d\) — parsekda. Parallaksning nisbiy xatosi \(\sigma_\varpi/\varpi\) 10–20 % dan katta bo'lsa, \(1/\varpi\) baho siljigan bo'ladi; bunday holda Bayes usullari qo'llaniladi (13-ma'ruza).</p>
<h3>2.3. NumPy massivlari</h3>
<p><code>numpy.ndarray</code> — bir xil turdagi (<code>dtype</code>) elementlardan tuzilgan ko'p o'lchamli massiv. Uning shakli <code>shape</code>, o'lchamlar soni <code>ndim</code> bilan beriladi. Massiv ustidagi arifmetik amallar elementlar bo'yicha bajariladi va tsikl talab qilmaydi. <b>Broadcasting</b> turli shakldagi massivlarni avtomatik moslashtiradi: masalan, <code>(N, 1)</code> va <code>(1, M)</code> shakllardan <code>(N, M)</code> jadval hosil bo'ladi. <b>Mantiqiy maska</b> — shartdan olingan True/False massiv; u bilan bir qatorda filtrlash mumkin: <code>m[plx &gt; 10]</code>. Yetishmayotgan qiymatlar <code>np.nan</code> bilan belgilanadi va <code>np.nanmean</code>, <code>np.isnan</code> kabi funksiyalar bilan qayta ishlanadi.</p>
<h3>2.4. Pandas jadvallari</h3>
<p><code>pandas.DataFrame</code> — nomlangan ustunli ikki o'lchamli jadval; har bir ustun <code>Series</code> obyektidir. Katalog <code>pd.read_csv()</code> bilan o'qiladi, <code>head()</code>, <code>info()</code>, <code>describe()</code> bilan ko'zdan kechiriladi. Filtrlash mantiqiy ifodalar yoki <code>query()</code> bilan, yangi ustun esa vektorli formula bilan yaratiladi. <code>groupby()</code> guruhlar bo'yicha statistika, <code>merge()</code> esa ikki katalogni umumiy kalit (masalan, <code>source_id</code>) bo'yicha birlashtiradi.</p>
<h3>2.5. Astronomik ma'lumotlarni tozalash</h3>
<p>Real kataloglarda xato o'lchovlar, yetishmayotgan qiymatlar va dublikatlar bo'ladi. Tozalashning asosiy qadamlari: (1) sifat mezonlari — masalan, <code>parallax_over_error &gt; 10</code> va <code>RUWE &lt; 1,4</code>; (2) chetga chiqqan nuqtalarni robust usullar — mediana, median absolyut chetlanish (MAD) va <b>sigma-qirqim</b> bilan aniqlash; (3) birliklarni tekshirish; (4) har bir filtrni va undan keyin qolgan qatorlar sonini hisobotda qayd etish. Shunda boshqa tadqiqotchi natijani aynan takrorlay oladi.</p>
""",
    example=dict(
        title="Ishlangan misol: parallaksdan masofa va mutlaq kattalik",
        cond=r"Yulduzning parallaksi \(\varpi=50\) mas, ko'rinma kattaligi \(m=8{,}0\), xususiy harakati \(\mu=500\) mas/yil. Masofani, mutlaq kattalikni va tangensial tezlikni toping. Bu yulduz \(m=3{,}0\) kattalikdagi yulduzdan necha marta xira?",
        sol=r"""<p>Masofa: \(d=1000/50=20\) pk. Mutlaq kattalik: \(M=m-5\lg d+5=8{,}0-5\cdot1{,}301+5\approx6{,}49\).</p>
<p>Tangensial tezlik: \(v_t=4{,}74\cdot0{,}5\cdot20\approx47{,}4\) km/s.</p>
<p>Oqimlar nisbati: \(F_{3}/F_{8}=10^{0{,}4\cdot5}=100\) — aynan yuz marta xira.</p>""",
        check=r"\(M=m+5\lg\varpi-10=8+5\cdot1{,}699-10=6{,}49\) — ikki formula bir xil natija beradi."),
    code=dict(title="Gaia DR3: Pleyadalar a'zolarini ajratish", src=r'''
import numpy as np
import pandas as pd

url = ("https://raw.githubusercontent.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/"
       "main/data/gaia_dr3_pleiades_maydoni.csv")     # yoki lokal: "data/gaia_dr3_pleiades_maydoni.csv"
df = pd.read_csv(url)
print(df.shape)
print(df[["parallax", "pmra", "pmdec", "phot_g_mean_mag"]].describe().loc[["count", "mean", "std"]].round(2))

pm_ok  = np.hypot(df.pmra - 20.0, df.pmdec + 45.5) < 6    # xususiy harakat bo'yicha
plx_ok = df.parallax.between(6.4, 8.4)                   # parallaks oralig'i, mas
q_ok   = df.ruwe < 1.4                                   # astrometrik sifat
toda = df[pm_ok & plx_ok & q_ok]

w, s, n = toda.parallax.mean(), toda.parallax.std(), len(toda)
d = 1000 / w
print(f"a'zolar: {n}, parallaks = {w:.3f} ± {s/np.sqrt(n):.3f} mas")
print(f"masofa = {d:.1f} pk, masofa moduli = {5*np.log10(d) - 5:.2f}")
''', out='''(3497, 11)
       parallax     pmra    pmdec  phot_g_mean_mag
count   3444.00  3444.00  3444.00          3497.00
mean       2.20     6.32   -11.25            13.42
std        2.63    18.39    16.80             1.60
a'zolar: 225, parallaks = 7.358 ± 0.013 mas
masofa = 135.9 pk, masofa moduli = 5.67'''),
    model_intro="Model Gaia DR3 ning haqiqiy ma'lumotlarida ishlaydi va uch sahnadan iborat: xususiy harakat fazosidagi tanlash silindri, rang–kattalik diagrammasi va parallaks gistogrammasi. Maska shartlarini o'zgartirib, to'da a'zolari soni va masofa bahosini kuzating.",
    tour=[({'view': '#0', 'r': 6, 'p0': 6.4, 'p1': 8.4, 'ru': 1.4}, "Bu Gaia uchinchi relizidan olingan Pleyadalar maydoni: uch mingga yaqin yulduz. Gorizontal tekislik xususiy harakat, balandlik esa parallaks. To'da a'zolari osmonda birga harakatlanadi va sariq tanlash silindri ichida zich guruh hosil qiladi; ular havorang rangda."),
          ({'r': 15}, "Radiusni o'n besh mas yilga kattalashtiramiz: maskaga maydon yulduzlari ham kira boshladi va parallaksning tarqoqligi ortdi. Bu namunaning ifloslanishi deyiladi."),
          ({'r': 6, 'view': '#1'}, "Rang va kattalik diagrammasiga o'tamiz. Tanlangan yulduzlar tor bosh ketma-ketlik hosil qiladi va parallaks bo'yicha bitta yupqa tekislikda yotadi, maydon yulduzlari esa chuqurlik bo'ylab sochilgan. Demak, a'zolar bir xil masofada."),
          ({'view': '#2'}, "Uchinchi sahna parallaks gistogrammasi. To'da a'zolari yetti butun to'rt mas atrofida tor cho'qqi hosil qiladi. Jadvalda masofa uch usulda hisoblangan: o'rtacha parallaksning teskarisi, taxminan bir yuz o'ttiz olti parsek, eng to'g'ri baho."),
          ({'ru': 3, 'p0': 3, 'p1': 12}, "Sifat va parallaks shartlarini bo'shatsak, chekka nuqtalar qo'shiladi va statistik baholar yomonlashadi. Har bir filtrni hisobotda albatta qayd eting.")],
    model_tasks=["Maska radiusini 2 dan 20 mas/yil gacha o'zgartirib, a'zolar soni va parallaks o'rtacha xatosini jadvalga yozing. Optimal radiusni asoslang.",
                 "RUWE chegarasini 1,0; 1,4; 3,0 qilib, natijalar qanday o'zgarishini tahlil qiling.",
                 "Masofa modulidan foydalanib, to'dadagi G = 10 kattalikdagi yulduzning mutlaq kattaligini toping."],
    ai=dict(task="SI ga Pandas kodini tushuntirishni so'rang, lekin filtrlash shartlarini o'zingiz asoslang: nima uchun aynan shu chegaralar tanlandi?",
            prompt="Quyidagi Pandas kodini qatorma-qator tushuntir (kodni qayta yozib berma):\n[KOD]\nSo'ng menga 3 ta savol ber: (1) RUWE nima va nima uchun 1,4 chegarasi ishlatiladi, (2) parallaks nisbiy xatosi katta bo'lsa 1/parallaks nega siljigan baho beradi, (3) filtrlash natijasini qanday hujjatlashtirish kerak. Javoblarimni tekshir."),
    mistakes=[("«Parallaks yoy sekundida berilgan.»", r"Gaia parallaksi millisekundlarda (mas): \(d[\text{pk}]=1000/\varpi[\text{mas}]\)."),
              ("«Kattalik katta bo'lsa, yulduz yorqinroq.»", "Kattalik shkalasi teskari: kattalik qancha katta bo'lsa, yulduz shuncha xira."),
              ("«NaN qiymatlarni nol bilan almashtirish mumkin.»", "Nol — haqiqiy o'lchov qiymati; NaN ni tushirib qoldiring yoki <code>nanmean</code> kabi funksiyalardan foydalaning."),
              ("«Filtrlangan jadval asl jadvaldan mustaqil.»", "Pandas'da kesma ba'zan asl jadvalga ko'rinish (view) bo'ladi; o'zgartirishdan oldin <code>.copy()</code> qiling."),
              ("«Chetga chiqqan nuqtalarni o'rtacha ± 3σ bilan bir marta olib tashlash yetarli.»", "Chetga chiqqanlar o'rtacha va σ ning o'zini buzadi; iterativ sigma-qirqim yoki mediana/MAD ishlating.")],
    quiz=[("Ikki yulduz kattaliklari farqi 5 ga teng. Ularning oqimlari nisbati qancha?", ["100", "5", "2,512", "10"], r"\(10^{0{,}4\cdot5}=100\) — Pogson shkalasining ta'rifi."),
          ("Gaia parallaksi ϖ = 20 mas bo'lsa, masofa qancha?", ["50 pk", "20 pk", "0,05 pk", "500 pk"], r"\(d=1000/20=50\) pk."),
          ("Masofa moduli formulasi qaysi?", [r"\(m-M=5\lg d-5\)", r"\(m-M=5\lg d+5\)", r"\(m-M=2{,}5\lg d\)", r"\(M-m=\lg d\)"], r"\(d\) parsekda; yutilish bo'lsa \(+A\) qo'shiladi."),
          ("NumPy'da 'broadcasting' nima?", ['Turli shakldagi massivlarni moslashtirish', 'Massivni .npy formatida diskka yozish', 'Massivni tarmoq orqali boshqa jarayonga yuborish', "Massiv elementlarini o'sish tartibida saralash"], "Masalan, (N,1) va (1,M) shakllardan (N,M) natija hosil bo'ladi."),
          ("Pandas'da ikki katalogni umumiy source_id bo'yicha birlashtiruvchi funksiya qaysi?", ["merge()", "groupby()", "describe()", "dropna()"], "merge — SQL dagi JOIN ga o'xshaydi."),
          ("Gaia'da astrometrik yechim sifatini ko'rsatuvchi ko'rsatkich qaysi?", ["RUWE", "BP − RP", "phot_g_mean_mag", "source_id"], "RUWE ≈ 1 yaxshi yechim; > 1,4 ko'pincha qo'shaloq yulduz yoki muammoli yechimni bildiradi."),
          ("μ = 1″/yil, d = 10 pk bo'lsa, tangensial tezlik taxminan qancha?", ["47,4 km/s", "4,74 km/s", "474 km/s", "10 km/s"], r"\(v_t=4{,}74\cdot1\cdot10=47{,}4\) km/s."),
          ("np.nanmean([1, np.nan, 3]) natijasi qanday?", ["2,0", "nan", "1,33", "4,0"], "NaN e'tiborga olinmaydi: (1 + 3)/2 = 2."),
          ("Chetga chiqqan nuqtalarga eng chidamli markaziy baho qaysi?", ["Mediana", "O'rtacha arifmetik", "Maksimum", "Yig'indi"], "Mediana yagona katta xatoga deyarli sezgir emas."),
          ("Nima uchun har bir filtr hisobotda qayd etiladi?", ["Natijani boshqalar takrorlay olishi uchun", "Fayl hajmini kamaytirish uchun", 'Grafiklar chiroyli va aniq chiqishi uchun', 'Bu majburiy emas, faqat odat'], "Takrorlanuvchanlik — ilmiy usulning asosi.")],
    blitz=["Parallaks qanday o'lchanadi va nima uchun yaqin yulduzlar uchun katta?",
           "Pogson shkalasida 1 kattalik farqi necha marta oqim farqiga teng?",
           "Mantiqiy maska nima va u qanday hosil qilinadi?",
           "DataFrame va NumPy massivining asosiy farqi nimada?",
           "RUWE katta bo'lishining fizik sabablarini ayting.",
           "Pleyadalar a'zolarini maydon yulduzlaridan qaysi uchta belgi bo'yicha ajratish mumkin?"],
)

L3 = dict(
    n=3, tn=['TN2', 'TN7'], lit=[1, 9, 11], extra=['mpl', 'sns', 'gcns', 'ballesteros'],
    goal="Astronomik ma'lumotlarni Matplotlib va Seaborn yordamida aniq, o'qiladigan va xalqaro nashr talablariga mos grafiklarda tasvirlash hamda Gersshprung–Rassel diagrammasi misolida natijalarni fizik talqin qilishni o'rgatish.",
    outcomes=["Matplotlib'ning Figure/Axes obyektli interfeysida chiziqli, nuqtali, gistogramma va xatolik chiziqli grafiklar quradi;",
              "Seaborn yordamida taqsimotlar, korrelyatsiyalar va guruhlar bo'yicha statistik grafiklar yaratadi;",
              "HR diagramma va rang–kattalik diagrammasini quradi va undagi asosiy ketma-ketliklarni izohlaydi;",
              "rang xaritasi, birliklar, o'qlar va imzolarni nashr talablariga muvofiq tanlaydi."],
    plan=["Vizuallashtirishning vazifalari: tadqiqot va taqdimot", "Matplotlib: Figure va Axes, asosiy grafik turlari",
          "Seaborn: statistik vizuallar", "HR diagramma: fizik asoslar va talqin", "Nashrga tayyor grafik talablari"],
    concepts=["Figure va Axes", "scatter / errorbar / hist", "logarifmik shkala", "rang xaritasi (colormap)", "Seaborn", "HR diagramma", "rang–kattalik diagrammasi", r"Stefan–Bolsman qonuni", "bolometrik kattalik", "izoradius chiziqlari"],
    theory=r"""
<h3>3.1. Vizuallashtirishning vazifasi</h3>
<p>Grafik ikki maqsadda chiziladi: <b>tadqiqot</b> (ma'lumotda qonuniyat, xato yoki chetga chiqqan nuqtani topish) va <b>taqdimot</b> (natijani boshqalarga aniq yetkazish). Bir xil o'rtacha qiymat va dispersiyaga ega, ammo butunlay boshqacha tuzilishdagi ma'lumotlar to'plamlari (Anskomb kvarteti) faqat grafikda farqlanadi. Shuning uchun har qanday statistik tahlil ma'lumotni ko'z bilan ko'rishdan boshlanadi.</p>
<h3>3.2. Matplotlib: Figure va Axes</h3>
<p>Matplotlib'da rasm (<code>Figure</code>) bir yoki bir nechta koordinata o'qlari (<code>Axes</code>) dan iborat. Tavsiya etilgan obyektli uslub: <code>fig, ax = plt.subplots()</code>, so'ng <code>ax.plot</code>, <code>ax.scatter</code>, <code>ax.errorbar</code>, <code>ax.hist</code>, <code>ax.imshow</code> metodlari. Astronomiyaga xos jihatlar: yulduz kattaligi o'qi teskari (<code>ax.invert_yaxis()</code>), darajali qonunlar logarifmik shkalada (<code>ax.set_xscale("log")</code>) chiziladi, o'q imzolarida birliklar ko'rsatiladi, formulalar LaTeX ko'rinishida yoziladi: <code>"$M_G$ (mag)"</code>. Nashr uchun rasm vektor formatda (PDF, SVG) yoki kamida 300 dpi bilan saqlanadi.</p>
<h3>3.3. Seaborn: statistik vizuallar</h3>
<p>Seaborn Matplotlib ustiga qurilgan va Pandas jadvallari bilan bevosita ishlaydi. <code>histplot</code> va <code>kdeplot</code> taqsimotlarni, <code>scatterplot(hue=...)</code> guruhlarni, <code>jointplot</code> ikki o'zgaruvchining birgalikdagi taqsimotini, <code>pairplot</code> barcha juftliklarni, <code>heatmap</code> esa korrelyatsiya matritsasini ko'rsatadi. Seaborn statistik baholarni (masalan, ishonch oraliqlarini) avtomatik hisoblaydi, lekin ularning ma'nosini tadqiqotchi tushunishi shart.</p>
<h3>3.4. Gersshprung–Rassel diagrammasi</h3>
<p>HR diagramma yulduzlarning harorati (yoki rang ko'rsatkichi) va yorqinligi (yoki mutlaq kattaligi) orasidagi bog'lanishni ko'rsatadi. Yulduzlarning aksariyati vodorod yonadigan <b>bosh ketma-ketlik</b>da yotadi; yuqori o'ngda sovuq, lekin ulkan <b>qizil gigantlar</b>, pastki chapda issiq, lekin kichik <b>oq mittilar</b> joylashadi. Bu taqsimotni Stefan–Bolsman qonuni tushuntiradi:</p>
$$L=4\pi R^{2}\sigma T^{4},\qquad \frac{L}{L_\odot}=\Big(\frac{R}{R_\odot}\Big)^{2}\Big(\frac{T}{T_\odot}\Big)^{4},\qquad M_{\text{bol}}=4{,}74-2{,}5\lg\frac{L}{L_\odot}.$$
<p>Logarifmik koordinatalarda \(\lg L=2\lg R+4\lg T+\text{const}\), ya'ni bir xil radiusli yulduzlar to'g'ri chiziq (izoradius) bo'ylab yotadi. Kuzatuvda harorat o'rniga rang ko'rsatkichi ishlatiladi; B−V va harorat orasidagi qora jismga asoslangan yaqinlashuv (Ballesteros, 2012):</p>
$$T\approx4600\,\text{K}\left(\frac{1}{0{,}92\,(B-V)+1{,}7}+\frac{1}{0{,}92\,(B-V)+0{,}62}\right).$$
<p>Gaia ma'lumotlaridan rang–kattalik diagrammasi (CMD) quriladi: gorizontal o'qda \(G_{BP}-G_{RP}\), vertikalda mutlaq kattalik \(M_G=G+5\lg\varpi[\text{mas}]-10\) (yaqin yulduzlar uchun yutilish kichik).</p>
<h3>3.5. Nashrga tayyor grafik talablari</h3>
<p>Yaxshi ilmiy grafik: (1) har bir o'qda kattalik nomi va birligi; (2) idrok jihatidan bir tekis va rang ajrata olmaydigan o'quvchilar uchun ham tushunarli rang xaritasi (<code>viridis</code>, <code>cividis</code>; <code>jet</code> tavsiya etilmaydi); (3) xatolik chiziqlari va namunaning hajmi; (4) o'qiladigan shrift o'lchami; (5) grafikni qayta yaratadigan skript bilan birga saqlash.</p>
""",
    example=dict(
        title="Ishlangan misol: rangdan harorat va yorqinlik",
        cond=r"Quyoshning rang ko'rsatkichi \(B-V=0{,}65\). Ballesteros formulasi bilan haroratini baholang. Sirius A uchun \(R=1{,}711\,R_\odot\), \(T=9940\) K: yorqinligini va bolometrik kattaligini toping.",
        sol=r"""<p>\(T\approx4600\left(\frac{1}{0{,}598+1{,}7}+\frac{1}{0{,}598+0{,}62}\right)=4600\,(0{,}4352+0{,}8210)\approx5778\) K — haqiqiy 5772 K ga juda yaqin.</p>
<p>\(L/L_\odot=1{,}711^{2}\,(9940/5772)^{4}=2{,}928\cdot8{,}795\approx25{,}7\); \(M_{\text{bol}}=4{,}74-2{,}5\lg25{,}7\approx1{,}21\).</p>""",
        check="Vin qonuni: Quyosh uchun λ_max = 2,898·10⁶ nm·K / 5772 K ≈ 502 nm — ko'rinadigan diapazonning yashil qismi."),
    code=dict(title="Gaia DR3 asosida rang–kattalik diagrammasi", src=r'''
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

url = ("https://raw.githubusercontent.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/"
       "main/data/gaia_dr3_100pc_namuna.csv")
df = pd.read_csv(url)
df["bp_rp"] = df.phot_bp_mean_mag - df.phot_rp_mean_mag
df["M_G"] = df.phot_g_mean_mag + 5 * np.log10(df.parallax) - 10    # parallaks mas da

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 5.5), dpi=110)
sc = ax1.scatter(df.bp_rp, df.M_G, s=3, c=df.bp_rp, cmap="RdYlBu_r", vmin=-0.2, vmax=3.5)
ax1.invert_yaxis()
ax1.set(xlabel=r"$G_{BP}-G_{RP}$ (mag)", ylabel=r"$M_G$ (mag)", title="Gaia DR3: 100 pk ichidagi yulduzlar")
fig.colorbar(sc, ax=ax1, label="rang ko'rsatkichi")

sns.histplot(df, x="bp_rp", bins=60, kde=True, ax=ax2)
ax2.set(xlabel=r"$G_{BP}-G_{RP}$ (mag)", ylabel="yulduzlar soni")
fig.tight_layout()
fig.savefig("hr_gaia.png", dpi=300, bbox_inches="tight")
print(len(df), "ta yulduz; oq mittilar (wd_prob > 0,5):", (df.wd_prob > 0.5).sum())
''', out='''3354 ta yulduz; oq mittilar (wd_prob > 0,5): 235'''),
    model_intro="Model uch sahnadan iborat: nazariy HR diagramma (harorat, yorqinlik, radius), Gaia DR3 kuzatuv diagrammasi va tanlangan yulduzni Quyosh bilan taqqoslash. Harorat va radiusni o'zgartirib, yulduz diagrammaning qayeriga tushishini kuzating.",
    tour=[({'view': '#0', 'lt': 3.761, 'lr': 0}, "Bu nazariy Gersshprung–Rassel diagrammasi uch o'lchamda: harorat, yorqinlik va radius o'qlari. Barcha yulduzlar Stefan–Bolsman qonuni bilan berilgan qiya sirtda yotadi. Rangli sharlar mashhur yulduzlar, yorqin shar esa tanlangan yulduz: hozir u Quyoshga o'xshash."),
          ({'lr': 2}, "Radiusni yuz marta oshiramiz, harorat o'zgarmaydi. Yorqinlik o'n ming marta ortdi va yulduz gigantlar sohasiga ko'tarildi: yorqinlik radius kvadratiga proporsional."),
          ({'lr': -2, 'lt': 4.0}, "Endi radiusni yuz marta kamaytirib, haroratni o'n ming kelvingacha oshiramiz. Bu oq mittilar sohasi: issiq, lekin juda xira yulduzlar."),
          ({'s': 'yulduz', 'lt': 4.4, 'lr': 0.9}, "Uchinchi sahnada tanlangan yulduz Quyosh bilan yonma-yon. Harorati yigirma besh ming kelvin: yulduz havorang-oq, Vin qonuniga ko'ra nurlanish maksimumi ultrabinafsha sohaga siljidi."),
          ({'view': '#1'}, "Kuzatuv diagrammasiga o'tamiz. Bu Gaia uchinchi relizidan yuz parsek ichidagi uch mingdan ortiq yulduz, ustunlar balandligi har bir katakdagi yulduzlar sonini bildiradi. Bosh ketma-ketlik, qizil gigantlar va oq mittilar ketma-ketligi aniq ko'rinadi.")],
    model_tasks=["Quyosh nuqtasidan boshlab radiusni 10 va 100 marta oshiring: yorqinlik necha marta ortadi? Formula bilan tekshiring.",
                 "Betelgeyze va Proksima nuqtalari orasidagi yorqinlik farqini (necha tartib) diagrammadan aniqlang.",
                 "Kuzatuv rejimida oq mittilar ketma-ketligi bosh ketma-ketlikdan necha kattalik pastda joylashganini baholang."],
    ai=dict(task="SI dan grafik dizayni bo'yicha tavsiya oling, so'ng o'zingiz chizgan HR diagrammani shu mezonlar bo'yicha baholang.",
            prompt="Men Gaia ma'lumotlaridan rang–kattalik diagrammasi chizdim. Nashrga tayyor ilmiy grafik uchun 8 bandli tekshiruv ro'yxati tuz (o'qlar, birliklar, rang xaritasi, nuqta o'lchami, shaffoflik, imzo, fayl formati, rang ajrata olmaydiganlar uchun moslik). So'ng men yuboradigan grafik tavsifini shu ro'yxat bo'yicha baholab, 3 ta aniq yaxshilash taklif qil."),
    mistakes=[("«Kattalik o'qini oddiy yo'nalishda qoldirsa bo'ladi.»", "An'anaga ko'ra yorqin yulduzlar yuqorida: kattalik o'qi teskari qilinadi."),
              ("«jet rang xaritasi eng chiroyli va aniq.»", "jet idrok jihatidan notekis va soxta chegaralar hosil qiladi; viridis yoki cividis ishlating."),
              ("«HR diagrammada yulduz o'z hayoti davomida chiziq bo'ylab siljiydi.»", "Bosh ketma-ketlik — evolyutsiya yo'li emas, turli massali yulduzlar ketma-ketligi; yulduz uzoq vaqt bir nuqtada turadi."),
              ("«Ko'rinma kattalik bilan HR diagramma chizish mumkin.»", "Turli masofadagi yulduzlar uchun mutlaq kattalik (yoki yorqinlik) kerak; aks holda diagramma yoyilib ketadi."),
              ("«Rasmni ekrandagi ko'rinishda saqlash yetarli.»", "Nashr uchun vektor format yoki 300 dpi va o'qiladigan shrift kerak.")],
    quiz=[("Yulduz kattaligi o'qi grafikda odatda qanday chiziladi?", ['Teskari (yorqinlar yuqorida)', "Logarifmik", "Gorizontal", "Faqat musbat qiymatlar bilan"], "Kattalik kamaygan sari yulduz yorqinlashadi."),
          ("Stefan–Bolsman qonuni bo'yicha radius 2 marta, harorat 2 marta ortsa, yorqinlik necha marta ortadi?", ["64", "16", "8", "4"], r"\(2^{2}\cdot2^{4}=64\)."),
          ("HR diagrammaning pastki chap qismida qaysi yulduzlar joylashadi?", ["Oq mittilar", "Qizil gigantlar", "Qizil o'ta gigantlar", "Jigarrang mittilar"], "Issiq, ammo kichik va xira."),
          ("Matplotlib'da tavsiya etiladigan obyektli uslubning boshlanishi qaysi?", ["fig, ax = plt.subplots()", "plt.magic()", "ax = plt.figure().show()", "sns.figure()"], "Figure va Axes obyektlari aniq boshqariladi."),
          ("Idrok jihatidan bir tekis rang xaritasi qaysi?", ["viridis", "jet", "rainbow", "hsv"], "viridis rang ajrata olmaydiganlar uchun ham mos."),
          ("Seaborn'da ikki o'zgaruvchining birgalikdagi va alohida taqsimotlarini bir rasmda ko'rsatuvchi funksiya qaysi?", ["jointplot", "lineplot", "barplot", "countplot"], "jointplot markazda nuqtali grafik, chetlarda gistogrammalar beradi."),
          ("Gaia uchun mutlaq kattalik formulasi qaysi (ϖ mas da)?", [r"\(M_G=G+5\lg\varpi-10\)", r"\(M_G=G-5\lg\varpi+10\)", r"\(M_G=G+\varpi\)", r"\(M_G=G-2{,}5\lg\varpi\)"], r"\(d=1000/\varpi\) ni masofa moduliga qo'yish orqali olinadi."),
          ("Quyosh uchun Vin qonuni bo'yicha nurlanish maksimumi qayerda?", ["≈ 500 nm", "≈ 100 nm", "≈ 1 mkm", "≈ 2 mm"], r"\(\lambda_{\max}=2{,}898\cdot10^{6}/5772\approx502\) nm."),
          ("HR diagrammada izoradius chiziqlari nega to'g'ri chiziq?", [r"\(\lg L=2\lg R+4\lg T+\text{const}\) — logarifmda chiziqli bog'lanish", "Yulduzlar radiusi haroratga teskari bog'liq", 'Bu kuzatuv tanlanmasining tasodifiy natijasi', "Bir chiziqda harorat o'zgarmas bo'lgani uchun"], "Logarifmik koordinatalar darajali qonunni to'g'ri chiziqqa aylantiradi."),
          ("Nashr uchun grafikni saqlashning eng yaxshi usuli qaysi?", ['PDF/SVG yoki ≥ 300 dpi', "Ekrandan skrinshot", "72 dpi JPEG", "Faqat Jupyter ichida qoldirish"], "Sifat yo'qolmaydi va masshtablanadi.")],
    blitz=["Nima uchun bosh ketma-ketlik HR diagrammaning eng zich qismi?",
           "Rang ko'rsatkichi nima uchun harorat o'rnini bosa oladi?",
           "Logarifmik shkala qaysi hollarda ishlatiladi?",
           "Seaborn va Matplotlib qanday bog'langan?",
           "Rang ajrata olmaydigan o'quvchilar uchun grafikni qanday moslash mumkin?",
           "Qizil gigantlar nima uchun sovuq, lekin yorqin?"],
)

L4 = dict(
    n=4, tn=['TN1', 'TN2', 'TN7'], lit=[1, 8, 11], extra=['astropy22', 'meeus', 'expsupp'],
    goal="Astropy kutubxonasi yordamida fizik birliklar, osmon koordinata tizimlari (gorizontal, ekvatorial, ekliptik, galaktik) va vaqt shkalalari (UTC, TAI, TT, TDB, JD) bilan ishlashni hamda ular orasidagi o'tkazishlarning matematik asosini o'rgatish.",
    outcomes=["astropy.units va astropy.constants bilan birlikli kattaliklar ustida hisob bajaradi;",
              "SkyCoord yordamida koordinatalarni bir tizimdan boshqasiga o'tkazadi va burchak masofasini hisoblaydi;",
              "kuzatuvchi uchun (masalan, Qo'qon) jismning balandligi va azimutini topadi;",
              "UTC, TAI, TT, TDB va Yulian kuni orasidagi farqlarni tushuntiradi va Astropy Time bilan o'tkazadi."],
    plan=["Astropy loyihasi: birliklar, konstantalar, Quantity", "Osmon koordinata tizimlari va burish matritsalari",
          "SkyCoord: o'tkazishlar, burchak masofa, gorizontal koordinatalar", "Vaqt shkalalari: UTC, TAI, TT, TDB, UT1",
          "Yulian kuni, yulduz vaqti va baritsentrik tuzatma"],
    concepts=["Quantity", "astropy.units", r"to'g'ri chiqish \(\alpha\)", r"og'ish \(\delta\)", r"ekliptika og'ishi \(\varepsilon\)", r"galaktik koordinatalar \((l,b)\)", "ICRS", "soat burchagi", "yulduz vaqti", "UTC / TAI / TT / TDB", "Yulian kuni (JD, MJD)", "kabisa sekundi"],
    theory=r"""
<h3>4.1. Astropy loyihasi va fizik birliklar</h3>
<p>Astropy — astronomlar hamjamiyati tomonidan ishlab chiqilgan ochiq Python paketi. Uning asosiy modullari: <code>units</code> (birliklar), <code>constants</code> (fizik doimiylar), <code>coordinates</code> (koordinatalar), <code>time</code> (vaqt), <code>io.fits</code> (FITS fayllar), <code>table</code> (jadvallar), <code>stats</code>, <code>modeling</code>, <code>cosmology</code>. Atrofidagi «hamkor paketlar» (astroquery, photutils, specutils, ccdproc) ekotizimni to'ldiradi. <code>Quantity</code> obyekti son va birlikni birga saqlaydi: <code>(1*u.pc).to(u.lyr)</code> 3,26 yorug'lik yilini beradi, birliklar mos kelmasa esa dastur xato beradi. Bu ilmiy hisoblarda eng ko'p uchraydigan xato — birliklarni aralashtirib yuborishning oldini oladi.</p>
<h3>4.2. Osmon koordinata tizimlari</h3>
<p>Osmon sferasidagi nuqta ikki burchak bilan beriladi. <b>Gorizontal tizim</b> kuzatuvchiga bog'liq: balandlik \(h\) va azimut \(A\). <b>Ekvatorial tizim</b> (ICRS) Yer ekvatoriga asoslangan: to'g'ri chiqish \(\alpha\) va og'ish \(\delta\); u yulduzlar kataloglarining asosiy tizimi. <b>Ekliptik tizim</b> \((\lambda,\beta)\) Quyosh tizimi jismlari uchun, <b>galaktik tizim</b> \((l,b)\) esa Somon yo'li tuzilishini o'rganish uchun qulay: \(b=0\) — galaktik tekislik, \(l=0\) — Galaktika markazi yo'nalishi (\(\alpha=266{,}40^\circ\), \(\delta=-28{,}94^\circ\)).</p>
<p>Tizimlar orasidagi o'tkazish birlik vektorni burish matritsasiga ko'paytirish orqali bajariladi: \(\mathbf r=(\cos\delta\cos\alpha,\ \cos\delta\sin\alpha,\ \sin\delta)\), \(\mathbf r'=R\,\mathbf r\). Masalan, ekliptik koordinatalar uchun burish \(x\) o'qi atrofida ekliptika og'ishi \(\varepsilon=23{,}4392911^\circ\) (J2000) ga teng:</p>
$$\sin\beta=\sin\delta\cos\varepsilon-\cos\delta\sin\varepsilon\sin\alpha,\qquad \tan\lambda=\frac{\sin\alpha\cos\varepsilon+\tan\delta\sin\varepsilon}{\cos\alpha}.$$
<p>Gorizontal koordinatalar soat burchagi \(H=S-\alpha\) (\(S\) — mahalliy yulduz vaqti) va kuzatuvchi kengligi \(\varphi\) orqali topiladi:</p>
$$\sin h=\sin\varphi\sin\delta+\cos\varphi\cos\delta\cos H.$$
<p>Ikki nuqta orasidagi burchak masofa: \(\cos\theta=\sin\delta_1\sin\delta_2+\cos\delta_1\cos\delta_2\cos(\alpha_1-\alpha_2)\); kichik burchaklarda aniqroq bo'lgan gaversinus formulasi ishlatiladi. Astropy'da bularning barchasi <code>SkyCoord</code> obyekti va <code>transform_to()</code>, <code>separation()</code> metodlari orqali bajariladi; pretsessiya, nutatsiya, aberratsiya va refraksiya ham hisobga olinadi.</p>
<h3>4.3. Vaqt shkalalari</h3>
<p>Astronomiyada bir nechta vaqt shkalasi ishlatiladi. <b>TAI</b> — atom soatlari asosidagi xalqaro vaqt. <b>UTC</b> — fuqarolik vaqti; u Yer aylanishiga moslash uchun kabisa sekundlari bilan to'g'rilanadi, 2017-yildan beri \(\text{TAI}-\text{UTC}=37\) s. <b>TT</b> (yer vaqti) efemeridalar uchun: \(\text{TT}=\text{TAI}+32{,}184\) s. <b>TDB</b> — Quyosh tizimi baritsentriga nisbatan vaqt, TT dan davriy ravishda 2 ms dan kam farq qiladi. <b>UT1</b> esa Yerning haqiqiy aylanishini aks ettiradi.</p>
<p>Sanalarni hisoblash uchun uzluksiz sanoq — <b>Yulian kuni</b> (JD) qulay: J2000.0 davri JD 2451545,0 (TT) ga, modifikatsiyalangan Yulian kuni \(\text{MJD}=\text{JD}-2400000{,}5\) ga teng. O'zgaruvchan yulduzlar va ekzoplanetalar tranzitlarini aniq vaqtlashda Yerning orbitadagi o'rni tufayli yuzaga keladigan 8,3 daqiqagacha kechikish tuzatiladi — bu baritsentrik tuzatma (BJD) deyiladi.</p>
""",
    example=dict(
        title="Ishlangan misol: Vega Qo'qon osmonida",
        cond=r"Vega uchun \(\alpha=279{,}2347^\circ\), \(\delta=+38{,}7837^\circ\). Uning galaktik va ekliptik koordinatalarini toping. 2026-yil 26-noyabr soat 20:00 da (UTC+5) Qo'qondan (\(\varphi=40{,}53^\circ\), \(\lambda=70{,}94^\circ\) sharqiy uzunlik) Vega qayerda ko'rinadi?",
        sol=r"""<p>Astropy natijalari: \(l=67{,}448^\circ\), \(b=+19{,}237^\circ\); ekliptik \(\lambda=285{,}316^\circ\), \(\beta=+61{,}733^\circ\).</p>
<p>15:00 UTC da Qo'qonning mahalliy yulduz vaqti \(S\approx0^{\text{h}}06^{\text{m}}\). Soat burchagi \(H=S-\alpha\approx0{,}1^{\text{h}}-18{,}6^{\text{h}}\approx+5{,}5^{\text{h}}\) — yulduz g'arbga tushmoqda. Balandlik \(h\approx29{,}3^\circ\), azimut \(A\approx297{,}8^\circ\) (shimoli-g'arb).</p>
<p>Shu kun uchun JD = 2461371,125; TT − UTC = 69,184 s.</p>""",
        check=r"Balandlikni formula bilan tekshiring: \(H\approx82{,}4^\circ\) uchun \(\sin h=\sin40{,}53^\circ\sin38{,}78^\circ+\cos40{,}53^\circ\cos38{,}78^\circ\cos82{,}4^\circ\approx0{,}49\Rightarrow h\approx29^\circ\)."),
    code=dict(title="SkyCoord va Time", src=r'''
import astropy.units as u
from astropy.coordinates import SkyCoord, EarthLocation, AltAz, BarycentricMeanEcliptic
from astropy.time import Time

vega = SkyCoord(ra=279.23473479 * u.deg, dec=38.78368896 * u.deg, frame="icrs")
gal = vega.galactic
ecl = vega.transform_to(BarycentricMeanEcliptic())
print(f"l = {gal.l.deg:.3f}°, b = {gal.b.deg:.3f}°")
print(f"λ = {ecl.lon.deg:.3f}°, β = {ecl.lat.deg:.3f}°")

qoqon = EarthLocation(lat=40.53 * u.deg, lon=70.94 * u.deg, height=410 * u.m)
t = Time("2026-11-26 15:00:00", scale="utc")          # 20:00 Toshkent vaqti (UTC+5)
aa = vega.transform_to(AltAz(obstime=t, location=qoqon))
print(f"h = {aa.alt.deg:.1f}°, A = {aa.az.deg:.1f}°")
print("JD =", t.jd, "| MJD =", t.mjd, "| TT − UTC =", round((t.tt.mjd - t.mjd) * 86400, 3), "s")
print("Mahalliy yulduz vaqti:", t.sidereal_time("mean", longitude=qoqon.lon).to_string(precision=2))
print("1 pk =", (1 * u.pc).to(u.lyr).round(3), "=", (1 * u.pc).to(u.au).round(0))
''', out='''l = 67.448°, b = 19.237°
λ = 285.316°, β = 61.733°
h = 29.3°, A = 297.8°
JD = 2461371.125 | MJD = 61370.625 | TT − UTC = 69.184 s
Mahalliy yulduz vaqti: 0h05m58.68s
1 pk = 3.262 lyr = 206265.0 AU'''),
    model_intro="Model uch sahnadan iborat: ekvatorial tizim, Qo'qon ufqi va galaktik tizim. Yulduz tanlang yoki koordinatalarni o'zgartiring: barcha tizimlardagi qiymatlar va Qo'qondagi balandlik darhol hisoblanadi.",
    tour=[({'s': 'ekvatorial', 'star': '#4', 'lst': 18.6}, "Bu osmon sferasining uch o'lchamli modeli ekvatorial koordinatalarda: olam qutbi yuqorida. Tanlangan yulduz Vega. Sariq uzuq chiziq ekliptika, binafsha chiziq galaktik tekislik, nuqtalar esa Somon yo'li."),
          ({'s': 'galaktik'}, "Sferani galaktik koordinatalarga buramiz. Endi Somon yo'li tekisligi gorizontal holatga keldi. Veganing galaktik kengligi o'n to'qqiz gradusga yaqin."),
          ({'s': 'ufq', 'star': '#1'}, "Qo'qon ufqi sahnasi: kuzatuvchi markazda, yer tekisligi va olam tomonlari ko'rsatilgan. Siriusni tanlaymiz. Uning og'ishi manfiy, shuning uchun Qo'qondan u qish kechalarida janub tomonda unchalik baland bo'lmagan holda ko'rinadi."),
          ({'lst': 6.75}, "Mahalliy yulduz vaqtini olti soat qirq besh daqiqaga o'rnatamiz, bu Siriusning to'g'ri chiqishiga teng. Yulduz meridiandan o'tmoqda va eng katta balandlikka erishdi: taxminan o'ttiz uch gradus."),
          ({'star': '#18', 'lst': 12}, "Qutb yulduzi doimo shimol tomonda, uning balandligi kuzatuvchining geografik kengligiga, ya'ni qirq gradusdan sal ko'proqqa teng. Endi istalgan yulduzni tanlab, koordinatalarni o'zingiz tekshiring.")],
    model_tasks=["Uchta yorqin yulduz uchun model natijalarini Astropy kodi bilan solishtiring (farq 0,01° dan kichik bo'lishi kerak).",
                 r"Siriusning Qo'qondagi kulminatsiya balandligini \(h=90^\circ-\varphi+\delta\) formulasi bilan hisoblab, model bilan solishtiring.",
                 "Galaktik tekislik va ekliptika qaysi yulduz turkumlari hududida kesishadi? Xaritadan aniqlang."],
    ai=dict(task="SI yordamida koordinata o'tkazish formulalarini keltirib chiqaring va burish matritsalari bilan tekshiring.",
            prompt="Ekvatorial koordinatalardan ekliptik koordinatalarga o'tish formulalarini burish matritsasi orqali qadam-baqadam keltirib chiqar (ε = 23,4392911°). Har bir qadamni tushuntir. So'ng Vega (α = 279,2347°, δ = 38,7837°) uchun natijani hisobla va Astropy bilan qanday tekshirishni ko'rsat. Formulalarni LaTeX'da yoz."),
    mistakes=[("«To'g'ri chiqish gradusda emas, faqat soatda bo'ladi.»", r"Ikkalasi ham ishlatiladi: \(1^{\text{h}}=15^\circ\); Astropy'da birlikni aniq ko'rsating."),
              ("«UTC — bir tekis vaqt shkalasi.»", "UTC kabisa sekundlari bilan sakraydi; uzoq muddatli hisoblarda TT yoki TDB ishlatiladi."),
              ("«Galaktik koordinatalar ekvatorial koordinatalarning surilgan ko'rinishi.»", "Bu boshqa asosiy tekislikka nisbatan burilgan tizim; o'tkazish matritsa bilan bajariladi."),
              ("«Burchak masofani Pifagor teoremasi bilan topsa bo'ladi.»", r"Sferada \(\Delta\alpha\) ga \(\cos\delta\) ko'paytuvchi va sferik formula kerak."),
              ("«JD yarim tunda boshlanadi.»", "Yulian kuni Grinvich peshinida (12:00 UT) boshlanadi; MJD esa yarim tunda.")],
    quiz=[("Galaktik koordinatalarda b = 0 nimani bildiradi?", ["Galaktik tekislikni", "Osmon ekvatorini", "Ekliptikani", "Gorizontni"], "l = 0, b = 0 — Galaktika markazi yo'nalishi."),
          ("2017-yildan beri TAI − UTC farqi qancha?", ["37 s", "32,184 s", "69,184 s", "0 s"], "Kabisa sekundlari yig'indisi 37 s."),
          ("TT va TAI orasidagi farq qancha?", ["TT = TAI + 32,184 s", "TT = TAI − 37 s", "TT = TAI", "TT = UTC + 32,184 s"], "Bu doimiy farq tarixiy efemerida vaqtiga moslash uchun kiritilgan."),
          ("MJD qanday ta'riflanadi?", ["MJD = JD − 2400000,5", "MJD = JD + 2400000,5", "MJD = JD/1000", "MJD = JD − 2451545"], "MJD yarim tunda boshlanadi va qisqaroq."),
          ("Astropy'da koordinatani boshqa tizimga o'tkazuvchi metod qaysi?", ["transform_to()", "convert()", "to_frame_now()", "rotate()"], "Masalan, vega.transform_to('galactic')."),
          ("φ = 40,5° kenglikdagi kuzatuvchi uchun Qutb yulduzining balandligi taxminan qancha?", ["≈ 40,5°", "≈ 90°", "≈ 0°", "≈ 49,5°"], "Olam qutbining balandligi geografik kenglikka teng."),
          ("Ekliptikaning ekvatorga og'ishi (J2000) qancha?", ["23,44°", "66,56°", "40,53°", "62,87°"], "ε = 23,4392911°."),
          ("1 parsek taxminan necha yorug'lik yiliga teng?", ["3,26", "1", "206 265", "9,46"], "206 265 — 1 parsekdagi astronomik birliklar soni."),
          ("Soat burchagi qanday ta'riflanadi?", ["H = S − α (mahalliy yulduz vaqti minus to'g'ri chiqish)", "H = α − S (to'g'ri chiqish minus yulduz vaqti)", "H = A − h (azimut minus balandlik)", "H = 90° − φ (kenglikka qo'shimcha burchak)"], "H = 0 bo'lganda yulduz meridianda."),
          ("Ekzoplaneta tranzitlarini aniq vaqtlashda nima uchun BJD_TDB ishlatiladi?", ["Yer orbitasi tufayli ≤ 8,3 daqiqalik kechikishni yo'qotish", 'Kabisa yillari va sekundlarini hisobga olmaslik uchun', 'Kuzatuvchining vaqt mintaqasini avtomatik kiritish uchun', 'Teleskop soatini atom soatiga moslab sozlash uchun'], "Baritsentrik vaqt Quyosh tizimi massa markaziga keltiriladi.")],
    blitz=["Nima uchun yulduzlar katalogi gorizontal koordinatalarda berilmaydi?",
           "Ekliptik koordinatalar qaysi jismlar uchun qulay?",
           "Kabisa sekundi nima uchun kiritiladi?",
           "Mahalliy yulduz vaqti va fuqarolik vaqti nima uchun farq qiladi?",
           "Quantity obyekti qanday xatolardan saqlaydi?",
           "Galaktika markazi qaysi yulduz turkumida joylashgan?"],
)

L5 = dict(
    n=5, tn=['TN2', 'TN3', 'TN7'], lit=[1, 8, 11], extra=['fits', 'howell', 'astropy22'],
    goal="FITS formatining tuzilishini, sarlavha (header) va ma'lumotlar qismlarini, CCD tasvirlarini kalibrlash (bias, dark, flat) va filtrlash usullarini hamda astronomik tasvirni to'g'ri vizuallashtirishni o'rgatish.",
    outcomes=["FITS faylning HDU tuzilishi, majburiy kalit so'zlar va WCS sarlavhasini tushuntiradi;",
              "astropy.io.fits bilan sarlavha va ma'lumotlarni o'qiydi, yozadi va tahrirlaydi;",
              "bias, dark va flat kadrlar yordamida CCD tasvirni kalibrlaydi va CCD tenglamasi bo'yicha signal/shovqinni baholaydi;",
              "median va Gauss filtrlari, sigma-qirqim va kontrast (stretch) usullarini qo'llaydi."],
    plan=["FITS formati: tarix, HDU, 2880 baytli bloklar", "Sarlavha: kalit so'zlar, BITPIX, BSCALE/BZERO, WCS",
          "astropy.io.fits bilan o'qish va yozish", "CCD kalibrlash: bias, dark, flat; CCD tenglamasi", "Filtrlash va vizuallashtirish: median, Gauss, ZScale, asinh"],
    concepts=["FITS", "HDU", "header / data", "BITPIX", "NAXIS", "WCS", "bias", "dark", "flat-field", "master kadr", "CCD tenglamasi", "median filtr", "ZScale", "asinh stretch"],
    theory=r"""
<h3>5.1. FITS formati</h3>
<p>FITS (Flexible Image Transport System) — 1981-yilda taklif etilgan va Xalqaro astronomiya ittifoqi tomonidan qo'llab-quvvatlanadigan astronomik ma'lumotlar standarti. U tasvirlar, spektrlar, jadvallar va ma'lumotlar kublarini saqlaydi. Fayl bir yoki bir nechta <b>HDU</b> (Header Data Unit) dan iborat: birlamchi HDU va kengaytmalar (<code>IMAGE</code>, <code>BINTABLE</code>, <code>TABLE</code>). Har bir HDU ASCII sarlavha va ikkilik ma'lumotlar qismidan tashkil topadi; ikkalasi ham 2880 baytli bloklarga bo'linadi. Ikkilik sonlar «katta endian» tartibida yoziladi, shuning uchun fayl istalgan kompyuterda bir xil o'qiladi.</p>
<h3>5.2. Sarlavha va kalit so'zlar</h3>
<p>Sarlavha 80 belgili kartalardan iborat: <code>KALIT = qiymat / izoh</code>, oxirida <code>END</code>. Majburiy kalitlar: <code>SIMPLE</code>, <code>BITPIX</code> (piksel turi: 8, 16, 32, 64 — butun; −32, −64 — haqiqiy), <code>NAXIS</code> va <code>NAXISn</code> (o'lchamlar). Saqlangan butun sonlar fizik qiymatga \(\text{fizik}=\text{BZERO}+\text{BSCALE}\cdot\text{saqlangan}\) formulasi bilan o'tkaziladi. Kuzatuv kalitlari: <code>DATE-OBS</code>, <code>EXPTIME</code>, <code>FILTER</code>, <code>OBJECT</code>, <code>TELESCOP</code>, <code>AIRMASS</code>. <b>WCS</b> (World Coordinate System) kalitlari — <code>CTYPE</code>, <code>CRVAL</code>, <code>CRPIX</code>, <code>CD</code> matritsasi — pikselni osmon koordinatalariga bog'laydi.</p>
<h3>5.3. FITS fayllarni o'qish</h3>
<p><code>astropy.io.fits.open()</code> faylni HDU ro'yxati sifatida ochadi; <code>hdul.info()</code> tarkibni, <code>hdul[0].header</code> sarlavhani, <code>hdul[0].data</code> esa NumPy massivini beradi. Massiv indekslari <code>[y, x]</code> tartibida va noldan boshlanadi, FITS da esa piksellar birdan sanaladi. Katta fayllar xotiraga to'liq yuklanmaydi (<code>memmap</code>). Jadvalli kengaytmalar <code>astropy.table.Table.read()</code> bilan, koordinatalar esa <code>astropy.wcs.WCS(header)</code> bilan o'qiladi.</p>
<h3>5.4. CCD tasvirni kalibrlash</h3>
<p>Xom CCD kadr bir necha hissadan iborat: elektronika siljishi — <b>bias</b>; issiqlik tufayli to'planadigan zaryad — <b>dark</b> (ekspozitsiya vaqtiga proporsional); piksellarning turlicha sezgirligi va optik vinyetlanish — <b>flat</b>; osmon foni va obyekt signali. Kalibrlash formulasi:</p>
$$S_{\text{kal}}=\frac{S_{\text{xom}}-B-D\,t}{F/\langle F\rangle}.$$
<p>Master bias, dark va flat kadrlar ko'p sonli kadrlarning medianasi sifatida olinadi — bu shovqinni kamaytiradi va kosmik nurlar izlarini yo'qotadi. Tasvir sifatini signal/shovqin nisbati belgilaydi (CCD tenglamasi):</p>
$$\frac{S}{N}=\frac{N_*}{\sqrt{N_*+n_{\text{piks}}\left(N_S+N_D+N_R^{2}\right)}},$$
<p>bu yerda \(N_*\) — yulduzdan kelgan elektronlar, \(n_{\text{piks}}\) — apertura piksellari soni, \(N_S\) va \(N_D\) — bir pikseldagi osmon va qorong'ilik signali, \(N_R\) — o'qish shovqini. Yorqin manbalar uchun \(S/N\approx\sqrt{N_*}\) (Puasson chegarasi).</p>
<h3>5.5. Filtrlash va vizuallashtirish</h3>
<p><b>Median filtr</b> impulsli shovqinni (kosmik nurlar, «issiq» piksellar) yo'qotadi va chegaralarni yaxshi saqlaydi. <b>Gauss filtri</b> tasvirni silliqlaydi; uning kengligi \(\text{FWHM}=2\sqrt{2\ln2}\,\sigma\approx2{,}355\,\sigma\). Fonni baholashda <b>sigma-qirqim</b> yulduzlarni chiqarib tashlaydi. Astronomik tasvirlarning dinamik diapazoni juda katta, shuning uchun ekranda ko'rsatishda kontrast o'zgartiriladi: chiziqli (foizli chegaralar bilan), logarifmik, <b>asinh</b> va IRAF'dan kelgan <b>ZScale</b> algoritmi (<code>astropy.visualization</code>). Muhim qoida: kontrast faqat ko'rsatish uchun, o'lchashlar esa kalibrlangan asl ma'lumotlarda bajariladi.</p>
""",
    example=dict(
        title="Ishlangan misol: CCD tenglamasi",
        cond=r"Yulduzdan apertura ichida \(N_*=10\,000\) elektron yig'ildi, \(n_{\text{piks}}=50\), bir pikseldagi osmon foni \(N_S=100\) e⁻, qorong'ilik signali \(N_D=5\) e⁻, o'qish shovqini \(N_R=10\) e⁻. Signal/shovqin nisbatini toping. O'qish shovqini 5 e⁻ bo'lgan kamera qancha natija beradi?",
        sol=r"""<p>\(S/N=10\,000/\sqrt{10\,000+50\,(100+5+100)}=10\,000/\sqrt{20\,250}\approx70{,}3\).</p>
<p>\(N_R=5\) da: \(10\,000/\sqrt{10\,000+50\,(105+25)}=10\,000/\sqrt{16\,500}\approx77{,}8\). Xira obyektlar uchun o'qish shovqinining hissasi yanada muhim.</p>""",
        check=r"Puasson chegarasi: \(\sqrt{10\,000}=100\) — real S/N bundan har doim kichik."),
    code=dict(title="sintetik kadrni kalibrlash va FITS ga yozish", src=r'''
import numpy as np
from astropy.io import fits
from scipy.ndimage import median_filter

rng = np.random.default_rng(1)
ny, nx, t = 100, 160, 60.0                                   # o'lcham va ekspozitsiya, s
y, x = np.mgrid[:ny, :nx]
bias = 400 + 6 * np.sin(0.9 * x)                             # ustun naqshi, ADU
dark = 0.04 + 2.0 * (rng.random((ny, nx)) < 0.01)            # e-/s, issiq piksellar
flat = 1 - 0.32 * (((x - nx/2) / (nx/2))**2 + ((y - ny/2) / (ny/2))**2)
sky  = 6.0 * t
star = 2600 * t * np.exp(-((x - 96)**2 + (y - 44)**2) / (2 * 1.3**2)) / (2 * np.pi * 1.3**2)
signal = flat * (sky + star) + dark * t
raw = bias + signal + rng.normal(0, np.sqrt(signal + 8**2))

cal = (raw - bias - dark * t) / flat                         # bias, dark va flat tuzatmasi
cal = median_filter(cal, size=3)                             # impulsli shovqinni kamaytirish
print("fon: o'rtacha = %.1f, std = %.1f" % (cal[4:20, 4:30].mean(), cal[4:20, 4:30].std()))

hdr = fits.Header()
hdr["OBJECT"], hdr["EXPTIME"], hdr["BUNIT"] = "SINTETIK", t, "electron"
hdr["HISTORY"] = "bias, dark, flat va median 3x3 tuzatmalari qo'llandi"
fits.PrimaryHDU(cal.astype(np.float32), header=hdr).writeto("kalibrlangan.fits", overwrite=True)
print(fits.getheader("kalibrlangan.fits")["EXPTIME"], fits.getdata("kalibrlangan.fits").shape)
''', out='''fon: o'rtacha = 360.2, std = 11.8
60.0 (100, 160)'''),
    model_intro="Model uch sahnadan iborat: CCD sensor va undagi kadr, kadr relyefi (balandlik — piksel qiymati) hamda kalibrlash bosqichlarini taqqoslash. Xom kadrdan boshlab kalibrlash qadamlarini birma-bir yoqing va fon statistikasi hamda yulduz signal/shovqin nisbatini kuzating.",
    tour=[({'s': 'sensor', 't': 60, 'bias': False, 'dark': False, 'flat': False, 'med': False, 'str': '#0'}, "Bu CCD sensor va undagi sintetik kadr. Oltmish sekundlik ekspozitsiya, hali hech qanday kalibrlash qilinmagan. Fon notekis: chetlari qorong'i, chang zarralarining halqasimon izlari, issiq piksellar va kosmik nur izlari bor."),
          ({'s': 'relyef'}, "Kadr relyefiga o'tamiz: balandlik piksel qiymatini bildiradi, yulduzlar cho'qqilar bo'lib ko'rinadi. Sariq halqa fotometrik apertura, havorang to'rtburchak fon shovqini o'lchanadigan maydon."),
          ({'bias': True, 'dark': True}, "Bias va qorong'ilik tokini ayiramiz. Ustun naqshi va issiq piksellarning ko'pchiligi yo'qoldi, fon nol atrofiga tushdi."),
          ({'flat': True}, "Flat kadrga bo'lamiz. Vinyetlanish, ya'ni chetlarning qorayishi, va chang zarralarining halqasimon izlari tekislandi."),
          ({'med': True}, 'Median filtr kosmik nurlar izlari va qolgan nuqsonli piksellarni olib tashlaydi, lekin yulduz tasvirlarini biroz yoyadi.'),
          ({'s': 'taqqoslash', 't': 300, 'str': '#2'}, 'Uchinchi sahnada beshta kadr ketma-ket: xom kadrdan median filtrgacha. Ekspozitsiya uch yuz sekund, asinx kontrasti. Jadvalda har bosqichdan keyingi fon sathi, shovqin, notekislik va signal-shovqin nisbati solishtirilgan.')],
    model_tasks=["Har bir kalibrlash qadamidan keyin fon σ ni yozib, jadval tuzing. Qaysi qadam eng katta yaxshilanish beradi?",
                 r"Ekspozitsiyani 10, 60, 300 s qilib, yulduz S/N qiymatini yozing va \(S/N\propto\sqrt{t}\) qonuniyatini tekshiring.",
                 "Median filtrning salbiy ta'sirini (yulduz profili kengayishini) qanday kamaytirish mumkin? Taklif bering."],
    ai=dict(task="SI ga haqiqiy teleskop FITS sarlavhasini (o'zingiz yuklab olgan fayldan) tahlil qildiring va har bir kalit so'z ma'nosini tekshiring.",
            prompt="Quyida FITS fayl sarlavhasidan parcha bor. Har bir kalit so'z (SIMPLE, BITPIX, NAXIS, EXPTIME, DATE-OBS, CTYPE1, CRVAL1, CRPIX1, CD1_1 va h.k.) nimani bildirishini jadval ko'rinishida tushuntir. Qaysi kalitlar majburiy? WCS kalitlaridan pikselning osmon koordinatasini qanday hisoblash mumkin? Astropy kodini yozma — faqat tushuntir.\n[SARLAVHA]"),
    mistakes=[("«FITS massivining birinchi indeksi x (ustun).»", "NumPy'da tartib <code>[y, x]</code> (qator, ustun); FITS NAXIS1 esa x o'qiga mos keladi."),
              ("«Bias va dark bitta narsa.»", "Bias — ekspozitsiyaga bog'liq bo'lmagan siljish; dark esa vaqtga proporsional issiqlik signali."),
              ("«Flat kadrga ayirish kerak.»", "Flat ko'paytuvchi effekt (sezgirlik), shuning uchun unga bo'linadi; avval flatning o'zi normallashtiriladi."),
              ("«Asinh yoki log stretch qilingan tasvirda fotometriya qilish mumkin.»", "Stretch faqat ko'rsatish uchun; o'lchashlar chiziqli, kalibrlangan ma'lumotda bajariladi."),
              ("«Median filtr har doim foydali.»", "U yulduz profillarini buzadi va oqimni o'zgartiradi; aniq fotometriyada ehtiyotkorlik bilan qo'llaniladi.")],
    quiz=[("FITS fayldagi bloklar hajmi qancha?", ["2880 bayt", "1024 bayt", "4096 bayt", "80 bayt"], "80 belgili 36 ta karta = 2880 bayt."),
          ("BITPIX = −32 nimani bildiradi?", ["32 bitli haqiqiy (float) piksellar", "32 bitli butun sonlar", '8 bitli ishorali butun sonlar', "Siqilgan (compressed) ma'lumot"], "Manfiy qiymat — IEEE suzuvchi nuqtali son."),
          ("Kalibrlash formulasida flat qanday qo'llaniladi?", ["Normallangan flat'ga bo'linadi", "Flat ayiriladi", "Flat qo'shiladi", "Flat kvadratga ko'tariladi"], "Flat ko'paytuvchi sezgirlik farqini tuzatadi."),
          ("Master bias nima uchun ko'p kadrlarning medianasi sifatida olinadi?", ["Shovqinni kamaytirib, kosmik nurlarni yo'qotish", 'Master kadr fayl hajmini kichraytirish uchun', "Tasvir kontrastini yaxshilab ko'rsatish uchun", 'Kadrning WCS koordinatalarini hisoblash uchun'], "Mediana chetga chiqqan qiymatlarga chidamli."),
          ("Yorqin yulduz uchun S/N qanday yaqinlashadi?", [r"\(\sqrt{N_*}\)", r"\(N_*\)", r"\(N_*^2\)", r"\(1/N_*\)"], "Puasson shovqini ustun keladi."),
          ("Gauss profili uchun FWHM va σ orasidagi bog'lanish?", ["FWHM ≈ 2,355σ", "FWHM = σ", "FWHM = 2σ", "FWHM ≈ 0,4σ"], r"\(2\sqrt{2\ln2}\approx2{,}355\)."),
          ("Kosmik nur izlarini yo'qotishga eng mos filtr qaysi?", ["Median filtr", "Chiziqli kontrast", "Fure filtri bilan kuchaytirish", "Gamma tuzatish"], "Median filtr impulsli shovqinni yaxshi yo'qotadi."),
          ("WCS kalit so'zlari nima uchun kerak?", ["Pikselni osmon koordinatalariga bog'lash", "Fayldagi massiv o'lchamlarini ko'rsatish uchun", 'Kuzatuvchi va teleskop nomini saqlash uchun', "Ma'lumot siqish turini belgilash uchun"], "CTYPE, CRVAL, CRPIX, CD matritsasi."),
          ("Astropy'da FITS faylni ochish uchun qaysi funksiya ishlatiladi?", ["fits.open()", "pd.read_fits()", "np.loadfits()", "plt.imread()"], "Kontekst menejeri bilan: with fits.open(fn) as hdul."),
          ("Fizik qiymat saqlangan butun sondan qanday olinadi?", ["BZERO + BSCALE × saqlangan", 'BSCALE × BZERO × saqlangan', "saqlangan / NAXIS", "BITPIX × saqlangan"], "Butun sonli siqilgan ma'lumotlar uchun.")],
    blitz=["Nima uchun astronomiyada JPEG emas, FITS formatidan foydalaniladi?",
           "Dark kadrni qanday sharoitda olish kerak?",
           "Flat kadr qanday olinadi (gumbaz, osmon shafag'i)?",
           "CCD kamerani sovutish nima uchun kerak?",
           "ZScale algoritmi qanday ishlaydi?",
           "Sarlavhadagi HISTORY kartalari nima uchun foydali?"],
)

LECTURES_A = [L1, L2, L3, L4, L5]
