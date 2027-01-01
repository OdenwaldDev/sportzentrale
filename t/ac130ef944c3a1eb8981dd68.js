      phases:key==='sleep'&&Number.isFinite(value)&&Array.isArray(stages)?()=>hzSleepPhases(stages,day,value):null,
      weekday:day.toLocaleDateString('de-DE',{weekday:'short'}).replace('.',''),
      date:day.toLocaleDateString('de-DE',{day:'numeric',month:'long'})};
    });
    return hzRing(label,value,unit,fraction,color,{...details,history,ringIntro,formatStat:format,status,
     context:()=>{
      const values={};
      for(const row of summary.querySelectorAll('.hz-series')){
       if(!row.mixed&&row.series)values[row.dataset.measure]=row.series.slice(0,i+1).map(n=>Number.isFinite(n)&&row.dataset.measure==='sleep'?n*60:n);
      }
      const tags=Array.from({length:i+1},(_,j)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+j-i,12).toLocaleDateString('sv-SE'));
      return ringContext(key,values,tags);
     },sleepHours:key==='sleep'&&ok?n:null,sleepMeasured:key==='sleep'&&ok&&n>0,phases:key==='sleep'&&ok&&!mixed?hzSleepPhases(stages,date,n):null});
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
  row.className='hz-series';row.dataset.measure=key;row.problem=problem;row.statusLabel=status?.join(' ');row.needsAccess=issue==='permission';row.mixed=mixed;row.series=days;row.format=format;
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
 function readWeek(key,valid,passive,requestMetric,skipped,unavailableValue,parallel=false){
    return fwGeraeteLesen(uid,valid,async()=>{
     const opts=os==='android'&&requestMetric!==key?{account:uid,grantedOnly:true,passive:!!passive}:{account:uid};
     let timer;
     try{
      const read=passive&&passiveIOS?api.refreshOverview({...opts,metric:key,includeStages:key==='sleep'}):
       key==='rest'?api.restingWeek(opts):api.fitnessWeek({...opts,metric:key,includeStages:key==='sleep'});
      if(!parallel)return await read;
      // Eine hängende Geräteabfrage darf die anderen Werte nicht blockieren.
      // Das Zeitlimit liegt innerhalb der beidseitigen Kontoprüfung.
      return await Promise.race([read,new Promise(resolve=>{timer=setTimeout(()=>resolve(unavailableValue),10000)})]);
     }
     catch(err){
      if(os==='android'&&!err?.code&&err?.message==='NotGrantedForOverview')return skipped;
      const sleepError=os==='ios'&&key==='sleep'&&err?.message==='Schlafdaten nicht verfügbar';
      if(key==='rest'&&err?.code==='UNIMPLEMENTED')return unavailableValue;
      if(!err?.code&&(err?.message==='Unavailable'||sleepError))return unavailableValue;
      throw err;
     }
     finally{clearTimeout(timer)}
    },key,parallel);
 }
 function readBatch(valid,skipped,unavailable){
  return Promise.all(keys.map(key=>
   readWeek(key,valid,true,null,skipped,unavailable,true).then(data=>[key,data],
    error=>{throw {key,error}}))).then(entries=>new Map(entries));
 }
 async function loadOverview(passive,renew=false,reconnecting=false,requestMetric=null){
  if(passive&&HZ.nativePaused)return;
  const skipped=Symbol(),unavailableValue=Symbol();
  const parallel=passive&&canResume&&!requestMetric;
  let prepared,failed;
  // Die bisherige Ansicht bleibt nur innerhalb ihres Messfensters sichtbar.
  // Erst bei vollständiger Antwort ersetzen, bei Rechteverlust sofort leeren.
  if(renew&&parallel&&summary.querySelector('.hz-date')){
   if(pendingAuto)return;
   const ticket=seq;
   pendingAuto='periodic';
   const current=()=>ticket===seq&&active()&&!HZ.nativePaused&&periodic.checked;
   let timer;
   try{
    prepared=await Promise.race([readBatch(current,skipped,unavailableValue),
     new Promise((_,reject)=>{timer=setTimeout(()=>reject({key:keys[0],error:Error('Unavailable')}),25000)})]);
   }catch(error){failed=error}
   finally{clearTimeout(timer)}
   if(ticket!==seq)return;
   pendingAuto=null;
   if(!current()){reset();return}
   try{if(localStorage.getItem('sv-periodic:'+uid)!=='1'){reset();return}}catch{reset();return}
   // Eine schon fehlende Teilfreigabe darf die Tageswahl nicht zurücksetzen.
   const revoked=keys.some(k=>prepared?.get(k)===skipped&&
    !summary.querySelector('.hz-series[data-measure="'+k+'"]')?.needsAccess);
   if(!failed&&!revoked&&(box.dataset.view!=='menü'||document.querySelector('dialog[open],#overlay.open')||
      summary.querySelector('.hz-ringinfo,details[open]')||overviewFocus()===false||
      !summary.querySelector('.hz-date button:last-child:disabled'))){
    scheduleOverview();return;
   }
  }
  const restoreFocus=renew&&overviewFocus();
  const close=!renew&&!reconnecting&&open.getAttribute('aria-expanded')==='true';
  reset();if(close){connect.focus({preventScroll:true});return}if(!active())return;
  pendingAuto=renew?'periodic':passive?'resume':null;
  expand();connection('Werte werden geladen');
  const id=++seq,valid=()=>seq===id&&active()&&['menü','werte'].includes(box.dataset.view);
  if(!valid()){clearOverview();return}
  personal();
  const when=new Date(),cut=new Date(when);
  cut.setHours(when.getHours()<12?12:24,0,0,0);
  let end=Math.min(+cut,+when+900000);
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
  let stamp=summary.firstElementChild;
  const archiveDays=Array.from({length:6},(_,i)=>{
   const d=new Date(when);d.setDate(d.getDate()+i-6);
   return {tag:d.toLocaleDateString('sv-SE')};
  });
  const comparisons=[];
  const unavailable=[],missing=[];
  let hasReadings=false;
  // Nur bereits erlaubte stille Abrufe bündeln. Systemdialoge bleiben einzeln.
  const batch=parallel&&!prepared&&!failed?readBatch(valid,skipped,unavailableValue):null;
  for(const key of keys){
   stamp.textContent=parallel?'Tageswerte werden abgerufen':measures[key][0]+' wird abgerufen';
   try{
    if(failed)throw failed;
    const data=prepared?prepared.get(key):batch?(await batch).get(key):await readWeek(key,valid,passive,requestMetric,skipped,unavailableValue);
    if(data===unavailableValue)unavailable.push(measures[key][0]);
    if(!valid()||Date.now()>=end)return;
    const days=weekValues(key,data,skipped,unavailableValue);
    if(days?.some(Number.isFinite))hasReadings=true;
    if(!Number.isFinite(days?.[6]))missing.push([measures[key][0],data===skipped?-4:data===unavailableValue?-2:days?days.reduce((last,n,i)=>Number.isFinite(n)?i:last,-1):-3,key]);
    const mixed=(key==='sleep'?data?.consistentOrigin!==true:data?.consistentOrigin===false)&&!!days?.some(Number.isFinite);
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
   }catch(failure){
    const err=(batch||failed)&&failure?.key?failure.error:failure;
    const failedKey=(batch||failed)&&failure?.key||key;
    clearTimeout(waiting);
    if(!valid())return;
    summary.replaceChildren();option.hidden=true;connection('Erneut abrufen');
    stamp.textContent=fwZugriffHinweis(os,err,measures[failedKey][0]);summary.append(stamp);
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
     open.lastChild.textContent=measures[failedKey][0];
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
  if(!hasReadings&&!hzLeereWocheBestaetigt(missing)){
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
  // Nur vollständig geprüfte neue Abrufe erneuern das Zeitfenster.
  // Sensor-Ticks, Offlinefehler und bloße Interaktion verlängern es nie.
  const viewDay=weekNav(comparisons,when,(updates,content)=>{
   const now=new Date();
   if(!valid()||+now>=end||+now<+when||now.getTimezoneOffset()!==when.getTimezoneOffset()){
    if(valid())reset();
    return;
   }
   const gaps=updates.filter(item=>!Number.isFinite(item.days[6])).map(({key,issue,days})=>[
    measures[key][0],issue==='permission'?-4:issue==='period'?-3:issue==='offline'?-2:
     days.reduce((last,n,i)=>Number.isFinite(n)?i:last,-1),key
   ]);
   const complete=updates.length===keys.length&&updates.some(item=>!item.issue)&&
    updates.every(item=>!item.issue||item.issue==='permission');
   if(complete){
    cancel();
    end=Math.min(+cut,+now+900000);
    stamp.remove();
    cancel=fwMessfenster(summary,'sleep',reset,valid,end);
    stamp=summary.lastElementChild;
   }
   const failed=updates.filter(item=>item.issue==='offline'||item.issue==='period');
   stamp.toggleAttribute('data-read-error',failed.length>0);
   if(failed.length){
    const time=now.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
    stamp.textContent=(updates.some(item=>!item.issue)?'Teilabruf um ':'Abruf fehlgeschlagen um ')+time+' Uhr · '+
     failed.map(item=>measures[item.key][0]+(item.issue==='period'?' (Zeitraum prüfen)':' (Abruf offen)')).join(', ');
   }else if(!complete)stamp.textContent='Freigaben prüfen';
   const previous=content.querySelector('.hz-sync-help');
   const expanded=previous?.open;
   previous?.remove();
   if(gaps.length){
    syncHelp(gaps,valid,end,when,true,viewDay);
    const help=summary.lastElementChild;
    help.open=!!expanded;
    content.append(help);
   }
  });
  if(requestMetric&&valid())summary.querySelector('.hz-rund[data-measure="'+requestMetric+'"]')?.click();
  if(missing.length)syncHelp(missing,valid,end,when,true,viewDay);
  stamp.textContent='Abgerufen um '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr';
  stamp.toggleAttribute('data-read-error',!!(invalidWeek.length||unavailable.length));
  if(invalidWeek.length)stamp.textContent+=' · Zeitraum prüfen für '+invalidWeek.join(', ')+'.';
  if(unavailable.length)stamp.textContent+=' · Abruf fehlgeschlagen für '+unavailable.join(', ')+'.';
  summary.append(stamp);scheduleOverview();
  if(restoreFocus&&valid()&&document.activeElement===document.body&&!document.querySelector('dialog[open],#overlay.open'))
   summary.querySelector(restoreFocus)?.focus({preventScroll:true});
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
    if(silent){expand();addTrend('sleep',days,data.consistentOrigin!==true,null,data.stages)}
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
    else if(sleep?data.consistentOrigin!==true:key==='rest'&&data.consistentOrigin===false)insight.textContent=hzQuellenHinweis(key);
    else {
     const comparison=fwVergleich(days,key,now,i);
     if(comparison)insight.innerHTML=(pending?'<p>Vorläufiger Stand. Der Zeitraum endet heute um 12 Uhr.</p>':'')+comparison;
     else insight.textContent=sleep?'Aufgezeichneter Schlaf einschließlich möglicher Ruhephasen am Tag.':'Tageswert aus '+(os==='ios'?'Apple Health':'Health Connect')+'. Kein Live-Puls.';
    }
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
 // Ein anderer Tab kann das Konto wechseln, bevor die App ihre Sitzung neu lädt.
 if(e.key==='svbc-auth'||e.key===null){
  let next;
  try{next=JSON.parse(e.newValue)?.user?.id}catch{}
  if(!next||next!==HZ.bereichUid||next!==SVU?.id){
   // Die Schrittwoche liegt neben der Tagesansicht und hat eigene laufende Abrufe.
   for(const drawer of document.querySelectorAll('.hz-bereiche .hz-sync')){
    drawer.querySelector('.hz-week')?.clearWeek?.();
    const row=drawer.parentElement;
    if(row?.hzSync===drawer)delete row.hzSync;
    drawer.remove();
   }
   for(const form of document.querySelectorAll('.hz-form')){
    form.clearDay?.();
    form.remove();
   }
   return;
  }
  return;
 }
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
 // Schlaf und gemeldete Wachzeit müssen zusammen ins tatsächliche
 // Messfenster passen, auch in den 23- und 25-Stunden-Nächten.
 const reported=hours*3600000,windowMs=end-(+noon);
 if(!sleep||!Number.isFinite(windowMs)||reported>windowMs||
    sleep-reported>=60000||reported+(totals.awake||0)-windowMs>=60000)return null;
 return {merged,totals,wakes,sleep,reported};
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
 const moment=document.createElement('span'),stage=document.createElement('strong'),interval=document.createElement('span');
 output.append(moment,stage,interval);
 // Den Wert meldet der native Regler bereits, nicht bei jedem Schritt doppelt vorlesen.
 output.setAttribute('aria-live','off');
 function show(){
  const at=Math.min(last,first+Number(control.value)*unit);
  // Halb offene Intervalle. Der rechte Rand gehört noch zum letzten Abschnitt.
  const next=at===last?merged.length-1:merged.findIndex(p=>p.stop>at);
  const phase=merged[next];
  if(!phase)return;
  const gap=at<phase.start;
  const target=gap?null:bars[next];
  if(cursorBar!==target){
   cursorBar?.removeAttribute('data-cursor');
   target?.setAttribute('data-cursor','');
   cursorBar=target;
  }
  const from=gap?(merged[next-1]?.stop??first):phase.start,to=gap?phase.start:phase.stop;
  const precise=to-from<60000;
  const text=time(at,precise)+' · '+(gap?'Phase fehlt':names[phase.kind]||'Phase fehlt')+' · '+time(from,from%60000!==0)+' bis '+time(to,to%60000!==0)+' · '+duration(to-from);
  track.style.setProperty('--pos',100*control.value/control.max+'%');
  moment.textContent=time(at,precise)+' · '+duration(to-from);
  stage.textContent=gap?'Phase fehlt':names[phase.kind]||'Phase fehlt';
  interval.textContent=time(from,from%60000!==0)+' – '+time(to,to%60000!==0);
  control.setAttribute('aria-valuetext',text);
 }
 const bars=track.querySelectorAll('i');
 let cursorBar=null;
 let picked=null;
 function clearPick(){
  if(!picked)return;
  picked.button.removeAttribute('data-current');
  picked.bar?.removeAttribute('data-selected');
  track.parentElement.querySelector('.hz-phase-local')?.remove();
  track.removeAttribute('data-picked');
  output.setAttribute('aria-live','off');
  picked=null;
  show();
 }
 control.addEventListener('input',event=>{
  clearPick();
  if(event.isTrusted&&document.activeElement!==control)control.focus({preventScroll:true});
  show();
 });
 track.append(control);
 const head=track.parentElement.querySelector('h3');
 head.after(output);show();
 return (button,kind)=>{
  const gaps=kind==='gap';
  const phases=gaps?merged.flatMap((p,i)=>i&&merged[i-1].stop<p.start?[{start:merged[i-1].stop,stop:p.start}]:[]):merged.filter(p=>p.kind===kind);
  if(!phases.length)return;
  button.addEventListener('blur',clearPick);
  button.addEventListener('click',()=>{
   const index=picked?.button===button?(picked.index+1)%phases.length:0;
   if(document.activeElement!==button)button.focus({preventScroll:true});
   picked?.bar?.removeAttribute('data-selected');
   const bar=gaps?track.querySelectorAll('.hz-night-gap')[index]:bars[merged.indexOf(phases[index])];
   bar?.setAttribute('data-selected','');
   picked={button,index,bar};
   button.dataset.current='';
   track.dataset.picked=kind;
   output.setAttribute('aria-live','polite');
   control.value=String((phases[index].start-first)/unit);
   show();
   moment.textContent=duration(phases[index].stop-phases[index].start);
   if(phases.length>1)moment.textContent+=' · '+(index+1)+' von '+phases.length;
   const panel=track.closest('.hz-help-page');
   if(panel){
    const bounds=panel.getBoundingClientRect(),top=output.getBoundingClientRect().top;
    const bottom=button.getBoundingClientRect().bottom;
    if(bottom-top<=panel.clientHeight-12){
     track.parentElement.querySelector('.hz-phase-local')?.remove();
     if(top<bounds.top+6)panel.scrollTop+=Math.floor(top-bounds.top-6);
    }else{
     // Bei geringer Höhe bleibt das Tippziel am selben Ort.
     let local=track.parentElement.querySelector('.hz-phase-local');
     if(!local){
      local=document.createElement('small');local.className='hz-phase-local';
      local.setAttribute('aria-hidden','true');button.parentElement.after(local);
     }
     const label=gaps&&phases.length>1?'Lücke '+(index+1)+' von '+phases.length:stage.textContent;
     local.textContent=label+' · '+interval.textContent+' · '+duration(phases[index].stop-phases[index].start);
     local.scrollIntoView({block:'nearest',behavior:'instant'});
    }
   }
  });
 };

}

function hzPhaseMissing(hours){
 const hint=document.createElement('section'),label=document.createElement('span'),total=document.createElement('strong');
 hint.className='hz-phase-missing';
 label.textContent='Schlafdauer';
 const minutes=Math.round(hours*60);
 total.textContent=Number.isFinite(hours)&&hours>0&&hours<=25?
  (minutes<1?'<1 min':minutes<60?minutes+' min':Math.floor(minutes/60)+' h'+(minutes%60?' '+minutes%60+' min':'')):'Keine Messung';
 const note=document.createElement('span');
 note.textContent='Keine verlässlichen Phasendaten';
 hint.append(label,total,note);
 return hint;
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
 const preciseRange=last-first<60000||(!offsetChange&&time(first)===time(last));
 range.textContent=time(first,preciseRange)+' – '+time(last,preciseRange);
 const total=document.createElement('strong');
 total.textContent=duration(Number.isFinite(reported)&&reported>0?reported:sleep);
 const nightDate=document.createElement('span');nightDate.className='hz-night-day';
 const dateFormat=new Intl.DateTimeFormat('de-DE',{day:'numeric',month:'long'});
 nightDate.textContent=new Date(first).toDateString()===new Date(last).toDateString()
  ?dateFormat.format(first):(dateFormat.formatRange?.(first,last)??(dateFormat.format(first)+' – '+dateFormat.format(last)));
 // Die Gesamtdauer kann über das Zeitfenster der gelieferten Phasen hinausgehen.
 const partial=Number.isFinite(reported)&&reported-sleep>=60000;
 if(partial)range.textContent='Phasendaten · '+range.textContent;
 head.append(nightDate,partial?'Schlaf gesamt':'Schlafphasen',total,range);section.append(head);
 // Gesamtschlaf und Zeitspanne sind verschieden. Lücken können auch Wachzeit sein.
 const complete=Number.isFinite(reported)&&Math.abs(reported-sleep)<60000;
 if(partial){
  const coverage=document.createElement('p');
  coverage.className='hz-stage-coverage';
  coverage.textContent='Phasen für '+duration(sleep)+' von '+duration(reported)+' Schlaf';
  coverage.style.setProperty('--hz-measured',100*sleep/reported+'%');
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
  bar.dataset.phase=p.kind;
  bar.title=name+' · '+time(p.start,p.start%60000!==0)+' bis '+time(p.stop,p.stop%60000!==0);plot.append(bar);
  prev={stop:p.stop,level,color};
 }
 const bindPhase=hzNightControl(plot,merged,first,last,time,duration);
 // Ganze Prozentwerte mit größtem Rest, damit die drei Schlafanteile zusammen 100 ergeben.
 const shares=stages.filter(([k])=>k!=='awake'&&totals[k]).map(([k])=>{
  const exact=100*totals[k]/sleep;
  return {k,percent:Math.floor(exact),rest:exact%1};
 }).sort((a,b)=>b.rest-a.rest);
 const missing=100-shares.reduce((sum,x)=>sum+x.percent,0);
 shares.slice(0,missing).forEach(x=>x.percent++);
 for(const [kind,name,color] of stages){
  if(!totals[kind])continue;
  const row=document.createElement('button'),label=document.createElement('span'),value=document.createElement('b');
  row.style.setProperty('--tone',color);
  label.className='hz-stage-label';
  label.textContent=name;
  if(kind==='light'){
   const alias=document.createElement('span');
   alias.className='hz-stage-alias';alias.textContent=' / Kern';
   label.textContent='Leicht';label.append(alias);
  }
  value.textContent=duration(totals[kind]);
  if(complete&&kind!=='awake'){
   const share=document.createElement('span'),percent=shares.find(x=>x.k===kind).percent;
   share.className='hz-stage-share';
   share.textContent=(percent===0?'<1':percent===100&&totals[kind]<sleep?'>99':percent)+' %';
   share.setAttribute('aria-label',share.textContent+' der Schlafzeit');
   value.append(share);
   row.style.setProperty('--hz-measured',100*totals[kind]/sleep+'%');
   row.classList.add('hz-stage-measured');
  }
  row.type='button';
  row.append(label,value);
  row.setAttribute('aria-label',name+' · '+duration(totals[kind])+(value.querySelector('span')?' · '+value.querySelector('span').textContent:'')+' · im Verlauf zeigen');
  bindPhase?.(row,kind);legend.append(row);
 }
 if(last-first>=120000){
  const axis=document.createElement('footer');
  axis.className='hz-night-axis';axis.setAttribute('aria-hidden','true');
  const midpoint=first+(last-first)/2;
  for(const at of [first,midpoint,last]){
   const tick=document.createElement('time');
   // Ortszeiten am Rand eindeutig lassen, in der Mitte die verstrichene Zeit zeigen.
   tick.textContent=offsetChange&&at===midpoint?'+'+duration(midpoint-first):time(at);
   tick.dateTime=new Date(at).toISOString();
   axis.append(tick);
  }
  section.append(axis);
 }
 section.append(legend);
 const note=document.createElement('small');
 const source=document.createElement('span');
 source.textContent='Tracker-Schätzung';
 if(wakes)note.append(wakes+(wakes===1?' Wachphase':' Wachphasen')+' zwischen Schlafphasen · ');
 note.append(source);
 if(gap>0){
  const button=document.createElement('button');
  button.type='button';button.className='hz-gap-jump';
  button.textContent=duration(gap)+' ohne Phasendaten';
  button.setAttribute('aria-label',button.textContent+' · Messlücken im Verlauf zeigen');
  const divider=document.createElement('span');divider.className='hz-gap-divider';divider.textContent=' · ';
  note.append(divider,button);bindPhase(button,'gap');
 }
 section.append(note);
 const list=document.createElement('details'),label=document.createElement('summary');
 list.className='hz-night-list';label.textContent='Verlauf der Nacht';list.append(label);
 const back=document.createElement('button');
 back.type='button';back.className='hz-night-back';back.textContent='Zurück zum Verlauf';back.hidden=true;
 legend.before(back);
 list.ontoggle=()=>{
  if(!list.open){back.hidden=true;back.onclick=null;return}
  if(list.childElementCount>1)return;
  const names={deep:'Tiefschlaf',rem:'REM',light:'Leichtschlaf',awake:'Wach'};
  const rows=document.createElement('ol');
  function add(a,b,text){
   const row=document.createElement('li'),clock=document.createElement('time'),span=document.createElement('span');
   clock.textContent=time(a,a%60000!==0)+' bis '+time(b,b%60000!==0);span.textContent=text+' · '+duration(b-a);
   const jump=document.createElement('button');
   jump.type='button';jump.append(clock,span);
   jump.setAttribute('aria-label',clock.textContent+' · '+span.textContent+' · im Diagramm zeigen');
   jump.onclick=()=>{
    const slider=plot.querySelector('.hz-night-control');
    if(!slider)return;
    back.hidden=false;
    back.onclick=()=>{
     back.hidden=true;back.onclick=null;
     jump.focus({preventScroll:true});
     jump.scrollIntoView({block:'center',behavior:'instant'});
    };
    slider.value=String(Math.round((a-first)*Number(slider.max)/(last-first)));
    slider.focus({preventScroll:true});
    slider.dispatchEvent(new Event('input',{bubbles:true}));
    section.scrollIntoView({block:'start',behavior:'instant'});
   };
   row.append(jump);rows.append(row);
  }
  // Lange Nächte blockweise aufbauen, auch bei vielen kurzen Tracker-Intervallen.
  const more=document.createElement('button');
  more.type='button';more.className='hz-night-more';more.textContent='Weitere Phasen anzeigen';
  let cursor=0,end=first;
  function batch(){
   const offset=rows.childElementCount;
   const until=Math.min(cursor+24,merged.length);
   for(;cursor<until;cursor++){
    const phase=merged[cursor];
    if(phase.start>end)add(end,phase.start,'Phase fehlt');
    add(phase.start,phase.stop,names[phase.kind]);end=phase.stop;
   }
   more.hidden=cursor>=merged.length;
   if(offset)rows.children[offset].querySelector('button').focus();
  }
  more.onclick=batch;
  list.append(rows,more);batch();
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
  // Gleiche Grundform beim Laden, bei fehlenden Werten und nach dem Abruf.
  arc(184,0,tau,32,'#253038');
  arc(184,0,tau,32,color+'24');
  if(fraction===null&&!missing){
   g.setLineDash([17,12]);arc(184,0,tau,18,color+'87');g.setLineDash([]);
  }
  for(let i=0;i<60;i++)arc(151,start+i*tau/60,start+i*tau/60+.013,i%5?7:15,i%5?'#435055':'#859294');
  if(Number.isFinite(details?.delta)){
   const end=start+tau*Math.max(-30,Math.min(30,details.delta))*k/60;
   arc(184,0,tau,22,color+'48');
   arc(184,start-.014,start+.014,42,'#fff');
   if(end!==start)arc(184,Math.min(start,end),Math.max(start,end),30,color);
   g.beginPath();g.fillStyle=color;g.arc(184*Math.cos(end),184*Math.sin(end),17,0,tau);g.fill();
   g.beginPath();g.fillStyle='#fff';g.arc(184*Math.cos(end),184*Math.sin(end),8,0,tau);g.fill();
  }
  if(fraction>0&&k>0){
   const end=start+tau*Math.min(1,fraction)*k;
   g.lineCap='round';
   const tint=g.createLinearGradient(-165,165,170,-165);
   tint.addColorStop(0,color+'9a');tint.addColorStop(.8,color);tint.addColorStop(1,color);
   arc(184,start,end,32,tint);
   g.beginPath();g.fillStyle='#f9ffff';g.arc(184*Math.cos(end),184*Math.sin(end),7,0,tau);g.fill();
  }
  g.restore();
 };
 const filled=fraction>0||!!details?.delta;
 const animate=filled&&!details?.ringIntro?.has(label)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(filled)details?.ringIntro?.add(label);
 let startTime;
 const frame=t=>{
