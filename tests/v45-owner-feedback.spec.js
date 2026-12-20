const { test, expect } = require('@playwright/test');

const nav=(page,name)=>page.locator('.v44-nav').getByRole('button',{name});

test.beforeEach(async ({page})=>{
  await page.goto('/');
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
  await page.reload();
});

test('v45 metadata and sticky status/nav chrome are ordered',async({page})=>{
  await expect(page.locator('#cardbound-build-stamp')).toContainText('v45');
  await expect(page.locator('.top')).toHaveCSS('position','sticky');
  await expect(page.locator('.v44-nav')).toHaveCSS('position','sticky');
  const boxes=await page.evaluate(()=>{const a=document.querySelector('.top').getBoundingClientRect(),b=document.querySelector('.v44-nav').getBoundingClientRect();return {topBottom:a.bottom,navTop:b.top}});
  expect(boxes.navTop).toBeGreaterThanOrEqual(boxes.topBottom-1);
});

test('navigation retains horizontal scroll and browser back restores page',async({page})=>{
  await page.locator('.v44-nav-scroll').evaluate(el=>el.scrollLeft=el.scrollWidth);
  const before=await page.locator('.v44-nav-scroll').evaluate(el=>el.scrollLeft);
  await nav(page,/Settings/).click();
  expect(await page.locator('.v44-nav-scroll').evaluate(el=>el.scrollLeft)).toBeGreaterThanOrEqual(before-2);
  await nav(page,/Bank/).click();
  await page.goBack();
  await expect(page.getByRole('heading',{name:'Settings & Developer Tools'})).toBeVisible();
});

