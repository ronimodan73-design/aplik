# -*- coding: utf-8 -*-
"""דף "משימות לכיתה ולבית" כקובץ Word (מימין לשמאל), במראה של מודל הבוחן: Open Sans, סמל שחקים בראש העמוד, תחתית.
הרצה: python3 build_docx_kit.py <content_module> <out_dir>
יוצר: student.docx (לתלמיד, עם תשובות), full.docx (עם נספח למורה)."""
import sys, os, importlib
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
FONT = 'Open Sans'
LV = {1: ('★', 'ידע'), 2: ('★★', 'יישום'), 3: ('★★★', 'הבנה ונימוק'), 4: ('★★★★', 'חשיבה')}
HEB = 'אבגדהוזחטי'

def _el(tag, **attrs):
    e = OxmlElement(tag)
    for k, v in attrs.items(): e.set(qn(k), str(v))
    return e

def rtl_par(p, align='right'):
    """פסקה מימין לשמאל. ישור לימין = ברירת המחדל של פסקה כזו (start), ולכן לא כותבים jc."""
    pPr = p._p.get_or_add_pPr()
    pPr.append(_el('w:bidi'))
    if align == 'center': p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    return p

def run(p, text, size=12.5, bold=False, underline=False, color=None, shade=None):
    r = p.add_run(text)
    r.font.name = FONT; r.font.size = Pt(size); r.bold = bold; r.underline = underline
    rPr = r._r.get_or_add_rPr()
    rf = rPr.find(qn('w:rFonts'))
    if rf is None: rf = _el('w:rFonts'); rPr.insert(0, rf)
    for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): rf.set(qn(a), FONT)
    rPr.append(_el('w:rtl'))
    if bold: rPr.append(_el('w:bCs'))
    rPr.append(_el('w:szCs', **{'w:val': int(size * 2)}))
    if color: r.font.color.rgb = RGBColor.from_string(color)
    if shade: rPr.append(_el('w:shd', **{'w:val': 'clear', 'w:color': 'auto', 'w:fill': shade}))
    return r

def spacing(p, before=0, after=0, line=None, exact=False):
    pf = p.paragraph_format
    pf.space_before = Mm(before); pf.space_after = Mm(after)
    if line: pf.line_spacing = Mm(line) if exact else line
    if exact: pf.line_spacing_rule = 4  # EXACTLY

def border(p, sides=('bottom',), sz=4, between=False):
    pPr = p._p.get_or_add_pPr()
    b = _el('w:pBdr')
    for s in sides + (('between',) if between else ()):
        b.append(_el('w:' + s, **{'w:val': 'single', 'w:sz': sz, 'w:space': 1, 'w:color': '000000'}))
    pPr.append(b)

def box(p, sz=8):
    border(p, ('top', 'left', 'bottom', 'right'), sz)

def keep(p, nxt=True):
    p.paragraph_format.keep_with_next = nxt; p.paragraph_format.keep_together = True

def field(p, code, size=9):
    r = run(p, '', size)
    for tag, extra in (('w:fldChar', {'w:fldCharType': 'begin'}), ('w:instrText', None), ('w:fldChar', {'w:fldCharType': 'end'})):
        if tag == 'w:instrText':
            e = OxmlElement(tag); e.set(qn('xml:space'), 'preserve'); e.text = f' {code} '
        else: e = _el(tag, **extra)
        r._r.append(e)

def fixed(t, widths):
    tblPr = t._tbl.tblPr
    tblPr.append(_el('w:tblLayout', **{'w:type': 'fixed'}))
    grid = t._tbl.tblGrid
    for gc, w in zip(grid.findall(qn('w:gridCol')), widths): gc.set(qn('w:w'), str(int(w * 56.7)))
    for row in t.rows:
        for c, w in zip(row.cells, widths): c.width = Mm(w)

def table_rtl(t):
    tblPr = t._tbl.tblPr
    tblPr.append(_el('w:bidiVisual'))

def cell_text(c, text, bold=False, size=11):
    p = c.paragraphs[0]; rtl_par(p); spacing(p, .3, .3); run(p, text, size, bold)
    trPr = c._tc.getparent().get_or_add_trPr()
    if trPr.find(qn('w:cantSplit')) is None: trPr.append(_el('w:cantSplit'))

