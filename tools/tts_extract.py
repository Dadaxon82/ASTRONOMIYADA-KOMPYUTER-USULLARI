"""Saytdagi barcha o'zbekcha ovozli matnlarni yig'adi (sahifaning o'z JS mantiqi — window.AKU_TTS.items() bilan).

Ishlatish:  python tools/tts_extract.py <sayt_ildizi> <chiqish.json>
Natija: {"texts": {"<xesh>": "<matn>", ...}, "langs": {"<xesh>": "ru", ...}, "pages": {"lecture1.html": ["<xesh>", ...]}}
"langs" — o'zbekcha bo'lmagan matnlar (masalan, ruscha annotatsiya) tili; ular o'sha tildagi ovoz bilan yaratiladi.
Xesh va matn brauzerdagi ijro bilan aynan bir xil bo'lishi uchun matnlar sahifaning o'zida tayyorlanadi.
"""
import functools
import http.server
import json
import os
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

SKIP = {'404.html', 'fan-dasturi.html', 'simulyatorlar.html', 'main_portal.html'} | {f'lab{n}.html' for n in range(1, 16)}


def main(root: str, out: str) -> None:
    root_p = Path(root).resolve()
    pages = sorted(p.name for p in root_p.glob('*.html') if p.name not in SKIP)

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root_p)))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    texts, langs, by_page = {}, {}, {}
    with sync_playwright() as pw:
        kw = {'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}
        browser = pw.chromium.launch(**kw)
        ctx = browser.new_context()
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{port}') else r.abort())
        for name in pages:
            pg = ctx.new_page()
            pg.goto(f'http://127.0.0.1:{port}/{name}', wait_until='load')
            pg.wait_for_function("window.AKU_TTS && document.readyState === 'complete'", timeout=30000)
            pg.wait_for_timeout(500)  # KaTeX
            items = pg.evaluate('window.AKU_TTS.items()')
            pg.close()
            by_page[name] = [it['h'] for it in items]
            for it in items:
                texts[it['h']] = it['t']
                if it.get('l'):
                    langs[it['h']] = it['l']
            print(f'{name}: {len(items)}')
        browser.close()
    srv.shutdown()
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(json.dumps({'texts': texts, 'langs': langs, 'pages': by_page}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'Jami: {len(texts)} ta noyob matn, {sum(len(t) for t in texts.values())} belgi')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
