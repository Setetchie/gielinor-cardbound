// Original-IP development bootstrap. Runs before app.js.
(function(){
  const params=new URLSearchParams(location.search);
  // Pages is the public Greenwake playtest. Keep local prototype fixtures opt-in.
  const publicPlaytest=location.hostname==='setetchie.github.io' && location.pathname.startsWith('/gielinor-cardbound/');
  const original=publicPlaytest || params.get('content')==='original'||params.get('original')==='1';
  window.CARDBOUND_ORIGINAL_MODE=original;
  window.gwIndividual=original&&(publicPlaytest?params.get('individual')!=='0':params.get('individual')==='1');
  if(window.gwIndividual){
    // Isolate all game and shop keys, including property-style access in older modules.
    for(const type of ['localStorage','sessionStorage']){
      const store=window[type],prefix='gwIndividual1.';
      const api={
        getItem:k=>store.getItem(prefix+k),
        setItem:(k,v)=>store.setItem(prefix+k,v),
        removeItem:k=>store.removeItem(prefix+k)
      };
      Object.defineProperty(window,type,{configurable:true,value:new Proxy(api,{
        get:(obj,k)=>Object.hasOwn(obj,k)?obj[k]:api.getItem(k)??undefined,
        set:(_,k,v)=>{api.setItem(k,v);return true},
        deleteProperty:(_,k)=>{api.removeItem(k);return true}
      })});
    }
    return;
  }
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