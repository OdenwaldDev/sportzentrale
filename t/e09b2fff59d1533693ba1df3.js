
wie besprochen hier eure Übersicht zur Partnerschaft mit dem SV/BSC Mörlenbach. Pakete, freie Plätze und Vertrag stehen drin:
${link||'(Link folgt)'}

Wenn Fragen offen sind, meld dich einfach.

${gruss}`};
  if(k==='warteliste')return {betreff:'Ein Platz ist frei geworden',text:`${anrede}

${x._platz?`ein Platz als ${x._platz} ist frei geworden.`:'ein Platz ist frei geworden.'} Ihr steht bei uns auf der Warteliste ganz oben. Habt ihr noch Interesse? Dann meld dich, wir halten den Platz ein paar Tage für euch frei.${link?`

Hier ist eure Übersicht noch einmal: ${link}`:''}

${gruss}`};
  if(k==='verlaengerung'){ const ende=x._ende&&typeof peDat==='function'?peDat(x._ende):'';
    return {betreff:'Unsere Partnerschaft: wie geht es weiter?',text:`${anrede}

${ende?`unser Partnervertrag läuft am ${ende} aus.`:'unser Partnervertrag läuft bald aus.'} Wir würden gern weitermachen. Hast du in den nächsten Wochen kurz Zeit, darüber zu sprechen? Ich komme gern vorbei.${link?`

Hier ist eure Übersicht noch einmal: ${link}`:''}

${gruss}`}; }
  if(k==='nachfassen')return {betreff:(link?'Euer Angebot':'Unser Angebot')+' für '+x.firma,text:`${anrede}

${link?`ich wollte kurz fragen, ob du schon in euer Angebot schauen konntest. Hier ist es noch einmal: ${link}`:'ich wollte kurz fragen, ob du schon in unser Angebot schauen konntest.'}

Wenn Fragen offen sind oder etwas anders passen soll, sag einfach Bescheid.

${gruss}`};
  return {betreff:x.firma+' und der SV/BSC Mörlenbach',text:`${anrede}

ich bin ${ich||'…'} von der Fußballabteilung des SV/BSC Mörlenbach. Wir suchen Partner aus ${ort} und Umgebung, die unsere Jugend und unsere Mannschaften unterstützen, und haben dabei an ${x.firma} gedacht.

Hast du Zeit für ein kurzes Treffen, gern bei euch vor Ort? In 20 Minuten zeige ich dir, was wir vorhaben und wie eine Partnerschaft aussehen kann.${link?`

Eine Übersicht für euch haben wir schon vorbereitet: ${link}`:''}

