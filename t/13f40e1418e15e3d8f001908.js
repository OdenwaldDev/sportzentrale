   build.textContent=os==='ios'?'iPhone · App Store prüfen':'Android · Play Store prüfen';
   info.replaceChildren(title,body,build);
   if(os==='android'||os==='ios'){
    const link=document.createElement('a');link.textContent=os==='ios'?'Zum App Store':'Zum Play Store';
    link.href=os==='ios'?'https://apps.apple.com/de/app/id6833882593':'https://play.google.com/store/apps/details?id=pro.kaderwerk.svbsc';
    link.target='_blank';link.rel='noopener noreferrer';info.append(link);
   }
   const next=document.createElement('span');
   next.textContent=os==='ios'?'Prüfe im App Store, ob du SVBSC aktualisieren kannst. Öffne danach Gesundheit erneut.':'Du kannst ohne Uhr trainieren.';
   info.append(next);
   if(os==='android'){
    const help=document.createElement('details'),label=document.createElement('summary'),tip=document.createElement('p'),test=document.createElement('a');
    label.textContent='Nur „Öffnen“ im Play Store?';
    tip.textContent='Prüfe mit dem Google-Konto deiner Einladung, an welchem Test du teilnimmst. Interner Test und Alpha können unterschiedliche Versionen anbieten.';
    test.href='https://play.google.com/apps/testing/pro.kaderwerk.svbsc';
    test.target='_blank';test.rel='noopener noreferrer';test.textContent='Testteilnahme prüfen';
    help.append(label,tip,test);info.append(help);
   }
   const toggle=connect.onclick;
   connect.onclick=async()=>{
    toggle();
    if(info.hidden||build.dataset.loaded||typeof cap?.Plugins?.App?.getInfo!=='function')return;
    try{
     const app=await cap.Plugins.App.getInfo();
     if(!info.isConnected||uid!==SVU?.id||window.__svbcOut||!/^\d{1,10}$/.test(String(app?.build)))return;
     build.textContent=(os==='ios'?'iPhone':'Android')+' · Installierter Build '+app.build;
     build.dataset.loaded='1';
    }catch{}
   };
  }

   const webArchive=hzVerlauf(uid,active,false);
   box.append(webArchive);
   clearOverview=()=>webArchive.forget();
   return box;
 }
 const source=document.createElement('small');
 source.textContent=(os==='ios'?'Apple Health':'Health Connect')+' · Letzte 7 Tage';
 menu.setAttribute('role','group');menu.setAttribute('aria-label',source.textContent);
 menu.className='hz-metrics';out.className='hz-night';out.setAttribute('role','status');
 box.append(source,menu,out);
 const measures={
  sleep:['Schlaf'],rest:['Ruhepuls','bpm'],
  distance:['Strecke','km','Tagesstrecke aus deiner Gesundheits-App. Auch Wege außerhalb des Trainings zählen.'],
  energy:['Aktivenergie','kcal','Geschätzte Aktivkalorien des Tages, einschließlich anderer Aktivitäten.'],
  pulse:['Tagespuls','bpm','Durchschnitt der erfassten Pulswerte. Kein Live-Puls.'],
  nutrition:['Nahrungsenergie','kcal','Summe der eingetragenen Kalorien. Einträge können fehlen. Die Zahl sagt nichts über die Qualität deiner Ernährung aus.'],
  weight:['Gewicht','kg','Tagesmittel der erfassten Gewichtswerte. Nur für dich sichtbar.']
 };
 for(const key of Object.keys(measures)){
  if(key==='rest'&&!api.restingWeek)continue;
  const b=document.createElement('button');
  b.type='button';b.className=key==='sleep'?'hz-read':'hz-'+key;
  b.textContent=measures[key][0];
  b.onclick=()=>load(key,b);
  if(key==='nutrition'){
   // An older Capacitor proxy can expose a function even when the native method is missing.
   Promise.resolve().then(()=>os==='ios'
    ?{nutrition:window.Capacitor.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='nutritionWeek'))}
    :api.fitnessFeatures?.()).then(features=>{
    if(features?.nutrition===true&&box.isConnected&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler)
     menu.querySelector('.hz-extra')?.before(b);
   }).catch(()=>{});
  }else menu.append(b);
 }
 const extra=document.createElement('details');
 extra.className='hz-extra';
 extra.innerHTML='<summary>Weitere Messwerte</summary><small>Wähle einen Wert. Je nach App-Version siehst du die letzte Messung oder zusätzlich den letzten Eintrag je Tag. Er bleibt auf diesem Gerät.</small><div></div>';
 for(const [key,[title]] of Object.entries(fwEinzelwerte)){
  const b=document.createElement('button');b.type='button';b.dataset.single=key;
  b.textContent=key==='oxygen'?'Sauerstoffsättigung':title;
  b.onclick=()=>load(key,b);extra.lastElementChild.append(b);
 }
 extra.ontoggle=()=>{if(!extra.open&&extra.querySelector('[aria-pressed=true]'))reset()};
 menu.append(extra);
 if(plugin?.methods?.some(m=>m.name==='requestFitnessAccess')&&typeof api.requestFitnessAccess==='function'){
  const group=document.createElement('details');
  group.className='hz-extra hz-access';
  group.innerHTML='<summary>Zugriff einrichten</summary><p>Du entscheidest in '+(os==='ios'?'Apple Health':'Health Connect')+', welche Werte du teilst. Du kannst einzelne Werte auslassen.</p>'+
   '<dl><dt>Erholung</dt><dd>Schlaf, Ruhepuls und Herzfrequenzvariabilität</dd>'+
   '<dt>Bewegung</dt><dd>Puls, Aktivenergie und Strecke</dd>'+
   '<dt>Ernährung</dt><dd>Gewicht und Nahrungsenergie</dd>'+
   '<dt>Weitere Werte</dt><dd>Sauerstoffsättigung, Atemfrequenz, Blutdruck und Blutzucker</dd></dl>'+
   '<button type="button">Freigaben auswählen</button><p role="status"></p>';
  const allow=group.querySelector('button'),note=group.lastElementChild;
  let pending=false;
  const view=document.createElement('button');
  view.type='button';view.hidden=true;view.textContent='Meine Ringe anzeigen';
  group.append(view);
  const clearAccess=()=>{view.hidden=true;note.textContent=''};
  let accessRevision=0;
  // Ein Schließen beendet die Anzeige auch bei sofortigem Wiederöffnen.
  new MutationObserver(changes=>{
   if(changes.some(change=>change.oldValue!==null)){accessRevision++;clearAccess()}
  }).observe(group,{attributes:true,attributeFilter:['open'],attributeOldValue:true});
  view.onclick=()=>{
   if(pending||view.hidden||!active()||!group.open||box.dataset.view!=='werte')return;
   group.open=false;clearAccess();screen('menü');
   loadOverview(canResume,false,true);
   panel.scrollIntoView({block:'center',behavior:'instant'});
   open.focus({preventScroll:true});
  };
  allow.onclick=async()=>{
   if(pending||!active())return;
   reset();pending=true;allow.disabled=true;allow.textContent='Warte auf dein Gerät …';clearAccess();
   let waiting,expired=false;
   const id=seq,revision=accessRevision,valid=()=>!expired&&revision===accessRevision&&id===seq&&active()&&group.open&&box.dataset.view==='werte';
   try{
    if(!valid())return;
    const timeout=new Promise(resolve=>{
     waiting=setTimeout(()=>{
      if(valid())note.textContent='Keine Antwort vom Gerät. Bitte versuche es erneut.';
      expired=true;resolve();
     },120000);
    });
    const result=await Promise.race([timeout,fwGeraeteLesen(uid,valid,()=>api.requestFitnessAccess({account:uid}))]);
    if(!valid())return;
    if(os==='ios'){note.textContent='Apple zeigt der App nur freigegebene Daten.';view.hidden=false}
    else{
     const known=new Set([...Object.keys(measures),...Object.keys(fwEinzelwerte)]);
     const count=new Set((result.granted||[]).filter(k=>known.has(k))).size;
     view.hidden=!(result.granted||[]).some(k=>keys.includes(k));
     note.textContent=count?count+' von '+known.size+' freigegeben.'+(view.hidden?' Für die Ringe brauchst du Schlaf, Ruhepuls oder Aktivenergie.':''):'Keine Freigabe. Du kannst deine Auswahl in Health Connect ändern.';
    }
   }catch(e){if(valid())note.textContent=fwZugriffHinweis(os,e,'Gesundheitsdaten')}
   finally{clearTimeout(waiting);pending=false;allow.disabled=false;allow.textContent='Freigaben auswählen'}
  };
  menu.append(group);
 }
 reset();
 // Android resumes with grantedOnly. Interactive permission requests stay behind a tap.
 const panel=document.createElement('div');
 panel.className='hz-vitals';
 panel.innerHTML='<button type="button" aria-expanded="false"><span></span><b></b><small></small></button><div role="status"></div>';
 const open=panel.firstElementChild,summary=panel.lastElementChild;
 const keys=api.restingWeek?['sleep','rest','energy']:['sleep','energy'];
 open.firstChild.textContent=os==='ios'?'Apple Health':'Health Connect';
 const caption=()=>{open.children[1].textContent='Meine Daten abrufen';open.lastChild.textContent=(api.restingWeek?'Schlaf, Ruhepuls und Aktivenergie':'Schlaf und Aktivenergie')+' abrufen'};
 caption();demo.after(panel);
 const connect=demo.querySelector('.hz-connect');
 connect.setAttribute('aria-label','Jetzt freischalten mit '+open.firstChild.textContent);
 // Remember only the display choice for this tab, never samples or permission state.
 const demoKey='sv-hide-health-example:'+uid;
 function personal(){
  if(demo.dataset.personal||SVU?.id!==uid||HZ.bereichUid!==uid||SVU.jugend_spieler||window.__svbcOut)return;
  demo.dataset.personal='1';
  try{sessionStorage.setItem(demoKey,'1')}catch{}
 }
 try{if(sessionStorage.getItem(demoKey)==='1'||localStorage.getItem('sv-sleep-morning:'+uid)==='1')personal()}catch{}
 let known=false;
 try{known=localStorage.getItem('sv-overview:'+uid)!==null}catch{}
 function connection(label,access=false){
  connect.toggleAttribute('data-activate',label==='Jetzt freischalten');
  connect.textContent=label;
  connect.setAttribute('aria-label',label+' · '+open.firstChild.textContent);
  connect.disabled=label==='Werte werden geladen';
  connect.onclick=()=>{
   if(!active()||connect.disabled||!connect.getClientRects().length)return;
   if(['start','grund'].includes(box.dataset.view))screen('menü');
   if(access){showAccess();return}
   if(open.getAttribute('aria-expanded')==='true')reset();
   open.click();open.focus({preventScroll:true});
  };
 }
 function showAccess(){
  screen('werte');
  const group=menu.querySelector('.hz-access');
  if(group){group.open=true;group.querySelector('button').focus()}else menu.querySelector('button')?.focus();
 }
 function idleConnection(){connection(known?'Werte anzeigen':'Jetzt freischalten')}
 idleConnection();
 let refreshTimer,pendingAuto=null;
 // Beim stillen Abruf fehlt die Tagesnavigation bis zur ersten Antwort.
 box.overviewPending=()=>pendingAuto!==null;
 function scheduleOverview(){
  clearTimeout(refreshTimer);
  if(!canResume||!periodic.checked||!summary.querySelector('.hz-date,[data-await-readings]'))return;
  const request=seq;
  refreshTimer=setTimeout(()=>{
   if(request!==seq||!active()||!periodic.checked)return;
   try{if(localStorage.getItem('sv-periodic:'+uid)!=='1')return}catch{return}
   if(box.dataset.view!=='menü'||document.querySelector('dialog[open],#overlay.open')||
      summary.querySelector('.hz-ringinfo,details[open]')||summary.contains(document.activeElement)||
      !summary.querySelector('.hz-date button:last-child:disabled,[data-await-readings]')){scheduleOverview();return}
   const rect=panel.getBoundingClientRect();
   if(rect.bottom<=0||rect.top>=innerHeight){scheduleOverview();return}
   loadOverview(true,true);
  },300000);
 }
 const ble=typeof fwGurtPlugin==='function'?fwGurtPlugin():null;
 const direct=ble&&typeof hzDirektPuls==='function'?hzDirektPuls(ble,active):null;
 if(direct)box.insertBefore(direct,menu);
 if(typeof hzHealthTour==='function')hzHealthTour(demo,connect,open.firstChild.textContent,active,!!direct);
 const archive=hzVerlauf(uid,active);menu.append(archive);
 clearOverview=()=>{
  direct?.stop();
  archive.forget();
  box.retryOnline=null;pendingAuto=null;clearTimeout(refreshTimer);
  summary.querySelector(':scope > .hz-samples')?.stopSamples?.();
  summary.querySelector('.hz-help-page')?.stopPlot?.();
  summary.replaceChildren();open.setAttribute('aria-expanded','false');caption();idleConnection();
 };
 function healthSamples(visible,onReading,ownTimer=true){
  const samples=document.createElement('section');
  samples.className='hz-samples';
  samples.innerHTML='<div><small>Letzter Puls</small><strong>·</strong><time></time></div><div><small>SpO₂</small><strong>·</strong><time></time></div><button type="button" aria-label="Messwerte aktualisieren">↻</button>';
  const retry=samples.lastElementChild;
  const extraMetrics=os==='android'?[['hrv','HRV (RMSSD)','ms'],['breath','Atemfrequenz','/min']]:[];
  for(const [key,label] of extraMetrics){
   const cell=document.createElement('div');
   cell.hidden=true;cell.dataset.vital=key;
   cell.innerHTML='<small></small><strong>·</strong><time></time>';
   cell.firstChild.textContent=label;
   samples.insertBefore(cell,retry);
  }
  let generation=0,timer;
  const stampTimers=new Set();
  function stopSamples(){
   for(const id of stampTimers)clearTimeout(id);
   stampTimers.clear();
   ++generation;clearTimeout(timer);
   for(const cell of samples.querySelectorAll('[data-vital]'))cell.hidden=true;
   for(const el of samples.querySelectorAll('strong,time'))el.textContent=el.tagName==='TIME'?'':'·';
   retry.disabled=false;
  }
  async function getSamples(){
   stopSamples();
   const token=generation;
   const valid=()=>token===generation&&active()&&samples.isConnected&&visible();
   if(!valid())return;
   retry.disabled=true;
   async function fetchOne(metric,i){
    let timeout;
    const cell=samples.children[i],stamp=cell.lastElementChild;
    if(i<2)cell.hidden=false;
    try{
     const opts={account:uid,metric,grantedOnly:true,passive:true,recentSample:true};
     const data=await Promise.race([
      fwGeraeteLesen(uid,valid,()=>os==='ios'?api.refreshOverview(opts):api.fitnessWeek(opts),metric),
      new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),25000)})
     ]);
     if(!valid())return;
     const at=i?data?.time:data?.sampleTime;
     const n=i?(Array.isArray(data?.values)&&data.values.length===1?data.values[0]:null):data?.sampleBpm;
     const now=Date.now();
     if(!Number.isSafeInteger(at)||at>now||now-at>=86400000||!Number.isFinite(n)||n<=0||
        (i===1&&n>100)||(i===0&&(!Number.isInteger(n)||n>300))){stamp.textContent='Keine Messung';return}
     const unit=i<2?(i?' %':' bpm'):' '+extraMetrics[i-2][2];
     cell.children[1].textContent=n.toLocaleString('de-DE',{maximumFractionDigits:1})+unit;
     cell.hidden=false;
     onReading?.();
     // Tageswechsel und Ablauf auch ohne automatischen Datenabruf beachten.
     function updateStamp(){
      if(token!==generation||!samples.isConnected)return;
      const current=Date.now(),expiry=at+86400000;
      if(current<at||current>=expiry){
       cell.children[1].textContent='\u00b7';
       stamp.textContent='Keine Messung';
       if(i>=2)cell.hidden=true;
       return;
      }
      const midnight=new Date(current).setHours(24,0,0,0);
      const measured=new Date(at),yesterday=new Date(current);
      yesterday.setDate(yesterday.getDate()-1);
      const prefix=measured.toDateString()===new Date(current).toDateString()?'':
       measured.toDateString()===yesterday.toDateString()?'Gestern ':measured.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+' ';
      stamp.textContent=prefix+measured.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
      const id=setTimeout(()=>{stampTimers.delete(id);updateStamp()},Math.min(midnight,expiry)-current);
      stampTimers.add(id);
     }
     updateStamp();
    }catch(error){
     if(!valid())return;
     if(error?.code==='HEALTH_ACCOUNT'||error?.code==='HEALTH_ACCESS'){stopSamples();return}
     if(i>=2)return;
     if(i&&os==='ios'&&error?.message==='Unavailable'){cell.hidden=true;return}
     stamp.textContent=error?.message==='NotGrantedForOverview'?'Nicht freigegeben':'Abruf offen';
    }finally{clearTimeout(timeout)}
   }
   await Promise.all([fetchOne('pulse',0),fetchOne('oxygen',1),
    ...extraMetrics.map(([key],i)=>fetchOne(key,i+2))]);
   if(!valid())return;
   retry.disabled=false;
   if(!ownTimer)return;
   timer=setTimeout(()=>{
    if(!valid()||!periodic.checked)return;
    try{if(localStorage.getItem('sv-periodic:'+uid)==='1')getSamples()}catch{}
   },300000);
  }
  retry.onclick=getSamples;
  return {samples,getSamples,stopSamples};
 }
 function samplesWithoutWeek(valid,end){
  const {samples,getSamples,stopSamples}=healthSamples(
   ()=>valid()&&Date.now()<end&&summary.contains(samples),
   ()=>{open.children[1].textContent='Letzte Messung'},
   !summary.querySelector('[data-await-readings]')
  );
  samples.stopSamples=stopSamples;
  summary.prepend(samples);
  getSamples();
 }
 function weekNav(comparisons,when){
  const nav=document.createElement('div'),today=new Date(when);
  nav.className='hz-date';nav.setAttribute('role','group');nav.setAttribute('aria-label','7 Tage bis heute');nav.innerHTML='<button type="button" aria-label="Voriger Tag">‹</button><strong></strong><button type="button" aria-label="Nächster Tag">›</button>';
  const [back,next]=nav.querySelectorAll('button');
  const jump=document.createElement('button');
  jump.type='button';jump.className='hz-prev-sleep';jump.hidden=true;
  let index=6;
  function show(i){
   if(i<0||i>6||!nav.isConnected||!active())return;
   samples.hidden=i!==6;
   if(direct&&sheet.contains(direct)){direct.hidden=i!==6;if(i!==6)direct.open=false}
   const changed=index!==i;index=i;
   if(changed&&sheet.open)getSamples();
   back.disabled=i===0;next.disabled=i===6;
   Array.from(strip.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   const date=new Date(today);date.setDate(date.getDate()+i-6);
   nav.children[1].textContent=i===6?'Heute':i===5?'Gestern':date.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
   rings.replaceChildren();
   summary.querySelectorAll('.hz-series').forEach(row=>{row.showDay(i);if(row.dataset.measure==="energy"&&rings.childElementCount===1)rings.append(hzRing('Ruhepuls','·','fehlt',0,'#a1edb4',{
    source:'Gerät verbunden',calc:'Diese App-Version kann den Ruhepuls nicht abrufen.',
    meaning:'Schlaf und Aktivenergie bleiben sichtbar. Prüfe im Store, ob ein Update verfügbar ist.'
   }));
    const dial=row.dial(i);
    dial.addEventListener('click',()=>{
     if(dial.getAttribute('aria-expanded')!=='true')return;
     picked=row;
     if(sheet.open)paintWeek();
    });
    rings.append(dial);
   });
   const [heading,body]=hzErholung(comparisons,i,date,box.trainingMode(),note=>{
    method.querySelector('.hz-evidence').textContent=note;
   });
   recovery.firstChild.textContent=heading;recovery.lastChild.textContent=body;
   if(sheet.open)paintWeek();
   const sleep=summary.querySelector('[data-measure="sleep"]');
   const prior=sleep?.previousSleep?.(i);
   jump.hidden=!Number.isInteger(prior);
   jump.onclick=null;jump.textContent='';
   if(!jump.hidden){
    const recorded=new Date(today);recorded.setDate(recorded.getDate()+prior-6);
    jump.textContent='Schlaf vom '+recorded.toLocaleDateString('de-DE',{day:'numeric',month:'short'})+' ansehen';
    jump.onclick=()=>{show(prior);next.focus({preventScroll:true})};
   }
   const details=summary.querySelector('.hz-baseline');
   if(details){
    const lines=comparisons.map(({key,days,mixed})=>{
     if(mixed)return "";
     const text=fwVergleich(days,key,when,i);
     return text?'<strong>'+measures[key][0]+'</strong>'+text:'';
    }).join('');
    details.hidden=!lines;
    details.innerHTML='<summary>'+nav.children[1].textContent+' im Vergleich</summary>'+lines;
   }
  }
  back.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  const recovery=document.createElement('div');
  recovery.className='hz-recovery';recovery.innerHTML='<strong></strong><p></p>';
  recovery.refresh=()=>{if(sheet.open&&active())show(index)};
  const rings=document.createElement('div');rings.className='hz-ringe';
  const legend=document.createElement('small');legend.textContent='Schlaf und Ruhepuls zeigen den Median ab vier früheren Messtagen, Aktivenergie den Durchschnitt ab zwei. Der Schlafring nutzt heute dein gespeichertes Ziel. Ohne Ziel und an früheren Tagen zählt wie bei Aktivenergie der bisherige Höchstwert. Der Ruhepuls zeigt die Abweichung vom Median. Gestrichelte Ringe zeigen Einzelwerte ohne Vergleich.';
  const launch=document.createElement('button'),sheet=document.createElement('dialog');
  launch.type='button';launch.className='hz-help-open';launch.textContent='Health öffnen';
  launch.setAttribute('aria-haspopup','dialog');
  sheet.className='hz-help-page';sheet.setAttribute('aria-label','Health · Deine Woche');
  sheet.innerHTML='<div class="hz-help-content"><div class="hz-help-head"><button type="button">‹ Zurück</button><strong>Health</strong></div><div class="hz-help-days"></div><h2>Deine Woche</h2><div class="hz-help-trends"></div></div>';
  const content=sheet.firstElementChild,days=content.children[1],trends=content.lastElementChild;
  const {samples,getSamples,stopSamples}=healthSamples(()=>sheet.open&&index===6);
  days.after(samples);
  const dock=document.createElement('span');
  dock.hidden=true;
  const loadWeek=document.createElement('section'),diary=journalButton();
  loadWeek.className='hz-own-load';
  loadWeek.innerHTML='<span>Trainingslast</span><strong></strong><div></div><p></p>';
  const refreshLoad=linkLoad(sheet,loadWeek,diary,active);
  content.append(loadWeek,hzSchlafplan(comparisons.find(row=>row.key==='sleep'),()=>{if(index===6)show(index)}),diary,hzTrackerHilfe(os));
  const strip=document.createElement('div');
  strip.className='hz-week-strip';strip.setAttribute('role','group');strip.setAttribute('aria-label','Tag auswählen');
  for(let i=0;i<7;i++){
   const date=new Date(today);date.setDate(date.getDate()+i-6);
   const item=document.createElement('button'),day=document.createElement('span');
   item.type='button';item.setAttribute('aria-label',date.toLocaleDateString('de-DE',{dateStyle:'full'}));
   day.textContent=date.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2);
   item.append(day,String(date.getDate()));item.onclick=()=>show(i);strip.append(item);
  }
  trends.before(strip);
  trends.append(...summary.querySelectorAll('.hz-series'));
  const focus=document.createElement('section'),choices=document.createElement('div');
  focus.className='hz-focus';choices.className='hz-choices';
  focus.innerHTML='<div class="hz-readout"><div><small></small><strong></strong></div><div><small>Ø bis gestern</small><strong></strong></div></div><div class="hz-plot"><canvas aria-hidden="true"></canvas></div>';
  focus.prepend(choices);
  const insight=document.createElement('p');
  insight.className='hz-insight';insight.setAttribute('role','status');
  function compareDay(key,value,prior,average,format){
   if(!Number.isFinite(value))return 'Für diesen Tag fehlt ein Messwert. Die Lücke bleibt im Verlauf sichtbar.';
   if(index===6){
    if(key==='energy')return 'Der Tag läuft noch. Die Aktivenergie zählt bisher erfasste Bewegung, auch außerhalb des Trainings.';
    if(key==='sleep'&&when.getHours()<12)return 'Der Schlafvergleich ist ab 12 Uhr verfügbar. Rufe die Werte dann erneut ab.';
    if(key==='rest')return 'Dein Ruhepuls für heute ist vorläufig. Er allein zeigt nicht, wie erholt du bist.';
   }
   if(average===null)return 'Für den Vergleich fehlen frühere Tage mit Messwerten.';
   const scale=key==='sleep'?60:10;
   const difference=Math.round(value*scale)-Math.round(average*scale);
   const base=' im Vergleich zum '+(key==='energy'?'Durchschnitt':'Median')+' der '+prior.length+' vorherigen Messtage.';
   if(!difference)return 'Unverändert'+base;
   const amount=key==='sleep'?Math.abs(difference)+' Min.':format(Math.abs(difference)/scale);
   return amount+' '+(key==='sleep'?(difference>0?'länger':'kürzer'):difference>0?'mehr':'weniger')+base;
  }
  const plot=focus.querySelector('.hz-plot'),canvas=plot.firstElementChild;
  const rows=Array.from(trends.children);
  let picked=rows.find(row=>Number.isFinite(row.series[6]))||rows[0];
  function paintWeek(){
   const {series,format,dataset:{measure:key}}=picked;
   const color={sleep:'#a4baff',rest:'#a1edb4',energy:'#54caff'}[key];
   focus.style.setProperty('--tone',color);
   const nums=series.filter(Number.isFinite),earlier=series.slice(0,index).filter(Number.isFinite);
   const mixed=picked.mixed;
   const average=mixed?null:hzReferenz(key,earlier);
   const [basis,dates]=method.querySelectorAll('p');
   const energy=key==='energy',need=energy?2:4;
   const readings=method.querySelector('.hz-basis-days');
   readings.replaceChildren();
   readings.hidden=mixed||!index;
   if(!readings.hidden)series.slice(0,index).forEach((value,j)=>{
    const date=new Date(today);date.setDate(date.getDate()+j-6);
    const day=document.createElement('dt'),amount=document.createElement('dd');
    day.textContent=date.toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'});
    amount.textContent=Number.isFinite(value)?format(value).replace(/ h (\d) min$/,' h 0$1 min'):'Keine Messung';
    if(!Number.isFinite(value))amount.className='hz-basis-gap';
    readings.append(day,amount);
   });
   basis.textContent=mixed?hzQuellenHinweis(key):measures[key][0]+' · '+(
    average===null?earlier.length+' von '+need+' nötigen früheren Messtagen im angezeigten Zeitraum.':
    energy?'Der Durchschnitt ist die Summe der Tageswerte geteilt durch die Anzahl der Messtage.':
    'Der Median ist die Mitte der sortierten Werte. Bei gerader Anzahl zählt der Mittelwert der beiden mittleren Werte.');
   dates.hidden=readings.hidden;
   dates.textContent=dates.hidden?'':(average===null?'Bisher gemessen':'Berücksichtigt')+' · '+earlier.length+' von '+index+(index===1?' Tag':' Tagen');
   const [reading,reference]=focus.querySelectorAll('strong');
   focus.querySelector('small').textContent=measures[key][0]+' · '+nav.children[1].textContent;
   reference.previousElementSibling.textContent=(key==='energy'?'Ø':'Median')+(index===6?' bis gestern':' davor');
   insight.textContent=mixed&&Number.isFinite(series[index])?hzQuellenHinweis(key):compareDay(key,series[index],earlier,average,format);
   reading.textContent=format(series[index]);reference.textContent=average===null?'Offen':format(average);
   Array.from(choices.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(rows[j]===picked)));
   plot.hidden=!nums.length;
   reference.parentElement.hidden=average===null;
   if(!nums.length){
    reading.textContent='·';
    insight.textContent=picked.problem||(key==='rest'?'Kein Ruhepuls in dieser Woche. Dein Tracker muss ihn getrennt vom Live-Puls übertragen.':'Keine Messung in dieser Woche.');
    return;
   }
   const w=plot.clientWidth,h=146;
   if(!w)return;
   const g=canvas.getContext('2d');
   canvas.width=w*2;canvas.height=h*2;g.scale(2,2);
   const low=key==='rest'&&nums.length?Math.max(0,Math.min(...nums)-5):0;
   const high=Math.max(low+1,...nums)+(key==='rest'?5:0);
   const x=i=>w*(i+.5)/7,y=v=>h-18-(h-54)*(v-low)/(high-low);
   function line(a,b,c,d,stroke,width){
    g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineWidth=width;g.strokeStyle=stroke;g.stroke();
   }
   for(let j=0;j<4;j++)line(0,36+j*(h-54)/3,w,36+j*(h-54)/3,'#ffffff14',1);
   if(average!==null){g.setLineDash([4,5]);line(0,y(average),w,y(average),color+'88',1);g.setLineDash([])}
   line(x(index),20,x(index),h,color+'55',1);
   const points=Array.from(plot.querySelectorAll('button'));
   series.forEach((v,i)=>{
    const ok=Number.isFinite(v),px=x(i),py=ok?y(v):h-18;
    const b=points[i];
    b.setAttribute('aria-label',strip.children[i].getAttribute('aria-label')+' · '+format(v));
    b.setAttribute('aria-pressed',String(index===i));
    b.textContent=!ok?'k. A.':key==='sleep'?Math.floor(Math.round(v*60)/60)+':'+String(Math.round(v*60)%60).padStart(2,'0'):Math.round(v).toString();
    b.style.setProperty('--py',py+'px');
    if(!ok)return;
    if(!mixed&&i>0&&Number.isFinite(series[i-1]))line(x(i-1),y(series[i-1]),px,py,color,2.4);
   });
   series.forEach((v,i)=>{
    if(!Number.isFinite(v))return;
    g.beginPath();g.arc(x(i),y(v),i===index?6:4,0,Math.PI*2);g.fillStyle=i===index?color:'#141b1a';g.fill();
    g.lineWidth=2;g.strokeStyle=color;g.stroke();
   });
  }
  for(const row of rows){
   const b=document.createElement('button');b.type='button';b.textContent=measures[row.dataset.measure][0];
   b.onclick=()=>{picked=row;paintWeek()};choices.append(b);
  }
  for(let i=0;i<7;i++){
   const b=document.createElement('button');b.type='button';b.onclick=()=>show(i);plot.append(b);
  }
  const method=document.createElement('details');method.className='hz-guide';
  method.innerHTML='<summary>Wie entsteht dein Vergleich?</summary><p></p><p></p><dl class="hz-basis-days"></dl><p class="hz-evidence"></p><p>Für die gemeinsame Ansicht brauchen wir vier frühere Tage mit Schlaf und Ruhepuls. Jeder Wert behält seine eigenen Vergleichstage. Die Überschrift hebt eine neue kürzeste Nacht oder einen neuen höchsten Ruhepuls hervor.</p><p>Fehlende Werte bleiben offen. Sauerstoffsättigung wird weder geschätzt noch für diesen Vergleich benötigt. Ein Gerätewechsel kann Messwerte verändern.</p>';
  focus.append(strip,insight);trends.before(focus,recovery,method);
  const all=document.createElement('details');
  all.className='hz-all-trends';all.innerHTML='<summary>Alle Werte vergleichen</summary>';
  trends.before(all);all.append(trends);
  sheet.stopPlot=()=>{
   resize?.disconnect();stopSamples();
   if(direct&&sheet.contains(direct)){direct.stop();direct.open=false;direct.hidden=false;dock.after(direct);dock.remove()}
  };
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(sheet.open)paintWeek()}):null;
  content.append(...summary.querySelectorAll('.hz-baseline'),legend);
  summary.prepend(nav,rings,jump,launch,sheet);
  launch.onclick=()=>{
   if(!active()||!launch.isConnected||sheet.open)return;
   show(index);days.append(nav,rings,jump);
   if(direct){direct.before(dock);samples.after(direct);direct.hidden=index!==6}
   sheet.showModal();sheet.scrollTop=0;paintWeek();getSamples();refreshLoad();resize?.observe(plot);
  };
  sheet.querySelector('button').onclick=()=>sheet.close();
  let returnLink=null;
  sheet.onclose=()=>{
   sheet.stopPlot();
   if(!sheet.isConnected)return;
   launch.before(nav,rings,jump);
   if(active())(returnLink?.isConnected?returnLink:launch).focus({preventScroll:true});
   returnLink=null;
  };
  show(6);
  open.children[1].textContent='Deine Werte';
  return (key,day,link)=>{
   const row=rows.find(item=>item.dataset.measure===key);
   if(!active()||!nav.isConnected||sheet.open||!Number.isFinite(row?.series[day]))return;
   returnLink=link;picked=row;show(day);launch.click();
  };
 }
 function syncHelp(missing,valid,end,when,showRefresh=true,viewDay=null){
  const help=document.createElement('details'),title=document.createElement('summary'),steps=document.createElement('ol'),again=document.createElement('button');
  help.className='hz-sync-help';
  title.textContent='Was fehlt heute?';
  help.append(title);
  for(const [name,index,key] of missing){
   const line=document.createElement('p'),label=document.createElement('strong');
   label.textContent=name;
   const last=new Date(when);last.setDate(last.getDate()+index-6);
   const text=index===-4?'Nicht freigegeben':index===-3?'Zeitraum prüfen':index===-2?'Abruf fehlgeschlagen':index===-1?'Kein Wert in 7 Tagen':
    'Zuletzt '+(index===5?'gestern':'am '+last.toLocaleDateString('de-DE',{day:'numeric',month:'long'}));
   line.append(label);
   if(viewDay&&index>=0){
    const link=document.createElement('button');
    link.type='button';link.className='hz-last-reading';
    link.textContent=text+' ›';
    link.setAttribute('aria-label',name+' vom '+last.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' ansehen');
    link.onclick=()=>{if(link.isConnected&&help.open&&valid()&&Date.now()<end)viewDay(key,index,link)};
    line.append(link);
   }else line.append(document.createTextNode(text));
   help.append(line);
  }
  const hints=os==='ios'?['Synchronisiere deine Uhr mit dem iPhone. Prüfe in Apple Health, ob die heutigen Werte da sind.','Prüfe in Apple Health, welche Daten SVBSC lesen darf.']:
   ['Synchronisiere deine Uhr mit der Tracker-App. Prüfe, ob sie die Werte in Health Connect schreibt.','Prüfe in Health Connect die Leserechte für SVBSC.'];
  for(const text of hints){const li=document.createElement('li');li.textContent=text;steps.append(li)}
  again.type='button';again.textContent='Übersicht aktualisieren';
  again.onclick=()=>{if(!again.isConnected||!help.open||!valid()||Date.now()>=end)return;reset();open.focus({preventScroll:true});open.click()};
  const tracker=hzTrackerHilfe(os,true);
  const source=os==='ios'?'Apple Health':'Health Connect';
  const check=document.createElement('div'),result=document.createElement('div');
  check.className='hz-source-check';check.setAttribute('role','group');
  const question='Siehst du den fehlenden Wert für heute in '+source+'?';
  check.setAttribute('aria-label',question);const heading=document.createElement('span');heading.textContent=question;check.append(heading);
  result.setAttribute('role','status');
  const picker=tracker.querySelector('select');
  const choices=[['Ja','Prüfe in '+source+', ob SVBSC genau diesen Wert lesen darf. Aktualisiere danach die Übersicht.'],
   ['Nein','Prüfe zuerst die App deiner Uhr. Ist der Wert dort vorhanden, prüfe die Übertragung an '+source+'. Fehlt er auch dort, kann SVBSC ihn nicht abrufen.']];
  function choose(index){
   for(const [i,button] of [...check.querySelectorAll('button')].entries())button.setAttribute('aria-pressed',String(i===index));
   result.textContent=choices[index]?.[1]||'';
   steps.hidden=!!picker.value||index>=0;
   tracker.hidden=index===0;
  }
  choices.forEach(([label],i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=label;
   button.onclick=()=>{
    if(!button.isConnected||!help.open||!valid()||Date.now()>=end)return;
    choose(button.getAttribute('aria-pressed')==='true'?-1:i);
   };
   check.append(button);
  });
  picker.addEventListener('change',()=>choose(-1));
  choose(-1);
  if(missing.some(([,index])=>index>=-1))help.append(check,result);
  help.append(tracker,steps);if(showRefresh)help.append(again);summary.append(help);
 }
 function addTrend(key,days,mixed=false,issue=null){
  const name=measures[key][0];
  const problem=issue==='permission'?name+' nicht freigegeben. Prüfe die Leserechte in Health Connect.':
   issue==='offline'?name+' konnte nicht abgerufen werden. Aktualisiere die Übersicht.':
   issue==='period'?'Der Zeitraum für '+name+' passt nicht zur angezeigten Woche.':null;
  const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b'),graph=document.createElement('span');
  const now=new Date(),latest=days[6],max=Math.max(...days.filter(Number.isFinite),0);
  const format=n=>!Number.isFinite(n)?'Keine Daten':key==='sleep'?Math.floor(Math.round(n*60)/60)+' h '+Math.round(n*60)%60+' min':n.toLocaleString('de-DE',{maximumFractionDigits:1})+' '+measures[key][1];
  row.dial=i=>{
   const n=days[i],ok=Number.isFinite(n),minutes=Math.round(n*60);
   const v=!ok?'·':key==='sleep'?Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0'):n.toLocaleString('de-DE',{maximumFractionDigits:key==='rest'?1:0});
   const date=new Date(now);date.setDate(date.getDate()+i-6);
   const ring=(label,value,unit,fraction,color,details)=>{
    const history=mixed||i<1?null:days.slice(0,i+1).map((value,j)=>{
     const day=new Date(now);day.setDate(day.getDate()+j-6);
     return {value,reading:format(value),weekday:day.toLocaleDateString('de-DE',{weekday:'short'}).replace('.',''),
      date:day.toLocaleDateString('de-DE',{day:'numeric',month:'long'})};
    });
    return hzRing(label,value,unit,fraction,color,{...details,history});
   };
   const measured=days.slice(0,i+1).filter(Number.isFinite);
   const count=measured.length,peak=Math.max(0,...measured);
   const coverage=i===0?'Erster Tag der Ansicht':count+' von '+(i+1)+' Tagen mit Daten';
   const source=open.firstChild.textContent+' · '+date.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' · '+coverage;
   let missing='Für diesen Tag fehlt ein Messwert. Der leere Ring bedeutet nicht null.';
   if(!ok){
    let j=i-1;
    while(j>=0&&!Number.isFinite(days[j]))j--;
    if(j>=0){
     const prior=new Date(now);prior.setDate(prior.getDate()+j-6);
     missing+=' Letzter Wert davor am '+prior.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+': '+format(days[j])+'.';
    }else missing+=' In dieser Ansicht gibt es keinen früheren Wert.';
   }
   if(key==='sleep'&&i===6&&ok&&!mixed&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut){
    let plan;
    try{plan=JSON.parse(localStorage.getItem('sv-sleep-plan-v1:'+uid))}catch{}
    if(hzPlanPruefen(plan)){
     const diff=plan.goal-minutes,pending=now.getHours()<12;
     const change=(pending?'Vorläufig · ':'')+(diff>0?diff+' Min. bis zum Ziel':'Ziel erreicht');
     return ring('Schlaf',v,' h',Math.min(1,minutes/plan.goal),'#a4baff',{source,change,
      calc:'Dein Ziel liegt bei '+format(plan.goal/60).replace(/ 0 min$/,'')+'. '+change+'.',
      meaning:(pending?'Das Messfenster endet um 12 Uhr. ':'')+'Dein Ziel kannst du unter „Schlaf planen“ ändern.'});
    }
   }
   const standalone=ok&&(mixed||count<2);
   const calc=!ok?(problem||missing):mixed?hzQuellenHinweis(key):count<2?(i===0?'Für den ersten Tag der Ansicht fehlt ein früherer Vergleichswert.':'Ein Tageswert ist da. Ab zwei vergleichbaren Tagen siehst du die Ringfüllung.'):peak===0?'Alle erfassten Werte liegen bei null. Der Ring bleibt leer.':format(n)+' geteilt durch '+format(peak)+' (Höchstwert bis zu diesem Tag in der Ansicht) ergibt rund '+Math.round(n/peak*100)+' % Ringfüllung.';
   const guidance={
    sleep:'Prüfe, ob deine Uhr die Nacht aufgezeichnet hat und Schlafdaten teilt.',
    rest:'Prüfe, ob dein Tracker den Ruhepuls separat teilt. Einzelne Pulsmessungen reichen dafür nicht.',
    energy:'Prüfe, ob dein Tracker aktive Kalorien getrennt vom Gesamtverbrauch teilt.'
   };
   const meaning=problem?'Der Ring bleibt leer.':!ok&&i===6?guidance[key]+' Schau in '+open.firstChild.textContent+' nach, ob der Wert vorliegt und SVBSC ihn lesen darf.':standalone?'Der gestrichelte Ring zeigt einen Messwert ohne Wochenvergleich.':{sleep:'Die Schlafdauer umfasst das Zeitfenster von 12 Uhr am Vortag bis 12 Uhr. Der Ring zeigt kein persönliches Schlafziel.',rest:'Der Ruhepuls wird in Schlägen pro Minute angegeben. Ohne Messwert bleibt der Ring leer.',energy:'Geschätzte Aktivkalorien des Tages, auch außerhalb des Trainings. Das ist kein Belastungsscore.'}[key];
   const prior=days.slice(0,i).filter(Number.isFinite);
   const outside=!mixed&&hzAusserhalb(key,n,prior,i===6&&now.getHours()<12);
   if(key==='rest'&&ok&&!mixed){
    if(prior.length<4)return ring('Ruhepuls',v,'bpm',null,'#a1edb4',{source,calc:'Für den Vergleich brauchen wir vier frühere Tage mit Ruhepuls.',meaning:'Der gestrichelte Ring zeigt deinen Messwert ohne Vergleich.'});
    const median=hzReferenz(key,prior);
    const delta=(Math.round(n*10)-Math.round(median*10))/10;
    const change=delta===0?'Wie dein Median':format(Math.abs(delta))+(delta>0?' höher':' niedriger');
    return ring('Ruhepuls',v,'bpm',0,outside?'#ff9787':'#9edbce',{
     source,delta,change,calc:change+' · Median aus '+prior.length+' früheren Tagen: '+format(median)+'.',
     meaning:'Oben liegt dein Median. Rechts liegt der Puls höher, links niedriger. Ein Strich entspricht 1 bpm, bis maximal 30 bpm je Seite. Der Ruhepuls allein zeigt keine Erholung an.'
    });
   }
   return ring(measures[key][0],v,!ok?'fehlt':key==='sleep'?' h':measures[key][1],standalone?null:ok&&peak>0?n/peak:0,outside?'#ff9787':{sleep:'#a4baff',rest:'#a1edb4',energy:'#54caff'}[key],{source,calc,meaning:outside?meaning+' Koralle markiert kürzeren Schlaf oder höheren Ruhepuls als an allen früheren Messtagen dieser Ansicht.':meaning});
  };
  row.className='hz-series';row.dataset.measure=key;row.problem=problem;row.mixed=mixed;row.series=days;row.format=format;
  if(key==='sleep')row.previousSleep=i=>{
   if(Number.isFinite(days[i]))return;
   for(let j=i-1;j>=0;j--)if(Number.isFinite(days[j]))return j;
  };
  label.textContent=measures[key][0]+(key==='sleep'&&now.getHours()<12?' · vorläufig':'');
  value.textContent=format(latest);
  const description=[];
  days.forEach((v,i)=>{
   const date=new Date(now);date.setDate(date.getDate()+i-6);
   const dot=document.createElement('i');
   if(Number.isFinite(v))dot.style.height=Math.max(2,Math.round(v/(max||1)*44))+'px';
   else dot.className='hz-gap';
   dot.style.animationDelay=i*35+'ms';
   graph.append(dot);
   description.push(date.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})+' '+format(v));
  });
  graph.setAttribute('role','img');graph.setAttribute('aria-label',description.join(', '));
  row.showDay=i=>{
   const recorded=days.slice(0,i).filter(Number.isFinite);
   const baseline=hzReferenz(key,recorded);
   mean.textContent=mixed?'Datenquelle unklar oder gewechselt':baseline!==null?(key==='energy'?'Ø ':'Median ')+format(baseline)+' · '+recorded.length+' Tage davor':'Noch kein Vergleich';
   value.textContent=format(days[i]);
   label.textContent=measures[key][0]+(i===6?(key==='sleep'?(now.getHours()<12?' · vorläufig':''):' · bisher'):'');
   Array.from(graph.children).forEach((bar,j)=>bar.classList.toggle('hz-current',i===j));
  };
  const mean=document.createElement('small');
  mean.className='hz-mean';
  row.append(label,value,mean,graph);summary.append(row);row.showDay(6);
 }
 const expand=()=>{
  open.setAttribute('aria-expanded','true');open.children[1].textContent='Heute';
  open.lastChild.textContent='Werte ausblenden';
 };
 const passiveIOS=os==='ios'&&typeof api.refreshOverview==='function'&&
  cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='refreshOverview'));
 const canResume=os==='android'||passiveIOS;
 open.onclick=()=>loadOverview(false);
 async function loadOverview(passive,renew=false,reconnecting=false){
  if(passive&&HZ.nativePaused)return;
  const close=!renew&&!reconnecting&&open.getAttribute('aria-expanded')==='true';
  reset();if(close){connect.focus({preventScroll:true});return}if(!active())return;
  pendingAuto=renew?'periodic':passive?'resume':null;
  expand();connection('Werte werden geladen');
  const id=++seq,valid=()=>seq===id&&active()&&['menü','werte'].includes(box.dataset.view);
  if(!valid()){clearOverview();return}
  personal();
  const when=new Date(),cut=new Date(when);
  cut.setHours(when.getHours()<12?12:24,0,0,0);
  const end=Math.min(+cut,+when+900000);
  cancel=fwMessfenster(summary,'sleep',reset,valid,end);
  const expire=cancel;
  const waiting=setTimeout(()=>{
   if(!valid())return;
   reset();expand();connection('Erneut abrufen');
   const retry=document.createElement('button');
   retry.type='button';retry.className='hz-extra-retry';retry.textContent='Erneut abrufen';
   retry.onclick=()=>{if(active()&&retry.isConnected){reset();open.click()}};
   summary.append('Keine Antwort vom Gerät. ',retry);
  },30000);
  cancel=()=>{clearTimeout(waiting);expire()};
  const stamp=summary.firstElementChild;
  const archiveDays=Array.from({length:6},(_,i)=>{
   const d=new Date(when);d.setDate(d.getDate()+i-6);
   return {tag:d.toLocaleDateString('sv-SE')};
  });
  const comparisons=[];
  const unavailable=[],missing=[],skipped=Symbol();
  let hasReadings=false;
  for(const key of keys){
   stamp.textContent=measures[key][0]+' wird abgerufen';
   try{
    // Nur explizit übersprungene Werte und technische Einzelausfälle überstehen die erneute Kontoprüfung.
    const unavailableValue=Symbol();
    const data=await fwGeraeteLesen(uid,valid,async()=>{
     const opts=os==='android'?{account:uid,grantedOnly:true,passive:!!passive}:{account:uid};
     try{
      if(passive&&passiveIOS)return await api.refreshOverview({...opts,metric:key});
      return await (key==='rest'?api.restingWeek(opts):api.fitnessWeek({...opts,metric:key}));
     }
     catch(err){
      if(os==='android'&&!err?.code&&err?.message==='NotGrantedForOverview')return skipped;
      const sleepError=os==='ios'&&key==='sleep'&&err?.message==='Schlafdaten nicht verfügbar';
      if(key==='rest'&&err?.code==='UNIMPLEMENTED')return unavailableValue;
      if(!err?.code&&(err?.message==='Unavailable'||sleepError))return unavailableValue;
      throw err;
     }
    },key);
    if(data===unavailableValue)unavailable.push(measures[key][0]);
    if(!valid()||Date.now()>=end)return;
    const days=data===skipped||data===unavailableValue?null:key==='sleep'?fwSchlafTage(data):fwAktuelleWoche(data)?Array.from(data.days,n=>fwTageszahl(key,n)):null;
    if(days?.some(Number.isFinite))hasReadings=true;
    if(!Number.isFinite(days?.[6]))missing.push([measures[key][0],data===skipped?-4:data===unavailableValue?-2:days?days.reduce((last,n,i)=>Number.isFinite(n)?i:last,-1):-3,key]);
    const mixed=data?.consistentOrigin===false&&!!days?.some(Number.isFinite);
    const field={sleep:'schlaf_min',rest:'ruhepuls',energy:'aktiv_kcal'}[key];
    if(field&&days&&!mixed)archiveDays.forEach((row,i)=>{
     if(!Number.isFinite(days[i]))return;
     const n=Math.round(days[i]*(key==='sleep'?60:1));
     if(n>=0&&(n>0||key==='energy'))row[field]=n;
    });
    const issue=data===skipped?'permission':data===unavailableValue?'offline':!days?'period':null;
    addTrend(key,days||Array(7).fill(null),mixed,issue);
    if(key!=='energy')comparisons.push({key,days:days||[],mixed,issue});
    if(key==='sleep'&&days?.[6])option.hidden=false;
   }catch(err){
    clearTimeout(waiting);
    if(!valid())return;
    summary.replaceChildren();option.hidden=true;connection('Erneut abrufen');
    stamp.textContent=fwZugriffHinweis(os,err,measures[key][0]);summary.append(stamp);
    if(err?.code==='HEALTH_ACCESS'&&err.verbindung){
     stamp.textContent='Verbindung unterbrochen. Dein Konto konnte nicht geprüft werden.';
     const retry=document.createElement('button');
     retry.type='button';retry.className='hz-extra-retry';retry.textContent='Erneut abrufen';
     retry.onclick=()=>{if(valid()&&retry.isConnected){reset();open.click()}};
     summary.append(retry);
     if(passive)box.retryOnline=()=>{
      if(!valid()||Date.now()>=end||!retry.isConnected||document.hidden)return;
      const pref=renew?periodic:resumeCheck;
      try{if(!pref.checked||localStorage.getItem((renew?'sv-periodic:':'sv-overview:')+uid)!=='1')return}catch{return}
      box.retryOnline=null;
      loadOverview(true,renew,true);
     };
     return;
    }
    if(fwLeserechtFehlt(os,err)){
     open.children[1].textContent='Freigabe fehlt';
     open.lastChild.textContent=measures[key][0];
     const retry=document.createElement('button');retry.type='button';retry.textContent='Nach Freigabe erneut prüfen';
     retry.onclick=()=>{if(!valid()||Date.now()>=end)return;reset();open.focus();open.click()};
     summary.append(retry);
    }
    return;
   }
  }
  pendingAuto=null;clearTimeout(waiting);
  if(missing.some(([,i])=>i===-4)){
   const access=document.createElement('button');
   access.type='button';access.textContent='Freigaben prüfen';
   access.onclick=()=>{
    if(!valid())return;
    showAccess();
   };
   summary.append(access);
   if(missing.length===keys.length&&missing.every(([,i])=>i===-4||i===-2)){
    open.children[1].textContent='Freigabe fehlt';
    access.className='hz-extra-retry';connection('Freigaben prüfen',true);
    const locked=missing.filter(([,i])=>i===-4).map(([name])=>name);
    stamp.textContent='Nicht freigegeben · '+locked.join(', ')+'.'+
     (unavailable.length?' Derzeit nicht abrufbar · '+unavailable.join(', ')+'.':'');
    summary.replaceChildren(stamp,access,hzTrackerHilfe(os));
    samplesWithoutWeek(valid,end);
    return;
   }
  }
  const invalidWeek=missing.filter(([,index])=>index===-3).map(([name])=>name);
function hzLeereWocheBestaetigt(missing){
 return missing.some(([,i])=>i===-1)&&missing.every(([,i])=>i===-1||i===-4);
}
  // Auch eine leere, gültige Woche bestätigt den Abruf. Keine Messwerte speichern.
  if(hasReadings||hzLeereWocheBestaetigt(missing)){
   known=true;
   if(canResume)try{
    if(localStorage.getItem('sv-overview:'+uid)===null){
     localStorage.setItem('sv-overview:'+uid,'1');resumeCheck.checked=true;
    }
   }catch{}
  }
  if(!hasReadings){
   connection('Erneut abrufen');
   const reason=document.createElement('p'),again=document.createElement('button');
   open.children[1].textContent=invalidWeek.length?'Zeitraum prüfen':unavailable.length?'Abruf fehlgeschlagen':'Keine Messwerte';
   open.lastChild.textContent='Letzte sieben Tage';
   reason.textContent=unavailable.length?'Gerade nicht erreichbar: '+unavailable.join(', ')+'. Versuche es gleich noch einmal.':'Wenn deine Uhr per Bluetooth synchronisiert, schalte Bluetooth in den Einstellungen ein und öffne die App der Uhr. Prüfe, ob dein Tracker mit '+(os==='ios'?'Apple Health':'Health Connect')+' synchronisiert ist und SVBSC die Werte lesen darf.';
   if(invalidWeek.length)reason.textContent='Die Daten für '+invalidWeek.join(', ')+' lassen sich den letzten sieben Tagen nicht zuordnen. Synchronisiere deinen Tracker und rufe die Werte erneut ab.';
   again.type='button';again.className='hz-extra-retry';again.textContent='Erneut abrufen';
   again.onclick=()=>{if(!valid()||Date.now()>=end)return;reset();open.focus();open.click()};
   summary.replaceChildren(reason,again,...summary.querySelectorAll(':scope > button'));
   syncHelp(missing,valid,end,when,false);
   // Ein gültiges, noch leeres Zeitfenster kann nach der Uhrensynchronisation Werte liefern.
   if(missing.some(([,index])=>index===-1)){
    reason.dataset.awaitReadings='';
    scheduleOverview();
   }
   if(!invalidWeek.length)samplesWithoutWeek(valid,end);
   return;
  }
  if(comparisons.length){
   const details=document.createElement('details');details.className='hz-baseline';
   summary.append(details);
  }
  known=true;idleConnection();
  if(Intl.DateTimeFormat().resolvedOptions().timeZone==='Europe/Berlin'){
   archive.sync(archiveDays.filter(d=>Object.keys(d).length>1),valid);
  }
  const viewDay=weekNav(comparisons,when);
  if(missing.length)syncHelp(missing,valid,end,when,true,viewDay);
  stamp.textContent='Abgerufen um '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
  stamp.toggleAttribute('data-read-error',!!(invalidWeek.length||unavailable.length));
  if(invalidWeek.length)stamp.textContent+=' · Zeitraum prüfen für '+invalidWeek.join(', ')+'.';
  if(unavailable.length)stamp.textContent+=' · Abruf fehlgeschlagen für '+unavailable.join(', ')+'.';
  summary.append(stamp);scheduleOverview();
 };
 const weeklyKey='sv-weight-check-v1:'+uid;
 const weekly=document.createElement('label'),weeklyOpt=document.createElement('input');
 weekly.className='hz-weight-reminder';weeklyOpt.type='checkbox';
 weekly.append(weeklyOpt,'Einmal pro Woche beim Öffnen an mein Gewicht erinnern. Nur auf diesem Gerät.');
 const prompt=document.createElement('div');prompt.className='hz-weekly';prompt.hidden=true;
 prompt.innerHTML='<span>Möchtest du diese Woche dein Gewicht prüfen?</span><button type="button">Werte ansehen</button><button type="button">Diese Woche nicht</button>';
 const weekDay=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const nextCheck=()=>Date.parse(weekDay())+7*86400000;
 function postpone(){
  prompt.hidden=true;
  try{localStorage.setItem(weeklyKey,String(nextCheck()))}catch{weeklyOpt.checked=false}
 }
 weeklyOpt.onchange=()=>{
  if(weeklyOpt.checked&&active())postpone();
  else{weeklyOpt.checked=false;prompt.hidden=true;try{localStorage.removeItem(weeklyKey)}catch{}}
 };
 prompt.querySelector("button").onclick=()=>{
  if(!active())return;
  postpone();screen('werte');load('weight',menu.querySelector('.hz-weight'));
 };
 prompt.lastElementChild.onclick=()=>{if(active())postpone()};
 extra.append(weekly);panel.after(prompt);
 try{
  const due=Number(localStorage.getItem(weeklyKey));
  weeklyOpt.checked=Number.isSafeInteger(due)&&due>0;
  if(weeklyOpt.checked&&Date.parse(weekDay())>=due)prompt.hidden=false;
 }catch{}
 const resumeCheck=document.createElement('input'),periodic=document.createElement('input');
 if(canResume){
  const pref=document.createElement('label');
  pref.className='hz-morning hz-refresh-overview';resumeCheck.type='checkbox';
  try{resumeCheck.checked=localStorage.getItem('sv-overview:'+uid)==='1'}catch{}
  if(resumeCheck.checked&&box.dataset.view==='start')screen('menü');
  pref.append(resumeCheck,'Freigegebene Werte beim Öffnen von Gesundheit aktualisieren');
  menu.after(pref);
  const intervalLabel=document.createElement('label');
  intervalLabel.className='hz-morning hz-periodic';periodic.type='checkbox';
  try{periodic.checked=localStorage.getItem('sv-periodic:'+uid)==='1'}catch{}
  intervalLabel.append(periodic,'Tageswerte alle 5 Minuten aktualisieren, solange die Übersicht sichtbar ist');
  pref.after(intervalLabel);
  box.intervalChanged=()=>{
   if(!periodic.checked&&pendingAuto==='periodic')reset();
   scheduleOverview();
  };
  periodic.onchange=()=>{
   if(!active())return;
   try{localStorage.setItem('sv-periodic:'+uid,periodic.checked?'1':'0')}catch{periodic.checked=false}
   box.intervalChanged();
  };
  resumeCheck.onchange=()=>{
   if(!active())return;
   try{localStorage.setItem('sv-overview:'+uid,resumeCheck.checked?'1':'0')}catch{resumeCheck.checked=false}
   if(!resumeCheck.checked&&pendingAuto==='resume')reset();
  };
 }
 const autoKey='sv-sleep-morning:'+uid;
 const option=document.createElement('label'),opt=document.createElement('input');
 option.className='hz-morning';opt.type='checkbox';
 try{opt.checked=localStorage.getItem(autoKey)==='1'}catch{}
 option.hidden=!opt.checked;
 option.append(opt,'Schlaf beim Öffnen von Gesundheit vor 12 Uhr abrufen. Nur auf diesem Gerät.');
 const retry=document.createElement('label'),again=document.createElement('input');
 retry.className='hz-morning';again.type='checkbox';retry.hidden=!opt.checked;
 retry.append(again,'Wenn der aktuelle Wert fehlt, nach 5 Minuten einmal erneut prüfen. Nur bei offener Ansicht.');
 const repeatKey=autoKey+':retry';
 try{again.checked=opt.checked&&localStorage.getItem(repeatKey)==='1'}catch{}
 if(typeof api.refreshSleep==='function')box.append(option,retry);
 again.onchange=()=>{
   clearTimeout(retryTimer);reset();
   try{
    if(again.checked&&active()&&opt.checked)localStorage.setItem(repeatKey,'1');
    else{again.checked=false;localStorage.removeItem(repeatKey)}
   }catch{again.checked=false;out.textContent='Einstellung konnte nicht gespeichert werden.';return}
   if(again.checked)box.morning();
 };
 opt.onchange=()=>{
  if(!active()){opt.checked=false;reset();return}
  try{
   if(opt.checked)localStorage.setItem(autoKey,'1');
   else{localStorage.removeItem(autoKey);localStorage.removeItem(repeatKey);again.checked=false}
   retry.hidden=!opt.checked;
  }catch{opt.checked=false;reset();out.textContent='Einstellung konnte nicht gespeichert werden.';return}
  if(!opt.checked)reset();
 };
 box.resumeOverview=()=>{
  if(HZ.nativePaused){if(active())hzNativePause=box;return false}
  if(canResume&&active()&&['menü','werte'].includes(box.dataset.view)&&open.getAttribute('aria-expanded')==='false'){
   let resume=false;
   try{resume=localStorage.getItem('sv-overview:'+uid)==='1'}catch{}
   if(resume){resumeCheck.checked=true;loadOverview(true);return true}
  }
  return false;
 };
 box.morning=()=>{
  if(HZ.nativePaused){if(active())hzNativePause=box;return}
  if(open.getAttribute('aria-expanded')==='true'||box.resumeOverview())return;
  let enabled=false;
  try{enabled=localStorage.getItem(autoKey)==='1'}catch{}
  if(!enabled||!opt.checked||!option.isConnected||!active()||new Date().getHours()>=12||out.textContent)return;
  load('sleep',menu.firstElementChild,true);
 };
 queueMicrotask(()=>box.morning());
 async function load(key,read,silent=false,repeated=false){
  if(silent&&HZ.nativePaused)return;
  const close=!repeated&&read.getAttribute('aria-pressed')==='true';
  reset();if(close)return;
  box.sleepAuto=silent;
  const sleep=key==='sleep',name=read.textContent,single=!!fwEinzelwerte[key];
  if(!single)extra.open=false;
  const id=++seq,valid=()=>seq===id&&active()&&(!single||extra.open);
  if(!valid())return;
  personal();
  read.setAttribute('aria-pressed','true');out.textContent=name+' wird geladen';
  const waiting=setTimeout(()=>{
   if(!valid())return;
   reset();out.textContent='Keine Antwort vom Gerät. Tippe erneut auf '+name+'.';
  },30000);
  cancel=()=>clearTimeout(waiting);
  try{
   const data=await fwGeraeteLesen(uid,valid,()=>key==='nutrition'&&os==='ios'?api.nutritionWeek({account:uid}):silent?api.refreshSleep({account:uid}):key==='rest'?api.restingWeek({account:uid}):api.fitnessWeek({account:uid,metric:key,...(key==='pulse'&&(os==='android'||os==='ios')?{recentSample:true}:{}),...(single?{daily:true}:{})}),key);
   if(!valid())return;
   if(single){cancel=fwEinzelwert(out,key,data,os,reset,valid);return}
   present(data);
   function present(data,dayIndex=6){
    cancel?.();cancel=null;
   const zero=key==='distance'||key==='energy';
   const days=sleep?fwSchlafTage(data):fwAktuelleWoche(data)?Array.from(data.days,n=>Number.isFinite(n)&&(zero?n>=0:n>0&&(key!=='rest'||n<=300))?n:null):null;
   if(silent&&new Date().getHours()>=12){reset();return}
   if(silent&&days&&!days[6]&&again.checked&&!repeated){
     const now=new Date(),due=new Date(+now+300000);
     if(due.getHours()<12&&due.toDateString()===now.toDateString()){
       out.textContent='Noch keine aktuellen Schlafdaten. Nächste Prüfung in 5 Minuten.';
       retryTimer=setTimeout(()=>{
         if(!valid())return;
         let enabled=false;
         try{enabled=localStorage.getItem(autoKey)==='1'&&localStorage.getItem(repeatKey)==='1'}catch{}
         const current=new Date();
         if(!enabled||!opt.checked||!again.checked||current.getHours()>=12||current.toDateString()!==now.toDateString()||Math.abs(+current-Number(due))>60000){reset();return}
         load('sleep',read,true,true);
       },300000);
       return;
     }
   }
   if(!days?.some(Number.isFinite)){out.textContent='Keine Aufzeichnung in den letzten sieben Tagen verfügbar.';return}
   if(sleep&&days[6]){
    option.hidden=false;
    if(silent){expand();addTrend('sleep',days,data.consistentOrigin===false)}
   }
   const fmt=n=>!sleep?n.toLocaleString('de-DE',{maximumFractionDigits:key==='distance'?3:1})+' '+measures[key][1]:Math.floor(Math.round(n*60)/60)+' h '+Math.round(n*60)%60+' min';
   const peak=Math.max(...days)||1,now=new Date();
   out.innerHTML='<small></small><strong></strong><div class="hz-bars" role="group" aria-label="'+name+' der letzten sieben Tage" ></div><div class="hz-insight"></div>';
   const chart=out.querySelector('.hz-bars');
   const latest=days.reduce((last,n,i)=>Number.isFinite(n)?i:last,-1);
   const recentPulse=key==='pulse'&&(os==='android'||(os==='ios'&&data.pulseSampleSupported===true&&typeof api.refreshOverview==='function'));
   const sample=recentPulse?hzPulspunkt(data,+now,os):null;
   let resumePulse;
   function select(i){
    const end=new Date(now),start=new Date(now);
    end.setDate(end.getDate()+i-6);start.setDate(start.getDate()+i-7);
    if(sample){
     if(new Date(data.sampleTime).toDateString()===end.toDateString())out.insertBefore(sample,chart);
     else sample.remove();
    }
    const date=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:'short'});
    const pending=sleep&&i===6&&now.getHours()<12;
    out.querySelector('small').textContent=!sleep?name+' · '+date(end)+(i===6?' · bisher':key==='weight'&&i===latest?' · Letzter Messwert':''):date(start)+' 12 Uhr bis '+(pending?'jetzt':date(end)+' 12 Uhr');
    out.querySelector('strong').textContent=Number.isFinite(days[i])?fmt(days[i]):'Keine Daten';
    const insight=out.querySelector('.hz-insight');
    if(!Number.isFinite(days[i]))insight.textContent='Für diesen Zeitraum liegt keine Aufzeichnung vor.';
    else if(key==='weight')insight.textContent=fwGewichtsvergleich(days,i,data.start,data.consistentOrigin)+' Nur für dich sichtbar.';
    else if(key==='nutrition'){
     const count=days.filter(Number.isFinite).length;
     insight.textContent='Einträge an '+count+' von 7 Tagen. '+measures[key][2];
    }
    else if(key==='energy'&&data.consistentOrigin===false)insight.textContent=hzQuellenHinweis(key);
    else if(measures[key][2])insight.textContent=measures[key][2];
    else if((sleep||key==='rest')&&data.consistentOrigin===false)insight.textContent=hzQuellenHinweis(key);
    else if(i===6)insight.innerHTML=(pending?'<p>Vorläufiger Stand. Der Zeitraum endet heute um 12 Uhr.</p>':'')+fwVergleich(days,key,now);
    else insight.textContent=!sleep?'Tageswert aus '+(os==='ios'?'Apple Health':'Health Connect')+'. Kein Live-Puls.':'Aufgezeichneter Schlaf einschließlich möglicher Ruhephasen am Tag.';
    [...chart.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   }
   days.forEach((n,i)=>{
    const date=new Date(now);date.setDate(date.getDate()+i-6);
    const day=date.toLocaleDateString('de-DE',{weekday:'short'}),bar=document.createElement('button');
    bar.type='button';bar.setAttribute('aria-label',day+' '+(Number.isFinite(n)?fmt(n):'keine Daten'));
    bar.innerHTML=(Number.isFinite(n)?'<i style="height:'+68*n/peak+'px"></i>':'<b aria-hidden="true">·</b>')+day;
    bar.onclick=()=>{select(i);if(i===6)resumePulse?.()};chart.append(bar);
   });
   const selected=key==='weight'?latest:(dayIndex>=0?dayIndex:6);
   select(selected);
   const item=chart.children[selected];
   chart.scrollLeft=selected===6?chart.scrollWidth:item.getBoundingClientRect().left-chart.getBoundingClientRect().left+(item.offsetWidth-chart.clientWidth)/2;
   if(repeated&&days[6]){
     const notice=document.createElement('p');notice.className='hz-sleep-update';
     notice.textContent='Neue Schlafdaten verfügbar.';out.prepend(notice);
   }
   cancel=fwMessfenster(out,key,reset,valid);
   if(recentPulse){
    const refresh=document.createElement('button');
    refresh.type='button';refresh.className='hz-puls-refresh';refresh.textContent='Puls aktualisieren';
    const pulsePref=document.createElement('input'),label=document.createElement('label');
    pulsePref.type='checkbox';label.className='hz-puls-auto';
    const pulseKey='sv-pulse-auto:'+uid;
    try{pulsePref.checked=localStorage.getItem(pulseKey)==='1'}catch{}
    label.append(pulsePref,'Alle 5 Minuten, solange der heutige Puls sichtbar ist');
    out.append(refresh,label);
    let timer,loading=false,generation=0,overdue=false,observer;
    const enabled=()=>{
     try{return pulsePref.checked&&localStorage.getItem(pulseKey)==='1'}catch{return false}
    };
    const visible=()=>{
     const r=out.getBoundingClientRect();
     return valid()&&!HZ.nativePaused&&r.width>0&&r.bottom>0&&r.top<innerHeight&&chart.lastElementChild?.getAttribute('aria-pressed')==='true';
    };
    const schedule=()=>{
     clearTimeout(timer);
     if(enabled()&&valid()&&!loading)timer=setTimeout(()=>{
      overdue=true;
      if(visible())update(true);else schedule();
     },300000);
    };
    const update=async auto=>{
     if(loading||!valid()||HZ.nativePaused||(auto&&(!enabled()||!visible())))return;
     const ticket=++generation;
     const allowed=()=>ticket===generation&&valid()&&!HZ.nativePaused&&(!auto||enabled()&&visible());
     clearTimeout(timer);overdue=false;loading=true;refresh.disabled=true;refresh.textContent='Aktualisiere …';
     let timeout;
     try{
      const data=await Promise.race([
       fwGeraeteLesen(uid,allowed,()=>os==='ios'?api.refreshOverview({account:uid,metric:'pulse',recentSample:true}):api.fitnessWeek({account:uid,metric:'pulse',grantedOnly:true,passive:true,recentSample:true}),'pulse'),
       new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('timeout')),30000)})
      ]);
      if(!allowed())return;
      const selected=Array.from(chart.children).findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if(!fwAktuelleWoche(data))throw Error('week');
      const focus=document.activeElement===refresh;
      present(data,selected);
      if(focus)out.querySelector('.hz-puls-refresh')?.focus({preventScroll:true});
     }catch(err){
      if(!allowed())return;
      if(err?.code==='HEALTH_ACCESS'||err?.code==='HEALTH_WINDOW'||err?.message==='NotGrantedForOverview'){
       reset();out.textContent='Zugriff unterbrochen. Tippe erneut auf Tagespuls.';return;
      }
      refresh.textContent='Erneut versuchen';
     }finally{
      clearTimeout(timeout);
      if(ticket===generation){
       generation++;loading=false;refresh.disabled=false;
       if(refresh.textContent==='Aktualisiere …')refresh.textContent='Puls aktualisieren';
       schedule();
      }
     }
    };
    refresh.onclick=()=>update(false);
    box.pulseChanged=()=>{generation++;overdue=false;loading=false;refresh.disabled=false;refresh.textContent='Puls aktualisieren';schedule()};
    pulsePref.onchange=()=>{
     if(!valid())return;
     try{localStorage.setItem(pulseKey,pulsePref.checked?'1':'0')}catch{pulsePref.checked=false}
     box.pulseChanged?.();
    };
    const expire=cancel;
    resumePulse=()=>{if(overdue&&visible())update(true)};
    if(typeof IntersectionObserver==='function'){
     observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))resumePulse?.();
     },{threshold:[0,0.01]});
     observer.observe(out);
    }
    cancel=()=>{generation++;overdue=false;observer?.disconnect();resumePulse=null;clearTimeout(timer);box.pulseChanged=null;expire()};
    schedule();
   }
   }
  }catch(err){if(valid())out.textContent=fwZugriffHinweis(os,err,name)}
  finally{clearTimeout(waiting);if(seq===id&&!out.childElementCount)read.setAttribute('aria-pressed','false')}
 };
 return box;
}
document.addEventListener('visibilitychange',()=>{
 const box=document.querySelector('.hz-form');
 if(document.hidden)box?.clearDay?.();else box?.morning?.();
});
window.addEventListener('pagehide',()=>document.querySelector('.hz-form')?.clearDay?.());
// Manche WebViews bleiben beim App-Wechsel sichtbar. Laufende Freigabedialoge in Ruhe lassen.
let hzNativePause=null;
function hzNativeState(active){
 const box=document.querySelector('.hz-form');
 if(active===false){
  HZ.nativePaused=true;
  if(box?.querySelector('.hz-date,[data-await-readings],.hz-extra-retry,.hz-puls-refresh,.hz-archiv[open]')||box?.overviewPending?.()||box?.sleepAuto){
   hzNativePause=box;
   box.clearDay?.();
  }
 }else if(active===true){
  HZ.nativePaused=false;
  const previous=hzNativePause;
  hzNativePause=null;
  if(box&&box===previous&&!document.hidden)box.morning?.();
 }
}
window.addEventListener('sv-native-pause',()=>hzNativeState(false));
window.addEventListener('sv-native-resume',()=>hzNativeState(true));
window.addEventListener('sv-app-active',event=>hzNativeState(event.detail));
// Bei einer Rückkehr aus dem Seiten-Cache fehlt gelegentlich der Sichtbarkeitswechsel.
window.addEventListener('online',()=>document.querySelector('.hz-form')?.retryOnline?.());
window.addEventListener('pageshow',event=>{
 if(event.persisted&&!document.hidden)document.querySelector('.hz-form')?.morning?.();
});
function hzJournalAktuell(){
 document.querySelectorAll('.hz-form .hz-help-page[open] .hz-own-load').forEach(week=>week.refreshJournal?.());
}
window.addEventListener('sv-journal-aktuell',hzJournalAktuell);
window.addEventListener('storage',e=>{
 if(e.key===null||e.key==='sv-journal-v1:'+HZ.bereichUid)hzJournalAktuell();
 if(e.key===null||e.key==='sv-pulse-auto:'+HZ.bereichUid){
  const pref=document.querySelector('.hz-form .hz-puls-auto input');
  if(pref){pref.checked=e.newValue==='1';pref.closest('.hz-form')?.pulseChanged?.()}
  if(e.key!==null)return;
 }
 if(e.key===null||e.key==='sv-periodic:'+HZ.bereichUid){
  const pref=document.querySelector('.hz-form .hz-periodic input');
  if(pref){pref.checked=e.newValue==='1';pref.closest('.hz-form')?.intervalChanged?.()}
  if(e.key!==null)return;
 }
 if(e.key===null||e.key==='sv-overview:'+HZ.bereichUid){
  const day=document.querySelector('.hz-form'),pref=day?.querySelector('.hz-refresh-overview input');
  if(pref){pref.checked=e.newValue==='1';if(!pref.checked)day.clearDay?.()}
  if(e.key!==null)return;
 }
 const key='sv-sleep-morning:'+HZ.bereichUid;
 if(e.key!==null&&e.key!==key&&e.key!==key+':retry')return;
 if(e.newValue==='1')return;
 const day=document.querySelector('.hz-form');
 day?.clearDay?.();
 const [opt,again]=day?.querySelectorAll('.hz-morning:not(.hz-refresh-overview):not(.hz-periodic) input')||[];
 if(again)again.checked=false;
 if(e.key!==key+':retry'){
   if(opt)opt.checked=false;
   if(again)again.parentElement.hidden=true;
 }
});
function hzRing(label,value,unit,fraction,color,details){
 const dial=document.createElement('button'),c=document.createElement('canvas');
 const missing=value==='·'&&unit==='fehlt';
 if(missing){dial.dataset.missing='';color='#a8b7b6'}
 dial.className='hz-rund';c.width=c.height=420;c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d'),tau=2*Math.PI,start=-Math.PI/2;
 const draw=k=>{
  g.clearRect(0,0,420,420);g.save();g.translate(210,210);
  const arc=(r,a,b,w,col)=>{
   g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.arc(0,0,r,a,b);g.stroke();
  };
  if(fraction===null){
   g.setLineDash([17,12]);arc(184,0,tau,18,color+'87');g.setLineDash([]);
  }else arc(184,0,tau,32,value==='·'?color+'55':'#253038');
  for(let i=0;i<60;i++)arc(151,start+i*tau/60,start+i*tau/60+.013,i%5?7:15,i%5?'#435055':'#859294');
  if(Number.isFinite(details?.delta)){
   const end=start+tau*Math.max(-30,Math.min(30,details.delta))*k/60;
   arc(184,0,tau,22,color+'48');
   arc(184,start-.014,start+.014,42,'#fff');
   if(end!==start)arc(184,Math.min(start,end),Math.max(start,end),30,color);
   g.beginPath();g.fillStyle=color;g.arc(184*Math.cos(end),184*Math.sin(end),17,0,tau);g.fill();
   g.beginPath();g.fillStyle='#fff';g.arc(184*Math.cos(end),184*Math.sin(end),8,0,tau);g.fill();
  }
  if(fraction>0){
   const end=start+tau*Math.min(1,fraction)*k;
   g.lineCap='round';
   const tint=g.createLinearGradient(-165,165,170,-165);
   tint.addColorStop(0,color+'9a');tint.addColorStop(.8,color);tint.addColorStop(1,color);
   arc(184,start,end,32,tint);
   g.beginPath();g.fillStyle='#f9ffff';g.arc(184*Math.cos(end),184*Math.sin(end),7,0,tau);g.fill();
  }
  g.restore();
 };
 const startTime=performance.now();
 const frame=t=>{if(!dial.isConnected){draw(1);return}const x=Math.min(1,Math.max(0,(t-startTime)/520));draw(1-(1-x)**3);if(x<1)requestAnimationFrame(frame)};
 const animate=(fraction>0||details?.delta)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 draw(animate?0:1);if(animate)requestAnimationFrame(frame);
 const number=document.createElement('strong'),caption=document.createElement('span'),suffix=document.createElement('small');
 number.textContent=missing?'Kein':value;suffix.textContent=missing?'Wert':unit;number.append(suffix);caption.textContent=label;caption.style.color=color;
 dial.type='button';dial.append(c,number,caption);
 const reading=value==='·'?'Keine Daten':value+' '+unit.trim();
 dial.setAttribute('aria-label',label+' '+reading+(details?.change?' · '+details.change:'')+(fraction===null?' · ohne Vergleich':'')+' · Details');
 dial.setAttribute('aria-expanded','false');
 dial.style.setProperty('--ringfarbe',color);
 dial.onclick=()=>{
  const group=dial.parentElement;
  if(!dial.isConnected||!group)return;
  const close=dial.getAttribute('aria-expanded')==='true';
  group.querySelector('.hz-ringinfo')?.remove();
  for(const other of group.querySelectorAll('.hz-rund'))other.setAttribute('aria-expanded','false');
  if(close)return;
  const panel=document.createElement('section');
  panel.className='hz-ringinfo';panel.style.setProperty('--ringfarbe',color);
  const title=document.createElement('strong'),source=document.createElement('small'),calc=document.createElement('p'),meaning=document.createElement('p');
  title.textContent=label+' · '+reading;
  source.textContent=details?.source||'Noch keine Messung';
  calc.textContent=details?.calc||'Verbinde deinen Tracker, um deine Werte zu sehen.';
  meaning.textContent=details?.meaning||({Schlaf:'Nach dem Verbinden siehst du die erfasste Schlafdauer in Stunden und Minuten.',Erholung:'Nach dem Verbinden siehst du den Ruhepuls in Schlägen pro Minute. Er allein zeigt nicht, wie erholt du bist.',Belastung:'Nach dem Verbinden zeigen wir Aktivenergie in kcal. Daraus allein lässt sich kein persönlicher Belastungsscore ableiten.'})[label];
  const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='Schließen';
