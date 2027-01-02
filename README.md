# fizzl.eu

Source of [fizzl.eu](https://fizzl.eu): Fizzl, checked payments and tools for AI agents (the Agent Wallet, the four live x402 services, the page for sellers). The CV and experience live on [cv.fizzl.eu](https://cv.fizzl.eu), the AI workflow demos on [projects.fizzl.eu](https://projects.fizzl.eu).

Plain static files, no build step:

| File | What |
|---|---|
| `index.html` | the page |
| `style.css` | the styles of every page, and `home.css` those of the front page alone (design tokens in `:root`: `--bg`, `--mint`, `--text`, `--muted`, `--line`) |
| `page.css` | the look of the inner pages agents, reviews, listed and checkout (after `style.css`, body class `pg`) |
| `script.js` | the customer-service draft demo |
| `digital-twin.js`, `process-agent.js`, `replydesk-demo.js`, `wake.js` | the old demos that needed a server on Render; no page loads them any more |
| `tools.js` | the live demos of the four x402 services (Tools for AI agents) |
| `menu.js` | the menu: the "More" group on a wide screen; at 960px and below all links (marked `data-menu`) fold into a menu button |
| `swarm-tab.js` | the tab on the right edge of the front page and the seller, wallet, start and sanctions pages that leads to x402 Doctor's payer check: a small swarm of wallets that opens under the mouse; where the margin is too narrow it takes a spot that covers no text or button (look: `.swarm-slot` and `.swarm-tab` in `style.css`) |
| `consent.js` | Google Analytics only after the visitor says yes; the choice holds on every fizzl.eu site for a year |
| `doc.css` | the articles (research, guides, agent toolkits), the other text pages and the research index (after `style.css`); a new article copies an existing one: `.toc` lists its `h2` ids |
| `figures.js` | the picture a research article, a guide, the bench or a setup page under /agents/ opens with, drawn from the numbers, steps or names in its own HTML (`<figure class="pic">`, right after the `.meta` line; the kinds are in the comment on top). The small one in the list on /research/ (672×420) is made from that same figure. Its share picture (1200×630) is drawn apart, with a short title and one large image, so that it can be read on a phone; raise its `?v=` when it changes. Both are in `media/research/` and `media/guides/`; the share pictures of the bench and the setup pages are `media/bench.jpg` and `media/agents/`. The share pictures of the pages with a 3D picture of their own are `media/og-*.jpg` |
| `lost-answer/` | the page about payments that go wrong: `lost.js` plays the six stories that are in the page's own text (each step says from where to where it flies), `lost.css` is its look; without the script they are six lists |
| `fonts/` | IBM Plex Sans (text), IBM Plex Sans Condensed (headings) and IBM Plex Mono (labels), served from fizzl.eu itself (fonts/README.md) |

The hero uses `bg-video.mp4` (a looping mint globe) and `globe-poster.webp`; both are rendered from `video/` (see its README).

Hosted on Strato (web space folder `CV-website`). Every merge to `main` deploys automatically: `.github/workflows/deploy.yml` uploads the site over SFTP (it never deletes files on the server) and then checks that fizzl.eu serves the new files. It needs the `STRATO_SFTP_*` repository secrets described at the top of that file.

The deploy also makes the pages quick to load (`.github/speed.py`, on its own copy of the files). Every script and style a page asks for gets a copy with its content's hash in the name, `style.1f0c9b2a7d.css`, and a compressed one next to it; the page asks for that name, and `.htaccess` lets browsers keep it for a year. So the `?v=` numbers on scripts and styles in the pages here no longer need raising. The files under their own name are uploaded as they are (`concordium/ccd-live.js` loads its vendor script that way). The upload goes in this order: the files with a hash (only new ones), everything else with `.htaccess`, a check of a style and a script with and without gzip, and the pages last. Each file goes up under a temporary name and takes its place when it is complete. If the check fails, the previous `.htaccess` goes back and the pages stay the old ones.

`.htaccess` redirects http and www to https://fizzl.eu and sets HSTS and a few security headers. The deploy merges it into the server's own `.htaccess` (only the marked block is replaced), checks that https still loads and http redirects, and puts the previous `.htaccess` back if https breaks.

## NL | EN

`lang.js` adds the NL | EN switch next to the FIZZL.EU logo. The page is written in English, the default; the switch swaps each English text for its Dutch version from the list at the top of `lang.js`, also for text the tools and demos add while they run. A new or changed English text needs a Dutch line there too, or it simply stays English.
