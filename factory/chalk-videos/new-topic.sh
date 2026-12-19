#!/bin/sh
# שימוש: sh new-topic.sh <תיקייה>  — פרויקט סרטון לוח חדש שמשתמש ב־kit.js
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1"
cp -r "$HERE/template/engine" "$HERE/template/fonts" "$HERE/template/song.js" "$HERE/template/package.json" "$1"/
sed 's#<script src="film.js"></script>#<script src="kit.js"></script>\n<script src="film.js"></script>#' "$HERE/template/index.html" > "$1"/index.html
cp "$HERE/kit.js" "$1"/kit.js
cp "$HERE/score-template.js" "$1"/score.js
echo "נוצר $1 — כותבים film.js, ממלאים את הזמנים ב־score.js, ואז: node song.js && node engine/render.js video && node engine/render.js mux"
