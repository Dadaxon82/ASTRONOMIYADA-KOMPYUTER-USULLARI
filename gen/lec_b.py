"""M6–M10 ma'ruzalari mazmuni."""

L6 = dict(
    n=6, tn=['TN1', 'TN8'], lit=[2, 3, 7, 10, 12], extra=['hairer', 'danby', 'curtis'],
    goal="Ikki jism masalasini harakat tenglamalari asosida tahlil qilish, oddiy differensial tenglamalarni Eyler, Runge–Kutta va simplektik (leapfrog) usullari bilan sonli yechish hamda natijaning aniqligini saqlanish qonunlari orqali tekshirishni o'rgatish.",
    outcomes=["ikki jism masalasini nisbiy harakat tenglamasiga keltiradi, energiya va impuls momenti integrallarini yozadi;",
              "Keplerning uchta qonuni va vis-viva formulasidan orbital elementlarni hisoblaydi;",
              "Eyler, RK2, RK4 va leapfrog usullarini dasturlaydi, ularning tartibi va barqarorligini taqqoslaydi;",
              "scipy.integrate.solve_ivp bilan moslashuvchan qadamli yechim oladi va natijani yaqinlashish testi bilan tekshiradi."],
    plan=["Ikki jism masalasi va saqlanish qonunlari", "Kepler qonunlari, vis-viva formulasi, orbital elementlar",
          "Koshi masalasi: holat vektori va birinchi tartibli tizim", "Eyler, RK2, RK4 usullari va ularning xatosi",
          "Moslashuvchan qadam (RK45, DOP853) va simplektik integratorlar"],
    concepts=[r"keltirilgan massa", r"\(\mu=G(m_1+m_2)\)", "vis-viva", "ekssentrisitet e", "katta yarim o'q a", "Koshi masalasi", "lokal va global xato", "RK4", "leapfrog (Verle)", "simplektik integrator", "solve_ivp", "yaqinlashish testi"],
    theory=r"""
<h3>6.1. Ikki jism masalasi</h3>
<p>Ikki nuqtaviy massa \(m_1\) va \(m_2\) faqat o'zaro tortishish ta'sirida harakatlansin. Massa markazi to'g'ri chiziq bo'ylab tekis harakatlanadi, nisbiy radius-vektor \(\mathbf r=\mathbf r_2-\mathbf r_1\) esa bitta tenglamaga bo'ysunadi:</p>
$$\ddot{\mathbf r}=-\frac{\mu\,\mathbf r}{r^{3}},\qquad \mu=G\,(m_1+m_2).$$
<p>Bu tizimning ikkita asosiy integrali bor: solishtirma energiya \(\varepsilon=\tfrac{v^2}{2}-\tfrac{\mu}{r}\) va solishtirma impuls momenti \(\mathbf h=\mathbf r\times\mathbf v\). Ularning saqlanishidan orbita konus kesimi ekani kelib chiqadi:</p>
$$r=\frac{a\,(1-e^{2})}{1+e\cos\nu},\qquad \varepsilon=-\frac{\mu}{2a},\qquad v^{2}=\mu\Big(\frac{2}{r}-\frac{1}{a}\Big).$$
<p>Oxirgi ifoda <b>vis-viva</b> formulasi deyiladi: istalgan nuqtadagi tezlik va masofadan katta yarim o'q topiladi. Keplerning qonunlari: (1) orbita — fokusida markaziy jism bo'lgan ellips; (2) radius-vektor teng vaqtlarda teng yuzalar chizadi, \(dA/dt=h/2\); (3) \(T^{2}=4\pi^{2}a^{3}/\mu\). Astronomik birliklarda (a.b., yil, Quyosh massasi) \(\mu=4\pi^{2}\) va \(T[\text{yil}]=a[\text{a.b.}]^{3/2}\) — bu sonli hisoblarni soddalashtiradi va katta sonlardan qutqaradi.</p>
<h3>6.2. Differensial tenglamani sonli yechishga tayyorlash</h3>
<p>Ikkinchi tartibli tenglama holat vektori \(\mathbf y=(x,\,y,\,v_x,\,v_y)\) kiritilib, birinchi tartibli tizimga aylantiriladi: \(\dot{\mathbf y}=\mathbf f(t,\mathbf y)\), boshlang'ich shart \(\mathbf y(t_0)=\mathbf y_0\) (Koshi masalasi). Sonli usul vaqtni \(h\) qadamlarga bo'lib, \(\mathbf y_{n+1}\) ni \(\mathbf y_n\) orqali taxminiy hisoblaydi. Bir qadamdagi xato — <b>lokal</b>, butun oraliqda yig'ilgani — <b>global</b> xato deyiladi; agar global xato \(O(h^{p})\) bo'lsa, usul \(p\)-tartibli.</p>
<h3>6.3. Eyler va Runge–Kutta usullari</h3>
<p><b>Eyler usuli</b> \(\mathbf y_{n+1}=\mathbf y_n+h\,\mathbf f(t_n,\mathbf y_n)\) birinchi tartibli: qadamni 10 marta kamaytirish xatoni faqat 10 marta kamaytiradi. Orbital masalada u energiyani tizimli oshiradi va sayyora spiral bo'ylab «qochib ketadi». <b>RK2</b> (o'rta nuqta usuli) qadam o'rtasidagi hosiladan foydalanadi va ikkinchi tartibli. Klassik <b>RK4</b> to'rtta hosila bahosini tortilgan holda birlashtiradi:</p>
$$\mathbf k_1=\mathbf f(t_n,\mathbf y_n),\quad \mathbf k_2=\mathbf f\big(t_n+\tfrac h2,\ \mathbf y_n+\tfrac h2\mathbf k_1\big),\quad \mathbf k_3=\mathbf f\big(t_n+\tfrac h2,\ \mathbf y_n+\tfrac h2\mathbf k_2\big),\quad \mathbf k_4=\mathbf f(t_n+h,\ \mathbf y_n+h\mathbf k_3),$$
$$\mathbf y_{n+1}=\mathbf y_n+\frac{h}{6}\left(\mathbf k_1+2\mathbf k_2+2\mathbf k_3+\mathbf k_4\right).$$
<p>RK4 ning global xatosi \(O(h^{4})\): qadamni ikki marta kamaytirsak, xato taxminan 16 marta kamayadi. Bu xossa dasturni tekshirishning eng ishonchli usuli — <b>yaqinlashish testi</b>.</p>
<h3>6.4. Moslashuvchan qadam</h3>
<p>Cho'zilgan orbitada jism perigeliyda tez, afeliyda sekin harakatlanadi, shuning uchun doimiy qadam samarasiz. Ichma-ich joylashgan Runge–Kutta juftliklari (Dorman–Prins RK45, DOP853) har qadamda xatoni baholaydi va qadamni avtomatik o'zgartiradi. SciPy'da: <code>solve_ivp(f, (t0, t1), y0, method="DOP853", rtol=1e-10, atol=1e-12)</code>. Nisbiy (<code>rtol</code>) va absolyut (<code>atol</code>) chegaralar masala o'lchamiga mos tanlanadi.</p>
<h3>6.5. Simplektik integratorlar</h3>
<p>Gamilton tizimlarida fazaviy hajm saqlanadi. Bu xossani saqlaydigan usullar <b>simplektik</b> deyiladi. Eng sodda vakili — <b>leapfrog</b> (tezlik bo'yicha Verle) usuli, «tepki–siljish–tepki» (KDK) sxemasi:</p>
$$\mathbf v_{n+1/2}=\mathbf v_n+\tfrac h2\,\mathbf a(\mathbf r_n),\qquad \mathbf r_{n+1}=\mathbf r_n+h\,\mathbf v_{n+1/2},\qquad \mathbf v_{n+1}=\mathbf v_{n+1/2}+\tfrac h2\,\mathbf a(\mathbf r_{n+1}).$$
<p>U atigi ikkinchi tartibli, lekin energiya xatosi o'smaydi — faqat cheklangan amplitudada tebranadi. Shuning uchun milliardlab yil davom etadigan Quyosh tizimi va galaktika simulyatsiyalarida aynan simplektik usullar ishlatiladi. Yerning aylana orbitasida \(h=0{,}01\) yil qadam bilan bir aylanishdan keyin: Eyler uchun \(|\Delta E/E|\approx0{,}35\), RK4 uchun \(1{,}7\cdot10^{-7}\), leapfrog uchun \(4\cdot10^{-12}\); biroq leapfrogning faza xatosi (\(8\cdot10^{-3}\) a.b.) RK4 nikidan (\(3\cdot10^{-6}\) a.b.) katta. Har bir usulning kuchli va zaif tomoni bor.</p>
""",
    example=dict(
        title="Ishlangan misol: perigeliydagi tezlikdan orbita",
        cond=r"Sayyora Quyoshdan \(r=1\) a.b. masofada, radius-vektorga tik yo'nalishda \(v=1{,}15\,v_{\text{ayl}}\) tezlik bilan harakatlanmoqda (\(v_{\text{ayl}}=2\pi\) a.b./yil). Katta yarim o'q, ekssentrisitet, davr va afeliy masofasini toping.",
        sol=r"""<p>Vis-viva: \(v^{2}=4\pi^{2}\cdot1{,}3225=4\pi^{2}\,(2-1/a)\Rightarrow a=1/(2-1{,}3225)\approx1{,}476\) a.b.</p>
<p>Boshlang'ich nuqta perigeliy: \(r_p=a(1-e)=1\Rightarrow e=1-1/a\approx0{,}3225\). Davr \(T=a^{3/2}\approx1{,}793\) yil, afeliy \(r_a=a(1+e)\approx1{,}952\) a.b.</p>""",
        check=r"Tik otilgan jism uchun \(e=f^{2}-1\) (\(f=v/v_{\text{ayl}}\)): \(1{,}15^{2}-1=0{,}3225\) — mos."),
    code=dict(title="RK4 va DOP853 bilan orbita", src=r'''
import numpy as np
from scipy.integrate import solve_ivp

MU = 4 * np.pi**2                                # a.b.^3/yil^2 (Quyosh massasi)

def f(t, y):
    x, yy, vx, vy = y
    r3 = (x * x + yy * yy) ** 1.5
    return np.array([vx, vy, -MU * x / r3, -MU * yy / r3])

def rk4(f, y0, h, n):
    y = np.array(y0, float)
    for i in range(n):
        t = i * h
        k1 = f(t, y); k2 = f(t + h/2, y + h/2 * k1)
        k3 = f(t + h/2, y + h/2 * k2); k4 = f(t + h, y + h * k3)
        y = y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    return y

energy = lambda y: 0.5 * (y[2]**2 + y[3]**2) - MU / np.hypot(y[0], y[1])

y0 = np.array([1.0, 0.0, 0.0, 1.15 * 2 * np.pi])  # perigeliy: r = 1 a.b., v = 1,15 v_ayl
a = 1 / (2 - 1.15**2); T = a**1.5
print(f"a = {a:.4f} a.b., e = {1.15**2 - 1:.4f}, T = {T:.4f} yil")

for n in (500, 1000, 2000):                      # yaqinlashish testi
    y = rk4(f, y0, T / n, n)
    print(f"RK4, n = {n:4d}: |ΔE/E| = {abs(energy(y) / energy(y0) - 1):.2e}, "
          f"boshlang'ich nuqtagacha = {np.hypot(y[0] - 1, y[1]):.2e} a.b.")

sol = solve_ivp(f, (0, T), y0, method="DOP853", rtol=1e-10, atol=1e-12)
print("DOP853: qadamlar =", sol.t.size - 1, " |ΔE/E| =", f"{abs(energy(sol.y[:, -1]) / energy(y0) - 1):.1e}")
''', out='''a = 1.4760 a.b., e = 0.3225, T = 1.7932 yil
RK4, n =  500: |ΔE/E| = 6.56e-10, boshlang'ich nuqtagacha = 5.52e-08 a.b.
RK4, n = 1000: |ΔE/E| = 2.05e-11, boshlang'ich nuqtagacha = 3.25e-09 a.b.
RK4, n = 2000: |ΔE/E| = 6.39e-13, boshlang'ich nuqtagacha = 1.97e-10 a.b.
DOP853: qadamlar = 38  |ΔE/E| = 2.5e-10'''),
    model_intro="Model uch sahnadan iborat: tanlangan usuldagi orbita, to'rt usulni bir vaqtda taqqoslash va usul tartibini qadam bo'yicha tekshirish. Usul va qadamni tanlang: orbita va energiya xatosi bir vaqtda ko'rsatiladi.",
    tour=[({'s': 'orbita', 'm': '#2', 'f': 1.15, 'lh': -2, 'sp': 1.2}, "Bu Quyosh atrofidagi sayyora orbitasi uch o'lchamli fazoda. Usul Runge–Kutta to'rtinchi tartibli, qadam yuzdan bir yil. Orbita yopiq, uzuq chiziqli aniq ellips bilan ustma-ust tushadi, energiyaning nisbiy xatosi juda kichik."),
          ({'m': '#0'}, "Eyler usuliga o'tamiz. Sayyora har aylanishda tashqariga siljiydi va orbita spiralga aylanadi: Eyler usuli energiyani sun'iy ravishda oshiradi."),
          ({'lh': -3}, "Qadamni o'n marta kamaytirsak ham, Eyler usulining xatosi faqat taxminan o'n marta kamayadi, chunki bu birinchi tartibli usul."),
          ({'s': 'taqqoslash', 'lh': -2}, "Ikkinchi sahnada to'rt usul bir xil boshlang'ich shartdan parallel hisoblanadi. Leapfrog simplektik usul: energiya xatosi o'smaydi, faqat tebranadi. Shuning uchun u uzoq muddatli orbital simulyatsiyalarda keng qo'llaniladi."),
          ({'s': 'tartib', 'f': 0.8}, "Uchinchi sahnada xato qadamga bog'liq ustunlar bilan ko'rsatilgan. Log–log grafikda qiyalik usul tartibini beradi: Eyler uchun bir, Runge–Kutta uchun to'rt. Boshlang'ich tezlik kichik, orbita cho'zilgan ellips.")],
    model_tasks=["Har bir usul uchun h = 0,01 yil qadamda 5 aylanishdan keyingi |ΔE/E| ni jadvalga yozing.",
                 "RK4 da qadamni ikki marta kamaytirib, energiya xatosi taxminan necha marta kamayishini tekshiring.",
                 "f = 1,3 bo'lganda leapfrog orbitasi yopiq qoladigan eng katta qadamni toping."],
    ai=dict(task="O'zingiz yozgan RK4 funksiyasini SI ga tekshirtiring: u xatoni topishi va yaqinlashish testini taklif qilishi kerak, lekin to'g'ri kodni o'zi yozib bermasin.",
            prompt="Men ikki jism masalasi uchun RK4 integratorini yozdim (kod pastda). Kodni qayta yozma. Vazifang:\n1) Mantiqiy xatolar bormi (k2, k3, k4 argumentlari, qadam, vaqt)?\n2) Energiya va impuls momenti saqlanishini qanday tekshirishni tushuntir.\n3) Qadamni 2 marta kamaytirganda global xato qanday o'zgarishi kerakligini ayt va buni tekshiradigan test rejasini tuz.\n[KODIM]"),
    mistakes=[("«Qadam kichik bo'lsa, Eyler usuli ham yetarli.»", "Eyler usuli birinchi tartibli va energiyani tizimli oshiradi; uzoq muddatli orbitalar uchun yaroqsiz."),
              ("«RK4 energiyani aniq saqlaydi.»", "RK4 simplektik emas: xato kichik bo'lsa ham vaqt o'tishi bilan yig'iladi."),
              ("«Leapfrog har jihatdan RK4 dan yaxshi.»", "Leapfrog energiyani yaxshi saqlaydi, lekin ikkinchi tartibli: qisqa muddatda faza xatosi kattaroq."),
              ("«Doimiy qadam har doim yetarli.»", "Cho'zilgan orbitalarda perigeliy yaqinida qadam kichrayishi kerak; moslashuvchan usullar samaraliroq."),
              ("«Hisobni SI birliklarida qilish eng to'g'ri.»", r"\(10^{30}\) va \(10^{-11}\) tartibidagi sonlar bilan ishlash noqulay; a.b.–yil–M☉ birliklari sodda va barqaror.")],
    quiz=[("Ikki jism masalasida gravitatsion parametr μ qanday ifodalanadi?", [r"\(G(m_1+m_2)\)", r"\(Gm_1m_2\)", r"\(G/(m_1+m_2)\)", r"\(m_1+m_2\)"], "Nisbiy harakat tenglamasida yig'indi massa qatnashadi."),
          ("Vis-viva formulasi qaysi?", [r"\(v^{2}=\mu(2/r-1/a)\)", r"\(v=\mu/r\)", r"\(v^{2}=\mu a\)", r"\(v=2\pi a/T\) (har doim)"], "Energiya saqlanishidan kelib chiqadi."),
          ("Klassik RK4 usulining global xato tartibi qanday?", [r"\(O(h^{4})\)", r"\(O(h)\)", r"\(O(h^{2})\)", r"\(O(h^{6})\)"], r"Lokal xato \(O(h^{5})\), global \(O(h^{4})\)."),
          ("Eyler usuli bilan hisoblangan orbitada energiya odatda qanday o'zgaradi?", ["Ortadi — sayyora spiral bo'ylab uzoqlashadi", "Aniq saqlanadi", "Nolga teng bo'ladi", "Har doim tebranadi, lekin o'zgarmaydi"], "Eyler usuli fazaviy hajmni kengaytiradi."),
          ("Qaysi usul simplektik?", ["Leapfrog (Verle)", 'Eyler (oshkor)', 'RK4 (klassik)', 'RK45 (Dorman–Prins)'], "Leapfrog fazaviy hajmni saqlaydi."),
          ("a.b., yil va Quyosh massasi birliklarida μ ga teng?", [r"\(4\pi^{2}\)", "1", r"\(2\pi\)", r"\(6{,}674\cdot10^{-11}\)"], r"Keplerning 3-qonuni: \(T^2=4\pi^2a^3/\mu\), Yer uchun T = 1, a = 1."),
          ("Katta yarim o'q 4 marta ortsa, orbital davr necha marta ortadi?", ["8", "4", "16", "2"], r"\(T\propto a^{3/2}=4^{3/2}=8\)."),
          ("SciPy'da Koshi masalasini moslashuvchan qadam bilan yechuvchi funksiya qaysi?", ["solve_ivp", "quad", "curve_fit", "fsolve"], "scipy.integrate.solve_ivp — RK45, DOP853, LSODA va boshqalar."),
          ("RK4 da qadam ikki marta kamaytirilsa, global xato taxminan qanday o'zgaradi?", ["16 marta kamayadi", "2 marta kamayadi", "4 marta kamayadi", "O'zgarmaydi"], r"\(2^{4}=16\)."),
          ("Ikkinchi tartibli harakat tenglamasi sonli yechish uchun qanday tayyorlanadi?", ["Holat vektori (x, y, vx, vy) kiritilib, birinchi tartibli tizimga keltiriladi", "Tenglama avval ikki marta analitik integrallanib, so'ng hisoblanadi", 'Ikkinchi hosila kichik deb tashlab yuboriladi va tizim soddalashadi', 'Laplas almashtirishi bilan algebraik tenglamaga keltiriladi'], "Har qanday ODE tizimi shu ko'rinishga keltiriladi.")],
    blitz=["Keplerning uchta qonunini ayting va qaysi saqlanish qonuni bilan bog'liqligini tushuntiring.",
           "Lokal va global xato farqi nimada?",
           "Nima uchun integratorni energiya saqlanishi bilan tekshirish qulay?",
           "Moslashuvchan qadam qanday tanlanadi?",
           "«Simplektik» so'zi nimani anglatadi?",
           "Yaqinlashish testi qanday o'tkaziladi?"],
)

