# -*- coding: utf-8 -*-
"""ערכת בוחן מחצית א׳ · ז׳ · 17.1.2027 לצוות:
share/z7/exam.html (כפתורים, טבלת "מה צריך לדעת", מכתב להורים) + share/z7/jan/parents_letter.html
הרצה: python3 build_examkit_z7mid.py [pdf_out_dir]   (עם תיקייה: מפיק גם את כל קובצי ה־PDF)"""
import os, sys, re, asyncio
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from build_kit import LOGO
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
Z7 = os.path.join(ROOT, 'share', 'z7')
SITE = 'https://ronimodan73-design.github.io/aplik/share/z7/'
MON = {'dec': 'דצמבר', 'jan': 'ינואר'}

def M(t):  # $...$ -> קטע מתמטי משמאל לימין
    return re.sub(r'\$(.+?)\$', lambda m: f'<span class="m" dir="ltr">{m.group(1)}</span>', t)
def sup(b, e): return f'{b}<sup>{e}</sup>'
def fr(a, b): return f'<span class="fr"><span>{a}</span><span>{b}</span></span>'

# (מה צריך לדעת, דוגמה, שאלה במבחן, שיעורים, עמודים)  · שיעור: ('nov',) או ('dec', 7)
NOV = ('nov',)
DOMAINS = [
 ('פעולות במספרים מכוונים (כולל ערך מוחלט ונגדי)', [
  ('ערך מוחלט הוא המרחק של המספר מ־$0$, ולכן הוא אף פעם לא שלילי.', '$|−7|=7$ , $|+7|=7$', '2א', [NOV], '54–57'),
  ('המספר הנגדי נמצא באותו מרחק מ־$0$, בצד השני של הציר.', 'הנגדי של $8$ הוא $−8$, והנגדי של $−3$ הוא $3$', '2ב', [NOV], '54–57'),
  ('חיבור מספרים מכוונים הוא תזוזה על ציר המספרים.', '$(−7)+(+3)=−4$', '1א, 6ב', [NOV], '66–74'),
  ('חיסור הוא חיבור של המספר הנגדי.', '$(−4)−(−10)=−4+10=6$', '1ב, 6ג', [NOV], '80–83'),
  ('בכתיבה מקוצרת, הסימן שלפני המספר שייך לו, ומחשבים משמאל לימין.', '$−5+9−6=4−6=−2$', '12ב', [NOV], '90–94'),
  ('בכפל: סימנים שווים נותנים חיובי, וסימנים שונים נותנים שלילי.', '$(−4)·(+5)=−20$ , $(−4)·(−5)=20$', '1ג, 6א, 12ב', [('dec', 7)], '120–125'),
  ('בכפל של כמה גורמים, מספר הגורמים השליליים (זוגי או אי־זוגי) קובע את הסימן.', '$(−1)·(−2)·(−4)=−8$', '1ה', [('dec', 8)], '126–130'),
  ('חילוק הוא הפעולה ההפוכה לכפל, עם אותם כללי סימנים. כך מוצאים גם מספר חסר.', '$(−36):(+4)=−9$ , כי $(−9)·(+4)=−36$', '1ד, 5א', [('dec', 11)], '131–134'),
  ('כפל וחילוק באותו תרגיל מבצעים לפי הסדר, משמאל לימין.', '$24:(−4)·3=(−6)·3=−18$', '3ג', [('dec', 12)], '135–136'),
  ('לפי מקום המספרים על הציר קובעים את הסימן של מכפלה, של סכום ושל הפרש.', 'אם $a$ ו־$b$ שליליים, אז $a·b&gt;0$ . למשל $(−2)·(−3)=6$', '6', [('dec', 13)], '139–143'),
 ]),
 ('סדר פעולות חשבון, חזקות ושורש', [
  ('קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.', '$−10+2·(−3)=−10−6=−16$', '3א, 12ב', [('dec', 16)], '144–148'),
  ('בקו שבר מחשבים את כל המונה ואת כל המכנה, ורק אחר כך מחלקים.', '$' + fr('8−20', '−3') + '=(−12):(−3)=4$', '3ב', [('dec', 17)], '149–153'),
  ('חזקה היא כפל חוזר של אותו מספר.', '$' + sup('2', '3') + '=2·2·2=8$', '4א, 4ד', [('dec', 18)], '154–160'),
  ('חזקה מחשבים לפני כפל וחילוק. סוגריים קודמים לכול.', '$3·' + sup('2', '2') + '=3·4=12$', '4ג–ד, 5ג', [('jan', 1)], '165–168'),
  ('בבסיס שלילי: מעריך זוגי נותן חיובי, ומעריך אי־זוגי נותן שלילי.', '$' + sup('(−2)', '4') + '=16$ , $' + sup('(−2)', '3') + '=−8$', '4א, 4ד, 5ב–ג', [('jan', 2)], '169–171'),
  ('בלי סוגריים, המינוס לא שייך לבסיס.', '$' + sup('(−5)', '2') + '=25$ , אבל $−' + sup('5', '2') + '=−25$', '4ב', [('jan', 3)], '172–176'),
  ('שורש ריבועי הוא המספר החיובי שבריבוע נותן את המספר.', '$√25+√4=5+2=7$', '4ג, 12א', [('jan', 6)], '182–186'),
 ]),
 ('מערכת צירים', [
  ('בנקודה קוראים קודם את $x$ ואחר כך את $y$.', 'הנקודה $(−2,4)$: $2$ שמאלה ו־$4$ למעלה', '7א', [('dec', 2)], '101–105'),
  ('הסימנים של $x$ ושל $y$ קובעים באיזה רביע הנקודה.', 'בנקודה $(−3,−1)$: $x&lt;0$ , $y&lt;0$ , רביע $III$', '7ב', [('dec', 3)], '106–109'),
  ('אורך קטע שמקביל לציר הוא המרחק בין השיעורים, גם כשהוא עובר דרך $0$.', 'מ־$(−4,2)$ עד $(5,2)$: $5−(−4)=9$', '7ג–ד', [('dec', 6)], '110–117'),
 ]),
 ('גאומטריה: זוויות, משולשים, מרובע, היקף ושטח', [
  ('זוויות צמודות משלימות זו את זו ל־$180°$.', '$180°−70°=110°$', '8א, 8ג', [('dec', 4)], '274–281'),
  ('זוויות קודקודיות שוות זו לזו.', 'הזווית הקודקודית לזווית של $40°$ היא $40°$', '8ב–ג', [('dec', 5), ('dec', 9)], '282–291'),
  ('בכל משולש סכום הזוויות הוא $180°$. כך מוצאים זווית חסרה ובודקים אם משולש אפשרי.', '$180°−50°−60°=70°$', '10א, 10ג', [('dec', 10), ('dec', 14)], '302–306'),
  ('במשולש שווה שוקיים שתי זוויות הבסיס שוות.', 'זווית ראש $40°$: $(180°−40°):2=70°$', '10ב–ג', [('dec', 15), ('dec', 19)], '292–301'),
  ('סכום הזוויות במרובע הוא $360°$.', '$360°−90°−90°−100°=80°$', '11', [('dec', 20)], '315–321'),
  ('צורה מורכבת מפרקים למלבנים, או משלימים למלבן גדול ומחסרים.', 'מלבן $6·4$ שחסר בו מלבן $2·1$: $24−2=22$ סמ״ר', '9, 12ג', [('jan', 4)], '350–357'),
  ('שטח משולש ישר־זווית הוא חצי מלבן: כופלים את הניצבים ומחלקים ב־$2$.', 'ניצבים $6$ ו־$4$: $6·4:2=12$', '7ה', [('jan', 5)], '358–365'),
 ]),
]
# ---------- רמות חשיבה: מתוך טבלת הרמות במחוון (build_exam_z7mid.LEVELS) ----------
from build_exam_z7mid import LEVELS as _EXAM_LEVELS
LV = ['★', '★★', '★★★', '★★★★']
LVN = {'★': 'ידע', '★★': 'יישום', '★★★': 'הבנה ונימוק', '★★★★': 'חשיבה', '📖': 'אוריינות'}

