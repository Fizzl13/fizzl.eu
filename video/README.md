# Hero background video

`bg-video.mp4` is rendered from `globe.html`: a dotted mint globe that turns once per loop, with arcs between regions and a light pulse travelling along each one (agents paying services). The loop is seamless: 20 s at 30 fps, 1920×1080, H.264, no audio.

To change it, edit `globe.html` (colours, globe position `cx`/`cy`/`R`, number of arcs) and render again:

```bash
cd video
npm i playwright            # once; uses its Chromium
node render.mjs             # writes ../bg-video.mp4 and poster.png (frame 0)
ffmpeg -i poster.png -q:v 4 ../globe-poster.jpg
```

`render.mjs` needs `ffmpeg` on the PATH (or `FFMPEG=/path/to/ffmpeg`).
