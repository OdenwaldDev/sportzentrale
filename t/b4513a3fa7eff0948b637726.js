    <label class="svt-cb sn-cb" ${s==='ich'?'hidden':''}><input type="checkbox" id="snBleibt" ${b ? 'checked' : ''}> <span>${team ? 'Auch künftige Trainer dieser Mannschaft sehen die Notiz' : 'Bleibt beim Spieler, auch für künftige Trainer'}</span></label>
    <div class="btnrow"><button type="button" class="btn sm" id="snOk">${n ? 'Änderung speichern' : 'Notiz speichern'}</button>${n ? '<button type="button" class="btn sm ghost" id="snAb">Abbrechen</button>' : ''}</div></div>`;
}
async function snZeichnen(B, m, sid, ed){
  if(!B||!SVU?.id||SVT.team!==m) return; let d;
  const uid=SVU.id,request=B.snRequest=Symbol();
  const valid=()=>B.isConnected&&B.snRequest===request&&uid===SVU?.id&&SVT.team===m&&!window.__svbcOut;
  B.replaceChildren();
  try{ d = await svtRpc('notizen_laden', { p_m:m, p_spieler:sid || null }); }catch(e){ if(valid())B.innerHTML = '<p class="note">Notizen konnten nicht geladen werden.</p>'; return; }
  if(!valid()) return;
  const L = Array.isArray(d?.notizen)?d.notizen.filter(n=>n&&(
    n.sicht==='ich'?n.meine===true:n.sicht==='trainer'||n.sicht==='bereich'
  )):[], edN = ed ? L.find(x => x.id === ed && x.meine) : null;
  B.innerHTML = `<h4 class="svt-h4">Notizen${sid ? '' : ' zur Mannschaft'}</h4>
    ${d.schreiben || edN ? snFormHtml(m, !sid, edN) : ''}
    <div class="sn-liste">${L.map(n => snZeile(n, m, edN===n)).join('') || `<p class="note">${d.schreiben ? 'Noch keine Notizen.' : 'Für dich sind hier keine Notizen freigegeben.'}</p>`}</div>
    <p class="note sn-recht">Spieler und Eltern sehen Notizen nie. „Nur ich“ bleibt bei dir. Bitte sachlich bleiben und nichts zur Gesundheit notieren.</p>`;
  if(sid&&!ed)jqStart(B,m,sid);
  const F = B.querySelector('.sn-form');
  if(F){ let s = edN ? edN.sicht : SN.sicht;
    F.querySelectorAll('[data-sn-s]').forEach(k => k.onclick = () => {
      if(!valid()||s===k.dataset.snS)return;
      F.querySelector('#snBleibt').checked=false;
      s = k.dataset.snS; F.querySelectorAll('[data-sn-s]').forEach(x => { x.classList.toggle('on', x === k); x.setAttribute('aria-checked', x === k); });
      F.querySelector('.sn-cb').hidden=s==='ich'; F.querySelector('#snHin').textContent = s === 'bereich' ? 'Sieht das Trainerteam und die ' + snLeitungT(m) + '.' : SN_SICHT[s][1]; });
    const ab = F.querySelector('#snAb'); if(ab) ab.onclick = () => valid()&&snZeichnen(B, m, sid);
    const save=F.querySelector('#snOk');
    save.onclick = async () => { if(!valid()||save.disabled)return; const t = F.querySelector('#snText').value.trim(), bl = F.querySelector('#snBleibt').checked;
      if(!t){ kToast('Die Notiz ist leer.'); return; }
      // Sichtbarkeit und Text müssen bis zur Antwort dem gesendeten Stand entsprechen.
      const text=F.querySelector('#snText');
      const controls=[...B.querySelectorAll('.sn-form button, #snBleibt, [data-sn-ed], [data-sn-weg], [data-sn-privat]')].filter(el=>!el.disabled);
      text.readOnly=true;
      controls.forEach(el=>{el.disabled=true});
      F.setAttribute('aria-busy','true');
      try{ await svtRpc('notiz_setzen', { p:{ id:edN ? edN.id : null, stand:edN ? edN.geaendert_am||edN.am : null, mannschaft:m, spieler:sid || null, sicht:s, bleibt:s!=="ich"&&bl, text:t } });
        if(!valid())return;
        kToast('Notiz gespeichert'); snZeichnen(B, m, sid); }catch(e){ if(valid()){
          text.readOnly=false;
          controls.forEach(el=>{el.disabled=false});
          F.removeAttribute('aria-busy');
          kToast(String(e.message || e));
        } } }; }
  snPrivatAktion(B,L,valid);
  B.querySelectorAll('[data-sn-ed]').forEach(k => k.onclick = () => valid()&&snZeichnen(B, m, sid, k.dataset.snEd));
  B.querySelectorAll('[data-sn-weg]').forEach(k => k.onclick = async () => { if(!valid()||k.disabled)return; if(k.dataset.sicher !== '1'){ k.dataset.sicher = '1'; k.textContent = 'Wirklich löschen?'; return; }
    k.disabled=true;
    try{ await svtRpc('notiz_weg', { p_id:k.dataset.snWeg }); if(!valid())return; kToast('Notiz gelöscht'); snZeichnen(B, m, sid); }catch(e){ if(valid()){k.disabled=false;kToast(String(e.message || e))} } });
}
function snPrivatAktion(B,L,valid){
  B.querySelectorAll('[data-sn-privat]').forEach(k => k.onclick = async () => {
    const n=L.find(x=>x.id===k.dataset.snPrivat&&x.meine&&x.sicht!=='ich');
    if(!n||!valid()||k.disabled||!k.closest('details').open)return;
    const row=k.closest('.sn-n'),status=k.nextElementSibling;
    k.disabled=true;status.textContent='Wird gespeichert …';
    try{
      const changed=await svtRpc('notiz_setzen',{p:{id:n.id,stand:n.geaendert_am||n.am,sicht:'ich',bleibt:false,text:n.text}});
      if(!valid())return;
      if(changed?.id!==n.id||changed.sicht!=='ich'||changed.bleibt!==false||!changed.meine)throw Error();
      // Nur die betroffene Zeile ändern. Ein offener Entwurf bleibt unberührt.
      row.classList.remove('sn-'+n.sicht);row.classList.add('sn-ich');
      const [scope,sharing]=row.querySelectorAll('.sn-tag');
      scope.textContent='Nur ich';sharing.textContent='Privat';sharing.classList.remove('sn-bl');
      Object.assign(n,changed);
      k.closest('details').remove();
      (row.querySelector('[data-sn-ed]')||row).focus({preventScroll:true});
      kToast('Nur du siehst diese Notiz.');
    }catch{
      if(valid()){k.disabled=false;status.textContent='Änderung nicht bestätigt. Prüfe den aktuellen Stand der Notiz.'}
    }
  });
}
async function snKontoFreigaben(anchor){
  if(!anchor)return;
  const overlay=anchor.closest('#overlay'),uid=SVU?.id;
  const valid=()=>uid&&anchor.isConnected&&(!overlay||overlay.classList.contains('open'))&&uid===SVU?.id&&!window.__svbcOut&&!SVU.jugend_spieler;
  if(!valid())return;
  try{
    if(await svtRpc('notiz_freigaben',{p_nur_status:true})!==true||!valid())return;
  }catch{return}
  const panel=document.createElement('details');
  panel.className='editsec sn-konto';
  panel.innerHTML='<summary>Meine geteilten Notizen</summary><div></div>';
  anchor.after(panel);
  const list=panel.lastElementChild;
  let seq=0;
  panel.ontoggle=()=>{
    const version=++seq;
    list.replaceChildren();
    if(!valid()||!panel.open)return;
    const current=()=>valid()&&panel.open&&panel.isConnected&&seq===version;
    const more=document.createElement('button');
    more.type='button';more.className='btn sm';list.append(more);
    let cursor=null;
    const load=async()=>{
      if(!current()||more.disabled)return;
      more.disabled=true;more.textContent='Wird geladen …';
      try{
        const data=await svtRpc('notiz_freigaben',{p_nur_status:false,p_nach:cursor});
        if(!current())return;
        if(!Array.isArray(data)||data.some(n=>!n.meine||!['trainer','bereich'].includes(n.sicht)))throw Error();
        const batch=document.createElement('div');batch.className='sn-liste';
        const rows=data.slice(0,20);
        for(const n of rows){
          const tpl=document.createElement('template');
          tpl.innerHTML=snZeile(n,'');
          const row=tpl.content.firstElementChild;
          row.tabIndex=-1;
          row.querySelectorAll('[data-sn-ed],[data-sn-weg]').forEach(b=>b.remove());
          row.querySelector('.sn-von').prepend(n.spieler?'Spielernotiz · ':'Teamnotiz · ');
          batch.append(row);
        }
        snPrivatAktion(batch,rows,current);
        more.before(batch);
        if(!cursor&&!rows.length)batch.textContent='Du teilst gerade keine Notizen.';
        if(data.length<=20)more.remove();
        else{cursor=rows.at(-1).id;more.textContent='Weitere Notizen';more.disabled=false}
      }catch{if(current()){more.disabled=false;more.textContent='Erneut laden'}}
    };
    more.onclick=load;void load();
  };
}
function snTeamBlatt(){ const m = SVT.team; if(!m) return;
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">Notizen zur Mannschaft</h2><div class="msub">${snE((() => { try{ return svtM(m).name; }catch(e){ return m; } })())}</div></div></div><div class="sn-box" id="snTeam"><p class="note">Lade Notizen …</p></div>`);
  snZeichnen(M.querySelector('#snTeam'), m, null);
}
// Akte des Spielers: Abschnitt Notizen unter der Akte
if(typeof svtSpielerModal === 'function'){ const _sm157 = svtSpielerModal; svtSpielerModal = async function(sid){ const p = _sm157.apply(this, arguments);
    try{ const M = document.getElementById('modal'), A = M && M.querySelector('#svtAkte');
      if(A && !M.querySelector('#snBox')){ A.insertAdjacentHTML('afterend', '<div class="sn-box" id="snBox"><p class="note">Lade Notizen …</p></div>'); snZeichnen(M.querySelector('#snBox'), SVT.team, sid); } }catch(e){}
    return p; }; }
// Kader: Knopf „Notizen zur Mannschaft“
if(typeof svtBody === 'function'){ const _sb157 = svtBody; svtBody = function(){ const r = _sb157.apply(this, arguments);
    Promise.resolve(r).then(() => { try{ const P = document.getElementById('panel-teams'); if(!P || P.querySelector('#snTeamB') || !SVT.team || (SVT.view && SVT.view !== 'kader')) return;
      const z = P.querySelector('#svtB') || P; z.insertAdjacentHTML('afterbegin', `<div class="sn-kopf"><button type="button" class="btn sm ghost" id="snTeamB">Notizen zur Mannschaft</button></div>`);
      P.querySelector('#snTeamB').onclick = snTeamBlatt; jqStart(z,SVT.team,null); }catch(e){} });
    return r; }; }

