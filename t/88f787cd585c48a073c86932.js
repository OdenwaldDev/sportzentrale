    const allowed=await api.daySync({account:uid,action:request?'permission':'status'});
    if(!current())return;
    if(!allowed.permission)throw Error();
    const result=await fwSb().rpc('health_hour_bind',{p_token:grant});
    if(!current())return;
    if(result.error||!result.data)throw Error();
    await api.hourSync({account:uid,grant:result.data,api:window.SVBC_CFG.anon});
    if(!current())return;
    localStorage.removeItem(pendingHours);
    hourState='Hintergrund eingerichtet';retryHours.remove();
    node.querySelector('p').textContent=notice;
   }catch{
    if(current()){
     hourState='nur in der App';node.querySelector('p').textContent='Health synchronisiert bei geöffneter Ansicht. Für den Hintergrund fehlt noch die Einrichtung.';
     node.firstChild.append(retryHours);
    }
   }finally{settingUp=false;retryHours.disabled=false;label()}
  }
  retryHours.onclick=()=>setupHours(true);
  if(sender){
   node.innerHTML='<details class="hz-relay"><summary>Health synchronisieren</summary><p role="status" aria-atomic="true"></p></details>';
   node.querySelector('p').textContent=notice;
   button.type='button';
   button.onclick=async()=>{
    if(!active()||!node.isConnected||button.disabled)return;
    if(enabled()){await eraseHistory();return}
    button.disabled=true;
    try{
     const grant=await sync('enable-v1');
     if(!grant.token||!active()||!node.isConnected)throw Error();
     localStorage.setItem(preference,grant.token);
     disabled=false;
     if(!enabled())throw Error();
     node.querySelector('p').textContent=notice;
     start(true);
     if(background)await setupHours(true);
    }catch{
     disabled=true;stop();
     node.querySelector('p').textContent='Freigabe nicht bestätigt. Bitte Verbindung und Konto prüfen.';
    }finally{button.disabled=false;label()}
   };
   node.firstChild.append(button);node.firstChild.open=!enabled()||waiting();label();
  }
  function draw(){
   node.replaceChildren();
   const now=Date.now();
   for(const key of ['pulse','oxygen']){
    if(latest[key]?.at>now||latest[key]?.received>now)delete latest[key];
    const live=latest[key],saved=savedPoints[key]?.at>now?null:savedPoints[key];
    const recent=live&&now-live.received<30000&&now-live.at<86400000;
    const point=recent&&(!saved||live.at>=saved.at)?live:saved;
    if(!point||now-point.at>=604800000)continue;
    const cell=document.createElement('div'),label=document.createElement('small'),value=document.createElement('strong'),time=document.createElement('time');
    label.textContent=(key==='pulse'?'Puls':'SpO₂')+(point===saved?' · gespeichert':'');
    value.textContent=point.n.toLocaleString('de-DE')+(key==='pulse'?' bpm':' %');
    const measured=new Date(point.at),minutes=Math.floor((now-point.at)/60000);
    time.dateTime=measured.toISOString();
    time.title=measured.toLocaleString('de-DE');
    time.textContent=minutes>=1440?measured.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}):minutes<1?'Gerade eben':minutes<60?'Vor '+minutes+' Min.':
     'Vor '+Math.floor(minutes/60)+' Std. '+(minutes%60?minutes%60+' Min.':'');
    time.append(document.createElement('br'),measured.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'}));
    cell.className='hz-measure hz-measure-'+key;
    cell.append(label,value,time);node.append(cell);
   }
   node.hidden=!node.childElementCount;demo.toggleAttribute('data-phone',!node.hidden);
  }
  function send(payload){
   if(ready&&valid())void room.send({type:'broadcast',event:'sample',payload}).catch(()=>{});
  }
  function start(initialSetup=false){
   if(!active()||!node.isConnected)return;
   if(!room)void loadHistory();
   if(room||!valid()||!fwSb()?.channel)return;
   if(waiting())void setupHours(false);
   const ch=room=fwSb().channel('sv-health:'+uid,{config:{private:true}});
   if(background&&!initialSetup&&!settingUp&&!waiting())void checkHours(ch);
   label();
   let busy=false;
   async function read(){
    if(!sender||busy||room!==ch||!valid())return;
    busy=true;
    const readGrant=token();
    const here=()=>room===ch&&valid()&&readGrant===token();
    try{
     await Promise.all(['pulse','oxygen'].map(async(metric,i)=>{
      const opts={account:uid,metric,grantedOnly:true,passive:true,recentSample:true};
      try{
       const d=await fwGeraeteLesen(uid,here,()=>os==='ios'?api.refreshOverview(opts):api.fitnessWeek(opts),metric);
       if(!here())return;
       const at=i?d?.time:d?.sampleTime,n=i?(d?.values?.length===1?d.values[0]:null):d?.sampleBpm;
       if(Number.isSafeInteger(at)&&at<=Date.now()&&at>Date.now()-86400000&&Number.isFinite(n)&&n>0&&
          (i?n<=100:Number.isInteger(n)&&n<=300)){
        const key=i?'oxygen':'pulse',grant=token();
        const saved=await sync('sample',{p_token:grant,p_metric:key,p_at:at,p_val:n});
        if(here()&&saved.ok===true&&grant===token())send({key,at,n});
       }
      }catch(e){
       if(here()&&e?.code==='42501')dropGrant(readGrant);
       else if(here()&&['HEALTH_ACCOUNT','HEALTH_ACCESS'].includes(e?.code))stop()
      }
     }));
    }finally{busy=false}
   }
   if(!sender)ch.on('broadcast',{event:'sample'},({payload})=>{
    if(room!==ch||!ready||!valid())return;
    const {key,n,at}=payload||{};
    if(key==='stop'){forgetRemote();void loadHistory();return}
    if(!['pulse','oxygen'].includes(key))return;
    const now=Date.now();
    if(latest[key]?.at>now||latest[key]?.received>now)delete latest[key];
    if(resuming?.[key]?.at>now||resuming?.[key]?.received>now)delete resuming[key];
    if(!Number.isSafeInteger(at)||at>now||now-at>=86400000||
       !Number.isFinite(n)||n<=0||(key==='pulse'?(!Number.isInteger(n)||n>300):n>100)||at<latest[key]?.at)return;
    // Nach einem Stopp nur serverseitig bestätigte Werte übernehmen.
    if(resuming){
     if(!resuming[key]||at>=resuming[key].at)resuming[key]={at,n,received:Date.now()};
     return;
    }
    if(!remoteActive){void loadHistory();return}
    latest[key]={at,n,received:Date.now()};draw();
   });
   let interrupted=false;
   ch.subscribe(status=>{
    if(room!==ch)return;
    ready=status==='SUBSCRIBED';
    if(!sender&&!ready){interrupted=true;resuming=null;latest={};draw()}
    if(!sender&&ready&&interrupted&&valid()){
     interrupted=false;
     // Hold at most one sample per metric until the account confirms the grant again.
     forgetRemote();resuming={};
     void loadHistory();
    }
    label();
    if(ready&&sender)void read();
   });
   let cycles=0;
   tick=setInterval(()=>{
    if(!valid()){stop();return}
    // Beim Auslaufen eines Live-Werts einmal den bestätigten Stundenwert nachholen.
    let expired=false;
    if(!sender)for(const [key,point] of Object.entries(latest)){
     if(Date.now()-point.received<30000||point.checked)continue;
     point.checked=true;
     if(!savedPoints[key]||savedPoints[key].at<point.at)expired=true;
    }
    if(++cycles%6===0||expired){cycles=0;void loadHistory()}
    if(background&&!settingUp&&Date.now()>=nextAttempt){
     if(waiting())void setupHours(false);
     else void checkHours(ch);
    }
    if(sender)void read();else draw();
   },10000);
  }
  return {start,stop};
 }
 function restRing(ring,n,v,prior,source,format){
    const outside=hzAusserhalb('rest',n,prior);
    if(prior.length<4)return ring('Ruhepuls',v,'bpm',null,'#a1edb4',{source,calc:'Für den Vergleich brauchen wir vier frühere Tage mit Ruhepuls.',meaning:'Der gestrichelte Ring zeigt deinen Messwert ohne Vergleich.'});
    const median=hzReferenz('rest',prior);
    const delta=(Math.round(n*10)-Math.round(median*10))/10;
    const change=delta===0?'Wie dein Median':format(Math.abs(delta))+(delta>0?' höher':' niedriger');
    return ring('Ruhepuls',v,'bpm',0,outside?'#ff9787':'#9edbce',{
     source,delta,change,calc:change+' · Median aus '+prior.length+' früheren Tagen: '+format(median)+'.',
     meaning:'Oben liegt dein Median. Rechts liegt der Puls höher, links niedriger. Ein Strich entspricht 1 bpm, bis maximal 30 bpm je Seite. Der Ruhepuls allein zeigt keine Erholung an.'
    });
 }
 if(!native||!supportsWeek||typeof fwGeraeteLesen!=='function'){
  if(native){
   const connect=demo.querySelector('.hz-connect'),info=demo.lastElementChild;
   delete connect.dataset.activate;connect.textContent=os==='android'?'Geräteinfo':'Update nötig';
   connect.setAttribute('aria-expanded','false');
   const title=document.createElement('strong'),body=document.createElement('span'),build=document.createElement('span');
   info.className='hz-device-help';
   title.textContent=os==='ios'?'Apple Health':'Health Connect';
   body.textContent=os==='android'?'Diese App-Version kann keine Trainingswerte aus Health Connect lesen. Dafür brauchst du eine kompatible SVBSC-Version und Android 14 oder neuer.':'In deiner installierten App fehlt der Zugriff auf Trainingswerte. Ein Update der Webansicht allein reicht dafür nicht.';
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
   if(!native){
    const original=demo.querySelector('.hz-ringe'),title=demo.querySelector('aside'),hint=demo.lastElementChild;
    let revision=0,timer,pendingOverview;
    const rings=document.createElement('div');rings.className='hz-ringe';demo.append(rings);
    const action=demo.querySelector('.hz-connect');
    delete action.dataset.activate;
    demo.dataset.browser='';hint.textContent='';
    // Erst in Health wechseln. Die Detailansicht darf nie kurz auf der Startseite aufklappen.
    demo.addEventListener('click',e=>{
     const dial=e.target.closest('.hz-rund');
     if(!dial||demo.closest('dialog'))return;
     if(!active()||dial.closest('[hidden]')){e.stopPropagation();return}
     openLocal(dial);
     if(!demo.closest('dialog[open]'))e.stopPropagation();
    },true);
    function statusInfo(text){demo.syncInfo=text;demo.updateStatus?.()}
    function clearBrowser(){
     statusInfo('Tageswerte werden geprüft …');
     box.retryOnline=null;pendingOverview=null;revision++;clearTimeout(timer);rings.cache=null;demo.updateSleepGoal=null;demo.sleepDays=null;demo.refreshSleepPlan?.();rings.replaceChildren();rings.hidden=true;original.hidden=false;
     demo.removeAttribute('data-retry');demo.removeAttribute('data-synced');title.querySelector('strong')?.remove();
     action.textContent='';action.hidden=true;action.setAttribute('aria-expanded','false');hint.hidden=true;
    }
    clearBrowser();
    const receiver=phoneRelay(box,false);
    clearOverview=()=>{receiver.stop();clearBrowser();webArchive.forget()};
    webArchive.onRevoke=()=>{
     clearBrowser();
     if(active())timer=setTimeout(refresh,60000);
    };
    // Sichtbarkeit und Seiten-Cache können gleichzeitig dieselbe Ansicht reaktivieren.
    function refresh(){
     if(!active()||box.dataset.view!=='menü')return;
     if(pendingOverview)return pendingOverview;
     const task=loadBrowser().finally(()=>{if(pendingOverview===task)pendingOverview=null});
     pendingOverview=task;
     return task;
    }
    async function loadBrowser(){
     box.retryOnline=null;
     // Das Tagesarchiv bleibt auch bei einem ausgefallenen Live-Kanal erreichbar.
     try{receiver.start()}catch{receiver.stop()}
     const id=++revision,valid=()=>id===revision&&active()&&box.dataset.view==='menü';
     clearTimeout(timer);
     try{
      const data=await webArchive.latest(valid);
      if(!valid())return;
      if(!data?.tag){
       clearBrowser();
       statusInfo(data?.empty?'Verlauf aktiv · Noch keine abgeschlossenen Tage übertragen. Öffne die Wochenansicht in der Handy-App.':data?.unavailable?'Der Tagesverlauf ist für dieses Konto nicht verfügbar.':'Tagesverlauf aus · Auf dem Handy unter Health → Mein Verlauf aktivieren. Puls und SpO₂ werden separat synchronisiert.');
       timer=setTimeout(refresh,60000);
       return;
      }
      const date=data.tag.split('-').reverse().join('.');
      const label=title.querySelector('strong')||document.createElement('strong');
      statusInfo('Letzter übertragener Tag · '+date);
      label.textContent='Tageswerte · '+date;title.prepend(label);
      action.hidden=false;action.textContent='Verlauf';hint.hidden=true;original.hidden=true;rings.hidden=false;demo.removeAttribute('data-retry');demo.dataset.synced='';
      function sleepTarget(){
       if(uid!==SVU?.id||uid!==HZ.bereichUid||SVU.jugend_spieler||window.__svbcOut)return null;
       try{
        const plan=JSON.parse(localStorage.getItem('sv-sleep-plan-v1:'+uid));
        if(!hzPlanPruefen(plan))return null;
        const now=new Date();
        return {goal:plan.goal,pending:data.tag===now.toLocaleDateString('sv-SE')&&now.getHours()<12};
       }catch{return null}
      }
      const card=(name,key,unit,color,plan)=>{
       const format=n=>!Number.isFinite(n)?'·':unit==='h'?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):n.toLocaleString('de-DE',{maximumFractionDigits:1});
       const history=data.week.map(day=>{
        const date=new Date(day.tag+'T12:00:00Z'),value=day[key];
        return {value,reading:Number.isFinite(value)?format(value)+' '+unit:'Keine Messung',
         weekday:date.toLocaleDateString('de-DE',{weekday:'short',timeZone:'Europe/Berlin'}),
         date:date.toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})};
       });
       const values=history.map(day=>day.value).filter(Number.isFinite),peak=Math.max(0,...values);
       const n=data[key],has=Number.isFinite(n),standalone=has&&values.length<2;
       const ring=(label,value,u,fraction,tint,details)=>hzRing(label,value,u,fraction,tint,{history,ringIntro,
        context:()=>ringContext(key==='ruhepuls'?'rest':key==='aktiv_kcal'?'energy':'sleep',
         {sleep:data.week.map(d=>d.schlaf_min),rest:data.week.map(d=>d.ruhepuls)},data.week.map(d=>d.tag)),
        formatStat:n=>format(unit==='h'?Math.round(n):n)+' '+unit,
        ...details});
       const source='Vom Handy · '+date+' · '+values.length+' von 7 Tagen';
       if(key==='schlaf_min'&&has&&n>0&&plan){
        const diff=plan.goal-n,change=(plan.pending?'Vorläufig · ':'')+(diff>0?diff+' Min. bis zum Ziel':'Ziel erreicht');
        return ring(name,format(n),unit,Math.min(1,n/plan.goal),color,{source,change,
         calc:date+' · '+format(n)+' h von '+format(plan.goal)+' h · '+change+'.',
         meaning:'Vergleich mit deinem aktuellen Schlafziel auf diesem Gerät.'});
       }
       if(key==='ruhepuls'&&has){
        const prior=history.slice(0,-1).map(day=>day.value).filter(x=>Number.isFinite(x)&&x>0);
        return restRing(ring,n,format(n),prior,source,x=>format(x)+' bpm');
       }
       const calc=!has?'Keine Messung für diesen Tag.':standalone?'Ein Tageswert ist da. Ab zwei vergleichbaren Tagen siehst du die Ringfüllung.':
        peak===0?'Alle erfassten Werte liegen bei null. Der Ring bleibt leer.':
        format(n)+' '+unit+' von maximal '+format(peak)+' '+unit+' in dieser Woche · '+Math.round(n/peak*100)+' % Ringfüllung.';
       return ring(name,format(n),has?unit:'fehlt',standalone?null:has&&peak>0?n/peak:0,color,{source,calc,
        meaning:'Die Ringfüllung ist keine Leistungsnote.'});
      };
      const renderRings=()=>{
       if(demo.updateSleepGoal!==renderRings||!active()||!rings.isConnected||box.dataset.view!=='menü')return;
       const plan=sleepTarget(),cache=JSON.stringify([data,plan]);
       if(rings.childElementCount&&rings.cache===cache)return;
       rings.cache=cache;
       rings.dataset.day=data.tag;
       rings.replaceChildren(card('Schlaf','schlaf_min','h','#a4baff',plan),card('Ruhepuls','ruhepuls','bpm','#a1edb4'),card('Aktivenergie','aktiv_kcal','kcal','#54caff'));
      };
      demo.sleepDays=data.week.map(({tag,schlaf_min})=>({tag,schlaf_min}));
      demo.refreshSleepPlan?.();
      demo.updateSleepGoal=renderRings;
      renderRings();
      timer=setTimeout(refresh,60000);
     }catch{if(valid()){clearBrowser();statusInfo('Abruf fehlgeschlagen. Wir versuchen es in einer Minute erneut.');box.retryOnline=refresh;demo.dataset.retry='';action.hidden=false;action.textContent='Erneut laden';hint.textContent='Verlauf nicht erreichbar.';timer=setTimeout(refresh,60000)}}
    }
    action.onclick=()=>{
     if(!active())return;
     if(demo.hasAttribute('data-synced')){offlineHelp.click();webArchive.open=true;return}
     if(action.textContent==='Erneut laden'){void refresh();return}
     offlineHelp.click();
    };
    box.morning=box.resumeOverview=refresh;
    metrics.onclick=()=>{if(box.dataset.view==='werte'){screen('menü');void refresh()}else action.click()};
    queueMicrotask(refresh);
   }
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
  b.dataset.metric=key;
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
  if(typeof hzSportZugriff==='function')group.sportRows=hzSportZugriff(group,os,()=>active()&&group.open&&box.dataset.view==='werte'&&!SVU.jugend_spieler&&SVU.id===uid);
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
 demo.addEventListener('click',e=>{
  const dial=e.target.closest('.hz-rund');
  if(!dial||demo.closest('dialog'))return;
  if(active()&&!dial.closest('[hidden]'))openLocal(dial);
  if(!demo.closest('dialog[open]'))e.stopPropagation();
 },true);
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
  if(typeof sportEinstieg==='function'&&sportEinstieg(uid,{},true,true))return;
  screen('werte');
  const group=menu.querySelector('.hz-access');
  if(group){group.open=true;group.querySelector('button').focus()}else menu.querySelector('button')?.focus();
 }
 if(menu.querySelector('.hz-access')&&native){
  const access=menu.querySelector('.hz-access');
  box.sportSetup=(owner,manual=false)=>{
   if(owner!==uid||!active()||(!manual&&!['start','menü'].includes(box.dataset.view))||connect.disabled||
      (typeof min153Kind==='function'&&min153Kind())||(typeof jkIstKind==='function'&&jkIstKind()))return null;
   return {os,rows:access.sportRows||[],health:valid=>fwGeraeteLesen(uid,valid,()=>api.requestFitnessAccess({account:uid})),
    refresh:()=>{if(active()){access.open=false;screen('menü');loadOverview(canResume,false,true)}}};
  };
  if(typeof sportEinstieg==='function'){
   const guide=document.createElement('button');guide.type='button';guide.textContent='Schritt für Schritt einrichten';
   guide.onclick=()=>{if(box.sportSetup(uid,true))sportEinstieg(uid,{},true,true)};
   access.querySelector('summary').after(guide);
  }
 }
 function idleConnection(){connection(known?'Werte anzeigen':'Jetzt freischalten')}
 idleConnection();
 let refreshTimer,pendingAuto=null;
 // Beim stillen Abruf fehlt die Tagesnavigation bis zur ersten Antwort.
 box.overviewPending=()=>pendingAuto!==null;
 // Nach dem Schließen bleibt der Ausgangsbutton fokussiert. Nur diese
 // stabilen Ziele können wir beim Neuaufbau eindeutig wiederherstellen.
 function overviewFocus(){
  const target=document.activeElement;
  if(!summary.contains(target))return null;
  if(target.matches('.hz-help-open'))return '.hz-help-open';
  if(target.matches('.hz-rund')&&['sleep','rest','energy'].includes(target.dataset.measure))
   return '.hz-rund[data-measure="'+target.dataset.measure+'"]';
  return false;
 }
 function scheduleOverview(){
  clearTimeout(refreshTimer);
  if(!canResume||!periodic.checked||!summary.querySelector('.hz-date,[data-await-readings]'))return;
  const request=seq;
  refreshTimer=setTimeout(function refreshHealthOverview(){
   if(request!==seq||!active()||!periodic.checked)return;
   try{if(localStorage.getItem('sv-periodic:'+uid)!=='1')return}catch{return}
   const detail=summary.querySelector('.hz-help-page[open]');
   if(detail){
    scheduleOverview();
    void detail.refreshToday();
    return;
   }
   if(box.dataset.view!=='menü'||document.querySelector('dialog[open],#overlay.open')||
      summary.querySelector('.hz-ringinfo,details[open]')||overviewFocus()===false||
      !summary.querySelector('.hz-date button:last-child:disabled,[data-await-readings]')){scheduleOverview();return}
   const rect=panel.getBoundingClientRect();
   if(rect.bottom<=0||rect.top>=innerHeight){scheduleOverview();return}
   loadOverview(true,true);
  },300000);
 }
 const ble=typeof fwGurtPlugin==='function'?fwGurtPlugin():null;
 const direct=(ble||(typeof fwWatchSource==='function'&&fwWatchSource()))&&typeof hzDirektPuls==='function'?hzDirektPuls(ble,active):null;
 if(direct)box.insertBefore(direct,menu);
 if(typeof hzHealthTour==='function')hzHealthTour(demo,connect,open.firstChild.textContent,active,!!direct,menu.querySelector('.hz-access')?showAccess:null);
 const archive=hzVerlauf(uid,active);menu.append(archive);
 const watchArchive=typeof hzWatchArchive==='function'&&hzWatchArchive(uid,active);
 if(watchArchive)menu.append(watchArchive);
 const relay=phoneRelay(menu,true);
 clearOverview=()=>{
  relay.stop();direct?.stop();
  archive.forget();if(watchArchive)watchArchive.forget();
  box.retryOnline=null;pendingAuto=null;clearTimeout(refreshTimer);
  summary.querySelector(':scope > .hz-samples')?.stopSamples?.();
  summary.querySelector('.hz-help-page')?.stopPlot?.();
  summary.replaceChildren();open.setAttribute('aria-expanded','false');caption();idleConnection();
 };
 const sampleAccessText=error=>error.verbindung?'Kontoprüfung unterbrochen. Verbindung prüfen.':'Kein Zugriff auf die Messwerte für dieses Konto.';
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
  const accessNote=document.createElement('p');
  accessNote.dataset.sampleStatus='';accessNote.setAttribute('role','status');
  accessNote.hidden=true;samples.append(accessNote);
  let generation=0,timer;
  const stampTimers=new Set();
  function stopSamples(){
   accessNote.hidden=true;accessNote.textContent='';
   for(const id of stampTimers)clearTimeout(id);
   stampTimers.clear();
   ++generation;clearTimeout(timer);
   for(const cell of samples.querySelectorAll('[data-vital]'))cell.hidden=true;
   for(const el of samples.querySelectorAll('strong,time'))el.textContent=el.tagName==='TIME'?'':'·';
   for(const time of samples.querySelectorAll('time')){delete time.dataset.age;time.removeAttribute('datetime');time.removeAttribute('aria-label')}
   samples.removeAttribute('aria-busy');
   retry.disabled=false;
  }
  async function getSamples(requestMetric=null){
   stopSamples();
   const token=generation;
   const valid=()=>token===generation&&active()&&samples.isConnected&&visible();
   if(!valid())return;
   retry.disabled=true;samples.setAttribute("aria-busy","true");
   // Ein passiver Abruf darf die Freigabe eines anderen Sensors nicht blockieren.
   let fragtAn=!!requestMetric;
   const freigaben=[];
   async function fetchOne(metric,i){
    const cell=samples.children[i],stamp=cell.lastElementChild;
    if(i<2){cell.hidden=false;stamp.textContent='Wird geladen …'}
    try{
     const request=os==='android'&&i<2&&requestMetric===metric;
     const opts=request?{account:uid,metric,recentSample:true}:{account:uid,metric,grantedOnly:true,passive:true,recentSample:true};
     const data=await fwVitalAbruf(uid,valid,()=>os==='ios'?api.refreshOverview(opts):api.fitnessWeek(opts),metric);
     if(!valid())return;
     if(i===0&&data?.pulseSampleFailed===true){stamp.textContent='Abruf fehlgeschlagen';return}
     const at=i?data?.time:data?.sampleTime;
     const n=i?(Array.isArray(data?.values)&&data.values.length===1?data.values[0]:null):data?.sampleBpm;
     const now=Date.now();
     if(!Number.isSafeInteger(at)||at<=0||at>now||!Number.isFinite(n)||n<=0||
        (i===1&&n>100)||(i===0&&(!Number.isInteger(n)||n>300))){stamp.textContent='Keine Messung';return}
     if(now-at>=86400000){stamp.textContent='Seit 24 h kein Wert';return}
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
       delete stamp.dataset.age;stamp.removeAttribute('datetime');stamp.removeAttribute('aria-label');
       stamp.textContent=current>=expiry?'Seit 24 h kein Wert':'Keine Messung';
       if(i>=2)cell.hidden=true;
       return;
      }
      const midnight=new Date(current).setHours(24,0,0,0);
      const measured=new Date(at),yesterday=new Date(current);
      yesterday.setDate(yesterday.getDate()-1);
      const prefix=measured.toDateString()===new Date(current).toDateString()?'':
       measured.toDateString()===yesterday.toDateString()?'Gestern ':measured.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+' ';
      stamp.textContent=prefix+measured.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
      const minutes=Math.floor((current-at)/60000);
      stamp.dateTime=measured.toISOString();
      stamp.dataset.age=minutes===0?'Gerade eben':minutes<60?'Vor '+minutes+' Min.':'Vor '+Math.floor(minutes/60)+' Std.';
      stamp.setAttribute('aria-label',stamp.dataset.age+', '+stamp.textContent);
      const nextAge=at+(minutes<60?minutes+1:(Math.floor(minutes/60)+1)*60)*60000;
      const id=setTimeout(()=>{stampTimers.delete(id);updateStamp()},Math.min(midnight,expiry,nextAge)-current);
      stampTimers.add(id);
     }
     updateStamp();
    }catch(error){
     if(!valid())return;
     if(error?.code==='HEALTH_ACCOUNT'||error?.code==='HEALTH_ACCESS'){
      stopSamples();
      if(error.code==='HEALTH_ACCESS'&&active()&&samples.isConnected&&visible()){
       accessNote.textContent=sampleAccessText(error);
       accessNote.hidden=false;
      }
      return;
     }
     if(i>=2)return;
     if(i&&os==='ios'&&error?.message==='Unavailable'){cell.hidden=true;return}
     if(os==='android'&&['NotGrantedForOverview','Permission'].includes(error?.message)){
      const grant=document.createElement('button');
      grant.type='button';grant.textContent='Freigeben';
      grant.setAttribute('aria-label',(i?'SpO₂':'Puls')+' in Health Connect freigeben');
      grant.disabled=fragtAn;
      freigaben.push(grant);
      grant.onclick=()=>{if(valid()&&!fragtAn)getSamples(metric)};
      stamp.replaceChildren(grant);
      if(requestMetric===metric)stamp.append('In Health Connect prüfen');
     }else stamp.textContent=error?.message==='NotGrantedForOverview'?'Nicht freigegeben':'Abruf fehlgeschlagen';
    }finally{
     if(metric===requestMetric&&valid()){
      fragtAn=false;
      for(const grant of freigaben)grant.disabled=false;
     }
    }
   }
   await Promise.all([fetchOne('pulse',0),fetchOne('oxygen',1),
    ...extraMetrics.map(([key],i)=>fetchOne(key,i+2))]);
   if(!valid())return;
   samples.removeAttribute('aria-busy');retry.disabled=false;
   if(!ownTimer)return;
   timer=setTimeout(()=>{
    if(!valid()||!periodic.checked)return;
    try{if(localStorage.getItem('sv-periodic:'+uid)==='1')getSamples()}catch{}
   },300000);
  }
  retry.onclick=()=>{
   void getSamples();
   if(canResume)void samples.closest('.hz-help-page[open]')?.refreshToday(true);
  };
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
 function weekNav(comparisons,when,refreshed){
  const nav=document.createElement('div'),today=new Date(when);
  nav.className='hz-date';nav.setAttribute('role','group');nav.setAttribute('aria-label','7 Tage bis heute');nav.innerHTML='<button type="button" aria-label="Voriger Tag">‹</button><strong></strong><button type="button" aria-label="Nächster Tag">›</button>';
  const [back,next]=nav.querySelectorAll('button');
  const jump=document.createElement('button');
  jump.type='button';jump.className='hz-prev-sleep';jump.hidden=true;
  let index=6;
  function show(i){
   if(i<0||i>6||!nav.isConnected||!active())return;
   samples.hidden=i!==6;
   if(i!==6)weekError.hidden=true;
   if(direct&&sheet.contains(direct)){direct.hidden=i!==6;if(i!==6)direct.open=false}
   const changed=index!==i;if(changed)revision++;index=i;
   if(changed&&sheet.open)getSamples();
   back.disabled=i===0;next.disabled=i===6;
   Array.from(strip.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   const date=new Date(today);date.setDate(date.getDate()+i-6);
   nav.children[1].textContent=i===6?'Heute':i===5?'Gestern':date.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
   rings.replaceChildren();
   summary.querySelectorAll('.hz-series').forEach(row=>{
    row.showDay(i);
    const dial=row.dial(i),details=dial.onclick;
    dial.openAnalysis=details;
    dial.dataset.measure=row.dataset.measure;
    if(!sheet.open)dial.setAttribute('aria-haspopup','dialog');
    dial.onclick=()=>{
     if(!active()||!dial.isConnected||dial.parentElement!==rings)return;
     if(!sheet.open){
      returnDay=index;
      returnMeasure=row.dataset.measure;
      picked=row;
      launch.click();
      return;
     }
     if(rings.querySelector('.hz-ringinfo')){
      details();
      picked=row;
      paintWeek();
      sheet.scrollTop=0;
      return;
     }
     if(!returnMeasure){
      overviewEntry={key:row.dataset.measure,scroll:sheet.scrollTop};
      returnMeasure=row.dataset.measure;
      days.before(focus);
     }
     picked=row;
     paintWeek();
     sheet.scrollTop=0;
     choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    };
    rings.append(dial);
   });
   const [heading,body]=hzErholung(comparisons,i,date,box.trainingMode(),note=>{
    method.querySelector('.hz-evidence').textContent=note;
   });
   recovery.firstChild.textContent=heading;recovery.lastChild.textContent=body;
   if(sheet.open)paintWeek();
   const sleep=summary.querySelector('.hz-series[data-measure="sleep"]');
   const prior=sleep?.previousSleep?.(i);
   jump.hidden=!!returnMeasure||!Number.isInteger(prior);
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
  const weekError=document.createElement('div');
  weekError.setAttribute('role','status');weekError.hidden=true;
  weekError.className='hz-week-error';samples.before(weekError);
  const dock=document.createElement('span');
  dock.hidden=true;
  const loadWeek=document.createElement('section'),diary=journalButton();
  loadWeek.className='hz-own-load';
  loadWeek.innerHTML='<span>Trainingslast</span><strong></strong><div></div><p></p>';
  const refreshLoad=linkLoad(sheet,loadWeek,diary,active);
  content.append(loadWeek,hzSchlafplan(comparisons.find(row=>row.key==='sleep'),()=>{if(index===6)show(index)}),diary,hzTrackerHilfe(os));
  const strip=document.createElement('div');
  strip.className='hz-week-strip';strip.setAttribute('role','group');strip.setAttribute('aria-label','Tag auswählen');
  function chooseDay(i,event){
   show(i);
   if(!sheet.open||!returnMeasure||picked.dataset.measure!=='sleep')return;
   sheet.scrollTop=0;
   if(event.detail===0)choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  for(let i=0;i<7;i++){
   const date=new Date(today);date.setDate(date.getDate()+i-6);
   const item=document.createElement('button'),day=document.createElement('span');
   item.type='button';item.setAttribute('aria-label',date.toLocaleDateString('de-DE',{dateStyle:'full'}));
   day.textContent=date.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2);
   item.append(day,String(date.getDate()));item.onclick=e=>chooseDay(i,e);strip.append(item);
  }
  trends.before(strip);
  trends.append(...summary.querySelectorAll('.hz-series'));
  const focus=document.createElement('section'),choices=document.createElement('div');
  focus.className='hz-focus';choices.className='hz-choices';
  focus.innerHTML='<div class="hz-readout"><div><small></small><strong></strong></div><div><small>Ø bis gestern</small><strong></strong></div></div><div class="hz-plot"><canvas aria-hidden="true"></canvas></div>';
  choices.setAttribute('role','group');choices.setAttribute('aria-label','Messwert auswählen');
  focus.prepend(choices);
  // Wischen behält den Tag bei. In der Detailseite beginnt die neue Messreihe oben.
  let startTouch=null;
  function switchSeries(step,keyboard){
   const next=choices.children[rows.indexOf(picked)+step];
   if(!next)return;
   next.click();
   if(keyboard)next.focus({preventScroll:true});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    focus.querySelector('.hz-readout').animate?.([{opacity:.55,transform:'translateX('+step*12+'px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});
  }
  choices.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();switchSeries(e.key==='ArrowRight'?1:-1,true);
  };
  focus.addEventListener('touchstart',e=>{
   // Der Zeitregler der Nacht verarbeitet horizontale Bewegungen selbst.
   if(e.target.closest?.('[data-hz-scrub]')){startTouch=null;return}
   const t=e.touches[0];
   startTouch=e.touches.length===1&&t.clientX>22&&t.clientX<innerWidth-22?t:null;
  },{passive:true});
  focus.addEventListener('touchcancel',()=>{startTouch=null});
  focus.addEventListener('touchend',e=>{
   const from=startTouch,to=e.changedTouches[0];startTouch=null;
   if(!from||!to||!sheet.open||e.touches.length||from.identifier!==to.identifier)return;
   const dx=to.clientX-from.clientX,dy=to.clientY-from.clientY;
   if(Math.abs(dx)<48||Math.abs(dx)<1.6*Math.abs(dy))return;
   if(e.cancelable)e.preventDefault();
   e.stopPropagation();switchSeries(dx<0?1:-1,false);
  },{passive:false});
  const insight=document.createElement('p');
  insight.className='hz-insight';insight.setAttribute('role','status');
  function compareDay(key,value,prior,average,format){
   if(!Number.isFinite(value))return 'Für diesen Tag fehlt ein Messwert. Die Lücke bleibt im Verlauf sichtbar.';
   if(index===6){
    if(key==='energy'&&average===null&&returnMeasure)return 'Der Tag läuft noch. Ab zwei vergleichbaren Tagen siehst du deinen Durchschnitt.';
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
  let returnMeasure=null,returnDay=null,phaseDay=null,overviewEntry=null;
  function paintWeek(){
   const {series,format,dataset:{measure:key}}=picked;
   if(returnMeasure){
    sheet.dataset.metric=key;
    sheet.setAttribute('aria-label','Health · '+measures[key][0]);
    sheet.querySelector('.hz-help-head strong').textContent=measures[key][0];
   }
   // Beim Direkteinstieg gehören die Phasen zur ausgewählten Nacht. Beim
   // Zeichnen nach einer Größenänderung bleibt der gewählte Zeitpunkt erhalten.
   const phaseIndex=sheet.open&&key==='sleep'&&!rings.querySelector('.hz-ringinfo')?index:null;
   if(phaseIndex!==phaseDay){
    phaseDay=phaseIndex;
    focus.querySelector('.hz-sleep-chart,.hz-phase-missing')?.remove();
    const phases=phaseDay===null?null:picked.phasesFor?.(phaseDay);
    if(phases)choices.after(hzSleepChart(phases));
    else if(phaseDay!==null&&series[phaseDay]>0)choices.after(hzPhaseMissing(series[phaseDay]));
   }
   const color={sleep:'#a4baff',rest:'#a1edb4',energy:'#54caff'}[key];
   focus.style.setProperty('--tone',color);
   const nums=series.filter(Number.isFinite),earlier=series.slice(0,index).filter(Number.isFinite);
   analysis.hidden=!Number.isFinite(series[index])&&!earlier.length;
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
   const [reading,reference]=focus.querySelectorAll('.hz-readout strong');
   focus.querySelector('.hz-readout small').textContent=measures[key][0]+' · '+nav.children[1].textContent;
   reference.previousElementSibling.textContent=(key==='energy'?'Ø':'Median')+' · '+earlier.length+' Messtage davor';
   insight.textContent=mixed&&Number.isFinite(series[index])?hzQuellenHinweis(key):compareDay(key,series[index],earlier,average,format);
   reading.textContent=format(series[index]);reference.textContent=average===null?'Offen':format(average);
   Array.from(choices.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(rows[j]===picked)));
   allowMetric.hidden=!picked.needsAccess||os!=='android';
   allowMetric.textContent=measures[key][0]+' in Health Connect freigeben';
   previousReading.hidden=true;previousReading.onclick=null;previousReading.textContent='';
   if(!Number.isFinite(series[index])&&earlier.length&&!picked.needsAccess&&!picked.problem&&
      (returnMeasure||key!=='sleep')&&!rings.querySelector('.hz-ringinfo')){
    let prior=index-1;
    while(prior>=0&&!Number.isFinite(series[prior]))prior--;
    if(prior>=0){
     const day=new Date(today);day.setDate(day.getDate()+prior-6);
     const date=day.toLocaleDateString('de-DE',{day:'numeric',month:'short'});
     previousReading.textContent=measures[key][0]+' vom '+date+' · '+format(series[prior])+' →';
     previousReading.hidden=false;
     previousReading.onclick=event=>{
      if(!sheet.open||!active())return;
      if(returnMeasure&&key==='sleep')return chooseDay(prior,event);
      show(prior);
      strip.children[prior]?.focus({preventScroll:true});
     };
    }
   }
   insight.hidden=!previousReading.hidden;
   plot.hidden=!nums.length;
   reference.parentElement.hidden=average===null;
   if(!nums.length){
    reading.textContent=picked.statusLabel||'Keine Messung';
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
    b.textContent=!ok?'–':key==='sleep'?Math.floor(Math.round(v*60)/60)+':'+String(Math.round(v*60)%60).padStart(2,'0'):Math.round(v).toString();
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
   b.onclick=()=>{
    const prev=picked;
    picked=rows.find(current=>current.dataset.measure===row.dataset.measure);
    paintWeek();
    if(returnMeasure&&picked!==prev)sheet.scrollTop=0;
   };choices.append(b);
  }
  for(let i=0;i<7;i++){
   const b=document.createElement('button');b.type='button';b.onclick=e=>chooseDay(i,e);plot.append(b);
  }
  const method=document.createElement('details');method.className='hz-guide';
  method.innerHTML='<summary>Wie entsteht dein Vergleich?</summary><p></p><p></p><dl class="hz-basis-days"></dl><p class="hz-evidence"></p><p>Für die gemeinsame Ansicht brauchen wir vier frühere Tage mit Schlaf und Ruhepuls. Jeder Wert behält seine eigenen Vergleichstage. Die Überschrift hebt eine neue kürzeste Nacht oder einen neuen höchsten Ruhepuls hervor.</p><p>Fehlende Werte bleiben offen. Sauerstoffsättigung wird weder geschätzt noch für diesen Vergleich benötigt. Ein Gerätewechsel kann Messwerte verändern.</p>';
  const allowMetric=document.createElement('button');
  allowMetric.type='button';allowMetric.className='hz-grant-metric';allowMetric.hidden=true;
  allowMetric.onclick=()=>{
   if(!active()||!sheet.open||!picked.needsAccess||os!=='android'||allowMetric.disabled)return;
   const metric=picked.dataset.measure;
   allowMetric.disabled=true;
   sheet.addEventListener('close',()=>{
    allowMetric.disabled=false;
    if(active()&&sheet.isConnected&&!sheet.open)loadOverview(false,false,true,metric);
   },{once:true});
   sheet.close();
  };
  const previousReading=document.createElement('button');
  previousReading.type='button';previousReading.className='hz-previous-reading';previousReading.hidden=true;
  focus.append(strip,insight,previousReading,allowMetric);trends.before(focus,recovery,method);
  let analysisEntry=null;
  const analysis=document.createElement('button');
  analysis.type='button';analysis.className='hz-more-metric';
  analysis.textContent='Messwert im Detail ›';
  analysis.onclick=()=>{
   if(!active()||!sheet.open||!returnMeasure)return;
   const dial=Array.from(rings.querySelectorAll('.hz-rund')).find(el=>el.dataset.measure===picked.dataset.measure);
   if(!dial)return;
   analysisEntry={returnMeasure,overviewEntry,day:index,key:picked.dataset.measure,scroll:sheet.scrollTop};
   recovery.before(focus);
   returnMeasure=null;overviewEntry=null;
   delete sheet.dataset.metric;
   sheet.setAttribute('aria-label','Health · Deine Woche');
   sheet.querySelector('.hz-help-head strong').textContent='Health';
   rings.backFromAnalysis=toOverview;
   dial.openAnalysis();
   paintWeek();sheet.scrollTop=0;
  };
  focus.append(analysis);
  const all=document.createElement('details');
  all.className='hz-all-trends';all.innerHTML='<summary>Alle Werte vergleichen</summary>';
  trends.before(all);all.append(trends);
  let refreshing=false,revision=0;
  sheet.refreshToday=async(manual=false)=>{
   const ticket=revision;
   let timeout,expired=false;
   const allowed=()=>{
    if(manual)return true;
    try{return periodic.checked&&localStorage.getItem('sv-periodic:'+uid)==='1'}catch{return false}
   };
   const valid=()=>!expired&&ticket===revision&&sheet.isConnected&&sheet.open&&index===6&&active()&&
    !HZ.nativePaused&&allowed()&&!document.querySelector('dialog[open]:not(.hz-help-page):not(.fr696-view[data-health-origin]),#overlay.open')&&
    !rings.querySelector('.hz-ringinfo')&&(manual||!sheet.querySelector('details[open]'));
   if(refreshing||!valid())return;
   refreshing=true;
   const skipped=Symbol(),unavailable=Symbol(),updates=[];
   const deadline=new Promise((_,reject)=>{
    timeout=setTimeout(()=>{
     if(valid()){
      weekError.textContent='Wochenwerte nicht aktualisiert. Der letzte Stand bleibt sichtbar.';
      weekError.hidden=false;
     }
     expired=true;reject(Error('timeout'));
    },25000);
   });
   try{
    // Nur stille Lesevorgänge parallelisieren. Jeder Rückgabewert wird
    // separat auf Kontowechsel und entzogene Rechte geprüft.
    const values=await Promise.race([Promise.all(keys.map(key=>
     readWeek(key,valid,true,null,skipped,unavailable,true))),deadline]);
    if(!valid())return;
    for(const [i,key] of keys.entries()){
     const data=values[i],days=weekValues(key,data,skipped,unavailable);
     const issue=data===skipped?'permission':data===unavailable?'offline':!days?'period':null;
     updates.push({key,days:days||Array(7).fill(null),mixed:(key==='sleep'?data?.consistentOrigin!==true:data?.consistentOrigin===false)&&!!days?.some(Number.isFinite),issue,stages:data?.stages});
    }
    const ringFocus=rings.contains(document.activeElement)?document.activeElement.dataset.measure:null;
    const scroll=sheet.scrollTop;
    for(const item of updates){
     const {key,days,mixed,issue,stages}=item;
     const n=rows.findIndex(row=>row.dataset.measure===key);
     if(n<0)continue;
     const old=rows[n],fresh=addTrend(key,days,mixed,issue,stages);
     old.replaceWith(fresh);rows[n]=fresh;
     if(picked===old)picked=fresh;
     const comparison=comparisons.find(row=>row.key===key);
     if(comparison)Object.assign(comparison,{days,mixed,issue});
    }
    phaseDay=null;focus.querySelector('.hz-sleep-chart,.hz-phase-missing')?.remove();
    show(6);
    weekError.hidden=true;refreshed(updates,content);
    if(ringFocus)rings.querySelector('[data-measure="'+ringFocus+'"]')?.focus({preventScroll:true});
    sheet.scrollTop=scroll;
   }catch(error){
    if(error?.code==='HEALTH_ACCESS'&&sheet.isConnected){
     reset();
     if(!active())return;
     expand();connection('Erneut abrufen');
     const note=document.createElement('p');
     note.setAttribute('role','status');note.textContent=sampleAccessText(error);
     const retry=document.createElement('button');
     retry.type='button';retry.className='hz-extra-retry';retry.textContent='Erneut abrufen';
     retry.onclick=()=>{if(active()&&retry.isConnected){reset();open.click()}};
     summary.append(note,retry);
    }
   }finally{clearTimeout(timeout);refreshing=false}
  };
  sheet.stopPlot=()=>{
   revision++;
   startTouch=null;resize?.disconnect();stopSamples();
   if(direct&&sheet.contains(direct)){direct.stop();direct.open=false;direct.hidden=false;dock.after(direct);dock.remove()}
  };
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(sheet.open)paintWeek()}):null;
  content.append(...summary.querySelectorAll('.hz-baseline'),legend);
  summary.prepend(nav,rings,jump,launch,sheet);
  let restoreDetails;
  launch.onclick=()=>{
   if(!active()||!launch.isConnected||sheet.open)return;
   show(index);days.append(nav,rings,jump);
   const tips=summary.querySelector(':scope > .hz-sync-help');
   if(tips)content.append(tips);
   if(direct){direct.before(dock);samples.after(direct);direct.hidden=index!==6}
   restoreDetails=moveHealthDetails(loadWeek);
   trainingLink(sheet);sheet.showModal();sheet.scrollTop=0;paintWeek();getSamples();refreshLoad();resize?.observe(plot);
   if(returnMeasure){
    days.before(focus);
    choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
   }
  };
  function toOverview(){
   if(analysisEntry&&rings.querySelector('.hz-ringinfo')&&active()){
    const entry=analysisEntry;analysisEntry=null;
    returnMeasure=entry.returnMeasure;overviewEntry=entry.overviewEntry;
    picked=rows.find(row=>row.dataset.measure===entry.key)||picked;
    days.before(focus);
    show(entry.day);
    sheet.scrollTop=entry.scroll;
    (analysis.hidden?choices.querySelector('[aria-pressed=true]'):analysis)?.focus({preventScroll:true});
    return true;
   }
   if(!overviewEntry)return false;
   const {key,scroll}=overviewEntry;
   overviewEntry=null;returnMeasure=null;
   recovery.before(focus);
   delete sheet.dataset.metric;
   sheet.setAttribute('aria-label','Health · Deine Woche');
   sheet.querySelector('.hz-help-head strong').textContent='Health';
   paintWeek();sheet.scrollTop=scroll;
   rings.querySelector('[data-measure="'+key+'"]')?.focus({preventScroll:true});
   return true;
  }
  sheet.addEventListener('cancel',e=>{if(toOverview())e.preventDefault()});
  sheet.querySelector('button').onclick=()=>{if(!toOverview())sheet.close()};
  let returnLink=null;
  sheet.onclose=()=>{
   restoreDetails?.();sheet.stopPlot();
   if(!sheet.isConnected)return;
   launch.before(nav,rings,jump);
   // Der Tag in der Analyse ist unabhängig von der zuvor sichtbaren Startseite.
   const origin=returnMeasure;overviewEntry=null;analysisEntry=null;
   returnMeasure=null;
   if(Number.isInteger(returnDay)&&index!==returnDay)show(returnDay);
   returnDay=null;
   rings.querySelector('.hz-ringinfo')?.remove();
   rings.querySelectorAll('.hz-rund').forEach(dial=>{
    dial.setAttribute('aria-expanded','false');
    dial.setAttribute('aria-haspopup','dialog');
    if(origin===dial.dataset.measure)returnLink=dial;
   });
   if(origin)recovery.before(focus);
   delete sheet.dataset.metric;
   sheet.setAttribute('aria-label','Health · Deine Woche');
   sheet.querySelector('.hz-help-head strong').textContent='Health';
   phaseDay=null;
   focus.querySelector('.hz-sleep-chart,.hz-phase-missing')?.remove();
   const tips=content.querySelector(':scope > .hz-sync-help');
   if(tips){tips.open=false;summary.append(tips)}
   if(active())(returnLink?.isConnected?returnLink:launch).focus({preventScroll:true});
   returnLink=null;
  };
  show(6);
  open.children[1].textContent='Deine Werte';
  return (key,day,link)=>{
   const row=rows.find(item=>item.dataset.measure===key);
   if(!active()||!nav.isConnected||!Number.isFinite(row?.series[day]))return;
   if(sheet.open){picked=row;show(day);paintWeek();sheet.scrollTop=0;next.focus({preventScroll:true});return}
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
 function addTrend(key,days,mixed=false,issue=null,stages=null){
  const name=measures[key][0];
  const status={permission:['Zugriff','fehlt'],unsupported:['Update','nötig'],offline:['Abruf','offen'],period:['Zeit','prüfen']}[issue];
  const problem=issue==='permission'?name+' nicht freigegeben. Prüfe die Leserechte in Health Connect.':
   issue==='unsupported'?'Diese App-Version kann den Ruhepuls nicht abrufen. Prüfe im Store, ob ein Update verfügbar ist.':
   issue==='offline'?name+' konnte nicht abgerufen werden. Aktualisiere die Übersicht.':
   issue==='period'?'Der Zeitraum für '+name+' passt nicht zur angezeigten Woche.':null;
  const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b'),graph=document.createElement('span');
  const now=new Date(),latest=days[6],max=Math.max(...days.filter(Number.isFinite),0);
  const format=n=>!Number.isFinite(n)?'Keine Daten':key==='sleep'?Math.floor(Math.round(n*60)/60)+' h '+Math.round(n*60)%60+' min':n.toLocaleString('de-DE',{maximumFractionDigits:1})+' '+measures[key][1];
  if(key==='sleep'&&!mixed)row.phasesFor=i=>{
   const date=new Date(now);date.setDate(date.getDate()+i-6);
   return Number.isFinite(days[i])?hzSleepPhases(stages,date,days[i]):null;
  };
  row.dial=i=>{
   const n=days[i],ok=Number.isFinite(n),minutes=Math.round(n*60);
   const v=!ok?'·':key==='sleep'?Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0'):n.toLocaleString('de-DE',{maximumFractionDigits:key==='rest'?1:0});
   const date=new Date(now);date.setDate(date.getDate()+i-6);
   const ring=(label,value,unit,fraction,color,details)=>{
    const history=mixed||i<1?null:days.slice(0,i+1).map((value,j)=>{
     const day=new Date(now);day.setDate(day.getDate()+j-6);
     return {value,reading:format(value),
