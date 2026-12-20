import re,sys
A='/home/claude/aplik/apps/'
h=open(A+'z7_mid28.html').read().split('\n')
s=[i for i,l in enumerate(h) if l.startswith('/*META')][0]
e=[i for i,l in enumerate(h) if l.startswith("const TL=['★ ידע'")][0]
content=open('/home/claude/h8kit/h8_mid29.js').read().rstrip('\n').split('\n')
out='\n'.join(h[:s]+content+['']+h[e:])
R=[('z7_mid28.webmanifest','h8_mid29.webmanifest'),('icon-z7_mid28-','icon-h8_mid29-'),
 ('<title>הכנה למבחן סוף מחצית א׳ · ז׳ · ערכה: רוני מודן</title>','<title>הכנה למבחן · ח׳ א2 · ערכה: רוני מודן</title>'),
 ('content="מבחן מחצית ז׳"','content="מבחן ח׳"'),('<b>הכנה למבחן סוף מחצית א׳ · ז׳<small','<b>הכנה למבחן · ח׳ א2<small'),
 ('../share/z7kids/apps.html','../share/h8kids/apps.html'),('/* חסימת העתקה מהמבחן (28.12)','/* חסימת העתקה מהמבחן (29.12)'),
 ('per=[4,5,4,4,4,4,4,4,2]','per=[4,4,4,4,4,4,4,4,3]')]
for a,b in R:
    n=out.count(a); assert n>=1,(a,n); out=out.replace(a,b)
# exam block
i=out.index('const EXAM_BLOCK=['); j=out.index('];',i)+2
EB=["125°","110°","3 : 5","2 : 5","180 ₪","250 ₪","נעליים","מעיל","עפרונות","טלפון","אופניים","גלגל","בוחן","(−4, −3)","(−4, 3)","(4, −3)","(−3, −4)","(−3, 4)","(3, −4)","5x − 3 + 2x","2(x − 3) = x + 5","5x − 4 + 2x","3(x − 2) = 2x + 5","רדיוס 10 ","רדיוס 20 ","קוטר של 60","קוטר של 50","הניצבים 6 ו־8","הניצבים 8 ו־6"," 30 תלמידים"," 20 תלמידים"]
out=out[:i]+'const EXAM_BLOCK='+repr(EB).replace("'",'"')+';'+out[j:]
# video link per missing skill
i=out.index('function vidFor(k)'); j=out.index('\n',i)
j2=out.index('\n',j+1)
vf=r'''function vidFor(k){k=String(k||'');var M=[[/אחוז|הנחה|השלם/,'t0'],[/משוואה|כינוס|פילוג|מינוס|פתרון|הטעות/,'t1'],[/זוויות|מקבילים|לזוג|טענה|שלבים/,'t2'],[/יחס|אפשרי/,'t3'],[/קטע|פיתגורס|משולש|ניצב/,'t4'],[/שכיח|פעמים|תא חסר/,'t5'],[/חציון|ממוצע|החסר/,'t5'],[/ציר|x|y|ליחידה|טבלה|קבוע/,'t6'],[/רדיוס|היקף|שטח עיגול|קוטר|פי כמה/,'t7']];
for(var i=0;i<M.length;i++)if(M[i][0].test(k))return '<br><a class="btn sec" style="display:inline-block;margin-top:6px;text-decoration:none" href="../share/h8kids/videos.html#'+M[i][1]+'">🎬 סרטון על זה</a>';return '';}'''
out=out[:i]+vf+out[j2:]
assert 'z7kids' not in out, [m.start() for m in re.finditer('z7kids',out)]
out=out.replace('heV=vs.find(v=>/^he|^iw/i.test(v.lang))||null;','const he=vs.filter(v=>/^he|^iw/i.test(v.lang));heV=he.find(v=>/natural|online|neural|google|hila|avri|carmit/i.test(v.name))||he[0]||null;')
open(A+'h8_mid29.html','w').write(out)
print('ok',len(out))