const JQ_FRAGEN={
 ball:'Wie nimmt das Kind den Ball für die nächste Aktion mit?',
 blick:'Erkennt es vor der Ballannahme freie Räume und Mitspieler?',
 duell:'Wie löst es ein Eins gegen eins mit oder ohne Ball?',
 frei:'Bietet es sich nach dem Abspiel wieder an?',
 team:'Wie unterstützt es andere nach einem Ballverlust?',
 lernen:'Probiert es eine besprochene Lösung im Spiel aus?'
};
const JQ_TEXT={staerke:'Stärke mit konkreter Spielszene',rolle:'Welche Aufgabe und Position hatte der Spieler?',stimme:'Was möchtest du als Nächstes lernen? Falls offen, Gespräch einplanen.',ziel:'Ein nächster Schritt im Training',versuch:'Welche Rolle probiert ihr wann aus? Woran erkennt ihr, ob sie passt?'};
const JQ_TEMPO=Object.freeze({offen:'Nicht beobachtet',passend:'Wie vereinbart',dosiert:'Bewusst reduziert',wechselnd:'Wechselnd'});
const JQ_STUFEN={offen:'Noch nicht beobachtet',begleitet:'Mit Hinweis',selbst:'Selbstständig',druck:'Auch unter Gegnerdruck'};
async function jqStart(host,m,sid,previousView){
 if(svtM(m)?.art!=='jugend')return;
 const root=document.createElement('section');root.className='jq-profil';host.prepend(root);
 const uid=SVU.id;
 const valid=()=>root.isConnected&&SVU?.id===uid&&SVT.team===m;
 async function render(bogen){
 const d=await svtRpc('jq_profil',{p_m:m,p_s:sid,p_bogen:bogen||null});
 if(!valid())return;
 if(d?.konflikt===true)return 'konflikt';
 const q=x=>'Q'+Math.ceil(Number(x.slice(5,7))/3)+' '+x.slice(0,4);
 const title=q(d.quartal)+' · bis '+snDat(d.bis);
 if(!sid){
 if(!d.trainer)return;
 const left=Math.max(1,Math.ceil(((Date.parse(d.bis)-Date.parse(d.heute))/86400000+1)/7)||1);
 const completed=Number.isInteger(d.wochenstand)&&d.wochenstand>=0?d.wochenstand:null;
 const monday=Date.parse(d.heute)-((new Date(d.heute).getUTCDay()+6)%7)*86400000;
 const weeks=1+Math.floor((Date.parse(d.bis)-monday)/604800000);
 const target=completed===null?Math.ceil(d.offen/left):Math.ceil((d.offen+completed)/weeks);
 const week=Math.max(0,target-(completed||0));
 const rows=d.liste||[];
 const resume=previousView?.uid===uid&&previousView.m===m&&previousView.q===d.quartal;
 const deferred=new Set(resume?rows.filter(x=>previousView.deferred.has(x.id)).map(x=>x.id):[]);
 const picked=new Set(resume?rows.filter(x=>previousView.picked?.has(x.id)).map(x=>x.id):[]);
 let focus=resume?previousView.focus:'ball';
 let role=resume&&['feld','tor'].includes(previousView.role)?previousView.role:'beide';
 const topics={ball:'Erster Kontakt',blick:'Orientierung',duell:'Eins gegen eins',frei:'Anbieten',team:'Zusammenspiel',lernen:'Hinweise umsetzen'};
 const days=Math.max(1,Math.floor((Date.parse(d.bis)-Date.parse(d.heute))/86400000)+1);
 root.innerHTML='<details class="jq-plan"><summary>Entwicklung · '+d.offen+' offen · '+title+'</summary><div></div></details>';
 const plan=root.querySelector('.jq-plan'),list=root.querySelector('.jq-plan>div');
 plan.open=!!(resume&&previousView.open);
 if(d.offen>0&&completed!==null&&Number.isInteger(weeks)&&weeks>1&&weeks<=14){
  const schedule=document.createElement('details');
  schedule.className='jq-ausblick';
  const date=ms=>new Date(ms).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'});
  const periods=[];
  let remaining=d.offen;
  for(let i=0;i<weeks&&remaining>0;i++){
   const start=i?monday+i*604800000:Date.parse(d.heute);
   const end=Math.min(Date.parse(d.bis),monday+i*604800000+6*86400000);
   const count=i?Math.ceil(remaining/(weeks-i)):Math.min(remaining,week);
   remaining-=count;
   periods.push('<li><span>'+(start===end?date(start):date(start)+' bis '+date(end))+'</span><b>'+count+(count===1?' Bogen':' Bögen')+'</b></li>');
  }
  schedule.innerHTML='<summary>Bis zum Quartalsende</summary><p>So verteilen sich die offenen Bögen, wenn du diese Woche dein Ziel erreichst.</p><ol>'+periods.join('')+'</ol><small>Die Planung passt sich nach jedem ausgefüllten Bogen an. Lass dir für die Beobachtung genug Zeit.</small>';
  schedule.open=!!(resume&&previousView.schedule);list.after(schedule);
 }
 root.jqRefresh=()=>{
  if(!valid())return;
  const state={uid,m,q:d.quartal,deferred,picked,focus,role,unshared:!!plan.querySelector(".jq-unshared input")?.checked,archiveQuery:plan.querySelector(".jq-erledigt input[type=search]")?.value,archive:!!plan.querySelector(".jq-erledigt")?.open,query:search.value,more:list.querySelector('details')?.open??moreOpen,open:plan.open,schedule:!!plan.querySelector('.jq-ausblick')?.open,cue:!!plan.querySelector(".jq-fokus")?.open};
  root.remove();return jqStart(host,m,null,state);
 };
 if(d.offen){
  const cue=document.createElement('details');cue.className='jq-fokus';
  cue.innerHTML='<summary>Worauf achte ich heute?</summary><label>Schwerpunkt<select>'+
    Object.entries(topics).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+
    '</select></label><div class="jq-rollen" role="group" aria-label="Rolle wählen">'+
    '<button type="button" data-rolle="beide">Beide</button><button type="button" data-rolle="feld">Feld</button><button type="button" data-rolle="tor">Tor</button></div>'+
    '<div class="jq-szene" aria-live="polite"></div><small>Beobachte mehrere ähnliche Situationen, bevor du den Bogen ausfüllst.</small>';
  const select=cue.querySelector('select');
  const update=()=>{
   if(!valid())return;
   focus=select.value;
   const headings=role==='tor'?jqTorThemen(m):topics;
   for(const option of select.options)option.textContent=headings[option.value];
   for(const button of cue.querySelectorAll('[data-rolle]'))button.setAttribute('aria-pressed',String(button.dataset.rolle===role));
   const examples=cue.querySelector('.jq-szene');
   examples.replaceChildren();
   for(const type of role==='beide'?['feld','tor']:[role]){
    const label=type==='feld'?'Feld':'Tor';
    const prompt=document.createElement('p');
    if(role==='beide'){
     prompt.textContent=label+' · '+jqFragen(m,type)[focus];
     examples.append(prompt);continue;
    }
    const [scene,ask]=jqSzene(m,type,focus);
    const situation=document.createElement('strong'),question=document.createElement('p'),intro=document.createElement('small');
    situation.textContent=scene;prompt.textContent=jqFragen(m,type)[focus];
    intro.textContent='Frag den Spieler';question.textContent=ask;
    examples.append(situation,prompt,intro,question);
   }
  };
  for(const button of cue.querySelectorAll('[data-rolle]'))button.onclick=()=>{
   if(!valid())return;
   role=button.dataset.rolle;update();
  };
  select.value=focus;select.onchange=update;
  cue.open=!!(resume&&previousView.cue);
  list.before(cue);update();
 }
 const fold=value=>String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
 const matchesFor=(query,source=rows)=>source.filter(x=>fold(query.trim()).split(/\s+/).every(word=>fold(x.name).includes(word)));
 if(Array.isArray(d.bearbeitet)&&d.bearbeitet.length){
  const archive=document.createElement('details'),head=document.createElement('summary');
  archive.className='jq-erledigt';
  archive.open=!!(resume&&previousView.archive);
  const fields=new Map();
  const filter=document.createElement('label'),toggle=document.createElement('input'),empty=document.createElement('p');
  filter.className='jq-unshared';
  toggle.type='checkbox';toggle.checked=!!(resume&&previousView.unshared);
  filter.append(toggle,'Freigegebene ausblenden');
  empty.setAttribute('role','status');
  const find=document.createElement('input');
  find.type='search';find.className='jq-suche';find.autocomplete='off';find.maxLength=64;
  find.placeholder='Meine Bögen durchsuchen';find.setAttribute('aria-label',find.placeholder);
  if(resume&&previousView.archiveQuery&&matchesFor(previousView.archiveQuery,d.bearbeitet).length)find.value=previousView.archiveQuery;
  find.oninput=()=>{if(valid())filterRows()};
  function filterRows(){
   const query=find.value.trim(),matches=new Set(matchesFor(query,d.bearbeitet));
   let shown=0;
   for(const entry of d.bearbeitet){
    const button=fields.get(entry.id)?.parentElement;
    if(!button)continue;
    button.hidden=!matches.has(entry)||(toggle.checked&&entry.geteilt===true);
    if(!button.hidden)shown++;
   }
   empty.textContent=!query?'Alle Lernzettel sind freigegeben.':matches.size?'Die passenden Bögen sind ausgeblendet. Zeige auch freigegebene Lernzettel.':'Kein Bogen zu diesem Namen.';
   empty.hidden=shown!==0;
  }
  toggle.onchange=()=>{if(valid())filterRows()};
  function display(entry,info){
   const label=entry.geteilt===null?'Freigabe prüfen':entry.geteilt?'Lernzettel freigegeben':'Kein Lernzettel freigegeben';
   info.textContent=snDat(entry.tag)+' · '+label;
  }
  function count(){
   const pending=d.bearbeitet.filter(x=>x.geteilt===false).length;
   const unknown=d.bearbeitet.filter(x=>x.geteilt===null).length;
   head.textContent='Meine Bögen · '+d.bearbeitet.length+(pending?' · '+pending+' ohne Freigabe':'')+(unknown?' · '+unknown+' prüfen':'');
  }
  root.jqStatus=(team,id,quarter,shared)=>{
   if(!valid()||team!==m||quarter!==d.quartal||![true,false,null].includes(shared))return;
   const entry=d.bearbeitet.find(x=>x.id===id);
   if(!entry)return;
   entry.geteilt=shared;display(entry,fields.get(id));count();filterRows();
  };
  count();
  archive.append(head);
  if(d.bearbeitet.length>4||find.value)archive.append(find);
  archive.append(filter,empty);
  for(const entry of d.bearbeitet){
   const b=document.createElement('button'),name=document.createElement('strong'),info=document.createElement('small');
   b.type='button';name.textContent=entry.name;
   fields.set(entry.id,info);display(entry,info);
   b.append(name,info);
   b.onclick=()=>{if(valid()&&b.isConnected)svtSpielerModal(entry.id)};
   archive.append(b);
  }
  filterRows();list.after(archive);
 }
 const search=document.createElement('input');
 let moreOpen=!!(resume&&previousView.more);
 if(rows.length>4||rows.length>1&&resume&&previousView.query&&matchesFor(previousView.query).length){
  search.type='search';search.className='jq-suche';search.autocomplete='off';
  search.placeholder='Offene Bögen durchsuchen';search.setAttribute('aria-label',search.placeholder);
  if(resume&&previousView.query&&matchesFor(previousView.query).length)search.value=previousView.query;
  search.oninput=()=>{if(valid())show()};
  list.before(search);
 }
 function show(){
  const today=rows.filter(x=>picked.has(x.id));
  const todo=rows.filter(x=>!deferred.has(x.id)&&!picked.has(x.id));
  const later=rows.filter(x=>deferred.has(x.id));
  const row=(x,wait=false)=>'<div class="jq-person"><button type="button" data-id="'+snE(x.id)+'">'+snE(x.name)+'</button>'+
   '<button type="button" data-pick="'+snE(x.id)+'" aria-pressed="'+picked.has(x.id)+'" aria-label="'+snE(x.name)+' heute beobachten">'+(picked.has(x.id)?'Lösen':'Heute')+'</button>'+
   '<button type="button" data-move="'+snE(x.id)+'" aria-label="'+snE(x.name)+(wait?' wieder einplanen':' später beobachten')+'">'+(wait?'Zurück':'Später')+'</button></div>';
  const query=fold(search.value.trim());
  if(query){
   const matches=matchesFor(query);
   list.innerHTML='<p role="status">'+(matches.length===0?'Kein offener Bogen gefunden.':matches.length===1?'Ein offener Bogen':matches.length+' offene Bögen')+'</p>'+
    matches.map(x=>row(x,deferred.has(x.id))).join('');
   return;
  }
  const n=Math.min(Math.max(0,week-today.length),todo.length);
  list.innerHTML=!d.offen?'<p>Du hast alle Bögen für dieses Quartal ausgefüllt.</p>':
   (completed===null?'':'<p class="jq-wochenstand">Diese Woche · '+completed+' von '+target+' geplanten Bögen ausgefüllt</p>')+
   '<p role="status">'+(today.length?'Heute ausgewählt · '+today.length:!week?'Wochenziel erreicht. Die übrigen Bögen bleiben zugänglich.':n?(completed===null?(days<=7?'Bis Quartalsende beobachten · ':'In den nächsten sieben Tagen beobachten · '):'Diese Woche noch beobachten · ')+n:'Heute ist niemand mehr eingeplant.')+'</p>'+
   '<p>„Heute“ setzt Spieler nach oben. Deine Auswahl gilt nur in dieser Ansicht.</p>'+
   today.map(x=>row(x)).join('')+
   (today.length&&n?'<h4>Diese Woche noch offen · '+n+'</h4>':'')+
   todo.slice(0,n).map(x=>row(x)).join('')+
   (todo.length>n?'<details><summary>Danach · '+(todo.length-n)+'</summary>'+todo.slice(n).map(x=>row(x)).join('')+'</details>':'')+
   (later.length?'<h4>Noch beobachten · '+later.length+'</h4>'+later.map(x=>row(x,true)).join(''):'');
  const more=list.querySelector('details');
  if(more){
   more.open=moreOpen;
   more.ontoggle=()=>{if(more.isConnected)moreOpen=more.open};
  }
 }
 show();
 list.onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn||!valid())return;
  if(btn.dataset.id){svtSpielerModal(btn.dataset.id);return}
  if(btn.dataset.pick!==undefined){
   const person=rows.find(x=>String(x.id)===btn.dataset.pick);
   if(!person)return;
   deferred.delete(person.id);
   if(picked.has(person.id))picked.delete(person.id);else picked.add(person.id);
   show();
   const target=[...list.querySelectorAll('[data-pick]')].find(el=>el.dataset.pick===btn.dataset.pick);
   if(target?.closest('details'))target.closest('details').open=true;
   target?.focus();
   return;
  }
  const x=rows.find(x=>String(x.id)===btn.dataset.move);
  if(!x)return;
  picked.delete(x.id);
  if(deferred.has(x.id))deferred.delete(x.id);else deferred.add(x.id);
  show();
  const next=search.value.trim()?[...list.querySelectorAll('[data-move]')].find(el=>el.dataset.move===btn.dataset.move):list.querySelector(':scope > .jq-person [data-id]');
  next?.focus({preventScroll:true});
 };
 return;
 }
 const attendance=()=>{
  const t=d.training;
  if(!t||![t.erfasst,t.dabei].every(n=>Number.isSafeInteger(n)&&n>=0)||t.dabei>t.erfasst)return '';
  const total=Number.isSafeInteger(t.termine)&&t.termine>=t.erfasst?t.termine:null;
  const breakdown=[t.spaet,t.abwesend].every(n=>Number.isSafeInteger(n)&&n>=0)&&t.spaet<=t.dabei&&t.abwesend+t.dabei===t.erfasst;
  const missing=total===null?null:total-t.erfasst;
  const graph=total&&breakdown?'<div class="jq-anteile" aria-hidden="true">'+[t.dabei,t.abwesend,missing].map((n,i)=>n?'<i data-art="'+i+'" style="flex:'+n+'"></i>':'').join('')+'</div>':'';
  return '<section class="jq-teilnahme"><strong>Training im Quartal</strong>'+graph+'<p>'+
   (t.erfasst?t.dabei+' von '+t.erfasst+' erfassten Terminen dabei':total===0?'Keine Teamtrainings bis heute':'Noch keine Teilnahme erfasst')+'</p>'+
   (breakdown&&t.erfasst?'<small>Davon '+t.spaet+' verspätet dabei · '+t.abwesend+' abwesend</small>':'')+
   (missing?'<p>'+missing+(missing===1?' Teamtermin ohne Eintrag':' Teamtermine ohne Eintrag')+' für diesen Spieler. Das zählt nicht als Abwesenheit.</p>':'')+'</section>';
 };
 const ownRow=d.verlauf.find(x=>x.meins&&x.team===m&&x.bogen.quartal===d.quartal);
 const current=ownRow?.bogen;
 const ab=['a','b'].includes(m);
 const select=(k,t,opts)=>'<label>'+t+'<select required name="'+k+'"><option value="">Bitte auswählen</option>'+Object.entries(opts).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select></label>';
 const extra=ab?select('typ','Rolle',{feld:'Feld',tor:'Tor'})+select('kontext','Wo beobachtet?',{training:'Training',spiel:'Spiel',beides:'Training und Spiel'})+select('szenen','Grundlage',{eins:'Eine Szene',mehrere:'Mehrere Szenen'})+select('intensitaet','Wie hat der Spieler das vereinbarte Tempo umgesetzt?',JQ_TEMPO):'';
 const field=(k,label)=>'<label>'+label+(JQ_FRAGEN[k]?'<select required name="'+k+'"><option value="">Bitte auswählen</option>'+Object.entries(JQ_STUFEN).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select>':'<textarea required maxlength="300" rows="2" name="'+k+'"></textarea>')+'</label>';
 root.innerHTML='<h3>'+(m==='a'?'U19 · Verantwortung im Spiel':m==='b'?'U17 · Eigene Lösungen finden':'Entwicklung')+'</h3>'+
 attendance()+jqVergleich(d,m)+(d.trainer?'<details><summary>'+title+' · '+(current?'Bearbeiten':'Ausfüllen')+'</summary><p>Aktuelle Einschätzungen anderer Trainer siehst du erst nach deiner eigenen. Für Trainerteam und Jugendleitung, auch nach einem Teamwechsel. Keine Gesundheitsdaten. Private Notizen bleiben getrennt.</p><form autocomplete="off">'+extra+Object.entries({...jqFragen(m,current?.typ),...JQ_TEXT}).map(x=>field(...x)).join('')+'<button>Quartalsbogen speichern</button><p role="status"></p></form></details>':'')+
 d.verlauf.map(({bogen:b,von,am,team:bTeam})=>'<details><summary>'+q(b.quartal)+' · '+snE(von)+' · '+snDat(am)+'</summary>'+(b.typ?'<p>'+snE(bTeam.toUpperCase())+' · '+(b.typ==='tor'?'Tor':'Feld')+' · '+snE(({spiel:'Spiel',training:'Training',beides:'Training und Spiel'})[b.kontext]||'')+' · Tempo '+snE(JQ_TEMPO[b.intensitaet]||JQ_TEMPO.offen)+'</p>':'')+Object.entries({...JQ_TEXT,...jqFragen(bTeam,b.typ)}).map(([k,t])=>'<p><small>'+t+'</small><br>'+snE(JQ_FRAGEN[k]?JQ_STUFEN[b[k]]:b[k])+'</p>').join('')+'</details>').join('');
 jqZettel(root,m,sid,d,valid);
 const form=root.querySelector('form');if(!form)return;
 if(ab){
  const last=d.verlauf.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal<d.quartal)
   .sort((a,b)=>b.bogen.quartal.localeCompare(a.bogen.quartal))[0]?.bogen;
  if(last){
   const review=document.createElement('details'),head=document.createElement('summary');
   review.className='jq-vorhaben';
   head.textContent='Mein letzter Bogen · '+q(last.quartal);
   review.append(head);
   for(const [k,label] of [['stimme','Wunsch des Spielers'],['ziel','Trainingsziel'],['versuch','Geplanter Rollenwechsel']]){
    if(typeof last[k]!=='string'||!last[k].trim())continue;
    const line=document.createElement('p'),strong=document.createElement('strong');
    strong.textContent=label;line.append(strong,document.createElement('br'),document.createTextNode(last[k]));
    review.append(line);
   }
   if(review.childElementCount>1){
    const prompt=document.createElement('p');
    prompt.textContent=m==='a'?'Kam es zum Rollenwechsel? Falls ja, welche Entscheidung hat der Spieler selbst übernommen?':'Habt ihr die Position ausprobiert? Falls ja, wie hat sie sich für den Spieler angefühlt?';
    review.append(prompt);form.before(review);
   }
  }
 }
 const advice=document.createElement('aside');
 advice.setAttribute('aria-live','polite');
 form.elements.namedItem('versuch').parentElement.before(advice);
 const suggest=()=>{
   const value=k=>form.elements.namedItem(k).value;
   const safe=k=>['selbst','druck'].includes(value(k));
   if(ab)for(const [k,t] of Object.entries(jqFragen(m,value('typ'))))form.elements.namedItem(k).parentElement.firstChild.textContent=t;
   if(ab&&(!value('typ')||value('szenen')!=='mehrere')){
     advice.textContent='Beobachte die bisherige Rolle in mehreren Szenen. Frag den Spieler, welche Aufgabe er ausprobieren möchte.';
     return;
   }
   const hint=value('typ')==='tor'?'Ändert die Höhe der Abwehrlinie. Von wo kann der Torwart einen Rückpass sicher annehmen und weiterspielen?':safe('blick')&&safe('frei')?'Im Zentrum ausprobieren. Findet der Spieler vor dem Zuspiel eine offene Seite und danach eine Anschlussaktion?':
     safe('duell')&&safe('ball')?'Auf dem Flügel ausprobieren. Wann entscheidet sich der Spieler für ein Dribbling, wann für den Pass?':
     safe('team')&&safe('blick')?'Im Spielaufbau ausprobieren. Erkennt das Kind nach Ballgewinn eine freie Anspielstation?':
     'Zwei Rollen im kleinen Spiel tauschen. Wo bietet sich der Spieler öfter an und welche Aufgabe macht ihm Spaß?';
   advice.textContent='Idee für zwei kurze Spielrunden. '+hint+' Frag danach, was sich leichter angefühlt hat.';
 };
 if(current)for(const e of form.elements)if(e.name)e.value=current[e.name]||'';
 if(ab){
  const role=form.elements.namedItem('typ'),drafts=new Map();
  let previous=role.value;
  const fields=Array.from(form.elements).filter(el=>el.name&&el!==role);
  role.addEventListener('change',()=>{
   if(!valid()||previous===role.value)return;
   drafts.set(previous,fields.map(el=>el.value));
   previous=role.value;
   const values=drafts.get(previous);
   fields.forEach((el,i)=>{el.value=values?.[i]??''});
   form.querySelector('[role=status]').textContent='Nur die ausgewählte Rolle wird gespeichert.';
  });
 }
 form.addEventListener('change',suggest);
 suggest();
 let version=ownRow?.am??null;
 const inputs=Array.from(form.elements).filter(el=>el.name);
 const unlock=()=>{delete form.dataset.saving;inputs.forEach(el=>el.disabled=false);form.querySelector('button').disabled=false};
 form.onsubmit=async e=>{
 e.preventDefault();if(!valid())return;
 if(form.dataset.saving||!form.isConnected)return;
 const btn=form.querySelector('button');btn.disabled=true;
 try{
 form.dataset.saving='1';
 const draft=Object.fromEntries(new FormData(form));
 inputs.forEach(el=>el.disabled=true);
 const outcome=await render({...draft,quartal:d.quartal,stand:version});
 if(outcome==='konflikt'&&valid()&&form.isConnected){
  const msg=form.querySelector('[role=status]');
  msg.textContent='Du hast diesen Bogen inzwischen geändert. Vergleiche beide Fassungen, bevor du speicherst.';
  const refresh=document.createElement('button');
  refresh.type='button';refresh.textContent='Entwurf verwerfen und aktuellen Bogen laden';
  refresh.onclick=async()=>{
   if(!valid()||!form.isConnected||refresh.disabled)return;
   refresh.disabled=compare.disabled=true;panel.replaceChildren();compare.hidden=false;
   try{await render()}catch{refresh.disabled=compare.disabled=false;refresh.textContent='Erneut laden'}
  };
  const compare=document.createElement('button'),panel=document.createElement('span');
  compare.type='button';compare.textContent='Änderungen vergleichen';
  const usable=()=>valid()&&form.isConnected&&panel.isConnected;
  compare.onclick=async()=>{
   if(!usable()||compare.disabled)return;
   compare.disabled=refresh.disabled=true;panel.textContent='Wird geladen …';
   try{
    const live=await svtRpc('jq_profil',{p_m:m,p_s:sid,p_bogen:null});
    if(!usable())return;
    const matches=live?.verlauf?.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal===d.quartal);
    if(!live?.trainer||live.quartal!==d.quartal||matches?.length!==1||!Number.isFinite(Date.parse(matches[0].am)))throw Error();
    const latest=matches[0],choices=[];
    panel.replaceChildren();
    const otherRole=ab&&latest.bogen.typ!==draft.typ;
    if(otherRole)panel.textContent='Die Rollen unterscheiden sich. Vergleiche die Angaben getrennt. Du kannst den aktuellen Bogen neu laden.';
    for(const input of inputs){
     const key=input.name,value=latest.bogen[key]??'';
     if(value===draft[key]&&!otherRole)continue;
     const describe=v=>Array.from(input.options||[]).find(o=>o.value===v)?.textContent||v||'Keine Angabe';
     const field=document.createElement('span');field.className='jq-diff';
     const heading=document.createElement('strong');heading.textContent=input.parentElement.firstChild.textContent;
     field.append(heading);
     for(const [label,v] of [['Dein Entwurf',draft[key]],['Gespeichert',value]]){
      const line=document.createElement('span');line.textContent=label+' · '+describe(v);field.append(line);
     }
     if(!otherRole){
      const select=document.createElement('select');select.setAttribute('aria-label',heading.textContent);
      select.add(new Option('Auswählen',''));select.add(new Option('Entwurf behalten','draft'));select.add(new Option('Gespeicherten Wert übernehmen','latest'));
      choices.push({select,input,value});field.append(select);
     }
     panel.append(field);
    }
    compare.hidden=true;
    if(otherRole)return;
    const apply=document.createElement('button');apply.type='button';
    apply.textContent=choices.length?'Entwurf aktualisieren':'Mit aktuellem Stand weiterarbeiten';
    const update=()=>{apply.disabled=choices.some(c=>!c.select.value)};
    for(const c of choices)c.select.onchange=update;
    update();panel.append(apply);
    apply.onclick=()=>{
     if(!usable()||apply.disabled||choices.some(c=>!c.select.value))return;
     for(const c of choices)if(c.select.value==='latest')c.input.value=c.value;
     version=latest.am;unlock();suggest();
     msg.textContent='Entwurf aktualisiert. Prüfe deine Angaben und speichere den Bogen.';
     (choices[0]?.input||btn).focus();
    };
   }catch{if(usable())panel.textContent='Vergleich nicht verfügbar. Dein Entwurf bleibt erhalten.'}
   finally{compare.disabled=refresh.disabled=false}
  };
  msg.append(compare,panel,refresh);return;
 }
 if(!valid())return;
 kToast('Quartalsbogen gespeichert');
 const old=document.querySelector('#panel-teams .jq-profil:has(.jq-plan)');
 old?.jqRefresh?.();
 }catch{unlock();form.querySelector('[role=status]').textContent='Nicht gespeichert. Prüfe alle Felder, das Quartal und deine Verbindung.'}
 };
 }
 try{await render()}catch{if(valid())root.textContent='Entwicklungsbogen derzeit nicht verfügbar.'}
}

