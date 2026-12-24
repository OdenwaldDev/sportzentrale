   el('small',saetze+' × '+wdh+(['Laufende Ausfallschritte','Kettlebell-Rudern','Kabelzug-Rotation'].includes(name)?' gesamt · '+wdh/2+' je Seite':''),row);
   picture(name,row);
   return {name,saetze,wdh,kg:['Pogo Jumps','Laufende Ausfallschritte'].includes(name)?0:''}
  });
  el('p',field,dlg,'fe-tip');
  btn('Plan anpassen',()=>edit({titel:title,uebungen},()=>preview(plan)),dlg,'fe-main');
  const info=plan[6];
  if(info){
   const box=el('div','',dlg,'fe-info');
   for(const [k,t] of [['Last',info.last],['Pause',info.pause],['Pro Woche',info.woche]]){const r=el('p','',box);el('b',k+': ',r);r.append(t)}
   el('p',info.beleg,box,'fe-beleg');
   el('small','Steigern: Gelingen alle Sätze zweimal hintereinander sauber, nimm beim nächsten Mal ein kleines Stück mehr. Bei Schmerzen abbrechen, die App stellt keine Diagnose.',box);
   for(const [t,u] of info.quellen){const a=el('a',t,box);a.href=u;a.rel='noopener noreferrer';a.target='_blank'}
  }else{
   el('small','Eigener Studiovorschlag für Erwachsene. Die Satzangaben sind anpassbar.');
   const a=el('a','Studie lesen');a.href=url;a.rel='noopener noreferrer';a.target='_blank'
  }
 }
 function deviceChoice(){
  const box=el('details','',dlg,'fe-device');
  const label=el('summary','',box);
  el('small','Auf deinem eigenen Gerät kannst du Zeit, Gewicht, Wiederholungen und Einschätzung nach einem Neustart wiederherstellen. Entwürfe verfallen nach einer Stunde ab Satzstart, sonst nach sechs Stunden. Die Wahl bleibt für dieses Konto auf dem Gerät.',box);
  const status=el('small','',box);status.setAttribute('role','status');
  const toggle=btn('',()=>{
   const next=!fwEigenGeraet(owner);
   const ok=fwEigenGeraet(owner,next);
   refresh();
   status.textContent=ok?(next?'Gerätesicherung eingeschaltet.':'Gerätekopie entfernt. Der aktuelle Tab bleibt erhalten.'):'Gerätespeicher nicht verfügbar. Bitte prüfe die Browsereinstellungen.'
  },box);
  function refresh(){
   const on=fwEigenGeraet(owner);
   label.textContent=on?'Gerätesicherung aktiv':'Nach Neustart fortsetzen';
   toggle.textContent=on?'Ausschalten und Kopie löschen':'Auf diesem Gerät sichern'
  }
  refresh()
 }
 function progress(parent,n,total){
  const bar=el('progress','',parent,'fe-progress');
  bar.max=total;bar.value=n;
  bar.setAttribute('aria-label','Gespeicherte Sätze');
  bar.setAttribute('aria-valuetext',n+' von '+total+' gespeichert')
 }
 function home(){
  fwEigenEntwurf(owner,null);
  page('Meine Pläne');
  const current=state.offen;
  const hero=el('section','',dlg,'fe-cover');
  const title=dlg.querySelector('h2');
  hero.append(title);title.focus({preventScroll:true});
  if(current){
   const list=sets(current),n=current.saetze.length,next=list[n];
   title.textContent=current.titel;
   el('small',next?next.name+' · Satz '+next.nr+' von '+next.saetze:'Alle Sätze erfasst',hero);
   progress(hero,n,list.length);
   el('small',n+' von '+list.length+' Sätzen gespeichert',hero);
   const go=btn('Fortsetzen',()=>send('lesen',{plan:current.plan},train),hero,'fe-main');
   go.setAttribute('aria-label','Fortsetzen · '+current.titel)
  }else{
   if(!state.plaene.length)el('small','Starte mit einer Vorlage oder erstelle deinen eigenen Plan.',hero);
   btn('+ Neuer Plan',()=>edit(),hero,'fe-main')
  }
  for(const p of state.plaene){
   const b=btn(p.titel,()=>send('lesen',{plan:p.id},r=>detail(r.plaene.find(x=>x.id===p.id))),dlg,'fe-plan');
   const count=sets(p).length;
   el('small',p.uebungen.length+(p.uebungen.length===1?' Übung':' Übungen')+' · '+count+(count===1?' Satz':' Sätze'),b);
   const last=state.verlauf.find(l=>l.plan===p.id);
   if(last)el('small','Zuletzt am '+date(last.ende),b,'fe-last')
  }
  if(current)btn('+ Neuer Plan',()=>edit());
  // Trainingsbegleiter (svm160): Vorschläge zu eigenen Plänen; nach einer Entscheidung den Stand neu lesen.
  if(typeof fbKarte==='function')fbKarte(dlg,{anker:hero,nurEigen:true,danach:()=>{if(alive()&&!busy)send('lesen',{},home)}});
  const templates=btn('Fußballpläne',library,dlg,'fe-plan fe-library');el('small','Sprint · Zweikampf · Schussstärke',templates);
  if(state.verlauf.length)btn('Letzte Einheiten',()=>send('lesen',{},()=>history()),dlg);
  deviceChoice()
 }
 function history(){
  page('Letzte Einheiten',home);
  for(const l of state.verlauf)btn(date(l.ende)+' · '+l.titel,()=>summary(l,history))
 }
 function teamHint(){
  if(FW.wahl?.art!=='coach')return '';
  const schedule=standalone?restoredCalendar:FW.d;
  const day=svTageslage(schedule||{},'senior','fit','offen','frei');
  if(day.pause)return day.text;
  if(day.planOffen||schedule?.termineVeraltet)return 'Prüfe zuerst die Teamtermine. Der Kalender ist nicht aktuell.';
  return '';
 }
 function ratingDifference(s,old){
  if(!Object.hasOwn(ratings,s.feedback)||!Object.hasOwn(ratings,old.feedback))return '';
  return s.feedback===old.feedback?'Beide Male „'+ratings[s.feedback]+'“':
   'Vorher „'+ratings[old.feedback]+'“, diesmal „'+ratings[s.feedback]+'“';
 }
 function comparisonSession(latest,history){
  const day=date(latest.ende);
  return history.find(entry=>date(entry.ende)!==day)||history[0];
 }
 function setDifference(s,old){
  const d=s.wdh-old.wdh;
  if(s.kg!==old.kg)return d?'Gewicht und Wiederholungen geändert':
   kg(Math.abs(s.kg-old.kg))+(s.kg>old.kg?' mehr':' weniger')+' bei gleicher Wiederholungszahl';
  return d===0?'Gleiche Wiederholungen und gleiches Gewicht':Math.abs(d)+(Math.abs(d)===1?' Wiederholung':' Wiederholungen')+(d>0?' mehr':' weniger')+' bei gleichem Gewicht';
 }
 function detail(p){
  if(!p)return home();
  page(p.titel,load);
  const advice=teamHint();
  if(advice)el('p',advice,dlg,'fe-tip');
  const eid=crypto.randomUUID();
  if(!state.offen)btn('Training starten',()=>send('start',{...ref(p),einheit:eid},train),dlg,'fe-main');
  else {
   if(state.offen.plan!==p.id)el('small','Schließe zuerst die laufende Einheit ab, um diesen Plan zu starten.');
   btn('Fortsetzen · '+state.offen.titel,()=>send('lesen',{plan:state.offen.plan},train),dlg,'fe-main')
  }
  const recent=state.verlauf.filter(l=>l.plan===p.id&&comparable(l,p)&&l.ende)
   .sort((a,b)=>Date.parse(b.ende)-Date.parse(a.ende));
  const latest=recent[0];
  if(latest){
   const count=latest.saetze.length,total=sets(p).length;
   const recap=el('details','',dlg,'fe-recap');
   el('summary','Letztes Training · '+count+' von '+total+' Sätzen',recap);
   el('small',date(latest.beginn)+' · '+new Date(latest.beginn).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})+' Uhr',recap);
   progress(recap,count,total);
   let pos=0;
   for(const exercise of p.uebungen){
    const recorded=latest.saetze.slice(pos,pos+exercise.saetze);
    const line=el('div','',recap);
    el('span',exercise.name,line);
    el('b',recorded.length?recorded.length+' von '+exercise.saetze:'Nicht erfasst',line);
    const difficult=recorded.flatMap((set,i)=>set.feedback==='schwer'?[i+1]:[]);
    if(difficult.length)el('small','Zu schwer · '+(difficult.length===1?'Satz ':'Sätze ')+difficult.join(', '),line);
    pos+=exercise.saetze;
   }
  }
  let offset=0;
  for(const x of p.uebungen){
   const row=el('div',x.name,dlg,'fe-row');el('small',x.saetze+' × '+x.wdh+' · '+kg(x.kg),row);
   if(Object.hasOwn(motions,x.name)){
    const demo=el('details','',row,'fe-motion');
    el('summary','Bewegung ansehen',demo);
    demo.ontoggle=()=>{if(demo.open&&demo.isConnected&&!demo.querySelector('button'))picture(x.name,demo)};
   }
   // Gleiche Namen können im Plan mehrfach vorkommen. Die Satzposition zählt.
   const sessions=recent.filter(l=>l.saetze.length>offset).slice(0,5);
   if(sessions.length){
    const history=el('details','',row,'fe-exercise-log');
    el('summary','Meine Sätze · '+sessions.length+(sessions.length===1?' Einheit':' Einheiten'),history);
    if(!state.offen){
     const dates=reserveDays(sessions,offset,x);
     if(dates){
      el('small','Zwei Trainingstage mit Reserve',row,'fe-reserve');
      el('small',dates+' · Alle Sätze wie geplant und jedes Mal mit Reserve bewertet.',history);
     }
     const current=sessions[0].saetze.slice(offset,offset+x.saetze);
     const heavy=current.findIndex(s=>s.feedback==='schwer');
     const below=current.findIndex((s,i)=>{
      const old=sessions[1]?.saetze[offset+i];
      return old&&s.kg===x.kg&&old.kg===x.kg&&s.wdh<x.wdh&&old.wdh<x.wdh;
     });
     const index=heavy>=0?heavy:below;
     if(index>=0){
      const repeated=heavy>=0&&repeatedHeavy(sessions,offset,x.saetze);
      const reason=repeated?'In beiden letzten Einheiten war dir mindestens ein Satz zu schwer. Prüfe Gewicht und Wiederholungen.':'Satz '+(index+1)+' · '+(heavy>=0?'Beim letzten Mal zu schwer.':
       'Zweimal weniger als die geplanten '+x.wdh+' Wiederholungen bei gleichem Gewicht.');
      const target={exercise:x,reason};
      const parent=repeated?row:history;
      el('small',reason,parent);
      btn('Übung anpassen',()=>edit(p,null,target),parent,'fe-adjust-plan');
     }
    }
    for(const l of sessions){
     const actual=l.saetze.slice(offset,offset+x.saetze);
     const block=el('section','',history);
     const clock=new Date(l.beginn).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
     el('strong',date(l.beginn)+' · '+clock+' Uhr',block);
     if(actual.length<x.saetze)el('small',actual.length+' von '+x.saetze+' Sätzen erfasst',block);
     actual.forEach((s,i)=>{
      const line=el('div','',block);
      el('span','Satz '+(i+1),line);
      el('b',s.wdh+' × '+kg(s.kg),line);
      if(ratings[s.feedback])el('small',ratings[s.feedback],line);
      if(s.sekunden)el('small','Satzzeit '+fwDauer(s.sekunden),line);
      const reference=l===sessions[0]&&comparisonSession(l,sessions.slice(1).filter(entry=>entry.saetze[offset+i]));
      const priorSet=reference&&reference.saetze[offset+i];
      if(priorSet){
       const scope=date(reference.ende)===date(l.ende)?'Gleicher Tag':'Vergleich mit '+date(reference.ende);
       el('small',scope+' · '+setDifference(s,priorSet),line,'fe-set-delta');
       const change=ratingDifference(s,priorSet);
       if(change)el('small',change,line,'fe-rating-delta');
      }
     });
    }
    el('small','Bis zu fünf Einheiten mit dieser Übung im aktuellen Planstand.',history);
   }
   offset+=x.saetze;
  }
  btn('Plan bearbeiten',()=>edit(p));
  btn('Archivieren',()=>{ask('Plan archivieren? Deine bisherigen Einheiten bleiben erhalten.','Archivieren',()=>send('archiv',ref(p),home))});
  for(const l of state.verlauf.filter(l=>l.plan===p.id))btn(date(l.ende)+' · '+l.saetze.length+' Sätze',()=>summary(l,()=>detail(p)))
 }
 function input(parent,name,value,max,min=1){
  const label=el('label',name,parent),i=el('input','',label);
  i.required=true;i.value=value;i.autocomplete='off';
  if(max){i.type='number';i.inputMode=min?'numeric':'decimal';i.min=min;i.max=max;i.step=min?'1':'any'}
  else{i.maxLength=name==='Planname'?60:70;i.pattern='.*\\S.*'}
  return i
 }
 function edit(p,returnTo,target=null){
  const cancel=returnTo||(()=>p?detail(p):home());
  page(returnTo?'Plan anpassen':p?'Plan bearbeiten':'Neuer Plan',()=>{ask('Änderungen verwerfen?','Verwerfen',cancel,'Weiter bearbeiten')});
  if(returnTo)el('small','Trage dein vertrautes Gewicht ein. 0 kg bedeutet ohne Zusatzgewicht. Bei Seitenwechseln zählen beide Seiten zusammen.');
  const id=p?.id||crypto.randomUUID(),f=el('form',''),title=input(f,'Planname',p?.titel||''),list=el('div','',f);
  function add(x={}){
   if(list.childElementCount>=20)return err('Maximal 20 Übungen pro Plan.');
   const row=el('div','',list,'fe-edit'),name=input(row,'Übung',x.name||'');
   const picker=el('select','',row,'fe-picker');
   picker.setAttribute('aria-label','Übung mit Bild auswählen');
   picker.add(new Option('Übung mit Bild auswählen',''));
   for(const title of Object.keys(motions).sort((a,b)=>a.localeCompare(b,'de')))picker.add(new Option(title,title));
   const demo=el('div','',row,'fe-motion-preview');
   function previewName(){
    demo.replaceChildren();
    const title=name.value.trim();
    if(Object.hasOwn(motions,title))picture(title,demo);
   }
   picker.onchange=()=>{
    if(!alive()||busy||!picker.isConnected||!Object.hasOwn(motions,picker.value))return;
    if(name.value.trim()!==picker.value&&Number(loadInput.value)>0){
     loadInput.value='';loadInput.placeholder='Neu';
     notice.textContent='Andere Übung. Trage das Gewicht neu ein, ohne Zusatzgewicht 0.';
    }
    name.value=picker.value;picker.value='';previewName();
   };
   name.oninput=previewName;
   if(!x.name)name.placeholder='Eigener Name';
   const cols=el('div','',row,'fe-cols');
   input(cols,'Sätze',x.saetze??3,10);input(cols,'Wdh.',x.wdh??10,200);const loadInput=input(cols,'kg',x.kg??0,400,0);
   const notice=el('small','',row,'fe-load-change');notice.setAttribute('role','status');
   loadInput.oninput=()=>{if(loadInput.validity.valid)notice.textContent=''};
   btn('Entfernen',()=>{if(list.childElementCount>1)row.remove();else err('Eine Übung muss bleiben.')},row);
   return name
  }
  (p?.uebungen||[{}]).forEach(add);
  if(target){
   const row=list.children[p.uebungen.indexOf(target.exercise)];
   if(row){
    const note=el('small',target.reason+' Prüfe dein Ziel für die nächsten Einheiten.',row,'fe-review-reason');
    row.prepend(note);row.tabIndex=-1;
    row.focus({preventScroll:true});row.scrollIntoView({block:'center'});
   }
  }
  btn('+ Übung',()=>add()?.focus(),f);
  el('button','Plan speichern',f,'fe-main').type='submit';
  f.onsubmit=e=>{
   e.preventDefault();
   const uebungen=Array.from(list.children,row=>{
    const [name,s,w,k]=row.querySelectorAll('input');
    return {name:name.value.trim(),saetze:+s.value,wdh:+w.value,kg:+k.value}
   });
   if(uebungen.reduce((a,x)=>a+x.saetze,0)>60)return err('Maximal 60 Sätze pro Plan.');
   if(p?.id&&p.titel===title.value.trim()&&sameExercises(p.uebungen,uebungen)){
    return send('lesen',{},r=>detail(r.plaene.find(x=>x.id===id)));
   }
   send('plan',{plan:id,revision:p?.revision||0,titel:title.value.trim(),uebungen},r=>detail(r.plaene.find(x=>x.id===id)))
  }
 }
 // Nur frühere Einheiten derselben Planfassung, niemals spätere Ergebnisse.
 function reserveDays(sessions,offset,x){
  const pair=sessions.slice(0,2);
  if(pair.length!==2||pair.some(v=>!Number.isFinite(Date.parse(v.ende))))return '';
  const [last,first]=pair.map(v=>date(v.ende));
  if(first===last||!pair.every(v=>{
   const rows=v.saetze.slice(offset,offset+x.saetze);
   return rows.length===x.saetze&&rows.every(s=>s.feedback==='reserve'&&s.wdh===x.wdh&&s.kg===x.kg);
  }))return '';
  return first+' und '+last;
 }
 function repeatedHeavy(sessions,offset,count){
  return sessions.length>=2&&sessions.slice(0,2).every(entry=>
   entry.saetze.slice(offset,offset+count).some(set=>set.feedback==='schwer'));
 }
 function prior(l,i){
  return state.verlauf.filter(v=>v.id!==l.id&&v.plan===l.plan&&comparable(v,l)&&
   v.ende&&Date.parse(v.ende)<Date.parse(l.beginn)&&v.saetze[i])
   .sort((a,b)=>Date.parse(b.ende)-Date.parse(a.ende))
 }
 const ratings={reserve:'Mit Reserve',passt:'Passend',schwer:'Zu schwer'};
 function feedback(parent,initial=null,save=null){
  const area=el('div','',parent,'fe-rating');
  area.setAttribute('role','group');area.setAttribute('aria-label','Wie war der Satz?');
  let value=initial;
  const sync=()=>area.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(value===b.dataset.rating)));
  for(const [key,label] of Object.entries(ratings)){
   const choice=btn(label,()=>{
    const next=value===key?null:key;
    if(save)save(next,()=>{value=next;sync()});
    else{value=next;sync()}
   },area);
   choice.dataset.rating=key
  }
  sync();return ()=>value
 }
 function pace(l,n,x,history,caution){
  const last=x.nr>1?l.saetze[n-1]:null;
  const previous=history[0]?.saetze[n];
  const recent=history.slice(0,2).map(v=>v.saetze[n]);
  let tip='';
  const first=n-x.nr+1;
  const earlier=l.saetze.slice(first,n).findIndex(s=>s.feedback==='schwer');
  // Auch eine früh beendete Einheit kann für die ganze Übung relevant sein.
  const exerciseHistory=first===n?history:prior(l,first);
  const latestExercise=exerciseHistory[0];
  const other=latestExercise?.saetze.slice(first,first+x.saetze).findIndex(s=>s.feedback==='schwer')??-1;
  const direct=last?.feedback==='schwer'||previous?.feedback==='schwer';
  const warning=direct?'':earlier>=0?'Satz '+(earlier+1)+' war dir heute zu schwer.':
   other>=0?'Satz '+(other+1)+' war dir beim letzten Training zu schwer.':'';
  const heavy=direct||!!warning;
  if(warning){
   tip=warning+' Wähle Gewicht und Wiederholungen selbst.'
  }else if(heavy){
   tip=last?.feedback==='schwer'?'Der vorige Satz war dir zu schwer. Mach eine Pause und wähle die Werte neu oder beende die Einheit.':'Dieser Satz war dir zuletzt zu schwer. Wähle Gewicht und Wiederholungen heute neu.'
  }else if(caution){
   tip=caution+(teamHint()?'':' Wähle die Werte heute selbst. Du kannst auch pausieren.')
  }else if(first===n&&reserveDays(exerciseHistory,first,x)){
   tip='An beiden letzten Trainingstagen hast du alle Sätze wie geplant mit Reserve geschafft. Wie fühlt sich der erste Satz heute an?'
  }else if(last?.feedback==='reserve'&&last.wdh===x.wdh&&last.kg===x.kg){
   tip='Du hattest noch Reserve. Bleib beim Plan, solange die Bewegung sauber gelingt.'
  }else if(last&&(last.kg<x.kg||last.wdh<x.wdh)){
   tip='Du hast den letzten Satz angepasst. Übernimm die Werte, wenn sie sich gut angefühlt haben.'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh<x.wdh)){
   tip='In beiden letzten Einheiten waren es weniger Wiederholungen. Passt das Ziel noch?'
  }else if(recent.length===2&&recent.every(s=>s.kg===x.kg&&s.wdh===x.wdh)){
   tip='Zweimal genau im Plan. Heute zählt wieder die saubere Ausführung.'
  }
  if(heavy&&first===n&&repeatedHeavy(exerciseHistory,first,x.saetze)){
   tip='In beiden letzten Einheiten war dir diese Übung zu schwer. '+(caution||'Wähle Gewicht und Wiederholungen heute neu.');
  }
  return {heavy,warning,tip,suggested:heavy||caution?null:last||previous||x}
 }
 function adjust(field,name,step){
  const block=el('div','',field.parentNode.parentNode,'fe-adjust');
  block.append(field.parentNode);
  const controls=el('div','',block,'fe-controls');
  for(const sign of [-1,1]){
   const b=btn(sign<0?'−':'+',()=>{
    const v=field.valueAsNumber;
    if(!Number.isFinite(v)||!field.validity.valid){field.focus();return}
    const value=Math.round((v+sign*step)*1000)/1000;
    if(value<Number(field.min)||value>Number(field.max))return;
    field.value=String(value);
    field.dispatchEvent(new Event('input',{bubbles:true}))
   },controls);
   b.setAttribute('aria-label',name+(sign<0?' verringern':' erhöhen'));
  }
  const sync=()=>{
   const v=field.valueAsNumber;
   for(const [i,b] of [...controls.children].entries()){
    const n=v+(i?step:-step);
    b.setAttribute('aria-disabled',String(Number.isFinite(v)&&(n<+field.min||n>+field.max)))
   }
  };
  field.addEventListener('input',sync);sync()
 }
 function train(){
  const l=state.offen;if(!l)return home();
  const all=sets(l),n=l.saetze.length,x=all[n],key={einheit:l.id,revision:n,plan:l.plan};
  page(x?x.name:'Alle Sätze erfasst',home);
  const saved=fwEigenEntwurf(owner);
  const draft=saved&&saved.einheit===l.id&&saved.revision===n&&saved.plan===l.plan?saved:null;
  // Der gestoppte Entwurf gehört bis zur Serverbestätigung noch zum vorigen Satz.
  const priorStop=saved?.einheit===l.id&&saved.plan===l.plan&&saved.revision===n-1?saved.stopped:null;
  const restMs=()=>FW.owner===owner&&FW.wahl?.art==='coach'&&['pause','beides'].includes(FW.wahl.wunsch)?80000:60000;
  const storedRest=entry=>entry?.restMs===80000?80000:60000;
  let pauseEnd=draft?.pauseEnd??(Number.isSafeInteger(priorStop)?priorStop+storedRest(saved):null);
  if(!n||!x||draft?.start||!Number.isSafeInteger(pauseEnd)||pauseEnd<=Date.now()||pauseEnd>Date.now()+600000)pauseEnd=null;
  function keep(fields={}){
   if(alive()&&!fwEigenEntwurf(owner,{...key,...(pauseEnd?{pauseEnd}:{}),...fields,at:Date.now()}))err('Zwischenstand nicht gesichert. Prüfe, ob das Training in einem anderen Fenster geöffnet ist.')
  }
  if(!draft)keep();
  const finish=()=>send('ende',key,r=>{fwEigenEntwurf(owner,null);summary(r.verlauf.find(v=>v.id===l.id),load,true)});
  if(!x){btn('Training beenden',finish,dlg,'fe-main');return}
  el('p',l.titel+' · Satz '+(n+1)+' von '+all.length+' insgesamt');
  progress(dlg,n,all.length);
  const history=prior(l,n),prev=history[0]?.saetze[n];
  const caution=teamHint()||(FW.wahl?.art==='coach'?fwLockerGrund(standalone?restoredCalendar:FW.d):'');
  const {heavy,warning,tip,suggested}=pace(l,n,x,history,caution);
  const values=s=>s.wdh+' × '+kg(s.kg);
  const changed=suggested&&(suggested.wdh!==x.wdh||suggested.kg!==x.kg);
  const origin=!suggested?'Selbst wählen':!changed?'Plan':x.nr>1?'Voriger Satz heute':'Letztes Training';
  if(suggested)el('div',values(suggested),dlg,'fe-big');
  el('small','Satz '+x.nr+' von '+x.saetze+' · '+origin);
  if(changed)el('small','Im Plan · '+values(x));
  if(prev){
   const reading=s=>s.wdh+' × '+kg(s.kg)+(ratings[s.feedback]?' · '+ratings[s.feedback]:'');
   if(history.length===1)el('small',date(history[0].ende)+' · '+reading(prev));
   else{
    const archive=el('details','',dlg,'fe-history');
    el('summary','Zuletzt · '+reading(prev),archive);
    el('small',x.name+' · Satz '+x.nr+' im gleichen Plan',archive);
    const visible=history.slice(0,5);
    const earlier=comparisonSession(history[0],visible.slice(1));
    if(earlier&&date(earlier.ende)!==date(history[0].ende)){
     const old=earlier.saetze[n],change=ratingDifference(prev,old);
     const comparison=el('div','',archive,'fe-set-review');
     el('small',date(earlier.ende)+' → '+date(history[0].ende),comparison);
     const delta=setDifference(prev,old);
     el('b',delta,comparison,'fe-set-delta');
     if(change)el('small',change,comparison,'fe-rating-delta');
    }
    for(const entry of visible){
     const row=el('div','',archive,'fe-row');
     el('small',date(entry.ende)+' · '+new Date(entry.ende).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}),row);
     el('b',reading(entry.saetze[n]),row);
    }
   }
  }
  if(tip)el('p',tip,dlg,'fe-tip');
  if(['Laufende Ausfallschritte','Kettlebell-Rudern','Kabelzug-Rotation'].includes(x.name))el('small','Beide Seiten zusammen zählen.');
  picture(x.name,dlg);
  const clock=el('div','00:00',dlg,'fe-big fe-clock');
  clock.setAttribute('role','timer');clock.setAttribute('aria-label','Satzdauer');
  function restTimer(time,until,update){
   let last=null;
   function refresh(){
    if(!alive()||!time.isConnected){clearInterval(timer);return}
    const left=Math.max(0,Math.ceil((until()-Date.now())/1000));
    if(last===left)return;
    if(last!==null&&typeof fwPausensignal==='function')fwPausensignal(last,left,until());
    last=left;
    time.textContent=left?'Pause '+fwDauer(left):'Pause vorbei';
    time.parentElement.classList.toggle('fe-countdown',left>0&&left<=5);
    if(!left)clearInterval(timer);
    update?.(left);
   }
   timer=setInterval(refresh,200);refresh();
   return refresh;
  }
  const start=btn('Satz starten',()=>{
   clearInterval(timer);pauseEnd=null;
   dlg.querySelector('.fe-rest')?.remove();clock.hidden=false;
   const t=draft?.start||Date.now();start.remove();dlg.querySelector('.fe-history')?.remove();
   dlg.querySelector('.fw-guide')?.remove();
   if(!draft?.stopped)keep({start:t});
   const tick=()=>clock.textContent=fwDauer(Math.max(0,Math.floor(((draft?.stopped||Date.now())-t)/1000)));tick();
   timer=setInterval(tick,250);
   const liveStop=!draft?.stopped&&typeof fwTeamZeit==='function'?fwTeamZeit(()=>alive()&&clock.isConnected):null;
   const stop=btn('Stopp',()=>{
    liveStop?.();clearInterval(timer);tick();stop.remove();
    // Beim Eintragen nur Satznummer, Zeit und Eingaben zeigen.
    for(const node of [...dlg.children]){
     if(node===clock)break;
     if(node.matches('.fe-photo,.fe-tip,.fe-big,small'))node.remove()
    }
    dlg.scrollTop=0;
    const stopped=draft?.stopped||Date.now(),seconds=Math.floor((stopped-t)/1000);
    const f=el('form',''),cols=el('div','',f,'fe-cols');
    const device=dlg.querySelector('.fe-device');if(device)dlg.append(device);
    const w=input(cols,'Wdh.',suggested?.wdh??'',200),k=input(cols,'kg',suggested?.kg??'',400,0);
    if(draft?.stopped){
     w.value=draft.wdh;k.value=draft.kg;
     el('small','Entwurf wiederhergestellt. Bitte vor dem Speichern prüfen.',f)
    }else if(!suggested){
     const reason=warning||(!heavy?caution:x.nr>1&&l.saetze[n-1]?.feedback==='schwer'?'Der vorige Satz war zu schwer.':'Dieser Satz war zuletzt zu schwer.');
     const note=el('small',reason+' Trag ein, was du diesmal geschafft hast.',f);
     note.id='fe-satz-hinweis';
     for(const field of [w,k])field.setAttribute('aria-describedby',note.id)
    }else if(suggested!==x){
     const note=el('small',x.nr>1?'Vorbelegt wie im vorigen Satz.':'Vorbelegt wie beim letzten Mal.',f);
     f.addEventListener('input',()=>note.remove(),{once:true})
    }
    adjust(w,'Wiederholungen',1);adjust(k,'Gewicht um 0,5 kg',0.5);
    el('small','Wie war der Satz? Freiwillig und nur für dich.',f);
    const rating=feedback(f,draft?.rating||null);
    const duration=draft?.stopped?storedRest(draft):restMs();
    const fields=()=>({start:t,stopped,restMs:duration,wdh:w.value,kg:k.value,rating:rating()});
    const backup=()=>keep(fields());
    f.addEventListener('input',backup);
    f.querySelector('.fe-rating').addEventListener('click',backup);if(!draft?.stopped)backup();
    el('button','Satz speichern',f,'fe-main').type='submit';
    const next=all[n+1];
    if(next){
     clock.removeAttribute('role');clock.removeAttribute('aria-label');
     clock.classList.add('fe-stopped');
     clock.textContent='';
     el('span','Satz '+fwDauer(Math.max(0,seconds)),clock);
     const remaining=el('strong','',clock);
     remaining.setAttribute('role','timer');remaining.setAttribute('aria-label','Verbleibende Pause');
     restTimer(remaining,()=>stopped+duration);
     if(duration===80000)el('small','+20 Sek. auf deinen Wunsch',clock);
    }
    el('small',next?'Danach · '+next.name+' · Satz '+next.nr+' von '+next.saetze:'Danach · Training abschließen',f,'fe-next');
    f.onsubmit=e=>{
     e.preventDefault();
     if(!alive()||busy)return;
     // Nicht durch Lesen den aktuellen Entwurf in den veralteten Tab übernehmen.
     if(fwEigenGeraet(owner)&&!fwEigenEntwurf(owner,undefined,{...key,...fields()})){
      err('Der gesicherte Satz weicht von deiner Eingabe ab. Lade den Stand neu und prüfe die Werte.');
      if(!dlg.querySelector('.fe-load'))btn('Stand neu laden',resume,dlg,'fe-load');
      return;
     }
     send('satz',{...key,satz:{...(rating()?{feedback:rating()}:{}),wdh:+w.value,kg:+k.value,sekunden:seconds>3600||seconds<0?0:seconds}},train)};
    btn('Satz verwerfen',discard,f)
   },dlg,'fe-main');
   const option=dlg.querySelector('.fe-device');if(option)dlg.append(option);
   end.remove();back=()=>{ask('Ungespeicherten Satz verwerfen?','Verwerfen',discard,'Weitertrainieren')};dlg.querySelector('.fe-nav button').onclick=()=>{if(!busy&&alive())back()}
  },dlg,'fe-main');
  if(pauseEnd){
   clock.hidden=true;
   const rest=el('div','',dlg,'fe-rest');dlg.querySelector('.fe-nav').after(rest);
   const time=el('strong','',rest);
   time.setAttribute('role','timer');time.setAttribute('aria-label','Verbleibende Pause');
   const more=btn('+30 Sek.',()=>{
    pauseEnd=Math.min(Date.now()+600000,pauseEnd+30000);
    keep();tick();
   },rest);
   const tick=restTimer(time,()=>pauseEnd,left=>{
    more.disabled=left>=600;
    if(!left){more.remove();pauseEnd=null;keep()}
   });
  }
  function discard(){fwEigenEntwurf(owner,null);train()}
  if(draft?.start)queueMicrotask(()=>{
   if(!alive()||!start.isConnected)return;
   start.click();
   if(draft.stopped)dlg.querySelector('button.fe-main')?.click()
  });
  const end=btn(n?'Früher beenden':'Training verwerfen',()=>{
   ask(n?'Mit den gespeicherten Sätzen abschließen?':'Leere Einheit verwerfen?',n?'Abschließen':'Verwerfen',()=>n?finish():send('verwerfen',key,home),'Weitertrainieren')
  });
  deviceChoice()
 }
 async function awards(l){
  const area=el('section','',dlg,'fe-awards');
  area.setAttribute('aria-label','Deine Abzeichen');
  const status=el('small','Deine Abzeichen werden geladen …',area);status.setAttribute('role','status');
  try{
   const {data:v,error}=await sb.rpc('fitinn_mein_verlauf');
   if(!alive()||!area.isConnected)return;
   if(error||!v?.orden||!Array.isArray(v.tage))throw Error();
   const day=new Date(l.ende).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   status.textContent=v.tage.filter(Boolean).length+' von 7 Tagen aktiv · '+v.serie+(v.serie===1?' Woche':' Wochen')+' in Folge';
   area.insertAdjacentHTML('beforeend',fwTrainingLevel(v.einheiten)+(globalThis.svSportRewards?.('fit',v)||''));
   const medals=el('div','',area,'fw-emblems');
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
   const earned=[];
   [['Anpfiff','anpfiff',v.einheiten,1],['Rhythmus','rhythmus',v.wochen_best,4],['Ausdauer','ausdauer',v.cardio_tage,10]].forEach(([name,key,count,total],i)=>{
    const dateWon=v.orden[key];
    const fresh=dateWon===day&&day===today&&count>=total;
    const medal=el('div','',medals,fresh?'earned fw-neu':dateWon?'earned':'');
    const icon=el('i','',medal,'fw-medaille');icon.style.backgroundPosition=[0,100,200/3][i]+'% 0%';icon.setAttribute('aria-hidden','true');
    el('b',name,medal);el('small',fresh?'Heute erreicht':dateWon?dateWon.split('-').reverse().join('.'):count+' / '+total,medal);
    if(!fresh&&dateWon===day)earned.push(name)
   });
   if(earned.length)el('p','Am Trainingstag erreicht · '+earned.join(' und '),area,'fe-tip');
   const info=el('details','',area,'fe-device');el('summary','Was zählt?',info);
   el('small','Dein aktueller Stand. Für die Wochenserie zählen auch abgehakte Tage. Für Anpfiff zählt der erste Abschluss, für Rhythmus vier Wochen in Folge mit Abschluss und für Ausdauer zehn Tage mit Cardio-Minuten. Mehrere Einheiten am selben Tag zählen einmal. Eigene Pläne bleiben privat.',info)
  }catch{
   if(alive()&&area.isConnected){
    status.textContent='Abzeichen gerade nicht verfügbar.';
    btn('Erneut laden',()=>{area.remove();awards(l)},area)
   }
  }
 }
 function summary(l,prev,frisch=false){
  if(!l)return home();
  function leave(next){
   const form=dlg.querySelector('.fw-last');
   if(!form?.hasPendingLoad?.())return next();
   form.open=true;
   ask('Deine Trainingslast ist noch nicht gespeichert. Eingabe verwerfen?','Verwerfen',next,'Weiter bearbeiten');
  }
  page(l.titel,()=>leave(prev));el('small',date(l.ende));
  const all=sets(l);
  el('div',l.saetze.length+' / '+all.length,dlg,'fe-big');el('p','Sätze erfasst');awards(l);
  // Rückfrage nach dem Training (434) auch für eigene Pläne und Fußballpläne, nur direkt nach dem Beenden.
  if(frisch)fwFotoImpuls(dlg,owner);
  if(frisch&&typeof fbBefindenHtml==='function'&&!FW.demo){try{const w=document.createElement('div');w.innerHTML=fbBefindenHtml();const sec=w.firstElementChild;dlg.appendChild(sec);fbBefindenBinden(sec)}catch(e){console.warn('Befinden',e)}}
  l.saetze.forEach((s,i)=>{
   const row=el('div',all[i].name+' · Satz '+all[i].nr,dlg,'fe-row');
   el('small',s.wdh+' × '+kg(s.kg)+(s.sekunden?' · '+fwDauer(s.sekunden):''),row);
   const change=el('details','',row),caption=el('summary',ratings[s.feedback]||'Satz einschätzen',change);
   el('small','Nur für dich. Erneut tippen löscht die Einschätzung.',change);
   const status=el('small','',change);status.setAttribute('role','status');
   feedback(change,s.feedback,(wert,apply)=>send('feedback',{einheit:l.id,revision:i,vorher:s.feedback??null,wert},()=>{
    if(wert)s.feedback=wert;else delete s.feedback;
    apply();caption.textContent=ratings[wert]||'Satz einschätzen';showRating();
    status.textContent=wert?'Gespeichert':'Einschätzung gelöscht'
   }));
   const v=comparisonSession(l,prior(l,i).slice(0,5)),old=v?.saetze[i];
   function showRating(){
    row.querySelector('.fe-rating-delta')?.remove();
    const text=old&&ratingDifference(s,old);
    if(text)el('small',text,row,'fe-rating-delta');
   }
   if(!old)return;
   const label=setDifference(s,old);
   const scope=date(v.ende)===date(l.ende)?'Gleicher Tag · '+new Date(v.ende).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}):date(v.ende);
   el('small',scope+' · '+label+' · Damals '+old.wdh+' × '+kg(old.kg),row,'fe-compare');
   showRating();
  });
  const start=Date.parse(l.beginn),end=Date.parse(l.ende),oldest=new Date();
  oldest.setHours(0,0,0,0);oldest.setDate(oldest.getDate()-6);
  if(l.id&&l.saetze.length&&start>=+oldest&&start<=Date.now()&&end>=start&&typeof fwLast==='function'&&!FW.demo&&!SVU.jugend_spieler){
   // Unterbrechungen zwischen Sätzen sind nicht zwingend Trainingszeit.
   fwLast(dlg,()=>alive()&&dlg.open&&owner===FW.owner&&!busy,null,null,'eigen-'+l.id,'individual',start);
  }
  btn('Meine Pläne',()=>leave(load),dlg,'fe-main')
 }
 page('Meine Pläne');
 function resume(){
  const restore=fwEigenEntwurf(owner);
  if(restore)send('lesen',{plan:restore.plan},r=>r.offen?.id===restore.einheit?train():home());
  else load()
 }
 resume()
}

// Standardmäßig nur im Tab. Die lokale Kopie ist freiwillig und kontogebunden.
function fwEigenGeraet(owner,on){
 const pref='sv-fe-device-v1:'+owner,key='sv-fe-draft-v1:'+owner;
 try{
  if(on===undefined)return localStorage.getItem(pref)==='1';
  if(!on){localStorage.removeItem(pref);localStorage.removeItem(key);return true}
  const current=fwEigenEntwurf(owner);
  localStorage.setItem(pref,'1');
  if(current&&!fwEigenEntwurf(owner,current,undefined,true)){localStorage.removeItem(pref);return false}
  return true
 }catch{return false}
}
function fwEigenEntwurf(owner,value,expected,enabling=false){
 const key='sv-fe-draft-v1:'+owner;
 function read(store){
  try{
   const raw=store.getItem(key);if(!raw)return null;
   let x;try{x=JSON.parse(raw)}catch{}
   const now=Date.now();
   if(x&&typeof x.einheit==='string'&&typeof x.plan==='string'&&Number.isInteger(x.revision)&&x.revision>=0&&x.revision<=60&&
      Number.isSafeInteger(x.at)&&x.at<=now&&now-x.at<6*3600000&&
      (x.start===undefined||Number.isSafeInteger(x.start)&&x.start<=x.at&&now-x.start<3600000)&&
      (x.stopped===undefined||Number.isSafeInteger(x.stopped)&&x.stopped>=x.start&&x.stopped<=x.at&&
       typeof x.wdh==='string'&&typeof x.kg==='string'&&[null,'reserve','passt','schwer'].includes(x.rating)))return x;
   if(store.getItem(key)===raw)store.removeItem(key)
  }catch{}
  return null
 }
 try{
  const tab=read(sessionStorage),enabled=fwEigenGeraet(owner),device=enabled?read(localStorage):null;
  if(expected){
   return !!device&&Object.keys(expected).every(k=>
    k==='restMs'&&device[k]===undefined?expected[k]===60000:device[k]===expected[k]);
  }
  // Nach dem Löschen in einem zweiten Fenster darf die ältere Tab-Kopie
  // den Gerätestand weder wiederherstellen noch erneut schreiben.
  if(enabled&&!device&&tab&&!enabling&&value!==null){
   if(value!==undefined)return false;
   sessionStorage.removeItem(key);
   return null;
  }
  if(value===undefined){
   if(!device)return tab;
   if(!tab||tab.einheit!==device.einheit||device.revision>tab.revision||
      device.revision===tab.revision&&JSON.stringify(device)!==JSON.stringify(tab)){
    sessionStorage.setItem(key,JSON.stringify(device));return device
   }
   return tab
  }
  // Ein älterer Tab darf keinen neueren Stand auf dem Gerät löschen.
  const newer=device&&(!tab||device.einheit!==tab.einheit||device.revision>tab.revision||
   device.revision===tab.revision&&JSON.stringify(device)!==JSON.stringify(tab));
  if(value===null){
   sessionStorage.removeItem(key);
   if(enabled&&!newer)localStorage.removeItem(key);
   return true
  }
  if(newer)return false;
  const raw=JSON.stringify(value);
  sessionStorage.setItem(key,raw);
  if(enabled){
   localStorage.setItem(key,raw)
  }
  return true
 }catch{return null}
}

function fwTrainingLevel(lifetime){
  // Kontoübergreifend keine Zusammenführung mit lokalem Tagebuch oder Challenge-XP.
  const level=Number.isSafeInteger(lifetime)&&lifetime>=0&&lifetime<=365000?Math.floor(lifetime/5)+1:null;
  if(!level)return '';
  const ranks=['Rookie','Challenger','Fighter','Powerhouse','Machine','Elite','Local Hero','Club Legend'];
  const rank=Math.min(level-1,ranks.length-1),left=5-lifetime%5;
  const patch=i=>`<i class="fw-patch" aria-hidden="true" style="background-position:${(i%4)*100/3}% ${i<4?0:100}%"></i>`;
  const target=ranks[rank+1]||'Level '+(level+1);
  return `<details class="fw-level" aria-label="Dein Fit-Inn-Level">
    <summary>${patch(rank)}<div><strong>Level ${level}</strong>
    <b>${ranks[rank]}</b>
    <progress max="5" value="${lifetime%5}" aria-label="Trainingstage im aktuellen Level"></progress>
    <small>Noch ${left===1?'ein Tag':left+' Tage'} bis ${target}</small></div></summary>
    <p>${lifetime} ${lifetime===1?'Trainingstag':'Trainingstage'} gesamt. Pro Tag zählt ein Abschluss. Dein Fortschritt bleibt an Ruhetagen erhalten.</p>
    <ol>${ranks.map((title,i)=>`<li ${i===rank?'aria-current="step"':''}>${patch(i)}<b>${title}</b><small>${i===0?'Start':i*5+' Tage'}</small></li>`).join('')}</ol>
    <p>Ab 35 Tagen behältst du den Titel Club Legend. Alle fünf Trainingstage steigt dein Level weiter.</p>
  </details>`;

}

async function fwTreffpunkt(ziel,meldung,planen=false){
 const uid=SVU?.id,sb=fwSb();
 if(!uid||FW.demo||!sb||document.getElementById('fiRunde'))return;
 const box=document.createElement('dialog');
 box.id='fiRunde';box.setAttribute('aria-labelledby','fiRundeTitel');
 box.innerHTML='<header><small>FIT-INN</small><h2 id="fiRundeTitel">Social Pump</h2><button type="button" aria-label="Schließen">×</button></header><main></main><p role="status">Treffs laden …</p>';
 document.body.append(box);
 const body=box.querySelector('main'),note=box.querySelector('[role=status]');
 box.querySelector('button').onclick=()=>box.close();
 const valid=()=>box.open&&uid===SVU?.id&&!window.__svbcOut&&!FW.demo;
 const guard=setInterval(()=>{if(!valid())box.close()},500);
 let snapshot='',resume=false,epoch=0,poll=null;
 const offlineDrafts=new Map();
 let retryRead=false;
 function refreshVisible(){
  if(!pending&&!poll&&valid()&&!document.hidden&&(snapshot||retryRead))void load('lesen',{},true);
 }
 function online(){if(retryRead)refreshVisible()}
 window.addEventListener('online',online);
 const pulse=setInterval(refreshVisible,30000);
 function visibility(){
  if(!valid())return;
  if(document.hidden){
   epoch++;poll?.abort();poll=null;resume=true;body.style.visibility='hidden';body.inert=true;
   note.textContent='';
  }else if(resume&&!pending)void load();
 }
 document.addEventListener('visibilitychange',visibility);
 box.onclose=()=>{
  window.removeEventListener('online',online);offlineDrafts.clear();
  document.removeEventListener('visibilitychange',visibility);clearInterval(guard);clearInterval(pulse);poll?.abort();box.remove();
 };
 box.showModal();
 const presence=document.createElement('section');body.before(presence);window.svGeradeHier?.(presence,uid,'fit');
 function add(parent,tag,value){
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
 }
 function action(parent,label,fn){
  const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
 }
 const lastScores=new Map(),lastCrew=new Map();
 function draw(d,event,round){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(el,frames,duration,delay=0){
   if(!reduced&&el.animate)el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
  }
  function celebrate(card){
   if(reduced||!card.animate)return;
   for(let i=0;i<16;i++){
    const dot=add(card,'i','');dot.className='spSpark';dot.setAttribute('aria-hidden','true');
    const angle=Math.PI*2*i/16,dist=42+i%3*13;
    const move='translate('+Math.round(Math.cos(angle)*dist)+'px,'+Math.round(Math.sin(angle)*dist)+'px)';
    const fx=dot.animate([{opacity:0,transform:'scale(.1)'},{offset:.2,opacity:1},{opacity:0,transform:move+' rotate('+i*43+'deg)'}],{duration:760,delay:350+18*(i%4),fill:'both',easing:'ease-out'});
    fx.onfinish=()=>dot.remove();
   }
  }
  body.replaceChildren();
  const days=Array.from({length:7},(_,i)=>new Date(Date.parse(d.tag+'T12:00Z')+86400000*i).toISOString().slice(0,10));
  const dayName=x=>x===days[0]?'Heute':x===days[1]?'Morgen':new Date(x+'T12:00Z').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric',timeZone:'UTC'});
  const modes={team:'Zusammen trainieren',kraft:'Challenge · Kraft',lauf:'Challenge · Cardio',mix:'Challenge · Beides'};
  function select(parent,label,choices){
   const el=add(add(parent,'label',label),'select','');
   for(const [key,name] of Object.entries(choices))el.add(new Option(name,key));
   return el;
  }
  function tick(parent,name){
   const l=add(parent,'label','');l.className='spTick';
   const c=add(l,'input','');c.type='checkbox';l.append(name);return c;
  }
  function mission(row,entries,label,x){
   const sum=entries.reduce((n,e)=>n+e.score,0);
   const avg=Math.floor(sum/entries.length);
   const key=x.id+label,prev=lastScores.get(key);
   lastScores.set(key,avg);
   const card=add(row,'div','');card.className='spMission';card.dataset.sport=label;
   const won=avg===100;
   if(won)card.classList.add('spWon');
   const ring=add(card,'div','');ring.className='spDial';
   add(ring,'b',avg+'%');
   if(prev!==avg){
    motion(ring,[{'--spFill':(prev??0)+'%'},{'--spFill':avg+'%'}],620);
    motion(ring.firstChild,[{transform:'scale(.86)'},{transform:'scale(1)'}],420);
    if(won&&(prev!==undefined||event==='teilen'&&round===x.id))celebrate(ring);
   }
   ring.style.setProperty('--spFill',avg+'%');
   const copy=add(card,'div','');
   add(copy,'small',label+' · '+(entries.length===1?'Dein Ziel':'Teamziel'));
   const level=avg===100?'Ziel erreicht':avg>=75?'Zielgerade':avg>=50?'Halbzeit':'Auftakt';
   const heading=add(copy,'b',level);
   if(won){
    const patch=add(heading,'i','');patch.className='fw-rewardPatch';
    patch.setAttribute('aria-hidden','true');
    patch.style.backgroundPosition=label==='Kraft'?'0% 100%':'66.6667% 0%';
    if(prev!==avg)motion(patch,[{transform:'scale(.7)',opacity:0},{transform:'scale(1)',opacity:1}],330,180);
   }
   const next=[50,75,100].find(n=>n>avg);
   const total=entries.reduce((n,e)=>n+e.value,0).toLocaleString('de-DE',{maximumFractionDigits:2});
   const msg=entries.length>1?'Zusammen '+total+(label==='Kraft'?' Sätze':' km')+'.':
    won?'Dein Ziel ist geschafft.':'Nächste Marke bei '+next+' %.';
   add(copy,'span',msg);
   const track=add(copy,'div','');track.className='spMarks';
   track.setAttribute('aria-hidden','true');
   for(const n of [0,50,75,100]){
    const mark=add(track,'i','');
    if(avg>=n){mark.className='on';if(prev===undefined||prev<n)motion(mark,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],260,100+n*3)}
   }
   return prev!==avg;
  }
  const top=add(body,'div','');add(top,'h3','Wer geht mit?');
  action(top,'Aktualisieren',()=>load()).className='fiQuiet';
  const feedLink=action(body,'Fitness-Feed →',()=>window.svSportFeed(uid));feedLink.className='spFotoImpuls';window.svFeedBadge?.(feedLink,uid);
  if(!d.zeiten.length)add(body,'p','Lade einzelne Spieler oder die ganze Fit-Inn-Gruppe ein. Die Eingeladenen sehen deinen Kurznamen.');
  function result(v,details=false){
   const parts=[];
   if(v.saetze)parts.push(v.saetze+' Sätze',v.uebungen?v.uebungen+' Übungen':'',v.kg!=null?'Max. '+v.kg+' kg':'',!details&&v.zielS?'Satzziel '+Math.min(100,Math.floor(100*v.saetze/v.zielS))+' %':'');
   if(v.km){
    const sec=Math.round(v.sek/v.km);
    parts.push(v.km.toLocaleString('de-DE')+' km',(3600*v.km/v.sek).toLocaleString('de-DE',{maximumFractionDigits:1})+' km/h',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' min/km',v.puls?'Ø '+v.puls+' bpm':'',!details&&v.zielK?'Streckenziel '+Math.min(100,Math.floor(100*v.km/v.zielK))+' %':'');
   }
   return parts.filter(Boolean).join(' · ');
  }
  function share(row,x){
   const form=add(row,'details','');
   form.draftKey=JSON.stringify([x.id,x.modus,x.geteilt,x.dabei]);
   add(form,'summary',x.geteilt?'Freigabe ändern':'Ergebnis teilen');
   add(form,'p','Nur diese Runde, bis 24 Stunden nach Start. Ihr seht nur gemeinsam freigegebene Kategorien. Ziele zählen bis 100 %. Puls gibt keine Punkte.');
   const fields={};
   function field(key,title,value,max,step=1){
    const label=add(form,'label',title);
    const input=add(label,'input','');input.type='number';input.min=String(key==='kg'?0:step);input.max=String(max);input.step=String(step);
    input.inputMode=step===1?'numeric':'decimal';input.value=x.geteilt?.[key]??value??'';
    fields[key]=input;
   }
   let strength,run,heart,local;
   if(x.modus!=='lauf'){
    strength=tick(form,'Kraft teilen');
    if(x.kraft)add(form,'p','Vorschlag aus deinen erfassten Sätzen in den ersten vier Stunden ab Treffbeginn. Bitte prüfen.');
    field('saetze','Sätze',x.kraft?.saetze,60);field('zielS','Mein Satzziel',null,60);
    field('uebungen','Übungen (optional)',x.kraft?.uebungen,60);field('kg','Höchstes Gewicht in kg (optional)',x.kraft?.kg,400,0.1);
   }
   if(x.modus!=='kraft'){
    run=tick(form,'Cardio teilen');
    try{local=JSON.parse(localStorage.getItem('fitinn-zeit-v1:'+uid+':run')||'[]').find(l=>l.day===x.zeit.slice(0,10)&&l.km>0&&l.s>0)}catch{}
    if(local)add(form,'p','Vorschlag vom Laufband am selben Tag. Gehört er zu dieser Runde?');
    field('km','Kilometer',local?.km,100,0.01);field('zielK','Mein Ziel in km',null,100,0.01);
    field('sek','Dauer in Minuten',null,1440,0.01);
    fields.sek.value=x.geteilt?.sek||local?.s?((x.geteilt?.sek||local.s)/60).toFixed(2):'';
    heart=tick(form,'Ø Puls zusätzlich mit anderen Pulsfreigaben teilen');field('puls','Ø Puls in bpm (optional)',null,250);
   }
   const preview=add(form,'p','');
   const submit=action(form,'Diese Werte freigeben',()=>load('teilen',{id:x.id,werte:values()}));
   function values(){
    const v={};
    for(const [key,input] of Object.entries(fields)){
     const active=['saetze','kg','uebungen','zielS'].includes(key)?strength?.checked:run?.checked&&(key!=='puls'||heart?.checked);
     input.parentElement.hidden=!active;
     if(!active)continue;
     if(input.value===''&&['kg','uebungen'].includes(key)&&!input.validity.badInput)continue;
     if(!input.value||!input.checkValidity())return null;
     v[key]=key==='sek'?Math.round(input.valueAsNumber*60):input.valueAsNumber;
    }
    return v.uebungen>v.saetze||!Object.keys(v).length?null:v;
   }
   form.oninput=()=>{
    if(heart){heart.parentElement.hidden=!run.checked;if(!run.checked)heart.checked=false}
    for(const [k,f] of Object.entries(fields))f.parentElement.hidden=!( ['saetze','kg','uebungen','zielS'].includes(k)?strength.checked:run.checked&&(k!=='puls'||heart.checked));
    const v=values();submit.disabled=!v;preview.textContent=v?'Vorschau · '+result(v):'Wähle die Werte aus und ergänze dein Ziel.';
   };
   form.oninput();
   if(x.geteilt)action(row,'Freigabe zurückziehen',()=>load('privat',{id:x.id})).className='fiQuiet';
  }
  const ordered=[...d.zeiten].sort((a,b)=>Number(b.id===ziel)-Number(a.id===ziel));
  if(ziel&&!ordered.some(x=>x.id===ziel))add(body,'p','Diese Einladung ist abgelaufen oder nicht mehr verfügbar.');
  for(const x of ordered){
   const row=add(body,'section','');row.dataset.round=x.id;
   const joined=event==='dabei'&&round===x.id&&x.dabei;
   const before=lastCrew.get(x.id);
   lastCrew.set(x.id,x.mitglieder.length);
   if(x.id===ziel){row.className='spInvited';add(row,'small','Deine Einladung')}
   add(row,'small',(x.alle?'Alle':'Privat')+' · '+modes[x.modus]);
   const when=add(row,'strong','');when.className='spWhen';
   add(when,'span',dayName(x.zeit.slice(0,10)));add(when,'b',x.zeit.slice(11));
   if(x.dabei&&!x.gestartet)add(when,'em',x.host?'Von dir':'Dabei');
   const crew=add(row,'div','');crew.className='spCrew';
   const stack=add(crew,'div','');
   for(const m of x.mitglieder.slice(0,4)){
    const card=add(stack,'details','');card.className='svBuddy';card.ontoggle=()=>{if(card.open)for(const other of stack.querySelectorAll('details[open]'))if(other!==card)other.open=false};
    const head=add(card,'summary','');head.setAttribute('aria-label','Rundenprofil von '+m.name);
    add(head,'span',m.name==='Du'?'Du':m.name.split(/\s+/).map(w=>w[0]).join('').slice(0,2));
    const content=add(card,'div','');add(content,'strong',m.name);
    let count=0;
    for(const [key,goal,label,i] of [['saetze','zielS','Kraft',4],['km','zielK','Cardio',2]]){
     if(!x.gestartet||x.modus==='team'||!(m.werte?.[goal]>0&&Number.isFinite(m.werte[key])))continue;
     const pct=Math.min(100,Math.floor(100*m.werte[key]/m.werte[goal]));
     if(pct===100){
      const icon=add(content,'i','');icon.setAttribute('aria-hidden','true');
      icon.style.backgroundImage="url('./partner/sport-patches.webp')";
      icon.style.backgroundPosition=(i%4*100/3)+'% '+(i>=4?100:0)+'%';
     }
     add(content,'small',label+' · '+pct+' % vom eigenen Ziel');count++;
    }
    if(!count)add(content,'small','Dabei · kein gemeinsames Ergebnis');
   }
   if(x.mitglieder.length>4)add(stack,'span','+'+(x.mitglieder.length-4));
   const names=add(crew,'div','');
   add(names,'b',x.mitglieder.length===1?'1 Zusage':x.mitglieder.length+' Zusagen');
   if(x.mitglieder.length>4){
    const members=add(names,'details','');add(members,'summary','Alle anzeigen');add(members,'p',x.mitglieder.map(m=>m.name).join(' · '));
   }else add(names,'span',x.mitglieder.map(m=>m.name).join(' · '));
   if(joined||before===undefined||x.mitglieder.length>before){
    [...stack.children].forEach((el,i)=>motion(el,[{opacity:0,transform:'translateX(-9px) scale(.75)'},{opacity:1,transform:'none'}],340,i*60));
   }
   if(joined||before!==undefined&&before<x.mitglieder.length){
    const status=add(row,'p',joined?'Du bist dabei. Bis um '+x.zeit.slice(11)+' Uhr!':(x.mitglieder.length-before)+' neue Zusage'+(x.mitglieder.length-before===1?'':'n'));
    status.className='spJoined';status.setAttribute('role','status');
    motion(status,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],350);
   }
   if(!x.dabei)add(row,'p','Mit deiner Zusage sehen die Eingeladenen deinen Kurznamen.');
   if(x.gestartet&&x.modus!=='team'){
    const scores=x.mitglieder.filter(m=>m.werte&&result(m.werte));
    for(const [key,goal,label] of [['saetze','zielS','Kraft'],['km','zielK','Cardio']]){
     const entries=scores.filter(m=>m.werte[goal]).map(m=>({name:m.name,value:m.werte[key],score:Math.min(100,Math.floor(100*m.werte[key]/m.werte[goal]))})).sort((a,b)=>b.score-a.score);
     if(!entries.length)continue;
     const changed=mission(row,entries,label,x);
     for(const e of entries){
      const bar=add(row,'div','');bar.className='spScore';
      if(changed)motion(bar,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],300,Math.min(5,entries.indexOf(e))*55);
      bar.style.setProperty('--score',e.score+'%');bar.dataset.sport=label;bar.classList.toggle('spReached',e.score===100);
      add(bar,'b',e.name);add(bar,'span',e.score+' %');
      const progress=add(bar,'progress','');progress.max=100;progress.value=e.score;progress.setAttribute('aria-label',label+' · '+e.name);
     }
    }
    if(scores.length){
     const rules=add(row,'details','');add(rules,'summary','Wie zählt die Runde?');
     add(rules,'p','Für Kraft zählen Sätze, für Cardio Kilometer. Jede Person vergleicht sich mit ihrem eigenen Ziel. Die Runde zeigt den Durchschnitt der geteilten Zielwerte je Disziplin. Bei 100 % ist Schluss. Gewicht, Tempo und Puls geben keine Extrapunkte.');
     const details=add(row,'details','');add(details,'summary','Messwerte ansehen');
     for(const m of scores)add(details,'p',m.name+' · '+result(m.werte,true));
    }
    share(row,x);
    if(x.dabei)row.insertAdjacentHTML('beforeend',globalThis.svSportRewards?.('pump',x)||'');
   }else if(x.modus!=='team')add(row,'p','Ab Trainingsbeginn kannst du dein Ergebnis teilen.');
   else if(x.dabei)add(row,'p',x.mitglieder.length>1?'Ihr seid verabredet. Ohne Punkte und Messwerte.':'Einladung steht. Hier siehst du die Zusagen.');
   if(x.dabei){const link=action(row,'Gruppenfeed →',()=>window.svSportFeed(uid,x.id));link.className='fiQuiet';window.svFeedBadge?.(link,uid,x.id)}
   const btn=action(row,x.host?'Treff absagen':x.dabei?'Gruppe verlassen':'Bin dabei',()=>{
    if(x.host&&btn.textContent==='Treff absagen'){btn.textContent='Für alle absagen?';return}
    load(x.dabei?'weg':'dabei',{id:x.id});
   });
   if(x.dabei)btn.className='fiQuiet';
  }
  if(d.frei_ab){
   add(body,'p','Deine nächste Einladung ist ab '+d.frei_ab+' Uhr möglich. Du kannst jederzeit bei anderen mitmachen.');
   return;
  }
  const create=add(body,'details','');create.open=!d.zeiten.length;
  create.draftKey=JSON.stringify(['plan',d.tag,d.jetzt.slice(0,14),Math.floor(Number(d.jetzt.slice(14,16))/15),d.spieler,d.zeiten.filter(x=>x.dabei&&x.gestartet).map(x=>[x.id,x.modus])]);
  const planTitle=add(create,'summary','Gruppe starten');
  const previous=d.zeiten.filter(x=>x.dabei&&x.gestartet&&Object.hasOwn(modes,x.modus));
  if(previous.length){
   const preset=select(create,'Trainingsart übernehmen',{'':'Neu planen',...Object.fromEntries(previous.map((x,i)=>['r'+i,dayName(x.zeit.slice(0,10))+' · '+x.zeit.slice(11)+' · '+modes[x.modus]]))});
   preset.onchange=()=>{
    const mode=preset.value?previous[Number(preset.value.slice(1))].modus:'team';
    kind.value=mode==='team'?'team':'challenge';
    sport.value=mode==='team'?'kraft':mode;
    audience.value='privat';search.value='';
    for(const [,c] of people)c.checked=false;
    update();
   };
  }
  if(d.zeiten.length)add(create,'p','Die Eingeladenen sehen deinen Kurznamen.');
  const pair=add(create,'div','');
  const day=select(pair,'Tag',Object.fromEntries(days.map(date=>[date,dayName(date)]))),time=select(pair,'Uhrzeit',{});
  const kind=select(create,'Modus',{team:'Zusammen trainieren',challenge:'Challenge Mode'});
  const explainer=add(create,'p','');explainer.className='spModeHint';
  const sport=select(create,'Vergleich',{kraft:'Kraft',lauf:'Cardio',mix:'Kraft & Cardio'});
  const audience=select(create,'Einladung',{privat:'Spieler auswählen',alle:'Alle im Fit-Inn'});
  const search=add(create,'input','');search.type='search';search.placeholder='Spieler suchen';search.setAttribute('aria-label','Spieler suchen');
  const list=add(create,'article','');
  const empty=add(create,'p','Kein Treffer. Prüfe den Namen oder suche nach Erste oder Zweite.');
  const selected=add(create,'div','');selected.className='spSelected';
  const people=d.spieler.map(p=>[p.id,tick(list,p.name+' · '+(p.team==='1'?'Erste':'Zweite'))]);
  const info=add(create,'p','');
  const filter=()=>{
   const q=search.value.trim().toLocaleLowerCase('de');
   for(const [,c] of people)c.parentElement.hidden=!c.parentElement.textContent.toLocaleLowerCase('de').includes(q);
   empty.hidden=list.hidden||people.some(([,c])=>!c.parentElement.hidden);
  };
  search.oninput=filter;
  const chosen=()=>people.filter(([,c])=>c.checked).map(([id])=>id);
  let confirmAll=false;
  const send=action(create,'Einladen',()=>{
   const all=audience.value==='alle';
   if(all&&!confirmAll){
    confirmAll=true;send.textContent='Jetzt alle einladen ('+people.length+')';
    info.textContent=dayName(day.value)+' um '+time.value+' Uhr im Fit-Inn. Alle sehen deinen Kurznamen.';
    return;
   }
   load('einladen',{zeit:day.value+'T'+time.value,modus:kind.value==='team'?'team':sport.value,alle:all,personen:all?[]:chosen()});
  });
  send.className="spSend";
  function update(){
   confirmAll=false;
   sport.parentElement.hidden=kind.value==='team';
   explainer.textContent=kind.value==='team'?'Einfach verabreden. Eure Trainingswerte bleiben privat.':'Jeder setzt sein eigenes Ziel. Freiwillig geteilte Ergebnisse füllen euren Teamring.';
   list.hidden=audience.value==='alle';
   search.hidden=list.hidden;filter();selected.replaceChildren();
   if(!list.hidden)for(const [,c] of people)if(c.checked){
    const name=c.parentElement.textContent;
    const chip=action(selected,name+' ×',()=>{c.checked=false;update();search.focus()});
    chip.setAttribute('aria-label',name+' entfernen');
   }
   const count=list.hidden?people.length:chosen().length;
   send.disabled=!count||!time.value;
   send.textContent=list.hidden?'Alle einladen ('+count+')':'Einladen ('+count+')';
   info.textContent=!people.length?'Aktuell ist niemand zum Einladen verfügbar.':!time.value?'Wähle einen anderen Tag.':'Eine Gruppe pro 24 Stunden. Wer schon eine Einladung bekommen hat, sieht weitere Termine hier, auch ohne neuen Push.';
  }
  function options(){
   time.replaceChildren();
   for(let i=0;i<96;i++){
    const t=String(Math.floor(i/4)).padStart(2,'0')+':'+String(i%4*15).padStart(2,'0');
    if(day.value+'T'+t>d.jetzt)time.add(new Option(t,t));
   }
   if([...time.options].some(o=>o.value==='18:00'))time.value='18:00';
   update();
  }
  day.onchange=options;create.onchange=e=>{if(e.target!==search&&e.target!==day)update()};
  if(d.jetzt.slice(11)>='23:45')day.selectedIndex=1;
  options();
  if(planen){
   planen=false;create.open=true;
   requestAnimationFrame(()=>{if(valid()&&planTitle.isConnected){planTitle.scrollIntoView({block:'start'});planTitle.focus({preventScroll:true})}});
  }
 }
 let pending=false;
 async function load(p_aktion='lesen',p_daten={},quiet=false){
  if(pending||!valid())return;
  const current=epoch,refresh=(resume||quiet||retryRead)&&p_aktion==='lesen';
  resume=false;
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),10000);
  if(quiet)poll=ac;
  else{
   poll?.abort();poll=null;
   pending=true;body.inert=true;note.textContent='Wird geladen …';
  }
  const stale=()=>!valid()||current!==epoch||(quiet&&poll!==ac);
  try{
   const {data,error,status}=await sb.rpc('fitinn_treffpunkt',{p_konto:uid,p_aktion,p_daten}).abortSignal(ac.signal);
   if(stale())return;
   if(status===401||status===403)throw {code:'42501'};
   if(error||!data)throw error||Error('Keine Antwort');
   // Only the next selectable quarter-hour affects the planner.
   const slot=data.jetzt.slice(0,14)+Math.floor(Number(data.jetzt.slice(14,16))/15);
   const next=JSON.stringify([data.zeiten,data.spieler,data.frei_ab,data.tag,slot]);
   if(refresh&&next===snapshot){if(!quiet)note.textContent='';return}
   snapshot=next;
   if(meldung&&/^\d{1,20}$/.test(meldung)){
    const id=meldung;meldung=null;
    Promise.resolve().then(()=>valid()&&sb.rpc('meldungen_gelesen',{p_ids:[id]})).catch(()=>{});
   }
   if(p_aktion==='weg'&&ziel===p_daten.id)ziel=null;
   const drafts=new Map(offlineDrafts),focused=document.activeElement,scroll=box.scrollTop;
   offlineDrafts.clear();retryRead=false;
   if(refresh)for(const el of body.querySelectorAll('details'))if(el.draftKey)drafts.set(el.draftKey,el);
   draw(data,p_aktion,p_daten.id);
   if(refresh){
    for(const el of body.querySelectorAll('details')){
     const old=drafts.get(el.draftKey);
     if(old)el.replaceWith(old);
    }
    if(focused?.isConnected&&body.contains(focused))focused.focus({preventScroll:true});
    box.scrollTop=scroll;note.textContent='';return;
   }
   note.textContent=p_aktion==='lesen'?'':({weg:'Treff verlassen.',privat:'Freigabe zurückgezogen.',teilen:'Ergebnis geteilt.',einladen:'Gruppe erstellt.'})[p_aktion]||'Du bist dabei.';
   const focusRow=[...body.querySelectorAll('[data-round]')].find(el=>el.dataset.round===p_daten.id);
   box.scrollTop=focusRow&&focusRow!==body.querySelector('section')?Math.max(0,focusRow.offsetTop-8):0;
  }catch(e){
   if(stale())return;
   snapshot='';
   // Only retry reads. A timed-out invitation or result may already have been saved.
   retryRead=p_aktion==='lesen'&&(!e?.code||e.code==='AbortError'||e.code==='NETWORK_ERROR'||e.code==='PGRST003');
   if(retryRead){
    for(const el of body.querySelectorAll('details'))if(el.draftKey&&el.open){
     el.remove();offlineDrafts.set(el.draftKey,el);
    }
   }else offlineDrafts.clear();
   body.replaceChildren();
   if(e?.code==='42501')note.textContent='Der Treffpunkt ist für angemeldete Fit-Inn-Spieler der Ersten und Zweiten.';
   else{
    note.textContent=['Eine Einladung pro 24 Stunden','Treff entfallen','Zeit nicht verfügbar','Auswahl prüfen','Werte prüfen'].includes(e?.message)?e.message:'Stand unklar. Bitte lade die Treffs neu.';
    if(retryRead)note.textContent='Verbindung unterbrochen. Wir versuchen es automatisch erneut.';
    action(body,'Treffs neu laden',()=>load());
   }
  }finally{
   clearTimeout(timer);
   if(quiet){if(poll===ac)poll=null}
   else{
    pending=false;
    if(valid()&&resume){if(!document.hidden)void load()}
    else{body.inert=false;body.style.visibility=''}
   }
  }
 }
 await load();
}

function fwFotoImpuls(parent,uid){
 if(!parent||FW.demo||!uid||parent.querySelector('.spFotoImpuls'))return;
 const b=document.createElement('button');b.type='button';b.className='spFotoImpuls';
 b.textContent='Selfie im Fitness-Feed teilen →';
 b.onclick=()=>window.svSportFeed(uid,null,null,true);const foot=parent.querySelector('.fw-unten,[data-wish-label]');if(foot)foot.before(b);else parent.append(b);
 const plan=document.createElement('button');plan.type='button';plan.className='spNextSession';
 plan.textContent='Nächstes Treffen planen';
 plan.onclick=()=>{if(uid===SVU?.id&&!FW.demo&&parent.isConnected)void fwTreffpunkt(null,null,true)};
 b.before(plan);
}
// Ein lokaler Lesestand pro Konto und Gruppe. Die Antwort enthält keine Texte oder Bilder.
(function(){
 const feeds=new Map(),bound=new WeakMap();
 const key=(uid,raum,lauf)=>'sv_feed_1:'+uid+':'+(lauf?'run:'+lauf:raum?'gruppe:'+raum:'fit');
 const current=uid=>uid&&SVU?.id===uid&&!window.__svbcOut&&!FW.demo;
 function get(uid,raum,lauf){
  const k=key(uid,raum,lauf);
  if(!feeds.has(k)){
   let seen={};
   try{
    const old=JSON.parse(localStorage.getItem(k)||'{}');
    seen=Object.fromEntries(Object.entries(old).filter(([id,time])=>/^[a-f0-9-]{36}$/i.test(id)&&Number.isFinite(time)&&time>Date.now()-30*86400000));
   }catch{}
   feeds.set(k,{k,uid,raum,lauf,seen,nodes:new Set(),ids:[],last:-Infinity});
  }
  return feeds.get(k);
 }
 function draw(f){
  const n=f.ids.filter(id=>!f.seen[id]).length;
  for(const node of f.nodes){
   if(bound.get(node)!==f||!node.isConnected){f.nodes.delete(node);continue}
   let pill=node.querySelector('.sv-feed-count');
   if(!current(f.uid)||!n){pill?.remove();continue}
   if(!pill){pill=document.createElement('em');pill.className='sv-feed-count';node.append(pill)}
   const value=String(n);
   if(pill.textContent!==value)pill.textContent=value;
   pill.setAttribute('aria-label',value+' neue Beiträge im Feed');
  }
 }
 async function refresh(f){
  if(!current(f.uid)||f.busy||document.hidden||performance.now()-f.last<60000)return;
  f.last=performance.now();f.busy=true;
  try{
   const {data,error}=await fwSb().rpc('sportfeed_index',{p_konto:f.uid,p_raum:f.raum,p_lauf:f.lauf});
   f.ids=!error&&Array.isArray(data)&&current(f.uid)?data:[];
  }catch{f.ids=[]}finally{f.busy=false;draw(f)}
 }
 window.svFeedBadge=(node,uid,raum=null,lauf=null)=>{
  if(!node)return;
  const prev=bound.get(node);
  if(!current(uid)){prev?.nodes.delete(node);bound.delete(node);node.querySelector('.sv-feed-count')?.remove();return}
  const f=get(uid,raum,lauf);
  if(prev!==f){prev?.nodes.delete(node);bound.set(node,f);f.nodes.add(node)}
  if(!node.isConnected){queueMicrotask(()=>{if(node.isConnected&&bound.get(node)===f){draw(f);void refresh(f)}});return}
  draw(f);void refresh(f);
 };
 window.svFeedSeen=(uid,raum,lauf,id)=>{
  if(!current(uid)||!/^[a-f0-9-]{36}$/i.test(id))return;
  const f=get(uid,raum,lauf);
  if(f.seen[id])return;
  f.seen[id]=Date.now();
  try{localStorage.setItem(f.k,JSON.stringify(f.seen))}catch{}
  draw(f);
 };
 function sync(){
  for(const f of feeds.values()){
   draw(f);
   if(!current(f.uid)||!f.nodes.size){if(!f.busy)feeds.delete(f.k);continue}
   if([...f.nodes].some(n=>n.getClientRects().length))void refresh(f);
  }
 }
 setInterval(sync,65000);document.addEventListener('visibilitychange',sync);
})();
window.svSportFeed=async function(uid,raum=null,lauf=null,teilen=false){
 const sb=fwSb();
 if(!sb||!uid||uid!==SVU?.id||FW.demo||document.querySelector('#sportFeed'))return;
 const box=document.createElement('dialog');box.id='sportFeed';
 const title=lauf?'Teamfeed':'Fitness-Feed';box.setAttribute('aria-label',title);
 box.innerHTML=`<header><div><small></small><h2>${title}</h2></div><button aria-label="Schließen">×</button></header>
 <main><select aria-label="Wer sieht deinen Beitrag?" hidden></select>
 <textarea maxlength="280" placeholder="Was hast du heute gemacht?" aria-label="Dein Beitrag"></textarea>
 <img hidden alt="Dein Foto"><input hidden type="file" accept="image/*">
 <div><button>Foto wählen</button><button>Posten</button></div><small></small><label class="spJubelOpt"><input type="checkbox"> Push bei Applaus für diesen Beitrag</label></main>
 <p role="status"></p><button class="feedReload">Aktualisieren</button><section></section>`;
 document.body.append(box);box.showModal();
 const $=s=>box.querySelector(s),text=$('textarea'),pic=$('img'),file=$('input'),note=$('p'),list=$('section'),scope=$('select');
 const [close,choose,post]=box.querySelectorAll('button');
 const ok=()=>box.open&&uid===SVU?.id&&!window.__svbcOut&&!FW.demo;
 const guard=setInterval(()=>{if(!ok())box.close()},500);
 const viewing=new Map();
 function visible(el){
  if(!ok()||document.hidden||!el.isConnected||!el.getClientRects().length)return false;
  const r=el.getBoundingClientRect(),b=box.getBoundingClientRect();
  const top=Math.max(0,b.top,r.top),bottom=Math.min(innerHeight,b.bottom,r.bottom);
  return bottom-top>=Math.min(r.height,innerHeight,b.height)*.5&&el.contains(document.elementFromPoint(r.left+r.width/2,(top+bottom)/2));
 }
 const resetViewing=()=>viewing.clear();
 document.addEventListener('visibilitychange',resetViewing);
 const readTimer=setInterval(()=>{
  if(!ok()||document.hidden){viewing.clear();return}
  for(const el of list.querySelectorAll('article[data-feed-post]')){
   if(!visible(el)){viewing.delete(el);continue}
   if(!viewing.has(el))viewing.set(el,performance.now());
   else if(performance.now()-viewing.get(el)>=900){
    window.svFeedSeen?.(uid,raum,lauf,el.dataset.feedPost);delete el.dataset.feedPost;viewing.delete(el);
   }
  }
 },300);
 box.addEventListener('close',()=>{clearInterval(readTimer);document.removeEventListener('visibilitychange',resetViewing);viewing.clear()},{once:true});
 box.onclose=()=>{clearInterval(guard);box.remove()};close.onclick=()=>box.close();
 let busy=false,photo='',ready=false,photoOK=false;
 function lock(v){
  for(const control of list.querySelectorAll('button'))control.disabled=v;
  busy=v;$('.feedReload').disabled=v;scope.disabled=v;choose.disabled=v||!ready||(!photoOK&&!photo);
  post.disabled=v||!ready||!!photo&&!photoOK||!(photo||text.value.trim());text.disabled=v;
 }
 text.oninput=()=>lock(false);
 function reset(){photo='';pic.hidden=true;pic.removeAttribute('src');file.value='';choose.textContent='Foto wählen'}
 choose.onclick=()=>{if(photo){reset();lock(false)}else file.click()};
 file.onchange=async()=>{
  const f=file.files[0];if(!f||busy)return;
  lock(true);note.textContent='Foto vorbereiten …';
  const url=URL.createObjectURL(f);
  try{
   if(f.size>25000000)throw Error();
   const img=new Image();img.src=url;await img.decode();
   const c=document.createElement('canvas');
   for(const max of [1200,960,760,560,400]){
    const scale=Math.min(1,max/Math.max(img.width,img.height));
    c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const src=c.toDataURL('image/jpeg',.84);
    if(src.length<135000&&src.startsWith('data:image/jpeg;')){photo=src;break}
   }
   if(!photo)throw Error();
   pic.src=photo;pic.hidden=false;choose.textContent='Foto entfernen';note.textContent='Nur mit Zustimmung aller im Bild posten. Achte auf fremde Partnerlogos.';
  }catch{reset();note.textContent='Bitte ein kleineres Foto als JPG oder PNG auswählen.'}
  finally{URL.revokeObjectURL(url);lock(false)}
 };
 function render(rows,more){
  if(!more){viewing.clear();list.replaceChildren()}else list.querySelector('.spOlder')?.remove();
  for(const r of rows){
   const item=document.createElement('article');
   if(!r.meins&&r.id)item.dataset.feedPost=r.id;
   const add=(tag,s)=>{const a=document.createElement(tag);a.textContent=s;item.append(a);return a};
   add('b',r.meins?'Du':r.name);add('time',new Date(r.am).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
   if(r.inhalt)add('p',r.inhalt);
   if(r.bild?.startsWith('data:image/jpeg;base64,')){const im=add('img','');im.alt='Trainingsfoto';im.loading='lazy';im.src=r.bild}
   if(r.meins||r.applaudiert){
    add('small',(r.applaudiert?'Angefeuert · ':'')+(r.jubel||0)+' × Applaus');
   }else{
    const cheer=add('button','Anfeuern · '+(r.jubel||0));cheer.className='spJubel';cheer.onclick=()=>load('jubel',{id:r.id},cheer);
   }
   if(r.meins){const del=add('button','Löschen');del.onclick=()=>{if(del.textContent==='Löschen'){del.textContent='Wirklich löschen?';return}load('weg',{id:r.id})}}
   list.append(item);
  }
  if(rows.length===12){
   const older=document.createElement('button');older.className='spOlder';older.textContent='Ältere Beiträge';
   older.onclick=()=>load('lesen',{vor:rows.at(-1).am,id:rows.at(-1).id});list.append(older);
  }
  if(!more&&!rows.length)list.textContent='Noch keine Beiträge. Wie lief dein Training?';
 }
 async function load(action='lesen',payload={},reaction=null){
  if(!ok()||busy)return;
  if(reaction)reaction.setAttribute('aria-busy','true');
  lock(true);note.textContent=action==='post'?'Wird gepostet …':'';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  const rpc=a=>{const task=sb.rpc('fitness_feed',{p_konto:uid,p_raum:raum,p_lauf:lauf,p_aktion:a,p_daten:a==='lesen'&&action!=='lesen'?{}:payload});
   return task.abortSignal?task.abortSignal(controller.signal):task;
  };
  try{
   let res=await rpc(action);
   if(!ok())return;
   if(res.error)throw res.error;
   if(action==='weg')res=await rpc('lesen');
   if(!ok()||res.error||!Array.isArray(res.data?.posts))throw Error();
   ready=true;photoOK=res.data.foto_erlaubt!==false;caption();
   if(action==='jubel'&&reaction&&list.contains(reaction)){
    // Die Antwort enthält nur die zwölf neuesten Beiträge. Ältere Seiten behalten.
    const confirmed=res.data.posts.find(row=>row.id===payload.id&&row.applaudiert);
    reaction.onclick=null;
    reaction.setAttribute('aria-disabled','true');
    reaction.setAttribute('aria-live','polite');
    reaction.textContent='Angefeuert'+(Number.isSafeInteger(confirmed?.jubel)?' · '+confirmed.jubel:'');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     reaction.animate?.([{transform:'scale(.96)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});
   }else render(res.data.posts,!!payload.vor);
   if(action==='post'){reset();$('.spJubelOpt input').checked=false;text.value='';note.textContent='Gepostet';box.scrollTop=0}
  }catch(err){
   if(action==='lesen'||err?.code==='42501'||err?.message==='Beitrag nicht verfügbar'){
    ready=false;viewing.clear();list.replaceChildren();
   }else if(reaction&&list.contains(reaction)){
    reaction.textContent='Erneut anfeuern';
   }
   note.textContent=err?.message==='Beitrag nicht verfügbar'?'Dieser Beitrag ist nicht mehr verfügbar. Bitte aktualisieren.':err?.message==='Pause'?'Bitte warte einen Moment. Bis zu 15 Beiträge am Tag sind möglich.':
    err?.code==='42501'?(lauf?'Aktiviere die Teamfreigabe in der Laufchallenge.':'Diese Runde ist nicht mehr verfügbar.'):
    'Feed konnte nicht geladen werden. Bitte aktualisieren.';
  }
  finally{reaction?.removeAttribute('aria-busy');clearTimeout(timeout);lock(false)}
 }
 $('.feedReload').onclick=()=>load('lesen');
 post.onclick=()=>load('post',{text:text.value.trim(),bild:photo||null,push:$('.spJubelOpt input').checked});
 function caption(){
  $('header small').textContent=lauf?'Laufchallenge':raum?'Nur deine Runde':'Fit-Inn';
  post.textContent=lauf?'Posten':raum?'In Runde posten':'Für alle posten';
  $('main small').textContent=(lauf?'Für Erwachsene mit Teamfreigabe.'+(ready&&!photoOK?' Für Bilder aktiviere die Fotofreigabe in der Laufchallenge.':''):raum?'Nur für Zusagen dieser Runde bis 24 Stunden nach Start.':'Für alle erwachsenen Fit-Inn-Mitglieder.')+' Mit deinem Kurznamen.'+(!raum?' 30 Tage sichtbar.':'');
 }
 const presence=document.createElement('aside');list.before(presence);
 const showHere=()=>window.svGeradeHier?.(presence,uid,lauf?'lauffeed':raum?'gruppe':'fitfeed',lauf||raum);
 caption();lock(true);
 if(!lauf&&!raum){
  $('.feedReload').hidden=true;scope.add(new Option('Alle im Fit-Inn',''));
  try{
   const {data,error}=await sb.rpc('fitinn_treffpunkt',{p_konto:uid,p_aktion:'lesen',p_daten:{}});
   if(error||!ok())throw Error();
   for(const x of data.zeiten.filter(x=>x.dabei&&x.gestartet).sort((a,b)=>b.zeit.localeCompare(a.zeit))){
    const names=x.mitglieder.filter(m=>m.name!=='Du').map(m=>m.name);
    const label=names.slice(0,2).join(', ')+(names.length>2?' +'+(names.length-2):'');
    scope.add(new Option(x.zeit.slice(8,10)+'.'+x.zeit.slice(5,7)+'. · '+x.zeit.slice(11)+' Uhr · '+(label||'Deine Runde'),x.id));
   }
   if(scope.length>1){scope.hidden=false;scope.selectedIndex=teilen?1:0;raum=scope.value||null;caption()}
  }catch{note.textContent='Runden nicht verfügbar. Bitte erneut öffnen.';return}
  $('.feedReload').hidden=false;scope.onchange=()=>{raum=scope.value||null;ready=false;list.replaceChildren();caption();showHere();load()};
 }
 showHere();lock(false);await load();
};

(function(){var s=document.createElement('style');s.textContent="#fwHub{position:fixed;inset:0;z-index:55;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-b{max-width:520px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 28px);display:flex;flex-direction:column;gap:12px}\n#fwHub h2{margin:0;font-size:28px;line-height:1.1;color:var(--fw-fg,#f6f6f2)}#fwHub h3{margin:0 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub p{margin:0;line-height:1.45;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-kopf2{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;color:var(--fw-fg2,#c8d2e4);min-height:36px}\n#fwHub .fw-x{background:none;border:0;color:var(--fw-fg2,#c8d2e4);font:inherit;padding:8px 0;cursor:pointer}\n#fwHub .fw-auge{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-or,#ff8731)}\n#fwHub .fw-bahn{height:4px;border-radius:2px;background:var(--fw-li,rgba(255,255,255,.14));overflow:hidden}#fwHub .fw-bahn i{display:block;height:100%;background:var(--fw-or,#ff8731)}\n#fwHub .fw-fig{width:100%;aspect-ratio:4/3;max-height:34vh;border-radius:18px;overflow:hidden;background:transparent;border:0;padding:0;cursor:zoom-in}#fwHub .fw-fig[hidden]{display:none}\n#fwHub .fw-fig img,#fwHub .fw-fig video{width:100%;height:100%;object-fit:contain;display:block}\n#fwHub .fw-tipp{font-size:15px}#fwHub .fw-empf{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-ein{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}\n#fwHub .fw-zahl{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:16px;padding:10px;min-width:0}\n#fwHub .fw-zahl span{display:block;font-size:12px;color:var(--fw-fg2,#c8d2e4);margin-bottom:6px}\n#fwHub .fw-zahl div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n#fwHub .fw-zahl b{font-size:30px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-zahl button{width:44px;height:44px;border-radius:50%;border:1px solid var(--fw-li2,rgba(255,255,255,.22));background:none;color:var(--fw-fg,#f6f6f2);font-size:24px;line-height:1;cursor:pointer}\n#fwHub .fw-zahl button:active{transform:scale(.94)}\n#fwHub .fw-unten{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:8px}\n#fwHub#fwHub .btn{width:100%;min-height:52px;font-size:17px;border-radius:14px;box-shadow:none!important}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-or,#ff8731)!important;color:var(--fw-auf,#041127)!important;border-color:transparent!important}\n#fwHub#fwHub .btn.ghost{background:transparent!important;color:var(--fw-fg,#f6f6f2)!important;border:1px solid var(--fw-li2,rgba(255,255,255,.22))!important}\n#fwHub .fw-liste span:has(.fw-planbild:not([hidden])){align-items:center}\n#fwHub .fw-liste button.fw-planbild:not([hidden]){display:flex;align-items:center;gap:8px;min-height:54px;min-width:0;flex:1;background:none;border:0;text-align:left;color:inherit;font:inherit;padding:0}\n#fwHub .fw-planbild img{width:clamp(48px,16vw,84px);height:54px;object-fit:contain;flex:none}\n#fwHub .fw-planbild b{overflow-wrap:anywhere;line-height:1.26}\n#fwHub .fw-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n#fwHub .fw-liste li{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}\n#fwHub .fw-liste span{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#fwHub .fw-liste b{font-weight:600;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-liste em{font-style:normal;font-size:13px;color:var(--fw-fg2,#c8d2e4);white-space:nowrap}#fwHub .fw-liste span.ok em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-ring{position:relative;width:min(62vw,240px);aspect-ratio:1;margin:8px auto}\n#fwHub .fw-ring svg{width:100%;height:100%;transform:rotate(-90deg)}#fwHub .fw-ring circle{fill:none;stroke-width:8}\n#fwHub .fw-r0{stroke:var(--fw-li,rgba(255,255,255,.14))}#fwHub .fw-r1{stroke:var(--fw-or,#ff8731);stroke-linecap:round;transition:stroke-dashoffset 1s linear}\n#fwHub .fw-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-variant-numeric:tabular-nums;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-pausenwahl:not([hidden]){display:flex;align-items:center;text-align:left;gap:12px;min-height:48px;font-size:15px;line-height:1.4;padding:6px 0;cursor:pointer;text-wrap:pretty}\n#fwHub .fw-pausenwahl[hidden]{display:none}\n#fwHub .fw-pausenwahl input{flex:none;width:23px;height:23px;accent-color:var(--fw-mint);margin:0}\n#fwHub .fw-pauseb{text-align:center}#fwHub .fw-pauseb .fw-kopf2{text-align:left}\n#fwHub .fw-rekord{font-weight:700;color:var(--fw-or,#ff8731);font-size:18px}\n#fwHub .fw-puls{display:inline-flex;align-items:center;gap:6px;font-size:13px}#fwHub .fw-puls b{font-size:18px;color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-puls i{width:8px;height:8px;border-radius:50%;background:#e5484d;animation:fwPuls 1s ease-in-out infinite}\n@keyframes fwPuls{50%{transform:scale(1.5);opacity:.6}}\n#fwHub .fw-rpe{display:flex;flex-direction:column;gap:10px}#fwHub .fw-rpe span{display:flex;justify-content:space-between;gap:10px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rpe b{color:var(--fw-fg,#f6f6f2)}#fwHub .fw-rpe input{width:100%;accent-color:#ff8731;height:36px}\n#fwHub .fw-pkt{text-align:center;padding:10px 0}#fwHub .fw-pkt b{display:block;font-size:88px;line-height:1;color:var(--fw-or,#ff8731);font-variant-numeric:tabular-nums}\n#fwHub .fw-pkt span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n#fwHub .fw-drei div{border:1px solid var(--fw-li,rgba(255,255,255,.14));border-radius:14px;padding:10px 4px;text-align:center}\n#fwHub .fw-drei b{display:block;font-size:24px;color:var(--fw-fg,#f6f6f2)}#fwHub .fw-drei span{font-size:12px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-cool{border-left:3px solid var(--fw-bl,#2f8bef);padding:4px 0 4px 12px}#fwHub .fw-cool b{color:var(--fw-fg,#f6f6f2)}\n#fwHub .fw-spitzen{margin-top:8px}#fwHub .fw-rang,#fwHub .fw-top{list-style:none;margin:0 0 10px;padding:0}\n#fwHub .fw-rang li,#fwHub .fw-top li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--fw-li,rgba(255,255,255,.14));color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-rang li span,#fwHub .fw-top li span{flex:1;min-width:0}#fwHub .fw-rang b,#fwHub .fw-top b{color:var(--fw-fg,#f6f6f2);white-space:nowrap}\n#fwHub .fw-top em{font-style:normal;font-size:13px;min-width:64px;text-align:right}#fwHub li.ich span,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-link{background:none;border:0;padding:6px 0;color:var(--fw-fg2,#c8d2e4);text-decoration:underline;font:inherit;font-size:13px;cursor:pointer}\n#fwHub .fw-jetzt{animation:fwJetzt 1.2s ease-in-out infinite}@keyframes fwJetzt{50%{transform:scale(1.03)}}\n@media (prefers-reduced-motion:reduce){#fwHub .fw-jetzt,#fwHub .fw-puls i{animation:none}#fwHub .fw-r1{transition:none}}\n#fwHub .fw-puls[hidden]{display:none}\n#fwHub{--fw-floor:#071323;--fw-mint:#93efca;background:var(--fw-floor);font-variant-numeric:tabular-nums}\n#fwHub .fw-b{padding-inline:clamp(16px,5vw,28px)}\n#fwHub h2{font:800 clamp(33px,8.5vw,46px)/1.02 Heim,system-ui;letter-spacing:-.012em;overflow-wrap:anywhere;text-wrap:balance}\n#fwHub .fw-kopf2{min-height:46px}\n#fwHub .fw-x,#fwHub .fw-link{min-height:44px}\n#fwHub .fw-bahn i{background:var(--fw-mint)}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-family:Heim,system-ui;font-weight:800;letter-spacing:-.015em}\n#fwHub .fw-r1{stroke:var(--fw-mint)}\n#fwHub .fw-rang li.ich,#fwHub .fw-top li.ich,#fwHub li.ich b,#fwHub li.ich em{color:var(--fw-or,#ff8731)}\n#fwHub .fw-top li,#fwHub .fw-rang li{padding-block:12px;overflow-wrap:anywhere}\n#fwHub .fw-unten .btn{min-height:50px;border-radius:14px!important}\n#fwHub .fw-liste li{padding-block:13px}\n#fwHub .fw-empf{padding:0}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-rekord{animation:fwBest .4s ease-out both}@keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}\n\n#fwHub h2{font:650 clamp(25px,6.8vw,32px)/1.13 InterV,system-ui;letter-spacing:-.035em;text-wrap:balance}\n#fwHub .fw-paar,#fwHub .fw-origin{font-size:14px;color:var(--fw-fg2,#c8d2e4)}\n#fwHub .fw-empf p{font-weight:500;color:var(--fw-fg,#f6f6f2);text-wrap:pretty}\n#fwHub #fwVorschlag,#fwHub .fw-guide summary{display:flex;align-items:center;min-height:44px;border:0;background:none;color:var(--fw-mint);cursor:pointer;padding:0;text-align:left;font:600 15px/1.35 InterV,system-ui}\n#fwHub .fw-guide summary::before{content:'+';font-size:20px;margin-right:10px}\n#fwHub .fw-guide[open] summary::before{content:'−'}\n#fwHub .fw-guide li{line-height:1.55;margin-bottom:6px}\n#fwHub .fw-guide p{margin:8px 0}\n#fwHub .fw-ein{grid-template-columns:1fr;gap:8px}\n#fwHub .fw-zahl{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n#fwHub .fw-zahl span{margin:0;font-size:14px}\n#fwHub .fw-zahl b{min-width:66px;font-weight:550;font-size:26px;text-align:center}\n#fwHub .fw-zahl button{width:48px;height:48px;background:var(--fw-btn,#223653);border:none;flex:none}\n#fwHub .fw-zahl,#fwHub .fw-liste li,#fwHub .fw-drei div{background:var(--fw-sheet,#12243b);border:0;border-radius:14px}\n#fwHub#fwHub .btn{box-shadow:none!important;border:none!important;min-height:46px}\n#fwHub#fwHub .btn.ghost{background:var(--fw-sheet,#12243b)!important}\n#fwHub .fw-b button,#fwHub .fw-b input{min-height:44px}\n#fwHub .fw-b input{font-size:16px}\n#fwHub .fw-b p,#fwHub .fw-b li{text-wrap:pretty}\n#fwHub .fw-b .fw-kopf2{font-size:14px}\n#fwHub .fw-b .fw-liste b{font-weight:550}\n#fwHub .fw-top li.ich em,#fwHub .fw-rang li.ich b{color:var(--fw-or,#ff8731)}\n#fwHub .fi-msg:empty{display:none}\n@media(max-width:365px){#fwHub .fw-zahl div{width:100%}}\n@media(prefers-reduced-motion:reduce){#fwHub *{animation:none!important;transition:none!important}}\n\n#fwHub#fwHub .fw-b .fw-unten button.btn{border:0!important;box-shadow:none!important;font-weight:600!important;font-size:16px!important;min-height:50px!important}\n#fwHub .fw-satzb .fw-empf p{font-weight:450!important}\n#fwHub .fw-b .fw-zahl button{box-shadow:none!important}\n#fwHub .fw-b .fw-tipp{font-size:16px}\n\n#fwHub .fw-b{font-variant-numeric:tabular-nums}\n#fwHub .fw-b h2{font-size:clamp(23px,6.6vw,32px);font-weight:600;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-satzb{gap:9px}\n#fwHub .fw-satzb .fw-fig{height:clamp(145px,24svh,260px);aspect-ratio:auto;flex:none}\n#fwHub .fw-detail{margin:auto;padding-block-start:12px;width:min(96vw,840px);max-width:100%;border:none;padding:12px 0 0;background:var(--fw-bg,#041127);color:var(--fw-fg,#f6f6f2);border-radius:18px;text-align:center}\n#fwHub .fw-detail::backdrop{background:#030a18}\n#fwHub .fw-detail img{width:100%;height:auto;max-height:76svh;object-fit:contain}\n#fwHub .fw-detail button{background:none;color:inherit;font:inherit;border:0;padding:14px;min-height:48px}\n#fwHub .fw-liste{gap:16px;counter-reset:paar}\n#fwHub .fw-liste li{position:relative;background:none;padding:0 0 0 38px;counter-increment:paar}\n#fwHub .fw-liste li::before{content:counter(paar,decimal-leading-zero);position:absolute;left:0;top:0;color:var(--fw-fg2,#c8d2e4);font-weight:450}\n#fwHub .fw-zahl b{font-size:29px;letter-spacing:-.03em}\n#fwHub .fw-ring{width:min(66vw,29svh,270px);margin:clamp(10px,4svh,36px) auto}\n#fwHub .fw-ring circle{stroke-width:5}\n#fwHub .fw-ring b,#fwHub .fw-pkt b{font-weight:500;letter-spacing:-.055em;font-size:clamp(64px,19vw,90px)}\n#fwHub .fw-ergb .fw-drei div{background:none;padding:8px 0}\n#fwHub .fw-ergb .fw-best b,#fwHub .fw-b li.ich :is(span,b,em){color:var(--fw-or,#ff8731)}\n@media(prefers-reduced-motion:no-preference){\n  #fwHub .fw-ergb .fw-best{animation:fwBest .42s .91s both}\n  @keyframes fwBest{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}\n}\n\n#fwHub .fw-coach{overflow-wrap:anywhere}\n#fwHub .fw-coach button{min-height:44px}\n#fwHub .fw-coach strong{display:block;font-size:19px;line-height:1.3}\n#fwHub .fw-optionen.fw-coach small{color:var(--fw-fg2)!important;display:block;line-height:1.45;margin:10px 0}\n#fwHub .fw-coach .fw-metriken{display:flex;flex-wrap:wrap;gap:8px}\n/* Gesundheitsansicht. Die Akzentfarbe markiert die nächste Aktion. */\n/* Die Trainingsfläche behält in beiden App-Themes denselben Kontrast. */\n#fwHub{\n color-scheme:dark;\n --fw-bg:#1b2221;--fw-floor:var(--fw-bg);--fw-fg:#f1f5ef;--fw-fg2:#bed0c4;\n --fw-btn:#34453e;--fw-sheet:#26312e;--fw-mint:#bbd9b4;--fw-auf:#17241e;\n --fw-action:#c7dfbb;--fw-or:var(--fw-mint);--fw-li:rgba(193,225,209,.14);\n font-family:InterV,system-ui,sans-serif\n}\n#fwHub#fwHub .btn.fw-haupt{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub#fwHub .btn.ghost{color:var(--fw-fg)!important;border:0!important;box-shadow:none!important}\n#fwHub .fw-b h2{font:800 clamp(30px,8.4vw,40px)/1.04 Heim,InterV,system-ui;letter-spacing:-.02em}\n#fwHub .fw-b .fw-paar,#fwHub .fw-b .fw-auge{font:750 11px/1.35 InterV,system-ui;color:var(--fw-mint);letter-spacing:.11em;text-transform:uppercase}\n#fwHub .fw-b .fw-tipp{color:var(--fw-fg2);font-size:15px}\n#fwHub .fw-b .fw-ein{background:var(--fw-sheet);border-radius:19px;gap:0;padding:2px 6px}\n#fwHub .fw-b .fw-ein .fw-zahl{padding:7px 8px}\n#fwHub .fw-b .fw-zahl button{color:var(--fw-fg)}\n#fwHub .fw-b .fw-liste li::before{color:var(--fw-mint);font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-bahn{height:3px}\n#fwHub .fw-b .fw-jetzt{animation:none}\n#fwHub .fw-b .fw-ring b{color:var(--fw-fg)}\n#fwHub .fw-b .fw-ergb,#fwHub .fw-b .fw-origin{color:var(--fw-fg2)}\n\n#fwHub .fw-week,#fwHub .fw-check,#fwHub .fw-geraet{display:grid;gap:12px;padding:12px 0}\n#fwHub .fw-geraet [data-pulsprobe]{width:100%;margin:4px 0 12px;font-size:16px;white-space:normal}\n#fwHub .fw-geraet [data-pulsprobe]+output:not([hidden]){display:block;color:var(--fw-mint);font-size:15px;line-height:1.45;margin:0 0 18px;text-wrap:pretty}\n#fwHub .fw-geraet .fw-metriken{margin-top:12px}\n#fwHub .fw-geraet[hidden]{display:none}\n#fwHub .fw-geraet summary{cursor:pointer;line-height:1.35;padding:12px 0;min-height:44px;box-sizing:border-box;color:var(--fw-mint)}\n#fwHub .fw-stats,#fwHub .fw-days,#fwHub .fw-bars{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}\n#fwHub .fw-stats{grid-template-columns:repeat(3,minmax(0,1fr))}\n#fwHub .fw-stats span,#fwHub .fw-bars span{font-size:12px;color:var(--fw-fg2)}\n#fwHub .fw-stats b{display:block;font:800 40px/1.1 Heim,system-ui;color:var(--fw-fg)}\n#fwHub .fw-days i{height:6px;border-radius:4px;background:var(--fw-btn)}\n#fwHub .fw-days i.done,#fwHub .fw-tagesliste summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer}\n#fwHub .fw-tagesliste summary::after{content:'+'}\n#fwHub .fw-tagesliste[open] summary::after{content:'−'}\n#fwHub .fw-tagesliste ul{list-style:none;padding:0;margin:0;font-variant-numeric:tabular-nums}\n#fwHub .fw-tagesliste li{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;padding-block:6px;font-size:15px}\n#fwHub .fw-tagesliste b{font-weight:550;overflow-wrap:anywhere}\n#fwHub .fw-bars i{background:var(--fw-mint)}\n#fwHub .fw-bars{align-items:end;gap:2px;margin:12px 0}\n#fwHub .fw-bars span{display:grid;text-align:center;gap:5px;font-size:clamp(10px,2.7vw,12px);overflow-wrap:anywhere}\n#fwHub .fw-bars i{margin:auto;width:55%;border-radius:4px}\n#fwHub .fw-check div,#fwHub .fw-metriken{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-check button,#fwHub .fw-metriken button{border:0;flex:1;padding:8px 10px;background:var(--fw-sheet);color:var(--fw-fg);font:550 14px InterV,system-ui;border-radius:12px;min-height:48px;cursor:pointer}\n#fwHub :is(.fw-check,.fw-metriken) button[aria-pressed=true]{color:var(--fw-auf);background:var(--fw-action)}\n#fwHub .fw-check p,#fwHub .fw-geraet p,#fwHub .fw-week p{font-size:14px}\n#fwHub .fw-check h3{text-transform:none;color:var(--fw-fg);letter-spacing:0;font-size:18px;margin:0}\n#fwHub #fwLos:disabled{opacity:.42}\n\n#fwHub .fw-recap summary{min-height:44px;display:list-item;cursor:pointer;padding:12px 0;color:var(--fw-mint);font-weight:550}\n#fwHub .fw-recap p{font-size:14px;margin:9px 0}\n#fwHub .fw-blocks{display:grid;gap:14px;margin:20px 0}\n#fwHub .fw-blocks div{display:grid;grid-template-columns:1fr auto;gap:4px}\n#fwHub .fw-blocks :is(small,meter){grid-column:1/-1;width:100%;color:var(--fw-fg2)}\n#fwHub .fw-blocks meter::-webkit-meter-bar{border:0;background:var(--fw-btn)}\n#fwHub .fw-blocks meter::-webkit-meter-optimum-value{background:var(--fw-mint)}\n#fwHub .fw-emblems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;text-align:center}\n#fwHub .fw-emblems div{display:grid;gap:5px;align-content:start;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-emblems .earned{color:var(--fw-mint)}\n#fwHub .fw-emblems svg{width:min(88px,100%);margin:0 auto 4px}\n#fwHub .fw-emblems small{font-size:12px;text-wrap:balance}\n\n#fwHub .fw-stage{overflow-y:auto;overflow-x:hidden;touch-action:pan-y pinch-zoom;max-height:62svh;overscroll-behavior:contain}\n#fwHub .fw-stage img{display:block;max-width:none;max-height:none}\n#fwHub .fw-stage:is([data-pos=\"1\"],[data-pos=\"2\"]) img{width:200%}\n#fwHub .fw-views{display:flex;justify-content:center;flex-wrap:wrap}\n#fwHub .fw-views button{font-size:14px;padding:8px 11px;border-radius:12px}\n#fwHub .fw-views [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-reflex div{display:flex;flex-wrap:wrap;gap:6px}\n#fwHub .fw-reflex button{flex:auto;min-height:48px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);border:0;border-radius:12px;font:inherit;padding:8px}\n#fwHub .fw-reflex button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n\n#fwHub .fw-uhr{display:grid;align-items:center;grid-template-columns:1fr auto;gap:8px 18px;margin:12px 0}\n#fwHub .fw-uhr button{min-height:50px;border:0;border-radius:14px;background:#a7e6cb;color:#072e23;font:650 16px InterV,system-ui}\n#fwHub .fw-uhr output{font:650 30px InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-uhr small{grid-column:1/-1;text-wrap:pretty;line-height:1.45}\n#fwHub .fw-check div{flex-wrap:wrap}\n\n#fwHub :is(.fw-optionen,.fw-treff) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub :is(.fw-optionen,.fw-treff) :is(select,input){display:block;min-height:48px;font-size:16px;margin:6px 0;max-width:100%}\n#fwHub :is(.fw-optionen,.fw-treff) button{min-height:44px}\n#fwHub .fw-optionen [aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .sv-jahr .sj-title h3{margin:7px 0;color:inherit;font-size:clamp(25px,7vw,34px);line-height:1.08;letter-spacing:-.02em;text-transform:none}\n#fwHub .sv-jahr p{margin:12px 0;font-size:15px}\n#fwHub .sv-jahr article p:first-of-type{color:inherit;font-size:16px}\n#fwHub .sv-jahr button,#fwHub .sv-jahr select{min-height:46px}\n#fwHub .fw-pausenpuls{font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums;margin:6px 0 12px;text-align:left}\n#fwHub .fw-pausenpuls[hidden]{display:none}\n#fwHub .fw-gurt[hidden]{display:none}\n#fwHub .fw-gurt{margin:12px 0;font-variant-numeric:tabular-nums;text-align:left}\n#fwHub details.fw-gurt>summary{min-height:44px;line-height:1.4;padding:12px 0;cursor:pointer;font-size:15px;font-weight:500}\n#fwHub details.fw-gurt>p{font-size:14px;line-height:1.45;color:var(--fw-fg2);margin:0 0 12px}\n#fwHub .fw-gurt>div{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#fwHub .fw-gurt small{font-size:13px;color:var(--fw-fg2);line-height:1.35}\n#fwHub .fw-pulsb{border:0;background:color-mix(in srgb,currentColor 8%,transparent);border-radius:14px;min-height:44px;padding:8px 14px;color:inherit;font:inherit;font-size:15px;cursor:pointer}\n#fwHub .fw-gurt svg{width:100%;height:auto;max-height:70px;display:block;margin:6px 0}\n#fwHub .fw-gurt path{stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n#fwHub .fw-gurt [hidden],#fwHub [data-fw-puls][hidden]{display:none!important}\n#fwHub .fw-puls i{animation:none}\n#fwHub .fw-gurt [data-now-bpm]{display:block;font-size:23px;line-height:1.2;color:var(--fw-fg);letter-spacing:-.03em}\n#fwHub .fw-gurt svg{color:var(--fw-akzent,currentColor)}\n#fwHub .fw-check button[hidden],#fwHub #fwFeedback:empty{display:none}\n#fwHub #fwFeedback{line-height:1.45;text-wrap:pretty;text-align:left}\n#fwHub #fwMerkeLocker{min-height:48px;flex:auto;width:100%}\n#fwHub .fw-rueckmeldung{margin:20px 0;color:var(--fw-fg)}\n#fwHub .fw-rueckmeldung p{font-size:15px;line-height:1.45;margin:6px 0 12px;color:var(--fw-fg2)}\n#fwHub .fw-rueckmeldung .fw-metriken button{min-height:48px;flex:1 1 144px;overflow-wrap:anywhere}\n#fwHub .fw-rueckmeldung button[aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-locker{margin:12px 0}\n#fwHub .fw-locker summary{padding:12px 0;min-height:48px;cursor:pointer}\n#fwHub .fw-locker p{margin:8px 0;font-size:15px}\n#fwHub .fw-locker .fw-metriken button{flex:1 1 144px;min-height:48px;overflow-wrap:anywhere}\n#fwHub .fw-reflex .fw-wochenwahl[hidden],#fwHub .fw-wochenwahl button[hidden]{display:none}\n#fwHub .fw-wochenwahl small{width:100%;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-wochenwahl small:empty{display:none}\n#fwHub .fw-satzkurve{margin:0 0 14px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve summary{cursor:pointer;min-height:46px;line-height:1.4;padding:12px 0;font-weight:600}\n#fwHub .fw-satzkurve svg{display:block;width:100%;height:auto;color:var(--fw-mint)}\n#fwHub .fw-satzkurve div{display:flex;justify-content:space-between}\n#fwHub .fw-satzkurve :is(p,div){font-size:13px;color:var(--fw-fg2);margin:4px 0}\n#fwHub .fw-check div:has([data-mode]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub :is(.fw-vergleich,.fw-note) summary{cursor:pointer;min-height:48px;padding:13px 0;font:600 16px InterV,system-ui}\n#fwHub .fw-vergleich table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums;color:inherit}\n#fwHub .fw-vergleich caption{text-align:left;font-size:17px;font-weight:650;padding:18px 0 8px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td){text-align:left;vertical-align:top;padding:8px 3px;overflow-wrap:anywhere}\n#fwHub .fw-vergleich :is(th,td):first-child{width:18%}\n#fwHub .fw-vergleich :is(th,small,span,p){color:var(--fw-fg2);font-weight:450;font-size:14px}\n#fwHub .fw-vergleich small{display:block;margin-top:3px}\n#fwHub .fw-vergleich tbody td:last-child{font-weight:650}\n#fwHub .fw-vergleich tbody tr:nth-child(odd){background:color-mix(in srgb,currentColor 6%,transparent)}\n#fwHub .fw-nacht{margin:0 0 16px}\n#fwHub .fw-nacht button{font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;min-height:48px;width:100%;padding:10px;border:0;border-radius:12px}\n#fwHub .fw-nacht strong{display:block;font-size:26px;font-variant-numeric:tabular-nums;margin:12px 0 4px}\n#fwHub .fw-nacht p{font-size:14px;color:var(--fw-fg2);margin:8px 0}\n#fwHub .fw-treff :is(.fw-slot,.fw-zusage,form){display:grid;gap:8px;margin:18px 0}\n#fwHub .fw-treff input{width:100%;min-height:48px;box-sizing:border-box}\n#fwHub .fw-treff button{min-height:48px;font:600 15px InterV,system-ui;background:var(--fw-sheet);color:inherit;border:0;border-radius:12px;padding:10px}\n#fwHub .fw-treff [data-treff]{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-treff .fw-slot p{margin:0}\n#fwHub .fw-treff input[type=time]{border:0;border-radius:12px;padding:8px 12px;color:inherit;background:var(--fw-sheet);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-pausenblick{font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums;color:var(--fw-fg);text-wrap:pretty}\n#fwHub [data-wunsch-info]:empty{display:none}\n\n#fwHub .fw-burpee[data-phase=\"0\"]{padding-bottom:12px}\n#fwHub .fw-burpee[data-phase=\"0\"] img{width:min(100%,44svh);margin-inline:auto}\n#fwHub .fw-burpee img[hidden]{display:none}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]){overflow:clip;position:relative;width:min(100%,72svh);margin:auto;aspect-ratio:1.2}\n#fwHub .fw-burpee:is([data-pos=\"1\"],[data-pos=\"2\"]) img{position:absolute;width:166.6667%;top:0;left:0}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_boden{left:-66.6667%;clip-path:inset(0 0 0 60%)}\n#fwHub .fw-burpee[data-pos=\"1\"] img.burpee_box{left:8.3333%;clip-path:inset(0 50% 0 0)}\n#fwHub .fw-burpee[data-pos=\"2\"] img.burpee_box{left:-75%;clip-path:inset(0 0 0 50%)}\n#fwHub .fw-vier{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:0 10px}\n#fwHub .fw-vier button:first-child{grid-column:1/-1}\n\n#fwHub .fw-uhr #fwAbbruch{grid-column:1/-1;background:var(--fw-sheet);color:var(--fw-fg);font-weight:550;min-height:46px;padding:8px 12px;text-wrap:balance}\n\n#fwHub .fw-heute{text-align:center;display:grid;gap:8px;min-width:0}\n#fwHub .fw-heute h2{font-size:clamp(21px,6vw,28px);line-height:1.13;font-weight:550;letter-spacing:-.035em;margin:0;text-wrap:balance}\n#fwHub .fw-heute .fw-pkt{padding:8px 0}\n#fwHub .fw-heute .fw-pkt span{letter-spacing:.08em;font-size:12px}\n#fwHub .fw-heute .fw-drei b{font-size:clamp(17px,5vw,23px);overflow-wrap:anywhere}\n#fwHub .fw-planstrich{display:flex;gap:clamp(2px,.85vw,4px);margin:4px 0 0}\n#fwHub .fw-planstrich i{flex:1;height:8px;border-radius:2px;background:var(--fw-li)}\n#fwHub .fw-planstrich .voll{background:var(--fw-or)}\n#fwHub .fw-heute p{margin:0;text-wrap:balance}\n#fwHub .fw-heute #fwEnergie{font-size:13px;color:var(--fw-fg2)}\n#fwHub .fw-ergb :is(.fw-note,.fw-punktinfo) summary{min-height:44px;cursor:pointer;display:list-item;line-height:1.4;padding-block:12px;box-sizing:border-box}\n#fwHub .fw-kurz .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:12px 0}\n#fwHub .fw-kurz [data-kurz=\"beides\"]{grid-column:1/-1}\n#fwHub .fw-kurz [role=\"status\"]{text-wrap:pretty}\n#fwHub .fw-kurz .btn{width:100%;margin-top:8px}\n#fwHub .fw-korr summary{padding:14px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-korr form{display:grid;gap:12px}\n#fwHub .fw-korr label{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#fwHub .fw-korr input{font-size:18px;font-variant-numeric:tabular-nums;color:var(--fw-fg);background:var(--fw-sheet);border:0;border-radius:12px;width:92px;min-height:48px;text-align:center}\n#fwHub .fw-korr~.fw-unten button:disabled{opacity:.42;cursor:default}\n#fwHub .fw-lastvergleich{font-size:15px;line-height:1.45;text-align:left;background:var(--fw-sheet);padding:14px;border-radius:14px;text-wrap:pretty;font-variant-numeric:tabular-nums}\n#fwHub .fw-historie summary{padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n#fwHub .fw-historie select{display:block;width:100%;min-height:48px;font-size:16px;background:var(--fw-sheet);color:var(--fw-fg);border:0;border-radius:12px;padding:8px;margin:6px 0 10px}\n#fwHub .fw-historie details summary{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:15px}\n#fwHub .fw-historie i{grid-column:1/-1;background:var(--fw-or);height:5px;border-radius:3px}\n#fwHub .fw-historie details p{font-size:14px;line-height:1.55;margin:0 0 6px}\n#fwHub .fw-historie summary small{display:block;font-size:13px;font-weight:400;margin-top:3px}\n#fwHub .fw-historie summary b::after{content:'＋';padding-left:6px}\n#fwHub .fw-historie details[open] summary b::after{content:'−'}\n#fwHub .fw-wieder:not([hidden]){display:grid;gap:6px;padding:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-wieder small,#fwHub .fw-wieder span{color:var(--fw-fg2);font-size:14px}\n#fwHub .fw-wieder strong{font-size:22px;line-height:1.16;overflow-wrap:anywhere}\n#fwHub .fw-restzeit,#fwHub .fw-wieder .fw-restzeit{display:block;font-variant-numeric:tabular-nums;color:inherit;font-weight:600;margin-top:6px;font-size:16px}\n#fwHub .fw-wieder button{margin-top:8px;min-height:48px;width:100%}\n#fwHub .fw-zeiten{display:grid;gap:4px;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-zeiten div{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:16px}\n#fwHub .fw-zeiten strong{font-weight:600;color:var(--fw-or)}\n#fwHub .fw-zeiten p{font-size:14px;text-align:left}\n#fwHub .fw-zeiten p+div{margin-top:8px}\n#fwHub .fw-trendwahl{display:flex;flex-wrap:wrap;gap:4px}\n#fwHub .fw-trendwahl:has([data-trend=saetze]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n#fwHub .fw-trendwahl button{flex:auto;min-height:46px;padding:7px;border:0;border-radius:12px;background:var(--fw-btn);color:inherit;font:inherit;font-size:15px}\n#fwHub .fw-trendwahl button[aria-pressed=true]{background:#abe3c9;color:#09241c}\n#fwHub .fw-delta{font-size:15px;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-blocks{font-variant-numeric:tabular-nums}\n#fwHub .fw-blocks meter[hidden]{display:none}\n#fwHub .fw-stage img[hidden],#fwHub .fw-detail .sv-bildfolge[hidden]{display:none}\n#fwHub .fw-detail .fw-winkel{margin-bottom:8px}\n#fwHub .fw-detail .fw-retry{min-height:44px;color:#abe3c9;background:#09241c;border-radius:12px;padding:8px 16px}\n#fwHub .fw-detail .fw-retry[hidden]{display:none}\n#fwHub .fw-detail .fw-views button{min-height:44px}\n#fwHub .fw-detail .fw-views+small:not([hidden]){display:block;margin:8px auto 4px;max-width:32ch;font-size:14px;line-height:1.4;text-wrap:balance}\n#fwHub .fw-guide :is(ol,ul){padding-inline-start:1.55em;margin:10px 0 18px}\n#fwHub .fw-guide li{padding-inline-start:4px;text-wrap:pretty}\n#fwHub .fw-guide li::marker{font-weight:700;color:var(--fw-fg2)}\n#fwHub .fw-guide h3{margin:18px 0 6px}\n#fwHub .fw-paarzeit:not([hidden]){display:block;margin-top:8px;font-size:15px;line-height:1.45;text-wrap:pretty;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-b .fw-ring{width:100%;aspect-ratio:auto;margin:22px auto;text-align:center}\n#fwHub .fw-b .fw-ring b{position:static;display:block;font-size:clamp(82px,14svh,124px);line-height:1;font-variant-numeric:tabular-nums}\n#fwHub .fw-b .fw-ring::after{content:\"Sekunden\";font-size:15px;color:var(--fw-fg2)}\n#fwHub .fw-emblems .fw-zahl{display:block;font:600 32px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock]{margin:12px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzkurve [data-pulsblock] div{font-size:15px;flex-wrap:wrap;gap:4px}\n#fwHub .fw-satzkurve [data-pulsblock] b{color:var(--fw-fg)}\n\n#fwHub .fw-pauseb .fw-ring small,#fwHub .fw-pauseb .fw-naechst small{display:block;color:var(--fw-fg2);font-size:15px;line-height:1.55}\n#fwHub .fw-pauseb .fw-ring.fw-final b{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-naechst b{display:block;font-size:clamp(20px,5.6vw,26px);font-weight:600;line-height:1.2;letter-spacing:-.03em;text-wrap:balance}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 12px}\n#fwHub .fw-pauseb #fwTon{min-height:44px;padding:0 10px}\n#fwHub .fw-pauseb #fwMehr{grid-column:2;grid-row:1}\n#fwHub .fw-pauseb #fwKurzEnde,#fwHub .fw-pauseb .fw-pausenwahl{grid-column:1/-1}\n#fwHub .fw-pauseb .fw-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:end}\n#fwHub .fw-pauseb #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important}\n\n/* Studio: display type stays readable at arm's length. */\n#fwHub .fw-b.fw-pauseb{gap:6px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-pauseb .fw-ring{margin:clamp(4px,2svh,24px) auto}\n#fwHub .fw-pauseb .fw-ring #fwSek{\n display:grid;place-items:center;block-size:min(39svh,380px);\n font:620 min(70vw,37svh,330px)/.86 InterV,system-ui;\n font-variant-numeric:tabular-nums;letter-spacing:-.012em;text-indent:-.012em;\n color:var(--fw-fg);\n}\n#fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:min(98vw,43svh,410px)}\n#fwHub .fw-pauseb .fw-ring.fw-final #fwSek{color:var(--fw-mint)}\n#fwHub .fw-pauseb .fw-ring.fw-long #fwSek{font-size:min(41vw,25svh,205px)}\n#fwHub .fw-pauseb .fw-ring.fw-wide #fwSek{font-size:min(30vw,22svh,162px)}\n#fwHub .fw-pauseb .fw-ring::after{content:none}\n#fwHub .fw-pauseb .fw-ring #fwPhase{font-size:16px;font-weight:550;letter-spacing:-.02em}\n#fwHub .fw-pauseb .fw-naechst{margin:0 auto 8px;display:flex;flex-direction:column-reverse;gap:4px}\n#fwHub .fw-pauseb .fw-naechst b{font-size:clamp(23px,6.8vw,32px);font-weight:620;letter-spacing:-.04em}\n#fwHub .fw-pauseb .fw-check button:not([aria-pressed=true]){background:transparent;color:var(--fw-fg2);font-weight:500;padding:5px}\n#fwHub .fw-pauseb .fw-korr summary{font-size:14px;color:var(--fw-fg2);list-style:none}\n#fwHub .fw-pauseb .fw-korr summary::-webkit-details-marker{display:none}\n#fwHub .fw-pauseb .fw-unten{grid-template-columns:1.55fr 1fr;gap:6px}\n#fwHub#fwHub .fw-b.fw-pauseb .fw-unten #fwKurzEnde{background:transparent!important;color:var(--fw-fg2)!important;font-size:15px!important}\n#fwHub .fw-satzb .fw-ein .fw-zahl input{font-size:clamp(42px,13vw,60px);font-weight:550;letter-spacing:-.055em;line-height:1.12}\n#fwHub .fw-satzb .fw-ein .fw-zahl>div{margin-inline-start:auto}\n#fwHub .fw-satzb #fwMessen{background:var(--fw-action);color:var(--fw-auf)}\n#fwHub .fw-satzb #fwMessen:disabled{opacity:.55}\n#fwHub .fw-satzb #fwZeit{font-size:clamp(40px,12vw,56px);letter-spacing:-.045em;font-variant-numeric:tabular-nums}\n@media(max-height:720px){\n #fwHub .fw-pauseb .fw-ring #fwSek{block-size:27svh;font-size:min(66vw,26svh)}\n #fwHub .fw-pauseb .fw-ring.fw-single #fwSek{font-size:30svh}\n #fwHub .fw-pauseb .fw-ring{margin:0 auto}\n #fwHub .fw-b.fw-pauseb{gap:3px}\n}\n\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK){appearance:none;border:0!important;background:transparent!important;color:var(--fw-fg)!important;text-align:center;padding:0!important;min-height:52px;width:96px;font:550 clamp(36px,10.5vw,43px)/1.15 InterV,system-ui!important;font-variant-numeric:tabular-nums!important;border-radius:10px;box-shadow:none!important}\n#fwHub .fw-satzb .fw-ein input:is(#fwW,#fwK):focus{outline:2px solid var(--fw-mint);outline-offset:1px}\n#fwHub .fw-satzb .fw-ein #fwK:is([aria-invalid=true],.fw-wide){font-size:29px!important}\n\n/* Messung im Studio */\n#fwHub .fw-b.fw-live{gap:8px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}\n#fwHub .fw-live>:not(.fw-kopf2,.fw-bahn,.fw-paar,h2,.fw-ansatz,.fw-uhr,.fw-gurt){display:none!important}\n#fwHub .fw-live .fw-uhr{display:contents}\n#fwHub .fw-live #fwZeit{order:1;display:block;text-align:center;margin:auto 0;font:550 min(29vw,18svh,148px)/1.12 InterV,system-ui;letter-spacing:-.055em;font-variant-numeric:tabular-nums}\n#fwHub .fw-live .fw-gurt{order:2}\n#fwHub .fw-live #fwMessinfo{order:3;text-align:center;color:var(--fw-fg2)}\n#fwHub .fw-live #fwMessen{order:4;min-height:68px;font-size:21px;font-weight:600;border-radius:20px}\n#fwHub .fw-live #fwAbbruch{order:5;background:transparent;color:var(--fw-fg2)}\n#fwHub .fw-live .fw-ansatz{font-size:18px;font-weight:550;font-variant-numeric:tabular-nums}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-live #fwZeit{animation:fwFokus .24s ease-out}\n @keyframes fwFokus{from{transform:translateY(6px);opacity:.7}to{transform:none;opacity:1}}\n}\n\n#fwHub #fwVorPause{display:flex;align-items:center;justify-content:space-between;font-size:16px;color:var(--fw-fg2);padding:0 2px}\n#fwHub #fwVorPause b{font-size:23px;letter-spacing:-.03em;color:var(--fw-fg);font-variant-numeric:tabular-nums}\n\n#fwHub .fw-bestaetigen>:is(.fw-tipp,.fw-empf,.fw-fig,.fw-guide,.fw-historie){display:none}\n#fwHub .fw-bestaetigen #fwMessen{background:transparent;color:var(--fw-fg2);text-align:left;padding:0}\n#fwHub .fw-bestaetigen .fw-uhr{margin:0}\n#fwHub .fw-bestaetigen #fwZeit{font-size:30px}\n#fwHub .fw-bestaetigen #fwMessinfo{font-size:15px}\n\n#fwHub .fw-ergb .fw-unten{margin-top:0;padding:0}\n#fwHub .fw-ergb .fw-direktvergleich{display:grid;gap:3px;text-align:left}\n#fwHub .fw-direktvergleich b{font-size:20px;letter-spacing:-.03em;color:var(--fw-fg)}\n#fwHub .fw-direktvergleich small{font-size:14px}\n#fwHub .fw-ergb .fw-cool{border:0;padding:8px 0}\n#fwHub .fw-ergb .fw-heute #fwPkt{font-size:clamp(76px,24vw,110px);line-height:1;font-variant-numeric:tabular-nums}\n\n#fwHub .fw-startb>.fw-unten{margin-top:0;padding:0}\n#fwHub .fw-startb .fw-origin strong{display:block;color:var(--fw-fg);font-size:21px;letter-spacing:-.03em;line-height:1.2;margin:4px 0 6px}\n#fwHub .fw-startb>.fw-check{margin:0;padding:0}\n#fwHub .fw-startb .fw-paarzeit{font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-startb .fw-check button[data-mode][aria-pressed=true]{background:var(--fw-action)!important;color:var(--fw-auf)!important}\n#fwHub .fw-startb .fw-check h3{margin:6px 0}\n#fwHub .fw-startb>.fw-unten:empty{display:none}\n\n#fwHub .fw-optionen label.fw-pause-speichern{display:flex;align-items:center;gap:12px;min-height:48px;color:var(--fw-fg);font-size:16px}\n#fwHub .fw-optionen .fw-pause-speichern input{width:22px;height:22px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-kurzprofil form,#fwHub .fw-kurzprofil [data-historie]:not([hidden]){display:grid;gap:12px;min-width:0}\n#fwHub .fw-kurzprofil label{display:grid;gap:5px;font-size:15px;min-width:0}\n#fwHub .fw-kurzprofil :is(input,select){min-width:0;box-sizing:border-box;width:100%;border:0;border-radius:12px;padding:12px;font:inherit;font-size:16px;min-height:48px;color:var(--fw-fg);background:var(--fw-sheet)}\n#fwHub .fw-kurzprofil summary{min-height:44px;line-height:1.35}\n\n#fwHub .fw-kurzprofil fieldset{margin:0 0 16px;min-width:0;padding:0;border:0;display:grid;gap:10px}\n#fwHub .fw-kurzprofil legend{font-weight:620;padding:0 0 10px}\n#fwHub .fw-kurzprofil [data-treffer]{display:flex;flex-wrap:wrap;gap:5px}\n#fwHub .fw-kurzprofil [data-treffer]:empty{display:none}\n#fwHub .fw-kurzprofil [data-treffer] button{min-height:44px;background:var(--fw-action);color:var(--fw-auf);border:none;border-radius:14px;padding:8px 12px;font:inherit}\n\n#fwHub .fw-emblems .fw-medaille{display:block;width:min(84px,92%);aspect-ratio:1;margin:0 auto 4px;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n#fwHub .fw-emblems div:not(.earned) .fw-medaille{filter:grayscale(1);opacity:.43}\n#fwHub .fw-emblems{margin:16px 0;font-variant-numeric:tabular-nums}\n#fwHub .fw-emblems b{color:var(--fw-fg);font-size:15px}\n#fwHub .fw-ergb .fw-neu time,#fwHub .fe-awards .fw-neu small{color:var(--fw-mint);font-weight:600;text-wrap:balance}\n@media(prefers-reduced-motion:no-preference){#fwHub :is(.fw-ergb,.fe-awards) .fw-neu .fw-medaille{animation:fwPraegung .4s ease-out backwards}\n@keyframes fwPraegung{from{transform:translateY(6px) scale(.93);opacity:.25}to{transform:none;opacity:1}}}\n\n#fwHub .fw-startb>.fw-unten:not(:empty){\n --fw-fg:#f1f5ef;--fw-fg2:#bed0c4;--fw-action:#c7dfbb;--fw-auf:#17241e;\n background:#1b2221;color:var(--fw-fg);padding:16px;border-radius:22px;gap:10px\n}\n#fwHub .fw-startb>.fw-unten .fw-origin{color:#c3d6c9;margin:0}\n#fwHub .fw-startb>.fw-unten #fwLos{background:#c7dfbb!important;color:#17241e!important}\n\n#fwHub .fw-energy-choice{display:flex;align-items:center;gap:12px;min-height:44px;font-size:14px;line-height:1.4;color:var(--fw-fg2)}\n#fwHub .fw-energy-choice input{width:21px;height:21px;flex:none;accent-color:var(--fw-action)}\n\n#fwHub .fw-watch{color:var(--fw-fg2);font:450 14px/1.45 InterV,system-ui;text-align:center}\n#fwHub .fw-watch summary{min-height:44px;display:grid;place-items:center;cursor:pointer;color:var(--fw-mint)}\n#fwHub .fw-watch button{min-height:44px}\n#fwHub .fw-watch [role=status]{font-variant-numeric:tabular-nums;color:var(--fw-fg)}\n\n#fwHub .fw-watch select{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:48px;padding:8px 12px;border:0;border-radius:12px;appearance:auto!important;-webkit-appearance:auto!important;color-scheme:dark;background:#293b35!important;color:#eef6eb!important;border:0!important;font:500 16px/1.3 InterV,system-ui!important;text-overflow:ellipsis}\n\n#fwHub .fw-watch p{margin:6px 0 12px;text-wrap:pretty}\n#fwHub .fw-watch #fwUhrTitel{margin-bottom:0;font-size:13px}\n\n#fwHub .fw-monat{margin-top:24px;text-align:left;line-height:1.45}\n#fwHub .fw-monat h3{font:600 19px/1.2 InterV,system-ui;text-wrap:balance}\n#fwHub .fw-monat dt{margin-top:12px;color:var(--fw-fg2);font-size:13px}\n#fwHub .fw-monat dd{margin:0;font:550 16px/1.5 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-monat .fw-metriken{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#fwHub .fw-monat button{min-height:46px}\n#fwHub .fw-monat [role=status]{text-wrap:pretty}\n#fwHub .fw-monat [hidden],#fwHub .fw-monat [role=status]:empty{display:none!important}\n\n#fwHub .fw-uhr #fwMessinfo{color:var(--fw-fg2,#c4d2cb)!important;opacity:1}\n\n#fwHub .fw-check .fw-vorher{display:block;color:var(--fw-fg2);font:500 13px/1.35 InterV,system-ui;text-align:center;text-wrap:balance;margin:0 0 8px}\n\n#fwHub .fw-tausch{margin:8px 0 12px}\n#fwHub .fw-tausch summary{min-height:44px;display:flex;align-items:center;justify-content:center;color:var(--fw-fg2)}\n#fwHub .fw-satzb details.fw-tausch>button.btn{display:flex;align-items:center;justify-content:center;min-height:46px;width:100%!important;margin:10px 0 0!important}\n#fwHub .fw-satzb details.fw-tausch>button.btn:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub .fw-tausch p{line-height:1.45;text-wrap:pretty}\n\n#fwHub .fw-zeitbudget{padding:12px 0}\n#fwHub .fw-zeitwahl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}\n#fwHub .fw-zeitwahl button{flex:1 0 64px;min-height:44px;font:600 14px InterV,system-ui;font-variant-numeric:tabular-nums;border:0;border-radius:12px;background:#303c39;color:#edf4ed}\n#fwHub .fw-zeitwahl button[aria-pressed=true]{background:#c5e0bb;color:#17221e}\n#fwHub .fw-zeitbudget .fw-zeitinfo{font-size:15px;line-height:1.45;margin:10px 0 0;text-wrap:pretty}\n\n#fwHub .fw-messstand{display:grid;gap:4px;padding-block:14px 4px;line-height:1.3}\n#fwHub .fw-messstand small{color:var(--fw-fg2);font-size:14px;text-wrap:pretty}\n#fwHub .fw-messstand strong{color:inherit;font-size:clamp(26px,8vw,38px);font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n\n#fwHub .fw-einsatz{text-align:left;margin:18px 0}\n#fwHub .fw-einsatz h3{font:600 19px/1.3 InterV,system-ui;color:#fafbf8;margin:0 0 8px}\n#fwHub .fw-einsatz div{display:grid;grid-template-columns:54px minmax(0,1fr);gap:2px 12px;align-items:center;padding:10px 0}\n#fwHub .fw-einsatz .fw-rewardPatch,#fiRunde .spWon b .fw-rewardPatch{display:block;grid-row:1/3;width:54px;aspect-ratio:1;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n#fiRunde .spWon b .fw-rewardPatch{width:38px;flex:none}\n#fiRunde .spMission.spWon b:has(.fw-rewardPatch){display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:18px}\n#fwHub .fw-einsatz strong,#fwHub .fw-last output{display:block;color:#b9dfbd;font:600 17px/1.4 InterV,system-ui}\n#fwHub .fw-einsatz span,#fwHub .fw-last p{display:block;color:#d4dfda;font:450 14px/1.5 InterV,system-ui;text-wrap:pretty}\n#fwHub .fw-last{text-align:left;margin:14px 0;color:#f5faf7}\n#fwHub .fw-last summary{cursor:pointer;min-height:44px;padding:12px 0;font:600 16px/1.3 InterV,system-ui}\n#fwHub .fw-last :is(select,input){display:block;width:100%;box-sizing:border-box;min-height:48px;color:#fff;background:#293b35;font:500 17px InterV,system-ui;border:none;border-radius:12px;padding:10px;margin:6px 0 14px}\n\n#fwHub .fw-vergleich caption .fw-volumen{display:block;margin-top:6px;font-size:14px;font-weight:400;line-height:1.45;font-variant-numeric:tabular-nums;color:inherit}\n\n#fwHub button.fw-fehlbild,#fwHub .fw-satzb button.fw-fehlbild{width:100%;height:auto;min-height:48px;aspect-ratio:auto;padding:12px;background:#233531;color:#c3efda;font:600 15px/1.3 system-ui;border:0;border-radius:14px;cursor:pointer}\n\n#fwHub .fw-ordeninfo>summary{display:flex;align-items:center;min-height:48px;color:var(--fw-mint);cursor:pointer;font-size:15px;text-align:left}\n#fwHub .fw-ordeninfo>summary::after{content:'+';margin-left:auto;padding-left:8px}\n#fwHub .fw-ordeninfo[open]>summary::after{content:'−'}\n#fwHub .fw-ergb .fw-ordeninfo p,#fwHub .fw-recap .fw-ordeninfo p{margin:0 0 14px;text-align:left;line-height:1.45;text-wrap:pretty}\n#fwHub .fw-ordeninfo .fw-ordenziel{color:var(--fw-mint)}\n\n#fwHub .fw-entwurf{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0}\n#fwHub .fw-entwurf p{grid-column:1/-1;margin:0;font-size:15px;text-align:center;font-variant-numeric:tabular-nums}\n#fwHub .fw-satzb .fw-entwurf button{color:inherit;background:transparent;font:600 15px/1.3 system-ui;border:none;border-radius:14px;min-height:46px;padding:8px;cursor:pointer}\n#fwHub .fw-satzb .fw-entwurf button:first-of-type{background:var(--fw-action);color:#15231c}\n#fwHub :is(.fw-live,.fw-bestaetigen) .fw-entwurf{display:none}\n\ndialog.fw-zeitart .fw-drittel{display:block;width:100%;margin-block:8px;text-align:left}\ndialog.fw-zeitart .fw-drittel button{min-height:46px;width:100%;font-size:16px}\ndialog.fw-zeitart .fw-drittel strong{display:block;font:600 15px/1.4 system-ui;margin-top:12px}\ndialog.fw-zeitart .fw-drittel .fw-drittelwerte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding-block:8px}\ndialog.fw-zeitart .fw-drittelwerte span{font:400 14px/1.4 system-ui}\ndialog.fw-zeitart .fw-drittelwerte b{display:block;font:600 20px/1.3 system-ui;font-variant-numeric:tabular-nums}\n\n#fwHub dialog.fw-zeitart .fw-drittel small{display:block;color:#c5d3cd;text-transform:none;letter-spacing:0;font:400 14px/1.45 system-ui;text-wrap:pretty}\n#fwHub dialog.fw-zeitart .fw-drittelwerte b{color:#c7dfbb}\n\n#fwHub .fw-geraet [data-datencheck]{display:block;width:100%;min-height:48px;white-space:normal;font-size:16px;margin-block:12px}\n#fwHub .fw-datenstand{font-size:15px;line-height:1.45;text-align:left;font-variant-numeric:tabular-nums}\n#fwHub .fw-datenstand>div{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 8px;padding:6px 0}\n#fwHub .fw-datenstand strong{color:var(--fw-mint);font-weight:600}\n\n#fwHub .fw-stage:not(.fw-burpee){width:min(100%,var(--fw-pair-width,100%));margin-inline:auto}\n#fwHub .fw-stage:not(.fw-burpee):is([data-pos=\"1\"],[data-pos=\"2\"]){width:min(100%,calc(var(--fw-pair-width,124svh) / 2))}\n\n#fwHub [data-energie-retry],dialog.fw-zeitart [data-nachpruefen]{min-height:48px;width:100%;font-size:16px;white-space:normal;text-wrap:balance}\n\n#fwHub .fw-bildhinweis:not([hidden]){display:grid;place-items:center;min-height:4.2em;line-height:1.4;font-size:16px;max-width:36ch;margin:4px auto;padding-inline:14px;text-wrap:balance;overflow-wrap:anywhere}\n\n#fwHub dialog.fw-zeitart output .fw-messphase{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:baseline;gap:3px 8px;text-align:left;padding-block:14px;font:500 16px/1.5 system-ui;color:#f8fbfa;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase small,#fwHub dialog.fw-zeitart .fw-messtag{grid-column:1/-1;display:block;text-align:left;font:400 13px/1.5 system-ui;color:#c5d3cd;text-transform:none;letter-spacing:0;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messphase strong{grid-column:1/-1;font:650 17px/1.4 system-ui;color:#bce6ce;margin:0}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-messwert{color:#c5d3cd;font:450 13px/1.5 system-ui;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-messwert[data-unit=\"kcal\"]{grid-column:2}\n#fwHub dialog.fw-zeitart .fw-messwert b{font:600 25px/1.25 system-ui;font-variant-numeric:tabular-nums;color:#f8fbfa}\n#fwHub dialog.fw-zeitart .fw-messphase .fw-fehlt{grid-column:1/-1;color:#f3d09d;font-size:14px;text-wrap:pretty}\n#fwHub dialog.fw-zeitart .fw-messtag[data-phase-energy]{color:#bce6ce;font-weight:600;font-size:15px;margin-bottom:4px;text-wrap:balance}\n\n#fwHub .fw-kabine button{ text-wrap:balance;letter-spacing:-.02em }\n#fwHub .fw-kabine button img{object-position:68% center}\n#fwHub .fw-kabine button small{letter-spacing:normal;text-wrap:pretty}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen){gap:6px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-fig:not(.fw-fehlbild){height:clamp(128px,18svh,200px)}\n#fwHub .fw-satzb .fw-empf:has(>p:only-child:empty){display:none}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-uhr{margin:2px 0;gap:5px 12px}\n#fwHub .fw-satzb:not(.fw-live,.fw-bestaetigen) .fw-origin{margin:4px 0}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .in-kabine .fw-kabine button{animation:fwAnkommen .32s ease-out backwards}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(2){animation-delay:45ms}\n #fwHub .in-kabine .fw-kabine button:nth-of-type(3){animation-delay:90ms}\n @keyframes fwAnkommen{from{opacity:0;transform:translateY(9px)}}\n}\n#fwHub dialog.fe-dialog{\n position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(100%,520px);height:min(100dvh,840px);max-width:100%;max-height:100dvh;\n color-scheme:dark;background:#161c1b;color:#f7faf6;border:0;border-radius:22px;overscroll-behavior:contain;\n padding:max(20px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));text-align:left;\n font:400 16px/1.45 system-ui;overflow:auto;overflow-wrap:anywhere;font-variant-numeric:tabular-nums\n}\n#fwHub .fe-dialog::backdrop{background:#050a09ce}\n#fwHub .fe-dialog :is(h2,.fe-big){font:550 clamp(30px,8vw,42px)/1.1 system-ui;letter-spacing:-.045em;color:#f6faf4;margin:22px 0 16px;text-transform:none;text-wrap:balance}\n#fwHub .fe-dialog .fe-big{font-size:clamp(36px,10vw,54px);color:#c4e1b8;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog :is(small,label,p){display:block;font:400 15px/1.45 system-ui;color:#b9c9c1;margin:6px 0;text-transform:none;letter-spacing:0}\n#fwHub .fe-dialog :is(button,input){box-sizing:border-box;width:100%;border:0;border-radius:15px;box-shadow:none;background:#27312e;color:#f6faf6;min-height:50px;padding:12px;margin:6px 0;font:550 16px/1.35 system-ui;text-transform:none;font-variant-numeric:tabular-nums;letter-spacing:0}\n#fwHub .fe-dialog input{background:#101615;font-size:18px}\n#fwHub .fe-dialog .fe-main{background:#c5e1b8;color:#14251e;margin-top:18px}\n#fwHub .fe-dialog :is(.fe-plan,.fe-row){text-align:left;padding:16px;font-size:19px}\n#fwHub .fe-dialog .fe-row{border-bottom:1px solid #35403c;padding-left:0}\n#fwHub .fe-dialog .fe-nav{display:flex;align-items:center;justify-content:space-between}\n#fwHub .fe-dialog :is(.fe-nav,.fe-edit) button{width:auto;margin:0;padding:4px 0;min-height:44px;background:transparent;color:#c5e1b8}\n#fwHub .fe-dialog .fe-cols{display:flex;gap:10px}\n#fwHub .fe-dialog .fe-cols label{flex:1;min-width:0}\n#fwHub .fe-dialog .fe-edit{padding:10px 14px;background:#202927;border-radius:18px;margin-block:12px}\n#fwHub .fe-dialog .fe-error{color:#ffc49c}\n#fwHub .fe-dialog :disabled{opacity:.65}\n@media(max-width:520px){#fwHub dialog.fe-dialog{border-radius:0}}\n\n#fwHub .fe-dialog .fe-question{box-sizing:border-box;width:min(90vw,360px);padding:22px;border:none;border-radius:22px;background:#1a2220;color:#fff;margin:auto}\n#fwHub .fe-dialog .fe-question::backdrop{background:#050a09bf}\n#fwHub .fe-dialog .fe-question p{color:#fafbf8;font-size:19px;text-wrap:balance}\n\n#fwHub .fe-dialog .fe-tip{color:#d8e9d0;text-wrap:pretty;margin:16px 0}\n#fwHub .fe-dialog .fe-compare{color:#c5e1b8;text-wrap:pretty}\n\n#fwHub .fe-dialog .fe-photo{display:block;padding:0;background:transparent;overflow:hidden;min-height:64px;color:#bfd6bc}\n#fwHub .fe-dialog .fe-photo img{width:100%;height:clamp(96px,16svh,148px);object-fit:contain;display:block}\n#fwHub .fe-dialog a{display:inline-flex;align-items:center;min-height:44px;color:#c5e1b8}\n\n#fwHub .fe-dialog .fe-rating{display:flex;gap:6px;flex-wrap:wrap}\n#fwHub .fe-dialog .fe-rating button{flex:1 1 74px;font-size:14px;min-height:48px;padding:8px 4px;line-height:1.2}\n#fwHub .fe-dialog .fe-rating button[aria-pressed=true]{background:#c5e1b8;color:#14251e}\n#fwHub .fe-dialog .fe-row summary{font:500 15px/1.35 system-ui;color:#c5e1b8;padding:12px 0;min-height:44px;box-sizing:border-box;cursor:pointer}\n\n#fwHub .fe-dialog .fe-device summary{cursor:pointer;min-height:44px;padding:14px 0;color:#c5e1b8;font:500 15px/1.35 system-ui;box-sizing:border-box}\n\n#fwHub .fe-dialog .fe-awards{margin:18px 0;padding:16px 0;border-block:1px solid #35403c;--fw-mint:#c5e1b8;--fw-fg2:#bac9c1}\n#fwHub .fe-dialog .fe-awards .fw-emblems{margin-top:16px}\n#fwHub .fe-dialog .fe-awards .fw-emblems small{font-size:12px;margin:0}\n#fwHub details[data-app-update]:not([hidden]){display:block;padding:0;background:#202927;color:#f6faf8;border-radius:16px;margin-block:12px}\n#fwHub details[data-app-update] summary{font:650 15px/1.35 InterV,system-ui;padding:16px;cursor:pointer;color:#c5e1b8}\n#fwHub .fw-app-info{display:grid;gap:12px;padding:0 16px 16px;overflow-wrap:anywhere}\n#fwHub .fw-app-info p{margin:0;color:#d4dfda;font:450 15px/1.48 InterV,system-ui}\n#fwHub .fw-app-info small{color:#bdd0c8;font-size:14px;font-variant-numeric:tabular-nums}\n#fwHub .fw-app-info a{display:grid;place-items:center;min-height:48px;background:#c5e1b8;color:#14251e;border-radius:12px;font-weight:650;text-decoration:none}\n\n#fwHub .fe-dialog .fe-cover{box-sizing:border-box;min-height:180px;padding:22px 18px 18px;margin:10px 0 16px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;border-radius:20px;background:linear-gradient(24deg,#0d1414 4%,#0d1414d9 42%,#0d141430 96%),url(\"partner/fitinn-eigen.webp\") center right/cover #202927}\n#fwHub .fe-dialog .fe-cover h2{color:white;max-width:100%;margin:16px 0 6px;font-size:clamp(28px,7vw,36px);outline:none}\n#fwHub .fe-dialog .fe-cover small{color:#e2eee8;text-wrap:pretty;margin:4px 0}\n#fwHub .fe-dialog .fe-cover .fe-main{margin:14px 0 0;width:auto;padding-inline:20px;max-width:100%;min-height:46px}\n#fwHub .fe-dialog .fe-progress{display:block;width:100%;height:6px;appearance:none;border:0;border-radius:8px;overflow:hidden;background:#44504a;margin:12px 0 6px;accent-color:#c5e1b8}\n#fwHub .fe-dialog .fe-progress::-webkit-progress-bar{background:#44504a}\n#fwHub .fe-dialog .fe-progress::-webkit-progress-value{background:#c5e1b8;border-radius:8px}\n#fwHub .fe-dialog .fe-progress::-moz-progress-bar{background:#c5e1b8}\n#fwHub .fe-dialog .fe-cover~.fe-plan{position:relative;padding-right:38px;overflow-wrap:anywhere}\n#fwHub .fe-dialog .fe-cover~.fe-plan:after{content:'›';position:absolute;right:16px;top:50%;transform:translateY(-50%);font-size:24px;color:#c5e1b8}\n#fwHub .fe-dialog .fe-plan .fe-last{color:#c5e1b8;font-size:13px;margin:0}\n#fwHub .fe-dialog .fe-library{background:linear-gradient(85deg,#101615f7 12%,#101615cb 56%,#10161550),url(\"partner/orga-taktik.webp\") center/cover #202927;min-height:118px}\n#fwHub .fe-dialog .fe-library small{color:#e2eee8;max-width:21ch;text-wrap:balance}\n#fwHub .fe-dialog button:focus-visible{outline:2px solid #c5e1b8;outline-offset:2px}\n#fwHub .fw-kabine .fw-teamlive{margin:0 0 20px;color:#eff8f4}\n#fwHub .fw-teamlive summary,#fwHub .fw-teamlive label{display:flex;align-items:center;gap:12px;min-height:44px;font:550 15px/1.3 InterV,system-ui;cursor:pointer}\n#fwHub .fw-teamlive input{width:21px;height:21px;accent-color:#bde6c8;margin:0}\n#fwHub .fw-teamlive b{display:flex;padding-left:7px}\n#fwHub .fw-teamlive i{display:grid;place-items:center;position:relative;width:36px;height:36px;overflow:hidden;border-radius:50%;margin-left:-7px;box-shadow:0 0 0 2px #121919;background:#bfddce;color:#122320;font:600 14px system-ui}\n#fwHub .fw-kabine .fw-teamlive i img{position:static;z-index:auto;display:block;width:36px;height:36px;object-fit:cover}\n#fwHub .fw-kabine .fw-teamlive small{margin:0;color:#c4cfcb;font:400 13px/1.45 InterV,system-ui;text-wrap:pretty}\n#fwHub .fw-kabine .fw-teamlive label{justify-content:space-between}\n#fwHub .fw-kabine .fw-teamlive input{appearance:none;order:2;flex:none;box-sizing:border-box;min-height:0!important;width:44px;height:26px!important;background:#45514f;border:0;border-radius:20px;padding:3px;cursor:pointer}\n#fwHub .fw-kabine .fw-teamlive input:checked{background:#bde6c8}\n#fwHub .fw-kabine .fw-teamlive input:before{content:'';display:block;width:20px;height:20px;background:white;border-radius:50%}\n#fwHub .fw-kabine .fw-teamlive input:checked:before{transform:translateX(18px);background:#173928}\n@media(prefers-reduced-motion:no-preference){#fwHub .fw-kabine .fw-teamlive input:before{transition:transform .16s ease-out}}\n#fwHub .fw-zeitart .fw-teamwahl{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;background:transparent;font:550 15px/1.3 InterV,system-ui;text-align:left}\n#fwHub .fw-zeitart .fw-teamwahl:after{content:'Aus';padding:5px 12px;border-radius:20px;background:#34403d;color:#edf4ee}\n#fwHub .fw-zeitart .fw-teamwahl[aria-pressed=true]:after{content:'An';background:#bde6c8;color:#112620}\n#fwHub .fw-zeitart .fw-teaminfo{display:block;color:#c4cfcb;text-transform:none;font:400 13px/1.45 InterV,system-ui;letter-spacing:normal;text-align:left;text-wrap:pretty}\n#fwHub .fe-dialog .fe-adjust{flex:1;min-width:0;background:#202927;border-radius:16px;padding:8px;box-sizing:border-box}\n#fwHub .fe-dialog .fe-adjust label{margin:0;text-align:center;font-size:15px}\n#fwHub .fe-dialog .fe-adjust input{appearance:textfield;display:block;margin:2px 0 5px;padding:0 2px;background:transparent;text-align:center;color:#f6faf8;font-size:clamp(24px,7vw,30px)!important;font-weight:650!important;letter-spacing:-.03em}\n#fwHub .fe-dialog .fe-adjust input::-webkit-inner-spin-button,#fwHub .fe-dialog .fe-adjust input::-webkit-outer-spin-button{appearance:none;margin:0}\n#fwHub .fe-dialog .fe-controls{display:grid;grid-template-columns:repeat(2,minmax(44px,1fr));gap:6px}\n#fwHub .fe-dialog .fe-controls button{margin:0;min-height:46px;font-size:24px;padding:0;background:#32403b;color:#d4edcb;border-radius:12px;touch-action:manipulation}\n#fwHub .fe-dialog .fe-controls button[aria-disabled=true]{opacity:.45}\n#fwHub .fe-dialog .fe-controls button:active{background:#c5e1b8;color:#14251e}\n#fwHub .fe-dialog .fe-next{text-align:center;text-wrap:pretty;margin:4px 0 10px}\n#fwHub .fe-dialog .fe-clock:has(+form){margin:12px 0;font-size:32px}\n#fwHub .fe-dialog .fe-clock+form .fe-cols{margin-bottom:16px}\n#fwHub .fe-dialog .fe-clock+form>button:last-child{background:transparent;color:#becbc5;font-size:14px}\n@media(max-width:300px){#fwHub .fe-dialog .fe-clock+form .fe-cols{flex-direction:column}}\n\n#fwHub .fw-app-info details>summary{display:list-item;cursor:pointer;min-height:44px;box-sizing:border-box;padding:12px 0;font:600 15px/1.4 system-ui;color:inherit;text-wrap:pretty}\n\n#fwHub .fw-level{display:block;color:#f6faf8;background:#1e2625;border:0;border-radius:20px;margin:12px 0 20px;padding:0;overflow:hidden;font:15px/1.35 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fw-level summary{display:grid;grid-template-columns:clamp(72px,23vw,104px) minmax(0,1fr);align-items:center;gap:14px;cursor:pointer;padding:12px;list-style:none;position:relative;text-align:left}\n#fwHub .fw-level summary::-webkit-details-marker{display:none}\n#fwHub .fw-level summary:after{content:'+';position:absolute;right:14px;top:8px;color:#c5e1cd;font:20px system-ui}\n#fwHub .fw-level[open] summary:after{content:'−'}\n#fwHub .fw-level .fw-patch{display:block;width:100%;aspect-ratio:1;border-radius:0;background:url('./partner/fitinn-raenge.webp') no-repeat;background-size:400% 200%}\n#fwHub .fw-level strong{display:block;font:700 12px system-ui;letter-spacing:.13em;text-transform:uppercase;color:#bce9bf}\n#fwHub .fw-level summary b{display:block;font:700 clamp(19px,5.8vw,26px)/1.2 system-ui;letter-spacing:-.04em}\n#fwHub .fw-level small{display:block;margin:0;padding:0;font:13px/1.3 system-ui;color:#c7d4ce;text-transform:none;text-wrap:pretty}\n#fwHub .fw-level ol{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));list-style:none;padding:0 12px;gap:16px 6px}\n#fwHub .fw-level li{display:grid;justify-items:center;gap:3px;font-size:14px;text-align:center}\n#fwHub .fw-level li .fw-patch{max-width:76px;margin-bottom:4px}\n#fwHub .fw-level li[aria-current]{color:#beefbd}\n#fwHub .fw-level li[aria-current] .fw-patch{outline:2px solid #bee8c2;outline-offset:2px}\n#fwHub .fw-level li[aria-current]~li .fw-patch{filter:saturate(.68);opacity:.75}\n#fwHub .fw-level p{margin:12px 16px 18px;font:14px/1.45 system-ui;color:#d0d9d5;text-transform:none}\n#fwHub .fw-level summary progress{margin:8px 0 6px;height:5px}\n@media(min-width:480px){#fwHub .fw-level ol{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(prefers-reduced-motion:no-preference){\n #fwHub .fw-level[open] ol{animation:spAppear .26s ease-out}\n #fwHub .fw-level summary progress{transform-origin:left;animation:fwRise .5s ease-out}\n @keyframes fwRise{from{transform:scaleX(.2);opacity:.3}}}\n#fwHub .fw-level progress{appearance:none;display:block;width:100%;height:7px;border:0;border-radius:8px;overflow:hidden;background:#374540}\n#fwHub .fw-level progress::-webkit-progress-bar{background:#374540}\n#fwHub .fw-level progress::-webkit-progress-value{background:var(--fw-mint)}\n#fwHub .fw-level progress::-moz-progress-bar{background:var(--fw-mint)}\n\n#fwHub .fw-daily{margin:18px 0;text-align:left;overflow-wrap:anywhere}\n#fwHub .fw-daily strong{color:var(--fw-mint);font-size:17px}\n#fwHub .fw-daily p{font-size:15px;line-height:1.45;margin:5px 0;text-wrap:pretty}\n#fwHub .fw-startb .fw-check small:not([hidden]){color:#c4cfcb!important;text-transform:none;letter-spacing:normal;font:400 14px/1.45 InterV,system-ui}\n#fwHub .fw-daily[hidden]{display:none}\n\n#fwHub .fw-coach .fw-themen{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 16px}\n#fwHub .fw-coach .fw-themen button{flex:1 0 auto;min-width:44px;width:auto;padding:0 8px;margin:0;background:#283330;color:#eef6f1;border:0;border-radius:12px;font-size:14px;font-weight:600}\n#fwHub .fw-coach .fw-themen button[aria-pressed=true]{background:#c2dfbd;color:#16201a}\n\n#fwHub .fw-unterbrochen{background:var(--fw-sheet);border-radius:18px;padding:16px 12px 12px;text-align:center;gap:8px}\n#fwHub .fw-unterbrochen :is(strong,small){grid-column:1/-1;text-wrap:balance}\n#fwHub .fw-unterbrochen strong{font-size:18px;line-height:1.2}\n#fwHub .fw-unterbrochen small{color:var(--fw-fg2);font-size:14px;margin-bottom:6px}\n#fwHub .fw-unterbrochen ~ :is(.fw-origin,.fw-ein,.fw-gurt),\n#fwHub .fw-unterbrochen ~ .fw-uhr > :not(#fwAbbruch),\n#fwHub .fw-unterbrochen ~ .fw-unten #fwOk{display:none!important}\n\n#fwHub .fe-dialog .fe-set-review{display:grid;gap:6px;padding:14px 16px;margin:0 0 8px;text-align:left;background:#22312d;color:#e8f4ec;border-radius:16px;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-set-review b{font:550 16px/1.35 InterV,system-ui;text-wrap:balance}\n#fwHub .fe-dialog .fe-set-review small{color:#c1d9cb;text-align:left;margin:0}\n#fwHub .fe-dialog .fe-history summary{cursor:pointer;min-height:44px;padding:12px 0;color:#c5e1b8;font:500 15px/1.35 system-ui;box-sizing:border-box;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-history .fe-row{display:grid;gap:3px;text-align:left;font-variant-numeric:tabular-nums}\n\n#fwHub .fe-dialog .fe-rest{position:sticky;top:0;z-index:3;background:#161c1b;flex-wrap:wrap;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0;color:#c4e1b8;font:600 clamp(20px,5vw,26px)/1.2 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-rest button{width:auto;min-height:44px;white-space:nowrap;margin:0}\n#fwHub .fe-dialog .fe-countdown strong{color:#fff}\n#fwHub .fe-dialog .fe-clock[hidden]{display:none}\n#fwHub .fe-dialog h2[tabindex=\"-1\"]:focus{outline:none}\n#fwHub .fe-dialog .fe-rest strong{font:inherit}\n\n#fwHub .fe-dialog .fe-clock.fe-stopped{display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:clamp(20px,5vw,26px);letter-spacing:-.02em}\n#fwHub .fe-dialog .fe-stopped span{font-size:15px;color:#c5d3cb;letter-spacing:0}\n#fwHub .fe-dialog .fe-stopped strong{font:inherit}\n\n#fwHub .fe-dialog .fe-exercise-log section{padding:10px 0;border-top:1px solid #ffffff20;font:500 15px/1.5 system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fe-dialog .fe-exercise-log section>div{display:grid;grid-template-columns:1fr auto;gap:0 10px;padding-top:6px}\n#fwHub .fe-dialog .fe-exercise-log section small{grid-column:1/-1;margin:0}\n#fwHub .fe-dialog .fe-exercise-log b{color:#c5e1b8}\n\n#fwHub .fe-dialog .fe-exercise-log section .fe-set-delta{font-weight:500;line-height:1.45;text-wrap:pretty;margin:3px 0 6px}\n\n#fwHub .fe-dialog .fe-recap{text-align:left;font-variant-numeric:tabular-nums;margin:6px 0 2px}\n#fwHub .fe-dialog .fe-recap summary{cursor:pointer;min-height:48px;box-sizing:border-box;padding:13px 0;color:#c5e1b8;font:600 15px/1.45 system-ui;text-wrap:pretty}\n#fwHub .fe-dialog .fe-recap>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding-block:9px;font:500 15px/1.45 system-ui;overflow-wrap:anywhere}\n#fwHub .fe-dialog .fe-recap>div small{grid-column:1/-1;margin:0}\n\n#fwHub #fwVorschlag[hidden]{display:none}\n\n#fwHub dialog.fw-zeitart .fw-drittelwerte small{font-size:12px;font-variant-numeric:tabular-nums}\n#fwHub dialog.fw-zeitart .fw-pulsvergleich{font:500 15px/1.45 system-ui;color:var(--fw-mint);margin:4px 0 6px;text-wrap:pretty}\n\n#fwHub .fe-dialog .fe-edit .fe-review-reason{color:#c5e1b8;line-height:1.45;text-wrap:pretty;margin:4px 0 12px}\n#fwHub .fe-dialog .fe-adjust-plan{color:#17221e;background:#c5e1b8;min-height:46px;margin:6px 0 12px}\n\n#fwHub .fe-dialog .fe-picker{box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:46px;padding:8px 4px;margin:2px 0 6px;border:0;background:#202927;color:#c5e1b8;font:500 16px/1.35 system-ui}\n#fwHub .fe-dialog .fe-motion summary{min-height:46px;box-sizing:border-box;padding:12px 0;cursor:pointer;color:#c5e1b8;font:500 15px/1.45 system-ui}\n#fwHub .fe-dialog .fe-motion-preview:empty{display:none}\n\n#fwHub .fe-dialog .fe-row .fe-rating-delta{display:block;color:#c5e1b8;font:500 14px/1.45 InterV,system-ui;text-wrap:pretty;margin:4px 0 8px}\n/* Satz eintragen mit einer Hand (Cowork 19.12.2026): Auf jedem Handy lag „Satz geschafft“ unterhalb des ersten Bildschirms\n   (320 × 568: 925 px, 390 × 844: 887 px). Die Leiste bleibt jetzt unten stehen, die Seite scrollt darüber. */\n#fwHub .fw-satzb>.fw-unten{position:sticky;bottom:0;z-index:3;margin:0 -20px;padding:12px 20px calc(env(safe-area-inset-bottom,0px) + 12px);\n background:linear-gradient(to top,var(--fw-bg,#1b2221) 78%,rgba(27,34,33,0));flex-direction:row;gap:8px}\n#fwHub .fw-satzb>.fw-unten #fwOk{flex:1.6}\n#fwHub .fw-satzb>.fw-unten #fwUeb{flex:1}\n#fwHub .fw-satzb{padding-bottom:0}\n/* Fußballvorlagen: Belege und Parameter (0.99.456) */\n.fe-info{display:grid;gap:6px;margin:12px 0;padding:12px;border:1px solid rgba(193,225,209,.14);border-radius:12px;background:#26312e}\n.fe-info p{margin:0;line-height:1.4}\n.fe-info .fe-beleg{color:#bed0c4;font-size:14px}\n.fe-info a{color:#bbd9b4;min-height:44px;display:inline-flex;align-items:center}\n\n#fiRunde{color-scheme:dark;box-sizing:border-box;width:min(94vw,540px);max-height:90dvh;padding:0;border:0;border-radius:24px;background:#14191a;color:#f5f8f6;font:500 16px/1.4 InterV,system-ui;overscroll-behavior:contain}\n#fiRunde::backdrop{background:#050908bf}\n#fiRunde header{position:relative;display:grid;align-content:end;padding:18px;min-height:110px;background:url(\"partner/fitinn-treff.webp\") 70% center/cover}\n#fiRunde h2{color:white;font:750 clamp(24px,6vw,34px)/1.1 InterV,system-ui;letter-spacing:-.045em;margin:4px 0}\n#fiRunde small{color:#c3e6ba;font-weight:750;letter-spacing:.14em}\n#fiRunde main{display:block;margin:0;padding:0 18px 8px;max-width:none}\n#fiRunde main>div,#fiRunde details>div{display:flex;align-items:center;justify-content:space-between;gap:12px}\n#fiRunde h3{margin:18px 0 12px;color:inherit;font:650 18px/1.2 InterV,system-ui}\n#fiRunde p{font:400 14px/1.45 InterV,system-ui;color:#c4cfce;margin:10px 0;overflow-wrap:anywhere}\n#fiRunde section{padding:14px;background:#202829;border-radius:18px;margin:12px 0}\n#fiRunde strong{font:650 19px/1.3 InterV,system-ui;font-variant-numeric:tabular-nums;color:#fff}\n#fiRunde label{flex:1;min-width:0;font:500 14px InterV,system-ui;color:#ccd5d3}\n#fiRunde button,#fiRunde select{width:100%;min-height:46px;border:0;border-radius:14px;font:650 16px InterV,system-ui;background:#c4e6b9;color:#152019;padding:10px;cursor:pointer}\n#fiRunde select{margin-top:5px;color:white;background:#293233}\n#fiRunde button:disabled{opacity:.5}\n#fiRunde button.fiQuiet{color:#c4e6b9;background:transparent;width:auto;padding:4px;font-size:14px}\n#fiRunde header button{position:absolute;right:10px;top:10px;background:#111a1bd9;color:white;font-size:24px;border-radius:50%;width:46px;padding:0}\n#fiRunde [role=status]{padding:0 18px 12px;margin:0;color:#ccedc8}\n\n#fiRunde summary{cursor:pointer;min-height:48px;display:flex;align-items:center;justify-content:space-between;color:#c4e6b9;font-weight:650}\n#fiRunde summary::after{content:'+';font-size:23px}\n#fiRunde details[open] summary::after{content:'−'}\n\n#fiRunde [hidden]{display:none!important}\n#fiRunde section>small{display:block;color:#b9dfa9;margin-bottom:6px}\n#fiRunde label{display:block;margin:9px 0}\n#fiRunde label.spTick{display:flex;align-items:center;gap:12px;min-height:44px;margin:0;color:white}\n#fiRunde input[type=checkbox]{width:21px;height:21px;flex:none;accent-color:#c4e6b9}\n#fiRunde input[type=number]{display:block;width:100%;box-sizing:border-box;font:600 16px InterV,system-ui;min-height:46px;background:#30393a;color:white;border:0;border-radius:12px;padding:10px}\n#fiRunde article{max-height:210px;overflow:auto;overscroll-behavior:contain}\n#fiRunde details{background:none;padding:0;border:0}\n#fiRunde details>summary{list-style:none}\n#fiRunde summary::-webkit-details-marker{display:none}\n#fiRunde select{min-width:0;box-sizing:border-box}\n#fiRunde .spScore{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 12px;margin:12px 0;font:500 15px InterV,system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}\n#fiRunde .spScore progress{grid-column:1/-1;width:100%;height:8px;accent-color:#c4e6b9}\n#fiRunde .spScore span{color:#c4e6b9}\n#fiRunde section button.fiQuiet{display:block;width:100%;text-align:left}\n#fiRunde .spScore progress{appearance:none;border:0;border-radius:8px;overflow:hidden;background:#3a4546}\n#fiRunde .spScore progress::-webkit-progress-bar{background:#3a4546}\n#fiRunde .spScore progress::-webkit-progress-value{background:#c4e6b9;border-radius:8px}\n\n#fiRunde .spCrew,#fiRunde .spCrew>div:first-child,#fiRunde .spMission{display:flex;align-items:center}\n#fiRunde .spCrew{gap:12px;margin:16px 0}\n#fiRunde .spCrew>div:first-child span{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#c5e7b9;color:#16231b;font:750 13px InterV,system-ui;box-shadow:0 0 0 2px #202829}\n#fiRunde .spCrew>div:first-child span+span{margin-left:-9px;background:#a8cdf1}\n#fiRunde .spCrew>div:first-child span:nth-child(3){background:#ffc58c}\n#fiRunde .spCrew>div:last-child{min-width:0;overflow-wrap:anywhere}\n#fiRunde .spCrew>div:last-child span,#fiRunde .spMission span{display:block;color:#c3cfca;font-size:14px}\n#fiRunde .spCrew b{font-size:14px}\n#fiRunde .spMission{gap:clamp(10px,4vw,20px);padding:16px 0 8px;flex-wrap:wrap}\n#fiRunde .spDial{width:clamp(76px,22vw,98px);aspect-ratio:1;border-radius:50%;background:conic-gradient(#c0f6a4 var(--spFill),#3b4645 0);padding:6px;box-sizing:border-box}\n#fiRunde .spDial b{border-radius:50%;display:grid;place-items:center;width:100%;height:100%;background:#202829;color:#f5fff3;font:750 clamp(19px,5vw,25px) InterV,system-ui;letter-spacing:-.05em}\n#fiRunde .spMission>div+div{flex:1;min-width:120px}\n#fiRunde .spMission small{font-size:12px;color:#c0f6a4}\n#fiRunde .spMission>div+div b{display:block;font:750 21px InterV,system-ui;letter-spacing:-.035em}\n#fiRunde .spMarks{display:flex;gap:4px;margin-top:10px}\n#fiRunde .spMarks i{flex:1;height:4px;border-radius:4px;background:#45514e}\n#fiRunde .spMarks i.on{background:#c0f6a4}\n@media(prefers-reduced-motion:no-preference){#fiRunde .spMission{animation:spAppear .28s ease-out}@keyframes spAppear{from{opacity:0;transform:translateY(4px)}}}\n#fiRunde input[type=search]{box-sizing:border-box;width:100%;border:0;background:#293233;color:#fff;padding:12px 14px;min-height:46px;font:500 16px InterV,system-ui;border-radius:14px}\n#fiRunde input[type=search]::placeholder{color:#c3cfca}\n#fiRunde details>.spSelected{flex-wrap:wrap;justify-content:flex-start;gap:6px}\n#fiRunde .spSelected button{width:auto;min-height:44px;background:#233b30;color:#cef5cc;font-size:14px}\n#fiRunde .spInvited{box-shadow:inset 3px 0 #c4e6b9}\n#fiRunde .spSend{position:sticky;bottom:8px;z-index:1;box-shadow:0 6px 0 6px #14191a}\n#fiRunde .spSend:disabled{opacity:1;background:#37413f;color:#c3cfca}\n#fiRunde{scroll-padding-bottom:72px}\n\n@property --spFill{syntax:\"<percentage>\";inherits:false;initial-value:0%}\n#fiRunde .spWhen{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:6px 0 0;letter-spacing:-.04em}\n#fiRunde .spWhen b{font:760 clamp(27px,8vw,38px)/1.1 InterV,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.055em}\n#fiRunde .spWhen em{margin-left:auto;font:650 13px InterV,system-ui;letter-spacing:0;color:#c3e6ba}\n#fiRunde .spMission{--spColor:#bcf4ab;animation:none}\n#fiRunde .spMission[data-sport=Cardio]{--spColor:#83d7ff}\n#fiRunde .spMission.spWon{--spColor:#ffcf80}\n#fiRunde .spMission small{color:var(--spColor)}\n#fiRunde .spDial{position:relative;background:conic-gradient(var(--spColor) var(--spFill),#384342 0)}\n#fiRunde .spDial b{font-variant-numeric:tabular-nums}\n#fiRunde .spMarks i.on{background:var(--spColor);transform-origin:left}\n#fiRunde .spDial .spSpark{pointer-events:none;position:absolute;top:50%;left:50%;width:4px;height:7px;border-radius:1px;background:#ffcf80}\n#fiRunde .spDial .spSpark:nth-child(odd){background:#b6edbc}\n#fiRunde .spDial .spSpark:nth-child(3n){background:#96dbff}\n#fiRunde .spJoined[role=status]{background:#2c4035;color:#dcfcd0;border-radius:12px;padding:12px;font-weight:600;margin-bottom:12px}\n#fiRunde .spMission+.spScore{margin-top:16px}\n#fiRunde .spScore[data-sport=Cardio] progress::-webkit-progress-value{background:#83d7ff}\n#fiRunde .spScore.spReached progress::-webkit-progress-value{background:#ffcf80}\n@media(prefers-reduced-motion:no-preference){\n #fiRunde[open]{animation:spEnter .24s cubic-bezier(.2,.8,.25,1)}\n #fiRunde button{transition:transform .15s ease-out,background-color .15s ease-out}\n #fiRunde button:not(:disabled):active{transform:scale(.966)}\n #fiRunde details[open]>:not(summary){animation:spAppear .2s ease-out}\n @keyframes spEnter{from{opacity:0;transform:translateY(16px) scale(.985)}}\n}\n#fiRunde .spScore[data-sport=Cardio] span{color:#92dcff}\n#fiRunde .spScore.spReached span{color:#ffcf80}\n#fiRunde .spModeHint{line-height:1.4;margin:4px 0 16px}\n\n#sportFeed{box-sizing:border-box;width:min(100%,480px);max-width:100%;max-height:92dvh;background:#141819;color:#f5f8f6;padding:0 20px 28px;border:0;border-radius:26px;overflow:auto;overscroll-behavior:contain;font:16px/1.45 InterV,system-ui}\n#sportFeed::backdrop{background:#050807c9}\n#sportFeed header,#sportFeed main div{display:flex;align-items:center;justify-content:space-between;gap:8px}\n#sportFeed header{padding:22px 0}\n#sportFeed h2{margin:0;font:750 30px/1.2 InterV,system-ui;letter-spacing:-1.3px}\n#sportFeed header small{color:#c2edb7;text-transform:uppercase;letter-spacing:.14em;font-weight:700}\n#sportFeed button,button.spFotoImpuls,#fiRunde button.spFotoImpuls{font:650 15px InterV,system-ui;min-height:44px;padding:10px 16px;border:0;border-radius:24px;color:#c2edb7;background:#24332f;cursor:pointer}\nbutton.spFotoImpuls,#fiRunde button.spFotoImpuls{display:block;width:100%;margin:12px 0;white-space:normal}\n#sportFeed main div button:last-child{background:#c2edb7;color:#152019}\n#sportFeed button:disabled{opacity:.5}\n#sportFeed textarea,#sportFeed select{box-sizing:border-box;width:100%;border:0;background:#222b2b;color:inherit;padding:12px;border-radius:14px;font:16px InterV,system-ui;margin-bottom:10px}\n#sportFeed textarea{background:transparent;resize:vertical;font-size:19px;padding:8px 0;min-height:75px}\n#sportFeed textarea::placeholder,#sportFeed small,#sportFeed time{color:#b4c1bc}\n#sportFeed small{display:block;font-size:13px;margin-top:10px}\n#sportFeed img:not([hidden]){display:block;width:100%;max-height:48dvh;object-fit:contain;background:#101313;border-radius:16px;margin:12px 0}\n#sportFeed article{border-top:1px solid #35403e;padding:18px 0;overflow-wrap:anywhere}\n#sportFeed article p{white-space:pre-wrap;margin:6px 0}\n#sportFeed time{font-size:13px;margin-left:10px}\n#sportFeed article button{background:transparent;padding:0;color:#b4c1bc;font-weight:400}\n#sportFeed [role=status]{color:#c2edb7}\n@media(prefers-reduced-motion:no-preference){#sportFeed[open],#sportFeed article:first-child,#sportFeed img:not([hidden]){animation:spAppear .26s ease-out}}\n#sportFeed .feedReload{display:block;margin-left:auto;padding:0;background:transparent;font-size:14px}\n#sportFeed [hidden]{display:none}\n#sportFeed .spJubelOpt{display:flex;align-items:center;min-height:44px;gap:8px;font-size:13px;color:#d0dfd6}\n#sportFeed .spJubelOpt input{width:20px;height:20px;accent-color:#c2edb7}\n#sportFeed article .spJubel{color:#c2edb7;font-weight:650}\n#sportFeed h2,#fiRunde header h2{font-family:Heim,InterV,system-ui}\n#fiRunde header{background-color:#19201e}\n\n#fiRunde .spScore{--ink:#b6edc4;grid-template-columns:64px minmax(0,1fr);gap:14px}\n#fiRunde .spScore[data-sport=Cardio]{--ink:#80d7ff}\n#fiRunde .spScore.spReached{--ink:#ffd083}\n#fiRunde .spScore span,#fiRunde .spScore::before{grid-area:1/1;place-self:center}\n#fiRunde .spScore span{color:var(--ink);font:650 15px/1 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fiRunde .spScore::before{content:'';width:64px;aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--ink) var(--score),#354144 0);-webkit-mask:radial-gradient(closest-side,transparent 83%,black 86%)}\n#fiRunde .spScore progress{position:absolute;width:1px;height:1px;clip-path:inset(50%)}\n\nbutton.spNextSession{display:block;width:100%;margin:12px 0;min-height:48px;padding:12px 16px;border:0;border-radius:24px;color:#13211a;background:#bbd9b4;font:650 16px/1.3 InterV,system-ui;white-space:normal;cursor:pointer}\nbutton.spNextSession:focus-visible{outline:2px solid #bbd9b4;outline-offset:3px}\n\nbody button:has(>.sv-feed-count){position:relative}\nbody button>em.sv-feed-count{display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-width:22px;height:22px;padding:0 6px;margin-inline-start:5px;border-radius:20px;background:#bc3043;color:#fff;font:750 13px/1 InterV,system-ui;letter-spacing:0;vertical-align:middle;pointer-events:none;z-index:3}\n#panel-home button.hz-studio>em.sv-feed-count,#panel-home #p696entry button>em.sv-feed-count,#fwHub button>em.sv-feed-count{position:absolute;inset:8px 8px auto auto;box-shadow:0 0 0 2px #172020}\n#panel-home #p696entry button>em.sv-feed-count{inset:-8px -6px auto auto}\n\n#sportFeed article .spJubel[aria-disabled=true]{background:#243d31;color:#caf1d0;cursor:default}\n#sportFeed article .spJubel[aria-busy=true]{opacity:.65}\n\n/* One shared stitched collection for the locker, Fit-Inn and Social Pump. */\n:is(#fwHub,#fiRunde,.p696) details.svPatches{background:transparent;color:#f1f5ef;font:500 15px/1.35 InterV,system-ui;text-align:left;text-transform:none;letter-spacing:normal;border:0;padding:0;min-width:0;margin:8px 0 16px}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary{display:flex;align-items:center;justify-content:flex-start;gap:10px;list-style:none;padding:6px 0;cursor:pointer;min-height:44px;color:#f1f5ef;font:600 15px/1.25 InterV,system-ui}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary::-webkit-details-marker{display:none}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary::after{content:'+';font:500 20px/1 InterV,system-ui;color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches[open] summary::after{content:'−'}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary:focus-visible{outline:2px solid #bbd9b4;outline-offset:3px}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary span{margin-left:auto;white-space:nowrap;font:650 14px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches i{width:clamp(54px,17vw,76px);flex:none;display:block;aspect-ratio:1;border-radius:0;background:url('./partner/sport-patches.webp') no-repeat;background-size:400% 200%}\n:is(#fwHub,#fiRunde,.p696) .svPatches summary i{width:42px}\n:is(#fwHub,#fiRunde,.p696) .svPatches ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px;margin:12px 0 0;padding:0}\n:is(#fwHub,#fiRunde,.p696) .svPatches li{display:flex;align-items:center;margin:0;padding:0;gap:14px;min-width:0;overflow-wrap:anywhere;list-style:none}\n:is(#fwHub,#fiRunde,.p696) .svPatches li b{font:650 16px/1.25 InterV,system-ui;letter-spacing:-.02em;color:#f1f5ef}\n:is(#fwHub,#fiRunde,.p696) .svPatches li em{display:inline-block;margin-left:7px;color:#bed0c4;font:500 12px/1.4 InterV,system-ui}\n:is(#fwHub,#fiRunde,.p696) .svPatches li.svWon em{color:#bbd9b4}\n:is(#fwHub,#fiRunde,.p696) .svPatches li small{display:block;color:#bed0c4;font:400 14px/1.4 InterV,system-ui;letter-spacing:normal;text-transform:none;text-wrap:pretty;margin:4px 0 0}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svLocked i{filter:saturate(.6);opacity:.7}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svMystery i{display:grid;place-items:center;background:#26312e;color:#bed0c4;font:800 30px/1 Heim,system-ui}\n@media(prefers-reduced-motion:no-preference){\n :is(#fwHub,#fiRunde,.p696) .svPatches[open] .svWon i{animation:svPatchEntry .32s ease-out backwards}\n @keyframes svPatchEntry{from{opacity:.35;transform:translateY(4px) scale(.93)}}\n}\n:is(#fwHub,#fiRunde,.p696) .svPatches .svMystery i.svSecretKey{background:url('./partner/club-patches.webp') 100% 100%/400% 200% no-repeat;border:0;border-radius:0;filter:saturate(.6)}\n\n@property --charge{syntax:'<angle>';inherits:true;initial-value:0deg}\n.svCharge{--glow:#9be7ce;display:flex;align-items:center;justify-content:center;gap:14px;margin:12px auto;color:#f4faf8;text-align:left;font-variant-numeric:tabular-nums}\n.svCharge.isBoost{--glow:#ffd075}\n.svCharge>i{position:relative;display:block;width:60px;height:60px;border-radius:50%;background:conic-gradient(var(--glow) var(--charge),#394745 0);isolation:isolate}\n.svCharge>i::before{content:'';position:absolute;inset:5px;border-radius:50%;background:#151c1c}\n.svCharge>i::after{content:'';position:absolute;top:0;left:26px;width:8px;height:8px;border-radius:50%;background:var(--glow);transform-origin:4px 30px;transform:rotate(var(--charge)) translateY(-1px)}\n.svCharge b,.svCharge small{display:block;font:650 17px/1.35 InterV,system-ui;color:inherit}\n.svCharge small{font-size:13px;font-weight:500;color:var(--glow)}\n@media(prefers-reduced-motion:no-preference){\n .svCharge{transition:--charge .55s cubic-bezier(.22,.7,.25,1)}\n .svCharge.isMoving>i::after{animation:svChargeGlow 1.8s ease-in-out infinite alternate}\n @keyframes svChargeGlow{from{box-shadow:0 0 3px var(--glow)}to{box-shadow:0 0 13px 2px var(--glow)}}\n}\n\n.p696-ranks li,#fiRunde .spCrew{position:relative}\n.p696-ranks .svBuddy,#fiRunde .spCrew .svBuddy{position:static;background:none;border:0;padding:0;margin:0}\n.p696-ranks .svBuddy summary,#fiRunde .spCrew .svBuddy summary{display:grid;place-items:center;min-height:44px;width:44px;padding:0;cursor:pointer;list-style:none}\n.svBuddy summary::-webkit-details-marker{display:none}\n.svBuddy summary::after{display:none}\n.svBuddy[open] summary{outline:2px solid #ace0c1;border-radius:50%}\n.p696-ranks li:has(.svBuddy[open]),#fiRunde .spCrew:has(.svBuddy[open]){padding-bottom:112px}\n.p696-ranks .svBuddy>div,#fiRunde .spCrew .svBuddy>div{position:absolute;inset:auto 0 0;height:100px;box-sizing:border-box;overflow:auto;padding:12px 14px;border-radius:16px;background:#283332;color:#fff;text-align:left;overflow-wrap:anywhere;z-index:1}\n.svBuddy>div small{display:block;color:#bee2d6;font:500 14px/1.45 system-ui}\n.svBuddy>div i{float:right;width:52px;aspect-ratio:1;background:url('./partner/fitinn-raenge.webp') no-repeat 0 0/400% 200%}\n#fiRunde .spCrew{flex-wrap:wrap}\n#fiRunde .spCrew>div:first-child{flex-wrap:wrap}\n#fiRunde .spCrew .svBuddy:nth-child(even) summary span{background:#a8cdf1}\n\n#fwPhase::before{content:'';display:inline-block;width:22px;aspect-ratio:1;vertical-align:middle;margin-right:8px;border-radius:50%;background:conic-gradient(#b8ebca var(--charge),#394745 0);-webkit-mask:radial-gradient(closest-side,transparent 65%,black 72%)}\n@media(prefers-reduced-motion:no-preference){#fwPhase{transition:--charge .85s linear}}\n\n#fwHub .fwTeamLevel{color:#f3f8f6;padding:12px 0;margin:6px 0 24px;text-align:left}\n#fwHub .fwTeamLevel summary{display:flex;align-items:center;gap:10px;min-height:54px;font:600 17px/1.3 InterV,system-ui;list-style:none;cursor:pointer}\n#fwHub .fwTeamLevel summary::-webkit-details-marker{display:none}\n#fwHub .fwTeamLevel summary span{color:#bce5cf;margin-left:auto;font:550 14px/1.3 InterV,system-ui;font-variant-numeric:tabular-nums}\n#fwHub .fwTeamLevel summary strong{min-width:0;overflow-wrap:anywhere;flex:1}\n#fwHub .fwTeamLevel summary b,#fwHub .fwTeamLevel summary img{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;object-fit:cover;color:#162120;background:#badbc9}\n#fwHub .fwTeamLevel summary i{width:48px;aspect-ratio:1;flex:none;background:url('./partner/fitinn-raenge.webp') no-repeat 0 0/400% 200%}\n#fwHub .fwTeamLevel section>button{display:block;width:100%;margin:12px 0;min-height:48px;padding:12px 16px;font:620 16px/1.4 InterV,system-ui;text-align:center;background:#b8e4ce;color:#12221c;border-radius:16px}\n#fwHub .fwTeamLevel section>button::before,#fwHub .fwTeamLevel section>button::after{content:none}\n#fwHub .fwTeamLevel p,#fwHub .fwTeamLevel small{display:block;margin:6px 0 14px;color:#c1ceca;font:450 15px/1.45 InterV,system-ui}\n#fwHub .fwTeamLevel details{border-top:1px solid #ffffff15;padding:6px 0}\n#fwHub .fwTeamLevel details[open] i{width:64px}\n\n:is(#fwHub,#fiRunde,.p696) .svPatches summary b{flex:1;min-width:0;overflow-wrap:anywhere}\n:is(#fwHub,#fiRunde,.p696) .svNextPatch{display:block;color:#cad6d1;font:500 13px/1.35 InterV,system-ui;margin-top:4px;text-wrap:pretty}\n.svNextPatch progress{display:block;width:100%;height:5px;border:0;border-radius:4px;overflow:hidden;background:#374541;accent-color:#bbd9b4;margin-top:7px;appearance:none}\n.svNextPatch progress::-webkit-progress-bar{background:#374541}\n.svNextPatch progress::-webkit-progress-value{background:#bbd9b4;border-radius:4px}\n.svNextPatch progress::-moz-progress-bar{background:#bbd9b4;border-radius:4px}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.443 · Textwart im Menü (Nachtrag von Lukas vom 18.12.2026, 16:00 Uhr)
   - Punkt „Textwart“ im Ordner „Kommunikation und Marketing“, hinter Merchandise. N77_GRP ist eine Kopie von S115_BEREICHE (svm115,
     svm119, svm140, svm147), darum beide. In der Seitenleiste und im Menü „Mehr“ steht der Knopf aus NAV in build_v3.py.
   - Sichtbar für alle aktiven Konten, auch ohne Rechte in einem Bereich. Nicht in der Minimalansicht für Spieler (svMinimal) und nicht
     für Konten von Kindern (jkIstKind). Bewusst NICHT in svm153 eingetragen; weil diese Datei nach svm153 kommt, prüft sie das selbst.
   - Ein Tipp öffnet textwart.html#app im selben Fenster: Die Seite nutzt die Anmeldung der App (kein Vereinsschlüssel), „Zurück“ führt
     in die App. Die Edge Function prüft die Anmeldung selbst und speichert weder Text noch Konto.
   ===================================================================== */
const TW159_GRUPPE = 'Kommunikation und Marketing';
try{ SV_PAGES.textwart = ['Textwart', 'Dein Text ohne Fehler und mit richtigen Namen']; SV_TBL.textwart = ['send', 'Textwart']; }catch(e){}
try{ SVR_TAB.textwart = null; }catch(e){}
try{ ['spieler', 'helfer'].forEach(r => { if(MT100_TABS[r] && !MT100_TABS[r].includes('textwart')) MT100_TABS[r].push('textwart'); }); }catch(e){}
const tw159Hinter = L => { if(!L || L.includes('textwart')) return; const i = L.indexOf('merch'); L.splice(i < 0 ? L.length : i + 1, 0, 'textwart'); };
try{ tw159Hinter(N77_GRP[TW159_GRUPPE]); }catch(e){}
try{ const K = S115_BEREICHE.find(x => x[0] === TW159_GRUPPE); if(K) tw159Hinter(K[1]); }catch(e){}

function tw159Darf(){
  try{ if(typeof SVU === 'undefined' || !SVU || !SVU.id) return false; }catch(e){ return false; }
  try{ if(typeof svMinimal === 'function' && svMinimal()) return false; }catch(e){}
  try{ if(typeof jkIstKind === 'function' && jkIstKind()) return false; }catch(e){}
  return true;
}
{ const _ta159 = svTabAllowed; svTabAllowed = function(t){ return t === 'textwart' ? tw159Darf() : _ta159.apply(this, arguments); }; }
// Keine eigene Seite in der App: der Knopf öffnet die Seite des Textwarts
function tw159Oeffnen(){ location.href = 'textwart.html#app'; }
{ const _gt159 = goTab; goTab = function(tab){ if(tab === 'textwart'){ if(tw159Darf()) tw159Oeffnen(); return; } return _gt159.apply(this, arguments); }; }

/* svm160: Trainingsbegleiter im Fit-Inn (Präfix fb, FBG). Albert, 19.12.2026: GO für den Serverprüfer und Online-Coach.
   Der Server (430) prüft nach festen Regeln und legt höchstens einen Vorschlag je Übung an. Hier sieht der Spieler ihn mit
   Begründung und Unsicherheit und entscheidet selbst. Übernommen wird nur ein Zielgewicht, das beim ersten Satz der Übung erscheint.
   Kein Push, keine Diagnose, keine automatische Steigerung. */
const FBG={owner:null,d:null,lauf:null};
function fbE(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fbKg(x){return Number(x).toLocaleString('de-DE',{maximumFractionDigits:1})}
async function fbLaden(neu){
  const owner=SVU?.id;if(!owner)return null;
  if(!neu&&FBG.owner===owner&&FBG.d)return FBG.d;
  if(FBG.lauf&&FBG.lauf.owner===owner)return FBG.lauf.p;
  const lauf={owner,p:null};FBG.lauf=lauf;
  lauf.p=(async()=>{
    try{const sb=typeof fiSb==='function'?fiSb():null;if(!sb)return null;
      const [{data,error},ru]=await Promise.all([sb.rpc('fitinn_begleiter'),Promise.resolve(sb.rpc('fitinn_begleiter_ruhe',{})).catch(()=>({}))]);if(error)throw error;
      if(SVU?.id!==owner)return null;FBG.owner=owner;FBG.d=data&&typeof data==='object'?{...data,ruhe:ru?.data?.bis||null}:data;return FBG.d;}
    catch{if(SVU?.id===owner){FBG.owner=owner;FBG.d=null}return null}
    finally{if(FBG.lauf===lauf)FBG.lauf=null}
  })();
  return lauf.p;
}
function fbZiel(k){const d=FBG.owner===SVU?.id?FBG.d:null;if(d?.ruhe)return null;const z=d?.ziele?.[k];return z&&Number.isFinite(Number(z.kg))?{kg:Number(z.kg),alt:z.kg_alt==null?null:Number(z.kg_alt)}:null}
function fbZielText(k){const z=fbZiel(k);return z?'Dein Ziel aus dem Begleiter: '+fbKg(z.kg)+' kg.':''}
function fbLocker(){try{return typeof fwLockerGrund==='function'&&typeof FW!=='undefined'&&FW.d?fwLockerGrund(FW.d):''}catch{return ''}}
const FBG_ART={steigern:'Mehr Gewicht',senken:'Etwas leichter',erholung:'Ruhiger Tag'};
function fbHtml(d,o={}){
  // Meldet die App gerade einen Grund für lockeres Training, zeigt sie keinen Vorschlag für mehr Gewicht.
  const grund=fbLocker(),ruhe=d?.ruhe||null;
  const liste=(d?.vorschlaege||[]).filter(v=>!((grund||ruhe)&&v.art==='steigern')&&(!o.nurEigen||v.eigen));
  const v=liste[0];
  const ziele=o.nurEigen||ruhe?[]:Object.entries(d?.ziele||{});
  if(!v&&!ziele.length&&!ruhe)return '';
  let h='<p class="fb-auge">Trainingsbegleiter</p>';
  // Sicherheitsregel (434): Hat der Spieler nach dem Training „zu viel“ oder „tut weh“ gesagt, schlägt der Begleiter bis zum Datum kein Mehrgewicht vor.
  if(ruhe)h+=`<p class="fb-ruhe">Bis ${fbE(fbDatum(ruhe))} schlägt dir der Begleiter kein Mehrgewicht vor, wie du es nach dem Training gewählt hast.</p><button type="button" class="btn ghost fb-ruhe-weg" data-fb-ruhe-weg>Pause aufheben</button>`;
  if(v){
    h+=`<h3>${fbE(FBG_ART[v.art]||'Vorschlag')}${v.titel?' · '+fbE(v.titel):''}</h3><p class="fb-text">${fbE(v.text)}</p>
      <details><summary>Warum?</summary><p>${fbE(v.basis)}</p><p class="fb-leise">${fbE(v.unsicher)}</p></details>
      <div class="fb-knoepfe">${v.art==='erholung'
        ?`<button type="button" class="btn" data-fb-ja="${fbE(v.id)}">Verstanden</button><button type="button" class="btn ghost" data-fb-nein="${fbE(v.id)}">Passt schon</button>`
        :`<button type="button" class="btn" data-fb-ja="${fbE(v.id)}">Übernehmen</button><button type="button" class="btn ghost" data-fb-nein="${fbE(v.id)}">Lieber nicht</button>`}</div>`;
    const mehr=(liste.length-1);
    if(mehr>0)h+=`<p class="fb-leise">${mehr===1?'Ein weiterer Vorschlag':mehr+' weitere Vorschläge'} danach.</p>`;
  }
  if(ziele.length)h+=`<ul class="fb-ziele">${ziele.map(([k,z])=>`<li><span>${fbE(fbUebung(k))}</span><b>${fbKg(z?.kg)} kg</b><button type="button" class="fb-weg" data-fb-weg="${fbE(k)}" aria-label="Ziel für ${fbE(fbUebung(k))} entfernen">Entfernen</button></li>`).join('')}</ul>`;
  h+='<p class="fb-msg" role="status" aria-live="polite"></p>';
  return h;
}
function fbDatum(t){return t?new Date(t+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}):''}
function fbUebung(k){
  const u=(typeof FW!=='undefined'&&FW.d?.uebungen)||[];
  const t=(Array.isArray(u)?u.flat():[]).find(x=>x&&x.k===k);
  return t?.titel||({hexbar:'Hex Bar',ausfallschritt:'Ausfallschritte',landmine_press:'Landmine Press',landmine_rotation:'Landmine Rotation',
    kb_rudern:'Kettlebell Rudern',kb_swing:'Kettlebell Swing',kabel_brust:'Kabelzug Brustpresse',kabel_rotation:'Kabelzug Rotation'}[k]||k);
}
async function fbKarte(box,o={}){
  if(!box)return;
  const owner=SVU?.id;
  const d=await fbLaden(true);
  if(SVU?.id!==owner||!box.isConnected)return;
  let card=box.querySelector('#fbBegleiter');
  const html=fbHtml(d,o);
  if(!html){card?.remove();return}
  if(!card){card=document.createElement('section');card.id='fbBegleiter';card.className='fb-karte';
    const anker=o.anker||box.querySelector('#fiPlanZ');(anker||box.firstElementChild)?.after(card)}
  card.innerHTML=html;
  const msg=()=>card.querySelector('.fb-msg');
  const sperren=an=>card.querySelectorAll('button').forEach(b=>b.disabled=an);
  const rufen=async(fn,args,meldung)=>{
    if(SVU?.id!==owner||!card.isConnected)return;sperren(true);
    try{const {data,error}=await fiSb().rpc(fn,args);if(error)throw error;
      if(SVU?.id!==owner)return;
      const alt=FBG.owner===owner?FBG.d:null;
      FBG.owner=owner;FBG.d=fn==='fitinn_begleiter_ruhe'?{...(alt||{}),ruhe:data?.bis||null}:(data&&typeof data==='object'?{...data,ruhe:alt?.ruhe??null}:data);
      const neu=fbHtml(FBG.d,o);card.innerHTML=neu||'<p class="fb-msg" role="status" aria-live="polite"></p>';fbBinden();
      const m=msg();if(m)m.textContent=data?.hinweis||meldung;if(!neu)setTimeout(()=>{if(!fbHtml(FBG.d,o))card.remove()},4000);
      if(typeof o.danach==='function')setTimeout(o.danach,1200);}
    catch{sperren(false);const m=msg();if(m)m.textContent='Hat nicht geklappt. Versuch es gleich noch einmal.'}
  };
  const fbBinden=()=>{
    card.querySelectorAll('[data-fb-ja]').forEach(b=>b.onclick=()=>{const v=(FBG.d?.vorschlaege||[]).find(x=>x.id===b.dataset.fbJa);
      rufen('fitinn_vorschlag_entscheiden',{p_id:b.dataset.fbJa,p_ja:true},v?.art==='erholung'?'Gemerkt.':v?.eigen?'Dein Plan ist angepasst.':'Ziel gespeichert. Es erscheint beim ersten Satz dieser Übung.')});
    card.querySelector('[data-fb-ruhe-weg]')?.addEventListener('click',()=>rufen('fitinn_begleiter_ruhe',{p_tage:0},'Pause aufgehoben. Der Begleiter darf wieder Mehrgewicht vorschlagen, wenn deine Sätze es zeigen.'));
    card.querySelectorAll('[data-fb-nein]').forEach(b=>b.onclick=()=>rufen('fitinn_vorschlag_entscheiden',{p_id:b.dataset.fbNein,p_ja:false},'Alles klar, es bleibt wie es ist.'));
    card.querySelectorAll('[data-fb-weg]').forEach(b=>b.onclick=()=>rufen('fitinn_ziel_weg',{p_uebung:b.dataset.fbWeg},'Ziel entfernt.'));
  };
  fbBinden();
}
// Planblatt: Karte unter die Zahlen.
(function(){
  if(typeof fiPlanBlatt!=='function')return;
  const alt=fiPlanBlatt;
  window.fiPlanBlatt=fiPlanBlatt=async function(){
    const r=await alt.apply(this,arguments);
    const box=document.querySelector('.fi-planb');
    if(box&&!fiJugend())fbKarte(box);
    return r;
  };
})();
// Satzansicht: Ein übernommenes Ziel gilt genau einmal, und nur wenn das letzte Gewicht noch das ist, auf dem der Vorschlag beruht.
// Der Server löscht es, sobald ein Satz der Übung gespeichert ist, und nach 21 Tagen.
(function(){
  if(typeof fwEmpfehlung!=='function')return;
  const alt=fwEmpfehlung;
  window.fwEmpfehlung=fwEmpfehlung=function(d,u,satz){
    const E=alt.apply(this,arguments);
    try{
      const z=u?.kg?fbZiel(u.k):null;
      const heute=(d?.saetze||[]).some(s=>s.uebung===u.k);
      if(!z||heute||!E||E.locker||E.neuWaehlen||fbLocker())return E;
      const vorher=Number(E.ref?.kg);
      if(!Number.isFinite(vorher)||z.alt==null||vorher!==z.alt)return E;
      return {...E,kg:z.kg,ziel:z.kg,text:fbZielText(u.k)+' Bleibt die Bewegung nicht sauber, nimm das alte Gewicht.'};
    }catch{return E}
  };
})();
// Beim Start der Einheit die Ziele laden, damit der erste Satz sie kennt.
(function(){
  if(typeof fwStart!=='function')return;
  const alt=fwStart;
  window.fwStart=fwStart=async function(){try{await Promise.race([fbLaden(true),new Promise(r=>setTimeout(r,1500))])}catch{}return alt.apply(this,arguments)};
})();

// Rückfrage nach dem Training (434): freiwillig, drei Antworten. Gespeichert wird nur bei „zu viel“ oder „tut weh“ eine Pause für Mehrgewicht,
// nie das Befinden selbst. Bei Schmerzen steht der Hinweis, aufzuhören und jemanden zu fragen; die App stellt keine Diagnose.
function fbBefindenHtml(){
  return `<section class="fb-befinden" aria-label="Wie geht es deinem Körper?"><strong>Wie geht es deinem Körper?</strong><span class="fb-leise">Freiwillig. Gespeichert wird nur, bis wann der Begleiter kein Mehrgewicht vorschlägt.</span>
    <div class="fb-wahl"><button type="button" class="btn ghost" data-fb-bef="gut" aria-pressed="false">Alles gut</button><button type="button" class="btn ghost" data-fb-bef="zuviel" aria-pressed="false">War zu viel</button><button type="button" class="btn ghost" data-fb-bef="weh" aria-pressed="false">Etwas tut weh</button></div>
    <p class="fb-bef-msg" role="status" aria-live="polite"></p></section>`;
}
function fbBefindenBinden(sec){
  const owner=SVU?.id,msg=sec.querySelector('.fb-bef-msg');
  sec.querySelectorAll('[data-fb-bef]').forEach(b=>b.onclick=async()=>{
    if(SVU?.id!==owner||b.disabled)return;
    const art=b.dataset.fbBef;
    sec.querySelectorAll('[data-fb-bef]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(art==='gut'){msg.textContent='Danke. Weiter so.';return}
    const tage=14;
    sec.querySelectorAll('[data-fb-bef]').forEach(x=>x.disabled=true);
    try{const {data,error}=await fiSb().rpc('fitinn_begleiter_ruhe',{p_tage:tage});if(error)throw error;
      if(SVU?.id!==owner||!sec.isConnected)return;
      const bis=fbDatum(data?.bis);
      msg.textContent=art==='weh'
        ?'Hör auf, wenn etwas weh tut, und sprich mit Niklas, bevor du wieder mehr Gewicht nimmst. Bei starken oder anhaltenden Schmerzen geh zum Arzt. Bis '+bis+' schlägt dir der Begleiter kein Mehrgewicht vor.'
        :'Alles klar. Bis '+bis+' schlägt dir der Begleiter kein Mehrgewicht vor. Ruhetage gehören dazu.';
      FBG.lauf=null;if(FBG.owner===owner&&FBG.d)FBG.d={...FBG.d,ruhe:data?.bis||null,ziele:Object.fromEntries(Object.entries(FBG.d.ziele||{}).filter(([,z])=>!(Number(z?.kg)>Number(z?.kg_alt??0)))),vorschlaege:(FBG.d.vorschlaege||[]).filter(v=>v.art!=='steigern')};
    }catch{if(sec.isConnected){msg.textContent='Nicht gespeichert. Versuch es gleich noch einmal.';sec.querySelectorAll('[data-fb-bef]').forEach(x=>{x.disabled=false;x.setAttribute('aria-pressed','false')})}}
  });
}
if(typeof fwAbschluss==='function'){
  const _abs160=fwAbschluss;
  fwAbschluss=function(){
    const r=_abs160.apply(this,arguments);
    try{if(typeof FW!=='undefined'&&!FW.demo){const h=fwHub(),rpe=h?.querySelector('.fw-rpe');
      if(rpe&&!h.querySelector('.fb-befinden')){const w=document.createElement('div');w.innerHTML=fbBefindenHtml();const sec=w.firstElementChild;rpe.after(sec);fbBefindenBinden(sec)}}}
    catch(e){console.warn('Befinden',e)}
    return r;
  };
}

(function(){var s=document.createElement('style');s.textContent="/* Trainingsbegleiter, Anthrazit */\n.fb-karte{margin:12px 0;padding:14px;border-radius:14px;background:#26312e;border:1px solid rgba(193,225,209,.14);color:#f1f5ef;display:grid;gap:8px;overflow-wrap:anywhere}\n.fb-karte .fb-auge{margin:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#bbd9b4}\n.fb-karte h3{margin:0;font-size:18px}\n.fb-karte .fb-text{margin:0;font-size:16px}\n.fb-karte details summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:#bbd9b4}\n.fb-karte details p{margin:4px 0;font-size:14px;line-height:1.45}\n.fb-karte .fb-leise{color:#bed0c4;font-size:13px;margin:0}\n.fb-karte .fb-knoepfe{display:flex;gap:8px;flex-wrap:wrap}\n.fb-karte .fb-knoepfe .btn{min-height:44px;flex:1 1 140px}\nhtml body:not(#_) #fbBegleiter.fb-karte .fb-knoepfe .btn:not(.ghost){background:#34453e!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important;box-shadow:none!important}\nhtml body:not(#_) #fbBegleiter.fb-karte .fb-knoepfe .btn.ghost{background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.14)!important}\n.fb-karte .fb-ziele{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.fb-karte .fb-ziele li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}\n.fb-karte .fb-weg{min-height:44px;min-width:44px;background:#2e3b37;color:#f1f5ef;border:0;border-radius:10px;padding:0 10px}\n.fb-karte .fb-msg{margin:0;font-size:13px;color:#bbd9b4}\n.fb-karte .fb-msg:empty{display:none}\n/* Fit-Inn-Blätter im Anthrazit-Design (CI_ANTHRAZIT.md): Planblatt, Anmeldung, Status */\nhtml body:not(#_) #modal:has(.fi-blatt){--bg:#1b2221;--surface:#26312e;--surface2:#2e3b37;--surface3:#34453e;--ink:#f1f5ef;--ink2:#bed0c4;--line:rgba(193,225,209,.14);\n background:#1b2221!important;color:#f1f5ef!important;border-color:rgba(193,225,209,.14)!important;color-scheme:dark}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-auge{color:#bbd9b4!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .note{color:#bed0c4!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-zahl div{background:#26312e!important;border-color:rgba(193,225,209,.14)!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .btn:not(.ghost){background:#c7dfbb!important;color:#17241e!important;border:0!important} /* design-ausnahme: Hauptknopf in der Aktionsfarbe laut CI */\nhtml body:not(#_) #modal:has(.fi-blatt) .btn.ghost{background:#34453e!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.14)!important}\nhtml body:not(#_) #modal:has(.fi-blatt) #svClose{background:#2e3b37!important;color:#f1f5ef!important}\nhtml body:not(#_) #modal:has(.fi-blatt) .fi-hl{color:#FF8731!important}\nhtml body:not(#_) #modal:has(.fi-blatt) :is(input:not([type=checkbox],[type=radio]),textarea,select):not(.fi-feld *):not(.fi-sigs *){background:#2e3b37!important;color:#f1f5ef!important;border-color:rgba(193,225,209,.24)!important}\n/* Rückfrage nach dem Training und Pause für Mehrgewicht (434) */\n.fb-ruhe{margin:6px 0;color:#f1f5ef;font-size:14px}\nhtml body:not(#_) .fb-ruhe-weg{min-height:44px}\n.fb-befinden{display:grid;gap:8px;margin:14px 0;padding:12px;border:1px solid rgba(193,225,209,.16);border-radius:14px;background:#26312e}\n.fb-befinden strong{color:#f1f5ef}\n.fb-befinden .fb-leise{color:#bed0c4;font-size:12px}\n.fb-wahl{display:flex;gap:8px;flex-wrap:wrap}\nhtml body:not(#_) .fb-wahl .btn{min-height:44px;flex:1 1 auto;background:transparent!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.3)!important}\nhtml body:not(#_) .fb-wahl .btn[aria-pressed=\"true\"]{background:#34453e!important;border-color:#c7dfbb!important}\n.fb-bef-msg{margin:0;color:#f1f5ef;font-size:14px;line-height:1.4}\n";document.head.appendChild(s);})();
/* svm161: Tagebuch dauerhaft (433, Präfix tb, TB). Albert, 19.12.2026: Entwicklung über Jahre, „wenn es geht, für immer“.
   Das Tagebuch in svm107 hält nur sieben Tage im Gerät. Mit Einwilligung beobachtet dieses Modul jeden Schreibvorgang auf
   `sv-journal-v1:<Konto>`: Geänderte Tage gehen auf den Server, Tage, die das Gerät nach sieben Tagen fallen lässt, bleiben dort als
   Archiv (nur anlegen, nie über einen neueren Stand schreiben). Ein Tag, den der Spieler in den letzten sieben Tagen selbst leert, wird
   auch auf dem Server entfernt. Ohne Einwilligung passiert nichts: keine Warteschlange, nichts über sieben Tage hinaus.
   Wer svm107 (Tagebuch, Datumsschlüssel, Aufräumen) ändert, prüft dieses Modul mit (Test check_round590). */
const TB={stand:null,owner:null,lauf:null};
const TB_RE=/^sv-journal-v1:(.+)$/;
let TB_LS=null;try{TB_LS=window.localStorage}catch{}
const tbGet=k=>{try{return Storage.prototype.getItem.call(TB_LS,k)}catch{return null}};
const tbSetRoh=(k,v)=>Storage.prototype.setItem.call(TB_LS,k,v);
const tbRmRoh=k=>{try{Storage.prototype.removeItem.call(TB_LS,k)}catch{}};
// Gleiche Tagesgrenze wie svm107: Gerätezeit, die letzten sieben Kalendertage einschließlich heute.
function tbGrenze(){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate()-6,12).toLocaleDateString('sv-SE')}
function tbLesen(k){try{const v=JSON.parse(tbGet(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
function tbDauer(uid){return !!uid&&!!tbGet('tb-ja:'+uid)}
function tbQueue(uid){return tbLesen('sv-journal-sync:'+uid)}
function tbQueueSetzen(uid,q){const s=JSON.stringify(q);if(s==='{}')tbRmRoh('sv-journal-sync:'+uid);else tbSetRoh('sv-journal-sync:'+uid,s)}
function tbJaSetzen(uid,fassung){try{if(fassung)tbSetRoh('tb-ja:'+uid,fassung);else{tbRmRoh('tb-ja:'+uid);tbRmRoh('sv-journal-sync:'+uid)}}catch{}}
// Liefert die neue Warteschlange oder null, wenn nichts dazukommt.
function tbVormerken(uid,alt,neu){
  if(!tbDauer(uid))return null;
  const q=tbQueue(uid),grenze=tbGrenze();let mehr=false;
  for(const k of new Set([...Object.keys(alt),...Object.keys(neu)])){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(k))continue;
    if(Object.hasOwn(neu,k)){if(JSON.stringify(neu[k])!==JSON.stringify(alt[k])){q[k]={d:neu[k],a:0};mehr=true}}
    else if(k>=grenze){q[k]={d:null,a:0};mehr=true}                 // in den letzten sieben Tagen selbst geleert
    else if(!q[k]&&alt[k]&&typeof alt[k]==='object'){q[k]={d:alt[k],a:1};mehr=true} // vom Gerät nach sieben Tagen entfernt: Archiv
  }
  return mehr?q:null;
}
(function(){
  const set=Storage.prototype.setItem,rm=Storage.prototype.removeItem;
  const treffer=(self,k)=>TB_LS&&self===TB_LS&&typeof k==='string'&&k.match(TB_RE);
  Storage.prototype.setItem=function(k,v){
    const m=treffer(this,k);let q=null;
    if(m){try{const neu=JSON.parse(v||'{}');if(neu&&typeof neu==='object')q=tbVormerken(m[1],tbLesen(k),neu)}catch{}}
    // Erst die Warteschlange, dann das Tagebuch: Ist der Speicher voll, scheitert beides und kein Tag geht verloren.
    if(q)tbQueueSetzen(m[1],q);
    const r=set.apply(this,arguments);
    if(q)tbSenden(m[1]);
    return r;
  };
  Storage.prototype.removeItem=function(k){
    const m=treffer(this,k);let q=null;
    if(m){try{q=tbVormerken(m[1],tbLesen(k),{})}catch{}}
    if(q)tbQueueSetzen(m[1],q);
    const r=rm.apply(this,arguments);
    if(q)tbSenden(m[1]);
    return r;
  };
})();
const tbSb=()=>typeof fiSb==='function'&&fiSb()||(typeof SVB!=='undefined'?SVB?.sb:null);
async function tbStand(neu){
  const uid=typeof SVU!=='undefined'?SVU?.id:null;if(!uid)return null;
  if(!neu&&TB.owner===uid&&TB.stand)return TB.stand;
  try{const sb=tbSb();if(!sb)return null;
    const {data,error}=await sb.rpc('tagebuch_stand');if(error)throw error;
    if(SVU?.id!==uid)return null;TB.owner=uid;TB.stand=data;
    tbJaSetzen(uid,data?.darf&&data.einwilligung===data.fassung?data.fassung:null);
    return data}catch{return null}
}
async function tbSenden(uid){
  if(typeof SVU==='undefined'||SVU?.id!==uid||!tbDauer(uid))return;
  if(TB.lauf)return TB.lauf;
  const q=tbQueue(uid),ks=Object.keys(q).sort().slice(0,60);if(!ks.length)return;
  const tage={},archiv={};for(const k of ks)(q[k]?.a?archiv:tage)[k]=q[k]?.d??null;
  TB.lauf=(async()=>{
    let weiter=false;
    try{const sb=tbSb();const {data,error}=await sb.rpc('tagebuch_setzen',{p_tage:tage,p_archiv:archiv});
      if(error){if(error.code==='42501')await tbStand(true);throw error}
      if(SVU?.id!==uid)return;
      const weg=new Set(data?.abgelehnt||[]),jetzt=tbQueue(uid);
      for(const k of ks)if(weg.has(k)||JSON.stringify(jetzt[k])===JSON.stringify(q[k]))delete jetzt[k];
      tbQueueSetzen(uid,jetzt);weiter=Object.keys(jetzt).length>0;
    }catch{}finally{TB.lauf=null}
    if(weiter)await tbSenden(uid);
  })();
  return TB.lauf;
}
// Neues Gerät: fehlt das Tagebuch hier ganz und wartet nichts mehr, die letzten sieben Tage vom Server zurückholen.
async function tbWiederherstellen(uid){
  const k='sv-journal-v1:'+uid;
  if(!tbDauer(uid)||Object.keys(tbLesen(k)).length||Object.keys(tbQueue(uid)).length)return;
  try{const grenze=tbGrenze(),{data,error}=await tbSb().rpc('tagebuch_alle',{p_ab:grenze});if(error||SVU?.id!==uid||!data)return;
    const letzte=Object.fromEntries(Object.entries(data).filter(([t])=>t>=grenze));
    if(Object.keys(letzte).length&&!Object.keys(tbLesen(k)).length&&!Object.keys(tbQueue(uid)).length)tbSetRoh(k,JSON.stringify(letzte));
  }catch{}
}
function tbDatum(t){return t?new Date(t+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}):''}
// Verlauf über Monate: nur Zahlen aus den eigenen Tagen, nichts Geschätztes.
function tbVerlaufHtml(alle){
  const m=new Map();
  for(const [t,d] of Object.entries(alle||{}).sort()){
    if(!d||typeof d!=='object')continue;
    const k=t.slice(0,7),z=m.get(k)||{tage:0,kg:null,kcal:0,kt:0,tr:0};z.tage++;
    if(Number.isFinite(d.kg))z.kg=d.kg;
    const kc=(Array.isArray(d.items)?d.items:[]).reduce((s,i)=>s+(Number.isFinite(i?.kcal)?i.kcal:0),0);if(kc>0){z.kcal+=kc;z.kt++}
    z.tr+=Array.isArray(d.sessions)?d.sessions.length:0;m.set(k,z);
  }
  if(!m.size)return '<p>Noch keine Tage im Verein gespeichert.</p>';
  const zahl=x=>String(x).replace('.',',');
  return '<table class="tb-verlauf"><thead><tr><th>Monat</th><th>Tage</th><th>Gewicht</th><th>kcal im Schnitt</th><th>Trainings</th></tr></thead><tbody>'+
    [...m].reverse().map(([k,z])=>'<tr><td>'+new Date(k+'-15T12:00:00').toLocaleDateString('de-DE',{month:'short',year:'numeric'})+'</td><td>'+z.tage+'</td><td>'+(z.kg!=null?zahl(z.kg)+' kg':'')+'</td><td>'+(z.kt?Math.round(z.kcal/z.kt):'')+'</td><td>'+z.tr+'</td></tr>').join('')+
    '</tbody></table><small>Gewicht: letzter Wert im Monat. kcal: nur Tage mit eingetragenen Mahlzeiten.</small>';
}
function tbHtml(st){
  if(!st?.darf)return '';
  if(st.einwilligung===st.fassung)return `<p class="tb-ok">Dauerhaft im Verein gespeichert${st.tage?' · '+st.tage+(st.tage===1?' Tag':' Tage')+' seit '+tbDatum(st.seit):''}.</p>
    <div class="tb-knoepfe"><button type="button" data-tb-verlauf>Verlauf ansehen</button><button type="button" class="tb-weg" data-tb-weg>Alles löschen</button></div>
    <div class="tb-verlauf-box" hidden></div><p class="tb-msg" role="status" aria-live="polite"></p>`;
  return `<strong>Dein Tagebuch über Jahre behalten?</strong>
    <p>Damit du deine Entwicklung über Jahre siehst, speichern wir dein Tagebuch dauerhaft im Verein, nicht nur sieben Tage auf diesem Handy: Größe, Gewicht, Mahlzeiten mit Kalorien, Trainingseinträge und dein Wochengefühl. Das sind Gesundheitsdaten. In der App siehst nur du sie, auch Trainer und Admins nicht. Freiwillig, du kannst alles jederzeit löschen. <a href="datenschutz.html" target="_blank" rel="noopener">Mehr in der Datenschutzerklärung</a></p>
    <div class="tb-knoepfe"><button type="button" data-tb-ja>Ja, dauerhaft speichern</button><button type="button" data-tb-nein>Nur auf diesem Handy</button></div><p class="tb-msg" role="status" aria-live="polite"></p>`;
}
// Texte im offenen Tagebuch nachziehen, sobald sich die Einwilligung ändert.
function tbBlattTexte(sheet,uid){
  if(typeof hzJournalOrt!=='function')return;const o=hzJournalOrt(uid);
  const p=sheet.querySelector('.hz-journal-ort');if(p)p.textContent=o.text;
  const b=sheet.querySelector('.hz-help-content>details:last-child button');if(b)b.textContent=o.loeschen;
}
async function tbKarte(sheet){
  const uid=SVU?.id;if(!uid||sheet.querySelector('.tb-box')||sheet.dataset.tb===uid)return;
  sheet.dataset.tb=uid;
  const st=await tbStand(true);if(!st?.darf||SVU?.id!==uid||!sheet.isConnected)return;
  tbBlattTexte(sheet,uid);
  if(st.einwilligung!==st.fassung&&tbGet('tb-nein:'+uid)>String(Date.now()))return;
  const box=document.createElement('section');box.className='tb-box';
  const head=sheet.querySelector('.hz-help-head');(head||sheet.firstElementChild)?.after(box);
  const zeichnen=s=>{box.innerHTML=tbHtml(s);binden();tbBlattTexte(sheet,uid)};
  const msg=t=>{const m=box.querySelector('.tb-msg');if(m)m.textContent=t};
  const rufen=async(fn,args)=>{const {data,error}=await tbSb().rpc(fn,args);if(error)throw error;TB.owner=uid;TB.stand=data;return data};
  function binden(){
    box.querySelector('[data-tb-ja]')?.addEventListener('click',async()=>{
      if(SVU?.id!==uid)return;
      try{const s=await rufen('tagebuch_einwilligen',{p_fassung:st.fassung});tbJaSetzen(uid,s.fassung);
        const q=tbQueue(uid);for(const [k,d] of Object.entries(tbLesen('sv-journal-v1:'+uid)))if(/^\d{4}-\d{2}-\d{2}$/.test(k))q[k]={d,a:0};
        tbQueueSetzen(uid,q);await tbSenden(uid);
        zeichnen(await tbStand(true)||s);msg('Gespeichert. Ab jetzt bleibt dein Tagebuch erhalten.')}
      catch{msg('Hat nicht geklappt. Versuch es gleich noch einmal.')}
    });
    box.querySelector('[data-tb-nein]')?.addEventListener('click',()=>{
      try{tbSetRoh('tb-nein:'+uid,String(Date.now()+30*864e5))}catch{}tbJaSetzen(uid,null);box.remove()});
    box.querySelector('[data-tb-verlauf]')?.addEventListener('click',async e=>{
      const v=box.querySelector('.tb-verlauf-box'),knopf=e.currentTarget;
      if(!v.hidden){v.hidden=true;knopf.textContent='Verlauf ansehen';return}
      msg('Lädt …');
      try{await tbSenden(uid);const {data,error}=await tbSb().rpc('tagebuch_alle',{});if(error)throw error;if(SVU?.id!==uid)return;
        v.innerHTML=tbVerlaufHtml(data);v.hidden=false;knopf.textContent='Verlauf zuklappen';msg('')}
      catch{msg('Verlauf lässt sich gerade nicht laden.')}
    });
    const weg=box.querySelector('[data-tb-weg]');
    if(weg)weg.addEventListener('click',async()=>{
      if(weg.dataset.sicher!=='1'){weg.dataset.sicher='1';weg.textContent='Wirklich alles löschen?';msg('Alle Tage im Verein werden gelöscht und nichts mehr gespeichert. Auf diesem Handy bleiben die letzten sieben Tage.');return}
      try{await rufen('tagebuch_loeschen',{});tbJaSetzen(uid,null);zeichnen(TB.stand);msg('Gelöscht. Ab jetzt bleibt dein Tagebuch nur auf diesem Handy.')}catch{msg('Hat nicht geklappt.')}
    });
  }
  zeichnen(st);
}
// Tagebuch-Blatt beobachten, Warteschlange nachziehen
(function(){
  const pruefen=()=>{const s=document.querySelector('dialog.hz-journal');if(s&&!s.querySelector('.tb-box')&&s.dataset.tb!==SVU?.id)tbKarte(s)};
  let geplant=false;
  new MutationObserver(()=>{if(geplant)return;geplant=true;requestAnimationFrame(()=>{geplant=false;pruefen()})}).observe(document.body,{childList:true,subtree:true});
  const nachziehen=async()=>{const uid=typeof SVU!=='undefined'?SVU?.id:null;if(!uid||navigator.onLine===false)return;
    await tbStand(true);if(SVU?.id!==uid||!tbDauer(uid))return;await tbSenden(uid);await tbWiederherstellen(uid)};
  window.addEventListener('online',nachziehen);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)nachziehen()});
  let n=0;const t=setInterval(()=>{if(++n>120)return clearInterval(t);if(typeof SVU!=='undefined'&&SVU?.id){clearInterval(t);nachziehen()}},1000);
})();

(function(){var s=document.createElement('style');s.textContent="/* Tagebuch dauerhaft, Anthrazit */\n.tb-box{margin:12px 0;padding:14px;border-radius:14px;background:#26312e;border:1px solid rgba(193,225,209,.14);color:#f1f5ef;display:grid;gap:8px;overflow-wrap:anywhere}\n.tb-box strong{font-size:16px}\n.tb-box p{margin:0;font-size:14px;line-height:1.45;color:#bed0c4}\n.tb-box .tb-ok{color:#bbd9b4}\n.tb-box .tb-knoepfe{display:flex;gap:8px;flex-wrap:wrap}\n.tb-box button{min-height:44px;flex:1 1 150px;border-radius:12px;font:inherit;font-weight:600;cursor:pointer}\nhtml body:not(#_) .tb-box [data-tb-ja]{background:#34453e!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important}\nhtml body:not(#_) .tb-box [data-tb-nein],html body:not(#_) .tb-box [data-tb-weg]{background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.14)!important}\n.tb-box .tb-msg:empty{display:none}\nhtml body:not(#_) .tb-box [data-tb-verlauf]{background:transparent!important;color:#f1f5ef!important;border:1px solid #bbd9b4!important}\n.tb-box a{color:#bbd9b4;text-decoration:underline;min-height:44px;display:inline-flex;align-items:center}\n.tb-verlauf-box{overflow-x:auto}\n.tb-verlauf{width:100%;border-collapse:collapse;font-size:13px;color:#f1f5ef}\n.tb-verlauf th,.tb-verlauf td{padding:6px 4px;text-align:right;border-bottom:1px solid rgba(193,225,209,.14);white-space:nowrap}\n.tb-verlauf th:first-child,.tb-verlauf td:first-child{text-align:left}\n.tb-verlauf th{color:#bed0c4;font-weight:600}\n.tb-verlauf-box small{display:block;margin-top:6px;color:#bed0c4;font-size:12px}\n";document.head.appendChild(s);})();
/* svm162: Ausgabe der Drop-Ware abhaken (432, Präfix dga, DGA). Albert, 19.12.2026, Sweater-Ausgabe im Bürgerhaus:
   alphabetisch, Suche, ein Haken je Person (alle ihre Bestellungen zusammen), bezahlt oder offen daneben, gespeichert in der Datenbank. Mehrere Geräte gleichzeitig:
   die Liste lädt alle 15 Sekunden nach. Öffnen über den Knopf im Reiter Drops oder direkt mit #ausgabe=<drop>.
   Daten: app_drop_ausgabe(slug), app_drop_ausgabe_setzen(id, ja); offen bar kassiert über app_drop_bezahlt (wie in svm148). */
const DGA = { slug:null, liste:null, q:'', f:'alle', uhr:null, el:null, fehler:'' };
const dgaEur = c => (Number(c || 0) / 100).toLocaleString('de-DE', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' €';
const dgaNach = n => { const w = String(n || '').trim().split(/\s+/); return (w.length > 1 ? w[w.length - 1] + ' ' + w.slice(0, -1).join(' ') : w[0] || '').toLocaleLowerCase('de-DE'); };
const dgaZeit = s => s ? new Date(s).toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' }) : '';
/* Albert 23.12.2026: je Person eine Zeile mit allen ihren Bestellungen. Gleicher Name (ohne Groß und Klein) ist dieselbe Person. */
function dgaPersonen(l){
  const m = new Map();
  for(const r of l || []){
    const k = String(r.name || r.id).trim().toLocaleLowerCase('de-DE').replace(/\s+/g, ' ');
    let p = m.get(k);
    if(!p){ p = { id:'p:' + k, name:r.name, ids:[], offenIds:[], teile:[], nrs:[], cent:0, alleDa:true, am:null, von:null }; m.set(k, p); }
    p.ids.push(r.id); p.nrs.push(r.nr || ''); p.teile.push(...(r.teile || []));
    if(r.status === 'offen'){ p.offenIds.push(r.id); p.cent += Number(r.cent || 0); }
    if(!r.am) p.alleDa = false; else if(!p.am || r.am > p.am){ p.am = r.am; p.von = r.von; }
  }
  return [...m.values()].map(p => ({ ...p, am:p.alleDa ? p.am : null, status:p.offenIds.length ? 'offen' : 'bezahlt' }));
}
async function dgaLaden(){
  try{ const l = await svtRpc('app_drop_ausgabe', { p_slug:DGA.slug }); const alt = {}; (DGA.liste || []).forEach(y => { if(y.bleibt) alt[y.id] = y.bleibt; });
    const P = dgaPersonen(l); P.forEach(y => { if(alt[y.id]) y.bleibt = alt[y.id]; }); DGA.liste = P.sort((a, b) => dgaNach(a.name).localeCompare(dgaNach(b.name), 'de')); DGA.fehler = ''; }
  catch(e){ DGA.fehler = (e && e.message) || 'Liste lässt sich nicht laden.'; }
}
const dgaGroessen = t => { const n = {}; (t || []).forEach(g => { g = String(g).replace(/^2XL$/, 'XXL'); n[g] = (n[g] || 0) + 1; });
  return Object.entries(n).map(([g, k]) => `<i>${k > 1 ? k + ' × ' : ''}${svEsc(g)}</i>`).join(''); };
function dgaZeile(x){
  const da = !!x.am, offen = x.status === 'offen';
  return `<li class="dga-z${da ? ' da' : ''}" data-id="${svEsc(x.id)}">
    <button type="button" class="dga-haken" data-dga-haken aria-pressed="${da}" aria-label="${svEsc(x.name)} ${da ? 'hat abgeholt, Haken entfernen' : 'als abgeholt abhaken'}"><span aria-hidden="true">${da ? '✓' : ''}</span></button>
    <div class="dga-t"><b>${svEsc(x.name || 'Ohne Namen')}</b>
      <span class="dga-gr"><em>${(x.teile || []).length} Sweater:</em>${dgaGroessen(x.teile)}</span>
      <small>${svEsc((x.nrs || []).filter(Boolean).join(', '))}${da ? ' · abgeholt ' + dgaZeit(x.am) + (x.von ? ' von ' + svEsc(x.von) : '') : ''}</small></div>
    ${offen ? `<button type="button" class="dga-offen" data-dga-bar>Offen ${dgaEur(x.cent)}<small>bar kassiert?</small></button>` : '<span class="dga-ok">bezahlt</span>'}
  </li>`;
}
function dgaZeichnen(){
  const el = DGA.el; if(!el || !el.isConnected) return;
  const L = DGA.liste || [], ab = L.filter(x => x.am).length, of = L.filter(x => x.status === 'offen').length;
  const q = DGA.q.trim().toLocaleLowerCase('de-DE');
  const sicht = L.filter(x => (DGA.f === 'alle' || (DGA.f === 'fehlt' ? (!x.am || x.bleibt > Date.now()) : !!x.am)) && (!q || (x.name || '').toLocaleLowerCase('de-DE').includes(q) || (x.nrs || []).join(' ').toLowerCase().includes(q)));
  let buchst = '', html = '';
  for(const x of sicht){ const b = dgaNach(x.name).charAt(0).toUpperCase(); if(b !== buchst){ buchst = b; html += `<li class="dga-b" aria-hidden="true">${svEsc(b)}</li>`; } html += dgaZeile(x); }
  el.querySelector('.dga-zahl').innerHTML = `<b>${ab}</b> von ${L.length} abgeholt${of ? ` · <span class="dga-rot">${of} noch offen bezahlt</span>` : ''}`;
  el.querySelector('.dga-balken i').style.width = (L.length ? Math.round(ab / L.length * 100) : 0) + '%';
  el.querySelectorAll('[data-dga-f]').forEach(b => { const an = b.dataset.dgaF === DGA.f; b.classList.toggle('on', an); b.setAttribute('aria-pressed', an); });
  el.querySelector('.dga-liste').innerHTML = DGA.fehler ? `<li class="dga-leer">${svEsc(DGA.fehler)}</li>` : !DGA.liste ? '<li class="dga-leer">Lädt …</li>' : html || '<li class="dga-leer">Niemand gefunden.</li>';
}
async function dgaOeffnen(slug){
  if(!slug) return; dgaZu(); DGA.slug = slug; DGA.liste = null; DGA.q = ''; DGA.f = 'fehlt';
  const titel = (typeof DRP !== 'undefined' && (DRP.drops || []).find(d => d.slug === slug)?.titel) || slug;
  const el = document.createElement('div'); el.id = 'dgaVoll'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ausgabe ' + titel);
  el.innerHTML = `<header><button type="button" class="dga-zu" data-dga-zu aria-label="Schließen">‹ Zurück</button><div><h2>Ausgabe</h2><p>${svEsc(titel)}</p></div></header>
    <div class="dga-kopf"><p class="dga-zahl" aria-live="polite"></p><div class="dga-balken"><i></i></div>
      <input type="search" class="dga-such" placeholder="Name oder Rechnungsnummer" aria-label="Suchen" autocomplete="off">
      <div class="dga-chips"><button type="button" data-dga-f="alle">Alle</button><button type="button" data-dga-f="fehlt">Noch nicht abgeholt</button><button type="button" data-dga-f="da">Abgeholt</button></div></div>
    <ul class="dga-liste"></ul>`;
  document.body.append(el); DGA.el = el; document.documentElement.classList.add('dga-offen');
  el.querySelector('.dga-such').oninput = e => { DGA.q = e.target.value; dgaZeichnen(); };
  el.addEventListener('click', async e => {
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.dgaZu !== undefined) return dgaZu();
    if(t.dataset.dgaF){ DGA.f = t.dataset.dgaF; (DGA.liste || []).forEach(y => { y.bleibt = 0; }); return dgaZeichnen(); }
    const z = t.closest('.dga-z'), x = z && (DGA.liste || []).find(y => y.id === z.dataset.id); if(!x) return;
    if(t.dataset.dgaHaken !== undefined){
      const ja = !x.am; x.am = ja ? new Date().toISOString() : null; x.von = ja ? (SVU?.name || '') : null;
      /* Albert 23.12.2026: Die Liste öffnet mit „Noch nicht abgeholt“. Abgehakte bleiben 6 Sekunden stehen, damit ein Fehltipp zurückgeht. */
      x.bleibt = ja ? Date.now() + 6000 : 0; if(ja) setTimeout(() => { if(DGA.el) dgaZeichnen(); }, 6100); dgaZeichnen();
      try{ let r = null; for(const id of x.ids) r = await svtRpc('app_drop_ausgabe_setzen', { p_id:id, p_ja:ja }); x.am = r?.am || null; x.von = r?.von || null; }
      catch(err){ x.am = ja ? null : new Date().toISOString(); kToast('Nicht gespeichert. Bitte noch einmal tippen.'); }
      return dgaZeichnen();
    }
    if(t.dataset.dgaBar !== undefined){
      if(t.dataset.sicher !== '1'){ t.dataset.sicher = '1'; t.innerHTML = `${dgaEur(x.cent)} bar erhalten?<small>Zum Bestätigen noch einmal tippen</small>`; setTimeout(() => { if(t.isConnected && t.dataset.sicher === '1') dgaZeichnen(); }, 5000); return; }
      t.disabled = true;
      try{ for(const id of x.offenIds) await svtRpc('app_drop_bezahlt', { p_id:id, p_art:'bar' }); x.status = 'bezahlt'; x.offenIds = []; kToast('Bar bezahlt eingetragen'); }
      catch(err){ kToast((err && err.message) || 'Nicht gespeichert.'); }
      return dgaZeichnen();
    }
  });
  el.addEventListener('keydown', e => { if(e.key === 'Escape') dgaZu(); });
  dgaZeichnen(); await dgaLaden(); dgaZeichnen();
  DGA.uhr = setInterval(async () => { if(document.hidden || !DGA.el) return; await dgaLaden(); dgaZeichnen(); }, 15000);
}
function dgaZu(){ if(DGA.uhr) clearInterval(DGA.uhr); DGA.uhr = null; DGA.el?.remove(); DGA.el = null; document.documentElement.classList.remove('dga-offen');
  if(/^#ausgabe=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
// Knopf im Reiter Drops, über der Zahlung
if(typeof drpZeichnen === 'function'){
  const _z162 = drpZeichnen;
  drpZeichnen = function(B){ _z162.apply(this, arguments);
    try{ const box = B.querySelector('.drp'); if(!box || !DRP.slug || box.querySelector('#dgaStart')) return;
      const k = document.createElement('div'); k.className = 'dga-start'; k.innerHTML = '<button type="button" class="btn" id="dgaStart">Ausgabe abhaken</button><span>Wer hat seine Ware schon? Alphabetisch zum Abhaken.</span>';
      const h = box.querySelector('#drzBox') || box.querySelector('.drp-h'); box.insertBefore(k, h || null);
      k.querySelector('button').onclick = () => dgaOeffnen(DRP.slug); }catch(e){ console.warn('Ausgabe', e); } }; }
// Direkter Link #ausgabe=<drop>: wie #drops (svm137) über svZiel und hashchange, wartet bis die Anmeldung fertig ist.
function dgaAusAdresse(h){ const m = /^#?ausgabe=([a-z0-9-]{1,60})$/.exec(String(h || '')); if(!m) return false; const t0 = Date.now();
  const los = () => { const g = document.getElementById('gate');
    if(typeof _remoteDone !== 'undefined' && _remoteDone && g && g.classList.contains('done') && typeof SVU !== 'undefined' && SVU && SVU.id){ if(!DGA.el) dgaOeffnen(m[1]); }
    else if(Date.now() - t0 < 90000) setTimeout(los, 400); };
  los(); return true; }
if(typeof svZiel === 'function'){ const _zz162 = svZiel; svZiel = function(h){ if(dgaAusAdresse(h)) return Promise.resolve(true); return _zz162.apply(this, arguments); }; }
window.addEventListener('hashchange', e => { const h = String(e.newURL || '').replace(/^[^#]*/, ''); if(dgaAusAdresse(h)){ try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(x){} } });
if(/^#ausgabe=/.test(location.hash)) dgaAusAdresse(location.hash);

(function(){var s=document.createElement('style');s.textContent="/* Ausgabe der Drop-Ware, Anthrazit */\nhtml.dga-offen{overflow:hidden}\n#dgaVoll{position:fixed;inset:0;z-index:55;background:#1d2422;color:#f1f5ef;display:flex;flex-direction:column;font-family:inherit}\n#dgaVoll header{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 8px}\n#dgaVoll h2{margin:0;font-size:20px}\n#dgaVoll header p{margin:0;color:#bed0c4;font-size:13px}\nhtml body:not(#_) #dgaVoll .dga-zu{min-height:44px;min-width:44px;background:transparent!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.14)!important;border-radius:12px;padding:0 12px;font:inherit;cursor:pointer}\n#dgaVoll .dga-kopf{padding:0 14px 10px;display:grid;gap:8px;border-bottom:1px solid rgba(193,225,209,.14)}\n#dgaVoll .dga-zahl{margin:0;font-size:15px}\n#dgaVoll .dga-zahl b{font-size:22px;color:#bbd9b4}\n#dgaVoll .dga-rot{color:#ffb27a}\n#dgaVoll .dga-balken{height:6px;border-radius:3px;background:#2e3a36;overflow:hidden}\n#dgaVoll .dga-balken i{display:block;height:100%;background:#bbd9b4;transition:width .3s}\nhtml body:not(#_) #dgaVoll .dga-such{min-height:46px;border-radius:12px;background:#26312e!important;color:#f1f5ef!important;border:1px solid rgba(193,225,209,.2)!important;padding:0 14px;font:inherit;font-size:16px}\n#dgaVoll .dga-chips{display:flex;gap:6px;flex-wrap:wrap}\nhtml body:not(#_) #dgaVoll .dga-chips button{min-height:40px;border-radius:20px;padding:0 14px;background:transparent!important;color:#bed0c4!important;border:1px solid rgba(193,225,209,.2)!important;font:inherit;font-size:14px;cursor:pointer}\nhtml body:not(#_) #dgaVoll .dga-chips button.on{background:#34453e!important;color:#f1f5ef!important;border-color:#bbd9b4!important}\n#dgaVoll .dga-liste{list-style:none;margin:0;padding:6px 10px calc(30px + env(safe-area-inset-bottom));overflow-y:auto;flex:1;-webkit-overflow-scrolling:touch}\n#dgaVoll .dga-b{padding:12px 6px 4px;color:#7f948a;font-weight:700;font-size:13px}\n#dgaVoll .dga-z{display:flex;align-items:center;gap:12px;padding:8px 6px;border-bottom:1px solid rgba(193,225,209,.08)}\n#dgaVoll .dga-z.da .dga-t b{color:#9fb3a8;text-decoration:line-through;text-decoration-color:rgba(187,217,180,.5)}\nhtml body:not(#_) #dgaVoll .dga-haken{flex:0 0 52px;width:52px;height:52px;border-radius:14px;background:transparent!important;border:2px solid rgba(193,225,209,.35)!important;color:#1d2422!important;font-size:26px;font-weight:800;cursor:pointer;padding:0}\nhtml body:not(#_) #dgaVoll .dga-z.da .dga-haken{background:#bbd9b4!important;border-color:#bbd9b4!important}\n#dgaVoll .dga-t{flex:1;min-width:0;display:grid;gap:3px}\n#dgaVoll .dga-t b{font-size:16px;overflow-wrap:anywhere}\n#dgaVoll .dga-gr{display:flex;gap:4px;flex-wrap:wrap}\n#dgaVoll .dga-gr i{font-style:normal;font-size:13px;font-weight:700;padding:2px 8px;border-radius:8px;background:#2e3a36;color:#f1f5ef}\n#dgaVoll .dga-t small{color:#8fa298;font-size:12px}\n#dgaVoll .dga-ok{color:#bbd9b4;font-size:13px;flex:0 0 auto}\nhtml body:not(#_) #dgaVoll .dga-offen{flex:0 0 auto;min-height:44px;max-width:130px;border-radius:12px;background:rgba(255,135,49,.12)!important;color:#ffb27a!important;border:1px solid rgba(255,135,49,.5)!important;font:inherit;font-size:13px;font-weight:700;padding:4px 10px;cursor:pointer;display:grid;text-align:center}\n#dgaVoll .dga-offen small{font-weight:400;font-size:11px}\n#dgaVoll .dga-leer{padding:30px 10px;text-align:center;color:#bed0c4}\n.dga-start{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:10px 0}\n.dga-start span{color:var(--muted,#bed0c4);font-size:13px}\n\n/* je Person: Anzahl vor den Größen */\n#dgaVoll .dga-gr em{font-style:normal;font-weight:600;margin-right:6px;opacity:.85}\n";document.head.appendChild(s);})();

// svm163: Partnerbereich wärmer, Übergang nach außen (0.99.463, Albert 20.12.2026: „intern Anthrazit im neuen hochwertigen Look,
// nach außen die freundliche Welt“).
// 1) Logos der Firmen als kleine weiße Kacheln in der Partner-Zentrale. Die Liste kennt nur, ob es ein Logo gibt; geholt wird je
//    Logo einzeln (partner_deck_logo), nur für Zeilen, die zu sehen sind, im Gerät auf 96 Pixel verkleinert und 7 Tage gemerkt.
// 2) Wer aus der App eine Präsentation öffnet, setzt einen kurzen Merker; partner.html öffnet dann mit einem Vorhang aus Anthrazit
//    in die helle Partnerwelt (Code in partner.html).
const PZL = { mem: {}, lauf: {}, io: null, TAGE: 7 };
function pzlKey(id){ return 'sv_pzlogo:' + id; }
function pzlCache(id){ if(PZL.mem[id]!==undefined) return PZL.mem[id];
  try{ const r=JSON.parse(localStorage.getItem(pzlKey(id))||'null'); if(r&&Date.now()-r.t<PZL.TAGE*864e5){ PZL.mem[id]=r.img||''; return PZL.mem[id]; } }catch(e){}
  return undefined; }
function pzlMerken(id,img){ PZL.mem[id]=img||''; try{ localStorage.setItem(pzlKey(id),JSON.stringify({t:Date.now(),img:img||''})); }catch(e){} }
function pzlKlein(src){ return new Promise(res=>{ const im=new Image(); im.onload=()=>{ try{
    const s=96/Math.max(im.naturalWidth||1,im.naturalHeight||1), w=Math.max(1,Math.round((im.naturalWidth||1)*Math.min(1,s))), h=Math.max(1,Math.round((im.naturalHeight||1)*Math.min(1,s)));
    const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(im,0,0,w,h); res(c.toDataURL('image/png'));
  }catch(e){ res(''); } }; im.onerror=()=>res(''); im.src=src; }); }
async function pzlHolen(deck){ if(PZL.lauf[deck]) return PZL.lauf[deck];
  PZL.lauf[deck]=(async()=>{ try{ const src=await svtRpc('partner_deck_logo',{p_deck:deck}); const k=src?await pzlKlein(src):''; pzlMerken(deck,k); return k; }
    catch(e){ return ''; } finally{ delete PZL.lauf[deck]; } })();
  return PZL.lauf[deck]; }
function pzlSetzen(el,img){ if(!img||!el.isConnected) return; el.classList.add('mit-logo'); el.textContent=''; const i=document.createElement('img'); i.src=img; i.alt=''; el.appendChild(i); }
function pzlZeile(el){ if(el.dataset.pzl) return; el.dataset.pzl='1';
  const art=el.closest('[data-pzakte]'); if(!art||typeof pzDeck!=='function') return;
  // Die Präsentationen kommen erst mit pdLaden; bis dahin einmal warten und die Zeile danach noch einmal ansehen.
  if((typeof PD==='undefined'||!PD.d)&&typeof pdLaden==='function'){ if(!PZL.pd) PZL.pd=pdLaden().catch(()=>null);
    PZL.pd.then(()=>{ if(typeof PD!=='undefined'&&PD.d&&el.isConnected){ delete el.dataset.pzl; pzlZeile(el); } }); return; }
  const firma=String(art.getAttribute('aria-label')||'').replace(/ öffnen$/,'');
  const d=pzDeck({id:art.getAttribute('data-pzakte'),firma}); if(!d||!d.logo||!d.id) return;
  const c=pzlCache(d.id); if(c!==undefined){ pzlSetzen(el,c); return; }
  el.dataset.pzlDeck=d.id;
  if(!PZL.io&&'IntersectionObserver' in window) PZL.io=new IntersectionObserver(es=>{ for(const e of es){ if(!e.isIntersecting) continue; PZL.io.unobserve(e.target);
    const t=e.target; pzlHolen(t.dataset.pzlDeck).then(img=>pzlSetzen(t,img)); } },{rootMargin:'200px'});
  if(PZL.io) PZL.io.observe(el); else pzlHolen(d.id).then(img=>pzlSetzen(el,img)); }
function pzlAlle(){ document.querySelectorAll('#panel-sponsoring [data-pzakte] .pz-lg:not([data-pzl])').forEach(pzlZeile); }
(function(){ let wart=0; const mo=new MutationObserver(()=>{ if(wart) return; wart=requestAnimationFrame(()=>{ wart=0; pzlAlle(); }); });
  const los=()=>{ const p=document.getElementById('panel-sponsoring'); if(p) mo.observe(p,{childList:true,subtree:true}); else setTimeout(los,800); }; los(); })();

// Übergang: Merker für partner.html (gilt 20 Sekunden, nur auf diesem Gerät).
function pzlAufMerken(){ try{ localStorage.setItem('sv_partner_auf',String(Date.now())); }catch(e){} }
if(typeof ptLink==='function'){ const vor=ptLink; ptLink=function(code){ pzlAufMerken(); return vor(code); }; }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-pzk="zeigen"],[data-pzk="abschluss"],a[href*="partner.html"]'); if(t) pzlAufMerken(); },true);

(function(){var s=document.createElement('style');s.textContent="/* svm163: Logos der Firmen als weiße Kachel. design-ausnahme: Logos der Partner brauchen hellen Grund */\n#panel-sponsoring .pz-lg.mit-logo{background:#fff!important;padding:5px;box-sizing:border-box;box-shadow:0 0 0 1px rgba(193,225,209,.18);} /* design-ausnahme: Logo der Firma auf weißem Grund */\n#panel-sponsoring .pz-lg.mit-logo img{width:100%;height:100%;object-fit:contain;display:block;}\n";document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent=".p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--mute:#b5bdbe;--orange:#d6ff41;--line:#353b40;color-scheme:dark;background:var(--ink);color:var(--paper);font:16px/1.45 InterV,system-ui,sans-serif;border:1px solid var(--line);border-radius:16px;padding:0 24px 32px;width:min(760px,94vw);max-width:100%;max-height:90dvh;overflow:auto;box-sizing:border-box}\n.p696 *, .p696-sheet *{box-sizing:border-box}\n.p696::backdrop,.p696-sheet::backdrop{background:rgb(2 8 20 / 78%)}\n.p696 header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:10px 0}\n.p696 header span,.p696-kicker,.p696-entry small,.p696-item small,.p696-medal small{font:700 13px/1.4 Barlow,system-ui,sans-serif;letter-spacing:.13em;color:#c6cfc6}\n.p696 nav{display:flex;gap:4px;overflow-x:auto;padding:8px 0;scrollbar-width:thin}\n.p696 nav button,.p696 header button,.p696-btn{min-height:44px;min-width:44px;padding:9px 14px;border:1px solid #4c545b;border-radius:8px;background:#191d22;color:#fff;font:650 15px/1.3 system-ui;cursor:pointer}\n.p696 nav button{border-color:transparent;background:transparent;white-space:nowrap;color:#b2babc}\n.p696 nav button[aria-current=page]{color:#fff;border-bottom:3px solid var(--orange);border-radius:0}\n.p696-btn.primary,.p696-entry .primary{background:#d6ff41;border-color:#d6ff41;color:#141a0c}\n.p696[data-eingabe=tastatur] :focus-visible,.p696-sheet :focus-visible{outline:3px solid #c4a4ff;outline-offset:3px}\n/* Ohne Tastatur kein Rahmen: Das iPhone zeigte ihn nach jedem Tipp, wenn die App den Fokus selbst setzt (Lukas, 23.12.2026). data-eingabe setzt ui.js. */\n.p696:focus-visible,.p696:not([data-eingabe=tastatur]) :focus-visible,.p696:not([data-eingabe=tastatur]) :focus-visible+span,.p696:not([data-eingabe=tastatur]) label:has(:focus-visible){outline:none!important}\n.p696-btn:disabled{opacity:.68}\n.p696 h2,.p696 h3,.p696-item h3,.p696-sheet h3,.p696-entry h3{margin:.25em 0 .45em;line-height:1.04;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.01em;color:inherit}\n.p696 h2{font-size:clamp(34px,8vw,66px)}.p696 h3,.p696-sheet h3{font-size:clamp(24px,5vw,36px)}.p696 p,.p696-sheet p{color:var(--mute);margin:.55em 0 .9em}\n.p696-hero{position:relative;isolation:isolate;overflow:hidden;padding:clamp(20px,5vw,44px);background:#0b1c34;border-radius:12px;border-left:5px solid var(--orange)}\n.p696-hero::before,.p696-entry::before{content:\"\";position:absolute;inset:0;z-index:-1;background:center 64%/cover url('project696/media/winterstart.webp');opacity:.24}\n.p696-hero.gold{border-color:#ddf787}.p696-total,.p696-instrument strong{font:400 clamp(70px,16vw,126px)/1 Anton,Impact,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums}.p696-total small{font:700 .23em/1 system-ui;color:var(--orange)}\n.p696 progress{appearance:none;display:block;width:100%;height:8px;border:0;background:#414b41;border-radius:4px;overflow:hidden;margin:12px 0}.p696 progress::-webkit-progress-bar{background:#414b41}.p696 progress::-webkit-progress-value{background:var(--orange);transition:width .5s ease}.p696 progress::-moz-progress-bar{background:var(--orange)}\n.p696-between,.p696-row,.p696-actions,.p696-entry{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.p696-between,.p696-entry{justify-content:space-between}.p696-actions{margin:12px 0}.p696-between span,.p696-stat span{font-size:14px;color:var(--mute)}\n.p696-stats,.p696-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:12px 0}.p696-stat{padding:10px 0;border-top:1px solid var(--line);display:grid}.p696-stat b{font:400 32px/1.3 Anton,Impact,sans-serif}\n.p696-block{border-top:1px solid var(--line);padding:18px 0;margin-top:8px}.p696-marks,.p696-heat{display:flex;flex-wrap:wrap;gap:5px}.p696-marks span,.p696-chip{display:inline-block;padding:6px 9px;border:1px solid var(--line);border-radius:4px;font-size:13px}.p696-marks .on{background:#395538;color:#fff}\n.p696-heat span{width:15px;height:15px;border:1px solid #4d5b70;border-radius:3px}.heat1{background:#3363a0}.heat2{background:#5e9be6}.heat3{background:#d6ff41}\n.p696 label,.p696-sheet label{display:grid;gap:5px;margin:10px 0;color:#e7eae3;font-size:15px}.p696 input:not([type=checkbox]),.p696 select,.p696-sheet select,.p696-sheet input{width:100%;min-height:44px;color:#fff;background:#171b20;border:1px solid #4c545b;padding:9px 12px;border-radius:6px;font:inherit}\n.p696 .p696-check{display:flex;align-items:center;gap:12px;min-height:44px}.p696-check input{width:21px;height:21px;accent-color:#d6ff41}\n.p696 .p696-btn,.p696-sheet .p696-btn{margin:2px}.p696 details{border-bottom:1px solid var(--line);padding:6px 0}.p696 summary{min-height:44px;padding:10px 0;cursor:pointer}.p696 #p696note:empty{display:none}.p696 #p696note:not(:empty){padding:12px;background:#273020;border-radius:6px}\n.p696-ranks{list-style:decimal inside;padding:0}.p696-ranks li{border-bottom:1px solid var(--line);padding:8px 0}.p696-avatar{width:38px;height:38px;display:inline-grid;place-items:center;vertical-align:middle;object-fit:cover;border-radius:50%;background:#373141;color:#fff;margin-right:8px;font-style:normal}.p696-ranks b{float:right}\n.p696-instrument{padding:22px;background:#191d22;border-left:4px solid var(--orange)}.p696 svg,.p696-sheet svg{max-width:100%}.p696-instrument svg,.p696-sheet svg{display:block;width:100%;max-height:150px}.p696-instrument path,.p696-sheet svg:not(.p696sp-trikot) path{fill:none;stroke:#d6ff41;stroke-width:2}\n.p696-item,.p696-medal{position:relative;background:#192124;border:1px solid #3b4346;border-radius:10px;padding:14px;min-width:0}.p696-item h3,.p696-medal h4{font-size:19px;margin:7px 0}.p696-item p,.p696-medal p{font-size:14px}.p696-medal:not(.earned){background:#15191d}.p696-item.Gold,.p696-medal.earned{border-color:#b89a56}.p696-token{width:60px;height:54px;clip-path:polygon(50% 0,95% 22%,95% 75%,50% 100%,5% 75%,5% 22%);display:grid;place-items:center;color:#142031;background:#d39767;font:700 22px/1 system-ui}.Silber .p696-token{background:#c2d1df}.Gold .p696-token{background:#ecd38f}\n.p696-sheet{width:min(440px,94vw);padding:22px}.p696-reveal{display:grid;place-items:center;min-height:100px;border:1px solid #887199;color:#d9b8ed;font:bold 24px/1.2 system-ui}\n.p696-entry{position:relative;isolation:isolate;overflow:hidden;border-left:4px solid #d6ff41!important;background:#161c1d;color:white!important}.p696-entry h3{color:white;font-size:30px}\n@media(max-width:500px){.p696{width:100%;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:env(safe-area-inset-top) 16px max(26px,env(safe-area-inset-bottom));border:0;border-radius:0}.p696-sheet{max-height:82dvh}.p696-stats{grid-template-columns:1fr 1fr}.p696 nav{margin-right:-12px}.p696-total{font-size:72px}}\n@media(prefers-reduced-motion:no-preference){.p696-hero,.p696-item,.p696-medal.earned{animation:p696in .24s ease-out both}.p696-reveal{animation:p696reveal .42s ease-out}.p696 button:active{transform:translateY(1px)}@keyframes p696in{from{opacity:.55;transform:translateY(4px)}}@keyframes p696reveal{from{transform:scale(.94);opacity:.2}}}\n@media(prefers-reduced-motion:reduce){.p696 *,.p696-sheet *{animation:none!important;transition:none!important}}\n.p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--orange:#d6ff41;--line:#353b40;box-shadow:0 24px 100px rgb(1 5 15 / .5);overscroll-behavior:contain}\n.p696 header{background:var(--ink)}.p696 header button{font-size:23px}\n.p696 nav{position:sticky;top:0;z-index:2;background:var(--ink);border-bottom:1px solid var(--line);margin:0 0 16px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,rgba(8,21,39,.91),rgba(8,21,39,.34)),url('project696/media/winterstart.webp');opacity:1}\n.p696 h2{overflow-wrap:anywhere}.p696 .p696-hero h2,.p696 .p696-player h2{margin-bottom:10px}\n.p696-hero .p696-kicker,.p696-player .p696-kicker{color:#d8e5ce}\n.p696 .p696-stats,.p696-sheet .p696-stats{grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--field)}\n.p696-stat{padding:12px;border:0}.p696-stat span{font-size:13px}\n.p696-state{display:block;color:#d6ff93;font-weight:700}.p696-instrument{background:linear-gradient(118deg,#252d26,#191e20);border-radius:8px}\n.p696-instrument.ready{padding:clamp(16px,5vw,36px)}.p696-instrument.ready p{max-width:48ch}\n.p696 .p696-offline{padding:10px 12px;border:1px solid #977749;border-radius:6px;color:#ffe5bd;background:#2c241d}\n.p696-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.p696-filters label{min-width:0}\n.p696-ranks{list-style:none}.p696-ranks li{display:grid;grid-template-columns:1.75em 38px minmax(0,1fr) auto;gap:8px;align-items:center}.p696-ranks li>span{overflow-wrap:anywhere}.p696-position{color:#c4cbd7;font-variant-numeric:tabular-nums}.p696-ranks .p696-avatar{margin:0}\n.p696-player{background:linear-gradient(115deg,#112941,#172139 72%,#362c2c);border-left:5px solid var(--orange);border-radius:10px;padding:clamp(18px,4vw,36px)}.p696-player>b{color:#ddcaef}\n.p696-showcase,.p696-boxrun,.p696-archive li{display:flex;align-items:center;gap:12px}.p696-showcase{flex-wrap:wrap}.p696-show{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700}.p696-show .p696-emblem{width:38px;height:40px}\n.p696-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:10px 0}.p696-calendar>small{text-align:center;color:#bec5c2}\n.p696-day{min-height:44px;background:#191d22;border:1px solid #33393b;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;border-radius:4px}.p696-day b{font-size:13px;font-weight:500}.p696-day small{font-size:11px;overflow-wrap:anywhere}.p696-day.trained{background:#30432d;border-color:#7b9b66;color:white}\n.p696-splits{margin:10px 0 16px;width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.p696-splits caption{text-align:left;font-weight:bold}.p696-splits td,.p696-splits th{padding:6px 8px;text-align:right;border-bottom:1px solid var(--line)}.p696-splits th:first-child{text-align:left}\n.p696-items{grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr))}\n.p696-item,.p696-medal{background:linear-gradient(140deg,#252b2d,#1b1e23 75%);display:flex;align-items:flex-start;flex-direction:column;gap:4px}\n.p696-item .p696-item-actions{margin-top:auto}.p696-items p{margin:3px 0 7px}.p696-item h3,.p696-medal h4{margin:2px 0;font:700 19px/1.1 Barlow,system-ui,sans-serif;overflow-wrap:anywhere}\n.p696-emblem,.p696-sheet .p696-emblem{--metal:#dfa47c;--metal-light:#ffe2c9;--metal-dark:#72503b;display:block;width:68px;height:68px;flex-shrink:0;max-height:none;filter:drop-shadow(0 3px 2px rgb(0 0 0 / .2))}\n.p696-emblem.tone-Silber{--metal:#a7bbcc;--metal-light:#e4f6ff;--metal-dark:#4e6278}.p696-emblem.tone-Gold{--metal:#e4bb65;--metal-light:#fff2bf;--metal-dark:#816535}.p696-emblem.tone-Elite{--metal:#9baedc;--metal-light:#edeeff;--metal-dark:#4e5381}.p696-emblem.tone-Secret{--metal:#a4a7b3;--metal-light:#e6e9f2;--metal-dark:#555b69}\n.p696-emblem .rim,.p696-sheet .p696-emblem .rim{fill:var(--metal-dark);stroke:var(--metal-light);stroke-width:1.4}.p696-emblem .face,.p696-sheet .p696-emblem .face{fill:#292530;stroke:var(--metal);stroke-width:2}\n.p696-emblem .shine,.p696-sheet .p696-emblem .shine{fill:none;stroke:var(--metal-dark);stroke-width:1.3}.p696-emblem .symbol,.p696-sheet .p696-emblem .symbol{fill:none;stroke:var(--metal-light);stroke-linecap:round;stroke-linejoin:round;stroke-width:2.6}\n.p696-boxrun{padding:16px;border:1px solid #63536b;border-radius:10px;background:linear-gradient(100deg,#302a36,#202026)}.p696-boxrun>div{flex:1}\n.p696-reveal{padding:18px;border-radius:8px;gap:6px}.p696-sheet .p696-reveal .p696-emblem{width:92px;height:92px}\n.p696-archive{list-style:none;padding:0}.p696-archive li{padding:5px 0}.p696-archive .p696-emblem{width:38px;height:38px}.p696-mission h4{margin:10px 0 2px}\n.p696 fieldset{margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:6px}.p696-actions{align-items:stretch}\n.p696-sheet label:has(input[type=checkbox]){display:flex;align-items:center;gap:10px;min-height:44px}.p696-sheet input[type=checkbox]{width:21px;height:21px;min-height:0;flex-shrink:0}\n@media(max-width:500px){.p696 nav{margin-right:0}.p696 .p696-stats{grid-template-columns:1fr 1fr}.p696 .p696-total{font-size:clamp(54px,17vw,80px)}.p696-day{min-height:38px}.p696-calendar small{font-size:11px}.p696-sheet{padding:16px}.p696-hero{padding:18px}.p696-hero h2{font-size:clamp(32px,9vw,44px)}}\n@media(max-width:360px){.p696{padding-right:10px;padding-left:10px}.p696-filters{gap:0 6px}.p696-filters select{padding:6px}.p696-ranks li{gap:4px}}\n.p696 nav button{flex:0 0 auto}.p696 nav{scroll-padding-inline:6px}\n.p696-result{padding:16px;border:1px solid #6d8767;border-left:4px solid #9cc9bb;border-radius:8px;margin:12px 0;background:#142b36}\n.p696-events{list-style:none;padding:0}.p696-events li{display:grid;gap:3px;padding:10px 0;border-bottom:1px solid var(--line)}.p696-events li span{color:#b6bfc0;font-size:13px}\n.p696-equipped{display:grid;gap:8px}.p696-equipped article{display:flex;align-items:center;gap:12px;padding:12px;background:#252e29;border:1px solid #688578;border-left:4px solid #a2cfac;border-radius:8px}.p696-equipped .p696-emblem{width:50px;height:50px}\n.p696-ledger{display:grid;grid-template-columns:1fr auto;gap:4px 12px}.p696-ledger dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}\n.p696-reward{margin:14px 0;padding:16px;border:1px solid #4c545b;border-left:4px solid #8ba16f;border-radius:10px;background:linear-gradient(112deg,#252c29,#1c2021);overflow:hidden}.p696-reward small{font-weight:700;color:#c8d1c7;letter-spacing:.06em}.p696-reward h3{margin:.16em 0}.p696-reward.near{border-left-color:#dfa168}.p696-reward.unlocked{border-color:#bfa16b;background:linear-gradient(112deg,#353722,#202526 65%)}.p696-reward .p696-emblem{width:53px;height:53px}\n.p696-reward-picture{width:100%;height:auto;max-height:230px;object-fit:contain;background:#101b28;border-radius:6px;margin-bottom:12px}.p696-hall{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px;margin:12px 0}.p696-hall dt{color:#c2cac5}.p696-hall dd{margin:0;font-weight:650;overflow-wrap:anywhere}\n.p696-sheet textarea{width:100%;padding:10px;resize:vertical;min-height:78px;border:1px solid #4c545b;border-radius:6px;background:#171b20;color:white;font:inherit}\n@media(prefers-reduced-motion:no-preference){.p696-reward.unlocked .p696-emblem{animation:p696unlock .44s ease-out}@keyframes p696unlock{from{transform:scale(.82) rotate(-8deg);opacity:.5}to{transform:none;opacity:1}}}\n\n/* Die Leiste bleibt beim Blättern erreichbar, auch im Browserdialog der Vereins-App. */\ndialog.p696[open]{display:flex;flex-direction:column;width:min(790px,96vw);height:min(900px,92dvh);max-height:92dvh;padding:0;overflow:hidden}\n.p696>header{flex:none;padding:7px clamp(14px,4vw,30px);gap:8px;background:#0e1014}\n.p696 header .p696-brand{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;color:#f3f5ef;font:800 16px/1 InterV,system-ui,sans-serif;letter-spacing:-.055em}\n.p696-brand i{display:block;width:23px;height:17px;transform:skewX(-18deg);background:repeating-linear-gradient(90deg,#d6ff41 0 5px,transparent 5px 8px)}\n.p696-tools{display:flex;align-items:center;gap:4px}.p696 .p696-tools button{border:0;background:transparent;color:#bdc5c6;font:650 13px/1.1 InterV,system-ui,sans-serif;padding:7px;min-width:0}\n.p696 .p696-tools button[aria-current=page]{color:#d6ff41}.p696 .p696-tools .p696-close{min-width:44px;font:400 27px/1 system-ui}\n.p696-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:18px clamp(16px,4vw,32px) 25px}\n.p696-body form{margin:0}.p696 #p696note:not(:empty){flex:none;margin:0;padding:9px 18px;border-radius:0;color:#e5efdc;border-left:3px solid #d6ff41}\n.p696>nav{display:flex;flex:none;position:static;overflow:visible;margin:0;padding:4px 8px max(5px,env(safe-area-inset-bottom));border:0;border-top:1px solid var(--line);background:#13161a}\n.p696>nav button{flex:1;min-width:0;display:grid;justify-items:center;align-content:center;gap:3px;color:#aeb8bb;border:0;border-radius:4px;padding:4px 2px;min-height:51px;font:650 13px/1.2 InterV,system-ui,sans-serif}\n.p696>nav button[aria-current=page]{color:#d6ff41;border:0;background:#20261c;border-radius:6px}\n.p696 .p696-icon{display:inline-block;width:21px;height:21px;max-height:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}\n.p696>nav button[aria-current=page] svg{stroke-width:2.1}\n.p696 h2,.p696 h3,.p696-sheet h3{font-family:InterV,system-ui,sans-serif;font-weight:720;letter-spacing:-.05em}\n.p696 h2{font-size:clamp(34px,6.5vw,54px)}.p696 h3,.p696-sheet h3{font-size:clamp(21px,4vw,27px)}\n.p696 h4{font-family:InterV,system-ui,sans-serif}.p696-kicker,.p696-level small,.p696-gear small{text-transform:uppercase;letter-spacing:.1em;font-size:12px}\n.p696 .p696-btn,.p696-sheet .p696-btn{font-family:InterV,system-ui,sans-serif;font-weight:670}\n.p696-hero{display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(275px,37vh,390px);background:#181d21;border:1px solid #424b40;border-radius:12px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,#090e17c9,#0c101b14 82%),linear-gradient(0deg,#080d12ce,transparent 65%),url('project696/media/winterstart.webp');background-position:center,center,60% 19%}\n.p696 .p696-hero h2{margin:4px 0 14px;font-size:clamp(28px,5vw,44px);color:#fff}.p696-hero .p696-kicker{color:#ebf3e8}\n.p696 .p696-total{font-size:clamp(62px,13vw,106px);line-height:1;letter-spacing:-.045em;transform:skew(-4deg);transform-origin:left center;color:#f5f8ee}\n.p696 .p696-hero p,.p696 .p696-hero span{color:#e1e9e3}.p696-hero .p696-between{font-size:13px}.p696-entry h3{position:relative}\n.p696-entry::before{background-position:center,center,60% 25%}.p696 .p696-result{position:relative;isolation:isolate;border:1px solid #414a3e;border-radius:12px;margin:12px 0;padding:clamp(20px,4vw,32px);background:linear-gradient(90deg,#0d1218d9,#151d2033),url('project696/media/ziel.webp') 62% 40%/cover}\n.p696-result h3{font:400 clamp(44px,9vw,66px)/1 Anton,Impact,sans-serif!important;color:#fff}.p696 .p696-result p{color:#e2e8de}.p696-result .p696-kicker{color:#d6ff93}\n.p696-level{display:grid;grid-template-columns:58px minmax(0,1fr);align-items:center;gap:14px;border:1px solid #4d4358;border-radius:12px;background:linear-gradient(115deg,#302739,#191b21 80%);padding:17px;margin:16px 0}\n.p696-level>div>small{font-weight:700;color:#d9c3f1}.p696-level h3{margin:2px 0;font-size:23px}.p696-level span{font-size:14px;color:#cec4d7}\n.p696-level-number{clip-path:polygon(50% 0,95% 22%,95% 76%,50% 100%,5% 76%,5% 22%);display:grid;place-items:center;min-height:63px;background:linear-gradient(135deg,#edd7ff,#6d537f 53%,#bc9ccf);color:#19141e;font:400 31px/1 Anton,Impact,sans-serif}\n.p696 .p696-level progress,.p696 .p696-week-goal progress{height:5px;margin:8px 0;background:#423b4b}\n.p696 .p696-level progress::-webkit-progress-value,.p696 .p696-week-goal progress::-webkit-progress-value{background:#c4a4ff}.p696 .p696-level progress::-moz-progress-bar,.p696 .p696-week-goal progress::-moz-progress-bar{background:#c4a4ff}\n.p696-club-mission>div{margin:19px 0 9px}.p696-club-mission h3{margin:0}.p696-week-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:10px}\n.p696-week-goal,.p696-week-item,.p696-start-card{background:var(--field);border:1px solid #3c4248;border-radius:11px;padding:16px}.p696-week-goal.achieved{border-color:#687e50}\n.p696-week-goal .p696-between{gap:4px;align-items:baseline}.p696-week-goal .p696-between b{font-size:17px}.p696-week-goal small{color:#d1b3f2}.p696-week-goal p{font-size:14px;margin:7px 0}\n.p696-gear,.p696-week-item{display:flex;align-items:center;gap:12px}.p696-gear{margin:13px 0 8px}.p696-gear small,.p696-gear b{display:block}\n.p696-gear-art{display:grid;place-items:center;flex:none;width:42px;height:44px;color:var(--metal);border:1px solid var(--metal);background:#19191f;border-radius:10px}\n.p696-week-item{margin:8px 0;align-items:flex-start}.p696-week-item small{font-size:13px;color:var(--mute)}.p696-week-item h4{margin:3px 0;font-size:18px}.p696-week-item p{margin:4px 0 8px}\n.p696-week-goal .p696-btn,.p696-week-item .p696-btn{margin:2px 0;color:#eff4e7;background:transparent}.p696-week-item .p696-btn[aria-pressed=true]{border-color:#a1bb70;color:#deefa9}\n.p696-text-action{display:block;width:100%;margin:8px 0 -7px;padding:8px 0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;color:#dcc3f4;text-align:left;min-height:44px;font:650 14px/1.3 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-text-action[aria-pressed=true]{color:#d6ff41}\n.p696-week-chart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.p696-week-chart>div{height:81px;display:grid;grid-template-rows:20px 43px 18px;justify-items:center;align-items:end;line-height:1}\n.p696-week-chart b,.p696-week-chart span{font-size:12px}.p696-week-chart small{font-size:11px}.p696-week-chart i{display:block;width:min(25px,80%);background:var(--orange);border-radius:3px 3px 0 0}.p696-week-chart span{color:var(--mute)}\n.p696-source{display:flex;gap:4px;background:#1a1e23;border-radius:9px;padding:4px;margin:14px 0}\n.p696-source button{flex:1;min-width:0;min-height:44px;border:0;border-radius:7px;background:transparent;color:#c6cace;font:650 15px/1.2 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-source button[aria-pressed=true]{background:#394536;color:#f4ffde}.p696-start-card small{display:block;color:var(--mute);font-size:14px}\n.p696 #p696fix:not(:empty){margin:10px 0;color:#deefc2;font-weight:600}.p696-map-frame:not(:empty){overflow:hidden;margin:12px 0;border:1px solid #37453e;border-radius:8px}\n.p696 .p696-player{background:linear-gradient(110deg,#292631,#1b1e23);border-color:#ac8ac2}\n@media(max-width:600px){\n  dialog.p696[open]{width:100%;height:100dvh;max-height:100dvh;max-width:100%;border:0;border-radius:0;margin:0}\n  .p696>header{padding-top:max(5px,env(safe-area-inset-top))}.p696-body{scrollbar-gutter:auto}\n}\n@media(max-width:370px){.p696>header{padding-inline:10px}.p696 header .p696-brand{font-size:14px;gap:6px}.p696-brand i{width:17px}.p696 .p696-tools button{padding-inline:4px}.p696-week-chart small{display:none}}\n\n.p696-map-credit{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:0 6px;padding:0 8px;font:12px/1.35 system-ui}\n.p696-map-credit a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 4px;color:inherit;text-decoration:underline}\n\n/* Die Winterrunde auf der Spielerstartseite. */\n#p696entry{overflow:hidden;isolation:isolate;min-height:145px;box-sizing:border-box;padding:clamp(20px,4vw,36px);gap:16px 24px;color:#f8faf5;background:#101914 url('project696/media/winterstart.webp') center 55%/cover!important}\n#p696entry::before{background:#07110d;opacity:.72}\n#p696entry::after{content:\"\";position:absolute;left:0;bottom:0;width:38%;height:3px;background:#d6ff41;transform-origin:left}\n#p696entry small{color:#d6ff41;text-transform:uppercase}\n#p696entry h3{font-size:clamp(2rem,7vw,3rem);margin:.14em 0;overflow-wrap:anywhere}\n#p696entry p{margin:0;color:#e5e9e3}\n#p696entry button{min-height:48px;min-width:48px}\n#p696entry button:focus-visible{outline:3px solid white;outline-offset:4px}\n@media(prefers-reduced-motion:no-preference){#p696entry::after{animation:p696-einlauf .75s ease-out both}@keyframes p696-einlauf{from{transform:scaleX(0)}to{transform:scaleX(1)}}}\n/* Nachtblau am Start. Die freigeschaltete Etappe setzt den Farbakzent. */\n.p696[data-laufstufe],#p696entry[data-laufstufe]{--laufakzent:#79d9ff;--lauffeld:#0b253b;--orange:var(--laufakzent)}\n.p696[data-laufstufe=\"2\"],#p696entry[data-laufstufe=\"2\"]{--laufakzent:#ffae8b;--lauffeld:#342036}\n.p696[data-laufstufe=\"3\"],#p696entry[data-laufstufe=\"3\"]{--laufakzent:#ffdc81;--lauffeld:#193333}\n#p696entry[data-laufstufe]{border-left-color:var(--laufakzent)!important;box-shadow:inset 0 0 0 200vmax rgb(4 17 34 / .69)!important;cursor:pointer}\n#p696entry[data-laufstufe] h3{margin:.25rem 0 .45rem!important;font:750 clamp(22px,6.6vw,36px)/1.07 InterV,system-ui,sans-serif!important;letter-spacing:-.04em;color:#ffffff!important}\n#p696entry[data-laufstufe] .p696-teamzahl p{color:#f1f6fc!important;font:500 14px/1.35 InterV,system-ui,sans-serif!important}\n#p696entry[data-laufstufe] .p696-total{color:#fff!important;font:750 clamp(42px,11vw,70px)/1 InterV,system-ui,sans-serif!important;letter-spacing:-.05em}\n#p696entry[data-laufstufe] .p696-total small{font:650 .36em/1 InterV,system-ui,sans-serif;letter-spacing:normal}\n#p696entry .p696-entry-social:not(:empty){border-top:1px solid #6c8499;padding-top:12px;cursor:default}\n#p696entry[data-laufstufe]::before{display:none}\n#p696entry[data-laufstufe]::after,.p696[data-laufstufe] .p696-brand i{background:var(--laufakzent)}\n.p696[data-laufstufe] .p696-brand i{clip-path:polygon(15% 0,38% 0,23% 100%,0 100%,15% 0,50% 0,73% 0,58% 100%,35% 100%,50% 0,84% 0,100% 0,85% 100%,69% 100%,84% 0)}\n.p696[data-laufstufe] .p696-hero{background:var(--lauffeld);border-color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-hero::before{background:center 45%/cover url('project696/media/winterstart.webp');opacity:.29}\n#p696entry[data-laufstufe] small,.p696[data-laufstufe] .p696-total small,.p696[data-laufstufe] .p696-etappe{color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-btn.primary,#p696entry[data-laufstufe] .primary{color:#111922;background:var(--laufakzent);border-color:var(--laufakzent)}\n.p696-teamzahl{font-variant-numeric:tabular-nums}\n.p696-teamzahl .p696-etappe{display:block;font:700 13px/1.5 system-ui;letter-spacing:.08em;text-transform:uppercase}\n#p696entry .p696-entry-content{flex:1 1 16rem;min-width:0}\n#p696entry .p696-total{font-size:clamp(2.4rem,10vw,4.2rem);line-height:1.04}\n#p696entry .p696-total small{font-size:.35em;letter-spacing:normal;text-transform:none}\n#p696entry .p696-teamzahl>small:last-child,#p696entry .p696-teamzahl>small.p696-proz,.p696-frist{font-size:13px}\n.p696-teamzahl progress{display:block;appearance:none;width:100%;height:6px;border:0;border-radius:4px;overflow:hidden;margin:9px 0 4px;background:#42536a;accent-color:var(--laufakzent)}\n.p696-teamzahl progress::-webkit-progress-bar{background:#42536a}\n.p696-teamzahl progress::-webkit-progress-value{background:var(--laufakzent)}\n.p696-teamzahl progress::-moz-progress-bar{background:var(--laufakzent)}\n\n.p696-entry-social{flex-basis:100%;min-width:0}.p696-entry-social:empty{display:none}\n.p696[data-laufstufe]>nav button[aria-current=page]{background:var(--lauffeld);color:var(--laufakzent)}\n\n.p696 .p696-runshot{position:relative;display:grid;place-items:center;isolation:isolate;margin:.8rem 0 1rem;overflow:hidden;border-radius:.9rem;background:#111720}\n.p696 .p696-runshot img{display:block;width:100%;height:auto;max-height:34rem;object-fit:contain}\n.p696 .p696-runshot figcaption{position:absolute;inset:auto auto .65rem .65rem;max-width:calc(100% - 1.3rem);padding:.5rem .75rem;display:flex;align-items:baseline;gap:.65rem;flex-wrap:wrap;color:white;border-radius:.45rem;background:rgba(9,17,26,.88)}\n.p696 .p696-runshot figcaption b{font-size:clamp(1.65rem,6vw,2.4rem);line-height:1;letter-spacing:-.04em}\n.p696 .p696-runshot figcaption span{font-size:.875rem}\n.p696 .p696-fotofelder{margin:.8rem 0;border:0;padding:0;min-width:0}\n.p696 .p696-fotowahl{padding:.45rem 0}\n.p696 .p696-fotowahl input{max-width:100%;min-width:0}\n.p696 .p696-fotoaktionen{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;margin:.6rem 0}\n\n.p696-gem{color:inherit}.p696-gem h3{margin:0 0 8px}.p696-gem ul{list-style:none;padding:0;margin:0}\n.p696-gem li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}\n.p696-gem li small,.p696-best small,.p696-best span{display:block}.p696-gem small{font-size:.82rem}\n.p696-besten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr));gap:12px;margin:12px 0}\n.p696-best b{display:block;overflow-wrap:anywhere;font-weight:700}.p696-jubel{font-size:.85rem}\n.p696-gem [data-gem-info]:empty,.p696-gemadmin [data-gem-info]:empty{display:none}\n\n#p696entry .p696-entry-social{font-family:InterV,system-ui,sans-serif}\n#p696entry .p696-entry-social p,#p696entry .p696-entry-social li{color:#eef6fa!important}\n#p696entry .p696-entry-social h3{margin:0 0 .4rem!important;font-size:clamp(18px,4vw,24px)!important}\n#p696entry .p696-entry-social .p696-block{margin:0;padding:4px 0}\n\n#p696entry .p696-besten{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;font:500 14px/1.35 InterV,system-ui,sans-serif}\n#p696entry .p696-best small{font:600 12px/1.35 InterV,system-ui,sans-serif;text-transform:none;letter-spacing:0}\n#p696entry .p696-best b{margin:.25rem 0 .1rem}\n#p696entry .p696-best span{font-variant-numeric:tabular-nums;color:#e3edf6}\n@media(max-width:350px){#p696entry .p696-besten{grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr))}}\n\n.p696-setup{margin:0 0 14px}\n.p696-setup-list{list-style:none;padding:0;margin:6px 0 12px;counter-reset:schritt}\n.p696-setup-list li{display:flex;align-items:flex-start;gap:12px;padding:10px 0;counter-increment:schritt}\n.p696-setup-list li+li{border-top:1px solid var(--line)}\n.p696-setup-list li::before{content:counter(schritt);flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid var(--orange);color:var(--orange);font-weight:750}\n.p696-setup-list li>div{min-width:0}\n.p696-setup-list b small{display:inline;margin-left:4px;font-weight:400}\n.p696 .p696-setup-list p,.p696 .p696-displayhinweis{font-size:14px;line-height:1.4;margin:3px 0 7px}\n.p696-setup [role=status]:empty{display:none}\n.p696-setup .p696-setup-toggle{display:block;min-height:44px;padding:7px 0;background:none;color:var(--mute);border:0;text-decoration:underline;font:inherit;cursor:pointer}\n\n/* 0.99.293 Mannschaftsduell und Wochenserie */\n.p696-duell{margin:12px 0 2px}\n.p696-duell-kopf,.p696-duell-zahlen{display:flex;justify-content:space-between;gap:8px;font:600 13px/1.4 system-ui}\n.p696-duell-kopf b{font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.75}\n.p696-duell-balken{height:8px;border-radius:4px;background:#e8741f;overflow:hidden;margin:5px 0}\n.p696-duell-balken i{display:block;height:100%;background:var(--laufakzent,#2f8bef)}\n.p696-duell-zahlen{font-weight:500;opacity:.85}\n.p696-duell-vorn{display:block;margin-top:2px;font-size:13px}\n.p696-serie{margin-top:12px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.07)}\n.p696-serie b{font:700 15px/1.3 system-ui}\n.p696-serie .p696-schutz{margin-left:8px;font:600 12px/1 system-ui;padding:3px 7px;border-radius:999px;background:var(--laufakzent,#2f8bef);color:#fff}\n.p696-serie small{display:block;margin-top:4px;font-size:13px;opacity:.85}\n.p696-beleg{display:block;max-width:100%;height:auto;border-radius:10px;margin:10px 0;border:1px solid var(--line)}\n\n/* Spielerstart: Strecke und Ziel zuerst, Rangliste im eigenen Bereich. */\n#p696entry[data-laufstufe]{\n  padding:clamp(16px,3vw,26px);gap:14px 20px;border:0!important;border-radius:20px;\n  background:linear-gradient(100deg,#08172afc 0%,#091727ce 43%,#0b172b36 100%),linear-gradient(0deg,#071525 8%,transparent 80%),url('project696/media/winterstart.webp') center 28%/cover!important;\n  box-shadow:none!important;font-family:InterV,system-ui,sans-serif\n}\n#p696entry[data-laufstufe]::before,#p696entry[data-laufstufe]::after{display:none}\n#p696entry .p696-entry-content{position:relative;max-width:100%}\n#p696entry[data-laufstufe] .p696-entry-content>small{font:750 11px/1.5 InterV,system-ui,sans-serif;letter-spacing:.14em}\n#p696entry[data-laufstufe] .p696-entry-content h3{margin:4px 0 14px!important;font:400 clamp(26px,5vw,39px)/1.12 Anton,Impact,sans-serif!important;letter-spacing:.005em}\n#p696entry .p696-teamzahl .p696-etappe{float:right;margin-top:8px;padding:4px 9px;border-radius:20px;background:#071527db;font-size:11px}\n#p696entry[data-laufstufe] .p696-teamzahl .p696-total{letter-spacing:-.05em;font-size:clamp(36px,8vw,56px)!important;overflow-wrap:anywhere}\n#p696entry .p696-teamzahl progress{height:6px;max-width:100%;margin:12px 0 5px}\n#p696entry .p696-teamzahl .p696-proz{letter-spacing:0;font-size:13px}\n#p696entry[data-laufstufe]>.primary{border-radius:100px;font:750 15px InterV,system-ui,sans-serif;padding-inline:20px}\n#p696entry>.primary:after{content:\"→\";padding-left:12px}\n#p696entry .p696-entry-social{padding:0}\n#p696entry .p696-entry-social[aria-busy=true]:empty{display:block;min-height:110px;border-top:1px solid #ffffff36}\n#p696entry .p696-entry-social[aria-busy=true]:empty:before{content:\"Rangliste wird geladen …\";display:block;padding-top:16px;color:#d4dfeb;font-size:14px}\n#p696entry .p696-entry-social .p696-gem h3{font:650 15px/1.3 InterV,system-ui,sans-serif!important;letter-spacing:0}\n#p696entry .p696-entry-social .p696-gem>small{color:#bacbdc;font:500 12px/1.4 InterV,system-ui,sans-serif;text-transform:none;letter-spacing:0}\n#p696entry .p696-best{min-width:0}\n#p696entry .p696-best small{overflow-wrap:anywhere}\n@media(max-width:540px){#p696entry[data-laufstufe]>.primary{width:100%;display:flex;align-items:center;justify-content:space-between}}\n\n/* Auf schmalen Geräten bleiben die Navigationsziele lesbar. */\ndialog.p696 nav button{font-size:13px!important}\n\n.p696 .rc-plan{background:#1b2221;padding:16px;border:0;border-radius:20px}\n.p696 .rc-plan summary{min-height:44px;font:700 22px/1.35 system-ui;color:#c5ecc2;cursor:pointer}\n.p696 .rc-plan label{min-width:0;display:block;font:600 14px/1.45 system-ui;color:#dae4df;margin:12px 0}\n.p696 .rc-plan input:not([type=checkbox]),.p696 .rc-plan select{display:block;min-width:0;max-width:100%;width:100%;height:48px;color:#fafdfa;background:#2c3635;border:0;border-radius:13px;font:16px system-ui;padding:8px 10px;margin-top:5px}\n.p696 .rc-plan .p696-check{min-height:46px;display:flex;align-items:center;margin:0;gap:12px;cursor:pointer;overflow-wrap:anywhere}\n.p696 .rc-plan .p696-check input{flex:0 0 21px;width:21px;height:21px;accent-color:#b8e3b9}\n.p696 .rc-plan .rc-list{max-height:220px;overflow:auto;overscroll-behavior:contain}\n.p696 .rc-plan [hidden]{display:none}\n.p696 .rc-plan [data-club=teamrun]{background:#c2edb7;color:#162721;min-height:48px;width:100%;border:0;border-radius:20px}\n.p696 .rc-plan [data-club=teamrun]:disabled{opacity:.55}\n.p696 .rc-win{display:flex;align-items:center;gap:14px;margin:12px 0 16px}\n.p696 .rc-win i{flex:0 0 76px;aspect-ratio:1;background:url('./partner/sport-patches.webp') 100% 100% /400% 200% no-repeat;border-radius:14px}\n@media(prefers-reduced-motion:no-preference){.p696 .rc-plan[open]>div,.p696 .rc-win{animation:rc-arrive .25s ease-out}@keyframes rc-arrive{from{opacity:0;transform:translateY(4px)}}}\n.p696-emblem.sportThread,.p696-sheet .p696-emblem.sportThread,.p696-level .p696-level-number.sportRank{\n background-image:url('./partner/sport-patches.webp');background-repeat:no-repeat;background-size:400% 200%;background-color:transparent;border-radius:0;clip-path:none;filter:none;box-shadow:none;aspect-ratio:1;align-self:center\n}\n.p696-emblem.sportThread.clubThread,.p696-sheet .p696-emblem.sportThread.clubThread{background-image:url('./partner/club-patches.webp')}\n.p696-level .p696-level-number.sportRank{background-image:url('./partner/fitinn-raenge.webp');min-height:0;width:100%;height:auto}\n.p696-emblem.sportThread.lockerThread,.p696-sheet .p696-emblem.sportThread.lockerThread{background-image:url('./partner/locker-patches.webp');background-size:400% 400%}\n.p696 .p696-threadGear{display:block;flex:none;position:relative;padding-bottom:5px}\n.p696 .p696-threadGear::after{content:'';position:absolute;inset:auto 10% 0;height:3px;border-radius:4px;background:var(--thread)}\n.p696 .p696-threadRow{display:flex;align-items:center;gap:12px;padding:6px 0;overflow-wrap:anywhere}\n.p696 .p696-events .p696-threadEvent{display:grid;grid-template-columns:46px minmax(0,1fr);gap:3px 12px;text-align:left}\n.p696 .p696-threadEvent>.sportThread{grid-column:1;grid-row:1/3}\n.p696 :is(.p696-threadRow,.p696-threadEvent,.p696-threadGear)>.sportThread{display:block;flex:none;width:46px;height:46px;align-self:center}\n.p696 .p696-threadEvent>:is(b,span){grid-column:2;min-width:0;overflow-wrap:anywhere}\n\n.p696-proz[style]::before{content:'';display:inline-block;width:24px;aspect-ratio:1;vertical-align:middle;margin-right:8px;border-radius:50%;background:conic-gradient(currentColor var(--run-pct),#39464b 0);-webkit-mask:radial-gradient(closest-side,transparent 65%,black 72%)}\n\n.p696 .wrDemo{color:#f4faf8;background:#101718;border-radius:18px;padding:12px;min-width:0;font-variant-numeric:tabular-nums}\n.p696 .wrDemo small,.p696 .wrDemo footer{display:block;color:#b9ccc6;font-size:13px}\n.p696 .wrDemo nav,.p696 .wrChoice{position:static;display:flex;flex-wrap:wrap;gap:4px;padding:0;margin:10px 0;background:none}\n.p696 .wrDemo button{min-height:44px;width:100%;margin:0;padding:10px;border:0;border-radius:13px;background:#c3efbd;color:#102017;font:700 15px/1.2 system-ui}\n.p696 .wrDemo nav button,.p696 .wrChoice button,.p696 .wrDemo footer button{flex:1 1 auto;width:auto;min-width:0;padding:6px;background:#253331;color:#e3ede8;font-size:13px}\n.p696 .wrDemo button[aria-pressed=true]{background:#c3efbd;color:#102017}\n.p696 .wrDemo button:focus-visible{outline:2px solid #ffcf78;outline-offset:2px}\n.p696 .wrDemo footer{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}\n.p696 .wrStage{touch-action:pan-y pinch-zoom;overflow-wrap:anywhere;min-height:280px}\n.p696 .wrStage strong{display:block;color:#ffd082;font:800 clamp(30px,8vw,52px)/1.1 system-ui;letter-spacing:-.04em}\n.p696 .wrStage progress{display:block;width:100%;height:10px;accent-color:#b6edb8}\n.p696 .wrTop,.p696 .wrResult,.p696 .wrPrize{background:radial-gradient(ellipse at 86% 30%,#443824,transparent 68%),#202827;border-radius:16px;padding:18px;display:flow-root;margin:12px 0}\n.p696 .wrDemo .sportThread{display:block;width:clamp(54px,15vw,86px);height:auto;max-width:100%;margin:0 auto}\n.p696 .wrTop i,.p696 .wrResult i{float:right}\n.p696 .wrPrize{text-align:center;padding:26px 8px}\n.p696 .wrGrid,.p696 .wrCards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:center;margin:14px 0}\n.p696 .wrCards{grid-template-columns:repeat(4,minmax(0,1fr))}\n.p696 .wrGrid>div,.p696 .wrCards span{border-radius:14px;background:#202d2c;padding:8px}\n.p696 .wrCards span:not(.wrWon){opacity:.42}\n.p696 .wrCards .wrWon{background:#483921}\n@media(prefers-reduced-motion:no-preference){.p696 .wrPrize i{animation:wrReveal .32s ease-out}@keyframes wrReveal{from{transform:scale(.88);opacity:.35}to{transform:scale(1);opacity:1}}}\n\n.p696 .wrDemo nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;border-radius:13px;background:#253331;padding:2px}\n.p696 .wrDemo nav button{padding:0 1px;font-size:12px;letter-spacing:-.02em}\n.p696 .wrDemo .wrPrize .sportThread{width:clamp(90px,32vw,150px)}\n\n.p696 .rc-plan .rc-list[hidden],.p696 .rc-plan .rc-list label[hidden],.p696 .rc-plan [data-rc-search][hidden]{display:none}\n.p696 .rc-plan [data-rc-search] input{width:100%;min-height:44px;font-size:16px}\n\n.p696 .wrDemo .wrPlace{background:transparent;color:#c3efbd;font-size:14px}\n.p696 .wrDemo .wrGrid button{background:#202d2c;color:#f1f5ef;border:2px solid transparent;display:grid;justify-items:center;gap:4px;padding:8px}\n.p696 .wrDemo .wrGrid button[aria-pressed=true]{border-color:#c3efbd;background:#243d35}\n.p696 .wrRank{padding:0;margin:12px 0;list-style:none;font-variant-numeric:tabular-nums}\n.p696 .wrRank li{display:grid;grid-template-columns:2ch 1fr auto;align-items:center;gap:10px;min-height:46px;padding:0 10px;border-bottom:1px solid #ffffff17;text-align:left}\n.p696 .wrRank li span:last-child{color:#ffd082}\n.p696 .wrRank .wrMe{background:#243d35;border-radius:12px;color:#c3efbd}\n\n.p696 .wrDemo{container-type:inline-size}\n.p696 .wrDemo nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}\n@container (min-width:460px){.p696 .wrDemo nav{grid-template-columns:repeat(6,minmax(0,1fr))}}\n\n.p696 .wrStage>small{display:block;margin:10px 0;line-height:1.45}\n/* 0.99.590 Spielschicht Stufe 1 (spielschicht.js): Anthrazit, Akzent Salbei, Hauptknopf in der Aktionsfarbe (docs/design/CI_ANTHRAZIT.md), Orange nur als Rand */\n.p696sp{--sp-grund:#1b2221;--sp-flaeche:#26312e;--sp-flaeche2:#2e3b37;--sp-text:#f1f5ef;--sp-leise:#bed0c4;--sp-salbei:#bbd9b4}\n.p696-sheet.p696sp{background:var(--sp-grund);color:var(--sp-text);border-color:#34453e}\n.p696sp .p696-btn{background:var(--sp-flaeche2);border-color:#4a5d55;color:var(--sp-text)}\n.p696 .p696sp.p696sp .p696-btn.primary,.p696 .p696sp.p696sp .p696sp-haupt,dialog.p696-sheet.p696sp .p696-btn.p696sp-haupt{background:#c7dfbb;border-color:#c7dfbb;color:#17241e;font-weight:720}\n.p696sp .p696sp-haupt{display:block;width:100%;min-height:52px;margin:18px 0 6px;border-radius:14px;font-size:17px}\n.p696sp .p696sp-haupt:disabled{opacity:.45;cursor:not-allowed}\n.p696sp-kopf{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.p696sp-link{min-height:44px;padding:0 4px;border:0;background:none;color:var(--sp-salbei);text-decoration:none;font:600 15px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696sp-klein{margin:14px 0 6px!important;color:var(--sp-leise)!important;font:700 12px/1.2 InterV,system-ui,sans-serif;letter-spacing:.08em}\n.p696sp-hinweis,.p696sp-fuss{color:var(--sp-leise)!important;font-size:14px}.p696sp-fuss{text-align:center}\n.p696sp-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:var(--sp-flaeche)}\n.p696sp-seg label,.p696sp-chip,.p696sp-wahl label{position:relative}.p696sp-seg label{margin:0!important;display:block!important}\n.p696-sheet .p696sp-seg input,.p696-sheet .p696sp-chip input,.p696-sheet .p696sp-wahl input{position:absolute;left:0;top:0;opacity:0;width:1px!important;height:1px!important;min-height:0!important;padding:0;margin:0;border:0;pointer-events:none}\n.p696sp-seg span{display:grid;place-items:center;min-height:46px;border-radius:11px;color:var(--sp-text);font-weight:680;cursor:pointer}\n.p696sp-seg input:checked+span{background:#c7dfbb;color:#17241e}.p696sp-seg input:focus-visible+span,.p696sp-chip input:focus-visible+span,.p696sp-wahl input:focus-visible+span{outline:3px solid var(--sp-salbei);outline-offset:2px}\n.p696sp-chips{display:flex;flex-wrap:wrap;gap:8px}.p696sp-chip{margin:0!important;display:block!important}\n.p696sp-chip span{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid #4a5d55;border-radius:22px;background:var(--sp-flaeche);cursor:pointer;font-weight:640}\n.p696sp-chip input:checked+span{background:#c7dfbb;border-color:#c7dfbb;color:#17241e}\n.p696sp-drop{position:relative;display:grid!important;place-items:center;min-height:72px;margin:0!important;border:2px dashed #5d7168;border-radius:12px;background:var(--sp-flaeche);font-weight:680;cursor:pointer;text-align:center;padding:8px}\n.p696sp-drop input{position:absolute;inset:0;opacity:0;cursor:pointer;min-height:0!important}\n.p696sp-zwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.p696sp-zwei>*{min-width:0}\n.p696sp input:not([type=checkbox]):not([type=radio]):not([type=file]),.p696sp select,.p696sp textarea{background:var(--sp-flaeche);border-color:#4a5d55;color:var(--sp-text)}\n.p696sp-schnitt{margin:4px 0!important;color:var(--sp-text)!important}\n.p696sp-wahl{display:grid;gap:8px}.p696sp-wahl label{margin:0!important;display:block!important}\n.p696sp-wahl span{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 14px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche);cursor:pointer}\n.p696sp-wahl span::before{content:'';flex:none;width:18px;height:18px;border:2px solid #8fa39a;border-radius:50%}\n.p696sp-wahl input:checked+span{border-color:var(--sp-salbei);background:var(--sp-flaeche2)}.p696sp-wahl input:checked+span::before{background:var(--sp-salbei);box-shadow:inset 0 0 0 3px var(--sp-flaeche2)}\n.p696sp-karte{padding:12px 14px;margin:10px 0;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche);overflow-wrap:anywhere}\n.p696sp-reihe{display:flex;align-items:center;justify-content:space-between;gap:10px}.p696sp-reihe span{color:var(--sp-leise);font-size:14px}\n.p696sp-grundkasten{padding:10px 14px;margin:10px 0;border-left:4px solid var(--sp-salbei);border-radius:10px;background:var(--sp-flaeche)}\n.p696sp-zurueck{list-style:none;padding:0;margin:0;display:grid;gap:8px}.p696sp-zurueck li{padding:10px 14px;border-radius:10px;background:var(--sp-flaeche)}.p696sp-zurueck li::before{content:'× ';font-weight:800}\n.p696sp-zahlen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}\n.p696sp-zahlen div{display:grid;justify-items:center;padding:10px 4px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche)}.p696sp-zahlen b{font:800 24px/1.2 InterV,system-ui,sans-serif}.p696sp-zahlen span{font-size:13px;color:var(--sp-leise)}\n.p696sp-zahlen .warm{border-color:#FF8731}\n.p696sp-liste{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}.p696sp-liste>li{padding:12px 14px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche);overflow-wrap:anywhere}\n.p696sp-liste span{color:var(--sp-leise);font-size:13px}.p696sp-eintrag{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.p696sp-eintrag.weg>div:first-child{opacity:.75}\n.p696sp-knoepfe{display:flex;flex-direction:column;gap:6px;flex:none}\n.p696sp-pruef.gemeldet{border-color:#FF8731}.p696sp-pruefkopf{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}\n.p696sp .p696sp-streichen{border-color:#FF8731;color:#ffb27a;background:transparent}\n.p696sp-grund{color:var(--sp-text)!important;font-size:14px!important;margin:6px 0!important}\n.p696sp-marke{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px!important;border:1px solid #4a5d55;color:var(--sp-leise)}.p696sp-marke.ok{border-color:var(--sp-salbei);color:var(--sp-salbei)}.p696sp-marke.weg{border-color:#FF8731;color:#ffb27a}\n.p696sp-bild{display:block;max-width:100%;max-height:70dvh;margin:8px auto;border-radius:10px}\n@media(max-width:360px){.p696sp-zahlen b{font-size:20px}.p696sp-eintrag{flex-direction:column}.p696sp-knoepfe{flex-direction:row;flex-wrap:wrap}}\n/* 0.99.600 Spielschicht Stufe 2: Start, Packs, Gold, Tabelle, Verlauf mit Daumen, Regeln. Gold ist die Farbe des Golds, nicht des Knopfs. */\n.p696sp{--sp-gold:#e6c15a}\n.p696sp-kopfzeile{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.p696sp-kopfzeile h3{margin-top:0!important}\n.p696sp-goldkarte{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;margin:10px 0;border:1px solid #34453e;border-radius:14px;background:var(--sp-flaeche)}\n.p696sp-goldkarte .p696sp-klein{margin-top:0!important}.p696sp-goldkarte span{display:block;color:var(--sp-leise);font-size:14px}\n.p696sp-gold{display:block;font:800 clamp(46px,13vw,64px)/1 Heim,'Barlow Condensed',Impact,'Arial Narrow',sans-serif;color:var(--sp-gold);font-variant-numeric:tabular-nums}\n.p696sp-platz{display:grid;justify-items:center;min-width:72px;padding:8px 10px;border:1px solid #4a5d55;border-radius:12px;background:var(--sp-flaeche2)}.p696sp-platz span{font:700 11px/1 InterV,system-ui,sans-serif;letter-spacing:.08em;color:var(--sp-leise)}.p696sp-platz b{font:800 34px/1.1 Heim,'Barlow Condensed',Impact,sans-serif}\n.p696sp .p696sp-gross-knopf{font-size:19px;min-height:60px}\n.p696sp-slots{display:flex;gap:5px}.p696sp-slot{width:18px;height:24px;border-radius:3px;background:var(--garn,#4a5d55)}.p696sp-slot.leer{background:transparent;border:2px dashed #5d7168}\n.p696sp-balken{display:grid;grid-auto-flow:column;gap:5px;margin:8px 0}.p696sp-balken i{height:8px;border-radius:4px;background:#34453e}.p696sp-balken i.voll{background:var(--sp-salbei)}\n.p696sp-chips2{display:flex;flex-wrap:wrap;gap:6px}.p696sp-chips2 span{padding:4px 10px;border-radius:12px;background:var(--sp-flaeche2);font-size:13px;color:var(--sp-text)}\n.p696sp-stempel{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:8px 0}\n.p696sp-stempel span{display:grid;place-items:center;aspect-ratio:1;border:1px dashed #5d7168;border-radius:50%;font:700 12px/1 InterV,system-ui,sans-serif;color:var(--sp-leise)}\n.p696sp-stempel span.voll{border:0;background:var(--sp-salbei);color:#17241e}.p696sp-stempel span.bonus:not(.voll){border:2px solid var(--garn);color:var(--garn)}\n.p696sp-mauern{list-style:none;padding:0;margin:8px 0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}\n.p696sp-mauern li{display:grid;justify-items:center;gap:2px;padding:8px 2px;border:1px solid #34453e;border-radius:10px;background:var(--sp-flaeche2);min-width:0}\n.p696sp-mauern b{font:800 18px/1 Heim,'Barlow Condensed',Impact,sans-serif}.p696sp-mauern span{font:700 9px/1.1 InterV,system-ui,sans-serif;letter-spacing:.04em;color:var(--sp-leise);text-align:center}\n.p696sp-mauern li.ok{border-color:var(--sp-gold)}.p696sp-mauern li.ok span{color:var(--sp-gold)}\n.p696sp-offen{display:grid;gap:8px}\n.p696sp-packknopf{display:flex;align-items:center;gap:12px;min-height:60px;padding:6px 12px;border:1px solid #4a5d55;border-radius:12px;background:var(--sp-flaeche2);color:var(--sp-text);text-align:left;font:inherit;cursor:pointer}\n.p696sp-packknopf span{color:var(--sp-leise);font-size:14px}.p696sp-packknopf b{color:var(--sp-text)}\n.p696 svg.p696sp-pack,.p696-sheet svg.p696sp-pack{display:block;flex:none;width:30px;height:40px;max-height:none}.p696 .p696sp-pack.gross,.p696-sheet .p696sp-pack.gross{width:min(52vw,200px);height:auto;margin:14px auto}\n.p696sp-pack .t1{font:700 9px/1 InterV,system-ui,sans-serif;letter-spacing:.06em;fill:#17241e}.p696sp-pack .t2{font:800 22px/1 Heim,'Barlow Condensed',Impact,sans-serif;fill:#17241e}\n.p696sp-pause{border-color:var(--sp-salbei)}\n.p696sp-mitte{text-align:center}.p696sp-mitte span{color:var(--sp-leise);font-size:14px}\n.p696sp-gross{font-size:19px!important;font-weight:700;color:var(--sp-text)!important}\n.p696sp-zurueck.plus li::before{content:'✓ ';color:var(--sp-salbei)}\n.p696sp-packblatt{min-height:min(620px,92dvh)}\n.p696sp-schritt.rein{animation:p696sp-rein .32s ease-out both}\n.p696sp-schritt.show .p696sp-plus{animation:p696sp-auf .6s cubic-bezier(.2,1.4,.4,1) both}\n@keyframes p696sp-rein{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n@keyframes p696sp-auf{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}\n.p696sp-plus{margin:20px 0 0!important;text-align:center;font:800 clamp(72px,22vw,120px)/1 Heim,'Barlow Condensed',Impact,sans-serif;color:var(--sp-gold)!important;font-variant-numeric:tabular-nums}\n.p696sp-goldwort{margin:0 0 14px!important;text-align:center;font:800 28px/1 Heim,'Barlow Condensed',Impact,sans-serif;letter-spacing:.12em;color:var(--sp-gold)!important}\n.p696sp-schatz{margin:4px 0!important;text-align:center;font:800 clamp(40px,12vw,58px)/1 Heim,'Barlow Condensed',Impact,sans-serif;color:var(--sp-text)!important}\n.p696sp-schritt.schatz{padding:6px 0;border-radius:16px;background:#121817}\n.p696sp-kartenreihe{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}\n.p696sp-spielkarte{display:grid;gap:6px;justify-items:center;width:min(42vw,170px);padding:12px 10px;border:2px solid var(--garn,#4a5d55);border-radius:14px;background:var(--sp-flaeche);text-align:center}\n.p696sp-spielkarte.gold{--garn:#e6c15a}.p696sp-spielkarte.legende{--garn:#c4a4ff}.p696sp-spielkarte.silber{--garn:#c5d6e2}.p696sp-spielkarte.sonder{--garn:var(--sp-salbei)}\n.p696sp-spielkarte .p696sp-klein{margin:0!important}.p696sp-spielkarte span{font-size:12px;color:var(--sp-leise)}\n.p696sp-foto{width:84px;height:74px}\n.p696 .p696sp-sk-bild,.p696-sheet .p696sp-sk-bild{background:radial-gradient(ellipse at 50% 90%,#23364a,transparent 76%),var(--sp-flaeche2);min-width:0}\n.p696 .p696sp-trikot,.p696-sheet .p696sp-trikot{display:block;width:100%;height:auto;max-height:102px;color:var(--garn,#d9925f);font:800 31px/1 Heim,'Barlow Condensed',Impact,sans-serif}\n.p696sp-trikot text{font:700 26px/1 'Barlow Condensed',Arial,sans-serif}\n.p696sp-sk-bild{position:relative}\n.p696 .p696sp-sk-bild .p696sp-trikot,.p696-sheet .p696sp-sk-bild .p696sp-trikot{position:absolute;inset:0;margin:auto;height:94%;width:92%}\n.p696sp-tabelle{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}\n.p696sp-tabelle li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:48px;padding:6px 14px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche)}\n.p696sp-tabelle li.ich{border-color:var(--sp-salbei);background:var(--sp-flaeche2)}.p696sp-tabelle li.vorn .p696sp-pos{color:var(--sp-gold)}\n.p696sp-pos{font:800 22px/1 Heim,'Barlow Condensed',Impact,sans-serif;text-align:center}.p696sp-name{overflow-wrap:anywhere;font-size:15px}.p696sp-tabelle b{font:800 22px/1 Heim,'Barlow Condensed',Impact,sans-serif;color:var(--sp-gold);font-variant-numeric:tabular-nums}\n.p696sp-chips button.p696sp-chip{min-height:44px;padding:0 16px;border:1px solid #4a5d55;border-radius:22px;background:var(--sp-flaeche);color:var(--sp-text);font:640 15px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696sp-chips button.p696sp-chip.an{background:#c7dfbb;border-color:#c7dfbb;color:#17241e}\n.p696sp-marke.stufe{border-color:var(--garn);color:var(--garn)}.p696sp-goldfarbe{color:var(--sp-gold)!important}\n.p696sp-eintrag.schatz{border-color:var(--sp-gold)}\n.p696sp-daumen{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:44px;min-height:44px;padding:0 10px;border:1px solid #4a5d55;border-radius:22px;background:transparent;color:var(--sp-leise);font:700 14px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696 .p696sp-daumen svg,.p696-sheet .p696sp-daumen svg{display:block;width:18px;height:18px;max-height:none}.p696sp-daumen svg path{fill:currentColor;stroke:none}.p696sp-daumen[aria-pressed=true]{border-color:var(--sp-salbei);color:var(--sp-salbei)}\n.p696sp-drei{padding-left:1.2em;font-weight:700}.p696sp-drei li{margin:4px 0}\n.p696sp-regeln{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}.p696sp-regeln li{display:flex;gap:12px;align-items:center;padding:8px 12px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche)}\n.p696sp-regeln span{color:var(--sp-leise);font-size:14px}.p696sp-regeln.sonder li{display:grid;gap:2px;align-items:start}.p696sp-regeln.sonder .p696sp-klein{margin:0!important}\n.p696sp-tab{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:14px}.p696sp-tab th,.p696sp-tab td{padding:6px 4px;border-bottom:1px solid #34453e;text-align:right}.p696sp-tab th:first-child{text-align:left}.p696sp-tab thead th{color:var(--sp-leise);font-weight:600}\n@media(prefers-reduced-motion:reduce){.p696sp-schritt.rein,.p696sp-schritt.show .p696sp-plus{animation:none}}\n@media(max-width:360px){.p696sp-mauern b{font-size:15px}.p696sp-gold{font-size:44px}.p696sp-spielkarte{width:100%}}\n.p696sp-karte .p696sp-reihe{flex-wrap:wrap}.p696sp-reihe>.p696sp-klein{flex:none;white-space:nowrap;margin:0!important}.p696sp-reihe>.p696sp-hinweis{flex:1 1 9em;text-align:right;margin:0}\n.p696sp-karte .p696sp-reihe+.p696sp-reihe{margin-top:10px}\n.p696sp-kopfzeile h3{white-space:nowrap}.p696sp-kopfzeile .p696sp-link{max-width:8.5em;text-align:right;line-height:1.25;font-size:14px}\n.p696sp-mauern li.ok span{font-size:15px}\n.p696sp-knoepfe .p696sp-daumen{align-self:flex-end}\n.p696sp-stempel{max-width:380px}.p696sp-mauern{max-width:460px}\n/* 0.99.610 Spielschicht Stufe 3: Anmeldung, Vor dem Start, Geschenk */\n.p696sp-drei.gross{font-size:18px}\n.p696sp-haken-liste{display:grid;gap:8px}\n.p696sp .p696sp-haken{display:flex!important;align-items:flex-start;gap:12px;margin:0!important;min-height:52px;padding:12px 14px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche);cursor:pointer;font-weight:500}\n.p696sp .p696sp-haken input{flex:none;width:22px;height:22px;min-height:0!important;margin:1px 0 0;accent-color:#c7dfbb}\n.p696sp-haken.pflicht:has(input:not(:checked)){border-color:#4a5d55}.p696sp-haken:has(input:checked){border-color:var(--sp-salbei);background:var(--sp-flaeche2)}\n.p696sp-haken em{font-style:normal;font-size:12px;color:var(--sp-leise);white-space:nowrap}\n.p696sp-frueh{display:flex;align-items:center;gap:12px}.p696sp-frueh span{color:var(--sp-leise);font-size:14px}\n.p696sp-heute{text-align:center}.p696sp-heute .p696sp-klein{margin-top:0!important}\n.p696sp-gold.klein{font-size:clamp(34px,10vw,44px)}.p696sp-gold.weiss{color:var(--sp-text)}\n.p696sp-geschenk{border-color:var(--sp-gold)}.p696sp-geschenk .p696sp-reihe>div{flex:1 1 10em}.p696sp-geschenk span{color:var(--sp-leise);font-size:14px}\n.p696sp-danach{margin-top:8px}.p696sp-danach .p696sp-karte{text-align:center}.p696sp-danach .p696sp-klein{margin:0!important}\n.p696sp a{color:var(--sp-salbei)}\n/* Stufe 4 (0.99.620): Squad, Spielerkarte, Wechsel, Startpack, Sonntags-Packs. Kartenfarbe nach Kartenwert (Garnfarben), Fläche Anthrazit. */\n.p696sp-skgitter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}\n@media(min-width:900px){.p696sp-skgitter{grid-template-columns:repeat(4,minmax(0,1fr))}}\n.p696sp-sk{--garn:#d9925f;display:grid;gap:4px;align-content:start;min-width:0;padding:10px;border:2px solid var(--garn);border-radius:14px;\n  background:repeating-linear-gradient(135deg,var(--sp-flaeche) 0 6px,#232d2a 6px 12px);color:var(--sp-text);text-align:left;font:inherit;outline-offset:3px;box-shadow:inset 0 0 0 3px var(--sp-grund),inset 0 0 0 4px color-mix(in srgb,var(--garn) 55%,transparent)}\nbutton.p696sp-sk{cursor:pointer}button.p696sp-sk:focus-visible{outline:3px solid var(--sp-salbei)}\n.p696sp-sk.silber{--garn:#c5d6e2}.p696sp-sk.gold{--garn:#e6c15a}.p696sp-sk.legende{--garn:#c4a4ff}\n.p696sp-sk-kopf{display:flex;justify-content:space-between;align-items:flex-start;gap:6px}\n.p696sp-sk-wert{font:800 38px/1 Heim,'Barlow Condensed',Impact,sans-serif;letter-spacing:.01em}\n.p696sp-sk-farbe{padding:3px 7px;border-radius:7px;background:var(--garn);color:#17241e;font:800 11px/1.2 InterV,system-ui,sans-serif;letter-spacing:.08em}\n.p696sp-sk-einheit{font:700 11px/1.2 InterV,system-ui,sans-serif;letter-spacing:.06em;color:var(--sp-leise)}\n.p696sp-sk-bild{display:grid;place-items:center;aspect-ratio:16/10;border-radius:10px;background:var(--sp-flaeche2);font:800 30px/1 Heim,'Barlow Condensed',Impact,sans-serif;color:var(--sp-leise)}\n.p696sp-sk-name{display:block;padding:6px 6px;border-radius:8px;background:#34453e;text-align:center;font:800 17px/1.15 Heim,'Barlow Condensed',Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;overflow-wrap:anywhere;hyphens:auto}\n.p696sp-sk-zahlen{display:flex;justify-content:space-around;gap:4px;flex-wrap:wrap;font:700 12px/1.3 InterV,system-ui,sans-serif}\n.p696sp-sk-status{text-align:center;font:700 11.5px/1.3 InterV,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--sp-leise)}\n.p696sp-sk.leer{display:grid;place-items:center;align-content:center;gap:10px;min-height:200px;border:2px dashed #4a5d55;box-shadow:none;background:var(--sp-flaeche);text-align:center;color:var(--sp-leise);font-size:14px}\n.p696sp-sk[role=group]{max-width:230px;margin:0 auto}.p696sp-skgitter .p696sp-sk[role=group],.p696sp-paar .p696sp-sk[role=group]{max-width:none;margin:0;width:100%}\n.p696sp-squadgold{justify-content:flex-start}.p696sp-squadgold span{font-size:14px;color:var(--sp-leise)}.p696sp-squadgold span b{color:var(--sp-text)}\n.p696sp-bank{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}\n.p696sp-bankkarte{--garn:#d9925f;min-height:44px;padding:6px 12px;border:2px solid var(--garn);border-radius:10px;background:var(--sp-flaeche);color:var(--sp-text);font:700 13px/1.2 InterV,system-ui,sans-serif;letter-spacing:.03em;text-transform:uppercase;cursor:pointer;text-align:left;overflow-wrap:anywhere}\n.p696sp-bankkarte.silber{--garn:#c5d6e2}.p696sp-bankkarte.gold{--garn:#e6c15a}.p696sp-bankkarte.legende{--garn:#c4a4ff}\n.p696sp-squadliste{list-style:none;margin:10px 0;padding:4px 14px;border:1px solid #34453e;border-radius:12px;background:var(--sp-flaeche)}\n.p696sp-squadliste li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #34453e}.p696sp-squadliste li:last-child{border-bottom:0}\n.p696sp-squadliste b{font:800 20px/1 Heim,'Barlow Condensed',Impact,sans-serif;white-space:nowrap}.p696sp-squadliste small{color:var(--sp-leise)}\n.p696sp-paar{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px}\n.p696sp-paar .p696sp-sk{gap:3px;padding:8px}.p696sp-paar .p696sp-sk-wert{font-size:28px}.p696sp-paar .p696sp-sk-bild{font-size:22px}.p696sp-paar .p696sp-sk-name{font-size:14px}\n.p696sp-pfeil{font-size:26px;color:var(--sp-leise)}\n.p696sp-mini{--garn:#d9925f;flex:0 0 auto;width:18px;height:26px;border:2px solid var(--garn);border-radius:4px;background:repeating-linear-gradient(135deg,var(--sp-flaeche) 0 3px,#232d2a 3px 6px)}\n.p696sp-mini.silber{--garn:#c5d6e2}.p696sp-mini.gold{--garn:#e6c15a}.p696sp-mini.legende,.p696sp-portrait.legende{--garn:#c4a4ff}\n.p696sp-wahltext{flex:1;min-width:0;font-style:normal;overflow-wrap:anywhere}.p696sp-wahltext small{color:var(--sp-leise)}\n.p696sp-schritt.start .p696sp-skgitter{grid-template-columns:repeat(2,minmax(0,1fr))}\n@media(max-width:360px){.p696sp-sk{padding:8px}.p696sp-sk-wert{font-size:32px}.p696sp-sk-name{font-size:15px}.p696sp-sk-zahlen{font-size:11px}.p696sp-paar .p696sp-sk-wert{font-size:22px}}\n@media(prefers-reduced-motion:no-preference){button.p696sp-sk{transition:transform .15s}button.p696sp-sk:active{transform:scale(.98)}}\n/* Stufe 5 (471): Tabelle mit Woche und Duell, Duell fordern, Foto-Aufgabe, gemeinsamer Lauf, Wochenabschluss */\n.p696sp-tabreiter{grid-template-columns:repeat(3,minmax(0,1fr));margin:6px 0 12px}\n.p696sp-tabreiter button{min-height:46px;border:0;border-radius:11px;background:transparent;color:var(--sp-text);font:680 15px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696sp-tabreiter button.an{background:#c7dfbb;color:#17241e}.p696sp-tabreiter button:focus-visible{outline:3px solid var(--sp-salbei);outline-offset:2px}\n.p696sp-wochenkarten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.p696sp-wochenkarten .p696sp-karte{display:grid;gap:4px;margin:0;min-width:0}\n.p696sp-wochenkarten span{color:var(--sp-leise);font:700 12px/1.2 InterV,system-ui,sans-serif;letter-spacing:.04em}\n.p696sp-wochenkarten b{overflow-wrap:anywhere}.p696sp-wochenkarten small{color:var(--sp-salbei)}\n@media(max-width:360px){.p696sp-wochenkarten{grid-template-columns:minmax(0,1fr)}}\ndetails.p696sp-karte summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:680}\n.p696sp-duellkarte{border-color:#4a5d55}.p696sp-duellkarte.dunkel{background:var(--sp-flaeche2)}\n.p696sp-duellstand{font:800 28px/1 Heim,'Barlow Condensed',Impact,sans-serif;white-space:nowrap}\n.p696sp-rechts{text-align:right;color:var(--sp-leise);font-size:14px;min-width:0;overflow-wrap:anywhere}\n.p696sp-duelle li{display:flex;justify-content:space-between;align-items:center;gap:10px}.p696sp-duelle li.ich{border-left:3px solid #FF8731;padding-left:10px}\n.p696sp-duelle small{color:var(--sp-leise)}.p696sp-duelle b{white-space:nowrap}\n.p696sp-vs{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;margin:10px 0;padding:14px;border-radius:14px;background:var(--sp-flaeche2);text-align:center}\n.p696sp-vs b{display:block;overflow-wrap:anywhere}.p696sp-vs span{color:var(--sp-leise);font-size:13px}\n.p696sp-vswort{font:800 32px/1 Heim,'Barlow Condensed',Impact,sans-serif;color:#FF8731}\n.p696sp-duellwahl label.aus span{opacity:.55;cursor:not-allowed}.p696sp-km{white-space:nowrap}\n.p696sp-mitliste span::before{border-radius:5px!important}\n.p696sp-mitliste input:checked+span::before{background:var(--sp-salbei)!important}\n.p696sp-aufgabe{display:flex;align-items:center;gap:12px}.p696sp-aufgabe>div{flex:1;min-width:0}.p696sp-aufgabe svg{width:54px;flex:none}\n.p696sp-aufgabetitel{font:800 26px/1.1 Heim,'Barlow Condensed',Impact,sans-serif;overflow-wrap:anywhere}\n.p696sp-drop.gross{min-height:150px}\n.p696sp-lager{border-color:#e6c15a}.p696sp-lager svg{width:44px;flex:none}\n.p696sp-gut{color:var(--sp-salbei)!important}\n.p696sp-squadliste b.minus{color:var(--sp-leise)}\n.p696sp-runde .p696sp-karte{margin-top:10px}\n.p696sp-runde .p696sp-reihe>.p696-btn{flex:none;white-space:nowrap}\n@media(max-width:420px){.p696sp-runde .p696sp-reihe{flex-wrap:wrap}.p696sp-runde .p696sp-reihe>div{flex:1 1 100%}.p696sp-runde .p696sp-reihe>.p696-btn{flex:1 1 100%}\n  .p696sp-duellkarte .p696sp-reihe{display:grid;gap:4px}.p696sp-duellkarte .p696sp-rechts{text-align:left}}\n.p696sp-duellwahl .p696sp-wahltext,.p696sp-mitliste .p696sp-wahltext{display:grid;gap:2px}\n.p696sp-duellwahl .p696sp-wahltext small,.p696sp-mitliste .p696sp-wahltext small{font-size:13px;font-weight:500}\ndetails.p696sp-karte{padding:2px 14px}details.p696sp-karte[open]{padding-bottom:10px}\n/* 0.99.631: Aufzeichnen als Hauptweg im Blatt „Einheit eintragen“ */\n.p696sp .p696sp-aufzeichnen{display:grid;gap:12px;padding:14px;margin:4px 0 14px;border-radius:14px;background:#2e3b37;border:1px solid #bbd9b4}\n.p696sp .p696sp-aufzeichnen b{display:block;color:#f1f5ef;font-size:1.05rem}\n.p696sp .p696sp-aufzeichnen span{display:block;color:#bed0c4;margin-top:4px;line-height:1.4}\n.p696sp .p696sp-aufzeichnen .p696-btn{width:100%;min-height:48px}\n.p696sp .p696sp-oder{margin:2px 0 8px}\n\n/* 0.99.660: Gesamtlisten über die ganze Runde */\n.p696sp .p696sp-wsicht{grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 12px}\n.p696sp .p696sp-wsicht button{min-height:44px;border:0;border-radius:11px;background:transparent;color:var(--sp-text);font:680 14px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696sp .p696sp-wsicht button.an{background:#34453e;color:#f1f5ef;box-shadow:inset 0 0 0 2px #bbd9b4}\n.p696sp .p696sp-wsicht button:focus-visible{outline:3px solid var(--sp-salbei);outline-offset:2px}\n.p696sp .p696sp-podest{list-style:none;margin:2px 0;padding:0;display:grid;gap:3px}\n.p696sp .p696sp-podest li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:6px;align-items:baseline;color:var(--sp-text)}\n.p696sp .p696sp-podest li .p696sp-name{overflow-wrap:anywhere}\n.p696sp .p696sp-podest li:first-child .p696sp-pos{color:#FF8731}\n.p696sp .p696sp-tabelle .p696sp-lgold{display:block;margin-top:2px;font:600 12px/1.2 InterV,system-ui,sans-serif;color:var(--sp-leise);text-align:right;white-space:nowrap}\n\n/* ===== 0.99.680 Hülle der Spielrunde nach dem UI-Konzept (docs/696-spielschicht/ui-konzept). Nur Anthrazit, Salbei, Vereinsblau, dosiertes Orange, InterV und Heim. ===== */\ndialog.p696.p696spiel[open]{background:#1b2221;color:#f1f5ef;border-color:#2e3b37}\n.p696.p696spiel .p696-body{padding:0 20px 24px;scrollbar-gutter:auto;background:#1b2221}\n.p696.p696spiel #p696note:not(:empty){background:#26312e;color:#f1f5ef;border-left:3px solid #bbd9b4}\n.p696.p696spiel>nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;padding:0 0 env(safe-area-inset-bottom);margin:0;background:#26312e;border-top:1px solid rgba(193,225,209,.14)}\n.p696.p696spiel>nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:64px;padding:0;border:0;border-top:3px solid transparent;border-radius:0;background:none;color:#bed0c4;font:700 11px/1.2 InterV,system-ui,sans-serif}\n.p696.p696spiel>nav button[aria-current=page]{color:#f1f5ef;border-top-color:#bbd9b4;background:none;border-radius:0}\n.p696.p696spiel>nav svg{width:22px;height:22px;stroke-width:2}\n.p696.p696spiel .p696-block{border:0;padding:0;margin:0}\n.p696spiel .p696sp-seite{display:flex;flex-direction:column;gap:12px;padding-bottom:8px}\n.p696spiel .p696sp-seite>*{margin:0}\n.p696spiel .p696sp-seitenkopf{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;padding:18px 0 4px}\n.p696spiel .p696sp-seitenkopf h1{margin:2px 0 0;font:800 26px/1.1 Heim,'Barlow Condensed',InterV,sans-serif;letter-spacing:0;color:#f1f5ef}\n.p696spiel .p696sp-kopfrechts{display:flex;align-items:center;gap:2px;flex:none}\n.p696spiel .p696sp-zu{min-width:44px;min-height:44px;padding:0;border:0;background:none;color:#bed0c4;font:400 26px/1 system-ui;cursor:pointer}\n.p696spiel .p696sp-lbl{margin:0;font:700 11px/1.3 InterV,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#bed0c4}\n.p696spiel .p696sp-lbl.orange{color:#FFB37A}\n.p696spiel .p696sp-leise{display:block;color:#bed0c4;font-size:14px}.p696spiel .p696sp-leise.klein{font-size:13px}.p696spiel .p696sp-leise.mitte{text-align:center}.p696spiel .p696sp-leise.rechts{text-align:right}\n.p696spiel .p696sp-heim{font:800 24px/1.1 Heim,'Barlow Condensed',InterV,sans-serif;font-variant-numeric:tabular-nums;color:#f1f5ef}\n.p696spiel .p696sp-heim.mittel{font-size:21px}.p696spiel .p696sp-heim.goldfarbe{color:#F3D37A}\n.p696spiel .p696sp-k{display:block;width:100%;box-sizing:border-box;text-align:left;background:#26312e;color:#f1f5ef;border:0;border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);font:inherit;margin:0}\n.p696spiel button.p696sp-k{cursor:pointer}.p696spiel button.p696sp-k:focus-visible{outline:3px solid #bbd9b4;outline-offset:2px}\n.p696spiel .p696sp-k p{margin:0}.p696spiel .p696sp-k b{font-weight:650}\n.p696spiel .p696sp-k.warm{background:#3a2e24;box-shadow:inset 0 0 0 1px rgba(255,179,122,.35)}\n.p696spiel .p696sp-zeile{display:flex;align-items:center;gap:12px}.p696spiel .p696sp-zeile.zwischen{justify-content:space-between}.p696spiel .p696sp-zeile>div{min-width:0;flex:1}\n.p696spiel .p696sp-zeile>svg{flex:none;width:28px;height:28px}\n.p696spiel .p696sp-zwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}\n.p696spiel .p696sp-link{color:#bbd9b4;font:600 14px/1 InterV,system-ui,sans-serif}.p696spiel .p696sp-link.klein{font-size:13px;min-height:32px}\n.p696spiel .p696sp-gross-knopf{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:60px;box-sizing:border-box;border:0;border-radius:16px;border-bottom:5px solid #9dbb91;background:#c7dfbb;color:#17241e;font:700 19px/1.1 InterV,system-ui,sans-serif;cursor:pointer;margin:0}\n.p696spiel .p696sp-gross-knopf svg{width:22px;height:22px}\n.p696spiel .p696sp-gross-knopf:focus-visible,.p696spiel .p696sp-knopf:focus-visible{outline:3px solid #f1f5ef;outline-offset:2px}\n.p696spiel .p696sp-knopf{flex:none;min-height:44px;padding:0 16px;border:1px solid rgba(193,225,209,.35);border-radius:12px;background:#2e3b37;color:#f1f5ef;font:650 15px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696spiel .p696sp-knopf.an{background:#c7dfbb;border-color:#c7dfbb;color:#17241e}\n.p696spiel .p696sp-knopf.streichen{background:transparent;border:2px solid #FF8731;color:#FFB37A}\n.p696spiel .p696sp-mp{flex:none;width:24px;height:34px}\n.p696spiel .p696sp-muenze{flex:none;width:24px;height:24px}\n.p696spiel .p696sp-zahlzeile{display:flex;align-items:center;gap:8px}\n.p696spiel .p696sp-pfeil2{flex:none;color:#bed0c4;font-size:26px;line-height:1}\n.p696spiel .p696sp-fusslinks{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:8px}\n/* 01 Start */\n.p696spiel .p696sp-goldkarte2{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#121817;border-radius:16px;padding:16px 20px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696spiel .p696sp-gold2{display:block;font:800 clamp(46px,15vw,58px)/1.1 Heim,'Barlow Condensed',InterV,sans-serif;color:#F3D37A;font-variant-numeric:tabular-nums}\n.p696spiel .p696sp-orange{display:block;font-size:14px;color:#FFB37A}\n.p696spiel .p696sp-platz2{flex:none;width:82px;height:96px;border:0;padding:0;background:#2F8BEF;color:#0b1512;display:flex;flex-direction:column;align-items:center;justify-content:center;clip-path:polygon(50% 0,100% 16%,100% 68%,50% 100%,0 68%,0 16%);cursor:pointer}\n.p696spiel .p696sp-platz2 span{font:700 11px/1 InterV,system-ui,sans-serif;letter-spacing:.1em}.p696spiel .p696sp-platz2 b{font:800 39px/1 Heim,'Barlow Condensed',sans-serif}\n.p696spiel .p696sp-wochekarte{display:flex;flex-direction:column;gap:12px}\n.p696spiel .p696sp-wochekarte .grund{align-items:baseline}\n.p696spiel .p696sp-slots2{display:flex;gap:6px;flex:none}\n.p696spiel .p696sp-balken2{flex:1;display:grid;gap:4px}.p696spiel .p696sp-balken2 span{height:14px;border-radius:7px;background:#2e3b37}.p696spiel .p696sp-balken2 span.voll{background:#2F8BEF}\n.p696spiel .p696sp-pillen{display:flex;gap:8px;flex-wrap:wrap;font-size:13px}.p696spiel .p696sp-pillen span{background:#2e3b37;border-radius:8px;padding:5px 10px}\n.p696spiel .p696sp-kachel{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0}\n.p696spiel .p696sp-mcs{display:flex;gap:4px}.p696spiel .p696sp-mc{width:20px;height:28px;border-radius:4px}.p696spiel .p696sp-mc.leer{box-shadow:inset 0 0 0 1.5px #5d7168}\n.p696spiel .p696sp-stand{align-self:flex-start;background:#121817;border-radius:8px;padding:2px 12px;font:800 23px/1.3 Heim,'Barlow Condensed',sans-serif;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);white-space:nowrap}\n.p696spiel .p696sp-packkarte .p696sp-gross-knopf{margin-top:12px}\n.p696spiel .p696sp-pause b{display:block}\n.p696spiel .p696sp-leitkarte{display:flex;justify-content:space-between;align-items:center;background:#3a2e24;box-shadow:inset 0 0 0 1px rgba(255,179,122,.35)}\n.p696spiel .p696sp-leitkarte>span:first-child{display:flex;flex-direction:column;gap:2px}\n.p696spiel .p696sp-zielbalken{height:10px;border-radius:5px;background:#2e3b37;margin:10px 0 6px;overflow:hidden}.p696spiel .p696sp-zielbalken span{display:block;height:100%;background:#bbd9b4;border-radius:5px}\n.p696spiel .p696sp-unterwegs:empty,.p696spiel .p696sp-unterwegs:not(:has(.sv-hier:not([hidden]))){display:none}\n.p696spiel .p696sp-unterwegs{background:#26312e;border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696spiel .p696sp-unterwegs::before{content:'Gerade unterwegs';display:block;margin-bottom:8px;font:700 11px/1.3 InterV,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#bed0c4}\n/* 30 Vor dem Start */\n.p696spiel .p696sp-vorpack{display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0;text-align:center}\n.p696spiel .p696sp-vorpack .p696sp-pack.gross{width:150px;height:auto}\n/* 11 Anmeldung */\n.p696spiel .p696sp-drei2{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}\n.p696spiel .p696sp-drei2 li{display:flex;align-items:center;gap:16px;background:#26312e;border-radius:14px;padding:12px 16px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);font:650 17px/1.3 InterV,system-ui,sans-serif}\n.p696spiel .p696sp-drei2 li b{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#121817;color:#F3D37A;font:800 18px/1 Heim,'Barlow Condensed',sans-serif}\n.p696spiel .p696sp-haken-liste{display:flex;flex-direction:column;gap:12px}\n.p696spiel .p696sp-haken{display:flex!important;gap:12px;align-items:flex-start;margin:0!important;padding:0!important;border:0!important;background:none!important;font-size:15px;line-height:1.35}\n.p696spiel .p696sp-haken input{flex:none;width:22px!important;height:22px!important;min-height:0!important;margin:1px 0 0;accent-color:#2F8BEF}\n.p696spiel .p696sp-haken em{font-style:normal;font-size:12px;color:#bed0c4}\n.p696spiel .p696sp-frueh2{display:flex;align-items:center;gap:14px;background:#3a2e24;border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1.5px #d9925f}\n.p696spiel .p696sp-frueh2 b{display:block;font-size:16px}.p696spiel .p696sp-frueh2 span{display:block;font-size:14px;color:#e8dccf}\n.p696spiel .p696sp-frueh2 .p696sp-mp{width:30px;height:42px}\n.p696spiel .p696sp-status:empty{display:none}\n/* 04 Verlauf */\n.p696spiel .p696sp-chips2{display:flex;gap:8px;flex-wrap:wrap}\n.p696spiel .p696sp-chips2 button{min-height:44px;padding:0 18px;border-radius:22px;border:0;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.18);color:#f1f5ef;font:650 15px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696spiel .p696sp-chips2 button.an{background:#c7dfbb;color:#17241e;box-shadow:none}\n.p696spiel .p696sp-evliste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}\n.p696spiel .p696sp-ev.einheit{display:flex;gap:12px;align-items:flex-start}\n.p696spiel .p696sp-evhaupt{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.p696spiel .p696sp-evwert span{color:#f1f5ef}\n.p696spiel .p696sp-evtext{margin:4px 0!important}\n.p696spiel .p696sp-ev.weg{opacity:.6}\n.p696spiel .p696sp-marken{display:flex;gap:6px;flex-wrap:wrap}.p696spiel .p696sp-marken:empty{display:none}\n.p696spiel .p696sp-pmarke{display:inline-block;padding:4px 10px;border-radius:8px;background:var(--garn);color:#17241e;font:800 12px/1.2 InterV,system-ui,sans-serif;letter-spacing:.06em}\n.p696spiel .p696sp-beleg{flex:none;width:72px;height:72px;border:0;border-radius:12px;background:#2e3b37;color:#f1f5ef;font:600 13px/1.2 InterV,system-ui,sans-serif;cursor:pointer;hyphens:manual}\n.p696spiel .p696sp-ev .unten{margin-top:2px}\n.p696spiel .p696sp-ev.schatz{display:flex;align-items:center;gap:14px;background:#121817;box-shadow:inset 0 0 0 2px #FF8731}\n.p696spiel .p696sp-ev.schatz .p696sp-muenze{width:58px;height:58px}.p696spiel .p696sp-ev.schatz>div{flex:1;min-width:0}\n.p696spiel .p696sp-duellzeile{display:flex;align-items:center;justify-content:center;gap:14px;margin:8px 0 4px;font-weight:650}\n.p696spiel .p696sp-duellzeile b{background:#121817;border-radius:8px;padding:2px 12px}\n.p696spiel .p696sp-ev.klein{font-size:14px}\n.p696spiel .p696sp-kommentare{display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:14px}\n.p696spiel .p696sp-kommentarzeile{display:flex;gap:8px}.p696spiel .p696sp-kommentarzeile input{flex:1;min-width:0;min-height:44px;padding:0 12px;border:1px solid rgba(193,225,209,.25);border-radius:12px;background:#1b2221;color:#f1f5ef;font:inherit}\n.p696spiel .p696sp-daumen{border-radius:22px;background:transparent}\n/* 05 Squad */\n.p696spiel .p696sp-squadgold2{display:flex;align-items:center;gap:12px;background:#121817;border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696spiel .p696sp-squadgold2 .p696sp-muenze{width:32px;height:32px}.p696spiel .p696sp-squadgold2 .p696sp-heim{font-size:30px}.p696spiel .p696sp-squadgold2 span{flex:1;text-align:right;color:#bed0c4;font-size:14px}\n.p696spiel .p696sp-skgitter{margin:0}\n/* 06 Tabelle */\n.p696spiel .p696sp-seg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:6px;border-radius:14px;background:#26312e}\n.p696spiel .p696sp-seg3 button{min-height:44px;border:0;border-radius:10px;background:none;color:#f1f5ef;font:650 16px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696spiel .p696sp-seg3 button.an{background:#c7dfbb;color:#17241e}\n.p696spiel .p696sp-podest2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end;margin-top:6px}\n.p696spiel .p696sp-stufe{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}\n.p696spiel .p696sp-pname{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}\n.p696spiel .p696sp-sockel{width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:12px;background:#121817;border:2px dashed;padding:10px 4px}\n.p696spiel .p696sp-sockel b{font:800 36px/1 Heim,'Barlow Condensed',sans-serif}.p696spiel .p696sp-sockel span{font-weight:650}\n.p696spiel .p696sp-stufe.gold .p696sp-sockel{border-color:#e6c15a;min-height:140px}.p696spiel .p696sp-stufe.silber .p696sp-sockel{border-color:#c5d6e2;min-height:104px}.p696spiel .p696sp-stufe.bronze .p696sp-sockel{border-color:#d9925f;min-height:84px}\n.p696spiel .p696sp-liste2{list-style:none;margin:0;padding:6px;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696spiel .p696sp-liste2 li{display:grid;grid-template-columns:36px minmax(0,1fr) auto;align-items:center;gap:8px;min-height:52px;padding:0 12px;border-radius:10px}\n.p696spiel .p696sp-liste2 li.ich{background:rgba(47,139,239,.28)}\n.p696spiel .p696sp-pos2{font:800 20px/1 Heim,'Barlow Condensed',sans-serif}\n.p696spiel .p696sp-duell2{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#121817;border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696spiel .p696sp-wochenkarten{margin:0}\n/* 07 Karten */\n.p696spiel .p696sp-fach{display:flex;justify-content:center;align-items:flex-end;gap:0;padding:8px 0 4px}\n.p696spiel .p696sp-sonder{width:min(34%,128px);aspect-ratio:3/4;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;border-radius:14px;background:#121817;border:3px solid #2F8BEF;text-align:center;font:800 17px/1.1 Heim,'Barlow Condensed',sans-serif}\n.p696spiel .p696sp-sonder svg{width:40px;height:40px}\n.p696spiel .p696sp-sonder.angriff{border-color:#FF8731;color:#f1f5ef}.p696spiel .p696sp-sonder.angriff svg{color:#FF8731;fill:#FF8731;stroke:none}\n.p696spiel .p696sp-sonder.schutz svg{color:#9cc4f2}\n.p696spiel .p696sp-sonder .p696sp-lbl{color:#9cc4f2}.p696spiel .p696sp-sonder.angriff .p696sp-lbl{color:#FFB37A}\n.p696spiel .p696sp-fach.n3 .p696sp-sonder:first-child{transform:rotate(-5deg) translateX(3px)}.p696spiel .p696sp-fach.n3 .p696sp-sonder:last-child{transform:rotate(5deg) translateX(-3px)}\n.p696spiel .p696sp-fach.n2 .p696sp-sonder:first-child{transform:rotate(-5deg)}.p696spiel .p696sp-fach .p696sp-sonder.vorn{position:relative;z-index:1}\n.p696spiel .p696sp-handliste .p696sp-einsatz{grid-column:2;justify-self:start;margin:6px 0 8px;color:#a8efbf}\n.p696spiel .p696sp-handliste button.p696sp-einsatz{min-height:44px;background:#a8efbf;color:#122119;font-weight:700;max-width:100%;white-space:normal}\n.p696spiel .p696sp-handliste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n.p696spiel .p696sp-handliste li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:2px 10px;align-items:center}.p696spiel .p696sp-handliste li span.p696sp-leise{grid-column:2}\n.p696spiel .p696sp-mini2{width:14px;height:20px;border-radius:3px;border:2px solid #2F8BEF}.p696spiel .p696sp-mini2.angriff{border-color:#FF8731}\n.p696spiel .p696sp-stempelkarte{background:#3a352a;border:2px dashed #e6c15a;border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}\n.p696spiel .p696sp-stempel2{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}\n.p696spiel .p696sp-st{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;border:2.5px solid #e6c15a;color:#f1f5ef;font-weight:700;font-size:14px}\n.p696spiel .p696sp-st.voll{background:#4a4a3c;border-color:#d7d2a8}\n.p696spiel .p696sp-st.bonus:not(.voll){background:var(--garn);border-color:var(--garn)}\n.p696spiel .p696sp-st.bonus.legende:not(.voll){background:#121817;border-color:#121817;color:#e6c15a}\n.p696spiel .p696sp-goldtext{margin:0;color:#e6c15a;font-size:15px}\n.p696spiel .p696sp-mauern2{list-style:none;margin:10px 0 8px;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}\n.p696spiel .p696sp-mauern2 li{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:64px;border-radius:10px;border:2px solid #4a5d55;background:#1b2221;text-align:center}\n.p696spiel .p696sp-mauern2 li.ok{background:#121817}\n.p696spiel .p696sp-mauern2 li.ok span{color:#a7e7b9;font-size:18px;line-height:1}\n.p696spiel .p696sp-zeitenkopf{flex-wrap:wrap;row-gap:4px}\n.p696spiel .p696sp-zeitenkopf>*{white-space:nowrap}\n.p696spiel .p696sp-mauern2 b{font:800 clamp(16px,5vw,22px)/1 Heim,'Barlow Condensed',sans-serif}.p696spiel .p696sp-mauern2 span{font:700 10px/1.2 InterV,system-ui,sans-serif;letter-spacing:.04em}\n/* 12 Spielleitung */\n.p696spiel .p696sp-drei3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}\n.p696spiel .p696sp-drei3 .p696sp-k{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}.p696spiel .p696sp-drei3 span{color:#bed0c4;font-size:14px}\n.p696spiel .p696sp-pruef{display:flex;flex-direction:column;gap:10px}.p696spiel .p696sp-pruef.gemeldet{box-shadow:inset 0 0 0 2px #FF8731}\n.p696spiel .p696sp-pruefkopf{display:flex;justify-content:space-between;gap:12px}\n.p696spiel .p696sp-verwaltung{background:#26312e;border-radius:14px;padding:12px 16px;margin-top:12px}.p696spiel .p696sp-verwaltung summary{min-height:44px;display:flex;align-items:center;font-weight:650;cursor:pointer}\n/* 28 Eintrag gestrichen */\n.p696spiel .p696sp-gestrichen2{display:flex;flex-direction:column;gap:8px;box-shadow:inset 0 0 0 2px #FF8731}\n/* Seiten, deren Inhalt aus der Laufannahme kommt (Aufzeichnen, Uhren, Verwaltung): gleiche Farben und Knöpfe */\n.p696spiel .p696sp-altseite .p696-btn,.p696spiel .p696sp-profil .p696-btn{min-height:44px;border-radius:12px;background:#2e3b37;border:1px solid rgba(193,225,209,.35);color:#f1f5ef}\n.p696spiel .p696sp-altseite .p696-btn.primary,.p696spiel .p696sp-profil .p696-btn.primary{background:#c7dfbb;border-color:#c7dfbb;color:#17241e}\n.p696spiel .p696sp-altseite .p696-start-card,.p696spiel .p696sp-altseite .p696-result,.p696spiel .p696sp-altseite .p696-instrument,.p696spiel .p696sp-altseite details{background:#26312e;border:0;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);padding:14px 16px;margin:12px 0}\n.p696spiel .p696sp-altseite .p696-result{background-image:none}\n.p696spiel .p696sp-altseite h3,.p696spiel .p696sp-altseite .p696-result h3{font:800 26px/1.1 Heim,'Barlow Condensed',InterV,sans-serif!important;letter-spacing:0;color:#f1f5ef}\n.p696spiel .p696sp-altseite .p696-kicker{color:#bed0c4;font-size:11px;font-weight:700}\n.p696spiel .p696sp-altseite .p696-setup-list li::before,.p696spiel .p696sp-altseite .p696-setup-list>li>span{border-color:#bbd9b4;color:#bbd9b4}\n.p696spiel .p696sp-profil .p696sp-k{display:flex;flex-direction:column;gap:8px}\n.p696spiel .p696sp-profil .p696-check{display:flex;gap:10px;align-items:flex-start}\n@media(min-width:900px){.p696.p696spiel .p696-body{padding:0 32px 28px}}\n.p696spiel .p696sp-seitenkopf>:first-child{min-width:0;flex:1 1 auto}\n.p696spiel .p696sp-kopfrechts{flex:0 1 auto;min-width:0}.p696spiel .p696sp-kopfrechts .p696sp-link{text-align:right;line-height:1.25}\n@media(max-width:360px){.p696spiel .p696sp-seitenkopf h1{font-size:23px}.p696spiel .p696sp-zu{min-width:36px}}\n/* Alte Kopfstile der Laufannahme gelten nicht für den Seitenkopf der Spielrunde */\n.p696.p696spiel header.p696sp-seitenkopf{background:none;border:0;padding:18px 0 4px;align-items:flex-end}\n.p696.p696spiel header.p696sp-seitenkopf span{font:inherit;letter-spacing:0;color:inherit}\n.p696.p696spiel header.p696sp-seitenkopf .p696sp-lbl{font:700 11px/1.3 InterV,system-ui,sans-serif;letter-spacing:.06em;color:#bed0c4}\n.p696.p696spiel header.p696sp-seitenkopf button.p696sp-link{min-width:0;min-height:44px;padding:0 6px;border:0;background:none;color:#bbd9b4;font:600 14px/1.25 InterV,system-ui,sans-serif;text-decoration:none}\n.p696.p696spiel header.p696sp-seitenkopf button.p696sp-zu{min-width:44px;padding:0;border:0;background:none;color:#bed0c4;font:400 26px/1 system-ui}\n.p696.p696spiel .p696sp-daumen svg{width:20px;height:20px}\n/* 07 Karten: lange Kartennamen trennen, Kopf in einer Zeile */\n.p696spiel .p696sp-sonder{font-size:15px;overflow-wrap:anywhere;hyphens:auto}\n.p696spiel .p696sp-seitenkopf h1{white-space:nowrap}\n.p696spiel .p696sp-kopfrechts .p696sp-leise{font-size:13px;text-align:right}\n@media(min-width:361px){.p696spiel .p696sp-kopfrechts .p696sp-link{white-space:nowrap}}\n@media(max-width:360px){.p696spiel .p696sp-slots2{gap:3px}.p696spiel .p696sp-slots2 .p696sp-mp{width:19px;height:27px}.p696spiel .p696sp-wochekarte .p696sp-heim.mittel{font-size:19px}}\n.p696spiel .p696sp-leitkarte.ruhig{background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n\n.p696-sheet .p696sp-video-result .p696sp-pack.gross{width:clamp(54px,10vh,88px);margin:10px auto}\n.p696-sheet .p696sp-video-result s{color:var(--p696-leise,#bfcaca)}\n.p696-sheet .p696sp-video-result b{font-size:1.2em;font-variant-numeric:tabular-nums}\n\n/* Schild der Profilkarte. Feste Spitzen lassen Platz für mehrzeilige Namen. */\n.p696sp-sk:not(.leer),.p696sp-spielkarte:not(.sonder){\n  --schild:polygon(50% 0,100% 12px,100% calc(100% - 23px),50% 100%,0 calc(100% - 23px),0 12px);\n  position:relative;isolation:isolate;clip-path:var(--schild);border-radius:0;\n  background:linear-gradient(115deg,var(--garn) 15%,#c9bc95 26%,var(--garn) 40%,#81654a 64%,var(--garn) 80%);\n  padding:18px 9px 31px;box-shadow:none;gap:5px;text-align:center\n}\n.p696sp-spielkarte.bronze{--garn:#d9925f}\n.p696sp-sk:not(.leer)::before,.p696sp-spielkarte:not(.sonder)::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--schild);\n  background:linear-gradient(148deg,transparent 15%,#ffffff0d 15.3%,transparent 33%,#ffffff12 33.3%,transparent 35%),\n    linear-gradient(32deg,#111a26 34%,transparent 34.2%),linear-gradient(-32deg,#172231 34%,transparent 34.2%),\n    radial-gradient(ellipse at 60% 41%,color-mix(in srgb,var(--garn) 42%,#16253a),#101824 77%)\n}\n.p696sp-sk:not(.leer) .p696sp-sk-kopf{align-items:center;gap:2px}\n.p696sp-sk:not(.leer) .p696sp-sk-wert{color:var(--garn);font-variant-numeric:tabular-nums}\n.p696sp-sk:not(.leer) .p696sp-sk-farbe{padding:0;background:transparent;color:var(--garn);font-size:11px}\n.p696sp-sk:not(.leer) .p696sp-sk-einheit{text-align:left;font-size:11px;letter-spacing:.02em;color:#e3e8ec;min-height:2.4em}\n.p696sp-sk-level{white-space:nowrap}\n.p696sp-sk:not(.leer) .p696sp-sk-bild{background:none;aspect-ratio:1.45}\n.p696sp-sk:not(.leer) .p696sp-sk-name{display:grid;align-items:center;min-height:2.2em;padding:6px 0;background:none;color:var(--garn);border-radius:0;border-block:1px solid color-mix(in srgb,var(--garn) 50%,transparent);font:800 16px/1.1 'Barlow Condensed',Arial,sans-serif}\n.p696sp-sk:not(.leer) .p696sp-sk-zahlen{justify-content:center;gap:4px 8px;line-height:1.4}\n.p696sp-sk:not(.leer) .p696sp-sk-status{font-size:11px;text-wrap:balance;color:#c9d6e0}\nbutton.p696sp-sk:not(.leer):focus-visible::before{inset:4px}\nbutton.p696sp-sk:not(.leer):focus-visible{background:var(--sp-salbei)}\n@media(hover:hover) and (prefers-reduced-motion:no-preference){button.p696sp-sk:not(.leer):hover{transform:translateY(-2px)}}\n\n/* Freigestellte Stickmotive, vier Spalten und drei Reihen. */\n:is(.p696spiel,.p696sp-packblatt) .p696sp-item{display:inline-block;vertical-align:middle;flex:none;background:transparent url('./partner/run-items-patches.webp') 0 0/400% 300% no-repeat}\n:is(.p696spiel,.p696sp-packblatt) .p696sp-col1{background-position-x:33.333333%}\n:is(.p696spiel,.p696sp-packblatt) .p696sp-col2{background-position-x:66.666667%}\n:is(.p696spiel,.p696sp-packblatt) .p696sp-col3{background-position-x:100%}\n:is(.p696spiel,.p696sp-packblatt) .p696sp-row1{background-position-y:50%}\n:is(.p696spiel,.p696sp-packblatt) .p696sp-row2{background-position-y:100%}\n.p696spiel .p696sp-handliste .p696sp-item{width:40px;height:40px;grid-row:1/3;align-self:start}\n.p696spiel .p696sp-sonder .p696sp-item{width:54px;height:54px}\n.p696sp-packblatt .p696sp-spielkarte.sonder .p696sp-item{width:68px;height:68px}\n\n.p696spiel .p696sp-stempelkarte{background:linear-gradient(125deg,#253330,#151c1c 76%);border:1px solid #425450;padding:16px;gap:16px}\n.p696spiel .p696sp-sammelkopf,.p696spiel .p696sp-zeitenkopf{display:grid;grid-template-columns:48px minmax(0,1fr);gap:3px 10px;justify-items:start}\n.p696spiel .p696sp-sammelkopf::before,.p696spiel .p696sp-zeitenkopf::before,.p696spiel .p696sp-st.bonus:not(.voll)::before{content:\"\";grid-row:1/3;width:48px;aspect-ratio:1;background:url('./partner/sport-patches.webp') 100% 100%/400% 200% no-repeat}\n.p696spiel .p696sp-zeitenkopf::before{background-position:66.6667% 0}\n.p696spiel .p696sp-stempel2{gap:clamp(4px,1.3vw,10px);max-width:440px;width:100%}\n.p696spiel .p696sp-st{border:1px dashed #647871;background:#151c1c;color:#b1bfba;font-size:12px}\n.p696spiel .p696sp-st.voll{background:#ace4c5;color:#142a21;border:1px solid #ace4c5}\n.p696spiel .p696sp-st.bonus:not(.voll){background:#111817;border:1px solid var(--garn)}\n.p696spiel .p696sp-st.bonus:not(.voll)::before{width:85%;background-position:66.6667% 100%;grid-row:auto}\n.p696spiel .p696sp-st.bonus.silber::before{filter:grayscale(1)}\n.p696spiel .p696sp-st.bonus.legende:not(.voll)::before{background-position:100% 100%}\n.p696spiel .p696sp-stempelkarte .p696sp-goldtext{margin:0;border-top:1px dashed #50615b;padding-top:12px;font-size:14px;line-height:1.45}\n.p696spiel .p696sp-mauern2{grid-template-columns:repeat(auto-fit,minmax(45px,1fr));max-width:520px}\n.p696spiel .p696sp-mauern2 li{border:1px solid #485957}\n.p696spiel .p696sp-mauern2 li.ok{border-color:#69b58d;background:#172e25}\n.p696spiel .p696sp-st.bonus.bronze::before{filter:sepia(.5) hue-rotate(-22deg) brightness(.84)}\n\n.p696sp-foil{display:block;position:relative;flex:none;width:26px;aspect-ratio:448/720;overflow:hidden;background:url('./partner/run-foil-patches.webp') 0 0/200% 200% no-repeat}\n.p696sp-foil.silber{background-position:100% 0}\n.p696sp-foil.gold{background-position:0 100%}\n.p696sp-foil.legende{background-position:100% 100%}\n.p696sp-foil.gross{width:min(46vw,30dvh,196px);margin:14px auto;filter:drop-shadow(0 10px 12px #0008)}\n.p696-sheet .p696sp-video-result .p696sp-foil.gross{width:clamp(54px,10vh,88px)}\n.p696sp-packblatt .p696sp-schritt{isolation:isolate;position:relative;background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--licht) 17%,transparent),transparent 68%)}\n.p696sp-packblatt .p696sp-muenze{display:block;width:clamp(66px,13dvh,106px);aspect-ratio:1;margin:14px auto}\n.p696sp-packblatt .p696sp-spielkarte{border-color:var(--licht)}\n@media(prefers-reduced-motion:no-preference){\n .p696sp-schritt.rein .p696sp-foil.gross::after{content:\"\";position:absolute;inset:4% 5%;background:linear-gradient(108deg,transparent 35%,#ffffff59 47%,transparent 56%) 100% 0/350% 100%;animation:p696folienlicht 1s ease-out both}\n .p696sp-schritt.rein :is(.p696sp-spielkarte,.p696sp-muenze){animation:p696enthuellen .54s cubic-bezier(.15,.83,.26,1) both}\n .p696sp-schritt.rein .p696sp-spielkarte:nth-child(2){animation-delay:.12s}\n}\n@keyframes p696folienlicht{to{background-position:0 0}}\n@keyframes p696enthuellen{from{opacity:0;transform:perspective(650px) rotateY(-65deg) scale(.8) translateY(10px)}to{opacity:1;transform:none}}\n\n/* 696: Laufkurve und Vereinsgelände. */\n.p696spiel .p696sp-goldkarte2{\n background:linear-gradient(90deg,#091113f5,#091113ad 40%,transparent 73%),url('./partner/laufkurve.webp') 74% center/cover;\n min-height:164px;align-items:flex-start;justify-content:center;flex-direction:column;gap:10px;border-radius:18px\n}\n.p696spiel .p696sp-platz2{width:auto;height:auto;min-height:44px;flex-direction:row;gap:7px;clip-path:none;border-radius:22px;border:1px solid #ffffff3d;background:#101b1ee6;color:#f0f7f4;padding:0 15px}\n.p696spiel .p696sp-platz2 b{font:750 18px/1 InterV,system-ui,sans-serif}\n.p696spiel .p696sp-platz2::after{content:\"\";width:6px;height:6px;border:solid #abe9d2;border-width:2px 2px 0 0;transform:rotate(45deg);margin-left:4px}\n\n.p696spiel .p696sp-seitenkopf{padding-inline:6px}\n.p696spiel .p696sp-gross-knopf,dialog.p696-sheet.p696sp .p696-btn.p696sp-haupt{background:#aceacb;color:#0c231d;border:0;border-radius:14px;min-height:54px;font:750 17px/1.2 InterV,system-ui,sans-serif;box-shadow:inset 0 1px #ffffff65,inset 0 -2px #1f634629}\n.p696spiel .p696sp-k:has(>.p696sp-zeitenkopf){overflow:hidden;padding:0 16px 16px}\n.p696spiel .p696sp-zeitenkopf{margin:0 -16px 12px;padding:24px 16px;background:linear-gradient(90deg,#0d181afc,#0d181ac9 52%,#0d181a38),url('./partner/stadion-original-nordost.jpg') center 53%/cover}\n.p696spiel .p696sp-sammelkopf{padding:18px 16px;margin:-16px -16px 0;border-radius:16px 16px 0 0;background:linear-gradient(100deg,#101918f5,#101918bf),url('./partner/stadion-weg.webp') center/cover}\n@media(prefers-reduced-motion:no-preference){\n .p696spiel :is(.p696sp-gross-knopf,.p696sp-platz2,.p696-btn.primary),.p696sp-packblatt .p696sp-haupt{transition:transform .16s ease,filter .16s ease}\n .p696spiel :is(.p696sp-gross-knopf,.p696sp-platz2,.p696-btn.primary):active,.p696sp-packblatt .p696sp-haupt:active{transform:scale(.982);filter:brightness(.93)}\n}\n.p696spiel .p696sp-goldkarte2 .p696sp-orange{display:block;color:#ffca91;line-height:1.35;text-shadow:0 1px 3px #000}\n\n/* Die Stickfarbe kennzeichnet das Motiv, die Beschriftung seine Funktion. */\n:is(.p696sp-sonder,.p696sp-spielkarte).violett{--faden:#d9a8ff}\n:is(.p696sp-sonder,.p696sp-spielkarte).eis{--faden:#92c6ff}\n:is(.p696sp-sonder,.p696sp-spielkarte).mint{--faden:#87e8ae}\n:is(.p696sp-sonder,.p696sp-spielkarte).koralle{--faden:#ff9062}\n:is(.p696sp-sonder,.p696sp-spielkarte).bernstein{--faden:#ffd078}\n.p696spiel .p696sp-fach .p696sp-sonder,.p696sp-packblatt .p696sp-spielkarte.sonder{\n position:relative;isolation:isolate;border:1px solid var(--faden);border-radius:12px;\n background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--faden) 26%,transparent),transparent 66%),linear-gradient(145deg,#202933,#0d1218 76%);\n box-shadow:inset 0 0 0 3px #0e1319,0 6px 12px #0005;color:#f6f7fa\n}\n.p696spiel .p696sp-sonder::before,.p696sp-packblatt .p696sp-spielkarte.sonder::before{\n content:\"\";position:absolute;inset:4px;pointer-events:none;border:1px solid color-mix(in srgb,var(--faden) 43%,transparent);border-radius:8px;\n background:linear-gradient(148deg,transparent 23%,#ffffff0d 23.2%,transparent 42%),repeating-linear-gradient(130deg,#ffffff06 0 1px,transparent 1px 5px);z-index:-1\n}\n.p696spiel .p696sp-fach .p696sp-sonder{aspect-ratio:2/3;padding:13px 6px 10px;justify-content:space-between;gap:4px}\n.p696spiel .p696sp-fach .p696sp-sonder .p696sp-lbl,.p696sp-packblatt .p696sp-spielkarte.sonder .p696sp-klein{color:var(--faden);font-size:11px;letter-spacing:.1em}\n.p696spiel .p696sp-sonder .p696sp-item{width:min(19vw,84px);height:min(19vw,84px);filter:drop-shadow(0 4px 3px #0007)}\n.p696spiel .p696sp-fach .p696sp-sonder>b{min-height:2.2em;display:grid;align-content:center}\n.p696sp-packblatt .p696sp-spielkarte.sonder{padding:18px 12px}\n.p696sp-packblatt .p696sp-spielkarte.sonder .p696sp-item{width:88px;height:88px}\n.p696spiel .p696sp-squadgold2{display:grid;grid-template-columns:38px 1fr;gap:6px 10px;background:linear-gradient(105deg,#272720,#131b1c)}\n.p696spiel .p696sp-squadgold2 .p696sp-muenze{width:38px;height:38px}\n.p696spiel .p696sp-squadgold2 .p696sp-heim{color:#ffda77}\n.p696spiel .p696sp-squadgold2 span:last-child{grid-column:1/-1;text-align:left;line-height:1.45}\n.p696spiel .p696sp-mc:not(.leer){clip-path:polygon(50% 0,100% 12%,100% 84%,50% 100%,0 84%,0 12%);background:linear-gradient(140deg,var(--garn),#202b39 44% 56%,var(--garn));display:grid;place-items:center}\n.p696spiel .p696sp-mc:not(.leer)::before{content:\"\";width:13px;height:14px;background:#111b26;clip-path:polygon(27% 0,50% 13%,73% 0,100% 22%,88% 49%,75% 40%,75% 100%,25% 100%,25% 40%,12% 49%,0 22%)}\n.p696spiel .p696sp-bank{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}\n.p696spiel .p696sp-bankkarte{border:1px solid #394447;border-left:4px solid var(--garn);background:linear-gradient(100deg,color-mix(in srgb,var(--garn) 10%,#11181a),#151c20);padding:12px 14px;min-height:50px}\n.p696spiel .p696sp-sk:not(.leer){border:1px solid var(--garn);gap:6px}\n.p696spiel .p696sp-sk:not(.leer) .p696sp-sk-name{font:800 clamp(15px,4vw,20px)/1.1 Heim,'Barlow Condensed',sans-serif;text-wrap:balance;letter-spacing:.02em}\n.p696spiel .p696sp-sk:not(.leer)::before{inset:1px;background:linear-gradient(155deg,transparent 16%,#ffffff0e 16.3%,transparent 32%),linear-gradient(0deg,#101820 0 29%,transparent 59%),repeating-linear-gradient(130deg,#ffffff06 0 1px,transparent 1px 5px),radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--garn) 45%,#152331),#101923 70%)}\n.p696spiel .p696sp-sk:not(.leer):focus-visible::before{inset:5px}\n.p696spiel .p696sp-sk-bild .p696sp-trikot{filter:drop-shadow(0 4px 4px #0006)}\n.p696spiel .p696sp-gross-knopf,dialog.p696-sheet.p696sp .p696-btn.p696sp-haupt{background:linear-gradient(110deg,#b2edcd,#8ddabb);border-radius:12px;box-shadow:inset 0 1px #ffffff69,0 3px 0 #34715d}\n.p696spiel .p696sp-k .p696sp-gross-knopf{background:#192925;color:#b9f1d7;border:1px solid #5b8674;box-shadow:none;min-height:48px}\n.p696spiel :is(.p696sp-kachel,.p696sp-bankkarte,.p696sp-gross-knopf):focus-visible{outline:2px solid #a7f2ce;outline-offset:2px}\n\n/* 0.99.7xx Feedback der Testrunde (Lukas, 23.12.2026) */\n/* Kopf: Angaben unter dem Titel, rechts nur Knöpfe */\n.p696spiel .p696sp-unter{margin:4px 0 0!important;color:#bed0c4!important;font:500 14px/1.35 InterV,system-ui,sans-serif}\n.p696.p696spiel header.p696sp-seitenkopf{align-items:flex-start}\n.p696.p696spiel header.p696sp-seitenkopf .p696sp-kopfrechts{align-self:flex-start;padding-top:2px}\n.p696.p696spiel header.p696sp-seitenkopf button.p696sp-ich{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.22);color:#f1f5ef;cursor:pointer}\n.p696.p696spiel header.p696sp-seitenkopf button.p696sp-zurueck,button.p696sp-zurueck{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:0;border-radius:20px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.22);color:#f1f5ef;font:650 15px/1 InterV,system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}\n/* Zeilen zum Antippen statt unterstrichener Links */\n.p696sp-zeilen{display:grid;gap:8px;margin:12px 0}\n.p696sp-zeilenknopf{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:60px;margin:10px 0 0;padding:12px 16px;border:0;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);color:#f1f5ef;text-align:left;font:inherit;cursor:pointer}\n.p696sp-zeilen .p696sp-zeilenknopf{margin:0}\n.p696sp-zeilenknopf>span:first-child{display:grid;gap:3px;min-width:0}\n.p696sp-zeilenknopf b{font:650 16px/1.25 InterV,system-ui,sans-serif}\n.p696sp-zeilenknopf small{color:#bed0c4;font:500 13px/1.35 InterV,system-ui,sans-serif}\n.p696sp-zeilenknopf .p696sp-pfeil2{flex:none;color:#bbd9b4;font:400 26px/1 system-ui}\n/* Blätter: unten am Rand, „Zurück“ in Daumennähe */\ndialog.p696-sheet.p696sp[open]{position:fixed;inset:auto 0 0 0;margin:0 auto;width:min(560px,100vw);max-width:100vw;max-height:calc(100dvh - max(52px,env(safe-area-inset-top) + 24px));\n  border-radius:22px 22px 0 0;border-width:1px 1px 0;padding:20px 20px max(16px,env(safe-area-inset-bottom))}\n@media(min-width:700px){dialog.p696-sheet.p696sp[open]{inset:0;margin:auto;border-radius:22px;border-width:1px;max-height:88dvh}}\ndialog.p696-sheet.p696sp .p696sp-kopf h3{margin:0 0 6px}\n.p696sp-blattfuss{display:grid;gap:8px;margin-top:6px}\n.p696sp-neben{display:block;width:100%;min-height:48px;margin:6px 0 0;border:0;border-radius:14px;background:transparent;box-shadow:inset 0 0 0 1px rgba(193,225,209,.24);color:#f1f5ef;font:650 16px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696sp-blattfuss .p696-btn{display:block;width:100%;min-height:48px;border-radius:14px;text-align:center}\n/* Regeln in Abschnitten */\n.p696sp-regelteil{border:0!important;border-radius:14px;background:#26312e;margin:8px 0;padding:0!important}\n.p696sp-regelteil>summary{display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:12px 16px!important;font:700 16px/1.25 InterV,system-ui,sans-serif;color:#f1f5ef;list-style:none;cursor:pointer}\n.p696sp-regelteil>summary::-webkit-details-marker{display:none}\n.p696sp-regelteil>summary::after{content:'›';color:#bbd9b4;font:400 24px/1 system-ui;transition:transform .15s}\n.p696sp-regelteil[open]>summary::after{transform:rotate(90deg)}\n.p696sp-regelteil>div{padding:0 16px 14px}\n.p696sp-regelteil p{color:#dfe8e1!important}\n/* Ladezustand: der Tipp ist angekommen */\n.p696spiel button[aria-busy=true],dialog.p696sp button[aria-busy=true]{position:relative;opacity:.75;cursor:progress}\n.p696spiel button[aria-busy=true]::after,dialog.p696sp button[aria-busy=true]::after{content:'';position:absolute;right:14px;top:50%;width:16px;height:16px;margin-top:-8px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:p696sp-dreh .7s linear infinite}\n@keyframes p696sp-dreh{to{transform:rotate(360deg)}}\n/* Pack: wackelt vor dem Öffnen, reißt beim Tipp auf */\n.p696sp-packbuehne{display:grid;place-items:center;margin:8px 0}\n.p696sp-packbuehne .p696sp-pack.gross{transform-origin:50% 92%;animation:p696sp-wackel 2.6s ease-in-out infinite}\n.p696sp-packbuehne.gold .p696sp-pack.gross,.p696sp-packbuehne.legende .p696sp-pack.gross{animation:p696sp-wackel 1.6s ease-in-out infinite;filter:drop-shadow(0 0 18px rgba(232,195,92,.45))}\n.p696sp-packbuehne .p696sp-pack.gross.reisst{animation:p696sp-reiss .9s cubic-bezier(.4,0,.6,1) both}\n@keyframes p696sp-wackel{0%,62%,100%{transform:none}68%{transform:rotate(-4deg)}74%{transform:rotate(4deg)}80%{transform:rotate(-3deg)}86%{transform:rotate(2deg)}92%{transform:rotate(-1deg)}}\n@keyframes p696sp-reiss{0%{transform:none}15%{transform:rotate(-7deg) scale(1.02)}30%{transform:rotate(7deg) scale(1.05)}45%{transform:rotate(-8deg) scale(1.08)}60%{transform:rotate(8deg) scale(1.1);filter:brightness(1.3)}80%{transform:scale(1.22);filter:brightness(1.8)}100%{transform:scale(1.5);opacity:0;filter:brightness(2.4)}}\n.p696sp-schritt.show::before{content:'';position:absolute;left:0;right:0;top:-10%;height:70%;background:radial-gradient(closest-side,rgba(232,195,92,.35),transparent);animation:p696sp-glanz 1.2s ease-out both;pointer-events:none}\n.p696sp-schritt.show{position:relative;overflow-x:clip}\n@keyframes p696sp-glanz{from{opacity:0;transform:scale(.6)}40%{opacity:1}to{opacity:0;transform:scale(1.3)}}\n@media(prefers-reduced-motion:reduce){.p696sp-packbuehne .p696sp-pack.gross,.p696sp-packbuehne .p696sp-pack.gross.reisst,.p696sp-schritt.show::before,.p696spiel button[aria-busy=true]::after,dialog.p696sp button[aria-busy=true]::after{animation:none!important}}\n\n.p696.p696spiel header.p696sp-seitenkopf .p696sp-kopfrechts>button{flex:none}\n.p696spiel [data-hier]{display:grid;place-items:center;min-height:150px;margin:8px 0 12px;border-radius:14px;background:#172321;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);text-align:center;padding:12px;overflow:hidden}\n.p696spiel [data-hier]:has(.run-map){padding:0;display:block}\n.p696.p696spiel header.p696sp-seitenkopf>div:first-child{flex:1 1 0;min-width:0}\n.p696.p696spiel header.p696sp-seitenkopf h1{overflow:hidden;text-overflow:ellipsis}\n/* 0.99.716 Lauf aufzeichnen (Lukas, 23.12.2026): Karte wie man sie kennt, große Zahlen, unterwegs nur Pause, Beenden mit Nachfrage */\n.p696spiel .p696sp-laufkarte{position:relative;height:min(46vh,420px);min-height:240px;margin:6px -16px 0;border:0;border-radius:0;background:#1b2221;overflow:hidden}\n.p696spiel .p696sp-laufkarte.ganz{height:min(40vh,360px)}\n.p696spiel .p696sp-laufkarte>p{margin:0;padding:18px 16px}\n.p696spiel .p696sp-laufkarte .run-map{height:100%}.p696spiel .p696sp-laufkarte .run-map svg{height:100%!important;width:100%!important;object-fit:cover}\n.p696spiel .p696sp-karte-flaeche{position:absolute;inset:0}\n.p696spiel .p696sp-laufkarte .maplibregl-ctrl-attrib{background:#1b2221cc;color:#bed0c4;font-size:11px}.p696spiel .p696sp-laufkarte .maplibregl-ctrl-attrib a{color:#bed0c4}\n.p696spiel .p696sp-laufkarte .maplibregl-ctrl-attrib-button{filter:invert(1)}\n.p696spiel .p696sp-laufpanel{position:relative;margin:-22px -16px 0;padding:20px 16px 8px;background:#1b2221;border-radius:22px 22px 0 0;box-shadow:0 -10px 26px #0007;text-align:center}\n.p696spiel .p696sp-laufstatus{margin:0;color:#bbd9b4;font:700 12px/1.2 InterV,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}\n.p696spiel .p696sp-laufstatus.pause{color:#FF8731}\n.p696spiel .p696sp-laufzahl{margin-top:10px}.p696spiel .p696sp-laufzahl strong{display:block;font:800 clamp(64px,22vw,92px)/.92 BarlowC,'Barlow Condensed',sans-serif;color:#f1f5ef;font-variant-numeric:tabular-nums}\n.p696spiel .p696sp-laufzahl span,.p696spiel .p696sp-laufdrei span{display:block;margin-top:4px;color:#bed0c4;font:700 11px/1.2 InterV,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}\n.p696spiel .p696sp-laufdrei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:16px;padding-top:14px;border-top:1px solid rgba(193,225,209,.14)}\n.p696spiel .p696sp-laufdrei b{display:block;font:800 clamp(26px,8vw,34px)/1 BarlowC,'Barlow Condensed',sans-serif;color:#f1f5ef;font-variant-numeric:tabular-nums}\n.p696spiel .p696sp-laufknoepfe{display:flex;justify-content:center;gap:clamp(24px,10vw,56px);margin:22px 0 10px}\n.p696spiel .p696sp-rund{width:clamp(92px,28vw,112px);height:clamp(92px,28vw,112px);border-radius:50%;border:1px solid #4a5d55;font:800 22px/1 BarlowC,'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.02em;cursor:pointer}\n.p696spiel .p696sp-rund.eins{background:#c7dfbb;color:#17241e;border-color:#c7dfbb}.p696spiel .p696sp-rund.zwei{background:#2e3b37;color:#f1f5ef}\n.p696spiel .p696sp-rund:focus-visible{outline:3px solid #bbd9b4;outline-offset:4px}\n.p696spiel .p696sp-plausi{display:flex;gap:10px;align-items:flex-start;margin:16px 0 4px;padding:12px 14px;border-radius:14px;background:#26312e;text-align:left;font-size:14px;line-height:1.4}\n.p696spiel .p696sp-plausi b{flex:none;color:#bbd9b4}.p696spiel .p696sp-plausi.warn b{color:#FF8731}\n.p696spiel .p696sp-textknopf{display:block;width:100%;min-height:48px;border:0;background:none;color:#bbd9b4;font:650 16px/1 InterV,system-ui,sans-serif;cursor:pointer}\n.p696spiel [data-karte-fehlt]:not([hidden]){margin:10px 0 0}\n/* Bereit: großer Startknopf „Loslaufen“ unter der Karte */\n.p696spiel .p696-setup [data-go=\"start\"].primary{display:block;width:clamp(120px,36vw,140px);height:clamp(120px,36vw,140px);margin:18px auto 8px;border-radius:50%;padding:0 10px;font:800 24px/1.05 BarlowC,'Barlow Condensed',sans-serif;text-transform:uppercase;box-shadow:0 0 0 10px #c7dfbb22;white-space:normal}\n.p696spiel .p696sp-plausi>b{display:inline-block;margin:0;font-weight:800}.p696spiel .p696sp-plausi>span{flex:1;min-width:0}\n.p696spiel .p696sp-laufpanel .p696sp-haupt{display:block;width:100%;min-height:52px;margin:16px 0 4px;border-radius:14px;font-size:17px}\n.p696spiel .p696sp-plausi{display:grid!important;grid-template-columns:auto minmax(0,1fr);column-gap:10px}\n.p696spiel .p696sp-karte-osm{position:absolute;right:8px;bottom:30px;z-index:2;padding:3px 7px;border-radius:8px;background:#1b2221cc;color:#bed0c4;font:500 11px/1.2 InterV,system-ui,sans-serif;text-decoration:none}\n.p696spiel .p696sp-laufkarte.ganz .p696sp-karte-osm{bottom:30px}\n\n/* R1 aus dem Fahrplan (Lukas, 23.12.2026). Klassen: p696sp-inhalt (Pack), -melden, -prueftext, -mitchip, -laden */\n/* Pack: alles auf einmal, jede Sache eine Karte */\n.p696sp-packblatt .p696sp-inhalt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:stretch;max-width:440px;margin:14px auto}\n.p696sp-packblatt .p696sp-inhalt.eine{grid-template-columns:minmax(0,230px);justify-content:center}\n.p696sp-packblatt .p696sp-inhalt>*{width:100%;max-width:none;margin:0;box-sizing:border-box;min-width:0}\n.p696sp-packblatt .p696sp-inhalt.oben>:first-child{grid-column:1/-1}\n.p696sp-packblatt .p696sp-inhalt .p696sp-spielkarte{align-content:center;grid-template-columns:minmax(0,1fr)}\n.p696sp-packblatt .p696sp-inhalt .p696sp-spielkarte.sonder:not(.goldkarte) .p696sp-item{width:72px;height:72px}\n.p696sp-packblatt .p696sp-spielkarte.goldkarte{--faden:#e8c35c;border-color:#e8c35c;padding:18px 10px;gap:4px;min-height:132px}\n.p696sp-packblatt .goldkarte.p696sp-spielkarte.sonder .p696sp-muenze{width:58px;height:58px;margin:0}\n.p696sp-packblatt .goldkarte .p696sp-plus{margin:0!important;font-size:clamp(40px,13vw,58px);line-height:1;white-space:nowrap}\n.p696sp-packblatt .goldkarte .p696sp-goldwort{margin:0!important;font-size:18px;line-height:1;color:var(--sp-gold)!important}\n.p696sp-packblatt .goldkarte .p696sp-klein{color:#e8c35c}\n.p696sp-packblatt .goldkarte.schatz{--faden:#FF8731;border-color:#FF8731;box-shadow:inset 0 0 0 3px #0e1319,0 0 26px #ff873140}\n.p696sp-packblatt .goldkarte.schatz .p696sp-klein{color:#FFB37A}\n.p696sp-packblatt .oben>.goldkarte:first-child{grid-template-columns:auto auto auto;justify-content:center;align-items:center;column-gap:12px;min-height:96px}\n.p696sp-packblatt .oben>.goldkarte:first-child .p696sp-klein{grid-column:1/-1}\n@media(prefers-reduced-motion:no-preference){.p696sp-schritt.rein .p696sp-inhalt>*{animation:p696enthuellen .5s cubic-bezier(.15,.83,.26,1) both;animation-delay:calc(var(--i,0)*90ms)}\n .p696sp-schritt.show .p696sp-inhalt .p696sp-plus{animation-delay:.25s}}\n@media(max-width:360px){.p696sp-packblatt .p696sp-inhalt{gap:8px}.p696sp-packblatt .p696sp-inhalt .p696sp-spielkarte.sonder{padding:14px 8px}}\n/* Regel vor dem Wechsel */\n.p696sp-wechselregel{margin:0 0 12px!important;padding:12px 14px;border-radius:14px;background:#26312e;box-shadow:inset 3px 0 0 #bbd9b4;color:#f1f5ef!important;font:650 15px/1.35 InterV,system-ui,sans-serif}\n.p696sp-wechselregel span{display:block;margin-top:2px;color:#bed0c4;font-weight:500;font-size:14px}\n/* Verlauf: Melden als Knopf */\n.p696spiel .p696sp-melden,.p696spiel .p696sp-gemeldet{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border-radius:22px;font:650 14px/1 InterV,system-ui,sans-serif;white-space:nowrap}\n.p696spiel .p696sp-melden{border:0;background:#2e3b37;box-shadow:inset 0 0 0 1px rgba(193,225,209,.24);color:#f1f5ef;cursor:pointer}\n.p696spiel .p696sp-gemeldet{padding:0 4px;color:#FFB37A}\n.p696spiel :is(.p696sp-melden,.p696sp-gemeldet) svg{flex:none;width:17px;height:17px}\n.p696spiel .p696sp-melden:focus-visible{outline:3px solid #f1f5ef;outline-offset:2px}\n.p696spiel .p696sp-ev .unten{flex-wrap:wrap;row-gap:8px}\n.p696spiel .p696sp-ev .unten>.p696sp-zeile{margin-left:auto}\n/* „Wird geprüft“ mit Grund, Pflichtprüfung */\n.p696spiel .p696sp-prueftext{margin:4px 0!important;padding:10px 12px;border-radius:10px;background:#3a2e24;color:#f0e4d8!important;font-size:14px;line-height:1.4}\n.p696spiel .p696sp-pflicht{margin:0!important;color:#bed0c4;font-size:14px;line-height:1.4}.p696spiel .p696sp-pflicht b{color:#bbd9b4}\n.p696sp-spaeter{display:block;margin-top:2px;color:#FFB37A}\n/* Mannschaftsziel: wofür */\n.p696spiel .p696sp-belohnung{margin:8px 0 0;font-size:15px;line-height:1.35}.p696spiel .p696sp-belohnung span{color:#bed0c4}\n/* Gemeinsamer Lauf: Suche und Chips */\n.p696sp-mitgewaehlt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.p696sp-mitgewaehlt p{margin:0}\n.p696sp-mitchip{display:inline-flex;align-items:center;gap:8px;max-width:100%;min-height:44px;padding:6px 14px;border:0;border-radius:22px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.24);color:#f1f5ef;font:650 15px/1.2 InterV,system-ui,sans-serif;text-align:left;overflow-wrap:anywhere;cursor:pointer}\n.p696sp-mitchip.an{background:#c7dfbb;box-shadow:none;color:#17241e}\n.p696sp-chipzeichen{flex:none;font-size:20px;line-height:1}\n.p696sp-treffer{display:grid;margin:0 0 12px;border-radius:14px;background:#26312e;overflow:hidden}\n.p696sp-treffer button{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 12px;min-height:50px;padding:8px 14px;border:0;border-top:1px solid rgba(193,225,209,.12);background:none;color:#f1f5ef;font:inherit;text-align:left;cursor:pointer}\n.p696sp-treffer button:first-child{border-top:0}.p696sp-treffer small{color:#bed0c4;font-size:13px}\n.p696sp-mitchip:focus-visible,.p696sp-treffer button:focus-visible{outline:3px solid #bbd9b4;outline-offset:-3px}\n/* Ladebildschirm */\n.p696sp-laden{position:relative;flex:1;display:grid;place-items:center;min-height:100%;padding:24px;box-sizing:border-box;background:linear-gradient(180deg,#0e1416d9 0,#121b1c99 45%,#16211ff2),url('./partner/laufkurve.webp') 70% center/cover #121b1c;color:#f1f5ef}\n.p696 .p696sp-laden>.p696sp-zu{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;border:0;background:none;color:#bed0c4;font:400 28px/1 system-ui;cursor:pointer}\n.p696sp-ladeinhalt{width:min(100%,420px);text-align:center}\n.p696 .p696sp-ladeinhalt .p696sp-ladezahl{margin:0;font:800 clamp(130px,46vw,240px)/.8 Heim,'Barlow Condensed',InterV,sans-serif;letter-spacing:-.02em;color:#f1f5ef}\n.p696 .p696sp-ladeinhalt h1{margin:14px 0 34px;font:800 clamp(30px,10vw,46px)/1 Heim,'Barlow Condensed',InterV,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#bbd9b4}\n.p696sp-ladebalken{height:12px;border-radius:6px;background:#34453e;overflow:hidden}.p696sp-ladebalken span{display:block;width:0;height:100%;border-radius:6px;background:#bbd9b4;transition:width .35s ease-out}\n.p696 .p696sp-ladeinhalt .p696sp-ladetext{display:flex;justify-content:space-between;gap:12px;margin:12px 0 0;color:#dfe8e1;font:500 16px/1.35 InterV,system-ui,sans-serif;text-align:left}.p696sp-ladetext b{flex:none;font-variant-numeric:tabular-nums}\n.p696sp-laden.fehler .p696sp-ladebalken,.p696sp-laden.fehler [data-prozent]{display:none}.p696sp-laden .p696sp-gross-knopf{margin-top:20px}\n@media(prefers-reduced-motion:reduce){.p696sp-ladebalken span{transition:none}}\n.p696sp-packkopf{text-align:center}.p696sp-packblatt .p696sp-packkopf h2{margin:0;letter-spacing:0;font:800 32px/1.05 Heim,'Barlow Condensed',InterV,sans-serif;color:var(--licht,#e8c35c);text-wrap:balance}\n.p696sp-packblatt .p696sp-packkopf p{margin:6px 0 0;color:#dfe8e1;font-size:15px;line-height:1.35;text-wrap:balance}\n/* Startpack kompakt, damit Gold, vier Karten und Knopf auf einen Handybildschirm passen */\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer){gap:2px;padding:12px 10px 16px}\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer) .p696sp-sk-bild{aspect-ratio:auto;height:64px}\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer) .p696sp-sk-einheit{min-height:0}\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer) .p696sp-sk-name{min-height:0;padding:5px 0}\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer) .p696sp-sk-wert{font-size:26px;line-height:1}\n.p696sp-packblatt .p696sp-schritt.start .goldkarte{min-height:78px!important;padding-block:10px}.p696sp-packblatt .p696sp-schritt.start .goldkarte .p696sp-muenze{width:46px!important;height:46px!important}\n\n/* Run Club „Aufzeichnen zuverlässig“ (510, Lukas 23.12.2026). Klassen: p696sp-bereit, -mehr, -schalter, .wartet an der Laufkarte */\n/* Karte braucht ihre Größe zum Laden, nimmt aber erst Platz ein, wenn sie da ist */\n.p696spiel .p696sp-laufkarte.wartet{position:absolute!important;left:0;right:0;visibility:hidden;pointer-events:none;margin:0}\n.p696spiel .p696sp-laufkarte.wartet~.p696sp-laufpanel{margin-top:0;box-shadow:none}\n.p696spiel [data-hier].p696sp-laufkarte{display:block;padding:0;box-shadow:none;border-radius:0;margin:6px -16px 0}\n.p696spiel .p696sp-bereit{margin:0;padding:14px 0 4px;text-align:center}\n.p696spiel .p696sp-bereit p{margin:14px 0 0;color:#dfe8e1;font-size:15px;line-height:1.4}\n.p696spiel .p696sp-altseite{position:relative}\n.p696spiel .p696sp-mehr{margin:22px 0 8px}\n.p696spiel .p696sp-mehr .p696sp-lbl{margin:0 0 8px}\n.p696spiel .p696sp-mehr .p696sp-zeilen{margin:0}\n.p696spiel .p696sp-textknopf{text-decoration:none}\n.p696sp-schalter{display:flex!important;flex-direction:row!important;align-items:center;justify-content:space-between;gap:14px;min-height:60px;margin:10px 0 0;padding:10px 16px;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14);color:#f1f5ef;cursor:pointer}\n.p696sp-schalter>span{display:grid;gap:3px;min-width:0;text-align:left}\n.p696sp-schalter b{font:650 16px/1.25 InterV,system-ui,sans-serif}.p696sp-schalter small{color:#bed0c4;font:500 13px/1.35 InterV,system-ui,sans-serif}\n.p696 .p696-sheet .p696sp-schalter input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:52px;height:32px;min-height:0;margin:0;padding:0;border:0;border-radius:16px;background:#4a5d55;cursor:pointer;transition:background .15s}\n.p696 .p696-sheet .p696sp-schalter input[type=checkbox]::after{content:'';position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#f1f5ef;transition:transform .15s} /* design-ausnahme: Schalterknopf */\n.p696 .p696-sheet .p696sp-schalter input[type=checkbox]:checked{background:#8fb487}.p696 .p696-sheet .p696sp-schalter input[type=checkbox]:checked::after{transform:translateX(20px)}\n.p696 .p696-sheet .p696sp-schalter input[type=checkbox]:focus-visible{outline:3px solid #bbd9b4;outline-offset:3px}\n@media(prefers-reduced-motion:reduce){.p696 .p696-sheet .p696sp-schalter input[type=checkbox],.p696 .p696-sheet .p696sp-schalter input[type=checkbox]::after{transition:none}}\n.p696spiel .p696sp-packziel{margin:14px 0 0}.p696spiel .p696sp-packziel:empty{display:none}\n.p696spiel .p696sp-packziel p{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;margin:0;font:600 14px/1.35 InterV,system-ui,sans-serif;color:#f1f5ef}\n.p696spiel .p696sp-packziel b{font-weight:650}.p696spiel .p696sp-packziel p span{color:#bed0c4}\n.p696spiel .p696sp-packziel .p696sp-zielbalken{height:8px;margin:8px 0 0}\n/* Unterwegs etwas weniger Karte, damit Zahlen, Balken, „Beenden“ und der Display-Hinweis auf einen Blick passen */\n.p696spiel #p696route.p696sp-laufkarte:not(.ganz){height:min(36vh,360px)}\n/* Ortskarte ohne eigene Region: Quellenangabe bleibt, ohne unterstrichene Links */\n.p696spiel .p696sp-laufkarte a{text-decoration:none!important}\n@media(max-width:350px){.p696.p696spiel:has(.p696sp-laufkarte) header.p696sp-seitenkopf h1{font-size:20px}}\n/* ===== 0.99.732 Run Club: Packs, Regeln, Aufräumen (511, 512). Eigener Block, nur für die Spielrunde. ===== */\n/* Weihnachtslook der Vorfreude-Packs, Silvester für die Geschenk-Packs: gezeichnete Auflage über der Folie der Stufe, die Wappen bleiben frei */\n.p696sp-foil.weihnacht::before,.p696sp-foil.silvester::before{content:\"\";position:absolute;inset:0;background:center/100% 100% no-repeat}\n.p696sp-foil.bronze.weihnacht{background:transparent url(\"./partner/run-foil-weihnacht.webp\") center/contain no-repeat}\n.p696sp-foil.silber.silvester{background:transparent url(\"./partner/run-foil-silvester.webp\") center/contain no-repeat}\n.p696sp-foil.weihnacht.gross{filter:drop-shadow(0 10px 12px #0008) drop-shadow(0 0 26px #e2474c40)}\n.p696sp-foil.silvester.gross{filter:drop-shadow(0 10px 12px #0008) drop-shadow(0 0 26px #f6d77759)}\n/* Tagespack: kleiner als die anderen, mit einem Band in Salbei */\n.p696sp-foil.tag::before{content:\"\";position:absolute;left:3%;right:3%;top:79%;height:12%;background:linear-gradient(#bbd9b4,#86a87f);box-shadow:0 1px 3px #0009}\n.p696sp-foil.tag.gross{width:min(34vw,24dvh,142px)}\n.p696sp-foil.tag.gross::before{content:\"TAGESPACK\";display:grid;place-items:center;color:#17241e;font:800 clamp(13px,3.9vw,17px)/1 Heim,'Barlow Condensed',Impact,sans-serif;letter-spacing:.09em}\n/* Winterfläche für Anmeldung, Vor dem Start und das offene Pack */\n.p696spiel .p696sp-winter,.p696sp-packblatt.look-weihnacht .p696sp-schritt{background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='200'%3E%3Cg fill='%23fff' fill-opacity='.3'%3E%3Ccircle cx='18' cy='24' r='2'/%3E%3Ccircle cx='74' cy='58' r='1.4'/%3E%3Ccircle cx='132' cy='18' r='1.8'/%3E%3Ccircle cx='104' cy='112' r='2.2'/%3E%3Ccircle cx='38' cy='136' r='1.5'/%3E%3Ccircle cx='148' cy='160' r='1.4'/%3E%3Ccircle cx='66' cy='184' r='1.9'/%3E%3C/g%3E%3C/svg%3E\"),linear-gradient(170deg,#1d3a30,#1b2a2c 55%,#1b2221)}\n.p696spiel .p696sp-winter{border-radius:14px;box-shadow:inset 0 0 0 1px #5d9a7266}\n.p696spiel .p696sp-vorpack.p696sp-winter{padding:16px 16px 14px}\n.p696spiel .p696sp-frueh2.p696sp-winter{padding:14px 16px}\n.p696spiel .p696sp-winter .p696sp-leise,.p696spiel .p696sp-winter .p696sp-lbl,.p696spiel .p696sp-winter span{color:#dfe8e1}\n.p696sp-packblatt.look-weihnacht .p696sp-schritt,.p696sp-packblatt.look-silvester .p696sp-schritt{border-radius:18px;padding:16px 14px}\n.p696sp-packblatt.look-silvester .p696sp-schritt{background:radial-gradient(circle at 16% 12%,#f6d7772e,transparent 34%),radial-gradient(circle at 86% 9%,#2f8bef3d,transparent 36%),radial-gradient(circle at 50% 48%,#f6d77726,transparent 58%),#171d22}\n.p696spiel .p696sp-packkarte.silvester{background:radial-gradient(circle at 8% 10%,#f6d77730,transparent 42%),radial-gradient(circle at 96% 0,#2f8bef38,transparent 44%),#26312e;box-shadow:inset 0 0 0 1px #f6d77766}\n.p696spiel .p696sp-packkarte.tag{box-shadow:inset 0 0 0 1px #bbd9b459}\n.p696spiel .p696sp-packkarte.silvester .p696sp-mp,.p696spiel .p696sp-winter .p696sp-mp{width:44px;height:auto}\n@media(prefers-reduced-motion:no-preference){\n .p696spiel .p696sp-winter,.p696sp-packblatt.look-weihnacht .p696sp-schritt{animation:p696sp-schnee 14s linear infinite}\n}\n@keyframes p696sp-schnee{to{background-position:0 200px,0 0}}\n/* Schallmauern: 5 und 10 km in einer Karte */\n.p696spiel .p696sp-mauerblock+.p696sp-mauerblock{margin-top:16px;padding-top:14px;border-top:1px dashed #50615b}\n.p696spiel .p696sp-mauerblock .p696sp-mauern2{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}\n.p696spiel .p696sp-mauerblock .p696sp-mauern2 li{min-width:0;padding-left:2px;padding-right:2px;text-align:center}\n/* Teamfeed als Blatt */\n.p696sp textarea[name=text]{width:100%;box-sizing:border-box;min-height:92px;resize:vertical;font:inherit;font-size:16px}\n.p696sp [data-feedfoto-wahl][hidden]{display:none!important}\n.p696sp-feed{display:grid;gap:12px;margin-top:14px}\n.p696sp-feed:empty{display:none}\n.p696sp-feed article{padding:12px 14px;border-radius:14px;background:var(--sp-flaeche)}\n.p696sp-feed article p{margin:6px 0 0;overflow-wrap:anywhere}\n.p696sp-feed article small{color:var(--sp-leise);font-size:13px}\n.p696sp-feed .p696sp-bild,.p696sp [data-feedbild]{display:block;width:100%;max-height:52dvh;object-fit:contain;margin:10px 0 0;border-radius:12px}\n.p696sp [data-feedbild][hidden],.p696sp [data-fotoweg][hidden]{display:none!important}\n/* „Zurück“ bleibt auch unter vielen Beiträgen sichtbar */\ndialog.p696sp[aria-label=\"Beitrag teilen\"] .p696sp-blattfuss{position:sticky;bottom:calc(-1*max(16px,env(safe-area-inset-bottom)));z-index:2;margin:10px -20px 0;padding:10px 20px max(16px,env(safe-area-inset-bottom));background:#1b2221;box-shadow:0 -1px 0 #3a4a45}\n/* Leiste der Spielrunde: Rahmen nach innen, sonst schneidet der Rand ihn ab */\n.p696.p696spiel[data-eingabe=tastatur]>nav button:focus-visible{outline:3px solid #bbd9b4;outline-offset:-3px}\n/* ===== Run Club, zweiter Handytest (Lukas, 23.12.2026). Eigener Block, nur für die Spielrunde. ===== */\n/* Statusleiste: Der Abstand gehört zur Hülle und bleibt beim Scrollen stehen. Vorher steckte er im Seitenkopf und rollte mit weg. */\n@media(max-width:500px){\n dialog.p696.p696spiel[open]{padding-top:env(safe-area-inset-top)}\n .p696spiel>.p696sp-laden{margin-top:calc(-1*env(safe-area-inset-top))}\n}\n/* Pack-Balken unterwegs: eigene Fläche unter den Zahlen */\n.p696spiel .p696sp-packziel{padding:12px 14px;border-radius:14px;background:#26312e;text-align:left}\n.p696spiel .p696sp-packziel .p696sp-packkopf{align-items:baseline}\n.p696spiel .p696sp-packkopf strong{font:800 20px/1 BarlowC,'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#f1f5ef}\n.p696spiel .p696sp-packkopf strong.bronze{color:#d39767}.p696spiel .p696sp-packkopf strong.silber{color:#d6dedb}.p696spiel .p696sp-packkopf strong:is(.gold,.legende){color:#f6d777}\n.p696spiel .p696sp-packziel .p696sp-zielbalken{height:10px;margin:8px 0;background:#3a4a45}\n.p696spiel .p696sp-packziel .p696sp-packnotiz{margin:4px 0 0;color:#bed0c4;font-weight:500;font-size:13px}\n.p696spiel .p696sp-packziel .p696sp-packnotiz:first-child{margin:0;font-size:14px}\n/* Vor dem Start: Warnkasten ganz oben, Haken als eigene große Zeile */\n.p696sp-warnung{display:grid;gap:6px;margin:0 0 18px;padding:16px;border-radius:14px;background:#3a2e24;box-shadow:inset 0 0 0 2px #FF8731;color:#f0e4d8}\n.p696sp-warnung b{color:#f1f5ef;font:800 25px/1.08 Heim,'Barlow Condensed',Impact,sans-serif;letter-spacing:.01em}\n.p696sp-warnung span{font:600 16px/1.35 InterV,system-ui,sans-serif}\n.p696 .p696-sheet .p696sp-parallel{display:flex;flex-direction:row;align-items:center;gap:14px;min-height:64px;margin:10px 0 0;padding:10px 16px!important;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 2px #FF8731;color:#f1f5ef;cursor:pointer}\n.p696 .p696-sheet .p696sp-parallel:has(:checked){box-shadow:inset 0 0 0 2px #8fb487}\n.p696sp-parallel>span{display:grid;gap:3px;min-width:0;text-align:left}\n.p696sp-parallel b{font:650 17px/1.25 InterV,system-ui,sans-serif}.p696sp-parallel small{color:#bed0c4;font:500 13px/1.35 InterV,system-ui,sans-serif}\n.p696 .p696-sheet .p696sp-parallel input{flex:none;width:28px;height:28px;min-height:0;margin:0;padding:0}\n/* „Wird geprüft“: kleines Schild am eigenen Eintrag, der Grund klappt auf */\n.p696spiel .p696sp-marken:has(.p696sp-pruefschild:not([open])){align-items:center}.p696spiel .p696sp-marken:has(.p696sp-pruefschild[open]){align-items:flex-start}\n.p696spiel .p696sp-pruefschild[open]{flex-basis:100%}\n.p696spiel .p696sp-pruefschild{flex:1 1 auto;border:0;padding:0;margin:0}\n.p696spiel .p696sp-pruefschild summary{display:inline-flex;align-items:center;min-height:44px;padding:0;list-style:none;cursor:pointer}\n.p696spiel .p696sp-pruefschild summary::-webkit-details-marker{display:none}\n.p696spiel .p696sp-pruefschild summary .p696sp-marke::after{content:\"›\";display:inline-block;margin-left:6px;transform:rotate(90deg)}\n.p696spiel .p696sp-pruefschild[open] summary .p696sp-marke::after{transform:rotate(-90deg)}\n/* Läufe, die noch auf dem Gerät liegen */\n.p696spiel .p696sp-warteliste{display:grid;gap:10px;margin:22px 0 8px}\n.p696spiel .p696sp-warteliste h3{margin:0;font:700 17px/1.2 InterV,system-ui,sans-serif;letter-spacing:0}\n.p696spiel .p696sp-warteliste p{margin:4px 0 0;color:#dfe8e1;font-size:14px;line-height:1.4}\n/* Zahlen, Pack-Balken und „Beenden“ passen auch mit Statusleiste ohne Wischen auf ein Handy */\n@media(max-width:500px){\n .p696spiel #p696route.p696sp-laufkarte:not(.ganz){height:clamp(120px,24dvh,260px);min-height:0}\n .p696spiel .p696sp-laufkarte:not(.ganz)~.p696sp-laufpanel{padding-top:14px}\n .p696spiel .p696sp-laufpanel:not(.ziel) .p696sp-laufzahl{margin-top:6px}\n .p696spiel .p696sp-laufpanel:not(.ziel) .p696sp-laufzahl strong{font-size:clamp(56px,18vw,76px)}\n .p696spiel .p696sp-laufpanel:not(.ziel) .p696sp-laufdrei{margin-top:10px;padding-top:10px}\n .p696spiel .p696sp-packziel{margin-top:10px;padding:10px 14px}\n .p696spiel .p696sp-laufpanel:not(.ziel) .p696sp-laufknoepfe{margin:12px 0 8px}\n .p696spiel .p696sp-laufpanel:not(.ziel) .p696sp-rund{width:92px;height:92px}\n}\n/* „Karte für deine Gegend anfordern“ steht vor dem Start und im Ziel, unterwegs lag es halb unter den Zahlen */\n.p696spiel .p696sp-laufkarte:not(.ganz):not([data-hier])~[data-karte-fehlt]{display:none}\n\n/* ===== Run Club: gemeinsam nur zur selben Zeit (517). Eigener Block, nur für das Blatt „Gemeinsamer Lauf“. ===== */\n.p696sp-hinweis.p696sp-achtung{color:var(--sp-text)!important;font-weight:600;padding-left:12px;box-shadow:inset 3px 0 0 #e58a3c}\n\n/* ===== Abnahme vor der Winterrunde (Lukas, 23.12.2026) ===== */\n/* Der Reset der App setzt margin auf 0, am Rechner klebte das Fenster oben links */\n@media(min-width:701px){dialog.p696.p696spiel[open]{margin:auto}}\n/* Link im Fließtext ohne Unterstreichung, mit genug Tippfläche */\n.p696sp-textlink{display:inline-block;padding:4px 0;color:#bbd9b4;font-weight:700;text-decoration:none}\n/* Ohne Straßenkarte steht „Karte für deine Gegend anfordern“ vor dem Panel und darf nicht darunter verschwinden */\n.p696spiel [data-karte-fehlt]:not([hidden])+.p696sp-laufpanel{margin-top:0}\n.p696spiel [data-karte-fehlt]:not([hidden]){margin:10px 0}\n/* Anmeldung: ein fehlender Pflichtpunkt ist direkt am Haken zu sehen */\n.p696spiel .p696sp-haken.fehlt{outline:2px solid #FF8731;outline-offset:6px;border-radius:6px}\n/* .n2 gibt es in der App auch als Spalte, der Fächer bleibt eine Reihe */\n.p696spiel .p696sp-fach{flex-direction:row}\n/* Namen auf dem Podium ganz zeigen, notfalls in zwei Zeilen */\n.p696spiel .p696sp-pname{white-space:normal;overflow-wrap:anywhere;text-align:center;font-size:15px;line-height:1.15;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}\n/* Haken in der Spielrunde einheitlich in Salbei */\n.p696spiel input[type=checkbox],.p696-sheet.p696sp input[type=checkbox]{accent-color:#bbd9b4}\n/* Auswahlfelder mit Fokus: Die App färbte die Schrift dunkel, auf Anthrazit war der Name nicht zu lesen */\nhtml body:not(#_) :is(.p696spiel,.p696-sheet.p696sp) :is(select,select:focus){color:#f1f5ef!important;background-color:#26312e!important}\n/* Langer Verlauf: ab der neunten Karte erst zeichnen, wenn sie ins Bild kommt */\n.p696spiel .p696sp-evliste>.p696sp-ev:nth-child(n+9){content-visibility:auto;contain-intrinsic-size:auto 128px}\n\n/* ===== Run Club: Spielerfotos (520). Eigener Block. Ohne Foto bleibt alles wie vorher, in Listen stehen die Anfangsbuchstaben. ===== */\n.p696sp-sf:not(.p696sp-portrait){position:absolute;inset:0}\n.p696sp-sf:not(.p696sp-portrait).da{overflow:hidden;border-radius:10px 10px 0 0;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent)}\n.p696 .p696sp-sf img,.p696-sheet .p696sp-sf img,.p696sp-sf img{display:block;width:100%;height:100%;max-width:none;margin:0;object-fit:cover;object-position:50% 12%}\n.p696sp-foto{position:relative}\n.p696sp-packblatt .p696sp-foto:has(.da){width:104px;height:112px}\n/* Mit Foto ist das Bildfeld höher, in einem Squad dann bei allen Karten gleich */\n.p696sp-sk:not(.leer) .p696sp-sk-bild:has(.da),.p696sp-skgitter:has(.p696sp-sk-bild .da) .p696sp-sk:not(.leer) .p696sp-sk-bild,.p696sp-paar:has(.p696sp-sk-bild .da) .p696sp-sk:not(.leer) .p696sp-sk-bild{aspect-ratio:1.08}\n.p696sp-packblatt .p696sp-inhalt .p696sp-sk:not(.leer) .p696sp-sk-bild:has(.da),.p696sp-packblatt .p696sp-inhalt:has(.p696sp-sk-bild .da) .p696sp-sk:not(.leer) .p696sp-sk-bild{height:116px}\n.p696sp-portrait{--garn:#4a5d55;flex:none;display:grid;place-items:center;box-sizing:border-box;width:36px;height:36px;overflow:hidden;border:2px solid var(--garn);border-radius:50%;background:#34453e;color:#f1f5ef;font:800 14px/1 'Barlow Condensed',Arial,sans-serif;font-style:normal;letter-spacing:.02em}\n.p696sp-portrait.bronze{--garn:#d9925f}.p696sp-portrait.silber{--garn:#c5d6e2}.p696sp-portrait.gold{--garn:#e6c15a}\n.p696sp-portrait.gross{width:56px;height:56px;font-size:21px}\n.p696sp-wahl .p696sp-portrait{width:40px;height:40px}\n.p696spiel .p696sp-liste2 li{grid-template-columns:30px 36px minmax(0,1fr) auto}\n@media(max-width:360px){.p696spiel .p696sp-liste2 li{grid-template-columns:24px 32px minmax(0,1fr) auto;padding:0 8px}.p696sp-liste2 .p696sp-portrait{width:32px;height:32px;font-size:13px}}\n.p696sp-hakeninfo{display:block;margin-top:3px;color:#bed0c4;font-size:13px;line-height:1.35}\n/* Schalter in „Dein Bereich“ */\n.p696sp-fotozeile{margin:0 0 12px}\n.p696sp-wippe{position:relative;flex:none;width:52px;height:32px;border-radius:16px;background:#4a5d55;transition:background .15s}\n.p696sp-wippe::after{content:'';position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#f1f5ef;transition:transform .15s} /* design-ausnahme: Schalterknopf */\n[aria-checked=true]>.p696sp-wippe{background:#8fb487}[aria-checked=true]>.p696sp-wippe::after{transform:translateX(20px)}\n@media(prefers-reduced-motion:reduce){.p696sp-wippe,.p696sp-wippe::after{transition:none}}\n/* Hochladen für die Spielleitung */\n.p696sp-fotoblatt [hidden]{display:none!important}\n.p696sp-fotozahlen{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}\n.p696sp-fotozahl{padding:8px 12px;border-radius:12px;background:var(--sp-flaeche);box-shadow:inset 3px 0 0 #4a5d55;font-size:14px}\n.p696sp-fotozahl b{font:800 20px/1 Heim,'Barlow Condensed',Impact,sans-serif}.p696sp-fotozahl.gut{box-shadow:inset 3px 0 0 #8fb487}.p696sp-fotozahl.warm{box-shadow:inset 3px 0 0 #e58a3c}\n.p696sp-fotoreihe{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:8px;margin:6px 0 14px;padding:0}\n.p696sp-fotoreihe li{display:flex;align-items:center;gap:12px;min-width:0;padding:8px;border-radius:12px;background:var(--sp-flaeche)}\n.p696-sheet .p696sp-fotoreihe img,.p696sp-fotoreihe li>i{flex:none;display:grid;place-items:center;width:52px;height:60px;margin:0;border-radius:8px;object-fit:cover;object-position:50% 12%;background:#34453e;font-style:normal}\n.p696sp-fotoreihe li>div{display:grid;gap:2px;flex:1;min-width:0}.p696sp-fotoreihe b,.p696sp-fotoreihe small{overflow-wrap:anywhere}.p696sp-fotoreihe small{color:#bed0c4;font-size:13px;line-height:1.3}\n.p696-sheet .p696sp-fotoreihe select{width:100%;min-width:0;min-height:44px;margin:4px 0 0}\n.p696sp-fotoliste .p696sp-liste li{gap:10px}\n\n/* 696 Spielschicht, Stufen 6 bis 8 (endspiel.js): Endstand 23, Angriffe 09, 18, 19, 20, Angriff auf dich 24 und 25, Doppelpass 32. Präfix p696es. */\n.p696es-buehne{position:relative;overflow:hidden;border-radius:16px;padding:22px 14px 16px;text-align:center;background:#1b2221;isolation:isolate}\n.p696es-buehne::before{content:'';position:absolute;inset:-60% -40% auto;height:190%;z-index:-1;background:repeating-conic-gradient(from 0deg at 50% 46%,rgba(230,193,90,.13) 0 9deg,transparent 9deg 18deg);-webkit-mask-image:radial-gradient(closest-side,#000 20%,transparent 78%);mask-image:radial-gradient(closest-side,#000 20%,transparent 78%)}\n.p696spiel .p696es-sieger{margin:0;color:#ffda77;font:800 clamp(38px,12vw,56px)/1 Heim,'Barlow Condensed',sans-serif;overflow-wrap:anywhere;text-wrap:balance}\n.p696es-buehne>p{margin:8px 0 14px!important;color:#dfe8e1;font-size:16px}.p696es-buehne>p b{color:#f1f5ef}\n.p696spiel .p696es-marke{display:inline-block;margin:0 0 8px;padding:5px 14px;border:2px dashed #e6c15a;border-radius:9px;background:#121817;color:#f1f5ef;font:800 20px/1 Heim,'Barlow Condensed',sans-serif}\n.p696es-ich{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;padding:10px 16px;border-radius:14px;background:#1c3a63;box-shadow:inset 0 0 0 2px #2F8BEF;color:#f1f5ef}\n.p696es-ich .p696sp-heim{font-size:22px;white-space:nowrap}\n.p696es-drei{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n.p696es-drei>div{display:grid;gap:2px;justify-items:center;padding:12px 4px;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696es-drei b{font-size:clamp(24px,7vw,30px);line-height:1}.p696es-drei span{color:#bed0c4;font-size:clamp(12px,3.4vw,13px);letter-spacing:-.01em}\n.p696spiel .p696es-buehne .p696sp-pname{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.15;overflow-wrap:anywhere;font-size:clamp(14px,4vw,16px)}\n.p696spiel .p696es-ehrungen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0;margin:0;list-style:none}\n.p696es-ehrungen li{display:grid;gap:4px;align-content:start;min-width:0;padding:12px;border-radius:12px;border-top:4px solid #e6c15a;background:#26312e;hyphens:auto}\n.p696es-ehrungen li.ich{background:#1c3a63}.p696es-ehrungen .p696sp-heim{color:#ffda77;font-size:18px;line-height:1.05}\n.p696es-wer{font-weight:650;overflow-wrap:anywhere}\n.p696spiel .p696es-listen{border:0;border-radius:14px;background:#26312e;padding:0 16px}.p696spiel .p696es-listen[open]{padding-bottom:14px}\n.p696spiel .p696es-listen>summary{padding:0;display:flex;align-items:center;justify-content:space-between;min-height:54px;font-weight:650;list-style:none;cursor:pointer}\n.p696es-listen>summary::-webkit-details-marker{display:none}.p696es-listen>summary::after{content:'›';color:#bbd9b4;font:400 24px/1 system-ui}.p696es-listen[open]>summary::after{transform:rotate(90deg)}\n.p696es-listen>summary:focus-visible{outline:3px solid #bbd9b4;outline-offset:2px;border-radius:14px}\n/* Blätter der Angriffe */\n/* Angriff: Hauptknopf in Salbei mit oranger Kante, Orange nur als Rand (CI_ANTHRAZIT) */\ndialog.p696-sheet.p696sp .p696-btn.p696sp-haupt.p696es-angriff{box-shadow:inset 0 1px #ffffff69,0 4px 0 #FF8731}\ndialog.p696-sheet.p696sp .p696-btn.p696sp-haupt.p696es-angriff:is([data-leer],:disabled){opacity:.5;box-shadow:none}\n.p696es-kartekopf{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:center;margin:6px 0 10px}\n.p696es-kartekopf .p696sp-item{width:64px;height:64px}.p696es-kartekopf b{display:block;font:800 24px/1.05 Heim,'Barlow Condensed',sans-serif;text-transform:uppercase}.p696es-kartekopf span{color:#bed0c4;font-size:14px;line-height:1.4}\n.p696es-ziele span .p696sp-wahltext{display:grid;gap:2px}.p696es-ziele .p696sp-wahltext small{font-size:13px;font-weight:500}.p696es-ziele .p696es-vor{display:none}.p696es-ziele input:checked+span .p696es-vor{display:block}\n.p696es-ziele .p696es-pl{flex:none;min-width:1.2em;font:800 22px/1 Heim,'Barlow Condensed',sans-serif;color:#bed0c4}\n.p696es-ziele .p696es-gold{flex:none;margin-left:auto;font-variant-numeric:tabular-nums}\n.p696es-ziele label.zu>span{opacity:.62;cursor:not-allowed;border-style:dashed}\n.p696es-ziele input:checked+span{border-color:#FF8731!important;background:#3a2e24!important}.p696es-ziele input:checked+span::before{background:#FF8731!important}\n.p696es-ergebnis{outline:0;text-align:center;padding:6px 0}\n.p696sp .p696es-stempel{width:max-content;max-width:100%;box-sizing:border-box;margin:18px auto 22px!important;padding:8px 18px;border:4px solid #FF8731;border-radius:10px;color:#FF8731!important;font:italic 800 clamp(34px,11vw,54px)/1 Heim,'Barlow Condensed',sans-serif!important;text-transform:uppercase;letter-spacing:.01em;transform:rotate(-5deg)}\n.p696sp .p696es-stempel.blau{border-color:#5ba6ff;color:#8cc2ff!important}\n.p696es-stempel.rein{animation:p696es-stempel .42s cubic-bezier(.2,.9,.3,1.15) both}\n@keyframes p696es-stempel{from{opacity:0;transform:rotate(-14deg) scale(2)}60%{opacity:1}to{transform:rotate(-5deg) scale(1)}}\n.p696es-paar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}\n.p696es-paar>div{display:grid;gap:3px;justify-items:center;padding:12px 6px;border-radius:14px;background:#26312e;box-shadow:inset 0 0 0 1px rgba(193,225,209,.14)}\n.p696es-paar .p696sp-klein{margin:0!important;text-transform:uppercase;overflow-wrap:anywhere}.p696es-paar .p696sp-heim{font-size:30px;line-height:1}\n.p696es-diff{font-weight:700;color:#bbd9b4}.p696es-paar .minus .p696es-diff{color:#FFB37A}\n.p696es-schild{display:grid;place-items:center;margin:6px 0 0}.p696es-schild .p696sp-item{width:96px;height:96px}\n.p696es-ergebnis>.p696sp-muenze{width:84px;height:84px;margin:10px auto}\n.p696es-rot{width:86px;height:122px;margin:14px auto 18px;border-radius:9px;background:linear-gradient(150deg,#f2594c,#c22a22);box-shadow:0 12px 24px #0008,inset 0 0 0 2px #ffffff30;transform:rotate(9deg)}\n.p696es-rot.rein{animation:p696es-rot .5s cubic-bezier(.2,.9,.3,1.1) both}@keyframes p696es-rot{from{opacity:0;transform:translateY(70px) rotate(-12deg)}to{transform:rotate(9deg)}}\n.p696sp .p696es-wort{margin:4px 0 12px!important;color:#FF8731!important;font:italic 800 clamp(34px,11vw,52px)/1 Heim,'Barlow Condensed',sans-serif!important;text-transform:uppercase}.p696sp .p696es-wort.hell{color:#f1f5ef!important}\n.p696es-ergebnis h4{margin:4px 0;font-size:24px}\n.p696es-wahl{margin:12px 0;text-align:left}.p696es-wahl label{position:relative;display:block;margin:0!important;padding:5px;border-radius:14px;cursor:pointer;min-width:0}\n.p696-sheet .p696es-wahl input{position:absolute;opacity:0;width:1px!important;height:1px!important;min-height:0!important;padding:0;margin:0;pointer-events:none}\n.p696es-wahl .p696sp-sk{height:100%;box-sizing:border-box}.p696es-wahl label.zu{opacity:.5;cursor:not-allowed}\n/* Die Karte ist mit clip-path ausgeschnitten: Auswahl und Fokus stehen am Feld darum */\n.p696spiel .p696es-wahl.p696sp-skgitter,.p696sp .p696es-wahl.p696sp-skgitter{grid-template-columns:repeat(2,minmax(0,1fr))}\n.p696es-wahl label:has(:checked){background:#3a2e24;box-shadow:0 0 0 3px #FF8731}.p696es-wahl label:has(:focus-visible){outline:3px solid #bbd9b4;outline-offset:4px}\n.p696es-eine .p696sp-sk{width:min(56vw,190px);margin:0 auto 12px}\n.p696es-zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left}.p696es-zeile b{font-size:24px}\n.p696es-schutz{display:grid;grid-template-columns:30px minmax(0,1fr);gap:12px;align-items:center;text-align:left}.p696es-blatt.p696es-blatt.p696es-blatt .p696es-schutz svg{width:28px;height:28px;color:#8cc2ff;stroke:#8cc2ff}.p696es-blatt.p696es-blatt.p696es-blatt .p696es-schutz svg path{stroke:#8cc2ff;fill:none}dialog.p696es-blatt:focus{outline:0}\n.p696es-pass span{color:var(--sp-leise);font-size:14px}.p696es-pass select{width:100%;min-height:48px;margin-top:6px;font-size:16px}\n/* Verlauf, Squad */\n.p696spiel .p696es-ev{display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center;border-left:4px solid #FF8731}.p696spiel .p696es-ev.ab{border-left-color:#5ba6ff}\n.p696es-ev .p696sp-item{width:44px;height:44px}\n.p696spiel [data-lauert] .p696sp-item{flex:none;width:40px;height:40px}\n.p696spiel .p696es-sperre{border-left:4px solid #e4574b}\n@media(max-width:359px){.p696spiel .p696es-ehrungen{grid-template-columns:1fr}.p696es-paar .p696sp-heim{font-size:26px}}\n@media(prefers-reduced-motion:reduce){.p696es-stempel.rein,.p696es-rot.rein{animation:none}}\n";document.head.appendChild(s);})();
