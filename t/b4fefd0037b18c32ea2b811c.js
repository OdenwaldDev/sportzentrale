  const installiert=s114Nativ()||svStandalone();
  let weg=ok&&os?await s114Offen():'';
  if(!weg&&ok&&os&&!installiert)weg=os==='ios'?'ios-pwa':'android-hilfe';
  if(weg&&s114Zu(weg))weg='';
  let zustand='';
  if(ST114.lauf!==lauf||id!==(typeof SVU!=='undefined'&&SVU&&SVU.id))return;
  if(typeof pushDialog!=='undefined'&&pushDialog&&pushDialog.id!==id)pushDialog.el.close();
  if(ok&&installiert&&!weg&&typeof pushEinstieg==='function'){
    if(!pushDialog||pushDialog.id!==id)pushEinstieg();
  }else if(ok&&os&&installiert&&!weg){
    try{zustand=await svPushState();}catch(e){zustand='unknown';}
    if(zustand==='on')zustand='';
  }
  if(ST114.lauf!==lauf||id!==(typeof SVU!=='undefined'&&SVU&&SVU.id))return;
  let k=document.getElementById('appStore');
  if(!weg&&!zustand){k?.remove();return;}
  if(!k){k=document.createElement('section');k.id='appStore';k.className='card s114-karte';home.appendChild(k);}
  const store=weg==='ios-store'||weg==='android';
  k.toggleAttribute('data-native-install',store);
  const titel=store?(weg==='ios-store'?'SVBSC fürs iPhone':'SVBSC für Android'):weg?'SVBSC auf deinem Handy':'Mitteilungen auf diesem Handy';
  let inhalt,aktionen;
  if(weg){
    const labels={'ios-store':'Im App Store öffnen',android:'Zum Google Play-Test','ios-pwa':'Installation auf dem iPhone ansehen','android-hilfe':'Installationsweg öffnen'};
    const texte={'ios-store':'Dein Vereinszugang bleibt gleich.',android:'Erst dem Test beitreten, dann die App installieren.','ios-pwa':'Öffne die Seite in Safari. Tippe auf Teilen und auf „Zu Home-Bildschirm hinzufügen“. Starte danach über das Vereinssymbol.','android-hilfe':'Hier findest du den aktuellen Installationsweg für dein Android-Handy.'};
    const ziel=s114Link(weg);
    inhalt=texte[weg];
    aktionen='<a class="btn" href="'+svEsc(ziel)+'" data-s114="los" target="_blank" rel="noopener">'+labels[weg]+'</a><button type="button" class="btn ghost" data-s114="spaeter">Später</button>';
  }else{
    inhalt=zustand==='denied'?svPushHinweis():zustand==='unsupported'?(os==='ios'?'Push auf dem iPhone braucht iOS 16.4 oder neuer und das Vereinssymbol auf dem Home-Bildschirm.':'Diese App-Version unterstützt hier keine Mitteilungen. Prüfe, ob ein Update verfügbar ist.'):zustand==='unknown'?'Der Mitteilungsstatus lässt sich gerade nicht abrufen. Prüfe deine Verbindung und versuche es erneut.':'Schalte Push ein, damit Trainingsabfragen und Terminänderungen direkt auf diesem Handy ankommen.';
    const aktivieren=zustand==='off';
    aktionen='<button type="button" class="btn" data-s114="'+(aktivieren?'push':'pruefen')+'">'+(aktivieren?'Mitteilungen einschalten':'Status erneut prüfen')+'</button>';
  }
  k.setAttribute('aria-label',titel);
  const html='<div class="s114-kopf"><img src="icon-192.png" alt="" width="44" height="44"><b>'+titel+'</b></div><p class="s114-p">'+svEsc(inhalt)+'</p><div class="s114-akt">'+aktionen+'</div><p class="s114-p" data-s114-feedback role="status"></p>';
  if(k.dataset.h===html)return;
  k.dataset.h=html;k.innerHTML=html;
  const direkt=k.querySelector('[data-s114=los]');
  if(direkt&&store&&typeof window.svAppWechsel==='function'){
    direkt.href='./#appwechsel';
    direkt.textContent='Anleitung öffnen';
    direkt.setAttribute('aria-haspopup','dialog');
    direkt.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      void s114Guide().then(ok=>{
        if(!ok)k.querySelector('[data-s114-feedback]').textContent='Beende zuerst die laufende Ansicht. Dein Training läuft weiter.';
      });
    });
  }
  const spaeter=k.querySelector('[data-s114=spaeter]');
  if(spaeter)spaeter.onclick=()=>{s114Merk(weg,14);void s114Karte();};
  const aktiv=k.querySelector('[data-s114=push],[data-s114=pruefen]');
  if(aktiv)aktiv.onclick=async()=>{
    aktiv.disabled=true;
    const meldung=k.querySelector('[data-s114-feedback]');
    try{
      if(aktiv.dataset.s114==='push')meldung.textContent=await svPushOn(false)?'Mitteilungen sind eingeschaltet.':'Prüfe die Freigabe auf diesem Gerät.';
      else meldung.textContent='Status geprüft.';
    }catch(e){meldung.textContent='Die Einrichtung ist offen. Prüfe deine Verbindung und versuche es erneut.';}
    finally{aktiv.disabled=false;await s114Karte();}
  };
  const los=k.querySelector('[data-s114=los]');if(los)los.onclick=e=>{if(e.defaultPrevented)return;try{if(typeof n2Ev==='function')n2Ev('a:store:holen:'+weg);}catch(e){}};
}
if(typeof renderHome === 'function'){ const _rh114 = renderHome; renderHome = function(){ const r = _rh114.apply(this, arguments); try{ s114Karte(); }catch(e){} return r; }; }

if(typeof svzInhalt==='function'){
  const vorher=svzInhalt;
  svzInhalt=async function(m){
    const ansicht=await vorher.apply(this,arguments);
    if(m.data?.typ==='ios_store_start'&&(await s114Stand())?.iosStore)
      ansicht.knopf='<a class="btn" href="'+S114_APPLE+'" target="_blank" rel="noopener">Im App Store öffnen</a>';
    return ansicht;
  };
}

document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&document.getElementById('appStore'))void s114Karte();});

function s114Guide(){
  return window.svAppWechsel(s114Geraet,s114Stand,s114Nativ,S114_APPLE);
}

// Bleibt im Browser auch nach „Später“ erreichbar. Kein Rückschluss auf eine
// Installation in einem anderen Browser oder auf einem anderen Gerät.
function s114Mehr(){
  const sheet=document.getElementById('moreSheet');
  if(!sheet)return;
  const old=sheet.querySelector('[data-s114-install]');
  if(s114Nativ()||s114Geraet()!=='android'||!window.svAppWechsel){
    old?.remove();return;
  }
  const anchor=sheet.querySelector(':scope > h4, :scope > .meline');
  if(old){old.querySelector('span').textContent='App installieren';if(old.nextElementSibling!==anchor)sheet.insertBefore(old,anchor);return;}
  const button=document.createElement('button');
  button.type='button';button.dataset.s114Install='';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>App installieren</span>';
  button.onclick=async()=>{
    if(s114Nativ())return;
    if(await s114Guide()){
      svSheet(false);
      return;
    }
    button.querySelector('span').textContent='Erst die offene Ansicht schließen';
  };
  sheet.insertBefore(button,anchor);
}
if(typeof svSheet==='function'){
  const previousSheet114=svSheet;
  svSheet=function(open){
    const value=previousSheet114.apply(this,arguments);
    if(open)s114Mehr();
    return value;
  };
}

