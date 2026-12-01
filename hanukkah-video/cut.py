import subprocess, os
SRC = "ערוץ-ח3-גרסה8-מלאה.mp4"
S = []
def k(a, b): S.append((a, b))
k(0, 14.4); k(20, 30); k(30, 38)
k(40, 42.4); k(47.2, 49.6); k(52, 64)
k(64, 71); k(72, 77); k(83, 96); k(97, 104)
k(107, 112); k(114.5, 121); k(126, 134)
photos = {0: [(5.6, 9.0)], 1: [(9.4, 12.6)], 2: [(5.4, 8.4), (14.4, 17.4)], 3: [(13.4, 16.8)], 4: [(5.4, 9.0)], 5: [(9.4, 13.0), (13.4, 16.6)]}
for st in range(6):
    T0 = 134 + 18 * st
    k(T0 + 1.0, T0 + 4.6)
    for a, b in photos[st]: k(T0 + a, T0 + b)
k(242.5, 247); k(249.5, 253.5)
k(254 + 1.0, 254 + 3.6); k(254 + 5.4, 254 + 17.2)
k(272.5, 279); k(300, 321)
k(329, 335); k(336.5, 359.5)
os.makedirs("cut", exist_ok=True)
lst = []
for i, (a, b) in enumerate(S):
    o = f"cut/s{i:02d}.mp4"; d = b - a
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(a), "-i", SRC, "-t", str(d),
        "-af", f"afade=t=in:d=0.06,afade=t=out:st={d-0.08:.2f}:d=0.08", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", o], check=True)
    lst.append(f"file '{o}'")
open("cut/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "cut/list.txt", "-c", "copy", "-movflags", "+faststart", "ערוץ-ח3-קצר-מלאה.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "ערוץ-ח3-קצר-מלאה.mp4", "-vf", "scale=1280:-2", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "ערוץ-ח3-קצר.mp4"], check=True)
print("total", sum(b - a for a, b in S))