test('Home starts with account summary, skills and quick access',async({page})=>{
  await expect(page.getByText('Cards collected')).toBeVisible();
  await expect(page.getByText('Current Region')).toBeVisible();
  await expect(page.getByRole('heading',{name:'General Skill Levels'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Quick Access'})).toBeVisible();
});

test('Gathering owns Home XP and each mastery opens its own activities',async({page})=>{
  await page.evaluate(()=>{xp('Woodcutting',40);xp('Mining',7);render()});
  const skills=page.locator('.cb-owner-skill-list');
  await expect(skills.locator('button b:first-child')).toHaveText(['Combat','Gathering','Travel','Huntsmanship']);
  const parent=skills.getByRole('button',{name:/Gathering/});
  const stats=await page.evaluate(()=>({level:s.skills.Gathering,xp:s.xp.Gathering,mastery:{...s.subsetProgress}}));
  await expect(parent).toContainText('Lv '+stats.level);
  await expect(parent).toContainText(stats.xp+' / ');
  await parent.click();
  for(const sub of ['Woodcutting','Mining','Fishing']){
    const row=page.locator('.cb-owner-subset').filter({hasText:sub});
    await expect(row).toContainText('Mastery '+stats.mastery[sub]);
    await row.click();
    await expect(page.getByRole('heading',{name:sub+' Activities'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Gathering • Level '+stats.level})).toBeVisible();
    await expect(page.locator('.cb-owner-req').first()).toContainText('Requires Gathering Level');
    await page.getByRole('button',{name:/Back to Gathering/}).click();
  }
  await page.getByRole('button',{name:/Back to Skills/}).click();
  await expect(page.locator('.cb-owner-skill-list')).not.toContainText(/Woodcutting|Mining|Fishing/);
});

test('Activities use four groups and skill/subset progression context',async({page})=>{
  await nav(page,/Activities/).click();
  for(const name of ['Combat','Skilling','Raids','Exploration']) await expect(page.getByRole('button',{name:new RegExp(name)})).toBeVisible();
  await page.getByRole('button',{name:/Skilling/}).click();
  await page.getByRole('button',{name:/Travel/}).click();
  await expect(page.getByText(/Travel • Level/)).toBeVisible();
  for(const name of ['Trails','Caravans','Sailing']) await expect(page.getByRole('button',{name:new RegExp(name)})).toBeVisible();
});

test('activity requirements remain visible, sort low-to-high and filters work',async({page})=>{
  await nav(page,/Activities/).click();
  await page.getByRole('button',{name:/Skilling/}).click();
  await page.getByRole('button',{name:/Gathering/}).click();
  await page.getByRole('button',{name:/Woodcutting/}).click();
  const reqs=await page.locator('.cb-owner-req').allTextContents();
  expect(reqs.length).toBeGreaterThan(0);
  const levels=reqs.map(x=>Number(x.match(/Level (\d+)/)?.[1]||0));
  expect(levels).toEqual([...levels].sort((a,b)=>a-b));
  await page.locator('#cb-owner-availability').selectOption({label:'Locked'});
  await expect(page.locator('#cb-owner-activity-list .cb-owner-activity:not(.locked):visible')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Once'})).toHaveCount(0);
});

test('World map exposes three fog states and committed Exploration cannot stop',async({page})=>{
  await nav(page,/World/).click();
  await expect(page.locator('.cb-owner-location.start')).toBeVisible();
  await expect(page.locator('.cb-owner-location.discovered')).toBeVisible();
  await expect(page.locator('.cb-owner-location.unknown')).toBeVisible();
  await page.locator('.cb-owner-location.discovered').click();
  await page.getByRole('button',{name:/Begin Exploration/}).click();
  await expect(page.getByText(/Committed Exploration cannot be stopped/)).toBeVisible();
  await expect(page.getByRole('button',{name:/Stop/})).toHaveCount(0);
});

test('Raid idle bar exposes token-consuming stop confirmation',async({page})=>{
  await nav(page,/Activities/).click();
  await page.getByRole('button',{name:/Raids/}).click();
  await page.getByRole('button',{name:/Start Raid/}).first().click();
  await expect(page.getByText(/ACTIVE RAID/)).toBeVisible();
  page.once('dialog',async d=>{expect(d.message()).toContain('not refunded');await d.dismiss()});
  await page.getByRole('button',{name:'Stop Raid'}).click();
  await expect(page.getByText(/ACTIVE RAID/)).toBeVisible();
});

test('Codex has extended filters, names, counters and backdrop-close detail',async({page})=>{
  await nav(page,/Codex/).click();
  await page.getByRole('button',{name:/Card Collection/}).click();
  for(const label of ['Equipment slot','Associated Activity','Region']) await expect(page.getByRole('combobox',{name:label})).toBeVisible();
  const tile=page.locator('.v44-cardtile').first();
  await expect(tile.locator('.cb-owner-card-name')).not.toBeEmpty();
  await expect(tile.locator('.cb-owner-count.standard')).toBeVisible();
  await expect(tile.locator('.cb-owner-count.foil')).toBeVisible();
  await tile.click();
  await expect(page.locator('.v44-modal')).toBeVisible();
  await page.mouse.click(10,10);
  await expect(page.locator('.v44-modal')).toHaveCount(0);
});

test('Bank equipment and saved Loadouts do not create horizontal overflow',async({page})=>{
  await nav(page,/Bank/).click();
  await expect(page.getByRole('heading',{name:'Equipped'})).toBeVisible();
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  page.on('dialog',async d=>{if(d.type()==='prompt')await d.accept(d.message().includes('category')?'Combat':'Boss Loadout');else await d.accept()});
  await page.locator('section').filter({has:page.getByRole('heading',{name:'Saved Loadouts'})}).getByRole('button',{name:/Save Current/}).click();
  await expect(page.getByRole('article').getByText('Boss Loadout')).toBeVisible();
  await expect(page.getByText('Combat',{exact:true})).toBeVisible();
});

test('Pets retain purchase gate then separate Active, Owned and equipment storage',async({page})=>{
  await nav(page,/Pets/).click();
  await page.getByRole('button',{name:/Unlock in Store/}).click();
  await page.locator('.v44-product.selected').getByRole('button',{name:/Test Purchase/}).click();
  await page.evaluate(()=>localStorage.setItem('cbV44Pet',JSON.stringify({owned:true,equipped:false,collar:false,harness:false,boots:false})));
  await nav(page,/Pets/).click();
  await expect(page.getByRole('heading',{name:'Active Pet'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Owned Pets'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Pet Equipment Storage'})).toBeVisible();
  await page.getByRole('button',{name:/Bramblefox Cub/}).click();
  await expect(page.getByRole('button',{name:'Unequip'})).toBeVisible();
});

test('Community uses expandable friends, request lifecycle, showcase and trade builder',async({page})=>{
  await nav(page,/Community/).click();
  await page.locator('.cb-owner-friend-row summary').click();
  await page.getByRole('button',{name:'Send Friend Request'}).click();
  await page.getByRole('button',{name:'Requests'}).click();
  await expect(page.getByText(/Outgoing Friend Request/)).toBeVisible();
  await expect(page.getByText(/Awaiting friend's response/)).toBeVisible();
  await page.getByRole('button',{name:'Showcase'}).click();
  await expect(page.getByText('Selected Achievements')).toBeVisible();
  await expect(page.getByText('Showcased Loadout')).toBeVisible();
  await page.getByRole('button',{name:'Trading'}).click();
  await page.getByRole('button',{name:/New Trade Offer/}).click();
  await expect(page.getByRole('heading',{name:'New Trade Offer'})).toBeVisible();
  await expect(page.getByText(/Friend-authorized/)).toBeVisible();
});

test('Forge is present in primary navigation and renders controls',async({page})=>{
  await nav(page,/Forge/).click();
  await expect(page.getByText(/Forge/i).first()).toBeVisible();
  await expect(page.getByText('Forge controls unavailable.')).toHaveCount(0);
});

test('Combat opens one encounter list with passive mastery values and filters',async({page})=>{
  await nav(page,/Activities/).click();
  await page.getByRole('button',{name:/Combat/}).click();
  const mastery=page.locator('.cb-mastery-list');
  await expect(mastery.locator('dt')).toHaveText([/Melee/,/Ranged/,/Magic/]);
  await expect(mastery.locator('button,a,[onclick],[role=button]')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:/Combat • Level 1/})).toBeVisible();
  await expect(page.locator('.cb-encounters')).not.toContainText('NaN');
  const rows=page.locator('.cb-encounters .cb-owner-activity');
  await expect(rows).toHaveCount(await page.evaluate(()=>A.filter(a=>a.kind==='Combat').length));
  await page.getByPlaceholder('Search encounters').fill('goblin');
  await expect(rows.filter({hasText:'Goblin'}).first()).toBeVisible();
  await page.getByPlaceholder('Search encounters').fill('zzzz-no-results');
  await expect(page.locator('#cb-empty-filter')).toBeVisible();
  await page.getByPlaceholder('Search encounters').clear();
  await page.locator('#cb-owner-availability').selectOption({label:'Locked'});
  await expect(page.locator('.cb-encounters button:enabled:visible')).toHaveCount(0);
  await page.getByRole('button',{name:/Back to Activity Groups/}).click();
  await expect(page.getByRole('button',{name:/Skilling/})).toBeVisible();
});

test('Combat gives the parent and only the equipped mastery XP when switching loadouts',async({page})=>{
  await page.evaluate(()=>{
    s.owned.staff_fire=1;s.owned.oak_shortbow=1;s.skills.Ranged=5;
    s.loadoutPresets=[{id:'bow',name:'Bow',equipment:{weapon:'oak_shortbow'}}];
    equip('bronze_sword');
  });
  await page.locator('.cb-owner-skill-list').getByRole('button',{name:/Combat/}).click();
  await expect(page.locator('.cb-current-style')).toHaveText('Melee active');
  await page.locator('.cb-owner-activity').filter({hasText:'Goblin'}).first().getByRole('button').click();
  const actual=await page.evaluate(()=>{
    const a=A.find(a=>a.id==='goblin');
    const advance=()=>{s.idle.lastTick=Date.now()-cycleSeconds(a)*1000-10};
    const values=()=>[s.xp.Combat,s.xp.Melee,s.xp.Ranged,s.xp.Magic];
    const id=s.idle.activityId;
    advance();equip('staff_fire');
    const first=values();
    advance();cbEquipLoadoutPreset('bow');
    const second=values();
    advance();cbIdleEngine.settle(false);
    const third=values();
    stopIdle();
    return {id,first,second,third,after:values()};
  });
  expect(actual).toEqual({id:'goblin',first:[2,2,0,0],second:[4,2,0,2],third:[6,2,2,2],after:[6,2,2,2]});
  await expect(page.locator('.cb-current-style')).toHaveText('Ranged active');
  await expect(page.locator('.cb-mastery.is-equipped')).toContainText('Ranged');
  await expect(page.locator('.cb-combat-progress')).toContainText('6 / 28 XP');
});

test('Greenwake combat respects authored weapon styles and restored style routes',async({page})=>{
  await page.goto('/?content=original&test=1');
  const values=await page.evaluate(()=>{
    const entries=[];
    for(const id of ['field_blade','ashwood_bow','binder_rod']){
      s.owned[id]=1;equip(id);act('bramble_rat');
      entries.push([s.xp.Combat,s.xp.Melee,s.xp.Ranged,s.xp.Magic]);
    }
    sessionStorage.cbOwnerV45=JSON.stringify({activityGroup:'Combat',skill:'Combat',subset:'Magic'});
    return entries;
  });
  expect(values).toEqual([[2,2,0,0],[4,2,2,0],[6,2,2,2]]);
  await page.reload();
  await nav(page,/Activities/).click();
  await expect(page.getByRole('heading',{name:'Encounters'})).toBeVisible();
  await expect(page.locator('.cb-mastery')).toHaveCount(3);
  await expect(page.locator('.cb-current-style')).toHaveText('Magic active');
  await expect(page.locator('.cb-combat-progress')).toContainText('6 / 28 XP');
  await page.goto('/');
  expect(await page.evaluate(()=>[s.originalModeInitialized||false,s.xp.Combat])).toEqual([false,0]);
});

test('Returning Combat idle cycles use the saved weapon exactly once',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-16T16:00:00Z'));
  await page.evaluate(()=>{
    s.owned.staff_fire=1;equip('staff_fire');
    const a=A.find(a=>a.id==='goblin');
    s.idle={activityId:a.id,lastTick:Date.now()-cycleSeconds(a)*2000,totalPoints:0};
    save();
  });
  await page.reload();
  const values=await page.evaluate(()=>{
    cbIdleEngine.settle(false);
    return [s.actions,s.xp.Combat,s.xp.Melee,s.xp.Ranged,s.xp.Magic];
  });
  expect(values).toEqual([2,4,0,0,4]);
});

test('Activity context stays below navigation with and without idle progress',async({page})=>{
  for(const active of [false,true]){
    for(const [skill,sub] of [['Combat'],['Gathering','Mining'],['Travel','Trails'],['Huntsmanship','Huntsmanship']]){
      await page.evaluate(({skill,sub,active})=>{
        if(active) s.idle.activityId=A.find(a=>a.kind==='Combat').id;
        cbOwnerSkill(skill);
        if(sub) cbOwnerSubset(sub);
      },{skill,sub,active});
      const bar=page.locator('.cb-context');
      await expect(bar).toContainText(skill+' • Level');
      await expect(bar).toContainText(/([\d,]+) \/ ([\d,]+) XP/);
      await expect(page.locator('.cb-owner-idle')).toHaveCount(active?1:0);
      // Give short lists enough scroll range to exercise the same sticky boundary.
      await bar.evaluate(el=>{
        el.parentElement.style.minHeight='220vh';
        window.scrollTo(0,420);
      });
      await expect.poll(()=>bar.evaluate(el=>Math.abs(el.getBoundingClientRect().top-
        document.querySelector('.v44-nav').getBoundingClientRect().bottom))).toBeLessThan(2);
      await bar.getByRole('button',{name:/Back to/}).click();
      await page.evaluate(()=>window.scrollTo(0,0));
    }
  }
});

test('Active bonuses remember both states across cycles and activity changes',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-18T16:00:00Z'));
  const total=await page.evaluate(()=>{
    s.owned.staff_fire=1;
    equip('staff_fire');
    localStorage.cbV44Pet=JSON.stringify({owned:true,equipped:true,collar:true});
    s.idle={activityId:'goblin',lastTick:Date.now(),totalPoints:0};
    cbOwnerSkill('Combat');
    return power().toLocaleString();
  });
  const bonuses=page.locator('.cb-owner-idle-bonuses');
  await bonuses.locator('summary').click();
  await expect(bonuses.locator('li').first()).toHaveText('Overall Power • '+total);
  await expect(bonuses).not.toContainText('applicable power');
  await expect(bonuses).toContainText('Pet Collar');
  expect(await page.evaluate(()=>{
    const before=s.actions;
    s.idle.lastTick-=cycleSeconds(A.find(a=>a.id==='goblin'))*1000+1;
    cbIdleEngine.settle(false);
    render();
    return s.actions-before;
  })).toBe(1);
  await expect(bonuses).toHaveJSProperty('open',true);
  await page.evaluate(()=>{
    s.idle.activityId=A.find(a=>a.kind!=='Combat').id;
    cbOwnerSkill('Gathering');
  });
  await expect(bonuses).toHaveJSProperty('open',true);
  await expect(bonuses).not.toContainText('Overall Power');
  await bonuses.locator('summary').press('Enter');
  await page.evaluate(()=>{s.idle.activityId='goblin';cbOwnerSkill('Combat')});
  await expect(bonuses).toHaveJSProperty('open',false);
});

test('World pans diagonally within bounds and distinguishes drags from taps',async({page})=>{
  await nav(page,/World/).click();
  const map=page.locator('.cb-owner-map');
  await map.evaluate(el=>{el.scrollIntoView({block:'center'});el.scrollLeft=200});
  const state=()=>map.evaluate(el=>[el.scrollLeft,el.scrollTop,window.scrollY]);
  const [left,top,outer]=await state();
  const location=map.locator('.discovered');
  const box=await location.boundingBox();
  await page.mouse.move(box.x+60,box.y+40);
  await page.mouse.down();
  await page.mouse.move(box.x-20,box.y-20,{steps:4});
  await page.mouse.up();
  expect(await state()).toEqual([left+80,top+60,outer]);
  await expect(map).toHaveCSS('touch-action','none');
  const client=await page.context().newCDPSession(page);
  const rect=await map.boundingBox();
  const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x:rect.x+x,y:rect.y+y}]});
  await touch('touchStart',250,260);
  await touch('touchMove',190,220);
  await touch('touchEnd');
  await expect.poll(state).toEqual([left+140,top+100,outer]);
  await touch('touchStart',280,300);
  await touch('touchMove',10,10);
  await touch('touchEnd');
  const max=await map.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
  await expect.poll(state).toEqual([...max,outer]);
  await location.click();
  await expect(page.getByRole('button',{name:'Begin Exploration'})).toBeVisible();
});

test('World zoom is bounded and recenter restores the explored crossing',async({page})=>{
  await nav(page,/World/).click();
  const map=page.locator('.cb-owner-map');
  const current=map.locator('[aria-current=location]');
  await expect(current).toContainText('Greenwake Crossing');
  const width=await map.evaluate(el=>el.scrollWidth);
  const zoom=page.getByRole('button',{name:'Zoom in'});
  await zoom.click();
  expect(await map.evaluate(el=>el.scrollWidth)).toBeGreaterThan(width);
  await page.evaluate(()=>{for(let n=0;n<8;n++)cbMapZoom(1)});
  await expect(page.locator('.cb-map-tools output')).toHaveText('200%');
  await page.getByRole('button',{name:'Zoom out'}).click();
  await expect(page.locator('.cb-map-tools output')).toHaveText('175%');
  await map.evaluate(el=>el.scrollTo(2000,2000));
  await page.getByRole('button',{name:/Recenter/}).click();
  await expect(page.locator('.cb-map-tools output')).toHaveText('100%');
  await expect(current).toBeInViewport({ratio:.95});
  await expect(map).not.toContainText('Veiled Grove Trail');
});

test('World opens on Map and offers direct exploration without a map tap',async({page})=>{
  await nav(page,/World/).click();
  const views=page.getByRole('group',{name:'World views'});
  const map=views.getByRole('button',{name:'Map',exact:true});
  const list=views.getByRole('button',{name:'Location Exploration'});
  await expect(map).toHaveAttribute('aria-pressed','true');
  await list.click();
  await expect(page.locator('.cb-owner-map')).toHaveCount(0);
  await expect(list).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'View exploration details'}).click();
  await expect(page.getByRole('button',{name:'Begin Exploration'})).toBeVisible();
  await map.click();
  await expect(page.locator('.cb-owner-map')).toBeVisible();
  await list.click();
  await nav(page,/Home/).click();
  await nav(page,/World/).click();
  await expect(map).toHaveAttribute('aria-pressed','true');
});

