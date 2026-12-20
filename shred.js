// The review step snapshots exact quantities. Recheck before spending any copies.
(()=>{
 if(!window.CARDBOUND_ORIGINAL_MODE)return;
 let kind='Standard',tier='All',review=null;
 const count=(c,v)=>v==='Standard'?standardExtras(c.id):foilDuplicateCount(c.id);
 const unit=v=>v==='Standard'?'Fragments':'Pristine Fragments';
 const dialog=document.createElement('dialog');
 dialog.id='gw-shred';
 document.body.append(dialog);
 const rows=()=>C.filter(c=>(tier==='All'||c.rarity===tier)&&count(c,kind)>0);
 function draw(){
   const cards=rows(),total=cards.reduce((n,c)=>n+count(c,kind),0);
   const btn=(v,k)=>`<button aria-pressed="${v===k}" onclick="gwShred.filter('${v}')">${v}</button>`;
   dialog.innerHTML=`<div class="gw-cut-head"><h2>Shred duplicates</h2><button onclick="gwShred.close()">Close</button></div>
    <p>Keep one Standard and one Foil whenever owned. Each extra copy gives one fragment of its type.</p>
    <p>${s.fragments.universal||0} Fragments · ${s.foilFragments||0} Pristine Fragments</p>
    ${review?`<h3>Review · ${kind}</h3>
      <p>Shred ${review.total} copies for ${review.total} ${unit(kind)}? This cannot be undone.</p>
      <div class="gw-cut-row"><button onclick="gwShred.cancel()">Cancel</button><button onclick="gwShred.confirm()">Confirm shred</button></div>
      ${review.lines.map(l=>`<p>${B[l.id].name} × ${l.n}</p>`).join('')}`:
    `<div class="gw-tabs">${['Standard','Foil'].map(v=>btn(v,kind)).join('')}</div>
     <div class="gw-tabs">${['All',...new Set(C.map(c=>c.rarity))].map(v=>btn(v,tier)).join('')}</div>
     <button class="gw-tour" onclick="gwShred.preview()" ${total?'':'disabled'}>Review all filtered copies (${total})</button>
     ${cards.map(c=>`<div class="gw-cut-row">${cardImage(c)}<div><b>${c.name}</b><br>${c.rarity} · ${count(c,kind)} extra</div><button onclick="gwShred.preview('${c.id}')">Shred 1</button></div>`).join('')||'<p>No duplicates match this filter.</p>'}`}`;
   dialog.scrollTop=0;
 }
 window.gwShred={
   open(){kind='Standard';tier='All';review=null;draw();dialog.showModal()},
   close(){dialog.close();review=null},
   filter(v){review=null;if(['Standard','Foil'].includes(v))kind=v;else tier=v;draw()},
   cancel(){review=null;draw()},
   preview(id){
     const lines=rows().filter(c=>!id||c.id===id).map(c=>({id:c.id,n:id?1:count(c,kind)}));
     if(!lines.length)return;
     review={lines,total:lines.reduce((n,x)=>n+x.n,0)};draw();
   },
   confirm(){
     if(!review)return;
     const {lines,total}=review;review=null;
     if(lines.some(l=>count(B[l.id],kind)<l.n||own(l.id)<=l.n)){draw();return}
     for(const {id,n} of lines){s.owned[id]-=n;if(kind==='Foil')s.foils[id]-=n}
     if(kind==='Foil')s.foilFragments=(s.foilFragments||0)+total;
     else s.fragments.universal=(s.fragments.universal||0)+total;
     save();render();draw();
   }
 };
})();
