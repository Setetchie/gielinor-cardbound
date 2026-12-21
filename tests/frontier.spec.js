const {test,expect}=require('@playwright/test');
const explored=page=>page.evaluate(()=>{s.frontierLog.seen=[0,1,2,3,4,5];save();render()});
const launch=async page=>{
  await page.goto('/Greenwake.html');
  await expect(page.locator('.gw-hero h1')).toHaveText('Greenwake');
};
test('Original saves retain unrecognized Bindings without exposing them in the catalog',async({page})=>{
  await launch(page);
  await page.evaluate(()=>{s.owned.future_binding=3;save()});
  await page.reload();
  expect(await page.evaluate(()=>({count:s.owned.future_binding,visible:!!B.future_binding}))).toEqual({count:3,visible:false});
});
test('Unknown or empty packs cannot spend points',async({page})=>{
  await launch(page);
  const result=await page.evaluate(()=>{
    const before=s.points;
    openPack('nonexistent');
    const saved=packs.Wayfarer.o;packs.Wayfarer.o=[0,0,0,0,100];
    try{openPack('Wayfarer')}finally{packs.Wayfarer.o=saved}
    return [before,s.points];
  });
  expect(result[1]).toBe(result[0]);
});
test('Greenwake launch, catalog and region coverage stay local and error free',async({page})=>{
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().includes('127.0.0.1'))external.push(r.url())});
  await launch(page);
  const routes=page.locator('.gw-places > .gw-place');
  await expect(routes).toHaveCount(3);
  const ids=[];
  for(let i=0;i<3;i++){
    await routes.nth(i).click();
    ids.push(...await page.locator('.gw-open').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('onclick').split("'")[1])));
    await page.getByRole('button',{name:/All routes/}).click();
  }
  expect(ids.sort()).toEqual(await page.evaluate(()=>A.map(a=>a.id).sort()));
  await page.getByRole('button',{name:/Field guide/}).click();
  await expect(page.locator('.gw-book .gw-art')).toHaveCount(203);
  await page.getByRole('button',{name:'Missing',exact:true}).click();
  await expect(page.locator('.gw-book .gw-art')).toHaveCount(191);
  await page.getByRole('button',{name:/Ironbark Tree/}).click();
  await expect(page.locator('.gw-detail')).toContainText('Wayfarer');
  await page.getByRole('button',{name:/Visit Greenwake/}).click();
  await expect(page.locator('.gw-detail')).toContainText('Browse packs');
  await expect(page.locator('.gw-progress')).toContainText('Next at level 15');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
test('Each habitat starts an owned activity, preserves its gate and settles after reload',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-18T20:00:00Z'));
  await launch(page);
  await explored(page);
  for(const [name,id] of [['Woodcutting','greenwake_sapling'],['Mining','softstone_outcrop'],['Fishing','silverfin_shoal'],['Combat','bramble_rat'],['Sailing','greenwake_harbor_deliveries'],['Huntsmanship','hunt_frontier_vermin']]){
    await page.locator('.gw-skills button').filter({hasText:name}).click();
    await page.locator('.gw-open').first().click();
    await page.locator('.gw-detail > button').click();
    expect(await page.evaluate(()=>s.idle.activityId)).toBe(id);
    await page.getByRole('button',{name:/All routes/}).click();
  }
  const before=await page.evaluate(()=>{
    gw.begin('greenwake_coastal_soundings');
    const a=A.find(a=>a.id===s.idle.activityId);
    s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-2;
    save();return [a.id,s.actions,s.points];
  });
  expect(before[0]).toBe('hunt_frontier_vermin');
  await page.reload();
  const after=await page.evaluate(()=>{cbIdleEngine.settle(false);return [s.actions,s.points]});
  expect(after[0]).toBe(before[1]+1);
  expect(after[1]).toBeGreaterThan(before[2]);
});
test('Original pack offers consume the listed price, reveal illustrated cards and persist',async({page})=>{
  await launch(page);
  await page.locator('.v44-nav').getByRole('button',{name:/Packs/}).click();
  const offers=page.locator('.gw-task');
  await expect(offers).toHaveCount(3);
  await expect(offers.last().getByRole('button')).toBeDisabled();
  await offers.first().locator('summary').click();
  await expect(offers.first()).toContainText('Common · 76%');
  await page.getByRole('button',{name:'Open Wayfarer'}).click();
  await page.locator('#packTap').click();
  await expect(page.locator('.reveal-card .gw-art')).toBeVisible();
  for(let i=0;i<3;i++)await page.locator('#packTap').click();
  await expect(page.locator('.result-card')).toHaveCount(3);
  await page.getByText('Add to Bank').click();
  await page.reload();
  expect(await page.evaluate(()=>[s.points,s.packs])).toEqual([2600,1]);
});


