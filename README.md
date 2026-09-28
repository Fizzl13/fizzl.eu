# fizzl.eu

Source of [fizzl.eu](https://fizzl.eu): Frits Zwager's portfolio (Customer Success, Sales & AI) with the live AI demos, and the fizzl tools for AI agents.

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

Hosted on Strato today (upload the changed files). Changes go through pull requests on this repository.