L7 = dict(
    n=7, tn=['TN1', 'TN6', 'TN8'], lit=[2, 3, 7, 12], extra=['aarseth', 'rebound', 'barnes', 'murray', 'wisdom'],
    goal="N-jism masalasining tenglamalari va xossalarini, to'g'ridan-to'g'ri yig'indi, yumshatish, daraxt va simplektik usullarni hamda Quyosh tizimi va cheklangan uch jism masalasini kompyuterda simulyatsiya qilishni o'rgatish.",
    outcomes=["N-jism harakat tenglamalarini yozadi va saqlanadigan kattaliklarni sanab beradi;",
              "to'g'ridan-to'g'ri yig'indi algoritmini vektorlashtirib dasturlaydi va uning O(N²) murakkabligini tahlil qiladi;",
              "yumshatish parametri, qadam mezoni va leapfrog integratorini to'g'ri tanlaydi;",
              "Quyosh–Yer–Oy tizimini modellashtiradi, Hill sferasi va Lagranj nuqtalarini hisoblaydi."],
    plan=["N-jism masalasi: tenglamalar, integrallar, xaotiklik", "Kuchlarni hisoblash: to'g'ridan-to'g'ri yig'indi, yumshatish, daraxt va to'r usullari",
          "Integratorlar: leapfrog, Visdom–Xolman, Ermit, IAS15", "Quyosh tizimi modeli: baritsentr, boshlang'ich shartlar, efemeridalar",
          "Cheklangan uch jism masalasi: Yakobi integrali, Hill sferasi, Lagranj nuqtalari"],
    concepts=["N-jism masalasi", r"\(O(N^{2})\)", r"yumshatish \(\varepsilon\)", "Barns–Xat daraxti", "PM (zarra–to'r) usuli", "KDK leapfrog", "baritsentr", "Yakobi doimiysi", "Hill sferasi", "Lagranj nuqtalari", "troyan asteroidlar", "xaos"],
    theory=r"""
<h3>7.1. N-jism masalasi</h3>
<p>\(N\) ta nuqtaviy massa o'zaro tortishish ta'sirida harakatlanadi:</p>
$$\ddot{\mathbf r}_i=-G\sum_{j\neq i}\frac{m_j\,(\mathbf r_i-\mathbf r_j)}{|\mathbf r_i-\mathbf r_j|^{3}},\qquad i=1,\dots,N.$$
<p>Tizimda 10 ta klassik integral bor: to'liq energiya, impuls (3 ta), impuls momenti (3 ta) va massa markazining harakati (3 ta). \(N\ge3\) da umumiy analitik yechim mavjud emas (Puankare), harakat esa ko'pincha <b>xaotik</b>: boshlang'ich shartlardagi kichik farq vaqt o'tishi bilan eksponensial ortadi. Shuning uchun N-jism masalasi deyarli faqat sonli yechiladi.</p>
<h3>7.2. Kuchlarni hisoblash</h3>
<p><b>To'g'ridan-to'g'ri yig'indi</b> har bir juftlikni hisoblaydi: \(N(N-1)/2\) ta juftlik, ya'ni \(O(N^{2})\) amal. Bir million zarra uchun bir qadamda \(5\cdot10^{11}\) juftlik — bu juda ko'p. Yulduz to'dalari va galaktikalar kabi to'qnashuvsiz tizimlarda yaqin uchrashuvlar soxta katta tezlanish bermasligi uchun <b>yumshatish</b> kiritiladi:</p>
$$\mathbf a_i=-G\sum_{j\neq i}\frac{m_j\,(\mathbf r_i-\mathbf r_j)}{\left(|\mathbf r_i-\mathbf r_j|^{2}+\varepsilon^{2}\right)^{3/2}}.$$
<p>Katta \(N\) uchun yaqinlashuvchi usullar ishlatiladi: <b>Barns–Xat daraxti</b> uzoqdagi zarralar guruhini bitta massa bilan almashtiradi va \(O(N\log N)\) murakkablik beradi; <b>zarra–to'r (PM)</b> usuli potensialni Fure almashtirishi bilan hisoblaydi; ularning gibridlari (TreePM) kosmologik simulyatsiyalarda (GADGET) ishlatiladi. Hisoblar GPU va superkompyuterlarda parallel bajariladi (15-ma'ruza).</p>
<h3>7.3. Integratorlar va qadam tanlash</h3>
<p>Uzoq muddatli simulyatsiyalarda simplektik <b>KDK leapfrog</b> asosiy usul hisoblanadi (6-ma'ruza). Sayyora tizimlari uchun <b>Visdom–Xolman</b> usuli Kepler harakatini aniq, o'zaro ta'sirni esa tuzatma sifatida hisoblaydi va katta qadam bilan ishlaydi. Yulduz to'dalarida to'rtinchi tartibli <b>Ermit</b> usuli, REBOUND paketida esa moslashuvchan yuqori tartibli <b>IAS15</b> mavjud. Qadam odatda eng qisqa orbital davrning 1/100–1/1000 qismi yoki \(\Delta t=\eta\sqrt{\varepsilon/|\mathbf a|}\) mezoni bilan tanlanadi. Natija energiya va impuls saqlanishi, vaqt bo'yicha teskarilanuvchanlik hamda qadamni kamaytirganda yaqinlashish bilan tekshiriladi.</p>
<h3>7.4. Quyosh tizimi modeli</h3>
<p>Geliotsentrik tizim qulay, lekin inersial emas; aniq hisoblar Quyosh tizimi <b>baritsentri</b>ga nisbatan olib boriladi. Masalan, Quyosh–Yupiter massa markazi Quyosh markazidan taxminan 742 000 km uzoqlikda, ya'ni Quyosh sirtidan tashqarida. Haqiqiy boshlang'ich shartlar JPL Horizons efemeridalaridan olinadi (<code>astroquery.jplhorizons</code>). O'quv modelida esa a.b., yil va Quyosh massasi birliklarida \(G=4\pi^{2}\) olinadi.</p>
<h3>7.5. Cheklangan uch jism masalasi</h3>
<p>Uchinchi jism massasi juda kichik va ikkita asosiy jism aylana orbitada aylanadi deb faraz qilinsa, ular bilan birga aylanuvchi sanoq tizimida <b>effektiv potensial</b> kiritiladi:</p>
$$\Phi_{\text{eff}}=-\frac{1-\mu}{r_1}-\frac{\mu}{r_2}-\frac{x^{2}+y^{2}}{2},\qquad C_J=-2\Phi_{\text{eff}}-v^{2}=\text{const}.$$
<p>Yakobi doimiysi \(C_J\) saqlanadi va jism kira olmaydigan sohani (nol tezlik egri chiziqlari) belgilaydi. Potensial gradienti nolga teng bo'lgan beshta muvozanat nuqtasi — <b>Lagranj nuqtalari</b>: L1, L2, L3 asosiy jismlarni tutashtiruvchi chiziqda, L4 va L5 esa teng tomonli uchburchak uchlarida. \(\mu<0{,}0385\) bo'lsa, L4 va L5 barqaror — Yupiterning troyan asteroidlari shu nuqtalar atrofida. Kichik jism ta'sir doirasi <b>Hill radiusi</b> bilan baholanadi: \(r_H\approx a\,\big(m/3M\big)^{1/3}\); L1 va L2 nuqtalari ham taxminan shu masofada.</p>
""",
    example=dict(
        title="Ishlangan misol: Yerning Hill sferasi va Oy",
        cond=r"Yer massasi \(m=3{,}003\cdot10^{-6}\,M_\odot\), orbita radiusi \(a=1{,}496\cdot10^{8}\) km. Yerning Hill radiusini va Oyning Yerga nisbatan orbital tezligini (\(r=384\,400\) km) toping. Oy Hill sferasi ichidami?",
        sol=r"""<p>\(r_H=a\,(m/3M)^{1/3}=1{,}496\cdot10^{8}\cdot(1{,}001\cdot10^{-6})^{1/3}\approx1{,}50\cdot10^{6}\) km — L1 va L2 nuqtalari ham shu masofada (JWST teleskopi L2 da joylashgan).</p>
<p>Oy tezligi: \(v=\sqrt{G(M_\oplus+M_{\text{Oy}})/r}\approx\sqrt{4{,}035\cdot10^{5}/384\,400}\approx1{,}02\) km/s (Yer ham Oy tomon tortilgani uchun ikkala massa qo'shiladi). Oy masofasi \(r_H\) ning taxminan 1/4 qismi — u Hill sferasi ichida va Yerga barqaror bog'langan.</p>""",
        check=r"a.b.–yil birliklarida: \(v=\sqrt{4\pi^{2}\cdot3{,}003\cdot10^{-6}/0{,}00257}\approx0{,}215\) a.b./yil = 1,02 km/s."),
    code=dict(title="vektorlashtirilgan N-jism (Quyosh–Yer–Oy)", src=r'''
import numpy as np

G = 4 * np.pi**2                                   # a.b., yil, Quyosh massasi
m = np.array([1.0, 3.003e-6, 3.694e-8])            # Quyosh, Yer, Oy
r = np.array([[0.0, 0.0], [1.0, 0.0], [1.00257, 0.0]])
vM = np.sqrt(G * (m[1] + m[2]) / 0.00257)          # Yer–Oy juftligi uchun aylana tezlik
v = np.array([[0.0, 0.0], [0.0, 2 * np.pi], [0.0, 2 * np.pi + vM]])
v -= (m[:, None] * v).sum(0) / m.sum()             # massa markazi tinch tursin

def accel(r, eps=0.0):
    d = r[None, :, :] - r[:, None, :]              # d[i, j] = r_j - r_i
    r2 = (d**2).sum(-1) + eps**2
    np.fill_diagonal(r2, np.inf)                   # o'zini o'zi tortmaydi
    return G * (m[None, :, None] * d / r2[..., None]**1.5).sum(1)

def energy(r, v):
    K = 0.5 * (m * (v**2).sum(1)).sum()
    i, j = np.triu_indices(len(m), 1)
    return K - (G * m[i] * m[j] / np.linalg.norm(r[i] - r[j], axis=1)).sum()

h, nstep = 2e-4, 5000                              # 2e-4 yil ≈ 1,75 soat; jami 1 yil
E0, a = energy(r, v), accel(r)
dist = []
for _ in range(nstep):                             # KDK leapfrog
    v += 0.5 * h * a; r += h * v; a = accel(r); v += 0.5 * h * a
    dist.append(np.linalg.norm(r[2] - r[1]))
print(f"|ΔE/E| = {abs(energy(r, v) / E0 - 1):.2e}")
print(f"Yer–Oy masofasi: {min(dist) * 1.496e8:,.0f} – {max(dist) * 1.496e8:,.0f} km")
''', out='''|ΔE/E| = 5.07e-11
Yer–Oy masofasi: 373,918 – 388,295 km'''),
    model_intro="Model uch sahnadan iborat: inersial tizim, aylanuvchi tizim va energiya saqlanishi. Ssenariyni tanlang: real massali Quyosh–Yer–Oy, troyan asteroidlar, mashhur «sakkizsimon» yechim yoki yulduz to'dasi.",
    tour=[({'s': 'inersial', 'sc': '#0', 'hm': 1, 'sp': 25}, "Bu Quyosh, Yer va Oy tizimi. Massalar va masofalar haqiqiy, faqat ko'rinish uchun Oy orbitasi qirq marta kattalashtirilgan. Integrator leapfrog, kuch barcha juftliklar bo'yicha hisoblanadi."),
          ({'sc': '#1', 'rot': True}, "Quyosh, Yupiter va troyan asteroidlar. Yupiter bilan birga aylanuvchi sanoq tizimida asteroidlar L to'rt va L besh nuqtalari atrofida taqasimon orbitalarda tebranadi."),
          ({'sc': '#2', 'rot': False}, "Uchta teng massali jismning «sakkizsimon» davriy yechimi. Bu maxsus boshlang'ich shartlar natijasi: ozgina o'zgarish harakatni xaotik qiladi."),
          ({'s': 'energiya', 'hm': 6}, "Energiya sahnasiga o'tib, qadamni olti marta oshiramiz. Energiya xatosi sezilarli ortdi: qadam tanlash doimo aniqlik va tezlik o'rtasidagi murosadir."),
          ({'s': 'inersial', 'sc': '#3', 'hm': 1}, "Qirq yulduzdan iborat to'da haqiqiy uch o'lchamli fazoda. Yaqin uchrashuvlar kuchni cheksiz oshirmasligi uchun tortishish yumshatilgan. Kuch hisobi juftliklar soniga, ya'ni N kvadratiga proporsional.")],
    model_tasks=["Quyosh–Yer–Oy ssenariysida qadam ko'paytuvchisini 0,25 dan 8 gacha o'zgartirib, |ΔE/E| ni yozing. Leapfrog uchun qadam kvadratiga proporsionallikni tekshiring.",
                 "Troyan ssenariysida aylanuvchi tizimni yoqib, asteroidlar L4 atrofida qancha (taxminan) burchak oralig'ida tebranishini baholang.",
                 "To'da ssenariysida N = 40 uchun juftliklar soni nechta? N = 10⁶ uchun-chi?"],
    ai=dict(task="SI bilan Barns–Xat algoritmining g'oyasini muhokama qiling va uning murakkabligini o'zingiz asoslang.",
            prompt="Barns–Xat daraxt algoritmini talabaga tushuntirgandek bayon qil: (1) kvadrant/oktant daraxt qanday quriladi, (2) ochilish burchagi θ mezoni nima, (3) nima uchun murakkablik O(N log N), (4) aniqlik va tezlik qanday murosaga keltiriladi. Oxirida menga 2 ta tekshiruv savoli ber. Kod yozma."),
    mistakes=[("«N-jism masalasining umumiy analitik yechimi bor, faqat murakkab.»", "N ≥ 3 da umumiy yopiq yechim yo'q; harakat ko'pincha xaotik."),
              ("«Yumshatish fizik jarayon.»", "Yumshatish sonli usul: u to'qnashuvsiz tizimlarda soxta yaqin uchrashuvlarni bostiradi, Quyosh tizimida esa ishlatilmaydi."),
              ("«Geliotsentrik tizim inersial.»", "Quyosh ham baritsentr atrofida harakatlanadi; aniq hisoblar baritsentrik tizimda olib boriladi."),
              ("«Energiya saqlansa, natija aniq.»", "Energiya saqlanishi zarur, lekin yetarli shart emas: fazalar va o'rinlar ham tekshiriladi."),
              ("«Lagranj nuqtalarining barchasi barqaror.»", "L1, L2, L3 beqaror; L4 va L5 faqat μ < 0,0385 da barqaror.")],
    quiz=[("To'g'ridan-to'g'ri yig'indi usulining murakkabligi qanday?", [r"\(O(N^{2})\)", r"\(O(N)\)", r"\(O(N\log N)\)", r"\(O(1)\)"], "Har bir juftlik hisoblanadi."),
          ("Barns–Xat daraxt algoritmining murakkabligi qanday?", [r"\(O(N\log N)\)", r"\(O(N^{2})\)", r"\(O(N^{3})\)", r"\(O(\log N)\)"], "Uzoq guruhlar bitta massa bilan almashtiriladi."),
          ("Yumshatish parametri ε nima uchun kiritiladi?", ["Yaqin uchrashuvda tezlanish cheksiz o'smasligi uchun", "Tizimning to'liq energiyasini aniq saqlash uchun", 'Zarralar massasini bir xil qilish uchun', 'Kodni O(N log N) ga tezlashtirish uchun'], "To'qnashuvsiz tizimlarda ishlatiladi."),
          ("N-jism tizimida nechta klassik integral bor?", ["10", '3N', '12', "N"], "Energiya, impuls (3), impuls momenti (3), massa markazi (3)."),
          ("Yerning Hill radiusi taxminan qancha?", ["1,5 mln km", "384 ming km", "15 mln km", "6371 km"], r"\(r_H=a(m/3M)^{1/3}\)."),
          ("L4 va L5 nuqtalari qanday sharoitda barqaror?", ["μ < 0,0385", "har doim", "hech qachon", "μ > 0,5"], "Raus mezoni."),
          ("Yupiterning troyan asteroidlari qayerda joylashgan?", ["L4 va L5 nuqtalari atrofida", 'Quyosh–Yupiter L1 nuqtasida', "Asteroidlar kamarida", 'Neptundan narida, Kuiper kamarida'], "Yupiter orbitasida 60° oldinda va orqada."),
          ("Quyosh–Yupiter massa markazi Quyosh markazidan taxminan qancha uzoqda?", ['≈ 742 000 km (sirtdan tashqarida)', '≈ 0 km (Quyosh markazida)', '≈ 7 000 km (Quyosh ichida)', '≈ 5,2 a.b. (Yupiter yaqinida)'], r"\(a\cdot m_J/(M_\odot+m_J)\)."),
          ("Cheklangan uch jism masalasida qaysi kattalik saqlanadi?", ["Yakobi doimiysi", "Kinetik energiya", "Har bir jism impulsi", "Burchak tezlik har doim nol"], "Aylanuvchi tizimdagi energiyaga o'xshash integral."),
          ("Quyosh tizimi uchun uzoq muddatli integratsiyada qaysi usul ko'p qo'llaniladi?", ["Visdom–Xolman (simplektik)", 'Eyler (birinchi tartibli)', "RK2 (o'rta nuqta usuli)", 'Monte-Karlo (tasodifiy)'], "Kepler harakati aniq, o'zaro ta'sir tuzatma sifatida.")],
    blitz=["Nima uchun uch jism masalasi xaotik bo'lishi mumkin?",
           "Yumshatishni Quyosh tizimi simulyatsiyasida ishlatsa bo'ladimi?",
           "JWST teleskopi nima uchun L2 nuqtasida joylashtirilgan?",
           "Qadamni qanday mezon bilan tanlash mumkin?",
           "Barns–Xat algoritmida ochilish burchagi nimani boshqaradi?",
           "Baritsentrik va geliotsentrik tizimlarning farqi nimada?"],
)

