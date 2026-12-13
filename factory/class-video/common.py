# הגדרות משותפות לכל התבניות: נתיבים, קובץ ההגדרות והתמונות
import json, os, glob
BASE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(BASE, 'work'); A = os.path.join(WORK, 'a') + '/'; F = os.path.join(BASE, 'fonts') + '/'
OUTDIR = os.path.join(BASE, 'out')
for d in (WORK, A, OUTDIR): os.makedirs(d, exist_ok=True)
C = json.load(open(os.environ.get('CFG', os.path.join(BASE, 'config.json')), encoding='utf-8'))
def photos():
    d = C.get('photos_dir') or ''
    if not d: return []
    d = d if os.path.isabs(d) else os.path.join(BASE, d)
    fs = sorted(f for e in ('*.jpg', '*.jpeg', '*.png', '*.JPG', '*.JPEG', '*.PNG') for f in glob.glob(os.path.join(d, e)))
    return fs
def group_photo():
    g = C.get('group_photo') or ''
    if not g: return ''
    return g if os.path.isabs(g) else os.path.join(BASE, g)
