const { test, expect } = require('@playwright/test');
test.beforeEach(async ({page})=>page.goto('/progression/index.html'));

test('new saves do not expose later capabilities or allow locked-region packs',async({page})=>{
  const result=await page.evaluate(()=>{const before=s.points;openPack('mountain_Wayfarer');return {highest:cbRegionState.highest,ids:C.map(c=>c.id),kinds:A.map(a=>a.kind),before,after:s.points,tiers:['Wayfarer','Binder','Frontier'].map(k=>({cost:packs[k].cost,n:packs[k].n,weights:packs[k].o}))}});
  expect(result.highest).toBe(1);expect(result.before).toBe(result.after);
  expect(result.ids).not.toContain('ridge_shale');expect(result.kinds).not.toContain('Mining');expect(result.kinds).not.toContain('Fishing');
  expect(new Set(result.tiers.map(t=>t.cost)).size).toBe(1);expect(new Set(result.tiers.map(t=>t.n)).size).toBe(1);
  expect(new Set(result.tiers.map(t=>t.weights.join(','))).size).toBe(3);
});

test('Oldwatch completion unlocks the mountain and its capability-gated global pool',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;save()});await page.reload();
  const result=await page.evaluate(()=>({highest:cbRegionState.highest,prior:own('ridge_shale'),mining:!!B.ridge_shale,fishing:!!B.coast_silverfin,globalInMountain:cbPackEligible(B.ridge_shale,packs.mountain_Wayfarer),globalInGreenwake:cbPackEligible(B.ridge_shale,packs.Wayfarer),mountainInMountain:cbPackEligible(B.scree_skitter,packs.mountain_Wayfarer),mountainInGreenwake:cbPackEligible(B.scree_skitter,packs.Wayfarer)}));
  expect(result).toEqual({highest:2,prior:0,mining:true,fishing:false,globalInMountain:true,globalInGreenwake:true,mountainInMountain:true,mountainInGreenwake:false});
  await page.evaluate(()=>nav('World'));await page.getByRole('button',{name:'Stoneveil Range'}).click();
  await expect(page.getByRole('heading',{name:'Stoneveil Range'})).toBeVisible();
  await page.locator('.v44-nav button').filter({hasText:'Activities'}).click();
  await page.getByRole('button',{name:/Skilling/}).click();await page.getByRole('button',{name:/Gathering/}).click();await expect(page.getByRole('button',{name:/Mining/})).toBeVisible();
});

test('mountain mining opens its encounter and clearing it unlocks the coast without granting cards',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;save()});await page.reload();
  const result=await page.evaluate(()=>{
    cbRegionSelect('mountain');s.owned.mountain_glyphwarden=1;startIdle('mountain_glyphwarden');const blocked=s.idle.activityId!== 'mountain_glyphwarden';
    function clear(id){s.owned[id]=1;const a=A.find(x=>x.id===id);startIdle(id);if(s.idle.activityId!==id)return false;s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-5;return settleIdle(false).cycles>0}
    const mined=clear('ridge_shale'),boss=clear('mountain_glyphwarden');return {blocked,mined,boss,highest:cbRegionState.highest,fishing:!!B.coast_silverfin,boatOwned:own('coast_first_vessel'),miningOwned:own('ridge_shale')};
  });
  expect(result).toEqual({blocked:true,mined:true,boss:true,highest:3,fishing:true,boatOwned:0,miningOwned:1});
  await page.reload();expect(await page.evaluate(()=>({highest:cbRegionState.highest,selected:cbRegionState.selected}))).toEqual({highest:3,selected:'mountain'});
});

