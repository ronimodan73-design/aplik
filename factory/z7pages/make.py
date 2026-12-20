"""דף תלמיד לכל נושא בז׳: 3 סרטונים ברמות, כפתור אחד "לסרטון הבא", ובסוף "עכשיו תורכם" לתרגול.
python3 factory/z7pages/make.py   (בונה את כל הדפים ברשימה P, ערכה: רוני מודן)"""
import re,subprocess
BASE=open('share/z7/coord.html',encoding='utf8').read() if False else None
P={  # שם הדף: (כותרת, [(קובץ, כותרת סרטון)], קישור לתרגול)
 'coord':('מערכת צירים: קוראים ומסמנים נקודות',[('coord-base','בסיס: קודם ימינה או שמאלה, אחר כך למעלה או למטה'),('coord-a1','רמה א1: באיזה רביע הנקודה?'),('coord-a2','רמה א2: נקודה על ציר')],'../../apps/z7_q1.html'),
 'think':('מספרים מכוונים: חושבים לפני שמחשבים',[('think-base','בסיס: ערך מוחלט, נגדי וכתיבה מקוצרת'),('think-a1','רמה א1: משווים בלי לחשב'),('think-a2','רמה א2: האם זה תמיד נכון? ומה הכי קרוב ל־0')],'../../apps/prep_signed.html'),
 'oop':('סדר פעולות: קודם מקיפים, אחר כך פותרים',[('1-kal','בסיס: רמה קלה'),('2-beinoni','רמה א1: רמה בינונית'),('oop-think','רמה א2: מי צודק? איפה הסוגריים? ומהחיים')],'../../apps/prep_signed.html'),
 'line':('ציר המספרים: מי גדול יותר ומה המרחק',[('line-base','בסיס: ימינה גדול יותר'),('line-a1','רמה א1: המרחק בין שני מספרים'),('line-a2','רמה א2: אתגר, בלי מספרים')],'../../apps/prep_signed.html'),
#מושהה (שאלות זהות לבוחן 17.1): 'abs':('ערך מוחלט: המרחק מאפס',[('abs-base','בסיס: מה זה ערך מוחלט'),('abs-a1','רמה א1: הנגדי והערך המוחלט'),('abs-a2','רמה א2: איזה מספר?')],'../../apps/prep_signed.html'),
#מושהה (שאלות זהות לבוחן 17.1): 'addsub':('חיבור וחיסור מספרים מכוונים',[('addsub-base','בסיס: מחסרים מספר שלילי'),('addsub-a1','רמה א1: בלי סוגריים'),('addsub-a2','רמה א2: הטמפרטורה בלילה')],'../../apps/prep_signed.html'),
#מושהה (שאלות זהות לבוחן 17.1): 'muldiv':('כפל וחילוק מספרים מכוונים',[('muldiv-base','בסיס: משמאל לימין'),('muldiv-a1','רמה א1: חיובי או שלילי?'),('muldiv-a2','רמה א2: מה במשבצות?')],'../../apps/prep_signed.html'),
}
T=open('factory/z7pages/template.html',encoding='utf8').read()
for k,(h,V,app) in P.items():
    s=T.replace('__H1__',h).replace('__V__',repr([['vid/%s.mp4'%f,t] for f,t in V]).replace("'",'"')).replace('__APP__',app)
    open('share/z7/%s.html'%k,'w',encoding='utf8').write(s)
    subprocess.run(['python3','tools/add_expiry.py','--until','2027-03-20','share/z7/%s.html'%k],check=True,capture_output=True)
    print(k)
