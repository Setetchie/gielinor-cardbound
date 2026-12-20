// Isolate the staged test build from the adjacent Waystone playtest's saves.
(()=>{
  const prefix='cardbound-staged-test:';
  function scoped(native){
    const keys=()=>Array.from({length:native.length},(_,i)=>native.key(i)).filter(k=>k&&k.startsWith(prefix));
    return new Proxy(native,{
      get(target,key){
        if(key==='getItem')return k=>target.getItem(prefix+String(k));
        if(key==='setItem')return (k,v)=>target.setItem(prefix+String(k),String(v));
        if(key==='removeItem')return k=>target.removeItem(prefix+String(k));
        if(key==='clear')return ()=>keys().forEach(k=>target.removeItem(k));
        if(key==='key')return i=>keys()[i]?.slice(prefix.length)??null;
        if(key==='length')return keys().length;
        if(typeof key==='symbol')return Reflect.get(target,key,target);
        return target.getItem(prefix+key)??undefined;
      },
      set(target,key,value){target.setItem(prefix+String(key),String(value));return true},
      deleteProperty(target,key){target.removeItem(prefix+String(key));return true}
    });
  }
  for(const name of ['localStorage','sessionStorage']){
    const storage=window[name];
    Object.defineProperty(window,name,{value:scoped(storage),configurable:true});
  }
})();