test('first vessel gates sailing and the coastal encounter opens the Huntsmanship Region',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;s.regionState={highest:3,selected:'coast',milestones:{mountainGuardian:true},discoveries:{}};save()});await page.reload();
  const result=await page.evaluate(()=>{
    s.owned.coast_harbor_route=1;startIdle('coast_harbor_route');const blocked=s.idle.activityId!=='coast_harbor_route';
    function clear(id){s.owned[id]=1;const a=A.find(x=>x.id===id);startIdle(id);if(s.idle.activityId!==id)return false;s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-5;return settleIdle(false).cycles>0}
    const vessel=clear('coast_first_vessel'),sailing=clear('coast_harbor_route'),boss=clear('coast_tidewarden');return {blocked,vessel,sailing,boss,highest:cbRegionState.highest,hunt:!!B.hunt_read_tracks,huntOwned:own('hunt_read_tracks')};
  });
  expect(result).toEqual({blocked:true,vessel:true,sailing:true,boss:true,highest:4,hunt:true,huntOwned:0});
  await page.evaluate(()=>cbRegionSelect('greenwake'));expect(await page.evaluate(()=>({fishing:cbRegionActivityVisible(A.find(a=>a.id==='greenwake_reedscale')),hunt:cbRegionActivityVisible(A.find(a=>a.id==='greenwake_track_brood'))}))).toEqual({fishing:true,hunt:true});
});

test('regional packs share the same eligible pool across rarity tiers',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;s.regionState={highest:4,selected:'wildtrace',milestones:{firstVessel:true},discoveries:{}};save()});await page.reload();
  const result=await page.evaluate(()=>['Wayfarer','Binder','Frontier'].map(t=>{const p=packs['wildtrace_'+t];return {cost:p.cost,n:p.n,ids:C.filter(c=>cbPackEligible(c,p)).map(c=>c.id).sort(),weights:p.o}}));
  expect(result[1].ids).toEqual(result[0].ids);expect(result[2].ids).toEqual(result[0].ids);expect(result[1].cost).toBe(result[0].cost);expect(result[2].n).toBe(result[0].n);
  expect(result[0].ids).toContain('hunt_field_scope');expect(result[0].ids).toContain('wildtrace_veilhart');expect(result[0].ids).not.toContain('scree_skitter');
});

test('activity gear applies only to its skill and regional combat armour favors its home Region',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;save()});await page.reload();
  const result=await page.evaluate(()=>{
    B.mining_field_pick.power=50;B.miner_work_coat.power=50;s.equipped.tool='mining_field_pick';s.equipped.body='miner_work_coat';s.equippedFoil.tool=false;s.equippedFoil.body=false;
    const mining=rewardFor({kind:'Mining',base:100}),fishing=rewardFor({kind:'Fishing',base:100});
    B.stoneveil_coat.power=100;s.equipped.body='stoneveil_coat';
    const home=rewardFor({kind:'Combat',hp:180,locationRegion:'mountain'}),away=rewardFor({kind:'Combat',hp:180,locationRegion:'greenwake'});
    return {mining,fishing,home,away};
  });
  expect(result.mining).toBeGreaterThan(result.fishing);expect(result.home).toBeGreaterThan(result.away);
});

test('Huntsmanship proceeds through tracking, stalking, hunting, and a special hunt',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;s.regionState={highest:4,selected:'wildtrace',milestones:{},discoveries:{}};save()});await page.reload();
  const result=await page.evaluate(()=>{
    s.skills.Huntsmanship=30;for(const id of ['hunt_read_tracks','hunt_stalk_glade','hunt_marked_quarry','hunt_follow_sign'])s.owned[id]=1;
    startIdle('hunt_stalk_glade');const blocked=s.idle.activityId!=='hunt_stalk_glade';
    function clear(id){const a=A.find(x=>x.id===id);startIdle(id);if(s.idle.activityId!==id)return false;s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-5;return settleIdle(false).cycles>0}
    return {blocked,tracked:clear('hunt_read_tracks'),stalked:clear('hunt_stalk_glade'),hunted:clear('hunt_marked_quarry'),special:clear('hunt_follow_sign')};
  });
  expect(result).toEqual({blocked:true,tracked:true,stalked:true,hunted:true,special:true});
});

