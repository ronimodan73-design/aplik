import re,json
from playwright.sync_api import sync_playwright
src=open('mk.py',encoding='utf-8').read()
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page();g.goto('file:///home/claude/blichalon/out/index.html#bdika')
  A=set(g.evaluate("""()=>{const S=new Set();const add=t=>S.add(t);for(const k in BL.G)for(let s=0;s<4;s++){BL.skill(s);for(let i=0;i<6000;i++){const q=BL.G[k](i%2);add(q.ask);add(q.yes)}}BL.FIRST.concat([BL.calf()]).forEach(q=>{add(q.ask);add(q.yes)});BL.CLUE.forEach(c=>c.forEach(x=>add(x.replace(/<[^>]+>/g,''))));return[...S]}"""));b.close()
R=lambda a,b:range(a,b+1)
for v in R(-5,5):
  A|={f'קרוב! אני בגובה [{v}].<br>לעלות או לרדת?',f'אין פה אף אחד! אני בגובה [{v}].<br>לעלות או לרדת, וכמה?',f'עצרתי! זה מחוץ למפה.<br>אני בגובה [{v}].',f'גובה [{v}]? בודק…',f'אחרי הצעד הראשון אני בגובה [{v}].<br>',f'אין פה מפתח! אני בגובה [{v}].<br>כמה עוד לרדת?'}
for v in R(1,9):A|={f'[{v}] למעלה או למטה?',f'עכשיו אעלה [{v}]. איפה אהיה?',f'עכשיו ארד [{v}]. איפה אהיה?',f'[{v}]'}
for v in R(-5,-1):A|={f'[{v}] זה הגובה. ואני בגובה [3].<br>כמה לרדת?',f'המפתח בגובה [{v}]. אני בגובה [4].<br>אז מספיק לרדת [{-v}]. נכון?'}
A|=set('''כמה לזוז?|בואו נספור ביחד. למטה.|בואו נספור ביחד. למעלה.|אני מחזיק מעמד. קודם עד [0].<br>ואז עוד כמה?|אני עוד מחזיק. ספרו איתי:<br>כמה קווים למעלה?|אני עוד מחזיק. ספרו איתי:<br>כמה קווים למטה?|רגע… אז לאן אגיע?|איפה עצרנו?|צודקים. אז כמה לרדת<br>בסך הכול?|עליתי, אז חוזרים אחורה: למטה.|ירדתי, אז חוזרים אחורה: למעלה.|אז איפה התחלתי?|זה בצד השני של פני הים.|לא שם.|בודק…|מתחת למים! באיזה גובה?|לרדת, הבנתי. כמה?|לעלות, הבנתי. כמה?|עוד לילה שקט. תודה.|לילה טוב. אשמור לכם את המקום.'''.split('|'))
N='אפס אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע'.split()
sp=lambda v:('מינוס ' if v<0 else '')+N[abs(v)]
C={}
for a in A:
  s=re.sub(r'\[(-?\d)\]',lambda m:sp(int(m[1])),a.replace('<br>',' ')).replace('״','')
  for c in re.findall(r'[^.!?,:…]+[.!?,:…]*',s):
    c=c.strip()
    if c:C[c]=C.get(c,0)+1
L=sorted(C);json.dump(L,open('lines.json','w'),ensure_ascii=False,indent=0);print(len(L),sum(map(len,L)));print(' | '.join(L))
