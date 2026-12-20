// Original-IP development bootstrap. Runs before app.js.
(function(){
  const params=new URLSearchParams(location.search);
  // Pages is the public Greenwake playtest. Keep local prototype fixtures opt-in.
  const publicPlaytest=location.hostname==='setetchie.github.io' && location.pathname.startsWith('/gielinor-cardbound/');
  const original=publicPlaytest || params.get('content')==='original'||params.get('original')==='1';
  window.CARDBOUND_ORIGINAL_MODE=original;
  if(!original){
    // Recover prototype save if a prior original-mode tab exited unexpectedly.
    if(localStorage.cardboundOriginalActive==='1'&&localStorage.cardboundPrototypeBackup!=null){
      localStorage.cardbound=localStorage.cardboundPrototypeBackup;
      localStorage.removeItem('cardboundOriginalActive');
    }
    return;
  }
  if(localStorage.cardboundOriginalActive!=='1'){
    localStorage.cardboundPrototypeBackup=localStorage.cardbound||'';
  }
  localStorage.cardboundOriginalActive='1';
  localStorage.cardbound=localStorage.cardboundOriginal||'';
  const preserve=()=>{
    try{
      // beforeunload and pagehide may both fire. The first call already restored the prototype.
      if(localStorage.cardboundOriginalActive!=='1')return;
      localStorage.cardboundOriginal=localStorage.cardbound||'';
      localStorage.cardbound=localStorage.cardboundPrototypeBackup||'';
      localStorage.removeItem('cardboundOriginalActive');
    }catch{}
  };
  addEventListener('pagehide',preserve);
  addEventListener('beforeunload',preserve);
})();