  let saving=false;
  const ta=M.querySelector('#s117n'), ok=M.querySelector('#s117ok'), h=M.querySelector('#s117h'), f=M.querySelector('#s117f');
  const ew=M.querySelector('#s117e'), ek=M.querySelector('#s117ek'), ges=()=>S117.grund==='krank'||S117.grund==='verletzt'; ek.onchange=()=>pruef();   // 0.99.326: Gesundheitsgründe nur mit Einwilligung
  const pruef=()=>{ const privat=S117.grund==='privat', n=ta.value.trim().length; h.textContent=privat?'(bei Privat bitte ein paar Worte, mindestens 10 Zeichen)':'(freiwillig)'; ew.hidden=!ges(); ok.disabled=saving||!S117.grund||(privat&&n<10)||(ges()&&!ek.checked); };
  M.querySelectorAll('[data-s117g]').forEach(b=>b.onclick=()=>{ if(saving||!aktiv())return; if(S117.grund!==b.dataset.s117g)ek.checked=false; S117.grund=b.dataset.s117g; M.querySelectorAll('[data-s117g]').forEach(x=>{ const an=x===b; x.classList.toggle('on',an); x.setAttribute('aria-pressed',an?'true':'false'); }); f.hidden=true; pruef(); if(S117.grund==='privat')ta.focus(); });
  ta.oninput=pruef;
  const zu=()=>{ try{ document.getElementById('svClose').click(); }catch(e){ try{ closeModal(); }catch(x){} } };
  const neu=()=>{ try{ if(typeof frLaden==='function')frLaden(true).then(()=>{ try{ frKarte(); }catch(e){} }); }catch(e){} try{ if(svCurTab()==='kalender'&&typeof kalRender==='function')kalRender(); }catch(e){} };
  const senden=async zusage=>{
    if(saving||!aktiv()||(!zusage&&ok.disabled))return;
    saving=true;f.hidden=true;
    const action=zusage?ja:ok,label=action.textContent;
    action.textContent='Speichert …';
    panel.setAttribute('aria-busy','true');
    const controls=panel.querySelectorAll('button,textarea,input');
    controls.forEach(el=>el.disabled=true);
    try{
      const r=zusage?await SVB.sb.rpc('frage_antwort',{p_id:id,p_wert:'ja',p_via:'app'}):
        await SVB.sb.rpc('frage_grund2',{p_id:id,p_grund:S117.grund,p_notiz:ta.value.trim()||null,p_gesund_ok:ges()&&ek.checked});
      if(r.error)throw r.error;
    }catch(e){
      if(!aktiv())return;
      saving=false;controls.forEach(el=>el.disabled=false);pruef();
      panel.removeAttribute('aria-busy');action.textContent=label;
      f.textContent='Speichern nicht bestätigt. Bitte erneut versuchen.';f.hidden=false;return;
    }
    if(!aktiv())return;
    zu();kToast(zusage?'Danke, du bist dabei.':'Absage ist gespeichert. Dein Trainer sieht den Grund.');
    try{S117.fertig?.(zusage?'ja':'nein')}catch(e){}
    neu();
  };
  ok.onclick=()=>senden(false);
  ja.onclick=()=>senden(true);
  return M;
}
// Öffnet das Fenster, wenn die Frage einen Grund braucht. Gibt zurück, ob es das getan hat.
async function s117AbsageWenn(id,fertig,aktiv,termin){
  const noetig=await s117Noetig(id);
  if(aktiv&&!aktiv())return true;
  if(!noetig)return false;
  s117Absage(id,fertig,termin);return true;
}

// Alle Wege zur Antwort laufen über svFrageAntwort (Startseite, Mitteilung in der App)
{ const _fa117=svFrageAntwort; svFrageAntwort=async function(id,wert,via){
  if(wert==='nein'&&via!=='push'){
    const uid=frAbgleich(),pending=FR.laeuft,key=String(id);
    const dialog=()=>document.querySelector('#overlay.open #modal')?.firstElementChild;
    const vorher=dialog();
    const active=()=>uid&&uid===frKonto()&&pending===FR.laeuft&&dialog()===vorher;
    if(!uid||pending.has(key))return false;
    pending.add(key);
    frBusy(document.querySelector(`.fr-z[data-fr="${CSS.escape(key)}"]`),true);
    try{ if(await s117AbsageWenn(id,null,active)||!active())return false; }catch(e){ if(active())kToast('Absage nicht gesendet. Bitte erneut versuchen.');return false; }
    finally{pending.delete(key);if(pending===FR.laeuft)frBusy(document.querySelector(`.fr-z[data-fr="${CSS.escape(key)}"]`),false)}
  }
  const owner=typeof SVU==='undefined'?null:SVU?.id;
  const ziel=typeof FR==='undefined'?null:FR.ziel;
  const ok=await _fa117.apply(this,arguments);
  if(ok&&wert==='ja'&&via!=='push'){ try{ if(await s117Noetig(id))kToast('Danke, du bist dabei.'); }catch(e){} }
  // Nein direkt in der Mitteilung: Die Absage ist gespeichert, der Grund fehlt noch. Ist die App offen, gleich danach fragen.
  if(ok&&wert==='nein'&&via==='push'){ try{ if(document.visibilityState==='visible'&&owner&&SVU?.id===owner&&(!ziel||FR.ziel===ziel))s117AusAdresse('#absage='+id,true); }catch(e){} }
  return ok; }; }

