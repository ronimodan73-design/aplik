# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, "../sheets")
from fgraph_print import fgraph4
H = "https://ronimodan73-design.github.io/aplik/share/h8/dec/"
MB = "https://moodlemoe.lms.education.gov.il/mod/quiz/view.php?id="
FR = lambda n, d: f"<span style=\"display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.1;font-size:.9em\"><span style=\"border-bottom:2px solid currentColor;padding:0 4px\">{n}</span><span>{d}</span></span>"
EQ = lambda *a: "<span class=\"m\">" + " = ".join(a) + "</span>"
SVG = fgraph4(xr=(-3, 2), yr=(-3, 9), ystep=1, lines=[(-3, 0), (0, 6)], pts=[(-2, 6)], u=5)
L = dict(
 grade='ח׳', title='אי־שוויונות: פתרון בעזרת גרפים', unit='פונקציות', pages='א׳ 146, 149–150, 152',
 week='ינואר · שבוע 4 (<span class="m">27.1</span>) · שיעור כפול',
 idea='$f(x)>g(x)$ פירושו: <b>הגרף של $f$ מעל הגרף של $g$</b>. נקודת המפגש היא הגבול, ומסתכלים לאיזה צד שלה $f$ למעלה. הגרף גם בודק פתרון אלגברי.',
 goals=['למצוא נקודת מפגש.', 'לקרוא מהגרף מתי $f$ מעל $g$.', 'לבדוק פתרון אלגברי בגרף.', 'שני ישרים משופעים.'],
 concepts=[('$f(x)>g(x)$', 'הגרף של $f$ מעל $g$'), ('נקודת מפגש', '$f(x)=g(x)$'), ('ישר אופקי', '$g(x)=6$'), ('היפוך סימן', 'בחילוק בשלילי')],
 book=dict(page='146', ex='תרגיל 1', svg=SVG,
   q='$f(x)=−3x$ ו־$g(x)=6$. מתי $f(x)>g(x)$? טלי: $x>−2$. ליאור: $x<−2$. מי צודק?',
   intro='מסתכלים היכן הישר של $f$ מעל הקו האופקי $y=6$.',
   solve=[('מפגש', '$−3x=6$ ⟵ $(−2,6)$'), ('גרף', 'משמאל ל־$−2$: $f$ מעל $g$'), ('בדיקה', '$x=−3$: $9>6$ ✓ · $x=0$: $0>6$ ✗')],
   why='ליאור צודק: טלי שכחה להפוך את הסימן בחילוק ב־$−3$.'),
 in_class='', at_home='', double='', reason='',
 plan=[('5 דק׳ · כרטיס כניסה', 'פתרו: $−3x>6$. ובאיזה צד של $(−2,6)$ הישר $y=−3x$ גבוה יותר?'),
       ('10 דק׳ · לב השיעור מהספר', 'ספר א׳ עמ׳ <span class="m">146</span> תרגיל <span class="m">1</span> (א–ג).'),
       ('10 דק׳ · ממשיכים בספר', 'עמ׳ <span class="m">149</span> תרגילים <span class="m">1</span>, <span class="m">2</span>; עמ׳ <span class="m">150</span> תרגיל <span class="m">3</span>.'),
       ('20 דק׳ · דף העבודה', 'משימות $1–10$, קודם משימות החובה.'),
       ('25 דק׳ · שעה שנייה', 'עמ׳ <span class="m">150</span> תרגילים <span class="m">4</span>, <span class="m">5</span>.'),
       ('7 דק׳ · כרטיס יציאה', '$f(x)=−x+4$ ו־$g(x)=1$. מתי $f(x)>g(x)$?'),
       ('3 דק׳ · שיעורי בית', '')],
 error='לקרוא את הגרף הפוך (לבחור את הצד שבו $f$ מתחת), או לשכוח להפוך סימן באלגברה.',
 sheet_url=H + 'sheet_L22.html',
 slides=[
  dict(h='אי־שוויונות בעזרת גרפים', p='פונקציות · כיתה ח׳', steps=['למה צריך את זה? שתי חברות סלולר: מתי אחת זולה מהשנייה? הגרף מראה את זה במבט אחד.']),
  dict(h='כרטיס כניסה', steps=['$−3x>6$ ⟵ $x<−2$', 'בגרף: משמאל ל־$(−2,6)$'], why='אלגברה וגרף נותנים אותה תשובה.'),
  dict(h='מטרות השיעור', steps=['נקודת מפגש', '$f$ מעל $g$', 'בדיקה בגרף', 'שני ישרים']),
  dict(h='מהספר'),
  dict(h='דוגמה ★ ידע: נקודת מפגש', steps=['$f(x)=x$ · $g(x)=4$', '$x=4$', '$(4,4)$'], why='$f(x)=g(x)$.'),
  dict(h='דוגמה ★★ יישום: מעל ישר אופקי', steps=['$f(x)=−x+4$ · $g(x)=1$', '$−x+4>1$ ⟵ $x<3$', 'בגרף: משמאל ל־$(3,1)$'], why='ישר יורד: גבוה יותר משמאל.'),
  dict(h='דוגמה ★★★ נימוק: איפה הטעות?', steps=['עדן: $−2x>8$ ⟵ $x>−4$', '$x=0$: $0>8$ ✗', 'נכון: $x<−4$'], why='הצבה אחת מגלה את הטעות.'),
  dict(h='דוגמה ★★★★ חשיבה: שני ישרים', steps=['$f(x)=2x+1$ · $g(x)=−x+7$', '$3x=6$ ⟵ $(2,5)$', '$f>g$ ⟵ $x>2$'], why='$f$ עולה ו־$g$ יורדת: מימין למפגש $f$ למעלה.'),
  dict(h='מה עושים היום בכיתה?', steps=['']),
  dict(h='כרטיס יציאה', steps=['$f(x)=−x+4$ · $g(x)=1$', 'מתי $f(x)>g(x)$?']),
  dict(h='שיעורי בית', steps=['']),
 ])