P_ORDER = ['pStyle','keepNext','keepLines','pageBreakBefore','framePr','widowControl','numPr','suppressLineNumbers','pBdr','shd','tabs','suppressAutoHyphens','kinsoku','wordWrap','overflowPunct','topLinePunct','autoSpaceDE','autoSpaceDN','bidi','adjustRightInd','snapToGrid','spacing','ind','contextualSpacing','mirrorIndents','suppressOverlap','jc','textDirection','textAlignment','textboxTightWrap','outlineLvl','divId','cnfStyle','rPr','sectPr','pPrChange']
R_ORDER = ['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath']
def normalize(doc):
    W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    parts = [doc.element.body] + [s.header._element for s in doc.sections] + [s.footer._element for s in doc.sections]
    for root in parts:
        for tag, order in (('pPr', P_ORDER), ('rPr', R_ORDER)):
            for el in root.iter(W + tag):
                kids = list(el)
                def key(k):
                    n = k.tag.replace(W, '')
                    return order.index(n) if n in order else 999
                kids.sort(key=key)
                for k in kids: el.remove(k)
                for k in kids: el.append(k)

def setup(doc, footer_text):
    s = doc.sections[0]
    s.page_width, s.page_height = Mm(210), Mm(297)
    s.top_margin, s.bottom_margin, s.left_margin, s.right_margin = Mm(22), Mm(18), Mm(15), Mm(15)
    s.header_distance, s.footer_distance = Mm(8), Mm(7)
    st = doc.styles['Normal']; st.font.name = FONT; st.font.size = Pt(12.5)
    st.element.rPr.rFonts.set(qn('w:cs'), FONT)
    hp = s.header.paragraphs[0]; rtl_par(hp, 'center'); spacing(hp, 0, 0)
    hp.add_run().add_picture(os.path.join(HERE, 'logo_s.png'), height=Mm(9))
    border(hp, ('bottom',), 18)
    fp = s.footer.paragraphs[0]; rtl_par(fp, 'center'); border(fp, ('top',), 4)
    run(fp, footer_text + '  |  עמוד ', 9); field(fp, 'PAGE'); run(fp, ' מתוך ', 9); field(fp, 'NUMPAGES'); run(fp, '  |  ערכה: רוני מודן · שחקים', 9)

def tabline(p):
    from docx.enum.text import WD_TAB_ALIGNMENT, WD_TAB_LEADER
    p.paragraph_format.tab_stops.add_tab_stop(Mm(176), WD_TAB_ALIGNMENT.END, WD_TAB_LEADER.LINES if hasattr(WD_TAB_LEADER,'LINES') else WD_TAB_LEADER.HEAVY)
    p.paragraph_format.line_spacing = Mm(8.5); p.paragraph_format.line_spacing_rule = 4
    run(p, '  \t')

def lines(doc, n):
    for k in range(n):
        p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 0, 8.5, exact=True)
        border(p, ('bottom',), 4, between=True); run(p, ' ', 12.5)
        keep(p, k < n - 1)

def question(doc, i, q):
    star, name = LV[q['lv']]
    p = doc.add_paragraph(); rtl_par(p); spacing(p, 4, 1); keep(p)
    run(p, f'משימה {i}', 13.5, True, True); run(p, f'   {star} {name}', 11, True)
    if q['must']:
        run(p, '   '); run(p, ' חובה ', 10.5, True, color='FFFFFF', shade='000000')
    if q.get('like'): run(p, f'   (כמו משימה {q["like"]} בכיתה)', 10.5)
    p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 1, 1.3); keep(p); run(p, q['t'])
    parts = q.get('parts') or []
    if parts:
        for k, pt in enumerate(parts):
            p = doc.add_paragraph(); rtl_par(p); spacing(p, 1 if k == 0 else 1.5, 0, 1.2); keep(p)
            p.paragraph_format.right_indent = Mm(4)
            run(p, f'{HEB[k]}. ', bold=True); run(p, pt)
            if q['lv'] <= 2 and not q.get('long'):
                tabline(p); keep(p, k < len(parts) - 1); continue
            lines(doc, 2 if (q['lv'] >= 3 and k == len(parts) - 1) else 1)
            if k < len(parts) - 1: keep(doc.paragraphs[-1])
    elif q['lines'] == 1:
        p = doc.paragraphs[-1]; spacing(p, 0, 1, 1.6); tabline(p); keep(p, False)
    else:
        lines(doc, q['lines'])

