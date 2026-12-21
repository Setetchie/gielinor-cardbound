// Region groupings are a field-test proposal. The live registry owns rewards and gates.
(()=>{
if(!window.CARDBOUND_ORIGINAL_MODE)return;
document.documentElement.classList.add('frontier');
document.title='Greenwake · Waystone Playtest';
const places=[
 {name:'Greenwake Frontier',art:0,tag:'Forest • Woodcutting',story:'Follow the millrace upstream. The oldest trees still carry the marks of the first Binders.',kinds:['Woodcutting'],creatures:['bramble_rat','thornback_boar','briarling','mossfang_wolf'],contracts:['hunt_frontier_vermin','hunt_fang_and_thorn']},
 {name:'Oldwatch Depths',art:2,tag:'Caverns • Mining',story:'Blue seams thread the broken foundations. Listen for the Warden beyond the last lantern.',kinds:['Mining'],creatures:['shardcrawler','gloom_bat','stonehide_mauler','warden_of_oldwatch'],contracts:['hunt_deep_delve','hunt_oldwatch_disturbance']},
 {name:'Glasswater Coast',art:5,tag:'Estuary • Fishing & Sailing',story:'Silverfin rise with the morning tide. Beyond the reeds, a red sail marks the way to deeper water.',kinds:['Fishing','Sailing'],creatures:['reedjaw','tideclaw'],contracts:[]}
];
const equipment='field_blade ironbound_buckler wayfarer_mail wayfarer_greaves ashwood_bow field_quiver trailhide_jerkin trailhide_leggings binder_rod emberglass_focus sigilweave_robe sigilweave_wraps deckhands_kit salvage_winch trawl_rig charting_table'.split(' ');
const resources='greenwake_sapling ironbark_tree whisperwillow gloamwood_tree softstone_outcrop ironvein gloam_ore starshard_node silverfin_shoal reedscale_pool glasswater_eel tideglass_school greenwake_harbor_deliveries greenwake_coastal_soundings greenwake_driftwood_recovery greenwake_outer_reach_survey'.split(' ');
const fauna=['bramble_rat','thornback_boar','briarling','shardcrawler','gloom_bat','stonehide_mauler','reedjaw','tideclaw','warden_of_oldwatch'];
const scenes={Woodcutting:1,Mining:2,Fishing:3,Combat:4,Sailing:5,Slayer:6};
const label=k=>k==='Slayer'?'Huntsmanship':k;
const art=c=>{
  if(typeof c==='number')return c;
  const n=fauna.indexOf(c.id);
  if(n!==-1)return n+9;
  if(c.kind==='Slayer')return art(B[c.reqCards[0]]);
  if(c.id==='mossfang_wolf')return 6;
  if(c.id==='woodcutter_hatchet')return 1;
  if(c.sailingCategory)return 5;
  return scenes[c.profession||c.kind]??(c.slot?4:8);
};
function plate(c,cls=''){
  if(c.insignia||c.global&&c.kind)return `<span aria-hidden="true" class="gw-art gw-emblem gw-zone-${c.route} ${cls}" data-grade="${c.rarity}">${regional.medallion(c)}</span>`;
  const gear=equipment.indexOf(c.id), node=resources.indexOf(c.id);
  if(gear>=0||node>=0){
    const i=Math.max(gear,node);
    return '<span aria-hidden="true" class="gw-art '+cls+' gw-'+(gear>=0?'gear':'resource')+'" style="--x:'+i%4*100/3+'%;--y:'+Math.floor(i/4)*100/3+'%"></span>';
  }
  const n=art(c);
  return `<span aria-hidden="true" class="gw-art ${cls} ${n>=9?'gw-fauna':''}" style="--x:${n%3*50}%;--y:${Math.floor(n%9/3)*50}%"></span>`;
}
const icon=(c,cls='cb-icon')=>`<span class="cb-img-wrap gw-icon" role="img" aria-label="${c.name}">${plate(c,cls)}</span>`;
window.cardImage=icon;
if(typeof cb2Img==='function')cb2Img=icon;
const level=k=>s.skills[k]||1;
const owned=id=>Number(s.owned[id]||0)>0;
const tasks=p=>A.filter(a=>a.route===places.indexOf(p));
const available=a=>owned(a.id)&&cbOriginalMeets(a);
let shelf='',region=null,filter='',selected=null;
const start=()=>`<div class="gw-hero">${plate(0)}<div><small>THE SHATTERED REACH</small><h1>Greenwake</h1><p>${C.filter(c=>owned(c.id)).length} of ${C.length} bindings collected</p></div></div>`;
const skills=[['Woodcutting',1],['Mining',2],['Fishing',3],['Combat',4],['Sailing',5],['Slayer',6]];
function active(){
  const a=A.find(a=>a.id===s.idle?.activityId);
  return a?`<button class="gw-running" onclick="gw.visit(${places.findIndex(p=>tasks(p).includes(a))},'${a.kind}')">${plate(a)}<span><small>ACTIVE • ${label(a.kind)}</small><b>${a.name}</b></span>View →</button>`:'';
}
function home(){
  return `<div class="gw">${start()}
    <button class="gw-tour" onclick="document.querySelector('#gw-ledger').showModal()"><span>How to play</span><small>${window.gwIndividual?'Individual test · 20 Dec 2026':'Mistbound Paths · 19 Dec 2026'}  ↗</small></button>
    ${window.gwIndividual?'<p class="gw-story">Private test save · Trails take 2 minutes. Open Pets for companions or Forge for crafting.</p>':''}${tripStatus()}${active()}
    <div class="gw-heading"><h2>Field routes</h2><button onclick="nav('World')">World map ↗</button></div>
    <div class="gw-places">${places.map((p,i)=>{
      const rows=tasks(p);
      return `<button class="gw-place" onclick="gw.visit(${i})">${plate(p.art)}<span><small>${p.tag}</small><strong>${p.name}</strong><em>${regional.visited(i)?rows.filter(available).length+" ready":"Locked · Explore "+trails[i-1][0]} · ${rows.filter(a=>owned(a.id)).length}/${rows.length} collected</em></span><b>›</b></button>`;
    }).join('')}</div>
    <div class="gw-heading"><h2>Skill journal</h2><button onclick="nav('Activity')">Activities ↗</button></div>
    <div class="gw-skills">${skills.map(([kind,n])=>`<button onclick="gw.visit(${places.findIndex(p=>tasks(p).some(a=>a.kind===kind))},'${kind}')">${plate(n)}<b>${label(kind)}</b><small>Level ${level(kind)}</small></button>`).join('')}</div>
    <button class="gw-place gw-hunt" onclick="cbOwnerSkill('Huntsmanship');cbOwnerSubset('Huntsmanship')">${illustration(1)}<span><small>Huntsmanship</small><strong>Bramblefox trail</strong><em>Track · Stalk · Hunt</em></span>›</button>
    <div class="gw-heading"><h2>Binder’s desk</h2><button onclick="gwShred.open()">Shred</button><button onclick="gw.guide()">Field guide ↗</button></div>
    <div class="gw-skills">${[['Collection','Codex',8],['Forge','Forge',7],['Packs','Packs',0]].map(([tab,title,n])=>`<button onclick="nav('${tab}')">${plate(n)}<b>${title}</b></button>`).join('')}</div>
    </div>`;
}
function loadout(){
  const presets=s.loadoutPresets||[];
  const text=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return `<details class="gw-kit"><summary>Loadout · ${B[s.equipped.weapon]?.name||'Unarmed'} · ${power()} Power</summary>
    <p>${Object.values(s.equipped).filter(id=>B[id]).map(id=>B[id].name+(s.equippedFoil[B[id].slot]?" ✦ Foil":"")).join(' · ')||'No gear equipped'}</p>
    ${presets.map((p,i)=>`<button onclick="cbEquipLoadoutPreset(s.loadoutPresets[${i}].id)">Equip ${text(p.name)}</button>`).join('')}
    <button onclick="cbOwnerSaveLoadout()">Save current loadout</button></details>`;
}
function rates(a){
  const seconds=cycleSeconds(a),points=rewardFor(a),xp=cbCombat.encounterXP(a);
  return `${window.gwFavor?.(a)?.points?`<p>${gwFavor(a).label}</p>`:""}<div class="gw-rates"><span>${xp} XP · ${points} points / ${seconds}s</span>
   <span>${Math.floor(3600*xp/seconds).toLocaleString()} XP · ${Math.floor(3600*points/seconds).toLocaleString()} points / hour</span></div>`;
}


function task(a){
  const active=s.idle?.activityId===a.id, missing=(a.reqCards||[]).filter(id=>!owned(id));
  const k=a.reqSkill||a.kind, req=a.reqLevel||1;
  const gate=regional.gate(a);
  const reasons=[gate!==null&&"Explore "+trails[gate][0],!owned(a.id)&&'Collect this binding',level(k)<req&&`${label(k)} level ${req}`,...missing.map(id=>B[id].name)].filter(Boolean);
  const open=selected===a.id;
  return `<article class="gw-task ${active?'gw-live':''}">
    <button class="gw-open" aria-expanded="${open}" onclick="gw.details('${a.id}')">${plate(a)}
    <span><small>${label(a.kind)} · Lv ${req}</small><strong>${a.name}</strong><em>${active?'Active':available(a)?'Ready':reasons.join(' · ')||'Locked'}</em></span><b>${open?'−':'+'}</b></button>
    ${open?`<div class="gw-detail"><p>${regional.bonus(a)?'Equipment +'+regional.bonus(a)+' points per action · ':''}${a.rarity} · ${a.family||a.sailingCategory||label(a.kind)}</p>${rates(a)}${loadout()}
      ${active?'<button onclick="stopIdle()">Stop activity</button>':available(a)?`<button onclick="gw.begin('${a.id}')">${s.idle?.activityId?'Switch activity':'Start activity'}</button>`:gate!==null?`<button onclick="gw.seek(${gate})">Explore ${trails[gate][0]}</button>${regional.visited(a.route)&&!owned(a.id)?`<button onclick="regional.browse(${a.route})">Browse packs</button>`:""}`:`<button onclick="regional.browse(${a.route})">Browse packs</button>`}
    </div>`:''}</article>`;
}
function route(){
  const p=places[region], rows=tasks(p);
  return `<div class="gw">
   <div class="cb-context"><button class="secondary" onclick="gw.back()">← All routes</button><b>${filter?label(track(filter))+' · Lv '+level(track(filter))+' · '+(s.xp[track(filter)]||0)+' / '+(20+level(track(filter))**2*8)+' XP':rows.filter(available).length+' / '+rows.length+' ready'}</b></div>
   <div class="gw-hero gw-small">${plate(p.art)}<div><small>${p.tag}</small><h1>${p.name}</h1></div></div>
   <p class="gw-story">${p.story}</p>${regional.visited(region)?`<button class="gw-tour" onclick="regional.browse(${region})">Browse ${p.name} packs ↗</button>`:`<button class="gw-tour" onclick="gw.seek(${region-1})">Locked · Explore ${trails[region-1][0]} ↗</button>`}
   <div class="gw-tabs">${['',...new Set(rows.map(a=>a.kind))].map(k=>`<button aria-pressed="${filter===k}" onclick="gw.visit(${region},'${k}')">${label(k)||'All'}</button>`).join('')}</div>
   ${filter?journey(filter):''}
   ${rows.filter(a=>!filter||a.kind===filter).sort((a,b)=>Number(available(b))-Number(available(a))||(a.reqLevel||1)-(b.reqLevel||1)).map(task).join('')}
   </div>`;
}
// The guide derives its drop sources and dependencies from live card definitions.
const track=k=>['Woodcutting','Mining','Fishing'].includes(k)?'Gathering':k;
const role=c=>c.yieldBonus?label(c.specialty)+' · +'+c.yieldBonus+' points/action':c.slot?`Equip · ${c.profession==='Woodcraft'?'Woodcutting':c.profession||c.combatStyle||c.type} · +${c.power||0} Power`:
  c.type==='Sailing Facility'?'Ship facility':label(A.find(a=>a.id===c.id)?.kind||c.type);
let discipline='',origin='';
function guide(){
  const entries=C.filter(c=>!origin||(origin==='global'?c.global:!c.global&&c.route===Number(origin)))
    .filter(c=>!discipline||[c.specialty,c.combatStyle,c.kind,A.find(a=>a.id===c.id)?.kind].includes(discipline))
    .filter(c=>!shelf||shelf==='missing'&&!owned(c.id)||shelf==='equipment'&&c.slot||shelf==='routes'&&A.some(a=>a.id===c.id));
  return `<div class="gw">
    <div class="cb-context"><button class="secondary" onclick="gw.back()">← Home</button><b>${C.filter(c=>owned(c.id)).length} / ${C.length} bindings</b></div>
    <div class="gw-heading"><h2>Field guide</h2><button onclick="gwShred.open()">Shred</button></div>
    <div class="gw-tabs">${[['','All'],['missing','Missing'],['equipment','Gear'],['routes','Activities']].map(([key,title])=>`<button aria-pressed="${key===shelf}" onclick="gw.guide('${key}')">${title}</button>`).join('')}</div>
    <div class="gw-filter"><select aria-label="Filter by skill" onchange="gw.refine(this.value,null)">
    <option value="">All skills</option>${['Combat','Melee','Ranged','Magic','Woodcutting','Mining','Fishing','Sailing','Slayer'].map(k=>`<option value="${k}" ${discipline===k?'selected':''}>${label(k)}</option>`).join('')}</select>
    <select aria-label="Filter by origin" onchange="gw.refine(null,this.value)"><option value="">All origins</option>
    ${['global','0','1','2'].map(k=>`<option value="${k}" ${origin===k?'selected':''}>${k==='global'?'Global':places[Number(k)].name}</option>`).join('')}</select></div>
    <div class="gw-book">${entries.map(c=>{
      const index=places.findIndex(p=>tasks(p).some(a=>a.id===c.id));
      const sources=Object.entries(packs).filter(([,p])=>p.o[R.indexOf(c.rarity)]>0).map(([name])=>name);
      const unlocks=A.filter(a=>a.reqCards?.includes(c.id)).map(a=>a.name);
      const live=s.equipped[c.slot]===c.id;
      return `<article class="gw-task">
        <button class="gw-open" aria-expanded="${selected===c.id}" onclick="gw.details('${c.id}')">${plate(c)}<span><small>${c.rarity} · ${owned(c.id)?'Owned ×'+s.owned[c.id]:'Missing'}</small><strong>${c.name}</strong><em>${role(c)}${c.slot?' · '+regional.slot(c.slot):''}</em></span><b>${selected===c.id?'−':'+'}</b></button>
        ${selected===c.id?`<div class="gw-detail"><p>${regional.describe(c)}</p><p>Standard ×${(s.owned[c.id]||0)-foilCount(c.id)} · Foil ×${foilCount(c.id)}</p>
          <p>${regional.visited(c.route)?'Found in '+regional.sources(c).join(', ')+' · '+sources.join(' · '):'Explore '+trails[c.route-1][0]+' to unlock packs'}</p>
        ${unlocks.length?`<p>Required for ${unlocks.join(' · ')}</p>`:''}
        ${index>=0?`<button onclick="gw.find('${c.id}',${index})">Visit ${places[index].name}</button>`:
          c.slot&&owned(c.id)?gw.variants(c):
          `<button onclick="regional.visited(${c.route})?regional.browse(${c.route}):gw.visit(${c.route})">${regional.visited(c.route)?'Browse packs':'Visit route'}</button>`}</div>`:''}
      </article>`;
    }).join('')||'<p>No bindings match these filters.</p>'}</div>
  </div>`;
}
function journey(k){
  const skill=track(k),lv=level(skill),xp=s.xp[skill]||0,required=20+lv*lv*8;
  const next=A.filter(a=>a.kind===k&&a.reqLevel>lv).sort((a,b)=>a.reqLevel-b.reqLevel)[0];
  return `<section class="gw-progress"><strong>${label(skill)} · Level ${lv}</strong>
  <progress max="${required}" value="${xp}"></progress>
  <em>${xp} / ${required} XP${skill==='Gathering'?` · ${s.subsetProgress[k]||0} ${k} mastery`:''}</em>
  ${next?`<p>Next at level ${next.reqLevel} · ${next.name}</p>`:''}</section>`;
}
// Location discovery uses the existing two-hour owner preview. No extra currency or XP.
const trails=[
  ['Veiled Grove Trail','Whisperwillow Hollow',1,'Woodcutting','Lantern beetles nest among the willow roots.'],
  ['Cut-stone Descent','Starshard Vault',2,'Mining','A seam of blue crystal lights the ruined gate.'],
  ['Saltwind Passage','Silverfin Sound',3,'Fishing','Meet the shoal where the freshwater meets the tide.'],
  ['Rootbridge','Emerald Canopy',1,'Woodcutting','The canopy opens to the high forest.'],
  ['Crystal Stair','Echo Foundry',2,'Mining','An old furnace glows beneath the vault.'],
  ['Reef Crossing','Moonpool Anchorage',3,'Fishing','Quiet water shelters the outer fleet.']
];
const duration=window.gwIndividual?120000:7200000;
const log=s.frontierLog??={seen:[],trip:null,reveal:null};
const known=i=>log.seen.includes(i)||(i<3?regional.visited(i):log.seen.includes(i-3));
const nextPaths=i=>[i<2?i+1:null,i<3?i+3:null].filter(n=>n!==null);
const leads=i=>nextPaths(i).map(n=>'<button onclick="gw.preview('+n+')">'+(log.seen.includes(n)?trails[n][1]:trails[n][0])+' →</button>').join('');
let path=0;
function settleTrip(){
  if(!log.trip||Date.now()<log.trip.end)return false;
  const i=log.trip.id;
  if(!log.seen.includes(i))log.seen.push(i);
  log.reveal=i;log.trip=null;save();return true;
}
function tripStatus(){
  if(log.reveal!==null){
    const [trail,name,art,skill,story]=trails[log.reveal];
    return `<aside class="gw gw-reveal"><div class="gw-hero gw-small">${illustration(3+log.reveal%3)}<div><small>LOCATION DISCOVERED • ${skill}</small><h1>${name}</h1></div></div><p>${story}</p><button onclick="gw.acknowledge()">Record in journal</button></aside>`;
  }
  if(!log.trip)return '';
  const left=Math.max(0,log.trip.end-Date.now());
  return `<aside class="gw gw-progress"><small>EXPLORING • ${Math.ceil(left/60000)} min left</small>
    <strong>${trails[log.trip.id][0]}</strong><progress max="${duration}" value="${duration-left}"></progress>
    <em>${left>duration/2?'Next checkpoint · Trail midpoint':'Past the midpoint'} · Cannot stop</em></aside>`;
}
function trailView(){
  const mode=JSON.parse(sessionStorage.cbOwnerV45||'{}').world;
  if(mode==='list')return `<section class="gw"><h2>Location Exploration</h2>${trails.map(([trail,name,art],i)=>!known(i)?"":`<button class="gw-place" onclick="gw.preview(${i})">${plate(art)}<span><small>${places[i%3].name}</small><strong>${log.seen.includes(i)?name:trail}</strong><em>${log.seen.includes(i)?'Explored':'Discovered · View details'}</em></span>›</button>`).join('')}</section>`;
  if(!known(path))path=0;
  const [trail,name,art,skill,story]=trails[path];
  return `<section class="gw"><div class="cb-context"><button onclick="cbOwnerWorld('list')">← Locations</button></div>
    <div class="gw-hero gw-small">${log.seen.includes(path)?illustration(3+path%3):plate(art)}<div><small>${places[path%3].name}</small><h1>${log.seen.includes(path)?name:trail}</h1></div></div>
    ${log.seen.includes(path)?`<p>${story}</p><button onclick="gw.travel(${path%3})">Visit field route</button><p>${path<3?"Advanced activities unlocked"+(path<2?" · "+places[path+1].name+" open":""):"Level 30+ routes uncovered"} · Check Ascendants for new bindings</p>${leads(path)}`:
      `<p class="gw-story">${places[path%3].story}</p><p>${window.gwIndividual?'2 minutes · Test clock · Midpoint at 1 minute':'2 hours · Trail midpoint at 1 hour'} · Cannot stop</p>
      <button class="primary" onclick="gw.explore()" ${log.trip||log.reveal!==null?'disabled':''}>Begin Exploration</button>`}
  </section>`;
}
function chart(){
  settleTrip();
  const mode=JSON.parse(sessionStorage.cbOwnerV45||'{}').world;
  const panel=document.createElement('div');
  panel.innerHTML=worldPage();
  if(mode==='list'||mode==='exploration'){
    return panel.querySelector('.cb-world-views').outerHTML+tripStatus()+trailView();
  }
  const canvas=panel.querySelector('.cb-owner-map-canvas');
  if(canvas){
    canvas.classList.add('gw-atlas');
    const pos=[[17,50],[49,36],[74,77]],nodes=[[29,19],[76,23],[51,89],[15,81],[53,11],[88,49]];
    const at=([x,y])=>'left:'+x+'%;top:'+y+'%';
    const link=([x,y],[u,v])=>`<path d="M${x} ${y} L${u} ${v}"/>`;
    const lines=nodes.map((p,i)=>known(i)?link(i>=3?nodes[i-3]:pos[i],p)+(i<2&&log.seen.includes(i)?link(p,pos[i+1]):''):'').join('');
    canvas.innerHTML=`<svg class="gw-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`+
      pos.map((p,i)=>regional.visited(i)?'':`<div class="gw-cloud" style="${at(p)}" aria-label="Locked region"></div>`).join('')+
      nodes.map((p,i)=>log.seen.includes(i)?'':`<div style="${at(p)}" class="gw-cloud ${known(i)?'thin':'dense'}" aria-label="${known(i)?'Discovered':'Undiscovered'}"></div>`).join('')+
      places.map((place,i)=>`<button class="gw-pin" style="${at(pos[i])}" onclick="gw.travel(${i})">
        <b>${regional.visited(i)?place.name:'Locked region'}</b><small>${regional.visited(i)?place.kinds.join(' · '):'Explore '+trails[i-1][0]}</small></button>`).join('')+
      nodes.map((p,i)=>{
        if(!known(i))return '';
        const found=log.seen.includes(i);
        return `<button class="gw-pin gw-landmark ${found?'gw-found':'gw-mist'}" style="${at(p)}" onclick="gw.preview(${i})">
        <b>${found?trails[i][1]:'Explore'}</b><small>${found?'Explored':trails[i][0]}</small></button>`;
      }).join('');
    const toolbar=panel.querySelector('.cb-map-tools');
    toolbar.insertAdjacentHTML('afterend',`<div class="gw-jump">${['Forest','Caverns','Coast'].map((name,i)=>`<button onclick="gw.focus(${i})">${name}</button>`).join('')}</div>`);
  }


  return tripStatus()+panel.innerHTML;
}
const tripActions={
  seek(i){nav('World');while(i>0&&!known(i))i=i>=3?i-3:i-1;gw.preview(i)},
  preview(i){if(!known(i))return;path=i;cbOwnerWorld('exploration')},
  explore(){
    if(!known(path)||log.trip||log.seen.includes(path)||log.reveal!==null)return;
    log.trip={id:path,end:Date.now()+duration};save();render();
  },
  acknowledge(){log.reveal=null;save();render()}
};
settleTrip();
setInterval(()=>{
  if(document.hidden)return;
  if(settleTrip())render();
  else if(log.trip){
    const live=document.querySelector('aside.gw-progress');
    if(live)live.outerHTML=tripStatus();
  }
},15000);


function illustration(i,cls=''){
  return `<span aria-hidden="true" class="gw-art gw-lore ${cls}" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*50}%"></span>`;
}
function huntPage(){
  let state={};
  try{state=JSON.parse(localStorage.cbV44Hunt||'{}')}catch{}
  const status=state.bramblefox;
  const step=status==='tracked'?1:status==='stalked'?2:0;
  const verbs=['Track','Stalk','Hunt'],phases=['track','stalk','hunt'];
  const clues=['Follow the paw prints down to the millrace.','Fresh fur clings to the thorn hedge. Approach through the fern beds.','The Bramblefox is drinking at the water’s edge.'];
  return `<div class="gw"><div class="cb-context"><button onclick="cbOwnerSkill('Huntsmanship')">← Huntsmanship</button><b>Level ${level('Slayer')} · ${s.xp.Slayer||0} XP</b></div>
    <div class="gw-hero gw-small">${illustration(1)}<div><small>GREENWAKE • ${step+1} / 3</small><h1>Bramblefox</h1></div></div>
    <p class="gw-story">${clues[step]}</p>
    <button class="primary" onclick="cbV44Hunt('bramblefox','${phases[step]}')">${verbs[step]}</button>
    <p class="muted">Test hunt · 50% chance to find the Bramblefox Cub.</p>
    <button class="gw-place" onclick="nav('Pets')">${illustration(0)}<span><small>Pet journal</small><strong>Bramblefox Cub</strong></span>›</button>
    <div class="gw-heading"><h2>Contracts</h2></div>
    ${A.filter(a=>a.kind==='Slayer').map(task).join('')}
    <article class="gw-place">${illustration(2)}<span><small>Special hunt</small><strong>Gloam Antler</strong><em>Locked</em></span></article></div>`;
}
function decorate(tab,scene,title){
  const base=cbResolvePage(tab);
  cbRegisterPage(tab,()=>`<div class="gw-banner">${illustration(scene)}<strong>${title}</strong></div>`+base());
}
decorate('Ascendants',7,'The Wayfinder');
decorate('Pets',0,'Companions');
// A local sample offer lets the owner inspect both sides without an online account.
if(localStorage.getItem('gwOwnerSocial')===null){
 localStorage.setItem('gwOwnerSocial',JSON.stringify({
  friend:false,incoming:true,outgoing:false,showcase:['field_blade','bramble_rat','greenwake_sapling'],
  offers:[{direction:'in',player:'Test Ranger',status:'pending',give:['ashwood_bow'],request:['field_blade']}]
 }));
}
decorate('Community',8,'Trading post');
const codex=cbResolvePage('Collection');
cbRegisterPage('Collection',()=>`<div class="gw gw-compact"><button class="gw-tour" onclick="gwShred.open()">Shred duplicates</button><button class="gw-place" onclick="nav('Home');gw.guide()">${plate(8)}<span><small>${C.filter(c=>owned(c.id)).length} / ${C.length} collected</small><strong>Field guide</strong></span>›</button></div>`+codex());


const worldPage=cbResolvePage('World');
const activityPageBase=cbResolvePage('Activity');
cbRegisterPage('Activity',()=>{
 const state=JSON.parse(sessionStorage.cbOwnerV45||'{}');
 if(state.activityGroup==='Exploration')return chart();
 if(state.subset==='Huntsmanship')return huntPage();
 if(state.activityGroup==='Raids')return '<div class="gw-banner">'+illustration(6)+'<strong>Rootvault</strong></div>'+activityPageBase();
 return activityPageBase();
});
cbRegisterPage('World',()=>chart()+`<section class="gw"><div class="gw-heading"><h2>Field routes</h2></div>
  <div class="gw-places">${places.map((p,i)=>`<button class="gw-place" onclick="gw.travel(${i})">${plate(p.art)}<span><small>${p.tag}</small><strong>${p.name}</strong></span><b>›</b></button>`).join('')}</div></section>`);


window.gw={
 ...tripActions,
 variants(c,modal=false){
   return [false,true].map(foil=>{
     const count=foil?foilCount(c.id):(s.owned[c.id]||0)-foilCount(c.id);
     if(!count)return '';
     const live=s.equipped[c.slot]===c.id&&!!s.equippedFoil[c.slot]===foil;
     const title=foil?'Foil':'Standard';
     const close=modal?"this.closest('.v44-modal-wrap').remove();":"";
     return `<button class="${foil?'gw-perfect':''}" ${live?'disabled':''} onclick="${close}equip('${c.id}',${foil})">${live?'Equipped':'Equip'} ${title} ×${count}${foil&&c.power?' · +5% power':''}</button>`+
       (modal?`<button onclick="cbOwnerAssignLoadout('${c.id}',${foil})">Assign ${title} to loadout</button>`:'');
   }).join('');
 },
 focus(i){
   const map=document.querySelector('.gw-atlas')?.parentElement;
   const pin=map?.querySelectorAll('.gw-pin:not(.gw-landmark)')[i];
   if(!pin)return;
   const a=map.getBoundingClientRect(),b=pin.getBoundingClientRect();
   map.scrollBy(b.left+b.width/2-a.left-a.width/2,b.top+b.height/2-a.top-a.height/2);
 },
 refine(skill,source){discipline=skill??discipline;origin=source??origin;selected=null;render()},
 guide(k=''){if(region!=='guide'){discipline='';origin=''} shelf=k;region='guide';selected=null;render();scrollTo(0,0)},
 travel(i){nav('Home');gw.visit(i)},
 find(id,i){gw.visit(i,A.find(a=>a.id===id).kind);selected=id;render();document.querySelector('.gw-open[aria-expanded=true]')?.scrollIntoView({block:'center'})},
 visit(i,k=''){regional.visit(i);region=i;filter=k;selected=null;render();scrollTo(0,0)},
 back(){region=null;selected=null;render();scrollTo(0,0)},
 details(id){selected=selected===id?null:id;render()},
 begin(id){const a=A.find(x=>x.id===id);if(a&&available(a))startIdle(id)}
};
function packStore(){
  const regionId=regional.current,eligible=regional.pool(regionId);
  const titles=['Wayfarer’s Cache','Binder’s Cache','Frontier Reliquary'];
  return `<div class="gw"><div class="gw-hero gw-small">${plate(8)}<div><small>${s.points.toLocaleString()} PACK POINTS</small><h1>Binding packs</h1></div></div>
    <div class="gw-tabs">${places.map((p,i)=>`<button aria-pressed="${regionId===i}" onclick="${regional.visited(i)?'regional.choose':'gw.travel'}(${i})">${regional.visited(i)?'':'Locked · '}${p.name}</button>`).join('')}</div>
    <h2>${places[regionId].name}</h2>
    <p class="gw-story">${eligible.filter(c=>!c.global).length} regional + ${eligible.filter(c=>c.global).length} unlocked global bindings. Every tier uses this pool. Each draw rolls its own rarity. Explore trails to expand the global pool.</p>
    ${Object.entries(packs).map(([name,p],i)=>`<article class="gw-task">
      <div class="gw-open">${plate([0,2,5][i])}<span><small>${p.n} cards</small><strong>${titles[i]}</strong><em>${p.cost.toLocaleString()} points</em></span></div>
      <div class="gw-detail">
      <details><summary>Odds & eligible cards</summary>
      ${p.o.map((o,j)=>o>0?`<p><b>${R[j]} · ${o}% per slot</b> ${eligible.filter(c=>c.rarity===R[j]).map(c=>c.name).join(' · ')}</p>`:'').join('')}</details>
      <button ${s.points<p.cost?'disabled':''} onclick="openPack('${name}')">${s.points<p.cost?`Need ${(p.cost-s.points).toLocaleString()} more points`:`Open ${name}`}</button></div>
    </article>`).join('')}</div>`;
}
cbRegisterPage('Packs',packStore);


const previousNav=window.nav;
window.nav=function(tab){region=null;selected=null;previousNav(tab)};
cbRegisterPage('Home',()=>region===null?home():region==='guide'?guide():route());
render();
})();