function jqFragen(m,typ){
 if(typ==='tor')return {
  ball:'Wird der Rückpass in freien Raum mitgenommen?',
  blick:'Wird vor dem Rückpass geprüft, wo Druck entsteht?',
  duell:'Wird im Eins gegen eins der Winkel rechtzeitig verkürzt?',
  frei:'Bietet sich der Torwart in einem offenen Passwinkel an?',
  team:m==='a'?'Wie wird die letzte Linie bei Ballverlust organisiert?':'Wie wird ein freier Mitspieler angesprochen?',
  lernen:'Wird die Ausgangsposition nach einem Hinweis angepasst?'};
 if(m==='a')return {
  ball:'Bereitet der erste Kontakt die nächste Aktion unter Druck vor?',
  blick:'Wird vor der Annahme eine zweite Passoption erkannt?',
  duell:'Passt die Wahl zwischen Stellen, Verzögern und Zugriff zur Absicherung?',
  frei:'Entsteht nach dem Pass ein neuer Winkel für den dritten Spieler?',
  team:'Wird nach Ballverlust abgesichert oder gemeinsam nachgesetzt?',
  lernen:'Gelingt der vereinbarte Rollenwechsel bei verändertem Gegnerdruck?'};
 if(m==='b')return {
  ball:'Führt der erste Kontakt aus dem Druck?',
  blick:'Schaut der Spieler vor dem Zuspiel in den freien Raum?',
  duell:'Erkennt er, wann er ins Dribbling gehen oder abspielen kann?',
  frei:'Zeigt er sich nach dem Abspiel wieder?',
  team:'Hilft er nach Ballverlust dem nächsten Mitspieler?',
  lernen:'Probiert er den besprochenen Lösungsweg in der nächsten Szene?'};
 return JQ_FRAGEN;
}
function jqTorThemen(m){
 return {ball:'Rückpass mitnehmen',blick:'Druck vor dem Rückpass',duell:'Winkel verkürzen',frei:'Passwinkel anbieten',
  team:m==='a'?'Abwehr organisieren':'Mitspieler ansprechen',lernen:'Position anpassen'};
}
function jqSzene(m,typ,k){
 const tor=typ==='tor',a=m==='a';
 const impulses=tor?{
  ball:['Rückpass mit einem anlaufenden Gegner',a?'Welche Anschlussoption hast du mit dem ersten Kontakt offengehalten?':'Wohin konntest du den Ball mitnehmen?'],
  blick:['Kurz bevor der Verteidiger zurückspielt',a?'Woran hast du erkannt, von welcher Seite der Druck kommt?':'Wo war der nächste Gegner, bevor der Ball kam?'],
  duell:['Ein Angreifer läuft allein auf das Tor zu',a?'Was hat für dich den Moment zum Herauskommen bestimmt?':'Wann bist du dem Angreifer entgegengegangen?'],
  frei:['Ein Mitspieler am Ball wird seitlich zugestellt',a?'Wie hast du deinen Passwinkel verändert, als der Gegner nachgerückt ist?':'Wo konnte dein Mitspieler dich gut anspielen?'],
  team:['Ballverlust vor der Abwehr',a?'Welche Lücke hast du gesehen und wie konntest du die Abwehr darauf hinweisen?':'Wem hast du etwas zugerufen und was hast du gesagt?'],
  lernen:['Eine ähnliche Szene nach einem Hinweis zur Stellung',a?'Wie hat sich deine Position zum Ball und zur letzten Linie verändert?':'Wo standest du beim zweiten Versuch?']
 }:{
  ball:['Zuspiel mit Gegner im Rücken',a?'Welche nächste Aktion war nach deinem ersten Kontakt möglich?':'Auf welcher Seite hattest du Platz?'],
  blick:['Unmittelbar vor einer Ballannahme im Mittelfeld',a?'Welche zweite Anspielstation war für dich sichtbar?':'Was hast du vor dem Zuspiel gesehen?'],
  duell:a?['Gegner dribbelt auf dich zu','Wie hat die Absicherung hinter dir deine Entscheidung beeinflusst?']:['Du hast den Ball vor einem Gegner','Was sprach für das Dribbling, was für den Pass?'],
  frei:['Direkt nach dem eigenen Pass',a?'Welchen Passweg konntest du für einen dritten Spieler öffnen?':'Wo warst du wieder anspielbar?'],
  team:['Die eigene Mannschaft verliert den Ball',a?'Woran hast du erkannt, ob du nachsetzen oder absichern solltest?':'Wem konntest du in dem Moment helfen?'],
  lernen:['Die nächste ähnliche Szene nach einer Absprache',a?'Wie hat sich deine Aufgabe verändert, als der Gegner früher angelaufen ist?':'Was hast du diesmal anders probiert?']
 };
 return impulses[k];
}
function jqVergleich(d,m){
 const own=d.verlauf.filter(x=>x.meins===true&&x.team===m&&x.bogen?.quartal<=d.quartal)
  .sort((x,y)=>y.bogen.quartal.localeCompare(x.bogen.quartal));
 const a=own[0]?.bogen;
 if(!['a','b'].includes(m)||!['tor','feld'].includes(a?.typ)||!['spiel','training','beides'].includes(a.kontext))return '';
 const same=x=>x.team===m&&x.bogen?.typ===a.typ&&x.bogen.kontext===a.kontext&&x.bogen.szenen==='mehrere';
 const b=own.find(x=>same(x)&&x.bogen.quartal<a.quartal)?.bogen;
 const names=a.typ==='tor'?jqTorThemen(m):{ball:'Erster Kontakt',blick:'Orientierung',duell:'Duell',frei:'Anbieten',team:'Zusammenspiel',lernen:'Umsetzung'};
 const keys=Object.keys(names),seen=v=>['begleitet','selbst','druck'].includes(v);
 const several=a.szenen==='mehrere';
 const compared=keys.filter(k=>several&&b&&seen(a[k])&&seen(b[k]));
 const other=a.quartal===d.quartal?d.verlauf.filter(x=>x.meins===false&&same(x)&&x.bogen.quartal===a.quartal):[];
 const different=keys.filter(k=>several&&seen(a[k])&&other.some(x=>seen(x.bogen[k])&&x.bogen[k]!==a[k]));
 const questions=jqFragen(m,a.typ);
 const context={spiel:'Spiel',training:'Training',beides:'Training und Spiel'}[a.kontext];
 const period=q=>'Q'+Math.ceil(Number(q.slice(5,7))/3)+' '+snE(q.slice(0,4));
 // The last coaching goal may be newer than the last comparable rating.
 const pending=a.quartal<d.quartal;
 const previous=own.find(x=>x.bogen.quartal<d.quartal)?.bogen;
 const question=m==='a'?'Welche Entscheidung hast du in der Szene getroffen? Was würdest du heute anders machen?':'Wann hat es zuletzt geklappt? Was hat dir dabei geholfen?';
 const unseen=d.trainer===true&&!pending?keys.filter(k=>a[k]==='offen'):[];
 // Nur vergleichbare Bögen berücksichtigen. Keine fremde Stufe vorgeben.
 const covered=k=>other.some(x=>x.meins===false&&seen(x.bogen[k]));
 const joint=unseen.some(covered)&&unseen.some(k=>!covered(k));
 if(joint)unseen.sort((l,r)=>Number(covered(l))-Number(covered(r)));
 const watch=unseen.length?'<details class="jq-beobachten"><summary>Nächste Beobachtung · '+unseen.length+' offen</summary>'+
  '<p>Such dir eine Situation aus. Beobachte sie mehrmals, bevor du den Bogen ergänzt. Ein offener Punkt sagt nichts über das Können aus.</p>'+
  unseen.map(k=>{
   const [scene,ask]=jqSzene(m,a.typ,k);
   const hint=joint&&!covered(k)?'<small>Im Trainerteam noch offen</small><br>':'';
   return '<details><summary>'+hint+snE(names[k])+'</summary><strong>'+snE(scene)+'</strong><p>'+snE(questions[k])+'</p>'+
    '<p><small>Frag den Spieler</small><br>'+snE(ask)+'</p></details>';
  }).join('')+'</details>':'';
 const roleTrial=previous?.versuch&&d.trainer===true?'<details class="jq-rolle"><summary>Positionsversuch nachbesprechen</summary>'+
  '<dl>'+[['Ausgangsrolle',previous.rolle],['Geplant in '+period(previous.quartal),previous.versuch],
   ['Lernwunsch damals',previous.stimme],['Beobachtet in '+period(d.quartal),pending?null:a.rolle],
   ['Lernwunsch heute',pending?null:a.stimme]].filter(([,v])=>v).map(([label,v])=>'<dt>'+label+'</dt><dd>'+snE(v)+'</dd>').join('')+'</dl>'+
  '<p>'+(m==='a'?'Welche Aufgabe hat dir mehr Möglichkeiten eröffnet? Beschreib eine Situation, in der du dich anders entschieden hast.':'Wo bist du leichter ins Spiel gekommen? Zeig mir eine Szene, die dir Spaß gemacht hat.')+'</p>'+
  (pending?'<small>Halte bei der Rolle fest, was ihr tatsächlich ausprobiert habt. Falls der Versuch noch offen ist, vermerke das dort.</small>':'')+'</details>':'';
 const check=previous?.ziel&&d.trainer===true?'<section class="jq-zielblick"><small>Dein Ziel aus '+period(previous.quartal)+'</small>'+
  '<strong>'+snE(previous.ziel)+'</strong>'+
  (pending?'<p>Dein Bogen für '+period(d.quartal)+' ist noch offen. Beobachte das Ziel in mehreren Szenen.</p>':
   '<p>Dein Bogen für '+period(d.quartal)+' liegt vor. Besprecht gemeinsam, was sich verändert hat.</p>')+
  '<details><summary>Frage für das Gespräch</summary><p>'+question+'</p></details>'+roleTrial+'</section>':'';
 // Only the signed-in coach's own observations in comparable settings.
 const history=own.filter(same).filter((x,i,all)=>all.findIndex(y=>y.bogen.quartal===x.bogen.quartal)===i).reverse();
 const goals=history.filter(({bogen:v})=>typeof v.ziel==='string'&&v.ziel.trim());
 const scene=v=>{
  const fields=[['Beobachtete Stärke',v.staerke],['Aufgabe und Position',v.rolle],['Lernwunsch',v.stimme]]
   .filter(([,value])=>typeof value==='string'&&value.trim());
  return fields.length?'<details class="jq-szene"><summary>Zum Gespräch</summary>'+
   fields.map(([label,value])=>'<p><b>'+label+'</b><br>'+snE(value.trim())+'</p>').join('')+'</details>':'';
 };
 const goalHistory=d.trainer===true&&goals.length>=2?'<details class="jq-ziele"><summary>Deine Ziele im Verlauf</summary>'+
  '<p>'+context+' · '+(a.typ==='tor'?'Tor':'Feld')+' · Deine Einträge aus Quartalen mit mehreren Beobachtungen.</p>'+
  '<ol>'+goals.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+snE(v.ziel.trim())+'</span>'+scene(v)+'</li>').join('')+'</ol>'+
  '<p>'+(m==='a'?'Welches Ziel setzt du inzwischen selbstständig um? Zeig mir an einer Szene, woran du das merkst.':'Was klappt jetzt leichter als früher? Erzähl mir von einem Moment, in dem es geklappt hat.')+'</p></details>':'';
 const tempoRows=history.filter(({bogen})=>['passend','dosiert','wechselnd'].includes(bogen.intensitaet));
 const tempo=d.trainer===true&&tempoRows.length>=2?'<details class="jq-tempo"><summary>Vereinbartes Tempo im Verlauf</summary>'+
  '<p>Deine Beobachtungen · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+
  '<ol>'+tempoRows.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_TEMPO[v.intensitaet]+'</span></li>').join('')+'</ol>'+
  '<small>Bewusst reduziertes Tempo ist keine Abwertung. Nur Quartale mit mehreren beobachteten Szenen sind aufgeführt.</small>'+
  '<p>'+(m==='a'?'Frag nach einer Szene, in der der Spieler sein Tempo selbst gesteuert hat. Woran hat er die Entscheidung festgemacht?':'Frag den Spieler, wann er das abgesprochene Tempo gut halten konnte. Was hat ihm dabei geholfen?')+'</p></details>':'';
 const tracks=keys.map(k=>{
  const entries=history.filter(x=>seen(x.bogen[k]));
  if(entries.length<2)return '';
  const lines=entries.map(({bogen:v})=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_STUFEN[v[k]]+'</span></li>').join('');
  return '<details><summary>'+names[k]+'</summary><p>'+snE(questions[k])+'</p><ol>'+lines+'</ol></details>';
 }).join('');
 const timeline=tracks&&history.length>2?'<details class="jq-lang"><summary>Verlauf nach Bereich</summary><p>Deine Beobachtungen aus mehreren Szenen · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'. Quartale ohne vergleichbare Beobachtung fehlen.</p>'+tracks+'</details>':'';
 const rows=compared.map(k=>'<div><dt>'+names[k]+'</dt><dd><span>'+JQ_STUFEN[b[k]]+'</span><span>'+(a[k]===b[k]?'Unverändert':JQ_STUFEN[a[k]])+'</span></dd></div>').join('');
 const compare=rows?(b.ziel&&(!check||previous!==b)?'<p>Damals als Ziel festgehalten<br><strong>'+snE(b.ziel)+'</strong></p>':'')+
  '<div class="jq-perioden"><span>'+period(b.quartal)+'</span><span>'+period(a.quartal)+'</span></div><dl>'+rows+'</dl><small>'+compared.length+' von 6 Bereichen in beiden Quartalen beobachtet.</small>':
  '<p>'+(several&&b?'Keine gemeinsamen Beobachtungen für '+period(b.quartal)+' und '+period(a.quartal)+'.':'Für einen Vergleich fehlen mehrere Szenen aus zwei passenden Quartalen.')+'</p>';
 // Ein offenes Feld ist keine Bewertung. Nur eigene, gleichartige Beobachtungen vergleichen.
 const gaps=several&&b&&!pending&&d.trainer===true?keys.flatMap(k=>{
  if(!seen(a[k])||seen(b[k]))return [];
  const older=own.find(x=>same(x)&&x.bogen.quartal<b.quartal&&seen(x.bogen[k]))?.bogen;
  if(!older)return [];
  const prompt=m==='a'?'Was war in den beiden Situationen anders? Welche Lösung willst du im nächsten Spiel ausprobieren?':'Erinnerst du dich an eine Szene dazu? Was hat dir geholfen?';
  return ['<details><summary>'+names[k]+'</summary><ol>'+
   [older,a].map(v=>'<li><time>'+period(v.quartal)+'</time><span>'+JQ_STUFEN[v[k]]+'</span></li>').join('')+
   '</ol><p>'+snE(questions[k])+'</p><p><strong>Im Gespräch</strong><br>'+prompt+'</p></details>'];
 }):[];
 const extra=gaps.length?'<section class="jq-luecken"><strong>Früher beobachtet</strong><p>Für '+period(b.quartal)+' fehlt hier eine Einschätzung. Du siehst jeweils deine letzte vergleichbare Beobachtung vor diesem Quartal.</p>'+gaps.join('')+'</section>':'';
 function sceneFor(k){
  const [scene,ask]=jqSzene(m,a.typ,k);
  return '<details class="jq-szene"><summary>Gemeinsam beobachten<br>'+snE(scene)+'</summary>'+
   '<p>'+snE(questions[k])+'</p><p><strong>Frag den Spieler</strong><br>'+snE(ask)+'</p></details>';
 }
 const tandem=d.trainer===true&&!pending&&several?keys.flatMap(k=>{
  if(!seen(a[k]))return [];
  const levels=other.filter(x=>x.meins===false&&seen(x.bogen[k])).map(x=>x.bogen[k]);
  if(!levels.length)return [];
  const unique=['begleitet','selbst','druck'].filter(level=>levels.includes(level));
  const agrees=unique.every(v=>v===a[k]);
  return [{agrees,html:'<li><strong>'+names[k]+'</strong><span>'+(agrees?'Gleiche Einschätzung':'Unterschiedlich')+'</span>'+
   '<p>Du · '+snE(JQ_STUFEN[a[k]])+'</p><p>Weitere Beobachtungen · '+unique.map(v=>snE(JQ_STUFEN[v])).join(' / ')+'</p>'+(agrees?'':sceneFor(k))+'</li>'}];
 }):[];
 const pairView=tandem.length?'<details class="jq-abgleich"><summary>Im Trainerteam vergleichen'+(different.length?'<br>'+different.length+(different.length===1?' Unterschied':' Unterschiede'):'')+'</summary>'+
  '<p>'+period(a.quartal)+' · '+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+
  '<ul>'+tandem.sort((x,y)=>Number(x.agrees)-Number(y.agrees)).map(x=>x.html).join('')+'</ul>'+
  '<small>Nur Bereiche mit mehreren Szenen und mindestens zwei Einschätzungen. Gleiche Stufen werden einmal genannt.</small></details>':'';
 const follow=different.length&&!tandem.length?'<h4>Gemeinsam beobachten</h4><p>Ihr habt unterschiedliche Eindrücke. Schaut euch dieselbe Szene an und fragt den Spieler, was er wahrgenommen hat.</p>'+
  different.map(k=>'<p><strong>'+names[k]+'</strong><br>'+snE(questions[k])+'</p>').join(''):'';
 return '<aside class="jq-vergleich">'+check+'<strong>Dein Vergleich · '+period(a.quartal)+'</strong><p>'+context+' · '+(a.typ==='tor'?'Tor':'Feld')+'</p>'+watch+compare+extra+pairView+goalHistory+tempo+timeline+follow+'</aside>';
}
function jqZettel(root,m,sid,d,valid){
 if(!jqZettel.schutz){
  const ausblenden=()=>document.querySelectorAll('.jq-rueckblick[open]').forEach(past=>{
   past.open=false;past.dispatchEvent(new Event('jq-leeren'));
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)ausblenden()});
  window.addEventListener('pagehide',ausblenden);
  window.addEventListener('sv-native-pause',ausblenden);
  window.addEventListener('sv-app-active',e=>{if(e.detail===false)ausblenden()});
  jqZettel.schutz=true;
 }
 if(!d.trainer||!['a','b'].includes(m))return;
 for(const x of d.verlauf.filter(x=>x.meins&&x.team===m)){
 const el=document.createElement('details'),q=x.bogen.quartal;
 el.innerHTML='<summary>Lernzettel ab '+snDat(q)+'</summary>'+
 (q===d.quartal?'<p>Erst mit deiner Freigabe sieht der Spieler beide Sätze und die gewählte Übung. Sie ersetzen den bisherigen Zettel im Quartal.</p><label>Das ist dir gelungen<textarea maxlength="240"></textarea></label><label>Das probierst du als Nächstes<textarea maxlength="240"></textarea></label><button type="button" data-an>Für Spieler freigeben</button>':'')+
 '<button type="button" data-aus>Freigabe zurücknehmen</button><p role="status"></p>';
 root.append(el);
 el.className='jq-zettel';
 if(q===d.quartal)el.classList.add('jq-aktuell');
 const status=el.querySelector('p[role=status]');
 el.querySelector('summary').after(status);
 const remove=el.querySelector('[data-aus]'),publish=el.querySelector('[data-an]');
 if(publish){
  const past=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('div');
  past.className='jq-rueckblick';head.textContent='Mein letztes freigegebenes Ziel';
  body.setAttribute('role','status');past.append(head,body);status.after(past);
  let request=0,expiry;
  const clear=()=>{request++;clearTimeout(expiry);body.replaceChildren()};
  el.addEventListener('toggle',()=>{if(!el.open){past.open=false;clear()}});
  past.addEventListener('jq-leeren',clear);
  const readPast=async()=>{
   clear();
   if(document.hidden||!past.isConnected||!past.open||!el.open||!valid())return;
   const id=request,active=()=>valid()&&id===request&&past.isConnected&&past.open&&el.open;
   body.textContent='Ziel wird geladen …';
   expiry=setTimeout(()=>{
    if(id!==request)return;
    clear();
    body.textContent='Keine Antwort. Zum erneuten Laden zu- und aufklappen.';
   },10000);
   try{
    const row=await svtRpc('jq_letztes_ziel',{p_m:m,p_s:sid});
    if(!active())return;
    clearTimeout(expiry);
    if(!row){body.textContent='Kein früheres Ziel für diese Mannschaft freigegeben.';return}
    if(typeof row.ziel!=='string'||!/^\d{4}-(01|04|07|10)-01$/.test(row.quartal)||row.quartal>=q)throw Error();
    const date=document.createElement('small'),goal=document.createElement('p'),question=document.createElement('p');
    date.textContent='Q'+Math.ceil(Number(row.quartal.slice(5,7))/3)+' '+row.quartal.slice(0,4);
    if(Number.isInteger(row.kw)&&row.kw>=1&&row.kw<=52&&typeof svVereinsAufgabe==='function')date.textContent+=' · '+svVereinsAufgabe(row.kw);
    goal.textContent=row.ziel;
    question.textContent=m==='a'?'Frag nach einer Spielszene. Welche Entscheidung würde der Spieler heute anders treffen?':'Lass dir einen Versuch zeigen. Was gelingt dem Spieler heute leichter?';
    body.replaceChildren(date,goal,question);
    if(Number.isInteger(row.kw)&&row.kw>=1&&row.kw<=52&&typeof SV_TECHNIKBLICK!=='undefined'&&SV_TECHNIKBLICK[row.kw-1]){
     const cue=document.createElement('p');
     cue.className='jq-technikfrage';
     cue.textContent=SV_TECHNIKBLICK[row.kw-1];
     question.textContent=m==='a'?'In welcher Spielsituation hat dir das geholfen?':'Zeig mir, was dir heute leichter fällt.';
     question.before(cue);
    }
    expiry=setTimeout(readPast,60000);
   }catch{if(active()){clearTimeout(expiry);body.textContent='Ziel gerade nicht erreichbar. Zum erneuten Laden zu- und aufklappen.'}}
  };
  past.ontoggle=readPast;
 }
 const lock=on=>el.querySelectorAll('button,textarea,select,input').forEach(t=>t.disabled=on);
 remove.hidden=true;lock(true);
 let pick=null;
 if(q===d.quartal&&typeof svVereinsAufgabe==='function'){
  const wrap=document.createElement('label');
  wrap.textContent='Übung aus dem Technikjahr · freiwillig';
  pick=document.createElement('select');pick.append(new Option('Ohne Übung',''));
  const preview=document.createElement('aside');preview.hidden=true;
  for(let w=1;w<=52;w++)pick.append(new Option('KW '+w+' · '+svVereinsAufgabe(w),String(w)));
  pick.onchange=()=>{
   reset();updateDraft();const w=Number(pick.value);preview.hidden=!w;
   preview.replaceChildren();
   if(!w)return;
   SV_WOCHEN[w-1].slice(3,6).forEach((text,i)=>{
    const line=document.createElement('div'),level=document.createElement('strong');
    level.textContent=['Einstieg','Stufe 2','Stufe 3'][i];
    line.append(level,document.createTextNode(text));preview.append(line);
   });
  };
  const search=document.createElement('input'),hits=document.createElement('div'),count=document.createElement('small');
  search.type='search';search.placeholder='Übung, KW oder Heftseite';
  search.setAttribute('aria-label','Übung im Technikjahr suchen');search.autocomplete='off';search.maxLength=60;
  hits.className='jq-treffer';count.setAttribute('role','status');
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
  const goals=[
   ['Erster Kontakt','ballannahme|annahme|erster kontakt|ruckpass',[[14,'Den ersten Kontakt ins Seitentor lenken'],[27,'Den Rückpass von der Wand stoppen'],[42,'Vom Kontrollieren zum Direktpass wechseln']]],
   ['Passspiel','passspiel|passgenauigkeit|spielaufbau',[[2,'Mit dem Innenspann durchs Hütchentor passen'],[40,'Flach mit beiden Füßen spielen'],[42,'Fünf Direktpässe an der Wand verbinden']]],
   ['Dribbling','dribbling|eins gegen eins|1 gegen 1',[[7,'Beim Dribbeln aufschauen'],[8,'Mit der Schulter täuschen und vorbeiziehen'],[46,'Das Tempo im Lauf wechseln']]],
   ['Abschluss','abschluss|torschuss|torabschluss',[[15,'Eine Torhälfte anvisieren'],[38,'Nach der Annahme das Ziel wählen'],[52,'Quer mitnehmen und abschließen']]],
   ['Balance','balance|standfestigkeit',[[16,'Beim Ballrollen auf einem Bein stehen'],[20,'Nach der Drehung sicher stehen'],[48,'Nach einem weiten Schritt das Gleichgewicht halten']]],
   ['Aufdrehen','aufdrehen|drehung',[[17,'Mit der Sohle aus der Drehung ziehen'],[20,'Den Ball nach der Drehung mitnehmen']]]
  ];
  const ideas=document.createElement('details'),title=document.createElement('summary'),choices=document.createElement('div');
  ideas.className='jq-ideen';title.textContent='Übung nach Lernziel finden';ideas.append(title,choices);
  function reset(){search.value='';ideas.open=false;filter()}
  function filter(){
   const query=clean(search.value.trim()).replace(/([aou])e/g,'$1');
   hits.replaceChildren();count.textContent='';
   const goal=goals.find(g=>g[1].split('|').includes(query));
   for(const btn of choices.children)btn.setAttribute('aria-pressed',String(btn.textContent===goal?.[0]));
   if(!query||!valid())return;
   const pageSearch=query.match(/^(?:dfb\s*)?(?:seite|s\.?)\s*0?(\d{1,2})(?:\s+(.+))?$/);
   const week=query.match(/^(?:(?:kw|woche)\s*)?(\d{1,2})$/),words=(pageSearch?pageSearch[2]||'':query).split(/\s+/);
   function add(w,why){
    const b=document.createElement('button');b.type='button';
    b.textContent='KW '+w+' · '+svVereinsAufgabe(w);
    if(why){const line=document.createElement('span');line.textContent=why;b.append(line)}
    b.onclick=()=>{if(!valid()||pick.disabled)return;pick.value=String(w);pick.onchange();pick.focus()};
    hits.append(b);
   }
   if(goal)goal[2].forEach(([w,why])=>add(w,why));
   else SV_WOCHEN.forEach(([original,,page,...steps],i)=>{
    if(pageSearch&&Number(pageSearch[1])!==page)return;
    const name=svVereinsAufgabe(i+1);
    const hay=clean(['KW '+(i+1),name,...steps].join(' ')).replace(/([aou])e/g,'$1');
    const source=clean(original).replace(/([aou])e/g,'$1');
    const fromBook=pageSearch||!week&&words.some(word=>!hay.includes(word));
    if(week?Number(week[1])!==i+1:!words.every(word=>hay.includes(word)||source.includes(word)))return;
    add(i+1,fromBook?'DFB S. '+page+(name===original?'':' · Im Heft: '+original+'. Du teilst die Vereinsübung.'):'');
   });
   count.textContent=hits.childElementCount?hits.childElementCount+(goal?' Vorschläge':' Treffer'):'Keine Treffer. Die Auswahl bleibt erhalten.';
  }
  for(const [name] of goals){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed','false');
   b.onclick=()=>{if(!valid()||pick.disabled)return;search.value=b.getAttribute('aria-pressed')==='true'?'':name;filter()};
   choices.append(b);
  }
  search.oninput=filter;
  wrap.append(pick);el.querySelector('[data-an]').before(ideas,search,count,hits,wrap,preview);
  lock(true);
 }
 let loaded=false,busy=false,stand=null,visible=null;
 const draft=document.createElement('small');
 draft.hidden=true;draft.dataset.jqDraft='';
 if(publish)publish.before(draft);
 function updateDraft(){
  if(!publish||!loaded||busy||!valid())return;
  const [gut,ziel]=Array.from(el.querySelectorAll('textarea'),t=>t.value.trim());
  const kw=Number(pick?.value)||null;
  const changed=gut!==(visible?.gut||'').trim()||ziel!==(visible?.ziel||'').trim()||kw!==(visible?.kw??null);
  const label=visible?'Der Spieler sieht noch die bisherige Fassung.':'Der Spieler sieht noch keinen Lernzettel.';
  draft.hidden=!changed;
  draft.textContent=changed?'Entwurf · '+label:'';
  const msg=changed?draft.textContent:visible?'Für den Spieler sichtbar.':'Noch kein Lernzettel freigegeben.';
  if(status.textContent!==msg)status.textContent=msg;
 }
 for(const field of el.querySelectorAll('textarea'))field.addEventListener('input',updateDraft);
 const reload=document.createElement('button');
 reload.type='button';reload.hidden=true;reload.textContent='Aktuellen Stand vergleichen';
 status.after(reload);
 const syncPlan=shared=>{
  if(valid()&&el.isConnected)document.querySelector('#panel-teams .jq-profil:has(.jq-plan)')?.jqStatus?.(m,sid,q,shared);
 };
 const readStand=row=>{
  if(row===null)return null;
  if(!row||typeof row.am!=='string'||!Number.isFinite(Date.parse(row.am))||
   typeof row.gut!=='string'||typeof row.ziel!=='string')throw Error();
  return row.am;
 };
 reload.onclick=async()=>{
  if(!valid()||busy||reload.hidden||!el.open)return;
  busy=true;lock(true);
  try{
   const row=await svtRpc('jq_eigene_freigabe',{p_m:m,p_s:sid,p_q:q});
   if(!valid()||!el.isConnected||!el.open||document.hidden)return;
   const stamp=readStand(row);
   const lines=row?[['Gelungen',row.gut],['Ziel',row.ziel],['Technikjahr',row.kw?svVereinsAufgabe(row.kw):'Ohne Übung']]:[['Freigabe','Derzeit ist kein Zettel sichtbar.']];
   if(publish)lines.push(['Dein Entwurf','Deine Eingaben bleiben stehen. Du entscheidest danach erneut über die Freigabe.']);
   if(!await svTrainingFrage('Aktueller Stand für den Spieler',lines,'Stand geprüft')||!valid()||!el.isConnected||!el.open||document.hidden)return;
   stand=stamp;visible=row;syncPlan(!!row);loaded=true;reload.hidden=true;remove.hidden=!row;
   if(publish)publish.textContent=row?'Freigabe aktualisieren':'Für Spieler freigeben';
   else{old.hidden=!row;old.textContent=row?[row.gut,row.ziel,row.kw?svVereinsAufgabe(row.kw):''].filter(Boolean).join(' · '):''}
   status.textContent=publish?'Entwurf erhalten. Bitte vor der Freigabe prüfen.':row?'Für den Spieler sichtbar.':'Zurückgezogen.';
  }catch{status.textContent='Stand nicht abrufbar. Dein Entwurf bleibt erhalten.'}
  finally{busy=false;lock(!loaded);reload.disabled=false;if(loaded)updateDraft()}
 };
 const old=document.createElement('p');old.hidden=true;remove.before(old);
 el.ontoggle=async()=>{
  if(!el.open||loaded||busy||!reload.hidden||!valid())return;
  busy=true;status.textContent='Freigabe wird geprüft …';
  try{
   const row=await svtRpc('jq_eigene_freigabe',{p_m:m,p_s:sid,p_q:q});
   if(!valid()||!el.isConnected)return;
   stand=readStand(row);visible=row;syncPlan(!!row);
   remove.hidden=!row;
   if(row&&publish){
    const fields=el.querySelectorAll('textarea');fields[0].value=row.gut;fields[1].value=row.ziel;
    if(pick){pick.value=row.kw?String(row.kw):'';pick.onchange()}
    publish.textContent='Freigabe aktualisieren';
   }else if(row){
    old.textContent=[row.gut,row.ziel,row.kw?svVereinsAufgabe(row.kw):''].filter(Boolean).join(' · ');old.hidden=false;
   }
   status.textContent=row?'Für den Spieler sichtbar.':'Noch kein Lernzettel freigegeben.';
   loaded=true;lock(false);
  }catch{status.textContent='Freigabe nicht abrufbar. Zum erneuten Prüfen schließen und öffnen.'}
  finally{busy=false}
 };
 for(const b of el.querySelectorAll('[data-an],[data-aus]'))b.onclick=async()=>{
  if(!valid()||!loaded||busy||!el.open||document.hidden||b.hidden)return;
  const an=b.hasAttribute('data-an'),[gut,ziel]=Array.from(el.querySelectorAll('textarea'),t=>t.value.trim());
  if(an&&(!gut||!ziel)){status.textContent='Bitte beide Felder ausfüllen.';return}
  const kw=an&&pick?.value?Number(pick.value):null;
  const lines=an?[['Das ist dir gelungen',gut],['Dein nächster Schritt',ziel],['Technikjahr',kw?svVereinsAufgabe(kw):'Ohne Übung']]:[['Ab '+snDat(q),'Der Spieler kann diesen Lernzettel danach nicht mehr abrufen.']];
  let stale=false;
  const invalidate=()=>{stale=true};
  const hide=()=>{if(document.hidden)invalidate()};
  el.addEventListener('toggle',invalidate);
  document.addEventListener('visibilitychange',hide);
  window.addEventListener('pagehide',invalidate);
  busy=true;lock(true);
  try{
   if(!await svTrainingFrage(an?'So sieht es der Spieler':'Freigabe zurücknehmen?',lines,an?'Für Spieler freigeben':'Zurücknehmen')||!valid()||!el.isConnected)return;
   if(!el.open||document.hidden||stale){
    status.textContent='Ansicht verlassen. Keine Änderung gespeichert. Bitte erneut prüfen.';
    return;
   }
   if(an){
    const fields=el.querySelectorAll('textarea');
    if(fields[0].value.trim()!==gut||fields[1].value.trim()!==ziel||(pick?.value?Number(pick.value):null)!==kw){
     status.textContent='Entwurf geändert. Prüfe bitte die neue Vorschau.';
     return;
    }
   }
   syncPlan(null);
   const result=await svtRpc('jq_zettel_abgleich',{p_m:m,p_s:sid,p_q:q,p_gut:an?gut:'',p_ziel:an?ziel:'',p_an:an,p_kw:kw,p_stand:stand});
   if(!valid()||!el.isConnected)return;
   if(result?.konflikt){
    loaded=false;reload.hidden=false;draft.hidden=true;old.hidden=true;old.textContent='';
    status.textContent='Die Freigabe wurde inzwischen geändert. Es wurde nichts überschrieben.';
    return;
   }
   if(result?.ok!==true||(an?!Number.isFinite(Date.parse(result.am)):result.am!==null))throw Error();
   syncPlan(an);stand=result.am;visible=an?{gut,ziel,kw}:null;draft.hidden=true;
   remove.hidden=!an;old.hidden=true;
   if(publish)publish.textContent=an?'Freigabe aktualisieren':'Für Spieler freigeben';
   status.textContent=an?'Für den Spieler sichtbar.':'Zurückgezogen.';
  }
  catch{loaded=false;reload.hidden=false;draft.hidden=true;status.textContent='Änderung nicht bestätigt. Bitte den aktuellen Stand vergleichen.'}
  finally{
   el.removeEventListener('toggle',invalidate);
   document.removeEventListener('visibilitychange',hide);
   window.removeEventListener('pagehide',invalidate);
   busy=false;lock(!loaded);reload.disabled=false;
  }
 };
 }
}

