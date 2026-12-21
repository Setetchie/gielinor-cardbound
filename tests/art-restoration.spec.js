const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.goto('/progression/index.html')});

test('illustrated Home uses the existing landscape and keeps the test boost',async({page})=>{
  await expect(page.locator('.cb-restored-hero')).toBeVisible();
  await expect(page.getByRole('button',{name:'10× XP and Pack Points: Off'})).toBeVisible();
  const result=await page.evaluate(()=>({hero:getComputedStyle(document.querySelector('.cb-restored-hero')).backgroundImage,skill:getComputedStyle(document.querySelector(".cb-owner-skill[onclick*=\"Gathering\"]>span:first-child")).backgroundImage,routes:document.querySelectorAll('.cb-restored-route').length}));
  expect(result.hero).toContain('/landscapes.png');expect(result.skill).toContain('/landscapes.png');expect(result.routes).toBe(4);
});

test('established cards show their original equipment, creature and activity artwork',async({page})=>{
  await page.evaluate(()=>{nav('Collection');cbOwnerCodex('cards')});
  for(const [name,sheet] of [['Field Blade','gear'],['Bramble Rat','creatures'],['Greenwake Sapling','resources']]){
    const art=page.locator('.cb-approved-icon').filter({has:page.locator(`[data-sheet="${sheet}"]`)}).filter({hasNot:page.locator('.cb-approved-placeholder')}).filter({visible:true});
    const card=page.getByRole('button',{name:new RegExp(name)}).first();await expect(card.locator(`.cb-approved-art[data-sheet="${sheet}"]`)).toBeVisible();
    await expect(card.locator('.cb-approved-icon')).toHaveAttribute('data-art-kind','established');expect(await art.count()).toBeGreaterThan(0);
  }
  const placeholder=page.getByRole('button',{name:/Thornshell Matriarch/}).first().locator('.cb-approved-icon');
  await expect(placeholder).toHaveAttribute('data-art-kind','shared');await expect(placeholder).toHaveAttribute('aria-label',/artwork pending/);
});

test('World displays the original atlas without changing saved progression',async({page})=>{
  await page.evaluate(()=>{s.points=12345;s.greenwakeWorld.waystone=true;save();nav('World')});
  const atlas=page.getByRole('img',{name:'Illustrated Greenwake frontier overview'});await expect(atlas).toBeVisible();
  expect(await atlas.evaluate(img=>({loaded:img.complete&&img.naturalWidth>0,source:img.currentSrc}))).toMatchObject({loaded:true,source:expect.stringContaining('/atlas.png')});
  await page.reload();expect(await page.evaluate(()=>({points:s.points,waystone:s.greenwakeWorld.waystone,rank:cbRegionState.highest}))).toEqual({points:12345,waystone:true,rank:1});
  await expect(page.getByRole('img',{name:'Illustrated Greenwake frontier overview'})).toBeVisible();
});

test('Pack reveals and equipment views use the same established card art',async({page})=>{
  await page.evaluate(()=>{nav('Bank');cbOwnerGear('field_blade')});
  const gear=page.locator('.v44-modal-wrap').last().locator('.cb-approved-art');await expect(gear).toHaveAttribute('data-sheet','gear');
  await page.evaluate(()=>{document.querySelector('.v44-modal-wrap').remove();nav('Packs');const old=Math.random;Math.random=()=>0;try{openPack('Wayfarer')}finally{Math.random=old}});
  await expect(page.locator('.pack-modal .cb-approved-art').first()).toHaveAttribute('data-sheet','gear');
});

test('previously illustrated resource families retain their existing images after unlocking',async({page})=>{
  await page.evaluate(()=>{s.greenwakeWorld.warden=true;s.regionState={highest:3,selected:'coast',milestones:{},discoveries:{}};save()});await page.reload();
  const result=await page.evaluate(()=>['greenwake_softstone','ridge_ironvein','greenwake_gloam_seam','coast_silverfin','greenwake_reedscale','greenwake_glasswater_eel','coast_tideglass'].map(id=>{const container=document.createElement('div');container.innerHTML=cardImage(B[id]);const icon=container.firstElementChild;return {id,kind:icon.dataset.artKind,sheet:icon.querySelector('.cb-approved-art').dataset.sheet}}));
  expect(result).toHaveLength(7);expect(result.every(x=>x.kind==='established'&&x.sheet==='resources')).toBe(true);
});