# סולם שאלות לכל תחום (לפי סדר DOMAINS): ★, ★★, ★★★, ★★★★, 📖 · (שאלה, תשובה, בדיקה אופציונלית: (ביטוי פייתון, תוצאה))
# מקוריות: לא מועתקות מהמבחן או מדפי החזרה. אוריינות: שאלה קצרה מהחיים (עד 3 משפטים).
LADDER = [
 [('חשבו: $(−8)·(+3)=$', '$−24$', ('(-8)*(+3)', -24)),
  ('חשבו: $−7+12−9+2=$', '$−2$', ('-7+12-9+2', -2)),
  ('בלי לחשב: האם $(−3)·(−2)·(−5)$ חיובי או שלילי? נמקו.', 'שלילי: שלושה גורמים שליליים, מספר אי־זוגי. $−30$', ('(-3)*(-2)*(-5)', -30)),
  ('על הציר $a&lt;0&lt;b$, ו־$a$ רחוק יותר מ־$0$ מאשר $b$. מה הסימן של $a+b$? תנו דוגמה.', '$a+b&lt;0$ , למשל $−6+2=−4$', ('-6+2', -4)),
  ('בלילה הטמפרטורה בצפת הייתה $−3°$. עד הבוקר היא עלתה ב־$8°$. מה הטמפרטורה בבוקר?', '$−3+8=5°$', ('-3+8', 5))],
 [('חשבו: $' + sup('(−3)', '3') + '=$', '$−27$', ('(-3)**3', -27)),
  ('חשבו: $−15+3·' + sup('(−2)', '2') + '=$', '$−15+12=−3$', ('-15+3*(-2)**2', -3)),
  ('למה $' + sup('(−4)', '2') + '$ ו־$−' + sup('4', '2') + '$ לא שווים? חשבו את שניהם.', '$16$ ו־$−16$: בלי סוגריים המינוס לא שייך לבסיס', ('(-4)**2 + (-(4**2))', 0)),
  ('מצאו את המספר החסר: $' + sup('(−2)', '3') + '·□+6=−10$', '$−8·□=−16$ , כלומר $□=2$', ('(-2)**3*2+6', -10)),
  ('לדנה היה חוב של $12$ ₪ בחשבון. היא הפקידה $3$ פעמים $5$ ₪. מה מצב החשבון שלה עכשיו?', '$−12+3·5=3$ , זכות של $3$ ₪', ('-12+3*5', 3))],
 [('סמנו את הנקודה $(−3,5)$: לאן זזים מ־$(0,0)$?', '$3$ שמאלה ו־$5$ למעלה', None),
  ('מה אורך הקטע מ־$(−6,−2)$ עד $(−6,4)$?', '$4−(−2)=6$', ('4-(-2)', 6)),
  ('למה $(−2,3)$ ו־$(3,−2)$ אינן אותה נקודה? באיזה רביע כל אחת?', 'קודם $x$ ואחר כך $y$. רביע $II$ ורביע $IV$', None),
  ('קטע מקביל לציר $x$, אורכו $10$, ואחד הקצוות שלו $(−3,2)$. מצאו שתי אפשרויות לקצה השני.', '$(7,2)$ או $(−13,2)$', ('(-3+10, -3-10)', (7, -13))),
  ('במפה של השכונה בית הספר בנקודה $(−2,3)$ והספרייה בנקודה $(5,3)$. כל משבצת היא $100$ מטר. מה המרחק ביניהם?', '$5−(−2)=7$ משבצות, $700$ מטר', ('(5-(-2))*100', 700))],
 [('זווית אחת היא $35°$. מה גודל הזווית הצמודה לה?', '$180°−35°=145°$', ('180-35', 145)),
  ('במשולש שווה שוקיים כל זווית בסיס היא $50°$. מה זווית הראש?', '$180°−2·50°=80°$', ('180-2*50', 80)),
  ('האם ייתכן משולש שהזוויות שלו $90°$, $60°$ ו־$40°$? נמקו.', 'לא: $90°+60°+40°=190°$, יותר מ־$180°$', ('90+60+40', 190)),
  ('במרובע שתי זוויות שוות זו לזו, ושתי האחרות $80°$ כל אחת. מה גודל הזוויות השוות? האם ייתכן מרובע שכל הזוויות שלו חדות? נמקו.', '$(360°−160°):2=100°$. לא: ארבע זוויות חדות ביחד פחות מ־$360°$', ('(360-2*80)/2', 100)),
  ('גינה בצורת מלבן, באורך $8$ מטר וברוחב $3$ מטר. כמה מטרים של גדר צריך מסביב לגינה?', '$8+3+8+3=22$ מטר', ('8+3+8+3', 22))],
]
# אוריינות במבחן: שאלה 12 (שלושה סעיפים קצרים מהחיים, לא שאלת סיפור ארוכה). None = "לתרגול בכיתה ובחזרה"
LIT_IN_EXAM = ['12ב', '12א', None, '12ג']

