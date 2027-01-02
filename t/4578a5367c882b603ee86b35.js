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
 const state=missing?details?.status:null;
 number.textContent=missing?(state?.[0]||'Kein'):value;suffix.textContent=missing?(state?.[1]||'Wert'):unit;number.append(suffix);caption.textContent=label;caption.style.color=color;
 dial.type='button';dial.append(c,number,caption);
 const reading=state?state.join(' '):value==='·'?'Keine Daten':value+' '+unit.trim();
 dial.setAttribute('aria-label',label+' '+reading+(details?.change?' · '+details.change:'')+(fraction===null?' · ohne Vergleich':'')+' · Details');
 dial.setAttribute('aria-expanded','false');
 dial.style.setProperty('--ringfarbe',color);
 dial.onclick=()=>{
  const group=dial.parentElement;
  if(!dial.isConnected||!group)return;
  const local=dial.closest('.hz-help-local');
  const close=dial.getAttribute('aria-expanded')==='true';
  if(local&&close)return;
  if(local){
   local.dataset.metric=['sleep','rest','energy'][Array.from(group.querySelectorAll('.hz-rund')).indexOf(dial)];
   local.setAttribute('aria-label','Health · '+label);
   local.querySelector('.hz-help-head strong').textContent=label;
   local.scrollTop=0;
  }
  group.querySelector('.hz-ringinfo')?.remove();
  for(const other of group.querySelectorAll('.hz-rund'))other.setAttribute('aria-expanded','false');
  if(close)return;
  const panel=document.createElement('section');
  panel.className='hz-ringinfo';panel.style.setProperty('--ringfarbe',color);
  const title=document.createElement('strong'),source=document.createElement('small'),calc=document.createElement('p'),meaning=document.createElement('p');
  title.textContent=label+' · '+reading;
  source.textContent=details?.source||'Noch keine Messung';
  calc.textContent=details?.calc||'Verbinde deinen Tracker, um deine Werte zu sehen.';
  meaning.textContent=details?.meaning||({Schlaf:'Nach dem Verbinden siehst du die erfasste Schlafdauer in Stunden und Minuten.',Ruhepuls:'Nach dem Verbinden siehst du den Ruhepuls in Schlägen pro Minute. Er allein zeigt nicht, wie erholt du bist.',Aktivenergie:'Nach dem Verbinden zeigen wir Aktivenergie in kcal. Daraus allein lässt sich kein persönlicher Belastungsscore ableiten.'})[label];
  const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='Schließen';
  dismiss.onclick=()=>{if(local){panel.remove();local.close();return}if(group.backFromAnalysis?.())return;dial.click();dial.focus({preventScroll:true})};
  panel.append(source,title);
  if(details?.phases)panel.append(hzSleepChart(details.phases));
  else if(details?.sleepMeasured)panel.append(hzPhaseMissing(details.sleepHours));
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
     if(label==='Schlaf'||details?.phases||day.phases){
      panel.querySelector('.hz-sleep-chart,.hz-phase-missing')?.remove();
      const phases=day===history.at(-1)?details?.phases:day.phases?.();
      if(phases){
       const chart=hzSleepChart(phases);
       if(day===history.at(-1))title.after(chart);else detail.after(chart);
      }else if(day.value>0)detail.after(hzPhaseMissing(day.value));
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
  panel.append(calc,meaning);
  if(!local)panel.append(dismiss);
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
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss.click()}
   if(e.defaultPrevented||e.target.closest?.('[data-hz-scrub]'))return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1,false)}
  };
  panel.tabIndex=-1;panel.setAttribute('aria-label',label+' · '+reading);
  dial.setAttribute('aria-expanded','true');group.append(panel);panel.focus({preventScroll:true});
  const page=dial.closest('.hz-help-page');
  if(page)page.scrollTop=0;else panel.scrollIntoView({block:'nearest'});
 };
 return dial;
}
function hzWerteBeispiel(){
 const card=document.createElement('section');
 card.className='hz-muster';
 card.innerHTML='<div class="hz-ringe"></div><aside></aside>';
 for(const [label,color] of [['Schlaf','#a4baff'],['Ruhepuls','#a1edb4'],['Aktivenergie','#54caff']]){
  card.firstElementChild.append(hzRing(label,'·','fehlt',null,color));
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
function hzUhrAnleitung(ios){
 const name=ios?'Apple Health':'Health Connect';
 return {
  ...(ios?{'Apple Watch':'Öffne Health auf dem gekoppelten iPhone. Prüfe unter deinem Profil bei „Geräte“, ob die Watch erscheint.'}:{'Samsung Health':'Öffne Samsung Health, dann Einstellungen, Health Connect und App-Berechtigungen. Erlaube Samsung Health das Schreiben.'}),
  'Fitbit / Google Health':ios?'Öffne in Google Health „Verbindungen“, dann „Apps und Dienste“. Wähle unter „Verbindungen hinzufügen“ Apple Health.':'Öffne in Google Health „Verbindungen“, dann „Partner-Apps“. Tippe auf „Gesundheits-Apps synchronisieren“ und „Einrichten“.',
  WHOOP:ios?'Öffne in WHOOP Mehr, App-Einstellungen, Integrationen und Apple Health. Tippe auf Verbinden.':'Öffne in WHOOP Mehr, Konto und Einstellungen, Integrationen und Health Connect. Tippe auf Einrichten.',
  Garmin:ios?'Synchronisiere Garmin Connect. Öffne in Health dein Profil, dann Apps und Dienste und Connect. Erlaube das Schreiben.':'Ab Android 14 öffnest du Health Connect und wählst unter App-Berechtigungen Garmin Connect aus. Erlaube das Schreiben.',
  Polar:'Öffne Polar Flow, '+(ios?'Mehr, ':'')+'Allgemeine Einstellungen und '+name+'. Aktiviere die Verbindung.'+(ios?'':' Der Ruhepuls kann aus deinem Profil stammen.'),
  'Xiaomi / Mi Fitness':'Öffne Mi Fitness, Profil und Drittanbieterdaten. Wähle '+name+', falls dein Modell diese Verbindung anbietet.',
  'Anderes Gerät':'Öffne die App deiner Uhr. Suche unter Verbindungen oder Datenfreigabe nach '+name+'. Fehlt der Eintrag, frag Albert mit Modell und App-Namen. Messwerte brauchst du dafür nicht zu schicken.'
 };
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
  const options=hzUhrAnleitung(ios);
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
// Einzelne Wear-Einheiten nur nach Auswahl auf der Uhr und Vorschau auf dem Handy.
function hzWatchArchive(uid,active){
 const cap=window.Capacitor,api=cap?.Plugins?.Project696Health;
 // Anmeldung und geladenes Profil können vor SVU wechseln. Bereits bekannte
 // Identitäten dürfen während einer laufenden Auswahl auch nicht verschwinden.
 const session=window.SVBC?.user?.id,profile=window.SVBC?.profile?.id;
 const same=(before,now)=>now?now===uid:!before;
 const owner=()=>typeof SVU!=='undefined'&&uid&&SVU?.id===uid&&!SVU.jugend_spieler&&!window.__svbcOut&&
  same(session,window.SVBC?.user?.id)&&same(profile,window.SVBC?.profile?.id)&&!window.SVBC?.profile?.jugend_spieler&&
  !window.__SVBC_USER?.jugend_spieler&&(!window.__SVBC_USER?.id||window.__SVBC_USER.id===uid)&&
  !(typeof fiJugend==='function'&&fiJugend())&&!(typeof jkIstKind==='function'&&jkIstKind());
 if(!owner()||cap?.getPlatform?.()!=='android'||!cap.PluginHeaders?.some(h=>h.name==='Project696Health'&&
    h.methods?.some(m=>m.name==='watchWorkout'))||typeof api?.watchWorkout!=='function')return null;
 const root=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('section');
 root.className='hz-extra hz-archiv hz-watch-import';head.textContent='Trainings von der Uhr';root.append(head,body);
 let revision=0,guard,controller,pendingPick;
 const current=()=>root.open&&root.isConnected&&owner()&&active()&&!document.hidden;
 const valid=n=>n===revision&&current();
 function reset(){
  if(pendingPick){
   pendingPick=null;
   try{Promise.resolve(api.cancelWatchWorkout?.({account:uid})).catch(()=>{})}catch{}
  }
  ++revision;controller?.abort();controller=null;body.replaceChildren();return revision;
 }
 root.forget=()=>{clearInterval(guard);root.open=false;reset()};
 const line=(text,tag='p')=>{const el=document.createElement(tag);el.textContent=text;body.append(el);return el};
 const status=text=>line(text).setAttribute('role','status');
 const button=(label,fn,primary=false)=>{
  const n=revision,b=line(label,'button');b.type='button';
  if(primary)b.dataset.primary='';
  b.onclick=()=>{if(valid(n))fn()};
 };
 async function call(n,p_action,params={}){
  if(!valid(n))throw Error();
  const c=controller=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
  try{
   const q=fwSb().rpc('watch_training',{p_action,p_account:uid,...params});
   const result=await(q.abortSignal?q.abortSignal(c.signal):q);
   if(!valid(n)||result?.error||!result?.data)throw Error();
   return result.data;
  }finally{clearTimeout(timer);if(controller===c)controller=null}
 }
 function remove(){
  reset();line('Freigabe widerrufen und alle importierten Einheiten im Konto löschen? Auf der Uhr bleiben sie erhalten.');
  button('Abbrechen',()=>show());button('Widerrufen und löschen',()=>show('widerrufen'));
 }
 function training(x){
  const time=ms=>{const sec=Math.floor(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
  const value=x.sets?x.sets+(x.sets===1?' Satz':' Sätze'):(x.meters/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km';
  const date=new Date(x.recorded_ms).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'});
  const row=line('','div'),title=document.createElement('strong'),meta=document.createElement('small');
  title.textContent=value+' · '+time(x.active_ms)+' min';
  meta.textContent=date+(x.sets?' · Pause '+time(x.rest_ms)+' min':'');row.append(title,meta);
 }
 async function pick(token){
  const n=reset();status('Wähle jetzt auf der Uhr eine Einheit aus. Du hast 45 Sekunden.');
  button('Abbrechen',()=>show());
  try{
   if(typeof rmTrace!=='undefined')rmTrace.record('watch');
   pendingPick=n;
   const x=await api.watchWorkout({account:uid}).finally(()=>{if(pendingPick===n)pendingPick=null});
   if(!valid(n))return;
   const player=String(SVU.name||SVU.email||'').trim();
   if(!player||!x?.id||!Number.isSafeInteger(x.recorded_ms)||x.recorded_ms<=0||
      !Number.isSafeInteger(x.active_ms)||x.active_ms<=0||!Number.isSafeInteger(x.rest_ms)||x.rest_ms<0||
      !Number.isSafeInteger(x.sets)||x.sets<0||!Number.isFinite(x.meters)||x.meters<0||
      (x.sets?x.meters!==0:!x.meters||x.rest_ms!==0))throw Error();
   if(typeof rmTrace!=='undefined')rmTrace.record('preview');
   reset();line('Für '+player+' speichern?');training(x);
   button('Im Konto speichern',()=>save(token,x),true);
   button('Abbrechen',()=>show());
  }catch{if(valid(n)&&typeof rmTrace!=='undefined')rmTrace.record('timeout');if(valid(n))show('stand','Keine Einheit empfangen. Prüfe die Verbindung zur Uhr.')}
 }
 async function save(token,x){
  const n=reset();status('Speichere …');
  try{
   if(typeof rmTrace!=='undefined')rmTrace.record('save');
   const result=await call(n,'import',{p_token:token,p_id:x.id,p_recorded_ms:x.recorded_ms,p_active_ms:x.active_ms,
    p_rest_ms:x.rest_ms,p_sets:x.sets,p_meters:x.meters});
   if(typeof result.neu!=='boolean')throw Error();
   if(valid(n)&&typeof rmTrace!=='undefined')rmTrace.record(result.neu?'saved':'duplicate');
   if(valid(n))show('stand',result.neu?'Einheit gespeichert.':'Schon im Verlauf.');
  }catch{if(valid(n)&&typeof rmTrace!=='undefined')rmTrace.record('failed');if(valid(n))show('stand','Speicherung nicht bestätigt. Bitte prüfe deinen Verlauf.')}
 }
 async function show(action='stand',message=''){
  const n=reset();status('Prüfe Freigabe …');
  try{
   const state=await call(n,action);
   if(!valid(n))return;
   body.replaceChildren();if(message)status(message);
   if(state.aktiv===false){
    if(action==='widerrufen')status('Widerrufen. Die importierten Einheiten wurden gelöscht.');
    line('Ich willige ein, dass der Verein meine ausgewählten Trainings mit Datum, Dauer, Strecke oder Sätzen und Pausen in meinem privaten Konto speichert, bis ich hier widerrufe. Ohne Puls und GPS-Route.');
    button('Einwilligen und aktivieren',()=>show('einwilligen-W1'),true);return;
   }
   if(!state.token||state.aktiv!==true)throw Error();
   line('Öffne zuerst den Verlauf auf deiner Uhr.');
   button('Training auswählen',()=>pick(state.token),true);
   button('Freigabe widerrufen',remove);
   const rows=await call(n,'verlauf',{p_token:state.token});
   if(!valid(n))return;
   if(!Array.isArray(rows))throw Error();
   if(rows.length){
    let pos=0;
    function page(){
     rows.slice(pos,pos+5).forEach(training);pos+=5;
     if(pos<rows.length)button('Weitere Einheiten',()=>{body.lastChild.remove();page()});
    }
    page();
   }
  }catch{
   if(!valid(n))return;
   body.replaceChildren();status('Freigabe und Verlauf sind gerade nicht abrufbar.');
   button('Erneut prüfen',()=>show());button('Freigabe widerrufen',remove);
  }
 }
 root.ontoggle=()=>{
  clearInterval(guard);
  if(!current()){root.forget();return}
  guard=setInterval(()=>{if(!current())root.forget()},250);
  show();
 };
 return root;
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
 let reviewTimer;
 const clear=()=>{revision++;clearTimeout(expiry);clearTimeout(reviewTimer);body.replaceChildren()};
 function reviewConsent(id,token){
  const check=async()=>{
   if(id!==revision)return;
   if(!valid(id)){root.forget();return}
   let state;
   try{state=await call('stand')}catch{}
   if(id!==revision)return;
   if(!valid(id)||state?.darf!==true||state.aktiv!==true||state.token!==token){
    root.forget();
    if(active())root.onRevoke?.();
    return;
   }
   reviewTimer=setTimeout(check,60000);
  };
  reviewTimer=setTimeout(check,60000);
 }
 const line=text=>{const p=document.createElement('p');p.textContent=text;body.append(p)};
 const btn=(text,handler)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.onclick=()=>{if(b.isConnected&&active()&&root.open)handler()};body.append(b);
 };
 function background(id,token){
  const cap=window.Capacitor;
  const apple=cap?.getPlatform?.()==='ios';
  const native=canStart&&(apple||cap?.getPlatform?.()==='android')&&cap.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='daySync'));
  const api=native?cap.Plugins.SVSteps:null,wrap=document.createElement('details');
  wrap.className='hz-guide hz-day-sync';
  const dataSource=apple?'Apple Health':cap?.getPlatform?.()==='android'?'Health Connect':'Apple Health oder Health Connect';
  wrap.innerHTML=`<summary>Im Hintergrund ergänzen</summary>
   <div class="hz-day-info">
    <strong>${dataSource}</strong>
    <p>Für 30 Tage kann SVBSC fehlende Werte aus den letzten sechs abgeschlossenen Tagen in deinem persönlichen Online-Verlauf ergänzen, auch bei geschlossener App.</p>
    <ul><li>Schlafdauer</li><li>Ruhepuls</li><li>Aktivenergie</li></ul>
    <p>${apple?'iOS bestimmt den Zeitpunkt. Nur freigegebene Werte bei entsperrtem Gerät.':native?'Android plant den Abgleich etwa alle sechs Stunden.':'Der Zeitpunkt hängt vom Gerät ab.'} Internet und Berliner Zeitzone sind nötig.</p>
    <p>Die Freigabe ersetzt die auf anderen Geräten. Du kannst sie hier stoppen. Gespeicherte Tage bleiben bis zum Löschen erhalten.</p>
   </div>
   <p role="status" aria-atomic="true"></p><button type="button" disabled>Freigabe prüfen</button>`;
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
  const rollback=async result=>{
   if(!result?.vorgang)return;
   // Only the originating session and this exact setup may be revoked.
   await bounded(()=>fwSb().rpc('health_hintergrund_freigabe',{p_aktion:'abbrechen',p_konto:uid,p_token:result.vorgang}));
  };
  const rpc=async action=>{
   if(!current())throw Error();
   const request=Promise.resolve(fwSb().rpc('health_hintergrund_freigabe',{p_aktion:action,p_konto:uid,p_token:token}));
   try{
    const r=await bounded(()=>request);
    if(!current()||r.error||!r.data)throw Error();
    return r.data;
   }catch(error){
    // A timeout ends the wait, but the server may still commit the grant.
    if(action==='einwilligen-B1')void request.then(r=>rollback(r?.data)).catch(()=>{});
    throw error;
   }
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
    if(!api){msg.textContent='Aus. Aktivierung mit aktueller iOS- oder Android-App möglich.';toggle.hidden=true;return}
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
     if(!current())return;
     if(!allowed.permission){msg.textContent='Hintergrundzugriff nicht freigegeben.';return}
     const result=await rpc('einwilligen-B1');
     try{
      if(!current()||!result.schluessel)throw Error();
      const started=await api.daySync({account:uid,action:'enable',grant:result.schluessel,api:window.SVBC_CFG.anon});
      if(!started.active)throw Error();
     }catch(e){
      await rollback(result);
      throw e
     }
    }
    busy=false;await check();
   }catch{
    if(!current())return;
    if(!off&&toggle.dataset.active==='0'){
     toggle.dataset.active='retry';toggle.textContent='Status erneut pr\u00fcfen';
     msg.textContent='Abgleich nicht best\u00e4tigt. Pr\u00fcfe die Freigabe erneut.';
     return;
    }
    msg.textContent=off?'Bitte den Stopp mit Netz erneut bestätigen.':toggle.dataset.active==='local'?'Lokaler Stopp fehlgeschlagen.':'Abgleich konnte nicht gestartet werden.'}
   finally{busy=false;if(!toggle.hidden)toggle.disabled=false}
  };
 }
 const view=async(action='stand')=>{
  clear();const id=revision;
  expiry=setTimeout(()=>{if(revision===id){root.open=false;clear()}},300000);
  line('Verlauf wird geladen …');
  try{
   const state=await call(action);
   if(!valid(id))return;
   body.replaceChildren();
   if(action==='loeschen'){
    const c=window.Capacitor;
    if(['android','ios'].includes(c?.getPlatform?.())&&c.PluginHeaders?.some(h=>h.name==='SVSteps'&&h.methods?.some(m=>m.name==='stopDaySync')))try{await c.Plugins.SVSteps.stopDaySync()}catch{}
    if(valid(id)){root.onRevoke?.();line('Verlauf gelöscht. Die Speicherung ist aus.')}return
   }
   if(state.darf!==true){
    line('Für bestätigte Erwachsenenkonten ab 18 Jahren.');
    btn('Früheren Verlauf löschen',confirmDelete);return;
   }
   if(!state.aktiv){
    if(!canStart){line('Keine Speicherung aktiv. Aktivieren kannst du sie in der mobilen App.');return}
    line('Freiwillig speichern · Nur du siehst den Verlauf in der App.');
    line('Ich willige ein, dass der Verein Schlafdauer, Ruhepuls und Aktivenergie der letzten sechs abgeschlossenen Tage bei jedem Wochenabruf, auch bei aktivierter automatischer Aktualisierung auf meinen Geräten, in Supabase speichert. Für langfristige Vergleiche bleiben die Tageswerte bis zum Widerruf oder zur Kontolöschung gespeichert. Betreiber und Dienstleister haben technischen Zugriff.');
    line('Du kannst die App ohne Speicherung nutzen und hier jederzeit widerrufen und alle Tageswerte löschen.');
    btn('Einwilligen und Verlauf aktivieren',()=>view('einwilligen-H1'));return;
   }
   if(!state.token)throw Error();
   line('Speicherung aktiv · Bei jedem Wochenabruf werden abgeschlossene Tage aktualisiert.');
   btn('Widerrufen und löschen',confirmDelete);
   background(id,state.token);
   let archive=await call('lesen',state.token,{});
   if(!valid(id))return;
   if(!Array.isArray(archive.tage))throw Error();
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   archive={...archive,tage:archiveDays(archive.tage,today)};
   reviewConsent(id,state.token);
   if(!archive.tage.length){line('Noch keine Tageswerte. Öffne deine Wochenübersicht erneut.');return}
   const gapDays=(Date.parse(today)-Date.parse(archive.tage[0].tag))/86400000-1;
   if(gapDays>0){
    line(gapDays===1?'Gestern fehlt im Verlauf.':'Zuletzt fehlen '+gapDays+' Tage im Verlauf.');
    line('Die Wochenübersicht gleicht die letzten sechs abgeschlossenen Tage ab.');
   }
   const energie=wochenblick(archive.tage,today);
   energie(archive.tage,archive.mehr);
   line('Neueste zuerst · Nur Tage mit Messwerten');
   const list=document.createElement('div');body.append(list);
   let count=0,previousDay;
   function more(){
    const part=archive.tage.slice(count,count+14);
    for(const d of part){
     const stamp=Date.parse(d.tag+'T00:00:00Z');
     const missing=(previousDay-stamp)/86400000-1;
     if(missing>0){
      const gap=document.createElement('p');
      gap.textContent=missing===1?'1 Tag ohne Eintrag':missing+' Tage ohne Eintrag';
      list.append(gap);
     }
     previousDay=stamp;
     const day=document.createElement('p');
     const values=[d.schlaf_min!=null?'Schlaf '+Math.floor(d.schlaf_min/60)+' h '+d.schlaf_min%60+' min':'',d.ruhepuls!=null?'Ruhepuls '+d.ruhepuls+' bpm':'',d.aktiv_kcal!=null?d.aktiv_kcal+' Aktiv-kcal':''].filter(Boolean);
     day.textContent=d.tag.split('-').reverse().join('.')+' · '+values.join(' · ');list.append(day);
    }
    count+=part.length;
    if(count<archive.tage.length)btn('Ältere Tage',()=>{body.lastElementChild.remove();more()});
    else if(archive.mehr===true&&count){
     const vor=archive.tage[count-1].tag;
     btn('Ältere Tage',async()=>{
      const next=body.lastElementChild;
      if(next.disabled||!valid(id))return;
      next.disabled=true;next.textContent='Lädt …';
      try{
       const page=await call('lesen',state.token,{vor});
       if(!valid(id))return;
       if(!Array.isArray(page.tage))throw Error();
       const tage=archiveDays(page.tage,today);
       if(tage.some(d=>d.tag>=vor)||(!tage.length&&page.mehr))throw Error();
       energie(tage,page.mehr);next.remove();archive={...page,tage};count=0;more();
      }catch{if(valid(id)){next.disabled=false;next.textContent='Ältere Tage erneut laden'}}
     });
    }
   }
   more();
  }catch{if(valid(id)){body.replaceChildren();line('Der aktuelle Stand konnte nicht bestätigt werden.');btn('Erneut prüfen',()=>view());btn('Widerrufen und löschen',confirmDelete)}}
 };
 function confirmDelete(){
  clear();line('Alle gespeicherten Tageswerte endgültig löschen und die Speicherung beenden?');
  btn('Ja, löschen',()=>view('loeschen'));btn('Abbrechen',()=>view());
 }
 // Bereits angezeigte Tage auch ohne RPC oder weiteren Klick entfernen.
 let accountGuard;
 root.forget=()=>{clearInterval(accountGuard);clear();root.open=false};
 root.ontoggle=()=>{
  clearInterval(accountGuard);
  if(!root.open||!active()){root.forget();return}
  accountGuard=setInterval(()=>{
   if(!root.isConnected||!root.open||!active())root.forget();
  },250);
  view();
 };
 function wochenblick(rows,today){
  // Feste Berliner Kalendertage. Kein Versatz durch Sommerzeit oder ausgelassene Tage.
  const byDay=new Map(rows.map(d=>[d.tag,d]));
  const days=Array.from({length:14},(_,i)=>new Date(Date.parse(today)-(14-i)*86400000).toISOString().slice(0,10));
  const box=document.createElement('article');box.className='hz-vergleich';
  const date=d=>d.slice(8)+'.'+d.slice(5,7)+'.';
  const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
  add(box,'h3','Deine letzten 7 Tage');
  add(box,'small',date(days[7])+' bis '+date(days[13])+' · Tagesmittel');
  const reihen=[];
  for(const [key,label,unit] of [['schlaf_min','Schlaf',''],['ruhepuls','Ruhepuls',' bpm'],['aktiv_kcal','Aktivenergie',' kcal']]){
   const values=days.map(day=>byDay.get(day)?.[key]);
   const prev=values.slice(0,7).filter(Number.isFinite),now=values.slice(7).filter(Number.isFinite);
   let v;
   if(key==='schlaf_min'&&window.HZK?.schlaf){
    let ziel;
    try{
     if(uid===SVU.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut){
      const plan=JSON.parse(localStorage.getItem('sv-sleep-plan-v1:'+uid));
      if(hzPlanPruefen(plan))ziel=plan.goal;
     }
    }catch{}
    v=window.HZK.schlaf({dauer:values,ziel}).vergleich;
   }
   // Die erste Nacht auch ohne Ziel zeigen. Nur der Vergleich braucht eine Basis.
   if(now.length<(key==='schlaf_min'?1:2))continue;
   const format=a=>{
    if(!a.length)return '–';
    const mean=Math.round(a.reduce((sum,n)=>sum+n,0)/a.length);
    return key==='schlaf_min'?Math.floor(mean/60)+' h '+String(mean%60).padStart(2,'0')+' min':mean.toLocaleString('de-DE')+unit;
   };
   const row=add(box,'div','');row.dataset.messreihe=key;
   add(row,'b',label);add(row,'strong',format(now));
   const plot=add(row,'div','');plot.className='hz-tage';
   const bars=add(plot,'span','');
   bars.setAttribute('role','img');
   bars.setAttribute('aria-label',label+' · '+values.map((n,i)=>date(days[i])+' '+(Number.isFinite(n)?format([n]):'ohne Messwert')).join(', '));
   // Mindestens zwölf Stunden Skala, damit ein kurzer Schlaf keinen vollen Balken ergibt.
   const max=Math.max(key==='schlaf_min'?720:1,...prev,...now);
   values.forEach((v,i)=>{
    const bar=add(bars,'i','');
    if(Number.isFinite(v))bar.style.height=Math.max(2,Math.round(v/max*28))+'px';
    else bar.className='hz-luecke';
   });
   const control=add(plot,'input','');
   control.type='range';control.min='0';control.max='13';control.step='1';control.value='13';
   control.setAttribute('aria-label',label+' · Tag auswählen');
   const reading=add(row,'output','');reading.className='hz-tagwert';
   reading.setAttribute('aria-hidden','true');
   function markDay(){
    const i=control.valueAsNumber;
    const value=Number.isFinite(values[i])?format([values[i]]):'ohne Messwert';
    const weekday=new Date(days[i]+'T12:00:00Z').toLocaleDateString('de-DE',{weekday:'short',timeZone:'Europe/Berlin'});
    const text=weekday+' '+date(days[i])+' · '+value;
    control.setAttribute('aria-valuetext',text);
    reading.textContent=text;
    bars.querySelector('[data-auswahl]')?.removeAttribute('data-auswahl');
    bars.children[i].setAttribute('data-auswahl','');
   }
   reihen.push({control,markDay,values});
   control.addEventListener('input',()=>{
    for(const reihe of reihen){
     if(reihe.control!==control)reihe.control.value=control.value;
     reihe.markDay();
    }
   });
   add(row,'small',prev.length?'Vorwoche '+format(prev)+' · '+prev.length+'/7':'Vorwoche ohne Daten');
   add(row,'small',key==='schlaf_min'?now.length+' von 7 Nächten':now.length+'/7 Tage');
   if(v&&v.art!=='Vergleichswert'){
    const detail=add(row,'details','');detail.className='hz-nacht';
    const diff=Math.abs(v.differenz).toLocaleString('de-DE');
    const delta=v.differenz===0?(v.art==='Ziel'?'Ziel erreicht':'wie üblich'):diff+' min '+(v.differenz>0?'mehr':'weniger');
    add(detail,'summary',date(days[13])+' · '+format([values[13]])+' · '+delta);
    const basis=v.art==='Ziel'?'Dein Schlafziel auf diesem Gerät':'Dein Median der vorigen 13 Tage · '+values.slice(0,13).filter(Number.isFinite).length+' Nächte';
    add(detail,'small',basis+' · '+v.min.toLocaleString('de-DE')+' min. Verglichen wird nur die Schlafdauer.');
   }
  }
  if(reihen.length){
   // Nur sichtbare Reihen bestimmen den gemeinsamen Einstieg. Fehlende Tage
   // bleiben auswählbar, auch wenn gestern noch kein Tracker synchronisiert hat.
   let startTag=days.length-1;
   while(startTag>0&&!reihen.some(r=>Number.isFinite(r.values[startTag])))startTag--;
   for(const r of reihen){r.control.value=String(startTag);r.markDay()}
   body.append(box);
  }
  // Nur bereits geladene Tage verwenden. Erst vergleichen, wenn das Kalenderfenster vollständig abgefragt ist.
  const row=box.querySelector('[data-messreihe="aktiv_kcal"]');
  const start=Date.parse(today)-28*86400000;
  const last=Array(28).fill(null);
  let detail;
  return (page,mehr)=>{
   if(!row||!window.HZK?.belastung)return;
   for(const d of page){
    const i=(Date.parse(d.tag)-start)/86400000;
    if(Number.isInteger(i)&&i>=0&&i<28)last[i]=d.aktiv_kcal??null;
   }
   const result=window.HZK.belastung({last,quelle:'kcal'});
   if(result.wochenTage!==7)return;
   if(!detail)detail=add(row,'details','');
   detail.className='hz-nacht hz-energie';
   const complete=!mehr||page.some(d=>Date.parse(d.tag)<=start);
   const sum=result.woche.toLocaleString('de-DE')+' kcal';
   const summary=detail.querySelector('summary')||add(detail,'summary','');
   const note=detail.querySelector('small')||add(detail,'small','');
   summary.textContent='7 Tage · '+sum;
   note.textContent='Summe der Aktivenergie. Kein Maß für deine Fitness.';
   if(!complete){
    note.textContent+=' Für den Vergleich unten „Ältere Tage“ laden.';
   }else if(Number.isFinite(result.verhaeltnis)){
    const delta=Math.round((result.verhaeltnis-1)*100);
    summary.textContent+=' · '+(delta>0?'+':'')+delta+' %';
    note.textContent='Vergleich mit dem Tagesmittel aus '+result.basisTage+' von 28 Tagen, auf 7 Tage hochgerechnet. Aktivenergie ist nur ein grober Hinweis auf Belastung.';
   }
  };
 }
 function archiveDays(rows,today){
  const tage=new Map();
  for(const d of rows){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(d?.tag)||d.tag>=today||
      !Number.isFinite(Date.parse(d.tag+'T00:00:00Z'))||new Date(d.tag+'T00:00:00Z').toISOString().slice(0,10)!==d.tag)continue;
   const row=tage.get(d.tag)||{tag:d.tag};
   tage.set(d.tag,row);
   for(const [key,min,max] of [['schlaf_min',1,1500],['ruhepuls',1,300],['aktiv_kcal',0,100000]]){
    const n=d[key];
    if(!Number.isInteger(n)||n<min||n>max)continue;
    // Konflikte bleiben auch bei einer dritten Kopie unklar. Andere Messwerte erhalten.
    row[key]=key in row&&row[key]!==n?null:n;
   }
  }
  return [...tage.values()].filter(row=>Object.values(row).some(Number.isFinite))
   .sort((a,b)=>b.tag.localeCompare(a.tag));
 }
 root.latest=async valid=>{
  const state=await call('stand');
  if(!valid())return null;
  if(state.darf!==true)return {unavailable:true};
  if(!state.aktiv)return null;
  if(!state.token)throw Error();
  const archive=await call('lesen',state.token,{});
  if(!valid()||!Array.isArray(archive.tage))throw Error();
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const days=archiveDays(archive.tage,today);
  if(!days.length)return {empty:true};
  const end=Date.parse(days[0].tag+'T00:00:00Z');
  const week=Array.from({length:7},(_,i)=>{
   const tag=new Date(end-(6-i)*86400000).toISOString().slice(0,10);
   return days.find(d=>d.tag===tag)||{tag};
  });
  return {...days[0],week};
 };
 root.sync=async(days,stillHere)=>{
  if(!days.length||!stillHere()||!active())return;
  try{
   const state=await call('stand');
   if(!state.aktiv||!state.token||!stillHere()||!active())return;
   const result=await call('abgleich',state.token,days);
   if(!result.ok)throw Error();
  }catch{if(stillHere()&&active())head.textContent='Mein Verlauf · Abgleich ausstehend';return}
  if(stillHere()&&active())head.textContent='Mein Verlauf';
 };
 return root;
}
// Geräteoptionen prüfen, ohne Sensoren oder eine Aufzeichnung zu starten.
function hzSportZugriff(group,os,valid){
 const cap=window.Capacitor;
 const ios=os==='ios'&&cap?.PluginHeaders?.some(h=>h.name==='SVRunGPS'&&h.methods?.some(m=>m.name==='locationAccess'));
 const gps=os==='android'?cap?.Plugins?.Project696Gps:ios?{
  checkPermissions:()=>cap.Plugins.SVRunGPS.locationAccess({request:false}),
  requestPermissions:()=>cap.Plugins.SVRunGPS.locationAccess({request:true})
 }:null;
 const options=document.createElement('div');
 options.className='hz-device-options';group.append(options);
 let revision=0,busy=false;
 const rows=[];
 if(gps?.checkPermissions&&gps.requestPermissions)rows.push({
  title:'GPS für Läufe',check:async()=>(await gps.checkPermissions()).position,
  request:()=>gps.requestPermissions({permissions:['position']}),
  done:'granted',prompt:['prompt','prompt-with-rationale'],
  hint:'App-Einstellungen → Standort → Genauer Standort'
 });
 if(typeof svPushState==='function'&&typeof svPushOn==='function')rows.push({
  title:'Mitteilungen',check:()=>svPushState(),request:()=>svPushOn(false),
  done:'on',prompt:['off'],hint:'App-Einstellungen → Mitteilungen'
 });
 group.addEventListener('toggle',async()=>{
  const rev=++revision;
  options.replaceChildren();
  const current=()=>rev===revision&&group.isConnected&&valid();
  if(!current())return;
  for(const row of rows){
   const el=document.createElement('p'),btn=document.createElement('button');
   btn.type='button';btn.textContent=row.title;
   const paint=state=>{
    if(!current())return;
    if(state===row.done){el.remove();return}
    if(state==='denied')el.textContent=row.hint;
    else if(row.prompt.includes(state))el.replaceChildren(btn);
    else el.remove();
   };
   options.append(el);
   btn.onclick=async()=>{
    if(!current()||busy)return;
    busy=true;btn.disabled=true;
    try{
     await row.request();
     if(current())paint(await row.check());
    }catch{if(current())el.textContent=row.hint}
    finally{busy=false;btn.disabled=false}
   };
   try{paint(await row.check())}catch{el.remove()}
   if(!current())return;
  }
 });
 return rows;
}
function hzHealthTour(demo,connect,source,active,live,setup){
 const link=document.createElement('button');
 link.type='button';link.className='hz-tour-link';link.textContent='Was bringt mir Health?';
 demo.append(link);
 const pages=[
  ['heim-morgen','Dein Tag in drei Ringen','Schlaf, Erholung und Belastung auf einen Blick. Tippe auf einen Ring und wische zum nächsten. Fehlende Werte bleiben offen.'],
  ['fitinn-kabine','Du entscheidest','Wähle in '+source+', was du teilst. Deine Messwerte sieht kein Mitspieler. Für den Langzeitverlauf fragen wir dich separat.'],
  ['fitinn-cardio','Jeder Trainingstag zählt','Nach fünf abgeschlossenen Fit-Inn-Trainingstagen steigst du ein Level auf. Auch ohne Uhr. '+(live?'Für Live-Puls aktiviere die Pulsübertragung deiner Uhr.':'Die Werte deiner Uhr erscheinen nach dem Abgleich.')]
 ];
 link.onclick=()=>{
  if(!active()||!link.isConnected)return;
  const dlg=document.createElement('dialog');
  dlg.className='hz-tour';dlg.setAttribute('aria-labelledby','hz-tour-title');
  dlg.innerHTML='<div class="hz-tour-pic"><button type="button" aria-label="Schließen">×</button></div><article aria-live="polite"><small></small><h2 id="hz-tour-title"></h2><p></p></article><footer><button type="button">Zurück</button><button type="button"></button></footer>';
  const [close,back,next]=dlg.querySelectorAll('button'),pic=dlg.firstElementChild;
  let index=0,point;
  const draw=i=>{
   index=Math.max(0,Math.min(pages.length-1,i));
   const [img,title,copy]=pages[index];
   pic.style.backgroundImage='linear-gradient(180deg,transparent 42%,#182020),url("./partner/'+img+'.webp")';
   dlg.querySelector('small').textContent='HEALTH   ·   '+(index+1)+' / 3';
   dlg.querySelector('h2').textContent=title;
   dlg.querySelector('p').textContent=copy;
   back.hidden=!index;next.textContent=index===2?'Jetzt freischalten':'Weiter';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dlg.querySelector('article').animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190});
  };
  function step(n){
   if(index+n<0||index+n>=pages.length)return;
   draw(index+n);if(typeof svHaptic==='function')svHaptic('light');
   if(back.hidden)next.focus({preventScroll:true});
  }
  close.onclick=()=>dlg.close();back.onclick=()=>step(-1);
  next.onclick=()=>{if(index<2)step(1);else{dlg.close();if(active()&&setup)setup();else if(active()&&connect.hasAttribute('data-activate'))connect.click()}};
  dlg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}};
  dlg.ontouchstart=e=>{point=e.touches.length===1?e.touches[0]:null};
  dlg.ontouchcancel=()=>{point=null};
  dlg.ontouchend=e=>{
   const start=point;point=null;if(!start||e.touches.length)return;
   const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY;
   if(Math.abs(x)>46&&Math.abs(x)>1.5*Math.abs(y)){if(e.cancelable)e.preventDefault();step(x<0?1:-1)}
  };
  document.body.append(dlg);draw(0);dlg.showModal();
  const timer=setInterval(()=>{if(!dlg.isConnected||!active()||!connect.hasAttribute('data-activate')){clearInterval(timer);dlg.close()}},500);
  dlg.onclose=()=>{clearInterval(timer);dlg.remove()};
 };
}
function hzDirektPuls(plugin,menuActive,onSample=null,onGap=null,onWatchSample=null){
 // During account changes the native session and the visible menu can update separately.
 const profileId=()=>typeof SVU==='undefined'?null:SVU?.id;
 const sessionId=()=>window.__SVBC_USER?.id;
 const bootId=()=>window.SVBC?.profile?.id;
 const authId=()=>window.SVBC?.user?.id;
 const auth=authId(),profile=profileId(),session=sessionId(),boot=bootId(),account=profile||session||boot;
 const active=()=>!window.__svbcOut&&(!profile||profileId()===profile)&&(!session||sessionId()===session)&&
  (!auth||authId()===auth)&&(!authId()||authId()===account)&&
  (!boot||bootId()===boot)&&(!bootId()||bootId()===account)&&
  (!profileId()||profileId()===account)&&(!sessionId()||sessionId()===account)&&menuActive();
 const root=document.createElement('details');
 root.className='hz-extra hz-archiv hz-direkt';
 root.innerHTML='<summary>Live-Puls</summary><section><p>Nur hier sichtbar. Keine Speicherung.</p><strong hidden></strong><p role="status"></p><button type="button">Sensor auswählen</button></section>';
 const button=root.querySelector('button'),value=root.querySelector('strong'),status=root.querySelector('[role=status]');
 const device=plugin?hzSensorGuide(value,'Sensor auswählen'):null;
 button.hidden=!plugin;
 let current,resumeTicket;
 function stop(message=''){
  resumeTicket=null;
  const old=current;current=null;
  clearInterval(old?.guard);clearTimeout(old?.expiry);clearTimeout(old?.silent);clearTimeout(old?.waiting);clearTimeout(old?.retry);
  old?.cleanup?.();
  old?.abmelden?.();
  value.textContent='';value.hidden=true;status.textContent=message;
  button.textContent='Sensor auswählen';
  if(old)onGap?.();
 }
 const watchOwner=()=>{
  if(typeof SVU==='undefined'||!SVU?.id||SVU.jugend_spieler||window.__svbcOut||
    window.SVBC?.profile?.jugend_spieler||window.__SVBC_USER?.jugend_spieler||(window.__SVBC_USER?.id&&window.__SVBC_USER.id!==SVU.id)||
    (typeof jkIstKind==='function'&&jkIstKind())||(typeof fiJugend==='function'&&fiJugend()))return null;
  return SVU.id;
 };
 const owner=watchOwner(),source=typeof fwWatchSource==='function'&&fwWatchSource();
 if(owner&&source&&typeof fwGurtWach==='function'){
  const watch=document.createElement('button');
  watch.type='button';watch.dataset.watchSource=source.name;
  if(!source.apple)watch.dataset.galaxy='';
  watch.textContent=source.name;button.after(watch);
  watch.onclick=()=>{
   if(current||!active()||!root.open||watchOwner()!==owner)return;
   if(FW.gurt||FW.koppelt||FW.watchPulse){status.textContent='Sensor im Training aktiv.';return}
   resumeTicket=null;
   const link=current={epoch:0,request:source.request(owner)};
   const valid=()=>current===link&&root.isConnected&&root.open&&active()&&watchOwner()===owner&&!FW.gurt&&!FW.koppelt&&!FW.watchPulse;
   const suspended=()=>unwatch.suspended()||HZ.nativePaused;
   const wake=()=>{
    if(current!==link)return;
    if(suspended()){
     if(link.sleeping)return;
     // Während der Sperre darf die Uhr nicht abgefragt werden. Nur aktive Suchzeit zählen.
     if(link.retryUntil)link.remaining=Math.max(0,Math.min(link.retryUntil-Date.now(),link.retryTick-performance.now()));
     link.sleeping=true;link.epoch++;link.busy=false;
     clearTimeout(link.expiry);
     value.hidden=true;value.textContent='';status.textContent='';
     onGap?.();return;
    }
    if(!link.sleeping)return;
    link.sleeping=false;link.resumedAt=performance.now();
    if(link.remaining!==undefined){
     link.retryUntil=Date.now()+link.remaining;
     link.retryTick=performance.now()+link.remaining;
     delete link.remaining;
    }
    status.textContent='Suche Uhr …';void poll();
   };
   const unwatch=fwGurtWach(wake);
   link.cleanup=()=>{unwatch();watch.hidden=false;button.hidden=!plugin};
   watch.hidden=true;button.hidden=false;button.textContent='Trennen';status.textContent=source.apple?fwAppleWatchHint():'Suche Uhr …';
   // Die monotone Frist begrenzt die Suche auch bei zurückgestellter Systemzeit.
   const expired=()=>link.retryUntil&&(Date.now()>=link.retryUntil||performance.now()>=link.retryTick);
   const beginRetry=()=>{
    if(link.retryUntil)return;
    link.retryUntil=Date.now()+60000;link.retryTick=performance.now()+60000;
   };
   const gap=error=>{
    if(current!==link)return;
    if(suspended()){wake();return}
    if(!valid()){stop();return}
    if(error?.code==='account'||error?.message==='Health-Konto prüfen'){stop('Health mit diesem Konto verbinden.');return}
    clearTimeout(link.expiry);
    if(!value.hidden){value.hidden=true;value.textContent='';onGap?.()}
    beginRetry();
    if(expired()){stop('Uhr getrennt.');return}
    const hint=source.apple?fwAppleWatchHint(error?.code||(link.seen?'waiting':'')):link.seen?'Verbinde Uhr erneut …':'Starte 696 auf der Uhr. Tippe auf Puls, dann auf das Herz und „Teilen“. Die Suche läuft weiter.';
    if(status.textContent!==hint)status.textContent=hint;
   };
   const poll=async()=>{
    if(current!==link)return;
    if(suspended()){wake();return}
    if(!valid()){stop();return}
    if(expired()){stop('Uhr getrennt.');return}
    const elapsed=()=>Math.max(Date.now()-link.sent,performance.now()-link.tick);
    if(link.busy){
     if(elapsed()<15000)return;
     beginRetry();
     status.textContent='Keine Antwort · Verbinde Uhr erneut …';
    }
    const epoch=++link.epoch;link.busy=true;
    link.sent=Date.now();link.tick=performance.now();
    try{
     const sample=await source.api.watchPulse(link.request);
     if(current!==link||epoch!==link.epoch)return;
     if(suspended()){wake();return}
     if(!valid()){stop();return}
     if(expired()){stop('Uhr getrennt.');return}
     const {ageMillis,bpm}=sample;
     const age=ageMillis+elapsed();
     if(!Number.isInteger(ageMillis)||ageMillis<0||age>=15000||Date.now()<link.sent||!Number.isInteger(bpm)||bpm<25||bpm>250)throw Error();
     // Eine neue Anfrage kann noch den Wert aus der Zeit vor dem Entsperren liefern.
     if(link.resumedAt!=null&&ageMillis>performance.now()-link.resumedAt){
      if(value.hidden)gap();
      return;
     }
     // Eine ältere Messung darf weder die Anzeige ersetzen noch deren Ablauf verschieben.
     if(!value.hidden&&link.lastWatch&&ageMillis>link.lastWatch.age+Math.max(Date.now()-link.lastWatch.time,performance.now()-link.lastWatch.tick))return;
     if(source.apple&&typeof svWatchTraining==='function')svWatchTraining(owner,link.sent-ageMillis);
     // Das native Messalter gilt bei Empfang. Nur die Ablaufgrenze rechnet konservativ ab Anfragebeginn.
     link.lastWatch={time:Date.now(),tick:performance.now(),age:ageMillis};
     clearTimeout(link.expiry);
     link.seen=true;link.retryUntil=0;
     link.expiry=setTimeout(gap,15000-age);
     value.hidden=false;value.textContent=bpm+' bpm';if(status.textContent!=='Live · '+source.name)status.textContent='Live · '+source.name;
     onWatchSample?.(bpm,link.lastWatch.time-ageMillis);
    }catch(error){if(epoch===link.epoch)gap(error)}
    finally{if(epoch===link.epoch)link.busy=false}
   };
   link.guard=setInterval(poll,4000);void poll();
  };
 }
 root.stop=stop;
 // Nur für den kurzen Wechsel aus Free Run in die darüberliegende Health-Seite.
 // Die Sensor-ID bleibt flüchtig und gilt nur für diese Instanz und einen Versuch.
 const trainingAktiv=()=>!!(FW.gurt||FW.koppelt||FW.watchPulse);
 root.pauseForHealth=()=>{
  const id=current?.deviceId;
  stop();
  if(!id)return null;
  const ticket=resumeTicket={};
  return ()=>{
   if(ticket!==resumeTicket)return;
   resumeTicket=null;
   if(current||!active()||!root.open||!root.isConnected||!root.getClientRects().length||
      document.hidden||HZ.nativePaused||trainingAktiv())return;
   void connect(id);
  };
 };
 root.ontoggle=()=>{if(!root.open)stop()};
 button.onclick=async()=>{
  if(current){stop();return}
  if(!active()||!root.open)return;
  if(trainingAktiv()){status.textContent='Der Sensor ist im Training aktiv.';return}
  if(!device)return;
  device.closest('details').open=false;
  await connect();
 };
 async function connect(reconnectId=null){
  resumeTicket=null;
  const link=current={};
  const noSignal='Kein Signal · Prüfe die Pulsübertragung am Sensor.';
  const suspended=()=>!!(link.appInactive||link.nativeInactive||link.pageHidden||document.hidden||HZ.nativePaused);
  const stale=()=>{
   const age=Date.now()-link.receivedAt;
   return age<0||age>3000||performance.now()-link.receivedTick>3000;
  };
  const expire=()=>{
   if(current!==link||value.hidden)return;
   clearTimeout(link.expiry);link.stableSince=null;
   const late=!suspended()&&Math.max(Date.now()-link.receivedAt,performance.now()-link.receivedTick)>=12000;
   value.hidden=true;value.textContent='';status.textContent=late?noSignal:'Warte auf ein neues Signal …';
   onGap?.();
  };
  // Beim Einfrieren der WebView laufen weder Guard noch Ablaufzeit zuverlässig.
  const suspend=event=>{
   if(current!==link)return;
   if(!active()){stop();return}
   // Das native Pausensignal kann vor visibilitychange und vor dem ersten Puls kommen.
   // Fokus allein hebt die Sperre nicht auf.
   if(event.type==='sv-app-active')link.appInactive=event.detail===false;
   if(event.type==='sv-native-pause')link.nativeInactive=true;
   if(event.type==='sv-native-resume')link.nativeInactive=false;
   if(event.type==='pagehide')link.pageHidden=true;
   if(event.type==='pageshow')link.pageHidden=false;
   // Keep only the selected sensor ID during a lock. A new subscription prevents
   // queued packets from the previous connection being shown as fresh readings.
   if(!link.parked&&link.deviceId&&account&&(link.pageHidden||link.nativeInactive||HZ.nativePaused||document.hidden)){
    link.parked=true;
    clearTimeout(link.expiry);clearTimeout(link.silent);
    link.abmelden?.();link.abmelden=null;
    value.hidden=true;value.textContent='';status.textContent='';onGap?.();
   }
   if(link.parked){
    if(suspended())return;
    if(!root.open||!root.isConnected||!root.getClientRects().length||FW.gurt||FW.koppelt||FW.watchPulse){stop();return}
    const id=link.deviceId;
    stop();void connect(id);return;
   }
   if(suspended()){
    if(link.silent!=null){
     clearTimeout(link.silent);link.silent=null;link.resumeWatch=true;
    }
   }else if(link.resumeWatch&&valid()){
    link.resumeWatch=false;
    waitForSignal();
   }
   if(value.hidden)return;
   const pause=event.type==='pagehide'||event.type==='sv-native-pause'||
    (event.type==='visibilitychange'&&document.hidden)||(event.type==='sv-app-active'&&event.detail===false);
   // Nach dem Auftauen kann das Rückkehrereignis vor dem überfälligen Timer eintreffen.
   if(pause||!active()||stale())expire();
  };
  const events=['pagehide','sv-native-pause','sv-app-active','pageshow','sv-native-resume','focus'];
  document.addEventListener('visibilitychange',suspend);
  for(const name of events)window.addEventListener(name,suspend);
  link.cleanup=()=>{
   document.removeEventListener('visibilitychange',suspend);
   for(const name of events)window.removeEventListener(name,suspend);
  };
  const valid=()=>current===link&&!link.parked&&!trainingAktiv()&&root.open&&root.isConnected&&active()&&!HZ.nativePaused&&!document.hidden&&root.getClientRects().length>0;
  const interrupted=()=>stop(root.open&&(HZ.nativePaused||document.hidden)?'Live-Puls unterbrochen. Wähle den Sensor erneut.':'');
  const lost=reason=>{
   if(link!==current||link.parked)return;
   if(!valid()){interrupted();return}
   if(reason||(reconnectId&&!link.recovered)||!link.deviceId){stop(reason||'Verbindung getrennt.');return}
   const id=link.deviceId;
   stop('Signal verloren · Verbinde erneut …');
   const pending=current={};
   button.textContent='Abbrechen';
   pending.retry=setTimeout(()=>{
    if(current!==pending)return;
    if(!root.open||!root.isConnected||!active()||HZ.nativePaused||document.hidden||!root.getClientRects().length||trainingAktiv()){stop();return}
    connect(id);
   },1500);
  };
  button.textContent='Abbrechen';status.textContent=reconnectId?'Verbinde erneut …':'Wähle deinen Sensor aus.';
  link.guard=setInterval(()=>{
   if(link!==current)return;
   if(link.parked){
    if(!active()||!root.open||!root.isConnected)stop();
    else if(!suspended())suspend({type:'visibility-check'});
    return;
   }
   if(!valid())interrupted();
   else if(!value.hidden&&stale())expire();
  },500);
  link.waiting=setTimeout(()=>{if(link===current)stop('Keine Verbindung. Prüfe Bluetooth und die Pulsübertragung.')},60000);
  // Die Verbindung kann bestehen, obwohl der Sensor keine Messwerte sendet.
  const waitForSignal=()=>{
   clearTimeout(link.silent);
   link.silent=null;
   link.resumeWatch=suspended();
   if(link.resumeWatch)return;
   link.silent=setTimeout(()=>{
    link.silent=null;
    if(!valid()||suspended())return;
    if(!value.hidden&&stale())expire();
    if(current===link&&value.hidden)status.textContent=noSignal;
   },12000);
  };
  link.read=(bpm,reason)=>{
   if(!valid()){lost();return}
   if(suspended())return;
   clearTimeout(link.expiry);clearTimeout(link.silent);link.silent=null;link.resumeWatch=false;
   link.hasPacket=true;
   if(!Number.isInteger(bpm)||bpm<1||bpm>300){
    link.stableSince=null;value.hidden=true;value.textContent='';status.textContent=reason==='Sitz des Gurts prüfen'?'Hautkontakt prüfen · Sensor neu anlegen.':
     reason==='Messwert fehlt'?'Messwert fehlt · Signal prüfen.':'Kein gültiger Messwert.';
    onGap?.();return
   }
   // Nach einem blockierten Timer kann das nächste Paket zuerst eintreffen.
   // Das alte Intervall vor dem Überschreiben der Zeitstempel abschließen.
   if(!value.hidden&&stale())expire();
   // Erst nach zehn Sekunden durchgehendem Signal einen neuen Versuch zulassen.
   if(reconnectId&&!link.recovered){
    const now=performance.now();
    if(link.stableSince==null||now-link.lastSample>3000)link.stableSince=now;
    link.lastSample=now;
    link.recovered=now-link.stableSince>=10000;
   }
   link.receivedAt=Date.now();link.receivedTick=performance.now();waitForSignal();
   value.hidden=false;value.textContent=bpm+' bpm';status.textContent='Live · Bluetooth';
   link.expiry=setTimeout(expire,3001);
   onSample?.(bpm);
  };
  try{
   link.deviceId=await fwGurtNativ(plugin,valid,lost,link,reconnectId);
   if(!valid()){link.abmelden?.();lost();return}
   clearTimeout(link.waiting);button.textContent='Trennen';
   if(value.hidden&&!link.hasPacket){status.textContent='Verbunden · Warte auf Puls …';waitForSignal()}
  }catch(error){
   if(current!==link)return;
   if(/permission|not authorized|unauthorized|securityexception/i.test(error?.message||'')){
    stop('Erlaube Bluetooth in den App-Einstellungen und wähle den Sensor erneut.');
   }else stop(error?.message==='Bluetooth disabled'?'Bluetooth ist aus. Schalte es ein und wähle den Sensor.':'Keine Verbindung. Prüfe Bluetooth und die Pulsübertragung.');
  }
 }
 return root;
}
function hzSensorGuide(before,action){
 before.insertAdjacentHTML('beforebegin','<details class="hz-sensor-help"><summary>Wie starte ich die Übertragung?</summary><label>Gerät<select><option>Fitbit Air</option><option>Fitbit Charge 6</option><option>Pixel Watch ab 2</option><option>WHOOP</option><option>Garmin</option><option>Polar</option><option>Andere Uhr oder Sensor</option></select></label><ol></ol></details>');
 const help=before.previousElementSibling;
 const device=help.querySelector('select'),steps=help.querySelector('ol');
 const guides=[
  ['Öffne Google Health und tippe auf „Verbindungen“.','Wähle Fitbit Air und dann „Herzfrequenz teilen“.','Halte den Tracker nah ans Handy und tippe auf „Jetzt starten“.','Kehre hierher zurück und tippe auf „Sensor auswählen“.'],
  ['Wische auf dem Zifferblatt nach unten und öffne „HF-Übertragung“.','Tippe hier auf „Sensor auswählen“ und wähle Charge 6.','Bestätige auf dem Tracker mit „Teilen“ und „Starten“.'],
  ['Wische auf der Uhr nach unten und öffne „Connected Fitness“.','Tippe hier auf „Sensor auswählen“.','Bestätige die Verbindung auf der Uhr.'],
  ['Öffne in WHOOP die Geräteeinstellungen.','Aktiviere „HR Broadcast“.','Tippe hier auf „Sensor auswählen“ und wähle WHOOP.'],
  ['Prüfe, ob deine Garmin den Puls per Bluetooth senden kann. ANT+ allein reicht nicht.','Aktiviere „Herzfrequenz senden“.','Tippe hier auf „Sensor auswählen“ und wähle deine Garmin.'],
  ['Lege den Polar-Brustgurt an oder aktiviere auf einer kompatiblen Polar-Uhr den HF-Sensormodus.','Tippe hier auf „Sensor auswählen“ und wähle Polar.','Bestätige die Kopplung, falls die Uhr danach fragt.'],
  ['Suche im Sportmenü nach „Herzfrequenz senden“ oder „Broadcast HR“.','Aktiviere die Übertragung und wähle hier den Sensor aus.','Ohne Bluetooth-Pulsübertragung nutze die synchronisierten Werte unter „Meine Werte“.']
 ];
 device.onchange=()=>steps.replaceChildren(...guides[device.selectedIndex].map(text=>{
  const li=document.createElement('li');li.textContent=text.replaceAll("Sensor auswählen",action);return li;
 }));
 device.onchange();
 return device;
}
function hzPulspunkt(data,now,os='android'){
 const bpm=data?.sampleBpm,time=data?.sampleTime;
 if(!Number.isSafeInteger(time)||time<=0||time>now||now-time>=86400000||
    !Number.isInteger(bpm)||bpm<1||bpm>300)return null;
 const box=document.createElement('p');
 box.className='hz-pulspunkt';
 const stamp=new Date(time).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const value=document.createElement('b');
 value.textContent=bpm+' bpm';
 box.append(value,document.createTextNode('Gemessen am '+stamp+' Uhr · '+(os==='ios'?'Apple Health':'Health Connect')));
 return box;
}

