        if(!data||owner!==ablNutzer()||!b.isConnected||!sh.classList.contains('open')||sh.classList.contains('n88-drin'))return;
        svSheet(false);
        if(!data.drive_bestaetigt&&data.drive_stand)ablPostfach();
        else ablOrdnerDialog();
      }catch{if(owner===ablNutzer())b.querySelector('span').textContent='Drive erneut laden'}
      finally{b.disabled=false}
    };
    const h=sh.querySelector(':scope > h4');if(h)h.before(b);else sh.append(b);
  };
  if(ablAktuell())draw();else ablLaden().then(draw).catch(()=>{});
}
if(typeof svSheet==='function'){
  const previous=svSheet;
  svSheet=function(open){const result=previous.apply(this,arguments);if(open)queueMicrotask(ablMenue);return result};
}
function ablPostfach(ziel){
  const m=svModal('<div class="abl-drive-verify"><div class="mhead" data-orga-foto="plan"><div><h2>Meine Drive-Ordner</h2></div></div><p>Mit welcher E-Mail-Adresse bist du bei Google Drive freigegeben?</p><form data-postfach><label>E-Mail-Adresse<input name="mail" type="email" autocomplete="email" required></label><button class="btn" type="submit">Code per E-Mail anfordern</button></form><form data-code hidden><label>Code aus der E-Mail<input name="code" required minlength="8" maxlength="8" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false"></label><button class="btn" type="submit">Ordner anzeigen</button><button class="btn ghost" type="button" data-adresse>Adresse ändern oder neuen Code anfordern</button></form><p role="status" data-hinweis></p></div>');
  const mail=m.querySelector('[data-postfach]'),code=m.querySelector('[data-code]'),info=m.querySelector('[data-hinweis]');
  const overlay=document.getElementById('overlay'),user=ablNutzer();
  const aktiv=()=>m.contains(mail)&&mail.isConnected&&(!overlay||overlay.classList.contains('open'))&&user===ablNutzer();
  mail.elements.mail.value=ABL.d?.google||SVU?.email||'';
  code.querySelector('[data-adresse]').onclick=()=>{code.hidden=true;mail.hidden=false;info.textContent='Einen weiteren Code kannst du nach drei Minuten anfordern.';mail.elements.mail.focus();};
  mail.onsubmit=async ev=>{
    ev.preventDefault();if(!aktiv())return;const b=mail.querySelector('button');b.disabled=true;
    try{await SVB.admin('drive_postfach',{email:mail.elements.mail.value.trim()});
      if(!aktiv())return;
      mail.hidden=true;code.hidden=false;code.elements.code.value='';code.elements.code.focus();info.textContent='Für eine freigegebene Adresse kommt der Code per E-Mail. Er gilt zehn Minuten.';
    }catch(e){info.textContent=e.message||'Bitte versuche es noch einmal.';}finally{b.disabled=false;}
  };
  code.onsubmit=async ev=>{
    ev.preventDefault();if(!aktiv())return;const b=code.querySelector('button');b.disabled=true;
    try{const {data,error}=await SVB.sb.rpc('drive_code_bestaetigen',{p_code:code.elements.code.value});
      if(!aktiv())return;if(error)throw error;if(!data){info.textContent='Der Code passt nicht oder ist abgelaufen.';return;}
      await ablLaden(true);if(!aktiv())return;ablUeberall();if(ziel)await ablZielOeffnen(ziel,aktiv);else ablOrdnerDialog();
    }catch(e){info.textContent=e.message||'Die Ordner konnten nicht geladen werden.';}finally{b.disabled=false;}
  };
}
function ablDriveEinstieg(gruppe){
  if(!gruppe&&ABL.d?.drive_stand&&!ABL.d.drive_bestaetigt)return '<button type="button" class="abl-o" data-drive-postfach><span><b>Meine Drive-Ordner</b><small>Google-Adresse bestätigen</small></span></button>';
  const links=ablEigene(gruppe);if(!links.length)return '';
  if(links.length===1)return ablKachel(links[0]);
  return `<button type="button" class="abl-o" data-persdrive><span class="abl-ic">${SVI('file')}</span><span><b>Meine Drive-Ordner</b><small>${links.length} freigegebene Ordner</small></span></button>`;
}
function ablHtml(){
  const d = ABL.d; if(!d)return '';const perso=ablDriveEinstieg();
  if(!d.links.length&&!perso)return '';
  const M = ablMeine(), viele = !d.alles && M.length > 4, zeig = viele ? M.slice(0, 3) : M;
  const n = d.links.filter(l => l.ebene > 0).length;
  const alle = d.links.length&&(d.alles || viele) ? `<button type="button" class="abl-o abl-alle" data-ablalle><span class="abl-ic">${SVI('grid')}</span><span><b>${d.alles ? 'Ganzer Drive' : 'Alle deine Ordner'}</b><small>${n} Ordner</small></span></button>` : '';
  if(!zeig.length && !alle&&!perso) return '';
  return `<div class="abl" aria-label="Ablage im Drive"><div class="abl-k"><b>Ablage</b></div><div class="abl-l">${perso}${zeig.map(ablKachel).join('')}${alle}</div></div>`;
}
function ablBinden(root){const postfach=root.querySelector('[data-drive-postfach]');if(postfach)postfach.onclick=()=>ablPostfach(); const direkt=root.querySelector('[data-persdrive]');if(direkt)direkt.onclick=()=>ablOrdnerDialog();const b = root.querySelector('[data-ablalle]'); if(b) b.onclick = () => ablAlle(); }

// Auf Heute: in der To-do-Kurzansicht vor „Mehr anzeigen“, ohne To-dos als eigener Block über dem Rest
function ablHeute(){
  const home = document.getElementById('panel-home'), el = document.getElementById('svHeute'); if(!home || !el) return;
  if(typeof SVU === 'undefined' || !SVU || !SVU.id) return;
  if(!ablAktuell()){ ablLaden().then(() => {if(ABL.d)ablHeute();}).catch(() => {}); return; }
  const c = document.getElementById('prioHeute'), html = ablHtml();
  let s = document.querySelector('#panel-home .abl'); let eigen = document.getElementById('ablHeute');
  if(!html){ if(s) s.remove(); if(eigen) eigen.remove(); return; }
  const t = document.createElement('div'); t.innerHTML = html; const neu = t.firstElementChild;
  if(c){ if(eigen) eigen.remove(); s = c.querySelector('.abl'); if(s) s.replaceWith(neu); else { const m = c.querySelector('#prioHtAlle'); if(m) m.before(neu); else c.appendChild(neu); } }
  else { if(!eigen){ eigen = document.createElement('section'); eigen.id = 'ablHeute'; eigen.className = 'abl-heute'; } eigen.innerHTML = ''; eigen.appendChild(neu);
    if(el.previousElementSibling !== eigen) el.before(eigen); }
  ablBinden(neu);
}
// In der Planung: gleich unter den Reitern
function ablPlanung(){
  const P = document.getElementById('panel-planung'), nav = P && P.querySelector('.pl-nav'); if(!nav) return;
  if(!ablAktuell()){ ablLaden().then(() => {if(ABL.d)ablPlanung();}).catch(() => {}); return; }
  let s = P.querySelector('.abl'); const html = ablHtml(); if(!html){ if(s) s.remove(); return; }
  const t = document.createElement('div'); t.innerHTML = html; const neu = t.firstElementChild; neu.classList.add('abl-pl');
  if(s) s.replaceWith(neu); else nav.after(neu);
  ablBinden(neu);
}
// In den Bereichen der App: der passende Ordner als Kurzknopf, wenn er für die Person bestimmt ist
const ABL_TAB = { sponsoring:'partner', jugend:'jugend', kalender:'veranstaltungen', veranstaltungen:'veranstaltungen',
  finanzen:'finanzen', kasse:'finanzen', foerderung:'foerderakten', verein:'organisation',studio:'medien',plakat:'medien',bildarchiv:'medien',textwart:'medien',merch:'medien',spieltag:'heimspiel',sptag:'heimspiel',training:'sport',
  mann1:'erste',mann2:'zweite',somainakt:'soma',ejugend:'jugend',vorstand:'organisation',kader:'senioren',scout:'entwicklung' };
const ABL_BEREICH={erste:/^09\b/,zweite:/^10\b/,senioren:/^08\b/,soma:/^13\b/,entwicklung:/^11\b/,partner:/^04\b|partner|sponsoring/i,jugend:/^12\b|jugend/i,veranstaltungen:/^06\b|veranstaltung/i,
  finanzen:/^03\b|finanzen/i,foerderakten:/förderantr[aä]g|foerderantr[aä]g|förderakten|foerderakten/i,organisation:/^0[12]\b/,medien:/^(00|07)\b/,heimspiel:/^05\b/,sport:/^(08|09|10|11|12|13)\b/};