L['hook'] = dict(e='📱', q='חברה א׳: $30$ ₪ קבוע. חברה ב׳: $5$ ₪ לכל GB. מתי ב׳ זולה יותר?', t='היום: אי־שוויון בעזרת גרפים.')
L['in_class'] = '<b>לב השיעור:</b> ספר א׳ עמ׳ <span class="m">146</span> תרגיל <span class="m">1</span>. ממשיכים: עמ׳ <span class="m">149</span> תרגילים <span class="m">1</span>, <span class="m">2</span>; עמ׳ <span class="m">150</span> תרגיל <span class="m">3</span>. ואחר כך משימות <span class="m">1</span> עד <span class="m">10</span> בדף העבודה.'
L['double'] = 'עמ׳ <span class="m">150</span> תרגילים <span class="m">4</span>, <span class="m">5</span>.'
L['at_home'] = f'ספר א׳ עמ׳ <span class="m">152</span> תרגילים <span class="m">19</span>, <span class="m">23</span>, ומשימות <span class="m">11</span> עד <span class="m">20</span> בדף העבודה. 💻 משימת מודל (חובה): "<a href="{MB}2084031">פתרון גרפי לאי שוויון</a>".'
L['reason'] = '"$f(x)>g(x)$ עבור $x<−2$, כי משמאל לנקודת המפגש $(−2,6)$ הגרף של $f$ מעל הקו $y=6$."'
L["plan"] = [(t, L["at_home"] if "שיעורי בית" in t else d) for t, d in L["plan"]]
for _s in L["slides"]:
    if "שיעורי בית" in _s["h"]: _s["steps"] = [L["at_home"]]
    if "מה עושים היום" in _s["h"]: _s["steps"] = [L["in_class"]]
