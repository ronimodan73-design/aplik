#!/usr/bin/env python3
"""מעתיק את דגם נוסח ב׳ (ערכת הממוצע) לנושא חדש. שימוש: python3 new_topic.py <slug> "<שם הנושא>"
לא מוחק ולא דורס: אם התיקייה קיימת, עוצר."""
import shutil, sys, pathlib, json
R = pathlib.Path(__file__).resolve().parents[2]
slug, name = sys.argv[1], sys.argv[2]
dst = R / slug
deck = R / 'factory/competition-deck/topics' / slug
if dst.exists() or deck.exists():
    raise SystemExit('כבר קיים: ' + slug)
shutil.copytree(R / 'mean2', dst, ignore=lambda d, n: [x for x in n if pathlib.Path(d) == R / 'mean2' and (x in ('app.html', 'homework.html') or x.endswith('.pdf'))])
shutil.copytree(R / 'factory/competition-deck/topics/salary', deck)
t = json.loads((deck / 'topic.json').read_text())
if isinstance(t, dict):
    t['title'] = name
(deck / 'topic.json').write_text(json.dumps(t, ensure_ascii=False, indent=1))
print('נוצר:', dst.relative_to(R), 'ו־', deck.relative_to(R))
print('להחליף לפי factory/topic-kit/README.md:')
for p in ['app-src/gen.js (משימות)', 'app-src/app.html (כותרת ונושא)', 'src/homework.html (סוגי שאלות, axKey)',
          'explain/explain.js (אובייקטי X)', 'literacy.html (דף אוריינות)',
          'deck: raw/*.html, topic.json (סדר), narration.json (קריינות)']:
    print(' -', p)
