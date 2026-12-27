from playwright.sync_api import sync_playwright
from PIL import Image
MOCK="""window.SPOKE=[];window.speechSynthesis.getVoices=()=>[{lang:'he-IL',name:'x'}];
window.SpeechSynthesisUtterance=function(t){this.text=t};window.speechSynthesis.cancel=()=>{};window.speechSynthesis.speak=u=>{SPOKE.push(u.text);setTimeout(()=>u.onstart&&u.onstart(),5);setTimeout(()=>u.onend&&u.onend(),120)};
window.webkitSpeechRecognition=window.SpeechRecognition=class{start(){window.REC=this;setTimeout(()=>this.onstart&&this.onstart(),5)}abort(){}};
window.HEAR=t=>{const x=window.REC;const r=[{transcript:t}];r.isFinal=true;x.onresult({results:[r]})};"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
  for w,h,v in((390,844,1),(360,640,1),(390,780,0)):
    g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);e=[];g.on('pageerror',lambda x:e.append(str(x)))
    g.add_init_script(MOCK if v else "delete window.SpeechRecognition;delete window.webkitSpeechRecognition;");g.goto('file:///home/claude/blichalon/out/index.html');g.wait_for_timeout(400);S=[]
    def s():
      f=f'/tmp/v{w}{v}_{len(S)}.png';g.screenshot(path=f);S.append(Image.open(f).convert('RGB'))
      bad=g.evaluate("""()=>[...document.querySelectorAll('#card>*,#bub>*,.line>*')].filter(e=>{const r=e.getBoundingClientRect(),q=(e.closest('#card')||e.closest('#bub')).getBoundingClientRect();return r.width&&(r.top<q.top-1||r.bottom>q.bottom+1||r.left<-1||r.right>innerWidth+1)}).map(e=>e.textContent.slice(0,25))""")
      if bad:print('גלישה',w,len(S)-1,bad)
    def hear(t,ms=400):
      g.wait_for_timeout(250)
      if not g.evaluate("document.getElementById('mic').classList.contains('on')"):g.click('#mic');g.wait_for_timeout(60)
      g.evaluate("t=>HEAR(t)",t);g.wait_for_timeout(ms)
    def dial(k):
      for _ in range(abs(k)):g.click('[data-k=up]' if k>0 else '[data-k=dn]')
      g.click('[data-k=fly]');g.wait_for_timeout(abs(k)*480+900)
    def nxt():
      g.wait_for_selector('[data-k=next]',timeout=15000);g.wait_for_timeout(500);s();g.click('[data-k=next]');g.wait_for_timeout(3500 if v else 5500)
    def tap(vv):
      y=g.evaluate("v=>{const H=innerHeight,ch=document.getElementById('card').offsetHeight;return 122+(5-v)*(H-ch-122-20)/10}",vv);g.mouse.click(150,y)
    s();g.click('#go');g.wait_for_timeout(500);s()
    if v:
      hear('תרד שתיים',150);s();nxt();s()
      hear('מינוס אחת',700);s();hear('שלוש',2600);s();hear('למטה',800);s();hear('אחת');nxt()
      hear('תעלה 6');nxt();s();hear('כן נכון',4500);g.wait_for_timeout(1200);s();tap(-1);g.wait_for_timeout(5500);hear('מינוס חמש');nxt()
      s();hear('תעלה שבע');nxt();s();tap(-3);g.wait_for_timeout(700);s();hear('נכון',2600);s();hear('תרד ארבע')
      g.wait_for_selector('[data-k=next]',timeout=15000);g.wait_for_timeout(3000);s();g.click('[data-k=next]');g.wait_for_timeout(300);s()
      if w==390:print(' / '.join(g.evaluate('SPOKE')))
    else:
      g.wait_for_timeout(2500);dial(-1);g.wait_for_timeout(1500);s();dial(-1);nxt();dial(-4);nxt();dial(6);nxt();g.click('[data-k=n]');g.wait_for_timeout(1800);tap(-5);nxt();dial(7);nxt();tap(-2);g.wait_for_timeout(3000);g.click('[data-k=n]');g.wait_for_timeout(2500);s();dial(-6)
      g.wait_for_selector('[data-k=next]',timeout=15000);g.click('[data-k=next]');g.wait_for_timeout(300);s()
    print(w,v,e,g.inner_text('#sum').replace('\n',' | '));c=6;W=S[0].width//2;H=S[0].height//2;o=Image.new('RGB',(W*c,H*((len(S)+c-1)//c)))
    for i,m in enumerate(S):o.paste(m.resize((W,H)),(i%c*W,i//c*H))
    o.save(f'/tmp/vs{w}{v}.png')
  b.close()
