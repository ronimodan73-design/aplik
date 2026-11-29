# -*- coding: utf-8 -*-
"""דף חודשי למורה (להדפסה, שחור־לבן): כל שיעורי החודש בטבלה אחת.
הנתונים נלקחים מאותם קובצי שיעור שבונים את עמודי השיעור, ולכן הדף תמיד תואם לתוכנית.
Usage: python3 build_month.py dec|jan <out.html>"""
import sys, os, re, glob, importlib, base64
HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = os.path.join(HERE, '..', 'sheets')
sys.path.insert(0, HERE)
from build_lesson import m

MONTH = {
 'dec': dict(name='דצמבר', glob='z7_dec_[0-9]*.py', base='dec',
   notes=['🕎 חופשת חנוכה: <span class="m">6.12–12.12</span>, אין לימודים.',
          'בכל שבוע: 3 שיעורי מספרים ו־2 שיעורי גאומטריה. לב השיעור נפתר בכיתה, ואחריו התרגילים מהספר ודף העבודה.']),
 'jan': dict(name='ינואר', glob='z7_jan_[0-9]*.py', base='jan', feb=(16, 17, 18),
   notes=['📝 מבחן מחצית א׳: יום ראשון <span class="m">17.1</span> (70 דקות). שני השיעורים שלפניו מוקדשים לחזרה.',
          '📌 <span class="m">21.1</span> חלוקת תעודות: אין שיעור גאומטריה בשבוע 3.',
          'בכל שבוע: 3 שיעורי מספרים ואלגברה ו־2 שיעורי גאומטריה. לב השיעור נפתר בכיתה, ואחריו התרגילים מהספר ודף העבודה.']),
}
FONTS = open(os.path.join(SHEETS, 'fonts.css')).read()
LOGO = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(SHEETS, 'logo_s.png'), 'rb').read()).decode()

def plain(t):
    t = t.replace('\\neq', '≠').replace('\\ne', '≠')
    return re.sub(r'<(?!/?(span|b|i|sup|fr|nu|de)\b)[^>]+>', '', t)

MR = re.compile(r'[\d(][\d−\-+()=.,:·°²³⁴√ ≠<>xyab]*[\d)°]')
def wrap_math(h):
    # עוטף ביטויים מתמטיים שנכתבו בלי $...$, כדי שלא יתהפכו בעברית
    parts = re.split(r'(<span class="m">.*?</span>|<[^>]+>)', h)
    for i in range(0, len(parts), 2):
        parts[i] = MR.sub(lambda g: g.group(0) if not re.search(r'[−\-+=:·≠<>]', g.group(0)) else f'<span class="m">{g.group(0).strip()}</span>', parts[i])
    return ''.join(parts)

def first_sentence(t):
    # עד הנקודה הראשונה שמחוץ למתמטיקה ($...$)
    out, inm = '', False
    for i, ch in enumerate(t):
        out += ch
        if ch == '$': inm = not inm
        if ch == '.' and not inm and (i + 1 == len(t) or t[i + 1] == ' '):
            break
    return out.strip()

PLAN = os.path.join(HERE, '..', '..', 'share', 'z7', 'plan.html')
def plan_cards(base):
    # דף התוכנית הוא המקור לטווחי העמודים ולרעיון המרכזי (🎯), כדי ששני הדפים יהיו זהים
    t = open(PLAN, encoding='utf8').read()
    sec = {'dec': 'm12', 'jan': 'm01'}[base]
    t = t[t.find(f'id="{sec}"'):]; t = t[:t.find('</section>')]
    out = {}
    for card in re.findall(r'<div class="ls"[^>]*>((?:(?!<div class="ls").)*?)<a class="full" href="[^"]*/' + base + r'/(L\d\d|extra_\w+)\.html"', t, re.S):
        h, n = card
        pg = re.search(r'class="pg">📖 עמ׳ <span[^>]*>([^<]+)</span>', h)
        g = re.search(r'<div class="goal">🎯 (.*?)</div>', h)
        tt = re.search(r'<div class="tt">(.*?)</div>', h)
        out[int(n[1:]) if n.startswith('L') else n] = dict(pages=pg.group(1) if pg else None, title=tt.group(1) if tt else None,
                           goal=re.sub(r' dir="ltr"', '', g.group(1)) if g else '',
                           rc='class="rc"' in h)
    return out

def week_of(L):
    w = re.sub(r'<[^>]+>', '', L['week'])
    n = re.search(r'שבוע (\d)', w).group(1)
    d = re.search(r'\(([^)]+)\)', w)
    return int(n), (d.group(1) if d else '')

