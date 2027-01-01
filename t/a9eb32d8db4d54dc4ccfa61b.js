    const q=s.squad,karten=q?.squad||[];
    const squadKachel='<button type="button" class="p696sp-k p696sp-kachel" data-go="tab/squad"><span class="p696sp-lbl">Squad</span><span class="p696sp-mcs">'+
      (karten.length?karten.map(k=>'<span class="p696sp-mc" style="--garn:'+(GARN[k.farbe]||GARN.bronze)+'"></span>').join(''):'<span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span>')+'</span>'+
      '<span class="p696sp-heim mittel">'+(q?.startpack&&!q.startpack.geoeffnet?'Startpack wartet':'+'+goldTxt(q?.woche?.gebucht)+' Gold')+'</span></button>';
    const du=s.duell,m=duellSicht(du?.mein),frist=du?duellFrist(du):'';
    let duellKachel='';
    if(du&&!sp.vorbei){
      const lbl='<span class="p696sp-lbl">Duell'+(m&&frist?' · '+frist:'')+'</span>';
      if(m&&!m.freilos)duellKachel='<button type="button" class="p696sp-k p696sp-kachel" data-spiel="zu-duell">'+lbl+meinVergleich(m)+'</button>';
      else if(m)duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">Freilos</span><span class="p696sp-leise klein">'+goldTxt(du.gold?.freilos)+' Gold für dich</span></div>';
      else if(du.fordern_offen)duellKachel='<button type="button" class="p696sp-k p696sp-kachel warm" data-spiel="fordern">'+lbl+'<span class="p696sp-heim mittel">Wen forderst du?</span><span class="p696sp-leise klein">bis heute 23:59 Uhr</span></button>';
      else duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">'+(du.gelost?'Kein Duell':'Ab Dienstag')+'</span><span class="p696sp-leise klein">'+(du.gelost?'diese Woche':'Dein Gegner wird zugelost.')+'</span></div>';
    }
    const au=s.aufgabe,auOk=au?.mein&&!au.mein.gestrichen;
    const aufgabe=au?.laeuft&&au.aufgabe?(auOk?'<div class="p696sp-k p696sp-zeile" data-aufgabe>'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b></div><span class="p696sp-marke ok">Geschafft</span></div>':
      '<button type="button" class="p696sp-k p696sp-zeile" data-aufgabe data-spiel="aufgabe">'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b>'+
        '</div>'+minipack(au.stufe||'gold',false,true)+'</button>'):'';
    const lauf=(s.meine||[]).some(e=>e.tag===s.heute&&e.art==='lauf'&&e.status!=='gestrichen'&&e.zaehlt!==false);
    const gemWoche=gemZahl({woche_zahl:sp.gemeinsam_zahl,woche_max:sp.gemeinsam_max},gemStufen(sp.gemeinsam));
    // Der lokale Stand kann nach einem Lauf noch hinterherhinken. Erst beim Öffnen prüft der Server den heutigen Lauf.
    const gemeinsam=sp.teilnahme&&!s.vorschau&&sp.offen&&!sp.pause&&!sp.vorbei?
      '<button type="button" class="p696sp-k p696sp-zeile" '+(lauf?'data-gemeinsam':'data-gemeinsam-info')+' data-spiel="gemeinsam">'+ikon('kamera')+
      '<div><b>Gemeinsamer Lauf</b><span class="p696sp-leise klein">'+(lauf?'Mit anderen gelaufen?':'Mitläufer oder Startzeit ergänzen')+'</span>'+
      (gemWoche?'<span class="p696sp-leise klein" data-gemzahl>'+gemWoche+'</span><span class="p696sp-leise klein" data-lager-info>Trainingslager zählt extra.</span>':'')+'</div><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>':'';
    const ab=s.abschluss;
    const abschluss=ab&&(ab.summe||ab.duell)&&!localStorage.getItem(abschlussKey(d,ab.woche))&&!sonntag.length?'<div class="p696sp-k p696sp-zeile p696sp-packkarte" data-abschluss><div><p class="p696sp-lbl">Wochenabschluss · Woche '+esc(ab.woche_nr)+'</p><b>'+
      (ab.summe>0?'+'+goldTxt(ab.summe)+' Gold aus Wertung und Duell':'Deine Woche ist abgerechnet')+'</b></div><button type="button" class="p696sp-knopf" data-spiel="abschluss">Ansehen</button></div>':'';
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start'+(sp.vorbei?'':' data-frisch="team"')+'>'+kopf('696 Run Club',sp.vorbei?'Runde vorbei':'Woche '+esc(sp.woche_nr)+' von '+esc(sp.wochen),ichKnopf)+
      mannschaftsziel(sp,s.tabelle?.zeilen)+
      (haupt.includes('rc-schnellstart')?haupt:uhrSolo)+
      (winterPreise(d)&&sp.teilnahme&&!sp.pause&&!d.jugendschutz&&typeof P696Turnier!=='undefined'?
        '<button type="button" data-spiel="zu-duell" data-cup-start class="cup-start"><small>Top 16 · 13. bis 24. Januar</small><strong>Der 696 Pokal</strong><span>3 Legenden-Packs für den Sieger →</span></button>':'')+
      (Array.isArray(s.tabelle?.zeilen)&&s.tabelle.zeilen.length?clubSpitze(s.tabelle.zeilen):'')+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+(sp.vorbei?'':ablaufBand(sp))+gestrichenHtml(d,s)+
      jahrPlatz(d,s)+'<div class="rc-packrail">'+
      (geschenk&&!sp.pause?nullGeschenk(d,s,geschenk)?nullKarte(geschenk):istWeihnacht(geschenk)?packKarte(geschenk,'Dein Weihnachtspack',geschenkSatz(geschenk,sp.heute),'data-geschenk'):packKarte(geschenk,esc(geschenk.text),'Ein '+esc(STUFE[geschenk.stufe]||'Silber')+'-Pack für alle.'+(geschenk.text!=='Geschenk zu Silvester'?' Frohes neues Jahr.':geschenk.tag===sp.heute?' Morgen gibt es noch eins.':''),'data-geschenk'):'')+
      (tages.length&&!sp.pause&&!sp.vorbei?packKarte(tages[0],tages.length>1?tages.length+' Tagespacks warten':'Dein Tagespack',tagespackSatz(sp),'data-tagespack'):'')+
      (startpack&&!sp.pause?packKarte(startpack,'Dein Startpack','Gold und vier zufällige Mitspieler für dein erstes Squad.','data-startpack'):'')+
      (sonntag.length&&!sp.pause?'<div class="p696sp-k p696sp-packkarte" data-sonntag><div class="rc-sunday-art" aria-hidden="true">'+packSvg('bronze',false,'sonntag')+'</div><div><p class="p696sp-lbl">Squad · Wochenziel</p><b>'+sonntag.length+' Bronze-Pack'+(sonntag.length===1?'':'s')+'</b></div>'+ablaufHtml(sonntag[0],sp)+'<button type="button" class="p696sp-gross-knopf" data-spiel="sonntag">'+(sonntag.length===1?'Pack öffnen':'Alle '+sonntag.length+' öffnen')+'</button></div>':'')+

      (offen.length&&!sp.pause?'<div class="p696sp-k"><p class="p696sp-lbl">'+(offen.length===1?'Ein Pack wartet':offen.length+' Packs warten')+'</p><div class="p696sp-offen">'+offen.map(p=>'<button type="button" class="p696sp-packknopf" data-spiel="oeffnen" data-pack="'+esc(p.id)+'">'+packSvg(p.stufe,false,lookArt(p))+'<span><b>'+esc(packName(p))+'</b><br>'+esc(p.text||'')+ablaufHtml(p,sp)+'</span></button>').join('')+'</div></div>':'')+
      '</div>'+(!sp.platz?rangEinstieg(sp):'')+
      '<div class="p696sp-goldkarte2"><div><span class="p696sp-zahlzeile">'+MUENZE+'<span class="p696sp-lbl">Dein Gold</span></span><b class="p696sp-gold2">'+goldTxt(sp.gold)+'</b>'+
        '<span class="p696sp-orange">'+(sp.vorbei?'Gold der Runde':(sp.gold_heute?(sp.gold_heute<0?'−':'+')+goldTxt(Math.abs(sp.gold_heute))+' heute':'heute noch nichts')+(sp.tagespack?.heute==='geoeffnet'?'<br>Tagespack geöffnet':sp.tagesgold?'<br>Tagesgold abgeholt':''))+'</span></div>'+
        (sp.platz?'<button type="button" class="p696sp-platz2" data-go="tab/tabelle" aria-label="Platz '+esc(sp.platz)+' von '+esc(sp.teilnehmer)+', zur Tabelle"><span>PLATZ</span><b>'+esc(sp.platz)+'</b></button>':'')+'</div>'+
      (haupt.includes('rc-schnellstart')?'':haupt)+leitHinweis(s)+(EX?EX.startZeilen(sp):'')+
      abschluss+pruefKarte(s)+
      (sp.vorbei?'':'<div class="p696sp-k p696sp-wochekarte"><div class="p696sp-zeile zwischen"><div><p class="p696sp-lbl">'+(sp.grenzen?'Lauf-Packs':'Packs')+' diese Woche</p><b>'+pw.filter(p=>p.geoeffnet).length+' von '+max+' geöffnet</b></div><div class="p696sp-slots2">'+slots+'</div></div>'+
        '<div class="p696sp-zeile zwischen grund"><p class="p696sp-lbl">Wochenziel</p><span class="p696sp-leise klein">'+esc(wzTxt)+'</span></div>'+
        '<div class="p696sp-zeile"><div class="p696sp-balken2" style="grid-template-columns:repeat('+zielE+',minmax(0,1fr))" aria-hidden="true">'+balken+'</div>'+minipack('gold',false,true)+'</div>'+
        (wochenSatz(sp)||plaetzeHtml(sp)?'<div class="p696sp-nochfrei">'+(wochenSatz(sp)?'<b data-wochensatz>'+wochenSatz(sp)+'</b>':'')+plaetzeHtml(sp)+'</div>':'')+'</div>')+
      '<div class="p696sp-zwei rc-lineup">'+squadKachel+(duellKachel||'')+'</div>'+
      (sp.vorbei?'':fotoFehlt(s))+aufgabe+gemeinsam+'</div>';
  }
  // Mannschaftsziel 696 km aus dem Stand der Runde (ui.js gibt es über seite() mit), dazu, was der Verein dafür verspricht (504, belohnung)
  function teamAnteile(rows,total,goal){
    if(!Array.isArray(rows)||!(total>0))return '';
    const team=rows.filter(x=>Number.isFinite(x.meter)&&x.meter>0).sort((a,b)=>b.meter-a.meter);
    if(!team.length||team.reduce((sum,x)=>sum+x.meter,0)!==total)return '';
    let rank=0;
    return '<ol class="rc-share-rank" aria-label="Beitrag zum Mannschaftsziel">'+team.map((x,i)=>{
      if(x.meter!==team[i-1]?.meter)rank=i+1;
      const pct=x.meter*100/goal;
      return '<li data-rank="'+rank+'"><b>'+rank+'</b><span>'+esc(x.meins?'Du':x.name||'Teammitglied')+'</span><button type="button" data-zielwert aria-pressed="false" title="Kilometer oder Anteil am Ziel"><span>'+kmKurz(x.meter)+' km</span><span hidden>'+(pct<0.1?'&lt;0,1':fmtAnteil(pct))+' %</span></button><meter min="0" max="'+total+'" value="'+x.meter+'" aria-label="Kilometeranteil"></meter></li>';
    }).join('')+'</ol>';
  }
  const fmtAnteil=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
  function mannschaftsziel(sp,rows){
    const z=extraJetzt?.ziel||{},satz=sp?.belohnung||z.titel||'';if(!z.ziel&&!satz)return '<div class="p696sp-unterwegs" data-unterwegs></div>';
    const ready=Number.isFinite(z.meter)&&z.meter>=0&&Number.isFinite(z.ziel)&&z.ziel>0;
    const goal=Number(z.ziel),done=ready&&z.meter>=goal;
    const pct=ready?Math.min(100,Math.floor(z.meter*10000/goal)/100):0;
    const distance=m=>(m/1000).toLocaleString('de-DE',{maximumFractionDigits:3});
    const left=goal-z.meter;
    const remaining=left<1000?Math.ceil(left)+' m':distance(Math.ceil(left/100)*100)+' km';
    const stage=goal===1896000?'Gold':goal===996000?'Silber':goal===696000?'Bronze':'';
    return '<details data-mannschaftsziel class="rc-team-goal" data-stage="'+stage+'"><summary>'+
      '<span class="rc-goal-top">Mannschaftsziel</span><span class="rc-live-faces" data-unterwegs></span>'+
      (ready?'<span class="rc-team-total"><b>'+(Math.floor(z.meter/100)/10).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+'</b> von '+distance(goal)+' km</span>'+
      '<progress max="'+goal+'" value="'+Math.min(goal,z.meter)+'" aria-label="Mannschaftsziel"></progress>':
      '<span>Kilometerstand gerade nicht verfügbar</span>')+'</summary>'+
      '<div class="rc-goal-detail">'+(ready?'<div class="rc-goal-foot"><strong>'+(done?'Ziel erreicht!':'Noch '+remaining)+'</strong><span>'+stage+' · '+pct.toLocaleString('de-DE')+' %</span></div>':'')+
      (z.siegel&&goal>696000?z.siegel:'')+(satz?'<p class="p696sp-belohnung"><span>'+(z.fest||done?'Geschafft:':z.ziel?'Bei '+kmKurz(z.ziel)+' km:':'Dafür gibt es:')+'</span> <b>'+esc(satz)+'</b></p>':'')+
      (ready?teamAnteile(rows,z.meter,goal):'')+
      (sp?.teilnahme?'<button type="button" class="p696sp-knopf" data-spiel="regeln" data-teil="packs">Pack-Regeln</button>':'')+
      (ready?'<button type="button" class="p696sp-knopf" data-go="tab/tabelle">Zur Tabelle</button>':'<button type="button" class="p696sp-knopf" data-runde-neu>Erneut laden</button>')+'</div></details>';
  }

  // 05 Squad: vier Karten, Gold der Woche, Bank. Spielerkarte als Knopf (14), Wechsel (26).
  function karteStatus(k){
    if(k.pausiert)return 'Pausiert';
    if(k.heute>0)return 'Heute gelaufen: +'+goldTxt(k.heute);
    const wz=k.wochenziel||{};
    return wz.erreicht?'Wochenziel geschafft':'Wochenziel: '+esc(wz.einheiten||0)+' von '+esc(wz.ziel||3);
  }
  function trikot(k){
    const nr=String(k.rueckennummer??k.trikotnummer??'').trim();
    const nummer=/^[1-9][0-9]?$/.test(nr),druck=nummer?nr:kuerzel(k.name)||'·';
    const zweite=k.trikot_team==='h2'&&!k.jugend;
    return '<svg class="p696sp-trikot'+(zweite?' druck-zweite':'')+'" viewBox="0 0 640 680" aria-hidden="true" focusable="false">'+
      '<path fill="'+(zweite?'#81300e':'#142956')+'" stroke="'+(zweite?'#ffc77a':'#90cffa')+'" stroke-width="5" stroke-linejoin="round" d="M229 27Q320 48 411 27L546 75 623 270 489 316 477 277 485 645Q320 666 155 645L163 277 151 316 17 270 94 75Z"/>'+
      '<path fill="'+(zweite?'#db4e0a':'#0756b2')+'"  d="M229 32Q320 60 411 32L539 79 477 244 475 642Q320 653 165 642L163 244 101 79Z"/>'+
      '<path fill="'+(zweite?'#ff8b21':'#1478d6')+'" d="M229 32Q320 60 411 32L539 79 495 96 320 79 145 96 101 79ZM101 79L161 210 136 259 36 226ZM539 79L479 210 504 259 604 226Z"/>'+
      '<path fill="'+(zweite?'#9e2d05':'#0b4598')+'" d="M162 258L200 330 187 516 223 636 165 641ZM478 258L440 330 453 516 417 636 475 641Z"/>'+
      '<path fill="'+(zweite?'#fa7016':'#166ad0')+'" d="M207 572L443 482 420 535 212 609ZM239 613L442 554 427 578 274 623Z"/>'+
      '<path fill="none" stroke="#f3eddb" stroke-width="18" d="M34 227L155 269M23 258L146 300M606 227L485 269M617 258L494 300"/>'+
      '<path fill="none" stroke="#f3eddb" stroke-width="6" d="M105 81L226 38M113 90L229 49M121 99L232 60M535 81L414 38M527 90L411 49M519 99L408 60"/>'+
      '<path fill="'+(zweite?'#78280c':'#0c3064')+'" d="M222 31Q320 54 418 31L396 59Q320 79 244 59Z"/>'+
      '<text class="druck" x="320" y="146" text-anchor="middle" textLength="280" lengthAdjust="spacingAndGlyphs">SV/BSC MÖRLENBACH</text>'+
      '<text class="flock" transform="translate(320 354) scale('+(nummer ? 0.65 : 0.56)+') translate(-320 -322)" x="320" y="461" text-anchor="middle" textLength="'+(druck.length>1?246:141)+'" lengthAdjust="spacingAndGlyphs">'+esc(druck)+'</text></svg>';
  }
  function karteHtml(k,o={}){
    if(!k)return '';
    const f=STUFE[k.farbe]?k.farbe:'bronze',wert=Number(k.kartenwert)||0;
    const longName=String(k.name||'').length>16;
    const inhalt='<span class="p696sp-sk-kopf"><b class="p696sp-sk-wert">'+goldTxt(wert)+'</b><span class="p696sp-sk-farbe">'+STUFE[f].toUpperCase()+'</span></span>'+
      '<span class="p696sp-sk-einheit">GOLD/WOCHE'+(k.stufe>1?' <span class="p696sp-sk-level">· STUFE '+esc(k.stufe)+'</span>':'')+'</span>'+
      '<span class="p696sp-sk-bild" aria-hidden="true">'+kartenBild(k)+'</span><span class="p696sp-sk-name"'+(longName?' data-long':'')+' title="'+esc(k.name)+'">'+esc(k.name)+'</span>'+
      '<span class="p696sp-sk-zahlen"><span>'+km(k.meter)+' KM</span><span>'+esc(k.einheiten||0)+' EINH.</span>'+(k.fuenf?'<span>'+dauer(k.fuenf)+'</span>':'')+'</span>'+
      (o.ohneStatus?'':'<span class="p696sp-sk-status">'+(o.status?esc(o.status):karteStatus(k))+'</span>');
    const label=k.name+', Kartenwert '+wert+' Gold, '+STUFE[f]+(k.stufe>1?', Stufe '+k.stufe:'');
    return o.nurAnsicht?'<div class="p696sp-sk '+f+'" role="group" aria-label="'+esc(label)+'">'+inhalt+'</div>':
      '<button type="button" class="p696sp-sk '+f+'" data-spiel="karte" data-spieler="'+esc(k.id)+'" aria-label="'+esc(label)+'">'+inhalt+'</button>';
  }
  function squadRetry(){
    return '<div class="p696sp p696sp-seite" data-spiel-squad>'+kopf('','Dein Squad')+
      '<div class="p696sp-k"><p>Squad konnte nicht geladen werden.</p><button type="button" class="p696-btn" data-squad-retry>Erneut laden</button></div></div>';
  }
  function squadVorschau(){
    return '<div class="p696sp p696sp-seite" data-spiel-squad>'+kopf('','Squad',ichKnopf,'Vorschau · ohne Wertung')+
      '<p class="p696sp-leise">Hier spielen nur gezogene Karten.</p><div class="p696sp-skgitter">'+
      '<div class="p696sp-sk leer"><span>Freier Platz</span></div>'.repeat(4)+'</div></div>';
  }
  function squadHtml(d,s){
    const q=s.squad,sp=s.spiel;
    if(sp?.vor_start)return '';
    if(spielerBlick(d,s)&&!sp?.teilnahme)return squadVorschau(s);
    if(!sp?.teilnahme||!Array.isArray(q?.squad)||(q.bank!=null&&!Array.isArray(q.bank)))return squadRetry();
    const karten=q.squad||[],bank=q.bank||[],plaetze=q.plaetze||4,wo=q.woche||{},frei=Math.max(0,plaetze-karten.length);
    const start=q.startpack&&!q.startpack.geoeffnet,startPk=start&&(sp.packs_offen||[]).find(x=>x.quelle==='start'&&x.id&&!x.geoeffnet&&(!q.startpack.id||q.startpack.id===x.id));
    const leer=Array.from({length:frei},(_,i)=>'<div class="p696sp-sk leer"><span>'+(i<(q.leer_austritt||0)?'Platz frei. Ein Spieler aus deinem Squad ist ausgetreten.':'Freier Platz')+'</span>'+
      (bank.length&&q.offen?'<button type="button" class="p696-btn" data-spiel="aufstellen-frei">Karte aufstellen</button>':'')+'</div>').join('');
    return '<div class="p696sp p696sp-seite" data-spiel-squad>'+kopf('','Dein Squad',ichKnopf,q.wechsel_frei>0?(q.wechsel_frei===1?'1 Wechsel heute frei':q.wechsel_frei+' Wechsel heute frei'):'Heute kein Wechsel mehr')+
      (start?(startPk?'<div class="rc-packrail"><div class="p696sp-k p696sp-zeile p696sp-packkarte" data-startpack>'+minipack(startPk.stufe||'bronze',false,lookArt(startPk))+'<div><b>Dein Startpack wartet.</b><span class="p696sp-leise">Gold und vier Mitspieler</span></div>'+
        '<button type="button" class="p696sp-knopf" data-spiel="oeffnen" data-pack="'+esc(startPk.id)+'" aria-label="Startpack öffnen">Öffnen</button></div></div>':
        '<div class="p696sp-k"><b>Startpack</b><button type="button" class="p696sp-gross-knopf" data-spiel="startpack-pruefen">Pack erneut prüfen</button></div>'):
      '<div class="p696sp-squadgold2">'+MUENZE+'<b class="p696sp-heim">+'+goldTxt(wo.gebucht)+'</b><span>'+(karten.length===4?'diese Woche von deinen vier Karten':'Diese Woche · '+karten.length+(karten.length===1?' Karte':' Karten'))+'<br>Sonntag: Bronze-Pack je Wochenziel.'+
        (wo.wartet>0&&!wo.frei?'<br><b>+'+goldTxt(wo.wartet)+' warten</b> auf deine erste Einheit der Woche.':'')+'</span></div>')+
      '<div class="p696sp-skgitter">'+karten.map(k=>karteHtml(k)).join('')+(start?'':leer)+'</div>'+
      (bank.length?'<p class="p696sp-lbl">Bank · '+bank.length+(bank.length===1?' Karte':' Karten')+'</p><div class="p696sp-bank">'+
        bank.map(k=>'<button type="button" class="p696sp-bankkarte '+esc(STUFE[k.farbe]?k.farbe:'bronze')+'" data-spiel="karte" data-spieler="'+esc(k.id)+'">'+esc(k.name)+' · '+goldTxt(k.kartenwert)+(k.stufe>1?' <span class="p696sp-sk-level">· STUFE '+esc(k.stufe)+'</span>':'')+(k.neu?' · NEU':'')+'</button>').join('')+'</div>':
        (start?'':'<p class="p696sp-leise klein">Deine Bank ist leer. Neue Spielerkarten ziehst du aus Gold- und Legenden-Packs.</p>'))+
      '<p class="p696sp-leise klein mitte">'+(q.aufgestellt_bei>0?'Du bist bei '+esc(q.aufgestellt_bei)+(q.aufgestellt_bei===1?' Mitspieler':' Mitspielern')+' aufgestellt. Das siehst nur du.':'Bei wie vielen du aufgestellt bist, siehst nur du.')+'</p></div>';
  }
  const tagTxt=t=>t===heute()?'Heute':tagName(t).replace(/^./,c=>c.toUpperCase());
  // Aufstellen, Wechseln und Bank liefern das neue Squad gleich mit: übernehmen und zeichnen, ohne die ganze Runde zu laden (R1, Punkt 7)
  function squadNeu(d,q){const s=states.get(d);if(s&&Array.isArray(q?.squad)){s.squad=q;return true;}return false;}
  const wechselRegel=n=>'<p class="p696sp-wechselregel">Du kannst einmal am Tag wechseln.<span>'+(n>0?'Heute ist noch '+(n===1?'1 Wechsel':esc(n)+' Wechsel')+' frei.':'Heute ist kein Wechsel mehr frei. Morgen wieder.')+'</span></p>';
  function squadKonto(dlg,uid){
    if(uid&&uid===P696Tracker.owner())return true;
    dlg.querySelectorAll('dialog[open]').forEach(sub=>{sub.ohneNeuladen=true;sub.danach=null;sub.close();});
    if(dlg.open)dlg.close();
    return false;
  }
  async function squadSpeichern(dlg,uid,sub,d,p){
    if(!squadKonto(dlg,uid))return null;
    const auswahl=sub.querySelectorAll('input[name=wahl]');
    auswahl.forEach(i=>i.disabled=true);
    try{return await api2(d,'aufstellen',p);}
    finally{auswahl.forEach(i=>i.disabled=false);}
  }
  // 14 Spielerkarte
  async function karteBlatt(dlg,d,id,refresh,msg,zeichnen){
    const uid=P696Tracker.owner(),k=await api2(d,'karte',{spieler:id});
    if(!dlg.open||!squadKonto(dlg,uid))return;
    const q=states.get(d)?.squad||{},voll=(q.squad||[]).length>=(q.plaetze||4),offen=q.offen!==false;
    const liste=(k.einheiten_7||[]).map(e=>'<li><span>'+esc(tagTxt(e.tag))+' · '+(e.art==='sport'?esc(SPORT[e.sport]||e.sport)+' '+esc(e.minuten)+' Min.':'Lauf '+km(e.meter)+' km')+' · '+esc(STUFE[e.stufe]||'')+'-Pack</span><b>+'+goldTxt(e.bekommen??e.gold)+'</b></li>').join('');
    let unten;
    if(k.aufgestellt)unten='<p class="p696sp-hinweis p696sp-mitte">Steht in deinem Squad.</p>'+(offen?wechselRegel(k.wechsel_frei):'')+
      (k.wechsel_frei>0&&offen?'<div class="p696sp-zwei"><button type="button" class="p696-btn" data-k="bank">Auf die Bank setzen</button><button type="button" class="p696-btn primary" data-k="wechseln">Karte wechseln</button></div>'+
        '<p class="p696sp-hinweis p696sp-mitte">Auf die Bank setzen zählt auch als Wechsel.</p>':'');
    else if(!offen)unten='<p class="p696sp-hinweis p696sp-mitte">Aufstellen geht während der Runde.</p>';
    else if(!voll)unten='<button type="button" class="p696-btn primary p696sp-haupt" data-k="auf">Aufstellen</button><p class="p696sp-hinweis p696sp-mitte">Ein freier Platz kostet keinen Wechsel. Die Karte zahlt ab dem Aufstellen.</p>';
    else unten=wechselRegel(k.wechsel_frei)+(k.wechsel_frei>0?'<button type="button" class="p696-btn primary p696sp-haupt" data-k="ein">Einwechseln</button>':'');
    const sub=blatt(dlg,'Spielerkarte','<div class="p696sp-mitte">'+karteHtml(k,{nurAnsicht:true})+'</div>'+
      '<p class="p696sp-hinweis p696sp-mitte">Der Kartenwert zeigt, wie viel Gold die Karte dir in den letzten 7 Tagen gebracht hätte.'+(k.stufe>1?' Stufe '+esc(k.stufe)+': mehrfach gezogen, zahlt mehr.':'')+'</p>'+
      (liste?'<ul class="p696sp-squadliste">'+liste+'</ul>':'<p class="p696sp-hinweis p696sp-mitte">In den letzten 7 Tagen keine Einheit.</p>')+unten,null,'',null);
    sub.ohneNeuladen=true;meldenAnbieten(sub,dlg,d,spielerFoto(d,k.id,k.name),msg);
    const fertig=(q,text)=>{const da=squadNeu(d,q);msg(text);sub.danach=()=>{if(da&&zeichnen)zeichnen();else return refresh();};sub.close();};
    const aktionen=sub.querySelectorAll('[data-k]');
    aktionen.forEach(b=>b.onclick=async()=>{
      if(b.disabled||!squadKonto(dlg,uid))return;
      aktionen.forEach(btn=>btn.disabled=true);
      b.setAttribute('aria-busy','true');
      const a=b.dataset.k,st=sub.querySelector('.p696sp-status');st.textContent='';
      try{
        if(a==='bank')fertig(await api2(d,'bank',{spieler:k.id}),k.name+' sitzt auf der Bank.');
        else if(a==='auf')fertig(await api2(d,'aufstellen',{spieler:k.id}),k.name+' steht in deinem Squad.');
        else if(a==='wechseln'){sub.danach=()=>dlg.open&&squadKonto(dlg,uid)&&wechseln(dlg,d,{raus:k},refresh,msg,zeichnen);sub.close();}
        else if(a==='ein'){sub.danach=()=>dlg.open&&squadKonto(dlg,uid)&&wechseln(dlg,d,{rein:k},refresh,msg,zeichnen);sub.close();}
      }catch(err){aktionen.forEach(btn=>btn.disabled=false);b.removeAttribute('aria-busy');st.textContent=err.message;}
    });
  }
  // 26 Karte wechseln: eine Seite steht fest, die andere wählt man aus der Liste
  function wechseln(dlg,d,fest,refresh,msg,zeichnen){
    const uid=P696Tracker.owner();
    const q=states.get(d)?.squad||{},auswahl=fest.raus?(q.bank||[]):(q.squad||[]);
    if(!auswahl.length){msg(fest.raus?'Deine Bank ist leer. Neue Spielerkarten ziehst du aus Gold- und Legenden-Packs.':'Dein Squad ist leer.');return;}
    let wahl=auswahl[0];
    const paar=()=>{const raus=fest.raus||wahl,rein=fest.rein||wahl;
      return '<div class="p696sp-paar"><div><p class="p696sp-klein p696sp-mitte">RAUS</p>'+karteHtml(raus,{nurAnsicht:true,ohneStatus:true})+'</div><span class="p696sp-pfeil" aria-hidden="true">⇄</span>'+
        '<div><p class="p696sp-klein p696sp-mitte">REIN</p>'+karteHtml(rein,{nurAnsicht:true,ohneStatus:true})+'</div></div>';};
    const sub=blatt(dlg,'Karte wechseln',wechselRegel(q.wechsel_frei??1)+'<div data-paar>'+paar()+'</div><p class="p696sp-klein">'+(fest.raus?'DEINE BANK · GOLD IN 7 TAGEN':'WER GEHT RAUS? · GOLD IN 7 TAGEN')+'</p>'+
      '<div class="p696sp-wahl" role="radiogroup">'+auswahl.map((k,i)=>'<label><input type="radio" name="wahl" value="'+esc(k.id)+'"'+(i?'':' checked')+'><span>'+portrait(k,STUFE[k.farbe]?k.farbe:'bronze')+''+
        '<i class="p696sp-wahltext"><b>'+esc(k.name)+'</b><br><small>'+esc(STUFE[k.farbe]||'Bronze')+(k.stufe>1?' · Stufe '+esc(k.stufe):'')+(k.neu?' · neu':'')+'</small></i><b>'+goldTxt(k.kartenwert)+'</b></span></label>').join('')+'</div>'+
      '<p class="p696sp-hinweis p696sp-mitte">Die neue Karte zahlt ab dem Aufstellen.</p>',
      async(fd,sub2)=>{
        const raus=fest.raus||wahl,rein=fest.rein||wahl;
        const result=await squadSpeichern(dlg,uid,sub2,d,{spieler:rein.id,raus:raus.id});
        if(!squadKonto(dlg,uid))return false;
        const da=squadNeu(d,result);
        // Das Squad dahinter ist schon neu, „Zum Squad“ schließt nur noch
        sub2.danach=()=>{if(da&&zeichnen)zeichnen();else return refresh();};
        sub2.querySelector('form').innerHTML='<div class="p696sp-kopf"><h3>Karte wechseln</h3></div><p class="p696sp-klein p696sp-mitte">EINGEWECHSELT</p><div class="p696sp-mitte">'+karteHtml(rein,{nurAnsicht:true,ohneStatus:true})+'</div>'+
          '<p class="p696sp-gross p696sp-mitte">'+esc(rein.name)+' zahlt ab jetzt für dich.</p><p class="p696sp-mitte">'+esc(raus.name)+' sitzt auf der Bank.</p>'+
          '<button type="button" class="p696-btn primary p696sp-haupt" data-fertig>Zum Squad</button>';
        sub2.querySelector('[data-fertig]').onclick=()=>sub2.close();sub2.querySelector('[data-fertig]').focus();
        return false;
      },(fest.rein?fest.rein.name:wahl.name)+' einwechseln',null);
    sub.ohneNeuladen=true;
    const knopf=sub.querySelector('.p696sp-haupt');
    const setze=()=>{knopf.textContent=(fest.rein||wahl).name+' einwechseln';sub.querySelector('[data-paar]').innerHTML=paar();};
    sub.querySelectorAll('input[name=wahl]').forEach(i=>i.onchange=()=>{wahl=auswahl.find(k=>k.id===i.value)||wahl;setze();});
  }
  // Freien Platz füllen: Karte von der Bank wählen
  function aufstellenFrei(dlg,d,refresh,msg,zeichnen){
    const uid=P696Tracker.owner();
    const bank=states.get(d)?.squad?.bank||[];if(!bank.length)return;
    let wahl=bank[0];
    const sub=blatt(dlg,'Karte aufstellen','<p>Ein freier Platz kostet keinen Wechsel. Die Karte zahlt ab dem Aufstellen.</p><div class="p696sp-wahl" role="radiogroup">'+
      bank.map((k,i)=>'<label><input type="radio" name="wahl" value="'+esc(k.id)+'"'+(i?'':' checked')+'><span>'+portrait(k,STUFE[k.farbe]?k.farbe:'bronze')+''+
        '<i class="p696sp-wahltext"><b>'+esc(k.name)+'</b><br><small>'+esc(STUFE[k.farbe]||'Bronze')+(k.stufe>1?' · Stufe '+esc(k.stufe):'')+'</small></i><b>'+goldTxt(k.kartenwert)+'</b></span></label>').join('')+'</div>',
      async()=>{
        const karte=wahl,result=await squadSpeichern(dlg,uid,sub,d,{spieler:karte.id});
        if(!squadKonto(dlg,uid))return false;
        const da=squadNeu(d,result);msg(karte.name+' steht in deinem Squad.');sub.danach=()=>{if(da&&zeichnen)zeichnen();else return refresh();};},wahl.name+' aufstellen',null);
    sub.ohneNeuladen=true;
    const knopf=sub.querySelector('.p696sp-haupt');
    sub.querySelectorAll('input[name=wahl]').forEach(i=>i.onchange=()=>{wahl=bank.find(k=>k.id===i.value)||wahl;knopf.textContent=wahl.name+' aufstellen';});
  }
  // 10 Sonntags-Packs: ein Tipp öffnet alle
  async function sonntagOeffnen(dlg,d,b,refresh,msg){
    const packs=(states.get(d)?.spiel?.packs_offen||[]).filter(p=>p.quelle==='sonntag');if(!packs.length)return;
    b.disabled=true;
    const erg=[];
    for(const pk of packs){try{erg.push({pk,r:await api2(d,'oeffnen',{id:pk.id})});}catch(err){msg(err.message);break;}}
    const summe=erg.reduce((a,x)=>a+(Number(x.r.gold)||0)+(Number(x.r.schatz_gold)||0),0);
    // Stufe 5: Wertung und Duell der Woche stehen im selben Blatt (10 Wochenabschluss)
    abschlussZeigen(dlg,d,refresh,'<p class="p696sp-klein">SQUAD-PACKS</p><ul class="p696sp-squadliste">'+erg.map(({pk,r})=>'<li><span>Bronze-Pack für '+esc(pk.fuer||'einen Mitspieler')+
        (r.sonderkarte?'<br><small>dazu die Sonderkarte '+esc((SONDER[r.sonderkarte]||[r.sonderkarte])[0])+'</small>':'')+(r.schatz_gold>0?'<br><small>mit dem Schatz</small>':'')+'</span><b>+'+goldTxt((Number(r.gold)||0)+(Number(r.schatz_gold)||0))+'</b></li>').join('')+'</ul>',summe);
  }

  // ===== Stufe 5 (472): Wochenwertung, Duell, Wochenabschluss, Foto-Aufgabe, gemeinsamer Lauf =====
  const LISTEN=[['km','Laufkilometer'],['minuten','Trainingsminuten'],['t5','Schnellste 5 km'],['t10','Schnellste 10 km']];
  // Ranglisten müssen auch Unterschiede von einem Meter sichtbar lassen.
  const rangKm=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:3})+' km';
  const wertTxt=(l,v)=>v==null?'':l==='km'?rangKm(v):l==='minuten'?goldTxt(v):dauer(v);
  function duellFrist({heute,bis}){
    const tage=tageBis(heute,bis);
    if(!Number.isFinite(tage))return '';
    if(heute>bis)return 'Beendet';
    return tage===0?'Letzter Tag':tage===1?'Noch 1 Tag':'Noch '+tage+' Tage';
  }
  const tageBis=(heute,bis)=>Math.max(0,Math.round((new Date(bis+'T12:00:00')-new Date(heute+'T12:00:00'))/864e5));
  const seitTxt=x=>x==='a'?'gewonnen':x==='b'?'verloren':x==='gleich'?'Gleichstand':x==='freilos'?'Freilos':x==='entfallen'?'entfallen':'';
  // Aus Sicht der Person: eigene und gegnerische Kilometer, Gold, Ergebnis
  function duellBalken(a,b,links,rechts,idA,idB,duell){
    if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<0)return '';
    const sum=a+b,part=sum?a*100/sum:50;
    const face=(id,name)=>'<span data-duell-id="'+esc(id||'')+'">'+portrait({id,name})+'<span>'+esc(String(name||'').trim().split(/\s+/)[0])+'</span></span>';
    const edge=Math.min(10,part,100-part);
    const tint=!sum?'#43504d':!a?'linear-gradient(90deg,#ffae5f,#c5491a)':!b?'linear-gradient(90deg,#1451a7,#55bdfa)':
      'linear-gradient(90deg,#0b3678 0%,#1585e7 '+(part-edge)+'%,#459cd2 '+(part-edge*.42)+'%,#8d7881 '+part+'%,#ed9453 '+(part+edge*.42)+'%,#ed712d '+(part+edge)+'%,#8d351c 100%)';
    const dist=m=>'<b aria-label="'+(m/1000).toLocaleString('de-DE')+' Kilometer">'+(Math.ceil(m/100)/10).toFixed(1).replace('.',',')+' km</b>';
    return '<span class="rc-vs" data-vs-paar="'+esc(duell||'')+'" data-a="'+a+'" data-b="'+b+'" data-lead="'+(!sum?'leer':a===b?'gleich':a>b?'links':'rechts')+'">'+
      '<span class="rc-vs-names">'+face(idA,links)+face(idB,rechts)+'</span>'+
      '<span class="rc-vs-rail" style="--treff:'+part+'%;background:'+tint+'" aria-hidden="true"></span>'+
      '<span class="rc-vs-split">'+dist(a)+dist(b)+'</span></span>';
  }
  const meinVergleich=m=>duellBalken(m.ich,m.er,'Du',m.gegner||'Ausgetreten',m.links,m.rechts,m.id);
  function duellSicht(x){
    if(!x)return null;
    const a=x.ich_a!==false,ich=a?x.a_meter:x.b_meter,er=a?x.b_meter:x.a_meter,gold=a?x.a_gold:x.b_gold,
      erg=x.ergebnis==='a'?(a?'gewonnen':'verloren'):x.ergebnis==='b'?(a?'verloren':'gewonnen'):x.ergebnis==='gleich'?'Gleichstand':x.ergebnis==='freilos'?'Freilos':
        x.ergebnis==='entfallen'?(gold>0?'Gegner pausiert, Freilos':'entfallen'):'noch ohne Kilometer';
    return {id:x.id,links:a?x.a_id:x.b_id,rechts:a?x.b_id:x.a_id,gegner:a?x.b:x.a,ich,er,gold,erg,freilos:x.art==='freilos'};
  }
  const abschlussKey=(d,wo)=>'p696sp-abschluss:'+(P696Tracker.owner?.()||'')+':'+d.id+':'+wo;
  // 10 Wochenabschluss, zweiter Teil: Wertung und Duell der letzten Woche
  function abschlussZeilen(ab){
    if(!ab)return {html:'',summe:0};
    const z=(ab.wertung||[]).map(w=>{const t=(LISTEN.find(x=>x[0]===w.liste)||[0,w.liste])[1],pl=ab.platz?.[w.liste];
      return '<li><span>'+esc(t)+(pl?': Platz '+esc(pl):'')+'</span><b'+(w.gold<0?' class="minus"':'')+'>'+(w.gold>0?'+':'')+goldTxt(w.gold)+'</b></li>';});
    const m=duellSicht(ab.duell);
    if(m)z.push('<li><span>'+(m.freilos?'Freilos im Duell':'Duell gegen '+esc(m.gegner||'einen Ausgetretenen')+'<br><small>'+km(m.ich)+' zu '+km(m.er)+' km, '+esc(m.erg)+'</small>')+'</span><b>'+(ab.duell_gold>0?'+':'')+goldTxt(ab.duell_gold)+'</b></li>');
    return {html:z.length?'<p class="p696sp-klein">WOCHENWERTUNG UND DUELL</p><ul class="p696sp-squadliste">'+z.join('')+'</ul>':'',summe:Number(ab.summe)||0};
  }
  function abschlussZeigen(dlg,d,refresh,vorher,vorherSumme){
    const s=states.get(d),ab=s?.abschluss,z=abschlussZeilen(ab),summe=(vorherSumme||0)+z.summe;
    if(ab)localStorage.setItem(abschlussKey(d,ab.woche),'1');
    const sub=blatt(dlg,'Wochenabschluss',(ab?'<p class="p696sp-klein">WOCHE '+esc(ab.woche_nr)+'</p>':'')+(vorher||'')+z.html+
      '<p class="p696sp-plus">'+(summe>=0?'+':'')+goldTxt(summe)+'</p><p class="p696sp-goldwort">GOLD</p>'+
      (s?.duell?.fordern_offen?'<p class="p696sp-mitte"><button type="button" class="p696sp-link" data-fordern2>Duell für Woche '+esc(s.duell.woche_nr)+' fordern</button></p>':''),null,'',refresh);
    sub.querySelector('.p696sp-blattfuss').insertAdjacentHTML('beforebegin','<button type="button" class="p696-btn primary p696sp-haupt" data-fertig>Weiter</button>');
    sub.querySelector('[data-fertig]').onclick=()=>sub.close();sub.querySelector('[data-zu]').textContent='Zurück';
    sub.querySelector('[data-fordern2]')?.addEventListener('click',()=>{sub.danach=()=>fordern(dlg,d,refresh,()=>{});sub.close();});
  }
  // 13 Duell fordern
  function fordern(dlg,d,refresh,msg){
    const du=states.get(d)?.duell;if(!du?.fordern_offen)return;
    const k=du.kandidaten||[],frei=k.filter(x=>x.darf&&!x.hat_duell),erst=frei.find(x=>x.revanche)||frei[0];
    const zeile=x=>{const unter=!x.darf?'hat diese Woche kein Duell':x.hat_duell?'hat schon ein Duell':x.revanche?'Revanche: letzte Woche '+km(x.revanche.a_meter)+' zu '+km(x.revanche.b_meter):'';
      return '<label class="'+(!x.darf||x.hat_duell?'aus':'')+'"><input type="radio" name="gegner" value="'+esc(x.id)+'"'+(x===erst?' checked':'')+(!x.darf||x.hat_duell?' disabled':'')+'><span>'+
        '<i class="p696sp-wahltext"><b>'+esc(x.name)+'</b>'+(unter?'<small>'+esc(unter)+'</small>':'')+'</i><b class="p696sp-km">'+km(x.meter)+' km</b></span></label>';};
    const vs=x=>'<div class="p696sp-vs"><div><b>Du</b><span>'+km(du.meter_vorwoche)+' km letzte Woche</span></div><b class="p696sp-vswort">VS</b><div><b data-vsname>'+esc(x?.name||'?')+'</b><span data-vskm>'+(x?km(x.meter)+' km letzte Woche':'')+'</span></div></div>';
    const sub=blatt(dlg,'Duell fordern','<p class="p696sp-klein">WOCHE '+esc(du.woche_nr)+' · BIS MONTAG, 23:59 UHR</p>'+vs(erst)+
      '<p>Es zählen die Laufkilometer von Montag bis Sonntag. Der Sieger bekommt '+goldTxt(du.gold?.sieg)+' Gold, der Verlierer verliert nichts.</p><p class="p696sp-klein">WEN FORDERST DU?</p>'+
      (k.length?'<div class="p696sp-wahl p696sp-duellwahl">'+k.map(zeile).join('')+'</div>':'<p>Gerade ist niemand in deiner Nähe frei.</p>')+
      '<p class="p696sp-hinweis">Zur Wahl stehen Spieler, die letzte Woche höchstens '+esc(du.gold?.abstand??5)+' Plätze von dir entfernt waren. Ablehnen kann niemand.</p>',
      frei.length?async f=>{const g=f.get('gegner');if(!g)throw new Error('Bitte einen Gegner wählen.');const r=await api2(d,'fordern',{gegner:g});
        const n=(k.find(x=>x.id===g)||{}).name;msg('Gefordert. Diese Woche läufst du gegen '+n+'.');states.get(d).duell=r.stand;}:null,
      erst?esc(erst.name)+' fordern':'',refresh);
    const form=sub.querySelector('form');
    form.insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Forderst du niemanden, bekommst du in der Nacht zum Dienstag einen Gegner zugeteilt.</p>');
    form.addEventListener('change',()=>{const x=k.find(y=>y.id===form.gegner?.value);if(!x)return;form.querySelector('[data-vsname]').textContent=x.name;
      form.querySelector('[data-vskm]').textContent=km(x.meter)+' km letzte Woche';const hb=sub.querySelector('.p696sp-haupt');if(hb)hb.textContent=x.name+' fordern';});
  }
  // Nur die letzte Auswahl dieses Kontos darf an die Gruppe gehen.
  function gruppenFoto(sub,uid){
    const input=sub.querySelector('input[name=foto]'),label=sub.querySelector('[data-fotoname]');
    const status=sub.querySelector('.p696sp-status'),leer=label.textContent;
    const entfernen=document.createElement('button');
    entfernen.type='button';entfernen.className='p696sp-link';entfernen.hidden=true;
    entfernen.textContent='Fotoauswahl verwerfen';
    (input.closest('label')||input).after(entfernen);
    let nr=0,bild=null,laedt=false;
    entfernen.onclick=()=>{
      ++nr;bild=null;laedt=false;input.value='';label.textContent=leer;
      entfernen.hidden=true;status.textContent='';input.focus();
    };
    input.addEventListener('change',async()=>{
      const aktuell=++nr;
      bild=null;laedt=true;entfernen.hidden=!input.files.length;label.textContent=leer;status.textContent='Foto wird vorbereitet …';
      try{
        const neu=await bildVorbereiten(input.files[0]);
        if(!sub.open||aktuell!==nr)return;
        if(!uid||uid!==P696Tracker.owner())throw new Error('Konto gewechselt. Öffne den Run Club erneut.');
        bild=neu?.bild||null;
        label.textContent=bild?'Foto gewählt · ändern':leer;
        status.textContent='';
      }catch(err){
        if(sub.open&&aktuell===nr)status.textContent=err.message;
      }finally{if(aktuell===nr)laedt=false;}
    });
    return async(d,aktion,p)=>{
      if(!uid||uid!==P696Tracker.owner())throw new Error('Konto gewechselt. Öffne den Run Club erneut.');
      if(laedt)throw new Error('Foto wird vorbereitet …');
      if(!bild&&input.files.length)throw new Error('Bitte wähle ein lesbares Foto.');
      if(!bild&&aktion==='aufgabe_hochladen')throw new Error('Bitte erst ein Foto wählen.');
      const controls=[input,entfernen,...sub.querySelectorAll('input[name=suche]:enabled,button[data-rein]:enabled,button[data-raus]:enabled')];
      controls.forEach(el=>el.disabled=true);
      status.textContent='Wird gespeichert …';
      try{
        return await P696Tracker.rpc('p696_spiel',{c:d.id,aktion,p:bild?{...p,foto:bild}:p},uid);
      }finally{controls.forEach(el=>el.disabled=false);status.textContent='';}
    };
  }
  // 29 Foto-Aufgabe
  function aufgabeBlatt(dlg,d,refresh,msg){
    const au=states.get(d)?.aufgabe;if(!au?.aufgabe)return;
    const uid=P696Tracker.owner(),vor=!!au.vor_start;
    const sub=blatt(dlg,'Foto-Aufgabe','<div class="p696sp-karte p696sp-aufgabe"><div><p class="p696sp-klein">'+(vor?'VOR DEM START':'WOCHE '+esc(au.woche_nr))+' · BIS SONNTAG, 23:59 UHR</p><b class="p696sp-aufgabetitel">'+esc(au.aufgabe.titel)+'</b><br><span>'+
        esc(au.aufgabe.text||'Mach ein Foto davon.')+' Du musst nicht dafür laufen.</span>'+(vor?'<br><b>'+NUR_DU+'</b>':'')+'</div>'+packSvg(au.stufe||'gold')+'</div>'+
      '<label class="p696sp-drop gross"><input type="file" name="foto" accept="image/*"><span data-fotoname>Foto aus der Galerie wählen</span></label>'+galerieHinweis()+
      '<p class="p696sp-hinweis">Alle Teilnehmer sehen das Foto im Verlauf.</p><div class="p696sp-karte p696sp-reihe"><span>Schon geschafft</span><b>'+esc(au.geschafft)+' von '+esc(au.teilnehmer)+'</b></div>',
      async()=>{const r=await speichern(d,'aufgabe_hochladen',{});if(!sub.open)return;msg('Hochgeladen.');
        if(r.pack)sub.danach=()=>packOeffnen(dlg,d,r.pack,refresh,msg);},'Hochladen und '+aufgabePack(au)+'-Pack öffnen',refresh);
    sub.querySelector('form').insertAdjacentHTML('beforeend','<p class="p696sp-fuss">'+(vor?'Dafür gibt es ein '+aufgabePack(au)+'-Pack, ohne Schatz und ohne Spielerkarte.':'Die Aufgabe bringt einmal pro Woche ein '+aufgabePack(au)+'-Pack.')+'</p>');
    sub.querySelector('[data-zu]').textContent='Zurück';sub.nurBeiAenderung=true;
    const speichern=gruppenFoto(sub,uid);
  }
  // Höchstens so viele Packs für gemeinsame Läufe je Woche (543), beides vom Server, das Trainingslager zählt nicht mit
  const gemZahl=(g,gem)=>{
    if(!Number.isInteger(g?.woche_max)||g.woche_max<=0||!Number.isInteger(g.woche_zahl)||g.woche_zahl<0)return '';
    const typ=g.woche_zahl===0||g.lager_woche===true?gem.stufe+' &amp; '+gem.gross+' diese Woche':'Gemeinsame Bonus-Packs diese Woche';
    return typ+': '+esc(g.woche_zahl)+'\u00a0von\u00a0'+esc(g.woche_max);
  };
  const lagerStand=(g,gem)=>g.lager_woche===true?
    '<p class="p696sp-hinweis p696sp-gut" data-lager-erhalten>Trainingslager ✓ · '+gem.lager+'-Pack extra erhalten</p>':'';
  const gemVoll=g=>Number(g?.woche_max)>0&&Number(g.woche_zahl)>=Number(g.woche_max)&&!g.pack_heute;
  // 32 Gemeinsamer Lauf: Suche statt langer Liste, Gewählte als Chips (R1, Punkt 8)
  async function gemeinsamBlatt(dlg,d,refresh,msg){
    const uid=P696Tracker.owner();
    const g=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'gemeinsam_stand',p:{}},uid);
    if(!dlg.open||uid!==P696Tracker.owner())return;
    function startErgaenzen(sub,mitHeute){
      const nachtrag=sub.querySelector('[data-startnachtrag]');
      nachtrag.onclick=async()=>{
        if(nachtrag.disabled||uid!==P696Tracker.owner())return;
        nachtrag.disabled=true;
        const aktuell=()=>sub.open&&dlg.open&&uid===P696Tracker.owner();
        const status=sub.querySelector('.p696sp-status');
        try{
          const offen=await P696Tracker.rpc('p696_startnachtrag',{c:d.id},uid);
          if(!aktuell())return;
          if(!offen.length){status.textContent='Kein bestätigter Screenshot-Lauf ohne Startzeit.';return;}
          const optionen=offen.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.tag.split('-').reverse().join('.')+' · '+(x.meter/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km · '+Math.floor(x.sekunden/60)+':'+String(x.sekunden%60).padStart(2,'0'))+'</option>').join('');
          const edit=blatt(sub,'Startzeit ergänzen','<label>Lauf<select name="lauf">'+optionen+'</select></label><label>Startzeit · deutsche Zeit<input type="time" step="60" name="start" required></label><p class="p696sp-hinweis">Übernimm die Uhrzeit aus deiner Aufzeichnung. Sie lässt sich nur einmal ergänzen.</p>',async f=>{
            if(!aktuell()||!edit.open)return false;
            if(!f.get('start'))throw Error('Bitte gib die Startzeit ein.');
            const r=await P696Tracker.rpc('p696_startnachtrag',{c:d.id,eid:f.get('lauf'),zeit:f.get('start')},uid);
            if(!aktuell()||!r?.ok)return false;
            sub.geaendert=true;status.textContent='Startzeit gespeichert.';
            if(!mitHeute)return;
            try{
              const neu=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'gemeinsam_stand',p:{}},uid);
              if(!aktuell())return;
              Object.assign(g,neu);
              for(const x of leute){const y=neu.mitspieler?.find(m=>m.id===x.id);if(y)Object.assign(x,y);}
              if(!g.start_fehlt)sub.querySelector('[data-startfehlt]')?.remove();
              zeichne();
            }catch{if(aktuell())status.textContent='Startzeit gespeichert. Öffne den gemeinsamen Lauf erneut.';}
          },'Startzeit speichern');
          edit.ohneNeuladen=true;
        }catch{if(aktuell())status.textContent='Läufe konnten nicht geladen werden. Bitte erneut versuchen.';}
        finally{if(aktuell())nachtrag.disabled=false;}
      };
    }
    if(g.lauf_heute!==true){
      const info=blatt(dlg,'Gemeinsamer Lauf','<p data-gemeinsam-hinweis>Nach deinem heutigen Lauf kannst du Mitläufer auswählen.</p><button type="button" class="p696sp-neben" data-startnachtrag>Startzeit ergänzen</button>');
      info.nurBeiAenderung=true;
      startErgaenzen(info,false);
      return;
    }
    const leute=(g.mitspieler||[]).slice().sort((a,b)=>(b.laeuft_heute-a.laeuft_heute)||String(a.name).localeCompare(b.name,'de')),mit=new Set((g.mein?.mit||[]).filter(id=>leute.some(x=>x.id===id)));
    const gem=gemStufen(states.get(d)?.spiel?.gemeinsam);
    const zaehler=gemZahl(g,gem);
    // Ab 517 zählt ein Foto nur für Läufe zur selben Zeit. Ein älterer Server liefert zeit_passt nicht, dann bleibt alles wie vorher.
    const andereZeit=x=>!g.start_fehlt&&x.laeuft_heute&&x.zeit_passt===false,min=Number(g.start_min)||0;
    const glatt=t=>String(t||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    const sub=blatt(dlg,'Gemeinsamer Lauf','<p>Mit wem bist du gelaufen? Jeder trägt seinen Lauf selbst ein, das Foto reicht einmal.'+(min?' Es zählt für alle, die zur selben Zeit gelaufen sind. Zwischen euren Starts liegen höchstens '+esc(min)+' Minuten.':'')+'</p>'+
      '<p class="p696sp-leise">'+gemSatz(g)+'</p>'+
      lagerStand(g,gem)+(zaehler?'<p class="p696sp-gemzahl" data-gemzahl><b>'+zaehler+'</b>'+(gemVoll(g)?'<br>Mehr Packs gibt es dafür diese Woche nicht.'+(g.lager_woche?'':' Das Trainingslager zählt extra.')+' Das Doppelpass-Pack bleibt möglich.':'')+'</p>':'')+
      (g.start_fehlt?'<p class="p696sp-hinweis p696sp-achtung" data-startfehlt>Für die gemeinsame Wertung fehlt deine Startzeit.</p>':'')+
      '<button type="button" class="p696sp-neben" data-startnachtrag>Startzeit ergänzen</button>'+
      ((g.abgedeckt||[]).length?'<p class="p696sp-hinweis p696sp-gut">'+esc(g.abgedeckt.join(', '))+' '+(g.abgedeckt.length===1?'hat':'haben')+' dich schon mit Foto eingetragen.'+(min&&!(g.gruppe>1)?' Es zählt, sobald eure Läufe zeitlich zusammenpassen.':'')+'</p>':'')+
      '<div class="p696sp-mitgewaehlt" data-gewaehlt role="group" aria-label="Gewählte Mitläufer"></div><p class="p696sp-hinweis p696sp-achtung" data-anderezeit role="status" hidden></p>'+
      '<label class="p696sp-suche">Mitspieler suchen<input type="search" name="suche" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Name eintippen" maxlength="60"></label>'+
      '<div data-treffer aria-live="polite"></div>'+
      '<label class="p696sp-drop"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+(g.mein?.foto?'Foto ist da · ändern':'Gemeinsames Foto aus der Galerie')+'</span></label>'+galerieHinweis()+
      '<div class="p696sp-karte p696sp-lager"><div class="p696sp-reihe">'+packSvg('gold')+'<div><b>Zu viert: Trainingslager</b><br><span>Ein Gold-Pack für jeden, einmal pro Woche'+(g.lager_woche?' (diese Woche schon geschafft)':'')+'. Zu zweit gibt es ein '+gem.stufe+'-Pack, ab '+gem.ab+' ein '+gem.gross+'-Pack.</span></div></div></div>'+
      '<p class="p696sp-hinweis">Ohne Foto zählt es, wenn einer von euch das Foto hochlädt oder eure Aufzeichnungen dieselbe Strecke zeigen.</p>',
      async f=>{if(!mit.size)throw new Error('Bitte mindestens einen Mitläufer wählen.');
        const r=await speichern(d,'gemeinsam',{mit:[...mit],...(EX?EX.doppelpassFeld(f):{})});if(!sub.open)return;
        const pk=(r.packs||[]).find(x=>!x.tag||!r.tag||x.tag===r.tag),da=(r.mitspieler||[]).filter(x=>mit.has(x.id));
        msg(pk?'Eingetragen. Dein Bonus-Pack wartet.':r.gruppe>1&&gemVoll(r)?'Eingetragen. Ein Pack gibt es dafür nicht mehr, du hattest diese Woche schon '+Number(r.woche_max)+'.':r.start_fehlt||da.length&&da.every(andereZeit)?'Eingetragen. Ein Pack gibt es dafür nicht, weil eure Läufe nicht zur selben Zeit waren oder eine Startzeit fehlt.':'Eingetragen. Das Pack kommt, sobald das Foto da ist oder die Strecke passt.');
        if(pk)sub.danach=()=>packOeffnen(dlg,d,pk,refresh,msg);},'Übernehmen',refresh);
    startErgaenzen(sub,true);
    sub.nurBeiAenderung=true;
    sub.querySelector('form').insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Das Bonus-Pack kommt zusätzlich zum Pack für den Lauf.</p>');
    const suche=sub.querySelector('input[name=suche]'),treffer=sub.querySelector('[data-treffer]'),chips=sub.querySelector('[data-gewaehlt]');
    const plus='<span class="p696sp-chipzeichen" aria-hidden="true">+</span>';
    const zeichne=()=>{
      const frei=leute.filter(x=>!mit.has(x.id)),q=glatt(suche.value);
      chips.innerHTML=leute.filter(x=>mit.has(x.id)).map(x=>'<input type="hidden" name="mit" value="'+esc(x.id)+'"><button type="button" class="p696sp-mitchip an" data-raus="'+esc(x.id)+'" aria-label="'+esc(x.name)+' entfernen">'+esc(x.name)+'<span class="p696sp-chipzeichen" aria-hidden="true">×</span></button>').join('')||'<p class="p696sp-hinweis">Noch niemand gewählt.</p>';
      const wer=leute.filter(x=>mit.has(x.id)&&andereZeit(x)).map(x=>x.name),hin=sub.querySelector('[data-anderezeit]');
      hin.hidden=!!g.start_fehlt||!wer.length;hin.textContent=hin.hidden?'':aufzaehlung(wer)+(wer.length===1?' ist':' sind')+' nicht zur selben Zeit gelaufen wie du, oder die Startzeit fehlt. Zusammen zählt das Foto dann nicht für euch.';
      if(q){
        // Treffer zuerst am Wortanfang, dann mitten im Namen; höchstens sechs, damit das Blatt ruhig bleibt
        const wo=x=>{const n=glatt(x.name);return n.split(/\s+/).some(w=>w.startsWith(q))||n.startsWith(q)?0:n.includes(q)?1:9;};
        const alle=frei.map(x=>[wo(x),x]).filter(([w])=>w<9).sort((a,b)=>a[0]-b[0]).map(([,x])=>x),l=alle.slice(0,6);
        treffer.innerHTML=l.length?'<div class="p696sp-treffer">'+l.map(x=>'<button type="button" data-rein="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><small>'+(!x.laeuft_heute?'heute noch kein Lauf':andereZeit(x)?'heute gelaufen, andere Zeit':'heute gelaufen')+'</small></button>').join('')+'</div>'+
          (alle.length>6?'<p class="p696sp-hinweis">Noch '+(alle.length-6)+' weitere. Tipp ein paar Buchstaben mehr.</p>':''):
          '<p class="p696sp-hinweis">'+(leute.some(x=>mit.has(x.id)&&glatt(x.name).includes(q))?'Schon gewählt.':'Niemand in der Runde heißt so.')+'</p>';
      }else{
        const h=frei.filter(x=>x.laeuft_heute&&!andereZeit(x)).slice(0,6);
        treffer.innerHTML=h.length?'<p class="p696sp-klein">'+(min&&!g.start_fehlt?'ZUR SELBEN ZEIT GELAUFEN':'HEUTE GELAUFEN')+'</p><div class="p696sp-mitgewaehlt">'+h.map(x=>'<button type="button" class="p696sp-mitchip" data-rein="'+esc(x.id)+'">'+plus+esc(x.name)+'</button>').join('')+'</div>':'';
      }
    };
    const rein=id=>{mit.add(id);suche.value='';sub.querySelector('.p696sp-status').textContent='';zeichne();};
    sub.addEventListener('click',e=>{
      const b=e.target.closest('[data-rein],[data-raus]');if(!b||b.disabled||suche.disabled)return;
      const getippt=!!suche.value;
      if(b.dataset.rein){rein(b.dataset.rein);if(getippt)suche.focus();else chips.querySelector('button:last-child')?.focus({preventScroll:true});}
      else{mit.delete(b.dataset.raus);zeichne();(chips.querySelector('button')||suche).focus({preventScroll:true});}
    });
    suche.addEventListener('input',zeichne);
    // Eingabetaste nimmt den ersten Treffer und schickt das Blatt nicht ab
    suche.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const b=suche.value.trim()&&treffer.querySelector('[data-rein]');if(b)rein(b.dataset.rein);else suche.blur();});
    zeichne();
    EX?.doppelpassWahl(sub,g);
    const speichern=gruppenFoto(sub,uid);
  }
  // Foto aus dem Verlauf (Foto-Aufgabe, gemeinsamer Lauf). Die Spielleitung kann es streichen.
  async function fotoBlatt(dlg,d,ref,titel,refresh,msg,ausloeser){
    const uid=P696Tracker.owner();
    const aktuell=()=>uid&&uid===P696Tracker.owner()&&dlg.open&&dlg.contains(ausloeser)&&ausloeser.dataset.ref===ref;
    if(!aktuell())return;
    let r;const leit=states.get(d)?.spielleitung;
    try{r=await api2(d,'foto',{ref});}
    catch(e){
      if(!aktuell())return;
      if(!/Foto unbekannt/.test(e.message))throw e;
      // Inzwischen gestrichen oder ersetzt: die Seite ist alt, also gleich neu holen statt sie noch einmal antippen zu lassen
      msg('Dieses Foto gibt es nicht mehr.');if(dlg.querySelector('[data-frisch]'))setTimeout(()=>void frischNeu().catch(()=>{}),200);else await refresh?.();return null;
    }
    if(!aktuell())return;
    if(/^data:image\/jpeg;base64,/.test(r?.foto)){
      const bild=new Image();bild.src=r.foto;
      try{await bild.decode()}catch{if(aktuell())msg('Foto konnte nicht geladen werden. Bitte erneut versuchen.');return}
      if(!aktuell())return;
    }
    const sub=blatt(dlg,'Foto',(r?.foto&&/^data:image\/jpeg;base64,/.test(r.foto)?'<p>'+esc(titel||'')+'</p><img class="p696sp-bild" alt="'+esc(titel||'Foto')+'" src="'+esc(r.foto)+'">':'<p>Das Foto ist nicht mehr gespeichert.</p>')+
      (leit?'<label>Grund, falls du es streichst<input name="grund" maxlength="300" autocomplete="off"></label><p class="p696sp-hinweis">Streichen nimmt das Bonus-Pack zurück und steht mit Grund im Verlauf.</p>':''),
      leit?async f=>{const gr=String(f.get('grund')||'').trim();if(gr.length<3)throw new Error('Bitte kurz begründen, warum gestrichen wird.');await api2(d,'foto_streichen',{ref,grund:gr});msg('Gestrichen.');}:null,leit?'Foto streichen':'',refresh);
    sub.querySelector('[data-zu]').textContent='Zurück';sub.nurBeiAenderung=true;  // nur ansehen lädt nichts neu (24.12.2026)
    if(!leit&&r?.foto&&!String(ref).endsWith(P696Tracker.owner()))meldenAnbieten(sub,dlg,d,{ref,name:titel||'',bild:r.foto},msg);
    return sub;
  }
  // Spielleitung: Foto-Aufgabe festlegen. Welche Wochen gehen, was dort schon steht und welches Pack es gibt, sagt der Server (wochen, 527).
  const plusTage=(tag,n)=>new Date(new Date(tag+'T12:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);
  function aufgabeWochen(au){
    if(Array.isArray(au?.wochen))return au.wochen;
    return au?.woche?[{woche:au.woche,nr:au.woche_nr,stufe:'gold',...au.aufgabe},{woche:plusTage(au.woche,7),nr:au.woche_nr+1,stufe:'gold',...au.naechste}]:[];
  }
  async function aufgabeSetzen(dlg,d,refresh,msg){
    const uid=P696Tracker.owner(),au=await api2(d,'aufgabe').catch(()=>null)||states.get(d)?.aufgabe||{},wochen=aufgabeWochen(au);
    if(!dlg.open||uid!==P696Tracker.owner())return;
    if(!wochen.length)throw new Error('Für diese Runde lässt sich keine Foto-Aufgabe mehr festlegen.');
    // Vorgewählt ist die erste Woche ohne Aufgabe, sonst die laufende
    const von=x=>x.slice(8)+'.'+x.slice(5,7)+'.',name=w=>w.nr<1?'Vor dem Start':au.vor_start?'Woche '+w.nr:w.woche===au.woche?'Diese Woche':'Nächste Woche',erste=wochen.find(w=>!w.titel)||wochen[0];
    const sub=blatt(dlg,'Foto-Aufgabe festlegen','<div class="p696sp-seg p696sp-wochenwahl" role="radiogroup" aria-label="Woche">'+wochen.map(w=>'<label><input type="radio" name="woche" value="'+esc(w.woche)+'"'+(w===erste?' checked':'')+'><span>'+esc(name(w))+
        '<small>'+esc(von(w.woche))+' bis '+esc(von(plusTage(w.woche,6)))+'</small></span></label>').join('')+'</div><p class="p696sp-hinweis" data-steht aria-live="polite" hidden></p>'+
      '<label>Ort oder Motiv<input name="titel" maxlength="80" required autocomplete="off" placeholder="Der Kirchturm"></label><label>Kurz erklären (freiwillig)<input name="text" maxlength="300" autocomplete="off" placeholder="Mach ein Foto davon."></label>'+
      '<p class="p696sp-hinweis" data-packhinweis></p>',
      async f=>{await api2(d,'aufgabe_setzen',{woche:f.get('woche'),titel:String(f.get('titel')||'').trim(),text:String(f.get('text')||'').trim()});msg('Foto-Aufgabe gespeichert.');},'Speichern',refresh);
    const form=sub.querySelector('form'),steht=sub.querySelector('[data-steht]'),entwurf=new Map();let jetzt=null;
    const zeigen=()=>{
      // Angefangenes bleibt bei seiner Woche, wenn man hin und her schaltet
      if(jetzt)entwurf.set(jetzt.woche,{titel:form.elements.titel.value,text:form.elements.text.value});
      jetzt=wochen.find(w=>w.woche===form.elements.woche.value)||erste;
      const e=entwurf.get(jetzt.woche)||jetzt;form.elements.titel.value=e.titel||'';form.elements.text.value=e.text||'';
      steht.hidden=!jetzt.titel;steht.textContent=jetzt.titel?'Für diese Woche steht schon: „'+jetzt.titel+'“. Speichern ersetzt sie.':'';
      sub.querySelector('[data-packhinweis]').textContent=jetzt.nr<1?'Bis Sonntag, '+von(plusTage(jetzt.woche,6))+', kann jeder ein Foto hochladen und bekommt ein '+aufgabePack(jetzt)+'-Pack, ohne Schatz und ohne Spielerkarte. Dazu steht in der App: „'+NUR_DU+'“':
        'Jeder kann einmal pro Woche ein Foto hochladen und bekommt ein '+aufgabePack(jetzt)+'-Pack. Die Aufgabe steht im Verlauf.';
    };
    sub.querySelectorAll('input[name=woche]').forEach(x=>x.addEventListener('change',zeigen));zeigen();
    return sub;
  }

  // Vier Listen zum Aufklappen (Woche und Gesamt gleich)
  const listenDetails=l=>LISTEN.map(([k,t])=>(l[k]||[]).length?'<details class="p696sp-karte"><summary>'+esc(t)+'</summary><ol class="p696sp-tabelle">'+(l[k]||[]).map(x=>'<li class="'+(x.meins?'ich':'')+'"><span class="p696sp-pos">'+esc(x.platz)+'</span><span class="p696sp-name">'+(x.meins?'<b>Du</b>':esc(x.name))+'</span><b>'+wertTxt(k,x.wert)+(x.gold?'<small class="p696sp-lgold">'+goldTxt(x.gold)+' Gold</small>':'')+'</b></li>').join('')+'</ol></details>':'').join('');
  // Eigene Zeile unter jeder Liste. Was noch in Prüfung ist, steht mit Hinweis da, statt leer zu bleiben (R1, Punkt 10)
  function duZeile(k,ich,pr){
    const w=pr?.[k],besser=w!=null&&(k==='km'||k==='minuten'?Number(w)>0:!ich||Number(w)<Number(ich.wert)),e=k==='minuten'?' Minuten':'';
    return (ich?'Du: Platz '+esc(ich.platz)+' · '+wertTxt(k,ich.wert):besser?'Du: '+wertTxt(k,w)+e:'Du: noch kein Wert')+
      (besser?'<span class="p696sp-spaeter">'+(ich?(k==='km'||k==='minuten'?'dazu ':'')+wertTxt(k,w)+e+' ':'')+(k==='minuten'?'zählen':'zählt')+' nach der Prüfung</span>':'');
  }
  // 0.99.660: Gesamtlisten über die ganze Runde. Gold nur bei 5 und 10 km (Endwertung, doppelt), nach dem Ende die ersten drei als Endstand.
  function gesamtHtml(g,fest){
    if(!g)return '<p>Die Gesamtlisten laden gerade nicht. Versuch es gleich noch einmal.</p>';
    const l=g.listen||{},pod=g.podest||{},preise=(g.preise||[]).map(goldTxt),pt=preise.length>1?preise.slice(0,-1).join(', ')+' und '+preise[preise.length-1]:preise.join('');
    const tag=x=>esc(datumLang(String(x).slice(0,10)));
    const karte=([k,t])=>{const li=l[k]||[],ich=li.find(x=>x.meins),p=pod[k]||[];
      const oben=g.fertig?(p.length?'<ol class="p696sp-podest">'+p.map(x=>'<li><span class="p696sp-pos">'+esc(x.platz)+'</span><span class="p696sp-name">'+(x.meins?'<b>Du</b>':esc(x.name))+'</span><b>'+wertTxt(k,x.wert)+'</b></li>').join('')+'</ol>':'<b>niemand</b>')
        :'<b>'+(li[0]?'1. '+esc(li[0].name)+' · '+wertTxt(k,li[0].wert):'noch niemand')+'</b>';
      return '<div class="p696sp-karte"><span>'+esc(t)+'</span>'+oben+'<small>'+duZeile(k,ich,g.pruefung)+'</small></div>';};
    return '<p class="p696sp-klein">'+(fest?'ENDSTAND':g.fertig?'VORLÄUFIGER STAND':'GESAMTWERTUNG')+' · '+tag(g.von).toUpperCase()+' BIS '+tag(g.bis).toUpperCase()+'</p>'+
      '<div class="p696sp-wochenkarten" data-gesamt>'+LISTEN.map(karte).join('')+'</div>'+
      '<p class="p696sp-hinweis">Alle Wochen zusammen. Kilometer und Minuten zählen alle Wochen, bei 5 und 10 km zählt die beste Zeit. Nach dem '+tag(g.bis)+' bekommen die besten '+preise.length+' bei 5 und 10 km '+pt+' Gold, das Doppelte der Woche. Laufkilometer und Trainingsminuten bringen hier kein Gold. In den Minuten zählen höchstens '+esc(g.sport_tag_max??90)+' Minuten anderer Sport am Tag.</p>'+
      listenDetails(l);
  }

  // 06 Tabelle: Gold mit Podest, Woche (vier Wochenlisten und Gesamt) und Duell
  function wochenKarten(wo){
    if(!wo)return '<p role="status">Wochenwertung gerade nicht verfügbar.</p>';
    return '<p class="p696sp-lbl">Woche '+esc(wo.woche_nr??'')+(wo.abgeschlossen?' · abgeschlossen':'')+'</p><div class="p696sp-wochenkarten rc-week">'+LISTEN.map(([k,t])=>{
      const li=wo.listen?.[k]||[],eins=li[0],ich=li.find(x=>x.meins),du=duZeile(k,ich,wo.pruefung);
      const zahl=x=>k==='km'?(x.wert/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km':wertTxt(k,x.wert)+(k==='minuten'?' min':'');
      const head='<span class="rc-week-caption">'+esc(t)+'</span>'+
        (eins?portrait({id:eins.spieler,name:eins.name})+'<b>'+esc(eins.name)+'</b><strong>'+zahl(eins)+'</strong>':'<b>noch niemand</b>')+
        (du==='Du: noch kein Wert'?'':'<small>'+du+'</small>');
      if(!eins)return '<div class="p696sp-karte rc-empty">'+head+'</div>';
      return '<details class="p696sp-karte"><summary>'+head+'</summary><ol class="p696sp-tabelle">'+li.map(x=>'<li class="'+(x.meins?'ich':'')+'"><span class="p696sp-pos">'+esc(x.platz)+'</span><span class="p696sp-name">'+(x.meins?'<b>Du</b>':esc(x.name))+'</span><b>'+zahl(x)+(x.gold?'<small class="p696sp-lgold">'+goldTxt(x.gold)+' Gold</small>':'')+'</b></li>').join('')+'</ol></details>';
    }).join('')+'</div>';
  }
  function duellKarte(du){
    const m=duellSicht(du?.mein);
    return m&&!m.freilos?'<div class="p696sp-duell2"><p class="p696sp-lbl">Dein Duell</p><span class="p696sp-leise klein">'+(duellFrist(du)?duellFrist(du)+' · ':'')+goldTxt(du.gold?.sieg)+' Gold</span>'+meinVergleich(m)+'</div>':m?'<div class="p696sp-k"><b>Freilos</b> · '+goldTxt(du.gold?.freilos)+' Gold</div>':
        du?.fordern_offen?'<div class="p696sp-k p696sp-zeile zwischen"><div><b>Noch kein Duell</b><span class="p696sp-leise">Fordern geht bis heute 23:59 Uhr.</span></div><button type="button" class="p696sp-knopf an" data-spiel="fordern">Fordern</button></div>':'';
  }
  // Podest und Liste der Gold-Tabelle, auch für „Vor dem Start“ (dort nur, wer schon Gold hat)
  function laufprofil(s,x,id,withName){
    const position=1+s.tabelle.zeilen.filter(r=>Number.isFinite(r.meter)&&r.meter>x.meter).length;
    const kmText=(x.meter/1000).toLocaleString('de-DE',{maximumFractionDigits:3});
    return '<section class="rc-athlete">'+(withName?'<div class="rc-athlete-name">'+portrait({id,name:x.name},'gross')+
      '<h4>'+esc(x.name)+'</h4></div>':'')+'<strong>'+kmText+' <small>km</small></strong>'+
      '<div>'+(x.meter>0?'<span>Platz '+position+' · Kilometer</span>':'')+
      (Number.isFinite(x.gold)?'<span>'+goldTxt(x.gold)+' Gold</span>':'')+'</div></section>';
  }
  function clubSpitze(rows){
    return '<div class="p696sp rc-spitze"><p class="p696sp-lbl">Gold · Top 3</p>'+goldListe(rows.filter(x=>+x.platz<=3))+'</div>';
  }
  function goldListe(z,distance=false,sortierbar=false,jugendWert=null){
    const bild=(x,klasse='')=>jugendWert?'<i aria-hidden="true" class="p696sp-sf p696sp-portrait '+klasse+'">'+esc(kuerzel(x.name)||'·')+'</i>':portrait({id:x.spieler,name:x.name},klasse);
    const value=x=>jugendWert?esc(jugendWert(x)):distance?(x.meter/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km':goldTxt(x.gold);
    const decisive=new Set();
    if(!distance)z.forEach((x,i)=>{
      const prev=z[i-1];
      if(prev&&+prev.gold===+x.gold&&+prev.platz!==+x.platz&&Number.isFinite(prev.meter)&&Number.isFinite(x.meter)&&prev.meter!==x.meter)decisive.add(+x.gold);
    });
    const extra=x=>decisive.has(+x.gold)&&Number.isFinite(x.meter)?'<small class="rc-rank-km">'+rangKm(x.meter)+'</small>':'';
    const ich=z.find(x=>x.meins),vor=ich?z.filter(x=>x.platz<ich.platz).sort((a,b)=>b.platz-a.platz)[0]:null;
    const name=x=>jugendWert?esc(x.name):x.meins?'<b>Du</b>':esc(x.name);
    // Bei geteilten Medaillenrängen suggerieren unterschiedlich hohe Stufen eine falsche Reihenfolge.
    const shared=z.slice(1,4).some((x,i)=>+x.platz<=3&&+x.platz===+z[i].platz);
    const offset=shared?0:3;
    const drei=z.slice(0,3),podest=[drei[1],drei[0],drei[2]].filter(Boolean);
    const zeile=x=>'<li '+(jugendWert?'data-jws="'+esc(x.spieler)+'" tabindex="0" role="button" ':'')+'data-rank="'+esc(x.platz)+'" class="'+(x.meins?'ich':'')+'"><b class="p696sp-pos2">'+esc(x.platz)+'</b>'+bild(x)+'<span>'+(x.meins?'<b>Du</b>'+(vor&&!distance?' · noch '+goldTxt(vor.gold-x.gold+1)+' bis Platz '+esc(vor.platz):''):esc(x.name))+'</span><b>'+value(x)+extra(x)+'</b></li>';
    const schalter=sortierbar&&z.length>1;
    const anordnung=schalter?'<button type="button" data-rank-sort aria-label="Letzte Plätze zuerst" aria-pressed="false"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4"/></svg></button>':'';
    return anordnung+(shared?'':'<div class="p696sp-podest2'+(distance?' is-distance':'')+'">'+podest.map(x=>{const f=x===drei[0]?'gold':x===drei[1]?'silber':'bronze';
      return '<div '+(jugendWert?'data-jws="'+esc(x.spieler)+'" tabindex="0" role="button" ':'')+'class="p696sp-stufe '+f+(x.meins?' ich':'')+'">'+bild(x,f+' gross')+'<span class="p696sp-pname">'+name(x)+'</span><div class="p696sp-sockel"><b>'+esc(x.platz)+'</b><span>'+value(x)+'</span>'+extra(x)+'</div></div>';}).join('')+'</div>')+
      (schalter&&offset?'<template data-rank-top>'+drei.map(zeile).join('')+'</template>':'')+
      (z.length>offset||schalter?'<ol class="p696sp-liste2'+(shared?' rc-shared':'')+'"'+(z.length<=offset?' style="display:none"':'')+'>'+z.slice(offset).map(zeile).join('')+'</ol>':'');
  }
  function rangSortieren(btn,umgekehrt,animiert){
    const sec=btn.closest('[data-spiel-tabelle]'),liste=sec.querySelector('.p696sp-liste2');
    if(!liste||btn.getAttribute('aria-pressed')===String(umgekehrt))return;
    const podest=sec.querySelector('.p696sp-podest2'),oben=sec.querySelector('[data-rank-top]')?.content;
    const bewegen=animiert&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const vorher=new Map();
    if(bewegen)for(const li of liste.children){
      vorher.set(li,li.getBoundingClientRect().top);
      li._rangBewegung?.cancel();
    }
    if(podest)podest.style.display=umgekehrt?'none':'';
    if(oben&&umgekehrt)liste.prepend(oben);
    if(oben&&!umgekehrt)for(const li of [...liste.children])if(+li.dataset.rank<=3)oben.append(li);
    // Nur Reihenfolge ändern, bei Gleichstand die ursprüngliche Reihenfolge behalten.
    const richtung=umgekehrt?-1:1;
    const zeilen=[...liste.children].sort((a,b)=>richtung*(a.dataset.rank-b.dataset.rank));
    liste.append(...zeilen);
    liste.style.display=zeilen.length?'':'none';
    btn.setAttribute('aria-pressed',String(umgekehrt));
    if(!bewegen)return;
    const danach=zeilen.map(li=>li.getBoundingClientRect().top);
    // Lange Listen nicht über die ganze Seite fliegen lassen. Kurze Wege
    // bleiben exakt, neu eingeblendete Zeilen klappen am Ziel ein.
    zeilen.forEach((li,i)=>{
      const weg=vorher.has(li)?vorher.get(li)-danach[i]:0;
      const dy=Math.max(-144,Math.min(144,weg));
      if(!li.animate||danach[i]>innerHeight+150||danach[i]<-150)return;
      li._rangBewegung=li.animate([
        {transform:'perspective(540px) translateY('+dy+'px) rotateX('+(dy<0?48:-48)+'deg)',opacity:.18},
        {transform:'perspective(540px) translateY(0) rotateX(0deg)',opacity:1}
      ],{duration:390,delay:Math.min(i,7)*23,fill:'backwards',easing:'cubic-bezier(.2,.82,.22,1)'});
    });
    if(podest&&!umgekehrt)podest.animate?.([
      {transform:'perspective(680px) rotateX(-20deg) translateY(16px)',opacity:0},
      {transform:'none',opacity:1}
    ],{duration:390,easing:'cubic-bezier(.2,.82,.22,1)'});
  }
  const turnierStand=new WeakMap(),turnierLaedt=new WeakSet();
  function turnierErlaubt(d,s){
    return d.jugendschutz===false&&(d.teilnahme&&s.teilnahme||spielerBlick(d,s))&&s.tabTab==='duell';
  }
  function turnierPlatz(d,s){
    if(!turnierErlaubt(d,s))return '';
    const alt=turnierStand.get(s);
    return alt?.html&&alt.uid===P696Tracker.owner()&&alt.rolle===window.svRole?.()&&alt.c===d.id?'<div data-turnier-platz>'+alt.html+'</div>':'<div data-turnier-platz hidden></div>';
  }
  async function turnierLaden(dlg,d,s){
    const platz=dlg.querySelector('[data-turnier-platz]'),uid=P696Tracker.owner(),c=d.id;
    if(!platz||!uid||!s||!turnierErlaubt(d,s)||turnierLaedt.has(platz)||typeof P696Turnier==='undefined'||typeof P696Turnier.html!=='function')return;
    turnierLaedt.add(platz);
    const rolle=window.svRole?.();
    const data=await P696Tracker.rpc('p696_turnier',{c},uid);
    if(!dlg.open||!platz.isConnected||!dlg.contains(platz)||states.get(d)!==s||c!==d.id||!turnierErlaubt(d,s)||uid!==P696Tracker.owner()||rolle!==window.svRole?.())return;
    const html=data?P696Turnier.html(data):'';
    const offen=platz.querySelector('details')?.open;
    turnierStand.set(s,{uid,html,rolle,c});
    platz.innerHTML=html||'';
    platz.hidden=!html;
    if((offen||s.cupStart||data?.siegerpacks?.length)&&platz.querySelector('details')){
      platz.querySelector('details').open=true;
      if(s.cupStart){s.cupStart=false;platz.scrollIntoView({block:'start'})}
    }
    for(const btn of platz.querySelectorAll('[data-cup-pack]'))btn.onclick=async()=>{
      const valid=()=>dlg.open&&platz.isConnected&&dlg.contains(platz)&&states.get(d)===s&&uid===P696Tracker.owner()&&rolle===window.svRole?.()&&turnierErlaubt(d,s);
      if(!valid()||btn.disabled)return;
      btn.disabled=true;
      try{
        const r=await P696Tracker.rpc('p696_turnier_pack',{c,p_id:btn.dataset.cupPack},uid);
        if(!valid())return;
        if(!r||!Object.hasOwn(SONDER,r.sonderkarte))throw Error();
        const unique=unikatSerie.findIndex(([id])=>id===r.bomber_unikat);
        btn.textContent=btn.textContent.replace('Öffnen','Ansehen');
        turnierStand.delete(s);
        blatt(dlg,'Legenden-Pack','<div class="p696sp-spielkarte sonder '+patchTon(r.sonderkarte)+'">'+heimdruck(r.sonderkarte)+'</div>'+
          (unique>=0?'<div class="p696sp-spielkarte ub-fund">'+unikatDruck(unique)+'</div>':'')+'<p>In Mörlini gesammelt</p>');
      }catch{if(valid())platz.querySelector('[role=status]').textContent='Pack erneut versuchen.'}
      finally{btn.disabled=false}
    }
  }
  function tabelleHtml(d,s){
    const optionen=winterPreise(d)?'<button type="button" class="p696sp-preise" data-spiel="preise" aria-label="'+winterPreisTitel()+'"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>':'';
    const titel=kopf('','Tabelle',ichKnopf+optionen);
    // Vor dem Start gibt es noch keine Woche und kein Duell, nur Goldliste und Angemeldete
    if(s.spiel?.vor_start)return '<div class="p696sp p696sp-seite" data-spiel-tabelle data-frisch="tabelle">'+titel+vorstartListen(s)+'</div>';
    const z=s.tabelle?.zeilen||[];
    const tab=s.tabTab||'gold',wo=s.woche,du=s.duell;
    const reiter='<div class="p696sp-seg3 p696sp-ranks" role="tablist" aria-label="Tabelle">'+[['gold','Gold'],['km','km'],['woche','Woche'],['duell','Duell']].map(([k,t])=>
      '<button type="button" role="tab" class="'+(tab===k?'an':'')+'" aria-selected="'+(tab===k)+'" tabindex="'+(tab===k?'0':'-1')+'" data-spiel="tabtab" data-tab="'+k+'">'+t+'</button>').join('')+'</div>';
    let inhalt='';
    if(tab==='gold'){
      if(!z.length)inhalt='<div class="p696sp-k"><p>Noch steht niemand in der Tabelle.</p></div>';
      else{
        inhalt=goldListe(z,false,true)+
          '<p class="p696sp-leise klein">Gold aus Packs, Schätzen, Squad, Wochenwertung und Duell. Bei Gleichstand stehen mehr Laufkilometer vorn.</p>';
      }
    }else if(tab==='km'){
      const sorted=z.filter(x=>Number.isFinite(+x.meter)&&+x.meter>0).sort((a,b)=>b.meter-a.meter);
      let rank=0;
      const rows=sorted.map((x,i)=>{
        if(!i||+x.meter!==+sorted[i-1].meter)rank=i+1;
        return {...x,platz:rank};
      });
      inhalt=rows.length?goldListe(rows,true,true):'<p class="p696sp-leise">Noch keine Kilometer in dieser Challenge.</p>';
    }else if(tab==='woche'){
      const l=wo?.listen||{},preise=(wo?.preise||[]).map(goldTxt),pt=preise.length>1?preise.slice(0,-1).join(', ')+' und '+preise[preise.length-1]:preise.join('');
      const ws=s.wsicht==='gesamt'?'gesamt':'woche';
      const umschalter='<div class="p696sp-seg p696sp-wsicht" role="tablist" aria-label="Zeitraum">'+[['woche','Diese Woche'],['gesamt','Gesamt']].map(([k,t])=>
        '<button type="button" role="tab" class="'+(ws===k?'an':'')+'" aria-selected="'+(ws===k)+'" tabindex="'+(ws===k?'0':'-1')+'" data-spiel="wsicht" data-wsicht="'+k+'">'+t+'</button>').join('')+'</div>';
      if(ws==='gesamt')inhalt=umschalter+gesamtHtml(s.gesamt,s.endstand?.fest);
      else inhalt=umschalter+wochenKarten(wo)+
        '<details class="rc-week-rules"><summary>Gold &amp; Regeln</summary><p class="p696sp-leise klein">Die besten '+preise.length+' jeder Liste bekommen nach Sonntag '+pt+' Gold. Gleicher Wert, gleicher Platz. In den Minuten zählen höchstens '+esc(wo?.sport_tag_max??90)+' Minuten anderer Sport am Tag.</p></details>';
    }else{
      const praemien=[['sieg','Sieg'],['gleich','Gleichstand je'],['freilos','Freilos']]
        .filter(([key])=>Number.isFinite(du?.gold?.[key]))
        .map(([key,label])=>label+' '+goldTxt(du.gold[key])+' Gold');
      inhalt=!du?'<p role="status">Duelle gerade nicht verfügbar.</p>'+turnierPlatz(d,s):(s.vorschau?'':duellKarte(du))+turnierPlatz(d,s)+
        '<p class="p696sp-lbl">Alle Duelle · Woche '+esc(du?.woche_nr??'')+'</p>'+((du?.alle||[]).length?'<ul class="p696sp-liste p696sp-duelle">'+du.alle.map(x=>'<li class="'+(x.meins?'ich':'')+'">'+
          (x.art==='freilos'?'<span>'+esc(x.a)+'</span><b>Freilos</b>':duellBalken(x.a_meter,x.b_meter,x.a||'Ausgetreten',x.b||'Ausgetreten',x.a_id,x.b_id,x.id)+(x.art==='gefordert'?'<small>gefordert</small>':'' ))+'</li>').join('')+'</ul>':
          '<div class="p696sp-k"><p>'+(du?.gelost?'Diese Woche gibt es keine Duelle.':'Die Paarungen stehen ab Dienstag fest.')+'</p></div>')+
        '<details class="rc-week-rules"><summary>'+(praemien.length?'Gold &amp; Regeln':'Regeln')+'</summary>'+
        (praemien.length?'<p>'+praemien.join(' · ')+'</p>':'')+
        '<p>Im Wochenduell zählen die Laufkilometer. Wer mitten in der Woche pausiert, gibt sein Duell ab.</p></details>';
    }
    // Das Ende des Laufzeitraums ist keine Bestätigung der Wertung.
    const hinweis=s.spiel?.vorbei?s.endstand?.fest?'<p class="p696sp-hinweis" data-endstand>Endstand. Daran ändert sich nichts mehr.</p>':'<p class="p696sp-hinweis" data-wertung-offen>Vorläufige Wertung. Korrekturen können die Platzierung noch ändern.</p>':'';
    return '<div class="p696sp p696sp-seite" data-spiel-tabelle'+(s.spiel?.vorbei?'':' data-frisch="tabelle"')+'>'+titel+reiter+hinweis+inhalt+'</div>';
  }

  // Mit Vertrauen vorab (498) ist Melden die Kontrolle der Runde: bei jedem Eintrag anderer als richtiger Knopf (R1, Punkt 1). Wer gemeldet hat, sieht nur die Spielleitung.
  const fahne='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/></svg>';
  const meldbar=(s,x)=>!x.meins&&x.status!=='gestrichen'&&!!s.teilnahme;
  const meldeKnopf=(s,x,id)=>!meldbar(s,x)?'':x.gemeldet?'<span class="p696sp-gemeldet">'+fahne+'Gemeldet</span>':
    '<button type="button" class="p696sp-melden" data-spiel="melden" data-id="'+esc(id)+'" aria-label="Eintrag von '+esc(x.name)+' melden">'+fahne+'</button>';
  // Erst nach der Serverbestätigung direkt über dem zugehörigen Bild.
  const reaktionsEffekte=new WeakMap();
  function reaktionsMoment(post,icon){
    if(!post?.isConnected||document.hidden||!post.closest('dialog[open]'))return;
    reaktionsEffekte.get(post)?.();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    try{
      if(typeof svHaptic==='function')svHaptic('light');
      else if(localStorage.getItem('svHaptik')!=='aus')navigator.vibrate?.(12);
    }catch{}
    const bild=post.querySelector(':scope > img,.p696sp-vorfoto img,.rc-effort');
    if(!bild?.animate)return;
    const r=bild.getBoundingClientRect(),a=post.getBoundingClientRect();
    if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
    const old=post.style.position,relative=getComputedStyle(post).position==='static';
    if(relative)post.style.position='relative';
    const layer=document.createElement('span'),zeichen=document.createElement('span');
    layer.className='rc-reaktionsmoment';layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;display:grid;place-items:center;pointer-events:none;overflow:hidden;z-index:3;left:'+
      (r.left-a.left-post.clientLeft)+'px;top:'+(r.top-a.top-post.clientTop)+'px;width:'+r.width+'px;height:'+r.height+'px';
    zeichen.innerHTML=P696Gemeinsam.reactionArt(icon);
    zeichen.style.cssText='line-height:1;font-size:'+Math.min(98,r.height*.52,r.width*.28)+'px;filter:drop-shadow(0 3px 8px #0005)';
    layer.append(zeichen);post.append(layer);
    const weg=()=>{
      if(reaktionsEffekte.get(post)!==weg)return;
      reaktionsEffekte.delete(post);layer.remove();
      if(relative&&post.style.position==='relative')post.style.position=old;
    };
    reaktionsEffekte.set(post,weg);
    try{
      const party=icon==='🥳'||icon==='🎉',herz=icon==='❤️',rakete=icon==='🚀';
      const pop=zeichen.animate([{transform:'scale(.42) rotate(-12deg)',opacity:0},
        {transform:'scale(1.1) rotate(4deg)',opacity:1,offset:.21},
        {transform:'scale(.96)',offset:.39},{transform:herz?'scale(1.08)':'scale(1)',opacity:1,offset:.65},
        {transform:rakete?'translate(52%,-70%) scale(.8)':'translateY(-14%) scale(.85)',opacity:0}],
        {duration:party?920:740,easing:'ease-out'});
      pop.onfinish=pop.oncancel=weg;
      if(party)for(let i=0;i<20;i++){
        const bit=document.createElement('span'),winkel=i*2.4,dist=Math.min(145,r.width*.42,r.height*.57)*(.58+i%4*.13);
        bit.style.cssText='position:absolute;left:50%;top:50%;width:5px;height:9px;border-radius:1px;background:'+['#ff9651','#ffdc6b','#8fe1ff','#d6f5bf'][i%4];
        layer.append(bit);
        const x=Math.cos(winkel)*dist,y=Math.sin(winkel)*dist;
        bit.animate([{transform:'scale(.2)'},{transform:'translate('+x+'px,'+(y-18)+'px) rotate(210deg)',opacity:1,offset:.5},
          {transform:'translate('+x*1.1+'px,'+(y+28)+'px) rotate(455deg)',opacity:0}],{duration:790,delay:i%4*24,easing:'ease-out'});
      }
    }catch{weg()}
  }
  function zeigeLikes(dlg,rows){blatt(dlg,'Reaktionen','<ul class="rc-likes-list">'+rows.map(r=>'<li><b>'+esc(r.name)+'</b><span>'+P696Gemeinsam.reactionArt(r.emoji)+'</span></li>').join('')+'</ul>');}
  const likeCount=x=>esc(x.daumen||'');
  const likeIcon=x=>Array.isArray(x.reaktionen)?P696Gemeinsam.reactionArt(x.mein_emoji)||daumenSvg:(P696Gemeinsam.reactionIcons(x)||daumenSvg)+'<span>'+esc(x.daumen||'')+'</span>';
  const evDaumen=(s,x)=>(s.teilnahme||s.spielleitung===true&&s.vorschau===true)&&x.typ!=='duell'?'<div class="rc-likes"><button type="button" class="p696sp-daumen" data-spiel="daumen" aria-haspopup="dialog" data-mine="'+esc(x.mein_emoji||'')+'" data-eintrag="'+esc(x.id)+'" aria-pressed="'+(x.mein_daumen?'true':'false')+'" aria-label="Daumen hoch, '+esc(x.daumen)+'">'+likeIcon(x)+'</button><button type="button" data-spiel="reaktionen" data-ref="'+esc(x.id)+'" aria-haspopup="dialog" aria-label="Reaktionen anzeigen"'+(x.daumen&&Array.isArray(x.reaktionen)?'':' hidden')+'>'+likeCount(x)+'</button></div>':'';
  const kopfz=(links,x)=>'<div class="p696sp-zeile zwischen"><b>'+links+'</b><span class="p696sp-leise klein">'+esc(vorTxt(x.am))+'</span></div>';
  const verfallen=x=>x?.verfallen?'<span class="p696sp-marke" data-verfallen>Verfallen</span>':'';  // nur bei eigenen Packs (524)
  // Bonus-Pack im Verlauf; die Foto-Aufgabe steht so auch auf „Vor dem Start“ (527)
  const rundenFoto=x=>x.typ==='bonus'&&!x.gestrichen&&x.status!=='gestrichen'&&typeof x.foto==='string'&&
    ((x.quelle==='aufgabe'&&x.foto.startsWith('a:'))||(['gemeinsam','lager'].includes(x.quelle)&&x.foto.startsWith('g:')));
  // Eine Foto-ID, ein Gespräch. Die einzelnen Pack-Buchungen bleiben unverändert.
  function gemeinsameFotos(liste){
    const gruppen=new Map(),sichtbar=[];
    for(const x of liste){
      if(!rundenFoto(x)||!x.foto.startsWith('g:')){sichtbar.push(x);continue;}
      const alt=gruppen.get(x.foto);
      if(alt){
        alt.meins=alt.meins||x.meins;
        // Nicht jede einzelne Packzeile enthält die Verknüpfungen des gemeinsamen Fotos.
        if(!alt.laufgruppe?.length&&Array.isArray(x.laufgruppe))alt.laufgruppe=x.laufgruppe;
        if(!alt.kommentare?.length&&Array.isArray(x.kommentare))alt.kommentare=x.kommentare;
        // Kommentare hängen an der Foto-ID, die älteren Reaktionen jeweils am Pack.
        if(x.id!==alt.id&&x.daumen>0&&!alt.weitereLikes.some(row=>row.id===x.id))alt.weitereLikes.push(x);
        continue;
      }
      const beitrag={...x,weitereLikes:[]};
      gruppen.set(x.foto,beitrag);sichtbar.push(beitrag);
    }
    return sichtbar;
  }
  // Nur serverseitig bestätigte Gruppen zusammenführen, niemals nach Name, Zeit oder Distanz.
  function laufPaare(liste){
    const gruppen=new Map(),gebunden=new Map();
    for(const x of liste){
      if(!x.mitlauf||!x.mitlauf_id||x.gestrichen||x.status==='gestrichen')continue;
      if(!gruppen.has(x.mitlauf))gruppen.set(x.mitlauf,{laeufe:[],packs:[]});
      const g=gruppen.get(x.mitlauf);
      if(x.typ==='einheit'&&x.art==='lauf'&&x.einheit&&x.name)g.laeufe.push(x);
      if(x.typ==='bonus'&&['gemeinsam','lager'].includes(x.quelle)&&!x.foto)g.packs.push(x);
    }
    for(const g of gruppen.values()){
      const ids=new Set(g.laeufe.map(x=>x.mitlauf_id));
      if(ids.size<2||ids.size!==g.laeufe.length)continue;
      const packs=g.packs.filter(x=>ids.has(x.mitlauf_id));
      const fotos=liste.filter(x=>x.mitlauf===g.laeufe[0].mitlauf&&rundenFoto(x)&&x.foto.startsWith('g:')&&Array.isArray(x.laufgruppe)&&[...ids].every(id=>x.laufgruppe.includes(id)));
      if(fotos.length===1){
        const foto=fotos[0];
        gebunden.set(foto,{...foto,mitlaeufer:g.laeufe,gruppenpacks:packs});
        for(const row of [...g.laeufe,...packs])gebunden.set(row,null);
        continue;
      }
      const rows=[...g.laeufe,...packs],haupt=g.laeufe[0];
      for(const row of rows)gebunden.set(row,row===haupt?{...haupt,mitlaeufer:g.laeufe.slice(1),gruppenpacks:packs}:null);
    }
    return liste.map(x=>gebunden.has(x)?gebunden.get(x):x).filter(Boolean);
  }
  function mitlaufKopf(s,x){
    if(!x.mitlaeufer?.length)return esc(x.name);
    const person=row=>{
      const profil=s.tabelle?.zeilen?.find(p=>p.spieler===row.mitlauf_id&&Number.isFinite(p.meter)&&p.meter>=0);
      return profil&&!s.spiel?.vor_start?'<button type="button" class="p696sp-link rc-mention" aria-haspopup="dialog" data-rc-person="'+esc(profil.spieler)+'">'+esc(row.name)+'</button>':esc(row.name);
    };
    return person(x)+' <span class="rc-run-with">Gelaufen mit '+x.mitlaeufer.map(person).join(', ')+'</span>';
  }
  function gruppenReaktionen(s,x){
    if(!x.weitereLikes?.length||!(s.teilnahme||s.spielleitung===true&&s.vorschau===true))return '';
    const zeilen=x.weitereLikes.map(row=>'<div class="p696sp-zeile zwischen"><span>'+esc(row.name)+'</span>'+evDaumen(s,row)+'</div>');
    return '<details class="rc-antworten"><summary>Weitere Reaktionen</summary>'+zeilen.join('')+'</details>';
  }
  function laufgruppeText(s,x){
    if(!rundenFoto(x)||!x.foto.startsWith('g:')||s.spiel?.vor_start||!Array.isArray(x.laufgruppe))return '';
    const zeilen=s.tabelle?.zeilen||[];
    const gruppe=[...new Set(x.laufgruppe)].map(id=>zeilen.find(r=>r.spieler===id&&id&&Number.isFinite(r.meter)&&r.meter>=0&&r.name));
    if(!gruppe[0])return '';
    const team=gruppe.filter(Boolean);
    if(team.length>2){
      const namen=team.map(r=>r.name.trim()),kurz=namen.map(n=>n.split(/\s+/)[0]);
      const mit=kurz.slice(1).map((n,i)=>esc(kurz.indexOf(n)===kurz.lastIndexOf(n)?n:namen[i+1]));
      const initialen=namen[0].split(/\s+/).slice(0,2).map(n=>n[0]).join('');
      return '<button type="button" class="rc-paar rc-gruppe" aria-haspopup="dialog" aria-label="'+esc(namen.join(', '))+'" data-rc-team="'+esc(JSON.stringify(team.map(r=>r.spieler)))+'"><span aria-hidden="true">'+esc(initialen)+'</span><span><b>'+esc(namen[0])+'</b><small>mit '+mit.slice(0,-1).join(', ')+' und '+mit.at(-1)+'</small></span></button>';
    }
    const [von,...mit]=gruppe.filter(Boolean).map(r=>'<button type="button" class="p696sp-link rc-mention" aria-haspopup="dialog" data-rc-person="'+esc(r.spieler)+'">'+esc(r.name)+'</button>');
    if(!mit.length)return '';
    const letzter=mit.pop();
    return '<span class="rc-paar">'+von+' <span>mit</span> '+(mit.length?mit.join(', ')+' und ':'')+letzter+'</span>';
  }
  function bonusKarte(s,x,details=''){
    const titel=x.quelle==='mauer'?'Schallmauer geknackt':x.quelle==='lager'?'Trainingslager':x.quelle==='gemeinsam'?'Gemeinsam gelaufen':x.quelle==='doppelpass'?'Doppelpass':x.quelle==='aufgabe'?'Foto-Aufgabe':x.quelle==='wochenziel'?'Wochenziel geschafft':x.quelle==='stempel'?'Stempelkarte':'Bonus-Pack';
    const gruppe=laufgruppeText(s,x);
    return '<li class="p696sp-k p696sp-ev bonus">'+(gruppe?'<div class="rc-gruppenkopf">'+gruppe+'</div>':kopfz(esc(titel),x)+'<p class="p696sp-evtext">'+esc(x.name)+' · '+esc(x.text||'')+'</p>')+
      (rundenFoto(x)?'<button type="button" class="p696sp-knopf p696sp-vorfoto" data-spiel="foto" data-ref="'+esc(x.foto)+'" data-titel="'+esc(x.name+' · '+(x.text||''))+'" aria-label="Foto öffnen"></button>':'')+
      '<div class="p696sp-zeile zwischen unten"><span class="p696sp-pmarke" style="--garn:'+GARN[x.stufe]+'">'+esc(STUFE[x.stufe].toUpperCase())+'-PACK</span>'+verfallen(x)+(gruppe?'<span class="p696sp-leise klein">'+esc(vorTxt(x.am))+'</span>':'')+'<span class="p696sp-zeile">'+
      evDaumen(s,x)+'</span></div>'+gruppenReaktionen(s,x)+fotoKommentare(s,x)+details+'</li>';
  }
  // Kommentare unter einem Foto der Runde (531). Ein älterer Server liefert keine, dann steht hier nichts.
  // Erwähnungen bleiben im Klartext. Keine Konto-IDs im Beitrag und kein separates Adressbuch.
  function kommentarProfile(s){
    if(s.spiel?.vor_start)return [];
    const liste=s.tabelle?.zeilen||[],namen=new Map();
    for(const x of liste){
      const name=String(x.name||'').trim().normalize('NFC');
      if(!name||/[@\r\n]/.test(name))continue;
      const key=name.toLocaleLowerCase('de');
      namen.set(key,namen.has(key)||!x.spieler||!Number.isFinite(x.meter)||x.meter<0?null:{name,id:String(x.spieler)});
    }
    return [...namen.values()].filter(Boolean).sort((a,b)=>b.name.length-a.name.length);
  }
  function kommentarText(s,text){
    const t=String(text||'');
    if(!t.includes('@'))return esc(t);
    const rows=kommentarProfile(s);
    let at=0,html='';
    for(const m of t.matchAll(/(?:^|[\s([{])@/gu)){
      const start=m.index+m[0].length-1;
      const row=rows.find(x=>t.startsWith(x.name,start+1)&&!/^[\p{L}\p{N}_-]/u.test(t.slice(start+x.name.length+1)));
      if(!row)continue;
      html+=esc(t.slice(at,start))+'<button type="button" class="rc-mention" data-rc-person="'+esc(row.id)+'" aria-haspopup="dialog">@'+esc(row.name)+'</button>';
      at=start+1+row.name.length;
    }
    return html+esc(t.slice(at));
  }
  let mentionNr=0;
  function bindKommentare(dlg,d,s,owner,feed=dlg.querySelector('[data-spiel-verlauf]')){
    if(!feed)return;
    const valid=()=>dlg.open&&feed.isConnected&&!window.__svbcOut&&owner&&owner===P696Tracker.owner()&&states.get(d)===s;
    feed.onclick=ev=>{
      const team=ev.target.closest('button[data-rc-team]');
      if(team&&valid()&&!s.spiel?.vor_start){
        const ids=JSON.parse(team.dataset.rcTeam);
        const rows=ids.map(id=>s.tabelle?.zeilen?.find(r=>r.spieler===id&&Number.isFinite(r.meter)&&r.meter>=0)).filter(Boolean);
        if(!rows.length)return;
        const sub=blatt(dlg,'Gemeinsam gelaufen',rows.map((r,i)=>'<button class="p696sp-neben" type="button" data-laufprofil="'+i+'">'+esc(r.name)+'</button>').join(''),null,'',null,()=>team.isConnected&&team.focus({preventScroll:true}));
        sub.querySelectorAll('[data-laufprofil]').forEach((el,i)=>el.onclick=()=>{
          if(valid()&&sub.open&&!s.spiel?.vor_start)blatt(sub,'Laufprofil',laufprofil(s,rows[i],rows[i].spieler,true));
        });
        return;
      }
      const btn=ev.target.closest('button[data-rc-person]');
      if(!btn||!valid()||s.spiel?.vor_start)return;
      const id=btn.dataset.rcPerson,x=s.tabelle?.zeilen?.find(r=>r.spieler&&String(r.spieler)===id);
      if(!x||!Number.isFinite(x.meter)||x.meter<0)return;
      blatt(dlg,'Laufprofil',laufprofil(s,x,id,true),null,'',null,()=>{if(btn.isConnected)btn.focus({preventScroll:true});});
    };
    for(const input of feed.querySelectorAll('.p696sp-kommentarzeile input,input[name=antwort]')){
      if(input.dataset.rcBound)continue;
      input.dataset.rcBound='1';
      const box=document.createElement('div'),id='rc-mentions-'+(++mentionNr);
      box.className='rc-mentions';box.hidden=true;box.id=id;
      box.setAttribute('role','listbox');box.setAttribute('aria-label','Mitspieler');
      (input.closest('.p696sp-kommentarzeile')||input).after(box);
      input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
      input.setAttribute('aria-controls',id);input.setAttribute('aria-expanded','false');
      let active=-1;
      const close=()=>{box.hidden=true;box.replaceChildren();active=-1;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')};
      function render(ev){
        close();
        if(!valid()||ev.isComposing||input.selectionStart!==input.selectionEnd)return;
        const end=input.selectionStart,before=input.value.slice(0,end),tail=input.value.slice(end);
        const match=before.match(/(?:^|[\s([{])@([^@\r\n]{0,80})$/u);
        if(!match)return;
        const clean=t=>t.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu,'');
        const q=clean(match[1]),prefix=before.slice(0,end-match[1].length);
        // Alle passenden Vornamen zuerst, danach Nachnamen. Kein Abschneiden nach fünf Treffern.
        const rang=name=>name.startsWith(q)?0:name.split(/[\s-]+/u).some(teil=>teil.startsWith(q))?1:2;
        const rows=kommentarProfile(s).map(x=>({...x,rang:rang(clean(x.name))})).filter(x=>x.rang<2)
          .sort((a,b)=>a.rang-b.rang||a.name.localeCompare(b.name,'de',{sensitivity:'base'}));
        for(const row of rows){
          const value=prefix+row.name+(!tail||!/^\s/u.test(tail)?' ':'')+tail;
          if(input.maxLength>=0&&value.length>input.maxLength)continue;
          const el=document.createElement('div');
          el.id=id+'-'+box.childElementCount;el.setAttribute('role','option');el.setAttribute('aria-selected','false');
          el.textContent='@'+row.name;
          el.onmousedown=e=>e.preventDefault();
          el.onclick=()=>{
            if(!valid()||!el.isConnected||input.value!==before+tail||!kommentarProfile(s).some(x=>x.id===row.id&&x.name===row.name))return close();
            input.value=value;const pos=value.length-tail.length;
            input.focus({preventScroll:true});input.setSelectionRange(pos,pos);
            input.dispatchEvent(new Event('input',{bubbles:true}));close();
          };
          box.append(el);
        }
        if(box.childElementCount){
          box.hidden=false;box.scrollTop=0;input.setAttribute('aria-expanded','true');
          if(document.activeElement===input)box.scrollIntoView({block:'nearest'});
        }
      }
      input.addEventListener('input',render);
      input.addEventListener('compositionend',render);
      input.addEventListener('click',render);
      input.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==input)close()},160));
      input.addEventListener('keydown',e=>{
        if(box.hidden||e.isComposing)return;
        if(!['ArrowDown','ArrowUp','Escape','Enter'].includes(e.key))return;
        e.preventDefault();e.stopImmediatePropagation();
        if(e.key==='Escape')return close();
        if(e.key==='Enter')return box.children[Math.max(0,active)].click();
        const count=box.childElementCount;
        active=e.key==='ArrowDown'?(active+1)%count:(active<0?count-1:(active+count-1)%count);
        [...box.children].forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
        input.setAttribute('aria-activedescendant',box.children[active].id);
        box.children[active].scrollIntoView({block:'nearest'});
      },true);
    }
  }
  const leitungKommentiert=s=>s.vorschau===true&&s.spielleitung===true&&s.spielverlauf?.leitung_kommentiert===true;
  function fotoKommentare(s,x){
    if(!rundenFoto(x)||!Array.isArray(x.kommentare))return '';
    const zeilen=x.kommentare.map(k=>'<p><span><b>'+esc(k.name)+'</b> '+kommentarText(s,k.text)+'</span>'+
        (k.weg?'<button type="button" class="p696sp-kweg" data-spiel="fotokommentar-weg" data-id="'+esc(k.id)+'" aria-label="Kommentar von '+esc(k.name)+' löschen">Löschen</button>':'')+'</p>');
    const mehr=zeilen.length-2;
    const archiv=mehr>0?'<details class="rc-antworten"><summary><span>'+mehr+' '+(mehr===1?'älterer Kommentar':'ältere Kommentare')+'</span><span>Weniger anzeigen</span></summary>'+zeilen.slice(0,-2).join('')+'</details>':'';
    return '<div class="p696sp-kommentare p696sp-fotokommentare" data-fotokommentare="'+esc(x.foto)+'">'+archiv+zeilen.slice(-2).join('')+
      (s.teilnahme||leitungKommentiert(s)?'<div class="p696sp-kommentarzeile"><input name="fk'+esc(x.id)+'" maxlength="280" autocomplete="off" enterkeyhint="send" aria-label="Kommentar zum Foto von '+esc(x.name)+'" placeholder="Kommentar"><button type="button" class="p696sp-knopf" data-spiel="fotokommentar" data-ref="'+esc(x.foto)+'" aria-label="Senden"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>':'')+'</div>';
  }
  // 04 Verlauf mit Daumen. Jedes Ereignis genau einmal. Nie eine Route, nie wer gemeldet hat.
  // „Alle“ ist der Standard und zeigt alles zusammen, neueste zuerst, geteilte Beiträge mitten in der Liste. „Fotos“ zeigt ausschließlich Beiträge mit Foto.
  function spielVerlaufHtml(d,s){
    const vor=!!s.spiel?.vor_start,f=vor?'alle':s.filter||'alle',liste=gemeinsameFotos(s.spielverlauf?.eintraege||[]);
    const alle=vor?liste.filter(x=>rundenFoto(x)&&x.quelle==='aufgabe'):f==='fotos'?liste.filter(rundenFoto):
      liste.filter(x=>['einheit','schatz','bonus','duell','angriff','pause'].includes(x.typ)&&!(f==='alle'&&spielerBlick(d,s)&&(x.gestrichen||x.status==='gestrichen')));  // Vorschau der Spielleitung ohne Gestrichenes (0.99.971)
    // „Meine“ filtert auf dem Gerät. Eigene Einträge in Prüfung sind immer dabei, auch wenn der Verlauf so weit nicht zurückreicht.
    const v=f!=='meine'?alle:[...alle.filter(x=>x.meins),...meineOffenen(s).filter(e=>!alle.some(x=>x.einheit===e.id)).map(e=>({...e,typ:'einheit',einheit:e.id,id:'e:'+e.id}))].sort((a,b)=>new Date(b.am)-new Date(a.am));
    // Nie über Uhrzeit oder Namen raten. Ohne sichtbaren Lauf bleibt der Bonus eigenständig.
    const ziele=new Map(v.filter(x=>x.typ==='einheit'&&x.art==='lauf'&&x.einheit&&!x.gestrichen&&x.status!=='gestrichen').map(x=>[x.einheit,[]]));
    const beitraege=laufPaare(v.filter(x=>{
      if(x.typ!=='bonus'||x.quelle!=='mauer'||!ziele.has(x.mauer_lauf)||x.gestrichen)return true;
      ziele.get(x.mauer_lauf).push(x);
      return false;
    }));
    const zeitziele=x=>(ziele.get(x.einheit)||[]).map(b=>
      '<div class="rc-zeitbonus"><div><strong>'+esc(b.text)+'</strong><span style="--garn:'+GARN[b.stufe]+'">'+esc(STUFE[b.stufe])+'-Pack</span>'+verfallen(b)+'</div>'+evDaumen(s,b)+'</div>'
    ).join('');
    const daumen=x=>evDaumen(s,x);
    // Kommentare zum Lauf hängen an der Einheit (0.99.680). Fotos kommen über „Beitrag teilen“ und die Aufgaben, die Laufbilder der alten Laufpost gibt es hier nicht mehr (0.99.732).
    const geteilt=new Map((d.sichtbar||[]).map(r=>[r.id,r]));
    const leitung=leitungKommentiert(s)?new Map((s.spielverlauf.leitung_laeufe||[]).map(r=>[r.einheit,r])):null;
    const team=x=>{const r=leitung?leitung.get(x.einheit):x.lauf&&geteilt.get(x.lauf);if(!r)return '';
      return '<div class="p696sp-kommentare">'+(r.kommentare||[]).map(k=>'<p><b>'+esc(k.name)+'</b> '+kommentarText(s,k.text)+(d.admin?' <button type="button" class="p696sp-link klein" data-go="moderieren/'+esc(k.id)+'">Entfernen</button>':'')+'</p>').join('')+
        (s.teilnahme||leitungKommentiert(s)?'<div class="p696sp-kommentarzeile"><input name="text'+esc(r.id)+'" maxlength="450" autocomplete="off" aria-label="Kommentar zu diesem Lauf" placeholder="Kommentar"><button type="button" class="p696sp-knopf" data-go="kommentar/'+esc(r.id)+'" aria-label="Senden"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>':'')+'</div>';};
    const melde=x=>meldeKnopf(s,x,x.einheit);
    const karte=function eintragRendern(x,kompakt=false){
      if(x.typ==='einheit'){
        const karte=x.meins&&x.laufkarte_einsatz,aktiv=karte&&new Date(karte.aktiviert);
        const wirkung=x.status==='gestrichen'?'Lauf gestrichen':x.pack_grund==='elfmeter'?'verschossen':
          karte?.sonder==='joker'?'doppeltes Packgold':'zwei Packs';
        const kartenInfo=karte&&SONDER[karte.sonder]&&Number.isFinite(aktiv.getTime())?
          '<p class="p696sp-leise klein">'+esc(SONDER[karte.sonder][0])+' · '+wirkung+'<br>Aktiviert am '+
          esc(aktiv.toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}))+' Uhr</p>':'';
        const was=x.art==='sport'?'<b class="p696sp-heim">'+esc(x.minuten)+' Min.</b> <span>'+esc(SPORT[x.sport]||x.sport)+'</span>':'<b class="p696sp-heim">'+km(x.meter)+' km</b> <span>in '+dauer(x.sekunden)+(x.laufband?' · Laufband':'')+'</span>';
        const weitere=(x.mitlaeufer||[]).map(row=>eintragRendern({...row,gruppenpacks:x.gruppenpacks},true)).join('');
        const bonus=(x.gruppenpacks||[]).filter(p=>p.mitlauf_id===x.mitlauf_id).map(p=>'<div class="rc-zeitbonus"><div><strong>'+esc(p.text||'Gemeinsam gelaufen')+'</strong><span style="--garn:'+GARN[p.stufe]+'">'+esc(STUFE[p.stufe])+'-Pack</span>'+verfallen(p)+'</div>'+evDaumen(s,p)+'</div>').join('');
        return (kompakt?'<details class="rc-partner-run"><summary><b>'+esc(x.name)+'</b><span>'+km(x.meter)+' km · '+dauer(x.sekunden)+'</span></summary>':'<li class="p696sp-k p696sp-ev einheit'+(x.status==='gestrichen'?' weg':'')+'">')+'<div class="p696sp-evhaupt">'+(kompakt?'':kopfz(mitlaufKopf(s,x),x)+'<div class="p696sp-evwert rc-effort '+(x.art==='sport'?'rc-gym':x.laufband?'rc-indoor':'rc-run')+'">'+was+'</div>')+kartenInfo+
          '<div class="p696sp-marken">'+(x.pack?'<span class="p696sp-pmarke" style="--garn:'+GARN[x.pack.stufe]+'">'+esc(STUFE[x.pack.stufe].toUpperCase())+'-PACK</span>':'')+verfallen(x.pack)+(x.status==='geprueft'?'<span role="img" aria-label="Nachweis geprüft" style="color:var(--good,#a3e6ab)">✓</span>':marke(x))+(x.bild&&x.einheit?'<button type="button" class="p696sp-beleg" aria-label="Nachweis ansehen" data-spiel="nachweis" data-id="'+esc(x.einheit)+'"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg></button>':'')+'</div>'+
          (x.status==='gestrichen'&&x.grund?'<p class="p696sp-grund">Grund: '+esc(x.grund)+'</p>':'')+
          '<div class="p696sp-zeile zwischen unten"><span class="p696sp-leise klein">'+(x.art==='lauf'&&x.meter&&x.sekunden?'Schnitt '+schnitt(x.meter,x.sekunden)+' pro km':'')+'</span><span class="p696sp-zeile">'+melde(x)+daumen(x)+'</span></div>'+zeitziele(x)+bonus+'</div>'+
          team(x)+weitere+(kompakt?'</details>':'</li>');
      }
      if(x.typ==='schatz')return '<li class="p696sp-k p696sp-ev schatz">'+MUENZE+'<div><p class="p696sp-lbl orange">Schatz gefunden</p><b class="p696sp-heim goldfarbe">'+goldTxt(x.gold)+' Gold</b><span class="p696sp-leise klein">'+esc(x.name)+', aus einem '+esc(STUFE[x.stufe])+'-Pack · '+esc(vorTxt(x.am))+'</span></div>'+daumen(x)+'</li>';
      if(x.typ==='bonus'){
        const rows=x.mitlaeufer||[];
        return bonusKarte(s,x,rows.length?'<details class="rc-antworten rc-gruppenwerte"><summary>Laufzeiten · '+rows.length+'</summary>'+rows.map(r=>eintragRendern({...r,gruppenpacks:x.gruppenpacks},true)).join('')+'</details>':'');
      }
      if(x.typ==='duell'){
        const o=x.ergebnis,zu=x.woche&&heute()>new Date(new Date(x.woche+'T12:00:00').getTime()+6*864e5).toISOString().slice(0,10),m=duellSicht(x);
        return '<li class="p696sp-k p696sp-ev duell">'+kopfz(zu?'Duell entschieden':'Duell läuft',x)+(x.art==='freilos'?'<p>'+esc(x.a)+' · Freilos</p>':duellBalken(x.a_meter,x.b_meter,x.a||'Ausgetreten',x.b||'Ausgetreten',zu?null:x.a_id,zu?null:x.b_id))+
          '<p class="p696sp-leise klein mitte">Kilometer'+(x.art==='gefordert'?' · gefordert':'')+(zu?(o==='a'||o==='b'?' · '+esc((o==='a'?x.a:x.b)||'')+' gewinnt':o==='gleich'?' · Gleichstand':o==='entfallen'?' · entfallen':''):'')+(zu&&x.meins&&m?' · für dich '+goldTxt(m.gold)+' Gold':'')+'</p></li>';
      }
      if(x.typ==='angriff'&&EX)return EX.verlaufKarte(x,kopfz);
      if(x.typ==='pause')return '<li class="p696sp-k p696sp-ev klein"><b>'+esc(x.name)+'</b> pausiert seit '+esc(tagName(x.ab))+(x.bis&&x.bis<String(d.ende).slice(0,10)?', wieder fit ab '+esc(tagName(new Date(new Date(x.bis+'T12:00:00').getTime()+864e5).toISOString().slice(0,10))):'')+'</li>';
      return '<li class="p696sp-k p696sp-ev klein">'+kopfz('Spielleitung',x)+'<p class="p696sp-evtext">'+esc(x.text)+(x.name?' · '+esc(x.name):'')+'</p>'+(x.grund?'<p class="p696sp-grund">'+esc(x.grund)+'</p>':'')+'</li>';
    };
    // Vor dem Start nur aktuelle Aufgabenfotos, keine internen Eingriffe. Filter und Beiträge kommen mit den ersten Läufen.
    if(s.spiel?.vor_start)return '<div class="p696sp p696sp-seite" data-spiel-verlauf data-frisch="puls">'+kopf('','Feed',ichKnopf)+fotoAufgabeVor(s)+
      (v.length?'<ul class="p696sp-evliste">'+v.map(karte).join('')+'</ul>':'<div class="p696sp-k"><p>'+(fotoVor(s)?.au.aufgabe?'Noch ist kein Foto da. Mach den Anfang.':'Hier steht noch nichts. Mit dem Start der Runde geht es los.')+'</p></div>')+'</div>';
    const teilen=['alle','fotos'].includes(f)&&(s.teilnahme||spielerBlick(d,s));
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf data-frisch="puls">'+kopf('','Feed',(teilen&&!spielerBlick(d,s)?'<button type="button" class="rc-feed-add" data-spiel="teamfeed" aria-label="Beitrag teilen"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button>':'')+ichKnopf)+
      '<div class="p696sp-chips2" role="group" aria-label="Filter">'+[['alle','Alle'],['fotos','Fotos'],['team','Team'],['meine','Meine'],['laeufe','Läufe'],...(EX?[['karten','Karten']]:[]),['schaetze','Schätze']].map(([k,t])=>'<button type="button" class="'+(f===k?'an':'')+'" aria-pressed="'+(f===k)+'" data-spiel="filter" data-filter="'+k+'">'+t+'</button>').join('')+'</div>'+
      (teilen?'<section data-feedposts aria-label="Geteilte Beiträge"><p role="status">Beiträge werden geladen …</p></section>':'')+
      (v.length||teilen&&f==='alle'?'<ul class="p696sp-evliste">'+beitraege.map(x=>karte(x).replace('<li ','<li data-am="'+esc(x.am||'')+'" ')).join('')+'</ul>':teilen?'':'<div class="p696sp-k"><p>'+(f==='meine'?'Von dir steht hier noch nichts.':'Noch keine Beiträge in dieser Runde.')+'</p></div>')+'</div>';
  }

  // Teamfeed als Blatt der Spielschicht (Lukas, 23.12.2026): Foto, Text, Posten. Darunter, was die anderen geteilt haben, eigenes lässt sich löschen.
  // Derselbe Feed wie in der Vereins-App (fitness_feed, 437), aber ohne Push bei Applaus, Gerade hier, Mich zeigen und Aktualisieren.
  async function feedBild(file){
    if(!file?.size)return null;
    if(file.size>25e6)throw new Error('Bitte ein kleineres Foto wählen.');
    const src=URL.createObjectURL(file),img=new Image();
    try{
      img.src=src;await img.decode().catch(()=>{throw new Error('Bitte ein Bild als JPG oder PNG wählen.');});
      for(const max of [1200,960,760,560,400]){
        const m=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(img.naturalWidth*m));cv.height=Math.max(1,Math.round(img.naturalHeight*m));
        const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
        const bild=cv.toDataURL('image/jpeg',.84);
        if(bild.startsWith('data:image/jpeg;base64,')&&bild.length<135000)return bild;
      }
      throw new Error('Bitte ein kleineres Foto wählen.');
    }finally{URL.revokeObjectURL(src);}
  }
  // Beiträge nach Uhrzeit in die Liste stellen. Einträge und unveränderte Beiträge bleiben stehen, damit beim Aktualisieren jede Minute nichts springt.
  function mischen(liste,teile,daten){
    const alt=new Map([...liste.querySelectorAll(':scope>[data-post]')].map(x=>[x.dataset.post,x])),zeit=x=>Date.parse(x.dataset.am)||0;
    const posts=teile.map((html,i)=>{
      // Das HTML enthält große JPEGs. Unveränderte Bilder gar nicht erneut parsen.
      const da=alt.get(String(daten[i].id));
      if(da?.__html===html){alt.delete(da.dataset.post);return da;}
      // Beim Reagieren bleiben Bild, Scrollposition und Autor im selben DOM-Knoten.
      const actions='<div class="rc-post-actions">',at=html.indexOf(actions);
      if(da?.__html&&at>0&&da.__html.indexOf(actions)===at&&da.__html.slice(0,at)===html.slice(0,at)){
        const row=da.querySelector('.rc-post-actions'),tmp=document.createElement('div');
        tmp.innerHTML=html.slice(at);
        if(row&&tmp.firstElementChild){
          const focus=row.contains(document.activeElement);
          row.replaceWith(tmp.firstElementChild);da.__html=html;alt.delete(da.dataset.post);
          if(focus)da.querySelector('[data-jubel]')?.focus({preventScroll:true});
          return da;
        }
      }
      const ort=document.createElement('ul');ort.innerHTML=html;const neu=ort.firstElementChild;
      neu.__html=html;return neu;
    }).sort((a,b)=>zeit(b)-zeit(a));
    alt.forEach(x=>x.remove());
    const folge=[];
    for(const x of liste.querySelectorAll(':scope>li:not([data-post])')){while(posts.length&&zeit(posts[0])>zeit(x))folge.push(posts.shift());folge.push(x);}
    let ort=liste.firstElementChild;
    for(const x of folge.concat(posts)){if(x===ort)ort=ort.nextElementSibling;else liste.insertBefore(x,ort);}
  }
  // Nur im aktuellen Rundenstand. Keine Fotos im Geräte- oder Sitzungsspeicher.
  const feedLesen=new WeakMap();
  function feedAbruf(s,d,uid,rpc){
    const alt=feedLesen.get(s),fotos=s.filter==='fotos';
    if(alt&&alt.fotos===fotos&&alt.uid===uid&&alt.runde===d.id&&performance.now()<alt.bis)return alt.anfrage;
    const slot={uid,fotos,runde:d.id,bis:performance.now()+15000};
    feedLesen.set(s,slot);
    slot.anfrage=Promise.resolve().then(()=>{
      if(uid!==P696Tracker.owner()||states.get(d)!==s)throw Error();
      return rpc('lesen');
    }).then(r=>{
      if(!Array.isArray(r?.posts)||feedLesen.get(s)!==slot)throw Error();
      slot.fertig=true;slot.bis=performance.now()+15000;
      setTimeout(()=>{if(feedLesen.get(s)===slot)feedLesen.delete(s)},15000);
      return r;
    }).catch(err=>{
      if(feedLesen.get(s)===slot)feedLesen.delete(s);
      throw err;
    });
    return slot.anfrage;
  }
  const feedStand=new WeakMap();
  function feedEreignisse(d,s,posts){
    const events=[],vor=!!s.spiel?.vor_start;
    const add=(at,own)=>{if(typeof at==='string'&&Number.isFinite(Date.parse(at)))events.push({at,own:own===true})};
    const geteilt=new Map((d.sichtbar||[]).map(r=>[r.id,r]));
    const kommentare=new Set();
    const leitung=s.spielleitung===true&&s.vorschau===true&&s.spielverlauf?.leitung_kommentiert===true
      ?new Map((s.spielverlauf.leitung_laeufe||[]).map(r=>[r.einheit,r])):null;
    const gespraech=row=>leitung?leitung.get(row.einheit):row.lauf&&geteilt.get(row.lauf);
    for(const x of laufPaare(gemeinsameFotos(s.spielverlauf?.eintraege||[]))){
      if(vor?!(rundenFoto(x)&&x.quelle==='aufgabe'):!['einheit','schatz','bonus','duell','angriff','pause'].includes(x.typ)||x.gestrichen||x.status==='gestrichen')continue;
      if(x.typ!=='bonus'||x.quelle!=='mauer')add(x.am,x.meins||x.mitlaeufer?.some(row=>row.meins));
      for(const row of [rundenFoto(x)&&x,x.typ==='einheit'&&gespraech(x),...(x.mitlaeufer||[]).map(gespraech)]){
        for(const k of row?.kommentare||[]){
          if(k.id&&kommentare.has(k.id))continue;
          kommentare.add(k.id);add(k.am,k.meins);
        }
      }
    }
    if(!vor)for(const post of posts||[]){
      add(post.am,post.meins);
      for(const am of post.antwortzeiten||[])add(am,false);
    }
    return events;
  }
  function feedZaehler(dlg,d,s,posts){
    const nav=dlg.querySelector('nav [data-go="tab/puls"]'),uid=P696Tracker.owner();
    if(!nav||!uid||!d.id||!window.svFeedNeu||!(s.teilnahme||spielerBlick(d,s)))return;
    const key='run:'+d.id,slot=feedStand.get(s)||{uid};
    if(slot.uid!==uid||s.deskOwner&&uid!==s.deskOwner)return;
    feedStand.set(s,slot);
    const feed=dlg.querySelector('[data-spiel-verlauf]'),vor=!!s.spiel?.vor_start;
    if(posts)slot.posts=posts.map(({am,meins,antwortzeiten})=>({am,meins,antwortzeiten}));
    const aktuell=()=>dlg.open&&dlg.contains(nav)&&states.get(d)===s&&uid===P696Tracker.owner()&&!window.__svbcOut;
    const malen=()=>{
      if(!aktuell())return;
      if((s.filter||'alle')==='alle'&&Array.isArray(s.spielverlauf?.eintraege))slot.events=feedEreignisse(d,s,slot.posts);
      if(!slot.events)return;
      const n=window.svFeedNeu(key,slot.events);
      let badge=nav.querySelector('.rc-feed-neu');
      if(!n){badge?.remove();return}
      if(!badge){badge=document.createElement('b');badge.className='rc-feed-neu';nav.append(badge)}
      badge.textContent=n>99?'99+':String(n);
      badge.setAttribute('aria-label',n+' neu');
    };
    slot.malen=malen;
    if(!feed&&!vor&&!slot.posts&&!slot.laden&&navigator.onLine!==false){
      slot.laden=P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:'zaehler',p_daten:{}},uid).then(r=>{
        if(!slot.posts&&Array.isArray(r?.posts)&&uid===P696Tracker.owner()){slot.posts=r.posts;slot.malen()}
      }).catch(()=>{}).finally(()=>{slot.laden=null});
    }
    slot.warten?.abort();slot.warten=null;
    const lesen=()=>{
      if(!aktuell()||!feed||!dlg.contains(feed)||slot.malen!==malen)return;
      if(document.hidden||window.svFeedVisible?.()===false){
        if(!slot.warten){
          const wait=slot.warten=new AbortController(),signal=wait.signal;
          const again=()=>{
            if(document.hidden||window.svFeedVisible?.()===false)return;
            wait.abort();slot.warten=null;requestAnimationFrame(lesen);
          };
          window.addEventListener('sv-feed-visibility',again,{signal});
          document.addEventListener('visibilitychange',again,{signal});
          dlg.addEventListener('close',()=>wait.abort(),{signal,once:true});
        }
        return;
      }
      if(!feed.getClientRects().length||
         dlg.querySelector('dialog[open]')||(document.activeElement?.closest?.('dialog[open]')||[...document.querySelectorAll('dialog[open]')].at(-1))!==dlg||
         !vor&&(s.filter||'alle')!=='alle'||!Array.isArray(s.spielverlauf?.eintraege))return;
      const events=feedEreignisse(d,s,posts);
      if(events.length){
        // Bereits sichtbare Läufe sofort quittieren. Fotos können später nachladen.
        const speichern=window.svFeedGelesen?.(key,events);
        malen();
        Promise.resolve(speichern).then(malen).catch(()=>{});
      }
    };
    malen();
    Promise.resolve(window.svFeedLaden?.(key,true)).then(()=>{malen();if(feed)requestAnimationFrame(lesen)}).catch(()=>{});
  }
  async function feedPosts(dlg,d,s){
    const box=dlg.querySelector('[data-feedposts]'),uid=P696Tracker.owner();
    if(!uid||(!s?.teilnahme&&!spielerBlick(d,s)))return;
    if(!box){
      if(s?.feedLaedt&&dlg.querySelector('[data-feed-laden]')&&navigator.onLine!==false)
        void feedAbruf(s,d,uid,aktion=>P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:aktion,p_daten:s.filter==='fotos'?{nur_fotos:true}:{}},uid)).catch(()=>{});
      return;
    }
    // Unter „Alle“ stehen die Beiträge nach Uhrzeit zwischen den Einträgen, unter „Fotos“ gesammelt darüber
    const feed=box.closest('[data-spiel-verlauf]'),misch=(s.filter||'alle')==='alle'?feed?.querySelector('.p696sp-evliste'):null;
    const token=box.__lesen={},aktuell=()=>dlg.open&&dlg.contains(box)&&box.__lesen===token&&uid===P696Tracker.owner()&&states.get(d)===s;
    const rpc=async(aktion,daten={})=>{
      const schreiben=aktion!=='lesen'&&aktion!=='diskussion';
      if(schreiben)feedLesen.delete(s);
      try{return await P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:aktion,p_daten:s.filter==='fotos'?{...daten,nur_fotos:true}:daten},uid)}
      finally{if(schreiben)feedLesen.delete(s)}
    };
    const namen=new Map();
    function zeigen(r){
      if(!aktuell())return;
      if(!Array.isArray(r?.posts))throw Error();
      namen.clear();
      for(const post of r.posts)if(post.jubelnamen?.length)namen.set(String(post.id),post.jubelnamen.map((name,i)=>({name,emoji:post.jubelemojis?.[i]||"👍"})));
      const tag=misch?'li':'article';
      const sichtbar=s.filter==='fotos'?r.posts.filter(x=>typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild)):r.posts;
      const teile=sichtbar.map((x,i)=>{
        const bild=typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild);
        const name=x.meins?'Du':esc(x.name);
        const initials=String(x.meins?'Du':x.name||'').trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
        const author='<div class="rc-author"><span aria-hidden="true">'+esc(initials)+'</span><b>'+name+'</b><time>'+esc(vorTxt(x.am))+'</time></div>';
        return '<'+tag+' class="p696sp-k'+(misch?' p696sp-ev':'')+'" data-post="'+esc(x.id)+'" data-am="'+esc(x.am||'')+'">'+author+
          (bild?'<img '+(i||misch?'loading="lazy"':'fetchpriority="high"')+' alt="Foto von '+(x.meins?'dir':name)+'" src="'+x.bild+'">':'')+
          '<p data-caption>'+esc(x.inhalt||'')+'</p><div class="rc-post-actions">'+
          '<div class="rc-likes">'+
          (x.meins?'':'<button type="button" class="p696sp-daumen" data-jubel="'+esc(x.id)+'" data-mine="'+esc(x.mein_jubel||'')+'" aria-haspopup="dialog" aria-label="Gefällt mir, halten für Emojis" aria-pressed="'+!!x.applaudiert+'">'+(P696Gemeinsam.reactionArt(x.mein_jubel)||daumenSvg)+'</button>')+
          (namen.has(String(x.id))?'<button type="button" data-jubelliste aria-label="Reaktionen anzeigen, '+Number(x.jubel)+'">'+Number(x.jubel)+'</button>':x.jubel?'<span>'+Number(x.jubel)+'</span>':'')+'</div>'+
          '<button type="button" data-discuss aria-label="Kommentare anzeigen, '+Number(x.antworten||0)+'"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 11.4a9 9 0 0 1-12.6 8.25L3 21l1.35-5.4A9 9 0 1 1 21 11.4Z"/></svg><span>'+(Number(x.antworten)||'')+'</span></button>'+
          (x.meins&&bild?'<button type="button" data-edit-caption>Bildtext</button>':'')+'</div></'+tag+'>';
