import json
B='https://ronimodan73-design.github.io/aplik/share/cut/'
T=[('adj','זוויות צמודות','מקשקשים קו, גוזרים כמה חלקים שרוצים ומחברים בחזרה לקו ישר.'),('half','חוצה זווית','מקפלים זווית לאורך הקו ורואים אם שני החלקים מתכסים.'),('vert','זוויות קודקודיות','מניחים זווית על זווית ומגלים מי שווה למי.'),('types','סוגי משולשים','מציירים כל משולש שרוצים, מזהים אותו וממלאים אלבום של כל הסוגים.'),('tri','סכום הזוויות במשולש','מציירים משולש, גוזרים את הפינות ומצמידים אותן.'),('inside','משולשים בתוך משולש','מציירים, מחלקים ומוציאים קו החוצה, ומוצאים זוויות חסרות.'),('axes','שטח במערכת צירים','מציירים משולש, משלימים למלבן וגוזרים את המיותר.')]
msg={k:f'היום אתם החוקרים 🔎\n{n}: {d}\nפותחים בטלפון ומציירים עם האצבע:\n{B}#{k}\nטעיתם? מצוין, מנסים שוב. בסוף לוחצים "לשלוח למורה בוואטסאפ".' for k,n,d in T}
par='הנדון: חקר בגאומטריה בציור באצבע\n\nהורים יקרים,\n\nהתלמידים מקבלים שבעה חקרים קצרים בגאומטריה לטלפון. בכל חקר הילד מצייר באצבע, הציור שלו הופך לשאלה, והוא מגלה את הכלל בעצמו.\n\nלמה דווקא בציור?\n• כשמציירים, עוצרים ומתבוננים: איפה הזווית, איפה הצלע ומה השתנה.\n• הילד עובד על צורה שהוא עצמו יצר, ולכן קל לו יותר להתחבר אליה.\n• מי שקשה לו לכתוב יכול להראות בציור מה הוא מבין.\n• אין ציור לא נכון. מנסים, טועים, מקבלים רמז ומציירים שוב.\n\nהנושאים:\n\n1. זוויות צמודות\nhttps://ronimodan73-design.github.io/aplik/share/cut/#adj\n\n2. חוצה זווית\nhttps://ronimodan73-design.github.io/aplik/share/cut/#half\n\n3. זוויות קודקודיות\nhttps://ronimodan73-design.github.io/aplik/share/cut/#vert\n\n4. סוגי משולשים\nhttps://ronimodan73-design.github.io/aplik/share/cut/#types\n\n5. סכום הזוויות במשולש\nhttps://ronimodan73-design.github.io/aplik/share/cut/#tri\n\n6. משולשים בתוך משולש\nhttps://ronimodan73-design.github.io/aplik/share/cut/#inside\n\n7. שטח משולש במערכת צירים\nhttps://ronimodan73-design.github.io/aplik/share/cut/#axes\n\nבסיום כל חקר מתקבלת עבודת חקר עם הציורים והמסקנות של הילד. נשמח שתבקשו מהילדים: "הראו לנו מה גיליתם".\n\nהכניסה ישירה, ללא הרשמה וללא עלות. הקישורים פתוחים עד 27.3.2027.\n\nבברכה,\nצוות מתמטיקה ז׳'
team='שלום לכולם,\nמצורפת אפליקציית חקר חדשה בגאומטריה: "קשקוש שגוזר". התלמידים מציירים באצבע, גוזרים ומגלים את הכלל לבד.\nבדף הזה בוחרים נושא, לוחצים "להעתיק הודעה לתלמידים" ומדביקים בקבוצת הכיתה:\n'+B+'morot.html\nבסוף כל חקר התלמיד שולח לכם את עבודת החקר שלו.\nהקישורים פתוחים עד 27.3.2027.\nרוני'
kids='היי! ✏️\n\nיש לכם אצבע? מעולה, זה כל מה שצריך.\n\nציירו עכשיו משולש. איזה שבא לכם, גם עקום. האפליקציה תהפוך אותו לחידה, ואתם תגזרו, תקפלו ותגלו את הסוד שלו 🔎\n\n👇 נכנסים ומקשקשים:\nhttps://ronimodan73-design.github.io/aplik/share/cut/\n\nלמה כדאי?\n✂️ כי מה שמגלים לבד זוכרים יותר טוב ממה שמשננים.\n🙌 כי מותר לטעות. מקבלים רמז ומנסים שוב.\n💪 כי זוויות ומשולשים חוזרים בהמשך, ומי שמבין אותם עכשיו יהיה לו קל יותר.\n😎 כי סוף סוף מותר לקשקש במתמטיקה.\n\nלא חייבים לסיים הכול היום. מתחילים בחקר אחד קצר.\n\nבסוף לוחצים "לשלוח למורה בוואטסאפ", ואני אראה מה ציירתם ומה גיליתם.\n\nאתגר: מי יצליח לגזור 8 חלקים? 😉'
M={**msg,'kids':kids,'par':par,'team':team}
cards=''.join(f'<section><h2>{n}</h2><p>{d}</p><button data-m="{k}">להעתיק הודעה לתלמידים</button><a href="./#{k}">לנסות בעצמי</a></section>' for k,n,d in T)
h=f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
META<title>קשקוש שגוזר – למורים</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
FONTS
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#16205a;font:400 17px/1.5 Assistant,Arial}}
header{{background:#2340b8;color:#fff;padding:26px 18px 28px}}.in{{max-width:760px;margin:auto}}
h1{{font:600 40px/1.05 Fredoka,Arial;margin:0 0 8px}}header p{{margin:0;font-size:18px}}
h2{{font:600 25px/1.15 Fredoka,Arial;margin:0 0 4px}}section{{padding:20px 18px;border-bottom:2px solid #dfe4fb}}section p{{margin:0 0 12px}}
button{{font:800 18px/1.2 Assistant,Arial;border:0;border-radius:16px;background:#ffd23f;color:#16205a;min-height:54px;padding:12px 20px;width:100%;cursor:pointer}}
a{{display:block;text-align:center;color:#2340b8;font-weight:800;padding:12px;min-height:44px}}
.big{{background:#ffd23f}}.big button{{background:#16205a;color:#fff}}.big a{{color:#16205a}}
pre{{font:400 16px/1.55 Assistant,Arial;white-space:pre-wrap;overflow-wrap:anywhere;background:#eef1fd;border-radius:14px;padding:14px;margin:12px 0 0}}summary{{font-weight:800;min-height:44px;padding:10px 0;cursor:pointer}}
.sig{{display:flex;gap:10px;align-items:center;justify-content:center;padding:18px;font-size:14px}}.sig img{{height:30px}}
ul{{margin:6px 0 0;padding-inline-start:20px}}button:focus-visible,a:focus-visible{{outline:3px solid #e0357a;outline-offset:2px}}
</style></head><body><header><div class="in"><h1>קשקוש שגוזר</h1><p>בוחרים נושא, מעתיקים הודעה ומדביקים בוואטסאפ.</p></div></header><div class="in"><section class="big"><h2>הודעה לתלמידים</h2><p>הזמנה אחת לכל החקרים, ולמה כדאי.</p><button data-m="kids">להעתיק הודעה לתלמידים</button><details><summary>לקרוא לפני ששולחים</summary><pre id="kids"></pre></details></section>{cards}
<section class="big"><h2>הודעה להורים</h2><p>עם כל שבעת הנושאים והיתרון שבציור.</p><button data-m="par">להעתיק הודעה להורים</button><details><summary>לקרוא לפני ששולחים</summary><pre id="par"></pre></details></section>
<section><h2>הודעה לצוות</h2><p>למורות ולמורים של השכבה.</p><button data-m="team">להעתיק הודעה לצוות</button><details><summary>לקרוא לפני ששולחים</summary><pre id="team"></pre></details></section>
<section><h2>רמות החשיבה בכל חקר</h2><ul><li><b>יצירה:</b> התלמיד מצייר וגוזר בעצמו.</li><li><b>השערה:</b> מה יקרה? מנחשים לפני שבודקים.</li><li><b>הבנה:</b> מה נשאר אותו דבר בכל הניסויים?</li><li><b>יישום:</b> מוצאים מידה חסרה.</li><li><b>ניתוח טעות:</b> נבו או נועה טעו. איפה?</li><li><b>הנמקה:</b> למה זה תמיד קורה?</li></ul></section></div>
<div class="sig"><img alt="שחקים" src="LOGO">ערכה: רוני מודן · פתוח עד 27.3.2027</div>
<script>const M={json.dumps(M,ensure_ascii=False)};for(const k of['kids','par','team'])document.getElementById(k).textContent=M[k];
document.querySelectorAll('button').forEach(b=>{{const t=b.textContent;b.onclick=async()=>{{let ok=false;try{{await navigator.clipboard.writeText(M[b.dataset.m]);ok=true}}catch{{const a=document.createElement('textarea');a.value=M[b.dataset.m];document.body.append(a);a.select();try{{ok=document.execCommand('copy')}}catch{{}}a.remove()}}b.textContent=ok?'הועתק! עכשיו מדביקים בוואטסאפ':'לא הועתק. נסו שוב';setTimeout(()=>b.textContent=t,3500)}}}})</script></body></html>'''
import re
i=open('index.html').read();F=i[i.index('@font-face'):i.index(':root{')];logo=re.search(r'data:image/png;base64,[^"]+',i).group(0)
open('morot.html','w').write(h.replace('FONTS',F).replace('LOGO',logo))