def build(key, out):
    M = MONTH[key]
    rows = {}
    PC = plan_cards(M['base'])
    files = sorted(glob.glob(os.path.join(HERE, M['glob'])))
    if key == 'jan':  # טרנספורמציות: חובה בשבוע 4, אחרי המבחן
        files += [os.path.join(HERE, f'z7_extra_{x}.py') for x in ('05_translation', '17_reflect', '18_rotate')]
    for f in files:
        mod = os.path.basename(f)[:-3]
        L = importlib.import_module(mod).L
        if 'extra' in mod:
            n = 'extra_' + mod.split('_')[-1]
        else:
            n = int(re.search(r'_(\d\d)_', mod).group(1))
        wk, dates = week_of(L)
        if key == 'jan' and n in M.get('feb', ()):
            wk, dates = 9, 'שבוע ראשון של פברואר'
        b = L.get('book') or {}
        ex = b.get('ex', '')
        exs = ('תרגיל ' + ex) if re.match(r'^\d', ex) else ex
        core = f'עמ׳ <span class="m">{b["page"]}</span> {exs}' if b else ''
        pc = PC.get(n, {})
        rows.setdefault((wk, dates), []).append(dict(
            n=n, title=pc.get('title') or L['title'], unit=L.get('unit', ''), pages=pc.get('pages') or L['pages'], core=core,
            goal=pc.get('goal', ''), rc=pc.get('rc', False),
            err=wrap_math(m(first_sentence(plain(L.get('error', '')))))))
    body = ''
    for (wk, dates), rs in sorted(rows.items()):
        body += (f'<tr class="wk"><td colspan="5">עוברים לשבוע הראשון של פברואר</td></tr>' if wk == 9 else f'<tr class="wk"><td colspan="5">שבוע {wk} · <span class="m">{dates}</span></td></tr>')
        for r in rs:
            extra = (f'<div class="g">🎯 {r["goal"]}</div>' if r['goal'] else '') + ('<div class="g">🔄 פותחים ב־5 דקות תזכורת</div>' if r['rc'] else '')
            body += (f'<tr><td class="c">☐</td><td><b>{r["title"]}</b> <span class="u">· {r["unit"]}</span>{extra}</td>'
                     f'<td class="p"><span class="m">{r["pages"]}</span></td><td class="k">{r["core"]}</td><td>{r["err"]}</td></tr>')
    notes = ''.join(f'<li>{x}</li>' for x in M['notes'])
    html = f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>תוכנית עבודה למורה · מתמטיקה ז׳ · {M["name"]}</title><style>{FONTS}
@page{{size:A4;margin:6mm 8mm 6mm}}
*{{box-sizing:border-box}}body{{margin:0;font-family:'Heebo','Rubik',Arial,sans-serif;direction:rtl;text-align:right;color:#000;font-size:10.5px;background:#fff}}
.m{{direction:ltr;unicode-bidi:isolate-override;display:inline-block;white-space:nowrap;font-family:'Rubik'}}
fr{{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.85em;line-height:1.1}}nu{{border-bottom:1px solid #000}}
.page{{max-width:192mm;margin:0 auto}}
.hd{{display:flex;align-items:center;gap:10px;border-bottom:2.5px solid #000;padding-bottom:5px}}
.hd img{{height:34px}}.hd h1{{font-family:'Rubik';font-size:18px;margin:0}}.hd .s{{font-size:11.5px}}
.who{{margin:5px 0 4px;font-size:12.5px}}.who span{{display:inline-block;border-bottom:1px solid #000;width:55mm;margin-inline-start:6px}}
ul{{margin:3px 0 6px;padding-right:16px}}li{{margin:1px 0}}
table{{width:100%;border-collapse:collapse}}th,td{{border:1px solid #000;padding:1px 4px;vertical-align:top;line-height:1.22}}
th{{font-family:'Rubik';font-size:11px;background:#fff;border-bottom:2px solid #000}}
tr{{break-inside:avoid}}tr.wk td{{font-family:'Rubik';font-weight:700;font-size:12px;border-top:2px solid #000;padding:2px 5px}}
td.c{{width:6mm;text-align:center;font-size:13px}}td.p{{width:17mm;white-space:nowrap}}td.k{{width:27mm}}
.u{{font-size:10px}}.g{{font-size:9.5px;line-height:1.15}}
.ft{{margin-top:5px;font-size:10px;display:flex;justify-content:space-between}}
.bar{{position:sticky;top:0;background:#fff;padding:8px 0;display:flex;gap:8px}}
.bar button{{font:700 15px 'Rubik';padding:8px 14px;border:2px solid #000;border-radius:10px;background:#fff;cursor:pointer}}
@media print{{.bar{{display:none}}}}
</style></head><body><div class="page">
<div class="bar"><button onclick="print()">🖨️ הדפסה</button><button onclick="history.length>1?history.back():close()">→ חזרה לתוכנית</button></div>
<div class="hd"><img src="{LOGO}" alt="שחקים"><div><h1>תוכנית עבודה למורה · מתמטיקה ז׳ · {M["name"]}</h1>
<div class="s">לפי ספר משבצת ז׳ – סדרת אולימפוס, חלק א׳ · תשפ״ז</div></div></div>
<div class="who">שם המורה:<span></span>&nbsp;&nbsp; כיתה:<span style="width:25mm"></span></div>
<ul>{notes}</ul>
<table><thead><tr><th>✓</th><th>נושא השיעור</th><th>עמודים</th><th>לב השיעור</th><th>על מה להקפיד (הטעות הנפוצה)</th></tr></thead><tbody>{body}</tbody></table>
<div class="ft"><span>☐ = סימון שהשיעור נלמד</span><span>ערכה: רוני מודן · שחקים</span></div>
</div></body></html>'''
    open(out, 'w', encoding='utf8').write(html)

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
