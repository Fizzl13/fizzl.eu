// In-app browsers (Gmail, Telegram and the like) that can't play video inline open the
// full-screen player as soon as play() runs on a tap. Close it at once and keep the page
// on its plain background instead.
document.querySelectorAll('video[aria-hidden="true"]').forEach(v=>v.addEventListener('webkitbeginfullscreen',()=>{try{v.webkitExitFullscreen()}catch(e){}v.pause();v.querySelectorAll('source').forEach(s=>s.remove());v.removeAttribute('src');v.load();v.remove()},{once:true}));

// Background video: phones only autoplay muted videos, and iOS Low Power Mode
// blocks autoplay altogether. Try again on the visitor's first touch or scroll.
['touchstart','pointerdown','scroll','keydown'].forEach(ev=>window.addEventListener(ev,()=>{const v=document.querySelector('.globe-video');if(v&&v.paused){v.muted=true;v.play().catch(()=>{})}},{once:true,passive:true}));
