// Restore the existing illustrated assets from the Regional Trails playtest.
// Cards without a matching established illustration use clearly marked shared art.
(function(){
'use strict';
if(!window.CARDBOUND_ORIGINAL_MODE)return;
document.documentElement.classList.add('cb-restored');
const equipment='field_blade ironbound_buckler wayfarer_mail wayfarer_greaves ashwood_bow field_quiver trailhide_jerkin trailhide_leggings binder_rod emberglass_focus sigilweave_robe sigilweave_wraps'.split(' ');
const resources=['greenwake_sapling','ironbark_tree','whisperwillow','gloamwood_tree'];
const fauna={bramble_rat:0,thornback_boar:1,briarling:2,reedjaw:6,tideclaw:7,warden_of_oldwatch:8};
const sameResource={greenwake_softstone:4,ridge_ironvein:5,greenwake_gloam_seam:6,coast_silverfin:8,greenwake_reedscale:9,greenwake_glasswater_eel:10,coast_tideglass:11};
const scenes={Woodcutting:1,Mining:2,Fishing:3,Combat:4,Sailing:5,Caravans:0,Trails:0,Construction:7,Artisanry:7,Shipbuilding:5,Huntsmanship:0};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sheetFor(card){
  const equipmentIndex=equipment.indexOf(card.id),resourceIndex=resources.indexOf(card.id);
  if(equipmentIndex>=0)return ['gear',equipmentIndex,4,false];
  if(resourceIndex>=0)return ['resources',resourceIndex,4,false];
  if(Object.prototype.hasOwnProperty.call(fauna,card.id))return ['creatures',fauna[card.id],3,false];
  if(Object.prototype.hasOwnProperty.call(sameResource,card.id))return ['resources',sameResource[card.id],4,false];
  if(card.id==='woodcutter_hatchet')return ['landscapes',1,3,false];
  const activity=typeof A!=='undefined'?A.find(a=>a.id===card.id):null;
  const kind=card.profession||card.kind||activity?.kind||(card.type==='Monster'||card.type==='Boss'?'Combat':null);
  return ['landscapes',scenes[kind]??(card.slot?4:0),3,true];
}
function plate(sheet,index,columns,cls='',placeholder=''){
  const x=index%columns*100/(columns-1),y=Math.floor(index/columns)*100/(columns-1);
  return `<span class="cb-approved-art ${esc(cls)}" data-sheet="${sheet}" style="--art-x:${x}%;--art-y:${y}%;--art-size:${columns*100+5}%">${placeholder?`<span class="cb-approved-placeholder" aria-hidden="true">${esc(placeholder)}</span>`:''}</span>`;
}
window.cardImage=function(card,cls='cb-icon'){
  const [sheet,index,columns,shared]=sheetFor(card);
  return `<span class="cb-approved-icon" role="img" aria-label="${esc(card.name)}${shared?' — shared illustration, individual artwork pending':''}" data-art-kind="${shared?'shared':'established'}">${plate(sheet,index,columns,cls,shared?'TEMP':'')}</span>`;
};
try{cb2Img=cardImage}catch{};try{cbImg=cardImage}catch{}
const regions=[['greenwake','Greenwake Frontier',0],['mountain','Stoneveil Range',2],['coast','Tidemark Reach',5],['wildtrace','Wildtrace Expanse',0]];
function homeArt(){
  const state=window.cbRegionState||{highest:1,selected:'greenwake'},current=regions.find(r=>r[0]===state.selected)||regions[0];
  return `<section class="cb-restored-hero" style="--hero-x:${current[2]%3*50}%;--hero-y:${Math.floor(current[2]/3)*50}%" aria-label="Illustrated Region journey"><div><small>Cardbound • Region journey</small><h2>${current[1]}</h2><p>${C.filter(c=>own(c.id)>0).length} of ${C.length} Bindings collected</p></div></section><div class="cb-restored-routes" aria-label="Region routes">${regions.map(([id,name,index],i)=>`<button class="cb-restored-route" ${i+1>state.highest?'disabled':''} onclick="nav('World');cbRegionSelect('${id}')">${plate('landscapes',index,3)}<span><b>${i+1>state.highest?'Undiscovered Region':name}</b><small>${i+1>state.highest?'Continue the journey to unlock':id===state.selected?'Current Region • View World':'Travel to Region'}</small></span></button>`).join('')}</div>`;
}
const baseRender=render;
render=function(){
  const result=baseRender.apply(this,arguments),content=document.querySelector('.content');
  if(!content)return result;
  if(s.tab==='Home')content.insertAdjacentHTML('afterbegin',homeArt());
  if(s.tab==='World'&&(!window.cbRegionState||cbRegionState.selected==='greenwake')){
    const figure=document.createElement('figure');figure.className='cb-restored-map';
    figure.innerHTML='<div class="cb-restored-map-graphic"><img src="../atlas.png" alt="Illustrated Greenwake frontier overview"><span class="cb-restored-fog" aria-label="Undiscovered territory"></span></div><figcaption>Greenwake overview • Investigate below to reveal routes and discoveries.</figcaption>';
    const nav=content.querySelector('.panel');if(nav)nav.insertAdjacentElement('afterend',figure);else content.prepend(figure);
  }
  if(s.tab==='Pets'||s.tab==='Ascendants'){
    const banner=document.createElement('div');banner.className='cb-restored-banner';banner.style.setProperty('--banner-x',s.tab==='Pets'?'0%':'50%');banner.style.setProperty('--banner-y',s.tab==='Pets'?'0%':'100%');
    const title=document.createElement('strong');title.textContent=s.tab==='Pets'?'Companions':'Ascendants';banner.append(title);content.prepend(banner);
  }
  return result;
};
})();
