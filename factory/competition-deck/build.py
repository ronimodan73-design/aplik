#!/usr/bin/env python3
"""מפעל מצגות התחרות של רוני.

קלט: topics/<נושא>/topic.json (טקסט בלבד) + topics/<נושא>/raw/*.html (שקופיות עם שרטוט מיוחד).
פלט: out/<נושא>/project/ — deck.json, deck.css, slides/*.html, מוכן להעלאה לסוג המצגות (Slides) של Claude.
שימוש: python3 build.py statistics
"""
import html, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FOOT = '<div class="foot"><span>{left}</span><span>{n}</span></div>'
CREDIT = 'ערכה: רוני מודן · שחקים'
SHIELD = ('<svg aria-label="מגן השומר" width="44" height="44" viewBox="0 0 44 44" style="flex:none">'
          '<path d="M22 3 L39 9 V21 C39 31 31 38 22 41 C13 38 5 31 5 21 V9 Z" fill="{c}"/></svg>')
COLORS = {'mode': '#c2185b', 'median': '#1e7a45', 'mean': '#0b5fa5', 'gold': '#8a5a0c'}


def t(x):
    """טקסט: מותר <b>, <span class=...>, <br> — הכותב אחראי. ‎{{math}}‎ הופך לביטוי משמאל לימין."""
    return re.sub(r'\{\{(.+?)\}\}', r'<span class="math">\1</span>', x or '')


def frag(item):
    return ' fragment' if isinstance(item, dict) and item.get('frag') else ''


def nums(row, dark=False):
    out = []
    for v in row:
        cls = 'num'
        if isinstance(v, dict):
            cls += {'mode': ' hi-mode', 'median': ' hi-median', 'far': ' far'}.get(v.get('hi', ''), '')
            v = v['v']
        out.append(f'<div class="{cls}">{html.escape(str(v))}</div>')
    return '<div class="nums rise d1" style="margin-top:40px">' + ''.join(out) + '</div>'


def card(c, dark):
    style = ' style="background:#2e3466;border-color:#2e3466"' if dark else ''
    cls = 'card' + (' gold' if c.get('gold') else '') + frag(c)
    parts = []
    if c.get('shield'):
        parts.append(SHIELD.format(c=COLORS.get(c['shield'], c['shield'])))
    if c.get('chip'):
        parts.append(f'<span class="chip" style="align-self:flex-start">{t(c["chip"])}</span>')
    if c.get('lvl'):
        parts.append(f'<span class="lvl">{t(c["lvl"])}</span>')
    if c.get('big'):
        parts.append(f'<p class="big" style="color:{c.get("color", "inherit")}">{t(c["big"])}</p>')
    if c.get('title'):
        col = f' class="{c["tcls"]}"' if c.get('tcls') else ''
        parts.append(f'<h3{col}>{t(c["title"])}</h3>')
    for line in c.get('lines', []):
        txt = line['text'] if isinstance(line, dict) else line
        lc = line.get('cls', '') if isinstance(line, dict) else ''
        parts.append(f'<p class="{lc}{frag(line)}">{t(txt)}</p>')
    return f'<div class="{cls}"{style}>' + ''.join(parts) + '</div>'


