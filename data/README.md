# Ochiq ma’lumotlar to‘plamlari

Barcha fayllar 2026-yil 26-noyabrda ochiq arxivlardan olingan va o‘quv maqsadida tozalangan.

| Fayl | Mazmuni | Manba va so‘rov |
|---|---|---|
| `gaia_dr3_100pc_namuna.csv` | Quyoshdan 100 pk ichidagi 3354 ta yulduz: `source_id, ra, dec, parallax, parallax_error, pmra, pmdec, radial_velocity, phot_g/bp/rp_mean_mag, ruwe, wd_prob` | Gaia Catalogue of Nearby Stars (GCNS, Gaia EDR3/DR3 astrometriyasi), GAVO TAP `gcns.main`: `gcns_prob > 0.38`, `parallax_error·10 < parallax`, BP va RP mavjud, `MOD(source_id, 97) = 13` (tasodifiy ≈1 % tanlanma) |
| `gaia_dr3_pleiades_maydoni.csv` | Pleyadalar markazidan (56,75°; +24,12°) 1,5° radiusdagi G < 15 bo‘lgan 3497 ta manba | VizieR `I/355/gaiadr3` (Gaia DR3), konus so‘rovi |
| `nasa_ekzoplanetalar.csv` | 6473 ta tasdiqlangan ekzoplaneta, 27 ta ustun (`pl_name, hostname, discoverymethod, disc_year, pl_orbper, pl_rade, pl_bmasse, pl_eqt, st_teff, sy_dist, …`) | NASA Exoplanet Archive TAP, `pscomppars` jadvali |
| `hr-100pc.js`, `pleiades.js`, `exo.js` | Brauzer modellari uchun ixcham nusxalar (oxirgisi — 700 ta sayyoralik tasodifiy namuna) | yuqoridagi fayllardan |

## Ustunlar lug‘ati

Bo‘sh katak — qiymat arxivda yo‘q (pandas’da `NaN`).

**Gaia fayllari** (`gaia_dr3_100pc_namuna.csv`, `gaia_dr3_pleiades_maydoni.csv`; epoxa J2016.0, ICRS)

| Ustun | Birlik | Ma’nosi |
|---|---|---|
| `source_id` | — | Gaia DR3 manba identifikatori (64 bitli butun son: `int64` sifatida o‘qing) |
| `ra`, `dec` | grad | To‘g‘ri chiqish va og‘ish |
| `parallax`, `parallax_error` | mas | Parallaks va uning standart xatosi; masofa ≈ 1000/parallax pk |
| `pmra`, `pmdec` | mas/yil | Xususiy harakat: μ<sub>α*</sub> = μ<sub>α</sub>·cos δ va μ<sub>δ</sub> |
| `radial_velocity` | km/s | Nur tezligi (faqat yorqinroq yulduzlarda bor) |
| `phot_g_mean_mag`, `phot_bp_mean_mag`, `phot_rp_mean_mag` | mag | G, G<sub>BP</sub>, G<sub>RP</sub> polosalaridagi o‘rtacha yulduz kattaligi |
| `ruwe` | — | Astrometrik yechim sifati; > 1,4 bo‘lsa yechim shubhali (ko‘pincha qo‘shaloq yulduz) |
| `wd_prob` | 0–1 | GCNS: manbaning oq mitti bo‘lish ehtimoli (faqat 100 pk faylida) |

**NASA Exoplanet Archive** (`nasa_ekzoplanetalar.csv`, `pscomppars`)

| Ustun | Birlik | Ma’nosi |
|---|---|---|
| `pl_name`, `hostname` | — | Sayyora va yulduz nomi |
| `sy_snum`, `sy_pnum` | — | Tizimdagi yulduzlar va sayyoralar soni |
| `discoverymethod`, `disc_year`, `disc_facility` | —, yil, — | Kashf etish usuli, yili va teleskop/missiya |
| `pl_orbper` | sutka | Orbital davr |
| `pl_orbsmax` | au | Katta yarim o‘q |
| `pl_rade`, `pl_radj` | R<sub>⊕</sub>, R<sub>J</sub> | Sayyora radiusi |
| `pl_bmasse`, `pl_bmassj` | M<sub>⊕</sub>, M<sub>J</sub> | Massa (yoki M·sin i — eng yaxshi baho) |
| `pl_orbeccen` | — | Orbita ekssentrisiteti |
| `pl_insol` | S<sub>⊕</sub> | Sayyoraga tushayotgan nurlanish oqimi (Yerniki = 1) |
| `pl_eqt` | K | Muvozanat harorati |
| `pl_trandep` | % | Tranzit chuqurligi |
| `pl_trandur` | soat | Tranzit davomiyligi |
| `st_spectype` | — | Yulduz spektral sinfi |
| `st_teff` | K | Yulduz effektiv harorati |
| `st_rad`, `st_mass` | R<sub>☉</sub>, M<sub>☉</sub> | Yulduz radiusi va massasi |
| `st_met` | dex | Metallik [Fe/H] (yoki [M/H]) |
| `sy_dist` | pk | Tizimgacha masofa |
| `sy_vmag` | mag | Yulduzning V polosadagi kattaligi |
| `ra`, `dec` | grad | Koordinatalar (ICRS) |

## Iqtibos va litsenziyalar

- Gaia: *This work has made use of data from the European Space Agency (ESA) mission Gaia (https://www.cosmos.esa.int/gaia), processed by the Gaia Data Processing and Analysis Consortium (DPAC).* Gaia Collaboration, Vallenari A. et al. (2023), A&A 674, A1. Litsenziya: CC BY-SA 3.0 IGO.
- GCNS: Gaia Collaboration, Smart R.L. et al. (2021), A&A 649, A6.
- *This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with NASA under the Exoplanet Exploration Program.* Akeson R.L. et al. (2013), PASP 125, 989.
- VizieR: Ochsenbein F., Bauer P., Marcout J. (2000), A&AS 143, 23.

Arxivlar yangilanib boradi: yangi ma’lumot olish uchun 14-ma’ruza va A14 dagi TAP/Astroquery kodlaridan foydalaning va so‘rov sanasini qayd eting.
