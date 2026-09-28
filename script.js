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
