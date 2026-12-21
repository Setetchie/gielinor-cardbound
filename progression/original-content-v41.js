// Cardbound: approved Greenwake Frontier original-IP development content.
(function(){
if(!window.CARDBOUND_ORIGINAL_MODE)return;
window.CARDBOUND_VERSION='v46-greenwake';
window.CARDBOUND_BUILD='2026-12-20.regions-art-restored';
window.CARDBOUND_BUILD_NOTE='Staged multi-region build with restored illustrations';
window.CARDBOUND_ORIGINAL_REGION='Greenwake Frontier';

const cards=[];
const add=(id,name,type,slot,rarity,icon,power=0,extra={})=>cards.push({id,name,type,slot,rarity,icon,power,original:true,...extra});
const global={pool:'global',region:null};
const greenwake={pool:'greenwake',region:'Greenwake Frontier'};

// Universal starter combat equipment. It is eligible in Greenwake packs through
// the global pool, not because Greenwake owns its visual identity.
[
 ['field_blade','Field Blade','Weapon','weapon','Common','⚔️',3,'Melee'],
 ['ironbound_buckler','Ironbound Buckler','Armor','shield','Common','🛡️',2,'Melee'],
 ['wayfarer_mail','Wayfarer Mail','Armor','body','Common','🥋',3,'Melee'],
 ['wayfarer_greaves','Wayfarer Greaves','Armor','legs','Common','🦵',2,'Melee'],
 ['ashwood_bow','Ashwood Bow','Weapon','weapon','Common','🏹',3,'Ranged'],
 ['field_quiver','Field Quiver','Accessory','shield','Common','➶',2,'Ranged'],
 ['trailhide_jerkin','Trailhide Jerkin','Armor','body','Common','🦺',3,'Ranged'],
 ['trailhide_leggings','Trailhide Leggings','Armor','legs','Common','🥾',2,'Ranged'],
 ['binder_rod','Binder Rod','Weapon','weapon','Common','🪄',3,'Magic'],
 ['emberglass_focus','Emberglass Focus','Accessory','shield','Common','🔮',2,'Magic'],
 ['sigilweave_robe','Sigilweave Robe','Armor','body','Common','🥻',3,'Magic'],
 ['sigilweave_wraps','Sigilweave Wraps','Armor','legs','Common','✨',2,'Magic']
].forEach(([id,name,type,slot,rarity,icon,power,combatStyle])=>add(id,name,type,slot,rarity,icon,power,{combatStyle,...global}));

// Region-themed combat armour remains in the Greenwake pool. The values are
// conservative development placeholders, not a final balance commitment.
[
 ['bramblepath_helm','Bramblepath Helm','Armor','head','Uncommon','🪖',3],
 ['bramblepath_coat','Bramblepath Coat','Armor','body','Uncommon','🧥',4],
 ['bramblepath_greaves','Bramblepath Greaves','Armor','legs','Uncommon','🥾',3],
 ['oldwatch_cowl','Oldwatch Cowl','Armor','head','Rare','⛑️',4],
 ['oldwatch_mail','Oldwatch Mail','Armor','body','Rare','🦺',5],
 ['oldwatch_leggings','Oldwatch Leggings','Armor','legs','Rare','🦿',4]
].forEach(([id,name,type,slot,rarity,icon,power])=>add(id,name,type,slot,rarity,icon,power,{gearIdentity:'region-combat',...greenwake}));

// Activity gear is themed to its activity. It debuts in Greenwake because that
// is where Woodcutting, Trails, and Artisanry are learned, then belongs to the
// growing global pool rather than a biome-specific gear family.
add('woodcutter_hatchet',"Woodcutter's Hatchet",'Tool','tool','Common','🪓',2,{profession:'Woodcutting',gearIdentity:'activity-skill',...global});
add('field_survey_kit','Field Survey Kit','Tool','tool','Common','🧰',2,{profession:'Artisanry',gearIdentity:'activity-skill',...global});

// Greenwake creatures and the two original Region-scale encounters.
[
 ['bramble_rat','Bramble Rat','Common','🐀',8,'Briarborn'],
 ['thornback_boar','Thornback Boar','Common','🐗',18,'Frontier Beast'],
 ['briarling','Briarling','Uncommon','🌿',30,'Briarborn'],
 ['thornshell_strider','Thornshell Strider','Uncommon','🪲',46,'Trailbreaker'],
 ['thornshell_matriarch','Thornshell Matriarch','Rare','🪲',120,'Trailbreaker'],
 ['warden_of_oldwatch','Warden of Oldwatch','Rare','🗿',180,'Hollowed']
].forEach(([id,name,rarity,icon,hp,family])=>add(id,name,id==='thornshell_matriarch'||id==='warden_of_oldwatch'?'Boss':'Monster',null,rarity,icon,0,{hp,family,...greenwake}));

// Woodcutting is the only initial Gathering subset. Numbers preserve the
// prototype's working development cadence until a balance pass replaces them.
[
 ['greenwake_sapling','Greenwake Sapling','Common','🌱',1,5,3],
 ['ironbark_tree','Ironbark Tree','Common','🌳',15,10,8],
 ['whisperwillow','Whisperwillow','Uncommon','🌿',30,18,14],
 ['gloamwood_tree','Gloamwood Tree','Rare','🌲',50,32,22]
].forEach(([id,name,rarity,icon,level,base,diff])=>add(id,name,'Skilling',null,rarity,icon,0,{kind:'Woodcutting',reqSkill:'Woodcutting',reqLevel:level,base,diff,gearIdentity:'activity-skill',...global}));

// Trails and Artisanry are ordinary idle activities. They remain activity
// Bindings in the global pool after their capability is introduced, but their
// map/story progress is handled as state rather than a material reward.
[
 ['trail_waystone_track','Walk the Waystone Track','Trails','Common','🥾',1,4,2,[]],
 ['trail_rootbound_detour','Survey the Rootbound Detour','Trails','Common','🪧',1,6,4,['bramble_rat']],
 ['trail_fernbridge_crossing','Reopen the Fernbridge Crossing','Trails','Uncommon','🌉',10,12,9,['thornshell_matriarch']],
 ['trail_oldwatch_approach','Climb the Oldwatch Approach','Trails','Rare','🏚️',20,18,14,['thornshell_matriarch']],
 ['artisan_maintain_survey_kit','Maintain Survey Kit','Artisanry','Common','🧰',1,4,2,['field_survey_kit']],
 ['artisan_set_trail_markers','Set Trail Markers','Artisanry','Common','📍',5,7,5,['field_survey_kit']],
 ['artisan_rebind_field_lantern','Rebind a Field Lantern','Artisanry','Uncommon','🏮',12,11,8,['field_survey_kit']]
].forEach(([id,name,kind,rarity,icon,level,base,diff,reqCards])=>add(id,name,'Activity',null,rarity,icon,0,{kind,reqSkill:kind,reqLevel:level,base,diff,reqCards,gearIdentity:'activity-skill',...global}));

// Replace the live registries only after prototype registrations complete.
C.splice(0,C.length,...cards);
for(const k of Object.keys(B))delete B[k];
for(const c of C)B[c.id]=c;
A.splice(0,A.length);
for(const c of C)if(c.kind&&['Woodcutting','Trails','Artisanry'].includes(c.kind))A.push(c);
for(const c of C.filter(c=>c.type==='Monster'||c.type==='Boss')){
  A.push({...c,kind:'Combat',base:Math.max(4,Math.round((c.hp||10)/5)),diff:Math.max(1,Math.round((c.hp||10)/4)),reqLevel:1,reqSkill:'Combat'});
}

// One Region family; tier changes rarity weight only. Values remain calibrated
// development placeholders so the existing pack UI remains testable.
for(const k of Object.keys(packs))delete packs[k];
packs.Wayfarer={cost:400,n:3,o:[76,20,4,0,0],region:'Greenwake Frontier',poolSources:['global','greenwake'],tier:'Wayfarer'};
packs.Binder={cost:1400,n:5,o:[55,30,15,0,0],region:'Greenwake Frontier',poolSources:['global','greenwake'],tier:'Binder'};
packs.Frontier={cost:4500,n:5,o:[35,40,25,0,0],region:'Greenwake Frontier',poolSources:['global','greenwake'],tier:'Frontier'};
window.cbPackEligible=(card,pack)=>Boolean(card&&pack&&pack.poolSources?.includes(card.pool));

const originalIds=new Set(C.map(c=>c.id));
if(!s.originalModeInitialized){
  s.points=3000;s.packs=0;s.actions=0;s.owned={};
  // Development seed models a starter Pack/Forge result; no gameplay activity
  // grants these Bindings.
  ['field_blade','woodcutter_hatchet','field_survey_kit','bramble_rat','greenwake_sapling','trail_waystone_track','artisan_maintain_survey_kit'].forEach(id=>s.owned[id]=1);
  s.equipped=Object.fromEntries(SLOT_ORDER.map(k=>[k,null]));s.equipped.weapon='field_blade';s.equipped.tool='woodcutter_hatchet';
  s.skills={...s.skills,Combat:1,Woodcutting:1,Trails:1,Artisanry:1,Mining:0,Fishing:0,Sailing:0,Slayer:0};
  s.xp={...s.xp,Combat:0,Woodcutting:0,Trails:0,Artisanry:0,Mining:0,Fishing:0,Sailing:0,Slayer:0};
  s.idle={activityId:null,lastTick:null,totalPoints:0};
  s.fragments=Object.fromEntries(R.map(r=>[r,0]));s.foilFragments=Object.fromEntries(R.map(r=>[r,0]));
  s.tab='Home';s.originalModeInitialized=true;s.originalModeRevision='greenwake-076';
}else{
  // Retain older original-mode ownership and equipment for future migrations.
  // Removed content is absent from the active registry, not erased from saves.
  s.skills.Trails??=1;s.skills.Artisanry??=1;
  s.xp.Trails??=0;s.xp.Artisanry??=0;
  s.originalModeRevision='greenwake-076';
}
for(const c of C)if(s.owned[c.id]==null)s.owned[c.id]=0;

// Exploration discoveries and encounter clears are persistent world state, not
// inventory rewards. The map advances only on completed idle actions.
s.greenwakeWorld??={};
const gw=s.greenwakeWorld;
const activityGates={thornshell_strider:'burrow',thornshell_matriarch:'nest',trail_fernbridge_crossing:'matriarch',trail_oldwatch_approach:'oldwatchRoute',warden_of_oldwatch:'watch'};
window.cbGreenwakeGate=id=>!activityGates[id]||!!gw[activityGates[id]];
const exploration={
  waystone:{title:'Wake the Survey Platform',requires:null,description:'The Waystone flares; the Bramblewood track comes into view.'},
  marker:{title:'Inspect the Broken Waymarker',requires:'waystone',description:'A broken marker points toward disturbed roots along the track.'},
  burrow:{title:'Survey the Rootbound Detour',requires:'rat',description:'Six-footed impressions and raised soil reveal a Thornshell burrow.'},
  nest:{title:'Examine the Strider Burrow',requires:'strider',description:'Fractured roots lead toward the Matriarch’s nest at Fernbridge.'},
  scars:{title:'Read the Matriarch’s Root Scars',requires:'matriarch',description:'Pressure from deep beneath the forest drove the brood outward.'},
  glasswater:{title:'Survey the Glasswater Current',requires:'crossing',description:'Clear water carries reflections of distant glyphs. Fishing and water travel require later knowledge.'},
  oldwatchRoute:{title:'Reflect the Field Lantern',requires:'glasswater',description:'Reflected glyphs point to Oldwatch and its broken approach.'},
  watch:{title:'Align the Broken Watch',requires:'approach',description:'Oldwatch monitored a deeper network of Bindings. Its Warden stirs.'}
};
window.cbGreenwakeExploration=exploration;
window.cbGreenwakeDiscover=id=>{const item=exploration[id];if(!item||gw[id]||(item.requires&&!gw[item.requires]))return false;gw[id]=true;save();render();return true};
const previousSettle=settleIdle;
settleIdle=function(show){const id=s.idle?.activityId,result=previousSettle(show);if(result?.cycles>0){const flags={bramble_rat:'rat',thornshell_strider:'strider',thornshell_matriarch:'matriarch',trail_fernbridge_crossing:'crossing',trail_oldwatch_approach:'approach',warden_of_oldwatch:'warden'};if(flags[id]&&!gw[flags[id]]){gw[flags[id]]=true;save()}}return result};

window.cardImage=function(c,cls='cb-icon'){return `<span class="cb-img-wrap cb-original-art"><span class="${cls} cb-original-glyph" role="img" aria-label="${c.name}">${c.icon||'✦'}</span></span>`};
try{cb2Img=cardImage}catch{};try{cbImg=cardImage}catch{}
const baseMeets=window.cb2Meets||((x)=>!x.reqSkill||(s.skills[x.reqSkill]||0)>=(x.reqLevel||1));
window.cbOriginalMeets=a=>baseMeets(a)&&cbGreenwakeGate(a.id)&&(a.reqCards||[]).every(id=>own(id)>0);
try{cb2Meets=cbOriginalMeets}catch{}
const previousStartIdle=startIdle;
startIdle=function(id){const activity=A.find(a=>a.id===id);if(!activity||!cbOriginalMeets(activity))return;return previousStartIdle(id)};
save();
})();