def part_levels():
    lv = {}
    for name, ref, _ in _EXAM_LEVELS:
        st = name.split()[-1]
        for k in expand(ref): assert k not in lv, k; lv[k] = st
    return lv

def row_levels(ref, plv):
    got = {plv[k] for k in expand(ref)}
    return [s for s in LV + ['📖'] if s in got]

NOT_IN = 'צורות חופפות · המשתנה וממילים לביטוי אלגברי · הזזה, שיקוף וסיבוב (נלמדים אחרי המבחן)'

# חלקי המבחן (לבדיקה: כל סעיף מופיע בטבלה)
EXAM_PARTS = {1: 'אבגדה', 2: 'אב', 3: 'אבג', 4: 'אבגד', 5: 'אבג', 6: 'אבג', 7: 'אבגדה', 8: 'אבג', 9: 'אב', 10: 'אבג', 11: 'אב', 12: 'אבג'}
HEB = 'אבגדהו'

def expand(ref):
    out = set()
    for tok in ref.split(','):
        tok = tok.strip(); mm = re.match(r'(\d+)(.*)', tok); q, rest = int(mm.group(1)), mm.group(2)
        if not rest: out |= {(q, c) for c in EXAM_PARTS[q]}
        elif '–' in rest:
            a, b = rest.split('–'); out |= {(q, c) for c in HEB[HEB.index(a):HEB.index(b) + 1]}
        else: out.add((q, rest))
    return out