test('Exploration stays committed after reload, reveals once and remembers explored locations',async({page})=>{
  const start=Date.parse('2026-12-18T20:00:00Z');
  await page.clock.setFixedTime(start);
  await launch(page);
  await page.evaluate(()=>s.frontierLog.seen=[0]);
  await page.locator('.v44-nav').getByRole('button',{name:/World/}).click();
  await page.getByRole('button',{name:'Location Exploration'}).click();
  await expect(page.getByText('Starshard Vault')).toHaveCount(0);
  await page.getByRole('button',{name:/Cut-stone Descent/}).click();
  await page.getByRole('button',{name:'Begin Exploration'}).click();
  await expect(page.getByRole('button',{name:'Begin Exploration'})).toBeDisabled();
  await page.clock.setFixedTime(start+3600001);
  await page.reload();
  await expect(page.getByText(/Past the midpoint/)).toBeVisible();
  await page.clock.setFixedTime(start+7200001);
  await page.reload();
  await expect(page.locator('.gw-reveal')).toContainText('Starshard Vault');
  await page.getByRole('button',{name:'Record in journal'}).click();
  await page.reload();
  await expect(page.locator('.gw-reveal')).toHaveCount(0);
  await page.locator('.v44-nav').getByRole('button',{name:/World/}).click();
  await page.getByRole('button',{name:'Location Exploration'}).click();
  await expect(page.getByRole('button',{name:/Starshard Vault/})).toBeVisible();
});


test('A saved field loadout can be applied before starting and the prototype save survives',async({page})=>{
  await page.goto('/');
  await page.evaluate(()=>{s.points=54321;save()});
  await launch(page);
  await page.evaluate(()=>{
    s.owned.ashwood_bow=1;
    s.loadoutPresets=[{name:'Forest bow',id:'test',equipment:{...s.equipped,weapon:'ashwood_bow'}}];
    save();
  });
  await page.locator('.gw-skills button').filter({hasText:'Combat'}).click();
  await page.getByRole('button',{name:/Bramble Rat/}).click();
  await page.locator('.gw-kit summary').click();
  await page.getByRole('button',{name:'Equip Forest bow'}).click();
  await expect(page.locator('.gw-kit summary')).toContainText('Ashwood Bow');
  await page.getByRole('button',{name:'Start activity'}).click();
  expect(await page.evaluate(()=>[s.equipped.weapon,s.idle.activityId])).toEqual(['ashwood_bow','bramble_rat']);
  await page.goto('/');
  expect(await page.evaluate(()=>[s.points,!!s.originalModeInitialized])).toEqual([54321,false]);
});

test('Original activity gates agree with route levels and Forge preserves earlier balances once',async({page})=>{
  await launch(page);
  await page.evaluate(()=>{nav('Activity');cbOwnerSkill('Gathering');cbOwnerSubset('Woodcutting')});
  const rows=page.locator('.cb-owner-activity');
  const sapling=rows.filter({hasText:'Greenwake Sapling'});
  await expect(sapling).toContainText('Requires Gathering Level 1');
  await expect(sapling.getByRole('button')).toBeEnabled();
  await expect(rows.filter({hasText:'Ironbark Tree'})).toContainText('Requires Gathering Level 15');
  await page.evaluate(()=>{nav('Forge')});
  await expect(page.locator('body')).toContainText('0 Pristine Fragments');
  await page.evaluate(()=>{s.foilFragments={Common:4,Rare:2};save()});
  for(let pass=0;pass<2;pass++){
    await page.reload();
    await page.evaluate(()=>nav('Forge'));
    await expect(page.locator('body')).toContainText('6 Pristine Fragments');
    expect(await page.evaluate(()=>s.greenwakeLegacyFoilFragments)).toEqual({Common:4,Rare:2});
  }
});