function hzVorschau(home,hello,kind){
  const u=typeof SVU!=='undefined'&&SVU;
  const old=hello.querySelector('.hz-super');
  if(!u?.id||u.role!=='admin'||u.jugend_spieler||kind||window.__svbcOut){
    old?.remove();HZ.view=null;return null;
  }
  if(HZ.view?.uid!==u.id){
    old?.remove();
    const v=HZ.view={uid:u.id,key:'sv-view:'+u.id,on:true};
    try{v.on=localStorage.getItem(v.key)!=='off'}catch{}
    (async()=>{
      try{
        const {data,error}=await SVB.sb.rpc('sv_superview');
        if(error||!data?.ok||HZ.view!==v||SVU?.id!==v.uid||window.__svbcOut)return;
        v.ready=true;v.plan=data.plan;v.elf=data.elf;hzOrdnen();
      }catch{}
    })();
  }
  const v=HZ.view;
  if(!v.ready)return null;
  if(!old){
    const btn=document.createElement('button');btn.type='button';btn.className='hz-super';
    btn.setAttribute('role','switch');btn.textContent='Superview';btn.append(document.createElement('i'));
    hello.firstElementChild.append(btn);
    btn.onclick=()=>{
      if(v!==HZ.view||v.uid!==SVU?.id)return;
      v.on=!v.on;
      try{localStorage.setItem(v.key,v.on?'on':'off')}catch{}
      home.dataset.bereich=v.on?'gesundheit':'orga';hzOrdnen();
    };
  }
  hello.querySelector('.hz-super').setAttribute('aria-checked',String(v.on));
  return v;
}
function hzPlanVorschau(row,v){
  if(v!==HZ.view||!v?.on||v.uid!==SVU?.id||!v.plan)return;
  const d=document.createElement('dialog'),p=v.plan;
  d.className='hz-read';d.setAttribute('aria-label','Fit-Inn Vorschau');
  d.innerHTML='<button autofocus>Schließen</button><small>Fit-Inn · Vorschau</small><h2></h2><p></p>';
  d.querySelector('button').onclick=()=>d.close();
  d.querySelector('h2').textContent=p.titel;
  d.querySelector('p').textContent=p.saetze+' Sätze · '+p.wdh_von+' bis '+p.wdh_bis+' Wiederholungen · '+p.pause_s+' s Pause';
  for(const [i,pair] of (p.paare||[]).entries()){
    const item=document.createElement('section');item.textContent=(i+1)+'. '+(pair||[]).join(' / ');d.append(item);
  }
  row.append(d);d.onclose=()=>d.remove();d.showModal();
}

