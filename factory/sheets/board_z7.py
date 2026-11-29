# -*- coding: utf-8 -*-
"""שורה מוכנה ללוח לכל שיעור בז׳: בכיתה (ספר + דף עבודה) ובבית (ספר + דף עבודה), עם משימות החובה.
נקרא מתוך דף העבודה עצמו, כך שהמספרים תמיד תואמים לדף. משמש את teachers.html ואת plan.html."""
import re
WS = re.compile(r'[,;]?\s*(?:ו?אחר כך |ו|ה)?משימות <span class="m">(?:1–10|11–20)</span>(?: בדף לפני הספר)?\.?')

def _book(txt):
    b = WS.sub('', txt).strip()
    b = re.sub(r'^ספר\s+', '', b).rstrip(' ,;')
    return b + ('' if b.endswith('.') or not b else '.')

def board(path):
    try: s = open(path, encoding='utf-8').read()
    except OSError: return ''
    row = lambda nm: (re.search(r'<tr><th>' + nm + r'</th><td colspan="3">(.*?)</td></tr>', s, re.S) or [None, ''])[1]
    cut = s.find('id="home"')
    nums = lambda part: re.findall(r'<span class="n">משימה (\d+)</span><span class="lv">[^<]*</span>(<span class="must">)?', part)
    def part(title, txt, lst, cls):
        if not lst: return ''
        rng = f'{lst[0][0]} עד {lst[-1][0]}'; must = ', '.join(n for n, mu in lst if mu)
        bk = _book(txt)
        return (f'<div class="bp {cls}"><div class="pt">{title}</div>'
                + (f'<div class="bl bk"><b>ספר:</b> {bk}</div>' if bk else '')
                + f'<div class="bl ws"><b>דף עבודה:</b> משימות {rng}' + (f' · <b>חובה:</b> {must}' if must else '') + '</div></div>')
    c = part('בכיתה', row('בכיתה'), nums(s[:cut]), 'pc'); h = part('בבית', row('בבית'), nums(s[cut:]), 'ph')
    if not (c or h): return ''
    return ('<div class="board"><div class="bh">📋 לכתוב על הלוח</div>' + c + h +
            '<div class="cps"><button class="cp" type="button" data-w="all">📋 העתקה ללוח</button>'
            '<button class="cp cm" type="button" data-w="home">📋 העתקה למשוב (שיעורי בית)</button></div><!--/board--></div>')

CSS = (".board{position:relative;z-index:3;background:#f7f9fc;border:1px dashed #9aa5b1;border-radius:12px;padding:8px 10px;margin:8px 0 2px;font-size:14px;line-height:1.55}"
       ".bh{font-weight:700;color:#1f4e8c;margin-bottom:4px}.bp{border-radius:10px;padding:6px 8px;margin:4px 0}.bp.pc{background:#e8f5ee}.bp.ph{background:#fff4e5}"
       ".pt{font-weight:700;font-size:15px}.pc .pt::before{content:'✏️ '}.ph .pt::before{content:'🏠 '}.bk b::before{content:'📖 '}.ws b:first-child::before{content:'📄 '}"
       ".bl{padding-right:4px}.bl .m{direction:ltr;unicode-bidi:isolate}"
       ".cps{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.cp{min-height:50px;font:700 15px 'Rubik',sans-serif;border:2px solid #1f6fd1;color:#1f6fd1;background:#fff;border-radius:12px;padding:6px 8px;cursor:pointer;touch-action:manipulation}"
       ".cp.cm{border-color:#7b2cbf;color:#7b2cbf}.cp.okc{background:#0f8a5f;border-color:#0f8a5f;color:#fff}@media print{.cps{display:none}}")

JS = r"""(function(){
function cpy(x,b,lab){var ok=function(){b.textContent='✓ הועתק! אפשר להדביק';b.classList.add('okc');setTimeout(function(){b.textContent=lab;b.classList.remove('okc')},1800)};
 var ta=document.createElement('textarea');ta.value=x;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);
 ta.focus();ta.select();ta.setSelectionRange(0,x.length);var done=false;try{done=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);
 if(done){ok();return}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(ok,function(){prompt('העתיקו את הטקסט:',x)})}else prompt('העתיקו את הטקסט:',x)}
function txt(p,head){var o=head?[p.querySelector('.pt').innerText]:[];p.querySelectorAll('.bl').forEach(function(l){o.push(l.innerText)});return o.join('\n')}
document.querySelectorAll('.board .cp').forEach(function(b){var lab=b.textContent;b.onclick=function(e){e.preventDefault();e.stopPropagation();var bd=b.closest('.board');
 var x=b.dataset.w=='home'?txt(bd.querySelector('.ph'),false):[].map.call(bd.querySelectorAll('.bp'),function(p){return txt(p,true)}).join('\n\n');cpy(x,b,lab)}});})();"""
