#modal.min153-konto .n77-links a[href="hilfe.html"]{display:none!important}
#panel-abwesend{display:none}#panel-abwesend.active{display:block}
.min-wrap{display:grid;gap:14px;max-width:620px}.min-wrap h3{margin:0 0 6px;font-size:19px}.min-wrap .note{margin:0;color:var(--ink2);font-size:14px;line-height:1.5}
.min-zwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:12px}.min-zwei label,.min-feld{display:grid;gap:6px;font-size:13.5px;font-weight:600;color:var(--ink2)}
.min-zwei label{min-width:0}.min-zwei input{min-width:0;width:100%;max-width:100%;box-sizing:border-box}
@media (max-width:479.98px){.min-zwei{grid-template-columns:minmax(0,1fr)}}
.min-zwei input,.min-feld textarea{font:inherit;font-size:16px;min-height:48px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink);width:100%;box-sizing:border-box}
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
const min153FiFertig = () => { try{ const t = FI.d && FI.d.teilnahme; return !!(t && !Object.values(FI.d.terminwahl||{}).some(e=>e.offen) && !['spieler', 'verein'].includes(t.status)); }catch(e){ return false; } };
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
  const etwas = HZ_SICHT.spielermin.a.some(min153Sichtbar);
  const mitTeam = typeof mt100Darf === 'function' && mt100Darf();
  k.setAttribute('aria-label', etwas ? 'Meine Mannschaft' : 'Gerade steht nichts an');
  k.hidden = etwas && !mitTeam;
  if(k.hidden) return;
  const n = min153Liste().filter(i => (i.bis || i.d) >= kalHeute())[0];
  const wann = i => [kalRel(i.d) || kalLang(i.d), i.z ? i.z + ' Uhr' : ''].filter(Boolean).join(' · ');
  const was = i => i.k === 'spiel' ? (i.heim === false ? 'Bei ' : 'Gegen ') + (i.gegner || 'Gegner offen') : (i.t || 'Termin');
  let html = etwas ? '' : `<h3>Gerade steht nichts an.</h3>${n ? `<p class="note">Dein nächster Termin:</p><button type="button" class="min-naechst" data-min-kid="${min153E(n.id)}"><span><b>${min153E(was(n))}</b><small>${min153E(wann(n))}</small></span>${SVI('chev')}</button>`
    : (KAL.loaded ? '<p class="note">In den nächsten 14 Tagen hast du keinen Termin.</p>' : '<p class="note">Deine Termine werden geladen …</p>')}`;
  if(mitTeam) html += '<button type="button" class="btn ghost" data-min-team>Meine Mannschaft</button>';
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
        p.textContent = 'Deine Termine der nächsten 14 Tage und dein nächstes Spiel. Tippe auf einen Termin, um zu- oder abzusagen.'; P.insertBefore(p, P.firstChild); } } }catch(e){ console.warn('Termine 0.99.240', e); }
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
  box.innerHTML = '<p class="note">Lade deine Antwort …</p>';
  let f = null; try{ const r = await SVB.sb.from('push_fragen').select('id,antwort').eq('art', 'poll').contains('ziel', { poll:ep.poll }).order('created_at', { ascending:false }).limit(1); f = (r.data || [])[0] || null; }catch(e){}
  if(!box.isConnected) return;
  const mal = () => { const a = (f && f.antwort) || ep.antwort;
    box.innerHTML = `<p class="s102-st ${a === 'ja' ? 'ja' : a === 'nein' ? 'nein' : 'offen'}">${a === 'ja' ? 'Du hast zugesagt.' : a === 'nein' ? 'Du hast abgesagt.' : 'Deine Antwort ist noch offen.'}</p>`
      + (vorbei ? '<p class="note">Der Termin ist vorbei oder die Abstimmung ist geschlossen.</p>' : !f ? '<p class="note">Für diesen Termin gibt es noch keine Frage an dich. Melde dich bitte beim Trainerteam.</p>'
        : `<div class="s102-kn"><button type="button" class="btn${a === 'ja' ? '' : ' ghost'}" data-min-eva="ja" aria-pressed="${a === 'ja'}">Ich bin dabei</button><button type="button" class="btn${a === 'nein' ? '' : ' ghost'}" data-min-eva="nein" aria-pressed="${a === 'nein'}">Ich kann nicht</button></div><p class="note small">Ändern kannst du bis zum Termin.</p>`);
    box.querySelectorAll('[data-min-eva]').forEach(b => b.onclick = () => paEinmal(b, async () => {
      const w = b.dataset.minEva;
      // Veranstaltungen brauchen keinen Grund; s117AbsageWenn fragt den Server und öffnet nur bei Training und Spiel das Fenster
      if(w === 'nein' && typeof s117AbsageWenn === 'function'){ try{ if(await s117AbsageWenn(f.id, x => { f.antwort = x; ep.antwort = x; mal(); })) return; }catch(e){} }
      try{ const r = await SVB.sb.rpc('frage_antwort', { p_id:f.id, p_wert:w, p_via:'app' }); if(r.error) throw r.error; f.antwort = w; ep.antwort = w; mal();
        kToast(w === 'ja' ? 'Zusage ist gespeichert.' : 'Absage ist gespeichert.');
        try{ if(typeof frLaden === 'function') frLaden(true).then(() => { try{ frKarte(); }catch(e){} }); }catch(e){} }
      catch(e){ kToast(min153Fehler(e)); } }, 'Speichert …')); };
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
  try{
    if(Array.isArray(ids) && ids.length && typeof SVB !== 'undefined' && SVB.sb){
      const { data, error } = await SVB.sb.from('meldungen').select('id,data,gelesen_at').in('id', ids);
      // Nur wenn alle angetippten Nachrichten Spieleranfragen sind, direkt weiter. Sonst das übliche Blatt mit dem Knopf „Prüfen“.
      if(!error && Array.isArray(data) && data.length === ids.length && data.every(m => m.data && m.data.typ === 'spielerstart')){
        const neu = data.filter(m => !m.gelesen_at).map(m => m.id);
        if(neu.length){ try{ await SVB.sb.rpc('meldungen_gelesen', { p_ids: neu }); }catch(e){} }
        ssOeffnen(); return;
      }
    }
  }catch(e){}
  return _mz154.apply(this, arguments);
}; }

