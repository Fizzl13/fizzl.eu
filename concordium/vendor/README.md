# ml-dsa65-0.7.1.min.js

ML-DSA-65 (NIST FIPS 204) **verify only**, for the post-quantum check on fizzl.eu/concordium (ccd-live.js). No CDN:
served from this folder, loaded only when a visitor runs the check, with Subresource Integrity.

- Source: `@noble/post-quantum` **0.7.1** (exact pin; published 27 Aug 2026, MIT), the version x402-doctor and
  concordium-next use. Not yet 0.8.0: that one is two weeks old on 22 Dec 2026.
- Built with esbuild 0.25.10 from:

  ```js
  import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
  window.FizzlMlDsa65 = Object.freeze({ verify: (sig, msg, publicKey) => ml_dsa65.verify(sig, msg, publicKey) });
  ```

  `npx esbuild entry.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline`
- SHA-256: `18878d2defdab52ab555d81420c71b71cc6b27c407e3593e97a2d951fd3afb82` (the page's integrity attribute: `sha256-GIeNLe/atSq1VdgUIMcbccxrJ8QH41k+l6LZUf06+4I=`).
- Checked: it verifies the real cosignature of the 18 Dec 2026 anchor (root ed20746b…92b1) and rejects it for another root.