L8 = dict(
    n=8, tn=['TN1', 'TN8'], lit=[2, 3, 7, 10], extra=['danby', 'murray', 'vallado'],
    goal="Kepler tenglamasi va boshqa nochiziqli tenglamalarni bisektsiya, oddiy iteratsiya va Nyuton–Rafson usullari bilan yechishni, usullarning yaqinlashish tezligi va shartlarini tahlil qilishni hamda tenglamalar tizimini ko'p o'lchamli Nyuton usuli bilan yechishni o'rgatish.",
    outcomes=["Kepler tenglamasini keltirib chiqaradi va o'rtacha, ekssentrik hamda haqiqiy anomaliyalarni bog'laydi;",
              "bisektsiya, oddiy iteratsiya va Nyuton–Rafson usullarini dasturlaydi, yaqinlashish tartibini baholaydi;",
              "boshlang'ich yaqinlashish va to'xtash shartini to'g'ri tanlaydi;",
              "tenglamalar tizimini Yakobi matritsasi orqali Nyuton usuli va scipy.optimize bilan yechadi."],
    plan=["Kepler tenglamasi va anomaliyalar", "Bisektsiya: kafolatlangan, lekin sekin", "Oddiy iteratsiya va qisqartirib akslantirish sharti",
          "Nyuton–Rafson usuli va kvadratik yaqinlashish", "Tenglamalar tizimi: ko'p o'lchamli Nyuton usuli, scipy.optimize"],
    concepts=["o'rtacha anomaliya M", "ekssentrik anomaliya E", r"haqiqiy anomaliya \(\nu\)", "bisektsiya", "oddiy iteratsiya", "qisqartirib akslantirish", "Nyuton–Rafson", "kvadratik yaqinlashish", "Yakobi matritsasi", "brentq", "fsolve / root"],
    theory=r"""
<h3>8.1. Kepler tenglamasi</h3>
<p>Elliptik orbitada jismning o'rnini vaqt bo'yicha topish uchun uchta burchak ishlatiladi. <b>O'rtacha anomaliya</b> vaqtga chiziqli bog'liq: \(M=n\,(t-\tau)\), \(n=2\pi/T\), \(\tau\) — perigeliydan o'tish vaqti. <b>Ekssentrik anomaliya</b> \(E\) yordamchi aylanada aniqlanadi, <b>haqiqiy anomaliya</b> \(\nu\) esa fokusdan o'lchanadigan haqiqiy burchak. Ular Kepler tenglamasi bilan bog'langan:</p>
$$M=E-e\sin E,\qquad \tan\frac{\nu}{2}=\sqrt{\frac{1+e}{1-e}}\,\tan\frac{E}{2},\qquad r=a\,(1-e\cos E).$$
<p>\(M\) berilganda \(E\) ni topish — transsendent tenglama: uning elementar funksiyalardagi yopiq yechimi yo'q. Bu sonli usullarning astronomiyadagi eng klassik misoli.</p>
<h3>8.2. Bisektsiya usuli</h3>
<p>Agar \(f(a)\) va \(f(b)\) turli ishorali bo'lsa, \([a,b]\) oralig'ida ildiz bor. Oraliq har qadamda ikkiga bo'linadi va ildiz qolgan yarmida izlanadi. Usul doim yaqinlashadi, lekin sekin: \(\delta\) aniqlik uchun \(n=\lceil\log_2\big((b-a)/\delta\big)\rceil\) qadam kerak. Kepler tenglamasi uchun qulay oraliq \([M-e,\ M+e]\), chunki \(|E-M|=e|\sin E|\le e\).</p>
<h3>8.3. Oddiy iteratsiya</h3>
<p>Tenglama \(E=g(E)=M+e\sin E\) ko'rinishida yozilib, \(E_{k+1}=g(E_k)\) ketma-ketligi hisoblanadi. Ildiz atrofida \(|g'(E)|<1\) bo'lsa (qisqartirib akslantirish), ketma-ketlik yaqinlashadi; xato har qadamda taxminan \(|g'|=e|\cos E|\) marta kamayadi — bu <b>chiziqli</b> yaqinlashish. Katta ekssentrisitetda usul juda sekinlashadi.</p>
<h3>8.4. Nyuton–Rafson usuli</h3>
<p>Funksiyani joriy nuqtada urinma bilan almashtirib, urinmaning nol nuqtasini keyingi yaqinlashish sifatida olamiz:</p>
$$E_{k+1}=E_k-\frac{f(E_k)}{f'(E_k)}=E_k-\frac{E_k-e\sin E_k-M}{1-e\cos E_k}.$$
<p>Ildiz yaqinida xato har qadamda kvadratga ko'tariladi: \(|E_{k+1}-E^{*}|\approx C\,|E_k-E^{*}|^{2}\), ya'ni to'g'ri raqamlar soni har iteratsiyada taxminan ikki barobar ortadi (<b>kvadratik</b> yaqinlashish). Kamchiligi: hosila kerak va yomon boshlang'ich nuqtada usul uzoqlashishi mumkin. Kepler tenglamasi uchun \(E_0=M\) (kichik \(e\)) yoki \(E_0=\pi\) (katta \(e\)) ishonchli tanlov hisoblanadi. To'xtash sharti sifatida \(|E_{k+1}-E_k|<10^{-12}\) va maksimal iteratsiyalar soni birga ishlatiladi. SciPy'da <code>brentq</code> (bisektsiya va interpolyatsiya gibridi) va <code>newton</code> funksiyalari bor.</p>
<h3>8.5. Tenglamalar tizimi</h3>
<p>Bir nechta noma'lumli \(\mathbf F(\mathbf x)=\mathbf 0\) tizim uchun Nyuton usuli Yakobi matritsasi \(J_{ij}=\partial F_i/\partial x_j\) bilan umumlashtiriladi:</p>
$$J(\mathbf x_k)\,\Delta\mathbf x=-\mathbf F(\mathbf x_k),\qquad \mathbf x_{k+1}=\mathbf x_k+\Delta\mathbf x.$$
<p>Har qadamda chiziqli tizim yechiladi (<code>np.linalg.solve</code>). Astronomiyadagi misollar: Lagranj nuqtalarini topish, ikki kuzatuvdan orbitani aniqlash (Lambert masalasi), implicit integratorlarning har bir qadami. SciPy'da <code>scipy.optimize.root</code> va <code>fsolve</code> funksiyalari Yakobi matritsasini sonli baholay oladi.</p>
""",
    example=dict(
        title="Ishlangan misol: Nyuton–Rafson iteratsiyalari",
        cond=r"\(e=0{,}5\), \(M=1\) rad bo'lgan orbita uchun Kepler tenglamasini \(E_0=M\) dan boshlab Nyuton–Rafson usuli bilan yeching. Haqiqiy anomaliya va \(r/a\) ni toping. Galley kometasi uchun (\(e=0{,}967\), \(M=10^\circ\)) natija qanday?",
        sol=r"""<div class="tw"><table class="t"><thead><tr><th>k</th><th>\(E_k\)</th><th>\(|E_{k+1}-E_k|\)</th></tr></thead><tbody>
<tr><td>0</td><td>1,000000000000</td><td>5,8·10⁻¹</td></tr><tr><td>1</td><td>1,576469352655</td><td>7,6·10⁻²</td></tr>
<tr><td>2</td><td>1,500208268607</td><td>1,5·10⁻³</td></tr><tr><td>3</td><td>1,498701720653</td><td>5,9·10⁻⁷</td></tr>
<tr><td>4</td><td>1,498701133518</td><td>8,9·10⁻¹⁴</td></tr></tbody></table></div>
<p>Xato kvadratik kamaymoqda: \(10^{-3}\to10^{-7}\to10^{-14}\). Natija: \(E=1{,}4987011335\) rad, \(\nu\approx116{,}357^\circ\), \(r/a=1-0{,}5\cos E\approx0{,}9640\).</p>
<p>Galley kometasi uchun \(E_0=\pi\) dan 7 iteratsiyada \(E\approx55{,}853^\circ\), \(\nu\approx152{,}537^\circ\), \(r/a\approx0{,}457\).</p>""",
        check=r"Tekshirish: \(1{,}4987011335-0{,}5\sin1{,}4987011335=1{,}0000000000\)."),
    code=dict(title="Nyuton, bisektsiya va Brent usullari", src=r'''
import numpy as np
from scipy.optimize import brentq

def kepler_newton(M, e, tol=1e-12, maxit=50):
    E = M if e < 0.8 else np.pi                     # boshlang'ich yaqinlashish
    for k in range(1, maxit + 1):
        dE = (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
        E -= dE
        if abs(dE) < tol:
            return E, k
    raise RuntimeError("yaqinlashmadi")

def kepler_bisect(M, e, tol=1e-12):
    a, b, k = M - e, M + e, 0                       # ildiz [M - e, M + e] oralig'ida
    while b - a > tol:
        c = 0.5 * (a + b); k += 1
        if (a - e * np.sin(a) - M) * (c - e * np.sin(c) - M) <= 0:
            b = c
        else:
            a = c
    return 0.5 * (a + b), k

for e, M in [(0.5, 1.0), (0.967, np.radians(10))]:
    E, n1 = kepler_newton(M, e)
    Eb, n2 = kepler_bisect(M, e)
    Ebr = brentq(lambda x: x - e * np.sin(x) - M, 0, 2 * np.pi)
    nu = 2 * np.arctan2(np.sqrt(1 + e) * np.sin(E / 2), np.sqrt(1 - e) * np.cos(E / 2))
    print(f"e = {e}: E = {E:.12f} (Nyuton: {n1} it., bisektsiya: {n2} it.), "
          f"|E − Brent| = {abs(E - Ebr):.1e}, ν = {np.degrees(nu):.3f}°")
''', out='''e = 0.5: E = 1.498701133518 (Nyuton: 5 it., bisektsiya: 40 it.), |E − Brent| = 2.2e-16, ν = 116.357°
e = 0.967: E = 0.974826476644 (Nyuton: 7 it., bisektsiya: 41 it.), |E − Brent| = 7.6e-14, ν = 152.537°'''),
    model_intro="Model uch sahnadan iborat: orbita va uchta anomaliya, f(E) sirti ustidagi iteratsiyalar hamda Nyuton, oddiy iteratsiya va bisektsiya usullarini taqqoslash.",
    tour=[({'s': 'orbita', 'e': 0.5, 'M': 57, 'meth': '#0', 'e0': '#0'}, "Bu sayyoraning elliptik orbitasi va yordamchi aylana. Qizil shar o'rtacha anomaliya, ya'ni xayoliy tekis harakatlanuvchi sayyora; sariq chiziq ekssentrik anomaliya, yashil chiziq haqiqiy anomaliya. Ekssentrisitet nol butun besh, o'rtacha anomaliya ellik yetti gradus."),
          ({'s': 'iteratsiya'}, "Ikkinchi sahnada Kepler funksiyasining uch o'lchamli sirti: bir o'q ekssentrik anomaliya, ikkinchisi ekssentrisitet. Nyuton–Rafson usulining iteratsiyalari sharchalar bilan ko'rsatilgan: bir necha qadamda ular nol tekisligidagi ildizga tushadi."),
          ({'meth': '#1', 'e': 0.95}, "Oddiy iteratsiya usuliga o'tib, ekssentrisitetni nol butun to'qson beshga oshiramiz. Yaqinlashish ancha sekinlashdi, chunki uning koeffitsiyenti ekssentrisitetga teng."),
          ({'meth': '#2'}, 'Bisektsiya usuli har qadamda oraliqni ikki marta qisqartiradi. U har doim yaqinlashadi, lekin qirqqa yaqin qadam talab qiladi.'),
          ({'s': 'taqqoslash', 'e0': '#2', 'M': 10}, "Uchinchi sahnada ustunlar har bir usulning ekssentrisitetga bog'liq iteratsiyalar sonini ko'rsatadi. Boshlang'ich qiymat sifatida pi olinganda Nyuton usuli katta ekssentrisitetda ham bir necha qadamda yaqinlashadi.")],
    model_tasks=["e = 0,1; 0,5; 0,9; 0,99 uchun uchala usul iteratsiyalari sonini jadvalga yozing va grafigini chizing.",
                 "Nyuton usulida E₀ = M boshlang'ich qiymat yomon natija beradigan holatni topishga harakat qiling (katta e, kichik M).",
                 "Jadvaldagi |ΔE| qiymatlaridan Nyuton usulining kvadratik yaqinlashishini tekshiring."],
    ai=dict(task="SI dan Kepler tenglamasi uchun Nyuton usulining yaqinlashish isbotini so'rang va har bir qadamini tekshiring.",
            prompt="Kepler tenglamasi M = E − e·sin E uchun Nyuton–Rafson usulining kvadratik yaqinlashishini Teylor qatori yordamida isbotla. Qaysi sharoitda (e, M, E₀) usul uzoqlashishi mumkin? E₀ = π nima uchun ishonchli tanlov ekanini tushuntir. Formulalarni LaTeX'da yoz va oxirida menga 2 ta tekshiruv savoli ber."),
    mistakes=[("«Kepler tenglamasining yopiq formuladagi yechimi bor.»", "Bu transsendent tenglama; yechim sonli yoki cheksiz qatorlar orqali topiladi."),
              ("«Nyuton usuli har doim yaqinlashadi.»", "Yomon boshlang'ich nuqtada yoki hosila nolga yaqin bo'lsa uzoqlashishi mumkin."),
              ("«To'xtash uchun faqat |f(E)| ni tekshirish yetarli.»", "Ham qadam kattaligi, ham maksimal iteratsiyalar soni nazorat qilinadi."),
              ("«M, E va ν bir xil burchak.»", "Faqat aylana orbitada (e = 0) teng; aks holda ular farq qiladi."),
              ("«Bisektsiya eskirgan usul.»", "U kafolatlangan yaqinlashadi va gibrid usullarning (Brent) ajralmas qismi.")],
    quiz=[("Kepler tenglamasi qaysi?", [r"\(M=E-e\sin E\)", r"\(E=M-e\sin M\)", r"\(\nu=E+e\cos E\)", r"\(M=E+e\cos E\)"], "M — o'rtacha, E — ekssentrik anomaliya."),
          ("Nyuton–Rafson usulining yaqinlashish tartibi qanday?", ["Kvadratik", "Chiziqli", "Kubik har doim", "Yaqinlashmaydi"], "To'g'ri raqamlar soni har qadamda ikki barobar ortadi."),
          ("Kepler tenglamasi uchun oddiy iteratsiya qachon yaqinlashadi?", [r"\(e<1\) bo'lsa (\(|g'|=e|\cos E|<1\))", "Faqat e = 0 da", "Hech qachon", "Faqat M = 0 da"], "Qisqartirib akslantirish sharti."),
          ("Bisektsiya bilan 10⁻¹² aniqlikka [0, 1] oraliqdan necha qadamda erishiladi?", ["≈ 40", "≈ 12", "≈ 4", "≈ 1000"], r"\(\log_2 10^{12}\approx39{,}9\)."),
          ("Kepler tenglamasining ildizi qaysi oraliqda yotadi?", [r"\([M-e,\ M+e]\)", r"\([0,\ e]\)", r"\([M,\ 2M]\)", r"\([-\pi,\ 0]\)"], r"\(|E-M|=e|\sin E|\le e\)."),
          ("Haqiqiy anomaliya ekssentrik anomaliyadan qanday topiladi?", [r"\(\tan(\nu/2)=\sqrt{(1+e)/(1-e)}\tan(E/2)\)", r"\(\nu=E-e\sin E\)", r"\(\nu=E/(1-e)\)", r"\(\nu=M\)"], "Ellips geometriyasidan kelib chiqadi."),
          ("Ko'p o'lchamli Nyuton usulida har qadamda nima yechiladi?", [r"Chiziqli tizim \(J\Delta\mathbf x=-\mathbf F\)", "Differensial tenglama", "Integral", "Xos qiymatlar masalasi"], "Yakobi matritsasi bilan."),
          ("SciPy'dagi bisektsiya va interpolyatsiya gibridi qaysi?", ["brentq", "curve_fit", "solve_ivp", "quad"], "Brent usuli kafolatli va tez."),
          ("Katta ekssentrisitetda Nyuton usuli uchun ishonchli boshlang'ich qiymat qaysi?", [r"\(E_0=\pi\)", r"\(E_0=0\)", r"\(E_0=-M\)", r"\(E_0=100\)"], "Funksiya monoton va π dan boshlash barqaror."),
          ("Orbitada r/a masofasi E orqali qanday ifodalanadi?", [r"\(1-e\cos E\)", r"\(1+e\sin E\)", r"\(e\cos E\)", r"\(1/(1-e)\)"], r"\(r=a(1-e\cos E)\).")],
    blitz=["Nima uchun Kepler tenglamasi transsendent?",
           "O'rtacha, ekssentrik va haqiqiy anomaliyalarning geometrik ma'nosini tushuntiring.",
           "Nyuton usulining kamchiliklari qanday?",
           "Qisqartirib akslantirish nima?",
           "Brent usuli qanday g'oyalarni birlashtiradi?",
           "Ko'p o'lchamli Nyuton usulida Yakobi matritsasi nima uchun kerak?"],
)

