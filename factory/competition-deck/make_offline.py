#!/usr/bin/env python3
"""עותק לכיתה בלי אינטרנט: קובץ HTML אחד שכל התמונות והסרטון בתוכו.

שימוש: python3 make_offline.py salary   (אחרי web.py)
קלט:  share/competition/<נושא>.html
פלט:  share/competition/<נושא>-offline.html
- כל תמונה/סרטון מקומי (src, poster, href של תמונה) נכנס לקובץ כ־data URI.
- קישור הגופנים של Google נמחק (במקומו Arial, שקיים בכל מחשב).
- קבצים שחסרים מדווחים ונשארים כקישור.
"""
import base64, mimetypes, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TYPES = {'.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
         '.svg': 'image/svg+xml', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
         '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4'}


def main(name):
    folder = os.path.join(ROOT, 'share', 'competition')
    src = os.path.join(folder, name + '.html')
    page = open(src, encoding='utf-8').read()
    missing, done = [], {}

    def inline(m):
        attr, q, url = m.group(1), m.group(2), m.group(3)
        if re.match(r'^(https?:|data:|#|mailto:)', url):
            return m.group(0)
        ext = os.path.splitext(url.split('?')[0])[1].lower()
        if ext not in TYPES:
            return m.group(0)
        path = os.path.normpath(os.path.join(folder, url.split('?')[0]))
        if not os.path.isfile(path):
            missing.append(url)
            return m.group(0)
        if path not in done:
            data = base64.b64encode(open(path, 'rb').read()).decode('ascii')
            done[path] = f'data:{TYPES.get(ext) or mimetypes.guess_type(path)[0]};base64,{data}'
        return f'{attr}={q}{done[path]}{q}'

    page = re.sub(r'\b(src|poster|href)=(["\'])([^"\']+)\2', inline, page)
    page = re.sub(r'<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*', '', page)
    page = page.replace('<title>', '<title>(לכיתה, בלי אינטרנט) ', 1)
    out = os.path.join(folder, name + '-offline.html')
    open(out, 'w', encoding='utf-8').write(page)
    mb = os.path.getsize(out) / 1e6
    print(f'{out}  ({mb:.1f} MB, {len(done)} קבצים בפנים)')
    for u in missing:
        print('חסר, נשאר קישור:', u)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'salary')