def build(K, student=True):
    doc = Document(); setup(doc, 'משימות לכיתה ולבית – ' + K.TITLE.split(': ')[-1])
    # שם ותאריך
    t = doc.add_table(rows=2, cols=4); t.style = 'Table Grid'; table_rtl(t); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for c, h in zip(t.rows[0].cells, ('שם התלמיד/ה', 'תאריך הגשה', 'כמה זמן לקח לי', 'הערות')): cell_text(c, h, True)
    for c in t.rows[1].cells: cell_text(c, ' ')
    for c, w in zip(t.columns, (70, 35, 35, 40)):
        for cc in c.cells: cc.width = Mm(w)
    p = doc.add_paragraph(); rtl_par(p, 'center'); spacing(p, 4, 0); run(p, K.TITLE, 16, True, True)
    p = doc.add_paragraph(); rtl_par(p, 'center'); spacing(p, 1, 2); run(p, K.SUB, 11.5, True)
    p = doc.add_paragraph(); rtl_par(p); spacing(p, 1, 2, 1.3); run(p, K.HOOK, 11.5)
    p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 0); box(p, 10); run(p, 'מה צריך לזכור', 12.5, True, True)
    for k, r in enumerate(K.RULES):
        p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 0, 1.3); box(p, 10); run(p, '•  ' + r, 12)
    p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 0); box(p, 10)
    run(p, 'רמות: ★ ידע · ★★ יישום · ★★★ הבנה ונימוק · ★★★★ חשיבה.   ', 10.5); run(p, ' חובה ', 10, True, 'FFFFFF' and None, color='FFFFFF', shade='000000'); run(p, ' = משימות כמו במודל. מתחילים בהן. כתבו גם את הדרך.', 10.5)
    for title, L, off in (('בכיתה', K.CLS, 0), ('בבית', K.HOME, 0)):
        p = doc.add_paragraph(); rtl_par(p); spacing(p, 6, 0); keep(p)
        if title == 'בבית': p.paragraph_format.page_break_before = True
        run(p, title, 15, True, True); run(p, f'   משימות 1–10 · מתחילים במשימות החובה', 10.5)
        for i, q in enumerate(L): question(doc, i + 1, q)
    # תשובות
    p = doc.add_paragraph(); rtl_par(p, 'center'); spacing(p, 5, 1.5); keep(p); border(p, ('top',), 12)
    run(p, 'תשובות לבדיקה עצמית', 15, True, True)
    p = doc.add_paragraph(); rtl_par(p, 'center'); spacing(p, 0, 2); keep(p); run(p, 'פותרים קודם לבד, ורק אחר כך בודקים. במשימות "כתבו" יש עוד תשובות נכונות.', 10.5)
    t = doc.add_table(rows=1, cols=3); t.style = 'Table Grid'; table_rtl(t)
    for c, h in zip(t.rows[0].cells, ('מס׳', 'בכיתה', 'בבית')): cell_text(c, h, True, 10.5)
    for i in range(10):
        cs = t.add_row().cells
        cell_text(cs[0], str(i + 1), True, 10); cell_text(cs[1], K.CLS[i]['a'], size=9.5); cell_text(cs[2], K.HOME[i]['a'], size=9.5)
    fixed(t, (13, 83.5, 83.5))
    if not student:
        p = doc.add_paragraph(); rtl_par(p, 'center'); spacing(p, 0, 3); p.paragraph_format.page_break_before = True
        run(p, 'נספח למורה – לא לחלוקה', 15, True, True)
        p = doc.add_paragraph(); rtl_par(p); run(p, 'למה נבחרו המשימות', 12.5, True, True)
        for w in K.TEACHER_WHY:
            p = doc.add_paragraph(); rtl_par(p); spacing(p, 0, 1, 1.3); run(p, '•  ' + w, 11)
        t = doc.add_table(rows=1, cols=3); t.style = 'Table Grid'; table_rtl(t)
        for c, h in zip(t.rows[0].cells, ('משימה', 'רמה', 'חובה / רשות')): cell_text(c, h, True, 10.5)
        for part, L in (('כיתה', K.CLS), ('בית', K.HOME)):
            for i, q in enumerate(L):
                cs = t.add_row().cells
                cell_text(cs[0], f'{part} {i+1}', size=10); cell_text(cs[1], ' '.join(LV[q['lv']]), size=10); cell_text(cs[2], 'חובה' if q['must'] else 'רשות', size=10)
    normalize(doc)
    return doc

if __name__ == '__main__':
    K = importlib.import_module(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    build(K, True).save(os.path.join(out, 'student.docx'))
    build(K, False).save(os.path.join(out, 'full.docx'))
    print('ok')
