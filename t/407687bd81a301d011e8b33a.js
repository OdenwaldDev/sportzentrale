  M.querySelector('#s1fvgl').onclick=()=>{ closeOverlay(); const ids=[pid]; if(b.ref&&b.ref.id)ids.push(b.ref.id); s1Vergleich(ids,b); };
  M.querySelector('#s1fok').onclick=async()=>{ const v=id=>M.querySelector(id).value;
    const upd={bedarf_id:bid,player_id:pid,stufe:v('#s1fs'),kontakt:v('#s1fk'),machbarkeit:v('#s1fm'),entscheidung:v('#s1fe'),verantwortlich:v('#s1fv'),naechster_schritt:v('#s1fn'),
      wiedervorlage:v('#s1fw'),verbindung:M.querySelector('#s1fb').checked,gespraech:v('#s1fg')};
    if(v('#s1fi')!==(k.interesse||''))upd.interesse=v('#s1fi');
    if(upd.stufe!==k.stufe||upd.kontakt!==k.kontakt||upd.entscheidung!==k.entscheidung)upd.letzte_aktion=`${S1_STUFE[upd.stufe]}, ${S1_ENT[upd.entscheidung]}`;
    if(upd.entscheidung==='verpflichtet'&&k.entscheidung!=='verpflichtet'&&!M.dataset.ok){ M.dataset.ok='1'; return kToast('Nochmal tippen: Verpflichtung bestätigen'); }
    try{ await s1KandSet(upd); closeOverlay(); kToast('✓ Gespeichert'); }catch(e){ kToast('⚠️ '+e.message); } };
}

/* ---------- Vergleich (Aktion, verbale Unterschiede, §5) ---------- */
function s1Vergleich(ids,b){
  ids=[...new Set((ids||[]).filter(Boolean))].slice(0,3); const L=ids.map(id=>sv4P(id)).filter(Boolean).map(s1Sp); if(!L.length)return;
  const z=(f,fmt)=>L.map(s=>`<td>${fmt?fmt(s):k1E(s[f]??'?')}</td>`).join('');
  const attr=Object.entries(V1K.ATTR_L).map(([a,l])=>`<tr><th>${k1E(l)}</th>${z(a,s=>s.attr&&s.attr[a]!=null?`<b>${s.attr[a]}</b>`:'?')}</tr>`).join('');
  const a=L[0], saetze=L.slice(1).map(o=>{ const d=a.ca!=null&&o.ca!=null?a.ca-o.ca:null;
    const t=[`${a.name} gegenüber ${o.name}: Stärke ${d==null?'nicht vergleichbar':`${d>0?'+':''}${d}, ${V1K.unterschied(a.ca,o.ca,a.sicherheit,o.sicherheit)}`}`];
    if(a.p24!=null&&o.p24!=null)t.push(`in 24 Monaten ${V1K.unterschied(a.p24,o.p24,a.sicherheit,o.sicherheit)} (${a.p24} zu ${o.p24})`);
    if(a.alter&&o.alter&&Math.abs(a.alter-o.alter)>=3)t.push(`${Math.abs(a.alter-o.alter)} Jahre ${a.alter<o.alter?'jünger':'älter'}`);
    const at=Object.keys(V1K.ATTR_L).filter(k=>a.attr&&o.attr&&a.attr[k]!=null&&o.attr[k]!=null&&Math.abs(a.attr[k]-o.attr[k])>=1).map(k=>`${V1K.ATTR_L[k]} ${a.attr[k]>o.attr[k]?'besser':'schwächer'}`);
    if(at.length)t.push('im Eye-Test '+at.join(', '));
    return t.join(', ')+'.'; });
  const M=svModal(`<h2 style="margin:0 0 4px">Vergleich</h2>${b?`<p class="note">${k1E(b.titel)}, Zielniveau ${s1Ziel(b)}</p>`:''}
    <div class="k1-tw"><table class="s1-vgl"><thead><tr><th></th>${L.map(s=>`<th><span class="lnk" data-svp="${k1E(s.id)}">${k1E(s.name)}</span></th>`).join('')}</tr></thead><tbody>
      <tr><th>Stärke</th>${z('ca',s=>`<b>${s.ca??'?'}</b>`)}</tr><tr><th>Sicherheit</th>${z('sicherheit')}</tr><tr><th>Form</th>${z('form',s=>s.form==null?'?':(s.form>0?'+':'')+s.form)}</tr>
      <tr><th>24 Monate</th>${z('p24')}</tr><tr><th>Position</th>${z('pos',s=>k1E([svPosVon(s)].concat(s.pos2).filter(Boolean).join(', ')))}</tr><tr><th>Alter</th>${z('alter')}</tr>
      <tr><th>Verein</th>${z('club',s=>k1E([s.club,s.liga].filter(Boolean).join(', ')||'?'))}</tr>${attr}</tbody></table></div>
    ${saetze.length?`<ul class="s1-satz">${saetze.map(t=>`<li>${k1E(t)}</li>`).join('')}</ul>`:''}
    <div class="btnrow"><button class="btn ghost" type="button" data-x>Schließen</button></div>`);
  M.querySelector('[data-x]').onclick=()=>closeOverlay();
  M.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>{ closeOverlay(); openModal(x.dataset.svp); });
}

/* ---------- Entdecken: Markt, Radar, Rückkehrer, Talente ---------- */
function s1Entdecken(){
  const P=k1Panel('entdecken'); if(!P||!s1Bereit(P,s1Entdecken))return;
  const seg=`<div class="k1-seg">${[['markt','Markt'],['radar','Radar'],['rueck','Rückkehrer'],['talente','Talente']].map(([k,l])=>`<button type="button" class="${S1.ent===k?'on':''}" data-s1e="${k}">${l}</button>`).join('')}</div>`;
  let body='';
  if(S1.ent==='radar')body=s1Radar(); else if(S1.ent==='rueck')body=s1Rueck(); else if(S1.ent==='talente')body=s1Talente(); else { S1.ent='markt'; body=s1Markt(); }
  P.innerHTML=`${k1Kopf('Entdecken','Spieler finden, bevor ein Bedarf drängt. Treffer lassen sich einem Bedarf zuordnen.')}<div class="k1-leiste">${seg}</div>${body}`;
  P.querySelectorAll('[data-s1e]').forEach(x=>x.onclick=()=>{ S1.ent=x.dataset.s1e; s1Entdecken(); });
  P.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp));
  P.querySelectorAll('[data-s1kl]').forEach(x=>x.onclick=()=>{ V1NAV.klassisch=true; goTab(x.dataset.s1kl); });
  P.querySelectorAll('[data-s1zub]').forEach(x=>x.onclick=async()=>{ const [bid,pid]=x.dataset.s1zub.split('|'); x.disabled=true;
    try{ await s1KandSet({bedarf_id:bid,player_id:pid,quelle:S1.ent==='radar'?'radar':'manuell'}); kToast('✓ Als Kandidat aufgenommen'); }catch(e){ kToast('⚠️ '+e.message); } s1Entdecken(); });
  P.querySelectorAll('[data-s1mf]').forEach(x=>x.onchange=x.oninput=()=>{ S1.mf[x.dataset.s1mf]=x.value; clearTimeout(S1._mt); S1._mt=setTimeout(()=>{ s1Entdecken(); const f=document.querySelector(`#panel-entdecken [data-s1mf="${x.dataset.s1mf}"]`); if(f&&x.tagName==='INPUT'){ f.focus(); try{ f.setSelectionRange(f.value.length,f.value.length); }catch(e){} } },x.tagName==='INPUT'?350:0); });
  P.querySelectorAll('[data-s1ms]').forEach(x=>x.onclick=()=>{ const k=x.dataset.s1ms; if(S1.msort.k===k)S1.msort.d*=-1; else S1.msort={k,d:k==='name'?1:-1}; s1Entdecken(); });
}
function s1BedarfKnopf(p){ const b=s1BedarfFuer(p); if(!b)return ''; const drin=(SV4.bk||[]).some(k=>k.bedarf_id===b.id&&k.player_id===p.id);
  return drin?`<small>Kandidat für ${k1E(b.titel)}</small>`:`<button class="btn sm ghost" type="button" data-s1zub="${k1E(b.id)}|${k1E(p.id)}" title="${k1E(b.titel)}">+ ${k1E(V1K.POSL[s1Pos(b)])}</button>`; }
function s1Markt(){
  const f=S1.mf, q=String(f.q||'').trim().toLowerCase();
  let L=players.filter(p=>s1Extern(p)&&!p.isJugend&&k1W(p.id).ca!=null).map(s1Sp)
    .filter(s=>!f.pos||V1K.passung(s,f.pos)>=.8).filter(s=>!f.liga||s1LigaKeys(s.p).includes(f.liga)).filter(s=>!f.alter||(s.alter!=null&&s.alter<=+f.alter))
    .filter(s=>!q||s.name.toLowerCase().includes(q)||String(s.club).toLowerCase().includes(q));
  const k=S1.msort.k, d=S1.msort.d, val=s=>k==='name'?s.name:k==='alter'?(s.alter??99):k==='sicherheit'?({hoch:3,mittel:2,niedrig:1}[s.sicherheit]||0):(s[k]??-1);
  L.sort((a,b)=>{ const x=val(a),y=val(b); return (x<y?-1:x>y?1:0)*d||a.name.localeCompare(b.name,'de'); });
  const n=L.length; L=L.slice(0,150);
  const th=(key,l)=>`<th><button type="button" class="k1-sort${k===key?' on':''}" data-s1ms="${key}">${l}${k===key?(d<0?' ↓':' ↑'):''}</button></th>`;
  const ligen=['GL','KOL','KLA','KLB','KLC','KLD'];
  return `<div class="k1-leiste"><input data-s1mf="q" placeholder="Name oder Verein" value="${k1E(f.q)}" style="min-width:160px">
      <label>Position <select data-s1mf="pos"><option value="">alle</option>${V1K.POS.map(x=>`<option${f.pos===x?' selected':''}>${x}</option>`).join('')}</select></label>
      <label>Liga <select data-s1mf="liga"><option value="">alle</option>${ligen.map(x=>`<option value="${x}"${f.liga===x?' selected':''}>${V1K.LIGA[x]}</option>`).join('')}</select></label>
      <label>bis Alter <input data-s1mf="alter" type="number" min="16" max="45" value="${k1E(f.alter)}" style="width:70px"></label>
      <button class="btn sm ghost" type="button" data-s1kl="best">Klassischer Markt</button></div>
    <div class="card"><div class="k1-tw"><table class="k1-t"><thead><tr>${th('name','Spieler')}<th>Pos</th><th>Verein</th>${th('ca','Stärke')}${th('p24','24M')}${th('sicherheit','Sicherheit')}${th('alter','Alter')}<th>Bedarf</th></tr></thead><tbody>
      ${L.map(s=>`<tr><td><span class="lnk" data-svp="${k1E(s.id)}">${k1E(s.name)}</span></td><td>${k1E(svPosVon(s)||'?')}</td><td><small>${k1E([s.club,s.liga].filter(Boolean).join(' · '))}</small></td>
        <td><b>${s.ca}</b></td><td>${s.p24??''}</td><td><span class="v1-c s-${k1E(s.sicherheit)}">${k1E(s.sicherheit||'?')}</span></td><td>${s.alter??''}</td><td>${s1BedarfKnopf(s.p)}</td></tr>`).join('')}</tbody></table></div>
      <p class="note small">${n} Spieler${n>150?', die ersten 150 gezeigt. Filter eingrenzen.':'.'}</p></div>`;
}
function s1Radar(){
  const L=players.filter(p=>s1Extern(p)&&(k1W(p.id).signale||[]).length).map(s1Sp).sort((a,b)=>b.signale.length-a.signale.length||(b.ca||0)-(a.ca||0)).slice(0,60);
  return `<div class="card"><h3 class="trh">${SVI('eye')} Radar <small>${L.length}</small></h3><p class="note small">Auffällige Entwicklungen aus den Spieldaten: höhere Liga, größere Rolle, außergewöhnlicher Output, Aufwärtstrend.</p>
    ${L.map(s=>`<div class="s1-m">${s1Ca(s)}<div class="s1-mt"><b class="lnk" data-svp="${k1E(s.id)}">${k1E(s.name)}</b><small>${s1Unter(s)}</small><p>${s.signale.map(g=>`<span class="s1-sig">${k1E(g.t)}</span>`).join('')}</p></div>
      <div class="s1-ma">${s1BedarfKnopf(s.p)}</div></div>`).join('')||'<p class="note">Gerade keine Signale.</p>'}
    <div class="btnrow"><button class="btn sm ghost" type="button" data-s1kl="radar">Klassisches Radar</button></div></div>`;
}
function s1Rueck(){
  const L=typeof rk43Liste==='function'?rk43Liste():null;
  if(L==null){ try{ if(typeof VR!=='undefined'&&!VR.atLoaded&&typeof vrLoadAllTime==='function'&&!S1._rkL){ S1._rkL=1; Promise.resolve(vrLoadAllTime()).then(()=>{ if(svCurTab()==='entdecken'&&S1.ent==='rueck')s1Entdecken(); }); } }catch(e){}
    return `<div class="card"><div class="empty">Vereinsstatistik wird geladen …</div></div>`; }
  const R=L.map(x=>({x,p:sv4P(x.pid)})).filter(y=>y.p&&svScoutInScope(y.p)).map(y=>Object.assign(y,{s:s1Sp(y.p)}));
  return `<div class="card"><h3 class="trh">${SVI('refresh')} Rückkehrer <small>${R.length}</small></h3><p class="note small">Ehemalige mit vielen Spielen für uns, die jetzt woanders spielen. Mit aktueller Stärke und passendem offenen Bedarf.</p>
    ${R.map(({x,s})=>`<div class="s1-m">${s1Ca(s)}<div class="s1-mt"><b class="lnk" data-svp="${k1E(s.id)}">${k1E(s.name)}</b><small>${s1Unter(s)}</small><p>${x.tot.sp} Spiele für uns${s.p24!=null?` · in 24 Monaten ${s.p24}`:''}</p></div>
      <div class="s1-ma">${s1BedarfKnopf(s.p)}</div></div>`).join('')||'<p class="note">Keine Rückkehrer im Datenbestand.</p>'}</div>`;
}
function s1Talente(){
  const L=players.filter(p=>s1Extern(p)&&k1W(p.id).ca!=null).map(s1Sp).filter(s=>s.alter!=null&&s.alter<=21).sort((a,b)=>(b.p24??b.ca??0)-(a.p24??a.ca??0)).slice(0,60);
  return `<div class="card"><h3 class="trh">${SVI('sprout')} Talente <small>${L.length}</small></h3><p class="note small">Externe Spieler bis 21 Jahre, sortiert nach der Projektion in 24 Monaten. Eigene Jugend steht in der Kaderplanung.</p>
    ${L.map(s=>`<div class="s1-m">${s1Ca(s)}<div class="s1-mt"><b class="lnk" data-svp="${k1E(s.id)}">${k1E(s.name)}</b><small>${s1Unter(s)}</small><p>${s.p24!=null?`In 24 Monaten ${s.p24}`:'Noch keine Projektion'}${s.sicherheit==='niedrig'?', noch unsicher':''}</p></div>
      <div class="s1-ma">${s1BedarfKnopf(s.p)}</div></div>`).join('')||'<p class="note">Keine jungen externen Spieler mit Stärke.</p>'}
    <div class="btnrow"><button class="btn sm ghost" type="button" data-s1kl="jugend">Klassische Talentliste</button></div></div>`;
}