def check():
    cov = set()
    for _, rows in DOMAINS:
        for r in rows:
            assert '×' not in r[0] + r[1], r
            e = expand(r[2]); assert e, r; cov |= e
    need = {(q, c) for q, cs in EXAM_PARTS.items() for c in cs}
    assert cov == need, (need - cov, cov - need)
    plv = part_levels(); assert set(plv) == need, (need - set(plv), set(plv) - need)
    assert len(LADDER) == len(DOMAINS) == len(LIT_IN_EXAM)
    for (dname, rows), lit in zip(DOMAINS, LIT_IN_EXAM):  # "במבחן (שאלה N)" רק כשהסעיף באמת ברמת אוריינות ומופיע בטבלת התחום
        if lit:
            assert all(plv[k] == '📖' for k in expand(lit)), lit
            assert any(expand(lit) <= expand(r[2]) for r in rows), (dname, lit)
    for (dname, rows), lad in zip(DOMAINS, LADDER):
        assert len(lad) == 5, dname
        for q, a, ver in lad:
            assert '×' not in q + a and a, q
            if ver: assert eval(ver[0]) == ver[1], (q, ver)
        assert all(row_levels(r[2], plv) for r in rows), dname
    plan = open(os.path.join(Z7, 'plan.html'), encoding='utf-8').read()
    used = {l for _, rows in DOMAINS for r in rows for l in r[3] if l != NOV}
    for mon, n in used:  # כל קישור קיים ב־plan.html, ועמודי השיעור מופיעים בטווח של השורה
        url = f'{SITE}{mon}/L{n:02d}.html'; assert url in plan, url
    want = {('dec', i) for i in range(2, 21)} | {('jan', i) for i in range(1, 7)}
    assert used == want, (want - used, used - want)
    # תיקי המבחן: מספר השאלות במבחן
    ex = open(os.path.join(Z7, 'jan', 'exam_midterm.html'), encoding='utf-8').read()
    assert len(re.findall(r'שאלה (\d+) \(\d+ נקודות\)', ex)) == len(EXAM_PARTS)
    assert 'מחשבון' not in ex  # אין במבחן היתר למחשבון ← המכתב: בלי מחשבון

def lesson_links(ls):
    out = []
    for l in ls:
        if l == NOV: out.append('<span class="nov">נובמבר</span>')
        else:
            mon, n = l
            out.append(f'<a href="{SITE}{mon}/L{n:02d}.html" target="_blank" rel="noopener">{MON[mon]} · שיעור {n}</a>')
    return '<br>'.join(out)

DCOL = [('#7b3fb0','#f1e8fa'), ('#d9770b','#fdf0e1'), ('#1f6fd1','#e6f0fc'), ('#c0392b','#fbe9e7')]
def ladder(lad, top, lit):
    out = ''
    for st, (q, a, _) in zip(LV + ['📖'], lad):
        if st == '📖': tag = f'← במבחן (שאלה {lit})' if lit else 'לתרגול בכיתה ובחזרה'; cls = ' lit on' if lit else ' lit'
        else: tag = '← זו הרמה במבחן' if st == top else ''; cls = ' on' if st == top else ''
        out += (f'<div class="lc{cls}"><div class="lh"><span class="st">{st}</span> {LVN[st]}</div>'
                f'<div class="lq">{M(q)} <bdi class="la" dir="rtl">({M(a)})</bdi></div>'
                + (f'<div class="tg">{tag}</div>' if tag else '') + '</div>')
    return f'<tr class="lad"><td colspan="6"><div class="lt">סולם שאלות · מהקל לקשה</div><div class="ladder">{out}</div></td></tr>'

def table():
    body = ''; plv = part_levels()
    for i, ((dname, rows), lad, lit) in enumerate(zip(DOMAINS, LADDER, LIT_IN_EXAM), 1):
        c = DCOL[(i-1) % len(DCOL)]
        top = max((s for r in rows for s in row_levels(r[2], plv) if s != '📖'), key=len)
        body += f'<tbody class="dg" style="--dc:{c[0]};--dt:{c[1]}"><tr class="dh"><th colspan="6">{i}. {M(dname)}</th></tr>' + ladder(lad, top, lit)
        for know, ex, q, ls, pg in rows:
            lvs = ''.join(f'<span class="lv" title="{LVN[s]}">{s}</span>' for s in row_levels(q, plv))
            body += (f'<tr><td data-l="מה צריך לדעת">{M(know)}</td><td data-l="דוגמה קטנה" class="ex">{M(ex)}</td>'
                     f'<td data-l="שאלה במבחן" class="qn">{q}</td><td data-l="רמה במבחן" class="lvc">{lvs}</td><td data-l="שיעור" class="lsn">{lesson_links(ls)}</td>'
                     f'<td data-l="עמודים בספר" class="pgs"><span class="m" dir="ltr">{pg}</span></td></tr>')
        body += '</tbody>'
    return ('<div class="leg">רמות: ★ ידע · ★★ יישום · ★★★ הבנה ונימוק · ★★★★ חשיבה · 📖 אוריינות</div>'
            '<table class="kt"><thead><tr><th style="width:29%">מה צריך לדעת</th><th style="width:24%">דוגמה קטנה</th>'
            '<th style="width:9%">שאלה במבחן</th><th style="width:9%">רמה במבחן</th><th style="width:17%">שיעור</th><th style="width:12%">עמודים בספר</th></tr></thead>'
            f'{body}</table>')

