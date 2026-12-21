// Original mode only. Provisional playtest sets share the established three rarity bands.
(()=>{
if(!window.CARDBOUND_ORIGINAL_MODE)return;
const names=['Greenwake Frontier','Oldwatch Depths','Glasswater Coast'];
const skills=['Woodcutting','Mining','Fishing','Sailing','Slayer'];
const home={Woodcutting:0,Mining:1,Fishing:2,Sailing:2,Slayer:0};
const label=k=>k==='Slayer'?'Huntsmanship':k;
const sets=[
 ['Briarguard','Thornrunner','Willowseer'],
 ['Slatewarden','Flintstrider','Geodecaller'],
 ['Breakwater','Gullwing','Pearlsong']
];
const slots=['weapon','shield','head','body','legs','feet','neck','cape'];
const pieces=[
 ['Sword','Bulwark','Helm','Cuirass','Greaves','Sabatons','Torque','Mantle'],
 ['Bow','Quiver','Hood','Jerkin','Leggings','Boots','Charm','Cloak'],
 ['Staff','Focus','Circlet','Robe','Wraps','Slippers','Pendant','Veil']
];
const glyph=['⚔','⛨','♛','◈','Ⅱ','⌁','◇','◢'];
const styles=['Melee','Ranged','Magic'];
const types=['Weapon','Armor','Armor','Armor','Armor','Armor','Accessory','Armor'];
const rank=['Common','Uncommon','Rare'];
const key=name=>name.toLowerCase().replace(/[^a-z]+/g,'_');
function expand(cards,add){
 for(const c of cards){
   const region=c.family?(['Deepkin','Hollowed'].includes(c.family)?1:c.family==='Tideborn'?2:0):
     c.id.startsWith('hunt_deep')||c.id==='hunt_oldwatch_disturbance'?1:
     home[c.kind||c.reqSkill||c.profession]??0;
   c.route=region;
   if(c.id==='field_quiver')c.slot='shield';
   if(c.slot){
     c.global=true;
     if(c.profession)c.specialty=c.profession==='Woodcraft'?'Woodcutting':c.profession;
   }
 }
 for(const [region,group] of sets.entries())for(const [style,set] of group.entries()){
   for(const [i,slot] of slots.entries()){
     const tier=[2,1,1,2,1,0,0,0][i],name=set+' '+pieces[style][i];
     add(key(name),name,types[i],slot,rank[tier],glyph[i],2+tier,{
       route:region,combatStyle:styles[style],set,insignia:glyph[i],regionalPower:1
     });
   }
 }
 // Universal tools follow the capability. Regional outfits improve their specific work.
 const jobs=[
   ['Forester','Felling Axe','Resin','Ironbark','Canopy'],
   ['Prospector','Rock Pick','Flint','Deepvein','Starshard'],
   ['Angler','Casting Rod','Reed','Silverfin','Tideglass'],
   ['Navigator','Compass','Canvas','Driftwood','Stormwake'],
   ['Tracker','Trail Lens','Briar','Fang','Moontrail']
 ];
 for(const [j,skill] of skills.entries()){
   const [job,tool,...materials]=jobs[j],route=home[skill];
   for(const [tier,material] of materials.entries()){
     const set=material+' '+job;
     for(const [i,part] of ['Cap','Coat','Boots'].entries()){
       const name=set+' '+part;
       add(key(name),name,'Armor',['head','body','feet'][i],rank[tier],glyph[[2,3,5][i]],0,
         {route,set,specialty:skill,insignia:glyph[[2,3,5][i]],yieldBonus:tier+1});
     }
     if(tier===0&&j<3)continue;
     const name=['Field','Tempered','Masterwork'][tier]+' '+tool;
     add(key(name),name,'Tool','tool',rank[tier],'✦',2+tier,
       {route,global:true,profession:skill,specialty:skill,insignia:'✦'});
   }
 }
 // Each repeatable action has its own collectible ID. Generic activities join all
 // unlocked packs once their introducing route has been visited.
 const routes=[
   ['Coppice Stand','Cedar Stand','Ancient Yew'],
   ['Clay Bank','Copper Lode','Crystal Vein'],
   ['River Perch','Blue Trout','Moon Carp'],
   ['Dockside Freight','Wreck Salvage','Offshore Survey'],
   ['Follow the Tracks','Den Patrol','Night Pursuit']
 ];
 for(const [j,skill] of skills.entries())for(const [tier,name] of routes[j].entries()){
   const route=home[skill],reqLevel=[15,30,50][tier];
   const extra=skill==='Sailing'?{sailingCategory:['Port Tasks','Salvaging','Charting'][tier],reqCards:[['deckhands_kit','salvage_winch','charting_table'][tier]]}:
     skill==='Slayer'?{slayerReq:reqLevel,reqCards:[['meadow_hare','grey_jackal','dusk_stag'][tier]]}:{};
   add(key(name),name,skill==='Sailing'?'Sailing':skill==='Slayer'?'Huntsmanship Contract':'Skilling',null,rank[tier],'✧',0,
     {route,global:true,kind:skill,reqSkill:skill,reqLevel,base:[10,18,32][tier],diff:[8,14,22][tier],...extra});
 }
 for(const [i,name] of ['Meadow Hare','Grey Jackal','Dusk Stag','Cave Mite','Quartz Drake','Ridge Bear','Mudskipper','Saltwing','Reef Serpent'].entries()){
   const route=Math.floor(i/3),tier=i%3;
   add(key(name),name,'Monster',null,rank[tier],'✧',0,{route,global:true,hp:[15,40,85][tier],family:['Briarborn','Deepkin','Tideborn'][route],insignia:'✧'});
 }
}
const seen=i=>!!s.frontierLog?.seen.includes(i);
const visited=i=>!!names[i]&&(i===0||!!s.visitedRegions?.includes(i)||seen(i-1)||seen(i));
const gate=a=>!visited(a.route)?a.route-1:(a.reqLevel||1)>1&&!seen(a.route)?a.route:
 (a.reqLevel||1)>=30&&!seen(a.route+3)?a.route+3:null;
function visit(i){
 if(visited(i)&&!s.visitedRegions?.includes(i)){
   s.visitedRegions=[...(s.visitedRegions||[]),i];
   save();
 }
}
let current=0;
const pool=(i,rarity)=>!visited(i)?[]:C.filter(c=>(!rarity||c.rarity===rarity)&&(c.route===i||c.global&&visited(c.route)));
const sources=c=>names.filter((_,i)=>visited(i)&&(c.global?visited(c.route):c.route===i));
function bonus(a){
 const ids=new Set(Object.values(s.equipped));
 let n=0;
 for(const id of ids){
   const c=B[id];
   if(c?.specialty===a.kind)n+=c.yieldBonus||(a.kind==='Slayer'?c.power:0);
   if(c?.regionalPower&&a.kind==='Combat'&&(a.route===c.route||a.global)&&
     c.combatStyle===(B[s.equipped.weapon]?.combatStyle||'Melee'))n+=c.regionalPower;
 }
 return n;
}
const baseReward=rewardFor;
rewardFor=a=>baseReward(a)+bonus(a)+(window.gwFavor?.(a)?.points||0);
const slot=k=>({head:'Head',body:'Body',legs:'Legs',weapon:'Main Hand',shield:'Off Hand',feet:'Boots',neck:'Jewelry',cape:'Back',tool:'Tool'})[k]||k;
const marks={
 weapon:'M5 28L24 9L28 4L27 11L9 29M4 20L13 29',
 shield:'M16 3L28 8L26 21L16 29L6 21L4 8Z M16 4V28',
 head:'M5 23V14A11 11 0 0 1 27 14V23L20 28V16H12V28Z M5 13H27',
 body:'M10 4Q16 12 22 4L30 10L26 16L23 14V28H9V14L6 16L2 10Z',
 legs:'M7 4H25L27 28H19L16 14L13 28H5Z M8 9H24',
 feet:'M7 4H19L18 17L27 21V27H6Z M6 23H27M8 9H18',
 neck:'M4 4Q5 14 16 17Q27 14 28 4M16 17L21 22L16 29L11 22Z',
 cape:'M12 4H20L29 28L16 24L3 28Z M12 8H20',
 Mining:'M6 26L21 9M8 6Q23 2 27 21L20 10Z',
 Woodcutting:'M6 28L23 4M18 7L29 12L23 21L14 14Z',
 Fishing:'M3 16Q15 2 24 15L29 10V22L24 17Q15 30 3 16Z M11 14H12',
 Sailing:'M4 22H28L23 28H9Z M16 4V22M18 6L26 18H18Z M13 10L6 18H13Z',
 Slayer:'M3 16Q16 0 29 16Q16 32 3 16Z M12 16A4 4 0 1 0 20 16A4 4 0 1 0 12 16',
 Monster:'M5 5L12 11H20L27 5L25 22L16 29L7 22Z M10 16L13 19M22 16L19 19'
};
function medallion(c){
 const d=marks[c.slot]||marks[c.specialty||c.kind]||marks.Monster;
 return `<svg viewBox="0 0 32 32" width="70%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
}
window.regional={names,expand,gate,visited,visit,pool,sources,bonus,label,medallion,slot,
 get current(){return current},
 choose(i){if(!visited(i))return;current=i;render()},
 browse(i){if(visited(i))current=i;nav('Packs')},
 describe(c){
   const effect=c.specialty?label(c.specialty)+(c.yieldBonus?' · +'+c.yieldBonus+' points per action':' · Tool power '+c.power):
   c.regionalPower?c.combatStyle+' · +1 point per matching local or universal encounter':'';
   return (c.global?'Global · introduced in ':'Regional · ')+names[c.route]+(effect?' · '+effect:'');
 }
};
})();
