# Hero background video

`bg-video.mp4` is rendered from `globe.html`: a dotted mint globe that turns once per loop, with arcs between regions and a light pulse travelling along each one (agents paying services). The loop is seamless: 20 s at 30 fps, 1920×1080, H.264, no audio.

To change it, edit `globe.html` (colours, globe position `cx`/`cy`/`R`, number of arcs) and render again:

```bash
cd video
npm i playwright            # once; uses its Chromium
node render.mjs             # writes ../bg-video.mp4 and poster.png (frame 0)
```

`render.mjs` needs `ffmpeg` on the PATH (or `FFMPEG=/path/to/ffmpeg`).

## Hero globe and its still

The home page draws the globe live (`../globe.js`). Its still, `globe-poster.webp`, comes from that same script: `node video/poster.mjs`; raise the `?v=` in `style.css`, `home.css` and `index.html` (the same number in all three) after making a new one. Which dots are land is worked out by `globe-mask.mjs` from Natural Earth coastlines (public domain) and pasted into `globe.js`.

## Link preview image

`og-image.jpg` (1200×630) is the picture LinkedIn, X and WhatsApp show when fizzl.eu is shared. It shows FIZZL.EU, the line "Checked payments for AI agents" and part of the home page's globe (since 22 Dec 2026): it comes from `og/og.html` (open it in a browser at 1200×630 and take a screenshot), with `og/globe.jpg`, a frame of the real `globe.js`, behind the text. Keep the lower left corner free, because X puts the page title there. After changing it, raise the `?v=` on every page that links it (`git grep og-image.jpg`: the home page, brain, gateway, listed, start and six guides here, ai and projects in fizzl-subsites), or X and LinkedIn keep the old one.
