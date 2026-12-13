"""Barcha sahifalarni haqiqiy brauzerda (Playwright Chromium) ochib tekshiradi.

Ishlatish:  python tools/check_pages.py [sayt_ildizi]
Tekshiriladi: JavaScript xatolari, KaTeX formula xatolari, modellar (model-*.html: 3D sahna qurilgani) o'rnatilgani, ovozli matnlar soni, buzilgan ichki havolalar.
"""
import functools
import http.server
import re
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright


def main(root):
    root = Path(root).resolve()
    pages = sorted(p.name for p in root.glob('*.html'))

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    bad = 0
    total_tts = 0
    links = set()
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])  # model-*.html uchun WebGL
        ctx = br.new_context(viewport={'width': 1366, 'height': 900})
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{port}') else r.abort())
        for name in pages:
            pg = ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
            pg.on('console', lambda m: errs.append(f'console.{m.type}: {m.text}') if m.type == 'error' and 'manifest.json' not in m.text and 'Failed to load resource' not in m.text else None)
            pg.goto(f'http://127.0.0.1:{port}/{name}', wait_until='load')
            pg.wait_for_timeout(2500 if name.startswith('model-') else 700)
            info = pg.evaluate("""() => ({
                sims: document.querySelectorAll('.sim-box[data-sim]').length + (/model-/.test(location.pathname) ? 1 : 0),
                ready: document.querySelectorAll('.sim-box[data-ready]').length + (document.documentElement.dataset.m3d === 'ready' ? 1 : 0),
                katexErr: document.querySelectorAll('.katex-error').length,
                rawMath: (document.querySelector('main')?.innerText.match(/\\\\\\(|\\$\\$/g) || []).length,
                tts: window.AKU_TTS ? window.AKU_TTS.items().length : -1,
                links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).concat([...document.querySelectorAll('iframe[src]')].map(f => f.getAttribute('src'))).filter(h => !/^(https?:|mailto:|#)/.test(h))
            })""")
            for h in info['links']:
                links.add(h.split('#')[0].split('?')[0])
            ok = not errs and info['sims'] == info['ready'] and info['katexErr'] == 0 and info['rawMath'] == 0
            total_tts += max(info['tts'], 0)
            if not ok:
                bad += 1
            print(f"{'OK ' if ok else 'XATO'} {name:22s} modellar {info['ready']}/{info['sims']}  KaTeX xato {info['katexErr']}  xom formula {info['rawMath']}  ovozli matnlar {info['tts']}")
            for e in errs[:6]:
                print('      ', e[:300])
            pg.close()
        br.close()
    srv.shutdown()
    missing = sorted(h for h in links if h and not (root / h).exists())
    print(f"\nSahifalar: {len(pages)}, muammoli: {bad}; ovozli matnlar (sahifalar bo'yicha yig'indi): {total_tts}")
    print('Buzilgan ichki havolalar:', missing or "yo'q")
    sys.exit(1 if bad or missing else 0)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