/* ---------- Beobachtung: Hinweise, wo Eye-Test und Daten deutlich auseinanderliegen ---------- */
function s1EyeHinweise(){
  if(!S1.attr||!V1.werte)return [];
  const out=[];
  for(const [pid,a] of Object.entries(S1.attr)){ const p=sv4P(pid), w=k1W(pid); if(!p||w.ca==null)continue;
    const v=Object.keys(V1K.ATTR_L).map(k=>a[k]).filter(x=>x!=null); if(!v.length)continue;
    const lk=s1LigaKey(p)||(sv4Team(p)==='1'?'KLA':sv4Team(p)==='2'?'KLC':null); if(!lk||!V1K.ANKER[lk])continue;
    const e=v.reduce((s,x)=>s+x,0)/v.length, erwartet=Math.round(V1K.ANKER[lk]+(e-3)*5), d=w.ca-erwartet;
    if(Math.abs(d)>=8)out.push({p,ca:w.ca,erwartet,d,n:a.n||1}); }
  return out.sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,8);
}
if(typeof bfRender==='function'){ const _bf47=bfRender; bfRender=function(){ const r=_bf47.apply(this,arguments);
  try{ if(!V1.an)return r; const P=document.getElementById('panel-blick'); if(!P)return r;
    if(!S1.attr){ s1AttrLaden().then(()=>{ if(svCurTab()==='blick')bfRender(true); }); return r; }
    P.querySelector('.s1-hin')?.remove(); const H=s1EyeHinweise(); if(!H.length)return r;
    const c=document.createElement('div'); c.className='card s1-hin';
    c.innerHTML=`<h3 class="trh">${SVI('eye')} Eye-Test und Daten uneinig <small>${H.length}</small></h3><p class="note small">Hier lohnt ein weiterer Blick: Der Eye-Test sieht den Spieler deutlich anders als die Spieldaten. Bei Bedarf „Bewertung prüfen“ im Profil nutzen.</p>
      ${H.map(h=>`<div class="k1-oe"><span class="lnk" data-svp="${k1E(h.p.id)}">${k1E(h.p.name)}</span><small>Daten ${h.ca}, Eye-Test spricht eher für ${h.erwartet} (${h.n} Test${h.n>1?'s':''})</small><b>${h.d>0?'Daten höher':'Eye-Test höher'}</b></div>`).join('')}`;
    P.prepend(c); c.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp));
  }catch(e){ console.warn('Beobachtung V1',e); }
  return r; }; }

/* ---------- Navigation: Scouting-Reiter rendern ---------- */
{ const _gt47=goTab; goTab=function(tab){ const r=_gt47.apply(this,arguments);
  try{ const c=svCurTab(); if(c==='sbedarf')s1Bedarfe(); else if(c==='skand')s1Kandidaten(); else if(c==='entdecken')s1Entdecken(); }catch(e){ console.warn('Scouting V1',e); }
  return r; }; }
{ const _co47=closeOverlay; closeOverlay=function(){ const r=_co47.apply(this,arguments);
  try{ const c=svCurTab(); if(c==='skand')setTimeout(s1Kandidaten,60); else if(c==='sbedarf')setTimeout(s1Bedarfe,60); }catch(e){} return r; }; }

/* =====================================================================
   Sportzentrale · Umbau V1, Paket F: Mannschaft = DIESE WOCHE (hinter dem Schalter ui_v1)
   Mannschaft: Übersicht | Spieler | Training | Spiele | Verfügbarkeit | Organisation
   - Übersicht: nächstes Spiel, nächstes Training, wer fehlt, offene Aufgaben (nur lesen und weiterleiten)
   - Verfügbarkeit: Verletzungen und Abwesenheiten in einer Zeitleiste, Pflege in den bisherigen Ansichten
   - Organisation: Abstimmungen, Materialdienst, Kasse
   - Spieler: „Mehrere Spieler bearbeiten“ führt in die Massenpflege; dort kein Eye-Test mehr (der liegt im Profil)
   ===================================================================== */
const F1={ladeSp:false,ladeKb:false,ladeAbw:false};
function f1Team(){ try{ return typeof mnCtx==='function'?mnCtx():'1'; }catch(e){ return '1'; } }
function f1Mein(pid){ const p=sv4P(pid); return !!p&&sv4Team(p,sv4S())===f1Team(); }
function f1Tag(d){ try{ return new Date(d+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}); }catch(e){ return d; } }
function f1Laden(again,orga){
  const L=[];
  if(!orga&&typeof SP!=='undefined'&&!SP.loaded&&!F1.ladeSp&&typeof spLoad==='function'){ F1.ladeSp=true; L.push(Promise.resolve(spLoad()).catch(()=>{})); }
  if((!orga||orga.abst)&&typeof KB!=='undefined'&&!KB.loaded&&!F1.ladeKb&&typeof kbLoad==='function'){ F1.ladeKb=true; L.push(Promise.resolve(kbLoad()).catch(()=>{})); }
  if((!orga||orga.material)&&typeof SV91!=='undefined'&&!SV91.loaded&&!F1.ladeAbw&&typeof sv91Load==='function'){ F1.ladeAbw=true; L.push(Promise.resolve(sv91Load()).catch(()=>{})); }
  if(L.length)Promise.all(L).then(()=>{ try{ if(svCurTab()==='training'&&['uebersicht','verf','orga'].includes(TR.view))again(); }catch(e){} });
}
function f1Lesen(view){
  const key=view==='abst'||view==='kasse'?SVR_KBV[view]:SVR_TRV[view];
  return typeof SVR!=='undefined' && SVR.loaded && typeof svrKey==='function' &&
    SVR.konto===svrKey() && SVR.konto!=='svbc-rechte-' &&
    typeof svDarf==='function' && !!key && svDarf(key)===true;
}
function f1Verletzt(){ if(!f1Lesen('injuries'))return []; return (TR.st.injuries||[]).filter(i=>!i.z&&f1Mein(i.p)); }
function f1Abwesend(von,bis){ if(!f1Lesen('urlaub'))return []; return (typeof SV91!=='undefined'?SV91.abw:[]).filter(a=>a.bis>=von&&a.von<=bis&&f1Mein(a.player_id)); }
function f1NaechstesSpiel(){
  const t=trToday();
  try{ if(typeof spNext==='function'&&SP.loaded){ const f=spNext(f1Team()==='2'?'D2':'A')[0]; if(f)return {datum:f.datum,zeit:f.zeit||'',titel:`${f.heim||'?'} gegen ${f.gast||'?'}`,wb:f.wettbewerb||''}; } }catch(e){}
  const p=(KB.polls||[]).filter(x=>x.art==='spiel'&&x.datum>=t).sort((a,b)=>a.datum<b.datum?-1:1)[0];
  return p?{datum:p.datum,zeit:p.zeit||'',titel:p.titel||'Spiel',wb:''}:null;
}
function f1NaechstesTraining(){ const t=trToday(); return (KB.polls||[]).filter(x=>x.art==='training'&&x.datum>=t).sort((a,b)=>(a.datum+(a.zeit||''))<(b.datum+(b.zeit||''))?-1:1)[0]||null; }
function f1Zusagen(poll){ try{ const V=(KB.votes||[]).filter(v=>v.poll_id===poll.id); return {ja:V.filter(v=>v.antwort==='zu').length,n:V.length}; }catch(e){ return null; } }
function f1Aufgaben(){
  const t=trToday(), out=[];
  (KB.polls||[]).filter(p=>p.datum>=t&&TRC.diffDays(p.datum,t)<=3&&!p.geteilt_at&&!p.geschlossen).forEach(p=>out.push({t:`Abstimmung „${p.titel||p.art}“ am ${f1Tag(p.datum)} ist noch nicht verschickt`,go:'kabine:abst'}));
  (KB.polls||[]).filter(p=>p.art==='training'&&p.datum<t&&TRC.diffDays(t,p.datum)<=7&&!(TR.st.sessions||[]).some(s=>s.d===p.datum)).forEach(p=>out.push({t:`Training am ${f1Tag(p.datum)}: Beteiligung noch nicht erfasst`,go:'training:sessions'}));
  try{ if(typeof SV91!=='undefined'&&SV91.loaded){ const in7=sv91Add(t,7); if(!sv91MdAm(in7)&&!sv91MdAm(t))out.push({t:'Materialdienst für die nächsten Tage ist nicht vergeben',go:'training:material'}); } }catch(e){}
  f1Verletzt().filter(i=>TRC.diffDays(t,i.b)>=28&&!i.pr).slice(0,3).forEach(i=>out.push({t:`${trName(i.p)} ist seit ${TRC.diffDays(t,i.b)} Tagen verletzt: Stand klären`,go:'training:injuries'}));
  return out.filter(a=>f1Lesen(a.go.split(':')[1])).slice(0,8);
}
function f1Seg(cur,L){ return `<div class="k1-leiste"><div class="k1-seg">${L.map(([k,l])=>`<button type="button" class="${cur===k?'on':''}" data-f1go="${k}">${l}</button>`).join('')}</div></div>`; }
function f1Bind(B){ B.querySelectorAll('[data-f1go]').forEach(b=>b.onclick=()=>{ const k=b.dataset.f1go; if(k==='kasse')goTab('kasse'); else sv4Go(k); });
  B.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp)); }

