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
    if(svMinimal() && !['home', 'kalender'].includes(t)){ let dazu = false; try{ dazu = typeof svDarf === 'function' && svDarf(t) === true; }catch(e){} if(!dazu) return false; }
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
try{ HZ_SICHT.spielermin = { a:['fiLeit', 'frKarte', 'abwHome', 'fiHome'], b:[], c:['minStart', 'abwTipp'], d:[], e:[], weg:[], listen:false }; }catch(e){}
if(typeof hzSicht === 'function'){ const _hz153 = hzSicht; hzSicht = function(){ return svMinimal() ? 'spielermin' : _hz153.apply(this, arguments); }; }
const min153FiFertig = () => { try{ const t = FI.d && FI.d.teilnahme; return !!(t && !Object.values(FI.d.terminwahl||{}).some(e=>e.offen) && !['spieler', 'verein'].includes(t.status)); }catch(e){ return false; } };
if(typeof hzPlan === 'function'){ const _hp153 = hzPlan; hzPlan = function(){ let P = _hp153.apply(this, arguments); if(!svMinimal() || P.k !== 'spielermin') return P;
  // Alles, was hier nicht ausdrücklich steht, bleibt weg: auch Karten, die erst später ein Modul anlegt
  if(document.querySelector('#appStore [data-s114=los]')?.getAttribute('href')===S114_APPLE)P={...P,a:P.a.concat('appStore')};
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
  const etwas = ['fiLeit', 'frKarte', 'abwHome', 'fiHome'].some(min153Sichtbar);
  if(k.hidden !== etwas) k.hidden = etwas; if(etwas) return;
  const n = min153Liste().filter(i => (i.bis || i.d) >= kalHeute())[0];
  const wann = i => [kalRel(i.d) || kalLang(i.d), i.z ? i.z + ' Uhr' : ''].filter(Boolean).join(' · ');
  const was = i => i.k === 'spiel' ? (i.heim === false ? 'Bei ' : 'Gegen ') + (i.gegner || 'Gegner offen') : (i.t || 'Termin');
  const html = `<h3>Gerade steht nichts an.</h3>${n ? `<p class="note">Dein nächster Termin:</p><button type="button" class="min-naechst" data-min-kid="${min153E(n.id)}"><span><b>${min153E(was(n))}</b><small>${min153E(wann(n))}</small></span>${SVI('chev')}</button>`
    : (KAL.loaded ? '<p class="note">In den nächsten 14 Tagen hast du keinen Termin.</p>' : '<p class="note">Deine Termine werden geladen …</p>')}`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; const b = k.querySelector('[data-min-kid]'); if(b) b.onclick = () => kalDetail(b.dataset.minKid); }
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
async function min153Fragen(){ try{ const h = kalHeute(); const { data, error } = await SVB.sb.rpc('meine_termin_fragen', { p_von:kalAdd(h, -1), p_bis:kalAdd(h, 120) }); if(error) throw error;
    MIN153.fragen = data || null; if(data && data.team) MIN153.team = data.team; }catch(e){ MIN153.fragen = MIN153.fragen || null; } return MIN153.fragen; }
function min153Mischen(){ const F = MIN153.fragen; if(!F || !Array.isArray(F.items)) return; const ids = new Set(KAL.items.map(i => String(i.id)));
  F.items.forEach(i => { if(!ids.has(String(i.id))) KAL.items.push(i); }); }
function min153Eigen(i){
  const m = MIN153.team ? 'h' + MIN153.team : null, ev = new Set(((MIN153.fragen && MIN153.fragen.events) || []).map(String));
  if(!i || i.k === 'geb') return false;
  if(i.k === 'training') return true;                 // der Server liefert nur Trainings und Abstimmungen, auf deren Liste man steht
  if(i.k === 'spiel') return !!m && i.m === m;
  if(i.k === 'event'){ if(ev.has(String(i.id))) return true; const S = i.sicht || [];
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
if(typeof kalLoad === 'function'){ const _kl153 = kalLoad; kalLoad = async function(){ const r = await _kl153.apply(this, arguments);
  try{ if(svMinimal()){ if(!MIN153.fragen) await min153Fragen(); min153Mischen(); if(svCurTab() === 'kalender') kalRender(); if(typeof hzOrdnen === 'function') hzOrdnen(); } }catch(e){} return r; }; }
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
if(typeof w94Schritte === 'function'){ const _ws153 = w94Schritte; w94Schritte = function(){ if(!svMinimal()) return _ws153.apply(this, arguments);
  const st = W94.store; W94.store = ''; try{ return _ws153.apply(this, arguments); } finally { W94.store = st; } }; }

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


/* Veranstaltungsstudio: private Fotoserien, unabhängig vom Spielplan. */
const FOST = { epoche:0, operationNr:0, ansichtNr:0, uid:'', host:null, weg:'studio', d:null, id:null, version:0, frei:null, dirty:false, revision:0,
  format:'feed', index:0, phase:'fotos', busy:false, speichern:null, timer:null, module:null,
  thumbs:new Map(), blobs:new Map(), bilder:new Map(), ladeBlobs:new Map(), ladeThumbs:new Map(), ladeBilder:new Map(), urls:new Map(), renderNr:0, meldung:'', konflikt:null, paket:null };
const fostE = v => svEsc(String(v == null ? '' : v));
const fostKlon = d => JSON.parse(JSON.stringify(d));
const fostQ = s => FOST.host && FOST.host.querySelector(s);
const fostRecht = () => typeof pkDarf === 'function' && pkDarf();
const fostSchluessel = () => 'sv_fotoserie_entwurf_' + FOST.uid;
// Jeder asynchrone Auftrag gehört einem Konto und einer geöffneten Datenfassung.
// Der tatsächliche Anmeldestand wird ebenfalls geprüft, auch vor dem nächsten Studio-Aufruf.
const fostKonto = () => SVB.user && SVB.user.id || '';
function fostKontext(){ return {uid:FOST.uid,epoche:FOST.epoche}; }
function fostGueltig(k){ return !!k && !!k.uid && k.uid===FOST.uid && k.uid===fostKonto() && k.epoche===FOST.epoche && (k.operation===undefined || k.operation===FOST.operationNr); }
function fostPruefKontext(k){ if(!fostGueltig(k)){ const e=Error('Der frühere Vorgang wurde beendet.');e.name='VstVeraltet';throw e; } }
async function fostWarten(p,k){ try{const r=await p;fostPruefKontext(k);return r;}catch(e){fostPruefKontext(k);throw e;} }
function fostEigenerStand(k){ k.epoche=FOST.epoche; }
function fostMeldung(t){ FOST.meldung = String(t || ''); const e=fostQ('[data-fost-status]'); if(e)e.textContent=FOST.meldung; }
function fostFehlerSichtbar(){const e=fostQ('[data-fost-status]');if(e){e.tabIndex=-1;e.scrollIntoView({block:'center',behavior:'auto'});e.focus({preventScroll:true});}}
function fostFehler(e){ return String(e && e.message || e || 'Bitte erneut versuchen.').slice(0,700); }
async function fostModule(){
  if(!FOST.module) FOST.module=Promise.all(['core','bilder','render','export'].map(n=>import('./studio-serien/veranstaltung_'+n+'.mjs?v='+encodeURIComponent(APP_BUILD)))).then(([core,bilder,render,ex])=>({core,bilder,render,ex})).catch(e=>{ FOST.module=null; throw e; });
  return FOST.module;
}
async function fostRpc(name,args={}){
  if(!SVB.sb || !SVB.user)throw Error('Bitte zuerst anmelden.');
  const {data,error}=await SVB.sb.rpc(name,args); if(error)throw Error(error.message || 'Speichern ist gerade nicht möglich.');
  if(data && data.ok===false && !data.konflikt)throw Error(data.error || 'Die Änderung konnte nicht gespeichert werden.');
  return data;
}
function fostEntwurfMerken(){
  if(!FOST.d || !FOST.dirty || !FOST.uid)return;
  try{ sessionStorage.setItem(fostSchluessel(),JSON.stringify({id:FOST.id,version:FOST.version,daten:FOST.d})); }catch(e){}
}
function fostAendern(zeichnen=true){
  if(FOST.busy)return; FOST.dirty=true; FOST.revision++; FOST.frei=null; FOST.paket=null;
  fostEntwurfMerken(); clearTimeout(FOST.timer); FOST.timer=setTimeout(()=>fostSpeichern().catch(()=>{}),1000);
  fostMeldung('Änderungen werden gespeichert …');
  const cb=fostQ('#fostGeprueft'); if(cb)cb.checked=false;
  const teilen=fostQ('#fostBilderTeilen'); if(teilen)teilen.hidden=true;
  if(zeichnen)fostZeichnen();
}
function fostUebernehmen(r){ FOST.epoche++;FOST.id=r.id; FOST.version=r.version; FOST.d=fostKlon(r.daten); FOST.frei=r.frei; FOST.dirty=false; FOST.konflikt=null; FOST.revision++; }
async function fostSpeichern(){
  clearTimeout(FOST.timer);const eintritt=fostKontext();
  if(!fostGueltig(eintritt))return false;
  if(FOST.speichern){ await FOST.speichern;if(!fostGueltig(eintritt))return false;if(FOST.dirty && !FOST.konflikt)return fostSpeichern();return !FOST.dirty; }
  if(!FOST.dirty || !FOST.d)return true;if(FOST.konflikt)return false;
  const rev=FOST.revision,uid=FOST.uid,epoche=FOST.epoche,id=FOST.id,daten=fostKlon(FOST.d),version=FOST.version;
  const lauf=(async()=>{
    try{
      const r=await fostRpc('fotoserie_merken',{p_id:id,p_version:version,p_daten:daten});
      if(FOST.uid!==uid || fostKonto()!==uid || FOST.epoche!==epoche || (FOST.id!==id && id!==null))return false;
      if(r.konflikt){FOST.konflikt=r;fostEntwurfMerken();fostKonfliktZeigen();return false;}
      FOST.id=r.id;FOST.version=r.version;FOST.frei=r.frei;
      if(FOST.revision===rev){FOST.dirty=false;try{sessionStorage.removeItem(fostSchluessel());}catch(e){}fostMeldung('Gespeichert');}
      else{fostEntwurfMerken();clearTimeout(FOST.timer);FOST.timer=setTimeout(()=>fostSpeichern().catch(()=>{}),500);}
      return !FOST.dirty;
    }catch(e){if(FOST.uid!==uid || fostKonto()!==uid || FOST.epoche!==epoche)return false;fostEntwurfMerken();fostMeldung('Noch nicht gespeichert. '+fostFehler(e));return false;}
  })();
  FOST.speichern=lauf;try{return await lauf;}finally{if(FOST.speichern===lauf)FOST.speichern=null;}
}
function fostKonfliktZeigen(){
  const box=fostQ('#fostKonflikt'); if(!box)return;
  box.hidden=false; box.innerHTML='<b>Jemand hat diese Serie inzwischen geändert.</b><p>Deine Änderungen bleiben hier erhalten. Lade den aktuellen Stand oder sichere deine Fassung als eigene Serie.</p><div class="fost-row"><button type="button" class="fost-btn" id="fostServer">Aktuellen Stand laden</button><button type="button" class="fost-btn fost-secondary" id="fostKopie">Meine Fassung als Kopie sichern</button></div>';
  fostQ('#fostServer').onclick=()=>{const r=FOST.konflikt; if(!r)return; fostUebernehmen(r); try{sessionStorage.removeItem(fostSchluessel());}catch(e){} fostEditor();};
  fostQ('#fostKopie').onclick=()=>fostArbeit(async k=>{
    const {core}=await fostWarten(fostModule(),k),alt=fostKlon(FOST.d),leer=core.neu();leer.titel=(alt.titel+' Kopie').slice(0,160);leer.fakten=alt.fakten;
    const neu=await fostWarten(fostRpc('fotoserie_merken',{p_id:null,p_version:0,p_daten:leer}),k);
    for(const p of alt.fotos){const pfad=neu.id+'/'+p.id+'.'+p.pfad.split('.').pop();const r=await fostWarten(SVB.sb.storage.from('studio-fotoserien').copy(p.pfad,pfad),k);if(r.error)throw Error('Die Kopie eines Fotos ist fehlgeschlagen. Deine bisherige Fassung bleibt erhalten.');p.pfad=pfad;}
    alt.titel=leer.titel;const r=await fostWarten(fostRpc('fotoserie_merken',{p_id:neu.id,p_version:neu.version,p_daten:alt}),k);
    if(r.konflikt)throw Error('Die neue Kopie wurde gleichzeitig geändert. Bitte erneut versuchen.');fostRessourcenFrei();fostUebernehmen(r);fostEigenerStand(k);try{sessionStorage.removeItem(fostSchluessel());}catch(e){}fostEditor();fostMeldung('Als eigene Serie gespeichert.');
  });
  fostMeldung('Speicherkonflikt. Bitte eine der beiden Möglichkeiten wählen.');
}
function fostRessourcenFrei(){
  FOST.renderNr++;for(const b of FOST.bilder.values())b.close?.();FOST.bilder.clear();FOST.blobs.clear();
  FOST.ladeBlobs.clear();FOST.ladeThumbs.clear();FOST.ladeBilder.clear();
  for(const u of FOST.thumbs.values())URL.revokeObjectURL(u);FOST.thumbs.clear();FOST.urls.clear();FOST.paket=null;
}
function fostSitzungWechseln(uid=''){
  fostEntwurfMerken();clearTimeout(FOST.timer);FOST.epoche++;FOST.operationNr++;FOST.ansichtNr++;
  fostRessourcenFrei();FOST.d=null;FOST.id=null;FOST.version=0;FOST.dirty=false;FOST.frei=null;FOST.konflikt=null;FOST.entfernt=null;FOST.meldung='';FOST.busy=false;FOST.speichern=null;FOST.uid=uid;
  if(FOST.host?.querySelector('.fost'))FOST.host.replaceChildren();
  if(FOST.nativeBlatt){try{FOST.nativeBlatt.remove();}catch(e){}FOST.nativeBlatt=null;}
}
async function fostStart(P,weg='studio'){
  const uid=fostKonto();if(FOST.uid!==uid)fostSitzungWechseln(uid);
  if(!P || !fostRecht() || !uid)return;
  FOST.host=P;FOST.weg=weg;const k=fostKontext(),ansicht=++FOST.ansichtNr;document.body.classList.remove('st-voll');
  try{await fostWarten(fostModule(),k);if(ansicht!==FOST.ansichtNr || P!==FOST.host)return;if(FOST.d)fosteOderListe();else await fostListe();}
  catch(e){if(!fostGueltig(k) || ansicht!==FOST.ansichtNr || P!==FOST.host || e.name==='VstVeraltet')return;P.innerHTML='<div class="card"><h2>Veranstaltungen</h2><p>'+fostE(fostFehler(e))+'</p><button type="button" class="btn" id="fostNochmal">Erneut versuchen</button></div>';P.querySelector('#fostNochmal').onclick=()=>fostStart(P,weg);}
}
function fosteOderListe(){fostEditor();}
function fostKopf(untertitel){return '<header class="fost-head"><div><span class="fost-eyebrow">SV/BSC STUDIO</span><h2>Veranstaltungen</h2><p>'+fostE(untertitel)+'</p></div><button type="button" class="fost-btn fost-secondary" id="fostZurueck">'+(FOST.d?'Alle Fotoserien':'Zurück zum Studio')+'</button></header>';}
function fostZurueckBinden(){ const b=fostQ('#fostZurueck'); if(b)b.onclick=async()=>{
  if(FOST.busy)return;const k=fostKontext();if(FOST.d){if(!await fostSpeichern() || !fostGueltig(k))return;FOST.epoche++;FOST.d=null; FOST.id=null; fostRessourcenFrei(); return fostListe();}
  FOST.host=null; if(FOST.weg==='studio'){ST.ansicht='liste';stListe();}else tkModus('spieltag');
};}
async function fostListe(){
  const P=FOST.host,k=fostKontext(),ansicht=++FOST.ansichtNr;if(!P || !fostGueltig(k))return;
  P.innerHTML='<div class="fost">'+fostKopf('Aus euren Fotos wird eine zusammenhängende Serie für Instagram.')+'<div class="fost-intro"><div><h3>Fotos von eurer Veranstaltung</h3><p>Fotos auswählen, Reihenfolge und Ausschnitte prüfen. Feed und Story bekommen jeweils einen eigenen Satz im Vereinsdesign.</p><p class="fost-meta">Bis zu 40 Ausgangsfotos. Höchstens 20 Folien je Serie.</p></div><button type="button" class="fost-btn" id="fostNeu">Neue Fotoserie</button></div><p data-fost-status role="status" aria-live="polite">Lade Fotoserien …</p><div id="fostProjekte" class="fost-projekte"></div></div>';
  fostZurueckBinden(); fostQ('#fostNeu').onclick=()=>fostArbeit(fostNeu);
  let entwurf;try{entwurf=JSON.parse(sessionStorage.getItem(fostSchluessel())||'null');}catch(e){}
  if(entwurf?.id && entwurf.daten){const b=document.createElement('button');b.type='button';b.className='fost-btn fost-secondary';b.textContent='Ungespeicherte Änderungen wiederherstellen';b.onclick=()=>fostOeffnen(entwurf.id,entwurf);fostQ('.fost-intro').appendChild(b);}
  try{const liste=await fostWarten(fostRpc('fotoserie_liste'),k);if(ansicht!==FOST.ansichtNr || P!==FOST.host || FOST.d || !P.contains(fostQ('#fostProjekte')))return;
    const aktiv=liste.filter(p=>!p.archiviert),archiv=liste.filter(p=>p.archiviert);
    const karte=p=>'<button type="button" class="fost-projekt" data-fost-id="'+fostE(p.id)+'"><b>'+fostE(p.titel)+'</b><span>'+p.anzahl_fotos+' Fotos · '+p.anzahl_feed+' Feed · '+p.anzahl_story+' Story</span><small>'+(p.archiviert?'Archiv':p.frei?'Geprüft':'Entwurf')+'</small></button>';
    fostQ('#fostProjekte').innerHTML=(aktiv.length?aktiv.map(karte).join(''):'<p>Noch keine Fotoserie. Lege eine Serie an und wähle eure Fotos aus.</p>')+(archiv.length?'<details><summary>Archiv ('+archiv.length+')</summary>'+archiv.map(karte).join('')+'</details>':'');
    fostQ('#fostProjekte').querySelectorAll('[data-fost-id]').forEach(b=>b.onclick=()=>fostOeffnen(b.dataset.fostId));fostMeldung('');
  }catch(e){if(fostGueltig(k) && ansicht===FOST.ansichtNr && P===FOST.host && e.name!=='VstVeraltet')fostMeldung('Die Fotoserien konnten nicht geladen werden. '+fostFehler(e));}
}
async function fostNeu(k=fostKontext()){
  const {core}=await fostWarten(fostModule(),k);FOST.epoche++;fostEigenerStand(k);FOST.entfernt=null;FOST.d=core.neu();FOST.d.titel='Neue Fotoserie';FOST.id=null;FOST.version=0;FOST.frei=null;FOST.konflikt=null;FOST.phase='fotos';FOST.index=0;FOST.dirty=true;FOST.revision++;
  const ok=await fostWarten(fostSpeichern(),k);if(!ok){FOST.d=null;return;}fostEditor();fostQ('#fostTitel')?.focus();
}
async function fostOeffnen(id,entwurf){await fostArbeit(async k=>{
  if(FOST.dirty && !await fostWarten(fostSpeichern(),k))return;
  const r=await fostWarten(fostRpc('fotoserie_laden',{p_id:id}),k);
  if(r.archiviert){fostMeldung('Diese Serie liegt im Archiv.');const box=fostQ('#fostProjekte');if(box){const b=document.createElement('button');b.type='button';b.className='fost-btn';b.textContent='Serie aus dem Archiv holen';b.onclick=()=>fostArbeit(async neuK=>{const n=await fostWarten(fostRpc('fotoserie_archivieren',{p_id:id,p_version:r.version,p_an:false}),neuK);if(n.konflikt)throw Error('Der Archifostand wurde inzwischen geändert. Bitte die Liste neu laden.');fostRessourcenFrei();fostUebernehmen(n);fostEigenerStand(neuK);fostEditor();});box.prepend(b);}return;}
  fostRessourcenFrei();fostUebernehmen(r);fostEigenerStand(k);FOST.phase='fotos';FOST.index=0;
  if(entwurf){const {core}=await fostWarten(fostModule(),k);FOST.d=core.normalisieren(entwurf.daten);FOST.dirty=true;FOST.revision++;if(entwurf.version!==r.version)FOST.konflikt=r;}
  fostEditor();if(entwurf){fostEntwurfMerken();if(FOST.konflikt)fostKonfliktZeigen();else fostMeldung('Ungespeicherte Änderungen wiederhergestellt. Bitte speichern.');}
});}
async function fostArbeit(tun){
  if(FOST.busy || !FOST.uid || FOST.uid!==fostKonto())return;const k=fostKontext();k.operation=++FOST.operationNr;FOST.busy=true;fostBusy();
  try{return await tun(k);}catch(e){if(fostGueltig(k) && e.name!=='VstVeraltet'){fostMeldung(fostFehler(e));fostFehlerSichtbar();}}
  finally{if(k.uid===FOST.uid && k.uid===fostKonto() && k.operation===FOST.operationNr){FOST.busy=false;fostBusy();}}
}
function fostBusy(){if(!FOST.host)return;FOST.host.querySelectorAll('.fost input,.fost textarea,.fost select,.fost button').forEach(e=>{if(FOST.busy){e.dataset.fostWarDisabled=e.disabled?'1':'0';e.disabled=true;}else if(e.dataset.fostWarDisabled!==undefined){e.disabled=e.dataset.fostWarDisabled==='1';delete e.dataset.fostWarDisabled;}});FOST.host.querySelector('.fost')?.setAttribute('aria-busy',FOST.busy?'true':'false');}
function fostFeld(label,id,wert,max=240){return '<label class="fost-feld" for="'+id+'"><span>'+label+'</span><input id="'+id+'" value="'+fostE(wert)+'" maxlength="'+max+'"></label>';}
function fostEditor(){
  const d=FOST.d,P=FOST.host;if(!P||!d)return;
  P.innerHTML='<div class="fost">'+fostKopf(d.titel)+'<div class="fost-toolbar"><nav aria-label="Fotoserie bearbeiten">'+[['fotos','1. Fotos'],['serie','2. Serie'],['download','3. Download']].map(([k,t])=>'<button type="button" class="fost-tab '+(FOST.phase===k?'on':'')+'" data-fost-phase="'+k+'" aria-current="'+(FOST.phase===k?'step':'false')+'">'+t+'</button>').join('')+'</nav><button type="button" class="fost-btn fost-secondary" id="fostSpeichern">Speichern</button></div><p class="fost-status" data-fost-status role="status" aria-live="polite">'+fostE(FOST.meldung||'Gespeichert')+'</p><div class="fost-warn" id="fostKonflikt" role="alert" hidden></div><div id="fostInhalt"></div></div>';
  fostZurueckBinden();fostQ('#fostSpeichern').onclick=()=>fostSpeichern();
  P.querySelectorAll('[data-fost-phase]').forEach(b=>b.onclick=()=>{FOST.phase=b.dataset.fostPhase;fostEditor();fostQ('#fostInhalt h3')?.focus();});
  if(FOST.phase==='fotos')fostFotos();else if(FOST.phase==='serie')fostSerie();else fostDownload();
  if(FOST.konflikt)fostKonfliktZeigen();if(FOST.busy)fostBusy();
}
function fostFotos(){
  const d=FOST.d,f=d.fakten,h=fostQ('#fostInhalt');
  h.innerHTML='<div class="fost-fakten"><h3 tabindex="-1">Was war los?</h3><div class="fost-grid">'+fostFeld('Name der Fotoserie','fostTitel',d.titel,160)+fostFeld('Veranstaltung','fostAnlass',f.anlass)+fostFeld('Datum','fostDatum',f.datum,80)+fostFeld('Ort','fostOrt',f.ort)+'</div>'+fostFeld('Unsere Aufgabe, zum Beispiel Bewirtung','fostRolle',f.rolle)+'<label class="fost-feld"><span>Was soll der Beitrag erzählen?</span><textarea id="fostFakten" rows="3" maxlength="6000" placeholder="Nur Angaben, die ihr sicher wisst.">'+fostE(f.text)+'</textarea></label></div><section class="fost-fotobereich"><div class="fost-row"><div><h3>Fotos auswählen <span id="fostFotoAnzahl">'+d.fotos.length+'/40</span></h3><p>JPEG, PNG oder WebP. HEIC, wenn dein Browser es lesen kann. Je Eingabefoto höchstens 25 MiB.</p></div><label class="fost-btn fost-upload">Fotos hochladen<input type="file" id="fostDateien" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.heic,.heif" multiple></label></div><p class="fost-meta">Die Kameradateien auf deinem Gerät bleiben unverändert. Im privaten Studio speichern wir neu berechnete Bilder mit bis zu 3200 Pixeln an der langen Seite, ohne Kamerametadaten.</p><div id="fostGalerie" class="fost-galerie"></div></section><div class="fost-vorschlag"><h3>Eine Serie zusammenstellen</h3><p>Ein gemeinsames Raster verbindet die Folien. Du kannst danach jedes Foto, jeden Ausschnitt und jeden Text ändern.</p><div class="fost-row"><label class="fost-feld"><span>Feed, bis zu</span><input id="fostFeedAnzahl" type="number" min="1" max="20" value="'+(d.feed.length||8)+'"></label><label class="fost-feld"><span>Story, bis zu</span><input id="fostStoryAnzahl" type="number" min="1" max="20" value="'+(d.story.length||3)+'"></label><button type="button" class="fost-btn" id="fostVorschlag">Serie zusammenstellen</button><button type="button" class="fost-btn fost-secondary" id="fostKi">Mit KI kuratieren</button></div><p class="fost-meta">Die KI erhält kleine Bildkopien und deine Veranstaltungsangaben für einen Vorschlag zu Auswahl, Reihenfolge und Texten. Sie veröffentlicht nichts. Ohne KI kannst du die Serie vollständig selbst bearbeiten.</p><div id="fostNeuHinweis" class="fost-warn" hidden></div></div>';
  for(const [id,key] of [['fostAnlass','anlass'],['fostDatum','datum'],['fostOrt','ort'],['fostRolle','rolle']])fostQ('#'+id).oninput=e=>{f[key]=e.target.value;fostAendern(false);};
  fostQ('#fostTitel').oninput=e=>{d.titel=e.target.value;fostAendern(false);};fostQ('#fostFakten').oninput=e=>{f.text=e.target.value;fostAendern(false);};
  fostQ('#fostDateien').onchange=e=>{const files=[...e.target.files];e.target.value='';fostHochladen(files);};
  fostQ('#fostVorschlag').onclick=()=>fostVorschlagFragen(false);fostQ('#fostKi').onclick=()=>fostVorschlagFragen(true);fostGalerie();
}
function fostGalerie(){const h=fostQ('#fostGalerie');if(!h)return;const d=FOST.d;
  h.innerHTML=d.fotos.map((p,i)=>'<article class="fost-foto '+(p.ausgeschlossen?'aus':'')+'"><div class="fost-thumb" data-fost-thumb="'+fostE(p.id)+'"></div><b>'+String(i+1).padStart(2,'0')+' '+fostE(p.name)+'</b><label><input type="checkbox" data-fost-nehmen="'+fostE(p.id)+'" '+(!p.ausgeschlossen?'checked':'')+'> Im Vorschlag verwenden</label><label class="fost-feld"><span>Bildinhalt</span><select data-fost-rolle="'+fostE(p.id)+'">'+[['','Automatisch / offen'],['auftakt','Überblick'],['aktion','Aktion'],['detail','Detail'],['gruppe','Gruppe / Team'],['helfer','Helfer'],['abschluss','Abschluss']].map(([v,t])=>'<option value="'+v+'"'+(p.rolle===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+(p.analyse?.grund?'<small>'+fostE(p.analyse.grund)+'</small>':'')+'</article>').join('')||'<div class="fost-leer">Wähle eure Fotos aus. Danach kannst du die Serie zusammenstellen.</div>';
  h.querySelectorAll('[data-fost-nehmen]').forEach(e=>e.onchange=()=>{d.fotos.find(p=>p.id===e.dataset.fostNehmen).ausgeschlossen=!e.checked;fostAendern(false);});
  h.querySelectorAll('[data-fost-rolle]').forEach(e=>e.onchange=()=>{d.fotos.find(p=>p.id===e.dataset.fostRolle).rolle=e.value;fostAendern(false);});
  fostMiniaturen(h);
}
async function fostBlob(p){
  const k=fostKontext();fostPruefKontext(k);
  if(!FOST.d?.fotos.some(f=>f.id===p.id && f.pfad===p.pfad)){const e=Error('Die frühere Fotoauswahl wurde beendet.');e.name='VstVeraltet';throw e;}
  if(FOST.blobs.has(p.id)){const b=FOST.blobs.get(p.id);FOST.blobs.delete(p.id);FOST.blobs.set(p.id,b);return b;}
  if(FOST.ladeBlobs.has(p.id))return fostWarten(FOST.ladeBlobs.get(p.id),k);
  const lauf=(async()=>{const r=await fostWarten(SVB.sb.storage.from('studio-fotoserien').download(p.pfad),k);if(r.error || !r.data)throw Error('„'+p.name+'“ konnte nicht geladen werden. Bitte erneut versuchen.');
    FOST.blobs.set(p.id,r.data);while(FOST.blobs.size>4)FOST.blobs.delete(FOST.blobs.keys().next().value);return r.data;})();
  FOST.ladeBlobs.set(p.id,lauf);try{return await lauf;}finally{if(FOST.ladeBlobs.get(p.id)===lauf)FOST.ladeBlobs.delete(p.id);}
}
async function fostThumb(p){
  const k=fostKontext();fostPruefKontext(k);if(FOST.thumbs.has(p.id))return FOST.thumbs.get(p.id);if(FOST.ladeThumbs.has(p.id))return fostWarten(FOST.ladeThumbs.get(p.id),k);
  const lauf=(async()=>{const {bilder}=await fostWarten(fostModule(),k),blob=await fostWarten(fostBlob(p),k),mini=await fostWarten(bilder.miniatur(blob),k);
    const url=URL.createObjectURL(mini.blob);FOST.thumbs.set(p.id,url);return url;})();
  FOST.ladeThumbs.set(p.id,lauf);try{return await lauf;}finally{if(FOST.ladeThumbs.get(p.id)===lauf)FOST.ladeThumbs.delete(p.id);}
}
async function fostMiniaturen(h){
  if(!h)return;const k=fostKontext(),id=FOST.id;
  for(const el of h.querySelectorAll('[data-fost-thumb]')){
    if(!fostGueltig(k) || !h.isConnected || id!==FOST.id)return;
    try{const p=FOST.d.fotos.find(p=>p.id===el.dataset.fostThumb);if(!p)continue;const url=await fostWarten(fostThumb(p),k);if(!h.isConnected || id!==FOST.id)return;
      const im=document.createElement('img');im.src=url;im.alt=p.name;im.loading='lazy';el.replaceChildren(im);
    }catch(e){if(!fostGueltig(k) || !h.isConnected || e.name==='VstVeraltet')return;el.textContent='Vorschau nicht geladen';}
  }
}
async function fostBild(id){
  const k=fostKontext();fostPruefKontext(k);const p=FOST.d?.fotos.find(p=>p.id===id);if(!p)throw Error('Ein Foto fehlt. Bitte die Bildauswahl prüfen.');
  if(FOST.bilder.has(id)){const b=FOST.bilder.get(id);FOST.bilder.delete(id);FOST.bilder.set(id,b);return b;}
  if(FOST.ladeBilder.has(id))return fostWarten(FOST.ladeBilder.get(id),k);
  const lauf=(async()=>{
    const blob=await fostWarten(fostBlob(p),k);let bild;
    try{
      if(typeof createImageBitmap==='function'){try{bild=await createImageBitmap(blob);fostPruefKontext(k);}catch(e){if(e.name==='VstVeraltet')throw e;}}
      if(!bild){fostPruefKontext(k);const u=URL.createObjectURL(blob);try{bild=await new Promise((ok,nein)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>nein(Error('Das Foto lässt sich nicht anzeigen.'));im.src=u;});}finally{URL.revokeObjectURL(u);}fostPruefKontext(k);}
      FOST.bilder.set(id,bild);while(FOST.bilder.size>3){const key=FOST.bilder.keys().next().value;FOST.bilder.get(key).close?.();FOST.bilder.delete(key);}return bild;
    }catch(e){bild?.close?.();throw e;}
  })();
  FOST.ladeBilder.set(id,lauf);try{return await lauf;}finally{if(FOST.ladeBilder.get(id)===lauf)FOST.ladeBilder.delete(id);}
}
async function fostHochladen(files){await fostArbeit(async k=>{
  const {bilder}=await fostWarten(fostModule(),k),fehler=[];
  if(!files.length)return;if(FOST.d.fotos.length+files.length>40)throw Error('Es passen noch '+(40-FOST.d.fotos.length)+' Fotos in diese Serie. Bitte entsprechend weniger auswählen.');
  if(!await fostWarten(fostSpeichern(),k))return;const serieId=FOST.id;
  for(let i=0;i<files.length;i++){
    fostPruefKontext(k);fostMeldung('Foto '+(i+1)+'/'+files.length+' wird vorbereitet …');
