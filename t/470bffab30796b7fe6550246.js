 btn.onclick=async()=>{
   if(!valid(seq)||btn.disabled||!validTime(chosen))return;
   const fromMs=String(chosen.startMs),toMs=String(chosen.ende);
   reset();const id=seq;btn.disabled=true;out.textContent='Wird abgerufen …';
   const timeout=setTimeout(()=>{
     if(seq!==id)return;
     const show=valid(id);reset();
     if(show)out.textContent='Keine Antwort. Versuch es später noch einmal.';
   },15000);
   try{
     const r=await fwGeraeteLesen(uid,()=>valid(id),()=>api.fitnessWeek({account:uid,metric:'pulse',fromMs,toMs}));
     if(!valid(id))return;
     const mismatch=(r?.fromMs!=null||r?.toMs!=null||r?.meanBpm!=null)&&(r?.fromMs!==fromMs||r?.toMs!==toMs);
     const ok=!mismatch&&fwUhrPulsGueltig(r?.meanBpm);
     out.textContent=mismatch?'Zeitraum passt nicht zum Satz. Messwert verworfen.':
       ok?'Ø '+Math.round(r.meanBpm)+' bpm · '+chosen.sekunden+' s Satzzeit. Die Messung kann Lücken haben.':
       'Noch kein Puls für diesen Satz. Prüfe die Freigabe und versuche es nach der Synchronisierung erneut.';
     if(!ok)btn.textContent='Erneut abrufen';
     expiry=setTimeout(reset,60000);
   }catch{if(valid(id))out.textContent='Kein Abruf möglich. Prüfe Verbindung und Freigabe.'}
   finally{
     clearTimeout(timeout);
     if(seq===id){
       if(!valid(id))reset();
       else btn.disabled=false;
     }
   }
 };
}
// The watch supplies a display snapshot only. Never feed an old point into a set,
// a recovery curve or the chest-strap heartbeat timer.
function fwWatchPlugin(){
 if(!FW.owner||FW.owner!==SVU?.id||FW.demo||FW.wahl?.art!=='coach'||!fwPulsKonto())return null;
 return fwWatchSource();
}
function fwWatchToggle(){
 if(FW.watchPulse){FW.watchPulse.stop();return}
 const host=document.getElementById('fwHub'),uid=FW.owner,source=fwWatchPlugin();
 if(!source||!host||FW.gurt||FW.koppelt||document.hidden||['rest','stop'].includes(FW.modus)||host.querySelector('#fwFertig')?.disabled)return;
 const request=source.request(uid);
 let sequence=0,expiry=null,interval=null,point=null,pending=null;
 const valid=()=>FW.watchPulse===watch&&uid===FW.owner&&host.isConnected&&host===document.getElementById('fwHub')&&
   !['rest','stop'].includes(FW.modus)&&!!fwWatchPlugin();
 const elapsed=sample=>{
  const wall=Date.now()-sample.time,tick=performance.now()-sample.tick;
  return wall<0||tick<0?Infinity:Math.max(wall,tick)+sample.age;
 };
 const render=()=>{
  const value=watch.value();
  host.querySelectorAll('[data-fw-puls]').forEach(x=>{x.hidden=!value;x.dataset.source='watch';x.querySelector('b').textContent=value||''});
  fwGurtZeigen();
 };
 const clear=()=>{
  clearTimeout(expiry);point=null;watch.series=[];render();
 };
 const stop=()=>{
  if(FW.watchPulse!==watch)return;
  sequence++;clearTimeout(pending?.timer);clearInterval(interval);unwatch();FW.watchPulse=null;clear();
 };
 const watch={stop,series:[],name:source.name,hint:source.apple?fwAppleWatchHint():'',missing:false,value:()=>point&&valid()&&!unwatch.suspended()&&elapsed(point)<15000?point.bpm:null};
 let resumePending=false,resumedAt=null;
 const wake=()=>{
  if(!valid()){stop();return}
  if(unwatch.suspended()){resumePending=true;sequence++;clearTimeout(pending?.timer);pending=null;clear();return}
  if(!watch.value())clear();
  if(resumePending){
   resumePending=false;resumedAt=performance.now();
   clearInterval(interval);
   interval=setInterval(poll,4000);
   void poll();
  }
 };
 const unwatch=fwGurtWach(wake);
 resumePending=unwatch.suspended();
 FW.watchPulse=watch;
 const poll=async()=>{
  if(!valid()){stop();return}
  if(unwatch.suspended())return;
  if(pending&&elapsed(pending)<15000)return;
  clearTimeout(pending?.timer);
  const n=++sequence,time=Date.now(),tick=performance.now();
  // Auch ohne erste Messung muss eine ausgebliebene Antwort erkennbar sein.
  const timer=setTimeout(()=>{
   if(n!==sequence)return;
   if(!valid()){stop();return}
   sequence++;pending=null;
   if(unwatch.suspended())return;
   watch.hint='';watch.retrying=true;watch.missing=true;clear();
  },15000);
  pending={time,tick,age:0,timer};
  try{
   const r=await source.api.watchPulse(request);
   if(n!==sequence)return;
   if(!valid()){stop();return}
   watch.hint='';watch.retrying=false;
   const sample={time,tick,age:r?.ageMillis,bpm:r?.bpm};
   if(unwatch.suspended()||!Number.isInteger(sample.bpm)||sample.bpm<25||sample.bpm>250||
      !Number.isInteger(sample.age)||sample.age<0||elapsed(sample)>=15000){watch.missing=true;clear();return}
   // Nach dem Entsperren nur neue Messungen anzeigen und in die Kurve aufnehmen.
   if(resumedAt!==null&&sample.age>performance.now()-resumedAt){
    if(!point){watch.hint='Warte auf neuen Puls …';render()}
    return;
   }
   // Auch die neueste Abfrage kann eine ältere Messung aus dem Uhrenspeicher liefern.
   // Beide Messalter auf den Empfang beziehen. Für den Ablauf bleibt der frühere Anfragebeginn maßgeblich.
   if(point&&sample.age>elapsed(point.received))return;
   sample.received={time:Date.now(),tick:performance.now(),age:sample.age};
   const measured=sample.received.tick-sample.age;
   const prior=watch.series.at(-1);
   if(prior&&measured-prior.tick>=15000)watch.series=[];
   if(!prior||measured>prior.tick+250)watch.series.push({tick:measured,bpm:sample.bpm});
   watch.series=watch.series.filter(x=>sample.received.tick-x.tick<=30000).slice(-12);
   if(source.apple)svWatchTraining(uid,time-sample.age);
   watch.missing=false;point=sample;clearTimeout(expiry);
   expiry=setTimeout(()=>{
    if(point!==sample)return;
    watch.missing=true;clear();
   },Math.max(1,15000-elapsed(sample)));
   render();
  }catch(error){
   if(n!==sequence)return;
   if(!valid()){stop();return}
   if(error?.code==='account'||error?.message==='Health-Konto prüfen'){
    stop();
    const status=host.querySelector('.fw-gurt [role=status]');
    if(status)status.textContent='Health mit diesem Konto verbinden.';
    return;
   }
   watch.retrying=false;watch.hint=source.apple?fwAppleWatchHint(error?.code):'';
   watch.missing=true;clear();
  }finally{clearTimeout(timer);if(n===sequence)pending=null}
 };
 render();interval=setInterval(poll,4000);void poll();
}
function fwGurtPanel(){
 if(FW.demo||FW.wahl?.art!=='coach')return '';
 const watch=fwWatchPlugin(),bt=fwPulsGeht();
 if(!bt&&!watch)return '';
 const intro='Training auch ohne Sensor möglich.';
 return '<details class="fw-gurt"'+(FW.gurt||FW.koppelt||FW.watchPulse?' open':'')+'><summary>'+(watch?'Live-Puls':'Live-Puls per Bluetooth')+'</summary><p>'+intro+'</p><div><div><small role="status"></small><strong data-now-bpm hidden></strong></div><button type="button" class="fw-pulsb"'+(bt?'':' hidden')+'>Sensor verbinden</button>'+(watch?'<button type="button" class="fw-pulsb" data-watch-pulse>'+watch.name+'</button>':'')+'</div><small hidden data-kurve></small></details>';
}
function fwGurtZeigen(){
 if(FW.puls&&!fwPulsAktuell()){fwPulsVeraltet();return}
 const h=document.querySelector('#fwHub .fw-gurt');if(!h)return;
 const b=h.querySelector('button'),status=h.querySelector('[role=status]');
 const watch=FW.watchPulse,source=h.querySelector('[data-watch-pulse]'),value=watch?watch.value():FW.puls;
 if(source){
  source.hidden=!!(FW.gurt||FW.koppelt)||!fwWatchPlugin();
  source.textContent=watch?'Uhr trennen':fwWatchPlugin()?.name||'';
  source.setAttribute('aria-pressed',String(!!watch));
  b.hidden=!!watch||!fwPulsGeht();
 }
 h.querySelector('p').hidden=!!(FW.gurt||watch);
 const help=h.querySelector('.hz-sensor-help');
 if(help)help.hidden=!!(FW.gurt||FW.koppelt||watch);
 const interrupted=!value&&(watch?watch.missing&&!watch.hint:FW.gurt&&!FW.koppelt&&FW.gurtSignalFehlt);
 const labelPuls=interrupted?'Puls · Signal fehlt':watch?'Puls · '+watch.name:FW.koppelt?'Live-Puls · Kopplung':FW.gurt?'Live-Puls · verbunden':source?'Live-Puls':'Live-Puls per Bluetooth';
 if(h.querySelector('summary').textContent!==labelPuls)h.querySelector('summary').textContent=labelPuls;
 b.disabled=!!FW.koppelt;
 b.toggleAttribute('data-linked',!!FW.gurt);
 b.textContent=FW.koppelt?'Verbinde …':FW.gurt?'Trennen':FW.gurtInfo?'Neu verbinden':'Sensor verbinden';
 const info=watch?(value?'Letzter Uhrenwert':watch.retrying?'Keine Antwort · Verbinde Uhr erneut …':watch.hint|| (watch.missing?(watch.name==='Galaxy Watch'?'Kein Uhrenwert · Auf der Uhr Herz und „Teilen“ antippen.':'Kein Uhrenwert · Training geht weiter'):'Warte auf Uhrenwert')):FW.gurtInfo||'Live-Anzeige · ohne Speicherung';
 if(status.textContent!==info)status.textContent=info;
 const current=h.querySelector('[data-now-bpm]');current.hidden=!value;
 current.textContent=value?value+' bpm':'';
 const label=h.querySelector('[data-kurve]');
 if(watch){
  if(label.parentElement===h)b.before(label);
  const now=performance.now();
  const recent=value?(watch.series||[]).filter(x=>now>=x.tick&&now-x.tick<=30000):[];
  label.hidden=recent.length<2;
  if(label.hidden){label.replaceChildren();return}
  const low=Math.min(...recent.map(x=>x.bpm)),high=Math.max(...recent.map(x=>x.bpm));
  const span=Math.max(24,high-low),center=(high+low)/2;
  const coords=recent.map(x=>[+(294-(now-x.tick)*.0096).toFixed(1),+(23-(x.bpm-center)*34/span).toFixed(1)]);
  const [x,y]=coords.at(-1);
  label.innerHTML='<svg class="fw-watch-plot" viewBox="0 0 300 46" aria-hidden="true"><path d="M6 23H294" stroke="currentColor" opacity=".16" stroke-dasharray="2 5"/><polyline fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="'+coords.join(' ')+'"/><circle fill="currentColor" cx="'+x+'" cy="'+y+'" r="4"/></svg>'+Math.round((recent.at(-1).tick-recent[0].tick)/1000)+' s · '+(low===high?low:low+' bis '+high)+' bpm';
  return;
 }
 if(label.parentElement!==h)h.append(label);
 const series=FW.kurve||[];
 label.hidden=series.length<2;
 if(label.hidden){label.textContent='';return}
 const values=series.map(x=>x.bpm),lo=Math.min(...values),hi=Math.max(...values);
 label.textContent='Letzte 30 s · '+lo+' bis '+hi+' bpm';
}
function fwTrennen(info=''){
 FW.watchPulse?.stop();
 const g=FW.gurt;
 FW.kopplung=(FW.kopplung||0)+1;FW.koppelt=false;
 FW.abmelden?.();FW.abmelden=null;FW.gurt=null;FW.pulsMax=0;
 fwPulsSetzen(null,info);
 if(g?.gatt?.connected)g.gatt.disconnect();
}
async function fwPulsVerbinden(){
 const owner=document.getElementById('fwHub'),uid=FW.owner;
 if(!fwPulsKonto()||!owner||FW.wahl?.art!=='coach'||FW.koppelt||
    ['rest','stop'].includes(FW.modus)||owner.querySelector('#fwFertig')?.disabled)return;
 if(FW.gurt){fwTrennen();return}
 fwTrennen();const token=FW.kopplung;
 const valid=()=>fwPulsKonto()&&token===FW.kopplung&&owner.isConnected&&uid===SVU?.id&&uid===FW.owner&&FW.wahl?.art==='coach';
 FW.koppelt=true;FW.gurtInfo='Gurt auswählen';fwGurtZeigen();
 try{
  const plugin=fwGurtPlugin();
  const lost=reason=>{if(token===FW.kopplung)fwTrennen(typeof reason==='string'?reason:'Verbindung verloren')};
  if(plugin){
   await fwGurtNativ(plugin,valid,lost);
   if(!valid()){lost();return}
  }else{
  const g=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});
  if(!valid()){if(token===FW.kopplung)fwTrennen();return}
  FW.gurt=g;FW.gurtInfo='Sensor wird verbunden';fwGurtZeigen();
  g.addEventListener('gattserverdisconnected',lost);
  let c;
  const read=e=>{
   if(!valid()){if(token===FW.kopplung)fwTrennen();return}
   if(!stopWake.suspended())fwGurtDaten(e.target.value);
  };
  const wake=()=>{
   if(!valid()){if(token===FW.kopplung)fwTrennen();return}
   fwPulsVeraltet();
  };
  const stopWake=fwGurtWach(wake);
  FW.abmelden=()=>{stopWake();g.removeEventListener('gattserverdisconnected',lost);c?.removeEventListener('characteristicvaluechanged',read)};
  const check=()=>{
   if(valid())return true;
   if(token===FW.kopplung)fwTrennen();
   if(g!==FW.gurt&&g.gatt.connected)g.gatt.disconnect();
   return false;
  };
  // Erst nach der Gerätewahl begrenzen. Auch eine verspätete Verbindung
  // aufräumen, ohne eine neue Kopplung desselben Geräts zu trennen.
  let timer;
  const deadline=new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(new Error('GATT timeout')),15000);
  });
  try{
   const server=await Promise.race([g.gatt.connect().then(server=>check()?server:null),deadline]);
   if(!server||!check())return;
   const service=await Promise.race([server.getPrimaryService('heart_rate'),deadline]);if(!check())return;
   c=await Promise.race([service.getCharacteristic('heart_rate_measurement'),deadline]);if(!check())return;
   c.addEventListener('characteristicvaluechanged',read);
   await Promise.race([c.startNotifications(),deadline]);if(!check())return;
  }finally{clearTimeout(timer)}
  }
  if(!FW.puls)FW.gurtInfo='Warte auf Pulssignal';
  FW.koppelt=false;fwGurtZeigen();
  if(!FW.puls&&!FW.signal)FW.signal=setTimeout(()=>fwPulsSetzen(null,'Kein Signal · Sitz prüfen'),10000);
 }catch(e){if(token===FW.kopplung)fwTrennen(e?.name==='NotFoundError'||/cancel|no device selected/i.test(e?.message)?'Auswahl abgebrochen':/Bluetooth disabled|powered off/i.test(e?.message)?'Bluetooth in den Einstellungen einschalten und erneut verbinden':/permission|unauthorized/i.test(e?.message)?'Bluetooth in den App-Einstellungen erlauben':'Verbindung fehlgeschlagen')}
}
// Die Live-Anzeige endet an derselben Messlücke wie die Satzkurve.
// Beim Ansichtswechsel kann der WebView-Timer noch pausiert sein.
function fwPulsAktuell(){
 if(!fwPulsKonto())return false;
 const age=fwSignalAlter();
 return age>=0&&age<=3000;
}
function fwPulsKonto(){
 const app=globalThis.window;
 return !!FW.owner&&FW.owner===SVU?.id&&!app?.__svbcOut&&
  (!app?.SVBC?.profile?.id||app.SVBC.profile.id===FW.owner)&&
  (!app?.__SVBC_USER?.id||app.__SVBC_USER.id===FW.owner);
}
function fwPulsVeraltet(){
 if(!FW.puls)return;
 if(!fwPulsKonto())return fwTrennen();
 const age=fwSignalAlter();
 if(!Number.isFinite(age)||age<0||age>=10000)return fwPulsSetzen(null);
 if(age<=3000){
  // Auch bei einem zu früh ausgelösten Timer bleibt die Signalgrenze aktiv.
  clearTimeout(FW.signal);
  FW.signal=setTimeout(fwPulsVeraltet,3001-age);
  return;
 }
 fwPulsSetzen(null,'Messlücke · Warte auf neuen Puls');
 FW.signal=setTimeout(()=>fwPulsSetzen(null),10000-age);
}
// Auch wenn sich die Geräteuhr korrigiert, verfällt eine alte Messung.
function fwSignalAlter(time=Date.now(),tick=globalThis.performance?.now?.()){
 const last=FW.kurve?.at(-1),wall=time-last?.time;
 if(wall<0||!Number.isFinite(last?.tick)||!Number.isFinite(tick))return wall;
 return tick<last.tick?-1:Math.max(wall,tick-last.tick);
}
function fwPulsSetzen(w,info='Kein Signal · Sitz prüfen'){
 if(w!=null&&!fwPulsKonto())return fwTrennen();
 clearTimeout(FW.signal);FW.signal=null;
 FW.puls=Number.isInteger(w)&&w>30&&w<240?w:null;
 FW.gurtSignalFehlt=!!FW.gurt&&!FW.puls;
 FW.gurtInfo=FW.puls?'Puls live':info;
 if(FW.puls){
  const time=Date.now(),tick=globalThis.performance?.now?.();
  const age=fwSignalAlter(time,tick),lost=age<0||age>3000;
  if(!FW.kurve?.length||lost)FW.signalfolge=Symbol();
  FW.kurve=(lost?[]:FW.kurve||[]).filter(x=>time>=x.time&&time-x.time<=30000&&(!Number.isFinite(tick)||!Number.isFinite(x.tick)||tick-x.tick<=30000)).slice(-119);
  FW.kurve.push({time,tick,bpm:FW.puls});
  FW.signal=setTimeout(()=>fwPulsVeraltet(),3001);
  if(FW.zeit?.aktiv&&FW.owner===SVU?.id){
   const t=FW.zeit;
   const samples=t.messung??=[];
   const gap=t.letztesSignal!=null&&(lost||time-t.letztesSignal>3000||time<t.letztesSignal);
   if(gap)t.luecke=true;
   const cut=gap||!!t.unterbrochen;
   t.unterbrochen=false;t.letztesSignal=time;
   // Erst nach der Lückenprüfung für die Anzeige verdichten.
   if(samples.length<28801)samples.push({time,bpm:FW.puls,cut});
   else t.luecke=t.gekuerzt=true;
   t.tief=Math.min(t.tief??FW.puls,FW.puls);t.anzahl++;t.summe+=FW.puls;t.spitze=Math.max(t.spitze,FW.puls);
  }
  FW.pulsMax=Math.max(FW.pulsMax,FW.puls);
 }else{
  FW.kurve=[];FW.signalfolge=null;
  if(FW.zeit?.aktiv&&FW.zeit.anzahl){FW.zeit.luecke=true;FW.zeit.unterbrochen=true}
 }
 document.querySelectorAll('#fwHub [data-fw-puls]').forEach(x=>{x.hidden=!FW.puls;x.dataset.source='sensor';x.querySelector('b').textContent=FW.puls||''});
 fwGurtZeigen();fwPauseHinweis();
}
const fwPulsHtml = () => {
 if(FW.puls&&!fwPulsAktuell())fwPulsVeraltet();
 const value=FW.watchPulse?FW.watchPulse.value():FW.puls;
 return `<span class="fw-puls" data-fw-puls data-source="${FW.watchPulse?'watch':'sensor'}" ${value ? '' : 'hidden'}>
  <svg class="fw-source-watch" role="img" aria-label="Puls von der Uhr" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="4"/><path d="M8 5l1-3h6l1 3M8 19l1 3h6l1-3M8 12h2l2-3 2 6 1-3h1"/></svg>
  <svg class="fw-source-sensor" role="img" aria-label="Puls vom Bluetooth-Sensor" viewBox="0 0 24 24"><path d="M20 5C17 2 14 3 12 6 10 3 7 2 4 5c-5 5 1 11 8 16 7-5 13-11 8-16Z"/><path d="M5 12h4l2-4 2 8 2-4h4"/></svg>
  <b>${value || ''}</b> bpm</span>`;
};

/* ---------- Bildschirme ---------- */
function fwHub(){ let h = document.getElementById('fwHub'); if(!h){ h = document.createElement('div'); h.id = 'fwHub'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Training'); document.body.appendChild(h); } return h; }
async function fwVerwerfenFragen(...args){
  if(FW.rueckfrage||document.querySelector('.sv-trainfrage[open]'))return false;
  const answer=svTrainingFrage(...args);
  const dialog=document.querySelector('.sv-trainfrage[open]');
  if(!dialog)return answer;
  FW.rueckfrage=dialog;
  try{
    const accepted=await answer;
    return FW.rueckfrage===dialog&&accepted;
  }finally{
    if(FW.rueckfrage===dialog)FW.rueckfrage=null;
  }
}
// Nur ein ausdrücklich gespeicherter, noch nicht versandter Satz darf nach Netzrückkehr starten.
function fwNetzSatz(){
 const send=FW.offenerVersand;
 if(!send||navigator.onLine===false||document.hidden)return;
 FW.offenerVersand=null;
 send();
}
window.addEventListener('online',fwNetzSatz);
document.addEventListener('visibilitychange',fwNetzSatz);
function fwSitzungEnde(){
  FW.offenerVersand=null;
  const dialog=FW.rueckfrage;FW.rueckfrage=null;
  if(dialog?.open)dialog.close();
  FW.liveAus?.();FW.teilen=null;
  FW.demo=null;
  FW.kurzprofil=null;FW.fremdeSaetze=null;FW.schwerZurueck=null;FW.pauseZurueck=null;FW.reihenfolge=null;
  FW.ton?.close().catch(()=>{});FW.ton=null;
  FW.restzeit=null;FW.anfrage=null;FW.owner=null;FW.schwer=null;FW.uhr=null;FW.wahl=null;FW.wdh={};FW.kg={};FW.i=0;FW.phase='start';
  FW.pausenwahl=null;FW.vorTermin=null;FW.teamAuto=false;FW.teamHinweis=null;FW.beginn=null;FW.energieEnde=null;FW.vorMessung=0;fwZeitEnde();FW.reserve={};FW.letzter=null;fwTrennen(); FW.modus=null; FW.d=null; clearInterval(FW.t); const h = document.getElementById('fwHub'); if(h) h.remove(); }
function fwZu(){ const probe=FW.demo;fwSitzungEnde();if(probe)return; try{ if(typeof fiKarten === 'function'){ const k = document.getElementById('fiHome'); if(k) k.dataset.h = ''; fiKarten(true); } }catch(e){} }
function fwSitzungAktuell(job){
  return job===FW.anfrage && !!FW.owner && FW.owner===SVU?.id;
}
async function fwLaden(job){
  const sb=fwSb();
  if(!sb||!fwSitzungAktuell(job))return null;
  let result=null;
  try{const {data,error}=await fwMitFrist(sb.rpc('fitinn_workout'));if(!error)result=data}catch{}
  if(!fwSitzungAktuell(job))return null;
  const bekannt=new Set((FW.d?.saetze||[]).filter(s=>!FW.fremdeSaetze?.has(s.id)).map(s=>s.id));
  FW.fremdeSaetze=new Set((result?.saetze||[]).filter(s=>!bekannt.has(s.id)).map(s=>s.id));
  FW.d=result;return result;
}
fwSb()?.auth?.onAuthStateChange?.((event,session)=>{
  const id=session?.user?.id;
  if(event==='SIGNED_OUT'||(id&&fwEnergieFenster&&id!==fwEnergieFenster.uid))fwEnergieVergessen();
  if(event==='SIGNED_OUT'||(id&&(FW.owner||FW.pauseZurueck?.owner||FW.schwerZurueck?.owner)&&id!==(FW.owner||FW.pauseZurueck?.owner||FW.schwerZurueck?.owner)))fwSitzungEnde();
});
const fwKopf = (titel, mitte) => `<header class="fw-kopf2" ${FW.demo?'data-probe="1"':''}><button type="button" class="fw-x" data-fw-zu aria-label="Schließen">Schließen</button><span>${(FW.demo?'<small>Probelauf · ohne Eintrag</small>':'')+(mitte || '')}</span>${fwPulsHtml()}</header>${titel ? `<p class="fw-auge">${fwE(titel)}</p>` : ''}`;
function fwWochenwert(w,now=Date.now()){
 const item=w?.woche;
 return w?.art==='coach'&&Number.isInteger(item?.wahl)&&item.wahl>=0&&item.wahl<=2&&
  Number.isSafeInteger(item.am)&&item.am<=now&&now-item.am<604800000?item.wahl:null;
}
// Im Tagebuch bedeutet 0 „Zu viel“, in der separaten Fit-Inn-Wahl ist es 1.
function fwTagebuchLocker(now=new Date()){
 if(FW.wahl?.art!=='coach'||!FW.owner||FW.owner!==SVU?.id||SVU.jugend_spieler||globalThis.__svbcOut)return false;
 try{
  const book=JSON.parse(localStorage.getItem('sv-journal-v1:'+FW.owner)||'{}');
  for(let offset=0;offset<7;offset++){
   const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-offset,12);
   const answer=book?.[date.toLocaleDateString('sv-SE')]?.weekFeeling;
   if([0,1,2].includes(answer))return answer===0;
  }
 }catch{}
 return false;
}
function fwWochenwahl(panel,choices,tips){
 const box=panel.querySelector('.fw-wochenwahl'),owner=FW.owner;
 const valid=()=>panel.isConnected&&owner&&owner===FW.owner&&owner===SVU?.id;
 const current=()=>fwWochenwert(FW.wahl);
 const info=panel.querySelector('p[role=status]');
 const save=box?.querySelector('[data-woche-save]'),del=box?.querySelector('[data-woche-del]');
 const status=box?.querySelector('small[role=status]');
 let picked=null;
 const show=i=>{
  picked=i;
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  info.textContent=tips[i]||'';
  if(!box)return;
  box.hidden=false;
  const stored=current();
  del.hidden=stored===null;
  save.hidden=i===null||stored===i;
  status.textContent=stored===null?'':stored===i?'Gemerkt bis '+new Date(FW.wahl.woche.am+604800000).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})+' Uhr.':'Noch gemerkt: '+choices[stored].textContent+'.';
 };
 choices.forEach((b,i)=>b.onclick=()=>{if(valid())show(i)});
 if(!box)return;
 const refresh=()=>{
  const hub=panel.closest('#fwHub');
  const hint=hub?.querySelector('.fw-check')?.fwNeuBewerten?.();
  hub?.querySelector('.fw-coach')?.fwUpdate?.();
  if(hint)status.textContent+=' '+hint;
 };
 const write=i=>{
  if(!valid()||FW.wahl?.art!=='coach')return;
  const stored=fwWahl(owner);
  if(stored?.art==='coach'&&(fwWochenwert(stored)!==current()||
     (current()!==null&&stored.woche.am!==FW.wahl.woche.am))){
   FW.wahl=stored;show(current());
   status.textContent='Deine Auswahl hat sich geändert. Der aktuelle Stand wurde übernommen.';
   refresh();return;
  }
  if(stored?.art!=='coach'){
   status.textContent='Deine Auswahl hat sich geändert. Öffne Fit-Inn erneut, um den aktuellen Stand zu sehen.';
   return;
  }
  const next={...stored};
  if(i===null)delete next.woche;else next.woche={wahl:i,am:Date.now()};
  if(!fwMerken(owner,next)){status.textContent='Änderung konnte nicht gespeichert werden.';return}
  FW.wahl=next;
  show(i);
  if(i===null)status.textContent='Auswahl gelöscht.';
  refresh();
 };
 save.onclick=()=>{if(picked!==null)write(picked)};
 del.onclick=()=>write(null);
 if(current()!==null)show(current());
}
function fwBinden(h){
 const watch=h.querySelector('[data-watch-pulse]');if(watch)watch.onclick=fwWatchToggle;
 const pb=h.querySelector('.fw-pulsb');if(pb){
  const panel=pb.closest('.fw-gurt');
  if(panel&&fwPulsGeht()&&typeof hzSensorGuide==='function'&&!panel.querySelector('.hz-sensor-help')){
   const device=hzSensorGuide(panel.querySelector('[data-kurve]'),'Sensor verbinden');
   device.closest('details').querySelector('summary').textContent='Bluetooth einrichten';
  }
  pb.onclick=fwPulsVerbinden;fwGurtZeigen()
 }
 const recap=h.querySelector('.fw-recap');
 if(recap){
   const blocks=FW.d?.verlauf?.bloecke;
   const buttons=recap.querySelectorAll('[data-trend]');
   const rows=recap.querySelectorAll('.fw-blocks>div');
   const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
   const show=key=>{
     if(!recap.isConnected||blocks?.length!==4||FW.owner!==SVU?.id)return;
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.trend)));
     const values=blocks.map(b=>Number.isFinite(b[key])?b[key]:null);
     const max=key==='tage'?7:key==='rpe'?10:Math.max(1,...values);
     rows.forEach((row,i)=>{
       const meter=row.querySelector('meter'),value=values[i];
       const label=value===null?'Keine Angabe':key==='tage'?value+' von 7':key==='saetze'?value+(value===1?' Satz':' Sätze'):key==='rpe'?'Ø '+fmt(value)+' / 10':fmt(value)+' Min.';
       const {tage,rpe_anzahl:n}=blocks[i];
       const known=Number.isInteger(n)&&n>=0&&n<=tage;
       const sample=row.querySelector('small')||row.appendChild(document.createElement('small'));
       sample.hidden=key!=='rpe';
       sample.textContent=sample.hidden?'':!tage?'Keine abgeschlossene Einheit':known?n+' von '+tage+(tage===1?' Einheit bewertet':' Einheiten bewertet'):'Anzahl der Einschätzungen unbekannt';
       if(key==='saetze'&&value>0){
         const {gemessen:m,satzzeit:sec}=blocks[i];
         sample.hidden=false;
         sample.textContent=Number.isInteger(m)&&m>0&&m<=value&&Number.isInteger(sec)&&sec>0
           ?(sec<60?sec+' s':Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s')+' · '+m+' von '+value+(value===1?' Satz':' Sätzen')+' gemessen'
           :'Keine Satzzeit erfasst';
       }
       row.querySelector('b').textContent=key==='rpe'&&n===1?label.replace('Ø ',''):label;
       meter.hidden=value===null;meter.max=max;meter.value=value??0;
       meter.setAttribute('aria-label',row.querySelector('span').textContent+' · '+({tage:'Trainingstage',saetze:'Sätze',minuten:'Cardio',rpe:'Anstrengung'})[key]);
       meter.setAttribute('aria-valuetext',row.querySelector('b').textContent);
     });
     const [a,b]=values.slice(-2),diff=Math.round((b-a)*10)/10;
     const unit=key==='tage'?(Math.abs(diff)===1?'Tag':'Tage'):key==='saetze'?(Math.abs(diff)===1?'Satz':'Sätze'):key==='minuten'?'Min.':(Math.abs(diff)===1?'Punkt':'Punkte');
     const partial=key==='rpe'&&blocks.slice(-2).some(x=>!Number.isInteger(x.rpe_anzahl)||x.rpe_anzahl!==x.tage);
     const delta=a===null||b===null?'Angaben für den Vergleich fehlen.':partial?'Kein direkter Vergleich bei unvollständigen Angaben.':diff===0?'Gleich geblieben.':fmt(Math.abs(diff))+' '+unit+(diff>0?' mehr.':' weniger.');
     recap.querySelector('.fw-delta').textContent='Letzte 7 Tage im Vergleich zu den 7 davor · '+delta+(key==='rpe'?' Nur eigene Einschätzungen zählen.':key==='saetze'?' Nur abgeschlossene Einheiten, Zeiten ohne Pausen.':'');
   };
   buttons.forEach(b=>b.onclick=()=>show(b.dataset.trend));
   show('tage');
 }
 const reflection=h.querySelector('.fw-reflex');
 if(reflection){
   const choices=reflection.querySelectorAll('[aria-pressed]');
   const tips=['Was hat gut funktioniert? Plane den gleichen freien Zeitraum für nächste Woche ein.','Plane bewusst Erholung ein. Besprich mit deinem Trainer, welche Einheit du kürzen oder weglassen kannst.','Wähle einen einzigen realistischen Termin. Du musst keine ausgefallenen Einheiten nachholen.'];
   fwWochenwahl(reflection,choices,tips);
 }
 h.querySelectorAll('[data-fw-zu]').forEach(b => b.onclick = async()=>{
  if(!b.isConnected)return;
  if(!FW.owner||FW.owner!==SVU?.id)return fwZu();
  if(FW.demo)return fwZu();
  const pending=h.querySelector('#fwW')?.confirmLeave;
  if(pending&&!(await pending()))return;
  if(!b.isConnected||!FW.owner||FW.owner!==SVU?.id||window.__svbcOut)return;
  const form=h.querySelector('.fw-ergb .fw-last');
  if(form?.hasPendingLoad?.()){
   if(document.querySelector('.sv-trainfrage[open]'))return;
   const owner=FW.owner;
   form.open=true;
   const discard=await fwVerwerfenFragen('Trainingslast verwerfen?',
    [['Dein Training bleibt gespeichert.','Nur die Änderungen an Dauer und Anstrengung im persönlichen Tagebuch gehen verloren.']],
    'Verwerfen','Weiter bearbeiten');
   if(!b.isConnected||!form.isConnected||FW.owner!==owner||SVU?.id!==owner||window.__svbcOut)return;
   if(!discard){form.querySelector('button').focus();return}
  }
  const saved=h.querySelector('#fwSek')?.fwPauseStand?.()||FW.restzeit;
  const heavy=fwSchwerAktuell(FW.d);
  const memory=heavy.length?{owner:FW.owner,rows:Object.fromEntries(heavy)}:FW.schwerZurueck;
  fwZu();
  if(memory&&memory.owner===SVU?.id)FW.schwerZurueck=memory;
  if(saved&&saved.owner===SVU?.id&&saved.end>Date.now())FW.pauseZurueck=saved;
 }); }

