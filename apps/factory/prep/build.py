# Builds exam-prep apps: python3 build.py  (run from this folder)
# engine.html = shared engine; <slug>.js = content (D.summary, D.tips, D.flash, R questions, D.svg, D.know)
import os
APPS=[('yachas','prep_ratio','יחס','יחס'),('pilug','prep_pilug','חוק הפילוג','פילוג'),('achuzim','prep_percent','אחוזים','אחוזים'),('maagal','prep_circle','מעגל ועיגול','מעגל'),('zaviot','prep_angles','זוויות מתאימות ומתחלפות','זוויות'),('kimia','prep_kimia','שפת הכימאים','כימיה','הכנה למבחן בכימיה'),('shchiut','prep_freq','שכיחות ושכיחות יחסית','שכיחות'),('shvei','prep_iso','משולש שווה שוקיים','שווה שוקיים','הכנה למבחן – משולש שווה שוקיים'),('func1','prep_func1','פונקציות והנדסה אנליטית','פונקציות','מבחן 1 – פונקציות והנדסה אנליטית'),('chelkiki','prep_particles','המודל החלקיקי','מודל חלקיקי','מדעים – כיתה ח׳ · הכנה למבחן'),('dfus','prep_dfus','הדפוס – המצאה ששינתה את העולם','דפוס','כיתה ח׳ · הכנה למבחן – הדפוס'),('ivrit1','prep_hebrew','עברית – מבחן מחצית א׳','עברית','עברית · הכנה למבחן מחצית א׳ · 14.12.26'),('mechuvanim','prep_signed','מספרים מכוונים','מכוונים','כיתה ז׳ · הכנה לבוחן במספרים מכוונים')]
e=open('engine.html').read()
for a in APPS:
  src,slug,full,short=a[:4]
  d=open(src+'.js').read()+"\nD.Q=R.map(function(r){return {t:r[0],l:r[1],q:r[2],o:r[3],e:r[4],d:r[5],w:r[6],m:r[7]};});\nif(!D.svg)D.svg={};\n"
  h=e.replace('/*DATA*/',d).replace('/*TITLE*/',full+' – הכנה למבחן')
  head=f'<link rel="manifest" href="{slug}.webmanifest">\n<link rel="apple-touch-icon" href="icon-{slug}-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="{short}">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="theme-color" content="#1e1b4b">\n'
  h=h.replace('<style>',head+'<style>',1).replace('<div class="foot">ערכה: רוני מודן</div>','<div class="foot">ערכה: רוני מודן · שחקים</div>').replace('home();\n</script>',"home();\nif('serviceWorker' in navigator){navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});}\n</script>")
  if len(a)>4: h=h.replace('הכנה למבחן – כיתה ח׳ א1',a[4])
  open(os.path.join('..','..',slug+'.html'),'w').write(h)
print('built',len(APPS))
