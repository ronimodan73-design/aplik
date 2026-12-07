---
name: roni-math-studio
description: "RONI MATH STUDIO 2.0 — the full production studio for Roni's math films, interactive players and games. Use whenever Roni asks for a math video/film/episode/סרטון/פרק, a game/משחק, practice after a film, a recording of her voice/הקלטה, or says 'נושא + כיתה + רעיון'. Roni gives topic, grade and idea (or sends question files); Claude does everything else and delivers finished files. Upgrades math-video-producer (same engine in ronimodan73-design/aplik/video-engine) — never build a second factory."
---

# RONI MATH STUDIO 2.0 — מדריך העבודה של Claude

רוני מורה למתמטיקה ולא מתכנתת. היא אומרת **נושא, כיתה ורעיון מתמטי** (או שולחת קובצי שאלות), ו-Claude מנהל את כל ההפקה עד הקבצים המוכנים.
**אסור:** לבקש ממנה להפעיל כלים, להעתיק קוד או לערוך ידנית. HeyGen. רכישה או קרדיטים בתשלום בלי אישור. העלאת הקול שלה לספק חיצוני בלי אישור.
עברית פשוטה, מונח טכני = משפט הסבר אחד. לפני שינוי מבני גדול — הסבר קצר והמתנה ל"כן".

## 0. התקנה בכל שיחה חדשה (Claude מבצע, 3–5 דקות)
המנוע: `ronimodan73-design/aplik` → `video-engine/`. הסביבה "Roni Math Studio" כבר מתירה את Hugging Face.
```bash
pip install -q playwright                                  # צילום פריימים (הדפדפן מותקן ב-/opt/pw-browsers)
python3 -m venv /home/user/studio-cache/venv && /home/user/studio-cache/venv/bin/pip install -q blue-onnx huggingface_hub soundfile faster-whisper "av>=14"
HF_HUB_DISABLE_XET=1 /home/user/studio-cache/venv/bin/python video-engine/setup_models.py   # קול עברי (BlueTTS) + מתמלל (ivrit-ai)
```

## 1. סדר ההפקה (לא לדלג)
1. **רמה:** `video-engine/levels/levels.json` — 9 נושאים מקובצי השאלות של רוני (סולם קושי, טעויות נפוצות, דילמות, תרגול). נושא חדש או קובץ חדש → מנתחים אותו לאותו פורמט ושומרים את ה-PDF רק בדרייב (המאגר ציבורי!).
2. **דילמה:** החלטה אמיתית שהמתמטיקה משנה את התוצאה שלה (לא תרגיל בתחפושת). הטעות של הדמות = הטעות האמיתית של תלמידים (מ-levels.json).
3. **תסריט + סטוריבורד = `episode.json`** (דוגמה מלאה: `episodes/noa-nevo-hidden-bridge/`). 2–3 דקות, 15–20 סצנות, רעיון אחד.
   כל סצנה = שוט נפרד 16:9 (לא קולאז׳): `crop` חותך שוט מתמונה קיימת, `motion` = תנועת מצלמה, `transition_in/out`.
4. **בנייה:** `python3 video-engine/studio.py <episode>` ← MP4 + אנכי + שער + GIF + נגן 2.0.
5. **אולפן הקלטה לרוני:** `python3 video-engine/recorder.py <episode>` ← דף שהיא פותחת בטלפון.
6. **בדיקה:** `python3 video-engine/qa.py <episode>` + מבט בעין ב-`qa_contact.jpg` + צוות בדיקה (סעיף 6).
7. **מסירה:** העלאה לתיקיית הפרק בדרייב הפרטי (בלי לשנות הרשאות; קובץ מעל ~3MB נשלח בצ׳אט), ורשימה קצרה "עובד ונבדק" / "עדיין חסר".

## 2. אולפן קולנוע ודמויות
- **ספריית דמויות קבועה:** נועה (מעיל טורקיז, שיער כהה אסוף, תרמיל ירוק־זית), נבו (מעיל כתום־חלודה, שיער מתולתל, תרמיל שחור). נכסי מקור: דרייב → "נועה ונבו | מאגר הפקה". דמויות נוספות של רוני — לפי התנ״ך בדרייב; לא ממציאים מחדש דמות קיימת.
- **עקביות:** כל השוטים של דמות נחתכים מאותן תמונות ייחוס, או נוצרים מהן ("Use the attached image as the exact same person"). תמונה חדשה = רק בכלי שכבר יש לרוני, ובלי קרדיטים בתשלום בלי אישור.
- **סוגי סצנות:** image · clip · card · freeze · think · ask · numberline · equation · distribute · grid_squares · proof_rearrange · grid_tri · measure · ladder17 · **triangle** (ask/detour/squares/reveal, 90°) · **beam_try** · **guess** (נחשו בלב בלי לעצור) · **graph** · **fraction** (שבר אנכי) · **solid3d** (מנסרה/תיבה/משולש במרחב).
- **תנועות מצלמה:** zoom_in/out · pan_left/right · push_to/pull_from + target [x%,y%] · tilt_up/down · drift · handheld. **מעברים:** fade · cut · flash · dip_black · whip. **מראה:** grade = cinema / magic.
- מספרים, נוסחאות וגרפים — **רק בקוד** (anims2.py בודק נכונות ועוצר אם המשולש לא ישר זווית / נקודה לא על הקו / שבר לא תקין). לעולם לא בתוך מחולל תמונות.
- **וידאו טבעי וסנכרון שפתיים:** אין מנוע חינמי ומאושר בסביבה. לא מציגים זום כ"וידאו טבעי". אם רוני מאשרת — Veo מנקודות המנוי שלה (ראו math-video-producer).