(function(){var s=document.createElement('style');s.textContent="/* svm157: Notizen zu Spielern und Mannschaft */\n.sn-box{margin-top:18px}\n.sn-kopf{display:flex;justify-content:flex-end;margin:0 0 10px}\n.sn-form textarea{width:100%;box-sizing:border-box;min-height:84px}\n.sn-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}\n.sn-wahl button{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.18));background:transparent;color:inherit;font:inherit;cursor:pointer}\n.sn-wahl button.on{border-color:var(--acc,#ff8731);box-shadow:inset 0 0 0 1px var(--acc,#ff8731);font-weight:600}\n.sn-cb{display:flex;align-items:flex-start;gap:8px;margin:6px 0 10px}\n.sn-cb input{width:20px;height:20px;flex:0 0 20px;margin-top:2px}\n.sn-liste{display:grid;gap:8px;margin-top:12px}\n.sn-n{border:1px solid var(--line,rgba(255,255,255,.14));border-left-width:4px;border-radius:10px;padding:10px 12px}\n.sn-n.sn-ich{border-left-color:#8b93a7}\n.sn-n.sn-trainer{border-left-color:#2f8bef}\n.sn-n.sn-bereich{border-left-color:var(--acc,#ff8731)}\n.sn-n p{margin:0 0 8px;white-space:normal;overflow-wrap:anywhere}\n.sn-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px}\n.sn-tag{padding:2px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.2))}\n.sn-tag.sn-bl{border-color:#2f8bef}\n.sn-von{opacity:.75;margin-right:auto}\n.sn-recht{margin-top:10px}\n\n.sn-form .sn-cb[hidden]{display:none!important}\n.jq-profil{margin:12px 0;line-height:1.45;overflow-wrap:anywhere;text-wrap:pretty}\n.jq-profil summary,.jq-profil button{cursor:pointer;min-height:46px;padding:12px 6px;font-weight:600}\n.jq-profil label{display:block;margin:18px 0}\n.jq-profil :is(select,textarea,button){box-sizing:border-box;display:block;width:100%;min-height:48px;font:inherit;font-size:16px;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;border:0;border-radius:12px;padding:12px;margin:6px 0}\n.jq-profil option{background:Canvas;color:CanvasText}\n.jq-profil form button{background:#a7e6cb;color:#092b20;font-weight:650}\n.jq-profil .jq-vorhaben summary{display:flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:4px}\n.jq-profil .jq-vorhaben p{overflow-wrap:anywhere;line-height:1.45}\n.jq-profil aside{padding:14px;border-radius:14px;background:color-mix(in srgb,#68bb9b 17%,transparent);font-size:15px}\n.jk-laufbadge:not([hidden]){display:flex;align-items:center;gap:12px}\n.jq-profil .jq-rueckblick{margin:12px 0;padding:0 12px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);overflow-wrap:anywhere}\n.jq-profil .jq-rueckblick summary{min-height:48px;align-content:center;font-size:15px}\n.jq-profil .jq-rueckblick [role=status]{padding-bottom:12px;line-height:1.45}\n.jq-profil .jq-rueckblick p{margin:6px 0 0;text-wrap:pretty}\n.jq-profil .jq-rueckblick p:first-of-type{font-size:17px;font-weight:600}\n.jq-profil .jq-zettel input[type=search]{box-sizing:border-box;width:100%;min-height:46px;font:inherit;font-size:16px;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;border:0;border-radius:12px;padding:8px 12px;margin:12px 0 6px}\n.jq-profil .jq-zettel input[type=search]::placeholder{color:inherit;opacity:.78}\n.jq-profil .jq-treffer{max-height:180px;overflow:auto;overscroll-behavior:contain}\n.jq-profil .jq-treffer button{display:block;width:100%;min-height:44px;text-align:left;background:transparent;color:inherit}\n.jq-profil .jq-zettel aside div+div{margin-top:10px}\n.jq-profil .jq-zettel aside strong{display:block;font-size:13px;font-weight:650}\n.jq-profil .jq-zettel [hidden]{display:none}\n.jq-profil .jq-zettel [data-an]{background:#a7e6cb;color:#092b20;font-weight:650;margin-top:18px}\n.jq-profil .jq-zettel [data-aus]{background:transparent}\n.jq-profil .jq-zettel p{line-height:1.45;text-wrap:pretty;overflow-wrap:anywhere}\n.jq-profil .jq-zettel [role=status]{font-size:14px;font-weight:600}\n.jq-profil .jq-vergleich{overflow-wrap:anywhere;line-height:1.45}\n.jq-profil .jq-vergleich dl{margin:12px 0}\n.jq-profil .jq-vergleich dl>div{padding:9px 0}\n.jq-profil .jq-vergleich dt{font-weight:650}\n.jq-profil .jq-vergleich dd{margin:4px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:14px}\n.jq-profil .jq-vergleich dd span{min-width:0;text-wrap:pretty}\n.jq-profil .jq-vergleich dd span+span{font-weight:600}\n.jq-profil .jq-vergleich h4{margin:18px 0 4px}\n.jq-profil .jq-perioden{display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:13px;font-weight:650;font-variant-numeric:tabular-nums;padding-top:6px}\n.jq-profil .jq-vergleich .jq-perioden+dl{margin-top:0}\n\n.jq-plan .jq-fokus{padding:0 14px 0;background:color-mix(in srgb,#8fcaa9 14%,transparent);border-radius:16px;margin:12px 0}\n.jq-plan .jq-fokus[open]{padding-bottom:16px}\n.jq-plan .jq-fokus summary{cursor:pointer;min-height:46px;box-sizing:border-box;padding:13px 0}\n.jq-plan .jq-fokus select{display:block;width:100%;min-height:48px;font:inherit;font-size:16px;color:inherit;background:color-mix(in srgb,currentColor 7%,transparent);border:none;border-radius:12px;margin:5px 0;padding:8px}\n.jq-plan .jq-fokus option{background:Canvas;color:CanvasText}\n.jq-plan .jq-fokus p,.jq-plan .jq-fokus small{line-height:1.45;text-wrap:pretty}\n.jq-plan .jq-person [data-pick]{background:transparent;color:inherit;padding:4px 6px;min-width:48px;text-align:center}\n.jq-plan .jq-person [data-pick][aria-pressed=true]{background:#bedbc4;color:#14251e}\n.jq-plan .jq-person{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px;align-items:stretch}\n.jq-plan .jq-person button{text-align:left;overflow-wrap:anywhere;white-space:normal;min-height:46px}\n.jq-plan .jq-person [data-move]{font-weight:500;min-width:54px;padding:4px;text-align:center;background:transparent;text-decoration:underline;text-underline-offset:4px}\n.jq-plan [role=status]{font-size:18px;font-weight:650;text-wrap:balance}\n.jq-plan h4{margin:18px 0 4px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele){margin-block:14px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) ol{list-style:none;margin:12px 0;padding:0}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) li{display:grid;grid-template-columns:5em 1fr;gap:12px;align-items:baseline;padding:8px 0;font-size:15px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) time{font-variant-numeric:tabular-nums;font-size:14px}\n.jq-profil :is(.jq-lang,.jq-tempo,.jq-luecken,.jq-ziele) li:last-child{font-weight:650}\n.jq-profil .jq-zielblick{margin:0 0 20px;display:grid;gap:8px;text-align:left}\n.jq-profil .jq-zielblick small{font-size:14px;font-variant-numeric:tabular-nums}\n.jq-profil .jq-zielblick strong{font-size:20px;line-height:1.25;text-wrap:pretty}\n.jq-profil .jq-zielblick p{margin:0;font-size:16px;text-wrap:pretty}\n.jq-profil .jq-zielblick summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil .jq-rolle dl{display:grid;gap:4px;margin:6px 0 16px}\n.jq-profil .jq-rolle dt{margin-top:8px;font-size:13px;font-weight:600}\n.jq-profil .jq-rolle dd{display:block;margin:0;font-size:16px;white-space:pre-line}\n.jq-profil .jq-rolle small{display:block;margin-top:12px}\n.jq-profil .jq-abgleich{margin-block:14px}\n.jq-profil .jq-abgleich summary{min-height:44px;padding-block:12px;box-sizing:border-box;cursor:pointer}\n.jq-profil .jq-abgleich ul{list-style:none;padding:0;margin:12px 0}\n.jq-profil .jq-abgleich li{padding:14px 0;border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);line-height:1.45}\n.jq-profil .jq-abgleich li span{display:block;font-size:14px;margin-bottom:8px}\n.jq-profil .jq-abgleich li p{margin:4px 0;font-size:15px;text-wrap:pretty}\n.jq-profil .jq-teilnahme{margin-block:20px 24px;font-variant-numeric:tabular-nums}\n.jq-profil .jq-teilnahme p{margin:8px 0;line-height:1.45;text-wrap:pretty}\n.jq-profil .jq-teilnahme small,.jq-profil .jq-teilnahme small+p{font-size:14px}\n.jq-profil .jq-anteile{display:flex;gap:3px;height:10px;margin:14px 0}\n.jq-profil .jq-anteile i{border-radius:3px;background:color-mix(in srgb,currentColor 14%,transparent)}\n.jq-profil .jq-anteile [data-art=\"0\"]{background:color-mix(in srgb,#42b68c 76%,currentColor)}\n.jq-profil .jq-anteile [data-art=\"1\"]{background:color-mix(in srgb,currentColor 54%,transparent)}\n\n.jq-profil .jq-luecken{margin:18px 0;padding:16px;background:color-mix(in srgb,#8bbb96 10%,transparent);border-radius:16px;text-wrap:pretty}\n.jq-profil .jq-luecken summary{font-weight:650}\n.jq-profil .jq-luecken li span{overflow-wrap:anywhere}\n\n.jq-vergleich .jq-szene summary{min-height:44px;box-sizing:border-box;padding:12px 0;line-height:1.4;cursor:pointer;text-wrap:pretty;overflow-wrap:anywhere}\n.jq-vergleich .jq-szene[open] p:last-child{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);text-wrap:pretty}\n\n.jq-profil .jq-beobachten{margin:16px 0;text-align:left}\n.jq-profil .jq-beobachten summary{cursor:pointer;min-height:44px;padding-block:12px;box-sizing:border-box;font-weight:600;line-height:1.4;text-wrap:pretty}\n.jq-profil .jq-beobachten details{padding-inline:14px;border-radius:14px;background:color-mix(in srgb,currentColor 6%,transparent);margin:6px 0}\n.jq-profil .jq-beobachten details[open]{padding-bottom:12px}\n.jq-profil .jq-beobachten p{margin:8px 0;text-wrap:pretty}\n.jq-profil .jq-beobachten small{font-size:14px;font-weight:600}\n\n.jq-plan .jq-rollen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:12px 0 16px}\n.jq-plan .jq-rollen button{min-height:46px;padding:4px;font:600 15px/1.3 system-ui;border:none;border-radius:12px;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;cursor:pointer}\n.jq-plan .jq-rollen button[aria-pressed=true]{color:#102a20;background:#abe0c4}\n.jq-plan .jq-szene strong{display:block;font:600 18px/1.3 system-ui;text-wrap:pretty}\n.jq-plan .jq-szene p{margin:6px 0 16px}\n.jq-plan .jq-szene small{font-weight:600}\n\n.jq-profil .jq-ideen>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:6px}\n.jq-profil .jq-ideen button{min-height:44px;padding:6px;background:color-mix(in srgb,currentColor 8%,transparent);color:inherit;font-size:14px}\n.jq-profil .jq-ideen button[aria-pressed=true]{color:#122520;background:#b1dfc7}\n.jq-profil .jq-treffer:has(span){max-height:270px}\n.jq-profil .jq-treffer button span{display:block;font-size:14px;font-weight:400;line-height:1.4;text-wrap:pretty}\n\n.sn-privat{flex-basis:100%;font-size:14px;line-height:1.45}\n.sn-privat summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}\n.sn-privat button{min-height:44px;white-space:normal}\n.sn-privat small:not(:empty){display:block;margin-top:8px;font-size:14px}\n\n.jq-profil .jq-diff{display:grid;gap:6px;margin-block:16px;overflow-wrap:anywhere;white-space:pre-wrap}\n.jq-profil .jq-diff select{min-width:0}\n.jq-profil form [role=status] button[hidden]{display:none}\n.jq-profil form [role=status]>button:last-child{background:transparent;color:inherit;text-decoration:underline}\n.jq-profil form [role=status] button:disabled{opacity:.55}\n\n.jq-profil .jq-ziele li span{min-width:0;overflow-wrap:anywhere;text-wrap:pretty}\n\n.jq-profil .jq-ziele li:has(.jq-szene){row-gap:0}\n.jq-profil .jq-ziele .jq-szene{grid-column:1/-1;min-width:0;font-weight:450;overflow-wrap:anywhere}\n.jq-profil .jq-ziele .jq-szene summary{font-size:14px;font-weight:550}\n.jq-profil .jq-ziele .jq-szene p{margin:0 0 12px;line-height:1.45;white-space:pre-line}\n\n.jq-profil .jq-ausblick summary{min-height:44px;align-content:center;cursor:pointer}\n.jq-profil .jq-ausblick ol{padding:0;list-style:none;font-variant-numeric:tabular-nums}\n.jq-profil .jq-ausblick li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 8px;padding:7px 0}\n.jq-profil .jq-ausblick small{display:block;line-height:1.45;text-wrap:pretty}\n\n.jq-plan .jq-suche{display:block;box-sizing:border-box;width:100%;min-width:0;min-height:48px;margin:12px 0;padding:10px 14px;border:0;border-radius:14px;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);font:inherit;font-size:16px}\n.jq-plan .jq-suche::placeholder{color:inherit;opacity:.76}\n\n.jq-plan .jq-erledigt{margin-block:16px 4px}\n.jq-plan .jq-erledigt summary{padding-block:12px;min-height:44px;cursor:pointer}\n.jq-plan .jq-erledigt button{display:grid;width:100%;gap:3px;min-height:52px;padding:12px 4px;text-align:left;background:transparent;color:inherit;border:0;white-space:normal;overflow-wrap:anywhere;cursor:pointer}\n.jq-plan .jq-erledigt small{font-size:14px;line-height:1.4}\n\n.jq-plan .jq-erledigt button[hidden],.jq-plan .jq-erledigt p[hidden]{display:none}\n.jq-plan .jq-unshared{display:flex;align-items:center;gap:10px;min-height:48px;font:500 15px/1.35 system-ui;cursor:pointer}\n.jq-plan .jq-unshared input[type=checkbox]{flex:none;width:22px;height:22px;min-height:0;margin:0;accent-color:#bddbb7}\n\n.jq-profil details.jq-aktuell>summary{\n display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;position:relative;\n box-sizing:border-box;min-height:clamp(112px,26vw,162px);padding:16px 48% 16px clamp(14px,4vw,28px);\n border-radius:18px;margin-block:12px;list-style:none;overflow-wrap:anywhere;text-wrap:balance;\n background-color:#0a1013;background-image:url('partner/lernzettel.webp');background-position:76% center;background-size:cover;background-repeat:no-repeat;\n color:#fff!important;font-size:clamp(18px,4vw,26px);font-weight:700;letter-spacing:-.025em;line-height:1.13;\n}\n.jq-profil details.jq-aktuell>summary::-webkit-details-marker{display:none}\n.jq-profil details.jq-aktuell>summary::after{content:'';position:absolute;right:12px;bottom:13px;width:9px;height:9px;border:solid white;border-width:0 2px 2px 0;transform:rotate(45deg);filter:drop-shadow(0 1px 2px #000)}\n.jq-profil details.jq-aktuell[open]>summary::after{transform:rotate(225deg)}\n.jq-profil details.jq-aktuell>summary:focus-visible{outline:3px solid #649fc1;outline-offset:3px}\n\n.jq-profil details.jq-aktuell>summary::before{content:none!important}\n@media(min-width:660px){\n .jq-profil details.jq-aktuell>summary{background-position:right center;background-size:min(100%,680px) auto}\n}\nhtml[data-theme=\"hell\"] body .jq-profil details.jq-aktuell>summary{background-color:#0a1013!important}\n";document.head.appendChild(s);})();
/* Persönliche Patches aus dem aktuellen Serverstand. Keine eigene Historie,
   keine Bonus-XP oder Schreibzugriffe. Änderungen und Rücknahmen zählen sofort. */