// Aus der Mitteilung „Warum kannst du nicht?“: ./#absage=<Frage> (Tipp auf die Mitteilung, Adresse beim Start, Adresse im Lauf)
const S117_START=(()=>{ try{ return location.hash; }catch(e){ return ''; } })();
let s117Ziel=null;
function s117AusAdresse(h,direkt=false){
  const m=/^#?absage=([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/i.exec(String(h||''));
  if(!m)return false;
  const id=m[1].toLowerCase(),konto=()=>typeof SVU==='undefined'?null:SVU?.id;
  const offen=()=>{
    const panel=document.querySelector('#overlay.open #modal .s117');
    if(panel&&panel.dataset.konto!==konto()){panel.remove();return false}
    return panel?.dataset.frage===id;
  };
  if(offen()){s117Ziel=null;return true}
  if(s117Ziel?.id===id&&s117Ziel.owner===konto())return true;
  const ziel=s117Ziel={id,owner:konto()},start=Date.now();
  const wahl=typeof SVZ==='undefined'?null:SVZ.wahl;
  const los=async()=>{
    if(s117Ziel!==ziel)return;
    if(window.__svbcOut||(wahl&&SVZ.wahl!==wahl)||(ziel.owner&&ziel.owner!==konto())){s117Ziel=null;return}
    const gate=document.getElementById('gate');
    if(typeof _remoteDone==='undefined'||!_remoteDone||!gate?.classList.contains('done')||!konto()){
      if(Date.now()-start<60000)setTimeout(los,400);else s117Ziel=null;
      return;
    }
    ziel.owner=konto();
    const dialog=()=>document.querySelector('#overlay.open #modal')?.firstElementChild;
    const vorher=dialog();
    const aktuell=()=>s117Ziel===ziel&&konto()===ziel.owner&&!window.__svbcOut&&(!wahl||SVZ.wahl===wahl)&&
      (!window.__SVBC_USER?.id||window.__SVBC_USER.id===ziel.owner)&&
      (!window.SVBC?.profile?.id||window.SVBC.profile.id===ziel.owner)&&dialog()===vorher;
    let timer;
    try{
      const [frage,noetig]=await Promise.race([
        Promise.all([SVB.sb.from('push_fragen').select('titel,frist,user_id').eq('id',id).eq('user_id',ziel.owner).eq('art','poll').maybeSingle(),s117Noetig(id)]),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),10000)})
      ]);
      if(!aktuell()||offen())return;
      if(frage.error)throw frage.error;
      const row=frage.data;
      if(!noetig||row?.user_id!==ziel.owner||(row.frist&&Date.parse(row.frist)<=Date.now())){
        if(!direkt)kToast('Diese Frage ist nicht mehr verfügbar.');return;
      }
      s117Absage(id,null,{t:row.titel});
    }catch(e){
      if(!direkt&&aktuell())kToast('Frage nicht geladen. Öffne die Mitteilung erneut.');
    }finally{
      clearTimeout(timer);
      if(s117Ziel===ziel)s117Ziel=null;
    }
  };
  void los();return true;
}
if(typeof svZiel==='function'){ const _z117=svZiel; svZiel=function(h){ if(s117AusAdresse(h))return Promise.resolve(true); return _z117.apply(this,arguments); }; }
window.addEventListener('hashchange',e=>{ let h=''; try{ h=new URL(e.newURL).hash; }catch(x){ h=location.hash; }
  if(/^#absage=/.test(h)){ try{ history.replaceState(history.state,'',location.pathname+location.search); }catch(x){} s117AusAdresse(h); } });
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{ const t=e.data&&e.data.svbcZiel; if(typeof t==='string')s117AusAdresse(t); });
if(/^#absage=/.test(S117_START))s117AusAdresse(S117_START);

(function(){ try{ const s=document.createElement('style'); s.id='svm117css'; s.textContent="/* Beta 0.99.66 · Absage mit Grund */\n.s117 h2{margin:0 0 6px;}\n.s117-g{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 16px;}\n.s117-g .chip{min-height:44px;padding:10px 14px!important;font-size:15px;}\n.s117 .btnrow .btn{min-height:46px;}\n.s117-l{display:block;font-weight:700;font-size:14px;margin:0 0 6px;} .s117-l small{font-weight:500;opacity:.75;}\n.s117 textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.4));background:var(--card,transparent);color:inherit;resize:vertical;}\n.s117-f{margin:10px 0 0;color:#dc2626;font-size:14px;}\n.s117 .btnrow{margin-top:16px;}\n\n.s117-e{align-items:flex-start;margin:0 0 12px;line-height:1.4;} .s117-e[hidden]{display:none;} .s117-e input{margin-top:2px;}\n\nhtml body #modal:has(>.s117){background:#172021!important;color:#f6faf8!important;padding:0!important;overflow-y:auto;max-width:min(100%,520px)!important;margin-inline:auto;position:relative}\n#modal .s117{padding:0 16px 18px;font:500 15px/1.4 InterV,system-ui}\n#modal .s117 header{margin:0 -16px 14px;padding:58px 16px 16px;background:linear-gradient(0deg,#172021 0%,#101b1dbd 55%,#101b1d3d),url('partner/stadion-rasen.webp') center 58%/cover}\n#modal:has(>.s117) #svClose{position:absolute;right:10px;top:8px;min-width:44px;min-height:44px}\n#modal .s117 header p{text-wrap:balance;font-size:13px;font-weight:650;color:#d4e9cb;margin:0 0 6px;overflow-wrap:anywhere}\n#modal .s117 header h2{color:#fff;font:800 clamp(26px,7vw,34px)/1.04 BarlowC,system-ui;margin:0;text-wrap:balance}\n#modal .s117 .note,#modal .s117-l small{color:#c6d3d0;opacity:1;font-size:14px}\n#modal .s117-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n#modal .s117-g button.chip,#modal .s117 .btnrow button.btn{\n border:1px solid #ffffff20!important;border-radius:13px!important;background:#263334!important;\n color:#f6faf8!important;padding:9px 5px!important;font:600 14px/1.25 InterV,system-ui!important;\n white-space:normal!important;text-wrap:balance;min-height:46px;justify-content:center;text-align:center\n}\n#modal .s117-g button.chip.on,#modal .s117 #s117ok{background:#c9e6bd!important;color:#14251e!important}\n#modal .s117 button:disabled{opacity:.55}\n#modal .s117 textarea{background:#101718;color:white;min-height:60px;height:4.4em}\n#modal .s117 .btnrow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#modal .s117-f{color:#ffb69e}\n#modal .s117-e{padding:8px 0;font-size:14px}\n@media(prefers-reduced-motion:no-preference){\n #modal .s117-g button.chip{transition:background-color .16s ease,color .16s ease,transform .16s ease}\n #modal .s117-g button.chip:active{transform:scale(.97)}\n}\n"; document.head.appendChild(s); }catch(e){} })();
/* ===== Beta 0.99.68 · Partner: geplante Termine, Kalender, Verlauf mit Namen =====
   Wunsch aus dem Partner-Team (17.11.2026):
   1. Ein vereinbarter Termin lässt sich schon eintragen. Er steht bei der Firma unter „Geplant“, in der Firmenliste, in der Zentrale
      und im Kalender der Abteilung (Sicht: Partner-Team). Als Gespräch zählt er erst, wenn der Tag da ist (spoGespr in svm26).
   2. Reiter „Kalender“ im Partner-Bereich: Termine, Fristen, Vertragsabläufe und offene Zahlungen in einer Liste, dazu der Rückblick
      „Wer war wann wo“ über alle Firmen.
   3. Verlauf der Firma: wer eingetragen hat, wer dabei war, Uhrzeit und Ort. Notizen lassen sich nachtragen.
   4. Im Kalender der Abteilung gibt es die Auswahl „Partner“.
   Server: 189_partner_termine.sql (Spalten zeit, ort, dabei, event; der Termin im Kalender entsteht von selbst). */
const S118 = { namen:{}, nt:0, f:'alle', rueck:false };
const S118_ART = { termin:['cal', 'Termin'], kal:['cal', 'Termin'], frist:['clock', 'Wiedervorlage'], aufgabe:['check', 'Aufgabe'], vertrag:['file', 'Vertrag'], zahlung:['info', 'Zahlung'] };
const S118_FILTER = [['alle', 'Alles'], ['termin', 'Termine'], ['frist', 'Fristen'], ['vertrag', 'Verträge'], ['zahlung', 'Zahlungen']];
const S118_WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], S118_MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const s118E = s => svEsc(s == null ? '' : String(s));
function s118Tag(d){ const x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return S118_WT[x.getDay()] + '., ' + String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '.'; }
function s118Wann(k){ return s118Tag(k.am) + (k.zeit ? ', ' + k.zeit + ' Uhr' : ''); }
function s118Name(id){ return id && S118.konto && spoAktuell(S118.konto) && S118.namen[id] ? S118.namen[id] : ''; }
function s118Firma(id){ const x = (SPO.S || []).find(s => s.id === id); return x ? x.firma : 'Firma'; }
function s118Geplante(sid){ return (SPO.K || []).filter(k => spoGeplant(k) && (!sid || k.sponsor === sid)).sort((a, b) => (String(a.am) + (a.zeit || '')).localeCompare(String(b.am) + (b.zeit || ''))); }
function s118Gespraech(a){ return a === 'treffen' || a === 'anruf'; }
// Der Kalender der Abteilung hat die Termine im Speicher: nach einer Änderung im Hintergrund neu holen
function s118KalNeu(){ try{ if(typeof KAL !== 'undefined' && KAL.loaded && typeof kalLoad === 'function') Promise.resolve(kalLoad(undefined, undefined, true)).catch(() => {}); }catch(e){} }

/* ---------- Namen: wer hat eingetragen ---------- */
async function s118NamenLaden(force){
  const konto=spoKonto();
  if(S118.konto!==konto)Object.assign(S118,{konto,namen:{},nt:0});
  if(!konto.uid||!spoDarf('sponsoring'))return;
  if(konto.namenLaden)return konto.namenLaden;
  if(!force && S118.nt && Date.now() - S118.nt < 300000) return;
  konto.namenLaden=Promise.resolve().then(async()=>{
    if(!spoAktuell(konto)||!spoDarf('sponsoring'))return;
    const namen=await svtRpc('partner_namen', {});
    if(!spoAktuell(konto)||!spoDarf('sponsoring'))return;
    S118.namen=namen||{};S118.nt=Date.now();
  }).catch(e=>{if(spoAktuell(konto))console.warn('Partner: Namen',e);})
    .finally(()=>{konto.namenLaden=null;});
  return konto.namenLaden;
}
if(typeof spoLoad === 'function'){ const _l = spoLoad; spoLoad = async function(){
  const konto=spoKonto(),r=await _l.apply(this,arguments);
  if(spoAktuell(konto))await s118NamenLaden();
  return r;
}; }

/* ---------- Firmenzeilen: nächster Termin als Hinweis ---------- */
function s118Marken(R){
  if(!R || typeof SPO === 'undefined' || !SPO.K) return;
  R.querySelectorAll('[data-pzakte]').forEach(z => { if(z.querySelector('.s118-chip')) return;
    const k = s118Geplante(z.dataset.pzakte)[0]; if(!k) return; const t = z.querySelector('.pz-zt'); if(!t) return;
    const c = document.createElement('span'); c.className = 'pz-tipp s118-chip'; c.innerHTML = SVI('cal') + ' ' + s118E((SPO_ART[k.art] || SPO_ART.sonst)[1] + ' am ' + s118Wann(k)); t.appendChild(c); });
}
if(typeof spoListeZeilen === 'function'){ const _z = spoListeZeilen; spoListeZeilen = function(B){ const r = _z.apply(this, arguments); try{ s118Marken(B); }catch(e){ console.warn('Partner: Terminhinweis', e); } return r; }; }

/* ---------- Zentrale: anstehende Termine ganz oben ---------- */
function s118Zentrale(B){
  if(!B || !B.isConnected) return; const alt = B.querySelector('.s118-next'); if(alt) alt.remove();
  const L = s118Geplante(); s118Marken(B); if(!L.length) return;
  const p = B.querySelector('.pz-papier'); if(!p) return;
  const s = document.createElement('section'); s.className = 'pz-papier s118-next';
  s.innerHTML = `<h3 class="pz-h2">Anstehende Termine</h3><div class="s118-liste">${L.slice(0, 4).map(k => s118Zeile({ art:'termin', d:k.am, k, sponsor:k.sponsor })).join('')}</div>
    <p class="s118-fuss"><button type="button" class="pz-b2" id="s118Zk">${SVI('cal')} ${L.length > 4 ? 'Alle ' + L.length + ' Termine im Kalender' : 'Zum Kalender'}</button></p>`;
  p.parentNode.insertBefore(s, p);
  s.querySelector('#s118Zk').onclick = () => spoWechsel('termine');
  s118Draht(s);
}
if(typeof pzRender === 'function'){ const _p = pzRender; pzRender = async function(B){ const r = await _p.apply(this, arguments); try{ if(SPO.view === 'zentrale') s118Zentrale(B); }catch(e){ console.warn('Partner: Termine in der Zentrale', e); } return r; }; }

/* ---------- Akte der Firma: Geplant, Formular, Verlauf ---------- */
function s118Felder(k, mitDatum){
  const g = s118Gespraech(k.art);
  return `${mitDatum ? `<label>Datum<input type="date" data-s118f="am" value="${s118E(k.am || svtHeute())}"></label>` : ''}
    <label class="s118-nurg"${g ? '' : ' hidden'}>Uhrzeit<input type="time" data-s118f="zeit" value="${s118E(k.zeit || '')}"></label>
    <label class="s118-nurg s118-breit"${g ? '' : ' hidden'}>Ort<input type="text" data-s118f="ort" maxlength="120" placeholder="Zum Beispiel bei der Firma oder im Sportheim" value="${s118E(k.ort || '')}"></label>
    <label class="s118-nurg s118-breit"${g ? '' : ' hidden'}>Wer ist dabei<input type="text" data-s118f="dabei" maxlength="200" placeholder="Von uns und von der Firma" value="${s118E(k.dabei || '')}"></label>`;
}
function s118Lesen(R, art){
  const v = n => { const e = R.querySelector('[data-s118f="' + n + '"]'); return e ? e.value.trim() : ''; }, o = {};
  if(R.querySelector('[data-s118f="am"]')) o.am = v('am') || svtHeute();
  if(s118Gespraech(art)){ o.zeit = /^\d\d:\d\d$/.test(v('zeit')) ? v('zeit') : null; o.ort = v('ort') || null; o.dabei = v('dabei') || null; }
  if(R.querySelector('[data-s118f="notiz"]')) o.notiz = v('notiz') || null;
  return o;
}
function s118Eintrag(k, geplant){
  const a = (SPO_ART[k.art] || SPO_ART.sonst), wer = s118Name(k.von), darf = ['mail', 'anruf', 'treffen', 'brief', 'whatsapp', 'angebot'].includes(k.art);
  const offen = !geplant && s118Gespraech(k.art) && !k.notiz && k.am >= kalAdd(svtHeute(), -30);
  const unten = [k.dabei ? 'Dabei: ' + k.dabei : '', wer ? 'eingetragen von ' + wer : ''].filter(Boolean).join(' · ');
  return `<div class="s118-e${geplant ? ' gepl' : ''}" data-s118k="${s118E(k.id)}"><span>${geplant ? s118E(s118Tag(k.am)) : spoDat(k.am)}</span>
    <b><i class="spo-ai">${spoArtIc(k.art)}</i> ${s118E(a[1])}${k.zeit ? ', ' + s118E(k.zeit) + ' Uhr' : ''}${k.ort ? ' · ' + s118E(k.ort) : ''}</b>
    ${k.kontakt_paket ? `<small>${s118E(k.kontakt_paket)} · ${s118E(k.kontakt_stand)}</small>` : ''}${k.notiz ? `<em>${s118E(k.notiz)}</em>` : ''}${unten ? `<small>${s118E(unten)}</small>` : ''}
    ${darf ? `<div class="s118-akt">${offen ? `<button type="button" class="s118-wie" data-s118ed>Wie war es? Notiz nachtragen</button>` : `<button type="button" data-s118ed>${geplant ? 'Ändern' : k.notiz ? 'Bearbeiten' : 'Notiz nachtragen'}</button>`}${geplant ? `<button type="button" data-s118ab>Absagen</button>` : ''}</div>` : ''}</div>`;
}
function s118Paket(k={}){
    const stage=document.createElement('div');stage.className='pzStufe';stage.hidden=true;
    stage.innerHTML='<label>Paket<select><option value="">Kein Paket</option><option>1896</option><option>Premium</option><option>Club 496</option><option>Supporter</option></select></label><label>Gesprächsstand<select disabled><option>Angesprochen</option><option>Mündliche Zusage</option><option>Kein Interesse</option></select></label>';
    const [tier,result]=stage.querySelectorAll('select');
    tier.onchange=()=>{result.disabled=!tier.value;result.selectedIndex=0};
    tier.value=k.kontakt_paket||'';tier.onchange();
    if(tier.value&&k.kontakt_stand)result.value=k.kontakt_stand;
    return {stage,tier,result};
}
function s118Akte(id){
  const M = document.querySelector('#modal .spo-akte'); if(!M || M.dataset.s118) return; M.dataset.s118 = '1';
  const x = SPO.S.find(s => s.id === id); if(!x) return;
  const K = SPO.K.filter(k => k.sponsor === id), G = s118Geplante(id), V = K.filter(k => !spoGeplant(k));
  const neu = async () => { s118KalNeu(); await spoLoad(true); spoSponsor(id); spoBody(); };
  // Formular: Uhrzeit, Ort und „Wer ist dabei“ für Anruf und Treffen
  const kn = M.querySelector('#spoKN'), kns = M.querySelector('#spoKNs'), kd = M.querySelector('#spoKNd');
  if(kn && kns && kd){
    const z = document.createElement('div'); z.className = 's118-form'; z.innerHTML = s118Felder({ art:'treffen' }, false) + '<p class="s118-hin" id="s118Hin"></p>'; kn.appendChild(z);
    const {stage,tier,result}=s118Paket();
    kn.insertBefore(stage,kns);
    const art = () => { const b = M.querySelector('[data-spoka].on'); return b ? b.dataset.spoka : null; };
    const stand = () => { const a = art(), g = s118Gespraech(a), zuk = g && kd.value > svtHeute();
      stage.hidden=kd.value>svtHeute()||!['anruf','treffen','mail','brief','whatsapp','angebot'].includes(a);
      if(stage.hidden){tier.value='';tier.onchange()}
      z.querySelectorAll('.s118-nurg').forEach(e => { e.hidden = !g; });
      z.querySelector('#s118Hin').textContent = !g ? '' : zuk ? 'Der Termin steht dann im Kalender. Als Gespräch zählt er, sobald der Tag da ist.' : 'Für einen vereinbarten Termin einfach ein Datum in der Zukunft wählen.';
      kns.textContent = zuk ? 'Termin eintragen' : 'Eintragen'; };
    M.querySelectorAll('[data-spoka]').forEach(b => b.addEventListener('click', () => setTimeout(stand, 0))); kd.addEventListener('change', stand); kd.addEventListener('input', stand);
    kns.onclick = () => paEinmal(kns, async () => { const a = art(); if(!a){ kToast('Bitte zuerst wählen, wie ihr Kontakt hattet: Mail, Anruf, Treffen, WhatsApp, Brief oder Angebot.'); return; }
      try{ const am = kd.value || svtHeute(), zuk = s118Gespraech(a) && am > svtHeute();
        const text=M.querySelector('#spoKNt').value.trim();
        const zeile = Object.assign({ sponsor:id, art:a, am, notiz:text||null }, s118Lesen(z, a));
        if(!stage.hidden&&tier.value&&am<=svtHeute()&&['anruf','treffen','mail','brief','whatsapp','angebot'].includes(a)){
          zeile.kontakt_paket=tier.value;zeile.kontakt_stand=result.value;
        }
        const { error } = await SVB.sb.from('sponsor_kontakte').insert(zeile); if(error) throw error;
        if(x.status === 'idee' && (['mail', 'brief', 'whatsapp', 'anruf'].includes(a) || zuk)) await spoStatus(x, 'angeschrieben', false);
        if(a === 'angebot' && ['idee', 'angeschrieben', 'gespraech'].includes(x.status)) await spoStatus(x, 'angebot', false);
        if(a === 'treffen' && !zuk && ['idee', 'angeschrieben'].includes(x.status)) await spoStatus(x, 'gespraech', false);
        kToast(zuk ? '✓ Termin am ' + s118Wann(zeile) + ' eingetragen. Er steht im Kalender.' : '✓ ' + SPO_ART[a][1] + ' eingetragen'); await neu();
      }catch(e){ kToast('⚠️ ' + (e.message || e)); } }, 'Speichert …');
  }
  // Geplante Termine über dem Formular
  const kont = M.querySelector('.spo-kont');
  if(G.length && kont){ const g = document.createElement('div'); g.className = 's118-gepl'; g.innerHTML = `<h4 class="svt-h4">Geplant</h4>${G.map(k => s118Eintrag(k, true)).join('')}`; kont.parentNode.insertBefore(g, kont); }
  // Verlauf: nur, was schon war, mit Namen
  const log = M.querySelector('.spo-log'); if(log && V.length) log.innerHTML = V.map(k => s118Eintrag(k, false)).join('');
  if(log) log.classList.add('s118-log');
  // Bearbeiten und Absagen
  M.querySelectorAll('[data-s118k]').forEach(el => { const k = K.find(y => y.id === el.dataset.s118k); if(!k) return;
    const ed = el.querySelector('[data-s118ed]'), ab = el.querySelector('[data-s118ab]');
    if(ed) ed.onclick = () => { if(el.querySelector('.s118-ed')) return; const f = document.createElement('div'); f.className = 's118-ed s118-form';
      f.innerHTML = s118Felder(k, true) + `<label class="s118-breit">Was wurde besprochen<textarea data-s118f="notiz" maxlength="1000" rows="3" placeholder="Kurz für das Team: Stand, Zusagen, nächster Schritt">${s118E(k.notiz || '')}</textarea></label>
        <div class="btnrow"><button type="button" class="btn sm" data-s118sp>Speichern</button><button type="button" class="btn sm ghost" data-s118zu>Abbrechen</button></div>`;
      const edit=s118Paket(k),date=f.querySelector('[data-s118f="am"]');
      edit.stage.classList.add('s118-breit');f.insertBefore(edit.stage,f.querySelector('.btnrow'));
      const sync=()=>{edit.stage.hidden=(date?.value||svtHeute())>svtHeute()};
      date?.addEventListener('input',sync);sync();
      el.appendChild(f); const t = f.querySelector('textarea'); if(t && !spoGeplant(k)) t.focus();
      f.querySelector('[data-s118zu]').onclick = () => f.remove();
      const sp = f.querySelector('[data-s118sp]'); sp.onclick = () => paEinmal(sp, async () => { try{ const neuW = s118Lesen(f, k.art);
          const selected=(neuW.am||svtHeute())<=svtHeute()&&edit.tier.value;
          neuW.kontakt_paket=selected||null;neuW.kontakt_stand=selected?edit.result.value:null;
          const { error } = await SVB.sb.from('sponsor_kontakte').update(neuW).eq('id', k.id); if(error) throw error;
          // Das Treffen hat stattgefunden: Stand der Firma zieht nach
          if(k.art === 'treffen' && neuW.am <= svtHeute() && ['idee', 'angeschrieben'].includes(x.status)) await spoStatus(x, 'gespraech', false);
          kToast('✓ Gespeichert'); await neu(); }catch(e){ kToast('⚠️ ' + (e.message || e)); } }, 'Speichert …'); };
    if(ab) ab.onclick = () => { if(ab.dataset.sicher !== '1'){ ab.dataset.sicher = '1'; ab.textContent = 'Wirklich absagen?'; ab.classList.add('rot'); setTimeout(() => { if(ab.isConnected){ ab.dataset.sicher = ''; ab.textContent = 'Absagen'; ab.classList.remove('rot'); } }, 5000); return; }
      paEinmal(ab, async () => { try{ const { error } = await SVB.sb.from('sponsor_kontakte').delete().eq('id', k.id); if(error) throw error;
          await SVB.sb.from('sponsor_kontakte').insert({ sponsor:id, art:'sonst', notiz:('Termin am ' + s118Wann(k) + ' abgesagt').slice(0, 1000) });
          kToast('Termin abgesagt. Er ist aus dem Kalender.'); await neu(); }catch(e){ kToast('⚠️ ' + (e.message || e)); } }, 'Sagt ab …'); };
  });
}
if(typeof spoSponsor === 'function'){ const _s = spoSponsor; spoSponsor = function(id){ const r = _s.apply(this, arguments); try{ s118Akte(id); }catch(e){ console.warn('Partner: Akte mit Terminen', e); } return r; }; }

/* ---------- Reiter „Kalender“ im Partner-Bereich ---------- */
if(typeof SPO_REITER !== 'undefined' && !SPO_REITER.some(r => r[0] === 'termine')){ const i = SPO_REITER.findIndex(r => r[0] === 'zentrale'); SPO_REITER.splice(i < 0 ? 0 : i + 1, 0, ['termine', 'Kalender']); }
if(typeof spoBody === 'function'){ const _b = spoBody; spoBody = function(){ if(SPO.view === 'termine'){ const B = document.getElementById('spoB'); if(B) s118Kalender(B); return; } return _b.apply(this, arguments); }; }

function s118Eur(n){ try{ return Number(n).toLocaleString('de-DE', { style:'currency', currency:'EUR' }); }catch(e){ return n + ' €'; } }
// Alles, was im Partner-Bereich ein Datum hat
function s118Sammeln(){
  const h = svtHeute(), L = [], pe = (typeof PE !== 'undefined' && PE.d) || null;
  s118Geplante().forEach(k => L.push({ art:'termin', d:k.am, z:k.zeit || '', k, sponsor:k.sponsor }));
  // Termine für das Partner-Team aus dem Kalender der Abteilung, die nicht an einer Firma hängen
  const mit = new Set((SPO.K || []).map(k => k.event).filter(Boolean));
  if(typeof KAL !== 'undefined' && Array.isArray(KAL.items)) KAL.items.forEach(i => { if(i.k !== 'event' || i.d < h || mit.has(i.id)) return; const S = i.sicht || [];
    if(S.includes('sponsoring') || S.includes('g:partner')) L.push({ art:'kal', d:i.d, z:i.z || '', t:i.t, sub:[i.z ? i.z + ' Uhr' : '', i.ort || ''].filter(Boolean).join(' · '), kal:i.id }); });
  (SPO.S || []).forEach(x => { if(x.faellig && !['partner', 'abgesagt', 'pausiert'].includes(x.status)) L.push({ art:'frist', d:x.faellig, t:x.firma, sub:x.naechster || 'Wiedervorlage', sponsor:x.id }); });
  if(pe){
    (pe.aufgaben || []).forEach(a => { if(a.faellig) L.push({ art:'aufgabe', d:String(a.faellig).slice(0, 10), t:a.titel || 'Aufgabe', sub:a.sponsor ? s118Firma(a.sponsor) : '', sponsor:a.sponsor || null }); });
    (pe.vertraege || []).forEach(v => {
      if(['unterschrieben', 'aktiv'].includes(v.status) && v.ende && v.art !== 'spende') L.push({ art:'vertrag', d:v.ende, t:s118Firma(v.sponsor), sub:'Vertrag ' + v.nr + ' läuft aus' + (v.auto_verlaengerung ? ' (verlängert sich von selbst)' : ''), sponsor:v.sponsor });
      if(v.status === 'angebot' && v.angebot_bis) L.push({ art:'vertrag', d:v.angebot_bis, t:s118Firma(v.sponsor), sub:'Angebot ' + v.nr + ' gilt bis dahin', sponsor:v.sponsor }); });
    (pe.rechnungen || []).forEach(r => { if(r.status === 'offen' && r.faellig) L.push({ art:'zahlung', d:r.faellig, t:s118Firma(r.sponsor), sub:'Rechnung ' + r.nr + ' über ' + s118Eur(r.brutto) + ' fällig', sponsor:r.sponsor }); });
  }
  // Alte Verträge laufen zum 30.06. der letzten Saison aus
  (SPO.V || []).forEach(v => { if(v.status !== 'aktiv' || !/^\d\d/.test(String(v.beginn || ''))) return; const j = 2000 + (+String(v.beginn).slice(0, 2)) + (+v.saisons || 1);
    L.push({ art:'vertrag', d:j + '-06-30', t:s118Firma(v.sponsor), sub:'Alter Vertrag ' + v.nr + ' läuft aus', sponsor:v.sponsor }); });
  return L.sort((a, b) => (a.d + (a.z || '')).localeCompare(b.d + (b.z || '')));
}
function s118Zeile(e){
  const h = svtHeute(), a = S118_ART[e.art] || S118_ART.termin, spaet = e.d < h && e.art !== 'termin';
  let t = e.t, sub = e.sub || '';
  if(e.art === 'termin'){ const k = e.k; t = s118Firma(k.sponsor); sub = [(SPO_ART[k.art] || SPO_ART.sonst)[1] + (k.zeit ? ', ' + k.zeit + ' Uhr' : ''), k.ort || '', k.dabei ? 'Dabei: ' + k.dabei : ''].filter(Boolean).join(' · '); }
  const ziel = e.sponsor ? ` data-s118go="${s118E(e.sponsor)}"` : e.kal ? ` data-s118kal="${s118E(e.kal)}"` : '';
  return `<div class="s118-z a-${e.art}${spaet ? ' spaet' : ''}"${ziel}${ziel ? ' tabindex="0" role="button"' : ''}><span class="s118-d"><b>${s118E(String(e.d).slice(8, 10) + '.' + String(e.d).slice(5, 7) + '.')}</b>${s118E(S118_WT[new Date(e.d + 'T12:00:00').getDay()])}</span>
    <span class="s118-i" aria-hidden="true">${SVI(a[0])}</span><span class="s118-t"><b>${s118E(t)}</b><small>${s118E(sub)}</small>${e.art === 'termin' && e.k.notiz ? `<em>${s118E(e.k.notiz)}</em>` : ''}</span>
    <span class="s118-a">${s118E(spaet ? 'überfällig' : a[1])}</span></div>`;
}
function s118Draht(R){
  R.querySelectorAll('[data-s118go]').forEach(z => { const los = () => spoSponsor(z.dataset.s118go); z.onclick = los; z.onkeydown = e => { if(e.key === 'Enter') los(); }; });
  R.querySelectorAll('[data-s118kal]').forEach(z => { const los = () => { if(typeof kalDetail === 'function' && typeof kalItem === 'function' && kalItem(z.dataset.s118kal)) kalDetail(z.dataset.s118kal); else goTab('kalender'); }; z.onclick = los; z.onkeydown = e => { if(e.key === 'Enter') los(); }; });
}
function s118Rueckblick(){
  const L = (SPO.K || []).filter(k => s118Gespraech(k.art) && !spoGeplant(k)).slice(0, 60);
  if(!L.length) return '<p class="pz-leer">Noch kein Anruf und kein Treffen eingetragen. Sobald das Team Gespräche vermerkt, steht hier, wer wann bei wem war.</p>';
  return L.map(k => { const wer = s118Name(k.von); return `<div class="s118-z a-rueck" data-s118go="${s118E(k.sponsor)}" tabindex="0" role="button"><span class="s118-d"><b>${s118E(String(k.am).slice(8, 10) + '.' + String(k.am).slice(5, 7) + '.')}</b>${s118E(String(k.am).slice(0, 4))}</span>
    <span class="s118-i" aria-hidden="true">${spoArtIc(k.art)}</span><span class="s118-t"><b>${s118E(s118Firma(k.sponsor))}</b><small>${s118E([(SPO_ART[k.art] || SPO_ART.sonst)[1] + (k.zeit ? ', ' + k.zeit + ' Uhr' : ''), k.ort || '', k.dabei ? 'Dabei: ' + k.dabei : '', wer ? 'eingetragen von ' + wer : ''].filter(Boolean).join(' · '))}</small>${k.notiz ? `<em>${s118E(k.notiz)}</em>` : '<em class="leer">Noch keine Notiz zum Gespräch.</em>'}</span></div>`; }).join('');
}
function s118Kalender(B){
  const h = svtHeute(), alle = s118Sammeln(), pass = e => S118.f === 'alle' || (S118.f === 'termin' ? ['termin', 'kal'].includes(e.art) : S118.f === 'frist' ? ['frist', 'aufgabe'].includes(e.art) : e.art === S118.f);
  const L = alle.filter(pass), spaet = L.filter(e => e.d < h), kommt = L.filter(e => e.d >= h);
  let liste = ''; let mon = '';
  kommt.forEach(e => { const m = e.d.slice(0, 7); if(m !== mon){ mon = m; liste += `<h4 class="s118-mon">${S118_MON[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}</h4>`; } liste += s118Zeile(e); });
  const zahl = k => alle.filter(e => k === 'alle' ? true : k === 'termin' ? ['termin', 'kal'].includes(e.art) : k === 'frist' ? ['frist', 'aufgabe'].includes(e.art) : e.art === k).length;
  B.innerHTML = `<div class="pz pz-flach s118"><section class="pz-papier">
    <div class="s118-kopf"><div><h3 class="pz-h2">Kalender</h3><p class="s118-satz">Termine, Fristen und Vertragsabläufe im Partner-Bereich. Termine stehen auch im Kalender der Abteilung, sichtbar für das Partner-Team.</p></div>
      <button type="button" class="pz-b2 s118-neu" id="s118Neu">${SVI('plus')} Termin</button></div>
    <div class="spo-f2" role="group" aria-label="Auswahl">${S118_FILTER.map(([k, l]) => `<button type="button" class="${!S118.rueck && S118.f === k ? 'on' : ''}" data-s118f1="${k}" aria-pressed="${!S118.rueck && S118.f === k}">${l} (${zahl(k)})</button>`).join('')}<button type="button" class="${S118.rueck ? 'on' : ''}" id="s118Rb" aria-pressed="${S118.rueck}">Rückblick</button></div>
    ${S118.rueck ? `<p class="s118-satz">Wer war wann bei wem, und was wurde besprochen. Tipp auf eine Zeile öffnet die Firma.</p><div class="s118-liste">${s118Rueckblick()}</div>`
      : `${spaet.length ? `<h4 class="s118-mon rot">Überfällig</h4><div class="s118-liste">${spaet.map(s118Zeile).join('')}</div>` : ''}
         <div class="s118-liste">${liste || (spaet.length ? '' : '<p class="pz-leer">Nichts geplant. Ein vereinbarter Termin kommt über „Termin“ oder bei der Firma über „Treffen“ mit einem Datum in der Zukunft hierher.</p>')}</div>`}
    <p class="s118-fuss"><button type="button" class="pz-b2" id="s118Ges">${SVI('cal')} Kalender der Abteilung öffnen</button></p></section></div>`;
  B.querySelectorAll('[data-s118f1]').forEach(b => b.onclick = () => { S118.f = b.dataset.s118f1; S118.rueck = false; s118Kalender(B); });
  B.querySelector('#s118Rb').onclick = () => { S118.rueck = !S118.rueck; s118Kalender(B); };
  B.querySelector('#s118Neu').onclick = () => s118Neu();
  B.querySelector('#s118Ges').onclick = () => { try{ if(typeof kalFilter === 'function'){ const f = kalFilter(); f.add('partner'); if(typeof kalFilterSave === 'function' && KAL.f) kalFilterSave(); } }catch(e){} goTab('kalender'); };
  s118Draht(B);
  // Steuerung (Verträge, Rechnungen, Aufgaben) und der Kalender der Abteilung kommen nach, dann stimmt die Liste
  const nach = () => { if(B.isConnected && SPO.view === 'termine' && !document.querySelector('#overlay.open')) s118Kalender(B); };
  if(typeof PE !== 'undefined' && !PE.d && typeof peLaden === 'function' && !S118.pel){ S118.pel = 1; peLaden().then(nach).catch(() => {}).finally(() => { S118.pel = 0; }); }
  if(typeof KAL !== 'undefined' && !KAL.loaded && typeof kalLoad === 'function' && !S118.kal && svTabAllowed('kalender')){ S118.kal = 1; Promise.resolve(kalLoad()).then(nach).catch(() => {}); }
}
// Neuer Termin ohne Umweg über die Akte
function s118Neu(){
  const F = (SPO.S || []).filter(x => !['abgesagt'].includes(x.status)).slice().sort((a, b) => String(a.firma).localeCompare(String(b.firma), 'de'));
  const M = svModal(`<div class="s118-sheet"><h2>Termin eintragen</h2><p class="msub">Der Termin steht danach bei der Firma, hier im Partner-Kalender und im Kalender der Abteilung.</p>
    <div class="s118-form"><label class="s118-breit">Firma<select id="s118Fa"><option value="">Bitte wählen</option>${F.map(x => `<option value="${s118E(x.id)}">${s118E(x.firma)}</option>`).join('')}</select></label>
      <div class="s118-wahl s118-breit" role="group" aria-label="Art des Termins"><button type="button" class="on" data-s118a="treffen" aria-pressed="true">${spoArtIc('treffen')} Treffen</button><button type="button" data-s118a="anruf" aria-pressed="false">${spoArtIc('anruf')} Anruf</button></div>
      ${s118Felder({ art:'treffen', am:kalAdd(svtHeute(), 1) }, true)}
      <label class="s118-breit">Worum geht es<textarea data-s118f="notiz" maxlength="1000" rows="2" placeholder="Freiwillig, zum Beispiel: Bande und Trikot vorstellen"></textarea></label></div>
    <p class="s118-hin" id="s118NH"></p>
    <div class="btnrow"><button type="button" class="btn" id="s118Ok">Termin eintragen</button></div></div>`);
  let art = 'treffen';
  M.querySelectorAll('[data-s118a]').forEach(b => b.onclick = () => { art = b.dataset.s118a; M.querySelectorAll('[data-s118a]').forEach(y => { y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); }); });
  const ok = M.querySelector('#s118Ok'), hin = M.querySelector('#s118NH');
  ok.onclick = () => paEinmal(ok, async () => { const sid = M.querySelector('#s118Fa').value, w = s118Lesen(M, art);
    if(!sid){ hin.textContent = 'Bitte die Firma wählen.'; return; }
    if(w.am < svtHeute()){ hin.textContent = 'Das Datum liegt in der Vergangenheit. Ein Gespräch, das schon war, trägst du bei der Firma ein.'; return; }
    try{ const zeile = Object.assign({ sponsor:sid, art }, w); const { error } = await SVB.sb.from('sponsor_kontakte').insert(zeile); if(error) throw error;
      const x = SPO.S.find(s => s.id === sid); if(x && x.status === 'idee') await spoStatus(x, 'angeschrieben', false);
      closeOverlay(); kToast('✓ Termin am ' + s118Wann(zeile) + ' eingetragen'); s118KalNeu(); await spoLoad(true); spoBody();
    }catch(e){ hin.textContent = '⚠️ ' + (e.message || e); } }, 'Speichert …');
}

/* ---------- Kalender der Abteilung: Auswahl „Partner“ ---------- */
if(typeof KAL_FARBE !== 'undefined'){
  KAL_FARBE.partner = '#e8741f';
  const s118P = i => i && i.k === 'event' && Array.isArray(i.sicht) && !i.sicht.includes('alle') && (i.sicht.includes('sponsoring') || i.sicht.includes('g:partner'));
  { const _c = kalCats; kalCats = function(i){ if(s118P(i)) return ['partner']; return _c.apply(this, arguments); }; }
  { const _fa = kalFarbe; kalFarbe = function(i){ if(s118P(i)) return KAL_FARBE.partner; return _fa.apply(this, arguments); }; }
  { const _tn = kalTeamName; kalTeamName = function(m){ return m === 'partner' ? 'Partner' : _tn.apply(this, arguments); }; }
  { const _ch = kalChips; kalChips = function(){ const L = _ch.apply(this, arguments);
    if(!L.some(c => c.k === 'partner') && (KAL.items.some(s118P) || svDarf('sponsoring') === true)){ let n = L.findIndex(c => c.k === 'abt'); if(n < 0) n = L.findIndex(c => c.k === 'event'); L.splice(n + 1, 0, { k:'partner', t:'Partner', c:KAL_FARBE.partner }); }
    return L; }; }
  // Wer seinen Filter schon gemerkt hat, bekommt „Partner“ einmal dazu (vorher standen diese Termine unter „Abteilung und Einladungen“)
  { const _kf = kalFilter; kalFilter = function(){ let gemerkt = null; try{ gemerkt = localStorage.getItem(kalKey()); }catch(e){}
    const f = _kf.apply(this, arguments), k = kalKey() + '-partner';
    if(!gemerkt){ f.add('partner'); return f; }
    try{ if(KAL.f && !localStorage.getItem(k)){ if(f.has('abt') || f.has('event')) f.add('partner'); localStorage.setItem(k, '1'); kalFilterSave(); } }catch(e){}
    return f; }; }
  // Im Termin steht, zu welcher Firma er gehört
  if(typeof kalDetail === 'function'){ const _d = kalDetail; kalDetail = function(id){ const r = _d.apply(this, arguments);
    try{ const i = kalItem(id); if(s118P(i) && svDarf('sponsoring') === true){ const los = () => { const k = (SPO.K || []).find(y => y.event === i.id); if(!k) return; const M = document.getElementById('modal'); if(!M || M.querySelector('#s118Zf')) return;
          const p = document.createElement('p'); p.className = 's118-zf'; p.innerHTML = `<button type="button" class="btn sm ghost" id="s118Zf">${SVI('users')} Zur Firma ${s118E(s118Firma(k.sponsor))}</button>`; M.appendChild(p);
          p.querySelector('#s118Zf').onclick = () => { closeOverlay(); setTimeout(() => { goTab('sponsoring'); setTimeout(() => spoSponsor(k.sponsor), 350); }, 80); }; };
        if(SPO.loaded) los(); else spoLoad().then(los).catch(() => {}); } }catch(e){ console.warn('Partner: Termin im Kalender', e); }
    return r; }; }
}

(function(){ try{ const s=document.createElement('style'); s.id='svm118css'; s.textContent="/* Beta 0.99.68 · Partner: geplante Termine, Kalender, Verlauf mit Namen */\n/* Hinweis an der Firmenzeile */\n.pz-tipp.s118-chip{color:var(--blau,#1d2760);font-family:inherit;font-size:13.5px;font-weight:800;line-height:1.25;}\n.pz-tipp.s118-chip svg{width:14px;height:14px;flex:none;}\n\n/* Formularfelder (Akte, Bearbeiten, neuer Termin) */\n.s118-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:1 1 100%;margin-top:4px;}\n.s118-form label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:800;color:var(--ink3);min-width:0;}\n.s118-form .s118-breit{grid-column:1/-1;}\n.s118-form input,.s118-form select,.s118-form textarea,.spo-akte .spo-kn .s118-form input{width:100%;box-sizing:border-box;min-height:44px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line,rgba(127,127,127,.4));background:var(--surface2,transparent);color:var(--ink,inherit);font:inherit;font-size:16px;flex:none;}\n.s118-form textarea{resize:vertical;min-height:76px;}\n.s118-form [hidden]{display:none!important;}\n.s118-hin{grid-column:1/-1;margin:0;font-size:13px;color:var(--ink3);} .s118-hin:empty{display:none;}\n.s118-sheet .s118-hin{margin:10px 0 0;color:#dc2626;font-weight:700;}\n.s118-sheet h2{margin:0 0 4px;} .s118-sheet .btnrow{margin-top:16px;} .s118-sheet .btnrow .btn{min-height:46px;}\n.s118-wahl{display:flex;gap:8px;}\n.s118-wahl button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid var(--line,rgba(127,127,127,.4));background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;}\n.s118-wahl button svg{width:16px;height:16px;}\n.s118-wahl button.on{background:var(--s118n,#1d2760);border-color:var(--s118h,#8fc9ec);color:var(--s118w,#fff);}\n\n/* Akte: Geplant und Verlauf */\n.s118-gepl{margin:4px 0 12px;padding:10px 12px;border-radius:14px;border:1.5px solid rgba(232,116,31,.55);background:rgba(232,116,31,.08);}\n.s118-gepl .svt-h4{margin:0 0 4px;}\n.s118-e{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;row-gap:2px;align-items:baseline;font-size:13.5px;padding:8px 0;border-bottom:1px solid var(--line2,rgba(127,127,127,.2));}\n.s118-e:last-child{border-bottom:0;}\n.s118-e>span{color:var(--ink3);font-variant-numeric:tabular-nums;min-width:62px;}\n.s118-e.gepl>span{color:inherit;font-weight:800;}\n.s118-e>b svg{width:14px;height:14px;vertical-align:-2px;}\n.s118-e>em,.s118-e>small,.s118-e>.s118-akt,.s118-e>.s118-ed{grid-column:2;}\n.s118-e>em{font-style:normal;color:var(--ink2);white-space:pre-wrap;overflow-wrap:anywhere;}\n.s118-e>small{color:var(--ink3);font-size:12.5px;overflow-wrap:anywhere;}\n.s118-akt{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;}\n.s118-akt button{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.4));background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer;}\n.s118-akt button.s118-wie{border-color:#e8741f;color:#c95f10;}\n.s118-akt button.rot{border-color:#dc2626;color:#dc2626;}\n.s118-ed{margin-top:8px;padding:10px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.3));}\n.s118-ed .btnrow{grid-column:1/-1;}\n.spo-log.s118-log{gap:0;}\n.spo-log.s118-log>.s118-e{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;align-items:baseline;padding:8px 0;}\n.spo-log.s118-log>.s118-e>em{padding-left:0;flex-basis:auto;}\n.s118-zf{margin:14px 0 0;}\n\n/* Kalender im Partner-Bereich (Papier wie die Firmenliste) */\n.s118-kopf{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;}\n.s118-satz{margin:6px 0 0;color:var(--ink2);font-size:15px;max-width:60ch;}\n.s118 .s118-neu,.s118-next .pz-b2,.s118 .s118-fuss .pz-b2{background:var(--karte,#26312e);color:#f1f5ef;border-color:var(--linie,rgba(193,225,209,.14));}\n.s118 .s118-neu{background:var(--knopf,#b8540c);border-color:var(--knopf,#b8540c);color:var(--s118w,#fff);}\n.s118 .s118-neu svg,.s118-fuss svg{width:16px;height:16px;}\n.s118-mon{margin:18px 0 6px;font-family:var(--c,inherit);font-weight:800;font-size:19px;text-transform:uppercase;letter-spacing:.03em;color:var(--titel,#f1f5ef);}\n.s118-mon.rot{color:#ff9b8a;}\n.s118-liste{display:flex;flex-direction:column;gap:6px;}\n.s118-z{display:grid;grid-template-columns:52px 28px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--karte,#26312e);border:1px solid var(--linie,rgba(193,225,209,.14));color:#f1f5ef;min-height:56px;box-sizing:border-box;}\n.s118-z[data-s118go],.s118-z[data-s118kal]{cursor:pointer;}\n.s118-z:focus-visible{outline:3px solid #8fc9ec;outline-offset:2px;}\n.s118-d{display:flex;flex-direction:column;font-size:12px;color:#bed0c4;line-height:1.15;font-variant-numeric:tabular-nums;}\n.s118-d b{font-size:16px;color:#f1f5ef;}\n.s118-i{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--blau,#1d2760);color:var(--s118w,#fff);}\n.s118-i svg{width:15px;height:15px;}\n.s118-z.a-frist .s118-i,.s118-z.a-aufgabe .s118-i{background:var(--or,#e8741f);color:var(--s118d,#1c1c22);}\n.s118-z.a-vertrag .s118-i{background:var(--gruen,#2c6b3a);}\n.s118-z.a-zahlung .s118-i{background:var(--navy,#141b47);}\n.s118-z.a-rueck .s118-i{background:var(--papier2,#2e3b37);color:var(--ink,#f1f5ef);}\n.s118-t{display:flex;flex-direction:column;min-width:0;gap:1px;}\n.s118-t b{font-size:15px;overflow-wrap:anywhere;}\n.s118-t small{font-size:13px;color:#bed0c4;overflow-wrap:anywhere;}\n.s118-t em{font-style:normal;font-size:13.5px;color:#f1f5ef;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:3px;}\n.s118-t em.leer{color:#bed0c4;}\n.s118-a{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#bed0c4;white-space:nowrap;}\n.s118-z.spaet{border-color:#e3a39b;background:var(--karte,#26312e);} .s118-z.spaet .s118-a{color:#ff9b8a;}\n.s118-fuss{margin:16px 0 0;}\n.s118-next{padding-bottom:6px;}\n.s118-next .pz-h2{font-size:24px;margin-bottom:10px;}\n@media (max-width:480px){\n  .s118-z{grid-template-columns:46px 28px minmax(0,1fr);}\n  .s118-a{display:none;}\n  .s118-form{grid-template-columns:minmax(0,1fr);}\n}\n"; document.head.appendChild(s); }catch(e){} })();
/* ===== Beta 0.99.69 · Menü: Bereich „Spieltag“ aufgelöst =====
   Sportliche Leitung, 17.11.2026: „Kompletter Bereich raus. Gegneranalyse und Elf der Woche sind woanders integriert oder hinfällig,
   Spieltagsstudio muss in Kommunikation.“ Dazu der Wunsch: lieber wenige Dinge, die gut funktionieren.
   - Der Ordner „Spieltag“ steht nicht mehr im Menü „Mehr“ und nicht mehr in der Seitenleiste.
   - Das Spieltagsstudio (plakat) steht unter „Kommunikation“, zwischen Studio und Export.
   - Gegneranalyse (gegner) und Elf der Woche (totw) haben keinen eigenen Knopf mehr. Die Seiten gibt es weiter: Die Gegneranalyse
     öffnet sich aus „Mein Spieltag“ und aus dem Spiel in der Mannschaft, die Elf der Woche aus dem Scouting. Rechte ändern sich nicht.
   Wer einen der beiden Knöpfe zurückhaben will, nimmt ihn aus S119_WEG und trägt ihn in S115_BEREICHE ein (svm115.js). */
const S119_WEG = ['gegner', 'totw'];
(function(){
  try{
    const i = S115_BEREICHE.findIndex(x => x[0] === 'Spieltag'); if(i >= 0) S115_BEREICHE.splice(i, 1);
    const k = S115_BEREICHE.find(x => x[0] === 'Kommunikation und Marketing');
    if(k && !k[1].includes('plakat')){ const j = k[1].indexOf('studio'); k[1].splice(j < 0 ? 0 : j + 1, 0, 'plakat'); }
    delete N77_GRP['Spieltag']; if(k) N77_GRP['Kommunikation und Marketing'] = k[1].slice();
    [N77_SEITE, N77_MENUE].forEach(L => { const j = L.indexOf('Spieltag'); if(j >= 0) L.splice(j, 1); });
  }catch(e){ console.warn('Menü ohne Spieltag', e); }
})();
// Die beiden Knöpfe bleiben im Dokument (andere Module suchen sie), sind aber nie zu sehen
function s119Weg(){
  document.querySelectorAll('.snav button[data-tab], .sgrid [data-sheet]').forEach(b => { if(S119_WEG.includes(b.dataset.tab || b.dataset.sheet)){ b.style.display = 'none'; b.dataset.s119 = '1'; } });
  document.querySelectorAll('.snav .sgrp').forEach(h => { let n = h.nextElementSibling, any = false; while(n && !n.classList.contains('sgrp')){ if(n.style.display !== 'none') any = true; n = n.nextElementSibling; } if(!any) h.style.display = 'none'; });
  document.querySelectorAll('#moreSheet h4').forEach(h => { const g = h.nextElementSibling; if(!g || !g.classList.contains('sgrid')) return; if(![...g.children].some(b => b.style.display !== 'none')){ h.style.display = 'none'; g.style.display = 'none'; } });
}
if(typeof sv4NavVis === 'function'){ const _nv = sv4NavVis; sv4NavVis = function(){ const r = _nv.apply(this, arguments); try{ s119Weg(); }catch(e){ console.warn('Menü ohne Spieltag', e); } return r; }; }
if(typeof n77Koepfe === 'function'){ const _k = n77Koepfe; n77Koepfe = function(){ const r = _k.apply(this, arguments); try{ s119Weg(); }catch(e){} return r; }; }

/* Scouting: Nur die bereits freigegebenen Reiter aus der Fachnavigation verwenden. */
function s119ScoutingMenue(menu){
  const gruppen=[
    ['Spieler finden',['scout','entdecken','blick','best','jugend']],
    ['Kaderbedarf',['bedarf','sbedarf','kandidaten','skand']],
    ['Beobachten und vergleichen',['radar','eye','totw','cmp']]
  ];
  const items=[...menu.querySelectorAll('[data-n77hub]')];
  menu.classList.add('sc119-menu');
  menu.setAttribute('aria-label','Scouting');
  const rest=items.filter(b=>!gruppen.some(([,keys])=>keys.includes(b.dataset.n77hub)));
  for(const [name,keys] of gruppen){
    const buttons=items.filter(b=>keys.includes(b.dataset.n77hub));
    if(!buttons.length)continue;
    const group=document.createElement('div');
    group.setAttribute('role','group');group.setAttribute('aria-label',name);
    const label=document.createElement('strong');label.textContent=name;label.setAttribute('aria-hidden','true');
    group.append(label,...buttons);menu.append(group);
  }
  menu.append(...rest);
  const links=[...menu.querySelectorAll('[data-n77hub]')];
  menu.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    const i=links.indexOf(document.activeElement);
    const next=e.key==='Home'?0:e.key==='End'?links.length-1:(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;
    links[next]?.focus();
  };
  (menu.querySelector('.on')||links[0])?.focus({preventScroll:true});
  const current=menu.querySelector(':focus');
  if(current&&current.offsetTop+current.offsetHeight>menu.clientHeight)menu.scrollTop=current.offsetTop;
}
if(typeof sv4HubBar==='function'){
  const hub119=sv4HubBar;
  sv4HubBar=function(tab){
    const result=hub119.apply(this,arguments);
    if(SV4_OF[tab]!=='scouting')return result;
    const nav=document.querySelector('#hubbar:not([hidden]) .hub-in');
    if(!nav)return result;
    const tabs=nav.querySelectorAll('[data-hub]');
    if(tabs.length===1&&tabs[0].classList.contains('on'))nav.hidden=true;
    if(tabs.length<=3)nav.classList.add('sc119-kurz');
    const more=nav.querySelector('.n77-hm');
    more?.addEventListener('click',()=>{
      const menu=document.querySelector('.n77-menu');
      if(menu)s119ScoutingMenue(menu);
    });
    return result;
  };
}
if(typeof sc4MarktBar==='function'){
  const markt119=sc4MarktBar;
  sc4MarktBar=function(){
    const result=markt119.apply(this,arguments);
    for(const bar of document.querySelectorAll(':is(#panel-scout,#panel-db) .mk4')){
      if(!bar.querySelector('.sc119-kopf')){
        const title=document.createElement('h2');
        title.className='sc119-kopf';title.textContent='Spielermarkt';bar.prepend(title);
        const seg=bar.querySelector('.seg4');
        seg?.setAttribute('role','group');seg?.setAttribute('aria-label','Ansicht im Spielermarkt');
      }
      for(const b of bar.querySelectorAll('[data-mk]'))b.setAttribute('aria-pressed',String(b.classList.contains('on')));
    }
    return result;
  };
}

/* Spieltag und Mannschaft teilen die Analyse, der Rückweg bleibt beim gewählten Spiel. */
const s119Spiel={von:null,fokus:null};
function s119DarfAnalyse(){
  return !!SVU?.id&&!window.__svbcOut&&[window.SVBC?.user?.id,window.SVBC?.profile?.id,window.__SVBC_USER?.id]
    .every(id=>!id||id===SVU.id)&&svTabAllowed('gegner')&&canScout();
}
function s119SpieleRecht(){
  return svTabAllowed('training')&&svrSubOk('training:games')&&svrSubOk('training:gnext');
}
function s119Partie(team,g){
  const own=SP_OWN[team],name=sv40Key(g.gegner);
  if(!own||!name||!g.d)return null;
  const matches=spNext(team).filter(f=>{
    const heim=f.heim_key===own;
    return f.datum===g.d&&(g.heim==null||heim===g.heim)&&sv40Key(heim?f.gast:f.heim)===name;
  });
  if(matches.length===1)return matches[0];
  const zeit=String(g.zeit||'').slice(0,5);
  const same=matches.filter(f=>zeit&&String(f.zeit||'').slice(0,5)===zeit);
  return same.length===1?same[0]:null;
}
function s119Oeffnen(von,team,spiel){
  if(!s119DarfAnalyse()||!spiel||svCurTab()!==von)return;
  s119Spiel.von={uid:SVU.id,von,team,id:spiel.id};
  SP.team=team;SP.sel=spiel.id;goTab('gegner');
}
function s119Fokus(el,id){
  const f=s119Spiel.fokus;
  if(!f||f.uid!==SVU?.id||f.id!==id||svCurTab()!==f.von)return;
  s119Spiel.fokus=null;
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
}
function s119Spieltag(){
  const C=SPT.C,root=document.querySelector('#panel-sptag.active');
  if(!root||!C||C.ich?.id!==SVU?.id||!svTabAllowed('sptag')||!s119DarfAnalyse())return;
  const list=C.kommende||[],n=C.naechste;
  const erstes=n?list.find(g=>g.liste===n.id):list[0];
  const weitere=list.filter(g=>!n||g.liste!==n.id);
  function link(el,g){
    if(!el||!g||!['h1','h2'].includes(g.m))return;
    const team=g.m==='h2'?'D2':'A',daten={d:g.d,zeit:g.z,heim:true,gegner:g.gegner};
    const spiel=s119Partie(team,daten);if(!spiel)return;
    const b=el.querySelector('[data-sp119]')||document.createElement('button');
    b.type='button';b.dataset.sp119=spiel.id;b.textContent='Gegneranalyse';
    b.setAttribute('aria-label','Gegneranalyse gegen '+g.gegner+' öffnen');
    b.onclick=()=>{
      if(!b.isConnected||SPT.C!==C||C.ich.id!==SVU?.id||!svTabAllowed('sptag'))return;
      s119Oeffnen('sptag',team,s119Partie(team,daten));
    };
    if(!b.isConnected)el.append(b);
    s119Fokus(b,spiel.id);
  }
  link(root.querySelector('.spt-kopf'),erstes);
  root.querySelectorAll('.spt-kommend .spt-k').forEach((el,i)=>{if(weitere[i]!==erstes)link(el,weitere[i]);});
}
if(typeof sptRender==='function'){
  const render119=sptRender;
  sptRender=async function(){
    const uid=SVU?.id,result=await render119.apply(this,arguments);
    if(uid&&uid===SVU?.id&&svCurTab()==='sptag'&&s119DarfAnalyse()&&svTabAllowed('sptag')){
      if(SP.loaded)s119Spieltag();else if(SPT.C?.kommende?.length)void spLoad();
    }
    return result;
  };
  const after119=spAfter;
  spAfter=function(){const r=after119.apply(this,arguments);if(svCurTab()==='sptag')s119Spieltag();return r;};
}
if(typeof sv40ZurAnalyse==='function'){
  sv40ZurAnalyse=function(g){
    if(!s119SpieleRecht()||!s119DarfAnalyse())return;
    const team=sv40Sub(),spiel=s119Partie(team,g);
    if(spiel)s119Oeffnen('training',team,spiel);
    else sv40AnalyseModal(g);
  };
  function bindeSpiel(el,g){
    const uid=SVU?.id,team=sv40Sub();
    el.onclick=()=>{
      if(!el.isConnected||!uid||uid!==SVU?.id||team!==sv40Sub()||svCurTab()!=='training'||!s119DarfAnalyse()||!s119SpieleRecht())return;
      const aktuell=sv40Kommend(trToday()).find(f=>f.d===g.d&&f.zeit===g.zeit&&f.heim===g.heim&&f.gegner===g.gegner);
      if(aktuell)sv40ZurAnalyse(aktuell);
    };
  }
  const analyse119=sv40Analyse;
  sv40Analyse=function(box,g){
    if(!s119DarfAnalyse()||!s119SpieleRecht())return;
    const result=analyse119.apply(this,arguments);
    const button=box.querySelector('[data-sv40ganz]');
    if(button)bindeSpiel(button,g);
    return result;
  };
  const gegner119=sv40Gegner;
  sv40Gegner=function(d,name){
    const same=spNext(sv40Sub()).filter(f=>f.datum===d);
    if(!same.length)return gegner119.apply(this,arguments);
    const f=s119Partie(sv40Sub(),{d,gegner:name});
    if(!f)return null;
    const heim=f.heim_key===sv40Own();
    return {heim,key:heim?f.gast_key:f.heim_key,name:heim?f.gast:f.heim};
  };
  const next119=MN_VIEWS.gnext;
  MN_VIEWS.gnext=function(B){
    const r=next119.apply(this,arguments),games=sv40Kommend(trToday()),team=sv40Sub();
    const darf=s119DarfAnalyse()&&s119SpieleRecht();
    B.querySelectorAll('[data-sv40g]').forEach(row=>{
      const g=games[row.dataset.sv40g];
      if(!darf||!g){row.onclick=null;row.removeAttribute('title');row.removeAttribute('data-sv40g');return;}
      bindeSpiel(row,g);
      row.tabIndex=0;
      row.onkeydown=e=>{if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();row.click();}};
      const spiel=s119Partie(team,g);if(spiel)s119Fokus(row,spiel.id);
    });
    if(!darf){
      B.querySelector('.sv40-ga')?.remove();
      const note=B.querySelector('.svm-next p.note.small');
      if(note)note.textContent=note.textContent.split(' Ein Spiel antippen')[0];
    }
    return r;
  };
}
if(typeof spBind==='function'){
  const go119=goTab;
  goTab=function(tab){
    const result=go119.apply(this,arguments);
    if(svCurTab()!=='gegner')s119Spiel.von=null;
    if(s119Spiel.fokus&&s119Spiel.fokus.von!==svCurTab())s119Spiel.fokus=null;
    return result;
  };
  const bind119=spBind;
  spBind=function(P){
    const result=bind119.apply(this,arguments);
    if(P.id!=='panel-gegner'||!s119DarfAnalyse())return result;
    P.querySelectorAll('[data-spteam],[data-spsel]').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));
    const uid=SVU.id,origin=s119Spiel.von?.uid===uid?s119Spiel.von:null;
    const tag=origin?.von==='sptag'&&svTabAllowed('sptag');
    const training=!tag&&origin?.von!=='sptag'&&s119SpieleRecht();
    const back=document.createElement('button');
    back.type='button';back.className='sv40-gczur sp119-zur';back.dataset.sv40zur='';
    back.textContent=tag?'← Mein Spieltag':training?'← Bevorstehende Spiele':'← Startseite';
    back.onclick=()=>{
      if(uid!==SVU?.id||window.__svbcOut||svCurTab()!=='gegner')return;
      s119Spiel.von=null;s119Spiel.fokus=origin;
      if(tag&&svTabAllowed('sptag'))return goTab('sptag');
      if(training&&s119SpieleRecht()){
        mnCtxSet((origin?.team||SP.team)==='D2'?'2':'1',false);
        return sv4Go('training:gnext');
      }
      s119Spiel.fokus=null;goTab('home');
    };
    P.prepend(back);
    return result;
  };
}

