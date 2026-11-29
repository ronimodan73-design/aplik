# -*- coding: utf-8 -*-
"""גרף פונקציה להדפסה (רביע ראשון, שחור־לבן): צירים עם שנתות לפי קפיצה, כותרות צירים בעברית, קווים ונקודות."""
INK = '#111'

def fgraph(xmax=6, ymax=30, ystep=5, xstep=1, lines=(), pts=(), xl='x', yl='y', u=7.0, h=46.0, empty=False, guides=(), color=False, stairs=None, labels=(), xlab=None, ylab=None):
    nx, ny = xmax // xstep, ymax // ystep
    ux, uy = u, h / ny
    L, B = 12.0, 9.0
    W = L + nx * ux + 14; H = 8 + ny * uy + B
    X = lambda x: L + x / xstep * ux
    Y = lambda y: 8 + (ymax - y) / ystep * uy
    s = [f'<svg class="dg" direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}" width="{W:.1f}mm" height="{H:.1f}mm" font-family="Arial" fill="{INK}">']
    for i in range(nx + 1):
        s.append(f'<line x1="{X(i*xstep):.2f}" y1="{Y(0):.2f}" x2="{X(i*xstep):.2f}" y2="{Y(ymax):.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
        if xlab is None or (i*xstep) % xlab == 0: s.append(f'<text x="{X(i*xstep):.2f}" y="{Y(0)+3.4:.2f}" font-size="2.6" text-anchor="middle">{i*xstep}</text>')
    for j in range(ny + 1):
        s.append(f'<line x1="{X(0):.2f}" y1="{Y(j*ystep):.2f}" x2="{X(xmax):.2f}" y2="{Y(j*ystep):.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
        if j and (ylab is None or (j*ystep) % ylab == 0): s.append(f'<text x="{X(0)-1.2:.2f}" y="{Y(j*ystep)+0.9:.2f}" font-size="2.6" text-anchor="end">{j*ystep}</text>')
    ax, ay = X(xmax) + 4, Y(ymax) - 4
    s.append(f'<line x1="{X(0):.2f}" y1="{Y(0):.2f}" x2="{ax:.2f}" y2="{Y(0):.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<line x1="{X(0):.2f}" y1="{Y(0):.2f}" x2="{X(0):.2f}" y2="{ay:.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<path d="M{ax:.2f} {Y(0):.2f} l-2 -1.1 v2.2z M{X(0):.2f} {ay:.2f} l-1.1 2 h2.2z" fill="{INK}"/>')
    s.append(f'<text x="{ax+0.5:.2f}" y="{Y(0)+7.2:.2f}" font-size="2.9" text-anchor="start" direction="rtl">{xl}</text>')
    s.append(f'<text x="{X(0)+2:.2f}" y="{ay+1.5:.2f}" font-size="2.9" text-anchor="end" direction="rtl">{yl}</text>')
    if not empty:
        for k_, (m, b) in enumerate(lines):
            x1 = min(xmax, (ymax - b) / m) if m > 0 else (min(xmax, -b / m) if m < 0 else xmax)
            ds = ' stroke-dasharray="2 1.2"' if k_ == 1 else ''
            s.append(f'<line x1="{X(0):.2f}" y1="{Y(b):.2f}" x2="{X(x1):.2f}" y2="{Y(m*x1+b):.2f}" stroke="{INK}" stroke-width="0.6"{ds}/>')
            if k_ < len(labels):
                lx = x1 * (0.92 if m >= 0 else 0.45); ly = m * lx + b
                s.append(f'<text x="{X(lx)+(1.2 if m >= 0 else 2.2):.2f}" y="{Y(ly)+(3.6 if m == 0 else -1.6):.2f}" font-size="3.1" font-weight="bold" direction="rtl" text-anchor="start">{labels[k_]}</text>')
        cx_, cy_ = ('#1971c2', '#e8590c') if color else (INK, INK)
        if stairs:  # מדרגות לפונקציה y=m·x: צעד אחד ימינה, ואז למעלה
            m_, n_ = stairs
            for i in range(n_):
                x0, y0 = i * xstep, m_ * i * xstep
                s.append(f'<line x1="{X(x0):.2f}" y1="{Y(y0):.2f}" x2="{X(x0+xstep):.2f}" y2="{Y(y0):.2f}" stroke="{cx_}" stroke-width="0.7"/>')
                s.append(f'<line x1="{X(x0+xstep):.2f}" y1="{Y(y0):.2f}" x2="{X(x0+xstep):.2f}" y2="{Y(y0+m_*xstep):.2f}" stroke="{cy_}" stroke-width="0.9"/>')
        for gx, gy in guides:
            s.append(f'<line x1="{X(gx):.2f}" y1="{Y(0):.2f}" x2="{X(gx):.2f}" y2="{Y(gy):.2f}" stroke="{cx_}" stroke-width="0.55" stroke-dasharray="1.4 1"/>')
            s.append(f'<line x1="{X(gx):.2f}" y1="{Y(gy):.2f}" x2="{X(0):.2f}" y2="{Y(gy):.2f}" stroke="{cy_}" stroke-width="0.55" stroke-dasharray="1.4 1"/>')
            s.append(f'<circle cx="{X(gx):.2f}" cy="{Y(0):.2f}" r="1.1" fill="{cx_}"/><circle cx="{X(0):.2f}" cy="{Y(gy):.2f}" r="1.1" fill="{cy_}"/>')
        for pt in pts:
            x, y = pt[0], pt[1]
            s.append(f'<circle cx="{X(x):.2f}" cy="{Y(y):.2f}" r="0.9" fill="{INK}"/>')
            if len(pt) > 2: s.append(f'<text x="{X(x)+1.6:.2f}" y="{Y(y)+1.2:.2f}" font-size="3.2" font-weight="bold">{pt[2]}</text>')
    s.append('</svg>')
    return ''.join(s)

def fgraph4(xr=(-5, 5), yr=(-10, 10), ystep=2, lines=(), pts=(), labels=(), u=4.0, uy=None, color=False, empty=False, bpts=()):
    """מערכת צירים בכל ארבעת הרביעים: קווים y=m·x+b, נקודות, ונקודות חיתוך עם ציר y (bpts) מודגשות."""
    x0, x1 = xr; y0, y1 = yr
    uy = uy or u
    nx, ny = x1 - x0, (y1 - y0) // ystep
    pad = 6.0
    W = nx * u + 2 * pad + 4; H = ny * uy + 2 * pad
    X = lambda x: pad + (x - x0) * u
    Y = lambda y: pad + (y1 - y) / ystep * uy
    LC = ['#1971c2', '#e8590c', '#2b8a3e'] if color else [INK, INK, INK]
    DS = ['', ' stroke-dasharray="2 1.2"', ' stroke-dasharray="0.8 0.9"']
    s = [f'<svg class="dg" direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}" width="{W:.1f}mm" height="{H:.1f}mm" font-family="Arial" fill="{INK}">']
    for i in range(nx + 1):
        s.append(f'<line x1="{X(x0+i):.2f}" y1="{Y(y1):.2f}" x2="{X(x0+i):.2f}" y2="{Y(y0):.2f}" stroke="#b0b0b0" stroke-width="0.14"/>')
    for j in range(ny + 1):
        s.append(f'<line x1="{X(x0):.2f}" y1="{Y(y0+j*ystep):.2f}" x2="{X(x1):.2f}" y2="{Y(y0+j*ystep):.2f}" stroke="#b0b0b0" stroke-width="0.14"/>')
    s.append(f'<line x1="{X(x0)-1:.2f}" y1="{Y(0):.2f}" x2="{X(x1)+3:.2f}" y2="{Y(0):.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<line x1="{X(0):.2f}" y1="{Y(y0)+1:.2f}" x2="{X(0):.2f}" y2="{Y(y1)-3:.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<path d="M{X(x1)+3:.2f} {Y(0):.2f} l-2 -1.1 v2.2z M{X(0):.2f} {Y(y1)-3:.2f} l-1.1 2 h2.2z" fill="{INK}"/>')
    s.append(f'<text x="{X(x1)+3.4:.2f}" y="{Y(0)+3.4:.2f}" font-size="3.2" font-style="italic" font-family="Times New Roman">x</text>')
    s.append(f'<text x="{X(0)+1.4:.2f}" y="{Y(y1)-2.2:.2f}" font-size="3.2" font-style="italic" font-family="Times New Roman">y</text>')
    for i in range(x0, x1 + 1):
        if i: s.append(f'<text x="{X(i):.2f}" y="{Y(0)+2.9:.2f}" font-size="2.1" text-anchor="middle">{str(i).replace("-", "−")}</text>')
    for j in range(ny + 1):
        v = y0 + j * ystep
        if v: s.append(f'<text x="{X(0)-0.8:.2f}" y="{Y(v)+0.8:.2f}" font-size="2.1" text-anchor="end">{str(v).replace("-", "−")}</text>')
    s.append(f'<text x="{X(0)-0.8:.2f}" y="{Y(0)+2.9:.2f}" font-size="2.1" text-anchor="end">0</text>')
    if not empty:
        for k, (m, b) in enumerate(lines):
            xs = [x for x in (x0, x1)]
            # חיתוך הקו בגבולות התרשים
            a_ = max(x0, (y0 - b) / m if m > 0 else (y1 - b) / m) if m else x0
            b_ = min(x1, (y1 - b) / m if m > 0 else (y0 - b) / m) if m else x1
            s.append(f'<line x1="{X(a_):.2f}" y1="{Y(m*a_+b):.2f}" x2="{X(b_):.2f}" y2="{Y(m*b_+b):.2f}" stroke="{LC[k%3]}" stroke-width="0.6"{DS[k%3]}/>')
            if k < len(labels):
                lx = b_ - 0.6 - 1.4 * k; s.append(f'<text x="{X(lx):.2f}" y="{Y(m*lx+b)-1.6:.2f}" font-size="2.6" font-weight="700" text-anchor="end" fill="{LC[k%3]}">{labels[k]}</text>')
        for x, y in pts: s.append(f'<circle cx="{X(x):.2f}" cy="{Y(y):.2f}" r="0.8" fill="{INK}"/>')
        for k, by in enumerate(bpts): s.append(f'<circle cx="{X(0):.2f}" cy="{Y(by):.2f}" r="1.1" fill="#fff" stroke="{LC[k%3]}" stroke-width="0.6"/>')
    s.append('</svg>')
    return ''.join(s)