test('pack backs stay neutral and each front and result has its own rarity',async({page})=>{
  await page.evaluate(()=>showPackOpening('Beginner',['Rare','Legendary'].map((rarity,i)=>({id:'test'+i,name:rarity,rarity,type:'Gear',count:1,foil:!i}))));
  const tap=page.locator('#packTap');
  await expect(tap.locator('.back-face')).toHaveCSS('border-top-color','rgb(111, 87, 60)');
  await expect(tap.locator('.reveal-card')).not.toHaveClass(/Rare|foil-card/);
  const colors=['rgb(85, 133, 229)','rgb(226, 170, 67)'];
  for(const color of colors){
    await tap.click();
    await expect(tap.locator('.revealed .front-face')).toHaveCSS('border-top-color',color);
  }
  await tap.click();
  for(const [i,color] of colors.entries()) await expect(page.locator('.pack-results .result-card').nth(i)).toHaveCSS('border-top-color',color);
});


test('Codex ownership counts sit in opposite top corners on phones',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await nav(page,/Codex/).click();
  await page.getByRole('button',{name:/Card Collection/}).click();
  const tile=page.locator('#cb-owner-card-grid .v44-cardtile').first();
  const standard=tile.locator('.standard'), foil=tile.locator('.foil');
  await expect(standard).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(foil).toHaveCSS('background-image',/linear-gradient/);
  const [box,left,right]=await Promise.all([tile,standard,foil].map(el=>el.boundingBox()));
  expect(left.y).toBe(right.y);
  expect(left.y-box.y).toBeLessThan(10);
  expect(left.x-box.x).toBeLessThan(10);
  expect(box.x+box.width-right.x-right.width).toBeLessThan(10);
  expect(left.x+left.width).toBeLessThan(right.x);
});

