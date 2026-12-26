      phases:key==='sleep'&&Number.isFinite(value)&&Array.isArray(stages)?()=>hzSleepPhases(stages,day,value):null,
      weekday:day.toLocaleDateString('de-DE',{weekday:'short'}).replace('.',''),
      date:day.toLocaleDateString('de-DE',{day:'numeric',month:'long'})};
    });
    return hzRing(label,value,unit,fraction,color,{...details,history,formatStat:format,
     context:()=>{
      const values={};
      for(const row of summary.querySelectorAll('.hz-series')){
       if(!row.mixed&&row.series)values[row.dataset.measure]=row.series.slice(0,i+1).map(n=>Number.isFinite(n)&&row.dataset.measure==='sleep'?n*60:n);
      }
      const tags=Array.from({length:i+1},(_,j)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+j-i,12).toLocaleDateString('sv-SE'));
      return ringContext(key,values,tags);
     },phases:key==='sleep'&&ok&&!mixed?hzSleepPhases(stages,date,n):null});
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
    return restRing(ring,n,v,prior,source,format);
   }
   return ring(measures[key][0],v,!ok?'fehlt':key==='sleep'?' h':measures[key][1],standalone?null:ok&&peak>0?n/peak:0,outside?'#ff9787':{sleep:'#a4baff',rest:'#a1edb4',energy:'#54caff'}[key],{source,calc,meaning:outside?meaning+' Koralle markiert kürzeren Schlaf oder höheren Ruhepuls als an allen früheren Messtagen dieser Ansicht.':meaning});
  };
  row.className='hz-series';row.dataset.measure=key;row.problem=problem;row.needsAccess=issue==='permission';row.mixed=mixed;row.series=days;row.format=format;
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
  row.append(label,value,mean,graph);summary.append(row);row.showDay(6);return row;
 }
 const expand=()=>{
  open.setAttribute('aria-expanded','true');open.children[1].textContent='Heute';
  open.lastChild.textContent='Werte ausblenden';
 };
 const passiveIOS=os==='ios'&&typeof api.refreshOverview==='function'&&
  cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='refreshOverview'));
 const canResume=os==='android'||passiveIOS;
 open.onclick=()=>loadOverview(false);
 function weekValues(key,data,skipped,unavailable){
  if(data===skipped||data===unavailable)return null;
  if(key==='sleep')return fwSchlafTage(data);
  return fwAktuelleWoche(data)?Array.from(data.days,n=>fwTageszahl(key,n)):null;
 }
 function readWeek(key,valid,passive,requestMetric,skipped,unavailableValue){
    return fwGeraeteLesen(uid,valid,async()=>{
     const opts=os==='android'&&requestMetric!==key?{account:uid,grantedOnly:true,passive:!!passive}:{account:uid};
     try{
      if(passive&&passiveIOS)return await api.refreshOverview({...opts,metric:key,includeStages:key==='sleep'});
      return await (key==='rest'?api.restingWeek(opts):api.fitnessWeek({...opts,metric:key,includeStages:key==='sleep'}));
     }
     catch(err){
      if(os==='android'&&!err?.code&&err?.message==='NotGrantedForOverview')return skipped;
      const sleepError=os==='ios'&&key==='sleep'&&err?.message==='Schlafdaten nicht verfügbar';
      if(key==='rest'&&err?.code==='UNIMPLEMENTED')return unavailableValue;
      if(!err?.code&&(err?.message==='Unavailable'||sleepError))return unavailableValue;
      throw err;
     }
    },key);
 }
 async function loadOverview(passive,renew=false,reconnecting=false,requestMetric=null){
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
    const data=await readWeek(key,valid,passive,requestMetric,skipped,unavailableValue);
    if(data===unavailableValue)unavailable.push(measures[key][0]);
    if(!valid()||Date.now()>=end)return;
    const days=weekValues(key,data,skipped,unavailableValue);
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
    if(key==='energy'&&!keys.includes('rest'))addTrend('rest',Array(7).fill(null),false,'unsupported');
    addTrend(key,days||Array(7).fill(null),mixed,issue,key==='sleep'?data?.stages:null);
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
  if(requestMetric&&valid())summary.querySelector('.hz-rund[data-measure="'+requestMetric+'"]')?.click();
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
  relay.start();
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
  relay.start();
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
  if(!silent)(single?extra:read).after(out);
  read.setAttribute('aria-pressed','true');out.textContent=name+' wird geladen';
  const waiting=setTimeout(()=>{
   if(!valid())return;
   reset();out.textContent='Keine Antwort vom Gerät. Tippe erneut auf '+name+'.';
  },30000);
  cancel=()=>clearTimeout(waiting);
  try{
   const data=await fwGeraeteLesen(uid,valid,()=>key==='nutrition'&&os==='ios'?api.nutritionWeek({account:uid}):silent?api.refreshSleep({account:uid,includeStages:true}):key==='rest'?api.restingWeek({account:uid}):api.fitnessWeek({account:uid,metric:key,...(key==='pulse'&&(os==='android'||os==='ios')?{recentSample:true}:{}),...(single?{daily:true}:{})}),key);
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
    if(silent){expand();addTrend('sleep',days,data.consistentOrigin===false,null,data.stages)}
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
function hzSleepPhases(stages,date,hours){
 if(!Array.isArray(stages)||!stages.length||stages.length>4096||!Number.isFinite(hours)||!(hours>0))return null;
 const noon=new Date(date);noon.setHours(12,0,0,0);
 const end=Math.min(+noon,Date.now());noon.setDate(noon.getDate()-1);
 const parts=[];
 for(const raw of stages){
  if(!Array.isArray(raw))continue;
  const [kind,a,b]=raw;
  if(!['rem','deep','light','awake'].includes(kind)||!Number.isSafeInteger(a)||!Number.isSafeInteger(b))continue;
  const start=Math.max(+noon,a),stop=Math.min(end,b);
  if(stop>start)parts.push({kind,start,stop});
 }
 const merged=[];
 for(const part of parts.sort((a,b)=>a.start-b.start)){
  const prev=merged.at(-1);
  if(prev&&part.start<=prev.stop&&prev.kind===part.kind)prev.stop=Math.max(prev.stop,part.stop);
  else if(prev&&part.start<prev.stop)return null;
  else merged.push(part);
 }
 const totals={};let sleep=0,wakes=0;
 for(const [i,p] of merged.entries()){
  const duration=p.stop-p.start;
  totals[p.kind]=(totals[p.kind]||0)+duration;
  if(p.kind!=='awake')sleep+=duration;
  else if(merged[i-1]?.stop===p.start&&merged[i+1]?.start===p.stop)wakes++;
 }
 if(!sleep||sleep>hours*3600000+60000)return null;
 return {merged,totals,wakes,sleep,reported:hours*3600000};
}
function hzNightControl(track,merged,first,last,time,duration){
 if(!merged.length||!(last>first))return;
 const control=document.createElement('input'),output=document.createElement('output');
 const names={deep:'Tiefschlaf',rem:'REM',light:'Leichtschlaf',awake:'Wach'};
 track.setAttribute('data-hz-scrub','');
 control.className='hz-night-control';
 control.type='range';control.min='0';control.step='1';
 // Gleichmäßige Zeitachse auch bei sekundenkurzen Phasen. Tastatur stoppt an jeder Grenze.
 const borders=[...new Set(merged.flatMap(p=>[p.start-first,p.stop-first]))].sort((a,b)=>a-b);
 const unit=borders.every(t=>t%60000===0)?60000:1;
 control.max=String((last-first)/unit);
 if(unit===1)control.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const dir=['ArrowRight','ArrowUp'].includes(e.key)?1:['ArrowLeft','ArrowDown'].includes(e.key)?-1:0;
  if(!dir)return;
  e.preventDefault();e.stopPropagation();
  const here=Number(control.value),minute=here+dir*60000;
  const next=dir>0?borders.find(t=>t>here):borders.slice().reverse().find(t=>t<here);
  if(next==null)return;
  control.value=String(dir>0?Math.min(next,minute):Math.max(next,minute));
  control.dispatchEvent(new Event('input',{bubbles:true}));
 });
 control.value='0';
 control.setAttribute('aria-label','Zeitpunkt im Schlafverlauf');
 output.className='hz-night-output';
 // Den Wert meldet der native Regler bereits, nicht bei jedem Schritt doppelt vorlesen.
 output.setAttribute('aria-live','off');
 function show(){
  const at=Math.min(last,first+Number(control.value)*unit);
  // Halb offene Intervalle. Der rechte Rand gehört noch zum letzten Abschnitt.
  const next=at===last?merged.length-1:merged.findIndex(p=>p.stop>at);
  const phase=merged[next];
  if(!phase)return;
  const gap=at<phase.start;
  const from=gap?(merged[next-1]?.stop??first):phase.start,to=gap?phase.start:phase.stop;
  const precise=to-from<60000;
  const text=time(at,precise)+' · '+(gap?'Phase fehlt':names[phase.kind]||'Phase fehlt')+' · '+time(from,from%60000!==0)+' bis '+time(to,to%60000!==0)+' · '+duration(to-from);
  track.style.setProperty('--pos',100*control.value/control.max+'%');
  output.textContent=text;
  control.setAttribute('aria-valuetext',text);
 }
 control.addEventListener('input',show);
 track.append(control,output);show();
}