/* ===== Beta 0.99.70 · Partner: Reiter in fünf Gruppen, Partner-Start =====
   Albert, 17.11.2026: „Nicht aufgeräumt. Bitte zusammenlegen, sinnhaft sortieren.“ Der Partner-Bereich hatte zwölf Reiter in einer Reihe.
   Jetzt: oben fünf Gruppen, darunter nur die Seiten der gewählten Gruppe. Die Seiten selbst, ihre Kennungen (SPO.view) und die Rechte
   bleiben, wie sie sind; es ändert sich nur, wo der Knopf steht. Die Seitenleiste zeigt die Unterseiten in derselben Reihenfolge.
   Neue Seite im Partner-Bereich: wie bisher in SPO_REITER eintragen und hier einer Gruppe zuordnen. Fehlt sie hier, steht sie unter „Verwaltung“.
   In automatischen Tests bleibt die alte Reihe (viele Tests tippen die Reiter direkt an); window.S120_TEST schaltet die Gruppen ein.
   Dazu der Knopf „Partner-Start“: öffnet partnerstart.html, die Seite für den Termin vor Ort (Firma suchen oder anlegen, Präsentation startet). */
const S120_GRUPPEN = [
  ['start', 'Übersicht', ['zentrale', 'termine']],
  ['firmen', 'Firmen', ['sponsoren', 'ansprechen', 'decks']],
  ['bausteine', 'Bausteine', ['bausteine']],
  ['flaechen', 'Werbeflächen', ['trikots', 'banden', 'bandencreator', 'stadionheft', 'ausruestung']],
  ['verwaltung', 'Verwaltung', ['steuerung', 'ablage']]
];
// Am Handy steht der kurze Name auf dem Knopf (nur Anzeige, vorgelesen wird der lange)
const S120_KURZ = { flaechen:'Flächen' };
const S120 = { letzte:{} };
const s120An = () => !(navigator.webdriver && !window.S120_TEST);
function s120Gruppe(v){ const g = S120_GRUPPEN.find(x => x[2].includes(v)); return (g || S120_GRUPPEN[S120_GRUPPEN.length - 1])[0]; }
function s120Ordnen(){
  if(typeof SPO_REITER === 'undefined') return;
  const letzte = S120_GRUPPEN[S120_GRUPPEN.length - 1][2];
  SPO_REITER.forEach(r => { if(!S120_GRUPPEN.some(g => g[2].includes(r[0]))) letzte.push(r[0]); });
  const ord = S120_GRUPPEN.flatMap(g => g[2]);
  SPO_REITER.sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0]));
}
function s120Sichtbar(button){
  if(!button||!button.offsetWidth)return;
  const strip=button.parentElement,box=strip.getBoundingClientRect(),r=button.getBoundingClientRect();
  const gap=Math.min(26,Math.max(0,strip.clientWidth-r.width-5));
  if(r.left<box.left+5)strip.scrollLeft+=Math.floor(r.left-box.left-5);
  else if(r.right>box.right-gap)strip.scrollLeft+=Math.ceil(r.right-box.right+gap);
}
function s120Erreichbar(seg,k){
  const button=seg.querySelector('[data-spov="' + k + '"]');
  return !!button&&!button.disabled&&button.getAttribute('aria-disabled')!=='true'&&
    (typeof spoReiterErlaubt!=='function'||spoReiterErlaubt(k));
}
function s120Zeig(){
  if(!s120An()) return;
  const top = document.querySelector('#panel-sponsoring .spo-top.s120'), seg = top && top.querySelector('.spo-seg'), G = top && top.querySelector('.s120-grp'); if(!seg || !G) return;
  const akt = s120Gruppe(SPO.view); S120.letzte[akt] = SPO.view;
  const start=G.querySelector('#s120Start');
  if(start)start.hidden=akt==='verwaltung';
  let n = 0;
  seg.querySelectorAll('[data-spov]').forEach(b => { const da = s120Erreichbar(seg,b.dataset.spov) && s120Gruppe(b.dataset.spov) === akt && b.dataset.spov !== 'bandencreator'; b.hidden = !da; if(da) n++; if(b.dataset.spov==='banden' && SPO.view==='bandencreator'){ b.classList.add('on'); b.setAttribute('aria-selected','true'); } });
  seg.hidden = n < 2;
  G.querySelectorAll('[data-s120]').forEach(b => { const an = b.dataset.s120 === akt; b.classList.toggle('on', an); b.setAttribute('aria-selected', an ? 'true' : 'false');
    const g = S120_GRUPPEN.find(x => x[0] === b.dataset.s120); b.hidden = !g[2].some(k => s120Erreichbar(seg,k)); });
  const tabs=[...G.querySelectorAll('[data-s120]:not([hidden]):not(:disabled)')];
  const selected=tabs.find(b=>b.classList.contains('on'))||tabs[0];
  for(const tab of tabs)tab.tabIndex=tab===selected?0:-1;
  s120Sichtbar(tabs.includes(document.activeElement)?document.activeElement:selected);
}
function s120Bau(){
  if(!s120An()) return;
  const top = document.querySelector('#panel-sponsoring .spo-top'), seg = top && top.querySelector('.spo-seg'); if(!seg) return;
  s120Ordnen();
  const ord = S120_GRUPPEN.flatMap(g => g[2]);
  [...seg.querySelectorAll('[data-spov]')].sort((a, b) => ord.indexOf(a.dataset.spov) - ord.indexOf(b.dataset.spov)).forEach(b => { seg.appendChild(b); });
  top.classList.add('s120'); seg.setAttribute('aria-label', 'Seiten der gewählten Gruppe');
  if(!top.querySelector('.s120-grp')){
    const G = document.createElement('div'); G.className = 's120-grp';
    const nativ = (typeof SVD !== 'undefined' && SVD && SVD.nativ);
    G.innerHTML = '<div class="s120-tabs" role="tablist" aria-label="Gruppen im Partnerbereich">' + S120_GRUPPEN.map(g => '<button type="button" role="tab" data-s120="' + g[0] + '"' + (S120_KURZ[g[0]] ? ' data-kurz="' + S120_KURZ[g[0]] + '"' : '') + '>' + g[1] + '</button>').join('') + '</div>'
      + '<a class="s120-start" id="s120Start" href="partnerstart.html"' + (nativ ? '' : ' target="_blank" rel="noopener"') + ' title="Für den Termin vor Ort: Firma suchen oder anlegen, dann startet die Präsentation. Zeigt nichts aus der App.">' + (typeof SVI === 'function' ? SVI('eye') : '') + ' <span>Termin starten</span></a>';
    seg.parentNode.insertBefore(G, seg);
    const strip=G.querySelector('.s120-tabs');
    // Auch beim Drehen oder Verkleinern der Ansicht bleibt der aktuelle Reiter vor der Maske.
    if(typeof ResizeObserver==='function'){
      const breite=new ResizeObserver(()=>{
        if(!strip.isConnected||!strip.clientWidth)return;
        s120Sichtbar(strip.querySelector('[data-s120]:focus')||strip.querySelector('[data-s120][aria-selected="true"]:not([hidden])'));
      });
      breite.observe(strip);
    }
    strip.addEventListener('focusin',e=>s120Sichtbar(e.target.closest('[data-s120]')));
    strip.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      const tabs=[...strip.querySelectorAll('[data-s120]:not([hidden]):not(:disabled)')];
      const index=tabs.indexOf(e.target);
      if(index<0)return;
      e.preventDefault();e.stopPropagation();
      const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length;
      tabs[next].focus({preventScroll:true});
    });
    // Shop-Finanzen (svm56) hängt seinen Reiter erst nach dem Aufbau an: dann neu einordnen
    try{ new MutationObserver(() => { try{ s120Zeig(); }catch(e){} }).observe(seg, { childList:true }); }catch(e){}
    G.querySelectorAll('[data-s120]').forEach(b => b.onclick = () => {
      const g = S120_GRUPPEN.find(x => x[0] === b.dataset.s120), da = g[2].filter(k => s120Erreichbar(seg,k));
      const v = da.includes(S120.letzte[g[0]]) ? S120.letzte[g[0]] : da[0]; if(v && v !== SPO.view) spoWechsel(v); else s120Zeig(); });
  }
  s120Zeig();
}
if(s120An()) try{ s120Ordnen(); }catch(e){ console.warn('Partner-Reiter', e); }
if(typeof spoRender === 'function'){ const _r = spoRender; spoRender = function(){ const p = _r.apply(this, arguments); try{ s120Bau(); }catch(e){ console.warn('Partner-Reiter', e); } return p; }; }
if(typeof spoReiterAn === 'function'){ const _a = spoReiterAn; spoReiterAn = function(){ const r = _a.apply(this, arguments); try{ s120Zeig(); }catch(e){} return r; }; }
if(typeof spoBody === 'function'){ const _b = spoBody; spoBody = function(){ const r = _b.apply(this, arguments); try{ s120Zeig(); }catch(e){} return r; }; }
/* Die Partnersteuerung liefert nur erlaubte Leistungen und bindet ihre Aktionen
   selbst. Beide Katalogansichten durchsuchen ausschließlich diese fertigen Zeilen. */