test('Active trials cap pledges at two and keep only Perfect favor on departure',async({page})=>{
  await launch(page);
  await page.evaluate(()=>nav('Ascendants'));
  const domains=page.locator('.gw-book article');
  await expect(domains).toHaveCount(8);
  await explored(page);
  for(let i=0;i<3;i++)await domains.nth(i).getByText('Claim binding').click();
  await page.evaluate(()=>s.gwAscendants.favor[1]=85);
  for(let i=0;i<2;i++)await domains.nth(i).getByText('Pledge').click();
  await expect(domains.nth(2).getByText('Pledge')).toBeDisabled();
  const answers=['Hammer','Hatchet','Chart','Tracks','Pick','Bow','Rod','Journal'];
  const situations=['Tempering a blade','A windfall in the grove','The tide turns','A faint trail','Light in the depths','A distant target','The silver run','A new discovery'];
  for(let i=0;i<2;i++){
    await domains.nth(i).getByText('Play trial').click();
    for(let step=0;step<3;step++){
      const question=await page.locator('.gw-hero h1').innerText();
      await page.getByRole('button',{name:answers[situations.indexOf(question)],exact:true}).click();
    }
    await expect(domains.nth(i)).toContainText(i?'100/100':'15/100');
  }
  page.once('dialog',dialog=>dialog.accept());
  for(let i=0;i<2;i++)await domains.nth(i).getByText('Leave').click();
  await page.reload();
  await page.evaluate(()=>nav('Ascendants'));
  await expect(domains.first()).toContainText('0/100');
  await expect(domains.nth(1)).toContainText('100/100');
  await expect(domains.nth(1)).toContainText('Perfect Foil');
  expect(await page.evaluate(()=>C.length)).toBe(203);
});

