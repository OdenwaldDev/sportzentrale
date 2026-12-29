    const q=s.squad,karten=q?.squad||[];
    const squadKachel='<button type="button" class="p696sp-k p696sp-kachel" data-go="tab/squad"><span class="p696sp-lbl">Squad</span><span class="p696sp-mcs">'+
      (karten.length?karten.map(k=>'<span class="p696sp-mc" style="--garn:'+(GARN[k.farbe]||GARN.bronze)+'"></span>').join(''):'<span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span>')+'</span>'+
      '<span class="p696sp-heim mittel">'+(q?.startpack&&!q.startpack.geoeffnet?'Startpack wartet':'+'+goldTxt(q?.woche?.gebucht)+' Gold')+'</span></button>';
    const du=s.duell,m=duellSicht(du?.mein),frist=du?duellFrist(du):'';
    let duellKachel='';
    if(du&&!sp.vorbei){
      const lbl='<span class="p696sp-lbl">Duell'+(m&&frist?' · '+frist:'')+'</span>';
      if(m&&!m.freilos)duellKachel='<button type="button" class="p696sp-k p696sp-kachel" data-spiel="zu-duell">'+lbl+'<span class="p696sp-stand">'+kmKurz(m.ich)+' : '+kmKurz(m.er)+'</span><span class="p696sp-leise klein">du gegen '+esc(m.gegner||'einen Ausgetretenen')+'</span></button>';
      else if(m)duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">Freilos</span><span class="p696sp-leise klein">'+goldTxt(du.gold?.freilos)+' Gold für dich</span></div>';
      else if(du.fordern_offen)duellKachel='<button type="button" class="p696sp-k p696sp-kachel warm" data-spiel="fordern">'+lbl+'<span class="p696sp-heim mittel">Wen forderst du?</span><span class="p696sp-leise klein">bis heute 23:59 Uhr</span></button>';
      else duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">'+(du.gelost?'Kein Duell':'Ab Dienstag')+'</span><span class="p696sp-leise klein">'+(du.gelost?'diese Woche':'Dein Gegner wird zugelost.')+'</span></div>';
    }
    const au=s.aufgabe,auOk=au?.mein&&!au.mein.gestrichen;
    const aufgabe=au?.laeuft&&au.aufgabe?(auOk?'<div class="p696sp-k p696sp-zeile" data-aufgabe>'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b></div><span class="p696sp-marke ok">Geschafft</span></div>':
      '<button type="button" class="p696sp-k p696sp-zeile" data-aufgabe data-spiel="aufgabe">'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b>'+
        '</div>'+minipack(au.stufe||'gold',false,true)+'</button>'):'';
    const lauf=(s.meine||[]).some(e=>e.tag===s.heute&&e.art==='lauf'&&e.status!=='gestrichen'&&e.zaehlt!==false);
    const gemWoche=gemZahl({woche_zahl:sp.gemeinsam_zahl,woche_max:sp.gemeinsam_max});
    const gemeinsam=lauf&&sp.offen&&!sp.pause?'<button type="button" class="p696sp-k p696sp-zeile" data-gemeinsam data-spiel="gemeinsam"><div><b>Mit anderen gelaufen?</b>'+(gemWoche?'<span class="p696sp-leise klein" data-gemzahl>'+gemWoche+'</span>':'')+'</div><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>':'';
    const ab=s.abschluss;
    const abschluss=ab&&(ab.summe||ab.duell)&&!localStorage.getItem(abschlussKey(d,ab.woche))&&!sonntag.length?'<div class="p696sp-k p696sp-zeile p696sp-packkarte" data-abschluss><div><p class="p696sp-lbl">Wochenabschluss · Woche '+esc(ab.woche_nr)+'</p><b>'+
      (ab.summe>0?'+'+goldTxt(ab.summe)+' Gold aus Wertung und Duell':'Deine Woche ist abgerechnet')+'</b></div><button type="button" class="p696sp-knopf" data-spiel="abschluss">Ansehen</button></div>':'';
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start'+(sp.vorbei?'':' data-frisch="team"')+'>'+kopf('696 Run Club',sp.vorbei?'Runde vorbei':'Woche '+esc(sp.woche_nr)+' von '+esc(sp.wochen),ichKnopf)+
      mannschaftsziel(sp,s.tabelle?.zeilen)+
      (Array.isArray(s.tabelle?.zeilen)&&s.tabelle.zeilen.length?clubSpitze(s.tabelle.zeilen):'')+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+(sp.vorbei?'':ablaufBand(sp))+gestrichenHtml(d,s)+
      jahrPlatz(d,s)+'<div class="rc-packrail">'+
      (geschenk&&!sp.pause?istWeihnacht(geschenk)?packKarte(geschenk,'Dein Weihnachtspack',geschenkSatz(geschenk,sp.heute),'data-geschenk'):packKarte(geschenk,esc(geschenk.text),'Ein '+esc(STUFE[geschenk.stufe]||'Silber')+'-Pack für alle.'+(geschenk.text!=='Geschenk zu Silvester'?' Frohes neues Jahr.':geschenk.tag===sp.heute?' Morgen gibt es noch eins.':''),'data-geschenk'):'')+
      (tages.length&&!sp.pause&&!sp.vorbei?packKarte(tages[0],tages.length>1?tages.length+' Tagespacks warten':'Dein Tagespack',tagespackSatz(sp),'data-tagespack'):'')+
      (startpack&&!sp.pause?packKarte(startpack,'Dein Startpack','Gold und vier zufällige Mitspieler für dein erstes Squad.','data-startpack'):'')+
      (sonntag.length&&!sp.pause?'<div class="p696sp-k p696sp-packkarte" data-sonntag><div class="rc-sunday-art" aria-hidden="true">'+packSvg('bronze',false,'sonntag')+'</div><div><p class="p696sp-lbl">Squad · Wochenziel</p><b>'+sonntag.length+' Bronze-Pack'+(sonntag.length===1?'':'s')+'</b></div>'+ablaufHtml(sonntag[0],sp)+'<button type="button" class="p696sp-gross-knopf" data-spiel="sonntag">'+(sonntag.length===1?'Pack öffnen':'Alle '+sonntag.length+' öffnen')+'</button></div>':'')+

      (offen.length&&!sp.pause?'<div class="p696sp-k"><p class="p696sp-lbl">'+(offen.length===1?'Ein Pack wartet':offen.length+' Packs warten')+'</p><div class="p696sp-offen">'+offen.map(p=>'<button type="button" class="p696sp-packknopf" data-spiel="oeffnen" data-pack="'+esc(p.id)+'">'+packSvg(p.stufe,false,lookArt(p))+'<span><b>'+esc(packName(p))+'</b><br>'+esc(p.text||'')+ablaufHtml(p,sp)+'</span></button>').join('')+'</div></div>':'')+
      '</div>'+(!sp.platz?rangEinstieg(sp):'')+
      '<div class="p696sp-goldkarte2"><div><span class="p696sp-zahlzeile">'+MUENZE+'<span class="p696sp-lbl">Dein Gold</span></span><b class="p696sp-gold2">'+goldTxt(sp.gold)+'</b>'+
        '<span class="p696sp-orange">'+(sp.vorbei?'Gold der Runde':(sp.gold_heute?(sp.gold_heute<0?'−':'+')+goldTxt(Math.abs(sp.gold_heute))+' heute':'heute noch nichts')+(sp.tagespack?.heute==='geoeffnet'?'<br>Tagespack geöffnet':sp.tagesgold?'<br>Tagesgold abgeholt':''))+'</span></div>'+
        (sp.platz?'<button type="button" class="p696sp-platz2" data-go="tab/tabelle" aria-label="Platz '+esc(sp.platz)+' von '+esc(sp.teilnehmer)+', zur Tabelle"><span>PLATZ</span><b>'+esc(sp.platz)+'</b></button>':'')+'</div>'+
      haupt+leitHinweis(s)+(EX?EX.startZeilen(sp):'')+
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
    const remaining=left<1000?Math.ceil(left)+' m':distance(Math.ceil(left))+' km';
    const stage=goal===1896000?'Gold':goal===996000?'Silber':goal===696000?'Bronze':'';
    return '<details data-mannschaftsziel class="rc-team-goal" data-stage="'+stage+'"><summary>'+
      '<span class="rc-goal-top">Mannschaftsziel</span><span class="rc-live-faces" data-unterwegs></span>'+
      (ready?'<span class="rc-team-total"><b>'+distance(Math.floor(z.meter))+'</b> von '+distance(goal)+' km</span>'+
      '<progress max="'+goal+'" value="'+Math.min(goal,z.meter)+'" aria-label="Mannschaftsziel"></progress>':
      '<span>Kilometerstand gerade nicht verfügbar</span>')+'</summary>'+
      '<div class="rc-goal-detail">'+(ready?'<div class="rc-goal-foot"><strong>'+(done?'Ziel erreicht!':'Noch '+remaining)+'</strong><span>'+stage+' · '+pct.toLocaleString('de-DE')+' %</span></div>':'')+
      (z.siegel&&goal>696000?z.siegel:'')+(satz?'<p class="p696sp-belohnung"><span>'+(z.fest||done?'Geschafft:':z.ziel?'Bei '+kmKurz(z.ziel)+' km:':'Dafür gibt es:')+'</span> <b>'+esc(satz)+'</b></p>':'')+
      (ready?teamAnteile(rows,z.meter,goal):'')+
      (sp?.teilnahme?'<button type="button" class="p696sp-knopf" data-spiel="regeln" data-teil="packs">Wie bekomme ich welches Pack?</button>':'')+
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
  function duellSicht(x){
    if(!x)return null;
    const a=x.ich_a!==false,ich=a?x.a_meter:x.b_meter,er=a?x.b_meter:x.a_meter,gold=a?x.a_gold:x.b_gold,
      erg=x.ergebnis==='a'?(a?'gewonnen':'verloren'):x.ergebnis==='b'?(a?'verloren':'gewonnen'):x.ergebnis==='gleich'?'Gleichstand':x.ergebnis==='freilos'?'Freilos':
        x.ergebnis==='entfallen'?(gold>0?'Gegner pausiert, Freilos':'entfallen'):'noch ohne Kilometer';
    return {gegner:a?x.b:x.a,ich,er,gold,erg,freilos:x.art==='freilos'};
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
    input.closest('label').after(entfernen);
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
  const gemZahl=g=>Number(g?.woche_max)>0&&Number.isFinite(Number(g.woche_zahl))?'Gemeinsame Bonus-Packs diese Woche: '+esc(g.woche_zahl)+'\u00a0von\u00a0'+esc(g.woche_max):'';
  const gemVoll=g=>Number(g?.woche_max)>0&&Number(g.woche_zahl)>=Number(g.woche_max)&&!g.pack_heute;
  // 32 Gemeinsamer Lauf: Suche statt langer Liste, Gewählte als Chips (R1, Punkt 8)
  async function gemeinsamBlatt(dlg,d,refresh,msg){
    const uid=P696Tracker.owner();
    const g=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'gemeinsam_stand',p:{}},uid);
    if(!dlg.open||uid!==P696Tracker.owner())return;
    const leute=(g.mitspieler||[]).slice().sort((a,b)=>(b.laeuft_heute-a.laeuft_heute)||String(a.name).localeCompare(b.name,'de')),mit=new Set((g.mein?.mit||[]).filter(id=>leute.some(x=>x.id===id)));
    const gem=gemStufen(states.get(d)?.spiel?.gemeinsam);
    // Ab 517 zählt ein Foto nur für Läufe zur selben Zeit. Ein älterer Server liefert zeit_passt nicht, dann bleibt alles wie vorher.
    const andereZeit=x=>!g.start_fehlt&&x.laeuft_heute&&x.zeit_passt===false,min=Number(g.start_min)||0;
    const glatt=t=>String(t||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    const sub=blatt(dlg,'Gemeinsamer Lauf','<p>Mit wem bist du gelaufen? Jeder trägt seinen Lauf selbst ein, das Foto reicht einmal.'+(min?' Es zählt für alle, die zur selben Zeit gelaufen sind. Zwischen euren Starts liegen höchstens '+esc(min)+' Minuten.':'')+'</p>'+
      '<p class="p696sp-leise">'+gemSatz(g)+'</p>'+
      (gemZahl(g)?'<p class="p696sp-gemzahl" data-gemzahl><b>'+gemZahl(g)+'</b>'+(gemVoll(g)?'<br>Mehr Packs gibt es dafür diese Woche nicht.'+(g.lager_woche?'':' Das Trainingslager zählt extra.')+' Das Doppelpass-Pack bleibt möglich.':'')+'</p>':'')+
      (g.start_fehlt?'<p class="p696sp-hinweis p696sp-achtung" data-startfehlt>In deinem Lauf von heute fehlt die Startzeit. Darum zählt ein Foto heute nicht für dich.</p>':'')+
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
  async function fotoBlatt(dlg,d,ref,titel,refresh,msg){
    let r;const leit=states.get(d)?.spielleitung;
    try{r=await api2(d,'foto',{ref});}
    catch(e){
      if(!/Foto unbekannt/.test(e.message))throw e;
      // Inzwischen gestrichen oder ersetzt: die Seite ist alt, also gleich neu holen statt sie noch einmal antippen zu lassen
      msg('Dieses Foto gibt es nicht mehr.');if(dlg.querySelector('[data-frisch]'))setTimeout(()=>void frischNeu().catch(()=>{}),200);else await refresh?.();return null;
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
  // Wochenwertung als vier kleine Karten (06) und das eigene Duell, auf Gold und in den Reitern Woche und Duell gleich
  function wochenKarten(wo){
    const l=wo?.listen||{};
    return '<p class="p696sp-lbl">Wochenwertung · Woche '+esc(wo?.woche_nr??'')+(wo?.abgeschlossen?' · abgeschlossen':'')+'</p><div class="p696sp-wochenkarten">'+LISTEN.map(([k,t])=>{
      const li=l[k]||[],eins=li[0],ich=li.find(x=>x.meins);
      return '<div class="p696sp-karte"><span>'+esc(t)+'</span><b>'+(eins?'1. '+esc(eins.name)+' · '+wertTxt(k,eins.wert):'noch niemand')+'</b><small>'+duZeile(k,ich,wo?.pruefung)+'</small></div>';}).join('')+'</div>';
  }
  function duellKarte(du){
    const m=duellSicht(du?.mein);
    return m&&!m.freilos?'<div class="p696sp-duell2"><div><p class="p696sp-lbl">Dein Duell</p><b class="p696sp-heim">'+kmKurz(m.ich)+' : '+kmKurz(m.er)+' km</b></div><span class="p696sp-leise klein rechts">gegen '+esc(m.gegner||'einen Ausgetretenen')+
        '<br>'+(duellFrist(du)?duellFrist(du)+' · ':'')+goldTxt(du.gold?.sieg)+' Gold</span></div>':m?'<div class="p696sp-k"><b>Freilos</b> · '+goldTxt(du.gold?.freilos)+' Gold</div>':
        du?.fordern_offen?'<div class="p696sp-k p696sp-zeile zwischen"><div><b>Noch kein Duell</b><span class="p696sp-leise">Fordern geht bis heute 23:59 Uhr.</span></div><button type="button" class="p696sp-knopf an" data-spiel="fordern">Fordern</button></div>':'';
  }
  // Podest und Liste der Gold-Tabelle, auch für „Vor dem Start“ (dort nur, wer schon Gold hat)
  function clubSpitze(rows){
    return '<div class="p696sp rc-spitze"><p class="p696sp-lbl">Gold · Top 3</p>'+goldListe(rows.filter(x=>+x.platz<=3))+'</div>';
  }
  function goldListe(z,distance=false){
    const value=x=>distance?rangKm(x.meter):goldTxt(x.gold);
    const decisive=new Set();
    if(!distance)z.forEach((x,i)=>{
      const prev=z[i-1];
      if(prev&&+prev.gold===+x.gold&&+prev.platz!==+x.platz&&Number.isFinite(prev.meter)&&Number.isFinite(x.meter)&&prev.meter!==x.meter)decisive.add(+x.gold);
    });
    const extra=x=>decisive.has(+x.gold)&&Number.isFinite(x.meter)?'<small class="rc-rank-km">'+rangKm(x.meter)+'</small>':'';
    const ich=z.find(x=>x.meins),vor=ich?z.filter(x=>x.platz<ich.platz).sort((a,b)=>b.platz-a.platz)[0]:null;
    const name=x=>x.meins?'<b>Du</b>':esc(x.name);
    // Bei geteilten Medaillenrängen suggerieren unterschiedlich hohe Stufen eine falsche Reihenfolge.
    const shared=z.slice(1,4).some((x,i)=>+x.platz<=3&&+x.platz===+z[i].platz);
    const offset=shared?0:3;
    const drei=z.slice(0,3),podest=[drei[1],drei[0],drei[2]].filter(Boolean);
    return (shared?'':'<div class="p696sp-podest2'+(distance?' is-distance':'')+'">'+podest.map(x=>{const f=x===drei[0]?'gold':x===drei[1]?'silber':'bronze';
      return '<div class="p696sp-stufe '+f+(x.meins?' ich':'')+'">'+portrait({id:x.spieler,name:x.name},f+' gross')+'<span class="p696sp-pname">'+name(x)+'</span><div class="p696sp-sockel"><b>'+esc(x.platz)+'</b><span>'+value(x)+'</span>'+extra(x)+'</div></div>';}).join('')+'</div>')+
      (z.length>offset?'<ol class="p696sp-liste2'+(shared?' rc-shared':'')+'">'+z.slice(offset).map(x=>'<li data-rank="'+esc(x.platz)+'" class="'+(x.meins?'ich':'')+'"><b class="p696sp-pos2">'+esc(x.platz)+'</b>'+portrait({id:x.spieler,name:x.name})+'<span>'+(x.meins?'<b>Du</b>'+(vor&&!distance?' · noch '+goldTxt(vor.gold-x.gold+1)+' bis Platz '+esc(vor.platz):''):esc(x.name))+'</span><b>'+value(x)+extra(x)+'</b></li>').join('')+'</ol>':'');
  }
  function tabelleHtml(d,s){
    const optionen=winterPreise(d)?'<button type="button" class="p696sp-preise" data-spiel="preise" aria-label="'+winterPreisTitel()+'"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>':'';
    const titel=kopf('','Tabelle',ichKnopf+optionen);
    // Vor dem Start gibt es noch keine Woche und kein Duell, nur Goldliste und Angemeldete
    if(s.spiel?.vor_start)return '<div class="p696sp p696sp-seite" data-spiel-tabelle data-frisch="tabelle">'+titel+vorstartListen(s)+'</div>';
    const z=s.tabelle?.zeilen||[];
    const tab=s.tabTab||'gold',wo=s.woche,du=s.duell;
    const reiter='<div class="p696sp-seg3 p696sp-ranks" role="tablist" aria-label="Tabelle">'+[['gold','Gold'],['km','km'],['woche','Woche'],['duell','Duell']].map(([k,t])=>
      '<button type="button" role="tab" class="'+(tab===k?'an':'')+'" aria-selected="'+(tab===k)+'" data-spiel="tabtab" data-tab="'+k+'">'+t+'</button>').join('')+'</div>';
    let inhalt='';
    if(tab==='gold'){
      if(!z.length)inhalt='<div class="p696sp-k"><p>Noch steht niemand in der Tabelle.</p></div>';
      else{
        inhalt=goldListe(z)+
          '<p class="p696sp-leise klein">Gold aus Packs, Schätzen, Squad, Wochenwertung und Duell. Bei Gleichstand stehen mehr Laufkilometer vorn.</p>';
      }
    }else if(tab==='km'){
      const sorted=z.filter(x=>Number.isFinite(+x.meter)&&+x.meter>0).sort((a,b)=>b.meter-a.meter);
      let rank=0;
      const rows=sorted.map((x,i)=>{
        if(!i||+x.meter!==+sorted[i-1].meter)rank=i+1;
        return {...x,platz:rank};
      });
      inhalt=rows.length?goldListe(rows,true):'<p class="p696sp-leise">Noch keine Kilometer in dieser Challenge.</p>';
    }else if(tab==='woche'){
      const l=wo?.listen||{},preise=(wo?.preise||[]).map(goldTxt),pt=preise.length>1?preise.slice(0,-1).join(', ')+' und '+preise[preise.length-1]:preise.join('');
      const ws=s.wsicht==='gesamt'?'gesamt':'woche';
      const umschalter='<div class="p696sp-seg p696sp-wsicht" role="tablist" aria-label="Zeitraum">'+[['woche','Diese Woche'],['gesamt','Gesamt']].map(([k,t])=>
        '<button type="button" role="tab" class="'+(ws===k?'an':'')+'" aria-selected="'+(ws===k)+'" data-spiel="wsicht" data-wsicht="'+k+'">'+t+'</button>').join('')+'</div>';
      if(ws==='gesamt')inhalt=umschalter+gesamtHtml(s.gesamt,s.endstand?.fest);
      else inhalt=umschalter+wochenKarten(wo)+
        '<p class="p696sp-leise klein">Die besten '+preise.length+' jeder Liste bekommen nach Sonntag '+pt+' Gold. Gleicher Wert, gleicher Platz. In den Minuten zählen höchstens '+esc(wo?.sport_tag_max??90)+' Minuten anderer Sport am Tag.</p>'+
        listenDetails(l);
    }else{
      inhalt=duellKarte(du)+
        '<p class="p696sp-lbl">Alle Duelle · Woche '+esc(du?.woche_nr??'')+'</p>'+((du?.alle||[]).length?'<ul class="p696sp-liste p696sp-duelle">'+du.alle.map(x=>'<li class="'+(x.meins?'ich':'')+'">'+
          (x.art==='freilos'?'<span>'+esc(x.a)+'</span><b>Freilos</b>':'<span>'+esc(x.a||'ausgetreten')+' <small>gegen</small> '+esc(x.b||'ausgetreten')+(x.art==='gefordert'?' <small>gefordert</small>':'')+'</span><b>'+km(x.a_meter)+' : '+km(x.b_meter)+' km</b>')+'</li>').join('')+'</ul>':
          '<div class="p696sp-k"><p>'+(du?.gelost?'Diese Woche gibt es keine Duelle.':'Die Paarungen stehen ab Dienstag fest.')+'</p></div>')+
        '<p class="p696sp-leise klein">Jeder hat ein Duell pro Woche über Laufkilometer. Sieger '+goldTxt(du?.gold?.sieg)+' Gold, Gleichstand je '+goldTxt(du?.gold?.gleich)+', Freilos '+goldTxt(du?.gold?.freilos)+'. Wer mitten in der Woche pausiert, gibt sein Duell ab.</p>';
    }
    // Das Ende des Laufzeitraums ist keine Bestätigung der Wertung.
    const hinweis=s.spiel?.vorbei?s.endstand?.fest?'<p class="p696sp-hinweis" data-endstand>Endstand. Daran ändert sich nichts mehr.</p>':'<p class="p696sp-hinweis" data-wertung-offen>Vorläufige Wertung. Korrekturen können die Platzierung noch ändern.</p>':'';
    return '<div class="p696sp p696sp-seite" data-spiel-tabelle'+(s.spiel?.vorbei?'':' data-frisch="tabelle"')+'>'+titel+reiter+hinweis+inhalt+'</div>';
  }

  // Mit Vertrauen vorab (498) ist Melden die Kontrolle der Runde: bei jedem Eintrag anderer als richtiger Knopf (R1, Punkt 1). Wer gemeldet hat, sieht nur die Spielleitung.
  const fahne='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/></svg>';
  const meldbar=(s,x)=>!x.meins&&x.status!=='gestrichen'&&!!s.teilnahme;
  const meldeKnopf=(s,x,id)=>!meldbar(s,x)?'':x.gemeldet?'<span class="p696sp-gemeldet">'+fahne+'Gemeldet</span>':
    '<button type="button" class="p696sp-melden" data-spiel="melden" data-id="'+esc(id)+'" aria-label="Eintrag von '+esc(x.name)+' melden">'+fahne+'Melden</button>';
  const evDaumen=(s,x)=>(s.teilnahme||s.spielleitung===true&&s.vorschau===true)&&x.typ!=='duell'?'<button type="button" class="p696sp-daumen" data-spiel="daumen" aria-haspopup="dialog" data-mine="'+esc(x.mein_emoji||'')+'" data-eintrag="'+esc(x.id)+'" aria-pressed="'+(x.mein_daumen?'true':'false')+'" aria-label="Daumen hoch, '+esc(x.daumen)+'">'+(P696Gemeinsam.reactionIcons(x)||daumenSvg)+'<span>'+esc(x.daumen||'')+'</span></button>':'';
  const kopfz=(links,x)=>'<div class="p696sp-zeile zwischen"><b>'+links+'</b><span class="p696sp-leise klein">'+esc(vorTxt(x.am))+'</span></div>';
  const verfallen=x=>x?.verfallen?'<span class="p696sp-marke" data-verfallen>Verfallen</span>':'';  // nur bei eigenen Packs (524)
  // Bonus-Pack im Verlauf; die Foto-Aufgabe steht so auch auf „Vor dem Start“ (527)
  const rundenFoto=x=>x.typ==='bonus'&&!x.gestrichen&&x.status!=='gestrichen'&&typeof x.foto==='string'&&
    ((x.quelle==='aufgabe'&&x.foto.startsWith('a:'))||(['gemeinsam','lager'].includes(x.quelle)&&x.foto.startsWith('g:')));
  function bonusKarte(s,x){
    const titel=x.quelle==='mauer'?'Schallmauer geknackt':x.quelle==='lager'?'Trainingslager':x.quelle==='gemeinsam'?'Gemeinsam gelaufen':x.quelle==='doppelpass'?'Doppelpass':x.quelle==='aufgabe'?'Foto-Aufgabe':x.quelle==='wochenziel'?'Wochenziel geschafft':x.quelle==='stempel'?'Stempelkarte':'Bonus-Pack';
    return '<li class="p696sp-k p696sp-ev bonus">'+kopfz(esc(titel),x)+'<p class="p696sp-evtext">'+esc(x.name)+' · '+esc(x.text||'')+'</p>'+
      '<div class="p696sp-zeile zwischen unten"><span class="p696sp-pmarke" style="--garn:'+GARN[x.stufe]+'">'+esc(STUFE[x.stufe].toUpperCase())+'-PACK</span>'+verfallen(x)+'<span class="p696sp-zeile">'+
      (rundenFoto(x)?'<button type="button" class="p696sp-knopf" data-spiel="foto" data-ref="'+esc(x.foto)+'" data-titel="'+esc(x.name+' · '+(x.text||''))+'">Foto</button>':'')+evDaumen(s,x)+'</span></div>'+fotoKommentare(s,x)+'</li>';
  }
  // Kommentare unter einem Foto der Runde (531). Ein älterer Server liefert keine, dann steht hier nichts.
  function fotoKommentare(s,x){
    if(!rundenFoto(x)||!Array.isArray(x.kommentare))return '';
    return '<div class="p696sp-kommentare p696sp-fotokommentare" data-fotokommentare="'+esc(x.foto)+'">'+x.kommentare.map(k=>'<p><span><b>'+esc(k.name)+'</b> '+esc(k.text)+'</span>'+
        (k.weg?'<button type="button" class="p696sp-kweg" data-spiel="fotokommentar-weg" data-id="'+esc(k.id)+'" aria-label="Kommentar von '+esc(k.name)+' löschen">Löschen</button>':'')+'</p>').join('')+
      (s.teilnahme?'<div class="p696sp-kommentarzeile"><input name="fk'+esc(x.id)+'" maxlength="280" autocomplete="off" enterkeyhint="send" aria-label="Kommentar zum Foto von '+esc(x.name)+'" placeholder="Kommentar"><button type="button" class="p696sp-knopf" data-spiel="fotokommentar" data-ref="'+esc(x.foto)+'" aria-label="Senden"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>':'')+'</div>';
  }
  // 04 Verlauf mit Daumen. Jedes Ereignis genau einmal. Nie eine Route, nie wer gemeldet hat.
  // „Alle“ ist der Standard und zeigt alles zusammen, neueste zuerst, geteilte Beiträge mitten in der Liste. „Fotos“ zeigt nur Bilder und Beiträge (Lukas, 29.12.2026).
  function spielVerlaufHtml(d,s){
    const vor=!!s.spiel?.vor_start,f=vor?'alle':s.filter||'alle',liste=s.spielverlauf?.eintraege||[];
    const alle=vor?liste.filter(x=>rundenFoto(x)&&x.quelle==='aufgabe'):f==='fotos'?liste.filter(rundenFoto):
      liste.filter(x=>['einheit','schatz','bonus','duell','angriff','pause'].includes(x.typ)&&!(f==='alle'&&spielerBlick(d,s)&&(x.gestrichen||x.status==='gestrichen')));  // Vorschau der Spielleitung ohne Gestrichenes (0.99.971)
    // „Meine“ filtert auf dem Gerät. Eigene Einträge in Prüfung sind immer dabei, auch wenn der Verlauf so weit nicht zurückreicht.
    const v=f!=='meine'?alle:[...alle.filter(x=>x.meins),...meineOffenen(s).filter(e=>!alle.some(x=>x.einheit===e.id)).map(e=>({...e,typ:'einheit',einheit:e.id,id:'e:'+e.id}))].sort((a,b)=>new Date(b.am)-new Date(a.am));
    const daumen=x=>evDaumen(s,x);
    // Kommentare zum Lauf hängen an der Einheit (0.99.680). Fotos kommen über „Beitrag teilen“ und die Aufgaben, die Laufbilder der alten Laufpost gibt es hier nicht mehr (0.99.732).
    const geteilt=new Map((d.sichtbar||[]).map(r=>[r.id,r]));
    const team=x=>{const r=x.lauf&&geteilt.get(x.lauf);if(!r)return '';
      return '<div class="p696sp-kommentare">'+(r.kommentare||[]).map(k=>'<p><b>'+esc(k.name)+'</b> '+esc(k.text)+(d.admin?' <button type="button" class="p696sp-link klein" data-go="moderieren/'+esc(k.id)+'">Entfernen</button>':'')+'</p>').join('')+
        (s.teilnahme?'<div class="p696sp-kommentarzeile"><input name="text'+esc(r.id)+'" maxlength="450" autocomplete="off" aria-label="Kommentar zu diesem Lauf" placeholder="Kommentar"><button type="button" class="p696sp-knopf" data-go="kommentar/'+esc(r.id)+'" aria-label="Senden"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></div>':'')+'</div>';};
    const melde=x=>meldeKnopf(s,x,x.einheit);
    const karte=x=>{
      if(x.typ==='einheit'){
        const karte=x.meins&&x.laufkarte_einsatz,aktiv=karte&&new Date(karte.aktiviert);
        const wirkung=x.status==='gestrichen'?'Lauf gestrichen':x.pack_grund==='elfmeter'?'verschossen':
          karte?.sonder==='joker'?'doppeltes Packgold':'zwei Packs';
        const kartenInfo=karte&&SONDER[karte.sonder]&&Number.isFinite(aktiv.getTime())?
          '<p class="p696sp-leise klein">'+esc(SONDER[karte.sonder][0])+' · '+wirkung+'<br>Aktiviert am '+
          esc(aktiv.toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}))+' Uhr</p>':'';
        const was=x.art==='sport'?'<b class="p696sp-heim">'+esc(x.minuten)+' Min.</b> <span>'+esc(SPORT[x.sport]||x.sport)+'</span>':'<b class="p696sp-heim">'+km(x.meter)+' km</b> <span>in '+dauer(x.sekunden)+(x.laufband?' · Laufband':'')+'</span>';
        return '<li class="p696sp-k p696sp-ev einheit'+(x.status==='gestrichen'?' weg':'')+'"><div class="p696sp-evhaupt">'+kopfz(esc(x.name),x)+'<div class="p696sp-evwert rc-effort '+(x.art==='sport'?'rc-gym':x.laufband?'rc-indoor':'rc-run')+'">'+was+'</div>'+kartenInfo+
          '<div class="p696sp-marken">'+(x.pack?'<span class="p696sp-pmarke" style="--garn:'+GARN[x.pack.stufe]+'">'+esc(STUFE[x.pack.stufe].toUpperCase())+'-PACK</span>':'')+verfallen(x.pack)+marke(x)+(x.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(x.einheit)+'">Nachweis</button>':'')+'</div>'+
          (x.status==='gestrichen'&&x.grund?'<p class="p696sp-grund">Grund: '+esc(x.grund)+'</p>':'')+
          '<div class="p696sp-zeile zwischen unten"><span class="p696sp-leise klein">'+(x.art==='lauf'&&x.meter&&x.sekunden?'Schnitt '+schnitt(x.meter,x.sekunden)+' pro km':'')+'</span><span class="p696sp-zeile">'+melde(x)+daumen(x)+'</span></div>'+'</div>'+
          team(x)+'</li>';
      }
      if(x.typ==='schatz')return '<li class="p696sp-k p696sp-ev schatz">'+MUENZE+'<div><p class="p696sp-lbl orange">Schatz gefunden</p><b class="p696sp-heim goldfarbe">'+goldTxt(x.gold)+' Gold</b><span class="p696sp-leise klein">'+esc(x.name)+', aus einem '+esc(STUFE[x.stufe])+'-Pack · '+esc(vorTxt(x.am))+'</span></div>'+daumen(x)+'</li>';
      if(x.typ==='bonus')return bonusKarte(s,x);
      if(x.typ==='duell'){
        const o=x.ergebnis,zu=x.woche&&heute()>new Date(new Date(x.woche+'T12:00:00').getTime()+6*864e5).toISOString().slice(0,10),m=duellSicht(x);
        return '<li class="p696sp-k p696sp-ev duell">'+kopfz(zu?'Duell entschieden':'Duell läuft',x)+'<div class="p696sp-duellzeile"><span>'+esc(x.a||'ausgetreten')+'</span><b class="p696sp-heim">'+kmKurz(x.a_meter)+' : '+kmKurz(x.b_meter)+'</b><span>'+esc(x.b||'ausgetreten')+'</span></div>'+
          '<p class="p696sp-leise klein mitte">Kilometer'+(x.art==='gefordert'?' · gefordert':'')+(zu?(o==='a'||o==='b'?' · '+esc((o==='a'?x.a:x.b)||'')+' gewinnt':o==='gleich'?' · Gleichstand':o==='entfallen'?' · entfallen':''):'')+(zu&&x.meins&&m?' · für dich '+goldTxt(m.gold)+' Gold':'')+'</p></li>';
      }
      if(x.typ==='angriff'&&EX)return EX.verlaufKarte(x,kopfz);
      if(x.typ==='pause')return '<li class="p696sp-k p696sp-ev klein"><b>'+esc(x.name)+'</b> pausiert seit '+esc(tagName(x.ab))+(x.bis&&x.bis<String(d.ende).slice(0,10)?', wieder fit ab '+esc(tagName(new Date(new Date(x.bis+'T12:00:00').getTime()+864e5).toISOString().slice(0,10))):'')+'</li>';
      return '<li class="p696sp-k p696sp-ev klein">'+kopfz('Spielleitung',x)+'<p class="p696sp-evtext">'+esc(x.text)+(x.name?' · '+esc(x.name):'')+'</p>'+(x.grund?'<p class="p696sp-grund">'+esc(x.grund)+'</p>':'')+'</li>';
    };
    // Vor dem Start nur aktuelle Aufgabenfotos, keine internen Eingriffe. Filter und Beiträge kommen mit den ersten Läufen.
    if(s.spiel?.vor_start)return '<div class="p696sp p696sp-seite" data-spiel-verlauf data-frisch="puls">'+kopf('','Feed',ichKnopf)+fotoAufgabeVor(s)+
      (v.length?'<ul class="p696sp-evliste">'+v.map(karte).join('')+'</ul>':'<div class="p696sp-k"><p>'+(fotoVor(s)?.au.aufgabe?'Noch ist kein Foto da. Mach den Anfang.':'Hier steht noch nichts. Mit dem Start der Runde geht es los.')+'</p></div>')+'</div>';
    const teilen=['alle','fotos'].includes(f)&&s.teilnahme&&!spielerBlick(d,s);
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf data-frisch="puls">'+kopf('','Feed',ichKnopf)+
      '<div class="p696sp-chips2" role="group" aria-label="Filter">'+[['alle','Alle'],['fotos','Fotos'],['team','Team'],['meine','Meine'],['laeufe','Läufe'],...(EX?[['karten','Karten']]:[]),['schaetze','Schätze']].map(([k,t])=>'<button type="button" class="'+(f===k?'an':'')+'" aria-pressed="'+(f===k)+'" data-spiel="filter" data-filter="'+k+'">'+t+'</button>').join('')+'</div>'+
      (teilen?zeilenKnopf('teamfeed','Beitrag teilen','Ein Foto oder ein paar Worte für die Runde')+'<section data-feedposts aria-label="Geteilte Beiträge"><p role="status">Beiträge werden geladen …</p></section>':'')+
      (v.length||teilen&&f==='alle'?'<ul class="p696sp-evliste">'+v.map(x=>karte(x).replace('<li ','<li data-am="'+esc(x.am||'')+'" ')).join('')+'</ul>':teilen?'':'<div class="p696sp-k"><p>'+(f==='meine'?'Von dir steht hier noch nichts.':'Noch keine Beiträge in dieser Runde.')+'</p></div>')+'</div>';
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
  function mischen(liste,teile){
    const alt=new Map([...liste.querySelectorAll(':scope>[data-post]')].map(x=>[x.dataset.post,x])),zeit=x=>Date.parse(x.dataset.am)||0;
    const posts=teile.map(html=>{
      const ort=document.createElement('ul');ort.innerHTML=html;const neu=ort.firstElementChild,da=alt.get(neu.dataset.post);
      if(da?.__html===html){alt.delete(da.dataset.post);return da;}
      neu.__html=html;return neu;
    }).sort((a,b)=>zeit(b)-zeit(a));
    alt.forEach(x=>x.remove());
    const folge=[];
    for(const x of liste.querySelectorAll(':scope>li:not([data-post])')){while(posts.length&&zeit(posts[0])>zeit(x))folge.push(posts.shift());folge.push(x);}
    let ort=liste.firstElementChild;
    for(const x of folge.concat(posts)){if(x===ort)ort=ort.nextElementSibling;else liste.insertBefore(x,ort);}
  }
  async function feedPosts(dlg,d,s){
    const box=dlg.querySelector('[data-feedposts]'),uid=P696Tracker.owner();
    if(!box||!uid||!s?.teilnahme||spielerBlick(d,s))return;
    // Unter „Alle“ stehen die Beiträge nach Uhrzeit zwischen den Einträgen, unter „Fotos“ gesammelt darüber
    const feed=box.closest('[data-spiel-verlauf]'),misch=(s.filter||'alle')==='alle'?feed?.querySelector('.p696sp-evliste'):null;
    const token=box.__lesen={},aktuell=()=>dlg.open&&dlg.contains(box)&&box.__lesen===token&&uid===P696Tracker.owner()&&states.get(d)===s;
    const rpc=(aktion,daten={})=>P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:aktion,p_daten:daten},uid);
    function zeigen(r){
      if(!aktuell())return;
      if(!Array.isArray(r?.posts))throw Error();
      const tag=misch?'li':'article';
      const teile=r.posts.map((x,i)=>{
        const bild=typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild);
        const name=x.meins?'Du':esc(x.name);
        return '<'+tag+' class="p696sp-k'+(misch?' p696sp-ev':'')+'" data-post="'+esc(x.id)+'" data-am="'+esc(x.am||'')+'">'+kopfz(name,x)+
          (bild?'<img '+(i||misch?'loading="lazy"':'fetchpriority="high"')+' alt="Foto von '+(x.meins?'dir':name)+'" src="'+x.bild+'">':'')+
          (x.inhalt?'<p>'+esc(x.inhalt)+'</p>':'')+
          (x.meins?'<small>'+esc(x.jubel||0)+' Likes</small>':'<button type="button" class="p696sp-daumen" data-jubel="'+esc(x.id)+'" aria-label="Gefällt mir, '+esc(x.jubel||0)+'" aria-pressed="'+!!x.applaudiert+'"'+(x.applaudiert?' disabled':'')+'>'+daumenSvg+'<span>'+esc(x.jubel||0)+'</span></button>')+'</'+tag+'>';
      });
      if(misch)mischen(misch,teile);
      box.innerHTML=(misch?'':teile.join(''))||(!teile.length&&!feed?.querySelector(misch?'.p696sp-ev':'.bonus')?'<p>Noch keine Beiträge. Teile das erste Foto mit deiner Runde.</p>':'');
    }
    box.onclick=async e=>{
      const b=e.target.closest('[data-jubel]');
      if(!aktuell()||!b||b.disabled)return;
      b.disabled=true;
      try{zeigen(await rpc('jubel',{id:b.dataset.jubel}));}
      catch{if(aktuell()){b.disabled=false;b.textContent='Erneut versuchen';}}
    };
    if(misch)misch.onclick=box.onclick;
    try{zeigen(await rpc('lesen'));}
    catch{if(aktuell()){
      box.innerHTML='<button type="button" class="p696sp-knopf">Beiträge erneut laden</button>';
      box.firstChild.onclick=()=>feedPosts(dlg,d,s);
    }}
  }
  function teamfeed(dlg,d,msg){
    if(dlg.querySelector('dialog[open][aria-label="Beitrag teilen"]'))return;
    const uid=P696Tracker.owner(),ruf=(aktion,daten={})=>P696Tracker.rpc('fitness_feed',{p_konto:uid,p_raum:null,p_lauf:d.id,p_aktion:aktion,p_daten:daten},uid);
    const klar=e=>new Error(e?.message==='Pause'?'Bitte warte einen Moment. Bis zu 15 Beiträge am Tag sind möglich.':e?.code==='42501'?'Schalte zuerst in „Dein Bereich“ unter Freigaben frei, dass das Team deine Läufe sieht.':'Das hat nicht geklappt. Versuch es gleich noch einmal.');
    let bild=null,nr=0,laedt=false,beobachter=null;
    const sub=blatt(dlg,'Beitrag teilen','<p class="p696sp-hinweis">Für alle in der Runde, mit deinem Kurznamen. 30 Tage sichtbar.</p>'+
      '<label class="p696sp-drop" data-feedfoto-wahl><input type="file" name="foto" accept="image/*"><span data-fotoname>Foto wählen</span></label><img class="p696sp-bild" data-feedbild alt="Dein Foto" hidden>'+
      '<button type="button" class="p696sp-neben" data-fotoweg hidden>Foto entfernen</button>'+galerieHinweis()+
      '<label>Dein Text<textarea name="text" rows="3" maxlength="280" placeholder="Wie war dein Lauf?"></textarea></label>',
      async f=>{
        if(laedt)throw new Error('Das Foto wird noch vorbereitet.');
        const text=String(f.get('text')||'').trim();
        if(!text&&!bild)throw new Error('Wähl ein Foto oder schreib ein paar Worte.');
        await ruf('post',{text,bild,push:false}).catch(e=>{throw klar(e);});
        msg('Gepostet.');
      },'Posten',null);
    sub.ohneNeuladen=true;
    sub.addEventListener('close',()=>feedPosts(dlg,d,states.get(d)),{once:true});
    const input=sub.querySelector('input[name=foto]'),weg=sub.querySelector('[data-fotoweg]'),vorschau=sub.querySelector('[data-feedbild]'),status=sub.querySelector('.p696sp-status'),wahlFeld=sub.querySelector('[data-feedfoto-wahl]');
    const zeig=()=>{vorschau.hidden=!bild;if(bild)vorschau.src=bild;else vorschau.removeAttribute('src');weg.hidden=!bild;sub.querySelector('[data-fotoname]').textContent=bild?'Anderes Foto wählen':'Foto wählen';};
    input.onchange=async()=>{
      if(!input.files?.length)return;
      const z=++nr;laedt=true;status.textContent='Foto wird vorbereitet …';
      try{const neu=await feedBild(input.files[0]);if(z!==nr)return;bild=neu;status.textContent=neu?'Poste nur Bilder, mit denen alle darauf einverstanden sind.':'';}
      catch(e){if(z===nr){bild=null;status.textContent=e.message;}}
      finally{if(z===nr){laedt=false;input.value='';if(sub.isConnected)zeig();}}
    };
    weg.onclick=()=>{nr++;laedt=false;bild=null;status.textContent='';zeig();input.focus();};
    // Was schon im Feed steht. Gesehenes gilt auch in der Vereins-App als gelesen, sonst bliebe dort die Zahl stehen.
    const liste=document.createElement('section');liste.className='p696sp-feed';liste.setAttribute('aria-label','Beiträge der Runde');
    sub.querySelector('.p696sp-blattfuss').before(liste);
    const wiederSichtbar=()=>{
      if(document.hidden||!beobachter)return;
      beobachter.disconnect();
      liste.querySelectorAll('[data-neu]').forEach(x=>beobachter.observe(x));
    };
    document.addEventListener('visibilitychange',wiederSichtbar);
    sub.addEventListener('close',()=>document.removeEventListener('visibilitychange',wiederSichtbar),{once:true});
    const zeichne=posts=>{
      beobachter?.disconnect();
      liste.innerHTML=!posts.length?'':'<p class="p696sp-klein">ZULETZT GETEILT</p>'+posts.map(x=>'<article data-post="'+esc(x.id)+'"'+(x.meins?'':' data-neu')+'><div class="p696sp-reihe"><b>'+(x.meins?'Du':esc(x.name))+'</b><small>'+esc(wann(x.am))+'</small></div>'+
        (x.inhalt?'<p>'+esc(x.inhalt)+'</p>':'')+(typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild)?'<img class="p696sp-bild" loading="lazy" alt="Foto von '+(x.meins?'dir':esc(x.name))+'" src="'+x.bild+'">':'')+
        (x.meins?'<button type="button" class="p696sp-neben" data-loeschen="'+esc(x.id)+'">Löschen</button>':'')+'</article>').join('');
      if(typeof IntersectionObserver!=='undefined'&&window.svFeedSeen){
        beobachter=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting&&x.intersectionRatio>=.5&&!document.hidden&&liste.contains(x.target)&&x.target.hasAttribute('data-neu')){beobachter.unobserve(x.target);x.target.removeAttribute('data-neu');window.svFeedSeen(uid,null,d.id,x.target.dataset.post);}}),{root:sub,threshold:.5});
        liste.querySelectorAll('[data-neu]').forEach(x=>beobachter.observe(x));
      }
    };
    const lesen=()=>ruf('lesen').then(r=>{
      if(!sub.open||!Array.isArray(r?.posts))return;
      wahlFeld.hidden=r.foto_erlaubt===false;
      if(r.foto_erlaubt===false&&!sub.querySelector('[data-fotohinweis]'))wahlFeld.insertAdjacentHTML('afterend','<p class="p696sp-hinweis" data-fotohinweis>Für Fotos schalte in „Dein Bereich“ die Fotofreigabe ein.</p>');
      zeichne(r.posts);
    });
    liste.addEventListener('click',async e=>{
      const b=e.target.closest('[data-loeschen]');if(!b||b.disabled)return;
      if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich löschen?';return;}
      b.disabled=true;
      try{await ruf('weg',{id:b.dataset.loeschen});await lesen();}catch(err){b.disabled=false;status.textContent=klar(err).message;}
    });
    sub.addEventListener('close',()=>beobachter?.disconnect(),{once:true});
    lesen().catch(e=>{if(sub.open&&e?.code==='42501')status.textContent=klar(e).message;});
  }

  // 27 Eintrag melden. Danach zeichnet nur der Verlauf neu, die Runde lädt nicht.
  function melden(dlg,d,e,zeichnen,msg){
    const s=states.get(d);
    const sub=blatt(dlg,'Eintrag melden','<div class="p696sp-karte"><b>'+esc(e.name)+'</b> · '+esc(wann(e.am))+'<br>'+zeile(e)+'</div><p class="p696sp-klein">WAS STIMMT NICHT?</p>'+
      '<div class="p696sp-wahl">'+MELDEN.map(([k,t],i)=>'<label><input type="radio" name="grund" value="'+k+'"'+(i?'':' checked')+'><span>'+esc(t)+'</span></label>').join('')+'</div>'+
      '<label class="p696sp-ohne">Kurz erklären (freiwillig)<input name="text" maxlength="300" autocomplete="off"></label><p class="p696sp-fuss">Die Spielleitung prüft. Nur sie sieht, wer gemeldet hat.</p>',
      async f=>{await api(d,'melden',{id:e.id,grund:f.get('grund'),text:f.get('text')||''});
        for(const x of [...(s?.spielverlauf?.eintraege||[]),...(s?.verlauf?.eintraege||[])])if((x.einheit||x.id)===e.id)x.gemeldet=true;
        msg('Gemeldet. Die Spielleitung sieht sich den Eintrag von '+e.name+' an. Bis dahin bleibt alles, wie es ist.');},'Melden',zeichnen);
    sub.nurBeiAenderung=true;
  }
  async function nachweis(dlg,d,e,zeichnen,msg){
    const r=await api(d,'bild',{id:e.id}),s=states.get(d)||{};
    const sub=blatt(dlg,'Nachweis',r?.bild&&/^data:image\/jpeg;base64,/.test(r.bild)?'<p>'+esc(e.name)+' · '+zeile(e)+'</p><img class="p696sp-bild" alt="Nachweis von '+esc(e.name)+'" src="'+esc(r.bild)+'">':'<p>Der Nachweis ist nicht mehr gespeichert.</p>',null,'',null);
    sub.ohneNeuladen=true;
    // Wer sich den Nachweis ansieht, kann den Eintrag gleich hier melden
    if(meldbar(s,e)&&!e.gemeldet){
      sub.querySelector('.p696sp-blattfuss').insertAdjacentHTML('afterbegin','<button type="button" class="p696sp-neben" data-melden>Eintrag melden</button>');
      sub.querySelector('[data-melden]').onclick=()=>{sub.danach=()=>melden(dlg,d,e,zeichnen,msg);sub.close();};
    }
    return sub;
  }
  // 12 Spielleitung: streichen mit Grund
  function streichen(dlg,d,e,refresh,msg){
    blatt(dlg,'Eintrag streichen','<div class="p696sp-karte"><b>'+esc(e.name)+'</b> · '+esc(wann(e.am))+'<br>'+zeile(e)+'</div>'+
      '<label>Grund für alle im Verlauf<textarea name="grund" minlength="3" maxlength="300" required></textarea></label><p class="p696sp-hinweis">Streichen nimmt Kilometer, Minuten und die Einheit zurück. Es steht mit Grund im Verlauf.</p>',
      async f=>{const g=String(f.get('grund')||'').trim();if(g.length<3)throw new Error('Bitte kurz begründen, warum gestrichen wird.');await api(d,'streichen',{id:e.id,grund:g});msg('Gestrichen.');},'Streichen',refresh);
  }
  function nachtragen(dlg,d,refresh,msg){
    const l=states.get(d)?.leitung||{},w=states.get(d)?.werte||{};
    const leute=(l.teilnehmer||[]).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('');
    const sub=blatt(dlg,'Einheit nachtragen','<p>Nur bei App-Ausfall. Der Nachtrag steht mit Grund im Verlauf.</p><label>Teilnehmer<select name="person">'+leute+'</select></label>'+
      '<label>Tag<input type="date" name="tag" max="'+heute()+'" value="'+heute()+'"></label>'+
      '<div class="p696sp-seg" role="radiogroup" aria-label="Art der Einheit"><label><input type="radio" name="art" value="lauf" checked><span>Lauf</span></label><label><input type="radio" name="art" value="sport"><span>Anderer Sport</span></label></div>'+
      '<div data-teil="lauf"><div class="p696sp-zwei"><label>Strecke in km<input name="km" inputmode="decimal"></label><label>Zeit<input name="dauer" inputmode="text" maxlength="8" placeholder="47:10"></label></div></div>'+
      '<div data-teil="sport" hidden><label>Sportart<select name="sport">'+(w.sportarten||Object.keys(SPORT)).filter(k=>k!=='kraft'&&k!=='kurs').map(k=>'<option value="'+esc(k)+'">'+esc(SPORT[k]||k)+'</option>').join('')+'</select></label><label>Minuten<input name="minuten" type="number" inputmode="numeric"></label></div>'+
      '<label>Grund<input name="grund" maxlength="300" placeholder="App war ausgefallen"></label>',
      async f=>{
        const art=f.get('art'),p={client:crypto.randomUUID(),person:f.get('person'),tag:f.get('tag'),art,grund:String(f.get('grund')||'').trim()};
        if(art==='lauf')Object.assign(p,{meter:metersLesen(f.get('km')),sekunden:zeitLesen(f.get('dauer'))});else Object.assign(p,{sport:f.get('sport'),minuten:Number(f.get('minuten'))});
        await api(d,'nachtragen',p);msg('Nachgetragen.');
      },'Nachtragen',refresh);
    const form=sub.querySelector('form');
    form.addEventListener('change',()=>form.querySelectorAll('[data-teil]').forEach(x=>x.hidden=x.dataset.teil!==form.art.value));
  }
  // Werte der Runde. Stufe 2 dazu: Gold im Tagespack, Schatz, Pack-Limits (468, p696_spiel 'wert'). Gilt nie rückwirkend.
  const WERTE2=[['tagesgold','Gold im Tagespack',0,100,1],['schatz_gold','Schatz in Gold',0,10000,1],['schatz_chance','Schatz-Chance in Prozent',0,10,.01],['schatz_max_person','Schatz höchstens je Person',1,14,1],
    ['packs_tag','Lauf-Packs pro Tag',1,3,1],['packs_woche','Lauf-Packs pro Woche',1,14,1],['sport_packs_tag','Sport-Packs pro Tag',1,3,1],['sport_packs_woche','Sport-Packs pro Woche',1,14,1]];
  async function werte(dlg,d,refresh,msg){
    const w=states.get(d)?.werte,w2=(await api2(d,'regeln').catch(()=>null))?.werte;
    if(!w2||!w||WERTE2.some(([k])=>w2[k]==null))return msg('Regeln konnten nicht geladen werden. Bitte erneut öffnen.');
    blatt(dlg,'Werte ändern','<label>Anderer Sport zählt ab Minuten<input name="sport_min" type="number" min="10" max="180" value="'+esc(w.sport_min||30)+'"></label>'+
      WERTE2.map(([k,t,mi,ma,st])=>'<label>'+esc(t)+'<input name="'+k+'" type="number" inputmode="decimal" min="'+mi+'" max="'+ma+'" step="'+st+'" value="'+esc(w2[k]??'')+'"></label>').join('')+
      '<label>Grund für alle im Verlauf<input name="grund" maxlength="300"></label><p class="p696sp-hinweis">Jede Änderung steht im Verlauf und gilt nur für Packs, die danach entstehen.</p>',
      async f=>{
        const grund=String(f.get('grund')||'').trim();const werte={};
        if(Number(f.get('sport_min'))!==Number(w.sport_min||30))werte.sport_min=Number(f.get('sport_min'));
        for(const [k] of WERTE2){const v=String(f.get(k)??'').replace(',','.');if(v!==''&&Number(v)!==Number(w2[k]))werte[k]=Number(v);}
        const n=Object.keys(werte).length;
        if(n)await api2(d,'regelpaket',{werte,grund});
        msg(n?'Gespeichert.':'Nichts geändert.');
      },'Speichern',refresh);
  }

  // Verlauf aus den Einheiten (Stufe 1): nur Rückfall, wenn der Spielverlauf nicht lädt. Gleiche Seite wie 04.
  function verlaufHtml(d,s){
    const v=s.verlauf||{},ab=Number(s.werte?.einheit_meter)||3000,eintraege=(v.eintraege||[]).filter(e=>e.art!=='lauf'||Number(e.meter)>=ab);  // kurze Läufe zählen nur für die Kilometer (512)
    const ein=eintraege.map(e=>'<li class="p696sp-k p696sp-ev einheit'+(e.status==='gestrichen'?' weg':'')+'"><div class="p696sp-evhaupt"><div class="p696sp-zeile zwischen"><b>'+esc(e.name)+'</b><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      '<div class="p696sp-evwert">'+zeile(e)+'</div><div class="p696sp-marken">'+marke(e)+'</div>'+
      (e.status==='gestrichen'&&e.grund?'<p class="p696sp-grund">Grund: '+esc(e.grund)+'</p>':'')+
      '<div class="p696sp-zeile unten">'+meldeKnopf(s,e,e.id)+'</div>'+'</div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nachweis</button>':'')+'</li>').join('');
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf>'+kopf('','Feed',ichKnopf)+
      (ein?'<ul class="p696sp-evliste">'+ein+'</ul>':'<div class="p696sp-k"><p>Noch keine Einheit in dieser Runde.</p></div>')+
      '<p class="p696sp-leise klein mitte">Die gelaufene Route zeigt der Verlauf nie.</p></div>';
  }
  function leitungHtml(d,s){
    const l=s.leitung||{},z=l.zahlen||{},liste=l.pruefen||[];
    const karte=e=>'<li class="p696sp-k p696sp-pruef'+((e.meldungen||[]).length?' gemeldet':'')+'"><div class="p696sp-pruefkopf"><div><b>'+esc(e.name)+'</b> · '+zeile(e)+'<br><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nachweis</button>':'')+'</div>'+
      ((e.pflicht||[]).length?'<p class="p696sp-pflicht"><b>Pflichtprüfung</b> '+e.pflicht.map(esc).join(' · ')+'</p>':'')+
      ((e.markiert||[]).length?'<p class="p696sp-grund">'+e.markiert.map(esc).join(' · ')+'</p>':'')+
      (e.ausgelesen&&e.eingetragen&&e.art==='lauf'&&e.ausgelesen.lesbar?'<p class="p696sp-leise klein">Ausgelesen: '+km(e.ausgelesen.meter)+' km in '+dauer(e.ausgelesen.sekunden)+(e.ausgelesen.datum?' am '+esc(e.ausgelesen.datum):'')+
        ' · Eingetragen: '+km(e.eingetragen.meter)+' km in '+dauer(e.eingetragen.sekunden)+'</p>':'')+
      (e.meldungen||[]).map(m=>'<p class="p696sp-grund">Gemeldet von '+esc(m.von)+': '+esc((MELDEN.find(x=>x[0]===m.grund)||[0,m.grund])[1])+(m.text?' · „'+esc(m.text)+'“':'')+'</p>').join('')+
      '<div class="p696sp-zwei"><button type="button" class="p696sp-knopf an" data-spiel="passt" data-id="'+esc(e.id)+'">Passt</button><button type="button" class="p696sp-knopf streichen" data-spiel="streichen" data-id="'+esc(e.id)+'">Streichen</button></div></li>';
    return '<div class="p696sp p696sp-seite" data-spiel-leitung>'+kopf('Nur für die Spielleitung sichtbar','Spielleitung',zurueck('team'))+
      '<div class="p696sp-drei3"><div class="p696sp-k"><b class="p696sp-heim">'+(z.angemeldet??0)+'</b><span>angemeldet</span></div><div class="p696sp-k"><b class="p696sp-heim">'+(z.heute_aktiv??0)+'</b><span>heute aktiv</span></div><div class="p696sp-k'+(z.zu_pruefen?' warm':'')+'"><b class="p696sp-heim">'+(z.zu_pruefen??0)+'</b><span>zu prüfen</span></div></div>'+
      '<p class="p696sp-lbl">Zu prüfen</p>'+gemeldeteFotos(l)+(liste.length?'<ul class="p696sp-evliste">'+liste.map(karte).join('')+'</ul><p class="p696sp-leise klein">Läufe ab Gold-Pack und Zeiten unter den ersten drei einer Bestenliste stehen immer hier. Sie zählen schon, „Passt“ nimmt sie aus der Liste. Streichen rechnet Pack, Gold und Squad-Gold komplett zurück.</p>'+
        (Number(z.zu_pruefen)>liste.length?'<p class="p696sp-leise klein">Gezeigt werden '+liste.length+' von '+esc(z.zu_pruefen)+'. Der Rest rückt nach.</p>':''):(l.fotos||[]).length?'':'<div class="p696sp-k"><p>Gerade ist nichts zu prüfen.</p></div>')+
      '<details class="p696sp-adminfold"><summary>Regeln &amp; Werte</summary><div class="p696sp-k p696sp-zeile zwischen"><div><b>Werte der Runde</b><span class="p696sp-leise klein">Anderer Sport ab '+esc(l.werte?.sport_min??s.werte?.sport_min??30)+' Minuten, Tagespack, Schatz, Pack-Limits</span></div><button type="button" class="p696sp-knopf" data-spiel="werte">Ändern</button></div>'+
      '</details><p class="p696sp-lbl">Diese Woche</p>'+aufgabeLeitHtml(s)+
      '<details class="p696sp-adminfold"><summary>Spielerfotos &amp; Nachträge</summary><div class="p696sp-k p696sp-zeile zwischen"><div><b>Spielerfotos hochladen</b><span class="p696sp-leise klein">Fotos des Vereins für die Spielerkarten</span></div><button type="button" class="p696sp-knopf" data-spiel="spielerfotos">Öffnen</button></div>'+
      '<div class="p696sp-k p696sp-zeile zwischen"><div><b>Einheit nachtragen</b><span class="p696sp-leise klein">nur bei App-Ausfall</span></div><button type="button" class="p696sp-knopf" data-spiel="nachtragen">Öffnen</button></div></details></div>';
  }
  function aufgabeLeitHtml(s){
    const au=s.aufgabe;if(!au)return '';
    const f=(au.fotos||[]);
    const wo=aufgabeWochen(au),erste=wo[0],zweite=wo[1],satz=w=>w.titel?esc(w.titel):'noch nichts festgelegt',name=w=>w.nr<1?'Vor dem Start':au.vor_start?'Woche '+esc(w.nr):'Nächste Woche';
    return '<div class="p696sp-k" data-aufgabe-leit><div class="p696sp-zeile zwischen"><div><b>'+(!erste?'Die Runde ist vorbei':au.vor_start?'Foto-Aufgabe vor dem Start: '+satz(erste):au.aufgabe?'Foto-Aufgabe: '+esc(au.aufgabe.titel):'Diese Woche noch keine Foto-Aufgabe')+'</b>'+
      (zweite?'<span class="p696sp-leise klein">'+(zweite.titel||au.vor_start?name(zweite)+': '+satz(zweite):'Für nächste Woche noch nichts festgelegt')+'</span>':'')+'</div>'+(erste?'<button type="button" class="p696sp-knopf" data-spiel="aufgabe-setzen">Festlegen</button>':'')+'</div>'+
      (f.length?'<ul class="p696sp-liste">'+f.map(x=>'<li class="'+(x.gestrichen?'weg':'')+'"><span>'+esc(x.name)+' · '+esc(wann(x.am))+(x.gestrichen?' · gestrichen':'')+'</span>'+
        (x.gestrichen?'':'<button type="button" class="p696sp-knopf" data-spiel="foto" data-ref="'+esc(x.ref)+'" data-titel="'+esc(x.name)+'">Ansehen</button>')+'</li>').join('')+'</ul>':'')+'</div>';
  }
  // 28 Eintrag oder Foto gestrichen: einmal zeigen, bis „Verstanden“, danach steht es mit Grund nur noch im Verlauf
  const gesehenKey=(d,id)=>'p696sp-gestrichen:'+(P696Tracker.owner?.()||'')+':'+id;
  function fotoGestrichenHtml(d,s){
    const au=s.aufgabe,m=au?.mein,id='foto:'+au?.woche+':'+(m?.am||'');
    if(!m?.gestrichen||localStorage.getItem(gesehenKey(d,id)))return '';
    return '<section class="p696sp-k p696sp-gestrichen2" data-spiel-gestrichen data-foto><p class="p696sp-lbl orange">Foto gestrichen</p><b>Dein Foto zur Foto-Aufgabe</b>'+
      (m.grund?'<div class="p696sp-grundkasten"><span class="p696sp-lbl">Grund der Spielleitung</span><br>'+esc(m.grund)+'</div>':'')+
      '<p class="p696sp-leise">Das Pack dafür ist zurückgenommen.'+(au.laeuft&&au.aufgabe?' Bis Sonntag, 23:59 Uhr kannst du ein neues Foto hochladen.':'')+' Nachlesen kannst du das im Verlauf.</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="verstanden" data-id="'+esc(id)+'">Verstanden</button></section>';
  }
  function gestrichenHtml(d,s){
    const e=(s.meine||[]).find(x=>x.status==='gestrichen'&&!localStorage.getItem(gesehenKey(d,x.id)));
    if(!e)return fotoGestrichenHtml(d,s);
    const zur=e.art==='sport'?['die Einheit '+esc(SPORT[e.sport]||e.sport),esc(e.minuten)+' Minuten in deinen Trainingsminuten']:['<b>'+km(e.meter)+' km</b> in Kilometern und Wertungen','die Einheit vom '+esc(tagName(e.tag))];
    return '<section class="p696sp-k p696sp-gestrichen2" data-spiel-gestrichen><p class="p696sp-lbl orange">Eintrag gestrichen</p><b>'+(e.art==='sport'?'Dein Training':'Dein Lauf')+' · '+esc(tagName(e.tag))+'</b><span class="p696sp-leise">'+zeile(e)+'</span>'+
      '<div class="p696sp-grundkasten"><span class="p696sp-lbl">Grund der Spielleitung</span><br>'+esc(e.grund||'')+'</div><p class="p696sp-lbl">Das wurde zurückgerechnet</p><ul class="p696sp-zurueck">'+zur.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
      '<p class="p696sp-leise klein">Neuer Stand: '+esc(s.summen?.einheiten??0)+' Einheiten · '+km(s.summen?.meter)+' km · '+esc(s.summen?.minuten??0)+' Minuten</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="verstanden" data-id="'+esc(e.id)+'">Verstanden</button></section>';
  }

  async function videoDialog(dlg,d,karte,refresh){
    const uid=P696Tracker.owner();
    if(!uid||!karte?.video_an||karte.sonder!=='videobeweis')return;
    const aktuell=sub=>uid===P696Tracker.owner()&&sub.isConnected&&sub.open;
    const inhalt=p=>[p.spieler||p.spielerkarte?.name,SONDER[p.sonderkarte]?.[0],p.schatz_gold?goldTxt(p.schatz_gold)+' Schatzgold':''].filter(Boolean).join(' · ');
    let packs=[];
    const sub=blatt(dlg,'Videobeweis','<div data-auswahl><p>Deine Packs werden geladen …</p></div>',
      async(form,dialog)=>{
        const pack=packs.find(x=>x.id===form.get('pack'));
        if(!aktuell(dialog)||!pack)return false;
        const feld=dialog.querySelector('select');
        feld.disabled=true;
        let r;
        try{r=await api2(d,'videobeweis',{id:karte.id,pack:pack.id});}
        finally{feld.disabled=false;}
        if(!aktuell(dialog))return false;
        if(r?.id!==pack.id||!Number.isFinite(r.gold)||!Number.isFinite(r.gold_jetzt))throw Error('Ziehung unbestätigt. Schließe die Ansicht zum Aktualisieren.');
        senden.remove();
        const zu=dialog.querySelector('[data-zu]');
        zu.textContent='Fertig';
        box.innerHTML='<div class="p696sp-mitte p696sp-video-result">'+packSvg(pack.stufe,true)+'<p>'+esc(STUFE[pack.stufe])+'-Pack</p>'+
          '<p><s>'+goldTxt(r.gold_zuvor)+' Gold</s> → <b>'+goldTxt(r.gold)+' Gold</b></p>'+
          (inhalt(r)?'<p>'+esc(inhalt(r))+'</p>':'')+'<p>Neuer Stand <b>'+goldTxt(r.gold_jetzt)+' Gold</b></p></div>';
        dialog.querySelector('[role="status"]').textContent='Videobeweis gespielt.';
        zu.focus();
        return false;
      },'Neu ziehen',()=>uid===P696Tracker.owner()&&refresh());
    const box=sub.querySelector('[data-auswahl]'),senden=sub.querySelector('.p696sp-haupt');
    senden.disabled=true;
    try{
      const antwort=await api2(d,'videopacks',{});
      if(!aktuell(sub))return;
      if(!Array.isArray(antwort?.packs))throw Error('Packliste nicht verfügbar.');
      packs=antwort.packs;
      if(!packs.length){box.textContent='Kein geöffnetes Pack für den Videobeweis verfügbar.';senden.remove();return;}
      box.innerHTML='<label>Geöffnetes Pack<select name="pack" required><option value="">Bitte auswählen</option>'+
        packs.map(x=>'<option value="'+esc(x.id)+'">'+esc(String(x.tag).slice(5,10).split('-').reverse().join('.')+'. · '+STUFE[x.stufe]+' · '+goldTxt(x.gold)+' Gold')+'</option>').join('')+
        '</select></label><p data-alt aria-live="polite"></p><p>Gold und Karten werden ersetzt. Auch ein schlechteres Ergebnis zählt.</p>';
      const feld=box.querySelector('select');
      feld.onchange=()=>{
        const pack=packs.find(x=>x.id===feld.value);
        box.querySelector('[data-alt]').textContent=pack?[pack.text,inhalt(pack)].filter(Boolean).join(' · '):'';
        senden.disabled=!pack;
      };
    }catch(err){if(aktuell(sub)){box.textContent='Laden fehlgeschlagen. Öffne den Videobeweis erneut.';senden.remove();}}
  }

  function laufkartenHand(hand,an,angriffe,sp){
    const aktiv=hand.find(x=>x.aktiviert);
    const liste=aktiv?[aktiv,...hand.filter(x=>x!==aktiv)]:hand;
    return '<div class="rc-hand"><ul tabindex="0" aria-label="Meine Sonderkarten" class="p696sp-handliste">'+liste.map((x,index)=>{
      const [titel,text]=SONDER[x.sonder]||[x.sonder,''];
      const button=an&&!aktiv&&x.id&&x.spielbar===true&&['joker','doppelpack','elfmeter','doppelpass'].includes(x.sonder);
      return '<li data-face="'+esc(x.sonder)+'">'+heimdruck(x.sonder)+
        '<span class="p696sp-leise klein">'+esc(text)+'</span>'+kartenAblauf(x,sp)+
        (x.aktiviert?'<strong class="p696sp-einsatz">Aktiv seit '+esc(new Date(x.aktiviert).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}))+' Uhr</strong>':
         x.sonder==='videobeweis'&&x.video_an?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="videobeweis" data-id="'+esc(x.id)+'">Pack auswählen</button>':
         x.sonder==='vorlage'&&Array.isArray(x.vorlage_an)?(x.vorlage_an.length?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="vorlage" data-id="'+esc(x.id)+'">Bronze-Pack verschenken</button>':'<span class="p696sp-leise klein">Noch kein Mitspieler verfügbar</span>'):
         button?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="laufkarte" data-id="'+esc(x.id)+'">'+esc(titel)+' aktivieren</button>':
         EX&&ANGRIFF.has(x.sonder)&&typeof angriffe==='boolean'?(angriffe?'<button type="button" class="p696-btn p696sp-einsatz" data-spiel="ex-angriff" data-id="'+esc(x.id)+'">Ziel wählen</button>':'<span class="p696sp-leise klein">Angriffe sind gerade nicht möglich</span>'):
         EX&&x.sonder==='schienbeinschoner'?'<span class="p696sp-leise klein">Liegt bereit</span>':
         !x.spielbar?'<span class="p696sp-leise klein">Noch nicht spielbar</span>':'')+'</li>';
    }).join('')+'</ul>'+(liste.length>1?'<div class="rc-nav"><button type="button" aria-label="Vorige Karte" disabled>‹</button><span aria-live="polite">1 / '+liste.length+'</span><button type="button" aria-label="Nächste Karte">›</button></div>':'')+'</div>';
  }
  // 07 Karten: Die Freigabe und der aktive Zustand kommen vom Server.
  // Das Silvesteralbum hat weder einen Goldwert noch einen Platz im Spieldeck.
  const jahrKarten=[['rakete','Raketenstart','Ich wollte nur locker anlaufen.'],['blei','Bleifüße','Wer hat die Schuhe betoniert?'],['kater','Katerlauf','Den Kater trag ich heim.']];
  const unikatSerie=[
    ['fussballgott','Frankreich ’98'],['fallrueckzieher','Brasilien ’02'],['flutlicht','Holland ’88 · Volley'],
    ['panenka','Deutschland ’90'],['libero','Kolumbien ’90'],['kanone','Italien ’94'],['zauberer','England ’02'],
    ['titelheld','Argentinien ’86'],['regentanz','Holland ’88 · Kopfball'],['koenig','Portugal ’04']
  ];
  function unikatDruck(i){
    return '<span class="ub-druck ub-serie ub-n'+i+'" style="--motiv:url(project696/media/696-u'+i+'.webp)" role="img" aria-label="Bomber · '+unikatSerie[i][1]+' · Unikat 1/1"><i aria-hidden="true"></i></span>';
  }
  function moerlini(dlg,d,s){
    const owner=P696Tracker.owner();
    if(!owner||!dlg.open||states.get(d)!==s)return;
    const sub=blatt(dlg,'Mörlini','<div class="ml-book" tabindex="0" aria-label="Mörlini durchblättern"><button class="ml-cover" type="button" aria-label="Mörlini aufschlagen"></button><div class="ml-paper"><div class="ub-buch"></div></div></div><div class="ny-nav"><button type="button" aria-label="Vorige Seite">‹</button><output aria-live="polite"></output><button type="button" aria-label="Nächste Seite">›</button></div>');
    sub.classList.add('ml-album','ub-album');sub.ohneNeuladen=true;
    if(window.svRingside){
      const fit=document.createElement('button');fit.type='button';fit.textContent='Fit-Inn · Wrestling Legends →';
      fit.onclick=()=>window.svRingside(()=>sub.open&&dlg.open&&owner===P696Tracker.owner()&&states.get(d)===s);
      sub.querySelector('.ny-nav').after(fit);
      if(window.svKontoAlbum&&!d.admin){
       const own=document.createElement('button');own.type='button';own.textContent='Mein Vereinsalbum →';
       own.onclick=()=>window.svKontoAlbum(()=>sub.open&&dlg.open&&owner===P696Tracker.owner()&&states.get(d)===s);fit.after(own);
      }
    }
    const book=sub.querySelector('.ml-book'),cover=book.firstChild,last=book.lastChild;
    const [prev,next]=sub.querySelectorAll('.ny-nav button'),count=sub.querySelector('output');
    const pages=[cover];
    function chapter(title,items){
      for(let i=0;i<items.length;i+=4){
        const paper=document.createElement('section');paper.className='ml-paper';if(title==='Archiv')paper.dataset.archive='';
        paper.innerHTML='<header>'+title+'<small>696</small></header><div class="ml-grid">'+items.slice(i,i+4).map((a,j)=>'<div class="ml-slot"><small>'+String(i+j+1).padStart(2,'0')+'</small>'+a+'</div>').join('')+'</div>';
        book.insertBefore(paper,last);pages.push(paper);
      }
    }
    const team=s.vorschau?[]:[...(s.squad?.squad||[]),...(s.squad?.bank||[])];
    const gap='<span class="ml-missing" aria-label="Noch nicht gesammelt">?</span>';
    const squadPages=team.map(k=>karteHtml(k,{nurAnsicht:true,ohneStatus:true}));
    while(!squadPages.length||squadPages.length%4)squadPages.push(gap);
    chapter('Mannschaft',squadPages);
    const archiveSlots=[...book.querySelectorAll('.ml-slot:has(.ml-missing)')];
    function fillArchive(cards){
      for(const slot of archiveSlots){
        const number=slot.querySelector('small');
        slot.replaceChildren(number);
        slot.insertAdjacentHTML('beforeend',cards.shift()||gap);
      }
    }
    const owned=new Set((s.vorschau?[]:s.spiel?.hand||[]).map(k=>k.sonder));
    chapter('Sonderkarten',Object.keys(SONDER).map(key=>owned.has(key)?heimdruck(key):'<span aria-label="Noch nicht gesammelt">?</span>'));
    if(s.jahr==='gesammelt')chapter('Silvester',jahrKarten.map(([id,t],i)=>'<div class="ml-ny" data-motiv="'+id+'" style="background-position:'+i*50+'% center" role="img" aria-label="'+esc(t)+'"></div>'));
    function bindSlots(){
    for(const slot of book.querySelectorAll('.ml-slot:not(:has(.ml-stick))')){
      const art=slot.querySelector('.p696sp-sk,.rc-print,.ml-ny');if(!art)continue;
      const button=document.createElement('button');button.type='button';button.className='ml-stick';
      const label=art.getAttribute('aria-label')||art.querySelector('b')?.textContent||'Karte';
      button.setAttribute('aria-label',label+' ansehen');
      button.onclick=()=>{
        if(owner!==P696Tracker.owner()||!sub.open)return;
        if(!art.matches('.rc-print,.ml-archive')){sammelBuch(sub,s,false,art);return}
        const detail=blatt(sub,label,'<div class="ub-gross">'+art.outerHTML+'</div>');detail.ohneNeuladen=true;
      };
      slot.append(button);
    }
    }
    bindSlots();pages.push(last);
    let at=0,drag=null;
    const paint=()=>{
      pages.forEach((p,i)=>{p.inert=i!==at;p.style.zIndex=String(pages.length-i);p.style.transform=i<at?'rotateY(-103deg)':'rotateY(0deg)';p.style.visibility=i>at+1?'hidden':'visible'});
      const sheet=pages[at],slots=sheet.querySelectorAll('.ml-slot');
      count.textContent=at===0?'Mörlini':at===pages.length-1?'Unikate':sheet.querySelectorAll('.ml-stick').length+' / '+slots.length+' gesammelt';
      prev.disabled=!at;next.disabled=at===pages.length-1;
    };
    function go(i){
      at=Math.min(pages.length-1,Math.max(0,i));paint();
      pages[at].querySelectorAll('.ml-slot:has(.ml-stick)').forEach((slot,j)=>{
        slot.style.setProperty('--delay',(100+j*75)+'ms');slot.classList.add('ml-stuck');
      });
    }
    cover.onclick=next.onclick=()=>go(at+1);prev.onclick=()=>go(at-1);
    book.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1))}};
    book.onpointerdown=e=>{if(e.isPrimary&&e.button===0)drag={x:e.clientX,y:e.clientY,id:e.pointerId}};
    book.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.page){
        if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
        drag.dir=dx<0?1:-1;drag.page=pages[drag.dir===1?at:at-1];
        if(!drag.page||at+drag.dir>=pages.length){drag=null;return}
        book.setPointerCapture(e.pointerId);drag.page.style.transition='none';
      }
      const v=Math.max(0,Math.min(1,-dx*drag.dir/book.clientWidth));
      if(!ruhig())drag.page.style.transform='rotateY('+(-103*(drag.dir===1?v:1-v))+'deg)';
    };
    book.onpointerup=book.onpointercancel=e=>{
      if(e.type==='lostpointercapture'&&e.target!==book)return;
      if(!drag||drag.id!==e.pointerId)return;
      const t=drag;drag=null;if(!t.page)return;
      t.page.style.transition='';go(at+(e.type==='pointerup'&&(t.x-e.clientX)*t.dir>book.clientWidth*.17?t.dir:0));
    };
    book.addEventListener("lostpointercapture",book.onpointercancel);
    paint();book.focus({preventScroll:true});if(!s.vorschau&&s.spiel?.teilnahme)unikatAlbum(dlg,d,s,sub);else last.querySelector('.ub-buch').innerHTML=unikatPlaetze();
    const special=[...book.querySelectorAll('.ml-slot')].slice(squadPages.length,squadPages.length+Object.keys(SONDER).length);
    let loadId=0,bookmark=null;
    async function history(){
      const seq=++loadId;let timer;
      const valid=()=>sub.open&&dlg.open&&owner===P696Tracker.owner()&&states.get(d)===s&&seq===loadId;
      const status=sub.querySelector('.p696sp-status');
      status.replaceChildren();
      try{
        const data=await Promise.race([P696Tracker.rpc('p696_moerlini',{c:d.id}),new Promise((_,no)=>timer=setTimeout(()=>no(Error()),9000))]);
        if(!valid())return;
        if(!Array.isArray(data?.spieler)||!Array.isArray(data.sonder))throw Error();
        const seen=new Set(team.map(k=>k.id)),extra=[];
        for(const k of data.spieler){
          if(!k?.id||!k.name||seen.has(k.id))continue;
          seen.add(k.id);
          extra.push('<div class="p696sp-sk ml-archive" aria-label="'+esc(k.name)+'"><span class="p696sp-sk-bild"><span class="p696sp-sf">'+trikot(k)+'</span></span><span class="p696sp-sk-name">'+esc(k.name)+'</span></div>');
        }
        const end=pages[at]===last;
        for(const paper of pages.slice(1,-1))if(paper.hasAttribute('data-archive')){pages.splice(pages.indexOf(paper),1);paper.remove()}
        fillArchive(extra);pages.pop();chapter('Archiv',extra);pages.push(last);
        at=bookmark!==null&&end?Math.min(bookmark,pages.length-1):end?pages.length-1:Math.min(at,pages.length-1);bookmark=null;
        Object.keys(SONDER).forEach((key,i)=>{
          const gap=special[i]?.querySelector('[aria-label="Noch nicht gesammelt"]');
          if(gap&&data.sonder.includes(key))gap.outerHTML=heimdruck(key);
          else if(!gap&&!owned.has(key)&&!data.sonder.includes(key)&&special[i]){
            special[i].querySelector('.ml-stick')?.remove();
            const face=special[i].querySelector('.rc-print');
            if(face)face.outerHTML='<span aria-label="Noch nicht gesammelt">?</span>';
          }
        });
        bindSlots();paint();
      }catch{
        if(!valid())return;
        const retry=document.createElement('button');retry.type='button';retry.textContent='Archiv erneut laden';
        retry.onclick=history;status.replaceChildren(retry);
      }finally{clearTimeout(timer)}
    }
    history();
    const hideHistory=()=>{
      if(!sub.open)return;
      if(owner!==P696Tracker.owner()||states.get(d)!==s){sub.close();return}
      if(document.hidden){
        loadId++;fillArchive([]);if(pages[at]?.hasAttribute('data-archive'))bookmark=at;
        sub.querySelector('dialog[open]')?.close();
        for(const paper of pages.slice(1,-1))if(paper.hasAttribute('data-archive')){pages.splice(pages.indexOf(paper),1);paper.remove()}
        at=Math.min(at,pages.length-1);paint();
      }else history();
    };
    document.addEventListener('visibilitychange',hideHistory);
    sub.addEventListener('close',()=>document.removeEventListener('visibilitychange',hideHistory),{once:true});
  }
  function unikatPlaetze(){
    // Nur neutrale Druckplätze, kein erfundener Besitz oder Entdeckungsstand.
    return '<div class="ub-stand"><b>Unikate</b><span>1 / 1</span></div><div class="ub-raster">'+
      unikatSerie.map((_,i)=>{const nr=String(i+1).padStart(2,'0');
        return '<span class="ub-frei" aria-label="Albumplatz '+nr+'"><b>'+nr+'</b>1/1</span>';
      }).join('')+'</div>';
  }
  function unikatAlbum(dlg,d,s,sub){
    const owner=P696Tracker.owner();
    const box=sub.querySelector('.ub-buch');
    const aktuell=()=>sub.open&&dlg.open&&owner===P696Tracker.owner()&&states.get(d)===s;
    let token=0;
    async function laden(){
      if(!aktuell()){sub.close();return}
      const nr=++token;
      box.innerHTML=unikatPlaetze()+'<p role="status">Album wird geladen …</p>';
      let timer;
      try{
        const data=await Promise.race([P696Tracker.rpc('p696_bomber_unikate',{c:d.id}),new Promise((_,no)=>timer=setTimeout(()=>no(Error()),9000))]);
        if(!aktuell()||nr!==token)return;
        const karten=unikatSerie.map(([id])=>data.find(x=>x.motiv===id));
        if(karten.some(x=>typeof x?.gezogen!=='boolean'))throw Error();
        const n=karten.filter(x=>x.gezogen).length;
        box.innerHTML=(n?'':'<p>Öffne ein Pack und entdecke das erste Unikat.</p>')+'<div class="ub-stand"><b>'+n+' / 10 entdeckt</b><span>'+karten.filter(x=>x.meins).length+' von dir</span></div><div class="ub-raster">'+karten.map((x,i)=>{
          const num=String(i+1).padStart(2,'0');
          return x.gezogen?'<button type="button" data-unikat="'+i+'" aria-label="'+unikatSerie[i][1]+(x.meins?' · Deine Karte':'')+'">'+unikatDruck(i)+(x.meins?'<i class="ml-gold" aria-hidden="true"></i>':'')+'</button>':'<span class="ub-frei" aria-label="Motiv '+num+' noch frei"><b>'+num+'</b>1/1</span>';
        }).join('')+'</div><details><summary>Chancen pro Pack</summary><p>Bronze 1 % · Silber 2 % · Gold 3 % · Legende 5 %</p><p>Jedes Motiv gibt es nur einmal. Sind alle vergeben, pausiert die Ziehung. Bei Vereinsaustritt oder Kontolöschung wird die Karte wieder frei. Kein Spielvorteil.</p></details>';
        for(const b of box.querySelectorAll('[data-unikat]'))b.onclick=()=>{
          if(!aktuell())return;
          const i=Number(b.dataset.unikat),x=karten[i];
          const detail=blatt(sub,unikatSerie[i][1],'<div class="ub-gross">'+unikatDruck(i)+'</div><p class="ub-owner"></p>');
          detail.ohneNeuladen=true;
          detail.querySelector('.ub-owner').textContent=x.meins?'Dein Unikat':x.besitzer?'Gezogen von '+x.besitzer:'Im Verein vergeben';
          const art=detail.querySelector('.ub-druck');
          art.onpointermove=e=>{
            if(ruhig())return;
            const r=art.parentElement.getBoundingClientRect(),v=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
            art.style.setProperty('--foil-x',(85-v*70)+'%');art.style.transform='perspective(800px) rotateX('+Math.max(-8,Math.min(8,(.5-(e.clientY-r.top)/r.height)*16))+'deg) rotateY('+((v-.5)*27)+'deg)';
          };
          art.onpointerleave=art.onpointercancel=art.onpointerup=()=>{art.style.transform='';art.style.removeProperty('--foil-x')};
        };
      }catch{
        if(!aktuell()||nr!==token)return;
        box.innerHTML=unikatPlaetze()+'<button class="p696sp-knopf" type="button">Album erneut laden</button>';
        box.querySelector('button').onclick=laden;
      }finally{clearTimeout(timer)}
    }
    const resume=()=>{if(!document.hidden){sub.querySelector('dialog[open]')?.close();laden()}};
    document.addEventListener('visibilitychange',resume);
    sub.addEventListener('close',()=>document.removeEventListener('visibilitychange',resume),{once:true});
    laden();
  }
  function sammelBuch(dlg,s,neu=false,selected=null){
    const motive=s.jahr==='gesammelt'?jahrKarten.map(([id,titel,satz],i)=>
      '<article class="ny-card" data-motiv="'+id+'"><div class="ny-print" style="--bild:'+i*50+'%"></div><small>696 RUN CLUB · 0'+(i+1)+' / 03</small><b>'+titel+'</b><span>'+satz+'</span></article>'):[];
    const gold=(s.jahrGold||[]).map((n,i)=>'<article class="ny-card ny-gold"><small>SILVESTER · GOLDTICKET 0'+(i+1)+'</small><div class="ny-coin">'+MUENZE+'</div><b>+'+n+' Gold</b><span>Gutgeschrieben</span></article>');
    const besitz=[...(s.squad?.squad||[]),...(s.squad?.bank||[])];
    const team=besitz.map(k=>'<article class="ny-player">'+karteHtml(k,{nurAnsicht:true,ohneStatus:true})+'</article>');
    const seiten=neu?[motive[0],gold[0],motive[1],gold[1],motive[2]].filter(Boolean):[...motive,...team];
    if(!seiten.length)return;
    const sub=blatt(dlg,neu?'Silvester-Pack':'Sammelalbum','<div class="ny-deck" tabindex="0" aria-label="Durchblättern">'+seiten.join('')+'</div><div class="ny-nav"><button type="button" aria-label="Vorige Seite">‹</button><output></output><button type="button" aria-label="Nächste Seite">›</button></div>');
    sub.classList.add('ny-album');sub.ohneNeuladen=true;
    if(neu)sub.danach=()=>{if(dlg.open&&frischOrt?.dlg===dlg)frischNeu().catch(()=>{})};
    if(neu)sub.classList.add('ny-neu');
    const deck=sub.querySelector('.ny-deck'),[links,rechts]=sub.querySelectorAll('.ny-nav button'),zahl=sub.querySelector('output');
    let index=-1;
    const zeichnen=()=>{
      const i=Math.round(deck.scrollLeft/Math.max(1,deck.scrollWidth-deck.clientWidth)*(seiten.length-1));
      if(index===i)return;
      index=i;links.disabled=i===0;rechts.disabled=i===seiten.length-1;
      zahl.textContent=(i+1)+' / '+seiten.length;
      [...deck.children].forEach((el,j)=>el.classList.toggle('ny-aktiv',i===j));
    };
    const vor=delta=>deck.children[index+delta]?.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    links.onclick=()=>vor(-1);rechts.onclick=()=>vor(1);deck.onscroll=zeichnen;
    deck.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();vor(e.key==='ArrowRight'?1:-1)}};
    sub.querySelector('[data-zu]').textContent=neu?'Gesammelt':'Zurück';
    if(selected){
      const key=selected.dataset.motiv;
      const item=[...deck.querySelectorAll('[data-motiv],.p696sp-sk')].find(el=>key?el.dataset.motiv===key:el.getAttribute('aria-label')===selected.getAttribute('aria-label'));
      if(item)deck.scrollLeft=item.offsetLeft-deck.offsetLeft-(deck.clientWidth-item.offsetWidth)/2;
    }
    zeichnen();deck.focus({preventScroll:true});
  }
  function jahrPlatz(d,s,album=false){
    if(d.id!=='00000000-0696-4000-8000-000000000002'||!s.spiel?.teilnahme||s.vorschau||!s.spiel.heute)return '';
    if(s.spiel.heute<'2026-12-31')return album?'':'<div class="ny-pack"><div><small>31.12. · 696 RUN CLUB</small><b>Hol dir das exklusive Silvester-Pack</b><span>6,9 km in einem Challenge-Lauf am 31.12.</span></div></div>';
    return '<div data-jahr="'+(album?'album':'club')+'" data-jahrtag="'+(s.spiel.heute==='2026-12-31'?'silvester':'danach')+'" hidden></div>';
  }
  function jahrBinden(dlg,d,s){
    const slot=dlg.querySelector('[data-jahr]'),uid=P696Tracker.owner();
    if(!slot||!uid)return;
    const valid=()=>dlg.open&&slot.isConnected&&uid===P696Tracker.owner()&&states.get(d)===s;
    const album=slot.dataset.jahr==='album';
    const lesen=async oeffnen=>{
      let timer;
      try{return await Promise.race([P696Tracker.rpc('p696_silvester',{c:d.id,oeffnen}),new Promise((_,no)=>{timer=setTimeout(()=>no(Error()),9000)})]);}
      finally{clearTimeout(timer)}
    };
    function zeigen(neu){
      sammelBuch(dlg,s,neu);
    }
    function render(){
      if(!valid())return;
      const gewonnen=s.jahr==='gesammelt',offen=s.jahr==='offen';
      slot.hidden=gewonnen?(!album||!!dlg.querySelector('[data-sammelbuch]')):!offen&&s.spiel.heute!=='2026-12-31';
      if(slot.hidden)return;
      slot.innerHTML='<div class="ny-pack"><div><small>696 · SILVESTER 2026</small><b>'+(gewonnen?'Sammelalbum':offen?'Silvester-Pack':'Hol dir das exklusive Silvester-Pack')+'</b><span>'+(gewonnen?'Silvester · 3 von 3':offen?'Dein Lauf wurde bestätigt.':'31.12. · 6,9 km in einem Challenge-Lauf')+'</span></div></div>';
      if(!offen&&!gewonnen)return;
      const btn=document.createElement('button');btn.type='button';btn.className='p696sp-knopf';btn.textContent=gewonnen?'Karten ansehen':'Silvester-Pack öffnen';
      slot.firstChild.append(btn);
      btn.onclick=async()=>{
        if(!valid()||btn.disabled)return;
        if(gewonnen)return zeigen(false);
        btn.disabled=true;btn.textContent='Öffnet …';
        try{
          const r=await lesen(true);if(!valid())return;
          if(r?.status!=='gesammelt')throw Error();
          s.jahrGold=Array.isArray(r.gold)?r.gold.filter(Number.isSafeInteger).slice(0,2):[];s.jahr='gesammelt';render();zeigen(true);
        }catch{if(valid()){
          btn.disabled=false;btn.textContent='Erneut versuchen';
          const hinweis=slot.querySelector('.ny-pack span');
          hinweis.setAttribute('role','status');hinweis.textContent='Öffnen noch nicht bestätigt.';
        }}
      };
    }
    if(s.jahr&&!slot.firstChild)render();
    if(s.jahr==='gesammelt'||(s.jahrZeit&&Date.now()-s.jahrZeit<30000))return;
    if(!s.jahrLaden)s.jahrLaden=lesen(false).finally(()=>{s.jahrLaden=null});
    s.jahrLaden.then(r=>{
      if(!valid()||s.jahr==='gesammelt')return;
      if(!['offen','gesammelt','gesperrt'].includes(r?.status))throw Error();
      s.jahrZeit=Date.now();
      if(s.jahr===r.status)return;
      s.jahr=r.status;render();
    }).catch(()=>{
      if(!valid()||s.jahr||slot.firstChild||(!album&&s.spiel.heute!=='2026-12-31'))return;
      slot.hidden=false;
      slot.innerHTML='<button type="button" class="p696sp-knopf">Silvester-Pack erneut laden</button>';
      slot.firstChild.onclick=()=>{slot.replaceChildren();slot.hidden=true;jahrBinden(dlg,d,s)};
    });
  }
  function tischPacks(sp,owner){
    if(!owner||!sp?.teilnahme||sp.pause||!Array.isArray(sp.packs_offen))return [];
    const day=heute(),clock=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    const seen=new Set();
    return zuerst(sp.packs_offen.filter(x=>{
      if(!x?.id||seen.has(x.id)||!Object.hasOwn(GARN,x.stufe)||x.meins!==true||x.person&&x.person!==owner||x.geoeffnet||x.gestrichen||x.quelle==='test')return false;
      if(x.ablauf&&(x.ablauf<day||x.ablauf===day&&clock>(x.ablauf_zeit||'23:59')))return false;
      seen.add(x.id);return true;
    }));
  }
  function kartenHtml(d,s){
    if(!s.vorschau&&(!s.deskOwner||s.deskOwner!==P696Tracker.owner()))return '';
    const sp=s.spiel||{},hand=Array.isArray(sp.hand)?sp.hand.filter(x=>x&&x.meins!==false&&(!x.besitzer||x.besitzer===s.deskOwner)):[];
    const active=hand.some(x=>x.aktiviert);
    const visible=hand.filter(x=>{
      if(!x.id||x.aktiviert||typeof sp.laufkarten_an!=='boolean'||!Object.hasOwn(SONDER,x.sonder))return false;
      if(x.sonder==='vorlage')return Array.isArray(x.vorlage_an)&&x.vorlage_an.length>0;
      if(x.sonder==='videobeweis')return !!x.video_an;
      if(ANGRIFF.has(x.sonder))return EX&&sp.angriffe_an===true;
      return sp.laufkarten_an&&!active&&x.spielbar===true&&['joker','doppelpack','elfmeter','doppelpass'].includes(x.sonder);
    });
    const packs=s.vorschau?[]:tischPacks(sp,s.deskOwner),pack=packs[0];
    const totals=s.summen||{},distance=Number.isFinite(totals.meter)?km(totals.meter):'';
    const measured=n=>Number.isFinite(n)&&n>=0;
    const readings=[[totals.einheiten,'Einheiten'],[totals.minuten,'Minuten']].filter(([n])=>measured(n));
    const watch='<section class="rc-wrist"><small>696 RUN CLUB</small>'+
      (measured(totals.meter)?'<strong>'+distance+' <small>km</small></strong>':'<strong>Dein Laufprofil</strong>')+
      (readings.length?'<dl>'+readings.map(([n,label])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>':'')+
      (!measured(totals.meter)&&!readings.length?'<p>Hier siehst du deine Strecke und Trainingszeit nach dem Lauf.</p>':'')+'</section>';
    const desk='<div class="rc-desk"><div class="rc-objects">'+
      '<button type="button" class="rc-book" data-sammelbuch '+(!s.vorschau&&sp.teilnahme?'data-unikate':'')+' aria-label="Mörlini öffnen"><img src="project696/media/696-moerlini.webp" alt="Mörlini"></button>'+
      '<button type="button" class="rc-watch" aria-label="Meine Laufwerte" data-desk-open="stats"><img src="project696/media/696-watch.webp" alt=""><b>'+(distance?distance+'<small>KM</small>':'696')+'</b></button>'+
      (pack?'<button type="button" class="rc-parcel" data-spiel="oeffnen" data-pack="'+esc(pack.id)+'" aria-label="'+esc(packName(pack))+' öffnen · '+packs.length+(packs.length===1?' Pack':' Packs')+'">'+packs.slice(0,4).reverse().map(x=>packSvg(x.stufe,false,lookArt(x))).join('')+'</button>':'')+
      (visible.length?'<button type="button" class="rc-stack" data-desk-open="hand" aria-label="Meine Karten öffnen · '+visible.length+(visible.length===1?' Karte':' Karten')+'">'+visible.slice(0,6).reverse().map(x=>'<span class="rc-mini">'+heimdruck(x.sonder)+'</span>').join('')+'</button>':hand.length?'<button type="button" class="ml-rest" data-desk-open="hand" aria-label="Meine Karten ansehen">Karten</button>':'<span class="ml-rest" role="img" aria-label="Leere Kartenablage">Karten</span>')+
      '</div></div>';
    const stacks=new Map();
    for(const card of hand)stacks.set(card.sonder,(stacks.get(card.sonder)||0)+1);
    const art=k=>ANGRIFF.has(k)?'angriff':k==='schienbeinschoner'?'schutz':'karte';
    const zeig=hand.slice(-3);
    const fach=zeig.length?'<div class="p696sp-fach n'+zeig.length+'" tabindex="0" role="group" aria-label="Zuletzt gesammelt">'+zeig.map((x,i)=>'<div class="p696sp-sonder '+art(x.sonder)+' '+patchTon(x.sonder)+(i===zeig.length-1?' vorn':'')+'">'+heimdruck(x.sonder)+'</div>').join('')+'</div>':'';
    const handTxt=hand.length&&typeof sp.laufkarten_an==='boolean'?laufkartenHand(hand,sp.laufkarten_an,sp.angriffe_an,sp):hand.length?
      '<p class="p696sp-leise klein">Ausspielen geht noch nicht.</p><ul class="p696sp-handliste">'+Array.from(stacks,([key,count])=>'<li>'+itemPatch(key)+'<b>'+esc((SONDER[key]||[key])[0])+(count>1?' ×'+count:'')+'</b><span class="p696sp-leise klein">'+esc((SONDER[key]||[0,''])[1])+'</span></li>').join('')+'</ul>':
      '<div class="p696sp-k"><b>Noch keine Sonderkarte</b><span class="p696sp-leise">Du findest sie in Packs.</span></div>';
    const st=sp.stempel||{},schritte=st.schritte||{},n=st.n||0;
    const stempel=Array.from({length:16},(_,i)=>{const k=schritte[String(i+1)];const voll=i<n;
      return '<span aria-label="'+(i+1)+(voll?' erledigt':' offen')+(k?', '+esc(STUFE[k])+'-Pack':'')+'" class="p696sp-st'+(voll?' voll':'')+(k?' bonus '+esc(k):'')+'"'+(k&&!voll?' style="--garn:'+GARN[k]+'"':'')+'>'+(voll?'✓':k?'':String(i+1))+'</span>';}).join('');
    const naechster=Object.keys(schritte).map(Number).sort((a,b)=>a-b).find(x=>x>n),letzter=Object.keys(schritte).map(Number).sort((a,b)=>b-a)[0];
    const mauern=(liste,best)=>(liste||[]).map(m=>'<li class="'+(m.geknackt?'ok':'')+'" aria-label="'+mauerTxt(m.zeit)+(m.geknackt?' geknackt':best?', noch '+dauer(best-m.zeit+1):', offen')+'"><b aria-hidden="true">'+mauerTxt(m.zeit)+'</b><span aria-hidden="true">'+(m.geknackt?'✓':best?'NOCH '+dauer(best-m.zeit+1):'OFFEN')+'</span></li>').join('');
    const mauerBlock=(titel,liste,best,strecke)=>!(liste||[]).length?'':'<div class="p696sp-mauerblock" data-mauern="'+strecke+'"><div class="p696sp-zeile zwischen p696sp-zeitenkopf"><b class="p696sp-heim mittel">'+titel.replace(/(10|5) km$/, '<span class="rc-unit">$1 km</span>')+'</b><span class="p696sp-leise klein">'+(best?'Bestzeit '+dauer(best):'noch keine Zeit')+'</span></div><ul class="p696sp-mauern2">'+mauern(liste,best)+'</ul></div>';
    return '<div class="p696sp p696sp-seite" data-spiel-karten data-frisch="karten">'+kopf('','Meine Sammlung',ichKnopf,'')+desk+
      '<details class="rc-drawer" data-drawer="hand"><summary>Karten · '+hand.length+'</summary>'+fach+jahrPlatz(d,s,true)+(EX?EX.startZeilen(sp):'')+handTxt+'</details>'+
      '<details class="rc-drawer" data-drawer="stats"><summary>Meine Laufwerte</summary>'+watch+
      (Number.isInteger(st.n)&&st.schritte?'<div class="p696sp-stempelkarte"><div class="p696sp-zeile zwischen p696sp-sammelkopf"><b class="p696sp-heim mittel">Stempelkarte</b><span class="p696sp-leise klein">'+esc(n)+' von 16 Einheiten</span></div><div class="p696sp-stempel2" role="group" aria-label="16 Trainingsstempel">'+stempel+'</div>'+
        '<p class="p696sp-goldtext">'+(naechster?'Noch '+(naechster-n)+(naechster-n===1?' Einheit':' Einheiten')+' bis zum '+esc(STUFE[schritte[naechster]])+'-Pack.'+(letzter&&letzter!==naechster?' Am Ende wartet ein '+esc(STUFE[schritte[letzter]])+'-Pack.':'') :n>=16?'Stempelkarte voll.':'')+'</p></div>':'')+
      (sp.mauern?.liste?.length||sp.mauern?.zehn?.length?'<div class="p696sp-k rc-milestones">'+mauerBlock('Schallmauern 5 km',sp.mauern?.liste,sp.mauern?.best,5)+mauerBlock('Schallmauern 10 km',sp.mauern?.zehn,sp.mauern?.best_zehn,10)+
        '<p class="p696sp-leise klein">Jede Schallmauer bringt einmal ein Gold-Pack. Laufband zählt hier nicht.</p></div>':'')+
      zeilenKnopf('regeln','Alle Karten und Chancen','',' data-teil="sonder"')+'</details></div>';
  }

  // Reiter der Hülle: vor der Anmeldung ohne Leiste (11), vor dem Start Start, Verlauf und Tabelle (Lukas, 24.12.2026), danach dazu Squad und Karten (01).
  function spielerBlick(d,s){
    return !!s?.vorschau&&darfProben(d,s.anmeldung,s);
  }
  function reiter(d){
    const s=states.get(d),sp=s?.spiel,erlaubt=['team'];
    if(s?.spielleitung||d?.admin)erlaubt.push('admin');
    // Ohne Spielstand (Netz) bleibt Aufzeichnen für Mitglieder erreichbar
    if(s&&!s.anmeldung&&!sp?.teilnahme&&s.teilnahme){if(s.offen||laufZurueck(d))erlaubt.push('lauf');erlaubt.push('profil','puls');return {nav:[],erlaubt};}
    if(!s&&laufZurueck(d))erlaubt.push('lauf');
    if(!spielerBlick(d,s)&&(!s||s.anmeldung||!sp?.teilnahme))return {nav:[],erlaubt};
    erlaubt.push('profil','karten','puls','tabelle');
    const leiste=[['team','Start'],['puls','Feed'],['squad','Squad'],['tabelle','Tabelle'],['karten','Karten']];
    if(!sp.vor_start){erlaubt.push('squad');if(!s.vorschau)erlaubt.push('lauf')}
    return {nav:leiste.filter(([k])=>!sp.vor_start||['team','puls','tabelle'].includes(k)).map(([k,t])=>[k,t,ikon(k)]),erlaubt};
  }
  // Kopf für Seiten, deren Inhalt ui.js baut (Aufzeichnen, Profil, Verwaltung der Runde)
  const zurueck=ziel=>'<button type="button" class="p696sp-zurueck" data-go="tab/'+esc(ziel||'team')+'">Zurück</button>';
  function kopfSeite(tab,von){
    if(tab==='club')return kopf('696 Run Club','Challenge');
    if(tab==='lauf')return kopf('696 Run Club','Lauf aufzeichnen',zurueck('team'));
    if(tab==='profil')return kopf('696 Run Club','Dein Bereich',zurueck(von&&von!=='profil'?von:'team'),'Profil, Regeln, Krank melden und deine Daten');
    return '';
  }
  let extraJetzt=null;
  function seite(tab,d,extra){
    const s=states.get(d);extraJetzt=extra||null;
    if(!s)return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Einen Moment')+laufZurueck(d)+'<div class="p696sp-k"><p>Die Runde lädt gerade nicht.</p><button type="button" class="p696-btn primary" data-runde-neu>Erneut laden</button></div></div>';
    if(tab==='puls'&&s.feedLaedt&&!s.spielverlauf)return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Feed')+'<p role="status" data-feed-laden>Beiträge werden geladen …</p></div>';
    if(tab==='admin'&&s.spielleitung&&s.leitung)return leitungHtml(d,s);
    if(spielerBlick(d,s)&&tab!=='admin'){
      if(tab==='tabelle'&&!Array.isArray(s.tabelle?.zeilen)||tab==='puls'&&!Array.isArray(s.spielverlauf?.eintraege))
        return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club',tab==='puls'?'Feed':'Tabelle')+'<button type="button" class="p696-btn" data-runde-neu>Erneut laden</button></div>';
      if(tab==='karten')return kartenHtml(d,s);
    }else if(s.anmeldung&&tab!=='admin')return anmeldungHtml(d,s.anmeldung,s)||'<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Du bist dabei')+'</div>';
    if(tab==='admin')return s.spielleitung&&s.leitung?leitungHtml(d,s):'<div class="p696sp p696sp-seite">'+kopf('','Runde verwalten',zurueck('team'))+'</div>';
    if(tab==='puls')return Array.isArray(s.spielverlauf?.eintraege)?spielVerlaufHtml(d,s):verlaufHtml(d,s);
    if(tab==='squad'){
      try{return squadHtml(d,s)||'<div class="p696sp p696sp-seite">'+kopf('','Dein Squad')+'<div class="p696sp-k"><p>Dein Squad gibt es ab dem Start der Runde.</p></div></div>';}
      catch{return squadRetry();}
    }
    if(tab==='tabelle')return tabelleHtml(d,s);
    if(tab==='karten')return kartenHtml(d,s);
    // Lädt der Spielstand nicht, bleibt Eintragen trotzdem möglich (der Stand der Einheiten kommt getrennt)
    return startHtml(d,s)||'<div class="p696sp p696sp-seite" data-spiel-start'+(s.teilnahme?' data-frisch="team"':'')+'>'+kopf('696 Run Club','Dein Start',ichKnopf)+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+gestrichenHtml(d,s)+leitHinweis(s)+
      (s.teilnahme&&laufZurueck(d)||(s.teilnahme&&s.offen?'<button type="button" class="p696sp-gross-knopf" data-spiel="eintragen">'+ikon('plus',3)+'Einheit eintragen</button>':''))+
      '<div class="p696sp-k"><p>Spielstand gerade nicht verfügbar.</p><button type="button" class="p696-btn primary" data-stand-neu>Erneut laden</button></div>'+
      zeilenKnopf('tab/puls','Verlauf ansehen','')+'</div>';
  }
  // Alte Einbindung in die Hülle der Laufchallenge: in Spielrunden nicht mehr benutzt (ui.js nimmt seite und reiter).
  function html(){return '';}
  function vorFotos(dlg,d,s,msg){
    dlg.__vorBilder?.disconnect();
    if(!dlg.querySelector('[data-spiel-verlauf]')||typeof IntersectionObserver==='undefined')return;
    const uid=P696Tracker.owner(),wartend=[];
    let aktiv=0;
    const aktuell=b=>dlg.open&&dlg.contains(b)&&uid===P696Tracker.owner()&&dlg.__vorBilder===io;
    async function laden(b){
      if(!aktuell(b)||navigator.onLine===false||document.hidden)return;
      const ref=b.dataset.ref;
      const r=await api2(d,'foto',{ref});
      if(!aktuell(b)||b.dataset.ref!==ref||!/^data:image\/jpeg;base64,/.test(r?.foto))return;
      const img=new Image();img.alt='Foto von '+b.dataset.titel;img.src=r.foto;
      b.replaceChildren(img);
      if(!s.spielleitung&&!ref.endsWith(uid)&&('hochladen' in (s.meinFoto||{}))){
        const melden=document.createElement('button');melden.type='button';melden.dataset.vormelden='';melden.className='p696sp-textknopf';melden.textContent='Foto melden';
        melden.onclick=()=>{if(aktuell(b))fotoMelden(dlg,d,{ref,name:b.dataset.titel,bild:r.foto},msg);};
        b.parentElement.append(melden);
      }
    }
    function weiter(){
      while(aktiv<2&&wartend.length){
        aktiv++;laden(wartend.shift()).catch(()=>{}).finally(()=>{aktiv--;weiter();});
      }
    }
    const io=dlg.__vorBilder=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting&&aktuell(e.target)){io.unobserve(e.target);wartend.push(e.target);}
      weiter();
    },{rootMargin:'120px'});
    dlg.querySelectorAll('[data-spiel-verlauf] .bonus [data-spiel="foto"]').forEach(b=>{
      if(b.querySelector('img'))return;
      b.classList.add('p696sp-vorfoto');b.setAttribute('aria-label','Foto öffnen');
      const li=b.closest('li');li.querySelector('.p696sp-evtext').after(b);io.observe(b);
    });
  }
  function bind(dlg,d,refresh,msg,zeichnen){
    const introOwner=P696Tracker.owner();
    if(dlg.querySelector('[data-spiel-start]')&&states.get(d)?.teilnahme&&!d.jugendschutz)
      window.svPackIntro?.('lauf',introOwner,()=>dlg.open&&introOwner===P696Tracker.owner()&&!!dlg.querySelector('[data-spiel-start]'));
    dlg.querySelectorAll('details.p696sp-adminfold').forEach((group,i)=>{
      const state=dlg.__rcGroups||(dlg.__rcGroups={});
      group.open=!!state[i];
      group.ontoggle=()=>{if(group.isConnected)state[i]=group.open;};
    });
    // Doppeltipp: Der zweite Tipp nach dem Schließen eines Blatts trifft sonst die Leiste darunter (Blätter stehen unten am Rand)
    if(!dlg.__zuSchutz){dlg.__zuSchutz=true;
      dlg.addEventListener('click',e=>{
        if(e.target.closest('dialog.p696-sheet,dialog.p696sp-packblatt')){letzterTipp=e.target.closest('button')?.getBoundingClientRect()||null;return;}
        const wert=e.target.closest('[data-zielwert]');
        if(wert){
          const prozent=wert.getAttribute('aria-pressed')!=='true';
          wert.closest('ol').querySelectorAll('[data-zielwert]').forEach(b=>{
            b.setAttribute('aria-pressed',String(prozent));
            b.firstElementChild.hidden=prozent;
            b.lastElementChild.hidden=!prozent;
          });
          return;
        }
        const r=letzterTipp;
        // Nach einem bewussten Tipp an anderer Stelle ist die alte Fläche frei.
        // Sonst sperrt sie z.B. die Laufkarte nach Öffnen von Menü und Hand.
        if(r&&Date.now()-blattZu<450&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8){e.stopPropagation();e.preventDefault();return;}
        letzterTipp=null;
      },true);}
    const s=states.get(d);
    if(!s||dlg.querySelector('[data-squad-retry]')){
      const neu=dlg.querySelector('[data-runde-neu],[data-squad-retry]'),konto=P696Tracker.owner();
      if(neu)neu.onclick=async()=>{
        if(neu.disabled||!neu.isConnected||!dlg.open||!konto||konto!==P696Tracker.owner())return;
        neu.disabled=true;neu.textContent='Wird geladen …';
        try{await refresh(d.id);}catch{if(neu.isConnected&&konto===P696Tracker.owner())msg('Verbindung prüfen und erneut versuchen.');}
        finally{neu.disabled=false;neu.textContent='Erneut laden';}
      };
      return;
    }
    const profil=dlg.querySelector('.p696sp-ich');
    const konto=P696Tracker.owner();
    if(profil&&konto&&FOTO.wem===konto+'/'+d.id){
      const rahmen=document.createElement('span');
      rahmen.className='p696sp-sf';
      rahmen.dataset.sf=String(konto);
      const foto=fotoVon(konto);
      if(foto){rahmen.classList.add('da');rahmen.innerHTML=fotoImg(foto);}
      else rahmen.append(...profil.querySelectorAll('svg'));
      profil.replaceChildren(rahmen);
    }
    if(spielerBlick(d,s)){
      const heading=dlg.querySelector('[data-spiel-start] .p696sp-seitenkopf');
      if(heading)heading.insertAdjacentHTML('afterend','<small class="p696sp-leise" data-ghost>Ghost · nur auf diesem Gerät · ohne Wertung</small>');
      for(const b of dlg.querySelectorAll('[data-spiel]')){
        if(!['eintragen','oeffnen','tabtab','filter','daumen','fotoansehen','regeln','woche','gesamt'].includes(b.dataset.spiel)&&!b.closest('[data-spiel-leitung]')&&dlg.querySelector('[data-spiel-start],[data-spiel-verlauf],[data-spiel-squad]'))b.disabled=true;
      }
    }
    // Sieben Filter passen bei 320 Pixeln nicht nebeneinander: der gewählte rückt nach dem Neuzeichnen ins Bild
    const gewaehlt=dlg.querySelector('[data-spiel-verlauf] [data-filter][aria-pressed=true]');
    if(gewaehlt){const l=gewaehlt.parentElement;l.scrollLeft=gewaehlt.offsetLeft-l.offsetLeft-(l.clientWidth-gewaehlt.offsetWidth)/2;}
    vorFotos(dlg,d,s,msg);feedPosts(dlg,d,s);
    probeBinden(dlg,d,s);
    const panel=dlg.querySelector('.p696sp-laufpanel:not(.ziel)');
    if(panel&&!panel.querySelector('.rc-run-hand')&&s.spiel?.laufkarten_an&&Array.isArray(s.spiel.hand)){
      const cards=s.spiel.hand.filter(x=>x.aktiviert||(['joker','doppelpack','elfmeter'].includes(x.sonder)&&x.spielbar===true&&x.id));
      if(cards.length){
        const open=cards.find(x=>x.aktiviert);
        const box=document.createElement('details');
        box.className='rc-run-hand';
        box.innerHTML='<summary>'+(open?'Aktiv · '+esc(SONDER[open.sonder]?.[0]||open.sonder):'Laufkarten · '+cards.length)+'</summary>'+laufkartenHand(cards,true,false,s.spiel);
        const tools=panel.querySelector('#rc-live-tools');
        if(tools)tools.prepend(box);
        else panel.append(box);
      }
    }
    for(const face of dlg.querySelectorAll('[data-spiel-karten] :is(.rc-hand,.p696sp-fach) .rc-print:not([role])')){
      face.tabIndex=0;face.setAttribute('role','button');
      face.setAttribute('aria-label',face.querySelector('b').textContent+' vergrößern');
      face.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();face.click();}};
      face.onclick=()=>{
        if(dlg.querySelector('.rc-inspect'))return;
        const viewer=document.createElement('dialog');
        const cards=[...face.closest('.rc-hand,.p696sp-fach').querySelectorAll('.rc-print')].filter(el=>el===face||el.getClientRects().length);
        let index=cards.indexOf(face),copy,drag=null;
        viewer.className='rc-inspect';
        viewer.innerHTML='<button type="button" aria-label="Schließen" autofocus>×</button>';
        const nav=document.createElement('div');
        nav.className='rc-inspect-nav';
        nav.innerHTML='<button type="button" aria-label="Vorige Karte">‹</button><span aria-live="polite"></span><button type="button" aria-label="Nächste Karte">›</button>';
        const [prev,count,next]=nav.children;
        if(cards.length>1)viewer.append(nav);
        dlg.append(viewer);
        viewer.onclose=()=>{viewer.remove();if(face.isConnected)face.focus({preventScroll:true});};
        viewer.onclick=e=>{if(e.target===viewer||e.target===viewer.firstElementChild)viewer.close();};
        const resetTilt=()=>{
          drag=null;copy.classList.remove('rc-tilting');
          copy.style.removeProperty('transform');copy.style.removeProperty('--shine');
        };
        function showCard(step){
          if(!cards[index+step])return;
          drag=null;index+=step;
          const source=cards[index],title=source.querySelector('b').textContent;
          viewer.setAttribute('aria-label',title);
          copy?.remove();copy=source.cloneNode(true);
          for(const a of ['role','tabindex','aria-label'])copy.removeAttribute(a);
          viewer.append(copy);
          count.textContent=(index+1)+' / '+cards.length;
          count.setAttribute('aria-label',title+' · '+count.textContent);
          prev.disabled=index===0;next.disabled=index===cards.length-1;
          if(step&&!ruhig())copy.animate([{transform:'translateX('+step*32+'px) rotateY('+step*12+'deg)',opacity:.5},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'});
        }
        prev.onclick=()=>showCard(-1);next.onclick=()=>showCard(1);
        viewer.onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();e.stopPropagation();showCard(e.key==='ArrowRight'?1:-1);
        };
        viewer.onpointerdown=e=>{
          if(!copy.contains(e.target)||!e.isPrimary||e.button!==0)return;
          copy.setPointerCapture(e.pointerId);drag=e;
          if(!ruhig())copy.classList.add('rc-tilting');
        };
        viewer.onpointermove=e=>{
          if(!drag||drag.pointerId!==e.pointerId||ruhig())return;
          const clamp=x=>Math.max(-1,Math.min(1,x));
          const x=clamp((e.clientX-drag.clientX)/100),y=clamp((e.clientY-drag.clientY)/130);
          copy.style.transform='rotateY('+x*26+'deg) rotateX('+(-y*14)+'deg)';
          copy.style.setProperty('--shine',50-x*48+'%');
        };
        viewer.onpointerup=e=>{
          if(drag?.pointerId!==e.pointerId)return;
          const x=e.clientX-drag.clientX,y=e.clientY-drag.clientY;
          const swipe=Math.abs(x)>Math.max(86,copy.offsetWidth*.32)&&Math.abs(x)>Math.abs(y)*1.5;
          resetTilt();
          if(swipe)showCard(-Math.sign(x));
        };
        viewer.onpointercancel=e=>{if(drag?.pointerId===e.pointerId)resetTilt()};
        viewer.addEventListener('lostpointercapture',viewer.onpointercancel);
        showCard(0);
        viewer.showModal();
      };
    }
    const rail=dlg.querySelector('.rc-hand ul');
    if(rail&&!rail.dataset.ready&&rail.children.length>1){
      rail.dataset.ready='1';
      const [prev,label,next]=rail.nextElementSibling.children;
      const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
      const index=()=>Math.round(rail.scrollLeft/(step()||1));
      const move=delta=>rail.scrollTo({left:(index()+delta)*step(),behavior:ruhig()?'instant':'smooth'});
      prev.onclick=()=>move(-1);next.onclick=()=>move(1);
      rail.onscroll=()=>{
        const i=Math.max(0,Math.min(index(),rail.children.length-1));
        prev.disabled=i===0;next.disabled=i===rail.children.length-1;
        const text=(i+1)+' / '+rail.children.length;
        if(label.textContent!==text)label.textContent=text;
      };
      rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
    }
    // Gerade unterwegs (Live-Läufer und Anfeuern) aus der Vereins-App, nur sichtbar, wenn jemand läuft
    const unterwegs=dlg.querySelector('[data-unterwegs]');
    if((!s.vorschau||spielerBlick(d,s))&&unterwegs&&!unterwegs.dataset.an&&window.svGeradeHier){unterwegs.dataset.an='1';window.svGeradeHier(unterwegs,P696Tracker.owner?.(),'laufaktiv',d.id);}
    const mitt=dlg.querySelector('[data-spiel="mitteilungen"]');
    if(mitt&&!(Date.now()-MITT.get(mittKey(d))?.am<15000))void mittLaden(dlg,d);
    const finde=id=>[...(s.spielverlauf?.eintraege||[]).filter(x=>x.typ==='einheit').map(x=>({...x,id:x.einheit})),...(s.verlauf?.eintraege||[]),...(s.leitung?.pruefen||[]),...(s.meine||[])].find(e=>e.id===id);
    const bindSpiel=b=>b.onclick=async()=>{
      const art=b.dataset.spiel,e=finde(b.dataset.id);
      if((art==='karte'||art==='aufstellen-frei')&&!squadKonto(dlg,introOwner))return;
      if(s.vorschau&&art==='oeffnen'&&!b.closest('[data-spiel-leitung]')){
        const pk=s.spiel.packs_offen.find(x=>x.id===b.dataset.pack);
        if(pk&&!dlg.querySelector('.p696sp-packblatt[open]'))ghostOeffnen(dlg,d,s,pk,refresh,msg,zeichnen);
        return;
      }
      if(b.getAttribute('aria-busy')==='true')return;
      const warte=setTimeout(()=>b.setAttribute('aria-busy','true'),120);
      try{
        if(art==='eintragen'){if(Date.now()-blattZu>700)eintragen(dlg,d,refresh,msg);}
        else if(art==='videobeweis')await videoDialog(dlg,d,s.spiel?.hand?.find(x=>x.id===b.dataset.id),refresh);
        else if(art==='vorlage'){
          const uid=P696Tracker.owner(),karte=s.spiel?.hand?.find(x=>x.id===b.dataset.id&&x.sonder==='vorlage');
          if(!uid||!Array.isArray(karte?.vorlage_an)||!karte.vorlage_an.length)return;
          const optionen=karte.vorlage_an.map(x=>'<option value="'+esc(x.ziel)+'">'+esc(x.name)+'</option>').join('');
          const sub=blatt(dlg,'Vorlage spielen','<p>Wer bekommt dein Bronze-Pack?</p><label>Mitspieler<select name="ziel" required><option value="">Bitte auswählen</option>'+optionen+'</select></label>',
            async(form,dialog)=>{
              const ziel=form.get('ziel'),person=karte.vorlage_an.find(x=>x.ziel===ziel);
              if(!person||!ziel)throw Error('Wähle einen Mitspieler.');
              if(uid!==P696Tracker.owner()||!dialog.isConnected)throw Error('Öffne deine Karten neu.');
              const auswahl=dialog.querySelector('select');
              auswahl.disabled=true;
              let r;
              try{r=await api2(d,'vorlage',{id:karte.id,ziel});}finally{auswahl.disabled=false;}
              if(uid!==P696Tracker.owner()||!dialog.isConnected)return false;
              if(!r?.verschenkt)throw Error('Geschenk unbestätigt. Schließe die Ansicht zum Aktualisieren.');
              msg('Bronze-Pack verschenkt.');
            },'Pack verschenken',()=>uid===P696Tracker.owner()&&refresh());
          const auswahl=sub.querySelector('select'),senden=sub.querySelector('.p696sp-haupt');
          senden.disabled=true;
          auswahl.onchange=()=>{senden.disabled=!auswahl.value;};
        }
        else if(art==='laufkarte'){
          const sp=s.spiel,uid=P696Tracker.owner(),karte=sp?.hand?.find(x=>x.id===b.dataset.id);
          if(!uid||!sp.laufkarten_an||!karte?.spielbar||sp.hand.some(x=>x.aktiviert))return;
          const [name,info]=SONDER[karte.sonder];
          blatt(dlg,name+' aktivieren?', '<p>'+esc(info)+'</p><p class="p696sp-leise">'+(karte.sonder==='doppelpass'?'Aktiviere ihn vor dem Start. Läufst du allein, bleibt er aktiv. Den Mitläufer wählst du nach dem Lauf unter „Mit anderen gelaufen?“.':'Gilt für deinen nächsten Lauf. Aktiviere die Karte vor dem Loslaufen. Am Tages- oder Wochenlimit bleibt sie aktiv.')+(karte.sonder==='doppelpass'?' Zurücknehmen geht nicht.':' Du kannst sie nicht zurücknehmen.')+'</p>',
            async(_,sub)=>{
              if(uid!==P696Tracker.owner()||!sub.isConnected)throw Error('Bitte öffne deine Karten neu.');
              packTonStart();
              const r=await api2(d,'laufkarte_aktivieren',{id:karte.id});
              if(uid!==P696Tracker.owner()||!sub.isConnected)return false;
              if(!r?.aktiviert)throw Error('Aktivierung unbestätigt. Schließe die Ansicht zum Aktualisieren.');
              msg(name+' ist aktiv.');kartenErfolg(dlg,name);
            },'Jetzt aktivieren',()=>uid===P696Tracker.owner()&&refresh());
        }
        else if(EX&&art.startsWith('ex-')){b.disabled=true;await EX.tun(art,b,dlg,d,s,refresh,msg);b.disabled=false;}
        else if(art==='melden'&&e)melden(dlg,d,e,zeichnen||refresh,msg);
        else if(art==='nachweis'&&e){b.disabled=true;await nachweis(dlg,d,e,zeichnen||refresh,msg);b.disabled=false;}
        else if(art==='streichen'&&e)streichen(dlg,d,e,refresh,msg);
        else if(art==='passt'&&e){b.disabled=true;await api(d,'passt',{id:e.id});b.closest('li')?.remove();msg('Bestätigt.');await refresh();}
        else if(art==='nachtragen')nachtragen(dlg,d,refresh,msg);
        else if(art==='spielerfotos'){b.disabled=true;await fotosBlatt(dlg,d,msg,zeichnen);b.disabled=false;}
        else if(art==='mitteilungen')await mittSchalten(dlg,d,b,zeichnen||refresh,msg);
        else if(art==='eigenesfoto')eigenesFoto(dlg,d,msg,neu=>neu?(zeichnen||refresh)():null);
        else if(art==='foto-gross')fotoGross(dlg,d,GEMELDET.get(b.dataset.key));
        else if(art==='foto-passt'){b.disabled=true;await api3(d,'passt',{ref:b.dataset.ref,v:b.dataset.v});msg('Bestätigt. Das Foto bleibt.');await refresh();}
        else if(art==='foto-weg'){
          if(!b.dataset.spieler){b.disabled=true;await fotoBlatt(dlg,d,b.dataset.ref,b.dataset.name,refresh,msg);b.disabled=false;}
          else if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich entfernen?';}
          else{b.disabled=true;await api3(d,'entfernen',{spieler:b.dataset.spieler});msg('Foto entfernt.');await refresh();}
        }
        else if(art==='fotofreigabe'||art==='fotoleitung')await fotoFreigabe(d,b,s,zeichnen||refresh,msg);
        else if(art==='werte'){b.disabled=true;await werte(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='verstanden'){localStorage.setItem(gesehenKey(d,b.dataset.id),'1');b.closest('[data-spiel-gestrichen]')?.remove();if(gestrichenHtml(d,s))zeichnen?.();}
        else if(art==='zu-duell'){(wahl[d.id]||(wahl[d.id]={})).tab='duell';s.tabTab='duell';dlg.querySelector('[data-go="tab/tabelle"]')?.click();}
        else if(art==='teamfeed')teamfeed(dlg,d,msg);
        else if(art==='startpack-pruefen'){b.disabled=true;try{await refresh();}finally{b.disabled=false;}}
        else if(art==='oeffnen'){const pk=(s.spiel?.packs_offen||[]).find(x=>x.id===b.dataset.pack);if(pk)packOeffnen(dlg,d,pk,refresh,msg);}
        else if(art==='ablauf'){  // Hinweis oben: das erste ablaufende Pack, danach steht der Rest wieder da. Packs vom Sonntag gehen zusammen auf.
          const l=heuteAb(s.spiel),pk=l.find(x=>x.quelle!=='sonntag');
          if(pk)packOeffnen(dlg,d,pk,refresh,msg);else if(l.length)await sonntagOeffnen(dlg,d,b,refresh,msg);
        }
        else if(art==='anmelden')await anmelden(dlg,d,b,refresh,msg);
        else if(art==='karte'){b.disabled=true;await karteBlatt(dlg,d,b.dataset.spieler,refresh,msg,zeichnen);b.disabled=false;}
        else if(art==='aufstellen-frei')aufstellenFrei(dlg,d,refresh,msg,zeichnen);
        else if(art==='sonntag')await sonntagOeffnen(dlg,d,b,refresh,msg);
        else if(art==='abschluss')abschlussZeigen(dlg,d,refresh);
        else if(art==='fordern')fordern(dlg,d,refresh,msg);
        else if(art==='aufgabe')aufgabeBlatt(dlg,d,refresh,msg);
        else if(art==='aufgabe-setzen'){b.disabled=true;await aufgabeSetzen(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='gemeinsam'){b.disabled=true;await gemeinsamBlatt(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='foto'){b.disabled=true;await fotoBlatt(dlg,d,b.dataset.ref,b.dataset.titel,refresh,msg);b.disabled=false;}
        else if(art==='tabtab'){(wahl[d.id]||(wahl[d.id]={})).tab=b.dataset.tab;s.tabTab=b.dataset.tab;const sec=b.closest('[data-spiel-tabelle]');
          if(sec){sec.outerHTML=tabelleHtml(d,s);bind(dlg,d,refresh,msg,zeichnen);dlg.querySelector('[data-spiel-tabelle] [data-tab="'+b.dataset.tab+'"]')?.focus();}}
        else if(art==='startpack'){const pk=(s.spiel?.packs_offen||[]).find(x=>x.quelle==='start');if(pk)packOeffnen(dlg,d,pk,refresh,msg);}
        else if(art==='preise'&&winterPreise(d))blatt(dlg,winterPreisTitel(),winterPreise(d,true));
        else if(art==='regeln'){b.disabled=true;await regeln(dlg,d,b.dataset.teil);b.disabled=false;}
        else if(art==='krank')krank(dlg,d,refresh,msg);
        else if(art==='wsicht'){(wahl[d.id]||(wahl[d.id]={})).wsicht=b.dataset.wsicht;b.disabled=true;await refresh();dlg.querySelector('[data-spiel-tabelle] [data-wsicht="'+b.dataset.wsicht+'"]')?.focus();}
        // Filter lädt nur den Verlauf neu, nicht die ganze Runde (Lukas, 23.12.2026: Tipp auf Alle und Schätze wirkte tot)
        else if(art==='meine'){
          (wahl[d.id]||(wahl[d.id]={})).filter='meine';b.setAttribute('aria-busy','true');
          s.spielverlauf=await api2(d,'verlauf',{filter:'meine'});s.filter='meine';
          dlg.querySelector('nav [data-go="tab/puls"]')?.click();
        }
        else if(art==='filter'){
          const f=b.dataset.filter;(wahl[d.id]||(wahl[d.id]={})).filter=f;
          b.closest('[role=group]')?.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('an',x===b);x.setAttribute('aria-pressed',String(x===b));});
          b.setAttribute('aria-busy','true');
          const v=await api2(d,'verlauf',{filter:f});
          if((wahl[d.id]||{}).filter!==f)return;
          s.spielverlauf=v;s.filter=f;
          if(zeichnen){zeichnen();dlg.querySelector('[data-filter="'+f+'"]')?.focus({preventScroll:true});}else await refresh();
        }
        else if(art==='daumen'){
          const emoji=P696Gemeinsam.takeReaction(b);b.disabled=true;const an=!!emoji||b.getAttribute('aria-pressed')!=='true';eigeneTipps++;
          const r=await api2(d,'daumen',{eintrag:b.dataset.eintrag,an,...(emoji?{emoji}:{})});
          b.dataset.mine=r.mein_emoji||'';b.innerHTML=(P696Gemeinsam.reactionIcons(r)||daumenSvg)+'<span></span>';
          b.setAttribute('aria-pressed',r.mein_daumen?'true':'false');b.querySelector('span').textContent=r.daumen||'';b.setAttribute('aria-label','Daumen hoch, '+(r.daumen||0));
          const x=(s.spielverlauf?.eintraege||[]).find(y=>y.id===b.dataset.eintrag);if(x){x.daumen=r.daumen;x.mein_daumen=r.mein_daumen;x.emojis=r.emojis;x.mein_emoji=r.mein_emoji;}
          b.disabled=false;eigeneTipps++;
        }
        else if(art==='fotokommentar'||art==='fotokommentar-weg'){
          const kasten=b.closest('[data-fotokommentare]'),feld=kasten.querySelector('input'),neu=art==='fotokommentar',text=neu?feld.value.trim():'';
          if(neu&&!text){feld.focus();return;}
          if(!neu&&!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Wirklich löschen?';return;}
          b.disabled=true;eigeneTipps++;
          let r,edited=false;
          const changed=()=>{edited=true};
          if(neu)feld.addEventListener('input',changed);
          try{r=await api2(d,neu?'kommentar':'kommentar_weg',neu?{ref:b.dataset.ref,text}:{id:b.dataset.id});}
          catch(e){if(/gibt es nicht mehr/.test(e.message))setTimeout(()=>void frischNeu().catch(()=>{}),200);throw e;}
          finally{if(neu)feld.removeEventListener('input',changed)}
          eigeneTipps++;
          if(!kasten.isConnected||states.get(d)!==s)return;
          if(neu&&!edited&&feld.value.trim()===text)feld.value='';
          b.disabled=false;
          const entries=(s.spielverlauf?.eintraege||[]).filter(y=>y.foto===r.ref);
          entries.forEach(y=>{y.kommentare=r.kommentare;});
          if(entries.length&&feld&&kasten.dataset.fotokommentare===r.ref){
            // Den laufenden Entwurf, Cursor und die Bildschirmtastatur behalten.
            const tmp=document.createElement('div');
            tmp.innerHTML=fotoKommentare(s,entries[0]);
            const line=feld.closest('.p696sp-kommentarzeile');
            kasten.querySelectorAll(':scope > p').forEach(el=>el.remove());
            line.before(...tmp.querySelectorAll('[data-fotokommentare] > p'));
            kasten.querySelectorAll('[data-spiel=fotokommentar-weg]').forEach(bindSpiel);
          }else if(frischOrt?.d===d)frischZeichnen(frischOrt,s);
        }
      }catch(err){b.disabled=false;msg(err.message);}
      finally{clearTimeout(warte);b.removeAttribute('aria-busy');}
    };
    dlg.querySelectorAll('[data-spiel]').forEach(bindSpiel);
    // Eingabetaste schickt den Kommentar ab
    dlg.querySelectorAll('[data-fotokommentare] input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();i.parentElement.querySelector('button').click();}});
    const desk=dlg.querySelector('.rc-objects');
    if(desk){
      const owner=P696Tracker.owner(),motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const page=desk.closest('[data-spiel-karten]');
      const currentDesk=()=>page.isConnected&&dlg.open&&owner&&owner===P696Tracker.owner()&&!window.__svbcOut&&states.get(d)===s;
      const checkDesk=e=>{
        if(currentDesk())return;
        e?.preventDefault();e?.stopImmediatePropagation();
        clearInterval(control);page.replaceChildren();page.hidden=true;
      };
      const control=setInterval(checkDesk,350);
      page.addEventListener('click',checkDesk,true);
      page.addEventListener('keydown',checkDesk,true);
      let lifted=null,pass=false;
      desk.addEventListener('click',async e=>{
        const item=e.target.closest('button');
        if(!item)return;
        if(!owner||owner!==P696Tracker.owner()||states.get(d)!==s||window.__svbcOut||
           item.dataset.pack&&!tischPacks(s.spiel,owner).some(x=>x.id===item.dataset.pack)){
          e.preventDefault();e.stopImmediatePropagation();item.hidden=true;return;
        }
        if(pass||!motion()||!item.animate)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(lifted)return;
        const r=item.getBoundingClientRect(),area=desk.closest('.rc-desk').getBoundingClientRect();
        const scale=Math.min(area.width*.76/r.width,area.height*.78/r.height,3);
        const pos=(area.left+area.width/2-r.left-r.width/2)+'px '+(area.top+area.height/2-r.top-r.height/2)+'px';
        item.classList.add('rc-lift');lifted=item.animate([
          {translate:'0px 0px',rotate:getComputedStyle(item).rotate,scale:1,transform:'perspective(700px) rotateX(0deg)'},
          {translate:pos,rotate:'0deg',scale,transform:'perspective(700px) rotateX(-9deg)'}
        ],{duration:340,fill:'forwards',easing:'cubic-bezier(.2,.72,.26,1)'});
        try{
          await lifted.finished;
          if(item.isConnected&&dlg.open&&owner&&owner===P696Tracker.owner()&&states.get(d)===s&&!item.disabled){
            pass=true;item.click();
          }
        }catch{}finally{
          pass=false;lifted.cancel();item.classList.remove('rc-lift');lifted=null;
        }
      },true);
      for(const obj of desk.querySelectorAll('[data-desk-open]'))obj.onclick=()=>{
        const drawer=dlg.querySelector('[data-drawer="'+obj.dataset.deskOpen+'"]');
        if(!drawer)return;
        for(const other of dlg.querySelectorAll('.rc-drawer[open]'))if(other!==drawer)other.open=false;
        drawer.open=true;drawer.querySelector('summary').focus({preventScroll:true});
        drawer.scrollIntoView({block:'start',behavior:'instant'});
        drawer.ontoggle=()=>{
          if(drawer.open||!obj.isConnected||dlg.querySelector('.rc-drawer[open]'))return;
          desk.closest('.rc-desk').scrollIntoView({block:'start',behavior:'instant'});obj.focus({preventScroll:true});
          if(motion())obj.animate([{scale:1.16},{scale:1}],{duration:235,easing:'ease-out'});
        };
      };
    }
    const buch=dlg.querySelector('[data-sammelbuch]'),buchKonto=P696Tracker.owner();
    const buchAktuell=()=>buchKonto&&buchKonto===P696Tracker.owner()&&buch.isConnected&&dlg.open&&states.get(d)===s;
    if(buch)buch.onclick=async()=>{
      if(!buchAktuell())return;
      if(s.jahrLaden){
        buch.disabled=true;
        try{await s.jahrLaden}catch{}finally{buch.disabled=false}
      }
      if(buchAktuell())moerlini(dlg,d,s);
    };
    jahrBinden(dlg,d,s);
    frischHalten(dlg,d,refresh,msg,zeichnen);
