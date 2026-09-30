// Background video: phones only autoplay muted videos, and iOS Low Power Mode
// blocks autoplay altogether. Try again on the visitor's first touch or scroll.
['touchstart','pointerdown','scroll','keydown'].forEach(ev=>window.addEventListener(ev,()=>{const v=document.querySelector('.globe-video');if(v&&v.paused){v.muted=true;v.play().catch(()=>{})}},{once:true,passive:true}));