/* ---------- Übersicht ---------- */
MN_VIEWS.uebersicht=function(B){
  if(!['games','sessions','feste','injuries','urlaub','betl','abst','material'].some(f1Lesen)){
    B.innerHTML='<p class="note" role="status">Für dieses Konto ist keine Mannschaftsübersicht verfügbar.</p>';
    return;
  }
  f1Laden(()=>trRender());
  const t=trToday(), sp=f1Lesen('games')&&f1NaechstesSpiel(), tr=f1Lesen('sessions')&&f1NaechstesTraining(), verl=f1Verletzt(), woche=f1Abwesend(t,sv91Add?sv91Add(t,7):t), auf=f1Aufgaben();
  const z=tr&&f1Lesen('abst')?f1Zusagen(tr):null;
  let ve=null; try{ if(f1Lesen('feste')&&typeof s83KalSicher==='function')s83KalSicher('uebersicht');
    ve=f1Lesen('feste')&&typeof s81Feste==='function'&&KAL.loaded?s81Feste().filter(i=>(i.bis||i.d)>=t)[0]||null:null; }catch(e){}
  const vp=ve&&f1Lesen('abst')&&typeof s83Poll==='function'?s83Poll(ve.id):null, vz=vp?s83Zahl(vp):null, darfV=typeof s81DarfAnlegen==='function'&&s81DarfAnlegen();
  B.innerHTML=`<div class="f1-grid">
    ${f1Lesen('games')?`<div class="card"><h3 class="trh">${SVI('pitch')} Nächstes Spiel</h3>${sp?`<p class="f1-gr">${k1E(f1Tag(sp.datum))}${sp.zeit?' · '+k1E(String(sp.zeit).slice(0,5)):''}</p><p>${k1E(sp.titel)}${sp.wb?` <small>${k1E(sp.wb)}</small>`:''}</p>`:'<p class="note">Kein Spiel geplant.</p>'}
      <div class="btnrow"><button class="btn sm ghost" type="button" data-f1go="training:games">Spiele</button></div></div>`:''}
    ${f1Lesen('sessions')?`<div class="card"><h3 class="trh">${SVI('users')} Nächstes Training</h3>${tr?`<p class="f1-gr">${k1E(f1Tag(tr.datum))}${tr.zeit?' · '+k1E(String(tr.zeit).slice(0,5)):''}</p><p>${k1E(tr.titel||'Training')}${tr.ort?' · '+k1E(tr.ort):''}${z&&z.n?` · ${z.ja} Zusagen`:''}</p>`:'<p class="note">Keine Abstimmung für das nächste Training.</p>'}
      <div class="btnrow"><button class="btn sm ghost" type="button" data-f1go="training:sessions">Training</button>${f1Lesen('abst')?`<button class="btn sm ghost" type="button" data-f1go="kabine:abst">Abstimmungen</button>`:''}</div></div>`:''}
    ${f1Lesen('feste')?`<div class="card"><h3 class="trh">${SVI('cal')} Nächste Veranstaltung</h3>${ve?`<p class="f1-gr">${k1E(f1Tag(ve.d))}${ve.z?' · '+k1E(String(ve.z).slice(0,5)):''}</p><p>${k1E(ve.t||'Veranstaltung')}${ve.ort?' · '+k1E(ve.ort):''}${vz?` · ${vz.zu} Zusagen`:''}</p>`:'<p class="note">Keine Veranstaltung geplant.</p>'}
      <div class="btnrow">${darfV?`<button class="btn sm ghost" type="button" data-f1neuv>${SVI('plus')} Veranstaltung erstellen</button>`:''}<button class="btn sm ghost" type="button" data-f1go="training:feste">Veranstaltungen</button></div></div>`:''}
    ${f1Lesen('injuries')||f1Lesen('urlaub')?`<div class="card"><h3 class="trh">${SVI('info')} Wer fehlt <small>${verl.length+woche.length}</small></h3>
      ${verl.map(i=>`<div class="k1-oe"><span class="lnk" data-svp="${k1E(i.p)}">${k1E(trName(i.p))}</span><small>verletzt seit ${k1E(TRC.fmt(i.b))}</small></div>`).join('')}
      ${woche.map(a=>`<div class="k1-oe"><span class="lnk" data-svp="${k1E(a.player_id)}">${k1E(trName(a.player_id))}</span><small>abwesend bis ${k1E(f1Tag(a.bis))}</small></div>`).join('')}
      ${verl.length+woche.length?'':'<p class="note">Keine sichtbaren Ausfälle.</p>'}<div class="btnrow"><button class="btn sm ghost" type="button" data-f1go="training:verf">Verfügbarkeit</button></div></div>`:''}
    ${auf.length?`<div class="card"><h3 class="trh">${SVI('check')} Offene Aufgaben <small>${auf.length}</small></h3>
      ${auf.map(a=>`<div class="k1-oe"><span>${k1E(a.t)}</span><button class="btn sm ghost" type="button" data-f1go="${k1E(a.go)}">Öffnen</button></div>`).join('')}</div>`:''}
    ${f1Lesen('betl')?`<div class="card"><h3 class="trh">${SVI('activity')} Beteiligung</h3><p class="note">Training, Spiele und Veranstaltungen je Spieler seit Saisonbeginn.</p>
      <div class="btnrow"><button class="btn sm ghost" type="button" data-f1go="training:betl">Ansehen</button><button class="btn sm ghost" type="button" data-f1pdf>${SVI('download')} Als PDF</button></div></div>`:''}</div>`;
  if(!auf.length && !['games','sessions','feste','injuries','urlaub','betl'].some(f1Lesen)){
    B.innerHTML='<p class="note" role="status">Keine offenen Aufgaben.</p>';
    return;
  }
  f1Bind(B);
  const nv=B.querySelector('[data-f1neuv]'); if(nv)nv.onclick=()=>s83Form(null);
  const pd=B.querySelector('[data-f1pdf]'); if(pd)pd.onclick=()=>{ if(f1Lesen('betl'))s83BetExport(); };
};

/* ---------- Verfügbarkeit ---------- */
MN_VIEWS.verf=function(B){
  f1Laden(()=>trRender());
  const t=trToday(), bis=sv91Add(t,28), E=[];
  f1Verletzt().forEach(i=>E.push({pid:i.p,von:i.b,bis:i.pr||null,art:'verletzt',text:[i.dg,i.kt].filter(Boolean).join(' · ')||'verletzt',id:i.id}));
  f1Abwesend(t,bis).forEach(a=>E.push({pid:a.player_id,von:a.von,bis:a.bis,art:'abwesend',text:(SV91_GR&&SV91_GR[a.grund])||'abwesend'}));
  E.sort((a,b)=>(a.von<b.von?-1:a.von>b.von?1:0)||trName(a.pid).localeCompare(trName(b.pid),'de'));
  B.innerHTML=`<div class="card"><div class="f1-vk"><h3 class="trh">${SVI('info')} Wer fehlt in den nächsten vier Wochen <small>${E.length}</small></h3>
      <div class="btnrow">${f1Lesen('injuries')?`<button class="btn sm" type="button" data-f1inj>${SVI('plus')} Verletzung</button>`:''}${f1Lesen('urlaub')?`<button class="btn sm" type="button" data-f1abw>${SVI('plus')} Abwesenheit</button>`:''}</div></div>
      ${E.length?`<div class="f1-tl">${E.map(e=>`<div class="f1-te ${e.art}"><span class="f1-dt">${k1E(f1Tag(e.von<t?t:e.von))}${e.bis?' bis '+k1E(f1Tag(e.bis)):' bis offen'}</span>
        <span class="lnk" data-svp="${k1E(e.pid)}">${k1E(trName(e.pid))}</span><small>${e.art==='verletzt'?'Verletzt':'Abwesend'}: ${k1E(e.text)}</small></div>`).join('')}</div>`:'<p class="note">Keine sichtbaren Ausfälle.</p>'}</div>`;
  f1Bind(B); const i=B.querySelector('[data-f1inj]'); if(i)i.onclick=()=>trInjuryEditor(null);
  const ab=B.querySelector('[data-f1abw]'); if(ab)ab.onclick=()=>{ if(typeof svmAbwEdit==='function')svmAbwEdit(null); else sv4Go('training:urlaub'); };
};

/* ---------- Organisation ---------- */
function f1OrgaDarf(k){
  if(k==='kasse')return f1Lesen('kasse')&&typeof svTabAllowed==='function'&&svTabAllowed(k);
  return k==='kabine:abst'?f1Lesen('abst'):k==='training:material'&&f1Lesen('material');
}
MN_VIEWS.orga=function(B){
  const abst=f1OrgaDarf('kabine:abst'), material=f1OrgaDarf('training:material');
  const rows=[],t=trToday(),team=f1Team();
  const row=(key,label,detail)=>rows.push(`<button type="button" class="f1-ziel" data-f1go="${key}">
    <span><strong>${label}</strong>${detail?`<small>${k1E(detail)}</small>`:''}</span>
    <span aria-hidden="true">→</span></button>`);
  if(abst||material)f1Laden(()=>trRender(),{abst,material});
  if(abst){
    const open=(KB.polls||[]).filter(p=>(p.team||'1')===team&&p.datum>=t&&!p.geschlossen).sort((a,b)=>a.datum.localeCompare(b.datum));
    row('kabine:abst','Abstimmungen',!KB.loaded?'':open.length?
      `${open.length} offen · ${open[0].titel||open[0].art}`:'Keine offenen Abstimmungen');
  }
  if(material){
    const md=typeof SV91!=='undefined'&&SV91.loaded&&(SV91.md||[]).filter(m=>(m.team||'1')===team&&m.bis>=t).sort((a,b)=>a.von.localeCompare(b.von))[0];
    row('training:material','Materialdienst',md?`${f1Tag(md.von)} bis ${f1Tag(md.bis)} · ${sv91Namen(md).join(', ')||'offen'}`:
      typeof SV91!=='undefined'&&SV91.loaded?'Noch nicht eingeteilt':'');
  }
  if(f1OrgaDarf('kasse'))row('kasse','Mannschaftskasse','');
  B.innerHTML=rows.length?`<div class="f1-orga">${rows.join('')}</div>`:'<p class="note" role="status">Keine Aufgaben freigeschaltet.</p>';
  B.querySelectorAll('[data-f1go]').forEach(btn=>btn.onclick=()=>{
    const k=btn.dataset.f1go;
    if(team!==f1Team()||!f1OrgaDarf(k))return MN_VIEWS.orga(B);
    if(k==='kasse')goTab(k); else sv4Go(k);
  });
};

/* ---------- Spieler: Massenpflege als Aktion, Eye-Test nicht mehr in der Massenpflege ---------- */
{ const _ar48=mnAfterRender; mnAfterRender=function(v){ const r=_ar48.apply(this,arguments);
  try{ if(!V1NAV.an||v!=='players'||!f1Lesen('pflege'))return r; const B=document.getElementById('trBody'); if(!B||B.querySelector('[data-f1mass]'))return r;
    const d=document.createElement('div'); d.className='k1-leiste'; d.innerHTML=`<button class="btn" type="button" data-f1mass>${SVI('users')} Spielerdaten pflegen</button><span class="note small">Position, Fuß, Status und mehr für viele Spieler auf einmal</span>`;
    B.prepend(d); d.querySelector('[data-f1mass]').onclick=()=>{ if(f1Lesen('pflege'))sv4Go('training:pflege'); }; }catch(e){ console.warn(e); }
  return r; }; }
try{ const eyeA=MN_AREAS.find(a=>a.k==='eye'); if(eyeA){ const _c=eyeA.can; eyeA.can=function(){ if(typeof V1!=='undefined'&&V1.an)return false; return _c.apply(this,arguments); }; } }catch(e){}
{ const _pf48=MN_VIEWS.pflege; MN_VIEWS.pflege=mnViewPflege=function(B){ try{ if(typeof V1!=='undefined'&&V1.an&&MN.area==='eye')MN.area='fuss'; }catch(e){} return _pf48.apply(this,arguments); }; }

/* =====================================================================
   Sportzentrale · Umbau V1, Paket G: Admin (hinter dem Schalter ui_v1)
   - Datenqualität (Verwaltung → Datenprüfung): Lücken und Widersprüche, die Stärke, Fit und Planung betreffen.
     Doppelte Spieler bleiben in der bestehenden Prüfung darunter: zusammengeführt wird nur nach Bestätigung durch den Admin.
   - Modellprüfung (Wissen → Modell): Muster aus „Bewertung prüfen“, Widersprüche aus Vergleichen, Simulation eines
     Vorschlags (alt gegen neu, ohne Speichern), Warnung bei großen Auswirkungen, neue Version als Entwurf, Aktivierung
     nur durch den Admin mit Bestätigung. Alte Stände bleiben erhalten.
   ===================================================================== */
