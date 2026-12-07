import subprocess,re,os,shutil
M={'eq':('Equations animation.html','equations'),'ratio':('Ratio animation.html','ratio'),'pyth':('Pythagoras animation.html','pythagoras'),'slope':('Slope animation.html','slope'),'neg':('Neg animation.html','negatives'),'stat':('Stat animation.html','bar-charts'),'eqas':('Eqas animation.html','equations-add-sub')}
for k,(src,dst) in M.items():
    subprocess.run(['python3','build.py',k],check=True,capture_output=True)
    out=f'../../boards/{dst}.html'; old=open(out,encoding='utf-8').read()
    tag=re.search(r'<script id="roni-expire">.*?</script>',old,re.S).group(0)
    shutil.copy(src,out); subprocess.run(['python3','../../tools/add_expiry.py',out],check=True,capture_output=True)
    s=open(out,encoding='utf-8').read(); s=re.sub(r'<script id="roni-expire">.*?</script>',lambda m:tag,s,count=1,flags=re.S); open(out,'w',encoding='utf-8').write(s)
    print(dst, re.search(r'var E="([\d-]+)"',tag).group(1))