async function fwStart(dayChoice,kabine=false){
  window.svReportStep?.('pump');
  if(FW.demo&&!FW.demo.valid())return fwSitzungEnde();
  if(typeof fiJugend==='function'&&fiJugend()){fwSitzungEnde();return}
  const who=typeof SVU!=='undefined'?SVU?.id:null;
  if(fwEnergieFenster&&who!==fwEnergieFenster.uid)fwEnergieVergessen();
  if(FW.owner!==who){
   const saved=FW.pauseZurueck,memory=FW.schwerZurueck;
   fwSitzungEnde();FW.owner=who;
   if(who&&memory?.owner===who)FW.schwerZurueck=memory;
   if(who&&saved?.owner===who&&saved.end>Date.now())FW.restzeit=saved;
  }else fwZeitEnde();
  if(kabine&&!document.getElementById('fwHub')&&!document.querySelector('.hz-intro')&&typeof hzPartnerIntro==='function')hzPartnerIntro();
  const job=FW.anfrage={};
  const h = fwHub(); h.scrollTop=0; h.innerHTML = '<div class="fw-b"><p class="note">Lädt</p></div>';
  if(!who){fwZu();return}
  // Only reduce intensity. Never carry the health answer into storage or the workout RPC.
  if(dayChoice?.uid===who&&['rest','easy'].includes(dayChoice.mode)&&!['stop','rest'].includes(FW.modus)){
    FW.modus=dayChoice.mode;FW.teamAuto=false;FW.reserve={};
  }
  FW.wahl=FW.wahl||fwWahl(who);
  if(FW.wahl?.woche&&fwWochenwert(FW.wahl)===null){delete FW.wahl.woche;fwWahl(who)}
  if(!['coach','buch'].includes(FW.wahl?.art))return fwEinrichten(h,who,kabine);
  const d = await fwLaden(job); if(!fwSitzungAktuell(job)||!h.isConnected||FW.owner!==who||typeof SVU==='undefined'||SVU?.id!==who)return;
  if(!d || !d.darf || !d.plan){ fwTrennen(); h.innerHTML = `<div class="fw-b">${fwKopf('Training')}<h2>Kein Plan hinterlegt</h2><p>Gerade ist kein Trainingsplan mit Übungen hinterlegt.</p></div>`; return fwBinden(h); }
  fwPaarablage(d);
  if(FW.schwerZurueck){
    const heavy=fwSchwerAktuell(d,FW.schwerZurueck.rows);
    FW.schwerZurueck=null;
    if(heavy.length){
      FW.schwer=Object.fromEntries(heavy);FW.reserve={};
      if(!['rest','stop'].includes(FW.modus))FW.modus='easy';
    }
  }
  const localPause=fwPauseLokal('load',d);
  if(!FW.restzeit&&localPause)FW.restzeit=localPause;
  const pending=FW.restzeit;
  if(pending?.owner===who&&pending.unit===d.einheit?.id&&!d.einheit.fertig&&pending.end>Date.now()&&
     pending.day===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})&&
     pending.last===d.saetze?.at(-1)?.id&&pending.count===d.saetze.length){
    if(pending.plan===d.plan.id&&pending.paare?.length){
      FW.reihenfolge={owner:who,plan:d.plan.id,tag:pending.day,paare:[...pending.paare]};
    }
    for(const row of d.saetze){
      if(pending.plan!==d.plan.id||!pending.neuWaehlen?.includes(row.id))continue;
      FW.schwer??={};
      FW.schwer[row.uebung]={owner:who,unit:pending.unit,plan:d.plan.id,id:row.id};
      if(!['rest','stop'].includes(FW.modus))FW.modus='easy';
    }
  }
  const F = fwFolge(d), i = fwOffen(d), getan = (d.saetze || []).length, n = {}; (d.saetze || []).forEach(s => { n[s.uebung] = (n[s.uebung] || 0) + 1; });
  h.innerHTML = `<div class="fw-b fw-startb">${fwKopf('Fit-Inn · ' + d.plan.titel)}
    <h2>${d.einheit?.fertig?'Heute abgeschlossen':getan ? (i < 0 ? 'Alle Sätze geschafft' : 'Weiter geht es') : 'Bereit?'}</h2>
    ${getan&&i>=0&&!d.einheit?.fertig?`<section class="fw-wieder" data-fw-next ${['rest','stop'].includes(FW.modus)?'hidden':''}>
      <small>${getan} von ${F.length} Sätzen gespeichert</small>
      <strong>${fwE(F[i].u.titel)}</strong>
      <span>Paar ${F[i].paar+1} von ${d.plan.paare.length} · Satz ${F[i].satz} von ${d.plan.saetze}</span>
    </section>`:''}
    ${fwWoche(d)}
    ${fwRueckblick(d.verlauf)}
    <details class="fw-optionen"></details><details class="fw-geraet" hidden></details>
    ${i>=0?`<section class="fw-check"><h3>Intensität</h3><small class="fw-teaminfo" hidden></small>
    <div><button type="button" data-mode="plan">Nach Plan</button><button type="button" data-mode="easy">Locker</button><button type="button" data-mode="rest">Erholung</button><button type="button" data-mode="stop">Beschwerden</button></div><p role="status"></p><small class="fw-pausenblick" role="status"></small><small class="fw-paarzeit" hidden></small>
    <details class="fw-zeitfenster" hidden><summary style="line-height:1.4;padding:14px 0">Wie viel Zeit brauche ich?</summary><ol style="padding:0;list-style:none;font-variant-numeric:tabular-nums"></ol><small></small></details></section>`:''}
    <p>${fwE(`${d.plan.saetze} Sätze je Übung, ${d.plan.wdh_von} bis ${d.plan.wdh_bis} Wiederholungen. Die beiden Übungen eines Paars im Wechsel, dazwischen kurz Pause.`)}</p>
    <ol class="fw-liste">${d.plan.paare.map(paar => `<li>${paar.map(u => `<span class="${(n[u.k] || 0) >= d.plan.saetze ? 'ok' : ''}"><b>${fwE(u.titel)}</b><em>${(n[u.k] || 0)} von ${d.plan.saetze}</em></span>`).join('')}</li>`).join('')}</ol>
    <div class="fw-unten">${d.einheit?.fertig?'<button type="button" class="btn fw-haupt" id="fwBilanzHeute">Ergebnis ansehen</button>':i >= 0 ? `<button type="button" class="btn fw-haupt" id="fwLos">${getan ? 'Weiter trainieren' : 'Training starten'}</button>` : ''}
      ${getan&&!d.einheit?.fertig ? `<button type="button" class="btn ${i < 0 ? 'fw-haupt' : 'ghost'}" id="fwEnde">Training abschließen</button>` : ''}</div>
    ${fwGurtPanel()}
    ${fwSpitzenHtml(d)}</div>`;
  fwBinden(h);
  const entwurf=fwEndeNotiz(d,who);
  if(entwurf.read()){
    const btn=document.createElement('button');btn.type='button';btn.className='btn ghost';
    btn.textContent='Offenen Abschluss prüfen';btn.dataset.endePruefen='';
    h.querySelector('.fw-startb h2').after(btn);
    btn.onclick=()=>{if(btn.isConnected&&entwurf.read())fwAbschluss();else btn.remove()};
  }
  fwVerlaufEinrichten(h,d);
  fwVorlieben(h);
  if(!FW.demo&&FW.wahl.art==='coach'){
   fwDaten(h);
   const geraet=h.querySelector('.fw-geraet'),start=h.querySelector('#fwLos');
   if(geraet&&!geraet.hidden&&!geraet.dataset.appUpdate&&start){
    const link=document.createElement('button');link.type='button';link.className='btn ghost';
    link.textContent=(window.Capacitor?.getPlatform?.()==='ios'?'Apple Health':'Health Connect')+' nutzen?';
    link.onclick=()=>{geraet.open=true;geraet.querySelector('summary').focus()};
    start.after(link);
   }
  }
  fwCheck(h);
  const treff=document.createElement('div');h.querySelector('.fw-liste').after(treff);if(!FW.demo)fwTreff(treff);
  if(!FW.demo&&FW.wahl.art==='coach'&&typeof svTageskarte==='function'){
   const slot=document.createElement('div');h.querySelector('.fw-geraet').before(slot);svTageskarte(slot,d,'senior');
  }
  const planList=h.querySelector('.fw-liste');
  const footer=h.querySelector('.fw-unten');
  const check=h.querySelector('.fw-check');
  if(check){
    const overview=document.createElement('details');overview.className='fw-optionen fw-planbook';
    const title=document.createElement('summary');title.textContent='Trainingsplan · '+d.plan.paare.flat().length+(d.plan.paare.flat().length===1?' Übung · ':' Übungen · ')+F.length+' Sätze';
    const desc=planList.previousElementSibling;
    const heading=h.querySelector('h2');
    const resume=h.querySelector('.fw-wieder');
    if(!getan&&!d.einheit?.fertig&&d.plan.aktiv!==false){
     heading.textContent=d.plan.titel;
     if(kabine){
      heading.classList.add('fw-plan-title');
      h.querySelector('.fw-auge').hidden=true;
     }
     h.querySelector('.fw-auge').textContent='Fit-Inn · Heute';
    }
    const meter=document.createElement('progress');
    meter.max=Math.max(1,F.length);meter.value=Math.min(getan,F.length);
    meter.setAttribute('aria-label','Gespeicherte Sätze');
    title.append(meter);
    Array.from(planList.children).forEach((row,index)=>{
      row.dataset.station=(row.children.length>1?'Paar ':'Einzelübung ')+String(index+1).padStart(2,'0');
    });
    overview.append(title,desc,planList);
    const units=d.plan.paare.flat();
    overview.addEventListener('toggle',()=>{
     if(!overview.open||overview.dataset.loaded)return;
     overview.dataset.loaded='1';
     planList.querySelectorAll('li>span').forEach((row,index)=>{
      const u=units[index],name=row.querySelector('b');
      if(!u||!name)return;
      const button=document.createElement('button');
      button.type='button';button.className='fw-planbild';button.hidden=true;
      button.setAttribute('aria-label','Bild vergrößern für '+u.titel);
      button.setAttribute('aria-haspopup','dialog');
      name.before(button);
      fwFigurStart(button,u.k,true);
     });
    });
    const times=check.querySelector('.fw-paarzeit'),details=check.querySelector('.fw-zeitfenster');
    if(d.einheit?.fertig){
     check.remove();heading.after(footer,overview);
    }else if(d.plan.aktiv===false){
     heading.after(footer,overview);
    }else{
     heading.after(check,...(resume?[resume]:[]),footer,overview,details);
     const health=h.querySelector('.fw-geraet');
     if(health&&!health.hidden)footer.after(health);
     if(!details.contains(times))details.before(times);
    }
    const first=F[i];
    if(first&&!d.einheit?.fertig&&!h.querySelector('.fw-wieder')){
      const next=document.createElement('div');next.className='fw-origin';next.dataset.fwNext='';next.hidden=['rest','stop'].includes(FW.modus);
      const name=document.createElement('strong');
      name.textContent=first.u.titel;
      next.append('Satz '+first.satz+' von '+d.plan.saetze,name);
      check.before(next);
    }
    const lead=h.querySelector('[data-fw-next]');
    if(first&&lead&&!d.einheit?.fertig&&d.plan.aktiv!==false){
      const art=document.createElement('button');
      art.type='button';art.className='fw-lead-art';
      art.setAttribute('aria-label','Bild vergrößern für '+first.u.titel);
      art.setAttribute('aria-haspopup','dialog');
      lead.prepend(art);
      fwFigurStart(art,first.u.k,true);
    }
  }
  if(!FW.demo&&check?.isConnected&&FW.wahl?.art==='coach'&&!getan&&i>=0&&d.plan.aktiv!==false)fwKurzprofil(h,check);
  if(!check)h.querySelector('h2').after(footer);
  if(!FW.demo&&footer.isConnected&&(check?.isConnected||!check))fwCoachPanel(footer,d);
  const wieder=h.querySelector('.fw-wieder');
  if(d.plan.aktiv===false&&!d.einheit?.fertig){
    h.querySelector('#fwLos')?.remove();
    wieder?.remove();
    h.querySelector('[data-fw-next]')?.remove();
    h.querySelector('h2').textContent='Dieser Plan ist nicht mehr aktiv';
    const note=document.createElement('p');
    h.querySelector('.fw-check')?.remove();
    const ende=h.querySelector('#fwEnde');
    ende?.classList.replace('ghost','fw-haupt');
    note.textContent=getan ? (getan===1?'Ein Satz ist gespeichert.':getan+' Sätze sind gespeichert.')+' Du kannst die Einheit jetzt abschließen.' : 'Frag dein Trainerteam nach dem neuen Plan.';
    h.querySelector('h2').after(note);
  }
  if(wieder?.isConnected){
   if(!FW.restzeit)FW.restzeit=localPause;
   else if(localPause&&FW.restzeit.unit===localPause.unit&&FW.restzeit.last===localPause.last)
    FW.restzeit.end=Math.max(FW.restzeit.end,localPause.end);
  }
  fwRestzeit(wieder,d);
  if(wieder?.isConnected&&FW.restzeit&&FW.restzeit.end>Date.now()){
   const saved=FW.restzeit,btn=document.createElement('button');
   btn.type='button';btn.className='btn ghost';btn.textContent='Countdown öffnen';btn.id='fwResumePause';
   btn.onclick=()=>{
    wieder.querySelector('.fw-restzeit')?.fwAktualisieren?.();
    if(!btn.isConnected||FW.d!==d||FW.owner!==SVU?.id||FW.restzeit!==saved||
       saved.end<=Date.now()||['rest','stop'].includes(FW.modus))return;
    const row=d.saetze?.at(-1);
    if(!row?.id||row.id!==saved.last||d.einheit?.id!==saved.unit||d.einheit.fertig||
       d.saetze.length!==saved.count||d.plan?.aktiv===false||
       saved.day!==new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})||
       !d.plan.paare.flat().some(u=>u.k===row.uebung))return;
    // Bei einem Neustart kennen wir nur die gespeicherte Satzdauer, keine Puls-Zeitgrenzen.
    if(FW.letzter?.satzId!==row.id)FW.letzter={satzId:row.id,k:row.uebung,sekunden:row.dauer_s};
    FW.restzeit=null;fwPause(null,saved.end);
   };
   wieder.append(btn);
  }
  if(wieder?.isConnected)wieder.append(h.querySelector('#fwLos'));
  const los = h.querySelector('#fwLos'); if(los) los.onclick = () => { if(d.liste == null && !getan) return fwListeFragen(); fwSatz(); };
  const report=h.querySelector('#fwBilanzHeute');if(report)report.onclick=fwErgebnis;
  const en = h.querySelector('#fwEnde'); if(en) en.onclick = fwAbschluss;

  if(d.plan.aktiv!==false&&(!getan||d.einheit?.fertig))fwSportwahl(h,d,kabine);
}

function fwSportwahl(h,d,kabine){
 const owner=FW.owner,head=h.querySelector('.fw-startb h2');
 if(!head||!owner||owner!==SVU?.id||!d?.darf||typeof fiJugend==='function'&&fiJugend())return;
 const root=document.createElement('div');root.className='fw-sportwahl';
 root.setAttribute('role','group');root.setAttribute('aria-label','Trainingsart');
 root.innerHTML=fwSportCss()+`<span aria-current="true">Kraftplan</span><button type="button">Laufband</button><button type="button">Athletik</button>`;
 head.before(root);
 const valid=()=>root.isConnected&&FW.d===d&&owner===FW.owner&&SVU?.id===owner&&!window.__svbcOut;
 const blocked=()=>['stop','rest'].includes(FW.modus);
 const sync=()=>root.querySelectorAll('button').forEach(b=>b.disabled=blocked());
 sync();
 const check=h.querySelector('.fw-check');
 if(check)new MutationObserver(sync).observe(check,{attributes:true,attributeFilter:['aria-pressed'],subtree:true});
 root.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  if(valid()&&!blocked()&&!h.querySelector('.fw-zeitart'))fwZeitart(h,b.textContent,valid);
 });
 if(!kabine||blocked())return;
 const pane=head.parentElement,menu=document.createElement('section');
 menu.className='fw-kabine';
 menu.innerHTML=`<style>
 #fwHub .fw-startb.in-kabine>:not(.fw-kopf2,.fw-kabine),#fwHub .fw-startb:not(.in-kabine)>.fw-kabine,#fwHub .in-kabine .fw-back,#fwHub .fw-kabine~.fw-sportwahl{display:none!important}
 #fwHub .fw-kabine h2:focus{outline:none}
 #fwHub .fw-kabine h2{font:600 clamp(24px,6vw,34px)/1.15 system-ui;letter-spacing:-.04em;margin:12px 0 20px;color:#fafbf8}
 #fwHub .fw-kabine > button,#fwHub .fw-back{width:100%;display:flex;flex-direction:column;align-items:flex-start;text-align:left;justify-content:center;position:relative;isolation:isolate;overflow:hidden;padding:22px;min-height:clamp(165px,24svh,228px);border:0;border-radius:22px;background:#17221e;color:#fff;font:400 clamp(26px,7vw,34px)/1.1 Anton,system-ui;text-transform:uppercase;margin:0 0 14px}
 #fwHub .fw-kabine > button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
 #fwHub .fw-kabine > button:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#0b1415ed,transparent 95%)}
 #fwHub .fw-kabine > button small{display:block;color:#e0eae4;font:500 14px/1.5 system-ui;text-transform:none;margin-top:6px}
 #fwHub .fw-kabine > button span{font:600 14px system-ui;background:#bee1c9;color:#14251c;text-transform:none;border-radius:13px;padding:12px 16px;margin-top:22px}
 #fwHub .fw-back{font:500 16px system-ui;text-transform:none;padding:8px 0;min-height:44px;background:transparent;color:#bddac7}
 </style><h2 tabindex="-1">696 Pump Club</h2>
 <button type="button" class="fw-mainlift"><img src="fitness/studio.webp" fetchpriority="high" alt="">Krafttraining<small>${fwE(d.plan.titel)} · ${d.plan.paare.flat().length} Übungen</small><span>${d.einheit?.fertig?'Ergebnis':d.saetze?.length?'Weiter zum Plan':'Zum Plan'} →</span></button>
 <button type="button"><img src="partner/fitinn-cardio.webp" alt="">Cardio<small>Laufband</small></button>
 <button type="button"><img src="partner/fitinn-rolle.webp" alt="">Athletikkurs<small>Mit Niklas</small></button>
 ${d.plan.id==='probe'?'':'<button type="button"><img src="partner/fitinn-eigen.webp" alt="">Individuell<small>Meine Pläne</small></button>'}`;
 const back=document.createElement('button');back.type='button';back.className='fw-back';back.textContent='‹ Trainingsart';
 pane.querySelector('.fw-kopf2').after(menu,back);
 const show=on=>{
  if(!valid())return;
  if(!on||blocked())menu.querySelectorAll('.fwTeamLevel,.fw-teamextras').forEach(el=>el.open=false);
  pane.classList.toggle('in-kabine',on&&!blocked());h.scrollTop=0;
  (pane.classList.contains('in-kabine')?menu.querySelector('h2'):back).focus({preventScroll:true});
 };
 back.onclick=()=>show(true);
 const modes=root.querySelectorAll('button');
 menu.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{if(!valid())return;if(!i||blocked())show(false);else if(i===3)fwEigen(h,owner,valid);else modes[i-1].click()});
 if(!FW.demo)menu.querySelector('.fw-mainlift').insertAdjacentHTML('afterend',fwTrainingLevel(d.verlauf?.einheiten,d.verlauf?.bonus_xp));
 show(true);
 if(!FW.demo&&d.plan.id!=='probe'&&typeof hzFitEinstieg==='function')hzFitEinstieg(h,menu,owner,valid);
 fwTeamLeiste(menu,valid);
 if(!FW.demo&&d.plan.id!=='probe'){
  const nav=document.createElement('nav');nav.className='fw-dock';nav.setAttribute('aria-label','Pump Club');menu.append(nav);
  const tab=(label,path,click)=>{
   const btn=document.createElement('button');btn.type='button';
   btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'+label;
   btn.onclick=()=>{if(valid())click()};nav.append(btn);return btn;
  };
  tab('Start','M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',()=>show(true)).setAttribute('aria-current','page');
  const feed=tab('Feed','M3 4h18v13H9l-6 4Z M8 9h8M8 13h5',()=>window.svSportFeed(owner));window.svFeedBadge?.(feed,owner);
  tab('Gruppe','M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M16 5a4 4 0 0 1 0 7M18 15q4 1 4 6',()=>fwTreffpunkt());
  if(window.svRingside&&fwSb()?.auth){
   window.svPackIntro?.('fit',owner,valid);
   const album=tab('Bank','M2 11h20v4H2Z M6 15l-2 5h4M18 15l2 5h-4M5 7h14M5 5v4M19 5v4M2 6v2M22 6v2',()=>{});album.setAttribute('aria-label','Bank · Trainingsbank und Mörlini');
   album.onclick=()=>{if(valid())window.svRingside(valid,xp=>{
    if(!valid()||!d.verlauf)return;
    d.verlauf.bonus_xp=xp;
    const level=menu.querySelector('.fw-level');
    if(level)level.outerHTML=fwTrainingLevel(d.verlauf.einheiten,xp);
   },{plan:d.plan,blocks:d.verlauf?.bloecke,
     history:host=>fwVerlaufEinrichten(host,d),
     feed:()=>{if(valid())void window.svSportFeed(owner)},
     badge:el=>window.svFeedBadge?.(el,owner),
     open:()=>{if(valid())show(false)},
     health:h.querySelector('.fw-geraet:not([hidden])')?()=>{
      if(!valid())return;
      show(false);const sensor=h.querySelector('.fw-geraet:not([hidden])');
      if(sensor){sensor.open=true;sensor.querySelector('summary')?.focus();sensor.scrollIntoView({block:'start'})}
     }:null})};
  }
  if(typeof fwSb==='function'&&fwSb()?.auth)fwTeamLevel(menu,owner,valid);
 }
}

