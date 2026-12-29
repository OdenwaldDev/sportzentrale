 case 33:
  marks=field(98,11,104,39);
  path=l===1?'M56 159 L150 30':'M150 159 L150 30';
  if(l===1)alt='M244 159 L150 30';
  if(l===2){marks+=field(183,76,68,34);alt='M150 159 L217 93'}
  label=l===2?'Lang und kurz im Wechsel':l?'Zwei Winkel auf dasselbe Feld':'In das entfernte Feld passen';break;
 case 44:
  marks=cone(97,88)+cone(203,88);
  path='M150 146 H97 A58 58 0 0 1 97 30 H203 A58 58 0 0 1 203 146 Z';
  if(l===2)alt='M150 146 H203 A58 58 0 0 0 203 30 H97 A58 58 0 0 0 97 146 Z';
  label=l===2?'Richtung und Fuß wechseln':'Locker um beide Marken';break;
 case 7:
  marks=[44,89,134].map(y=>cone(150,y)).join('');
  path='M150 167 C216 136 208 117 150 111 S90 71 150 66 S210 32 150 14';
  label='Im Slalom um drei Markierungen';break;
 case 2:case 9:case 40:
  marks=cone(92,43)+cone(208,43);
  path=w!==2&&l?'M123 160 Q169 159 181 132 L143 15':'M150 160 L150 15';
  label=w!==2&&l?'Seitlich vorlegen und durch das Tor spielen':'Durch das Hütchentor spielen';break;
 case 8:
  marks=cone(150,94)+(l===2?cone(169,30)+cone(251,30):'');
  path='M150 162 Q150 126 186 112 T210 13';
  if(l)alt='M150 162 Q150 126 114 112 T90 13';
  if(l===2)marks+=cone(49,30)+cone(131,30);
  label=l?'Abwechselnd rechts und links vorbei':'Links antäuschen, rechts vorbei';break;
 case 22:
  marks=field(139,16,22,22);path='M80 159 L150 27';
  if(l)alt='M220 159 L150 27';
  label=l?'Zwei Winkel, ein Ziel':'Flach zur Zielmarkierung';break;
 case 23:
  marks=l?field(125,20,50,42):field(91,13,118,65);
  path='M150 162 L150 41';if(l===2)alt='M104 108 L150 41';
  label='Der Ball bleibt im Feld liegen';break;
 case 27:case 42:
  marks='<path d="M56 19H244" stroke="#dadfd4" stroke-width="9"/>';
  // Die Ballmitte bleibt einen Radius vor der Unterkante der Wand.
  path=w===42&&l?'M136 158 L150 35 L164 158':'M94 158 L150 35 L206 158';
  label=w===42&&l?(l===2?'Fünf Direktpässe im Fußwechsel':'Fünf Direktpässe'):'Pass an die Wand und Rückweg';break;
 case 38:case 50:
  marks=field(44,14,61,36)+field(195,14,61,36);
  if(w===50)marks+='<path d="M39 52V9H261V52" fill="none" stroke="white" stroke-width="3"/>';
  path='M150 158 L74 33';if(l)alt='M150 158 L226 33';
  label=l?'Im Wechsel links und rechts':'Beispiel für die linke Seite';break;
 case 51:
  if(l===1){
   marks='<path d="M15 159H285" stroke="white"/>';
   path='M60 148 Q82 64 115 148 Q156 55 203 86';
   phases=['Aufsprung','Fangen'];label='Seitenansicht · Leicht hochspielen, einmal aufspringen lassen und fangen';
  }else if(l===2){
   marks=cone(191,36)+cone(257,80);
   path='M150 140 Q150 140 150 140 Q202 97 247 34';
   phases=['Übersteiger','Mitnahme'];label='Erst über den ruhenden Ball steigen. Dann schräg durch das Hütchentor mitnehmen.';
  }else{
   path='M75 90 Q110 90 150 90 Q150 90 150 90';
   phases=['Rollen','Umkreisen'];label='Mit der Sohle rollen und stoppen. Der andere Fuß kreist um den ruhenden Ball.';
  }
  break;
 case 46:
  marks=[27,90,153].map(y=>cone(100,y)+cone(200,y)).join('')+(l===2?field(107,9,86,40):'');
  path='M150 158 L150 27';label=l===2?'Am Ende in der Zone stoppen':'Im Korridor bleiben';break;
 default:return '';
 }
 return '<details class="sj-weg"'+(w===5&&l!==1?' data-kreise':'')+(w===29&&l===1?' data-tempo':'')+'><summary>Ballweg ansehen</summary><figure><svg class="'+((w===5||w===51)&&l===1||[1,4,10,12,21,31,32,35,39,43,45,47,49].includes(w)?'sj-seite':'sj-rasen')+'" role="img" aria-label="'+label+'" viewBox="0 0 300 180">'+
  marks+
  [path,alt].filter(Boolean).map((route,i)=>'<path data-route d="'+route+'" stroke="'+(i?'#ffcd90':'#f5fff7')+'" stroke-dasharray="5 5" stroke-width="2.3" stroke-linecap="round" fill="none"/>').join('')+
  '<g data-ball><circle cy="3" r="11" fill="#06241c" opacity=".48"/><image href="fitness/spielball.webp" x="-11" y="-11" width="22" height="22"/></g></svg><figcaption>'+label+'</figcaption></figure>'+
  (w===42&&l?'<output class="sj-pass" data-wechsel="'+(l===2?'ja':'nein')+'"></output>':'')+
  (phases||[4,12,21].includes(w)?'<div class="sj-kontakte" role="group" aria-label="Ballkontakte ansehen"><button type="button" data-anfang aria-pressed="true">Start</button>'+
   (phases||(w===4?['Aufsprung',...Array.from({length:1+2*l},(_,i)=>l===2?(i%2?'Links ':'Rechts ')+(i+1):'Kontakt '+(i+1)),'Fangen']:['Aufsprung','Fußkontakt',w===12?'Landung':l?'Fangen':'Flug'])).map((name,i)=>'<button type="button" data-kontakt="'+i+'" aria-pressed="false">'+name+'</button>').join('')+'</div>':'')+
  '<button type="button" data-playweg>Ballweg abspielen</button></details>';
}
function svWegStart(root,foto=false){
 const box=root.querySelector('.sj-weg');if(!box)return;
 const play=box.querySelector('[data-playweg]'),ball=box.querySelector('[data-ball]'),paths=[...box.querySelectorAll('[data-route]')];
 const pass=box.querySelector('.sj-pass');
 if(pass){
  const first=paths[0],back=first.cloneNode(false);
  back.setAttribute('d','M164 158 L150 35 L136 158');
  paths.push(back,first,back,first);
 }
 let fotoBall;
 if(foto){
  // Die Kurven liefern nur Koordinaten. Im Artikel bewegen sich lokale Fotos.
  const source=box.querySelector('svg'),stage=document.createElement('div');
  stage.className='sj-feld '+source.getAttribute('class');
  stage.setAttribute('role','img');stage.setAttribute('aria-label',source.getAttribute('aria-label'));
  function place(tag,cls,x,y,w,h){
   const el=document.createElement(tag);el.className=cls;
   Object.assign(el.style,{left:x/3+'%',top:y/1.8+'%',width:w/3+'%',height:h/1.8+'%'});
   stage.append(el);return el;
  }
  for(const g of source.querySelectorAll('g:not([data-ball])')){
   const m=g.transform.baseVal.getItem(0).matrix;
   const disk=place('img','sj-teller',m.e-6,m.f-6,12,12);
   disk.alt='';disk.loading='lazy';disk.src='fitness/markierung.webp';
  }
  for(const r of source.querySelectorAll('rect'))place('span','sj-zone',...['x','y','width','height'].map(k=>Number(r.getAttribute(k))));
  if(box.hasAttribute('data-kreise'))stage.querySelectorAll('.sj-zone').forEach(el=>el.style.borderRadius='50%');
  for(const line of source.querySelectorAll('path:not([data-route])')){
   const [x,y,t,z]=line.getAttribute('d').match(/\d+/g).map(Number);
   if(line.getAttribute('d').includes('V'))place('span','sj-tor',x,t,z-x,y-t);
   else if(y===92)place('span','sj-linie',x,91,t-x,2);
   else if(line.getAttribute('d').includes('H'))place('span',y===19?'sj-linie':'sj-boden',x,y,t-x,y===19?5:180-y);
  }
  fotoBall=place('img','sj-kugel',0,0,22,22);
  fotoBall.alt='';fotoBall.loading='lazy';fotoBall.src='fitness/spielball.webp';
  source.replaceWith(stage);
 }
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,index=0,step=0,offset=0;
 const contacts=[...box.querySelectorAll('[data-kontakt]')];
 let stops=[];
 const fractions=Array.from({length:9},(_,i)=>i/8);
 if(contacts.length){
  // Die Teilstrecken enden exakt am Aufsprung und am Fuß.
  const path=paths[0],parts=path.getAttribute('d').split(' Q'),probe=path.cloneNode(false);
  const at=n=>{
   probe.setAttribute('d',parts.slice(0,n+1).join(' Q'));
   return probe.getTotalLength()/path.getTotalLength();
  };
  fractions.length=1;
  for(let i=1;i<parts.length;i++){
   const prev=fractions.at(-1),end=at(i),steps=i===parts.length-1?4:2;
   for(let j=1;j<=steps;j++)fractions.push(prev+(end-prev)*j/steps);
   stops.push(fractions.length-1);
  }
 }
 const initial=box.querySelector("[data-anfang]");
 if(initial)initial.onclick=e=>{e.stopPropagation();reset()};
 function select(n){initial?.setAttribute("aria-pressed",String(n===0));contacts.forEach((b,i)=>b.setAttribute('aria-pressed',String(stops[i]===n)))}
 contacts.forEach((b,i)=>b.onclick=e=>{
  e.stopPropagation();offset=0;stop();step=stops[i];move(fractions[step]);select(step);
 });
 function move(fraction){
  if(pass){
   const text='Pass '+(index+1)+' von 5'+(pass.dataset.wechsel==='ja'?(index%2?' · Links':' · Rechts'):'');
   if(pass.textContent!==text)pass.textContent=text;
  }
  const route=paths[index],p=route.getPointAtLength(fraction*route.getTotalLength());
  if(fotoBall){fotoBall.style.left=(p.x-11)/3+'%';fotoBall.style.top=(p.y-11)/1.8+'%'}
  else ball.setAttribute('transform','translate('+p.x+' '+p.y+')');
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;
  play.textContent=motion.matches?'Nächste Position':offset?'Fortsetzen':'Ballweg abspielen';
 }
 function reset(){offset=0;stop();index=step=0;select(0);if(box.open)move(0)}
 box.ontoggle=reset;reset();
 play.onclick=e=>{
  e.stopPropagation();
  if(frame){stop();return}
  if(motion.matches){
   if(step===fractions.length-1){index=(index+1)%paths.length;step=0}else step++;
   move(fractions[step]);select(step);return;
  }
  if(stops.length&&step>0&&step<fractions.length-1&&!offset){
   const i=stops.indexOf(step);
   if(i>=0)offset=box.hasAttribute('data-tempo')?[1250,1900][i]:950*(i+1);
  }
  select(-1);step=0;play.textContent='Anhalten';
  const start=performance.now()-offset;
  function tick(now){
   if(!box.open||!box.isConnected||!box.getClientRects().length||document.hidden||motion.matches){stop();return}
   offset=Math.max(0,now-start);
   if(stops.length){
    const moment=box.hasAttribute('data-tempo')?(offset<1250?offset/1250:offset<1900?1+(offset-1250)/650:2+(offset-1900)/1250):offset/950,i=Math.floor(moment);
    if(i>=stops.length){move(1);select(stops.at(-1));offset=0;stop();return}
    const from=i?fractions[stops[i-1]]:0,to=fractions[stops[i]],mix=Math.min(1,(moment-i)/(box.hasAttribute('data-tempo')?1:.68));
    move(from+(to-from)*mix);select(mix===1?stops[i]:-1);
    frame=requestAnimationFrame(tick);return;
   }
   const elapsed=offset/(pass?1600:2800);
   index=Math.min(paths.length-1,Math.floor(elapsed));move(Math.min(1,(elapsed-index)*(pass?1:1.12)));
   if(elapsed>=paths.length){offset=0;stop()}else frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 };
}
function svTechnikAbgleich(key,cleared=false){
 document.querySelectorAll('.sv-jahr').forEach(box=>box.technikAbgleich?.(key,cleared));
}
window.addEventListener('storage',e=>{
 if(e.key===null||e.key.startsWith('sv:technik:'))svTechnikAbgleich(e.key,e.key===null);
});
window.addEventListener('pageshow',e=>{if(e.persisted)svTechnikAbgleich(null)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)svTechnikAbgleich(null)});
function svWochenplan(host,art,diary=false){
 const [year,week]=svPlanWoche(), box=document.createElement('details');
 const uid=typeof SVU!=='undefined'&&SVU?.id,key=uid?'sv:technik:'+uid+':'+art+':'+year:null;
 let saved={},persist=false,legacy=false,active=Math.min(week,52),level=0,allowed=false,error='';
 let snapshot=null;
 const balanceImage=['einbeinstand','einbein_marken','einbein_sohle'];
 const balanceAlt=left=>(left?'Stand auf dem linken Bein, linke Hand an der Stütze':'Stand auf dem rechten Bein, rechte Hand an der Stütze')+
  ['. Der freie Fuß ist angehoben.','. Die freie Fußspitze berührt die äußere der beiden Marken.','. Die freie Fußsohle liegt auf dem Ball.'][level];
 function loadYear(raw){
  const obj=raw===null?{}:JSON.parse(raw);
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error();
  saved=obj;persist=obj.version===2;legacy=raw!==null&&!persist;snapshot=raw;
 }
 try{if(key)loadYear(localStorage.getItem(key))}catch{}
 const months=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
 const ends=[5,9,14,18,22,27,31,35,40,44,48,52];
 const month=w=>ends.findIndex(x=>w<=x);
 const done=w=>[1,2,3].includes(saved[w])?saved[w]:0;
 function passRecords(){
  return Object.entries(saved).filter(([k,n])=>/^pass_[23]_/.test(k)&&practiceDate(k.slice(7),year,todayKey())&&Number.isInteger(n)&&n>=0&&n<=5)
   .map(([k,n])=>k[5]+k.slice(7).replaceAll('-','')+n).sort().join('');
 }
 function practiceDate(d,season,today){
    if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today)return false;
    const time=new Date(d+'T12:00:00Z');
    if(!Number.isFinite(+time)||time.toISOString().slice(0,10)!==d)return false;
    // Already a Berlin calendar date. The Thursday sets its ISO year.
    time.setUTCDate(time.getUTCDate()+4-(time.getUTCDay()||7));
    if(time.getUTCFullYear()!==Number(season))return false;
    return true;
 }
 function journal(record,season,datesOnly=false){
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const dates=new Map();
  for(let w=1;w<=52;w++){
   if(![1,2,3].includes(record[w]))continue;
   for(let i=1;i<=record[w];i++){
    const first=record['d'+w+'_'+i],extra=record['ueb'+w+'_'+i];
    for(const d of new Set([first,...(Array.isArray(extra)?extra:[])])){
    if(!practiceDate(d,season,today))continue;
    if(!dates.has(d))dates.set(d,[]);
    dates.get(d).push([w,i,d!==first]);
    }
   }
  }
  if(datesOnly)return {dates};
  const groups=new Map();
  for(const date of [...dates.keys()].sort().reverse()){
   const m=date.slice(0,7);
   if(!groups.has(m))groups.set(m,[]);
   groups.get(m).push(date);
  }
  if(!groups.size)return {dates,html:''};
  const max=Math.max(...Array.from(groups.values(),g=>g.length));
  const entry=(date,w,i,again)=>{
   const label=svVereinsAufgabe(w)+' · Stufe '+i+(again?' · Wiederholt':'');
   if(record!==saved||season!==year){
    const value=record[checkKey(w,i,date)];
    return '<li>'+label+(Number.isInteger(value)&&gefuehl[value]?'<small>'+gefuehl[value]+'</small>':'')+'</li>';
   }
   return '<li><button type="button" data-logday="'+date+'" data-logweek="'+w+'" data-logstage="'+i+'">'+label+(einschaetzung(w,i,date)?'<small>'+einschaetzung(w,i,date)+'</small>':'')+'</button></li>';
  };
  const html='<section class="sj-log"><h4>Deine Übungstage</h4><small>Nur datierte Einträge. Jeder Tag zählt einmal.</small>'+
   Array.from(groups,([m,days])=>'<details><summary><span>'+months[Number(m.slice(5))-1]+' '+m.slice(0,4)+'</span><b>'+days.length+(days.length===1?' Tag':' Tage')+'</b><i aria-hidden="true" style="width:'+100*days.length/max+'%"></i></summary>'+
    days.map(d=>'<div><b>'+d.slice(8)+'.'+d.slice(5,7)+'.</b><ul>'+dates.get(d).map(([w,i,again])=>entry(d,w,i,again)).join('')+'</ul></div>').join('')+'</details>').join('')+'</section>';
  return {dates,html};
 }
 function monatsverlauf(log){
  if(!key||uid!==SVU?.id)return '';
  const groups=new Map();
  for(const date of [...log.dates.keys()].sort().reverse()){
   const month=date.slice(0,7);
   if(!groups.has(month))groups.set(month,{days:0,items:new Map()});
   const group=groups.get(month);group.days++;
   for(const [w,stage] of log.dates.get(date)){
    if(stage>done(w))continue;
    const item=group.items.get(w)||{days:new Set(),stage:0};
    item.days.add(date);item.stage=Math.max(item.stage,stage);
    group.items.set(w,item);
   }
  }
  if(!groups.size)return '';
  return '<details class="sj-months"><summary>Übungen nach Monat</summary>'+Array.from(groups,([m,g])=>{
   const title=months[Number(m.slice(5))-1]+' '+m.slice(0,4);
   return '<details><summary>'+title+' · '+g.days+(g.days===1?' Übungstag':' Übungstage')+'</summary>'+
    Array.from(g.items,([w,item])=>'<button type="button" data-monthstage="'+w+'" data-stage="'+item.stage+'"><span>'+svVereinsAufgabe(w)+'</span><small>'+item.days.size+(item.days.size===1?' Tag':' Tage')+' · Stufe '+item.stage+' ansehen</small></button>').join('')+'</details>';
  }).join('')+'</details>';
 }
 function vierWochen(log){
  if(!key||uid!==SVU?.id)return '';
  const heute=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const tag=86400000,jetzt=Date.parse(heute+'T12:00Z');
  const start=jetzt-((new Date(jetzt).getUTCDay()+6)%7+21)*tag;
  const iso=ms=>new Date(ms).toISOString().slice(0,10);
  const daten=new Map(log.dates);
  if(svPlanWoche(new Date(start))[0]<year){
   try{
    const alt=JSON.parse(localStorage.getItem(key.slice(0,-4)+(year-1)));
    if(alt?.version===2)for(const [d,werte] of journal(alt,year-1,true).dates)daten.set(d,werte);
   }catch{}
  }
  let tage=0,wieder=0;
  const aufgaben=new Map();
  const zeilen=Array.from({length:4},(_,w)=>{
   const montag=start+w*7*tag;
   const felder=Array.from({length:7},(_,i)=>{
    const datum=iso(montag+i*tag),liste=daten.get(datum);
    const erneut=liste?.some(e=>e[2]);
    if(liste)tage++;
    for(const [w,stufe] of liste||[]){
     const eintrag=aufgaben.get(w)||{tage:new Set(),stufe:0};
     eintrag.tage.add(datum);
     eintrag.stufe=Math.max(eintrag.stufe,stufe);
     aufgaben.set(w,eintrag);
    }
    if(erneut)wieder++;
    const art=erneut?'wiederholt':liste?'geübt':datum>heute?'offen':'ohne Eintrag';
    return '<td data-tag="'+art+'" aria-label="'+datum.split('-').reverse().join('.')+', '+art+'"><span>'+Number(datum.slice(8))+'</span></td>';
   }).join('');
   return '<tr><th scope="row">'+iso(montag).slice(8)+'.'+iso(montag).slice(5,7)+'.</th>'+felder+'</tr>';
  }).join('');
  if(!tage)return '';
  const details='<details class="sj-bilanz"><summary>Geübte Aufgaben ('+aufgaben.size+')</summary>'+
   Array.from(aufgaben,([w,x])=>'<p><b>'+svVereinsAufgabe(w)+'</b><span>'+x.tage.size+(x.tage.size===1?' Tag':' Tage')+' · Bis Stufe '+x.stufe+'</span></p>').reverse().join('')+'</details>';
  return '<section class="sj-wochen"><h4>Deine letzten vier Wochen</h4><table aria-label="Übungstage bis heute"><thead><tr><th>Ab</th>'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+zeilen+'</tbody></table><small>'+tage+(tage===1?' Übungstag':' Übungstage')+(wieder?' · '+wieder+(wieder===1?' Tag':' Tage')+' mit Wiederholung':'')+'</small>'+details+'</section>';
 }
 function zielTage(ab,archiv){
  if(!key||uid!==SVU?.id||!['a','b'].includes(art))return new Map();
  const dates=journal(saved,year,true).dates;
  if(!ab)return dates;
  const prefix=key.slice(0,-4),first=Number(ab.slice(0,4))-1;
  try{
   for(const k of Object.keys(localStorage)){
    if(!k.startsWith(prefix)||!/^[0-9]{4}$/.test(k.slice(prefix.length)))continue;
    const y=Number(k.slice(-4));
    if(y<first||y>=year)continue;
    let old;
    try{old=JSON.parse(localStorage.getItem(k))}catch{continue}
    if(!old||typeof old!=='object'||Array.isArray(old))continue;
    for(const [date,entries] of journal(old,y,true).dates)if(date>=ab){
     dates.set(date,entries);
     if(archiv&&old.version===2)archiv.set(date,old);
    }
   }
  }catch{}
  return dates;
 }
 const formerTeams=art==='senior'?['a','b']:art==='a'?['b']:[];
 const formerName=team=>team==='a'?'A-Jugend':'B-Jugend';
 const archivePrefix=team=>team?'sv:technik:'+uid+':'+team+':':key.slice(0,-4);
 function historyView(previous=''){
  if(previous&&!formerTeams.includes(previous))return '';
  if(!key||SVU?.id!==uid)return '';
  try{
   const prefix=archivePrefix(previous);
   const years=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&/^[0-9]{4}$/.test(k.slice(prefix.length))&&Number(k.slice(-4))<year+(previous?1:0)).sort().reverse();
   if(previous&&!years.length)return '';
   return years.map(k=>{
    const y=k.slice(-4);
    let old;
    try{old=JSON.parse(localStorage.getItem(k))}catch{}
    const label=(previous?formerName(previous)+' ':'')+y;
    const erase='<button data-erase="'+y+'"'+(previous?' data-vorjahr="'+previous+'"':'')+'>'+(previous?label:'Jahr '+y)+' löschen</button>';
    if(!old||typeof old!=='object'||Array.isArray(old))return '<details><summary>'+label+' · Nicht lesbar</summary>'+erase+'</details>';
    if(previous&&old.version!==2)return '';
    const weeks=SV_WOCHEN.map((_,i)=>i+1).filter(w=>[1,2,3].includes(old[w]));
    const pin=old.version===2&&old.lesezeichen;
    const validPin=Number.isInteger(pin?.w)&&pin.w>=1&&pin.w<=52&&[1,2,3].includes(pin.stage)&&
      (old[pin.w]===undefined||[0,1,2].includes(old[pin.w])&&old[pin.w]<pin.stage);
    const showPin=validPin&&!done(pin.w);
    const pinStand=showPin&&weeks.includes(pin.w)?'<small>Stufe '+old[pin.w]+' geschafft</small>':'';
    const savedLink=showPin?'<button type="button" data-archiv="'+pin.w+'" data-stufe="'+pin.stage+'" data-old-pin><small>Lesezeichen · KW '+pin.w+' · Stufe '+pin.stage+'</small><span>'+svVereinsAufgabe(pin.w)+'</span>'+pinStand+'<small>Aufgabe öffnen ›</small></button>':'';
    const full=weeks.filter(w=>old[w]===3).length;
    const again=weeks.filter(w=>merkstufe(old,w)>0);
    const stamp=w=>Number.isSafeInteger(old['t'+w])&&old['t'+w]>0&&old['t'+w]<=Date.now()?old['t'+w]:0;
    const advanced=weeks.filter(w=>done(w)>old[w]);
    const archiveRow=w=>{
     const aktuell=done(w);
     const stage=aktuell?einstieg(w)+1:merkstufe(old,w)||Math.min(3,old[w]+1);
     if(showPin&&pin.w===w&&pin.stage===stage)return '';
     const nochmal=aktuell?repeat(w)||aktuell===3:again.includes(w)||old[w]===3;
     const stand=aktuell?'<small class="sj-heute">'+(previous?(art==='senior'?'Senioren':'A-Jugend')+' ':'')+year+' · Stufe '+aktuell+' eingetragen</small>':'';
     const ziel=nochmal?'Stufe '+stage+' wiederholen':'Weiter mit Stufe '+stage;
     const detail=advanced.includes(w)?'<small class="sj-heute">Stufe '+old[w]+' → '+aktuell+' · '+(previous?(art==='senior'?'Senioren':'A-Jugend')+' ':'')+year+'</small>':'<small>KW '+w+' · Stufe '+old[w]+' geschafft</small>'+stand;
     return '<button type="button" data-archiv="'+w+'" data-stufe="'+stage+'"><span>'+svVereinsAufgabe(w)+'</span>'+detail+'<small>'+ziel+' ›</small></button>';
    };
    const gains=advanced.length?'<section class="sj-gains"><h4>Höhere Stufe erreicht</h4>'+advanced.map(archiveRow).join('')+'</section>':'';
    const list=weeks.filter(w=>!advanced.includes(w)).sort((a,b)=>Number(again.includes(b))-Number(again.includes(a))||stamp(b)-stamp(a)||b-a).map(archiveRow).join('');
    return '<details class="sj-archiv"><summary>'+label+' · '+weeks.length+' von 52 Wochen</summary>'+
      '<div class="sj-stat"><div><strong>'+weeks.length+'</strong>Aufgaben</div><div><strong>'+full+'</strong>Stufe 3</div><div><strong>'+again.length+'</strong>Vorgemerkt</div></div>'+
      savedLink+technikJahrblick(journal(old,y,true).dates,y,old)+journal(old,y).html+(previous?'<p>Dein Stand bleibt auf diesem Gerät. Für '+(art==='senior'?'die Senioren':'die A-Jugend')+' zählt nur, was du dort abhakst.</p>':'<p>Öffne eine Aufgabe im aktuellen Jahr. Dein bisheriger Stand bleibt im Archiv. Erst wenn du eine Stufe abhakst, zählt sie für '+year+'.</p>')+list+gains+erase+'</details>';
   }).join('');
  }catch{return ''}
 }
 function merkstufe(record,w){
  const max=record[w],target=record['r'+w];
  if(![1,2,3].includes(max))return 0;
  if(target===true)return max;
  return Number.isInteger(target)&&target>=1&&target<=max?target:0;
 }
 const repeat=w=>merkstufe(saved,w)>0;
 // Eine abgeschlossene Stufe ist noch kein Zeichen für Sicherheit.
 function letzteStufenwahl(w){
  const n=done(w);
  if(!n)return null;
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const extra=saved['ueb'+w+'_'+n];
  const last=[saved['d'+w+'_'+n],...(Array.isArray(extra)?extra:[])].filter(d=>practiceDate(d,year,today)).sort().at(-1);
  const rating=last&&saved['check_'+w+'_'+n+'_'+last];
  return [0,1,2].includes(rating)?{stage:n,rating,date:last}:null;
 }
 const einstieg=w=>{
  if(repeat(w))return merkstufe(saved,w)-1;
  const n=done(w);
  if(!n||n===3)return Math.min(2,n);
  const last=letzteStufenwahl(w);
  return last&&last.rating<2?n-1:n;
 };
 const choose=w=>{active=w;level=einstieg(w)};
 function bookmark(){
  const pin=saved.lesezeichen;
  return Number.isInteger(pin?.w)&&pin.w>=1&&pin.w<=52&&[1,2,3].includes(pin.stage)&&done(pin.w)<pin.stage?pin:null;
 }
 function aufgabenVerlauf(log){
  if(!done(active))return '';
  const stages=[[],[],[]],days=new Set();
  for(const date of [...log.dates.keys()].sort()){
   for(const [w,i] of log.dates.get(date)){
    if(w!==active)continue;
    stages[i-1].push(date);days.add(date);
   }
  }
  const short=d=>d.split('-').reverse().join('.');
  return '<details class="sj-etappen"><summary>Dein Weg · '+(days.size?days.size+(days.size===1?' Übungstag':' Übungstage'):'Stufe '+done(active))+'</summary>'+
   stages.map((dates,i)=>{
    const text=dates.length?(dates.length===1?'Geübt am '+short(dates[0]):dates.length+' Tage · zuletzt '+short(dates.at(-1))):i+1===done(active)?'Abgehakt, Datum fehlt':'Kein eigener Eintrag';
    return '<button data-etappe="'+i+'" aria-pressed="'+(level===i)+'"><span>Stufe '+(i+1)+'</span><small>'+text+'</small></button>';
   }).join('')+'</details>';
 }
 function weiter(log){
  const weeks=SV_WOCHEN.map((_,i)=>i+1).filter(done);
  const latest=new Map();
  for(const date of [...log.dates.keys()].sort()){
   for(const [w] of log.dates.get(date))latest.set(w,date);
  }
  const time=w=>Number.isSafeInteger(saved['t'+w])&&saved['t'+w]>0&&saved['t'+w]<=Date.now()?saved['t'+w]:0;
  const order=weeks.slice().sort((a,b)=>(latest.get(b)||'').localeCompare(latest.get(a)||'')||time(b)-time(a));
  const again=order.filter(repeat);
  return {weeks,again,recent:order,next:again[0]||order.find(w=>done(w)<3),latest};
 }
 function technikEinschaetzungen(days,record=saved){
  const paare=new Map();
  for(const date of [...days.keys()].sort()){
   for(const [w,stage] of days.get(date)){
    const label=einschaetzung(w,stage,date,record);
    if(!label)continue;
    const k=w+':'+stage;
    const pair=paare.get(k)||{w,stage,first:{date,label},history:[]};
    pair.history.push({date,label});
    pair.last={date,label};paare.set(k,pair);
   }
  }
  return paare;
 }
 function technikVergleich(days){
  const paare=technikEinschaetzungen(days);
  const rows=[...paare.values()].filter(r=>r.first.date!==r.last.date)
   .sort((a,b)=>b.last.date.localeCompare(a.last.date)||a.w-b.w||b.stage-a.stage);
  if(!rows.length)return '';
  function item({w,stage,first,last,history}){
   const diff=gefuehl.indexOf(last.label)-gefuehl.indexOf(first.label);
   const wechsel=history.length>=3&&history.some((x,i)=>i>0&&i<history.length-1&&
    (gefuehl.indexOf(x.label)-gefuehl.indexOf(first.label))*(gefuehl.indexOf(x.label)-gefuehl.indexOf(last.label))>0);
   const frage=wechsel?(art==='b'?'Wann hat es besser geklappt? Zeig deinem Trainer einen Versuch.':
    art==='a'?(history.some(x=>x.label===gefuehl[2])?'Was war bei den sicheren Versuchen anders?':'Wann fiel dir die Übung leichter?')+' Denk an Tempo, Platz oder Gegnerdruck.':
    'Unter welchen Bedingungen gelang dir die Übung leichter? Probier sie im Training noch einmal aus.'):
    diff<0?'Was war diesmal anders? Zeig deinem Trainer, an welcher Stelle es schwieriger wurde.':
    diff===0?(last.label===gefuehl[2]?'Was hat dir an beiden Tagen geholfen?':'Welchen Schritt möchtest du dir noch einmal zeigen lassen?'):
    art==='b'?'Was hat dir diesmal geholfen? Zeig es beim nächsten Training.':
    art==='a'?'Was hast du verändert? Woran merkst du im Spiel, wann das passt?':
    'Was hat sich für dich verändert? Was davon möchtest du im Training beibehalten?';
   const wert=x=>'<div><time datetime="'+x.date+'">'+x.date.split('-').reverse().join('.')+'</time><strong>'+x.label+'</strong></div>';
   const previous=history.at(-2);
   const recent=wechsel&&previous.label!==last.label?
    '<small class="sj-zuletzt">Vorher am <time datetime="'+previous.date+'">'+previous.date.split('-').reverse().join('.')+'</time> · '+previous.label+'</small>':'';
   const timeline=history.length<3?'':'<details class="sj-timeline"><summary>Alle '+history.length+' Einschätzungen</summary><ol>'+
    history.map(x=>'<li><time datetime="'+x.date+'">'+x.date.split('-').reverse().join('.')+'</time><span>'+x.label+'</span></li>').join('')+'</ol></details>';
   return '<section><h5>'+svVereinsAufgabe(w)+' · Stufe '+stage+'</h5><div class="sj-paar">'+wert(first)+wert(last)+'</div>'+recent+timeline+'<p>'+frage+'</p>'+
    '<button type="button" data-revisit="'+w+'" data-stage="'+stage+'">Stufe '+stage+' ansehen</button></section>';
  }
  return '<div class="sj-vergleich"><h4>So schätzt du dich ein</h4><small>Deine erste und letzte Einschätzung auf derselben Stufe.</small>'+item(rows[0])+
   (rows.length>1?'<details><summary>Weitere Vergleiche ('+(rows.length-1)+')</summary>'+rows.slice(1).map(item).join('')+'</details>':'')+'</div>';
 }
 function technikJahrblick(days,season,record=saved){
  if(!days.size)return '';
  const dates=[...days.keys()].sort(),weeks=new Set(),repeatDays=new Set(),tasks=new Set();
  for(const date of dates){
   const monday=new Date(date+'T12:00:00Z');
   monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
   weeks.add(monday.toISOString().slice(0,10));
   for(const [w,,again] of days.get(date)){
    tasks.add(w);
    if(again)repeatDays.add(date);
   }
  }
  const stat=(n,one,many)=>'<div><strong>'+n+'</strong>'+(n===1?one:many)+'</div>';
  const fmt=d=>d.split('-').reverse().join('.');
  const improved=[...technikEinschaetzungen(days,record).values()].filter(r=>
   r.first.date!==r.last.date&&gefuehl.indexOf(r.last.label)>gefuehl.indexOf(r.first.label))
   .sort((a,b)=>b.last.date.localeCompare(a.last.date)||a.w-b.w||b.stage-a.stage);
  const row=r=>'<li><strong>'+svVereinsAufgabe(r.w)+' · Stufe '+r.stage+'</strong><br><small>'+r.first.label+' → '+r.last.label+'</small></li>';
  return '<details class="sj-jahrblick"><summary>Mein Technikjahr '+season+'</summary><small>'+
   fmt(dates[0])+(dates.length>1?' bis '+fmt(dates.at(-1)):'')+' · Nur datierte Einträge</small>'+
   '<div class="sj-stat">'+stat(days.size,'Übungstag','Übungstage')+stat(weeks.size,'Woche','Wochen')+stat(tasks.size,'Aufgabe','Aufgaben')+'</div>'+
   (repeatDays.size?'<p>An '+(repeatDays.size===1?'einem Tag':repeatDays.size+' Tagen')+' hast du bereits geübte Stufen wiederholt.</p>':'')+
   (improved.length?'<h4>Hier fühlst du dich sicherer</h4><small>Deine erste und letzte Einschätzung je Stufe</small><ul>'+improved.slice(0,3).map(row).join('')+'</ul>'+
   (improved.length>3?'<details><summary>Weitere Stufen ('+(improved.length-3)+')</summary><ul>'+improved.slice(3).map(row).join('')+'</ul></details>':''):'')+'</details>';
 }
 function progress(log,{weeks,again,recent,next}){
  if(!weeks.length)return '';
  const full=weeks.filter(w=>done(w)===3).length;
  const days=log.dates;
  const others=[...new Set([...again,...recent,...weeks])].filter(w=>w!==next);
  const recentDays=[...days.keys()].sort().reverse().slice(0,7);
  const last=new Map();
  for(const date of [...days.keys()].sort()){
   for(const [w,stage] of days.get(date))last.set(w,{w,stage,date});
  }
  // Orientierung im eigenen Journal, kein Belastungsziel.
  const cutoff=Date.parse(todayKey())-14*86400000;
  const revisit=again.length?null:[...last.values()].filter(x=>Date.parse(x.date)<=cutoff)
    .sort((a,b)=>a.date.localeCompare(b.date)||a.w-b.w)[0];
  const reminder=revisit?'<section class="sj-revisit"><h4>Mal wieder ansehen?</h4><button type="button" data-revisit="'+revisit.w+'" data-stage="'+revisit.stage+'"><strong>'+svVereinsAufgabe(revisit.w)+'</strong><small>Stufe '+revisit.stage+' · Zuletzt geübt am '+revisit.date.split('-').reverse().join('.')+'</small></button></section>':'';
  const jump=w=>'<button data-jump="'+w+'"><span>'+svVereinsAufgabe(w)+'</span><small>'+(repeat(w)?'Wiederholen':done(w)===3?'Geschafft':'Weiter mit')+' · Stufe '+(einstieg(w)+1)+' ›</small></button>';
  const badges=[['Erster Kontakt',weeks.length,1,'Aufgabe'],['Drangeblieben',days.size,3,'verschiedene Tage'],['Feinschliff',full,5,'Aufgaben auf Stufe 3']];
  return `<details class="sj-progress"><summary>Meine Entwicklung</summary>
   ${next?'<p>'+(again.length?'Zur Wiederholung vorgemerkt':'Hier kannst du anknüpfen')+'</p>'+jump(next):''}
   <div class="sj-stat"><div><strong>${weeks.length}</strong>${weeks.length===1?'Aufgabe':'Aufgaben'}</div><div><strong>${full}</strong>Stufe 3</div><div><strong>${again.length}</strong>Vorgemerkt</div></div>
   ${technikJahrblick(days,year)}
   ${technikVergleich(days)}
   ${reminder}
   <h4>Meine Abzeichen</h4>
   ${badges.map(([name,value,target,label],i)=>`<div class="sj-medal ${value>=target?'earned':''}"><div><b>${name}</b><small>${value>=target?'Erreicht · ':''}${Math.min(value,target)} / ${target} · ${label}</small></div></div>`).join('')}
   <p>Es zählen deine eigenen Einträge. Pausen kosten dich nichts.</p>
   ${recentDays.length?'<h4>Zuletzt abgehakt</h4><div class="sj-dates">'+recentDays.map(d=>'<details><summary><time datetime="'+d+'">'+d.slice(8)+'.'+d.slice(5,7)+'.</time></summary>'+
    Array.from(days.get(d),([w,stage])=>'<button type="button" data-daystage="'+w+'" data-stage="'+stage+'"><span>'+svVereinsAufgabe(w)+'</span><small>Stufe '+stage+' ansehen</small></button>').join('')+'</details>').join('')+'</div>':''}
   ${vierWochen(log)}
   ${monatsverlauf(log)}
   ${log.html}
   ${others.length?'<h4>Weitere Aufgaben</h4>'+others.map(jump).join(''):''}</details>`;
 }
 function startStage(){
  choose(active);
  const pin=bookmark();
  if(pin?.w===active)level=pin.stage-1;
 }
 startStage();
 box.className='sv-jahr';
 box.innerHTML='<summary>Mein Technikjahr <span></span></summary><div></div>';
 host.append(box);
 const body=box.querySelector('div');
 let goal=null;
 function showGoal(){
  body.querySelector('.sj-ziel')?.remove();
  if(!goal||goal.kw!==active||!box.open||uid!==SVU?.id){goal=null;return}
  const title=body.querySelector('.sj-title');if(!title)return;
  const panel=document.createElement('aside'),label=document.createElement('small'),text=document.createElement('p'),back=document.createElement('button');
  panel.className='sj-ziel';label.textContent='Dein Ziel vom Trainerteam';
  text.textContent=goal.text;back.type='button';back.textContent='Zurück zu meinen Lernzetteln';
  back.onclick=ev=>{
   ev.stopPropagation();
   if(goal&&uid===SVU?.id&&panel.isConnected)goal.back();
  };
  const reflection=document.createElement('details');
  reflection.className='sj-selbst';
  reflection.innerHTML='<summary>Wie klappt dein Ziel?</summary><label>Meine Einschätzung<select autocomplete="off">'+
   '<option value="">Auswählen</option><option value="hilfe">Ich brauche noch Hilfe</option>'+
   '<option value="solo">Allein klappt es</option><option value="team">Auch im Spiel klappt es</option></select></label>'+
   '<p role="status"></p><small>Nur für dich. Beim Verlassen der Aufgabe wird die Auswahl gelöscht.</small>';
  const hints=art==='a'?{
   hilfe:'Wo wird es schwierig? Bitte deinen Trainer, genau diese Szene mit dir durchzugehen.',
   solo:'Such im nächsten Trainingsspiel eine passende Situation. Was verändert sich, wenn ein Gegner Druck macht?',
   team:'Erinnere dich an die Szene. Welche andere Lösung hattest du und warum hast du dich so entschieden?'
  }:{
   hilfe:'Zeig deinem Trainer, an welcher Stelle du hängen bleibst. Lass dir diesen Schritt vormachen.',
   solo:'Probier es im nächsten Trainingsspiel. Woran merkst du, dass der Moment dafür passt?',
   team:'Was hat dir in der Szene geholfen? Nimm dir genau das für das nächste Spiel vor.'
  };
  const pick=reflection.querySelector('select'),reply=reflection.querySelector('[role=status]'),current=goal;
  const update=()=>{reply.textContent=hints[pick.value]||'';reply.hidden=!reply.textContent};
  reflection.open=!!goal.open;pick.value=goal.choice||'';update();
  reflection.ontoggle=()=>{if(current===goal&&panel.isConnected)current.open=reflection.open};
  pick.onchange=e=>{
   e.stopPropagation();
   if(current!==goal||!panel.isConnected||uid!==SVU?.id)return;
   current.choice=pick.value;current.open=reflection.open;update();
  };
  panel.append(label,text);
  if(goal.ab){
   const dates=[...zielTage(goal.ab)].filter(([day,entries])=>day>=goal.ab&&[...entries].some(([w])=>w===active));
   const days=document.createElement('small');
   days.className='sj-zieltage';
   days.textContent='Seit '+goal.ab.split('-').reverse().join('.')+' · '+(dates.length===0?'kein Übungstag erfasst':dates.length===1?'1 Übungstag':dates.length+' Übungstage');
   panel.append(days);
   const latest=dates.sort(([a],[b])=>b.localeCompare(a))[0];
   const stagesOf=entry=>[...new Set(entry[1].filter(([w])=>w===active).map(([,s])=>s))].sort();
   if(latest){
    function entryLine(entry,prefix){
     const stages=stagesOf(entry),line=document.createElement('small');
     line.className='sj-zuletzt';
     line.textContent=prefix+entry[0].split('-').reverse().join('.')+' · '+
       (stages.length===1?'Stufe ':'Stufen ')+stages.join(', ');
     panel.append(line);
    }
    if(dates.length>1)entryLine(dates[dates.length-1],'Zuerst am ');
    entryLine(latest,'Zuletzt am ');
   }
   function revisit(stage){
    if(!panel.isConnected||current!==goal||uid!==SVU?.id||!box.open||window.__svbcOut)return;
    level=stage-1;
    draw('[data-l="'+level+'"]');
    body.querySelector('.sj-steps')?.scrollIntoView({block:'center'});
   }
   if(dates.length>2){
    const history=document.createElement('details'),headline=document.createElement('summary');
    history.className='sj-zielverlauf';headline.textContent='Alle Übungstage';history.append(headline);
    for(const entry of dates){
     const day=document.createElement('div'),date=document.createElement('time');
     date.dateTime=entry[0];date.textContent=entry[0].split('-').reverse().join('.');
     day.append(date);
     for(const stage of stagesOf(entry)){
      const repeat=document.createElement('button');
      repeat.type='button';repeat.textContent='Stufe '+stage;
      repeat.setAttribute('aria-label','Stufe '+stage+' vom '+date.textContent+' ansehen');
      repeat.onclick=ev=>{ev.stopPropagation();revisit(stage)};
      day.append(repeat);
     }
     history.append(day);
    }
    panel.append(history);
   }
   const stages=latest?stagesOf(latest):[1];
   const options=document.createElement('div');
   options.className='sj-zielwahl';
   if(stages.length>1){
    const prompt=document.createElement('small');prompt.textContent='Welche Stufe möchtest du wiederholen?';options.append(prompt);
   }
   for(const stage of stages){
    const resume=document.createElement('button');
    resume.type='button';resume.dataset.zielStufe=String(stage);
    resume.textContent='Stufe '+stage+(stages.length>1?'':latest?' wiederholen':' ansehen');
    resume.onclick=ev=>{
     ev.stopPropagation();
     revisit(stage);
    };
    options.append(resume);
   }
   panel.append(options);
  }
  if(goal.gut){
   const strength=document.createElement('p');
   strength.textContent='Das klappt schon: '+goal.gut;
   reflection.querySelector('summary').after(strength);
  }
  panel.append(reflection,back);title.after(panel);
 }
 box.addEventListener('sv-ziel-schliessen',()=>{goal=null;body.querySelector('.sj-ziel')?.remove()});
 box.addEventListener('sv-ziel',ev=>{
  const target=ev.detail;
  if(!['a','b'].includes(art)||!uid||uid!==SVU?.id||!box.open||target?.kw!==active||typeof target.text!=='string'||typeof target.back!=='function')return;
  goal={kw:target.kw,text:target.text,back:target.back,gut:typeof target.gut==='string'?target.gut:'',ab:/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(target.ab)?target.ab:''};showGoal();
  if(typeof target.check==='function'){
   const shown=goal;
   const current=()=>shown&&goal===shown&&box.isConnected&&box.open&&uid===SVU?.id&&!document.hidden&&!window.__svbcOut;
   async function reviewGoal(){
    if(!current())return;
    let allowed=false;
    try{allowed=await target.check()}catch{}
    if(!current())return;
    if(!allowed)box.dispatchEvent(new Event('sv-ziel-schliessen'));
    else setTimeout(reviewGoal,60000);
   }
   setTimeout(reviewGoal,60000);
  }
 });
 function write(){
  try{
   if(!key||SVU?.id!==uid)throw Error();
   const current=localStorage.getItem(key);
   if(current!==snapshot){
    loadYear(current);choose(active);
    error=current===null?'Der gespeicherte Stand wurde gelöscht. Deine Änderung wurde nicht gespeichert.':
     'Der Stand hat sich geändert. Prüfe die aktuelle Stufe und bestätige deine Änderung erneut.';
    return 'changed';
   }
   const next=persist?JSON.stringify({...saved,version:2}):null;
   if(persist)localStorage.setItem(key,next);else localStorage.removeItem(key);
   snapshot=next;error='';
  }
  catch{error='Speichern nicht möglich. Prüfe deinen Browserspeicher.';return false}return true;
 }
 function lernstand(){
  if(!['a','b'].includes(art)||!uid||uid!==SVU?.id||!box.isConnected)return;
  const slots=host.querySelectorAll('.jk-uebstand');
  if(!slots.length)return;
  const byWeek=new Map();
  const currentDays=journal(saved,year,true).dates,archiv=new Map();
  const rating=(w,stage,date)=>einschaetzung(w,stage,date,currentDays.has(date)?saved:archiv.get(date)||{});
  const earliest=Array.from(slots,s=>s.dataset.ab).filter(Boolean).sort()[0];
  for(const [date,entries] of [...zielTage(earliest,archiv)].sort(([a],[b])=>b.localeCompare(a))){
   for(const [w,stage] of entries){
    if(!byWeek.has(w))byWeek.set(w,new Map());
    const days=byWeek.get(w);
    if(!days.has(date))days.set(date,[]);
    days.get(date).push(stage);
   }
  }
  for(const slot of slots){
   const w=Number(slot.dataset.kw),n=done(w);
   const expanded=!!slot.querySelector('.jk-vorschau[open]');
   const earlier=!!slot.querySelector('.jk-uebwege details[open]');
   const focused=slot.contains(document.activeElement)?document.activeElement.closest('.jk-uebwege')?'more':'head':null;
   slot.replaceChildren();
   if(!Number.isInteger(w)||w<1||w>52)continue;
   const title=document.createElement('strong'),track=document.createElement('div'),detail=document.createElement('small');
   title.textContent=n?'Technikjahr '+year+' · Stufe '+n+' von 3':'Einstieg · '+svVereinsAufgabe(w);
   track.setAttribute('aria-hidden','true');
   for(let i=0;i<3;i++){
    const bar=document.createElement('i');if(i<n)bar.className='geschafft';track.append(bar);
   }
   const next=repeat(w)?'Stufe '+merkstufe(saved,w)+' zum Wiederholen gemerkt':n<3?'Als Nächstes Stufe '+(n+1):art==='a'?'Wann hat das im Spiel geklappt?':'Was fällt dir jetzt leichter?';
   detail.textContent=next+' · '+(persist&&!error?'Nur auf diesem Gerät':'Nur in dieser Ansicht');
   const preview=document.createElement('details'),head=document.createElement('summary'),task=document.createElement('p'),focus=document.createElement('small');
   const start=einstieg(w);
   preview.className='jk-vorschau';preview.open=expanded;
   head.textContent='Vorschau · Stufe '+(start+1);
   task.className='sj-auftrag';
   const steps=SV_WOCHEN[w-1].slice(3);
   if(start){
    const label=document.createElement('span'),extra=document.createElement('strong');
    label.textContent='Neu in Stufe '+(start+1);
    extra.textContent=steps[start];
    task.append(steps.slice(0,start).join(' '),label,extra);
   }else task.textContent=steps[0];
   focus.textContent=(art==='a'?'Dein Spielblick · ':'Achte darauf · ')+svTechnikfrage(w,start);
   preview.append(head,task,focus);
   const ab=slot.dataset.ab;
   const days=new Map([...(byWeek.get(w)||[])].filter(([date])=>!earliest||date>=ab||currentDays.has(date)));
   if(days.size){
    const history=document.createElement('section'),heading=document.createElement('strong');
    history.className='jk-uebwege';
    const anzahl=[...days.keys()].filter(day=>!ab||day>=ab).length;
    heading.textContent=ab?'Ab '+ab.split('-').reverse().join('.')+' · '+(anzahl===0?'kein Übungstag erfasst':anzahl===1?'1 Übungstag':anzahl+' Übungstage'):
      days.size===1?'An einem Tag geübt':'An '+days.size+' Tagen geübt';
    history.append(heading);
    // Nur die eigene Einschätzung derselben Stufe seit Ausgabe des Zettels vergleichen.
    const compared=new Set();
    for(const [date,stages] of days){
     if(ab&&date<ab||!ab&&!currentDays.has(date))continue;
     for(const stage of stages){
      const last=rating(w,stage,date);
      if(!last||compared.has(stage))continue;
      compared.add(stage);
      const first=[...days].reverse().find(([d,ss])=>d<date&&(ab?d>=ab:currentDays.has(d))&&ss.includes(stage)&&rating(w,stage,d));
      if(!first)continue;
      const diff=gefuehl.indexOf(last)-gefuehl.indexOf(rating(w,stage,first[0]));
      const note=document.createElement('small');
      note.className='jk-zielvergleich';
      note.textContent='Stufe '+stage+' · '+(diff>0?'Du fühlst dich sicherer':diff<0?'Du fühlst dich weniger sicher':'Du schätzt dich gleich ein')+
       ' als am '+first[0].split('-').reverse().join('.')+'. Stand vom '+date.split('-').reverse().join('.')+'.';
      history.append(note);
     }
    }
    const more=document.createElement('details'),toggle=document.createElement('summary');
    toggle.textContent=days.size===4?'Ein früherer Übungstag':'Weitere Übungstage ('+(days.size-3)+')';
    more.append(toggle);more.open=earlier;
    let shown=0;
    for(const [date,steps] of days){
     const line=document.createElement('div'),day=document.createElement('time'),stages=document.createElement('span');
     day.dateTime=date;day.textContent=date.split('-').reverse().join('.');
     stages.textContent=(steps.length===1?'Stufe ':'Stufen ')+steps.join(', ');
     if(ab&&date<=ab)day.append(date===ab?' · am selben Tag':' · davor');
     line.append(day,stages);
     for(const stage of steps){
      const label=rating(w,stage,date);
      if(!label)continue;
      const own=document.createElement('small');
      own.textContent='Meine Einschätzung · Stufe '+stage+' · '+label;
      line.append(own);
     }
     (shown++<3?history:more).append(line);
    }
    if(days.size>3)history.append(more);
    if(ab){
     const scope=document.createElement('small');
     scope.textContent='Jeder Tag zählt einmal. Grundlage sind deine Einträge auf diesem Gerät.';
     history.append(scope);
    }
    preview.append(history);
   }
   slot.append(title);
   if(n)slot.append(track,detail);
   slot.append(preview);
   if(focused)(focused==='more'&&expanded&&slot.querySelector('.jk-uebwege summary')||head).focus({preventScroll:true});
  }
 }
 box.addEventListener('sv-lernstand',lernstand);
 const todayKey=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const practiceKey=()=>'ueb'+active+'_'+(level+1);
 const practiced=()=>Array.isArray(saved[practiceKey()])?saved[practiceKey()]:[];
 const canPractice=()=>allowed&&done(active)>=level+1&&saved['d'+active+'_'+(level+1)]!==todayKey()&&svPlanWoche()[0]===year;
 const gefuehl=['Noch unsicher','Klappt manchmal','Klappt sicher'];
 const checkKey=(w,i,date)=>'check_'+w+'_'+i+'_'+date;
 function einschaetzung(w,i,date,record=saved){
  const n=record[checkKey(w,i,date)];
  return Number.isInteger(n)&&n>=0&&n<3?gefuehl[n]:'';
 }
 function selbstcheck(log,ready){
  const day=todayKey(),stage=level+1;
  const dates=[...log.dates.keys()].filter(d=>log.dates.get(d).some(([w,i])=>w===active&&i===stage)).sort();
  const rated=dates.filter(d=>d<=day&&einschaetzung(active,stage,d));
  const prior=rated.filter(d=>d<day).at(-1);
  const edit=ready&&dates.includes(day)&&svPlanWoche()[0]===year;
  if(!edit&&!prior)return '';
  const last=prior?'<p>Am '+prior.split('-').reverse().join('.')+' · '+einschaetzung(active,stage,prior)+'</p>':'';
  const selected=einschaetzung(active,stage,day);
  const progress=rated.length>1?'<details class="sj-verlauf"><summary>Deine Einschätzungen · Stufe '+stage+
   '</summary><ol>'+rated.map(d=>'<li><time datetime="'+d+'">'+d.split('-').reverse().join('.')+'</time><span>'+
   einschaetzung(active,stage,d)+'</span></li>').join('')+'</ol></details>':'';
  return '<section class="sj-check" aria-label="Deine Einschätzung">'+(edit?last:progress||last)+(edit?
   '<strong>Wie sicher warst du heute?</strong><div role="group" aria-label="Stufe '+stage+' einschätzen">'+
   gefuehl.map((label,j)=>'<button type="button" data-technikcheck="'+j+'" data-checkday="'+day+'" aria-pressed="'+(label===selected)+'">'+label+'</button>').join('')+
   '</div><small>Freiwillig · '+(persist?'Nur auf diesem Gerät':'Nur in dieser Ansicht')+(selected?' · Erneut tippen zum Löschen':'')+'</small>'+progress:'')+'</section>';
 }
 function draw(focus){
  lernstand();
  const ready=allowed&&!box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]');
  const count=SV_WOCHEN.filter((_,i)=>done(i+1)).length;
  box.querySelector('span').textContent=count+' / 52';
  const [title,video,page,...steps]=SV_WOCHEN[active-1],m=month(active);
  const alt=[3,5,11,17,19,20,24,25,28,29,30,31,34,35,36,37,41,44,48,51,52].includes(active);
  const special=svVereinsAufgabe(active),log=journal(saved,year);
  const review=ready?[...technikEinschaetzungen(log.dates).values()]
   .filter(row=>row.last.label!==gefuehl[2]&&done(row.w)>=row.stage)
   .sort((a,b)=>b.last.date.localeCompare(a.last.date)||a.w-b.w||a.stage-b.stage):[];
  // Einstieg und Anschluss nutzen dieselbe Auswahl. Heute geübte Stufen bleiben im Filter.
  const day=todayKey(),todaySteps=log.dates.get(day)||[];
  const nextReview=review.find(row=>(row.w!==active||row.stage!==level+1)&&row.last.date<day&&
   !todaySteps.some(([nr,i])=>nr===row.w&&i===row.stage));
  const secureToday=ready&&einschaetzung(active,level+1,todayKey())===gefuehl[2];
  const stand=weiter(log),w=stand.next;
  const pin=bookmark(),here=pin?.w===active&&pin.stage===level+1;
  function letzterTag(nr){
   const date=stand.latest.get(nr);
   if(!date)return '';
   const stages=log.dates.get(date).filter(([w])=>w===nr).map(([,i])=>i);
   return '<small data-last-practice>Zuletzt am '+date.slice(5).split('-').reverse().join('.')+'. · '+
    (stages.length===1?'Stufe ':'Stufen ')+stages.join(', ')+'</small>';
  }
  const lastChoice=ready&&!repeat(active)&&!here&&done(active)<3&&level===einstieg(active)?letzteStufenwahl(active):null;
  const stay=lastChoice&&lastChoice.rating<2;
  const reason=lastChoice?'<small class="sj-grund">Deine Einschätzung für Stufe '+lastChoice.stage+' am '+lastChoice.date.slice(5).split('-').reverse().join('.')+'. · „'+gefuehl[lastChoice.rating]+'“'+
   (lastChoice.rating===2?' · Du kannst Stufe '+(level+1)+' ausprobieren.':' · Deshalb bleibt Stufe '+(level+1)+' ausgewählt.')+'</small>':'';
  const shortcut=ready&&pin&&!here?'<button type="button" class="sj-resume" data-bookmark><small>Lesezeichen · KW '+pin.w+' · Stufe '+pin.stage+'</small><strong>'+svVereinsAufgabe(pin.w)+'</strong>'+letzterTag(pin.w)+'</button>':'';
  const onWeek=ready&&!pin&&active===Math.min(week,52);
  // Eigene Vormerkungen haben Vorrang. Heute geübte Stufen nicht gleich erneut anbieten.
  const revisit=onWeek&&!stand.again.length&&nextReview;
  const reviewLink=revisit?'<button type="button" class="sj-resume" data-review-start data-revisit="'+revisit.w+'" data-stage="'+revisit.stage+'"><small>Noch üben · KW '+revisit.w+' · Stufe '+revisit.stage+'</small><strong>'+svVereinsAufgabe(revisit.w)+'</strong><small>'+revisit.last.label+' am '+revisit.last.date.slice(5).split('-').reverse().join('.')+'.</small></button>':'';
  const ratedToday=w&&todaySteps.some(([nr,i])=>nr===w&&i===done(w)&&[0,1].includes(saved[checkKey(w,i,day)]));
  const resume=onWeek&&!revisit&&w&&w!==active&&(repeat(w)||!ratedToday);
  body.innerHTML=`${diary?'<p>Hier hältst du fest, was du schon geübt hast. Für heute gilt dein Teamplan.</p>':''}${shortcut}${reviewLink}${resume?`<button type="button" class="sj-resume" data-resume="${w}"><small>${repeat(w)?'Wiederholen':'Weitermachen'} · KW ${w} · Stufe ${einstieg(w)+1}</small><strong>${svVereinsAufgabe(w)||SV_WOCHEN[w-1][0]}</strong>${letzterTag(w)}</button>`:''}<details class="sj-finden"><summary>Übung finden</summary><input type="search" aria-label="Übung suchen" autocomplete="off" maxlength="64" placeholder="Übung, KW 25 oder Seite 15"><p role="status"></p><div></div></details><div class="sj-nav"><select aria-label="Monat">${months.map((n,i)=>'<option '+(i===m?'selected':'')+' value="'+i+'">'+n+'</option>').join('')}</select><button data-now>Diese Woche</button></div>
  ${week===53?'<p>KW 53 ist deine freie Wiederholungswoche.</p>':''}
  <div class="sj-weeks">${SV_WOCHEN.map((_,i)=>month(i+1)===m?'<button data-w="'+(i+1)+'" aria-label="Woche '+(i+1)+(done(i+1)?', Stufe '+done(i+1)+' geschafft':'')+'" aria-pressed="'+(i+1===active)+'">'+(i+1)+(done(i+1)?' ✓':'')+'</button>':'').join('')}</div>
  <article><div class="sj-title"><small>KW ${active} · ${art==='a'?'U19':art==='b'?'U17':'Senioren'} · ${year}</small><h3>${special||title}</h3></div>
  <div class="sj-band" aria-hidden="true">${SV_WOCHEN.map((_,i)=>'<i class="'+(done(i+1)?'done ':'')+(i+1===active?'now':'')+'"></i>').join('')}</div>
  <div class="sj-steps">${steps.map((_,i)=>'<button data-l="'+i+'" aria-pressed="'+(i===level)+'">Stufe '+(i+1)+'</button>').join('')}</div>
  ${reason}
  ${[2,9].includes(active)?'<img class="sj-passtor" width="768" height="512" src="fitness/passtor.webp" alt="Zwei Hütchen bilden ein breites Tor. Lege den Ball mit Abstand mittig davor.">':''}
  ${active===7?'<img class="sj-aufbau" src="fitness/slalom.webp" alt="Start mit Ball links vor drei Markierungen in einer Reihe. Lass zwischen den Markierungen viel Platz.">':''}
  <p class="sj-auftrag" aria-live="polite" aria-atomic="true">${level?steps.slice(0,level).join(' ')+'<span>Neu in Stufe '+(level+1)+'</span><strong>'+steps[level]+'</strong>':steps[0]}</p>
  ${active===16?'<figure class="sj-balance"><img width="640" height="960" src="fitness/'+balanceImage[level]+'.webp" alt="'+balanceAlt(false)+'"><figcaption aria-live="polite">Rechtes Standbein</figcaption><button type="button" data-balance>Seite wechseln</button></figure>':''}
  ${[6,30,36,37].includes(active)?'<section class="sj-rumpf" hidden></section>':''}

  <div class="sj-blick"><strong>${art==='b'?'Achte darauf':art==='a'?'Dein Spielblick':'Dein Technikcheck'}</strong>
  <p>${svTechnikfrage(active,level)}</p>
  ${ready&&!stay&&done(active)===level+1&&!repeat(active)&&level<2?'<button type="button" data-preview>Stufe '+(level+2)+' ansehen</button>':''}</div>
  ${ready&&canPractice()?'<button data-practice data-practice-day="'+todayKey()+'" aria-pressed="'+practiced().includes(todayKey())+'">'+(practiced().includes(todayKey())?'Heute wiederholt · Rückgängig':'Heute wiederholt')+'</button>':''}
  ${ready?'<button data-mark'+(done(active)>=level+1?' class="sj-undo"':'')+'>'+(done(active)===level+1?'Stufe zurücknehmen':done(active)>level+1?'Bereits geschafft':'Stufe '+(level+1)+(diary?' als geübt eintragen':' geschafft'))+'</button>':'<p>Nur zum Anschauen. Prüfe vor dem Üben deine Tagesform und den Teamplan in „Mein Tag“.</p>'}
  <div role="status" data-stage-status>${done(active)?'Dein Stand · Stufe '+done(active)+' von 3':''}</div>
  ${ready&&done(active)<level+1?'<button type="button" data-pin aria-pressed="'+!!here+'">'+(here?'Lesezeichen entfernen':pin?'Lesezeichen hierher verschieben':'Stufe '+(level+1)+' für später merken')+'</button>':''}
  ${done(active)>=level+1?'<button data-repeat'+(stay?' data-recommend-repeat':'')+' aria-pressed="'+(merkstufe(saved,active)===level+1)+'">'+(merkstufe(saved,active)===level+1?'Stufe '+(level+1)+' gemerkt · Entfernen':repeat(active)?'Stufe '+(level+1)+' statt '+merkstufe(saved,active)+' vormerken':'Stufe '+(level+1)+' zum Wiederholen vormerken')+'</button>':''}</article>
  ${selbstcheck(log,ready)}
  ${secureToday&&nextReview?'<button type="button" class="sj-resume" data-next-review data-revisit="'+nextReview.w+'" data-stage="'+nextReview.stage+'"><small>Noch üben · KW '+nextReview.w+' · Stufe '+nextReview.stage+'</small><strong>'+svVereinsAufgabe(nextReview.w)+'</strong></button>':''}
  ${aufgabenVerlauf(log)}
  ${progress(log,stand)}
  <details><summary>${alt?'DFB-Original · andere Übung':'DFB-Video · '+title}</summary><p>„Ich kann …“, Seite ${page}. Unsere Stufen sind eigene Varianten. ${[19,34,35].includes(active)?'Im Heft ist das Woche '+active+', im Videotitel steht '+({19:18,34:35,35:34})[active]+'/52. ':''} ${alt?'Das Video zeigt „'+title+'“. Es ist keine Anleitung für „'+special+'“. Anspruchsvolle Übungen nur mit Trainerteam. ':''}Erst beim Öffnen werden Daten an YouTube übertragen.</p><a target="_blank" rel="noopener noreferrer" href="https://youtu.be/${video}">Auf YouTube ansehen ↗</a></details>
  <p>${persist?'Stufen, Treffer, Zeitpunkte, Einschätzungen und Merkliste bleiben für dieses Konto auf diesem Gerät.':'Stufen, Treffer, Zeitpunkte, Einschätzungen und Merkliste bleiben nur in dieser Ansicht, bis du sie auf diesem Gerät speicherst.'}</p>
  ${persist&&key&&allowed&&window.crypto?.subtle?'<details class="sj-transfer"><summary>Handy wechseln</summary><p>Stufen aus '+year+' ohne Einschätzungen. Passtor-Treffer mit Datum kannst du extra mitnehmen. Behalte den Code für dich.</p>'+(SV_WOCHEN.some((_,i)=>done(i+1))?'<button type="button" data-exportstufen>Nur Stufen kopieren</button>':'')+(passRecords()?'<button type="button" data-exportstufen data-mittreffern>Stufen und Treffer mit Datum kopieren</button>':'')+'<label>Code vom bisherigen Handy<textarea rows="3" maxlength="8500" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></label><button type="button" data-importstufen>Code prüfen</button><p role="status"></p></details>':''}
  ${key?'<button data-save>'+(persist?'Lokale Stufen löschen':'Stufen auf diesem Gerät speichern')+'</button>':''}${legacy?'<button data-clearold>Frühere lokale Stufen löschen</button>':''}${historyView()}${formerTeams.map(team=>historyView(team)).join('')}<p role="alert">${error}</p>`;
  const finder=body.querySelector('.sj-finden'),query=finder.querySelector('input');
  let filter='all';
  if(ready&&(pin||SV_WOCHEN.some((_,i)=>done(i+1)>0))){
   const tabs=document.createElement('section');
   tabs.className=review.length?'sj-filter sj-mit-check':'sj-filter';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Aufgaben filtern');
   for(const [id,title] of [['all','Alle'],['open','Angefangen'],['saved','Gemerkt'],...(review.length?[['review','Noch üben']]:[])]){
    const tab=document.createElement('button');tab.type='button';tab.textContent=title;
    tab.dataset.filter=id;tab.setAttribute('aria-pressed',String(id===filter));
    tab.onclick=e=>{
     e.stopPropagation();
     if(!box.isConnected||key&&uid!==SVU?.id)return;
     filter=id;
     for(const b of tabs.children)b.setAttribute('aria-pressed',String(b===tab));
     findTasks();
    };
    tabs.append(tab);
   }
   query.after(tabs);
  }
  const normal=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1').trim();
  function findTasks(){
   const list=finder.querySelector('div');
   list.replaceChildren();
   if(!finder.open)return;
   const term=normal(query.value),number=term.match(/^(?:kw|woche)\s*0?(\d{1,2})$/);
   const pageSearch=term.match(/^(?:dfb\s*)?(?:seite|s\.?)\s*0?(\d{1,2})(?:\s+(.+))?$/);
   const words=(pageSearch?pageSearch[2]||'':term).split(/\s+/);
   const order=filter==='review'?review:filter==='open'?stand.recent:SV_WOCHEN.map((_,i)=>i+1);
   order.forEach(entry=>{
    const w=filter==='review'?entry.w:entry;
    const [original,,page, ...steps]=SV_WOCHEN[w-1],name=svVereinsAufgabe(w);
    if(pageSearch&&Number(pageSearch[1])!==page)return;
    if(filter==='open'&&!(done(w)>0&&done(w)<3)||filter==='saved'&&!repeat(w)&&pin?.w!==w)return;
    const text=normal([name,original,...steps].join(' '));
    if(number?Number(number[1])!==w:!words.every(t=>text.includes(t)))return;
    const btn=document.createElement('button'),title=document.createElement('strong'),meta=document.createElement('small');
    btn.type='button';btn.dataset.jump=String(w);title.textContent=name;
    if(filter==='review'){
     btn.dataset.revisit=String(w);btn.dataset.stage=String(entry.stage);
     meta.textContent='KW '+w+' · Stufe '+entry.stage+' · '+entry.last.label+' am '+entry.last.date.slice(5).split('-').reverse().join('.')+'.';
    }else if(ready&&pin?.w===w){btn.dataset.pinned='';meta.textContent='KW '+w+' · Lesezeichen · Stufe '+pin.stage}
    else meta.textContent='KW '+w+(ready?' · '+(repeat(w)?'Wiederholen · Stufe '+(einstieg(w)+1):done(w)===3?'Alle Stufen geübt':done(w)?'Weiter mit Stufe '+(einstieg(w)+1):'Einstieg'):'');
    btn.append(title,meta);
    if(pageSearch||original!==name&&term&&!number&&words.some(t=>normal(original).includes(t)&&!normal(name).includes(t))){
     const ref=document.createElement('small');
     ref.textContent='DFB S. '+page+(original===name?'':' · Andere Übung im Heft: '+original);
     btn.append(ref);
    }
    const date=filter==='open'&&stand.latest.get(w);
    if(date){
     const day=document.createElement('small');
     day.textContent='Zuletzt geübt am '+date.slice(5).split('-').reverse().join('.')+'.';
     btn.append(day);
    }
    list.append(btn);
   });
   const n=list.childElementCount;
   finder.querySelector('p').textContent=n?(filter==='review'?(n===1?'1 Stufe':n+' Stufen'):(n===1?'1 Aufgabe':n+' Aufgaben')):term?'Kein Treffer. Versuche ein anderes Wort.':filter==='saved'?'Du hast noch keine Stufe zum Wiederholen gemerkt.':'Keine angefangenen Aufgaben.';
   list.scrollTop=0;
  }
  query.oninput=findTasks;finder.ontoggle=findTasks;
  body.querySelector('select').onchange=e=>{choose((ends[Number(e.target.value)-1]||0)+1);draw('select')};
  body.querySelectorAll('button').forEach(b=>b.type='button');
  if(done(active)>level+1&&ready)body.querySelector('[data-mark]').disabled=true;
  // Nur die Teilbewegung zeigen, die zur gewählten Stufe gehört.
  const touch=active===9&&level>=1||active===14&&level===2||active===25&&level===1;
  if(touch){
   const demo=document.createElement('details'),head=document.createElement('summary');
   const scan=art==='a';
   demo.className='sj-mitnahme';
   demo.addEventListener('click',e=>e.stopPropagation());
   head.textContent=scan?'Vor der Mitnahme · Schulterblick':'Seitliche Mitnahme ansehen';
   demo.append(head);
   const target=document.createElement('div');demo.append(target);
   demo.ontoggle=()=>{
    if(!demo.open||!demo.isConnected||target.childElementCount)return;
    target.textContent='Bilder werden geladen …';
    svBallPhasen(target,scan?'schulter':'mitnahme');
   };
   body.querySelector('.sj-auftrag').after(demo);
  }
  if(ready&&active===2&&level>0){
   const series=document.createElement('section');
   series.className='sj-serie';
   series.innerHTML='<strong>Wie viele der fünf Pässe gingen durch?</strong><div role="group" aria-label="Treffer aus fünf Pässen">'+
    Array.from({length:6},(_,n)=>'<button type="button" aria-pressed="false" data-hits="'+n+'">'+n+'</button>').join('')+
    '</div><p role="status">Ziel sind mindestens drei Treffer.</p>';
   const prefix='pass_'+(level+1)+'_',field=prefix+day;
   const validHits=n=>Number.isInteger(n)&&n>=0&&n<=5;
   const past=Object.keys(saved).filter(k=>k.startsWith(prefix)&&k<field&&validHits(saved[k])&&practiceDate(k.slice(prefix.length),year,day)).sort().reverse().slice(0,8);
   const previous=past[0],history=document.createElement('details');
   history.className='sj-passlog';
   function showHistory(){
    const keys=(validHits(saved[field])?[field,...past]:past).slice(0,8);
    if(keys.length<2){history.remove();return}
    const total=keys.reduce((sum,k)=>sum+saved[k],0);
    history.innerHTML='<summary>Trefferverlauf · '+keys.length+' Tage</summary><strong>'+total+' von '+keys.length*5+' Pässen durchs Tor</strong>'+
     keys.map(k=>'<div><time datetime="'+k.slice(prefix.length)+'">'+(k===field?'Heute':k.slice(-5).split('-').reverse().join('.')+'.')+'</time><span aria-hidden="true">'+
      Array.from({length:5},(_,i)=>i<saved[k]?'<i class="hit"></i>':'<i></i>').join('')+'</span><b>'+saved[k]+' von 5</b></div>').join('');
    series.append(history);
   }
   const note=document.createElement('small'),save=document.createElement('button');
   save.type='button';save.dataset.saveHits='';series.append(note);
   let selected=validHits(saved[field])?saved[field]:null;
   function showSeries(){
    const hits=selected;
    for(const button of series.querySelectorAll('[data-hits]'))button.setAttribute('aria-pressed',String(Number(button.dataset.hits)===hits));
    note.textContent=previous?'Am '+previous.slice(-5).split('-').reverse().join('.')+'. · '+saved[previous]+' von 5':'';
    if(hits===null)save.remove();else if(!save.parentElement)note.after(save);
    save.textContent=hits===saved[field]?'Heutigen Eintrag entfernen':validHits(saved[field])?'Heutigen Eintrag ändern':'Für heute merken';
    if(hits===null){series.querySelector('p').textContent='Ziel sind mindestens drei Treffer.';return}
    series.querySelector('p').textContent=hits+' von 5 · '+(hits>=3?
     (level===1?'Ziel erreicht. In Stufe 3 ist der ungewohnte Fuß dran.':'Ziel auch mit dem ungewohnten Fuß erreicht.'):
     (hits===2?'Ein Treffer fehlt zum Ziel.':'Zum Ziel fehlen '+(3-hits)+' Treffer.'));
   }
   showSeries();showHistory();
   series.onclick=e=>{
    e.stopPropagation();
    if(!series.isConnected||!allowed||key&&uid!==SVU?.id||box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]'))return;
    if(day!==todayKey()||svPlanWoche()[0]!==year){series.querySelector('p').textContent='Der Tag hat gewechselt. Öffne das Technikjahr neu.';return}
    const pick=e.target.closest('[data-hits]');
    if(pick)selected=Number(pick.dataset.hits);
    else if(e.target===save&&validHits(selected)){
     const old=saved[field];
     if(old===selected){delete saved[field];selected=null}else saved[field]=selected;
     const result=persist?write():true;
     if(result!==true){
      if(result===false){if(old===undefined)delete saved[field];else saved[field]=old}
      draw();return;
     }
     showHistory();
    }else return;
    showSeries();
   };
   body.querySelector('.sj-blick').before(series);
  }
  svSchrittfolge(body.querySelector('.sj-auftrag'),active,level);
  const weg=svBallweg(active,level);
  if(weg){
   const slot=document.createElement('div');slot.innerHTML=weg;
   svWegStart(slot,true);
   body.querySelector('.sj-auftrag').after(slot.firstElementChild);
  }
  if(['a','b'].includes(art)){
   const selected=host.querySelector('.jk-athletik:not([hidden]) [data-jk-drill="'+active+'"][aria-current="true"]');
   if(selected){
    const back=document.createElement('button');
    back.type='button';back.className='jk-drill-back';back.textContent='← Athletik';
    back.onclick=()=>{
     if(uid!==SVU?.id||!jkIstKind()||window.__svbcOut||!selected.isConnected||!selected.getClientRects().length)return;
     selected.focus({preventScroll:true});
     selected.closest('.jk-athletik').scrollIntoView({block:'center'});
    };
    body.querySelector('.sj-title').prepend(back);
   }
  }
  if([30,36,37].includes(active))svStandBilder(body.querySelector('.sj-rumpf'),active,level);
  if(active===6)svRumpfBilder(body.querySelector('.sj-rumpf'),level);
  showGoal();
  if(focus)body.querySelector(focus)?.focus({preventScroll:true});
 }
 body.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const x=b.dataset;
  if(key&&uid!==SVU?.id){box.remove();return}
  if('balance'in x){
   const fig=b.closest('.sj-balance'),left=fig.classList.toggle('sj-links');
   fig.querySelector('img').alt=balanceAlt(left);
   fig.querySelector('figcaption').textContent=left?'Linkes Standbein':'Rechtes Standbein';
   return;
  }
  if('exportstufen'in x||'importstufen'in x){
   if(!persist||!key||!allowed||b.disabled)return;
   const panel=b.closest('.sj-transfer'),field=panel.querySelector('textarea'),status=panel.querySelector('[role=status]');
   const sending='exportstufen'in x,before=snapshot;
   const code=field.value.trim().replace(/\s/g,'');
   const values=sending?Array.from({length:52},(_,i)=>done(i+1)).join(''):code.slice(0,52);
   const extra=sending?('mittreffern'in x?passRecords():''):code[52]==='.'?code.slice(53,-17):'';
   const payload=values+(extra?'.'+extra:'');
   const valid=()=>b.isConnected&&uid===SVU?.id&&allowed&&snapshot===before&&persist&&svPlanWoche()[0]===year;
   b.disabled=true;
   try{
    // Kontogebundene Prüfsumme, keine Verschlüsselung oder Leistungsbestätigung.
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+'|1|'+payload));
    if(!valid())return;
    const token=payload+'-'+Array.from(new Uint8Array(bytes,0,8),n=>n.toString(16).padStart(2,'0')).join('');
    if(sending){
     field.value=token;field.focus();field.select();
     try{await navigator.clipboard.writeText(token);status.textContent='Kopiert. Auf dem neuen Handy im selben Team unter „Handy wechseln“ einfügen.'}
     catch{status.textContent='Kopiere den markierten Code auf dein neues Handy.'}
     return;
    }
    if(!/^[0-3]{52}$/.test(values)||code!==token){status.textContent='Prüfe Code, Konto, Team und Technikjahr.';return}
    const add=Array.from(values,Number).map((n,i)=>n&&!done(i+1)?i+1:0).filter(Boolean);
    const scores=new Map();
    for(let i=0;i<extra.length;i+=10){
     const chunk=extra.slice(i,i+10);
     const date=chunk.slice(1,5)+'-'+chunk.slice(5,7)+'-'+chunk.slice(7,9);
     const name='pass_'+chunk[0]+'_'+date;
     if(!/^[23]\d{8}[0-5]$/.test(chunk)||!practiceDate(date,year,todayKey())||scores.has(name)){
      status.textContent='Prüfe Datum und Treffer im Code.';return;
     }
     scores.set(name,Number(chunk[9]));
    }
    const fresh=[...scores].filter(([name])=>!Object.hasOwn(saved,name));
    if(!add.length&&!fresh.length){status.textContent='Alle Einträge sind hier schon vorhanden.';return}
    const entries=[];
    if(add.length)entries.push([add.length===1?'Eine neue Aufgabe':add.length+' neue Aufgaben','Deine bisherigen Stufen bleiben erhalten.']);
    if(fresh.length)entries.push([fresh.length===1?'Ein Passtor-Ergebnis':fresh.length+' Passtor-Ergebnisse','Datum, Stufe und Treffer werden auf diesem Gerät gespeichert. Vorhandene Ergebnisse bleiben erhalten.']);
    if(!await svTrainingFrage(fresh.length?'Einträge übernehmen?':'Stufen übernehmen?',entries,'Übernehmen')||!valid())return;
    const prior=saved;saved={...saved,...Object.fromEntries(fresh)};
    for(const w of add){
     saved[w]=Number(values[w-1]);