(function(){ try{ const s=document.createElement('style'); s.id='svm114css'; s.textContent=".s114-karte{display:grid;gap:10px;border:1px solid rgba(91,155,255,.4);background:linear-gradient(180deg,rgba(47,107,255,.14),rgba(47,107,255,.04))}\n.s114-kopf{display:flex;gap:12px;align-items:flex-start}\n.s114-kopf img{flex:none;border-radius:11px}\n.s114-kopf b{display:block;font-size:17px}\n.s114-kopf small{display:block;color:var(--ink2,#a9b3c7);line-height:1.4;margin-top:2px}\n.s114-p{margin:0;font-size:14px;color:var(--ink2,#a9b3c7)}\n.s114-akt{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}\n.s114-akt .btn{min-height:48px;justify-content:center;text-decoration:none}\n\n.s114-karte [data-s114-feedback]:empty{display:none}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.54 · Das Menü „Mehr“ nach Bereichen, als Ordner
   Albert, 16.11.2026: „Eine schlanke App, nur was wirklich notwendig ist. Die Bereiche wie im Konzept, und wenn man mehr will, geht man in
   den Ordner: Senioren (mit Kaderplanung), Jugend, Veranstaltungen.“ Vorher standen rund 20 Knöpfe in sechs Gruppen nach Werkzeug.
   Jetzt: „Übersicht“ bleibt offen, jeder Bereich ist eine Zeile, ein Tipp klappt den Ordner auf (immer nur einer). Die Knöpfe selbst
   und ihre Rechte ändern sich nicht (sv4NavVis, n77Koepfe); diese Datei sortiert nur um und klappt zu.
   Neuer Bereich oder neue Seite: in S115_BEREICHE eintragen. Was dort fehlt, landet wie bisher in der letzten Gruppe (svm77).
   ===================================================================== */
const S115_BEREICHE = [
  ['Übersicht',     ['home', 'planung', 'kalender', 'sptag']],
  ['Senioren',      ['mann1', 'mann2', 'somainakt', 'kader', 'scout']],
  ['Jugend',        ['teams', 'ejugend']],
  ['Spieltag',      ['gegner', 'totw', 'plakat']],
  ['Veranstaltungen', ['veranstaltungen', 'helfer']],
  ['Partner',       ['sponsoring', 'foerderung']],
  ['Verein',        ['verein', 'kasse', 'play']],
  ['Kommunikation und Marketing', ['studio', 'export']],
  ['Verwaltung',    ['admin', 'pruefung']]
];
const S115 = { offen:null };
(function(){
  try{
    Object.keys(N77_GRP).forEach(k => { delete N77_GRP[k]; });
    S115_BEREICHE.forEach(([g, l]) => { N77_GRP[g] = l.slice(); });
    const namen = S115_BEREICHE.map(x => x[0]);
    N77_SEITE.splice(0, N77_SEITE.length, ...namen); N77_MENUE.splice(0, N77_MENUE.length, ...namen);
  }catch(e){ console.warn('Bereiche 0.99.54', e); }
})();
function s115Zu(sh){ sh.querySelectorAll(':scope > h4[data-s115]').forEach(h => { const g = h.nextElementSibling; const auf = S115.offen === h.dataset.n77g;
  h.setAttribute('aria-expanded', auf ? 'true' : 'false'); if(g) g.classList.toggle('s115-zu', !auf); }); }
function s115Werkzeuge(sh){
  const hilfe={
    admin:'Konten finden und einladen',pruefung:'Spieler und Spieldaten abgleichen',
    studio:'Präsentationen gestalten',plakat:'Plakate und Spielberichte',
    bildarchiv:'Fotos und Heftlayouts',merch:'Kollektionen und Bestellungen',
    textwart:'Namen und Schreibweise prüfen',export:'Listen als PDF oder Excel'
  };
  for(const b of sh.querySelectorAll('.sgrid button[data-sheet]')){
    const k=b.dataset.sheet;
    if(Object.hasOwn(hilfe,k)&&b.dataset.zweck!==hilfe[k])b.dataset.zweck=hilfe[k];
  }
}
// Derselbe Ordner wie unter Mehr. Keine Kopien von Berechtigungen oder Aktionen.
function s115Fachziele(){
  // Textwart und Export sind auch allgemeine Werkzeuge, keine Ressortzuweisung.
  return ['merch','bildarchiv'].filter(k=>svTabAllowed(k)===true);
}
function s115Kommunikation(){
  const studio=svTabAllowed('studio')===true;
  const fach=s115Fachziele();
  if(!studio&&!fach.length)return;
  const ziel=studio?'studio':fach[0];
  const direkt=()=>{if(svTabAllowed(ziel)===true)goTab(ziel)};
  if(!studio&&fach.length===1){direkt();return}
  const sh=document.getElementById('moreSheet');
  if(!sh||typeof svSheet!=='function'){direkt();return;}
  svSheet(true);
  const h=sh.querySelector(':scope > h4[data-s115][data-n77g="Kommunikation und Marketing"]');
  if(!h||!h.getClientRects().length){
    svSheet(false);direkt();return;
  }
  if(h.getAttribute('aria-expanded')!=='true')s115Klick(h);
  h.focus({preventScroll:true});
  requestAnimationFrame(()=>{
    if(sh.classList.contains('open')&&h.isConnected&&h.getAttribute('aria-expanded')==='true'){
      sh.scrollTop+=h.getBoundingClientRect().top-sh.getBoundingClientRect().top-12;
    }
  });
}
function s115Klick(h){
  const sh = document.getElementById('moreSheet'); if(!sh) return;
  S115.offen = S115.offen === h.dataset.n77g ? null : h.dataset.n77g; s115Zu(sh);
  if(typeof svHaptic==='function')svHaptic('light');
  if(S115.offen)requestAnimationFrame(()=>{
    if(!sh.isConnected||!sh.classList.contains('open')||S115.offen!==h.dataset.n77g)return;
    const kopf=h.getBoundingClientRect(),rahmen=sh.getBoundingClientRect();
    const unten=h.nextElementSibling?.getBoundingClientRect().bottom||kopf.bottom;
    const platz=kopf.top-rahmen.top-14;
    const delta=Math.min(platz,Math.max(0,unten-rahmen.bottom+16));
    if(Math.abs(delta)>1)sh.scrollBy({top:delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
}
function s115Falten(){
  if(navigator.webdriver && !window.S115_TEST) return;   // automatische Tests der älteren Runden sehen alle Knöpfe wie bisher (window.S115_TEST schaltet die Ordner ein)
  const sh = document.getElementById('moreSheet'); if(!sh) return;
  s115Werkzeuge(sh);
  if(!sh.dataset.blaettern){
    sh.dataset.blaettern='1';
    sh.addEventListener('keydown',e=>{
      if(!e.target.matches('h4[data-s115]')||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      const liste=Array.from(sh.querySelectorAll(':scope > h4[data-s115]')).filter(h=>h.getClientRects().length);
      const i=liste.indexOf(e.target);
      if(i<0)return;
      const ziel={ArrowDown:(i+1)%liste.length,ArrowUp:(i+liste.length-1)%liste.length,Home:0,End:liste.length-1}[e.key];
      if(Number.isInteger(ziel)){e.preventDefault();liste[ziel].focus();}
    });
  }
  sh.querySelectorAll(':scope > h4[data-n77g]').forEach(h => {
    if(h.dataset.n77g === 'Übersicht' || h.dataset.s115) return;
    const g = h.nextElementSibling; if(!g || !g.classList.contains('sgrid')) return;
    h.dataset.s115 = '1'; h.setAttribute('role', 'button'); h.tabIndex = 0;
    h.addEventListener('click', () => s115Klick(h));
    h.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); s115Klick(h); } });
  });
  s115Zu(sh);
}
{ const _m = n77Menue; n77Menue = function(){ const r = _m.apply(this, arguments); try{ s115Falten(); }catch(e){ console.warn('Bereiche 0.99.54', e); } return r; }; }
// Beim Öffnen des Menüs sind alle Ordner zu
{ const _s = svSheet; svSheet = function(open){ if(open) S115.offen = null; return _s.apply(this, arguments); }; }

/* ---------- Wappen beim Wechsel (Albert, 16.11.2026: „so 2 Millisekunden, wenn der Bildschirm wechselt“) ----------
   Ein kurzer Übergang über dem Inhalt: Wappen mit den zwei Ringen aus dem Ladebildschirm, rund 0,3 Sekunden, ohne den Inhalt zu blockieren
   (pointer-events: none). Aus bei „Bewegung reduzieren“ und in automatischen Tests (window.S115_TEST schaltet ihn dort ein). */
function s115Ueberblenden(){
  try{
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    if(navigator.webdriver && !window.S115_TEST) return;
    const pn = document.querySelector('.panel.active'); if(!pn) return;
    const r = pn.getBoundingClientRect(), top = Math.max(r.top, 0), bot = Math.min(r.bottom, innerHeight - (document.getElementById('tabbar') ? document.getElementById('tabbar').getBoundingClientRect().height : 0));
    let o = document.getElementById('s115Ueb');
    if(!o){ o = document.createElement('div'); o.id = 's115Ueb'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<div class="s115-l"><i></i><i class="b"></i><img src="logo.png" alt=""></div>'; document.body.appendChild(o); }
    o.style.cssText = `left:${Math.max(r.left, 0)}px;width:${Math.min(r.width, innerWidth)}px;top:${top}px;height:${Math.max(bot - top, 0)}px;background:${getComputedStyle(document.body).backgroundColor}`;
    o.classList.remove('an'); void o.offsetWidth; o.classList.add('an');
  }catch(e){}
}
{ const _g = goTab; goTab = function(tab){ let von = null; try{ von = svCurTab(); }catch(e){} const r = _g.apply(this, arguments); try{ if(von !== svCurTab()) s115Ueberblenden(); }catch(e){} return r; }; }

/* ---------- Updates nur bei großen neuen Funktionen (Albert, 16.11.2026) ----------
   Das Fenster „Was ist neu“ kam nach jedem Update. Jetzt nur, wenn unter den noch nicht gesehenen Versionen eine mit `gross: true` ist
   (neue Funktion, die man merkt). Alles andere gilt still als gesehen. „Was ist neu“ bleibt im Menü, die Historie bleibt vollständig. */
function s115Gross(){
  try{ const g = spSeen(); if(!g) return false; const k = spIdx(g); if(k >= 1e9) return false;
    return SV_PATCHES.slice(0, k).some(p => p && p.gross); }catch(e){ return false; }
}
{ const _p = spPopup; spPopup = function(force){
    if(!force && !s115Gross()){ try{ if(spSeen() !== SV_PATCH_LATEST) spMark(); }catch(e){} return; }
    return _p.apply(this, arguments); }; }
try{ n77Ordnen(); }catch(e){}

// Verwaltung: Nur zu bereits verfügbaren Ansichten springen. Die Fachmodule behalten alle Aktionen.
function s115Verwaltung(P){
  const kopf=P.querySelector(':scope > .adm-blick'),wege=kopf?.querySelector('.adm-wege');
  if(!wege||!canManage()||wege.dataset.s115)return;
  wege.dataset.s115='1';
  kopf.querySelector('p').textContent='Nutzer & Rollen';
  const more=document.createElement('details');
  more.className='adm-mehr';
  more.innerHTML='<summary aria-label="Weitere Verwaltungsaktionen"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></summary><div></div>';
  wege.append(more);
  more.onkeydown=e=>{if(e.key==='Escape'&&more.open){e.stopPropagation();more.open=false;more.querySelector('summary').focus()}};
  const sprung=(label,key,aktion)=>{
    const b=document.createElement('button');b.type='button';b.dataset.verwaltung=key;b.textContent=label;
    b.onclick=()=>{if(canManage()&&P.contains(b)){more.open=false;aktion()}};
    more.querySelector('div').append(b);
  };
  const fokus=el=>{
    if(!el)return;
    if(!el.matches('input,select,button,a'))el.tabIndex=-1;
    el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
  };
  const status=P.querySelector('#admStatus'),suche=P.querySelector('#admSuche');
  if(status&&suche)sprung('Einladungen offen','offen',()=>{
    suche.value='';status.value='offen';status.dispatchEvent(new Event('change',{bubbles:true}));fokus(status);
  });
  if(P.querySelector('.rolegrid'))sprung('Rollenübersicht','rollen',()=>fokus(P.querySelector('.rolegrid')));
  if(svTabAllowed('pruefung')===true)sprung('Datenprüfung','pruefung',()=>{
    if(svTabAllowed('pruefung')===true)goTab('pruefung');
  });
  for(const s of P.querySelectorAll('.urow select[data-role]')){
    const name=s.closest('.urow').querySelector('.nm b')?.textContent.trim();
    s.setAttribute('aria-label',name?'Rolle für '+name:'Rolle');
  }
  // Anfragen, Testzugänge und weitere Karten kommen nach dem Laden an den Anfang.
  // Nur die Kopfzeile vorziehen, keine Formulare oder Rechte neu aufbauen.
  const nachziehen=()=>{
    if(kopf.parentElement!==P){beob.disconnect();return}
    if(P.firstElementChild!==kopf&&canManage())P.prepend(kopf);
  };
  const beob=new MutationObserver(nachziehen);
  beob.observe(P,{childList:true});
  nachziehen();
}
if(typeof svKontenFilter==='function'){
  const filter115=svKontenFilter;
  svKontenFilter=function(P,users){
    const r=filter115.apply(this,arguments);
    if(P.id==='panel-admin')s115Verwaltung(P);
    return r;
  };
}

function s115Pruefung(P,auswahl){
  if(!P||svCurTab()!=='pruefung'||svTabAllowed('pruefung')!==true)return;
  const seg=P.querySelector('.dp-seg');
  if(!seg)return;
  const kopf=document.createElement('header');
  kopf.className='orgTitel';kopf.dataset.werk='pruefung';
  kopf.innerHTML='<small>Verwaltung</small><h2>Datenprüfung</h2><div class="s115-pruefwege"></div>';
  const wege=kopf.querySelector('div');
  if(P.querySelector('.g1-dq')){
    const direkt=document.createElement('button');direkt.type='button';direkt.textContent='Zu den Prüffällen';
    direkt.onclick=()=>{
      const ziel=seg.querySelector('button.on')||seg.querySelector('button');
      ziel?.focus({preventScroll:true});seg.scrollIntoView({block:'start'});
    };
    wege.append(direkt);
  }
  if(canManage()&&svTabAllowed('admin')===true){
    const zurueck=document.createElement('button');zurueck.type='button';zurueck.textContent='Nutzer & Rollen';
    zurueck.onclick=()=>{if(canManage()&&svTabAllowed('admin')===true)goTab('admin')};
    wege.append(zurueck);
  }
  P.prepend(kopf);
  seg.setAttribute('role','group');seg.setAttribute('aria-label','Prüfbereich');
  // Der Reiter Vereinswechsel wird erst vom nachfolgenden Modul ergänzt.
  queueMicrotask(()=>{
    if(!seg.isConnected)return;
    for(const b of seg.querySelectorAll('[data-dps]')){
      b.setAttribute('aria-pressed',String(b.classList.contains('on')));
      if(auswahl&&b.classList.contains('on'))b.focus({preventScroll:true});
    }
  });
}
if(typeof dpRender==='function'){
  const pruefen115=dpRender;
  dpRender=function(){
    const P=document.getElementById('panel-pruefung');
    const auswahl=!!P?.querySelector('.dp-seg button:focus');
    const r=pruefen115.apply(this,arguments);
    s115Pruefung(P,auswahl);
    return r;
  };
}

(function(){ try{ const s=document.createElement('style'); s.id='svm115css'; s.textContent="/* Beta 0.99.54 · Mehr-Menü: Bereiche als Ordner */\nhtml body #moreSheet > h4[data-s115]{\n display:flex;align-items:center;justify-content:space-between;gap:14px;cursor:pointer;min-height:54px;\n margin:3px 0 0!important;padding:12px 16px;box-sizing:border-box;line-height:1.28;\n font:600 16px/1.28 InterV,system-ui!important;letter-spacing:-.018em;text-transform:none!important;\n border-radius:15px;color:#f5faf7!important;background:#222a2b!important;border:0!important;\n box-shadow:none!important;-webkit-tap-highlight-color:transparent;user-select:none;overflow-wrap:anywhere}\nhtml body #moreSheet > h4[data-s115]::before{display:none!important}\nhtml body #moreSheet > h4[data-s115]::after{content:\"\";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);color:#bfceca;flex:none;margin-right:3px}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"]{color:#15231d!important;background:#c5e1b8!important}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"]::after{transform:rotate(-135deg) translateY(-2px);color:inherit}\nhtml body #moreSheet > h4[data-s115]:focus-visible{outline:2px solid #ffb585;outline-offset:1px}\n#moreSheet > .sgrid.s115-zu{display:none!important}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"] + .sgrid{margin:8px 0 15px;gap:7px}\n@media(hover:hover){html body #moreSheet > h4[data-s115][aria-expanded=\"false\"]:hover{background:#32403d!important}}\n@media(prefers-reduced-motion:no-preference){\n #moreSheet > h4[data-s115]::after{transition:transform .18s ease}\n #moreSheet > h4[data-s115][aria-expanded=\"true\"] + .sgrid{animation:s115-auf .18s ease-out}}\n@keyframes s115-auf{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}\n\n/* Wappen beim Wechsel */\n#s115Ueb{position:fixed;z-index:40;pointer-events:none;display:flex;align-items:center;justify-content:center;opacity:0;}\n#s115Ueb.an{animation:s115-ueb .34s ease-out;}\n#s115Ueb .s115-l{position:relative;width:76px;height:76px;display:flex;align-items:center;justify-content:center;}\n#s115Ueb .s115-l img{width:44px;height:44px;object-fit:contain;position:relative;}\n#s115Ueb .s115-l i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(91,155,255,.14);border-top-color:#5b9bff;border-right-color:rgba(91,155,255,.45);animation:s115-spin .7s cubic-bezier(.5,.2,.5,.8) infinite;}\n#s115Ueb .s115-l i.b{inset:9px;border-top-color:transparent;border-bottom-color:rgba(169,156,255,.6);border-left-color:rgba(169,156,255,.25);animation-duration:1s;animation-direction:reverse;}\n@keyframes s115-ueb{0%{opacity:0;}20%{opacity:.97;}62%{opacity:.97;}100%{opacity:0;}}\n@media (prefers-reduced-motion:reduce){#s115Ueb{display:none;}}\n@keyframes s115-spin{to{transform:rotate(360deg);}}\n\n/* Mobile Bereichswahl */\nhtml body #moreSheet.open{border-radius:26px 26px 0 0!important;padding-inline:clamp(12px,4vw,24px);background:#101516!important}\n#moreSheet [data-n77g=\"Übersicht\"]{--szene:url('partner/orga-taktik.webp')}\n#moreSheet [data-n77g=\"Senioren\"]{--szene:url('partner/vereinsfoto-teamkreis.webp')}\n#moreSheet [data-n77g=\"Jugend\"]{--szene:url('partner/r-netz.webp')}\n#moreSheet [data-n77g=\"Spieltag\"]{--szene:url('partner/stadion-abend.webp')}\n#moreSheet [data-n77g=\"Veranstaltungen\"]{--szene:url('partner/ressort-events.webp')}\n#moreSheet [data-n77g=\"Partner\"]{--szene:url('partner/ressort-verbund.webp')}\n#moreSheet [data-n77g=\"Verein\"]{--szene:url('partner/stadion-original-clubhaus-panorama.jpg')}\n#moreSheet [data-n77g^=\"Kommunikation\"]{--szene:url('partner/ressort-studio.webp')}\n#moreSheet [data-n77g=\"Verwaltung\"]{--szene:url('partner/ressort-aufgaben.webp')}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]{\n min-height:clamp(64px,17vw,80px);margin:0 0 8px!important;padding:12px 16px 12px 18px;\n border-radius:17px;font:660 clamp(16px,4.4vw,20px)/1.16 InterV,system-ui!important;letter-spacing:-.03em;\n color:#f8faf8!important;-webkit-text-fill-color:#f8faf8!important;\n background:linear-gradient(90deg,#1d2729 3%,#1d2729fa 33%,#121b1f91 68%,#07101391),var(--szene,none) right 50%/73% auto no-repeat #1d2729!important;\n text-shadow:0 1px 5px #081011;text-wrap:balance;overflow-wrap:anywhere;padding-right:44px;position:relative\n}\nhtml body #moreSheet.open>h4[data-s115]::after{color:#f4faf6;position:absolute;right:20px;top:calc(50% - 5px)}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded=true]{box-shadow:inset 4px 0 #c6e4b7!important}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){display:grid;grid-template-columns:1fr;gap:0;margin:0 0 14px;padding:0 8px;background:#1a2224;border-radius:16px}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]{\n grid-column:1/-1;min-height:52px;font:560 16px/1.26 InterV,system-ui!important;justify-content:flex-start;\n border-radius:12px!important;background:transparent!important;gap:14px;padding:12px;letter-spacing:-.018em\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet].active{background:#30423c!important}\n@media(prefers-reduced-motion:no-preference){#moreSheet.open>h4[data-s115]::after{transition:transform .2s ease}}\n\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]:is([data-n77g=\"Senioren\"],[data-n77g=\"Verein\"],[data-n77g=\"Partner\"]){\n background:linear-gradient(90deg,#182324 5%,#182324f5 31%,#0c1e22bd 56%,#06141650 83%,#091718a8 100%),var(--sv-foto-ton),var(--szene) right 42%/75% auto no-repeat #162321!important;\n background-blend-mode:normal,soft-light,normal!important\n}\n\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]::after{\n display:grid;place-items:center;flex:none;margin:0 1px 0 8px;\n filter:drop-shadow(0 1px 3px #081616)\n}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded=true]{\n background:linear-gradient(90deg,#243b31 8%,#20352ef5 35%,#10232196 73%,#081815a6),var(--sv-foto-ton),var(--szene) right 42%/75% auto no-repeat #162321!important;\n background-blend-mode:normal,soft-light,normal!important\n}\n\nhtml body #moreSheet.open>h4[data-s115]:focus-visible{outline:2px solid #c6e4b7!important;outline-offset:2px}\nhtml body #moreSheet.open>h4[data-s115]:active{filter:brightness(1.15)}\n@media(prefers-reduced-motion:no-preference){\n html body #moreSheet.open>h4[data-s115]::after{transition:transform .18s ease-out}\n html body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){animation:ordnerAuf .18s ease-out}\n @keyframes ordnerAuf{from{opacity:.55;transform:translateY(-5px)}to{opacity:1;transform:none}}\n}\n\n/* Gleiche Ziele behalten in Mehr und auf der Fachseite dasselbe Motiv. */\n :is(#moreSheet [data-sheet=studio],[data-werk=studio]){--weg:url('partner/r-highlights.webp')}\n:is([data-sheet=bildarchiv],[data-werk=bildarchiv]){--weg:url('partner/ressort-studio.webp')}\n:is([data-sheet=merch],[data-werk=merch]){--weg:url('partner/k-trikot-hinten.webp')}\n:is([data-sheet=export],[data-werk=export]){--weg:url('partner/ressort-plan.webp')}\n[data-sheet=textwart]{--weg:url('partner/textwart-presse.webp')}\n#moreSheet [data-sheet=plakat]{--weg:url('partner/stadion-abend.webp')}\n[data-sheet=home]{--weg:url('partner/heim-morgen.webp')}\n[data-sheet=mann1]{--weg:url('partner/vereinsfoto-teamkreis.webp')}\n[data-sheet=mann2]{--weg:url('partner/vereinsfoto-zweikampf.webp')}\n[data-sheet=somainakt]{--weg:url('partner/r-trainer.webp')}\n[data-sheet=ejugend]{--weg:url('partner/jugend.webp')}\n[data-sheet=gegner]{--weg:url('partner/r-tor.webp')}\n[data-sheet=totw]{--weg:url('partner/k-spind.webp')}\n[data-sheet=helfer]{--weg:url('partner/zeltlager.webp')}\n[data-sheet=foerderung]{--weg:url('partner/ressort-vertrag.webp')}\n[data-sheet=play]{--weg:url('partner/r-matchball.webp')}\n[data-sheet=admin]{--weg:url('partner/ressort-aufgaben.webp')}\n[data-sheet=pruefung]{--weg:url('partner/ressort-vertrag.webp')}\n[data-sheet=vorstand]{--weg:url('partner/r-wimpel-stoff.webp')}\n[data-sheet=finanzen]{--weg:url('partner/ressort-konto.webp')}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){gap:9px;padding:0;background:transparent}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]{\n box-sizing:border-box;width:100%;min-width:0;min-height:84px;gap:8px;\n background:var(--org-fade),var(--weg,url('partner/heim-nebel.webp')) 70% 48%/cover #162120!important;\n color:#f8fbfa!important;-webkit-text-fill-color:currentColor!important;padding:14px 16px!important;\n font:680 17px/1.16 InterV,system-ui!important;text-align:left;overflow-wrap:anywhere;letter-spacing:-.02em;\n text-shadow:0 1px 5px #030808;border-radius:16px!important\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet].active{box-shadow:inset 4px 0 #c6e4b7!important}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet][data-zweck]:not([hidden]){\n flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;min-height:100px\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-zweck]>svg{display:none}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-zweck]::after{\n content:attr(data-zweck);display:block;text-align:left;width:auto;height:auto;position:static;\n font:500 14px/1.35 InterV,system-ui;letter-spacing:0;color:#e3ebe9;white-space:normal;text-wrap:pretty\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]:focus-visible{outline:2px solid #d5fbc3;outline-offset:-3px}\n.orgTitel[data-werk]{\n display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:5px;\n background:var(--org-fade),var(--weg) 68% 48%/cover #152120!important;\n min-height:var(--org-h);margin:0 0 16px;border-radius:var(--org-r);box-sizing:border-box;\n width:100%;padding:16px var(--org-pad);color:white;overflow-wrap:anywhere\n}\n.orgTitel[data-werk] small{font:650 13px/1.3 InterV,system-ui;letter-spacing:.03em;color:#c6e4b7}\n.orgTitel[data-werk] h2{color:white;margin:0;font:740 clamp(23px,6.2vw,32px)/1.1 InterV,system-ui;letter-spacing:-.035em}\n.orgTitel[data-werk] p{color:#e3ebe9;margin:6px 0 0;max-width:48ch;font:500 15px/1.4 InterV,system-ui}\n:is(.ba-kopf,.mer-kopf) .ba-sichten{display:flex;flex-wrap:wrap;gap:6px;max-width:100%;box-sizing:border-box}\n:is(.ba-kopf,.mer-kopf) .ba-sichten button[role=tab]{min-height:44px;white-space:normal;overflow-wrap:anywhere;flex:1 1 auto}\n@media(prefers-reduced-motion:no-preference){\n html body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet],\n #panel-home[data-bereich=orga] #svHello .hzRessorts button,\n #panel-home[data-bereich=orga] #svHeute button.ht-z[data-ht]{transition:filter .16s ease,transform .16s ease}\n html body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]:active,\n #panel-home[data-bereich=orga] #svHello .hzRessorts button:active,\n #panel-home[data-bereich=orga] #svHeute button.ht-z[data-ht]:active{filter:brightness(1.13);transform:scale(.987)}\n}\n\n/* Gemeinsame Bildköpfe in den Fachdialogen. Die Fläche bleibt auch ohne Bild lesbar. */\n[data-orga-foto=events]{--motiv:url('partner/ressort-events.webp')}\n[data-orga-foto=plan]{--motiv:url('partner/ressort-plan.webp')}\n[data-orga-foto=geburtstag]{--motiv:url('partner/orga-geburtstag.webp')}\n[data-orga-foto=team]{--motiv:url('partner/vereinsfoto-teamkreis.webp')}\n[data-orga-foto=aufgaben]{--motiv:url('partner/ressort-aufgaben.webp')}\n[data-orga-foto=vertrag]{--motiv:url('partner/ressort-vertrag.webp')}\n[data-orga-foto=verbund]{--motiv:url('partner/ressort-verbund.webp')}\n[data-orga-foto=konto]{--motiv:url('partner/ressort-konto.webp')}\n[data-orga-foto=bande]{--motiv:url('partner/r-bande.webp')}\n[data-orga-foto=presse]{--motiv:url('partner/textwart-presse.webp')}\n[data-orga-foto=studio]{--motiv:url('partner/ressort-studio.webp')}\nhtml body #modal .mhead[data-orga-foto]{\n display:flex;align-items:center;gap:12px;width:100%;min-height:112px;box-sizing:border-box;\n padding:20px 54px 20px 18px;margin:0 0 18px;border-radius:18px;color:#f8fbfa;\n background:linear-gradient(95deg,#091414fa 0%,#091414db 44%,#0914148f 86%,#09141463),var(--motiv) center 48%/cover #172222!important;\n overflow-wrap:anywhere;text-wrap:pretty\n}\n#modal .mhead[data-orga-foto]>div{min-width:0}\n#modal .mhead[data-orga-foto] h2{color:#fff!important;font:730 clamp(21px,5vw,29px)/1.12 InterV,system-ui;letter-spacing:-.03em;margin:0;text-wrap:balance}\n#modal .mhead[data-orga-foto] .msub{font:500 14px/1.4 InterV,system-ui;color:#edf4f1!important;margin-top:6px}\n#modal .mhead[data-orga-foto] small{display:block;color:#ceebc5;font:640 13px/1.4 InterV,system-ui;margin-bottom:6px}\n#modal:has(.mhead[data-orga-foto]) .close{min-width:44px;min-height:44px;background:#152120ed!important;color:white!important;border-radius:50%}\n#modal .s83-zeit{display:grid;gap:4px;overflow-wrap:anywhere;font-size:16px;line-height:1.4;font-variant-numeric:tabular-nums}\n#modal .s83-zeit span{color:#cedbd6}\n#modal .s83-stand h3{margin:20px 0 8px;font:640 15px/1.4 InterV,system-ui}\n#modal .s83-stand .s83-zk{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0 0 16px}\n#modal .s83-stand .s83-zk>div{border:0;background:#222e2d;border-radius:14px;padding:12px 4px;display:grid;gap:3px}\n#modal .s83-stand b{font:680 26px/1.1 InterV,system-ui;font-variant-numeric:tabular-nums;color:#f5faf8}\n#modal .s83-stand b.ok{color:#bde8ae}\n#modal .s83-stand b.bad{color:#ffb6ac}\n#modal .s83-stand b.mid{color:#ffd490}\n#modal .s83-stand span{font-size:14px;color:#d4dfdb}\n#modal .s83-zeit~.sbact button{min-height:46px;white-space:normal}\n#panel-studio .st-lk{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}\n#panel-studio .st-such input{width:100%;min-width:0;box-sizing:border-box;font-size:16px;min-height:48px;padding:12px 15px;border:0;border-radius:14px;background:#222d2c;color:white}\n.st-werkzeuge,.st-werkzeuge details>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.st-werkzeuge details{grid-column:1/-1}\n.st-werkzeuge summary{cursor:pointer;line-height:1.4;padding:12px 2px;color:#c5e1b8;min-height:44px;box-sizing:border-box}\n#panel-studio .st-werkzeuge button{min-height:48px;width:100%;padding:10px 6px;font-size:15px;white-space:normal;overflow-wrap:anywhere;border-radius:14px}\n@media(max-width:365px){#panel-studio .st-werkzeuge button svg{display:none}.st-werkzeuge details>div{grid-template-columns:1fr}}\n@media(min-width:760px){.st-werkzeuge details>div{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(prefers-reduced-motion:no-preference){.st-werkzeuge button,#modal .s83-zeit~.sbact button{transition:transform .14s ease,filter .14s ease}\n .st-werkzeuge button:active,#modal .s83-zeit~.sbact button:active{transform:scale(.98);filter:brightness(1.12)}}\n\n#modal .s83-stand{container-type:inline-size}\n@container (min-width:420px){#modal .s83-stand .s83-zk{grid-template-columns:repeat(4,minmax(0,1fr))}}\n\nhtml body #modal:has(>.s83-zeit){background:#151c1c!important;color:#f6faf8}\nhtml body #modal .s83-zeit~.sbact{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 0;padding:0;background:transparent!important;position:static;box-shadow:none}\n#modal .s83-zeit~.sbact :is(#s83Zu,#s83Sh,#s83Start,.note){grid-column:1/-1}\nhtml body #modal .s83-zeit~.sbact button,html body #panel-studio .st-werkzeuge .btn{\n width:100%!important;max-width:none;min-width:0;justify-content:center;border:0!important;\n background:#25312f!important;color:#edf5f2!important;box-shadow:none\n}\nhtml body #modal .s83-zeit~.sbact :is(#s83Zu,#s83Start),html body #panel-studio .st-werkzeuge .btn[data-stneu=deck]{\n background:#c5e5b9!important;color:#14251e!important;-webkit-text-fill-color:#14251e!important\n}\nhtml body #modal .s83-zeit~.sbact #s83Del{color:#ffbcb4!important;background:transparent!important}\n#panel-studio .st-werkzeuge .st-imp{display:grid;min-width:0;width:100%}\n#panel-studio .st-such input::placeholder{color:#bacbc6;opacity:1}\n#panel-studio .st-werkzeuge :focus-visible{outline:2px solid #c5e5b9;outline-offset:2px}\n\n[data-orga-foto=halle]{--motiv:url('partner/termin-halle.webp')}\n[data-orga-foto=spiel]{--motiv:url('partner/r-matchball.webp')}\n[data-orga-foto=kraft]{--motiv:url('partner/k-spind.webp')}\n[data-orga-foto=lauf]{--motiv:url('partner/laufkurve.webp')}\n[data-orga-foto=winter]{--motiv:url('partner/heim-schneenacht.webp')}\n#modal .mhead[data-orga-foto] .s83-art{display:flex;align-items:center;gap:7px;flex-wrap:wrap}\n.s83-uebersicht .s81-d svg{width:22px;height:22px;margin-bottom:5px;color:#c5e1b8}\n.s83-uebersicht [data-s83bild=halle] .s81-d svg{color:#ffbd80}\n.s83-uebersicht .s81-t{overflow-wrap:anywhere}\n.s83-uebersicht .s81-t small,.s83-uebersicht .s81-d small{color:#c6d4d0}\n\n/* Termine: stabile Zeilen und getrennte Bestätigung */\nhtml body #modal .s83-zeit~.sbact[hidden],#modal .s83-confirm[hidden]{display:none!important}\n#modal:has(>.s83-zeit) :is(.mhead h2,.s83-info,.s83-confirm){overflow-wrap:anywhere;min-width:0}\n#modal .mhead[data-orga-foto] .s83-art{flex-wrap:nowrap;line-height:1.35}\n#modal .s83-art svg{flex:none}\n#modal .s83-confirm{margin-top:14px;padding-top:14px;border-top:1px solid #40504a;color:#f8faf9}\n#modal .s83-confirm p{margin:5px 0 12px;color:#d4dfdc;font-size:15px;line-height:1.45}\n#modal .s83-confirm [role=alert]:empty{display:none}\n#modal .s83-confirm>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n#modal .s83-confirm button{min-height:48px;min-width:0;white-space:normal;padding:10px 6px;line-height:1.25}\nhtml body #modal #s83Remove{background:#562c30!important;color:#ffe1dc!important}\nhtml body #modal #s83Cancel{background:#34463f!important;color:#eefbf5!important}\n#modal .s83-confirm button:focus-visible{outline:2px solid #cceabd;outline-offset:2px}\n\n/* Verwaltung und Datenprüfung: kompakte Wege über den vorhandenen Fachkarten. */\n#panel-admin .adm-blick.orga-blick{\n background:linear-gradient(95deg,#131e1df7 5%,#131e1db5 55%,#131e1d3d),url('partner/ressort-aufgaben.webp') center 46%/cover #1b2221;\n min-height:150px;gap:4px\n}\n#panel-pruefung .orgTitel[data-werk=pruefung]{--weg:url('partner/ressort-vertrag.webp');min-height:145px}\n#panel-admin .adm-blick.orga-blick p,#panel-pruefung .orgTitel[data-werk=pruefung] h2{font:800 clamp(30px,5vw,40px)/1.08 Heim,system-ui;letter-spacing:0}\n#panel-pruefung .s115-pruefwege{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}\n#panel-pruefung .s115-pruefwege:empty{display:none}\n#panel-pruefung .s115-pruefwege button,#panel-admin .adm-blick .adm-wege button,#panel-pruefung .dp .dp-seg button{\n min-height:44px!important;height:auto;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box;\n border:0;border-radius:13px;font:650 14px/1.3 InterV,system-ui;padding:9px 12px;color:#f1f5ef;background:#34453e;cursor:pointer\n}\n#panel-pruefung .dp .dp-seg{\n display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:7px;overflow:visible;\n background:transparent;padding:0;scroll-margin-top:90px\n}\n#panel-pruefung .dp .dp-seg button.on,#panel-pruefung .s115-pruefwege button:first-child{color:#17241e!important;background:#c7dfbb!important}\n#panel-pruefung .dp .dp-seg button.on em{color:inherit}\n#panel-pruefung .dp :is(.dp-pp,.dp-vv){grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}\n#panel-pruefung .dp :is(.dp-p,.card,.dp-pn),#panel-admin :is(.rolegrid,.rolecard,.urow){min-width:0;overflow-wrap:anywhere}\n#panel-pruefung .dp .dp-p.on{border-color:#bbd9b4}\n#panel-pruefung .dp .dp-p.on em{color:#bbd9b4}\n#panel-pruefung .dp .btnrow{flex-wrap:wrap;gap:8px}\n#panel-pruefung .dp :is(button,summary),#panel-admin :is(.urow,.invite) button{min-height:44px!important;white-space:normal}\n#panel-pruefung .dp button[data-dgo].sure{background:#ffbf91!important;color:#17241e!important}\n#panel-pruefung :is(button,summary,input):focus-visible,#panel-admin .rolegrid:focus-visible{outline:2px solid #ffbe87;outline-offset:2px}\n#panel-admin :is(.rolegrid,#admStatus){scroll-margin-top:90px}\n#panel-admin .adm-blick .adm-wege{gap:7px}\n#panel-admin :is(.invite,.urow,.adm-filter) :is(input:not([type=checkbox]),select){min-width:0;max-width:100%;box-sizing:border-box}\n@media(max-width:600px){\n #panel-admin .adm-blick .adm-wege,#panel-pruefung .dp .dp-seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}\n #panel-admin .adm-blick .adm-wege button:last-child:nth-child(odd),#panel-pruefung .dp .dp-seg button:last-child:nth-child(odd){grid-column:1/-1}\n #panel-admin .adm-blick .adm-wege button,#panel-pruefung .dp .dp-seg button{padding-inline:6px}\n #panel-admin .rolegrid{grid-template-columns:minmax(0,1fr)}\n #panel-admin .urow .nm :is(b,span){white-space:normal;overflow-wrap:anywhere}\n #panel-pruefung .dp .btnrow button{flex:1 1 155px;max-width:100%;height:auto}\n}\n#panel-admin>a[data-spielerstart].btn{\n display:flex;align-items:center;justify-content:center;min-height:44px;margin:0 0 14px;\n background:#34453e!important;color:#f1f5ef!important;border:0;border-radius:14px\n}\n#panel-pruefung .dp .card{background:#202829!important;color:#f1f5ef!important;border:0!important;box-shadow:none!important;border-radius:18px}\n#panel-pruefung .dp :is(.dp-intro,.dp-dh,.dp-pn small){color:#bed0c4;font-size:14px;line-height:1.45}\n#panel-pruefung .dp .btnrow button:not(.sure){background:#34453e!important;color:#f1f5ef!important;border:0}\n#panel-pruefung .dp .dp-p{background:#26312e;min-height:44px}\n#panel-pruefung .dp .dp-p input{accent-color:#bbd9b4}\n#panel-pruefung .dp .dp-p.on{background:#2e3b37}\n#panel-pruefung .dp .dp-seg button{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}\n\n#panel-admin .adm-blick .adm-wege{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) 44px;max-width:400px;position:relative;align-items:start}\n#panel-admin .adm-mehr summary{display:grid;place-items:center;min-height:44px;background:#34453e;color:#f1f5ef;border-radius:13px;cursor:pointer;list-style:none}\n#panel-admin .adm-mehr summary::-webkit-details-marker{display:none}\n#panel-admin .adm-mehr[open] summary{color:#14211e;background:#c5e1b8}\n#panel-admin .adm-mehr>div{display:grid;gap:5px;margin-top:8px}\n#panel-admin .adm-mehr[open]>div{margin-left:calc(44px - min(400px, 100cqi))}\n#panel-admin .adm-blick .adm-wege{container-type:inline-size}\n#panel-admin .adm-blick .adm-wege .adm-mehr button{background:#263531!important;color:#f1f5ef!important;text-align:left;padding-inline:14px}\n\n@media(max-width:850px){\n #panel-admin .urow{grid-template-columns:34px minmax(0,1fr);gap:10px;padding:12px}\n #panel-admin .urow .nm,#panel-admin .urow .st{grid-column:2/-1;min-width:0;overflow-wrap:anywhere}\n #panel-admin .urow .nm span{word-break:normal;overflow-wrap:anywhere}\n #panel-admin .urow :is(select,.rolechip,.acts){grid-column:1/-1;max-width:100%;min-width:0}\n #panel-admin .urow .acts{justify-self:stretch;justify-content:flex-end}\n #panel-admin .urow .acts:empty{display:none}\n}\n\n#panel-admin.panel>a.btn[data-spielerstart],#panel-admin.panel .urow .acts button[data-spzugang]{\n background:#34453e!important;color:#f1f5ef!important;border:0!important;box-shadow:none!important\n}\n#panel-admin.panel>a.btn[data-spielerstart]{width:100%;box-sizing:border-box;gap:8px}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.63 · Nur noch die Stärke, Position nicht raten, Verein laut FuPa
   Wunsch aus der Sportlichen Leitung, 17.11.2026: „Bitte nur noch die Stärke als relevanten Wert in der App nehmen, nicht den alten MScore. Auch auf der
   Karte die Stärke anzeigen, noch mit der Form. Wenn die Position nicht klar ist und laut FuPa zum Beispiel Abwehr ist, die Position
   nicht raten, bis sie bestätigt ist, sondern als Abwehr angeben.“
   Albert, 17.11.2026: Ein Torwart stand noch als Spieler von uns drin, spielt aber diese Saison bei einem anderen Verein. Darf nicht vorkommen.

   1. Stärke überall: scores(p).total ist für Herren mit einem Stand die Stärke (der alte Wert bleibt in .ms). Damit sortieren und zeigen
      alle Listen, Karten, Aufstellungsvorschläge und die Suche dieselbe Zahl. Jugend bleibt, wie sie war (dort gibt es keine Stärke).
   2. Karte: große Zahl = Stärke, Pfeil = Form, darunter FORM, 24 M, SICHER. Ohne Stand steht ein Fragezeichen.
   3. Position: Bei externen Spielern ist IV, ZM oder ST im Datenbestand nur die Gruppe von FuPa (Abwehr, Mittelfeld, Sturm).
      svPosOffen(p) sagt, ob die Position bestätigt ist (von Hand eingetragen, in der Saisonplanung gesetzt, eigener Spieler oder Torwart).
      svPosTxt(p) zeigt sonst den Mannschaftsteil. Gerechnet und gefiltert wird weiter mit p.pos, damit Bedarfe und Suche Treffer finden.
      „Position eintragen“ speichert auch dann, wenn die Vermutung stimmt: ab da gilt sie als bestätigt.
   4. Verein laut FuPa: Der Datenbestand führt Verein und „eigener Spieler“ aus der Stammliste, FuPa liefert bisher nur Einsätze dazu.
      Steht ein Spieler in der laufenden Saison bei einem anderen Verein im Kader oder hat dort gespielt, gilt jetzt dieser Verein
      (p.cur, p.fupaWechsel). Seit 0.99.64 gilt das auch für eigene Spieler (Albert: FuPa gilt immer), und der Server führt sie
      von selbst als extern (185_fupa_wechsel.sql, stündlich). Die Liste steht in Verwaltung → Datenprüfung.
   ===================================================================== */
const S116={c:new WeakMap(),teil:{T:'Torwart',A:'Abwehr',M:'Mittelfeld',S:'Sturm'},kurz:{T:'TW',A:'Abwehr',M:'Mittelf.',S:'Sturm'}};
function s116An(){ return typeof V1!=='undefined'&&!!V1.an&&!!V1.werte; }

/* ---------- 1. Stärke statt MScore ---------- */
{ const _sc116=scores; scores=function(p){ const r=_sc116.apply(this,arguments);
  try{ if(r&&p&&!p.isJugend&&s116An()){ const w=V1.werte[p.id];
      if(w&&w[0]!=null){ let o=S116.c.get(r); if(!o||o.total!==w[0]){ o=Object.assign({},r,{ms:r.total,total:w[0],v1:true}); S116.c.set(r,o); } return o; } } }catch(e){}
  return r; }; }
// Farben nach den Ligaankern der Stärke: 73 Kreisoberliga, 65 Kreisliga A, 57 Kreisliga C
{ const _tc116=tierColor; tierColor=function(t){ if(!s116An())return _tc116.apply(this,arguments); return t>=73?'#b39df7':t>=65?'#2fd27a':t>=57?'#ffd60a':'#ff6b6b'; }; }

/* ---------- 2. Karte ---------- */
{ const _sr116=scRate; scRate=function(p){ const R=_sr116.apply(this,arguments);
  try{ if(R&&p&&!p.isJugend&&s116An()){ const w=v1Wert(p.id), eigen=R.tier==='club';
      if(w&&w.ca!=null){ const fo=V1_FORM[w.form]||V1_FORM.unbekannt, si=(V1_SICH[w.sicherheit]||[])[0];
        R.ms=R.ovr; R.ovr=w.ca; R.v1=w; R.st=[['FORM',w.form&&w.form!=='unbekannt'?fo[0]:null],['24 M',w.p24],['SICHER',si||null]];
        if(!eigen)R.tier=w.ca>=73?'icon':w.ca>=65?'gold':w.ca>=57?'silver':'bronze'; }
      else { R.ms=R.ovr; R.ovr='?'; R.v1=null; R.st=[]; if(!eigen)R.tier='bronze'; } } }catch(e){ console.warn('Karte 0.99.63',e); }
  return R; }; }

/* ---------- 3. Position ---------- */
function svPosOffen(p){
  if(!p||p.isJugend||!p.pos||!['IV','ZM','ST'].includes(p.pos))return false;
  try{ if(typeof mnIsIntern==='function'&&mnIsIntern(p))return false; }catch(e){}
  let C={}; try{ C=(typeof crmOf==='function'?crmOf(p):CRM[p.id])||{}; }catch(e){}
  if(C.ps||(C.ps2&&C.ps2!=='-'))return false;
  const o=p._o||p; if((o.pos2||[]).length)return false;
  try{ const r=sv4SS(p.id,sv4S()); if(r&&r.pos)return false; }catch(e){}
  return true; }
function svPosTeil(p){ let k=null; try{ k=typeof mn31MtFupa==='function'?mn31MtFupa(p):null; }catch(e){} if(k&&S116.teil[k])return k;
  return p.pos==='TW'?'T':p.pos==='IV'||p.pos==='AV'?'A':p.pos==='ST'?'S':'M'; }
function svPosTxt(p,kurz){ if(!p)return ''; if(!svPosOffen(p))return p.pos||''; const k=svPosTeil(p); return (kurz?S116.kurz:S116.teil)[k]; }
// Für Zeilen aus den V1-Listen ({id, pos}): über die id zum Spieler
function svPosVon(s){ if(!s)return ''; const p=s.p||(s.id!=null&&typeof sv4P==='function'?sv4P(s.id):null); return p?svPosTxt(p):(s.pos||''); }

// Speichern bestätigt die Position, auch wenn sie der Vermutung entspricht
{ const _sp116=svSavePos; svSavePos=function(p,sel,alt){
  if(p&&svPosOffen(p)&&sel===p.pos){ const a=keysSorted((alt||[]).filter(k=>k!==sel)).join(',')||'-';
    crmSet(p.id,{ps:sel,ps2:a}); try{ crmApply(); }catch(e){} try{ renderAll(); }catch(e){} openModal(p.id); kToast('✓ '+p.name+': Position '+sel+' bestätigt, für alle gespeichert'); return; }
  return _sp116.apply(this,arguments); }; }

/* ---------- 4. Verein laut FuPa ---------- */
const S116_KEIN_ORT=/^(sportfreunde|eintracht|blau|weiss|schwarz|gelb|gruen|vorwaerts|alemannia|germania|viktoria|olympia|concordia|fortuna|kickers|union|verein|sportverein|turnverein)$/;
function s116Orte(n){ return String(n||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').split(/[^a-z]+/).filter(t=>t.length>=5&&!S116_KEIN_ORT.test(t)); }
// Gleicher Verein, wenn ein Ortsname übereinstimmt (auch abgekürzt, etwa „Winterk.“). Ohne erkennbaren Ort: keine Aussage, also gleich.
function s116GleicherVerein(a,b){ const A=s116Orte(a), B=s116Orte(b); if(!A.length||!B.length)return true; return A.some(x=>B.some(y=>x===y||x.startsWith(y)||y.startsWith(x))); }
function s116Wechsel(p){
  if(!p||p.isJugend||typeof KLAW==='undefined'||!KLAW.by)return null;
  const K=KLAW.by[p.id], k=K&&K[klaSk('cur')]; if(!k||!k.belegt)return null;
  const R=(k.basis||[]).filter(r=>r.verein||r.mannschaft); if(!R.length)return null;
  const alt=[p.club,p._cur116?(p._cur116.cur||{}).club:(p.cur||{}).club].filter(Boolean); if(!alt.length)return null;
  if(R.some(r=>alt.some(a=>s116GleicherVerein(a,r.verein||r.mannschaft))))return null;
  const n=v=>+v||0, h=R.slice().sort((x,y)=>(n(y.minuten)||n(y.einsaetze))-(n(x.minuten)||n(x.einsaetze)))[0];
  return {von:alt[alt.length-1],nach:(h.verein||h.mannschaft)+(h.squad>1?' '+'I'.repeat(Math.min(3,h.squad)):''),alle:k.mannschaft,liga:(typeof svlCode==='function'?svlCode(h.league):null)||h.league||'unbekannt',
    einsaetze:k.einsaetze,kader:!!k.kaderBelegt,stand:k.geprueft?String(k.geprueft).slice(0,10):null}; }
function s116VereinAnwenden(){ let n=0;
  try{ players.forEach(p=>{ const W=s116Wechsel(p);
      if(!W){ if(p._cur116){ if(p._cur116.cur)p.cur=p._cur116.cur; else delete p.cur; delete p._cur116; delete p.fupaWechsel; } return; }
      p.fupaWechsel=W; n++;
      if(!p._cur116)p._cur116={cur:p.cur||null};
      p.cur={club:W.nach,liga:W.liga||(p._cur116.cur||{}).liga||p.liga,season:typeof svSaisonCur==='function'?svSaisonCur():null,stand:W.stand,fupa:true}; }); }catch(e){ console.warn('Verein laut FuPa',e); }
  return n; }
// Mannschaften der Saison (spieler_saison) kommen später als die FuPa-Werte: vor jedem Zeichnen noch einmal abgleichen
{ const _ra116=renderAll; renderAll=function(){ try{ if(typeof KLAW!=='undefined'&&KLAW.geladen)s116VereinAnwenden(); }catch(e){} return _ra116.apply(this,arguments); }; }
{ const _ka116=klaAnwenden; klaAnwenden=function(){ const r=_ka116.apply(this,arguments); s116VereinAnwenden(); return r; }; }
// Nach einem neuen Datenbestand sind die Spieler frisch überschrieben: Verein laut FuPa noch einmal anwenden
{ const _da116=svDatasetAnwenden; svDatasetAnwenden=function(){ const r=_da116.apply(this,arguments); try{ players.forEach(p=>{ delete p._cur116; delete p.fupaWechsel; }); s116VereinAnwenden(); }catch(e){} return r; }; }
{ const _lj116=svLigaJetzt; svLigaJetzt=function(p){ const W=p&&p.fupaWechsel; if(!W)return _lj116.apply(this,arguments);
  const k=(KLAW.by[p.id]||{})[klaSk('cur')]||{}, codes=[...new Set((k.basis||[]).map(r=>svlCode(r.league)||r.league||'unbekannt'))];
  return {liga:codes.join('/')||W.liga||'unbekannt',jetzt:true,quelle:'FuPa '+(W.kader?'Kader':'Einsätze'),club:W.alle||W.nach,mehrere:codes.length>1||(k.basis||[]).length>1}; }; }
function s116WechselText(p){ const W=p.fupaWechsel; if(!W)return '';
  return `Laut FuPa spielt ${svFirst(p.name)} diese Saison bei ${W.alle||W.nach}${W.einsaetze?` (${W.einsaetze} ${W.einsaetze===1?'Einsatz':'Einsätze'}${W.kader?', steht dort im Kader':''})`:W.kader?' (steht dort im Kader)':''}. In unseren Stammdaten stand noch ${W.von}.`; }

// Datenprüfung: eigene Spieler, die laut FuPa woanders spielen
{ const _gq116=g1QualHtml; g1QualHtml=function(){ let h=_gq116.apply(this,arguments);
  try{ const L=players.filter(p=>p.fupaWechsel&&p.own&&!p.isJugend), off=G1.dqOffen.wechsel;
    const z=`<h4 class="s1-gruppe">Vereinswechsel</h4>`+(L.length?`<div class="k1-oe"><span>Eigene Spieler, die laut FuPa woanders spielen</span><small>FuPa gilt: sie werden von selbst als extern geführt</small><button class="btn sm ghost" type="button" data-g1dq="wechsel">${L.length}</button></div>
      ${off?`<p class="note small">${L.map(p=>`<span class="lnk" data-svp="${g1E(p.id)}">${g1E(p.name)}</span> (${g1E(p.fupaWechsel.nach)})`).join(', ')}</p>`:''}`
      :`<div class="k1-oe"><span>Eigene Spieler, die laut FuPa woanders spielen</span><small>✓ niemand</small></div>`);
    h=h.replace('<h4 class="s1-gruppe">Doppelte Spieler</h4>',z+'<h4 class="s1-gruppe">Doppelte Spieler</h4>'); }catch(e){ console.warn(e); }
  return h; }; }

/* ---------- Profil ---------- */
function s116Profil(id){
  const M=document.getElementById('modal'), root=M&&M.querySelector('.pf4'), p=typeof sv4P==='function'?sv4P(id):null; if(!root||!p||p.isJugend)return;
  if(s116An()){
    root.querySelectorAll('.pf4-glance .g4.big').forEach(t=>{ if(/MScore/i.test(t.textContent))t.remove(); });
    root.querySelectorAll('.pf4-sec[data-k="score"]').forEach(x=>x.remove());
    const el=root.querySelector('.pf4-eyel'); if(el&&!el.dataset.s116){ el.dataset.s116='1'; const b=el.querySelector('.mn-lnk'); el.innerHTML='<span>Die Karte zeigt die Stärke, den Pfeil für die Form und darunter Form, 24 Monate und Sicherheit.</span>'; if(b)el.appendChild(b); }
  }
  // Position: bis jemand sie bestätigt, steht der Mannschaftsteil da
  const sp=root.querySelector('.svpos');
  if(sp&&svPosOffen(p)&&!sp.dataset.s116){ sp.dataset.s116='1'; const fu=!!(typeof mn31MtFupa==='function'&&mn31MtFupa(p));
    const b=sp.querySelector('.pp b'); if(b)b.textContent=svPosTxt(p);
    const pp=sp.querySelector('.pp'); if(pp){ pp.title='Mannschaftsteil'+(fu?' laut FuPa':'')+'. Die genaue Position ist noch nicht bestätigt.'; pp.insertAdjacentHTML('afterend','<span class="pa s116-offen">genaue Position offen</span>'); }
    const ed=sp.querySelector('.svpos-ed'); if(ed)ed.textContent='Position eintragen';
    root.querySelectorAll('.pf31-mt').forEach(x=>x.remove()); }
  // Verein laut FuPa
  if(p.fupaWechsel&&!root.querySelector('.s116-wechsel')){ const h=root.querySelector('.pf4-head');
    if(h)h.insertAdjacentHTML('afterend',`<div class="s116-wechsel">${SVI('info')}<p>${svEsc(s116WechselText(p))}${p.own?' Steht er dort im Kader und bei uns nicht mehr, führt ihn die App von selbst als extern.':''}</p></div>`); }
}
{ const _om116=openModal; openModal=function(id){ const r=_om116.apply(this,arguments); try{ s116Profil(id); }catch(e){ console.warn('Profil 0.99.63',e); } return r; }; }
{ const _pb116=pf4Build; pf4Build=function(id){ const r=_pb116.apply(this,arguments); try{ s116Profil(id); }catch(e){ console.warn('Profil 0.99.63',e); } return r; }; }
// mn31Profil hängt den Mannschaftsteil nach, sobald die FuPa-Angaben geladen sind: danach noch einmal aufräumen
{ const _mp116=mn31Profil; mn31Profil=function(id){ const r=_mp116.apply(this,arguments); try{ const M=document.getElementById('modal'), sp=M&&M.querySelector('.pf4 .svpos'); if(sp){ delete sp.dataset.s116; sp.querySelectorAll('.s116-offen').forEach(x=>x.remove()); } s116Profil(id); }catch(e){} return r; }; }

// Sobald die Stärken da sind: alles einmal neu zeichnen, damit nirgends noch der alte Wert steht
{ const _vl116=v1Laden; v1Laden=async function(){ const r=await _vl116.apply(this,arguments);
  try{ if(s116An()){ if(typeof sv4Bump==='function')sv4Bump(); const M=document.getElementById('modal'), offen=M&&M.dataset.pf4&&M.querySelector('.pf4')&&M.offsetParent!==null?M.dataset.pf4:null;
      if(typeof renderAll==='function')renderAll(); if(offen)openModal(offen); } }catch(e){ console.warn('Stärke 0.99.63',e); }
  return r; }; }

/* ---------- Wissen: der MScore ist abgelöst ---------- */
(function(){ try{
  if(typeof SVM_KPI!=='undefined'){ const ms=SVM_KPI.find(x=>x.t==='MScore');
    if(ms){ ms.t='Stärke'; ms.l=['Stärke','MScore']; ms.k='Der eine Wert für die Spielstärke, von 0 bis 100.'; ms.d='53 = Stammspieler Kreisliga D, 57 = C, 61 = B, 65 = A, 73 = Kreisoberliga, 81 = Gruppenliga. Sie entsteht aus Liga und Rolle der letzten Jahre, aktuelle Leistung und Eye-Test verschieben sie um höchstens 8 Punkte. Der frühere MScore wird nicht mehr gezeigt.'; if(typeof SVM_KPI_BY!=='undefined')SVM_KPI_BY.set('Stärke',ms); }
    SVM_KPI.forEach(x=>{ ['k','d'].forEach(f=>{ if(typeof x[f]==='string'&&x!==ms)x[f]=x[f].replace(/\bim MScore\b/g,'in der früheren Rechnung').replace(/\bin den MScore\b/g,'in die frühere Rechnung').replace(/\bder MScore\b/g,'die Stärke').replace(/\bDer MScore\b/g,'Die Stärke').replace(/\bdes MScore\b/g,'der früheren Rechnung').replace(/MScore/g,'Stärke'); }); }); }
  if(typeof SV50_PRESETS!=='undefined'&&typeof SV50_INFO!=='undefined'){ Object.values(SV50_INFO).forEach(x=>{ ['w','f','h'].forEach(f=>{ if(x&&typeof x[f]==='string')x[f]=x[f].replace(/\bin den MScore\b/g,'in die Stärke').replace(/\b[Dd]er MScore\b/g,'die Stärke').replace(/MScore/g,'Stärke'); }); }); }
}catch(e){ console.warn('Wissen 0.99.63',e); } })();
// Wissen → Modell: die alten Karten zum MScore zuklappen, oben steht das Modell der Stärke
function s116Modell(){ const P=document.getElementById('panel-model'); if(!P||!s116An())return;
  [...P.querySelectorAll(':scope > .card, :scope > .m4, :scope > details')].forEach(c=>{ if(c.closest('.s116-alt')||c.classList.contains('s116-alt')||c.querySelector('.v1-mod')||c.classList.contains('v1-mod')||c.classList.contains('g1-mod'))return;
    if(!/MScore|Spielstärke|Eye-Test mal zehn|Alterskurve/.test(c.textContent))return;
    let box=P.querySelector(':scope > details.s116-alt'); if(!box){ box=document.createElement('details'); box.className='pf4-sec s116-alt'; box.innerHTML='<summary><span>Frühere Rechnung (bis November 2026), wird nicht mehr gezeigt</span></summary>'; P.appendChild(box); }
    box.appendChild(c); }); }
{ const _gt116=goTab; goTab=function(t){ const r=_gt116.apply(this,arguments); try{ if(t==='model'){ s116Modell(); setTimeout(s116Modell,400); setTimeout(s116Modell,1500); } }catch(e){} return r; }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm116css'; s.textContent="/* Beta 0.99.63 · Karte mit Stärke und Form, Position offen, Verein laut FuPa */\n.fut-ov .fut-form{font:800 calc(var(--w)*.085)/1 var(--font);margin-top:2px;}\n.fut-ov .fut-form.f-hoch{color:#15803d;} .fut-ov .fut-form.f-runter{color:#b91c1c;} .fut-ov .fut-form.f-gleich{opacity:.75;}\n.fut.club .fut-ov .fut-form.f-hoch{color:#86efac;} .fut.club .fut-ov .fut-form.f-runter{color:#fca5a5;}\n.fut-ov .fut-teil{font-size:calc(var(--w)*.058);letter-spacing:.02em;text-transform:none;}\n.fut.xs .fut-ov .fut-teil{font-size:11px;} .fut.xs .fut-ov .fut-form{font-size:11px;}\n.svpos .s116-offen{font-style:italic;}\n.s116-wechsel{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;padding:10px 12px;border-radius:12px;border:1px solid rgba(245,158,11,.5);background:rgba(245,158,11,.1);}\n.s116-wechsel svg{flex:0 0 auto;width:18px;height:18px;margin-top:1px;} .s116-wechsel p{margin:0;font-size:13.5px;line-height:1.45;}\n.fut-st.v1{grid-template-columns:repeat(3,1fr);gap:1px 4px;}\n.fut-st.v1 span{flex-direction:column;align-items:center;gap:1px;white-space:nowrap;font-size:calc(var(--w)*.05);letter-spacing:.04em;}\n.fut-st.v1 span b{font-size:calc(var(--w)*.075);line-height:1.1;letter-spacing:0;}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.66 · Training: Absage nur mit Grund, Danke bei Zusage
   Albert, 17.11.2026: „Wenn man Ja anklickt, kriegt man kurz Danke. Wenn man auf Nein klickt, geht ein Fenster auf und dann soll man
   erstmal begründen, warum man nicht kommt. Nicht zu einfach machen abzusagen.“ Der Trainer sieht die Gründe in „Wer fehlt heute“.
   Gilt für Fragen zu Training und Spiel (frage_grund_noetig), nicht für Feiern und andere Termine. Server: 187_training_absage.sql.
   Wer in der Mitteilung selbst auf Nein tippt, bekommt gleich danach die Bitte um den Grund (./#absage=<Frage>), die dieses Fenster öffnet.
   ===================================================================== */
const S117_GRUND=[['arbeit','Arbeit oder Schicht'],['krank','Krank'],['verletzt','Verletzt'],['uni','Schule oder Uni'],['urlaub','Urlaub'],['familie','Familie'],['zweite','Spiele in der Zweiten'],['privat','Privat']];

async function s117Noetig(id){
  const r=await SVB.sb.rpc('frage_grund_noetig',{p_id:id});
  if(r.error||typeof r.data!=='boolean')throw Error('Frage nicht erreichbar');
  return r.data;
}
function s117Absage(id,fertig,termin){
  const S117={grund:'',fertig:typeof fertig==='function'?fertig:null};
  const datum=/^\d{4}-\d{2}-\d{2}$/.test(termin?.d||'')?termin.d.split('-').reverse().join('.'):'';
  const zeit=/^\d{2}:\d{2}/.test(termin?.z||'')?termin.z.slice(0,5)+'\u00a0Uhr':'';
  const kontext=[termin?.t,datum,zeit].filter(Boolean).join(' · ');
  const M=svModal(`<div class="s117"><header>${kontext?'<p>'+svEsc(kontext)+'</p>':''}<h2>Warum kannst du nicht?</h2></header>
    <p class="note">Dein Trainerteam sieht deinen Grund und deine Notiz.</p>
    <div class="s117-g" role="group" aria-label="Grund">${S117_GRUND.map(([k,t])=>`<button type="button" class="chip" data-s117g="${k}" aria-pressed="false">${svEsc(t)}</button>`).join('')}</div>
    <label class="s117-l" for="s117n">Kurz dazu <small id="s117h">(freiwillig)</small></label>
    <textarea id="s117n" maxlength="200" rows="3" placeholder="Zum Beispiel Spätschicht"></textarea>
    <label class="svt-cb s117-e" id="s117e" hidden><input type="checkbox" id="s117ek"><span>Ich bin einverstanden, dass mein Trainerteam diesen Grund sieht. Er wird zum Saisonende gelöscht. Wenn du das nicht möchtest, wähle Privat.</span></label>
    <p class="s117-f" id="s117f" role="alert" hidden></p>
    <div class="btnrow"><button type="button" class="btn" id="s117ok" disabled>Absage senden</button><button type="button" class="btn ghost" id="s117ja">Ich komme doch</button></div></div>`);
  const panel=M.querySelector('.s117'),aktiv=kalAntwortAktiv(panel),ja=M.querySelector('#s117ja');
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
  if(wert==='nein'&&via!=='push'){ try{ if(await s117AbsageWenn(id))return false; }catch(e){ kToast('Absage nicht gesendet. Bitte erneut versuchen.');return false; } }
  const ok=await _fa117.apply(this,arguments);
  if(ok&&wert==='ja'&&via!=='push'){ try{ if(await s117Noetig(id))kToast('Danke, du bist dabei.'); }catch(e){} }
  // Nein direkt in der Mitteilung: Die Absage ist gespeichert, der Grund fehlt noch. Ist die App offen, gleich danach fragen.
  if(ok&&wert==='nein'&&via==='push'){ try{ if(document.visibilityState==='visible'&&await s117Noetig(id))s117Absage(id); }catch(e){} }
  return ok; }; }

// Aus der Mitteilung „Warum kannst du nicht?“: ./#absage=<Frage> (Tipp auf die Mitteilung, Adresse beim Start, Adresse im Lauf)
const S117_START=(()=>{ try{ return location.hash; }catch(e){ return ''; } })();
function s117AusAdresse(h){ const m=/^#?absage=([0-9a-f-]{36})$/i.exec(String(h||'')); if(!m)return false; const t0=Date.now();
  const los=()=>{ const g=document.getElementById('gate'); if(typeof _remoteDone!=='undefined'&&_remoteDone&&g&&g.classList.contains('done')&&typeof SVU!=='undefined'&&SVU&&SVU.id)s117Absage(m[1]); else if(Date.now()-t0<60000)setTimeout(los,400); };
  los(); return true; }
if(typeof svZiel==='function'){ const _z117=svZiel; svZiel=function(h){ if(s117AusAdresse(h))return Promise.resolve(true); return _z117.apply(this,arguments); }; }
window.addEventListener('hashchange',e=>{ let h=''; try{ h=new URL(e.newURL).hash; }catch(x){ h=location.hash; }
  if(/^#absage=/.test(h)){ try{ history.replaceState(history.state,'',location.pathname+location.search); }catch(x){} setTimeout(()=>s117AusAdresse(h),120); } });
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
  return !!SVU?.id&&!window.__svbcOut&&svTabAllowed('gegner')&&canScout();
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
      if(C.ich.id!==SVU?.id||!svTabAllowed('sptag'))return;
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
  const analyse119=sv40Analyse;
  sv40Analyse=function(box,g){
    if(!s119DarfAnalyse()||!s119SpieleRecht())return;
    return analyse119.apply(this,arguments);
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
      if(!darf){row.onclick=null;row.removeAttribute('title');row.removeAttribute('data-sv40g');return;}
      const g=games[row.dataset.sv40g];if(!g)return;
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
