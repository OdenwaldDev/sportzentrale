if(typeof mt100Oeffnen === 'function'){ const _mo149 = mt100Oeffnen; mt100Oeffnen = async function(){ if(!jkIstKind()) return _mo149.apply(this, arguments); jkSeite(); await jkLaden(true); jkSeite(); }; }
if(typeof svCockpit === 'function'){ const _ck149 = svCockpit; svCockpit = function(){ const r = _ck149.apply(this, arguments); try{ if(jkIstKind()){ jkKarte(); jkLaden().then(jkKarte); } }catch(e){} return r; }; }

async function jkStart(){ try{ if(svRole() !== 'spieler' || !SVU || !SVU.id) return; const vorher = jkIstKind();
    const d = await jkLaden(true); const kind = !!(d && (d.ok || d.grund === 'kein_team'));
    if(d && d.grund === 'fehler') return;
    try{ localStorage.setItem(jkKey(), kind ? '1' : '0'); }catch(e){}
    if(kind !== vorher){ if(kind) jkAnwenden(); try{ if(typeof svBuildTabbar === 'function') svBuildTabbar(); }catch(e){} try{ if(typeof htRender === 'function') htRender(); }catch(e){} }
    jkZeichnen();
    if(kind&&typeof pushEinstieg==='function')pushEinstieg();
  }catch(e){ console.warn('Jugendkonto', e); } }
try{ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(jkStart, 1200)); else setTimeout(jkStart, 1200); }catch(e){}

/* ---------- Trainer: einladen, Stand im Kader, Einwilligung ansehen ---------- */
const jkJugend = m => !!m && !['h1', 'h2'].includes(m);
async function jkStand(m, neu){ const uid=SVU?.id;
  if(!uid||!jkJugend(m)) return {};
  if(JK.standUid!==uid){JK.stand={};JK.standAm={};JK.standUid=uid}
  const cache=JK.stand;
  if(JK.stand[m] && !neu && Date.now() - (JK.standAm[m] || 0) < 30000) return JK.stand[m];
  try{ const { data, error } = await SVB.sb.rpc('jugend_einladungen_stand', { p_m:m }); if(error) throw error;
    if(cache!==JK.stand||uid!==SVU?.id)return {};
    const o = {}; (data || []).forEach(x => { o[x.spieler] = x; }); JK.stand[m] = o; JK.standAm[m] = Date.now(); }catch(e){ if(cache!==JK.stand||uid!==SVU?.id)return {};JK.stand[m] = JK.stand[m] || {}; }
  return JK.stand[m]; }
function jkStufe(x){ if(!x) return ['', 'Nicht eingeladen'];
  if(x.konto) return x.konto.angemeldet ? ['ok', 'In der App'] : ['halb', 'Einwilligung da, noch nicht angemeldet'];
  const e = x.einladung; if(!e) return ['', 'Nicht eingeladen'];
  if(e.abgelaufen) return ['alt', 'Link abgelaufen'];
  return ['offen', e.geoeffnet ? 'Eltern haben den Link geöffnet' : 'Eingeladen, wartet auf die Eltern']; }
function jkLink(tok){ return svBasis() + 'eltern.html#t=' + tok; }
function jkText(vor, link, bis){ return `Hallo, ${vor} kann ab sofort in unserer Vereins-App sehen, wann Training und Spiele sind, und selbst zu- oder absagen. Dafür braucht es eure Einwilligung als Eltern. Bitte öffnet den Link, lest kurz durch und unterschreibt am Handy:\n${link}\n\nDer Link gilt bis zum ${new Date(bis).toLocaleDateString('de-DE')} und nur für ${vor}. Danach bekommt ${vor} eine Mail zum Anmelden.`; }

function jkTreffer696(name,kader){
 const norm=s=>s.normalize('NFC').toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss').normalize('NFD').replace(/[^a-z0-9]/g,'');
 const dist=(a,b)=>{
  let d=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=0;i<a.length;i++){
   const next=[i+1];
   for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,d[j+1]+1,d[j]+Number(a[i]!==b[j])));
   d=next;
  }
  return d[b.length];
 };
 const n=norm(name);
 return kader.map(v=>({...v,d:n?Math.min(dist(n,norm(v.vor+v.nach)),dist(n,norm(v.nach+v.vor))):999})).sort((a,b)=>a.d-b.d);
}
function jkRechte696(owner){
 return !!owner&&owner===SVU?.id&&!window.__svbcOut&&SVR.loaded&&SVR.konto==='svbc-rechte-'+owner&&svDarf('team:b');
}
function jkAnfragen696(B,direkt=false,onReady=null,anfrageId=null){
 const owner=SVU?.id,box=document.createElement('section');
 const valid=()=>jkRechte696(owner)&&(direkt?B.open&&svrTeams().some(t=>t.id==='b'):SVT.team==='b');
 if(!valid())return;
 B.querySelector('[data-jugendanfragen]')?.remove();box.dataset.jugendanfragen='';if(direkt)B.querySelector('.jk-inbox').replaceChildren(box);else B.prepend(box);
 if(direkt)box.textContent='Anfragen werden geladen …';
 let busy=false,again=false,edited=false,unklar=null;
 let supersede=null;
 const notices=onReady?[{ready:onReady,target:anfrageId}]:[];
 if(direkt){
  box.onchange=()=>{edited=true};
  B.jkMore=(ready,target=null)=>{
   if(!valid()||!box.isConnected)return;
   const duplicate=ready?.meldungen&&notices.some(n=>n.target===target&&n.ready.meldungen===ready.meldungen);
   if(duplicate&&busy&&target===anfrageId)return;
   if(ready&&!duplicate)notices.push({ready,target});
   // Offene Entscheidung zuerst lesen. Weitere Pushs bleiben bis zur Anzeige ungelesen.
   if(unklar)return;
   anfrageId=target;
   if(busy){again=true;supersede?.(target);return}
   if(edited||box.querySelector('select:disabled')){
    const button=box.querySelector('button');
    if(button)button.textContent='Neue Anfragen laden';
    return;
   }
   return refresh();
  };
 }
 function showReceipt(receipt){
  if(!receipt)return;
  const status=document.createElement('div'),who=document.createElement('strong');
  status.className='jk-receipt';status.setAttribute('role','status');
  who.textContent=receipt.name||'Entscheidung gespeichert';
  status.append(who,document.createTextNode(receipt.message));
  const head=box.querySelector('.jk-requests-head');
  if(head)head.after(status);else box.prepend(status);
 }
 async function refresh(id=null,spieler=null,vorab=false,name=null,receipt=null){
  if(busy||!box.isConnected||!valid())return;
  busy=true;box.inert=true;
  const received=notices.length,target=anfrageId;
  try{
   let timer,result;
   const head=box.querySelector('.jk-requests-head b');
   if(head&&id!==null)head.textContent='Entscheidung wird gespeichert …';
   try{
    // Nur Lesevorgänge ablösen. Eine Entscheidung muss ihre Rückmeldung behalten.
    const controller=id===null&&typeof AbortController==='function'?new AbortController():null;
    const query=SVB.sb.rpc('j696_trainer',{p_id:id,p_spieler:spieler});
    const pending=[
     controller&&typeof query.abortSignal==='function'?query.abortSignal(controller.signal):query,
     new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('timeout'));controller?.abort()},15000)})
    ];
    if(id===null)pending.push(new Promise(resolve=>{
     supersede=next=>{if(next!==target){resolve(null);controller?.abort()}};
    }));
    result=await Promise.race(pending);
    if(result===null&&again)return;
   }finally{supersede=null;clearTimeout(timer)}
   const {data,error}=result;
   if(!box.isConnected||!valid())return;
   if(error)throw error;
   // Die RPC liefert nach einer Entscheidung nur noch offene Anfragen.
   // Eine unvollständige oder widersprüchliche Antwort ist keine Bestätigung.
   if(!Array.isArray(data?.anfragen)||!Array.isArray(data.kader)||
      data.anfragen.some(a=>!a?.id||typeof a.name!=='string'||a.id===id)||
      data.kader.some(v=>!v?.id||typeof v.vor!=='string'||typeof v.nach!=='string')){
    throw Error('Ungültiger Freigabestand');
   }
   if(id!==null)receipt={id,name,message:spieler?(vorab?'Zugehörigkeit bestätigt. Die Eltern können jetzt unterschreiben.':'App-Zugang freigegeben.'):'Anfrage abgelehnt.'};
   // Nur das zuletzt angeforderte Ziel anzeigen. Eine gerade gespeicherte
   // Entscheidung wird im Folgeabruf als Rückmeldung mitgegeben.
   if(again&&target!==anfrageId)return;
   const shortcut=box.closest('#panel-teams')?.querySelector('[data-b-freigaben]');
   if(shortcut)shortcut.textContent=data.anfragen.length?'App-Anfragen prüfen · '+data.anfragen.length:'App-Anfragen prüfen';
   const rows=target==null?data.anfragen:data.anfragen.filter(a=>a.id===target);
   box.innerHTML='<div class="jk-requests-head"><b>'+(target==null?(rows.length?'App-Anfragen · '+rows.length:'Anfragen'):'App-Anfrage')+'</b><button type="button" class="btn sm" aria-label="Aktualisieren" title="Aktualisieren">Aktualisieren</button></div>';
   box.querySelector('button').onclick=()=>refresh();
   showReceipt(receipt);
   if(!rows.length&&(target==null||target!==receipt?.id)){
    const status=document.createElement('p');status.setAttribute('role','status');
    status.textContent=target!=null?'Diese Anfrage ist bereits bearbeitet oder abgelaufen.':'Keine offenen Anfragen.';
    box.append(status);
   }else if(id!==null&&!data.anfragen.length)box.insertAdjacentHTML('beforeend','<p>Keine offenen Anfragen.</p>');
   for(const a of rows){
    const cards=jkTreffer696(a.name,data.kader),first=cards[0];
    const clean=s=>s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
    const eindeutig=first?.d===0&&cards[1]?.d!==0&&/^\d{4}$/.test(a.jahr)&&Number(first.jahr)===Number(a.jahr)
     &&first.vor?.trim()&&first.nach?.trim();
    const namen=eindeutig?[first.vor+' '+first.nach,first.nach+' '+first.vor]:[];
    const exact=namen.some(n=>clean(n)===clean(a.name));
    // Nur deutsche Ersatzschreibweisen. Wortgrenzen und Bindestriche bleiben erhalten.
    const ersatz=s=>clean(s).replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss');
    const variante=!exact&&namen.some(n=>ersatz(n)===ersatz(a.name));
    const row=document.createElement('article');row.className='card jk-request';
    row.innerHTML='<b>Kennst du '+jkE(a.name)+'?</b>'+
     '<div class="jk-request-meta">Jahrgang '+jkE(a.jahr||'unbekannt')+
     (a.vorab?'<span class="jk-eltern offen">Elternunterschrift offen</span>':a.datum?'<span class="jk-eltern">Eltern haben unterschrieben</span>Geburtsdatum: '+jkE(a.datum)+(a.telefon?'<br>Handy endet auf '+jkE(String(a.telefon).slice(-4)):''):'')+'</div>'+
     (first?.d===1&&cards[1]?.d!==1&&Number(first.jahr)===Number(a.jahr)&&a.jahr?'<p>Ähnliche Schreibweise · '+jkE(first.vor+' '+first.nach)+' · Jahrgang passt. Bitte persönlich prüfen.</p>':exact||variante?'':'<p>Bitte gleiche die Angaben persönlich mit dem Spieler ab.</p>')+
     '<label class="jk-f">Spieler im B-Kader<select><option value="">Spieler auswählen</option>'+
     cards.map((v,i)=>'<option value="'+jkE(v.id)+'" '+((exact||variante)&&!i?'selected':'')+'>'+jkE(v.vor+' '+v.nach+(v.jahr?' · '+v.jahr:''))+'</option>').join('')+'</select></label>'+
     '<small></small><div class="btnrow"><button class="btn" type="button">Ja, gehört zu uns</button><button class="btn sm" type="button">Ablehnen</button></div>';
    const sel=row.querySelector('select'),[yes,no]=row.querySelectorAll('button');
    const chosen=document.createElement('span');
    chosen.className='jk-selection';chosen.setAttribute('aria-hidden','true');
    sel.after(chosen);
    sel.onchange=()=>{
     chosen.textContent=sel.selectedOptions[0]?.textContent||'Spieler auswählen';
     yes.disabled=!sel.value;
     const selected=cards.find(v=>String(v.id)===sel.value);
     const meta=row.querySelector('small');
     meta.dataset.mismatch=String(!!(selected?.jahr&&a.jahr&&Number(selected.jahr)!==Number(a.jahr)));
     meta.textContent=meta.dataset.mismatch==='true'?'Jahrgang weicht ab. Bitte vor der Bestätigung prüfen.':!sel.value?'Fehlt der Spieler? Nimm ihn zuerst in den Kader auf.':exact&&sel.value===first.id?'Name und Jahrgang stimmen überein.':variante&&sel.value===String(first.id)?'Schreibvariante · Jahrgang stimmt überein.':'Manuell ausgewählt · bitte persönlich prüfen.';
    };sel.onchange();
    const check=document.createElement('div');row.append(check);
    function fragen(positiv){
     const ziel=positiv?sel.value:null;
     if(positiv&&!ziel)return;
     sel.disabled=yes.disabled=no.disabled=true;
     // Nur vorher aktive Bedienelemente außerhalb der Bestätigung wieder freigeben.
     const andere=[...box.querySelectorAll('button:enabled,select:enabled')].filter(el=>!row.contains(el));
     andere.forEach(el=>el.disabled=true);
     check.dataset.decision=positiv?'yes':'no';
     check.innerHTML='<p></p><button type="button" class="btn">Bestätigen</button> <button type="button" class="btn sm">Zurück</button>';
     check.firstChild.textContent=positiv?(a.vorab?'Gehört '+sel.selectedOptions[0].textContent+' zur B-Jugend? Der Zugang bleibt bis zur Elternunterschrift geschlossen.':'Identität geprüft? App-Zugang für '+sel.selectedOptions[0].textContent+' freigeben?'):'Anfrage von '+a.name+' ablehnen?';
     if(positiv&&(!exact||ziel!==String(first.id))){
      check.firstChild.textContent='Anfrage von '+a.name+' ('+(a.jahr||'Jahrgang unbekannt')+') dem Kaderplatz '+sel.selectedOptions[0].textContent+' zuordnen? '+(a.vorab?'Zugang erst nach Elternunterschrift.':'Der App-Zugang wird freigegeben.');
     }
     check.children[1].onclick=()=>refresh(a.id,ziel,a.vorab,a.name);
     check.children[2].onclick=()=>{check.replaceChildren();andere.forEach(el=>el.disabled=false);sel.disabled=no.disabled=false;sel.onchange();(positiv?yes:no).focus()};
     // Enter vom ersten Schritt darf die Entscheidung nicht gleich auslösen.
     check.firstChild.tabIndex=-1;
     check.firstChild.focus();
    }
    yes.onclick=()=>fragen(true);no.onclick=()=>fragen(false);
    box.append(row);
   }
   let all;
   if(data.anfragen.length>rows.length){
    all=document.createElement('button');all.type='button';all.className='btn sm';
    all.textContent='Alle Anfragen anzeigen';
    all.onclick=()=>{anfrageId=null;void refresh()};
    box.append(all);
   }
   if(direkt)B.scrollTop=0;
   edited=false;
   // Mehrere Tipps während der Bestätigung: Nur tatsächlich angezeigte Ziele quittieren.
   for(const notice of notices.splice(0,unklar?notices.length:received)){
    if(notice.target===target||target===null&&rows.some(r=>r.id===notice.target))void notice.ready();
    else notices.push(notice);
   }
   unklar=null;
   // Auch nach der zweiten Anfrage alle übrigen Push-Ziele erreichbar halten.
   const next=notices[0];
   if(direkt&&next){
    const button=document.createElement('button');
    button.type='button';button.className='btn sm';button.textContent='Nächste Anfrage';
    button.dataset.jkNext='';
    button.onclick=()=>{
     if(!valid()||busy||unklar||!button.isConnected||button.disabled)return;
     anfrageId=next.target;
     void refresh();
    };
    if(!rows.length){
     button.classList.add('jk-next');
     if(all&&data.anfragen.length===1&&data.anfragen[0].id===next.target)all.replaceWith(button);
     else if(all)all.before(button);
     else box.append(button);
    }else box.querySelector('.jk-requests-head').after(button);
   }
  }catch(e){if(box.isConnected&&valid()){
   box.innerHTML='<p role="status"></p><button class="btn sm">Erneut laden</button>';
   const known=/^Es gibt bereits|^Anfrage bereits|^Bitte zuerst/.test(e?.message);
   if(id!==null&&!known&&!receipt){
    unklar={id,name};anfrageId=id;again=false;
   }
   const uncertain=!!unklar;
   const status=box.querySelector('p'),retry=box.querySelector('button');
   if(uncertain){
    status.className='jk-uncertain';
    const title=document.createElement('strong'),who=document.createElement('span');
    title.textContent='Bestätigung fehlt';
    who.textContent=unklar.name||'App-Anfrage';
    status.append(who,title,'Prüfe, ob die Anfrage noch offen ist. Deine Entscheidung wird dabei nicht erneut gesendet.');
    retry.textContent='Status prüfen';
    retry.classList.add('jk-next');
    if(direkt){
     status.id='jk-check-status';
     retry.setAttribute('aria-describedby',status.id);
     queueMicrotask(()=>{if(valid()&&retry.isConnected&&!busy&&retry.closest('dialog[open]'))retry.focus()});
    }
   }else status.textContent=known?e.message:'Anfragen gerade nicht verfügbar.';
   showReceipt(receipt);
   // Nach einem Verbindungsabbruch ausschließlich lesen. Keine automatische zweite Entscheidung.
   retry.onclick=()=>refresh();
   edited=false;
  }}finally{busy=false;box.inert=false;if(again){again=false;void refresh(null,null,false,null,receipt)}}
 }
 return refresh();
}

