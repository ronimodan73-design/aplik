# מפעל "מורה על הלוח" – דפי הסבר מונפשים

לוח גיר, כתיבה בגיר שזזה, "מה עשינו?" + "למה?" לכל שורה, מוקש מסומן באדום, ניווט במקשים ומסך מלא, עריכה בדף (E).

- `template.html` – נגן (מהתוסף Tweenkit animation-html), מתורגם לעברית ע"י `tr.py`.
- `common.js` – עזרים משותפים: `solve(t, lines)` לשורות פתרון עם "=" מיושר, פעולה בצד, כרטיס מה עשינו/למה; `M()` ביטוי צבעוני; `HC()` טקסט עברי; `arcs()` קשתות פילוג.
- `steps.js` משוואות · `steps_ratio.js` יחס ויחס הפוך · `steps_pyth.js` פיתגורס.
- בנייה: `python3 build.py` (משוואות) · `python3 build.py ratio` · `python3 build.py pyth` → מעתיקים לתיקייה `boards/`.
- נושא חדש: קובץ steps חדש באותו מבנה + שורה ב־TT בתוך build.py. עברית ומתמטיקה: מתמטיקה תמיד LTR (`M`), בכיתובים `wrapMath` עוטף אוטומטית.

קישורים: https://ronimodan73-design.github.io/aplik/boards/equations.html · ratio.html · pythagoras.html