function fwTeamLevel(menu,owner,valid){
 const box=document.createElement('details');
 box.className='fwTeamLevel';
 box.innerHTML='<summary>Fitnessprofile<span>Teamlevel ansehen</span></summary><section></section>';
 (menu.querySelector('.fw-teamextras')||menu).append(box);
 const body=box.lastChild;
 let seq=0,expiry;
 const clear=()=>{seq++;clearTimeout(expiry);body.replaceChildren()};
 const hide=()=>{clear();box.open=false;clearInterval(guard);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',hide)};
 const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 async function load(team=null,on=null){
  clear();
  if(!valid()||!box.open||document.hidden||FW.demo)return;
  const id=seq;
  const current=()=>id===seq&&box.open&&valid()&&!document.hidden&&!FW.demo;
  const msg=add(body,'p',on===null?'Team wird geladen …':'Auswahl wird gespeichert …');
  expiry=setTimeout(hide,60000);
  try{
   const {data,error}=await fwSb().rpc('fi_teamlevel',{p_konto:owner,p_team:team,p_an:on});
   if(!current())return;
   if(error||!data||!Array.isArray(data.personen))throw Error();
   msg.textContent=(data.team==='1'?'Erste':'Zweite')+' · Wenn du mitmachst, sieht dein Team deinen Kurznamen, dein Level, deinen Patch und dein freigegebenes Onlinefoto.';
   const toggle=add(body,'button',data.aktiv?'Profil ausblenden':'Mein Level teilen');
   if(data.andere)add(body,'small','Deine Freigabe für die frühere Mannschaft ruht. Bei Rückkehr gilt sie wieder.');
   if(data.andere){
    const forget=add(body,'button','Frühere Freigabe löschen');forget.type='button';
    forget.onclick=()=>{if(current())load(null,false)};
   }
   toggle.type='button';toggle.onclick=()=>{if(current())load(data.team,!data.aktiv)};
   add(body,'small','Pro Trainingstag zählt ein Abschluss. Booster erhöhen nur dein persönliches Level.');
   if(!data.personen.length)add(body,'p','Noch niemand hat ein Level geteilt.');
   const titles=['Rookie','Challenger','Fighter','Powerhouse','Machine','Elite','Local Hero','Club Legend'];
   for(const person of data.personen){
    const rank=Math.min(7,person.level-1);
    const card=add(body,'details',''),head=add(card,'summary','');
    const avatar=add(head,'b',person.name?.slice(0,1)||'?');
    if(/^data:image\/jpeg;base64,/.test(person.foto||'')){
     const img=new Image();img.alt='';img.onload=()=>{if(current())avatar.replaceChildren(img)};img.src=person.foto;
    }
    add(head,'strong',person.ich?'Du':person.name);
    add(head,'span','Level '+person.level);
    const patch=add(head,'i','');patch.setAttribute('aria-hidden','true');
    patch.style.backgroundPosition=(rank%4*100/3)+'% '+(rank>=4?100:0)+'%';
    add(card,'p',titles[rank]+' · '+(rank===7?'Höchster Patch':'Nächster Patch ab Level '+(person.level+1)));
   }
  }catch{
   if(!current())return;
   msg.textContent='Teamprofil gerade nicht verfügbar.';
   const retry=add(body,'button','Erneut laden');retry.type='button';retry.onclick=()=>load();
  }
 }
 let guard;
 box.ontoggle=()=>{
  clearInterval(guard);clear();
  document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',hide);
  if(!box.open)return;
  document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',hide);
  guard=setInterval(()=>{if(!valid()||FW.demo||!box.isConnected){clearInterval(guard);hide()}},500);
  load();
 };
}

function fwTeamLeiste(menu,valid){
 if(FW.demo||typeof fwSb!=='function'||!fwSb()?.auth)return;
 const owner=FW.owner,line=document.createElement('section');
 line.className='fw-teamlive';
 line.innerHTML='<details hidden><summary><b></b>Jetzt im Training</summary><p></p></details><details class="fw-teamextras"><summary aria-label="Team und Sichtbarkeit" title="Team und Sichtbarkeit"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></summary><label><input type="checkbox">Mich beim Training zeigen</label><small>Nur dein Team sieht Foto und Kurzname, solange der Timer läuft und bis zu 1 Minute danach.</small></details>';
 const heading=menu.querySelector('h2');
 heading.after(line);
 const extras=line.querySelector('.fw-teamextras');
 if(extras){
  line.prepend(heading);
  extras.addEventListener('toggle',()=>{if(!extras.open)extras.querySelector('.fwTeamLevel')?.removeAttribute('open')});
  extras.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&extras.open){
    e.preventDefault();e.stopPropagation();extras.open=false;extras.firstElementChild.focus();
   }
  });
 }
 const check=line.querySelector('input'),list=line.querySelector('details');
 check.checked=FW.teilen===owner;
 check.onchange=()=>{if(valid()){FW.teilen=check.checked?owner:null;if(!check.checked)FW.liveAus?.()}};
 let expiry,seq=0;
 const clear=()=>{clearTimeout(expiry);list.hidden=true;list.querySelector('b').replaceChildren();list.querySelector('p').textContent=''};
 const draw=(items,start)=>{
  clear();
  const live=items.filter(x=>x.sek*1000>Date.now()-start);
  if(!live.length)return;
  list.hidden=false;
  list.querySelector('p').textContent=live.map(x=>x.name).join(' · ');
  for(const x of live.slice(0,5)){
   const a=document.createElement('i');a.title=x.name;a.textContent=x.name.slice(0,1);
   if(x.foto?.startsWith('data:image/jpeg;base64,')){
    const pic=new Image();pic.alt='';pic.onload=()=>a.replaceChildren(pic);pic.src=x.foto;
   }
   list.querySelector('b').append(a);
  }
  expiry=setTimeout(()=>draw(live,start),Math.max(1,start+Math.min(...live.map(x=>x.sek))*1000-Date.now()));
 };
 const refresh=async()=>{
  const id=++seq,start=Date.now();
  if(!valid()||!line.isConnected){clearInterval(task);document.removeEventListener('visibilitychange',refresh);clear();return}
  if(document.hidden||!line.getClientRects().length){clear();return}
  try{
   const r=await fwSb().rpc('fitinn_live_team');
   if(id===seq&&valid()&&!document.hidden&&!r.error&&Array.isArray(r.data))draw(r.data,start);
  }catch{}
 };
 const task=setInterval(refresh,20000);
 document.addEventListener('visibilitychange',refresh);refresh();
}
function fwTeamZeit(lauf,bericht=()=>{}){
 if(FW.demo||!FW.owner||FW.teilen!==FW.owner||SVU?.id!==FW.owner||!lauf())return;
 FW.liveAus?.();
 const sb=fwSb(),p_konto=FW.owner,p_sitzung=crypto.randomUUID();
 let aus=false;
 const send=async p_an=>{
  try{const r=await sb.rpc('fitinn_live_setzen',{p_konto,p_sitzung,p_an});return !r.error&&r.data===true}
  catch{return false}
 };
 const stop=()=>{
  if(aus)return;
  aus=true;clearInterval(task);window.removeEventListener('pagehide',stop);
  if(FW.liveAus===stop)FW.liveAus=null;
  send(false);
 };
 const pulse=async()=>{
  if(aus||SVU?.id!==p_konto||FW.owner!==p_konto||FW.teilen!==p_konto||!lauf())return stop();
  const ok=await send(true);
  if(aus){send(false);return}
  if(!lauf()||FW.teilen!==p_konto||SVU?.id!==p_konto||FW.owner!==p_konto)return stop();
  bericht(ok);
 };
 const task=setInterval(pulse,25000);FW.liveAus=stop;window.addEventListener('pagehide',stop);pulse();
 return stop;
}
function fwSportCss(){return `<style>
 #fwHub .fw-sportwahl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#202826;border-radius:18px;padding:4px;gap:2px;margin:6px 0 16px}
 #fwHub .fw-sportwahl :is(button,span){display:grid;place-items:center;min-height:46px;color:#ebf3ee;background:transparent;border:none;box-shadow:none;padding:0;letter-spacing:-.02em;border-radius:14px;font:inherit;font-weight:600;font-size:clamp(14px,3.8vw,16px)}
 #fwHub .fw-sportwahl span,#fwHub .fw-zeitart button[data-main]{background:#c7dfbb;color:#17241e}
 @media(max-height:740px){
 #fwHub .fw-startb:has(.fw-sportwahl)>.fw-unten:not(:empty){padding:4px 8px!important;margin-block:0!important;gap:4px!important}
 #fwHub .fw-startb:has(.fw-sportwahl)>.fw-unten strong{font-size:18px!important}
 #fwHub .fw-startb:has(.fw-sportwahl)>.fw-auge{display:none!important}
 #fwHub .fw-startb>.fw-sportwahl{margin:0 0 4px;padding:2px}
 #fwHub .fw-startb>.fw-sportwahl+h2{margin:0 0 4px!important;font-size:23px!important}
 #fwHub .fw-startb:has(>.fw-sportwahl){row-gap:7px!important}
 #fwHub .fw-startb:has(.fw-sportwahl)>.fw-check{margin-block:0!important;padding-block:0!important;row-gap:6px!important}
 #fwHub .fw-startb:has(.fw-sportwahl)>.fw-check p{margin-block:4px!important}
 }
 #fwHub .fw-sportwahl button:disabled{color:#a6aca8}
 #fwHub .fw-zeitart{width:min(440px,94vw);max-width:94vw;max-height:88dvh;box-sizing:border-box;margin:auto;padding:clamp(16px,5vw,28px);border:none;border-radius:26px;background:#1b2221;color:#f5f8f2;text-align:center;color-scheme:dark;overscroll-behavior:contain}
 #fwHub .fw-zeitart::backdrop{background:rgb(8 14 12 / .77)}
 #fwHub .fw-zeitart h2{color:#f5f8f2;margin:8px 0 16px;font-size:30px}
 #fwHub .fw-zeitart small{color:#c7dfbb;text-transform:uppercase;letter-spacing:.11em;font-size:13px;font-weight:620}
 #fwHub .fw-zeitart [role=timer]{display:block;font-variant-numeric:tabular-nums;font-weight:560;font-size:clamp(40px,11vw,62px);letter-spacing:-.045em;line-height:1.3;color:#dcedce}
 #fwHub .fw-zeitart :is(p,label){color:#ccd7d3;font-size:15px;line-height:1.44;text-wrap:pretty;margin:12px auto}
 #fwHub .fw-zeitart button,#fwHub .fw-zeitart input{display:block;font:inherit;font-size:16px;box-sizing:border-box;border:0;border-radius:16px;width:100%;margin:10px 0 0;padding:12px;min-height:50px;color:#f5f8f2;background:#323d39;text-align:center;font-weight:600}
 #fwHub .fw-zeitart [data-club]{margin:14px 0 18px}
 #fwHub .fw-zeitart button[data-save]{background:#c7dfbb;color:#17241e}
 #fwHub .fw-zeitart [data-saved]{font-size:14px;margin:6px auto;line-height:1.35}
 #fwHub .fw-zeitart [data-saved][data-ok]{color:#c7dfbb;font-size:17px;font-weight:600}
 #fwHub .fw-zeitart [data-localinfo]{display:block;text-transform:none;color:#c5d3cd;letter-spacing:0;font:400 14px/1.4 system-ui}
 #fwHub .fw-zeitart [data-log] summary{cursor:pointer;min-height:44px;padding:12px 0;color:#c7dfbb}
 #fwHub .fw-zeitart [data-log] ol{margin:0;padding:0;list-style:none;font-variant-numeric:tabular-nums}
 #fwHub .fw-zeitart [data-log] li{padding:10px 0;border-bottom:1px solid #ffffff20}
 #fwHub .fw-zeitart button[data-close]{background:transparent}
 #fwHub .fw-zeitart [data-sync][hidden]{display:none}
 #fwHub .fw-zeitart [data-sync]{display:flex;align-items:center;text-align:left;gap:12px;font:500 15px/1.35 system-ui;color:#dbe8dd;min-height:48px}
 #fwHub .fw-zeitart [data-sync] input{width:24px;height:24px;min-height:0;flex:none;accent-color:#c7dfbb}
 #fwHub .fw-zeitart [data-split]{display:block;letter-spacing:0;text-transform:none;font-size:16px;margin:6px 0 16px}
 #fwHub .fw-zeitart output{display:block;font:550 16px/1.55 system-ui;color:#dcedce;font-variant-numeric:tabular-nums}
 #fwHub .fw-zeitart [data-sync]~small,#fwHub .fw-zeitart .fw-kursquelle{display:block;font:400 14px/1.4 system-ui;text-transform:none;letter-spacing:normal;margin-top:8px}
 #fwHub .fw-zeitart [hidden]{display:none}
 #fwHub :is(.fw-zeitart,.fw-sportwahl) :focus-visible{outline:2px solid #fff;outline-offset:-3px}
 </style>`}