# ---------- המכתב להורים (טקסט אחד לשני הקבצים) ----------
SUBJECT = 'הנדון: בוחן מחצית א׳ במתמטיקה – כיתות ז׳ – 17.1.2027'
TEAM = ['לירון קורץ', 'רוני מודן', 'הילי דאובר', 'אבי צוברה', 'ג׳וליה בר', 'דניאלה לוין']
def letter_body():
    return (f'<p class="subj">{SUBJECT}</p>'
            '<p>הורים יקרים, שלום רב,</p>'
            '<p>ביום ראשון, <span class="m" dir="ltr">17.1.2027</span>, ייערך בכיתות ז׳ בוחן מחצית א׳ במתמטיקה. '
            'משך המבחן <span class="m" dir="ltr">70</span> דקות.</p>'
            '<p class="h">נושאי המבחן:</p><ul>'
            '<li>פעולות במספרים מכוונים: ארבע הפעולות, כתיבה מקוצרת, ערך מוחלט ומספר נגדי.</li>'
            '<li>סדר פעולות חשבון, קו שבר, חזקות ושורש ריבועי.</li>'
            '<li>מערכת צירים: סימון נקודות, רביעים, אורכים ושטחים.</li>'
            '<li>גאומטריה: זוויות צמודות וקודקודיות, סכום הזוויות במשולש ובמרובע, משולש שווה שוקיים, '
            'היקפים ושטחים של מלבנים ושל צורות מורכבות, ושטח משולש ישר־זווית.</li></ul>'
            '<p class="h">ההכנה למבחן:</p>'
            '<p>בשבוע שלפני המבחן (<span class="m" dir="ltr">11.1–14.1</span>) יוקדשו שני שיעורים לחזרה על כל נושאי המבחן, '
            'ובהם יקבלו התלמידים שני דפי חזרה.</p>'
            '<p class="h">כיצד תוכלו לסייע:</p><ul>'
            '<li>לעודד את ילדיכם להשלים את שני דפי החזרה במלואם.</li>'
            '<li>לאפשר לילדיכם זמן קבוע לתרגול נוסף מספר הלימוד "משבצת ז׳", בעמודים שנלמדו בכיתה.</li>'
            '<li>לוודא שילדיכם מגיעים למבחן עם כלי כתיבה: עט, עיפרון ומחק.</li></ul>'
            '<p>המבחן ייערך ללא מחשבון.</p>'
            '<p>בכל שאלה ניתן לפנות אל מורה המתמטיקה של הכיתה.</p>'
            '<p class="sig">בברכה,<br><b>צוות מתמטיקה ז׳</b><br>' + ', '.join(TEAM) + '</p>')

