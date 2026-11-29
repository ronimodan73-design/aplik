# -*- coding: utf-8 -*-
"""גרף פונקציה להדפסה (רביע ראשון, שחור־לבן): צירים עם שנתות לפי קפיצה, כותרות צירים בעברית, קווים ונקודות."""
INK = '#111'

def fgraph(xmax=6, ymax=30, ystep=5, xstep=1, lines=(), pts=(), xl='x', yl='y', u=7.0, h=46.0, empty=False, guides=(), color=False, stairs=None):
    nx, ny = xmax // xstep, ymax // ystep
    ux, uy = u, h / ny
    L, B = 12.0, 9.0
    W = L + nx * ux + 14; H = 8 + ny * uy + B
    X = lambda x: L + x / xstep * ux
    Y = lambda y: 8 + (ymax - y) / ystep * uy
    s = [f'<svg class="dg" direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}" width="{W:.1f}mm" height="{H:.1f}mm" font-family="Arial" fill="{INK}">']
    for i in range(nx + 1):
        s.append(f'<line x1="{X(i*xstep):.2f}" y1="{Y(0):.2f}" x2="{X(i*xstep):.2f}" y2="{Y(ymax):.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
        s.append(f'<text x="{X(i*xstep):.2f}" y="{Y(0)+3.4:.2f}" font-size="2.6" text-anchor="middle">{i*xstep}</text>')
    for j in range(ny + 1):
        s.append(f'<line x1="{X(0):.2f}" y1="{Y(j*ystep):.2f}" x2="{X(xmax):.2f}" y2="{Y(j*ystep):.2f}" stroke="#9a9a9a" stroke-width="0.16"/>')
        if j: s.append(f'<text x="{X(0)-1.2:.2f}" y="{Y(j*ystep)+0.9:.2f}" font-size="2.6" text-anchor="end">{j*ystep}</text>')
    ax, ay = X(xmax) + 4, Y(ymax) - 4
    s.append(f'<line x1="{X(0):.2f}" y1="{Y(0):.2f}" x2="{ax:.2f}" y2="{Y(0):.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<line x1="{X(0):.2f}" y1="{Y(0):.2f}" x2="{X(0):.2f}" y2="{ay:.2f}" stroke="{INK}" stroke-width="0.45"/>')
    s.append(f'<path d="M{ax:.2f} {Y(0):.2f} l-2 -1.1 v2.2z M{X(0):.2f} {ay:.2f} l-1.1 2 h2.2z" fill="{INK}"/>')
    s.append(f'<text x="{ax+0.5:.2f}" y="{Y(0)+7.2:.2f}" font-size="2.9" text-anchor="start" direction="rtl">{xl}</text>')
    s.append(f'<text x="{X(0)+2:.2f}" y="{ay+1.5:.2f}" font-size="2.9" text-anchor="end" direction="rtl">{yl}</text>')
    if not empty:
        for m, b in lines:
            x1 = min(xmax, (ymax - b) / m) if m else xmax
            s.append(f'<line x1="{X(0):.2f}" y1="{Y(b):.2f}" x2="{X(x1):.2f}" y2="{Y(m*x1+b):.2f}" stroke="{INK}" stroke-width="0.6"/>')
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
        for x, y in pts:
            s.append(f'<circle cx="{X(x):.2f}" cy="{Y(y):.2f}" r="0.9" fill="{INK}"/>')
    s.append('</svg>')
    return ''.join(s)
