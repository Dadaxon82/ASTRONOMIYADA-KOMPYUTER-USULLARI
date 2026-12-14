"""3D laboratoriya sahifalari: model-<kalit>.html (Three.js). Ma'ruza va amaliy sahifalarga iframe orqali joylanadi,
alohida to'liq ekranda ham ochiladi. Hisob sims.js/sims2.js dan, 3D sahna js/m3d/<kalit>.js dan olinadi."""
from common import SITE, MODEL_NAMES, MODEL_DATA, PRE_INIT, V, esc


def model_page(key):
    name = MODEL_NAMES[key]
    data = f'<script src="{MODEL_DATA[key]}?v={V}"></script>' if key in MODEL_DATA else ''
    aria = (f"{name} — interaktiv 3D model. Klaviatura: 1, 2, 3 — sahnalar; probel — asosiy tajriba; R — qaytadan; F — to'liq ekran; "
            "sichqoncha yoki barmoq bilan sahnani aylantirish va yaqinlashtirish mumkin. Barcha boshqaruvlar va natijalar o'ngdagi panelda.")
    return (f'<!doctype html>\n<html lang="uz">\n<head>\n<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{name} — 3D model — {SITE["title"]}</title>\n<meta name="description" content="{esc(name)}: brauzerdagi interaktiv 3D laboratoriya modeli.">\n'
            f'<link rel="icon" href="favicon.svg" type="image/svg+xml">\n{PRE_INIT}\n<script src="js/alifbo.js?v={V}"></script>\n'
            f'<link rel="stylesheet" href="css/m3d.css?v={V}">\n</head>\n<body class="intro">\n'
            f'<div id="loader" role="status" aria-live="polite"><div class="ring" aria-hidden="true"></div><div class="lt">3D MODEL TAYYORLANMOQDA…</div></div>\n'
            f'<main><h1 class="vh">{name} — interaktiv 3D model</h1>\n'
            f'<div id="stage" role="img" aria-label="{esc(aria)}"></div>\n'
            f'<div id="vignette" aria-hidden="true"></div><div id="labels" aria-hidden="true"></div>\n'
            f'<aside id="side" class="glass ui" aria-label="Model boshqaruvi va o\'lchov natijalari"><div id="sideInner"></div></aside>\n'
            f'<div id="scenes" class="glass ui" role="group" aria-label="Sahnalar"></div>\n'
            f'<div id="hud" class="glass ui"></div>\n'
            f'<button id="soloFull" type="button" title="To\'liq ekran (F)" aria-label="To\'liq ekran"><span aria-hidden="true">⛶</span></button>\n'
            f'<div id="toast" role="status" aria-live="polite"></div>\n'
            f'<div id="introTitle" aria-hidden="true"><div class="big">{name}</div><div class="sub" id="introSub"></div></div>\n</main>\n'
            f'<script src="vendor/three/three.min.js"></script>\n<script src="vendor/three/examples/js/controls/OrbitControls.js"></script>\n'
            f'{data}<script src="js/sims.js?v={V}"></script>\n<script src="js/sims2.js?v={V}"></script>\n'
            f'<script src="js/m3d/core.js?v={V}"></script>\n<script src="js/m3d/{key}.js?v={V}"></script>\n</body>\n</html>\n')


def build(write):
    for key in MODEL_NAMES:
        write(f'model-{key}.html', model_page(key))