const G1={pr:null,prP:null,mod:null,sim:null,simBusy:false,simSig:'',ok:false,versionen:null,dqOffen:{}};
const G1_DIR={zu_hoch:'zu hoch',zu_niedrig:'zu niedrig',passt:'passt'};
const g1E=s=>svEsc(s==null?'':String(s));
function g1Name(id){ const p=sv4P(id); return p?p.name:id; }
function g1W(id){ const w=V1.werte&&V1.werte[id]; return w?{ca:w[0],sicherheit:w[1],position:w[7]||null}:null; }

/* ---------- Datenqualität ---------- */
function g1Qualitaet(){
  const s=sv4S(), eigene=players.filter(p=>!p.isJugend&&['1','2'].includes(sv4Team(p,s)));
  const L={pos:[],geb:[],ca:[],unsicher:[],fuss:[],posw:[]};
  eigene.forEach(p=>{ const w=g1W(p.id);
    if(!p.pos)L.pos.push(p); if(!p.geb&&!(+p.alter>0))L.geb.push(p); if(!p.fuss)L.fuss.push(p);
    if(!w||w.ca==null)L.ca.push(p); else if(w.sicherheit==='niedrig')L.unsicher.push(p); });
  const kand=new Set((SV4.bk||[]).map(k=>k.player_id));
  players.filter(p=>!p.isJugend&&(eigene.includes(p)||kand.has(p.id))).forEach(p=>{ const w=g1W(p.id); if(!w||!w.position||!p.pos)return;
    const h=V1K.posV1(p.pos), d=V1K.posV1(String(w.position).replace('?',''))||w.position, n=(p.pos2||[]).map(V1K.posV1); if(h===d||n.includes(d)||(h==='MF'&&['DM','OM','MF'].includes(d))||(d==='MF'&&['DM','OM'].includes(h)))return;
    L.posw.push({id:p.id,name:p.name,pos:p.pos,_posDaten:w.position}); });
  let dub=null; try{ if(typeof dpDubletten==='function'&&DP.ent)dub=dpDubletten().length; }catch(e){}
  return {L,dub,n:eigene.length};
}
function g1QualHtml(){
  const {L,dub,n}=g1Qualitaet();
  const zeile=(k,t,hilfe,txt)=>{ const A=L[k]; if(!A.length)return `<div class="k1-oe"><span>${g1E(t)}</span><small>✓ vollständig</small></div>`;
    const off=G1.dqOffen[k]; return `<div class="k1-oe"><span>${g1E(t)}</span><small>${g1E(hilfe)}</small><button class="btn sm ghost" type="button" data-g1dq="${k}">${A.length}</button></div>
    ${off?`<p class="note small">${A.slice(0,40).map(p=>`<span class="lnk" data-svp="${g1E(p.id)}">${g1E(p.name)}</span>${txt?' ('+g1E(txt(p))+')':''}`).join(', ')}${A.length>40?' …':''}</p>`:''}`; };
  return `<div class="card g1-dq"><h3 class="trh">${SVI('check')} Datenqualität für Stärke, Fit und Planung <small>${n} eigene Spieler</small></h3>
    <p class="note small">Fehlende Angaben zählen im Modell als unbekannt, nicht als schlecht. Sie senken aber die Sicherheit und machen Fit und Planung ungenauer.</p>
    <h4 class="s1-gruppe">Lücken</h4>
    ${zeile('pos','Ohne Position','nötig für Plan-Elf und Bedarfe')}${zeile('geb','Ohne Geburtsdatum','nötig für Projektion und Entwicklungsrollen')}
    ${zeile('fuss','Ohne starken Fuß','nur für Suchprofile wichtig')}${zeile('ca','Ohne Stärke','erst nach der nächsten Berechnung oder ohne Spieldaten')}
    ${zeile('unsicher','Stärke noch unsicher','wenige Einsätze: Eye-Test hilft')}
    <h4 class="s1-gruppe">Widersprüche</h4>
    ${zeile('posw','Position der Saison weicht von den Stammdaten ab','im Profil vereinheitlichen',p=>`Stammdaten ${p.pos}, Saison ${p._posDaten}`)}
    <h4 class="s1-gruppe">Doppelte Spieler</h4>
    <div class="k1-oe"><span>${dub==null?'Prüfung lädt':dub?`${dub} Vorschläge`:'Keine Vorschläge'}</span><small>Zusammenführen nur nach deiner Bestätigung, unten in „Doppelte Spieler“</small></div></div>`;
}
if(typeof dpRender==='function'){ const _dp49=dpRender; dpRender=function(){ const r=_dp49.apply(this,arguments);
  try{ if(!V1.an||!isAdmin())return r; const P=document.getElementById('panel-pruefung'); if(!P||!DP.ent)return r;
    if(!V1.werte)return r; P.querySelector('.g1-dq')?.remove(); const t=document.createElement('div'); t.innerHTML=g1QualHtml(); const c=t.firstElementChild; P.prepend(c);
    c.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp));
    c.querySelectorAll('[data-g1dq]').forEach(b=>b.onclick=()=>{ const k=b.dataset.g1dq; G1.dqOffen[k]=!G1.dqOffen[k]; dpRender(); });
  }catch(e){ console.warn('Datenqualität V1',e); }
  return r; }; }

/* ---------- Modellprüfung ---------- */
function g1PrLaden(force){
  if(G1.prP)return G1.prP; if(G1.pr&&!force)return Promise.resolve();
  G1.prP=(async()=>{
    try{ const {data,error}=await SVB.sb.from('rating_pruefung').select('id,player_id,art,urteil,vergleich,vergleich_player,status,erstellt_am').order('erstellt_am',{ascending:false}).limit(600);
      if(error)throw error; G1.pr=data||[]; }catch(e){ G1.pr=[]; }
    try{ G1.versionen=await v1Rpc('rating_modelle_liste'); }catch(e){ G1.versionen=[]; }
    G1.prP=null; })();
  return G1.prP;
}
function g1Gruppe(id){ const p=sv4P(id); if(!p)return null; const t=sv4Team(p,sv4S()); const w=g1W(id);
  const liga=t==='1'?'1. Mannschaft':t==='2'?'2. Mannschaft':(typeof s1Liga==='function'?s1Liga(p):p.liga)||'unbekannt';
  return {liga,pos:V1K.posV1(String((w&&w.position)||p.pos||'').replace('?',''))||'?'}; }
function g1Muster(){
  const R=(G1.pr||[]).filter(x=>['zu_hoch','zu_niedrig'].includes(x.urteil||x.art)&&x.status!=='abgelehnt'), G={};
  const add=(k,t,dir)=>{ (G[k]=G[k]||{t,hoch:0,niedrig:0,ids:new Set()}); G[k][dir==='zu_hoch'?'hoch':'niedrig']++; };
  R.forEach(x=>{ const g=g1Gruppe(x.player_id); if(!g)return; const d=x.urteil||x.art;
    add('l|'+g.liga,`Spieler aus ${g.liga}`,d); add('p|'+g.pos,`Position ${V1K.POSL[g.pos]||g.pos}`,d); add('lp|'+g.liga+'|'+g.pos,`${V1K.POSL[g.pos]||g.pos} aus ${g.liga}`,d); });
  return Object.values(G).map(g=>{ const n=g.hoch+g.niedrig, m=Math.max(g.hoch,g.niedrig); return Object.assign(g,{n,m,dir:g.hoch>=g.niedrig?'zu hoch':'zu niedrig'}); })
    .filter(g=>g.m>=3&&g.m/g.n>=.7).sort((a,b)=>b.m-a.m).slice(0,8);
}
function g1VglWiderspruch(){
  return (G1.pr||[]).filter(x=>x.vergleich&&x.vergleich_player&&x.status!=='abgelehnt').map(x=>{ const a=g1W(x.player_id), b=g1W(x.vergleich_player); if(!a||!b||a.ca==null||b.ca==null)return null;
    const d=a.ca-b.ca, w=(x.vergleich==='groesser'&&d<=-2)||(x.vergleich==='kleiner'&&d>=2)||(x.vergleich==='aehnlich'&&Math.abs(d)>=6);
    return w?{x,a,b,d}:null; }).filter(Boolean).slice(0,10);
}
function g1Aktiv(){ const m=(V1.modell&&V1.modell.modell)||{}; const pa=m.parameter||{};
  return {version:m.version||'?',basis:pa.basis||m.version,anker:Object.assign({},pa.liga_anker||{}),rolle:Object.assign({},pa.rolle||{}),kmax:pa.korrektur_gesamt_max??8}; }
function g1NaechsteVersion(v){ const m=String(v||'').match(/^v(\d+)\.(\d+)\.(\d+)$/); if(!m)return 'v1.0.2';
  let n=+m[3]+1; const da=new Set((G1.versionen||[]).map(x=>x.version)); while(da.has(`v${m[1]}.${m[2]}.${n}`))n++; return `v${m[1]}.${m[2]}.${n}`; }
function g1Vorschlag(c){ const A=g1Aktiv(), anker={}, rolle={};
  c.querySelectorAll('[data-g1a]').forEach(i=>{ anker[i.dataset.g1a]=+i.value; }); c.querySelectorAll('[data-g1r]').forEach(i=>{ rolle[i.dataset.g1r]=-Math.abs(+i.value); });
  const k=+c.querySelector('[data-g1k]').value;
  return {liga_anker:Object.assign({},A.anker,anker),rolle:Object.assign({},A.rolle,rolle),korrektur_gesamt_max:k||A.kmax}; }