test('combat, travel and craftsmanship activities advance their parent and subset XP',async({page})=>{
  const result=await page.evaluate(()=>{
    for(const k of ['Combat','Melee','Travel','Trails','Craftsmanship','Artisanry']){s.skills[k]=1;s.xp[k]=0}
    function clear(id){const a=A.find(x=>x.id===id);startIdle(id);s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-5;return settleIdle(false).cycles}
    return {trail:clear('trail_waystone_track'),artisan:clear('artisan_maintain_survey_kit'),combat:clear('bramble_rat'),xp:{Combat:s.xp.Combat,Melee:s.xp.Melee,Travel:s.xp.Travel,Trails:s.xp.Trails,Craftsmanship:s.xp.Craftsmanship,Artisanry:s.xp.Artisanry}};
  });
  expect(result).toEqual({trail:1,artisan:1,combat:1,xp:{Combat:2,Melee:2,Travel:2,Trails:2,Craftsmanship:2,Artisanry:2}});
});

test('legacy fragment balances migrate without losing value',async({page})=>{
  await page.evaluate(()=>{s.fragments={Common:3,Rare:4};s.foilFragments={Common:2,Rare:1};save()});await page.reload();
  expect(await page.evaluate(()=>({fragments:s.fragments,pristine:s.foilFragments}))).toEqual({fragments:7,pristine:3});
});

test('Forge uses separate universal balances and awards eligible standard or foil Bindings',async({page})=>{
  const result=await page.evaluate(()=>{
    const id='field_blade';s.fragments=10;s.foilFragments=10;const before={total:own(id),foil:foilCount(id)};const oldRandom=Math.random;Math.random=()=>0;
    try{cbRegionForge(false);cbRegionForge(true)}finally{Math.random=oldRandom}
    return {before,total:own(id),foil:foilCount(id),standard:cbStandardCount(id),fragments:s.fragments,pristine:s.foilFragments};
  });
  expect(result.total).toBe(result.before.total+2);expect(result.foil).toBe(result.before.foil+1);expect(result.standard).toBe(result.before.total-result.before.foil+1);expect(result.fragments).toBe(0);expect(result.pristine).toBe(0);
});

test('a player selects an unlocked Region and buys its Pack through the interface',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;save()});await page.reload();
  await page.evaluate(()=>nav('World'));await page.getByRole('button',{name:'Stoneveil Range'}).click();
  await page.locator('.v44-nav button').filter({hasText:'Packs'}).click();await expect(page.getByRole('heading',{name:'Stoneveil Range Packs'})).toBeVisible();
  const before=await page.evaluate(()=>({points:s.points,copies:Object.values(s.owned).reduce((n,v)=>n+(Number(v)||0),0)}));
  await page.getByRole('button',{name:'Buy & Open'}).first().click();await expect(page.locator('.pack-modal')).toBeVisible();
  const after=await page.evaluate(()=>({points:s.points,copies:Object.values(s.owned).reduce((n,v)=>n+(Number(v)||0),0)}));
  expect(after.points).toBe(before.points-400);expect(after.copies).toBe(before.copies+3);
});

test('unlocked Region screens reload without runtime errors or legacy image requests',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;s.regionState={highest:4,selected:'wildtrace',milestones:{},discoveries:{}};save()});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
  for(const tab of ['World','Collection','Bank','Packs','Forge']){await page.evaluate(value=>{s.tab=value;save()},tab);await page.reload();expect(await page.evaluate(()=>s.tab)).toBe(tab)}
  expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('Gathering mastery is global while participation follows the activity Region',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;save()});await page.reload();
  const result=await page.evaluate(()=>{
    function clear(id,region){cbRegionSelect(region);s.owned[id]=1;const a=A.find(x=>x.id===id);startIdle(id);s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-5;return settleIdle(false).cycles}
    const mountain=clear('ridge_shale','mountain'),greenwake=clear('greenwake_softstone','greenwake');
    return {mountain,greenwake,mountainXp:s.regionParticipation['Stoneveil Range'].Mining,greenwakeXp:s.regionParticipation.Greenwake.Mining,mastery:s.subsetProgress.Mining};
  });
  expect(result.mountain).toBe(1);expect(result.greenwake).toBe(1);expect(result.mountainXp).toBeGreaterThan(0);expect(result.greenwakeXp).toBeGreaterThan(0);expect(result.mastery).toBe(result.mountainXp+result.greenwakeXp);
});
