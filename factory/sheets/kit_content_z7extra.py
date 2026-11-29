# -*- coding: utf-8 -*-
"""דפי משימות לשיעורי ההשלמה (רשות): הזזה, שיקוף, סיבוב.
התוכן עצמו נשאר ב־kit_content_z7janA (5) וב־kit_content_z7janB (17, 18); כאן רק מחליפים
את התאריכים ואת "שיעור N" ב"השלמה (רשות)", ומעדכנים את טווחי העמודים.
הרצה: python3 build_kit.py kit_content_z7extra <5|17|18> <out_dir>
  ואז: L5.html → share/z7/jan/extra_sheet_translation.html,
       L17.html → extra_sheet_reflect.html, L18.html → extra_sheet_rotate.html"""
import copy
import kit_content_z7janA as _A
import kit_content_z7janB as _B

TAG = 'טרנספורמציות'
FIX = {5: (_A, '328–332'), 17: (_B, '333–341'), 18: (_B, '342–347')}

LESSONS = []
for _n, (_mod, _pages) in FIX.items():
    _L = copy.deepcopy([x for x in _mod.LESSONS if x['n'] == _n][0])
    _L.update(tag=TAG, week='שבוע 4 · 25.1–28.1', pages=_pages, month='ינואר')
    LESSONS.append(_L)