CSS = r"""
.kt td.lvc .lv{display:block;white-space:nowrap;color:#b7791f;font-weight:800;letter-spacing:1px}
.leg{font-size:.88rem;font-weight:700;margin:0 0 6px;color:var(--mut)}
.kt tr.lad td{background:#fff;padding:6px}.kt tr.lad td::before{content:none!important}
.lt{font-size:.8rem;font-weight:800;color:var(--dc);margin-bottom:4px}
.ladder{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.lc{border:1px solid var(--line);border-radius:10px;padding:6px 7px;background:var(--dt);font-size:.84rem;line-height:1.4}
.lc.on{border:3px solid var(--dc)}.lc.lit{background:#fff;border-style:dashed}
.lh{font-weight:800;color:var(--dc)}.lh .st{letter-spacing:1px}
.la{display:block;color:var(--mut);font-weight:700;unicode-bidi:isolate}.tg{margin-top:3px;font-weight:800;font-size:.8rem;color:var(--dc)}
.lc.lit .tg{color:var(--mut);font-weight:700}
.lc.lit.on{border:3px solid var(--dc)}.lc.lit.on .tg{color:var(--dc);font-weight:800}
.kt tbody.dg tr.dh th{background:var(--dt)!important;color:var(--dc)!important;border-right:8px solid var(--dc)!important;font-weight:900}
.kt tbody.dg td:first-child{border-right:6px solid var(--dc)}
.when{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin-top:12px}.when div{flex:1;min-width:130px;border-radius:12px;padding:10px;text-align:center;font-weight:700;background:#fff;border:2px solid #dfe4ef}
.when .ex{background:#c0392b;color:#fff;border-color:#c0392b;font-size:1.15rem}.when .rv{border-color:#7a2e8f;color:#7a2e8f}
@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.when .ex{background:#fff;color:#000;border:3px solid #000}}
:root{--bg:#f4f6fb;--card:#fff;--ink:#1c2541;--mut:#5c6784;--line:#dfe4ef;--n:#1e1b4b;--g:#0f8a5f}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;line-height:1.5}
.wrap{max-width:960px;margin:0 auto;padding:16px}
header{background:linear-gradient(135deg,#065f46,#0f8a5f);color:#fff;border-radius:16px;padding:18px;display:flex;gap:14px;align-items:center}
header .lg{background:#fff;border-radius:12px;padding:5px 8px;flex:0 0 auto}header .lg img{height:40px;display:block}
header h1{margin:0 0 4px;font-size:1.45rem}header p{margin:0;font-size:.95rem}
.m{unicode-bidi:isolate;direction:ltr;display:inline-block;white-space:nowrap}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.15;font-size:.92em}.fr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px}
.big{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:14px 0 4px}
.big a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;text-decoration:none;color:#fff;font-weight:800;font-size:1.08rem;border-radius:14px;padding:16px 8px;min-height:84px}
.big a span{font-size:1.7rem;line-height:1}
.big .e{background:#1e1b4b}.big .r{background:#0f8a5f}.big .s{background:#d9770b}.big .l{background:#7a2e8f}
.moe{background:#fff8e6;border-right:5px solid #f5b83d;border-radius:12px;padding:10px 14px;margin-top:12px;font-size:.95rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:14px}
.card h2{margin:0 0 10px;font-size:1.2rem}
table.kt{width:100%;border-collapse:collapse;font-size:.92rem}
.kt th,.kt td{border:1px solid var(--line);padding:6px 8px;text-align:right;vertical-align:top}
.kt thead th{background:#1e1b4b;color:#fff;font-weight:800}
.kt tr.dh th{background:#e7f4ee;color:#065f46;font-size:1rem;border-right:6px solid #0f8a5f}
.kt td.qn{font-weight:800;white-space:nowrap}.kt td.pgs{white-space:nowrap}
.kt a{color:#1f6fd1;font-weight:700;text-decoration:none;white-space:nowrap}.kt .nov{color:var(--mut);font-weight:700}
.notin{margin-top:10px;border:2px dashed #c0392b;border-radius:12px;padding:8px 12px;font-weight:700}
.notin b{color:#c0392b}
.note{font-size:.85rem;color:var(--mut);margin-top:8px}
.letter{font-size:1rem;line-height:1.65}.letter p{margin:.45em 0}.letter .subj{font-weight:800;text-decoration:underline;text-underline-offset:3px}
.letter .h{font-weight:800;margin-top:.8em;margin-bottom:.1em}.letter ul{margin:.2em 0;padding-right:1.3em}.letter .sig{margin-top:1.2em}
.lb{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.lb a,.lb button{flex:1;min-width:150px;text-align:center;text-decoration:none;border:0;border-radius:12px;padding:11px;font:800 1rem system-ui,Arial,sans-serif;cursor:pointer;background:#7a2e8f;color:#fff}
.pr{display:block;width:100%;margin-top:14px;padding:12px;border:0;border-radius:12px;background:#f5b83d;font:800 1rem system-ui,Arial,sans-serif;cursor:pointer;color:#1c2541}
.back{text-align:center;margin-top:10px}
footer{text-align:center;font-weight:700;padding:20px 0 30px}
@media (max-width:700px){
 .big{grid-template-columns:1fr 1fr}.big a:last-child{grid-column:1/-1}
 header .lg img{height:30px}
 .kt thead{display:none}.kt,.kt tbody,.kt tr,.kt td,.kt th{display:block;width:100%!important}
 .kt tr{border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:4px 2px;background:#fff}
 .kt tr.dh{border:0;padding:0;background:none}.kt tr.dh th{border-radius:10px}
 .kt td{border:0;padding:3px 8px}.kt td::before{content:attr(data-l) ": ";font-weight:800;color:var(--mut)}
 .kt td.qn,.kt td.pgs{white-space:normal}
 .ladder{grid-template-columns:1fr}.kt td.lvc .lv{display:inline;margin-left:8px}
}
@media print{
 @page{size:A4;margin:9mm 10mm}
 body{background:#fff;color:#000;font-size:10pt}.wrap{max-width:none;padding:0}
 .big,.pr,.back,#letter,.lb,.note{display:none!important}
 header{background:none;color:#000;border:0;border-bottom:2px solid #000;border-radius:0;padding:0 0 4px;display:flex;flex-direction:row}
 header .lg{padding:0}header .lg img{height:30px}header h1{font-size:15pt;margin:0}header p{font-size:9.5pt}
 .moe{background:none;border:1px solid #000;border-radius:0;padding:4px 8px;margin-top:6px;font-size:9.5pt}
 .card{border:0;padding:0;margin-top:6px}.card h2{font-size:12pt;margin:0 0 4px}
 table.kt{font-size:9.9pt;line-height:1.3}.kt th,.kt td{border:1px solid #000;padding:3px 5px}
 .kt tr.dh{break-after:avoid;page-break-after:avoid}.kt tr.lad{break-inside:avoid}
 .when{margin-top:6px;gap:6px}.when div{padding:4px;font-size:9.5pt;border-radius:6px}.when .ex{font-size:10.5pt}
 .kt thead th{background:none;color:#000}.kt tr.dh th{background:none;color:#000;border-right:1px solid #000;font-size:10pt;padding:3px 6px}
 .kt tr{break-inside:avoid}.kt a,.kt .nov{color:#000;font-weight:400}
 .notin{border:1px solid #000;border-radius:0;padding:4px 8px;font-size:9.5pt;break-inside:avoid}.notin b{color:#000}
 .leg{color:#000;font-size:9pt;margin:0 0 3px}.kt td.lvc .lv{color:#000}
 .kt tr.lad td{padding:3px 4px}.lt{color:#000;font-size:8.5pt;margin-bottom:2px}.ladder{gap:3px}
 .lc{background:#fff!important;border:1px solid #000;border-radius:0;padding:2px 4px;font-size:8.4pt;line-height:1.25}
 .lc.on{border:2.5px solid #000}.lc.lit{border:1px dashed #000}.lh,.la,.tg,.lc.lit .tg{color:#000}
 .lc.lit.on{border:2.5px solid #000}
 footer{padding:6px 0 0;font-size:9pt;border-top:1px solid #000;margin-top:8px}
}
"""

