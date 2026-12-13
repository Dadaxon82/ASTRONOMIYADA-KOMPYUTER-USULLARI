"""Darslikdagi Python kod misollarini ishga tushirib tekshiradi.

Ishlatish:  python tools/run_examples.py [--net] [--save] [kalit ...]
  --net   tarmoq talab qiladigan misollarni ham bajaradi.
  --save  amaliy qadamlar natijasini gen/outputs.json ga yozadi (sahifada «Natija» bloki sifatida ko'rsatiladi).
Har bir misol alohida jarayonda, vaqtinchalik papkada (ma'lumotlar data/ dan ko'chiriladi) bajariladi.
GitHub'dagi data/ manzillari lokal fayllarga almashtiriladi, shuning uchun push qilinmagan holda ham tekshirish mumkin.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'gen'))
RAW = 'https://raw.githubusercontent.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/main/data/'


def collect():
    items = []
    for mod in ('lec_a', 'lec_b', 'lec_c'):
        m = __import__(mod)
        for L in getattr(m, 'LECTURES_' + mod[-1].upper()):
            items.append((f"M{L['n']}", L['code']))
            if L.get('code_alt'):
                items.append((f"M{L['n']}b", L['code_alt']))
    try:
        import amaliy_data
        for A in amaliy_data.AMALIY_LIST:
            for i, step in enumerate(A.get('steps', [])):
                if step.get('code'):
                    items.append((f"A{A['n']}.{i + 1}", step))
    except ModuleNotFoundError:
        pass
    return items


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    net = '--net' in sys.argv
    save = '--save' in sys.argv
    outs_f = ROOT / 'gen' / 'outputs.json'
    outs = json.loads(outs_f.read_text(encoding='utf-8')) if outs_f.exists() else {}
    ok = fail = skip = 0
    for key, c in collect():
        if args and key not in args and key.split('.')[0] not in args:
            continue
        src = c.get('src') or c.get('code')
        if c.get('norun') or (c.get('net') and not net):
            print(f'[o\'tkazildi] {key}')
            skip += 1
            continue
        src = src.replace('"https://raw.githubusercontent.com/Dadaxon82/ASTRONOMIYADA-KOMPYUTER-USULLARI/"\n       "main/data/', '"data/')
        src = src.replace(RAW, 'data/')
        with tempfile.TemporaryDirectory() as td:
            shutil.copytree(ROOT / 'data', Path(td) / 'data')
            f = Path(td) / 'misol.py'
            f.write_text('import matplotlib\nmatplotlib.use("Agg")\n' + src, encoding='utf-8')
            t0 = time.time()
            r = subprocess.run([sys.executable, '-X', 'utf8', str(f)], cwd=td, capture_output=True, text=True, encoding='utf-8',
                               env={**os.environ, 'PYTHONIOENCODING': 'utf-8'}, timeout=600)
            dt = time.time() - t0
        if r.returncode == 0:
            ok += 1
            if save and key.startswith('A') and r.stdout.strip():
                outs[key] = r.stdout.strip()
            print(f'[OK {dt:5.1f}s] {key}\n' + '\n'.join('    ' + ln for ln in r.stdout.strip().splitlines()[-25:]))
        else:
            fail += 1
            print(f'[XATO] {key}\n' + r.stderr[-3000:])
    if save:
        outs_f.write_text(json.dumps(dict(sorted(outs.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'\nNatija: {ok} ta muvaffaqiyatli, {fail} ta xato, {skip} ta o\'tkazildi.')
    sys.exit(1 if fail else 0)


if __name__ == '__main__':
    main()
