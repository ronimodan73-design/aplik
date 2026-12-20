const fs=require('fs');const h=fs.readFileSync('/home/claude/aplik/apps/h8_mid29.html','utf8');
const a=h.indexOf('<script>\nconst $=');const b=h.indexOf("const TL=['★ ידע'");
let code=h.slice(a+9,b).replace("const $=s=>document.querySelector(s);const V=$('#view');","const $=()=>({});const V={};");
global.localStorage={getItem:()=>null,setItem:()=>{}};
eval(code+`
const st=t=>String(t).replace(/<\\/tr>/g,' | ').replace(/<\\/t[dh]>/g,' ; ').replace(/<br>|<\\/div>/g,' / ').replace(/<[^>]+>/g,'').replace(/\\s+/g,' ').trim();
let out='';LEVELS.forEach(L=>{out+='\\n######## רמה '+L.n+': '+L.t+'\\n';L.ladder.forEach(e=>{for(let k=0;k<(global.NS||3);k++){const q=e.g();
 out+='\\n['+q.kind+'] נושא '+APP.rc[q.kind]+'\\nשאלה: '+st(q.text)+'\\n';
 if(q.ans)out+='תשובה: '+q.ans.map(x=>(x.label||'')+' '+x.val+' '+(x.unit||'')).join(' ; ')+'\\n';
 if(q.choice)out+='אפשרויות: '+q.choice.map(st).join(' | ')+'  ← נכון: '+st(q.choice[q.correct])+'\\n';
 if(q.work)out+='שלבים: '+q.work.map(w=>st(w.t)+' => '+(w.ans?w.ans.map(x=>x.val).join(','):st(w.choice[w.correct]))+(w.why?' ('+st(w.why)+')':'')).join(' || ')+'\\n';
 out+='הראו לי: '+(q.lines||[]).map(st).join(' / ')+'\\nכלל: '+st(q.rule)+' | מוקש: '+st(q.trick||'')+'\\n';}})});
out+='\\n######## שאלות בזק\\n'+QUICK.map(q=>st(q[0])+' => '+st(q[1])).join('\\n');
out+='\\n######## כרטיסי הסבר\\n'+RECAP.map(c=>c.h+': '+c.says.map(st).join(' / ')+' | זוכרים: '+c.what).join('\\n');
require('fs').writeFileSync('/home/claude/h8kit/review_dump.txt',out);console.log(out.length);`);