(function(){var s=document.createElement('style');s.textContent=".ss-karte .zh-z{text-decoration:none}\n.ss-zahl{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;margin-left:6px;border-radius:11px;background:#ff8731;color:#041127;font-weight:800;font-size:13px;line-height:1;vertical-align:middle}\n";document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent=".p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--mute:#b5bdbe;--orange:#d6ff41;--line:#353b40;color-scheme:dark;background:var(--ink);color:var(--paper);font:16px/1.45 InterV,system-ui,sans-serif;border:1px solid var(--line);border-radius:16px;padding:0 24px 32px;width:min(760px,94vw);max-width:100%;max-height:90dvh;overflow:auto;box-sizing:border-box}\n.p696 *, .p696-sheet *{box-sizing:border-box}\n.p696::backdrop,.p696-sheet::backdrop{background:rgb(2 8 20 / 78%)}\n.p696 header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:10px 0}\n.p696 header span,.p696-kicker,.p696-entry small,.p696-item small,.p696-medal small{font:700 13px/1.4 Barlow,system-ui,sans-serif;letter-spacing:.13em;color:#c6cfc6}\n.p696 nav{display:flex;gap:4px;overflow-x:auto;padding:8px 0;scrollbar-width:thin}\n.p696 nav button,.p696 header button,.p696-btn{min-height:44px;min-width:44px;padding:9px 14px;border:1px solid #4c545b;border-radius:8px;background:#191d22;color:#fff;font:650 15px/1.3 system-ui;cursor:pointer}\n.p696 nav button{border-color:transparent;background:transparent;white-space:nowrap;color:#b2babc}\n.p696 nav button[aria-current=page]{color:#fff;border-bottom:3px solid var(--orange);border-radius:0}\n.p696-btn.primary,.p696-entry .primary{background:#d6ff41;border-color:#d6ff41;color:#141a0c}\n.p696 :focus-visible,.p696-sheet :focus-visible{outline:3px solid #c4a4ff;outline-offset:3px}\n.p696-btn:disabled{opacity:.68}\n.p696 h2,.p696 h3,.p696-item h3,.p696-sheet h3,.p696-entry h3{margin:.25em 0 .45em;line-height:1.04;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.01em;color:inherit}\n.p696 h2{font-size:clamp(34px,8vw,66px)}.p696 h3,.p696-sheet h3{font-size:clamp(24px,5vw,36px)}.p696 p,.p696-sheet p{color:var(--mute);margin:.55em 0 .9em}\n.p696-hero{position:relative;isolation:isolate;overflow:hidden;padding:clamp(20px,5vw,44px);background:#0b1c34;border-radius:12px;border-left:5px solid var(--orange)}\n.p696-hero::before,.p696-entry::before{content:\"\";position:absolute;inset:0;z-index:-1;background:center 64%/cover url('project696/media/winterstart.webp');opacity:.24}\n.p696-hero.gold{border-color:#ddf787}.p696-total,.p696-instrument strong{font:400 clamp(70px,16vw,126px)/1 Anton,Impact,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums}.p696-total small{font:700 .23em/1 system-ui;color:var(--orange)}\n.p696 progress{appearance:none;display:block;width:100%;height:8px;border:0;background:#414b41;border-radius:4px;overflow:hidden;margin:12px 0}.p696 progress::-webkit-progress-bar{background:#414b41}.p696 progress::-webkit-progress-value{background:var(--orange);transition:width .5s ease}.p696 progress::-moz-progress-bar{background:var(--orange)}\n.p696-between,.p696-row,.p696-actions,.p696-entry{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.p696-between,.p696-entry{justify-content:space-between}.p696-actions{margin:12px 0}.p696-between span,.p696-stat span{font-size:14px;color:var(--mute)}\n.p696-stats,.p696-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:12px 0}.p696-stat{padding:10px 0;border-top:1px solid var(--line);display:grid}.p696-stat b{font:400 32px/1.3 Anton,Impact,sans-serif}\n.p696-block{border-top:1px solid var(--line);padding:18px 0;margin-top:8px}.p696-marks,.p696-heat{display:flex;flex-wrap:wrap;gap:5px}.p696-marks span,.p696-chip{display:inline-block;padding:6px 9px;border:1px solid var(--line);border-radius:4px;font-size:13px}.p696-marks .on{background:#395538;color:#fff}\n.p696-heat span{width:15px;height:15px;border:1px solid #4d5b70;border-radius:3px}.heat1{background:#3363a0}.heat2{background:#5e9be6}.heat3{background:#d6ff41}\n.p696 label,.p696-sheet label{display:grid;gap:5px;margin:10px 0;color:#e7eae3;font-size:15px}.p696 input:not([type=checkbox]),.p696 select,.p696-sheet select,.p696-sheet input{width:100%;min-height:44px;color:#fff;background:#171b20;border:1px solid #4c545b;padding:9px 12px;border-radius:6px;font:inherit}\n.p696 .p696-check{display:flex;align-items:center;gap:12px;min-height:44px}.p696-check input{width:21px;height:21px;accent-color:#d6ff41}\n.p696 .p696-btn,.p696-sheet .p696-btn{margin:2px}.p696 details{border-bottom:1px solid var(--line);padding:6px 0}.p696 summary{min-height:44px;padding:10px 0;cursor:pointer}.p696 #p696note:empty{display:none}.p696 #p696note:not(:empty){padding:12px;background:#273020;border-radius:6px}\n.p696-ranks{list-style:decimal inside;padding:0}.p696-ranks li{border-bottom:1px solid var(--line);padding:8px 0}.p696-avatar{width:38px;height:38px;display:inline-grid;place-items:center;vertical-align:middle;object-fit:cover;border-radius:50%;background:#373141;color:#fff;margin-right:8px;font-style:normal}.p696-ranks b{float:right}\n.p696-instrument{padding:22px;background:#191d22;border-left:4px solid var(--orange)}.p696 svg,.p696-sheet svg{max-width:100%}.p696-instrument svg,.p696-sheet svg{display:block;width:100%;max-height:150px}.p696-instrument path,.p696-sheet svg path{fill:none;stroke:#d6ff41;stroke-width:2}\n.p696-item,.p696-medal{position:relative;background:#192124;border:1px solid #3b4346;border-radius:10px;padding:14px;min-width:0}.p696-item h3,.p696-medal h4{font-size:19px;margin:7px 0}.p696-item p,.p696-medal p{font-size:14px}.p696-medal:not(.earned){background:#15191d}.p696-item.Gold,.p696-medal.earned{border-color:#b89a56}.p696-token{width:60px;height:54px;clip-path:polygon(50% 0,95% 22%,95% 75%,50% 100%,5% 75%,5% 22%);display:grid;place-items:center;color:#142031;background:#d39767;font:700 22px/1 system-ui}.Silber .p696-token{background:#c2d1df}.Gold .p696-token{background:#ecd38f}\n.p696-sheet{width:min(440px,94vw);padding:22px}.p696-reveal{display:grid;place-items:center;min-height:100px;border:1px solid #887199;color:#d9b8ed;font:bold 24px/1.2 system-ui}\n.p696-entry{position:relative;isolation:isolate;overflow:hidden;border-left:4px solid #d6ff41!important;background:#161c1d;color:white!important}.p696-entry h3{color:white;font-size:30px}\n@media(max-width:500px){.p696{width:100%;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:env(safe-area-inset-top) 16px max(26px,env(safe-area-inset-bottom));border:0;border-radius:0}.p696-sheet{max-height:82dvh}.p696-stats{grid-template-columns:1fr 1fr}.p696 nav{margin-right:-12px}.p696-total{font-size:72px}}\n@media(prefers-reduced-motion:no-preference){.p696-hero,.p696-item,.p696-medal.earned{animation:p696in .24s ease-out both}.p696-reveal{animation:p696reveal .42s ease-out}.p696 button:active{transform:translateY(1px)}@keyframes p696in{from{opacity:.55;transform:translateY(4px)}}@keyframes p696reveal{from{transform:scale(.94);opacity:.2}}}\n@media(prefers-reduced-motion:reduce){.p696 *,.p696-sheet *{animation:none!important;transition:none!important}}\n.p696,.p696-sheet{--ink:#0c0e12;--field:#191d22;--paper:#f3f5ef;--orange:#d6ff41;--line:#353b40;box-shadow:0 24px 100px rgb(1 5 15 / .5);overscroll-behavior:contain}\n.p696 header{background:var(--ink)}.p696 header button{font-size:23px}\n.p696 nav{position:sticky;top:0;z-index:2;background:var(--ink);border-bottom:1px solid var(--line);margin:0 0 16px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,rgba(8,21,39,.91),rgba(8,21,39,.34)),url('project696/media/winterstart.webp');opacity:1}\n.p696 h2{overflow-wrap:anywhere}.p696 .p696-hero h2,.p696 .p696-player h2{margin-bottom:10px}\n.p696-hero .p696-kicker,.p696-player .p696-kicker{color:#d8e5ce}\n.p696 .p696-stats,.p696-sheet .p696-stats{grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--field)}\n.p696-stat{padding:12px;border:0}.p696-stat span{font-size:13px}\n.p696-state{display:block;color:#d6ff93;font-weight:700}.p696-instrument{background:linear-gradient(118deg,#252d26,#191e20);border-radius:8px}\n.p696-instrument.ready{padding:clamp(16px,5vw,36px)}.p696-instrument.ready p{max-width:48ch}\n.p696 .p696-offline{padding:10px 12px;border:1px solid #977749;border-radius:6px;color:#ffe5bd;background:#2c241d}\n.p696-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.p696-filters label{min-width:0}\n.p696-ranks{list-style:none}.p696-ranks li{display:grid;grid-template-columns:1.75em 38px minmax(0,1fr) auto;gap:8px;align-items:center}.p696-ranks li>span{overflow-wrap:anywhere}.p696-position{color:#c4cbd7;font-variant-numeric:tabular-nums}.p696-ranks .p696-avatar{margin:0}\n.p696-player{background:linear-gradient(115deg,#112941,#172139 72%,#362c2c);border-left:5px solid var(--orange);border-radius:10px;padding:clamp(18px,4vw,36px)}.p696-player>b{color:#ddcaef}\n.p696-showcase,.p696-boxrun,.p696-archive li{display:flex;align-items:center;gap:12px}.p696-showcase{flex-wrap:wrap}.p696-show{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700}.p696-show .p696-emblem{width:38px;height:40px}\n.p696-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:10px 0}.p696-calendar>small{text-align:center;color:#bec5c2}\n.p696-day{min-height:44px;background:#191d22;border:1px solid #33393b;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;border-radius:4px}.p696-day b{font-size:13px;font-weight:500}.p696-day small{font-size:11px;overflow-wrap:anywhere}.p696-day.trained{background:#30432d;border-color:#7b9b66;color:white}\n.p696-splits{margin:10px 0 16px;width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.p696-splits caption{text-align:left;font-weight:bold}.p696-splits td,.p696-splits th{padding:6px 8px;text-align:right;border-bottom:1px solid var(--line)}.p696-splits th:first-child{text-align:left}\n.p696-items{grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr))}\n.p696-item,.p696-medal{background:linear-gradient(140deg,#252b2d,#1b1e23 75%);display:flex;align-items:flex-start;flex-direction:column;gap:4px}\n.p696-item .p696-item-actions{margin-top:auto}.p696-items p{margin:3px 0 7px}.p696-item h3,.p696-medal h4{margin:2px 0;font:700 19px/1.1 Barlow,system-ui,sans-serif;overflow-wrap:anywhere}\n.p696-emblem,.p696-sheet .p696-emblem{--metal:#dfa47c;--metal-light:#ffe2c9;--metal-dark:#72503b;display:block;width:68px;height:68px;flex-shrink:0;max-height:none;filter:drop-shadow(0 3px 2px rgb(0 0 0 / .2))}\n.p696-emblem.tone-Silber{--metal:#a7bbcc;--metal-light:#e4f6ff;--metal-dark:#4e6278}.p696-emblem.tone-Gold{--metal:#e4bb65;--metal-light:#fff2bf;--metal-dark:#816535}.p696-emblem.tone-Elite{--metal:#9baedc;--metal-light:#edeeff;--metal-dark:#4e5381}.p696-emblem.tone-Secret{--metal:#a4a7b3;--metal-light:#e6e9f2;--metal-dark:#555b69}\n.p696-emblem .rim,.p696-sheet .p696-emblem .rim{fill:var(--metal-dark);stroke:var(--metal-light);stroke-width:1.4}.p696-emblem .face,.p696-sheet .p696-emblem .face{fill:#292530;stroke:var(--metal);stroke-width:2}\n.p696-emblem .shine,.p696-sheet .p696-emblem .shine{fill:none;stroke:var(--metal-dark);stroke-width:1.3}.p696-emblem .symbol,.p696-sheet .p696-emblem .symbol{fill:none;stroke:var(--metal-light);stroke-linecap:round;stroke-linejoin:round;stroke-width:2.6}\n.p696-boxrun{padding:16px;border:1px solid #63536b;border-radius:10px;background:linear-gradient(100deg,#302a36,#202026)}.p696-boxrun>div{flex:1}\n.p696-reveal{padding:18px;border-radius:8px;gap:6px}.p696-sheet .p696-reveal .p696-emblem{width:92px;height:92px}\n.p696-archive{list-style:none;padding:0}.p696-archive li{padding:5px 0}.p696-archive .p696-emblem{width:38px;height:38px}.p696-mission h4{margin:10px 0 2px}\n.p696 fieldset{margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:6px}.p696-actions{align-items:stretch}\n.p696-sheet label:has(input[type=checkbox]){display:flex;align-items:center;gap:10px;min-height:44px}.p696-sheet input[type=checkbox]{width:21px;height:21px;min-height:0;flex-shrink:0}\n@media(max-width:500px){.p696 nav{margin-right:0}.p696 .p696-stats{grid-template-columns:1fr 1fr}.p696 .p696-total{font-size:clamp(54px,17vw,80px)}.p696-day{min-height:38px}.p696-calendar small{font-size:11px}.p696-sheet{padding:16px}.p696-hero{padding:18px}.p696-hero h2{font-size:clamp(32px,9vw,44px)}}\n@media(max-width:360px){.p696{padding-right:10px;padding-left:10px}.p696-filters{gap:0 6px}.p696-filters select{padding:6px}.p696-ranks li{gap:4px}}\n.p696 nav button{flex:0 0 auto}.p696 nav{scroll-padding-inline:6px}\n.p696-result{padding:16px;border:1px solid #6d8767;border-left:4px solid #9cc9bb;border-radius:8px;margin:12px 0;background:#142b36}\n.p696-events{list-style:none;padding:0}.p696-events li{display:grid;gap:3px;padding:10px 0;border-bottom:1px solid var(--line)}.p696-events li span{color:#b6bfc0;font-size:13px}\n.p696-equipped{display:grid;gap:8px}.p696-equipped article{display:flex;align-items:center;gap:12px;padding:12px;background:#252e29;border:1px solid #688578;border-left:4px solid #a2cfac;border-radius:8px}.p696-equipped .p696-emblem{width:50px;height:50px}\n.p696-ledger{display:grid;grid-template-columns:1fr auto;gap:4px 12px}.p696-ledger dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}\n.p696-reward{margin:14px 0;padding:16px;border:1px solid #4c545b;border-left:4px solid #8ba16f;border-radius:10px;background:linear-gradient(112deg,#252c29,#1c2021);overflow:hidden}.p696-reward small{font-weight:700;color:#c8d1c7;letter-spacing:.06em}.p696-reward h3{margin:.16em 0}.p696-reward.near{border-left-color:#dfa168}.p696-reward.unlocked{border-color:#bfa16b;background:linear-gradient(112deg,#353722,#202526 65%)}.p696-reward .p696-emblem{width:53px;height:53px}\n.p696-reward-picture{width:100%;height:auto;max-height:230px;object-fit:contain;background:#101b28;border-radius:6px;margin-bottom:12px}.p696-hall{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:10px;margin:12px 0}.p696-hall dt{color:#c2cac5}.p696-hall dd{margin:0;font-weight:650;overflow-wrap:anywhere}\n.p696-sheet textarea{width:100%;padding:10px;resize:vertical;min-height:78px;border:1px solid #4c545b;border-radius:6px;background:#171b20;color:white;font:inherit}\n@media(prefers-reduced-motion:no-preference){.p696-reward.unlocked .p696-emblem{animation:p696unlock .44s ease-out}@keyframes p696unlock{from{transform:scale(.82) rotate(-8deg);opacity:.5}to{transform:none;opacity:1}}}\n\n/* Die Leiste bleibt beim Blättern erreichbar, auch im Browserdialog der Vereins-App. */\ndialog.p696[open]{display:flex;flex-direction:column;width:min(790px,96vw);height:min(900px,92dvh);max-height:92dvh;padding:0;overflow:hidden}\n.p696>header{flex:none;padding:7px clamp(14px,4vw,30px);gap:8px;background:#0e1014}\n.p696 header .p696-brand{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;color:#f3f5ef;font:800 16px/1 InterV,system-ui,sans-serif;letter-spacing:-.055em}\n.p696-brand i{display:block;width:23px;height:17px;transform:skewX(-18deg);background:repeating-linear-gradient(90deg,#d6ff41 0 5px,transparent 5px 8px)}\n.p696-tools{display:flex;align-items:center;gap:4px}.p696 .p696-tools button{border:0;background:transparent;color:#bdc5c6;font:650 13px/1.1 InterV,system-ui,sans-serif;padding:7px;min-width:0}\n.p696 .p696-tools button[aria-current=page]{color:#d6ff41}.p696 .p696-tools .p696-close{min-width:44px;font:400 27px/1 system-ui}\n.p696-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:18px clamp(16px,4vw,32px) 25px}\n.p696-body form{margin:0}.p696 #p696note:not(:empty){flex:none;margin:0;padding:9px 18px;border-radius:0;color:#e5efdc;border-left:3px solid #d6ff41}\n.p696>nav{display:flex;flex:none;position:static;overflow:visible;margin:0;padding:4px 8px max(5px,env(safe-area-inset-bottom));border:0;border-top:1px solid var(--line);background:#13161a}\n.p696>nav button{flex:1;min-width:0;display:grid;justify-items:center;align-content:center;gap:3px;color:#aeb8bb;border:0;border-radius:4px;padding:4px 2px;min-height:51px;font:650 13px/1.2 InterV,system-ui,sans-serif}\n.p696>nav button[aria-current=page]{color:#d6ff41;border:0;background:#20261c;border-radius:6px}\n.p696 .p696-icon{display:inline-block;width:21px;height:21px;max-height:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}\n.p696>nav button[aria-current=page] svg{stroke-width:2.1}\n.p696 h2,.p696 h3,.p696-sheet h3{font-family:InterV,system-ui,sans-serif;font-weight:720;letter-spacing:-.05em}\n.p696 h2{font-size:clamp(34px,6.5vw,54px)}.p696 h3,.p696-sheet h3{font-size:clamp(21px,4vw,27px)}\n.p696 h4{font-family:InterV,system-ui,sans-serif}.p696-kicker,.p696-level small,.p696-gear small{text-transform:uppercase;letter-spacing:.1em;font-size:12px}\n.p696 .p696-btn,.p696-sheet .p696-btn{font-family:InterV,system-ui,sans-serif;font-weight:670}\n.p696-hero{display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(275px,37vh,390px);background:#181d21;border:1px solid #424b40;border-radius:12px}\n.p696-hero::before,.p696-entry::before{background-image:linear-gradient(90deg,#090e17c9,#0c101b14 82%),linear-gradient(0deg,#080d12ce,transparent 65%),url('project696/media/winterstart.webp');background-position:center,center,60% 19%}\n.p696 .p696-hero h2{margin:4px 0 14px;font-size:clamp(28px,5vw,44px);color:#fff}.p696-hero .p696-kicker{color:#ebf3e8}\n.p696 .p696-total{font-size:clamp(62px,13vw,106px);line-height:1;letter-spacing:-.045em;transform:skew(-4deg);transform-origin:left center;color:#f5f8ee}\n.p696 .p696-hero p,.p696 .p696-hero span{color:#e1e9e3}.p696-hero .p696-between{font-size:13px}.p696-entry h3{position:relative}\n.p696-entry::before{background-position:center,center,60% 25%}.p696 .p696-result{position:relative;isolation:isolate;border:1px solid #414a3e;border-radius:12px;margin:12px 0;padding:clamp(20px,4vw,32px);background:linear-gradient(90deg,#0d1218d9,#151d2033),url('project696/media/ziel.webp') 62% 40%/cover}\n.p696-result h3{font:400 clamp(44px,9vw,66px)/1 Anton,Impact,sans-serif!important;color:#fff}.p696 .p696-result p{color:#e2e8de}.p696-result .p696-kicker{color:#d6ff93}\n.p696-level{display:grid;grid-template-columns:58px minmax(0,1fr);align-items:center;gap:14px;border:1px solid #4d4358;border-radius:12px;background:linear-gradient(115deg,#302739,#191b21 80%);padding:17px;margin:16px 0}\n.p696-level>div>small{font-weight:700;color:#d9c3f1}.p696-level h3{margin:2px 0;font-size:23px}.p696-level span{font-size:14px;color:#cec4d7}\n.p696-level-number{clip-path:polygon(50% 0,95% 22%,95% 76%,50% 100%,5% 76%,5% 22%);display:grid;place-items:center;min-height:63px;background:linear-gradient(135deg,#edd7ff,#6d537f 53%,#bc9ccf);color:#19141e;font:400 31px/1 Anton,Impact,sans-serif}\n.p696 .p696-level progress,.p696 .p696-week-goal progress{height:5px;margin:8px 0;background:#423b4b}\n.p696 .p696-level progress::-webkit-progress-value,.p696 .p696-week-goal progress::-webkit-progress-value{background:#c4a4ff}.p696 .p696-level progress::-moz-progress-bar,.p696 .p696-week-goal progress::-moz-progress-bar{background:#c4a4ff}\n.p696-club-mission>div{margin:19px 0 9px}.p696-club-mission h3{margin:0}.p696-week-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:10px}\n.p696-week-goal,.p696-week-item,.p696-start-card{background:var(--field);border:1px solid #3c4248;border-radius:11px;padding:16px}.p696-week-goal.achieved{border-color:#687e50}\n.p696-week-goal .p696-between{gap:4px;align-items:baseline}.p696-week-goal .p696-between b{font-size:17px}.p696-week-goal small{color:#d1b3f2}.p696-week-goal p{font-size:14px;margin:7px 0}\n.p696-gear,.p696-week-item{display:flex;align-items:center;gap:12px}.p696-gear{margin:13px 0 8px}.p696-gear small,.p696-gear b{display:block}\n.p696-gear-art{display:grid;place-items:center;flex:none;width:42px;height:44px;color:var(--metal);border:1px solid var(--metal);background:#19191f;border-radius:10px}\n.p696-week-item{margin:8px 0;align-items:flex-start}.p696-week-item small{font-size:13px;color:var(--mute)}.p696-week-item h4{margin:3px 0;font-size:18px}.p696-week-item p{margin:4px 0 8px}\n.p696-week-goal .p696-btn,.p696-week-item .p696-btn{margin:2px 0;color:#eff4e7;background:transparent}.p696-week-item .p696-btn[aria-pressed=true]{border-color:#a1bb70;color:#deefa9}\n.p696-text-action{display:block;width:100%;margin:8px 0 -7px;padding:8px 0;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;color:#dcc3f4;text-align:left;min-height:44px;font:650 14px/1.3 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-text-action[aria-pressed=true]{color:#d6ff41}\n.p696-week-chart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.p696-week-chart>div{height:81px;display:grid;grid-template-rows:20px 43px 18px;justify-items:center;align-items:end;line-height:1}\n.p696-week-chart b,.p696-week-chart span{font-size:12px}.p696-week-chart small{font-size:11px}.p696-week-chart i{display:block;width:min(25px,80%);background:var(--orange);border-radius:3px 3px 0 0}.p696-week-chart span{color:var(--mute)}\n.p696-source{display:flex;gap:4px;background:#1a1e23;border-radius:9px;padding:4px;margin:14px 0}\n.p696-source button{flex:1;min-width:0;min-height:44px;border:0;border-radius:7px;background:transparent;color:#c6cace;font:650 15px/1.2 InterV,system-ui,sans-serif;cursor:pointer}\n.p696-source button[aria-pressed=true]{background:#394536;color:#f4ffde}.p696-start-card small{display:block;color:var(--mute);font-size:14px}\n.p696 #p696fix:not(:empty){margin:10px 0;color:#deefc2;font-weight:600}.p696-map-frame:not(:empty){overflow:hidden;margin:12px 0;border:1px solid #37453e;border-radius:8px}\n.p696 .p696-player{background:linear-gradient(110deg,#292631,#1b1e23);border-color:#ac8ac2}\n@media(max-width:600px){\n  dialog.p696[open]{width:100%;height:100dvh;max-height:100dvh;max-width:100%;border:0;border-radius:0;margin:0}\n  .p696>header{padding-top:max(5px,env(safe-area-inset-top))}.p696-body{scrollbar-gutter:auto}\n}\n@media(max-width:370px){.p696>header{padding-inline:10px}.p696 header .p696-brand{font-size:14px;gap:6px}.p696-brand i{width:17px}.p696 .p696-tools button{padding-inline:4px}.p696-week-chart small{display:none}}\n\n.p696-map-credit{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:0 6px;padding:0 8px;font:12px/1.35 system-ui}\n.p696-map-credit a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 4px;color:inherit;text-decoration:underline}\n\n/* Die Winterrunde auf der Spielerstartseite. */\n#p696entry{overflow:hidden;isolation:isolate;min-height:145px;box-sizing:border-box;padding:clamp(20px,4vw,36px);gap:16px 24px;color:#f8faf5;background:#101914 url('project696/media/winterstart.webp') center 55%/cover!important}\n#p696entry::before{background:#07110d;opacity:.72}\n#p696entry::after{content:\"\";position:absolute;left:0;bottom:0;width:38%;height:3px;background:#d6ff41;transform-origin:left}\n#p696entry small{color:#d6ff41;text-transform:uppercase}\n#p696entry h3{font-size:clamp(2rem,7vw,3rem);margin:.14em 0;overflow-wrap:anywhere}\n#p696entry p{margin:0;color:#e5e9e3}\n#p696entry button{min-height:48px;min-width:48px}\n#p696entry button:focus-visible{outline:3px solid white;outline-offset:4px}\n@media(prefers-reduced-motion:no-preference){#p696entry::after{animation:p696-einlauf .75s ease-out both}@keyframes p696-einlauf{from{transform:scaleX(0)}to{transform:scaleX(1)}}}\n/* Nachtblau am Start. Die freigeschaltete Etappe setzt den Farbakzent. */\n.p696[data-laufstufe],#p696entry[data-laufstufe]{--laufakzent:#79d9ff;--lauffeld:#0b253b;--orange:var(--laufakzent)}\n.p696[data-laufstufe=\"2\"],#p696entry[data-laufstufe=\"2\"]{--laufakzent:#ffae8b;--lauffeld:#342036}\n.p696[data-laufstufe=\"3\"],#p696entry[data-laufstufe=\"3\"]{--laufakzent:#ffdc81;--lauffeld:#193333}\n#p696entry[data-laufstufe]{border-left-color:var(--laufakzent)!important;box-shadow:inset 0 0 0 200vmax rgb(4 17 34 / .69)!important;cursor:pointer}\n#p696entry[data-laufstufe] h3{margin:.25rem 0 .45rem!important;font:750 clamp(22px,6.6vw,36px)/1.07 InterV,system-ui,sans-serif!important;letter-spacing:-.04em;color:#ffffff!important}\n#p696entry[data-laufstufe] .p696-teamzahl p{color:#f1f6fc!important;font:500 14px/1.35 InterV,system-ui,sans-serif!important}\n#p696entry[data-laufstufe] .p696-total{color:#fff!important;font:750 clamp(42px,11vw,70px)/1 InterV,system-ui,sans-serif!important;letter-spacing:-.05em}\n#p696entry[data-laufstufe] .p696-total small{font:650 .36em/1 InterV,system-ui,sans-serif;letter-spacing:normal}\n#p696entry .p696-entry-social:not(:empty){border-top:1px solid #6c8499;padding-top:12px;cursor:default}\n#p696entry[data-laufstufe]::before{display:none}\n#p696entry[data-laufstufe]::after,.p696[data-laufstufe] .p696-brand i{background:var(--laufakzent)}\n.p696[data-laufstufe] .p696-brand i{clip-path:polygon(15% 0,38% 0,23% 100%,0 100%,15% 0,50% 0,73% 0,58% 100%,35% 100%,50% 0,84% 0,100% 0,85% 100%,69% 100%,84% 0)}\n.p696[data-laufstufe] .p696-hero{background:var(--lauffeld);border-color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-hero::before{background:center 45%/cover url('project696/media/winterstart.webp');opacity:.29}\n#p696entry[data-laufstufe] small,.p696[data-laufstufe] .p696-total small,.p696[data-laufstufe] .p696-etappe{color:var(--laufakzent)}\n.p696[data-laufstufe] .p696-btn.primary,#p696entry[data-laufstufe] .primary{color:#111922;background:var(--laufakzent);border-color:var(--laufakzent)}\n.p696-teamzahl{font-variant-numeric:tabular-nums}\n.p696-teamzahl .p696-etappe{display:block;font:700 13px/1.5 system-ui;letter-spacing:.08em;text-transform:uppercase}\n#p696entry .p696-entry-content{flex:1 1 16rem;min-width:0}\n#p696entry .p696-total{font-size:clamp(2.4rem,10vw,4.2rem);line-height:1.04}\n#p696entry .p696-total small{font-size:.35em;letter-spacing:normal;text-transform:none}\n#p696entry .p696-teamzahl>small:last-child,#p696entry .p696-teamzahl>small.p696-proz,.p696-frist{font-size:13px}\n.p696-teamzahl progress{display:block;appearance:none;width:100%;height:6px;border:0;border-radius:4px;overflow:hidden;margin:9px 0 4px;background:#42536a;accent-color:var(--laufakzent)}\n.p696-teamzahl progress::-webkit-progress-bar{background:#42536a}\n.p696-teamzahl progress::-webkit-progress-value{background:var(--laufakzent)}\n.p696-teamzahl progress::-moz-progress-bar{background:var(--laufakzent)}\n\n.p696-entry-social{flex-basis:100%;min-width:0}.p696-entry-social:empty{display:none}\n.p696[data-laufstufe]>nav button[aria-current=page]{background:var(--lauffeld);color:var(--laufakzent)}\n\n.p696 .p696-runshot{position:relative;display:grid;place-items:center;isolation:isolate;margin:.8rem 0 1rem;overflow:hidden;border-radius:.9rem;background:#111720}\n.p696 .p696-runshot img{display:block;width:100%;height:auto;max-height:34rem;object-fit:contain}\n.p696 .p696-runshot figcaption{position:absolute;inset:auto auto .65rem .65rem;max-width:calc(100% - 1.3rem);padding:.5rem .75rem;display:flex;align-items:baseline;gap:.65rem;flex-wrap:wrap;color:white;border-radius:.45rem;background:rgba(9,17,26,.88)}\n.p696 .p696-runshot figcaption b{font-size:clamp(1.65rem,6vw,2.4rem);line-height:1;letter-spacing:-.04em}\n.p696 .p696-runshot figcaption span{font-size:.875rem}\n.p696 .p696-fotofelder{margin:.8rem 0;border:0;padding:0;min-width:0}\n.p696 .p696-fotowahl{padding:.45rem 0}\n.p696 .p696-fotowahl input{max-width:100%;min-width:0}\n.p696 .p696-fotoaktionen{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;margin:.6rem 0}\n\n.p696-gem{color:inherit}.p696-gem h3{margin:0 0 8px}.p696-gem ul{list-style:none;padding:0;margin:0}\n.p696-gem li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}\n.p696-gem li small,.p696-best small,.p696-best span{display:block}.p696-gem small{font-size:.82rem}\n.p696-besten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr));gap:12px;margin:12px 0}\n.p696-best b{display:block;overflow-wrap:anywhere;font-weight:700}.p696-jubel{font-size:.85rem}\n.p696-gem [data-gem-info]:empty,.p696-gemadmin [data-gem-info]:empty{display:none}\n\n#p696entry .p696-entry-social{font-family:InterV,system-ui,sans-serif}\n#p696entry .p696-entry-social p,#p696entry .p696-entry-social li{color:#eef6fa!important}\n#p696entry .p696-entry-social h3{margin:0 0 .4rem!important;font-size:clamp(18px,4vw,24px)!important}\n#p696entry .p696-entry-social .p696-block{margin:0;padding:4px 0}\n\n#p696entry .p696-besten{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;font:500 14px/1.35 InterV,system-ui,sans-serif}\n#p696entry .p696-best small{font:600 12px/1.35 InterV,system-ui,sans-serif;text-transform:none;letter-spacing:0}\n#p696entry .p696-best b{margin:.25rem 0 .1rem}\n#p696entry .p696-best span{font-variant-numeric:tabular-nums;color:#e3edf6}\n@media(max-width:350px){#p696entry .p696-besten{grid-template-columns:repeat(auto-fit,minmax(min(100%,7.3rem),1fr))}}\n\n.p696-setup{margin:0 0 14px}\n.p696-setup-list{list-style:none;padding:0;margin:6px 0 12px;counter-reset:schritt}\n.p696-setup-list li{display:flex;align-items:flex-start;gap:12px;padding:10px 0;counter-increment:schritt}\n.p696-setup-list li+li{border-top:1px solid var(--line)}\n.p696-setup-list li::before{content:counter(schritt);flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid var(--orange);color:var(--orange);font-weight:750}\n.p696-setup-list li>div{min-width:0}\n.p696-setup-list b small{display:inline;margin-left:4px;font-weight:400}\n.p696 .p696-setup-list p,.p696 .p696-displayhinweis{font-size:14px;line-height:1.4;margin:3px 0 7px}\n.p696-setup [role=status]:empty{display:none}\n.p696-setup .p696-setup-toggle{display:block;min-height:44px;padding:7px 0;background:none;color:var(--mute);border:0;text-decoration:underline;font:inherit;cursor:pointer}\n\n/* 0.99.293 Mannschaftsduell und Wochenserie */\n.p696-duell{margin:12px 0 2px}\n.p696-duell-kopf,.p696-duell-zahlen{display:flex;justify-content:space-between;gap:8px;font:600 13px/1.4 system-ui}\n.p696-duell-kopf b{font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.75}\n.p696-duell-balken{height:8px;border-radius:4px;background:#e8741f;overflow:hidden;margin:5px 0}\n.p696-duell-balken i{display:block;height:100%;background:var(--laufakzent,#2f8bef)}\n.p696-duell-zahlen{font-weight:500;opacity:.85}\n.p696-duell-vorn{display:block;margin-top:2px;font-size:13px}\n.p696-serie{margin-top:12px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.07)}\n.p696-serie b{font:700 15px/1.3 system-ui}\n.p696-serie .p696-schutz{margin-left:8px;font:600 12px/1 system-ui;padding:3px 7px;border-radius:999px;background:var(--laufakzent,#2f8bef);color:#fff}\n.p696-serie small{display:block;margin-top:4px;font-size:13px;opacity:.85}\n.p696-beleg{display:block;max-width:100%;height:auto;border-radius:10px;margin:10px 0;border:1px solid var(--line)}\n";document.head.appendChild(s);})();
/* Eigene Messungen bleiben bis zur bestätigten Annahme im Gerätespeicher des Spielerkontos. */
const P696Engine = (() => {
  const rad = Math.PI / 180;
  function distance(a,b) {
    const h = Math.sin((b[1]-a[1])*rad/2)**2 + Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[2]-a[2])*rad/2)**2;
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  // Schneller als 7 m/s (25 km/h) zählt ein Abschnitt nicht: so schnell läuft niemand länger, das ist Rad oder Auto.
  function segment(a,b) {
    if (!a || a[4]!==b[4]) return null;
    const dt=b[0]-a[0], m=distance(a,b);
    return dt>=0.2 && dt<=45 && Math.max(a[3],b[3])<=45 && m/dt>=0.55 && m/dt<=7 ? {dt,m} : null;
  }
  function metrics(points) {
    let m=0,sec=0,last=null; const splits=[];
    points.forEach((p,i)=>{
      const s=segment(points[i-1],p); if(!s)return;
      last=s; const before=m; m+=s.m; sec+=s.dt;
      for(let k=Math.floor(before/1000)+1;k<=Math.floor(m/1000);k++) splits.push(Math.round(sec-(m-k*1000)/s.m*s.dt));
    });
    return {m,sec,splits,last};
  }
  let db;
  function open() {
    if(!db) db=new Promise((ok,no)=>{
      const req=indexedDB.open('svbsc-project696',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('session',{keyPath:'key'});
      req.onsuccess=()=>ok(req.result); req.onerror=()=>{db=null;no(new Error('Der Gerätespeicher ist nicht verfügbar.'));};
    });
    return db;
  }
  async function access(mode,task) {
    const conn=await open();
    return new Promise((ok,no)=>{
      const tr=conn.transaction('session',mode), req=task(tr.objectStore('session'));
      tr.oncomplete=()=>ok(req?.result); tr.onabort=tr.onerror=()=>no(new Error('Speichern auf diesem Gerät fehlgeschlagen.'));
    });
  }
  function list(owner) { return access('readonly',s=>s.getAll()).then(a=>a.filter(x=>x.owner===owner)); }
  function put(run) { return access('readwrite',s=>s.put(run)); }
  function remove(key){return access('readwrite',s=>s.delete(key));}
  function make(owner,c,source='gps') {
    const id=crypto.randomUUID();
    return {key:owner+'/'+id,owner,c,id,phase:'paused',part:0,data:{quelle:source,indoor:false,sport:'running',beginn:new Date().toISOString(),punkte:[]}};
  }
  function point(lat,lon,accuracy,time,part) {
    if(![lat,lon,accuracy,time].every(Number.isFinite)||accuracy<=0||Math.abs(lat)>90||Math.abs(lon)>180)return null;
    return [time/1000,lat,lon,accuracy,part];
  }
  function mapPath(points) {
    if(points.length<2)return '';
    const mid=points[Math.floor(points.length/2)][1]*rad;
    const xy=points.map(p=>[p[2]*Math.cos(mid),-p[1],p[4]]);
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const [x,y] of xy){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    const scale=Math.min(280/Math.max(1e-8,maxX-minX),120/Math.max(1e-8,maxY-minY));
    return xy.map(([x,y,s],i)=>(!i||s!==xy[i-1][2]?'M':'L')+(150+(x-(maxX+minX)/2)*scale).toFixed(1)+' '+(70+(y-(maxY+minY)/2)*scale).toFixed(1)).join(' ');
  }
  // Fitness Machine Service 0x1826, Treadmill Data 0x2ACD. Keine Schreibcharakteristik.
  function ftms(v) {
    if(v.byteLength<2)return null;
    const flags=v.getUint16(0,true); let i=2,speed=null;
    if(!(flags&1)){if(i+2>v.byteLength)return null; speed=v.getUint16(i,true)/100;i+=2;}
    if(flags&2)i+=2;
    if(!(flags&4)||i+3>v.byteLength)return null;
    return {m:v.getUint8(i)+256*v.getUint8(i+1)+65536*v.getUint8(i+2),speed};
  }
  return {distance,segment,metrics,make,point,list,put,remove,mapPath,ftms};
})();

