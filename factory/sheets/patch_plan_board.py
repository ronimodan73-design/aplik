# -*- coding: utf-8 -*-
"""מוסיף לכל שיעור ב-share/z7/plan.html: שורה ללוח + כפתורי העתקה (ללוח / למשוב). אפשר להריץ שוב ושוב."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); Z = os.path.join(HERE, '..', '..', 'share', 'z7')
P = os.path.join(Z, 'plan.html'); t = open(P, encoding='utf-8').read()
t = re.sub(r'<div class="board">.*?<!--/board--></div>', '', t, flags=re.S)
t = re.sub(r'<style id="bdcss">.*?</style>|<script id="bdjs">.*?</script>', '', t, flags=re.S)

import sys; sys.path.insert(0, HERE)
from board_z7 import board, CSS as BCSS, JS as BJS

def add(m):
    card = m.group(0); h = re.search(r'<a class="full" href="[^"]*/share/z7/((dec|jan)/L(\d+)|jan/extra_(\w+))\.html"', card)
    if not h: return card
    sh = f'{h.group(2)}/sheet_L{int(h.group(3)):02d}.html' if h.group(3) else f'jan/extra_sheet_{h.group(4)}.html'
    b = board(os.path.join(Z, sh))
    return card.replace('<div class="open">', b + '<div class="open">', 1) if b else card
t, n = re.subn(r'<div class="ls" style="[^"]*">.*?<a class="full"[^>]*></a>', add, t, flags=re.S)
CSS = '<style id="bdcss">' + BCSS + '</style>'
JS = '<script id="bdjs">' + BJS + '</script>'
t = t.replace('</head>', CSS + '</head>', 1).replace('</body>', JS + '</body>', 1)
open(P, 'w', encoding='utf-8').write(t); print('cards', n, 'boards', t.count('<div class="board">'))
