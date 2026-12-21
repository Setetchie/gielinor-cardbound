(function(){
'use strict';
const KEY='cbOwnerV45',NOTE_KEY='cbV44Notes',PET_KEY='cbV44Pet',SOCIAL_KEY=window.CARDBOUND_ORIGINAL_MODE?'gwOwnerSocial':'cbV44Social',STORE_KEY='cbV44Store';
const pages=['Home','Activity','World','Packs','Collection','Bank','Forge','Pets','Ascendants','Community','Store','Settings'];
const icons={Home:'🏠',Activity:'⚔️',World:'🗺️',Packs:'🎁',Collection:'📖',Bank:'🎒',Forge:'🔥',Pets:'🐾',Ascendants:'✦',Community:'👥',Store:'🛒',Settings:'⚙️'};
const slotLabels={head:'Head',body:'Body',legs:'Legs',weapon:'Main Hand',shield:'Off Hand',feet:'Boots',neck:'Jewelry',cape:'Cape / Back',tool:'Tool',ammo:'Ammo',hands:'Hands',ring:'Ring'};
const state=()=>{let v={activityGroup:null,skill:null,subset:null,world:'map',collection:{q:'',owned:'all',slot:'all',activity:'all',region:'all'},expandedFriend:false,tradeBuilder:false,special:null,navX:0};try{v=Object.assign(v,JSON.parse(sessionStorage.getItem(KEY)||'{}'))}catch{}return v};
let ui=state();
const persist=()=>sessionStorage.setItem(KEY,JSON.stringify(ui));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards=()=>Array.isArray(window.C)?C:window.cbContentRegistry?.cards||[];
const acts=()=>Array.isArray(window.A)?A:window.cbContentRegistry?.activities||[];
const ownN=id=>Number(s.owned?.[id]||0),foilN=id=>Number(s.foils?.[id]||0);
const get=(k,d)=>{try{return Object.assign(structuredClone(d),JSON.parse(localStorage.getItem(k)||'{}'))}catch{return structuredClone(d)}};
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const lvl=skill=>Number(s.skills?.[skill]||1),xpNow=skill=>Number(s.xp?.[skill]||0),xpNeed=skill=>20+lvl(skill)*lvl(skill)*8;
const req=a=>{if(a.original)return Math.max(1,Number(a.reqLevel||1));try{return Math.max(1,Number(typeof need==='function'?need(a):a.reqLevel||1))}catch{return Math.max(1,Number(a.reqLevel||1))}};
const met=a=>a.original?ownN(a.id)>0&&cbOriginalMeets(a):lvl(a.reqSkill||a.kind)>=req(a)&&ownN(a.id)>0;
const metrics=a=>{let p=0,t=5;try{p=rewardFor(a);t=cycleSeconds(a)}catch{}return {p,t,xp:cbCombat.encounterXP(a),eff:Math.max(55,Math.min(100,Math.round(96-(a.diff||1)*.35)))}};
const img=(c,cl='v44-card-icon')=>typeof cardImage==='function'?cardImage(c,cl):`<span>${esc(c.icon||'◆')}</span>`;
const head=(k,t)=>`<div class="v44-head"><span class="eyebrow">${k}</span><h2>${t}</h2></div>`;
const stat=(k,v)=>`<div class="v44-stat"><b>${v}</b><small>${k}</small></div>`;
const skillProgress=skill=>`<section class="panel"><div class="section-head"><div><span class="eyebrow">PARENT SKILL</span><h3>${skill} • Level ${lvl(skill)}</h3></div><b>${xpNow(skill).toLocaleString()} / ${xpNeed(skill).toLocaleString()} XP</b></div><div class="cb-owner-progress-line"><span style="width:${Math.min(100,xpNow(skill)/xpNeed(skill)*100)}%"></span></div><small>${Math.max(0,xpNeed(skill)-xpNow(skill)).toLocaleString()} XP to next level</small></section>`;
// Record the disclosure before an idle tick can replace its DOM node.
window.cbOwnerToggleBonuses=details=>{
  ui.bonusesOpen=!details.open;
  details.open=ui.bonusesOpen;
  persist();
};
function bonusRows(a){
  const rows=[];
  if(a.kind==='Combat') rows.push(`Overall Power • ${power().toLocaleString()}`);
  else Object.entries(s.equipped||{}).forEach(([slot,id])=>{if(!id)return;const c=B[id];if(!c)return;if(slot==='tool')rows.push(`${c.name} (${slotLabels[slot]||slot}) • +${c.power||0} applicable power`)});if(window.gwFavor?.(a)?.points)rows.push(gwFavor(a).label);if(window.gwPets)return rows.concat(gwPets.effects(a));const p=get(PET_KEY,{owned:false,equipped:false,collar:false,harness:false,boots:false});if(p.equipped){rows.push('Active Pet • current Pet benefit');if(p.collar)rows.push('Pet Collar • +5% Pack Points (QA)');if(p.harness)rows.push('Pet Harness • +5% XP (QA)');if(p.boots)rows.push('Pet Feet • +5% Idle Efficiency (QA)')}return rows}
function idleBar(){const special=ui.special;if(special){const stop=special.type==='exploration'?`<div class="cb-owner-nostop">🔒 Committed Exploration cannot be stopped${special.checkpoint?' • '+special.checkpoint:''}.</div>`:`<button class="danger" onclick="cbOwnerStopRaid()">Stop Raid</button>`;return `<section class="panel cb-owner-idle"><div class="section-head"><div><span class="eyebrow">ACTIVE ${special.type.toUpperCase()}</span><h3>${esc(special.name)}</h3></div><span class="v44-pill">${special.seconds}s cycle</span></div><div class="v44-stats">${stat('XP / action',special.xp)}${stat('Pack Points / action',special.points)}${stat('Time / action',special.seconds+'s')}${stat('Progress',special.progress+'%')}</div><div class="v44-progress"><span style="width:${special.progress}%"></span></div>${stop}</section>`}const id=s.idle?.activityId;if(!id)return'';const a=acts().find(x=>x.id===id);if(!a)return'';const m=metrics(a),bonuses=bonusRows(a);return `<section class="panel cb-owner-idle"><div class="section-head"><div><span class="eyebrow">CURRENTLY IDLING</span><h3>${esc(a.name)}</h3></div><span class="v44-pill">${esc(a.kind)}</span></div><div class="v44-stats">${stat('XP / action',m.xp)}${stat('Pack Points / action',m.p)}${stat('XP / hour',Math.floor(3600/m.t*m.xp).toLocaleString())}${stat('Points / hour',Math.floor(3600/m.t*m.p).toLocaleString())}${stat('Time / action',m.t+'s')}${stat('Idle Efficiency',m.eff+'%')}</div><div class="v44-progress"><span style="animation-duration:${m.t}s"></span></div><details class="cb-owner-idle-bonuses" ${ui.bonusesOpen?"open":""}><summary onclick="event.preventDefault();cbOwnerToggleBonuses(this.parentElement)">Active bonuses (${bonuses.length})</summary>${bonuses.length?`<ul>${bonuses.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>No equipment or Pet bonuses apply to this Activity.</p>'}</details><button class="danger" onclick="stopIdle()">Stop Activity</button></section>`}
const subsets={Combat:[['Melee','⚔️'],['Ranged','🏹'],['Magic','✨']],Gathering:[['Woodcutting','🪓'],['Mining','⛏️'],['Fishing','🎣']],Skilling:[['Gathering','🌿'],['Travel','🧭'],['Huntsmanship','🐾']],Travel:[['Trails','🥾'],['Caravans','🐫'],['Sailing','⛵']]};
const isCombatStyle=name=>subsets.Combat.some(([key])=>key===name);
if(isCombatStyle(ui.subset)||isCombatStyle(ui.skill)){
  ui.activityGroup=ui.skill='Combat';
  ui.subset=null;
  persist();
}
const isGatheringSubset=name=>subsets.Gathering.some(([key])=>key===name);
const parentSkill=name=>isGatheringSubset(name)?'Gathering':name;
// Older sessions stored a subset as the selected Skill. Keep the open activity list if present.
ui.skill=parentSkill(ui.skill);
function masteryCaption(skill,sub){
  if(skill!=='Gathering')return `Mastery ${lvl(sub)} • ${xpNow(sub)} XP`;
  const progress=window.cbGatheringV43;
  const mastery=progress?.mastery(sub)??Number(s.subsetProgress?.[sub]||0);
  const participation=progress?` • ${esc(progress.region)} participation ${progress.participation(sub).toLocaleString()}`:'';
  return `Mastery ${mastery.toLocaleString()}${participation}`;
}
function home(){const unique=cards().filter(c=>ownN(c.id)>0).length;const skillNames=['Combat',...subsets.Skilling.map(([name])=>name)];return `${idleBar()}${head('ACCOUNT SNAPSHOT','Cardbound')}<section class="panel"><div class="v44-stats">${stat('Cards collected',unique+'/'+cards().length)}${stat('Current Region','Greenwake')}${stat('Packs opened',s.packs||0)}${stat('Actions',Number(s.actions||0).toLocaleString())}</div></section><section class="panel"><h3>General Skill Levels</h3><div class="cb-owner-skill-list">${skillNames.map(sk=>`<button class="cb-owner-skill" onclick="cbOwnerSkill('${sk}')"><span>${subsets.Skilling.find(x=>x[0]===sk)?.[1]||'⚔️'}</span><span><b>${sk}</b><small>${xpNow(sk).toLocaleString()} / ${xpNeed(sk).toLocaleString()} XP</small></span><b>Lv ${lvl(sk)}</b></button>`).join('')}</div></section><section class="panel"><h3>Quick Access</h3><div class="v44-grid">${[['Activity','Activities'],['World','World'],['Collection','Codex'],['Bank','Bank'],['Forge','Forge'],['Packs','Packs']].map(([p,n])=>`<button class="v44-tile" onclick="nav('${p}')">${icons[p]} <b>${n}</b></button>`).join('')}</div></section>`}
function groupRoot(){return `${idleBar()}${head('ACTIVITIES','Activity Groups')}<div class="v44-grid">${[['Combat','⚔️'],['Skilling','🛠️'],['Raids','🏰'],['Exploration','🧭']].map(([n,i])=>`<button class="panel v44-tile" onclick="cbOwnerGroup('${n}')">${i} <b>${n}</b></button>`).join('')}</div>`}
function skillList(group){const list=subsets.Skilling;return `<div class="cb-context"><button class="secondary" onclick="cbOwnerGroup(null)">← Back to Activity Groups</button></div>${idleBar()}${head(group.toUpperCase(),'Skills')}<div class="cb-owner-skill-list">${list.map(([sk,ic])=>`<button class="cb-owner-skill" ${sk==='Huntsmanship'?'data-cb-content-id="system:huntsmanship"':''} onclick="cbOwnerSkill('${sk}')"><span>${ic}</span><span><b>${sk}</b><small>${xpNow(sk)} / ${xpNeed(sk)} XP</small></span><b>Lv ${lvl(sk)}</b></button>`).join('')}</div>`}
function skillDetail(skill){const list=skill==='Travel'?subsets.Travel:skill==='Gathering'?subsets.Gathering:[[skill,'◆']];return `<div class="cb-context"><button class="secondary" onclick="cbOwnerGroup('Skilling')">← Back to Skills</button>${skillProgress(skill)}</div>${idleBar()}<section class="panel"><h3>Subsets & Masteries</h3><div class="cb-owner-subset-list">${list.map(([sub,ic])=>`<button class="cb-owner-subset" onclick="cbOwnerSubset('${sub}')"><span>${ic}</span><span><b>${sub}</b><small>${masteryCaption(skill,sub)}</small></span><span>›</span></button>`).join('')}</div></section>`}
function activityRows(kind){let list=acts().filter(a=>kind==='Trails'||kind==='Caravans'?false:a.kind===kind);const order=a=>Number.isFinite(req(a))?req(a):Infinity;
  list.sort((a,b)=>order(a)-order(b)||(kind==='Combat'?Number(met(b))-Number(met(a)):0)||a.name.localeCompare(b.name));return list.map(a=>{const m=metrics(a),r=req(a),ok=met(a);return `<article class="cb-owner-activity ${ok?'':'locked'}"><div class="cb-owner-activity-title">${img(a)}<div><b>${esc(a.name)}</b><small class="cb-owner-req">${Number.isFinite(r)?'Requires '+esc(parentSkill(a.reqSkill||a.kind))+' Level '+r:'Level requirement unavailable'}</small><small>${ownN(a.id)?(!Number.isFinite(r)?'Locked':ok?'Available':lvl(a.reqSkill||a.kind)<r?'Level requirement not met':'Required bindings missing'):'Binding not obtained'}</small></div></div><div class="cb-owner-metrics"><span>${m.xp} XP / action</span><span>${m.p} points / action</span><span>${m.eff}% idle efficiency</span><span>${m.t}s / action</span></div><button class="primary" ${ok?'':'disabled'} onclick="startIdle('${esc(a.id)}')">${kind==='Combat'?'Start Combat':'Idle'}</button></article>`}).join('')||'<p class="muted">No Activities are currently available in this subset.</p>'}
function combatPage(){
  const style=cbCombat.activeStyle(), weapon=B[s.equipped.weapon];
  const rows=subsets.Combat.map(([name,icon])=>{
    const current=style===name;
    return `<div class="cb-mastery${current?' is-equipped':''}"${current?' aria-current="true"':''}>
      <dt><span aria-hidden="true">${icon}</span> ${name}</dt>
      <dd><strong>${lvl(name)}</strong><small>${xpNow(name).toLocaleString()} / ${xpNeed(name).toLocaleString()} XP</small></dd>
    </div>`;
  }).join('');
  return `<div class="cb-context"><button class="secondary" onclick="cbOwnerGroup(null)">← Back to Activity Groups</button>
    <div class="cb-combat-progress">${skillProgress('Combat')}</div></div>${idleBar()}
    <section class="panel cb-combat" aria-label="Combat masteries">
      <div class="section-head"><h3>Masteries</h3><span class="cb-current-style">${style} active</span></div>
      <dl class="cb-mastery-list">${rows}</dl>
      <p>${weapon?esc(weapon.name):'Unarmed'} · <button class="cb-bank-link" onclick="nav('Bank')">Change gear in Bank</button></p>
    </section>
    ${activityPanel('Combat','Encounters')}`;
}
function activityPanel(kind,title){
  return `<section class="panel${kind==='Combat'?' cb-encounters':''}"><div class="section-head"><h3>${title}</h3><small>Lowest level first</small></div>
    <div class="cb-owner-filterbar">
      <label>Search<input id="cb-owner-activity-search" type="search" placeholder="${kind==='Combat'?'Search encounters':'Search Activities'}" oninput="cbOwnerFilterActivities()"></label>
      <label>Availability<select id="cb-owner-availability" onchange="cbOwnerFilterActivities()"><option>All</option><option>Available</option><option>Locked</option></select></label>
    </div>
    <div id="cb-owner-activity-list" class="v44-activity-list">${activityRows(kind)}</div>
    <p class="muted" id="cb-empty-filter" hidden>No matches. Try a different search or availability filter.</p>
  </section>`;
}
function subsetPage(sub){
  const parent=subsets.Travel.some(x=>x[0]===sub)?'Travel':parentSkill(sub);
  return `<div class="cb-context"><button class="secondary" onclick="cbOwnerSkill('${parent}')">← Back to ${parent}</button>${skillProgress(parent)}</div>${idleBar()}${activityPanel(sub,sub+' Activities')}`;
}
function hunts(){const h=get('cbV44Hunt',{bramblefox:'not tracked',reedstalker:'locked',special:'locked'});return `<div class="cb-context"><button class="secondary" onclick="cbOwnerSkill('Huntsmanship')">← Back to Huntsmanship</button>${skillProgress('Huntsmanship')}</div>${idleBar()}<section class="panel"><div class="section-head"><h3>Huntsmanship Activities</h3><span>Default: Level requirement — Low to High</span></div><article class="cb-owner-activity"><div><span class="eyebrow">TEST CREATURE</span><h3>Bramblefox</h3><small class="cb-owner-req">Requires Huntsmanship Level 1</small><p>Status: <b>${esc(h.bramblefox)}</b></p></div><div class="cb-owner-metrics"><span>8 XP / action</span><span>12 points / action</span><span>90% idle efficiency</span><span>10s / action</span></div><div class="v44-actions"><button onclick="cbV44Hunt('bramblefox','track')">Track</button><button onclick="cbV44Hunt('bramblefox','stalk')">Stalk</button><button class="primary" onclick="cbV44Hunt('bramblefox','hunt')">Hunt</button></div><small>Completing its Hunt has a <b>50% QA Pet drop rate</b> for the Bramblefox Cub.</small></article><article class="cb-owner-activity locked"><div><span class="eyebrow">SPECIAL CREATURE HUNT</span><h3>Gloam Antler</h3><small class="cb-owner-req">Requires Huntsmanship Level 5 and its Binding</small><p>Status: <b>${esc(h.special)}</b></p></div><div class="cb-owner-metrics"><span>20 XP / action</span><span>30 points / action</span><span>82% idle efficiency</span><span>30s / action</span></div><button onclick="cbV44Hunt('special','hunt')">Hunt</button></article></section>`}
function activities(){if(ui.activityGroup==='Combat'||ui.skill==='Combat'||isCombatStyle(ui.skill))return combatPage();if(ui.activityGroup==='Raids')return raids();if(ui.activityGroup==='Exploration')return world();if(ui.subset)return ui.subset==='Huntsmanship'?hunts():subsetPage(ui.subset);if(ui.skill)return skillDetail(ui.skill);if(ui.activityGroup)return skillList(ui.activityGroup);return groupRoot()}
function installMapPan(){
  const map=document.querySelector('.cb-owner-map');
  if(!map || map.dataset.panReady) return;
  map.dataset.panReady='true';
  let drag=null, moved=false;
  map.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !e.target.closest('.cb-owner-map-canvas')) return;
    moved=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:map.scrollLeft,top:map.scrollTop};
    // Capture on the original element so a tap still activates its button.
    e.target.setPointerCapture(e.pointerId);
  });
  map.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    if(!moved && Math.hypot(dx,dy)<5) return;
    moved=true;
    map.classList.add('panning');
    map.scrollLeft=drag.left+dx;
    map.scrollTop=drag.top+dy;
  });
  const finish=e=>{
    if(drag?.id!==e.pointerId) return;
    drag=null;
    map.classList.remove('panning');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture']) map.addEventListener(type,finish);
  map.addEventListener('click',e=>{
    if(moved && e.detail>0){
      e.preventDefault();
      e.stopPropagation();
    }
  },true);
}
function worldTerrain(){
  // Fixed coordinates keep the routes aligned with their location cards at every scale.
  const groves=[[94,110],[265,308],[115,445],[384,395],[545,90],[640,240]];
  return `<svg class="cb-terrain" viewBox="0 0 760 560" aria-hidden="true">
    <defs>
      <pattern id="waves" width="38" height="18" patternUnits="userSpaceOnUse"><path d="M4 8q6 4 12 0t12 0" fill="none" stroke="#a0dad5" opacity=".23"/></pattern>
      <linearGradient id="land" x2=".8" y2="1"><stop stop-color="#a4ac64"/><stop offset="1" stop-color="#456840"/></linearGradient>
      <g id="pine"><path d="M0 0v-9" stroke="#513f2e" stroke-width="3"/><path d="M-10 -5L-4 -14H-8L0 -30L8 -14H4L10 -5Z" fill="#244f3e" stroke="#153e32"/><path d="M0 -28L-7 -15H-3L-8 -7H0" fill="#608557"/></g>
      <radialGradient id="mist"><stop offset=".57" stop-color="#e0e9dc"/><stop offset="1" stop-color="#faf8ed" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="760" height="560" fill="#245761"/><rect width="760" height="560" fill="url(#waves)"/>
    <path d="M-10 31Q90 53 170 19T327 42Q403 96 489 26L780 -12V469Q704 480 617 434T482 484Q433 566 377 515T201 538L-12 580Z" fill="url(#land)" stroke="#d5c58b" stroke-width="6"/>
    <path d="M82 17Q123 82 215 75T375 120M40 411Q127 353 206 407T361 441M570 138Q525 251 682 271" stroke="#dce49c" stroke-width="2" fill="none" opacity=".45"/>
    <path d="M295 22C336 99 226 148 290 216S456 274 413 334S303 446 363 537" stroke="#33777c" stroke-width="19" fill="none"/>
    ${groves.map(([x,y])=>Array.from({length:14},(_,i)=>`<use href="#pine" x="${x+(i%5)*18-40+(i%2)*6}" y="${y+Math.floor(i/5)*17+(i%3)*4}"/>`).join('')).join('')}
    <path d="M170 215Q283 223 410 140T640 375" stroke="#675334" stroke-width="10" fill="none"/>
    <path d="M170 215Q283 223 410 140T640 375" stroke="#ffe19c" stroke-width="4" stroke-dasharray="8 6" fill="none"/>
    <ellipse cx="427" cy="140" rx="169" ry="129" fill="url(#mist)" opacity=".64"/>
    <path d="M760 186Q687 149 649 240Q525 216 536 299Q442 315 477 401Q431 477 495 560H760Z" fill="#b0c4c7"/>
    <g fill="url(#mist)"><circle cx="708" cy="302" r="118"/><circle cx="581" cy="367" r="112"/><circle cx="670" cy="462" r="132"/></g>
  </svg>`;
}
function mapTools(){
  return `<div class="cb-map-tools" role="group" aria-label="Map controls">
    <button onclick="cbMapZoom(0)">⌖ Recenter</button>
    <button aria-label="Zoom out" onclick="cbMapZoom(-1)">−</button>
    <output>100%</output>
    <button aria-label="Zoom in" onclick="cbMapZoom(1)">+</button>
  </div>`;
}
window.cbMapZoom=step=>{
  const map=document.querySelector('.cb-owner-map'), canvas=map.querySelector('.cb-owner-map-canvas');
  const old=Number(canvas.style.zoom)||1;
  const scale=step?Math.min(2,Math.max(.75,old+step*.25)):1;
  const x=step?(map.scrollLeft+map.clientWidth/2)/old:170;
  const y=step?(map.scrollTop+map.clientHeight/2)/old:215;
  canvas.style.zoom=scale;
  map.scrollTo(x*scale-map.clientWidth/2,y*scale-map.clientHeight/2);
  document.querySelector('.cb-map-tools output').textContent=scale*100+'%';
};
function world(){
  const onMap=ui.world!=='list' && ui.world!=='exploration';
  const menu=`<div role="group" aria-label="World views" class="cb-world-views">
    <button aria-pressed="${onMap}" onclick="cbOwnerWorld('map')">Map</button>
    <button aria-pressed="${!onMap}" onclick="cbOwnerWorld('list')">Location Exploration</button>
  </div>`;
  if(ui.world==='list')return `${menu}${idleBar()}${head('WORLD','Location Exploration')}
    <section class="panel">
      <span class="eyebrow">DISCOVERED</span>
      <h3>Unknown Location</h3>
      <p>Follow the trail from Greenwake Crossing into the mist.</p>
      <button class="primary" onclick="cbOwnerWorld('exploration')">View exploration details</button>
    </section>`;
  return menu+worldView();
}
function worldView(){
if(ui.world==='exploration')return `<div class="cb-context"><button class="secondary" onclick="cbOwnerWorld('map')">← Back to World Map</button></div>${idleBar()}${head('EXPLORATION','Veiled Grove Trail')}<section class="panel"><div class="v44-stats">${stat('Estimated time','2h')}${stat('Commitment','Cannot stop')}${stat('Next checkpoint','Trail midpoint')}</div><button class="primary" onclick="cbOwnerStartExploration()">Begin Exploration</button></section>`;return `${idleBar()}${head('WORLD','World Map')}${mapTools()}<div class="cb-owner-map" tabindex="0" aria-label="World map, drag to pan"><div class="cb-owner-map-canvas">${worldTerrain()}<div class="cb-owner-location start" aria-current="location"><small>◆ YOU ARE HERE</small><b>Greenwake Crossing</b><small>Explored</small></div><button class="cb-owner-location discovered" onclick="cbOwnerWorld('exploration')"><b aria-label="Discovered unexplored location">Explore</b><small>Discovered • Unexplored</small></button><div class="cb-owner-location unknown" aria-label="Undiscovered territory">Undiscovered</div></div></div><small class="cb-map-hint">Drag to follow the trail into the mist.</small>`}
function raids(){const rs=window.raids||[{id:'rootvault',name:'Rootvault',region:'Greenwake',tier:'I',progress:'0/3'}];return `<div class="cb-context"><button class="secondary" onclick="cbOwnerGroup(null)">← Back to Activity Groups</button></div>${idleBar()}${head('RAIDS','Raids')}<div class="v44-raid-list">${rs.map(r=>`<section class="panel"><div class="section-head"><div><b>${esc(r.name)}</b><small>${esc(r.region)} • Tier ${esc(r.tier)}</small></div><span>${esc(r.progress)}</span></div><div class="v44-stats">${stat('Token cost','1')}${stat('Time / action','30s')}${stat('Idle','Supported')}</div><button class="primary" onclick="cbOwnerStartRaid('${esc(r.name)}')">Start Raid</button></section>`).join('')}</div>`}
function statsPage(){return `${head('CODEX','Stats & Achievements')}<button class="secondary" onclick="cbOwnerCodex('overview')">← Back to Codex</button><section class="panel"><h3>Account Records</h3><div class="v44-stats">${stat('Actions',Number(s.actions||0).toLocaleString())}${stat('Packs',s.packs||0)}${stat('Unique cards',cards().filter(c=>ownN(c.id)>0).length)}${stat('Perfect/Foil',cards().filter(c=>foilN(c.id)>0).length)}</div></section><section class="panel"><h3>Region Stats</h3><div class="v44-stats">${stat('Greenwake','Explored')}${stat('Locations','1 explored • 1 discovered')}${stat('Regional cards',cards().filter(c=>(c.region||'Greenwake')==='Greenwake'&&ownN(c.id)>0).length)}</div></section><section class="panel"><h3>Achievements</h3><div class="cb-owner-achievements"><div class="cb-owner-achievement">🏅<b>First Binding</b></div><div class="cb-owner-achievement">🧭<b>Trailblazer</b></div><div class="cb-owner-achievement">🎴<b>Collector</b></div></div></section>`}
function cardRegion(c){return c.region||c.sourceRegion||'Greenwake'}function cardActivity(c){const a=acts().find(x=>x.id===c.id);return a?.kind||c.activityFamily||c.kind||'None'}
function collection(){const f=ui.collection,q=f.q.toLowerCase();const slots=[...new Set(cards().map(c=>c.slot).filter(Boolean))];const activities=[...new Set(cards().map(cardActivity).filter(x=>x!=='None'))];const regions=[...new Set(cards().map(cardRegion))];const list=cards().filter(c=>(!q||`${c.name} ${c.type}`.toLowerCase().includes(q))&&(f.owned==='all'||(f.owned==='owned'?ownN(c.id)>0:ownN(c.id)===0))&&(f.slot==='all'||c.slot===f.slot)&&(f.activity==='all'||cardActivity(c)===f.activity)&&(f.region==='all'||cardRegion(c)===f.region));return `${head('CODEX','Card Collection')}<button class="secondary" onclick="cbOwnerCodex('overview')">← Back to Codex</button><div class="cb-owner-filterbar"><label>Search<input id="cb-owner-card-search" type="search" value="${esc(f.q)}" placeholder="Search cards" oninput="cbOwnerCollectionSearch(this)"></label><label>Ownership<select onchange="cbOwnerCollectionSet('owned',this.value)"><option value="all">All</option><option value="owned" ${f.owned==='owned'?'selected':''}>Owned</option><option value="missing" ${f.owned==='missing'?'selected':''}>Missing</option></select></label><label>Equipment slot<select onchange="cbOwnerCollectionSet('slot',this.value)"><option value="all">All slots</option>${slots.map(x=>`<option value="${x}" ${f.slot===x?'selected':''}>${slotLabels[x]||x}</option>`).join('')}</select></label><label>Associated Activity<select onchange="cbOwnerCollectionSet('activity',this.value)"><option value="all">All Activities</option>${activities.map(x=>`<option ${f.activity===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label>Region<select onchange="cbOwnerCollectionSet('region',this.value)"><option value="all">All Regions</option>${regions.map(x=>`<option ${f.region===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label><button onclick="cbOwnerCollectionReset()">Reset</button><span>${list.length} cards</span></div><div id="cb-owner-card-grid" class="v44-card-grid">${list.map(c=>`<button class="v44-cardtile cb-owner-rarity-${c.rarity} ${ownN(c.id)?'':'missing'}" onclick="cbV44Card('${c.id}')">${img(c,'')}<span class="cb-owner-card-name">${esc(c.name)}</span><i class="cb-owner-count standard">${ownN(c.id)}</i><i class="cb-owner-count foil">${foilN(c.id)}</i></button>`).join('')}</div>`}
function codex(){if(ui.codex==='stats')return statsPage();if(ui.codex==='cards')return collection();return `${head('CODEX','Codex')}<div class="v44-grid"><button class="panel v44-tile" onclick="cbOwnerCodex('stats')">📊 <b>Stats & Achievements</b></button><button class="panel v44-tile" onclick="cbOwnerCodex('cards')">🎴 <b>Card Collection</b></button></div>`}
function loadouts(){if(!Array.isArray(s.loadoutPresets))s.loadoutPresets=[];return `<section class="panel"><div class="section-head"><h3>Saved Loadouts</h3><button onclick="cbOwnerSaveLoadout()">+ Save Current</button></div><div class="cb-owner-skill-list">${s.loadoutPresets.map(p=>`<article class="cb-owner-request"><div class="section-head"><div><b>${esc(p.name)}</b><small>${esc(p.tag||'General')}</small></div><button onclick="cbEquipLoadoutPreset('${p.id}')">Equip Loadout</button></div><div class="cb-owner-loadout-items">${Object.entries(p.equipment||{}).filter(x=>x[1]).map(([slot,id])=>`<span title="${esc(B[id]?.name||id)}">${img(B[id]||{},'')}</span>`).join('')}</div></article>`).join('')||'<p>No saved Loadouts.</p>'}</div></section>`}
function bankOwner(){const gear=cards().filter(c=>c.slot&&ownN(c.id)>0&&!['hands','ammo','ring'].includes(c.slot)),slots=[['head','Head'],['body','Body'],['legs','Legs'],['weapon','Main Hand'],['shield','Off Hand'],['feet','Boots'],['neck','Jewelry'],['cape','Cape / Back']];return `${head('BANK','Bank & Equipment')}<section class="panel"><h3>Equipped</h3><div class="cb-owner-equipped-grid">${slots.map(([slot,label])=>{const id=s.equipped?.[slot],c=id?B[id]:null;return `<button onclick="${c?`cbV44Equipped('${slot}')`:`cbV44PickSlot('${slot}')`}"><small>${label}</small>${c?img(c,''):'<b>＋</b>'}</button>`}).join('')}<button onclick="nav('Pets')"><small>Pet</small><b>${window.gwPets?gwPets.name():get(PET_KEY,{equipped:false}).equipped?'🐾':'＋'}</b></button></div></section><section class="panel"><h3>Equipment Storage</h3><div class="v44-bank-grid">${gear.map(c=>`<button onclick="cbOwnerGear('${c.id}')">${img(c,'')}<b>${esc(c.name)}</b><small>${slotLabels[c.slot]||c.slot} • x${ownN(c.id)}</small></button>`).join('')}</div></section>${loadouts()}`}
function petPage(){const store=get(STORE_KEY,{petExpansion:false});if(!store.petExpansion)return `${head('PETS','Pet Journal')}<section class="panel v44-purchase-gate"><div class="v44-grayed"><h3>Pet Journal</h3><p>Pet acquisition, Pet Equipment and bonuses are available with the Pet Expansion.</p><div class="v44-pet-silhouette">🐾</div></div><b>Pet Expansion not purchased</b><button class="primary" onclick="cbV44StoreOpen('petExpansion')">Unlock in Store</button></section>`;const p=get(PET_KEY,{owned:false,equipped:false,collar:false,harness:false,boots:false}),owned=p.owned?[{id:'bramblefox',name:'Bramblefox Cub',icon:'🦊'}]:[];return `${head('PETS','Pet Journal')}<p class="muted">Test source: <b>Bramblefox Hunt</b> in Huntsmanship.</p><section class="panel"><h3>Active Pet</h3>${p.equipped?`<div class="section-head"><b>🦊 Bramblefox Cub</b><button onclick="cbOwnerPetEquip(false)">Unequip</button></div><h4>Current Benefits</h4><div class="cb-owner-benefit"><span>Pet benefit</span><b>Active</b></div>${p.collar?'<div class="cb-owner-benefit"><span>Collar</span><b>+5% Pack Points (QA)</b></div>':''}${p.harness?'<div class="cb-owner-benefit"><span>Harness</span><b>+5% XP (QA)</b></div>':''}${p.boots?'<div class="cb-owner-benefit"><span>Feet</span><b>+5% Idle Efficiency (QA)</b></div>':''}`:'<p>No active Pet.</p>'}</section><section class="panel"><h3>Owned Pets</h3><div class="cb-owner-pet-grid">${owned.filter(()=>!p.equipped).map(x=>`<button onclick="cbOwnerPetEquip(true)">${x.icon}<b>${x.name}</b><small>Equip Pet</small></button>`).join('')||'<p>No inactive owned Pets.</p>'}</div></section><section class="panel"><h3>Pet Equipment Storage</h3><div class="cb-owner-petgear-grid">${[['collar','Collar','Pack Points'],['harness','Harness','XP'],['boots','Feet','Idle Efficiency']].map(([k,n,b])=>`<button onclick="cbOwnerPetGear('${k}')"><b>${n}</b><small>${b} bonus • ${p[k]?'Equipped':'Available'}</small></button>`).join('')}</div></section>`}
function socialData(){return get(SOCIAL_KEY,{friend:false,incoming:true,outgoing:false,offers:[],showcase:['bronze_sword','goblin','normal_tree']})}
function offerSide(items){
  const rows=new Map();
  let valid=Array.isArray(items)&&items.length>0;
  for(const item of Array.isArray(items)?items:[]){
    const id=typeof item==='string'?item:item?.id;
    const card=cards().find(c=>c.id===id);
    const variant=item?.foil||item?.perfect?'Foil':item?.variant||'Standard';
    const qty=Number(item?.quantity??item?.qty??1);
    const ok=Number.isSafeInteger(qty)&&qty>0;
    if(!card?.slot||!ok||String(variant).toLowerCase()!=='standard')valid=false;
    const key=JSON.stringify([id,variant]);
    const row=rows.get(key)||{name:card?.name||id||'Unknown card',variant,count:0};
    row.count=ok?row.count+qty:NaN;
    rows.set(key,row);
  }
  const lines=[...rows.values()].map(r=>`${r.count||'?'} × ${esc(String(r.name))} (${esc(String(r.variant))})`);
  return {valid,summary:lines.length?lines[0]+(lines.length>1?' + '+(lines.length-1)+' more':''):'Details unavailable',
    html:lines.length?lines.map(line=>`<li>${line}</li>`).join(''):'<li>Details unavailable</li>'};
}
function offerDetail(o,i){
  // give and request are relative to the sender.
  const out=o.direction==='out',incoming=o.direction==='in';
  const give=offerSide(out?o.give:o.request),receive=offerSide(out?o.request:o.give);
  const status=String(o.status||'Unknown'),active=/^(pending|countered)$/i.test(status);
  const player=esc(String(o.player||o.friend||'Test Ranger'));
  const direction=out?'Outgoing':incoming?'Incoming':'Unspecified';
  const valid=give.valid&&receive.valid;
  return `<details class="panel cb-trade-detail"><summary><b>${direction} Trade Offer ${i+1} · ${player}</b> · ${esc(status)}
    <small>Give ${give.summary} · Receive ${receive.summary}</small></summary>
    <h4>You give</h4><ul>${give.html}</ul><h4>You receive</h4><ul>${receive.html}</ul>
    ${valid?'':'<p>Incomplete or ineligible offer. Acceptance unavailable.</p>'}
    ${out&&active?"<p>Awaiting friend's response</p>":''}
    ${incoming&&active?`<p>Test offer only. No cards will transfer.</p><div class="v44-actions">
      <button ${valid?'':'disabled'} onclick="cbOwnerTradeAction(${i},'accept')">Accept</button>
      <button onclick="cbOwnerTradeAction(${i},'reject')">Reject</button>
      <button ${valid?'':'disabled'} onclick="cbOwnerTradeAction(${i},'counter')">Counter</button></div>`:''}</details>`;
}
function requests(){const so=socialData();return `<div class="cb-owner-request-list">${so.incoming?'<article class="cb-owner-request"><b>Incoming Friend Request • Test Ranger</b><div><button onclick="cbOwnerRequest(\'acceptFriend\')">Accept</button><button onclick="cbOwnerRequest(\'rejectFriend\')">Reject</button></div></article>':''}${so.outgoing?'<article class="cb-owner-request"><b>Outgoing Friend Request • Test Ranger</b><small>Awaiting friend\'s response</small></article>':''}${so.offers.map(offerDetail).join('')}</div>`}
function tradeBuilder(){const mine=cards().filter(c=>c.slot&&ownN(c.id)>1&&foilN(c.id)===0).slice(0,12),theirs=cards().filter(c=>c.slot&&ownN(c.id)===0).slice(0,12);return `<section class="panel"><h3>New Trade Offer</h3><div class="cb-owner-trade-columns"><div><h4>You give</h4><div class="cb-owner-trade-cards">${mine.map(c=>`<label><input type="checkbox" name="give" value="${c.id}">${esc(c.name)} <small>${c.rarity}</small></label>`).join('')||'<p>No eligible duplicate equipment cards.</p>'}</div></div><div><h4>You request • Friend-authorized</h4><div class="cb-owner-trade-cards">${theirs.map(c=>`<label><input type="checkbox" name="request" value="${c.id}">${esc(c.name)} <small>${c.rarity}</small></label>`).join('')||'<p>No authorized matches.</p>'}</div></div></div><p class="muted">Perfect/Foil and Activity Bindings are never tradeable. Eligibility is revalidated on send and acceptance.</p><button onclick="cbOwnerSendTrade()">Review & Send Offer</button></section>`}
function showcase(){return `<section class="cb-owner-showcase"><span class="eyebrow">TEST RANGER SHOWCASE</span><h2>Pathfinder of Greenwake</h2><h3>Selected Achievements</h3><div class="cb-owner-achievements"><div class="cb-owner-achievement">🏅<b>Trailblazer</b></div><div class="cb-owner-achievement">🎴<b>Collector</b></div><div class="cb-owner-achievement">🐾<b>Trackfinder</b></div></div><h3>Showcased Loadout</h3><div class="cb-owner-loadout-items">${(window.CARDBOUND_ORIGINAL_MODE?['field_blade','ironbound_buckler','wayfarer_mail','wayfarer_greaves']:['bronze_sword','bronze_helm','bronze_body','bronze_legs']).map(id=>`<span>${img(B[id]||{},'')}</span>`).join('')}</div></section>`}
function community(){const so=socialData();return `${head('COMMUNITY','Community')}<div class="v44-seg"><button onclick="cbOwnerCommunity('friends')">Friends</button><button onclick="cbOwnerCommunity('requests')">Requests</button><button onclick="cbOwnerCommunity('trading')">Trading</button><button onclick="cbOwnerCommunity('showcase')">Showcase</button></div>${ui.community==='requests'?requests():ui.community==='trading'?(ui.tradeBuilder?tradeBuilder():`<section class="panel"><button onclick="cbOwnerTradeBuilder(true)">New Trade Offer</button></section>${requests()}`):ui.community==='showcase'?showcase():`<div class="cb-owner-friend-list"><details class="panel cb-owner-friend-row"><summary>Test Ranger ${so.friend?'• Friend':'• Not a Friend'}</summary><p>Greenwake • Online recently</p><div class="v44-actions">${so.friend||so.outgoing?'':`<button onclick="cbOwnerRequest('sendFriend')">Send Friend Request</button>`}<button onclick="cbOwnerCommunity('showcase')">View Showcase</button><button onclick="cbOwnerTradeBuilder(true);cbOwnerCommunity('trading')">Send Trade Offer</button></div></details></div>`}`}
let forgeTier=R[0],targeted=false,forgeTarget='';
window.cbForgePreview=(tier,star,id='')=>{forgeTier=tier;targeted=star;forgeTarget=id;render()};
function forgePage(){
  const pool=cards().filter(c=>c.rarity===forgeTier&&(!window.regional||regional.visited(c.route)));
  const reason=c=>ownN(c.id)?'Owned':!cb2Meets(c)?cb2RequirementText(c):'';
  const available=pool.filter(c=>!reason(c));
  const selected=available.find(c=>c.id===forgeTarget);
  let qa={};
  try{qa=JSON.parse(localStorage.cbV44Store)||{}}catch{}
  const total=R.reduce((n,r)=>n+Number(s.fragments[r]||0),Number(s.fragments.universal||0));
  const extras=cards().reduce((n,c)=>n+standardExtras(c.id),0);
  const premium=cards().reduce((n,c)=>n+foilDuplicateCount(c.id),0);
  return head('FORGE','Fragment Forge')+`<section class="panel">
    <h3>${total} Fragments · ${s.foilFragments||0} Pristine Fragments</h3>
    <p>${qa.starFragments||0} Star Fragments (test balance)</p>
    <p>Standard duplicates give universal Fragments across all tiers. Foil or Perfect duplicates give Pristine Fragments. Keep one of each variant.</p>
    ${window.regional?'<button onclick="gwShred.open()">Shred duplicates</button>':`<button ${extras?'':'disabled'} onclick="shredAllDuplicates()">Convert all standard duplicates (${extras})</button>
    <button ${premium?'':'disabled'} onclick="shredAllFoilDuplicates()">Convert all Foil duplicates (${premium})</button>`}
    </section><section class="panel"><h3>Preview a Forge</h3>
    <label>Tier <select onchange="cbForgePreview(this.value,${targeted})">${R.map(r=>`<option ${r===forgeTier?'selected':''}>${r}</option>`).join('')}</select></label>
    <p>${available.length} eligible unowned cards</p>
    <label><input type="checkbox" ${targeted?'checked':''} onchange="cbForgePreview('${forgeTier}',this.checked)"> Use Star Fragments</label>
    <p>${targeted?'Choose a specific eligible unowned card instead of a random draw.':'Random eligible unowned card from this tier. Star Fragments let you choose the card.'}</p>
    <select aria-label="Forge target" ${targeted?'':'disabled'} onchange="cbForgePreview('${forgeTier}',true,this.value)">
    <option value="">Select a card</option>${pool.map(c=>`<option value="${esc(c.id)}" ${reason(c)?'disabled':''} ${c===selected?'selected':''}>${esc(c.name)} ${esc(reason(c))}</option>`).join('')}</select>
    <p>${selected?'Target • '+esc(selected.name):''}</p>
    <button disabled>Confirm Forge</button><p>Preview only. Costs are pending. No currency will be spent.</p></section>`;
}
function installNav(){const app=document.querySelector('.app'),top=app?.querySelector('.top');if(!app||!top)return;document.querySelectorAll('.cb-v43-utility,.tabs').forEach(x=>x.style.display='none');let nav=app.querySelector('.v44-nav');if(!nav){nav=document.createElement('div');nav.className='v44-nav';top.after(nav)}nav.innerHTML=`<div class="v44-nav-scroll">${pages.map(p=>`<button class="${s.tab===p?'active':''}" onclick="nav('${p}')">${icons[p]}<span>${p==='Collection'?'Codex':p==='Activity'?'Activities':p}</span></button>`).join('')}</div><button class="v44-bell" onclick="cbV44Notifications()">🔔</button>`;const scroll=nav.querySelector('.v44-nav-scroll');scroll.scrollLeft=ui.navX||0;scroll.addEventListener('scroll',()=>{ui.navX=scroll.scrollLeft;persist()},{passive:true});
  window.cbOwnerResize?.disconnect();
  const measure=()=>{
    const style=document.documentElement.style;
    style.setProperty('--cb-header-height',Math.ceil(top.getBoundingClientRect().height)+'px');
    style.setProperty('--cb-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');
  };
  measure();
  window.cbOwnerResize=new ResizeObserver(measure);
  window.cbOwnerResize.observe(top);
  window.cbOwnerResize.observe(nav);
}
const oldRender=window.render;window.render=function(){const focus=document.activeElement?.id,sel=focus&&document.activeElement.selectionStart;oldRender();document.querySelectorAll('.cb38-loadouts').forEach(x=>x.remove());installNav();installMapPan();if(focus){const el=document.getElementById(focus);if(el){el.focus({preventScroll:true});try{el.setSelectionRange(sel,sel)}catch{}}}};
const oldNav=window.nav;window.nav=function(t){if(t==="World")ui.world="map";const x=document.querySelector('.v44-nav-scroll')?.scrollLeft||ui.navX;ui.navX=x;if(history.state?.cbPage!==t)history.pushState({cbPage:t},'',`#${t.toLowerCase()}`);persist();oldNav(t)};
window.addEventListener('popstate',e=>{const t=e.state?.cbPage;if(t&&pages.includes(t)){s.tab=t;save();render()}});
window.cbOwnerGroup=v=>{ui.activityGroup=v;ui.skill=null;ui.subset=null;persist();render()};window.cbOwnerSkill=v=>{ui.skill=parentSkill(v);ui.subset=null;ui.activityGroup=v==='Combat'?'Combat':'Skilling';s.tab='Activity';persist();save();render()};window.cbOwnerSubset=v=>{if(isCombatStyle(v))return cbOwnerSkill('Combat');ui.subset=v;persist();if(v==='Sailing'&&typeof cbV43Activity==='function')return cbV43Activity('Sailing');render()};window.cbOwnerWorld=v=>{ui.world=v;persist();render()};window.cbOwnerCodex=v=>{ui.codex=v;persist();render()};window.cbOwnerCommunity=v=>{ui.community=v;persist();render()};
window.cbOwnerFilterActivities=()=>{const q=(document.getElementById('cb-owner-activity-search')?.value||'').toLowerCase(),availability=document.getElementById('cb-owner-availability')?.value||'All';document.querySelectorAll('#cb-owner-activity-list .cb-owner-activity').forEach(row=>{const locked=row.classList.contains('locked'),matchesText=!q||row.textContent.toLowerCase().includes(q),matchesState=availability==='All'||(availability==='Locked'?locked:!locked);row.hidden=!(matchesText&&matchesState)});const empty=document.getElementById('cb-empty-filter');if(empty)empty.hidden=!!document.querySelector('#cb-owner-activity-list .cb-owner-activity:not([hidden])')};
window.cbOwnerCollectionSearch=function(el){ui.collection.q=el.value;persist();const grid=document.getElementById('cb-owner-card-grid');if(!grid)return;const tmp=document.createElement('div');tmp.innerHTML=collection();const next=tmp.querySelector('#cb-owner-card-grid');grid.replaceChildren(...next.childNodes)};window.cbOwnerCollectionSet=(k,v)=>{ui.collection[k]=v;persist();render()};window.cbOwnerCollectionReset=()=>{ui.collection={q:'',owned:'all',slot:'all',activity:'all',region:'all'};persist();render()};
window.cbOwnerStartExploration=()=>{ui.special={type:'exploration',name:'Veiled Grove Trail',seconds:30,xp:8,points:12,progress:18,checkpoint:'Next stop: Trail midpoint'};persist();render()};window.cbOwnerStartRaid=name=>{s.raidTokens=Math.max(0,Number(s.raidTokens??3));if(!s.raidTokens)return toast('No Raid tokens');s.raidTokens--;save();ui.special={type:'raid',name,seconds:30,xp:20,points:35,progress:12};persist();render()};window.cbOwnerStopRaid=()=>{if(!confirm('Stop this Raid? The attempt ends and the consumed Raid token is not refunded.'))return;ui.special=null;persist();render()};
window.cbOwnerCodexCard=window.cbV44Card;document.addEventListener('click',e=>{const back=e.target.classList?.contains('v44-modal-wrap');if(back)back.remove()});
const oldCard=window.cbV44Card;window.cbV44Card=function(id){oldCard(id);const m=document.querySelector('.v44-modal-wrap:last-child'),c=B[id];if(!m||!c)return;m.addEventListener('click',e=>{if(!e.target.closest('.v44-modal'))m.remove()});const x=m.querySelector('.v44-x');if(x)x.style.zIndex='30';m.querySelectorAll('.foil-card,.foil-owned').forEach(el=>el.style.pointerEvents='none');m.querySelectorAll('p').forEach(p=>{if(/•/.test(p.textContent)&&c.slot)p.textContent=`${c.type} • ${c.rarity} • ${slotLabels[c.slot]||c.slot}`})};
window.cbOwnerSaveLoadout=()=>{const tags=['General','Combat','Skilling','Travel','Raid','Idle','Region'];const tag=prompt(`Choose a Loadout category:\n${tags.join(', ')}`,'General');if(!tags.includes(tag))return toast('Choose a listed category');const name=prompt('Enter a custom Loadout name:','My Loadout');if(!name?.trim())return;const equipment={...s.equipped};if(!Array.isArray(s.loadoutPresets))s.loadoutPresets=[];s.loadoutPresets.push({id:`owner_${Date.now()}`,name:name.trim().slice(0,28),tag,equipment});save();render();toast('Loadout saved')};
window.cbOwnerGear=id=>{const c=B[id];if(!c)return;const m=document.createElement('div');m.className='v44-modal-wrap';m.innerHTML=`<div class="v44-modal"><button class="v44-x" onclick="this.closest('.v44-modal-wrap').remove()">×</button>${img(c,'v44-feature-img')}<h2>${esc(c.name)}</h2><p>${slotLabels[c.slot]||c.slot}</p>${window.regional?'<p>'+regional.describe(c)+'</p>':''}${window.gw?gw.variants(c,true):`<button onclick="equip('${id}');this.closest('.v44-modal-wrap').remove()">Equip now</button><button onclick="cbOwnerAssignLoadout('${id}')">Equip to Specific Loadout</button>`}</div>`;document.body.append(m)};window.cbOwnerAssignLoadout=(id,foil=false)=>{if(!s.loadoutPresets?.length)return toast('Save a Loadout first');const names=s.loadoutPresets.map((p,i)=>`${i+1}. ${p.name}`).join('\n');const n=Number(prompt(`Choose Loadout:\n${names}`));const p=s.loadoutPresets[n-1],c=B[id];if(!p||!c)return;const current=p.equipment?.[c.slot];if(current&&!confirm(`Replace ${B[current]?.name||current} in ${p.name}?`))return;p.equipment={...(p.equipment||{}),[c.slot]:id};if(window.gw)(p.variants??={})[c.slot]=foil;save();render();toast(`${c.name} assigned to ${p.name}`)};
window.cbOwnerPetEquip=v=>{const p=get(PET_KEY,{owned:false,equipped:false});p.equipped=!!v;put(PET_KEY,p);render()};window.cbOwnerPetGear=k=>{const p=get(PET_KEY,{owned:false,equipped:false});p[k]=!p[k];put(PET_KEY,p);render()};
window.cbOwnerRequest=a=>{const so=socialData();if(a==='sendFriend')so.outgoing=true;else if(a==='acceptFriend'){so.friend=true;so.incoming=false;so.outgoing=false}else if(a==='rejectFriend'){so.incoming=false;so.outgoing=false}put(SOCIAL_KEY,so);render()};window.cbOwnerTradeBuilder=v=>{ui.tradeBuilder=v;persist();render()};window.cbOwnerSendTrade=()=>{const give=[...document.querySelectorAll('input[name=give]:checked')].map(x=>x.value),request=[...document.querySelectorAll('input[name=request]:checked')].map(x=>x.value);if(!give.length||!request.length)return toast('Select cards on both sides');const so=socialData();so.offers.push({direction:'out',status:'pending',give,request});put(SOCIAL_KEY,so);ui.tradeBuilder=false;persist();render();toast('Trade Offer sent')};window.cbOwnerTradeAction=(i,a)=>{const so=socialData();if(a==='counter'){const offer=so.offers[i];[offer.give,offer.request]=[offer.request,offer.give];offer.direction='out';so.offers[i].status='countered'}else so.offers.splice(i,1);put(SOCIAL_KEY,so);render()};
function patchNotifications(){const n=get(NOTE_KEY,{unread:3,items:[{id:'friend',title:'Friend Request',body:'Test Ranger sent you a Friend Request.',target:'Community'},{id:'trade',title:'Trade offer',body:'Test Ranger sent a trade offer.',target:'Community'},{id:'hunt',title:'Special tracks',body:'Fresh special tracks were discovered.',target:'Activity'}]});n.items=n.items.map(x=>/special tracks/i.test(x.title||'')?{...x,title:'Special Track Discovered',body:'A Special Track is ready in Huntsmanship.',target:'Activity',ownerTarget:'Huntsmanship'}:x);put(NOTE_KEY,n)}patchNotifications();
const oldNote=window.cbV44Notifications;window.cbV44Notifications=function(){oldNote();document.querySelectorAll('.v44-note').forEach(b=>{if(/Special Track/i.test(b.textContent))b.onclick=()=>{document.querySelector('.v44-modal-wrap')?.remove();cbOwnerSubset('Huntsmanship');nav('Activity')}})};
if(cbIdleEngine.waitForEncounter){
  cbIdleEngine.waitForEncounter=false;
  const away=cbIdleEngine.settle(false);
  if(away.points)setTimeout(()=>toast('While away: +'+away.points.toLocaleString()+' points • '+away.cycles+' actions'),250);
}
cbRegisterPage('Home',home);cbRegisterPage('Activity',activities);cbRegisterPage('World',world);cbRegisterPage('Collection',codex);cbRegisterPage('Bank',bankOwner);cbRegisterPage('Forge',forgePage);cbRegisterPage('Raids',raids);cbRegisterPage('Pets',petPage);cbRegisterPage('Community',community);
render();
})();