(() => {
  'use strict';
  const positive = n => Number.isFinite(n) && n > 0;
  const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Berlin'});
  // Only consecutive full kilometres of one verified activity, never
  // estimates for missing splits or an interpretation of the athlete's pulse.
  function changes(run) {
    if (!Array.isArray(run.splits)) return false;
    let elapsed=0, last=0, direction=0, series=0;
    for (let i=0; i<Math.min(run.splits.length,Math.floor(run.meter/1000)); i++) {
      const row=run.splits[i];
      if (!Array.isArray(row) || row[0]!==i+1 || !positive(row[1]) || row[1]<=elapsed || row[1]>run.zeit+1) return false;
      const split=row[1]-elapsed;
      const diff=split-last;
      const next=last && Math.abs(diff)>=15 ? Math.sign(diff) : 0;
      series=next ? (next===-direction ? series+1 : 1) : 0;
      if (series===3) return true;
      elapsed=row[1];last=split;direction=next;
    }
    return false;
  }
  function running(data) {
    if (!Array.isArray(data.meine) || data.jugendschutz || !data.teilnahme || !data.darf) return [];
    const runs=data.meine.filter(r=>r?.status==='verified' && positive(r.meter) && positive(r.zeit)
      && typeof r.am==='string' && Number.isFinite(Date.parse(r.am)));
    const dates=new Set(runs.map(r=>day.format(new Date(r.am))));
    return [
      [0,'Fünferpack','An fünf verschiedenen Tagen laufen.',dates.size>=5,false,[dates.size,5,'Lauftagen']],
      [6,'Doppelpass','Einen bestätigten Abschnitt zusammen laufen.',runs.some(r=>positive(r.packmeter))],
      [1,'Tempowechsel','Vier Kilometer im Wechsel schneller und langsamer, jeweils um mindestens 15 Sekunden.',runs.some(changes),true],
      [2,'Punktlandung','Ein Lauf über 6,96 km, auf zehn Meter gerundet.',runs.some(r=>Math.round(r.meter/10)===696),true]
    ];
  }
  function fitness(v) {
    if (!Number.isSafeInteger(v.einheiten) || v.einheiten<0) return [];
    return [
      [4,'Stammgast','An fünf Tagen eine Einheit abschließen.',v.einheiten>=5,false,[v.einheiten,5,'Trainingstagen']],
      [3,'Konstant','Sechs Wochen in Folge mindestens einmal trainieren.',count(v.wochen_best)>=6,false,Number.isSafeInteger(v.wochen_best)&&v.wochen_best>=0?[v.wochen_best,6,'Wochen in Folge · Bestserie']:null],
      [5,'Dreierpack','Drei Trainingstage mit Cardio.',count(v.cardio_tage)>=3,true],
      [7,'Startelf','Elf Trainingstage abgeschlossen.',v.einheiten>=11,true]
    ];
  }
  function round(x) {
    if (!x.gestartet || !x.dabei || !x.geteilt || !Array.isArray(x.mitglieder)) return [];
    const patches=[];
    for (const [mode,field,goal,sprite,name,unit] of [
      ['kraft','saetze','zielS',4,'Stark zusammen','Sätze'],
      ['lauf','km','zielK',2,'Im Gleichschritt','Kilometer']
    ]) {
      if ((x.modus!==mode && x.modus!=='mix') || !positive(x.geteilt[goal])) continue;
      const shared=x.mitglieder.map(m=>m?.werte).filter(v=>positive(v?.[field]) && positive(v?.[goal]));
      if (shared.length<2) continue;
      const won=shared.every(v=>v[field]>=v[goal]) && x.geteilt[field]>=x.geteilt[goal];
      patches.push([sprite,name,unit+' · Alle mit geteiltem Ziel erreichen ihre eigene Marke.',won]);
    }
    if (patches.length===2) patches.push([6,'Doppelsieg','Beide Teamziele dieser Runde erreicht.',patches.every(p=>p[3]),true]);
    return patches;
  }
  window.svSportRewards=function(kind,data) {
    if (!data) return '';
    const items=kind==='lauf'?running(data):kind==='fit'?fitness(data):kind==='pump'?round(data):[];
    if (!items.length) return '';
    const earned=items.filter(a=>a[3]);
    const title=kind==='pump'?'Runden-Patches':'Deine Patches';
    // Unrevealed entries never include title, condition or motif in the DOM.
    const picture=i=>`<i aria-hidden="true" style="background-position:${i%4*100/3}% ${i<4?0:100}%"></i>`;
    const next=items.filter(a=>!a[3]&&!a[4]&&a[5]).sort((a,b)=>b[5][0]/b[5][1]-a[5][0]/a[5][1])[0];
    const progress=next?(()=>{
      const [n,max,label]=next[5];
      return `<small class="svNextPatch">${next[1]} · ${n} von ${max} ${label}<progress aria-label="${next[1]}" value="${n}" max="${max}"></progress></small>`;
    })():'';
    return `<details class="svPatches">
      <summary>${picture((earned.at(-1)||items[0])[0])}<b>${title}${progress}</b><span>${earned.length} / ${items.length}</span></summary>
      <ul>${items.map(([i,name,hint,won,secret])=>secret&&!won
        ? '<li class="svMystery"><i class="svSecretKey" aria-hidden="true"></i><span>Geheim</span></li>'
        : `<li class="${won?'svWon':'svLocked'}">${picture(i)}<span><b>${name}</b><em>${won?'Erreicht':'Offen'}</em><small>${hint}</small></span></li>`).join('')}</ul>
    </details>`;
  };
})();

