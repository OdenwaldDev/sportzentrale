      if(!aktuell()||!auswahlOffen())return;
      if(!rechtePassend()){kToast('Vereinsrechte konnten nicht geladen werden. Bitte erneut tippen.');return;}
    }
    if(!ssDarf()){kToast('Für Spieleranfragen fehlt die Berechtigung.');return;}
    const ziel=M.every(m=>m.data.spielerstart===M[0].data.spielerstart)?M[0].data.spielerstart:null;
    if(ziel!=null&&!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ziel)){
      kToast('Diese Spieleranfrage ist nicht verfügbar.');return;
    }
    // Der Seitenwechsel kann die Lesebestätigung abbrechen. Kurz abwarten,
    // aber die bereits geladene Anfrage bei einem Netzstillstand erreichbar halten.
    let timer;
    try{
      await Promise.race([gelesen(),new Promise(resolve=>{timer=setTimeout(resolve,350)})]);
    }finally{if(timer!=null)clearTimeout(timer)}
    if(aktuell()&&auswahlOffen()&&rechtePassend()&&ssDarf())ssOeffnen(ziel);
    return;
  }
  const anfrage=M[0].data?.anfrage;
  if(M.every(m=>m.data?.typ==='zugang'&&m.data.anfrage===anfrage)){
    if(!canManage()){kToast('Für Zugangsanfragen fehlt die Berechtigung.');return;}
    if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(anfrage)){kToast('Diese Anfrage ist nicht verfügbar.');return;}
    if(await zgKorb(anfrage,undefined,false,aktuell,auswahlOffen)&&aktuell())void gelesen();
    return;
  }
  if(M.every(m=>m.data?.typ==='jugendfreigabe')){
    const teamBereit=()=>SVR.loaded===true&&!SVR.inaktiv&&SVR.konto==='svbc-rechte-'+owner;
    if(!teamBereit())await rechteNachladen();
    if(!aktuell()||!auswahlOffen())return;
    if(!teamBereit()){kToast('Teamrechte konnten nicht geladen werden. Bitte erneut tippen.');return;}
    if(!svDarf('team:b')||!svrTeams().some(t=>t.id==='b')){kToast('Für diese Mannschaft fehlt die Freigabe.');return;}
    if(typeof jkDirekt696==='function'){const ziel=M.every(m=>m.data.anfrage===anfrage)?anfrage:null;
      if(ziel!=null&&!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ziel)){kToast('Diese Anfrage ist nicht verfügbar.');return;}
      gelesen.meldungen=JSON.stringify(M.map(m=>m.id).sort());
      const ticket=SVZ.ticket;
      const opening=jkDirekt696(gelesen,ziel);
      if(ticket?.ziel==='meldung='+ids.join(',')){
        const dlg=document.querySelector('dialog.jk-direkt696[open]');
        if(dlg?.jkOwner===owner)ticket.jugend=dlg;
      }
      await opening;return;}
    kToast('Anfrage kann gerade nicht geöffnet werden. Bitte aktualisieren.');
    return;
  }
  const frage=M.length===1&&!svzAnfrage(M[0])&&M[0].data?.frage;
  if(frage&&/^[a-f0-9-]{36}$/i.test(frage)&&typeof FR!=='undefined'){
    if(await svZiel('frage='+frage,'meldung')&&aktuell())void gelesen();
    return;
  }
  const pos=new Map(ids.map((x,i)=>[x,i])); M.sort((a,b)=>(pos.get(a.id)??99)-(pos.get(b.id)??99));
  const teile=[]; for(const m of M){ const [ic,lab]=m.data?.spielhinweis?['','Spielabstimmung']:(SVZ_ART[m.art]||['🔔','Meldung']); const x=await svzInhalt(m);
    teile.push(`<section class="svz-m" data-svzm="${m.id}"><div class="svz-kopf"><span class="svz-ic">${ic}</span><div><b>${svEsc(m.titel)}</b><small>${svEsc(lab)} · ${svzZeit(m.created_at)}</small></div></div>
      ${m.text&&!x.ohneText?`<p class="svz-text">${svEsc(m.text)}</p>`:''}${m.data?.typ==='spielerfoto'?'<div data-svzfoto><div class="hz-photo"><button type="button" class="btn" data-foto-direkt>Profilbild hinzufügen</button></div><div role="status"></div></div>':x.h}${x.knopf?`<div class="btnrow">${x.knopf}</div>`:''}</section>`); }
  if(!aktuell())return;
  SVZ.offenKonto=owner;
  SVZ.offen=ids.join(',');
  svModal(`<div class="svz svz-post"><h2>${M.length>1?M.length+' Nachrichten':'Deine Nachricht'}</h2>
    ${teile.join('')}</div>`);
  const W=document.querySelector('#modal .svz'); if(W){
    const bereit=()=>W.isConnected&&aktuell();
    const spaeter=(aktion,darf=()=>true)=>{
      if(!bereit()||!darf())return;
      closeOverlay();
      setTimeout(()=>{if(aktuell()&&darf())aktion()},60);
    };
    W.querySelectorAll('[data-svz-anfrage]').forEach(b=>b.onclick=async()=>{
      const id=b.closest('[data-svzm]')?.dataset.svzm;
      const row=M.find(m=>String(m.id)===id&&svzAnfrage(m));
      const offen=()=>W.isConnected&&(!W.closest||!!W.closest('#overlay.open'));
      if(!row||!sameUser()||b.disabled||!offen())return;
      b.disabled=true;
      try{await svMeldungZeigen([row.id],{},offen);}
      finally{if(W.isConnected)b.disabled=false;}
    });
    W.querySelectorAll('[data-fb-direkt]').forEach(b=>b.onclick=()=>{
      if(!bereit())return;
      if(svDarf('finanzen')!==true){b.textContent='Finanzzugriff prüfen';return}
      closeOverlay();fbOeffnen(true);
    });
    W.querySelectorAll('[data-svzfoto]').forEach(slot=>{
      const btn=slot.querySelector('[data-foto-direkt]'),status=slot.querySelector('[role=status]'),uid=SVU?.id;
      btn.onclick=async()=>{
        if(!uid||uid!==SVU?.id||SVU.jugend_spieler||!slot.isConnected)return;
        if(typeof hzFoto!=='function'){if(typeof svAccount==='function')svAccount();return}
        btn.disabled=true;status.textContent='Foto wird geladen …';
        const host=document.createElement('div');slot.append(host);
        let timer;
        try{
          await Promise.race([hzFoto(host,uid,true),new Promise((_,reject)=>{timer=setTimeout(reject,9000)})]);
          if(!slot.isConnected||uid!==SVU?.id)return;
          const add=host.querySelector('.hz-photo>button');
          if(host.querySelector('img')){status.textContent='Dein Profilbild ist schon gespeichert.';btn.remove();return}
          if(!add)throw Error();
          add.classList.add('btn');add.type='button';add.textContent='Profilbild hinzufügen';
          add.click();
          if(!host.querySelector('dialog[open]'))throw Error();
          btn.remove();status.textContent='';
        }catch{
          host.remove();btn.disabled=false;btn.textContent='Erneut versuchen';
          status.textContent='Foto konnte nicht geladen werden. Du findest den Upload auch unter Mein Konto.';
        }finally{clearTimeout(timer)}
      };
    });
    W.querySelectorAll('[data-svp],[data-svzp]').forEach(x=>x.onclick=e=>{ e.stopPropagation(); const id=x.dataset.svp||x.dataset.svzp; spaeter(()=>openModal(id)); });
    W.querySelectorAll('[data-svzgo]').forEach(b=>b.onclick=()=>{ const t=b.dataset.svzgo;
      if(!bereit())return;
      if(!svTabAllowed(t)){b.disabled=true;kToast('Kein Zugriff auf diesen Bereich.');return}
      closeOverlay(); if(t==='kandidaten'&&typeof svMyCands==='function'&&svMyCands().length)kandFP='__me'; goTab(t); });
    W.querySelectorAll('[data-svzspiel]').forEach(b=>b.onclick=async()=>{
      const offen=()=>bereit() && W.contains(b) && W.closest('#overlay.open');
      if(!offen()) return;
      b.disabled=true;
      try{
        const id=b.dataset.svzspiel, {data,error}=await SVB.sb.rpc('mein_spielhinweis',{p_poll:id,p_an:null});
        if(!offen()) return;
        if(error) return kToast('Die Spielabstimmung konnte nicht geladen werden.');
        if(data!==true) return kToast('Dieser Spielhinweis ist nicht mehr aktiv.');
        if(!svTabAllowed('kabine')||!canTraining()||!svrSubOk('kabine:abst'))return kToast('Kein Zugriff auf die Spielabstimmung.');
        const team=b.dataset.team;
        closeOverlay(); mnCtxSet(team,false); sv4Go('kabine:abst');
        await kbAbstimmungOeffnen(id,team,'spiel',()=>canTraining() && svrSubOk('kabine:abst'));
      }catch(e){ if(offen()) kToast('Die Spielabstimmung konnte nicht geladen werden.'); }
      finally{ b.disabled=false; }
    });
    W.querySelectorAll('[data-svzjob]').forEach(b=>b.onclick=()=>{ spaeter(()=>sc2JobView(b.dataset.svzjob),()=>canScout()); });
    W.querySelectorAll('[data-svzq]').forEach(b=>b.onclick=()=>{ spaeter(()=>svqDetail(),()=>canScout()); });
    W.querySelectorAll('[data-star]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(!bereit())return; const p=trP(b.dataset.star); if(!p)return; const on=!p.star; crmSet(p.id,{f:on?1:undefined}); try{crmApply();}catch(x){} b.classList.toggle('on',on); if(typeof kToast==='function')kToast(on?'⭐ '+p.name+' auf der Merkliste':'Von der Merkliste genommen'); });
  }
  const neu=M.filter(m=>!svzAnfrage(m)&&!m.gelesen_at).map(m=>m.id);
  if(neu.length&&sameUser()){ try{ const res=await SVB.sb.rpc('meldungen_gelesen',{p_ids:neu});if(res?.error||!sameUser())return;window.dispatchEvent(Object.assign(new Event('sv-news-read'),{owner,readIds:neu})); }catch(e){return}
    try{ if(typeof SC2!=='undefined'&&SC2.meld)SC2.meld.forEach(m=>{ if(neu.includes(m.id))m.gelesen_at=new Date().toISOString(); }); if(typeof sc2After==='function')sc2After(); }catch(e){} try{ svBadges(); }catch(e){} } }

