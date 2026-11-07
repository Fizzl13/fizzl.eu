// In-app browsers (Gmail, Telegram and the like) that can't play video inline open the
// full-screen player as soon as play() runs on a tap. Close it at once and keep the page
// on its plain background instead.
document.querySelectorAll('video[aria-hidden="true"]').forEach(v=>v.addEventListener('webkitbeginfullscreen',()=>{try{v.webkitExitFullscreen()}catch(e){}v.pause();v.querySelectorAll('source').forEach(s=>s.remove());v.removeAttribute('src');v.load();v.remove()},{once:true}));

// Background video: phones only autoplay muted videos, and iOS Low Power Mode
// blocks autoplay altogether. Try again on the visitor's first touch or scroll.
['touchstart','pointerdown','scroll','keydown'].forEach(ev=>window.addEventListener(ev,()=>{const v=document.querySelector('.globe-video');if(v&&v.paused){v.muted=true;v.play().catch(()=>{})}},{once:true,passive:true}));

// Copy buttons: <button data-copy="id"> copies the text of #id (the $AFUEL token address).
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const el=document.getElementById(b.dataset.copy);if(!el)return;const t=el.textContent.trim();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(e2){}}b.textContent=ok?'COPIED ✓':'SELECTED';clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent='COPY'},1800)}));