function g1Gross(s){ return s&&(Math.max(s.max_auf||0,-(s.max_ab||0))>=6||Math.abs(s.schnitt||0)>=2||(s.spieler&&s.geaendert/s.spieler>.5)); }
function g1ModellHtml(){
  const A=g1Aktiv(), Z=G1.vor||{liga_anker:A.anker,rolle:A.rolle,korrektur_gesamt_max:A.kmax}, admin=svRole()==='admin', M=g1Muster(), W=g1VglWiderspruch(), S=G1.sim, gross=g1Gross(S);
  const offen=(G1.pr||[]).filter(x=>x.status==='offen').length, passt=(G1.pr||[]).filter(x=>x.urteil==='passt').length;
  const V=(G1.versionen||[]);
  return `<div class="card g1-modell"><h3>Modellprüfung</h3>
    <p class="note">${(G1.pr||[]).length} Hinweise aus „Bewertung prüfen“, davon ${offen} offen und ${passt} mit „Wert passt“. Ein einzelner Hinweis ändert nie das Modell. Erst wenn sich ein Muster zeigt, lohnt ein Vorschlag.</p>
    <h5>Muster</h5>${M.length?M.map(g=>`<div class="k1-oe"><span>${g1E(g.t)}</span><small>${g.m} von ${g.n} Hinweisen: ${g1E(g.dir)}</small></div>`).join(''):'<p class="note small">Kein Muster: höchstens vereinzelte Hinweise.</p>'}
    <h5>Vergleiche, die der Stärke widersprechen</h5>${W.length?W.map(v=>`<div class="k1-oe"><span><span class="lnk" data-svp="${g1E(v.x.player_id)}">${g1E(g1Name(v.x.player_id))}</span> ${g1E(V1_VGL[v.x.vergleich])} <span class="lnk" data-svp="${g1E(v.x.vergleich_player)}">${g1E(g1Name(v.x.vergleich_player))}</span></span><small>Stärke ${v.a.ca} zu ${v.b.ca}</small></div>`).join(''):'<p class="note small">Keine.</p>'}
    <h5>Vorschlag simulieren</h5><p class="note small">Aktives Modell ${g1E(A.version)}. Werte ändern, dann simulieren: alle Spieler werden alt gegen neu gerechnet, nichts wird gespeichert.</p>
    <div class="s1-fm">${Object.keys(V1K.ANKER).map(k=>`<label>${g1E(V1K.LIGA[k])}<input type="number" min="30" max="99" data-g1a="${k}" value="${Z.liga_anker[k]??V1K.ANKER[k]}"></label>`).join('')}
      ${[['rotation','Rotation'],['ersatz','Meist Ersatz'],['bank_unbenutzt','Ungenutzte Bank']].map(([k,l])=>`<label>Abzug ${l}<input type="number" min="0" max="15" data-g1r="${k}" value="${Math.abs(Z.rolle[k]??0)}"></label>`).join('')}
      <label>Korrekturen höchstens ±<input type="number" min="2" max="15" data-g1k value="${Z.korrektur_gesamt_max}"></label></div>
    <div class="btnrow"><button class="btn sm" type="button" data-g1sim${G1.simBusy?' disabled':''}>${SVI('refresh')} ${G1.simBusy?'Simuliert … (bis zu einer Minute)':'Auswirkung simulieren'}</button></div>
    ${S?`<div class="card ${gross?'g1-warn':''}" style="margin:8px 0"><p><b>${S.geaendert}</b> von ${S.spieler} Spielern ändern sich · Schnitt ${S.schnitt>0?'+':''}${String(S.schnitt).replace('.',',')} · größte Änderung +${S.max_auf} / ${S.max_ab}</p>
      ${(S.groesste||[]).length?`<p class="note small">${S.groesste.map(x=>`<span class="lnk" data-svp="${g1E(x.id)}">${g1E(g1Name(x.id))}</span> ${x.alt} → ${x.neu}`).join(' · ')}</p>`:''}
      ${gross?`<p class="note"><b>Achtung: große Auswirkung.</b> Viele oder starke Änderungen. Bitte prüfen, ob das gewollt ist, bevor eine neue Version entsteht.</p><label class="jutog"><input type="checkbox" data-g1ok${G1.ok?' checked':''}> Ich habe die Auswirkungen geprüft</label>`:''}
      ${admin?`<div class="s1-fm"><label>Neue Version<input data-g1v value="${g1E(g1NaechsteVersion(A.version))}" maxlength="20"></label><label class="w">Was ändert sich und warum? *<textarea data-g1b maxlength="2000" placeholder="z. B. Kreisoberliga-Anker um 1 gesenkt: 5 Hinweise ‚zu hoch‘ für KOL-Spieler"></textarea></label></div>
        <div class="btnrow"><button class="btn sm" type="button" data-g1save>${SVI('check')} Als Entwurf speichern</button></div>`:'<p class="note small">Neue Versionen legt der Admin an.</p>'}</div>`:''}
    <h5>Versionen</h5>${V.map(v=>`<div class="k1-oe"><span><b>${g1E(v.version)}</b> ${g1E(v.status==='aktiv'?'aktiv':v.status==='entwurf'?'Entwurf':'Archiv')}</span><small>${g1E(v.beschreibung||'')}${v.staende?` · ${v.staende} Stände`:''}</small>
      ${admin&&v.status==='entwurf'?`<button class="btn sm" type="button" data-g1akt="${g1E(v.version)}">Aktivieren</button>`:''}</div>`).join('')||'<p class="note small">Keine.</p>'}
  </div>`;
}
function g1ModellKarte(){
  const P=document.getElementById('panel-model'); if(!P||!V1.an||!['admin','vorstand'].includes(svRole())||!V1.modell)return;
  if(!G1.pr){ g1PrLaden().then(g1ModellKarte); return; }
  let c=P.querySelector('.g1-modell'); const t=document.createElement('div'); t.innerHTML=g1ModellHtml(); const n=t.firstElementChild;
  if(c)c.replaceWith(n); else { const v=P.querySelector('.v1-modell'); if(v)v.after(n); else P.prepend(n); } c=n;
  c.querySelectorAll('[data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp));
  const ok=c.querySelector('[data-g1ok]'); if(ok)ok.onchange=()=>{ G1.ok=ok.checked; };
  c.querySelector('[data-g1sim]').onclick=async()=>{ const vor=g1Vorschlag(c); G1.vor=vor; G1.simBusy=true; G1.ok=false; g1ModellKarte();
    try{ const {data,error}=await SVB.sb.functions.invoke('rating',{body:{simulation:vor}}); if(error)throw new Error(error.message||'Simulation fehlgeschlagen'); if(!data||!data.simulation)throw new Error((data&&data.error)||'Keine Simulation');
      G1.sim=data; G1.simSig=JSON.stringify(vor); G1.simVor=vor; }catch(e){ kToast('⚠️ '+e.message); }
    G1.simBusy=false; g1ModellKarte(); };
  const sv=c.querySelector('[data-g1save]'); if(sv)sv.onclick=async()=>{ const vor=g1Vorschlag(c);
    if(JSON.stringify(vor)!==G1.simSig)return kToast('Die Werte wurden geändert: bitte erst neu simulieren');
    if(g1Gross(G1.sim)&&!G1.ok)return kToast('Bitte bestätigen, dass du die Auswirkungen geprüft hast');
    const b=c.querySelector('[data-g1b]').value.trim(); if(b.length<10)return kToast('Bitte kurz beschreiben, was sich ändert und warum');
    sv.disabled=true;
    try{ await v1Rpc('rating_modell_entwurf',{p:{version:c.querySelector('[data-g1v]').value.trim(),basis:g1Aktiv().basis,parameter:vor,beschreibung:b,
        simulation:{geaendert:G1.sim.geaendert,spieler:G1.sim.spieler,schnitt:G1.sim.schnitt,max_auf:G1.sim.max_auf,max_ab:G1.sim.max_ab}}});
      kToast('✓ Entwurf gespeichert. Aktivieren in der Liste der Versionen.'); G1.sim=null; G1.vor=null; G1.ok=false; await g1PrLaden(true); g1ModellKarte(); }catch(e){ kToast('⚠️ '+e.message); sv.disabled=false; } };
  c.querySelectorAll('[data-g1akt]').forEach(b=>b.onclick=async()=>{
    if(!b.classList.contains('sure')){ b.classList.add('sure'); b.textContent='Wirklich aktivieren? Alle Spieler werden neu gerechnet'; return; }
    b.disabled=true;
    try{ await v1Rpc('rating_modell_aktivieren',{p_version:b.dataset.g1akt,p_bestaetigt:true}); kToast('✓ Aktiviert. Die Neuberechnung läuft etwa eine Minute.');
      await g1PrLaden(true); await v1ModellKarte(); }catch(e){ kToast('⚠️ '+e.message); b.disabled=false; } });
}
{ const _mk49=v1ModellKarte; v1ModellKarte=async function(){ const r=await _mk49.apply(this,arguments); try{ g1ModellKarte(); }catch(e){ console.warn('Modellprüfung',e); } return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm46css'; s.textContent="/* Umbau V1, Pakete D und E · Kader (Planung, Kaderübersicht, Top-Elf) und Scouting (Bedarfe, Kandidaten, Entdecken) */\n.k1-kopf{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:2px 0 10px;}\n.k1-kopf h2{margin:0;font-family:var(--disp);font-size:22px;color:var(--ink);}\n.k1-kopf p{margin:2px 0 0;color:var(--ink3);font-size:13px;}\n.k1-leiste{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:0 0 10px;}\n.k1-leiste label{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:var(--ink3);}\n.k1-leiste select,.k1-leiste input{min-height:34px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:4px 8px;font:inherit;font-size:13.5px;}\n.k1-seg{display:inline-flex;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface);}\n.k1-seg button{border:0;background:transparent;color:var(--ink2);font:inherit;font-size:13px;font-weight:700;padding:7px 12px;cursor:pointer;min-height:34px;}\n.k1-seg button+button{border-left:1px solid var(--line);}\n.k1-seg button.on{background:var(--brand2);color:#fff;}\n.k1-sys{font-weight:800;color:var(--ink2);font-size:13px;}\n.k1-zeile{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:13.5px;color:var(--ink2);margin:0 0 12px;}\n.k1-zeile b{color:var(--ink);font-variant-numeric:tabular-nums;}\n.k1-zeile i{font-style:normal;color:var(--line2);}\n.k1-ann{display:inline-block;font-style:normal;font-size:11px;font-weight:700;color:var(--v1-mittel);border:1px dashed color-mix(in srgb,var(--v1-mittel) 60%,transparent);border-radius:999px;padding:1px 7px;}\n.k1-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;align-items:start;}\n.k1-seite{display:flex;flex-direction:column;gap:12px;min-width:0;}\n.k1-seite>.card,.k1-grid>.card{margin:0;}\n@media (max-width:860px){.k1-grid{grid-template-columns:1fr;}}\n.k1-pitch{position:relative;width:100%;max-width:520px;margin:6px auto;aspect-ratio:68/88;border-radius:14px;overflow:hidden;\n  background:linear-gradient(180deg,#1f6f43 0%,#1b6a3f 50%,#1f6f43 100%);border:2px solid rgba(255,255,255,.55);}\n.k1-l{position:absolute;border:2px solid rgba(255,255,255,.45);pointer-events:none;}\n.k1-l.mid{left:0;right:0;top:50%;height:0;border-width:2px 0 0;}\n.k1-l.kreis{left:50%;top:50%;width:24%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);}\n.k1-l.box{left:25%;right:25%;height:14%;}\n.k1-l.box.o{top:-2px;border-top:0;} .k1-l.box.u{bottom:-2px;border-bottom:0;}\n.k1-slot{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;width:74px;padding:4px 2px;\n  border:0;border-radius:10px;background:rgba(10,20,30,.62);color:#fff;font:inherit;cursor:pointer;line-height:1.1;}\n.k1-slot b{font-family:var(--disp);font-size:17px;font-weight:800;font-variant-numeric:tabular-nums;}\n.k1-slot span{font-size:11.5px;font-weight:700;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n.k1-slot small{font-size:11px;opacity:.8;white-space:nowrap;}\n.k1-slot.leer{background:rgba(255,255,255,.12);border:2px dashed rgba(255,255,255,.7);}\n.k1-slot.kand{background:rgba(10,20,30,.4);border:2px dashed #fbbf24;}\n.k1-slot.fix{box-shadow:0 0 0 2px #fff inset;}\n.k1-slot.aus{box-shadow:0 0 0 2px #f59e0b inset;}\n.k1-slot:focus-visible{outline:3px solid #fff;outline-offset:2px;}\n@media (max-width:480px){.k1-slot{width:58px}.k1-slot b{font-size:14px}.k1-slot span{font-size:11px;max-width:56px}.k1-slot small{display:none}}\n.k1-b{border:1px solid var(--line);border-left-width:4px;border-radius:12px;padding:9px 11px;margin:8px 0;background:var(--surface);}\n.k1-b.ext-offen{border-left-color:var(--v1-ab);} .k1-b.ext-teilweise{border-left-color:var(--v1-mittel);} .k1-b.ext-gedeckt{border-left-color:var(--v1-hoch);}\n.k1-bh{display:flex;justify-content:space-between;gap:8px;align-items:baseline;}\n.k1-bh b{color:var(--ink);font-size:14px;}\n.k1-b p{margin:4px 0;color:var(--ink2);font-size:13px;line-height:1.4;}\n.k1-c{font-size:11.5px;font-weight:700;color:var(--ink3);white-space:nowrap;}\n.k1-int{margin:4px 0 6px;padding-left:18px;font-size:13px;color:var(--ink2);}\n.k1-int li{margin:2px 0;} .k1-int small{color:var(--ink3);}\n.k1-st{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:1px 6px;background:var(--surface2);color:var(--ink2);}\n.k1-st.team{color:var(--v1-hoch);} .k1-st.zweite{color:var(--brand2);} .k1-st.jugend{color:var(--v1-mittel);}\n.k1-oe{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13.5px;}\n.k1-oe:last-child{border-bottom:0;}\n.k1-oe>span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;}\n.k1-oe small{color:var(--ink3);flex:0 1 auto;}\n.k1-oe b{font-variant-numeric:tabular-nums;}\n.k1-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;}\n.k1-t{width:100%;border-collapse:collapse;font-size:13.5px;}\n.k1-t th{text-align:left;font-size:11.5px;font-weight:800;color:var(--ink3);text-transform:uppercase;letter-spacing:.04em;padding:6px 6px;border-bottom:1px solid var(--line2);white-space:nowrap;}\n.k1-t td{padding:6px 6px;border-bottom:1px solid var(--line);vertical-align:middle;color:var(--ink2);}\n.k1-t td b{color:var(--ink);font-variant-numeric:tabular-nums;}\n.k1-t select{min-height:32px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-size:13px;padding:2px 4px;max-width:150px;}\n.k1-sort{border:0;background:none;color:inherit;font:inherit;text-transform:inherit;letter-spacing:inherit;cursor:pointer;padding:0;}\n.k1-sort.on{color:var(--ink);}\n.k1-wahl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:10px 0;max-height:55vh;overflow:auto;}\n.k1-w{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;text-align:left;}\n.k1-w b{font-family:var(--disp);font-size:18px;} .k1-w small{color:var(--ink3);font-size:11.5px;}\n.k1-w.on{border-color:var(--brand2);box-shadow:0 0 0 2px var(--brand2) inset;}\n.k1-ju summary{list-style:none;cursor:pointer;} .k1-ju summary::-webkit-details-marker{display:none;}\n.k1-chip{border:1px solid var(--line);background:var(--surface2);color:var(--ink2);border-radius:999px;padding:3px 9px;font:inherit;font-size:12px;cursor:pointer;margin:2px 0;}\n\n/* Scouting */\n.s1-grid{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:12px;align-items:start;}\n@media (max-width:860px){.s1-grid{grid-template-columns:1fr;}}\n.s1-liste{display:flex;flex-direction:column;gap:6px;margin:0;}\n.s1-bl{display:flex;flex-direction:column;gap:2px;text-align:left;border:1px solid var(--line);border-left-width:4px;border-radius:12px;padding:8px 10px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;}\n.s1-bl.on{box-shadow:0 0 0 2px var(--brand2) inset;}\n.s1-bl.ext-offen{border-left-color:var(--v1-ab);} .s1-bl.ext-teilweise{border-left-color:var(--v1-mittel);} .s1-bl.ext-gedeckt{border-left-color:var(--v1-hoch);}\n.s1-bl b{font-size:13.5px;} .s1-bl small{color:var(--ink3);font-size:12px;}\n.s1-gruppe{font-size:11.5px;font-weight:800;color:var(--ink3);text-transform:uppercase;letter-spacing:.05em;margin:8px 2px 0;}\n.s1-kv{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;}\n.s1-krit{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--ink2);margin:6px 0;}\n.s1-krit span b{color:var(--ink);}\n.s1-m{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);}\n.s1-m:last-child{border-bottom:0;}\n.s1-ca{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--disp);font-weight:800;font-size:17px;border:2px solid var(--v1-niedrig);color:var(--ink);font-variant-numeric:tabular-nums;}\n.s1-ca.s-hoch{border-color:var(--v1-hoch);} .s1-ca.s-mittel{border-color:var(--v1-mittel);} .s1-ca.s-niedrig{border-style:dashed;}\n.s1-mt{min-width:0;display:flex;flex-direction:column;gap:3px;}\n.s1-mt>b{font-size:14px;color:var(--ink);} .s1-mt>small{color:var(--ink3);font-size:12px;}\n.s1-mt p{margin:0;font-size:12.5px;color:var(--ink2);line-height:1.4;}\n.s1-ma{display:flex;flex-direction:column;gap:4px;align-items:flex-end;}\n.s1-emp{font-size:12px;font-weight:800;color:var(--brand2);}\n.s1-pipe{display:grid;grid-template-columns:repeat(4,minmax(220px,1fr));gap:10px;overflow-x:auto;padding-bottom:4px;}\n.s1-sp{background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:8px;min-height:80px;}\n.s1-sp h4{margin:2px 4px 8px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3);display:flex;justify-content:space-between;}\n.s1-k{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;border:1px solid var(--line);border-radius:10px;background:var(--surface);padding:8px 9px;margin:0 0 6px;font:inherit;color:var(--ink);cursor:pointer;}\n.s1-k b{font-size:13.5px;} .s1-k small{color:var(--ink3);font-size:11.5px;line-height:1.35;}\n.s1-k .s1-emp{font-size:11.5px;}\n.s1-k.faellig{border-color:var(--v1-mittel);}\n.s1-vgl{width:100%;border-collapse:collapse;font-size:13.5px;margin:8px 0;}\n.s1-vgl th,.s1-vgl td{padding:6px;border-bottom:1px solid var(--line);text-align:left;color:var(--ink2);}\n.s1-vgl th{color:var(--ink3);font-size:12px;font-weight:800;}\n.s1-vgl td b{color:var(--ink);}\n.s1-satz{margin:6px 0;padding-left:18px;font-size:13.5px;color:var(--ink2);line-height:1.5;}\n.s1-sig{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 8px;margin:2px 4px 2px 0;background:color-mix(in srgb,var(--v1-auf) 14%,transparent);color:var(--ink2);}\n.s1-fm{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px 12px;margin:10px 0;}\n.s1-fm label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;color:var(--ink3);}\n.s1-fm select,.s1-fm input,.s1-fm textarea{min-height:34px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-size:13.5px;padding:4px 8px;}\n.s1-fm textarea{min-height:70px;grid-column:1/-1;}\n.s1-fm .w{grid-column:1/-1;}\n.s1-hin{border-left:4px solid var(--v1-mittel);}\n\n/* Mannschaft (Paket F) */\n.f1-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;align-items:start;}\n.f1-grid>.card{margin:0;}\n.f1-gr{margin:2px 0;font-family:var(--disp);font-size:20px;font-weight:800;color:var(--ink);}\n.f1-tl{display:flex;flex-direction:column;gap:6px;}\n.f1-te{display:grid;grid-template-columns:150px minmax(0,1fr);gap:2px 10px;padding:7px 10px;border-radius:10px;border-left:4px solid var(--v1-mittel);background:var(--surface2);font-size:13.5px;}\n.f1-te.verletzt{border-left-color:var(--v1-ab);}\n.f1-te small{grid-column:2;color:var(--ink3);}\n.f1-dt{grid-row:span 2;font-weight:700;color:var(--ink2);font-variant-numeric:tabular-nums;}\n@media (max-width:520px){.f1-te{grid-template-columns:1fr}.f1-dt{grid-row:auto}.f1-te small{grid-column:1}}\n/* Admin (Paket G) */\n.g1-t td small{color:var(--ink3);}\n.g1-warn{border-left:4px solid var(--v1-ab);}\n#panel-kplan,#panel-kueber,#panel-topelf,#panel-sbedarf,#panel-skand,#panel-entdecken{min-width:0;max-width:100%;}\n.s1-pipe{max-width:100%;}\n.k1-oe select{min-width:0;max-width:42vw;min-height:32px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-size:12.5px;}\n@media (max-width:600px){.s1-pipe{grid-template-columns:repeat(4,minmax(200px,82vw));}}\n.k1-leiste label{max-width:100%;min-width:0;flex-wrap:wrap;}\n.k1-leiste select{min-width:0;max-width:100%;}\n/* 0.99: Legende unter der Kaderübersicht */\n.k1-leg{margin-top:10px;border-top:1px solid var(--line);padding-top:8px;}\n.k1-leg summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;font-weight:800;font-size:13.5px;color:var(--ink);list-style:none;}\n.k1-leg summary::-webkit-details-marker{display:none;}\n.k1-leg summary svg{width:16px;height:16px;flex:none;color:var(--ink3);}\n.k1-leg p{max-width:72ch;margin:0 0 8px;font-size:13.5px;line-height:1.5;color:var(--ink2);}\n\n.f1-orga{display:grid;max-width:48rem;margin-inline:auto;border-block:1px solid var(--line)}\n.f1-orga .f1-ziel{display:flex;align-items:center;justify-content:space-between;gap:14px;min-width:0;min-height:68px;padding:18px 8px;text-align:left;background:transparent;color:var(--ink);border:0;border-radius:0;font:inherit;cursor:pointer}\n.f1-orga .f1-ziel+.f1-ziel{border-top:1px solid var(--line)}\n.f1-ziel strong{font-size:1.1rem;letter-spacing:-.02em}\n.f1-ziel small{display:block;color:var(--ink2);margin-top:5px;font-size:.88rem;line-height:1.45;overflow-wrap:anywhere}\n.f1-ziel span:last-child{font-size:1.4rem;color:var(--ink2)}\n.f1-orga .f1-ziel:is(:hover,:active){background:color-mix(in srgb,var(--ink) 5%,transparent)}\n.f1-orga .f1-ziel:focus-visible{outline:2px solid currentColor;outline-offset:-2px}\n\n.k1-ue .k1-person{text-decoration:none;font:inherit;font-weight:700;color:var(--ink);background:none;border:0;text-align:left;padding:0;white-space:normal;overflow-wrap:anywhere;cursor:pointer}\n@media(max-width:760px){\n  .k1-ue,.k1-ue thead,.k1-ue tbody{display:block}\n  .k1-ue thead tr{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:0 4px;border-bottom:1px solid var(--line)}\n  .k1-ue thead th{padding:0;border:0;text-transform:none;letter-spacing:0}\n  .k1-ue thead th:nth-last-child(-n+2){display:none}\n  .k1-ue .k1-sort{min-height:40px;font-size:12px}\n  .k1-ue .k1-sort.on{color:var(--ink)}\n  .k1-ue tbody tr{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px 6px;padding:15px 0;border-bottom:1px solid var(--line);align-items:center}\n  .k1-ue tbody td{min-width:0;padding:0;border:0;grid-column:span 2;font-variant-numeric:tabular-nums}\n  .k1-ue tbody td:first-child{grid-column:span 4}\n  .k1-ue tbody td:nth-child(2){text-align:right}\n  .k1-ue tbody td:nth-child(3){grid-column:1/-1}\n  .k1-ue tbody td:nth-child(n+7){grid-column:span 3}\n  .k1-ue td[data-label]::before{content:attr(data-label);display:block;font-size:11px;color:var(--ink3);margin-bottom:4px}\n  .k1-ue .k1-person{font-size:16px;line-height:1.25}\n  .k1-ue select:not([hidden]){width:100%;max-width:100%;min-height:42px}\n  .k1-ue td .v1-c{white-space:normal;overflow-wrap:anywhere}\n}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Sportzentrale Beta 0.53 · „Als App installieren“ und „Mitteilungen einschalten“ (Wunsch Albert, 23.10.2026)
   Dezentes Blatt von unten, vor allem auf dem Handy. Wegwischen nach unten, Kreuz oder „Später“ schließt es.
   Es kommt wieder, aber mit wachsendem Abstand (1, 2, dann alle 3 Tage), nie über einem offenen Fenster und
   nie in den ersten Sekunden. Auch schon auf der Anmeldeseite, damit man sich gleich in der App anmeldet. Läuft die Seite schon als App, wird stattdessen zu Mitteilungen eingeladen.
   - Android und Chrome/Edge: echter Installieren-Knopf (beforeinstallprompt)
   - iPhone/iPad: kurze Anleitung „Teilen, Zum Home-Bildschirm“ mit Symbol
   - andere Browser: Hinweis auf das Browsermenü
   Gespeichert wird nur auf diesem Gerät (localStorage), keine personenbezogenen Daten.
   ===================================================================== */
const I1={ev:window.__svBip||null,offen:false,el:null,gezeigt:false,timer:null};
const I1_KEY='sv_i1';
const I1_ABSTAND=[1,2,3];                    // Tage bis zum nächsten Mal, danach immer der letzte Wert
function i1Lesen(){ try{ return JSON.parse(localStorage.getItem(I1_KEY)||'{}')||{}; }catch(e){ return {}; } }
function i1Schreiben(o){ try{ localStorage.setItem(I1_KEY,JSON.stringify(o)); }catch(e){} }
function i1Handy(){ try{ return /iPhone|iPod|Android/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))||matchMedia('(max-width:820px) and (pointer:coarse)').matches; }catch(e){ return false; } }
function i1IOS(){ try{ return svIsIOS(); }catch(e){ return /iPad|iPhone|iPod/.test(navigator.userAgent); } }
function i1App(){ try{ if(window.Capacitor?.isNativePlatform?.())return true; return avApp(); }catch(e){ try{ return svStandalone(); }catch(x){ return false; } } }
function i1Angemeldet(){ try{ return document.getElementById('gate').classList.contains('done')&&typeof _remoteDone!=='undefined'&&_remoteDone&&typeof SVU!=='undefined'&&!!SVU; }catch(e){ return false; } }
function i1Frei(){ // nichts anderes offen: kein Fenster, kein Update-Hinweis, keine Tastatur
  try{ if(document.querySelector('#overlay.open, #w94, dialog[open]'))return false;
    const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.offsetParent!==null&&!a.closest('#gate.done'))return false; }catch(e){}   // 0.74: ein verstecktes Anmeldefeld zählt nicht
  return document.visibilityState==='visible';
}
// 0.74: Besuche zählen. Beim allerersten Besuch kommt kein Blatt, erst ab dem zweiten (Apple: Berechtigungen und Install erst, wenn man die App kennt)
{ try{ const o=i1Lesen(); o.besuche=(o.besuche||0)+1; i1Schreiben(o); }catch(e){} }
function i1Faellig(art){ const o=i1Lesen(), s=o[art]||{}; if(s.fertig)return false; if((o.besuche||0)<2)return false; if(!s.naechst)return true; return Date.now()>=s.naechst; }
function i1Spaeter(art){ const o=i1Lesen(), s=o[art]||{n:0}; s.n=(s.n||0)+1; const tage=I1_ABSTAND[Math.min(s.n-1,I1_ABSTAND.length-1)];
  s.naechst=Date.now()+tage*864e5; o[art]=s; i1Schreiben(o); }
