# "האור האחרון": תבנית סרטון לפונקציה קווית
עיר בלילה, תוספת קבועה, והתלמיד בוחר כמה קומות. 0 קרדיטים.
1. מעתיקים את התיקייה לתיקיית עבודה זמנית, ומשנים רק את config.json: קומות התחלה, תוספת, שתי הטעויות והכיתוב. עד 14 קומות לנבו (התחלה + 4 תוספות).
2. מורידים מהדרייב את הקטע של נועה (1OjZZnsQiX9CVoqwkeu_pcSHh1o88XcnT) בשם noa.mp4, ואז: ffmpeg -i noa.mp4 -an -vf minterpolate=fps=48 -crf 12 n48.mp4
3. pip install bpy opencv-python-headless playwright ; ואז: APLIK=<המאגר> python3 txt.py ; SPP=26 python3 city.py stills ; RX=576 SPP=6 python3 city.py move (כ־35 דקות ברקע, בלי לבדוק באמצע)
4. python3 comp.py s = דף תמונות אחד לבדיקה (sheet.jpg). python3 comp.py v = הסרטונים בתיקייה out.
5. page.html = הדף לטלפון (מספרי הכפתורים נמצאים בו). מעתיקים ל־share/<שם>/index.html. תוקף: רק על הדף החדש, tools/add_expiry.py חותם גם דפים אחרים, ואותם מחזירים.
