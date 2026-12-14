#!/usr/bin/env python3
"""בונה את אפליקציית הסטטיסטיקה (חציון, שכיח, ממוצע מול חציון): app-src/app.html -> stat/app.html (גופנים מוטמעים, תוקף 14.3.2027). ערכה: רוני מודן · שחקים"""
import pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent; R = H.parent
s = (H / 'app-src/app.html').read_text(encoding='utf-8')
assert s.count('<!--FONTS-->') == 1
s = s.replace('<!--FONTS-->', '<style>' + (R / 'apps/factory/fonts.css').read_text() + '</style>')
out = H / 'app.html'; out.write_text(s, encoding='utf-8')
subprocess.run([sys.executable, str(R / 'tools/add_expiry.py'), '--until', '2027-03-14', str(out)], check=True)
print('built', out, len(out.read_text(encoding='utf-8')) // 1024, 'KB')