function i1Fertig(art){ const o=i1Lesen(); o[art]=Object.assign(o[art]||{},{fertig:true}); i1Schreiben(o); }

// Android/Chrome: den Installieren-Dialog für später aufheben
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); I1.ev=e; window.__svBip=e; });
window.addEventListener('appinstalled',()=>{ I1.ev=null; i1Fertig('app'); i1Zu(); try{ kToast('📲 Installiert. Ab jetzt einfach über das Symbol starten'); }catch(e){} });

async function i1Art(){
  if(document.querySelector('#gate:not(.done) .g-install, #appStore, #w94'))return null;
  if(!i1App()){
    if(!(i1Handy()||I1.ev))return null;           // am Computer nur, wenn der Browser wirklich installieren kann
    try{ if(typeof s114Offen==='function'&&await s114Offen())return null; }catch(e){}   // seit 0.99.52: Ist die echte App offen, wirbt die Karte auf der Startseite dafür, nicht das Startbildschirm-Blatt
    return i1Faellig('app')?'app':null;
  }
  return null; // Der wöchentliche Hinweis läuft unabhängig vom Installationsblatt.
}

// Nur die Anzeige merken. Das ist keine Einwilligung und kein Gerätestatus.
const pushGesehen=new Map();
function pushStand(id){
  let at=pushGesehen.get(id)||0;
  try{at=Math.max(at,Number(localStorage.getItem('sv_push_woche:'+id))||0)}catch{}
  return at;
}
function pushTermin(id){
  const at=pushStand(id),now=Date.now();
  return at>1&&at<=now&&now-at<7*864e5;
}
function pushMerken(id,at=Date.now()){
  pushGesehen.set(id,at);
  try{localStorage.setItem('sv_push_woche:'+id,String(at))}catch{}
}
async function pushHinweisSpeichern(id,sport=false){
  if(typeof SVB==='undefined'||pushKonto()!==id)return;
  try{
    const p={'push:gesehen':true,'push:zeit':pushStand(id)};
    if(sport)p['sport:einstieg']=true;
    const {data,error}=await SVB.sb.rpc('lernen_setzen',{p});
    if(!error&&data?.['push:gesehen']&&pushKonto()===id&&typeof N2!=='undefined'&&N2.requestUid===id&&N2.me)
      N2.me.lernen={...N2.me.lernen,...p};
  }catch{}
}
function pushKonto(){
  if(!i1Angemeldet()||window.__svbcOut||!SVU.id)return false;
  // Anmeldung und Vereinsprofil können vor der Startseite wechseln.
  const id=SVU.id;
  if([window.__SVBC_USER,window.SVBC?.user,window.SVBC?.profile].some(x=>x?.id&&x.id!==id))return false;
  return id;
}
function pushDialogKonto(el,id){
  const guard=setInterval(()=>{
    if(!el.open||!el.isConnected||id!==pushKonto()){
      clearInterval(guard);
      if(el.open)el.close();
    }
  },500);
  el.addEventListener('close',()=>clearInterval(guard),{once:true});
}
function pushBereit(){
  const app=typeof SVB!=='undefined'?SVB:window.SVBC;
  if(app?.fitinnDirekt||app?.nativePushWartet||app?.nativeLinkWartet||app?.startMitteilung||
     (typeof UPD!=='undefined'&&UPD.pushLaedt)||(typeof SVZ!=='undefined'&&SVZ.laeuft))return false;
  if(document.querySelector('#fwHub,.sn-form[aria-busy="true"],#jkHome .jk-bewegung[open] .jk-lauf[open]:not([hidden])'))return false;
  // Auch bei minimierter Laufkarte bleiben Training und GPS ungestört.
  if(typeof P696Tracker!=='undefined'&&P696Tracker.state().run)return false;
  return !I1.pushPausiert&&i1App()&&pushKonto()&&i1Frei()&&!I1.offen&&
    !Array.from(document.querySelectorAll('#gw, .i1-blatt.auf, [aria-modal="true"]')).some(node=>node.getClientRects().length)&&
    document.getElementById('panel-home')?.getClientRects().length;
}
let pushDialog=null,pushPrueft=false;

