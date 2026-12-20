// Original-IP development bootstrap. Runs before app.js.
(function(){
  const params=new URLSearchParams(location.search);
  const original=true;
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
  // Legacy layers render while loading. Keep those transient renders on Home;
  // restore the saved destination only once the original registry is ready.
  try{
    const staged=JSON.parse(localStorage.cardbound||'null');
    if(staged&&staged.originalModeInitialized){
      window.cbStagedInitialTab=staged.tab;
      staged.tab='Home';
      localStorage.cardbound=JSON.stringify(staged);
    }
  }catch{}
  let preserved=false;
  const preserve=()=>{
    if(preserved)return;
    try{
      localStorage.cardboundOriginal=localStorage.cardbound||'';
      localStorage.cardbound=localStorage.cardboundPrototypeBackup||'';
      localStorage.removeItem('cardboundOriginalActive');
      preserved=true;
    }catch{}
  };
  addEventListener('pagehide',preserve);
  addEventListener('beforeunload',preserve);
})();
