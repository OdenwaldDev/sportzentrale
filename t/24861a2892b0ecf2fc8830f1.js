        if(!nochOffen())return;
        neu.disabled=true;closeOverlay();
        void zgKorb(id,rolleWahl,nachpflege,zielAktuell);
      };
      ab.onclick=()=>closeOverlay();
      formular.replaceChildren(text,neu,ab);neu.focus();
    }
    finally{formular.inert=false;}
  };
  return true;
}
{ const _ar91 = svAdminRender; svAdminRender = async function(){ const r = await _ar91.apply(this, arguments); try{ await zgKarte(); }catch(e){} return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm91css'; s.textContent="/* Beta 0.99.3 · Zugangsanfragen */\n.zg-karte{border:1px solid rgba(91,155,255,.4)!important}\n.zg-n{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 7px;margin-left:6px;border-radius:999px;background:var(--brand,#2f6bff);color:#fff;font-size:13px;vertical-align:2px}\n.zg-liste{display:flex;flex-direction:column;gap:10px;margin-top:12px}\n.zg-z{display:grid;grid-template-columns:1fr 170px auto;gap:10px;align-items:center;padding:12px;border-radius:12px;background:var(--surface2,rgba(148,163,196,.08))}\n.zg-wer{display:flex;flex-direction:column;gap:2px;min-width:0}\n.zg-wer span,.zg-wer small{color:var(--ink3);font-size:13px;overflow-wrap:anywhere}\n.zg-z select{min-height:44px}\n.zg-akt{display:flex;gap:8px}\n.zg-akt .btn{min-height:44px}\n@media (max-width:640px){.zg-z{grid-template-columns:1fr}.zg-akt .btn{flex:1}}\n\n/* Beta 0.99.17 · Der Korb */\n.zg-hut{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}\n.zg-hut i{font-style:normal;font-size:12px;line-height:1;padding:5px 8px;border-radius:999px;background:rgba(91,155,255,.16);color:var(--ink,#eef2fb)}\n.zk{display:flex;flex-direction:column;gap:10px;min-width:0}\n.zk h2{margin:0;font-size:26px;line-height:1.1;overflow-wrap:anywhere}\n.zk h3{margin:10px 0 0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}\n.zk-auge,.zk-sub,.zk-klein{margin:0;font-size:13px;color:var(--ink3)}\n.zk-wer{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px}\n.zk-wer div{min-width:0}\n.zk-wer dt{font-size:12px;color:var(--ink3)}\n.zk-wer dd{margin:2px 0 0;font-weight:600;overflow-wrap:anywhere}\n.zk-wer dd em{font-style:normal;font-weight:400;color:var(--ink3)}\n.zk-hinweis{margin:0;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,.14);font-size:13.5px}\n.zk-korb[hidden]{display:none}\n.zk-korb{display:flex;flex-direction:column;gap:6px}\n.zk-hut{display:grid;grid-template-columns:28px 1fr;gap:10px;align-items:center;min-height:44px;padding:8px 12px;border-radius:12px;background:var(--surface2,rgba(148,163,196,.08))}\n.zk-hut input{width:20px;height:20px;margin:0}\n.zk-hut .zk-ic{text-align:center;color:var(--brand2,#5b9bff)}\n.zk-hut span{display:flex;flex-direction:column;min-width:0}\n.zk-hut small{color:var(--ink3);font-size:12.5px;overflow-wrap:anywhere}\n.zk-leer{margin:0;font-size:13.5px;color:var(--ink3)}\n.zk select{min-height:44px;width:100%}\n.zk-rechte{display:flex;flex-wrap:wrap;gap:6px}\n.zk-b{min-height:44px;padding:8px 12px;border-radius:999px;border:1px solid var(--line,#2a3550);background:transparent;color:var(--ink3);font:inherit;font-size:13.5px;cursor:pointer}\n.zk-b.an{background:var(--brand,#2f6bff);border-color:transparent;color:#fff}\n.zk-b.ab{box-shadow:0 0 0 2px rgba(245,158,11,.75)}\n.zk-b:disabled{cursor:default;opacity:.85}\n.zk-satz{margin:6px 0 0;font-weight:700;font-size:16px}\n.zk-akt{display:flex;flex-wrap:wrap;gap:8px}\n.zk-akt .btn{min-height:44px;flex:1 1 130px}\n.zk-wer div:nth-child(n+3){grid-column:1/-1}\n/* 0.99.240: Spieler im Kader, Haken im dunklen Modus erkennbar */\n.zk-sp{display:flex;flex-direction:column;gap:8px}\n.zk-sp-v{margin:0;font-size:14px;padding:10px 12px;border-radius:12px;background:var(--surface2,rgba(148,163,196,.08))}\n.zk-sp-v.ja{border-left:3px solid var(--brand2,#5b9bff)}\n.zk-hut input[type=checkbox]{appearance:auto;-webkit-appearance:checkbox;accent-color:#bbd9b4;color-scheme:dark;background:transparent;border:0;padding:0;min-height:0;box-shadow:none}\n\n.zk [hidden]{display:none!important}\n#zkVergleich p{margin:0;overflow-wrap:anywhere}\n#zkVergleich p+p{margin-top:6px}\n\n#zk .zk-angabe{margin:0;color:var(--ink2);font-weight:600;line-height:1.35;overflow-wrap:anywhere}\n#zk .zk-kontakt{border-block:1px solid var(--line,rgba(145,164,157,.24))}\n#zk .zk-kontakt summary{cursor:pointer;min-height:44px;padding:13px 0;font-weight:600}\n#zk .zk-kontakt .zk-wer{padding:0 0 13px;gap:8px 13px}\n#zk .zk-kontakt summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}\n#zk .zk-angabe{display:block}\n#zk .zk-angabe div{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}\n#zk .zk-angabe dd{margin:0}\n#zk .zk-teaminfo{background:transparent;color:var(--ink2);padding:0;font-size:14px;line-height:1.4}\n#zk .zk-kontakt:not([open]) .zk-wer{display:none}\n#zk .zk-kontakt summary{box-sizing:border-box}\n#zk #zkSatz{text-wrap:balance}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.4 · Fragen mit Ja und Nein (138_fragen.sql)
   Albert, 11.11.2026: „Auf der Push können Spieler dann einfach ja oder nein tippen.“
   - In der Store-App stehen die beiden Knöpfe in der Mitteilung selbst. Ein Tipp öffnet die App
     kurz mit #frage=<id>:ja und die Antwort ist gespeichert.
   - Wer die Mitteilung weggewischt hat, findet dieselbe Frage oben auf der Startseite.
   - Im Browser (Web-Push) hängen die Knöpfe ebenfalls an der Mitteilung, siehe sw.js.
   ===================================================================== */
const FR={offen:[],laeuft:new Set(),geladen:0};
function frKonto(){
  const id=typeof SVU==='undefined'?null:SVU?.id;
  return id&&!window.__svbcOut&&(!window.__SVBC_USER?.id||window.__SVBC_USER.id===id)&&
    (!window.SVBC?.profile?.id||window.SVBC.profile.id===id)?id:null;
}
function frAbgleich(){
  const owner=frKonto();
  if(FR.owner!==owner){
    Object.assign(FR,{owner,offen:[],laeuft:new Set(),geladen:0,fehler:false,laden:null});
    document.getElementById('frKarte')?.remove();
    if(document.querySelector('[data-fr-direkt]'))closeOverlay();
  }
  return owner;
}
function frKnopf(t,w,id){ return `<button type="button" class="btn${w==='ja'?'':' ghost'} fr-b" data-fr-w="${w}" data-fr-id="${svEsc(id)}">${svEsc(t)}</button>`; }

async function frLaden(force){
  const user=frAbgleich();
  if(!user)return [];
  if(!force&&FR.geladen&&Date.now()-FR.geladen<20000)return FR.offen;
  if(!force&&FR.laden)return FR.laden.promise;
  const job={erledigt:new Set()};
  FR.laden=job;
  job.promise=(async()=>{
    let timer;
    try{
      const {data,error}=await Promise.race([Promise.resolve().then(()=>SVB.sb.rpc('fragen_offen')),new Promise((_,no)=>{timer=setTimeout(()=>no(Error()),15000)})]);
      if(user!==frKonto())return [];
      if(FR.laden!==job)return FR.laden?.promise||FR.offen;
      if(error||!Array.isArray(data))throw Error();
      FR.offen=data.filter(f=>!job.erledigt.has(String(f.id))&&(!f.anfrage||typeof zgErledigt==='undefined'||!zgErledigt.has(f.anfrage)));
      FR.geladen=Date.now();FR.fehler=false;
    }catch(e){
      if(user!==frKonto())return [];
      if(FR.laden!==job)return FR.laden?.promise||FR.offen;
      FR.offen=[];FR.fehler=true;FR.geladen=0;
    }finally{clearTimeout(timer);if(FR.laden===job)FR.laden=null}
    return FR.offen;
  })();
  return job.promise;
}
function frKarte(){
  const owner=frAbgleich();if(!owner)return;
  const home=document.getElementById('panel-home'); if(!home)return;
  let k=document.getElementById('frKarte');
  if(!FR.offen.length&&!FR.fehler){ if(k)k.remove(); return; }
  if(!k){ k=document.createElement('section'); k.id='frKarte'; k.className='card fr-karte'; k.setAttribute('aria-label','Offene Fragen'); }
  // Die Frage steht immer ganz oben, auch wenn andere Bereiche sich später dazwischenschieben
  const hello=document.getElementById('svHello'), soll=(hello&&hello.parentNode===home)?hello.nextSibling:home.firstChild;
  if(k.parentNode!==home||k.previousSibling!==(soll?soll.previousSibling:home.lastChild))home.insertBefore(k,soll);
  if(FR.fehler){
    k.innerHTML='<div class="fr-z"><b>Fragen nicht geladen</b><button type="button" class="btn ghost" data-fr-neu>Erneut versuchen</button></div>';
    const retry=k.querySelector('[data-fr-neu]');
    retry.onclick=async()=>{if(owner!==frKonto())return;retry.disabled=true;await frLaden(true);frKarte()};
    return;
  }
  k.innerHTML=`<h3 class="fr-h">${FR.offen.length===1?'Kurze Frage an dich':FR.offen.length+' Fragen an dich'}</h3>
    <div class="fr-liste">${FR.offen.map(f=>`<div class="fr-z" data-fr="${svEsc(f.id)}">
      <div class="fr-tx"><b>${svEsc(f.titel)}</b>${f.text?`<span>${svEsc(f.text)}</span>`:''}${f.frist?`<small>Bitte bis ${svEsc(frZeit(f.frist))}</small>`:''}</div>
      <div class="fr-akt">${f.anfrage&&typeof zgKorb==='function'
        ?`<button type="button" class="btn fr-b" data-fr-korb="${svEsc(f.anfrage)}">${SVI('check')} Ansehen und freigeben</button>${frKnopf('Ablehnen','nein',f.id)}`
        :frKnopf((f.knoepfe||{}).ja||'Ja','ja',f.id)+frKnopf((f.knoepfe||{}).nein||'Nein','nein',f.id)}</div></div>`).join('')}</div>`;
  k.querySelectorAll('[data-fr]').forEach(row=>frBusy(row,FR.laeuft.has(row.dataset.fr)));
  k.querySelectorAll('[data-fr-w]').forEach(b=>b.onclick=()=>{if(owner===frKonto()&&b.isConnected)svFrageAntwort(b.dataset.frId,b.dataset.frW,'app')});
  // Beta 0.99.17: Zugangsanfragen gehen in den Korb (Rolle und Rechte bestätigen) statt mit einem Tipp durch
  k.querySelectorAll('[data-fr-korb]').forEach(b=>b.onclick=()=>{if(owner===frKonto()&&b.isConnected)zgKorb(b.dataset.frKorb)});
}
function frZeit(t){ try{ return new Date(t).toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' Uhr'; }catch(e){ return ''; } }

// Antwort speichern. via 'push' = aus der Mitteilung heraus, via 'app' = Knopf in der App.
function frBusy(row,busy){
  if(!row)return;
  row.setAttribute('aria-busy',String(busy));
  let note=row.querySelector('[data-fr-status]');
  if(busy&&!note){
    note=document.createElement('small');note.dataset.frStatus='';note.setAttribute('role','status');
    note.textContent='Wird gespeichert …';row.querySelector('.fr-tx')?.append(note);
  }
  if(!busy)note?.remove();
  row.querySelectorAll('button').forEach(b=>b.disabled=busy);
}
async function svFrageAntwort(id,wert,via){
  const owner=frAbgleich(),pending=FR.laeuft,key=String(id);
  if(!owner||!id||pending.has(key))return false;
  pending.add(key);
  const aktuell=()=>owner===frKonto()&&pending===FR.laeuft;
  const z=document.querySelector(`.fr-z[data-fr="${CSS.escape(String(id))}"]`);
  frBusy(z,true);
  try{
    const {data,error}=await SVB.sb.rpc('frage_antwort',{p_id:id,p_wert:wert,p_via:via==='push'?'push':'app'});
    if(!aktuell())return false;
    if(error)throw error;
    FR.laden?.erledigt.add(key);
    FR.offen=FR.offen.filter(f=>String(f.id)!==String(id)); frKarte();
    if(typeof svHaptic==='function')svHaptic('success');
    kToast(data&&data.erledigt ? data.text : `✓ ${(data&&data.text)||(wert==='ja'?'Ja':'Nein')} gespeichert`);
    return true;
  }catch(e){
    if(aktuell())kToast('Antwort nicht bestätigt. Bitte erneut versuchen.');
    return false;
  }finally{
    pending.delete(key);
    if(aktuell())frBusy(document.querySelector(`.fr-z[data-fr="${CSS.escape(key)}"]`),false);
  }
}

// Ziel aus der Mitteilung: #frage=<id> oder #frage=<id>:ja / :nein
{ const _p=svzParse; svzParse=function(h){ const s=String(h||'').replace(/^#/,'');
    const m=/^frage=([0-9a-f-]{36})(?::(ja|nein))?$/i.exec(s); if(m)return {frage:m[1],wert:m[2]||null};
    return _p.apply(this,arguments); }; }
{ const _z=svZiel; svZiel=async function(h,quelle){ const s=String(h||'').replace(/^#/,'');
    const m=/^frage=([0-9a-f-]{36})(?::(ja|nein))?$/i.exec(s);
    if(!m)return _z.apply(this,arguments);
    const owner=typeof SVU!=='undefined'&&SVU?.id;
    const token=FR.ziel={};
    if(typeof SVZ!=='undefined'&&quelle!=='meldung')SVZ.wahl=SVZ.aktuell=token;
    const valid=()=>FR.ziel===token&&!window.__svbcOut&&(!owner||owner===SVU?.id);
    const ready=()=>typeof svzKontoBereit==='function'?svzKontoBereit():svzBereit();
    const t0=Date.now(); while(valid()&&!ready()&&Date.now()-t0<45000)await new Promise(r=>setTimeout(r,250));
    if(!valid()||!ready())return false;
    const uid=SVU.id;
    if(m[2]&&await svFrageAntwort(m[1],m[2],'push'))return true;
    if(!valid()||uid!==SVU?.id)return false;
    const fragen=await frLaden(true);
    if(!valid()||uid!==SVU?.id)return false;
    const f=fragen.find(x=>String(x.id)===m[1]);
    if(FR.fehler){
      const box=svModal('<h2>Frage nicht geladen</h2><button class="btn" data-fr-retry>Erneut versuchen</button>');
      box.querySelector('[data-fr-retry]').onclick=()=>{if(uid===SVU?.id)svZiel('frage='+m[1],'push')};
      return true;
    }
    if(!f){kToast('Diese Frage ist nicht mehr offen.');return true;}
    if(f.anfrage&&typeof zgKorb==='function'){
      if(typeof canManage!=='function'||!canManage())return false;
      await zgKorb(f.anfrage,undefined,false,()=>valid()&&uid===SVU?.id);return true;
    }
    const box=svModal('<section class="fr-karte" data-fr-direkt><h2>'+svEsc(f.titel)+'</h2>'+
      (f.text?'<p>'+svEsc(f.text)+'</p>':'')+(f.frist?'<p>'+svEsc(frZeit(f.frist))+'</p>':'')+
      '<div class="fr-akt">'+frKnopf(f.knoepfe?.ja||'Ja','ja',f.id)+frKnopf(f.knoepfe?.nein||'Nein','nein',f.id)+'</div></section>');
    const panel=box.querySelector('[data-fr-direkt]'),buttons=panel.querySelectorAll('[data-fr-w]');
    buttons.forEach(b=>b.onclick=async()=>{
      if(!valid()||uid!==SVU?.id||b.disabled)return;
      buttons.forEach(x=>x.disabled=true);
      const ok=await svFrageAntwort(f.id,b.dataset.frW,'app');
      if(!panel.isConnected||!valid()||uid!==SVU?.id)return;
      if(ok)closeOverlay();else buttons.forEach(x=>x.disabled=false);
    });
    return true; }; }

// Startseite: Fragen mitladen und anzeigen
{ const _h=typeof htRender==='function'?htRender:null;
  if(_h){ htRender=function(){ const r=_h.apply(this,arguments); frLaden().then(frKarte); return r; }; } }

/* =====================================================================
   Beta 0.99.8 · App-Test: wer hat sich über /test.html angemeldet, wie weit ist er (142_app_tester.sql)
   Albert, 12.11.2026: „Leute sollen sich über den Funnel entscheiden, ob Play oder Apple, Daten eintragen. Will die User.“
   Karte in Nutzer & Rollen für Admin und Vorstand: Zähler je Handy, Liste mit Schritt, Konto und Store-App.
   Der Admin stellt hier um, sobald Google oder Apple freigeben, und schickt allen Wartenden mit einem Tipp Bescheid.
   ===================================================================== */
const AT93 = { L:null };
function at93Installationsstand(person, ausgangstext){
  if(person.store) return 'nutzt die Store-App';
  // Dieselbe Schrittzahl bedeutet bei PWA, Store und TestFlight etwas anderes.
  return person.schritt > 0 ? 'Installationshilfe geöffnet' : ausgangstext;
}
const AT93_KONTO = { frei:'Zugang frei', anfrage:'wartet auf Freigabe', ohne:'noch kein Konto', gesperrt:'gesperrt' };
function at93Css(){ if(document.getElementById('svm93css')) return; const s = document.createElement('style'); s.id = 'svm93css';
  s.textContent = `.at-karte .at-zahl{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.at-zahl div{flex:1;min-width:120px;padding:12px;border-radius:12px;background:var(--surface2,rgba(148,163,196,.08))}
.at-zahl b{display:block;font-size:26px;line-height:1;font-variant-numeric:tabular-nums}.at-zahl span{font-size:12.5px;color:var(--ink2,#a9b3c7)}
.at-bal{height:6px;border-radius:6px;background:rgba(148,163,196,.2);overflow:hidden;margin-top:8px}.at-bal i{display:block;height:100%;background:var(--brand,#2f6bff);border-radius:6px}
.at-liste{display:grid;gap:8px;margin-top:10px}.at-z{display:grid;grid-template-columns:1fr auto;gap:4px 10px;padding:10px 12px;border-radius:12px;background:var(--surface2,rgba(148,163,196,.08))}
.at-z small{grid-column:1/-1;color:var(--ink2,#a9b3c7);font-size:13px}.at-g{font-size:12px;font-weight:700;letter-spacing:.06em;padding:3px 8px;border-radius:99px;border:1px solid rgba(148,163,196,.35);align-self:start}
.at-g.ok{border-color:rgba(62,207,142,.6);color:#3ecf8e}.at-st{display:grid;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid rgba(148,163,196,.2)}
.at-st .at-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.at-st input[type=url]{flex:1;min-width:200px;min-height:44px}.at-st label{display:flex;gap:8px;align-items:center;min-height:44px}`;
  document.head.appendChild(s); }
async function at93Teilen(text){if(!text)return false;
    if(navigator.share){ try{ await navigator.share({ text }); return true; }catch(e){ if(e && e.name === 'AbortError') return true; } }
    try{ await navigator.clipboard.writeText(text); kToast('✓ Text mit Link kopiert'); return true; }catch(e){ return false; }
}

async function at93Karte(){
  const P = document.getElementById('panel-admin'); if(!P || typeof canManage !== 'function' || !canManage()) return;
  let D = null; try{ const { data, error } = await SVB.sb.rpc('app_tester_liste'); if(error) throw error; D = data; }catch(e){ return; }
  AT93.L = D; at93Css(); P.querySelectorAll('.at-karte').forEach(x => x.remove());
  const T = (D && D.tester) || [], S = (D && D.stand) || {}, ADM = typeof isAdmin === 'function' && isAdmin();
  const nA = T.filter(t => t.geraet === 'android').length, nI = T.filter(t => t.geraet === 'ios').length, ziel = +S.ziel || 12;
  const wA = T.filter(t => t.geraet === 'android' && !t.benachrichtigt).length, wI = T.filter(t => t.geraet === 'ios' && !t.benachrichtigt).length;
  const zeile = t => { const st = at93Installationsstand(t, 'Erfasst');
    return `<div class="at-z"><b>${svEsc(t.name || t.email)}</b><span class="at-g${t.store ? ' ok' : ''}">${t.geraet === 'ios' ? 'IPHONE' : t.geraet === 'android' ? 'ANDROID' : 'HANDY OFFEN'}</span>
      <small>${svEsc([st, AT93_KONTO[t.konto] || '', typeof svAgo === 'function' ? svAgo(t.am) : ''].filter(Boolean).join(' · '))}</small></div>`; };
  const k = document.createElement('div'); k.className = 'card at-karte';
  k.innerHTML = `<div class="adm-head"><div><h3 style="margin:0">App-Test</h3>
      <p style="margin:6px 0 0;font-size:13.5px">Teile den gemeinsamen Link mit deiner Mannschaft. Neue Spieler prüfst du oben in den Zugangsanfragen.</p></div></div>
    <div class="at-r"><a href="https://svbsc.kaderwerk.pro/test" target="_blank" rel="noopener">svbsc.kaderwerk.pro/test</a><button type="button" class="btn" data-mannschaft-teilen>Link für die Mannschaft teilen</button></div>
    <div class="at-zahl"><div><b>${nA}</b><span>Android, Ziel ${ziel}</span><div class="at-bal"><i style="width:${Math.min(100, Math.round(nA / ziel * 100))}%"></i></div></div>
      <div><b>${nI}</b><span>iPhone</span></div><div><b>${T.filter(t => t.store).length + ((D && D.ohne_anmeldung) || []).length}</b><span>nutzen die Store-App</span></div></div>
    ${T.length ? `<div class="at-liste">${T.map(zeile).join('')}</div>` : '<p class="note">Noch niemand eingetragen. Schick den Link an die Mannschaften.</p>'}
    ${ADM ? `<div class="at-st"><b>Stand auf der Seite</b>
      <div class="at-r"><label><input type="checkbox" data-at="android"${S.android === 'offen' ? ' checked' : ''}> Android ist bei Google freigegeben</label>
        <button type="button" class="btn sm ghost" data-atb="android"${S.android === 'offen' && wA ? '' : ' disabled'}>${wA} Wartenden Bescheid geben</button></div>
      <div class="at-r"><label><input type="checkbox" data-at="ios"${S.ios === 'offen' ? ' checked' : ''}> iPhone ist bei Apple freigegeben</label>
        <button type="button" class="btn sm ghost" data-atb="ios"${S.ios === 'offen' && S.testflight && wI ? '' : ' disabled'}>${wI} Wartenden Bescheid geben</button></div>
      <div class="at-r"><input type="url" data-attf placeholder="Öffentlicher TestFlight-Link (https://testflight.apple.com/join/…)" value="${svEsc(S.testflight || '')}" aria-label="TestFlight-Link">
        <button type="button" class="btn sm" data-atsp>Speichern</button></div>
      <p class="note" style="margin:0">Erst speichern, dann Bescheid geben. Jede Person bekommt die Mail genau einmal.</p></div>` : ''}`;
  const zg = P.querySelector('.zg-karte'); if(zg) zg.after(k); else P.insertBefore(k, P.firstChild);
  k.querySelector('[data-mannschaft-teilen]').onclick=async()=>{
    if(!await at93Teilen('Hier könnt ihr euren Zugang zur Vereins-App anfragen: https://svbsc.kaderwerk.pro/test'))kToast('Den gemeinsamen Link kannst du direkt neben dem Knopf kopieren.');
  };
  try{ await at93Links(k); }catch(e){}
  try{ await at93Spieler(k); }catch(e){}
  if(!ADM) return;
  const {data:storeStand,error:storeFehler}=await SVB.sb.rpc('app_test_stand');
  if(!storeFehler&&typeof storeStand?.iosStore==='boolean'){
    const live=storeStand.iosStore;
    const box=document.createElement('div');box.className='at-st';
    box.innerHTML='<b>iPhone-App im App Store</b><p class="note">'+(live?'Der Deutschland-Link ist freigeschaltet.':'Prüfe den nicht gelisteten Deutschland-Link auf einem iPhone. Erst danach gibst du ihn für die Spieler frei.')+'</p><button class="btn ghost" type="button"></button>';
    const b=box.querySelector('button');b.textContent=live?'Store-Hinweis ausschalten':'Geprüften Store-Link freigeben';k.appendChild(box);
    b.onclick=async()=>{
      if(!b.dataset.geprueft){b.dataset.geprueft='1';b.textContent=live?'Ja, ausschalten':'Ja, einmaligen Hinweis an iPhone-Nutzer auslösen';return;}
      b.disabled=true;
      try{const {error}=await SVB.sb.rpc('ios_store_freigeben',{p_live:!live});if(error)throw error;
        if(typeof ST114!=='undefined')ST114.am=0;await at93Karte();}
      catch(e){b.disabled=false;kToast(e.message||'Speichern fehlgeschlagen');}
    };
  }
  k.querySelector('[data-atsp]').onclick = async ev => { const b = ev.currentTarget; b.disabled = true;
    try{ const tf = k.querySelector('[data-attf]').value.trim();
      if(tf && !/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]{4,20}$/.test(tf)) throw new Error('Der TestFlight-Link sieht anders aus: https://testflight.apple.com/join/…');
      if(k.querySelector('[data-at="ios"]').checked && !tf) throw new Error('Fürs iPhone fehlt noch der TestFlight-Link');
      const { error } = await SVB.sb.rpc('app_test_setzen', { p:{ android:k.querySelector('[data-at="android"]').checked ? 'offen' : 'bald', ios:k.querySelector('[data-at="ios"]').checked ? 'offen' : 'bald', testflight:tf } });
      if(error) throw error; kToast('✓ Stand gespeichert, die Seite zeigt ihn sofort'); await at93Karte(); }
    catch(e){ b.disabled = false; kToast('⚠️ ' + (e.message || e)); } };
  k.querySelectorAll('[data-atb]').forEach(b => b.onclick = async () => { const g = b.dataset.atb; b.disabled = true;
    try{ const r = await SVB.admin('test_bescheid', { geraet:g }); kToast(`✓ ${r.gesendet || 0} Mail${r.gesendet === 1 ? '' : 's'} sind raus${r.fehler ? ', ' + r.fehler + ' mit Fehler' : ''}`); await at93Karte(); }
    catch(e){ b.disabled = false; kToast('⚠️ ' + (e.message || e)); } });
}
// 0.99.9: Welches Konto gehört zu welchem Spieler? Nur dann kommen Trainingsabfragen als Frage aufs Handy (143_startklar.sql).
async function at93Spieler(k){
  const { data, error } = await SVB.sb.rpc('konto_spieler_liste'); if(error) return; const K = data || [];
  let eig = []; try{ eig = players.filter(p => p.own && !p.isJugend).slice().sort((x, y) => String(x.name).localeCompare(String(y.name), 'de')); }catch(e){}
  if(!eig.length || !K.length) return;
  const vergeben = new Set(K.map(x => x.spieler).filter(Boolean)), nm = id => (eig.find(p => p.id === id) || {}).name || id;
  const N = t => String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z]/g, '');
  const box = document.createElement('div'); box.className = 'at-st at-sp';
  box.innerHTML = `<b>Konten und Spieler <span style="font-weight:400;color:var(--ink2,#a9b3c7)">${K.filter(x => x.spieler).length} von ${K.length} zugeordnet</span></b>
    <p class="note" style="margin:0">Nur wer einem Spieler zugeordnet ist, bekommt Training und Spiel als Frage mit Zusagen und Absagen aufs Handy.</p>
    ${K.map(x => `<div class="at-r" data-atk="${svEsc(x.id)}"><span style="flex:1;min-width:140px"><b>${svEsc(x.name || '')}</b>${x.spieler ? ` <small style="color:#3ecf8e">ist ${svEsc(nm(x.spieler))}</small>` : ''}</span>
      <select data-atsel aria-label="Spieler zu ${svEsc(x.name || '')}" style="min-height:44px;max-width:230px"><option value="">kein Spieler</option>${eig.filter(p => p.id === x.spieler || !vergeben.has(p.id)).map(p => `<option value="${svEsc(p.id)}"${p.id === x.spieler || (!x.spieler && x.art === 'spieler' && N(p.name) === N(x.name)) ? ' selected' : ''}>${svEsc(p.name)}</option>`).join('')}</select>
      <button type="button" class="btn sm ghost" data-atset>Speichern</button></div>`).join('')}`;
  k.appendChild(box);
  box.querySelectorAll('[data-atk]').forEach(z => z.querySelector('[data-atset]').onclick = async ev => { const b = ev.currentTarget; b.disabled = true;
    try{ const { data:r, error:e } = await SVB.sb.rpc('konto_spieler_setzen', { p_user:z.dataset.atk, p_spieler:z.querySelector('[data-atsel]').value || null }); if(e) throw e;
      kToast(r && r.spieler ? `✓ Zugeordnet: ${r.spieler}${r.fragen ? ', ' + r.fragen + ' offene Abfrage' + (r.fragen > 1 ? 'n' : '') + ' ist raus' : ''}` : '✓ Zuordnung entfernt'); await at93Karte(); }
    catch(e){ b.disabled = false; kToast('⚠️ ' + (e.message || e)); } });
}
{ const _ar93 = svAdminRender; svAdminRender = async function(){ const r = await _ar93.apply(this, arguments); try{ await at93Karte(); }catch(e){} return r; }; }

// 0.99.12: Persönlicher Link zum App-Test je Konto (146_tester_link.sql). Albert, 12.11.2026: „Brauche nen Funnellink je User.“
// Die Leitung teilt den Link selbst weiter (WhatsApp, Mail). Die Seite kennt dann den Vornamen und führt ohne Formular zur App.
async function at93Links(k){
  const { data, error } = await SVB.sb.rpc('app_tester_konten'); if(error) return; const K = data || []; if(!K.length) return;
  const basis = (typeof svBasis === 'function' ? svBasis() : location.origin + '/');
  const box = document.createElement('div'); box.className = 'at-st at-links';
  box.innerHTML = `<b>Persönliche Links <span style="font-weight:400;color:var(--ink2,#a9b3c7)">${K.filter(x => x.store).length} von ${K.length} nutzen die Store-App</span></b>
    <p class="note" style="margin:0">Für alle, die schon einen Zugang haben. Tippe auf „Link teilen“ und schick ihn zum Beispiel per WhatsApp. Die Seite begrüßt die Person mit Vornamen und führt ohne Formular bis zur installierten App. Von selbst wird nichts verschickt.</p>
    ${K.map(x => { const st = at93Installationsstand(x, x.link ? 'Link erstellt' : '');
      return `<div class="at-r" data-atl="${svEsc(x.id)}" style="align-items:center"><span style="flex:1;min-width:140px"><b>${svEsc(x.name || '')}</b>${st ? ` <small style="color:${x.store ? '#3ecf8e' : 'var(--ink2,#a9b3c7)'}">${svEsc(st)}</small>` : ''}</span>
      <select data-atlg aria-label="Handy von ${svEsc(x.name || '')}" style="min-height:44px"><option value="">Handy offen</option><option value="android"${x.geraet === 'android' ? ' selected' : ''}>Android</option><option value="ios"${x.geraet === 'ios' ? ' selected' : ''}>iPhone</option></select>
      <button type="button" class="btn sm" data-atlb>Link teilen</button>
      <input type="text" readonly data-atlu hidden aria-label="Persönlicher Link für ${svEsc(x.name || '')}" style="flex-basis:100%;min-height:44px;font-size:13px"></div>`; }).join('')}`;
  const vor = k.querySelector('.at-st'); if(vor) k.insertBefore(box, vor); else k.appendChild(box);
  box.querySelectorAll('[data-atl]').forEach(z => { const b = z.querySelector('[data-atlb]'), sel = z.querySelector('[data-atlg]'), u = z.querySelector('[data-atlu]');
    sel.onchange = () => { delete z.dataset.text; };
    u.onfocus = () => { try{ u.select(); }catch(e){} };
    b.onclick = async () => {
      if(z.dataset.text){ if(!(await at93Teilen(z.dataset.text))) kToast('Link steht unten zum Kopieren'); return; }   // zweiter Tipp: sofort teilen, ohne Wartezeit dazwischen
      b.disabled = true;
      try{ const { data:r, error:e } = await SVB.sb.rpc('app_tester_link', { p_user:z.dataset.atl, p_geraet:sel.value || null }); if(e) throw e;
        const url = basis + 'start?k=' + r.token;
        z.dataset.text = `Hi ${r.vorname || ''}, hier ist dein persönlicher Link zum Test der SVBSC-App. Am Handy öffnen, die Seite führt dich Schritt für Schritt: ${url}`.replace('Hi ,', 'Hi,');
        u.value = url; u.hidden = false; b.disabled = false; b.textContent = 'Jetzt teilen';
        if(!(await at93Teilen(z.dataset.text))) kToast('Link ist da. Noch einmal tippen zum Teilen oder unten kopieren.'); }
      catch(e){ b.disabled = false; kToast('⚠️ ' + String((e && e.message) || e)); } }; });
}

/* =====================================================================
   Beta 0.99.9 · Willkommen beim ersten Start (Albert, 12.11.2026)
   „Wenn die jemand installiert, soll es ein Onboarding geben … alle Berechtigungen, die wir brauchen, gleich mit einholen.
    Auch wegen Push-Nachrichten, die sind ja super wichtig für uns.“
   Die Begrüßung gehört zum Vereinskonto. Installation und Mitteilungen werden je Gerät geprüft.
   ===================================================================== */
const W94 = { i:0, offen:false, S:[], push:'off', key:'', kurz:false, laedt:false };
function w94Css(){ if(document.getElementById('svm94css')) return; const s = document.createElement('style'); s.id = 'svm94css';
  s.textContent = `#w94{position:fixed;inset:0;z-index:9000;background:var(--bg,#05070c);color:var(--ink,#eef2fb);display:flex;flex-direction:column;padding:calc(22px + env(safe-area-inset-top,0px)) 22px calc(22px + env(safe-area-inset-bottom,0px));overflow:auto;
  background-image:radial-gradient(120% 55% at 50% -10%,rgba(47,107,255,.28),transparent 60%)}
#w94 .w-in{max-width:480px;width:100%;margin:auto;display:grid;gap:18px}
#w94 .w-sch{display:flex;gap:6px}#w94 .w-sch i{flex:1;height:4px;border-radius:4px;background:rgba(148,163,196,.25)}#w94 .w-sch i.an{background:var(--brand,#2f6bff)}
#w94 .w-bild.hand{width:100%;height:auto;max-width:300px;background:none;border-radius:0;display:block;font-size:inherit;margin:0 auto}#w94 .w-bild.hand .gw-hand{--gw-ink:currentColor;max-width:300px;margin:0 auto;filter:none;cursor:pointer}
#w94 .w-bild{width:76px;height:76px;border-radius:22px;background:rgba(47,107,255,.16);display:grid;place-items:center;font-size:38px}
#w94 h2{font-size:30px;line-height:1.1;margin:0;text-wrap:balance}#w94 p{margin:0;color:var(--ink2,#a9b3c7);font-size:16.5px;line-height:1.55}
#w94 ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}#w94 li{display:flex;gap:10px;color:var(--ink2,#a9b3c7)}#w94 li b{color:var(--ink,#eef2fb)}
#w94 li::before{content:'';flex:none;width:8px;height:8px;border-radius:50%;background:var(--brand2,#5b9bff);margin-top:9px}
#w94 .w-akt{display:grid;gap:10px;margin-top:6px}#w94 .btn{min-height:54px;font-size:16.5px;justify-content:center}
#w94 .w-leise{background:none;border:0;min-height:44px;color:var(--ink2,#a9b3c7);font:inherit;padding:10px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#w94 .w-ok{color:#3ecf8e;font-weight:650}
@media (prefers-reduced-motion:no-preference){#w94 .w-in{animation:w94rein .3s cubic-bezier(.2,.7,.2,1) both}@keyframes w94rein{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}`;
  document.head.appendChild(s); }
function w94Nativ(){ try{ return !!(typeof SVN !== 'undefined' && SVN.nativ); }catch(e){ return false; } }
function w94Schritte(){
  const me = (typeof SVU !== 'undefined' && SVU) || {}, vn = String(me.name || '').split(' ')[0];
  const S = W94.kurz||W94.mobilAuto?[]:[{ id:'hallo', bild:'', t:`Schön, dass du dabei bist${vn ? ', ' + vn : ''}!`, x:'Hier findest du deine Termine und antwortest auf Trainingsabfragen.', hand:true,
    punkte:[['Zusagen mit einem Tipp', 'Deine Antwort landet direkt beim Trainer.'], ['Deine Aufgaben', 'Offene Anfragen findest du unter Start.']], los:'Los geht es' }];
  const mobil=!!s114Geraet(), installiert=w94Nativ()||i1App();
  if(W94.store==='android-hilfe')S.push({id:'store',t:'SVBSC auf dein Android-Handy',x:'Hier siehst du, wie du die Android-App des Vereins bekommst.',los:'Installationsweg öffnen',aktion:'store',spaeter:'Später'});
  else if(W94.store)S.push({id:'store',bild:'',t:W94.store==='android'?'SVBSC auf dein Android-Handy':'SVBSC auf dein iPhone',
    x:(W94.store==='android'?'Öffne den Vereinstest bei Google Play.':W94.store==='ios'?'Öffne den Vereinstest über TestFlight.':'Hol dir SVBSC im App Store.')+' Melde dich anschließend mit deinem Vereinszugang an.',
    los:W94.store==='android'?'Zu Google Play':W94.store==='ios'?'Zu TestFlight':'Zum App Store',aktion:'store',spaeter:'Später'});
  else if(mobil&&!installiert)S.push({id:'app',bild:'',t:'SVBSC auf den Startbildschirm',
    x:i1IOS()?'Öffne SVBSC in Safari. Tippe auf Teilen und wähle „Zu Home-Bildschirm hinzufügen“. Falls angeboten, aktiviere „Als Web-App öffnen“.':'Öffne im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
    hinweis:'Öffne danach das Vereinssymbol. Dort kannst du die Mitteilungen für Training und Spiel einschalten.',los:'Verstanden'});
  if((installiert||!mobil)&&W94.push!=='on')S.push({id:'push',bild:'',t:'Mitteilungen erlauben',
    x:'So erreichen dich Trainingsabfragen, kurzfristige Änderungen und Erinnerungen auf diesem Gerät.',
    hinweis:W94.push==='denied'?svPushHinweis():W94.push==='unsupported'?'Dieses Gerät unterstützt hier keine Mitteilungen. Deine Termine findest du in der Vereins-App.':W94.push==='unknown'?'Der Status ist gerade nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.':'Tippe auf „Mitteilungen erlauben“ und bestätige die Nachfrage auf deinem Gerät.',
    los:W94.push==='unsupported'?'Weiter':W94.push==='denied'||W94.push==='unknown'?'Status prüfen':'Mitteilungen erlauben',
    aktion:W94.push==='unsupported'?null:W94.push==='denied'||W94.push==='unknown'?'status':'push',spaeter:W94.push==='unsupported'?null:'Später'});
  if(!W94.mobilAuto)S.push({id:'fertig',bild:'',t:'Deine Vereins-App',x:'Unter Start siehst du deine offenen Anfragen. Alle Trainings- und Spieltermine findest du im Kalender.',los:'Zur Startseite'});
  return S;
}
function w94Zeig(){
  const s = W94.S[W94.i]; let el = document.getElementById('w94');
  if(!s){ if(el) el.remove(); W94.offen = false; document.body.classList.remove('w94-offen'); return; }
  if(!el){ el = document.createElement('div'); el.id = 'w94'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Willkommen'); document.body.appendChild(el); }
  el.innerHTML = `<div class="w-in" data-w="${svEsc(s.id)}"><div class="w-sch">${W94.S.map((_, i) => `<i class="${i <= W94.i ? 'an' : ''}"></i>`).join('')}</div>
    ${s.hand && window.SVBC && SVBC.hand ? `<div class="w-bild hand">${SVBC.hand('willkommen', { delay:.2, label:'Willkommen' })}</div>` : ''}<h2 tabindex="-1">${svEsc(s.t)}</h2><p>${svEsc(s.x)}</p>
    ${s.punkte ? `<ul>${s.punkte.map(p => `<li><span><b>${svEsc(p[0])}.</b> ${svEsc(p[1])}</span></li>`).join('')}</ul>` : ''}
    ${s.hinweis ? `<p style="font-size:14.5px">${svEsc(s.hinweis)}</p>` : ''}<p class="w-ok" id="w94ok" role="status" hidden></p>
    <div class="w-akt">${s.aktion==='store'?`<a class="btn" id="w94los" href="${svEsc(s114Link(W94.store))}" target="_blank" rel="noopener">${svEsc(s.los)}</a>`:`<button type="button" class="btn" id="w94los">${svEsc(s.los)}</button>`}${s.spaeter ? `<button type="button" class="w-leise" id="w94sp">${svEsc(s.spaeter)}</button>` : ''}</div></div>`;
  const weiter = () => { W94.i++; if(W94.i >= W94.S.length) w94Ende(); else w94Zeig(); };
  el.querySelector('#w94los').onclick = async ev => { const b = ev.currentTarget;
    if(s.aktion==='store'){ if(W94.mobilAuto){weiter();return;}const sp=el.querySelector('#w94sp');if(sp)sp.textContent='Weiter';return; }
    if(s.aktion==='push'||s.aktion==='status'){
      b.disabled=true;const skip=el.querySelector('#w94sp');if(skip)skip.disabled=true;
      const o=el.querySelector('#w94ok');o.hidden=true;
      try{
        if(s.aktion==='push')await svPushOn(false);
        W94.push=await svPushState();
      }catch(e){W94.push='unknown';}
      if(!el.isConnected||el.querySelector('#w94los')!==b)return;
      const an=W94.push==='on';
      if(an){
        if(W94.mobilAuto){weiter();return;}
        s.aktion=null;b.textContent='Weiter';o.textContent='Gerät für Mitteilungen registriert.';if(skip)skip.hidden=true;
      }else{
        s.aktion=W94.push==='off'?'push':W94.push==='unsupported'?null:'status';
        b.textContent=s.aktion==='push'?'Erneut einschalten':s.aktion==='status'?'Status prüfen':'Weiter';
        o.textContent=W94.push==='denied'?svPushHinweis():W94.push==='unknown'?'Der Status konnte nicht bestätigt werden. Prüfe die Verbindung und versuche es erneut.':W94.push==='unsupported'?'Dieses Gerät unterstützt hier keine Mitteilungen.':'Mitteilungen sind noch aus. Du kannst es erneut versuchen oder später unter „Mein Konto“ einschalten.';
      }
      o.hidden=false;o.style.color=an?'':'inherit';b.disabled=false;if(skip)skip.disabled=false;return;
    }
    weiter(); };
  const sp = el.querySelector('#w94sp'); if(sp) sp.onclick = weiter;
  try{ el.querySelector('h2').focus({ preventScroll:true }); }catch(e){}
}
async function w94Ende(){ const el = document.getElementById('w94'); if(el) el.remove(); W94.offen = false; document.body.classList.remove('w94-offen');
  if(window.__svbcOut||W94.uid!==SVU.id)return;
  try{if(W94.key)localStorage.setItem(W94.key,'1');}catch(e){}
  try{ if(!W94.kurz&&typeof o1Setzen === 'function') await o1Setzen({ 'w:fertig':true, 'w:am':Date.now(), 'w:wo':w94Nativ() ? 'store' : 'web' }); }catch(e){}
  try{ if(typeof o1Karte === 'function') o1Karte(); }catch(e){} }
async function w94Start(force){
  if(W94.offen) return; if(typeof SVU === 'undefined' || !SVU || !SVU.id) return;
  if(!force && navigator.webdriver && !window.W94_TEST) return;   // automatische Tests der anderen Runden laufen ohne den Ablauf, Runde 147 schaltet ihn ein
  // 0.99.13: den eigenen Stand sicher laden, bevor entschieden wird. Sonst kam der Ablauf bei langsamer Verbindung ein zweites Mal.
  let me = null; try{ if(typeof n2Meine === 'function') me = await n2Meine(); }catch(e){}
  if(!force && (!me || typeof me.lernen !== 'object' || me.lernen === null)){ W94.versuch = (W94.versuch || 0) + 1; if(W94.versuch <= 3) setTimeout(() => { try{ n2Meine(true).then(() => w94Start()); }catch(e){} }, 4000); return; }
  const L = (typeof o1L === 'function' && o1L()) || {};
  const installiert=w94Nativ()||i1App(), mobil=!!s114Geraet();
  // Der automatische Handyeinstieg hat in der installierten App nur den Push-Schritt.
  // Auch bei fehlendem Alt-Merker gelten Einmalanzeige, Lauf- und Dialogschutz.
  if(!force&&mobil&&installiert&&typeof pushEinstieg==='function'){
    pushEinstieg();
    return;
  }
  const key='sv_w94_eingerichtet:'+SVU.id+':'+(w94Nativ()?'nativ':installiert?'pwa':'browser');
  let gesehen=false;try{gesehen=localStorage.getItem(key)==='1';}catch(e){}
  if(!force&&((L['w:fertig']&&!mobil)||gesehen))return;
  if(!force&&document.querySelector('#overlay.open, #svnSperre, dialog[open]')){setTimeout(()=>w94Start(),4000);return;}
  if(W94.offen||W94.laedt)return;
  W94.laedt=true;
  const uid=SVU.id;
  try{
    W94.kurz=!!L['w:fertig']&&!force; W94.mobilAuto=mobil&&!force; W94.key=key; W94.uid=uid;
    W94.store=W94.mobilAuto&&installiert?'':typeof s114Offen==='function'?await s114Offen():'';
    if(!W94.store&&!installiert&&s114Geraet()==='android')W94.store='android-hilfe';
    W94.push=(installiert||!mobil)?await svPushState():'ios-install';
    if(typeof SVU==='undefined'||SVU?.id!==uid)return;
    if(W94.mobilAuto&&installiert&&(W94.push==='on'||W94.push==='unsupported')){await w94Ende();return;}
    if(!force&&document.querySelector('#overlay.open, #svnSperre, dialog[open]')){setTimeout(()=>w94Start(),4000);return;}
    w94Css();W94.S=w94Schritte();W94.i=0;W94.offen=true;
    document.body.classList.add('w94-offen');w94Zeig();
  }finally{W94.laedt=false;}
}
if(typeof svCockpit === 'function'){ const _ck94 = svCockpit; let einmal = false; svCockpit = function(){ const r = _ck94.apply(this, arguments); if(!einmal){ einmal = true; setTimeout(() => { try{ w94Start(); }catch(e){} }, 1800); } return r; }; }

/* =====================================================================
   Beta 0.99.10 · Deine Einsätze (144_helfer_konto.sql)
   Albert, 12.11.2026: „… die Helfer, dass die ihre Aufgaben, To-Dos kriegen.“
   Wer im Helferplan steht und ein Konto hat, sieht seine kommenden Einsätze oben auf der Startseite: Tag, Aufgabe, Spiel.
   Die Zusage kommt wenige Tage vorher als Frage (svm92.js). Hier steht nur, was ansteht und was schon beantwortet ist.
   Der Helferplan selbst bleibt, wo er gepflegt wird. Die Karte liest nur.
   ===================================================================== */
const E95 = { liste:[], geladen:0, laeuft:null };
function e95Css(){ if(document.getElementById('svm95css')) return; const s = document.createElement('style'); s.id = 'svm95css';
  s.textContent = `.e95{margin-bottom:14px}.e95 h3{margin:0 0 10px;font-size:17px}.e95-l{display:grid;gap:8px}
.e95-z{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:11px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.08))}
.e95-d{min-width:54px;text-align:center;font-variant-numeric:tabular-nums;line-height:1.15}.e95-d b{display:block;font-size:19px}.e95-d small{color:var(--ink2,#a9b3c7);font-size:12.5px;text-transform:uppercase;letter-spacing:.04em}
.e95-t{display:grid;gap:2px;min-width:0}.e95-t b{overflow-wrap:anywhere}.e95-t span{color:var(--ink2,#a9b3c7);font-size:14px;overflow-wrap:anywhere}
.e95-s{font-size:13px;font-weight:650;white-space:nowrap;padding:4px 10px;border-radius:999px;background:rgba(148,163,196,.14);color:var(--ink2,#a9b3c7)}
.e95-s.ja{background:rgba(62,207,142,.16);color:#3ecf8e}.e95-s.nein{background:rgba(255,107,107,.16);color:#ff8f8f}
.e95-f{margin:10px 0 0;color:var(--ink2,#a9b3c7);font-size:13.5px}
@media (max-width:480px){.e95-z{grid-template-columns:auto 1fr}.e95-s{grid-column:2;justify-self:start}}`;
  document.head.appendChild(s); }
async function e95Laden(force){
  if(!force && Date.now() - E95.geladen < 60000) return E95.liste;
  if(E95.laeuft) return E95.laeuft;
  E95.laeuft = (async () => {
    try{ const { data, error } = await SVB.sb.rpc('meine_einsaetze'); if(error) throw error; E95.liste = Array.isArray(data) ? data : []; }
    catch(e){ E95.liste = []; }
    E95.geladen = Date.now(); E95.laeuft = null; return E95.liste; })();
  return E95.laeuft;
}
function e95Tag(d){ try{ const t = new Date(d + 'T12:00:00'); return { wt:t.toLocaleDateString('de-DE', { weekday:'short' }).replace('.', ''), tm:String(t.getDate()).padStart(2, '0') + '.' + String(t.getMonth() + 1).padStart(2, '0') + '.' }; }catch(e){ return { wt:'', tm:String(d || '') }; } }
function e95Karte(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('e95Karte');
  if(!E95.liste.length){ if(k) k.remove(); return; }
  e95Css();
  if(!k){ k = document.createElement('section'); k.id = 'e95Karte'; k.className = 'card e95'; k.setAttribute('aria-label', 'Deine Einsätze'); }
  // direkt unter den offenen Fragen, sonst unter der Begrüßung
  const fr = document.getElementById('frKarte'), hello = document.getElementById('svHello');
  const nach = (fr && fr.parentNode === home) ? fr : ((hello && hello.parentNode === home) ? hello : null), soll = nach ? nach.nextSibling : home.firstChild;
  if(soll !== k) home.insertBefore(k, soll);
  const L = E95.liste.slice(0, 5), mehr = E95.liste.length - L.length;
  k.innerHTML = `<h3>${E95.liste.length === 1 ? 'Dein nächster Einsatz' : 'Deine Einsätze'}</h3><div class="e95-l">${L.map(e => { const t = e95Tag(e.datum);
    const st = e.antwort === 'ja' ? ['ja', 'Zugesagt'] : e.antwort === 'nein' ? ['nein', 'Abgesagt'] : ['', 'Eingeplant'];
    return `<div class="e95-z" data-e95="${svEsc(e.datum)}"><div class="e95-d"><small>${svEsc(t.wt)}</small><b>${svEsc(t.tm)}</b></div>
      <div class="e95-t"><b>${svEsc(e.titel || e.aufgabe)}</b>${e.spiel ? `<span>${svEsc(e.spiel)}</span>` : ''}</div><span class="e95-s ${st[0]}">${st[1]}</span></div>`; }).join('')}</div>
    <p class="e95-f">${mehr > 0 ? `Dazu ${mehr === 1 ? 'kommt ein weiterer Einsatz' : 'kommen ' + mehr + ' weitere Einsätze'}. ` : ''}Ein paar Tage vorher fragen wir kurz nach, ob es bei dir klappt.</p>`;
}
async function e95Zeig(force){ try{ if(typeof SVU === 'undefined' || !SVU || !SVU.id) return; await e95Laden(force); e95Karte(); }catch(e){} }
if(typeof svCockpit === 'function'){ const _ck95 = svCockpit; svCockpit = function(){ const r = _ck95.apply(this, arguments); try{ e95Karte(); e95Zeig(); }catch(e){} return r; }; }
// Nach einer Antwort auf eine Frage stimmt der Stand in der Karte sofort
if(typeof svFrageAntwort === 'function'){ const _fa95 = svFrageAntwort; svFrageAntwort = async function(){ const r = await _fa95.apply(this, arguments); try{ if(r) e95Zeig(true); }catch(e){} return r; }; }

// Für die Leitung, in der Karte „App-Test“: Wer im Helferplan steht, gehört zu welchem Konto?
// Eindeutige Fälle (gleiche E-Mail, gleicher Name) verbindet der Server von selbst. Der Rest braucht einen Tipp.
async function e95Admin(k){
  if(!k || k.querySelector('.e95-adm')) return;
  const { data, error } = await SVB.sb.rpc('einsatz_personen'); if(error || !data) return;
  const P = data.personen || [], K = data.konten || []; if(!P.length || !K.length) return;
  const nm = id => (K.find(x => x.id === id) || {}).name || '';
  const box = document.createElement('div'); box.className = 'at-st at-sp e95-adm';
  box.innerHTML = `<b>Helferplan und Konten <span style="font-weight:400;color:var(--ink2,#a9b3c7)">${P.filter(x => x.konto).length} von ${P.length} verbunden</span></b>
    <p class="note" style="margin:0">Wer verbunden ist, sieht seine Einsätze auf der Startseite und bekommt sie ein paar Tage vorher als Frage mit Zusagen und Absagen aufs Handy. Eine Absage landet bei der Leitung.</p>
    ${P.map(x => `<div class="at-r" data-e95p="${svEsc(x.key)}"><span style="flex:1;min-width:140px"><b>${svEsc(x.name || '')}</b> <small style="color:var(--ink2,#a9b3c7)">${x.einsaetze} ${x.einsaetze === 1 ? 'Einsatz' : 'Einsätze'}</small>${x.konto ? ` <small style="color:#3ecf8e">Konto: ${svEsc(nm(x.konto))}</small>` : ''}</span>
      <select data-e95sel aria-label="Konto zu ${svEsc(x.name || '')}" style="min-height:44px;max-width:230px"><option value="">kein Konto</option>${K.map(c => `<option value="${svEsc(c.id)}"${c.id === x.konto ? ' selected' : ''}>${svEsc(c.name || '')}</option>`).join('')}</select>
      <button type="button" class="btn sm ghost" data-e95set>Speichern</button></div>`).join('')}`;
  k.appendChild(box);
  box.querySelectorAll('[data-e95p]').forEach(z => z.querySelector('[data-e95set]').onclick = async ev => { const b = ev.currentTarget; b.disabled = true;
    try{ const u = z.querySelector('[data-e95sel]').value || null;
      const { data:r, error:e } = await SVB.sb.rpc('einsatz_person_setzen', { p_key:z.dataset.e95p, p_user:u }); if(e) throw e;
      kToast(u ? `✓ Verbunden${r && r.fragen ? ', ' + r.fragen + (r.fragen > 1 ? ' Fragen sind' : ' Frage ist') + ' raus' : ''}` : '✓ Verbindung gelöst');
      E95.geladen = 0; if(typeof at93Karte === 'function') await at93Karte(); }
    catch(e){ b.disabled = false; kToast('⚠️ ' + String((e && e.message) || e)); } });
}
if(typeof at93Spieler === 'function'){ const _sp95 = at93Spieler; at93Spieler = async function(k){ try{ await _sp95.apply(this, arguments); }catch(e){} try{ await e95Admin(k); }catch(e){} }; }

/* =====================================================================
   Beta 0.99.13 · Spielerkonto (147_spielerkonto.sql)
   Albert, 13.11.2026: „Ich will ein bisschen die Ernsthaftigkeit rauskriegen aus dem Thema Strafenkatalog. Top 3, wer im Monat
   am meisten hat, im Jahr, All-Time. Für die Spieler ein Konto, wo die ihre Strafen sehen und was die aktuell haben, in einem
   schönen Dashboard. Eine Strafe hinterfragen, dann kriegt der Julian ein Pop-up. Und die Trainingsbeteiligung als eigenen Score.“
   - Spieler (Konto ist einem Spieler zugeordnet): eigener Stand, Strafen, Siegprämien, Trainingsbeteiligung, Ehrentitel.
   - Bestenlisten sieht nur die eigene Mannschaft, das Trainerteam beide.
   - Kassenwarte prüfen hinterfragte Strafen. Admin und Vorstand sehen die Prämien der Mannschaft und haken Auszahlungen ab.
   Gerechnet wird auf dem Server. Hier wird nur gezeigt.
   ===================================================================== */
const SK96 = { d:null, geladen:0, laeuft:null, team:null, zeit:'monat', liste:null, pruef:null, praem:null };
const SK96_ZEIT = { monat:'Dieser Monat', saison:'Saison', immer:'All-Time' };
const sk96E = v => svEsc(v == null ? '' : String(v));
const sk96Eur = v => (Math.round((+v || 0) * 100) / 100).toLocaleString('de-DE', { style:'currency', currency:'EUR' });
const sk96Kst = v => { const n = +v || 0; return n === 1 ? '1 Kasten' : n.toLocaleString('de-DE') + ' Kästen'; };
const sk96Wert = b => b.einheit === 'kasten' ? sk96Kst(b.betrag) : sk96Eur(b.betrag);
const sk96Tag = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '.' + m[2] + '.' : String(d || ''); };
const sk96TeamT = t => t === '2' ? '2. Mannschaft' : '1. Mannschaft';
const sk96Ruhig = () => { try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return true; } };