// Persönliche Aktiv-XP, aus der Einheit abgeleitet. Kein Eintrag in den Teamstand.
window.svAktivXP=function(seconds){
 const s=Number.isFinite(seconds)?Math.max(0,Math.floor(seconds)):0;
 const bonus=Math.min(5,Math.max(0,Math.floor(s/60)-10));
 const xp=Math.floor(s/60)+bonus;
 return {xp,bonus,boost:s>=600&&s<900,fill:s<600?s/600:s<900?(s-600)/300:1,
  label:s<600?'2× XP ab 10 Min.':s<900?'2× XP · '+Math.floor((900-s)/60)+':'+String((900-s)%60).padStart(2,'0'):'5 Bonus-XP erhalten'};
};
window.svLadeRing=function(anchor,seconds,active,done=false){
 if(!anchor)return;
 let el=anchor.nextElementSibling;
 if(!el?.classList.contains('svCharge')){
  el=document.createElement('div');el.className='svCharge';
  el.innerHTML='<i aria-hidden="true"></i><div><b></b><small></small></div>';
  anchor.after(el);
 }
 const state=window.svAktivXP(seconds);
 el.classList.toggle('isMoving',!!active);
 el.classList.toggle('isBoost',state.boost);
 el.style.setProperty('--charge',state.fill*360+'deg');
 const top=state.xp+' Aktiv-XP',sub=done?state.bonus+' Bonus-XP enthalten':(!active&&state.boost?'Pause · ':'')+state.label;
 if(el.lastChild.firstChild.textContent!==top)el.lastChild.firstChild.textContent=top;
 if(el.lastChild.lastChild.textContent!==sub)el.lastChild.lastChild.textContent=sub;
};

