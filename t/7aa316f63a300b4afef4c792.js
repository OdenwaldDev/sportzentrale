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
function svWochenplan(host,art,diary=false){
 const [year,week]=svPlanWoche(), box=document.createElement('details');
 const uid=typeof SVU!=='undefined'&&SVU?.id,key=uid?'sv:technik:'+uid+':'+art+':'+year:null;
 let saved={},persist=false,legacy=false,active=Math.min(week,52),level=0,allowed=false,error='';
 let snapshot=null;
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
 function journal(record,season,datesOnly=false){
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
  const dates=new Map();
  for(let w=1;w<=52;w++){
   if(![1,2,3].includes(record[w]))continue;
   for(let i=1;i<=record[w];i++){
    const first=record['d'+w+'_'+i],extra=record['ueb'+w+'_'+i];
    for(const d of new Set([first,...(Array.isArray(extra)?extra:[])])){
    if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today)continue;
    const time=new Date(d+'T12:00:00Z');
    if(!Number.isFinite(+time)||time.toISOString().slice(0,10)!==d)continue;
    // Already a Berlin calendar date. The Thursday sets its ISO year.
    time.setUTCDate(time.getUTCDate()+4-(time.getUTCDay()||7));
    if(time.getUTCFullYear()!==Number(season))continue;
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
 function zielTage(ab){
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
    for(const [date,entries] of journal(old,y,true).dates)if(date>=ab)dates.set(date,entries);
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
    const full=weeks.filter(w=>old[w]===3).length;
    const again=weeks.filter(w=>merkstufe(old,w)>0);
    const stamp=w=>Number.isSafeInteger(old['t'+w])&&old['t'+w]>0&&old['t'+w]<=Date.now()?old['t'+w]:0;
    const list=weeks.sort((a,b)=>Number(again.includes(b))-Number(again.includes(a))||stamp(b)-stamp(a)||b-a).map(w=>{
     const aktuell=done(w);
     const stage=aktuell?einstieg(w)+1:merkstufe(old,w)||Math.min(3,old[w]+1);
     const nochmal=aktuell?repeat(w)||aktuell===3:again.includes(w)||old[w]===3;
     const stand=aktuell?'<small class="sj-heute">'+(previous?(art==='senior'?'Senioren':'A-Jugend')+' ':'')+year+' · Stufe '+aktuell+' eingetragen</small>':'';
     const ziel=nochmal?'Stufe '+stage+' wiederholen':'Weiter mit Stufe '+stage;
     return '<button type="button" data-archiv="'+w+'" data-stufe="'+stage+'"><span>'+svVereinsAufgabe(w)+'</span><small>KW '+w+' · Stufe '+old[w]+' geschafft</small>'+stand+'<small>'+ziel+' ›</small></button>';
    }).join('');
    return '<details class="sj-archiv"><summary>'+label+' · '+weeks.length+' von 52 Wochen</summary>'+
      '<div class="sj-stat"><div><strong>'+weeks.length+'</strong>Aufgaben</div><div><strong>'+full+'</strong>Stufe 3</div><div><strong>'+again.length+'</strong>Vorgemerkt</div></div>'+
      journal(old,y).html+(previous?'<p>Dein Stand bleibt auf diesem Gerät. Für '+(art==='senior'?'die Senioren':'die A-Jugend')+' zählt nur, was du dort abhakst.</p>':'<p>Öffne eine Aufgabe im aktuellen Jahr. Dein bisheriger Stand bleibt im Archiv. Erst wenn du eine Stufe abhakst, zählt sie für '+year+'.</p>')+list+erase+'</details>';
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
 const einstieg=w=>repeat(w)?merkstufe(saved,w)-1:Math.min(2,done(w));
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
  return {weeks,again,recent:order,next:again[0]||order.find(w=>done(w)<3)};
 }
 function technikVergleich(days){
  const paare=new Map();
  for(const date of [...days.keys()].sort()){
   for(const [w,stage] of days.get(date)){
    const label=einschaetzung(w,stage,date);
    if(!label)continue;
    const k=w+':'+stage;
    const pair=paare.get(k)||{w,stage,first:{date,label}};
    pair.last={date,label};paare.set(k,pair);
   }
  }
  const rows=[...paare.values()].filter(r=>r.first.date!==r.last.date)
   .sort((a,b)=>b.last.date.localeCompare(a.last.date)||a.w-b.w||b.stage-a.stage);
  if(!rows.length)return '';
  function item({w,stage,first,last}){
   const diff=gefuehl.indexOf(last.label)-gefuehl.indexOf(first.label);
   const frage=diff<0?'Was war diesmal anders? Zeig deinem Trainer, an welcher Stelle es schwieriger wurde.':
    diff===0?(last.label===gefuehl[2]?'Was hat dir an beiden Tagen geholfen?':'Welchen Schritt möchtest du dir noch einmal zeigen lassen?'):
    art==='b'?'Was hat dir diesmal geholfen? Zeig es beim nächsten Training.':
    art==='a'?'Was hast du verändert? Woran merkst du im Spiel, wann das passt?':
    'Was hat sich für dich verändert? Was davon möchtest du im Training beibehalten?';
   const wert=x=>'<div><time datetime="'+x.date+'">'+x.date.split('-').reverse().join('.')+'</time><strong>'+x.label+'</strong></div>';
   return '<section><h5>'+svVereinsAufgabe(w)+' · Stufe '+stage+'</h5><div class="sj-paar">'+wert(first)+wert(last)+'</div><p>'+frage+'</p>'+
    '<button type="button" data-revisit="'+w+'" data-stage="'+stage+'">Stufe '+stage+' ansehen</button></section>';
  }
  return '<div class="sj-vergleich"><h4>So schätzt du dich ein</h4><small>Deine erste und letzte Einschätzung auf derselben Stufe.</small>'+item(rows[0])+
   (rows.length>1?'<details><summary>Weitere Vergleiche ('+(rows.length-1)+')</summary>'+rows.slice(1).map(item).join('')+'</details>':'')+'</div>';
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
   ${technikVergleich(days)}
   ${reminder}
   <h4>Meine Abzeichen</h4>
   ${badges.map(([name,value,target,label],i)=>`<div class="sj-medal ${value>=target?'earned':''}"><div><b>${name}</b><small>${value>=target?'Erreicht · ':''}${Math.min(value,target)} / ${target} · ${label}</small></div></div>`).join('')}
   <p>Es zählen deine eigenen Einträge. Pausen kosten dich nichts.</p>
   ${recentDays.length?'<h4>Zuletzt abgehakt</h4><div class="sj-dates">'+recentDays.map(d=>'<time datetime="'+d+'">'+d.slice(8)+'.'+d.slice(5,7)+'.</time>').join('')+'</div>':''}
   ${vierWochen(log)}
   ${log.html}
   ${others.length?'<h4>Weitere Aufgaben</h4>'+others.map(jump).join(''):''}</details>`;
 }
 choose(active);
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
   if(latest){
    const stagesOf=entry=>[...new Set(entry[1].filter(([w])=>w===active).map(([,s])=>s))].sort();
    function entryLine(entry,prefix){
     const stages=stagesOf(entry),line=document.createElement('small');
     line.className='sj-zuletzt';
     line.textContent=prefix+entry[0].split('-').reverse().join('.')+' · '+
       (stages.length===1?'Stufe ':'Stufen ')+stages.join(', ');
     panel.append(line);
    }
    if(dates.length>1)entryLine(dates[dates.length-1],'Zuerst am ');
    entryLine(latest,'Zuletzt am ');
    const stage=Math.max(...stagesOf(latest));
    const resume=document.createElement('button');
    resume.type='button';resume.dataset.zielStufe=String(stage);
    resume.textContent='Stufe '+stage+' wiederholen';
    resume.onclick=ev=>{
     ev.stopPropagation();
     if(!panel.isConnected||current!==goal||uid!==SVU?.id||!box.open)return;
     level=stage-1;
     draw('[data-l="'+level+'"]');
     body.querySelector('.sj-steps')?.scrollIntoView({block:'center'});
    };
    panel.append(resume);
   }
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
  const currentDays=journal(saved,year,true).dates;
  const earliest=Array.from(slots,s=>s.dataset.ab).filter(Boolean).sort()[0];
  for(const [date,entries] of [...zielTage(earliest)].sort(([a],[b])=>b.localeCompare(a))){
   for(const [w,stage] of entries){
    if(!byWeek.has(w))byWeek.set(w,new Map());
    const days=byWeek.get(w);
    if(!days.has(date))days.set(date,[]);
    days.get(date).push(stage);
   }
  }
  for(const slot of slots){
   const w=Number(slot.dataset.kw),n=done(w);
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
   preview.className='jk-vorschau';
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
    for(const [date,steps] of [...days].slice(0,3)){
     const line=document.createElement('div'),day=document.createElement('time'),stages=document.createElement('span');
     day.dateTime=date;day.textContent=date.split('-').reverse().join('.');
     stages.textContent=(steps.length===1?'Stufe ':'Stufen ')+steps.join(', ');
     if(ab&&date<=ab)day.append(date===ab?' · am selben Tag':' · davor');
     line.append(day,stages);history.append(line);
    }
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
  }
 }
 box.addEventListener('sv-lernstand',lernstand);
 const todayKey=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
 const practiceKey=()=>'ueb'+active+'_'+(level+1);
 const practiced=()=>Array.isArray(saved[practiceKey()])?saved[practiceKey()]:[];
 const canPractice=()=>allowed&&done(active)>=level+1&&saved['d'+active+'_'+(level+1)]!==todayKey()&&svPlanWoche()[0]===year;
 const gefuehl=['Noch unsicher','Klappt manchmal','Klappt sicher'];
 const checkKey=(w,i,date)=>'check_'+w+'_'+i+'_'+date;
 function einschaetzung(w,i,date){
  const n=saved[checkKey(w,i,date)];
  return Number.isInteger(n)&&n>=0&&n<3?gefuehl[n]:'';
 }
 function selbstcheck(log,ready){
  const day=todayKey(),stage=level+1;
  const dates=[...log.dates.keys()].filter(d=>log.dates.get(d).some(([w,i])=>w===active&&i===stage)).sort();
  const prior=dates.filter(d=>d<day&&einschaetzung(active,stage,d)).at(-1);
  const edit=ready&&dates.includes(day)&&svPlanWoche()[0]===year;
  if(!edit&&!prior)return '';
  const last=prior?'<p>Am '+prior.split('-').reverse().join('.')+' · '+einschaetzung(active,stage,prior)+'</p>':'';
  const selected=einschaetzung(active,stage,day);
  return '<section class="sj-check" aria-label="Deine Einschätzung">'+last+(edit?
   '<strong>Wie sicher warst du heute?</strong><div role="group" aria-label="Stufe '+stage+' einschätzen">'+
   gefuehl.map((label,j)=>'<button type="button" data-technikcheck="'+j+'" data-checkday="'+day+'" aria-pressed="'+(label===selected)+'">'+label+'</button>').join('')+
   '</div><small>Freiwillig · '+(persist?'Nur auf diesem Gerät':'Nur in dieser Ansicht')+(selected?' · Erneut tippen zum Löschen':'')+'</small>':'')+'</section>';
 }
 function draw(focus){
  lernstand();
  const ready=allowed&&!box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]');
  const count=SV_WOCHEN.filter((_,i)=>done(i+1)).length;
  box.querySelector('span').textContent=count+' / 52';
  const [title,video,page,...steps]=SV_WOCHEN[active-1],m=month(active);
  const alt=[3,5,11,17,19,20,24,25,28,29,30,31,34,35,36,37,41,44,48,51,52].includes(active);
  const special=svVereinsAufgabe(active),log=journal(saved,year);
  const stand=weiter(log),w=stand.next;
  const pin=bookmark(),here=pin?.w===active&&pin.stage===level+1;
  const shortcut=ready&&pin&&!here?'<button type="button" class="sj-resume" data-bookmark><small>Lesezeichen · KW '+pin.w+' · Stufe '+pin.stage+'</small><strong>'+svVereinsAufgabe(pin.w)+'</strong></button>':'';
  const resume=ready&&!pin&&w&&w!==active&&active===Math.min(week,52);
  body.innerHTML=`${diary?'<p>Hier hältst du fest, was du schon geübt hast. Für heute gilt dein Teamplan.</p>':''}${shortcut}${resume?`<button type="button" class="sj-resume" data-resume="${w}"><small>${repeat(w)?'Wiederholen':'Weitermachen'} · KW ${w} · Stufe ${einstieg(w)+1}</small><strong>${svVereinsAufgabe(w)||SV_WOCHEN[w-1][0]}</strong></button>`:''}<details class="sj-finden"><summary>Übung finden</summary><input type="search" aria-label="Übung suchen" autocomplete="off" maxlength="64" placeholder="z. B. Abschluss oder KW 25"><p role="status"></p><div></div></details><div class="sj-nav"><select aria-label="Monat">${months.map((n,i)=>'<option '+(i===m?'selected':'')+' value="'+i+'">'+n+'</option>').join('')}</select><button data-now>Diese Woche</button></div>
  ${week===53?'<p>KW 53 ist deine freie Wiederholungswoche.</p>':''}
  <div class="sj-weeks">${SV_WOCHEN.map((_,i)=>month(i+1)===m?'<button data-w="'+(i+1)+'" aria-label="Woche '+(i+1)+(done(i+1)?', Stufe '+done(i+1)+' geschafft':'')+'" aria-pressed="'+(i+1===active)+'">'+(i+1)+(done(i+1)?' ✓':'')+'</button>':'').join('')}</div>
  <article><div class="sj-title"><small>KW ${active} · ${art==='a'?'U19':art==='b'?'U17':'Senioren'} · ${year}</small><h3>${special||title}</h3></div>
  <div class="sj-band" aria-hidden="true">${SV_WOCHEN.map((_,i)=>'<i class="'+(done(i+1)?'done ':'')+(i+1===active?'now':'')+'"></i>').join('')}</div>
  <div class="sj-steps">${steps.map((_,i)=>'<button data-l="'+i+'" aria-pressed="'+(i===level)+'">Stufe '+(i+1)+'</button>').join('')}</div>
  ${active===7?'<img class="sj-aufbau" src="fitness/slalom.webp" alt="Start mit Ball links vor drei Markierungen in einer Reihe. Lass zwischen den Markierungen viel Platz.">':''}
  <p class="sj-auftrag" aria-live="polite" aria-atomic="true">${level?steps.slice(0,level).join(' ')+'<span>Neu in Stufe '+(level+1)+'</span><strong>'+steps[level]+'</strong>':steps[0]}</p>
  ${[6,30,36,37].includes(active)?'<section class="sj-rumpf" hidden></section>':''}

  <div class="sj-blick"><strong>${art==='b'?'Achte darauf':art==='a'?'Dein Spielblick':'Dein Technikcheck'}</strong>
  <p>${svTechnikfrage(active,level)}</p>
  ${ready&&done(active)===level+1&&!repeat(active)&&level<2?'<button type="button" data-preview>Stufe '+(level+2)+' ansehen</button>':''}</div>
  ${ready&&canPractice()?'<button data-practice aria-pressed="'+practiced().includes(todayKey())+'">'+(practiced().includes(todayKey())?'Heute wiederholt · Rückgängig':'Heute wiederholt')+'</button>':''}
  ${ready?'<button data-mark'+(done(active)>=level+1?' class="sj-undo"':'')+'>'+(done(active)===level+1?'Stufe zurücknehmen':done(active)>level+1?'Bereits geschafft':'Stufe '+(level+1)+(diary?' als geübt eintragen':' geschafft'))+'</button>':'<p>Nur zum Anschauen. Prüfe vor dem Üben deine Tagesform und den Teamplan in „Mein Tag“.</p>'}
  <div role="status">${done(active)?'Dein Stand · Stufe '+done(active)+' von 3':''}</div>
  ${ready&&done(active)<level+1?'<button type="button" data-pin aria-pressed="'+!!here+'">'+(here?'Lesezeichen entfernen':pin?'Lesezeichen hierher verschieben':'Stufe '+(level+1)+' für später merken')+'</button>':''}
  ${done(active)>=level+1?'<button data-repeat aria-pressed="'+(merkstufe(saved,active)===level+1)+'">'+(merkstufe(saved,active)===level+1?'Stufe '+(level+1)+' gemerkt · Entfernen':repeat(active)?'Stufe '+(level+1)+' statt '+merkstufe(saved,active)+' vormerken':'Stufe '+(level+1)+' zum Wiederholen vormerken')+'</button>':''}</article>
  ${selbstcheck(log,ready)}
  ${aufgabenVerlauf(log)}
  ${progress(log,stand)}
  <details><summary>${alt?'DFB-Original · andere Übung':'DFB-Video · '+title}</summary><p>„Ich kann …“, Seite ${page}. Unsere Stufen sind eigene Varianten. ${[19,34,35].includes(active)?'Im Heft ist das Woche '+active+', im Videotitel steht '+({19:18,34:35,35:34})[active]+'/52. ':''} ${alt?'Das Video zeigt „'+title+'“. Es ist keine Anleitung für „'+special+'“. Anspruchsvolle Übungen nur mit Trainerteam. ':''}Erst beim Öffnen werden Daten an YouTube übertragen.</p><a target="_blank" rel="noopener noreferrer" href="https://youtu.be/${video}">Auf YouTube ansehen ↗</a></details>
  <p>${persist?'Stufen, Zeitpunkte, Einschätzungen und Merkliste bleiben für dieses Konto auf diesem Gerät.':'Stufen, Zeitpunkte, Einschätzungen und Merkliste bleiben nur in dieser Ansicht, bis du sie auf diesem Gerät speicherst.'}</p>
  ${key?'<button data-save>'+(persist?'Lokale Stufen löschen':'Stufen auf diesem Gerät speichern')+'</button>':''}${legacy?'<button data-clearold>Frühere lokale Stufen löschen</button>':''}${historyView()}${formerTeams.map(team=>historyView(team)).join('')}<p role="alert">${error}</p>`;
  const finder=body.querySelector('.sj-finden'),query=finder.querySelector('input');
  let filter='all';
  if(ready&&SV_WOCHEN.some((_,i)=>done(i+1)>0)){
   const tabs=document.createElement('section');
   tabs.className='sj-filter';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Aufgaben filtern');
   for(const [id,title] of [['all','Alle'],['open','Angefangen'],['saved','Gemerkt']]){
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
   SV_WOCHEN.forEach(([original,,, ...steps],i)=>{
    const w=i+1,name=svVereinsAufgabe(w);
    if(filter==='open'&&!(done(w)>0&&done(w)<3)||filter==='saved'&&!repeat(w))return;
    const text=normal([name,original,...steps].join(' '));
    if(number?Number(number[1])!==w:!term.split(/\s+/).every(t=>text.includes(t)))return;
    const btn=document.createElement('button'),title=document.createElement('strong'),meta=document.createElement('small');
    btn.type='button';btn.dataset.jump=String(w);title.textContent=name;
    meta.textContent='KW '+w+(ready?' · '+(repeat(w)?'Wiederholen · Stufe '+(einstieg(w)+1):done(w)===3?'Alle Stufen geübt':done(w)?'Weiter mit Stufe '+(einstieg(w)+1):'Einstieg'):'');
    btn.append(title,meta);list.append(btn);
   });
   const n=list.childElementCount;
   finder.querySelector('p').textContent=n?(n===1?'1 Aufgabe':n+' Aufgaben'):term?'Kein Treffer. Versuche ein anderes Wort.':filter==='saved'?'Du hast noch keine Stufe zum Wiederholen gemerkt.':'Keine angefangenen Aufgaben.';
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
  svSchrittfolge(body.querySelector('.sj-auftrag'),active,level);
  const weg=svBallweg(active,level);
  if(weg){
   const slot=document.createElement('div');slot.innerHTML=weg;
   svWegStart(slot,true);
   body.querySelector('.sj-auftrag').after(slot.firstElementChild);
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
  const previous=x.vorjahr||'';
  if(previous&&!formerTeams.includes(previous))return;
  if('erase'in x&&key&&uid===SVU?.id&&/^[0-9]{4}$/.test(x.erase)&&Number(x.erase)<year+(previous?1:0)){
   const target=archivePrefix(previous)+x.erase;
   const label=previous?formerName(previous)+' · Technikjahr ':'Technikjahr ';
   let before;
   try{before=localStorage.getItem(target)}catch{error='Archiv nicht verfügbar.';draw();return}
   if(!await svTrainingFrage(label+x.erase+' löschen?',[['Auf diesem Gerät','Alle Stufen, Einschätzungen und Vormerkungen dieses Jahres werden entfernt.']],'Jahr löschen')||!box.isConnected||uid!==SVU?.id)return;
   try{
    if(before!==localStorage.getItem(target))error='Das Archiv hat sich geändert. Prüfe den neuen Stand vor dem Löschen.';
    else{localStorage.removeItem(target);error=''}
   }catch{error='Löschen nicht möglich.'}
   draw('select');return;
  }
  if('archiv'in x){
   const w=Number(x.archiv),stage=Number(x.stufe);
   if(!Number.isInteger(w)||w<1||w>52||![1,2,3].includes(stage))return;
   choose(w);if(!done(w))level=stage-1;
   draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('logday'in x){
   const w=Number(x.logweek),stage=Number(x.logstage),date=x.logday;
   if(!b.isConnected||!uid||uid!==SVU?.id||!journal(saved,year,true).dates.get(date)?.some(([a,s])=>a===w&&s===stage))return;
   active=w;level=stage-1;
   draw();
   const article=body.querySelector('article'),back=document.createElement('button');
   back.className='sj-logback';back.type='button';
   back.textContent='‹ Übungstag vom '+date.split('-').reverse().join('.');
   back.onclick=event=>{
    event.stopPropagation();
    if(!back.isConnected||uid!==SVU?.id)return;
    const target=Array.from(body.querySelectorAll('.sj-progress [data-logday]')).find(el=>el.dataset.logday===date&&Number(el.dataset.logweek)===w&&Number(el.dataset.logstage)===stage);
    if(!target)return;
    target.closest('.sj-progress').open=true;target.closest('details').open=true;
    target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
   };
   article.prepend(back);back.focus({preventScroll:true});article.scrollIntoView({block:'start'});return;
  }
  if('revisit'in x){
   const w=Number(x.revisit),stage=Number(x.stage);
   if(!Number.isInteger(w)||w<1||w>52||![1,2,3].includes(stage)||done(w)<stage)return;
   active=w;level=stage-1;
   draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('jump'in x||'resume'in x){
   if('resume'in x&&(!allowed||weiter(journal(saved,year)).next!==Number(x.resume)))return;
   choose(Number(x.jump??x.resume));draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
  }
  if('technikcheck'in x){
   const day=todayKey(),val=Number(x.technikcheck),stage=level+1;
   if(!allowed||!b.isConnected||!body.contains(b)||x.checkday!==day||svPlanWoche()[0]!==year||![0,1,2].includes(val)||
      box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]')||
      !journal(saved,year).dates.get(day)?.some(([w,i])=>w===active&&i===stage))return;
   const field=checkKey(active,stage,day);
   if(saved[field]===val)delete saved[field];else saved[field]=val;
   if(persist)write();
   draw('[data-technikcheck="'+val+'"]');return;
  }
  if('practice'in x&&canPractice()&&!box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]')){
   const date=todayKey(),k=practiceKey(),entries=new Set(practiced());
   if(entries.has(date)){entries.delete(date);delete saved[checkKey(active,level+1,date)]}else entries.add(date);
   if(entries.size)saved[k]=[...entries];else delete saved[k];
   if(persist)write();
  }
  if('bookmark'in x||'pin'in x){
   if(!allowed||box.closest('#fwHub')?.querySelector(':is([data-mode=stop],[data-mode=rest])[aria-pressed=true]'))return;
   if(svPlanWoche()[0]!==year){error='Öffne das neue Technikjahr.';draw();return}
   const pin=bookmark();
   if('bookmark'in x){
    if(!pin)return;
    active=pin.w;level=pin.stage-1;
    draw('[data-l="'+level+'"]');body.querySelector('article').scrollIntoView({block:'center'});return;
   }
   if(done(active)>=level+1)return;
   if(pin?.w===active&&pin.stage===level+1)delete saved.lesezeichen;
   else saved.lesezeichen={w:active,stage:level+1};
   if(persist)write();
  }
  if('repeat'in x&&done(active)>=level+1){
   if(svPlanWoche()[0]!==year){error='Öffne das neue Technikjahr, um eine Stufe vorzumerken.';draw();return}
   if(merkstufe(saved,active)===level+1)delete saved['r'+active];
   else saved['r'+active]=level+1;
   if(persist)write();
  }
  if('now'in x)choose(Math.min(week,52));
  if('w'in x)choose(+x.w);
  if('preview'in x&&level<2&&done(active)===level+1){
   level++;draw('[data-l="'+level+'"]');body.querySelector('.sj-steps').scrollIntoView({block:'center'});return;
  }
  if('etappe'in x){
   level=+x.etappe;
   draw('[data-l="'+level+'"]');
   body.querySelector('.sj-steps').scrollIntoView({block:'start'});
   return;
  }
  if('l'in x)level=+x.l;
  if('mark'in x&&allowed&&done(active)<=level+1){
   const undo=done(active)===level+1;
   if(svPlanWoche()[0]!==year){
    error='Das neue Technikjahr hat begonnen. Öffne den Bereich erneut, bevor du eine Stufe speicherst.';
    draw();return;
   }
   if(undo&&practiced().length&&(!await svTrainingFrage('Stufe zurücknehmen?',[['Wiederholungen','Auch die Übungstage für diese Stufe werden entfernt.']],'Stufe zurücknehmen')||!b.isConnected||uid!==SVU?.id))return;
   const prior='vor'+active+'_'+(level+1),time='t'+active,reminder='r'+active;
   const previous=saved[prior];
   if(!undo)saved[prior]={stage:done(active),time:saved[time],repeat:saved[reminder]||false};
   // Older versions only recorded the dates of explicitly completed stages.
   const dated=[2,1].find(i=>i<=level&&typeof saved['d'+active+'_'+i]==='string')||0;
   const restore=Number.isInteger(previous?.stage)&&previous.stage>=0&&previous.stage<=level?previous.stage:dated;
   saved[active]=undo?restore:level+1;
   if(!undo&&saved.lesezeichen?.w===active&&level+1>=saved.lesezeichen.stage)delete saved.lesezeichen;
   const stamp='d'+active+'_'+(level+1);
   delete saved[reminder];
   if(undo){
    for(const k of Object.keys(saved))if(k.startsWith('check_'+active+'_'+(level+1)+'_'))delete saved[k];
    delete saved[practiceKey()];delete saved[stamp];delete saved[prior];delete saved[time];
    if(restore&&Number.isSafeInteger(previous?.time))saved[time]=previous.time;
    if(restore&&(previous?.repeat===true||Number.isInteger(previous?.repeat)&&previous.repeat>0&&previous.repeat<=restore))saved[reminder]=previous.repeat;
    if(!restore)delete saved[active];
   }
   else{saved['t'+active]=Date.now();saved[stamp]=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})}
   if(persist)write()
  }
  if('clearold'in x&&legacy&&await svTrainingFrage('Frühere Stufen löschen?',[],'Stufen löschen')&&box.isConnected&&write()===true){saved={};legacy=false}
  if('save'in x){
   if(persist&&(!await svTrainingFrage('Technikjahr '+year+' löschen?',[['Auf diesem Gerät','Stufen, Zeitpunkte, Einschätzungen und Vormerkungen dieses Jahres werden entfernt.']],'Jahr löschen')||!box.isConnected||uid!==SVU?.id))return;
   persist=!persist;const result=write();
   if(!result)persist=!persist;else if(result===true){legacy=false;if(!persist)saved={}}
  }
  draw('[data-'+Object.keys(x)[0]+'="'+Object.values(x)[0]+'"]');
  if(error)body.querySelector('[role=alert]')?.scrollIntoView({block:'nearest'});
 };
 box.addEventListener('sv-aufgabe',e=>{
  if(!Number.isInteger(e.detail)||e.detail<1||e.detail>52||!uid||uid!==SVU?.id)return;
  goal=null;choose(e.detail);
  if(box.open){draw();showTask()}else{box.addEventListener('toggle',showTask,{once:true});box.open=true}
  function showTask(){
   if(!box.open||!box.isConnected)return;
   body.querySelector('[data-l][aria-pressed=true]')?.focus({preventScroll:true});
   body.querySelector('article')?.scrollIntoView({block:'center'});
  }
 });
 box.addEventListener('sv-mode',()=>{if(box.open)draw()});
 box.ontoggle=()=>{if(box.open)draw();else{goal=null;showGoal()}};
 box.querySelector('span').textContent=SV_WOCHEN.filter((_,i)=>done(i+1)).length+' / 52';
 return ok=>{allowed=ok;if(box.open)draw()};
}

// Gemeinsame Prägungen für Technikjahr und Fit-Inn. Keine externen Bildabrufe.
function svPraegung(i,value,target){
 const done=value>=target;
 const [rim,light,shade,ink]=done?[
  ['#cf855a','#ffe2b7','#84482b','#392320'],
  ['#adbed1','#f5fbff','#637e97','#152638'],
  ['#edb744','#fff1ad','#9f6619','#322316']
 ][i%3]:['#78858c','#d2dade','#455158','#202c32'];
 const sign=[
  'M27 58V31L66 42 27 52M22 64H35M40 61L46 55 54 62 70 46',
  'M21 49H32L39 35 48 63 55 42 60 49H75M29 36L35 28M61 68L67 60',
  'M48 66C36 56 26 49 28 39C30 29 42 28 48 38C54 28 66 29 68 39C70 49 60 56 48 66M34 48H42L46 41 51 54 55 48H62',
  'M43 32L58 42 52 59H34L29 42ZM43 32V24M29 42L20 39M34 59L28 66M52 59L58 66M58 42L66 39M63 27H77M69 34H74',
  'M24 59L39 34 46 45M37 59L54 30 72 59ZM48 41L54 46 60 41',
  'M48 22L55 41 74 48 55 55 48 74 41 55 22 48 41 41ZM30 27V35M26 31H34M65 61V69M61 65H69'
 ][i];
 const facets=Array.from({length:24},(_,j)=>'<path transform="rotate('+j*15+' 48 48)" fill="'+(j%2?rim:j<7||j>19?light:shade)+'" d="M48 8L58.36 9.36 48 14Z"/>').join('');
 const pct=Math.min(100,Math.max(0,Number(value)||0)*100/target);
 return `<svg viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="none">
 <circle cx="48" cy="48" r="44" stroke="currentColor" opacity=".16" stroke-width="3"/>
 <circle cx="48" cy="48" r="44" stroke="${done?rim:'currentColor'}" stroke-width="3" stroke-linecap="round" transform="rotate(-90 48 48)" pathLength="100" stroke-dasharray="${pct} 100"/>
 <circle cx="48" cy="48" r="40" fill="${shade}"/><path fill="${rim}" d="M8 48A40 40 0 0 1 88 48Z"/>${facets}
 <circle cx="48" cy="48" r="34" fill="${ink}" stroke="${light}" stroke-width="1.5"/>
 <path d="M17 48A31 31 0 0 1 79 48" stroke="${rim}" opacity=".55"/>
 <g stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path transform="translate(0 2)" stroke="${shade}" d="${sign}"/><path stroke="${light}" d="${sign}"/></g>
 ${done?'<circle cx="76" cy="76" r="13" fill="'+light+'" stroke="'+ink+'" stroke-width="2"/><path d="M70 76l4 4 8-9" stroke="'+ink+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`;
}

function jkBallversuch(box,run,uid){
 const el=document.createElement('details');
 el.className='jk-ball';el.hidden=true;box.append(el);
 el.innerHTML=`<summary>Ball hochhalten</summary>
 <p>Zähle jeden Kontakt, bis der Ball den Boden berührt. Dann stoppst du die Uhr.</p>
 <strong aria-live="polite">Bereit</strong>
 <output role="timer">0:00</output>
 <label hidden>Ballkontakte<input inputmode="numeric" type="text" maxlength="5" autocomplete="off"></label>
 <p role="status"></p><button type="button" data-versuch>Versuch starten</button><button type="button" data-neu hidden>Versuch verwerfen</button>
 <small>Privates Üben. Beim Schließen werden deine lokalen Versuche gelöscht.</small>`;
 const [title,time,label,input,msg,button]=['strong','output','label','input','[role=status]','button'].map(s=>el.querySelector(s));
 let start=null,timer=null,best=null,seconds=null;
 const valid=()=>el.isConnected&&el.open&&!el.hidden&&box.open&&SVU?.id===uid&&jkIstKind()&&!run.open;
 const team=jkBallTeam(el,valid,()=>start===null,button);
 function reset(){
   team.close();clearInterval(timer);start=seconds=best=null;input.value='';label.hidden=true;discard.hidden=true;
   time.textContent='0:00';title.textContent='Bereit';button.textContent='Versuch starten';msg.textContent='';
 }
 const discard=el.querySelector('[data-neu]');
 discard.onclick=()=>{
   const saved=best;reset();best=saved;
   if(best!==null)title.textContent='Bestwert · '+best;
 };
 el.clear=()=>{el.hidden=true;el.open=false;reset()};
 el.ontoggle=()=>{if(!el.open)reset();else if(run.open)el.open=false};
 function tick(){
   if(!valid()){reset();return}
   const n=Math.floor((performance.now()-start)/1000);
   time.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 }
 button.onclick=()=>{
   if(!valid()){reset();return}
   if(team.open)return;
   if(start===null){
     start=performance.now();title.textContent='Versuch läuft';msg.textContent='';
     button.textContent='Stopp';tick();timer=setInterval(tick,250);return;
   }
   if(seconds===null){
     clearInterval(timer);tick();seconds=(performance.now()-start)/1000;
     title.textContent='Wie viele Kontakte?';label.hidden=false;button.textContent='Bestätigen';input.focus();return;
   }
   const n=Number(input.value);
   if(!/^\d{1,5}$/.test(input.value)||n<1){msg.textContent='Gib eine ganze Zahl ab 1 ein.';input.focus();return}
   // Grober Eingabeschutz im privaten Übungsmodus, kein Nachweis der Kontakte.
   if(seconds<1||n>Math.ceil(seconds*10)){
     msg.textContent='Die Zeit ist für diese Zahl sehr kurz. Prüfe die Eingabe oder starte neu.';
     el.querySelector('[data-neu]').hidden=false;return;
   }
   el.querySelector('[data-neu]').hidden=true;
   const record=best!==null&&n>best;
   best=Math.max(best||0,n);
   title.textContent=(record?'Neuer Bestwert':'Bestwert')+' · '+best;
   msg.textContent=n+(n===1?' Kontakt':' Kontakte')+' in '+time.textContent+' min';
   button.textContent='Neuer Versuch';start=seconds=null;label.hidden=true;input.value='';
 };
 return el;
}

function jkBallTeam(el,valid,idle,privateButton){
 const panel=document.createElement('details');
 panel.className='jk-team-ball';
 panel.innerHTML=`<summary>Teamwertung</summary>
 <p>Nur mit Freigabe. Dein Team sieht deinen Vornamen und deinen besten geteilten Versuch. Die App speichert dafür auch Start und Stopp. Du kannst deinen Eintrag entfernen.</p>
 <p role="status"></p><ol></ol>
 <label hidden>Ballkontakte<input inputmode="numeric" autocomplete="off" maxlength="5"></label>
 <button type="button" data-action="liste">Freigabe prüfen</button>
 <button type="button" data-remove hidden>Bestwert entfernen</button>
 <button type="button" data-back>Zurück zum Üben</button>`;
 el.append(panel);
 const main=panel.querySelector('[data-action]'),del=panel.querySelector('[data-remove]'),back=panel.querySelector('[data-back]');
 const msg=panel.querySelector('[role=status]'),list=panel.querySelector('ol'),label=panel.querySelector('label'),input=label.querySelector('input');
 let generation=0,id=null;
 function next(action,text){
   main.dataset.action=action;main.textContent=text;
   label.hidden=action!=='teilen';if(label.hidden)input.value='';
 }
 function close(){
   generation++;panel.open=false;id=null;msg.textContent='';list.replaceChildren();
   next('liste','Freigabe prüfen');main.disabled=del.disabled=false;del.hidden=true;
   privateButton.hidden=false;
 }
 panel.ontoggle=()=>{
   if(!panel.open||!idle()||!valid()){close();return}
   privateButton.hidden=true;
 };
 back.onclick=close;
 async function send(action){
   if(!valid()||!panel.open||!idle()||main.disabled)return;
   if(action==='teilen'&&(!/^\d{1,5}$/.test(input.value)||Number(input.value)<1)){
     msg.textContent='Gib eine ganze Zahl ab 1 ein.';input.focus();return;
   }
   const seq=++generation;
   const current=()=>seq===generation&&valid()&&panel.open;
   main.disabled=del.disabled=true;msg.textContent='Einen Moment …';
   try{
     const {data,error}=await SVB.sb.rpc('jk_ball',{p_aktion:action,p_versuch:id,p_zahl:action==='teilen'?Number(input.value):null});
     if(!current())return;
     if(error||typeof data?.aktiv!=='boolean')throw Error();
     if(!data.aktiv){
       list.replaceChildren();del.hidden=true;id=null;next('liste','Erneut prüfen');
       msg.textContent='Keine aktuelle Freigabe für die Teamwertung. Du kannst privat üben.';return;
     }
     if(action==='start'&&data.versuch){
       id=data.versuch;del.hidden=true;next('stopp','Stopp');msg.textContent='Die Uhr läuft. Zähle deine Kontakte.';return;
     }
     if(action==='stopp'&&data.gestoppt){
       next('teilen','Mit meinem Team teilen');msg.textContent='Gestoppt. Bestätige deine Kontakte innerhalb von zwei Minuten.';input.focus();return;
     }
     if(data.pruefen){msg.textContent='Die Zahl passt nicht zur Zeit. Prüfe deine Eingabe.';return}
     if(!Array.isArray(data.liste))throw Error();
     list.replaceChildren();
     for(const r of data.liste){
       const line=document.createElement('li');
       const name=document.createElement('span'),count=document.createElement('b');
       name.textContent=r.platz+'. '+r.name;count.textContent=String(r.zahl);
       count.setAttribute('aria-label',r.zahl+' Kontakte');line.append(name,count);
       if(r.ich)line.className='jk-eigen';
       list.append(line);
     }
     msg.textContent=(action==='zurueck'?'Bestwert entfernt. ':data.neu?'Neuer persönlicher Bestwert. ':action==='teilen'?'Dein Bestwert bleibt bestehen. ':'')+
       (data.liste.length?'Top 5 · Ballkontakte':'Noch kein Eintrag.');
     id=null;del.hidden=!data.liste.some(r=>r.ich);next('start','Teamversuch starten');
   }catch{
     if(!current())return;
     id=null;list.replaceChildren();del.hidden=true;next('liste','Stand prüfen');
     msg.textContent='Keine Bestätigung. Prüfe den Stand oder übe privat.';
   }finally{if(current())main.disabled=del.disabled=false}
 }
 main.onclick=()=>send(main.dataset.action);del.onclick=()=>send('zurueck');
 return {close,get open(){return panel.open}};
}

(function(){var s=document.createElement('style');s.textContent="/* Beta 0.99.219 · Jugendspieler in der App (svm149.js) */\n.jk-wrap{display:grid;gap:14px;max-width:760px}\n.jk-wrap h3,.jk h3{margin:0 0 10px;font-size:17px;text-wrap:balance}\n.jk-l{display:grid;gap:8px}\n.jk-t{display:grid;grid-template-columns:1fr auto;gap:8px 12px;align-items:center;padding:11px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}\n.jk-k{display:grid;gap:2px;min-width:0}\n.jk-k b{font-variant-numeric:tabular-nums}\n.jk-k span{overflow-wrap:anywhere}\n.jk-k small{color:var(--ink2);font-size:13px}\n.jk-st{font-size:12.5px;font-weight:700;margin-top:2px}\n.jk-st.ja{color:var(--green,#1a8f55)}.jk-st.nein{color:var(--red,#d14343)}.jk-st.offen{color:var(--ink2)}.jk-st.weg{color:var(--red,#d14343)}\n.jk-b{display:flex;gap:6px}\n.jk-b button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font:600 14px/1 inherit;cursor:pointer}\n.jk-b button.jk-ja.an{background:var(--green,#1a8f55);border-color:transparent;color:#fff}\n.jk-b button.jk-nein.an{background:var(--red,#d14343);border-color:transparent;color:#fff}\n.jk-b button:active{transform:scale(.97)}\n.jk-g{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n.jk-g span{font-size:13px;color:var(--ink2);margin-right:4px}\n.jk-g button{min-height:40px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);font:500 13.5px/1 inherit;cursor:pointer}\n.jk-box{margin:12px 0;padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}\n.jk-box .svt-h4{margin-top:0}\n.jk-f{display:grid;gap:6px;font-size:14px;font-weight:600;margin:8px 0}\n.jk-f input{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface,transparent);color:var(--ink);font:400 16px/1 inherit}\n.jk-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ink2);vertical-align:1px;margin-right:2px}\n.jk-dot.jk-ok{background:var(--green,#1a8f55)}.jk-dot.jk-halb,.jk-dot.jk-offen{background:#eab308}.jk-dot.jk-alt{background:var(--red,#d14343)}\n.svt-tag.jk-ok{background:rgba(26,143,85,.16);color:var(--green,#1a8f55)}\n.svt-tag.jk-halb,.svt-tag.jk-offen{background:rgba(234,179,8,.16)}\n.jk-doc p{line-height:1.55}\n@media (max-width:520px){.jk-t{grid-template-columns:1fr}.jk-b button{flex:1}}\n@media (prefers-reduced-motion:reduce){.jk-b button:active{transform:none}}\n.jk-wrap h3,.jk h3{font:800 clamp(24px,4vw,31px)/1.13 Heim,system-ui;letter-spacing:-.01em}\n.jk-l .jk-t{padding:16px;grid-template-columns:minmax(0,1fr) auto;gap:14px;border:1px solid var(--line);border-radius:16px}\n.jk-t .jk-k{gap:5px;line-height:1.35;overflow-wrap:anywhere}\n.jk-t .jk-k>b{font:800 21px/1.12 Heim,system-ui;font-variant-numeric:tabular-nums}\n.jk-t .jk-k small,.jk-t .jk-st{font-size:14px}\n.jk-t .jk-b button{font:650 15px InterV,system-ui;min-height:46px}\n.jk-t .jk-b .jk-ja.an{color:#07352b;background:#94edc8}\n.jk-t .jk-b .jk-nein.an{background:#942839;color:white}\n.jk-t .jk-b button:focus-visible{outline:3px solid #4287ee;outline-offset:3px}\n.jk-wrap .jk-box{overflow-wrap:anywhere}\n@media(max-width:600px){.jk-l .jk-t{grid-template-columns:minmax(0,1fr)}.jk-t .jk-b{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.jk-t .jk-b button{padding:7px 4px}}\n\n#jkHome .jk-bewegung{margin-top:18px;padding:4px 12px;color:var(--ink)}\n#jkHome .jk-bewegung summary{font:650 17px/1.3 InterV,system-ui;cursor:pointer;padding:14px 0;min-height:44px}\n#jkHome .jk-bewegung h3{margin:8px 0;font:800 29px/1.1 Heim,system-ui;color:inherit;text-transform:none;letter-spacing:0}\n#jkHome .jk-bewegung .jk-wahl{display:flex;flex-wrap:wrap;gap:6px}\n#jkHome .jk-bewegung button{min-height:48px;flex:auto;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;border:0;border-radius:12px;padding:10px;font:550 14px/1.3 InterV,system-ui;cursor:pointer}\n#jkHome .jk-bewegung button[aria-pressed=true]{background:var(--jk-sage,#98efd0);color:var(--jk-green,#082c25)}\n#jkHome .jk-bewegung p,#jkHome .jk-werte{font-size:15px;line-height:1.55;text-wrap:pretty;margin:12px 0}\n#jkHome .jk-bewegung .jk-freigabe{width:100%}\n#jkHome .jk-werte ol{font-variant-numeric:tabular-nums;list-style:none;padding:0;line-height:2}\n\n#jkHome .jk-werte li{padding:5px 0 9px;min-height:44px}\n#jkHome .jk-werte li span{display:block;height:6px;border-radius:4px;background:color-mix(in srgb,currentColor 45%,#34bd91)}\n\n.sv-tageskarte{color:inherit;line-height:1.45;text-wrap:pretty;margin:10px 0}\n.sv-tageskarte summary{min-height:48px;cursor:pointer;padding:12px 0;font:650 17px InterV,system-ui}\n.sv-tageskarte fieldset{border:0;min-width:0;padding:4px 0;margin:16px 0}\n.sv-tageskarte legend{font-weight:600;margin-bottom:6px}\n.sv-tageskarte button{min-height:48px;max-width:100%;font:inherit;font-size:15px;cursor:pointer;border:none;background:color-mix(in srgb,currentColor 8%,transparent);border-radius:14px;color:inherit;padding:12px;margin:2px}\n.sv-tageskarte button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n.sv-tageskarte article{padding:16px;background:color-mix(in srgb,#8fcaa9 13%,transparent);border-radius:18px}\n.sv-tageskarte h3{margin:8px 0;font-size:23px}\n.sv-jahr .sj-mitnahme summary{padding:12px 0;min-height:44px;box-sizing:border-box;font-weight:600;cursor:pointer}\n.sv-jahr .sj-mitnahme .sv-ballhinweis{min-height:3em;font-size:15px;line-height:1.5}\n.sv-phasen{position:relative;width:min(100%,380px);aspect-ratio:1;overflow:hidden;margin:auto}\n.sv-phasen img:first-child{width:200%;max-width:none;height:100%;position:absolute;left:0;top:0}\n.sv-phasen.zwei img:first-child{left:-100%}\n.sv-phasen img:last-child{width:13%;position:absolute;left:78%;bottom:4%;height:auto}\n.sv-phasen.schulter.zwei img:last-child{left:47%;bottom:3%}\n.sv-phasen.mitnahme img:last-child{left:65%}\n.sv-phasen.mitnahme.zwei img:last-child{left:76%}\n@media(prefers-reduced-motion:no-preference){.sv-phasen img:last-child{transition:left .35s ease,bottom .35s ease}}\n.sv-jahr{line-height:1.45;text-wrap:pretty;min-width:0}\n.sv-jahr summary,.sv-jahr a{display:block;cursor:pointer;color:inherit;padding:13px 0;min-height:48px;font-weight:600}\n.sv-jahr>summary{font-size:17px}\n.sv-jahr summary span{float:right;font-variant-numeric:tabular-nums;font-size:15px}\n.sv-jahr button,.sv-jahr select{min-height:46px;font:inherit;font-size:16px;border:0;border-radius:13px;color:inherit;background:color-mix(in srgb,currentColor 7%,transparent);padding:8px;cursor:pointer;min-width:0}\n.sv-jahr option{background:Canvas;color:CanvasText}\n.sj-resume:is([data-resume],[data-bookmark]){display:grid;width:100%;text-align:left;justify-content:start;gap:3px;padding:12px 16px;background:#c5d6be;color:#1c3027;border:0;border-radius:16px;white-space:normal}\n.sj-resume:is([data-resume],[data-bookmark]) small{font-size:13px;color:inherit;letter-spacing:normal}\n.sj-resume strong{font-size:17px;font-weight:600}\n.sj-finden>summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}\n.sj-finden input{box-sizing:border-box;width:100%;min-height:48px;font-size:16px;padding:10px 12px;border:0;border-radius:12px;background:#1b2221;color:#fff}\n.sj-finden input::placeholder{color:#c6d3cb}\n.sj-finden>div{max-height:min(38vh,330px);overflow:auto;overscroll-behavior:contain}\n.sj-finden>div button[data-jump]{display:grid;justify-items:start;text-align:left;width:100%;min-height:56px;padding:10px 14px;gap:4px;background:#1b2221;color:white;border:0;border-radius:12px;margin:0 0 4px;white-space:normal;overflow-wrap:anywhere}\n.sj-finden>div button[data-jump] small{color:#c7dfbb;font-size:14px}\n.sj-nav,.sj-weeks,.sj-steps{display:flex;gap:4px;margin:10px 0;flex-wrap:wrap}\n.sj-nav>*{flex:1 1 105px}.sj-weeks button{flex:1 1 44px;font-variant-numeric:tabular-nums}.sj-steps button{flex:1 1 62px;font-size:14px}\n.sv-jahr article{background:color-mix(in srgb,#8fcaa9 16%,transparent);padding:16px;border-radius:19px;margin-top:16px}\n.sv-jahr h3{font-size:clamp(23px,6vw,32px);line-height:1.1;margin:7px 0;overflow-wrap:anywhere}\n.sv-jahr button[aria-pressed=true],.sv-jahr [data-preview],.sv-jahr [data-mark]:not(.sj-undo){background:#afe0ca;color:#102b21;font-weight:600}\n.sv-jahr [data-mark].sj-undo{background:transparent;font-size:14px;text-decoration:underline;text-underline-offset:3px}\n.sv-jahr [data-mark],.sv-jahr [data-save]{width:100%}.sv-jahr [role=status]:not(:empty){margin-top:12px}\n.sv-jahr p{margin:12px 0;font-size:15px}.sv-jahr [role=alert]:empty{display:none}\n.sv-jahr article{overflow:hidden}\n.sv-jahr .sj-weg figure{margin:0 auto 10px;max-width:440px}\n.sv-jahr .sj-weg svg{display:block;width:100%;background:#12473c;border-radius:16px}\n.sv-jahr .sj-weg svg.sj-rasen{background:#12473c url('./fitness/rasen.webp') center/cover}\n.sv-jahr .sj-weg svg.sj-seite{background:#1b302c}\n.sv-jahr .sj-weg image{filter:drop-shadow(1px 2px 1.4px #071811a8)}\n.sv-jahr .sj-weg figcaption{font-size:14px;text-align:center;padding:8px 0 0}\n.sv-jahr .sj-weg button{width:100%;font-weight:600}\n.sv-jahr .sj-kontakte{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}\n.sv-jahr .sj-kontakte button{flex:1 1 78px;padding:8px 3px;min-height:44px;font-size:13px}\n.sv-jahr .sj-auftrag,.jk-vorschau .sj-auftrag{text-wrap:pretty;line-height:1.45}\n.sv-jahr .sj-auftrag span,.jk-vorschau .sj-auftrag span{display:block;margin:12px 0 2px;font-size:13px;font-weight:500;letter-spacing:.02em;color:inherit}\n.sv-jahr .sj-auftrag strong,.jk-vorschau .sj-auftrag strong{display:block;font-size:17px;font-weight:600;line-height:1.35}\n.sv-jahr .sj-blick{margin:18px 0;text-align:left}\n.sv-jahr .sj-blick strong{font-size:13px;font-weight:600;letter-spacing:.02em}\n.sv-jahr .sj-blick p{margin:3px 0 8px;text-wrap:pretty}\n.sv-jahr .sj-blick button{width:100%;font-weight:600}\n.sv-jahr .sj-title{padding:21px 28% 16px 16px;margin:-16px -16px 0;background:url(\"fitness/spielball.webp\") right -29px center / 32% auto no-repeat}\n.sv-jahr .sj-title h3{font-size:clamp(26px,7vw,34px);text-wrap:balance}\n.sv-jahr .sj-band{display:flex;align-items:center;gap:2px;height:16px;margin-bottom:15px}\n.sv-jahr .sj-band i{height:8px;flex:1;background:currentColor;opacity:.22;border-radius:1px}\n.sv-jahr .sj-band i.done{opacity:1;background:#419e79}.sv-jahr .sj-band i.now{height:16px;opacity:1}\n.sv-jahr summary:before{content:'›';display:inline-block;margin-right:8px}\n.sv-jahr[open]>summary:before,.sv-jahr details[open]>summary:before{transform:rotate(90deg)}\n.sv-jahr button:disabled{opacity:.7;cursor:default}\n@media(min-width:640px){.sv-jahr .sj-title{background-size:120px auto}}\n.sv-jahr .sj-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:18px 0;font:500 12px/1.35 InterV,system-ui;text-align:center;overflow-wrap:anywhere}\n.sv-jahr .sj-stat strong{display:block;font:650 30px/1.25 InterV,system-ui;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-etappen [data-etappe]{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:6px 0;min-height:54px;padding:10px 12px;text-align:left}\n.sv-jahr .sj-etappen span{flex:none;font-weight:650}\n.sv-jahr .sj-etappen small{font-size:14px;line-height:1.35;text-align:right;font-variant-numeric:tabular-nums;text-wrap:balance}\n.sv-jahr .sj-progress h4{margin:18px 0 8px;color:inherit;font-size:17px}\n.sv-jahr .sj-medal{display:flex;align-items:center;gap:12px;padding:8px 0}\n.sv-jahr .sj-medal svg{flex:none;width:62px;color:currentColor}\n.sv-jahr .sj-progress small{font-size:13px;display:block;margin-top:3px}\n.sv-jahr [data-jump],.sv-jahr :is([data-repeat],[data-pin]){width:100%;margin-top:7px;min-height:48px}\n.sv-jahr [data-jump]{text-align:left;padding:12px 16px}\n.sv-jahr :is([data-repeat],[data-pin]){font-size:14px}\n.sv-jahr [data-jump] span{font-weight:600;overflow-wrap:anywhere}\n.sv-jahr .sj-dates{display:flex;flex-wrap:wrap;gap:8px}\n.sv-jahr .sj-dates time{padding:7px 10px;border-radius:8px;font-variant-numeric:tabular-nums;background:color-mix(in srgb,#8fcaa9 17%,transparent)}\n.jk-zettel{padding:16px;margin:12px 0;border-radius:16px;background:color-mix(in srgb,#8fcaa9 13%,transparent);overflow-wrap:anywhere}\n.jk-zettel p{white-space:pre-line;line-height:1.45;margin:16px 0;text-wrap:pretty}\n.jk-zettel p>strong{display:block;font-size:13px;font-weight:600;line-height:1.4;margin-bottom:3px}\n.jk-zettel p:last-of-type{font-size:18px;font-weight:550;letter-spacing:-.015em}\n.jk-zettel p:last-of-type>strong{letter-spacing:normal;color:#a7e4c9}\n:root[data-theme=hell] .jk-zettel p:last-of-type>strong{color:#226448}\n.jk-zettel button{display:block;width:100%;border:0;border-radius:12px;padding:12px;color:#102b21;background:#afe0ca;font:600 16px InterV,system-ui;min-height:48px;cursor:pointer}\n.sv-trainfrage{margin:auto;inset:0;background:Canvas;color:CanvasText;width:min(420px,calc(100vw - 28px));max-height:85dvh;overflow:auto;box-sizing:border-box;padding:22px;border:none;border-radius:22px;text-align:left;overflow-wrap:anywhere}\n.sv-trainfrage::backdrop{background:rgba(7,15,20,.62)}\n.sv-trainfrage h2{color:inherit;margin:0 0 18px;font:650 23px/1.16 InterV,system-ui}\n.sv-trainfrage p{color:inherit;margin:16px 0;white-space:pre-line;font:400 16px/1.45 InterV,system-ui}\n.sv-trainfrage strong{display:block;font-size:13px;font-weight:600;opacity:.76;margin-bottom:3px}\n.sv-trainfrage button{border:0;cursor:pointer;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;width:100%;margin-top:8px;min-height:48px;padding:10px;border-radius:14px;font:600 16px InterV,system-ui}\n.sv-trainfrage:not([data-keep]) [data-accept],.sv-trainfrage[data-keep] button:not([data-accept]){color:#102b21;background:#afe0ca}\n.sv-trainfrage button:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n.sv-trainfrage{background:#102028;color:#f5faf8}\n:root[data-theme=hell] .sv-trainfrage{background:#f5f8f6;color:#102b21}\n.sv-jahr .sj-archiv [data-archiv]{display:grid;width:100%;text-align:left;gap:3px;padding:12px 0;background:none;color:inherit;white-space:normal;overflow-wrap:anywhere}\n.sv-jahr .sj-archiv [data-archiv] small{font-size:13px;font-weight:450}\n.sv-jahr .sj-archiv [data-archiv] small:last-child{font-weight:650}\n.sv-jahr .sj-archiv [data-archiv]{margin:0 0 8px}\n.sv-jahr .sj-archiv [data-erase]{margin-top:12px}\n.sv-jahr .sj-archiv [data-archiv] small:first-of-type{opacity:.82}\n.sv-bildfolge{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}\n.sv-bildfolge button{min-height:48px;flex:1 1 auto;white-space:normal}\n#fwHub .fw-detail .sv-bildfolge button{background:color-mix(in srgb,currentColor 8%,transparent);border-radius:12px;padding:10px 12px}\n#fwHub .fw-detail .sv-bildfolge button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n#jkHome .jk-lauf [data-lap]{width:100%;margin-top:8px}\n#jkHome .jk-lauf [hidden]{display:none}\n#jkHome .jk-lauf [data-undo-lap]{min-height:44px;background:transparent;color:inherit;font-size:15px;border:0;text-decoration:underline;text-underline-offset:4px}\n#jkHome .jk-lauf [data-undo-lap][hidden]{display:none}\n#jkHome .jk-abschnitte{max-height:255px;overflow:auto;margin-block:14px;font-variant-numeric:tabular-nums}\n#jkHome .jk-abschnitte table{width:100%;font-size:15px;color:inherit;border-collapse:collapse}\n#jkHome .jk-abschnitte caption{text-align:left;font-weight:650;margin-bottom:8px}\n#jkHome .jk-abschnitte :is(th,td){text-align:right;padding:7px 4px;color:inherit}\n#jkHome .jk-abschnitte th:first-child{text-align:left}\n#jkHome .jk-abschnitte tbody tr:first-child{background:color-mix(in srgb,currentColor 8%,transparent)}\n#jkHome .jk-abschnitte small{display:block;margin:8px 0;font-size:13px}\n#jkHome .jk-laufbadge:not([hidden]){display:flex;align-items:center;gap:12px;padding:4px 0 12px}\n#jkHome .jk-laufbadge svg{flex:none;width:60px;height:60px}\n#jkHome .jk-zeitraum{margin-block:10px 16px}\n#jkHome .jk-vorher{padding:0 12px;border-radius:14px;background:color-mix(in srgb,currentColor 5%,transparent);overflow-wrap:anywhere}\n#jkHome .jk-vorher summary{font-size:15px;min-height:46px;align-content:center}\n#jkHome .jk-vorher small{display:block;font-size:14px;line-height:1.45;padding-bottom:14px}\n#jkHome .jk-rueckblick{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:12px}\n#jkHome .jk-rueckblick button{flex:1 1 124px;white-space:normal}\n#jkHome .jk-gespraech:not(:empty){font-size:15px;line-height:1.45;text-wrap:pretty;padding-bottom:16px}\n#jkHome .jk-vorher p{font-weight:600;white-space:pre-line}\n#jkHome .jk-zeitraum .jk-zettel button{color:#102b21;background:#afe0ca;white-space:normal}\n\n.jk-uebstand:not(:empty){display:grid;gap:8px;margin:16px 0;font-size:15px;font-variant-numeric:tabular-nums}\n.jk-uebstand>div{display:flex;gap:5px}\n.jk-uebstand i{flex:1;height:6px;border-radius:4px;background:currentColor;opacity:.14}\n.jk-uebstand i.geschafft{opacity:.9}\n.jk-uebstand small{line-height:1.45;text-wrap:pretty}\n\n#jkHome .jk-vergleich:not([hidden]){display:grid;gap:12px;margin:16px 0;font-size:15px;font-variant-numeric:tabular-nums}\n#jkHome .jk-vergleich i,#jkHome .jk-abschnitte td i{display:block;height:5px;border-radius:4px;margin-top:5px;background:currentColor}\n#jkHome .jk-vergleich div:first-child i{opacity:.42}\n#jkHome .jk-abschnitte td i{margin-left:auto;height:3px;opacity:.65}\n#jkHome .jk-vergleich small{font-size:14px;line-height:1.45;text-wrap:pretty}\n\n.sv-jahr .sj-log{margin:18px 0;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-log summary{display:grid;grid-template-columns:1fr auto;gap:6px;min-height:48px;align-items:center;cursor:pointer}\n.sv-jahr .sj-log summary b{font-size:14px;font-weight:550}\n.sv-jahr .sj-log summary i{grid-column:1/-1;height:6px;border-radius:4px;background:currentColor;opacity:.72}\n.sv-jahr .sj-log details>div{display:grid;grid-template-columns:auto 1fr;gap:14px;padding:8px 0;font-size:15px}\n.sv-jahr .sj-log ul{list-style:none;padding:0;margin:0;line-height:1.55}\n.sv-jahr .sj-log summary span::before{content:'＋ ';font-weight:500}\n.sv-jahr .sj-log details[open] summary span::before{content:'− '}\n.sv-jahr .sj-log summary::before{content:none}\n.sv-jahr .sj-log summary span{float:none;text-align:left}\n.sv-jahr .sj-log summary b{text-align:right}\n.sv-jahr .sj-ziel{margin:0 -16px 16px;padding:18px 16px 6px;overflow-wrap:anywhere;background:#192220;color:#f4f7f3;color-scheme:dark;text-align:left}\n.sv-jahr .sj-ziel>small:first-child{display:block;color:#c7dfbb;font-size:12px;font-weight:650;letter-spacing:.08em;text-transform:uppercase}\n.sv-jahr .sj-ziel>p:first-of-type{margin:6px 0 14px;font-size:clamp(20px,5vw,25px);font-weight:600;letter-spacing:-.02em;line-height:1.2}\n.sv-jahr .sj-ziel>.sj-zieltage{display:block;color:#bfccc6;font-size:14px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-ziel>button[data-ziel-stufe]{display:block;width:100%;margin:16px 0 4px;min-height:48px;padding:10px 12px;background:#c7dfbb;color:#17241e;text-align:center;text-decoration:none;font-weight:650}\n.sv-jahr .sj-ziel>button:last-child{color:#c7dfbb;font-size:14px;text-decoration:none}\n.sv-jahr .sj-ziel :is(button,summary,select):focus-visible{outline:2px solid #fff;outline-offset:2px}\n.sv-jahr .sj-ziel .sj-selbst select{background:#303e39;color:#fff}\n.sv-jahr .sj-ziel p{margin:4px 0;text-wrap:pretty;font-size:17px;font-weight:500;line-height:1.35}\n.sv-jahr .sj-ziel button{min-height:44px;background:transparent;color:inherit;text-decoration:underline;text-underline-offset:4px;text-align:left;padding:6px 0}\n#jkHome .jk-lauf>.jk-phase{display:block;text-align:center;margin-top:12px;letter-spacing:.11em;text-transform:uppercase;font-size:12px;font-weight:650}\n#jkHome .jk-lauf>strong{display:block;text-align:center;font:550 clamp(52px,16vw,76px)/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.05em;margin:4px 0 16px}\n#jkHome .jk-lauf .jk-wahl button{flex:1;min-height:54px;font-size:16px}\n#jkHome .jk-lauf [data-start]{background:var(--jk-sage,#98efd0);color:var(--jk-green,#082c25)}\n#jkHome .jk-lauf [data-end]:disabled{opacity:.5}\n#jkHome .jk-lauf label{display:block;margin:16px 0 8px;font-size:14px}\n#jkHome .jk-lauf input{margin-top:6px;border:0;border-radius:12px;padding:8px 14px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);font-variant-numeric:tabular-nums}\n#jkHome .jk-laufinfo summary{padding-block:14px;font-size:14px;cursor:pointer}\n.sv-jahr .sj-ziel .sj-selbst{margin:0;text-align:left}\n.sv-jahr .sj-selbst summary{cursor:pointer;min-height:44px;line-height:1.35;padding:12px 0;box-sizing:border-box;font-size:16px}\n.sv-jahr .sj-selbst label{display:grid;gap:6px;min-width:0;font-size:14px}\n.sv-jahr .sj-selbst select{width:100%;min-width:0;min-height:48px;font-size:16px}\n.sv-jahr .sj-selbst [role=status]{font-size:16px;line-height:1.45;text-wrap:pretty}\n.sv-jahr .sj-selbst small{display:block;margin-top:8px;line-height:1.4;text-transform:none;letter-spacing:normal}\n.jk-vergleich table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:clamp(12px,3.8vw,16px)}\n.jk-vergleich :is(th,td){padding:8px 0;text-align:right}\n.jk-vergleich th:first-child{text-align:left}\n.jk-vergleich caption{text-align:left;padding-top:12px}\n.jk-vergleich button{white-space:normal;min-height:48px;margin-top:12px;width:100%}\n.sv-phasen.vierfuessler img:first-child{width:168%;height:auto;top:8%;left:10%;clip-path:polygon(0 0,40% 0,40% 56%,46% 56%,46% 100%,0 100%)}\n.sv-phasen.vierfuessler.zwei img:first-child{left:-68%;clip-path:polygon(40% 0,100% 0,100% 100%,46% 100%,46% 56%,40% 56%)}\n.sv-phasen.vierfuessler_1.zwei img:first-child,.sv-phasen.vierfuessler_2.zwei img:first-child{width:168%;height:auto;top:8%;left:10%;clip-path:inset(0 54% 0 0)}\n.sv-phasen.vierfuessler_2.zwei img:first-child{left:-72%;clip-path:inset(0 0 0 46%)}\n.sj-rumpf .sv-phasen[hidden]{display:none}\n.sj-rumpf .sv-phasen{aspect-ratio:1.75}\n.sv-jahr .sj-rumpf .sv-phasen img:first-child{top:-22%}\n.sj-rumpf small{display:block;text-align:center;margin:8px 0}\n.sj-rumpf>button{width:100%;min-height:46px}\n.sv-tageskarte .sv-teamwoche{margin:8px 0 16px}\n.sv-tageskarte .sv-teamwoche summary{font-size:16px;min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.sv-teamwoche ul{list-style:none;padding:0;margin:0 0 8px}\n.sv-teamwoche li{display:flex;align-items:baseline;gap:12px;padding:8px 0;font-size:16px}\n.sv-teamwoche time{font-variant-numeric:tabular-nums;min-width:6.5em}\n.sv-teamwoche li strong{font-size:16px;font-weight:600}\n.sv-teamwoche small{display:block;font-size:14px;line-height:1.45;text-wrap:pretty}\n.jk-uebstand .jk-vorschau>summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer;font-weight:600;list-style:none}\n.jk-vorschau>summary::-webkit-details-marker{display:none}\n.jk-vorschau>summary::after{content:\"\";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 6px}\n.jk-vorschau[open]>summary::after{transform:rotate(225deg)}\n.jk-uebstand .jk-vorschau p{line-height:1.45;margin:0 0 8px;text-wrap:pretty}\n.sv-jahr .sj-revisit button{display:grid;gap:4px;width:100%;text-align:left;padding:12px 16px;min-height:48px;line-height:1.4;overflow-wrap:anywhere}\n.sv-jahr .sj-revisit small{font-variant-numeric:tabular-nums;text-wrap:pretty}\n.jk-uebstand .jk-uebwege{margin-top:14px;font-size:14px;line-height:1.55;font-variant-numeric:tabular-nums}\n.jk-uebstand .jk-uebwege>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;padding-block:3px}\n.jk-uebstand .jk-uebwege time{opacity:.82}\n\n.sv-jahr .sj-aufbau{display:block;width:100%;height:auto;aspect-ratio:3.3;object-fit:cover;object-position:center 55%;border-radius:14px;margin:12px 0}\n\n#jkHome .jk-ball{background:#1b2221;color:#f1f5ef;border-radius:20px;padding:0 16px;margin-top:12px}\n#jkHome .jk-ball[open]{padding-bottom:18px}\n#jkHome .jk-ball summary{padding:21px 65px 21px 0;color:#c7dfbb;background:url(\"fitness/spielball.webp\") center right / 54px auto no-repeat;cursor:pointer}\n#jkHome .jk-ball :is(p,small,label,strong){display:block;color:inherit;line-height:1.45;margin:10px 0}\n#jkHome .jk-ball output{display:block;color:#c7dfbb;font:600 52px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums}\n#jkHome .jk-ball :is(button,input){box-sizing:border-box;width:100%;min-height:50px;border:0;border-radius:15px;background:#c7dfbb;color:#17241e;font:600 16px InterV,system-ui}\n#jkHome .jk-ball input{background:#34453e;color:white;padding:8px 14px}\n#jkHome .jk-ball [hidden]{display:none}\n#jkHome .jk-lauf[open]+.jk-ball,#jkHome .jk-lauf:has(+.jk-ball[open]),#jkHome .jk-ball[hidden]{display:none!important}\n\nhtml[data-theme] #jkHome .jk-bewegung details.jk-ball{background-color:#1b2221!important;color:#f1f5ef!important;color-scheme:dark}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball :is(summary,output){color:#c7dfbb!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball :is(p,label,strong,small){color:#f1f5ef!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball button{background:#c7dfbb!important;color:#17241e!important}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball input{background:#34453e!important;color:white!important}\n\n#jkHome .jk-ball .jk-team-ball{background:transparent!important;margin:12px 0 0;padding:0}\n#jkHome .jk-ball .jk-team-ball summary{background:none;padding:14px 0}\n#jkHome .jk-team-ball ol{list-style:none;padding:0;font-variant-numeric:tabular-nums}\n#jkHome .jk-team-ball li{padding:7px 0;overflow-wrap:anywhere}\n#jkHome .jk-team-ball .jk-eigen{font-weight:700;color:#c7dfbb}\n#jkHome .jk-team-ball button{margin-top:8px}\nhtml[data-theme] #jkHome .jk-bewegung .jk-ball .jk-team-ball :is([data-back],[data-remove]){background:#34453e!important;color:#fff!important}\n#jkHome .jk-ball:has(.jk-team-ball[open])>:not(summary,.jk-team-ball){display:none!important}\n\n#jkHome .jk-team-ball li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:baseline}\n#jkHome .jk-team-ball li b{font:650 20px/1.2 InterV,system-ui;font-variant-numeric:tabular-nums;color:inherit}\n#jkHome .jk-team-ball li.jk-eigen{padding:10px 12px;border-radius:12px;background:#34453e}\n\n.sv-jahr .sj-ziel .sj-zuletzt{display:block;margin-top:5px;font-weight:600;font-variant-numeric:tabular-nums;text-wrap:pretty}\n\n.sj-finden .sj-filter{display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:15px;margin-top:8px;background:#1b2221}\n.sj-finden .sj-filter button[data-filter]{flex:1 0 auto;width:auto;min-height:44px;margin:0;padding:6px 8px;border:0;border-radius:11px;color:#dae4df;background:transparent;font:550 14px/1.2 InterV,system-ui}\n.sj-finden .sj-filter button[data-filter][aria-pressed=true]{background:#c5e0bb;color:#14251c}\n\n.sv-jahr .sj-log li button[data-logday],.sv-jahr article button.sj-logback{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;width:100%;margin:0;padding:8px 0;background:none;color:inherit;border:0;text-align:left;font:550 15px/1.45 InterV,system-ui;cursor:pointer;text-wrap:pretty}\n.sv-jahr .sj-log button[data-logday]:after{content:'›';font-size:21px}\n.sv-jahr .sj-log details>div>b{padding-top:8px}\n.sv-jahr .sj-wochen{max-width:440px;margin-block:18px;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-wochen table{width:100%;table-layout:fixed;border-spacing:0 4px;font:inherit;font-size:12px}\n.sv-jahr .sj-wochen :is(th,td){text-align:center;padding:0;border:0;color:inherit}\n.sv-jahr .sj-wochen th:first-child{width:43px;text-align:left}\n.sv-jahr .sj-wochen td span{display:inline-grid;place-items:center;max-width:100%;width:29px;aspect-ratio:1;border-radius:50%}\n.sv-jahr .sj-wochen [data-tag=\"offen\"]{opacity:.45}\n.sv-jahr .sj-wochen :is([data-tag=\"geübt\"],[data-tag=\"wiederholt\"]) span{background:#bee1bd;color:#14251e;font-weight:700}\n.sv-jahr .sj-wochen [data-tag=\"wiederholt\"] span{text-decoration:underline;text-underline-offset:2px}\n\n.sv-jahr .sj-wochen .sj-bilanz summary{padding-inline-start:6px;min-height:44px;align-content:center;cursor:pointer}\n.sv-jahr .sj-bilanz p{margin:0 0 12px;overflow-wrap:anywhere}\n.sv-jahr .sj-bilanz span{display:block;font-size:14px;font-variant-numeric:tabular-nums}\n\n#jkHome .jk-lauf .jk-backup{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;background:transparent;color:inherit;border:0;padding:0;text-align:left;font:inherit;font-weight:600}\n#jkHome .jk-backup::after{content:\"\";flex:0 0 44px;height:26px;border-radius:20px;background:radial-gradient(circle at 13px center,#fff 9px,transparent 10px),#687078}\n#jkHome .jk-backup[aria-checked=true]::after{background:radial-gradient(circle at 31px center,#132820 9px,transparent 10px),#afe0ca}\n#jkHome .jk-lauf .jk-backup[hidden],#jkHome .jk-lauf .jk-savehint[hidden]{display:none}\n\n#jkHome .jk-quartalwahl{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding-bottom:14px}\n#jkHome .jk-quartalwahl button{min-height:46px;color:inherit;background:transparent;border:0;border-radius:12px;font:600 15px/1.3 system-ui}\n#jkHome .jk-quartalwahl button[aria-pressed=true]{color:#102b21;background:#afe0ca}\n#jkHome .jk-staerken{padding:0 12px;overflow-wrap:anywhere}\n#jkHome .jk-staerken summary{min-height:46px;align-content:center;font-size:15px;cursor:pointer}\n#jkHome .jk-staerken strong{display:block;font-size:14px;margin:12px 0 6px;font-variant-numeric:tabular-nums}\n#jkHome .jk-staerken p{white-space:pre-line;margin:6px 0;line-height:1.45;text-wrap:pretty}\n#jkHome .jk-staerken small{display:block;padding:10px 0 16px;font-size:14px;line-height:1.45}\n.sv-jahr .sj-feld{position:relative;aspect-ratio:5/3;overflow:hidden;border-radius:16px;background:#1b302c}\n.sv-jahr .sj-feld.sj-rasen{background:#12473c url('./fitness/rasen.webp') center/cover}\n.sv-jahr .sj-feld>*{position:absolute;box-sizing:border-box}\n.sv-jahr .sj-feld img{max-width:none;object-fit:contain;filter:drop-shadow(1px 2px 2px #071811a8)}\n.sv-jahr .sj-zone{background:#aaf6da40;border:1px dashed #e2fff2;border-radius:4px}\n.sv-jahr .sj-tor{border:3px solid white;border-bottom:0}\n.sv-jahr .sj-linie{background:#e2fff2}\n.sv-jahr .sj-weg>summary{min-height:44px;align-content:center;cursor:pointer;font-weight:600}\n.sv-jahr .sj-kontakte button[aria-pressed=true]{background:#bee1bd!important;color:#14251e!important}\n.sv-jahr .sj-boden{background:#12473c url('./fitness/rasen.webp') center/cover;border-top:1px solid #bee1bd}\n.sv-jahr .sj-pass{display:block;text-align:center;font-size:16px;font-weight:650;font-variant-numeric:tabular-nums;margin:0 0 12px}\n\n.sv-jahr .sj-stand{position:relative;overflow:hidden;width:min(100%,260px,37vh);aspect-ratio:1;margin:10px auto}\n.sv-jahr .sj-stand img{display:block;position:absolute;top:0;width:300%;max-width:none;height:100%;object-fit:fill}\n\n.sv-jahr .sj-check{margin:18px 0;text-align:left;text-wrap:pretty}\n.sv-jahr .sj-check div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:6px;margin:9px 0}\n.sv-jahr .sj-check button{min-height:48px;padding:8px;font-size:15px;text-wrap:balance;border:0;border-radius:14px}\n.sv-jahr .sj-check button[aria-pressed=true]{background:#bee1bd;color:#14251e;font-weight:650}\n.sv-jahr .sj-check small,.sv-jahr [data-logday] small{display:block;font-size:13px;line-height:1.45}\n\n.sv-jahr .sj-takt summary{cursor:pointer;min-height:44px;align-content:center;font-weight:600}\n.sv-jahr .sj-takt>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:18px 12px 8px;background:#172522;color:#fff;border-radius:18px;text-align:center}\n.sv-jahr .sj-takt :is(small,strong,p){grid-column:1/-1;color:#bce5d2;margin:0;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-takt strong{font-size:clamp(22px,6vw,32px);color:white;min-height:2.4em;line-height:1.2;align-content:center;text-wrap:balance}\n.sv-jahr .sj-takt p{margin-bottom:10px;font-size:14px}\n.sv-jahr .sj-takt :is(label,button,select){min-height:44px;min-width:0;font-size:16px}\n.sv-jahr .sj-takt button{border:0;border-radius:12px;background:#30423c;color:white;padding:6px}\n.sv-jahr .sj-takt [data-play]{background:#b4e7cf;color:#13221e}\n.sv-jahr .sj-takt label{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;font-size:13px;gap:4px;color:#dcf4ea}\n.sv-jahr .sj-takt select{max-width:100%;background:#172522;color:white;border:0;padding:2px}\n.sv-jahr .sj-takt input{width:20px;height:20px;accent-color:#b4e7cf}\n\n.sv-jahr .sj-takt button:disabled{opacity:.55}\n.sv-jahr .sj-takt button[data-next]:last-child{background:#b4e7cf;color:#13221e}\n.sv-jahr .sj-takt strong[aria-live]{min-height:3.6em;overflow-wrap:anywhere}\n.sv-jahr .sj-vergleich{margin-block:20px;text-align:left;text-wrap:pretty}\n.sv-jahr .sj-vergleich section{max-width:640px;margin-top:12px;padding:16px;background:#1a2624;color:#f5faf7;border-radius:20px}\n.sv-jahr .sj-vergleich h5{font:600 17px/1.3 InterV,system-ui;margin:0 0 16px;letter-spacing:-.025em}\n.sv-jahr .sj-paar{display:grid;max-width:440px;grid-template-columns:repeat(auto-fit,minmax(min(100%,116px),1fr));gap:12px}\n.sv-jahr .sj-paar time{display:block;color:#b8c6c1;font:500 13px/1.5 system-ui;font-variant-numeric:tabular-nums}\n.sv-jahr .sj-paar strong{display:block;font:600 16px/1.35 InterV,system-ui;text-wrap:balance}\n.sv-jahr .sj-paar div:last-child strong{color:#c6e8cb}\n.sv-jahr .sj-vergleich section p{color:#dbe5e1;font:400 15px/1.45 InterV,system-ui;margin:16px 0 4px}\n.sv-jahr .sj-vergleich section button{min-height:44px;background:transparent;color:#c6e8cb;border:0;text-align:left;padding:8px 0;font:600 15px/1.3 InterV,system-ui}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.220 · Spielwelt für die Jugend (297_jugend_spielwelt.sql, Präfix jw / JW)
   Albert, 08.12.2026: „Eine geile App für die Kids, schnell, Look wie bei EA Sports FIFA, coole Übergänge,
   Animationen und Sounds.“ Spielerkarte und Karriere, Ranglisten und Duelle unter Mitspielern, Trainingsserien
   mit Belohnungen, Urlaub ohne gerissene Serie (Trainer bestätigt), Skills in Bronze, Silber und Gold vom Trainer,
   Freunde zum Probetraining einladen. Für das Trainerteam: Spielwelt (Pausen, Skills, Belohnungen, Werber) und
   Analyse (Form, Teamstärken, Tendenzen, Gegner vorbereiten).
   - Kind: Karte auf der Startseite (#jwHome), Karriere als Vollbild (#jwHub) mit eigenen Bildschirmen.
     Beim ersten Öffnen am Tag oder nach einem Aufstieg läuft der Auftritt (Walkout). Töne über WebAudio, abschaltbar,
     bei „Bewegung reduzieren“ keine Animationen. Was das Kind schon gesehen hat, merkt sich das Gerät (sv_jw_seen:<Kind>).
   - Werte kommen nur vom Server (jugend_karte, jugend_rangliste). Einschätzungen des Trainerteams sind nie dabei.
   ===================================================================== */
const JW = { d:null, am:0, lauf:null, kat:null, stack:[], ctx:null, tr:{}, gegner:{} };
const jwE = v => svEsc(v == null ? '' : String(v));
function jwRM(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
async function jwRpc(fn, args){ const { data, error } = await SVB.sb.rpc(fn, args || {}); if(error) throw error; return data; }
function jwFehler(e){ kToast(String((e && e.message) || e)); }
const JW_JUGEND = m => !!m && !['h1', 'h2', 'soma'].includes(m);

/* ---------- Töne (WebAudio, ohne Dateien) ---------- */
function jwTonAn(){ try{ return localStorage.getItem('sv_jw_ton') !== '0'; }catch(e){ return true; } }
function jwTon(art){
  if(!jwTonAn()) return; let ac;
  try{ if(!JW.ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return; JW.ctx = new C(); } ac = JW.ctx; if(ac.state === 'suspended') ac.resume(); }catch(e){ return; }
  try{
    const t = ac.currentTime + .01, out = ac.createGain(); out.gain.value = .2; out.connect(ac.destination);
    const osc = (typ, f0, f1, dauer, start = 0, vol = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f0, t + start);
      if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + start + dauer); g.gain.setValueAtTime(.0001, t + start); g.gain.exponentialRampToValueAtTime(vol, t + start + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + start + dauer); o.connect(g); g.connect(out); o.start(t + start); o.stop(t + start + dauer + .05); };
    const rausch = (dauer, f0, f1, vol = 1, start = 0) => { const n = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * dauer)), ac.sampleRate), d = n.getChannelData(0);
      for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = n; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(f0, t + start); bp.frequency.exponentialRampToValueAtTime(f1, t + start + dauer); const g = ac.createGain(); g.gain.setValueAtTime(.0001, t + start);
      g.gain.exponentialRampToValueAtTime(vol, t + start + dauer * .3); g.gain.exponentialRampToValueAtTime(.0001, t + start + dauer); s.connect(bp); bp.connect(g); g.connect(out); s.start(t + start); s.stop(t + start + dauer); };
    if(art === 'tap') osc('triangle', 900, 650, .06, 0, .3);
    else if(art === 'wisch') rausch(.32, 380, 2600, .55);
    else if(art === 'boom'){ osc('sine', 150, 38, .7, 0, 1); rausch(.45, 260, 70, .5); }
    else if(art === 'glanz') [1319, 1568, 1976, 2637].forEach((f, i) => osc('sine', f, 0, .5, i * .07, .22));
    else if(art === 'muenze'){ osc('square', 988, 0, .08, 0, .2); osc('square', 1319, 0, .26, .08, .2); }
    else if(art === 'level'){ [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, 0, .22, i * .1, .45)); osc('triangle', 1568, 0, .55, .42, .35); }
    else if(art === 'sieg') [784, 988, 1175, 1568].forEach((f, i) => osc('square', f, 0, .16, i * .09, .18));
    else if(art === 'knapp') osc('triangle', 392, 300, .4, 0, .35);
    else if(art === 'pfiff'){ osc('sine', 2900, 2700, .18, 0, .25); osc('sine', 2900, 2750, .45, .24, .25); }
  }catch(e){}
}

/* ---------- Kleine Helfer ---------- */
const JW_ICO = {
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4 2.5-5.2.3 1.7 1 2.7 2 3.2C11 8.5 11.3 5.8 12 3z"/>',
  duell:'<path d="M5 3l7 7M3 5l2-2M19 3l-7 7M21 5l-2-2"/><path d="M8 12l-4 4 2 2 4-4M16 12l4 4-2 2-4-4"/>',
  rang:'<path d="M8 21V11H4v10M14 21V5h-4v16M20 21v-7h-4v7"/>',
  medaille:'<circle cx="12" cy="14" r="6"/><path d="M8.5 9 6 3h4l2 4 2-4h4l-2.5 6"/><path d="m12 11.5.9 1.8 2 .3-1.4 1.4.3 2L12 16l-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
  blitz:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  sonne:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  freunde:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1"/><path d="M17 4.5a3.5 3.5 0 0 1 0 7M19 14a4.5 4.5 0 0 1 3 4.5V20"/>',
  ton:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  stumm:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  zurueck:'<path d="M15 5l-7 7 7 7"/>', zu:'<path d="M6 6l12 12M18 6 6 18"/>',
  ball:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M16 10l4.5-1.5M14.5 14.5l2.5 4M9.5 14.5 7 18.5M8 10 3.5 8.5"/>',
  stern:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  ziel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  pass:'<path d="M3 17c4-8 10-11 18-11"/><path d="m16 3 5 3-3 5"/><circle cx="5" cy="18" r="2"/>',
  uhr:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', haken:'<path d="m4 12 5 5L20 6"/>',
  kalender:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', diamant:'<path d="M12 21 3 9l3-6h12l3 6z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/>',
  stapel:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', pokal:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  keim:'<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 11C12 8 10 5 4 5c0 3 2.5 6 8 6z"/>'
};
const jwI = (n, c) => `<svg class="jw-i${c ? ' ' + c : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${JW_ICO[n] || ''}</svg>`;
const JW_ABZ_ICO = { erstes_training:'keim', serie_5:'flamme', serie_10:'flamme', serie_25:'flamme', immer_da:'kalender', erstes_tor:'ball', hattrick:'stern', torjaeger:'ziel',
  vorlagen:'pass', dauerbrenner:'uhr', zuverlaessig:'haken', goldstueck:'diamant', sammler:'stapel', aufsteiger:'pokal', talentscout:'freunde' };
const JW_ATTR = [['TRN', 'Training'], ['TOR', 'Tore'], ['VOR', 'Vorlagen'], ['SPL', 'Spiele'], ['SER', 'Rekordserie'], ['SKL', 'Skills']];
const JW_STUFE = ['', 'bronze', 'silber', 'gold'], JW_STUFE_T = ['', 'Bronze', 'Silber', 'Gold'];
const JW_GRUND = [['urlaub', 'Urlaub'], ['krank', 'krank'], ['verletzt', 'verletzt'], ['schule', 'Schule'], ['familie', 'Familie']];
function jwPos(p){ const s = String(p || '').toLowerCase();
  if(/tor(wart|h)|^tw/.test(s)) return 'TW'; if(/abwehr|verteid|iv|av|libero/.test(s)) return 'ABW'; if(/sturm|st\b|angriff|stürm|mittelstürm/.test(s)) return 'ST';
  if(/mittel|zm|dm|om|lm|rm|mf/.test(s)) return 'MF'; return 'SP'; }
function jwDatum(d){ const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '.' + m[2] + '.' : ''; }
function jwHeute(){ const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function jwZaehlen(el, ziel, ms){ if(!el) return; ziel = +ziel || 0; if(jwRM() || ms <= 0){ el.textContent = ziel; return; }
  const t0 = performance.now(); const schritt = now => { const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(ziel * e); if(p < 1) requestAnimationFrame(schritt); }; requestAnimationFrame(schritt); }
function jwSeenKey(s){ return 'sv_jw_seen:' + s; }
function jwSeen(s){ try{ return JSON.parse(localStorage.getItem(jwSeenKey(s)) || 'null'); }catch(e){ return null; } }
function jwSeenSet(w){ try{ localStorage.setItem(jwSeenKey(w.spieler), JSON.stringify({ ovr:w.ovr, level:w.level, tag:jwHeute(), abz:(w.abzeichen || []).filter(a => a.ist >= a.ziel).map(a => a.key), skills:(w.skills || []).map(s => s.key + s.stufe) })); }catch(e){} }

/* ---------- Die Karte ---------- */
const JW_SILH = '<svg class="jw-silh" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 14c9 0 15 7 15 17 0 7-3 12-6 15l1 5c12 3 21 10 25 21l3 14H12l3-14c4-11 13-18 25-21l1-5c-3-3-6-8-6-15 0-10 6-17 15-17z"/></svg>';
function jwKarte(w, opt){ opt = opt || {}; const a = w.attribute || {}, sw = w.saison_werte || {}, form = (w.serie || 0) >= 10;
  const ini = String(w.vorname || w.name || '?').trim().slice(0, 1).toUpperCase();
  return `<div class="jw-karte t-${jwE(w.tier || 'bronze')}${form ? ' t-form' : ''}${opt.klein ? ' klein' : ''}" data-jwkarte role="img" aria-label="Spielerkarte ${jwE(w.name)}, Wert ${jwE(w.ovr)}">
    <div class="jw-k-in"><div class="jw-k-vorn"><span class="jw-k-glanz" aria-hidden="true"></span>
      <div class="jw-k-oben"><div class="jw-k-ovr"><b data-jwovr>${jwE(w.ovr)}</b><span>${jwE(jwPos(w.position))}</span><img src="logo.png" alt="" class="jw-k-wappen"></div>
        <div class="jw-k-bild">${JW_SILH}<span class="jw-k-ini${w.nr ? ' nr' : ''}">${jwE(w.nr || ini)}</span></div></div>
      <div class="jw-k-name">${jwE(w.name)}</div>
      <div class="jw-k-attr">${JW_ATTR.map(([k, l]) => `<div title="${jwE(l)}"><b>${jwE(a[k] ?? 40)}</b><span>${k}</span></div>`).join('')}</div>
      <div class="jw-k-fuss"><span>${jwE((w.mannschaft && w.mannschaft.kurz) || '')}</span><i></i><span>Stufe ${jwE(w.level)}</span>${form ? `<i></i><span class="jw-k-heiss">${jwI('flamme')} In Form</span>` : ''}</div></div>
    <div class="jw-k-hinten"><div class="jw-k-h-kopf">Saison ${jwE(String(w.saison || '').replace(/^(\d\d)(\d\d)$/, '20$1/$2'))}</div>
      <dl>${[['Trainings', sw.trainings + (sw.erfasst ? ' von ' + sw.erfasst : '')], ['Quote', sw.quote != null ? Math.round(sw.quote * 100) + ' %' : 'noch offen'], ['Spiele', sw.spiele], ['Tore', sw.tore], ['Vorlagen', sw.vorlagen],
          ['Serie', (w.serie || 0) + ' (Rekord ' + (w.serie_best || 0) + ')'], ['Skills', (w.skills || []).length], ['XP gesamt', w.xp]].map(([k, v]) => `<div><dt>${jwE(k)}</dt><dd>${jwE(v ?? 0)}</dd></div>`).join('')}</dl>
      <p>Tippen dreht die Karte.</p></div></div></div>`; }
function jwKarteBinden(root){ (root || document).querySelectorAll('[data-jwkarte]').forEach(k => { if(k.__jw) return; k.__jw = 1;
  k.tabIndex = 0; k.setAttribute('role', 'button');
  const drehen = () => { k.classList.toggle('gedreht'); jwTon('wisch'); };
  k.addEventListener('click', drehen); k.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); drehen(); } });
  if(jwRM() || k.classList.contains('klein')) return;
  k.addEventListener('pointermove', e => { const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    k.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg'); k.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); k.style.setProperty('--gx', ((x + .5) * 100).toFixed(1) + '%'); });
  k.addEventListener('pointerleave', () => { k.style.setProperty('--rx', '0deg'); k.style.setProperty('--ry', '0deg'); }); }); }

/* ---------- Daten ---------- */
async function jwLaden(neu){ if(JW.lauf) return JW.lauf; if(JW.d && !neu && Date.now() - JW.am < 60000) return JW.d;
  JW.lauf = (async () => { try{ JW.d = await jwRpc('jugend_karte'); }catch(e){ JW.d = JW.d || { ok:false, grund:'fehler' }; } JW.am = Date.now(); JW.lauf = null; return JW.d; })();
  return JW.lauf; }
async function jwKatalog(){ if(!JW.kat){ try{ JW.kat = await jwRpc('jugend_skill_katalog'); }catch(e){ JW.kat = []; } } return JW.kat || []; }
function jwKind(){ return typeof jkIstKind === 'function' && jkIstKind(); }

/* ---------- Startseite: kleine Karte ---------- */
function jwHome(){ if(!jwKind()) return; const home = document.getElementById('panel-home'); if(!home) return; const w = JW.d;
  let k = document.getElementById('jwHome');
  if(!w || !w.ok){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'jwHome'; k.className = 'card jw-home'; k.setAttribute('aria-label', 'Deine Spielerkarte'); }
  const jk = document.getElementById('jkHome'); if(jk && jk.parentNode === home){ if(k.nextSibling !== jk) home.insertBefore(k, jk); } else if(k.parentNode !== home) home.insertBefore(k, home.firstChild);
  const pr = w.level_bis > w.level_von ? Math.round(100 * (w.xp - w.level_von) / (w.level_bis - w.level_von)) : 0, nb = w.naechste_belohnung;
  k.innerHTML = `<div class="jw-h-l">${jwKarte(w, { klein:true })}</div>
    <div class="jw-h-r"><div class="jw-h-kopf">Deine Karriere</div>
      <div class="jw-h-lvl"><b>Stufe ${jwE(w.level)}</b><span>${jwE(w.xp)} XP</span></div><div class="jw-bar" aria-label="Fortschritt zur nächsten Stufe ${pr} Prozent"><i style="width:${pr}%"></i></div>
      <div class="jw-h-serie${w.serie >= 3 ? ' an' : ''}">${jwI('flamme')}<b>${jwE(w.serie)}</b><span>Trainings in Folge</span></div>
      ${nb ? `<div class="jw-h-ziel">Noch ${jwE(nb.fehlt)} bis: ${jwE(nb.text)}</div>` : ''}
      <button type="button" class="btn jw-h-los" id="jwLos">${jwI('blitz')} Karriere öffnen</button></div>`;
  k.querySelector('#jwLos').onclick = () => { jwTon('tap'); jwHub(); };
  k.querySelector('[data-jwkarte]').onclick = () => { jwTon('tap'); jwHub(); }; }
if(typeof jkKarte === 'function'){ const _jk150 = jkKarte; jkKarte = function(){ const r = _jk150.apply(this, arguments); try{ jwHome(); }catch(e){ console.warn('Spielwelt', e); } return r; }; }
function jwSicht(){ try{ if(HZ_SICHT.jugendkind && !HZ_SICHT.jugendkind.a.includes('jwHome')) HZ_SICHT.jugendkind.a.unshift('jwHome'); }catch(e){} }
jwSicht(); if(typeof jkAnwenden === 'function'){ const _ja150 = jkAnwenden; jkAnwenden = function(){ const r = _ja150.apply(this, arguments); jwSicht(); return r; }; }
if(typeof jkSeite === 'function'){ const _js150 = jkSeite; jkSeite = function(){ const r = _js150.apply(this, arguments);
  try{ const W = document.querySelector('#panel-meinteam .jk-wrap'); if(W && JW.d && JW.d.ok && !W.querySelector('.jw-mt')){ W.insertAdjacentHTML('afterbegin', `<div class="card jw-mt"><div><b>Deine Karriere</b><span>Karte, Ranglisten, Duelle, Abzeichen und Skills</span></div><button type="button" class="btn" data-jwhub>${jwI('blitz')} Öffnen</button></div>`);
    W.querySelector('[data-jwhub]').onclick = () => { jwTon('tap'); jwHub(); }; } }catch(e){} return r; }; }
async function jwStart(){ if(!jwKind()) return; await jwLaden(true); jwHome(); }
if(typeof jkStart === 'function'){ const _st150 = jkStart; jkStart = async function(){ const r = await _st150.apply(this, arguments); try{ await jwStart(); }catch(e){} return r; }; }
try{ setTimeout(() => { if(jwKind()) jwStart(); }, 2600); }catch(e){}

/* ---------- Vollbild: Karriere ---------- */
function jwHub(ziel, arg){
  let H = document.getElementById('jwHub');
  if(!H){ H = document.createElement('div'); H.id = 'jwHub'; H.setAttribute('role', 'dialog'); H.setAttribute('aria-modal', 'true'); H.setAttribute('aria-label', 'Deine Karriere');
    H.innerHTML = `<div class="jw-bg" aria-hidden="true"><i class="jw-strahl a"></i><i class="jw-strahl b"></i><i class="jw-rasen"></i></div>
      <header class="jw-bar0"><button type="button" class="jw-knopf" data-jwzurueck aria-label="Zurück">${jwI('zurueck')}</button><h2 id="jwTitel">Karriere</h2>
        <button type="button" class="jw-knopf" data-jwton aria-label="Töne an oder aus">${jwI(jwTonAn() ? 'ton' : 'stumm')}</button><button type="button" class="jw-knopf" data-jwzu aria-label="Schließen">${jwI('zu')}</button></header>
      <main class="jw-main" id="jwMain"></main>`;
    document.body.appendChild(H);
    H.querySelector('[data-jwzu]').onclick = () => jwHubZu();
    H.querySelector('[data-jwzurueck]').onclick = () => jwZurueck();
    H.querySelector('[data-jwton]').onclick = e => { try{ localStorage.setItem('sv_jw_ton', jwTonAn() ? '0' : '1'); }catch(x){} e.currentTarget.innerHTML = jwI(jwTonAn() ? 'ton' : 'stumm'); jwTon('tap'); };
    H.addEventListener('keydown', e => { if(e.key === 'Escape'){ e.preventDefault(); jwZurueck(); } });
  }
  H.classList.add('offen'); document.documentElement.classList.add('jw-offen');
  if(!JW.hist){ try{ history.pushState({ jw:1 }, ''); JW.hist = true; }catch(e){} }
  JW.stack = []; jwZeige(ziel || 'start', arg, 0);
  setTimeout(() => { try{ H.querySelector('[data-jwzu]').focus({ preventScroll:true }); }catch(e){} }, 50);
}
function jwHubZu(ausHistorie){ const H = document.getElementById('jwHub'); if(!H) return; H.classList.remove('offen'); document.documentElement.classList.remove('jw-offen');
  JW.stack = []; if(JW.hist && !ausHistorie){ JW.hist = false; try{ history.back(); }catch(e){} } JW.hist = false;
  try{ jwHome(); }catch(e){} }
function jwZurueck(){ if(JW.stack.length > 1){ JW.stack.pop(); const z = JW.stack.pop(); jwZeige(z[0], z[1], -1); } else jwHubZu(); }
window.addEventListener('popstate', () => { const H = document.getElementById('jwHub'); if(H && H.classList.contains('offen')){ JW.hist = false; jwHubZu(true); } });
const JW_TITEL = { start:'Karriere', rang:'Ranglisten', duell:'Duell', abz:'Abzeichen', skills:'Skills', pause:'Pause', freunde:'Freunde einladen', karte:'Spielerkarte' };
async function jwZeige(name, arg, richtung){
  const M = document.getElementById('jwMain'); if(!M) return; JW.stack.push([name, arg]);
  document.getElementById('jwTitel').textContent = JW_TITEL[name] || 'Karriere';
  const alt = M.querySelector('.jw-s:not(.raus)'), neu = document.createElement('section'); neu.className = 'jw-s'; neu.innerHTML = '<div class="jw-lade"><i></i><i></i><i></i></div>';
  if(alt){ alt.classList.add('raus', richtung < 0 ? 'nach-r' : 'nach-l'); setTimeout(() => alt.remove(), jwRM() ? 0 : 320); }
  neu.classList.add(richtung < 0 ? 'von-l' : richtung > 0 ? 'von-r' : 'auf'); M.appendChild(neu);
  requestAnimationFrame(() => requestAnimationFrame(() => neu.classList.add('da')));
  if(richtung) jwTon('wisch');
  try{ await ({ start:jwSStart, rang:jwSRang, duell:jwSDuell, abz:jwSAbz, skills:jwSSkills, pause:jwSPause, freunde:jwSFreunde, karte:jwSKarte }[name] || jwSStart)(neu, arg); }
  catch(e){ console.warn('Spielwelt', e); neu.innerHTML = `<div class="jw-panel"><p>Gerade lässt sich nichts laden. Bitte später nochmal.</p></div>`; }
  M.scrollTop = 0;
}
function jwGeh(name, arg){ jwTon('tap'); jwZeige(name, arg, 1); }

/* Start: die Karte, Stufe, Serie, Kacheln */
async function jwSStart(S){
  const w = await jwLaden(true); if(!w || !w.ok){ S.innerHTML = `<div class="jw-panel"><p>${w && w.grund === 'kein_team' ? 'Du stehst gerade in keinem Kader. Sag deinem Trainer Bescheid.' : 'Gerade lässt sich nichts laden. Bitte später nochmal.'}</p></div>`; return; }
  const vor = jwSeen(w.spieler), heute = jwHeute(), pr = w.level_bis > w.level_von ? Math.round(100 * (w.xp - w.level_von) / (w.level_bis - w.level_von)) : 0;
  const neuAbz = (w.abzeichen || []).filter(a => a.ist >= a.ziel && !(vor && (vor.abz || []).includes(a.key)));
  const neuSk = (w.skills || []).filter(s => !(vor && (vor.skills || []).includes(s.key + s.stufe)));
  const aufstieg = vor && (w.level > vor.level || w.ovr > vor.ovr);
  const nb = w.naechste_belohnung, form = (w.form || []);
  S.innerHTML = `<div class="jw-start">
    <div class="jw-buehne">${jwKarte(w)}</div>
    <div class="jw-panel jw-lvl"><div class="jw-lvl-ring" style="--p:${pr}"><b>${jwE(w.level)}</b><span>Stufe</span></div>
      <div class="jw-lvl-r"><div><b data-jwxp>0</b> XP <small>noch ${jwE(Math.max(0, w.level_bis - w.xp))} bis Stufe ${jwE(w.level + 1)}</small></div><div class="jw-bar"><i style="width:${pr}%"></i></div>
        <div class="jw-serie${w.serie >= 3 ? ' an' : ''}">${jwI('flamme')}<b>${jwE(w.serie)}</b><span>Trainings in Folge, Rekord ${jwE(w.serie_best)}</span></div>
        <div class="jw-form" aria-label="Letzte Trainings">${form.map(f => `<i class="f-${jwE(f)}" title="${f === 'da' ? 'da' : f === 'spaet' ? 'zu spät' : f === 'pause' ? 'Pause' : 'gefehlt'}"></i>`).join('')}</div></div></div>
    ${nb ? `<div class="jw-panel jw-ziel">${jwI('pokal')}<div><b>Nächste Belohnung bei ${jwE(nb.serie)} in Folge</b><span>${jwE(nb.text)}. Noch ${jwE(nb.fehlt)} ${nb.fehlt === 1 ? 'Training' : 'Trainings'}.</span></div></div>` : ''}
    <div class="jw-kacheln">
      ${[['rang', 'rang', 'Ranglisten', zgTeamGebunden(svRole()) ? 'Deine Mannschaft' : 'Mannschaft und Jugend'], ['duell', 'duell', 'Duell', 'Fordere einen Mitspieler'], ['abz', 'medaille', 'Abzeichen', (w.abzeichen || []).filter(a => a.ist >= a.ziel).length + ' von ' + (w.abzeichen || []).length],
         ['skills', 'stern', 'Skills', (w.skills || []).length ? (w.skills || []).length + ' freigeschaltet' : 'Vergibt dein Trainer'], ['pause', 'sonne', 'Urlaub oder krank', 'Serie behalten'], ['freunde', 'freunde', 'Freunde einladen', 'Zum Probetraining']]
        .map(([z, i, t, u], n) => `<button type="button" class="jw-kachel" data-jwgeh="${z}" style="--n:${n}">${jwI(i)}<b>${jwE(t)}</b><span>${jwE(u)}</span></button>`).join('')}
    </div></div>`;
  jwKarteBinden(S);
  S.querySelectorAll('[data-jwgeh]').forEach(b => b.onclick = () => jwGeh(b.dataset.jwgeh));
  jwZaehlen(S.querySelector('[data-jwxp]'), w.xp, 900);
  const auftritt = !jwRM() && (!vor || vor.tag !== heute || aufstieg);
  if(auftritt) await jwWalkout(S, w, aufstieg);
  else if(!jwRM()) jwZaehlen(S.querySelector('[data-jwovr]'), w.ovr, 700);
  jwSeenSet(w);
  if(aufstieg && w.level > ((vor && vor.level) || 0)) jwPop('level', 'Stufe ' + w.level + '!', 'Weiter so. Jede Einheit bringt dich nach vorn.');
  for(const a of neuAbz.slice(0, 3)) await jwPop('abz', 'Neues Abzeichen: ' + a.name, a.text, a.key);
  for(const s of neuSk.slice(0, 2)){ const k = (await jwKatalog()).find(x => x.key === s.key); if(k) await jwPop('skill', k.name + ' in ' + JW_STUFE_T[s.stufe], k.text, s); }
}

/* Auftritt wie beim Walkout: Position, Mannschaft, dann die Karte */
function jwWalkout(S, w, aufstieg){ return new Promise(res => {
  const B = S.querySelector('.jw-buehne'); if(!B){ res(); return; }
  const O = document.createElement('div'); O.className = 'jw-walk'; O.setAttribute('aria-hidden', 'true');
  O.innerHTML = `<div class="jw-walk-licht"></div><div class="jw-walk-t" data-s="1">${jwE(jwPos(w.position))}</div><div class="jw-walk-t" data-s="2"><img src="logo.png" alt="">${jwE((w.mannschaft && w.mannschaft.kurz) || '')}</div>
    <div class="jw-walk-t gross" data-s="3">${aufstieg ? 'Aufstieg' : 'Bereit'}</div><button type="button" class="jw-walk-skip">Weiter</button>`;
  document.getElementById('jwHub').appendChild(O); B.classList.add('wartet');
  let fertig = false; const ende = () => { if(fertig) return; fertig = true; O.classList.add('weg'); B.classList.remove('wartet'); B.classList.add('rein'); jwTon('boom'); setTimeout(() => jwTon('glanz'), 260);
    jwZaehlen(S.querySelector('[data-jwovr]'), w.ovr, 900); setTimeout(() => { O.remove(); res(); }, 450); };
  O.querySelector('.jw-walk-skip').onclick = ende; O.addEventListener('click', e => { if(e.target === O) ende(); });
  const zeit = [[60, 1, 'wisch'], [800, 2, 'wisch'], [1550, 3, 'pfiff']];
  zeit.forEach(([t, s, ton]) => setTimeout(() => { if(fertig) return; O.querySelectorAll('.jw-walk-t').forEach(x => x.classList.toggle('an', +x.dataset.s === s)); jwTon(ton); }, t));
  setTimeout(ende, 2400); }); }
function jwPop(art, titel, text, x){ return new Promise(res => { const H = document.getElementById('jwHub'); if(!H){ res(); return; }
  const P = document.createElement('div'); P.className = 'jw-pop'; P.setAttribute('role', 'alertdialog'); P.setAttribute('aria-label', titel);
  const emb = art === 'skill' && typeof vlBadge === 'function' ? vlBadge((JW.kat || []).find(k => k.key === x.key)?.icon || 'bestmarke', JW_STUFE[x.stufe], titel)
    : `<span class="jw-emb an">${jwI(art === 'level' ? 'pokal' : JW_ABZ_ICO[x] || 'medaille')}</span>`;
  P.innerHTML = `<div class="jw-pop-k"><div class="jw-pop-strahl" aria-hidden="true"></div>${emb}<h3>${jwE(titel)}</h3><p>${jwE(text)}</p><button type="button" class="btn">Weiter</button></div>`;
  H.appendChild(P); jwTon(art === 'level' ? 'level' : 'muenze'); requestAnimationFrame(() => P.classList.add('da'));
  const zu = () => { P.classList.remove('da'); setTimeout(() => { P.remove(); res(); }, jwRM() ? 0 : 220); };
  P.querySelector('button').onclick = zu; P.querySelector('button').focus({ preventScroll:true }); }); }

/* Ranglisten */
const JW_WERTE = [['xp', 'XP'], ['tore', 'Tore'], ['vorlagen', 'Vorlagen'], ['serie', 'Serie'], ['training', 'Training'], ['spiele', 'Spiele']];
async function jwSRang(S, arg){ arg = Object.assign({ b:'team', w:'xp' }, JW.rangWahl || {}, arg || {}); const imTeam=zgTeamGebunden(svRole());
  if(imTeam)arg.b='team';
  JW.rangWahl = arg;
  S.innerHTML = `${imTeam?'<h3>Rangliste deiner Mannschaft</h3>':`<div class="jw-seg" role="tablist">${[['team', 'Mannschaft'], ['jugend', 'Ganze Jugend']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${arg.b === k}" class="${arg.b === k ? 'an' : ''}" data-b="${k}">${l}</button>`).join('')}</div>`}
    <div class="jw-chips">${JW_WERTE.map(([k, l]) => `<button type="button" class="${arg.w === k ? 'an' : ''}" data-w="${k}" aria-pressed="${arg.w === k}">${l}</button>`).join('')}</div><div id="jwRL"><div class="jw-lade"><i></i><i></i><i></i></div></div>`;
  S.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { jwTon('tap'); jwSRang(S, { b:b.dataset.b, w:arg.w }); });
  S.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { jwTon('tap'); jwSRang(S, { b:arg.b, w:b.dataset.w }); });
  let L; try{ L = await jwRpc('jugend_rangliste', { p_bereich:arg.b, p_wert:arg.w }); }catch(e){ S.querySelector('#jwRL').innerHTML = '<div class="jw-panel"><p>Gerade lässt sich nichts laden.</p></div>'; return; }
  const ein = v => arg.w === 'training' ? v + ' %' : arg.w === 'xp' ? v + ' XP' : String(v);
  const R = S.querySelector('#jwRL'); if(!R) return;
  if(!L.length){ R.innerHTML = '<div class="jw-panel"><p>Noch keine Werte. Sobald dein Trainer Trainings und Spiele einträgt, geht es los.</p></div>'; return; }
  const top = L.slice(0, 3), podest = [top[1], top[0], top[2]];
  R.innerHTML = `<div class="jw-podest">${podest.map((x, i) => x ? `<button type="button" class="jw-p p${[2, 1, 3][i]}${x.ich ? ' ich' : ''}" data-jws="${jwE(x.spieler)}" style="--n:${i}"><span class="jw-p-ovr t-${jwE(x.tier)}">${jwE(x.ovr)}</span><b>${jwE(x.name)}</b><small>${jwE(x.team)}</small><em>${jwE(ein(x.wert))}</em><i>${[2, 1, 3][i]}</i></button>` : '<span></span>').join('')}</div>
    <ol class="jw-liste">${L.slice(3).map((x, i) => `<li><button type="button" class="${x.ich ? 'ich' : ''}" data-jws="${jwE(x.spieler)}" style="--n:${Math.min(i, 12)}"><span class="jw-r">${jwE(x.rang)}</span><span class="jw-p-ovr t-${jwE(x.tier)}">${jwE(x.ovr)}</span><b>${jwE(x.name)}</b><small>${jwE(x.team)}</small><em>${jwE(ein(x.wert))}</em></button></li>`).join('')}</ol>
    <p class="jw-hinweis">Hier stehen nur Spielerinnen und Spieler mit eigenem Konto. Training zählt ab drei erfassten Einheiten.</p>`;
  R.querySelectorAll('[data-jws]').forEach(b => b.onclick = () => { const x = L.find(y => y.spieler === b.dataset.jws); if(x && x.ich) jwGeh('start'); else jwGeh('karte', b.dataset.jws); }); }

/* Karte eines Mitspielers */
async function jwSKarte(S, sid){ const w = await jwRpc('jugend_karte', { p_spieler:sid });
  if(!w || !w.ok){ S.innerHTML = '<div class="jw-panel"><p>Diese Karte gibt es nicht.</p></div>'; return; }
  const erreicht = (w.abzeichen || []).filter(a => a.ist >= a.ziel), kat = await jwKatalog();
  S.innerHTML = `<div class="jw-buehne rein">${jwKarte(w)}</div>
    <div class="jw-panel"><h3>${jwE(w.name)}</h3><p>${jwE((w.mannschaft && w.mannschaft.name) || '')} · Stufe ${jwE(w.level)} · Serie ${jwE(w.serie)}</p>
      ${erreicht.length ? `<div class="jw-mini-abz">${erreicht.map(a => `<span class="jw-emb an" title="${jwE(a.name)}">${jwI(JW_ABZ_ICO[a.key] || 'medaille')}</span>`).join('')}</div>` : ''}
      ${(w.skills || []).length ? `<div class="jw-mini-sk">${w.skills.map(s => { const k = kat.find(x => x.key === s.key); return k ? `<span class="jw-sk-chip s${s.stufe}">${jwE(k.name)}</span>` : ''; }).join('')}</div>` : ''}</div>
    ${w.ich ? '' : `<button type="button" class="btn jw-gross" data-jwduell>${jwI('duell')} Zum Duell fordern</button>`}`;
  jwKarteBinden(S); const d = S.querySelector('[data-jwduell]'); if(d) d.onclick = () => jwGeh('duell', sid); }

/* Duell: Karte gegen Karte */
async function jwSDuell(S, gegner){
  if(!gegner){ let L = []; try{ L = await jwRpc('jugend_rangliste', { p_bereich:'team', p_wert:'xp' }); }catch(e){}
    const andere = L.filter(x => !x.ich);
    S.innerHTML = `<div class="jw-panel"><h3>Wen forderst du heraus?</h3><p>Eure Karten treten Wert gegen Wert an. Wer mehr Duelle gewinnt, holt den Sieg.</p></div>
      ${andere.length ? `<ol class="jw-liste">${andere.map((x, i) => `<li><button type="button" data-jws="${jwE(x.spieler)}" style="--n:${Math.min(i, 12)}"><span class="jw-p-ovr t-${jwE(x.tier)}">${jwE(x.ovr)}</span><b>${jwE(x.name)}</b><small>Stufe ${jwE(x.level)}</small><em>${jwI('duell')}</em></button></li>`).join('')}</ol>`
        : '<div class="jw-panel"><p>In deiner Mannschaft hat noch niemand sonst ein Konto. Lade deine Freunde ein, dann geht es los.</p></div>'}`;
    S.querySelectorAll('[data-jws]').forEach(b => b.onclick = () => jwGeh('duell', b.dataset.jws)); return; }
  const [a, b] = await Promise.all([jwLaden(true), jwRpc('jugend_karte', { p_spieler:gegner })]);
  if(!a || !a.ok || !b || !b.ok){ S.innerHTML = '<div class="jw-panel"><p>Das Duell lässt sich gerade nicht laden.</p></div>'; return; }
  const zeilen = JW_ATTR.map(([k, l]) => [l, +(a.attribute || {})[k] || 0, +(b.attribute || {})[k] || 0]).concat([['Stufe', +a.level, +b.level], ['Serie jetzt', +a.serie, +b.serie]]);
  S.innerHTML = `<div class="jw-duell"><div class="jw-d-k l">${jwKarte(a, { klein:true })}</div><div class="jw-d-vs"><b data-jwsc>0 : 0</b><span>VS</span></div><div class="jw-d-k r">${jwKarte(b, { klein:true })}</div></div>
    <div class="jw-panel jw-d-zeilen">${zeilen.map(([l, x, y], i) => { const m = Math.max(x, y, 1); return `<div class="jw-d-z" data-i="${i}"><span class="jw-d-w${x > y ? ' sieg' : ''}">${jwE(x)}</span><div class="jw-d-bar l"><i style="--w:${Math.round(100 * x / m)}%"></i></div><b>${jwE(l)}</b><div class="jw-d-bar r"><i style="--w:${Math.round(100 * y / m)}%"></i></div><span class="jw-d-w${y > x ? ' sieg' : ''}">${jwE(y)}</span></div>`; }).join('')}</div>
    <div class="jw-d-ende" hidden></div>`;
  let pa = 0, pb = 0; const Z = S.querySelectorAll('.jw-d-z'), sc = S.querySelector('[data-jwsc]'), schritt = jwRM() ? 0 : 380;
  for(let i = 0; i < Z.length; i++){ await new Promise(r => setTimeout(r, schritt)); if(!S.isConnected) return; Z[i].classList.add('an');
    const [, x, y] = zeilen[i]; if(x > y) pa++; else if(y > x) pb++; sc.textContent = pa + ' : ' + pb; if(schritt) jwTon(x === y ? 'tap' : x > y ? 'muenze' : 'knapp'); }
  await new Promise(r => setTimeout(r, schritt)); const E = S.querySelector('.jw-d-ende'); if(!E) return; E.hidden = false;
  E.className = 'jw-d-ende jw-panel ' + (pa > pb ? 'sieg' : pa < pb ? 'nieder' : 'remis');
  E.innerHTML = `<h3>${pa > pb ? 'Sieg ' + pa + ' : ' + pb + '!' : pa < pb ? 'Knapp daneben, ' + pa + ' : ' + pb : 'Unentschieden, ' + pa + ' : ' + pb}</h3><p>${pa >= pb ? 'Stark. Bleib dran, dann wächst dein Vorsprung.' : 'Jedes Training bringt Punkte. Das nächste Duell holst du dir.'}</p>
    <button type="button" class="btn ghost" data-jwnochmal>Anderen Gegner wählen</button>`;
  jwTon(pa > pb ? 'sieg' : pa < pb ? 'knapp' : 'muenze'); E.querySelector('[data-jwnochmal]').onclick = () => jwGeh('duell'); }

/* Abzeichen */
async function jwSAbz(S){ const w = await jwLaden(); const A = (w && w.abzeichen) || [];
  S.innerHTML = `<div class="jw-panel"><h3>${A.filter(a => a.ist >= a.ziel).length} von ${A.length} Abzeichen</h3><p>Abzeichen bleiben für immer auf deiner Karte.</p></div>
    <div class="jw-abz">${A.map((a, i) => { const ok = a.ist >= a.ziel, p = Math.round(100 * Math.min(a.ist, a.ziel) / a.ziel);
      return `<button type="button" class="jw-abz-k${ok ? ' jw-ja' : ''}" style="--p:${p};--n:${Math.min(i, 14)}" data-jwa="${jwE(a.key)}"><span class="jw-emb${ok ? ' an' : ''}">${jwI(JW_ABZ_ICO[a.key] || 'medaille')}</span><b>${jwE(a.name)}</b><small>${ok ? 'geschafft' : jwE(a.ist) + ' von ' + jwE(a.ziel)}</small></button>`; }).join('')}</div>
    <div class="jw-panel jw-abz-info" hidden></div>`;
  S.querySelectorAll('[data-jwa]').forEach(b => b.onclick = () => { const a = A.find(x => x.key === b.dataset.jwa), I = S.querySelector('.jw-abz-info'); jwTon('tap');
    I.hidden = false; I.innerHTML = `<b>${jwE(a.name)}</b><p>${jwE(a.text)}</p>`; I.scrollIntoView({ block:'nearest', behavior:jwRM() ? 'auto' : 'smooth' }); }); }

/* Skills */
async function jwSSkills(S){ const [w, kat] = await Promise.all([jwLaden(), jwKatalog()]); const meine = (w && w.skills) || [];
  const hat = k => meine.find(s => s.key === k.key), V = typeof vlBadge === 'function';
  S.innerHTML = `<div class="jw-panel"><h3>${meine.length ? meine.length + ' Skills freigeschaltet' : 'Noch keine Skills'}</h3><p>Skills vergibt dein Trainer in Bronze, Silber und Gold, wenn er sieht, was du kannst. Später kommen Vorschläge aus den Veo-Videos dazu.</p></div>
    <div class="jw-skills">${kat.map((k, i) => { const s = hat(k); return `<div class="jw-sk${s ? ' jw-ja s' + s.stufe : ''}" style="--n:${Math.min(i, 16)}">${s && V ? vlBadge(k.icon, JW_STUFE[s.stufe], k.name) : `<span class="jw-emb">${jwI('stern')}</span>`}<b>${jwE(k.name)}</b><small>${s ? JW_STUFE_T[s.stufe] : jwE(k.text)}</small></div>`; }).join('')}</div>`; }

/* Pause: Urlaub, krank, Schule */
async function jwSPause(S){ const w = await jwLaden(true); const P = (w && w.pausen) || [], h = jwHeute();
  S.innerHTML = `<div class="jw-panel"><h3>Pause eintragen</h3><p>Bist du im Urlaub, krank oder hast Schule? Trag die Tage ein. Bestätigt dein Trainer die Pause, reißt deine Serie nicht. Rückwirkend geht es zwei Wochen.</p>
      <form class="jw-pform" id="jwPF"><div class="jw-zeile"><label>Von<input type="date" name="von" required value="${h}"></label><label>Bis<input type="date" name="bis" required value="${h}"></label></div>
        <div class="jw-chips" role="radiogroup" aria-label="Grund">${JW_GRUND.map(([k, l], i) => `<label class="jw-radio"><input type="radio" name="grund" value="${k}"${i === 0 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>
        <button class="btn jw-gross" type="submit">${jwI('sonne')} An den Trainer schicken</button></form></div>
    <div class="jw-panel"><h3>Deine Pausen</h3>${P.length ? `<ul class="jw-pausen">${P.map(p => `<li><b>${jwE(jwDatum(p.von))} bis ${jwE(jwDatum(p.bis))}</b><span>${jwE((JW_GRUND.find(g => g[0] === p.grund) || [, p.grund])[1])}</span><em class="jw-st-${jwE(p.status)}">${p.status === 'ok' ? 'bestätigt' : p.status === 'nein' ? 'nicht bestätigt' : 'wartet'}</em>${p.status === 'offen' ? `<button type="button" class="btn sm ghost" data-jwpz="${jwE(p.id)}">Zurückziehen</button>` : ''}</li>`).join('')}</ul>` : '<p>Noch keine Pause eingetragen.</p>'}</div>`;
  S.querySelector('#jwPF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_pause_beantragen', { p_von:f.get('von'), p_bis:f.get('bis'), p_grund:f.get('grund') }); jwTon('muenze'); kToast('Geschickt. Dein Trainer bekommt Bescheid.'); jwSPause(S); }catch(x){ jwFehler(x); } };
  S.querySelectorAll('[data-jwpz]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_pause_zurueck', { p_id:b.dataset.jwpz }); jwSPause(S); }catch(x){ jwFehler(x); } }); }

/* Freunde zum Probetraining einladen */
async function jwSFreunde(S){ const d = await jwRpc('jugend_werbelink');
  const url = (typeof svBasis === 'function' ? svBasis() : location.origin + '/') + 'probetraining.html#c=' + d.code, mn = (d.mannschaft && d.mannschaft.name) || 'unserer Mannschaft';
  const text = 'Komm zum Probetraining der ' + mn + ' beim SV/BSC Mörlenbach. Hier stehen die nächsten Trainings: ' + url;
  S.innerHTML = `<div class="jw-panel jw-freunde">${jwI('freunde', 'gross')}<h3>Bring deine Freunde mit</h3><p>Schick deinen Link an Freunde, die auch Fußball spielen wollen. Sie sehen die nächsten Trainings der ${jwE(mn)} und können einfach vorbeikommen. Kommt jemand über dich zu uns, bekommst du das Abzeichen Talentscout.</p>
      <div class="jw-link"><code>${jwE(url)}</code></div>
      <div class="jw-knoepfe"><button type="button" class="btn" data-jwteilen>${jwI('freunde')} Teilen</button><a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="btn ghost" data-jwkopie>Kopieren</button></div>
      <p class="jw-hinweis">${d.aufrufe ? 'Dein Link wurde ' + jwE(d.aufrufe) + ' Mal geöffnet.' : 'Dein Link wurde noch nicht geöffnet.'} Dein Name steht nicht auf der Seite.</p></div>`;
  S.querySelector('[data-jwteilen]').onclick = async () => { jwTon('tap'); try{ if(navigator.share){ await navigator.share({ title:'Probetraining SV/BSC Mörlenbach', text, url }); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
    try{ await navigator.clipboard.writeText(text); kToast('Kopiert. Jetzt einfügen und schicken.'); }catch(e){ kToast('Bitte den Link oben kopieren.'); } };
  S.querySelector('[data-jwkopie]').onclick = async () => { try{ await navigator.clipboard.writeText(url); kToast('Link kopiert'); }catch(e){ kToast('Bitte den Link oben kopieren.'); } }; }

/* Mitteilungen: Pausen und Skills führen direkt an die richtige Stelle */
if(typeof svzInhalt === 'function'){ const _zi150 = svzInhalt; svzInhalt = async function(m){ const x = await _zi150.apply(this, arguments); const d = (m && m.data) || {};
  if(d.typ === 'jugend_pause' && d.mannschaft && !jwKind()) x.knopf = `<button class="btn" type="button" data-jwtrgo="${jwE(d.mannschaft)}">Zur Spielwelt der Mannschaft</button>`;
  else if(/^jugend_/.test(d.typ || '') && jwKind()) x.knopf = `<button class="btn" type="button" data-jwkigo="${d.typ === 'jugend_skill' ? 'skills' : d.typ === 'jugend_pause' ? 'pause' : 'abz'}">Zur Karriere</button>`;
  return x; }; }
document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-jwtrgo],[data-jwkigo]'); if(!t) return; e.preventDefault(); try{ closeOverlay(); }catch(x){}
  setTimeout(() => { if(t.dataset.jwkigo) jwHub(t.dataset.jwkigo); else if(typeof svtOpen === 'function'){ SVT.view = 'spielwelt'; SVT.team = t.dataset.jwtrgo; SVT.t = 0; goTab('teams'); } }, 60); });

/* =====================================================================
   Trainerteam: Spielwelt und Analyse im Teambereich (svm24)
   ===================================================================== */
try{ ['voll', 'basis', 'mini'].forEach(k => { const V = SVT_V[k]; if(!V) return; if(!V.some(x => x[0] === 'spielwelt')) V.push(['spielwelt', 'Spielwelt']); if(k !== 'mini' && !V.some(x => x[0] === 'analyse')) V.push(['analyse', 'Analyse']); }); }catch(e){}
if(typeof svtBody === 'function'){ const _sb150 = svtBody; svtBody = function(){ const B = document.getElementById('svtB');
  if(B && SVT.view === 'spielwelt' && JW_JUGEND(SVT.team)){ jwTrSpielwelt(B); return; }
  if(B && SVT.view === 'analyse'){ jwTrAnalyse(B); return; }
  if(SVT.view === 'spielwelt') SVT.view = 'kader'; return _sb150.apply(this, arguments); }; }
if(typeof svtRender === 'function'){ const _sr150 = svtRender; svtRender = function(){ const r = _sr150.apply(this, arguments);
  const weg = () => { if(!JW_JUGEND(SVT.team)) document.querySelectorAll('#panel-teams [data-svtv="spielwelt"]').forEach(b => b.remove()); };
  weg(); Promise.resolve(r).then(weg, () => {}); return r; }; }

async function jwTrLaden(m, neu){ if(!neu && JW.tr[m] && Date.now() - JW.tr[m].am < 30000) return JW.tr[m].d;
  const d = await jwRpc('jugend_team_spielwelt', { p_m:m }); JW.tr[m] = { d, am:Date.now() }; return d; }
async function jwTrSpielwelt(B){ const m = SVT.team; B.innerHTML = '<div class="card"><div class="empty">Lade …</div></div>';
  let d; try{ d = await jwTrLaden(m, true); }catch(e){ B.innerHTML = `<div class="card"><div class="empty">Konnte nicht laden: ${jwE(e.message || e)}</div></div>`; return; }
  if(SVT.team !== m || SVT.view !== 'spielwelt') return;
  const K = d.kinder || [], offen = (d.pausen || []).filter(p => p.status === 'offen'), mitApp = K.filter(k => k.konto).length;
  B.innerHTML = `<div class="card jw-tr"><h3 class="trh">${jwI('blitz')} Spielwelt <small>${mitApp} von ${K.length} mit App</small></h3>
      <p class="note">Karten, Serien und Ranglisten rechnen nur mit dem, was ihr unter Termine eintragt: Anwesenheit, Einsatz, Tore, Vorlagen. Eure Einschätzungen bleiben beim Trainerteam und tauchen nirgends für Kinder auf.</p></div>
    ${offen.length ? `<div class="card jw-tr"><h3 class="trh">${jwI('sonne')} Pausen bestätigen <small>${offen.length} offen</small></h3>${offen.map(p => jwTrPause(p, true)).join('')}</div>` : ''}
    <div class="card jw-tr"><h3 class="trh">${jwI('rang')} Spielerinnen und Spieler</h3>
      <div class="svt-tw"><table class="svt-t jw-tt"><thead><tr><th>Name</th><th>App</th><th>Wert</th><th>Serie</th><th>Training</th><th>T/V</th><th>Skills</th></tr></thead><tbody>
      ${K.map(k => `<tr data-jwk="${jwE(k.spieler)}" tabindex="0"><td><b>${jwE(k.vorname)} ${jwE(k.nachname || '')}</b></td><td>${k.konto ? '<span class="jw-ok">ja</span>' : '<span class="jw-nein">nein</span>'}</td>
        <td><span class="jw-p-ovr t-${jwE(k.tier)}">${jwE(k.ovr)}</span> <small>St. ${jwE(k.level)}</small></td><td>${k.serie >= 3 ? jwI('flamme', 'rot') : ''}${jwE(k.serie)}</td>
        <td>${k.saison_werte.quote != null ? Math.round(k.saison_werte.quote * 100) + ' %' : ''}</td><td>${jwE(k.saison_werte.tore)}/${jwE(k.saison_werte.vorlagen)}</td><td>${(k.skills || []).length || ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="note small">Tippen öffnet Skills, Pause und „kam über“.</p></div>
    <div class="card jw-tr"><h3 class="trh">${jwI('pokal')} Belohnungen für Serien</h3><p class="note">Was gibt es bei wie vielen Trainings in Folge? Die Kinder sehen das nächste Ziel auf ihrer Karte. Zum Beispiel: 10, „Kapitänsbinde im nächsten Spiel“.</p>
      <div class="jw-bel">${(d.belohnungen || []).map(b => `<div><b>${jwE(b.serie)} in Folge</b><span>${jwE(b.text)}</span><button type="button" class="btn sm ghost" data-jwbw="${jwE(b.serie)}">Entfernen</button></div>`).join('') || '<p class="note">Noch keine Belohnung.</p>'}</div>
      <form class="jw-belf" id="jwBF"><input name="serie" type="number" min="3" max="100" required placeholder="Serie" aria-label="Trainings in Folge"><input name="text" maxlength="120" required placeholder="Belohnung" aria-label="Belohnung"><button class="btn sm" type="submit">${SVI('plus')} Hinzufügen</button></form></div>
    ${(d.pausen || []).some(p => p.status !== 'offen') ? `<div class="card jw-tr"><h3 class="trh">Letzte Pausen</h3>${(d.pausen || []).filter(p => p.status !== 'offen').slice(0, 12).map(p => jwTrPause(p, false)).join('')}</div>` : ''}`;
  B.querySelectorAll('[data-jwpok]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_pause_entscheiden', { p_id:b.dataset.jwpok, p_ok:b.dataset.ok === '1' }); kToast(b.dataset.ok === '1' ? 'Pause bestätigt' : 'Pause abgelehnt'); jwTrSpielwelt(B); }catch(e){ jwFehler(e); } });
  B.querySelectorAll('[data-jwk]').forEach(r => { const auf = () => jwTrKind(K.find(k => k.spieler === r.dataset.jwk), d, B); r.onclick = auf; r.onkeydown = e => { if(e.key === 'Enter') auf(); }; });
  B.querySelectorAll('[data-jwbw]').forEach(b => b.onclick = async () => { try{ await jwRpc('jugend_belohnung_setzen', { p_m:m, p_serie:+b.dataset.jwbw, p_text:'' }); jwTrSpielwelt(B); }catch(e){ jwFehler(e); } });
  B.querySelector('#jwBF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_belohnung_setzen', { p_m:m, p_serie:+f.get('serie'), p_text:f.get('text') }); kToast('Belohnung gespeichert'); jwTrSpielwelt(B); }catch(x){ jwFehler(x); } }; }
function jwTrPause(p, knoepfe){ const g = (JW_GRUND.find(x => x[0] === p.grund) || [, p.grund])[1];
  return `<div class="jw-tp"><div><b>${jwE(p.name)}</b><span>${jwE(jwDatum(p.von))} bis ${jwE(jwDatum(p.bis))}, ${jwE(g)}</span></div>${knoepfe ? `<button type="button" class="btn sm" data-jwpok="${jwE(p.id)}" data-ok="1">Bestätigen</button><button type="button" class="btn sm ghost" data-jwpok="${jwE(p.id)}" data-ok="0">Ablehnen</button>` : `<em class="st-${jwE(p.status)}">${p.status === 'ok' ? 'bestätigt' : 'abgelehnt'}</em>`}</div>`; }
function jwTrKind(k, d, B){ if(!k) return; const m = SVT.team, kat = d.katalog || [], stufe = key => ((k.skills || []).find(s => s.key === key) || {}).stufe || 0;
  const andere = (d.kinder || []).filter(x => x.spieler !== k.spieler), h = jwHeute();
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">${jwE(k.vorname)} ${jwE(k.nachname || '')}</h2><div class="msub">Wert ${jwE(k.ovr)}, Stufe ${jwE(k.level)}, Serie ${jwE(k.serie)} (Rekord ${jwE(k.serie_best)})${k.konto ? '' : ', noch ohne App'}</div></div></div>
    <div class="jw-trk">${jwKarte(k, { klein:true })}</div>
    <h4 class="svt-h4">Skills</h4><p class="note small">Nur vergeben, was ihr wirklich gesehen habt. Das Kind bekommt eine Mitteilung, wenn ein Skill neu ist oder steigt.</p>
    <div class="jw-skg">${kat.map(s => `<div class="jw-skz"><div><b>${jwE(s.name)}</b><small>${jwE(s.text)}${s.tw ? ' (Torwart)' : ''}</small></div><div class="svt-seg3 jw-st" data-sk="${jwE(s.key)}">${[0, 1, 2, 3].map(n => `<button type="button" class="${stufe(s.key) === n ? 'on s' + n : ''}" data-n="${n}" aria-label="${n ? JW_STUFE_T[n] : 'keine'}">${n ? JW_STUFE_T[n][0] : '·'}</button>`).join('')}</div></div>`).join('')}</div>
    <h4 class="svt-h4">Pause eintragen</h4><p class="note small">Eine Pause hält die Serie, zum Beispiel bei Verletzung. Gilt sofort.</p>
    <form class="jw-belf" id="jwTP"><input type="date" name="von" value="${h}" required aria-label="Von"><input type="date" name="bis" value="${h}" required aria-label="Bis"><select name="grund" aria-label="Grund">${JW_GRUND.map(([g, l]) => `<option value="${g}">${l}</option>`).join('')}</select><button class="btn sm" type="submit">Eintragen</button></form>
    <h4 class="svt-h4">Kam über</h4><p class="note small">Ist das Kind über eine Freundin oder einen Freund aus unserer Jugend gekommen? Die oder der bekommt das Abzeichen Talentscout.</p>
    <select id="jwWerber" aria-label="Kam über"><option value="">niemanden</option>${andere.map(x => `<option value="${jwE(x.spieler)}">${jwE(x.vorname)} ${jwE(x.nachname || '')}</option>`).join('')}</select>
    <div class="btnrow sbact"><button class="btn ghost" type="button" id="jwTX">Schließen</button></div>`);
  M.querySelector('#jwTX').onclick = () => { closeOverlay(); jwTrSpielwelt(B); };
  M.querySelectorAll('.jw-st [data-n]').forEach(b => b.onclick = async () => { const z = b.parentNode, n = +b.dataset.n;
    try{ await jwRpc('jugend_skill_setzen', { p_spieler:k.spieler, p_m:m, p_skill:z.dataset.sk, p_stufe:n, p_notiz:null });
      z.querySelectorAll('button').forEach(x => x.className = +x.dataset.n === n ? 'on s' + n : ''); k.skills = (k.skills || []).filter(s => s.key !== z.dataset.sk).concat(n ? [{ key:z.dataset.sk, stufe:n }] : []); kToast(n ? 'Skill gespeichert' : 'Skill entfernt'); }catch(e){ jwFehler(e); } });
  M.querySelector('#jwTP').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try{ await jwRpc('jugend_pause_setzen', { p_spieler:k.spieler, p_m:m, p_von:f.get('von'), p_bis:f.get('bis'), p_grund:f.get('grund') }); kToast('Pause eingetragen'); }catch(x){ jwFehler(x); } };
  M.querySelector('#jwWerber').onchange = async e => { try{ await jwRpc('jugend_geworben_setzen', { p_neu:k.spieler, p_werber:e.target.value || null, p_m:m }); kToast(e.target.value ? 'Gespeichert. Danke an den Talentscout!' : 'Entfernt'); }catch(x){ jwFehler(x); } }; }

/* Analyse: Form, Teamstärken, Tendenzen, Gegner. Alles aus den eingetragenen Terminen der Saison. */
function jwTrWerte(){ const h = (typeof svtHeute === 'function' ? svtHeute() : jwHeute()), T = SVT.T || [], A = SVT.A || [], K = (SVT.K || []).filter(k => k.status !== 'abgang');
  const spiele = T.filter(t => t.art !== 'training' && !t.abgesagt && t.datum <= h && t.tore_wir != null && t.tore_gegner != null).sort((a, b) => a.datum.localeCompare(b.datum));
  const tr = T.filter(t => t.art === 'training' && !t.abgesagt && t.datum <= h), erf = tr.filter(t => A.some(a => a.termin === t.id));
  const quote = erf.length && K.length ? erf.reduce((s, t) => s + A.filter(a => a.termin === t.id && a.status !== 'weg').length, 0) / (erf.length * K.length) : null;
  const tw = spiele.reduce((s, t) => s + t.tore_wir, 0), tg = spiele.reduce((s, t) => s + t.tore_gegner, 0), n = spiele.length;
  const l5 = spiele.slice(-5), pkt = l5.reduce((s, t) => s + (t.tore_wir > t.tore_gegner ? 3 : t.tore_wir === t.tore_gegner ? 1 : 0), 0);
  const torIds = new Set(T.filter(t => t.art !== 'training').map(t => t.id)), sch = new Set(A.filter(a => torIds.has(a.termin) && (a.tore || 0) > 0).map(a => a.spieler));
  const anw = A.filter(a => erf.some(t => t.id === a.termin)), spaet = anw.length ? anw.filter(a => a.status === 'spaet').length / anw.length : 0;
  const kl = v => Math.max(20, Math.min(99, Math.round(v)));
  return { spiele, n, tw, tg, l5, quote, erf, tr,
    staerken:[['Angriff', n ? kl(35 + 16 * tw / n) : 40], ['Abwehr', n ? kl(95 - 18 * tg / n) : 40], ['Form', l5.length ? kl(30 + 69 * pkt / (3 * l5.length)) : 40],
      ['Training', quote != null ? kl(30 + 69 * quote) : 40], ['Breite', K.length ? kl(30 + 69 * Math.min(1, sch.size / Math.max(3, K.length * .5))) : 40], ['Pünktlich', anw.length ? kl(99 - 150 * spaet) : 40]] }; }
function jwHex(werte){ const c = 110, r = 84, pt = (i, f) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [c + Math.cos(a) * r * f, c + Math.sin(a) * r * f]; };
  const ring = f => werte.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg class="jw-hex" viewBox="0 0 220 220" role="img" aria-label="Teamstärken: ${werte.map(([l, v]) => l + ' ' + v).join(', ')}">
    ${[.25, .5, .75, 1].map(f => `<polygon points="${ring(f)}" class="g"/>`).join('')}${werte.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="g"/>`; }).join('')}
    <polygon class="w" points="${werte.map(([, v], i) => pt(i, v / 99).map(x => x.toFixed(1)).join(',')).join(' ')}"/>
    ${werte.map(([l, v], i) => { const [x, y] = pt(i, 1.24); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"><tspan class="v" x="${x.toFixed(1)}" dy="-6">${v}</tspan><tspan x="${x.toFixed(1)}" dy="13">${jwE(l)}</tspan></text>`; }).join('')}</svg>`; }
function jwTrAnalyse(B){ const m = SVT.team, W = jwTrWerte(), h = jwHeute();
  const monate = {}; W.erf.forEach(t => { const k = t.datum.slice(0, 7); const K = (SVT.K || []).filter(x => x.status !== 'abgang').length || 1; const da = (SVT.A || []).filter(a => a.termin === t.id && a.status !== 'weg').length;
    (monate[k] = monate[k] || []).push(da / K); });
  const mon = Object.entries(monate).sort().slice(-6).map(([k, v]) => [k, v.reduce((s, x) => s + x, 0) / v.length]);
  const tore = {}, vorl = {}; (SVT.A || []).forEach(a => { if(a.tore) tore[a.spieler] = (tore[a.spieler] || 0) + a.tore; if(a.vorlagen) vorl[a.spieler] = (vorl[a.spieler] || 0) + a.vorlagen; });
  const nm = id => { const k = (SVT.K || []).find(x => x.spieler === id); return k ? svtSpieler(k.vereinsspieler) : ''; };
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const gegner = [...new Set((SVT.T || []).filter(t => t.art !== 'training' && t.gegner).sort((a, b) => (a.datum < h) - (b.datum < h) || a.datum.localeCompare(b.datum)).map(t => t.gegner))];
  const naechst = (SVT.T || []).filter(t => t.art !== 'training' && !t.abgesagt && t.datum >= h && t.gegner).sort((a, b) => a.datum.localeCompare(b.datum))[0];
  B.innerHTML = `<div class="card jw-tr"><h3 class="trh">${jwI('blitz')} Form und Stärken <small>${W.n === 1 ? 'ein Spiel' : W.n + ' Spiele'} mit Ergebnis</small></h3>
      <div class="jw-form5">${W.l5.length ? W.l5.map(t => { const r = t.tore_wir > t.tore_gegner ? 's' : t.tore_wir === t.tore_gegner ? 'u' : 'n'; return `<span class="r-${r}" title="${jwE(jwDatum(t.datum))} ${jwE(t.gegner || '')}"><b>${r === 's' ? 'S' : r === 'u' ? 'U' : 'N'}</b><small>${t.tore_wir}:${t.tore_gegner}</small></span>`; }).join('') : '<p class="note">Noch kein Ergebnis eingetragen. Im Spiel unter Termine: Ergebnis mit Plus und Minus.</p>'}</div>
      <div class="jw-hexw">${jwHex(W.staerken)}<div class="jw-hexr"><div><b>${W.n ? (W.tw / W.n).toFixed(1) : '0'}</b><span>Tore je Spiel</span></div><div><b>${W.n ? (W.tg / W.n).toFixed(1) : '0'}</b><span>Gegentore je Spiel</span></div>
        <div><b>${W.quote != null ? Math.round(W.quote * 100) + ' %' : 'offen'}</b><span>Trainingsbeteiligung</span></div><div><b>${W.erf.length}/${W.tr.length}</b><span>Trainings erfasst</span></div></div></div>
      <p class="note small">Teamwerte wie bei FIFA, von 20 bis 99, nur aus euren Einträgen dieser Saison. Pünktlich zählt, wie selten jemand zu spät kommt.</p></div>
    <div class="card jw-tr"><h3 class="trh">${SVI('chart')} Tendenzen</h3>
      <div class="jw-tend"><div><h4 class="svt-h4">Training je Monat</h4>${mon.length ? `<div class="jw-saeulen">${mon.map(([k, v]) => `<div style="--h:${Math.round(v * 100)}%"><i></i><b>${Math.round(v * 100)}</b><span>${['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][+k.slice(5, 7) - 1]}</span></div>`).join('')}</div>` : '<p class="note">Noch keine erfassten Trainings.</p>'}</div>
        <div><h4 class="svt-h4">Letzte Spiele</h4>${W.spiele.length ? `<div class="jw-saeulen tore">${W.spiele.slice(-8).map(t => `<div><i class="w" style="--h:${Math.min(100, t.tore_wir * 12)}%"></i><i class="g" style="--h:${Math.min(100, t.tore_gegner * 12)}%"></i><b>${t.tore_wir}:${t.tore_gegner}</b><span>${jwE(jwDatum(t.datum))}</span></div>`).join('')}</div>` : '<p class="note">Noch keine Ergebnisse.</p>'}</div></div>
      <div class="jw-top"><div><h4 class="svt-h4">Tore</h4>${top(tore).map(([id, n]) => `<div><span>${jwE(nm(id))}</span><b>${n}</b></div>`).join('') || '<p class="note">Noch keine.</p>'}</div>
        <div><h4 class="svt-h4">Vorlagen</h4>${top(vorl).map(([id, n]) => `<div><span>${jwE(nm(id))}</span><b>${n}</b></div>`).join('') || '<p class="note">Noch keine. Im Spiel unter Termine bei „Vorl.“ eintragen.</p>'}</div></div></div>
    <div class="card jw-tr"><h3 class="trh">${SVI('target')} Gegner vorbereiten</h3>
      <div class="jw-gw"><input id="jwG" list="jwGL" placeholder="Gegner" aria-label="Gegner" value="${jwE((naechst && naechst.gegner) || '')}"><datalist id="jwGL">${gegner.map(g => `<option value="${jwE(g)}">`).join('')}</datalist><button class="btn sm" type="button" id="jwGLos">Laden</button></div>
      <div id="jwGB"></div></div>`;
  const laden = async () => { const g = B.querySelector('#jwG').value.trim(), Z = B.querySelector('#jwGB'); if(!g){ Z.innerHTML = ''; return; } Z.innerHTML = '<p class="note">Lade …</p>';
    let d; try{ d = await jwRpc('team_gegner_laden', { p_m:m, p_gegner:g }); }catch(e){ Z.innerHTML = `<p class="note">${jwE(e.message || e)}</p>`; return; }
    const S = d.spiele || [], G = S.filter(s => s.tore_wir != null && s.tore_gegner != null), gew = S.filter(s => s.tore_wir != null && s.tore_wir > s.tore_gegner).length, unent = S.filter(s => s.tore_wir != null && s.tore_wir === s.tore_gegner).length, verl = S.filter(s => s.tore_wir != null && s.tore_wir < s.tore_gegner).length;
    Z.innerHTML = `<div class="jw-gk"><b>${jwE(d.gegner)}</b><span>${G.length ? (G.length === 1 ? 'Eine Begegnung: ' : G.length + ' Begegnungen: ') + gew + (gew === 1 ? ' Sieg, ' : ' Siege, ') + unent + ' Unentschieden, ' + verl + (verl === 1 ? ' Niederlage' : ' Niederlagen') : 'Noch kein Ergebnis gegen diesen Gegner.'}</span></div>
      ${S.length ? `<ul class="jw-gs">${S.slice(0, 8).map(s => `<li><span>${jwE(jwDatum(s.datum))}${String(s.datum).slice(2, 4)} ${s.heim === false ? 'auswärts' : s.heim ? 'zu Hause' : ''}</span><b>${s.tore_wir != null ? s.tore_wir + ':' + s.tore_gegner : 'offen'}</b><small>${(s.torschuetzen || []).map(x => jwE(x.name) + (x.tore > 1 ? ' ' + x.tore : '')).join(', ')}</small></li>`).join('')}</ul>` : ''}
      <form id="jwGF" class="jw-gf"><label>Stärken<textarea name="st" maxlength="600" rows="2" placeholder="Zum Beispiel: schnelle Außen, stark bei Ecken">${jwE(d.staerken || '')}</textarea></label>
        <label>Schwächen<textarea name="sw" maxlength="600" rows="2" placeholder="Zum Beispiel: hoch stehende Abwehr">${jwE(d.schwaechen || '')}</textarea></label>
        <label>Plan und Notizen<textarea name="no" maxlength="2000" rows="3" placeholder="Was wollen wir machen?">${jwE(d.notiz || '')}</textarea></label>
        <div class="btnrow"><button class="btn sm" type="submit">${SVI('check')} Speichern</button>${d.am ? `<small class="note">zuletzt ${jwE(jwDatum(String(d.am).slice(0, 10)))}</small>` : ''}</div></form>`;
    Z.querySelector('#jwGF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
      try{ await jwRpc('team_gegner_setzen', { p_m:m, p_gegner:g, p_notiz:f.get('no'), p_staerken:f.get('st'), p_schwaechen:f.get('sw') }); kToast('Gegner gespeichert'); }catch(x){ jwFehler(x); } }; };
  B.querySelector('#jwGLos').onclick = laden; B.querySelector('#jwG').onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); laden(); } };
  if(naechst) laden(); }

(function(){var s=document.createElement('style');s.textContent="/* 0.99.220 Spielwelt für die Jugend (Präfix jw) */\n:root{--jwN:#0b1633;--jwN2:#13244d;--jwO:#ff8731;--jwO2:#ffb26b;--jwT:#f4f6fb;--jwT2:#b7c2dc;--jwE:cubic-bezier(.2,.8,.2,1)}\n.jw-i{width:20px;height:20px;flex:none;vertical-align:-4px}\n.jw-i.rot{color:var(--jwO);width:15px;height:15px;vertical-align:-2px;margin-right:2px}\n.jw-i.gross{width:46px;height:46px;color:var(--jwO)}\n\n/* ---------- Karte ---------- */\n.jw-karte{--rx:0deg;--ry:0deg;--gx:50%;font-size:16px;width:15em;aspect-ratio:15/21.5;perspective:900px;position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none;flex:none}\n.jw-karte.klein{font-size:11px}\n.jw-k-in{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(var(--rx)) rotateY(calc(var(--ry) + var(--flip,0deg)));transition:transform .5s var(--jwE)}\n.jw-karte:hover .jw-k-in{transition:transform .12s linear}\n.jw-karte.gedreht{--flip:180deg}\n.jw-karte:focus-visible{outline:3px solid var(--jwO);outline-offset:4px;border-radius:1em}\n.jw-k-vorn,.jw-k-hinten{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;clip-path:polygon(12% 0,88% 0,100% 7%,100% 88%,50% 100%,0 88%,0 7%);\n  background:var(--kb);color:var(--kt);display:flex;flex-direction:column;align-items:center;overflow:hidden}\n.jw-k-vorn::after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.08) 0 2px,transparent 2px 9px);mix-blend-mode:overlay;pointer-events:none}\n.jw-k-hinten{transform:rotateY(180deg);justify-content:flex-start;padding:1.7em 1.6em 3.2em}\n.t-bronze{--kb:linear-gradient(160deg,#f3c9a0 0%,#cf9158 30%,#8e5b2c 62%,#e5ad78 100%);--kt:#2c1806}\n.t-silber{--kb:linear-gradient(160deg,#f7f9fb 0%,#c9d0d9 32%,#8f99a7 64%,#e6eaef 100%);--kt:#1a2330}\n.t-gold{--kb:linear-gradient(160deg,#fff1b0 0%,#e8c24a 28%,#b5861a 60%,#f6d873 100%);--kt:#2f2103}\n.jw-karte.t-form .jw-k-vorn{box-shadow:none}\n.jw-karte.t-form::before{content:\"\";position:absolute;inset:-.5em;border-radius:1.2em;background:radial-gradient(60% 50% at 50% 60%,rgba(255,135,49,.55),transparent 70%);filter:blur(10px);animation:jwGlut 2.4s ease-in-out infinite;pointer-events:none}\n@keyframes jwGlut{50%{opacity:.45;transform:scale(.96)}}\n.jw-k-glanz{position:absolute;inset:-20%;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 48%,transparent 60%);transform:translateX(-80%);animation:jwGlanz 5.5s ease-in-out infinite 1.2s;pointer-events:none;z-index:3}\n.jw-karte:hover .jw-k-glanz{animation:none;transform:translateX(calc(var(--gx) - 50%))}\n@keyframes jwGlanz{0%,62%{transform:translateX(-80%)}80%,100%{transform:translateX(80%)}}\n.jw-k-oben{position:relative;width:100%;height:52%;display:flex}\n.jw-k-ovr{position:absolute;left:1.5em;top:1.6em;display:flex;flex-direction:column;align-items:center;gap:.15em;z-index:2}\n.jw-k-ovr b{font-family:'Anton',var(--disp);font-weight:400;font-size:3.1em;line-height:.9;font-variant-numeric:tabular-nums}\n.jw-k-ovr span{font-family:var(--disp);font-weight:800;font-size:1.15em;letter-spacing:.04em}\n.jw-k-wappen{width:2.2em;height:2.2em;object-fit:contain;margin-top:.25em;filter:drop-shadow(0 .1em .15em rgba(0,0,0,.25))}\n.jw-k-bild{position:absolute;right:.6em;bottom:0;width:66%;height:92%;display:flex;align-items:flex-end;justify-content:center}\n.jw-silh{width:100%;height:100%;fill:currentColor;opacity:.22}\n.jw-k-ini{position:absolute;bottom:14%;font-family:'Anton',var(--disp);font-size:2.6em;line-height:1;opacity:.7}.jw-k-ini.nr{font-size:2.9em;opacity:.6}\n.jw-k-name{position:relative;z-index:2;font-family:'Anton',var(--disp);font-size:1.55em;letter-spacing:.04em;text-transform:uppercase;margin-top:.2em;max-width:90%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:.08em solid currentColor;padding-bottom:.15em}\n.jw-k-attr{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);gap:.25em 1.1em;margin-top:.55em;width:84%}\n.jw-k-attr div{display:flex;align-items:baseline;gap:.3em;justify-content:center}\n.jw-k-attr b{font-family:var(--disp);font-weight:800;font-size:1.3em;font-variant-numeric:tabular-nums}\n.jw-k-attr span{font-family:var(--disp);font-weight:600;font-size:.95em;opacity:.8}\n.jw-k-fuss{position:relative;z-index:2;display:flex;align-items:center;gap:.5em;margin-top:.7em;font-family:var(--disp);font-weight:700;font-size:.95em;opacity:.9}\n.jw-k-fuss i{width:.3em;height:.3em;border-radius:50%;background:currentColor;opacity:.5}\n.jw-k-heiss{color:#b43c00;display:inline-flex;align-items:center;gap:.2em}.jw-k-heiss .jw-i{width:1.1em;height:1.1em;vertical-align:0}\n.jw-k-h-kopf{font-family:'Anton',var(--disp);font-size:1.3em;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.4em}\n.jw-k-hinten dl{margin:0;width:100%;display:grid;gap:.22em;font-size:.92em}\n.jw-k-hinten dl div{display:flex;justify-content:space-between;border-bottom:1px solid rgba(0,0,0,.12);padding-bottom:.25em;font-size:.95em}\n.jw-k-hinten dt{font-weight:600;opacity:.8}.jw-k-hinten dd{margin:0;font-family:var(--disp);font-weight:800;font-variant-numeric:tabular-nums}\n.jw-k-hinten p{font-size:.75em;opacity:.65;margin-top:auto}\n\n/* ---------- Startseite ---------- */\n#jwHome.jw-home{display:flex;gap:16px;align-items:center;background:radial-gradient(120% 120% at 0% 0%,#1d3470 0%,var(--jwN) 60%)!important;color:var(--jwT);border:1px solid rgba(255,135,49,.25)!important;box-shadow:0 14px 34px -18px rgba(11,22,51,.8)!important;overflow:hidden}\n.jw-h-l{flex:none}.jw-h-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.jw-h-kopf{font-family:var(--disp);font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--jwO2)}\n.jw-h-lvl{display:flex;justify-content:space-between;align-items:baseline}.jw-h-lvl b{font-family:'Anton',var(--disp);font-weight:400;font-size:22px}.jw-h-lvl span{font-size:13px;color:var(--jwT2);font-variant-numeric:tabular-nums}\n.jw-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.jw-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--jwO),#ffd27a);transition:width .8s var(--jwE)}\n.jw-h-serie{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--jwT2)}.jw-h-serie b{font-family:'Anton',var(--disp);font-weight:400;font-size:20px;color:var(--jwT)}\n.jw-h-serie.an .jw-i,.jw-serie.an .jw-i{color:var(--jwO);animation:jwFlacker 1.2s ease-in-out infinite}\n@keyframes jwFlacker{50%{transform:scale(1.12) rotate(-4deg)}}\n.jw-h-ziel{font-size:12.5px;color:var(--jwO2)}\n.jw-h-los{margin-top:4px;align-self:flex-start;font-weight:800}\n#jwHome#jwHome .jw-h-los,#jwHub#jwHub .btn:not(.ghost){background:var(--jwO)!important;color:#1b0e02!important;border:0!important;box-shadow:0 10px 24px -12px rgba(255,135,49,.7)!important}\n#jwHub#jwHub .btn.ghost{background:rgba(255,255,255,.08)!important;color:var(--jwT)!important;border:1px solid rgba(255,255,255,.22)!important;box-shadow:none!important}\n.jw-mt{display:flex;align-items:center;justify-content:space-between;gap:12px}.jw-mt div{display:flex;flex-direction:column}.jw-mt span{font-size:13px;color:var(--ink2)}\n\n/* ---------- Vollbild ---------- */\nhtml.jw-offen,html.jw-offen body{overflow:hidden}\n#jwHub{position:fixed;inset:0;z-index:55;display:none;flex-direction:column;color:var(--jwT);background:var(--jwN);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n#jwHub.offen{display:flex;animation:jwAuf .35s var(--jwE)}\n@keyframes jwAuf{from{opacity:0;transform:scale(1.04)}}\n.jw-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:radial-gradient(90% 60% at 50% 0%,#24438d 0%,var(--jwN2) 40%,var(--jwN) 75%)}\n.jw-strahl{position:absolute;top:-30%;width:40%;height:120%;background:linear-gradient(180deg,rgba(255,255,255,.14),transparent 70%);filter:blur(18px);transform-origin:top center}\n.jw-strahl.a{left:5%;transform:rotate(18deg);animation:jwStrahl 9s ease-in-out infinite}\n.jw-strahl.b{right:5%;transform:rotate(-18deg);animation:jwStrahl 11s ease-in-out infinite reverse}\n@keyframes jwStrahl{50%{opacity:.5;transform:rotate(8deg)}}\n.jw-rasen{position:absolute;left:-10%;right:-10%;bottom:-8%;height:38%;background:repeating-linear-gradient(90deg,rgba(40,140,70,.22) 0 12%,rgba(30,110,55,.22) 12% 24%);transform:perspective(400px) rotateX(55deg);transform-origin:bottom;mask-image:linear-gradient(transparent,#000 60%);-webkit-mask-image:linear-gradient(transparent,#000 60%)}\n.jw-bar0{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px}\n.jw-bar0 h2{flex:1;margin:0;font-family:'Anton',var(--disp);font-weight:400;font-size:22px;letter-spacing:.04em;text-transform:uppercase}\n.jw-knopf{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:var(--jwT);cursor:pointer}\n.jw-knopf:active{transform:scale(.94)}\n.jw-main{position:relative;z-index:1;flex:1;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}\n.jw-s{position:absolute;left:0;right:0;top:0;min-height:100%;padding:6px 16px 32px;max-width:560px;margin:0 auto;transition:transform .32s var(--jwE),opacity .32s var(--jwE)}\n.jw-s.von-r{transform:translateX(40%);opacity:0}.jw-s.von-l{transform:translateX(-40%);opacity:0}.jw-s.auf{transform:translateY(16px);opacity:0}\n.jw-s.da{transform:none;opacity:1}\n.jw-s.raus{pointer-events:none}.jw-s.raus.nach-l{transform:translateX(-30%);opacity:0}.jw-s.raus.nach-r{transform:translateX(30%);opacity:0}\n.jw-lade{display:flex;justify-content:center;gap:8px;padding:60px 0}.jw-lade i{width:10px;height:10px;border-radius:50%;background:var(--jwO);animation:jwPunkt 1s ease-in-out infinite}\n.jw-lade i:nth-child(2){animation-delay:.15s}.jw-lade i:nth-child(3){animation-delay:.3s}\n@keyframes jwPunkt{50%{transform:translateY(-8px);opacity:.4}}\n.jw-panel{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px 16px;margin:12px 0;backdrop-filter:blur(6px)}\n.jw-panel h3{margin:0 0 4px;font-family:var(--disp);font-weight:800;font-size:18px}.jw-panel p{margin:0;color:var(--jwT2);font-size:14.5px;line-height:1.45}\n.jw-hinweis{font-size:12.5px;color:var(--jwT2);margin:10px 2px 0}\n.jw-buehne{display:flex;justify-content:center;padding:14px 0 6px}\n.jw-buehne .jw-karte{font-size:min(16px,4.1vw)}\n.jw-buehne.wartet .jw-karte{opacity:0;transform:scale(.4) translateY(40px)}\n.jw-buehne.rein .jw-karte{animation:jwRein .7s var(--jwE)}\n@keyframes jwRein{0%{opacity:0;transform:scale(.4) translateY(60px) rotateY(-30deg)}60%{opacity:1;transform:scale(1.08)}100%{transform:none}}\n.jw-lvl{display:flex;gap:14px;align-items:center}\n.jw-lvl-ring{--p:0;flex:none;width:78px;height:78px;border-radius:50%;display:grid;place-content:center;text-align:center;background:radial-gradient(closest-side,var(--jwN) 79%,transparent 80% 100%),conic-gradient(var(--jwO) calc(var(--p)*1%),rgba(255,255,255,.12) 0)}\n.jw-lvl-ring b{font-family:'Anton',var(--disp);font-weight:400;font-size:28px;line-height:1}.jw-lvl-ring span{font-size:11px;color:var(--jwT2);text-transform:uppercase;letter-spacing:.08em}\n.jw-lvl-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.jw-lvl-r small{color:var(--jwT2);font-size:12px;margin-left:4px}.jw-lvl-r b{font-variant-numeric:tabular-nums}\n.jw-serie{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--jwT2)}.jw-serie b{font-family:'Anton',var(--disp);font-weight:400;font-size:22px;color:var(--jwT)}\n.jw-form{display:flex;gap:5px}.jw-form i{width:16px;height:6px;border-radius:3px;background:rgba(255,255,255,.18)}\n.jw-form .f-da{background:#3ddc84}.jw-form .f-spaet{background:#ffd27a}.jw-form .f-pause{background:#7aa8ff}.jw-form .f-weg{background:#ff5d5d}\n.jw-ziel{display:flex;gap:12px;align-items:center;border-color:rgba(255,135,49,.4);background:linear-gradient(90deg,rgba(255,135,49,.16),rgba(255,255,255,.04))}\n.jw-ziel .jw-i{width:30px;height:30px;color:var(--jwO)}.jw-ziel div{display:flex;flex-direction:column;gap:2px}.jw-ziel span{color:var(--jwT2);font-size:13.5px}\n.jw-kacheln{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}\n.jw-kachel{--n:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:96px;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);\n  background:linear-gradient(150deg,rgba(255,255,255,.1),rgba(255,255,255,.03));color:var(--jwT);text-align:left;font:inherit;cursor:pointer;animation:jwKachel .45s var(--jwE) both;animation-delay:calc(var(--n)*55ms + 150ms);transition:transform .15s,border-color .15s}\n.jw-kachel .jw-i{width:26px;height:26px;color:var(--jwO)}.jw-kachel b{font-family:var(--disp);font-weight:800;font-size:16.5px}.jw-kachel span{font-size:12.5px;color:var(--jwT2)}\n.jw-kachel:active{transform:scale(.96)}\n@media (hover:hover){.jw-kachel:hover{border-color:rgba(255,135,49,.6);transform:translateY(-2px)}}\n@keyframes jwKachel{from{opacity:0;transform:translateY(14px) scale(.97)}}\n\n/* Walkout */\n.jw-walk{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:radial-gradient(70% 50% at 50% 45%,#1a2c5c,#030712 80%);transition:opacity .4s}\n.jw-walk.weg{opacity:0;pointer-events:none}\n.jw-walk-licht{position:absolute;left:50%;top:-10%;width:60vmin;height:120%;transform:translateX(-50%);background:linear-gradient(180deg,rgba(255,220,160,.35),transparent 75%);filter:blur(24px);animation:jwLicht 2.4s ease-in-out}\n@keyframes jwLicht{from{opacity:0;width:5vmin}}\n.jw-walk-t{position:absolute;display:flex;align-items:center;gap:14px;font-family:'Anton',var(--disp);font-size:clamp(46px,16vw,96px);letter-spacing:.06em;text-transform:uppercase;color:#fff;opacity:0;transform:scale(1.6);transition:opacity .35s,transform .5s var(--jwE);text-shadow:0 0 30px rgba(255,135,49,.6)}\n.jw-walk-t img{width:1em;height:1em;object-fit:contain}\n.jw-walk-t.gross{color:var(--jwO)}\n.jw-walk-t.an{opacity:1;transform:none}\n.jw-walk-skip{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));right:20px;min-height:44px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.3);color:#fff;font:inherit;font-weight:700;cursor:pointer}\n\n/* Pop für Abzeichen, Skills, Stufen */\n.jw-pop{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:20px;background:rgba(3,7,18,.7);opacity:0;transition:opacity .22s}\n.jw-pop.da{opacity:1}\n.jw-pop-k{position:relative;max-width:320px;text-align:center;padding:26px 20px 20px;border-radius:24px;background:linear-gradient(170deg,#1f3a7a,var(--jwN));border:1px solid rgba(255,135,49,.5);transform:scale(.7);transition:transform .45s cubic-bezier(.3,1.5,.5,1);overflow:hidden}\n.jw-pop.da .jw-pop-k{transform:none}\n.jw-pop-strahl{position:absolute;left:50%;top:70px;width:420px;height:420px;margin:-210px 0 0 -210px;background:repeating-conic-gradient(rgba(255,210,122,.16) 0 10deg,transparent 10deg 20deg);animation:jwDreh 12s linear infinite;pointer-events:none}\n@keyframes jwDreh{to{transform:rotate(360deg)}}\n.jw-pop-k h3{position:relative;margin:14px 0 6px;font-family:var(--disp);font-weight:800;font-size:21px}.jw-pop-k p{position:relative;color:var(--jwT2);margin:0 0 16px}\n.jw-pop-k .btn{position:relative;background:var(--jwO)!important;color:#1b0e02!important;border:0!important;font-weight:800;min-width:140px}\n.jw-pop-k .vl-medaille{position:relative;width:110px;height:110px;margin:0 auto}\n.jw-emb{position:relative;width:76px;height:76px;margin:0 auto;border-radius:50%;display:grid;place-items:center;color:#6b7590;background:radial-gradient(circle at 35% 30%,#3a4560,#1b2238);border:2px solid rgba(255,255,255,.12)}\n.jw-emb .jw-i{width:36px;height:36px}\n.jw-emb.an{color:#3a2400;background:radial-gradient(circle at 35% 30%,#fff3b8,#e8b43a 55%,#a8741a);border-color:#ffe08a;box-shadow:0 0 22px rgba(255,190,80,.45)}\n\n/* Ranglisten */\n.jw-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.08);margin-top:6px}\n.jw-seg button{flex:1;min-height:42px;border:0;border-radius:11px;background:none;color:var(--jwT2);font:inherit;font-weight:700;cursor:pointer}\n.jw-seg button.an{background:var(--jwO);color:#1b0e02}\n.jw-chips{display:flex;gap:6px;overflow-x:auto;padding:10px 0 4px;scrollbar-width:none}.jw-chips::-webkit-scrollbar{display:none}\n.jw-chips button,.jw-radio span{flex:none;min-height:38px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:var(--jwT);font:inherit;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center}\n.jw-chips button.an{background:#fff;color:var(--jwN);border-color:#fff}\n#jwHub#jwHub .jw-radio span,#jwHub#jwHub .jw-chips button{background:rgba(255,255,255,.05)!important;color:var(--jwT)!important;border-color:rgba(255,255,255,.18)!important;box-shadow:none!important}\n#jwHub#jwHub .jw-radio input:checked + span,#jwHub#jwHub .jw-chips button.an{background:#fff!important;color:var(--jwN)!important;border-color:#fff!important}\n.jw-podest{display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:8px;margin:16px 0 8px}\n.jw-p{--n:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 6px 14px;border-radius:16px 16px 6px 6px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));color:var(--jwT);font:inherit;cursor:pointer;animation:jwPodest .6s var(--jwE) both;animation-delay:calc(var(--n)*120ms)}\n.jw-p.p1{min-height:150px;border-color:rgba(255,210,122,.7);background:linear-gradient(180deg,rgba(255,190,80,.3),rgba(255,255,255,.03))}.jw-p.p2{min-height:126px}.jw-p.p3{min-height:110px}\n.jw-p b{font-size:14px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jw-p small{font-size:11.5px;color:var(--jwT2)}.jw-p em{font-style:normal;font-family:var(--disp);font-weight:800;font-size:17px;font-variant-numeric:tabular-nums}\n.jw-p > i{position:absolute;bottom:-12px;font-style:normal;font-family:'Anton',var(--disp);font-size:22px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--jwN);border:2px solid currentColor}\n.jw-p.p1 > i{color:#ffd27a}.jw-p.p2 > i{color:#d8dee8}.jw-p.p3 > i{color:#e0a774}\n.jw-p.ich,.jw-liste button.ich{outline:2px solid var(--jwO);outline-offset:-2px}\n@keyframes jwPodest{from{opacity:0;transform:translateY(30px)}}\n.jw-p-ovr{display:inline-grid;place-items:center;min-width:34px;height:26px;padding:0 6px;border-radius:8px;background:var(--kb);color:var(--kt);font-family:var(--disp);font-weight:800;font-size:14px}\n.jw-liste{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}\n.jw-liste button{--n:0;width:100%;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:var(--jwT);font:inherit;text-align:left;cursor:pointer;animation:jwKachel .4s var(--jwE) both;animation-delay:calc(var(--n)*35ms + 200ms)}\n.jw-liste .jw-r{width:26px;font-family:var(--disp);font-weight:800;color:var(--jwT2);font-variant-numeric:tabular-nums}\n.jw-liste b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jw-liste small{color:var(--jwT2);font-size:12px}\n.jw-liste em{font-style:normal;font-family:var(--disp);font-weight:800;font-size:16px;font-variant-numeric:tabular-nums;min-width:56px;text-align:right}\n.jw-liste em .jw-i{color:var(--jwO)}\n.jw-gross{width:100%;min-height:52px;margin-top:8px;background:var(--jwO)!important;color:#1b0e02!important;border:0!important;font-weight:800;font-size:16px}\n.jw-mini-abz{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.jw-mini-abz .jw-emb{width:38px;height:38px;margin:0}.jw-mini-abz .jw-i{width:20px;height:20px}\n.jw-mini-sk{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n.jw-sk-chip{padding:4px 10px;border-radius:99px;font-size:12.5px;font-weight:700}\n.jw-sk-chip.s1{background:#c98a52;color:#2c1806}.jw-sk-chip.s2{background:#cfd6df;color:#1a2330}.jw-sk-chip.s3{background:#e8c24a;color:#2f2103}\n\n/* Duell */\n.jw-duell{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin-top:10px}\n.jw-d-k{display:flex;justify-content:center}.jw-d-k .jw-karte{font-size:min(9px,2.4vw)}\n.jw-d-k.l{animation:jwVonL .6s var(--jwE)}.jw-d-k.r{animation:jwVonR .6s var(--jwE)}\n@keyframes jwVonL{from{opacity:0;transform:translateX(-60%) rotate(-8deg)}}@keyframes jwVonR{from{opacity:0;transform:translateX(60%) rotate(8deg)}}\n.jw-d-vs{text-align:center}.jw-d-vs b{display:block;font-family:'Anton',var(--disp);font-weight:400;font-size:26px;font-variant-numeric:tabular-nums}.jw-d-vs span{font-family:'Anton',var(--disp);color:var(--jwO);font-size:20px}\n.jw-d-zeilen{display:flex;flex-direction:column;gap:8px}\n.jw-d-z{display:grid;grid-template-columns:32px 1fr 78px 1fr 32px;align-items:center;gap:6px;opacity:.25;transition:opacity .25s}\n.jw-d-z.an{opacity:1}.jw-d-z > b{text-align:center;font-size:12.5px;color:var(--jwT2);font-weight:600}\n.jw-d-w{font-family:var(--disp);font-weight:800;font-size:16px;text-align:center;font-variant-numeric:tabular-nums}.jw-d-w.sieg{color:#ffd27a}\n.jw-d-bar{height:10px;border-radius:99px;background:rgba(255,255,255,.1);display:flex;overflow:hidden}.jw-d-bar.l{justify-content:flex-end}\n.jw-d-bar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#5b9bff,#9cc3ff);transition:width .5s var(--jwE)}\n.jw-d-bar.r i{background:linear-gradient(90deg,#ff8731,#ffb26b)}\n.jw-d-z.an .jw-d-bar i{width:var(--w)}\n.jw-d-ende{text-align:center;animation:jwRein .5s var(--jwE)}.jw-d-ende.sieg{border-color:rgba(255,210,122,.7);background:linear-gradient(180deg,rgba(255,190,80,.22),rgba(255,255,255,.04))}\n.jw-d-ende h3{font-family:'Anton',var(--disp);font-weight:400;font-size:26px;letter-spacing:.02em}.jw-d-ende .btn{margin-top:12px}\n\n/* Abzeichen und Skills */\n.jw-abz,.jw-skills{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.jw-abz-k,.jw-sk{--n:0;--p:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:16px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);color:var(--jwT);font:inherit;text-align:center;cursor:pointer;animation:jwKachel .4s var(--jwE) both;animation-delay:calc(var(--n)*30ms)}\n.jw-abz-k .jw-emb{width:62px;height:62px}.jw-abz-k:not(.jw-ja) .jw-emb .jw-i{opacity:.55}\n.jw-abz-k:not(.jw-ja) .jw-emb::after{content:\"\";position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(var(--jwO) calc(var(--p)*1%),transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 86%,#000 88%);mask:radial-gradient(closest-side,transparent 86%,#000 88%)}\n.jw-abz-k b,.jw-sk b{font-size:13px;line-height:1.2}.jw-abz-k small,.jw-sk small{font-size:11.5px;color:var(--jwT2);line-height:1.25}\n.jw-sk{cursor:default}.jw-sk .jw-emb{width:62px;height:62px;opacity:.4}.jw-sk .vl-medaille{width:68px;height:68px}\n.jw-sk.jw-ja{border-color:rgba(255,255,255,.2)}.jw-sk.s3{border-color:rgba(255,210,122,.6)}\n\n/* Pause und Freunde */\n.jw-pform{display:flex;flex-direction:column;gap:10px;margin-top:12px}\n.jw-zeile{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.jw-pform label,.jw-gf label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--jwT2)}\n#jwHub#jwHub .jw-pform input[type=date]{min-height:46px;font-size:16px;border-radius:12px!important;border:1px solid rgba(255,255,255,.18)!important;background:rgba(255,255,255,.07)!important;color:var(--jwT)!important;padding:0 10px;color-scheme:dark;box-shadow:none!important}\n.jw-radio input{position:absolute;opacity:0;pointer-events:none}.jw-radio input:checked + span{background:#fff;color:var(--jwN)}.jw-radio input:focus-visible + span{outline:2px solid var(--jwO)}\n.jw-pausen{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}\n.jw-pausen li{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05)}\n.jw-pausen span{color:var(--jwT2);font-size:13.5px;flex:1}\nem.jw-st-ok,em.jw-st-nein,em.jw-st-offen,em.st-ok,em.st-nein,em.st-offen{font-style:normal;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px}\n#jwHub em.jw-st-ok{background:rgba(61,220,132,.2);color:#3ddc84}#jwHub em.jw-st-nein{background:rgba(255,93,93,.2);color:#ff7d7d}#jwHub em.jw-st-offen{background:rgba(255,210,122,.2);color:#ffd27a}\nem.st-ok{background:rgba(34,197,94,.16);color:var(--green)}em.st-nein{background:rgba(240,82,82,.16);color:var(--red)}\n.jw-freunde{text-align:center}.jw-freunde h3{margin-top:6px}\n.jw-link{margin:14px 0 10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.25);overflow-wrap:anywhere;font-size:12.5px;user-select:all}\n.jw-knoepfe{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.jw-knoepfe .btn{min-height:44px}\n\n/* ---------- Trainerteam ---------- */\n.svt-erg{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 10px;padding:10px;border-radius:14px;background:rgba(148,163,196,.08);font-weight:700}\n.svt-erg b{font-family:'Anton',var(--disp);font-weight:400;font-size:30px;min-width:28px;text-align:center;font-variant-numeric:tabular-nums}.svt-erg i{font-style:normal;font-size:24px;opacity:.6}\n.svt-erg span{font-size:13px;color:var(--ink2);max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.svt-st{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--ink);font:inherit;font-size:20px;cursor:pointer}\n.svt-ar input[data-v]{width:64px}\n.jw-tr .note{margin-top:4px}\n.jw-tt tr[data-jwk]{cursor:pointer}.jw-tt td{white-space:nowrap}\n.jw-ok{color:var(--green);font-weight:700}.jw-nein{color:var(--ink3)}\n.jw-tp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line2)}.jw-tp div{flex:1;min-width:180px;display:flex;flex-direction:column}.jw-tp span{font-size:13px;color:var(--ink2)}\n.jw-bel{display:flex;flex-direction:column;gap:6px;margin:10px 0}.jw-bel div{display:flex;align-items:center;gap:10px}.jw-bel span{flex:1;color:var(--ink2)}\n.jw-belf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.jw-belf input[name=serie]{width:90px}.jw-belf input[name=text]{flex:1;min-width:160px}\n.jw-trk{display:flex;justify-content:center;margin:10px 0}\n.jw-skg{display:flex;flex-direction:column;gap:6px}\n.jw-skz{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line2)}.jw-skz div:first-child{flex:1;display:flex;flex-direction:column}.jw-skz small{color:var(--ink2);font-size:12px}\n.jw-st button.on.s1{background:#c98a52;color:#2c1806}.jw-st button.on.s2{background:#cfd6df;color:#1a2330}.jw-st button.on.s3{background:#e8c24a;color:#2f2103}.jw-st button.on.s0{background:rgba(148,163,196,.25);color:var(--ink)}\n.jw-form5{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}\n.jw-form5 span{display:flex;flex-direction:column;align-items:center;justify-content:center;width:48px;height:52px;border-radius:12px;font-family:var(--disp)}\n.jw-form5 b{font-size:20px}.jw-form5 small{font-size:12px;opacity:.85}\n.r-s{background:rgba(34,197,94,.22);color:#4ade80}.r-u{background:rgba(148,163,196,.2);color:var(--ink)}.r-n{background:rgba(240,82,82,.22);color:#f87171}\n.jw-hexw{display:flex;flex-wrap:wrap;align-items:center;gap:12px}\n.jw-hex{width:min(260px,100%);height:auto;overflow:visible}\n.jw-hex .g{fill:none;stroke:var(--line);stroke-width:1}.jw-hex .w{fill:rgba(255,135,49,.28);stroke:#ff8731;stroke-width:2;animation:jwHexAuf .8s var(--jwE)}\n.jw-hex text{font-size:11px;fill:var(--ink2);font-family:var(--disp);font-weight:700}.jw-hex .v{font-size:14px;fill:var(--ink);font-weight:800}\n@keyframes jwHexAuf{from{transform:scale(.2);opacity:0}}.jw-hex .w{transform-origin:110px 110px}\n.jw-hexr{flex:1;min-width:180px;display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.jw-hexr div{padding:10px;border-radius:12px;background:rgba(148,163,196,.08);display:flex;flex-direction:column}.jw-hexr b{font-family:var(--disp);font-size:22px;font-variant-numeric:tabular-nums}.jw-hexr span{font-size:12px;color:var(--ink2)}\n.jw-tend{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}\n.jw-saeulen{display:flex;align-items:flex-end;gap:6px;height:130px;padding-top:6px}\n.jw-saeulen div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;position:relative}\n.jw-saeulen i{display:block;width:70%;height:var(--h);min-height:2px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#ff8731,#c4581a);animation:jwSaeule .7s var(--jwE)}\n.jw-saeulen.tore div{flex-direction:row;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:30px}.jw-saeulen.tore i{width:34%;height:calc(var(--h) * .75)}.jw-saeulen.tore i.g{background:linear-gradient(180deg,#7d879c,#4b5468)}\n.jw-saeulen.tore b,.jw-saeulen.tore span{position:absolute;left:0;right:0;text-align:center}.jw-saeulen.tore b{bottom:14px}.jw-saeulen.tore span{bottom:0}\n.jw-saeulen b{font-size:11px;font-variant-numeric:tabular-nums}.jw-saeulen span{font-size:11px;color:var(--ink2)}\n@keyframes jwSaeule{from{height:0}}\n.jw-top{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}.jw-top div div{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line2);font-size:14px}\n.jw-gw{display:flex;gap:8px;margin:8px 0}.jw-gw input{flex:1;min-width:0}\n.jw-gk{display:flex;flex-direction:column;margin:8px 0}.jw-gk span{font-size:13px;color:var(--ink2)}\n.jw-gs{list-style:none;margin:6px 0 10px;padding:0}.jw-gs li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--line2);font-size:14px}.jw-gs small{flex-basis:100%;color:var(--ink2)}\n.jw-gf{display:flex;flex-direction:column;gap:8px}.jw-gf label{color:var(--ink2)}.jw-gf textarea{font-size:16px}\n\n@media (prefers-reduced-motion:reduce){\n  .jw-k-in,.jw-bar i,.jw-s,.jw-d-bar i{transition:none}\n  .jw-k-glanz,.jw-karte.t-form::before,.jw-strahl,.jw-h-serie.an .jw-i,.jw-serie.an .jw-i,.jw-pop-strahl,.jw-lade i{animation:none}\n  #jwHub.offen,.jw-kachel,.jw-p,.jw-liste button,.jw-abz-k,.jw-sk,.jw-buehne.rein .jw-karte,.jw-d-k.l,.jw-d-k.r,.jw-d-ende,.jw-hex .w,.jw-saeulen i{animation:none}\n  .jw-pop-k{transition:none}\n}\n@media (max-width:380px){.jw-abz,.jw-skills{grid-template-columns:repeat(2,1fr)}.jw-home{flex-direction:column;align-items:stretch}.jw-h-l{display:flex;justify-content:center}}\n#jwHub .jw-bg{background:linear-gradient(180deg,rgba(5,15,28,.26),#081628 36%,#050e1d),url('partner/stadion-original-clubhaus-panorama.jpg') 51% top/auto 34% no-repeat,#081628}\n#jwHub .jw-rasen,#jwHub .jw-bg .jw-strahl{display:none}\n#jwHub .jw-panel{background:#10233b;border-color:#293e57;backdrop-filter:none;border-radius:16px}\n#jwHub .jw-panel h3,#jwHub .jw-kachel b{font:800 22px/1.08 Heim,system-ui;letter-spacing:-.01em;overflow-wrap:anywhere}\n#jwHub .jw-kacheln{grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr))}\n#jwHub .jw-kachel{min-width:0;background:#11243e;border-color:#2a405b;box-shadow:none;border-radius:14px;gap:8px}\n#jwHub .jw-kachel .jw-i{color:#9bc9ff}\n#jwHub .jw-lvl-ring{font-variant-numeric:tabular-nums}\n#jwHub .jw-kachel:focus-visible{outline:3px solid #a2dcff;outline-offset:3px}\n@media(prefers-reduced-motion:reduce){#jwHub *,#jwHub{animation:none!important;transition:none!important}}\n";document.head.appendChild(s);})();
function fiAbsageVorlage(vorname,team){
  const anrede=vorname?'Hallo '+vorname+',':'Hallo,';
  const grund=team==='f'
    ? 'Wir haben uns deinen Antrag angesehen. Im Moment können wir ihn aus folgendem Grund noch nicht bestätigen. [Grund ergänzen]'
    : 'Die Mitgliedschaft beim Fit-Inn ist für aktive Spieler unserer ersten und zweiten Mannschaft gedacht. Das haben wir mit dem Studio so vereinbart. Weil du zuletzt nur selten beim Mannschaftstraining dabei warst, können wir deinen Antrag im Moment noch nicht bestätigen.';
  const weiter=team==='f'?'Melde dich gern bei uns, wenn du Fragen dazu hast.':'Wir würden uns freuen, dich wieder öfter auf dem Platz zu sehen. Sobald du wieder regelmäßig mittrainierst, melde dich bei uns. Dann machen wir deine Fit-Inn-Mitgliedschaft gern mit dir klar.';
  return [anrede,'schön, dass du bei uns im Verein bist. Danke für deine Anmeldung beim Fit-Inn.',grund,weiter,'Viele Grüße\nDeine Fußballabteilung des SV/BSC Mörlenbach'].join('\n\n');
}

function fiAbsageBrief(text){
  const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const absatz=text.trim().split(/\n\s*\n/).map(s=>'<p style="margin:0 0 16px">'+e(s).replace(/\r?\n/g,'<br>')+'</p>').join('');
  const betreff='Dein Antrag auf die Fit-Inn-Mitgliedschaft';
  const html='<table role="presentation" width="100%" bgcolor="#f4f3ef" style="background-color:#f4f3ef;padding:16px 8px;font-family:Arial,sans-serif"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td bgcolor="#102142" style="background-color:#102142;padding:22px 24px;color:white;font-size:15px;font-weight:bold">SV/BSC Mörlenbach · Fußballabteilung</td></tr><tr><td bgcolor="#ffffff" style="background-color:#ffffff;border-top:4px solid #2483cd;padding:24px;color:#192637;font-size:16px;line-height:1.55"><h1 style="font-size:23px;margin:0 0 20px">'+betreff+'</h1>'+absatz+'</td></tr></table></td></tr></table>';
  return {betreff,text,html};
}

/* Entscheidung zum Fit-Inn-Antrag. Dieselbe Briefvorlage läuft auch im Mailversand. */
async function fiAbsageRpc(name,args){
  const {data,error}=await fiSb().rpc(name,args);
  if(error)throw error;
  return data;
}

function fiAbsageLesen(d){
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Dein Antrag wurde abgelehnt</h2><p class="fi-brieftext">'+fiE(d.teilnahme.grund||'Bei Fragen melde dich gern bei der Fußballabteilung.')+'</p>'+
    (d.darf&&d.offen?'<button class="btn ghost" type="button" data-neuantrag>Erneut anmelden</button>':'')+'</div>');
  const neu=M.querySelector('[data-neuantrag]');
  if(neu)neu.onclick=()=>fiAnmelden(true);
}

function fiAbsageSichtbar(el){
  const overlay=el?.closest('#overlay');
  return !!el?.isConnected&&(!overlay||overlay.classList.contains('open'));
}

// Android kann die Tastatur über den Layout-Viewport legen. Der sichtbare Ausschnitt
// gilt nur für dieses Blatt, auch wenn der Nutzer die Vorschau aufklappt.
function fiAbsageBildschirm(box){
  const rahmen=box.closest('#overlay,#gate'), fenster=window.visualViewport;
  if(!rahmen||!fenster)return;
  const blatt=box.querySelector('.fi-absage');
  const messen=()=>{
    rahmen.style.setProperty('--fi-sichtbar',fenster.height+'px');
    rahmen.style.setProperty('--fi-oben',fenster.offsetTop+'px');
  };
  const ende=new MutationObserver(()=>{
    if(blatt.isConnected&&(rahmen.id==='gate'? !rahmen.classList.contains('done'):rahmen.classList.contains('open')))return;
    fenster.removeEventListener('resize',messen);
    fenster.removeEventListener('scroll',messen);
    ende.disconnect();
    if(!rahmen.querySelector('.fi-absage-aktionen')||rahmen.contains(blatt)){
      rahmen.style.removeProperty('--fi-sichtbar');
      rahmen.style.removeProperty('--fi-oben');
    }
  });
  ende.observe(rahmen,{attributes:true,attributeFilter:['class']});
  ende.observe(box.closest('#gcard')||box,{childList:true});
  fenster.addEventListener('resize',messen);
  fenster.addEventListener('scroll',messen);
  messen();
}

async function fiAbsageOeffnen(x){
  const M=svModal('<div class="fi-blatt"><h2>Fit-Inn-Antrag</h2><p role="status">Die Anmeldedaten werden geladen …</p></div>');
  const blatt=M.querySelector('.fi-blatt');
  try{
    const post=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});
    if(!fiAbsageSichtbar(blatt))return;
    if(post.status==='abgelehnt')return fiAbsageStand(x,post);
    if(post.status!=='spieler')return fiGegen(x.id);
    const vorname=String(x.angaben?.vorname||'').trim();
    const box=svModal('<div class="fi-blatt fi-form fi-absage"><div class="fi-absage-inhalt"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Antrag ablehnen</h2><p>E-Mail an <strong>'+fiE(x.name)+'</strong><br>'+fiE(post.an||'Es fehlt eine bestätigte E-Mail-Adresse.')+'</p>'+
      (post.team==='f'?'<label>Grund für diesen Antrag<input data-grund maxlength="350" required></label><p class="note small">Der Grund erscheint an der markierten Stelle im Brief.</p>':'')+
      '<label>Deine Nachricht<textarea id="fiAbsageText" rows="12" maxlength="1800"></textarea></label><p class="note small">Passe den Grund an, bevor du die Nachricht abschickst.</p>'+
      '<label><input type="checkbox" data-geprueft> Ich habe den Grund geprüft und die Nachricht für diesen Antrag gelesen.</label><details><summary>E-Mail-Vorschau</summary><div data-brief></div></details></div><p role="alert" data-fehler></p><div class="btnrow fi-absage-aktionen"><button class="btn" type="button" data-senden>Ablehnen und E-Mail senden</button><button class="btn ghost" type="button" data-zurueck>Zurück zum Antrag</button></div></div>');
    fiAbsageBildschirm(box);
    const feld=box.querySelector('textarea'), send=box.querySelector('[data-senden]'), fehler=box.querySelector('[data-fehler]'), back=box.querySelector('[data-zurueck]');
    const grund=box.querySelector('[data-grund]'), gelesen=box.querySelector('[data-geprueft]');
    let sendet=false;
    const brieftext=()=>grund?feld.value.replace('[Grund ergänzen]',()=>grund.value.trim()):feld.value;
    const vorschau=()=>{
      const inhalt=brieftext();
      send.disabled=sendet||!post.an||inhalt.trim().length<12||inhalt.length>1800||inhalt.includes('[Grund ergänzen]')||(grund&&(grund.value.trim().length<12||!inhalt.includes(grund.value.trim())))||!gelesen.checked;
      box.querySelector('[data-brief]').innerHTML=fiAbsageBrief(inhalt).html;
    };
    feld.value=fiAbsageVorlage(vorname,post.team); feld.oninput=()=>{gelesen.checked=false;vorschau();};if(grund)grund.oninput=feld.oninput;gelesen.onchange=vorschau;vorschau();
    back.onclick=()=>fiGegen(x.id);
    send.onclick=async()=>{
      if(sendet||send.disabled)return;
      sendet=true;send.disabled=true;feld.disabled=true;back.disabled=true;gelesen.disabled=true;
      if(grund)grund.disabled=true;
      fehler.textContent='';
      try{
        const stand=await fiAbsageRpc('fitinn_absage_senden',{p_id:x.id,p_text:brieftext().trim(),p_an:post.an,p_grund:grund?.value.trim()||null});
        FI.am=0;FI.l=null;void fiKarten(true);
        if(fiAbsageSichtbar(send))fiAbsageStand(x,stand);
      }catch(e){fehler.textContent=e.message||'Die Entscheidung konnte nicht bestätigt werden. Bitte prüfe deine Verbindung.';sendet=false;feld.disabled=false;back.disabled=false;gelesen.disabled=false;if(grund)grund.disabled=false;vorschau();}
    };
  }catch(e){
    if(!fiAbsageSichtbar(blatt))return;
    blatt.innerHTML='<h2>Fit-Inn-Antrag</h2><p role="alert">'+fiE(e.message||'Die Anmeldedaten konnten nicht geladen werden.')+'</p><button type="button" class="btn">Erneut versuchen</button>';
    blatt.querySelector('button').onclick=()=>fiAbsageOeffnen(x);
  }
}

function fiAbsageStand(x,p,versuch=0){
  const texte={
    wartet:'Die E-Mail wartet auf den Versand aus dem Vereinspostfach.',
    sendet:'Die E-Mail wird an Microsoft übergeben.',
    angenommen:'Microsoft hat die E-Mail aus dem Vereinspostfach zum Versand angenommen.',
    offen:'Die E-Mail wurde noch nicht verschickt.',
    unklar:'Der Versand ist unklar. Prüfe in Outlook unter „Gesendete Elemente“, ob die Nachricht vorliegt.',
    outlook:'Der Brief ist für den Versand im Vereins-Outlook vorbereitet.',
    vergeben:'Jemand aus der Leitung hat den Versand in Outlook übernommen.',
    adresse:'Die bestätigte Kontoadresse hat sich geändert oder fehlt. Prüfe den Empfänger vor dem Versand.',
    manuell:'Du oder jemand aus der Leitung hat den Versand in Outlook bestätigt.'
  };
  const manuell=p.stand==='outlook', bereit=['offen','wartet'].includes(p.stand);
  const nachversand=bereit&&Date.parse(p.automatisch_bis)>Date.now();
  const hinweis=nachversand?' Die App versucht den Versand bis zu sieben Tage lang erneut.':bereit?' Für den Versand kannst du den Brief in Outlook übernehmen.':'';
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Entscheidung</p><h2>Antrag abgelehnt</h2><p><strong>'+fiE(x.name)+'</strong></p><p role="status">'+fiE(texte[p.stand]||'Diese frühere Absage wurde in der App hinterlegt. Ihr E-Mail-Versand wurde damals nicht erfasst.')+hinweis+'</p>'+
    (p.an?'<p class="note small">Empfänger: '+fiE(p.an)+(p.entscheidung?'<br>Entschieden am '+fiE(new Date(p.entscheidung).toLocaleString('de-DE',{timeZone:'Europe/Berlin'})):'')+'</p>':'')+
    (p.text?'<details><summary>Nachricht ansehen</summary>'+fiAbsageBrief(p.text).html+'</details>':'')+
    (manuell?'<p>Öffne den Brief als Entwurf in Outlook und sende ihn aus dem Vereinspostfach. Bestätige den Versand anschließend hier.</p><div class="btnrow"><button class="btn" data-entwurf>Outlook-Entwurf laden</button><button class="btn ghost" data-kopieren>Für Outlook im Browser kopieren</button></div><p class="note" data-kopie role="status"></p><button class="btn ghost" data-erledigt>Ich habe die E-Mail in Outlook gesendet</button><button class="btn ghost" data-frei>Ungesendeten Entwurf verwerfen und freigeben</button>':'')+
    (p.pruefen?'<p>Suche im Vereinspostfach unter „Gesendete Elemente“ nach dem Betreff und dem Empfänger.</p><div class="btnrow"><button class="btn ghost" data-da>Gesendete E-Mail gefunden</button><button class="btn ghost" data-fehlt>Ausgang geprüft, E-Mail fehlt. In Outlook übernehmen</button></div>':'')+
    (p.stand==='adresse'&&p.an?'<button class="btn ghost" data-adresse>Empfänger '+fiE(p.an)+' bestätigen und in Outlook übernehmen</button>':'')+
    (bereit?'<button class="btn ghost" data-outlook>Selbst über Outlook senden</button>':'')+
    (p.stand&& !['angenommen','manuell'].includes(p.stand)?'<button class="btn ghost" data-stand>Versandstand prüfen</button>':'')+
    '<p role="alert" data-fehler></p><button class="btn ghost" data-liste>Zur Übersicht</button></div>');
  const aktuelleAnsicht=M.querySelector('[data-liste]');
  const wechseln=async(aktion)=>{
    try{
      const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:aktion,p_an:aktion==='adresse'?p.an:null});
      if(fiAbsageSichtbar(aktuelleAnsicht))fiAbsageStand(x,neu);
    }catch(e){if(fiAbsageSichtbar(aktuelleAnsicht))M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Versandstand erneut prüfen.';}
  };
  M.querySelector('[data-liste]').onclick=fiListe;
  const verbinden=(s,fn)=>{const b=M.querySelector(s);if(b)b.onclick=fn;};
  verbinden('[data-da]',()=>wechseln('geprueft_da'));
  verbinden('[data-fehlt]',()=>wechseln('geprueft_fehlt'));
  verbinden('[data-adresse]',()=>wechseln('adresse'));
  verbinden('[data-frei]',()=>wechseln('freigeben'));
  verbinden('[data-stand]',()=>wechseln('lesen'));
  verbinden('[data-outlook]',()=>wechseln('outlook'));
  verbinden('[data-erledigt]',()=>wechseln('gesendet'));
  if(manuell){
    const brief=fiAbsageBrief(p.text);
    const aktuell=async()=>{
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:'outlook'});if(!fiAbsageSichtbar(aktuelleAnsicht))return false;if(neu.an!==p.an||neu.stand!=='outlook'){fiAbsageStand(x,neu);return false;}return true;}
      catch(e){M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Empfänger prüfen.';return false;}
    };
    verbinden('[data-entwurf]',async()=>{
      if(!await aktuell())return;
      const kodieren=s=>btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''));
      const zeilen=kodieren(brief.html).match(/.{1,76}/g).join('\r\n');
      const inhalt=['X-Unsent: 1','From: albert.klee@sv-moerlenbach.de','To: '+p.an.replace(/[\r\n]/g,''),'Subject: =?UTF-8?B?'+kodieren(brief.betreff)+'?=','MIME-Version: 1.0','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',zeilen,''].join('\r\n');
      const url=URL.createObjectURL(new Blob([inhalt],{type:'message/rfc822'}));const a=document.createElement('a');a.href=url;a.download='Fit-Inn-Antwort.eml';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });
    verbinden('[data-kopieren]',async()=>{
      const hilfe=M.querySelector('[data-kopie]');
      try{
        if(!await aktuell())return;
        await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([brief.html],{type:'text/html'}),'text/plain':new Blob([brief.text],{type:'text/plain'})})]);
        hilfe.textContent='Brief kopiert. Öffne in Outlook eine neue E-Mail an '+p.an+' mit dem Betreff „'+brief.betreff+'“ und füge ihn ein.';
      }catch{hilfe.textContent='Dieser Browser kann den formatierten Brief nicht kopieren. Nutze „Outlook-Entwurf laden“.';}
    });
  }
  if(versuch<6&&['wartet','sendet'].includes(p.stand)){
    const knopf=M.querySelector('[data-stand]');
    async function pruefe(){
      if(!knopf.isConnected||M.closest('#overlay')&&!M.closest('#overlay').classList.contains('open'))return;
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});if(knopf.isConnected&&M.contains(knopf)){if(neu.stand!==p.stand||neu.pruefen!==p.pruefen)fiAbsageStand(x,neu);else if(++versuch<6)setTimeout(pruefe,3000);}}catch{}
    }
    setTimeout(pruefe,2400);
  }
}

/* =====================================================================
   Beta 0.99.223 · Kostenlos im Fit-Inn trainieren (299_fitinn_teilnahme.sql)
   Albert, 09.12.2026: „Die Spieler kriegen eine Push-Nachricht, unterschreiben es einmal, dann kriegen wir von allen, die sich anmelden
   wollen, eine Push, wo wir gegenzeichnen können. Dann geht an das Fit-Inn eine E-Mail, wo die es gegenzeichnen können, so wie bei den
   Partnern. Dann werden die Spieler automatisch eingetragen. Das Fit-Inn braucht Name, Anschrift, Geburtsdatum in der E-Mail.
   Es muss dann erst einen Termin zur Ersteinweisung geben. Dafür soll sich der Spieler beim Fit-Inn melden.“
   - Spieler der Ersten und Zweiten: Karte #fiHome auf der Startseite, Anmeldung mit Text, Angaben und Unterschrift (fiAnmelden).
   - Benannte Personen (fitinn_cfg.unterzeichner): Karte #fiLeit, Gegenzeichnen (fiGegen), Übersicht mit Abmelden (fiListe).
   - Adressen: #fitinn (eigene Anmeldung), #fitinn=<id> (Gegenzeichnen). Mitteilungen mit data.typ 'fitinn' bekommen einen Knopf.
   0.99.228 (300): Anmeldung in Schritten (Leistungen, Zusatzpakete mit Bankverbindung, Gruppentermin, Unterschrift), danach Kontakt zum Fit-Inn
   mit fertiger Nachricht, Zusatzpakete jederzeit, Gruppentermin für die benannten Personen (steht oder fällt aus).
   0.99.237 (304): Schritt „Deine Zusagen“ vor der Unterschrift (Daten ans Fit-Inn, regelmäßig trainieren, ohne Zusatzpaket nicht in die Sauna),
   je Punkt eine Erklärung zum Aufklappen. Wer die Sauna abbestellt, sagt vorher zu, den Saunabereich nicht mehr zu nutzen.
   Präfix fi, FI. Text der Vereinbarung nur mit textContent.
   ===================================================================== */
const FI = { d: null, am: 0, l: null };
const fiE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
const fiTag = d => { const m=/^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(String(d||''));return m?m[3]+'.'+m[2]+'.'+m[1]:''; };
const fiSb = () => (typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
function fiJugend(){
 return (typeof SVU!=='undefined'&&!!SVU?.jugend_spieler)||(typeof jkIstKind==='function'&&jkIstKind());
}
async function fiLaden(neu){
  const sb=fiSb(),owner=typeof SVU!=='undefined'&&SVU?.id;
  if(fiJugend()){
    Object.assign(FI,{owner:null,d:null,p:null,l:null,am:0,job:null});
    return null;
  }
  if(!sb||!owner)return null;
  if(FI.owner!==owner)Object.assign(FI,{owner,d:null,p:null,l:null,am:0});
  if(!neu&&FI.d&&Date.now()-FI.am<60000)return FI.d;
  const job=FI.job={};
  const valid=()=>FI.job===job&&FI.owner===owner&&SVU?.id===owner&&!fiJugend();
  let d=null,p=null;
  try{const r=await sb.rpc('fitinn_stand');if(!r.error)d=r.data}catch{}
  if(!valid())return null;
  try{const r=await sb.rpc('fitinn_plan');if(!r.error)p=r.data}catch{}
  if(!valid())return null;
  Object.assign(FI,{d,p,am:Date.now()});
  return FI.d;
}
const FI_STAND = {
  spieler: ['Unterschrieben', 'Jetzt zeichnet die Fußballabteilung gegen. Danach findest du hier Telefon und Mail fürs Fit-Inn.'],
  verein: ['Termin zur Einweisung ausmachen', 'Der Verein hat unterschrieben. Melde dich beim Fit-Inn für deine Einweisung, danach zeichnet das Fit-Inn gegen und es geht los.'],
  aktiv: ['Du bist dabei', 'Alle haben unterschrieben, du kannst trainieren. Denk an dein Handtuch und deine Trinkflasche.'],
  abgelehnt: ['Nicht bestätigt', ''], beendet: ['Teilnahme beendet', ''], zurueck: ['Zurückgezogen', '']
};
const fiTerminAn = d => !!(d && d.termin && d.termin.status !== 'abgesagt');
const fiBenannt={einweisung:'Einweisung mit Trainingsplan',athletik:'Athletikkurs mit Niklas'};
const FI_SLOT={'18':'ab 18 Uhr','19':'ab 19 Uhr','20':'ab 20 Uhr','selbst':'Selbst Termin ausmachen'};
/* Mitteilungen sind Pflicht für Anmeldung und Termine (Albert, 14.12.2026). In automatischen Tests nur mit FI_PUSH_TEST. */
const fiPushPflicht=()=>!navigator.webdriver||!!window.FI_PUSH_TEST;
async function fiPushOk(){ if(!fiPushPflicht())return true; if(window.FI_PUSH_TEST)return window.FI_PUSH_TEST==='an';
  try{ return typeof svPushState==='function'&&await svPushState()==='on'; }catch(e){ return false; } }
const fiPushHtml=()=>'<div class="fi-push" data-fi-push><b>Erst Mitteilungen erlauben</b><p>Über die Mitteilungen bekommst du alles zu Einweisung, Kurs und deiner Freischaltung. Ohne sie geht es nicht weiter.</p><button type="button" class="btn" data-fi-push-an>Mitteilungen erlauben</button><p class="fi-msg" data-fi-push-msg role="status" aria-live="polite"></p></div>';
function fiPushBinden(box, fertig){
  const b=box.querySelector('[data-fi-push-an]'), m=box.querySelector('[data-fi-push-msg]'); if(!b)return;
  b.onclick=async()=>{ b.disabled=true; m.textContent='Wird eingeschaltet …';
    try{ if(!window.FI_PUSH_TEST&&typeof svPushOn==='function')await svPushOn(true); }catch(e){ m.textContent=(e&&e.message)||''; }
    if(await fiPushOk()){ m.textContent='Mitteilungen sind an.'; fertig(); return; }
    b.disabled=false; b.textContent='Noch einmal versuchen';
    m.textContent='Die Mitteilungen sind noch nicht an. Tippe im Fenster deines Handys auf „Erlauben“. Am iPhone geht das nur in der App vom Startbildschirm.'; };
}
const fiTerminZeit=iso=>new Date(iso).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const fiVersand=d=>d.versand_ok?'Deine Anmeldedaten wurden an das Fit-Inn geschickt.':'Der Versand deiner Anmeldedaten an das Fit-Inn ist noch offen.';
function fiOffeneAntworten(wahl){
  return Object.values(wahl || {}).filter(e => e && ('fehlt' in e ? e.fehlt : e.offen && e.dabei == null)).length;
}
function fiKalender(e,jetzt=Date.now()){
 const start=Date.parse(e?.beginn);
 if(!e?.offen||e.status==='abgesagt'||e.stand!=='platz'||e.dabei!==true||!e.verstanden||!(start>jetzt))return null;
 const zeit=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const stamp=zeit(start),minuten=start-jetzt>3600000?60:start-jetzt>900000?15:0,alarm=minuten>0;
 const titel='Athletiktraining im Fit-Inn';
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SVBSC//Fit-Inn//DE','BEGIN:VEVENT',
 'UID:athletik-'+stamp+'@sv-moerlenbach.de','DTSTAMP:'+zeit(jetzt),'DTSTART:'+stamp,
 'CLASS:PRIVATE','SUMMARY:'+titel,'LOCATION:Fit-Inn',...(alarm?['BEGIN:VALARM','ACTION:DISPLAY',minuten===60?'TRIGGER:-PT1H':'TRIGGER:-PT15M',minuten===60?'DESCRIPTION:Athletiktraining in einer Stunde':'DESCRIPTION:Athletiktraining in 15 Minuten','END:VALARM']:[]),
 'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:titel,location:'Fit-Inn',dates:stamp+'/'+stamp});
 return {ics,google,alarm,minuten};
}
function fiKalenderLinks(e){
 const k=fiKalender(e);if(!k)return '';
 const zeit=k.minuten===60?'1 Stunde':'15 Minuten';
 return '<div class="fi-kalender"><b>In Kalender eintragen</b><div class="btnrow"><button type="button" class="btn" data-fi-ics>Kalenderdatei</button><a class="btn ghost" rel="noopener noreferrer" target="_blank" href="'+fiE(k.google)+'">Google Kalender</a></div><small>'+(k.alarm?'Die Datei erinnert '+zeit+' vorher. Bei Google bitte „'+zeit+' vorher“ auswählen.':'Noch höchstens 15 Minuten. Die Datei enthält keinen Alarm.')+' Änderungen bitte selbst im Kalender anpassen.</small></div>';
}
function fiAntwortText(e,art){
  if(!e)return 'Antwort offen';
  if(e.status==='abgesagt')return 'Termin abgesagt';
  if(art==='einweisung'&&e.slot&&e.slot!=='selbst'&&e.stand!=='warteliste')return 'Du kommst '+FI_SLOT[e.slot]+'.';
  if(art==='einweisung'&&e.slot==='selbst')return 'Du machst selbst einen Termin aus.';
  if(art==='athletik'&&e.dabei&&!e.verstanden&&e.stand!=='warteliste')return 'Bitte bestätige die Uhrzeit.';
  if(e.stand==='platz')return 'Du hast einen Platz.';
  if(e.stand==='warteliste')return 'Warteliste · Platz '+(e.rang-e.plaetze);
  if(e.stand==='nein')return art==='einweisung'?'Einzeltermin vereinbaren':'Abgesagt';
  return e.offen?'Antwort offen':'Anmeldung geschlossen';
}
function fiTerminstandLeitung(x){
  if(!['spieler','verein','aktiv'].includes(x.status))return '';
  const zeilen=Object.entries(fiBenannt).map(([art,name])=>{
    const e=x.terminwahl?.[art];
    if(!e)return '';
    let antwort=fiAntwortText(e,art);
    if(e.status!=='abgesagt'){
      if(art==='einweisung'&&e.slot)antwort=FI_SLOT[e.slot]+(e.stand==='warteliste'?' (Warteliste)':'');
      else if(art==='athletik'&&e.dabei&&!e.verstanden)antwort='Zugesagt, Uhrzeit noch nicht bestätigt';
      else if(e.stand==='platz')antwort='Verbindlich zugesagt';
      else if(e.stand==='nein')antwort=art==='einweisung'?'Einzeltermin gewählt':'Teilnahme abgesagt';
      else if(e.stand==='offen')antwort='Keine Rückmeldung';
    }
    return '<div><dt>'+fiE(name)+'<br><small>'+fiE(fiTerminZeit(e.beginn))+' Uhr</small></dt><dd>'+fiE(antwort)+'</dd></div>';
  }).join('');
  return zeilen?'<section aria-label="Terminantworten"><h3>Terminantworten</h3><dl class="fi-dl">'+zeilen+'</dl></section>':'';
}
const fiWahlGesehen=new Set();
let fiWahlTimer;
function fiUmfrage(d,kopf){
  if(document.querySelector('.i1-blatt.auf')&&typeof i1Zu==='function')i1Zu();
  const st=d.teilnahme?.status, mit=(d.mitbringen||[]).length?d.mitbringen.join(' und '):'Handtuch und Trinkflasche';
  const titel=kopf||(st==='spieler'?'Wähle deine Termine':'Dein Verein hat zugestimmt.');
  const vorab=st==='spieler'?'Der Verein zeichnet deine Anmeldung noch gegen. Deine Termine wählst du schon jetzt.':fiVersand(d);
  const M=svModal('<div class="fi-blatt" data-fi-wahl><p class="fi-auge">Fit-Inn</p><h2>'+fiE(titel)+'</h2><p>'+fiE(vorab)+'</p><div data-fi-pushbox></div><div data-fi-antworten></div>'+
    '<p class="fi-mit"><b>Mitbringen</b><span>'+fiE(mit)+'. Getränke im Fit-Inn sind für dich kostenlos.</span></p>'+
    '<p data-fi-fehlt></p><p role="status" aria-live="polite" data-fi-feedback></p><button class="btn ghost" type="button" data-fi-schluss>Schließen</button></div>');
  const box=M.querySelector('[data-fi-antworten]'), feedback=M.querySelector('[data-fi-feedback]'), pbox=M.querySelector('[data-fi-pushbox]');
  const dialog=box.closest('[data-fi-wahl]'),owner=typeof SVU!=='undefined'&&SVU?.id;
  const aktuell=()=>dialog.isConnected&&(!owner||owner===SVU?.id);
  let daten=d.terminwahl||{}, pushAn=!fiPushPflicht();
  function zeichnen(fokus){
    if(!aktuell())return;
    if(!pushAn){ box.innerHTML=''; M.querySelector('[data-fi-fehlt]').textContent=''; return; }
    box.innerHTML=Object.entries(fiBenannt).sort(([a],[b])=>Number(!!daten[b]?.offen)-Number(!!daten[a]?.offen)).map(([art,name])=>{
      const e=daten[art];if(!e)return '';
      if(!e.offen)return '<details class="fi-vergangen"><summary>'+fiE(name)+' · '+(e.status==='abgesagt'?'abgesagt':'geschlossen')+'</summary><p>'+fiE(fiTerminZeit(e.beginn))+' Uhr · '+fiE(fiAntwortText(e,art))+'</p></details>';
      const zu='';
      if(art==='einweisung'){
        const knoepfe=Object.entries(FI_SLOT).map(([k,txt])=>{const an=e.slot===k;
          return '<button type="button" class="btn '+(an?'':'ghost')+'" data-fi-slot="'+k+'" aria-pressed="'+an+'"'+zu+'>'+fiE(txt)+'</button>';}).join('');
        return '<fieldset class="fi-termin"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' bis 21 Uhr · die Trainer machen mit dir deinen Trainingsplan</span>'+
          '<small><b>Nur mit Einweisung wirst du im Fit-Inn freigeschaltet.</b> Wann kommst du?</small><small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow fi-slots">'+knoepfe+'</div></fieldset>';
      }
      const ja=e.dabei===true, nein=e.dabei===false, offenVerst=ja&&!e.verstanden;
      const wartet=ja&&e.stand==='warteliste';
      return '<fieldset class="fi-termin'+(offenVerst?' fi-achtung':'')+'"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' Uhr · nur der Kurs, keine Einweisung</span>'+
        (offenVerst?(wartet?'<small>'+fiE(fiAntwortText(e,art))+'</small>':'')+'<small><b>Der Kurs ist am '+fiE(new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'})+' um '+new Date(e.beginn).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}))+' Uhr.</b> Bitte bestätige, dass du das so verstanden hast.</small><div class="btnrow"><button type="button" class="btn" data-fi-wert="athletik:0"'+zu+'>Verstanden</button><button type="button" class="btn ghost" data-fi-wert="athletik:1"'+zu+'>Ich komme doch nicht</button></div>'
          :'<small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow"><button type="button" class="btn fi-ja'+(ja?' fi-an':'')+'" data-fi-wert="athletik:0" aria-pressed="'+ja+'"'+zu+'>'+(wartet?'Auf Warteliste':'Ich bin dabei')+'</button><button type="button" class="btn ghost fi-nein'+(nein?' fi-an':'')+'" data-fi-wert="athletik:1" aria-pressed="'+nein+'"'+zu+'>'+(wartet?'Austragen':'Ich komme nicht')+'</button></div>')+
        fiKalenderLinks(e)+'</fieldset>';
    }).join('');
    const fehlt=fiOffeneAntworten(daten);
    M.querySelector('[data-fi-fehlt]').textContent=fehlt===2?'Für Einweisung und Athletikkurs fehlt deine Antwort.':fehlt===1?'Ein Punkt fehlt noch.':'';
    M.querySelector('[data-fi-schluss]').textContent=fehlt?'Später antworten':'Fertig';
    if(fokus)box.querySelector('[data-fi-slot="'+fokus+'"],[data-fi-wert="'+fokus+'"]')?.focus();
  }
  async function senden(art,dabei,slot,fokus){
    if(!aktuell())return;
    box.querySelectorAll('button').forEach(x=>x.disabled=true); feedback.textContent='Wird gespeichert …';
    try{const {data,error}=await fiSb().rpc('fitinn_termin_antwort',{p_art:art,p_dabei:dabei,p_slot:slot||null});if(error)throw error;
      if(!aktuell())return;
      if(data?.[art]?.dabei!==dabei||(slot&&data[art].slot!==slot))throw Error('Bitte prüfe deine Auswahl erneut.');
      daten=data;FI.am=0;feedback.textContent='Gespeichert. '+fiAntwortText(daten[art],art);}
    catch(e){if(!aktuell())return;feedback.textContent='Antwort nicht bestätigt. Bitte versuche es erneut.';}
    zeichnen(fokus);
  }
  box.onclick=ev=>{
    if(ev.target.closest('[data-fi-ics]')){
      const k=aktuell()&&fiKalender(daten.athletik);if(!k)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([k.ics],{type:'text/calendar;charset=utf-8'}));
      link.download='Fit-Inn-Athletik.ics';document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);return;
    }
    const s=ev.target.closest('[data-fi-slot]'); if(s&&!s.disabled)return senden('einweisung',s.dataset.fiSlot!=='selbst',s.dataset.fiSlot,s.dataset.fiSlot);
    const b=ev.target.closest('[data-fi-wert]'); if(!b||b.disabled)return;
    const [art,i]=b.dataset.fiWert.split(':'); senden(art,i==='0',null,b.dataset.fiWert);
  };
  zeichnen();
  if(!pushAn){ pbox.innerHTML='<p class="note">Einen Moment …</p>';
    fiPushOk().then(ok=>{ if(!aktuell())return; if(ok){ pushAn=true; pbox.innerHTML=''; zeichnen(); return; }
      pbox.innerHTML=fiPushHtml(); fiPushBinden(pbox,()=>{ pushAn=true; pbox.innerHTML=''; zeichnen(); }); }); }
  M.querySelector('[data-fi-schluss]').onclick=()=>{closeOverlay();fiKarten(true);};
}
function fiUmfrageAnstossen(d){
  clearTimeout(fiWahlTimer);
  const t=d.teilnahme,w=d.terminwahl;
  if(!t||!fiOffeneAntworten(w))return;
  const key=t.id+':'+d.versand_ok, ende=Date.now()+120000;
  function zeigen(){
    if(fiWahlGesehen.has(key)||FI.d!==d||document.visibilityState!=='visible'||!document.querySelector('#panel-home.active'))return;
    if(!document.querySelector('#gate.done')||document.querySelector('#overlay.open, #gw, #w94, .i1-blatt.auf')){
      if(Date.now()<ende)fiWahlTimer=setTimeout(zeigen,900);
      return;
    }
    fiWahlGesehen.add(key);fiUmfrage(d);
  }
  fiWahlTimer=setTimeout(zeigen,650);
}
function fiKarteSpieler(home, d){
  let k = document.getElementById('fiHome'); const t = d && d.teilnahme;
  const wahl=d?.terminwahl&&Object.values(d.terminwahl).some(e=>e.offen)&&t&&['spieler','verein','aktiv'].includes(t.status);
  const zeigen = d && d.offen && d.darf && (wahl || !t || ['spieler', 'verein'].includes(t.status) || (t.status === 'aktiv' && (fiPlanDa() || Date.now() - new Date(t.fitinn_am || 0) < 21 * 864e5))
    || (['abgelehnt', 'zurueck'].includes(t.status) && Date.now() - new Date(t.spieler_am || 0) < 7 * 864e5));
  if(!zeigen){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiHome'; k.className = 'card fi-karte'; k.setAttribute('aria-label', 'Fit-Inn'); home.appendChild(k); }
  const st = t && FI_STAND[t.status];
  const grp = t && !d.wahl_im_verein && t.gruppe && fiTerminAn(d) && ['spieler', 'verein'].includes(t.status);
  const html = !t || ['zurueck'].includes(t.status)
    ? `<div class="fi-kopf"><span class="fi-tag">Gesundheitspartner</span><h3>Kostenlos im Fit-Inn trainieren</h3></div>
       <p>Geräte, Kurse und Getränke im Fit-Inn, den Beitrag zahlt der Verein. Hol dir deine Mitgliedschaft, einmal unterschreiben, fertig.</p>
       ${fiTerminAn(d) ? `<p class="fi-hl">Erster Termin: ${fiE(d.termin.kurz || '')}</p>` : ''}
       <div class="btnrow"><button type="button" class="btn" data-fi-an>Jetzt anmelden</button></div>`
    : `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${fiE(grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h3></div>
       ${grp ? `<p class="fi-hl">${fiE(d.termin.kurz || '')}</p>` : st[1] ? `<p>${fiE(st[1])}</p>` : ''}${t.status === 'abgelehnt' && t.grund ? `<p>${fiE(t.grund)}</p>` : ''}
       ${t.status === 'aktiv' && fiPlanDa() ? fiPlanKurz() : fiSchritte(t.status)}<div class="btnrow">${t.status === 'aktiv' && fiPlanDa() ? '<button type="button" class="btn" data-fi-plan>Trainingsplan</button>' : ''}<button type="button" class="btn${t.status === 'verein' && !grp ? '' : ' ghost'}" data-fi-st>${t.status === 'verein' && !grp ? 'Termin ausmachen' : 'Details'}</button></div>`;
  const fehlt=fiOffeneAntworten(d?.terminwahl);
  const einweisung=d?.terminwahl?.einweisung?.fehlt;
  const beginn=d?.terminwahl?.[einweisung?'einweisung':'athletik']?.beginn;
  const letzter=(einweisung?'die Einweisung':'den Athletikkurs')+(beginn?' am '+new Date(beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'}):'');
  const aufforderung=fehlt===2?'Wähle deine Uhrzeit für die Einweisung und sag, ob du zum Athletikkurs kommst.':fehlt===1?'Für '+letzter+' fehlt noch deine Antwort.':'';
  const anzeige=wahl?'<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>'+(fehlt?'Deine Termine fehlen noch':t.status==='spieler'?'Deine Termine stehen':'Dein Verein hat zugestimmt.')+'</h3></div><p>'+fiE(aufforderung || fiVersand(d))+'</p><div class="btnrow"><button class="btn" type="button" data-fi-termine>'+(fehlt?'Jetzt antworten':'Meine Termine')+'</button>'+(t.status==='aktiv'&&fiPlanDa()?'<button class="btn ghost" type="button" data-fi-plan>Trainingsplan</button>':'')+'<button class="btn ghost" type="button" data-fi-st>Mitgliedschaft</button></div>':html;
  if(k.dataset.h !== anzeige){ k.dataset.h = anzeige; k.innerHTML = anzeige;
    const w=k.querySelector('[data-fi-termine]');if(w)w.onclick=async()=>{const aktuell=await fiLaden(true);if(aktuell?.terminwahl)fiUmfrage(aktuell);else fiStatus();};
    const a = k.querySelector('[data-fi-an]'); if(a) a.onclick = () => fiAnmelden();
    const s = k.querySelector('[data-fi-st]'); if(s) s.onclick = () => fiStatus();
    const pb = k.querySelector('[data-fi-plan]'); if(pb) pb.onclick = () => fiPlanBlatt(); }
  if(wahl)fiUmfrageAnstossen(d);
}
function fiSchritte(st){
  const n = { spieler: 1, verein: 2, aktiv: 4 }[st]; if(!n) return '';
  return `<ol class="fi-weg" aria-label="Stand">${['Du', 'Verein', 'Einweisung', 'Los'].map((x, i) => `<li class="${i < n ? 'ok' : ''}">${x}</li>`).join('')}</ol>`;
}
function fiKarteLeit(home, d){
  let k = document.getElementById('fiLeit');
  if(!(d && d.unterzeichner && d.offen)){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiLeit'; k.className = 'card fi-karte fi-leit'; k.setAttribute('aria-label', 'Fit-Inn Anmeldungen'); home.appendChild(k); }
  const n = +d.offene_gegen || 0;
  const html = `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${n ? (n === 1 ? 'Eine Anmeldung wartet auf dich' : n + ' Anmeldungen warten auf dich') : 'Anmeldungen der Spieler'}</h3></div>
    <p>${n ? 'Bitte für die Fußballabteilung gegenzeichnen. Danach geht die Anmeldung von selbst an das Fit-Inn.' : 'Wer sich angemeldet hat, wer wartet und wer schon trainiert.'}</p>
    ${d.termin && d.termin_zahl != null ? `<p class="fi-hl">${fiE(d.termin.kurz || 'Gruppentermin')}: ${+d.termin_zahl} ${+d.termin_zahl === 1 ? 'Spieler' : 'Spieler'} gemeldet${d.termin.status === 'fix' ? ', Termin steht' : d.termin.status === 'abgesagt' ? ', abgesagt' : ''}</p>` : ''}
    <div class="btnrow"><button type="button" class="btn${n ? '' : ' ghost'}" data-fi-liste>${n ? 'Gegenzeichnen' : 'Übersicht'}</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; k.querySelector('[data-fi-liste]').onclick = () => fiListe(); }
  if(!n && !(FI.l && FI.l.length) && !(d.termin && +d.termin_zahl)) { k.remove(); }
}
async function fiKarten(neu){
  if(window.SVBC?.fitinnDirekt)return;
  const home = document.getElementById('panel-home'); if(!home) return;
  const owner=SVU?.id;
  const d = await fiLaden(neu); if(owner!==SVU?.id||d!==FI.d)return;
  if(!d || !d.ok){ ['fiHome', 'fiLeit'].forEach(i => { const x = document.getElementById(i); if(x) x.remove(); }); return; }
  if(typeof fwWiederStart==='function')fwWiederStart(owner,d);
  if(d.unterzeichner && !FI.l){
    let list=[];
    try{const {data}=await fiSb().rpc('fitinn_liste');list=data?.liste||[]}catch{}
    if(owner!==SVU?.id||d!==FI.d)return;
    FI.l=list;
  }
  if(owner!==SVU?.id||d!==FI.d)return;
  fiKarteSpieler(home, d); fiKarteLeit(home, d);
  if(typeof hzOrdnen==='function')hzOrdnen();
}
function fiSicht(){ try{ for(const s of Object.keys(HZ_SICHT)){ const a = HZ_SICHT[s].a; if(Array.isArray(a)){ if(!a.includes('fiLeit')) a.unshift('fiLeit'); if(!a.includes('fiHome')) a.push('fiHome'); } } }catch(e){} }
fiSicht();
if(typeof renderHome === 'function'){ const _rh151 = renderHome; renderHome = function(){ const r = _rh151.apply(this, arguments); try{ fiKarten(false); }catch(e){} return r; }; }

/* ---------- Text der Vereinbarung (Bausteine wie 298) ---------- */
function fiText(box, text){
  const bl = (text && text.bloecke) || [];
  for(const b of bl){ const s = document.createElement('section'); s.className = 'fi-block'; const h = document.createElement('h4');
    if(b.nr){ const x = document.createElement('b'); x.textContent = b.nr + ' '; h.appendChild(x); } h.appendChild(document.createTextNode(b.titel || '')); s.appendChild(h);
    for(const a of (b.absaetze || [])){ const p = document.createElement('div'); p.className = 'fi-abs';
      if(a.n){ const n = document.createElement('span'); n.className = 'fi-n'; n.textContent = a.n; p.appendChild(n); }
      const w = document.createElement('div'); if(a.t != null){ const t = document.createElement('p'); t.textContent = (a.b ? a.b + ' ' : '') + a.t; w.appendChild(t); }
      if(a.liste){ const ul = document.createElement('ul'); for(const x of a.liste){ const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); } w.appendChild(ul); }
      p.appendChild(w); s.appendChild(p); }
    box.appendChild(s); }
}
/* ---------- Unterschriftsfeld ---------- */
function fiFeld(cv, wenn){
  const r = cv.getBoundingClientRect(), dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#0f1a44';
  const F = { leer: true, zieht: false, last: null };
  const p = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.onpointerdown = e => { F.zieht = true; F.last = p(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} cx.beginPath(); cx.arc(F.last.x, F.last.y, 1.2, 0, 7); cx.fillStyle = '#0f1a44'; cx.fill(); F.leer = false; wenn(); e.preventDefault(); };
  cv.onpointermove = e => { if(!F.zieht) return; const q = p(e); cx.beginPath(); cx.moveTo(F.last.x, F.last.y); cx.lineTo(q.x, q.y); cx.stroke(); F.last = q; e.preventDefault(); };
  cv.onpointerup = cv.onpointercancel = () => { F.zieht = false; };
  F.weg = () => { cx.clearRect(0, 0, cv.width, cv.height); F.leer = true; wenn(); };
  F.png = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0); return c.toDataURL('image/png'); };
  return F;
}
const fiFeldHtml = id => `<div class="fi-feld"><canvas id="${id}" aria-label="Feld für deine Unterschrift"></canvas><i></i><em>Hier mit dem Finger unterschreiben</em></div>`;