// Technische Eingangsprüfung wie beim Ruhepuls. Keine Trainingszone.
function fwUhrPulsGueltig(n){return Number.isFinite(n)&&n>=1&&n<=300}
async function fwPulsProbe(sensor,uid,valid,source){
    const now=Date.now(),fromMs=String(now-900000),toMs=String(now);
    const r=await fwGeraeteLesen(uid,valid,()=>sensor.fitnessWeek({account:uid,metric:'pulse',fromMs,toMs}));
    if(!valid())return;
    if(!fwUhrPulsGueltig(r?.meanBpm))
     return 'Kein Pulswert verfügbar. Prüfe die Freigabe und synchronisiere deine Uhr. Du kannst auch ohne Uhr starten.';
    else if(r.fromMs!==fromMs||r.toMs!==toMs)return 'Zeitraum nicht bestätigt. Bitte erneut prüfen.';
    const recentFrom=String(now-60000);
    const latest=await fwGeraeteLesen(uid,valid,()=>sensor.fitnessWeek({account:uid,metric:'pulse',fromMs:recentFrom,toMs}));
    if(!valid())return;
    if((latest?.meanBpm!=null||latest?.fromMs!=null||latest?.toMs!=null)&&(latest?.fromMs!==recentFrom||latest?.toMs!==toMs))
      return 'Zeitfenster der letzten Minute nicht bestätigt. Bitte erneut prüfen.';
    const stamp=new Date(now).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    if(!fwUhrPulsGueltig(latest?.meanBpm))
      return source+' liefert Pulswerte aus den letzten 15 Minuten. Für die Minute bis '+stamp+' Uhr fehlt ein Wert. Starte die Aufzeichnung auf deiner Uhr und prüfe erneut.';
    return source+' liefert Pulswerte. Ø '+Math.round(latest.meanBpm)+' bpm in der Minute bis '+stamp+' Uhr. Kein Live-Puls.';
}
function fwPulsDrittel(start,stop){
 const ms=stop-start;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(stop)||start<=0||ms<180000||ms>14400000)return [];
 const edge=i=>String(start+Math.floor(ms*i/3));
 return ['Anfang','Mitte','Ende'].map((label,i)=>({label,fromMs:edge(i),toMs:edge(i+1)}));
}
function fwZeitStand(owner,now=Date.now()){
 if(!owner)return null;
 const key='fitinn-aktiv-v1:'+owner;
 try{
  const raw=localStorage.getItem(key);
  if(raw===null)return null;
  let x;
  try{x=JSON.parse(raw)}catch{}
  if(x&&['Athletik','Laufband'].includes(x.sport)&&typeof x.warm==='boolean'&&
   Number.isSafeInteger(x.phaseStart)&&x.phaseStart>0&&x.phaseStart<=now&&now-x.phaseStart<6*3600000&&
   Number.isSafeInteger(x.total)&&x.total>=0&&x.total<=now-x.phaseStart&&
   Number.isSafeInteger(x.warmMs)&&x.warmMs>=0&&x.warmMs<=x.total+(x.since===null?0:now-x.since)&&
   (x.warmEnd===null?x.warmMs===0&&(!x.warm||x.sport==='Athletik'):
    x.sport==='Athletik'&&!x.warm&&x.warmMs>=1000&&Number.isSafeInteger(x.warmEnd)&&
    x.warmEnd>=x.phaseStart+x.warmMs&&x.warmEnd<=(x.since===null?x.pauseTime:now))&&
   (x.since===null?Number.isSafeInteger(x.pauseTime)&&x.pauseTime>=x.phaseStart&&x.pauseTime<=now:
    Number.isSafeInteger(x.since)&&x.since>=x.phaseStart+x.total&&x.since<=now))return x;
  if(localStorage.getItem(key)===raw)localStorage.removeItem(key);
 }catch{}
 return null;
}
function fwPausenStart(owner){
 try{
  const row=JSON.parse(localStorage.getItem('fitinn-pause-v1:'+owner));
  if(!row?.last||!Number.isSafeInteger(row.end)||row.end<=Date.now()||row.end-Date.now()>3600000||
    row.day!==new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}))return null;
  const choice=fwWahl(owner);
  return choice?.pauseMerken&&['coach','buch'].includes(choice.art)?row:null;
 }catch{return null}
}
function fwOffenerEntwurf(owner){
 try{
  if(!owner||owner!==SVU?.id||localStorage.getItem('fitinn:satz:erlaubt:'+owner)!=='1')return;
  const key='fitinn:satz:lokal:'+owner,row=JSON.parse(localStorage.getItem(key));
  if(!row)return;
  const [uid,day,plan,unit,ids]=JSON.parse(row.stamp),now=Date.now();
  if(uid!==owner||!Number.isSafeInteger(row.at)||row.at>now||now-row.at>=3600000||
     day!==new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})){
   localStorage.removeItem(key);return;
  }
  if(Array.isArray(ids)&&Number.isInteger(row.wdh)&&row.wdh>=1&&row.wdh<=200)
   return {plan,unit,ids,stamp:row.stamp};
 }catch{}
}
function fwWiederStart(owner,d){
 fwWiederStart.pruefung=null;
 fwWiederStart.sicht?.abort();
 fwWiederStart.sicht=null;
 fwWiederStart.warte?.disconnect();
 fwWiederStart.warte=null;
 if(!owner||owner!==SVU?.id||!d?.ok||!d.darf||FI.d!==d||fiJugend()||FW.demo||window.__svbcOut||
    document.querySelector('#fwHub')||typeof P696Tracker!=='undefined'&&P696Tracker.state().run)return;
 const x=fwZeitStand(owner);
 const own=!x&&d.teilnahme?.status==='aktiv'&&fwEigenEntwurf(owner);
 const pause=!x&&!own&&d.teilnahme?.status==='aktiv'&&fwPausenStart(owner);
 const draft=!x&&!own&&!pause&&d.teilnahme?.status==='aktiv'&&fwOffenerEntwurf(owner);
 if(!x&&!own&&!pause&&!draft)return;
 function wartenAufAnzeige(){
  const controller=fwWiederStart.sicht=new AbortController();
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)return;
   controller.abort();
   if(fwWiederStart.sicht===controller&&owner===SVU?.id&&FI.d===d)fwWiederStart(owner,d);
  },{signal:controller.signal});
 }
 if(document.hidden)return wartenAufAnzeige();
 // Ein Hinweis beim Kaltstart darf die laufende Einheit nicht verdecken.
 const blockiert=()=>document.querySelector('dialog[open],#overlay.open');
 if(blockiert()){
  const warten=new MutationObserver(()=>{
   if(fwWiederStart.warte!==warten)return;
   const passt=owner===SVU?.id&&FI.d===d&&!window.__svbcOut&&!document.querySelector('#fwHub');
   if(passt&&blockiert())return;
   warten.disconnect();fwWiederStart.warte=null;
   if(passt&&(own||pause||draft||fwZeitStand(owner)?.phaseStart===x.phaseStart))fwWiederStart(owner,d);
  });
  fwWiederStart.warte=warten;
  warten.observe(document.body,{subtree:true,childList:true,attributeFilter:['open','class']});
  return;
 }
 if(draft){
  if(fwWiederStart.angebot===owner||!fwWahl(owner)||['rest','stop'].includes(FW.modus))return;
  const token=fwWiederStart.pruefung={};
  return (async()=>{
   let result;
   try{result=await fwSb().rpc('fitinn_workout')}catch{return}
   const latest=result?.data;
   if(token!==fwWiederStart.pruefung||owner!==SVU?.id||FI.d!==d||!d.darf||d.teilnahme?.status!=='aktiv'||
      fiJugend()||FW.demo||window.__svbcOut||document.querySelector('#fwHub')||
      typeof P696Tracker!=='undefined'&&P696Tracker.state().run||fwZeitStand(owner)||fwEigenEntwurf(owner)||fwPausenStart(owner)||
      result?.error||!latest?.darf||!latest.plan||latest.plan.aktiv===false||latest.einheit?.fertig||
      latest.plan.id!==draft.plan||(latest.einheit?.id??null)!==draft.unit||
      JSON.stringify(latest.saetze?.map(s=>s.id))!==JSON.stringify(draft.ids)||fwOffenerEntwurf(owner)?.stamp!==draft.stamp)return;
   if(document.hidden)return wartenAufAnzeige();
   if(blockiert())return fwWiederStart(owner,d);
   fwWiederStart.angebot=owner;
   await fwStart();
   const los=document.querySelector('#fwHub #fwLos'),data=FW.d;
   if(!los||los.disabled||!data?.darf||data.einheit?.fertig||data.plan?.aktiv===false||FW.owner!==owner||
      owner!==SVU?.id||FI.d!==d||fiJugend()||FW.demo||document.hidden||blockiert()||FW.restzeit||
      ['stop','rest'].includes(FW.modus)||fwOffenerEntwurf(owner)?.stamp!==draft.stamp)return;
   const next=fwFolge(data)[fwOffen(data)];
   if(next&&fwSatzStempel(owner,data,next,fwEmpfehlung(data,next.u,next.satz))===draft.stamp)los.click();
  })();
 }
 if(pause){
  const token=fwWiederStart.pruefung={};
  return (async()=>{
   let result;
   try{result=await fwSb().rpc('fitinn_workout')}catch{return}
   const latest=result?.data,stored=fwPausenStart(owner);
   if(token!==fwWiederStart.pruefung||owner!==SVU?.id||FI.d!==d||!d.darf||d.teilnahme?.status!=='aktiv'||
      fiJugend()||FW.demo||window.__svbcOut||document.querySelector('#fwHub')||
      typeof P696Tracker!=='undefined'&&P696Tracker.state().run||fwZeitStand(owner)||fwEigenEntwurf(owner)||
      result?.error||!latest?.darf||!latest.plan||latest.plan.aktiv===false||!latest.einheit?.id||latest.einheit.fertig||
      latest.saetze?.at(-1)?.id!==pause.last||stored?.last!==pause.last||stored.end!==pause.end||
      pause.plan!=null&&pause.plan!==latest.plan.id)return;
   if(document.hidden)return wartenAufAnzeige();
   if(blockiert())return fwWiederStart(owner,d);
   return fwStart();
  })();
 }
 if(own){
  fwSitzungEnde();FW.owner=owner;FW.modus='plan';
  FW.wahl=fwWahl(owner)||{art:'buch'};
  const hub=fwHub();
  fwEigen(hub,owner,()=>hub.isConnected&&FW.owner===owner&&owner===SVU?.id&&!window.__svbcOut&&!fiJugend(),true);
  return
 }
 if(d.teilnahme?.status!=='aktiv'){
  if(x.sport==='Athletik'&&fiKursHeute(d))fwKursDirekt(owner,d);
  return;
 }
 fwSitzungEnde();FW.owner=owner;FW.modus='plan';FW.wahl=fwWahl(owner)||{art:'buch'};
 const h=fwHub();h.innerHTML=fwSportCss();
 fwZeitart(h,x.sport,()=>FW.owner===owner&&owner===SVU?.id&&h.isConnected&&!window.__svbcOut,true,true,true);
}
function fwKursDirekt(owner,d){
 if(!owner||owner!==SVU?.id||fiJugend()||FI.d!==d||!fiKursHeute(d)||document.getElementById('fwHub')||FW.demo||window.__svbcOut)return false;
 fwSitzungEnde();FW.owner=owner;FW.modus='plan';FW.wahl=fwWahl(owner)||{art:'buch'};
 const h=fwHub();h.innerHTML=fwSportCss();
 fwZeitart(h,'Athletik',()=>FW.owner===owner&&owner===SVU?.id&&h.isConnected&&!window.__svbcOut,true,d.teilnahme.status==='aktiv');
 return true;
}
function fwLast(host,valid,minutes=null,effort=null,sessionId=null,kind=null,started=null){
 const timed=Number.isSafeInteger(started)&&started>0&&started<=Date.now();
 const account=SVU?.id,stamp=timed?new Date(started):new Date();
 let date=stamp.toLocaleDateString('sv-SE');
 const session=sessionId?'plan-'+sessionId:'zeit-'+stamp.getTime();
 const box=document.createElement('details');box.className='fw-last';
 box.innerHTML=`<summary>Persönliche Trainingslast</summary>
 <p>Wie anstrengend war die ganze Einheit? Zähle Aufwärmen und Satzpausen mit, längere Unterbrechungen nicht.</p>
 <label>Gesamtdauer in Minuten<input type="text" inputmode="numeric" autocomplete="off" maxlength="3"></label>
 <label>Anstrengung<select><option value="">Auswählen</option>${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' von 10</option>').join('')}</select></label>
 <output aria-live="polite"></output><p>Nur für deinen eigenen Vergleich. Optional für sieben Tage im persönlichen Tagebuch auf diesem Gerät speichern. Der erste Eintrag pro Tag zählt für deine Wochen-XP in Health. Dauer und Anstrengung ändern die Punkte nicht.</p>`;
 const startNote=document.createElement('p');
 if(timed&&date!==new Date().toLocaleDateString('sv-SE')){
  startNote.textContent='Training vom '+stamp.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' · Es zählt der Starttag.';
  box.querySelector('summary').after(startNote);
 }
 const duration=box.querySelector('input'),rating=box.querySelector('select'),out=box.querySelector('output');
 if(Number.isInteger(minutes)&&minutes>0&&minutes<=999)duration.value=String(minutes);
 if(Number.isInteger(effort)&&effort>=1&&effort<=10)rating.value=String(effort);
 function update(){
  const m=duration.value.trim(),r=Number(rating.value);
  out.textContent='';
  if(!valid()||!box.isConnected||!m)return;
  if(!/^[1-9][0-9]{0,2}$/.test(m)){out.textContent='Gib ganze Minuten ein.';return}
  if(!Number.isInteger(r)||r<1||r>10)return;
  out.textContent=m+' Min. × '+r+' = '+(Number(m)*r).toLocaleString('de-DE')+' Belastungseinheiten';
 }
 const save=document.createElement('button'),note=document.createElement('p');
 save.type='button';save.textContent='In Health speichern';note.setAttribute('role','status');
 if(account&&!FW.demo&&!SVU.jugend_spieler)box.append(save,note);
 // Die gleiche Einheit kann vor einem Tag- oder Zeitzonenwechsel gespeichert worden sein.
 const sessionDays=book=>{
  const days=[],day=new Date();
  day.setHours(12,0,0,0);
  for(let i=0;i<7;i++,day.setDate(day.getDate()-1)){
   const key=day.toLocaleDateString('sv-SE'),rows=book?.[key]?.sessions;
   if(Array.isArray(rows)&&rows.some(x=>x?.id===session))days.push(key);
  }
  return days;
 };
 let savedSession=null;
 if((sessionId||timed)&&account&&!FW.demo&&!SVU.jugend_spieler&&valid()&&!window.__svbcOut){
  try{
   const book=JSON.parse(localStorage.getItem('sv-journal-v1:'+account)||'{}');
   const found=sessionDays(book);
   if(found.length===1&&found[0]!==date){
    date=found[0];
    startNote.textContent='Schon im Tagebuch am '+date.split('-').reverse().join('.')+'. Änderungen bleiben an diesem Tag.';
    box.querySelector('summary').after(startNote);
   }
   const stored=book?.[date]?.sessions;
   const previous=Array.isArray(stored)&&stored.find(row=>row?.id===session);
   if(previous&&Number.isInteger(previous.min)&&previous.min>0&&previous.min<=999&&Number.isInteger(previous.rpe)&&previous.rpe>=1&&previous.rpe<=10){
    savedSession=JSON.stringify(previous);
    duration.value=String(previous.min);rating.value=String(previous.rpe);
    save.textContent='Eintrag aktualisieren';
    note.textContent='Aus deinem Tagebuch auf diesem Gerät.';
   }
  }catch{note.textContent='Dein Tagebuch konnte nicht geladen werden.'}
 }
 const state=()=>duration.value.trim()+'|'+rating.value;
 let baseline=state();
 box.hasPendingLoad=()=>save.isConnected&&state()!==baseline;
 save.onclick=()=>{
  if(!account||!box.isConnected||!valid()||window.__svbcOut||FW.demo||SVU?.id!==account||SVU.jugend_spieler||document.hidden)return;
  const m=duration.value.trim(),r=Number(rating.value);
  if(!/^[1-9][0-9]{0,2}$/.test(m)||!Number.isInteger(r)||r<1||r>10){note.textContent='Bitte Dauer und Anstrengung angeben.';return}
  try{
   const key='sv-journal-v1:'+account;
   const book=JSON.parse(localStorage.getItem(key)||'{}');
   if(!book||typeof book!=='object'||Array.isArray(book))throw Error();
   if(sessionDays(book).some(key=>key!==date)){
    note.textContent='Diese Einheit steht bereits an einem anderen Tag. Prüfe dein Tagebuch in Health.';
    return;
   }
   const day=book[date]||{},entries=day.sessions||[];
   if(!Array.isArray(entries))throw Error();
   const matches=entries.filter(x=>x?.id===session);
   if(matches.length>1||(matches.length?JSON.stringify(matches[0]):null)!==savedSession){
    note.textContent='Dieser Eintrag wurde im Tagebuch geändert oder gelöscht. Deine Eingabe wurde nicht gespeichert. Prüfe den Tag in Health.';
    return;
   }
   const entry={...matches[0],id:session,min:Number(m),rpe:r,...(kind?{kind}:{})};
   day.sessions=matches.length?entries.map(x=>x?.id===session?entry:x):[...entries,entry];
   book[date]=day;
   const cutoff=new Date();cutoff.setDate(cutoff.getDate()-6);
   const oldest=cutoff.toLocaleDateString('sv-SE');
   if(date<oldest)throw Error();
   localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(book).filter(([k])=>k>=oldest))));
   savedSession=JSON.stringify(entry);baseline=state();box.dispatchEvent(new Event('loadsaved'));
   window.dispatchEvent(new Event('sv-journal-aktuell'));
   save.textContent='Eintrag aktualisieren';note.textContent='Auf diesem Gerät gespeichert.';
  }catch{note.textContent='Speichern nicht möglich. Prüfe deinen Gerätespeicher.'}
 };
 duration.oninput=rating.onchange=()=>{note.textContent='';update()};
 host.append(box);update();
}
// Lokale Anzeige. Keine Pulswerte im Vereinsfeed, in Trainings-RPCs oder im Gerätespeicher.
function fwSportPuls(owner,valid,running){
 const permitted=()=>!!owner&&owner===SVU?.id&&!SVU.jugend_spieler&&!(typeof fiJugend==='function'&&fiJugend())&&!window.__svbcOut&&!FW.demo;
 if(!permitted()||typeof hzDirektPuls!=='function'||typeof fwGurtPlugin!=='function')return null;
 const plugin=fwGurtPlugin();
 if(!plugin&&!(typeof fwWatchSource==='function'&&fwWatchSource()))return null;
 const active=()=>valid()&&permitted();
 const wrap=document.createElement('aside'),stats=document.createElement('span');
 wrap.className='fw-sportpuls';wrap.setAttribute('aria-label','Persönlicher Trainingspuls');
 let sum=0,count=0,peak=0,second=-1,ended=false,segment=0;
 const points=[],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const trace=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 300 44');svg.setAttribute('aria-hidden','true');svg.style.display='none';
 trace.setAttribute('fill','none');trace.setAttribute('stroke','currentColor');trace.setAttribute('stroke-width','2.3');trace.setAttribute('stroke-linejoin','round');trace.setAttribute('stroke-linecap','round');svg.append(trace);
 // Auch ein einzelner neuer Messpunkt nach einer Lücke muss sichtbar sein.
 const dots=document.createElementNS(svg.namespaceURI,'g');
 dots.setAttribute('fill','currentColor');svg.append(dots);
 const marker=document.createElementNS(svg.namespaceURI,'circle');
 marker.setAttribute('cx','298');marker.setAttribute('r','2');marker.setAttribute('fill','currentColor');svg.append(marker);
 const zone=document.createElement('span'),limit=document.createElement('input');
 zone.className='fw-live-zone';zone.hidden=true;
 limit.type='number';limit.min='100';limit.max='240';limit.step='1';limit.inputMode='numeric';
 // Auch kurze Trainingspausen trennen die aktiven Abschnitte. Der Sensor bleibt verbunden.
 wrap.pauseTrace=()=>{segment++;svg.style.display='none'};
 let watchFrom=Date.now(),lastWatchAt=-Infinity;
 wrap.resumeTrace=()=>{watchFrom=Date.now()};
 const record=(bpm,at=Date.now(),watch=false)=>{
  const tick=Math.floor(at/1000);
  if(!active()||!running()||tick===second||ended)return;
  // Zeitkorrektur: Die bisherige Kurve liegt sonst rechts außerhalb des Zeitfensters.
  if(tick<second){points.length=0;segment++}
  second=tick;sum+=bpm;count++;peak=Math.max(peak,bpm);
  stats.textContent='Ø '+Math.round(sum/count)+' · Max '+peak+' bpm';
  stats.hidden=false;
  points.push([tick,bpm,segment,watch]);
  while(points.length>60||points[0][0]<tick-59)points.shift();
  const values=points.map(v=>v[1]),lo=Math.min(...values),hi=Math.max(...values);
  const mid=(lo+hi)/2,range=Math.max(40,hi-lo);
  const joins=i=>i>0&&i<points.length&&points[i][2]===points[i-1][2]&&points[i][0]>points[i-1][0]&&
   points[i][0]-points[i-1][0]<=(points[i][3]&&points[i-1][3]?5:2);
  dots.replaceChildren();
  trace.setAttribute('d',points.map(([t,v],i)=>{
   const x=298-(tick-t)*296/Math.max(1,tick-points[0][0]),y=(22-(v-mid)*38/range).toFixed(1);
   if(i<points.length-1&&!joins(i)&&!joins(i+1)){
    const dot=document.createElementNS(svg.namespaceURI,'circle');
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','1.6');dots.append(dot);
   }
   return (joins(i)?'L':'M')+x+' '+y;
  }).join(' '));
  marker.setAttribute('cy',(22-(bpm-mid)*38/range).toFixed(1));
  svg.style.display=points.length>2?'block':'none';
 };
 const panel=hzDirektPuls(plugin,()=>!ended&&active(),record,()=>{segment++;if(!ended)svg.style.display='none'},(bpm,at)=>{
  // Die Uhr wird alle vier Sekunden abgefragt. Wiederholte Cachewerte mit leichtem Zeitversatz überspringen.
  if(!Number.isFinite(at)||at<watchFrom||at-lastWatchAt<1000||!running()||ended||!active())return;
  lastWatchAt=at;record(bpm,at,true);
 });
 panel.className='fw-sensor';panel.open=true;panel.querySelector('button').textContent='Puls verbinden';
 const section=panel.querySelector('section');
 const note=section.querySelector('p'),help=section.querySelector('details')||document.createElement('details');
 if(!help.querySelector('summary'))help.append(document.createElement('summary'));
 note.textContent='Nur für dich. Ø und Maximum basieren auf bis zu einer Messung pro Sekunde im Vordergrund. Keine Speicherung.';
 if(!plugin){help.className='hz-sensor-help fw-watch-zones';note.textContent='Die Zone richtet sich nach deiner maximalen Herzfrequenz.'}
 help.append(note);help.querySelector('summary').textContent=plugin?'Sensor & Zonen':'Pulszonen';
 const label=document.createElement('label');label.textContent='Eigene HFmax für Zonen (optional)';label.append(limit);help.append(label);
 const value=section.querySelector('strong');
 function updateZone(){
  if(value.hidden&&!ended)svg.style.display="none";
  const max=limit.valueAsNumber,bpm=parseInt(value.textContent,10);
  zone.hidden=value.hidden||!Number.isInteger(max)||max<100||max>240||!Number.isInteger(bpm);
  zone.textContent=zone.hidden?'':bpm>max?'HFmax prüfen':bpm*2<max?'Unter Zone 1':'Zone '+Math.min(5,Math.floor(bpm*10/max)-4)+' · '+Math.round(bpm*100/max)+' %';
 }
 limit.oninput=updateZone;
 const monitor=new MutationObserver(updateZone);monitor.observe(value,{childList:true,attributes:true,attributeFilter:['hidden']});
 value.after(zone);stats.hidden=true;wrap.append(panel,svg,stats,help);
 const clear=()=>{
  panel.stop();points.length=0;dots.replaceChildren();trace.removeAttribute('d');marker.removeAttribute('cy');
  svg.style.display='none';limit.value='';zone.hidden=true;zone.textContent='';
  stats.hidden=true;stats.textContent='';sum=count=peak=0;second=-1;
 };
 const guard=setInterval(()=>{if(!active()||!wrap.isConnected)wrap.dispose()},500);
 wrap.dispose=()=>{ended=true;clearInterval(guard);monitor.disconnect();clear();wrap.remove()};
 wrap.reusable=()=>!ended&&active();
 wrap.finish=()=>{
  ended=true;panel.stop();panel.remove();help.remove();
  if(!count||!active()){wrap.dispose();return}
  stats.textContent='Puls · '+stats.textContent+' · '+count+' Messwerte';
 };
 return wrap;
}
function fwZeitart(h,sport,valid,solo=false,aktiv=true,wieder=false){
 const run=sport==='Laufband',box=document.createElement('dialog');
 box.className='fw-zeitart';box.dataset.studio=run?'cardio':'kurs';box.setAttribute('aria-labelledby','fwSportTitel');
 box.innerHTML=`<header class="fw-studio-cover"><small>Fit-Inn</small><h2 id="fwSportTitel"></h2></header><strong role="timer" aria-label="Trainingszeit">00:00</strong>
 <p data-info>Nur die Zeit zwischen Start und Pause zählt. Lass diese Ansicht geöffnet.</p>
 <section data-club hidden>
 <button type="button" data-save>Trainingstag eintragen</button>
 <p role="status" data-saved>Der Verein erhält nur den Trainingstag. Deine Uhrwerte bleiben bei dir.</p>
 </section>
 <div data-result hidden>${run?'<label>Strecke laut Laufband in km (optional)<input inputmode="decimal" autocomplete="off" maxlength="7" placeholder="z. B. 3,5"></label><p data-pace role="status"></p>':''}
 <p data-diff></p>
 <label data-wish-label>Beim nächsten Mal
 <select data-wish style="display:block;width:100%;min-height:48px;font:inherit;font-size:16px;background:#25322f;color:#f5fff9;border:0;border-radius:12px;padding:8px;margin:6px 0 12px">
 <option value="">Kein Vermerk</option><option value="easy">Ruhiger anfangen</option><option value="break">Mehr Pausen einplanen</option><option value="same">Tempo beibehalten</option></select></label>
 <button type="button" data-local>Auf diesem Gerät merken</button>
 <small data-localinfo role="status">Speichert deinen optionalen Vermerk, Datum, Dauer, Start, Kurswechsel, Ende und ggf. Strecke für bis zu 12 Einheiten je Sportart lokal. Keine Pulswerte oder Kalorien. Nur auf deinem eigenen Gerät nutzen.</small>
 </div>
 <button type="button" data-main>Starten</button><button type="button" data-end hidden>Beenden</button>
 <details data-log hidden><summary></summary><ol></ol><button type="button" data-clear>Verlauf löschen</button></details>
 <button type="button" data-close>Zurück</button>`;
 h.append(box);
 const get=s=>box.querySelector(s),timer=get('[role=timer]'),main=get('[data-main]'),end=get('[data-end]'),back=get('[data-close]'),info=get('[data-info]'),save=get('[data-save]'),status=get('[data-saved]');
 if(!aktiv)save.remove();
 get('h2').textContent=run?sport:'Athletikkurs mit Niklas';
 const day=()=>new Date(Date.now()).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const current=()=>valid()&&box.isConnected&&box.open;
 let since=null,total=0,task=null,startDay=null,finished=false;
 const fmt=s=>[...(s>=3600?[Math.floor(s/3600)]:[]),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');
 const storageKey='fitinn-zeit-v1:'+FW.owner+':'+(run?'run':'ath');
 const log=get('[data-log]'),remember=get('[data-local]'),clear=get('[data-clear]'),hint=get('[data-localinfo]');
 const readLog=()=>{
  const rows=JSON.parse(localStorage.getItem(storageKey)||'[]');
  if(!Array.isArray(rows)||rows.some(x=>!x||!Number.isInteger(x.s)||x.s<1||x.s>86400||
   !/^\d{4}-\d\d-\d\d$/.test(x.day)||!(x.km===null||run&&Number.isFinite(x.km)&&x.km>0&&x.km<1000)))throw Error();
  return rows.slice(0,12);
 };
 function courseSeconds(row){
  const warmup=row.warm??0;
  if(!Number.isInteger(warmup)||warmup<0||warmup>row.s||row.journalKind==='cardio')return 0;
  if(Number.isSafeInteger(row.activeMs)&&Math.floor(row.activeMs/1000)===row.s&&
     Number.isSafeInteger(row.warmMs)&&Math.floor(row.warmMs/1000)===warmup&&row.warmMs>=0&&row.warmMs<=row.activeMs)
   return Math.floor((row.activeMs-row.warmMs)/1000);
  return row.s-warmup;
 }
 const logClock=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
 const logDay=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const logStamp=x=>x.day.split('-').reverse().join('.')+
  (Number.isSafeInteger(x.start)&&x.start>0&&x.start<=Date.now()&&logDay(x.start)===x.day?' · '+logClock.format(x.start)+' Uhr':'');
 function treadmillSummary(x){
  const duration='Dauer '+fmt(x.s);
  if(!x.km)return duration;
  const seconds=Number.isSafeInteger(x.activeMs)&&Math.floor(x.activeMs/1000)===x.s?x.activeMs/1000:x.s;
  const pace=Math.round(seconds/x.km);
  return duration+' · '+x.km.toLocaleString('de-DE')+' km'+
   (pace>=1&&pace<=86400?' · '+Math.floor(pace/60)+':'+String(pace%60).padStart(2,'0')+' min/km':'');
 }
 const logTime=s=>s%60===0?s/60+' min':fmt(s)+(s<3600?' min':' h');
 const logDuration=x=>run?treadmillSummary(x):logTime(x.s)+
  (!run&&Number.isInteger(x.warm)&&x.warm>0&&x.warm<=x.s?x.warm===x.s&&!x.split?' · Nur Cardio':' · Cardio '+logTime(x.warm)+' · Kurs '+logTime(courseSeconds(x)):'');
 const describe=x=>logStamp(x)+' · '+logDuration(x);
 let historyRead=null,historyOutput=null,historyButton=null;
 function readDeadline(start){
  const deadline=start+86400000;
  return 'Uhrwerte bis '+logDay(deadline).slice(5).split('-').reverse().join('.')+'. um '+logClock.format(deadline)+' Uhr abrufbar';
 }
 function readPeriod(start,stop){
  const n=Date.now();
  return Number.isSafeInteger(start)&&Number.isSafeInteger(stop)&&start>=n-86400000&&stop<=n&&stop>=start&&stop-start<=14400000;
 }
 function canRead(x){
  return readPeriod(x.start,x.stop)&&x.stop-x.start>=x.s*1000&&
   new Date(x.start).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})===x.day&&
   (x.split===null?(x.warm==null||!run&&x.warm===x.s):
    !run&&Number.isSafeInteger(x.split)&&Number.isSafeInteger(x.warm)&&x.warm>=1&&x.warm<=x.s&&
    x.split-x.start>=x.warm*1000&&x.stop-x.split>=Math.max(1,(x.s-x.warm)*1000-999));
 }
 const wishes=new Map([['easy','Ruhiger anfangen'],['break','Mehr Pausen einplanen'],['same','Tempo beibehalten']]);
 const wish=get('[data-wish]');
 const nextHint=document.createElement('p');nextHint.hidden=true;nextHint.dataset.nextWish='';
 let pauseAt=null,pauseErledigt=false;
 nextHint.setAttribute('role','status');
 info.after(nextHint);
 let journalDialog=null;
 function journalLink(li,x){
  const kinds=run?['treadmill']:['cardio','combined','course'];
  if(!kinds.includes(x.journalKind)||!Number.isSafeInteger(x.start)||x.start<=0||x.start>Date.now()||
     !Number.isSafeInteger(x.stop)||x.stop<x.start||x.stop>Date.now()||FW.demo||fiJugend())return;
  const oldest=new Date();oldest.setHours(0,0,0,0);oldest.setDate(oldest.getDate()-6);
  if(x.start<+oldest)return;
  const link=document.createElement('button');
  link.type='button';link.className='fw-log-journal';link.textContent='Trainingslast im Tagebuch';
  link.setAttribute('aria-haspopup','dialog');
  link.onclick=()=>{
   const allowed=()=>current()&&uid===SVU?.id&&uid===FW.owner&&!FW.demo&&!fiJugend()&&!window.__svbcOut&&link.isConnected;
   if(!allowed()||journalDialog?.open)return;
   const dlg=journalDialog=document.createElement('dialog');
   dlg.className='fw-zeitart';dlg.setAttribute('aria-label','Trainingslast im Tagebuch');
   const title=document.createElement('h2'),close=document.createElement('button');
   title.textContent=describe(x);close.type='button';close.textContent='Zurück';
   h.append(dlg);dlg.append(close,title);dlg.showModal();
   fwLast(dlg,()=>allowed()&&dlg.open,Math.round(x.s/60),null,null,x.journalKind,x.start);
   const form=dlg.querySelector('details');form.open=true;
   const reset=()=>{close.textContent='Zurück'};
   for(const event of ['input','change','loadsaved'])form.addEventListener(event,reset);
   close.onclick=()=>{
    if(form.hasPendingLoad()&&close.textContent==='Zurück'){
     close.textContent='Ohne Speichern schließen';return;
    }
    dlg.close();
   };
   dlg.oncancel=e=>{e.preventDefault();close.click()};
   dlg.onclose=()=>{dlg.remove();if(journalDialog===dlg)journalDialog=null};
   form.querySelector('summary').textContent='Trainingslast';
   form.querySelector('output + p').textContent='Nur auf diesem Gerät für sieben Tage. Der erste Eintrag pro Tag zählt für deine Wochen-XP.';
  };
  li.append(link);
 }
 function renderLog(rows){
  const prev=rows[0],next=pauseErledigt&&prev?.wish==='break'?null:wishes.get(prev?.wish);
  pauseAt=null;
  nextHint.hidden=finished||!next;
  nextHint.textContent=next&&!finished?'Dein Vorsatz vom letzten Mal: '+next+'.':'';
  if(!run&&next&&!finished){
   const kursSekunden=courseSeconds(prev);
   if(prev.wish==='break'&&kursSekunden>=120&&(phaseStart===null||since!==null)&&total===0){
    pauseAt=Math.floor(kursSekunden/2);
    nextHint.textContent='Mehr Pausen · Nach '+fmt(pauseAt)+' im Kurs erinnere ich dich einmal. Cardio zählt extra.';
   }else if(prev.wish==='easy')nextHint.textContent='Du wolltest ruhiger anfangen. Frag Niklas nach einer leichteren Variante.';
   else if(prev.wish==='same'&&kursSekunden>0)nextHint.textContent='Tempo beibehalten · Letzter Kurs '+fmt(kursSekunden)+' ohne Cardio und Pausen.';
  }
  if(run&&next&&!finished){
   if(prev.wish==='break'&&prev.s>=120&&!total){
    pauseAt=Math.floor(prev.s/2);
    nextHint.textContent='Mehr Pausen · Nach '+fmt(pauseAt)+' erinnere ich dich hier einmal daran.';
   }else if(prev.wish==='easy')nextHint.textContent='Du wolltest ruhiger starten. Wähle dein Tempo heute nach Gefühl.';
   else if(prev.wish==='same'&&prev.km){
    const speed=prev.km*3600/prev.s;
    if(speed>=0.1&&speed<=40)nextHint.textContent='Dein letztes Tempo · Ø '+speed.toLocaleString('de-DE',{maximumFractionDigits:1})+' km/h';
   }
  }
  log.hidden=!rows.length;
  get('[data-log] summary').textContent='Verlauf · '+rows.length+(rows.length===1?' Einheit':' Einheiten');
  get('[data-log] ol').replaceChildren(...rows.map(x=>{const li=document.createElement('li');const stamp=document.createElement('strong'),duration=document.createElement('small');
   stamp.textContent=logStamp(x);duration.className='fw-messtag';
   stamp.style.cssText='display:block;text-align:left';
   const seconds=run?x.s:x.warm;
   duration.textContent=logDuration(x)+(seconds&&window.svAktivXP?' · '+window.svAktivXP(seconds).xp+' Aktiv-XP':'');
   li.append(stamp,duration);
   if(wishes.has(x.wish)){
    const goal=document.createElement('small');goal.className='fw-messtag';
    goal.textContent='Vorsatz · '+wishes.get(x.wish);li.append(goal);
   }
   journalLink(li,x);
   if(historyRead&&canRead(x)){
    const b=document.createElement('button'),o=document.createElement('output');
    b.type='button';b.className='fw-log-read';b.textContent='Puls und Aktivenergie abrufen';o.setAttribute('role','status');
    b.onclick=()=>{
     if(!current()||!log.open||!b.isConnected)return;
     if(!canRead(x)){resetMess();updateLimit();return}
     historyRead(x,b,o);
    };
    const limit=document.createElement('small');
    limit.className='fw-messtag';
    limit.textContent=readDeadline(x.start);
    const updateLimit=()=>{
     if(canRead(x))return;
     limit.remove();
     b.disabled=true;b.textContent='Abrufzeit abgelaufen';
    };
    b.setAttribute('aria-description',logStamp(x));
    li.append(b,limit,o);
    li.updateLimit=updateLimit;
   }
   return li}));
 }
 let verwerfenBestaetigen=false;
 const schutzZurueck=()=>{
  verwerfenBestaetigen=false;
  if(finished)back.textContent='Schließen';
 };
 wish.addEventListener('change',schutzZurueck);
 const kmField=get('[data-result] input[inputmode=decimal]');
 if(run)kmField.addEventListener('input',schutzZurueck);
 const distance=()=>run?kmField.value.trim():'';
 const kmNow=()=>Number(distance().replace(',','.'));
 function compare(){
  const target=get('[data-diff]');target.textContent='';
  if(FW.demo||!finished||!current()||remember.disabled)return;
  try{
   const duration=x=>run?(kmNow()>0&&x.km===kmNow()?x.s:0):
    warm?(Number.isInteger(x.warm)&&x.warm<=x.s?x.warm:0):courseSeconds(x);
   const prev=readLog().find(x=>duration(x)>0);
   if(!prev)return;
   const today=Math.floor((total-(run||warm?0:warmMs))/1000);
   if(today<1)return;
   const last=duration(prev),delta=today-last;
   const label=run?'Gleiche Strecke':warm?'Cardio':'Kurs ohne Aufwärmen';
   target.textContent=label+' am '+prev.day.split('-').reverse().join('.')+' · '+fmt(last)+'. Heute '+(delta?fmt(Math.abs(delta))+(delta>0?' länger.':' kürzer.'):'gleich lang.');
  }catch{}
 }
 remember.onclick=()=>{
  if(FW.demo||!current()||!finished||remember.disabled)return;
  if(distance()&&(!/^\d{1,3}([.,]\d{1,3})?$/.test(distance())||kmNow()<=0||Math.round(total/1000/kmNow())<1)){
   hint.textContent='Prüfe die Strecke oder lass das Feld leer.';return;
  }
  if(total>86400000){hint.textContent='Dauer über 24 Stunden. Bitte prüfe die Uhr.';return}
  try{
   const rows=[{...(wishes.has(wish.value)?{wish:wish.value}:{}),journalKind:run?'treadmill':warm?'cardio':warmEnd?'combined':'course',day:startDay,start:phaseStart,stop:finishTime,split:warmEnd,activeMs:total,warmMs:warm?total:warmMs,s:Math.floor(total/1000),km:kmNow()||null,...(!run&&(warm||warmEnd)?{warm:Math.floor((warm?total:warmMs)/1000)}:{})},...readLog()].slice(0,12);
   localStorage.setItem(storageKey,JSON.stringify(rows));renderLog(rows);
   schutzZurueck();wish.disabled=true;remember.disabled=true;remember.textContent='Auf diesem Gerät gespeichert';
   if(run)kmField.disabled=true;
   hint.textContent='Unter „Verlauf“ kannst du deine Einheiten löschen.';
  }catch{hint.textContent='Speichern nicht möglich. Prüfe den Gerätespeicher.'}
 };
 clear.onclick=()=>{
  if(FW.demo||!current())return;
  if(clear.textContent==='Verlauf löschen'){clear.textContent='Verlauf wirklich löschen?';return}
  try{
   localStorage.removeItem(storageKey);resetMess();renderLog([]);log.open=false;get('[data-diff]').textContent='';
   schutzZurueck();clear.textContent='Verlauf löschen';remember.disabled=false;remember.textContent='Auf diesem Gerät merken';
   if(run)kmField.disabled=false;
   hint.textContent='Verlauf gelöscht. Erneutes Speichern behält bis zu 12 Einheiten mit Datum, Zeit und ggf. Strecke lokal.';
  }catch{clear.textContent='Löschen fehlgeschlagen'}
 };
 const elapsed=(at=Date.now())=>total+(since===null?0:Math.max(0,at-since));
 let pauseTime=null,warm=false,warmMs=0,phaseStart=null,warmEnd=null,finishTime=null;
 const kurs=document.createElement('section');
 if(!run){
  kurs.innerHTML=`<p>Starte auf deiner Uhr ein Training. Die App misst die Zeit ab deinem Tipp.</p>
   <button type="button" data-warm>Cardio starten</button>
   <small data-split></small>`;
  main.before(kurs);
  main.textContent='Kurs direkt starten';
  info.textContent='Vor dem Kurs · 10 bis 15 Minuten Cardio';
  const warmBtn=get('[data-warm]');
  warmBtn.onclick=()=>{
   if(!current()||startDay||finished||['rest','stop'].includes(FW.modus))return;
   warm=true;main.click();
  };
 }
 const sensor=window.Capacitor?.Plugins?.SVSteps,os=window.Capacitor?.getPlatform?.();
 const uid=FW.owner;
 // Beim Solo-Wiedereinstieg nur die manuelle Bluetooth-Verbindung anbieten.
 // Die lokale Zeit allein belegt weder Teilnahme noch Rechte für Uhrdaten.
 const soloResume=solo&&wieder&&FW.wahl?.art!=='coach';
 const pulseAllowed=()=>!soloResume||(aktiv&&uid===FW.owner&&typeof FI!=='undefined'&&
  FI?.d?.ok===true&&FI.d.darf===true&&FI.d.teilnahme?.status==='aktiv');
 const pulseDock=typeof fwSportPuls==='function'&&(solo||FW.wahl?.art==='coach')&&pulseAllowed()
  ?fwSportPuls(uid,()=>current()&&pulseAllowed(),()=>since!==null&&!finished&&!parked):null;
 if(pulseDock)timer.after(pulseDock);
 const key='fitinn-aktiv-v1:'+uid;
 let zeitSnapshot=null;
 function zeitKonflikt(){
  if(!uid||FW.demo||uid!==SVU?.id||uid!==FW.owner)return false;
  try{return localStorage.getItem(key)!==zeitSnapshot}catch{return false}
 }
 function zeitAbgleich(){
  if(finished||!current()||!zeitKonflikt())return;
  pulseDock?.dispose();liveStop?.();finished=true;since=null;parked=true;clearInterval(task);clearTimeout(syncTask);resetMess();
  window.removeEventListener('pageshow',resumePage);
  window.removeEventListener('online',courseOnline);
  window.removeEventListener('sv-app-active',nativeState);
  document.removeEventListener('visibilitychange',track);
  if(FW.displayStop===release&&release)fwDisplayAus();
  const note=document.createElement('p');
  note.setAttribute('role','status');
  note.textContent='Die Einheit wurde in einem anderen Fenster geändert. Öffne das Training dort oder lade diese Seite neu.';
  const leave=document.createElement('button');
  leave.type='button';leave.textContent='Schließen';
  leave.onclick=()=>{box.close();clean()};
  box.oncancel=e=>{e.preventDefault();leave.click()};
  box.replaceChildren(note,leave);leave.focus();
 }
 function zeitWechsel(e){if(e.key===key||e.key===null)zeitAbgleich()}
 function sichern(weg=false){
  if(!uid||FW.demo||uid!==SVU?.id||uid!==FW.owner||!phaseStart)return;
  try{
   if(zeitKonflikt()){queueMicrotask(zeitAbgleich);return}
   if(weg){if(fwZeitStand(uid)?.phaseStart===phaseStart)localStorage.removeItem(key);zeitSnapshot=null;return}
   const value=JSON.stringify({sport,phaseStart,total,since,pauseTime,warm,warmMs,warmEnd,pauseErledigt});
   localStorage.setItem(key,value);zeitSnapshot=value;
  }catch{info.textContent='Zwischenstand nicht verfügbar. Lass die App geöffnet.'}
 }
 let seq=0,expiry,syncTask,automatic,lastCheck=0,planSync=()=>{},finishRead;
 let reconnectPending=false,finishProbe=null,resumeFinish=null;
 function courseOnline(){
  if(!reconnectPending||!automatic?.checked||finished||since===null||!current()||
    uid!==SVU?.id||uid!==FW.owner||window.__svbcOut||FW.demo||!silentAvailable())return;
  reconnectPending=false;
  lastCheck=0;
  // Im Hintergrund erst bei Rückkehr über track() nachholen.
  if(!parked&&!document.hidden)track();
 }
 let parked=false;
 const mess=document.createElement('div');
 let retryTask=null,retryClock=null;
 function cancelRetry(){
  clearInterval(retryClock);retryClock=null;
  clearTimeout(retryTask);retryTask=null;
  box.querySelector('[data-nachpruefen]')?.remove();
 }
 const interruptRead=()=>{
  if(finishProbe===seq&&finished&&automatic?.checked&&mess.querySelector('button')?.disabled){
   resumeFinish=Date.now();finishProbe=null;
  }
  // Nur eine tatsächlich unterbrochene Abfrage der laufenden Einheit nachholen.
  // Historie und Einzelabrufe brauchen erneut einen bewussten Tipp.
  if(automatic?.checked&&!finished&&since!==null&&mess.querySelector('button')?.disabled)
   lastCheck=0;
  resetMess();
 };
 const resetMess=()=>{
  cancelRetry();seq++;clearTimeout(expiry);
  if(historyOutput)historyOutput.textContent='';
  if(historyButton){historyButton.disabled=false;historyButton.closest('li')?.updateLimit?.()}
  historyOutput=historyButton=null;
  if(!mess.isConnected)return;
  box.querySelector('.fw-drittel')?.remove();
  mess.querySelector('output').textContent='';
  const readButton=mess.querySelector('button');
  readButton.disabled=finishTime!==null&&!readPeriod(phaseStart,finishTime);
  if(readButton.disabled){
   readButton.textContent='Uhrabruf abgelaufen';
   const source=mess.querySelector('.fw-kursquelle');
   if(source)source.textContent='Für diesen Zeitraum ist kein Uhrabruf mehr möglich. Deine Trainingszeit bleibt erhalten.';
  }
 };
 const methods=window.Capacitor?.PluginHeaders?.find?.(h=>h.name==='SVSteps')?.methods;
 const silentAvailable=()=>typeof sensor?.refreshWorkout==='function'&&methods?.some(m=>m.name==='refreshWorkout');
 const oldApp=['ios','android'].includes(os)&&(typeof sensor?.fitnessWeek!=='function'||
  (Array.isArray(methods)&&!methods.some(m=>m.name==='fitnessWeek')));
 const updateHint=os==='ios'?'Für Apple Health brauchst du ein App-Update über den App Store.':'Für Health Connect brauchst du ein App-Update über den Play Store.';
 if(!FW.demo&&oldApp){
  const note=document.createElement('p');note.dataset.updateHint='';
  note.textContent='Die Zeitmessung funktioniert. '+updateHint;
  if(os==='android'&&typeof fwAppHinweis==='function'){
   const help=document.createElement('details');help.className='fw-geraet';
   fwAppHinweis(help,os,FW.owner);back.before(help);
  }else back.before(note);
 }
 if(!FW.demo&&!oldApp&&((solo&&!wieder)||FW.wahl?.art==='coach')&&sensor?.fitnessWeek&&['ios','android'].includes(os)){
  mess.innerHTML='<label data-sync><input type="checkbox">Alle 5 Minuten bei geöffneter Ansicht abrufen</label><button type="button">Uhrwerte abrufen</button><output role="status"></output><small>Aus '+(os==='ios'?'Apple Health':'Health Connect')+' nach der Synchronisierung. Nur hier sichtbar.</small>';
  const source=os==='ios'?'Apple Health':'Health Connect';
  mess.querySelector('label').lastChild.textContent=source+' nutzen und alle 5 Minuten aktualisieren';
  mess.querySelector('small').textContent='Mit deiner Zustimmung liest die App Puls und Aktivenergie für diese Einheit bei geöffneter Ansicht. Nur du siehst die Werte. Ausschalten beendet den Abruf.';
  if(pulseDock){
   const sync=document.createElement('details'),label=document.createElement('summary');
   sync.className='fw-sync-fold';label.textContent=source+' · Uhrwerte abrufen';
   sync.append(label,mess);end.after(sync);
  }else (run?main:kurs).before(mess);
  automatic=mess.querySelector('input');
  if(!silentAvailable()){
   automatic.disabled=true;
   mess.querySelector('[data-sync]').hidden=true;
   mess.querySelector('small').textContent='In dieser App-Version kannst du Puls und Aktivenergie aus '+source+' manuell abrufen. Nur du siehst die Werte.';
  }
  planSync=(manual=false)=>{
   clearTimeout(syncTask);
   if(!current()||!automatic.checked||finished||since===null||parked||document.hidden)return;
   const left=lastCheck+300000-Date.now();
   if(left<=0&&btn.disabled){syncTask=setTimeout(planSync,30000);return}
   if(left<=0){
    lastCheck=Date.now();
    if(manual===true)btn.click();
    else if(silentAvailable())readWindow(null,btn,out,true);
    else {automatic.checked=false;out.textContent='Bitte Uhrwerte manuell abrufen. Diese App unterstützt keine stille Aktualisierung.';return}
   }
   syncTask=setTimeout(planSync,left>0?Math.min(left,300000):300000);
  };
  automatic.onchange=()=>{
   reconnectPending=false;resetMess();
   // Bereits laufende Einheit nach bewusster Freigabe direkt einlesen.
   lastCheck=automatic.checked&&phaseStart!==null&&Date.now()-phaseStart>=1000?0:Date.now();
   planSync(true);
  };
  const btn=mess.querySelector('button'),out=mess.querySelector('output');
  btn.textContent='Puls der letzten 15 Minuten prüfen';
  btn.onclick=async()=>{
   if(phaseStart!==null)return readWindow(null,btn,out);
   if(btn.disabled||!current()||parked||document.hidden||uid!==SVU?.id||!uid||FW.demo)return;
   resetMess();
   const id=seq;
   const valid=()=>current()&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut&&id===seq&&!parked&&!document.hidden&&phaseStart===null&&
    ((solo&&!wieder)||FW.wahl?.art==='coach')&&!FW.demo;
   btn.disabled=true;out.textContent=source+' wird geprüft …';
   expiry=setTimeout(()=>{if(valid()){resetMess();out.textContent='Keine Antwort. Prüfe die Synchronisierung deiner Uhr.'}},20000);
   try{
    const text=await fwPulsProbe(sensor,uid,valid,source);
    if(valid())out.textContent=text;
   }catch(err){
    if(!valid())return;
    if(fwAbrufStoppen(os,err)){
     automatic.checked=false;clearTimeout(syncTask);
    }
    out.textContent=err?.verbindung?'Verbindung unterbrochen. Bitte erneut prüfen.':fwZugriffHinweis(os,err,'Puls');
   }finally{
    if(valid()){clearTimeout(expiry);btn.disabled=false;expiry=setTimeout(resetMess,60000)}
    else if(id===seq){automatic.checked=false;clearTimeout(syncTask);resetMess()}
   }
  };
  finishRead=()=>{
   if(silentAvailable()){
    const request=readWindow(null,btn,out,true);
    finishProbe=seq;
    return request.finally(()=>{finishProbe=null});
   }
   out.textContent='Einheit beendet. Tippe auf „Uhrwerte abrufen“, um deine Werte zu sehen.';
  };
  historyRead=readWindow;
  log.addEventListener('toggle',()=>{
   if(!log.open&&historyOutput)resetMess();
   if(log.open)log.querySelectorAll('li').forEach(li=>li.updateLimit?.());
  });
  async function readWindow(row,btn,out,silent=false){
   if(!current()||btn.disabled||(!row&&!phaseStart)||parked||document.hidden||((!solo||wieder)&&FW.wahl?.art!=='coach'))return;
   resetMess();
   if(!row&&finishTime!==null&&!readPeriod(phaseStart,finishTime))return;
   resumeFinish=null;
   if(!row)reconnectPending=false;
   if(row){historyOutput=out;historyButton=btn}
   const id=seq,until=row?row.stop:finishTime??(since===null?pauseTime:Date.now());
   const exact=row&&Number.isSafeInteger(row.activeMs)&&Math.floor(row.activeMs/1000)===row.s&&row.activeMs<=until-row.start&&
    (!row.split||Number.isSafeInteger(row.warmMs)&&Math.floor(row.warmMs/1000)===row.warm&&row.warmMs<=row.split-row.start&&
     row.warmMs<=row.activeMs&&row.activeMs-row.warmMs<=until-row.split);
   const activeMs=row?(exact?row.activeMs:row.s*1000):total+(since===null?0:Math.max(0,until-since));
   const begin=row?row.start:phaseStart,split=row?row.split:warmEnd;
   const cardio=run||(row?row.warm===row.s:warm);
   const valid=()=>current()&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut&&(row?log.open&&btn.isConnected&&canRead(row):finishTime===null||readPeriod(begin,until))&&id===seq&&!parked&&!document.hidden&&((solo&&!wieder)||FW.wahl?.art==='coach')&&!FW.demo;
   btn.disabled=true;out.textContent='Werte werden abgerufen …';
   expiry=setTimeout(()=>{
    if(seq!==id)return;
    const show=valid();
    resetMess();
    if(!show)return;
    if(row)historyOutput=out;
    out.textContent='Keine Antwort. Versuch es nach der Synchronisierung erneut.';
   },20000);
   const blocks=split?[['Cardio',begin,split],['Kurs',split,until]]:[[cardio?'Cardio':'Kurs',begin,until]];
   const lines=[],phaseEnergy=[];let incomplete=false;
   for(const [name,start,stop] of blocks){
    if(!valid())return;
    if(stop-start<1000||stop-start>14400000){lines.push(['Kein gültiger Zeitraum']);continue}
    const fromMs=String(start),toMs=String(stop),values=[],gaps=[];let absent=0;
    for(const metric of ['pulse','energy']){
     if(!valid())return;
     const label=metric==='pulse'?'Puls':'Aktivenergie';
     try{
      const r=await fwGeraeteLesen(uid,valid,()=>silent?sensor.refreshWorkout({account:uid,metric,fromMs,toMs,passive:true,grantedOnly:true}):sensor.fitnessWeek({account:uid,metric,fromMs,toMs}));
      if(!valid())return;
      if(r&&typeof r==='object'&&!Array.isArray(r)&&!Object.keys(r).length){absent++;gaps.push(label+' fehlt');continue}
      if(r?.fromMs!==fromMs||r?.toMs!==toMs){gaps.push(label+' · Zeitraum stimmt nicht');continue}
      const n=metric==='pulse'?r.meanBpm:r.kcal;
      const usable=metric==='pulse'?fwUhrPulsGueltig(n):Number.isFinite(n)&&n>=0;
      if(!usable){absent++;gaps.push(label+' fehlt');continue}
      if(metric==='energy')phaseEnergy.push(n);
      values.push(metric==='pulse'?'Ø '+Math.round(n)+' bpm':'ca. '+Math.round(n)+' kcal');
     }catch(err){
      if(!valid())return;
      if(err?.code==='HEALTH_ACCESS'&&err.verbindung===true){
       clearTimeout(expiry);btn.disabled=false;
       if(!row)reconnectPending=automatic.checked&&!finished&&since!==null;
       out.textContent='Verbindung unterbrochen. '+(automatic.checked&&!row&&!finished&&since!==null
        ?'Die App prüft den Zugriff beim nächsten Abruf erneut.':'Bitte erneut abrufen, sobald du online bist.');
       expiry=setTimeout(resetMess,60000);return;
      }
      if(fwAbrufStoppen(os,err)){
       clearTimeout(expiry);automatic.checked=false;clearTimeout(syncTask);
       out.textContent=fwZugriffHinweis(os,err,'Uhrwerte');btn.disabled=false;
       expiry=setTimeout(resetMess,60000);return;
      }
      gaps.push(label+' · Abruf fehlgeschlagen');
     }
    }
    if(values.length<2)incomplete=true;
    lines.push(absent===2?
     ['Keine Werte. Freigabe und Synchronisierung prüfen.']:[...values,...gaps]);
   }
   if(!valid())return;
   const rest=Math.max(0,Math.floor((until-begin-activeMs)/1000));

   clearTimeout(expiry);
   const report=document.createDocumentFragment();
   const time=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Berlin'});
   const date=new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Berlin'});
   for(const [i,[name,start,stop]] of blocks.entries()){
    const item=document.createElement('span'),range=document.createElement('small'),title=document.createElement('strong');
    item.className='fw-messphase';item.dataset.phase=name==='Cardio'?'cardio':'kurs';
    range.textContent=time.format(start)+' bis '+(date.format(start)!==date.format(stop)?date.format(stop)+' · ':'')+time.format(stop)+' Uhr';
    let phase;
    if(split&&rest){
     const warmActive=row?(exact?row.warmMs:row.warm*1000):warmMs;
     const duration=Math.min(stop-start,i===0?warmActive:activeMs-warmActive);
     const paused=Math.floor((stop-start-duration)/1000);
     phase=document.createElement('small');
     phase.className='fw-phasenzeit';
     phase.textContent=fmt(Math.floor(duration/1000))+' aktiv'+(paused?' · '+fmt(paused)+' Pause':'');
    }
    title.textContent=name;item.append(title);
    for(const text of lines[i]){
     const part=document.createElement('span');part.textContent=text;
     const metric=text.match(/^(Ø |ca[.] )([0-9]+) (bpm|kcal)$/);
     if(metric){
      const number=document.createElement('b');
      number.textContent=metric[2];
      part.className='fw-messwert';part.dataset.unit=metric[3];
      part.replaceChildren(metric[1],number,' '+metric[3]);
     }else part.className='fw-fehlt';
     item.append(' ',part);
    }
    if(phase)item.append(phase);
    item.append(range);
    report.append(item);
   }
   const period=document.createElement('small');
   period.className='fw-messtag';period.textContent=date.format(begin)+' · Ortszeit Mörlenbach'+(rest?'\n'+fmt(Math.floor(activeMs/1000))+' aktiv · '+fmt(rest)+' Pause\nUhrwerte enthalten auch die Pausen.':'');
   period.style.whiteSpace='pre-line';
   if(!row&&!finished){
    const checked=document.createElement('small');
    checked.className='fw-messtag';
    checked.textContent='Abruf um '+time.format(Date.now())+' Uhr'+(incomplete?' · Werte unvollständig':'');
    report.append(checked);
   }
   if(split&&phaseEnergy.length===2){
    const sum=document.createElement('small');
    sum.className='fw-messtag';sum.dataset.phaseEnergy='';
    const energy=document.createElement('b');
    energy.textContent='ca. '+Math.round(phaseEnergy[0]+phaseEnergy[1])+' kcal';
    sum.append('Aktivenergie gesamt',energy);
    report.append(sum);
   }
   report.append(period);
   out.replaceChildren(report);btn.disabled=false;
   if(incomplete&&silentAvailable()&&Date.now()+30000<begin+86400000&&(row||finished&&finishTime===until)){
    const retry=document.createElement('button');
    retry.type='button';retry.dataset.nachpruefen='';
    const label='In 30 Sekunden erneut prüfen';
    retry.textContent=label;btn.after(retry);
    retry.onclick=()=>{
     if(retryTask!==null){clearTimeout(retryTask);retryTask=null;clearInterval(retryClock);retryClock=null;retry.textContent=label;retry.removeAttribute('aria-label');return}
     if(!valid()||!retry.isConnected||uid!==FW.owner||window.__svbcOut)return;
     const due=Date.now()+30000;
     if(due>=begin+86400000){cancelRetry();return}
     retry.setAttribute('aria-label','Nachprüfung abbrechen');
     const tick=()=>{
      if(!retry.isConnected||id!==seq){clearInterval(retryClock);return}
      retry.textContent=Math.max(0,Math.ceil((due-Date.now())/1000))+' s · Nachprüfung abbrechen';
     };
     tick();retryClock=setInterval(tick,1000);
     clearTimeout(expiry);expiry=setTimeout(resetMess,60000);
     const task=setTimeout(()=>{
      if(task!==retryTask||id!==seq)return;
      cancelRetry();
      if(!valid()||btn.disabled||(!row&&finishTime!==until)||Date.now()>due+5000){resetMess();return}
      if(!silentAvailable()){resetMess();return}
      readWindow(row,btn,out,true);
     },30000);
     retryTask=task;
    };
   }
   const parts=blocks.filter((_,i)=>lines[i].some(text=>text.endsWith(' bpm'))).map(([name,a,b])=>[name,fwPulsDrittel(a,b)]).filter(([,ranges])=>ranges.length);
   if(parts.length){
    const group=document.createElement('section'),detail=document.createElement('button'),report=document.createElement('div');
    group.className='fw-drittel';detail.type='button';detail.textContent='Pulsverlauf abrufen';
    report.setAttribute('role','status');group.append(detail,report);out.after(group);
    detail.onclick=async()=>{
     if(!valid()||detail.disabled||!group.isConnected)return;
     cancelRetry();
     const alive=()=>valid()&&group.isConnected&&uid===FW.owner;
     clearTimeout(expiry);detail.disabled=true;report.textContent='Puls wird abgerufen …';
     expiry=setTimeout(()=>{if(alive()){resetMess();out.textContent='Abruf abgelaufen. Bitte erneut versuchen.'}},30000);
     const fragment=document.createDocumentFragment(),bars=[];
     try{
      for(const [name,ranges] of parts){
       const head=document.createElement('strong'),grid=document.createElement('div');
       head.textContent=name+' · Ø Puls in bpm';grid.className='fw-drittelwerte';
       fragment.append(head,grid);
       const samples=[];
       const clock=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
       for(const {label,fromMs,toMs} of ranges){
        if(!alive())return;
        const r=await fwGeraeteLesen(uid,alive,()=>sensor.fitnessWeek({account:uid,metric:'pulse',fromMs,toMs}));
        if(!alive())return;
        const value=r?.fromMs===fromMs&&r?.toMs===toMs&&fwUhrPulsGueltig(r.meanBpm)?Math.round(r.meanBpm):null;
        const cell=document.createElement('span'),number=document.createElement('b');
        number.textContent=value===null?'Fehlt':String(value);
        samples.push(value);
        const stamp=document.createElement('small');
        stamp.textContent='ab '+clock.format(Number(fromMs));
        const bar=document.createElement('i');
        bar.setAttribute('aria-hidden','true');
        if(value===null)cell.className='fw-ohne-puls';
        else bars.push({bar,value});
        cell.append(label,number,bar,stamp);grid.append(cell);
       }
       const measured=samples.filter(Number.isFinite).length;
       if(measured===3){
        const delta=samples[2]-samples[0],change=document.createElement('p');
        change.className='fw-pulsvergleich';
        change.textContent=delta?'Im letzten Drittel lag dein Puls im Schnitt '+Math.abs(delta)+'\u00a0bpm '+(delta>0?'höher':'niedriger')+' als im ersten.':'Erstes und letztes Drittel hatten gerundet denselben Durchschnittspuls.';
        fragment.append(change);
       }
       const coverage=document.createElement('small');
       coverage.className='fw-pulsumfang';
       coverage.textContent=measured+' von '+ranges.length+' Abschnitten mit Pulswerten.';
       if(!measured){
        coverage.textContent+=' Für diese Phase liegt nur der Gesamtwert vor.';

       }
       fragment.append(coverage);
      }
      const note=document.createElement('small');
      // Gemeinsamer Nullpunkt und Maßstab für beide Phasen. Keine Verbindung über Messlücken.
      const ceiling=Math.ceil(Math.max(1,...bars.map(x=>x.value))/20)*20;
      for(const {bar,value} of bars)bar.style.setProperty('--fw-pulse',100*value/ceiling+'%');
      note.textContent='Jeder Abschnitt zeigt den Durchschnitt der erfassten Werte, einschließlich Pausen. Auch innerhalb eines Abschnitts können Messungen fehlen.';
      fragment.append(note);report.replaceChildren(fragment);detail.remove();
      expiry=setTimeout(resetMess,60000);
     }catch(err){
      if(!alive())return;
      clearTimeout(expiry);resetMess();
      if(fwAbrufStoppen(os,err)){automatic.checked=false;clearTimeout(syncTask);out.textContent=fwZugriffHinweis(os,err,'Pulsverlauf');return}
      out.textContent='Pulsverlauf nicht verfügbar. Prüfe Verbindung und Freigabe.';
     }
    };
   }
   expiry=setTimeout(resetMess,60000);
  };
  document.addEventListener('visibilitychange',interruptRead);
 }
 const paint=()=>{
  timer.textContent=fmt(Math.floor((elapsed()-warmMs)/1000));
  if(run||warm)window.svLadeRing?.(timer,elapsed()/1000,since!==null&&!finished);
  else box.querySelector('.svCharge')?.remove();
  if(pauseAt!==null&&!warm&&since!==null&&elapsed()-warmMs>=pauseAt*1000){
   pauseAt=null;pauseErledigt=true;sichern();
   nextHint.textContent=run?'Zeit für eine Pause? Du kannst die Uhr kurz anhalten.':'Brauchst du eine Pause? Sag Niklas kurz Bescheid und tippe auf Pause.';
  }
  if(warm&&since!==null&&elapsed()>=600000)info.textContent='Aufgewärmt? Starte den Kurs, wenn Niklas loslegt.';
 };
 const track=()=>{
  // Im Seitencache kann die Benachrichtigung eines anderen Fensters fehlen.
  if(!parked&&!document.hidden&&!finished&&current()&&zeitKonflikt()){zeitAbgleich();return}
  if(resumeFinish!==null&&!parked&&!document.hidden&&current()){
   const age=Date.now()-resumeFinish;resumeFinish=null;
   if(finished&&automatic?.checked&&uid===SVU?.id&&uid===FW.owner&&!window.__svbcOut&&!FW.demo&&
      ((solo&&!wieder)||FW.wahl?.art==='coach')&&readPeriod(phaseStart,finishTime)){
    if(age>=0&&age<=300000&&silentAvailable())
     historyRead(null,mess.querySelector('button'),mess.querySelector('output'),true);
    else mess.querySelector('output').textContent='Abruf unterbrochen. Tippe auf „Uhrwerte abrufen“.';
   }
  }
  planSync();clearInterval(task);
  if(current()&&since!==null&&!parked&&!document.hidden){paint();task=setInterval(paint,250)}
 };
 let pageAway=false,nativeAway=false,resumeTeam=false;
 const park=()=>{
  pageAway=true;parked=true;resumeTeam=false;
  if(FW.owner===uid&&FW.teilen===uid){
   teamWahl(false);
   if(teamText)teamText.textContent='Teamfreigabe beendet. Deine Uhr läuft unabhängig davon.';
  }
  clearInterval(task);clearTimeout(syncTask);interruptRead();
 };
 const resumePage=()=>{
  pageAway=false;
  if(!parked||nativeAway)return;
  parked=false;track();
  if(resumeTeam){resumeTeam=false;teamStart()}
 };
 const nativeState=event=>{
  if(event.detail===false){
   nativeAway=true;
   if(parked)return;
   parked=true;clearInterval(task);clearTimeout(syncTask);interruptRead();
   if(liveStop&&FW.teilen===uid&&since!==null&&!finished){
    resumeTeam=true;liveStop();liveStop=null;
    if(teamText)teamText.textContent='Teamstatus pausiert. Deine Uhr läuft weiter.';
   }
  }else if(event.detail===true&&nativeAway){
   nativeAway=false;
   if(!pageAway)resumePage();
  }
 };
 window.addEventListener('sv-app-active',nativeState);
 window.addEventListener('pagehide',park);
 window.addEventListener('pageshow',resumePage);
 window.addEventListener('online',courseOnline);
 let liveStop,teamButton,teamText;
 const teamStart=()=>{
  if(!teamButton||FW.teilen!==uid||!current()||parked||finished||since===null)return;
  teamText.textContent='Teamstatus wird geprüft …';
  liveStop=fwTeamZeit(()=>current()&&!parked&&since!==null&&!finished,ok=>{
   teamText.textContent=ok?'Für dein Team sichtbar.':'Teamstatus nicht bestätigt. Deine Uhr läuft weiter.';
  });
 };
 const teamWahl=an=>{
  if(!uid||FW.owner!==uid||SVU?.id!==uid)return;
  FW.teilen=an?uid:null;
  const check=h.querySelector('.fw-teamlive input');
  if(check)check.checked=an;
  if(teamButton)teamButton.setAttribute('aria-pressed',String(an));
  if(!an){
   liveStop?.();
   if(teamText)teamText.textContent='Anzeige endet spätestens nach einer Minute.';
  }else if(since!==null)teamStart();
  else if(teamText)teamText.textContent='Dein Team sieht dich, sobald die Uhr läuft.';
 };
 if(!FW.demo&&aktiv&&fwSb()?.auth){
  teamButton=document.createElement('button');teamButton.type='button';
  teamButton.className='fw-teamwahl';teamButton.textContent='Mich beim Training zeigen';
  teamButton.setAttribute('aria-pressed',String(FW.teilen===uid));
  teamText=document.createElement('small');teamText.className='fw-teaminfo';teamText.setAttribute('role','status');
  teamText.textContent='Nur für dein Team mit Foto und Kurzname. Bis zu 1 Minute nach dem Stopp sichtbar.';
  teamButton.onclick=()=>{if(current()&&!finished&&!parked)teamWahl(FW.teilen!==uid)};
  back.before(teamButton,teamText);
 }
 const clean=()=>{
  pulseDock?.dispose();liveStop?.();
  window.removeEventListener('pagehide',park);
  window.removeEventListener('pageshow',resumePage);
  window.removeEventListener('online',courseOnline);
  window.removeEventListener('sv-app-active',nativeState);
  window.removeEventListener('storage',zeitWechsel);
  clearTimeout(syncTask);resetMess();document.removeEventListener('visibilitychange',interruptRead);
  clearInterval(task);observer.disconnect();document.removeEventListener('visibilitychange',track);
  if(FW.displayStop===release&&release)fwDisplayAus();
  journalDialog?.remove();box.remove();if(solo&&h.isConnected&&FW.owner===uid)fwZu();
 };
 let release;
 const observer=new MutationObserver(()=>{if(!current())clean()});
 observer.observe(document.body,{childList:true});observer.observe(h,{childList:true});
 document.addEventListener('visibilitychange',track);
 const pause=()=>{
  pauseAt=null;pauseErledigt=true;nextHint.hidden=true;
  liveStop?.();if(teamText&&FW.teilen===uid)teamText.textContent='Anzeige pausiert. Beim Fortsetzen bist du wieder sichtbar.';
  pulseDock?.pauseTrace();
  pauseTime=Date.now();total=elapsed(pauseTime);since=null;track();paint();fwDisplayAus();
  main.textContent='Fortsetzen';end.hidden=false;back.textContent='Verwerfen';
  info.textContent='Pause · Die Uhr steht.';sichern();
 };
 main.onclick=()=>{
  if(!current()||finished||['rest','stop'].includes(FW.modus))return;
  if(warm&&since!==null){
   const change=Date.now(),duration=elapsed(change);
   if(duration<1000){info.textContent='Cardio läuft. Tippe beim Wechsel auf Kurs starten.';return}
   warmMs=duration;warmEnd=change;warm=false;resetMess();
   get('[data-split]').textContent='Cardio · '+fmt(Math.floor(warmMs/1000));
   info.textContent='Kurs läuft';main.textContent='Pause';sichern();paint();return;
  }
  if(since!==null)return pause();
  if(automatic&&phaseStart===null){resetMess();mess.querySelector('button').textContent='Uhrwerte abrufen'}
  const resumed=Date.now();phaseStart??=resumed;pulseDock?.resumeTrace?.();
  if(!run){get('[data-warm]').hidden=true;kurs.querySelector('p').hidden=true;}
  if(automatic){
   mess.querySelector('button').hidden=false;
   if(automatic.checked&&!lastCheck)lastCheck=phaseStart;
  }
  startDay??=new Date(phaseStart).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});since=resumed;teamStart();track();fwDisplayAn(null,timer,()=>current()&&since!==null);release=FW.displayStop;
  info.textContent='Bei Beschwerden aufhören.';main.textContent=warm?'Kurs starten':'Pause';back.textContent='Beenden';end.hidden=true;
  if(warm)info.textContent='Cardio · 10 bis 15 Minuten';sichern();
 };
 end.onclick=()=>{
  if(!current()||finished)return;
  if(since!==null)pause();
  if(total<1000){info.textContent='Noch keine volle Sekunde gemessen.';return}
  finishTime=since===null&&pauseTime?pauseTime:Date.now();clearTimeout(syncTask);resetMess();
  pulseDock?.finish();teamButton?.remove();teamText?.remove();finished=true;sichern(true);main.hidden=end.hidden=true;back.textContent='Schließen';
  if(run||warm)window.svLadeRing?.(timer,total/1000,false,true);
  fwFotoImpuls(get('[data-result]'),uid,{art:run?'laufband':warm?'':'kurs',tag:startDay,minuten:Math.floor((total-(warmEnd?warmMs:0))/60000)});
  if(!run){
   timer.textContent=fmt(Math.floor(total/1000));
   get('[data-split]').textContent=warmEnd?'Cardio '+fmt(Math.floor(warmMs/1000))+' · Kurs '+fmt(Math.floor((total-warmMs)/1000)):warm?'Nur Cardio':'Kurs';
  }
  if(!run){
   if(!aktiv)save.remove();
 get('h2').textContent=warm?'Cardio abgeschlossen':'Kurs abgeschlossen';
   kurs.querySelector('p').hidden=true;
   info.after(kurs);
   if(!automatic&&!FW.demo&&!oldApp){
    kurs.querySelector('p').hidden=false;
    kurs.querySelector('p').textContent='Zeit erfasst. Für Uhrwerte brauchst du die App mit freigegebenem Gesundheitszugriff.';
   }
  }
  if(automatic){
   const fold=mess.closest('.fw-sync-fold');get('[data-result]').before(mess);fold?.remove();
   if(!automatic.checked)mess.querySelector('output').textContent='Noch keine Uhrwerte für den Abschluss abgerufen.';
   mess.querySelector('small').className='fw-kursquelle';
   mess.prepend(mess.querySelector('output'));
   get('[data-sync]').hidden=true;
   mess.querySelector('small').textContent='Puls und Aktivenergie aus '+(os==='ios'?'Apple Health':'Health Connect')+'. Nur hier sichtbar. Die Uhr kann Werte später liefern.'+(silentAvailable()?' Die Nachprüfung läuft einmal, solange diese Ansicht offen bleibt.':'');
   if(!readPeriod(phaseStart,finishTime))resetMess();
   else{
    mess.querySelector('.fw-kursquelle').append(' '+readDeadline(phaseStart)+'.');
    if(automatic.checked)finishRead();
   }
  }
  get('[data-club]').hidden=!aktiv||!!FW.demo;
  nextHint.hidden=true;info.textContent='Trainingszeit ohne Pausen';get('[data-result]').hidden=false;compare();
  if(!FW.demo){
   fwLast(get('[data-result]'),current,Math.round(total/60000),null,null,run?'treadmill':warm?'cardio':warmEnd?'combined':'course',phaseStart);
   const personal=get('.fw-last');
   for(const event of ['input','change','loadsaved'])personal.addEventListener(event,schutzZurueck);
  }
  if(startDay!==day()){save.hidden=true;status.textContent='Der Tag hat gewechselt. Prüfe deinen Trainingstag in der Übersicht.'}
  (aktiv&&!FW.demo&&!save.hidden?save:back).focus({preventScroll:true});box.scrollTop=0;
 };
 const close=()=>{
  if(!finished&&since!==null){pause();return}
  if(!finished&&startDay&&back.textContent!=='Zeit wirklich verwerfen?'){back.textContent='Zeit wirklich verwerfen?';return}
  const personal=get('.fw-last');
  const pending=personal?.hasPendingLoad?.();
  if(finished&&!FW.demo&&!verwerfenBestaetigen&&(pending||(!remember.disabled&&(distance()||wish.value)))){
   verwerfenBestaetigen=true;
   back.textContent='Ohne Speichern schließen';
   if(pending){
    personal.open=true;
    personal.querySelector('[role=status]').textContent='Deine Trainingslast ist noch nicht gespeichert.';
    personal.querySelector('button').focus();
   }else{
    hint.textContent='Deine Eingaben sind noch nicht auf diesem Gerät gespeichert.';
    remember.focus();
   }
   return;
  }
  sichern(true);box.close();clean();
 };
 box.oncancel=e=>{
  e.preventDefault();
  // Zurück darf die laufende Zeit pausieren, aber nie das Verwerfen bestätigen.
  if(!finished&&startDay&&since===null){
   back.textContent='Verwerfen';main.focus();return;
  }
  if(!verwerfenBestaetigen)close();
 };
 back.onclick=()=>{if(since!==null){pause();end.click()}else close()};
 if(run)kmField.oninput=e=>{
  compare();
  const raw=e.target.value.trim(),km=Number(raw.replace(',','.')),seconds=Math.round(total/1000/km);
  get('[data-pace]').textContent=!raw?'':/^\d{1,3}([.,]\d{1,3})?$/.test(raw)&&km>0&&seconds>=1?
   Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' min/km · '+(km*3600000/total).toLocaleString('de-DE',{maximumFractionDigits:1})+' km/h':'Prüfe die Strecke in Kilometern.';
 };
 save.onclick=async()=>{
  if(!aktiv)return;
  if(FW.demo||!current()||!finished||save.disabled||save.hidden)return;
  if(startDay!==day()){save.hidden=true;status.textContent='Der Tag hat gewechselt. Prüfe deinen Trainingstag in der Übersicht.';return}
  save.disabled=true;status.textContent='Wird eingetragen …';
  try{
   const {data,error}=await fwSb().rpc('fitinn_training_setzen',{p_an:true,p_gestern:false});
   if(!current())return;
   if(error||data?.heute!==true)throw Error();
   save.hidden=true;status.dataset.ok='';status.textContent='Heute als Trainingstag eingetragen.';
   if(typeof FI!=='undefined'&&FI)FI.p=data;
   const home=document.getElementById('fiHome');if(home)home.dataset.h='';
  }catch{if(current()){save.disabled=false;status.textContent='Eintrag nicht bestätigt. Bitte erneut versuchen.'}}
 };
 box.showModal();
 const stand=!FW.demo&&fwZeitStand(uid);
 if(!FW.demo){
  if(stand&&stand.sport===sport)zeitSnapshot=JSON.stringify(stand);
  window.addEventListener('storage',zeitWechsel);
  box.addEventListener('click',e=>{
   if(!finished&&zeitKonflikt()){e.stopImmediatePropagation();e.preventDefault();zeitAbgleich()}
  },true);
  if(zeitKonflikt()){
   zeitAbgleich();
   if(stand&&stand.sport!==sport)box.querySelector('p').textContent='Es läuft bereits eine andere Einheit. Öffne sie zuerst und beende sie, bevor du wechselst.';
   return;
  }
 }
 if(stand&&stand.sport===sport){
  ({phaseStart,total,since,pauseTime,warm,warmMs,warmEnd}=stand);
  pauseErledigt=stand.pauseErledigt===true;
  startDay=new Date(phaseStart).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  if(!run){get('[data-warm]').hidden=true;kurs.querySelector('p').hidden=true;}
  if(warmMs)get('[data-split]').textContent='Cardio · '+fmt(Math.floor(warmMs/1000));
  if(automatic){
   mess.querySelector('button').hidden=false;
   mess.querySelector('button').textContent='Uhrwerte abrufen';
   mess.querySelector('output').textContent=silentAvailable()?'Zeit wiederhergestellt. Der automatische Uhrabruf ist aus.':'Zeit wiederhergestellt. Uhrwerte kannst du manuell abrufen.';
  }
  main.textContent=since===null?'Fortsetzen':warm?'Kurs starten':'Pause';
  back.textContent=since===null?'Verwerfen':'Beenden';end.hidden=since!==null;
  info.textContent=since===null?'Pause · Die Uhr steht.':warm?'Cardio läuft':run?'Laufband läuft':'Kurs läuft';
  paint();track();
 }
 if(FW.demo){
  get('[data-wish-label]').hidden=true;remember.hidden=save.hidden=true;hint.textContent='Probelauf · keine Speicherung';
 }else if(current())try{renderLog(readLog())}catch{hint.textContent='Verlauf auf diesem Gerät nicht verfügbar.'}
}
function fwKurzprofil(h,check){
 const owner=FW.owner;
 const valid=()=>owner&&owner===SVU?.id&&owner===FW.owner&&box.isConnected&&FW.wahl?.art==='coach';
 const box=document.createElement('details');
 box.className='fw-optionen fw-kurzprofil';
 box.innerHTML='<summary>Persönlicher Check</summary><p>Freiwillig. Nur für diese Sitzung auf deinem Gerät. Beim Schließen von Fit-Inn werden die Angaben gelöscht. Kein Zugriff für das Team.</p>'+
  '<button type="button" class="btn ghost" data-erlauben>Angaben für diese Sitzung erlauben</button>';
 check.after(box);
 const render=()=>{
  const values=FW.kurzprofil||{};
  box.querySelector('[data-erlauben]')?.remove();
  const form=document.createElement('form');form.autocomplete='off';
  form.innerHTML='<div data-eintraege></div><button type="button" class="btn ghost" data-add>Weiteren Eintrag hinzufügen</button>'+
   '<label>Gewicht in kg<input name="gewicht" type="number" step="0.1" min="1" max="500" inputmode="decimal"></label>'+
   '<label>Größe in cm<input name="groesse" type="number" step="1" min="1" max="300" inputmode="numeric"></label>'+
   '<small>Deine Maße dienen nur deiner Übersicht. Sie bestimmen weder Gewichtsvorschläge noch die Note.</small>'+
   '<button class="btn fw-haupt">Übernehmen</button><button type="button" class="btn ghost" data-clear>Angaben löschen</button><p role="status"></p>';
  box.append(form);
  const fields=form.elements,msg=form.querySelector('p');
  for(const key of ['gewicht','groesse'])fields.namedItem(key).value=values[key]||'';
  const list=form.querySelector('[data-eintraege]');
  const topics=[
   ['Sprunggelenk','umgeknickt knoechel aussenband baenderriss fuss verdreht','Fühlt sich das Gelenk noch instabil an?'],
   ['Kreuzband','knie acl vkb kreuzbandriss kreuzbandplastik','Gibt es noch Einschränkungen bei Richtungswechseln?'],
   ['Meniskus','knie innenmeniskus aussenmeniskus','Blockiert das Knie oder schwillt es noch an?'],
   ['Oberschenkel hinten','hamstring beuger muskelfaserriss zerrung sprint','Spürst du beim Beschleunigen noch ein Ziehen?'],
   ['Oberschenkel vorn','quadrizeps strecker zerrung muskelfaserriss','Gibt es noch Beschwerden beim Schießen?'],
   ['Leiste und Adduktoren','adduktor innen oberschenkel leistenprobleme','Hast du Beschwerden bei seitlichen Bewegungen?'],
   ['Achillessehne','ferse achilles sehnenreizung','Hast du noch Beschwerden beim Abrollen?'],
   ['Wade','wadenmuskel zerrung muskelfaserriss','Spürst du beim Abdrücken noch Schmerzen?'],
   ['Rücken','lws bandscheibe kreuzschmerz','Gibt es noch Einschränkungen beim Heben?'],
   ['Kopfverletzung','zusammenprall gehirnerschuetterung concussion kopfstoss','Fehlt noch die ärztliche Freigabe zur Rückkehr in den Sport?'],
   ['Asthma','atemwege bronchien belastungsasthma luftnot','Gibt es noch ungeklärte Beschwerden bei Belastung?'],
   ['Herz und Kreislauf','blutdruck herzmuskel herzrhythmus myokarditis','Ist die sportliche Belastbarkeit noch ungeklärt?']
  ];
  const norm=t=>t.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
  const collect=()=>Array.from(list.children,row=>row.readEntry());
  const checkRisk=()=>{
   if(!valid())return;
   const risk=collect().some(v=>v.status==='offen'||['ja','unsicher'].includes(v.antwort));
   if(risk){
    h.querySelector('[data-mode=stop]')?.click();
    msg.textContent='Training pausiert. Kläre offene Beschwerden vor dem Wiedereinstieg ab.';
   }else msg.textContent='';
   return risk;
  };
  const add=(entry={})=>{
   const row=document.createElement('details');
   row.open=true;
   row.innerHTML='<summary>Verletzung oder Vorerkrankung</summary><fieldset><label>Suchbegriff oder eigene Angabe<input type="text" maxlength="80" autocomplete="off" spellcheck="false" placeholder="z. B. umgeknickt"></label><div data-treffer></div><label>Wann ungefähr?<input maxlength="32" placeholder="Monat und Jahr"></label><label>Aktueller Stand<select><option value="">Keine Angabe</option><option value="alt">Beschwerdefrei</option><option value="offen">Beschwerden oder unsicher</option></select></label><label><span></span><select><option value="">Keine Angabe</option><option value="ja">Ja</option><option value="nein">Nein</option><option value="unsicher">Unsicher</option></select></label><button type="button" class="btn ghost" data-remove>Eintrag entfernen</button></fieldset>';
   list.append(row);
   const [term,when]=row.querySelectorAll('input'),[state,answer]=row.querySelectorAll('select');
   const results=row.querySelector('[data-treffer]'),question=row.querySelector('span');
   term.value=entry.thema||'';when.value=entry.wann||'';state.value=entry.status||'';answer.value=entry.antwort||'';
   row.readEntry=()=>({thema:term.value.trim(),wann:when.value.trim(),status:state.value,antwort:answer.value});
   const refresh=()=>{
    results.replaceChildren();
    const q=norm(term.value),exact=topics.find(([name])=>norm(name)===q);
    row.querySelector('summary').textContent=term.value.trim()||'Verletzung oder Vorerkrankung';
    question.textContent=exact?.[2]||'Gibt es noch Einschränkungen beim Training?';
    if(exact||q.length<2)return;
    for(const [name,aliases] of topics.filter(([name,aliases])=>q.split(' ').filter(x=>x.length>1).some(x=>norm(name+' '+aliases).split(' ').some(y=>y.length>2&&(y.includes(x)||x.includes(y))))).slice(0,5)){
     const pick=document.createElement('button');pick.type='button';pick.textContent=name;
     pick.onclick=()=>{term.value=name;answer.value='';refresh();when.focus();checkRisk()};
     results.append(pick);
    }
   };
   term.oninput=()=>{answer.value='';refresh();checkRisk()};
   state.onchange=answer.onchange=checkRisk;
   row.querySelector('[data-remove]').onclick=()=>{
    if(!valid())return;
    row.remove();if(FW.kurzprofil)FW.kurzprofil.eintraege=collect();
    checkRisk();form.querySelector('[data-add]').focus();
   };
   refresh();if(entry.thema)row.open=false;return term;
  };
  (values.eintraege||[{}]).forEach(add);
  form.querySelector('[data-add]').onclick=()=>{
   if(!valid())return;
   for(const r of list.children)r.open=false;
   add().focus();
  };
  form.onsubmit=e=>{
   e.preventDefault();if(!valid())return;
   FW.kurzprofil={...Object.fromEntries(new FormData(form)),eintraege:collect().filter(v=>Object.values(v).some(Boolean))};
   if(!checkRisk()){
    msg.textContent='Für diese Sitzung übernommen.';
    for(const r of list.children)r.open=false;
   }
  };
  form.querySelector('[data-clear]').onclick=()=>{
   if(!valid())return;
   FW.kurzprofil=null;form.remove();box.remove();fwKurzprofil(h,check);
   h.querySelector('.fw-kurzprofil summary')?.focus();
  };
 };
 box.querySelector('[data-erlauben]').onclick=()=>{if(valid())render()};
 if(FW.kurzprofil)render();
}
function fwListeFragen(){
  const h = fwHub(); h.scrollTop=0; h.innerHTML = `<div class="fw-b">${fwKopf('Bevor es losgeht')}<h2>Spitzen der Woche</h2>
    <p>Dein Team sieht in der Wochenliste deine Trainingstage als Punkte und deinen gekürzten Namen und deine Spitzenwerte mit Trainingsgewicht und Wiederholungen. Gerätedaten bleiben privat. Die Freigabe gilt nur für dein aktuelles Team. Du kannst sie jederzeit zurücknehmen.</p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-l="1">Ja, ich bin dabei</button><button type="button" class="btn ghost" data-fw-l="0">Nein, nur für mich</button></div></div>`;
  fwBinden(h);
  h.querySelectorAll('[data-fw-l]').forEach(b=>b.onclick=()=>fwListenwahl(b,b.dataset.fwL==='1',true));
}
async function fwListenwahl(b,an,start){
 const owner=FW.owner,root=b.closest(start?'.fw-unten':'.fw-spitzen');
 if(!root||root.hasAttribute('aria-busy')||!owner||owner!==SVU?.id)return;
 const valid=()=>b.isConnected&&owner===FW.owner&&owner===SVU?.id;
 const buttons=root.querySelectorAll('[data-fw-l],#fwListe');
 root.setAttribute('aria-busy','true');
 buttons.forEach(el=>el.disabled=true);
 root.querySelector('.fw-list-error')?.remove();
 try{
  const {data,error}=await fwSb().rpc('fitinn_liste_setzen',{p_an:an});
  if(!valid())return;
  if(error||!data?.darf||data.liste!==an)throw Error();
  FW.d=data;
  if(start)fwSatz();else root.outerHTML=fwSpitzenHtml(data);
 }catch{
  if(!valid())return;
  const msg=document.createElement('p');
  msg.className='fw-list-error';msg.setAttribute('role','alert');
  msg.textContent='Änderung der Wochenliste nicht bestätigt. Bitte versuch es erneut.';
  root.prepend(msg);
 }finally{
  root.removeAttribute('aria-busy');
  buttons.forEach(el=>el.disabled=false);
 }
}
// Nur fachlich bestätigte Einträge kommen in dieses Verzeichnis.
// Das lokale Prüfwerkzeug setzt die Entwürfe ausschließlich im Testfenster ein.
const FW_HILFEN = Object.freeze({"hexbar": ["Hex Bar Squats oder Kreuzheben", "Hex Bar mit gesicherten Scheiben", "Gesäß, Oberschenkel, Rückenstrecker", "Hier ist die Hebevariante beschrieben. Die Kniebeuge bitte gesondert zeigen lassen.", "Stell dich mittig in den Rahmen und greife beide Griffe gleich hoch. / Beuge Hüfte und Knie und spanne den Rumpf an. / Drück die Füße in den Boden und strecke Hüfte und Knie gemeinsam. / Schieb die Hüfte zurück und setz ruhig ab.", "Die ganze Fußsohle bleibt belastet. / Halte die Stange waagerecht.", "Hüfte schießt vor den Schultern hoch. / Oberkörper lehnt am Ende nach hinten.", "Hohe Griffe mit geringer Last.", "Langsamer absetzen."], "burpee_box": ["Burpee mit Boxsprung", "Rutschfeste, stabile Box", "Beine, Gesäß, Brust, Rumpf", "Verbinde den Stütz mit einer kontrollierten Landung.", "Geh vor der Box in die Hocke und setz die Hände auf. / Bring die Füße zurück in den Stütz und wieder nach vorn. / Richte dich aus und spring beidbeinig auf die Box. / Lande weich mit beiden Füßen vollständig auf der Box und steig einzeln ab.", "Erst sicher stehen, dann springen. / Knie folgen den Fußspitzen.", "Landung auf der Kante. / Von der Box herunterspringen.", "Zurücksteigen und auf die Box steigen.", "Nach Einweisung einen Liegestütz ergänzen."], "ausfallschritt": ["Laufende Ausfallschritte", "Freie Bahn, optional Kurzhanteln", "Oberschenkel, Gesäß", "Geh mit kontrollierter Kniebeuge von Schritt zu Schritt.", "Stell dich hüftbreit hin. / Mach einen Schritt und senke das hintere Knie kontrolliert Richtung Boden. / Drück dich über den vorderen Fuß hoch. / Setz das andere Bein nach vorn.", "Becken gerade halten. / Vorderes Knie in Fußrichtung führen.", "Füße wie auf einem Seil setzen. / Vorderes Knie kippt ein.", "Am Platz mit Halt üben.", "Mit leichten Kurzhanteln gehen."], "pogo": ["Pogo Jumps", "Ebene, griffige Fläche", "Waden, Fußmuskulatur", "Spring klein und federnd aus den Sprunggelenken.", "Stell dich hüftbreit hin. / Lass die Knie locker und spann den Rumpf an. / Feder beidbeinig kurz hoch. / Lande leise und feder am selben Ort weiter.", "Kleine Sprünge. / Gleichmäßig auf beiden Füßen landen.", "Knie durchdrücken. / In eine tiefe Kniebeuge fallen.", "Beidbeinig auf die Zehen heben und senken.", "Kleine Sprünge über eine Linie."], "landmine_press": ["Landmine Squat und Press", "Fest verankerte Landmine mit gesicherter Last", "Beine, Gesäß, Schultern, Trizeps", "Verbinde Kniebeuge und schräges Drücken.", "Halte das freie Ende beidhändig vor der Brust. / Geh mit stabilem Rumpf in die Kniebeuge. / Steh auf und drück das Ende schräg nach vorn oben. / Führ es zurück zur Brust.", "Fersen bleiben am Boden. / Rippen über dem Becken halten.", "Ins Hohlkreuz ausweichen. / Stange zur Brust fallen lassen.", "Kniebeuge ohne Drücken.", "Unten kurz stabil halten."], "landmine_rotation": ["Landmine Core Rotation", "Fest verankerte Landmine mit gesicherter Last", "Schräge Bauchmuskeln, Gesäß, Schultern", "Führe das Stangenende im Bogen von Seite zu Seite.", "Greif das Ende beidhändig vor dem Körper. / Senke es mit leicht gebeugten Armen zu einer Seite. / Dreh Füße und Hüfte mit. / Führ die Stange über die Mitte zur Gegenseite.", "Rumpf stabil halten. / Knie und Füße drehen gemeinsam.", "Füße festkleben lassen. / Last aus dem unteren Rücken schleudern.", "Kleiner Bogen ohne Zusatzscheiben.", "An den Umkehrpunkten kurz halten."], "kb_rudern": ["Kettlebell Rudern", "Kettlebell und stabile Bank", "Breiter Rückenmuskel, oberer Rücken, Bizeps", "Zieh die Kugel einarmig zum Becken.", "Stütz die freie Hand auf der Bank ab. / Schieb die Hüfte zurück und lass den Arm hängen. / Zieh den Ellbogen dicht am Körper nach hinten. / Senk die Kugel kontrolliert und wechsle nach dem Satz die Seite.", "Hals in Verlängerung des Rückens. / Schultern auf gleicher Höhe.", "Oberkörper aufdrehen. / Schulter zum Ohr ziehen.", "Leichtere Kugel verwenden.", "Oben kurz halten und langsam absenken."], "kb_swing": ["Kettlebell Swing", "Kettlebell, freie Fläche", "Gesäß, hintere Oberschenkel, Rumpf", "Der Schwung kommt aus der Hüftstreckung.", "Stell die Kugel knapp vor dich und greif sie aus der Hüftbeuge. / Zieh sie zwischen die Oberschenkel zurück. / Streck die Hüfte zügig und lass die Kugel bis höchstens auf Brusthöhe schwingen. / Beug die Hüfte beim Rückschwung und stell die Kugel nach dem letzten Schwung kontrolliert ab.", "Arme bleiben locker. / Oben aufrecht stehen.", "Kugel mit den Armen heben. / Oberkörper nach hinten werfen.", "Kettlebell zuerst ohne Schwung heben.", "Nach Technikprüfung eine etwas schwerere Kugel verwenden."], "kabel_brust": ["Brustpresse am Kabelzug", "Zwei Kabelgriffe auf Brusthöhe", "Brust, Trizeps, vordere Schulter", "Drück die Griffe aus stabilem Stand nach vorn.", "Greif beide Griffe und geh in Schrittstellung. / Halte die Ellbogen etwas unter Schulterhöhe. / Drück beide Griffe nach vorn. / Lass sie langsam zurückkommen.", "Handgelenke gerade halten. / Rumpf ruhig halten.", "Schultern hochziehen. / Ellbogen zu weit hinter den Körper führen.", "Weniger Widerstand einstellen.", "Rückweg bewusst verlängern."], "kabel_rotation": ["Oberkörperrotation am Kabelzug", "Ein Kabelgriff auf Brusthöhe", "Schräge Bauchmuskeln, Rumpf", "Dreh den Brustkorb in einem kleinen kontrollierten Bogen.", "Stell dich seitlich zum Zug. / Greif beidhändig und halte die Hände vor der Brust. / Dreh den Brustkorb im angenehmen Bereich vom Zug weg. / Kehre langsam zurück und wechsle die Seite.", "Becken ruhig halten. / Nur so weit drehen, wie der Rücken stabil bleibt.", "Mit Schwung reißen. / Nur die Arme bewegen.", "Hände näher zur Brust nehmen.", "Hebel mit weiter vorgestreckten Armen verlängern."], "trx_klappmesser": ["TRX Klappmesser", "Geprüfter Schlingentrainer, Matte", "Bauchmuskeln, Hüftbeuger, Schultergürtel", "Hebe die Hüfte aus dem hohen Stütz an.", "Bring die Füße nach Einweisung in die Schlaufen. / Stell die Hände unter die Schultern und komm in den Stütz. / Zieh die Hüfte mit langen Beinen nach oben. / Senk sie langsam bis zur geraden Körperlinie.", "Drück den Boden aktiv weg. / Halte gleichmäßige Spannung in beiden Schlaufen.", "Im Rücken durchhängen. / Mit den Füßen Schwung holen.", "Stütz am Boden ohne Schlaufen.", "Oben kurz halten und langsam zurückkehren."]});
const FW_PRUEFTEXTE = null;
function fwHilfe(k){
  const entry=FW_PRUEFTEXTE?.[k]||FW_HILFEN[k];
  if(!entry)return '';
  const [titel,geraet,muskeln,kurz,ablauf,achte,fehler,leicht,schwer]=entry;
  const list=(text,tag)=>'<'+tag+'>'+text.split(' / ').map(t=>'<li>'+fwE(t)+'</li>').join('')+'</'+tag+'>';
  return '<details class="fw-guide"><summary>'+(FW_PRUEFTEXTE?'Entwurf prüfen · nicht freigegeben':'So geht die Übung')+'</summary><p>Orientierung nach deiner Einweisung. Bei Schmerzen abbrechen.</p><p>'+fwE(kurz)+'</p><p>'+fwE(geraet)+' · '+fwE(muskeln)+'</p>'+
    list(ablauf,'ol')+'<h3>Achte darauf</h3>'+list(achte,'ul')+'<h3>Häufige Fehler</h3>'+list(fehler,'ul')+
    '<p><b>Leichter</b> '+fwE(leicht)+'</p><p><b>Schwerer</b> '+fwE(schwer)+'</p></details>';
}
function fwSatzStempel(owner,d,x,E,day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})){
 return JSON.stringify([owner,day,d.plan.id,d.einheit?.id??null,d.saetze?.map(s=>s.id),x.u.k,x.satz,!!x.u.kg,FW.modus,!!E.locker]);
}
function fwSatz(){
  fwPauseLokal('end',FW.d);
  FW.restzeit=null;
  FW.beginn??=Date.now();
  const d = FW.d, F = fwFolge(d), i = fwOffen(d); if(i < 0) return fwAbschluss();
  const counts=new Map();
  for(const s of d.saetze||[])counts.set(s.uebung,(counts.get(s.uebung)||0)+1);
  const rest=F.filter(s=>s.satz>(counts.get(s.u.k)||0)),erledigt=F.length-rest.length;
  const x=F[i],u=x.u,E=fwEmpfehlung(d,u,x.satz),vor=E.ref,heute=(d.saetze||[]).filter(s=>s.uebung===u.k);
  let wdh = vor ? vor.wdh : E.wdh, kg = vor ? Number(vor.kg) || 0 : (E.kg || 0);
  if(FW.modus==='easy'&&!vor){wdh=d.plan.wdh_von;kg=0}
  const h = fwHub();
  h.scrollTop=0;
  const wZiel=Math.max(1,Math.min(200,E.wdh)), kZiel=Math.max(0,Math.min(400,E.kg||0));
  if(E.planGrenze)wdh=wZiel;
  if(E.locker){wdh=E.wdh;kg=0}
  const vergleich=vor?(heute.length?'Heute · Satz '+(x.satz-1):'Zuletzt')+' · '+vor.wdh+' Wdh.'+
    (u.kg&&vor.kg!=null?' · '+fwKg(vor.kg):''):'';
  const anders=!E.locker&&FW.wahl?.art==='coach'&&FW.modus!=='easy'&&vor&&(wdh!==wZiel||(u.kg&&kg!==kZiel));
  h.innerHTML = `<div class="fw-b fw-satzb">${fwKopf('', `Satz ${x.satz} von ${d.plan.saetze} · ${erledigt + 1} von ${F.length}`)}
    <div class="fw-bahn"><i style="width:${Math.round(erledigt / F.length * 100)}%"></i></div>
    <p class="fw-paar">Paar ${x.paar+1} von ${d.plan.paare.length}</p>
    <button type="button" class="fw-fig" aria-label="Bild vergrößern für ${fwE(u.titel)}" hidden></button>
    <h2>${fwE(u.titel)}</h2><p class="fw-tipp">${fwE(FW_TIPP[u.k] || '')}</p>
    ${fwHilfe(u.k)}
    <div class="fw-empf"><p>${E.neuWaehlen?fwE(E.text):FW.wahl?.art==='buch'?'':FW.modus==='easy'?'Heute locker. Passe die Werte nach unten an, wenn du mehr Reserve brauchst.':fwE(E.text)}</p>${anders?`<button type="button" id="fwVorschlag">Vorschlag übernehmen · ${wZiel}${u.kg?' × '+fwKg(kZiel):' Wdh.'}</button>`:''}</div>
    <section class="fw-uhr"><button type="button" id="fwMessen">Satz starten</button><output id="fwZeit" aria-live="off">00:00</output>
      <small id="fwMessinfo">Zeit optional · Puls bleibt auf dem Gerät.</small><button type="button" id="fwAbbruch">Bei Beschwerden abbrechen</button></section>
    ${fwGurtPanel()}<p class="fw-origin" id="fwOrigin">${fwE(vergleich||(heute.length||d.letzte?.[u.k]?.length?'Kein passender Satz · Werte selbst wählen':'Deine Werte'))}</p>
    <div class="fw-ein">
      <div class="fw-zahl"><span>Wiederholungen</span><div><button type="button" data-fw-w="-1" aria-label="Eine weniger">−</button><input id="fwW" aria-label="Wiederholungen" autocomplete="off" inputmode="numeric" enterkeyhint="done" value="${wdh}"><button type="button" data-fw-w="1" aria-label="Eine mehr">+</button></div></div>
      ${u.kg ? `<div class="fw-zahl"><span>Gewicht in kg</span><div><button type="button" data-fw-k="-2.5" aria-label="Weniger Gewicht">−</button><input id="fwK" aria-label="Gewicht in kg" autocomplete="off" inputmode="decimal" enterkeyhint="done" value="${String(kg).replace('.', ',')}"><button type="button" data-fw-k="2.5" aria-label="Mehr Gewicht">+</button></div></div>` : ''}
    </div>
    <p class="fi-msg" id="fwMsg" role="status" aria-live="polite"></p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwOk">Satz geschafft</button><button type="button" class="btn ghost" id="fwUeb">Zur Übersicht</button></div></div>`;
  const cue=h.querySelector('.fw-tipp'),guide=h.querySelector('.fw-guide summary');
  if(cue&&guide)guide.after(cue);
  fwBinden(h); fwFigurStart(h.querySelector('.fw-fig'), u.k);
  fwVerlaufEinrichten(h,d,u);
  if(u.k==='burpee_box'){
    const floor=document.createElement('button');floor.type='button';floor.className='fw-fig';floor.hidden=true;
    floor.setAttribute('aria-label','Bild vergrößern für Burpee am Boden');
    h.querySelector('.fw-fig').before(floor);fwFigurStart(floor,'burpee_boden');
  }
  const source=h.querySelector('#fwOrigin');
  const reps=h.querySelector('#fwW'),weight=h.querySelector('#fwK'),msg=h.querySelector('#fwMsg');
  function uebernommen(text){
   msg.textContent=text;
   const bar=h.querySelector('.fw-satzb>.fw-unten');
   if(!bar||!msg.isConnected)return;
   const bottom=Math.min(h.getBoundingClientRect().bottom,bar.getBoundingClientRect().top);
   const shift=msg.getBoundingClientRect().bottom-bottom+6;
   if(shift>0)h.scrollTop+=Math.ceil(shift);
  }
  function validate(){
   const w=reps.value.trim(),k=weight?.value.trim().replace(',','.')||'';
   const badW=!/^\d{1,3}$/.test(w)||Number(w)<1||Number(w)>200;
   const badK=weight&&(!/^\d{1,3}(?:\.\d)?$/.test(k)||Number(k)>400);
   reps.setAttribute('aria-invalid',String(badW));
   weight?.setAttribute('aria-invalid',String(!!badK));
   weight?.classList.toggle('fw-wide',k.length>3);
   msg.textContent=badW?'Bitte 1 bis 200 ganze Wiederholungen eingeben.':badK&&!k?'Trag dein Gewicht ein. Ohne Zusatzgewicht gib 0 ein.':badK?'Bitte 0 bis 400 kg mit höchstens einer Nachkommastelle eingeben.':'';
   if(!badW)wdh=Number(w);
   if(weight&&!badK)kg=Number(k);
   return badW?reps:badK?weight:null;
  }
  function showValues(){
   reps.value=String(wdh);
   if(weight)weight.value=String(kg).replace('.',',');
   validate();
  }
  // Geräteentwurf nur nach eigener Zustimmung. Weder Messdaten noch eine Gutschrift wiederherstellen.
  const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const draftKey='fitinn:satz:entwurf',owner=FW.owner;
  const draftDay=day(),stamp=fwSatzStempel(owner,d,x,E,draftDay);
  const current=()=>owner&&owner===SVU?.id&&FW.owner===owner&&FW.d===d&&!FW.demo&&!d.einheit?.fertig&&reps.isConnected;
  const deviceKey='fitinn:satz:lokal:'+owner;
  let offer,deviceRaw=null,retryId=null;
  function deviceAllowed(){return current()&&localStorage.getItem('fitinn:satz:erlaubt:'+owner)==='1'}
  function discard(){
    offer?.remove();
    try{if(JSON.parse(sessionStorage.getItem(draftKey))?.stamp===stamp)sessionStorage.removeItem(draftKey)}catch{}
    try{
     if(deviceRaw&&localStorage.getItem(deviceKey)===deviceRaw&&JSON.parse(deviceRaw).stamp===stamp){
      localStorage.removeItem(deviceKey);deviceRaw=null;
     }
    }catch{}
  }
  let unsaved=false;
  reps.confirmLeave=async()=>{
    if(!current()||window.__svbcOut)return false;
    if(!unsaved||h.querySelector('#fwMessen')?.disabled)return true;
    if(document.querySelector('.sv-trainfrage[open]'))return false;
    const leave=await fwVerwerfenFragen('Satz verlassen?',
     [['Eingaben nicht gesichert.',' Deine Änderungen an diesem Satz gehen verloren.']],
     'Verwerfen','Weiter bearbeiten');
    if(!current()||window.__svbcOut)return false;
    if(!leave)(validate()||reps).focus();
    return leave;
  };
  function remember(started=false,vorgang=null){
    if(!current())return;
    unsaved=true;
    fwWiederStart.angebot=owner;
    retryId=null;
    if(validate()){discard();return}
    // Ersetzen statt erst löschen: Bei vollem Speicher bleibt der letzte Entwurf erhalten.
    offer?.remove();
    retryId=vorgang;
    const raw=JSON.stringify({stamp,at:Date.now(),started,wdh,kg:weight?kg:null,...(vorgang?{vorgang}:{})});
    try{sessionStorage.setItem(draftKey,raw);unsaved=false}catch{}
    try{
     if(deviceAllowed()&&localStorage.getItem(deviceKey)===deviceRaw){
      localStorage.setItem(deviceKey,raw);deviceRaw=raw;unsaved=false;
     }
    }catch{h.querySelector('#fwMsg').textContent='Neustartsicherung nicht verfügbar.'}
  }
  if(current())try{
    let draft;
    try{draft=JSON.parse(sessionStorage.getItem(draftKey))}catch{}
    try{
     if(deviceAllowed()){
      deviceRaw=localStorage.getItem(deviceKey);
      const saved=JSON.parse(deviceRaw);
      if(saved&&(!Number.isSafeInteger(saved.at)||saved.at>Date.now()||Date.now()-saved.at>=3600000)){
       localStorage.removeItem(deviceKey);deviceRaw=null;
      }else if(saved?.stamp===stamp&&(draft?.stamp!==stamp||saved.at>=draft.at))draft=saved;
     }
    }catch{}
    if(draft&&draft.stamp===stamp&&Number.isSafeInteger(draft.at)&&Date.now()>=draft.at&&Date.now()-draft.at<3600000&&
       Number.isInteger(draft.wdh)&&draft.wdh>=1&&draft.wdh<=200&&
       (weight?Number.isInteger(draft.kg*10)&&typeof draft.kg==='number'&&draft.kg>=0&&draft.kg<=400:draft.kg===null)){
      offer=document.createElement('section');offer.className='fw-entwurf';
      const text=document.createElement('p'),use=document.createElement('button'),remove=document.createElement('button');
      text.textContent=(draft.started===true?'Zeitmessung unterbrochen. Geplant · ':'Offene Eingabe · ')+draft.wdh+' Wdh.'+(weight?' · '+fwKg(draft.kg):'');
      use.type=remove.type='button';use.textContent='Übernehmen';remove.textContent='Verwerfen';
      use.onclick=()=>{
        if(!current()||FW.zeit?.aktiv||reps.disabled||!offer.isConnected||day()!==draftDay||Date.now()<draft.at||Date.now()-draft.at>=3600000){discard();return}
        wdh=draft.wdh;if(weight)kg=draft.kg;
        retryId=!draft.started&&typeof draft.vorgang==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(draft.vorgang)?draft.vorgang:null;
        showValues();updateSuggestion();offer.remove();uebernommen('Eingabe übernommen. Satz noch offen.');
      };
      remove.onclick=discard;
      offer.append(text,use,remove);
      if(draft.started===true){
       offer.classList.add('fw-unterbrochen');
       const heading=document.createElement('strong'),note=document.createElement('small');
       heading.textContent='Zeitmessung unterbrochen';
       text.textContent='Geplant · '+draft.wdh+' Wdh.'+(weight?' · '+fwKg(draft.kg):'');
       note.textContent='Der Satz ist noch nicht gespeichert.';
       offer.prepend(heading);text.after(note);
       h.querySelector('.fw-uhr').before(offer);
      }else source.after(offer);
    }else if(draft)sessionStorage.removeItem(draftKey);
  }catch{}
  if(E.locker&&weight){weight.value='';weight.placeholder='kg'}
  weight?.classList.toggle('fw-wide',weight.value.length>3);
  for(const field of [reps,weight].filter(Boolean)){
   field.setAttribute('aria-describedby',vergleich?'fwOrigin fwMsg':'fwMsg');
   field.onfocus=()=>field.select();
   field.oninput=()=>{updateSuggestion();source.textContent=vergleich||'Deine Eingabe';remember()};
   field.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();const bad=validate();if(bad)bad.focus();else field.blur()}
   };
  }
  const apply=h.querySelector('#fwVorschlag');
  function updateSuggestion(){
   if(!apply)return false;
   const raw=weight?.value.trim().replace(',','.');
   const sameLoad=!weight||(/^\d{1,3}(?:\.\d)?$/.test(raw)&&Number(raw)===kZiel);
   const unchanged=sameLoad&&reps.value.trim()===String(vor.wdh);
   apply.hidden=!unchanged;
   apply.disabled=!unchanged;
   h.querySelector('.fw-empf p').textContent=unchanged?E.text:sameLoad?'':'Gewicht geändert. Wähle die Wiederholungen selbst.';
   return unchanged;
  }
  if(apply)apply.onclick=()=>{
   if(!current()||reps.disabled||FW.zeit?.aktiv||day()!==draftDay||!updateSuggestion())return;
   const fresh=fwEmpfehlung(d,u,x.satz);
   if(fresh.ref?.id!==vor.id||fresh.wdh!==wZiel||fresh.kg!==E.kg||fresh.neuWaehlen){
    apply.remove();h.querySelector('.fw-empf p').textContent='Wähle die Wiederholungen selbst.';return;
   }
   reps.value=String(wZiel);validate();updateSuggestion();remember();uebernommen('Vorschlag übernommen');
  };
  h.querySelectorAll('[data-fw-w],[data-fw-k]').forEach(b=>b.onclick=()=>{
   if(E.locker&&weight&&!weight.value.trim()){
    if(b.dataset.fwW){
     if(!/^\d{1,3}$/.test(reps.value)){reps.focus();return}
     reps.value=String(Math.max(1,Math.min(200,Number(reps.value)+Number(b.dataset.fwW))));
     remember();return;
    }
    weight.value='0';
   }
   const bad=validate();if(bad){bad.focus();return}
   if(b.dataset.fwW)wdh=Math.max(1,Math.min(200,wdh+Number(b.dataset.fwW)));
   else kg=Math.round(Math.max(0,Math.min(400,kg+Number(b.dataset.fwK)))*10)/10;
   showValues();updateSuggestion();remember();source.textContent=vergleich||'Deine Eingabe';
  });
  h.querySelector('#fwUeb').onclick=async()=>{if(FW.demo||await reps.confirmLeave()){FW.offenerVersand=null;fwStart()}};
  h.querySelector('#fwAbbruch').onclick=()=>{FW.offenerVersand=null;if(current())discard();fwUnterbrechen(h,!!versuch?.gesendet)};
  const mehr=rest.length>1;
  const spaeter=fwReihenfolge(d);
  const anderes=rest.find(s=>s.paar!==x.paar);
  const frei=!d.plan.paare[x.paar].some(v=>counts.has(v.k));
  if(frei&&anderes){
   const menu=document.createElement('details');
   menu.className='fw-optionen fw-tausch';
   menu.innerHTML='<summary>Gerät belegt?</summary><p>Das ganze Paar kommt später dran. Weiter mit '+fwE(anderes.u.titel)+'.</p><button type="button" class="btn ghost">Paar zurückstellen</button>';
   if(spaeter.length)menu.insertAdjacentHTML('beforeend','<button type="button" class="btn ghost">Zur Planfolge</button>');
   menu.querySelectorAll('button').forEach((btn,index)=>btn.onclick=()=>{
    if(!btn.isConnected||FW.owner!==SVU?.id||FW.d!==d||FW.zeit||h.querySelector('#fwOk').disabled)return;
    FW.reihenfolge=index?null:{owner:FW.owner,plan:d.plan.id,tag,paare:[...spaeter.filter(p=>p!==x.paar),x.paar]};
    const kept=fwPaarablage(d,true);
    fwSatz();
    if(!kept&&h.querySelector('#fwMsg'))h.querySelector('#fwMsg').textContent='Reihenfolge nur für das laufende Training übernommen. Gerätespeicher nicht verfügbar.';
    const heading=h.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
   });
   h.querySelector('#fwMsg').before(menu);
  }
  fwUhr(h,mehr,validate,remember);
  const tag=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  let versuch;
  const ok=h.querySelector('#fwOk');
  ok.onclick=()=>senden(false);
  async function senden(nachholen){
    if(ok.disabled||!ok.isConnected||FW.d!==d||owner!==SVU?.id)return;
    FW.offenerVersand=null;
    ok.disabled=true;
    if(FW.owner!==SVU?.id||FW.zeit?.aktiv)return;
    if(!versuch){const bad=validate();if(bad){ok.disabled=false;bad.focus();return}}
    offer?.remove();
    h.querySelector('#fwUeb').disabled=true;
    const t=FW.zeit;
    versuch??={ende:t?.ende??Date.now(),args:{p_saetze:d.saetze||[],p_plan:d.plan.id,p_uebung:u.k,p_wdh:wdh,p_kg:u.kg?kg:null,
      p_dauer:t?.sekunden??null,p_vorgang:t?.id??retryId??crypto.randomUUID(),p_tag:t?.tag??tag}};
    const {ende,args}=versuch;
    // Auch unveränderte Vorgaben vor dem Versand sichern. Keine Messwerte wiederherstellen.
    if(!t&&!nachholen&&!versuch.gesendet&&current()&&day()===draftDay)remember(false,args.p_vorgang);
    h.querySelectorAll('[data-fw-w],[data-fw-k],#fwVorschlag,#fwW,#fwK').forEach(b=>b.disabled=true);
    h.querySelector('.fw-tausch')?.remove();
    h.querySelector('#fwMessen').disabled=true;
    const passend=()=>current()&&ok.isConnected&&!window.__svbcOut&&day()===args.p_tag&&
      fwSatzStempel(owner,d,x,E,day())===stamp;
    if(!FW.demo&&!versuch.gesendet&&navigator.onLine===false&&passend()){
      ok.disabled=false;h.querySelector('#fwUeb').disabled=false;
      ok.textContent='Erneut versuchen';
      uebernommen('Offline. Lass den Satz offen, dann speichern wir ihn bei Netzrückkehr.');
      versuch.offline=true;
      FW.offenerVersand=()=>{if(passend())void senden(true)};
      return;
    }
    try{
      const client=fwSb();
      let token;
      if(versuch.offline){
        const {data:auth}=await fwMitFrist(client.auth.getSession());
        if(!passend()||auth?.session?.user?.id!==owner||!auth.session.access_token)throw Error('Sitzung prüfen');
        token=auth.session.access_token;
      }
      const request=client.rpc('fitinn_satz_zeit',args);
      versuch.gesendet=true;
      const {data,error}=await fwMitFrist(token?request.setHeader('Authorization','Bearer '+token):request);
      if(!ok.isConnected||FW.owner!==SVU?.id||FW.d!==d)return;
      if((!error&&data?.darf)||['P0412','P0411','P0409'].includes(error?.code))discard();
      if(error?.code==='P0412'||(!error&&data?.darf&&!data.einheit?.fertig&&!fwSatzBestaetigt(args.p_saetze,data,args.p_uebung))){
        const zurueck=h.querySelector('#fwUeb');
        zurueck.disabled=false;zurueck.textContent='Aktuellen Stand laden';
        h.querySelector('#fwMsg').textContent='Dein Training hat sich geändert. Prüfe die gespeicherten Sätze, bevor du weitermachst.';
        return;
      }
      if(error?.code==='P0411'){
        h.querySelector('#fwUeb').disabled=false;
        h.querySelector('#fwMsg').textContent='Der Plan hat sich geändert. Dieser Satz wurde nicht gespeichert. Prüfe den Plan in der Übersicht.';
        return;
      }
      if(error?.code==='P0409'){
        h.querySelector('#fwUeb').disabled=false;
        h.querySelector('#fwMsg').textContent='Heute schon abgeschlossen. Dieser Satz wurde nicht ergänzt. Öffne die Übersicht für dein Ergebnis.';
        return;
      }
      if(error||!data?.darf)throw error||Error('Keine Freigabe.');
      if(data.einheit?.fertig){fwZeitEnde();FW.d=data;return fwErgebnis()}
      if(FW.reserve)delete FW.reserve[u.k];
      // Freeze the interval before the request, commit it only on successful save.
      if(FW.energieEnde==null){
        FW.vorMessung=d.saetze?.length||0;
        if(t?.startMs)FW.beginn=t.startMs;
      }
      FW.energieEnde=ende;
      FW.letzter={satzId:data.gespeicherter_satz??data.saetze?.at(-1)?.id,k:u.k,startMs:t?.startMs,diagramm:t?.diagramm,sekunden:t?.sekunden,puls:t?.anzahl?Math.round(t.summe/t.anzahl):null,anzahl:t?.anzahl,max:t?.spitze,luecke:t?.luecke,ende:t?.ende,abschluss:t?.abschluss};
      fwUhrMerken(d,data,t);fwZeitEnde();FW.d=data;
      const best = Number((d.best || {})[u.k] || 0), wert = (u.kg && kg > 0 ? kg : 1) * wdh; fwPause(best > 0 && wert > best ? u : null);
    }catch(e){ if(!ok.isConnected||FW.owner!==SVU?.id||FW.d!==d)return;ok.disabled=false;h.querySelector('#fwUeb').disabled=false;ok.textContent='Speichern erneut versuchen';
      h.querySelector('#fwMsg').textContent='Bestätigung fehlt. Du kannst dieselben Werte erneut speichern oder in der Übersicht nachsehen.'; } };
}
function fwUnterbrechen(h,versandt){
  if(!h.isConnected||FW.owner!==SVU?.id)return;
  fwPauseLokal('end',FW.d);
  FW.restzeit=null;FW.pauseZurueck=null;
  const saving=versandt??h.querySelector('#fwMessen')?.disabled;
  const notice=saving?'Speichern wurde bereits gestartet. Prüfe den Satz später in der Übersicht.':
    h.querySelector('#fwMessen')?'Der offene Satz wurde nicht gespeichert.':'Bereits gespeicherte Sätze bleiben erhalten.';
  clearInterval(FW.t);fwZeitEnde();FW.reserve={};FW.letzter=null;FW.beginn=null;FW.energieEnde=null;FW.vorMessung=0;FW.pausenwahl=null;FW.modus='stop';
  fwTrennen();
  h.innerHTML='<div class="fw-b">'+fwKopf('Pause')+'<h2 tabindex="-1">Training unterbrechen</h2><p>Bei Beschwerden nicht weitertrainieren. Lass sie abklären. Bei starken Brustschmerzen, schwerer Atemnot oder Ohnmacht sofort 112 rufen.</p><p>'+notice+'</p><div class="fw-unten"><button type="button" class="btn fw-haupt" data-fw-zu>Schließen</button></div></div>';
  fwBinden(h);h.scrollTop=0;h.querySelector('h2').focus({preventScroll:true});
}
function fwEndpuls(t){
 const last=FW.kurve?.at(-1);
 if(!last||!fwPulsAktuell()||!FW.signalfolge||FW.wahl?.art!=='coach'||!FW.owner||FW.owner!==SVU?.id||
    last.time!==t.letztesSignal||last.time>t.ende||t.ende-last.time>3000||t.unterbrochen)return null;
 return {bpm:last.bpm,folge:FW.signalfolge,owner:FW.owner};
}
function fwPausenpuls(){
 const el=document.querySelector('#fwHub [data-pausenpuls]');if(!el)return;
 const s=FW.letzter,a=s?.abschluss,b=FW.kurve?.at(-1),now=Date.now();
 let text='';
 if(a&&a.owner===FW.owner&&FW.owner===SVU?.id&&FW.wahl?.art==='coach'&&now>=s.ende&&now-s.ende<=120000){
  if(!b||a.folge!==FW.signalfolge||!fwPulsAktuell())text='Messlücke seit Satzende. Kein Vergleich möglich.';
  else if(b.time-s.ende>=1000){
   const delta=b.bpm-a.bpm;
   text='Bei Satzende '+a.bpm+' bpm · Nach '+Math.floor((b.time-s.ende)/1000)+' Sek. '+(delta===0?'unverändert':Math.abs(delta)+' bpm '+(delta>0?'höher':'niedriger'))+'.';
  }
 }
 if(el.textContent!==text)el.textContent=text;
 el.hidden=!text;
}
function fwPauseHinweis(){ const m = document.querySelector('#fwHub #fwPh'); if(!m) return; fwPausenpuls(); const rest = Number(m.dataset.rest || 0);
  m.textContent = rest <= 0 ? 'Wenn du mehr Zeit brauchst, verlängere die Pause.' : FW.modus==='easy'?'Lass dir Zeit. Der Timer ist ein Vorschlag.':FW.wahl?.ton==='direkt'?'Pause. Erst bereit, dann weiter.':'Atme ruhig weiter.'; }