// Anschluss: Service Worker schickt das Ziel an die offene App; beim Start und beim Zurückkehren Merkzettel abholen
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{ const t=e.data&&e.data.svbcZiel; if(typeof t==='string'&&/^(?:appwechsel$|lifestyle$|(?:meldung|frage)=)/.test(t)){ svzMerkzettel(t); svZiel(t,'sw'); } });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible')setTimeout(svzPruefen,150); });
// Ziel per Adresse, während die App offen ist (z. B. Link): vor der Zurück-Logik abfangen, damit sie nicht als „Zurück“ zählt
window.addEventListener('popstate',e=>{ if(e.state)return; const h=location.hash;   // nur fremde Adresswechsel, nicht die eigenen Verlaufseinträge
  if(/^#(?:appwechsel$|lifestyle$|(?:meldung|frage)=)/.test(h)){ if(typeof SVH!=='undefined'&&SVH.ready)SVH.ignore++; svzPruefen(); }
  else if(/^#[a-z]+$/.test(h)&&document.getElementById('panel-'+h.slice(1))){ if(typeof SVH!=='undefined'&&SVH.ready)SVH.ignore++; svZiel(h.slice(1),'adresse'); } });
window.addEventListener('hashchange',e=>{
  let h;
  try{ h=new URL(e.newURL).hash; }catch{ return; }
  // popstate kann das Ziel bereits verbraucht haben oder ein neuer Tipp hat Vorrang.
  if(h===location.hash&&/^#(?:appwechsel$|lifestyle$|(?:meldung|frage)=)/.test(h))void svzPruefen();
});
setTimeout(svzPruefen,50);

/* =====================================================================
   Sportzentrale Beta 0.22 · Mannschaft und Spielerprofil (Änderungswünsche aus dem Trainerteam)
   Teil A: Erklärungen zu Spalten und Kennzahlen, Tab „Kennzahlen“, Suchfelder, Fotos in der Spielerliste,
           „2. POS“, Saison-Album raus aus Spiele, Verletzung mit vier Angaben, Massenpflege-Reihenfolge ohne „Schwacher Fuß“,
           Spielerprofil ohne Umdrehen, ohne Hinweisblöcke, ohne „Gespräch“ und ohne „Ins Blickfeld“ bei eigenen Spielern
   ===================================================================== */

/* ---------- 1.1 Kennzahlen und Spalten: eine zentrale Beschreibung ---------- */
// g = Bereich, l = Spaltenköpfe, unter denen die Kennzahl in Tabellen steht, k = kurz (beim Überfahren), d = ausführlich (Tab „Kennzahlen“)
const SVM_KPI=[
  {g:'Spielerübersicht',l:['Spieler'],t:'Spieler',k:'Name des Spielers. Antippen öffnet das Profil.',d:'Alle internen Spieler: 1. und 2. Mannschaft, A-Jugend und „Keine Mannschaft, aber Pass“. Die Zahl am Namen zeigt, wie viele Angaben noch fehlen.'},
  {g:'Spielerübersicht',l:['Pos'],t:'Position',k:'Hauptposition des Spielers.',d:'Die Position, auf der er am häufigsten spielt. Gepflegt in der Massenpflege unter „Position“. Daraus ergibt sich auch der Mannschaftsteil.'},
  {g:'Spielerübersicht',l:['2. POS'],t:'2. Position',k:'Weitere Positionen, die er spielen kann.',d:'Nebenpositionen, auf denen er schon gespielt hat oder die er sicher kann. Hilft bei Ausfällen und in der Aufstellung.'},
  {g:'Spielerübersicht',l:['Mannschaftsteil','Teil'],t:'Mannschaftsteil',k:'Torwart, Abwehr, Mittelfeld oder Sturm, passend zur Hauptposition.',d:'Grobe Einteilung wie bei FuPa. Folgt immer der Hauptposition und bestimmt, welche Leistungswerte im MScore zählen (Tore vorne, Gegentore hinten).'},
  {g:'Spielerübersicht',l:['Mannschaft'],t:'Mannschaft',k:'Stammmannschaft in dieser Saison (I, II, A), dahinter eine Zweitmannschaft.',d:'Aus der Kaderplanung der laufenden Saison. „Keine Mannschaft, aber Pass“: hat einen Spielerpass, spielt aber nicht regelmäßig. „Extern“: spielt inzwischen woanders.'},
  {g:'Spielerübersicht',l:['Alter'],t:'Alter',k:'Alter in Jahren, „~“ = geschätzt.',d:'Aus dem Geburtsdatum. Ohne Geburtsdatum stammt das Alter aus FuPa oder einer Schätzung und ist mit „~“ markiert.'},
  {g:'Spielerübersicht',l:['Geburtsdatum'],t:'Geburtsdatum',k:'Geburtsdatum, wenn gepflegt.',d:'Nur für interne Spieler, gepflegt in der Massenpflege.'},
  {g:'Spielerübersicht',l:['Fuß'],t:'Starker Fuß',k:'Rechts, Links oder Beidfüßig.',d:'Der stärkere Fuß. Gepflegt in der Massenpflege unter „Starker Fuß“.'},
  {g:'Spielerübersicht',l:['Größe'],t:'Größe',k:'Körpergröße in cm.',d:'Gepflegt in der Massenpflege.'},
  {g:'Spielerübersicht',l:['Gewicht'],t:'Gewicht',k:'Körpergewicht in kg.',d:'Gepflegt in der Massenpflege.'},
  {g:'Training',l:['Beteiligung'],t:'Trainingsbeteiligung',k:'Anteil der Trainings dieser Saison, bei denen er da war.',d:'Da geteilt durch alle Trainings seit Saisonstart. Verletzt, krank und „in der Zweiten“ zählen nicht dagegen. Die kleine Zahl zeigt, wie viele Trainings erfasst sind.'},
  {g:'Training',l:['4 Wochen'],t:'Beteiligung 4 Wochen',k:'Trainingsbeteiligung der letzten vier Wochen.',d:'Wie „Beteiligung“, aber nur die letzten 28 Tage. Zeigt, ob jemand gerade nachlässt oder anzieht.'},
  {g:'Training',l:['Ø Eindruck','Ø Note'],t:'Eindruck im Training',k:'Wie oft positiv, neutral oder negativ im Training.',d:'Der Trainer bewertet jeden Spieler im Training mit Positiv, Neutral oder Negativ. Gezeigt wird der Schnitt der echten Bewertungen dieser Saison, ohne automatisch gesetzte Werte.'},
  {g:'Training',l:['Letzte Noten','Letzte Eindrücke'],t:'Letzte Eindrücke',k:'Die letzten Bewertungen im Training, neueste links.',d:'Zeigt den Verlauf der letzten Einheiten.'},
  {g:'Training',l:['Ohne Grund'],t:'Ohne Grund gefehlt',k:'Wie oft er ohne Abmeldung oder Grund gefehlt hat.',d:'Unentschuldigtes Fehlen in dieser Saison. Zählt voll gegen die Beteiligung.'},
  {g:'Training',l:['Zuletzt da'],t:'Zuletzt da',k:'Datum des letzten Trainings, bei dem er da war.',d:'Hilft, lange Abwesenheiten schnell zu sehen.'},
  {g:'Training',l:['Status'],t:'Status',k:'Verfügbar, verletzt oder abwesend.',d:'Heutiger Stand aus Verletzungen und Abwesenheiten.'},
  {g:'Spiele',l:['Einsätze'],t:'Einsätze',k:'Spiele mit Einsatz: Startelf plus Einwechslungen.',d:'Zählt alle Pflichtspiele der laufenden Saison, in denen er gespielt hat. In Klammern die Startelf-Einsätze.'},
  {g:'Spiele',l:['Startelf','S11'],t:'Startelf',k:'Spiele, in denen er von Beginn an gespielt hat.',d:'Aus dem Eintrag in der App, sonst aus dem FuPa-Spielbericht, sonst aus fussball.de.'},
  {g:'Spiele',l:['Einw.','Eingewechselt'],t:'Eingewechselt',k:'Spiele, in denen er eingewechselt wurde.',d:'Aus dem Eintrag in der App, sonst aus dem Spielbericht.'},
  {g:'Spiele',l:['Kader'],t:'Kader',k:'Im Aufgebot, aber nicht eingesetzt (Bank).',d:'Stand im Spielberichtsbogen, kam aber nicht zum Einsatz. In der Einsatztabelle zählt „Kader %“, in wie vielen Spielen er insgesamt im Aufgebot war.'},
  {g:'Spiele',l:['Kader %'],t:'Kaderquote',k:'Anteil der Spiele, in denen er im Aufgebot war.',d:'Startelf, Einwechslung oder Bank geteilt durch alle Spiele der Saison.'},
  {g:'Spiele',l:['Zugeschaut'],t:'Zugeschaut',k:'War beim Spiel, aber nicht im Aufgebot.',d:'Spieler, die nicht im Kader standen, bekommen zunächst „Zugeschaut“, bis der Trainer etwas anderes einträgt.'},
  {g:'Spiele',l:['Nicht da'],t:'Nicht da',k:'War beim Spiel nicht dabei, mit Grund wenn bekannt.',d:'Urlaub, Arbeit, verletzt und so weiter. Der Grund steht klein darunter.'},
  {g:'Spiele',l:['Min.','Minuten'],t:'Minuten',k:'Gespielte Minuten, „~“ = nicht für jedes Spiel erfasst.',d:'Aus dem Spielbericht oder dem Eintrag in der App. Fehlen für einzelne Spiele Minuten, steht ein „~“ dahinter.'},
  {g:'Spiele',l:['Tore'],t:'Tore',k:'Tore in dieser Saison.',d:'Pflichtspiele der laufenden Saison.'},
  {g:'Spiele',l:['Vorl.','Vorlagen'],t:'Vorlagen',k:'Torvorlagen in dieser Saison.',d:'Soweit im Spielbericht oder in der App erfasst.'},
  {g:'Spiele',l:['T / V'],t:'Tore / Vorlagen',k:'Tore und Vorlagen dieser Saison.',d:'Erst die Tore, dann die Vorlagen.'},
  {g:'Spiele',l:['Scorer'],t:'Scorerpunkte',k:'Tore plus Vorlagen.',d:'Einfacher Offensivwert.'},
  {g:'Spiele',l:['Min./Scorer'],t:'Minuten je Scorerpunkt',k:'Wie viele Minuten er im Schnitt für einen Scorerpunkt braucht.',d:'Kleiner ist besser. Nur, wo Minuten erfasst sind.'},
  {g:'Spiele',l:['Ø Eindruck Spiel'],t:'Eindruck im Spiel',k:'Wie oft positiv, neutral oder negativ im Spiel.',d:'Bewertung des Trainers nach dem Spiel: Positiv, Neutral oder Negativ, mit Notiz.'},
  {g:'Bewertung',l:['MScore'],t:'MScore',k:'Gesamtbewertung von 0 bis 99.',d:'Setzt sich zusammen aus Einsatz, Leistung, Potenzial und Eye-Test, bei eigenen Spielern zusätzlich Trainingsleistung und Spielleistung. Die laufende Saison und die letzten drei vollen Jahre zählen, je älter, desto weniger.'},
  {g:'Bewertung',l:['EIN','Einsatz'],t:'Einsatz',k:'Wie viel und wie hoch er spielt.',d:'Liga-Niveau und Einsatzquote (Minuten oder Einsätze je Spiel der Mannschaft). Gezählt werden die laufende Saison und die drei Spielzeiten davor, jüngere mehr als ältere. Der Tabellenplatz der Mannschaft zählt nicht.'},
  {g:'Bewertung',l:['LEI','Leistung'],t:'Leistung',k:'Was er im Spiel beiträgt, je nach Mannschaftsteil.',d:'Im Sturm und Mittelfeld Tore und halbe Vorlagen je Spiel, verglichen mit Spielern derselben Liga und desselben Mannschaftsteils. In Abwehr und Tor die Gegentore der Mannschaft im Verhältnis zur Liga, gewichtet mit seiner Einsatzzeit. Gleiche Zeitgewichtung wie beim Einsatz.'},
  {g:'Bewertung',l:['POT','Potenzial'],t:'Potenzial',k:'Wie viel Luft nach oben er hat.',d:'Aus Alter und Leistungsniveau. Junge Spieler mit guten Werten haben mehr Potenzial.'},
  {g:'Bewertung',l:['EYE','Eye-Test'],t:'Eye-Test',k:'Wie ihn die Beobachter sehen, 1 bis 10 je Kategorie.',d:'Feldspieler: Tempo, Schuss, Pass, Dribbling, Defensive, Physis. Torhüter: Hechten, Ballsicherheit, Abschlag, Stellungsspiel, Reflexe. Der Schnitt aller Bewerter zählt.'},
  {g:'Bewertung',l:['TRN','Trainingsleistung'],t:'Trainingsleistung',k:'Nur eigene Spieler: Eindruck des Trainers aus dem Training.',d:'Die Bewertungen Positiv, Neutral, Negativ aus dem Training dieser Saison. Zählt ab drei echten Bewertungen, angenommene Werte zählen nicht.'},
  {g:'Bewertung',l:['SPL','Spielleistung'],t:'Spielleistung',k:'Nur eigene Spieler: Eindruck des Trainers aus den Spielen.',d:'Die Bewertungen Positiv, Neutral, Negativ nach den Spielen dieser Saison, nur wenn er gespielt hat. Zählt ab drei echten Bewertungen.'},
  {g:'Bewertung',l:['Treue','Vereinstreue'],t:'Vereinstreue',k:'Bronze, Silber oder Gold für Jahre und Spiele im Verein.',d:'Aus Pflichtspielen und Jahren im Verein. Drei Stufen: Bronze, Silber, Gold.'},
  {g:'Bewertung',l:['Datenbasis'],t:'Datenbasis',k:'Wie sicher der MScore ist, in Prozent.',d:'Je mehr Spiele, Minuten und Bewertungen vorliegen, desto höher. Bei wenig Daten ist der MScore nur eine grobe Einschätzung.'},
  {g:'Planung',l:['Nächste Saison','Zukunft'],t:'Zukunft',k:'Geplant für die nächsten Saisonhälften.',d:'Bleibt, unsicher, geht, rauf oder runter. Gepflegt unter Kaderplanung und Gespräche.'},
  {g:'Kontakt',l:['Handy'],t:'Handy',k:'Handynummer, antippen öffnet WhatsApp.',d:'Nur für erwachsene Spieler gespeichert.'},
  {g:'Kontakt',l:['E-Mail'],t:'E-Mail',k:'E-Mail-Adresse.',d:'Nur für erwachsene Spieler gespeichert.'},
  {g:'Kontakt',l:['Lücken'],t:'Lücken',k:'Welche Angaben noch fehlen.',d:'Zum Beispiel Geburtsdatum, Fuß oder Handynummer.'},
  {g:'Bewertung',l:['PlayStyles'],t:'PlayStyles',k:'Besondere Stärken des Spielers, mit „+“ = herausragend.',d:'Einheitliche Beschreibung der Fähigkeiten nach Kategorien: Torwart, Körperlich, Ballkontrolle, Defensive, Pass, Abschluss.'}
];
const SVM_QUELLEN=[
  ['Training',['Eintrag des Trainers in der App (live oder danach)','Anwesenheitsliste (Excel-Import)','Abstimmung per Link (Zu- oder Absage)','Standardannahme (zum Beispiel „da“, wenn nichts anderes bekannt ist)'],
    'Widerspricht die Anwesenheitsliste einem Eintrag in der App, gilt der App-Eintrag. Der Widerspruch steht im Info-i der Einheit, dort lässt sich die Angabe aus der Liste mit einem Tipp übernehmen.'],
  ['Spiele',['Eintrag in der App','FuPa (Datei oder Spielplan)','Spielbericht von fussball.de','Annahme: wer nicht im Kader stand, hat zugeschaut'],
    'FuPa und fussball.de füllen Startelf, Einwechslungen, Tore und Minuten automatisch. Ein Eintrag in der App wird nie überschrieben.'],
  ['Statistiken',['Einzelwerte je Spiel oder Training nach den Regeln oben','Saisonsummen aus Listen, wenn keine Einzelwerte da sind'],
    'Summen werden immer aus den Einzelwerten gerechnet. Gibt es nur eine Saisonsumme (zum Beispiel aus einer PDF-Liste), steht das dabei.']
];
const svmNorm=s=>String(s||'').replace(/[▲▼↑↓*]/g,'').replace(/\(\d+\)/g,'').replace(/\s+/g,' ').trim();
const SVM_KPI_BY=new Map(); SVM_KPI.forEach(x=>x.l.forEach(l=>{ if(!SVM_KPI_BY.has(l))SVM_KPI_BY.set(l,x); }));
function svmTipps(root){
  (root||document).querySelectorAll('th').forEach(th=>{ const n=svmNorm(th.textContent); if(th.dataset.kpi===n)return;
    const x=SVM_KPI_BY.get(n); th.dataset.kpi=n; if(!x){ th.classList.remove('kpi-th'); return; }
    th.title=x.k; th.classList.add('kpi-th'); const b=th.querySelector('button'); if(b)b.title=x.k; });
}
{ let t=null; const mo=new MutationObserver(()=>{ clearTimeout(t); t=setTimeout(()=>{ try{ svmTipps(document); const pf=document.querySelector('#modal .pf4'); if(pf)svmNoFlip(pf); }catch(e){} },80); });
  const start=()=>{ const m=document.querySelector('main')||document.body; if(m)mo.observe(m,{childList:true,subtree:true}); const md=document.getElementById('modal'); if(md)mo.observe(md,{childList:true,subtree:true}); svmTipps(document); };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start(); }

/* ---------- Tab „Kennzahlen“ unter Wissen ---------- */
SV4_HUB.wissen.tabs.push(['kpi','Kennzahlen']); SV4_OF.kpi='wissen';
Object.assign(SV_PAGES,{kpi:['Wissen','Kennzahlen und Spalten: was jede Zahl bedeutet und woher sie kommt']});
function svmKpiPanel(){ let P=document.getElementById('panel-kpi'); if(P)return P;
  const ref=document.getElementById('panel-play'); if(!ref)return null; P=document.createElement('section'); P.className='panel'; P.id='panel-kpi'; ref.parentNode.insertBefore(P,ref.nextSibling); return P; }
function svmKpiRender(){ const P=svmKpiPanel(); if(!P)return; const G=[...new Set(SVM_KPI.map(x=>x.g))];
  P.innerHTML=`<div class="card svm-kpi"><h3 class="trh">${SVI('book')} Kennzahlen und Spalten <small>${SVM_KPI.length} Begriffe</small></h3>
      <p class="note">Jede Spalte in den Tabellen erklärt sich kurz, wenn du mit der Maus darüber fährst. Hier steht alles ausführlich an einem Ort.</p>
      <input type="search" class="svm-such" id="svmKq" placeholder="Begriff suchen, z.B. Beteiligung">
      <div id="svmKl">${G.map(g=>`<div class="svm-kg" data-g="${svEsc(g)}"><h4>${svEsc(g)}</h4>${SVM_KPI.filter(x=>x.g===g).map(x=>`<details class="svm-k" data-q="${svEsc((x.t+' '+x.l.join(' ')+' '+x.k).toLowerCase())}"><summary><b>${svEsc(x.t)}</b>${x.l[0]!==x.t?`<code>${svEsc(x.l.join(' · '))}</code>`:''}<span>${svEsc(x.k)}</span></summary><p>${svEsc(x.d)}</p></details>`).join('')}</div>`).join('')}</div></div>
    <div class="card svm-kpi"><h3 class="trh">${SVI('db')} Datenquellen und Vorrang</h3>
      <p class="note">Liegen zu einer Einheit, einem Spiel oder einer Statistik mehrere Quellen vor, gilt diese Reihenfolge. Das Info-i an Training, Spielen und Statistiken zeigt, was im Einzelfall verwendet wurde, was fehlt und wo sich Quellen widersprechen.</p>
      ${SVM_QUELLEN.map(([t,L,w])=>`<div class="svm-q"><h4>${svEsc(t)}</h4><ol>${L.map(x=>`<li>${svEsc(x)}</li>`).join('')}</ol><p class="note small">${svEsc(w)}</p></div>`).join('')}</div>`;
  const q=P.querySelector('#svmKq'); q.oninput=()=>{ const s=q.value.trim().toLowerCase(); P.querySelectorAll('.svm-k').forEach(d=>{ const on=!s||d.dataset.q.includes(s); d.hidden=!on; if(s&&on)d.open=true; });
    P.querySelectorAll('.svm-kg').forEach(g=>g.hidden=!g.querySelector('.svm-k:not([hidden])')); };
}
{ const _gtM=goTab; goTab=function(tab){ if(tab==='kpi')svmKpiPanel(); const r=_gtM.apply(this,arguments); try{ if(svCurTab()==='kpi')svmKpiRender(); }catch(e){ console.warn('Kennzahlen',e); } return r; }; }

/* ---------- 2.1 Spielerliste: Fotos, „2. POS“ ---------- */
if(SV50_COLS.pos2)SV50_COLS.pos2.t='2. POS';
{ const _vp22=mnViewPlayers; mnViewPlayers=function(B){ const r=_vp22.apply(this,arguments);
  try{ B.querySelectorAll('tr[data-svp] td.nm50').forEach(td=>{ if(td.querySelector('.svm-av'))return; const p=trP(td.parentNode.dataset.svp); if(!p)return;
      td.insertAdjacentHTML('afterbegin',`<span class="svm-av">${avaHtml(p)}</span>`); td.classList.add('svm-nm'); });
    B.querySelectorAll('#sp50q').forEach(i=>i.classList.add('svm-such')); svmTipps(B); }catch(e){ console.warn('Spielerliste 0.22',e); }
  return r; }; }
trViewPlayers=mnViewPlayers;

/* ---------- 4.5 Saison-Album nicht mehr unter Spiele ---------- */
{ const _vg22=trViewGames; trViewGames=function(B){ const r=_vg22.apply(this,arguments); try{ B.querySelectorAll('.a41').forEach(x=>x.remove()); }catch(e){} return r; }; }

/* ---------- 5. Verletzung: Spieler, Notiz, seit wann, voraussichtlich zurück ---------- */
trInjuryEditor=function(id,pid){
  const i0=id?TR.st.injuries.find(x=>x.id===id):null;
  const notiz0=i0?((i0.n&&i0.dg&&!i0.n.startsWith(i0.dg))?i0.dg+(i0.n?'\n'+i0.n:''):(i0.n||i0.dg||'')):'';
  const st=i0?{id:i0.id,player_id:i0.p,notiz:notiz0,beginn:i0.b,prognose:i0.pr||''}:{player_id:pid||'',notiz:'',beginn:trToday(),prognose:''};
  const sq=svAktuelleSpieler().slice().sort(svNachCmp); if(st.player_id&&!sq.some(p=>p.id===st.player_id)&&trP(st.player_id))sq.unshift(trP(st.player_id));   // 0.83: aktuelle Spielerliste, nach Nachname
  svModal(`<div class="mhead"><div class="rm-ic" style="width:46px;height:46px">${SVI('shield')}</div><div><h2 style="margin:0">${i0?'Verletzung bearbeiten':'Verletzung eintragen'}</h2><div class="msub">Nur das Nötigste. Sichtbar nur fürs Trainerteam.</div></div></div>
    <div class="editgrid svm-inj" style="margin-top:14px">
      <div class="field" style="grid-column:1/-1"><label>Spieler</label><select id="ijP"><option value="">– wählen –</option>${sq.map(p=>`<option value="${svEsc(p.id)}"${st.player_id===p.id?' selected':''}>${svEsc(p.name)}</option>`).join('')}</select></div>
      <div class="field" style="grid-column:1/-1"><label>Notiz</label><textarea id="ijN" maxlength="1000" rows="3" placeholder="z.B. Zerrung Oberschenkel links, Physio zweimal pro Woche">${svEsc(st.notiz)}</textarea></div>
      <div class="field"><label>Seit</label><input type="date" id="ijB" value="${svEsc(st.beginn)}"></div>
      <div class="field"><label>Voraussichtlich zurück</label><input type="date" id="ijPr" value="${svEsc(st.prognose)}"><div class="trquick">${[1,2,3,4,6,8].map(w=>`<button type="button" data-w="${w}">+${w} W</button>`).join('')}</div></div>
    </div>
    <div class="btnrow sbact"><button class="btn" id="ijSave">Speichern</button><button class="btn ghost" id="ijCancel">Abbrechen</button>${i0?'<button class="btn ghost" id="ijDel" style="margin-left:auto;color:#fca5a5">Löschen</button>':''}</div>`);
  const $i=x=>document.getElementById(x);
  document.querySelectorAll('.svm-inj [data-w]').forEach(b=>b.onclick=()=>{ $i('ijPr').value=TRC.addDays($i('ijB').value||trToday(),+b.dataset.w*7); });
  $i('ijCancel').onclick=()=>closeOverlay();
  if($i('ijDel'))$i('ijDel').onclick=async e=>{ const b=e.currentTarget; if(!b.classList.contains('sure')){ b.classList.add('sure'); b.textContent='Wirklich löschen?'; return; } try{ await trDeleteInjury(i0.id); closeOverlay(); kToast('Gelöscht'); }catch(x){ kToast('⚠️ '+x.message); } };
  $i('ijSave').onclick=async()=>{
    const n=$i('ijN').value.trim(), erste=n.split('\n')[0].trim();
    const v={id:st.id,player_id:$i('ijP').value,diagnose:(erste||'Verletzung').slice(0,200),art:i0?i0.art||null:null,koerperteil:i0?i0.kt||null:null,beginn:$i('ijB').value,prognose:$i('ijPr').value||null,zurueck:i0?i0.z||null:null,notiz:n.includes('\n')?n.slice(n.indexOf('\n')+1).trim()||null:null};
    if(!v.player_id||!v.beginn)return kToast('Bitte Spieler und „Seit“ angeben');
    if(v.prognose&&v.prognose<v.beginn)return kToast('„Voraussichtlich zurück“ liegt vor „Seit“');
    try{ await trSaveInjury(v); closeOverlay(); kToast('✓ Verletzung von '+trShort(v.player_id)+' gespeichert'); }catch(e){ kToast('⚠️ '+e.message); } };
};

/* ---------- 7.1 / 7.4 Massenpflege: Mannschaft und Position zuerst, ohne „Schwacher Fuß“ ---------- */
{ const ord=['team','pos','fuss','eye','skills','kontakt','geb','groesse','gewicht'];
  MN_AREAS.sort((a,b)=>{ const i=ord.indexOf(a.k), j=ord.indexOf(b.k); return (i<0?99:i)-(j<0?99:j); });
  if(MN_A.fuss){ MN_A.fuss.orig=p=>({fu:p.fuss||''}); MN_A.fuss.ctl=(p,v,ok)=>`<div class="sbseg mn-seg">${['Rechts','Links','Beidfüßig'].map(x=>`<button type="button" data-set="fu:${x}" class="${v.fu===x?'on':''}" ${ok?'':'disabled'}>${x}</button>`).join('')}</div>`;
    MN_A.fuss.set=(v,k,x)=>{ if(k==='fu')v.fu=v.fu===x?'':x; }; }
  const g=MN_COLGRP.find(x=>x[0]==='Spielerdaten'); if(g)g[1]=g[1].filter(c=>c!=='wf');
  if(MN.area==='fuss'||!MN.area)MN.area='team'; }
{ const _pf22=mnViewPflege; mnViewPflege=function(B){ const r=_pf22.apply(this,arguments); try{ B.querySelectorAll('#mpq').forEach(i=>i.classList.add('svm-such')); }catch(e){} return r; }; MN_VIEWS.pflege=mnViewPflege; }

/* ---------- 8.2 Spielerprofil: kein Umdrehen, keine Hinweisblöcke, kein „Gespräch“, kein „Ins Blickfeld“ bei eigenen ---------- */
// Karte dreht sich nicht mehr: jede Karte bekommt „fut-noflip“ (so prüft es svcards.js), dazu eine CSS-Sperre
function svmNoFlip(root){ (root||document).querySelectorAll('.fut:not(.fut-noflip):not([data-go])').forEach(c=>{ c.classList.add('fut-noflip'); c.classList.remove('flip'); }); }
{ const _om22=openModal; openModal=function(id){ const r=_om22.apply(this,arguments);
  try{ const M=document.getElementById('modal'), p=trP(id); if(M&&M.querySelector('.pf4')){
      M.querySelectorAll('.pf4-hints').forEach(x=>x.remove());
      M.querySelectorAll('[data-pf4="gespr"]').forEach(x=>x.remove());
      if(p&&typeof mnIsIntern==='function'&&mnIsIntern(p))M.querySelectorAll('.pf4-act [data-bf]').forEach(x=>x.remove());
      svmNoFlip(M.querySelector('.pf4')); } }catch(e){ console.warn('Profil 0.22',e); }
  return r; }; }

/* =====================================================================
   Sportzentrale Beta 0.22 · Teil B (Änderungswünsche aus dem Trainerteam)
   2.2  Mannschaft: „Keine Mannschaft, aber Pass“ statt „Umfeld“, neu „Extern“, Prüffälle aus FuPa
   3.1  Training: Eindruck Positiv, Neutral, Negativ je Einheit und Spieler, ohne Position, ohne „Details“
   1.2/3.2  Info-i je Einheit: Quellen, Vorrang, was fehlt, Widersprüche (Anwesenheitsliste gegen App)
   4.1–4.4  Spiele: Vergangene, Bevorstehende, Statistik; Quelle und Lücken je Spiel; neue Spielbewertung;
            eine gemeinsame Statistik aus App, FuPa und fussball.de mit festen Vorrang-Regeln
   ===================================================================== */
const SVM={liste:0,listeStat:null,plan:null,planTry:0,planBusy:false};
const svmN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function svmIstWir(name){ try{ const T=(window.VEREIN&&VEREIN.texte)||{}, n=svmN(name); if(!n)return false;
    if(T.name&&n===svmN(T.name))return true; return !!(T.ort&&T.kurz&&n.includes(svmN(T.ort))&&n.includes(svmN(T.kurz))); }catch(e){ return false; } }
function svmTag(d){ try{ return new Date(d+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'}); }catch(e){ return d; } }

/* ---------- Eindruck: Positiv, Neutral, Negativ (intern weiter als Note 2, 3, 5 gespeichert) ---------- */
const SVM_EI={p:{t:'Positiv',n:2,i:'+'},o:{t:'Neutral',n:3,i:'○'},m:{t:'Negativ',n:5,i:'−'}};
function svmEiK(n){ if(n==null||n===''||isNaN(+n))return null; n=+n; return n<=2.4?'p':n>=4.5?'m':'o'; }
function svmEiChip(n,extra){ const k=svmEiK(n); if(!k)return ''; const e=SVM_EI[k]; return `<i class="svm-ei ${k}" title="Eindruck ${e.t}${extra?' · '+svEsc(extra):''}">${e.i}</i>`; }
function svmEiBtns(cur,attr,ann){ return `<div class="svm-eib">${['p','o','m'].map(k=>`<button type="button" data-${attr}="${k}" class="${k}${cur===k?' on'+(ann?' ann':''):''}" title="${SVM_EI[k].t}">${SVM_EI[k].i}<span> ${SVM_EI[k].t}</span></button>`).join('')}</div>`; }
if(typeof SV50_COLS!=='undefined'&&SV50_COLS.note){ SV50_COLS.note.t='Ø Eindruck';
  SV50_COLS.note.h=(p,s)=>s.note!=null?`${svmEiChip(s.note)} <small>${SVM_EI[svmEiK(s.note)].t} · ${s.noteN}×</small>`:s.noteAll!=null?'<small title="Nur angenommen, noch keine echte Bewertung">neutral · Annahme</small>':'–'; }

/* =====================================================================
   2.2 Mannschaft: Mit Pass ohne Mannschaft, Extern
   ===================================================================== */
MN_TEAM.U='Keine Mannschaft, aber Pass'; MN_TEAM.X='Extern'; MN_TK.U='P'; MN_TK.X='X';
if(typeof SV4_TEAM!=='undefined'){ SV4_TEAM.U='Keine Mannschaft, aber Pass'; SV4_TEAM.X='Extern'; }
if(MN_F&&MN_F.team){ const u=MN_F.team.find(x=>x[0]==='U'); if(u)u[1]='Mit Pass, ohne Mannschaft'; }
function svmExtern(p){ try{ if(!p||typeof sv4SS!=='function')return false; const r=sv4SS(p.id,sv4S()); return !!(r&&r.team==='X'); }catch(e){ return false; } }
{ const _t22=sv4Team; sv4Team=function(p,s){ const t=_t22.apply(this,arguments); return t==='X'?null:t; }; }
{ const _i22=mnIsIntern; mnIsIntern=function(p){ if(svmExtern(p))return false; return _i22.apply(this,arguments); }; }
{ const _sq22=trSquad; trSquad=function(){ const L=_sq22.apply(this,arguments); try{ return L.filter(p=>!svmExtern(p)); }catch(e){ return L; } }; }
if(SV50_INFO['training:players'])SV50_INFO['training:players'].w='Alle internen Spieler in einer Liste: 1. und 2. Mannschaft, A-Jugend und Spieler mit Pass ohne feste Mannschaft. Wer als „Extern“ markiert ist, steht hier nicht mehr.';
if(MN_A.team){
  MN_A.team.orig=p=>({t:svmExtern(p)?'X':(mnTeam(p)||''),t2:svmExtern(p)?'':(mnTeam2(p)||'')});
  MN_A.team.ctl=(p,v,ok)=>`<label class="mn-lbl"><span>Mannschaft</span><select data-f="t" ${ok?'':'disabled'}>${v.t?'':'<option value="">–</option>'}${['1','2','A','S','U','X'].map(t=>`<option value="${t}"${v.t===t?' selected':''}>${MN_TEAM[t]}</option>`).join('')}</select></label>
    ${v.t==='X'?'<small class="note svm-xh">Extern: zählt nicht mehr zum Kader und taucht in Training und Listen nicht mehr auf. Die App prüft weiter mit FuPa, ob er wieder bei uns spielt.</small>'
      :`<label class="mn-lbl"><span>Zweitmannschaft</span><select data-f="t2" ${ok?'':'disabled'}><option value="">keine</option>${['1','2','A','S','U'].filter(t=>t!==v.t).map(t=>`<option value="${t}"${v.t2===t?' selected':''}>${MN_TEAM[t]}</option>`).join('')}</select></label>`}`;
  MN_A.team.read=(k,val,v)=>{ if(k==='t'&&(v.t2===val||val==='X'))v.t2=''; return val; };
}

// Prüffälle: laut FuPa woanders im Kader, in dieser Saison in keinem FuPa-Kader, oder als extern markiert und wieder bei uns
function svmPrueffaelle(){
  if(typeof KLAW==='undefined'||!KLAW.geladen||typeof klaSk!=='function')return [];
  const cur=klaSk('cur'), vor=klaVor(cur), out=[];
  players.forEach(p=>{ if(p.isJugend)return; const C=(typeof crmOf==='function'?crmOf(p):CRM[p.id])||{}, K=(KLAW.by[p.id]||{})[cur], KV=(KLAW.by[p.id]||{})[vor];
    const basis=K?(K.basis||[]):[], wir=basis.some(r=>svmIstWir(r.verein||r.mannschaft)), fremd=basis.filter(r=>!svmIstWir(r.verein||r.mannschaft)).map(r=>r.verein||r.mannschaft).filter(Boolean);
    const ok=C.xok&&C.xok===cur;
    if(svmExtern(p)){ if(K&&wir&&K.kaderBelegt)out.push({p,k:'zurueck',t:'Als extern markiert, steht laut FuPa aber wieder in unserem Kader',K}); return; }
    if(!mnIsIntern(p)||ok)return; if(typeof mnCtx==='function'&&MN.team!=='X'&&mnTeam(p)!==mnCtx())return;   // 0.83: nur die gewählte Mannschaft
    if(K&&K.kaderBelegt&&!wir&&fremd.length)out.push({p,k:'fremd',t:'Laut FuPa diese Saison im Kader von '+[...new Set(fremd)].join(' / '),K});
    else if(!K&&KV&&KV.belegt)out.push({p,k:'fehlt',t:'Letzte Saison bei FuPa geführt, diese Saison in keinem FuPa-Kader',K:KV}); });
  return out;
}
function svmPrueffCard(){
  const L=svmPrueffaelle(); if(!L.length)return '';
  return `<div class="card svm-pf"><h3 class="trh">${SVI('radar')} Prüffälle aus FuPa <small>${L.length}</small></h3>
    <p class="note small">FuPa führt die Kader aller Vereine. Wo das nicht zu unserer Zuordnung passt, steht der Spieler hier. Nichts wird automatisch geändert.</p>
    ${L.map(x=>`<div class="svm-pfr" data-pf="${svEsc(x.p.id)}"><div><b data-svp="${svEsc(x.p.id)}">${svEsc(x.p.name)}</b><small>${svEsc(x.t)}${x.K&&x.K.geprueft?' · geprüft '+svEsc(TRC.fmt(String(x.K.geprueft).slice(0,10))):''}</small></div>
      <div class="btnrow">${x.k==='zurueck'?`<button type="button" class="btn sm" data-pfa="intern">Wieder intern</button>`:`<button type="button" class="btn sm" data-pfa="extern">Als extern markieren</button><button type="button" class="btn ghost sm" data-pfa="ok">Passt so</button>`}${x.K&&x.K.url?`<a class="btn ghost sm" href="${svEsc(x.K.url)}" target="_blank" rel="noopener">FuPa</a>`:''}</div></div>`).join('')}</div>`;
}
function svmPrueffWire(B){
  B.querySelectorAll('.svm-pf [data-svp]').forEach(x=>x.onclick=()=>openModal(x.dataset.svp));
  B.querySelectorAll('.svm-pf [data-pfa]').forEach(b=>b.onclick=async()=>{ const pid=b.closest('[data-pf]').dataset.pf, p=trP(pid), a=b.dataset.pfa; if(!p)return; b.disabled=true;
    try{ if(a==='ok'){ crmSet(pid,{xok:klaSk('cur')}); try{ crmApply(); }catch(e){} kToast('✓ '+p.name+' bleibt, wie er ist'); }
      else if(a==='extern'){ await sv4SSSet(pid,sv4S(),{team:'X',team2:null}); kToast('✓ '+p.name+' ist jetzt extern'); }
      else { const t=sv4Team0(p)||'1'; await sv4SSSet(pid,sv4S(),{team:t==='X'?'1':t}); kToast('✓ '+p.name+' ist wieder intern'); }
      trRender(); }catch(e){ b.disabled=false; kToast('⚠️ '+e.message); } });
}
// Massenpflege: Filter „Mit Pass“ und „Extern“, Prüffälle oben im Bereich Mannschaft
{ const _pf22b=MN_VIEWS.pflege; MN_VIEWS.pflege=mnViewPflege=function(B){
  let hI=null, hT=null;
  if(MN.team==='X'){ hI=mnIntern; hT=mnTeam; mnIntern=()=>players.filter(p=>!p.isJugend&&svmExtern(p)).sort((a,b)=>a.name.localeCompare(b.name,'de')); mnTeam=p=>svmExtern(p)?'X':hT(p); }
  let r; try{ r=_pf22b.apply(this,arguments); }finally{ if(hI){ mnIntern=hI; mnTeam=hT; } }
  try{
    const ch=B.querySelector('.mp-f .chips4'); if(ch){ const u=ch.querySelector('[data-mpt="U"]'); if(u)u.textContent='Mit Pass';
      if(!ch.querySelector('[data-mpt="X"]')){ const nx=ch.querySelector('[data-mpt="-"]'); const nb=document.createElement('button'); nb.type='button'; nb.dataset.mpt='X'; nb.textContent='Extern'; if(MN.team==='X')nb.className='on';
        nb.onclick=()=>{ MN.team='X'; trRender(); }; (nx||ch.lastElementChild).after(nb); } }
    B.querySelectorAll('.mp18 > p.note.small').forEach(x=>{ if(/^Stammmannschaft und Zweitmannschaft/.test(x.textContent))x.textContent='Mannschaft und Zweitmannschaft der laufenden Saison. „Keine Mannschaft, aber Pass“: hat einen Spielerpass, spielt aber nicht regelmäßig. „Extern“: spielt nicht mehr bei uns, die App prüft ihn weiter mit FuPa.'; });
    if(MN.team==='X'){ const n=B.querySelector('.mp18 > p.note.small:last-of-type'); if(n&&/internen Spielern/.test(n.textContent))n.textContent=B.querySelectorAll('.mp-r').length+' Spieler als extern markiert. Unter „Mannschaft“ lässt sich das zurücknehmen.'; }
    if(MN.area==='team'&&!B.querySelector('.svm-pf')){ const h=svmPrueffCard(); if(h){ B.querySelector('.mp18').insertAdjacentHTML('beforebegin',h); svmPrueffWire(B); } }
  }catch(e){ console.warn('Massenpflege 0.22 B',e); }
  return r; }; }

/* =====================================================================
   3.1 Training erfassen: Eindruck statt Noten, ohne Position, ohne „Details“
   ===================================================================== */
function svmTrainQuick(datum,sid,ki,vorlage){
  const s0=sid?TR.st.sessions.find(s=>s.id===sid):trSessionOn(datum||trToday(),'training');
  const st={datum:s0?s0.d:(datum||trToday()),no:s0&&s0.no!=null?s0.no:null,ns:s0?s0.ns:null,n:s0?s0.n||'':'',rows:{},orig:new Set(),open:null,ki:!!ki};
  const fill=()=>{
    st.rows={}; st.orig=new Set();
    const passt=vorlage?.poll.datum===st.datum && (vorlage.poll.team||'1')===mnCtx();
    const cur=trSessionOn(st.datum,'training'), D=sv50Defaults(st.datum,passt?vorlage:null); st.poll=D.poll;
    const have=new Map(((cur&&cur.a)||[]).map(a=>[a[0],a]));
    new Set([...svAktuelleSpieler().map(p=>p.id),...have.keys(),...(passt?vorlage.poll.teilnehmer.map(x=>x.id):[])]).forEach(id=>{
      const a=have.get(id);
      if(a){ st.orig.add(id); st.rows[id]={status:a[1],grund:a[2],notiz:a[5]||'',note:a[8],note_src:a[9]||null,status_src:a[10]||'manuell',saved:true}; }
      else if(D.rows[id])st.rows[id]=Object.assign({notiz:''},D.rows[id]); });
    if(cur){ st.no=cur.no!=null?cur.no:st.no; st.ns=cur.ns||st.ns; st.n=cur.n||st.n; }
  };
  fill();
  if(ki){ const i=ki.input||ki; if(i.datum&&i.datum!==st.datum){ st.datum=i.datum; fill(); }
    (i.spieler||[]).forEach(x=>{ if(!x.player_id||!trP(x.player_id))return; const r=st.rows[x.player_id]=st.rows[x.player_id]||{notiz:''};
      if(x.status){ r.status=x.status; r.status_src='ki'; r.grund=x.status==='weg'?(x.grund||r.grund||'ohne'):null; }
      if(x.note){ r.note=SVM_EI[svmEiK(x.note)].n; r.note_src='ki'; } else if(r.status!=='weg'&&r.note==null){ r.note=3; r.note_src='default'; }
      if(x.notiz)r.notiz=x.notiz; if(x.motivation)r.motivation=x.motivation; if(x.fitness)r.fitness=x.fitness; });
    if(i.note){ st.no=SVM_EI[svmEiK(i.note)].n; st.ns='ki'; } if(i.notiz&&!st.n)st.n=i.notiz; }
  svModal(`<div class="mhead"><div class="rm-ic" style="width:46px;height:46px">${SVI('activity')}</div><div><h2 style="margin:0">Training ${s0?'bearbeiten':'erfassen'} <button type="button" class="svm-i" id="q50i" title="Woher kommen die Angaben?">i</button></h2><div class="msub">Anwesenheit und Eindruck: Positiv, Neutral oder Negativ. Die Herkunft jeder Angabe steht daneben.</div></div></div><div id="q50"></div>`);
  document.getElementById('q50i').onclick=()=>svmQuelleTraining(st.datum);
  const draw=()=>{
    const E=document.getElementById('q50'); if(!E)return;
    const list=Object.keys(st.rows).map(trP).filter(Boolean).sort(svNachCmp);
    const c={da:0,spaet:0,weg:0}; list.forEach(p=>{ const r=st.rows[p.id]; if(r.status)c[r.status]++; });
    const ann=list.filter(p=>{ const r=st.rows[p.id]; return r.status_src==='default'||(r.status!=='weg'&&r.note_src==='default'); }).length;
    const gk=svmEiK(st.no);
    E.innerHTML=`<div class="q50-top"><div class="field"><label>Datum</label><input type="date" id="q50d" value="${svEsc(st.datum)}" max="${TRC.addDays(trToday(),14)}"></div>
        <div class="q50-ges"><span>Eindruck der Einheit ${st.ns?sv50Src(st.ns):''}</span>${svmEiBtns(gk,'ges',st.ns==='default')}</div></div>
      <div class="field q50-note"><label>Notiz zur Einheit</label><input id="q50n" maxlength="2000" value="${svEsc(st.n)}" placeholder="z.B. laufintensiv, gute Stimmung, Standards geübt"></div>
      <div class="q50-info">${st.poll?`${SVI('check')} Anwesenheit aus der Abstimmung „${svEsc(st.poll.titel||'Training')}“ übernommen.`:'Keine Abstimmung für diesen Tag, deshalb gelten erst einmal alle als da.'} ${ann?`<b>${ann} Annahmen</b> sind gelb markiert, tippe nur an, was anders war.`:''}</div>
      <div class="q50-sum"><span><b>${c.da+c.spaet}</b> da</span><span class="${c.weg?'bad':''}"><b>${c.weg}</b> fehlen</span>
        <button type="button" class="btn ghost sm" data-all3>Alle Annahmen bestätigen</button></div>
      <div class="q50l">${list.map(p=>{ const r=st.rows[p.id], o=st.open===p.id, weg=r.status==='weg', annS=r.status_src==='default', annN=!weg&&r.note_src==='default';
        return `<div class="q50r${weg?' weg':''}${annS||annN?' ann':''}" data-q50="${svEsc(p.id)}" data-gr="${weg?svEsc(r.grund||''):''}">
          <div class="q50-h"><span class="q50-n" data-q50open><b>${svEsc(p.name)}</b><em>${trInjury(p.id)?'🩹 ':''}${sv50Src(r.status_src)}</em></span>
            <div class="trseg">${[['da','Da'],['weg','Fehlt']].map(([k,t])=>`<button type="button" data-q50s="${k}" class="${r.status===k||(k==='da'&&r.status==='spaet')?'on':''}">${t}</button>`).join('')}</div></div>
          ${weg?`<div class="q50-weg">${r.grund&&r.grund!=='keine_antwort'&&r.grund!=='ohne'&&r.status_src!=='manuell'?`fehlt · ${svEsc(TRC.REASONS[r.grund]||r.grund)}`:'fehlt'}</div>`
            :`<div class="q50-no">${svmEiBtns(svmEiK(r.note),'q50e',annN)}${r.note!=null?sv50Src(r.note_src):''}</div>`}
          ${o?`<input class="q50-in" data-q50t maxlength="500" value="${svEsc(r.notiz||'')}" placeholder="Notiz, z.B. „stark im Abschlussspiel“">`:`<button type="button" class="trr-more" data-q50open>${r.notiz?'„'+svEsc(r.notiz.slice(0,60))+'“':'+ Notiz'}</button>`}
        </div>`; }).join('')}</div>
      <div class="btnrow sbact"><button class="btn" type="button" id="q50save">${SVI('check')} Speichern</button>${trSessionOn(st.datum,'training')?'<button class="btn ghost q50-del" type="button" id="q50del">Einheit löschen</button>':''}</div>`;
    const keep=()=>{ const n=E.querySelector('#q50n'); if(n)st.n=n.value; E.querySelectorAll('[data-q50t]').forEach(i=>{ const r=st.rows[i.closest('[data-q50]').dataset.q50]; if(r)r.notiz=i.value; }); };
    E.querySelector('#q50d').onchange=e=>{ keep(); if(!e.target.value)return; st.datum=e.target.value; const ex=trSessionOn(st.datum,'training'); st.no=ex&&ex.no!=null?ex.no:null; st.ns=ex?ex.ns:null; st.n=ex?ex.n||'':''; fill(); draw(); };
    E.querySelectorAll('[data-ges]').forEach(b=>b.onclick=()=>{ keep(); const n=SVM_EI[b.dataset.ges].n; if(st.no===n&&st.ns==='manuell'){ st.no=null; st.ns=null; } else { st.no=n; st.ns='manuell'; } draw(); });
    E.querySelectorAll('[data-q50]').forEach(row=>{ const id=row.dataset.q50, r=st.rows[id];
      row.querySelectorAll('[data-q50s]').forEach(b=>b.onclick=()=>{ keep(); const v=b.dataset.q50s; r.status=v; r.status_src='manuell';
        if(v==='weg'){ const ab=typeof sv91Abw==='function'?sv91Abw(id,st.datum):null; r.grund=trInjury(id)?'verletzt':ab&&TRC.REASONS[ab.grund]?ab.grund:'keine_antwort'; } else { r.grund=null; if(r.note==null){ r.note=3; r.note_src='default'; } }
        svSound('tick'); draw(); });
      row.querySelectorAll('[data-q50g]').forEach(b=>b.onclick=()=>{ keep(); r.grund=b.dataset.q50g; r.status_src='manuell'; draw(); });
      row.querySelectorAll('[data-q50e]').forEach(b=>b.onclick=()=>{ keep(); const n=SVM_EI[b.dataset.q50e].n; if(r.note===n&&r.note_src==='manuell'){ r.note=3; r.note_src='default'; } else { r.note=n; r.note_src='manuell'; } if(r.status_src==='default')r.status_src='manuell'; draw(); });
      row.querySelectorAll('[data-q50open]').forEach(b=>b.onclick=()=>{ keep(); st.open=st.open===id?null:id; draw(); const i=document.querySelector(`[data-q50="${CSS.escape(id)}"] [data-q50t]`); if(i)i.focus(); }); });
    E.querySelector('[data-all3]').onclick=()=>{ keep(); let n=0; Object.values(st.rows).forEach(r=>{ if(r.status_src==='default'){ r.status_src='manuell'; n++; } if(r.status!=='weg'&&r.note_src==='default'){ r.note_src='manuell'; n++; } }); draw(); kToast(n?'✓ Annahmen bestätigt':'Keine offenen Annahmen'); };
    const del=E.querySelector('#q50del'); if(del)del.onclick=async()=>{ const cur=trSessionOn(st.datum,'training'); if(!cur)return;
      if(del.dataset.sure!=='1'){ del.dataset.sure='1'; del.textContent='Wirklich löschen? Noch mal tippen'; del.classList.add('sure'); return; }
      del.disabled=true; try{ await trDeleteSession(cur.id); closeOverlay(); kToast('Training vom '+TRC.fmt(st.datum)+' gelöscht'); try{ trRender(); }catch(_){} }
      catch(x){ del.disabled=false; kToast('Das hat nicht geklappt. Prüf die Verbindung und versuch es noch mal.'); } };
    E.querySelector('#q50save').onclick=async e=>{ keep(); const b=e.currentTarget;
      const sp=[]; Object.entries(st.rows).forEach(([id,r])=>{ if(!r.status){ if(st.orig.has(id))sp.push({player_id:id,status:''}); return; }
        const weg=r.status==='weg';
        if(r.status==='spaet'){ r.status='da'; if(!/zu sp(ä|ae)t/i.test(r.notiz||''))r.notiz=('zu spät '+(r.notiz||'')).trim(); }
        sp.push(Object.assign({player_id:id,status:r.status,grund:weg?(r.grund||'ohne'):null,status_src:r.status_src||'manuell',notiz:(r.notiz||'').trim()||null,
          note:weg?null:(r.note||null),note_src:weg||r.note==null?null:(r.note_src||'manuell')},r.motivation?{motivation:r.motivation}:{},r.fitness?{fitness:r.fitness}:{})); });
      b.disabled=true; b.textContent='Speichert …';
      try{ await trSaveSession({datum:st.datum,typ:'training',note:st.no,note_src:st.no?(st.ns||'manuell'):null,notiz:(st.n||'').trim()||null,quelle:st.ki?'ki':'manuell',spieler:sp});
        closeOverlay(); svSound('success'); kToast('✓ Training vom '+TRC.fmt(st.datum)+' gespeichert · '+sp.filter(x=>x.status==='weg').length+' fehlten');
        if(ki&&typeof ki==='object'&&!ki.done){ ki.done='Training '+TRC.fmt(st.datum)+' eingetragen'; }
      }catch(x){ b.disabled=false; b.innerHTML=SVI('check')+' Speichern'; kToast('⚠️ '+x.message); } };
  };
  draw();
  if(typeof KB!=='undefined'&&!KB.loaded&&typeof kbLoad==='function')kbLoad().then(()=>{ if(!document.getElementById('q50'))return; const touched=Object.values(st.rows).some(r=>r.status_src==='manuell'&&!r.saved); if(!touched&&!st.ki&&!st.orig.size){ fill(); draw(); } });
}
// Abwesenheiten (Urlaub) vorher laden, wie bisher
sv50Quick=function(){ const a=arguments; if(typeof SV91!=='undefined'&&!SV91.loaded&&canTraining()&&typeof sv91Load==='function'){ sv91Load().then(()=>svmTrainQuick.apply(null,a),()=>svmTrainQuick.apply(null,a)); return; } return svmTrainQuick.apply(null,a); };

// Einheiten-Liste: Eindruck statt Note, Info-i je Einheit
{ const _vs22=trViewSessions; trViewSessions=function(B){ const r=_vs22.apply(this,arguments);
  try{ B.querySelectorAll('.trs[data-edit-s]').forEach(b=>{ const s=TR.st.sessions.find(x=>x.id===b.dataset.editS); if(!s)return; const f=b.querySelector('.trs-f'); if(!f||f.querySelector('.svm-i'))return;
      f.querySelectorAll('.note50').forEach(x=>x.remove());
      if(s.no!=null)f.insertAdjacentHTML('afterbegin',`<i class="svm-eil ${svmEiK(s.no)}">${svmEiChip(s.no)} ${SVM_EI[svmEiK(s.no)].t}</i>`);
      if(s.q==='liste')f.insertAdjacentHTML('beforeend','<i class="src50 i">Liste</i>');
      f.insertAdjacentHTML('beforeend',`<span role="button" tabindex="0" class="svm-i" data-svmi="${svEsc(s.d)}" title="Woher kommen die Angaben?">i</span>`);
      f.querySelector('[data-svmi]').addEventListener('click',e=>{ e.stopPropagation(); e.preventDefault(); svmQuelleTraining(s.d); }); });
    const h=B.querySelector('.hero50-t p'); if(h)h.textContent=h.textContent.replace(/, Gesamteindruck (\d)/,(m,n)=>', Eindruck '+SVM_EI[svmEiK(+n)].t.toLowerCase());
  }catch(e){ console.warn('Einheiten 0.22',e); }
  return r; }; }
// Statistik: „Ø Eindruck“ und „Letzte Eindrücke“
{ const _vh22=trViewHome; trViewHome=function(B){ const r=_vh22.apply(this,arguments);
  try{ B.querySelectorAll('table.trtab th').forEach(th=>{ const t=th.textContent.trim(); if(t==='Ø Note')th.textContent='Ø Eindruck'; else if(t==='Letzte Noten')th.textContent='Letzte Eindrücke'; });
    B.querySelectorAll('table.trtab td i.note50[title]').forEach(i=>{ const n=+i.textContent; i.outerHTML=svmEiChip(n,i.title); });
    B.querySelectorAll('.card > .note').forEach(n=>{ if(/Automatisch vergebene 3er/.test(n.textContent))n.textContent='Nur echte Bewertungen zählen in den Schnitt. Automatisch angenommene Eindrücke (neutral) stehen in den Einheiten, fließen aber nicht ein. „Ohne Grund“ zählt auch fehlende Rückmeldungen.'; });
    B.querySelectorAll('.rt4 .note.small').forEach(n=>{ n.textContent='Einheit: Anwesenheit und Eindruck · Spiel: Einsatz und Eindruck je Spieler · Eye-Test: im Spielerprofil.'; });
  }catch(e){ console.warn('Statistik 0.22',e); }
  return r; }; }

/* ---------- Info-i: Woher kommen die Angaben einer Einheit? ---------- */
const SVM_SRC_T={manuell:'Trainer in der App',ki:'Co-Trainer (vom Trainer bestätigt)',abstimmung:'Abstimmung per Link',import:'Anwesenheitsliste oder Datei',default:'Annahme'};
if(typeof SV50_Q!=='undefined')SV50_Q.liste='Anwesenheitsliste';
async function svmQuelleTraining(datum){
  const M=svModal(`<div class="mhead"><div class="rm-ic" style="width:46px;height:46px">${SVI('info')}</div><div><h2 style="margin:0">Training ${svEsc(TRC.fmt(datum))}</h2><div class="msub">Welche Quellen, welcher Vorrang, was fehlt, wo es sich widerspricht</div></div></div><div id="svmQ"><div class="empty">Lade …</div></div>`);
  let L=[]; try{ const {data}=await SVB.sb.from('training_liste').select('player_id,status,grund,importiert_am').eq('datum',datum); L=data||[]; }catch(e){}
  const E=document.getElementById('svmQ'); if(!E)return;
  const s=trSessionOn(datum,'training'), A=new Map(((s&&s.a)||[]).map(x=>[x[0],x])), cnt={};
  ((s&&s.a)||[]).forEach(x=>{ const k=x[10]||'manuell'; cnt[k]=(cnt[k]||0)+1; });
  const art=x=>x==='weg'?'fehlt':'da';
  const wid=L.filter(l=>{ const x=A.get(l.player_id); return x&&art(x[1])!==art(l.status); });
  const fehlt=[]; if(!s)fehlt.push('Die Einheit ist in der App noch nicht erfasst.');
  else { if(s.no==null)fehlt.push('Eindruck der Einheit vom Trainer');
    const oe=(s.a||[]).filter(x=>x[1]!=='weg'&&(x[8]==null||x[9]==='default')).length; if(oe)fehlt.push(oe+' Spieler ohne echten Eindruck (nur angenommen)');
    const an=(s.a||[]).filter(x=>x[10]==='default').length; if(an)fehlt.push(an+' Anwesenheiten nur angenommen'); }
  const neuL=L.filter(l=>!A.has(l.player_id)).length;
  E.innerHTML=`<div class="svm-qb"><h4>Verwendet</h4><ul>
      <li>Einheit angelegt über: <b>${svEsc(s?(SV50_Q[s.q]||s.q||'App'):'noch nicht angelegt')}</b></li>
      ${Object.entries(cnt).map(([k,n])=>`<li>${n}× Anwesenheit von: <b>${svEsc(SVM_SRC_T[k]||k)}</b></li>`).join('')}
      <li>Anwesenheitsliste: ${L.length?`<b>${L.length} Einträge</b>, eingelesen ${svEsc(TRC.fmt(String(L[0].importiert_am).slice(0,10)))}`:'für diesen Tag nicht eingelesen'}</li></ul></div>