/* ---------- Spieler: anmelden in Schritten (0.99.228) ----------
   Albert, 09.12.2026: Vor dem Unterschreiben muss klar sein, was der Spieler bekommt (Basismitgliedschaft, Kurse, Getränke), was er mitbringt
   (Handtuch, Trinkflasche), welche Zusatzpakete es gibt (zahlt er selbst, dafür Bankverbindung) und ob er zum ersten Gruppentermin kommt. */
const fiIbanOk = v => { const x = String(v || '').replace(/\s/g, '').toUpperCase(); if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(x)) return false;
  const r = (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55)); let m = 0; for(const ch of r) m = (m * 10 + +ch) % 97; return m === 1; };
const fiBankHtml = (pre, titel) => `<div class="fi-bank" id="${pre}Bank"><h4>${fiE(titel || 'Bankverbindung für die Zusatzpakete')}</h4>
  <p class="note small">Zusatzpakete zahlst du selbst, das Fit-Inn bucht sie von deinem Konto ab. Die Bankverbindung sieht nur das Fit-Inn, nicht der Verein.</p>
  <label>Kontoinhaber<input id="${pre}Inh" maxlength="80" autocomplete="name"></label>
  <label>IBAN<input id="${pre}Iban" maxlength="42" autocomplete="off" inputmode="text" placeholder="DE00 0000 0000 0000 0000 00"></label>
  <label class="fi-hak"><input type="checkbox" id="${pre}BankZu"><span>Das Fit-Inn darf meine Zusatzpakete von diesem Konto abbuchen. Das Lastschriftmandat bekomme ich direkt vom Fit-Inn.</span></label></div>`;
