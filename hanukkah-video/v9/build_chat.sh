#!/bin/bash
# בונה את "מספרי הסיפורים": גרסה לרוחב + גרסה לנייד (לאורך)
set -e
cd "$(dirname "$0")/.."
C=$(grep -oP "const COMPL = \K[0-9.]+" engine.js); E=$(python3 -c "print(40+$C)"); EC=$(python3 -c "print(round($C-5.6,2))"); MID=$(python3 -c "print(round($C-5.6-2.4,2))")
node render.js patch 40 55 > out/p1.log 2>&1 & node render.js patch 55 70 > out/p2.log 2>&1 & node render.js patch 70 85 > out/p3.log 2>&1 & node render.js patch 85 $E > out/p4.log 2>&1 & wait
python3 out/chat_audio.py
cd out
printf "file '../frames/seg-patch-40.mp4'\nfile '../frames/seg-patch-55.mp4'\nfile '../frames/seg-patch-70.mp4'\nfile '../frames/seg-patch-85.mp4'\n" > chatparts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i chatparts.txt -c copy chat_full.mp4
ffmpeg -y -loglevel error -i chat_full.mp4 -i chat_preview.wav -map 0:v -map 1:a -vf scale=1280:-2 -c:v libx264 -preset medium -crf 23 -c:a aac -b:a 160k -shortest -movflags +faststart "ח3-מספרי-הסיפורים.mp4"
ffmpeg -y -loglevel error -i chat_full.mp4 -i chat_preview.wav -filter_complex "\
[0:v]split=3[a][b][c];\
[a]trim=0:2.4,setpts=PTS-STARTPTS,crop=1340:1080:290:0,scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:color=0x0b1230,setsar=1[t1];\
[b]trim=2.4:$EC,setpts=PTS-STARTPTS,split[b1][b2];\
[b1]crop=880:1050:520:15,scale=1080:-2,setsar=1[phone];\
[b2]crop=470:430:25:255,scale=560:-2,setsar=1[meter];\
color=c=0x0b1230:s=1080x1920:r=30,trim=0:$MID,setsar=1[bg];\
[bg][phone]overlay=0:0:shortest=1[m1];[m1][meter]overlay=(W-w)/2:1330,setsar=1[mid];\
[c]trim=$EC,setpts=PTS-STARTPTS,crop=1340:1080:290:0,scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:color=0x05080f,setsar=1[t3];\
[t1][mid][t3]concat=n=3:v=1:a=0[v]" -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "ח3-מספרי-הסיפורים-לנייד.mp4"
cp "ח3-מספרי-הסיפורים.mp4" "ח3-מספרי-הסיפורים-לנייד.mp4" keep/
echo BUILD_OK