L9 = dict(
    n=9, tn=['TN1', 'TN4', 'TN8'], lit=[1, 3, 6, 10], extra=['gray', 'scipy', 'ballesteros'],
    goal="Yulduz spektrlarining fizik asoslarini (qora jism nurlanishi, yutilish chiziqlari, chiziq profillari, Doppler effekti) hamda spektral ma'lumotlarga modellarni eng kichik kvadratlar usuli va SciPy yordamida moslashtirib, parametrlar va ularning xatolarini baholashni o'rgatish.",
    outcomes=["Plank, Vin va Stefan–Bolsman qonunlarini qo'llaydi, spektral sinflarni harorat bilan bog'laydi;",
              "Gauss, Lorens va Foygt profillarining fizik sabablarini tushuntiradi, ekvivalent kenglikni hisoblaydi;",
              "χ² ni minimallashtirish (Levenberg–Marquardt) va kovariatsiya matritsasi orqali parametr xatolarini topadi;",
              "scipy.optimize.curve_fit bilan chiziqqa model moslaydi va Doppler siljishidan radial tezlikni aniqlaydi."],
    plan=["Spektroskopiya asoslari: qora jism, Kirxgof qonunlari, spektral sinflar", "Chiziq profillari: Gauss, Lorens, Foygt; ekvivalent kenglik",
          "Eng kichik kvadratlar va χ²; Levenberg–Marquardt usuli", "SciPy: curve_fit, kovariatsiya, qoldiqlar tahlili", "Doppler siljishi va radial tezlik"],
    concepts=[r"Plank funksiyasi \(B_\lambda(T)\)", "Vin qonuni", r"Balmer seriyasi, H\(\alpha\)", "spektral sinflar OBAFGKM", "Gauss profili", "Lorens profili", "ekvivalent kenglik", r"\(\chi^{2}\)", r"\(\chi^{2}_{\nu}\)", "kovariatsiya matritsasi", "curve_fit", "radial tezlik"],
    theory=r"""
<h3>9.1. Spektroskopiya asoslari</h3>
<p>Spektr — nurlanish oqimining to'lqin uzunligi bo'yicha taqsimoti. Kirxgof qonunlariga ko'ra issiq zich jism uzluksiz spektr, siyrak issiq gaz nurlanish chiziqlari, uzluksiz manba oldidagi sovuqroq gaz esa yutilish chiziqlari beradi. Yulduz fotosferasining uzluksiz spektri qora jism nurlanishiga yaqin:</p>
$$B_\lambda(T)=\frac{2hc^{2}}{\lambda^{5}}\,\frac{1}{e^{hc/\lambda kT}-1},\qquad \lambda_{\max}T=b=2{,}898\cdot10^{-3}\ \text{m·K}.$$
<p>Yulduzlar spektral sinflarga ajratiladi: O, B, A, F, G, K, M (haroratning kamayishi tartibida). Vodorodning Balmer seriyasi chiziqlari — H\(\alpha\) 656,28 nm, H\(\beta\) 486,13 nm, H\(\gamma\) 434,05 nm — A sinfli yulduzlarda eng kuchli.</p>
<h3>9.2. Chiziq profillari va ekvivalent kenglik</h3>
<p>Spektral chiziq cheksiz ingichka emas. Atomlarning issiqlik va turbulent harakati <b>Gauss</b> profilini beradi: kengligi \(\sigma_\lambda=\lambda_0\sigma_v/c\), bu yerda \(\sigma_v=\sqrt{kT/m}\). Tabiiy so'nish va zarralar to'qnashuvi (bosim kengayishi) <b>Lorens</b> profilini beradi — uning qanotlari ancha keng. Ikkalasining o'ramasi <b>Foygt</b> profili deyiladi. Yutilish chiziqlari uchun normallangan modellar:</p>
$$F_G(\lambda)=1-d\,e^{-(\lambda-\lambda_c)^{2}/2\sigma^{2}},\qquad F_L(\lambda)=1-\frac{d\,\gamma^{2}}{(\lambda-\lambda_c)^{2}+\gamma^{2}}.$$
<p>Gauss profilida \(\text{FWHM}=2{,}355\,\sigma\), Lorens profilida \(\text{FWHM}=2\gamma\). Chiziq kuchi <b>ekvivalent kenglik</b> bilan o'lchanadi: \(W=\int(1-F/F_c)\,d\lambda\); Gauss uchun \(W=d\,\sigma\sqrt{2\pi}\), Lorens uchun \(W=\pi d\gamma\).</p>
<h3>9.3. Eng kichik kvadratlar va χ²</h3>
<p>Model \(f(x;\boldsymbol\theta)\) parametrlari kuzatuvlarga eng yaxshi mos keladigan qilib tanlanadi. Gauss shovqini uchun bu quyidagi kattalikni minimallashtirishga teng:</p>
$$\chi^{2}(\boldsymbol\theta)=\sum_{i=1}^{N}\left(\frac{y_i-f(x_i;\boldsymbol\theta)}{\sigma_i}\right)^{2},\qquad \chi^{2}_{\nu}=\frac{\chi^{2}_{\min}}{N-p}.$$
<p>Nochiziqli modellar uchun iterativ <b>Levenberg–Marquardt</b> usuli qo'llaniladi: u Gauss–Nyuton qadami va gradient tushish orasida moslashuvchan o'tadi. Minimum atrofida parametrlar kovariatsiyasi \(C=(J^{T}WJ)^{-1}\), xatolar esa \(\sigma_{\theta_k}=\sqrt{C_{kk}}\). Model to'g'ri va xatolar to'g'ri baholangan bo'lsa, \(\chi^{2}_{\nu}\approx1\); bundan ancha katta qiymat model yetarli emasligini, ancha kichigi esa xatolar oshirib baholanganini bildiradi. Qoldiqlar tasodifiy bo'lishi kerak — ulardagi tizimli naqsh model kamchiligidan dalolat beradi.</p>
<h3>9.4. SciPy bilan moslashtirish</h3>
<p><code>scipy.optimize.curve_fit(f, x, y, p0, sigma, absolute_sigma=True, bounds)</code> funksiyasi eng yaxshi parametrlar <code>popt</code> va kovariatsiya <code>pcov</code> ni qaytaradi. Muhim amaliy qoidalar: yaxshi boshlang'ich qiymat <code>p0</code> bering; <code>absolute_sigma=True</code> bilan haqiqiy xatolardan foydalaning; parametrlar orasidagi korrelyatsiyaga e'tibor bering (chuqurlik va kenglik ko'pincha bog'liq). Moslashdan oldin kontinuum chiziqsiz sohalarga polinom moslab normallashtiriladi; chiziqlarni topish uchun <code>scipy.signal.find_peaks</code>, shovqinni silliqlash uchun <code>savgol_filter</code> ishlatiladi.</p>
<h3>9.5. Doppler effekti va radial tezlik</h3>
<p>Manba kuzatuvchidan uzoqlashsa, chiziqlar qizil tomonga siljiydi. Kichik tezliklarda:</p>
$$v_r=c\,\frac{\lambda_{\text{kuz}}-\lambda_0}{\lambda_0}.$$
<p>Radial tezlik o'lchovlari qo'shaloq yulduzlar massasi, ekzoplanetalar (radial tezlik usuli) va galaktikalar dinamikasini o'rganishning asosidir. Zamonaviy spektrograflar bitta chiziq emas, minglab chiziqlarni kross-korrelyatsiya qilib, metr/sekund aniqlikka erishadi.</p>
""",
    example=dict(
        title="Ishlangan misol: Hα chizig'ining Doppler siljishi",
        cond=r"Yulduz spektrida H\(\alpha\) chizig'i markazi \(\lambda=656{,}50\) nm da kuzatildi (laboratoriya qiymati 656,28 nm). Radial tezlikni toping. \(T=10^{4}\) K haroratli vodorod atmosferasida chiziqning issiqlik kengligi (σ va FWHM) qancha?",
        sol=r"""<p>\(v_r=299\,792{,}458\cdot0{,}22/656{,}28\approx+100{,}5\) km/s — yulduz bizdan uzoqlashmoqda.</p>
<p>\(\sigma_v=\sqrt{kT/m_H}=\sqrt{1{,}381\cdot10^{-23}\cdot10^{4}/1{,}674\cdot10^{-27}}\approx9{,}08\) km/s; \(\sigma_\lambda=656{,}28\cdot9{,}08/299\,792\approx0{,}020\) nm; FWHM \(\approx0{,}047\) nm.</p>""",
        check="Kuzatilgan kengroq chiziqlar turbulentlik, aylanish va bosim kengayishi hissasini ko'rsatadi."),
    code=dict(title="curve_fit: Gauss va Lorens modellarini taqqoslash", src=r'''
import numpy as np
from scipy.optimize import curve_fit

c, lam0 = 299792.458, 656.28                       # km/s, Hα (nm)
rng = np.random.default_rng(3)
lam = np.linspace(655.0, 657.6, 140)

gauss   = lambda x, lc, d, s: 1 - d * np.exp(-(x - lc)**2 / (2 * s**2))
lorentz = lambda x, lc, d, g: 1 - d * g**2 / ((x - lc)**2 + g**2)

sig = 0.02                                         # har bir nuqta xatosi
flux = gauss(lam, 656.39, 0.62, 0.085) + rng.normal(0, sig, lam.size)

for name, f in [("Gauss", gauss), ("Lorens", lorentz)]:
    p, cov = curve_fit(f, lam, flux, p0=[656.3, 0.5, 0.1],
                       sigma=np.full(lam.size, sig), absolute_sigma=True)
    err = np.sqrt(np.diag(cov))
    chi2nu = (((flux - f(lam, *p)) / sig)**2).sum() / (lam.size - 3)
    v, dv = c * (p[0] - lam0) / lam0, c * err[0] / lam0
    print(f"{name:6s}: λc = {p[0]:.4f} ± {err[0]:.4f} nm, v_r = {v:5.1f} ± {dv:.1f} km/s, χ²_ν = {chi2nu:.2f}")
''', out='''Gauss : λc = 656.3887 ± 0.0014 nm, v_r =  49.6 ± 0.6 km/s, χ²_ν = 1.16
Lorens: λc = 656.3891 ± 0.0013 nm, v_r =  49.9 ± 0.6 km/s, χ²_ν = 2.55'''),
    model_intro="Model uch sahnadan iborat: spektr va model, xi kvadrat landshafti hamda Gauss va Lorens profillarini taqqoslash. Parametrlarni qo'lda o'zgartiring yoki «Avtomatik moslash» tugmasini bosing.",
    tour=[({'s': 'spektr', 'prof': '#0', 'c': 656.2, 'd': 0.4, 'w': 0.15, 'snr': 60}, "Bu vodorod alfa chizig'i atrofidagi shovqinli spektr: havorang sharchalar o'lchangan oqim, sariq parda bizning modelimiz. Hozir model ma'lumotlarga yomon mos kelmoqda: oldingi qatordagi qoldiqlar katta. Orqadagi tasma spektrograf ko'rsatadigan qorong'i chiziq."),
          ({'s': 'landshaft'}, "Ikkinchi sahnada xi kvadrat chiziq markazi va kengligiga bog'liq sirt sifatida. Sariq shar joriy parametrlar, u vodiy tubidan uzoqda."),
          ({'_click': 'fit'}, 'Levenberg–Marquardt usuli bilan avtomatik moslaymiz. Yashil shar xi kvadrat vodiysining tubiga tushdi, normallangan xi kvadrat esa birga yaqin.'),
          ({'s': 'taqqoslash'}, "Uchinchi sahnada bir xil spektr ikkala profil bilan moslangan. Lorens profilining qanotlari keng va ma'lumotlarga mos kelmaydi: qoldiqlarda tizimli to'lqin bor, xi kvadrat kattaroq. Demak, bu chiziq uchun Gauss modeli yaxshiroq."),
          ({'snr': 15}, "Signal va shovqin nisbatini o'n beshgacha kamaytiramiz. Ikki profil orasidagi farq shovqin ichida yo'qolib boradi va radial tezlik xatosi bir necha marta ortadi."),
          ({'s': 'spektr', 'snr': 200, '_click': 'fit'}, "Yuqori sifatli spektrda radial tezlik bir kilometr sekund atrofidagi aniqlikda o'lchanadi. Endi yangi spektr yaratib, moslashni o'zingiz sinab ko'ring.")],
    model2=('planck', [({'s': 'jism', 'lt': 3.761, 'sc': '#0', 'ref': True}, "Bu qizdirilgan jism va uning spektri. Parda balandligi Plank funksiyasi, rangi to'lqin uzunligi. Quyosh haroratida maksimum besh yuz nanometr atrofida, ko'rinadigan diapazonning yashil qismida."),
                       ({'lt': 4.0}, "Haroratni o'n ming kelvingacha oshiramiz: maksimum ultrabinafsha tomonga siljidi, jism rangi esa oq-havorangga aylandi. Bu Vin qonuni."),
                       ({'lt': 3.5}, 'Uch ming ikki yuz kelvinli qizil mitti: nurlanishning asosiy qismi infraqizil sohada.'),
                       ({'s': 'sirt', 'lt': 3.761, 'sc': '#1'}, "Ikkinchi sahnada nurlanish to'lqin uzunligi va haroratga bog'liq sirt sifatida, logarifmik shkalada. Egri chiziqlar bir-birini kesmaydi: issiqroq jism har bir to'lqin uzunligida ko'proq nurlanadi. Oq chiziq Vin qonuni."),
                       ({'s': 'taqqoslash'}, "Uchinchi sahnada Plank formulasi Reley–Jins va Vin yaqinlashishlari bilan taqqoslanadi. Reley–Jins qisqa to'lqinlarda cheksiz o'sadi, bu ultrabinafsha halokat. Vin formulasi esa qisqa to'lqinlarda deyarli aniq.")],
            "Uch sahna: qora jism va uning spektri, B(λ, T) sirti va Vin chizig'i hamda Plank, Reley–Jins va Vin formulalarini taqqoslash. Harorat o'zgarganda spektr shakli va maksimum qanday siljishini kuzating."),
    model_tasks=["Yangi spektr yarating, avval qo'lda, keyin avtomatik moslang. Qo'lda topilgan χ²_ν va avtomatik natijani solishtiring.",
                 "S/N ni 15, 60, 200 qilib, radial tezlik xatosi S/N ga qanday bog'liqligini aniqlang.",
                 "Plank modelida haroratni 3000, 5772, 10 000 K qilib, λ_max·T ko'paytmasi o'zgarmasligini tekshiring."],
    ai=dict(task="SI ga spektral moslash natijangizni tahlil qildiring: χ²_ν, qoldiqlar va parametr korrelyatsiyalari to'g'ri talqin qilinganini tekshiring.",
            prompt="Men Hα yutilish chizig'iga curve_fit bilan Gauss modelini mosladim: λc, d, σ parametrlari, ularning kovariatsiya matritsasi va χ²_ν = [qiymat]. Quyidagilarni tushuntir (kod yozma):\n1) χ²_ν ≈ 1, ≫ 1 va ≪ 1 bo'lishi nimani anglatadi?\n2) Kovariatsiya matritsasidan korrelyatsiya koeffitsiyentini qanday olaman va d bilan σ nima uchun bog'liq bo'lishi mumkin?\n3) Gauss va Lorens modellarini qaysi mezon bilan taqqoslash to'g'ri?"),
    mistakes=[("«χ² qancha kichik bo'lsa, shuncha yaxshi.»", r"\(\chi^2_\nu\ll1\) xatolar oshirib baholanganini bildiradi; maqsad \(\chi^2_\nu\approx1\)."),
              ("«curve_fit qaytargan xatolar har doim to'g'ri.»", "Ular model to'g'ri va xatolar Gauss taqsimotida degan farazga asoslangan; absolute_sigma ni to'g'ri qo'ying."),
              ("«Boshlang'ich qiymat muhim emas.»", "Nochiziqli moslashda noto'g'ri p0 lokal minimumga olib keladi."),
              ("«Doppler formulasi istalgan tezlikda to'g'ri.»", r"\(v_r=c\Delta\lambda/\lambda_0\) faqat \(v\ll c\) da; aks holda relyativistik formula kerak."),
              ("«Chiziq kengligi faqat haroratga bog'liq.»", "Turbulentlik, aylanish, bosim va asbob profili ham kengaytiradi.")],
    quiz=[("Vin qonuni qaysi?", [r"\(\lambda_{\max}T=2{,}898\cdot10^{-3}\) m·K", r"\(L=4\pi R^2\sigma T^4\)", r"\(E=h\nu\)", r"\(v=c\Delta\lambda/\lambda\)"], "Issiqroq jism qisqaroq to'lqinda maksimal nurlanadi."),
          ("Hα chizig'ining laboratoriya to'lqin uzunligi qancha?", ["656,28 nm", "486,13 nm", "121,6 nm", "589,0 nm"], "Balmer seriyasining birinchi chizig'i."),
          ("Gauss profilida FWHM va σ orasidagi bog'lanish?", ["FWHM ≈ 2,355σ", "FWHM = σ", "FWHM = 2σ", 'FWHM ≈ 1,177σ'], r"\(2\sqrt{2\ln2}\)."),
          ("Lorens profilining fizik sababi qaysi?", ["Tabiiy so'nish va to'qnashuvlar", 'Atomlarning issiqlik (Doppler) harakati', "Teleskop ko'zgusining chekli diametri", "CCD detektorining o'qish shovqini"], "Lorens qanotlari keng."),
          ("To'g'ri model va xatolarda χ²_ν qiymati qanday bo'ladi?", ["≈ 1", "≈ 0", "≈ 100", "manfiy"], "Erkinlik darajalari soniga normallangan."),
          ("curve_fit qaytaradigan pcov nimani beradi?", ["Parametrlar kovariatsiya matritsasini", "Qoldiqlar kvadratlari yig'indisini", 'Model funksiyasining hosilasini', 'Moslangan model qiymatlarini'], "Diagonal elementlar ildizi — parametr xatolari."),
          ("Chiziq 0,22 nm qizil tomonga siljigan (λ₀ = 656,28 nm). Radial tezlik?", ["≈ +100 km/s", "≈ −100 km/s", "≈ 1000 km/s", "≈ 10 km/s"], "Musbat — uzoqlashish."),
          ("Ekvivalent kenglik nimani o'lchaydi?", ["Chiziqning umumiy kuchini (yutilgan oqim)", "Chiziq markazining to'lqin uzunligini", 'Chiziq chuqurligi va FWHM nisbatini', 'Spektrografning ajrata olish kuchini'], r"\(W=\int(1-F/F_c)\,d\lambda\)."),
          ("Qaysi spektral sinf eng issiq yulduzlarga tegishli?", ["O", "M", "G", "K"], "O–B–A–F–G–K–M ketma-ketligi haroratning kamayishi bo'yicha."),
          ("Levenberg–Marquardt usuli qaysi ikki usulni birlashtiradi?", ["Gauss–Nyuton va gradient tushish", 'Eyler va Runge–Kutta usullari', 'Bisektsiya va Nyuton–Rafson', 'Fure va Laplas almashtirishlari'], "Damping parametri bilan moslashadi.")],
    blitz=["Nima uchun yulduz spektri qora jism spektridan farq qiladi?",
           "Yutilish chiziqlari qayerda hosil bo'ladi?",
           "χ²_ν ≫ 1 bo'lsa nima qilish kerak?",
           "Radial tezlik usuli bilan qanday kashfiyotlar qilingan?",
           "Kontinuumni normallashtirish nima uchun zarur?",
           "Gauss va Lorens modellarini qaysi mezon bilan solishtirasiz?"],
)