const fiBankWert = (M, pre) => ({ inhaber: (M.querySelector('#' + pre + 'Inh').value || '').trim(), iban: (M.querySelector('#' + pre + 'Iban').value || '').trim(), zustimmung: M.querySelector('#' + pre + 'BankZu').checked });
const fiBankFehler = b => b.inhaber.length < 3 ? 'Bitte den Kontoinhaber eintragen.' : !fiIbanOk(b.iban) ? 'Die IBAN stimmt nicht. Bitte noch einmal prüfen.' : !b.zustimmung ? 'Bitte bestätige die Abbuchung durch das Fit-Inn.' : '';
function fiLeistHtml(d){
  const l = Array.isArray(d.leistungen) ? d.leistungen : [], m = Array.isArray(d.mitbringen) ? d.mitbringen : [];
  return `<ul class="fi-leist">${l.map(x => `<li>${fiE(x)}</li>`).join('')}</ul><p class="fi-zahlt">Das zahlt alles der Verein. Für dich kostenlos.</p>
    ${m.length ? `<div class="fi-mit"><b>Bring selbst mit</b><span>${fiE(m.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></div>` : ''}`;
}
/* ---------- Zusagen vor der Unterschrift (0.99.237, 304) ----------
   Albert, 10.12.2026: Vor der Unterschrift abhaken: Daten gehen ans Fit-Inn, regelmäßig hingehen (der Verein zahlt dafür), und wer die Sauna
   nicht gebucht hat, nutzt den Saunabereich auf keinen Fall (Tarif auf Vertrauensbasis, sonst ist die ganze Kooperation in Gefahr).
   Die Punkte und ihre Erklärungen kommen vom Server (fitinn_stand.zusagen), abgehakt wird je Punkt, geprüft wird auch am Server. */
const fiZusPunkte = (d, gebucht) => ((d && d.zusagen && d.zusagen.punkte) || []).filter(z => !z.nur_ohne || !(gebucht || []).includes(z.nur_ohne));
const fiZusHtml = (punkte, an) => `<div class="fi-zus">${punkte.map(z => `<div class="fi-zu">${z.titel ? `<div class="fi-zuk"><b>${fiE(z.titel)}</b><span class="fi-zust" aria-hidden="true"></span></div>` : ''}<label class="fi-hak"><input type="checkbox" data-fi-zu="${fiE(z.key)}"${an && an.has(z.key) ? ' checked' : ''}><span>${fiE(z.text)}</span></label>
  <details class="fi-info"><summary><i class="fi-i" aria-hidden="true">i</i><span>${fiE(z.frage || 'Mehr dazu')}</span></summary><div class="fi-infot">${(z.info || []).map(x => `<p>${fiE(x)}</p>`).join('')}</div></details></div>`).join('')}</div>`;
// Anschrift prüfen, bevor sie zum Server geht (Server verlangt „12345 Ort“). Jeder Wohnort ist erlaubt.
function fiAdresseFehler(str, plz, ort){
  if(String(str||'').trim().length < 4) return 'Bitte trag deine Straße und Hausnummer ein.';
  if(!/^\d{5}$/.test(String(plz||'').trim())) return 'Bitte trag deine Postleitzahl mit fünf Ziffern ein.';
  if(String(ort||'').trim().length < 2) return 'Bitte trag deinen Wohnort ein.';
  return '';
}
function fiKursHeute(d,now=Date.now()){
  const e=d?.terminwahl?.athletik,start=Date.parse(e?.beginn);
  return !!(d?.ok&&d.darf&&['verein','aktiv'].includes(d.teilnahme?.status)&&
    e?.stand==='platz'&&e.dabei===true&&['fix','geplant'].includes(e.status)&&
    start===Date.parse('2026-12-17T19:30:00+01:00')&&now>=start-1800000&&now<start+7200000);
}
async function fiAnmelden(neuerAntrag=false,kurs=false){
  const kursOwner=typeof SVU!=='undefined'&&SVU?.id;
  const d = await fiLaden(true);
  if(!d || !d.ok) return;
  if(d.teilnahme?.status==='abgelehnt'&&!neuerAntrag)return fiAbsageLesen(d);
  if(!d.offen) return svModal(`<h2>Fit-Inn</h2><p class="note">Die Anmeldung ist noch nicht offen. Du bekommst Bescheid, sobald es losgeht.</p>`);
  if(!d.darf) return svModal(`<h2>Fit-Inn</h2><p class="note">Teilnehmen können die Spieler der Ersten und Zweiten. Dein Konto ist keinem Spieler zugeordnet. Bitte melde dich bei der Abteilung.</p>`);
  if(d.teilnahme && ['spieler', 'verein', 'aktiv'].includes(d.teilnahme.status)){
    if(kurs&&kursOwner&&kursOwner===SVU?.id&&FI.d===d&&!fiJugend()&&fiKursHeute(d)&&typeof fwKursDirekt==='function'&&fwKursDirekt(kursOwner,d))return;
    if(kurs&&d.terminwahl?.athletik)return fiUmfrage(d,'Deine Termine');
    return fiStatus();
  }
  const v = d.vorschlag || {}, pk = Array.isArray(d.pakete) ? d.pakete : [], tm = !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const zus = fiZusPunkte(d, []), zuOk = new Set();
  const schritte = ['leist'].concat(fiPushPflicht() ? ['push'] : [], pk.length ? ['pakete'] : [], tm ? ['termin'] : [], zus.length ? ['zusagen'] : [], ['unterschrift']);
  const NAMEN = { push: 'Mitteilungen', leist: 'Das bekommst du', pakete: 'Zusatzpakete', termin: 'Erster Termin', zusagen: 'Zusagen', unterschrift: 'Unterschreiben' };
  const M = svModal(`<div class="fi-blatt fi-onb"><header class="fi-studio"><p class="fi-auge">Fit-Inn</p><h2>Deine Anmeldung</h2></header>
    <div class="fi-stand"><small role="status"></small><progress max="${schritte.length}" value="1" aria-label="Anmeldefortschritt"></progress></div>
    <ol class="fi-pfad" aria-label="Schritte">${schritte.map((x, i) => `<li data-fi-pf="${i}">${fiE(NAMEN[x])}</li>`).join('')}</ol>
    <section class="fi-schritt" data-fi-s="leist"><h3>Das bekommst du</h3>${fiLeistHtml(d)}
      <div class="fi-ablauf"><b>So läuft es</b><ol><li>Du unterschreibst hier in der App.</li><li>Die Fußballabteilung zeichnet gegen.</li><li>${d.wahl_im_verein ? 'Du wählst deine Termine in der App' : 'Du machst deinen Termin zur Einweisung beim Fit-Inn aus'}${tm ? ' oder kommst zum Gruppentermin' : ''}.</li><li>Nach der Einweisung zeichnet das Fit-Inn gegen, dann geht es los.</li></ol></div></section>
    <section class="fi-schritt" data-fi-s="push" hidden><h3>Mitteilungen erlauben</h3><div id="fiPushA"></div></section>
    ${pk.length ? `<section class="fi-schritt" data-fi-s="pakete" hidden><h3>Zusatzpakete</h3><p class="note">Freiwillig und auf deine Kosten, direkt mit dem Fit-Inn. Kannst du auch später jederzeit in der App dazubuchen.</p>
      <div class="fi-pks">${pk.map(p => `<label class="fi-pk"><input type="checkbox" data-fi-pk="${fiE(p.key)}"><span><b>${fiE(p.titel)}</b><em>${fiE(p.preis || '')}</em><small>${fiE(p.text || '')}</small></span></label>`).join('')}</div>
      <div id="fiBankWrap" hidden>${fiBankHtml('fiA')}</div></section>` : ''}
    ${tm ? `<section class="fi-schritt" data-fi-s="termin" hidden><h3>Dein erster Termin</h3>
      <div class="fi-termin"><b>${fiE(tm.titel || 'Einweisung in der Gruppe')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}</div>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="1"><span><b>Ja, ich bin dabei</b><small>Einweisung zusammen mit den anderen, danach direkt der erste Kurs.</small></span></label>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="0"><span><b>Nein, ich mache selbst einen Termin aus</b><small>Telefon, Mail und eine fertige Nachricht bekommst du nach der Unterschrift vom Verein.</small></span></label>
      <p class="note small">${tm.status === 'fix' ? 'Der Termin steht.' : 'Der Gruppentermin findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</p></section>` : ''}
    ${zus.length ? `<section class="fi-schritt" data-fi-s="zusagen" hidden><h3>Deine Zusagen</h3>
      <p class="note">Der Verein zahlt dein Training. Dafür sind diese Punkte verbindlich. Bitte lies die Hinweise und hake jeden Punkt an, erst dann geht es zur Unterschrift.</p>
      <div id="fiZusBox"></div></section>` : ''}
    <section class="fi-schritt" data-fi-s="unterschrift" hidden><h3>Angaben und Unterschrift</h3>
      <details class="fi-doc"><summary>${fiE(d.titel || 'Teilnahmevereinbarung')} lesen</summary><div id="fiText" class="fi-text"></div></details>
      <div class="fi-form">
      <div class="fi-zwei"><label>Vorname<input id="fiVor" maxlength="60" autocomplete="given-name" value="${fiE(v.vorname || '')}"></label><label>Nachname<input id="fiNach" maxlength="60" autocomplete="family-name" value="${fiE(v.nachname || '')}"></label></div>
      <label>Geburtsdatum<input id="fiGeb" type="date" value="${fiE(v.geburtsdatum || '')}"></label>
      <label>Straße und Hausnummer<input id="fiStr" maxlength="100" autocomplete="street-address"></label>
      <div class="fi-plzort"><label>PLZ<input id="fiPlz" maxlength="5" inputmode="numeric" autocomplete="postal-code"></label><label>Wohnort<input id="fiWohnort" maxlength="70" autocomplete="address-level2" autocapitalize="words"></label></div>
      <div class="fi-zwei"><label>Handy<input id="fiMob" type="tel" maxlength="40" autocomplete="tel"></label><label>E-Mail<input id="fiMail" type="email" maxlength="120" autocomplete="email" value="${fiE(v.email || '')}"></label></div>
      <p class="note small">${v.mannschaft === 'f' ? 'Dabei als ' + fiE(v.funktion || 'Seniorenleitung') : 'Mannschaft: ' + (v.mannschaft === '2' ? '2. Mannschaft' : '1. Mannschaft')}. Deine Angaben gehen nur an die Fußballabteilung und an das Fit-Inn.</p>
      <div id="fiWahl" class="fi-wahlzeile"></div>
      <label>Ort der Unterschrift<input id="fiOrt" maxlength="80" value="Mörlenbach"></label>
      <label class="fi-hak"><input type="checkbox" id="fiZu"><span>Ich habe die Teilnahmevereinbarung gelesen und schließe sie so ab.</span></label>
      ${fiFeldHtml('fiC')}
      <div class="btnrow"><button type="button" class="btn ghost" id="fiWeg">Löschen</button><button type="button" class="btn" id="fiLos" disabled>Unterschreiben und anmelden</button></div></div></section>
    <p class="fi-msg" id="fiMsg" role="alert"></p>
    <div class="btnrow fi-nav"><button type="button" class="btn ghost" id="fiZur" hidden>Zurück</button><button type="button" class="btn" id="fiWeiter">Weiter</button></div></div>`);
  fiText(M.querySelector('#fiText'), d.text);
  let F = null, i = 0, pushOk = !fiPushPflicht(); const msg = t => { M.querySelector('#fiMsg').textContent = t || ''; };
  const gewaehlt = () => [...M.querySelectorAll('[data-fi-pk]:checked')].map(x => x.dataset.fiPk);
  const gruppe = () => { const r = M.querySelector('input[name=fiGr]:checked'); return r ? r.value === '1' : null; };
  const pruefen = () => { M.querySelector('#fiLos').disabled = !F || F.leer || !M.querySelector('#fiZu').checked; };
  M.querySelectorAll('[data-fi-pk]').forEach(x => x.onchange = () => { M.querySelector('#fiBankWrap').hidden = !gewaehlt().length; });
  const zusJetzt = () => fiZusPunkte(d, gewaehlt());
  const zusZeigen = () => { const box = M.querySelector('#fiZusBox'); if(!box) return; const pu = zusJetzt(); for(const k of [...zuOk]) if(!pu.some(z => z.key === k)) zuOk.delete(k);
    box.innerHTML = fiZusHtml(pu, zuOk); box.querySelectorAll('[data-fi-zu]').forEach(x => x.onchange = () => { x.checked ? zuOk.add(x.dataset.fiZu) : zuOk.delete(x.dataset.fiZu); msg(''); }); };
  const fehler = s => { if(s === 'push' && !pushOk) return 'Bitte erlaube zuerst die Mitteilungen.'; if(s === 'pakete' && gewaehlt().length) return fiBankFehler(fiBankWert(M, 'fiA')); if(s === 'termin' && gruppe() === null) return 'Bitte wähle, ob du beim Gruppentermin dabei bist.';
    if(s === 'zusagen' && zusJetzt().some(z => !zuOk.has(z.key))) return 'Bitte bestätige alle Punkte. Was dahinter steckt, steht jeweils unter dem Punkt.'; return ''; };
  const zeige = n => { i = n;
    M.querySelector('.fi-stand small').textContent='Schritt '+(i+1)+' von '+schritte.length;
    M.querySelector('.fi-stand progress').value=i+1;
    M.querySelector('.fi-studio').hidden=i!==0;
    M.querySelectorAll('[data-fi-s]').forEach(x => x.hidden = x.dataset.fiS !== schritte[i]);
    M.querySelectorAll('[data-fi-pf]').forEach(x => { const k = +x.dataset.fiPf; x.className = k < i ? 'ok' : k === i ? 'an' : ''; });
    M.querySelector('#fiZur').hidden = i === 0; M.querySelector('#fiWeiter').hidden = schritte[i] === 'unterschrift'; msg('');
    if(schritte[i] === 'zusagen') zusZeigen();
    if(schritte[i] === 'push'){ const pb = M.querySelector('#fiPushA'); if(pushOk){ pb.innerHTML = '<p class="fi-hl">Mitteilungen sind an.</p>'; }
      else { pb.innerHTML = '<p class="note">Einen Moment …</p>'; fiPushOk().then(ok => { if(ok){ pushOk = true; pb.innerHTML = '<p class="fi-hl">Mitteilungen sind an.</p>'; return; }
        pb.innerHTML = fiPushHtml(); fiPushBinden(pb, () => { pushOk = true; pb.innerHTML = '<p class="fi-hl">Mitteilungen sind an. Weiter geht es.</p>'; msg(''); }); }); } }
    if(schritte[i] === 'unterschrift'){
      const w = gewaehlt().map(k => (pk.find(p => p.key === k) || {}).titel).filter(Boolean), g = gruppe();
      M.querySelector('#fiWahl').innerHTML = `<span>Zusatzpakete: <b>${fiE(w.length ? w.join(', ') + ' (zahlst du selbst)' : 'keine')}</b></span>${tm ? `<span>Gruppentermin: <b>${g ? 'dabei' : 'nein, eigener Termin'}</b></span>` : ''}${zus.length ? `<span>Zusagen: <b>${zusJetzt().length} bestätigt</b></span>` : ''}`;
      if(!F){ F = fiFeld(M.querySelector('#fiC'), pruefen); M.querySelector('#fiWeg').onclick = () => F.weg(); }
    }
    try{ M.scrollTop = 0; M.querySelector('.fi-pfad').scrollIntoView({ block: 'nearest' }); const pf = M.querySelector('.fi-pfad'), an = pf.querySelector('li.an'); if(an) pf.scrollLeft = Math.max(0, an.offsetLeft - pf.offsetLeft - (pf.clientWidth - an.offsetWidth) / 2); }catch(e){} };
  M.querySelector('#fiWeiter').onclick = () => { const f = fehler(schritte[i]); if(f) return msg(f); zeige(i + 1); };
  M.querySelector('#fiZur').onclick = () => zeige(Math.max(0, i - 1));
  M.querySelector('#fiZu').onchange = pruefen;
  window.fiZuSchritt = n => zeige(n);
  zeige(0);
  M.querySelector('#fiLos').onclick = async () => {
    const b = M.querySelector('#fiLos'), w = id => (M.querySelector(id).value || '').trim();
    const af = fiAdresseFehler(w('#fiStr'), w('#fiPlz'), w('#fiWohnort')); if(af) return msg(af);
    b.disabled = true; b.textContent = 'Wird gespeichert …'; msg('');
    const pks = gewaehlt();
    try{ const { error } = await fiSb().rpc('fitinn_anmelden', { p: { vorname: w('#fiVor'), nachname: w('#fiNach'), geburtsdatum: w('#fiGeb'), strasse: w('#fiStr'), plz_ort: (w('#fiPlz') + ' ' + w('#fiWohnort')).trim(),
        mobil: w('#fiMob'), email: w('#fiMail'), ort: w('#fiOrt'), gelesen: true, fassung: d.sha, unterschrift: F.png(), pakete: pks, bank: pks.length ? fiBankWert(M, 'fiA') : null, gruppe: gruppe() === true,
        zusagen: zusJetzt().filter(z => zuOk.has(z.key)).map(z => z.key), zusagen_fassung: (d.zusagen && d.zusagen.fassung) || null } });
      if(error) throw error;
      const neu = await fiLaden(true); const g = gruppe();
      if(neu?.terminwahl && Object.values(neu.terminwahl).some(e => e.offen)){ fiUmfrage(neu, 'Danke, du bist angemeldet'); fiKarten(true); return; }
      svModal(`<div class="fi-blatt fi-danke"><h2>Danke, du bist angemeldet</h2><p>Jetzt zeichnet die Fußballabteilung gegen. ${d.wahl_im_verein ? 'Danach wählst du in der App, ob du zur Gruppeneinweisung und zum Athletiktraining kommst.' : g && tm ? 'Du bist für den Gruppentermin eingetragen: ' + fiE(tm.kurz || '') + '.' : 'Danach findest du hier Telefon, Mail und eine fertige Nachricht, um deinen Termin zur Einweisung auszumachen.'}</p>${fiSchritte('spieler')}
        ${(d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}.</span></p>` : ''}</div>`);
      fiKarten(true);
    }catch(e){ msg((e && e.message) || 'Das hat nicht geklappt. Bitte versuch es noch einmal.'); b.textContent = 'Unterschreiben und anmelden'; pruefen(); }
  };
}

/* ---------- Kontakt zum Fit-Inn mit fertiger Nachricht ---------- */
function fiVorlage(d, t){
  const a = (t && t.angaben) || {}, vn = a.vorname || '', nm = [a.vorname, a.nachname].filter(Boolean).join(' ');
  const betreff = `Terminanfrage Einweisung: ${nm} (SV/BSC Mörlenbach)`;
  const text = `Hallo liebes Fit-Inn-Team,\n\nich bin ${nm} aus der ${a.mannschaft || 'Mannschaft'} des SV/BSC Mörlenbach. Ich habe mich über die Fußballabteilung für die Trainingsmitgliedschaft bei euch angemeldet, der Verein hat schon unterschrieben.\n\nIch würde gern einen Termin für meine Einweisung ausmachen. Am besten passt es mir:\n\n\nGeburtsdatum: ${fiTag(a.geburtsdatum)}\nHandy: ${a.mobil || ''}\n\nViele Grüße\n${vn}`;
  return { betreff, text };
}
function fiKontaktHtml(d, t){
  const mail = d.mail || '', tel = d.telefon || '', v = fiVorlage(d, t), e = encodeURIComponent;
  return `<div class="fi-kbox"><b>Termin zur Einweisung ausmachen</b>
    <div class="fi-kwege">${tel ? `<a class="btn" href="tel:${fiE(tel.replace(/[^\d+]/g, ''))}">Anrufen: ${fiE(tel)}</a>` : ''}
      ${mail ? `<a class="btn ghost" href="mailto:${fiE(mail)}?subject=${e(v.betreff)}&body=${e(v.text)}">Mail schreiben</a>
      <a class="btn ghost" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${e(mail)}&su=${e(v.betreff)}&body=${e(v.text)}">In Gmail öffnen</a>` : ''}</div>
    ${mail ? `<p class="note small">Mail an <span class="fi-kontakt">${fiE(mail)}</span>. Die Nachricht ist schon vorbereitet, trag nur noch ein, wann es dir passt.</p>` : ''}
    <details class="fi-vorlage"><summary>Nachricht ansehen und kopieren</summary><pre id="fiVorl">${fiE('Betreff: ' + v.betreff + '\n\n' + v.text)}</pre><button type="button" class="btn ghost" id="fiKopie">Text kopieren</button></details>
    ${d.kontakt ? `<p class="note small">${fiE(d.kontakt)}</p>` : ''}</div>`;
}
function fiKopieBinden(M){ const k = M.querySelector('#fiKopie'); if(!k) return; k.onclick = async () => { const txt = M.querySelector('#fiVorl').textContent;
  try{ await navigator.clipboard.writeText(txt); k.textContent = 'Kopiert'; }catch(e){ const r = document.createRange(); r.selectNodeContents(M.querySelector('#fiVorl')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); k.textContent = 'Markiert, jetzt kopieren'; } }; }
function fiPaketeHtml(d, t){
  const kat = Array.isArray(d.pakete) ? d.pakete : []; if(!kat.length) return '';
  const st = k => { const x = (t.pakete || []).filter(p => p.key === k).pop(); return x && x.status === 'gebucht'; };
  return `<div class="fi-pkbox"><b>Zusatzpakete</b><p class="note small">Zahlst du selbst direkt an das Fit-Inn. Jederzeit dazubuchen oder abbestellen, das Fit-Inn bekommt Bescheid.</p>
    ${kat.map(p => `<div class="fi-pkz"><span><b>${fiE(p.titel)}</b><small>${fiE(p.preis || '')}</small></span>${st(p.key)
      ? `<span class="fi-st fi-aktiv">gebucht</span><button type="button" class="btn ghost" data-fi-ab="${fiE(p.key)}">Abbestellen</button>`
      : `<button type="button" class="btn ghost" data-fi-dazu="${fiE(p.key)}">Dazubuchen</button>`}</div>`).join('')}
    ${t.bank ? `<p class="note small">Konto: ${fiE(t.bank_inhaber || '')} ${fiE(t.bank)}</p>` : ''}</div>`;
}
async function fiPaket(key, an){
  const d = await fiLaden(true), t = d && d.teilnahme; if(!t) return;
  const p = (d.pakete || []).find(x => x.key === key) || { titel: key };
  if(an && !t.bank){
    const M = svModal(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} dazubuchen</h2><p>${fiE(p.preis || '')}. ${fiE(p.text || '')}</p>${fiBankHtml('fiP')}
      <p class="fi-msg" id="fiPMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiPZur">Zurück</button><button type="button" class="btn" id="fiPGo">Verbindlich dazubuchen</button></div></div>`);
    M.querySelector('#fiPZur').onclick = () => fiStatus();
    M.querySelector('#fiPGo').onclick = async () => { const bk = fiBankWert(M, 'fiP'), f = fiBankFehler(bk); if(f) return M.querySelector('#fiPMsg').textContent = f;
      try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: true, p_bank: bk }); if(error) throw error; FI.am = 0; fiStatus(); }catch(e){ M.querySelector('#fiPMsg').textContent = (e && e.message) || 'Hat nicht geklappt'; } };
    return;
  }
  try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: !!an, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
  catch(e){ svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Hat nicht geklappt')}</p>`); }
}
/* Was der Spieler zugesagt hat (zum Nachlesen) */
function fiZusStandHtml(d, t){
  const pu = (t.bestaetigt && t.bestaetigt.punkte) || {}, gebucht = (t.pakete || []).filter(p => p.status === 'gebucht').map(p => p.key);
  const L = fiZusPunkte(d, gebucht).filter(z => pu[z.key]); if(!L.length) return '';
  return `<details class="fi-doc fi-zusst"><summary>Deine Zusagen</summary><ul>${L.map(z => `<li>${fiE(z.text)}<small>bestätigt am ${fiTag(pu[z.key].am)}</small></li>`).join('')}</ul></details>`;
}
/* Zusatzpaket abbestellen, an dem eine Zusage hängt (Sauna): erst zusagen, den Bereich nicht mehr zu nutzen, dann abbestellen. */
async function fiAbMitZusage(key){
  const d = await fiLaden(true), p = ((d && d.pakete) || []).find(x => x.key === key) || { titel: key }, pu = fiZusPunkte(d, []).filter(z => z.nur_ohne === key);
  const M = svModal(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} abbestellen</h2><p>Das Fit-Inn bekommt Bescheid. Ab dann gilt für dich:</p>${fiZusHtml(pu)}
    <p class="fi-msg" id="fiXMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiXZur">Zurück</button><button type="button" class="btn" id="fiXGo">${fiE(p.titel)} abbestellen</button></div></div>`);
  M.querySelector('#fiXZur').onclick = () => fiStatus();
  M.querySelector('#fiXGo').onclick = async () => { const m = M.querySelector('#fiXMsg'), b = M.querySelector('#fiXGo');
    if(pu.some(z => !M.querySelector('[data-fi-zu="' + z.key + '"]').checked)) return m.textContent = 'Bitte bestätige den Punkt.';
    b.disabled = true;
    try{ const r = await fiSb().rpc('fitinn_bestaetigen', { p_punkte: pu.map(z => z.key), p_fassung: d.zusagen.fassung }); if(r.error) throw r.error;
      const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: false, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
    catch(e){ b.disabled = false; m.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}
async function fiStatus(){
  const d = await fiLaden(true); const t = d && d.teilnahme; if(!t) return fiAnmelden();
  if(t.status==='abgelehnt')return fiAbsageLesen(d);
  const st = FI_STAND[t.status] || ['', ''], laeuft = ['spieler', 'verein', 'aktiv'].includes(t.status), tm = !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const wahl=d.terminwahl, einweisung=wahl?.einweisung;
  const gruppenwahl=einweisung&&einweisung.status!=='abgesagt'&&einweisung.offen;
  const grp = t.gruppe && tm && ['spieler', 'verein'].includes(t.status);
  const M = svModal(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn</p><h2>${fiE(gruppenwahl && t.status==='verein' ? 'Mitgliedschaft bestätigt' : grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h2>${st[1] && !gruppenwahl && !(grp && t.status === 'verein') ? `<p>${fiE(st[1])}</p>` : ''}${fiSchritte(t.status)}
    ${grp ? `<div class="fi-termin"><b>${fiE(tm.titel || 'Gruppentermin')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}<small>${tm.status === 'fix' ? 'Der Termin steht.' : 'Findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</small>
      <button type="button" class="btn ghost" id="fiGrNein">Doch nicht, ich mache selbst einen Termin aus</button></div>`
      : tm && ['spieler', 'verein'].includes(t.status) ? `<div class="fi-termin leise"><span>Gruppentermin: ${fiE(tm.kurz || '')}</span><button type="button" class="btn ghost" id="fiGrJa">Ich komme doch zum Gruppentermin</button></div>` : ''}
    ${wahl ? '<p>'+fiE(fiVersand(d))+'</p><button class="btn" type="button" data-fi-termine>Einweisung und Athletiktraining</button>' : ''}
    ${t.status === 'verein' && !grp && (!gruppenwahl||einweisung.dabei===false) ? fiKontaktHtml(d, t) : ''}
    ${t.status === 'aktiv' ? `<p class="fi-hl">Einweisung am ${fiTag(t.einweisung_am || t.fitinn_am)}. Viel Spaß beim Training!</p>` : ''}
    ${laeuft && fiPlanDa() ? '<div class="btnrow"><button type="button" class="btn ghost" data-fi-plan>Trainingsplan ansehen</button></div>' : ''}
    ${laeuft && (d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></p>` : ''}
    ${laeuft ? fiPaketeHtml(d, t) : ''}${laeuft ? fiZusStandHtml(d, t) : ''}
    <dl class="fi-dl"><div><dt>Du</dt><dd>${fiTag(t.spieler_am)}</dd></div><div><dt>Verein</dt><dd>${t.verein_am ? fiE(t.verein_name || '') + ', ' + fiTag(t.verein_am) : 'offen'}</dd></div><div><dt>Fit-Inn</dt><dd>${t.fitinn_am ? fiTag(t.fitinn_am) : 'offen'}</dd></div></dl>
    ${t.status === 'aktiv' && d.mail ? `<p class="note small">Fragen ans Fit-Inn: ${fiE(d.telefon || '')} · <span class="fi-kontakt">${fiE(d.mail)}</span></p>` : ''}
    ${t.ende_zum ? `<p class="note">Endet zum ${fiTag(t.ende_zum)}.</p>` : ''}${t.grund && t.status !== 'beendet' ? `<p class="note">${fiE(t.grund)}</p>` : ''}
    ${t.status === 'spieler' ? `<div class="btnrow"><button type="button" class="btn ghost" id="fiZurueck">Anmeldung zurückziehen</button></div>` : ''}
    ${['abgelehnt', 'zurueck', 'beendet'].includes(t.status) && d.offen && d.darf ? `<div class="btnrow"><button type="button" class="btn" id="fiNeu">Neu anmelden</button></div>` : ''}</div>`);
  fiKopieBinden(M);
  const termine=M.querySelector('[data-fi-termine]');if(termine)termine.onclick=()=>fiUmfrage(d);