function jkDirekt696(onReady,anfrageId=null){
 const owner=SVU?.id;
 const prev=document.querySelector('dialog.jk-direkt696[open]');
 if(!jkRechte696(owner)||!svrTeams().some(t=>t.id==='b')){
  prev?.close();
  return;
 }
 if(prev&&prev.jkOwner===owner)return prev.jkMore?.(onReady,anfrageId);
 if(prev)prev.close();
 const dlg=document.createElement('dialog');
 dlg.jkOwner=owner;
 dlg.className='jk-direkt696';dlg.id='jkFreigabe';dlg.setAttribute('aria-label','B-Jugend · App-Anfragen');
 dlg.innerHTML='<header><b>B-Jugend</b><button type="button" class="btn sm" aria-label="Schließen" title="Schließen">Schließen</button></header><div class="jk-inbox"></div>';
 document.body.append(dlg);
 dlg.querySelector('button').onclick=()=>dlg.close();
 const guard=setInterval(()=>{
  if(!dlg.isConnected||!dlg.open){clearInterval(guard);return}
  if(!jkRechte696(owner)||!svrTeams().some(t=>t.id==='b')){
   clearInterval(guard);dlg.close();dlg.remove();
  }
 },500);
 dlg.addEventListener('close',()=>{clearInterval(guard);dlg.remove()},{once:true});
 dlg.showModal();
 return jkAnfragen696(dlg,true,onReady,anfrageId);
}

if(typeof svtKader === 'function'){ const _k149 = svtKader; svtKader = function(B){ const r = _k149.apply(this, arguments);
    try{ const m = SVT.team; if(jkJugend(m)) jkStand(m).then(S => { if(SVT.team !== m) return;
        // Tabelle am Rechner, Karten am Handy (svm25)
        B.querySelectorAll('[data-svtp]').forEach(tr => { const x = S[tr.dataset.svtp], st = jkStufe(x); if(!st[0] || tr.querySelector('.jk-tag')) return;
          const td = tr.matches('tr') ? tr.children[1] : tr.querySelector('.svt-kb b'); if(td) td.insertAdjacentHTML('beforeend', ` <span class="svt-tag jk-tag jk-${st[0]}" title="${jkE(st[1])}">${st[0] === 'ok' ? 'App' : st[0] === 'halb' ? 'App bald' : 'Eingeladen'}</span>`); }); }); }catch(e){}
    return r; }; }

if(typeof svtSpielerModal === 'function'){ const _sm149 = svtSpielerModal; svtSpielerModal = async function(sid){ const p = _sm149.apply(this, arguments);
    try{ const m = SVT.team; if(jkJugend(m)){ const M = document.getElementById('modal'), br = M && M.querySelector('.btnrow');
        if(br && !M.querySelector('#jkBox')){ br.insertAdjacentHTML('afterend', '<div class="jk-box" id="jkBox"><p class="note">Lade App-Stand …</p></div>'); jkBox(sid, m); } } }catch(e){}
    return p; }; }
async function jkBox(sid, m, neu){ const B = document.getElementById('jkBox'); if(!B) return; const k = (SVT.K || []).find(x => x.spieler === sid), v = (k && k.vereinsspieler) || {};
  const S = await jkStand(m, neu), x = S[sid], st = jkStufe(x); if(!document.getElementById('jkBox')) return;
  const e = x && x.einladung;
  B.innerHTML = `<h4 class="svt-h4">${SVI('phone')} Eigene App</h4><p class="note"><span class="jk-dot jk-${st[0] || 'nein'}"></span> ${jkE(st[1])}${e && !x.konto ? ` · eingeladen am ${new Date(e.am).toLocaleDateString('de-DE')}` : ''}${x && x.konto && e && e.eltern ? ` · Einwilligung von ${jkE(e.eltern)}` : ''}</p>
    <div class="btnrow">${x && x.konto ? `<button class="btn sm ghost" id="jkEw" type="button">${SVI('shield')} Einwilligung ansehen</button>`
      : `<button class="btn sm" id="jkNeu" type="button">${SVI('send')} ${e && !e.abgelaufen ? 'Neuen Link' : 'In die App einladen'}</button>${e && !e.abgelaufen ? '<button class="btn sm ghost" id="jkWeg" type="button">Einladung zurückziehen</button>' : ''}`}</div>
    <div id="jkForm"></div>`;
  const ew = B.querySelector('#jkEw'); if(ew) ew.onclick = () => jkEinwilligung(sid, v);
  const wg = B.querySelector('#jkWeg'); if(wg) wg.onclick = async () => { try{ const { error } = await SVB.sb.rpc('jugend_einladung_zurueck', { p_spieler:sid, p_m:m }); if(error) throw error; kToast('Der Link gilt nicht mehr.'); jkBox(sid, m, true); }catch(err){ kToast(String(err.message || err)); } };
  const nu = B.querySelector('#jkNeu'); if(nu) nu.onclick = () => { const F = B.querySelector('#jkForm');
    F.innerHTML = `<p class="note">${jkE(v.vorname || 'Das Kind')} bekommt ein eigenes Konto und sieht nur die Termine der Mannschaft. Vorher unterschreiben die Eltern über einen Link die Einwilligung, die wir für jedes Kind ablegen.</p>
      <label class="jk-f">E-Mail der Eltern (freiwillig, wird im Formular vorausgefüllt)<input type="email" id="jkMail" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120" placeholder="name@beispiel.de"></label>
      <div class="btnrow"><button class="btn sm" id="jkLos" type="button">Link für die Eltern erstellen</button></div>`;
    F.querySelector('#jkLos').onclick = async () => { const b = F.querySelector('#jkLos'); b.disabled = true;
      try{ const { data, error } = await SVB.sb.rpc('jugend_einladen', { p_spieler:sid, p_m:m, p_eltern_mail:F.querySelector('#jkMail').value || null }); if(error) throw error;
        const link = jkLink(data.token), txt = jkText(v.vorname || 'Euer Kind', link, data.gueltig_bis);
        F.innerHTML = `<div class="linkbox"><code>${jkE(link)}</code><div class="btnrow"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${SVI('chat')} Per WhatsApp an die Eltern</a><button class="btn ghost" id="jkKo" type="button">${SVI('copy')} Text kopieren</button></div>
          <p class="note small">Der Link gilt 30 Tage und nur für ${jkE(v.vorname || 'dieses Kind')}. Ein neuer Link macht den alten ungültig.</p></div>`;
        F.querySelector('#jkKo').onclick = () => kCopy(txt); JK.standAm[m] = 0; jkStand(m, true); }
      catch(err){ b.disabled = false; kToast(String(err.message || err)); } }; }; }