function ablTab(tab){
  const team=['mann1','mann2','training'].includes(tab);
  const k=team&&typeof mnCtx==='function'?(mnCtx()==='2'?'zweite':'erste'):ABL_TAB[tab];
  const P=document.getElementById('panel-'+(team?'training':tab));
  if(!k||!P||!ablAktuell()||team&&typeof canTraining==='function'&&!canTraining())return;
  const filter=g=>ABL_BEREICH[k].test(g);
  const html=ablDriveEinstieg(filter);let perso=P.querySelector(':scope > .abl-persoenlich');
  if(html){
    if(!perso){perso=document.createElement('div');perso.className='abl-persoenlich';P.prepend(perso);}
    perso.innerHTML=html;const auswahl=perso.querySelector('[data-persdrive]');if(auswahl){
      auswahl.querySelector('b').textContent='Drive · '+String(ablEigene(filter)[0].gruppe||'').replace(/^\d+\s+/,'');
      if(new Set(ablEigene(filter).map(x=>x.gruppe)).size>1)auswahl.querySelector('b').textContent='Drive-Ordner';
      auswahl.onclick=()=>ablOrdnerDialog(filter);
    }
  }else perso?.remove();
  const l = ABL.d.links.find(x => x.kurz === k&&(!html||!/^https:\/\/drive\.google\.com\//i.test(x.url))); let c = P.querySelector(':scope > .abl-chip');
  if(!l){ if(c) c.remove(); return; }
  if(!c){ c = document.createElement('a'); c.className = 'abl-chip'; c.target = '_blank'; c.rel = 'noopener'; P.prepend(c); }
  c.href = l.url; c.innerHTML = `${SVI('file')}<span>${svEsc(l.name || l.titel)}</span>`;
}
function ablUeberall(){ try{ ablHeute(); ablPlanung(); ablTab(typeof svCurTab === 'function' ? svCurTab() : ''); }catch(e){} }

async function ablSenden(p, b){
  const owner=ablNutzer();
  if(!owner||owner!==ABL.nutzer||b&&!b.isConnected)return false;
  if(b){ if(b.disabled) return false; b.disabled = true; }
  let result;
  try{result=await SVB.sb.rpc('ablage_speichern', { p })}
  finally{if(b)b.disabled=false}
  if(ablNutzer()!==owner||ABL.nutzer!==owner)return false;
  const {data,error}=result;
  if(error){ kToast(svFehlerText(error)); return false; }
  ablSetzen(data); ablUeberall(); return true;
}
async function ablKopieren(text, was){
  try{ await navigator.clipboard.writeText(text); kToast((was || 'Link') + ' kopiert'); }
  catch(e){ svModal(`<div class="mhead"><div><h2 style="margin:0">${svEsc(was || 'Link')}</h2></div></div><div class="field"><input readonly value="${svEsc(text)}" onfocus="this.select()"></div>`); }
}

/* ---------- Ganzer Drive (Leitung) bzw. alle eigenen Ordner ---------- */
function ablAlle(){
  const M = svModal(`<div class="mhead" data-orga-foto="plan"><div><h2 style="margin:0">${ABL.d && !ABL.d.alles ? 'Deine Ordner im Drive' : 'Vereins-Drive'}</h2><div class="msub">Ein Tipp öffnet den Ordner in Google Drive, mit deinem eigenen Google-Konto. Du siehst nur die Ordner, die für dich bestimmt sind.</div></div></div>
    <div class="abl-such"><input type="search" class="search" id="ablQ" placeholder="Ordner suchen, zum Beispiel Protokolle" aria-label="Ordner suchen" autocomplete="off"></div>
    <div id="ablA" class="abl-a"></div>`);
  const A = M.querySelector('#ablA'), Q = M.querySelector('#ablQ'); Q.value = ABL.q;
  const zeile = l => `<div class="abl-r${l.ebene === 1 ? ' abl-r1' : ''}" data-ablr="${svEsc(l.id)}">
      <a href="${svEsc(l.url)}" target="_blank" rel="noopener" class="abl-ra"><span class="abl-ic">${SVI('file')}</span><span>${svEsc(l.ebene === 1 ? (l.name || 'Ganzen Bereich öffnen') : l.titel)}</span>${l.oben && ABL.d.alles ? '<em class="abl-pin">Auf Heute</em>' : ''}</a>
      ${ABL.bearb ? `<button type="button" class="abl-rb" data-ablpin aria-pressed="${!!l.oben}" aria-label="${l.oben ? 'Nicht mehr auf Heute zeigen' : 'Auf Heute zeigen'}: ${svEsc(l.titel)}">${SVI('star')}</button>
        <button type="button" class="abl-rb" data-ablchg aria-label="Ändern: ${svEsc(l.titel)}">${SVI('sliders')}</button>` : (l.kurz && ABL.d.aendern ? `<button type="button" class="abl-rb" data-ablkurz aria-label="Kurzlink kopieren: ${svEsc(l.name || l.titel)}">${SVI('link')}</button>` : '')}</div>`;
  const zeig = () => {
    const d = ABL.d; if(!d){ A.innerHTML = '<p class="note">Lade …</p>'; return; }
    const q = ABL.q.trim().toLowerCase(), passt = l => !q || l.titel.toLowerCase().includes(q) || String(l.name || '').toLowerCase().includes(q) || String(l.gruppe || '').toLowerCase().includes(q);
    const W = ablWurzel();
    let html = `<div class="abl-kopf">${W ? `<a class="btn ghost" href="${svEsc(W.url)}" target="_blank" rel="noopener">${SVI('share')} Im Drive öffnen</a>` : ''}
      ${d.aendern ? `<button type="button" class="btn ghost" data-ablbearb aria-pressed="${ABL.bearb}">${ABL.bearb ? 'Fertig' : 'Bearbeiten'}</button><button type="button" class="btn ghost" data-ablfrei>Freigaben</button>` : ''}</div>`;
    if(ABL.bearb) html += `<p class="note small">Mit dem Stern zeigst du einen Ordner auf Heute an. Unter „Ändern“ legst du fest, welcher Bereich und welche Mannschaft den Ordner sieht.</p>`;
    let treffer = 0;
    d.links.filter(l => l.ebene === 1).forEach(g => {
      const U = d.links.filter(l => l.ebene === 2 && l.gruppe === g.titel), zeigU = U.filter(passt), gPasst = passt(g);
      if(q && !gPasst && !zeigU.length) return;
      const L = q && !gPasst ? zeigU : U; treffer += L.length + 1;
      html += `<details class="abl-g" data-ablg="${svEsc(g.titel)}"${q || ABL.offen.has(g.titel) || !d.alles ? ' open' : ''}><summary><b>${svEsc(g.titel)}</b><small>${U.length} Ordner</small></summary>
        ${zeile(g)}${L.map(zeile).join('')}</details>`;
    });
    const ohne = d.links.filter(l => l.ebene === 2 && !d.links.some(g => g.ebene === 1 && g.titel === l.gruppe) && passt(l));
    if(ohne.length){ treffer += ohne.length; html += `<details class="abl-g" open><summary><b>${d.alles ? 'Weitere' : 'Deine Ordner'}</b><small>${ohne.length} Ordner</small></summary>${ohne.map(zeile).join('')}</details>`; }
    if(q && !treffer) html += `<p class="note">Kein Ordner passt zu „${svEsc(ABL.q)}“.</p>`;
    if(!q && !treffer) html += `<p class="note">Für dich ist noch kein Ordner bestimmt.</p>`;
    if(ABL.bearb) html += `<div class="btnrow"><button type="button" class="btn" data-ablneu>${SVI('plus')} Ordner hinzufügen</button></div>`;
    A.innerHTML = html;
    if(!q) A.querySelectorAll('[data-ablg]').forEach(x => x.addEventListener('toggle', () => { if(x.open) ABL.offen.add(x.dataset.ablg); else ABL.offen.delete(x.dataset.ablg); }));
    const be = A.querySelector('[data-ablbearb]'); if(be) be.onclick = () => { ABL.bearb = !ABL.bearb; zeig(); };
    const fr = A.querySelector('[data-ablfrei]'); if(fr) fr.onclick = () => ablFreigaben();
    const nu = A.querySelector('[data-ablneu]'); if(nu) nu.onclick = () => ablForm(null);
    A.querySelectorAll('[data-ablr]').forEach(r => { const l = d.links.find(x => x.id === r.dataset.ablr); if(!l) return;
      const pin = r.querySelector('[data-ablpin]'); if(pin) pin.onclick = async () => { if(await ablSenden({ id:l.id, oben:!l.oben }, pin)){ kToast(l.oben ? 'Nicht mehr auf Heute' : 'Steht jetzt auf Heute'); zeig(); } };
      const chg = r.querySelector('[data-ablchg]'); if(chg) chg.onclick = () => ablForm(l);
      const ku = r.querySelector('[data-ablkurz]'); if(ku) ku.onclick = () => ablKopieren(ablKurzUrl(l.kurz), 'Link „' + (l.name || l.titel) + '“'); });
  };
  let t = 0; Q.oninput = () => { clearTimeout(t); t = setTimeout(() => { ABL.q = Q.value; zeig(); }, 120); };
  zeig(); if(!ABL.d) ablLaden(true).then(zeig).catch(e => { A.innerHTML = `<p class="note">${svEsc(e.message)}</p>`; });
}

// Ordner neu anlegen oder ändern: Name, Link, Kurzlink, wer ihn sieht
function ablForm(l){
  const d = ABL.d, G = d.gruppen || [], S = new Set((l && l.sicht) || []);
  const erbt = l && l.ebene === 2 ? (d.links.find(g => g.ebene === 1 && g.titel === l.gruppe) || {}).sicht || [] : [];
  const name = k => ((d.auswahl || []).find(a => a.k === k) || {}).t || k;
  const M = svModal(`<div class="mhead" data-orga-foto="plan"><div><h2 style="margin:0">${l ? 'Ordner ändern' : 'Ordner hinzufügen'}</h2><div class="msub">Ordner in Google Drive öffnen, oben auf „Teilen“ und „Link kopieren“, dann hier einfügen.</div></div></div>
    <div class="field"><label for="ablT">Name</label><input id="ablT" maxlength="80" value="${svEsc(l ? l.titel : '')}" placeholder="Zum Beispiel: Protokolle Leiterrunde"></div>
    <div class="field"><label for="ablU">Link</label><input id="ablU" maxlength="500" inputmode="url" value="${svEsc(l ? l.url : '')}" placeholder="https://drive.google.com/drive/folders/…"></div>
    ${l ? '' : `<div class="field"><label for="ablG">Bereich</label><select id="ablG"><option value="">Eigener Bereich</option>${G.map(g => `<option value="${svEsc(g)}">${svEsc(g)}</option>`).join('')}</select></div>`}
    <div class="field"><label for="ablK">Kurzlink</label><input id="ablK" maxlength="60" value="${svEsc(l && l.kurz || '')}" placeholder="zum Beispiel veranstaltungen" autocapitalize="off"><small class="abl-kl">${svEsc(location.origin + location.pathname)}#drive=…</small></div>
    ${l && l.ebene === 0 ? '' : `<fieldset class="abl-sicht"><legend>Wer sieht den Ordner?</legend>
      <p class="note small">Vorstand und Leitung sehen immer alles.${erbt.length ? ' Vom Bereich kommen dazu: ' + svEsc(erbt.map(name).join(', ')) + '.' : ''}</p>
      <div class="abl-wahl">${(d.auswahl || []).map(a => `<label class="abl-w"><input type="checkbox" value="${svEsc(a.k)}"${S.has(a.k) ? ' checked' : ''}><span>${svEsc(a.t)}</span></label>`).join('')}</div></fieldset>`}
    <div class="btnrow sbact"><button type="button" class="btn" id="ablSp">Speichern</button>${l && l.ebene > 0 ? '<button type="button" class="btn ghost" id="ablWeg">Entfernen</button>' : ''}</div>`);
  const sp = M.querySelector('#ablSp'), weg = M.querySelector('#ablWeg');
  sp.onclick = async () => { const p = { id: l ? l.id : null, titel: M.querySelector('#ablT').value, url: M.querySelector('#ablU').value, kurz: M.querySelector('#ablK').value };
    const W = M.querySelectorAll('.abl-wahl input'); if(W.length) p.sicht = [...W].filter(x => x.checked).map(x => x.value);
    if(!l){ p.gruppe = M.querySelector('#ablG').value; if(p.gruppe) ABL.offen.add(p.gruppe); }
    if(await ablSenden(p, sp)){ kToast('Gespeichert'); ablAlle(); } };
  if(weg) weg.onclick = async () => {
    if(weg.dataset.sicher !== '1'){ weg.dataset.sicher = '1'; weg.textContent = 'Wirklich entfernen?'; return; }
    if(await ablSenden({ id:l.id, loeschen:true }, weg)){ kToast('Entfernt, im Drive bleibt alles'); ablAlle(); } };
  setTimeout(() => { try{ M.querySelector('#ablT').focus(); }catch(e){} }, 60);
}

/* ---------- Freigaben im Drive (Leitung) ---------- */
async function ablFreigaben(){
  const M = svModal(`<div class="mhead" data-orga-foto="vertrag"><div><h2 style="margin:0">Freigaben im Drive</h2><div class="msub">Wer welchen Ordner braucht, rechnet die App aus Abteilungen und Mannschaften aus. Freigeben musst du im Drive selbst: Ordner öffnen, „Teilen“, Adresse einfügen, dann hier abhaken.</div></div></div><div id="ablF"><p class="note">Lade …</p></div>`);
  const F = M.querySelector('#ablF');
  const zeig = d => {
    const L = d.liste || [], off = L.filter(x => x.status === 'offen'), weg = L.filter(x => x.status === 'entfernen'), ok = L.filter(x => x.status === 'erledigt');
    const zeile = x => `<div class="abl-fz" data-ablf="${svEsc(x.id)}"><div class="abl-fk"><b>${svEsc(x.person || 'Gelöschte Person')}</b><small>${svEsc(x.email)}${x.eigene_angabe ? ' <em class="abl-eig">selbst eingetragen, bitte prüfen</em>' : ''}</small><span>${svEsc(x.ordner)}</span></div>
      <div class="abl-fb"><a class="btn ghost sm" href="${svEsc(x.url)}" target="_blank" rel="noopener">Ordner öffnen</a><button type="button" class="btn ghost sm" data-ablmail>Adresse kopieren</button>
      ${x.status === 'offen' ? '<button type="button" class="btn sm" data-ablst="erledigt">Freigegeben</button>' : x.status === 'entfernen' ? '<button type="button" class="btn sm" data-ablst="entfernt">Im Drive entfernt</button>' : '<button type="button" class="btn ghost sm" data-ablst="offen">Wieder offen</button>'}</div></div>`;
    F.innerHTML = `${off.length ? `<h4 class="abl-fh">Freigeben (${off.length})</h4>${off.map(zeile).join('')}` : '<p class="note">Im Moment ist nichts freizugeben.</p>'}
      ${weg.length ? `<h4 class="abl-fh">Im Drive entfernen (${weg.length})</h4><p class="note small">Diese Personen gehören nicht mehr zum Bereich. Im Drive unter „Teilen“ die Adresse entfernen.</p>${weg.map(zeile).join('')}` : ''}
      ${(d.ohne_google || []).length ? `<p class="note small abl-og">Ohne Google-Konto, deshalb noch keine Freigabe möglich: ${svEsc(d.ohne_google.join(', '))}. Unter Mein Konto tragen sie ihr Google-Konto ein.</p>` : ''}
      ${ok.length ? `<details class="abl-g"><summary><b>Schon freigegeben</b><small>${ok.length}</small></summary>${ok.map(zeile).join('')}</details>` : ''}`;
    F.querySelectorAll('[data-ablf]').forEach(z => { const x = L.find(y => y.id === z.dataset.ablf);
      z.querySelector('[data-ablmail]').onclick = () => ablKopieren(x.email, 'Adresse');
      const b = z.querySelector('[data-ablst]'); b.onclick = async () => { if(b.disabled) return; b.disabled = true;
        const { data, error } = await SVB.sb.rpc('ablage_freigabe_setzen', { p_id: x.id, p_status: b.dataset.ablst }); b.disabled = false;
        if(error) return kToast(svFehlerText(error)); kToast('Gespeichert'); zeig(data); }; });
  };
  const { data, error } = await SVB.sb.rpc('ablage_freigaben'); if(error){ F.innerHTML = `<p class="note">${svEsc(svFehlerText(error))}</p>`; return; }
  zeig(data);
}

/* ---------- Kurzlink …/#drive=<kurz> ---------- */
async function ablZielOeffnen(k,aktiv=()=>true){
  try{ sessionStorage.removeItem('sv_drive'); }catch(e){}
  try{ history.replaceState(history.state, '', location.pathname + location.search); }catch(e){}
  const { data, error } = await SVB.sb.rpc('ablage_kurz', { p_kurz: k });
  if(!aktiv())return;
  if(error){const stand=await ablLaden(true).catch(()=>null);if(!aktiv())return;
    if(stand?.drive_stand&&!stand.drive_bestaetigt){try{sessionStorage.setItem('sv_drive',k);}catch(_){} return ablPostfach(k);}}
  if(error) return svModal(`<div class="mhead"><div><h2 style="margin:0">Drive</h2><div class="msub">${svEsc(svFehlerText(error))}</div></div></div><p class="note">Wenn du den Ordner brauchst, sag dem Vorstand Bescheid.</p>`);
  // Nur in den Google Drive weiterleiten, nie auf eine fremde Seite
  if(!/^https:\/\/(drive|docs)\.google\.com\//.test(String(data && data.url || ''))) return kToast('Dieser Link führt nicht in den Google Drive');
  location.assign(data.url);
}
{ let n = 0; const iv = setInterval(() => { if(++n > 240) return clearInterval(iv);
    try{ const k = (() => { try{ return sessionStorage.getItem('sv_drive'); }catch(e){ return ABL_ZIEL; } })();
      if(!k){ clearInterval(iv); return; }
      if(typeof SVU !== 'undefined' && SVU && SVU.id && typeof _remoteDone !== 'undefined' && _remoteDone){ clearInterval(iv); ablZielOeffnen(k); } }catch(e){} }, 500); }
// Adresswechsel bei offener App (z. B. Link in einer Nachricht): vor der Zurück-Steuerung (svnav) abfangen, damit er nicht als „Zurück“ zählt
let ablZuletzt = 0;
function ablAdresse(){ const m = /^#drive=([a-z0-9-]{2,60})$/.exec(location.hash || ''); if(!m || typeof SVU === 'undefined' || !SVU || !SVU.id || Date.now() - ablZuletzt < 1500) return false;
  ablZuletzt = Date.now(); setTimeout(() => ablZielOeffnen(m[1]), 50); return true; }
window.addEventListener('popstate', e => { if(e.state) return; if(/^#drive=/.test(location.hash || '') && typeof SVH !== 'undefined' && SVH.ready) SVH.ignore++; ablAdresse(); });
window.addEventListener('hashchange', () => ablAdresse());

/* ---------- Mein Konto: Google-Konto für den Drive ---------- */
{ const _acc = svAccount; svAccount = function(){ const r = _acc.apply(this, arguments);
  try{ const M = document.getElementById('modal'); if(M && !M.querySelector('#ablAcc')){ const s = document.createElement('div'); s.className = 'editsec'; s.id = 'ablAcc';
    s.innerHTML = `<h4>Google-Konto für den Drive</h4><p class="note small">Damit der Vorstand dir die Ordner deines Bereichs im Drive freigeben kann. Eine Gmail-Adresse gilt automatisch.</p>
      <div class="abl-acc"><input id="ablAccE" type="email" inputmode="email" autocomplete="email" maxlength="200" placeholder="name@gmail.com" aria-label="Google-Konto"><button class="btn ghost sm" id="ablAccB" type="button">Speichern</button></div>`;
    M.appendChild(s); const e = s.querySelector('#ablAccE'), b = s.querySelector('#ablAccB');
    ablLaden().then(d => { if(d && d.google && !e.value) e.value = d.google; }).catch(() => {});
    b.onclick = async () => { if(b.disabled) return; b.disabled = true; const { data, error } = await SVB.sb.rpc('drive_konto_setzen', { p_email: e.value }); b.disabled = false;
      if(error) return kToast(svFehlerText(error)); if(ABL.d) ABL.d.google = data.google; kToast('Gespeichert'); }; } }catch(e){}
  return r; }; }

{ const _ph = prioHeute; prioHeute = function(){ const r = _ph.apply(this, arguments); try{ ablHeute(); }catch(e){} return r; }; }
{ const _h = htRender; htRender = function(){ const r = _h.apply(this, arguments); try{ ablHeute(); }catch(e){} return r; }; }
{ const _r = plRender; plRender = async function(){ const r = await _r.apply(this, arguments); try{ ablPlanung(); }catch(e){} return r; }; }
{ const _gt = goTab; goTab = function(t){ const r = _gt.apply(this, arguments); setTimeout(() => { try{ if(ablAktuell()) ablTab(t); else if(ABL_TAB[t] && typeof SVU !== 'undefined' && SVU && SVU.id) ablLaden().then(() => ablTab(t)).catch(() => {}); }catch(e){} }, 400); return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm76css'; s.textContent="/* Beta 0.78 · Ablage: Drive-Ordner als ruhige Zeile */\n.abl{display:flex;flex-direction:column;gap:6px;}\n.abl-k{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 4px 0;}\n.abl-k b{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ink2);}\n.abl-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;}\n.abl-o{display:flex;align-items:center;gap:10px;min-height:60px;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-decoration:none;}\n.abl-o:hover{border-color:var(--ink2);}\n.abl-o:focus-visible{outline:2px solid var(--brand);outline-offset:2px;}\n.abl-o>span:last-child{display:flex;flex-direction:column;min-width:0;}\n.abl-o b{font-size:15px;font-weight:650;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto;}\n.abl-o small{font-size:12.5px;color:var(--ink2);}\n.abl-ic{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--line);color:var(--ink2);}\n.abl-ic svg{width:18px;height:18px;}\n.abl-pl{margin:12px 0 4px;}\n/* Kachel „Ganzer Drive“ */\nbutton.abl-o{font:inherit;text-align:left;cursor:pointer;width:100%;}\n.abl-alle .abl-ic{color:var(--ink);}\n.abl-l .abl-alle:nth-child(odd){grid-column:1/-1;}\n/* Ganzer Drive: Suche, Bereiche, Ordner */\n.abl-such input{width:100%;min-height:48px;font-size:16px!important;}\n.abl-a{display:flex;flex-direction:column;gap:8px;margin-top:12px;}\n.abl-kopf{display:flex;flex-wrap:wrap;gap:8px;}\n.abl-kopf .btn{min-height:44px;display:inline-flex;align-items:center;gap:8px;text-decoration:none;}\n.abl-kopf .btn svg{width:16px;height:16px;}\n.abl-g{border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden;}\n.abl-g>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;padding:0 14px;cursor:pointer;list-style:none;}\n.abl-g>summary::-webkit-details-marker{display:none;}\n.abl-g>summary b{font-size:15px;font-weight:650;}\n.abl-g>summary small{font-size:13px;color:var(--ink2);flex:none;}\n.abl-g>summary:focus-visible{outline:2px solid var(--brand);outline-offset:-2px;}\n.abl-r{display:flex;align-items:center;gap:4px;border-top:1px solid var(--line);padding-right:6px;}\n.abl-ra{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:48px;padding:4px 14px;color:var(--ink);text-decoration:none;font-size:15px;}\n.abl-ra>span:nth-child(2){min-width:0;overflow-wrap:anywhere;}\n.abl-r1 .abl-ra{color:var(--ink2);font-weight:600;}\n.abl-ra .abl-ic{width:28px;height:28px;border-radius:8px;}\n.abl-ra .abl-ic svg{width:15px;height:15px;}\n.abl-ra:focus-visible,.abl-rb:focus-visible{outline:2px solid var(--brand);outline-offset:-2px;}\n.abl-pin{flex:none;font-style:normal;font-size:12px;font-weight:650;color:var(--ink2);border:1px solid var(--line);border-radius:999px;padding:2px 8px;}\n.abl-rb{all:unset;position:relative;flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:10px;color:var(--ink2);cursor:pointer;}\n.abl-rb svg{width:18px;height:18px;}\n.abl-rb[aria-pressed=\"true\"]{color:var(--ink);}\n.abl-rb[aria-pressed=\"true\"] svg{fill:currentColor;}\n/* Ohne To-dos: eigener Block auf Heute */\n.abl-heute{margin:0 0 18px;}\n/* Kurzknopf im Bereich der App */\n.abl-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;margin:0 0 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-decoration:none;font-size:14px;font-weight:650;}\n.abl-chip svg{width:16px;height:16px;color:var(--ink2);}\n.abl-chip:focus-visible{outline:2px solid var(--brand);outline-offset:2px;}\n/* Formular: Kurzlink und wer sieht */\n.abl-kl{display:block;margin-top:4px;font-size:12.5px;color:var(--ink2);overflow-wrap:anywhere;}\n.abl-sicht{border:0;padding:0;margin:14px 0 0;}\n.abl-sicht legend{font-weight:650;font-size:15px;padding:0;margin-bottom:4px;}\n.abl-wahl{display:flex;flex-wrap:wrap;gap:8px;}\n.abl-w{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer;font-size:14px;}\n.abl-w input{width:18px;height:18px;margin:0;}\n/* Freigaben */\n.abl-fh{margin:16px 0 6px;}\n.abl-fz{display:flex;flex-direction:column;gap:8px;padding:12px 0;border-bottom:1px solid var(--line);}\n.abl-fk{display:flex;flex-direction:column;gap:2px;min-width:0;}\n.abl-fk b{font-size:15px;}\n.abl-fk small,.abl-fk span{font-size:13.5px;color:var(--ink2);overflow-wrap:anywhere;}\n.abl-fb{display:flex;flex-wrap:wrap;gap:8px;}\n.abl-fb .btn{min-height:44px!important;display:inline-flex;align-items:center;text-decoration:none;}\n.abl-og{margin-top:14px;}\n/* Mein Konto */\n.abl-acc{display:flex;gap:8px;flex-wrap:wrap;}\n.abl-acc input{flex:1 1 200px;min-height:44px;font-size:16px;}\n.abl-acc .btn{min-height:44px!important;}\n.abl-eig{font-style:normal;font-weight:650;color:var(--ink);}\n\n#modal [data-postfach] input,#modal [data-code] input{display:block;box-sizing:border-box;width:100%;min-height:46px;margin:4px 0 12px;padding:8px 12px;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px}\n#modal [data-postfach] button,#modal [data-code] button{min-height:44px}\n#modal [data-code] [data-adresse]{margin:6px 0}\n#modal [data-code][hidden],#modal [data-postfach][hidden]{display:none}\n\nhtml body #moreSheet.open:not(.n88-drin)>.abl-drive-menu{\n display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:12px 16px;\n margin:0 0 10px;border:1px solid #35443e;border-radius:16px;background:#1e2d29;\n color:#f3f8f6;font:650 16px/1.3 InterV,system-ui;text-align:left;cursor:pointer\n}\n.abl-drive-menu svg{flex:none;width:19px;height:19px;color:#c5e1b8}\n.abl-drive-menu svg:last-child{margin-left:auto}\n.abl-drive-menu span,.abl-drive-view,.abl-persoenlich{min-width:0;overflow-wrap:anywhere}\n.abl-persoenlich{margin:0 0 12px}\nhtml body :is(.abl-drive-view,.abl-persoenlich) .abl-o{\n width:100%;min-height:56px;box-sizing:border-box;border:0;border-radius:14px;text-align:left;\n background:#22302e;color:#f5f8f7;margin:5px 0;white-space:normal\n}\nhtml body :is(.abl-drive-view,.abl-persoenlich) .abl-o :is(b,small){overflow-wrap:anywhere;white-space:normal}\nhtml body :is(.abl-drive-view,.abl-persoenlich) .abl-o small{color:#bfd1ca}\n.abl-drive-view input.search{width:100%;box-sizing:border-box;min-height:46px;font-size:16px}\n.abl-drive-view summary{cursor:pointer;min-height:48px;box-sizing:border-box;padding:14px 0;font-weight:650}\n.abl-drive-view .abl-fach{border-bottom:1px solid #34413f}\n.abl-drive-view .abl-fach small,.abl-drive-view .abl-hilfe{color:#c5e1b8}\n.abl-drive-view .abl-hilfe p{line-height:1.5;color:#dce7e2}\n.abl-drive-menu:focus-visible,.abl-drive-view summary:focus-visible{outline:2px solid #c5e1b8;outline-offset:-2px}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.79 · Struktur und Navigation (Audit 11/2026, Teil C)
   1. Ein Name je Ziel: „Planung“ ist der Bereich mit den Reitern Planung, Termine, Aufgaben, Vorstand & Ziele.
      Termine heißt überall Termine, Aufgaben heißt überall Aufgaben (Leiste, Titel, Heute, Menü).
   2. Ein Bereich, eine Leiste: Scouting zeigt am Handy immer dieselben ersten Reiter, der Rest steckt unter „Mehr“.
      Die Gegneranalyse gehört zur Mannschaft (Spiele) und heißt dort auch so.
   3. „Kasse“ heißt im Menü wie die Seite: Mannschaftskasse.
   4. Gast und Jugend sehen „Vorstand & Ziele“ nicht.
   5. Titel am Handy: kürzer, und wenn es doch eng wird, zweizeilig statt abgeschnitten.
   6. Mehr-Menü: Gruppen mit Überschriften, nur was die Rolle darf, nichts doppelt zur unteren Leiste.
   7. Seitenleiste am Rechner: dieselben Gruppen, kompakter, scrollt in sich, wenn es mehr wird.
   8. Leere Zustände mit einem Satz und einem Knopf (SOMA, Gegner, Vereinsstatistik, Helfer).
   9. „Nur du bist gerade online“ verschwindet ganz.
  10. Mein Konto: Hilfe und Datenschutz als Links, Technik unter „Über die App“ (zugeklappt).
   ===================================================================== */
const N77 = { menu:null };

/* ---------- 1. Benennung ---------- */
SV4_HUB.steuerung.t = 'Planung';
SV_TBL.kalender = ['cal', 'Termine'];
Object.assign(SV_PAGES, {
  planung:['Planung', 'Projekte, To-dos und Beschlüsse aller Bereiche'],
  kalender:['Termine', 'Spiele, Veranstaltungen und Geburtstage'],
  orga:['Aufgaben', 'Checklisten für Heimspiele und Veranstaltungen'],
  vorstand:['Vorstand & Ziele', 'Zuständigkeiten und unsere Ziele bis 2030'],
  // 2. Die Gegneranalyse hängt an Mannschaft → Spiele: Titel und Leiste sagen dasselbe
  gegner:['Mannschaft', 'Gegneranalyse: Formkurve, Spielberichte, gefährliche Spieler, Historie'],
  // 5. kürzer, die Reiter darunter sagen den Rest
  kader:['Kader', (SV_PAGES.kader || [])[1] || 'Wer spielt wann wo, dazu alle Spielergespräche']
});
if(typeof HT_ZIEL !== 'undefined'){ HT_ZIEL.orga[2] = 'Aufgaben'; HT_ZIEL.kasse[2] = 'Mannschaftskasse'; }
if(typeof HT_TEXT !== 'undefined'){ HT_TEXT.orga = 'Checklisten für Heimspiele und Veranstaltungen'; HT_TEXT.kasse = 'Strafen, Beiträge, Kassenstand'; }

/* ---------- 4. Unterreiter nach Rolle ---------- */
{ const _ta = svTabAllowed; svTabAllowed = function(t){
  if(t === 'vorstand' && ['viewer', 'jugend', 'spieler', 'helfer'].includes(svRole())) return false;
  return _ta.apply(this, arguments); }; }

/* ---------- 6. und 7. Mehr-Menü und Seitenleiste ---------- */
// Dieselben Gruppen in beiden. Reihenfolge wie bisher: am Rechner Mannschaften vor Spieltag, im Menü Spieltag vorne.
const N77_GRP = {
  'Übersicht':['home', 'planung', 'kalender'],
  'Mannschaften':['mann1', 'mann2', 'somainakt', 'teams'],
  'Spieltag':['sptag', 'gegner', 'totw', 'plakat'],
  'Kader & Scouting':['kader', 'ejugend', 'scout'],
  'Verein':['verein', 'sponsoring', 'veranstaltungen', 'helfer', 'kasse'],
  'Werkzeuge':['studio', 'export', 'play'],
  'Verwaltung':['admin', 'pruefung']
};
const N77_SEITE = ['Übersicht', 'Mannschaften', 'Spieltag', 'Kader & Scouting', 'Verein', 'Werkzeuge', 'Verwaltung'];
const N77_MENUE = ['Übersicht', 'Spieltag', 'Mannschaften', 'Kader & Scouting', 'Verein', 'Werkzeuge', 'Verwaltung'];
// Namen wie die Seite heißt, die man öffnet
const N77_NAME = { planung:'Planung', kalender:'Termine', gegner:'Gegneranalyse', sptag:'Mein Spieltag', kasse:'Mannschaftskasse' };
const N77_MENUE_NAME = Object.assign({}, N77_NAME, { kasse:'Mannschafts\u00adkasse', gegner:'Gegner\u00adanalyse', plakat:'Spieltags\u00adstudio', veranstaltungen:'Veranstal\u00adtungen', admin:'Nutzer & Rollen' });
const N77_ICON = { planung:'check', kalender:'cal' };

function n77Knopf(art, t){
  const b = document.createElement('button'); b.type = 'button';
  if(art === 'seite'){ b.dataset.tab = t; b.dataset.tip = N77_NAME[t] || t; b.innerHTML = `${SVI(N77_ICON[t] || 'grid')}<span>${svEsc(N77_NAME[t] || t)}</span>`; }
  else { b.dataset.sheet = t; b.innerHTML = `${SVI(N77_ICON[t] || 'grid')}${N77_MENUE_NAME[t] || t}`; }
  b.onclick = () => goTab(t); return b;
}
function n77Beschriften(b, name){
  if(b.dataset.tab){ const s = b.querySelector(':scope > span:not(.cnt)'); if(s && s.textContent !== name) s.textContent = name; b.dataset.tip = name; return; }
  const t = [...b.childNodes].filter(n => n.nodeType === 3); const soll = name.replace(/\u00ad/g, '');
  if(t.map(n => n.textContent).join('').replace(/\u00ad/g, '').trim() === soll) return;
  t.forEach(n => n.remove()); b.appendChild(document.createTextNode(name));
}
function n77Icon(b, t){ if(!N77_ICON[t] || b.dataset.n77ic) return; const s = b.querySelector('svg'); if(s){ const x = document.createElement('span'); x.innerHTML = SVI(N77_ICON[t]); const neu = x.firstElementChild; if(neu){ neu.setAttribute('aria-hidden', 'true'); s.replaceWith(neu); } } b.dataset.n77ic = '1'; }

function n77Seite(){
  const nav = document.querySelector('.side .snav'); if(!nav) return;
  const akt = nav.scrollTop;
  const B = {}; nav.querySelectorAll(':scope > button[data-tab]').forEach(b => { B[b.dataset.tab] = b; });
  if(!B.planung) B.planung = n77Knopf('seite', 'planung');
  const app = [...nav.querySelectorAll(':scope > .sp-nav')];
  const frag = document.createDocumentFragment();
  N77_SEITE.forEach(g => {
    const h = document.createElement('div'); h.className = 'sgrp n77-g' + (g === 'Verwaltung' ? ' adm-only' : ''); h.textContent = g; h.dataset.n77g = g; frag.appendChild(h);
    N77_GRP[g].forEach(t => { const b = B[t]; if(!b) return; if(N77_NAME[t]) n77Beschriften(b, N77_NAME[t]); n77Icon(b, t); frag.appendChild(b); delete B[t]; });
  });
  // Was noch übrig ist (neue Bereiche aus späteren Versionen) bleibt erreichbar
  Object.values(B).forEach(b => frag.appendChild(b));
  if(app.length){ const h = document.createElement('div'); h.className = 'sgrp n77-g'; h.textContent = 'App'; h.dataset.n77g = 'App'; frag.appendChild(h); app.forEach(b => frag.appendChild(b)); }
  [...nav.children].forEach(c => { if(c.classList.contains('sgrp')) c.remove(); });
  nav.appendChild(frag); nav.dataset.n77 = '1'; nav.scrollTop = akt;
  n77Koepfe();
}
function n77Menue(){
  const sh = document.getElementById('moreSheet'); if(!sh) return;
  const B = {}; sh.querySelectorAll('.sgrid [data-sheet]').forEach(b => { B[b.dataset.sheet] = b; });
  (N77.uebrig || []).forEach(b => { if(!B[b.dataset.sheet]) B[b.dataset.sheet] = b; }); N77.uebrig = null;
  if(!B.planung) B.planung = n77Knopf('menue', 'planung');
  const me = sh.querySelector('.meline'), app = [...sh.querySelectorAll(':scope > .sp-sheet')];
  sh.querySelectorAll(':scope > h4, :scope > .sgrid').forEach(x => x.remove());
  N77_MENUE.forEach(g => {
    const h = document.createElement('h4'); h.textContent = g; h.dataset.n77g = g; if(g === 'Verwaltung') h.className = 'adm-only';
    const d = document.createElement('div'); d.className = 'sgrid' + (g === 'Verwaltung' ? ' adm-only' : '');
    N77_GRP[g].forEach(t => { const b = B[t]; if(!b) return; if(N77_MENUE_NAME[t]) n77Beschriften(b, N77_MENUE_NAME[t]); n77Icon(b, t); d.appendChild(b); delete B[t]; });
    sh.insertBefore(h, me); sh.insertBefore(d, me);
  });
  // Knöpfe, die (noch) in keiner Gruppe stehen: in die letzte Gruppe, die alle sehen. Vorher lief das hier auf einen Fehler,
  // und der Knopf war danach ganz aus dem Menü verschwunden (so die Förderzentrale am Handy, 0.99.36 bis 0.99.41). Beim
  // nächsten Ordnen kommt er in seine Gruppe, sobald er in N77_GRP steht.
  const rest = Object.values(B); if(rest.length){ const d = [...sh.querySelectorAll(':scope > .sgrid:not(.adm-only)')].pop(); if(d) rest.forEach(b => d.appendChild(b)); else N77.uebrig = rest; }
  // „Was ist neu“ und „Idee oder Fehler melden“ unter die Bereiche
  app.forEach(x => sh.insertBefore(x, me));
  sh.dataset.n77 = '1';
  n77Koepfe();
}
// Was die untere Leiste schon zeigt, steht nicht noch einmal im Mehr-Menü
function n77Leiste(){ return [...document.querySelectorAll('#tabbar .ti')].filter(b => b.style.display !== 'none').map(b => b.dataset.tab); }
function n77Koepfe(){
  try{
    const L = n77Leiste(), handy = innerWidth <= 760;
    let zurueck = false;
    document.querySelectorAll('.sgrid [data-sheet]').forEach(b => {
      const t = b.dataset.sheet, doppelt = handy && L.includes(t);
      if(doppelt){ if(b.style.display !== 'none'){ b.style.display = 'none'; b.dataset.n77l = '1'; } }
      else if(b.dataset.n77l){ delete b.dataset.n77l; b.style.display = ''; zurueck = true; }
    });
    // Wieder freigegeben: die Rechte entscheidet sv4NavVis (ruft danach wieder hierher)
    if(zurueck && !N77.nv){ N77.nv = 1; try{ sv4NavVis(); }finally{ N77.nv = 0; } return; }
    const sicht = b => b.style.display !== 'none' && !(b.classList.contains('adm-only') && !canManage());
    document.querySelectorAll('.snav .sgrp').forEach(h => { let n = h.nextElementSibling, any = false;
      while(n && !n.classList.contains('sgrp')){ if(sicht(n)) any = true; n = n.nextElementSibling; }
      h.style.display = any && !(h.classList.contains('adm-only') && !canManage()) ? '' : 'none'; });
    document.querySelectorAll('#moreSheet > h4').forEach(h => { const g = h.nextElementSibling; const any = !!g && [...g.children].some(sicht) && !(h.classList.contains('adm-only') && !canManage());
      h.style.display = any ? '' : 'none'; if(g) g.style.display = any ? '' : 'none'; });
  }catch(e){ console.warn('Navigation 0.79', e); }
}
function n77Ordnen(){ try{ n77Seite(); n77Menue(); }catch(e){ console.warn('Navigation 0.79', e); } }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', n77Ordnen); else n77Ordnen();
setTimeout(() => n77Ordnen(), 0);   // noch einmal, wenn das ganze Bündel geladen ist: spätere Module tragen ihre Bereiche in N77_GRP nach
{ const _nv = sv4NavVis; sv4NavVis = function(){ const r = _nv.apply(this, arguments); n77Koepfe(); return r; }; }
{ const _os = svOrderSide; svOrderSide = function(){ const r = _os.apply(this, arguments); try{ n77Seite(); }catch(e){} return r; }; }
{ const _bt = svBuildTabbar; svBuildTabbar = function(){ const r = _bt.apply(this, arguments); n77Koepfe(); return r; }; }
{ const _sh = svSheet; svSheet = function(open){ if(open){ try{ n77Menue(); }catch(e){} } return _sh.apply(this, arguments); }; }
if(typeof spEntries === 'function'){ const _se = spEntries; spEntries = function(){ const r = _se.apply(this, arguments); try{ n77Ordnen(); }catch(e){} return r; }; }
if(typeof rmEinstiege === 'function'){ const _re = rmEinstiege; rmEinstiege = function(){ const r = _re.apply(this, arguments); try{ n77Ordnen(); }catch(e){} return r; }; }
addEventListener('resize', () => { clearTimeout(N77.rs); N77.rs = setTimeout(n77Koepfe, 200); }, { passive:true });

/* ---------- Aktiver Eintrag und Titel ---------- */
function n77Aktiv(){
  const cur = svCurTab(), nav = document.querySelector('.side .snav'); if(!nav) return;
  if(!['planung', 'kalender', 'orga', 'vorstand'].includes(cur)) return;
  const pl = nav.querySelector('button[data-tab="planung"]'), plSicht = pl && pl.style.display !== 'none';
  const ziel = cur === 'kalender' || !plSicht ? nav.querySelector('button[data-tab="kalender"]') : pl;
  if(!ziel) return; nav.querySelectorAll('button[data-tab]').forEach(b => b.classList.toggle('active', b === ziel));
  document.querySelectorAll('.sgrid [data-sheet]').forEach(b => b.classList.toggle('active', b.dataset.sheet === ziel.dataset.tab));
}
function n77Titel(){
  const h = document.getElementById('pgTitle'); if(!h) return;
  h.classList.remove('n77-lang');
  if(innerWidth <= 760 && h.scrollWidth > h.clientWidth + 1) h.classList.add('n77-lang');
}
{ const _gt = goTab; goTab = function(){ const r = _gt.apply(this, arguments);
  try{ n77Aktiv(); n77Titel(); n77Koepfe(); setTimeout(() => { try{ n77Aktiv(); n77Titel(); }catch(e){} }, 80); }catch(e){}
  return r; }; }

/* ---------- 2. Eine Leiste: Scouting am Handy mit „Mehr“ statt wechselndem Ausschnitt ---------- */
const N77_UEBERLAUF = ['scouting'];
function n77Name(b){ const x = b.cloneNode(true); x.querySelectorAll('.cnt').forEach(c => c.remove()); return x.textContent.trim(); }
function n77MenueZu(){ if(N77.menu){ N77.menu.remove(); N77.menu = null; } const m = document.querySelector('#hubbar .n77-hm'); if(m) m.setAttribute('aria-expanded', 'false'); }
function n77Ueberlauf(tab){
  const bar = document.getElementById('hubbar'), inn = bar && bar.querySelector('.hub-in'); if(!inn || bar.hidden) return;
  const hk = SV4_OF[tab]; if(!N77_UEBERLAUF.includes(hk)) return;
  const K = [...inn.querySelectorAll(':scope > button[data-hub]')]; if(K.length < 4) return;
  // Handy: Leiste breiter als der Bildschirm. Rechner: Leiste bricht in eine zweite Reihe um.
  if(innerWidth <= 760){ const c = getComputedStyle(inn), g = parseFloat(c.columnGap) || 0;
    if(K.reduce((a, b) => a + b.offsetWidth + g, 0) + (parseFloat(c.paddingLeft) || 0) + (parseFloat(c.paddingRight) || 0) <= inn.clientWidth + 1) return; }
  else if(new Set(K.map(b => b.offsetTop)).size < 2) return;
  const cs = getComputedStyle(inn), gap = parseFloat(cs.columnGap) || 0, pr = parseFloat(cs.paddingRight) || 0;
  const platz = inn.clientWidth - (parseFloat(cs.paddingLeft) || 0) - pr - 2, w = K.map(b => b.offsetWidth + gap);
  const mehrW = t => { const p = document.createElement('button'); p.className = 'n77-hm'; p.style.visibility = 'hidden'; p.innerHTML = `<span>${svEsc(t)}</span>` + SVI('chev'); inn.appendChild(p); const x = p.offsetWidth + gap; p.remove(); return x; };
  // Platz für den längsten Namen freihalten: so bleiben die vorderen Reiter gleich, egal welcher offen ist
  const reserve = Math.max(mehrW('Mehr'), ...K.map(b => mehrW(n77Name(b))));
  let s = reserve, n = 0; for(const x of w){ if(s + x > platz) break; s += x; n++; }
  n = Math.max(1, n);
  const aktiv = K.findIndex(b => b.classList.contains('on')), on = aktiv >= n;
  const label = on ? n77Name(K[aktiv]) : 'Mehr';
  K.slice(n).forEach(b => { b.hidden = true; b.classList.add('n77-weg'); });
  if(on) K[aktiv].classList.remove('on');
  const m = document.createElement('button'); m.type = 'button'; m.className = 'n77-hm' + (on ? ' on' : ''); m.setAttribute('aria-haspopup', 'menu'); m.setAttribute('aria-expanded', 'false');
  m.setAttribute('aria-label', on ? label + ', weitere Reiter' : 'Weitere Reiter'); m.innerHTML = `<span>${svEsc(label)}</span>${SVI('chev')}`;
  const ind = inn.querySelector('.hub-ind'); inn.insertBefore(m, ind || null);
  inn.classList.add('n77-fest'); inn.scrollLeft = 0;
  if(ind){ const ziel = on ? m : inn.querySelector(':scope > button.on'); if(ziel){ ind.style.transition = 'none'; ind.style.width = Math.max(12, ziel.offsetWidth - 20) + 'px'; ind.style.transform = `translateX(${ziel.offsetLeft + 10}px)`; } }
  m.onclick = e => { e.stopPropagation(); if(N77.menu){ n77MenueZu(); return; }
    const r = m.getBoundingClientRect(), M = document.createElement('div'); M.className = 'n77-menu'; M.setAttribute('role', 'menu'); M.setAttribute('aria-label', 'Weitere Reiter');
    M.innerHTML = K.filter(b => b.hidden).map(b => `<button type="button" role="menuitem" data-n77hub="${svEsc(b.dataset.hub)}"${b === K[aktiv] ? ' aria-current="page" class="on"' : ''}>${svEsc(n77Name(b))}</button>`).join('');
    M.style.top = Math.round(r.bottom + 6) + 'px'; M.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
    document.body.appendChild(M); N77.menu = M; m.setAttribute('aria-expanded', 'true');
    M.querySelectorAll('[data-n77hub]').forEach(x => x.onclick = () => { n77MenueZu(); sv4Go(x.dataset.n77hub); });
    const f = M.querySelector('.on') || M.querySelector('button'); if(f) try{ f.focus({ preventScroll:true }); }catch(x){} };
}
document.addEventListener('pointerdown', e => { if(N77.menu && !N77.menu.contains(e.target) && !e.target.closest('.n77-hm')) n77MenueZu(); }, true);
document.addEventListener('keydown', e => { if(e.key === 'Escape' && N77.menu){ const m = document.querySelector('#hubbar .n77-hm'); n77MenueZu(); if(m) m.focus(); } });
addEventListener('scroll', () => { if(N77.menu) n77MenueZu(); }, { passive:true });
{ const _hb = sv4HubBar; sv4HubBar = function(tab){ n77MenueZu(); const r = _hb.apply(this, arguments); try{ n77Ueberlauf(tab); }catch(e){ console.warn('Reiter 0.79', e); } return r; }; }

/* ---------- 8. Leere Zustände: ein Satz und ein Knopf ---------- */
function n77Leer(titel, satz, knopf, fn){
  const d = document.createElement('div'); d.className = 'n77-leer';
  d.innerHTML = `<b>${svEsc(titel)}</b><p>${svEsc(satz)}</p><button type="button" class="btn ghost sm">${svEsc(knopf)}</button>`;
  d.querySelector('button').onclick = fn; return d;
}
if(typeof mn31Render === 'function'){ const _r = mn31Render; mn31Render = function(){ const r = _r.apply(this, arguments);
  try{ const P = document.getElementById('panel-somainakt'), E = P && P.querySelector('.mn31-l > .empty'); if(!E) return r;
    const G = mn31Gruppen(), v = MN31.view;
    let x;
    if(MN31.q) x = n77Leer('Niemand passt zu „' + MN31.q + '“.', 'Prüf die Schreibweise oder such nach dem Nachnamen.', 'Suche leeren', () => { MN31.q = ''; mn31Render(); });
    else {
      const T = { soma:['Niemand in der SOMA.', 'Wer in seiner Mannschaft die Stammmannschaft SOMA bekommt, steht hier.'],
        inakt:['Niemand ist gerade inaktiv mit Pass.', 'Wer pausiert, aber den Pass behält, bekommt in seiner Mannschaft „Inaktiv mit Pass“ und steht dann hier.'],
        ohne:['Alle eigenen Spieler sind zugeordnet.', 'Neue Spieler ordnest du hier oder in der Spielerliste ihrer Mannschaft zu.'] }[v] || ['Niemand in dieser Gruppe.', 'Spieler ordnest du in der Spielerliste ihrer Mannschaft zu.'];
      x = v !== 'ohne' && G.ohne.length ? n77Leer(T[0], T[1], G.ohne.length + ' ohne Mannschaft zuordnen', () => { MN31.view = 'ohne'; mn31Render(); })
        : n77Leer(T[0], T[1], 'Zur 1. Mannschaft', () => goTab('mann1'));
    }
    E.replaceWith(x); }catch(e){}
  return r; }; }
if(typeof spRender === 'function'){ const _r = spRender; spRender = async function(){ const r = await _r.apply(this, arguments);
  try{ const P = document.getElementById('panel-gegner'), E = P && [...P.querySelectorAll('.card > .empty')].find(x => /Noch kein Spielplan/.test(x.textContent)); if(!E) return r;
    const zuSpielen = typeof canTraining === 'function' && canTraining();
    E.replaceWith(n77Leer('Noch kein Spielplan da.', 'Er kommt mit dem nächsten Daten-Update, sonntags spät sowie montags und donnerstags früh.',
      zuSpielen ? 'Zu den Spielen der Mannschaft' : 'Zu den Terminen', () => zuSpielen ? sv4Go('training:games') : goTab('kalender'))); }catch(e){}
  return r; }; }
if(typeof vrViewAllTime === 'function'){ const _r = vrViewAllTime; vrViewAllTime = function(B){ const r = _r.apply(this, arguments);
  try{ const E = B && [...B.querySelectorAll('.card > .empty')].find(x => /noch nicht eingelesen/.test(x.textContent)); if(!E) return r;
    const [k, fn] = canManage() && svTabAllowed('quellen') ? ['Datenquellen ansehen', () => goTab('quellen')]
      : svTabAllowed('scout') ? ['Spieler der Region ansehen', () => goTab('scout')] : ['Zu den Terminen', () => goTab('kalender')];
    E.replaceWith(n77Leer('Die Vereinsstatistik ist noch nicht eingelesen.', 'Sie kommt automatisch mit dem nächsten Daten-Update von der Vereinsseite.', k, fn)); }catch(e){}
  return r; }; }
if(typeof hfUebersicht === 'function'){ const _r = hfUebersicht; hfUebersicht = function(P){ const r = _r.apply(this, arguments);
  try{ if((HP.d && HP.d.helfer || []).length) return r; const H = P.querySelector('.hf'), Z = P.querySelector('.hf-zahlen'); if(!H || H.querySelector('.n77-leer')) return r;
    if(Z) Z.hidden = true;
    H.prepend(n77Leer('Noch keine Helfer eingetragen.', 'Teil den Anmeldelink, dann tragen sich Helfer selbst ein und kreuzen an, wo sie mitmachen.', 'Anmeldelink kopieren', () => { const l = P.querySelector('#hfLink'); if(l) l.click(); })); }catch(e){}
  return r; }; }

/* ---------- 9. Anwesenheit nur, wenn noch jemand da ist ---------- */
{ const _or = svOnlineRender; svOnlineRender = function(){ const r = _or.apply(this, arguments);
  try{ document.querySelectorAll('#svOnline,#svOnline2,.online-chip').forEach(el => { if(el.classList.contains('allein')){ el.innerHTML = ''; el.setAttribute('aria-hidden', 'true'); } else el.removeAttribute('aria-hidden'); }); }catch(e){}
  return r; }; }
try{ svOnlineRender(); }catch(e){}

/* ---------- 10. Mein Konto: Hilfe, Datenschutz, Über die App ---------- */
{ const _acc = svAccount; svAccount = function(){ const r = _acc.apply(this, arguments);
  try{ const M = document.getElementById('modal'); if(!M || M.querySelector('#n77Ueber')) return r;
    const tech = [...M.querySelectorAll('.note')].filter(n => /Datenstand|Live-Verbindung/.test(n.textContent) && !n.closest('#n77Ueber'));
    const s = document.createElement('div'); s.className = 'editsec n77-hilfe'; s.id = 'n77Ueber';
    s.innerHTML = `<h4>Hilfe und Rechtliches</h4>
      <div class="n77-links"><a class="btn ghost sm" href="hilfe.html" target="_blank" rel="noopener">${SVI('book')} Hilfe</a><a class="btn ghost sm" href="datenschutz.html" target="_blank" rel="noopener">${SVI('shield')} Datenschutzhinweise</a></div>
      <details class="n77-tech"><summary>Über die App</summary><div class="n77-tech-in"></div></details>`;
    const inn = s.querySelector('.n77-tech-in'); tech.forEach(n => inn.appendChild(n));
    const weg = M.querySelector('#svnLoeschSek'); if(weg) M.insertBefore(s, weg); else M.appendChild(s);
  }catch(e){ console.warn('Konto 0.79', e); }
  return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm77css'; s.textContent="/* Beta 0.79 · Struktur und Navigation */\n\n/* 7. Seitenleiste am Rechner: kompakter, Gruppen wie im Menü, scrollt in sich */\n@media (min-width:1181px){\n  .side .brand{padding:2px 8px 12px;}\n  .side .brand img{width:36px;height:36px;border-radius:11px;}\n  .side .snav{gap:1px;}\n  .side .snav .sgrp{padding:10px 12px 3px;font-size:11px;line-height:1.2;}\n  .side .snav .sgrp:first-child{padding-top:2px;}\n  .side .snav button[data-tab],.side .snav .sp-nav{min-height:0;height:30px;padding:0 10px;gap:10px;font-size:13.5px;border-radius:9px;}\n  .side .snav button svg{width:17px;height:17px;}\n  .side .snav button.active:before{top:7px;bottom:7px;}\n  .side .snav .sp-nav .sp-nic{font-size:13px;}\n}\n\n/* 6. Mehr-Menü: Gruppen, lange Namen dürfen umbrechen */\n#moreSheet .sgrid button{hyphens:manual;-webkit-hyphens:manual;text-align:center;line-height:1.2;}\n#moreSheet > .sp-sheet{margin-top:12px;}\n#moreSheet > .sp-sheet + .sp-sheet{margin-top:8px;}\n\n/* 5. Titel am Handy: lieber zwei Zeilen als abgeschnitten */\n@media (max-width:760px){\n  #pgTitle.n77-lang{white-space:normal!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:clip;font-size:17px!important;line-height:1.15;}\n}\n\n/* 2. Scouting am Handy: feste Reiter, der Rest unter „Mehr“ */\n.hub-in.n77-fest{overflow-x:hidden;flex-wrap:nowrap!important;justify-content:flex-start!important;}\n@media (min-width:761px){ .hub-in > button{padding-left:11px;padding-right:11px;} }\n.hub-in > button[hidden]{display:none!important;}\n.hub-in .n77-hm{font:inherit;font-size:13px;font-weight:700;color:var(--ink3);background:none;border:0;padding:11px 8px 10px 11px;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:4px;margin-left:auto;}\n.hub-in .n77-hm svg{width:14px;height:14px;transform:rotate(90deg);opacity:.8;}\n.hub-in .n77-hm[aria-expanded=\"true\"] svg{transform:rotate(-90deg);}\n.hub-in .n77-hm.on{color:var(--ink);}\n.hub-in .n77-hm:focus-visible{outline:2px solid var(--brand2);outline-offset:-2px;border-radius:8px;}\n.n77-menu{position:fixed;z-index:120;min-width:190px;max-width:calc(100vw - 16px);padding:6px;border-radius:14px;border:1px solid var(--line);background:var(--card,#141a28);box-shadow:0 12px 32px -8px rgba(0,0,0,.45);display:flex;flex-direction:column;}\n.n77-menu button{font:inherit;font-size:15px;font-weight:600;text-align:left;color:var(--ink);background:none;border:0;border-radius:10px;min-height:44px;padding:0 12px;cursor:pointer;}\n.n77-menu button:hover,.n77-menu button:focus-visible{background:rgba(148,163,196,.12);outline:none;}\n.n77-menu button.on{color:var(--brand2);}\nhtml[data-theme=\"hell\"] .n77-menu{background:#fffdf9;box-shadow:0 12px 32px -10px rgba(30,36,52,.25);}\nhtml[data-theme=\"hell\"] .n77-menu button.on{color:var(--brand);}\n\n/* 8. Leere Zustände */\n.n77-leer{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:18px 16px;border:1px dashed var(--line);border-radius:14px;margin:6px 0;}\n.n77-leer b{font-size:15px;font-weight:650;color:var(--ink);}\n.n77-leer p{margin:0;font-size:14px;line-height:1.45;color:var(--ink2);max-width:60ch;}\n.n77-leer .btn{margin-top:6px;min-height:44px;}\n\n/* 10. Mein Konto: Hilfe und Über die App */\n.n77-links{display:flex;flex-wrap:wrap;gap:8px;}\n.n77-links .btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;text-decoration:none;}\n.n77-links .btn svg{width:16px;height:16px;}\n.n77-tech{margin-top:12px;border-top:1px solid var(--line2);padding-top:8px;}\n.n77-tech>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:14px;font-weight:600;color:var(--ink2);}\n.n77-tech>summary:focus-visible{outline:2px solid var(--brand2);outline-offset:2px;border-radius:6px;}\n.n77-tech .note{margin:4px 0;}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.80/0.81 · Logo-Werkstatt (gemeinsam für Trikot- und Bandencreator)
   Ein Partnerlogo (PNG, JPG, SVG, Data-URL) wird im Browser analysiert und aufbereitet:
   - Hintergrund weg: weiße oder einfarbige Flächen am Rand werden durchsichtig (Flutfüllung vom Rand aus)
   - Zuschnitt auf das Logo (ohne leeren Rand)
   - Originalfarben: die wichtigsten Farben mit Anteil, hell oder dunkel, empfohlene Variante je Untergrund
   - Varianten: original, weiss, schwarz, farbe (beliebige Einfarbigkeit, z. B. Vereinsblau)
     Bei weiss/schwarz werden helle Innenflächen (z. B. weiße Schrift im farbigen Kasten) ausgespart, damit Details bleiben.
   Alles passiert auf dem Gerät, nichts verlässt den Browser.
   ===================================================================== */
const LOGO = (() => {
  const cache = new Map();
  function laden(src){
    if(cache.has(src)) return cache.get(src);
    const p = new Promise((ok, nein) => { const i = new Image(); i.decoding = 'async';
      if(!/^data:|^blob:/.test(src)) i.crossOrigin = 'anonymous';
      i.onload = () => ok(i); i.onerror = () => nein(new Error('Logo lässt sich nicht laden')); i.src = src; });
    cache.set(src, p); p.catch(() => cache.delete(src)); return p;
  }
  function leinwand(w, h){ const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
  function hex(r, g, b){ return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join(''); }
  function lum(r, g, b){ const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
  // Bild in eine Arbeitsfläche (höchstens 1200 px lange Seite, SVG ohne Maß bekommt 800 px)
  function raster(img, max = 1200){
    let w = img.naturalWidth || img.width || 800, h = img.naturalHeight || img.height || 400;
    const s = Math.min(1, max / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s);
    const c = leinwand(w, h), x = c.getContext('2d', { willReadFrequently:true }); x.drawImage(img, 0, 0, w, h); return c;
  }
  // Hintergrund vom Rand her entfernen, wenn der Rand einfarbig ist (weiß, hellgrau oder eine Flächenfarbe)
  function freistellen(c, tol = 38){
    const x = c.getContext('2d', { willReadFrequently:true }), { width:w, height:h } = c, d = x.getImageData(0, 0, w, h), p = d.data;
    let rand = []; for(let i = 0; i < w; i++) rand.push(i, (h - 1) * w + i);
    for(let j = 1; j < h - 1; j++) rand.push(j * w, j * w + w - 1);
    // Alpha wird über die ganze Fläche geprüft, nicht nur an den Bildkanten.
    // Kleine Außenstreifen oder abgerundete Ecken einer sonst geschlossenen
    // Bildfläche sind noch kein freigestelltes Logo. Transparente Pixel zählen
    // bei der folgenden Farberkennung nie als schwarzer Hintergrund.
    let sichtbar = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for(let k = 0; k < w * h; k++){ if(p[k * 4 + 3] < 20) continue; sichtbar++;
      const xx = k % w, yy = (k / w) | 0; x0 = Math.min(x0, xx); y0 = Math.min(y0, yy); x1 = Math.max(x1, xx); y1 = Math.max(y1, yy); }
    const alpha = sichtbar < w * h;
    if(alpha){
      if(!sichtbar || sichtbar / ((x1 - x0 + 1) * (y1 - y0 + 1)) < .9) return { c, entfernt:false };
      rand = rand.filter(k => p[k * 4 + 3] >= 20);
      if(!rand.length) return { c, entfernt:false };
    }
    // häufigste Randfarbe
    const zaehl = new Map();
    rand.forEach(k => { const q = ((p[k * 4] >> 4) << 8) | ((p[k * 4 + 1] >> 4) << 4) | (p[k * 4 + 2] >> 4); zaehl.set(q, (zaehl.get(q) || 0) + 1); });
    let best = 0, bq = 0; zaehl.forEach((v, q) => { if(v > best){ best = v; bq = q; } });
    if(best / rand.length < .55) return { c, entfernt:false };
    let br = 0, bg = 0, bb = 0, bn = 0; rand.forEach(k => { const q = ((p[k * 4] >> 4) << 8) | ((p[k * 4 + 1] >> 4) << 4) | (p[k * 4 + 2] >> 4); if(q === bq){ br += p[k * 4]; bg += p[k * 4 + 1]; bb += p[k * 4 + 2]; bn++; } });
    br /= bn; bg /= bn; bb /= bn;
    const nah = k => p[k * 4 + 3] >= 20 && Math.abs(p[k * 4] - br) + Math.abs(p[k * 4 + 1] - bg) + Math.abs(p[k * 4 + 2] - bb) < tol * 1.6;
    // Eine einfarbige sichtbare Fläche mit Alpha-Rand kann selbst die Marke sein.
    if(alpha){ let anders = false; for(let k = 0; k < w * h; k++) if(p[k * 4 + 3] >= 20 && !nah(k)){ anders = true; break; }
      if(!anders) return { c, entfernt:false }; }
    const weg = new Uint8Array(w * h), st = []; rand.forEach(k => { if(nah(k)){ weg[k] = 1; st.push(k); } });
    while(st.length){ const k = st.pop(), xx = k % w, yy = (k / w) | 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = xx + dx, ny = yy + dy; if(nx < 0 || ny < 0 || nx >= w || ny >= h) return; const n = ny * w + nx; if(!weg[n] && nah(n)){ weg[n] = 1; st.push(n); } }); }
    // weiche Kante: Pixel neben dem Hintergrund halb durchsichtig
    for(let k = 0; k < w * h; k++){ if(weg[k]){ p[k * 4 + 3] = 0; continue; }
      const xx = k % w, yy = (k / w) | 0; let n = 0; if(xx > 0 && weg[k - 1]) n++; if(xx < w - 1 && weg[k + 1]) n++; if(yy > 0 && weg[k - w]) n++; if(yy < h - 1 && weg[k + w]) n++;
      if(n) p[k * 4 + 3] = Math.min(p[k * 4 + 3], 255 - n * 45); }
    x.putImageData(d, 0, 0); return { c, entfernt:true, hintergrund:hex(br | 0, bg | 0, bb | 0) };
  }
  function zuschneiden(c, pad = .03){
    const x = c.getContext('2d', { willReadFrequently:true }), { width:w, height:h } = c, p = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for(let y = 0; y < h; y++) for(let i = 0; i < w; i++){ if(p[(y * w + i) * 4 + 3] > 24){ if(i < x0) x0 = i; if(i > x1) x1 = i; if(y < y0) y0 = y; if(y > y1) y1 = y; } }
    if(x1 < 0) return c;
    const m = Math.round(Math.max(x1 - x0, y1 - y0) * pad); x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const n = leinwand(x1 - x0 + 1, y1 - y0 + 1); n.getContext('2d').drawImage(c, x0, y0, n.width, n.height, 0, 0, n.width, n.height); return n;
  }
  // Farben zählen (grob in 4-Bit je Kanal), nur sichtbare Pixel
  function farben(c){
    const p = c.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, c.width, c.height).data, m = new Map(); let n = 0;
    const schritt = Math.max(1, Math.floor(c.width * c.height / 60000));
    for(let k = 0; k < p.length / 4; k += schritt){ if(p[k * 4 + 3] < 128) continue; n++;
      const q = ((p[k * 4] >> 4) << 8) | ((p[k * 4 + 1] >> 4) << 4) | (p[k * 4 + 2] >> 4); const e = m.get(q) || { n:0, r:0, g:0, b:0 }; e.n++; e.r += p[k * 4]; e.g += p[k * 4 + 1]; e.b += p[k * 4 + 2]; m.set(q, e); }
    let L = [...m.values()].map(e => ({ r:e.r / e.n | 0, g:e.g / e.n | 0, b:e.b / e.n | 0, n:e.n }));
    // ähnliche Farben zusammenfassen
    const zus = []; L.sort((a, b) => b.n - a.n).forEach(f => { const z = zus.find(g => Math.abs(g.r - f.r) + Math.abs(g.g - f.g) + Math.abs(g.b - f.b) < 60); if(z){ z.n += f.n; } else zus.push({ ...f }); });
    return zus.filter(f => f.n / Math.max(1, n) > .015).slice(0, 6).map(f => ({ hex:hex(f.r, f.g, f.b), anteil:Math.round(f.n / Math.max(1, n) * 100), hell:lum(f.r, f.g, f.b) > .55 }));
  }
  // Einfarbig (0.81): Abstand zu Weiß als weiche Deckung. Farbiges und Dunkles wird voll, Weißes im Logo fällt weg (bleibt als Aussparung),
  // Kanten bleiben glatt. Ist das Logo selbst überwiegend hell (weiße Schrift), wird alles Sichtbare eingefärbt.
  const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // linear (0.99.236, für die Druckkontur): dieselbe Grenze wie unten (halbe Deckung bei 0,26 Abstand zu Weiß), aber als gerade Rampe.
  // Die steile Kurve macht Kanten in der Vorschau satt, beim Großrechnen entstehen daraus aber Treppen. Mit der Rampe bleibt die
  // Kante zwischen den Pixeln erhalten, die Kontur wird glatt.
  function einfarbig(c, farbe, hintergrund, linear){
    const n = leinwand(c.width, c.height), x = n.getContext('2d', { willReadFrequently:true }); x.drawImage(c, 0, 0);
    const d = x.getImageData(0, 0, n.width, n.height), p = d.data;
    let hell = 0, dunkel = 0; for(let k = 0; k < p.length; k += 4){ if(p[k + 3] < 128) continue; if(lum(p[k], p[k + 1], p[k + 2]) > .78) hell++; else dunkel++; }
    const nurHell = hell / Math.max(1, hell + dunkel) >= .6;
    const [r, g, b] = [1, 3, 5].map(i => parseInt(farbe.slice(i, i + 2), 16));
    const bg = /^#[0-9a-f]{6}$/i.test(hintergrund || '') ? [1, 3, 5].map(i => parseInt(hintergrund.slice(i, i + 2), 16)) : null;
    for(let k = 0; k < p.length; k += 4){ const a = p[k + 3] / 255; if(!a){ continue; }
      let deck = a;
      if(!nurHell){ const m = Math.min(p[k], p[k + 1], p[k + 2]) / 255 * a + (1 - a); deck = linear ? Math.max(0, Math.min(1, (1 - m) / .52)) : sst(.1, .42, 1 - m); }
      // Ein dunkler Bildhintergrund kann auch in geschlossenen Buchstaben oder einem Fenster liegen.
      // Nur die beim Freistellen erkannte Farbe aussparen, nicht pauschal alle dunklen Markenteile.
      if(bg){ const ab = Math.abs(p[k] - bg[0]) + Math.abs(p[k + 1] - bg[1]) + Math.abs(p[k + 2] - bg[2]); deck *= linear ? Math.max(0, Math.min(1, (ab - 16) / 48)) : sst(16, 64, ab); }
      p[k] = r; p[k + 1] = g; p[k + 2] = b; p[k + 3] = Math.round(deck * 255); }
    x.putImageData(d, 0, 0); return n;
  }
  // Mitgelieferte Logos (kit/logos/name.png) haben eine von Hand geprüfte weiße Fassung unter kit/logos/weiss/name.png
  function weissDatei(src){ const m = /^(.*?)(kit\/logos\/)([a-z0-9-]+)\.png(\?.*)?$/.exec(String(src || '')); return m ? m[1] + m[2] + 'weiss/' + m[3] + '.png' : null; }
  const merk = new Map();
  function sichtbar(c){ const p = c.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, c.width, c.height).data;
    for(let i = 3; i < p.length; i += 4) if(p[i] > 24) return true; return false; }
  // Aufbereiten: freistellen, zuschneiden, analysieren. Ergebnis wird je Quelle gemerkt.
  async function aufbereiten(src){
    if(merk.has(src)) return merk.get(src);
    const pr = (async () => {
      const img = await laden(src); const r = raster(img);
      if(!sichtbar(r)) throw new Error('Die Logodatei enthält keine sichtbare Grafik. Bitte lade ein anderes Logo hoch.');
      const f = freistellen(r); const c = zuschneiden(f.c);
      if(!sichtbar(c)) throw new Error('Beim Freistellen bleibt keine sichtbare Marke übrig. Bitte nutze ein PNG mit transparentem Hintergrund.');
      const F = farben(c), dunkelAnteil = F.filter(x => !x.hell).reduce((s, x) => s + x.anteil, 0);
      return { quelle:src, c, breite:c.width, hoehe:c.height, seiten:c.width / Math.max(1, c.height), farben:F, hintergrundEntfernt:f.entfernt, hintergrund:f.hintergrund || null,
        hell:dunkelAnteil < 35, empfehlung: dunkelAnteil < 35 ? 'auf dunklem Grund im Original, sonst weiß' : 'auf hellem Grund im Original, auf Farbe weiß' };
    })();
    merk.set(src, pr); pr.catch(() => merk.delete(src)); return pr;
  }
  // Variante als Leinwand: original | weiss | schwarz | farbe:#rrggbb | spur:#rrggbb
  async function variante(src, art = 'original'){
    const a = await aufbereiten(src);
    if(art === 'original') return a.c;
    const k = art + '|' + src; if(merk.has(k)) return merk.get(k);
    const wd = art === 'weiss' && weissDatei(src);
    if(wd){ try{ const w = (await aufbereiten(wd)).c; merk.set(k, w); return w; }catch(e){ /* sonst selbst rechnen */ } }
    const spur = art.startsWith('spur:');   // wie farbe:, aber mit gerader Rampe an den Kanten (Vorlage für die Druckkontur)
    const farbe = art === 'weiss' ? '#ffffff' : art === 'schwarz' ? '#111111' : (art.startsWith('farbe:') ? art.slice(6) : spur ? art.slice(5) : '#ffffff');
    // Weiß ausgesparte Flächen können nach der Umfärbung leer sein. Den Druck dann erneut einpassen,
    // sonst bestimmt die frühere Fläche die Größe und das sichtbare Zeichen wird unnötig klein.
    const c = zuschneiden(einfarbig(a.c, farbe, a.hintergrund, spur));
    if(!sichtbar(c)) throw new Error('Diese Logo-Fassung ist leer. Bitte wähle ein anderes Logo.');
    merk.set(k, c); return c;
  }
  async function alsDataUrl(src, art, max = 1024){
    const c = await variante(src, art); const s = Math.min(1, max / Math.max(c.width, c.height));
    if(s >= 1) return c.toDataURL('image/png'); const n = leinwand(c.width * s, c.height * s); n.getContext('2d').drawImage(c, 0, 0, n.width, n.height); return n.toDataURL('image/png');
  }
  // Datei vom Gerät (input type=file) als Data-URL, höchstens 2 MB
  function dateiLesen(f){ return new Promise((ok, nein) => { if(!f) return nein(new Error('Keine Datei'));
    if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return nein(new Error('Bitte ein Bild (PNG, JPG, WebP oder SVG)'));
    if(f.size > 2 * 1024 * 1024) return nein(new Error('Das Logo ist größer als 2 MB'));
    const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => nein(new Error('Datei lässt sich nicht lesen')); r.readAsDataURL(f); }); }
  return { laden, aufbereiten, variante, alsDataUrl, dateiLesen, lum, hex };
})();

/* Trainingsanzug: dieselbe fotobasierte Ärmelvorlage für jede Firma.
   Originale bleiben erhalten. Das Logo wird schwarz auf den Stoff gesetzt. */
(function(root){
  'use strict';
  const SEITEN={
    aermel_l:{datei:'aermel-links.webp',feld:[[.503,.352],[.737,.370],[.755,.554],[.485,.542]]},
    aermel_r:{datei:'aermel-rechts.webp',feld:[[.257,.370],[.493,.352],[.514,.542],[.238,.554]]}
  };
  const cache=new Map();let zuletzt=null;
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function bild(src){if(cache.has(src))return cache.get(src);const p=new Promise((ok,nein)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>nein(Error('Die Anzugvorschau konnte nicht geladen werden. Bitte versuche es erneut.'));if(!/^data:|^blob:/.test(src))im.crossOrigin='anonymous';im.src=src;});cache.set(src,p);p.catch(()=>cache.delete(src));return p;}
  function feld(seite,w,h){const s=SEITEN[seite];if(!s)throw Error('Bitte einen linken oder rechten Ärmel wählen.');return s.feld.map(([x,y])=>[x*w,y*h]);}
  function punkt(q,u,v){return [(1-v)*((1-u)*q[0][0]+u*q[1][0])+v*((1-u)*q[3][0]+u*q[2][0]),(1-v)*((1-u)*q[0][1]+u*q[1][1])+v*((1-u)*q[3][1]+u*q[2][1])];}
  function aufdruck(x,im,q,seite,variante,trikot){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,w=(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])+Math.hypot(q[2][0]-q[3][0],q[2][1]-q[3][1]))/2,h=(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])+Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]))/2,s=Math.min(w/iw,h/ih),uw=iw*s/w,vh=ih*s/h,u0=(1-uw)/2,v0=(1-vh)/2;
    // Ein durchgehender Aufdruck statt einzeln geglätteter Dreiecke: keine hellen Maschennähte im Logo.
    const r=[[u0,v0],[u0+uw,v0],[u0+uw,v0+vh],[u0,v0+vh]].map(([u,v])=>punkt(q,u,v)),ox=Math.floor(Math.min(...r.map(p=>p[0]))),oy=Math.floor(Math.min(...r.map(p=>p[1]))),W=Math.ceil(Math.max(...r.map(p=>p[0])))-ox,H=Math.ceil(Math.max(...r.map(p=>p[1])))-oy;
    // Vor dem Abtasten verkleinern: dünne Striche bleiben auch bei großen Originaldateien glatt.
    const sw=Math.min(iw,Math.max(1,Math.ceil(W*1.5))),sh=Math.max(1,Math.round(ih*sw/iw));
    const sc=canvas(sw,sh),sx=sc.getContext('2d');
    sx.imageSmoothingQuality='high';sx.drawImage(im,0,0,sw,sh);
    const maske=sx.getImageData(0,0,sw,sh).data;
    const stoff=x.getImageData(ox,oy,W,H),pixel=stoff.data;
    const licht=new Float32Array(W*H);
    for(let i=0;i<licht.length;i++)licht[i]=(pixel[i*4]+2*pixel[i*4+1]+pixel[i*4+2])/4;
    const mittel=licht.reduce((sum,l)=>sum+l,0)/licht.length;
    const A=r[0],B=[r[1][0]-A[0],r[1][1]-A[1]],C=[r[3][0]-A[0],r[3][1]-A[1]],D=[r[2][0]-r[1][0]-r[3][0]+A[0],r[2][1]-r[1][1]-r[3][1]+A[1]];
    const radius=Math.max(2,Math.round(x.canvas.width*.007));
    const hell=(px,py)=>licht[Math.min(H-1,Math.max(0,py))*W+Math.min(W-1,Math.max(0,px))];
    // Falten aus einer verkleinerten Lichtkarte ableiten. Einzelne Maschen dürfen
    // feine Buchstaben nicht verziehen, bleiben aber in der Druckhelligkeit sichtbar.
    let faltenLicht=hell;
    if(trikot){
      const klein=canvas(Math.max(2,Math.ceil(W/radius)),Math.max(2,Math.ceil(H/radius)));
      const k=klein.getContext('2d');k.imageSmoothingQuality='high';
      k.drawImage(x.canvas,ox,oy,W,H,0,0,klein.width,klein.height);
      const farben=k.getImageData(0,0,klein.width,klein.height).data;
      const wert=(a,b)=>{const i=(b*klein.width+a)*4;return (farben[i]+2*farben[i+1]+farben[i+2])/4;};
      faltenLicht=(px,py)=>{
        const u=Math.max(0,Math.min(klein.width-1,(px+.5)*klein.width/W-.5));
        const v=Math.max(0,Math.min(klein.height-1,(py+.5)*klein.height/H-.5));
        const a=Math.floor(u),b=Math.floor(v),a1=Math.min(klein.width-1,a+1),b1=Math.min(klein.height-1,b+1);
        const du=u-a,dv=v-b;
        return (wert(a,b)*(1-du)+wert(a1,b)*du)*(1-dv)+(wert(a,b1)*(1-du)+wert(a1,b1)*du)*dv;
      };
    }
    const aussen=seite==='aermel_r'?-1:1;
    // Projektion eines zylindrischen Ärmels, leicht von vorn gesehen. Die äußere Kante läuft um den Arm.
    const mitte=aussen*.16,halbwinkel=.75*uw;
    const links=Math.sin(mitte-halbwinkel),bogen=Math.sin(mitte+halbwinkel)-links;
    for(let py=0;py<H;py++)for(let px=0;px<W;px++){
      const X=ox+px+.5,Y=oy+py+.5;
      let u=(X-A[0])/B[0],v=(Y-A[1])/C[1];
      for(let i=0;i<5;i++){
        const ex=A[0]+B[0]*u+C[0]*v+D[0]*u*v-X,ey=A[1]+B[1]*u+C[1]*v+D[1]*u*v-Y;
        const du=[B[0]+D[0]*v,B[1]+D[1]*v],dv=[C[0]+D[0]*u,C[1]+D[1]*u],det=du[0]*dv[1]-dv[0]*du[1];
        if(Math.abs(det)<1e-8)break;
        u-=(ex*dv[1]-ey*dv[0])/det;v-=(ey*du[0]-ex*du[1])/det;
      }
      if(u<0||u>1||v<0||v>1)continue;
      const horizontal=(Math.asin(links+u*bogen)-mitte+halbwinkel)/(2*halbwinkel);
      const lx=faltenLicht(px+radius,py)-faltenLicht(px-radius,py),ly=faltenLicht(px,py+radius)-faltenLicht(px,py-radius);
      const kanten=4*u*(1-u), innen=4*v*(1-v);
      u=horizontal+kanten*lx*.00030;
      v+=innen*(.038*kanten+ly*.00040);
      const tx=Math.max(0,Math.min(sw-1,u*sw-.5)),ty=Math.max(0,Math.min(sh-1,v*sh-.5));
      const ix=Math.floor(tx),iy=Math.floor(ty),dx=tx-ix,dy=ty-iy;
      const texel=(xx,yy,c)=>maske[(yy*sw+xx)*4+c];
      const alpha=(xx,yy)=>texel(xx,yy,3)/255;
      const deckung=(alpha(ix,iy)*(1-dx)+alpha(Math.min(ix+1,sw-1),iy)*dx)*(1-dy)
        +(alpha(ix,Math.min(iy+1,sh-1))*(1-dx)+alpha(Math.min(ix+1,sw-1),Math.min(iy+1,sh-1))*dx)*dy;
      // Das schwarze Transfermaterial übernimmt Licht, Schatten und die feine Struktur des Fotos.
      const l=hell(px,py),detail=l-(hell(px-1,py)+hell(px+1,py)+hell(px,py-1)+hell(px,py+1))/4;
      const schwarz=Math.min(55,Math.max(9,12+(l-155)*.29+detail*.8));
      const pos=(py*W+px)*4;
      if(!deckung)continue;
      const gewebelicht=Math.max(.55,Math.min(1.03,.91+(l-mittel)/230+detail/420));
      for(let c=0;c<3;c++){
        let tinte=schwarz;
        if(variante!=='schwarz'){
          const farbe=(xx,yy)=>texel(xx,yy,c)*alpha(xx,yy);
          const x1=Math.min(ix+1,sw-1),y1=Math.min(iy+1,sh-1);
          const wert=((farbe(ix,iy)*(1-dx)+farbe(x1,iy)*dx)*(1-dy)
            +(farbe(ix,y1)*(1-dx)+farbe(x1,y1)*dx)*dy)/deckung;
          tinte=schwarz+(255-schwarz)*(wert/255)*gewebelicht;
        }
        pixel[pos+c]+=deckung*(tinte-pixel[pos+c]);
      }
    }
    x.putImageData(stoff,ox,oy);
  }
  const TRIKOT={
    heim:{datei:'heim.webp',feld:[[.331,.285],[.605,.312],[.591,.642],[.288,.606]]},
    auswaerts:{datei:'auswaerts.webp',feld:[[.324,.265],[.634,.285],[.630,.628],[.277,.617]]}
  };
  function trikotFeld(art,seite,w,h){
    const trikot=TRIKOT[art];
    if(!trikot||!SEITEN[seite])throw Error('Bitte Trikot und Ärmelseite wählen.');
    const q=trikot.feld.map(([u,v])=>[u*w,v*h]);
    return seite==='aermel_l'?[1,0,3,2].map(i=>[w-q[i][0],q[i][1]]):q;
  }
  async function druckbild(o,variante){
    if(o.logo){
      if(typeof LOGO==='undefined')throw Error('Die Logoaufbereitung wird noch geladen. Bitte versuche es erneut.');
      return bild(await LOGO.alsDataUrl(o.logo,variante,1600));
    }
    const c=canvas(1200,280),x=c.getContext('2d'),name=String(o.firma||'Euer Name').trim().slice(0,120);
    x.fillStyle=variante==='schwarz'?'#111':variante.startsWith('farbe:')?variante.slice(6):'#fff';
    x.textAlign='center';x.textBaseline='middle';x.font='700 100px BarlowC,Arial,sans-serif';
    const breite=x.measureText(name).width;
    if(breite>1120)x.font='700 '+Math.floor(100*1120/breite)+'px BarlowC,Arial,sans-serif';
    x.fillText(name,600,140);
    return c;
  }
  async function motiv(o,trikot){
    const seite=o.seite||'aermel_r',seitenDaten=SEITEN[seite];
    if(!seitenDaten)throw Error('Bitte einen linken oder rechten Ärmel wählen.');
    const w=Math.max(360,Math.min(1536,Math.round(+o.breite||1200))),h=Math.round(w*2/3);
    const c=canvas(w,h),x=c.getContext('2d'),kit=o.kit||'kit/';
    const foto=await bild(kit+(trikot?'trikot-aermel/'+trikot.datei:'anzug/'+seitenDaten.datei));
    const spiegeln=trikot&&seite==='aermel_l';
    x.save();
    if(spiegeln){x.translate(w,0);x.scale(-1,1);}
    x.drawImage(foto,0,0,w,h);x.restore();
    if(o.leer)return c;
    let q=trikot?trikotFeld(o.art||'heim',seite,w,h):feld(seite,w,h);
    const groesse=Math.max(.5,Math.min(1.5,Number(o.groesse)||1));
    // Beim Trikot umschreibt das Viereck die maximale freie Fläche bis zu den Nähten.
    const faktor=trikot?(groesse<=1?.8*groesse:.8+.4*(groesse-1)):Math.min(1.12,groesse);
    const rand=(1-faktor)/2;
    q=[[rand,rand],[1-rand,rand],[1-rand,1-rand],[rand,1-rand]].map(([u,v])=>punkt(q,u,v));
    const variante=trikot?(o.variante||'weiss'):'schwarz';
    aufdruck(x,await druckbild(o,variante),q,seite,variante,trikot);
