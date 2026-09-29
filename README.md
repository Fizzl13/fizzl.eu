# fizzl.eu

Source of [fizzl.eu](https://fizzl.eu): Frits' portfolio (Customer Success, Sales & AI) with the live AI demos, and the fizzl tools for AI agents.

Plain static files, no build step:

| File | What |
|---|---|
| `index.html` | the page |
| `style.css` | all styles (design tokens in `:root`: `--bg`, `--mint`, `--text`, `--muted`, `--line`) |
| `script.js` | the customer-service draft demo |
| `digital-twin.js` | the Digital Twin chat (ai.fizzl.eu) |
| `process-agent.js` | the AI Process Agent demo |
| `tools.js` | the live demos of the four x402 services (Tools for AI agents) |

The hero uses `bg-video.mp4` (a looping mint globe) and `globe-poster.jpg`; both are rendered from `video/` (see its README).

Hosted on Strato (web space folder `CV-website`). Every merge to `main` deploys automatically: `.github/workflows/deploy.yml` uploads the site over SFTP (it never deletes files on the server) and then checks that fizzl.eu serves the new files. It needs the `STRATO_SFTP_*` repository secrets described at the top of that file.

`.htaccess` redirects http and www to https://fizzl.eu. The deploy merges it into the server's own `.htaccess` (only the marked block is replaced), checks that https still loads and http redirects, and puts the previous `.htaccess` back if https breaks.

## NL | EN

`lang.js` adds the NL | EN switch (in the menu bar; bottom-right on phones). The page is written in English, the default; the switch swaps each English text for its Dutch version from the list at the top of `lang.js`, also for text the tools and demos add while they run. A new or changed English text needs a Dutch line there too, or it simply stays English.
