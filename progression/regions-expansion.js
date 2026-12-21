// Working original-content expansion. Names, values and art are reviewable test content.
(function(){
'use strict';
if(!window.CARDBOUND_ORIGINAL_MODE)return;
const regions=[
  {id:'greenwake',name:'Greenwake Frontier',rank:1,summary:'The first Waystone and the disturbed forest trails.'},
  {id:'mountain',name:'Stoneveil Range',rank:2,summary:'Read the seams, rebuild the pass, and follow the signal through the stone.'},
  {id:'coast',name:'Tidemark Reach',rank:3,summary:'Learn the waterways, prepare a first vessel, and discover the voice beneath the tide.'},
  {id:'wildtrace',name:'Wildtrace Expanse',rank:4,summary:'Learn to read creature signs and follow them back through the earlier Regions.'}
];
const state=s.regionState||(s.regionState={highest:1,selected:'greenwake',milestones:{},discoveries:{}});
state.highest=Math.max(1,Math.min(4,Number(state.highest)||1));
state.milestones=state.milestones||{};state.discoveries=state.discoveries||{};
if(!regions.some(r=>r.id===state.selected&&r.rank<=state.highest))state.selected='greenwake';
window.cbRegionState=state;
// Migrate legacy per-rarity balances without discarding any fragments.
if(typeof s.fragments!=='number')s.fragments=Object.values(s.fragments||{}).reduce((n,v)=>n+(Number(v)||0),0);
if(typeof s.foilFragments!=='number')s.foilFragments=Object.values(s.foilFragments||{}).reduce((n,v)=>n+(Number(v)||0),0);
const content=[];
function gear(id,name,rarity,slot,power,pool,unlockAt,profession){content.push({id,name,type:slot==='tool'?'Tool':slot==='weapon'?'Weapon':'Armor',slot,rarity,icon:slot==='tool'?'🛠️':slot==='weapon'?'⚔️':'🛡️',power,pool,unlockAt,profession,gearIdentity:profession?'activity-skill':pool==='global'?'universal-combat':'region-combat'})}
function activity(id,name,kind,rarity,level,base,location,pool,unlockAt,extra={}){content.push({id,name,type:'Activity',slot:null,rarity,icon:{Woodcutting:'🪓',Mining:'⛏️',Fishing:'🎣',Trails:'🥾',Caravans:'🐫',Sailing:'⛵',Artisanry:'🧰',Construction:'🔨',Shipbuilding:'⛵',Huntsmanship:'🐾'}[kind]||'◆',power:0,kind,reqSkill:kind,reqLevel:level,base,diff:level+2,locationRegion:location,pool,unlockAt,...extra})}
function monster(id,name,rarity,hp,location,pool,unlockAt,extra={}){content.push({id,name,type:extra.boss?'Boss':'Monster',slot:null,rarity,icon:extra.boss?'✦':'🐾',power:0,hp,locationRegion:location,pool,unlockAt,...extra})}

// Broadly useful equipment and encounters expand the initial universal pool.
[
 ['traveler_guard','Traveler Guard','Common','shield',2],['roadward_hood','Roadward Hood','Common','head',2],
 ['weathered_cape','Weathered Cape','Common','cape',1],['pathfinder_boots','Pathfinder Boots','Common','feet',2],
 ['binder_charm','Binder Charm','Uncommon','neck',3],['fieldward_coat','Fieldward Coat','Uncommon','body',4],
 ['routekeeper_blade','Routekeeper Blade','Uncommon','weapon',4],['waylight_mantle','Waylight Mantle','Rare','cape',5],
 ['wayfarer_helm','Wayfarer Helm','Common','head',2],['traveler_boots','Traveler Boots','Common','feet',2],
 ['fieldguard_legs','Fieldguard Legs','Uncommon','legs',3],['warded_pendant','Warded Pendant','Rare','neck',4]
].forEach(x=>gear(...x,'global',1));
[
 ['woodcutter_cap','Woodcutter Cap','Common','head',1,'Woodcutting'],['woodcutter_vest','Woodcutter Vest','Uncommon','body',2,'Woodcutting'],['woodcutter_boots','Woodcutter Boots','Uncommon','feet',2,'Woodcutting'],
 ['trail_reader_cap','Trail Reader Cap','Common','head',1,'Trails'],['trail_reader_coat','Trail Reader Coat','Uncommon','body',2,'Trails'],
 ['artisan_apron','Artisan Apron','Common','body',1,'Artisanry'],['artisan_field_cap','Artisan Field Cap','Uncommon','head',2,'Artisanry']
].forEach(([id,n,r,slot,p,profession])=>gear(id,n,r,slot,p,'global',1,profession));
monster('hedge_runner','Hedge Runner','Common',12,'greenwake','global',1);
monster('waystone_mote','Waystone Mote','Uncommon',24,'greenwake','global',1);
monster('weathered_sentinel','Weathered Sentinel','Rare',75,'greenwake','global',1);

// Mountain: generic Mining Bindings join the global pool once learned. Local
// return sites and combat armour remain attached to their own Region.
[
 ['mining_field_pick','Field Pick','Common',2],['mining_delver_pick','Delver Pick','Uncommon',4],['mining_survey_pick','Survey Pick','Rare',6]
].forEach(([id,n,r,p])=>gear(id,n,r,'tool',p,'global',2,'Mining'));
[
 ['miner_lamp_cap','Miner Lamp Cap','Common','head',1,'Mining'],['miner_work_coat','Miner Work Coat','Uncommon','body',2,'Mining'],['miner_grip_boots','Miner Grip Boots','Rare','feet',3,'Mining'],
 ['caravan_guide_hood','Caravan Guide Hood','Common','head',1,'Caravans'],['caravan_guide_coat','Caravan Guide Coat','Uncommon','body',2,'Caravans'],
 ['builder_survey_cap','Builder Survey Cap','Common','head',1,'Construction'],['builder_brace_coat','Builder Brace Coat','Uncommon','body',2,'Construction']
].forEach(([id,n,r,slot,p,profession])=>gear(id,n,r,slot,p,'global',2,profession));
gear('caravan_route_kit','Routekeeper Kit','Common','tool',2,'global',2,'Caravans');
gear('construction_brace_kit','Bracing Kit','Common','tool',2,'global',2,'Construction');
[
 ['stoneveil_helm','Stoneveil Helm','Uncommon','head',3],['stoneveil_coat','Stoneveil Coat','Uncommon','body',5],['stoneveil_greaves','Stoneveil Greaves','Uncommon','legs',4],
 ['highwatch_crown','Highwatch Helm','Rare','head',5],['highwatch_mail','Highwatch Mail','Rare','body',6],['highwatch_greaves','Highwatch Greaves','Rare','legs',5]
].forEach(x=>gear(...x,'mountain',2));
activity('ridge_shale','Read the Shale Face','Mining','Common',1,6,'mountain','global',2);
activity('ridge_ironvein','Survey an Ironvein','Mining','Uncommon',8,12,'mountain','global',2);
activity('ridge_glyphseam','Study a Glyph Seam','Mining','Rare',18,19,'mountain','global',2);
activity('greenwake_softstone','Inspect the Softstone Outcrop','Mining','Common',1,5,'greenwake','greenwake',2);
activity('greenwake_gloam_seam','Read the Gloam Seam','Mining','Uncommon',12,14,'greenwake','greenwake',2);
activity('ridge_caravan_path','Guide the Foothill Caravan','Caravans','Common',1,6,'mountain','global',2);
activity('ridge_caravan_pass','Cross the High Pass','Caravans','Uncommon',9,13,'mountain','mountain',2);
activity('greenwake_caravan_route','Reconnect the Outpost Road','Caravans','Common',1,5,'greenwake','greenwake',2);
activity('ridge_brace_pass','Brace the Mountain Pass','Construction','Common',1,7,'mountain','global',2);
activity('ridge_repair_bridge','Restore the Span','Construction','Uncommon',10,14,'mountain','mountain',2);
monster('scree_skitter','Scree Skitter','Common',22,'mountain','mountain',2);
monster('ridgeback_ram','Ridgeback Ram','Uncommon',55,'mountain','mountain',2);
monster('mountain_glyphwarden','Glyphbound Cragkeeper','Rare',150,'mountain','mountain',2,{boss:true,gate:'mountainSurvey'});

// Coast: Fishing/Sailing are unavailable until this Region has been reached.
gear('fishing_reedline','Reedline Rod','Common','tool',2,'global',3,'Fishing');
gear('fishing_currentrod','Currentreader Rod','Uncommon','tool',4,'global',3,'Fishing');
gear('sailing_chart_kit','Charting Kit','Common','tool',2,'global',3,'Sailing');
gear('shipbuilding_caulking_kit','Hullwright Kit','Common','tool',2,'global',3,'Shipbuilding');
[
 ['fisher_reed_hat','Fisher Reed Hat','Common','head',1,'Fishing'],['fisher_wading_coat','Fisher Wading Coat','Uncommon','body',2,'Fishing'],['fisher_wading_boots','Fisher Wading Boots','Rare','feet',3,'Fishing'],
 ['sailor_chart_cap','Sailor Chart Cap','Common','head',1,'Sailing'],['sailor_weather_coat','Sailor Weather Coat','Uncommon','body',2,'Sailing'],
 ['hullwright_cap','Hullwright Cap','Common','head',1,'Shipbuilding'],['hullwright_apron','Hullwright Apron','Uncommon','body',2,'Shipbuilding']
].forEach(([id,n,r,slot,p,profession])=>gear(id,n,r,slot,p,'global',3,profession));
[
 ['tidemark_helm','Tidemark Helm','Uncommon','head',4],['tidemark_coat','Tidemark Coat','Uncommon','body',5],['tidemark_greaves','Tidemark Greaves','Uncommon','legs',4],
 ['deepcurrent_hood','Deepcurrent Hood','Rare','head',5],['deepcurrent_mail','Deepcurrent Mail','Rare','body',7],['deepcurrent_greaves','Deepcurrent Greaves','Rare','legs',5]
].forEach(x=>gear(...x,'coast',3));
activity('coast_silverfin','Watch the Silverfin Shoal','Fishing','Common',1,7,'coast','global',3);
activity('coast_tideglass','Study the Tideglass School','Fishing','Uncommon',10,14,'coast','global',3);
activity('greenwake_reedscale','Observe the Reedscale Pool','Fishing','Common',1,6,'greenwake','greenwake',3);
activity('greenwake_glasswater_eel','Follow the Glasswater Eel Run','Fishing','Uncommon',12,14,'greenwake','greenwake',3);
activity('mountain_coldwater','Study the Coldwater Shoal','Fishing','Uncommon',8,12,'mountain','mountain',3);
activity('coast_first_vessel','Prepare a First Vessel','Shipbuilding','Common',1,7,'coast','coast',3);
activity('coast_hull_repair','Maintain a Hull','Shipbuilding','Uncommon',8,13,'coast','global',3);
activity('coast_harbor_route','Chart the Harbor Route','Sailing','Common',1,7,'coast','global',3,{gate:'firstVessel'});
activity('coast_island_survey','Survey the Outer Island','Sailing','Rare',15,19,'coast','coast',3,{gate:'firstVessel'});
activity('greenwake_river_route','Chart the Glasswater Route','Sailing','Uncommon',8,12,'greenwake','greenwake',3,{gate:'firstVessel'});
monster('reedjaw','Reedjaw','Common',28,'coast','coast',3);
monster('tideclaw','Tideclaw','Uncommon',60,'coast','coast',3);
monster('coast_tidewarden','Tidebound Sentinel','Rare',170,'coast','coast',3,{boss:true,gate:'firstVessel'});

// The later tracking capability adds new Bindings to earlier Regions without
// changing their existing normal Combat encounters.
gear('hunt_field_scope','Field Tracking Kit','Common','tool',2,'global',4,'Huntsmanship');
gear('hunt_scent_reader','Signreader Kit','Uncommon','tool',4,'global',4,'Huntsmanship');
[
 ['tracker_sign_cap','Tracker Sign Cap','Common','head',1],['tracker_field_coat','Tracker Field Coat','Uncommon','body',2],['tracker_soft_boots','Tracker Soft Boots','Rare','feet',3]
].forEach(([id,n,r,slot,p])=>gear(id,n,r,slot,p,'global',4,'Huntsmanship'));
[
 ['wildtrace_hood','Wildtrace Hood','Uncommon','head',4],['wildtrace_coat','Wildtrace Coat','Uncommon','body',5],['wildtrace_greaves','Wildtrace Greaves','Uncommon','legs',4],
 ['signwarden_helm','Signwarden Helm','Rare','head',5],['signwarden_coat','Signwarden Coat','Rare','body',7],['signwarden_greaves','Signwarden Greaves','Rare','legs',5]
].forEach(x=>gear(...x,'wildtrace',4));
activity('hunt_read_tracks','Read the Trackline','Huntsmanship','Common',1,7,'wildtrace','global',4,{huntStage:'Tracking'});
activity('hunt_stalk_glade','Stalk the Quiet Glade','Huntsmanship','Uncommon',8,13,'wildtrace','global',4,{huntStage:'Stalking',gate:'trackedQuarry'});
activity('hunt_marked_quarry','Hunt the Marked Quarry','Huntsmanship','Uncommon',12,16,'wildtrace','global',4,{huntStage:'Hunting',gate:'stalkedQuarry'});
activity('hunt_follow_sign','Follow the Elusive Sign','Huntsmanship','Rare',18,20,'wildtrace','wildtrace',4,{huntStage:'Special Hunt',gate:'huntedQuarry'});
activity('greenwake_track_brood','Track the Thornshell Brood','Huntsmanship','Common',1,7,'greenwake','greenwake',4,{huntStage:'Tracking'});
activity('mountain_track_ridgeback','Track a Ridgeback','Huntsmanship','Uncommon',8,12,'mountain','mountain',4,{huntStage:'Stalking'});
activity('coast_track_tideclaw','Follow Tideclaw Signs','Huntsmanship','Uncommon',10,14,'coast','coast',4,{huntStage:'Tracking'});
monster('wildtrace_mossrunner','Mossrunner','Common',35,'wildtrace','wildtrace',4);
monster('wildtrace_veilhart','Veilhart','Rare',190,'wildtrace','wildtrace',4,{boss:true});

function registerAvailable(){
  for(const card of content){
    if(card.unlockAt>state.highest||B[card.id])continue;
    const c={original:true,region:card.pool==='global'?null:(regions.find(r=>r.id===card.pool)?.name||null),...card};
    C.push(c);B[c.id]=c;s.owned[c.id]??=0;s.foils[c.id]??=0;
    if(c.kind)A.push(c);
    else if(c.type==='Monster'||c.type==='Boss')A.push({...c,kind:'Combat',base:Math.max(4,Math.round(c.hp/5)),diff:Math.max(1,Math.round(c.hp/4)),reqLevel:1,reqSkill:'Combat'});
  }
  for(const skill of ['Travel','Craftsmanship','Caravans','Sailing','Construction','Shipbuilding','Huntsmanship']){s.skills[skill]=Math.max(1,Number(s.skills[skill])||1);s.xp[skill]??=0;}
  if(typeof window.cbUpdateRegionSubsets==='function')window.cbUpdateRegionSubsets(state.highest);
}
function openRank(rank){if(rank>state.highest){state.highest=rank;registerAvailable();}}
const prevGate=window.cbGreenwakeGate;
window.cbGreenwakeGate=id=>{const a=A.find(x=>x.id===id);return prevGate(id)&&(!a?.gate||!!state.milestones[a.gate]);};
window.cbRegionActivityVisible=a=>(a.locationRegion||'greenwake')===state.selected;
window.cbPackEligible=(card,pack)=>!!card&&!!pack&&(regions.find(r=>r.name===pack.region)?.rank||Infinity)<=state.highest&&Number(card.unlockAt||1)<=state.highest&&pack.poolSources?.includes(card.pool);
const weights=[[76,20,4,0,0],[55,30,15,0,0],[35,40,25,0,0]];
const tierNames=['Wayfarer','Binder','Frontier'];
for(const region of regions)tierNames.forEach((tier,i)=>{
  const id=region.id==='greenwake'?tier:`${region.id}_${tier}`;
  packs[id]={cost:400,n:3,o:weights[i],region:region.name,poolSources:['global',region.id],tier};
});
window.cbRegionSelect=id=>{
  const region=regions.find(r=>r.id===id);if(!region||region.rank>state.highest)return;
  settleIdle(false);state.selected=id;save();render();
};
function navigation(){return `<section class="panel"><h3>Regions</h3><p class="muted">Travel between unlocked Regions. Later capabilities reveal new activities in earlier Regions.</p><div class="v44-actions">${regions.map(r=>`<button ${r.rank>state.highest?'disabled':''} onclick="cbRegionSelect('${r.id}')">${r.name}${r.rank>state.highest?' 🔒':r.id===state.selected?' • Current':''}</button>`).join('')}</div></section>`;}
window.cbRegionWorldMarkup=()=>{
  const region=regions.find(r=>r.id===state.selected);const m=state.milestones;
  const steps=region.id==='mountain'?[
    ['mountainIntro','Read the Mountain Signal','The Oldwatch signal follows a seam beneath the pass.',true],
    ['mountainSurvey','Survey the Shale Face','The fractured seams reveal the Cragkeeper’s approach.',!!m.mountainSurvey],
    ['mountainEnd','Follow the River to the Coast','A current carries the same pattern toward the sea.',!!m.mountainGuardian]
  ]:region.id==='coast'?[
    ['coastIntro','Study the Tide Marks','The tides carry an unfamiliar voice through the Binding network.',true],
    ['coastVessel','Launch the First Vessel','The prepared vessel can follow safe routes beyond the harbor.',!!m.firstVessel],
    ['seaAscendant','Hear the Sea Ascendant','The sentinel falls quiet and a presence answers from beyond the islands.',!!m.coastGuardian]
  ]:[['wildtraceIntro','Read the Living Signs','Tracks reveal how displaced creatures move between Regions.',true],['wildtraceEnd','Follow the Veilhart','The trail links the forest, high passes, and tidal shore.',!!m.wildtraceGuardian]];
  const achievements=region.id==='mountain'?[['Discovery',state.discoveries.mountainIntro],['Mining mastery',m.mountainSurvey],['Return to Greenwake',m.mountainReturn],['Cragkeeper challenge',m.mountainGuardian]]:region.id==='coast'?[['Discovery',state.discoveries.coastIntro],['Fishing mastery',m.coastFishing],['Return to Greenwake',m.coastReturn],['Tidebound challenge',m.coastGuardian]]:[['Discovery',state.discoveries.wildtraceIntro],['Tracking mastery',m.trackedQuarry],['Return to Greenwake',m.wildtraceReturn],['Veilhart challenge',m.wildtraceGuardian]];
  return `<div class="v44-head"><span class="eyebrow">WORLD</span><h2>${region.name}</h2></div><section class="panel"><p>${region.summary}</p><p class="muted">Working names and progression values are for development review.</p></section><section class="panel"><h3>Exploration</h3>${steps.filter(x=>x[3]).map(([id,title,desc])=>`<article class="cb-owner-request"><b>${title}</b><p>${state.discoveries[id]?desc:'Ready to investigate.'}</p>${state.discoveries[id]?'<small>Discovered</small>':`<button onclick="cbRegionInvestigate('${id}')">Investigate</button>`}</article>`).join('')}<p class="muted">Complete local activities and encounters to reveal the next discovery.</p></section><section class="panel"><h3>Region milestones</h3>${achievements.map(([title,done])=>`<p>${done?'✓':'○'} ${title}</p>`).join('')}<small>Milestones track progress and do not grant Bindings.</small></section>`;
};
window.cbRegionInvestigate=id=>{
  const allowed={mountainIntro:state.highest>=2,mountainSurvey:!!state.milestones.mountainSurvey,mountainEnd:!!state.milestones.mountainGuardian,coastIntro:state.highest>=3,coastVessel:!!state.milestones.firstVessel,seaAscendant:!!state.milestones.coastGuardian,wildtraceIntro:state.highest>=4,wildtraceEnd:!!state.milestones.wildtraceGuardian};
  if(!allowed[id])return;state.discoveries[id]=true;save();render();
};
const previousSettle=settleIdle;
settleIdle=function(show){
  const id=s.idle?.activityId,result=previousSettle(show);
  if(result?.cycles){
    const flags={ridge_shale:'mountainSurvey',greenwake_softstone:'mountainReturn',mountain_glyphwarden:'mountainGuardian',coast_silverfin:'coastFishing',greenwake_reedscale:'coastReturn',coast_first_vessel:'firstVessel',coast_tidewarden:'coastGuardian',hunt_read_tracks:'trackedQuarry',hunt_stalk_glade:'stalkedQuarry',hunt_marked_quarry:'huntedQuarry',greenwake_track_brood:'wildtraceReturn',wildtrace_veilhart:'wildtraceGuardian'};
    if(flags[id])state.milestones[flags[id]]=true;
    if(s.greenwakeWorld?.warden)openRank(2);
    if(state.milestones.mountainGuardian)openRank(3);
    if(state.milestones.coastGuardian)openRank(4);
    save();
  }
  return result;
};
if(s.greenwakeWorld?.warden)openRank(2);
registerAvailable();
cbRegisterPage('Packs',()=>{
  const region=regions.find(r=>r.id===state.selected);
  return `<div class="panel pack-banner"><span class="eyebrow">REGION PACKS</span><h2>${region.name} Packs</h2><p>Every tier draws from this Region and the eligible global pool. Only rarity weights differ.</p></div>${navigation()}<div class="cbcore-pack-grid">${tierNames.map((tier,i)=>{const key=region.id==='greenwake'?tier:`${region.id}_${tier}`,p=packs[key];return `<div class="cbcore-pack"><h3>${region.name} ${tier}</h3><p>${p.cost} Pack Points • ${p.n} cards</p><p>Common ${p.o[0]}% • Uncommon ${p.o[1]}% • Rare ${p.o[2]}% per card</p><button class="primary wide" onclick="openPack('${key}')">Buy &amp; Open</button></div>`}).join('')}</div>`;
});
window.cbRegionForge=(foil=false)=>{
  const cost=10,balance=foil?'foilFragments':'fragments',category=document.getElementById('cb-region-forge-category')?.value||'Any';
  if((Number(s[balance])||0)<cost)return toast(`Need ${cost} ${foil?'Pristine Fragments':'Fragments'}`);
  const region=regions.find(r=>r.id===state.selected),key=region.id==='greenwake'?'Wayfarer':`${region.id}_Wayfarer`;
  const pool=C.filter(c=>cbPackEligible(c,packs[key])&&(category==='Any'||category==='Equipment'&&!!c.slot||category==='Creatures'&&['Monster','Boss'].includes(c.type)||category==='Activities'&&['Activity','Skilling'].includes(c.type)));
  if(!pool.length)return toast('No eligible cards in that category');
  const card=pool[Math.floor(Math.random()*pool.length)];s[balance]-=cost;add(card.id,{foil});save();render();toast(`Forged ${foil?'Foil ':''}${card.name}`);
};
cbRegisterPage('Forge',()=>`<div class="v44-head"><span class="eyebrow">FORGE</span><h2>Binding Forge</h2></div><section class="panel"><p>Convert duplicate copies into Fragments while preserving the last standard and foil copies separately. Forge from the current Region and eligible global pool.</p><p><b>${Number(s.fragments)||0} Fragments</b> • <b>${Number(s.foilFragments)||0} Pristine Fragments</b></p><div class="v44-actions"><button onclick="shredAllDuplicates()">Shred standard duplicates</button><button onclick="shredAllFoilDuplicates()">Shred foil duplicates</button></div></section><section class="panel"><h3>Forge a Binding</h3><label>Card category <select id="cb-region-forge-category"><option>Any</option><option>Equipment</option><option>Creatures</option><option>Activities</option></select></label><div class="v44-actions"><button onclick="cbRegionForge(false)">Forge standard • 10 Fragments</button><button onclick="cbRegionForge(true)">Forge foil • 10 Pristine Fragments</button></div><p class="muted">Costs and the random selection are provisional test values. Star Fragment effects are not implemented.</p></section>`);
const oldRender=render;
render=function(){const result=oldRender.apply(this,arguments);if(s.tab==='World'){const content=document.querySelector('.content');if(content)content.insertAdjacentHTML('afterbegin',navigation());}return result;};
})();