const P696Tracker = (() => {
  const E=P696Engine;
  let run=null, stopWatch=null, active=false, checking=false, writing=Promise.resolve(), syncWork=null;
  let syncAgain=false, pausing=null, limitTimer;
  // 0.99.296 (Wunsch aus der Mannschaft, 14.12.2026): Nach 15 Minuten ohne Bewegung endet der Lauf von selbst.
  // Gezählt wird bis zur letzten Bewegung, die Standzeit fällt weg. Bewegung heißt: mehr als 35 m
  // (oder die doppelte GPS-Ungenauigkeit) vom letzten Ankerpunkt entfernt.
  const STILL_S=900;
  let stillTimer, autoBusy=false, rewatch=null, hiddenAt=0;
  function moved(p){
    const a=run.anker;
    if(!a||E.distance(a,p)>Math.max(35,2*Math.max(a[3],p[3]))){run.anker=p;run.bewegt=p[0];}
  }
  const stillSeit=(t=Date.now()/1000)=>run?.bewegt?t-run.bewegt:0;
  async function autoStop(){
    const r=run;if(!r||autoBusy||r.phase==='queued')return;autoBusy=true;
    try{
      await pause('Seit 15 Minuten keine Bewegung. Dein Lauf wurde automatisch beendet.');
      if(run!==r)return;
      const cut=(r.bewegt||0)+5;
      r.data.punkte=r.data.punkte.filter(p=>p[0]<=cut);
      const m=E.metrics(r.data.punkte);r.preview=m.m;r.moving=m.sec;
      const info={owner:r.owner,c:r.c,id:r.id,source:r.data.quelle,start:r.data.beginn,m:m.m,sec:m.sec};
      if(r.data.punkte.length<2||m.m<50){await discard();info.leer=true;}
      else await finish();
      window.dispatchEvent(new CustomEvent('p696auto',{detail:info}));
    }finally{autoBusy=false;}
  }
  function stillPruefen(){if(active&&run&&stillSeit()>=STILL_S)void autoStop();}
  const limitNotice='Aufzeichnungszeit beendet. Du kannst die bisherige Strecke speichern.';
  function recordingLimit(row,challengeEnd){
    const seasonEnd=challengeEnd==null?(row.until??Infinity):new Date(challengeEnd).getTime();
    return Math.min(seasonEnd,Date.parse(row.data.beginn)+86400000);
  }
  let fixTimeout, watchStarted=0, signal='', lastFeedback=0, releaseLock, generation=0, hear=false, vibrate=false;
  const owner=()=>window.__svbcOut ? null : (window.__SVBC_USER?.id||window.SVBC?.user?.id);
  const memberships=new Map();
  const membershipKey=(uid,c)=>uid+'/'+c;
  const bridge=(name)=>window.Capacitor?.isPluginAvailable?.(name) ? window.Capacitor.Plugins[name] : null;
  const notify=()=>window.dispatchEvent(new Event('p696track'));
  async function rpc(name,args,uid=owner()){
    const sb=window.SVBC.sb;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==owner()||uid!==session?.user?.id||!session.access_token)
      throw new Error('Das Konto hat gewechselt. Öffne die Laufchallenge erneut.');
    // Use the very session we checked, including when another tab signs in during this request.
    const {data,error}=await sb.rpc(name,args).setHeader('Authorization','Bearer '+session.access_token);
    if(error)throw Object.assign(new Error(error.message),{code:error.code});
    if(uid!==owner())throw new Error('Das Konto hat gewechselt.');
    return data;
  }
  function gpsProblem(error){
    if(error?.code===1||error?.code==='NOT_AUTHORIZED'||error?.name==='NotAllowedError')return 'Standort gesperrt. Erlaube den genauen Standort in den App- oder Website-Einstellungen und versuche es erneut.';
    if(error?.code==='GPS_DISABLED')return 'GPS ist ausgeschaltet. Aktiviere den Standort am Handy und tippe auf „Fortsetzen“.';
    if(error?.code===3)return 'Noch kein GPS-Signal. Geh ins Freie und versuche es erneut.';
    return error?.code===2?'Der Standort ist gerade nicht verfügbar. Prüfe, ob GPS eingeschaltet ist.':error?.message||'Prüfe die Standortfreigabe und versuche es erneut.';
  }
  async function position(){
    if(!navigator.geolocation?.getCurrentPosition)throw new Error('Dieses Gerät stellt kein GPS bereit.');
    const fix=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,err=>no(new Error(gpsProblem(err))),
      {enableHighAccuracy:true,maximumAge:0,timeout:14000}));
    const {latitude,longitude,accuracy}=fix.coords;
    const age=Date.now()-fix.timestamp;
    if(!E.point(latitude,longitude,accuracy,fix.timestamp,0)||accuracy>45||age>15000||age< -5000)
      throw new Error('Noch kein aktueller, genauer Standort. Versuche es draußen erneut.');
    return {latitude,longitude,accuracy};
  }
  function save() {
    if(!run)return Promise.resolve();
    // IDB snapshots are serialized. A pause or stop cannot be overwritten by an older point.
    const copy=structuredClone(run);
    writing=writing.catch(()=>{}).then(()=>E.put(copy));return writing;
  }
  async function lock(user) {
    if(!navigator.locks)return;
