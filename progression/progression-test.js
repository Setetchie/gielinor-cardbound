// Testing-only acceleration; the staged route has its own isolated save.
(()=>{
  // Legacy saves store all copies in owned and the foil subset in foils.
  // Keep that representation so either variant satisfies existing unlocks.
  // Older duplicate handling could leave the recorded foil count above total.
  for(const [id,count] of Object.entries(s.foils||{})){
    if((Number(s.owned[id])||0)<(Number(count)||0))s.owned[id]=Number(count)||0;
  }
  window.cbStandardCount=id=>Math.max(0,(Number(s.owned?.[id])||0)-(Number(s.foils?.[id])||0));
  window.shred=function(id){
    const card=B[id];
    if(!card||cbStandardCount(id)<2)return toast('No duplicate standard copies to shred');
    s.owned[id]--;s.fragments=(Number(s.fragments)||0)+1;
    save();render();toast(`Shredded ${card.name}`);
  };
  window.shredAllDuplicates=function(){
    let total=0;
    for(const card of C){const duplicates=Math.max(0,cbStandardCount(card.id)-1);if(duplicates){s.owned[card.id]-=duplicates;s.fragments=(Number(s.fragments)||0)+duplicates;total+=duplicates;}}
    save();render();toast(total?`Shredded ${total} standard duplicate cards`:'No standard duplicates to shred');
  };
  const originalReward=window.rewardFor;
  const foilActivity=activity=>!!activity&&Number(s.foils?.[activity.id]||0)>0;
  window.rewardFor=function(activity){return Number((originalReward.apply(this,arguments)*(foilActivity(activity)?1.05:1)*(s.testingBoost10x?10:1)).toFixed(4))};
  let settlingFoilActivity=false;
  const originalXp=window.xp;
  window.xp=function(kind,amount){
    const gain=Number((amount*(settlingFoilActivity?1.05:1)*(s.testingBoost10x?10:1)).toFixed(4));
    const parent=['Melee','Ranged','Magic'].includes(kind)?'Combat':['Trails','Caravans','Sailing'].includes(kind)?'Travel':['Artisanry','Construction','Shipbuilding'].includes(kind)?'Craftsmanship':null;
    if(parent)originalXp.call(this,parent,gain);
    return originalXp.call(this,kind,gain);
  };
  const originalSettle=window.settleIdle;
  window.settleIdle=function(){
    const previous=settlingFoilActivity;
    settlingFoilActivity=foilActivity(A.find(a=>a.id===s.idle?.activityId));
    try{return originalSettle.apply(this,arguments)}finally{settlingFoilActivity=previous}
  };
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
        panel.innerHTML=`<h3>Progression testing</h3><p>Multi-Region progression test. Names and balance are still in development.</p><button id="cb-test-boost" type="button" aria-pressed="${!!s.testingBoost10x}" onclick="cbToggleTestingBoost()">10× XP and Pack Points: ${s.testingBoost10x?'On':'Off'}</button><p class="muted">Testing only. The boost does not change action speed or pack odds. This build uses a separate save.</p>`;
        const hero=content.querySelector('.cb-restored-hero');
        if(hero)hero.insertAdjacentElement('afterend',panel);else content.prepend(panel);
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
