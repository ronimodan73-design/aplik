#!/usr/bin/env python3
"""אולפן הקלטה לרוני — דף אחד שנפתח בטלפון.  שימוש: python3 recorder.py <episode_folder>

רוני רואה משפט אחד בכל מסך (באותיות גדולות), לוחצת "הקלטה", שומעת, מקליטה שוב אם צריך, וממשיכה.
מתחילים במשפט ניסיון אחד (בדיקת מיקרופון וקצב). בסוף: כפתור אחד ששומר קובץ ZIP עם כל ההקלטות,
בשמות שהמנוע מכיר (s01, s02...). את ה-ZIP שולחים ל-Claude בצ'אט או מעלים לתיקיית voice בדרייב.
ההקלטות לא נשלחות לשום שירות: הכול קורה בדפדפן, והמנוע משתמש בהן במקום הקול הממוחשב.
"""
import json, sys
from pathlib import Path
import voice

PAGE = r"""<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>אולפן הקלטה · __TITLE__</title>
<style>*{box-sizing:border-box;margin:0}body{font-family:system-ui,Arial,sans-serif;background:#0b0f17;color:#f5f1e8;padding:16px;max-width:760px;margin:auto}
h1{font-size:22px;text-align:center;margin:6px 0 4px}.sub{text-align:center;color:#b9c3d6;font-size:15px;margin-bottom:14px}
.card{background:#141a26;border-radius:18px;padding:22px;margin:12px 0}
.line{font-size:clamp(24px,6vw,36px);line-height:1.5;font-weight:700;min-height:4.5em}
.tip{color:#ffd166;font-size:17px;margin-top:10px}.prog{color:#b9c3d6;font-size:16px;margin-bottom:10px}
button{font:inherit;font-weight:800;border-radius:16px;border:0;min-height:62px;font-size:21px;cursor:pointer;width:100%;margin:6px 0}
#rec{background:#e63946;color:#fff}#rec.on{background:#7a1f27;animation:p 1s infinite}@keyframes p{50%{opacity:.6}}
#play{background:#24304a;color:#fff}#next{background:#ffd166;color:#111}#prev{background:transparent;color:#b9c3d6;min-height:44px;font-size:17px}
#save{background:#2ec4b6;color:#062}.row{display:flex;gap:10px}.row button{flex:1}
.done{display:inline-block;margin:3px;padding:4px 10px;border-radius:999px;background:#24304a;font-size:14px}.done.ok{background:#1f5f58}
</style></head><body>
<h1>🎙️ אולפן הקלטה</h1><div class="sub">__TITLE__ · משפט אחד בכל פעם</div>
<div class="card"><div class="prog" id="prog"></div><div class="line" id="line"></div><div class="tip" id="tip"></div></div>
<button id="rec">⏺ הקלטה</button>
<div class="row"><button id="play" disabled>▶ להקשיב</button><button id="next" disabled>הבא ←</button></div>
<button id="prev">→ חזרה למשפט הקודם</button>
<div class="card"><div id="list"></div><button id="save" disabled>💾 שמירת כל ההקלטות (ZIP)</button>
<div class="sub" style="margin-top:8px">אחרי השמירה: שלחי את הקובץ ל-Claude בצ'אט, או העלי לתיקייה voice של הפרק בדרייב.</div></div>
<script>
const LINES=__LINES__;let i=0,rec=null,chunks=[],takes={},stream=null,mime='';
const $=id=>document.getElementById(id);
function pickMime(){for(const m of ['audio/mp4','audio/webm;codecs=opus','audio/webm'])if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m;return ''}
function ext(m){return m.includes('mp4')?'m4a':'webm'}
function render(){const L=LINES[i];$('prog').textContent=(i==0?'משפט ניסיון':'סצנה '+L.id)+'  ·  '+(i+1)+' / '+LINES.length;
 $('line').textContent=L.text;$('tip').textContent=L.tip||'';$('play').disabled=!takes[L.id];$('next').disabled=!takes[L.id];
 $('next').textContent=i==LINES.length-1?'סיום ✓':'הבא ←';
 $('list').innerHTML=LINES.map(x=>`<span class="done ${takes[x.id]?'ok':''}">${x.id}${takes[x.id]?' ✓':''}</span>`).join('');
 $('save').disabled=!LINES.slice(1).every(x=>takes[x.id])}
$('rec').onclick=async()=>{if(rec&&rec.state=='recording'){rec.stop();return}
 try{stream=stream||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){alert('צריך לאשר גישה למיקרופון');return}
 mime=pickMime();chunks=[];rec=new MediaRecorder(stream,mime?{mimeType:mime}:{});rec.ondataavailable=e=>chunks.push(e.data);
 rec.onstop=()=>{takes[LINES[i].id]=new Blob(chunks,{type:rec.mimeType});$('rec').classList.remove('on');$('rec').textContent='⏺ הקלטה מחדש';render()};
 rec.start();$('rec').classList.add('on');$('rec').textContent='⏹ עצירה'};
$('play').onclick=()=>{const b=takes[LINES[i].id];if(b)new Audio(URL.createObjectURL(b)).play()};
$('next').onclick=()=>{if(i<LINES.length-1){i++;$('rec').textContent='⏺ הקלטה';render()}else $('save').scrollIntoView({behavior:'smooth'})};
$('prev').onclick=()=>{if(i>0){i--;render()}};
// ZIP פשוט בלי ספריות (שמירה בלי דחיסה)
function crc32(u){let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}
 let crc=0^-1;for(let j=0;j<u.length;j++)crc=(crc>>>8)^t[(crc^u[j])&0xFF];return(crc^-1)>>>0}
async function zip(files){const parts=[],cd=[];let off=0;const enc=new TextEncoder();
 for(const [name,blob] of files){const data=new Uint8Array(await blob.arrayBuffer()),nm=enc.encode(name),crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);
  h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);parts.push(h,nm,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  cd.push(c,nm);off+=30+nm.length+data.length}
 const size=cd.reduce((s,x)=>s+(x.byteLength||x.length),0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);
 e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,e],{type:'application/zip'})}
$('save').onclick=async()=>{const files=LINES.filter(x=>takes[x.id]).map(x=>[x.id+'.'+ext(takes[x.id].type),takes[x.id]]);
 const z=await zip(files);const a=document.createElement('a');a.href=URL.createObjectURL(z);a.download='__NAME__-voice.zip';a.click()};
render();
</script></body></html>"""


def build(ep_dir):
    ep_dir = Path(ep_dir).resolve(); ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    lines = [dict(id="test", text="שלום, אני רוני. זו בדיקה של המיקרופון.",
                  tip="משפט ניסיון: חדר שקט, הטלפון בערך 20 ס״מ מהפה. מקשיבים ובודקים שהקול ברור.")]
    for s in ep["scenes"] + [b for br in ep.get("branches", {}).values() for b in br["scenes"]]:
        if s.get("say") or s.get("speak"):
            lines.append(dict(id=s["id"], text=voice.spoken_text(s)))
    name = ep.get("output", "episode")
    page = (PAGE.replace("__TITLE__", ep.get("title", name)).replace("__NAME__", name)
            .replace("__LINES__", json.dumps(lines, ensure_ascii=False)))
    out = ep_dir / f"{name}_recording.html"; out.write_text(page, encoding="utf-8")
    print(f"recording studio: {out.name} ({len(lines) - 1} משפטים + ניסיון)")
    return out


if __name__ == "__main__":
    build(sys.argv[1])
