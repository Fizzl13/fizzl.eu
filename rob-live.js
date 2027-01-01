// "Can you rob it?": how many attempts failed on Solana so far, read from x402 Doctor when the block comes near.
// Without an answer the line stays away.
(() => {
  const box = document.querySelector('[data-rob]');
  if (!box || !('IntersectionObserver' in window)) return;
  const near = new IntersectionObserver(async (seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    near.disconnect();
    try {
      const res = await fetch('https://x402-doctor.fizzl.eu/api/v1/rob');
      const { refused, refused_is_minimum: more, stolen } = (await res.json()).state;
      // The line counts failures, so it is only shown while nothing was taken: the page behind it tells the rest.
      if (!res.ok || !(refused > 0) || stolen !== 0) return;
      box.querySelector('[data-rob-refused]').textContent = `${refused.toLocaleString(document.documentElement.lang === 'nl' ? 'nl-NL' : 'en-US')}${more ? '+' : ''}`;
      box.hidden = false;
    } catch { /* no number, no line */ }
  }, { rootMargin: '600px' });
  near.observe(box.closest('section'));
})();