// Nur nach lokaler Wahl. Die Satz-ID wird mit der frisch geladenen Einheit abgeglichen.
function fwPaarfolgeGueltig(d,paare){
 const n=d.plan?.paare?.length;
 return Array.isArray(paare)&&paare.length>0&&paare.length<=n&&
  new Set(paare).size===paare.length&&paare.every(i=>Number.isInteger(i)&&i>=0&&i<n);
}
function fwPauseLokal(action,d,stand){
 if(FW.demo)return null;
 const owner=FW.owner;
 if(!owner||owner!==SVU?.id)return null;
 const key='fitinn-pause-v1:'+owner;
 try{
  const last=d?.saetze?.at(-1)?.id;
  if(action==='delete'){localStorage.removeItem(key);return localStorage.getItem(key)===null}
  if(!fwWahl(owner)?.pauseMerken){localStorage.removeItem(key);return null}
  // Alte Fenster kennen den jüngsten Satz noch nicht. Die fremde Pause
  // weder anzeigen noch überschreiben. Ein neuer Satz kennt seinen Vorgänger.
  const stored=localStorage.getItem(key);
  let row=null;
  try{row=JSON.parse(stored)}catch{}
  if((action==='load'||action==='save')&&row?.last!=null&&row.last!==last&&
     !d?.saetze?.some(s=>s.id===row.last)&&
     row.day===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})&&
     Number.isSafeInteger(row.end)&&row.end>Date.now()&&row.end-Date.now()<=3600000)return null;
  if(action==='save'&&stand&&stand.last===last&&stand.owner===owner){
   const {end,day}=stand;
   const existing=fwPauseLokal('peek',d);
   if(existing&&existing.end>end)return existing;
   const row={last,end,day};
   if(stand.plan===d.plan?.id&&stand.paare?.length&&fwPaarfolgeGueltig(d,stand.paare)){
    row.plan=stand.plan;row.paare=stand.paare;
   }
   localStorage.setItem(key,JSON.stringify(row));return null;
  }
  if(!row)return null;
  if(action==='end'&&(row.last!==last||(stand&&row.end!==stand.end)))return null;
  if((action==='load'||action==='peek')&&last&&row.last===last&&d.einheit?.id&&!d.einheit.fertig&&d.plan?.aktiv!==false&&
     row.day===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})&&
     Number.isSafeInteger(row.end)&&row.end>0&&row.end-Date.now()<=3600000){
   if(row.end<=Date.now()){
    // Nach einem Neustart bleibt die Gerätewahl gültig, auch wenn die Pause vorbei ist.
    if(action==='load'){
     if(row.plan!=null&&row.plan===d.plan?.id&&row.paare?.length&&fwPaarfolgeGueltig(d,row.paare)){
      FW.reihenfolge={owner,plan:row.plan,tag:row.day,paare:[...row.paare]};
     }
     localStorage.removeItem(key);
    }
    return null;
   }
   const saved={owner,unit:d.einheit.id,count:d.saetze.length,last,day:row.day,end:row.end};
   if(row.plan!=null&&row.plan===d.plan?.id&&fwPaarfolgeGueltig(d,row.paare)){
    saved.plan=row.plan;saved.paare=row.paare;
   }
   return saved;
  }
  if(action!=='peek')localStorage.removeItem(key);
 }catch{}
 return null;
}
function fwRestzeit(slot,d){
 const saved=FW.restzeit;
 if(!saved)return;
 const valid=()=>saved.owner===FW.owner&&saved.owner===SVU?.id&&saved.unit===d.einheit?.id&&
  !d.einheit?.fertig&&saved.count===d.saetze?.length&&saved.last===d.saetze.at(-1)?.id&&
  !['stop','rest'].includes(FW.modus)&&saved.day===new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 if(!slot||!valid()){FW.restzeit=null;return}
 const line=document.createElement('span');
 line.className='fw-restzeit';line.setAttribute('role','timer');slot.append(line);
 const tick=(refresh=false)=>{
  if(!line.isConnected||FW.restzeit!==saved||FW.d!==d||!valid()){
   slot.querySelector?.('#fwResumePause')?.remove();line.remove();clearInterval(timer);return;
  }
  if(refresh||saved.end<=Date.now()){
   const newer=fwPauseLokal('peek',d);
   if(newer&&newer.last===saved.last&&newer.unit===saved.unit&&newer.end>saved.end)saved.end=newer.end;
  }
  const left=Math.ceil((saved.end-Date.now())/1000);
  if(left<=0){
   line.textContent='Pausenzeit vorbei. Nimm dir bei Bedarf mehr Zeit.';
   slot.querySelector?.('#fwResumePause')?.remove();FW.restzeit=null;clearInterval(timer);return;
  }
  line.textContent='Noch '+fwDauer(left)+' Min. Pause';
 };
 line.fwAktualisieren=()=>tick(true);
 const timer=setInterval(tick,1000);line.fwAktualisieren();
}
function fwPausenton(sek){
 const ctx=FW.ton;
 if(!ctx||ctx.state!=='running'||document.hidden)return;
 try{
  const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
  osc.frequency.value=sek===0?880:sek===10?659:494;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.055,now+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,now+(sek===0 ? .34 : .16));
  osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.36);
 }catch{}
}
function fwPlancheck(h,d,previous){
 const owner=FW.owner,id=previous?.id,plan=d.plan?.id;
 if(FW.demo||!owner||owner!==SVU?.id||!id||!plan||FW.modus==='stop'||FW.modus==='rest')return;
 const control=h.querySelector('[data-plancheck]');
 if(!control)return;
 control.hidden=false;control.style.removeProperty("display");
 control.onclick=async()=>{
  const valid=()=>control.isConnected&&FW.owner===owner&&SVU?.id===owner&&FW.d===d&&
   d.saetze?.at(-1)?.id===id&&d.plan?.id===plan&&!FW.demo&&!['stop','rest'].includes(FW.modus);
  if(!valid()||control.disabled)return;
  control.disabled=true;
  control.textContent='Vergleiche …';
  const hints={
   unter:'Unter dem Planbereich. Du kannst die Pause verlängern. Hol keine Wiederholungen nach.',
   ueber:'Über dem Planbereich. Bleib beim nächsten Satz bei der geplanten Anzahl.',
   bereich:'Im Planbereich. Behalte die Vorgabe bei, solange du die Bewegung sauber ausführst.'
  };
  let timer,result;
  try{
   result=await Promise.race([fwSb().rpc('fitinn_satzcheck',{p_satz:id,p_plan:plan}),
    new Promise(resolve=>{timer=setTimeout(resolve,3500)})]);
  }catch{}finally{clearTimeout(timer)}
  if(!valid())return;
  const text=!result?.error&&Object.hasOwn(hints,result?.data)?hints[result.data]:null;
  if(!text){control.disabled=false;control.textContent='Planvergleich erneut versuchen';return}
  const msg=document.createElement('p');
  msg.className='fw-empf';msg.setAttribute('role','status');msg.textContent=text;
  control.replaceWith(msg);
 };
}
/* Große Schrift (Android-Schriftgröße, Zoom) machte die Pausenziffern breiter als den Bildschirm und schob „Weiter“
   aus dem Bild. Die Ziffern werden dann kleiner, bis beides passt, nie unter 56 px. */
