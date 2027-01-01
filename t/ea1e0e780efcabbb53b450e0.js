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

(function(){ try{ const s=document.createElement('style'); s.id='svm115css'; s.textContent="/* Beta 0.99.54 · Mehr-Menü: Bereiche als Ordner */\nhtml body #moreSheet > h4[data-s115]{\n display:flex;align-items:center;justify-content:space-between;gap:14px;cursor:pointer;min-height:54px;\n margin:3px 0 0!important;padding:12px 16px;box-sizing:border-box;line-height:1.28;\n font:600 16px/1.28 InterV,system-ui!important;letter-spacing:-.018em;text-transform:none!important;\n border-radius:15px;color:#f5faf7!important;background:#222a2b!important;border:0!important;\n box-shadow:none!important;-webkit-tap-highlight-color:transparent;user-select:none;overflow-wrap:anywhere}\nhtml body #moreSheet > h4[data-s115]::before{display:none!important}\nhtml body #moreSheet > h4[data-s115]::after{content:\"\";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);color:#bfceca;flex:none;margin-right:3px}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"]{color:#15231d!important;background:#c5e1b8!important}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"]::after{transform:rotate(-135deg) translateY(-2px);color:inherit}\nhtml body #moreSheet > h4[data-s115]:focus-visible{outline:2px solid #ffb585;outline-offset:1px}\n#moreSheet > .sgrid.s115-zu{display:none!important}\nhtml body #moreSheet > h4[data-s115][aria-expanded=\"true\"] + .sgrid{margin:8px 0 15px;gap:7px}\n@media(hover:hover){html body #moreSheet > h4[data-s115][aria-expanded=\"false\"]:hover{background:#32403d!important}}\n@media(prefers-reduced-motion:no-preference){\n #moreSheet > h4[data-s115]::after{transition:transform .18s ease}\n #moreSheet > h4[data-s115][aria-expanded=\"true\"] + .sgrid{animation:s115-auf .18s ease-out}}\n@keyframes s115-auf{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}\n\n/* Wappen beim Wechsel */\n#s115Ueb{position:fixed;z-index:40;pointer-events:none;display:flex;align-items:center;justify-content:center;opacity:0;}\n#s115Ueb.an{animation:s115-ueb .34s ease-out;}\n#s115Ueb .s115-l{position:relative;width:76px;height:76px;display:flex;align-items:center;justify-content:center;}\n#s115Ueb .s115-l img{width:44px;height:44px;object-fit:contain;position:relative;}\n#s115Ueb .s115-l i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(91,155,255,.14);border-top-color:#5b9bff;border-right-color:rgba(91,155,255,.45);animation:s115-spin .7s cubic-bezier(.5,.2,.5,.8) infinite;}\n#s115Ueb .s115-l i.b{inset:9px;border-top-color:transparent;border-bottom-color:rgba(169,156,255,.6);border-left-color:rgba(169,156,255,.25);animation-duration:1s;animation-direction:reverse;}\n@keyframes s115-ueb{0%{opacity:0;}20%{opacity:.97;}62%{opacity:.97;}100%{opacity:0;}}\n@media (prefers-reduced-motion:reduce){#s115Ueb{display:none;}}\n@keyframes s115-spin{to{transform:rotate(360deg);}}\n\n/* Mobile Bereichswahl */\nhtml body #moreSheet.open{border-radius:26px 26px 0 0!important;padding-inline:clamp(12px,4vw,24px);background:#101516!important}\n#moreSheet [data-n77g=\"Übersicht\"]{--szene:url('partner/orga-taktik.webp')}\n#moreSheet [data-n77g=\"Senioren\"]{--szene:url('partner/vereinsfoto-teamkreis.webp')}\n#moreSheet [data-n77g=\"Jugend\"]{--szene:url('partner/r-netz.webp')}\n#moreSheet [data-n77g=\"Spieltag\"]{--szene:url('partner/stadion-abend.webp')}\n#moreSheet [data-n77g=\"Veranstaltungen\"]{--szene:url('partner/ressort-events.webp')}\n#moreSheet [data-n77g=\"Partner\"]{--szene:url('partner/ressort-verbund.webp')}\n#moreSheet [data-n77g=\"Verein\"]{--szene:url('partner/stadion-original-clubhaus-panorama.jpg')}\n#moreSheet [data-n77g^=\"Kommunikation\"]{--szene:url('partner/ressort-studio.webp')}\n#moreSheet [data-n77g=\"Verwaltung\"]{--szene:url('partner/ressort-aufgaben.webp')}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]{\n min-height:clamp(64px,17vw,80px);margin:0 0 8px!important;padding:12px 16px 12px 18px;\n border-radius:17px;font:660 clamp(16px,4.4vw,20px)/1.16 InterV,system-ui!important;letter-spacing:-.03em;\n color:#f8faf8!important;-webkit-text-fill-color:#f8faf8!important;\n background:linear-gradient(90deg,#1d2729 3%,#1d2729fa 33%,#121b1f91 68%,#07101391),var(--szene,none) right 50%/73% auto no-repeat #1d2729!important;\n text-shadow:0 1px 5px #081011;text-wrap:balance;overflow-wrap:anywhere;padding-right:44px;position:relative\n}\nhtml body #moreSheet.open>h4[data-s115]::after{color:#f4faf6;position:absolute;right:20px;top:calc(50% - 5px)}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded=true]{box-shadow:inset 4px 0 #c6e4b7!important}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){display:grid;grid-template-columns:1fr;gap:0;margin:0 0 14px;padding:0 8px;background:#1a2224;border-radius:16px}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]{\n grid-column:1/-1;min-height:52px;font:560 16px/1.26 InterV,system-ui!important;justify-content:flex-start;\n border-radius:12px!important;background:transparent!important;gap:14px;padding:12px;letter-spacing:-.018em\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet].active{background:#30423c!important}\n@media(prefers-reduced-motion:no-preference){#moreSheet.open>h4[data-s115]::after{transition:transform .2s ease}}\n\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]:is([data-n77g=\"Senioren\"],[data-n77g=\"Verein\"],[data-n77g=\"Partner\"]){\n background:linear-gradient(90deg,#182324 5%,#182324f5 31%,#0c1e22bd 56%,#06141650 83%,#091718a8 100%),var(--sv-foto-ton),var(--szene) right 42%/75% auto no-repeat #162321!important;\n background-blend-mode:normal,soft-light,normal!important\n}\n\nhtml body #moreSheet.open>h4[data-s115][aria-expanded]::after{\n display:grid;place-items:center;flex:none;margin:0 1px 0 8px;\n filter:drop-shadow(0 1px 3px #081616)\n}\nhtml body #moreSheet.open>h4[data-s115][aria-expanded=true]{\n background:linear-gradient(90deg,#243b31 8%,#20352ef5 35%,#10232196 73%,#081815a6),var(--sv-foto-ton),var(--szene) right 42%/75% auto no-repeat #162321!important;\n background-blend-mode:normal,soft-light,normal!important\n}\n\nhtml body #moreSheet.open>h4[data-s115]:focus-visible{outline:2px solid #c6e4b7!important;outline-offset:2px}\nhtml body #moreSheet.open>h4[data-s115]:active{filter:brightness(1.15)}\n@media(prefers-reduced-motion:no-preference){\n html body #moreSheet.open>h4[data-s115]::after{transition:transform .18s ease-out}\n html body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){animation:ordnerAuf .18s ease-out}\n @keyframes ordnerAuf{from{opacity:.55;transform:translateY(-5px)}to{opacity:1;transform:none}}\n}\n\n/* Gleiche Ziele behalten in Mehr und auf der Fachseite dasselbe Motiv. */\n :is(#moreSheet [data-sheet=studio],[data-werk=studio]){--weg:url('partner/r-highlights.webp')}\n:is([data-sheet=bildarchiv],[data-werk=bildarchiv]){--weg:url('partner/ressort-studio.webp')}\n:is([data-sheet=merch],[data-werk=merch]){--weg:url('partner/k-trikot-hinten.webp')}\n:is([data-sheet=export],[data-werk=export]){--weg:url('partner/ressort-plan.webp')}\n[data-sheet=textwart]{--weg:url('partner/textwart-presse.webp')}\n#moreSheet [data-sheet=plakat]{--weg:url('partner/stadion-abend.webp')}\n[data-sheet=home]{--weg:url('partner/heim-morgen.webp')}\n[data-sheet=mann1]{--weg:url('partner/vereinsfoto-teamkreis.webp')}\n[data-sheet=mann2]{--weg:url('partner/vereinsfoto-zweikampf.webp')}\n[data-sheet=somainakt]{--weg:url('partner/r-trainer.webp')}\n[data-sheet=ejugend]{--weg:url('partner/jugend.webp')}\n[data-sheet=gegner]{--weg:url('partner/r-tor.webp')}\n[data-sheet=totw]{--weg:url('partner/k-spind.webp')}\n[data-sheet=helfer]{--weg:url('partner/zeltlager.webp')}\n[data-sheet=foerderung]{--weg:url('partner/ressort-vertrag.webp')}\n[data-sheet=play]{--weg:url('partner/r-matchball.webp')}\n[data-sheet=admin]{--weg:url('partner/ressort-aufgaben.webp')}\n[data-sheet=pruefung]{--weg:url('partner/ressort-vertrag.webp')}\n[data-sheet=vorstand]{--weg:url('partner/r-wimpel-stoff.webp')}\n[data-sheet=finanzen]{--weg:url('partner/ressort-konto.webp')}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid:not(.s115-zu){gap:9px;padding:0;background:transparent}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]{\n box-sizing:border-box;width:100%;min-width:0;min-height:84px;gap:8px;\n background:var(--org-fade),var(--weg,url('partner/heim-nebel.webp')) 70% 48%/cover #162120!important;\n color:#f8fbfa!important;-webkit-text-fill-color:currentColor!important;padding:14px 16px!important;\n font:680 17px/1.16 InterV,system-ui!important;text-align:left;overflow-wrap:anywhere;letter-spacing:-.02em;\n text-shadow:0 1px 5px #030808;border-radius:16px!important\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet].active{box-shadow:inset 4px 0 #c6e4b7!important}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet][data-zweck]:not([hidden]){\n flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;min-height:100px\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-zweck]>svg{display:none}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-zweck]::after{\n content:attr(data-zweck);display:block;text-align:left;width:auto;height:auto;position:static;\n font:500 14px/1.35 InterV,system-ui;letter-spacing:0;color:#e3ebe9;white-space:normal;text-wrap:pretty\n}\nhtml body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]:focus-visible{outline:2px solid #d5fbc3;outline-offset:-3px}\n.orgTitel[data-werk]{\n display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:5px;\n background:var(--org-fade),var(--weg) 68% 48%/cover #152120!important;\n min-height:var(--org-h);margin:0 0 16px;border-radius:var(--org-r);box-sizing:border-box;\n width:100%;padding:16px var(--org-pad);color:white;overflow-wrap:anywhere\n}\n.orgTitel[data-werk] small{font:650 13px/1.3 InterV,system-ui;letter-spacing:.03em;color:#c6e4b7}\n.orgTitel[data-werk] h2{color:white;margin:0;font:740 clamp(23px,6.2vw,32px)/1.1 InterV,system-ui;letter-spacing:-.035em}\n.orgTitel[data-werk] p{color:#e3ebe9;margin:6px 0 0;max-width:48ch;font:500 15px/1.4 InterV,system-ui}\n:is(.ba-kopf,.mer-kopf) .ba-sichten{display:flex;flex-wrap:wrap;gap:6px;max-width:100%;box-sizing:border-box}\n:is(.ba-kopf,.mer-kopf) .ba-sichten button[role=tab]{min-height:44px;white-space:normal;overflow-wrap:anywhere;flex:1 1 auto}\n@media(prefers-reduced-motion:no-preference){\n html body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet],\n #panel-home[data-bereich=orga] #svHello .hzRessorts button,\n #panel-home[data-bereich=orga] #svHeute button.ht-z[data-ht]{transition:filter .16s ease,transform .16s ease}\n html body #moreSheet.open>h4[data-s115]+.sgrid button[data-sheet]:active,\n #panel-home[data-bereich=orga] #svHello .hzRessorts button:active,\n #panel-home[data-bereich=orga] #svHeute button.ht-z[data-ht]:active{filter:brightness(1.13);transform:scale(.987)}\n}\n\n/* Gemeinsame Bildköpfe in den Fachdialogen. Die Fläche bleibt auch ohne Bild lesbar. */\n[data-orga-foto=events]{--motiv:url('partner/ressort-events.webp')}\n[data-orga-foto=plan]{--motiv:url('partner/ressort-plan.webp')}\n[data-orga-foto=geburtstag]{--motiv:url('partner/orga-geburtstag.webp')}\n[data-orga-foto=team]{--motiv:url('partner/vereinsfoto-teamkreis.webp')}\n[data-orga-foto=aufgaben]{--motiv:url('partner/ressort-aufgaben.webp')}\n[data-orga-foto=vertrag]{--motiv:url('partner/ressort-vertrag.webp')}\n[data-orga-foto=verbund]{--motiv:url('partner/ressort-verbund.webp')}\n[data-orga-foto=konto]{--motiv:url('partner/ressort-konto.webp')}\n[data-orga-foto=bande]{--motiv:url('partner/r-bande.webp')}\n[data-orga-foto=presse]{--motiv:url('partner/textwart-presse.webp')}\n[data-orga-foto=studio]{--motiv:url('partner/ressort-studio.webp')}\nhtml body #modal .mhead[data-orga-foto]{\n display:flex;align-items:center;gap:12px;width:100%;min-height:112px;box-sizing:border-box;\n padding:20px 54px 20px 18px;margin:0 0 18px;border-radius:18px;color:#f8fbfa;\n background:linear-gradient(95deg,#091414fa 0%,#091414db 44%,#0914148f 86%,#09141463),var(--motiv) center 48%/cover #172222!important;\n overflow-wrap:anywhere;text-wrap:pretty\n}\n#modal .mhead[data-orga-foto]>div{min-width:0}\n#modal .mhead[data-orga-foto] h2{color:#fff!important;font:730 clamp(21px,5vw,29px)/1.12 InterV,system-ui;letter-spacing:-.03em;margin:0;text-wrap:balance}\n#modal .mhead[data-orga-foto] .msub{font:500 14px/1.4 InterV,system-ui;color:#edf4f1!important;margin-top:6px}\n#modal .mhead[data-orga-foto] small{display:block;color:#ceebc5;font:640 13px/1.4 InterV,system-ui;margin-bottom:6px}\n#modal:has(.mhead[data-orga-foto]) .close{min-width:44px;min-height:44px;background:#152120ed!important;color:white!important;border-radius:50%}\n#modal .s83-zeit{display:grid;gap:4px;overflow-wrap:anywhere;font-size:16px;line-height:1.4;font-variant-numeric:tabular-nums}\n#modal .s83-zeit span{color:#cedbd6}\n#modal .s83-stand h3{margin:20px 0 8px;font:640 15px/1.4 InterV,system-ui}\n#modal .s83-stand .s83-zk{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0 0 16px}\n#modal .s83-stand .s83-zk>div{border:0;background:#222e2d;border-radius:14px;padding:12px 4px;display:grid;gap:3px}\n#modal .s83-stand b{font:680 26px/1.1 InterV,system-ui;font-variant-numeric:tabular-nums;color:#f5faf8}\n#modal .s83-stand b.ok{color:#bde8ae}\n#modal .s83-stand b.bad{color:#ffb6ac}\n#modal .s83-stand b.mid{color:#ffd490}\n#modal .s83-stand span{font-size:14px;color:#d4dfdb}\n#modal .s83-zeit~.sbact button{min-height:46px;white-space:normal}\n#panel-studio .st-lk{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}\n#panel-studio .st-such input{width:100%;min-width:0;box-sizing:border-box;font-size:16px;min-height:48px;padding:12px 15px;border:0;border-radius:14px;background:#222d2c;color:white}\n.st-werkzeuge,.st-werkzeuge details>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.st-werkzeuge details{grid-column:1/-1}\n.st-werkzeuge summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;line-height:1.4;padding:10px 4px;color:#d4dfda;min-height:44px;box-sizing:border-box;list-style:none;font:600 14px/1.4 system-ui,sans-serif}\n.st-werkzeuge summary::-webkit-details-marker{display:none}\n.st-werkzeuge summary::after{content:'';flex:none;width:8px;height:8px;margin-right:6px;border:solid #c5e1b8;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px)}\n.st-werkzeuge details[open] summary::after{transform:rotate(225deg) translate(-2px,-2px)}\n@media(prefers-reduced-motion:no-preference){.st-werkzeuge summary::after{transition:transform .16s ease}}\n#panel-studio .st-werkzeuge button{min-height:48px;width:100%;padding:10px 6px;font-size:15px;white-space:normal;overflow-wrap:anywhere;border-radius:14px}\n@media(max-width:365px){#panel-studio .st-werkzeuge button svg{display:none}.st-werkzeuge details>div{grid-template-columns:1fr}}\n@media(min-width:760px){.st-werkzeuge details>div{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(prefers-reduced-motion:no-preference){.st-werkzeuge button,#modal .s83-zeit~.sbact button{transition:transform .14s ease,filter .14s ease}\n .st-werkzeuge button:active,#modal .s83-zeit~.sbact button:active{transform:scale(.98);filter:brightness(1.12)}}\n\n#modal .s83-stand{container-type:inline-size}\n@container (min-width:420px){#modal .s83-stand .s83-zk{grid-template-columns:repeat(4,minmax(0,1fr))}}\n\nhtml body #modal:has(>.s83-zeit){background:#151c1c!important;color:#f6faf8}\nhtml body #modal .s83-zeit~.sbact{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 0;padding:0;background:transparent!important;position:static;box-shadow:none}\n#modal .s83-zeit~.sbact :is(#s83Zu,#s83Sh,#s83Start,.note){grid-column:1/-1}\nhtml body #modal .s83-zeit~.sbact button,html body #panel-studio .st-werkzeuge .btn{\n width:100%!important;max-width:none;min-width:0;justify-content:center;border:0!important;\n background:#25312f!important;color:#edf5f2!important;box-shadow:none\n}\nhtml body #modal .s83-zeit~.sbact :is(#s83Zu,#s83Start),html body #panel-studio .st-werkzeuge .btn[data-stneu=deck]{\n background:#c5e5b9!important;color:#14251e!important;-webkit-text-fill-color:#14251e!important\n}\nhtml body #modal .s83-zeit~.sbact #s83Del{color:#ffbcb4!important;background:transparent!important}\n#panel-studio .st-werkzeuge .st-imp{display:grid;min-width:0;width:100%}\n#panel-studio .st-such input::placeholder{color:#bacbc6;opacity:1}\n#panel-studio .st-werkzeuge :focus-visible{outline:2px solid #c5e5b9;outline-offset:2px}\n\n[data-orga-foto=halle]{--motiv:url('partner/termin-halle.webp')}\n[data-orga-foto=spiel]{--motiv:url('partner/r-matchball.webp')}\n[data-orga-foto=kraft]{--motiv:url('partner/k-spind.webp')}\n[data-orga-foto=lauf]{--motiv:url('partner/laufkurve.webp')}\n[data-orga-foto=winter]{--motiv:url('partner/heim-schneenacht.webp')}\n#modal .mhead[data-orga-foto] .s83-art{display:flex;align-items:center;gap:7px;flex-wrap:wrap}\n.s83-uebersicht .s81-d svg{width:22px;height:22px;margin-bottom:5px;color:#c5e1b8}\n.s83-uebersicht [data-s83bild=halle] .s81-d svg{color:#ffbd80}\n.s83-uebersicht .s81-t{overflow-wrap:anywhere}\n.s83-uebersicht .s81-t small,.s83-uebersicht .s81-d small{color:#c6d4d0}\n\n/* Termine: stabile Zeilen und getrennte Bestätigung */\nhtml body #modal .s83-zeit~.sbact[hidden],#modal .s83-confirm[hidden]{display:none!important}\n#modal:has(>.s83-zeit) :is(.mhead h2,.s83-info,.s83-confirm){overflow-wrap:anywhere;min-width:0}\n#modal .mhead[data-orga-foto] .s83-art{flex-wrap:nowrap;line-height:1.35}\n#modal .s83-art svg{flex:none}\n#modal .s83-confirm{margin-top:14px;padding-top:14px;border-top:1px solid #40504a;color:#f8faf9}\n#modal .s83-confirm p{margin:5px 0 12px;color:#d4dfdc;font-size:15px;line-height:1.45}\n#modal .s83-confirm [role=alert]:empty{display:none}\n#modal .s83-confirm>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n#modal .s83-confirm button{min-height:48px;min-width:0;white-space:normal;padding:10px 6px;line-height:1.25}\nhtml body #modal #s83Remove{background:#562c30!important;color:#ffe1dc!important}\nhtml body #modal #s83Cancel{background:#34463f!important;color:#eefbf5!important}\n#modal .s83-confirm button:focus-visible{outline:2px solid #cceabd;outline-offset:2px}\n\n/* Verwaltung und Datenprüfung: kompakte Wege über den vorhandenen Fachkarten. */\n#panel-admin .adm-blick.orga-blick{\n background:linear-gradient(95deg,#131e1df7 5%,#131e1db5 55%,#131e1d3d),url('partner/ressort-aufgaben.webp') center 46%/cover #1b2221;\n min-height:150px;gap:4px\n}\n#panel-pruefung .orgTitel[data-werk=pruefung]{--weg:url('partner/ressort-vertrag.webp');min-height:145px}\n#panel-admin .adm-blick.orga-blick p,#panel-pruefung .orgTitel[data-werk=pruefung] h2{font:800 clamp(30px,5vw,40px)/1.08 Heim,system-ui;letter-spacing:0}\n#panel-pruefung .s115-pruefwege{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}\n#panel-pruefung .s115-pruefwege:empty{display:none}\n#panel-pruefung .s115-pruefwege button,#panel-admin .adm-blick .adm-wege button,#panel-pruefung .dp .dp-seg button{\n min-height:44px!important;height:auto;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box;\n border:0;border-radius:13px;font:650 14px/1.3 InterV,system-ui;padding:9px 12px;color:#f1f5ef;background:#34453e;cursor:pointer\n}\n#panel-pruefung .dp .dp-seg{\n display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:7px;overflow:visible;\n background:transparent;padding:0;scroll-margin-top:90px\n}\n#panel-pruefung .dp .dp-seg button.on,#panel-pruefung .s115-pruefwege button:first-child{color:#17241e!important;background:#c7dfbb!important}\n#panel-pruefung .dp .dp-seg button.on em{color:inherit}\n#panel-pruefung .dp :is(.dp-pp,.dp-vv){grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}\n#panel-pruefung .dp :is(.dp-p,.card,.dp-pn),#panel-admin :is(.rolegrid,.rolecard,.urow){min-width:0;overflow-wrap:anywhere}\n#panel-pruefung .dp .dp-p.on{border-color:#bbd9b4}\n#panel-pruefung .dp .dp-p.on em{color:#bbd9b4}\n#panel-pruefung .dp .btnrow{flex-wrap:wrap;gap:8px}\n#panel-pruefung .dp :is(button,summary),#panel-admin :is(.urow,.invite) button{min-height:44px!important;white-space:normal}\n#panel-pruefung .dp button[data-dgo].sure{background:#ffbf91!important;color:#17241e!important}\n#panel-pruefung :is(button,summary,input):focus-visible,#panel-admin .rolegrid:focus-visible{outline:2px solid #ffbe87;outline-offset:2px}\n#panel-admin :is(.rolegrid,#admStatus){scroll-margin-top:90px}\n#panel-admin .adm-blick .adm-wege{gap:7px}\n#panel-admin :is(.invite,.urow,.adm-filter) :is(input:not([type=checkbox]),select){min-width:0;max-width:100%;box-sizing:border-box}\n@media(max-width:600px){\n #panel-admin .adm-blick .adm-wege,#panel-pruefung .dp .dp-seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}\n #panel-admin .adm-blick .adm-wege button:last-child:nth-child(odd),#panel-pruefung .dp .dp-seg button:last-child:nth-child(odd){grid-column:1/-1}\n #panel-admin .adm-blick .adm-wege button,#panel-pruefung .dp .dp-seg button{padding-inline:6px}\n #panel-admin .rolegrid{grid-template-columns:minmax(0,1fr)}\n #panel-admin .urow .nm :is(b,span){white-space:normal;overflow-wrap:anywhere}\n #panel-pruefung .dp .btnrow button{flex:1 1 155px;max-width:100%;height:auto}\n}\n#panel-admin>a[data-spielerstart].btn{\n display:flex;align-items:center;justify-content:center;min-height:44px;margin:0 0 14px;\n background:#34453e!important;color:#f1f5ef!important;border:0;border-radius:14px\n}\n#panel-pruefung .dp .card{background:#202829!important;color:#f1f5ef!important;border:0!important;box-shadow:none!important;border-radius:18px}\n#panel-pruefung .dp :is(.dp-intro,.dp-dh,.dp-pn small){color:#bed0c4;font-size:14px;line-height:1.45}\n#panel-pruefung .dp .btnrow button:not(.sure){background:#34453e!important;color:#f1f5ef!important;border:0}\n#panel-pruefung .dp .dp-p{background:#26312e;min-height:44px}\n#panel-pruefung .dp .dp-p input{accent-color:#bbd9b4}\n#panel-pruefung .dp .dp-p.on{background:#2e3b37}\n#panel-pruefung .dp .dp-seg button{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}\n\n#panel-admin .adm-blick .adm-wege{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) 44px;max-width:400px;position:relative;align-items:start}\n#panel-admin .adm-mehr summary{display:grid;place-items:center;min-height:44px;background:#34453e;color:#f1f5ef;border-radius:13px;cursor:pointer;list-style:none}\n#panel-admin .adm-mehr summary::-webkit-details-marker{display:none}\n#panel-admin .adm-mehr[open] summary{color:#14211e;background:#c5e1b8}\n#panel-admin .adm-mehr>div{display:grid;gap:5px;margin-top:8px}\n#panel-admin .adm-mehr[open]>div{margin-left:calc(44px - min(400px, 100cqi))}\n#panel-admin .adm-blick .adm-wege{container-type:inline-size}\n#panel-admin .adm-blick .adm-wege .adm-mehr button{background:#263531!important;color:#f1f5ef!important;text-align:left;padding-inline:14px}\n\n@media(max-width:850px){\n #panel-admin .urow{grid-template-columns:34px minmax(0,1fr);gap:10px;padding:12px}\n #panel-admin .urow .nm,#panel-admin .urow .st{grid-column:2/-1;min-width:0;overflow-wrap:anywhere}\n #panel-admin .urow .nm span{word-break:normal;overflow-wrap:anywhere}\n #panel-admin .urow :is(select,.rolechip,.acts){grid-column:1/-1;max-width:100%;min-width:0}\n #panel-admin .urow .acts{justify-self:stretch;justify-content:flex-end}\n #panel-admin .urow .acts:empty{display:none}\n}\n\n#panel-admin.panel>a.btn[data-spielerstart],#panel-admin.panel .urow .acts button[data-spzugang]{\n background:#34453e!important;color:#f1f5ef!important;border:0!important;box-shadow:none!important\n}\n#panel-admin.panel>a.btn[data-spielerstart]{width:100%;box-sizing:border-box;gap:8px}\n"; document.head.appendChild(s); }catch(e){} })();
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
  panel.dataset.frage=id;panel.dataset.konto=typeof SVU==='undefined'?'':SVU?.id||'';
