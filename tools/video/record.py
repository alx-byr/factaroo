# Nimmt tools/video/app-demo.html im Browser auf und speichert assets/video/app-demo.mp4
# Aufruf (im Projektordner, lokaler Server auf Port 8765): python3 tools/video/record.py
import glob, os, shutil, subprocess, tempfile
from playwright.sync_api import sync_playwright

tmp = tempfile.mkdtemp()
with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1280, "height": 720},
                              record_video_dir=tmp, record_video_size={"width": 1280, "height": 720})
    page = ctx.new_page()
    page.goto("http://localhost:8765/tools/video/app-demo.html")
    page.wait_for_timeout(13600)
    ctx.close(); browser.close()

webm = glob.glob(os.path.join(tmp, "*.webm"))[0]
os.makedirs("assets/video", exist_ok=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "0.4", "-i", webm, "-t", "13",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p",
                "-movflags", "+faststart", "-an", "assets/video/app-demo.mp4"], check=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "4.5", "-i", "assets/video/app-demo.mp4",
                "-frames:v", "1", "-q:v", "4", "assets/video/app-demo-poster.jpg"], check=True)
shutil.rmtree(tmp)
print("ok")
