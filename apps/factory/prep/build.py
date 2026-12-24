# Builds exam-prep apps: python3 build.py [slug ...]  (run from this folder; with slugs = only those apps)
# engine.html = shared engine; <slug>.js = content (D.summary, D.tips, D.flash, R questions, D.svg, D.know)
import os,sys,base64
APPS=[('yachas','prep_ratio','יחס','יחס'),('pilug','prep_pilug','חוק הפילוג','פילוג'),('achuzim','prep_percent','אחוזים','אחוזים'),('maagal','prep_circle','מעגל ועיגול','מעגל'),('zaviot','prep_angles','זוויות מתאימות ומתחלפות','זוויות'),('kimia','prep_kimia','שפת הכימאים','כימיה','הכנה למבחן בכימיה'),('shchiut','prep_freq','שכיחות ושכיחות יחסית','שכיחות'),('shvei','prep_iso','משולש שווה שוקיים','שווה שוקיים','הכנה למבחן – משולש שווה שוקיים'),('func1','prep_func1','פונקציות והנדסה אנליטית','פונקציות','מבחן 1 – פונקציות והנדסה אנליטית'),('chelkiki','prep_particles','המודל החלקיקי','מודל חלקיקי','מדעים – כיתה ח׳ · הכנה למבחן'),('dfus','prep_dfus','הדפוס – המצאה ששינתה את העולם','דפוס','כיתה ח׳ · הכנה למבחן – הדפוס'),('ivrit1','prep_hebrew','עברית – מבחן מחצית א׳','עברית','עברית · הכנה למבחן מחצית א׳ · 14.12.26'),('aravit1','prep_arabic','ערבית – המילים המוקפות','ערבית','ערבית · רק המילים המוקפות · מבחן 20–21.12'),('mechuvanim','prep_signed','מספרים מכוונים','מכוונים','כיתה ז׳ · הכנה לבוחן במספרים מכוונים'),('h8mivhan','prep_h8_exam','מוכנים למבחן ח׳','מבחן ח׳','כיתה ח׳ · הכנה למבחן 29.12'),('tanakh1','prep_tanakh','מלכות שלמה – מלכים א׳, פרקים א׳–ה׳','תנ״ך','תנ״ך · כיתה ח׳ · מבחן 27.12')]
e=open('engine.html').read()
BASE='https://ronimodan73-design.github.io/aplik/apps/'
def og(slug,full):  # WhatsApp/link preview: a square picture + title instead of a bare link
  img=('og-'+slug+'.jpg') if os.path.exists(os.path.join('..','..','og-'+slug+'.jpg')) else ('icon-'+slug+'-512.png')
  return (f'<meta property="og:type" content="website">\n<meta property="og:title" content="{full} – בחנו את עצמכם">\n'
          f'<meta property="og:description" content="תרגול · בוחן בזק · הסבר על כל טעות · ערכה: רוני מודן · שחקים">\n'
          f'<meta property="og:url" content="{BASE}{slug}.html">\n<meta property="og:image" content="{BASE}{img}">\n'+
          (f'<meta property="og:image:width" content="600">\n<meta property="og:image:height" content="600">\n' if img.startswith('og-') else '')+'<meta name="twitter:card" content="summary">\n')
ONLY=sys.argv[1:]
for a in APPS:
  if ONLY and a[1] not in ONLY: continue
  src,slug,full,short=a[:4]
  d=open(src+'.js').read()+"\nD.Q=R.map(function(r){return {t:r[0],l:r[1],q:r[2],o:r[3],e:r[4],d:r[5],w:r[6],m:r[7]};});\nif(!D.svg)D.svg={};\n"
  h=e.replace('/*DATA*/',d).replace('/*TITLE*/',full+' – הכנה למבחן')
  head=f'<link rel="manifest" href="{slug}.webmanifest">\n<link rel="apple-touch-icon" href="icon-{slug}-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="{short}">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="theme-color" content="#1e1b4b">\n'+og(slug,full)
  h=h.replace('<style>',head+'<style>',1).replace('<div class="foot">ערכה: רוני מודן</div>','<div class="foot">ערכה: רוני מודן · שחקים</div>').replace('home();\n</script>',"home();\nif('serviceWorker' in navigator){navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});}\n</script>")
  if 'D.css=' in d: h=h.replace("var Q=D.Q","document.head.insertAdjacentHTML('beforeend','<style>'+D.css+'</style>');var Q=D.Q",1)
  if 'guided:1' in d:  # לוגו שחקים בתחתית + כותרת משנה
    logo=base64.b64encode(open('logo-small.png','rb').read()).decode()
    h=h.replace('<div class="foot">','<div class="foot brand"><img alt="שחקים" src="data:image/png;base64,'+logo+'"><span>',1).replace('· שחקים</div>','· שחקים</span></div>',1).replace("(D.sub||'')","'"+a[4]+"'")
  if len(a)>4: h=h.replace('הכנה למבחן – כיתה ח׳ א1',a[4])
  open(os.path.join('..','..',slug+'.html'),'w').write(h)
print('built',len(ONLY) or len(APPS))