const fiWrestling=(()=>{
 const ids=['donner','nachtwache','el_bomba','disco','eisenherz','koenig','orkan','atlas','kobra','finale','piper','andre'];
 const names=['Hulk Hogan','The Undertaker','The Rock','Macho Man','Bret Hart','John Cena','Stone Cold','Rey Mysterio','Ric Flair','Ultimate Warrior','Roddy Piper','André the Giant'];
 function slots(rows){
  if(!Array.isArray(rows)||![10,12].includes(rows.length))return null;
  rows=ids.map((id,i)=>rows.find(r=>r?.motiv===id)||(rows.length===10&&i>=10?{motiv:id,gezogen:false,meins:false}:null));
  if(rows.some(r=>typeof r?.gezogen!=='boolean'||typeof r.meins!=='boolean'||r.meins&&!r.gezogen))return null;
  return rows.map((r,i)=>{
   if(!r.gezogen)return '<span class="ml-missing" aria-label="Unentdeckt">?</span>';
   const image=document.createElement('img');
   image.className='ml-null ml-wrestling';image.referrerPolicy='no-referrer';
   image.dataset.owned=String(r.meins);
   image.setAttribute('src',(window.Capacitor?.isNativePlatform?.()?'https://svbsc.kaderwerk.pro/':'')+'project696/media/696-w'+i+'.webp');
   image.alt=names[i]+' · 1/1 · '+(r.meins?'In deiner Sammlung':'Im Verein entdeckt');
   image.setAttribute('aria-label',image.alt);
   return image.outerHTML;
  });
 }
 return {ids,names,slots};
})();
window.svWrestlingSlots=async function(valid,uid,confirmed){
 const account=()=>[typeof SVU!=='undefined'?SVU:null,window.__SVBC_USER,window.SVBC?.user,window.SVBC?.profile].filter(u=>u?.id);
 const youth=()=>account().some(u=>u.jugend_spieler);
 const junior=youth();
 const current=()=>!!uid&&valid()&&!window.__svbcOut&&account().some(u=>u.id===uid)&&account().every(u=>u.id===uid)&&junior===youth();
 if(!current())return null;
 if(confirmed!==undefined)return fiWrestling.slots(confirmed);
 // jugend_pump_pack(null) legt verdiente Packs an. Im Buch niemals ausführen.
 if(junior)return null;
 let timeout;
 try{
  const {data,error}=await Promise.race([
   SVB.sb.rpc('ml_konto',{}),
   new Promise((_,reject)=>{timeout=setTimeout(reject,8000)})
  ]);
  if(error||!current())return null;
  return fiWrestling.slots(data?.wrestling);
 }catch{return null}finally{clearTimeout(timeout)}
};

window.svRingside=function(valid,onXP,training){
 if(!valid()||document.querySelector('dialog.ringbuch[open]'))return;
 const jugend=training?.jugend===true;
 const {ids,names}=fiWrestling;
 const dlg=document.createElement('dialog');dlg.className='ringbuch fi-locker';dlg.setAttribute('aria-label','Mörlini · Fit-Inn');
 dlg.innerHTML='<header><b>Mörlini</b><button type="button" aria-label="Schließen">×</button></header><div class="fi-bench"><div class="fi-gear"><span class="ml-rest" role="img" aria-label="Leere Kartenablage">Karten</span><button class="fi-book" aria-label="Mörlini öffnen"><img alt="" src="project696/media/696-moerlini.webp"></button><button class="fi-watch" aria-label="Meine Fit-Inn-Werte"><img alt="" src="project696/media/696-pump-clock.webp"><b></b></button></div></div><main><h2 tabindex="-1">Wrestling Legends</h2><div class="fi-bonus" aria-live="polite"></div><output aria-live="polite"></output><section></section></main>';
 const grid=dlg.querySelector('section'),info=dlg.querySelector('output');
 dlg.querySelector('button').onclick=()=>dlg.close();
 document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);
 dlg.onclose=()=>{clearInterval(watch);dlg.remove()};
 const button=(label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b};
 const gear=dlg.querySelector('.fi-gear'),face=gear.querySelector('.fi-watch b'),bench=dlg.querySelector('.fi-bench');
 let origin=null,returnToAlbum=null;
 const toBank=()=>{
  if(!valid()||!dlg.open)return;
  returnToAlbum?.(false);
  const target=origin&&gear.contains(origin)?origin:gear.querySelector('.fi-book');
  origin=null;
  dlg.scrollTo({top:0,behavior:'instant'});
  // Der erste Frame einer bereits geplanten Scrollbewegung kann noch eintreffen.
  requestAnimationFrame(()=>{if(dlg.open&&!origin&&document.activeElement===target)dlg.scrollTo({top:0,behavior:'instant'})});
  back.hidden=true;
  target.focus({preventScroll:true});
 };
 const back=button('‹ Bank',toBank);
 dlg.addEventListener('cancel',e=>{
  if(e.target===dlg&&valid()&&returnToAlbum){e.preventDefault();returnToAlbum(true);return}
  if(e.target!==dlg||!valid()||(!origin&&back.hidden))return;
  e.preventDefault();toBank();
 });
 back.className='fi-return';dlg.querySelector('header b').after(back);
 const reveal=(target,source)=>{
  if(!valid()||!dlg.open)return;
  if(source)origin=source;
  target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  target.focus({preventScroll:true});
 };
 const book=gear.querySelector('.fi-book'),heading=dlg.querySelector('h2');
 const shared=typeof window.sv696AlbumStart==='function';
 let wrestling=null,pendingBook=false,loadingBook=false;
 if(shared)heading.textContent='696 Pump Club';
 window.svAlbumNeu?.(book,'pump',()=>valid()&&dlg.open);
 book.onclick=()=>{
  if(!valid()||!dlg.open)return;
  if(!shared){reveal(heading,book);return}
  if(!wrestling){
   if(loadingBook){pendingBook=true;book.setAttribute('aria-busy','true')}
   else reveal(info,book);
   return;
  }
  const seq=revision;
  window.svKontoAlbum(()=>valid()&&dlg.open&&seq===revision,wrestling,book);
 };
 gear.querySelector('.fi-watch').onclick=e=>reveal(bonus,e.currentTarget);
 dlg.onscroll=()=>{back.hidden=dlg.scrollTop<bench.clientHeight/2;if(!dlg.scrollTop)origin=null};back.hidden=true;
 if(!jugend&&training?.feed){
  const link=button('Feed',()=>{if(valid()&&dlg.open)training.feed()});
  link.className='fi-feed';bench.append(link);training.badge?.(link);
 }
 if(!jugend&&training?.plan?.paare?.flat().length)fiPumpJournal(dlg,gear,training,valid);
 const grades=['','Bronze','Silber','Gold','Legende'];
 const exercises=['ausfallschritt','einbeinstand','fersenstand','kb_swing','kabel_rotation','kb_rudern','hexbar','burpee_box','landmine_press'];
 const labels=['Ausfallschritt','Balance','Antritt +25 XP','Swing',jugend?'Doppelpass +50 XP':'Doppelzeit · 2× XP','Doppelpack +50 XP','Hexbar','Box Burpee','Kraftwerk +100 XP'];
 function card(k){
  const el=document.createElement('figure');el.className='rang'+k.rang;
  const img=new Image(),caption=document.createElement('figcaption');
  if(k.rang===4){img.src='https://svbsc.kaderwerk.pro/project696/media/696-w'+ids.indexOf(k.id)+'.webp';caption.textContent=names[ids.indexOf(k.id)]+' · 1/1'}
  else{const booster={2:'vorlage',4:'doppelpass',5:'doppelpack',8:'joker'}[k.id];
   img.src=booster?'project696/media/696-'+booster+'.webp':'fitness/'+exercises[k.id]+'.webp';caption.textContent=labels[k.id]+' · '+['','Common','Rare','Epic'][k.rang]}
  img.alt='';el.append(img,caption);return el;
 }
 const bonus=dlg.querySelector('.fi-bonus');bonus.tabIndex=-1;
 let revision=0;
 function sperre(){
  // Auch eine nachgelagerte Album- oder Booster-Abfrage kann den Zugriff verneinen.
  ++revision;loadingBook=false;wrestling=null;pendingBook=false;book.removeAttribute('aria-busy');
  returnToAlbum=null;grid.classList.remove('detail');
  gear.querySelectorAll('.fi-foil,.fi-held').forEach(el=>el.remove());
  face.textContent='';bonus.replaceChildren();grid.replaceChildren();
  info.textContent=jugend?'Für die B-Jugend verfügbar.':'Fit-Inn-Zugang erforderlich.';
  reveal(info);
 }
 async function load(key=null){
  if(!dlg.open||!valid())return;
  returnToAlbum=null;grid.classList.remove('detail');
  gear.querySelector('.fi-foil')?.remove();gear.querySelector('.fi-held')?.remove();face.textContent='';
  loadingBook=true;wrestling=null;pendingBook=false;book.removeAttribute('aria-busy');
  const request=++revision,current=()=>request===revision&&dlg.open&&valid();
  bonus.replaceChildren();info.textContent='Album wird geöffnet …';grid.replaceChildren();grid.style.removeProperty('display');
  let timer,packReceived=false;
  try{
   const timeout=new Promise((_,reject)=>{timer=setTimeout(reject,10000)});
   const state=await Promise.race([SVB.sb.rpc(jugend?'jugend_pump_pack':'fitinn_pack',{p_id:key}),timeout]);
   if(!current())return;
   if(state.error||!state.data)throw state.error;
   const pack=state.data;
   if(!Number.isSafeInteger(pack.coins)||pack.coins<0||
      (pack.naechstes&&(!Number.isInteger(pack.stufe)||!grades[pack.stufe]||!Number.isSafeInteger(pack.offen)||pack.offen<1))||
      (!pack.naechstes&&pack.offen>0))throw Error('Packstand unvollständig');
   packReceived=true;
   if(Number.isSafeInteger(pack.bonus_xp))onXP?.(pack.bonus_xp);
   const title=document.createElement('strong');title.textContent=pack.coins+' Fit-Inn-Coins · '+(pack.bonus_xp||0)+' Bonus-XP';
   const note=document.createElement('small');note.textContent='Ohne Einfluss auf die Laufwertung';
   bonus.append(title,note);
   if(!jugend&&pack.rest){
    const active=document.createElement('b');active.textContent='2× Minuten-XP · '+Math.floor(pack.rest/60)+':'+String(pack.rest%60).padStart(2,'0')+' übrig';bonus.append(active);
   }else if(!jugend&&pack.boost){
    const start=button('Doppelzeit aktivieren · 10 Min.',async()=>{
     if(!current()||!start.isConnected||start.disabled)return;
     start.disabled=true;let deadline;
     try{
      const answer=await Promise.race([SVB.sb.rpc('fi_doppelzeit',{p_id:pack.boost}),new Promise((_,reject)=>{deadline=setTimeout(reject,9000)})]);
      if(answer.error)throw answer.error;
      if(valid()&&dlg.open&&start.isConnected)load();
     }catch(error){
      if(!current()||!start.isConnected)return;
      if(error?.code==='42501'){sperre();return}
      start.textContent='Aktivierung erneut prüfen';start.disabled=false;
     }finally{clearTimeout(deadline)}
    });
    bonus.append(start);
   }
   if(!jugend&&pack.boost&&!pack.rest){
    const held=button('2× XP',()=>{if(current())reveal(bonus,held)});
    held.className='fi-held';held.setAttribute('aria-label','XP-Booster ansehen');gear.append(held);
   }
   if(pack.gewinn){
    const win=document.createElement('b');win.textContent='+'+pack.gewinn+' Coins'+(pack.pack_xp?' · +'+pack.pack_xp+' XP':'')+(ids.includes(pack.motiv)?' · '+names[ids.indexOf(pack.motiv)]+' 1/1':'');
    bonus.append(win);
   }
   if(pack.karten?.length){
    const deck=document.createElement('div');deck.className='fi-deck';deck.tabIndex=0;
    deck.append(...pack.karten.map(card));bonus.append(deck);
   }
   if(Number.isSafeInteger(pack.bonus_xp))face.textContent=pack.bonus_xp+' XP';
   if(pack.naechstes){
    const label=(grades[pack.stufe]?grades[pack.stufe]+' · ':'')+'Pack öffnen'+(pack.offen>1?' · '+pack.offen:'');
    const foil=button('',()=>{if(current())load(pack.naechstes)});
    foil.className='fi-foil';foil.dataset.grade=grades[pack.stufe]||'';
    foil.setAttribute('aria-label','696 Pump Club · '+label);
    const stamp=document.createElement('b');stamp.innerHTML='696 <em>PUMP CLUB</em>';
    foil.append(stamp);gear.append(foil);
    if(key)bonus.append(button('Zur Bank · weiteres Pack',back.onclick));
   }
   if(key)reveal(bonus);
   const guide=document.createElement('details');guide.innerHTML=jugend?
    '<summary>So funktionieren Packs</summary><div class="fi-deck"><article><b>Silber-Pack</b>Ein Pack pro bestätigtem Trainingstag in der B-Jugend. Athletik und Fit-Inn zählen.</article><article><b>Drei Karten</b>Die beste zuerst. Der Doppelpass gibt sofort 50 XP.</article><article><b>Unikate</b>2 % Chance pro Pack, solange Motive frei sind. Höchstens ein Unikat pro Pack.</article></div>':
    '<summary>So funktionieren Packs</summary><div class="fi-deck"><article><b>Training</b>Ein Pack pro Trainingstag mit gespeichertem Satz. Bestätigter Athletikkurs? Extra Silber-Pack.</article><article><b>Profil-Booster</b>+25, +50 oder +100 XP direkt beim Öffnen. Ein Trainingstag zählt 100 XP. Alle 500 XP steigst du auf.</article><article><b>Doppelzeit</b>Vor dem Training aktivieren. Jede volle Minute aus erfassten Satzzeiten gibt 2 statt 1 XP. Bis zu 10 Minuten je Tag. Restzeit bleibt erhalten.</article><article><b>Aufstieg</b>Nach 3, 6 und 9 Trainingstagen in den letzten 27 Tagen steigt dein Pack auf Silber, Gold und Legende.</article><article><b>Drei Karten</b>1/1-Chance je Pack bei freien Motiven in Bronze, Silber, Gold und Legende jeweils 1 / 2 / 3 / 5 %. Höchstens ein Unikat.</article><article><b>Je übriger Karte</b>Common · Rare · Epic<br>Bronze 80 / 17 / 3 %<br>Silber 65 / 27 / 8 %<br>Gold 45 / 39 / 16 %<br>Legende 20 / 50 / 30 %</article><article><b>Tracker</b>Apple Health oder Health Connect können Messwerte für deinen Trainingsvergleich liefern. Auch ohne Uhr kannst du alle Stufen erreichen.</article></div>';
   bonus.append(guide);
   if(pack.sammlung?.length){
    const collection=document.createElement('details');collection.innerHTML='<summary>Training · '+pack.sammlung.length+' / 9</summary><div class="fi-deck"></div>';
    collection.lastChild.append(...pack.sammlung.map(id=>card({id,rang:1+Math.floor(id/3)})));bonus.append(collection);
   }
   const {data,error}=jugend?{data:pack.unikate}:await Promise.race([SVB.sb.rpc('fitinn_moerlini_unikate',{}),timeout]);
   if(!current())return;
   if(error||!Array.isArray(data)||!fiWrestling.slots(data))throw error;
   const rows=ids.map(id=>data.find(r=>r.motiv===id)||{motiv:id,gezogen:false,meins:false});
   loadingBook=false;
   if(shared){
    // Die Bank behält die spielbaren Karten. Im Heft landen nur die zwölf
    // Wrestling-Unikate aus der bereits geprüften Antwort des eigenen Teams.
    wrestling=fiWrestling.slots(rows);
    if(!wrestling)throw Error('Unvollständiges Album');
    grid.style.display='none';info.textContent='';
    book.removeAttribute('aria-busy');
    if(pendingBook){pendingBook=false;book.click()}
    return;
   }
   function show(focus){
    if(!current())return;
    returnToAlbum=null;
    grid.replaceChildren();grid.classList.remove('detail');
    info.textContent=rows.filter(r=>r.meins).length+' von 12 gesammelt · '+rows.filter(r=>r.gezogen).length+' entdeckt';
    rows.forEach((r,i)=>{
     const nr=String(i+1).padStart(2,'0');
     if(!r.gezogen){const slot=document.createElement('span');slot.textContent=nr;slot.setAttribute('aria-label',nr+' · Unentdeckt');grid.append(slot);return}
     const img=new Image();img.referrerPolicy='no-referrer';img.src=new URL('project696/media/696-w'+i+'.webp',window.Capacitor?.isNativePlatform?.()||!/^https?:$/.test(location.protocol)||location.hostname==='localhost'?'https://svbsc.kaderwerk.pro/':document.baseURI).href;img.alt=names[i];img.onerror=()=>img.replaceWith(document.createTextNode(names[i]));
     const b=button('',()=>{
      if(!current())return;
      returnToAlbum=focus=>show(focus?i:null);
      grid.classList.add('detail');info.textContent=names[i]+' · 1/1 · '+(r.meins?'In deiner Sammlung':'Im Verein entdeckt');
      const back=button('Zur Übersicht',()=>show(i));grid.replaceChildren(img,back);back.focus();
     });
     b.append(img);b.setAttribute('aria-label',names[i]+(r.meins?' · In deiner Sammlung':' · Entdeckt'));if(r.meins)b.className='besitz';grid.append(b);
    });
    if(focus!=null)grid.children[focus].focus();
   }
   show();
  }catch(e){
   if(!current())return;
   if(e?.code==='42501'){sperre();return}
   loadingBook=false;book.removeAttribute('aria-busy');
   const unclear=key&&!packReceived;
   info.textContent=unclear?'Pack noch nicht bestätigt.':'Album gerade nicht verfügbar.';
   grid.append(button(unclear?'Dasselbe Pack erneut öffnen':'Erneut versuchen',()=>{
    if(current())load(unclear?key:null);
   }));
   if(pendingBook||!bonus.childElementCount)reveal(info);
   pendingBook=false;
  }finally{clearTimeout(timer)}
 }
 load();
};

