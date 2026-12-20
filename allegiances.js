// Prototype for World Bible `9. These samples never enter the live pack pool.
(()=>{
if(!window.CARDBOUND_ORIGINAL_MODE)return;
const domains=[
 ['Forge','Tempering a blade',7,'Strike the heated metal','Hammer'],
 ['Wilds','A windfall in the grove',1,'Fell the marked tree','Hatchet'],
 ['Tides','The tide turns',5,'Set a course past the shoals','Chart'],
 ['Veil','A faint trail',6,'Track the prints through the undergrowth','Tracks'],
 ['Stars','Light in the depths',2,'Free the crystals from the seam','Pick'],
 ['Hunt','A distant target',4,'Loose a shaft across the clearing','Bow'],
 ['Fortune','The silver run',3,'Cast into the shoal','Rod'],
 ['Oaths','A new discovery',8,'Record the binding','Journal']
];
const trial=s.gwTrial??={active:[],favor:{},perfect:[],best:0};
const original=cbResolvePage('Ascendants');
let round=null,notice='';
const image=i=>`<span class="gw-art" aria-hidden="true" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*50}%"></span>`;
function draw(){
 const [id,...others]=round.order.slice(round.turn,round.turn+3);
 const options=[id,...others].sort((a,b)=>a-b);
 return `<div class="gw"><div class="cb-context"><button onclick="gwOath.cancel()">← Leave trial</button><b>Round ${round.turn+1} / 3</b></div>
 <div class="gw-hero">${image(domains[id][2])}<div><small>${domains[round.chosen][0]} • ACTIVE TRIAL</small><h1>${domains[id][1]}</h1></div></div>
 <p class="gw-story">${domains[id][3]}. What do you need?</p>
 <div class="gw-tabs">${options.map(n=>`<button onclick="gwOath.answer(${n})">${domains[n][4]}</button>`).join('')}</div>
 <p role="status">${notice}</p></div>`;
}
function gallery(){
 return `<section class="gw"><div class="gw-heading"><h2>Allegiances</h2><b>${trial.active.length} / 2 active</b></div>
 <p class="gw-story">Try sample bindings. Leaving a standard oath resets its favor. A Perfect binding preserves it.</p>
 <small>Test collection · No pack rewards · Best ${trial.best} / 3</small>
 <p role="status">${notice}</p><div class="gw-book">${domains.map(([title,,art],i)=>{
 const active=trial.active.includes(i),perfect=trial.perfect.includes(i);
 return `<article class="gw-task"><div class="gw-open">${image(art)}<span><small>${perfect?'Perfect':'Standard'} · ${active?'Active':'Resting'}</small><strong>${title}</strong><em>${trial.favor[i]||0}/100 test favor</em></span></div>
 <div class="gw-tabs"><button onclick="gwOath.swap(${i})" ${!active&&trial.active.length===2?'disabled':''}>${active?'Leave':'Pledge'}</button>
 ${active?`<button onclick="gwOath.start(${i})">Play trial</button>`:`<button onclick="gwOath.variant(${i})">Test ${perfect?'standard':'Perfect'}</button>`}</div></article>`;
 }).join('')}</div></section>`;
}
function update(message){notice=message;save();render()}
window.gwOath={
 variant(i){
   if(trial.active.includes(i))return;
   trial.perfect=trial.perfect.includes(i)?trial.perfect.filter(n=>n!==i):[...trial.perfect,i];
   update('');
 },
 swap(i){
   if(trial.active.includes(i)){
     if(!trial.perfect.includes(i)){
       if(trial.favor[i]&&!confirm('Leave this standard oath and reset its test favor?'))return;
       trial.favor[i]=0;
     }
     trial.active=trial.active.filter(n=>n!==i);
   }else if(trial.active.length<2)trial.active.push(i);
   update('');
 },
 start(i){
   if(!trial.active.includes(i))return;
   const order=domains.map((_,i)=>i);
   for(let j=order.length-1;j>0;j--){
     const k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]];
   }
   round={chosen:i,order,turn:0,score:0};notice='';render();scrollTo(0,0);
 },
 answer(i){
   if(!round)return;
   const answer=round.order[round.turn++];
   if(i===answer)round.score++;
   notice=i===answer?'Correct.':`The right tool was ${domains[answer][4].toLowerCase()}.`;
   if(round.turn===3){
     const {chosen,score}=round;
     trial.best=Math.max(trial.best,score);
     const before=trial.favor[chosen]||0;
     trial.favor[chosen]=Math.min(100,before+score*5);
     round=null;update(`${notice} ${score}/3 · ${domains[chosen][0]} favor +${trial.favor[chosen]-before}`);
   }else render();
 },
 cancel(){round=null;notice='';render()}
};
cbRegisterPage('Ascendants',()=>round?draw():original()+gallery());
if(s.tab==='Ascendants')render();
})();
