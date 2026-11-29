# -*- coding: utf-8 -*-
"""מכתב לתלמידים ולהורים לקראת המבחן של ח׳ א2 (29.12.2026): נושאים ואיפה בדיוק לחזור. → share/h8/dec/exam_letter.html"""
import os
from build_kit import LOGO
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'share', 'h8', 'dec')
S = 'https://ronimodan73-design.github.io/aplik/share/h8/dec/'
MB = 'https://moodlemoe.lms.education.gov.il/mod/quiz/view.php?id='
def sh(n, t): return f'<a href="{S}sheet_L{n:02d}.html">{t}</a>'
def md(i, t): return f'<a href="{MB}{i}">{t}</a>'
R1, R2 = sh(6, 'דף חזרה 1'), sh(7, 'דף חזרה 2')
ROWS = [
 ('חלק א׳', 'משוואות (גם עם סוגריים)', 'ספר א׳ עמ׳ 270–279 · מבחן 17.11, שאלה 1', f'{R1}: משימות 1, 4, 11, 14', md(2083988, 'פתרון משוואות')),
 ('חלק א׳', 'משפט פיתגורס, היקף ושטח של משולש ישר זווית', 'מבחן 17.11, שאלות 2–3', f'{R1}: משימות 5, 15', md(2084107, 'חישוב אורך יתר של משולש ישר זווית')),
 ('חלק א׳', 'זוויות בין ישרים מקבילים', 'מבחן 17.11, שאלה 5', f'{R1}: משימות 3, 13', md(2084084, 'חישוב זוויות בין ישרים מקבילים')),
 ('חלק א׳', 'יחס (חלוקה לפי יחס) ואחוזים (הנחה)', 'ספר א׳ עמ׳ 23–33 (חלוקה ביחס נתון) ועמ׳ 238–268 (אחוזים) · מבחן 17.11, שאלות 4, 7', f'{R1}: משימות 8, 18 · {R2}: משימות 5, 6, 15, 16', md(2083783, 'חלוקה לפי יחס')),
 ('חלק ב׳', 'פונקציה בארבעה ייצוגים, קצב שינוי ושיפוע', 'ספר א׳ עמ׳ 78–86 ועמ׳ 88–95', f'{sh(1, "שיעור 1")}, {sh(2, "שיעור 2")} · {R1}: משימות 2, 12', md(2083840, 'מעבר מייצוג טבלאי לאלגברי')),
 ('חלק ב׳', 'הפונקציה $y=mx+b$: השיפוע $m$, החיתוך עם ציר $y$, ישרים מקבילים, עולה ויורדת', 'ספר א׳ עמ׳ 100–105 (עמ׳ 104, תרגילים 1–12)', f'{sh(4, "שיעור 4")} · {R1}: משימות 6, 7, 16, 17', md(2083967, 'ייצוג הפונקציה y=mx+b')),
 ('חלק ב׳', 'חישוב השיפוע משתי נקודות ומשוואת ישר', 'ספר א׳ עמ׳ 109–114 (עמ׳ 113, תרגילים 20–31)', f'{sh(10, "שיעור 10")} · {R1}: משימות 10, 20', md(2083894, 'חישוב שיפוע מתוך גרף - עם סריג')),
 ('חלק ב׳', 'נקודת מפגש של שני גרפים', 'ספר א׳ עמ׳ 137–143 (עמ׳ 140 תרגיל 4, עמ׳ 142 תרגיל 8)', f'{sh(5, "שיעור 5")} · {R1}: משימות 9, 19', md(2083908, 'זיהוי נקודת חיתוך בין פונקציות קוויות')),
 ('חלק ב׳', 'איסוף נתונים, שכיחות, שכיחות יחסית (שבר ואחוז), השכיח וטווח הנתונים', 'ספר ב׳ עמ׳ 490–494 (עמ׳ 494, תרגילים 1–3) ועמ׳ 499 (תרגילים 1–2)', f'{sh(3, "שיעור 3")}, {sh(8, "שיעור 8")} · {R2}: משימות 1–4, 7–9, 11–14, 17–19', md(2084042, 'שכיחות ושכיחות יחסית')),
]
import re
def mm(t): return re.sub(r'\$(.+?)\$', r'<span class="m">\1</span>', t)
rows = ''.join(f'<tr><td>{mm(b)}</td><td>{mm(c)}</td><td>{d}</td><td>{e}</td></tr>' if True else '' for a, b, c, d, e in ROWS)
def sec(p): return ''.join(f'<tr><td>{mm(b)}</td><td>{mm(c)}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in ROWS if a == p)
CSS = """*{box-sizing:border-box}body{margin:0;background:#eef1f4;font-family:'Rubik','Heebo',Arial,sans-serif;color:#111;direction:rtl}
.pg{max-width:210mm;margin:0 auto;background:#fff;padding:9mm 12mm}.top{display:flex;justify-content:space-between;align-items:center;border-bottom:1mm solid #111;padding-bottom:2mm;margin-bottom:4mm}.top img{height:12mm}
h1{font-size:14pt;margin:1.5mm 0 2mm}p{font-size:10.8pt;line-height:1.5;margin:1.5mm 0}.m{direction:ltr;unicode-bidi:isolate;display:inline-block}
table{width:100%;border-collapse:collapse;font-size:10pt;line-height:1.35;margin:2mm 0 3mm}th,td{border:.3mm solid #111;padding:1.1mm 1.8mm;text-align:right;vertical-align:top}th{background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}
td.p{font-weight:700;background:#f6f6f6;-webkit-print-color-adjust:exact;print-color-adjust:exact}a{color:#111}
.box{border:.4mm solid #111;padding:1.5mm 3mm;margin:2mm 0;font-size:10.5pt;line-height:1.5}.sig{margin-top:3mm;font-size:11pt}
.bar{max-width:210mm;margin:0 auto;display:flex;gap:8px;padding:8px}.bar button{flex:1;padding:12px;font:700 15px Rubik,Arial;border:0;border-radius:10px;background:#16202c;color:#fff}
@media print{body{background:#fff}.bar{display:none}.pg{padding:7mm 10mm}@page{size:A4;margin:0}}"""
HEAD = '<tr><th style="width:27%">נושא</th><th style="width:27%">איפה לחזור בספר משבצת ח׳</th><th style="width:26%">דפי עבודה (שאלות לתרגול)</th><th>משימת מודל</th></tr>'
page = f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>מכתב לקראת המבחן במתמטיקה · ח׳ א2 · 29.12.2026</title><style>{CSS}</style></head><body>
<div class="bar"><button onclick="window.print()">🖨️ הדפסה / שמירה כ־PDF</button></div>
<div class="pg"><div class="top"><div>בית ספר שחקים · מתמטיקה</div><img src="{LOGO}" alt="שחקים"></div>
<p>לתלמידי כיתה ח׳ הקבצה א׳2 ולהוריהם שלום רב,</p>
<h1>הנדון: מבחן במתמטיקה ביום שלישי, 29.12.2026</h1>
<p>ביום שלישי, 29.12.2026, ייערך מבחן במתמטיקה. משך המבחן 70 דקות. המבחן מצטבר: חלק א׳ (40 נקודות) עוסק בחומר שנלמד מתחילת השנה, וחלק ב׳ (60 נקודות) עוסק בחומר שנלמד בחודש דצמבר. במבחן יש שאלות בכל רמות החשיבה.</p>
<p>בשני השיעורים שלפני המבחן, ביום רביעי 23.12 וביום חמישי 24.12, נקיים שיעורי חזרה בכיתה. בטבלה שלהלן מפורט, לכל נושא, היכן לחזור בספר, אילו שאלות לתרגל בדפי העבודה, ואיזו משימה לתרגל באתר המודל. הקישורים בטבלה פותחים את הדפים ואת המשימות ישירות.</p>
<table>{HEAD}<tr><td class="p" colspan="4">חלק א׳ · חומר מתחילת השנה (40 נקודות)</td></tr>{sec('חלק א׳')}<tr><td class="p" colspan="4">חלק ב׳ · פונקציות ונתונים (60 נקודות)</td></tr>{sec('חלק ב׳')}</table>
<div class="box"><b>הנוסחאות יופיעו על דף המבחן:</b> שיפוע של ישר שעובר דרך שתי נקודות, <span class="m">m = (y₂−y₁) : (x₂−x₁)</span>, ומשוואת ישר, <span class="m">y = m·x + b</span>. ולכן חשוב לתרגל את השימוש בהן.</div>
<p>מומלץ לחזור על המבחנים הבדוקים מתחילת השנה, ובמיוחד על הסעיפים שבהם נפלו טעויות, ולתרגל לפחות נושא אחד בכל יום עד המבחן. תלמיד שנתקל בקושי מוזמן לפנות אליי בשיעור או בשעה הפרטנית.</p>
<p>אני מאחלת לכל התלמידים הצלחה רבה.</p>
<div class="sig">בברכה,<br><b>רוני מודן</b><br>מורה למתמטיקה, כיתה ח׳ הקבצה א׳2</div>
</div></body></html>'''
open(os.path.join(Z, 'exam_letter.html'), 'w', encoding='utf-8').write(page); print('ok')
