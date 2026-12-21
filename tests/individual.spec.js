const {test,expect}=require('@playwright/test');
async function start(page){
 await page.goto('/Individual-Test.html');
 await expect(page.locator('.gw-tour').first()).toContainText('Individual test');
}
test('Owner storage, compact layout and accelerated exploration are isolated',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/Greenwake.html');await expect(page.locator('.gw-hero h1')).toHaveText('Greenwake');
 await page.evaluate(()=>{s.points=417;save()});
 await start(page);
 expect(await page.evaluate(()=>s.points)).toBe(3000);
 await page.evaluate(()=>{cbV44Buy('petExpansion');gw.seek(0);gw.explore()});
 expect(await page.evaluate(()=>s.frontierLog.trip.end-Date.now())).toBeLessThanOrEqual(120000);
 for(const tab of ['Forge','Pets','Collection','Bank','Ascendants','World']){
   await page.evaluate(t=>nav(t),tab);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tab).toBe(true);
 }
 await page.goto('/Greenwake.html');await expect(page.locator('.gw-hero h1')).toHaveText('Greenwake');
 expect(await page.evaluate(()=>[s.points,s.frontierLog.trip,localStorage.cbV44Store])).toEqual([417,null,undefined]);
 expect(errors).toEqual([]);
});
test('Forge debits once, protects locked pools, creates Standards and adds a Foil',async({page})=>{
 await start(page);
 await page.evaluate(()=>nav('Forge'));
 const review=page.getByRole('button',{name:'Review Forge'});
 await expect(review).toBeDisabled();
 await page.evaluate(()=>{s.fragments.Common=1;s.fragments.universal=2;render()});
 await review.click();
 await page.getByText('Cancel',{exact:true}).click();
 expect(await page.evaluate(()=>s.fragments.universal)).toBe(2);
 await review.click();
 await page.getByRole('button',{name:'Confirm Forge'}).click();
 await expect(page.locator('#packTap')).toBeVisible();
 await page.locator('#packTap').click();
 expect(await page.evaluate(()=>{gwForge.confirm(2);return [s.fragments.Common,s.fragments.universal,C.filter(c=>own(c.id)).length]})).toEqual([0,0,13]);
 await page.evaluate(()=>{document.querySelector('.pack-modal').remove();cbV44Buy('star');gwForge.select('mode',1)});
 const select=page.getByRole('combobox',{name:'Binding',exact:true});
 const id=await select.locator('option').nth(1).getAttribute('value');
 await select.selectOption(id);
 await review.click();
 await page.getByText('Confirm Forge').click();
 expect(await page.evaluate(id=>[own(id),foilCount(id),B[id].route,JSON.parse(localStorage.cbV44Store).starFragments],id)).toEqual([1,0,0,0]);
 await page.evaluate(()=>{document.querySelector('.pack-modal').remove();s.foilFragments=1;gwForge.select('mode',2)});
 await select.selectOption(id);await review.click();
 await page.getByText('Confirm Forge').click();
 await page.reload();
 expect(await page.evaluate(id=>[own(id),foilCount(id),s.foilFragments],id)).toEqual([2,1,0]);
});
test('Companions earn bond from actual cycles and keep individual equipment',async({page})=>{
 await start(page);
 const result=await page.evaluate(()=>{
   const a=B.greenwake_sapling;
   gwPets.train(a,20);
   if(s.gwTeam.progress[1])throw Error('locked');
   cbV44Buy('petExpansion');gw.begin(a.id);
   const run=n=>{s.idle.lastTick=Date.now()-cycleSeconds(a)*1000*n-5;cbIdleEngine.settle(false)};
   run(20);const p=rewardFor(a),x=cbCombat.encounterXP(a),t=cycleSeconds(a);
   gwPets.equip(1);gwPets.toggle(0);
   const first=rewardFor(a)-p;
   run(100);for(let i=0;i<3;i++)gwPets.toggle(i);
   const gains=[first,rewardFor(a)-p,cbCombat.encounterXP(a)-x,cycleSeconds(a)/t];
   for(const kind of ['Mining','Fishing','Sailing','Combat'])gwPets.train({kind},20);
   gwPets.equip(2);gains.push(rewardFor(a)-p);gwPets.equip(1);nav('Pets');
   return gains;
 });
 expect(result).toEqual([1,3,1,.95,0]);
 await page.reload();await expect(page.getByText('Mosswing · Active',{exact:false})).toBeVisible();
 await expect(page.getByText(/Remove · Collar/)).toBeVisible();
});
test('Eight pledges give only their matching activity a capped bonus',async({page})=>{
 await start(page);
 const result=await page.evaluate(()=>{
   const t=s.gwAscendants;
   return ['Melee','Woodcutting','Sailing','Slayer','Mining','Ranged','Fishing','Magic'].map((skill,i)=>{
     const combat=['Melee','Ranged','Magic'].includes(skill);
     if(combat)s.equipped.weapon=C.find(c=>c.slot==='weapon'&&c.combatStyle===skill).id;
     const a=A.find(c=>c.kind===(combat?'Combat':skill));
     t.active=[];const base=rewardFor(a);
     t.active=[i];t.favor[i]=100;
     return [rewardFor(a)-base,gwFavor({kind:'Other'})];
   });
 });
 expect(result).toEqual(Array(8).fill([4,null]));
});

test('Small phone touch path can tap, cancel and navigate without spending',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,viewport:{width:360,height:780},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 try{
   const p=await context.newPage();await start(p);
   await p.locator('.gw-skills button').filter({hasText:'Forge'}).tap();
   await p.getByRole('button',{name:'Shred duplicates',exact:true}).tap();
   await p.getByRole('button',{name:'Close',exact:true}).tap();
   await expect(p.getByText('Review Forge')).toBeDisabled();
   expect(await p.evaluate(()=>s.points)).toBe(3000);
 }finally{await context.close()}
});
