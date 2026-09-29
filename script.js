const button=document.getElementById('generateDemo');
if(button){
  button.addEventListener('click',()=>{
    const title=document.getElementById('demoTitle').value;
    const type=document.getElementById('demoCase').value;
    const message=document.getElementById('demoMessage').value.trim();
    const result=document.getElementById('demoResult');
    result.textContent=`Beste klant, bedankt voor uw bericht. Ik begrijp dat uw vraag betrekking heeft op ${type.toLowerCase()}. We controleren uw situatie bij ${title} en helpen u graag verder. ${message ? 'We komen zo snel mogelijk bij u terug met een passende oplossing.' : ''}`;
  });
}

// Background video: phones only autoplay muted videos, and iOS Low Power Mode
// blocks autoplay altogether. Try again on the visitor's first touch or scroll.
['touchstart','pointerdown','scroll','keydown'].forEach(ev=>window.addEventListener(ev,()=>{const v=document.querySelector('.globe-video');if(v&&v.paused){v.muted=true;v.play().catch(()=>{})}},{once:true,passive:true}));