${gruss}`};
}
function pzNachricht(x,k){
  const T=pzText(x,k), tel=String(x.telefon||'').replace(/[^\d+]/g,''), wa=tel?tel.replace(/^00/,'+').replace(/^0/,'+49'):'';
  const d=pzDeck(x), name=x.ansprechpartner||(d&&d.ansprech)||'', ohneAnrede=false; // per Du braucht es Frau/Herr nicht mehr
  // Werbung per Mail oder WhatsApp nur mit vorheriger ausdrücklicher Zustimmung der Firma (UWG § 7 Abs. 2 Nr. 2), Anrufe bei Firmen gehen.
  // Solange keine Zustimmung vermerkt ist, steht der Hinweis im Blatt, mit „Anruf notieren“ und „Zustimmung notieren“.
  const erstK=!x.einwilligung, ew=x.einwilligung;
  // Links zur Präsentation erst, wenn das Impressum vollständig ist (Vorstand, Register, Anschrift)
  const plink=d&&typeof pdLink==='function'?pdLink(d.code):'', mitLink=!!plink&&T.text.includes(plink), imp=mitLink?paImpressumFehlt():[];
  const titel={nachfassen:'Nachfassen',nachhaken:'Nachhaken',verlaengerung:'Verlängerung ansprechen',praesentation:'Präsentation schicken',warteliste:'Platz anbieten'}[k]||'Anschreiben';
  const M=svModal(`<div class="pz-msg pa-blatt"><div class="pz-mk pa-bk"><span class="pz-lg" style="--lc:${pzFarbe(x.firma)}" aria-hidden="true">${pzE(pzKurz(x.firma))}</span><div><h2>${titel}</h2><small>${pzE(x.firma)}</small></div><button type="button" class="pa-bx" onclick="closeOverlay()">Später</button></div>
    ${erstK?`<div class="pz-uwg" role="note"><p>${SVI('info')} Erster Kontakt persönlich oder per Telefon. Den Link per Mail oder WhatsApp schickt ihr erst, wenn die Firma zugestimmt hat, zum Beispiel im Gespräch. Notiert die Zustimmung kurz.</p>
      <div class="pz-uwg-k">${tel?`<a class="btn ghost" id="pzTel" href="tel:${pzE(tel)}">${SVI('phone')} Anrufen</a>`:''}<button type="button" class="btn" id="pzAnruf">${SVI('phone')} Anruf notieren</button><button type="button" class="btn ghost" id="pzZust">${SVI('check')} Zustimmung notieren</button></div></div>`
      :`<p class="note small pz-zust">Zustimmung zu Mail und WhatsApp: ${pzE(ew.wer||'')}, ${pzE(ew.wie||'')}, am ${pzE(spoDat(ew.am))}.</p>`}
    ${imp.length?`<div class="pz-imp" role="alert"><p>${SVI('info')} Bevor ihr Links zur Präsentation verschickt: Im Impressum fehlen noch ${pzE(imp.join(', '))}.</p><button type="button" class="btn" id="pzImp">Vereinsdaten öffnen</button></div>`:''}
    ${ohneAnrede?`<div class="pz-anr" id="pzAnr"><span>Wie sprechen wir ${pzE(name)} an?</span><button type="button" data-pzan="Frau">Frau</button><button type="button" data-pzan="Herr">Herr</button></div>`:''}
    <label class="og-fl">Betreff<input id="pzMB" value="${pzE(T.betreff)}" maxlength="120"></label>
    <label class="og-fl">Nachricht<textarea id="pzMT" rows="11" maxlength="2000">${pzE(T.text)}</textarea></label>
    <div class="pz-wege"${imp.length?' hidden':''}>
      <button type="button" class="pz-b2" id="pzKop">${SVI('copy')} Kopieren</button>
      ${x.email?`<a class="pz-b2" id="pzMail" href="#">${SVI('mail')} Mail</a>`:''}
      ${wa?`<a class="pz-b2" id="pzWA" href="#" target="_blank" rel="noopener">${SVI('chat')} WhatsApp</a>`:''}
    </div>
    <p class="note small">${x.email||wa?'Die Nachricht geht von deinem eigenen Postfach oder Handy raus.':'Für diese Firma ist noch keine Mail oder Nummer hinterlegt. Kopieren und über das Kontaktformular der Firma schicken, oder in der Akte ergänzen.'}</p>
    <p class="pz-ohne" id="pzOhne" role="alert" hidden>Für diese Firma ist keine Zustimmung zu Mail oder WhatsApp vermerkt. Werbung auf diesem Weg nur, wenn die Firma vorher zugestimmt hat. Sonst lieber anrufen.</p>
    <div class="btnrow sbact"${imp.length?' hidden':''}><button type="button" class="btn ghost" id="pzErl">Schon anders geschickt? Als gesendet merken</button></div></div>`);
  const ib=M.querySelector('#pzImp'); if(ib)ib.onclick=()=>{ closeOverlay(); if(typeof PE!=='undefined')PE.v='verein'; pzWechsel('steuerung'); };
  const zb=M.querySelector('#pzZust'); if(zb)zb.onclick=()=>pzZustimmung(x,k);
  // Fehlt die Anrede, fragt das Blatt danach: ein Tipp schreibt die erste Zeile neu und merkt sich die Anrede bei der Firma
  M.querySelectorAll('[data-pzan]').forEach(b=>b.onclick=()=>paEinmal(b,async()=>{ const an=b.dataset.pzan, ta=M.querySelector('#pzMT'), alt=paAnrede('',name), neu=paAnrede(an,name);
    ta.value=ta.value.replace(/^(Guten Tag|Hallo)[^\n]*,/,neu); x.anrede=an;
    try{ const {error}=await SVB.sb.from('sponsoren').update({anrede:an,geaendert_am:new Date().toISOString()}).eq('id',x.id); if(error)throw error; const y=SPO.S.find(s=>s.id===x.id); if(y)y.anrede=an; }
    catch(e){ kToast('Anrede nicht gespeichert: '+(e.message||e)); }
    const h=M.querySelector('#pzAnr'); if(h)h.remove(); }));
  const anr=M.querySelector('#pzAnruf'); if(anr)anr.onclick=()=>paEinmal(anr,async()=>{
    try{ await svtRpc('partner_kontakt_raus',{p_sponsor:x.id,p_art:'anruf',p_notiz:'Angerufen',p_status:'angeschrieben',p_naechster:'Nach dem Anruf nachhaken',p_faellig:paDatPlus(svtHeute(),7)});
      closeOverlay(); kToast('✓ Anruf notiert. In 7 Tagen erinnert dich die App.'); if(typeof spoReload==='function')await spoReload(); }catch(e){ kToast('⚠️ '+(e.message||e)); } },'Speichert …');
  // welcher Weg tatsächlich genutzt wurde, landet im Verlauf (WhatsApp bleibt WhatsApp)
  let weg=null;
  // Erst wenn Mail, WhatsApp oder Kopieren benutzt wurde, wird „Gesendet“ zum Hauptknopf (kein Kontakt im Verlauf, der nie rausging)
  const raus=()=>{ const e=M.querySelector('#pzErl'); if(!e||!e.classList.contains('ghost'))return; e.classList.remove('ghost'); e.innerHTML=SVI('check')+' Gesendet, in 7 Tagen erinnern'; };
  const wert=()=>({b:M.querySelector('#pzMB').value,t:M.querySelector('#pzMT').value});
  M.querySelector('#pzKop').onclick=async()=>{ weg='sonst'; raus(); const v=wert(); try{ await navigator.clipboard.writeText(v.t); kToast('✓ Kopiert'); }catch(e){ const a=M.querySelector('#pzMT'); a.focus(); a.select(); } };
  // ohne vermerkte Zustimmung: deutlicher Hinweis im Blatt, senden bleibt möglich (z. B. Antwort auf eine Anfrage der Firma)
  const ohne=()=>{ if(!x.einwilligung){ const o=M.querySelector('#pzOhne'); if(o)o.hidden=false; } };
  const ml=M.querySelector('#pzMail'); if(ml)ml.onclick=e=>{ e.preventDefault(); weg='mail'; raus(); ohne(); const v=wert(); location.href='mailto:'+encodeURIComponent(x.email)+'?subject='+encodeURIComponent(v.b)+'&body='+encodeURIComponent(v.t); };
  const wl=M.querySelector('#pzWA'); if(wl)wl.onclick=e=>{ e.preventDefault(); weg='whatsapp'; raus(); ohne(); const v=wert(); window.open('https://wa.me/'+wa.replace('+','')+'?text='+encodeURIComponent(v.t),'_blank'); };
  // „Gesendet“: Kontakt, Stand und Wiedervorlage in einem Schritt auf dem Server (partner_kontakt_raus), Doppeltipp legt nichts doppelt an
  const erl=M.querySelector('#pzErl'); erl.onclick=()=>paEinmal(erl,async()=>{
    try{ const art=weg||(x.email?'mail':(wa?'whatsapp':'sonst'));
      await svtRpc('partner_kontakt_raus',{p_sponsor:x.id,p_art:art,p_notiz:{schreiben:'Angeschrieben',nachhaken:'Nachgehakt',nachfassen:'Nachgefasst',verlaengerung:'Verlängerung angesprochen',praesentation:'Präsentation geschickt',warteliste:'Freien Platz angeboten'}[k]||'Angeschrieben',
        p_status:k==='schreiben'||k==='praesentation'?'angeschrieben':null,p_naechster:k==='nachfassen'?'Auf Antwort zum Angebot warten, sonst nachfassen':k==='verlaengerung'?'Auf Antwort zur Verlängerung warten':k==='praesentation'?'Auf Rückmeldung zur Präsentation warten':k==='warteliste'?'Antwort zum freien Platz abwarten':'Auf Antwort warten, sonst nachhaken',p_faellig:paDatPlus(svtHeute(),7)});
      // kam die Nachricht aus einer Frage der Steuerung, rückt diese 7 Tage nach hinten (Verlängerung) bzw. ist erledigt (Warteliste)
      if(x._aufgabe){ for(const id of (x._aufgaben&&x._aufgaben.length?x._aufgaben:[x._aufgabe])){ try{ await svtRpc('partner_aufgabe_erledigen',{p_id:id,p_antwort:'angeschrieben',p_status:'erledigt',p_neu:k==='warteliste'?null:paDatPlus(svtHeute(),7)}); }catch(_){} } if(typeof PE!=='undefined')PE.t=0; }
      closeOverlay(); await spoReload(); kToast('Notiert. In 7 Tagen schauen wir wieder drauf.');
    }catch(e){ kToast('⚠️ '+(e.message||e)); } },'Speichert …');
}

// Partnerstand. Nur bereits berechtigte Vereinsdaten, keine Schreibaktionen.
function pzStandStart(root,K,firmen,heute){
 if(!root)return;
 const uid=SVU?.id;
 if(!uid)return;
 const D=typeof PE!=='undefined'&&PE.d?.ich===uid?PE.d:null;
 const valid=()=>root.isConnected&&SVU?.id===uid&&SPO.view==='zentrale'&&!window.__svbcOut;
 const seit=spoNeu();
 root.innerHTML=pzStandKopf(K,D,heute)+'<div class="pzArbeitsliste"></div>';
 const host=root.querySelector('.pzArbeitsliste');
 let extra=null,loading=false,phase='';
 const ansichten=[['angebot','Angebote'],['vorstand','Beim Vorstand'],['versand','Versand prüfen'],['zahlung','Zahlung prüfen'],['termin','Versand geplant'],['ende','Ende in ≤ 60 Tagen']];
 function draw(){
  host.innerHTML=pzStandListe(firmen,SPO.K,D,extra,heute,seit);
  host.querySelectorAll('[data-akte]').forEach(b=>b.onclick=()=>{if(valid())spoSponsor(b.dataset.akte)});
  host.querySelectorAll('[data-kontaktedit]').forEach(b=>b.onclick=()=>{if(valid())pzKontaktEdit(b.dataset.kontaktedit)});
  host.querySelectorAll('[data-ablauf]').forEach(b=>b.onclick=()=>{if(valid())vwOeffnen(b.dataset.ablauf)});
  const filter=host.querySelector('input');
  const bar=document.createElement('div');bar.className='pzPhasen';
  if(D){
   filter.before(bar);
   for(const [key,label] of ansichten){
    const count=host.querySelectorAll('article[data-phasen~="'+key+'"]').length;
    if(!count&&phase!==key)continue;
    const b=document.createElement('button');b.type='button';b.dataset.phase=key;
    b.innerHTML='<strong>'+count+'</strong>'+label;
    b.onclick=()=>{phase=phase===key?'':key;filter.oninput()};
    bar.append(b);
   }
   if(bar.childElementCount){
    const hint=document.createElement('p');hint.textContent='Geladene Verträge · Tippe erneut, um den Filter zu lösen.';
    bar.after(hint);
   }
  }
  const index=new Map();
  for(const row of host.querySelectorAll('article')){
   const copy=row.cloneNode(true);
   copy.querySelector('.pzWeg')?.remove();
   const labels=ansichten.filter(([key])=>(row.dataset.phasen||'').split(' ').includes(key)).map(([,label])=>label).join(' ');
   index.set(row,(labels+' '+row.closest('details').querySelector('summary').firstChild.textContent+' '+copy.textContent).toLocaleLowerCase('de'));
  }
  filter.oninput=()=>{
   for(const b of bar.children)b.setAttribute('aria-pressed',String(phase===b.dataset.phase));
   const q=filter.value.trim().toLocaleLowerCase('de');
   for(const g of host.querySelectorAll('details')){
    let n=0;
    for(const row of g.querySelectorAll('article')){
     row.hidden=!!(phase&&!(row.dataset.phasen||'').split(' ').includes(phase))||!index.get(row).includes(q);
     if(!row.hidden)n++;
    }
    g.hidden=!n;g.querySelector('summary span').textContent=n;g.open=!!(q||phase)&&n>0;
   }
   host.querySelector('output').hidden=!!host.querySelector('details:not([hidden])');
  };
  filter.oninput();
  host.querySelector('[data-extra]')?.addEventListener('click',async e=>{
   if(loading||!valid())return;
   loading=true;const btn=e.currentTarget;btn.disabled=true;btn.textContent='Wird geladen …';

   const [banden,zusagen]=await Promise.allSettled([
    Promise.resolve().then(()=>SVB.sb.from('banden').select('sponsor,firma,bild,partner_aktiv,nr').order('nr')),
    Promise.resolve().then(()=>svtRpc('partner_zusagen_laden',{p_saison:null}))
   ]);
   if(!valid())return;
   extra={banden:banden.value?.error?null:banden.value?.data??null,z:zusagen.value??null};
   loading=false;draw();
   const f=host.querySelector('input');f.value=filter.value;f.oninput();
   if(!f.value&&!phase)host.querySelector('[data-bestand]')?.setAttribute('open','');
   f.focus({preventScroll:true});
  });
 }
 draw();
}
const pzPakete={p1896:'1896',premium:'Premium',club:'Club 496',supporter:'Supporter'};
function pzStandKopf(K,D,h){
 const cells=Object.entries(pzPakete).map(([key,title])=>{
  const k=K?.[key],ok=Number.isSafeInteger(k?.max)&&k.max>=0&&Number.isSafeInteger(k?.belegt)&&k.belegt>=0;
  const offered=!Array.isArray(D?.belegung)?null:D.belegung.filter(b=>b.leistung===key&&b.status==='angeboten'&&b.von<=h&&(!b.bis||b.bis>=h)).reduce((n,b)=>n+(pzPlatzMenge(b.menge)??NaN),0);
  return `<div><b>${title}</b>${ok?`<strong>${k.belegt>k.max?k.belegt-k.max+' über Limit':(k.max-k.belegt)+' frei'}</strong>
   <progress aria-label="${title} belegt" max="${k.max||1}" value="${Math.min(k.belegt,k.max)}"></progress>
   <small>${k.belegt} von ${k.max} gebunden</small>`:'<small>Kontingent fehlt</small>'}
   ${offered==null?'':!Number.isSafeInteger(offered)?'<small>Angebote · Menge prüfen</small>':`<small>${offered} angeboten</small>`}</div>`;
 }).join('');
 return `<h3>Partnerplätze</h3><div class="pzPlatz">${cells}</div><p>Heute · Gebunden inklusive Reservierungen und Anträgen. Angebote separat gezählt.</p>`;
}
function pzStandListe(firmen,kontakte,D,extra,h,seit){
 const groups=new Map();
 const group=(name,html)=>{if(!groups.has(name))groups.set(name,[]);groups.get(name).push(html)};
 const akt=(x)=>`<button type="button" data-akte="${pzE(x.id)}">${pzE(x.firma)} <span aria-hidden="true">›</span></button>${pzStift(x)}`;
 const byId=new Map(firmen.map(x=>[x.id,x]));
 const bands=extra?.banden?.filter(b=>b.bild!=='banden/nichtraucher.jpg')||[];
 const contact=new Map(),interests=new Map();
 for(const k of kontakte){
  if(!k.am||k.am<seit||k.am>h||!['anruf','treffen','mail','brief','whatsapp','angebot'].includes(k.art))continue;
  if(!Object.values(pzPakete).includes(k.kontakt_paket)||!['Angesprochen','Mündliche Zusage','Kein Interesse'].includes(k.kontakt_stand))continue;
  const key=k.sponsor+'/'+k.kontakt_paket,prev=interests.get(key);
  if(!prev||k.am>prev.k.am||(k.am===prev.k.am&&k.erstellt_am>prev.k.erstellt_am))interests.set(key,{k,tier:k.kontakt_paket,stage:k.kontakt_stand});
 }
 const who=k=>typeof s118Name==='function'&&s118Name(k.von)?' · '+pzE(s118Name(k.von)):'';
 for(const {k,tier,stage} of interests.values()){
  const x=byId.get(k.sponsor);if(!x||x.status==='abgesagt')continue;
  group(stage==='Kein Interesse'?stage:tier+' · Kontakte',`<article><div>${akt(x)}<small>${tier} · ${stage} · ${pzE(spoDat(k.am))}${who(k)}</small></div></article>`);
 }
 for(const k of kontakte)if(k.am>=seit&&k.am<=h&&['anruf','treffen','mail','brief','whatsapp','angebot'].includes(k.art)&&(!contact.has(k.sponsor)||contact.get(k.sponsor).am<k.am))contact.set(k.sponsor,k);
 for(const x of firmen){
  const k=contact.get(x.id),bs=bands.filter(b=>b.sponsor===x.id);
  const photo=bs.find(b=>/^banden\/[a-zA-Z0-9_.-]+\.(jpg|jpeg|webp|png)$/i.test(b.bild))?.bild;
  const row=`<article class="pzFirmenBanner" ${photo?'style="--firma:url('+pzE(photo)+')"':''}><div>${akt(x)}
   <small>${bs.length?'Bande '+bs.map(b=>pzE(b.nr)).join(', ')+' · ':''}${k?pzE(SPO_ART[k.art][1])+' · '+pzE(spoDat(k.am))+who(k):'Kein Kontakt im geladenen Zeitraum'}</small></div></article>`;
  if(x.status==='abgesagt'){
   if(bs.some(b=>b.partner_aktiv!=='nein'))group('Bandenstatus klären',row);
   group('Kein Interesse',row);continue
  }
  if(x.bestand||x.status==='partner'||bs.some(b=>b.partner_aktiv==='ja')){
   const alt=String(x.notiz||'').match(/Übersicht des Vorstands vom (\d{2}\.\d{2}\.\d{4}) \(netto\):[^\n]*?Zusammen ([0-9.,]+) €/);
   if(alt)group('Frühere Beiträge',`<article class="pzFirmenBanner"><div>${akt(x)}<small>Vorstand · ${alt[1]} · ${alt[2]} € netto</small></div></article>`);
   const belegt=extra?.z?.zusagen?.some(z=>z.sponsor===x.id&&z.zugesagt_am&&z.zugesagt_am<=h)||D?.vertraege?.some(v=>v.sponsor===x.id&&['aktiv','unterschrieben','angebot'].includes(v.status)&&(!v.ende||v.ende>=h));
   group(k?'Bestand mit Kontakt':belegt?'Bestand mit Vorgang':'Bestand ohne Kontaktbeleg',row);
  }
  for(const b of bs)if(b.partner_aktiv!=='ja')group(b.partner_aktiv==='nein'?'Bande endet':'Bandenstatus klären',`<article><div>${akt(x)}<small>Bande ${pzE(b.nr)}</small></div></article>`);
  if(x.status==='angebot')group('Firmen im Angebotsstatus',row);
 }
 for(const b of bands)if(!byId.has(b.sponsor))group('Banden ohne Firmenzuordnung',`<article>${pzE(b.firma)} · Bande ${pzE(b.nr)}</article>`);
 for(const z of extra?.z?.zusagen||[]){
  const x=byId.get(z.sponsor);
  group('Zusagen '+String(extra.z.saison||''),`<article><div>${x?akt(x):pzE(z.firma)}<small>${pzE(pzPakete[z.stufe]||z.stufe_text)} · ${z.zugesagt_am?pzE(spoDat(z.zugesagt_am)):'Datum offen'}</small></div></article>`);
 }
 for(const v of D?.vertraege||[]){
  if(v.art==='spende'||!['angebot','aktiv','unterschrieben'].includes(v.status))continue;
  const x=byId.get(v.sponsor);if(!x)continue;
  const packages=[...new Set((v.positionen||[]).map(p=>pzPakete[p.key]||p.titel).filter(Boolean))].join(' · ');
  const name=v.status==='angebot'?'Angebote':v.status==='unterschrieben'?'Beim Vorstand':v.ende&&v.ende<h?'Abgelaufen':v.beginn&&v.beginn>h?'Künftige Verträge':'Aktive Verträge';
  const info=v.status==='angebot'?(v.mail?.ohne_mail?'Ohne Mail erstellt':v.mail?.ok===true?'Mail versandt':'Versand ungeklärt'):
   v.gegen_art==='papier'?'Auf Papier':v.erste_unterschrift?.am&&!v.gegengezeichnet_am?'Vorstand · 1. Unterschrift':v.gegengezeichnet_am?'Gegengezeichnet':v.status==='aktiv'?'Aktiv':'Gegenzeichnung offen';
  const bills=(D.rechnungen||[]).filter(r=>r.vertrag===v.id&&r.art==='rechnung'&&r.status!=='storniert');
  const phases=new Set();
  if(v.status==='angebot')phases.add('angebot');
  if(v.status==='unterschrieben')phases.add('vorstand');
  if(v.status==='aktiv'&&v.ende>=h&&Date.parse(v.ende)-Date.parse(h)<=60*86400000)phases.add('ende');
  const bill=bills.map(r=>{
   const paid=r.status==='bezahlt',sent=r.mail?.ok===true||r.von_hand||r.verschickt===true;
   const due=r.faellig&&r.faellig<h,partial=Number(r.eingang)>0;
   let key='',state='';
   if(paid)state='Bezahlt';
   else if(r.gemeldet_am||partial){
    key='zahlung';state=[partial?'Teilzahlung':'',r.gemeldet_am?'Zahlung gemeldet':'',due?'Frist verstrichen':''].filter(Boolean).join(' · ');
   }else if(sent){
    state=due?'Überfällig':r.von_hand?'Von Hand verschickt':'Verschickt';if(due)key='zahlung';
   }else if(!r.mail?.fehler&&r.geplant_fuer>=h){
    key='termin';state='Geplant '+spoDat(r.geplant_fuer);
   }else{
    key='versand';state=r.mail?.fehler?'Versandfehler':r.geplant_fuer?'Versand prüfen seit '+spoDat(r.geplant_fuer):'Versand offen';
   }
   if(key)phases.add(key);
   if(!paid&&r.faellig&&(sent||partial||r.gemeldet_am))state+=' · Fällig '+spoDat(r.faellig);
   return `<small class="pzBeleg ${paid?'pzPaid':key==='termin'?'pzPending':key?'pzCheck':''}">Rechnung ${pzE(r.nr)} · ${pzE(state)}</small>`;
  }).join('');
  const sign=v.gegen_art==='papier'?'':[v.erste_unterschrift,v.gegengezeichnet_am?{name:v.unterzeichner_verein,am:v.gegengezeichnet_am}:null].map((g,i)=>g?.am?(i===0?'Vorstand 1':v.erste_unterschrift?.am?'Vorstand 2':'Gegenzeichnung')+' · '+(g.name||'Name fehlt')+' · '+spoDat(g.am):'').filter(Boolean).join(' / ');
  const end=v.ende?'Bis '+spoDat(v.ende):'Laufzeit offen';
  group(name,`<article data-phasen="${[...phases].join(' ')}"><div>${akt(x)}<small>${pzE(packages||'Paket offen')} · ${pzE(v.nr)} · ${pzE(end)}</small>
   <ol class="pzWeg" aria-label="Vertragsphase">${['Angebot','Vorstand','Abschluss'].map((t,i)=>`<li${i===['angebot','unterschrieben','aktiv'].indexOf(v.status)?' aria-current="step"':''}>${t}</li>`).join('')}</ol>
   <b title="${pzE(sign||info)}">${pzE(info)}</b>${sign?'<small>'+pzE(sign)+'</small>':''}${bill}</div>${v.status==='angebot'?'':`<button type="button" data-ablauf="${pzE(v.id)}" aria-label="Ablauf für ${pzE(x.firma)}">Ablauf</button>`}</article>`);
 }
 const sections=[...groups].sort(([a],[b])=>Number(a==='Kein Interesse')-Number(b==='Kein Interesse')).map(([name,rows])=>
  `<details ${name==='Bestand ohne Kontaktbeleg'?'data-bestand':''} class="${name==='Kein Interesse'?'pzDeclined':''}"><summary>${pzE(name)}<span>${rows.length}</span></summary>${rows.join('')}</details>`).join('');
 return `<input type="search" aria-label="Firma oder Paket suchen" placeholder="Firma oder Paket suchen">
 <p>Kontakte ab ${pzE(spoDat(seit))} · Firmen können in mehreren Listen stehen.</p>
 ${!D?'<p>Vertragsdaten noch nicht verfügbar.</p>':''}
 ${!extra?.banden||!extra?.z?`<button type="button" data-extra>${extra?'Fehlende Daten erneut laden':'Banden und Zusagen einblenden'}</button>`:''}
 ${sections}<output hidden>Keine Treffer</output>`;
}

function pzStift(x,label=false){
 return `<button type="button" class="pzEdit" data-kontaktedit="${pzE(x.id)}" title="Kontakt ändern" aria-label="Kontakt ändern bei ${pzE(x.firma)}"><span aria-hidden="true">✎</span>${label?' Kontakt':''}</button>`;
}
function pzFinderStart(root,S){
 if(!root)return;
 const uid=SVU?.id;
 root.innerHTML='<input type="search" aria-label="Alle Firmen und Ansprechpartner durchsuchen" placeholder="Firma oder Ansprechpartner" autocomplete="off"><div class="pzHits" hidden></div>';
 const field=root.querySelector('input'),hits=root.lastElementChild;
 field.oninput=()=>{
  const q=field.value.trim().toLocaleLowerCase('de');
  hits.replaceChildren();hits.hidden=!q;
  if(!q||!uid||uid!==SVU?.id||window.__svbcOut)return;
  const matches=S.filter(x=>[x.firma,x.ansprechpartner,x.ort].some(v=>v&&v.toLocaleLowerCase('de').includes(q)));
  hits.innerHTML=matches.slice(0,8).map(x=>`<div><button type="button" data-openfirm="${pzE(x.id)}"><b>${pzE(x.firma)}</b><small>${pzE(x.ansprechpartner||'Kontakt ergänzen')}</small></button>${pzStift(x)}</div>`).join('');
  if(!matches.length||matches.length>8){
   const info=document.createElement('p');info.role='status';info.textContent=matches.length?'8 von '+matches.length+' Treffern. Suche genauer eingrenzen.':'Keine Firma gefunden.';hits.append(info);
  }
 };
 hits.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||uid!==SVU?.id||window.__svbcOut)return;
  if(b.dataset.kontaktedit)pzKontaktEdit(b.dataset.kontaktedit);
  else if(b.dataset.openfirm)spoSponsor(b.dataset.openfirm);
 };
}
function pzKontaktEdit(id,akte=false){
 const x=SPO.S.find(t=>t.id===id),uid=SVU?.id;
 if(!x||!uid||window.__svbcOut||document.getElementById('pzKontaktDialog'))return;
 if(!spoDarf('sponsoring')){kToast('Für diese Änderung fehlt der Zugriff.');return}
 const dlg=document.createElement('dialog');
 dlg.id='pzKontaktDialog';dlg.setAttribute('aria-labelledby','pzEditTitle');
 const fields=[['ansprechpartner','Ansprechpartner',80,'text'],['funktion','Funktion',60,'text'],['email','E-Mail',120,'email'],['telefon','Telefon',40,'tel']];
 const original={...x};
 dlg.innerHTML=`<form autocomplete="off"><small>Kontakt ändern</small><h2 id="pzEditTitle">${pzE(x.firma)}</h2>
  ${fields.map(([key,title,max,type])=>`<label>${title}<input type="${type}" name="${key}" maxlength="${max}" value="${pzE(x[key]||'')}"></label>`).join('')}
  <p>Ändert die Firmenakte. Bitte bestehende Präsentationen separat prüfen.</p>
  <div role="alert"></div><footer><button type="button">Abbrechen</button><button type="submit" disabled>Speichern</button></footer></form>`;
 document.body.append(dlg);
 const f=dlg.querySelector('form'),save=f.querySelector('[type=submit]'),err=f.querySelector('[role=alert]');
 let sending=false;
 const valid=()=>dlg.open&&uid===SVU?.id&&!window.__svbcOut&&spoDarf('sponsoring');
 const guard=setInterval(()=>{if(!valid())dlg.close()},600);
 dlg.onclose=()=>{clearInterval(guard);dlg.remove()};
 dlg.oncancel=e=>{if(sending)e.preventDefault()};
 f.querySelector('[type=button]').onclick=()=>dlg.close();
 const changed=()=>Object.fromEntries(fields.map(([key])=>[key,f.elements.namedItem(key).value.trim()||null]).filter(([key,value])=>value!==(original[key]||null)));
 f.oninput=()=>{save.disabled=sending||!Object.keys(changed()).length};
 f.onsubmit=async e=>{
  e.preventDefault();if(!valid()||sending)return;
  const patch=changed();if(!Object.keys(patch).length)return;
  sending=true;f.inert=true;save.textContent='Speichert …';err.textContent='';
  try{
   let q=SVB.sb.from('sponsoren').update({...patch,geaendert_am:new Date().toISOString()}).eq('id',id);
   if(!original.geaendert_am)throw Error('Stand fehlt');
   q=q.eq('geaendert_am',original.geaendert_am);
   const {data,error}=await q.select('id,ansprechpartner,funktion,email,telefon,geaendert_am').maybeSingle();
   if(!valid())return;
   if(error)throw error;
   if(!data){
    err.textContent='Kontakt inzwischen geändert oder Zugriff fehlt. Bitte vor dem Speichern neu laden.';
    SPO.t=0;
    const reload=document.createElement('button');reload.type='button';reload.textContent='Kontakt neu laden';
    reload.onclick=async()=>{
     if(!valid()||reload.disabled)return;
     reload.disabled=true;sending=true;f.inert=true;
     try{
      const latest=await SVB.sb.from('sponsoren').select('*').eq('id',id).maybeSingle();
      if(!valid())return;
      if(latest.error||!latest.data)throw Error();
      const item=SPO.S.find(t=>t.id===id);if(!item)throw Error();
      Object.assign(item,latest.data);
      Object.assign(original,latest.data);
      for(const [key] of fields)f.elements.namedItem(key).value=original[key]||'';
      dlg.querySelector('h2').textContent=original.firma;
      err.textContent='Aktueller Stand geladen. Bitte prüfe deine Änderung erneut.';f.oninput();
     }catch{if(valid()){reload.disabled=false;reload.textContent='Erneut laden'}}
     finally{sending=false;f.inert=false;f.oninput()}
    };
    err.append(reload);return;
   }
   const item=SPO.S.find(t=>t.id===id);if(item)Object.assign(item,data);
   dlg.close();SPO.t=0;
   if(akte&&document.querySelector('#modal .spo-akte'))spoSponsor(id);
   else{
    const finder=document.querySelector('#spoB .pzFinder input');
    if(finder)finder.oninput();
    else if(SPO.view==='sponsoren')spoBody();
   }
   kToast('Kontakt gespeichert');
  }catch{if(valid())err.textContent='Speichern nicht bestätigt. Bitte Verbindung und Zugriff prüfen.'}
  finally{sending=false;f.inert=false;save.textContent='Speichern'}
 };
 dlg.showModal();const name=f.elements.namedItem('ansprechpartner');name.focus();name.select();
}


async function pzKampagne(root,d,S,h){
 if(!root)return;
 const uid=d.ich,valid=()=>root.isConnected&&SVU?.id===uid&&!window.__svbcOut&&PE.d?.ich===uid;
 if(!valid())return;
 root._pzLaden?.abort();
 const request=new AbortController(),signal=request.signal;
 root._pzLaden=request;
 root.hidden=false;root.textContent='Partnerstand wird geladen …';
 const stop=new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(new Error('Abbruch')),{once:true}));
 const timer=setTimeout(()=>request.abort(),12000);
 const load=async build=>{
  const query=build();
  const result=await (query.abortSignal?query.abortSignal(signal):query);
  if(result?.error)throw result.error;
  return result?.data;
 };
 const [pledges,boards,plan]=await Promise.allSettled([
  ()=>SVB.sb.rpc('partner_zusagen_laden',{p_saison:null}),
  ()=>SVB.sb.from('banden').select('sponsor,partner_aktiv').eq('partner_aktiv','ja'),
  ()=>SVB.sb.rpc('partner_bandenmodell',{})
 ].map(build=>Promise.race([load(build),stop])));
 clearTimeout(timer);
 if(!valid()||root._pzLaden!==request)return;
 const z=Array.isArray(pledges.value?.zusagen)&&pledges.value.zusagen.every(q=>q&&typeof q==='object')&&Number.isInteger(pledges.value.saison)?pledges.value:null;
 const poolOk=Array.isArray(plan.value)&&Array.isArray(boards.value);
 const missing=[...(!z?['Zusagen']:[]),...(!poolOk?['Bandenvergleich']:[])];
 const retry=(!z&&pledges.reason?.code!=='42501')||(!Array.isArray(plan.value)&&plan.reason?.code!=='42501')||(!Array.isArray(boards.value)&&boards.reason?.code!=='42501');
 root.replaceChildren();
 const data={...PE.d,bandenplan:poolOk?plan.value:null,ohneZusagen:!z,ohneModell:!poolOk||!z,zusagen:z?.zusagen.map(q=>({...q,saison:q.saison??z.saison})),banden:boards.value||[],kontakte:z?(SPO.K||[]):[],angebotsSaison:z?.saison,ziel:z?.saison};
 // Missing capacity data is not an empty reservation list.
 const capacityOk=Array.isArray(data.belegung)&&data.belegung.every(b=>b&&typeof b==='object'&&!Array.isArray(b));
 if(!capacityOk){
  data.belegung=[];
  if(data.ziel&&data.leistungen?.some(l=>l.plaetze>0))missing.push('Platzbelegung');
  data.ziel=null;
 }
 pzZeitStart(root,data,S,h);
 if(missing.length){
  const status=document.createElement('div');
  status.className='pzTeildaten';status.setAttribute('role','status');
  status.textContent='Nicht verfügbar · '+missing.join(' und ');
  if(retry){
   const b=document.createElement('button');b.type='button';b.textContent='Erneut laden';
   b.onclick=()=>{if(valid()&&root._pzLaden===request)pzKampagne(root,PE.d,S,h)};
   status.append(b);
  }
  root.prepend(status);
 }
 if(root.children.length)window.svGeradeHier?.(root,uid,"partner");
 else root.hidden=true;
}
function pzZeitDaten(d,h,jahr=false){
 const start=d.saison;
 const rows=[[],[]],plaetze=[[],[]],missing=[0,0],seen=new Set();
 const tag=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:null;
 if(!tag(start)||!tag(h)||start>h||!Array.isArray(d.vertraege))return null;
 function add(i,v,date,money){
  const key=i+':'+v.id;
  if(v.id!=null&&seen.has(key))return;
  if(v.id!=null)seen.add(key);
  // Ein dokumentierter Platz bleibt auch bei fehlendem Preis belegt.
  const bis=ende(v);
  if((date||tag(v.beginn)&&bis&&v.beginn<=bis&&pakete(v))&&v.sponsor&&Array.isArray(v.positionen)&&!v.nurVorschau){
   plaetze[i].push({id:v.sponsor,beginn:v.beginn,ende:bis,pakete:v.positionen});
  }
  if(!date||!/^\d+(?:\.\d{1,2})?$/.test(String(money))){missing[i]++;return}
  const [whole,frac='']=String(money).split('.');
  let cents=Number(whole)*100+Number(frac.padEnd(2,'0'));
  if(cents&&!v.gesamtBrutto){
   if(!/^(0|7|19)(?:\.0+)?$/.test(String(v.ust_satz))){missing[i]++;return}
   const numerator=cents*(v.dauer||1)*(100+Number(v.ust_satz))+50;
   if(!Number.isSafeInteger(numerator)){missing[i]++;return}
   cents=Math.floor(numerator/100);
  }
  if(!Number.isSafeInteger(cents)){missing[i]++;return}
  if(cents)rows[i].push({i,date,ende:v.ende,signed:!i&&!!v.status&&!v.signaturePending,signature:v.signature||null,countersigned:v.counterDate||null,pakete:v.positionen||[],label:v.anlass,beginn:v.beginn,cents,id:v.sponsor,nr:v.nr||'',base:date<start});
 }

 const berlin=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'});
 const day=t=>typeof t==='string'&&tag(t.slice(0,10))
  ?tag(t)||(/^[0-9-]{10}[T ]/.test(t)&&Number.isFinite(Date.parse(t))?berlin.format(new Date(t)):null)
  :null;
 const V=d.vertraege.filter(v=>v.art!=='spende'&&(!pzPlanEnde(v)||pzPlanEnde(v)>=h)&&['aktiv','unterschrieben','angebot'].includes(v.status));
 const covered=new Set(),claims=new Map(),warnings=[],unklar=new Set();let vorschau=0;
 const saison=v=>tag(v.beginn)?Number(v.beginn.slice(0,4))-Number(v.beginn.slice(5,7)<'07'):null;
 const pakete=v=>{
  if(!v.positionen?.length)return null;
  const counts=new Map();
  for(const p of v.positionen){
   const n=pzPlatzMenge(p?.menge);
   if(typeof p?.key!=='string'||!p.key||n===null)return null;
   const total=(counts.get(p.key)||0)+n;
   if(!Number.isSafeInteger(total))return null;
   counts.set(p.key,total);
  }
  return [...counts].sort(([a],[b])=>a.localeCompare(b));
 };
 // Jahrespreis vor der Laufzeit und der Umsatzsteuer auf volle Cent runden.
 const jahresCent=(betrag,rabatt=false)=>{
  if(typeof betrag!=='number'&&typeof betrag!=='string')return NaN;
  if(!/^[0-9]+(?:[.][0-9]{1,2})?$/.test(String(betrag)))return NaN;
  const [euro,rest='']=String(betrag).split('.');
  const cent=Number(euro)*100+Number(rest.padEnd(2,'0'));
  if(!Number.isSafeInteger(cent)||!Number.isSafeInteger(cent*9+5))return NaN;
  return rabatt?Math.floor((cent*9+5)/10):cent;
 };
 const passt=(v,z)=>{
  const p=pakete(v),netto=jahresCent(z.betrag_netto,z.planung_rabatt===10);
  return p?.length===1&&p[0][0]===z.stufe&&netto===jahresCent(v.netto_jahr)&&
   (z.planung_anzahl==null||p[0][1]===z.planung_anzahl)&&
   (z.planung_saisons==null||v.saisons===z.planung_saisons)&&saison(v)===Number(z.saison);
 };
 const ende=v=>tag(pzPlanEnde(v));
 const parallel=(a,b)=>a.sponsor!=null&&a.sponsor===b.sponsor&&
  !(tag(a.beginn)&&ende(b)&&a.beginn>ende(b)||tag(b.beginn)&&ende(a)&&b.beginn>ende(a));
 const warn=(sponsor,label,text)=>{unklar.add(sponsor);warnings.push((label||'Partner')+' · '+text)};
 const angebote=V.filter(v=>v.status==='angebot'&&(!v.angebot_bis||v.angebot_bis>=h)&&(!day(v.erstellt_am)||day(v.erstellt_am)<=h));
 // Nur ein belegter Doppelpreis erlaubt die Aufteilung in zwei gleichwertige Plätze.
 function premiumTeil(z,signed,offers){
  if(z.stufe!=='premium'||z.planung_anzahl!==2||z.planung_saisons!==3||z.planung_rabatt!==10||
     !z.sponsor||!z.id||(!signed.length&&!offers.length)||signed.length>2||new Set(signed.map(v=>v.id)).size!==signed.length||
     d.zusagen.filter(a=>a.sponsor===z.sponsor&&a.stufe===z.stufe&&Number(a.saison)===Number(z.saison)).length!==1)return false;
  const prices=d.leistungen?.filter(l=>l.key==='premium'&&l.aktiv!==false)||[];
  const preisCent=jahresCent(prices[0]?.preis),tax=d.verein?.ust_satz;
  if(prices.length!==1||!Number.isSafeInteger(preisCent)||preisCent<=0||preisCent%100!==0||jahresCent(z.betrag_netto)!==2*preisCent||
     !/^(0|7|19)(?:[.]0+)?$/.test(String(tax)))return false;
  const netto=jahresCent(prices[0].preis,true),numerator=netto*3*(100+Number(tax));
  const brutto=Math.floor((numerator+50)/100);
  if(!Number.isSafeInteger(numerator*2+50)||2*brutto!==Math.floor((numerator*2+50)/100))return false;
  const beginn=z.saison+'-07-01',ende=(Number(z.saison)+3)+'-06-30';
  if(!Number.isSafeInteger(brutto)||!tag(beginn)||!tag(ende))return false;
  const equal=(v,n)=>{
   const p=pakete(v);
   return !!v.id&&p?.length===1&&p[0][0]==='premium'&&p[0][1]===n&&
    v.saisons===3&&v.beginn===beginn&&v.ende===ende&&/^(0|7|19)(?:[.]0+)?$/.test(String(v.ust_satz))&&Number(v.ust_satz)===Number(tax)&&
    jahresCent(v.netto_jahr)===netto*n&&jahresCent(v.brutto_gesamt)===brutto*n;
  };
  if(!signed.every(v=>equal(v,1))||offers.some(v=>!equal(v,1)&&!equal(v,2)))return false;
  if(offers.reduce((n,a)=>n+pakete(a)[0][1],signed.length)>2)
   warn(z.sponsor,z.firma,'Überschneidende Premium-Angebote: Nur die zwei zugesagten Plätze zählen. Angebotsstand prüfen.');
  for(const a of offers)covered.add(a.id);
  for(const v of signed)claims.set(v.id,z.zugesagt_am);
  const rest=2-signed.length;
  if(rest)add(0,{id:'z'+z.id,sponsor:z.sponsor,positionen:[{key:'premium',menge:rest}],
   nr:z.kennung||'Zusage',anlass:(rest===1?'Zweiter Premium-Platz':'Zwei Premium-Plätze')+' zugesagt · 10 % Nachlass',beginn,ende,gesamtBrutto:true},
   z.zugesagt_am,(rest*brutto/100).toFixed(2));
  return true;
 }
 // Die Jahreskarte zeigt ausschließlich bereits laufende Verträge.
 for(const z of jahr?[]:(d.zusagen||[])){
  if(!tag(z.zugesagt_am)||z.zugesagt_am>h||pzZusageAbgelaufen(z,h))continue;
  const linked=V.find(v=>v.id&&v.id===z.vertrag?.id&&v.sponsor===z.sponsor);
  const same=V.filter(v=>v.sponsor===z.sponsor&&v.beginn&&+v.beginn.slice(0,4)-Number(v.beginn.slice(5,7)<'07')===+z.saison&&(v.positionen||[]).some(p=>p.key===z.stufe));
  const signed=same.filter(v=>v.status!=='angebot');
  if(linked&&linked.status!=='angebot'&&!signed.includes(linked))signed.push(linked);
  const offers=angebote.filter(v=>v.sponsor===z.sponsor&&(saison(v)===Number(z.saison)||saison(v)==null));
  const v=signed.length===1?signed[0]:linked;
  if(premiumTeil(z,signed,offers))continue;
  const singleLink=signed.length===1&&signed[0]===linked&&linked.netto_jahr==null&&z.planung_anzahl==null&&z.planung_saisons==null&&saison(linked)===Number(z.saison)&&pakete(linked)?.length===1&&pakete(linked)[0][0]===z.stufe&&pakete(linked)[0][1]===1;
  if(signed.length&&!singleLink&&(signed.length!==1||!passt(signed[0],z))){
   for(const a of offers)covered.add(a.id);
   warn(z.sponsor,z.firma,'Teilabschluss oder abweichende Zusage: Nur belegte Verträge zählen. Der offene Rest ist ungeklärt und wird nicht berechnet.');
   continue;
  }
  if(v&&v.status!=='angebot'){
   claims.set(v.id,z.zugesagt_am);
   if(offers.some(a=>!passt(a,z)))warn(z.sponsor,z.firma,'Abweichende Angebote neben dem Abschluss bleiben bis zur Klärung außerhalb der Summe.');
  }else{
   // Die RPC liefert auch ältere Angebotsversionen als Verknüpfung.
   const exact=offers.filter(a=>passt(a,z));
   const chosen=linked?.status==='angebot'&&offers.includes(linked)&&passt(linked,z)?linked:
    exact.length===1&&(!linked||linked.saisons===exact[0].saisons&&Number(linked.ust_satz)===Number(exact[0].ust_satz))?exact[0]:null;
   if(chosen&&linked&&chosen!==linked)warnings.push((z.firma||'Partner')+' · Es zählt das einzige Angebot mit dem zugesagten Betrag. Bitte die alte Verknüpfung prüfen.');
   if(offers.length&&!chosen){
    for(const a of offers)covered.add(a.id);
    const soll=jahresCent(z.betrag_netto,z.planung_rabatt===10)/100,ist=jahresCent(offers[0].netto_jahr)/100;
    const euro=n=>n.toLocaleString('de-DE',{maximumFractionDigits:0})+' €';
    const grund=offers.length===1&&soll>0&&ist>0&&Number.isFinite(soll+ist)&&Math.round(soll*100)!==Math.round(ist*100)
     ?'Zusage '+euro(soll)+', Angebot '+euro(ist)+' netto pro Jahr. Bitte Preis und Nachlass prüfen.'
     :'Zusage und Angebote sind nicht eindeutig zugeordnet.';
    warn(z.sponsor,z.firma,grund+' Diese Zusage und die offenen Angebote werden nicht eingerechnet.');
    continue;
   }
   const tax=chosen?.ust_satz??d.verein?.ust_satz;
   const matches=chosen?[chosen]:[];
   const times=matches.length===1?matches[0].saisons:z.planung_saisons;
   const estimate=!Number.isInteger(times)||times<1;
   // Nur eine unverbindliche Modellrechnung für offene Premium-Listenpreise.
   const rabatt=estimate&&!same.length&&!v&&z.stufe==='premium'&&Number(z.betrag_netto)>0&&Number(z.betrag_netto)%896===0;
   const nachlass=rabatt||(!estimate&&!matches.length&&z.planung_rabatt===10);
   const basis=chosen?chosen.netto_jahr:nachlass?(jahresCent(z.betrag_netto,true)/100).toFixed(2):z.betrag_netto;
   const n=rows[0].length;
   add(0,{id:'z'+z.id,nurVorschau:estimate,sponsor:z.sponsor,positionen:chosen?.positionen||[{key:z.stufe,menge:z.planung_anzahl||1}],nr:z.kennung||'Zusage',ust_satz:tax,anlass:estimate?'Zusage · Laufzeit offen':'Zusage · '+times+' Saison(en)'+(!matches.length&&z.planung_rabatt===10?' · 10 % Nachlass':''),beginn:chosen?.beginn||(Number.isInteger(+z.saison)&&+z.saison>1900?z.saison+'-07-01':null),
     ende:chosen?.ende||(!estimate&&Number.isInteger(+z.saison)&&+z.saison>1900?(Number(z.saison)+times)+'-06-30':null),dauer:estimate?3:times},z.zugesagt_am,basis);
   if(estimate&&rows[0].length>n){
    const e=rows[0].pop();vorschau+=e.cents;
    warnings.push(z.firma+' · '+(z.kennung||z.stufe_text||'Zusage')+' · Vorschau für drei Jahre'+(rabatt?' mit 10 % Laufzeitnachlass auf den angenommenen Listenpreis':''));
   }
   if(!matches.length&&v&&Number(v.netto_jahr)!==Number(z.betrag_netto))warnings.push(z.firma+' · Zusage und Angebot '+v.nr+' weichen ab');
  }
  for(const a of offers)covered.add(a.id);
  if(linked)covered.add(linked.id);
 }
 // Auch bei anderem Saisonstart kann das gleiche Paket bereits zugesagt sein.
 const ueberschneidungen=new Set();
 const reserviert=jahr?[]:plaetze[0].filter(p=>tag(p.beginn)&&tag(p.ende)&&p.beginn<=p.ende);
 for(const a of angebote){
  const bis=ende(a);
  if(covered.has(a.id)||!tag(a.beginn)||!bis||!Array.isArray(a.positionen))continue;
  if(reserviert.some(p=>p.id===a.sponsor&&p.beginn<=bis&&a.beginn<=p.ende&&
     p.pakete.some(item=>item.key&&a.positionen?.some(x=>x.key===item.key)))){
   ueberschneidungen.add(a.id);
   covered.add(a.id);
   warn(a.sponsor,a.nr,'Das Paket ist im Angebotszeitraum bereits zugesagt. Zusätzliches Potenzial bitte prüfen.');
  }
 }
 for(const v of V){
  if(v.status!=='angebot'){
   if(jahr&&(v.status!=='aktiv'||v.beginn>h))continue;
   const partner=day(v.unterschrieben_am),board=day(v.gegengezeichnet_am);
   const signatures=[partner,board].filter(Boolean);
   if((v.unterschrieben_am&&!partner)||(v.gegengezeichnet_am&&!board)){
    warn(v.sponsor,v.nr,'Ungültiges Unterschriftsdatum. Bitte Beleg prüfen.');
    if(!signatures.length&&!claims.has(v.id)){add(0,v,null,null);continue}
   }
   const signature=partner&&partner<=h?partner:null,counterDate=board&&board<=h?board:null;
   const belege=[claims.get(v.id),...signatures].filter(Boolean);
   const dates=belege.filter(t=>t<=h).sort();
   if(belege.length&&!dates.length)continue;
   const t=dates[0]||tag(v.beginn);
   if(!jahr&&!dates.length&&(!t||t>h)&&(v.status==='unterschrieben'||v.sponsor&&pakete(v))){
    warn(v.sponsor,v.nr,'Abschlussdatum fehlt. Der Betrag bleibt bis zur Klärung außerhalb des Verlaufs.');
    add(0,v,null,null);
   }else if(!t||t<=h)add(0,{...v,signature,counterDate,signaturePending:!!(v.unterschrieben_am||v.gegengezeichnet_am)&&!signature&&!counterDate,gesamtBrutto:!jahr,anlass:!dates.length?'Vertragsbeginn':t===claims.get(v.id)?'Zusage':t===signature?'Partner unterschrieben':'Gegengezeichnet'},t,jahr?v.netto_jahr:v.brutto_gesamt);
  }else if(!jahr&&!covered.has(v.id)&&angebote.includes(v)){
   const signed=V.filter(a=>a.status!=='angebot'&&parallel(a,v));
   if(signed.length){
    const p=pakete(v);
    const replaced=signed.length===1&&p&&JSON.stringify(p)===JSON.stringify(pakete(signed[0]))&&
     v.beginn===signed[0].beginn&&ende(v)!=null&&ende(v)===ende(signed[0])&&
     v.brutto_gesamt!=null&&Number(v.brutto_gesamt)===Number(signed[0].brutto_gesamt)&&
     v.netto_jahr!=null&&Number(v.netto_jahr)===Number(signed[0].netto_jahr)&&
     v.ust_satz!=null&&Number(v.ust_satz)===Number(signed[0].ust_satz);
    if(!replaced)warn(v.sponsor,v.nr,'Angebot überschneidet sich mit einem Abschluss. Ein möglicher Rest wird ohne eindeutige Zuordnung nicht eingerechnet.');
    continue;
   }
   if(angebote.some(a=>a!==v&&!ueberschneidungen.has(a.id)&&parallel(a,v))){
    warn(v.sponsor,v.nr,'Konkurrierende Angebote: Ohne eindeutige Auswahl wird dieses Angebot nicht eingerechnet.');
    continue;
   }
   const t=day(v.erstellt_am);
   if(!t){
    warn(v.sponsor,v.nr,'Angebotsdatum fehlt. Bis zur Klärung wird kein Ersatzwert angesetzt.');
   }
   add(1,{...v,gesamtBrutto:true},t&&t<=h?t:null,v.brutto_gesamt);
  }
 }
 // Eine lückenhafte Akte darf kein zusätzliches Kontaktmodell auslösen.
 const known=new Set([...unklar,...V.filter(v=>v.status!=='angebot').map(v=>v.sponsor),
  ...(d.zusagen||[]).filter(z=>z.zugesagt_am&&z.zugesagt_am<=h&&!pzZusageAbgelaufen(z,h)).map(z=>z.sponsor),...rows.flat().map(e=>e.id),...plaetze.flat().map(e=>e.id)]);
 for(const k of jahr?[]:pzLetzteKontakte(d,h,'1896').values()){
  const key=k.kontakt_paket==='1896'?'p1896':null;
  if(!key||!k.kontakt_angebot||known.has(k.sponsor)||k.kontakt_stand==='Kein Interesse')continue;
  // Ein früherer Kontakt zur inzwischen erledigten Zusage ist kein neues Angebot.
  if((d.zusagen||[]).some(z=>z.sponsor===k.sponsor&&pzZusageAbgelaufen(z,h)&&z.zugesagt_am>=k.am))continue;
  const price=pzModellCent(d.leistungen?.find(l=>l.key===key&&l.aktiv!==false)?.preis);
  // Kontakte sind Modellwerte. Die Planungssaison bleibt beim Filtern fest.
  const plan=Number(d.angebotsSaison)||Number(k.am.slice(0,4))+(k.am.slice(5,7)>='07'?1:0);
  add(1,{id:'kontakt'+k.id,beginn:plan+'-07-01',ende:(plan+3)+'-06-30',sponsor:k.sponsor,nr:'1896 · Modell für drei Jahre mit 10 % Nachlass',positionen:[{key}],ust_satz:d.verein?.ust_satz,dauer:3},k.am,price>0?(Math.round(price*90/100)/100).toFixed(2):null);
 }
 for(const list of rows){
  list.sort((a,b)=>a.date.localeCompare(b.date)||String(a.nr).localeCompare(String(b.nr)));
  let sum=0;for(const e of list){sum+=e.cents;e.sum=sum}
 }
 return {rows,plaetze,missing,start,warnings,vorschau,unklar:[...unklar]};
}
function pzLetzteKontakte(d,h,paket=null){
 const result=new Map();
 for(const k of d.kontakte||[]){
  if(!k.sponsor||!k.am||k.am>h||(!k.kontakt_stand&&!k.kontakt_angebot))continue;
  if(paket&&k.kontakt_paket&&k.kontakt_paket!==paket)continue;
  const prev=result.get(k.sponsor);
  const stamp=x=>Date.parse(x.erstellt_am)||0;
  if(!prev||k.am>prev.am||k.am===prev.am&&(stamp(k)>stamp(prev)||
    stamp(k)===stamp(prev)&&k.kontakt_stand==='Kein Interesse'))result.set(k.sponsor,k);
 }
 return result;
}
function pzZusageAbgelaufen(z,h){
 if(!/^\d{4}$/.test(String(z.saison))||Number(z.saison)<=1900)return false;
 const ende=pzPlanEnde({beginn:z.saison+'-07-01',saisons:z.planung_saisons});
 return !!ende&&ende<h;
}
function pzPlanEnde(v){
 if(v.ende)return v.ende;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v.beginn)||!Number.isInteger(v.saisons)||v.saisons<1)return null;
 return (Number(v.beginn.slice(0,4))-Number(v.beginn.slice(5,7)<'07')+v.saisons)+'-06-30';
}
// Beträge aus dem Bandenplan und der Preisliste. Leer ist kein kostenloser Platz.
// Auch die Bruttorechnung für drei Jahre muss in sicheren Ganzzahlen bleiben.
function pzModellCent(wert){
 if(!['number','string'].includes(typeof wert)||!/^\d+(?:\.\d{1,2})?$/.test(String(wert)))return null;
 const [euro,rest='']=String(wert).split('.');
 const cent=Number(euro)*100+Number(rest.padEnd(2,'0'));
 return Number.isSafeInteger(cent*357+50)?cent:null;
}
function pzPlanBeitraege(plan){
 const werte=new Map();
 for(const p of plan||[]){
  if(!p.sponsor||p.beendet)continue;
  const cent=pzModellCent(p.betrag);
  const vor=werte.get(p.sponsor);
  werte.set(p.sponsor,vor===null||cent===null||!Number.isSafeInteger(((vor||0)+cent)*357+50)?null:(vor||0)+cent);
 }
 return werte;
}
// Ohne Plan: undefined = keine Bande, null = Beitrag unklar, 0 = ausdrücklich kostenlos.
function pzAltbeitrag(notiz){
 const teile=String(notiz||'').split('Übersicht des Vorstands vom 13.11.2026 (netto):').slice(1);
 const plaetze=new Set();
 let summe=0;
 for(const teil of teile){
  const text=teil.split('Zusammen',1)[0];
  for(const m of text.matchAll(/\bBande\s+(Hauptplatz|Kunstrasen)\b/gi)){
   const platz=m[1].toLowerCase();
   if(teile.length>1||plaetze.has(platz))return null;
   plaetze.add(platz);
   const zahl=text.slice(m.index+m[0].length).match(/^\s+((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?)\s*€/);
   const cent=zahl?pzModellCent(zahl[1].replace(/\./g,'').replace(',','.')):null;
   if(cent===null||!Number.isSafeInteger((summe+cent)*357+50))return null;
   summe+=cent;
  }
 }
 return plaetze.size?summe:undefined;
}
function pzBandenModell(S,d,h,offers=[],unklar=[]){
 const last=pzLetzteKontakte(d,h),clubStand=pzLetzteKontakte(d,h,'Club 496');
 const netto=pzModellCent(d.leistungen?.find(l=>l.key==='club'&&l.aktiv!==false)?.preis);
 const club=Number.isSafeInteger(netto)&&netto>0?Math.round(Math.round(netto*90/100)*3*119/100):null;
 const open=new Set([...unklar,...offers.map(e=>e.id)]),boards=new Set((d.banden||[]).filter(b=>b.partner_aktiv==='ja').map(b=>b.sponsor));
 const belegt=new Set([...(d.zusagen||[]).filter(z=>z.zugesagt_am&&z.zugesagt_am<=h&&!pzZusageAbgelaufen(z,h)),...d.vertraege.filter(v=>v.art!=='spende'&&['aktiv','unterschrieben'].includes(v.status)&&(!pzPlanEnde(v)||pzPlanEnde(v)>=h))].map(v=>v.sponsor));
 const plan=pzPlanBeitraege(d.bandenplan);
 const konflikt=new Set((d.bandenplan||[]).flatMap(p=>p.konflikt||[]));
 const beendet=new Set((d.bandenplan||[]).filter(p=>p.beendet).map(p=>p.sponsor));
 for(const id of plan.keys())boards.add(id);
 const pool=new Map();
 if(h<'2026-11-13'||!Array.isArray(d.zusagen)||Number(d.verein?.ust_satz)!==19)return [];
 for(const f of S){
  if(!f.id||(konflikt.has(f.id)&&!plan.has(f.id))||(beendet.has(f.id)&&!boards.has(f.id))||open.has(f.id)||(clubStand.get(f.id)||last.get(f.id))?.kontakt_stand==='Kein Interesse'||belegt.has(f.id)||['abgesagt','pausiert'].includes(f.status)||(!boards.has(f.id)&&f.status!=='partner'&&!f.bestand))continue;
  const n=plan.has(f.id)?plan.get(f.id):pzAltbeitrag(f.notiz);
  if(n!==undefined||boards.has(f.id))pool.set(f.id,{name:f.firma,alt:n==null?null:Math.round(n*357/100),club,netto:club==null?null:netto});
 }
 return [...pool.values()];
}
function pzPlatzMenge(value){
 if(value===undefined)return 1;
 if(typeof value!=='number'&&!(typeof value==='string'&&/^[1-9]\d*$/.test(value)))return null;
 const n=Number(value);
 return Number.isSafeInteger(n)&&n>0?n:null;
}
function pzZeitStart(root,d,S,h){
 if(!root)return;
 const data=pzZeitDaten(d,h);if(!data)return;
 const {rows,missing,start}=data,companies=new Map(S.map(x=>[x.id,x.firma]));
 const eur=c=>(c/100).toLocaleString('de-DE',{maximumFractionDigits:0})+' €';
 const date=t=>t.slice(8)+'.'+t.slice(5,7)+'.'+t.slice(0,4);

 const totals=rows.map(l=>l.at(-1)?.sum||0),base=rows.map(l=>l.filter(e=>e.base).at(-1)?.sum||0);
 const step=2500000,goal=(Math.floor(totals[0]/step)+1)*step,delta=goal-totals[0];
 const pool=d.ohneModell?[]:pzBandenModell(S,d,h,[...rows[1],...data.plaetze[1]],data.unklar),alt=pool.some(f=>f.alt==null)?null:pool.reduce((a,f)=>a+f.alt,0),club=pool.some(f=>f.club==null)?null:pool.reduce((a,f)=>a+f.club,0);
 const ceiling=Math.max(goal,Math.ceil(Math.max(totals[1],club,alt)/step)*step);
 const first=rows.flat().filter(e=>!e.base).map(e=>e.date).sort()[0]||start;
 const from=rows.flat().some(e=>e.base)?Date.parse(start):Math.max(Date.parse(start),Date.parse(first)-86400000),span=Math.max(86400000,Date.parse(h)-from);
 const x=t=>Math.max(0,(Date.parse(t)-from)/span)*100,y=c=>96-90*c/ceiling;
 const who=e=>companies.get(e.id)||'Firma offen';
 const all=rows.flat().sort((a,b)=>a.date.localeCompare(b.date)||a.i-b.i);
 const days=new Map();
 for(const e of all){
  const k=e.base?start:e.date;
  if(!days.has(k))days.set(k,[]);
  days.get(k).push(e);
 }
 function curve(list,i){
  if(!list.length)return '';
  let lastX=0,lastY=y(base[i]),path='M0 '+lastY;
  for(const e of list)if(!e.base){
   const X=x(e.date),Y=y(e.sum),r=Math.min(1.7,(X-lastX)/2);
   path+=' H'+(X-2*r)+' C'+(X-r)+' '+lastY+' '+(X-r)+' '+Y+' '+X+' '+Y;
   lastX=X;lastY=Y;
  }
  path+=' H100';
  return `<g class="pzSerie${i}">${i?'':'<path d="'+path+' V100 H0 Z" fill="currentColor" opacity=".09"/>'}<path d="${path}" fill="none" stroke="currentColor" stroke-width="${i?2:3}" vector-effect="non-scaling-stroke" stroke-linejoin="round" ${i?'stroke-dasharray="6 4"':''}/></g>`;
 }
 const ticks=[];
 for(let n=goal;n>0&&ticks.length<4;n-=step)if(!ticks.length||step/ceiling>.14)ticks.push(n);else break;
 const signed=rows[0].reduce((n,e)=>n+(e.signed?e.cents:0),0);
 const seats=Object.entries(pzPakete).map(([key,title])=>{
  const limit=d.leistungen?.find(l=>l.key===key)?.plaetze;
  const uncertain=[false,false];
  function quantity(value,index){
   const n=pzPlatzMenge(value);
   if(n!==null)return n;
   uncertain[index]=true;
   return 0;
  }
  const [fixed,offered]=data.plaetze.map((list,index)=>list.filter(e=>!d.ziel||(!e.ende||e.ende>=d.ziel+'-07-01')&&(!e.beginn||e.beginn<=(Number(d.ziel)+1)+'-06-30')).reduce((map,e)=>{
   const count=e.pakete.reduce((a,p)=>a+(p.key===key?quantity(p.menge,index):0),0);
   if(count)map.set(e.id,(map.get(e.id)||0)+count);
   return map;
  },new Map()));
  const reserved=new Map();
  for(const b of d.belegung||[]){
   if(!d.ziel||b.leistung!==key||!['reserviert','belegt'].includes(b.status)||b.von>(Number(d.ziel)+1)+'-06-30'||b.bis&&b.bis<d.ziel+'-07-01')continue;
   reserved.set(b.sponsor,(reserved.get(b.sponsor)||0)+quantity(b.menge,0));
  }
  for(const [id,n] of reserved)fixed.set(id,Math.max(fixed.get(id)||0,n));
  const booked=[...fixed.values()].reduce((a,b)=>a+b,0);
  const extra=[...offered].reduce((a,[id,n])=>a+Math.max(0,n-(fixed.get(id)||0)),0);
  const capacity=Number(limit);
  if(!Number.isSafeInteger(capacity)||capacity<=0||!d.ziel)return '';
  if(uncertain.some(Boolean)||!Number.isSafeInteger(booked+extra)){
   const issue=uncertain[0]?'Reservierungen':uncertain[1]?'Angebote':'Platzanzahl';
   return '<div><div class="pzKapazitaet"><b>'+title+'</b><span class="pzFrei pzUeber">Menge prüfen</span></div><strong>'+
    (uncertain[0]||!Number.isSafeInteger(booked)?'Belegung unklar':booked+' von '+capacity+' reserviert')+'</strong><small>'+issue+' prüfen</small></div>';
  }
  const free=capacity-booked;
  const label=free<0?(-free)+' überbucht':free===0?'Ausgebucht':free+' frei';
  const notice=free>=0&&extra>free?'<span class="pzEngpass">Bei Annahme aller Angebote: '+(extra-free)+' über Limit</span>':'';
  return '<div><div class="pzKapazitaet"><b>'+title+'</b><span class="pzFrei'+(free<0?' pzUeber':'')+'">'+label+'</span></div><strong>'+booked+' von '+Number(limit)+' reserviert</strong><small>'+(booked+extra)+' mit Angeboten</small>'+notice+'</div>';
 }).join('');
 root.hidden=false;
 const offen=d.bandenplan?.filter(p=>!p.sponsor&&!p.beendet).length||0;
 const level=goal/step;
 root.style.setProperty('--ink',['#b8f3bc','#92dfff','#d2baff','#ffd585'][(level-1)%4]);
 root.innerHTML=`<small>Partner · ${d.ohneZusagen?'Vertragswert':'Gesamtwert'} brutto</small>
 <div class="pzSummen"><div>${d.ohneZusagen?'Nur Verträge':'Verträge + Zusagen'}<strong>${eur(totals[0])}</strong></div><div>${d.ohneModell?'Angebote':'Potenzial'}<strong>${club==null?'ab '+eur(totals[1]):eur(totals[1]+club)}</strong></div></div>
 ${d.ohneZusagen?'':`<div class="pzWerte"><span>Unterschrieben <b>${eur(signed)}</b></span><span>Nur zugesagt <b>${eur(totals[0]-signed)}</b></span>${d.ohneModell?'':`<span>Angebote <b>${eur(totals[1])}</b></span><span>Club-Modell · ${pool.length} ${pool.length===1?"Firma":"Firmen"} <b>${club==null?'Preis offen':eur(club)}</b></span>`}</div>`}
 ${missing[0]+missing[1]?'<p>'+ (missing[0]+missing[1])+' wegen unklarer Angaben nicht in den Geldsummen enthalten.</p>':''}
 ${offen?`<details class="pzPlanOffen"><summary>Bandenplan · ${offen} ohne Zuordnung</summary><p>Diese Flächen erhöhen das Potenzial nicht. Prüfe im Bandenplan die Firmenzuordnung. Vereinsbanner brauchen keine Zuordnung.</p></details>`:d.planFehler?'<p>Bandenplan nicht geladen. Vergleich nur aus dem bisherigen Bestand.</p>':''}
 ${seats?`<small>Plätze ab Juli ${Number(d.ziel)}</small><div class="pzPlaetze">${seats}</div>`:''}
 ${d.ohneZusagen?'':`<div class="pzGoal">Noch ${delta<100?'unter 1 €':eur(delta)} bis <b>Stufe ${level+1} · ${eur(goal)}</b></div>`}
 ${all.length||pool.length?`<div class="pzBahn"><div class="pzPlot" aria-hidden="true">
 ${ticks.map((n,j)=>`<i style="top:${y(n)}%">${j?eur(n):''}</i>`).join('')}
 <svg viewBox="0 0 100 100" preserveAspectRatio="none">${rows.map(curve).join('')}${pool.length?[alt,club].map((c,i)=>c==null?'':`<g class="pzSerie${i+2}"><path d="M${x('2026-11-13')} ${y(c)} H100" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-width="2" stroke-dasharray="${i?'8 3':'2 4'}"/></g>`).join(''):''}</svg>
 <u></u><output></output></div><div class="pzMarken"></div>
 <div class="pzAchse"><span>${date(new Date(from).toISOString().slice(0,10))}</span><span>${date(h)}</span></div></div>
 <details class="pzFilter"><summary>Filter</summary><div class="pzLinien">${[d.ohneZusagen?'Verträge':'Zugesagt','Angebote','Banden (alte Partner)','Club-Potenzial'].map((name,i)=>[...totals,alt,club][i]?`<button type="button" class="pzSerie${i}" aria-pressed="true" data-linie="${i}">${name}<b>${eur([...totals,alt,club][i])}</b></button>`:'').join('')}</div>
 ${pool.length?`<details><summary>${pool.length} ${pool.length===1?"alter Partner":"alte Partner"} · ${club==null?'Clubpreis offen':'mit Club '+eur(totals[0]+club)}</summary><p>Vergleich ab 13.11.2026 für drei Jahre brutto. Entweder bisherige Bandenbeiträge oder je Firma ein Club-Paket ${club==null?'(Preis fehlt)':'zu '+eur(pool[0].netto)+' netto'} pro Saison mit 10 % Nachlass und 19 % USt. ${club==null?'Differenz offen. Bitte den Clubpreis prüfen.':alt==null?'Differenz offen, weil Altbeiträge fehlen.':'Differenz '+eur(club-alt)+'.'} Im Bandenplan zählen alle belegten Flächen derselben Firma zusammen. Ohne verknüpften Platz dient die frühere Beitragsliste als Vergleich. Keine Zusagen. Firmen mit Angebot sind aus dem Club-Modell herausgerechnet.</p>${pool.map(f=>'<p>'+pzE(f.name)+' · '+(f.alt==null?'Betrag offen':eur(f.alt))+' → '+(f.club==null?'Preis offen':eur(f.club))+'</p>').join('')}</details>`:''}
 <button type="button" data-standard>Standardansicht</button></details>
 ${d.ohneZusagen?'':`<div class="pzLevel"><b>Stufe ${level}</b><progress aria-label="Fortschritt in dieser Stufe" max="${step}" value="${totals[0]%step}"></progress><span>${eur(goal)}</span></div>`}
 <div class="pzFokus" aria-live="polite"></div><div class="pzTagListe"></div>
 <div class="pzSplit"><span>Vor Saisonstart <b>${eur(base[0])}</b></span><span>Seit Saisonstart <b>${eur(totals[0]-base[0])}</b></span></div>`:'<p>Keine passenden Belege im geladenen Zeitraum.</p>'}
 ${data.vorschau?`<p class="pzPrognose">Vorschau für drei Jahre · Premium zum Listenpreis mit 10 % Nachlass <b>${eur(totals[0]+data.vorschau)}</b> · ${eur((Math.floor((totals[0]+data.vorschau)/step)+1)*step-totals[0]-data.vorschau)} bis zur nächsten Stufe</p>`:''}
 <details><summary>Wie wird das berechnet?</summary><p>${d.ohneZusagen?'Hier zählen nur Verträge. Zusagen und Bandenvergleich fehlen.':'Die durchgezogene Linie zählt dokumentierte Zusagen und unterschriebene Verträge, auch mit späterem Beginn.'} Je Abschluss zählt das früheste belegte Zusage- oder Unterschriftsdatum, ersatzweise der Beginn. Der Vertragswert ersetzt die Zusage. Die gestrichelte zeigt separat noch gültige Angebote nach Erstellung, auch ohne Versandnachweis. Konkurrierende Angebote werden ohne eindeutige Auswahl nicht addiert. Bei Teilabschlüssen zählen nur die belegten Vertragswerte; ungeklärte Restbeträge bleiben mit Hinweis außerhalb der Summe. Frühere Vorgänge sind am Saisonstart gebündelt. Vertragsbrutto über die gesamte Laufzeit inklusive Einmalbeträgen. Bei Zusagen ohne Vertrag gilt der Jahresbetrag mit der Dauer des passenden Angebots und Umsatzsteuer. Bei hinterlegten Planwerten gelten die vereinbarte Laufzeit und der Nachlass. Offene Laufzeiten nur in der Vorschau. Ohne Spenden. Anzeige in vollen Euro. Nur Zusagen und Abschlüsse zählen für die 25.000-€-Schritte. Angebote derselben Firma für dieselbe zugesagte Stufe und Saison bleiben außen vor.</p></details>`;
 for(const hint of data.warnings){const line=document.createElement('small');line.textContent=hint;root.append(line)}
 if(!all.length&&!pool.length)return;
 const plot=root.querySelector('.pzPlot'),tip=plot.querySelector('output'),dot=plot.querySelector('u');
 const focus=root.querySelector('.pzFokus'),rail=root.querySelector('.pzMarken'),items=root.querySelector('.pzTagListe');
 const off=new Set();
 for(const b of root.querySelectorAll('[data-linie]'))b.onclick=()=>{
  const i=Number(b.dataset.linie);
  if(off.has(i))off.delete(i);else off.add(i);
  b.setAttribute('aria-pressed',String(!off.has(i)));
  plot.querySelector('g.pzSerie'+i)?.classList.toggle('pzAus',off.has(i));
  if(selected&&off.has(selected.i)){
   selected=null;items.group=null;items.replaceChildren();focus.replaceChildren();
  }
  layout();
 };
 root.querySelector('[data-standard]').onclick=()=>{
  selectedSize.disconnect();
  selected=null;items.group=null;items.replaceChildren();focus.replaceChildren();
  hide();off.clear();
  for(const b of root.querySelectorAll('[data-linie]'))b.setAttribute('aria-pressed','true');
  for(const line of plot.querySelectorAll('g.pzAus'))line.classList.remove('pzAus');
  const filter=root.querySelector('.pzFilter');
  for(const panel of filter.querySelectorAll('details[open]'))panel.open=false;
  filter.open=false;
  layout();
  filter.querySelector('summary').focus({preventScroll:true});
 };
 let selected,groups=[];
 const selectedSize=new ResizeObserver(([entry])=>{
  if(!items.isConnected){selectedSize.disconnect();return}
  if(entry?.target.parentElement===items&&entry.target.getAttribute('aria-pressed')==='true')keepVisible(entry.target);
 });
 function pick(e,g,preview=false){
  dot.hidden=tip.hidden=false;
  const pos=x(e.base?start:e.date),sum=e.base?base[e.i]:e.sum;
  dot.style.left=pos+'%';dot.style.top=y(sum)+'%';dot.className='pzSerie'+e.i;
  tip.textContent=date(e.date)+' · +'+eur(e.cents)+' · '+who(e);
  tip.style.left=pos+'%';tip.style.transform='translateX(-'+pos+'%)';tip.style.top=y(sum)<46?'70%':'8%';
  if(preview)return;
  selected=e;
  for(const z of groups)z.b.setAttribute("aria-pressed",String(z===g));
  const reached=Math.floor(e.sum/step)*step;
  focus.innerHTML=`<b>${pzE(who(e))} · ${eur(e.cents)}</b><small>${e.i?'Angebot erstellt':e.label||'Vertragsbeginn'} · ${date(e.date)}${e.signature&&e.label!=='Partner unterschrieben'?' · Unterschrieben '+date(e.signature):''}${e.countersigned&&e.label!=='Gegengezeichnet'?' · Gegengezeichnet '+date(e.countersigned):''} · ${pzE(e.nr)}${e.beginn>h?' · Start '+date(e.beginn):''}</small>`+
