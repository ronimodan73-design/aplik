import subprocess,re,os,shutil
M={'eq':('Equations animation.html','equations'),'ratio':('Ratio animation.html','ratio'),'pyth':('Pythagoras animation.html','pythagoras'),'slope':('Slope animation.html','slope'),'neg':('Neg animation.html','negatives'),'stat':('Stat animation.html','bar-charts'),'eqas':('Eqas animation.html','equations-add-sub'),'eq8':('Eq8 animation.html','equations-h8'),'like':('Like animation.html','like-terms'),'eq8b':('Eq8b animation.html','equations-h8-more'),'iso':('Iso animation.html','isosceles-triangle'),'func':('Func animation.html','function-machine'),'func0':('Func0 animation.html','machine-easy'),'story':('Story animation.html','taxi-story'),'freq':('Freq animation.html','frequency'),'median':('Median animation.html','median'),'mean':('Mean animation.html','mean'),'topic:equations':('Topic-equations animation.html','equations-topic'),'div':('Div animation.html','divide-negatives'),'mean5':('Mean5 animation.html','mean-challenge'),'g7mul':('G7mul animation.html','g7-mul-div'),'g7add':('G7add animation.html','g7-add-sub'),'g7abs':('G7abs animation.html','g7-absolute'),'g7line':('G7line animation.html','g7-number-line'),'g7adj':('G7adj animation.html','g7-adjacent-angles'),'g7grad':('G7grad animation.html','g7-graded-writing'),'h8grad':('H8grad animation.html','h8-graded-equation'),'tcirc':('Tcirc animation.html','table-circle'),'tpar':('Tpar animation.html','table-parallel'),'tgraph':('Tgraph animation.html','table-graph'),'tcoord':('Tcoord animation.html','table-coord')}
for k,(src,dst) in M.items():
    subprocess.run(['python3','build.py',k],check=True,capture_output=True)
    out=f'../../boards/{dst}.html'; old=open(out,encoding='utf-8').read() if os.path.exists(out) else ''
    m=re.search(r'<script id="roni-expire">.*?</script>',old,re.S); tag=m.group(0) if m else None
    shutil.copy(src,out); subprocess.run(['python3','../../tools/add_expiry.py',out],check=True,capture_output=True)
    s=open(out,encoding='utf-8').read()
    if tag: s=re.sub(r'<script id="roni-expire">.*?</script>',lambda m:tag,s,count=1,flags=re.S)
    open(out,'w',encoding='utf-8').write(s)
    print(dst, re.search(r'var E="([\d-]+)"',s).group(1))
