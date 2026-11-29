
(function(){
 const root=document.documentElement;
 const primary=document.getElementById('fullScreenBtn');
 const menu=document.getElementById('menuFullScreenBtn');
 const enter=root.requestFullscreen||root.webkitRequestFullscreen;
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 let tried=false,changing=false;

 function isFullscreen(){
  return Boolean(document.fullscreenElement||document.webkitFullscreenElement);
 }
 function sync(){
  const active=isFullscreen();
  const label=active?'Esci da schermo intero':'Attiva schermo intero';
  primary.textContent=active?'⤢':'⛶';
  menu.textContent=active?'⤢ Esci da schermo intero':'⛶ Schermo intero';
  for(const button of [primary,menu]){
   button.title=label;
   button.setAttribute('aria-label',label);
   button.setAttribute('aria-pressed',String(active));
  }
  resize();
 }
 function hint(){
  toast('Schermo intero non disponibile qui. Se sei in un’anteprima, apri il file direttamente nel browser.');
 }
 async function toggle(manual){
  if(changing)return;
  const active=isFullscreen();
  if(active&&!manual)return;
  tried=true;
  try{
   changing=true;
   if(active){
    if(typeof exit!=='function'){hint();return}
    await exit.call(document);
   }else{
    const allowed=document.fullscreenEnabled??document.webkitFullscreenEnabled;
    if(typeof enter!=='function'||allowed===false){if(manual)hint();return}
    if(root.requestFullscreen)await enter.call(root,{navigationUI:'hide'});
    else await enter.call(root);
   }
  }catch(error){
   if(manual)hint();
  }finally{
   changing=false;
   sync();
  }
 }
 function firstInteraction(event){
  if(!event.isTrusted||tried||event.target===primary||event.target===menu)return;
  if(navigator.userActivation&&!navigator.userActivation.isActive)return;
  toggle(false);
 }
 primary.addEventListener('click',()=>toggle(true));
 menu.addEventListener('click',()=>toggle(true));
 document.addEventListener('click',firstInteraction,true);
 document.addEventListener('fullscreenchange',sync);
 document.addEventListener('webkitfullscreenchange',sync);
 sync();
})();