## 3. קול
- סדר: **הקלטה של רוני** (`voice/<id>.*`, כולל m4a/webm מהטלפון) → אחרת **קריינות מקומית** BlueTTS, קול `shira` (נשי, ישראלי; נבדק בתמלול).
- `speak` = הטקסט כמו שאומרים בקול ("שש בריבוע"); `say` = הכתובית עם `[[ביטוי]]`.
- **קול חדש / קול של רוני:** קודם `python3 voice.py "משפט אחד" sample.wav`, מאמתים בתמלול ובאוזן, ורק אז פרק. שיבוט הקול של רוני — רק באישור מפורש שלה, ורק מקומית (BlueTTS reference_encoder), אף פעם לא אצל ספק חיצוני.

## 4. אחרי הסרט: תרגול, בחירה, מפת טעויות (נגן 2.0 = `<name>_studio.html`)
- ברירת מחדל: **סרט רציף** בלי עצירות, ואחריו 4 שאלות: זיהוי → יישום → נימוק → חשיבה הפוכה/העברה. שאלה אחת למסך, 🔊 הקראה.
- **"הסיפור שלך"**: `decisions` + `branches` — בחירה שגויה מנגנת את התוצאה שלה בסיפור, ואז רמז וחזרה.
- משוב = לפי הטעות (`hints` עם `{{מילת מפתח}}`, ו-`tags` → `tag_names`). אף פעם לא רק "לא נכון".
- מפת טעויות למורה: נשמרת במכשיר בלבד + CSV.

## 5. מפעל המשחקים — "שערי העיר הטבועה"
`python3 video-engine/game.py games/<id>/game.json` → `<id>_game.html` (קובץ אחד, בלי אינטרנט).
- כל ילד נכנס בשם ומתקדם עד **הרמה הגבוהה ביותר שלו**: שער נפתח אחרי 2 הצלחות ברצף בניסיון ראשון, טעות → רמז לפי הטעות, שתי טעויות → דוגמה פתורה.
- מפה של תעלות וגשרים, גונדולה, מפתחות, פנסי זהב, כתר בסוף; כל שער מוריד את מפלס המים.
- מחוללים קיימים: פיתגורס (tap_hyp, squares, hyp, is_right, leg, ladder), מספרים מכוונים (sign, mult, divide, missing, many). נושא חדש = מחולל חדש ב-`game_template.html` לפי levels.json (סולם קושי + טעויות), ואז `qa_game.cjs` (1000 שאלות לכל סוג + משחק מלא).

## 6. צוות בדיקה לפני מסירה (במקביל, סוכנים שלא ראו את הבנייה)
1. פסיכולוגית קשב וריכוז · 2. מומחית הוראה מתקנת (נכונות + הפרכת הטעות) · 3. במאי ועורך · 4. **פסיכולוג משחקי ילדים** (למשחקים):
   זרימה (קושי מתאים, הצלחה מוקדמת), מטרה ברורה ומשוב מיידי, תחושת התקדמות (מפה, מפתחות), סקרנות וסיפור, בחירה (שותף, קצב),
   **בלי טריקים מניפולטיביים**: אין עונש על יום שלא שיחקו, אין קופסאות פרסים אקראיות, אין לחץ זמן כברירת מחדל, יש נקודת עצירה טבעית ("אפשר להמשיך מחר"),
   אין השוואה בין ילדים, טעות = מידע ולא בושה. מתאים לקשיי קשב: הוראה אחת, מעט טקסט, כפתורים גדולים.

## 7. פרטיות וזכויות
- המאגרים ב-GitHub **ציבוריים**: לא שמים בהם PDF של ספרים/אתרים, תמונות תלמידים, הקלטות של רוני או נתוני תלמידים. תמונות פרק והקלטות — בדרייב (`.gitignore` כבר מגן).
- מוזיקה: מקורית מהקוד (`music:"auto"`), או Kevin MacLeod עם קרדיט.
- פנים של תלמידים לא עולות לשום שירות חיצוני.