test('Bramblefox tracking reaches the existing test pet journal, and routes have no legacy titles',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await launch(page);
  await page.getByRole('button',{name:/Bramblefox trail/}).click();
  page.on('dialog',dialog=>dialog.accept());
  for(const name of ['Track','Stalk','Hunt'])await page.getByRole('button',{name,exact:true}).click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.cbV44Hunt).bramblefox)).toBe('completed');
  await page.getByRole('button',{name:/Pet journal/}).click();
  await expect(page.getByRole('button',{name:'Unlock in Store'})).toBeVisible();
  for(const tab of ['Home','Activity','World','Packs','Collection','Bank','Forge','Pets','Ascendants','Community','Store','Settings']){
    await page.evaluate(t=>nav(t),tab);
    await expect(page.locator('body')).not.toContainText(/Gielinor|RuneScape|Jagex|\bSlayer\b|Woodcraft|Prismatic Essence|undefined|NaN|\[object Object\]/i);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('Illustrated atlas supports direct jumping, drag, discovery and region navigation',async({page})=>{
  await launch(page);
  await page.evaluate(()=>nav('World'));
  await page.evaluate(()=>{s.visitedRegions=[1,2];render()});
  const map=page.locator('.cb-owner-map');
  await expect(map.locator('.gw-pin')).toHaveCount(6);
  await page.getByRole('button',{name:'Coast',exact:true}).click();
  const port=map.getByRole('button',{name:/Glasswater Coast/});
  await expect(port).toBeInViewport({ratio:.9});
  const before=await map.evaluate(el=>[el.scrollLeft,el.scrollTop]);
  const r=await port.boundingBox();
  await page.mouse.move(r.x+15,r.y+20);
  await page.mouse.down();
  await page.mouse.move(r.x+85,r.y+60,{steps:5});
  await page.mouse.up();
  expect(await map.evaluate(el=>[el.scrollLeft,el.scrollTop])).toEqual([before[0]-70,before[1]-40]);
  await map.getByRole('button',{name:/Saltwind Passage/}).click();
  await expect(page.getByRole('button',{name:'Begin Exploration'})).toBeVisible();
  await page.getByRole('button',{name:'Map',exact:true}).click();
  await page.getByRole('button',{name:'Caverns',exact:true}).click();
  await map.getByRole('button',{name:/Oldwatch Depths/}).click();
  await expect(page.locator('.gw-hero')).toContainText('Oldwatch Depths');
  await expect(page.locator('.gw-task').first()).toContainText('Softstone Outcrop');
});

test('Original test trade shows Greenwake gear, preserves inventory and isolates prototype offers',async({page})=>{
  await launch(page);
  const before=await page.evaluate(()=>{
    localStorage.cbV44Social=JSON.stringify({offers:[]});
    nav('Community');return JSON.stringify(s.owned);
  });
  await page.getByRole('button',{name:'Requests',exact:true}).click();
  const offer=page.locator('.cb-trade-detail').first();
  await offer.locator('summary').click();
  await expect(offer.locator('ul').first()).toContainText('1 × Field Blade (Standard)');
  await expect(offer.locator('ul').last()).toContainText('1 × Ashwood Bow (Standard)');
  await offer.getByRole('button',{name:'Counter'}).click();
  expect(await page.evaluate(()=>JSON.stringify(s.owned))).toBe(before);
  expect(await page.evaluate(()=>JSON.parse(localStorage.cbV44Social).offers)).toEqual([]);
});

test('Waystone public entry opens the original world and touch guide',async({browser,baseURL})=>{
  const page=await browser.newPage({viewport:{width:360,height:780},hasTouch:true,serviceWorkers:'block'});
  try{
    await page.route('https://setetchie.github.io/gielinor-cardbound/**',async route=>{
      const file=new URL(route.request().url()).pathname.split('/').pop()||'index.html';
      const response=await page.request.get(baseURL+'/'+file);
      await route.fulfill({response});
    });
    await page.goto('https://setetchie.github.io/gielinor-cardbound/');
    await expect(page.locator('.gw-tour').first()).toContainText('Individual test');
    await page.getByRole('button',{name:/How to play/}).tap();
    const guide=page.getByRole('dialog');
    await expect(guide).toBeVisible();
    await guide.getByText(/Open a pack and equip gear/).tap();
    await expect(guide.getByText(/Wayfarer pool/)).toBeVisible();
    await guide.getByRole('button',{name:'Close guide'}).tap();
    await expect(guide).toBeHidden();
    await expect(page.locator('.gw-hero h1')).toHaveText('Greenwake');
  }finally{await page.close()}
});

test('Regional packs expand without leaking locked cards and cover every activity',async({page})=>{
 await launch(page);
 const result=await page.evaluate(()=>{
   const before=regional.pool(0);
   const locked=regional.pool(1).length===0&&!before.some(c=>c.route!==0);
   s.frontierLog.seen.push(0);gw.visit(1);
   const mine=regional.pool(0).some(c=>c.specialty==='Mining')&&!regional.pool(0).some(c=>c.route===2);
   s.frontierLog.seen.push(1);gw.visit(2);
   const pools=regional.names.map((_,i)=>regional.pool(i));
   const ids=new Set(pools.flat().map(c=>c.id));
   return {locked,mine,unique:ids.size,actions:A.length,
     bad:A.filter(a=>![a.id,...(a.reqCards||[])].every(id=>ids.has(id))).map(a=>a.id),
     leaks:pools.some((p,i)=>p.some(c=>!c.global&&c.route!==i)),
     empty:pools.some(p=>Object.values(packs).some(pack=>pack.o.some((weight,i)=>weight&&!p.some(c=>c.rarity===R[i])))),
     slots:pools.map((p,i)=>['Melee','Ranged','Magic'].map(style=>new Set(p.filter(c=>!c.global&&c.combatStyle===style).map(c=>c.slot)).size))};
 });
 expect(result).toEqual({locked:true,mine:true,unique:203,actions:55,bad:[],leaks:false,empty:false,slots:Array(3).fill([8,8,8])});
 await page.reload();
 expect(await page.evaluate(()=>regional.visited(1)&&regional.visited(2))).toBe(true);
 await page.evaluate(()=>nav('Packs'));
 await page.getByRole('button',{name:'Oldwatch Depths',exact:true}).click();
 await expect(page.locator('.gw-task').first()).toContainText('Slatewarden Sword');
 await expect(page.locator('.gw-task').first()).not.toContainText('Briarguard Sword');
});
test('Shred protects both variants, supports cancellation and persists yields',async({page})=>{
 await launch(page);
 await page.evaluate(()=>{s.owned.field_blade=5;s.foils={field_blade:2};save();nav('Collection')});
 await page.getByRole('button',{name:'Shred duplicates',exact:true}).first().click();
 const d=page.getByRole('dialog');
 await d.getByText('Shred 1',{exact:true}).click();
 await d.getByText('Cancel',{exact:true}).click();
 expect(await page.evaluate(()=>s.owned.field_blade)).toBe(5);
 for(const variant of ['Standard','Foil']){
   await d.getByText(variant,{exact:true}).click();
   await d.getByText(/Review all filtered/).click();
   await d.getByText('Confirm shred').click();
 }
 await page.reload();
 expect(await page.evaluate(()=>[s.owned.field_blade,s.foils.field_blade,s.fragments.universal,s.foilFragments,s.equipped.weapon])).toEqual([2,1,2,1,'field_blade']);
});
test('Regional and universal bonuses apply only to matching work',async({page})=>{
 await launch(page);
 const totals=await page.evaluate(()=>{
   const a=A.find(x=>x.id==='greenwake_sapling'),m=A.find(x=>x.id==='softstone_outcrop');
   const before=[rewardFor(a),rewardFor(m)];
   s.owned.canopy_forester_cap=1;equip('canopy_forester_cap');
   const gain=[rewardFor(a)-before[0],rewardFor(m)-before[1]];
   s.owned.briarguard_sword=1;equip('briarguard_sword');
   return [...gain,...['bramble_rat','shardcrawler','cave_mite'].map(id=>regional.bonus(A.find(a=>a.id===id)))];
 });
 expect(totals).toEqual([3,0,1,0,1]);
});

test('Regional purchases, binding requirements and idle rewards use the live rules',async({page})=>{
 await launch(page);
 const check=await page.evaluate(()=>{
   const failures=[];
   s.frontierLog.seen=[0,1,2,3,4,5];s.points=200000;
   for(const i of [0,1,2]){
     regional.visit(i);regional.choose(i);
     const ids=new Set(regional.pool(i).map(c=>c.id));
     for(const [name,p] of Object.entries(packs)){
       const points=s.points,before={...s.owned};
       openPack(name);
       const added=C.filter(c=>s.owned[c.id]>before[c.id]);
       if(points-s.points!==p.cost||added.some(c=>!ids.has(c.id))||
         added.reduce((n,c)=>n+s.owned[c.id]-before[c.id],0)!==p.n)failures.push([i,name]);
       document.querySelector('.pack-modal')?.remove();
     }
   }
   const contract=B.night_pursuit;
   s.owned[contract.id]=1;s.owned.dusk_stag=0;s.skills.Slayer=50;
   gw.begin(contract.id);
   if(s.idle.activityId===contract.id)failures.push('missing dependency');
   s.owned.dusk_stag=1;gw.begin(contract.id);
   if(s.idle.activityId!==contract.id)failures.push('unlocked contract');
   s.owned.canopy_forester_cap=1;equip('canopy_forester_cap');
   gw.begin('greenwake_sapling');
   const a=B.greenwake_sapling,prev=s.points,x=s.xp.Gathering||0;
   s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-10;
   cbIdleEngine.settle(false);
   if(s.points-prev!==rewardFor(a)||s.xp.Gathering-x!==cbCombat.encounterXP(a))failures.push('payout');
   return failures;
 });
 expect(check).toEqual([]);
});

test('Fog clears along six connected paths and gates all eight Ascendants',async({page})=>{
 await launch(page);
 await page.evaluate(()=>{gw.visit(1);regional.visit(2);gw.begin('softstone_outcrop');gwOath.claim(0);gwOath.swap(0);nav('World');cbOwnerWorld('map')});
 expect(await page.evaluate(()=>[regional.pool(1).length,regional.pool(2).length,s.gwAscendants.cards.length,s.gwAscendants.active.length,s.idle?.activityId==='softstone_outcrop'])).toEqual([0,0,0,0,false]);
 await expect(page.locator('.gw-cloud.dense')).toHaveCount(5);
 await expect(page.locator('.gw-cloud.thin')).toHaveCount(1);
 for(let i=0;i<6;i++){
   expect(await page.evaluate(i=>{
     const route=i%3,reqLevel=i<3?15:30;
     return regional.gate({route,reqLevel});
   },i)).toBe(i);
   await page.evaluate(i=>{gw.preview(i);gw.explore();if(s.frontierLog.trip?.id!==i)throw Error('wrong trail');s.frontierLog.trip.end=Date.now()-1;save()},i);
   await page.reload();
   await expect(page.locator('.gw-reveal')).toHaveCount(1);
   await page.evaluate(()=>{gw.acknowledge();nav('World');cbOwnerWorld('map')});
   await expect(page.locator('.gw-cloud.dense,.gw-cloud.thin')).toHaveCount(5-i);
   expect(await page.evaluate(i=>regional.gate({route:i%3,reqLevel:i<3?15:30}),i)).toBeNull();
   expect(await page.evaluate(()=>regional.names.map((_,j)=>!!regional.pool(j).length))).toEqual([true,true,i>=1]);
 }
 expect(await page.evaluate(()=>{for(let i=0;i<8;i++){gwOath.claim(i);gwOath.claim(i)}return s.gwAscendants.cards.length})).toBe(8);
});
test('Bank Foil choice and exact preset restore change combat power once',async({page})=>{
 await launch(page);
 await page.evaluate(()=>{s.owned.ashwood_bow=2;s.foils.ashwood_bow=1;nav('Bank');cbOwnerGear('ashwood_bow')});
 await page.getByRole('button',{name:/Equip Standard/}).click();
 const damage=()=>page.evaluate(()=>rewardFor({kind:'Combat',hp:96000}));
 const standard=await damage();
 await page.evaluate(()=>cbOwnerGear('ashwood_bow'));
 await page.getByRole('button',{name:/Equip Foil/}).click();
 expect((await damage())-standard).toBeCloseTo(await page.evaluate(()=>5*B.ashwood_bow.power),0);
 page.once('dialog',d=>d.accept('Shimmer'));
 await page.evaluate(()=>{cbSaveLoadoutPreset();equip('ashwood_bow',false)});
 await page.reload();
 expect(await damage()).toBe(standard);
 expect(await page.evaluate(()=>{cbEquipLoadoutPreset(s.loadoutPresets[0].id);return s.equippedFoil.weapon})).toBe(true);
 await page.evaluate(()=>{s.owned.ashwood_bow=1;cbOwnerGear('ashwood_bow')});
 await expect(page.getByRole('button',{name:/Equip Standard/})).toHaveCount(0);
});


test('Each expedition oath caps favor, retains its Foil and survives reload',async({page})=>{
 await launch(page);
 await explored(page);
 await page.evaluate(()=>{
   const t=s.gwAscendants;
   const random=Math.random;
   try{
     Math.random=()=>.999;
     for(let i=0;i<8;i++){
       gwOath.claim(i);gwOath.swap(i);
       t.favor[i]=95;
       gwOath.start(i);
       for(const j of [0,1,2])gwOath.answer(j);
       gwOath.swap(i);
     }
   }finally{Math.random=random}
 });
 await page.reload();
 const state=await page.evaluate(()=>s.gwAscendants);
 expect(state.active).toEqual([]);
 expect(state.perfect).toEqual([0,1,2,3,4,5,6,7]);
 expect(Object.values(state.favor)).toEqual(Array(8).fill(100));
});