def slide(s, n):
    kind = s.get('kind', 'cards')
    if kind == 'raw':
        # גם בשקופית raw אפשר לכתוב {{ביטוי}} (משמאל לימין). לא בתוך SVG: שם direction="ltr".
        body = t(open(os.path.join(TOPIC, 'raw', s['id'] + '.html'), encoding='utf-8').read())
        return re.sub(r'(<div class="foot">.*?</span><span>)\d*(</span></div>)',
                      lambda m: m.group(1) + str(n) + m.group(2), body, flags=re.S)
    dark = s.get('dark', False)
    cls = ('dark ' if dark else '') + 'foot-pad'
    tr = ' data-transition="fade"' if s.get('fade') else ''
    out = [f'<section id="{s["id"]}" class="{cls}"{tr}>']
    if kind == 'cover':
        out.append('<svg aria-label="גל זהב" width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0;width:1920px;height:1080px">'
                   '<path d="M-20 860 C 380 560, 700 560, 980 760 S 1560 1000, 1940 640" fill="none" stroke="#c9881a" stroke-width="10" stroke-linecap="round"/>'
                   '<path d="M-20 920 C 380 620, 700 620, 980 820 S 1560 1060, 1940 700" fill="none" stroke="#f3c96b" stroke-width="4" stroke-linecap="round" opacity=".45"/>'
                   '<circle cx="640" cy="642" r="18" fill="#f3c96b"/><circle cx="1500" cy="920" r="18" fill="#fffaf0"/></svg>')
        out.append('<div class="col" style="width:1200px">')
        out.append(f'<p class="eyebrow rise">{t(s["eyebrow"])}</p><h1 class="rise d1">{t(s["title"])}</h1>')
        out.append(f'<p class="lead rise d2">{t(s["lead"])}</p>')
        if s.get('tags'):
            out.append(f'<p class="rise d3">{t(s["tags"])}</p>')
        out.append('</div>')
    else:
        if s.get('eyebrow'):
            out.append(f'<p class="eyebrow">{t(s["eyebrow"])}</p>')
        if s.get('title'):
            out.append(f'<h2>{t(s["title"])}</h2>')
        if s.get('nums'):
            out.append(nums(s['nums'], dark))
        if s.get('cards'):
            grid = s.get('grid')
            wrap = f'<div class="grid{grid}" style="margin-top:40px">' if grid else '<div class="row" style="margin-top:48px">'
            out.append(wrap + ''.join(card(c, dark) for c in s['cards']) + '</div>')
        for line in s.get('after', []):
            txt = line['text'] if isinstance(line, dict) else line
            out.append(f'<p class="lead{frag(line)}" style="margin-top:32px">{t(txt)}</p>')
    left = s.get('foot', CREDIT)
    out.append(FOOT.format(left=left, n=n) if kind != 'cover' else FOOT.format(left=CREDIT, n='מתמטיקה באור אחר'))
    if s.get('notes'):
        out.append(f'<aside>{html.escape(s["notes"])}</aside>')
    out.append('</section>')
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    name = sys.argv[1]
    TOPIC = os.path.join(HERE, 'topics', name)
    topic = json.load(open(os.path.join(TOPIC, 'topic.json'), encoding='utf-8'))
    out = os.path.join(HERE, 'out', name, 'project')
    shutil.rmtree(os.path.join(HERE, 'out', name), ignore_errors=True)
    os.makedirs(os.path.join(out, 'slides'))
    shutil.copy(os.path.join(HERE, 'deck.css'), os.path.join(out, 'deck.css'))
    order = []
    for i, s in enumerate(topic['slides'], 1):
        open(os.path.join(out, 'slides', s['id'] + '.html'), 'w', encoding='utf-8').write(slide(s, i))
        order.append(s['id'])
    deck = {"v": 5, "createdOnFiles": {"v": 1, "at": topic.get('at', '2026-12-08T00:00:00Z')},
            "lists": "css", "format": {"v": 1, "shared": ["project/deck.css"]},
            "title": topic['title'], "order": order, "cover": order[0],
            "sections": topic.get('sections', {}),
            "faces": {"rubik": {"family": "Rubik", "href": "https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;800;900&display=swap"},
                      "heebo": {"family": "Heebo", "href": "https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700&display=swap"}},
            "designSystems": [{"title": "מערכת העיצוב של רוני", "namespace": "ronids",
                               "artifact": "https://claude.ai/artifact/1437hz356KVZqmm4PBgGjL", "version": None,
                               "copiedAt": topic.get('at', '2026-12-08T00:00:00Z')}]}
    json.dump(deck, open(os.path.join(out, 'deck.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'{len(order)} slides -> {out}')