test('Forge separates duplicate variants and previews targeted selection without spending',async({page})=>{
  await page.evaluate(()=>{
    for(const c of C.slice(0,2)){s.owned[c.id]=4;s.foils[c.id]=2}
    s.fragments={[R[0]]:3,[R[1]]:4};s.foilFragments=0;
    localStorage.cbV44Store=JSON.stringify({starFragments:2});
  });
  await nav(page,/Forge/).click();
  await page.getByText(/Convert all standard/).click();
  await page.getByText(/Convert all Foil/).click();
  await expect(page.getByText('9 Fragments · 2 Pristine Fragments')).toBeVisible();
  expect(await page.evaluate(()=>C.slice(0,2).map(c=>[own(c.id),s.foils[c.id]]))).toEqual([[2,1],[2,1]]);
  await page.getByLabel('Use Star Fragments').check();
  const target=page.getByLabel('Forge target');
  await target.selectOption(await target.locator('option:enabled').nth(1).getAttribute('value'));
  await expect(page.getByText(/Target •/)).toBeVisible();
  await expect(page.getByText('Confirm Forge')).toBeDisabled();
  await expect(page.getByText(/2 Star Fragments/)).toBeVisible();
});

test('trade inspection shows sender-relative quantities and preserves sides on counter',async({page})=>{
  const [a,b]=await page.evaluate(()=>{
    const [a,b]=C.filter(c=>c.slot);
    localStorage.cbV44Social=JSON.stringify({offers:[
      {direction:'in',player:'Scout',status:'pending',give:[a.id,a.id],request:[b.id]},
      {direction:'in',status:'pending',give:[{id:a.id,foil:true}],request:[b.id]},
      {status:'Pending'}
    ]});
    return [a.name,b.name];
  });
  await nav(page,/Community/).click();
  await page.getByRole('button',{name:'Requests'}).click();
  const rows=page.locator('.cb-trade-detail'),first=rows.first();
  await expect(first.locator('summary')).toContainText('Scout');
  await first.locator('summary').click();
  await expect(first.locator('ul').first()).toContainText('1 × '+b+' (Standard)');
  await expect(first.locator('ul').last()).toContainText('2 × '+a);
  await first.getByText('Counter',{exact:true}).click();
  await first.locator('summary').click();
  await expect(first.locator('ul').last()).toContainText('2 × '+a);
  await expect(first).toContainText("Awaiting friend's response");
  await expect(first.locator('button')).toHaveCount(0);
  await rows.nth(1).locator('summary').click();
  await expect(rows.nth(1).getByText('Accept',{exact:true})).toBeDisabled();
  await expect(rows.last().locator('summary')).toContainText('Details unavailable');
});
