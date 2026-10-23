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

## Link preview image

`og-image.jpg` (1200×630) is the picture LinkedIn, X and WhatsApp show when fizzl.eu is shared. It comes from `og/og.html`: open it in a browser at 1200×630 and take a screenshot. It shows Fizzl, not a person (since 23 Oct 2026); after changing it, raise the `?v=` on every page that links it (fizzl.eu, gateway, and ai, lab and projects in fizzl-subsites), or X and LinkedIn keep the old one. It uses the site's fonts from jsDelivr and the globe poster as background.
