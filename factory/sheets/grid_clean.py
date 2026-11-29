# -*- coding: utf-8 -*-
"""מערכת צירים קריאה להדפסה: מספרים קטנים על הצירים, 0 אחד בראשית, ותוויות נקודות עם הילה לבנה מחוץ לצירים."""
INK = '#111'

def cgrid(n=6, u=5.0, pts=(), poly=None, label_fs=3.6, tick_fs=1.9):
    W = 2 * n * u + 14; o = n * u + 6
    s = [f'<svg class="dg" direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {W:.1f}" width="{W:.1f}mm" height="{W:.1f}mm" font-family="Arial" fill="{INK}">']
    for i in range(-n, n + 1):
        x = o + i * u
        s.append(f'<line x1="{x:.2f}" y1="{o-n*u:.2f}" x2="{x:.2f}" y2="{o+n*u:.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
        s.append(f'<line x1="{o-n*u:.2f}" y1="{x:.2f}" x2="{o+n*u:.2f}" y2="{x:.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
    a = o + n * u + 3.5
    s.append(f'<line x1="{o-n*u-2:.2f}" y1="{o:.2f}" x2="{a:.2f}" y2="{o:.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<line x1="{o:.2f}" y1="{o+n*u+2:.2f}" x2="{o:.2f}" y2="{o-n*u-3.5:.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<path d="M{a:.2f} {o:.2f} l-2 -1.1 v2.2z M{o:.2f} {o-n*u-3.5:.2f} l-1.1 2 h2.2z" fill="{INK}"/>')
    s.append(f'<text x="{a+0.8:.2f}" y="{o+3.2:.2f}" font-size="3.4" font-style="italic" font-family="Times New Roman">x</text>')
    s.append(f'<text x="{o+1.4:.2f}" y="{o-n*u-2.4:.2f}" font-size="3.4" font-style="italic" font-family="Times New Roman">y</text>')
    for i in range(-n, n + 1):
        if i == 0: continue
        t = str(i).replace('-', '−')
        s.append(f'<text x="{o+i*u:.2f}" y="{o+2.9:.2f}" font-size="{tick_fs}" text-anchor="middle">{t}</text>')
        s.append(f'<text x="{o-0.9:.2f}" y="{o-i*u+0.7:.2f}" font-size="{tick_fs}" text-anchor="end">{t}</text>')
    s.append(f'<text x="{o-0.8:.2f}" y="{o+2.9:.2f}" font-size="{tick_fs}" text-anchor="end">0</text>')
    if poly:
        P = [(o + x * u, o - y * u) for x, y in poly]
        s.append('<polygon points="' + ' '.join(f'{p:.2f},{q:.2f}' for p, q in P) + f'" fill="none" stroke="{INK}" stroke-width="0.6"/>')
    for lab, x, y in pts:
        cx, cy = o + x * u, o - y * u
        dx = 1.4 if x >= 0 else -1.4
        anchor = 'start' if x >= 0 else 'end'
        dy = -1.3 if y >= 0 else 3.6
        if x == 0: dx, anchor = 1.4, 'start'
        if y == 0: dy = -1.4
        s.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="0.85" fill="{INK}"/>')
        s.append(f'<text x="{cx+dx:.2f}" y="{cy+dy:.2f}" font-size="{label_fs}" font-weight="700" text-anchor="{anchor}" '
                 f'stroke="#fff" stroke-width="0.9" paint-order="stroke">{lab}</text>')
    s.append('</svg>')
    return ''.join(s)
