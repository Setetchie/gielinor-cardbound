const CACHE='cardbound-staged-progression-2026-12-20-art';
const ASSETS=['./styles.css','./upgrade.css','./progression-v2.css','./ui-v11.css','./ui-v12.css','./foils.css','./foil-fragments.css','./new-card-overlay.css','./pack-results-mobile.css','./core-ui-fix.css','./bank-collection-v18.css','./sailing.css','./gods-raids-v20.css','./activity-filters-v21.css','./home-groups-v23.css','./future-testing-shell-v43.css','./pack-testing-v43.css','./gathering-progression-v43.css','./original-bootstrap.js','./app.js','./upgrade.js','./progression-v2.js','./content-expansion.js','./combat-styles.js','./combat-menu-fix.js','./image-fix.js','./pack-flow.js','./ui-v11.js','./collection-odds-slayer.js','./foils.js','./foil-fragments.js','./new-card-overlay.js','./sailing-content.js','./gods-raids-v20.js','./tzhaar-expansion-v22.js','./original-content-v41.js','./core-ui-fix.js','./bank-collection-v18.js','./gods-raids-ui-v20.js','./activity-filters-v21.js','./home-groups-v23.js','./sailing-idle-v34.js','./loadout-presets-v38.js','./original-ui-v41.js','./future-testing-shell-v43.js','./pack-testing-v43.js','./gathering-progression-v43.js','./sailing-v43-preserve.js','./manifest.json'];
ASSETS.push('./progression-storage.js','./progression-test.js','./regions-expansion.js','./art-restore.js','./art-restore.css','./v44-ux-test-pass.js','./v45-owner-feedback.js','./v44-ux-test-pass.css','./v45-owner-feedback.css','../gear.png','../resources.png','../creatures.png','../landscapes.png','../lore.png','../atlas.png');
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cardbound-staged-progression-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))).then(async r=>{if(r){const c=await caches.open(CACHE);c.put('./index.html',r.clone()).catch(()=>{});}return r;}));
    return;
  }
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;}).catch(()=>caches.open(CACHE).then(c=>c.match(e.request))));
});
