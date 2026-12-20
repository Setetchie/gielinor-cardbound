const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.goto('/progression/index.html'); });

test('pack pulls record foil and standard copies separately', async ({ page }) => {
  const result = await page.evaluate(() => {
    const pack=packs.Wayfarer;pack.n=1;pack.o=[100,0,0,0,0];s.points=100000;
    const originalRandom=Math.random, originalOpening=showPackOpening;
    let pulled=[];showPackOpening=(name,cards)=>pulled.push(cards[0]);
    const roll=sequence=>{let i=0;Math.random=()=>sequence[i++]??0.5;openPack('Wayfarer')};
    const first=C.find(c=>c.rarity==='Common'&&cbPackEligible(c,pack));s.owned[first.id]=0;s.foils[first.id]=0;
    try{roll([0,0,0]);roll([0,0,0.5]);return {id:first.id,total:own(first.id),standard:cbStandardCount(first.id),foil:foilCount(first.id),pulls:pulled.map(c=>({id:c.id,foil:c.foil,count:c.count,foilCount:c.foilCount,newCard:c.newCard,newFoil:c.newFoil}))}}
    finally{Math.random=originalRandom;showPackOpening=originalOpening}
  });
  expect(result.total).toBe(2);expect(result.standard).toBe(1);expect(result.foil).toBe(1);
  expect(result.pulls).toEqual([{id:result.id,foil:true,count:0,foilCount:1,newCard:false,newFoil:true},{id:result.id,foil:false,count:1,foilCount:1,newCard:true,newFoil:false}]);
});

test('a foil-only activity unlocks its regular action and displays separate ownership', async ({ page }) => {
  await page.evaluate(()=>{s.owned.trail_waystone_track=1;s.foils.trail_waystone_track=1;save();render();cbV44Card('trail_waystone_track')});
  const modal=page.locator('.v44-modal-wrap').last();await expect(modal).toContainText('Standard');await expect(modal).toContainText('Foil');
  const result=await page.evaluate(()=>{startIdle('trail_waystone_track');save();return {id:s.idle.activityId,normal:cbStandardCount('trail_waystone_track'),foil:foilCount('trail_waystone_track')}});
  expect(result).toEqual({id:'trail_waystone_track',normal:0,foil:1});
  await page.reload();expect(await page.evaluate(()=>({id:s.idle.activityId,normal:cbStandardCount('trail_waystone_track'),foil:foilCount('trail_waystone_track')}))).toEqual(result);
});

test('foil gear is selectable and provides the existing small power bonus', async ({ page }) => {
  await page.evaluate(()=>{s.owned.field_blade=2;s.foils.field_blade=1;cbOwnerGear('field_blade')});
  await page.getByRole('button',{name:'Equip foil (+5% gear power)'}).click();
  const result=await page.evaluate(()=>{B.field_blade.power=200;const enemy=A.find(a=>a.id==='warden_of_oldwatch');const boosted=rewardFor(enemy);s.equippedFoil.weapon=false;const normal=rewardFor(enemy);return {boosted,normal}});
  expect(result.boosted).toBeGreaterThan(result.normal);
});

test('a foil activity gets the small test benefit without changing its action', async ({ page }) => {
  const result=await page.evaluate(()=>{
    const a=A.find(x=>x.id==='greenwake_sapling');
    function sample(foil){s.foils[a.id]=foil?1:0;s.owned[a.id]=foil?2:1;s.subsetProgress.Woodcutting=0;const before=s.points;s.idle={activityId:a.id,lastTick:Date.now()-cycleSeconds(a)*1000-5,totalPoints:0};const settled=settleIdle(false);return {points:s.points-before,xp:s.subsetProgress.Woodcutting,cycles:settled.cycles,id:s.idle.activityId}}
    return {normal:sample(false),foil:sample(true)};
  });
  expect(result.foil.id).toBe(result.normal.id);expect(result.foil.cycles).toBe(1);
  expect(result.foil.points).toBeCloseTo(result.normal.points*1.05);expect(result.foil.xp).toBeCloseTo(result.normal.xp*1.05);
});

test('duplicate operations preserve one copy of each variant and total ownership', async ({ page }) => {
  const result=await page.evaluate(()=>{const id='field_blade';s.owned[id]=4;s.foils[id]=2;shredAllDuplicates();const standard=cbStandardCount(id);shredFoilDuplicate(id);return {standard,foil:foilCount(id),total:own(id),fragments:s.foilFragments}});
  expect(result).toEqual({standard:1,foil:1,total:2,fragments:1});
});

test('older saves retain foil ownership when their recorded total is too low', async ({ page }) => {
  await page.evaluate(()=>{s.owned.field_blade=0;s.foils.field_blade=1;save()});
  await page.reload();
  expect(await page.evaluate(()=>({total:own('field_blade'),standard:cbStandardCount('field_blade'),foil:foilCount('field_blade')}))).toEqual({total:1,standard:0,foil:1});
});
