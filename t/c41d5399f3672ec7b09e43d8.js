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
 if(!Array.isArray(stages)||!stages.length||stages.length>4096||!(hours>0))return null;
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
 return {merged,totals,wakes};
}
function hzSleepChart({merged,totals,wakes}){
 const section=document.createElement('section');
 section.className='hz-sleep-chart';
 const first=merged[0].start,last=merged.at(-1).stop;
 const time=at=>new Date(at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 const head=document.createElement('h3');
 head.textContent='Schlafphasen · '+time(first)+' – '+time(last);section.append(head);
 for(const [kind,name,color] of [['awake','Wach','#ffad68'],['rem','REM','#8cdbe8'],['light','Leicht / Kern','#9aafff'],['deep','Tief','#b69afa']]){
  if(!totals[kind])continue;
  const row=document.createElement('div'),label=document.createElement('span'),track=document.createElement('div'),value=document.createElement('b');
  label.textContent=name;
  const minutes=Math.round(totals[kind]/60000);
  value.textContent=minutes>=60?Math.floor(minutes/60)+' h '+minutes%60+' min':(minutes||'<1')+' min';
  for(const p of merged)if(p.kind===kind){
   const bar=document.createElement('i');bar.style.background=color;
   bar.style.left=(p.start-first)*100/(last-first)+'%';bar.style.width=(p.stop-p.start)*100/(last-first)+'%';
   bar.title=name+' · '+time(p.start)+' – '+time(p.stop);track.append(bar);
  }
  row.append(label,track,value);section.append(row);
 }
 const note=document.createElement('small');
 note.textContent=(wakes?wakes+(wakes===1?' Wachphase':' Wachphasen')+' zwischen Schlafphasen · ':'')+'Tracker-Schätzung · Lücken ohne Zuordnung';
 section.append(note);return section;
}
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
   start=e.touches.length===1&&e.touches[0].clientX>22&&e.touches[0].clientX<innerWidth-22?e.touches[0]:null;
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
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1,false)}
  };
  dial.setAttribute('aria-expanded','true');group.append(panel);dismiss.focus({preventScroll:true});
  panel.scrollIntoView({block:'nearest'});
 };
 return dial;
}
function hzWerteBeispiel(){
 const card=document.createElement('section');
 card.className='hz-muster';
 card.innerHTML='<aside></aside><div class="hz-ringe"></div>';
 for(const [label,color] of [['Schlaf','#a4baff'],['Erholung','#a1edb4'],['Belastung','#54caff']]){
  card.lastElementChild.append(hzRing(label,'·','',0,color));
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
function hzSchlafplan(sleep,changed){
 const section=document.createElement('details');
 section.className='hz-sleep-plan';
 section.innerHTML='<summary>Schlaf planen</summary><div>'+
  '<label>Aufstehen<input type="time" value="07:00" required></label>'+
  '<label>Schlafziel<select></select></label>'+
  '<label>Zeit zum Einschlafen<input type="number" inputmode="numeric" min="0" max="120" value="15" required aria-label="Einschlafzeit in Minuten"><small>Minuten</small></label>'+
  '<output aria-live="polite"></output><small>Der Plan stellt keinen Wecker.</small></div>';
 const [wake,goal,buffer]=section.querySelectorAll('input,select'),out=section.querySelector('output');
 for(let n=300;n<=720;n+=15)goal.add(new Option(Math.floor(n/60)+' h '+(n%60? n%60+' min':''),String(n),n===480,n===480));
 const days=sleep&&!sleep.mixed&&!sleep.issue?sleep.days.slice(0,6).filter(n=>Number.isFinite(n)&&n>0).map(n=>Math.round(n*60)):[];
 const comparison=document.createElement('small');
 comparison.className='hz-sleep-target';
 if(days.length)section.querySelector('output').after(comparison);
 const time=d=>d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 function update(){
  if(days.length){
   const count=days.filter(minutes=>minutes>=Number(goal.value)).length;
   comparison.textContent='Letzte 6 Nächte · Ziel an '+count+' von '+days.length+' Tagen mit Messung erreicht.';
  }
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
 };
 const [base,y,h,w]=equations[formula][activity];
 return Math.round((base-y*age+h*cm+w*kg)/50)*50;
}
function hzRoutine(days){
 const recorded=days.filter(day=>day.n>0);
 const xp=Math.min(3,recorded.length)*10;
 const label=recorded.length===1?'Ein Trainingstag erfasst':recorded.length+' Trainingstage erfasst';
 return {xp,label:label+(xp===30?' · Wochenziel erreicht':'')};
}
function hzTrackerHilfe(os,inline=false){
 const guide=document.createElement(inline?'div':'details');
 guide.className='hz-guide';
 guide.innerHTML='<summary>Tracker verbinden</summary><label>Welches Gerät hast du?<select><option value="">Gerät auswählen</option></select></label><ol aria-live="polite"></ol>';
 if(inline)guide.querySelector('summary').remove();
 const select=guide.querySelector('select'),list=guide.querySelector('ol');
 const platform=os==='ios'||os==='android'?os:/android/i.test(navigator.userAgent)?'android':/iPhone|iPad/i.test(navigator.userAgent)?'ios':'';
 function fill(key){
  const ios=key==='ios',name=ios?'Apple Health':'Health Connect';
  const options={
   ...(ios?{'Apple Watch':'Öffne Health auf dem gekoppelten iPhone. Prüfe unter deinem Profil bei „Geräte“, ob die Watch erscheint.'}:{'Samsung Health':'Öffne Samsung Health, dann Einstellungen, Health Connect und App-Berechtigungen. Erlaube Samsung Health das Schreiben.'}),
   'Fitbit / Google Health':ios?'Öffne in Google Health „Verbindungen“, dann „Apps und Dienste“. Wähle unter „Verbindungen hinzufügen“ Apple Health.':'Öffne in Google Health „Verbindungen“, dann „Partner-Apps“. Tippe auf „Gesundheits-Apps synchronisieren“ und „Einrichten“.',
   WHOOP:ios?'Öffne in WHOOP Mehr, App-Einstellungen, Integrationen und Apple Health. Tippe auf Verbinden.':'Öffne in WHOOP Mehr, Konto und Einstellungen, Integrationen und Health Connect. Tippe auf Einrichten.',
   Garmin:ios?'Synchronisiere Garmin Connect. Öffne in Health dein Profil, dann Apps und Dienste und Connect. Erlaube das Schreiben.':'Ab Android 14 öffnest du Health Connect und wählst unter App-Berechtigungen Garmin Connect aus. Erlaube das Schreiben.',
   Polar:'Öffne Polar Flow, '+(ios?'Mehr, ':'')+'Allgemeine Einstellungen und '+name+'. Aktiviere die Verbindung.'+(ios?'':' Der Ruhepuls kann aus deinem Profil stammen.'),
   'Xiaomi / Mi Fitness':'Öffne Mi Fitness, Profil und Drittanbieterdaten. Wähle '+name+', falls dein Modell diese Verbindung anbietet.',
   'Anderes Gerät':'Öffne die App deiner Uhr. Suche unter Verbindungen oder Datenfreigabe nach '+name+'. Fehlt der Eintrag, frag Albert mit Modell und App-Namen. Messwerte brauchst du dafür nicht zu schicken.'
  };
  select.replaceChildren(new Option('Gerät auswählen',''));
  for(const item of Object.keys(options))select.add(new Option(item,item));
  select.onchange=()=>{
   list.replaceChildren();
   if(!Object.hasOwn(options,select.value))return;
   for(const text of [options[select.value],'Synchronisiere deine Uhr. Prüfe in '+name+', welche Werte dort tatsächlich ankommen.',inline?'Prüfe die Leserechte für SVBSC in '+name+'. Rufe danach die Übersicht erneut ab.':'Öffne SVBSC auf dem Handy und gib die gewünschten Werte zum Lesen frei.']){
    const li=document.createElement('li');li.textContent=text;list.append(li);
   }
   if(select.value==='Fitbit / Google Health'){
    list.children[1].textContent='Erlaube Google Health, die gewünschten Werte in '+name+' zu schreiben. Synchronisiere deine Fitbit und prüfe dort, welche Werte angekommen sind.';
    const help=document.createElement('a');
    help.href='https://support.google.com/googlehealth/answer/'+(ios?'17037331':'14506680')+'?hl=de';
    help.target='_blank';help.rel='noopener noreferrer';
    help.textContent='Zur Google-Anleitung';
    list.children[2].append(help);
   }
   if(select.value==='Garmin'){
    list.children[1].append(' Garmin nennt Puls, aber keinen eigenen Ruhepulswert für '+name+'. Dieses Feld kann deshalb leer bleiben.');
   }
  };
 }
 if(platform)fill(platform);
 else{
  const phone=document.createElement('select');phone.setAttribute('aria-label','Handy');
  phone.add(new Option('Handy auswählen',''));phone.add(new Option('iPhone','ios'));phone.add(new Option('Android','android'));
  guide.querySelector('label').before(phone);select.disabled=true;
  phone.onchange=()=>{list.replaceChildren();select.disabled=!phone.value;fill(phone.value)};
 }
 return guide;
}
// Ring und Tagesvergleich verwenden dieselbe Auflösung wie die Messwertansicht.
function hzAusserhalb(key,value,prior,vorMittag=false){
 if(!Number.isFinite(value)||value<=0||!['sleep','rest'].includes(key))return false;
 const sleep=key==='sleep';
 if(sleep&&vorMittag)return false;
 const valid=prior.filter(n=>Number.isFinite(n)&&n>0);
 if(valid.length<4)return false;
 return sleep?Math.round(value*60)<Math.round(Math.min(...valid)*60):
  Math.round(value*10)>Math.round(Math.max(...valid)*10);
}
function hzReferenz(key,values){
 const numbers=values.filter(Number.isFinite);
 if(key==='energy')return numbers.length>=2?numbers.reduce((a,b)=>a+b,0)/numbers.length:null;
 if(numbers.length<4)return null;
 numbers.sort((a,b)=>a-b);
 return (numbers[Math.floor(numbers.length/2)]+numbers[Math.floor((numbers.length-1)/2)])/2;
}
function hzQuellenHinweis(key){
 return (key==='sleep'?'Schlaf':key==='energy'?'Aktivenergie':'Ruhepuls')+' nur als Tageswert. Die Datenquelle ist unklar oder hat gewechselt.';
}
function hzErholung(series,index,when,mode,evidence){
 if(index===6&&(mode==='rest'||mode==='easy'))evidence?.('Heute gibt dein Tagescheck den Ausschlag. Die Messwerte ändern diesen Hinweis nicht.');
 const today=index===6;
 if(today&&mode==='rest')return ['Heute pausieren','Du hast im Tagescheck angegeben, dass du krank bist. Dein Training kann warten.'];
 if(today&&mode==='easy')return ['Heute ruhiger angehen','Du fühlst dich nicht ganz fit. Bleib bei deiner Einschätzung, auch wenn die Messwerte unauffällig sind.'];
 const get=k=>series.find(s=>s.key===k&&!s.mixed)?.days||[];
 const median=values=>hzReferenz('median',values);
 const clean=(key,max)=>get(key).map(n=>Number.isFinite(n)&&n>0&&n<=max?n:null);
 const sleep=clean('sleep',24),pulse=clean('rest',300);
 const early=today&&when.getHours()<12&&!!sleep[index];
 const pairs=[];
 for(let i=0;i<index;i++)if(sleep[i]&&pulse[i])pairs.push(i);
 if(evidence){
  const usable=[];
  if(!early&&sleep[index]&&sleep.slice(0,index).filter(Boolean).length>=4)usable.push('Schlaf');
  if(pulse[index]&&pulse.slice(0,index).filter(Boolean).length>=4)usable.push('Ruhepuls');
  const scope=usable.length===2&&pairs.length>=4?'Gemeinsamer Vergleich':usable.length?'Einzeln verglichen · '+usable.join(' und '):'Noch kein Vergleich für die Erholung';
  const facts=[scope+'. Frühere Tage mit beiden Werten · '+pairs.length+'.'];
  function grenze(values,scale,extremum,label,format){
   const prior=values.slice(0,index).map(v=>v===null?null:Math.round(v*scale));
   const measured=values.slice(0,index).filter(Number.isFinite);
   const name=scale===60?'Schlaf':'Ruhepuls';
   facts.push(name+' · Median aus '+measured.length+' Tagen · '+format(Math.round(median(measured)*scale))+'.');
   const limit=extremum(...prior.filter(Number.isFinite));
   const day=new Date(when);
   day.setDate(day.getDate()+prior.lastIndexOf(limit)-index);
   facts.push(label+' davor am '+day.toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' · '+format(limit)+'.');
  }
  if(usable.includes('Schlaf'))grenze(sleep,60,Math.min,'Kürzeste Nacht',m=>Math.floor(m/60)+' h '+m%60+' min');
  if(usable.includes('Ruhepuls'))grenze(pulse,10,Math.max,'Höchster Ruhepuls',n=>(n/10).toLocaleString('de-DE')+' bpm');
  if(usable.length===2&&pairs.length>=4&&[sleep,pulse].some(days=>days.slice(0,index).filter(Boolean).length!==pairs.length)){
   facts.push('Für jeden Median zählen auch Tage, an denen nur dieser Wert vorliegt.');
  }
  evidence(facts.join('\n'));
 }
 if(early||!sleep[index]||!pulse[index]||pairs.length<4){
  const lines=[];let ready=false;
  function compare(values,label,scale,unit){
   if(!values[index])return;
   const prior=values.slice(0,index).filter(Boolean);
   if(prior.length<4){lines.push(label+' · '+prior.length+' von 4 früheren Tagen.');return}
   ready=true;
   const diff=(Math.round(values[index]*scale)-Math.round(median(prior)*scale))/(unit==='bpm'?10:1);
   lines.push(label+' · '+(diff?Math.abs(diff).toLocaleString('de-DE')+' '+unit+(diff>0?' über':' unter')+' deinem Median':'wie dein Median')+' ('+prior.length+' Tage).');
  }
  if(!early)compare(sleep,'Schlaf',60,'min');
  compare(pulse,'Ruhepuls',10,'bpm');
  function reason(key){
   const row=series.find(s=>s.key===key),label=key==='rest'?'Ruhepuls':'Schlaf';
   if(!row)return label+' ist in dieser Ansicht nicht verfügbar.';
   if(row.issue==='permission')return label+' ist nicht freigegeben. Prüfe die Freigaben.';
   if(row.issue==='offline')return label+' konnte nicht abgerufen werden. Versuche es später erneut.';
   if(row.issue==='period')return label+' lässt sich dieser Woche nicht zuordnen.';
   if(row.mixed&&Number.isFinite(row.days?.[index])&&row.days[index]>0)return hzQuellenHinweis(key);
   return label+' fehlt für diesen Tag.';
  }
  if(early){
   if(!pulse[index])lines.push(reason('rest'));
   return ['Schlaf noch vorläufig',['Um 12 Uhr endet das Zeitfenster für die Nacht.',...lines].join(' ')];
  }
  if(!lines.length){
   const reasons=['sleep','rest'].map(reason);
   if(reasons.every(text=>text.endsWith(' fehlt für diesen Tag.')))return ['Erholung offen','Schlaf und Ruhepuls fehlen. Kalorien allein zeigen keine Erholung.'];
   return ['Erholung offen',reasons.join(' ')];
  }
  if(sleep[index]&&pulse[index]){
   lines.push('Für den gemeinsamen Vergleich liegen an '+pairs.length+' von 4 benötigten früheren Tagen beide Werte vor.');
  }else{
   lines.push(reason(sleep[index]?'rest':'sleep'));
  }
  return [ready?(sleep[index]&&pulse[index]?'Einzelvergleiche':sleep[index]?'Dein Schlaf':'Dein Ruhepuls'):'Vergleich im Aufbau',
   lines.join(' ')+(today&&pulse[index]?' Der heutige Ruhepuls ist vorläufig.':'')];
 }
 const nights=sleep.slice(0,index).filter(Boolean),beats=pulse.slice(0,index).filter(Boolean);
 const sleepDelta=Math.round(sleep[index]*60)-Math.round(median(nights)*60);
 const pulseDelta=(Math.round(pulse[index]*10)-Math.round(median(beats)*10))/10;
 const less=hzAusserhalb('sleep',sleep[index],nights);
 const more=hzAusserhalb('rest',pulse[index],beats);
 const night=sleepDelta?Math.abs(sleepDelta)+' Min. '+(sleepDelta<0?'weniger':'mehr')+' Schlaf':'gleich viel Schlaf';
 const heart=pulseDelta?'Ruhepuls '+Math.abs(pulseDelta).toLocaleString('de-DE')+' bpm '+(pulseDelta<0?'niedriger':'höher'):'Ruhepuls unverändert';
 const text='Im Vergleich zu deinem Median hast du '+night+'. '+heart+'. Grundlage sind '+nights.length+' Nächte und '+beats.length+' Ruhepulswerte aus früheren Tagen.';
 return [less&&more?'Weniger Schlaf, höherer Ruhepuls':less?'Kürzere Nacht':more?'Höherer Ruhepuls':'Dein Vergleich',
  text+(today?' Der heutige Ruhepuls ist vorläufig. '+(less||more?'Fühlst du dich müde, plane es heute ruhiger.':'Entscheide nach deinem Körpergefühl.'):'')];
}
function hzVerlauf(uid,active,canStart=true){
 const root=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('section');
 root.className='hz-extra hz-archiv';head.textContent='Mein Verlauf';root.append(head,body);
 let revision=0,expiry;
 const valid=id=>id===revision&&root.open&&active();
 const call=async(action,token=null,days=null)=>{
  if(!active())throw Error();
  const query=fwSb().rpc('health_verlauf',{p_konto:uid,p_aktion:action,p_token:token,p_tage:days});
  const controller=new AbortController();
  let timer,result;
  try{
   const timeout=new Promise((_,reject)=>{
    timer=setTimeout(()=>{reject(Error());controller.abort()},15000);
   });
   result=await Promise.race([timeout,query.abortSignal?query.abortSignal(controller.signal):query]);
  }finally{clearTimeout(timer)}
  if(result?.error||!result?.data)throw Error();
  return result.data;
 };
 const clear=()=>{revision++;clearTimeout(expiry);body.replaceChildren()};
 const line=text=>{const p=document.createElement('p');p.textContent=text;body.append(p)};
 const btn=(text,handler)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.onclick=()=>{if(b.isConnected&&active()&&root.open)handler()};body.append(b);
 };
 function background(id,token){
  const cap=window.Capacitor;
  const native=canStart&&cap?.getPlatform?.()==='android'&&cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='daySync'));
  const api=native?cap.Plugins.SVSteps:null,wrap=document.createElement('details');
  wrap.className='hz-guide';
  wrap.innerHTML='<summary>Im Hintergrund ergänzen</summary><p>Für 30 Tage darf SVBSC auch bei geschlossener App Schlafdauer, Ruhepuls und Aktivenergie der letzten sechs abgeschlossenen Tage aus Health Connect in deinem persönlichen Verlauf ergänzen. Etwa alle sechs Stunden, nur mit Netz und Berliner Zeitzone. Damit ersetzt du eine frühere Hintergrundfreigabe auf anderen Geräten.</p><p>Du kannst den Abgleich hier stoppen. Gespeicherte Tage bleiben bis zum Löschen erhalten.</p><p role="status"></p><button type="button" disabled>Freigabe prüfen</button>';
  body.append(wrap);
  const msg=wrap.querySelector('[role=status]'),toggle=wrap.querySelector('button');
  const current=()=>valid(id)&&wrap.isConnected;
  let statusVersion=0;
  async function bounded(request){
   let timeout;
   try{
    return await Promise.race([request(),new Promise((_,reject)=>{
     timeout=setTimeout(()=>reject(Error('timeout')),15000);
    })]);
   }finally{clearTimeout(timeout)}
  }
  const rpc=async action=>{
   if(!current())throw Error();
   const r=await bounded(()=>fwSb().rpc('health_hintergrund_freigabe',{p_aktion:action,p_konto:uid,p_token:token}));
   if(!current()||r.error||!r.data)throw Error();
   return r.data;
  };
  let busy=false;
  async function check(){
   if(busy||!current())return;
   busy=true;toggle.disabled=true;toggle.hidden=false;
   try{
    const version=++statusVersion;
    const remote=await rpc('stand');
    if(typeof remote.aktiv!=='boolean')throw Error();
    if(remote.aktiv){
     toggle.dataset.active='1';toggle.textContent='Für mein Konto stoppen';
     msg.textContent=remote.hier?'Freigabe aktiv':'Auf einem anderen Gerät freigegeben';
     toggle.disabled=false;
     if(api&&remote.hier){
      // Die lokale Diagnose darf den kontoweiten Widerruf nicht blockieren.
      const show=text=>{if(current()&&version===statusVersion)msg.textContent=text};
      bounded(()=>api.daySync({account:uid,action:'status'}))
       .then(local=>show(local.active?'Abgleich aktiviert':'Freigabe vorhanden. Ger\u00e4tezugriff pr\u00fcfen.'))
       .catch(()=>show('Freigabe vorhanden. Ger\u00e4testatus unbekannt.'));
     }
     return;
    }
    toggle.dataset.active='0';
    if(!api){msg.textContent='Aus. Aktivierung mit der Android-App möglich.';toggle.hidden=true;return}
    let local;
    try{local=await bounded(()=>api.daySync({account:uid,action:'status'}))}
    catch{msg.textContent='Hintergrundzugriff auf diesem Gerät nicht verfügbar.';toggle.hidden=true;return}
    if(!current())return;
    if(local.active)await bounded(()=>api.stopDaySync());
    msg.textContent='Aus';toggle.textContent='Einwilligen und freigeben';toggle.disabled=false;
   }catch{
    msg.textContent='Kontostatus nicht abrufbar.';
    toggle.dataset.active='local';toggle.textContent='Nur auf diesem Gerät stoppen';toggle.disabled=false;toggle.hidden=!api;
   }finally{busy=false}
  }
  wrap.ontoggle=()=>{if(wrap.open)check()};
  toggle.onclick=async()=>{
   if(!current()||busy)return;
   if(toggle.dataset.active==='retry'){await check();return}
   busy=true;toggle.disabled=true;
   ++statusVersion;
   const off=toggle.dataset.active==='1';
   try{
    if(toggle.dataset.active==='local'){
     await bounded(()=>api.stopDaySync());
     msg.textContent='Auf diesem Gerät gestoppt. Andere Geräte bleiben unverändert.';toggle.hidden=true;return;
    }
    if(off){
     const stopped=api?bounded(()=>api.stopDaySync()).catch(()=>null):null;
     if((await rpc('aus')).aktiv!==false)throw Error();
     await stopped;
    }else{
     const allowed=await api.daySync({account:uid,action:'permission'});