function hzSleepChart({merged,totals,wakes,sleep,reported}){
 const section=document.createElement('section');
 section.className='hz-sleep-chart';
 const first=merged[0].start,last=merged.at(-1).stop;
 const gap=last-first-Object.values(totals).reduce((sum,ms)=>sum+ms,0);
 const duration=ms=>{
  if(ms<60000)return '<1 min';
  const minutes=Math.round(ms/60000);
  if(minutes<60)return minutes+' min';
  return Math.floor(minutes/60)+' h'+(minutes%60?' '+minutes%60+' min':'');
 };
 // Bei der Zeitumstellung kann dieselbe Ortszeit zweimal vorkommen.
 const offsetChange=new Date(first).getTimezoneOffset()!==new Date(last).getTimezoneOffset();
 const clockFormat=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',...(offsetChange?{timeZoneName:'short'}:{})});
 const shortFormat=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit',...(offsetChange?{timeZoneName:'short'}:{})});
 const time=(at,seconds=false)=>(seconds?shortFormat:clockFormat).format(at);
 const head=document.createElement('h3');
 const range=document.createElement('span');range.className='hz-night-hours';
 range.textContent=time(first)+' – '+time(last);
 const total=document.createElement('strong');
 total.textContent=duration(Number.isFinite(reported)&&reported>0?reported:sleep);
 const nightDate=document.createElement('span');nightDate.className='hz-night-day';
 const dateFormat=new Intl.DateTimeFormat('de-DE',{day:'numeric',month:'long'});
 nightDate.textContent=new Date(first).toDateString()===new Date(last).toDateString()
  ?dateFormat.format(first):(dateFormat.formatRange?.(first,last)??(dateFormat.format(first)+' – '+dateFormat.format(last)));
 head.append(nightDate,'Schlafphasen',total,range);section.append(head);
 // Gesamtschlaf und Zeitspanne sind verschieden. Lücken können auch Wachzeit sein.
 const complete=Number.isFinite(reported)&&Math.abs(reported-sleep)<60000;
 if(Number.isFinite(reported)&&reported-sleep>=60000){
  const coverage=document.createElement('p');
  coverage.className='hz-stage-coverage';
  coverage.textContent='Phasen für '+duration(sleep)+' von '+duration(reported)+' Schlaf';
  section.append(coverage);
 }
 const stages=[['awake','Wach','#ffb286'],['rem','REM','#68e1de'],['light','Leicht / Kern','#7caaff'],['deep','Tief','#ae90ff']];
 const plot=document.createElement('div'),legend=document.createElement('div');
 plot.className='hz-plot';legend.className='hz-legend';
 section.append(plot);
 const x=t=>(t-first)*100/(last-first)+'%';
 let prev;
 for(const p of merged){
  const level=stages.findIndex(a=>a[0]===p.kind);
  const [,name,color]=stages[level],bar=document.createElement('i');
  if(prev&&prev.stop<p.start){
   const missing=document.createElement('span');
   missing.className='hz-night-gap';missing.setAttribute('aria-hidden','true');
   missing.style.left=x(prev.stop);missing.style.width=(p.start-prev.stop)*100/(last-first)+'%';
   plot.append(missing);
  }
  if(prev&&prev.stop===p.start){
   const join=document.createElement('em');
   Object.assign(join.style,{left:x(p.start),top:(12.5+25*Math.min(prev.level,level))+'%',height:25*Math.abs(prev.level-level)+'%',background:'linear-gradient('+(prev.level<level?'180':'0')+'deg,'+prev.color+','+color+')'});
   plot.append(join);
  }
  Object.assign(bar.style,{left:x(p.start),width:(p.stop-p.start)*100/(last-first)+'%',top:(12.5+25*level)+'%',background:color});
  bar.title=name+' · '+time(p.start,p.start%60000!==0)+' bis '+time(p.stop,p.stop%60000!==0);plot.append(bar);
  prev={stop:p.stop,level,color};
 }
 hzNightControl(plot,merged,first,last,time,duration);
 // Ganze Prozentwerte mit größtem Rest, damit die drei Schlafanteile zusammen 100 ergeben.
 const shares=stages.filter(([k])=>k!=='awake'&&totals[k]).map(([k])=>{
  const exact=100*totals[k]/sleep;
  return {k,percent:Math.floor(exact),rest:exact%1};
 }).sort((a,b)=>b.rest-a.rest);
 const missing=100-shares.reduce((sum,x)=>sum+x.percent,0);
 shares.slice(0,missing).forEach(x=>x.percent++);
 for(const [kind,name,color] of stages){
  if(!totals[kind])continue;
  const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');
  row.style.setProperty('--tone',color);
  label.textContent=name;
  value.textContent=duration(totals[kind]);
  if(complete&&kind!=='awake'){
   const share=document.createElement('span'),percent=shares.find(x=>x.k===kind).percent;
   share.className='hz-stage-share';
   share.textContent=(percent===0?'<1':percent===100&&totals[kind]<sleep?'>99':percent)+' %';
   share.setAttribute('aria-label',share.textContent+' der Schlafzeit');
   value.append(share);
  }
  row.append(label,value);legend.append(row);
 }
 if(last-first>=120000&&!offsetChange){
  const axis=document.createElement('footer');
  axis.className='hz-night-axis';axis.setAttribute('aria-hidden','true');
  for(const at of [first,(first+last)/2,last]){
   const tick=document.createElement('time');tick.textContent=time(at);axis.append(tick);
  }
  section.append(axis);
 }
 section.append(legend);
 const note=document.createElement('small');
 note.textContent=(wakes?wakes+(wakes===1?' Wachphase':' Wachphasen')+' zwischen Schlafphasen · ':'')+'Tracker-Schätzung'+(gap>0?' · '+duration(gap)+' ohne Phasendaten':'');
 const source=document.createElement('span');
 source.textContent='Tracker-Schätzung';
 const [before,after]=note.textContent.split(source.textContent);
 note.replaceChildren(before,source,after);
 section.append(note);
 const list=document.createElement('details'),label=document.createElement('summary');
 list.className='hz-night-list';label.textContent='Verlauf der Nacht';list.append(label);
 list.ontoggle=()=>{
  if(!list.open||list.childElementCount>1)return;
  const names={deep:'Tiefschlaf',rem:'REM',light:'Leichtschlaf',awake:'Wach'};
  const rows=document.createElement('ol');
  function add(a,b,text){
   const row=document.createElement('li'),clock=document.createElement('time'),span=document.createElement('span');
   clock.textContent=time(a,a%60000!==0)+' bis '+time(b,b%60000!==0);span.textContent=text+' · '+duration(b-a);
   row.append(clock,span);rows.append(row);
  }
  let end=first;
  for(const phase of merged){
   if(phase.start>end)add(end,phase.start,'Phase fehlt');
   add(phase.start,phase.stop,names[phase.kind]);end=phase.stop;
  }
  list.append(rows);
 };
 section.append(list);return section;
}
function hzRing(label,value,unit,fraction,color,details){
 const dial=document.createElement('button'),c=document.createElement('canvas');
 const missing=value==='·'&&unit==='fehlt';
 if(missing){dial.dataset.missing='';if(!color)color='#a8b7b6'}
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
 const animate=(fraction>0||details?.delta)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let startTime;
 const frame=t=>{
  if(!dial.isConnected){draw(1);return;}
  if(startTime===undefined){
   const slot=Math.max(0,Array.from(dial.parentElement.children).indexOf(dial));
   startTime=t+Math.min(slot,2)*160;
  }
  const x=Math.min(1,Math.max(0,(t-startTime)/820));
  if(x>0)draw(1-(1-x)**3);
  if(x<1)requestAnimationFrame(frame);
 };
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
  dismiss.onclick=()=>{dial.click();dial.focus({preventScroll:true})};
  panel.append(source,title);
  if(details?.phases)panel.append(hzSleepChart(details.phases));
  const context=details?.context?.();
  if(context)panel.append(context);
  const history=details?.history;
  if(history?.some(day=>Number.isFinite(day.value))){
   const graph=document.createElement('ol');
   const detail=document.createElement('output');
   detail.className='hz-ringtag';detail.setAttribute('aria-live','polite');
   graph.className='hz-ringverlauf';graph.setAttribute('aria-label','Messwerte bis zum ausgewählten Tag');
   const peak=Math.max(1,...history.map(day=>Number.isFinite(day.value)?day.value:0));
   for(const day of history){
    const column=document.createElement('li'),bar=document.createElement('i'),dayLabel=document.createElement('span');
    column.setAttribute('aria-label',day.date+' · '+day.reading);
    dayLabel.textContent=day.weekday;
    if(Number.isFinite(day.value))bar.style.setProperty('--wert',Math.max(0,day.value)/peak);
    else column.className='hz-luecke';
    const choose=document.createElement('button');
    choose.type='button';choose.setAttribute('aria-label',day.date+' · '+day.reading);
    choose.setAttribute('aria-pressed','false');
    choose.onclick=()=>{
     graph.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===choose)));
     detail.textContent='Vergleich · '+day.date+' · '+day.reading;
     if(details?.phases||day.phases||panel.querySelector('.hz-sleep-chart')){
      panel.querySelector('.hz-sleep-chart')?.remove();
      const phases=day===history.at(-1)?details.phases:day.phases?.();
      if(phases){
       const chart=hzSleepChart(phases);
       if(day===history.at(-1))title.after(chart);else detail.after(chart);
      }else if(Number.isFinite(day.value))detail.textContent+=' · Keine Phasendaten';
     }
    };
    choose.append(bar,dayLabel);column.append(choose);graph.append(column);
   }
   panel.append(graph,detail);
   const observed=history.map(day=>day.value).filter(Number.isFinite);
   if(observed.length>=2&&details.formatStat){
    const stats=document.createElement('dl');
    stats.className='hz-ring-stats';
    for(const [name,n] of [['Schnitt',observed.reduce((a,b)=>a+b,0)/observed.length],['Min.',Math.min(...observed)],['Max.',Math.max(...observed)]]){
     const item=document.createElement('div'),term=document.createElement('dt'),result=document.createElement('dd');
     term.textContent=name;result.textContent=details.formatStat(n);item.append(term,result);stats.append(item);
    }
    panel.append(stats);
   }
  }
  panel.append(calc,meaning,dismiss);
  let start;
  const tabs=Array.from(group.querySelectorAll('.hz-rund')),pos=tabs.indexOf(dial);
  const hints=hzRing.hints??=new WeakMap(),account=typeof SVU!=='undefined'&&SVU||document;
  const hint=document.createElement('small');
  hint.textContent=pos===tabs.length-1?'Nach rechts wischen →':'← Nach links wischen';
  hint.className='hz-wischhilfe';
  // Nur die Bedienhilfe merken, ohne Messwerte oder Zeitstempel.
  const key=account.id?'sv-ring-hint-v1:'+account.id:null;
  const remember=count=>{
   hints.set(account,count);
   if(key)try{localStorage.setItem(key,String(count))}catch{}
  };
  if(tabs.length>1){
   let count=hints.get(account)||0;
   if(key)try{
    const saved=localStorage.getItem(key);
    if(saved==='1'||saved==='2')count=Math.max(count,Number(saved));
   }catch{}
   if(count<2){panel.append(hint);remember(count+1);setTimeout(()=>{hint.style.visibility='hidden'},3200)}
  }
  const move=(step,touch)=>{
   const next=tabs[pos+step];
   if(!next||!panel.isConnected)return;
   if(touch)remember(2);
   next.click();
   const target=group.querySelector('.hz-ringinfo');
   if(target&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    target.animate?.([{opacity:.55,transform:'translateX('+step*24+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
  };
  panel.addEventListener('touchstart',e=>{
   start=!e.target.closest?.('[data-hz-scrub]')&&e.touches.length===1&&e.touches[0].clientX>22&&e.touches[0].clientX<innerWidth-22?e.touches[0]:null;
  },{passive:true});
  panel.addEventListener('touchcancel',()=>{start=null});
  panel.addEventListener('touchend',e=>{
   const from=start;start=null;
   if(!from||e.touches.length||!e.changedTouches.length)return;
   const to=e.changedTouches[0],dx=to.clientX-from.clientX,dy=to.clientY-from.clientY;
   if(to.identifier!==from.identifier||Math.abs(dx)<48||Math.abs(dx)<1.6*Math.abs(dy))return;
   if(e.cancelable)e.preventDefault();
   e.stopPropagation();
   move(dx<0?1:-1,true);
  },{passive:false});
  panel.onkeydown=e=>{
   if(e.key==='Escape'){e.stopPropagation();dismiss.click()}
   if(e.defaultPrevented||e.target.closest?.('[data-hz-scrub]'))return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1,false)}
  };
  panel.tabIndex=-1;panel.setAttribute('aria-label',label+' · '+reading);
  dial.setAttribute('aria-expanded','true');group.append(panel);panel.focus({preventScroll:true});
  panel.scrollIntoView({block:'nearest'});
 };
 return dial;
}
function hzWerteBeispiel(){
 const card=document.createElement('section');
 card.className='hz-muster';
 card.innerHTML='<aside></aside><div class="hz-ringe"></div>';
 for(const [label,color] of [['Schlaf','#a4baff'],['Erholung','#a1edb4'],['Belastung','#54caff']]){
  card.lastElementChild.append(hzRing(label,'·','fehlt',null,color));
 }
 const connect=document.createElement('button');
 connect.type='button';connect.textContent='Jetzt freischalten';connect.dataset.activate='';connect.className='hz-connect';
 card.querySelector('aside').append(connect);
 const info=document.createElement('small');info.hidden=true;
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 connect.setAttribute('aria-expanded','false');
 info.textContent=mobile?'Du nutzt die Webversion. Auch vom Startbildschirm aus kann sie keine Gesundheitsdaten lesen. Öffne die installierte SVBSC-App mit Gerätezugriff und wähle Gesundheit.':'Die Webversion hat keinen Zugriff auf Apple Health oder Health Connect. Dafür brauchst du die installierte SVBSC-App mit Gerätezugriff.';
 connect.onclick=()=>{info.hidden=!info.hidden;connect.setAttribute('aria-expanded',String(!info.hidden))};
 card.append(info);
 return card;
}
function hzSchlafzeit(now,clock,minutes,buffer){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)||!Number.isInteger(minutes)||minutes<60||minutes>900||
    !Number.isInteger(buffer)||buffer<0||buffer>120)return null;
 const [h,m]=clock.split(':').map(Number);
 const next=h*60+m<=now.getHours()*60+now.getMinutes()?1:0;
 const wake=new Date(now.getFullYear(),now.getMonth(),now.getDate()+next,h,m);
 if(wake.getHours()!==h||wake.getMinutes()!==m)return {gap:true};
 const second=new Date(+wake+3600000);
 if(second.getHours()===h&&second.getMinutes()===m)return {ambiguous:true};
 const bed=new Date(+wake-(minutes+buffer)*60000);
 return {bed,wake,remaining:Math.ceil((bed-now)/60000),shift:bed.getTimezoneOffset()!==wake.getTimezoneOffset()};
}
function hzPlanPruefen(p){
 return p&&typeof p.wake==='string'&&Number.isInteger(p.goal)&&p.goal>=300&&p.goal<=720&&p.goal%15===0&&
  hzSchlafzeit(new Date(),p.wake,p.goal,p.buffer);
}
function hzSchlafplan(sleep,changed,archiveMinutes){
 const section=document.createElement('details');
 section.className='hz-sleep-plan';
 section.innerHTML='<summary>Schlaf planen</summary><div>'+
  '<label>Aufstehen<input type="time" value="07:00" required></label>'+
  '<label>Schlafziel<select></select></label>'+
  '<label>Zeit zum Einschlafen<input type="number" inputmode="numeric" min="0" max="120" value="15" required aria-label="Einschlafzeit in Minuten"><small>Minuten</small></label>'+
  '<output aria-live="polite"></output><small>Der Plan stellt keinen Wecker.</small></div>';
 const [wake,goal,buffer]=section.querySelectorAll('input,select'),out=section.querySelector('output');
 for(let n=300;n<=720;n+=15)goal.add(new Option(Math.floor(n/60)+' h '+(n%60? n%60+' min':''),String(n),n===480,n===480));
 const nativeDays=sleep&&!sleep.mixed&&!sleep.issue?sleep.days.slice(0,6).filter(n=>Number.isFinite(n)&&n>0).map(n=>Math.round(n*60)):[];
 const comparison=document.createElement('small');
 comparison.className='hz-sleep-target';

 const time=d=>d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 function refreshComparison(){
  const days=archiveMinutes?archiveMinutes().filter(n=>Number.isFinite(n)&&n>0):nativeDays;
  if(!days.length){comparison.textContent='';comparison.remove();return}
  const count=days.filter(minutes=>minutes>=Number(goal.value)).length;
  const text='Letzte 6 Nächte · Ziel an '+count+' von '+days.length+' Tagen mit Messung erreicht.';
  if(comparison.textContent!==text)comparison.textContent=text;
  if(!comparison.parentElement)out.after(comparison);
 }
 section.refreshComparison=refreshComparison;
 refreshComparison();
 function update(){
  refreshComparison();
  const now=new Date(),plan=hzSchlafzeit(now,wake.value,Number(goal.value),buffer.valueAsNumber);
  if(!plan){out.textContent='Wähle eine Uhrzeit und 0 bis 120 Minuten zum Einschlafen.';return}
  if(plan.gap||plan.ambiguous){out.textContent=plan.gap?'Diese Uhrzeit entfällt bei der Zeitumstellung. Wähle eine andere Zeit.':'Diese Uhrzeit gibt es bei der Zeitumstellung zweimal. Wähle eine eindeutige Zeit.';return}
  const {bed,remaining,shift,wake:alarm}=plan;
  const day=bed.toDateString()===now.toDateString()?'Heute':bed<now?'Gestern':'Morgen';
  const rest=remaining<0?'Deine geplante Bettzeit ist schon vorbei.':remaining===0?'Jetzt ist deine geplante Bettzeit.':
   'Noch '+(remaining>=60?Math.floor(remaining/60)+' h ':'')+(remaining%60?remaining%60+' min':'')+' bis dahin.';
  out.innerHTML='<span></span><strong></strong><small></small>';
  out.firstChild.textContent=day+' ins Bett';
  out.children[1].textContent=time(bed);
  out.lastChild.textContent=rest.replace('  ',' ')+' Aufstehen am '+alarm.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})+' um '+time(alarm)+' Uhr.'+(shift?' Die Zeitumstellung ist berücksichtigt.':'');
 }
 const owner=SVU?.id,key='sv-sleep-plan-v1:'+owner;
 const allowed=()=>owner&&owner===SVU?.id&&owner===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut;
 const actions=document.createElement('div');
 actions.className='hz-plan-actions';
 actions.innerHTML='<button type="button">Auf diesem Gerät merken</button><button type="button" hidden>Gespeicherten Plan löschen</button><small role="status"></small>';
 const [save,remove,status]=actions.children;
 if(allowed()){
  section.querySelector('div').append(actions);
  try{
   const stored=localStorage.getItem(key);
   remove.hidden=stored===null;
   const p=JSON.parse(stored);
   if(hzPlanPruefen(p)){
    wake.value=p.wake;goal.value=String(p.goal);buffer.value=String(p.buffer);
    save.textContent='Plan aktualisieren';
   }
  }catch{}
 }
 save.onclick=()=>{
  if(!allowed()||!section.isConnected)return;
  const p={wake:wake.value,goal:Number(goal.value),buffer:buffer.valueAsNumber};
  const valid=hzPlanPruefen(p);
  if(!valid||valid.gap||valid.ambiguous){update();return}
  try{
   localStorage.setItem(key,JSON.stringify(p));
   save.textContent='Plan aktualisieren';remove.hidden=false;status.textContent='Auf diesem Gerät gespeichert.';
  }catch{status.textContent='Speichern ist auf diesem Gerät gerade nicht möglich.';return}
  changed?.();
 };
 remove.onclick=()=>{
  if(!allowed()||!section.isConnected)return;
  try{
   localStorage.removeItem(key);remove.hidden=true;save.textContent='Auf diesem Gerät merken';
   status.textContent='Gespeicherter Plan gelöscht.';save.focus();
  }catch{status.textContent='Löschen ist gerade nicht möglich.';return}
  changed?.();
 };
 let timer;
 section.oninput=()=>{status.textContent='';update()};
 section.ontoggle=()=>{
  clearInterval(timer);
  if(!section.open)return;
  update();
  timer=setInterval(()=>{if(!section.isConnected||!section.open){clearInterval(timer);return}update()},60000);
 };
 return section;
}
// Health Canada, Dietary Reference Intakes, EER at 18 and 19+, kcal/day including usual activity.
function hzEnergiebedarf(cm,kg,age,formula,activity){
 if(!Number.isInteger(age)||age<18||age>110||!Number.isFinite(cm)||!Number.isFinite(kg)||
    cm<100||cm>250||kg<30||kg>300||!Number.isInteger(activity)||activity<0||activity>3||
    !['m','w'].includes(formula))return null;
 // Health Canada uses a separate 14 to <19 equation with a 20 kcal growth term.
 if(age===18){
  const at18={
   m:[[-447.51,13.01,13.15],[19.12,8.62,20.28],[-388.19,12.66,20.46],[-671.75,15.38,23.25]],
   w:[[55.59,8.43,17.07],[-297.54,12.77,14.73],[-189.55,11.74,18.34],[-709.59,18.22,14.25]]
  };
  const [base,h,w]=at18[formula][activity];
  return Math.round((base+(formula==='m'?3.68:-22.25)*age+h*cm+w*kg+20)/50)*50;
 }
 const equations={
  m:[[753.07,10.83,6.50,14.10],[581.47,10.83,8.30,14.94],[1004.82,10.83,6.52,15.91],[-517.88,10.83,15.61,19.11]],
  w:[[584.90,7.01,5.72,11.71],[575.77,7.01,6.60,12.14],[710.25,7.01,6.54,12.34],[511.83,7.01,9.07,12.56]]
