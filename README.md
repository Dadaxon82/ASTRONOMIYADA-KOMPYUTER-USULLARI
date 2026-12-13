# Astronomiyada kompyuter usullari — interaktiv elektron darslik

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25154216.svg)](https://doi.org/10.5281/zenodo.25154216)

Qo‘qon davlat universiteti, Fizika va astronomiya kafedrasi · 60530700 — Astronomiya (bakalavriat) · fan kodi **AKU1405** · 5 ECTS (150 soat: ma’ruza 30, amaliy 30, mustaqil ta’lim 90) · 2026/2027 o‘quv yili, 4-semestr.

Muallif (fan dasturi tuzuvchisi): **Meliqo‘ziyev Dadaqo‘zi Jo‘raqo‘ziyevich**, v.v.b. dotsent, pedagogika fanlari bo‘yicha falsafa doktori (PhD), ORCID [0009-0006-2704-7134](https://orcid.org/0009-0006-2704-7134). Taqrizchi: M. Qo‘chqorov (PhD, dotsent).

Sayt: https://dadaxon82.github.io/ASTRONOMIYADA-KOMPYUTER-USULLARI/

## Tarkibi

| Bo‘lim | Fayllar |
|---|---|
| 15 ta ma’ruza (M1–M15): maqsad va TN, reja, nazariya (KaTeX formulalar), ishlangan misol, sinovdan o‘tgan Python kodi, interaktiv model, SI topshirig‘i, tipik xatolar, 10 savolli test, blits-so‘rov, adabiyotlar, 80 daqiqalik dars rejasi | `lecture1.html` … `lecture15.html` |
| 15 ta amaliy mashg‘ulot (A1–A15): ishlangan va javobli masalalar, model, bosqichma-bosqich Jupyter kodi, Colab daftari, rubrika | `amaliy1.html` … `amaliy15.html`, `notebooks/A01–A15.ipynb` |
| 30 ta mustaqil ta’lim mavzusi (90 soat), 1-MT va 2-MT talablari, 8 ta keys-stadi, akademik halollik va SI siyosati | `mustaqil.html` |
| Baholash: JN 30 / ON 20 / YaN 50, TN–nazorat matritsasi, rubrikalar, tayyorgarlik testi, baho kalkulyatori | `baholash.html` |
| Annotatsiya (uz/ru/en), so‘z boshi, fan ma’lumotlari, TN1–TN10, xalqaro talablarga muvofiqlik, mundarija | `annotatsiya.html` |
| O‘qituvchi uchun qo‘llanma, 15 haftalik taqvim | `oqituvchi.html` |
| Atamalar lug‘ati (100+ atama), dasturiy vositalar va arxivlar | `glossariy.html`, `vositalar.html` |
| 19 ta 3D interaktiv model (brauzerda, ovozli namoyish bilan) | `js/sims.js`, `js/sims2.js` |
| Haqiqiy ochiq ma’lumotlar: Gaia DR3 va NASA Exoplanet Archive namunalari | `data/` ([tavsif](data/README.md)) |

Eski manzillar (`lab*.html`, `fan-dasturi.html`, `simulyatorlar.html`, `main_portal.html`) yangi sahifalarga avtomatik yo‘naltiriladi.

## Imkoniyatlar

- **O‘zbekcha ovozli o‘qish.** «Tinglash» tugmasi ma’ruza va amaliy matnlarini o‘qiydi: pauza, oldingi/keyingi xatbosh, tezlik, istalgan joydan boshlash. Formulalar so‘z bilan aytiladi. Ovoz oldindan tayyorlangan MP3 fayllardan (`audio/uz/`, Microsoft Edge neyron ovozi `uz-UZ-SardorNeural`) ijro etiladi; MP3 yo‘q joyda brauzer ovozi (Web Speech API) ishlatiladi.
- **Ovozli namoyish.** Har bir model parametrlarni o‘zi o‘zgartirib, natijani tushuntiradi.
- **Yangi o‘zbek alifbosi** (Ö, Ğ, Ş, Ç) va «O‘» tugmasi bilan 1995-yilgi lotin yozuviga o‘tish; manba matnlar 1995-yilgi yozuvda saqlanadi (`gen/alifbo.py`, `js/alifbo.js`).
- **UZ / RU / EN** (Google Translate), kun/tun rejimi, chop etish uslubi, elektron doska va telefonlarga moslashuv.
- Testlar natijasi va ochilgan mavzular faqat shu brauzerda saqlanadi (hisob yaratilmaydi). Rasmiy baholash HEMIS’da.

## Mazmunni tahrirlash

Matnlar `gen/` papkasidagi Python fayllarida:

- `gen/lec_a.py`, `gen/lec_b.py`, `gen/lec_c.py` — ma’ruzalar;
- `gen/amaliy_data.py` — amaliy mashg‘ulotlar (Colab daftarlari ham shulardan yaratiladi);
- `gen/other_data.py` — mustaqil ta’lim, keyslar, lug‘at, vositalar, taqvim, annotatsiya;
- `gen/common.py` — sarlavha, menyu, adabiyotlar, TN; `gen/pages_other.py` — sahifa shablonlari.

O‘zgartirgandan so‘ng repozitoriya ildizida:

```bash
python gen/build.py              # barcha sahifalar va notebooks/*.ipynb
python tools/run_examples.py     # kod misollarini ishga tushirib tekshirish (--net: internetli misollar ham)
python tools/check_pages.py .    # sahifalarni brauzerda tekshirish (Playwright)
```

## Ovoz fayllari

GitHub’ga yuklangach `.github/workflows/ovoz.yml` faqat o‘zgargan xatboshilar uchun MP3 yaratadi. Ovozni almashtirish: Actions → «Ovoz (o‘zbekcha MP3)» → Run workflow → `uz-UZ-SardorNeural` (erkak) yoki `uz-UZ-MadinaNeural` (ayol). Lokal: `python tools/tts_extract.py . audio/uz/texts.json` va `python tools/tts_generate.py audio/uz`.

## Takrorlanuvchanlik

Sinovdan o‘tgan paket versiyalari `requirements.txt` da. `.github/workflows/kod-tekshiruv.yml` har push va PR da sahifalarni qayta yig‘ib, generator bilan farq yo‘qligini va barcha kod misollari (`tools/run_examples.py`) xatosiz ishlashini tekshiradi.

## GitHub Pages

Settings → Pages → Source: **Deploy from a branch**, Branch: **main**, Folder: **/ (root)** → Save. Sayt statik (HTML/CSS/JS); formulalar uchun KaTeX `vendor/` papkasida — internetsiz ham ishlaydi.

## Litsenziya va minnatdorchilik

Matn va kod: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (to‘liq matni — `LICENSE`). Iqtibos uchun: `CITATION.cff` (GitHub’dagi «Cite this repository» tugmasi). KaTeX — MIT (`vendor/katex/LICENSE`). Ma’lumotlar — manba litsenziyalari bo‘yicha (`data/README.md`).
Bosh sahifadagi galaktika tasviri fotosurat emas: `tools/galaktika.py` sonli modeli bilan yaratilgan (`python tools/galaktika.py` → `img/galaktika.webp`).