function hzRollenErneut(){
 const r=HZ.rollen;
 if(!r||(!r.fehler&&r.role===SVU?.role&&Date.now()-r.stand<300000)||r.laden||window.__svbcOut||r.uid!==SVU?.id||document.hidden||navigator.onLine===false)return;
 r.neu=true;
 hzOrdnen();
}
window.addEventListener('online',hzRollenErneut);
window.addEventListener('sv-native-resume',hzRollenErneut);
window.addEventListener('sv-app-active',e=>{if(e.detail===true)hzRollenErneut()});
document.addEventListener('visibilitychange',hzRollenErneut);
function hzMeineRollen(home,hello,junior){
 const uid=SVU?.id;
 let nav=hello.querySelector('.hzRessorts')||home.querySelector(':scope > .hzRessorts');
 const clear=()=>{nav?.remove()};
 const restoreEntries=()=>{
  for(const entry of home.querySelectorAll('#svHeute .ht-liste button[data-hz-promoted]'))entry.removeAttribute('data-hz-promoted');
 };
 home.hzPrio=null;
 if(!uid||junior||window.__svbcOut||typeof SVB==='undefined'||!SVB.sb?.from||!SVB.sb?.rpc){HZ.rollen?.abbruch?.abort();HZ.rollen=null;clear();restoreEntries();return false}
 if(HZ.rollen?.uid!==uid||HZ.rollen.role!==SVU.role||HZ.rollen.neu){
  clear();restoreEntries();nav=null;
  HZ.rollen?.abbruch?.abort();
  const alt=HZ.rollen?.uid===uid&&HZ.rollen.role===SVU.role?HZ.rollen:null;
  const state=HZ.rollen={uid,role:SVU.role,player:!!alt?.player,keys:[],laden:true,versuch:alt?.fehler?alt.versuch+1:1};
  const valid=()=>HZ.rollen===state&&SVU?.id===uid&&SVU.role===state.role&&!window.__svbcOut;
  const controller=state.abbruch=new AbortController();
  const stop=new Promise(resolve=>controller.signal.addEventListener('abort',()=>resolve(null),{once:true}));
  const timer=setTimeout(()=>controller.abort(),12000);
  // Bei einem Teilfehler bleibt die Antwort der anderen Abfrage nutzbar.
  const load=async build=>{
   if(!valid()||controller.signal.aborted)return null;
   const query=build();
   return Promise.race([stop,query.abortSignal?query.abortSignal(controller.signal):query]);
  };
  const functions=load(()=>SVB.sb.from('person_funktionen').select('bereich,stufe').eq('user_id',uid));
  const membership=load(()=>SVB.sb.rpc('meine_mannschaft'));
  // Die bestätigte Mannschaft braucht nicht auf die Liste der Zusatzfunktionen zu warten.
  membership.then(answer=>{
   if(!valid()||state.player||state.role!=='planer'||answer?.error||answer?.data?.ok!==true||!answer.data.ich)return;
   state.player=true;hzOrdnen();
  },()=>{});
  Promise.allSettled([functions,membership]).then(([f,m])=>{
   clearTimeout(timer);delete state.abbruch;
   if(!valid()){if(HZ.rollen===state)HZ.rollen=null;return}
   state.laden=false;state.stand=Date.now();
   const rollen=f.value?.data;
   const rollenOk=!f.value?.error&&Array.isArray(rollen)&&rollen.every(r=>typeof r?.bereich==='string');
   const team=m.value?.data;
   const teamOk=!m.value?.error&&(team?.ok===false||team?.ok===true&&!!team.ich);
   state.fehler=!rollenOk||!teamOk;
   if(state.fehler&&state.versuch<=3){
    setTimeout(()=>{if(valid())hzRollenErneut()},[3000,15000,60000][state.versuch-1]);
   }
   state.keys=rollenOk?rollen.filter(r=>['helfer','stellv','leitung'].includes(r.stufe)).map(r=>r.bereich):[];
   state.player=teamOk&&team.ok===true;
   hzOrdnen();
  });
 }
 const state=HZ.rollen;
 if(home.dataset.bereich==='gesundheit'){clear();restoreEntries();return state.player}
 const fach=()=>typeof s115Fachziele==='function'&&s115Fachziele().length>0;
 const allowed=k=>k==='studio'&&fach()?true:k==='finanzen'?typeof svDarf==='function'&&svDarf(k)===true:typeof svTabAllowed==='function'&&svTabAllowed(k)===true;
 const entries=[
 ['finanzen','Finanzen','Konto und Zahlungsplan','ressort-konto'],
 ['sponsoring','Partner','Firmen und Verträge','ressort-verbund'],
 ['studio','Kommunikation','Medien und Werkzeuge','ressort-studio'],
 ['plakat','Spieltagsstudio','Plakate und Beiträge','stadion-abend'],
 ['veranstaltungen','Veranstaltungen','Termine und Helfer','ressort-events'],
 ['kasse','Kasse','Kassenbereich','ressort-reserve'],
 ['scout','Scouting','Spieler beobachten','orga-taktik'],
 ['kader','Kader','Planung','r-trikot']
 ].filter(([k])=>{
   const access=typeof svDarf==='function'&&svDarf(k==='studio'?'studio:social':k)===true;
   const assigned=state.keys.includes(({scout:'scouting',veranstaltungen:'orga'})[k]||k);
   return (assigned||(k==='studio'&&fach())||(['studio','sponsoring','finanzen'].includes(k)&&access)||SVU.role==='admin')&&allowed(k);
 });
 // Nur lokale Tageszähler. Die Rollenprüfung oben bleibt maßgeblich.
 const storage='sv_orga_prio_1:'+uid;
 const lokalAktiv=()=>{try{return localStorage.getItem(storage)!=='off'}catch{return false}};
