// Offline owner rehearsal. No access to the live inventory or payment services.
(()=>{
 if(!window.gwIndividual)return;
 const read=k=>JSON.parse(localStorage.getItem(k)||'{}');
 const enabled=()=>read('cbV44Store').petExpansion===true;
 const roster=[
   ['Bramblefox Cub','Slayer','Bramblefox Hunt · 50% per hunt','🦊'],
   ['Mosswing','Woodcutting','Woodcutting','🦋'],
   ['Quartz Mole','Mining','Mining','🐾'],
   ['Reed Otter','Fishing','Fishing','🦦'],
   ['Wind Gull','Sailing','Sailing','🪶'],
   ['Ember Lynx','Combat','Combat','🐈']
 ];
 const gear=[['Collar',10,'+1 point/action'],['Harness',25,'+1 XP/action'],['Trail boots',50,'5% shorter cycles']];
 const team=s.gwTeam??={active:null,progress:{},bond:{},gear:{}};
 const owned=i=>i===0?!!read('cbV44Pet').owned:team.progress[i]>=20;
 const active=()=>enabled()&&Number.isInteger(team.active)&&owned(team.active)?team.active:null;
 const bond=i=>team.bond[i]||0;
 const rank=i=>1+[10,25,50,100].filter(n=>bond(i)>=n).length;
 const wearing=j=>active()!==null&&bond(active())>=gear[j][1]&&team.gear[active()]?.[j];
 const perk=a=>roster[active()]?.[1]===a.kind?(bond(active())>=100?2:1):0;
 const label=i=>regional.label(roster[i][1]);
 const refresh=()=>{save();render()};
 window.gwPets={
   name(){return roster[active()]?.[0]||'＋'},
   xp(){return wearing(1)?1:0},
   effects(a){
     if(active()===null)return [];
     return [this.name()+' · Bond '+rank(active()),...(perk(a)?['Affinity +'+perk(a)+' points']:[]),...gear.flatMap(([n,,b],j)=>wearing(j)?[n+' · '+b]:[])];
   },
   train(a,n){
     if(!enabled()||!Number.isSafeInteger(n)||n<=0)return;
     const i=roster.findIndex(r=>r[1]===a.kind),pet=active();
     if(i>0&&!owned(i)){
       team.progress[i]=Math.min(20,(team.progress[i]||0)+n);
       if(owned(i))toast(roster[i][0]+' joined your Pet Journal');
     }
     if(pet!==null)team.bond[pet]=Math.min(100,bond(pet)+n);
   },
   equip(i){
     if(!enabled()||!roster[i]||!owned(i))return;
     settleIdle(false);team.active=active()===i?null:i;refresh();
   },
   toggle(j){
     const i=active();
     if(i===null||!gear[j]||bond(i)<gear[j][1])return;
     settleIdle(false);const kit=team.gear[i]??={};kit[j]=!kit[j];refresh();
   }
 };
 const points=rewardFor,seconds=cycleSeconds;
 rewardFor=a=>points(a)+perk(a)+(wearing(0)?1:0);
 cycleSeconds=a=>seconds(a)*(wearing(2)?0.95:1);
 const journal=cbResolvePage('Pets'),codex=cbResolvePage('Collection');
 const census=()=>roster.filter((_,i)=>owned(i)).length+' / 6 companions';
 cbRegisterPage('Collection',()=>'<button class="gw-tour" onclick="nav(\'Pets\')">Pet Journal · '+(enabled()?census():'Expansion preview')+'</button>'+codex());
 cbRegisterPage('Pets',()=>!enabled()?journal():`<section class="gw"><h2>Pet Journal</h2><b>${census()}</b>
   <p>Equip one companion. Each completed idle action builds one bond XP. Reach 100 to double its matching bonus. Equipment stays with its companion.</p>
   ${roster.map(([name,kind,source,icon],i)=>`<article class="gw-task"><h3>${icon} ${name} ${active()===i?'· Active':''}</h3>
   <p>${label(i)} · +${bond(i)>=100?2:1} points per matching action</p>
   ${owned(i)?`<b>Bond level ${rank(i)} · ${bond(i)}/100 XP</b><progress max="100" value="${bond(i)}"></progress>
     <button onclick="gwPets.equip(${i})">${active()===i?'Unequip':'Equip'} ${name}</button>
     ${active()===i?gear.map(([n,l,b],j)=>`<button onclick="gwPets.toggle(${j})" ${bond(i)<l?'disabled':''}>${bond(i)<l?l+' XP':wearing(j)?'Remove':'Wear'} · ${n} · ${b}</button>`).join(''):''}`:
     `<button onclick="${i?"nav('Home')":"cbOwnerSkill('Huntsmanship');cbOwnerSubset('Huntsmanship')"}">${source}${i?' · '+(team.progress[i]||0)+'/20 actions':''} →</button>`}</article>`).join('')}</section>`);


 const keys=['universal',...R],wallet=()=>keys.reduce((n,k)=>n+Number(s.fragments[k]||0),0);
 const currencies=['Fragments','Star Fragments','Pristine Fragments'];
 const balance=()=>[wallet(),Number(read('cbV44Store').starFragments||0),s.foilFragments];
 let route=0,tier=0,mode=0,target='',review=null,serial=0;
 const price=()=>mode===1?1:mode===2?1+tier:3+2*tier;
 const eligible=()=>regional.pool(route,R[tier]).filter(c=>cbOriginalMeets(c)&&
   (c.reqCards||[]).every(id=>own(id)>0)&&(mode===2?own(c.id)>foilCount(c.id)&&!foilCount(c.id):!own(c.id)));
 const valid=pool=>pool.length>0&&(!mode||pool.some(c=>c.id===target))&&balance()[mode]>=price();
 const options=(list,value)=>list.map(([v,n])=>`<option value="${v}" ${v===value?'selected':''}>${n}</option>`).join('');
 function forge(){
   const pool=eligible(),cost=price(),label=currencies[mode],money=balance();
   return `<section class="gw"><h2>Fragment Forge</h2><p>Individual test economy · ${money.map((n,i)=>n+' '+currencies[i]).join(' · ')}</p>
   <div class="gw-tabs"><button onclick="gwShred.open()">Shred duplicates</button><button onclick="nav('Store')">Test Stars</button></div>
   <p>Shred spare copies for Fragments or Pristine Fragments. Get test Stars in Store. No real purchases.</p>
   <label>Region <select onchange="gwForge.select('route',this.value)">${options(regional.names.map((n,i)=>[i,n]).filter(([i])=>regional.visited(i)),route)}</select></label>
   <label>Rarity <select onchange="gwForge.select('tier',this.value)">${options(R.map((n,i)=>[i,n]),tier)}</select></label>
   <label>Method <select onchange="gwForge.select('mode',this.value)">${options([[0,'Random new Standard'],[1,'Target new Standard'],[2,'Add Foil to Standard']],mode)}</select></label>
   <p>Only unlocked sources with met requirements count. A Foil keeps your Standard copy.</p>
   ${mode?`<label>Binding <select aria-label="Binding" onchange="gwForge.select('target',this.value)">${options([['','Choose binding'],...pool.map(c=>[c.id,c.name])],target)}</select></label>`:''}
   <details><summary>${pool.length} eligible bindings</summary>${pool.map(c=>c.name).join(' · ')||'Try another rarity or complete more trails.'}</details>
   <p>Cost · ${cost} ${label} ${money[mode]<cost?' · Need '+(cost-money[mode])+' more':''}</p>
   ${review?`<p>Spend ${cost} ${label} for ${mode?B[target].name:'one random '+R[tier]+' binding'}?</p><button onclick="gwForge.cancel()">Cancel</button><button class="primary" onclick="gwForge.confirm(${review.key})">Confirm Forge</button>`:
   `<button class="primary" ${valid(pool)?'':'disabled'} onclick="gwForge.review()">Review Forge</button>`}</section>`;
 }
 window.gwForge={
   select(k,v){
     review=null;target='';
     if(k==='route'&&regional.visited(+v))route=+v;
     if(k==='tier'&&R[+v])tier=+v;
     if(k==='mode'&&currencies[+v])mode=+v;
     if(k==='target'&&eligible().some(c=>c.id===v))target=v;
     render();
   },
   review(){
     const pool=eligible();
     if(!valid(pool))return;
     review={key:++serial,ids:pool.map(c=>c.id).join('|')};render();
   },
   cancel(){review=null;render()},
   confirm(key){
     if(!review||review.key!==key||s.tab!=='Forge')return;
     const snapshot=review;review=null;
     const pool=eligible();
     if(!valid(pool)||snapshot.ids!==pool.map(c=>c.id).join('|'))return render();
     const c=mode?B[target]:pool[Math.floor(Math.random()*pool.length)];
     let due=price();
     if(mode===0){
       for(const k of keys){
         const take=Math.min(due,Number(s.fragments[k]||0));
         if(take)s.fragments[k]-=take;
         due-=take;if(!due)break;
       }
     }else if(mode===1){
       const shop=read('cbV44Store');shop.starFragments-=due;
       localStorage.setItem('cbV44Store',JSON.stringify(shop));
     }else s.foilFragments-=due;
     const foil=mode===2;
     add(c.id,{foil});target='';refresh();
     showPackOpening('Forge',[{...c,count:own(c.id),foil,foilCount:foilCount(c.id),newCard:!foil,newFoil:foil}]);
   }
 };
 cbRegisterPage('Forge',forge);
 const navigate=window.nav;
 window.nav=function(tab){review=null;return navigate(tab)};
 document.querySelector('#gw-ledger')?.insertAdjacentHTML('afterbegin','<p class="gw-story">Individual test · All expeditions use a two-minute clock. Forge and Store use sandbox balances only.</p>');
 render();
})();

