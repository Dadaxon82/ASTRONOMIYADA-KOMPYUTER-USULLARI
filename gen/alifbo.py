"""O'zbek lotin alifbosi: tutuq va o‘/g‘ belgilarini tartibga solish hamda yangi alifboga (Ö, Ğ, Ş, Ç) o'tkazish.

Manba matnlar 1995-yilgi lotin yozuvida ASCII apostrof bilan yoziladi (o', g', ma'ruza).
Build vaqtida: o'/g' -> o‘/g‘ (U+2018), tutuq -> ’ (U+2019); ALIFBO == 'yangi' bo'lsa o‘->ö, g‘->ğ, sh->ş, ch->ç.
Kod, formulalar (\\( \\), $$ $$), <pre>, <code>, <script>, lang="en" elementlar o'zgartirilmaydi.
Istisno ro'yxati js/alifbo.js dagi bilan bir xil bo'lishi kerak.
"""
import re

EXC = {'push', 'pull', 'touch', 'match', 'batch', 'watch', 'fresh', 'english', 'chip', 'cache', 'chrome', 'chat', 'chatgpt', 'shift',
       'bench', 'search', 'switch', 'patch', 'branch', 'each', 'hash', 'bash', 'shell', 'check', 'chart', 'child', 'tech', 'much', 'such', 'which',
       'machine', 'shared', 'fetch', 'chunk', 'chunks', 'scheme', 'schema', 'school', 'scholar', 'chandra', 'cheops', 'mesh', 'flash', 'shape',
       'show', 'share', 'sharp', 'schwarzschild', 'chebyshev', 'cholesky', 'church', 'charge', 'charged', 'coach', 'reach', 'speech', 'synthesis',
       'speechsynthesis', 'shapley', 'chaos', 'chain', 'chains', 'checkpoint', 'kochanek', 'harrison', 'archive', 'archives', 'research', 'scheduler',
       'publish', 'dashboard', 'sharma', 'lightcurve', 'chisq', 'chi2', 'chi', 'fish', 'shot', 'shots', 'christian', 'marshall',
       'bachelor', 'macho', 'echo', 'teach', 'teaching', 'technical', 'technology', 'mechanics', 'chemistry', 'physics', 'astrophysics', 'shield',
       'schmidt', 'michelson', 'mitchell', 'bosch', 'sachs', 'zach', 'ochsenbein', 'ivezich', 'mischa', 'sheet', 'datasheet', 'snapshot',
       'reshape', 'shuffle', 'shuffled', 'shading', 'shade', 'shadow', 'fishing', 'washington', 'schuster', 'chicago', 'stochastic', 'epoch',
       'epochs', 'attach', 'catch', 'launch', 'sketch', 'stretch', 'mismatch', 'matching', 'matched', 'searching', 'sharing', 'showing', 'shows',
       'checking', 'checks', 'checked', 'sharex', 'sharey', 'zshow', 'ashes', 'crash', 'crashes', 'pushing', 'brush', 'smooth', 'charts'}

WORD = re.compile(r"[A-Za-zÀ-ž‘ʻ’'`]+")
SKIP = {'script', 'style', 'pre', 'code', 'kbd', 'samp', 'textarea', 'svg', 'math'}
VOID = {'br', 'img', 'input', 'meta', 'link', 'hr', 'source', 'wbr', 'area', 'base', 'col', 'embed', 'param', 'track'}
ATTR_RE = re.compile(r'\s(title|alt|aria-label|placeholder)="([^"]*)"')
MATH_RE = re.compile(r'(\$\$.*?\$\$|\\\(.*?\\\)|\\\[.*?\\\])', re.S)
TAG_RE = re.compile(r'(<!--.*?-->|</?[A-Za-z!][^>]*>)', re.S)  # '<' raqam/bo'shliq oldida (\(x<1\)) teg emas
META_RE = re.compile(r'(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"')


def norm_apos(s: str) -> str:
    s = re.sub(r"([oOgG])['`ʻʼ‘’]", lambda m: m.group(1) + '‘', s)
    s = re.sub(r"(?<=[A-Za-zÀ-ž])['ʼ`](?=[A-Za-zÀ-ž])", '’', s)
    return s


def to_new(s: str) -> str:
    def w(m):
        word = m.group(0)
        if re.sub(r"[‘ʻ’'`]", '', word).lower() in EXC:
            return word
        word = re.sub(r"([oOgG])[‘ʻ'`]", lambda q: {'o': 'ö', 'O': 'Ö', 'g': 'ğ', 'G': 'Ğ'}[q.group(1)], word)
        return (word.replace('SH', 'Ş').replace('Sh', 'Ş').replace('sh', 'ş')
                .replace('CH', 'Ç').replace('Ch', 'Ç').replace('ch', 'ç'))
    return WORD.sub(w, s)


def conv_text(s: str, new: bool) -> str:
    s = norm_apos(s)
    return to_new(s) if new else s


def conv_math_aware(s: str, new: bool) -> str:
    parts = MATH_RE.split(s)
    return ''.join(p if (i % 2 == 1) else conv_text(p, new) for i, p in enumerate(parts))


def convert_html(html: str, new: bool = True) -> str:
    out, stack = [], []
    for tok in TAG_RE.split(html):
        if not tok:
            continue
        if tok.startswith('<!--'):
            out.append(tok)
            continue
        if tok.startswith('<'):
            m = re.match(r'<\s*(/)?\s*([a-zA-Z0-9]+)', tok)
            if not m:
                out.append(tok)
                continue
            closing, name = m.group(1), m.group(2).lower()
            self_close = tok.endswith('/>') or name in VOID
            if stack:
                if closing and name == stack[-1][0]:
                    stack[-1][1] -= 1
                    if stack[-1][1] == 0:
                        stack.pop()
                elif not closing and name == stack[-1][0] and not self_close:
                    stack[-1][1] += 1
                out.append(tok)
                continue
            if not closing and (name in SKIP or ' lang="en"' in tok or 'data-noalif' in tok):
                if not self_close:
                    stack.append([name, 1])
                out.append(tok)
                continue
            if not closing:
                tok = ATTR_RE.sub(lambda a: f' {a.group(1)}="{conv_text(a.group(2), new)}"', tok)
                if name == 'meta' and META_RE.search(tok):
                    tok = re.sub(r'content="([^"]*)"', lambda a: f'content="{conv_text(a.group(1), new)}"', tok)
            out.append(tok)
            continue
        out.append(tok if stack else conv_math_aware(tok, new))
    return ''.join(out)


if __name__ == '__main__':
    t = "<p>O'zbekiston, ma'ruza, to'g'ri chiziq, shart, \\(\\chi^2\\) va <code>np.sh</code> <span lang=\"en\">Schwarzschild check</span> Shu.</p>"
    print(convert_html(t, True))
    print(convert_html(t, False))