function sk96Css(){ if(document.getElementById('svm96css')) return; const s = document.createElement('style'); s.id = 'svm96css';
  s.textContent = `#panel-spielerkonto{display:none}#panel-spielerkonto.active{display:block}
.sk-wrap{display:grid;gap:14px;max-width:860px}.sk-wrap h3{margin:0 0 10px;font-size:17px}.sk-wrap .note{margin:0;color:var(--ink2);font-size:13.5px;line-height:1.5}
.sk-held{display:grid;gap:16px}.sk-saldo small{display:block;color:var(--ink2);font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.sk-saldo b{display:block;font-size:44px;line-height:1.05;letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin:4px 0}
.sk-saldo b.plus{color:var(--green,#1a8f55)}.sk-saldo b.minus{color:var(--red,#d14343)}.sk-saldo span{color:var(--ink2);font-size:13.5px}
.sk-kacheln{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.sk-k{padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1));display:grid;gap:2px}
.sk-k small{color:var(--ink2);font-size:12.5px}.sk-k b{font-size:22px;font-variant-numeric:tabular-nums}.sk-k i{font-style:normal;color:var(--ink2);font-size:12.5px}
.sk-titel{display:flex;gap:8px;flex-wrap:wrap}.sk-chip{display:inline-flex;gap:6px;align-items:center;padding:6px 12px;border-radius:999px;background:rgba(234,179,8,.16);color:var(--ink);font-size:13.5px;font-weight:650}