function fwPauseFit(h){
 const fit=()=>{
  const sek=h.querySelector('#fwSek'),ring=sek?.parentElement,weiter=h.querySelector('#fwWeiter');
  if(!sek||!ring||!weiter||!h.isConnected)return;
  sek.style.removeProperty('font-size');sek.style.removeProperty('block-size');
  for(let i=0;i<10;i++){
   const zuBreit=sek.scrollWidth>ring.clientWidth+1||sek.getBoundingClientRect().right>innerWidth+1;
   const zuTief=weiter.getBoundingClientRect().bottom>innerHeight+1;
   if(!zuBreit&&!zuTief)return;
   const px=parseFloat(getComputedStyle(sek).fontSize)*.86;
   if(px<56)return;
   sek.style.setProperty('font-size',px+'px','important');sek.style.setProperty('block-size',Math.ceil(px*1.05)+'px','important');
  }
 };
 fit();
 if(!h.fwFitResize){h.fwFitResize=()=>h.querySelector('#fwSek')&&fit();addEventListener('resize',h.fwFitResize,{passive:true})}
}
function fwPause(rekord,deadline){
  const d = FW.d, i = fwOffen(d); if(i < 0) return fwAbschluss(rekord);
  const previous=d.saetze?.at(-1);
  const paar=d.plan.paare.findIndex(block=>block.some(u=>u.k===previous?.uebung));
  const fertig=paar>=0&&d.plan.paare[paar].every(u=>d.saetze.filter(row=>row.uebung===u.k).length>=d.plan.saetze);
  const title=d.plan.paare.flat().find(u=>u.k===previous?.uebung)?.titel;
  const F = fwFolge(d), naechste = F[i], sek = fwPausenplan(d).sek; let rest = sek,umfang=sek;
  const dauerhaft=FW.wahl?.art==='coach'&&['pause','beides'].includes(FW.wahl.wunsch);
  const aktiv=!dauerhaft&&fwPausenplan(d).extra===20;
  const h = fwHub();
  h.innerHTML = `<div class="fw-b fw-pauseb">${fwKopf('','<button class="fw-x" type="button" id="fwTon" aria-pressed="'+!!FW.ton+'">Ton '+(FW.ton?'an':'aus')+'</button>')}
    ${rekord ? `<p class="fw-rekord">Neuer Bestwert: ${fwE(rekord.titel)}</p>` : ''}
    <div class="fw-ring"><small id="fwPhase" role="status">Pause</small><b id="fwSek" role="timer">${rest}</b></div>
    <div class="fw-naechst"><small>Als Nächstes · Satz ${naechste.satz} von ${d.plan.saetze}</small><b>${fwE(naechste.u.titel)}</b></div>
    <p class="fw-empf" id="fwPh" data-rest="${rest}">Nimm dir die Zeit, die du brauchst.</p>
    <p class="fw-pausenpuls" data-pausenpuls hidden></p><p class="fw-messwert" ${FW.letzter?.anzahl?'':'hidden'}>${fwMesswert()}</p>${FW.letzter?.diagramm||''}

    <div class="fw-check">${title?'<small class="fw-vorher">Gerade erledigt · '+fwE(title)+' · Satz '+Number(previous.nr)+'</small>':''}<div><button type="button" id="fwReserve"  aria-pressed="false">Sauber mit Reserve</button><button type="button" id="fwLocker" aria-pressed="false">Satz war zu schwer</button><button type="button" id="fwStopp">Beschwerden</button></div><p role="status" id="fwFeedback"></p><button type="button" id="fwMerkeLocker" hidden></button></div>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwWeiter">Weiter</button><button type="button" class="btn ghost" id="fwKurzEnde">${fertig?"Paar "+(paar+1)+" geschafft · Zum Abschluss":"Zum Abschluss"}</button><button type="button" class="btn ghost" id="fwMehr" aria-label="Pause um 20 Sekunden verlängern">+20 Sek.</button>
    <button type="button" class="btn ghost" data-plancheck style="display:none" hidden>Letzten Satz mit Plan vergleichen</button>
    <label class="fw-pausenwahl" ${aktiv?'':'hidden'}><input type="checkbox" ${aktiv?'checked':''}>Rest dieser Einheit · +20 Sek. je Pause</label></div>${fwGurtPanel()}</div>`;
  fwBinden(h);fwKorrektur(h,d);fwSatzUhrwert(h); h.scrollTop=0; clearInterval(FW.t);
  fwPlancheck(h,d,previous);
  const sound=h.querySelector('#fwTon');
  const soundState=()=>{
   if(!sound.isConnected)return;
   const state=FW.ton?.state,playing=state==='running';
   sound.textContent=playing?'Ton an':state&&state!=='closed'?'Ton fortsetzen':'Ton aus';
   sound.setAttribute('aria-pressed',String(playing));
  };
  if(FW.ton)FW.ton.onstatechange=soundState;
  soundState();
  sound.onclick=async()=>{
   if(!sound.isConnected||account!==FW.owner||account!==SVU?.id||sound.disabled)return;
   if(FW.ton?.state==='running'){
    const ctx=FW.ton;FW.ton=null;ctx.onstatechange=null;
    ctx.close().catch(()=>{});soundState();return;
   }
   let ctx;
   try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    ctx=FW.ton&&FW.ton.state!=='closed'?FW.ton:new Ctx();
    FW.ton=ctx;ctx.onstatechange=soundState;
    sound.disabled=true;
    await ctx.resume();
    if(FW.ton!==ctx||!sound.isConnected||account!==FW.owner||account!==SVU?.id)return;
    soundState();
    if(ctx.state==='running')fwPausenton(10);
   }catch{
    if(ctx&&FW.ton!==ctx)return;
    if(ctx){ctx.onstatechange=null;ctx.close().catch(()=>{})}
    FW.ton=null;sound.textContent='Ton erneut aktivieren';sound.setAttribute('aria-pressed','false');
   }finally{sound.disabled=false}
  };
  const zeig = () => {
   const s=h.querySelector('#fwSek'),p=h.querySelector('#fwPh'),phase=h.querySelector('#fwPhase');
   if(!s)return clearInterval(FW.t);
   phase.style.setProperty('--charge',360*Math.max(0,1-rest/Math.max(1,umfang))+'deg');
   const count=rest>0&&rest<=5;
   if(s.textContent!==String(rest)){
    s.textContent=rest;
    if(count&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     s.animate?.([{transform:'translateY(5px) scale(.93)'},{transform:'none'}],{duration:280,easing:'ease-out'});
   }
   const title=rest===0?'Bereit?':count?'Gleich geht’s weiter':rest<=10?'Noch kurz durchatmen':'Pause in Sekunden';
   if(phase.textContent!==title)phase.textContent=title;
   s.parentElement.classList.toggle('fw-final',rest<=10);
   s.parentElement.classList.toggle('fw-single',rest<10);
   s.parentElement.classList.toggle('fw-long',rest>=100);
   s.parentElement.classList.toggle('fw-wide',rest>=1000);
   s.setAttribute('aria-label',rest+(rest===1?' Sekunde Pause':' Sekunden Pause'));
   h.querySelector('#fwWeiter').textContent=rest===0?'Nächster Satz':'Weiter';
   p.dataset.rest=rest;fwPauseHinweis();p.hidden=rest>0;
  };
  // Eine Verlängerung aus einem zweiten Fenster darf beim Wiedereinstieg nicht verloren gehen.
  const gemeinsam=wert=>Math.max(wert,fwPauseLokal('peek',d)?.end||0);
  let end=gemeinsam(deadline??((FW.letzter?.ende||Date.now())+sek*1000));
  rest=Math.max(0,Math.ceil((end-Date.now())/1000));zeig();fwPauseFit(h);
  fwSatzFeedback(h,d);
  if(previous?.id&&FW.schwer?.[previous.uebung]?.id===previous.id){
    const heavy=h.querySelector('#fwLocker');
    heavy.disabled=true;heavy.textContent='Zu schwer · gemerkt';heavy.setAttribute('aria-pressed','true');
    h.querySelector('#fwReserve').hidden=true;
    h.querySelector('#fwFeedback').textContent='Die Rückmeldung gilt für diese Einheit.';
    if(!FW.demo&&FW.wahl?.art==='coach')h.querySelector('#fwMerkeLocker').hidden=false;
  }
  const clock=h.querySelector('#fwSek'),account=FW.owner;
  let timer;
  const tick=()=>{
    if(!clock.isConnected||account!==FW.owner||account!==SVU?.id){clearInterval(timer);if(FW.t===timer)fwDisplayAus();return}
    const before=rest;
    if(end<=Date.now()&&FW.d===d){
      const later=fwPauseLokal('peek',d);
      if(later&&later.end>end)end=later.end;
    }
    rest=Math.max(0,Math.ceil((end-Date.now())/1000));
    if(before!==rest)zeig();
    h.querySelector('#fwWeiter')?.classList.toggle('fw-jetzt',rest===0);
    fwPausensignal(before,rest,end);
    if(rest>0)return;
    clearInterval(FW.t);fwDisplayAus();fwPauseLokal('end',d,{end});
  };
  h.querySelector('#fwKurzEnde').onclick=e=>{
    if(!account||account!==FW.owner||account!==SVU?.id||!e.currentTarget.isConnected||FW.d!==d||e.currentTarget.disabled)return;
    FW.restzeit=clock.fwPauseStand();
    fwAbschluss();
  };
  const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  clock.fwPauseStand=()=>{
    const last=d.saetze?.at(-1)?.id;
    return FW.d===d&&end>Date.now()&&last&&d.einheit?.id?
      {owner:account,unit:d.einheit.id,count:d.saetze.length,last,end,day,
       // Nur bei Rückkehr innerhalb der laufenden App. fwPauseLokal speichert weiterhin ausschließlich last/end/day.
       plan:d.plan.id,paare:[...fwReihenfolge(d)],
       neuWaehlen:Object.values(FW.schwer||{}).filter(x=>x.owner===account&&x.unit===d.einheit.id&&x.plan===d.plan.id).map(x=>x.id)}:null;
  };
  clock.fwAktualisieren=()=>{
    if(!clock.isConnected||FW.d!==d||account!==FW.owner||account!==SVU?.id)return;
    const later=fwPauseLokal('peek',d);
    if(later&&later.end>end){
      end=later.end;
      if(rest===0){startTimer();return}
    }
    tick();
  };
  const startTimer=()=>{
    clearInterval(FW.t);tick();
    if(rest>0){
     const neuer=fwPauseLokal('save',d,clock.fwPauseStand());
     if(neuer&&neuer.end>end){end=neuer.end;tick()}
     FW.t=timer=setInterval(tick,200);
     fwDisplayAn(null,clock,()=>FW.t===timer&&FW.d===d&&end>Date.now());
    }
  };startTimer();
  h.querySelector('#fwLocker').onclick=()=>{
    if(!h.isConnected||FW.d!==d||FW.owner!==SVU?.id||FW.d?.saetze?.at(-1)?.id!==previous?.id||h.querySelector('#fwLocker').getAttribute('aria-pressed')==='true')return;
    h.querySelector('#fwLocker').setAttribute('aria-pressed','true');
    h.querySelector('#fwReserve').hidden=true;
    h.querySelector('#fwReserve').setAttribute('aria-pressed','false');
    h.querySelector('#fwFeedback').textContent='Nimm dir mehr Zeit. Für den Rest der Einheit sind Steigerungsvorschläge aus.';
    if(!FW.demo&&FW.wahl?.art==='coach'&&FW.letzter?.k)h.querySelector('#fwMerkeLocker').hidden=false;
    h.querySelector('#fwWeiter').classList.remove('fw-jetzt');
    const row=d.saetze?.at(-1);
    if(row?.id&&d.einheit?.id&&row.uebung===FW.letzter?.k){
      FW.schwer??={};
      FW.schwer[row.uebung]={owner:FW.owner,unit:d.einheit.id,plan:d.plan.id,id:row.id};
    }
    FW.reserve={};FW.modus='easy';end=Math.max(gemeinsam(end),Date.now()+60000);rest=Math.ceil((end-Date.now())/1000);umfang=Math.max(umfang,rest);
    zeig();startTimer();h.querySelector('#fwLocker').textContent='Zu schwer · gemerkt';h.querySelector('#fwLocker').disabled=true;
  };
  h.querySelector('#fwStopp').onclick=()=>fwUnterbrechen(h);
  h.querySelector('#fwWeiter').onclick = () => { clearInterval(FW.t); fwSatz(); };
  const wahl=h.querySelector('.fw-pausenwahl'),owner=FW.owner;
  wahl.querySelector('input').onchange=e=>{
    if(!wahl.isConnected||wahl.hidden||dauerhaft||!owner||owner!==SVU?.id||owner!==FW.owner)return;
    FW.pausenwahl=e.target.checked?{owner,plan:d.plan.id,tag:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})}:null;
  };
  h.querySelector('#fwMehr').onclick = () => {
    if(!wahl.isConnected||owner!==SVU?.id||owner!==FW.owner)return;
    const now=Date.now();
    if(FW.d!==d)return;
    end=gemeinsam(end);
    umfang=end<=now?20:Math.max(umfang,Math.ceil((end-now)/1000))+20;
    end=Math.max(now,end)+20000;rest=Math.ceil((end-now)/1000);
    if(!dauerhaft&&wahl.hidden){
      wahl.hidden=false;
      wahl.scrollIntoView({block:'nearest'});
    }
    h.querySelector('#fwWeiter').classList.remove('fw-jetzt');zeig();startTimer(); };
}
function fwKorrekturStand(d,data,args){
 if(!data?.darf||!d.einheit?.id||data.einheit?.id!==d.einheit.id||data.einheit.fertig||
    data.plan?.id!==d.plan.id||!Array.isArray(data.saetze)||data.saetze.length!==d.saetze.length)return null;
 const rows=new Map(data.saetze.map(row=>[row.id,row]));
 const ordered=[];
 for(const old of d.saetze){
  const row=rows.get(old.id),target=old.id===args.p_id;
  if(!old.id||!row||row.uebung!==old.uebung||row.nr!==old.nr||row.dauer_s!==old.dauer_s||
     row.wdh!==(target?args.p_wdh:old.wdh)||(row.kg??null)!==(target?args.p_kg||null:old.kg??null))return null;
  ordered.push(row);rows.delete(old.id);
 }
 if(ordered.at(-1)?.id!==args.p_id)return null;
 return ordered;
}
function fwKorrektur(h,d){
 const s=d.saetze?.at(-1),owner=FW.owner;
 if(!s?.id||d.einheit?.fertig)return;
 const u=d.plan?.paare?.flat().find(x=>x.k===s.uebung);
 if(!u)return;
 const box=document.createElement('details'),footer=h.querySelector('.fw-unten');
 box.className='fw-korr';
 box.innerHTML='<summary>Letzten Satz korrigieren</summary><form><p></p><label>Wiederholungen<input required name="wdh" type="number" inputmode="numeric" min="1" max="200"></label>'+
  (u.kg?'<label>Gewicht in kg<input required name="kg" type="number" inputmode="decimal" min="0" max="400" step="0.1"></label>':'')+
  '<button class="btn fw-haupt">Änderung speichern</button><button type="button" class="btn ghost" data-cancel>Abbrechen</button></form><p role="status"></p>';
 footer.before(box);
 const form=box.querySelector('form'),msg=box.querySelector('[role=status]');
 let pending=false;
 const reset=()=>{
  form.querySelector('p').textContent=u.titel+' · Satz '+s.nr;
  form.elements.wdh.value=s.wdh;if(u.kg)form.elements.kg.value=s.kg??0;
 };
 reset();
 const lock=()=>footer.querySelectorAll('#fwWeiter,#fwKurzEnde,#fwFertig,#fwUeb').forEach(b=>b.disabled=pending||box.open);
 box.querySelector('[data-cancel]').onclick=()=>{if(!pending){box.open=false;msg.textContent='';box.querySelector('summary').focus({preventScroll:true})}};
 box.ontoggle=()=>{lock();if(!box.open&&!pending)reset()};
 form.onsubmit=async ev=>{
  ev.preventDefault();
  if(pending||FW.d!==d||owner!==SVU?.id||owner!==FW.owner||!box.isConnected)return;
  const args={p_id:s.id,p_alt_wdh:s.wdh,p_alt_kg:s.kg??null,p_wdh:form.elements.wdh.valueAsNumber,p_kg:u.kg?form.elements.kg.valueAsNumber:null};
  pending=true;lock();form.querySelectorAll('input,button').forEach(el=>el.disabled=true);msg.textContent='Wird gespeichert …';
  try{
   const {data,error}=await fwMitFrist(fwSb().rpc('fitinn_satz_korrigieren',args));
   if(!box.isConnected||FW.d!==d||owner!==SVU?.id||owner!==FW.owner)return;
   if(error&&error.code!=='42501')throw error;
   const ordered=!error&&fwKorrekturStand(d,data,args);
   if(!ordered){
    FW.reserve={};
    clearInterval(FW.t);fwDisplayAus();
    h.innerHTML='<div class="fw-b"><p role="status">Die Angaben zu deinem Training haben sich geändert. Prüfe deine Sätze in der Übersicht.</p><button class="fw-haupt" type="button">Aktuellen Stand laden</button></div>';
    h.querySelector('button').onclick=()=>fwStart();
    return;
   }
   Object.assign(s,ordered.at(-1));Object.assign(d,data,{saetze:ordered});
   if(FW.reserve)delete FW.reserve[s.uebung];
   h.querySelector('.fw-rekord')?.remove();
   if(h.querySelector('#fwReserve')&&h.querySelector('#fwLocker')?.getAttribute('aria-pressed')!=='true')fwSatzFeedback(h,d);
   h.querySelector('#fwReserve')?.setAttribute('aria-pressed','false');
   if(h.querySelector('#fwLocker')?.getAttribute('aria-pressed')!=='true'&&h.querySelector('#fwFeedback'))h.querySelector('#fwFeedback').textContent='';
   box.querySelector('summary').textContent='Korrigiert · '+s.wdh+' Wdh.'+(u.kg?' · '+fwKg(s.kg??0):'')+' · Ändern';
   msg.textContent='';reset();box.open=false;box.querySelector('summary').focus({preventScroll:true});
  }catch{msg.textContent='Änderung nicht bestätigt. Bitte prüfe den Satz in der Übersicht.'}
  finally{pending=false;form.querySelectorAll('input,button').forEach(el=>el.disabled=false);lock()}
 };
}
// Erst nach ausdrücklichem Sichern. Ein Entwurf ist kein Versandauftrag.
function fwEndeNotiz(d,owner){
 const key='fitinn:abschluss:'+owner;
 const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const stamp=()=>JSON.stringify([day(),d.plan?.id,d.einheit?.id,d.saetze?.map(x=>x.id)]);
 const start=stamp();
 const current=()=>!FW.demo&&!globalThis.__svbcOut&&owner&&SVU?.id===owner&&FW.owner===owner&&
   FW.d===d&&d.darf===true;
 const ok=()=>current()&&d.plan?.id&&d.einheit?.id&&!d.einheit.fertig&&d.saetze?.length&&
   d.saetze.every(x=>x.id)&&start===stamp();
 let raw;
 try{if(owner&&!FW.demo&&owner===SVU?.id&&owner===FW.owner)raw=localStorage.getItem(key)}catch{}
 function clear(){
   try{if(raw&&raw===localStorage.getItem(key)){localStorage.removeItem(key);raw=null}}catch{}
 }
 function read(){
   try{
     if(!current()||!raw||raw!==localStorage.getItem(key))return;
     const r=JSON.parse(raw),age=Date.now()-r.at;
     if(!Number.isSafeInteger(r.at)||age<0||age>=3600000||!ok()||r.stamp!==start||
       !Number.isInteger(r.cardio)||r.cardio<0||r.cardio>120||
       !(r.rpe===null||Number.isInteger(r.rpe)&&r.rpe>=1&&r.rpe<=10)){clear();return}
     return r;
   }catch{clear()}
 }
 function save(cardio,rpe){
   try{
     if(!ok()||raw!==localStorage.getItem(key))return false;
     const next=JSON.stringify({stamp:start,at:Date.now(),cardio,rpe});
     localStorage.setItem(key,next);raw=next;return !!read();
   }catch{return false}
 }
 return {read,save,clear};
}
function fwAbschluss(){
  fwDisplayAus();
  const d = FW.d, h = fwHub(); h.scrollTop=0; clearInterval(FW.t); let rpe = d.einheit?.rpe ?? null, cardio = d.einheit?.cardio_min ?? 0;
  const wort = r => r <= 3 ? 'locker' : r <= 5 ? 'gut machbar' : r <= 7 ? 'anstrengend' : r <= 9 ? 'sehr hart' : 'alles gegeben';
  h.innerHTML = `<div class="fw-b fw-finish">${fwKopf('696 Pump Club')}<h2>Wie war es?</h2>
    ${fwOffen(d)>=0?'<p class="fw-naechst" id="fwTeilstand">'+d.saetze.length+' von '+fwFolge(d).length+' Sätzen erfasst</p>':''}
    ${fwGurtPanel()}<p class="fw-messwert">${fwMesswert()}</p>${FW.letzter?.diagramm||''}
    <div class="fw-zahl breit"><span>Warm-up & Cardio</span><div><button type="button" data-fw-c="-5" aria-label="Weniger">−</button><b id="fwC">${cardio}</b><button type="button" data-fw-c="5" aria-label="Mehr">+</button></div></div>
    <label class="fw-rpe"><span>Belastung <b id="fwRt">${rpe?rpe+' · '+wort(rpe):'Freiwillig'}</b></span><input type="range" id="fwRpe" style="--level:${(rpe||0)*10}%" min="0" max="10" step="1" value="${rpe||0}" aria-valuetext="${rpe||'Keine Angabe'}"></label>
    <p class="fi-msg" id="fwMsg" role="status" aria-live="polite"></p>
    <p>Nach Abschluss sind die heutigen Sätze endgültig.</p>
    <div class="fw-unten"><button type="button" class="btn fw-haupt" id="fwFertig">Training abschließen</button><button type="button" class="btn ghost" id="fwUeb" aria-label="Zur Übersicht" title="Zur Übersicht"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button></div></div>`;
  fwBinden(h);fwKorrektur(h,d);fwSatzUhrwert(h);
  fwRestzeit(h.querySelector('#fwTeilstand'),d);
  h.querySelectorAll('[data-fw-c]').forEach(b => b.onclick = () => { cardio = Math.max(0, Math.min(120, cardio + Number(b.dataset.fwC))); h.querySelector('#fwC').textContent = cardio; });
  h.querySelector('#fwRpe').oninput = e => { rpe = Number(e.target.value)||null; const label=rpe?rpe + ' · ' + wort(rpe):'Keine Angabe'; e.target.style.setProperty('--level',(rpe||0)*10+'%'); e.target.setAttribute('aria-valuetext',label); h.querySelector('#fwRt').textContent=label; };
  const lockerSlot=document.createElement('div');h.querySelector('.fw-rpe').after(lockerSlot);fwLockerWahl(lockerSlot,d);
  const b=h.querySelector('#fwFertig'),owner=FW.owner,einheit=d.einheit?.id;
  let verlassen=false,sendet=false;
  const aktuell=()=>!verlassen&&!globalThis.__svbcOut&&b.isConnected&&owner&&owner===FW.owner&&owner===SVU?.id&&FW.d===d&&einheit&&d.einheit?.id===einheit;
  const felder=disabled=>{
    h.querySelectorAll('[data-fw-c],#fwRpe').forEach(el=>el.disabled=disabled);
    const korrektur=h.querySelector('.fw-korr');
    if(korrektur)korrektur.inert=disabled;
  };
  const notiz=fwEndeNotiz(d,owner);
  const alt=notiz.read();
  let wartend=null,offlineVersuch=false;
  if(alt){
    const angebot=document.createElement('section');angebot.className='fw-check';
    angebot.innerHTML='<h3>Offener Abschluss</h3><p></p><button type="button" class="btn" data-ende-laden>Übernehmen</button> <button type="button" class="btn ghost" data-ende-weg>Verwerfen</button>';
    angebot.querySelector('p').textContent=alt.cardio+' Min. Cardio'+(alt.rpe?' · Belastung '+alt.rpe+'/10':'');
    h.querySelector('.fw-zahl').before(angebot);
    angebot.querySelector('[data-ende-weg]').onclick=()=>{if(aktuell()){notiz.clear();angebot.remove()}};
    angebot.querySelector('[data-ende-laden]').onclick=()=>{
      if(!aktuell()||sendet||wartend)return;
      if(!notiz.read()){angebot.remove();h.querySelector('#fwMsg').textContent='Entwurf nicht mehr verfügbar.';return}
      cardio=alt.cardio;h.querySelector('#fwC').textContent=cardio;
      const slider=h.querySelector('#fwRpe');slider.value=alt.rpe||0;slider.dispatchEvent(new Event('input'));
      offlineVersuch=true;angebot.remove();
      h.querySelector('#fwMsg').textContent='Bitte prüfen und abschließen.';
    };
  }
  function abbrechen(){
    if(wartend&&FW.offenerVersand===wartend)FW.offenerVersand=null;
    wartend=null;
  }
  h.querySelector('#fwUeb').onclick=()=>{verlassen=true;abbrechen();fwStart()};
  b.onclick=abschliessen;
  async function abschliessen(){
    if(!aktuell()||sendet||b.disabled||h.querySelector('.fw-korr')?.open)return;
    abbrechen();
    h.querySelector('[data-ende-laden]')?.closest?.('section')?.remove();
    const args={p_einheit:einheit,p_saetze:d.saetze,p_cardio:cardio,p_rpe:rpe};
    if(!FW.demo&&typeof navigator!=='undefined'&&navigator.onLine===false){
      offlineVersuch=true;felder(true);
      h.querySelector('#fwMsg').textContent='Offline · Lass die Seite zum Senden offen.';
      b.textContent='Erneut versuchen';
      if(!h.querySelector('[data-ende-sichern]')){
        const sichern=document.createElement('button');sichern.type='button';sichern.className='btn ghost';sichern.dataset.endeSichern='';
        sichern.textContent='1 Std. auf Gerät sichern';
        h.querySelector('#fwMsg').after(sichern);
        sichern.onclick=()=>{
          if(!aktuell()||!wartend||sendet)return;
          if(notiz.save(cardio,rpe)){
            sichern.textContent='Entwurf gesichert · löschen';
            sichern.onclick=()=>{notiz.clear();sichern.remove()};
          }else sichern.textContent='Sichern fehlgeschlagen · erneut versuchen';
        };
      }
      FW.offenerVersand=wartend=()=>{if(aktuell())void abschliessen()};
      return;
    }
    h.querySelector('[data-ende-sichern]')?.remove?.();
    sendet=true;b.disabled=true;felder(true);
    h.querySelector('#fwMsg').textContent='Wird gespeichert …';
    fwTrennen();
