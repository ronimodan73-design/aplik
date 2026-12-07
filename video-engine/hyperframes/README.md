# מפעל סרטוני "וואו" (HyperFrames) — רוני מודן
כל סרטון = קובץ build.py אחד שהוא מקור אמת יחיד: הזמנים יוצרים גם את התמונה (index.html) וגם את המוזיקה (music.wav), כך שהן לא נפרדות.
סרטון חדש באותו סגנון = מעתיקים תיקייה, משנים מספרים/טקסט — בלי לבנות מאפס (חוסך טוקנים).
הפקה: `npx hyperframes init <dir> --skip-skills` → להעתיק build.py + assets/fonts → `python3 build.py` → `hyperframes check` → `hyperframes render --quality delivery -o out/x.mp4`.
סגנון קבוע: רקע כחול-לילה עם רשת משבצות, צבע לכל איבר (a² ורוד, b² ירוק, c² כחול), עברית Assistant, מתמטיקה LTR בתיבות, שקט לפני רגע הגילוי, קרדיט "ערכה: רוני מודן · שחקים".
כל סרטון נכנס לספרייה: videos/library/ (עם תוקף 3 חודשים בדף).