def exam_page():
    return ('<!doctype html>\n<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>בוחן מחצית א׳ · 17.1 · כל מה שצריך · כיתה ז׳</title><style>{CSS}</style></head><body><div class="wrap">'
            f'<header><div class="lg"><img src="{LOGO}" alt="שחקים"></div><div><h1>📝 בוחן מחצית א׳ · <span class="m" dir="ltr">17.1</span> · כל מה שצריך</h1>'
            '<p style="font-weight:700">מתמטיקה כיתה ז׳ · יום ראשון <span class="m" dir="ltr">17.1.2027</span> · <span class="m" dir="ltr">70</span> דקות · בלי מחשבון</p></div></header>'
            '<nav class="big">'
            '<a class="e" href="jan/exam_midterm.html" target="_blank" rel="noopener"><span>📝</span>בוחן טור א׳</a>'
            '<a class="r" href="jan/exam_midterm_rubric.html" target="_blank" rel="noopener"><span>✅</span>מחוון טור א׳</a>'
            '<a class="e" href="jan/exam_midterm_b.html" target="_blank" rel="noopener"><span>📝</span>בוחן טור ב׳</a>'
            '<a class="r" href="jan/exam_midterm_rubric_b.html" target="_blank" rel="noopener"><span>✅</span>מחוון טור ב׳</a>'
            '<a class="s" href="jan/sheet_L09.html" target="_blank" rel="noopener"><span>🔁</span>דף חזרה 1</a>'
            '<a class="s" href="jan/sheet_L10.html" target="_blank" rel="noopener"><span>🔁</span>דף חזרה 2</a>'
            '<a class="l" href="#letter"><span>✉️</span>מכתב להורים</a></nav>'
            '<div class="when"><div>ינואר · שבוע <span class="m" dir="ltr">1</span><br><span class="m" dir="ltr">4.1–7.1</span><br>לימוד רגיל</div>'
            '<div class="rv">ינואר · שבוע <span class="m" dir="ltr">2</span><br><span class="m" dir="ltr">11.1–14.1</span><br>שיעורים <span class="m" dir="ltr">9–10</span>: חזרה</div>'
            '<div class="ex">📝 המבחן<br>יום ראשון <span class="m" dir="ltr">17.1.2027</span><br><span class="m" dir="ltr">70</span> דקות</div></div>'
            '<div class="moe"><b>חזרה:</b> שני השיעורים האחרונים לפני המבחן (ינואר · שיעורים <span class="m" dir="ltr">9</span> ו־<span class="m" dir="ltr">10</span>, שבוע <span class="m" dir="ltr">11.1–14.1</span>) מוקדשים לחזרה, עם שני דפי החזרה. '
            'מספרי העמודים הם המספרים המודפסים בספר משבצת ז׳.</div>'
            '<section class="card"><h2>מה התלמיד צריך לדעת עד המבחן</h2>' + table() +
            f'<div class="notin"><b>לא במבחן:</b> {NOT_IN}</div>'
            '<div class="note">שיעורי נובמבר אינם באתר, ולכן מופיע לידם "נובמבר" בלבד. בטלפון הטבלה מוצגת ככרטיסים.</div></section>'
            '<section class="card letter" id="letter"><h2>✉️ מכתב להורים</h2>' + letter_body() +
            '<div class="lb"><a href="jan/parents_letter.html" target="_blank" rel="noopener">🖨️ המכתב לבד להדפסה (עמוד A4)</a></div></section>'
            '<button type="button" class="pr" onclick="window.print()">🖨️ הדפסת הטבלה</button>'
            f'<p class="back"><a href="{SITE}plan.html">⬅️ לתוכנית הלימודים</a> · <a href="{SITE}index.html">לדף הצוות של כיתה ז׳</a></p>'
            '<footer>ערכה: רוני מודן · שחקים</footer></div></body></html>')

