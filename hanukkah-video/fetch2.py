import json, subprocess, time
UA = 'ClassVideoBot/1.0 (educational, low-volume)'
want = ["Running Fanfare","Monkeys Spinning Monkeys","Enchanted Journey","Unity","Bathed in the Light","A Little Faith","Reaching Out","Inner Light"]
picks = {p['title'][5:].replace('Kevin MacLeod - ','').replace('.ogg',''): p['url'].split('?')[0] for p in json.load(open('picks.json'))}
for n in want:
    url = picks.get(n); fn = n.replace(' ','_') + '.ogg'
    if not url: print('no url', n); continue
    for attempt in range(6):
        subprocess.run(['curl','-sS','-m','180','-A',UA,'-o',fn,url])
        ok = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fn],capture_output=True,text=True).stdout.strip()
        if ok: print('ok', fn, ok, flush=True); break
        print('retry', fn, flush=True); time.sleep(90)
    time.sleep(45)
