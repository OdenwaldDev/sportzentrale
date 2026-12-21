#modal.min153-konto .n77-links a[href="hilfe.html"]{display:none!important}
#panel-abwesend{display:none}#panel-abwesend.active{display:block}
.min-wrap{display:grid;gap:14px;max-width:620px}.min-wrap h3{margin:0 0 6px;font-size:19px}.min-wrap .note{margin:0;color:var(--ink2);font-size:14px;line-height:1.5}
.min-zwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:12px}.min-zwei label,.min-feld{display:grid;gap:6px;font-size:13.5px;font-weight:600;color:var(--ink2)}
.min-zwei label{min-width:0}.min-zwei input{min-width:0;width:100%;max-width:100%;box-sizing:border-box}
@media (max-width:479.98px){.min-zwei{grid-template-columns:minmax(0,1fr)}}
.min-zwei input,.min-feld textarea{font:inherit;font-size:16px;min-height:48px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface,#26312e);color:var(--ink);width:100%;box-sizing:border-box}
.min-feld textarea{min-height:64px;resize:vertical}.min-feld{margin-top:12px}
.min-gruende{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.min-gruende button{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--line);background:var(--surface2,rgba(148,163,196,.12));color:var(--ink);font:inherit;font-weight:600;cursor:pointer}
.min-gruende button[aria-pressed="true"]{background:var(--brand,#2f6bff);border-color:var(--brand,#2f6bff);color:#fff}
.min-los{width:100%;min-height:54px;font-size:16.5px;justify-content:center;margin-top:14px}
.min-msg{margin-top:10px;font-size:14.5px;line-height:1.5}.min-msg.ok{color:var(--green,#1a8f55);font-weight:650}.min-msg.fehler{color:var(--red,#d14343)}
.min-eintr{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1))}
.min-eintr+.min-eintr{margin-top:8px}.min-eintr b{display:block}.min-eintr small{display:block;color:var(--ink2);font-size:13.5px;margin-top:2px;overflow-wrap:anywhere}
.min-eintr button{flex:none;min-height:44px}.min-eintr button.sicher{background:var(--red,#d14343);border-color:var(--red,#d14343);color:#fff}
#minStart .min-naechst{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--surface2,rgba(148,163,196,.1));width:100%;border:0;font:inherit;color:inherit;text-align:left;cursor:pointer}
#minStart .min-naechst small{display:block;color:var(--ink2);font-size:13px}#minStart h3,#abwHome h3{margin:0 0 4px;font-size:18px}
#abwHome .btnrow,#minStart .btnrow{margin-top:12px}
.min-schalter{display:flex;gap:14px;align-items:flex-start;justify-content:space-between}.min-schalter input{width:24px;height:24px;flex:none;margin-top:4px}`;
  document.head.appendChild(s); }

/* ---------- Schalter: Stand merken und anwenden ---------- */
function min153Merken(an){ MIN153.an = !!an; try{ localStorage.setItem(min153Key(), an ? '1' : '0'); }catch(e){} }
function min153Orig(){ if(MIN153.orig) return MIN153.orig;
  MIN153.orig = { tabbar:(SV_TABBAR.spieler || []).slice(), mt:(typeof MT100_TABS !== 'undefined' && MT100_TABS.spieler || []).slice() }; return MIN153.orig; }
function min153Anwenden(){
  min153Css(); const an = svMinimal(); const o = min153Orig();
  try{ document.body.classList.toggle('sv-min153', an); document.body.classList.toggle('min153-mehr', an && min153Extra()); }catch(e){}
  try{ if(an){ SV_TABBAR.spieler = MIN153_TABS.slice(); if(typeof MT100_TABS !== 'undefined') MT100_TABS.spieler = MIN153_TABS.slice(); }
    else if(svRole() === 'spieler' && !min153Kind()){ SV_TABBAR.spieler = o.tabbar.slice(); if(typeof MT100_TABS !== 'undefined') MT100_TABS.spieler = o.mt.slice(); } }catch(e){}
  try{ if(typeof svBuildTabbar === 'function') svBuildTabbar(); }catch(e){}
  try{ min153Leiste(); }catch(e){}
  try{ if(typeof hzOrdnen === 'function') hzOrdnen(); }catch(e){}
  try{ if(typeof svCurTab === 'function'){ const t = svCurTab(); if(!svTabAllowed(t)) goTab('home'); else if(t === 'kalender' && typeof kalRender === 'function') kalRender(); } }catch(e){}
}

/* ---------- Menü ---------- */
SV_TBL.abwesend = ['clock', 'Abwesenheit']; SV_TBL.fitinn = ['activity', 'Fit-Inn'];
Object.assign(SV_PAGES, { abwesend:['Abwesenheit', 'Trag ein, wann du nicht kannst'] });
try{ SVR_TAB.abwesend = null; SVR_TAB.fitinn = null; }catch(e){}
{ const _ta153 = svTabAllowed; svTabAllowed = function(t){
    if(t === 'abwesend' || t === 'fitinn') return svMinimal();
    if(svMinimal() && !['home', 'kalender', 'meinteam'].includes(t)){ let dazu = false; try{ dazu = typeof svDarf === 'function' && svDarf(t) === true; }catch(e){} if(!dazu) return false; }
    return _ta153.apply(this, arguments); }; }
{ const _bt153 = svBuildTabbar; svBuildTabbar = function(){ const r = _bt153.apply(this, arguments);
    try{ document.body.classList.toggle('sv-min153', svMinimal()); }catch(e){}
    try{ if(svMinimal()){ const h = document.querySelector('#tabbar .ti[data-tab="home"]'); if(h) h.innerHTML = SVI('home') + 'Start';
      document.querySelectorAll('#tabbar .ti[data-tab="fitinn"]').forEach(b => { b.onclick = () => goTab('fitinn'); }); } }catch(e){}
    return r; }; }
if(typeof sptTabbar === 'function'){ const _sp153 = sptTabbar; sptTabbar = function(){ if(svMinimal()) return; return _sp153.apply(this, arguments); }; }
// Seitenleiste am Rechner: dieselben vier Punkte, ohne Ordner und ohne „Was ist neu“
function min153Leiste(){
  const nav = document.querySelector('.side .snav'); if(!nav) return;
  nav.querySelectorAll('[data-min153]').forEach(b => { if(!svMinimal()) b.remove(); });
  const home = nav.querySelector(':scope > button[data-tab="home"]');
  if(!svMinimal()){ if(home && home.dataset.min153t){ home.innerHTML = home.dataset.min153t; delete home.dataset.min153t; } return; }
  if(home && !home.dataset.min153t){ home.dataset.min153t = home.innerHTML; home.innerHTML = SVI('home') + '<span>Start</span>'; }
  let nach = nav.querySelector(':scope > button[data-tab="kalender"]') || home;
  ['abwesend', 'fitinn'].forEach(t => { let b = nav.querySelector(':scope > button[data-min153="' + t + '"]');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.dataset.tab = t; b.dataset.min153 = t; b.innerHTML = SVI(SV_TBL[t][0]) + '<span>' + svEsc(SV_TBL[t][1]) + '</span>'; b.onclick = () => goTab(t); }
    if(nach && b.previousElementSibling !== nach) nach.after(b); nach = b; });
  nav.querySelectorAll('.s124-zu').forEach(x => x.classList.remove('s124-zu'));
}
if(typeof s124Stand === 'function'){ const _s153 = s124Stand; s124Stand = function(){ if(svMinimal()){ try{ min153Leiste(); }catch(e){} return; } return _s153.apply(this, arguments); }; }
if(typeof sv4NavVis === 'function'){ const _v153 = sv4NavVis; sv4NavVis = function(){ const r = _v153.apply(this, arguments); try{ min153Leiste(); }catch(e){} return r; }; }

function min153Panel(){ let P = document.getElementById('panel-abwesend'); if(P) return P;
  const ref = document.getElementById('panel-home') || document.querySelector('.panel'); if(!ref) return null;
  P = document.createElement('section'); P.className = 'panel'; P.id = 'panel-abwesend'; ref.parentNode.insertBefore(P, ref.nextSibling); return P; }
{ const _gt153 = goTab; goTab = function(tab){
    // Fit-Inn: öffnet die vorhandene Anmeldung oder den Stand, die Seite bleibt, wo sie ist
    if(tab === 'fitinn'){ if(svMinimal()){ try{ fiAnmelden(); }catch(e){ console.warn('Fit-Inn', e); } return; } tab = 'home'; }
    if(tab === 'abwesend') min153Panel();
    const war = typeof svCurTab === 'function' ? svCurTab() : '';
    const r = _gt153.apply(this, arguments.length ? [tab].concat([].slice.call(arguments, 1)) : arguments);
    try{ if(svCurTab() === 'abwesend' && war !== 'abwesend') min153AbwSeite(true); }catch(e){ console.warn('Abwesenheit', e); }
    try{ if(svMinimal() && svCurTab() === 'home'){ const t = document.getElementById('pgTitle'), s = document.getElementById('pgSub'); if(t) t.textContent = 'Start'; if(s) s.textContent = 'Was gerade für dich ansteht'; } }catch(e){}
    try{ min153Leiste(); }catch(e){}
    return r; }; }

/* ---------- Start: nur, was eine Handlung verlangt ---------- */
try{ HZ_SICHT.spielermin = { a:['p696entry', 'appStore', 'fiLeit', 'frKarte', 'abwHome', 'fiHome'], b:[], c:['minStart', 'abwTipp'], d:[], e:[], weg:[], listen:false }; }catch(e){}
if(typeof hzSicht === 'function'){ const _hz153 = hzSicht; hzSicht = function(){ return svMinimal() ? 'spielermin' : _hz153.apply(this, arguments); }; }
const min153FiFertig = () => { try{ const t = FI.d && FI.d.teilnahme; return !!(t && !Object.values(FI.d.terminwahl||{}).some(e=>e.offen) && !['spieler', 'verein'].includes(t.status) && !(t.status === 'aktiv' && typeof fiPlanDa === 'function' && fiPlanDa())); }catch(e){ return false; } };
if(typeof hzPlan === 'function'){ const _hp153 = hzPlan; hzPlan = function(){ let P = _hp153.apply(this, arguments); if(!svMinimal() || P.k !== 'spielermin') return P;
  // Alles, was hier nicht ausdrücklich steht, bleibt weg: auch Karten, die erst später ein Modul anlegt
  const da = new Set(P.a.concat(P.c)); if(min153FiFertig()) da.delete('fiHome');
  const home = document.getElementById('panel-home'), weg = [];
  if(home) [...home.children].forEach(x => { if(x.id && !da.has(x.id) && x.id !== 'svHello' && x.id !== 'hzAnp' && !x.classList.contains('hz-k')) weg.push(x.id); });
  return Object.assign({}, P, { a:P.a.filter(i => da.has(i)), weg, listen:false }); }; }
function min153Sichtbar(id){ const el = document.getElementById(id); return !!(el && typeof hzDa === 'function' && hzDa(el)); }
function min153StartKarte(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('minStart');
  if(!svMinimal()){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'minStart'; k.className = 'card'; k.setAttribute('aria-label', 'Gerade steht nichts an'); home.appendChild(k); }
  const etwas = HZ_SICHT.spielermin.a.some(id=>id!=='p696entry'&&id!=='fiHome'&&min153Sichtbar(id));
  const mitTeam = typeof mt100Darf === 'function' && mt100Darf();
  const n = min153Liste().filter(i => (i.bis || i.d) >= kalHeute())[0];
  k.hidden = etwas && !mitTeam && !n;
  if(k.hidden)return;
  k.setAttribute('aria-label','Deine Termine und dein Team');
  const wann = i => [kalRel(i.d) || kalLang(i.d), i.z ? i.z + ' Uhr' : ''].filter(Boolean).join(' · ');
  const was = i => i.k === 'spiel' ? (i.gegner || 'Gegner offen') : (i.t || 'Termin');
  let html=n?`<button type="button" class="min-naechst" data-min-kid="${min153E(n.id)}"><span><small>${n.k==='spiel'?(n.heim===true?'Heimspiel':n.heim===false?'Auswärtsspiel':'Nächstes Spiel'):'Nächster Termin'}</small><b>${min153E(was(n))}</b><time>${min153E(wann(n))}</time></span></button>`:
    etwas?'':(KAL.loaded?'<p class="note">In den nächsten 14 Tagen hast du keinen Termin.</p>':'<p class="note">Deine Termine werden geladen …</p>');
  if(mitTeam)html+='<button type="button" class="min-team-link" data-min-team>Mein Team</button>';
  if(k.dataset.h !== html){
    k.dataset.h = html; k.innerHTML = html;
    const b = k.querySelector('[data-min-kid]'); if(b) b.onclick = () => kalDetail(b.dataset.minKid);
    const team = k.querySelector('[data-min-team]'); if(team) team.onclick = () => goTab('meinteam');
  }
}
// Karte „Du bist abgemeldet“: eine laufende oder bevorstehende eigene Abwesenheit
const min153Tag = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '.' + m[2] + '.' : String(d || ''); };
const min153Grund = g => (MIN153_GRUND.find(x => x[0] === g) || [g, g])[1];
function min153AbwKarte(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('abwHome'); const d = MIN153.abw, a = svMinimal() && d && d.ok && (d.liste || [])[0];
  if(!a){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'abwHome'; k.className = 'card'; k.setAttribute('aria-label', 'Deine Abwesenheit'); home.appendChild(k); }
  const laeuft = a.von <= kalHeute();
  const html = `<h3>${laeuft ? 'Du bist gerade abgemeldet' : 'Du bist bald weg'}</h3><p class="note">${min153E(min153Grund(a.grund))}: vom ${min153E(min153Tag(a.von))} bis ${min153E(min153Tag(a.bis))}. Für Trainings und Termine in dieser Zeit bist du automatisch abgemeldet.</p>
    <div class="btnrow"><button type="button" class="btn ghost" data-min-abw>Abwesenheit ansehen</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; k.querySelector('[data-min-abw]').onclick = () => goTab('abwesend'); }
}
// Nachtrag 0.99.241: Hinweis zur Abwesenheit, immer da (ohne „Später“), nur mit verbundenem Spieler, unter Fit-Inn und Fragen
function min153AbwTipp(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('abwTipp'); const d = MIN153.abw;
  if(!svMinimal() || !d || !d.ok){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'abwTipp'; k.className = 'card'; k.setAttribute('aria-label', 'Abwesenheit eintragen');
    k.innerHTML = `<h3>Bist du mal nicht da?</h3><p class="note">Trag Urlaub und andere Abwesenheiten frühzeitig ein. Dann weiß der Trainer Bescheid und plant ohne dich, und du bekommst in der Zeit keine Fragen zum Training.</p>
      <div class="btnrow"><button type="button" class="btn ghost" data-min-abwtipp>Abwesenheit eintragen</button></div>`;
    k.querySelector('[data-min-abwtipp]').onclick = () => goTab('abwesend'); home.appendChild(k); }
}
if(typeof hzOrdnen === 'function'){ const _ho153 = hzOrdnen; hzOrdnen = function(){ try{ min153AbwKarte(); min153StartKarte(); min153AbwTipp(); }catch(e){ console.warn('Start 0.99.240', e); } return _ho153.apply(this, arguments); }; }

/* ---------- Termine: nur Eigenes, 14 Tage, dazu immer das nächste Spiel ---------- */
async function min153Fragen(){
  const abruf = ++MIN153.fragenAbruf, konto = min153Key();
  MIN153.fragen = null;
  try{
    const h = kalHeute();
    const { data, error } = await SVB.sb.rpc('meine_termin_fragen', { p_von:kalAdd(h,-1), p_bis:kalAdd(h,120) });
    if(!error && data && abruf === MIN153.fragenAbruf && konto === min153Key()){
      const team = 'team_id' in data ? data.team_id : ({1:'h1',2:'h2'})[data.team];
      MIN153.fragen = { ...data, team_id:team || null, konto };
    }
  }catch(e){ /* Bis ein Abruf gelingt, werden keine Mannschaftstermine angezeigt. */ }
  return MIN153.fragen;
}
function min153Mischen(){ const F = MIN153.fragen; if(!F || !Array.isArray(F.items)) return; const ids = new Set(KAL.items.map(i => String(i.id)));
  F.items.forEach(i => { if(!ids.has(String(i.id))) KAL.items.push(i); }); }
function min153Eigen(i){
  const f = MIN153.fragen && MIN153.fragen.konto === min153Key() ? MIN153.fragen : null;
  const m = f && f.team_id;
  if(!i || i.k === 'geb') return false;
  if(i.k === 'training' && i.ab) return !!f && (f.items || []).some(x => String(x.id) === String(i.id));
  if(i.k === 'training') return true;                 // der Server liefert nur Trainings und Abstimmungen, auf deren Liste man steht
  if(i.k === 'spiel') return !!m && i.m === m;
  if(i.k === 'event'){ if(f && (f.events || []).some(id => String(id) === String(i.id))) return true; const S = i.sicht || [];
    return !!m && S.length > 0 && S.includes('team:' + m) && S.every(x => /^team:/.test(x)); }
  return false; }
function min153Liste(){
  if(!KAL.loaded) return [];
  const h = kalHeute(), bis = kalAdd(h, 14);
  const eigen = KAL.items.filter(i => min153Eigen(i) && (i.bis || i.d) >= h);
  const L = eigen.filter(i => i.d <= bis);
  const spiel = eigen.filter(i => i.k === 'spiel' && !i.erg).sort((a, b) => a.d.localeCompare(b.d) || String(a.z || '').localeCompare(String(b.z || '')))[0];
  if(spiel && !L.includes(spiel)) L.push(spiel);
  return L.sort((a, b) => a.d.localeCompare(b.d) || String(a.z || '99').localeCompare(String(b.z || '99')));
}
if(typeof kalSichtbar === 'function'){ const _ks153 = kalSichtbar; kalSichtbar = function(){ return svMinimal() ? min153Liste() : _ks153.apply(this, arguments); }; }
if(typeof kalRender === 'function'){ const _kr153 = kalRender; kalRender = function(){
  if(!svMinimal()) return _kr153.apply(this, arguments);
  KAL.view = 'liste'; const r = _kr153.apply(this, arguments);
  try{ const P = document.getElementById('panel-kalender'); if(P){
      P.querySelectorAll('.trtop, #kalFrueher, .kal-fbar').forEach(x => x.remove());
      const leer = P.querySelector('#kalBody .empty'); if(leer) leer.textContent = 'In den nächsten 14 Tagen steht für dich nichts an.';
      const kn = P.querySelector('.kal-leer'); if(kn) kn.remove();
      if(!P.querySelector('.min-kalkopf')){ const p = document.createElement('p'); p.className = 'note min-kalkopf'; p.style.margin = '0 0 12px';
        p.innerHTML = '<strong>Deine Termine</strong><span>Die nächsten 14 Tage und dein nächstes Spiel</span>'; P.insertBefore(p, P.firstChild); } } }catch(e){ console.warn('Termine 0.99.240', e); }
  return r; }; }
if(typeof kalLoad === 'function'){ const _kl153 = kalLoad; kalLoad = async function(){ const fragen = svMinimal() ? min153Fragen() : null;
  const r = await _kl153.apply(this, arguments);
  try{ if(fragen && svMinimal()){ await fragen; min153Mischen(); if(svCurTab() === 'kalender') kalRender(); if(typeof hzOrdnen === 'function') hzOrdnen(); } }catch(e){} return r; }; }
// Abstimmungen zu Spielen und Sonstigem sehen aus wie ein Training, heißen aber wie das, was sie sind
const min153Art = i => i && i.ab ? (i.ab === 'spiel' ? 'Spiel' : 'Abstimmung') : '';
if(typeof kalItemHtml === 'function'){ const _ki153 = kalItemHtml; kalItemHtml = function(i){ const h = _ki153.apply(this, arguments);
  return min153Art(i) ? h.replace('<span class="kal-tag">Training</span>', '<span class="kal-tag">' + min153Art(i) + '</span>') : h; }; }
if(typeof kalDetail === 'function'){ const _kd153 = kalDetail; kalDetail = function(id){ const r = _kd153.apply(this, arguments);
  try{ const M = document.getElementById('modal'), i = kalItem(id);
    if(M && min153Art(i)){ const t = M.querySelector('.kal-dh .kal-tag'); if(t) t.textContent = min153Art(i); }
    // Spieler: „In den Kalender“ bleibt, Teilen und WhatsApp nicht
    if(M && svMinimal()) M.querySelectorAll('#kalShare, .kal-akt a[href*="wa.me"], .kal-akt [data-wa]').forEach(x => x.remove());
    // Nachtrag 0.99.241: Termin mit Abstimmung, auf deren Liste man steht: eigene Antwort und Zu- oder Absage wie beim Training
    if(M && svMinimal() && i && i.k === 'event'){ const ep = ((MIN153.fragen && MIN153.fragen.event_polls) || {})[String(i.id)]; if(ep && ep.poll) min153EvAntwort(i, ep); } }catch(e){}
  return r; }; }
async function min153EvAntwort(i, ep){
  const M = document.getElementById('modal'); if(!M || M.querySelector('#minEvAntw')) return; const akt = M.querySelector('.kal-akt');
  const box = document.createElement('div'); box.className = 's102-antw'; box.id = 'minEvAntw'; if(akt) akt.before(box); else M.appendChild(box);
  const vorbei = (i.bis || i.d) < kalHeute() || !!ep.zu;
  box.setAttribute('aria-live','polite');
  box.innerHTML = '<p class="note">Lade deine Antwort …</p>';
  let f = null; try{ const r = await SVB.sb.from('push_fragen').select('id,antwort').eq('art', 'poll').contains('ziel', { poll:ep.poll }).order('created_at', { ascending:false }).limit(1); if(r.error) throw r.error; f = (r.data || [])[0] || null; }catch(e){
    if(!box.isConnected)return;
    box.innerHTML='<p class="note">Deine Antwort konnte nicht geladen werden.</p><button type="button" class="btn ghost" data-ev-retry>Erneut versuchen</button>';
    box.querySelector('button').onclick=()=>{ box.remove(); min153EvAntwort(i,ep); };
    return;
  }
  if(!box.isConnected) return;
  const mal = () => { const a = f ? f.antwort : ep.antwort;
    if(typeof kalZusageAlarm==='function')kalZusageAlarm(box,i,a);
    box.innerHTML = `<p class="s102-st ${a === 'ja' ? 'ja' : a === 'nein' ? 'nein' : 'offen'}">${a === 'ja' ? 'Du hast zugesagt.' : a === 'nein' ? 'Du hast abgesagt.' : 'Deine Antwort ist noch offen.'}</p>`
      + (vorbei ? '<p class="note">Der Termin ist vorbei oder die Abstimmung ist geschlossen.</p>' : !f ? '<p class="note">Für diesen Termin gibt es noch keine Frage an dich. Melde dich bitte beim Trainerteam.</p>'
        : `<div class="s102-kn"><button type="button" class="btn${a === 'ja' ? '' : ' ghost'}" data-min-eva="ja" aria-pressed="${a === 'ja'}">Ich bin dabei</button><button type="button" class="btn${a === 'nein' ? '' : ' ghost'}" data-min-eva="nein" aria-pressed="${a === 'nein'}">Ich kann nicht</button></div><p class="note small">Ändern kannst du bis zum Termin.</p>`);
    box.querySelectorAll('[data-min-eva]').forEach(b => b.onclick = () => paEinmal(b, async () => {
      const w = b.dataset.minEva;
      if(box.dataset.saving==='1')return;
      box.dataset.saving='1';
      const other=box.querySelector('[data-min-eva]:not([data-min-eva="'+w+'"])');
      if(other)other.disabled=true;
      try{
      // Veranstaltungen brauchen keinen Grund; s117AbsageWenn fragt den Server und öffnet nur bei Training und Spiel das Fenster
      if(w === 'nein' && typeof s117AbsageWenn === 'function'){ try{ if(await s117AbsageWenn(f.id, x => { f.antwort = x; ep.antwort = x; mal(); })) return; }catch(e){} }
      try{ const r = await SVB.sb.rpc('frage_antwort', { p_id:f.id, p_wert:w, p_via:'app' }); if(r.error) throw r.error; f.antwort = w; ep.antwort = w; mal();
        kToast(w === 'ja' ? 'Zusage ist gespeichert.' : 'Absage ist gespeichert.');
        try{ if(typeof frLaden === 'function') frLaden(true).then(() => { try{ frKarte(); }catch(e){} }); }catch(e){} }
      catch(e){ kToast(min153Fehler(e)); }
      }finally{ delete box.dataset.saving; if(other)other.disabled=false; }
    }, 'Speichert …')); };
  mal();
}

/* ---------- Abwesenheit ---------- */
async function min153AbwLaden(){ if(MIN153.abwLaedt) return MIN153.abwLaedt;
  MIN153.abwLaedt = (async () => { try{ const { data, error } = await SVB.sb.rpc('meine_abwesenheit'); if(error) throw error; MIN153.abw = data || null; }
    catch(e){ MIN153.abw = MIN153.abw || { ok:false, grund:'fehler' }; } MIN153.abwLaedt = null; return MIN153.abw; })();
  return MIN153.abwLaedt; }
const min153Fehler = e => { try{ return typeof svFehlerText === 'function' ? svFehlerText(e) : ((e && e.message) || 'Das hat nicht geklappt.'); }catch(x){ return 'Das hat nicht geklappt.'; } };
async function min153AbwSeite(neu){
  const P = min153Panel(); if(!P) return; min153Css();
  if(!MIN153.abw || neu){ if(!MIN153.abw) P.innerHTML = '<div class="min-wrap"><div class="card">Lädt …</div></div>'; await min153AbwLaden(); }
  min153AbwZeichnen();
}
function min153AbwZeichnen(meldung){
  const P = min153Panel(); if(!P) return; const d = MIN153.abw;
  if(!d || !d.ok){ P.innerHTML = `<div class="min-wrap"><div class="card"><h3>Ich bin weg</h3><p class="note">${d && d.grund === 'kein_spieler'
      ? 'Dein Konto ist noch keinem Spieler zugeordnet. Bitte sag der Abteilungsleitung Bescheid, danach kannst du hier eintragen, wann du nicht kannst.'
      : 'Deine Abwesenheiten lassen sich gerade nicht laden. Bitte später nochmal.'}</p></div></div>`; return; }
  const h = kalHeute(), max = kalAdd(h, 365), L = d.liste || [];
  const F = MIN153.form || (MIN153.form = { von:h, bis:kalAdd(h, 1), grund:'urlaub', notiz:'' });
  P.innerHTML = `<div class="min-wrap">
    <div class="card"><h3>Ich bin weg</h3><p class="note">Trag frühzeitig ein, wann du nicht kannst. Für alle Trainings und Termine in dem Zeitraum bist du dann automatisch abgemeldet.</p>
      <div class="min-zwei"><label>Von<input type="date" id="minVon" value="${min153E(F.von)}" min="${h}" max="${max}"></label><label>Bis<input type="date" id="minBis" value="${min153E(F.bis)}" min="${h}" max="${max}"></label></div>
      <div class="min-gruende" role="group" aria-label="Grund">${MIN153_GRUND.map(g => `<button type="button" data-min-grund="${g[0]}" aria-pressed="${F.grund === g[0]}">${min153E(g[1])}</button>`).join('')}</div>
      <label class="min-feld">Notiz für den Trainer (freiwillig)<textarea id="minNotiz" maxlength="200" rows="2">${min153E(F.notiz)}</textarea></label>
      <button type="button" class="btn min-los" id="minLos">Eintragen</button>
      <p class="min-msg${meldung ? ' ' + meldung[0] : ''}" id="minMsg" role="status" aria-live="polite">${meldung ? min153E(meldung[1]) : ''}</p></div>
    <div class="card"><h3>Deine Einträge</h3>${L.length ? L.map(a => `<div class="min-eintr"><span><b>${min153E(min153Grund(a.grund))}</b><small>${min153E(min153Tag(a.von))} bis ${min153E(min153Tag(a.bis))}${a.notiz ? ' · ' + min153E(a.notiz) : ''}</small></span>
        <button type="button" class="btn ghost" data-min-weg="${min153E(a.id)}">Löschen</button></div>`).join('') : '<p class="note">Du hast gerade nichts eingetragen.</p>'}</div></div>`;
  const merk = () => { F.von = P.querySelector('#minVon').value; F.bis = P.querySelector('#minBis').value; F.notiz = P.querySelector('#minNotiz').value; };
  P.querySelector('#minVon').onchange = () => { merk(); if(F.bis < F.von){ F.bis = F.von; P.querySelector('#minBis').value = F.von; } };
  P.querySelector('#minBis').onchange = merk; P.querySelector('#minNotiz').oninput = merk;
  P.querySelectorAll('[data-min-grund]').forEach(b => b.onclick = () => { F.grund = b.dataset.minGrund; P.querySelectorAll('[data-min-grund]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); });
  const msg = P.querySelector('#minMsg'), los = P.querySelector('#minLos');
  los.onclick = async () => { merk(); if(los.disabled) return;
    if(!F.von || !F.bis || F.bis < F.von){ msg.className = 'min-msg fehler'; msg.textContent = 'Bitte einen gültigen Zeitraum wählen.'; return; }
    los.disabled = true; los.textContent = 'Einen Moment …';
    try{ const { data, error } = await SVB.sb.rpc('meine_abwesenheit_setzen', { p_von:F.von, p_bis:F.bis, p_grund:F.grund, p_notiz:F.notiz || null }); if(error) throw error;
      const n = +(data && data.abgesagt) || 0, von = F.von, bis = F.bis;
      MIN153.form = null; await min153AbwLaden(); min153Danach();
      min153AbwZeichnen(['ok', min153AbwText(von, bis, n)]);
    }catch(e){ los.disabled = false; los.textContent = 'Eintragen'; msg.className = 'min-msg fehler'; msg.textContent = min153Fehler(e); } };
  P.querySelectorAll('[data-min-weg]').forEach(b => b.onclick = async () => {
    if(!b.classList.contains('sicher')){ b.classList.add('sicher'); b.textContent = 'Wirklich löschen?'; setTimeout(() => { if(b.isConnected && b.classList.contains('sicher')){ b.classList.remove('sicher'); b.textContent = 'Löschen'; } }, 5000); return; }
    b.disabled = true; b.textContent = 'Löscht …';
    try{ const { error } = await SVB.sb.rpc('meine_abwesenheit_loeschen', { p_id:b.dataset.minWeg }); if(error) throw error;
      await min153AbwLaden(); min153Danach(); min153AbwZeichnen(['ok', 'Gelöscht. Deine Absagen aus diesem Zeitraum sind zurückgenommen.']); }
    catch(e){ b.disabled = false; b.classList.remove('sicher'); b.textContent = 'Löschen'; msg.className = 'min-msg fehler'; msg.textContent = min153Fehler(e); } });
}
// Nachtrag 0.99.241: Zahl aus abgesagt (alle Abstimmungen im Zeitraum), ohne Absage nur der Zeitraum
function min153AbwText(von, bis, n){ const t = `Du bist vom ${min153Tag(von)} bis ${min153Tag(bis)} abgemeldet.`;
  return n > 0 ? t + ' ' + (n === 1 ? '1 Termin in dieser Zeit ist abgesagt.' : n + ' Termine in dieser Zeit sind abgesagt.') : t; }
// Nach Eintragen oder Löschen: Fragen, Termine und Startseite neu
function min153Danach(){
  try{ if(typeof frLaden === 'function') frLaden(true).then(() => { try{ frKarte(); }catch(e){} }); }catch(e){}
  try{ MIN153.fragen = null; if(typeof kalLoad === 'function') kalLoad(null, null, true); }catch(e){}
  try{ min153AbwKarte(); if(typeof hzOrdnen === 'function') hzOrdnen(); }catch(e){}
}

/* ---------- Mein Konto, Passkey-Fenster, Willkommen ---------- */
{ const _sm153 = svModal; svModal = function(){ try{ const M = document.getElementById('modal'); if(M) M.classList.remove('min153-konto'); }catch(e){} return _sm153.apply(this, arguments); }; }
{ const _ac153 = svAccount; svAccount = function(){ const r = _ac153.apply(this, arguments);
  try{ if(svMinimal()){ const M = document.getElementById('modal'); if(M){ M.classList.add('min153-konto'); const h = M.querySelector('#n77Ueber > h4'); if(h) h.textContent = 'Rechtliches'; } } }catch(e){}
  return r; }; }
if(typeof pskHinweis === 'function'){ const _ph153 = pskHinweis; pskHinweis = function(){ if(svMinimal()) return; return _ph153.apply(this, arguments); }; }
/* ---------- Schalter für Admins unter Nutzer & Rollen ---------- */
async function min153SchalterKarte(){
  const P = document.getElementById('panel-admin'); if(!P || typeof isAdmin !== 'function' || !isAdmin()) return;
  let k = P.querySelector('#min153Schalter');
  if(!k){ k = document.createElement('div'); k.className = 'card'; k.id = 'min153Schalter'; P.insertBefore(k, P.firstChild); min153Css(); }
  let an = null; try{ const { data, error } = await SVB.sb.rpc('spieler_minimal'); if(error) throw error; an = !!data; }catch(e){}
  if(!k.isConnected) return;
  k.innerHTML = `<label class="min-schalter"><span><h3 style="margin:0">Minimalansicht für Spieler</h3><span class="note" style="display:block;margin-top:6px">Spieler sehen nur Start, Termine, Abwesenheit und Fit-Inn. Aus heißt: Spieler sehen die App wie bisher. Gilt beim nächsten Öffnen der App, ohne neue Version.</span></span>
    <input type="checkbox" id="min153An"${an ? ' checked' : ''}${an === null ? ' disabled' : ''} aria-label="Minimalansicht für Spieler"></label>${an === null ? '<p class="note">Der Stand ließ sich gerade nicht laden.</p>' : ''}`;
  const c = k.querySelector('#min153An'); c.onchange = async () => { c.disabled = true;
    try{ const { error } = await SVB.sb.rpc('spieler_minimal_setzen', { p_an:c.checked }); if(error) throw error; kToast(c.checked ? 'Minimalansicht für Spieler ist an.' : 'Minimalansicht für Spieler ist aus.'); }
    catch(e){ c.checked = !c.checked; kToast(min153Fehler(e)); } c.disabled = false; };
}
if(typeof svAdminRender === 'function'){ const _ar153 = svAdminRender; svAdminRender = async function(){ const r = await _ar153.apply(this, arguments); try{ await min153SchalterKarte(); }catch(e){} return r; }; }

/* ---------- Start der App ---------- */
async function min153Pruefen(){
  if(svRole() !== 'spieler' || min153Kind()) return;
  try{ const { data, error } = await SVB.sb.rpc('spieler_minimal'); if(error) throw error; const an = !!data;
    if(an !== svMinimal()){ min153Merken(an); min153Anwenden(); } else min153Merken(an); }catch(e){}
  if(!svMinimal()) return;
  await Promise.all([min153Fragen(), min153AbwLaden()]);
  try{ if(!KAL.loaded && !KAL.busy) kalLoad(); else { min153Mischen(); if(svCurTab() === 'kalender') kalRender(); } }catch(e){}
  try{ if(typeof fiKarten === 'function') fiKarten(false); }catch(e){}
  try{ min153AbwKarte(); if(typeof hzOrdnen === 'function') hzOrdnen(); }catch(e){}
}
try{ min153Anwenden(); }catch(e){ console.warn('Minimalansicht', e); }
{ const _sa153 = typeof svrApply === 'function' ? svrApply : null; if(_sa153) svrApply = function(){ const r = _sa153.apply(this, arguments); try{ if(svMinimal()) min153Anwenden(); }catch(e){} return r; }; }
try{ const los = () => { min153Pruefen(); setTimeout(min153Pruefen, 4000); }; if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los(); }catch(e){}
document.addEventListener('visibilitychange', () => { try{ if(document.visibilityState === 'visible' && svRole() === 'spieler') min153Pruefen(); }catch(e){} });

/* =====================================================================
   Beta 0.99.291 · Offene Spieleranfragen für die Leitung (Lukas, 14.12.2026)
   - Karte #ssHome auf der Startseite der Leitung unter „Wartet auf dich“ (HZ_SICHT.leitung.a in svm107.js):
     je offene Anfrage aus „Als Spieler anmelden“ Name und Mannschaft, Knopf „Prüfen“ öffnet spielerstart.html#leitung.
   - Mitteilungen mit data.typ 'spielerstart' („Neue Spieleranfrage“, „Spieleranfrage wartet“) führen beim Antippen
     direkt dorthin; stehen sie mit anderen Nachrichten zusammen, tragen sie den Knopf „Prüfen“.
   - In Nutzer & Rollen trägt der Knopf „Spieleranfragen prüfen“ (svm91.js, [data-spielerstart]) die Zahl der offenen Anfragen.
   Daten: public.spielerstart_offen() (352), nur Admin und Vorstand, ohne Kontaktdaten. Freigegeben wird nur auf spielerstart.html.
   ===================================================================== */
const SS = { L: [], am: 0, laedt: null };
const SS_ZIEL = 'spielerstart.html#leitung';
const ssE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function ssDarf(){ return typeof canManage === 'function' && canManage() && typeof SVB !== 'undefined' && !!SVB.sb; }
async function ssLaden(neu){
  if(!ssDarf()){ SS.L = []; return SS.L; }
  if(!neu && Date.now() - SS.am < 20000) return SS.L;
  if(!SS.laedt) SS.laedt = (async () => {
    try{ const { data, error } = await SVB.sb.rpc('spielerstart_offen'); if(!error && Array.isArray(data)){ SS.L = data; SS.am = Date.now(); } }
    finally{ SS.laedt = null; }
  })();
  try{ await SS.laedt; }catch(e){}   // Bei einer Störung bleibt die zuletzt bekannte Liste stehen.
  return SS.L;
}
function ssOeffnen(){ try{ if(typeof closeOverlay === 'function') closeOverlay(); }catch(e){} location.href = SS_ZIEL; }
function ssSeit(t){ try{ return typeof svAgo === 'function' ? svAgo(t) : ''; }catch(e){ return ''; } }
function ssHomeZeigen(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('ssHome');
  if(!SS.L.length || !ssDarf()){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'ssHome'; k.className = 'card zh-karte ss-karte'; k.setAttribute('aria-label', 'Spieleranfragen'); home.appendChild(k); }
  const n = SS.L.length;
  const html = `<div class="sechead" style="margin:0 0 6px">${n === 1 ? 'Spieleranfrage wartet' : n + ' Spieleranfragen warten'}</div>
    <div class="zh-liste">${SS.L.slice(0, 5).map(a => `<a class="zh-z ss-z" href="${SS_ZIEL}" data-ss="${ssE(a.id)}"><span class="zh-av" aria-hidden="true">${ssE((String(a.name || '?').trim()[0] || '?').toUpperCase())}</span>
      <span class="zh-tx"><b>${ssE(a.name)}</b><small>${ssE([a.team, a.erneuern ? 'Passwort erneuern' : '', ssSeit(a.am)].filter(Boolean).join(' · '))}</small></span><span class="zh-go" aria-hidden="true">›</span></a>`).join('')}</div>
    ${n > 5 ? `<p class="zh-mehr">und ${n - 5} weitere</p>` : ''}
    <div class="btnrow"><a class="btn" href="${SS_ZIEL}" data-ss-pruefen>Prüfen</a></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; }
}
function ssZahlZeigen(){
  const n = SS.L.length;
  document.querySelectorAll('a[data-spielerstart]').forEach(a => {
    const html = 'Spieleranfragen prüfen' + (n ? ` <span class="ss-zahl" data-ss-zahl>${n}</span>` : '');
    if(a.dataset.h !== html){ a.dataset.h = html; a.innerHTML = html; }
    a.setAttribute('aria-label', n ? `Spieleranfragen prüfen, ${n} offen` : 'Spieleranfragen prüfen, keine offen');
  });
}
async function ssAuffrischen(neu){ if(!ssDarf()) return; await ssLaden(neu); ssHomeZeigen(); ssZahlZeigen(); }
if(typeof renderHome === 'function'){ const _rh154 = renderHome; renderHome = function(){ const r = _rh154.apply(this, arguments); try{ void ssAuffrischen(false); }catch(e){} return r; }; }
if(typeof zgKarte === 'function'){ const _zg154 = zgKarte; zgKarte = async function(){ const r = await _zg154.apply(this, arguments); try{ await ssAuffrischen(false); ssZahlZeigen(); }catch(e){} return r; }; }
document.addEventListener('visibilitychange', () => { if(!document.hidden) void ssAuffrischen(true); });
window.addEventListener('focus', () => void ssAuffrischen(false));
setInterval(() => { if(!document.hidden && document.querySelector('#panel-home.active, #panel-admin.active')) void ssAuffrischen(true); }, 60000);

/* ---------- Mitteilungen zur Spieleranfrage: Antippen führt zur Freigabe ---------- */
if(typeof svzInhalt === 'function'){ const _zi154 = svzInhalt; svzInhalt = async function(m){ const x = await _zi154.apply(this, arguments);
  try{ if(m && m.data && m.data.typ === 'spielerstart') x.knopf = `<a class="btn" href="${SS_ZIEL}" data-ss-pruefen>Prüfen</a>`; }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz154 = svMeldungZeigen; svMeldungZeigen = async function(ids){
  const owner=SVU?.id;
  if(!owner)return;
  try{
    if(Array.isArray(ids) && ids.length && typeof SVB !== 'undefined' && SVB.sb){
      const { data, error } = await SVB.sb.from('meldungen').select('id,data,gelesen_at').in('id', ids);
      if(SVU?.id!==owner||window.__svbcOut)return;
      // Nur wenn alle angetippten Nachrichten Spieleranfragen sind, direkt weiter. Sonst das übliche Blatt mit dem Knopf „Prüfen“.
      if(!error && Array.isArray(data) && data.length === ids.length && data.every(m => m.data && m.data.typ === 'spielerstart')){
        const neu = data.filter(m => !m.gelesen_at).map(m => m.id);
        if(neu.length){ try{ const r=await SVB.sb.rpc('meldungen_gelesen', { p_ids: neu });if(!r?.error&&SVU?.id===owner)window.dispatchEvent(new Event('sv-news-read')); }catch(e){} }
        if(SVU?.id===owner&&!window.__svbcOut)ssOeffnen(); return;
      }
    }
  }catch(e){}
  if(SVU?.id!==owner||window.__svbcOut)return;
  return _mz154.apply(this, arguments);
}; }

(function(){var s=document.createElement('style');s.textContent=".ss-karte .zh-z{text-decoration:none}\n.ss-zahl{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;margin-left:6px;border-radius:11px;background:#ff8731;color:#041127;font-weight:800;font-size:13px;line-height:1;vertical-align:middle}\n";document.head.appendChild(s);})();
/* =====================================================================
   Beta 0.99.306 · Spielerstart: Einstieg für neue Spieler (Albert, 14.12.2026)
   Beta 0.99.323 · Ausstattung (Albert, 15.12.2026): Körper einmal eingeben (Größe, Gewicht, Figur als Bild,
   Schuhgröße), daraus Vorschläge für Spieltrikot, Short, Stutzen, Präsentationsshirt, Jacke, Hose, je mit Sitz
   eng, normal, locker. 11teamsports Schritt für Schritt (35 % Vereinskollektion, 15 % auf alles andere),
   Wunschnummer, die fünf Ansprechpartner zum Kopieren.
   - Karte #obHome auf der Startseite (Spieler der Ersten und Zweiten mit Kaderplatz), solange nicht fertig.
   - Vollbild #obHub (z-index 55 wie das Stadionheft-Blatt, Dialoge der App mit 60 liegen darüber).
   - Leitung (Admin, Vorstand): Karte #obLeit unter Nutzer & Rollen.
   Daten: 367_spieler_onboarding.sql und 370_spieler_ausstattung.sql. Kontakte, Gruppenlinks, Einladungslink und
   Clubcode von 11teamsports stehen nur in der Datenbank, nie im Repo. Körpergröße, Gewicht und Figur bleiben im Gerät.
   Verschickt wird nichts: Anrufen, WhatsApp und Beitreten löst immer die Person selbst aus.
   Grafiken tauschen: OB_BILD (Fotos) und obTeilSvg, obFigurSvg (Zeichnungen), siehe docs/UEBERGABE_NEUZUGANG_CODEX.md.
   ===================================================================== */
const OB = { d: null, i: 0, laedt: null, ei: 0, seite: 'vorn', farbe: 'heim', g: null, k: null };
const OB_GR = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
/* Bestellt wird S bis XXL (Albert, 15.12.2026: „Größe S - XXL reichen!“). Gespeichert wird 2XL, gezeigt XXL. */
const OB_AUSWAHL = ['S', 'M', 'L', 'XL', '2XL'];
const obGrT = g => g === '2XL' ? 'XXL' : (g || '');
const OB_SCHRITTE = ['start', 'koerper', 'trikot', 'shirt', 'jacke', 'elf', 'nummer', 'app', 'fitinn', 'kontakte', 'gruppen', 'fertig'];
const OB_ZAEHLT = ['groessen', 'elf', 'nummer', 'app', 'fitinn', 'kontakte', 'gruppen'];
/* Nur Oberteile (Albert, 15.12.2026: „Bestellen nur Oberteile, Hosen haben wir genug“). Je Teil ein eigener Schritt. */
const OB_TEILE = {
  trikot: { t: 'Spieltrikot', k: 'Spielkleidung', art: 'ober', sub: 'Orange und Blau, eine Größe für beide', bild: 'Trikot' },
  shirt: { t: 'Präsentationsshirt', k: 'Präsentation', art: 'ober', sub: 'Weiß, adidas Squadra 25. Für Anreise und Aufwärmen', bild: 'Shirt' },
  jacke: { t: 'Präsentationsjacke', k: 'Präsentation', art: 'ober', sub: 'Schwarz, adidas Squadra 25', bild: 'Jacke' }
};
const OB_FIGUR = {
  schlank: { t: 'Schlank', b: -2, w: -2, sh: 34, wa: 26, hp: 29, arm: 11 },
  normal: { t: 'Normal', b: 0, w: 0, sh: 38, wa: 31, hp: 32, arm: 13 },
  sportlich: { t: 'Sportlich', b: 3, w: -4, sh: 45, wa: 29, hp: 31, arm: 15 },
  kraeftig: { t: 'Kräftig', b: 2, w: 5, sh: 43, wa: 40, hp: 39, arm: 16 }
};
/* Fotos aus dem Trikot-Creator und der Präsentation. Hat Codex eigene Grafiken gebaut, hier den Pfad eintragen. */
const OB_BILD = { heim:'partner/k-heim-v.webp', auswaerts:'partner/k-auswaerts-v.webp', shirt:'partner/k-weiss-v.webp', jacke:'partner/k-anzug-v.webp' };
const obE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const obSb = () => (typeof SVB !== 'undefined' && SVB.sb) || null;
const obVor = n => String(n || '').trim().split(/\s+/)[0] || '';
const obNach = n => { const t = String(n || '').trim().split(/\s+/); return (t.length > 1 ? t[t.length - 1] : t[0] || '').toUpperCase(); };
const obTeamT = t => t === '2' ? 'Zweite Mannschaft' : 'Erste Mannschaft';
const obRuhig = () => { try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const obWa = t => { let d = String(t || '').replace(/[^0-9]/g, ''); if(d.startsWith('00')) d = d.slice(2); else if(d.startsWith('0')) d = '49' + d.slice(1); return d; };
const obUid = () => { try{ return (typeof SVU !== 'undefined' && SVU && SVU.id) || ''; }catch(e){ return ''; } };
const obVib = () => { try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){} };

/* Körperangaben nur im Gerät */
function obKLaden(){ if(OB.k) return OB.k; let k = null; try{ k = JSON.parse(localStorage.getItem('sv_ob_k:' + obUid()) || 'null'); }catch(e){}
  OB.k = Object.assign({ cm: '', kg: '', figur: '', schuh: '' }, k || {}); if(OB.d && OB.d.schuh && !OB.k.schuh) OB.k.schuh = OB.d.schuh; return OB.k; }
function obKMerken(){ try{ localStorage.setItem('sv_ob_k:' + obUid(), JSON.stringify(OB.k)); }catch(e){} }
/* Größen je Teil: {g, sitz, hand} */
function obGLaden(){
  if(OB.g) return OB.g;
  const d = OB.d || {}, s = d.groessen || {}, g = {};
  for(const t of Object.keys(OB_TEILE)) if(s[t] && s[t].g) g[t] = { g: s[t].g, sitz: s[t].sitz || 'normal', hand: true };
  if(!g.trikot && d.trikot) g.trikot = { g: d.trikot, sitz: 'normal', hand: true };
  if(!g.jacke && d.anzug) g.jacke = { g: d.anzug, sitz: 'normal', hand: true };
  return OB.g = g;
}

async function obLaden(neu){
  const sb = obSb(); if(!sb) return null;
  if(!neu && OB.d) return OB.d;
  if(!OB.laedt) OB.laedt = (async () => {
    try{ const { data, error } = await sb.rpc('onboarding_laden'); if(!error && data) OB.d = data; }catch(e){}
    // Größen aus der Kabine (kabine.html, 0.99.308) einmal übernehmen, wenn noch keine gespeichert sind
    try{
      let k = JSON.parse(localStorage.getItem('svbc_kabine') || 'null');
      // Nur nach dem Absenden in der Kabine und nur für das Konto mit derselben E-Mail (0.99.322); alte Merker nach 14 Tagen weg
      if(k && k.seit && Date.now() - k.seit > 14 * 864e5){ localStorage.removeItem('svbc_kabine'); k = null; }
      if(k && k.ab === true){ let mail = ''; try{ mail = String(((await sb.auth.getUser()).data.user || {}).email || '').toLowerCase(); }catch(e){} if(!mail || mail !== k.mail) k = null; }
      else k = null;
      if(k && OB.d && OB.d.ok && !OB.d.trikot && OB_GR.includes(k.trikot)){
        const gr = { trikot: { g: k.trikot }, shirt: { g: k.trikot } };
        if(OB_GR.includes(k.anzug)) gr.jacke = { g: k.anzug };
        const r = await sb.rpc('onboarding_setzen', { p: { groessen: gr } }); if(!r.error && r.data){ OB.d = r.data; OB.g = null; }
      }
      if(k && OB.d && OB.d.ok) localStorage.removeItem('svbc_kabine');
    }catch(e){}
    finally{ OB.laedt = null; }
  })();
  await OB.laedt; return OB.d;
}
async function obSetzen(p){
  const sb = obSb(); if(!sb) return;
  try{ const { data, error } = await sb.rpc('onboarding_setzen', { p }); if(error) throw error; if(data) OB.d = data; }
  catch(e){ if(typeof kToast === 'function') kToast('Speichern ging gerade nicht: ' + String(e.message || e)); }
  obHomeZeigen();
}
const obErledigt = d => OB_ZAEHLT.filter(k => d && d.schritte && d.schritte[k]).length;

/* ---------- Karte auf der Startseite ---------- */
function obHomeZeigen(){
  const home = document.getElementById('panel-home'); if(!home) return;
  let k = document.getElementById('obHome'); const d = OB.d;
  if(!d || !d.ok || d.fertig){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'obHome'; k.className = 'card ob-karte'; k.setAttribute('aria-label', 'Spielerstart'); home.prepend(k); }
  const n = obErledigt(d), neu = n === 0;
  const html = `<span class="ob-kicker">Spielerstart · ${obE(obTeamT(d.team))}</span>
    <h3>${neu ? 'Willkommen im Team' : 'Fast startklar'}${d.name ? ', ' + obE(obVor(d.name)) : ''}</h3>
    <p>${neu ? 'Deine Ausstattung, 35 % bei 11teamsports, deine Nummer, App, Fit-Inn und die Leute, die du kennen musst. Fünf Minuten.' : `${n} von ${OB_ZAEHLT.length} erledigt. Mach den Rest in ein paar Minuten fertig.`}</p>
    <div class="ob-bar" aria-hidden="true"><i style="width:${Math.round(n / OB_ZAEHLT.length * 100)}%"></i></div>
    <div class="btnrow"><button type="button" class="btn ob-los" data-ob-start>${neu ? 'Los geht’s' : 'Weitermachen'}</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; k.querySelector('[data-ob-start]').onclick = () => obOeffnen(); }
}
async function obKarte(neu){
  const d = await obLaden(neu); obHomeZeigen();
  try{
    if(d && d.ok && !d.fertig && obErledigt(d) === 0 && (!navigator.webdriver || window.OB_TEST)){
      const key = 'sv_ob_auto:' + obUid();
      if(!localStorage.getItem(key) && !document.querySelector('#overlay.open, #obHub, #jwHub')){
        localStorage.setItem(key, '1'); setTimeout(() => { if(!document.querySelector('#overlay.open')) obOeffnen(); }, 1600);
      }
    }
  }catch(e){}
}

/* ---------- Vollbild ---------- */
function obOeffnen(schritt){
  const d = OB.d; if(!d || !d.ok) return;
  let h = document.getElementById('obHub');
  if(!h){ h = document.createElement('div'); h.id = 'obHub'; h.className = 'ob'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', 'Spielerstart'); document.body.appendChild(h); }
  document.documentElement.classList.add('ob-offen');
  const profil = JSON.stringify([obUid(), d.name]);
  if(OB_R.profil !== profil){ OB_R.fertig = {}; OB_R.profil = profil; }
  obKLaden(); obGLaden();
  OB.i = schritt != null ? (typeof schritt === 'string' ? Math.max(0, OB_SCHRITTE.indexOf(schritt)) : schritt) : obStartSchritt(d);
  obZeichnen();
}
function obStartSchritt(d){
  const s = d.schritte || {};
  if(!s.groessen){ const g = d.groessen || {}; if(g.trikot && g.shirt) return OB_SCHRITTE.indexOf('jacke'); if(g.trikot) return OB_SCHRITTE.indexOf('shirt'); if(Object.keys(g).length || d.trikot) return OB_SCHRITTE.indexOf('trikot'); return obErledigt(d) ? 1 : 0; }
  for(const k of ['elf', 'nummer', 'app', 'fitinn', 'kontakte', 'gruppen']) if(!s[k]) return OB_SCHRITTE.indexOf(k);
  return OB_SCHRITTE.length - 1;
}
function obZu(){ const h = document.getElementById('obHub'); try{ if(OB.lenis){ OB.lenis.destroy(); OB.lenis = null; } if(OB.shader){ OB.shader.dispose(); OB.shader = null; OB.shaderF = null; } }catch(e){} if(h) h.remove(); document.documentElement.classList.remove('ob-offen'); obHomeZeigen(); }
function obGehe(i, rueck){
  const los = () => { OB.i = Math.max(0, Math.min(OB_SCHRITTE.length - 1, i)); OB.rueck = !!rueck; if(OB_SCHRITTE[OB.i] === 'elf') OB.ei = rueck ? 3 : 0;
    obZeichnen(); const h = document.getElementById('obHub'); if(h) h.scrollTop = 0; if(OB.lenis) try{ OB.lenis.scrollTo(0, { immediate: true }); }catch(e){} };
  obUebergang(los, rueck ? 'zurueck' : 'vor');
}
/* View Transitions (Google Modern Web Guidance): Schritte gleiten, die große Größe verwandelt sich (Layout-Animation wie bei Codrops).
   Ohne Unterstützung oder bei „Bewegung reduzieren“ einfach sofort. */
function obUebergang(fn, art){
  if(!document.startViewTransition || obRuhig() || navigator.webdriver){ fn(); return; }
  document.documentElement.dataset.obVt = art || 'vor';
  try{ const t = document.startViewTransition(fn); t.finished.finally(() => { delete document.documentElement.dataset.obVt; }); }catch(e){ fn(); }
}
/* Nachladen der Gestaltungs-Bibliotheken (vendor/ob-ausstattung.min.js: Lenis, Fitty, Paper Shaders), nur im Spielerstart */
let OB_V = null;
function obVendor(){ if(window.OBV) return Promise.resolve(window.OBV); if(!OB_V) OB_V = new Promise(ok => { const s = document.createElement('script'); s.src = 'vendor/ob-ausstattung.min.js'; s.onload = () => ok(window.OBV || null); s.onerror = () => ok(null); document.head.appendChild(s); }); return OB_V; }
const OB_FARBEN = { grund: ['#041127', '#0b2a5c', '#2f5fd0', '#0c0e12'], auswaerts: ['#1a0c04', '#5c2a0b', '#ff8731', '#0c0e12'], hell: ['#041127', '#2b3340', '#c9d1dc', '#0c0e12'], jacke: ['#05060a', '#1c2230', '#2f5fd0', '#0c0e12'], elf: ['#0c1402', '#3d5a0e', '#d6ff41', '#0c0e12'] };
async function obDeko(hub){
  const V = await obVendor(); if(!V || !document.body.contains(hub)) return;
  // Paper Shaders: ruhiger Farbverlauf hinter allem, in den Farben des Vereins
  try{
    const bg = hub.querySelector('.ob-bg'), farben = OB_FARBEN.grund.map(c => V.getShaderColorFromString(c));
    OB.shader = new V.ShaderMount(bg, V.meshGradientFragmentShader, { u_colors: farben, u_colorsCount: 4, u_distortion: .75, u_swirl: .25, u_grainMixer: 0, u_grainOverlay: .06,
      u_fit: 0, u_scale: 1, u_rotation: 0, u_offsetX: 0, u_offsetY: 0, u_originX: .5, u_originY: .5, u_worldWidth: 0, u_worldHeight: 0 }, undefined, obRuhig() ? 0 : .35, 0, 1);
  }catch(e){ OB.shader = null; }
  // Lenis: weiches Scrollen im Vollbild (Rad und Trackpad; am Handy bleibt das normale Wischen)
  try{
    if(!obRuhig()){ OB.lenis = new V.Lenis({ wrapper: hub, content: hub.querySelector('.ob-inhalt'), smoothWheel: true, lerp: .12 });
      const lauf = t => { if(!OB.lenis) return; OB.lenis.raf(t); requestAnimationFrame(lauf); }; requestAnimationFrame(lauf); }
  }catch(e){ OB.lenis = null; }
  obNachZeichnen(hub, OB_SCHRITTE[OB.i]);
}
function obSplit(hub){
  if(obRuhig()) return;
  hub.querySelectorAll('.ob-buehne.neu h2').forEach(h2 => {
    if(h2.dataset.split) return; h2.dataset.split = '1'; let n = 0;
    const lauf = el => [...el.childNodes].forEach(k => {
      if(k.nodeType === 3){ const f = document.createDocumentFragment(); k.textContent.split(/(\s+)/).forEach(w => { if(!w) return; if(/^\s+$/.test(w)){ f.appendChild(document.createTextNode(w)); return; }
        const a = document.createElement('span'); a.className = 'ob-w'; const b = document.createElement('span'); b.textContent = w; b.style.animationDelay = (n++ * 55) + 'ms'; a.appendChild(b); f.appendChild(a); }); k.replaceWith(f); }
      else if(k.nodeType === 1 && k.tagName !== 'BR') lauf(k);
    });
    lauf(h2);
  });
}
function obKippen(hub){
  const b = hub.querySelector('.ob-buehne3'); if(!b || obRuhig() || b.dataset.kipp) return; b.dataset.kipp = '1';
  const setz = (x, y) => { b.style.setProperty('--rx', (y * -7).toFixed(2) + 'deg'); b.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); };
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); setz((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); });
  b.addEventListener('pointerleave', () => setz(0, 0));
}
function obNachZeichnen(hub, s){
  obSplit(hub); obKippen(hub);
  const V = window.OBV; if(!V) return;
  // Farbe des Hintergrunds je Schritt
  try{ if(OB.shader){ const f = s === 'trikot' ? (OB.farbe === 'auswaerts' ? 'auswaerts' : 'grund') : s === 'shirt' ? 'hell' : s === 'jacke' ? 'jacke' : s === 'elf' ? 'elf' : 'grund';
    if(OB.shaderF !== f){ OB.shaderF = f; OB.shader.setUniforms({ u_colors: OB_FARBEN[f].map(c => V.getShaderColorFromString(c)) }); } } }catch(e){}
  // Fitty: die Größe füllt ihren Rahmen, egal ob S oder 4XL
  try{ hub.querySelectorAll('.ob-gross-fit').forEach(el => V.fitty(el, { minSize: 56, maxSize: 210, multiLine: false })); }catch(e){}
  try{ hub.querySelectorAll('.ob-fit').forEach(el => V.fitty(el, { minSize: 40, maxSize: 160, multiLine: false })); }catch(e){}
}
function obZeichnen(){
  const hub = document.getElementById('obHub'); if(!hub) return;
  // Fester Hintergrund (Paper Shaders) bleibt stehen, nur der Inhalt wird neu gezeichnet
  let h = hub.querySelector(':scope > .ob-inhalt');
  if(!h){ hub.innerHTML = '<div class="ob-bg" aria-hidden="true"></div><div class="ob-inhalt"></div>'; h = hub.querySelector('.ob-inhalt'); obDeko(hub); }
  const s = OB_SCHRITTE[OB.i], d = OB.d, n = OB_SCHRITTE.length - 2;
  const nr = Math.min(Math.max(OB.i, 1), n + 1) - 1, marke = s + ':' + (s === 'elf' ? OB.ei : ''), neu = OB.zuletzt !== marke; OB.zuletzt = marke;
  h.innerHTML = `<div class="ob-rahmen">
    <header class="ob-kopf"><span class="ob-kicker">Spielerstart${OB.i && OB.i <= n ? ` · Schritt ${nr + 1} von ${n}` : ''}</span>
      <button type="button" class="ob-x" data-ob-zu aria-label="Schließen">×</button></header>
    ${OB.i && OB.i <= n ? `<div class="ob-punkte" style="grid-template-columns:repeat(${n},1fr)" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < nr ? 'ok' : k === nr ? 'an' : ''}"></i>`).join('')}</div>` : ''}
    <main class="ob-buehne ${OB.rueck ? 'rueck' : ''}${neu ? ' neu' : ''}" data-ob-schritt="${s}">${obInhalt(s, d)}</main></div>`;
  h.querySelector('[data-ob-zu]').onclick = obZu;
  obBinden(h, s); obNachZeichnen(hub, s);
  const slot=h.querySelector('[data-ob-foto]');
  if(slot&&typeof hzFoto==='function'&&typeof SVU!=='undefined'&&SVU?.id&&!SVU.jugend_spieler)hzFoto(slot,SVU.id,true);
  const f = h.querySelector('h2'); if(f){ f.setAttribute('tabindex', '-1'); try{ f.focus({ preventScroll: true }); }catch(e){} }
}
function obNav(weiter, txt, zurueck=true){
  return `<div class="ob-nav">${zurueck ? '<button type="button" class="ob-btn ob-zweit" data-ob-zurueck>Zurück</button>' : '<span></span>'}
    <button type="button" class="ob-btn primary" data-ob-weiter${weiter ? '' : ' disabled'}>${obE(txt || 'Weiter')}</button></div>`;
}

/* ---------- Rechner: adidas Größentabelle Herren (adidas.de, Stand 12/2026), 4XL aus der Tall-Tabelle ---------- */
const OB_GT = [
  { g: 'XS', a: 83, b: 86, t: '71 bis 74', h: '82 bis 85', ta: 71, tb: 74 },
  { g: 'S', a: 87, b: 92, t: '75 bis 80', h: '86 bis 91', ta: 75, tb: 80 },
  { g: 'M', a: 93, b: 100, t: '81 bis 88', h: '92 bis 99', ta: 81, tb: 88 },
  { g: 'L', a: 101, b: 108, t: '89 bis 96', h: '100 bis 107', ta: 89, tb: 96 },
  { g: 'XL', a: 109, b: 118, t: '97 bis 106', h: '108 bis 116', ta: 97, tb: 106 },
  { g: '2XL', a: 119, b: 130, t: '107 bis 119', h: '117 bis 125', ta: 107, tb: 119 },
  { g: '3XL', a: 131, b: 142, t: '120 bis 132', h: '126 bis 135', ta: 120, tb: 132 },
  { g: '4XL', a: 143, b: 154, t: '133 bis 145', h: '136 bis 145', ta: 133, tb: 145 }
];
/* Alte Schnittstelle (Runde 476): Brustumfang aus Größe, Gewicht, Statur */
function obRechnen(cm, kg, statur, locker){
  const GT = OB_GT, brust = Math.round(60 + 0.52 * kg - 0.12 * (cm - 178) + statur);
  let i = 0; while(i < GT.length - 1 && brust > GT[i].b + 0.5) i++;
  let t = 'Geschätzter Brustumfang: rund ' + brust + ' cm. ';
  if(brust < GT[0].a - 2) t += 'Das liegt unter Größe XS. XS ist die kleinste Größe und sitzt bei dir eher locker.';
  else if(brust > GT[GT.length - 1].b + 1) t += '4XL ist die größte Größe und kann bei dir eng sitzen. Sprich am besten kurz mit der Leitung.';
  else {
    t += 'Bei adidas ist das Größe ' + GT[i].g + ' (' + GT[i].a + ' bis ' + GT[i].b + ' cm).';
    if(!locker && i < GT.length - 1 && brust >= GT[i].b - 1) t += ' Du liegst nah an ' + GT[i + 1].g + '. Wenn du unsicher bist, nimm die größere.';
  }
  if(locker){
    if(i < GT.length - 1){ i++; t += ' Für den lockeren Sitz eine Nummer größer: ' + GT[i].g + '.'; }
    else t += ' Größer als 4XL gibt es nicht.';
  }
  if(cm > 189) t += ' Ab 1,90 m führt adidas eigene Langgrößen. Schreib das am besten der Leitung dazu.';
  return { g: GT[i].g, text: t };
}
/* Maße aus dem Körperprofil: Brust für Oberteile, Taille für Short und Hose */
function obMasse(k){
  const cm = +k.cm, kg = +k.kg, f = OB_FIGUR[k.figur] || OB_FIGUR.normal;
  if(!(cm >= 140 && cm <= 215 && kg >= 40 && kg <= 180)) return null;
  const brust = 60 + 0.52 * kg - 0.12 * (cm - 178) + f.b;
  return { brust: Math.round(brust), taille: Math.round(brust - 12 + f.w), cm };
}
function obVorschlag(teil, sitz, k){
  k = k || OB.k || {};
  const m = obMasse(k); if(!m) return null;
  const unten = OB_TEILE[teil].art === 'unter', v = unten ? m.taille : m.brust, a = unten ? 'ta' : 'a', b = unten ? 'tb' : 'b';
  let i = 0; while(i < OB_GT.length - 1 && v > OB_GT[i][b] + 0.5) i++;
  const lage = (v - OB_GT[i][a]) / Math.max(1, OB_GT[i][b] - OB_GT[i][a]);
  let t = (unten ? 'Taille' : 'Brust') + ' rund ' + v + ' cm, das ist bei adidas ' + OB_GT[i].g + '.';
  if(sitz === 'eng' && i > 0 && lage < 0.34){ i--; t += ' Für den engen Sitz eine Nummer kleiner.'; }
  else if(sitz === 'eng') t += ' Enger geht bei dir nicht, ohne dass es zwickt.';
  if(sitz === 'locker' && i < OB_GT.length - 1){ i++; t += ' Für den lockeren Sitz eine Nummer größer.'; }
  if(sitz !== 'locker' && teil === 'jacke' && lage > 0.66 && i < OB_GT.length - 1){ i++; t += ' Die Jacke trägst du über dem Shirt, darum eine größer.'; }
  if(m.cm > 189 && !unten) t += ' Ab 1,90 m gibt es Langgrößen, sag der Leitung Bescheid.';
  if(i < 1){ i = 1; t += ' Wir bestellen ab S, S ist deine Größe.'; }
  if(i > 5){ i = 5; t += ' Wir bestellen bis XXL. Wenn XXL zu eng ist, sag der Leitung Bescheid.'; }
  return { g: OB_GT[i].g, text: t.replace(/\b2XL\b/g, 'XXL') };
}
/* Vorschläge auf alle Teile anwenden, die nicht von Hand gewählt sind */
function obVorschlaegeAnwenden(){
  const g = obGLaden();
  for(const t of Object.keys(OB_TEILE)){
    const alt = g[t] || { sitz: 'normal' }; if(alt.hand) continue;
    const v = obVorschlag(t, alt.sitz || 'normal'); if(v) g[t] = { g: v.g, sitz: alt.sitz || 'normal', hand: false };
  }
}

/* ---------- Zeichnungen (ohne Marken, ohne Gesicht) ---------- */
function obFigurSvg(key){
  return `<svg viewBox="0 0 160 300" class="ob-figur" aria-hidden="true"><use href="partner/k-form-${key}.svg#figur"/></svg>`;
}
function obTeilBild(teil){
  const R = OB_R.fertig, k = teil === 'trikot' ? OB.farbe + '-' + (OB.seite === 'hinten' ? 'h' : 'v') : teil === 'shirt' ? 'weiss-v' : teil === 'jacke' ? 'anzug-v' : null;
  if(k && R[k]) return `<img src="${R[k]}" alt="${obE(OB_TEILE[teil].t)}" class="echt">`;
  if(teil === 'trikot' && OB.seite !== 'hinten') return `<img class="echt" src="${OB_BILD[OB.farbe]}" alt="Spieltrikot ${OB.farbe === 'heim' ? 'Blau' : 'Orange'}">`;
  if(teil === 'trikot') return `<img src="kit/foto-${OB.farbe === 'heim' ? 'heim' : 'ausw'}-${OB.seite === 'hinten' ? 'hinten' : 'vorn'}.webp" alt="Spieltrikot ${OB.farbe === 'heim' ? 'Blau' : 'Orange'}" loading="lazy">`;
  if(teil === 'shirt') return `<img src="${OB_BILD.shirt}" alt="Präsentationsshirt weiß" class="echt" loading="lazy">`;
  if(teil === 'jacke') return `<img src="${OB_BILD.jacke}" alt="Präsentationsjacke schwarz" class="echt" loading="lazy">`;
  return '';
}

/* ---------- Bausteine der Größen-Schritte ---------- */
function obTeilSchritt(teil){
  const T = OB_TEILE[teil], g = obGLaden()[teil] || { sitz: 'normal' }, nr = Object.keys(OB_TEILE).indexOf(teil) + 1;
  const v = obVorschlag(teil, g.sitz || 'normal'), sitz = g.sitz || 'normal';
  const weite = { eng: .92, normal: 1, locker: 1.09 }[sitz];
  return `<section class="ob-konf ob-stueck" data-teil="${teil}">
    <span class="ob-kicker">Ausstattung · Teil ${nr} von ${Object.keys(OB_TEILE).length}</span>
    <h2 class="ob-stueck-h">${obE(T.t)}</h2>
    <p class="ob-stueck-sub">${obE(T.sub)}${teil === 'trikot' ? '' : ' · Modellvorschau'}</p>
    <div class="ob-teil ob-buehne3" style="--weite:${weite}" data-teil="${teil}">
      <div class="ob-teil-bild">${obTeilBild(teil)}</div>
      <div class="ob-gross-wrap" aria-live="polite"><span class="ob-gross-fit" data-gr="${obE(g.g || '')}">${obE(obGrT(g.g) || '?')}</span></div>
      ${teil === 'trikot' ? `<div class="ob-farbe" role="group" aria-label="Farbe ansehen"><button type="button" class="${OB.farbe === 'heim' ? 'an' : ''}" data-ob-farbe="heim"><i style="background:#2f5fd0"></i>Blau</button><button type="button" class="${OB.farbe === 'auswaerts' ? 'an' : ''}" data-ob-farbe="auswaerts"><i style="background:#ff8731"></i>Orange</button><button type="button" data-ob-dreh>${OB.seite === 'hinten' ? 'Vorderseite' : 'Rücken mit Namen'}</button></div>` : ''}
    </div>
    ${v ? `<p class="ob-vor">${g.hand && g.g !== v.g ? `Unser Vorschlag wäre <b>${obE(obGrT(v.g))}</b>. <button type="button" class="ob-link" data-ob-vor="${teil}">Übernehmen</button>` : obE(v.text)}</p>` : '<p class="ob-vor">Tipp deine Größe an.</p>'}
    <div class="ob-gr ob-gr-gross" role="radiogroup" aria-label="Größe ${obE(T.t)}">${OB_AUSWAHL.map(w => `<button type="button" role="radio" aria-checked="${w === g.g}" class="ob-chip${w === g.g ? ' an' : ''}" data-ob-teil="${teil}" data-ob-gr="${w}">${obE(obGrT(w))}</button>`).join('')}</div>
    <h3 class="ob-h3">So soll ${teil === 'jacke' ? 'sie' : 'es'} sitzen</h3>
    <div class="ob-sitz" role="radiogroup" aria-label="Sitz ${obE(T.t)}">${[['eng', 'Eng', 'körpernah'], ['normal', 'Normal', 'regulär'], ['locker', 'Locker', 'mehr Platz']].map(([k, t, u]) => `<button type="button" role="radio" aria-checked="${sitz === k}" class="${sitz === k ? 'an' : ''}" data-ob-teil="${teil}" data-ob-sitz="${k}"><svg aria-hidden="true" viewBox="0 0 64 64"><use href="partner/k-sitz-${k}.svg#schnitt"/></svg><b>${t}</b><small>${u}</small></button>`).join('')}</div>
  </section>`;
}
const obTeileOk = teile => teile.every(t => (obGLaden()[t] || {}).g);

/* ---------- 11teamsports ---------- */
function obElfSeite(i, d){
  const e = d.elf || {};
  if(i === 0) return `<div class="ob-elf-seite ob-elf-a" style="--bild:url('partner/k-heim-v.webp')">
      <span class="ob-kicker">11teamsports · Dein Vorteil</span>
      <div class="ob-zahl"><b data-ob-zaehl="35">35</b><span>%</span></div>
      <p class="ob-elf-gross">auf unsere Vereinskollektion im Clubshop.</p>
      <div class="ob-zahl ob-zahl-klein"><b data-ob-zaehl="15">15</b><span>%</span><em>auf alles andere im Onlineshop, zum Beispiel Schuhe.</em></div>
      <p class="ob-klein">Immer ein Nachlass pro Artikel, nicht zusammen. Und jeder Einkauf über deinen Zugang zählt für den Verein: Daraus bekommen wir Ausrüstung.</p></div>`;
  if(i === 1) return `<div class="ob-elf-seite ob-foto" style="--bild:url('partner/k-elf-2.webp')">
      <span class="ob-kicker">Schritt 1 · Registrieren</span><h3>Kostenloses Konto</h3>
      <p>Leg dir ein kostenloses Konto bei 11teamsports an. Das geht auf 11teamsports.com oder in der App „House of Clubs“ für iPhone und Android.</p>
      <a class="ob-btn ob-zweit" href="https://www.11teamsports.com/de-de/clubshop/sv-bsc-moerlenbach/" target="_blank" rel="noopener noreferrer">Clubshop öffnen</a></div>`;
  if(i === 2) return `<div class="ob-elf-seite ob-foto ob-elf-verb" style="--bild:url('partner/k-elf-3.webp')">
      <span class="ob-kicker">Schritt 2 · Mit dem SV/BSC verbinden</span><h3>${e.link ? 'Ein Tipp, fertig' : 'Damit der Rabatt greift'}</h3>
      ${e.link ? `<p>Bei 11teamsports angemeldet? Dann tipp hier, und dein Konto gehört zum SV/BSC. Das geht für neue und für bestehende Konten.</p>
        <a class="ob-btn primary ob-elf-link" href="${obE(e.link)}" target="_blank" rel="noopener noreferrer" data-ob-elflink>Mit dem SV/BSC verbinden</a>` : '<p>Den Einladungslink bekommst du von der Vereinsleitung.</p>'}
      ${e.code ? `<div class="ob-ticket" data-ob-ticket>
          <small>${e.link ? 'Oder von Hand: unser Clubcode' : 'Unser Clubcode'}</small>
          <div class="ob-code"><b>${obE(e.code)}</b><button type="button" class="ob-mini" data-ob-kopie="${obE(e.code)}" data-ob-kopie-fb>Kopieren</button></div>
          <ol class="ob-weg"><li>Einloggen</li><li>„Club beitreten“</li><li>Code einfügen</li></ol>
          <p class="ob-klein">Im Laden zeigst du einfach diesen Code.</p></div>` : e.link ? '' : '<p class="ob-klein">Den Clubcode bekommst du ebenfalls von der Leitung.</p>'}
    </div>`;
  return `<div class="ob-elf-seite ob-elf-a" style="--bild:url('partner/k-auswaerts-v.webp')">
      <span class="ob-kicker">Schritt 3 · Bestellen</span><h3>So bestellst du</h3>
      <ol class="ob-liste"><li>Angemeldet einkaufen, dann gilt der Rabatt.</li><li><a href="https://www.11teamsports.com/de-de/clubshop/sv-bsc-moerlenbach/" target="_blank" rel="noopener noreferrer">Direkt zur Vereinskollektion</a></li><li>Im Laden: unseren Clubcode zeigen oder den Verein nennen.</li></ol>
      <p class="ob-klein">Fragen zu Clubshop und App: <a href="mailto:digital@11teamsports.com">digital@11teamsports.com</a></p></div>`;
}

function obInhalt(s, d){
  const vor = obVor(d.name), K = obKLaden();
  if(s === 'start') return `<section class="ob-hero ob-anpfiff">
      <div class="ob-duo" aria-hidden="true"><img src="${OB_BILD.auswaerts}" alt=""><img src="${OB_BILD.heim}" alt=""></div>
      <span class="ob-kicker">${obE(obTeamT(d.team))} · Saison 26/27</span>
      <h2 class="ob-start-h"><span class="ob-fit-z"><span class="ob-fit">Willkommen</span></span><span class="ob-fit-z"><span class="ob-fit">im Team${vor ? ',' : '.'}</span></span>${vor ? `<span class="ob-fit-z ob-lime"><span class="ob-fit">${obE(vor)}.</span></span>` : ''}</h2>
      <p>Wähle deine Größen und deine Wunschnummer.</p><div data-ob-foto></div>
    </section>${obNav(true, 'Los geht’s', false)}`;
  if(s === 'koerper'){
    const ok = K.figur && K.schuh;
    return `<section class="ob-konf">
      <span class="ob-kicker">Ausstattung · Schritt 1</span><h2>Einmal Maß nehmen</h2>
      <p>Daraus schlagen wir dir Trikot, Präsentationsshirt und Jacke vor. Größe, Gewicht und Figur bleiben nur auf deinem Handy.</p>
      <div class="ob-f-zwei">
        <label class="ob-f-feld">Körpergröße in cm<input data-ob-k="cm" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="z. B. 182" value="${obE(K.cm)}"></label>
        <label class="ob-f-feld">Gewicht in kg<input data-ob-k="kg" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="z. B. 80" value="${obE(K.kg)}"></label>
      </div>
      <h3 class="ob-h3">Welche Figur passt am ehesten?</h3>
      <div class="ob-figuren" role="radiogroup" aria-label="Figur">${Object.keys(OB_FIGUR).map(f => `<button type="button" role="radio" aria-checked="${K.figur === f}" class="ob-fig${K.figur === f ? ' an' : ''}" data-ob-figur="${f}">${obFigurSvg(f)}<span>${OB_FIGUR[f].t}</span></button>`).join('')}</div>
      <h3 class="ob-h3">Schuhgröße</h3>
      <div class="ob-schuh"><button type="button" class="ob-chip" data-ob-schuh="-1" aria-label="Kleiner">−</button><output data-ob-schuhw aria-live="polite">${obE(String(K.schuh || '?').replace('.', ','))}</output><button type="button" class="ob-chip" data-ob-schuh="1" aria-label="Größer">+</button></div>
      <p class="ob-klein">Halbe Größen gehen auch.</p>
    </section>${obNav(ok)}`;
  }
  if(OB_TEILE[s]) return obTeilSchritt(s) + obNav(obTeileOk([s]));
  if(s === 'elf') return `<section class="ob-elf">
      <div class="ob-elf-bahn" data-ob-ei="${OB.ei}">${obElfSeite(OB.ei, d)}</div>
      <div class="ob-elf-punkte" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i class="${i === OB.ei ? 'an' : ''}"></i>`).join('')}</div>
    </section>${obNav(true, OB.ei < 3 ? 'Weiter' : 'Verstanden')}`;
  if(s === 'nummer'){
    const a = d.angaben || {}, A = OB.a || (OB.a = { nummer: a.nummer || '', nummer2: a.nummer2 || '', wechsel: a.wechsel == null ? null : a.wechsel, verein_alt: a.verein_alt || '' });
    const weg = OB.vergeben || [], belegt = n => n && weg.includes(+n);
    return `<section class="ob-konf">
      <span class="ob-kicker">Deine Nummer</span><h2>Welche Nummer willst du?</h2>
      <div class="ob-teil ob-buehne3 ob-nr-buehne"><div class="ob-teil-bild">${(() => { const k = OB.farbe + '-n' + (A.nummer || ''), u = A.nummer && OB_R.fertig[k]; return u ? `<img src="${u}" alt="Dein Trikot mit Nummer ${obE(A.nummer)}" class="echt">` : `<img src="kit/foto-${OB.farbe === 'heim' ? 'heim' : 'ausw'}-hinten.webp" alt="" loading="lazy">`; })()}</div>
        <div class="ob-gross-wrap"><span class="ob-gross-fit">${obE(A.nummer || '?')}</span></div></div>
      <p>Die Nummer vergibt die Leitung. Sag uns deine Wunschnummer und eine zweite Wahl.</p>
      <div class="ob-f-zwei">
        <label class="ob-f-feld">Wunschnummer<input data-ob-a="nummer" inputmode="numeric" maxlength="2" placeholder="1 bis 99" value="${obE(A.nummer)}"></label>
        <label class="ob-f-feld">Zweite Wahl<input data-ob-a="nummer2" inputmode="numeric" maxlength="2" placeholder="1 bis 99" value="${obE(A.nummer2)}"></label>
      </div>
      <p class="ob-nr-hinw" data-ob-nrh role="status">${belegt(A.nummer) ? 'Die ' + obE(A.nummer) + ' trägt laut Kader schon jemand. Nimm am besten eine zweite Wahl dazu.' : ''}</p>
      ${weg.length ? `<div class="ob-vergeben"><small>Laut Kader schon vergeben</small><div>${weg.map(n => `<span>${n}</span>`).join('')}</div></div>` : ''}
      <h3 class="ob-h3">Warst du zuletzt bei einem anderen Verein gemeldet?</h3>
      <div class="ob-sitz ob-ja" role="radiogroup" aria-label="Vereinswechsel"><button type="button" role="radio" aria-checked="${A.wechsel === true}" class="${A.wechsel === true ? 'an' : ''}" data-ob-wechsel="1">Ja</button><button type="button" role="radio" aria-checked="${A.wechsel === false}" class="${A.wechsel === false ? 'an' : ''}" data-ob-wechsel="0">Nein</button></div>
      ${A.wechsel === true ? `<label class="ob-f-feld ob-breit ob-text">Bei welchem Verein?<input data-ob-a="verein_alt" maxlength="80" autocomplete="off" placeholder="Name des Vereins" value="${obE(A.verein_alt)}"></label>
        <p class="ob-klein">Den Antrag für deinen Spielerpass stellt unsere Vereinsleitung. Gib deinem alten Verein bitte Bescheid, dass du wechselst.</p>` : ''}
    </section>${obNav(A.wechsel !== null && !(A.nummer && !/^([1-9]|[1-9][0-9])$/.test(A.nummer)))}`;
  }
  if(s === 'app') return `<section>
      <span class="ob-kicker">App</span><h2>Nichts mehr verpassen</h2>
      <p>Training, Spiele und Zusagen laufen über die App. Mit eingeschalteten Mitteilungen bekommst du jede Frage direkt aufs Handy und antwortest mit einem Tipp.</p>
      <div class="ob-status" data-ob-push><span class="ob-dot"></span><b>Wird geprüft …</b></div>
      <div class="ob-aktion"><button type="button" class="ob-btn primary" data-ob-pushan hidden>Mitteilungen einschalten</button>
        ${typeof i1Zeigen === 'function' && typeof svStandalone === 'function' && !svStandalone() ? '<button type="button" class="ob-btn ob-zweit" data-ob-home>App auf den Startbildschirm</button>' : ''}</div>
    </section>${obNav(true)}`;
  if(s === 'fitinn') return `<section>
      <span class="ob-kicker">Gesundheitspartner</span><h2>Kostenlos ins Fit-Inn</h2>
      <p>Geräte, Kurse und Getränke im Fit-Inn, den Beitrag zahlt der Verein.</p>
      <div class="ob-status" data-ob-fi><span class="ob-dot"></span><b>Wird geladen …</b></div>
      <div class="ob-aktion" data-ob-fiakt></div>
    </section>${obNav(true)}`;
  if(s === 'kontakte'){
    const k = d.kontakte || [];
    return `<section>
      <span class="ob-kicker">Deine Ansprechpartner</span><h2>Die Nummern, die du brauchst</h2>
      <p>Speicher sie dir am besten gleich ein. In die Gruppen holen wir dich.</p>
      ${k.length ? `<div class="ob-karten">${k.map((x, n) => `<article class="ob-person" style="--n:${n}">
          <span class="ob-av" aria-hidden="true">${obE(String(x.name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join(''))}</span>
          <div><b>${obE(x.name)}</b><small>${obE(x.rolle || '')}</small>${x.tel ? `<span class="ob-tel">${obE(x.tel)}</span>` : ''}</div>
          ${x.tel ? `<div class="ob-pk"><a class="ob-mini" href="tel:${obE(String(x.tel).replace(/[^0-9+]/g, ''))}">Anrufen</a>
            <a class="ob-mini" href="https://wa.me/${obE(obWa(x.tel))}" target="_blank" rel="noopener">WhatsApp</a></div>` : ''}
        </article>`).join('')}</div>
        ${k.some(x => x.tel) ? `<div class="ob-kopier"><b>Zum Kopieren</b><pre data-ob-liste>${obE(obKontaktText(k))}</pre>
          <div class="ob-aktion"><button type="button" class="ob-btn" data-ob-kopie-liste>Alle Nummern kopieren</button><button type="button" class="ob-btn ob-zweit" data-ob-vcf>Alle ins Telefonbuch</button></div></div>` : ''}`
        : '<p class="ob-klein">Die Vereinsleitung trägt deine Ansprechpartner gerade ein. Du findest sie später hier.</p>'}
    </section>${obNav(true)}`;
  }
  if(s === 'gruppen'){
    const g = d.gruppen || [], drin = OB.gruppen || {};
    return `<section>
      <span class="ob-kicker">Gruppen</span><h2>Rein in die Gruppen</h2>
      <p>Hier läuft alles Schnelle: Treffpunkte, Fahrgemeinschaften, Fotos.</p>
      ${g.length ? `<div class="ob-karten">${g.map((x, i) => `<article class="ob-person ob-gruppe${drin[i] ? ' drin' : ''}">
          <span class="ob-av" aria-hidden="true">${drin[i] ? '✓' : '#'}</span>
          <div><b>${obE(x.titel)}</b>${x.text ? `<small>${obE(x.text)}</small>` : ''}</div>
          <a class="ob-mini${drin[i] ? '' : ' an'}" href="${obE(x.link)}" target="_blank" rel="noopener noreferrer" data-ob-gr-i="${i}">${drin[i] ? 'Geöffnet' : 'Beitreten'}</a>
        </article>`).join('')}</div>`
        : '<p class="ob-klein">In die Gruppen der Mannschaft holt dich die Vereinsleitung.</p>'}
    </section>${obNav(true)}`;
  }
  const G = obGLaden(), a = d.angaben || {};
  return `<section class="ob-hero ob-ende">
      <div class="ob-konfetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i % 7) * 0.12}s;--r:${(i * 53) % 360}deg"></i>`).join('')}</div>
      <span class="ob-kicker">${obE(obTeamT(d.team))}</span>
      <h2 class="ob-bereit">Startklar.</h2>
      <div class="ob-chips">${Object.keys(OB_TEILE).filter(t => G[t] && G[t].g).map(t => `<span>${obE(OB_TEILE[t].t)} ${obE(obGrT(G[t].g))}</span>`).join('')}${a.nummer ? `<span>Wunschnummer ${obE(a.nummer)}</span>` : ''}</div>
      <p>Wir sehen uns auf dem Platz${vor ? ', ' + obE(vor) : ''}.</p>
    </section><div class="ob-nav"><span></span><button type="button" class="ob-btn primary" data-ob-fertig>Zur App</button></div>`;
}
function obKontaktText(k){ return k.filter(x => x.tel).map(x => `${x.name}${x.rolle ? ' (' + x.rolle + ')' : ''}: ${x.tel}`).join('\n'); }

async function obKopieren(text){ try{ await navigator.clipboard.writeText(text); if(typeof kToast === 'function') kToast('Kopiert'); return true; }catch(e){ if(typeof kToast === 'function') kToast('Kopieren ging nicht, bitte von Hand markieren.'); return false; } }

/* Bilder aus dem Trikot-Creator (trikot3d.js, wie in Partnerflow und Kabine): echtes Squadra-25-Modell mit Wappen.
   Schlüssel: heim-v, auswaerts-v (vorn, leicht gedreht), heim-h, auswaerts-h (Rücken mit Namen), weiss-v (Präsentationsshirt:
   dasselbe Modell, im Gerät auf Weiß mit schwarzen Streifen umgefärbt), anzug-v (Präsentationsjacke). Bis es fertig ist,
   steht das Foto da; ohne WebGL bleibt es beim Foto. */
const OB_R = { fertig: {}, laeuft: null, v: null };
async function obRBuehne(){
  if(OB_R.v) return OB_R.v;
  if(!window.TRIKOT3D) await new Promise((ok, nein) => { const s = document.createElement('script'); s.src = 'trikot3d.js'; s.onload = ok; s.onerror = nein; document.head.appendChild(s); });
  try{ await document.fonts.load('800 120px BarlowC'); }catch(e){}
  const host = document.createElement('div'); host.setAttribute('aria-hidden', 'true'); host.inert = true;
  host.style.cssText = 'position:fixed;left:-3000px;top:0;width:720px;height:900px;pointer-events:none;opacity:0'; document.body.appendChild(host);
  const v = TRIKOT3D.buehne(host, { three: 'vendor/three.min.js', kit: 'kit/', schrift: 'BarlowC', marken: false, rahmen: false });
  if(v.bereit) await v.bereit; return OB_R.v = v;
}
function obWeiss(cv){
  const x = cv.getContext('2d'), img = x.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for(let i = 0; i < d.length; i += 4){
    if(d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], lum = .3 * r + .59 * g + .11 * b;
    if(b - Math.max(r, g) > 25){ const v = 205 + 47 * Math.min(1, Math.max(0, (lum - 40) / 110)); d[i] = d[i + 1] = v; d[i + 2] = v - 1; }
    else if(Math.min(r, g, b) > 150){ const v = 28 + 60 * Math.min(1, (255 - lum) / 80); d[i] = d[i + 1] = d[i + 2] = v; }
  }
  x.putImageData(img, 0, 0); return cv;
}
async function obRender(key){
  const speicher = OB_R.fertig;
  if(speicher[key] !== undefined) return speicher[key];
  const vorher = OB_R.laeuft; let fertig; OB_R.laeuft = new Promise(r => fertig = r);
  try{ await vorher; }catch(e){}
  try{
    if(speicher[key] !== undefined) return speicher[key];
    const v = await obRBuehne(), [satz, seite] = key.split('-'), anzug = satz === 'anzug', art = anzug ? 'anzug' : satz === 'auswaerts' ? 'auswaerts' : 'heim';
    const nr = /^n\d{1,2}$/.test(seite) ? seite.slice(1) : null, hinten = seite === 'h' || !!nr;
    await v.setzen({ art, grund: anzug ? '#14161b' : art === 'auswaerts' ? '#ff8731' : '#2f5fd0', akzent: '#ffffff', belegung: {}, ohneNummer: !nr, nummer: nr || undefined, rueckname: hinten ? (obNach(OB.d && OB.d.name) || ' ') : undefined });
    v.detail(null, true); v.fokus('gesamt', true); v.drehen(hinten ? 'hinten' : -.32, true);
    let cv = await v.png({ breite: 768, hoehe: 960, ohneRahmen: true, grund: 'transparent' });
    cv = obZuschnitt(cv); if(cv && satz === 'weiss') obWeiss(cv);
    return speicher[key] = cv ? cv.toDataURL('image/png') : null;
  }catch(e){ return speicher[key] = null; }
  finally{ fertig(); }
}
async function obNummerBild(){
  const n = OB.a && OB.a.nummer; if(!n || !/^([1-9]|[1-9][0-9])$/.test(n)) return;
  const profil = OB_R.profil, farbe = OB.farbe, url = await obRender(farbe + '-n' + n); if(profil !== OB_R.profil || farbe !== OB.farbe || !url || OB_SCHRITTE[OB.i] !== 'nummer' || OB.a.nummer !== n) return;
  const img = document.querySelector('#obHub .ob-nr-buehne .ob-teil-bild img'); if(img){ img.src = url; img.className = 'echt neu3d'; }
}
/* Nach dem Zeichnen eines Größen-Schritts die 3D-Bilder nachladen und nur das Bild tauschen */
async function obBilderNachladen(s){
  const keys = s === 'trikot' ? [OB.farbe + '-' + (OB.seite === 'hinten' ? 'h' : 'v')] : s === 'shirt' ? ['weiss-v'] : s === 'jacke' ? ['anzug-v'] : [];
  for(const k of keys){
    const profil = OB_R.profil, url = await obRender(k); if(profil !== OB_R.profil || !url || OB_SCHRITTE[OB.i] !== s) continue;
    const teil = k.startsWith('weiss') ? 'shirt' : k.startsWith('anzug') ? 'jacke' : 'trikot';
    if(teil === 'trikot' && k !== OB.farbe + '-' + (OB.seite === 'hinten' ? 'h' : 'v')) continue;
    const img = document.querySelector(`#obHub .ob-teil[data-teil="${teil}"] .ob-teil-bild img`); if(img && img.src !== url){ img.src = url; img.className = 'echt neu3d'; }
  }
}
/* Durchsichtige Ränder abschneiden wie in kabine.js; leeres Bild heißt: 3D ging nicht */
function obZuschnitt(cv){
  try{
    const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for(let y = 0; y < h; y += 2) for(let x = 0; x < w; x += 2) if(d[(y * w + x) * 4 + 3] > 24){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 < 0 || (x1 - x0) < w * .2) return null;
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(w - 1, x1 + 4); y1 = Math.min(h - 1, y1 + 4);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o;
  }catch(e){ return null; }
}
async function obPushZeigen(h){
  const box = h.querySelector('[data-ob-push]'), an = h.querySelector('[data-ob-pushan]'); if(!box) return;
  let st = 'unknown'; try{ if(typeof svPushState === 'function') st = await svPushState(); }catch(e){}
  if(OB_SCHRITTE[OB.i] !== 'app') return;
  const ok = st === 'on';
  box.className = 'ob-status' + (ok ? ' ok' : '');
  box.querySelector('b').textContent = ok ? 'Gerät für Mitteilungen registriert' : st === 'ios-install' ? 'Erst die App auf den Startbildschirm legen' : st === 'denied' ? 'Mitteilungen sind im Handy gesperrt' : 'Mitteilungen sind noch aus';
  if(an) an.hidden = ok || st === 'unsupported';
  if(ok) obSetzen({ schritt: 'app' });
}
async function obFiZeigen(h){
  const box = h.querySelector('[data-ob-fi]'), akt = h.querySelector('[data-ob-fiakt]'); if(!box) return;
  let d = null; try{ if(typeof fiLaden === 'function') d = await fiLaden(true); }catch(e){}
  if(OB_SCHRITTE[OB.i] !== 'fitinn') return;
  const t = d && d.teilnahme;
  let txt, ok = false, knopf = '';
  if(!d || !d.ok || !d.offen || !d.darf){ txt = 'Die Anmeldung öffnet bald. Du bekommst Bescheid.'; ok = true; }
  else if(t && !['zurueck', 'abgelehnt'].includes(t.status)){ txt = t.status === 'aktiv' ? 'Du trainierst schon im Fit-Inn.' : 'Du bist angemeldet. Der Rest läuft.'; ok = true; knopf = '<button type="button" class="ob-btn ob-zweit" data-ob-fist>Details</button>'; }
  else { txt = 'Noch nicht angemeldet.'; knopf = '<button type="button" class="ob-btn primary" data-ob-fian>Jetzt anmelden</button>'; }