// Ein Aufschub ist keine Einwilligung. Getrennte Lernschlüssel verhindern, dass
// ein verspäteter Schreibzugriff den Abschluss oder andere Wochen überschreibt.
const sportWoche=7*86400000,sportArchiv=new Map(),sportSync=new Map();
function sportAktuell(id,jugend=false){
  return !!id&&pushKonto()===id&&(!window.__SVBC_USER?.id||window.__SVBC_USER.id===id)&&
   (jugend?typeof jkSportBerechtigt==='function'&&jkSportBerechtigt(id):
    !SVU.jugend_spieler&&!window.__SVBC_USER?.jugend_spieler&&!(typeof jkIstKind==='function'&&jkIstKind()));
}
function sportStand(id,lernen,jugend=false){
  const key=jugend?'jugend:'+id:id,prefix=jugend?'jugendsport:':'sport:';
  let lokal;
  try{lokal=JSON.parse(localStorage.getItem('sv_sport_guide:'+key))}catch{}
  const stand={};
  for(const quelle of [lernen,sportArchiv.get(key),lokal]){
    if(quelle?.[prefix+'fertig']===true)stand[prefix+'fertig']=true;
    for(let i=1;i<=5;i++){
      const k=prefix+'spaeter:'+i,t=quelle?.[k];
      if(Number.isSafeInteger(t)&&t>0)stand[k]=Math.max(stand[k]||0,t);
    }
  }
  sportArchiv.set(key,stand);
  return stand;
}
async function sportAbgleich(id,stand,lernen,jugend=false){
  if(!sportAktuell(id,jugend)||typeof SVB==='undefined')return;
  const p=Object.fromEntries(Object.entries(stand).filter(([k,v])=>v===true?lernen?.[k]!==true:!(lernen?.[k]>=v)));
  if(!Object.keys(p).length)return;
  const key=id+':'+JSON.stringify(p);
  if(sportSync.get(key)>Date.now()-60000)return;
  sportSync.set(key,Date.now());
  try{
    const sb=SVB.sb;
    const session=(await sb.auth.getSession()).data?.session;
    if(!sportAktuell(id,jugend)||session?.user?.id!==id||!session.access_token)return;
    const {data,error}=await sb.rpc('lernen_setzen',{p}).setHeader('Authorization','Bearer '+session.access_token);
    if(error||!data||!sportAktuell(id,jugend))return;
    const neu=sportStand(id,data,jugend);
    if(typeof N2!=='undefined'&&N2.requestUid===id&&N2.me){
      const bestaetigt=Object.entries(neu).filter(([k,v])=>data[k]===v);
      N2.me.lernen={...N2.me.lernen,...Object.fromEntries(bestaetigt)};
    }
    try{localStorage.setItem('sv_sport_guide:'+(jugend?'jugend:':'')+id,JSON.stringify(neu))}catch{}
  }catch{} // Beim nächsten Abgleich mit dem Konto erneut versuchen.
}
function sportFaellig(id,lernen,now=Date.now(),jugend=false){
  const prefix=jugend?'jugendsport:':'sport:';
  if(!sportAktuell(id,jugend))return false;
  const stand=sportStand(id,lernen,jugend);
  void sportAbgleich(id,stand,lernen,jugend);
  return !stand[prefix+'fertig']&&!stand[prefix+'spaeter:5']&&
    Object.values(stand).every(t=>now-t>=sportWoche);
}
async function sportMerken(id,done,jugend=false){
  const prefix=jugend?'jugendsport:':'sport:';
  if(!sportAktuell(id,jugend))return;
  const lernen=typeof N2!=='undefined'&&N2.requestUid===id?N2.me?.lernen:null;
  const stand=sportStand(id,lernen,jugend),now=Date.now();
  if(done===true)stand[prefix+'fertig']=true;
  else if(done===false&&!stand[prefix+'fertig']&&Object.values(stand).every(t=>now-t>=sportWoche)){
    for(let i=1;i<=5;i++)if(!stand[prefix+'spaeter:'+i]){stand[prefix+'spaeter:'+i]=now;break}
  }else return;
  try{localStorage.setItem('sv_sport_guide:'+(jugend?'jugend:':'')+id,JSON.stringify(stand))}catch{}
  await sportAbgleich(id,stand,lernen,jugend);
}
function sportEinstieg(id,lernen,manual=false,direkt=false,parent=null){
  if(!sportAktuell(id))return false;
  if(SVU.jugend_spieler||!window.Capacitor?.isNativePlatform?.()||pushDialog?.el?.open)return false;
  const box=document.querySelector('#panel-home[data-bereich="gesundheit"] .hz-form');
  const setup=box?.sportSetup?.(id,manual);
  if(!setup)return false;
  const betaKey='sv_watch_return:'+setup.os+':'+id;
  function betaStand(step){
   try{
    if(step===null){localStorage.removeItem(betaKey);return}
    if(step!==undefined){localStorage.setItem(betaKey,JSON.stringify([Date.now(),step]));return}
    const [ts,n]=JSON.parse(localStorage.getItem(betaKey)||'[]'),age=Date.now()-ts;
    if(Number.isSafeInteger(ts)&&age>=0&&age<1800000&&[0,1,2].includes(n))return n;
    localStorage.removeItem(betaKey);
   }catch{}
  }
  const resume=betaStand();
  if(!manual&&resume===undefined&&!sportFaellig(id,lernen))return true;
  const el=document.createElement('dialog');
  el.className='sv-push-week sv-sport-start';
  el.setAttribute('aria-labelledby','sportSetupTitle');
  el.innerHTML='<header><small></small><h2 tabindex="-1" autofocus id="sportSetupTitle"></h2></header>'+
   '<section><p></p><div class="sport-status" role="status"></div><button type="button" class="sport-go"></button><button type="button" class="sport-skip"></button></section>';
  const [go,skip]=el.querySelectorAll('button'),title=el.querySelector('h2'),status=el.querySelector('.sport-status');
  const source=setup.os==='ios'?'Apple Health':'Health Connect';
  let rev=0,health=false,index=0,erneut=null;
  const valid=()=>el.open&&(!parent||parent.open&&parent.isConnected)&&sportAktuell(id)&&box.isConnected&&!SVU.jugend_spieler;
  const close=done=>{
   betaStand(null);
   if(valid()&&(!manual||done))void sportMerken(id,done);
   const refresh=valid()&&health;
   el.close();
   if(refresh&&parent)parent.refreshToday?.();
   else if(refresh)setup.refresh?.();
  };
  function show(key,label,heading,info,action,next,later){
   el.querySelector('.sport-beta')?.remove();
   el.querySelector('.sport-devices')?.remove();
   go.hidden=false;delete el.dataset.watch;delete status.dataset.reachable;
   el.dataset.step=key;rev++;erneut=null;
   el.querySelector('small').textContent=label;title.textContent=heading;
   el.querySelector('p').textContent=info;status.textContent='';
   go.disabled=false;go.textContent=action;skip.hidden=!later;
   skip.textContent=key==='intro'?'Später einrichten':'Überspringen';
   go.onclick=()=>{if(valid()&&!go.disabled)next()};
   skip.onclick=()=>{if(valid()&&later)later()};
   el.scrollTop=0;if(el.open)title.focus({preventScroll:true});
  }
  async function wait(fn,onReturn){
   const ticket=++rev;let timer;
   go.disabled=true;status.textContent='Warte auf dein Gerät …';
   try{
    const result=await Promise.race([fn(()=>valid()&&ticket===rev),new Promise((_,reject)=>{timer=setTimeout(reject,120000)})]);
    if(valid()&&ticket===rev)return {result};
   }catch{if(valid()&&ticket===rev)status.textContent='Keine Antwort. Versuch es erneut oder überspringe diesen Schritt.'}
   finally{
    clearTimeout(timer);
    if(el.open&&!valid())el.close();
    // Auch die noch laufende Kontoprüfung verliert hier ihre Freigabe.
    if(ticket===rev){rev++;go.disabled=false;if(valid())onReturn?.()}
   }
  }
  async function next(){
   if(!valid())return;
   const row=setup.rows[index++];
   if(!row){
    show('finish','SV/BSC · TRAINING','Deine Auswahl','Du kannst die Freigaben jederzeit in Health anpassen.','Okay',()=>close(true));return;
   }
   const gps=row.done==='granted';
   show(gps?'gps':'push',gps?'RUN CLUB · GPS':'SV/BSC · TEAM',gps?'Deine Strecke':'Dein Team',
    gps?'Sieh Strecke, Tempo und Kilometer beim Laufen. Die Aufzeichnung startet erst mit deinem Lauf.':'Erfahre direkt, wenn sich das Training verschiebt oder dein Team eine Antwort braucht.',
    'Weiter',check,next);
   async function check(){
    if(!valid()||go.disabled)return;
    erneut=check;go.textContent='Erneut prüfen';go.onclick=check;
    const reply=await wait(()=>row.check());if(!reply)return;
    const state=reply.result;
    if(state===row.done)return next();
    status.textContent='';
    if(state==='unsupported'){status.textContent='Auf diesem Gerät nicht verfügbar.';return}
    if(!row.prompt.includes(state)){
     status.textContent=state==='denied'?row.hint:'Status gerade nicht verfügbar. Prüfe deine Verbindung.';
     return;
    }
    go.textContent=gps?'Standort erlauben':'Mitteilungen erlauben';
    go.onclick=async()=>{
     if(!valid()||go.disabled)return;
     const reply=await wait(()=>row.request());if(!reply)return;
     go.onclick=()=>{if(valid())check()};go.textContent='Erneut prüfen';await check();
    };
   }
   await check();
  }
  function betaLink(text,click){
   const b=document.createElement('button');
   b.className='sport-beta';b.type='button';b.textContent=text;
   b.onclick=()=>{if(valid()&&!go.disabled)click()};
   skip.after(b);
  }
  async function beta(back){
   const ios=setup.os==='ios';
   show('intro','696 · Beta','Testzugang','Wir prüfen den Zugang für dein Gerät.','Zurück',back);
   const ticket=rev;
   let stand;
   try{stand=await Promise.race([s114Stand(),new Promise(resolve=>setTimeout(resolve,5000))])}catch{}
   if(!valid()||ticket!==rev)return;
   const ok=ios?stand?.ios==='offen'&&/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]{4,20}$/.test(stand.testflight):
    stand?.android==='offen'&&/^https:\/\/groups\.google\.com\/g\/[a-zA-Z0-9_-]+$/.test(stand.gruppe);
   if(!ok){
    show('intro','696 · Beta','Zugang prüfen',ios?'Kein offener Link bestätigt. Falls du intern eingeladen bist, öffne deine Einladung auf diesem iPhone.':'Der Gruppenlink lässt sich gerade nicht bestätigen.','Erneut prüfen',()=>beta(back),back);
    skip.textContent='Zurück';return;
   }
   const pages=ios?[
    ['TestFlight','Installiere TestFlight auf diesem iPhone. Falls es schon installiert ist, gehe weiter.','Zum App Store','https://apps.apple.com/de/app/testflight/id899247664'],
    ['SVBSC testen','Nimm die Einladung an und installiere SVBSC. Prüfe, ob TestFlight die Watch-App anbietet.','Einladung öffnen',stand.testflight],
    ['Auf die Watch','In TestFlight unter SVBSC › Informationen die Watch-App installieren. Fehlt sie, ist für dich noch kein passender Build verfügbar.']
   ]:[
    ['Testgruppe','Wähle dein Konto aus dem Play Store und bestätige „Gruppe beitreten“.','Google-Gruppe öffnen',stand.gruppe],
    ['Tester werden','Handy und Uhr nutzen dieselbe Testgruppe. Bestätige mit deinem Play-Konto oder gehe weiter, wenn du schon Tester bist.','Zum Play-Test','https://play.google.com/apps/testing/pro.kaderwerk.svbsc'],
    ['SVBSC installieren','Wähle im Play Store bei SVBSC deine Uhr aus. Fehlt sie, prüfe das Konto und die Verfügbarkeit für dein Modell.','Play Store öffnen','https://play.google.com/store/apps/details?id=pro.kaderwerk.svbsc']
   ];
   function page(n){
    betaStand(null);
    const [title,body,label,url]=pages[n];
    const open=()=>{betaStand(n);window.open(url,'_blank','noopener,noreferrer')};
    const finish=()=>{betaStand(null);back()};
    show(['intro','gps','health'][n],(ios?'TestFlight':'Google Play')+' · '+(n+1)+' / 3',title,body,label||'Zurück zur Einrichtung',url?open:finish,n<2?()=>page(n+1):finish);
    skip.textContent=n===2?'Zur Einrichtung':'Weiter';skip.hidden=n===2&&ios;
    betaLink('Zurück',n?()=>page(n-1):finish);
   }
   page(betaStand()??0);
  }
  function uhrHilfe(step=watchInstalled?1:0){
   if(!valid())return;
   const watch=typeof fwWatchSource==='function'&&fwWatchSource();
   if(!watch)return next();
   const apple=watch.apple;
   const slides=[
    ['696 auf der Uhr',apple?'Öffne 696 auf deiner Apple Watch. Fehlt die App? Bei TestFlight findest du die Watch-Installation in den SVBSC-Appdetails unter „Informationen“.':'Öffne 696 auf deiner Galaxy Watch. Fehlt die App? Suche im Play Store der Uhr mit deinem Testkonto nach SVBSC.',
     '696 ist installiert'],
    ['Training wählen',apple?'Starte auf der Uhr Lauf oder Kraft. Erlaube den Pulszugriff. Wähle am iPhone im Training unter Live-Puls die Apple Watch.':'Starte auf der Uhr Lauf oder Kraft. Tippe auf „♡ Puls“ und erlaube den Zugriff. Lass das Training auf der Uhr sichtbar.','Weiter'],
    ['Live-Puls',apple?'Bestätige „Puls ans iPhone?“ auf der Uhr mit dem Haken. Sobald am iPhone ein Wert in bpm erscheint, kommt dein Puls an.':'Tippe auf der Uhr oben aufs Herz und dann auf „Teilen“. Wähle am Handy unter Live-Puls die Galaxy Watch. Ein Wert in bpm bestätigt die Verbindung.','Weiter']
   ];
   const [heading,info,action]=slides[step];
   const offset=watchInstalled?1:0;
   show(['intro','gps','health'][step],watch.name+' · '+(step+1-offset)+' / '+(3-offset),heading,info,action,()=>step===2?next():uhrHilfe(step+1),step>offset?()=>uhrHilfe(step-1):next);
   skip.textContent=step>offset?'Zurück':'Ohne Live-Puls weiter';
   if(!step)betaLink('696 fehlt auf meiner Uhr',()=>beta(()=>uhrHilfe()));
  }
  let selected='',watchInstalled=false;
  function watchHint(keepMessage=false){
   const cap=window.Capacitor,ticket=rev;
   if(!cap?.PluginHeaders?.some(h=>h.name==='Project696Health'&&h.methods?.some(m=>m.name==='watchStatus')))return;
   const plugin=cap.Plugins?.Project696Health;
   if(typeof plugin?.watchStatus!=='function')return;
   let attempt=0,request=0;
   const check=async()=>{
    if(!valid()||ticket!==rev||document.hidden||go.disabled)return;
    const current=++request;
    // Beim Zurückkehren darf eine alte Antwort die Installationshilfe nicht überspringen.
    watchInstalled=false;
    if(!keepMessage){
     status.removeAttribute('data-reachable');status.textContent='';
     const link=el.querySelector('.sport-beta');if(link)link.hidden=false;
     const change=el.querySelector('.sport-change');if(change)change.textContent=selected?'Gerät wechseln':'Uhr auswählen';
    }
    let state;
    try{state=await plugin.watchStatus({account:id})}catch{}
    if(current!==request||!valid()||ticket!==rev||document.hidden||go.disabled)return;
    const reachable=!state?.waiting&&state?.reachable===true;
    // Android meldet hier nur einen nahen Wear-OS-Knoten. Die Installation ist damit offen.
    watchInstalled=!state?.waiting&&(state?.installed===true||(setup.os==='ios'&&reachable&&state?.installed!==false));
    if(state?.waiting&&++attempt<=2)setTimeout(()=>{if(current===request)void check()},800);
    if(!keepMessage)status.toggleAttribute('data-reachable',reachable);
    const change=el.querySelector('.sport-change');
    if(change)change.textContent=watchInstalled?'Andere Uhr':selected?'Gerät wechseln':'Uhr auswählen';
    const install=el.querySelector('.sport-beta');
    if(install){
     install.hidden=watchInstalled;
     if(setup.os==='android')install.textContent=reachable?'696 auf der Uhr installieren':'Galaxy Watch testen';
    }
    if(keepMessage)return;
    status.textContent=state?.waiting?'':state?.reachable===true?
     (setup.os==='ios'?'Apple Watch erreichbar':'Wear OS erreichbar'):
     state?.installed===true?'Watch-App installiert':state?.paired===true?(setup.os==='ios'?'Apple Watch gekoppelt':'Wear OS gekoppelt'):'';
   };
   erneut=check;void check();
  }
  function devices(){
   const ios=setup.os==='ios',options=hzUhrAnleitung(ios);
   show('health','696 · 01 / 03','Welche Uhr?','Wähle die App, mit der deine Uhr synchronisiert.','',()=>{},()=>connect());
   el.dataset.watch='pick';go.hidden=true;skip.textContent='Zurück';
   const list=sportUhrListe(options,(brand,label,info)=>{
     if(!valid())return;
     selected=brand;
     show('intro','696 · 02 / 03',label,info,'Weiter zu '+source,()=>connect(brand),devices);
     el.dataset.watch='guide';skip.textContent='Zurück';
   });
   go.before(list);
  }
  function connect(brand=''){
   selected=brand;watchInstalled=false;
   show('health',brand?'696 · 03 / 03':'01 · '+source,brand?source:'Deine Uhr',
    'Wähle in '+source+', ob du Schlaf, Puls und Aktivenergie mit SVBSC teilst.',
    'Freigaben auswählen',async()=>{
     delete status.dataset.reachable;
     const nativeWatch=!selected||selected==='Apple Watch'||selected==='Samsung Health';
     // Die Systemfreigabe beendet die alte Statusprüfung. Bei Rückkehr nur die Uhr neu lesen.
     const reply=await wait(setup.health,nativeWatch?()=>watchHint(true):null);
     if(!reply)return;
     el.querySelector('.sport-beta')?.remove();
     health=true;
     el.querySelector('.sport-devices')?.remove();
     status.textContent=setup.os==='ios'?'Apple zeigt nur erlaubte Werte.':reply.result?.granted?.length?'Auswahl übernommen.':'Keine Werte freigegeben.';
     const watch=nativeWatch&&typeof fwWatchSource==='function'&&fwWatchSource();
     go.textContent=watch?'Live-Puls einrichten':'Weiter';
     go.onclick=()=>{if(valid())watch?uhrHilfe(watchInstalled?1:0):next()};skip.hidden=!watch;
     if(watch)skip.textContent='Ohne Live-Puls weiter';
    },next);
   if(typeof hzUhrAnleitung==='function'){
    const choose=document.createElement('button');
    choose.type='button';choose.className='sport-devices sport-change';
    choose.textContent=brand?'Gerät wechseln':'Uhr auswählen';
    choose.onclick=()=>{if(valid()&&!go.disabled)devices()};
    go.before(choose);el.dataset.watch='connect';
   }
   if(!brand||brand==='Apple Watch'||brand==='Samsung Health'){
    betaLink(setup.os==='ios'?'Apple Watch testen':'Galaxy Watch testen',()=>beta(()=>connect(brand)));
    watchHint();
   }
  }
  if(manual&&direkt)connect();
  else {
   const ios=setup.os==='ios';
   const live=typeof fwWatchSource==='function'&&fwWatchSource();
   show('intro','696 · '+source,live?'Dein Puls im Training':'Deine Uhr im Team',
    live?'Sieh deinen Puls von der '+live.name+' beim Laufen und im Gym direkt auf dem Handy.':
     'Hol dir Schlaf, Puls und Aktivenergie aus '+source+'. Wir zeigen dir auch, wie du '+(ios?'die Apple Watch':'die Galaxy Watch')+' testen kannst.',
    'Jetzt verbinden',connect,()=>close(false));
  }
  el.oncancel=e=>{e.preventDefault();close(false)};
  el.onclose=()=>{rev++;el.remove();if(pushDialog?.el===el)pushDialog=null};
  document.body.append(el);
  try{el.showModal()}catch{el.remove();return false}
  if(resume!==undefined)void beta(connect);
  else if(manual&&direkt&&erneut)void erneut();
  pushDialogKonto(el,id);
  pushDialog={el,id,check:()=>{
