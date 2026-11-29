# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, "../sheets")
from fgraph_print import fgraph4
H = "https://ronimodan73-design.github.io/aplik/share/h8/dec/"
MB = "https://moodlemoe.lms.education.gov.il/mod/quiz/view.php?id="
FR = lambda n, d: f"<span style=\"display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.1;font-size:.9em\"><span style=\"border-bottom:2px solid currentColor;padding:0 4px\">{n}</span><span>{d}</span></span>"
EQ = lambda *a: "<span class=\"m\">" + " = ".join(a) + "</span>"
L = dict(
 grade='ח׳', title='אי־שוויונות: פתרון אלגברי', unit='אלגברה', pages='א׳ 146–148, 150–152',
 week='ינואר · שבוע 3 (<span class="m">20.1</span>) · שיעור כפול',
 idea='אי־שוויון פותרים <b>כמו משוואה</b>, חוץ מכלל אחד: <b>כפל או חילוק במספר שלילי הופך את הסימן</b>. הפתרון הוא הרבה מספרים, ובודקים אותו בהצבה.',
 goals=['לבדוק פתרון בהצבה.', 'לפתור אי־שוויון בשני צעדים.', 'להפוך סימן בכפל ובחילוק בשלילי.', 'אי־שוויון עם סוגריים.'],
 concepts=[('אי־שוויון', 'שני ביטויים עם $<$, $>$, $≤$, $≥$'), ('פתרון', 'כל המספרים שמקיימים אותו'), ('היפוך סימן', 'בכפל או בחילוק בשלילי'), ('$≤$', 'קטן או שווה: המספר כלול')],
 book=dict(page='146', ex='תרגיל 2',
   q='ידוע כי $4>2$ ו־$−2>−10$. כפלו כל אגף ב־$5$, באפס וב־$(−5)$. מה קיבלתם? הסיקו מסקנה.',
   intro='מנסים ורואים מה קורה לסימן.',
   solve=[('×5', '$20>10$ · $−10>−50$: נשמר'), ('×0', '$0=0$'), ('×(−5)', '$−20<−10$ · $10<50$: מתהפך')],
   why='כפל בשלילי מחליף מקומות על ציר המספרים, ולכן הסימן מתהפך.'),
 in_class='', at_home='', double='', reason='',
 plan=[('5 דק׳ · כרטיס כניסה', 'פתרו: $x+3=7$. האם $5$ גדול מ־$4$? האם $−5$ גדול מ־$−4$?'),
       ('10 דק׳ · לב השיעור מהספר', 'ספר א׳ עמ׳ <span class="m">146</span> תרגיל <span class="m">2</span>, והמסגרת בעמ׳ <span class="m">147</span>.'),
       ('10 דק׳ · ממשיכים בספר', 'עמ׳ <span class="m">150</span> תרגיל <span class="m">6</span>; עמ׳ <span class="m">152</span> תרגילים <span class="m">15</span>, <span class="m">16</span>.'),
       ('20 דק׳ · דף העבודה', 'משימות $1–10$, קודם משימות החובה.'),
       ('25 דק׳ · שעה שנייה', 'עמ׳ <span class="m">152</span> תרגילים <span class="m">24</span>, <span class="m">25</span>, <span class="m">26</span>.'),
       ('7 דק׳ · כרטיס יציאה', 'פתרו: $−2x>8$.'),
       ('3 דק׳ · שיעורי בית', '')],
 error='לשכוח להפוך את הסימן בחילוק במספר שלילי: $−2x>8$ ⟵ $x>−4$ (שגוי).',
 sheet_url=H + 'sheet_L19.html',
 slides=[
  dict(h='אי־שוויונות: פתרון אלגברי', p='אלגברה · כיתה ח׳', steps=['למה צריך את זה? "כמה פופקורן אפשר לקנות ב־$50$ ₪?" אין תשובה אחת: יש הרבה תשובות נכונות.']),
  dict(h='כרטיס כניסה', steps=['$x+3=7$ ⟵ $x=4$', '$5>4$ ✓', '$−5>−4$? לא!'], why='בצד השלילי הסדר מתהפך.'),
  dict(h='מטרות השיעור', steps=['בדיקה בהצבה', 'שני צעדים', 'היפוך סימן', 'סוגריים']),
  dict(h='מהספר'),
  dict(h='דוגמה ★ ידע: צעד אחד', steps=['$x+3>7$', '$x>4$', 'בדיקה: $5+3=8>7$ ✓'], why='כמו משוואה.'),
  dict(h='דוגמה ★★ יישום: מחלקים בשלילי', steps=['$−2x>8$', 'מחלקים ב־$−2$ והופכים', '$x<−4$'], why='חילוק במספר שלילי הופך את הסימן.'),
  dict(h='דוגמה ★★★ נימוק: איפה הטעות?', steps=['שיר: $−3x<12$ ⟵ $x<−4$', '$x=0$: $0<12$ נכון, אבל $0<−4$ לא', 'נכון: $x>−4$'], why='הבדיקה בהצבה תופסת את הטעות.'),
  dict(h='דוגמה ★★★★ חשיבה: סוגריים', steps=['$2(x−3)<x+1$', '$2x−6<x+1$', '$x<7$', 'השלם הגדול: $6$'], why='$7$ עצמו לא פתרון, כי $<$.'),
  dict(h='מה עושים היום בכיתה?', steps=['']),
  dict(h='כרטיס יציאה', steps=['$−2x>8$', 'מה הפתרון?']),
  dict(h='שיעורי בית', steps=['']),
 ])
L['hook'] = dict(e='🍿', q='יש לך $50$ ₪. כרטיס עולה $32$ ₪ ופופקורן $6$ ₪. כמה פופקורן אפשר לקנות?', t='היום: פותרים אי־שוויון.')
L['in_class'] = '<b>לב השיעור:</b> ספר א׳ עמ׳ <span class="m">146</span> תרגיל <span class="m">2</span>. ממשיכים: עמ׳ <span class="m">150</span> תרגיל <span class="m">6</span>; עמ׳ <span class="m">152</span> תרגילים <span class="m">15</span>, <span class="m">16</span>. ואחר כך משימות <span class="m">1</span> עד <span class="m">10</span> בדף העבודה.'
L['double'] = 'עמ׳ <span class="m">152</span> תרגילים <span class="m">24</span>, <span class="m">25</span>, <span class="m">26</span>.'
L['at_home'] = 'ספר א׳ עמ׳ <span class="m">152</span> תרגילים <span class="m">17</span>, <span class="m">20</span>, ומשימות <span class="m">11</span> עד <span class="m">20</span> בדף העבודה.'
L['reason'] = '"$x<−4$, כי חילקנו את שני האגפים ב־$−2$, מספר שלילי, ולכן הסימן התהפך. בדיקה: $x=−5$ ⟵ $10>8$."'
L["plan"] = [(t, L["at_home"] if "שיעורי בית" in t else d) for t, d in L["plan"]]
for _s in L["slides"]:
    if "שיעורי בית" in _s["h"]: _s["steps"] = [L["at_home"]]
    if "מה עושים היום" in _s["h"]: _s["steps"] = [L["in_class"]]
