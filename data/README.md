# Ochiq ma’lumotlar to‘plamlari

Barcha fayllar 2026-yil 26-noyabrda ochiq arxivlardan olingan va o‘quv maqsadida tozalangan.

| Fayl | Mazmuni | Manba va so‘rov |
|---|---|---|
| `gaia_dr3_100pc_namuna.csv` | Quyoshdan 100 pk ichidagi 3354 ta yulduz: `source_id, ra, dec, parallax, parallax_error, pmra, pmdec, radial_velocity, phot_g/bp/rp_mean_mag, ruwe, wd_prob` | Gaia Catalogue of Nearby Stars (GCNS, Gaia EDR3/DR3 astrometriyasi), GAVO TAP `gcns.main`: `gcns_prob > 0.38`, `parallax_error·10 < parallax`, BP va RP mavjud, `MOD(source_id, 97) = 13` (tasodifiy ≈1 % tanlanma) |
| `gaia_dr3_pleiades_maydoni.csv` | Pleyadalar markazidan (56,75°; +24,12°) 1,5° radiusdagi G < 15 bo‘lgan 3497 ta manba | VizieR `I/355/gaiadr3` (Gaia DR3), konus so‘rovi |
| `nasa_ekzoplanetalar.csv` | 6473 ta tasdiqlangan ekzoplaneta, 27 ta ustun (`pl_name, hostname, discoverymethod, disc_year, pl_orbper, pl_rade, pl_bmasse, pl_eqt, st_teff, sy_dist, …`) | NASA Exoplanet Archive TAP, `pscomppars` jadvali |
| `hr-100pc.js`, `pleiades.js`, `exo.js` | Brauzer modellari uchun ixcham nusxalar (oxirgisi — 700 ta sayyoralik tasodifiy namuna) | yuqoridagi fayllardan |

## Iqtibos va litsenziyalar

- Gaia: *This work has made use of data from the European Space Agency (ESA) mission Gaia (https://www.cosmos.esa.int/gaia), processed by the Gaia Data Processing and Analysis Consortium (DPAC).* Gaia Collaboration, Vallenari A. et al. (2023), A&A 674, A1. Litsenziya: CC BY-SA 3.0 IGO.
- GCNS: Gaia Collaboration, Smart R.L. et al. (2021), A&A 649, A6.
- *This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with NASA under the Exoplanet Exploration Program.* Akeson R.L. et al. (2013), PASP 125, 989.
- VizieR: Ochsenbein F., Bauer P., Marcout J. (2000), A&AS 143, 23.

Arxivlar yangilanib boradi: yangi ma’lumot olish uchun 14-ma’ruza va A14 dagi TAP/Astroquery kodlaridan foydalaning va so‘rov sanasini qayd eting.
