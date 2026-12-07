#!/usr/bin/env python3
"""מפעל חדרי הבריחה של רוני.
בנייה:  python3 escape/factory/build_room.py escape/content/<id>.js  →  escape/<id>.html
חדר חדש = קובץ תוכן אחד (העתיקו את ratio_h8.js ושנו רק טקסט ומספרים)."""
import sys, base64, json, re
from pathlib import Path
F = Path(__file__).resolve().parent
src = Path(sys.argv[1]).resolve()
content = src.read_text(encoding="utf-8")
meta = json.loads(re.search(r"/\*META (.*?) \*/", content).group(1))
logo = "data:image/png;base64," + base64.b64encode((F / "logo_s.png").read_bytes()).decode()
html = (F / "room_shell.html").read_text(encoding="utf-8")
html = html.replace("__CONTENT__", content).replace("__LOGO__", logo).replace("__TITLE__", meta["title"])
out = F.parent / f"{meta['id']}.html"
out.write_text(html, encoding="utf-8")
sys.path.insert(0, str(F.parent.parent / "tools"))
import add_expiry, datetime  # תוקף 3 חודשים (כלל של רוני)
add_expiry.stamp(out, add_expiry.plus3(datetime.date.today()).isoformat(), True)
print(out)