L10 = dict(
    n=10, tn=['TN4', 'TN7', 'TN8'], lit=[1, 3, 8, 11], extra=['seager', 'winn', 'mandel', 'bls', 'batman', 'exoarch'],
    goal="Ekzoplanetalarni tranzit usuli bilan aniqlashning geometriyasi va fizikasini, yorug'lik egri chizig'ini modellashtirish (chekka qorayishi bilan), davrni qidirish (BLS) va tranzit parametrlaridan sayyora hamda yulduz xossalarini aniqlashni o'rgatish.",
    outcomes=["ekzoplanetalarni aniqlash usullarini taqqoslaydi va NASA Exoplanet Archive statistikasini talqin qiladi;",
              "tranzit chuqurligi, davomiyligi, ta'sir parametri va ehtimolini hisoblaydi;",
              "chekka qorayishini hisobga olgan holda tranzit yorug'lik egri chizig'ini modellashtiradi;",
              "BLS periodogrammasi bilan davrni topadi, faza bo'yicha yig'adi va soxta signallarni ajratadi."],
    plan=["Ekzoplanetalarni aniqlash usullari va statistika", "Tranzit geometriyasi: chuqurlik, davomiylik, ehtimol",
          "Chekka qorayishi va analitik modellar", "Yorug'lik egri chiziqlari: trendni olib tashlash, faza bo'yicha yig'ish, BLS",
          "Natijalarni tekshirish va soxta pozitiv signallar"],
    concepts=["tranzit", r"chuqurlik \(\delta\approx k^{2}\)", "ta'sir parametri b", r"\(T_{14}\), \(T_{23}\)", "tranzit ehtimoli", "chekka qorayishi", "yorug'lik egri chizig'i", "faza bo'yicha yig'ish", "BLS periodogramma", "tutiluvchi qo'shaloq", "yulduz zichligi"],
    theory=r"""
<h3>10.1. Ekzoplanetalarni aniqlash usullari</h3>
<p>Boshqa yulduzlar atrofidagi sayyoralar bilvosita usullar bilan topiladi: <b>radial tezlik</b> (yulduzning tebranishi), <b>tranzit</b> (sayyora yulduz diski oldidan o'tganda yorug'likning kamayishi), <b>mikrolinzalash</b>, <b>to'g'ridan-to'g'ri tasvirlash</b>, astrometriya va vaqt o'lchash. NASA Exoplanet Archive ma'lumotlariga ko'ra 2026-yil 26-noyabr holatida 6473 ta sayyora tasdiqlangan: ulardan 4800 tasi (≈74 %) tranzit, 1204 tasi radial tezlik, 296 tasi mikrolinzalash usuli bilan topilgan. Kepler (2009–2018) va TESS (2018-yildan) kosmik teleskoplari tranzit usulining asosiy manbalari; JWST esa tranzit paytida sayyora atmosferasini o'rganadi.</p>
<h3>10.2. Tranzit geometriyasi</h3>
<p>Radiuslar nisbati \(k=R_p/R_*\), orbita radiusi \(a\) va og'ish \(i\) bo'lsin. Ta'sir parametri — sayyora yo'lining yulduz markazidan masofasi: \(b=a\cos i/R_*\). Asosiy formulalar (aylana orbita, Seager va Mallén-Ornelas, 2003):</p>
$$\delta\approx k^{2}=\Big(\frac{R_p}{R_*}\Big)^{2},\qquad T_{14}=\frac{P}{\pi}\arcsin\!\left[\frac{R_*}{a}\,\frac{\sqrt{(1+k)^{2}-b^{2}}}{\sin i}\right],\qquad p_{\text{tr}}\approx\frac{R_*}{a}.$$
<p>Yerning Quyosh oldidan o'tishi atigi 84 ppm (millionning 84 ulushi), Yupiterniki esa ≈1 % chuqurlik beradi. Tranzit ehtimoli kichik: Yerga o'xshash orbitada 0,5 %, issiq Yupiterda ≈10 %. Kepler 3-qonunidan \(a\) topiladi, tranzit shakli esa yulduz zichligini beradi: \(\rho_*=\dfrac{3\pi}{GP^{2}}\Big(\dfrac{a}{R_*}\Big)^{3}\).</p>
<h3>10.3. Chekka qorayishi</h3>
<p>Yulduz diski chetiga qarab xiraroq ko'rinadi, chunki biz chetda sovuqroq yuqori qatlamlarni ko'ramiz. Bu kvadratik qonun bilan ifodalanadi: \(I(\mu)/I(1)=1-u_1(1-\mu)-u_2(1-\mu)^{2}\), \(\mu=\cos\theta\). Natijada tranzit tubi tekis emas, yumaloq bo'ladi. Aniq analitik model Mandel va Agol (2002) tomonidan berilgan va Python'dagi <code>batman</code> paketida amalga oshirilgan.</p>
<h3>10.4. Yorug'lik egri chiziqlarini tahlil qilish</h3>
<p>Kosmik teleskop fotometriyasi — vaqt qatori \((t_i, F_i, \sigma_i)\). Tahlil bosqichlari: (1) yulduz o'zgaruvchanligi va asbob trendlarini olib tashlash (Savitski–Goley filtri, splayn, Gauss jarayonlari); (2) normallashtirish; (3) davrni qidirish — qutisimon signal uchun <b>BLS</b> (Box Least Squares) periodogrammasi, sinusoidal o'zgaruvchanlik uchun Lomb–Scargle; (4) faza bo'yicha yig'ish \(\varphi=\big((t-t_0)/P\big)\bmod1\); (5) to'liq modelni moslash va parametr xatolarini MCMC bilan baholash. Signalning ishonchliligi \(\text{SNR}\approx(\delta/\sigma)\sqrt{N_{\text{ichki}}}\) bilan baholanadi.</p>
<h3>10.5. Soxta signallar va tasdiqlash</h3>
<p>Har bir tranzitsimon signal sayyora emas. Tutiluvchi qo'shaloq yulduzlar V shaklidagi chuqur tranzit, ikkilamchi tutilish va toq–juft tranzitlar chuqurligi farqi bilan ajralib turadi; fondagi qo'shaloq yulduz aralashishi ham signal berishi mumkin. Sayyora maqomi radial tezlik o'lchovlari (massa), yuqori aniqlikdagi tasvirlash va statistik validatsiya bilan tasdiqlanadi.</p>
""",
    example=dict(
        title="Ishlangan misol: issiq Yupiter tranziti",
        cond=r"Quyoshga o'xshash yulduzda (\(M_*=1\,M_\odot\), \(R_*=1\,R_\odot\)) chuqurligi 1 % bo'lgan tranzit \(P=3{,}5\) sutka davr bilan kuzatildi, \(b=0\). Sayyora radiusi, orbita radiusi, tranzit davomiyligi va ehtimolini toping.",
        sol=r"""<p>\(k=\sqrt{0{,}01}=0{,}1\Rightarrow R_p=0{,}1\cdot696\,340\approx69\,600\) km \(\approx0{,}97\,R_J\approx10{,}9\,R_\oplus\).</p>
<p>Kepler 3-qonuni: \(a=(P[\text{yil}])^{2/3}=(0{,}009582)^{2/3}\approx0{,}0451\) a.b. \(=9{,}70\,R_*\).</p>
<p>\(T_{14}=\frac{3{,}5}{\pi}\arcsin\frac{1{,}1}{9{,}70}\approx0{,}1266\) sutka \(\approx3{,}04\) soat; ehtimol \(p\approx1/9{,}70\approx10{,}3\,\%\).</p>""",
        check=r"Zichlik: \(\rho_*=3\pi\cdot9{,}70^{3}/(GP^{2})\approx1{,}41\) g/sm³ — Quyosh zichligi bilan mos."),
    code=dict(title="BLS bilan davrni topish", src=r'''
import numpy as np
from astropy.timeseries import BoxLeastSquares

rng = np.random.default_rng(7)
P_true, t0, dur, depth = 3.5, 1.2, 0.127, 0.01      # sutka, sutka, sutka, nisbiy oqim
t = np.sort(rng.uniform(0, 60, 6000))                  # 60 sutkalik kuzatuv
phase = ((t - t0 + 0.5 * P_true) % P_true) - 0.5 * P_true
flux = 1 - depth * (np.abs(phase) < dur / 2) + rng.normal(0, 0.003, t.size)

bls = BoxLeastSquares(t, flux, dy=np.full(t.size, 0.003))
periods = np.linspace(1, 10, 20000)
res = bls.power(periods, 0.12)
i = np.argmax(res.power)
P, d = res.period[i], res.depth[i]
print(f"P = {P:.4f} sut, t0 = {res.transit_time[i]:.3f} sut, chuqurlik = {d * 1e6:.0f} ppm")
k = np.sqrt(d)
print(f"Rp/R* = {k:.3f}  ->  Rp ≈ {k * 109.08:.1f} R⊕ (R* = R☉ bo'lsa)")
''', out='''P = 3.4994 sut, t0 = 1.203 sut, chuqurlik = 10078 ppm
Rp/R* = 0.100  ->  Rp ≈ 11.0 R⊕ (R* = R☉ bo'lsa)'''),
    model_intro="Model uch sahnadan iborat: yulduz va sayyora orbitasi, kuzatuvchi ko'rinishi bilan yorug'lik egri chizig'i hamda chekka qorayishini taqqoslash va parametrlarni teskari hisoblash.",
    tour=[({'s': 'tizim', 'k': 0.1, 'ar': 9.7, 'b': 0.3, 'u': 0.55, 'P': 3.5, 'ppm': 600}, "Bu issiq Yupiter tipidagi sayyora tranziti haqiqiy masshtabda: radiuslar nisbati nol butun bir, orbita radiusi yulduz radiusidan to'qqiz butun yetti marta katta. Oqim taxminan bir foizga kamayadi."),
          ({'s': 'kuzatuvchi', 'b': 0.95}, "Kuzatuvchi ko'rinishiga o'tib, ta'sir parametrini nol butun to'qson beshga oshiramiz: sayyora yulduz chetidan o'tadi, tranzit qisqardi va V shakliga yaqinlashdi."),
          ({'b': 0.3, 'u': 0}, "Chekka qorayishini o'chiramiz: yulduz diski bir tekis yorug', tranzit tubi tekis bo'ldi. Haqiqiy yulduzlarda chekka qorayishi tubni yumaloqlashtiradi."),
          ({'k': 0.009, 'u': 0.55, 'ppm': 100}, "Yer o'lchamidagi sayyora: chuqurlik bor-yo'g'i sakson ppm atrofida. Bunday signalni sezish uchun kosmik teleskopning juda yuqori aniqligi kerak."),
          ({'s': 'natija', 'k': 0.1}, "Uchinchi sahnada chekka qorayishi bor va yo'q egri chiziqlar taqqoslanadi. Jadvalda yorug'lik egri chizig'idan radiuslar nisbati, ta'sir parametri va yulduz zichligi teskari hisoblangan."),
          ({'s': 'tizim', 'ar': 30, 'P': 20}, "Orbita kattalashsa, tranzit ehtimoli kamayadi, davomiyligi esa ortadi. Endi parametrlarni o'zingiz o'zgartirib, yulduz zichligi qanday baholanishini kuzating.")],
    model_tasks=["k = 0,05; 0,1; 0,15 uchun model chuqurligini k² bilan solishtiring. Farq chekka qorayishiga qanday bog'liq?",
                 "b ni 0 dan 1,1 gacha o'zgartirib, T₁₄ va T₂₃ ning o'zgarishini jadvalga yozing. Qachon «sirpanma» tranzit bo'ladi?",
                 "P = 3,5 sutka, a/R* = 9,7 uchun model bergan yulduz zichligini Quyosh zichligi (1,41 g/sm³) bilan solishtiring."],
    ai=dict(task="SI bilan tranzit signalini soxta pozitivlardan ajratish mezonlarini muhokama qiling va o'zingizning BLS natijangizga qo'llang.",
            prompt="Men TESS yorug'lik egri chizig'ida BLS bilan davri [P] sutka, chuqurligi [δ] ppm bo'lgan tranzitsimon signal topdim. Bu sayyora ekanini tekshirish uchun 6 ta mezon ber (tutiluvchi qo'shaloq, toq–juft chuqurlik, ikkilamchi tutilish, V-shakl, yulduz zichligi mosligi, fon yulduzi aralashishi). Har biri uchun qanday grafik yoki hisob kerakligini ayt. Kod yozma."),
    mistakes=[("«Tranzit chuqurligi sayyora massasini beradi.»", "Chuqurlik radiuslar nisbatini beradi; massa radial tezlik usulidan topiladi."),
              ("«Tranzit kuzatilmasa, yulduzda sayyora yo'q.»", r"Tranzit ehtimoli \(R_*/a\) — kichik; ko'p sayyoralar orbitasi bizga nisbatan og'gan."),
              ("«Chuqurlik har doim aynan k² ga teng.»", "Chekka qorayishi va sirpanma geometriya chuqurlikni o'zgartiradi."),
              ("«BLS cho'qqisi — albatta sayyora.»", "Davr karralilari, trend qoldiqlari va qo'shaloq yulduzlar ham cho'qqi beradi."),
              ("«Davomiylik faqat davrga bog'liq.»", "T₁₄ yulduz radiusi, orbita radiusi va ta'sir parametriga ham bog'liq.")],
    quiz=[("Tranzit chuqurligi taxminan qanday aniqlanadi?", [r"\(\delta\approx(R_p/R_*)^{2}\)", r"\(\delta\approx R_p/R_*\)", r"\(\delta\approx M_p/M_*\)", r"\(\delta\approx a/R_*\)"], "Yuzalar nisbati."),
          ("Yer Quyosh oldidan o'tganda chuqurlik taxminan qancha?", ["≈ 84 ppm", "≈ 1 %", "≈ 0,1 %", "≈ 10 %"], r"\((6371/696\,340)^{2}\approx8{,}4\cdot10^{-5}\)."),
          ("Tranzit ehtimoli qanday baholanadi?", [r"\(p\approx R_*/a\)", r"\(p\approx a/R_*\)", r"\(p\approx(R_p/R_*)^2\)", r"\(p=1/2\)"], "Orbita qanchalik yaqin bo'lsa, ehtimol shuncha katta."),
          ("Ta'sir parametri b qanday ta'riflanadi?", [r"\(b=a\cos i/R_*\)", r"\(b=R_p/R_*\)", r"\(b=a\sin i\)", r"\(b=P/T_{14}\)"], "Sayyora yo'lining disk markazidan masofasi."),
          ("Qaysi usul ekzoplanetalarning eng ko'pini topgan?", ["Tranzit", "To'g'ridan-to'g'ri tasvirlash", "Astrometriya", "Pulsar vaqt o'lchash"], "NASA arxivida ≈74 %."),
          ("Chekka qorayishi tranzit shakliga qanday ta'sir qiladi?", ["Tubni yumaloqlashtiradi", "Chuqurlikni nolga tushiradi", "Davrni o'zgartiradi", "Ta'sir qilmaydi"], "Disk markazi yorqinroq."),
          ("BLS periodogrammasi qanday signal uchun mo'ljallangan?", ["Qutisimon (tranzit) signal", 'Sinusoidal (pulsatsiya) signal', 'Oq (Gauss) shovqin', 'Asbobning chiziqli trendi'], "Box Least Squares."),
          ("Tranzit shakli va davridan yulduzning qaysi xossasi bevosita baholanadi?", ["O'rtacha zichligi", "Yoshi", "Magnit maydoni", "Massasi va radiusi alohida"], r"\(\rho_*\propto(a/R_*)^3/P^2\)."),
          ("Tutiluvchi qo'shaloq yulduzni ajratishga yordam beradigan belgi qaysi?", ["Ikkilamchi tutilish va toq–juft chuqurlik farqi", 'Juda kichik va tekis tubli chuqurlik', 'Bir necha yillik uzun orbital davr', "Egri chiziqda fotometrik shovqin yo'qligi"], "Ikki yulduz ham bir-birini to'sadi."),
          ("Faza bo'yicha yig'ish formulasi qaysi?", [r"\(\varphi=((t-t_0)/P)\bmod 1\)", r"\(\varphi=t\cdot P\)", r"\(\varphi=t_0/P\)", r"\(\varphi=\sin(t)\)"], "Barcha tranzitlar bitta faza oralig'iga to'planadi.")],
    blitz=["Nima uchun tranzit usuli katta va yaqin sayyoralarni osonroq topadi?",
           "Radial tezlik va tranzit usullari birgalikda nimani beradi?",
           "Chekka qorayishining fizik sababi nima?",
           "BLS va Lomb–Scargle farqi nimada?",
           "Tranzit spektroskopiyasi orqali nimani o'rganish mumkin?",
           "TESS va Kepler missiyalarining farqi nimada?"],
)

LECTURES_B = [L6, L7, L8, L9, L10]
