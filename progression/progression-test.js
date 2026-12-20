// Testing-only acceleration; the staged route has its own isolated save.
(()=>{
  const originalReward=window.rewardFor;
  window.rewardFor=function(activity){return originalReward.apply(this,arguments)*(s.testingBoost10x?10:1)};
  const originalXp=window.xp;
  window.xp=function(kind,amount){return originalXp.call(this,kind,amount*(s.testingBoost10x?10:1))};
  window.cbToggleTestingBoost=()=>{
    settleIdle(false);
    s.testingBoost10x=!s.testingBoost10x;
    save();
    render();
  };
  const originalRender=window.render;
  window.render=function(){
    const result=originalRender.apply(this,arguments);
    if(s.tab==='Home'){
      const content=document.querySelector('.content');
      if(content){
        const panel=document.createElement('section');
        panel.className='panel';
        panel.innerHTML=`<h3>Progression testing</h3><p>Greenwake test build. Later Regions are still in development.</p><button id="cb-test-boost" type="button" aria-pressed="${!!s.testingBoost10x}" onclick="cbToggleTestingBoost()">10× XP and Pack Points: ${s.testingBoost10x?'On':'Off'}</button><p class="muted">Testing only. The boost does not change action speed or pack odds. This build uses a separate save.</p>`;
        content.prepend(panel);
      }
    }
    return result;
  };
  const validTabs=['Home','Activity','World','Packs','Collection','Bank','Forge','Pets','Ascendants','Community','Store','Settings'];
  if(validTabs.includes(window.cbStagedInitialTab))s.tab=window.cbStagedInitialTab;
  window.cbOriginalContentReady=true;
  settleIdle(false);
  save();
})();