LCSS = r"""
*{box-sizing:border-box}html,body{margin:0}
body{background:#e9edf1;color:#111;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;direction:rtl}
.pg{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:14mm 20mm 14mm;box-shadow:0 1px 8px rgba(0,0,0,.15)}
.rh{border-bottom:.8mm solid #111;padding-bottom:2mm;margin-bottom:8mm;text-align:right}.rh img{height:12mm}
.letter{font-size:12.5pt;line-height:1.7}.letter p{margin:2.4mm 0}.letter .subj{font-weight:800;text-decoration:underline;text-underline-offset:1.2mm;margin-bottom:6mm}
.letter .h{font-weight:800;margin:5mm 0 1mm}.letter ul{margin:1mm 0;padding-right:7mm}.letter li{margin:.8mm 0}
.letter .sig{margin-top:9mm}
.m{unicode-bidi:isolate;direction:ltr;display:inline-block;white-space:nowrap}
.pb{display:block;margin:10px auto;padding:11px 22px;border:0;border-radius:12px;background:#f5b83d;font:800 1rem system-ui,Arial,sans-serif;cursor:pointer}
@media (max-width:820px){.pg{width:auto;min-height:0;padding:16px}.letter{font-size:1.02rem}}
@media print{@page{size:A4;margin:0}body{background:#fff}.pg{width:210mm;height:297mm;min-height:0;box-shadow:none;margin:0;overflow:hidden;padding:14mm 20mm}.pb{display:none}}
"""
def letter_page():
    return ('<!doctype html>\n<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>מכתב להורים · בוחן מחצית א׳ במתמטיקה · כיתות ז׳</title><style>{LCSS}</style></head><body>'
            '<button type="button" class="pb" onclick="window.print()">🖨️ הדפסה</button>'
            f'<div class="pg"><div class="rh"><img src="{LOGO}" alt="שחקים"></div><div class="letter">{letter_body()}</div></div></body></html>')

async def pdfs(out):
    from playwright.async_api import async_playwright
    J = os.path.join(Z7, 'jan')
    jobs = [(os.path.join(Z7, 'exam.html'), 'טבלת ידע למבחן.pdf'), (os.path.join(J, 'parents_letter.html'), 'מכתב להורים.pdf'),
            (os.path.join(J, 'exam_midterm.html'), 'בוחן טור א.pdf'), (os.path.join(J, 'exam_midterm_rubric.html'), 'מחוון טור א.pdf'),
            (os.path.join(J, 'exam_midterm_b.html'), 'בוחן טור ב.pdf'), (os.path.join(J, 'exam_midterm_rubric_b.html'), 'מחוון טור ב.pdf'),
            (os.path.join(J, 'sheet_L09.html'), 'דף חזרה 1.pdf'), (os.path.join(J, 'sheet_L10.html'), 'דף חזרה 2.pdf')]
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        for src, name in jobs:
            pg = await b.new_page(); await pg.goto('file://' + src); await pg.emulate_media(media='print'); await pg.wait_for_timeout(700)
            await pg.pdf(path=os.path.join(out, name), format='A4', print_background=True, prefer_css_page_size=True)
            await pg.close()
        await b.close()

if __name__ == '__main__':
    check()
    open(os.path.join(Z7, 'exam.html'), 'w', encoding='utf-8').write(exam_page())
    open(os.path.join(Z7, 'jan', 'parents_letter.html'), 'w', encoding='utf-8').write(letter_page())
    print('ok')
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True); asyncio.run(pdfs(sys.argv[1])); print('pdf ok')