async function jkEinwilligung(sid, v){
  let d = null; try{ const r = await SVB.sb.rpc('jugend_einwilligung_zeigen', { p_spieler:sid }); if(r.error) throw r.error; d = r.data; }catch(e){ kToast(String(e.message || e)); return; }
  if(!d){ kToast('Für dieses Kind ist keine Einwilligung abgelegt.'); return; }
  const T = d.text || {}, am = new Date(d.am).toLocaleString('de-DE', { dateStyle:'long', timeStyle:'short' });
  const html = `<h2 style="margin:0 0 6px">${jkE(T.titel)}</h2><p class="note">Fassung ${jkE(d.fassung)} · abgelegt am ${jkE(am)}</p>
    ${(T.absaetze || []).map(a => `<p>${jkE(a)}</p>`).join('')}<ul>${(T.haken || []).map(h => `<li>${jkE(h)} <b>bestätigt</b></li>`).join('')}</ul>
    <p><b>Kind:</b> ${jkE(d.kind)} (${jkE(d.mannschaft)})<br><b>Elternteil:</b> ${jkE(d.eltern_name)}, ${jkE(d.eltern_mail)}<br><b>Anmeldung mit:</b> ${jkE(d.kind_mail)}</p>
    <p><b>Unterschrift:</b><br><img src="${jkE(d.unterschrift)}" alt="Unterschrift" style="max-width:100%;width:360px;background:#fff;border:1px solid #ccc;border-radius:8px"></p><!-- design-ausnahme: Unterschrift der Eltern auf Weiß, wie abgelegt -->
    <p class="note small">Prüfsumme des Textes: ${jkE(d.text_sha256)}</p>`;
  const M = svModal(`<div class="jk-doc">${html}</div><div class="btnrow"><button class="btn" id="jkDl" type="button">${SVI('download')} Als Datei sichern</button></div>`);
  M.querySelector('#jkDl').onclick = () => { const doc = `<!doctype html><html lang="de"><meta charset="utf-8"><title>Einwilligung ${jkE(d.kind)}</title><body style="font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:30px auto;padding:0 16px">${html}</body></html>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([doc], { type:'text/html' })); a.download = 'Einwilligung ' + String(d.kind || 'Kind').replace(/[^\p{L}\p{N} ._-]/gu, '') + '.html'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }; }

// Freiwillige Orientierung. Keine Speicherung von Antworten, kein Teamvergleich.
function jkBewegung(k,d){
  if(!d?.ok||!['a','b'].includes(d.mannschaft?.id)||!jkIstKind())return;
  const uid=SVU.id,box=document.createElement('details');
  box.className='jk-bewegung';
  const teamId=d.mannschaft.id;
  const trainingAktuell=()=>!!uid&&uid===SVU?.id&&SVU.active!==false&&!SVU.anfrage&&jkIstKind()&&
    !window.__svbcOut&&box.isConnected&&
    [window.__SVBC_USER,window.SVBC?.user,window.SVBC?.profile].every(user=>!user?.id||user.id===uid)&&
    JK.uid===uid&&JK.d?.ok===true&&JK.d.mannschaft?.id===teamId;
  box.jkTrainingFuer=(owner,team)=>uid===owner&&team===teamId&&trainingAktuell();
  box.addEventListener('toggle',()=>{if(box.open&&trainingAktuell())window.svPackIntro?.(teamId==='b'?'jugendpumpfit':'jugendfit',uid,()=>box.open&&trainingAktuell())});
  box.innerHTML=`<summary class="jk-einstieg"><small>${d.mannschaft.id==='a'?'A':'B'}-Jugend</small><strong>Mein Training</strong><b>Zum Training</b></summary>

    <div class="jk-wahl" role="group" aria-label="Was steht heute an?"><button type="button" data-tag="training">Training starten <span aria-hidden="true">→</span></button><button type="button" data-tag="frei">Ruhetag</button><button type="button" data-tag="hilfe">Beschwerden</button></div>
    <p role="status"></p>
    <p class="jk-privat">Tagescheck nur auf diesem Gerät</p>
    <button type="button" class="jk-freigabe">Schrittfreigabe prüfen</button>
    <div class="jk-werte" aria-live="polite"></div>
    <button type="button" class="jk-widerruf" hidden>Schrittfreigabe widerrufen</button>`;
  k.append(box);
  const run=document.createElement('details');run.className='jk-lauf';
  run.innerHTML=`<summary>Mein Lauf</summary><small class="jk-phase">Bereit</small>
    <strong>00:00</strong><small class="jk-pausenzeit" hidden></small>
    <div class="jk-wahl"><button type="button" data-start>Start</button><button type="button" data-end disabled>Beenden</button></div>
    <button type="button" data-lap hidden>Zwischenzeit</button>
    <button type="button" data-undo-lap hidden>Letzte Zwischenzeit löschen</button>
    <div class="jk-abschnitte" hidden></div>
    <div class="jk-vergleich" hidden></div>
    <label>Strecke in km (optional)<input type="text" inputmode="decimal" autocomplete="off" style="font-size:16px;min-height:48px;width:100%;box-sizing:border-box"></label>
    <p aria-live="polite"></p>
    <small>Ohne GPS und Rangliste. Die Strecke bleibt nur in dieser Ansicht. Nach dem Zieleinlauf kannst du für 15 Minuten die App wechseln. Schließen löscht den aktuellen Lauf und bis zu fünf vorige Läufe.</small>
    <button class="jk-backup" type="button" role="switch" aria-checked="false">Bei Neustart fortsetzen</button>
    <small class="jk-savehint">Nur für diesen Lauf. Zeiten bleiben auf diesem Gerät bis zu sechs Stunden abrufbar.</small>
    <details class="jk-laufinfo"><summary>So funktioniert die Uhr</summary><p>Bei einer Bildschirmsperre läuft die Uhr weiter. Nach dem Neuladen öffne im selben Tab „Mein Lauf“. Die Uhr merkt sich Zeit und Zwischenzeiten für bis zu sechs Stunden. Pausen zählen nicht mit. Ab einer Minute gibt es ein Abzeichen. Für den Vergleich zählt der letzte deiner fünf vorigen Läufe mit gleicher Distanz. Die Strecke selbst wird nicht geprüft.</p></details>`;
  svTageskarte(box,d,d.mannschaft.id);
  {
    const tag=box.querySelector('.sv-tageskarte');
    if(tag){
      box.querySelector('.jk-privat').after(tag);
      tag.querySelector('summary').style.cssText='display:flex;align-items:center;min-height:74px;padding:14px 18px;box-sizing:border-box;border-radius:16px;background:linear-gradient(95deg,#071617f2,#09151880 65%,#0d191922),url("partner/r-trainer.webp") center 62%/cover;color:#fff;font:800 24px/1.1 Heim,system-ui';
      const arrow=document.createElement('span');
      arrow.setAttribute('aria-hidden','true');arrow.textContent='⌄';arrow.style.marginLeft='auto';
      tag.querySelector('summary').append(arrow);
      tag.addEventListener('toggle',()=>{arrow.textContent=tag.open?'⌃':'⌄'});
    }
    const choose=box.querySelector('.jk-wahl');
    choose.classList.add('jk-tageswahl');
  }
  if(d.mannschaft.id==='b'&&typeof window.svRingside==='function'){
    const bank=document.createElement('button');
    bank.type='button';bank.className='jk-pump-bank';bank.setAttribute('aria-haspopup','dialog');
    bank.setAttribute('aria-label','Bank · Trainingsbank und Mörlini');
    bank.innerHTML='<img alt="" src="project696/media/696-moerlini.webp"><span><small>696 PUMP CLUB</small>Bank</span><span aria-hidden="true">↗</span>';
    const valid=()=>box.open&&box.jkTrainingFuer(uid,'b')&&bank.isConnected&&
      (!window.__SVBC_USER?.id||window.__SVBC_USER.id===uid);
    bank.onclick=()=>{if(valid())window.svRingside(valid,null,{jugend:true})};
    box.querySelector('.jk-wahl').after(bank);
  }
  run.hidden=true;box.append(run);
  const ball=jkBallversuch(box,run,uid);
  const learn=document.createElement('details');
  learn.innerHTML='<summary>Meine Lernzettel</summary><div></div>';box.append(learn);
  const sheet=learn.querySelector('div');
  let loadId=0,rueckweg=null,reviewTimer;
  const readNotes=async()=>{
    let limit;
    try{
      const answer=await Promise.race([SVB.sb.rpc('jq_meine_zettel'),new Promise((_,reject)=>{limit=setTimeout(()=>reject(Error()),10000)})]);
      if(answer.error||!Array.isArray(answer.data))throw Error();
      return answer.data;
    }finally{clearTimeout(limit)}
  };
  learn.ontoggle=()=>showNotes();
  async function showNotes(updated){
    clearTimeout(reviewTimer);
    const now=++loadId;sheet.replaceChildren();
    if(!learn.open)return;
    const ziel=rueckweg;rueckweg=null;
    let treffer=null;
    sheet.textContent='Wird geladen …';
    try{
      const data=updated??await readNotes();
      const active=()=>learn.isConnected&&learn.open&&now===loadId&&SVU?.id===uid&&jkIstKind()&&!document.hidden&&!window.__svbcOut;
      if(!active())return;
      async function reviewNotes(){
        if(!active())return;
        try{
          const next=await readNotes();
          if(!active())return;
          if(JSON.stringify(next)!==JSON.stringify(data)){
            box.querySelector('.sv-jahr')?.dispatchEvent(new Event('sv-ziel-schliessen'));
            return showNotes(next);
          }
          reviewTimer=setTimeout(reviewNotes,60000);
        }catch{if(active())box.jkZettelSchliessen()}
      }
      if(data.length)reviewTimer=setTimeout(reviewNotes,60000);
      sheet.textContent=data.length?'':'Noch kein Lernzettel für dich.';
      const periods=new Map();
      for(const row of data){
        if(!row||typeof row.gut!=='string'||typeof row.ziel!=='string')continue;
        const key=/^[0-9]{4}-(01|04|07|10)-01$/.test(row.quartal)?row.quartal:'';
        if(!periods.has(key))periods.set(key,[]);
        periods.get(key).push(row);
      }
      const exerciseLinks=new Map();
      const quarters=[...periods.keys()].sort().reverse();
      const title=q=>q?'Q'+Math.ceil(Number(q.slice(5,7))/3)+' '+q.slice(0,4):'Ohne Quartalsangabe';
      for(const [index,q] of quarters.entries()){
        const group=document.createElement('details'),head=document.createElement('summary');
        group.className='jk-zeitraum';group.open=index===0;
        const rows=periods.get(q);
        head.textContent=title(q)+' · '+rows.length+(rows.length===1?' Lernzettel':' Lernzettel');
        group.append(head);sheet.append(group);
        const previous=quarters[index+1];
        const currentRows=index===0&&q?rows.filter(r=>r.team===d.mannschaft.id):[];
        const both=previous&&currentRows.length;
        if(previous||currentRows.length){
          const goals=document.createElement('details'),summary=document.createElement('summary');
          goals.className='jk-vorher';summary.textContent=both?'Meine Ziele im Vergleich':previous?'Meine Ziele aus '+title(previous):'Wie läuft es mit meinem Ziel?';
          goals.append(summary);
          const content=document.createElement('div'),tabs=document.createElement('div');
          if(both){
            tabs.className='jk-quartalwahl';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Ziele auswählen');
            for(const period of [previous,null,q]){
              const btn=document.createElement('button');btn.type='button';btn.textContent=period?title(period):'Beide';
              btn.onclick=()=>{
                if(!learn.isConnected||!learn.open||uid!==SVU?.id||loadId!==now||!jkIstKind()||btn.getAttribute('aria-pressed')==='true')return;
                renderGoals(period===null?null:period===q);
              };
              tabs.append(btn);
            }
            goals.append(tabs);
          }
          goals.append(content);
          function renderGoals(latest){
          content.replaceChildren();
          Array.from(tabs.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===(latest===null?1:latest?2:0))));
          if(latest===null){
            const pair=document.createElement('div');pair.className='jk-zielpaar';
            for(const period of [previous,q]){
              const part=document.createElement('section'),heading=document.createElement('strong');
              heading.textContent=title(period);part.append(heading);pair.append(part);
              for(const row of periods.get(period)){
                const goal=document.createElement('p');
                goal.textContent=(row.team==='a'?'U19 · ':row.team==='b'?'U17 · ':'')+row.ziel;
                part.append(goal);
                const source=exerciseLinks.get(row);
                if(row.team!==d.mannschaft.id||!source?.isConnected)continue;
                const jump=document.createElement('button');
                jump.type='button';jump.className='jk-zielsprung';jump.textContent=source.textContent;
                jump.onclick=()=>{
                 if(jump.isConnected&&goals.open&&group.open&&learn.open&&source.isConnected&&loadId===now&&uid===SVU?.id&&jkIstKind())source.click();
                };
                part.append(jump);
              }
            }
            content.append(pair);return;
          }
          const prompt=document.createElement('small');
          prompt.textContent=d.mannschaft.id==='a'?'In welcher Spielsituation hast du das Ziel selbst umgesetzt?':'Was klappt jetzt leichter? Denk an eine Szene aus dem Training.';
          const older=d.mannschaft.id==='a';
          const options=older?[
            ['Im Spiel gelungen','Welche Entscheidung hat dir geholfen? Erzähl deinem Trainer von der Szene und frag, in welcher anderen Rolle du das ausprobieren kannst.'],
            ['Bisher im Training','Wann fehlt dir im Spiel die Zeit dafür? Bitte dein Trainerteam, genau diese Situation im nächsten Trainingsspiel zu beobachten.'],
            ['Noch unsicher','Nimm eine konkrete Szene mit ins Gespräch. Frag, woran du beim nächsten Mal früher erkennen kannst, was zu tun ist.']
          ]:[
            ['Klappt schon','Denk an deinen besten Versuch. Was hast du direkt davor gemacht? Probier genau das beim nächsten Mal wieder.'],
            ['Klappt manchmal','Vergleiche zwei Versuche. Was war anders, als es geklappt hat? Zeig deinem Trainer beide Varianten.'],
            ['Brauche Hilfe','Frag beim nächsten Training: „Kannst du mir das einmal langsam zeigen und dann bei meinem Versuch zuschauen?“']
          ];
          prompt.textContent+=' Deine Auswahl bleibt nur bis zum Zuklappen sichtbar und wird nicht gespeichert.';
          content.append(prompt);
          const blick=latest?currentRows:periods.get(previous);
          if(latest)options.push(['Noch nicht ausprobiert',older?
            'Nimm dir für das nächste Trainingsspiel eine Szene vor. Woran erkennst du, wann du dein Ziel ausprobieren kannst?':
            'Zeig deinem Trainer dein Ziel vor der nächsten Einheit. Frag, bei welcher Übung du es ausprobieren kannst.']);
          for(const text of new Set(blick.map(r=>r.ziel))){
            const goal=document.createElement('p'),choices=document.createElement('div'),tip=document.createElement('div');
            goal.textContent=text;choices.className='jk-rueckblick';choices.setAttribute('role','group');choices.setAttribute('aria-label',text);
            tip.className='jk-gespraech';tip.setAttribute('role','status');
            const clear=()=>{
              choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
              tip.textContent='';
            };
            for(const [label,hint] of options){
              const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');
              b.onclick=()=>{
                const active=b.getAttribute('aria-pressed')==='true';clear();
                if(active||!b.isConnected||!learn.isConnected||!learn.open||uid!==SVU?.id||loadId!==now||!jkIstKind())return;
                b.setAttribute('aria-pressed','true');tip.textContent=hint;
                const linked=new Set();
                for(const row of blick){
                  if(row.ziel!==text||row.team!==d.mannschaft.id||linked.has(row.kw))continue;
                  const original=exerciseLinks.get(row);
                  if(!original?.isConnected)continue;
                  linked.add(row.kw);
                  const jump=document.createElement('button');
                  jump.type='button';jump.className='jk-zielsprung';
                  if(linked.size===1&&label==='Noch nicht ausprobiert'){
                    tip.textContent=older?'Probier die Übung aus. Wann kannst du das im nächsten Trainingsspiel einsetzen?':'Probier die erste Stufe aus. Was klappt schon beim zweiten Versuch besser?';
                  }
                  jump.textContent='Zur Übung · '+svVereinsAufgabe(row.kw)+' ›';
                  jump.onclick=()=>{
                    if(!jump.isConnected||!goals.open||!group.open||!learn.open||!original.isConnected||loadId!==now||uid!==SVU?.id||!jkIstKind())return;
                    original.click();
                  };
                  tip.append(jump);
                }
              };
              choices.append(b);
            }
            content.append(goal,choices,tip);
          }
          }
          renderGoals(!previous);
          for(const el of [goals,group])el.addEventListener('toggle',()=>{if(!el.open)renderGoals(!previous)});
          if(both){
            const compare=document.createElement('details'),caption=document.createElement('summary');
            compare.className='jk-staerken';caption.textContent='Was klappt schon?';compare.append(caption);
            for(const period of [previous,q]){
              const heading=document.createElement('strong');heading.textContent=title(period);compare.append(heading);
              const seen=new Set();
              for(const r of periods.get(period)){
                const team=r.team==='a'?'U19':r.team==='b'?'U17':'';
                const line=[team,r.gut.trim()].filter(Boolean).join(' · ');
                if(!r.gut.trim()||seen.has(line))continue;
                const item=document.createElement('p');item.textContent=line;seen.add(line);compare.append(item);
              }
            }
            const question=document.createElement('small');
            question.textContent=d.mannschaft.id==='a'?'Welche Stärke konntest du zuletzt auch unter Gegnerdruck einsetzen?':'Was gelingt dir heute leichter als früher? Zeig deinem Trainer eine Szene.';
            compare.append(question);group.append(compare);
          }
          group.append(goals);
        }
        for(const row of rows){
        const date=document.createElement('small'),stamp=new Date(row.am);
        const ab=row.am&&Number.isFinite(stamp.getTime())?stamp.toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}):'';
        const team=row.team==='a'?'U19':row.team==='b'?'U17':'';
        date.textContent=[team,Number.isFinite(stamp.getTime())?stamp.toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'}):''].filter(Boolean).join(' · ');
        const item=document.createElement('article');item.className='jk-zettel';group.append(item);item.append(date);
        for(const [title,txt] of [['Das klappt schon',row.gut],['Dein nächster Schritt',row.ziel]]){
          const line=document.createElement('p'),label=document.createElement('strong');
          label.textContent=title;line.append(label,document.createTextNode(txt));item.append(line);
        }
        if(Number.isInteger(row.kw)&&row.kw>=1&&row.kw<=52){
          const go=document.createElement('button');go.type='button';
          go.textContent=svVereinsAufgabe(row.kw)+' ansehen ›';
          go.onclick=()=>{
            if(!learn.isConnected||loadId!==now||uid!==SVU?.id||!jkIstKind())return;
            const year=box.querySelector('.sv-jahr');if(!year)return;
            learn.open=false;
            year.dispatchEvent(new CustomEvent('sv-aufgabe',{detail:row.kw}));
            if(row.team===d.mannschaft.id){
              year.dispatchEvent(new CustomEvent('sv-ziel',{detail:{kw:row.kw,text:row.ziel,gut:row.gut,ab,
                check:async()=> (await readNotes()).some(r=>r?.team===row.team&&r.quartal===row.quartal&&r.am===row.am&&r.kw===row.kw&&r.ziel===row.ziel&&r.gut===row.gut),
                back:()=>{
                if(!learn.isConnected||uid!==SVU?.id||!jkIstKind())return;
                rueckweg={q,team:row.team,kw:row.kw,am:row.am};
                year.open=false;learn.open=true;
                learn.querySelector('summary').focus();
                learn.scrollIntoView({block:'start'});
              }}}));
            }
          };
          if(row.team===d.mannschaft.id){
            const stage=document.createElement('div');
            if(ziel&&ziel.q===q&&ziel.team===row.team&&ziel.kw===row.kw&&ziel.am===row.am){
              treffer=treffer===null?{go,group,item}:false;
            }
            stage.className='jk-uebstand';stage.dataset.kw=String(row.kw);
            if(ab)stage.dataset.ab=ab;
            item.append(stage);
          }
          exerciseLinks.set(row,go);item.append(go);
        }
        }
      }
      box.querySelector('.sv-jahr')?.dispatchEvent(new Event('sv-lernstand'));
      // Nach dem Neuladen nur den weiterhin freigegebenen Zettel ansteuern.
      if(treffer&&document.activeElement===learn.querySelector('summary')){
        for(const g of sheet.querySelectorAll('.jk-zeitraum'))g.open=g===treffer.group;
        treffer.go.focus({preventScroll:true});
        treffer.item.scrollIntoView({block:'center'});
      }
    }catch{
      const current=()=>learn.isConnected&&learn.open&&loadId===now&&SVU?.id===uid&&jkIstKind()&&!window.__svbcOut;
      if(!current())return;
      const message=document.createElement('p'),retry=document.createElement('button');
      message.setAttribute('role','status');message.textContent='Lernzettel gerade nicht erreichbar.';
      retry.type='button';retry.textContent='Erneut laden';
      retry.onclick=()=>{
        if(!current()||!retry.isConnected)return;
        rueckweg=ziel;
        learn.querySelector('summary').focus({preventScroll:true});
        learn.ontoggle();
      };
      sheet.replaceChildren(message,retry);
    }
  };
  const badge=document.createElement('div');
  badge.className='jk-laufbadge';badge.hidden=true;
  badge.innerHTML='<strong>Dein Lauf · Drangeblieben</strong>';
  run.append(badge);
  const [start,end]=run.querySelectorAll('button'),km=run.querySelector('input'),resultText=run.querySelector('[aria-live]');
  const focusRun=document.createElement('button');
  const phase=run.querySelector('.jk-phase');
  const breaks=run.querySelector('.jk-pausenzeit');
  let since=null,total=0,timer,done=false,away=null,restMs=0,pausedAt=null;
  const lap=run.querySelector('[data-lap]'),list=run.querySelector('.jk-abschnitte');
  const marks=[];
  // Standard bleibt die Sitzung. Eine Gerätesicherung gilt nur für den aktuellen Lauf.
  const key='sv:jk:lauf:1',limit=6*3600000;
  const runTeam=d.mannschaft.id;
  const owner=JSON.stringify([uid,runTeam]),localKey=key+':'+owner;
  const backup=run.querySelector('.jk-backup'),hint=run.querySelector('.jk-savehint'),initial=hint.textContent;
  // Abgelaufene Sicherungen beim nächsten Aufruf auch ohne Öffnen der Uhr entfernen.
  try{
    for(const k of Object.keys(localStorage).filter(k=>k.startsWith(key+':'))){
      let t;
      try{t=JSON.parse(localStorage.getItem(k))?.at}catch{}
      if(!Number.isSafeInteger(t)||t>Date.now()||Date.now()-t>limit)localStorage.removeItem(k);
    }
  }catch{}
  let revision=null;
  function showBackup(on,text=initial){
    backup.setAttribute('aria-checked',String(on));hint.textContent=text;
  }
  let tabSaved=false;
  function forget(){
    try{
      if(tabSaved){
        sessionStorage.removeItem(key);
        if(sessionStorage.getItem(key)!==null)throw Error();
        tabSaved=false;
      }
      if(revision&&localStorage.getItem(localKey)===revision){
        localStorage.removeItem(localKey);
        if(localStorage.getItem(localKey)===revision)throw Error();
      }
    }catch{
      hint.hidden=false;
      showBackup(!!revision,'Sicherung nicht gelöscht. Versuche es erneut, bevor du die Ansicht schließt.');
      return false;
    }
    revision=null;showBackup(false);return true;
  }
  // Nur die freiwillig geteilte Gerätesicherung dieses Kontos und Teams abgleichen.
  function syncRun(){
    if(!revision||end.disabled||done||!run.isConnected||!run.open||run.hidden||uid!==SVU?.id||!jkIstKind())return false;
    let latest;
    try{latest=localStorage.getItem(localKey)}catch{return false}
    if(latest===revision)return false;
    // Das andere Fenster besitzt den neuen Stand. Die alte Ansicht darf ihn nicht löschen.
    revision=null;clearRun();
    if(latest)recover();
    resultText.textContent=end.disabled?'Die Sicherung wurde in einem anderen Fenster beendet oder entfernt.':
      since===null?'In einem anderen Fenster pausiert.':'Lauf aus dem anderen Fenster übernommen.';
    return true;
  }
  box.jkAbgleich=k=>{
    if(!document.hidden&&(k===null||k===localKey))syncRun();
  };
  run.addEventListener('click',event=>{
    if(event.target.closest('button')&&syncRun()){event.preventDefault();event.stopImmediatePropagation()}
  },true);
  function checkpoint(){
    if(!run.isConnected||!run.open||run.hidden||end.disabled||done||!uid||uid!==SVU?.id||!jkIstKind())return;
    const value=JSON.stringify({owner,at:Date.now(),ms:elapsed(),running:since!==null,marks,restMs,pausedAt});
    if(backup.getAttribute('aria-checked')==='true'){
      try{
        if(syncRun())return;
        if(localStorage.getItem(localKey)!==revision)throw Error();
        localStorage.setItem(localKey,value);revision=value;
        try{sessionStorage.removeItem(key);tabSaved=sessionStorage.getItem(key)!==null}catch{}
        return;
      }catch{showBackup(false,'Gerätesicherung nicht möglich. Lass diesen Tab offen.')}
    }
    try{sessionStorage.setItem(key,value);tabSaved=true}catch{hint.textContent='Speichern nicht möglich. Lass die Laufuhr geöffnet.'}
  }
  backup.onclick=()=>{
    if(!run.isConnected||!run.open||run.hidden||done||!uid||uid!==SVU?.id||!jkIstKind())return;
    if(backup.getAttribute('aria-checked')==='true'){if(!forget())return}
    else showBackup(true,'Öffne nach dem Neustart „Mein Lauf“. Beenden löscht die Sicherung.');
    checkpoint();
  };
  box.jkSichern=checkpoint;
  function recover(){
    if(!end.disabled||done||!uid||uid!==SVU?.id||!jkIstKind()||run.hidden||!run.isConnected)return;
    let data;
    try{revision=localStorage.getItem(localKey)}catch{}
    let tab=null;
    try{tab=sessionStorage.getItem(key);tabSaved=tab!==null}catch{}
    try{data=JSON.parse(revision||tab)}catch{forget();return}
    if(!data){forget();return}
    const now=Date.now(),age=now-data.at;
    // Das Alter der Sicherung begrenzt die Aufbewahrung. Nur laufende Uhren zählen die Lücke mit.
    const duration=data.running===true?data.ms+age:data.ms;
    if(data.owner!==owner||!Number.isSafeInteger(data.at)||age<0||age>limit||
       !Number.isSafeInteger(data.ms)||data.ms<0||duration>limit||typeof data.running!=='boolean'||
       !Array.isArray(data.marks)||data.marks.length>99||
       data.marks.some((v,i)=>!Number.isSafeInteger(v)||v<=(data.marks[i-1]||0)||v*1000>data.ms)){forget();return}
    if(revision)showBackup(true,'Auf diesem Gerät gesichert. Beenden löscht die Sicherung.');
    // Ältere Sicherungen enthalten keine Pausenzeiten. Keine Dauer hinzuerfinden.
    restMs=Number.isSafeInteger(data.restMs)&&data.restMs>=0&&data.restMs<=limit?data.restMs:null;
    pausedAt=!data.running&&Number.isSafeInteger(data.pausedAt)&&data.pausedAt<=data.at&&data.at-data.pausedAt<=limit?data.pausedAt:null;
    marks.push(...data.marks);total=duration;end.disabled=false;
    if(data.running){since=now;timer=setInterval(paint,500)}
    start.textContent=data.running?'Pause':'Weiter';
    splits();paint();
    resultText.textContent=data.running?'Lauf wiederhergestellt. Die Zeit lief weiter.':'Lauf wiederhergestellt. Die Uhr ist pausiert.';
  }
  const compare=run.querySelector('.jk-vergleich');
  let recent=[];
  const archive=document.createElement('details');
  archive.className='jk-laufinfo jk-laufarchiv';archive.hidden=true;
  run.querySelector('.jk-laufinfo').before(archive);
  function distance(input=km){
    const text=input.value.trim().replace(',','.');
    return /^\d{1,3}(\.\d{1,3})?$/.test(text)&&Number(text)>0?Number(text):null;
  }
  function historyRows(){
    archive.replaceChildren();archive.open=false;archive.hidden=!done||!recent.length;
    if(archive.hidden)return;
    const head=document.createElement('summary');
    head.textContent='Vorige Läufe in dieser Ansicht · '+recent.length;
    archive.append(head);
    for(const [index,item] of recent.entries()){
      const line=document.createElement('form'),label=document.createElement('label');
      const input=document.createElement('input'),save=document.createElement('button'),msg=document.createElement('small');
      label.textContent=(index===0?'Voriger Lauf':'Vor '+(index+1)+' Läufen')+' · '+clock(item.seconds)+' aktiv · km';
      input.type='text';input.inputMode='decimal';input.autocomplete='off';input.placeholder='km';
      input.setAttribute('aria-label',label.textContent.replace(/ · km$/,' · Strecke in km'));
      input.value=item.dist?item.dist.toLocaleString('de-DE',{useGrouping:false}):'';
      save.type='submit';save.textContent='Übernehmen';msg.setAttribute('role','status');
      input.id='jkDistanz'+index;label.htmlFor=input.id;line.append(label,input,save,msg);archive.append(line);
      line.onsubmit=e=>{
        e.preventDefault();
        if(!line.isConnected||!done||!run.open||run.hidden||!archive.open||document.hidden||uid!==SVU?.id||!jkIstKind()||recent[index]!==item)return;
        const value=distance(input);
        if(input.value.trim()&&!value){msg.textContent='Prüfe die Kilometerangabe.';input.focus();return}
        item.dist=value;
        comparison(Math.floor(total/1000));
        msg.textContent=value?'Vergleich aktualisiert.':'Strecke entfernt.';
      };
      input.oninput=()=>{msg.textContent=''};
    }
  }
  function sections(seconds){
    if(!marks.length)return [];
    const points=marks.slice();
    if(seconds>points.at(-1))points.push(seconds);
    return points.map((t,i)=>t-(points[i-1]||0));
  }
  function comparison(seconds){
    const dist=distance();
    const previous=(done&&dist&&recent.find(item=>item.dist===dist))||recent[0];
    compare.hidden=!previous;
    if(!previous)return;
    const label=v=>v?' · '+v.toLocaleString('de-DE')+' km':'';
    const old=(previous===recent[0]?'Voriger Lauf':'Zuletzt auf dieser Distanz')+' · '+clock(previous.seconds)+label(previous.dist);
    if(!done){compare.textContent=old;return}
    const delta=seconds-previous.seconds;
    const same=dist&&dist===previous.dist;
    const info=same?(delta===0?'Gleiche aktive Zeit':clock(Math.abs(delta))+(delta<0?' kürzer':' länger'))+' auf '+dist.toLocaleString('de-DE')+' km.':'Für einen Zeitvergleich müssen beide Strecken gleich lang sein.';
    compare.replaceChildren();
    for(const [text,value,kmValue,rest] of [[old,previous.seconds,previous.dist,previous.restMs],['Dieser Lauf · '+clock(seconds)+label(dist),seconds,dist,restMs]]){
      const line=document.createElement('div'),bar=document.createElement('i');
      const title=document.createElement('span');title.textContent=text;line.append(title);bar.setAttribute('aria-hidden','true');
      bar.style.width=100*value/Math.max(previous.seconds,seconds)+'%';
      if(kmValue&&value>0){
        const pace=document.createElement('small');
        pace.textContent='Ø '+clock(Math.round(value/kmValue))+' min/km';
        line.append(document.createElement('br'),pace);
      }
      if(previous.restMs>=1000||restMs>=1000){
        const pause=document.createElement('small');
        pause.textContent=rest===null?'Pausenzeit unbekannt':'Pause · '+clock(Math.floor(rest/1000));
        line.append(document.createElement('br'),pause);
      }
      if(same&&Math.max(previous.seconds,seconds)>0)line.append(bar);
      compare.append(line);
    }
    const note=document.createElement('small');note.textContent=same?'Aktive Zeit · '+info:info;compare.append(note);
    if(same&&(restMs>=1000||previous.restMs>=1000)){
      const elapsedNote=document.createElement('small');
      elapsedNote.className='jk-gesamtzeit';
      if(restMs===null||previous.restMs===null)elapsedNote.textContent='Gesamtzeit nicht vergleichbar. Eine Pausenzeit fehlt.';
      else{
        const before=Math.floor((previous.ms+previous.restMs)/1000),after=Math.floor((total+restMs)/1000);
        elapsedNote.textContent='Mit Pausen · '+clock(after)+' statt '+clock(before)+'. '+(before===after?'Gleiche Gesamtzeit.':clock(Math.abs(after-before))+(after<before?' kürzer.':' länger.'));
      }
      compare.append(elapsedNote);
    }
    const now=sections(seconds),before=previous.sections;
    if(!same||now.length<2||now.length!==before.length)return;
    const show=document.createElement('button'),table=document.createElement('table');
    const insight=document.createElement('section');
    insight.className='jk-splitblick';insight.hidden=true;
    const differences=now.map((duration,i)=>duration-before[i]);
    const largest=Math.max(...differences.map(Math.abs));
    const matches=differences.flatMap((diff,i)=>Math.abs(diff)===largest?[i]:[]);
    const headline=document.createElement('strong'),question=document.createElement('small');
    if(!largest)headline.textContent='Alle Abschnitte waren gleich lang wie zuvor.';
    else if(matches.length===1){
      const index=matches[0];
      headline.textContent='Größter Unterschied in Abschnitt '+(index+1)+' · '+clock(largest)+(differences[index]<0?' kürzer':' länger');
    }else{
      headline.textContent=matches.length+' Abschnitte mit je '+clock(largest)+' Unterschied';
    }
    question.textContent=runTeam==='a'?'Wie hast du dir das Tempo eingeteilt? Was würdest du beim nächsten Lauf beibehalten?':'Wo konntest du dein Tempo gut halten?';
    insight.append(headline,question);
    show.type='button';show.textContent='Gleiche Messpunkte? Abschnitte vergleichen';
    show.setAttribute('aria-expanded','false');table.hidden=true;
    show.onclick=()=>{
      if(!show.isConnected||!run.open||!done||SVU?.id!==uid||!jkIstKind()){clearRun();return}
      table.hidden=!table.hidden;insight.hidden=table.hidden;
      show.setAttribute('aria-expanded',String(!table.hidden));
      show.textContent=table.hidden?'Gleiche Messpunkte? Abschnitte vergleichen':'Vergleich schließen';
      table.innerHTML=table.hidden?'':'<caption>Aktive Zeit je Abschnitt</caption><thead><tr><th scope="col">Nr.</th><th scope="col">Vorher</th><th scope="col">Jetzt</th><th scope="col">Differenz</th></tr></thead><tbody>'+
        now.map((value,i)=>{
          const diff=value-before[i];
          return '<tr><th scope="row">'+(i+1)+'</th><td>'+clock(before[i])+'</td><td>'+clock(value)+'</td><td>'+(diff===0?'gleich':(diff>0?'+':'−')+clock(Math.abs(diff)))+'</td></tr>';
        }).join('')+'</tbody>';
    };
    compare.append(show,insight,table);
  }
  function splits(){
    const times=marks.slice(),secs=Math.floor(total/1000);
    if(done&&times.length&&secs>times.at(-1))times.push(secs);
    list.hidden=!times.length;
    list.replaceChildren();
    if(!times.length)return;
    const rows=times.map((s,i)=>[i+1,s-(times[i-1]||0),s]).reverse();
    const longest=Math.max(...rows.map(r=>r[1]));
    list.innerHTML='<table><caption>Deine Abschnitte</caption><thead><tr><th>Nr.</th><th>Dauer</th><th>Gesamt</th></tr></thead><tbody>'+
      rows.map(([n,dur,end])=>'<tr><th scope="row">'+n+'</th><td>'+clock(dur)+'<i aria-hidden="true" style="width:'+100*dur/longest+'%"></i></td><td>'+clock(end)+'</td></tr>').join('')+
      '</tbody></table><small>Nur aktive Zeit. Deine Pausen zählen nicht mit.</small>';
  }
  const undoLap=run.querySelector('[data-undo-lap]');
  undoLap.onclick=()=>{
    if(!run.isConnected||!run.open||run.hidden||document.hidden||since!==null||done||!marks.length||uid!==SVU?.id||!jkIstKind())return;
    const removed=marks.pop();checkpoint();
    splits();paint();
    resultText.textContent='Zwischenzeit bei '+clock(removed)+' gelöscht. Die Laufzeit bleibt gleich.';
    if(!marks.length)start.focus({preventScroll:true});
  };
  lap.onclick=()=>{
    if(!run.isConnected||!run.open||run.hidden||since===null||done||uid!==SVU?.id||!jkIstKind())return;
    const seconds=Math.floor(elapsed()/1000);
    if(seconds<=(marks.at(-1)||0)||marks.length>=99)return;
    marks.push(seconds);splits();paint();checkpoint();
    resultText.textContent='Zwischenzeit '+marks.length+' bei '+clock(seconds)+'.';
  };
  const elapsed=()=>total+(since===null?0:Math.max(0,Date.now()-since));
  const clock=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  const paint=()=>{
    if(!run.isConnected||SVU?.id!==uid||!jkIstKind()){clearRun();return}
    const seconds=Math.floor(elapsed()/1000);
    const label=done?'Geschafft':since!==null?'Laufzeit':end.disabled?'Bereit':'Pausiert';
    if(phase.textContent!==label)phase.textContent=label;
    run.querySelector('strong').textContent=clock(seconds);
    breaks.hidden=!(restMs>=1000);
    breaks.textContent=breaks.hidden?'':clock(Math.floor(restMs/1000))+' Pause zwischen den Laufabschnitten';
    if(done||recent.length&&compare.hidden)comparison(seconds);
    undoLap.hidden=done||since!==null||!marks.length;
    focusRun.hidden=done;backup.hidden=hint.hidden=done;end.hidden=done;lap.hidden=since===null||done||marks.length>=99;
    lap.disabled=seconds<=(marks.at(-1)||0);
    if(done){
      const value=km.value.trim().replace(',','.'),dist=Number(value);
      resultText.textContent='Lauf abgeschlossen.'+(!value?'':/^\d{1,3}(\.\d{1,3})?$/.test(value)&&dist>0?' Dein Tempo war '+clock(Math.round(seconds/dist))+' min/km.':' Bitte prüfe die Strecke.');
    }
  };
  function clearRun(){
    away=null;
    if(!end.disabled&&uid===SVU?.id)forget();
    backup.hidden=hint.hidden=false;showBackup(false);
    restMs=0;pausedAt=null;breaks.hidden=true;breaks.textContent='';
    phase.textContent='Bereit';recent=[];historyRows();compare.hidden=true;compare.replaceChildren();
    focusRun.hidden=false;end.hidden=false;marks.length=0;list.replaceChildren();list.hidden=lap.hidden=undoLap.hidden=true;badge.hidden=true;clearInterval(timer);since=null;total=0;done=false;end.disabled=true;km.value='';start.textContent='Start';resultText.textContent='';run.querySelector('strong').textContent='00:00';
  }
  box.jkZettelSchliessen=()=>{
    clearTimeout(reviewTimer);learn.open=false;sheet.replaceChildren();loadId++;rueckweg=null;
    box.querySelector('.sv-jahr')?.dispatchEvent(new Event('sv-ziel-schliessen'));
  };
  box.jkVerbergen=()=>{
    ball.clear();
    box.jkZettelSchliessen();
    reset();
    if(!document.hidden||!run.open||run.hidden||(!done&&end.disabled)||SVU?.id!==uid||!jkIstKind()){
      box.open=false;clearRun();return;
    }
    // Nur im Arbeitsspeicher, damit der Wechsel zur Uhren-App keine Eingabe löscht.
    away??={km:km.value,at:Date.now()};
    km.value='';resultText.textContent='';archive.replaceChildren();archive.hidden=true;compare.replaceChildren();compare.hidden=true;
    clearInterval(timer);
    box.style.visibility='hidden';
  };
  box.jkZurueck=()=>{
    if(box.style.visibility!=='hidden')return;
    const draft=away;away=null;
    const age=draft?Date.now()-draft.at:-1;
    if(!box.isConnected||!box.open||!run.open||run.hidden||SVU?.id!==uid||!jkIstKind()||
       (JK.d?.grund!=='fehler'&&(!JK.d?.ok||JK.d.mannschaft?.id!==runTeam))||age<0||age>(done?900000:limit)){
      clearRun();box.open=false;
      if(SVU?.id!==uid||!jkIstKind()){box.remove();return}
    }else{
      clearInterval(timer);
      if(syncRun()){box.style.removeProperty('visibility');return}
      km.value=draft.km;historyRows();
      if(since!==null)timer=setInterval(paint,500);
      paint();
      if(!done)resultText.textContent=since===null?'Lauf pausiert. Mit „Weiter“ läuft die Zeit wieder.':'Die Zeit lief weiter.';
    }
    box.style.removeProperty('visibility');
  };
  // Nur bewusste Bedienung abfangen. Konto- und Rechtewechsel müssen sofort schließen.
  const trainingOffen=b=>b?.dataset.tag==='training'&&box.querySelector('.sv-tageskarte[open]:not([hidden])');
  let freigegeben=null,fragt=false;
  box.addEventListener('click',async event=>{
    const ziel=event.target.closest('summary,button[data-tag],.sv-tageskarte button[data-key]');
    if(!ziel||trainingOffen(ziel)||ziel===freigegeben||!run.open||run.hidden||(!done&&end.disabled&&!km.value.trim()))return;
    if(ziel.matches('summary')&&(!ziel.parentElement.open||
       ![box,run,box.querySelector('.sv-tageskarte')].includes(ziel.parentElement)))return;
    if(ziel.matches('[data-key]')&&ziel.getAttribute('aria-pressed')==='true')return;
    event.preventDefault();event.stopImmediatePropagation();
    if(fragt)return;
    fragt=true;
    try{
      const ok=await svTrainingFrage('Laufansicht schließen?',[
        ['Nur auf diesem Gerät','Beim Schließen gehen deine Laufzeiten und Zwischenzeiten verloren.'],
        ...(since!==null?[['Lauf aktiv','Die Uhr läuft weiter, bis du das Schließen bestätigst.']]:[])
      ],'Zeiten verwerfen','Lauf behalten');
      if(!ok||!ziel.isConnected||!box.open||!run.open||run.hidden||uid!==SVU?.id||!jkIstKind()||document.hidden)return;
      if(syncRun()||!forget())return;
      freigegeben=ziel;ziel.click();
    }finally{freigegeben=null;fragt=false}
  },true);
  let neuZeichnen=false;
  box.jkLaufBehalten=aktuell=>{
    if(!run.open||run.hidden||uid!==SVU?.id||!jkIstKind()||!box.isConnected)return false;
    if(aktuell&&aktuell.grund!=='fehler'&&(!aktuell.ok||aktuell.mannschaft?.id!==runTeam))return false;
    neuZeichnen=true;return true;
  };
  // Fokusansicht: dieselbe Uhr und dieselben geschützten Aktionen.

  focusRun.type='button';focusRun.className='jk-focus-open';focusRun.textContent='Vollbild';
  phase.before(focusRun);
  const team=d.mannschaft.id;
  focusRun.onclick=()=>{
    const valid=()=>box.isConnected&&box.open&&run.open&&!run.hidden&&uid===SVU?.id&&jkIstKind()&&!window.__svbcOut&&JK.d?.ok&&JK.d.mannschaft?.id===team;
    if(!valid()||done||run.querySelector('.jk-focus'))return;
    const view=document.createElement('dialog');
    view.className='jk-focus';view.setAttribute('aria-label','Laufuhr');
    view.innerHTML=`<header><span>Mein Lauf</span><button type="button" aria-label="Vollbild schließen">×</button></header>
      <section><span></span><b role="timer"></b><div></div></section>
      <footer><button type="button"></button><button type="button"></button><button type="button"></button></footer>`;
    const actions=[start,end,lap],buttons=[...view.querySelectorAll('footer button')];
    const update=()=>{
      if(!valid()||done){view.close();return}
      view.querySelector('section span').textContent=phase.textContent;
      view.querySelector('b').textContent=run.querySelector('strong').textContent;
      const note=resultText.textContent==='Lauf pausiert.'?'':resultText.textContent;
      view.querySelector('div').textContent=note||(marks.length?'Zwischenzeit '+marks.length+' · '+clock(marks.at(-1)):breaks.hidden?'':breaks.textContent);
      actions.forEach((a,i)=>{
        buttons[i].disabled=a.disabled||(a===end&&elapsed()<1000);buttons[i].hidden=a.hidden;
        if(buttons[i].textContent!==a.textContent)buttons[i].textContent=a.textContent;
      });
    };
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(valid()&&!done&&!actions[i].hidden)actions[i].click();
      update();
    });
    view.querySelector('header button').onclick=()=>view.close();
    run.append(view);view.showModal();update();
    const observer=new MutationObserver(update);
    for(const node of [phase,breaks,resultText,run.querySelector('strong'),...actions])
      observer.observe(node,{attributes:true,childList:true,subtree:true,characterData:true});
    const guard=setInterval(()=>{if(!valid()){cleanup();view.remove()}},500);
    function cleanup(){clearInterval(guard);observer.disconnect()}
    view.onclose=()=>{cleanup();view.remove()};
  };

  run.ontoggle=()=>{
    if(!run.open){
      clearRun();
      if(neuZeichnen&&box.isConnected&&uid===SVU?.id&&jkIstKind()){
        neuZeichnen=false;jkKarte();
      }
    }else if(ball.open)run.open=false;else recover();
  };
  start.onclick=()=>{
    if(!run.isConnected||!run.open||run.hidden||uid!==SVU?.id||!jkIstKind()){clearRun();return}
    if(done){
      const last={ms:total,restMs,seconds:Math.floor(total/1000),dist:distance(),sections:sections(Math.floor(total/1000))};
      const next=[last,...recent.slice(0,4)];
      clearRun();recent=next;
    }
    if(since===null){
      if(pausedAt!==null&&restMs!==null){
        const delta=Date.now()-pausedAt;
        restMs=delta>=0&&restMs+delta<=limit?restMs+delta:null;
      }
      pausedAt=null;resultText.textContent='';since=Date.now();start.textContent='Pause';timer=setInterval(paint,500);end.disabled=false}
    else{total=elapsed();pausedAt=Date.now();since=null;clearInterval(timer);start.textContent='Weiter';resultText.textContent='Lauf pausiert.'}
    paint();checkpoint();
  };
  end.onclick=()=>{
    if(!run.isConnected||!run.open||run.hidden||uid!==SVU?.id||!jkIstKind()){clearRun();return}
    if(done||elapsed()<1000)return;
    if(since!==null)pausedAt=Date.now();
    total=elapsed();since=null;clearInterval(timer);
    if(!forget()){
      start.textContent='Weiter';paint();
      resultText.textContent='Zeit angehalten. Tippe erneut auf Beenden, um den Lauf abzuschließen.';
      return;
    }
    done=true;badge.hidden=total<60000;end.disabled=true;start.textContent='Neuer Lauf';paint();splits();historyRows();
  };
  km.oninput=paint;
  const out=box.querySelector('.jk-werte'),btn=box.querySelector('.jk-freigabe');
  const tip=box.querySelector('[role=status]');
  const choices=box.querySelectorAll('[data-tag]');
  const info={
    training:'Pack deine Trinkflasche ein. Besprich mit deinem Trainer, wie du dich heute fühlst. Vor dem Start wärmt ihr euch gemeinsam auf.',
    frei:'Ein freier Tag gehört dazu. Du musst heute keine Schritte nachholen. Nimm dir Zeit für Schlaf und Erholung.',
    hilfe:'Pausiere und sprich mit einer erwachsenen Vertrauensperson und deinem Trainer. Lass Beschwerden abklären, bevor du weitertrainierst.'
  };
  const revoke=box.querySelector('.jk-widerruf');
  let seq=0,armed=false,revoking=false,expiry,recheck,deadline;
  const cancelChecks=()=>{
    clearTimeout(expiry);clearTimeout(recheck);clearTimeout(deadline);
    delete btn.dataset.show;
  };
  const reset=()=>{
    cancelChecks();seq++;armed=false;revoke.hidden=true;out.replaceChildren();tip.textContent='';
    choices.forEach(b=>b.setAttribute('aria-pressed','false'));
    btn.disabled=false;btn.textContent='Schrittfreigabe prüfen';
  };
  box.ontoggle=()=>{if(!box.open){reset();ball.clear();box.querySelector('.sv-tageskarte').open=false;learn.open=false;run.open=false;const year=box.querySelector('.sv-jahr');if(year)year.open=false;clearRun()}};
  choices.forEach(b=>b.onclick=()=>{
    const offen=trainingOffen(b);
    if(offen){
      b.setAttribute('aria-pressed','true');
      (run.open&&!run.hidden?run:offen).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      return;
    }
    reset();b.setAttribute('aria-pressed','true');tip.textContent=info[b.dataset.tag];
    const card=box.querySelector('.sv-tageskarte');card.hidden=b.dataset.tag!=='training';if(card.hidden)card.open=false;
    else {
      card.open=true;
      card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    ball.clear();run.hidden=true;run.open=false;clearRun();
  });
  let nativeAway=false;
  box.jkSchrittePause=paused=>{
    nativeAway=paused;
    if(paused)reset();
  };
  const granted=async()=>{
    try{
      const r=await SVB.sb.rpc('jk_bewegung_erlaubt');
      if(!r.error&&typeof r.data==='boolean')return r.data;
    }catch{}
    throw Object.assign(new Error('Freigabe nicht abrufbar'),{code:'JK_OFFLINE'});
  };
  const active=()=>box.open&&trainingAktuell()&&!document.hidden;
  revoke.onclick=async()=>{
    if(!active()||revoking||revoke.hidden)return;
    const id=++seq;
    cancelChecks();revoking=true;armed=false;out.replaceChildren();btn.disabled=true;revoke.disabled=true;
    btn.textContent='Schrittfreigabe prüfen';delete btn.dataset.show;
    try{
      const yes=await svTrainingFrage('Schrittfreigabe widerrufen?',[
        ['Dein Konto','Die App zeigt keine Schritte mehr an. Für eine erneute Nutzung brauchst du eine neue Freigabe.'],
        ['Dein Handy','Die Berechtigung in Apple Health oder Health Connect kannst du zusätzlich in den Geräteeinstellungen entziehen.']
      ],'Freigabe widerrufen');
      if(!yes||id!==seq||!active())return;
      // Bei verloren gegangener Bestätigung nur nachlesen. Nie erneut widerrufen.
      const begrenzt=async(name,args,ms)=>{
        const controller=new AbortController();
        let timer;
        try{
          const rpc=SVB.sb.rpc(name,args);
          const r=await Promise.race([
            typeof rpc.abortSignal==='function'?rpc.abortSignal(controller.signal):rpc,
            new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Zeitlimit'))},ms)})
          ]);
          if(r.error||typeof r.data!=='boolean')throw Error('Keine Bestätigung');
          return r.data;
        }finally{clearTimeout(timer)}
      };
      try{
        if(!await begrenzt('jk_bewegung_widerrufen',{p_konto:uid},10000))throw Error();
      }catch{
        if(id!==seq||!active())return;
        if(await begrenzt('jk_bewegung_erlaubt',{},5000))throw Error();
        if(id===seq&&active()){
          revoke.hidden=true;out.textContent='Keine aktive Schrittfreigabe. Deine Schritte bleiben ausgeblendet.';
        }
        return;
      }
      if(id===seq&&active()){revoke.hidden=true;out.textContent='Schrittfreigabe widerrufen. Du kannst die App ohne Schritte weiter nutzen.'}
    }catch{if(id===seq&&active())out.textContent='Widerruf nicht bestätigt. Bitte versuche es erneut.'}
    finally{
      revoking=false;revoke.disabled=false;
      if(id===seq){
        if(active())btn.disabled=false;
        else reset();
      }
    }
  };
  btn.onclick=async()=>{
    if(revoking||!active())return;
    const id=++seq;
    const valid=()=>id===seq&&active()&&!nativeAway;
    if(!valid())return;
    if(btn.dataset.show==='1'&&out.querySelector('ol')){reset();return}
    cancelChecks();
    const hide=(message,allowRevoke=false)=>{
      if(id!==seq)return;
      cancelChecks();seq++;armed=false;btn.disabled=false;btn.textContent='Schrittfreigabe prüfen';
      revoke.hidden=!allowRevoke||!active();out.replaceChildren();
      if(active())out.textContent=message;
    };
    deadline=setTimeout(()=>hide('Keine Antwort. Prüfe deine Verbindung und versuche es erneut.',!revoke.hidden),30000);
    const read=armed;armed=false;btn.disabled=true;out.replaceChildren();
    btn.textContent='Schrittfreigabe prüfen';
    try{
      const ok=await granted();if(!valid())return;
      revoke.hidden=!ok;
      if(!ok){out.textContent='Für Schritte fehlt eine eigene Freigabe. Deine Mannschaftstermine kannst du wie gewohnt nutzen.';return}
      const cap=window.Capacitor,api=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
      if(!api||!['ios','android'].includes(cap.getPlatform?.())){out.textContent='Schritte sind nur in der unterstützten Handy-App verfügbar.';return}
      if(!read){
        out.textContent='Nur du siehst hier sieben Tagessummen. Keine Übertragung an den Verein. Nur auf deinem eigenen Handy öffnen. Du kannst den Zugriff in den Geräteeinstellungen entziehen.';
        armed=true;btn.textContent='Eigene Schritte anzeigen';return;
      }
      const begin=new Date(Date.now()),midnight=new Date(begin);
      midnight.setHours(24,0,0,0);
      const until=Math.min(+midnight,+begin+15*60000);
      const result=await api.week({account:uid});if(!valid())return;
      if(!await granted()||!valid()){if(valid()){revoke.hidden=true;out.textContent='Keine aktuelle Freigabe.'}return}
      const now=new Date(Date.now()),first=new Date(now);
      first.setDate(first.getDate()-6);
      if(!Number.isSafeInteger(result?.start)||!Array.isArray(result.days)||result.days.length!==7||
         new Date(result.start).toDateString()!==first.toDateString()||now<begin||now>=until||
         begin.getTimezoneOffset()!==now.getTimezoneOffset()){
        out.textContent='Die Woche ist nicht aktuell. Bitte rufe deine Schritte erneut ab.';return;
      }
      const measured=v=>Number.isSafeInteger(v)&&v>=0;
      const available=result.days.filter(measured);
      const source=cap.getPlatform()==='ios'?'Apple Health':'Health Connect';
      if(!available.length){
        out.textContent='Keine Schrittwerte für die letzten sieben Tage. Prüfe in '+source+', ob dort Schritte stehen und SVBSC sie lesen darf.';
        return;
      }
      const list=document.createElement('ol');
      const peak=Math.max(1,...available);
      const coverage=document.createElement('strong');
      coverage.textContent=available.length===1?'1 Tag mit Schrittwerten':available.length+' Tage mit Schrittwerten';
      out.append(coverage);
      result.days.forEach((v,i)=>{
        const date=new Date(result.start);date.setDate(date.getDate()+i);
        const item=document.createElement('li');
        item.textContent=(i===6?'Heute bisher':date.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}))+' · '+(measured(v)?v===1?'1 Schritt':v.toLocaleString('de-DE')+' Schritte':'Keine Daten');
        if(measured(v)){
          const bar=document.createElement('span');
          bar.setAttribute('aria-hidden','true');
          bar.style.width=(100*v/peak)+'%';
          item.append(bar);
        }
        list.append(item);
      });
      out.append(list);btn.dataset.show='1';btn.textContent='Werte ausblenden';
      clearTimeout(deadline);
      expiry=setTimeout(()=>hide(''),Math.max(0,until-Date.now()));
      // Nur den Freigabestatus prüfen. Keine erneute Anfrage an das Gerät.
      const checkAgain=async()=>{
        if(id!==seq)return;
        if(!valid()||!list.isConnected||Date.now()>=until||Date.now()<+begin){hide('');return}
        const offline=()=>hide('Freigabe gerade nicht prüfbar. Die Schritte sind ausgeblendet.',true);
        deadline=setTimeout(offline,8000);
        try{
          const r=await SVB.sb.rpc('jk_bewegung_erlaubt');
          if(id!==seq)return;
          clearTimeout(deadline);
          if(!valid()||!list.isConnected||Date.now()>=until||Date.now()<+begin){hide('');return}
          if(r.error){offline();return}
          if(r.data!==true){hide('Keine aktuelle Freigabe.');return}
          recheck=setTimeout(checkAgain,60000);
        }catch{offline()}
      };
      recheck=setTimeout(checkAgain,60000);
    }catch(err){
      if(!valid())return;
      const android=window.Capacitor?.getPlatform?.()==='android';
      if(err?.code==='JK_OFFLINE')out.textContent='Freigabe gerade nicht prüfbar. Prüfe deine Verbindung und versuche es erneut.';
      else if(err?.code==='HEALTH_ACCOUNT')out.textContent='Die Gesundheitsdaten auf diesem Handy sind für dieses Konto gesperrt.';
      else if(android&&err?.message==='Android 14')out.textContent='Die Schrittanzeige in SVBSC braucht Android 14 oder neuer. Die Laufuhr funktioniert auch ohne Schrittwerte.';
      else if(android&&err?.message==='Permission')out.textContent='Prüfe in Health Connect unter App-Berechtigungen, ob SVBSC deine Schritte lesen darf.';
      else out.textContent='Kein Zugriff. Du kannst die App ohne Schritte weiter nutzen.';
    }
    finally{if(id===seq){clearTimeout(deadline);btn.disabled=false}}
  };
}
window.addEventListener('storage',e=>{
  if(e.key===null||e.key.startsWith('sv:jk:lauf:1:'))document.querySelector('#jkHome .jk-bewegung')?.jkAbgleich?.(e.key);
});
window.addEventListener('pageshow',()=>{
  const box=document.querySelector('#jkHome .jk-bewegung');
  box?.jkSchrittePause?.(false);
  box?.jkAbgleich?.(null);
});
// WebViews können ohne visibilitychange pausieren. Lernzettel und Schritte ausblenden,
// damit der Wechsel zur Uhr keinen laufenden Jugend-Lauf verwirft.
function jkZettelAusblenden(){
  document.querySelectorAll('#jkHome .jk-bewegung').forEach(box=>box.jkZettelSchliessen?.());
}
function jkSchrittePausieren(paused){
  document.querySelectorAll('#jkHome .jk-bewegung').forEach(box=>box.jkSchrittePause?.(paused));
}
window.addEventListener('sv-native-pause',()=>{
  jkZettelAusblenden();
  jkSchrittePausieren(true);
});
window.addEventListener('sv-native-resume',()=>jkSchrittePausieren(false));
window.addEventListener('sv-app-active',e=>{
  if(typeof e.detail!=='boolean')return;
  if(!e.detail)jkZettelAusblenden();
  jkSchrittePausieren(!e.detail);
});
window.addEventListener('pagehide',()=>{
  jkZettelAusblenden();
  const box=document.querySelector('#jkHome .jk-bewegung');
  box?.jkSchrittePause?.(true);
  box?.jkSichern?.();
});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)document.querySelectorAll('.sv-tageskarte[open] [data-week-refresh]').forEach(b=>b.svRefresh?.());
  document.querySelectorAll('#jkHome .jk-bewegung').forEach(box=>document.hidden?box.jkVerbergen?.():box.jkZurueck?.());
});

/* Gemeinsamer persönlicher Tagescheck. Antworten bleiben lokal, keine medizinische Freigabe. */
function svTageslage(d,art,antwort,schlaf,termin,heute=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})){
 const days=svTeamtage(d,heute);
 if(['a','b'].includes(art)&&!d?.termineVeraltet&&['spiel','turnier'].includes(d?.vortag?.art)){
  const prior=svTeamtage({termine:[d.vortag]},heute)[0];
  if(prior?.abstand===-1)days.push(prior);
 }
 const match=days.filter(t=>t.art!=='training'&&t.abstand>=0).sort((a,b)=>a.abstand-b.abstand)[0];
 const unknown=svTeamplanOffen(d);
 const info=(unknown?'Teamkalender prüfen. ':'')+(match?(d.termineVeraltet?'Letzter Stand · ':'Im Kalender · ')+(match.abstand===0?'heute':match.abstand===1?'morgen':'in '+match.abstand+' Tagen')+' '+(match.art==='spiel'?'Spiel':'Turnier'):unknown?'Termine nicht aktuell.':'Kein kommendes Spiel im geladenen Zeitraum.');
 const pick=(titel,text,bild='')=>({titel,text,bild,info,...(unknown?{planOffen:true}:{})});
 const rest=(titel,text)=>({...pick(titel,text),pause:true});
 if(antwort==='stopp')return pick('Training aussetzen','Bei Schmerzen, Krankheit oder ungeklärten Beschwerden pausieren und fachlich abklären lassen.'+(art==='senior'?'':' Sprich mit einer erwachsenen Vertrauensperson.'));
 if(!antwort)return pick('Wie fühlst du dich?','Wähle deine Tagesform. Die Antwort bleibt in dieser Ansicht.');
 if(antwort==='matt'||schlaf==='kurz')return rest('Heute Erholung','Du hast Müdigkeit oder zu wenig Schlaf angegeben. Lass die Extraeinheit aus. Wenn du dich wohlfühlst, kannst du in Ruhe spazieren gehen. Plane heute genug Zeit zum Schlafen ein.');
 const nearby=days.filter(t=>t.abstand===0||t.abstand===1);
 const eventName=t=>({spiel:'ein Spiel',training:'ein Training',turnier:'ein Turnier'})[t.art];
 const prior=days.find(t=>t.art!=='training'&&t.abstand===-1);
 const yesterday=termin==='gestern'?'Du hast gestern gespielt.':prior&&!d.termineVeraltet?'Gestern stand '+eventName(prior)+' im Teamkalender.':'';
 if(termin==='nah'||nearby.length){
  const messages=[];
  const both=[0,1].every(offset=>nearby.some(t=>t.abstand===offset));
  if(termin==='erledigt')messages.push('Du hast heute schon trainiert.');
  if(yesterday)messages.push(yesterday);
  for(const offset of [0,1]){
   const events=[...new Set(nearby.filter(t=>t.abstand===offset).map(eventName))];
   if(!events.length)continue;
   const list=events.length===1?events[0]:events.slice(0,-1).join(', ')+' und '+events.at(-1);
   if(both&&!unknown){
    messages.push((offset?'Morgen':'Heute')+(events.length===1?' ist ':' sind ')+list+' geplant.');
    continue;
   }
   messages.push(d.termineVeraltet?'Der letzte Stand zeigt '+list+' für '+(offset?'morgen':'heute')+'.':
    (offset?'Morgen':'Heute')+(events.length===1?' steht ':' stehen ')+list+' im Teamkalender.');
  }
  if(!nearby.length)messages.push('Du hast für heute oder morgen Training oder Spiel angegeben.');
  if(nearby.length&&d.termineVeraltet)messages.push('Prüfe, ob '+(nearby.length===1?'der Termin noch gilt.':'die Termine noch gelten.'));
  messages.push('Besprich die Belastung mit deinem Trainer und lass die Zusatzrunde aus.');
  const result=rest('Dein Teamplan hat Vorrang',messages.join(' '));
  if(both&&!unknown)result.info='Teamkalender';
  return result;
 }
 if(termin==='erledigt')return rest('Für heute erledigt',art==='a'?
  'Du hast heute schon trainiert. Welche Entscheidung würdest du im nächsten Spiel wieder so treffen? Lass die zusätzliche Einheit heute aus.':art==='b'?
  'Du hast heute schon trainiert. Was hat dir dabei besonders Spaß gemacht? Für heute brauchst du keine weitere Übung.':
  'Du hast heute schon trainiert. Halte kurz fest, wie sich die Einheit angefühlt hat. Heute keine zusätzliche Runde.');
 if(yesterday)return rest('Nach dem Spiel',yesterday+(termin==='gestern'?' Plane heute keine zusätzliche Belastung ein.':' Wenn du dabei warst, plane heute keine zusätzliche Belastung ein.'));
 if(unknown)return pick('Termine abgleichen','Aktualisiere zuerst die Teamtermine oder kläre mit deinem Trainer, was ansteht.');
 if(termin!=='frei')return pick('Termin abgleichen','Fehlt ein Spiel oder Training im Kalender? Prüfe auch andere Mannschaften und Schulsport.');
 if(art==='b')return pick('Erster Kontakt','Nimm dir auf einer freien, ebenen Fläche einen Ball. Rolle ihn leicht vor, nimm ihn mit dem ersten Kontakt seitlich mit und folge ihm. Wechsle den Fuß. Bleibt der Ball in Reichweite?','mitnahme');
 if(art==='a')return pick('Vor dem Zuspiel','Markiere zwei freie Wege mit flachen Markierungen. Schau dich zuerst um. Rolle den Ball an und nimm ihn in die gewählte Richtung mit. Was hast du vor deinem ersten Kontakt gesehen?','schulter');
 if(d.verlauf?.letzte_rpe>=8)return pick('Letzte Einheit war intensiv','Deine letzte Einschätzung lag bei mindestens 8 von 10. Prüfe, wie erholt du heute bist. Im Zweifel locker bleiben und mit dem Trainer abstimmen.');
 return {...pick('Locker bewegen','Wenn du regelmäßiges Laufen gewohnt bist und dein Trainingsplan es vorsieht, wähle eine vertraute kurze Runde in Gesprächstempo. Ein Spaziergang ist genauso möglich. Heute keine zusätzliche Distanzvorgabe.'),extra:true};
}
function svTeamdatum(datum){
 return typeof datum==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(datum)&&Number.isFinite(Date.parse(datum))&&
  new Date(datum).toISOString().slice(0,10)===datum;
}
function svTeamplanOffen(d){
 return !Array.isArray(d?.termine)||d.termineVeraltet===true||
  d.termine.some(t=>!t||(!t.abgesagt&&['spiel','turnier','training'].includes(t.art)&&
   (t.verlegt||!svTeamdatum(t.datum))));
}
function svTeamtage(d,heute){
 const start=Date.parse(heute);
 return (Array.isArray(d?.termine)?d.termine:[]).filter(t=>t&&!t.abgesagt&&!t.verlegt&&['spiel','turnier','training'].includes(t.art)&&svTeamdatum(t.datum))
  .map(t=>({art:t.art,datum:t.datum,abstand:(Date.parse(t.datum)-start)/86400000}))
  .sort((a,b)=>a.abstand-b.abstand||Number(a.art==='training')-Number(b.art==='training'));
}
function svTeamwoche(d,art,heute=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})){
 const days=svTeamtage(d,heute).filter(t=>t.abstand>=0&&t.abstand<7);
 const labels={spiel:'Spiel',turnier:'Turnier',training:'Training'};
 const warning=d?.termineVeraltet?'Letzter Stand · bitte prüfen':svTeamplanOffen(d)?'Termin offen. Prüfe den Teamkalender.':'';
 const rows=days.map(t=>{
  const date=new Date(t.datum).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'Europe/Berlin'});
  return '<li><time datetime="'+t.datum+'">'+(t.abstand===0?'Heute':t.abstand===1?'Morgen':date)+'</time><strong>'+labels[t.art]+'</strong></li>';
 }).join('');
 const hint=art==='senior'?'Prüfe auch Termine mit anderen Teams.':'Gestern gespielt? Gib das unten an. Denk auch an Schulsport.';
 const first=days[0], sameDay=days.filter(t=>t.datum===first?.datum);
 const preview=warning?'Teamkalender prüfen':!first?'Keine Teamtermine geladen':
   (first.abstand===0?'Heute':first.abstand===1?'Morgen':new Date(first.datum).toLocaleDateString('de-DE',{weekday:'long',timeZone:'Europe/Berlin'}))+
   ' · '+[...new Set(sameDay.map(t=>labels[t.art]))].join(' und ');
 return '<details class="sv-teamwoche"><summary>Teamtermine · nächste 7 Tage<span data-week-next>'+preview+'</span></summary>'+
  '<div data-week-list>'+(warning?'<strong>'+warning+'</strong>':'')+(rows?'<ul>'+rows+'</ul>':warning?'':'<p>Keine Teamtermine für diese Tage geladen.</p>')+'</div>'+
  '<small>'+hint+'</small><button type="button" data-week-refresh>Termine aktualisieren</button><small role="status"></small></details>';
}
function svTerminUpdate(host,body,d,art,paint,uid){
 const button=body.querySelector('[data-week-refresh]'),msg=button.nextElementSibling;
 const senior=art==='senior',hub=host.closest('#fwHub');
 const valid=()=>uid&&uid===SVU?.id&&button.isConnected&&body.closest('.sv-tageskarte')?.open&&
   (senior?FW.owner===uid&&FW.d===d:jkIstKind()&&d.mannschaft?.id===art);
 let version=0;
 const running=()=>host.querySelector('.jk-lauf[open]');
 const refresh=async()=>{
  if(!valid()||document.hidden)return;
  if(running()){msg.textContent='Schließe zuerst die Laufansicht. Deine Zeiten werden dabei gelöscht.';return}
  const job=++version;
  let timer;
  button.disabled=true;msg.textContent='Termine werden geladen …';
  try{
   const request=(senior?fwSb():SVB.sb).rpc(senior?'fitinn_workout':'jugend_mein_team');
   const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Kalender')),12000)});
   const {data,error}=await Promise.race([request,timeout]);
   if(job!==version||!valid()||document.hidden)return;
   if(running()){msg.textContent='Laufansicht geöffnet. Termine bleiben unverändert.';return}
   if(error||!Array.isArray(data?.termine)||data.termine.some(t=>!t||typeof t.art!=='string'||typeof t.datum!=='string'||!Number.isFinite(Date.parse(t.datum))||new Date(t.datum).toISOString().slice(0,10)!==t.datum))throw Error();
   if(senior?(!data.darf||!data.plan||data.plan.id!==d.plan?.id):(!data.ok||data.mannschaft?.id!==art))throw Error();
   const fresh={termineVeraltet:false,vortag:senior?null:data.vortag??null,termine:data.termine.map(t=>({art:t?.art,datum:t?.datum,abgesagt:t?.abgesagt,verlegt:t?.verlegt}))};
   const tpl=document.createElement('template');tpl.innerHTML=svTeamwoche(fresh,art);
   body.querySelector('[data-week-list]').replaceWith(tpl.content.querySelector('[data-week-list]'));
   body.querySelector('[data-week-next]').textContent=tpl.content.querySelector('[data-week-next]').textContent;
   const view=Object.assign({},d,fresh);
   Object.assign(d,fresh);
   if(senior)fwCheck(hub);
   paint(view);
   msg.textContent=svTeamplanOffen(fresh)?'':'Aktualisiert um '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  }catch{
   if(job===version&&valid()&&!document.hidden&&!running()){
    d.termineVeraltet=true;
    const tpl=document.createElement('template');tpl.innerHTML=svTeamwoche(d,art);
    body.querySelector('[data-week-list]').replaceWith(tpl.content.querySelector('[data-week-list]'));
   body.querySelector('[data-week-next]').textContent=tpl.content.querySelector('[data-week-next]').textContent;
    if(senior)fwCheck(hub);
    paint(d);
    msg.textContent='Termine nicht aktualisiert. Prüfe den Teamkalender.';
   }
  }finally{clearTimeout(timer);if(job===version&&button.isConnected)button.disabled=false}
 };
 button.onclick=button.svRefresh=refresh;
}
function svTagesabschluss(d,art,uid,now=new Date()){
 if(art!=='senior'||!uid||uid!==SVU?.id||SVU.jugend_spieler||globalThis.__svbcOut||
    typeof FW==='undefined'||FW.owner!==uid||FW.demo||FW.wahl?.art!=='coach')return '';
 if(d.einheit?.fertig===true)return 'In Fit-Inn abgeschlossen';
 if(d.einheit?.id||d.saetze?.length)return '';
 try{
  const day=now.toLocaleDateString('sv-SE');
  const rows=JSON.parse(localStorage.getItem('sv-journal-v1:'+uid)||'{}')?.[day]?.sessions;
  // Separates Cardio kann das Aufwärmen vor einem Kurs sein.
  if(Array.isArray(rows)&&rows.some(s=>typeof s?.id==='string'&&
   ((s.id.startsWith('zeit-')&&['combined','course','treadmill'].includes(s.kind))||
    (s.id.startsWith('plan-eigen-')&&s.kind==='individual'))&&
   Number.isInteger(s.min)&&s.min>0&&s.min<=999&&Number.isInteger(s.rpe)&&s.rpe>=1&&s.rpe<=10))return 'Heute im Tagebuch gespeichert';
 }catch{}
 return '';
}
function svTageskarte(host,d,art){
 const uid=typeof SVU==='undefined'?null:SVU?.id;
 let calendar=d;
 const panel=document.createElement('details');panel.className='sv-tageskarte';
 panel.innerHTML='<summary>Mein Tag · '+(art==='a'?'U19':art==='b'?'U17':'Fit-Inn')+'</summary><p>Freiwillig. Deine Antworten bleiben bis zum Schließen auf diesem Gerät.</p><button type="button" class="sv-ein">Tagescheck erlauben</button><div class="sv-antwort"></div>';
 host.append(panel);
 const jahresplan=svWochenplan(host,art);
 const drills=['a','b'].includes(art)?document.createElement('section'):null;
 if(drills){
  drills.hidden=true;
  drills.setAttribute('aria-label','Athletik aus dem Technikjahr');
  drills.className='jk-athletik';
  drills.innerHTML='<header><h3>Athletik</h3><span>Je 3 Stufen</span></header><div></div>';
  for(const [w,name,image,size,position] of [
    [6,'Rumpf','vierfuessler','216% auto','left 34%'],
    [16,'Balance','einbeinstand','auto 100%','center'],
    [37,'Wandstütz','wandstuetz','300% auto','center'],
    [36,'Aufrichten','fersenstand','300% auto','left center']
  ]){
    const pick=document.createElement('button');pick.type='button';pick.dataset.jkDrill=String(w);
    const artLayer=document.createElement('span');
    artLayer.className='jk-athletik-bild';artLayer.setAttribute('aria-hidden','true');
    artLayer.style.background='url("fitness/'+image+'.webp") '+position+'/'+size+' no-repeat';
    pick.innerHTML='<span>'+name+'</span>';
    pick.prepend(artLayer);
    pick.onclick=()=>{
      if(uid!==SVU?.id||!jkIstKind()||!host.isConnected||!host.open||!panel.open||drills.hidden||window.__svbcOut)return;
      drills.querySelectorAll('button').forEach(button=>button.setAttribute('aria-current',String(button===pick)));
      host.querySelector('.sv-jahr')?.dispatchEvent(new CustomEvent('sv-aufgabe',{detail:w}));
    };
    drills.lastElementChild.append(pick);
  }
 }
 const ein=panel.querySelector('.sv-ein'),body=panel.querySelector('.sv-antwort');
 const currentCard=()=>{
  if(!panel.isConnected)return false;
  if(uid&&uid===SVU?.id&&!window.__svbcOut&&
     (art==='senior'?FW.owner===uid&&FW.d===d:jkIstKind()&&d.mannschaft?.id===art))return true;
  body.replaceChildren();
  panel.remove();
  return false;
 };
 panel.addEventListener('click',event=>{
  if(!currentCard()){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 panel.ontoggle=()=>{if(!panel.open){if(drills)drills.hidden=true;body.replaceChildren();ein.hidden=false;jahresplan(false);const run=host.querySelector('.jk-lauf');if(run){run.hidden=true;run.open=false;host.querySelector('.jk-ball')?.clear()}}};
 ein.onclick=()=>{
  ein.hidden=true;
  const auswahl=(key,label,options)=>'<fieldset><legend>'+label+'</legend>'+Object.entries(options).map(([v,n])=>'<button type="button" data-key="'+key+'" data-v="'+v+'" aria-pressed="false">'+n+'</button>').join('')+'</fieldset>';
  body.innerHTML=svTeamwoche(calendar,art)+auswahl('form','Wie fühlst du dich?',{fit:'Erholt',matt:'Müde',stopp:'Beschwerden'})+
    auswahl('nacht','Wie war deine Nacht?',{gut:'Erholsam',kurz:'Zu kurz',offen:'Offen'})+
    auswahl('plan','Was steht an?',{nah:'Heute oder morgen Training oder Spiel',erledigt:'Heute schon trainiert',gestern:'Gestern gespielt',frei:'Zeit für eine Extraeinheit'})+
    '<article aria-live="polite"></article>';
  if(art==='senior'&&typeof fwNacht==='function')fwNacht(panel,body);
  const state={},article=body.querySelector('article');
  if(drills)article.before(drills);
  const completed=svTagesabschluss(calendar,art,uid);
  if(completed){
   const choice=body.querySelector('[data-v=erledigt]');
   choice.setAttribute('aria-pressed','true');state.plan='erledigt';
   const source=document.createElement('small');source.textContent=completed;source.className='sv-abschluss';
   choice.parentElement.append(source);
  }
  const paint=(updated)=>{
   if(!currentCard()||!body.contains(article))return;
   if(updated)calendar=updated;
   const r=svTageslage(calendar,art,state.form,state.nacht,state.plan);
   jahresplan(!!r.bild||r.extra===true);
   if(drills)drills.hidden=!r.bild;
   article.replaceChildren();article.hidden=!state.form;
   if(state.form)for(const [tag,txt] of [['small',r.info],['h3',r.titel],['p',r.text]]){const el=document.createElement(tag);el.textContent=txt;article.append(el)}
   if(art!=='senior'){
     const run=host.querySelector('.jk-lauf');
     if(run){
       run.hidden=state.form!=='fit'||state.nacht==='kurz'||state.plan!=='frei'||!r.bild;
       if(run.hidden)run.open=false;
       const ball=host.querySelector('.jk-ball');
       if(ball){if(run.hidden)ball.clear();else ball.hidden=false}
     }
   }
   if(art==='senior'&&state.form){
     const hub=host.closest('#fwHub');
     const key=state.form==='stopp'?'stop':r.pause?'rest':null;
     if(key&&!hub?.querySelector('[data-mode=stop][aria-pressed=true]')&&!hub?.querySelector('[data-mode="'+key+'"][aria-pressed=true]'))hub?.querySelector('[data-mode="'+key+'"]')?.click();
   }
   if(r.bild){const target=document.createElement('div');article.append(target);svBallPhasen(target,r.bild)}
  };
  svTerminUpdate(host,body,d,art,paint,uid);
  body.querySelectorAll('fieldset button').forEach(b=>b.onclick=()=>{
   state[b.dataset.key]=b.dataset.v;
   if(b.dataset.key==='plan'&&completed)body.querySelector('.sv-abschluss').hidden=b.dataset.v!=='erledigt';
   b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   paint();
  });paint();
 };
}
// Zwei fotografische Positionen. Keine errechneten Zwischenhaltungen.
function svBildfolge(host,show,manual,count=2){
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const controls=document.createElement('div'),play=document.createElement('button'),tempo=document.createElement('button');
 controls.className='sv-bildfolge';
 play.type=tempo.type='button';
 let timer=null,delay=1700,phase=0,watch=null;
 const currentPhase=()=>manual.hasAttribute('data-phase')?Number(manual.dataset.phase):manual.classList.contains('fw-views')?
  [...manual.children].findIndex(b=>b.getAttribute('aria-pressed')==='true')-1:-1;
 function nativePause(e){if(e.detail===false)stop()}
 function stop(){
  clearInterval(timer);timer=null;
  play.textContent=currentPhase()>=0?'Fortsetzen':'Bildfolge starten';
  watch?.disconnect();watch=null;
  window.removeEventListener('sv-native-pause',stop);
  window.removeEventListener('sv-app-active',nativePause);
  window.removeEventListener('pagehide',stop);
  document.removeEventListener('visibilitychange',stop);
  motion.removeEventListener('change',stop);
  host.removeEventListener('close',stop);
  document.removeEventListener('toggle',visibility,true);
 }
 function visibility(){
  if(!host.isConnected||!host.getClientRects().length||document.hidden||motion.matches){stop();return false}
  return true;
 }
 function tick(){if(visibility()){phase=(phase+1)%count;show(phase)}}
 function start(){
  if(!visibility())return;
  phase=Math.max(0,currentPhase());show(phase);play.textContent='Anhalten';
  timer=setInterval(tick,delay);
  window.addEventListener('sv-native-pause',stop);
  window.addEventListener('sv-app-active',nativePause);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',stop);
  motion.addEventListener('change',stop);
  host.addEventListener('close',stop);
  document.addEventListener('toggle',visibility,true);
  watch=new MutationObserver(visibility);
  for(let n=host.parentElement;n;n=n.parentElement)watch.observe(n,{childList:true});
 }
 stop();
 if(motion.matches)return stop;
 play.onclick=()=>timer?stop():start();
 tempo.textContent='Tempo 1×';
 tempo.setAttribute('aria-label','Halbes Tempo');tempo.setAttribute('aria-pressed','false');
 tempo.onclick=()=>{
  delay=delay===1700?3400:1700;
  tempo.textContent=delay===1700?'Tempo 1×':'Tempo ½×';
  tempo.setAttribute('aria-pressed',String(delay===3400));
  if(timer){clearInterval(timer);timer=setInterval(tick,delay)}
 };
 manual.addEventListener('click',stop);
 controls.append(play,tempo);host.append(controls);
 return stop;
}
function svBallPhasen(host,k){
 const player=new Image(),ball=new Image();
 player.alt=k==='schulter'?'Schulterblick und offene Annahme':'Erster Kontakt und Mitgehen';ball.alt='';
 Promise.all([player,ball].map((img,i)=>new Promise((resolve,reject)=>{
  img.onload=resolve;img.onerror=reject;img.src='fitness/'+(i?'spielball':k)+'.webp';
 }))).then(()=>{
  if(!host.isConnected||host.querySelector('.sv-phasen'))return;
  const frame=document.createElement('div');frame.className='sv-phasen '+k;
  frame.append(player,ball);
  const caption=document.createElement('p');caption.className='sv-ballhinweis';
  const hints=k==='schulter'?['Schau über die Schulter. Welcher Weg ist frei?','Nimm den Ball in den freien Raum mit.']:['Schau zuerst, wohin du den Ball mitnehmen willst.','Bleibt der Ball nach dem Kontakt in deiner Reichweite?'];
  const next=document.createElement('button');next.type='button';next.textContent='Position 2 zeigen';
  const show=i=>{
   caption.textContent=(i+1)+' / 2 · '+hints[i];
   next.dataset.phase=String(i);
   frame.classList.toggle('zwei',i===1);
   next.textContent=i?'Position 1 zeigen':'Position 2 zeigen';
   frame.setAttribute('aria-label',player.alt+', Position '+(i+1)+' von 2');
  };
  frame.setAttribute('role','img');show(0);delete next.dataset.phase;
  next.onclick=()=>show(frame.classList.contains('zwei')?0:1);
  const credit=document.createElement('small');credit.textContent='SV/BSC · KI-generierte Übungsgrafik';
  host.replaceChildren(frame,caption,credit,next);
  svBildfolge(host,show,next);
 }).catch(()=>{if(host.isConnected&&!host.childElementCount)host.textContent='Bilder nicht verfügbar. Beim Öffnen erneut versuchen.'});
}

// DFB Ich kann, KW nach Position der Play-Schaltflächen. Eigene Vereinsstufen.
const SV_WOCHEN=[
["Flugball", "6dDI6T7DVXw", 4, "Markiere eine freie Landezone auf dem Platz. Spiele den Ball im Bogen hinein.", "Triff die Zone zweimal.", "Wechsle nach jedem Ball den Fuß."],
["Innenspann", "qpZlM9HsXiM", 4, "Passe mit dem Innenspann durch ein breites Hütchentor.", "Triff dreimal aus fünf Pässen.", "Versuche es mit dem ungewohnten Fuß."],
["Koordination", "lp4HaCk8i08", 5, "Gehe seitlich über eine Linie und fange einen locker hochgeworfenen Ball.", "Wechsle die Richtung vor dem Fangen.", "Tippe vorher mit einer Hand ans Knie."],
["Jonglieren", "fpaq12Bp_Pk", 5, "Lass den Ball einmal aufspringen, tippe ihn mit dem Fuß hoch und fang ihn.", "Schaffe drei Kontakte vor dem Fangen.", "Wechsle bei fünf Kontakten die Füße."],
["Wurfkraft", "gamWpkvn5hw", 5, "Wirf den Ball beidhändig in einen freien Zielkreis.", "Lass ihn im Kreis aufkommen und zu dir zurückspringen.", "Wechsle zwischen zwei Zielen."],
["Rumpfstabilität", "QBsGRtHWv5E", 6, "Bleibe im Vierfüßlerstand ruhig und hebe eine Hand kurz ab.", "Strecke einen Arm nach vorn und wechsle.", "Strecke dazu das gegenüberliegende Bein aus. Halte den Rücken ruhig."],
["Dribbling", "4mb7Hx0vwmU", 6, "Dribble durch drei weit gesetzte Markierungen.", "Führe den Ball nur mit dem ungewohnten Fuß.", "Schau vor jeder Markierung kurz auf."],
["Fintieren", "4pM6tulhpK4", 7, "Täusche am Hütchen mit der Schulter nach links an und gehe rechts vorbei.", "Wechsle die Richtung bei jedem Versuch.", "Spiele nach der Finte durch ein Zieltor."],
["Außenrist", "vBvOdZdWA1o", 7, "Schiebe den Ball mit dem Außenrist durch ein Tor.", "Nimm ihn erst seitlich mit und passe dann.", "Spiele abwechselnd mit links und rechts."],
["Juggling", "mu1e_fEbNBE", 8, "Tippe den Ball mit dem Fuß hoch und fange ihn nach einem Bodenkontakt.", "Klatsche vor dem Fangen einmal.", "Wechsle den Fuß nach jedem Versuch."],
["Power Moves", "TDHl9VUv9O8", 8, "Steige seitlich über eine flache Linie und halte kurz das Gleichgewicht.", "Ziehe beim Schritt das freie Knie leicht hoch.", "Wechsle auf ein Signal die Seite."],
["Dropkick", "VQ8G16u3CNM", 9, "Lass den Ball auf freiem Platz aufspringen und spiele ihn locker nach vorn.", "Ziele nach dem Aufspringen in eine breite Zone.", "Wechsle nach jedem Versuch den Fuß."],
["Seilspringen", "D_0kpAvX1nY", 9, "Gehe im Seiltakt auf der Stelle, erst ohne Seil.", "Führe das Seil im Gehen langsam über den Kopf und steige hindurch.", "Finde einen gleichmäßigen Rhythmus ohne Hängenbleiben."],
["Ball stoppen", "ftkoiozCFF8", 9, "Rolle den Ball an und stoppe ihn unter der Sohle.", "Stoppe abwechselnd mit beiden Füßen.", "Lenke den Ball beim Annehmen in ein Seitentor."],
["Vollspann", "7tobGPWqDaE", 10, "Spiele einen ruhenden Ball mit dem Spann locker in ein freies Tor.", "Triff die vorher gewählte Torhälfte.", "Schließe aus dem langsamen Dribbling ab."],
["Gleichgewicht", "rx2SQc7tmAM", 10, "Stehe neben einer stabilen Stütze kurz auf einem Bein.", "Tippe mit dem freien Fuß zwei Bodenmarken an.", "Rolle mit dem freien Fuß einen Ball vor und zurück."],
["Turn & Pull", "YzHsF0molnw", 11, "Drehe dich im Gehen um eine Markierung und nimm den Ball mit.", "Drehe links und rechts herum.", "Ziehe den Ball mit der Sohle aus der Drehung."],
["Tennisball", "oYnThqWCeM4", 11, "Lass einen Tennisball aufspringen und fange ihn.", "Fange mit der anderen Hand.", "Führe parallel den Fußball langsam mit der Sohle."],
["Rennen", "AVSUbapMLqw", 12, "Laufe locker zwischen zwei Marken und bremse vor der Linie ab.", "Ändere auf dem Rückweg die Richtung.", "Nimm einen Ball mit und halte ihn beim Stoppen nah."],
["Springen & Drehen", "uH-p-aOtVjw", 12, "Mache eine Vierteldrehung mit kleinen Schritten und bleibe ruhig stehen.", "Drehe in beide Richtungen.", "Nimm den Ball nach der Drehung direkt mit."],
["Bounce & Flick", "7g30MDoO4GU", 13, "Lass den Ball aufspringen und hebe ihn mit dem Außenrist leicht an.", "Fange ihn vor dem zweiten Aufspringen.", "Wechsle die Seite nach jedem Versuch."],
["Pfostenschießen", "w7LMCQZvHag", 13, "Passe flach auf eine schmale Zielmarkierung.", "Triff aus zwei verschiedenen Winkeln.", "Wechsle nach jedem Treffer den Fuß."],
["Ballgefühl", "-N0s_NtR67E", 14, "Rolle den Ball so, dass er in einem markierten Feld liegen bleibt.", "Verkleinere das Feld.", "Spiele aus wechselnden Entfernungen."],
["Burpees", "LhinwwxRzb0", 15, "Setze dich kontrolliert auf eine stabile Bank und stehe wieder auf.", "Halte beim Aufstehen kurz inne.", "Nimm nach dem Aufstehen einen ruhenden Ball mit."],
["Fallrückzieher", "otboxCqo-xw", 15, "Spiele einen flachen Querpass nach einer Körperdrehung ins freie Tor.", "Nimm den Ball von der anderen Seite mit.", "Schließe mit dem ersten Kontakt flach ab."],
["Zirkeln", "EEBeUAt_vUo", 15, "Spiele den Ball mit der Innenseite um eine Markierung.", "Triff dahinter ein breites Ziel.", "Spiele die Kurve von beiden Seiten."],
["Wandvolley", "enZOh2ugJYU", 14, "Passe gegen eine erlaubte, freie Wand und stoppe den Rückpass.", "Spiele nach einem Bodenkontakt zurück.", "Wechsle bei jedem Pass den Fuß."],
["Schwimmen", "QKHX-nJ5cQk", 16, "Gehe eine kurze Runde in lockerem Tempo.", "Finde einen gleichmäßigen Atemrhythmus.", "Wähle selbst einen Wendepunkt und kehre entspannt zurück."],
["Radsprint", "t3Vto9G6dgA", 16, "Schiebe den Ball im Gehen an einer Linie entlang.", "Wechsle zwischen langsamem und zügigem Gehen.", "Stoppe an jeder Markierung kontrolliert."],
["Planks", "fIuljRBfljQ", 17, "Stütze dich mit den Händen an einer stabilen Wand ab. Halte den Körper gerade.", "Verlagere das Gewicht langsam nach links und rechts.", "Löse abwechselnd eine Hand kurz von der Wand."],
["Kopfball", "JUtmhYXxm9w", 17, "Wirf einen weichen Ball leicht hoch und verfolge seine Flugbahn.", "Fange ihn vor der Brust nach einem Seitenschritt.", "Sag vor dem Fangen an, wo er landen würde."],
["Sitzjonglage", "FO_oVVs1W2g", 18, "Rolle im stabilen Sitzen den Ball zwischen den Füßen hin und her.", "Hebe ihn kurz mit einem Fuß an.", "Versuche zwei kontrollierte Kontakte vor dem Absetzen."],
["Long Shot", "UzJscC6sup8", 18, "Passe auf dem Platz in ein entferntes, freies Zielfeld.", "Triff aus zwei Winkeln.", "Spiele abwechselnd kurz und lang."],
["3 km", "GoSIoMLfHx0", 19, "Gehe eine vertraute kurze Runde ohne Zeitvorgabe.", "Wenn du regelmäßig läufst, wechsle lockeres Traben und Gehen ab.", "Bleibe im Gesprächstempo und wähle deine Pausen selbst."],
["Head2toe", "N8ftHabldV4", 19, "Lass den Ball vom Oberschenkel auf den Boden fallen und nimm ihn mit.", "Berühre ihn vor dem Aufspringen mit dem Fuß.", "Wiederhole die Folge auf beiden Seiten."],
["Squat Jump", "N4mStbZE4rM", 20, "Beuge die Knie leicht und richte dich ruhig auf.", "Hebe beim Aufrichten langsam die Fersen.", "Bleibe oben kurz stabil und senke die Fersen leise ab."],
["Push Up", "Av6SC-FYNQA", 20, "Stütze beide Hände an der Wand ab und beuge die Arme leicht.", "Drücke dich langsam zurück, der Körper bleibt gerade.", "Halte auf halbem Weg kurz inne."],
["Target Shoot", "foEq6yDw1W0", 21, "Markiere zwei freie Zielzonen und spiele in die linke.", "Wechsle nach jedem Schuss das Ziel.", "Benenne dein Ziel erst nach der Ballannahme."],
["Ballkünstler", "dJx263wrJ5M", 21, "Balanciere den Ball auf dem Fuß und fange ihn.", "Hebe ihn kurz an und fange ihn wieder.", "Wechsle von einem Fuß zum anderen."],
["Spann", "F_Q0OPmmAsk", 21, "Spiele mit dem Spann flach durch ein breites Tor.", "Schiebe den Ball vor dem Schuss seitlich vor.", "Wechsle zwischen linkem und rechtem Fuß."],
["Hyrox-Ball", "SQ5ir5mCyEI", 22, "Rolle den Ball im Sitzen mit der Sohle zurück.", "Übergib den Ball an den anderen Fuß.", "Zeichne abwechselnd mit beiden Füßen kleine Kreise."],
["Pass-Champ", "qp0jzvSfjPU", 23, "Passe gegen eine freie Wand und kontrolliere den Rückpass.", "Spiele fünf saubere Direktpässe.", "Wechsle bei jedem Direktpass den Fuß."],
["Oberschenkel", "xTdxJS7GGgY", 23, "Lege den Ball auf den Oberschenkel, tippe ihn hoch und fang ihn.", "Verbinde zwei Kontakte mit verschiedenen Seiten.", "Lass einen kontrollierten Fußkontakt folgen."],
["Stamina", "XE8pjfv_1vI", 22, "Dribble locker eine kleine Runde und gehe zurück.", "Halte den Ball auf beiden Wegen in Reichweite.", "Wechsle Richtung und Fuß, ohne das Tempo zu erhöhen."],
["Einwurf", "ErD4Ir7Ndy0", 24, "Wirf mit beiden Händen über den Kopf zu einer Bodenmarke. Beide Füße bleiben am Boden.", "Triff abwechselnd zwei Ziele.", "Wirf so, dass der Ball nach dem Aufspringen das Ziel erreicht."],
["Speed-Dribbling", "mT-_mpwaF5E", 24, "Dribble locker durch einen geraden Korridor.", "Baue einen kontrollierten Tempowechsel ein.", "Bremse den Ball am Ende in einer kleinen Zone ab."],
["Flugball", "qvss0QlATcw", 25, "Spiele auf freiem Feld einen Bogenball in eine breite Zone.", "Verändere die Flugweite zwischen zwei Zielen.", "Wechsle den Fuß bei gleichbleibendem Ziel."],
["Standweitsprung", "9HKSbBhxuRQ", 25, "Mache einen weiten Schritt und halte den Stand.", "Wechsle das führende Bein.", "Halte nach dem Schritt kurz auf einem Bein die Balance."],
["Inside Juggle", "9Mvd4mFtLWo", 26, "Tippe den Ball mit der Fußinnenseite hoch und fange ihn.", "Schaffe zwei Kontakte nacheinander.", "Wechsle nach jedem Kontakt die Seite."],
["Penalty+", "RG1GnfQTDUg", 26, "Wähle vor dem Schuss eine freie Torecke und spiele flach dorthin.", "Triff beide Ecken im Wechsel.", "Wähle die Ecke nach einem kurzen Blick nach vorn."],
["around the world", "lFn-9CWoRXE", 27, "Rolle den Ball unter der Sohle und kreise mit dem anderen Fuß um den ruhenden Ball.", "Tippe den Ball leicht hoch und fang ihn nach einem Bodenkontakt.", "Verbinde den Übersteiger mit einer kontrollierten Mitnahme."],
["Spezial Torabschluss", "6eBRigbNi8o", 27, "Schließe einen flachen Ball seitlich ins freie Tor ab.", "Nimm den Ball vor dem Abschluss quer mit.", "Schließe abwechselnd von links und rechts ab."]
];
function svTrainingFrage(title,lines,action,keep){
 return new Promise(resolve=>{
  const dlg=document.createElement('dialog');
  dlg.className='sv-trainfrage';dlg.setAttribute('aria-label',title);
  const head=document.createElement('h2');head.textContent=title;dlg.append(head);
  for(const [label,value] of lines){
   const part=document.createElement('p'),txt=document.createElement('strong');
   txt.textContent=label;part.append(txt,document.createTextNode(value));dlg.append(part);
  }
  const cancel=document.createElement('button'),yes=document.createElement('button');
  cancel.type=yes.type='button';cancel.textContent=keep||'Abbrechen';if(keep)dlg.dataset.keep='';cancel.autofocus=true;
  yes.textContent=action;yes.dataset.accept='';yes.onclick=()=>dlg.close('ok');cancel.onclick=()=>dlg.close();
  dlg.onclose=()=>{dlg.remove();resolve(dlg.returnValue==='ok')};
  dlg.append(cancel,yes);document.body.append(dlg);dlg.showModal();
 });
}
function svPlanWoche(now=new Date()){
 const t=new Date(now.toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})+'T00:00:00Z');
 t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));
 const year=t.getUTCFullYear();
 return [year,1+Math.floor((t-Date.UTC(year,0,1))/604800000)];
}
function svVereinsAufgabe(w){return ({3:'Schritte und Fangen',5:'Zielwurf',11:'Stabiler Schritt',17:'Drehung am Ball',19:'Laufkontrolle',20:'Sicher drehen',24:'Aufstehen',25:'Flacher Abschluss',28:'Lockere Runde',29:'Balltempo',30:'Wandstütz',31:'Flugbahn lesen',34:'Dein Lauftempo',35:'Vom Oberschenkel zum Fuß',36:'Kontrolliert aufrichten',37:'Stütz an der Wand',41:'Sohlenkontrolle',44:'Locker am Ball',48:'Stabil landen',51:'Um den Ball',52:'Seitlich abschließen'})[w]||SV_WOCHEN[w-1][0]}
// Eigene Beobachtungsfragen zur Vereinsvariante, keine Bewertung durch den Trainer.
const SV_TECHNIKBLICK=[
 'Wo landet dein Ball im Verhältnis zur Zielzone?',
 'Rollt der Pass mittig durchs Tor oder zieht er zur Seite?',
 'Fängst du den Ball auch während des Seitwärtsschritts sicher?',
 'Bleibt der Ball nach deinem Kontakt in Reichweite?',
 'Wo kommt dein Wurf im Zielkreis auf?',
 'Bleibt dein Oberkörper beim Abheben der Hand ruhig?',
 'Kannst du nach jeder Markierung gleich die nächste ansteuern?',
 'Geht deine Schulter in die andere Richtung als der Ball?',
 'Wie genau triffst du mit dem Außenrist die Richtung?',
 'Springt der Ball nah genug zum Fangen auf?',
 'Wie ruhig stehst du nach dem Seitwärtsschritt?',
 'In welche Richtung fliegt der Ball nach dem Aufspringen?',
 'Bei welchem Schritt verlierst du den Rhythmus?',
 'Bleibt der Ball dort liegen, wo du ihn stoppen willst?',
 'Triffst du mit dem Spann die gewählte Stelle im Tor?',
 'Auf welcher Seite stehst du ruhiger?',
 'Bleibt der Ball nach der Drehung spielbereit vor dir?',
 'Wo erwartest du den Tennisball nach dem Aufspringen?',
 'Kommst du vor der Linie kontrolliert zum Stehen?',
 'Brauchst du nach der Drehung noch einen Ausgleichsschritt?',
 'Wie nah bleibt der Ball nach dem Anheben bei dir?',
 'Verfehlst du das Ziel eher links oder rechts?',
 'Bleibt der Ball im Feld oder rollt er darüber hinaus?',
 'Gelingt dir das Aufstehen ohne Schwung?',
 'Bleibt der Abschluss nach der Drehung flach?',
 'Wie eng läuft der Ball um die Markierung?',
 'Wo liegt der Ball nach deinem ersten Kontakt mit dem Rückpass?',
 'Wie gleichmäßig war dein Tempo auf der Runde?',
 'Wie nah bleibt der Ball an der Linie?',
 'Bleibt dein Körper im Stütz gerade?',
 'Wann erkennst du, wo der Ball landen wird?',
 'Gelingt der Wechsel zwischen beiden Füßen gleichmäßig?',
 'Fehlt deinem Pass Länge oder Richtung?',
 'An welcher Stelle hat sich dein Tempo verändert?',
 'Kannst du nach dem ersten Bodenkontakt direkt weiterspielen?',
 'Wie ruhig gelingt der Wechsel vom Beugen zum Aufrichten?',
 'Beugen sich beide Arme gleichmäßig?',
 'Triffst du die Zone, die du dir vorher ausgesucht hast?',
 'Zu welcher Seite kippt der Ball vom Fuß?',
 'Bleibt der Ball bis zum Tor am Boden?',
 'Wo stoppt der Ball nach dem Zurückrollen?',
 'Kannst du den Rückpass für die nächste Aktion vorlegen?',
 'Fliegt der Ball gerade hoch oder weicht er seitlich aus?',
 'Bleibt der Ball über die ganze Runde in deiner Nähe?',
 'Wo landet dein Einwurf im Verhältnis zur Marke?',
 'Bleibt der Ball im Korridor, wenn du das Tempo wechselst?',
 'Wie weit ist der erste Bodenkontakt von deiner Zielzone entfernt?',
 'Stehst du nach dem Schritt stabil oder setzt du noch einmal nach?',
 'Wie nah am Körper steigt der Ball mit der Innenseite hoch?',
 'Landet der flache Schuss in deiner gewählten Ecke?',
 'Bleibt der Ball beim Umkreisen ruhig liegen?',
 'In welche Richtung geht der Ball nach dem seitlichen Abschluss?'
];
function svTechnikfrage(w,level){
 if(w===6&&level===1)return 'Bleibt dein Oberkörper beim Armwechsel ruhig?';
 if(w===6&&level===2)return 'Streckst du Arm und gegenüberliegendes Bein aus, ohne den Oberkörper zu verdrehen?';
 return SV_TECHNIKBLICK[w-1];
}
// Draufsicht der Vereinsvarianten. Nur Ballwege, keine Körper- oder Belastungsvorgaben.

function svStandBilder(host,week,level){
 if(!host)return;
 const wall=week!==36,steps=[];
 if(week===30){
  steps.push([0,'Ausgangsposition · Beide Hände an die Wand']);
 }else if(week===37){
  steps.push([0,'Beide Hände an die Wand'],[1,'Arme leicht beugen']);
  if(level===2)steps.push([1,'Auf halbem Weg kurz halten']);
  if(level)steps.push([2,'Körper gerade halten'],[1,'Langsam zurückdrücken']);
  steps.push([0,'Zurück in den Wandstütz']);
 }else{
  steps.push([0,'Aufrecht stehen'],[1,'Knie leicht beugen']);
  if(level)steps.push([2,'Aufrichten und Fersen heben']);
  if(level===2)steps.push([2,'Oben kurz stabil bleiben']);
  steps.push([0,level?'Fersen leise absenken':'Ruhig aufrichten']);
 }
 const stage=document.createElement('div'),image=new Image(),caption=document.createElement('small'),next=document.createElement('button');
 stage.className='sj-stand';stage.append(image);
 image.src=wall?'fitness/wandstuetz.webp':'fitness/fersenstand.webp';
 next.type='button';next.dataset.phase='0';
 host.onclick=e=>e.stopPropagation();
 image.decode().then(()=>{
  if(!host.isConnected)return;
  const show=i=>{
   const [frame,text]=steps[i];
   next.dataset.phase=String(i);
   image.style.left=(wall?[0,-96.4,-195.9]:[-0.8,-93.3,-195.6])[frame]+'%';
   image.alt=text;caption.textContent=steps.length===1?text:(i+1)+' von '+steps.length+' · '+text;
   next.textContent=i===steps.length-1?'Zum Startbild':'Nächste Position';
  };
  next.onclick=()=>show((Number(next.dataset.phase)+1)%steps.length);
  host.append(stage,caption);show(0);host.hidden=false;
  if(steps.length===1)return;
  host.append(next);
  svBildfolge(host,show,next,steps.length);
 }).catch(()=>host.remove());
}
function svRumpfBilder(host,level){
 if(!host)return;
 const key=level===2?'vierfuessler':'vierfuessler_'+(level+1);
 const names=['Hand abheben','Arm nach vorn strecken','Arm und gegenüberliegendes Bein strecken'];
 const frames=['vierfuessler',key].map((k,i)=>{
  const el=document.createElement('div'),image=new Image();
  el.className='sv-phasen '+k+(i?' zwei':'');
  image.alt=i?names[level]:'Vierfüßlerstand';
  image.src='fitness/'+(k==='vierfuessler'?'vierfuessler':'vierfuessler_arm')+'.webp';
  el.append(image);return el;
 });
 host.onclick=e=>e.stopPropagation();
 Promise.all(frames.map(el=>el.firstChild.decode())).then(()=>{
  if(!host.isConnected)return;
  const next=document.createElement('button'),caption=document.createElement('small');
  next.type='button';
  let phase=0;
  const show=i=>{
   phase=i;next.dataset.phase=String(i);frames.forEach((f,j)=>f.hidden=i!==j);
   caption.textContent=(i?'2 von 2 · ':'1 von 2 · ')+frames[i].firstChild.alt;
   next.textContent=i?'Zum Startbild':'Zweite Position zeigen';
  };
  next.onclick=()=>show(1-phase);
  host.append(...frames,caption,next);show(0);delete next.dataset.phase;host.hidden=false;
  svBildfolge(host,show,next);
 }).catch(()=>host.remove());
}
function svSchrittfolge(task,w,l){
 const steps=({
  3:[['Hochwerfen','Seitwärtsschritt','Fangen'],['Hochwerfen','Seitwärts','Richtung wechseln','Fangen'],['Hochwerfen','Seitwärts','Knie antippen','Fangen']],
  11:[['Nach rechts','Stand halten','Nach links','Stand halten'],['Nach rechts','Linkes Knie hoch','Nach links','Rechtes Knie hoch'],['Nach rechts','Stand halten','Nach links','Stand halten']],
  13:[['Links','Rechts'],['Seil nach vorn','Durchsteigen'],['Seil schwingen','Durchsteigen']],
  16:[['Neben die Stütze stellen','Einen Fuß leicht anheben','Ruhig stehen','Fuß absetzen und wechseln'],['Zwei Marken in Reichweite legen','Bei Bedarf festhalten','Erste Marke antippen','Zweite Marke antippen','Standbein wechseln'],['Ball neben die Stütze legen','Bei Bedarf festhalten','Mit der Sohle vorrollen','Ball zurückholen','Seite wechseln']],
  18:[['Tennisball loslassen','Einmal aufspringen lassen','Mit einer Hand fangen'],['Mit einer Hand loslassen','Einmal aufspringen lassen','Mit der anderen Hand fangen'],['Fußball mit der Sohle rollen','Dabei den Tennisball aufprellen','Mit der anderen Hand fangen','Fußball stoppen']],
  19:[['Zwei Marken setzen','Locker zur zweiten Marke laufen','Vor der Linie abbremsen','In Ruhe zurückgehen'],['Locker loslaufen','Vor der Linie abbremsen','Auf dem Rückweg die Richtung wechseln','Zum Start zurückkehren'],['Ball eng führen','Vor der Linie abbremsen','Ball nah am Fuß stoppen','Kontrolliert zurückdribbeln']],
  24:[['Standfeste Bank wählen','Langsam hinsetzen','Beide Füße aufstellen','Ruhig aufstehen'],['Langsam hinsetzen','Aufstehen','Im Stand kurz innehalten','Wieder hinsetzen'],['Ball seitlich bereitlegen','Von der Bank aufstehen','Sicher stehen','Ball mitnehmen']],
  28:[['Kurzen Weg auswählen','Locker losgehen','Entspannt zurückkommen'],['Ruhig losgehen','Auf den Atem achten','Eigenen Rhythmus finden'],['Wendepunkt wählen','Locker dorthin gehen','Umkehren','Entspannt zurückgehen']],
  34:[['Vertraute Strecke wählen','In Ruhe losgehen','Ohne Zeitvorgabe zurückkommen'],['Gehend starten','Wenn du regelmäßig läufst, locker traben','Wieder gehen','Im eigenen Tempo wechseln'],['Locker starten','Kannst du dich noch unterhalten?','Bei Bedarf langsamer gehen','Pausen selbst wählen']],
  20:[['Nach rechts drehen','Stand halten','Zur Mitte','Stand halten'],['Nach rechts drehen','Zur Mitte','Nach links drehen','Zur Mitte'],['Nach rechts drehen','Ball mitnehmen','Zurück zum Start','Nach links drehen','Ball mitnehmen','Zurück zum Start']],
  48:[['Schritt vor','Stand halten','Zurück'],['Rechts vor','Stand halten','Zurück','Links vor','Stand halten','Zurück'],['Rechts vor','Auf rechts stehen','Zurück','Links vor','Auf links stehen','Zurück']]
 })[w]?.[l];
 if(!steps)return;
 const box=document.createElement('details');
 box.className='sj-takt';
 box.innerHTML='<summary>Schrittfolge ansehen</summary><div><small></small><strong></strong><p></p><button type="button" data-next>Weiter</button><button type="button" data-play>Abspielen</button><label>Tempo<select aria-label="Tempo"><option value="3000">Ruhig</option><option value="1800">Normal</option><option value="1000">Zügig</option></select></label><label><input type="checkbox">Signalton</label></div>';
 task.after(box);
 const play=box.querySelector('[data-play]'),next=box.querySelector('[data-next]'),sound=box.querySelector('input'),tempo=box.querySelector('select');
 const Audio=window.AudioContext||window.webkitAudioContext;
 const manual=[3,16,18,19,24,28,34].includes(w);
 let back;
 if(manual){
  play.remove();tempo.parentElement.remove();sound.parentElement.remove();
  box.querySelector('summary').textContent=w===3?'Vor dem Wurf durchgehen':'Ablauf vorab ansehen';
  back=document.createElement('button');back.type='button';back.textContent='Zurück';next.before(back);
  back.onclick=e=>{e.stopPropagation();i=Math.max(0,i-1);render()};
  box.querySelector('strong').setAttribute('aria-live','polite');
 }else if(!Audio)sound.parentElement.remove();
 let i=0,timer=null,audio=null;
 function render(){
  box.querySelector('small').textContent='Schritt '+(i+1)+' von '+steps.length;
  box.querySelector('strong').textContent=steps[i];
  const last=manual&&i===steps.length-1;
  if(back)back.disabled=i===0;
  next.textContent=last?'Von vorn':'Weiter';
  box.querySelector('p').textContent=last?'Ende der Vorschau':'Danach: '+steps[(i+1)%steps.length];
 }
 function stop(){
  clearTimeout(timer);timer=null;play.textContent='Abspielen';
  observer.disconnect();document.removeEventListener('visibilitychange',stop);
  audio?.close().catch(()=>{});audio=null;
 }
 function visible(){return box.open&&box.isConnected&&!document.hidden&&box.getClientRects().length}
 const observer=new MutationObserver(()=>{if(!visible())stop()});
 function advance(){
  if(!visible()){stop();return}
  i=(i+1)%steps.length;render();
  if(sound.checked&&audio?.state==='running'&&(!(w===11&&l===2)||i%2===0)){
   const tone=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
   tone.frequency.value=i===0?740:540;
   gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.12);
   tone.connect(gain).connect(audio.destination);tone.start();tone.stop(now+.13);
  }
  timer=setTimeout(advance,Number(tempo.value));
 }
 next.onclick=e=>{e.stopPropagation();stop();i=(i+1)%steps.length;render()};
 sound.onchange=tempo.onchange=stop;
 play.onclick=e=>{
  e.stopPropagation();
  if(timer!==null){stop();return}
  if(sound.checked){
   try{audio=new Audio();audio.resume().catch(()=>{if(audio?.state!=='running')sound.checked=false})}
   catch{sound.checked=false}
  }
  play.textContent='Anhalten';
  document.addEventListener('visibilitychange',stop);
  for(let parent=box.parentElement;parent;parent=parent.parentElement)observer.observe(parent,{childList:true,attributes:true,attributeFilter:['hidden','class','style','open']});
  timer=setTimeout(advance,Number(tempo.value));
 };
 box.ontoggle=()=>{if(!box.open)stop()};
 render();
}
function svBallweg(w,l){
 const cone=(x,y)=>'<g transform="translate('+x+' '+y+')"><image href="fitness/markierung.webp" x="-6" y="-6" width="12" height="12"/></g>';
 const field=(x,y,width,height)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="3" fill="#99f1c2" fill-opacity=".21" stroke="#bafbd5" stroke-dasharray="4 3"/>';
 let phases,path,marks='',label,alt='';
 switch(w){
 case 5:
  if(l===1){
   marks='<path d="M15 159H285" stroke="white"/>'+field(120,142,60,17);
   path='M42 62 Q90 68 150 148 Q92 46 42 100';
   phases=['Im Ziel','Zurück'];label='Seitenansicht · Im Kreis aufsetzen und zurückspringen lassen';
  }else{
   marks=field(50,20,58,58)+(l===2?field(192,20,58,58):'');
   path='M150 154 L79 49';if(l===2)alt='M150 154 L221 49';
   label=l===2?'Draufsicht · Abwechselnd in beide Kreise werfen':'Draufsicht · In die Mitte des Kreises werfen';
  }
  break;
 case 29:
  marks='<path d="M20 92H280" stroke="white"/>';
  path='M30 92 Q70 92 110 92 Q150 92 190 92 Q230 92 270 92';
  if(l===2)marks+=[110,190,270].map(x=>cone(x,62)).join('');
  if(l)phases=l===1?['Langsam','Zügig','Langsam']:['Stopp 1','Stopp 2','Stopp 3'];
  label=['Den Ball an der Linie entlang schieben','Im Gehen das Tempo wechseln','Auf Höhe jeder Marke stoppen'][l];break;
 case 1:case 47:case 45:{
  const two=w===47&&l===1,throwIn=w===45;
  marks='<path d="M15 159H285" stroke="#fff" opacity=".65"/>'+field(202,139,75,20);
  path=throwIn?'M30 61 Q151 13 238 148':'M30 148 Q140 14 238 148';
  if(two||throwIn&&l===1){
   marks+=field(111,139,64,20);alt=throwIn?'M30 61 Q96 30 143 148':'M30 148 Q86 61 143 148';
  }
  if(throwIn&&l===2)path='M30 61 Q114 22 177 148 Q205 100 238 148';
  label='Seitenansicht · '+(alt?'Zwei Entfernungen':throwIn&&l===2?'Einmal vor dem Ziel aufsetzen':'Im markierten Bereich landen');break;
 }
 case 10:case 32:case 35:case 39:case 43:case 49:{
  marks='<path d="M15 159H285" stroke="white" opacity=".65"/>';
  const drill=(caption,start,...steps)=>{
   label='Seitenansicht · '+caption;
   path='M'+start+steps.map(s=>' Q'+s[1]).join('');
   phases=steps.map(s=>s[0]);
  };
  if(w===10)drill(['Nach dem Aufsprung fangen','Vor dem Fangen einmal klatschen','Beim nächsten Versuch den Fuß wechseln'][l],
   '42 140',['Aufsprung','108 8 168 148'],['Fangen','206 57 245 82']);
  if(w===32){
   if(!l)drill('Im Sitzen zwischen den Füßen rollen','75 148',['Hin','150 148 225 148'],['Zurück','150 148 75 148']);
   else drill(l===1?'Im Sitzen kurz anheben':'Im Sitzen zweimal spielen','55 148',
    ...(l===2?[['Zweiter Kontakt','95 62 148 139']]:[]),['Absetzen','185 75 232 148']);
  }
  if(w===35)drill(['Vom Oberschenkel fallen lassen','Vor dem Aufsprung mit dem Fuß berühren','Danach die Seite wechseln'][l],
   '52 77',...(l?[['Fuß','55 106 74 126']]:[]),['Aufsprung',l?'99 89 127 148':'55 112 74 148'],['Mitnehmen','150 114 176 139'],['Weiterrollen','200 148 248 148']);
  if(w===39)drill(['Auf dem Fuß halten und fangen','Kurz anheben und fangen','Vom einen Fuß zum anderen'][l],
   '93 137',l===2?['Anderer Fuß','142 38 205 136']:['Fangen',l?'117 26 162 65':'105 88 135 66']);
  if(w===43)drill(['Vom Oberschenkel hochspielen','Beide Oberschenkel einsetzen','Danach mit dem Fuß spielen'][l],
   '44 89',...(l?[['Andere Seite','76 19 121 89']]:[]),...(l===2?[['Fuß','160 29 194 135']]:[]),['Fangen','213 22 251 62']);
  if(w===49)drill(['Mit der Innenseite hochspielen','Zwei Kontakte mit der Innenseite','Nach jedem Kontakt den Fuß wechseln'][l],
   '45 136',...(l?[ [l===2?'Anderer Fuß':'Zweiter Kontakt','90 29 147 136'] ]:[]),...(l===2?[['Erster Fuß','178 29 216 136']]:[]),['Fangen','227 20 258 66']);
  break;
 }
 case 4:{
  marks='<path d="M15 159H285" stroke="white" opacity=".65"/>';
  const count=1+2*l,dx=180/count;
  path='M30 46 Q30 106 40 148 Q51 106 60 125';
  for(let n=1;n<count;n++)path+=' Q'+(60+(n-.5)*dx)+' 16 '+(60+n*dx)+' 125';
  path+=' Q'+(240-dx/2)+' 32 252 61';
  label='Seitenansicht · '+(l===2?'Fünf Kontakte, Füße abwechseln':l?'Drei Kontakte und fangen':'Einmal hochspielen und fangen');
  break;
 }
 case 12:case 21:{
  const finish=w===12,ground=148;
  marks='<path d="M15 159H285" stroke="white" opacity=".65"/><circle cx="78" cy="'+ground+'" r="5" fill="#ffbd79"/>';
  if(finish&&l)marks+=field(192,139,92,24);
  path=finish?'M60 39 Q60 100 78 148 Q91 113 108 126 Q166 48 246 148':'M60 39 Q60 100 78 148 Q101 91 127 119 Q162 34 210 78';
  label='Seitenansicht · '+(finish?(l?'Nach dem Aufspringen in die Zone spielen':'Aufspringen lassen und nach vorn spielen'):(l?'Mit dem Außenrist anheben und fangen':'Nach dem Aufspringen leicht anheben'));
  break;
 }
 case 25:
  marks='<path d="M70 45V12H230V45" fill="none" stroke="white" stroke-width="3"/>';
  path=l===0?'M24 144 H148 L169 29':l===1?'M276 144 H156 L139 111 L119 29':'M276 144 H156 L119 29';
  if(l===2)alt='M24 144 H144 L181 29';
  label=l===2?'Querpass direkt flach abschließen':l?'Von rechts mitnehmen und flach abschließen':'Querpass von links flach ins Tor spielen';
  break;
 case 31:
  marks='<path d="M15 159H285" stroke="white" opacity=".65"/>';
  path=l?'M96 105 Q150 11 204 105':'M136 105 Q150 11 164 105';
  if(l===2)marks+='<path d="M204 105 Q215 126 222 148" stroke="#ffcd90" stroke-dasharray="2 5" fill="none"/>'+field(197,146,50,16);
  label='Seitenansicht · '+(l===2?'Landestelle ansagen, vor der Brust fangen':l?'Nach dem Seitenschritt fangen':'Flug des weichen Balls beobachten');
  break;
 case 41:
  path=l===0?'M99 35 V139':l===1?'M99 35 V139 H201':'M139 90 A43 43 0 1 1 53 90 A43 43 0 1 1 139 90';
  if(l===2)alt='M161 90 A43 43 0 1 0 247 90 A43 43 0 1 0 161 90';
  label=l===2?'Im Sitzen abwechselnd kleine Kreise rollen':l?'Zurückrollen und an den anderen Fuß übergeben':'Im Sitzen zur Sohle zurückrollen';
  break;
 case 14:
  marks=l===2?cone(229,68)+cone(229,128):field(123,73,54,45);
  path='M150 19 L150 95'+(l===2?' L267 98':'');
  label=l===2?'Bei der Annahme nach rechts mitnehmen':'Unter der Sohle stoppen';break;
 case 15:case 52:
  marks='<path d="M48 49V9H252V49" fill="none" stroke="white" stroke-width="3"/>';
  if(w===15){
   if(l)marks+=field(55,14,91,32);
   path=l===2?'M173 161 L152 119 L102 30':l?'M150 149 L102 30':'M150 149 L150 30';
   label=l===2?'Andribbeln und abschließen':l?'Ziel links wählen':'Aus dem Stand ins Tor';
  }else{
   path=l?'M30 144 L103 141 L195 29':'M83 146 L195 29';
   if(l===2)alt='M270 144 L197 141 L105 29';
   label=l===2?'Von beiden Seiten abschließen':l?'Quer mitnehmen und abschließen':'Seitlich zum Tor';
  }break;
 case 17:
  marks=cone(150,79);path='M106 158 L106 79 A44 44 0 0 1 194 79 L194 158';
  if(l)alt='M211 158 L211 79 A61 61 0 0 0 89 79 L89 158';
  label=l?'In beide Richtungen drehen':'Um die Markierung zurück';break;
 case 26:
  marks=cone(150,94)+(l?field(75,14,150,34):'');
  path='M150 158 Q33 88 150 31';if(l===2)alt='M150 158 Q267 88 150 31';
  label=l===2?'Links und rechts um die Marke':'Mit Effet um die Marke';break;