function s120Katalog(H,zusatz){
  H.classList.add('s120-katalog');
  const hinweis = H.querySelector('#peKneu + .note');
  if(hinweis && hinweis.textContent.startsWith('1 Preise sind noch Vorschläge.')){
    hinweis.textContent = 'Ein Preis ist noch ein Vorschlag. Antippen, prüfen, freigeben.';
  }
  const gruppen = [...H.querySelectorAll('.pe-h')].map(titel => ({
    titel, liste:titel.nextElementSibling,
    eintraege:[...titel.nextElementSibling.querySelectorAll('[data-pek]')].map(b => ({
      b, text:[titel.textContent,...[...b.querySelectorAll('b,small,strong,em')].map(e=>e.textContent)].join(' ').toLocaleLowerCase('de')
    }))
  }));
  const anzahl = gruppen.reduce((n,g) => n + g.eintraege.length,0);
  const kopf = document.createElement('div');
  kopf.className = 's120-suche';
  if(!zusatz) kopf.innerHTML = '<h3>Leistungskatalog</h3>';
  if(!anzahl){
    const leer = document.createElement('p'); leer.className = 'note';
    leer.textContent = zusatz ? 'Noch keine Zusatzleistungen im Katalog.' : 'Noch keine Leistungen im Katalog.';
    kopf.append(leer);
    H.prepend(kopf); return;
  }
  kopf.insertAdjacentHTML('beforeend','<div class="s120-feld"><input type="search" aria-label="Leistungen durchsuchen" placeholder="Leistung oder Bereich" enterkeyhint="search"><button type="button" hidden>Zurücksetzen</button></div><p role="status"></p>');
  H.prepend(kopf);
  const suche = kopf.querySelector('input'), reset = kopf.querySelector('button'), status = kopf.querySelector('[role=status]');
  function filtern(){
    const teile = suche.value.trim().toLocaleLowerCase('de').split(/\s+/);
    let treffer = 0;
    for(const g of gruppen){
      let zahl = 0;
      for(const {b,text} of g.eintraege){
        b.hidden = !teile.every(wort=>text.includes(wort));
        if(!b.hidden) zahl++;
      }
      g.titel.hidden = g.liste.hidden = !zahl;
      treffer += zahl;
    }
    reset.hidden = !suche.value;
    status.textContent = treffer === 0 ? 'Keine passende Leistung gefunden.' :
      (treffer === anzahl ? treffer : treffer+' von '+anzahl) + (anzahl === 1 ? ' Leistung' : ' Leistungen');
  }
  suche.oninput = filtern;
  reset.onclick = () => { suche.value = ''; filtern(); suche.focus({preventScroll:true}); };
  filtern();
}
if(typeof peKatalog === 'function'){
  const katalog = peKatalog;
  peKatalog = function(H,zusatz){
    const r = katalog.apply(this,arguments);