window.svPackIntro=function(mode,uid,valid){
 const key='sv.moerlini.intro.1.'+mode+'.'+uid;
 if(!uid||!valid()||document.querySelector('.ml-guide[open]'))return;
 try{if(localStorage.getItem(key))return}catch{return}
 const fit=mode.endsWith('fit'),youth=mode.startsWith('jugend');
 const steps=mode==='jugendpumpfit'?
 [['Silber-Pack','Pro bestätigtem Trainingstag mit Athletik oder Fit-Inn bekommst du ein Pack.','studio'],
 ['Drei Karten','Die beste kommt zuerst. Der Doppelpass gibt sofort 50 XP.','doppelpack'],
 ['Mörlini','2 % Chance auf ein Unikat pro Pack, solange Motive frei sind.','joker']]:
 mode==='jugendfit'?
 [['Dein Training','Wähle Training oder Ruhetag.','studio'],['Dein Gefühl','Sag, wie es dir geht. Eine Pause ist okay.','puls'],['Mörlini','Deine Karten bleiben beim Teamwechsel im Album.','joker']]:
 [[fit?'Ab ins Studio':'Auf die Strecke',fit?'Training mit einem Satz abschließen. Beim Kurs zählt die bestätigte Teilnahme.':youth?'Tagesstrecke eintragen. Jeder Lauftag bringt ein Motiv.':'Lauf speichern und dein Pack im Club öffnen.',''+(fit?'studio':'bahn')],
 [fit?'Drei Karten':'Pack öffnen',fit?'Die beste kommt zuerst. Pro Pack höchstens ein Unikat.':youth?'Öffne dein Startpack und danach deine Tagespacks.':'Gold zählt für die Laufwertung. Fit-Inn-Coins bleiben separat.','doppelpack'],
 ['Mörlini',youth?'Jedes Bomber-Unikat gibt es nur einmal im ganzen Verein.':fit?'Kraft und Ausdauer findest du auf der Bank.':'Entdecke die Bomber-Karten in deiner Sammlung.','joker']];
 if(!window.Capacitor?.isNativePlatform?.()&&['default','denied'].includes(window.Notification?.permission))
  steps.push(['Nichts verpassen','Mitteilungen erinnern dich an Termine. Du kannst sie in den Einstellungen aktivieren.','team']);
 const dlg=document.createElement('dialog');dlg.className='ml-guide';dlg.setAttribute('aria-label',fit?'Training entdecken':'Run Club entdecken');
 dlg.innerHTML='<header><b></b><button type="button" aria-label="Überspringen">×</button></header><div></div><footer><output aria-live="polite"></output><button type="button">Weiter →</button></footer>';
 dlg.querySelector('b').textContent=fit?'696 PUMP CLUB':'696 RUN CLUB';
 const rail=dlg.querySelector('div'),next=dlg.querySelector('footer button'),status=dlg.querySelector('output');
 for(const [title,copy,art] of steps){
  const slide=document.createElement('section');slide.innerHTML='<img alt="" src="project696/media/696-'+art+'.webp"><h2>'+title+'</h2><p>'+copy+'</p>';rail.append(slide);
 }
 document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);
 const done=()=>{try{localStorage.setItem(key,'1')}catch{}dlg.close()};
 dlg.onclose=()=>{clearInterval(watch);dlg.remove()};
 dlg.oncancel=e=>{e.preventDefault();done()};dlg.querySelector('header button').onclick=done;
 const current=()=>Math.round(rail.scrollLeft/rail.clientWidth);
 rail.onscroll=()=>{status.textContent=(current()+1)+' / '+steps.length;next.textContent=current()===steps.length-1?'Los geht’s':'Weiter →'};
 rail.onscroll();
 next.onclick=()=>{if(current()===steps.length-1)return done();rail.scrollTo({left:rail.clientWidth*(current()+1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
};

window.svKontoAlbum=async function(valid,wrestling,source){
 if(!valid()||document.querySelector('.ml-konto[open]'))return;
 if(window.sv696AlbumStart)return window.sv696AlbumStart(valid,window.__SVBC_USER?.id||window.SVBC?.user?.id||(typeof SVU!=='undefined'&&SVU?.id)||'verein',wrestling,source);
 const dlg=document.createElement('dialog');dlg.className='ringbuch ml-konto';dlg.setAttribute('aria-label','Mörlini');
 dlg.innerHTML='<header><b>Mörlini</b><button type="button" aria-label="Schließen">×</button></header><output>Album wird geöffnet …</output>';
 dlg.querySelector('button').onclick=()=>dlg.close();document.body.append(dlg);dlg.showModal();
 const watch=setInterval(()=>{if(!valid())dlg.close()},400);let timer;
 let cancel;
 dlg.onclose=()=>{clearInterval(watch);cancel?.();dlg.remove()};
 const status=dlg.querySelector('output');
 async function load(){
 if(!dlg.open||!valid())return;
 status.textContent='Album wird geöffnet …';
 try{
  const {data,error}=await Promise.race([SVB.sb.rpc('ml_konto',{}),new Promise((_,no)=>{cancel=no;timer=setTimeout(no,8000)})]);
  if(!dlg.open||!valid())return;
  if(error||!data)throw error;
  const ids=['fussballgott','fallrueckzieher','flutlicht','panenka','libero','kanone','zauberer','titelheld','regentanz','koenig','trick','samba'];
  dlg.querySelector('output').textContent='Bomber · '+data.unikate.filter(x=>x.meins).length+' von '+ids.length+' Unikaten';
  const page=document.createElement('section');dlg.append(page);
  function slot(id,index,seen,own){
   const el=document.createElement(seen?'button':'span');page.append(el);
   if(!seen){el.textContent=String(index+(id==='silvester'?3:1)).padStart(2,'0');el.setAttribute('role','img');el.setAttribute('aria-label','Noch nicht gesammelt');return}
   const special=id==='neujahr2027',ny=id==='silvester',ring=id.startsWith('w');
   const im=new Image();
   im.src=special?'https://svbsc.kaderwerk.pro/project696/media/696-null.webp?v=1134':(window.Capacitor?.isNativePlatform?.()?'https://svbsc.kaderwerk.pro/':'')+'project696/media/696-'+(ny?'silvester-26':id)+'.webp';
   if(ny){im.style.objectFit='cover';im.style.objectPosition=index*50+'% center';im.style.aspectRatio='2 / 3'}
   const title=special?'Fresh New Start':id==='dreikoenige'?'Drei Könige':ny?['Raketenstart','Bleifüße','Katerlauf'][index]:ring?fiWrestling.names[index]:['Frankreich 98','Brasilien 02','Holland 88 · Volley','Deutschland 90','Kolumbien 90','Italien 94','England 02','Argentinien 86','Holland 88 · Kopfball','Portugal 04','Brasilien 02 · Trick','Brasilien 70'][index];
   im.alt=title+' · '+(own?'In deiner Sammlung':'Im Verein entdeckt');el.append(im);
   if(own)el.className='besitz';
   el.onclick=()=>{const view=document.createElement('dialog');view.className='ringbuch';view.innerHTML='<section class="detail"><button type="button">Zurück</button></section>';
    view.querySelector('section').prepend(im.cloneNode(),document.createTextNode(im.alt));view.querySelector('button').onclick=()=>view.close();view.onclose=()=>view.remove();dlg.append(view);view.showModal();if(special)window.sv696Folie?.(view.querySelector('img'))};
  }
  function reserve(start){for(let i=start;i<12;i++)slot('',i,false,false)}
  chapter('Icons');
  ids.forEach((id,i)=>{const a=data.unikate.find(x=>x.motiv===id);slot('u'+i,i,a?.entdeckt,a?.meins)});
  function chapter(title){
   const heading=document.createElement('h2');heading.textContent=title;heading.style.gridColumn='1/-1';page.append(heading);
  }

  if(!Array.isArray(wrestling)){
  chapter('Sonderkarten · Winter');
  slot('neujahr2027',0,data.neujahr2027===true,data.neujahr2027===true);
  slot('dreikoenige',1,data.dreikoenige2027===true,data.dreikoenige2027===true);

  for(let i=0;i<3;i++)slot('silvester',i,data.silvester2026===true,data.silvester2026===true);
  reserve(5);
  for(const name of ['Frühling','Sommer','Herbst']){chapter('Sonderkarten · '+name);reserve(0)}
  }else{
  chapter('Kraft und Ausdauer');
  for(let i=0;i<12;i++){
   const found=Array.isArray(data.wrestling)&&data.wrestling.find(r=>r?.motiv===fiWrestling.ids[i]);
   slot('w'+i,i,found?.gezogen===true,found?.meins===true);
  }

  }
 }catch{
  if(!dlg.open||!valid())return;
  dlg.querySelector('section')?.remove();
  status.textContent='Album gerade nicht verfügbar.';
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='Erneut versuchen';retry.className='ml-retry';
  retry.onclick=()=>{
   if(!retry.isConnected||!valid())return;
   dlg.querySelector('header button').focus({preventScroll:true});
   retry.remove();load();
  };
  status.after(retry);
 }finally{cancel=null;clearTimeout(timer)}
 }
 await load();
};

window.svAlbumEinstieg=function(app,current){
 const user=current(),owner=user?.id,young=!!user?.jugend_spieler;
 const allowed=()=>{const u=current();return !!owner&&!window.__svbcOut&&u?.id===owner&&u.role==='spieler'&&!u.anfrage&&u.active!==false&&!!u.jugend_spieler===young};
 const old=app.parentNode.querySelector('[data-ml-profil]');
 if(old?.mlValid?.()&&allowed())return;
 old?.remove();
 if(!allowed())return;
 const row=document.createElement('section');row.className='editsec';row.dataset.mlProfil='';
 row.innerHTML='<h4>Mörlini</h4>';
 const valid=row.mlValid=()=>row.isConnected&&allowed();
 function entry(label,open){
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.setAttribute('aria-haspopup','dialog');
  btn.onclick=()=>{if(valid())open()};row.append(btn);
 }
 entry('696 Run Club',()=>window.svKontoAlbum(valid));
 app.before(row);
 if(young)return;
 const seasons=document.createElement('details');
 seasons.innerHTML='<summary>Meine Saisons</summary><div aria-live="polite"></div>';
 row.append(seasons);
 let request=0;
 seasons.ontoggle=async()=>{
  const seq=++request,body=seasons.lastElementChild;
  body.replaceChildren();
  if(!seasons.open||!valid())return;
  body.textContent='Lädt …';
  try{
   const {data,error}=await SVB.sb.rpc('meine_sportjahre',{p_konto:owner});
   if(!valid()||seq!==request)return;
   if(error||!Array.isArray(data))throw Error();
   body.textContent=data.length?'Laufchallenge & Fit-Inn · Juli bis Juni':'Noch keine bestätigten Trainingstage.';
   for(const s of data){
    const title=document.createElement('h4'),line=document.createElement('p');
    title.textContent=s.jahr+'/'+String(s.jahr+1).slice(-2)+' · '+s.tage+' aktive Tage';
    line.textContent=(s.meter/1000).toLocaleString('de-DE',{maximumFractionDigits:2})+' km · '+s.laeufe+' Läufe · '+s.gymtage+' Studiotage · '+s.wochen+' aktive Wochen';
    body.append(title,line);
   }
  }catch{if(valid()&&seq===request)body.textContent='Verlauf gerade nicht erreichbar.'}
 };
 SVB.sb.rpc('fitinn_mein_verlauf').then(({data,error})=>{
  if(error||!valid()||!Number.isSafeInteger(data?.einheiten)||!Number.isSafeInteger(data?.bonus_xp))return;
  const slot=document.createElement('div');slot.dataset.fitXp='';
  function update(bonus){
   if(!valid()||!Number.isSafeInteger(bonus))return;
