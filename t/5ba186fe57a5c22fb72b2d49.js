    const q=s.squad,karten=q?.squad||[];
    const squadKachel='<button type="button" class="p696sp-k p696sp-kachel" data-go="tab/squad"><span class="p696sp-lbl">Squad</span><span class="p696sp-mcs">'+
      (karten.length?karten.map(k=>'<span class="p696sp-mc" style="--garn:'+(GARN[k.farbe]||GARN.bronze)+'"></span>').join(''):'<span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span><span class="p696sp-mc leer"></span>')+'</span>'+
      '<span class="p696sp-heim mittel">'+(q?.startpack&&!q.startpack.geoeffnet?'Startpack wartet':'+'+goldTxt(q?.woche?.gebucht)+' Gold')+'</span></button>';
    const du=s.duell,m=duellSicht(du?.mein),rest=du?tageBis(du.heute,du.bis):0;
    let duellKachel='';
    if(du&&!sp.vorbei){
      const lbl='<span class="p696sp-lbl">Duell'+(m?' · noch '+rest+(rest===1?' Tag':' Tage'):'')+'</span>';
      if(m&&!m.freilos)duellKachel='<button type="button" class="p696sp-k p696sp-kachel" data-spiel="zu-duell">'+lbl+'<span class="p696sp-stand">'+kmKurz(m.ich)+' : '+kmKurz(m.er)+'</span><span class="p696sp-leise klein">du gegen '+esc(m.gegner||'einen Ausgetretenen')+'</span></button>';
      else if(m)duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">Freilos</span><span class="p696sp-leise klein">'+goldTxt(du.gold?.freilos)+' Gold für dich</span></div>';
      else if(du.fordern_offen)duellKachel='<button type="button" class="p696sp-k p696sp-kachel warm" data-spiel="fordern">'+lbl+'<span class="p696sp-heim mittel">Wen forderst du?</span><span class="p696sp-leise klein">bis heute 23:59 Uhr</span></button>';
      else duellKachel='<div class="p696sp-k p696sp-kachel">'+lbl+'<span class="p696sp-heim mittel">'+(du.gelost?'Kein Duell':'Ab Dienstag')+'</span><span class="p696sp-leise klein">'+(du.gelost?'diese Woche':'Dein Gegner wird zugelost.')+'</span></div>';
    }
    const au=s.aufgabe,auOk=au?.mein&&!au.mein.gestrichen;
    const aufgabe=au?.laeuft&&au.aufgabe?(auOk?'<div class="p696sp-k p696sp-zeile" data-aufgabe>'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b></div><span class="p696sp-marke ok">Geschafft</span></div>':
      '<button type="button" class="p696sp-k p696sp-zeile" data-aufgabe data-spiel="aufgabe">'+ikon('kamera')+'<div><p class="p696sp-lbl">Foto-Aufgabe der Woche</p><b>'+esc(au.aufgabe.titel)+'</b>'+
        (au.mein?.gestrichen?'<span class="p696sp-leise klein">Dein Foto wurde gestrichen. Lade ein neues hoch.</span>':'')+'</div>'+minipack('gold',false,true)+'</button>'):'';
    const lauf=(s.meine||[]).some(e=>e.tag===s.heute&&e.art==='lauf'&&e.status!=='gestrichen'&&e.zaehlt!==false);
    const gemeinsam=lauf&&sp.offen&&!sp.pause?'<button type="button" class="p696sp-k p696sp-zeile" data-gemeinsam data-spiel="gemeinsam"><div><b>Mit anderen gelaufen?</b><span class="p696sp-leise">'+gemSatz(sp.gemeinsam)+'</span></div><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>':'';
    const ab=s.abschluss;
    const abschluss=ab&&(ab.summe||ab.duell)&&!localStorage.getItem(abschlussKey(d,ab.woche))&&!sonntag.length?'<div class="p696sp-k p696sp-zeile p696sp-packkarte" data-abschluss><div><p class="p696sp-lbl">Wochenabschluss · Woche '+esc(ab.woche_nr)+'</p><b>'+
      (ab.summe>0?'+'+goldTxt(ab.summe)+' Gold aus Wertung und Duell':'Deine Woche ist abgerechnet')+'</b></div><button type="button" class="p696sp-knopf" data-spiel="abschluss">Ansehen</button></div>':'';
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start>'+kopf('696 Run Club',sp.vorbei?'Runde vorbei':'Woche '+esc(sp.woche_nr)+' von '+esc(sp.wochen),ichKnopf)+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+(sp.vorbei?'':ablaufBand(sp))+gestrichenHtml(d,s)+leitHinweis(s)+
      '<div class="p696sp-goldkarte2"><div><span class="p696sp-zahlzeile">'+MUENZE+'<span class="p696sp-lbl">Dein Gold</span></span><b class="p696sp-gold2">'+goldTxt(sp.gold)+'</b>'+
        '<span class="p696sp-orange">'+(sp.vorbei?'Gold der Runde':(sp.gold_heute?(sp.gold_heute<0?'−':'+')+goldTxt(Math.abs(sp.gold_heute))+' heute':'heute noch nichts')+(sp.tagespack?.heute==='geoeffnet'?'<br>Tagespack geöffnet':sp.tagesgold?'<br>Tagesgold abgeholt':''))+'</span></div>'+
        (sp.platz?'<button type="button" class="p696sp-platz2" data-go="tab/tabelle" aria-label="Platz '+esc(sp.platz)+' von '+esc(sp.teilnehmer)+', zur Tabelle"><span>PLATZ</span><b>'+esc(sp.platz)+'</b></button>':'')+'</div>'+
      haupt+(EX?EX.startZeilen(sp):'')+
      (geschenk&&!sp.pause?istWeihnacht(geschenk)?packKarte(geschenk,'Dein Weihnachtspack',geschenkSatz(geschenk,sp.heute),'data-geschenk'):packKarte(geschenk,esc(geschenk.text),'Ein '+esc(STUFE[geschenk.stufe]||'Silber')+'-Pack für alle.'+(geschenk.text!=='Geschenk zu Silvester'?' Frohes neues Jahr.':geschenk.tag===sp.heute?' Morgen gibt es noch eins.':''),'data-geschenk'):'')+
      (tages.length&&!sp.pause&&!sp.vorbei?packKarte(tages[0],tages.length>1?tages.length+' Tagespacks warten':'Dein Tagespack',tagespackSatz(sp),'data-tagespack'):'')+
      (startpack&&!sp.pause?packKarte(startpack,'Dein Startpack','Gold und vier zufällige Mitspieler für dein erstes Squad.','data-startpack'):'')+
      (sonntag.length&&!sp.pause?'<div class="p696sp-k p696sp-packkarte" data-sonntag><p class="p696sp-lbl">Wochenabschluss</p><b>Dein Squad hat geliefert</b><span class="p696sp-leise">'+sonntag.length+(sonntag.length===1?' Spieler hat sein':' Spieler haben ihr')+
        ' Wochenziel geschafft. Für jeden gibt es ein Bronze-Pack.</span>'+ablaufHtml(sonntag[0],sp)+'<button type="button" class="p696sp-gross-knopf" data-spiel="sonntag">'+(sonntag.length===1?'Pack öffnen':'Alle '+sonntag.length+' öffnen')+'</button></div>':'')+
      abschluss+pruefKarte(s)+
      (offen.length&&!sp.pause?'<div class="p696sp-k"><p class="p696sp-lbl">'+(offen.length===1?'Ein Pack wartet':offen.length+' Packs warten')+'</p><div class="p696sp-offen">'+offen.map(p=>'<button type="button" class="p696sp-packknopf" data-spiel="oeffnen" data-pack="'+esc(p.id)+'">'+packSvg(p.stufe,false,lookArt(p))+'<span><b>'+esc(packName(p))+'</b><br>'+esc(p.text||'')+ablaufHtml(p,sp)+'</span></button>').join('')+'</div></div>':'')+
      (sp.vorbei?'':'<div class="p696sp-k p696sp-wochekarte"><div class="p696sp-zeile zwischen"><div><p class="p696sp-lbl">'+(sp.grenzen?'Lauf-Packs':'Packs')+' diese Woche</p><b>'+pw.filter(p=>p.geoeffnet).length+' von '+max+' geöffnet</b></div><div class="p696sp-slots2">'+slots+'</div></div>'+
        '<div class="p696sp-zeile zwischen grund"><p class="p696sp-lbl">Wochenziel</p><span class="p696sp-leise klein">'+esc(wzTxt)+'</span></div>'+
        '<div class="p696sp-zeile"><div class="p696sp-balken2" style="grid-template-columns:repeat('+zielE+',minmax(0,1fr))" aria-hidden="true">'+balken+'</div>'+minipack('gold',false,true)+'</div>'+
        (wochenSatz(sp)||plaetzeHtml(sp)?'<div class="p696sp-nochfrei">'+(wochenSatz(sp)?'<b data-wochensatz>'+wochenSatz(sp)+'</b>':'')+plaetzeHtml(sp)+'</div>':'')+'</div>')+
      '<div class="p696sp-zwei">'+squadKachel+(duellKachel||'<button type="button" class="p696sp-k p696sp-kachel" data-go="tab/tabelle"><span class="p696sp-lbl">Tabelle</span><span class="p696sp-heim mittel">Platz '+esc(sp.platz||'')+'</span></button>')+'</div>'+
      aufgabe+gemeinsam+mannschaftsziel(sp)+'<div class="p696sp-unterwegs" data-unterwegs></div></div>';
  }
  // Mannschaftsziel 696 km aus dem Stand der Runde (ui.js gibt es über seite() mit), dazu, was der Verein dafür verspricht (504, belohnung)
  function mannschaftsziel(sp){
    const z=extraJetzt?.ziel||{},satz=sp?.belohnung||z.titel||'';if(!z.ziel&&!satz)return '';
    const p=z.ziel?Math.max(0,Math.min(100,Math.round(Number(z.meter||0)*100/Number(z.ziel)))):0,da=!!z.ziel&&Number(z.meter||0)>=Number(z.ziel);
    return '<div class="p696sp-k" data-mannschaftsziel><div class="p696sp-zeile zwischen"><p class="p696sp-lbl">Mannschaftsziel</p>'+(z.ziel?'<span class="p696sp-leise klein">'+kmKurz(z.meter)+' von '+kmKurz(z.ziel)+' km</span>':'')+'</div>'+
      (z.ziel?'<div class="p696sp-zielbalken" role="img" aria-label="'+p+' Prozent vom Mannschaftsziel"><span style="width:'+p+'%"></span></div>':'')+
      (satz?'<p class="p696sp-belohnung"><span>'+(da?'Geschafft:':z.ziel?'Bei '+kmKurz(z.ziel)+' km:':'Dafür gibt es:')+'</span> <b>'+esc(satz)+'</b></p>':'')+'</div>';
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
    const druck=/^[1-9][0-9]?$/.test(nr)?nr:kuerzel(k.name)||'·';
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
      '<text class="flock" x="320" y="461" text-anchor="middle" textLength="'+(druck.length>1?246:141)+'" lengthAdjust="spacingAndGlyphs">'+esc(druck)+'</text></svg>';
  }
  function karteHtml(k,o={}){
    if(!k)return '';
    const f=STUFE[k.farbe]?k.farbe:'bronze',wert=Number(k.kartenwert)||0;
    const inhalt='<span class="p696sp-sk-kopf"><b class="p696sp-sk-wert">'+goldTxt(wert)+'</b><span class="p696sp-sk-farbe">'+STUFE[f].toUpperCase()+'</span></span>'+
      '<span class="p696sp-sk-einheit">GOLD/WOCHE'+(k.stufe>1?' <span class="p696sp-sk-level">· STUFE '+esc(k.stufe)+'</span>':'')+'</span>'+
      '<span class="p696sp-sk-bild" aria-hidden="true">'+kartenBild(k)+'</span><span class="p696sp-sk-name">'+esc(k.name)+'</span>'+
      '<span class="p696sp-sk-zahlen"><span>'+km(k.meter)+' KM</span><span>'+esc(k.einheiten||0)+' EINH.</span>'+(k.fuenf?'<span>'+dauer(k.fuenf)+'</span>':'')+'</span>'+
      (o.ohneStatus?'':'<span class="p696sp-sk-status">'+(o.status?esc(o.status):karteStatus(k))+'</span>');
    const label=k.name+', Kartenwert '+wert+' Gold, '+STUFE[f]+(k.stufe>1?', Stufe '+k.stufe:'');
    return o.nurAnsicht?'<div class="p696sp-sk '+f+'" role="group" aria-label="'+esc(label)+'">'+inhalt+'</div>':
      '<button type="button" class="p696sp-sk '+f+'" data-spiel="karte" data-spieler="'+esc(k.id)+'" aria-label="'+esc(label)+'">'+inhalt+'</button>';
  }
  function squadHtml(d,s){
    const q=s.squad,sp=s.spiel;
    if(!q||!sp?.teilnahme||sp.vor_start)return '';
    const karten=q.squad||[],bank=q.bank||[],plaetze=q.plaetze||4,wo=q.woche||{},frei=Math.max(0,plaetze-karten.length);
    const start=q.startpack&&!q.startpack.geoeffnet,startPk=start&&(sp.packs_offen||[]).find(x=>x.quelle==='start');
    const leer=Array.from({length:frei},(_,i)=>'<div class="p696sp-sk leer"><span>'+(i<(q.leer_austritt||0)?'Platz frei. Ein Spieler aus deinem Squad ist ausgetreten.':'Freier Platz')+'</span>'+
      (bank.length&&q.offen?'<button type="button" class="p696-btn" data-spiel="aufstellen-frei">Karte aufstellen</button>':'')+'</div>').join('');
    return '<div class="p696sp p696sp-seite" data-spiel-squad>'+kopf('','Dein Squad',ichKnopf,q.wechsel_frei>0?(q.wechsel_frei===1?'1 Wechsel heute frei':q.wechsel_frei+' Wechsel heute frei'):'Heute kein Wechsel mehr')+
      (start?'<div class="p696sp-k"><b>Dein Startpack wartet.</b><span class="p696sp-leise">Darin sind Gold und vier Mitspieler für dein Squad.</span></div>'+
        (startPk?'<button type="button" class="p696sp-gross-knopf" data-spiel="oeffnen" data-pack="'+esc(startPk.id)+'">Startpack öffnen</button>':''):
      '<div class="p696sp-squadgold2">'+MUENZE+'<b class="p696sp-heim">+'+goldTxt(wo.gebucht)+'</b><span>diese Woche von deinen '+(karten.length===1?'einer Karte':karten.length===4?'vier':karten.length+' Karten')+'. Sonntag gibt es ein Bronze-Pack je Wochenziel.'+
        (wo.wartet>0&&!wo.frei?'<br><b>+'+goldTxt(wo.wartet)+' warten</b> auf deine erste Einheit der Woche.':'')+'</span></div>')+
      (EX?EX.squadHinweis(q):'')+'<div class="p696sp-skgitter">'+karten.map(k=>karteHtml(k)).join('')+(start?'':leer)+'</div>'+
      (bank.length?'<p class="p696sp-lbl">Bank · '+bank.length+(bank.length===1?' Karte':' Karten')+'</p><div class="p696sp-bank">'+
        bank.map(k=>'<button type="button" class="p696sp-bankkarte '+esc(STUFE[k.farbe]?k.farbe:'bronze')+'" data-spiel="karte" data-spieler="'+esc(k.id)+'">'+esc(k.name)+' · '+goldTxt(k.kartenwert)+(k.stufe>1?' <span class="p696sp-sk-level">· STUFE '+esc(k.stufe)+'</span>':'')+(k.neu?' · NEU':'')+'</button>').join('')+'</div>':
        (start?'':'<p class="p696sp-leise klein">Deine Bank ist leer. Neue Spielerkarten ziehst du aus Gold- und Legenden-Packs.</p>'))+
      '<p class="p696sp-leise klein mitte">'+(q.aufgestellt_bei>0?'Du bist bei '+esc(q.aufgestellt_bei)+(q.aufgestellt_bei===1?' Mitspieler':' Mitspielern')+' aufgestellt. Das siehst nur du.':'Bei wie vielen du aufgestellt bist, siehst nur du.')+'</p></div>';
  }
  const tagTxt=t=>t===heute()?'Heute':tagName(t).replace(/^./,c=>c.toUpperCase());
  // Aufstellen, Wechseln und Bank liefern das neue Squad gleich mit: übernehmen und zeichnen, ohne die ganze Runde zu laden (R1, Punkt 7)
  function squadNeu(d,q){const s=states.get(d);if(s&&Array.isArray(q?.squad)){s.squad=q;return true;}return false;}
  const wechselRegel=n=>'<p class="p696sp-wechselregel">Du kannst einmal am Tag wechseln.<span>'+(n>0?'Heute ist noch '+(n===1?'1 Wechsel':esc(n)+' Wechsel')+' frei.':'Heute ist kein Wechsel mehr frei. Morgen wieder.')+'</span></p>';
  // 14 Spielerkarte
  async function karteBlatt(dlg,d,id,refresh,msg,zeichnen){
    const k=await api2(d,'karte',{spieler:id});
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
    sub.ohneNeuladen=true;
    const fertig=(q,text)=>{const da=squadNeu(d,q);msg(text);sub.danach=()=>{if(da&&zeichnen)zeichnen();else return refresh();};sub.close();};
    sub.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{
      const a=b.dataset.k,st=sub.querySelector('.p696sp-status');b.disabled=true;
      try{
        if(a==='bank')fertig(await api2(d,'bank',{spieler:k.id}),k.name+' sitzt auf der Bank.');
        else if(a==='auf')fertig(await api2(d,'aufstellen',{spieler:k.id}),k.name+' steht in deinem Squad.');
        else if(a==='wechseln'){sub.danach=()=>wechseln(dlg,d,{raus:k},refresh,msg,zeichnen);sub.close();}
        else if(a==='ein'){sub.danach=()=>wechseln(dlg,d,{rein:k},refresh,msg,zeichnen);sub.close();}
      }catch(err){b.disabled=false;st.textContent=err.message;}
    });
  }
  // 26 Karte wechseln: eine Seite steht fest, die andere wählt man aus der Liste
  function wechseln(dlg,d,fest,refresh,msg,zeichnen){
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
        const da=squadNeu(d,await api2(d,'aufstellen',{spieler:rein.id,raus:raus.id}));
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
    const bank=states.get(d)?.squad?.bank||[];if(!bank.length)return;
    let wahl=bank[0];
    const sub=blatt(dlg,'Karte aufstellen','<p>Ein freier Platz kostet keinen Wechsel. Die Karte zahlt ab dem Aufstellen.</p><div class="p696sp-wahl" role="radiogroup">'+
      bank.map((k,i)=>'<label><input type="radio" name="wahl" value="'+esc(k.id)+'"'+(i?'':' checked')+'><span>'+portrait(k,STUFE[k.farbe]?k.farbe:'bronze')+''+
        '<i class="p696sp-wahltext"><b>'+esc(k.name)+'</b><br><small>'+esc(STUFE[k.farbe]||'Bronze')+(k.stufe>1?' · Stufe '+esc(k.stufe):'')+'</small></i><b>'+goldTxt(k.kartenwert)+'</b></span></label>').join('')+'</div>',
      async()=>{const da=squadNeu(d,await api2(d,'aufstellen',{spieler:wahl.id}));msg(wahl.name+' steht in deinem Squad.');sub.danach=()=>{if(da&&zeichnen)zeichnen();else return refresh();};},wahl.name+' aufstellen',null);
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
  const wertTxt=(l,v)=>v==null?'':l==='km'?km(v)+' km':l==='minuten'?goldTxt(v):dauer(v);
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
    const uid=P696Tracker.owner();
    const sub=blatt(dlg,'Foto-Aufgabe','<div class="p696sp-karte p696sp-aufgabe"><div><p class="p696sp-klein">WOCHE '+esc(au.woche_nr)+' · BIS SONNTAG, 23:59 UHR</p><b class="p696sp-aufgabetitel">'+esc(au.aufgabe.titel)+'</b><br><span>'+
        esc(au.aufgabe.text||'Mach ein Foto davon.')+' Du musst nicht dafür laufen.</span></div>'+packSvg('gold')+'</div>'+
      '<label class="p696sp-drop gross"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+(nurGalerie()?'Aus Galerie':'Foto aufnehmen oder hochladen')+'</span></label>'+galerieHinweis()+
      '<p class="p696sp-hinweis">Alle Teilnehmer sehen das Foto im Verlauf.</p><div class="p696sp-karte p696sp-reihe"><span>Schon geschafft</span><b>'+esc(au.geschafft)+' von '+esc(au.teilnehmer)+'</b></div>',
      async()=>{const r=await speichern(d,'aufgabe_hochladen',{});if(!sub.open)return;msg('Hochgeladen.');
        if(r.pack)sub.danach=()=>packOeffnen(dlg,d,r.pack,refresh,msg);},'Hochladen und Gold-Pack öffnen',refresh);
    sub.querySelector('form').insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Die Aufgabe bringt einmal pro Woche ein Gold-Pack.</p>');
    sub.querySelector('[data-zu]').textContent='Zurück';
    const speichern=gruppenFoto(sub,uid);
  }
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
      (g.start_fehlt?'<p class="p696sp-hinweis p696sp-achtung" data-startfehlt>In deinem Lauf von heute fehlt die Startzeit. Darum zählt ein Foto heute nicht für dich.</p>':'')+
      ((g.abgedeckt||[]).length?'<p class="p696sp-hinweis p696sp-gut">'+esc(g.abgedeckt.join(', '))+' '+(g.abgedeckt.length===1?'hat':'haben')+' dich schon mit Foto eingetragen.'+(min&&!(g.gruppe>1)?' Es zählt, sobald eure Läufe zeitlich zusammenpassen.':'')+'</p>':'')+
      '<div class="p696sp-mitgewaehlt" data-gewaehlt role="group" aria-label="Gewählte Mitläufer"></div><p class="p696sp-hinweis p696sp-achtung" data-anderezeit role="status" hidden></p>'+
      '<label class="p696sp-suche">Mitspieler suchen<input type="search" name="suche" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Name eintippen" maxlength="60"></label>'+
      '<div data-treffer aria-live="polite"></div>'+
      '<label class="p696sp-drop"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+(g.mein?.foto?'Foto ist da · ändern':nurGalerie()?'Gemeinsames Foto aus Galerie':'Gemeinsames Foto hochladen')+'</span></label>'+galerieHinweis()+
      '<div class="p696sp-karte p696sp-lager"><div class="p696sp-reihe">'+packSvg('gold')+'<div><b>Zu viert: Trainingslager</b><br><span>Ein Gold-Pack für jeden, einmal pro Woche'+(g.lager_woche?' (diese Woche schon geschafft)':'')+'. Zu zweit gibt es ein '+gem.stufe+'-Pack, ab '+gem.ab+' ein '+gem.gross+'-Pack.</span></div></div></div>'+
      '<p class="p696sp-hinweis">Ohne Foto zählt es, wenn einer von euch das Foto hochlädt oder eure Aufzeichnungen dieselbe Strecke zeigen.</p>',
      async f=>{if(!mit.size)throw new Error('Bitte mindestens einen Mitläufer wählen.');
        const r=await speichern(d,'gemeinsam',{mit:[...mit],...(EX?EX.doppelpassFeld(f):{})});if(!sub.open)return;
        const pk=(r.packs||[]).find(x=>!x.tag||!r.tag||x.tag===r.tag),da=(r.mitspieler||[]).filter(x=>mit.has(x.id));
        msg(pk?'Eingetragen. Dein Bonus-Pack wartet.':r.start_fehlt||da.length&&da.every(andereZeit)?'Eingetragen. Ein Pack gibt es dafür nicht, weil eure Läufe nicht zur selben Zeit waren oder eine Startzeit fehlt.':'Eingetragen. Das Pack kommt, sobald das Foto da ist oder die Strecke passt.');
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
    const r=await api2(d,'foto',{ref});const leit=states.get(d)?.spielleitung;
    const sub=blatt(dlg,'Foto',(r?.foto&&/^data:image\/jpeg;base64,/.test(r.foto)?'<p>'+esc(titel||'')+'</p><img class="p696sp-bild" alt="'+esc(titel||'Foto')+'" src="'+esc(r.foto)+'">':'<p>Das Foto ist nicht mehr gespeichert.</p>')+
      (leit?'<label>Grund, falls du es streichst<input name="grund" maxlength="300" autocomplete="off"></label><p class="p696sp-hinweis">Streichen nimmt das Bonus-Pack zurück und steht mit Grund im Verlauf.</p>':''),
      leit?async f=>{const gr=String(f.get('grund')||'').trim();if(gr.length<3)throw new Error('Bitte kurz begründen, warum gestrichen wird.');await api2(d,'foto_streichen',{ref,grund:gr});msg('Gestrichen.');}:null,leit?'Foto streichen':'',refresh);
    sub.querySelector('[data-zu]').textContent='Zurück';
    return sub;
  }
  // Spielleitung: Foto-Aufgabe festlegen
  function aufgabeSetzen(dlg,d,refresh,msg){
    const au=states.get(d)?.aufgabe||{},diese=au.woche,naechste=au.woche?new Date(new Date(au.woche+'T12:00:00').getTime()+7*864e5).toISOString().slice(0,10):null;
    blatt(dlg,'Foto-Aufgabe festlegen','<div class="p696sp-seg" role="radiogroup" aria-label="Woche"><label><input type="radio" name="woche" value="'+esc(diese)+'"'+(au.aufgabe?'':' checked')+'><span>Diese Woche</span></label>'+
        '<label><input type="radio" name="woche" value="'+esc(naechste)+'"'+(au.aufgabe?' checked':'')+'><span>Nächste Woche</span></label></div>'+
      '<label>Ort oder Motiv<input name="titel" maxlength="80" required autocomplete="off" placeholder="Der Kirchturm"></label><label>Kurz erklären (freiwillig)<input name="text" maxlength="300" autocomplete="off" placeholder="Mach ein Foto davon."></label>'+
      '<p class="p696sp-hinweis">Jeder kann einmal pro Woche ein Foto hochladen und bekommt ein Gold-Pack. Die Aufgabe steht im Verlauf.</p>',
      async f=>{await api2(d,'aufgabe_setzen',{woche:f.get('woche'),titel:String(f.get('titel')||'').trim(),text:String(f.get('text')||'').trim()});msg('Foto-Aufgabe gespeichert.');},'Speichern',refresh);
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
        '<br>noch '+tageBis(du.heute,du.bis)+' Tage · '+goldTxt(du.gold?.sieg)+' Gold</span></div>':m?'<div class="p696sp-k"><b>Freilos</b> · '+goldTxt(du.gold?.freilos)+' Gold</div>':
        du?.fordern_offen?'<div class="p696sp-k p696sp-zeile zwischen"><div><b>Noch kein Duell</b><span class="p696sp-leise">Fordern geht bis heute 23:59 Uhr.</span></div><button type="button" class="p696sp-knopf an" data-spiel="fordern">Fordern</button></div>':'';
  }
  // Podest und Liste der Gold-Tabelle, auch für „Vor dem Start“ (dort nur, wer schon Gold hat)
  function goldListe(z){
    const ich=z.find(x=>x.meins),vor=ich?z.filter(x=>x.platz<ich.platz).sort((a,b)=>b.platz-a.platz)[0]:null;
    const name=x=>x.meins?'<b>Du</b>':esc(x.name);
    const drei=z.slice(0,3),podest=[drei[1],drei[0],drei[2]].filter(Boolean);
    return '<div class="p696sp-podest2">'+podest.map(x=>{const f=x===drei[0]?'gold':x===drei[1]?'silber':'bronze';
      return '<div class="p696sp-stufe '+f+(x.meins?' ich':'')+'">'+portrait({id:x.spieler,name:x.name},f+' gross')+'<span class="p696sp-pname">'+name(x)+'</span><div class="p696sp-sockel"><b>'+esc(x.platz)+'</b><span>'+goldTxt(x.gold)+'</span></div></div>';}).join('')+'</div>'+
      (z.length>3?'<ol class="p696sp-liste2">'+z.slice(3).map(x=>'<li class="'+(x.meins?'ich':'')+'"><b class="p696sp-pos2">'+esc(x.platz)+'</b>'+portrait({id:x.spieler,name:x.name})+'<span>'+(x.meins?'<b>Du</b>'+(vor?' · noch '+goldTxt(vor.gold-x.gold+1)+' bis Platz '+esc(vor.platz):''):esc(x.name))+'</span><b>'+goldTxt(x.gold)+'</b></li>').join('')+'</ol>':'');
  }
  function tabelleHtml(d,s){
    const z=s.tabelle?.zeilen||[];
    const tab=s.tabTab||'gold',wo=s.woche,du=s.duell;
    const reiter='<div class="p696sp-seg3" role="tablist" aria-label="Tabelle">'+[['gold','Gold'],['woche','Woche'],['duell','Duell']].map(([k,t])=>
      '<button type="button" role="tab" class="'+(tab===k?'an':'')+'" aria-selected="'+(tab===k)+'" data-spiel="tabtab" data-tab="'+k+'">'+t+'</button>').join('')+'</div>';
    let inhalt='';
    if(tab==='gold'){
      if(!z.length)inhalt='<div class="p696sp-k"><p>Noch steht niemand in der Tabelle.</p></div>';
      else{
        inhalt=goldListe(z)+
          (wo?wochenKarten(wo):'')+duellKarte(du)+
          '<p class="p696sp-leise klein">Gold aus Packs, Schätzen, Squad, Wochenwertung und Duell. Bei Gleichstand stehen mehr Laufkilometer vorn.</p>';
      }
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
    return '<div class="p696sp p696sp-seite" data-spiel-tabelle>'+kopf('','Tabelle',ichKnopf)+reiter+hinweis+inhalt+'</div>';
  }

  // Mit Vertrauen vorab (498) ist Melden die Kontrolle der Runde: bei jedem Eintrag anderer als richtiger Knopf (R1, Punkt 1). Wer gemeldet hat, sieht nur die Spielleitung.
  const fahne='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/></svg>';
  const meldbar=(s,x)=>!x.meins&&x.status!=='gestrichen'&&!!s.teilnahme;
  const meldeKnopf=(s,x,id)=>!meldbar(s,x)?'':x.gemeldet?'<span class="p696sp-gemeldet">'+fahne+'Gemeldet</span>':
    '<button type="button" class="p696sp-melden" data-spiel="melden" data-id="'+esc(id)+'" aria-label="Eintrag von '+esc(x.name)+' melden">'+fahne+'Melden</button>';
  // 04 Verlauf mit Daumen. Jedes Ereignis genau einmal. Nie eine Route, nie wer gemeldet hat.
  function spielVerlaufHtml(d,s){
    const f=s.filter||'alle',alle=s.spielverlauf?.eintraege||[];
    // „Meine“ filtert auf dem Gerät. Eigene Einträge in Prüfung sind immer dabei, auch wenn der Verlauf so weit nicht zurückreicht.
    const v=f!=='meine'?alle:[...alle.filter(x=>x.meins),...meineOffenen(s).filter(e=>!alle.some(x=>x.einheit===e.id)).map(e=>({...e,typ:'einheit',einheit:e.id,id:'e:'+e.id}))].sort((a,b)=>new Date(b.am)-new Date(a.am));
    const daumen=x=>s.teilnahme&&x.typ!=='duell'?'<button type="button" class="p696sp-daumen" data-spiel="daumen" data-eintrag="'+esc(x.id)+'" aria-pressed="'+(x.mein_daumen?'true':'false')+'" aria-label="Daumen hoch, '+esc(x.daumen)+'">'+daumenSvg+'<span>'+esc(x.daumen||'')+'</span></button>':'';
    const kopfz=(links,x)=>'<div class="p696sp-zeile zwischen"><b>'+links+'</b><span class="p696sp-leise klein">'+esc(vorTxt(x.am))+'</span></div>';
    // Kommentare zum Lauf hängen an der Einheit (0.99.680). Fotos kommen über „Beitrag teilen“ und die Aufgaben, die Laufbilder der alten Laufpost gibt es hier nicht mehr (0.99.732).
    const geteilt=new Map((d.sichtbar||[]).map(r=>[r.id,r]));
    const team=x=>{const r=x.lauf&&geteilt.get(x.lauf);if(!r)return '';
      return '<div class="p696sp-kommentare">'+(r.kommentare||[]).map(k=>'<p><b>'+esc(k.name)+'</b> '+esc(k.text)+(d.admin?' <button type="button" class="p696sp-link klein" data-go="moderieren/'+esc(k.id)+'">Entfernen</button>':'')+'</p>').join('')+
        (s.teilnahme?'<div class="p696sp-kommentarzeile"><input name="text'+esc(r.id)+'" maxlength="450" autocomplete="off" aria-label="Kommentar zu diesem Lauf" placeholder="Kommentar schreiben"><button type="button" class="p696sp-knopf" data-go="kommentar/'+esc(r.id)+'">Senden</button></div>':'')+'</div>';};
    const melde=x=>meldeKnopf(s,x,x.einheit),verfallen=x=>x?.verfallen?'<span class="p696sp-marke" data-verfallen>Verfallen</span>':'';  // nur bei eigenen Packs (524)
    const karte=x=>{
      if(x.typ==='einheit'){
        const karte=x.meins&&x.laufkarte_einsatz,aktiv=karte&&new Date(karte.aktiviert);
        const wirkung=x.status==='gestrichen'?'Lauf gestrichen':x.pack_grund==='elfmeter'?'verschossen':
          karte?.sonder==='joker'?'doppeltes Packgold':'zwei Packs';
        const kartenInfo=karte&&SONDER[karte.sonder]&&Number.isFinite(aktiv.getTime())?
          '<p class="p696sp-leise klein">'+esc(SONDER[karte.sonder][0])+' · '+wirkung+'<br>Aktiviert am '+
          esc(aktiv.toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'}))+' Uhr</p>':'';
        const was=x.art==='sport'?'<b class="p696sp-heim">'+esc(x.minuten)+' Min.</b> <span>'+esc(SPORT[x.sport]||x.sport)+'</span>':'<b class="p696sp-heim">'+km(x.meter)+' km</b> <span>in '+dauer(x.sekunden)+(x.laufband?' · Laufband':'')+'</span>';
        return '<li class="p696sp-k p696sp-ev einheit'+(x.status==='gestrichen'?' weg':'')+'"><div class="p696sp-evhaupt">'+kopfz(esc(x.name),x)+'<div class="p696sp-evwert">'+was+'</div>'+kartenInfo+
          '<div class="p696sp-marken">'+(x.pack?'<span class="p696sp-pmarke" style="--garn:'+GARN[x.pack.stufe]+'">'+esc(STUFE[x.pack.stufe].toUpperCase())+'-PACK</span>':'')+verfallen(x.pack)+marke(x)+'</div>'+
          (x.status==='gestrichen'&&x.grund?'<p class="p696sp-grund">Grund: '+esc(x.grund)+'</p>':'')+
          '<div class="p696sp-zeile zwischen unten"><span class="p696sp-leise klein">'+(x.art==='lauf'&&x.meter&&x.sekunden?'Schnitt '+schnitt(x.meter,x.sekunden)+' pro km':'')+'</span><span class="p696sp-zeile">'+melde(x)+daumen(x)+'</span></div>'+team(x)+'</div>'+
          (x.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(x.einheit)+'">Nach&shy;weis</button>':'')+'</li>';
      }
      if(x.typ==='schatz')return '<li class="p696sp-k p696sp-ev schatz">'+MUENZE+'<div><p class="p696sp-lbl orange">Schatz gefunden</p><b class="p696sp-heim goldfarbe">'+goldTxt(x.gold)+' Gold</b><span class="p696sp-leise klein">'+esc(x.name)+', aus einem '+esc(STUFE[x.stufe])+'-Pack · '+esc(vorTxt(x.am))+'</span></div>'+daumen(x)+'</li>';
      if(x.typ==='bonus'){
        const titel=x.quelle==='mauer'?'Schallmauer geknackt':x.quelle==='lager'?'Trainingslager':x.quelle==='gemeinsam'?'Gemeinsam gelaufen':x.quelle==='doppelpass'?'Doppelpass':x.quelle==='aufgabe'?'Foto-Aufgabe':x.quelle==='wochenziel'?'Wochenziel geschafft':x.quelle==='stempel'?'Stempelkarte':'Bonus-Pack';
        return '<li class="p696sp-k p696sp-ev bonus">'+kopfz(esc(titel),x)+'<p class="p696sp-evtext">'+esc(x.name)+' · '+esc(x.text||'')+'</p>'+
          '<div class="p696sp-zeile zwischen unten"><span class="p696sp-pmarke" style="--garn:'+GARN[x.stufe]+'">'+esc(STUFE[x.stufe].toUpperCase())+'-PACK</span>'+verfallen(x)+'<span class="p696sp-zeile">'+
          (x.foto?'<button type="button" class="p696sp-knopf" data-spiel="foto" data-ref="'+esc(x.foto)+'" data-titel="'+esc(x.name+' · '+(x.text||''))+'">Foto</button>':'')+daumen(x)+'</span></div></li>';
      }
      if(x.typ==='duell'){
        const o=x.ergebnis,zu=x.woche&&heute()>new Date(new Date(x.woche+'T12:00:00').getTime()+6*864e5).toISOString().slice(0,10),m=duellSicht(x);
        return '<li class="p696sp-k p696sp-ev duell">'+kopfz(zu?'Duell entschieden':'Duell läuft',x)+'<div class="p696sp-duellzeile"><span>'+esc(x.a||'ausgetreten')+'</span><b class="p696sp-heim">'+kmKurz(x.a_meter)+' : '+kmKurz(x.b_meter)+'</b><span>'+esc(x.b||'ausgetreten')+'</span></div>'+
          '<p class="p696sp-leise klein mitte">Kilometer'+(x.art==='gefordert'?' · gefordert':'')+(zu?(o==='a'||o==='b'?' · '+esc((o==='a'?x.a:x.b)||'')+' gewinnt':o==='gleich'?' · Gleichstand':o==='entfallen'?' · entfallen':''):'')+(zu&&x.meins&&m?' · für dich '+goldTxt(m.gold)+' Gold':'')+'</p></li>';
      }
      if(x.typ==='angriff'&&EX)return EX.verlaufKarte(x,kopfz);
      if(x.typ==='pause')return '<li class="p696sp-k p696sp-ev klein"><b>'+esc(x.name)+'</b> pausiert seit '+esc(tagName(x.ab))+(x.bis&&x.bis<String(d.ende).slice(0,10)?', wieder fit ab '+esc(tagName(new Date(new Date(x.bis+'T12:00:00').getTime()+864e5).toISOString().slice(0,10))):'')+'</li>';
      return '<li class="p696sp-k p696sp-ev klein">'+kopfz('Spielleitung',x)+'<p class="p696sp-evtext">'+esc(x.text)+(x.name?' · '+esc(x.name):'')+'</p>'+(x.grund?'<p class="p696sp-grund">'+esc(x.grund)+'</p>':'')+'</li>';
    };
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf>'+kopf('','Verlauf',ichKnopf)+
      '<div class="p696sp-chips2" role="group" aria-label="Filter">'+[['alle','Alle'],['meine','Meine'],['laeufe','Läufe'],...(EX?[['karten','Karten']]:[]),['schaetze','Schätze']].map(([k,t])=>'<button type="button" class="'+(f===k?'an':'')+'" aria-pressed="'+(f===k)+'" data-spiel="filter" data-filter="'+k+'">'+t+'</button>').join('')+'</div>'+
      (v.length?'<ul class="p696sp-evliste">'+v.map(karte).join('')+'</ul>':'<div class="p696sp-k"><p>'+(f==='meine'?'Von dir steht hier noch nichts.':'Noch nichts in dieser Runde.')+'</p></div>')+
      (s.teilnahme?zeilenKnopf('teamfeed','Beitrag teilen','Ein Foto oder ein paar Worte für die Runde'):'')+
      '<p class="p696sp-leise klein mitte">Die gelaufene Route zeigt der Verlauf nie.</p></div>';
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
    const zeichne=posts=>{
      beobachter?.disconnect();
      liste.innerHTML=!posts.length?'':'<p class="p696sp-klein">ZULETZT GETEILT</p>'+posts.map(x=>'<article data-post="'+esc(x.id)+'"'+(x.meins?'':' data-neu')+'><div class="p696sp-reihe"><b>'+(x.meins?'Du':esc(x.name))+'</b><small>'+esc(wann(x.am))+'</small></div>'+
        (x.inhalt?'<p>'+esc(x.inhalt)+'</p>':'')+(typeof x.bild==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.bild)?'<img class="p696sp-bild" loading="lazy" alt="Foto von '+(x.meins?'dir':esc(x.name))+'" src="'+x.bild+'">':'')+
        (x.meins?'<button type="button" class="p696sp-neben" data-loeschen="'+esc(x.id)+'">Löschen</button>':'')+'</article>').join('');
      if(typeof IntersectionObserver!=='undefined'&&window.svFeedSeen){
        beobachter=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting&&!document.hidden){beobachter.unobserve(x.target);window.svFeedSeen(uid,null,d.id,x.target.dataset.post);}}),{root:sub,threshold:.5});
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
      '<div data-teil="sport" hidden><label>Sportart<select name="sport">'+(w.sportarten||Object.keys(SPORT)).map(k=>'<option value="'+esc(k)+'">'+esc(SPORT[k]||k)+'</option>').join('')+'</select></label><label>Minuten<input name="minuten" type="number" inputmode="numeric"></label></div>'+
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
    const v=s.verlauf||{},ab=Number(s.werte?.einheit_meter)||3000,eintraege=(v.eintraege||[]).filter(e=>e.art!=='lauf'||Number(e.meter)>=ab),  // kurze Läufe zählen nur für die Kilometer (512)
      eingriffe=v.eingriffe||[];
    const ein=eintraege.map(e=>'<li class="p696sp-k p696sp-ev einheit'+(e.status==='gestrichen'?' weg':'')+'"><div class="p696sp-evhaupt"><div class="p696sp-zeile zwischen"><b>'+esc(e.name)+'</b><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      '<div class="p696sp-evwert">'+zeile(e)+'</div><div class="p696sp-marken">'+marke(e)+'</div>'+
      (e.status==='gestrichen'&&e.grund?'<p class="p696sp-grund">Grund: '+esc(e.grund)+'</p>':'')+
      '<div class="p696sp-zeile unten">'+meldeKnopf(s,e,e.id)+'</div>'+'</div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nach&shy;weis</button>':'')+'</li>').join('');
    const eingr=eingriffe.slice(0,20).map(x=>'<li class="p696sp-k p696sp-ev klein"><div class="p696sp-zeile zwischen"><b>Spielleitung</b><span class="p696sp-leise klein">'+esc(wann(x.am))+'</span></div><p class="p696sp-evtext">'+esc(x.text)+(x.name?' · '+esc(x.name):'')+'</p>'+(x.grund?'<p class="p696sp-grund">'+esc(x.grund)+'</p>':'')+'</li>').join('');
    return '<div class="p696sp p696sp-seite" data-spiel-verlauf>'+kopf('','Verlauf',ichKnopf)+
      (ein||eingr?'<ul class="p696sp-evliste">'+ein+eingr+'</ul>':'<div class="p696sp-k"><p>Noch keine Einheit in dieser Runde.</p></div>')+
      '<p class="p696sp-leise klein mitte">Die gelaufene Route zeigt der Verlauf nie.</p></div>';
  }
  function leitungHtml(d,s){
    const l=s.leitung||{},z=l.zahlen||{},liste=l.pruefen||[];
    const karte=e=>'<li class="p696sp-k p696sp-pruef'+((e.meldungen||[]).length?' gemeldet':'')+'"><div class="p696sp-pruefkopf"><div><b>'+esc(e.name)+'</b> · '+zeile(e)+'<br><span class="p696sp-leise klein">'+esc(wann(e.am))+'</span></div>'+
      (e.bild?'<button type="button" class="p696sp-beleg" data-spiel="nachweis" data-id="'+esc(e.id)+'">Nach&shy;weis</button>':'')+'</div>'+
      ((e.pflicht||[]).length?'<p class="p696sp-pflicht"><b>Pflichtprüfung</b> '+e.pflicht.map(esc).join(' · ')+'</p>':'')+
      ((e.markiert||[]).length?'<p class="p696sp-grund">'+e.markiert.map(esc).join(' · ')+'</p>':'')+
      (e.ausgelesen&&e.eingetragen&&e.art==='lauf'&&e.ausgelesen.lesbar?'<p class="p696sp-leise klein">Ausgelesen: '+km(e.ausgelesen.meter)+' km in '+dauer(e.ausgelesen.sekunden)+(e.ausgelesen.datum?' am '+esc(e.ausgelesen.datum):'')+
        ' · Eingetragen: '+km(e.eingetragen.meter)+' km in '+dauer(e.eingetragen.sekunden)+'</p>':'')+
      (e.meldungen||[]).map(m=>'<p class="p696sp-grund">Gemeldet von '+esc(m.von)+': '+esc((MELDEN.find(x=>x[0]===m.grund)||[0,m.grund])[1])+(m.text?' · „'+esc(m.text)+'“':'')+'</p>').join('')+
      '<div class="p696sp-zwei"><button type="button" class="p696sp-knopf an" data-spiel="passt" data-id="'+esc(e.id)+'">Passt</button><button type="button" class="p696sp-knopf streichen" data-spiel="streichen" data-id="'+esc(e.id)+'">Streichen</button></div></li>';
    return '<div class="p696sp p696sp-seite" data-spiel-leitung>'+kopf('Nur für die Spielleitung sichtbar','Spielleitung',zurueck('team'))+
      '<div class="p696sp-drei3"><div class="p696sp-k"><b class="p696sp-heim">'+(z.angemeldet??0)+'</b><span>angemeldet</span></div><div class="p696sp-k"><b class="p696sp-heim">'+(z.heute_aktiv??0)+'</b><span>heute aktiv</span></div><div class="p696sp-k'+(z.zu_pruefen?' warm':'')+'"><b class="p696sp-heim">'+(z.zu_pruefen??0)+'</b><span>zu prüfen</span></div></div>'+
      '<p class="p696sp-lbl">Zu prüfen</p>'+(liste.length?'<ul class="p696sp-evliste">'+liste.map(karte).join('')+'</ul><p class="p696sp-leise klein">Läufe ab Gold-Pack und Zeiten unter den ersten drei einer Bestenliste stehen immer hier. Sie zählen schon, „Passt“ nimmt sie aus der Liste. Streichen rechnet Pack, Gold und Squad-Gold komplett zurück.</p>'+
        (Number(z.zu_pruefen)>liste.length?'<p class="p696sp-leise klein">Gezeigt werden '+liste.length+' von '+esc(z.zu_pruefen)+'. Der Rest rückt nach.</p>':''):'<div class="p696sp-k"><p>Gerade ist nichts zu prüfen.</p></div>')+
      '<p class="p696sp-lbl">Werte</p><div class="p696sp-k p696sp-zeile zwischen"><div><b>Werte der Runde</b><span class="p696sp-leise klein">Anderer Sport ab '+esc(l.werte?.sport_min??s.werte?.sport_min??30)+' Minuten, Tagespack, Schatz, Pack-Limits</span></div><button type="button" class="p696sp-knopf" data-spiel="werte">Ändern</button></div>'+
      '<p class="p696sp-lbl">Diese Woche</p>'+aufgabeLeitHtml(s)+
      '<p class="p696sp-lbl">Runde pflegen</p><div class="p696sp-k p696sp-zeile zwischen"><div><b>Spielerfotos hochladen</b><span class="p696sp-leise klein">Fotos des Vereins für die Spielerkarten</span></div><button type="button" class="p696sp-knopf" data-spiel="spielerfotos">Öffnen</button></div>'+
      '<div class="p696sp-k p696sp-zeile zwischen"><div><b>Einheit nachtragen</b><span class="p696sp-leise klein">nur bei App-Ausfall</span></div><button type="button" class="p696sp-knopf" data-spiel="nachtragen">Öffnen</button></div></div>';
  }
  function aufgabeLeitHtml(s){
    const au=s.aufgabe;if(!au)return '';
    const f=(au.fotos||[]);
    return '<div class="p696sp-k" data-aufgabe-leit><div class="p696sp-zeile zwischen"><div><b>'+(au.aufgabe?'Foto-Aufgabe: '+esc(au.aufgabe.titel):'Diese Woche noch keine Foto-Aufgabe')+'</b><span class="p696sp-leise klein">'+
      (au.naechste?'Nächste Woche: '+esc(au.naechste.titel):'Für nächste Woche noch nichts festgelegt')+'</span></div><button type="button" class="p696sp-knopf" data-spiel="aufgabe-setzen">Festlegen</button></div>'+
      (f.length?'<ul class="p696sp-liste">'+f.map(x=>'<li class="'+(x.gestrichen?'weg':'')+'"><span>'+esc(x.name)+' · '+esc(wann(x.am))+(x.gestrichen?' · gestrichen':'')+'</span>'+
        (x.gestrichen?'':'<button type="button" class="p696sp-knopf" data-spiel="foto" data-ref="'+esc(x.ref)+'" data-titel="'+esc(x.name)+'">Ansehen</button>')+'</li>').join('')+'</ul>':'')+'</div>';
  }
  // 28 Eintrag gestrichen: einmal zeigen, bis „Verstanden“
  const gesehenKey=(d,id)=>'p696sp-gestrichen:'+(P696Tracker.owner?.()||'')+':'+id;
  function gestrichenHtml(d,s){
    const e=(s.meine||[]).find(x=>x.status==='gestrichen'&&!localStorage.getItem(gesehenKey(d,x.id)));
    if(!e)return '';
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

  function laufkartenHand(hand,an,angriffe){
    const aktiv=hand.find(x=>x.aktiviert);
    const liste=aktiv?[aktiv,...hand.filter(x=>x!==aktiv)]:hand;
    return '<div class="rc-hand"><ul tabindex="0" aria-label="Meine Sonderkarten" class="p696sp-handliste">'+liste.map((x,index)=>{
      const [titel,text]=SONDER[x.sonder]||[x.sonder,''];
      const button=an&&!aktiv&&x.id&&x.spielbar===true&&['joker','doppelpack','elfmeter','doppelpass'].includes(x.sonder);
      return '<li data-face="'+esc(x.sonder)+'"><small>696 / RUN CLUB · '+String(index+1).padStart(2,'0')+'</small>'+itemPatch(x.sonder)+
        '<b>'+esc(titel)+'</b><span class="p696sp-leise klein">'+esc(text)+'</span>'+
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
  function kartenHtml(d,s){
    const sp=s.spiel||{},hand=Array.isArray(sp.hand)?sp.hand:[];
    const art=k=>ANGRIFF.has(k)?'angriff':k==='schienbeinschoner'?'schutz':'karte';
    const artTxt={angriff:'Angriff',schutz:'Schutz',karte:'Bonus'};
    const symbol=itemPatch;
    const zeig=hand.slice(-3);
    const fach=zeig.length?'<div class="p696sp-fach n'+zeig.length+'">'+zeig.map((x,i)=>'<div class="p696sp-sonder '+art(x.sonder)+' '+patchTon(x.sonder)+(i===zeig.length-1?' vorn':'')+'"><span class="p696sp-lbl">'+artTxt[art(x.sonder)]+'</span>'+symbol(x.sonder)+'<b>'+esc((SONDER[x.sonder]||[x.sonder])[0]).replace(/(Schienbein|Blut|Video|Doppel|Joker|Konter|Abseits)(?=[a-zäöü]{4})/g,'$1&shy;')+'</b></div>').join('')+'</div>':'';
    const oben=zeig[zeig.length-1];
    const handTxt=hand.length&&typeof sp.laufkarten_an==='boolean'?laufkartenHand(hand,sp.laufkarten_an,sp.angriffe_an):hand.length?'<div class="p696sp-k"><b>'+esc((SONDER[oben.sonder]||[oben.sonder])[0])+'</b><span class="p696sp-leise">'+esc((SONDER[oben.sonder]||[0,''])[1])+'</span>'+
      '<p class="p696sp-leise klein">Ausspielen geht noch nicht. Bis dahin sammelst du deine Karten.</p></div>'+
      (hand.length>1?'<ul class="p696sp-handliste">'+hand.map(x=>'<li>'+itemPatch(x.sonder)+'<b>'+esc((SONDER[x.sonder]||[x.sonder])[0])+'</b><span class="p696sp-leise klein">'+esc((SONDER[x.sonder]||[0,''])[1])+'</span></li>').join('')+'</ul>':''):
      '<div class="p696sp-k"><b>Noch keine Sonderkarte</b><span class="p696sp-leise">Sonderkarten stecken in Packs. Welche wie oft kommt, steht unter „Alle Karten und Chancen“.</span></div>';
    const st=sp.stempel||{},schritte=st.schritte||{},n=st.n||0;
    const stempel=Array.from({length:16},(_,i)=>{const k=schritte[String(i+1)];const voll=i<n;
      return '<span aria-label="'+(i+1)+(voll?' erledigt':' offen')+(k?', '+esc(STUFE[k])+'-Pack':'')+'" class="p696sp-st'+(voll?' voll':'')+(k?' bonus '+esc(k):'')+'"'+(k&&!voll?' style="--garn:'+GARN[k]+'"':'')+'>'+(voll?'✓':k?'':String(i+1))+'</span>';}).join('');
    const naechster=Object.keys(schritte).map(Number).sort((a,b)=>a-b).find(x=>x>n),letzter=Object.keys(schritte).map(Number).sort((a,b)=>b-a)[0];
    const mauern=(liste,best)=>(liste||[]).map(m=>'<li class="'+(m.geknackt?'ok':'')+'" aria-label="'+mauerTxt(m.zeit)+(m.geknackt?' geknackt':best?', noch '+dauer(best-m.zeit+1):', offen')+'"><b aria-hidden="true">'+mauerTxt(m.zeit)+'</b><span aria-hidden="true">'+(m.geknackt?'✓':best?'NOCH '+dauer(best-m.zeit+1):'OFFEN')+'</span></li>').join('');
    const mauerBlock=(titel,liste,best,strecke)=>!(liste||[]).length?'':'<div class="p696sp-mauerblock" data-mauern="'+strecke+'"><div class="p696sp-zeile zwischen p696sp-zeitenkopf"><b class="p696sp-heim mittel">'+titel+'</b><span class="p696sp-leise klein">'+(best?'Bestzeit '+dauer(best):'noch keine Zeit')+'</span></div><ul class="p696sp-mauern2">'+mauern(liste,best)+'</ul></div>';
    return '<div class="p696sp p696sp-seite" data-spiel-karten>'+kopf('','Deine Karten',ichKnopf,hand.length===1?'1 Karte gesammelt':hand.length+' Karten gesammelt')+(EX?EX.startZeilen(sp):'')+fach+handTxt+
      '<div class="p696sp-stempelkarte"><div class="p696sp-zeile zwischen p696sp-sammelkopf"><b class="p696sp-heim mittel">Stempelkarte</b><span class="p696sp-leise klein">'+esc(n)+' von 16 Einheiten</span></div><div class="p696sp-stempel2" role="group" aria-label="16 Trainingsstempel">'+stempel+'</div>'+
        '<p class="p696sp-goldtext">'+(naechster?'Noch '+(naechster-n)+(naechster-n===1?' Einheit':' Einheiten')+' bis zum '+esc(STUFE[schritte[naechster]])+'-Pack.'+(letzter&&letzter!==naechster?' Am Ende wartet ein '+esc(STUFE[schritte[letzter]])+'-Pack.':''):'Stempelkarte voll.')+'</p></div>'+
      '<div class="p696sp-k">'+mauerBlock('Schallmauern 5 km',sp.mauern?.liste,sp.mauern?.best,5)+mauerBlock('Schallmauern 10 km',sp.mauern?.zehn,sp.mauern?.best_zehn,10)+
        '<p class="p696sp-leise klein">Jede Schallmauer bringt einmal ein Gold-Pack. Laufband zählt hier nicht.</p></div>'+
      zeilenKnopf('regeln','Alle Karten und Chancen','Welche Karte wie oft im Pack steckt',' data-teil="sonder"')+'</div>';
  }

  // Reiter der Hülle: vor der Anmeldung und vor dem Start ohne Leiste (11, 30), danach Start, Verlauf, Squad, Tabelle, Karten (01).
  function reiter(d){
    const s=states.get(d),sp=s?.spiel,erlaubt=['team'];
    if(s?.spielleitung||d?.admin)erlaubt.push('admin');
    // Ohne Spielstand (Netz) bleibt Aufzeichnen für Mitglieder erreichbar
    if(s&&!s.anmeldung&&!sp?.teilnahme&&s.teilnahme){if(s.offen||laufZurueck(d))erlaubt.push('lauf');erlaubt.push('profil','puls');return {nav:[],erlaubt};}
    if(!s&&laufZurueck(d))erlaubt.push('lauf');
    if(!s||s.anmeldung||!sp?.teilnahme)return {nav:[],erlaubt};
    erlaubt.push('profil','karten');
    if(sp.vor_start)return {nav:[],erlaubt};
    erlaubt.push('puls','squad','tabelle','lauf');
    return {nav:[['team','Start'],['puls','Verlauf'],['squad','Squad'],['tabelle','Tabelle'],['karten','Karten']].map(([k,t])=>[k,t,ikon(k)]),erlaubt};
  }
  // Kopf für Seiten, deren Inhalt ui.js baut (Aufzeichnen, Profil, Verwaltung der Runde)
  const zurueck=ziel=>'<button type="button" class="p696sp-zurueck" data-go="tab/'+esc(ziel||'team')+'">Zurück</button>';
  function kopfSeite(tab,von){
    if(tab==='lauf')return kopf('696 Run Club','Lauf aufzeichnen',zurueck('team'));
    if(tab==='profil')return kopf('696 Run Club','Dein Bereich',zurueck(von&&von!=='profil'?von:'team'),'Profil, Regeln, Krank melden und deine Daten');
    return '';
  }
  let extraJetzt=null;
  function seite(tab,d,extra){
    const s=states.get(d);extraJetzt=extra||null;
    if(!s)return '<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Einen Moment')+laufZurueck(d)+'<div class="p696sp-k"><p>Die Runde lädt gerade nicht. Versuch es gleich noch einmal.</p></div></div>';
    if(tab==='admin'&&s.spielleitung&&s.leitung)return leitungHtml(d,s);
    if(s.anmeldung)return anmeldungHtml(d,s.anmeldung,s)||'<div class="p696sp p696sp-seite">'+kopf('696 Run Club','Du bist dabei')+'</div>';
    if(tab==='admin')return s.spielleitung&&s.leitung?leitungHtml(d,s):'<div class="p696sp p696sp-seite">'+kopf('','Runde verwalten',zurueck('team'))+'</div>';
    if(tab==='puls')return Array.isArray(s.spielverlauf?.eintraege)?spielVerlaufHtml(d,s):verlaufHtml(d,s);
    if(tab==='squad')return squadHtml(d,s)||'<div class="p696sp p696sp-seite">'+kopf('','Dein Squad')+'<div class="p696sp-k"><p>Dein Squad gibt es ab dem Start der Runde.</p></div></div>';
    if(tab==='tabelle')return tabelleHtml(d,s);
    if(tab==='karten')return kartenHtml(d,s);
    // Lädt der Spielstand nicht, bleibt Eintragen trotzdem möglich (der Stand der Einheiten kommt getrennt)
    return startHtml(d,s)||'<div class="p696sp p696sp-seite" data-spiel-start>'+kopf('696 Run Club','Dein Start',ichKnopf)+
      '<button type="button" hidden data-go="tab/lauf" data-lauf-weg></button>'+gestrichenHtml(d,s)+leitHinweis(s)+
      (s.teilnahme&&laufZurueck(d)||(s.teilnahme&&s.offen?'<button type="button" class="p696sp-gross-knopf" data-spiel="eintragen">'+ikon('plus',3)+'Einheit eintragen</button>':''))+
      '<div class="p696sp-k"><p>Gold, Packs und Tabelle laden gerade nicht. Versuch es gleich noch einmal.</p></div>'+
      zeilenKnopf('tab/puls','Verlauf ansehen','')+'</div>';
  }
  // Alte Einbindung in die Hülle der Laufchallenge: in Spielrunden nicht mehr benutzt (ui.js nimmt seite und reiter).
  function html(){return '';}
  function bind(dlg,d,refresh,msg,zeichnen){
    // Doppeltipp: Der zweite Tipp nach dem Schließen eines Blatts trifft sonst die Leiste darunter (Blätter stehen unten am Rand)
    if(!dlg.__zuSchutz){dlg.__zuSchutz=true;
      dlg.addEventListener('click',e=>{
        if(e.target.closest('dialog.p696-sheet,dialog.p696sp-packblatt')){letzterTipp=e.target.closest('button')?.getBoundingClientRect()||null;return;}
        const r=letzterTipp;
        if(r&&Date.now()-blattZu<450&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8){e.stopPropagation();e.preventDefault();}
      },true);}
    const s=states.get(d);if(!s)return;
    const panel=dlg.querySelector('.p696sp-laufpanel:not(.ziel)');
    if(panel&&!panel.querySelector('.rc-run-hand')&&s.spiel?.laufkarten_an&&Array.isArray(s.spiel.hand)){
      const cards=s.spiel.hand.filter(x=>x.aktiviert||(['joker','doppelpack','elfmeter'].includes(x.sonder)&&x.spielbar===true&&x.id));
      if(cards.length){
        const open=cards.find(x=>x.aktiviert);
        const box=document.createElement('details');
        box.className='rc-run-hand';
        box.innerHTML='<summary>'+(open?'Aktiv · '+esc(SONDER[open.sonder]?.[0]||open.sonder):'Laufkarten · '+cards.length)+'</summary>'+laufkartenHand(cards,true,false);
        panel.append(box);
      }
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
    if(unterwegs&&!unterwegs.dataset.an&&window.svGeradeHier){unterwegs.dataset.an='1';window.svGeradeHier(unterwegs,P696Tracker.owner?.(),'laufaktiv',d.id);}
    const mitt=dlg.querySelector('[data-spiel="mitteilungen"]');
    if(mitt&&!(Date.now()-MITT.get(mittKey(d))?.am<15000))void mittLaden(dlg,d);
    const finde=id=>[...(s.spielverlauf?.eintraege||[]).filter(x=>x.typ==='einheit').map(x=>({...x,id:x.einheit})),...(s.verlauf?.eintraege||[]),...(s.leitung?.pruefen||[]),...(s.meine||[])].find(e=>e.id===id);
    dlg.querySelectorAll('[data-spiel]').forEach(b=>b.onclick=async()=>{
      const art=b.dataset.spiel,e=finde(b.dataset.id);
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
          blatt(dlg,name+' aktivieren?', '<p>'+esc(info)+'</p><p class="p696sp-leise">'+(karte.sonder==='doppelpass'?'Aktiviere ihn vor dem Start. Läufst du allein, bleibt er aktiv. Den Mitläufer wählst du nach dem Lauf unter „Mit anderen gelaufen?“.':'Für deinen nächsten Lauf mit Pack. Am Tages- oder Wochenlimit bleibt die Karte aktiv.')+(karte.sonder==='doppelpass'?' Zurücknehmen geht nicht.':' Du kannst sie nicht zurücknehmen.')+'</p>',
            async(_,sub)=>{
              if(uid!==P696Tracker.owner()||!sub.isConnected)throw Error('Bitte öffne deine Karten neu.');
              const r=await api2(d,'laufkarte_aktivieren',{id:karte.id});
              if(uid!==P696Tracker.owner()||!sub.isConnected)return false;
              if(!r?.aktiviert)throw Error('Aktivierung unbestätigt. Schließe die Ansicht zum Aktualisieren.');
              msg(name+' ist aktiv.');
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
        else if(art==='fotofreigabe')await fotoFreigabe(d,b,s,zeichnen||refresh,msg);
        else if(art==='werte'){b.disabled=true;await werte(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='verstanden'){localStorage.setItem(gesehenKey(d,b.dataset.id),'1');b.closest('[data-spiel-gestrichen]')?.remove();}
        else if(art==='zu-duell'){(wahl[d.id]||(wahl[d.id]={})).tab='duell';s.tabTab='duell';dlg.querySelector('[data-go="tab/tabelle"]')?.click();}
        else if(art==='teamfeed')teamfeed(dlg,d,msg);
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
        else if(art==='aufgabe-setzen')aufgabeSetzen(dlg,d,refresh,msg);
        else if(art==='gemeinsam'){b.disabled=true;await gemeinsamBlatt(dlg,d,refresh,msg);b.disabled=false;}
        else if(art==='foto'){b.disabled=true;await fotoBlatt(dlg,d,b.dataset.ref,b.dataset.titel,refresh,msg);b.disabled=false;}
        else if(art==='tabtab'){(wahl[d.id]||(wahl[d.id]={})).tab=b.dataset.tab;s.tabTab=b.dataset.tab;const sec=b.closest('[data-spiel-tabelle]');
          if(sec){sec.outerHTML=tabelleHtml(d,s);bind(dlg,d,refresh,msg,zeichnen);dlg.querySelector('[data-spiel-tabelle] [data-tab="'+b.dataset.tab+'"]')?.focus();}}
        else if(art==='startpack'){const pk=(s.spiel?.packs_offen||[]).find(x=>x.quelle==='start');if(pk)packOeffnen(dlg,d,pk,refresh,msg);}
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
          b.disabled=true;const an=b.getAttribute('aria-pressed')!=='true';
          const r=await api2(d,'daumen',{eintrag:b.dataset.eintrag,an});
          b.setAttribute('aria-pressed',r.mein_daumen?'true':'false');b.querySelector('span').textContent=r.daumen||'';b.setAttribute('aria-label','Daumen hoch, '+(r.daumen||0));
          const x=(s.spielverlauf?.eintraege||[]).find(y=>y.id===b.dataset.eintrag);if(x){x.daumen=r.daumen;x.mein_daumen=r.mein_daumen;}
          b.disabled=false;
        }
      }catch(err){b.disabled=false;msg(err.message);}
      finally{clearTimeout(warte);b.removeAttribute('aria-busy');}
    });
    vorstartHalten(dlg,d,refresh,msg,zeichnen);
    EX?.meldungen(dlg,d,s,refresh);
  }
  // ===== Spielerfotos (520) =====
  // Die Liste vom Server sagt, wessen Foto die Runde sehen darf. Geladen wird jedes Foto nur einmal, danach liegt es im Gerät (eigener Speicher,
  // je Konto und Runde). Was nicht mehr auf der Liste steht (Haken zurückgenommen, Austritt), fliegt beim nächsten Laden aus dem Gerät.
  const FOTO={bilder:new Map(),wem:'',lauf:0},FOTO_DB='svbsc-p696-fotos',FOTO_BIS='p696sp-fotos';
  const fotoOk=x=>typeof x==='string'&&/^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(x);
  const fotoVon=id=>FOTO.bilder.get(String(id||''))||'';
  const fotoImg=src=>'<img alt="" draggable="false" src="'+esc(src)+'">';
  const kartenBild=k=>{const f=fotoVon(k.id);return '<span class="p696sp-sf'+(f?' da':'')+'" data-sf="'+esc(k.id||'')+'">'+(f?fotoImg(f):trikot(k))+'</span>';};
  const portrait=(k,klasse='')=>{const f=fotoVon(k.id);return '<i class="p696sp-sf p696sp-portrait '+klasse+(f?' da':'')+'" data-sf="'+esc(k.id||'')+'" aria-hidden="true">'+(f?fotoImg(f):esc(kuerzel(k.name)||'·'))+'</i>';};
  let fotoDb=null;
  // Hängt der Gerätespeicher (kommt am iPhone vor), wartet die Runde höchstens zwei Sekunden darauf
  const fotoSpeicher=(art,tun)=>Promise.race([new Promise((_,no)=>setTimeout(()=>no(new Error('Gerätespeicher antwortet nicht.')),2000)),(fotoDb||(fotoDb=new Promise((ok,no)=>{
      const r=indexedDB.open(FOTO_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('foto',{keyPath:'key'});
      r.onsuccess=()=>ok(r.result);r.onerror=()=>{fotoDb=null;no(r.error);};}))).then(db=>new Promise((ok,no)=>{
        const tr=db.transaction('foto',art),q=tun(tr.objectStore('foto'));tr.oncomplete=()=>ok(q?.result);tr.onabort=tr.onerror=()=>no(tr.error);}))]);
  async function fotosLaden(d){
    const uid=P696Tracker.owner(),lauf=++FOTO.lauf,wem=uid+'/'+d.id,gilt=()=>lauf===FOTO.lauf&&uid===P696Tracker.owner();
    if(FOTO.wem!==wem){FOTO.bilder.clear();FOTO.wem=wem;}
    const r=await api3(d,'liste');
    if(!Array.isArray(r?.fotos)||!gilt())return r;
    const soll=new Map(r.fotos.map(x=>[String(x.id),x.v])),da=new Map();
    try{
      const alt=await fotoSpeicher('readonly',st=>st.getAll())||[],weg=[];
      for(const x of alt){
        if(x.uid===uid&&x.c===d.id&&soll.get(x.id)===x.v&&fotoOk(x.bild))da.set(x.id,x.bild);
        else if(x.uid!==uid||x.c===d.id||!(x.bis>Date.now()))weg.push(x.key);
      }
      if(weg.length)await fotoSpeicher('readwrite',st=>{weg.forEach(k=>st.delete(k));});
    }catch(e){}  // ohne Gerätespeicher bleiben die Fotos bis zum Schließen der App
    if(!gilt())return r;
    // Schon in dieser Sitzung geladene Fotos gelten nur weiter, wenn die Fassung noch stimmt
    for(const [id,b] of FOTO.bilder)if(!da.has(id)&&soll.has(id)&&FOTO.fassung?.get(id)===soll.get(id))da.set(id,b);
    FOTO.bilder=da;FOTO.fassung=soll;
    const fehlt=[...soll.keys()].filter(id=>!da.has(id));
    if(fehlt.length)void fotosHolen(d,uid,fehlt,soll,Date.parse(r.bis)||Date.now()+864e5,gilt).catch(()=>{});
    return r;
  }
  async function fotosHolen(d,uid,ids,soll,bis,gilt){
    for(let i=0;i<ids.length;i+=10){
      const r=await api3(d,'laden',{ids:ids.slice(i,i+10)});if(!gilt())return;
      const neu=(r?.fotos||[]).filter(x=>fotoOk(x.bild)&&soll.get(String(x.id))===x.v);
      neu.forEach(x=>{const id=String(x.id);FOTO.bilder.set(id,x.bild);
        document.querySelectorAll('.p696sp-sf[data-sf="'+CSS.escape(id)+'"]:not(.da)').forEach(el=>{el.classList.add('da');el.innerHTML=fotoImg(x.bild);});});
      if(neu.length)try{
        localStorage.setItem(FOTO_BIS,String(bis));
        await fotoSpeicher('readwrite',st=>{neu.forEach(x=>st.put({key:uid+'/'+d.id+'/'+x.id,uid,c:d.id,id:String(x.id),v:x.v,bild:x.bild,bis}));});
        if(!gilt()&&uid!==P696Tracker.owner())await fotosVergessen(uid);
      }catch(e){}
    }
  }
  // Abmelden, Austritt, Runde nicht mehr sichtbar: die Fotos verlassen auch dieses Gerät
  async function fotosVergessen(uid,c){
    if(!c||FOTO.wem===uid+'/'+c){FOTO.lauf++;FOTO.bilder.clear();FOTO.wem='';}
    try{
      if(!localStorage.getItem(FOTO_BIS))return;
      const alt=await fotoSpeicher('readonly',st=>st.getAll())||[],weg=alt.filter(x=>x.uid===uid&&(!c||x.c===c));
      await fotoSpeicher('readwrite',st=>{weg.forEach(x=>st.delete(x.key));});
      if(weg.length===alt.length)localStorage.removeItem(FOTO_BIS);
    }catch(e){}
  }
  // Nach der Frist räumt schon der Start der App auf, auch wenn niemand mehr den Run Club öffnet
  try{const bis=Number(localStorage.getItem(FOTO_BIS));if(bis&&bis<Date.now()){indexedDB.deleteDatabase(FOTO_DB);localStorage.removeItem(FOTO_BIS);}}catch(e){}

  // Eigener Haken in „Dein Bereich“, jederzeit zurücknehmbar
  function fotoZeile(d){
    const m=states.get(d)?.meinFoto;if(!m)return '';
    return '<button type="button" class="p696sp-zeilenknopf p696sp-fotozeile" role="switch" aria-checked="'+!!m.an+'" data-spiel="fotofreigabe"><span><b>Mein Foto auf meiner Spielerkarte</b><small>'+
      (!m.an?'Aus. Die anderen sehen deine Anfangsbuchstaben.':m.da?'An. Nur Teilnehmer der Runde sehen es, auch im Squad und in der Tabelle.':'An. Der Verein hat noch kein Foto von dir hinterlegt.')+
      '</small></span><span class="p696sp-wippe" aria-hidden="true"></span></button>'+fotoVorschau(d,m);
  }
  // „So sehen dich die anderen“: dieselben Bausteine wie auf der Spielerkarte und in der Tabelle, darum stimmt die Vorschau immer (Lukas, 24.12.2026).
  // Bewusst nur das Foto aus dem Bestand des Vereins, nicht das Profilbild der App.
  function fotoVorschau(d,m){
    const ich={id:P696Tracker.owner(),name:states.get(d)?.tabelle?.zeilen?.find(x=>x.meins)?.name||window.__SVBC_USER?.name||window.SVBC?.user?.name||''};
    return '<div class="p696sp-vorschau" data-fotovorschau><p class="p696sp-lbl">So sehen dich die anderen</p><div class="p696sp-vorschau-zwei">'+
      '<figure><span class="p696sp-vorschau-karte">'+kartenBild(ich)+'<b>'+esc(ich.name)+'</b></span><figcaption>Spielerkarte</figcaption></figure>'+
      '<figure>'+portrait(ich,'gross')+'<figcaption>Squad und Tabelle</figcaption></figure></div>'+
      '<p class="p696sp-leise klein">'+(m.an&&m.da?'Mit deinem Foto.':'Mit deinen Anfangsbuchstaben.')+'</p></div>';
  }
  async function fotoFreigabe(d,b,s,danach,msg){
    const an=b.getAttribute('aria-checked')!=='true',r=await api3(d,'freigabe',{an});
    s.meinFoto=r?.mein||s.meinFoto;
    await fotosLaden(d).catch(()=>{});
    msg(an?'Dein Foto ist freigegeben.':'Dein Foto wird nicht mehr gezeigt.');await danach();
    document.querySelector('[data-spiel="fotofreigabe"]')?.focus({preventScroll:true});
  }

  // Mitteilungen zur Spielrunde (523): derselbe freiwillige Haken wie bei der Anmeldung, hier jederzeit an und aus.
  // Den Stand holt erst „Dein Bereich“, sonst kostet er jedes Öffnen der Runde einen Abruf.
  const MITT=new Map(),mittKey=d=>P696Tracker.owner()+'/'+d.id;
  function mittText(m){
    if(!m)return 'Wird geladen …';if(m.fehlt)return 'Lädt gerade nicht. Öffne die Seite später noch einmal.';
    return !m.an?'Aus. Die App erinnert dich nicht an die Runde.':m.geraet?'An, aber dieses Gerät empfängt noch keine Mitteilungen. Einschalten kannst du sie unter „Mein Konto“.':
      'An. Packs, Duell, Eintragen, Wochenabschluss und Angriffe: höchstens zwei am Tag, nachts keine. Ein gestrichener Eintrag kommt immer dazu.';
  }
  function mitteilungsZeile(d){
    const sp=states.get(d)?.spiel;if(!sp?.teilnahme||sp.vorbei)return '';
    const m=MITT.get(mittKey(d));
    return '<button type="button" class="p696sp-zeilenknopf p696sp-fotozeile" role="switch" aria-checked="'+!!m?.an+'" data-spiel="mitteilungen"'+(m&&!m.fehlt?'':' disabled')+'><span><b>Mitteilungen zur Runde</b><small>'+esc(mittText(m))+
      '</small></span><span class="p696sp-wippe" aria-hidden="true"></span></button>';
  }
  const mittRuf=(d,an)=>P696Tracker.rpc('p696_spielmitteilungen',an==null?{c:d.id}:{c:d.id,an});
  async function mittMerken(key,r){
    let geraet=false;if(r?.an&&typeof svPushState==='function')try{geraet=['off','denied','ios-install','unsupported'].includes(await svPushState());}catch(e){}
    MITT.set(key,{an:!!r?.an,geraet,am:Date.now()});
  }
  async function mittLaden(dlg,d){
    const key=mittKey(d);
    try{await mittMerken(key,await mittRuf(d));}catch(e){if(!MITT.get(key))MITT.set(key,{fehlt:true});}
    const b=dlg.querySelector('[data-spiel="mitteilungen"]'),m=MITT.get(key);if(!b||key!==mittKey(d))return;
    b.setAttribute('aria-checked',String(!!m.an));b.disabled=!!m.fehlt;b.querySelector('small').textContent=mittText(m);
    if(m.fehlt)MITT.delete(key);
  }
  async function mittSchalten(dlg,d,b,danach,msg){
    const an=b.getAttribute('aria-checked')!=='true',key=mittKey(d);
    await mittMerken(key,await mittRuf(d,an));
    msg(an?'Mitteilungen zur Runde sind an.':'Mitteilungen zur Runde sind aus.');await danach();
    dlg.querySelector('[data-spiel="mitteilungen"]')?.focus({preventScroll:true});
  }

  // Spielleitung: Dateien oder ZIP lesen, im Gerät verkleinern, Vorschau, erst dann speichern
  const FOTO_ART=/\.(jpe?g|png|webp)$/i,FOTO_MAX=400;
  const jszip=()=>window.JSZip?Promise.resolve(window.JSZip):new Promise((ok,no)=>{
    const x=document.createElement('script');x.src='vendor/jszip.min.js?v='+encodeURIComponent(window.SVBC_CFG?.build||'');
    x.onload=()=>window.JSZip?ok(window.JSZip):no(new Error('Das ZIP lässt sich gerade nicht lesen.'));x.onerror=()=>no(new Error('Das ZIP lässt sich gerade nicht lesen. Prüf deine Verbindung.'));document.head.append(x);});
  // Dateinamen aus ZIPs: Mac schreibt UTF-8 ohne Kennzeichen, Windows die alte DOS-Tabelle
  const DOS={0x81:'ü',0x82:'é',0x83:'â',0x84:'ä',0x85:'à',0x87:'ç',0x88:'ê',0x89:'ë',0x8a:'è',0x8b:'ï',0x8c:'î',0x8e:'Ä',0x90:'É',0x93:'ô',0x94:'ö',0x96:'û',0x99:'Ö',0x9a:'Ü',0xa0:'á',0xa1:'í',0xa2:'ó',0xa3:'ú',0xa4:'ñ',0xe1:'ß'};
  const zipName=b=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(b);}catch(e){return Array.from(b,x=>x<128?String.fromCharCode(x):DOS[x]||'_').join('');}};
  const kurzName=n=>String(n).replace(/^.*[\\/]/,'');
  async function fotoDateien(files){
    const out=[];let andere=0;
    const dazu=(name,blob)=>{if(/^\._|^\.DS_Store$/.test(kurzName(name)))return;if(FOTO_ART.test(name))out.push({name:kurzName(name).normalize('NFC'),blob});else andere++;};
    for(const f of files){
      if(!/\.zip$/i.test(f.name)){dazu(f.name,f);continue;}
      if(f.size>80*1024*1024)throw new Error('Das ZIP ist zu groß. Höchstens 80 MB.');
      const Z=await jszip();let zip;
      try{zip=await Z.loadAsync(f,{decodeFileName:zipName});}catch(e){throw new Error('Das ZIP lässt sich nicht lesen. Bitte neu packen, ohne Passwort.');}
      for(const x of Object.values(zip.files)){
        if(x.dir||/(^|\/)__MACOSX\//.test(x.name))continue;
        if(out.length>=FOTO_MAX||Number(x._data?.uncompressedSize)>15*1024*1024){andere++;continue;}
        dazu(x.name,FOTO_ART.test(x.name)?()=>x.async('blob'):null);
      }
    }
    if(out.length>FOTO_MAX)throw new Error('Höchstens '+FOTO_MAX+' Fotos auf einmal.');
    return {out,andere};
  }
  // Höchstens 400 Pixel an der langen Seite. Neu gezeichnet heißt auch: Ort, Datum und Kamera aus der Datei sind weg.
  async function fotoKlein(blob){
    if(typeof blob==='function')blob=await blob();
    if(!blob?.size||blob.size>15*1024*1024)return null;
    const src=URL.createObjectURL(blob),img=new Image();
    try{
      img.src=src;await img.decode();
      const m=Math.min(1,400/Math.max(img.naturalWidth,img.naturalHeight)),cv=document.createElement('canvas');
      cv.width=Math.max(1,Math.round(img.naturalWidth*m));cv.height=Math.max(1,Math.round(img.naturalHeight*m));
      const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality='high';x.drawImage(img,0,0,cv.width,cv.height);
      for(let q=.86;q>.3;q-=.1){const b=cv.toDataURL('image/jpeg',q);if(b.length<=95000)return fotoOk(b)?b:null;}
      return null;
    }catch(e){return null;}finally{URL.revokeObjectURL(src);}
  }
  const fotoZahl=(n,einzahl='Foto',mehrzahl='Fotos')=>n+' '+(n===1?einzahl:mehrzahl);
  async function fotosBlatt(dlg,d,msg,zeichnen){
    let st=await api3(d,'stand'),zeilen=[],lauf=0,geaendert=false;
    const nurZip=nurGalerie();  // Die Bildauswahl der iPhone-App bietet die Kamera an, die dort die App beendet
    const sub=blatt(dlg,'Spielerfotos','<p>Wähle die Fotos des Vereins oder ein ZIP. Der Dateiname sagt, wer es ist: Vorname_Nachname.jpg.</p>'+
      '<p class="p696sp-hinweis" data-fotostand></p>'+
      (st.offen?'<label class="p696sp-drop gross"><input type="file" name="fotos" multiple accept="'+(nurZip?'':'image/jpeg,image/png,image/webp,')+'.zip,application/zip"><span data-fotoname>'+(nurZip?'ZIP auswählen':'Fotos oder ZIP auswählen')+'</span></label>':'<p class="p696sp-hinweis">Die Runde ist vorbei. Hochladen geht nicht mehr.</p>')+
      '<div data-vorschau></div><details class="p696sp-regelteil p696sp-fotoliste" data-fotoliste><summary>Gespeicherte Fotos</summary><div></div></details>',
      async(_,sub)=>{
        const offen=zeilen.filter(z=>z.wer&&!z.fertig);if(!offen.length)throw new Error('Noch ist kein Foto zugeordnet.');
        const ein=sub.querySelector('[name=fotos]'),status=sub.querySelector('.p696sp-status'),alle=offen.length;let n=0;ein.disabled=true;
        sub.querySelectorAll('[data-vorschau] select').forEach(x=>{x.disabled=true;});
        try{
          for(let i=0;i<offen.length;i+=10){
            const teil=offen.slice(i,i+10);status.textContent='Speichere '+Math.min(alle,i+teil.length)+' von '+alle+' …';
            await api3(d,'speichern',{fotos:teil.map(z=>({spieler:z.wer,bild:z.bild}))});teil.forEach(z=>{z.fertig=true;});n+=teil.length;geaendert=true;
          }
        }finally{ein.disabled=false;ein.value='';if(n<alle&&sub.isConnected)vorschau();}
        zeilen=[];sub.querySelector('[data-vorschau]').innerHTML='';sub.querySelector('[data-fotoname]').textContent='Weitere Fotos oder ein ZIP auswählen';
        st=await api3(d,'stand').catch(()=>st);stand();knopf();
        status.textContent=fotoZahl(n)+' gespeichert.';return false;
      },'Fotos speichern',null);
    sub.classList.add('p696sp-fotoblatt');sub.nurBeiAenderung=true;
    sub.danach=()=>{if(geaendert)fotosLaden(d).catch(()=>{}).finally(()=>zeichnen?.());};
    const haupt=sub.querySelector('.p696sp-haupt'),status=sub.querySelector('.p696sp-status');
    const knopf=()=>{const n=zeilen.filter(z=>z.wer&&!z.fertig).length;haupt.hidden=!zeilen.length;haupt.disabled=!n;haupt.textContent=n?fotoZahl(n)+' speichern':'Noch nichts zugeordnet';};
    const stand=()=>{
      sub.querySelector('[data-fotostand]').textContent=(st.gespeichert?fotoZahl(Number(st.gespeichert))+' gespeichert, '+st.sichtbar+' davon sichtbar. ':'Noch kein Foto gespeichert. ')+'Zu sehen ist ein Foto nur für Teilnehmer der Runde und nur, wenn der Spieler den Haken dafür gesetzt hat.';
      const da=(st.kader||[]).filter(k=>k.foto),li=sub.querySelector('[data-fotoliste]');li.hidden=!da.length;
      li.querySelector('div').innerHTML='<ul class="p696sp-liste">'+da.map(k=>'<li><span>'+esc(k.name)+' <small>'+esc(k.team)+'</small></span><button type="button" class="p696sp-knopf" data-weg="'+esc(k.id)+'" aria-label="Foto von '+esc(k.name)+' entfernen">Entfernen</button></li>').join('')+'</ul>'+
        (da.length>1?'<button type="button" class="p696sp-neben" data-weg="">Alle Fotos entfernen</button>':'');
      li.querySelectorAll('[data-weg]').forEach(b=>b.onclick=async()=>{
        if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent=b.dataset.weg?'Sicher?':'Wirklich alle entfernen?';return;}
        b.disabled=true;
        try{await api3(d,'entfernen',b.dataset.weg?{spieler:b.dataset.weg}:{alle:true});geaendert=true;st=await api3(d,'stand');stand();status.textContent=b.dataset.weg?'Foto entfernt.':'Alle Fotos entfernt.';}
        catch(err){b.disabled=false;status.textContent=err.message;}
      });
    };
    const GRUND={mehrdeutig:'Mehrdeutig',nicht_gefunden:'Nicht gefunden',nicht_dabei:'Nicht in dieser Runde',unlesbar:'Bild nicht lesbar'};
    function vorschau(){
      const zu=zeilen.filter(z=>z.status==='zugeordnet'),off=['mehrdeutig','nicht_gefunden','nicht_dabei','unlesbar'],vergeben=new Set(zeilen.map(z=>z.wer).filter(Boolean));
      const zahl=(t,n,k)=>n?'<span class="p696sp-fotozahl '+k+'"><b>'+n+'</b> '+t+'</span>':'';
      const wahl=z=>{const l=z.status==='mehrdeutig'?z.spieler:(st.kader||[]);
        return '<select data-i="'+z.i+'" aria-label="Spieler zu '+esc(z.name)+'"><option value="">Nicht speichern</option>'+l.map(k=>'<option value="'+esc(k.id)+'"'+(z.wer===k.id?' selected':!z.doppelt&&vergeben.has(k.id)?' disabled':'')+'>'+esc(k.name)+' · '+esc(k.team)+'</option>').join('')+'</select>';};
      const bild=z=>z.bild?'<img alt="" src="'+esc(z.bild)+'">':'<i aria-hidden="true">?</i>';
      sub.querySelector('[data-vorschau]').innerHTML='<div class="p696sp-fotozahlen" role="status">'+zahl('zugeordnet',zu.length,'gut')+zahl('mehrdeutig',zeilen.filter(z=>z.status==='mehrdeutig').length,'warm')+
          zahl('nicht gefunden',zeilen.filter(z=>z.status==='nicht_gefunden').length,'warm')+zahl('nicht in dieser Runde',zeilen.filter(z=>z.status==='nicht_dabei').length,'')+zahl('nicht lesbar',zeilen.filter(z=>z.status==='unlesbar').length,'')+'</div>'+
        off.map(art=>{const l=zeilen.filter(z=>z.status===art);return l.length?'<p class="p696sp-lbl">'+GRUND[art]+'</p>'+
          (art==='nicht_dabei'?'<p class="p696sp-hinweis">Diese Spieler stehen nicht in der Ersten oder Zweiten. Ihre Fotos werden nicht gespeichert.</p>':'')+
          '<ul class="p696sp-fotoreihe">'+l.map(z=>'<li>'+bild(z)+'<div><b>'+esc(z.name)+'</b>'+(z.hinweis?'<small>'+esc(z.hinweis)+'</small>':'')+(art==='mehrdeutig'||art==='nicht_gefunden'?wahl(z):'')+'</div></li>').join('')+'</ul>':'';}).join('')+
        (zu.length?'<p class="p696sp-lbl">Zugeordnet</p><ul class="p696sp-fotoreihe">'+zu.map(z=>'<li>'+bild(z)+'<div><b>'+esc(z.spieler[0].name)+'</b><small>'+esc(z.spieler[0].team)+(!z.wer?' · wird nicht gespeichert':z.spieler[0].foto&&!z.fertig?' · ersetzt das bisherige Foto':'')+(z.fertig?' · gespeichert':'')+'</small><small>'+esc(z.name)+'</small></div></li>').join('')+'</ul>':'');
      sub.querySelectorAll('[data-vorschau] select').forEach(x=>x.onchange=()=>{const i=x.dataset.i;zeilen[i].wer=x.value;
        // Wer für ein doppeltes Foto gewählt ist, verdrängt das erste, sonst gilt der Dateiname
        zeilen.filter(z=>z.status==='zugeordnet').forEach(z=>{const id=z.spieler[0].id;z.wer=zeilen.some(y=>y!==z&&y.status!=='zugeordnet'&&y.wer===id)?'':id;});vorschau();knopf();sub.querySelector('[data-vorschau] select[data-i="'+i+'"]')?.focus();});
    }
    sub.querySelector('[name=fotos]')?.addEventListener('change',async e=>{
      const files=[...e.target.files],nr=++lauf;if(!files.length)return;
      const gilt=()=>nr===lauf&&sub.isConnected;
      zeilen=[];sub.querySelector('[data-vorschau]').innerHTML='';knopf();status.textContent='Dateien werden gelesen …';
      try{
        const {out,andere}=await fotoDateien(files);if(!gilt())return;
        if(!out.length)throw new Error('Darin sind keine Fotos als JPG, PNG oder WebP.');
        const neu=[];
        for(const x of out){status.textContent='Verkleinere '+(neu.length+1)+' von '+out.length+' …';neu.push({name:x.name,bild:await fotoKlein(x.blob)});if(!gilt())return;}
        status.textContent='Namen werden zugeordnet …';
        const r=await api3(d,'zuordnen',{dateien:neu.map(x=>x.name)});if(!gilt())return;
        const belegt=new Set();
        zeilen=neu.map((x,i)=>{
          const a=r.dateien[i]||{status:'nicht_gefunden',spieler:[]},z={...x,i,status:x.bild?a.status:'unlesbar',spieler:a.spieler||[],wer:''};
          // Zwei Dateien für denselben Spieler: Die Spielleitung entscheidet, welche gilt
          if(z.status==='zugeordnet'){const id=z.spieler[0].id;if(belegt.has(id)){z.status='mehrdeutig';z.doppelt=true;z.hinweis='Zweites Foto für '+z.spieler[0].name+'. Ohne Auswahl gilt das erste.';}else{belegt.add(id);z.wer=id;}}
          else if(z.status==='mehrdeutig')z.hinweis='Den Namen gibt es mehrfach.';
          return z;});
        sub.querySelector('[data-fotoname]').textContent='Andere Dateien auswählen';
        vorschau();status.textContent=andere?fotoZahl(andere,'andere Datei','andere Dateien')+' übersprungen.':'';
      }catch(err){if(gilt()){zeilen=[];status.textContent=err.message;}}
      finally{if(nr===lauf){e.target.value='';knopf();}}
    });
    stand();knopf();
  }
  EX?.werkzeug({esc,goldTxt,ruhig,blatt,kopf,ichKnopf,gehe,api2,packSvg,packName,lookArt,itemPatch,ikon,karteHtml,gestrichenHtml,leitHinweis,wertTxt,kmKurz,LISTEN,STUFE,SONDER,ANGRIFF,MUENZE});
  return {plaetzeHtml,fotoZeile,mitteilungsZeile,duellZeigen:id=>{(wahl[id]||(wahl[id]={})).tab='duell';},meineZeigen:id=>{(wahl[id]||(wahl[id]={})).filter='meine';},fotosVergessen,refresh,SCHRITTE,pruefText,nurGalerie,html,seite,reiter,kopfSeite,bind,blattZu:()=>{blattZu=Date.now();},zeitLesen,state:d=>states.get(d),tabelle:d=>!!d?.spiel,anmeldung:d=>!!states.get(d)?.anmeldung};
})();

/* PROJECT 696 öffnet innerhalb der angemeldeten Vereins-App. */
const P696 = (() => {
  const T=P696Tracker,E=P696Engine, rpc=T.rpc;
  const localStand=uid=>'sv696/zustand/'+uid;
  const activePeriod=(stand,at=Date.now())=>stand?.teilnahme&&stand.darf&&at>=Date.parse(stand.start)&&at<=Date.parse(stand.ende);
  let lastLive='',queuedHome=null,lastReceipt=null;
  const esc=x=>String(x??'').replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt=(n,d=1)=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:d});
  const km=m=>fmt(m/1000,2), clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const date=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const deadline=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});
  const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date(t));
  const pad=n=>String(n).padStart(2,'0');
  const local=t=>{if(!t)return '';const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());};
  const action=(id,label,primary=false)=>'<button type="button" class="p696-btn '+(primary?'primary':'')+'" data-go="'+esc(id)+'">'+esc(label)+'</button>';
  const field=(title,name,value='',type='text',extra='')=>'<label>'+esc(title)+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
  const check=(name,title,on)=>'<label class="p696-check"><input type="checkbox" name="'+name+'" '+(on?'checked':'')+'>'+esc(title)+'</label>';
  const options=(xs,sel)=>xs.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+esc(t)+'</option>').join('');
  const select=(title,name,xs,sel)=>'<label>'+esc(title)+'<select aria-label="'+esc(title)+'" name="'+name+'">'+options(xs,sel)+'</select></label>';
  const stat=(v,t)=>'<div class="p696-stat"><b>'+v+'</b><span>'+esc(t)+'</span></div>';
  const photo=(r,portraits=photos)=>{
    const src=portraits[r.pid];
    const initials=(r.name||'?').trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('');
    return /^data:image\/(?:png|jpeg|webp);base64,/i.test(src||'')?'<img class="p696-avatar" src="'+esc(src)+'" alt="">':'<i class="p696-avatar" aria-hidden="true">'+esc(initials)+'</i>';
  };
  const sources={gps:'GPS-Aufzeichnung',screenshot:'Screenshot',ftms:'Bluetooth-Laufband',manuell:'Laufband per Hand mit Foto',healthkit:'Apple Health',healthconnect:'Health Connect',tcx:'TCX-Datei',gpx:'GPX-Datei'};
  const metals=['Sammlung','Bronze','Silber','Gold'];
  const marks={laeufe:'shoe',meter:'road',laengster:'peak',pack:'pack',wochen:'shield',indoor:'watch',wearable:'watch',ziel:'flag',dezember:'gift',frueh:'sun',spaet:'watch',neujahr:'sun','ROAD WARRIOR':'road',WOLFPACK:'pack','INDOOR ENGINE':'watch',CONSISTENCY:'shield','MISSION MASTER':'flag','TEAM SPIRIT':'pack'};
  function emblem(shape,tier='Bronze'){
    const tone=({Silver:'Silber',Elite:'Elite',Legendary:'Gold',Secret:'Secret'})[tier]||tier;
    const icons={shoe:0,road:0,bolt:1,watch:2,comeback:3,hero:7,
      extra:16,cheer:17,chance:18,pass:19,double:20,magnet:21,random:22,rocket:23,alpha:24,under:25,captain:26,santa:27,christmas:28,newyear:29,final:30,trophy:31,
      shield:8,pack:9,buddy:9,box:10,gift:10,peak:11,spaet:12,sun:13,flag:14,mission:14,key:15,lock:15};
    const i=Object.hasOwn(icons,shape)?icons[shape]:icons[marks[shape]]??(tone==='Gold'?7:6);
    return '<i class="p696-emblem sportThread '+(i>=16?'lockerThread ':i>=8?'clubThread ':'')+'tone-'+esc(tone)+'" aria-hidden="true" style="background-position:'+((i%4)*100/3)+'% '+(i>=16?Math.floor((i-16)/4)*100/3:i%8>=4?100:0)+'%"></i>';
  }
  let d=null,locker=null,admin=null,dlg=null,tab='team',profilVon='team',notice='',busy=false,tabGeneration=0,queue=[],filter='meter',period='alle',mode='alle',teamFilter='alle';
  let season={},scores={},photos=Object.create(null),inputCache=new Map(),homeAt=0,homeUid='',month='',offline=false,laedt=false,openGeneration=0,viewOwner=null;
  const views=[['team','Club'],['lauf','Laufen'],['puls','Teamtreff'],['locker','Locker'],['profil','Profil']];
  const icons={
    team:'M3 19V9l9-6 9 6v10h-6v-6H9v6z',lauf:'m4 17 4-2 2-7 3 2 2 4 5 1 1 3H4z M14 6l2-3',
    puls:'M3 5h14v11H8l-5 4zm16 4h2v12l-4-3h-5',locker:'m4 7 8-4 8 4-8 4z M4 7v9l8 5 8-5V7 M12 11v10',
    profil:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21c1-8 15-8 16 0',
    tabelle:'M4 4h16v16H4z M4 9h16 M4 14h16 M9 4v16',
    trail:'m3 10 18-7-7 18-3-8z',boost:'m14 2-9 12h6l-1 8 9-13h-6z',
    patch:'m12 2 8 4v7c0 3-4 7-8 9-4-2-8-6-8-9V6z M9 9v5m3-5v5m3-5v5'
  };
  const icon=id=>'<svg class="p696-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
  const levelNames=['Rookie','Challenger','Fighter','Road Warrior','Machine','Elite Runner','Local Hero','Club Legend'];
  const levelSteps=[0,10,25,50,80,120,170,250];
  const weekTitles={runs:'Die zweite Runde',meters:'Zwölf für den Club',days:'Dranbleiben'};
  const weekKinds={trail:'Kartenfarbe',boost:'Laufbooster',patch:'Profilabzeichen'};
  const weekEffects={trail:'Färbt deine Laufspur auf der Karte.',boost:'Einmal 4 zusätzliche XP für den nächsten bestätigten Lauf.',patch:'Zeigt dein Abzeichen für drei Lauftage im Profil.'};
  let week=null,course=0,fixMessage='',gpsPending=0;
  const role=()=>typeof svRole==='function'?svRole():window.__SVBC_USER?.role;
  const clubBesuch=()=>role()==='admin'&&d?.admin===true&&!d.teilnahme;
  // 0.99.570 Spielschicht (465/466): In einer Spielrunde ersetzen Packs, Gold und Karten XP, Level, Locker, Serie, Duell und die übrigen Ranglisten.
  // Ohne Netz kommt die Runde aus dem Gerätespeicher (spielrunde), damit ein offener Lauf im selben Design bleibt.
  const spielRunde=()=>d?.spiel===true||offline&&d?.spielrunde===true;
  const me=()=>T.owner();const verify=r=>r.status==='verified';
  const verified=()=>d.meine?.filter(verify)||[];
  const groupLabel=s=>({freigegeben:'Gruppenbonus freigegeben',pruefen:'Gruppenbonus in Prüfung',abgelehnt:'Gruppenbonus abgelehnt'})[s]||'';
  const stateLabel=s=>({verified:'Bestätigt',review:'In Prüfung',rejected:'Nicht gewertet'})[s]||s;
  function msg(s){notice=s;const n=dlg?.querySelector('#p696note');if(n)n.textContent=s;}
  function form(){const el=dlg.querySelector('form');return el?Object.fromEntries(new FormData(el)):{};}
  function section(t,body,id){return '<section class="p696-block"'+(id?' id="'+esc(id)+'"':'')+'><h3'+(id?' tabindex="-1"':'')+'>'+esc(t)+'</h3>'+body+'</section>';}
  // Zugestimmt wurde schon im Blatt „Vor dem Start“: Der Knopf der gemeinsamen Anzeige (svGeradeHier) wird darum von hier bedient, bis jemand „Ausblenden“ tippt.
  function gleichZeigen(place,active){
    const box=place.querySelector('.sv-hier'),knopf=box?.querySelector(':scope > button'),ja=box?.querySelector('.sv-hier-frage button');if(!knopf||!ja)return;
    let aus=false;knopf.addEventListener('click',()=>{if(knopf.textContent==='Ausblenden')aus=true;},{capture:true});
    const zeige=()=>{if(aus||!box.isConnected){clearInterval(takt);return;}if(active()&&!box.hidden&&!ja.disabled&&knopf.textContent!=='Ausblenden')ja.click();};
    const takt=setInterval(zeige,1000);zeige();
  }
  function mountRunPresence(previous){
    const instrument=dlg.querySelector('#p696live')?.parentElement;
    if(!instrument||!window.svGeradeHier)return;
    const account=me(),cid=d.id,r=T.state(),rid=r.run?.id;
    // Spielrunde: gezeigt wird nur, wer es vor dem Start eingeschaltet hat, dann ohne weitere Nachfrage
    const sofort=r.run?.spiel===true;if(sofort&&!r.run?.opt?.zeigen)return;
    const active=()=>{
      const state=T.state();
      return !!state.active&&state.run?.id===rid&&state.run?.c===cid&&tab==='lauf'&&me()===account;
    };
    if(!rid||!active()){previous?.querySelector('.sv-hier')?.stopHier?.();return}
    if(previous?.stillRunning?.()&&previous.querySelector('.sv-hier')){
      instrument.after(previous);return;
    }
    const place=document.createElement('div');
    place.dataset.runPresence='';place.stillRunning=active;
    instrument.after(place);
    window.svGeradeHier(place,account,'laufaktiv',cid,active);
    if(sofort)gleichZeigen(place,active);
  }
  function render(){
    if(!dlg?.open||!d||dlg.querySelector('.p696-sheet[open]'))return;
    stopLesefeed();
    const previousRun=dlg.querySelector('[data-run-presence]');
    if(d.jugendschutz){
      dlg.innerHTML='<header><button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></header><div class="p696-body"><p>Die Laufchallenge ist für Erwachsene. Deinen eigenen Lauf kannst du im Jugendbereich festhalten.</p></div>';
      return;
    }
    const member=d.teilnahme&&d.darf;
    const browsing=!offline&&clubBesuch();
    // 0.99.680: Spielrunden haben eine eigene Hülle nach dem UI-Konzept (spielschicht.js). Nichts aus Alberts Kopf und Reitern.
    const spiel=spielRunde()&&typeof P696Spiel!=='undefined'&&!!P696Spiel.seite;
    dlg.classList.toggle('p696spiel',spiel);
    // 0.99.600 Spielschicht Stufe 2: In Spielrunden steht an der Stelle des Lockers die Tabelle (Gold).
    const tabs=offline?[['lauf','Laufen']]:views.map(v=>v[0]==='locker'&&spielRunde()?['tabelle','Tabelle']:v).filter(([id])=>(id==='team'||member||browsing)&&!(id==='tabelle'&&!member));
    const pack=!offline&&member&&!d.jugendschutz,manage=!offline&&d.admin;
    const pages={team:dashboard,lauf:tracker,pack:planner,puls:feed,profil:profile,locker:inventory,admin:management,tabelle:()=>''};
    if(spiel&&offline)tab='lauf';
    else if(spiel){if(!P696Spiel.reiter(d).erlaubt.includes(tab))tab='team';}
    else if(!tabs.some(([id])=>id===tab)&&!(tab==='pack'&&pack)&&!(tab==='admin'&&manage))tab=tabs[0][0];
    const scroll=dlg.querySelector('.p696-body')?.scrollTop||0;
    const offeneUhr=dlg.querySelector('[data-uhr-menue][open]')?.dataset.uhrMenue;
    const toolbar=(id,title)=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+title+'</button>';
    dlg.style.setProperty('--week-trail',trailColor());
    if((tab==='team'||tab==='lauf')&&!offline)teamTicker();
    // Offene Blätter (Eintragen, Pack, Duell) bleiben beim Neuzeichnen stehen, sonst verschwinden sie mitten im Tippen
    if(spiel){[...dlg.childNodes].forEach(n=>{if(!(n.nodeName==='DIALOG'&&n.open))n.remove();});dlg.insertAdjacentHTML('afterbegin',spielHuelle());if(offline)dlg.querySelector('.p696sp-zurueck')?.remove();}
    else dlg.innerHTML='<header><span class="p696-brand"><i aria-hidden="true"></i>696 RUN CLUB</span><div class="p696-tools">'+(pack?toolbar('pack','Run Club'):'')+(manage?toolbar('admin','Leitung'):'')+'<button type="button" class="p696-close" data-go="zu" aria-label="Schließen">×</button></div></header>'+
      '<p id="p696note" role="status">'+esc(notice)+'</p><div class="p696-body"><form novalidate>'+(browsing&&['lauf','locker','profil'].includes(tab)?clubEinstieg(tab):(pages[tab]||dashboard)())+'<div data-gemeinsam-slot>'+(!offline?gemeinsamHtml(tab,d):'')+'</div></form>'+
      (!offline&&(member||(tab==='admin'&&manage))&&typeof P696Club!=='undefined'?P696Club.html(tab,d):'')+(!offline&&typeof P696Spiel!=='undefined'?P696Spiel.html(tab,d):'')+'</div>'+
      '<nav aria-label="Laufchallenge">'+tabs.map(([id,t])=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+icon(id)+esc(t)+'</button>').join('')+'</nav>';
    clearTimeout(setupTimer);stopGpsWatch?.();stopGpsWatch=null;
    if(dlg.querySelector('.p696-setup')){
      const hint=dlg.querySelector('[data-gps-access]');
      if(hint&&typeof P696Devices!=='undefined'&&P696Devices.watchGps){
        const owner=me(),key=setupKey(owner,d.id);
        stopGpsWatch=P696Devices.watchGps(state=>{
          if(!hint.isConnected||!dlg.open||owner!==me()||viewOwner!==owner||!d||key!==setupKey(owner,d.id)||T.state().run)return;
          if(state==='granted'){hint.hidden=true;return}
          if(state!=='denied'&&!(gpsGeprueft===key&&['prompt','prompt-with-rationale'].includes(state)))return;
          if(gpsGeprueft===key){
            gpsGeprueft='';fixMessage='';
            const fix=dlg.querySelector('#p696fix');if(fix)fix.textContent='';
            const start=dlg.querySelector('[data-go="start"]');if(start&&!spiel)start.textContent='GPS aktivieren und loslaufen';
          }
          hint.hidden=false;
        });
      }
      const jetzt=Date.now(),grenze=Date.parse(d.start)>jetzt?Date.parse(d.start):Date.parse(d.ende);
      setupTimer=setTimeout(()=>{
        if(!dlg.open||viewOwner!==me())return;
        const sub=dlg.querySelector('.p696-sheet[open]');
        if(sub)sub.addEventListener('close',render,{once:true});else render();
      },Math.min(Math.max(1,grenze-jetzt+1),2147483647));
    }
    if(tab==='admin'&&d?.admin&&!offline)winterProbe(dlg.querySelector('.wrDemo'));
    const uhrMenue=dlg.querySelector('[data-uhr-menue]');
    if(offeneUhr&&offeneUhr===uhrMenue?.dataset.uhrMenue)uhrMenue.open=true;
    dlg.querySelector('.p696-body').scrollTop=scroll;
    dlg.querySelector('form').onsubmit=e=>e.preventDefault();
    if(!offline&&((d.teilnahme&&d.darf)||(tab==='admin'&&d.admin))&&typeof P696Club!=='undefined')P696Club.bind(dlg,d,refresh,msg);
    else if(typeof P696Live!=='undefined')P696Live.bind(dlg,{...d,pack:false});
    // 0.99.590 Spielschicht Stufe 1: Eintragen, Verlauf, Melden, Spielleitung (spielschicht.js)
    if(!offline&&typeof P696Spiel!=='undefined')P696Spiel.bind(dlg,d,refresh,msg,()=>{render();live();});
    if(!offline){
      gemeinsamBinden(dlg,d,refresh);
      if(member&&!d.jugendschutz&&tab==='lauf')mountRunPresence(previousRun);
      if(spiel&&tab==='lauf')void standortZeigen();
      if(member&&!d.jugendschutz&&window.svSportFeed&&!spiel){
        const result=dlg.querySelector('.p696-result');
        const target=tab==='puls'?dlg.querySelector('.p696-body'):tab==='lauf'?result:null;
        if(target){
          if(tab==='lauf'&&activePeriod(d)&&typeof P696Club!=='undefined'&&P696Club.canPlan?.(d))
            target.insertAdjacentHTML('beforeend',action('tab/pack/plan','Nächsten Lauf planen'));
          const button=document.createElement('button'),account=me(),challenge=d.id;
          button.type='button';button.className='spFotoImpuls';
          button.textContent=tab==='lauf'?'Selfie im Teamfeed teilen →':'Teamfeed · Beitrag schreiben →';
          button.onclick=()=>window.svSportFeed(account,null,challenge);
          if(tab==='lauf')target.append(button);else target.prepend(button);
          window.svFeedBadge?.(button,account,null,challenge);
          if(tab==='puls'){
            const here=document.createElement('div');button.after(here);
            window.svGeradeHier?.(here,account,'lauf',challenge);
            const moving=document.createElement('div');here.after(moving);
            window.svGeradeHier?.(moving,account,'laufaktiv',challenge);
          }
        }
      }
      if(browsing&&!spiel&&tab==='puls')lesefeed(dlg.querySelector('[data-lesefeed]'),d.id);
      // Spielrunden (0.99.732): keine Laufbilder und keine Foto-Hinweise der alten Laufpost mehr
      if(member&&!spiel&&typeof P696Laufpost!=='undefined')P696Laufpost.mount(dlg,d,tab,refresh,msg,rewardPhoto);
    }
  }
  // 0.99.680 Hülle der Spielrunde: Seiten aus spielschicht.js, Aufzeichnen und Profil von hier, Leiste Start, Verlauf, Squad, Tabelle, Karten
  function spielHuelle(){
    const rr=P696Spiel.reiter(d),haupt=(season.belohnungen||[]).find(r=>r.haupt)||(season.belohnungen||[])[0];
    const extra={ziel:{meter:d.stand?.meter,ziel:d.stand?.ziel||d.ziel,titel:haupt?.titel||''}};
    let inhalt;
    if(tab==='lauf')inhalt=P696Spiel.kopfSeite('lauf')+'<form novalidate class="p696sp-altseite">'+tracker()+'</form>';
    else if(tab==='profil')inhalt='<form novalidate>'+spielProfil()+'</form>';
    else if(tab==='admin')inhalt='<form novalidate>'+P696Spiel.seite('admin',d,extra)+(d.admin?'<details class="p696sp-verwaltung p696sp-altseite"><summary>Runde verwalten</summary>'+management()+'</details>':'')+'</form>'+
      (d.admin&&typeof P696Club!=='undefined'?'<div class="p696sp-altseite">'+P696Club.html('admin',d)+'</div>':'');
    else inhalt='<form novalidate>'+P696Spiel.seite(tab,d,extra)+'</form>';
    const leiste=rr.nav.length&&!['lauf','admin'].includes(tab);
    return '<p id="p696note" role="status">'+esc(notice)+'</p><div class="p696-body">'+inhalt+'</div>'+
      (leiste?'<nav aria-label="696 Run Club">'+rr.nav.map(([id,t,ic])=>'<button type="button" data-go="tab/'+id+'" aria-current="'+(tab===id?'page':'false')+'">'+ic+'<span>'+esc(t)+'</span></button>').join('')+'</nav>':'');
  }
  function spielProfil(){
    const name=window.__SVBC_USER?.name||window.SVBC?.user?.name||'';
    const k=(titel,inhalt)=>'<div class="p696sp-k"><p class="p696sp-lbl">'+titel+'</p>'+inhalt+'</div>';
    const freigaben=d.jugendschutz?'<p>Deine Laufdaten und dein Foto bleiben für andere Teilnehmer verborgen.</p>':
      check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',d.teilen)+check('foto','Mein Profilfoto im Teamfeed zeigen und dort eigene Fotos ermöglichen',d.foto)+check('pack','Gemeinsame Strecken abgleichen',d.pack)+
      '<input type="hidden" name="wochenziel" value="'+esc(d.wochenziel||0)+'">'+action('einstellungen','Speichern');
    // Dein Bereich (Lukas, 23.12.2026): alles zur Person an einem Ort, als Zeilen statt unterstrichener Links
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{};
    const zeile=(attr,titel,text)=>'<button type="button" class="p696sp-zeilenknopf" '+attr+'><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
    const zeilen=(sp.teilnahme?zeile('data-spiel="regeln"','Regeln und Chancen','So bekommst du Packs, Gold und Karten'):'')+
      (sp.teilnahme&&!sp.vorbei?zeile('data-spiel="krank"',sp.pause?'Wieder fit melden':'Krank melden',sp.pause?'Eintragen und Packs gehen wieder':'Pausieren, ohne Duell und Wochenziel zu verlieren'):'')+
      (st.spielleitung?zeile('data-go="tab/admin"','Spielleitung','Einträge prüfen und die Runde leiten'):'');
    const mitteilungen=P696Spiel.mitteilungsZeile?.(d)||'';
    return '<div class="p696sp p696sp-seite p696sp-profil">'+P696Spiel.kopfSeite('profil',profilVon)+(name?'<div class="p696sp-k"><p class="p696sp-lbl">Angemeldet als</p><b>'+esc(name)+'</b></div>':'')+
      (zeilen?'<div class="p696sp-zeilen">'+zeilen+'</div>':'')+
      k('Freigaben',(P696Spiel.fotoZeile?.(d)||'')+freigaben)+(mitteilungen?k('Mitteilungen',mitteilungen):'')+k('Meine Sportuhr',uhrEinstellung())+
      k('Deine Daten','<p class="p696sp-leise">Du kannst alle Daten dieser Runde herunterladen. Wer austritt, verliert Einheiten, Nachweise, Gold und Karten dieser Runde.</p>'+action('export','Meine Daten exportieren')+action('austreten','Teilnahme und Daten löschen'))+'</div>';
  }
  const niceDay=s=>s?String(s).slice(0,10).split('-').reverse().join('.'):'';
  const picture=data=>typeof data==='string'&&data.length<=260000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data)?'<img alt="" class="p696-reward-picture" src="'+esc(data)+'">':'';
  function rewards(){
    const total=Number(d.team?.meter||0);
    return (season.belohnungen||[]).map(r=>{
      const unlocked=!!r.freitag,remaining=Math.max(0,r.meter-total),ratio=Math.min(100,total*100/Math.max(1,r.meter));
      const hints=(r.hinweise||[]).map(h=>'<li>'+esc(h.text)+'</li>').join('');
      return '<article class="p696-reward '+(unlocked?'unlocked':ratio>=75?'near':'locked')+'">'+picture(r.bild)+'<div class="p696-row">'+emblem(unlocked?'gift':'lock',unlocked?'Gold':'Silber')+
        '<div><small>'+esc(r.haupt?'MANNSCHAFTSBELOHNUNG':'ZWISCHENBELOHNUNG')+' · '+(unlocked?'FREIGESCHALTET':'GESPERRT')+'</small><h3>'+esc(r.titel||'Mystery Reward')+'</h3></div></div>'+
        (r.beschreibung?'<p>'+esc(r.beschreibung)+'</p>':'')+'<p>'+(unlocked?'Erreicht am '+niceDay(r.freitag)+' bei '+km(r.meter)+' km.':'Noch '+km(remaining)+' km bis zur Freischaltung bei '+km(r.meter)+' km.')+'</p>'+
        '<progress aria-label="Mannschaftsbelohnung bei '+km(r.meter)+' Kilometern" value="'+ratio+'" max="100"></progress>'+(hints?'<ul>'+hints+'</ul>':'')+'</article>';
    }).join('');
  }
  function ownHighlights(){
    const runs=verified(),distance=runs.reduce((v,r)=>v+r.meter,0),seconds=runs.reduce((v,r)=>v+r.zeit,0);
    const longest=runs.reduce((best,r)=>!best||r.meter>best.meter?r:best,null);
    const paceRuns=runs.filter(r=>r.meter>=3000&&r.zeit>0);
    const bestPace=paceRuns.length?Math.min(...paceRuns.map(r=>r.zeit*1000/r.meter)):null;
    return {runs,distance,seconds,longest,bestPace,activeDays:new Set(runs.map(r=>day(r.am))).size,pack:runs.reduce((v,r)=>v+Number(r.packmeter||0),0)};
  }
  function seasonRecap(){
    if(!season.beendet)return '';
    const team=d.team||{},recap=season.rueckblick||{},players=new Map();
    for(const r of d.sichtbar||[]){
      const p=players.get(r.pid)||{name:r.name,meter:0,pack:0,tage:new Set()};
      p.meter+=r.meter;p.pack+=Number(r.packmeter||0);p.tage.add(day(r.am));players.set(r.pid,p);
    }
    const leaders=(rows,val,fmtVal)=>{
      const best=rows.reduce((m,r)=>Math.max(m,val(r)),0);
      if(!best)return 'Keine veröffentlichte Wertung';
      const names=[...new Set(rows.filter(r=>val(r)===best).map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'de'));
      return esc(names.join(', '))+' · '+fmtVal(best);
    };
    const people=[...players.values()],rank=(a,key)=>a.filter(r=>r.art===key&&r.zeit==='alle'),ext=scores.rang||[];
    const awards=[['Distanz',leaders(people,r=>r.meter,n=>km(n)+' km')],['Gesamt-XP',leaders(rank(ext,'xp'),r=>r.wert,n=>fmt(n,2)+' XP')],
      ['Teamrunner',leaders(people,r=>r.pack,n=>km(n)+' km im Wolfpack')],['Regelmäßigkeit',leaders(people,r=>r.tage.size,n=>fmt(n)+' Lauftage')],
      ['Persönliche Verbesserung',leaders(rank(ext,'comeback'),r=>r.wert,n=>fmt(n,2)+' %')]];
    if(spielRunde())awards.splice(1);
    const weekly=(recap.wochen||[]).map(w=>'<li>Woche ab '+niceDay(w.woche)+' · '+esc(w.name)+' · '+fmt(w.xp,2)+' XP</li>').join('');
    const milestones=(recap.marken||[]).map(m=>'<li>'+km(m.meter)+' km · '+niceDay(m.tag)+'</li>').join('');
    const trophies=(recap.abzeichen||[]).map(b=>'<li class="p696-threadRow">'+emblem(b.titel,trophyTier(b))+esc(b.titel)+' · '+esc(trophyTier(b)||'Sammlung')+' · '+fmt(b.anzahl)+'×</li>').join('');
    const won=(season.belohnungen||[]).filter(r=>r.freitag).map(r=>'<li class="p696-threadRow">'+emblem('gift')+esc(r.titel)+' · '+km(r.meter)+' km</li>').join('');
    const list=(name,rows,empty)=>'<details><summary>'+name+'</summary>'+(rows?'<ul>'+rows+'</ul>':'<p>'+empty+'</p>')+'</details>';
    return section('Season Recap','<div class="p696-stats">'+stat(km(team.meter),'Mannschaftskilometer')+stat(fmt(team.anzahl),'bestätigte Läufe')+stat(fmt((team.zeit||0)/60,0),'Trainingsminuten')+stat(fmt(team.teamlaeufe),'Läufe mit Wolfpack-Abschnitt')+stat(fmt(team.aktive),'aktive Teilnehmer')+'</div>'+
      (d.jugendschutz?'':'<h4>Hall of Fame</h4><p>Diese Wertungen umfassen freigegebene Läufe von Erwachsenen. Gleichstände teilen den Platz.</p><dl class="p696-hall">'+awards.map(([name,v])=>'<dt>'+name+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+(spielRunde()?'':list('Weekly MVPs',weekly,'Keine freigegebene Wochenwertung.'))+list('Erreichte Abzeichen',trophies,'Keine freigegebenen Abzeichen.'))+
      list('Mannschaftsmeilensteine',milestones,'Noch kein Meilenstein erreicht.')+list('Freigeschaltete Belohnungen',won,'Keine Belohnung freigeschaltet.')+action('recap/16:9','Mannschaftsübersicht 16:9 speichern'));
  }
  function personalRecap(){
    if(!season.beendet)return '';
    const s=ownHighlights(),badges=trophiesForSeason(),longest=s.longest;
    return section('YOUR PROJECT 696 RECAP','<div class="p696-stats">'+stat(km(s.distance),'eigene Kilometer')+stat(s.runs.length,'bestätigte Läufe')+stat(fmt(s.seconds/60,0),'Trainingsminuten')+stat(s.activeDays,'Lauftage')+'</div>'+
      (longest?'<p>Längster Lauf · '+km(longest.meter)+' km am '+niceDay(day(longest.am))+'.</p>':'<p>Für dich wurde in dieser Challenge kein Lauf bestätigt.</p>')+
      (s.bestPace?'<p>Beste Pace ab 3 km · '+clock(s.bestPace)+' min/km.</p>':'')+
      (s.pack?'<p>'+km(s.pack)+' km bist du im Wolfpack gelaufen.</p>':'')+
      (badges.length?'<p class="p696-threadRow">'+emblem(badges[0].titel,trophyTier(badges[0]))+badges.length+' erreichte Abzeichen · zuletzt '+esc(badges[0].titel)+'.</p>':''));
  }
  function levelPanel(){
    if(spielRunde())return '';
    const xp=(locker?.konto||[]).reduce((sum,entry)=>sum+Number(entry.xp||0),0);
    const idx=Math.max(0,levelSteps.filter(v=>v<=xp).length-1),next=levelSteps[idx+1],base=levelSteps[idx];
    return '<section class="p696-level"><div class="p696-level-number sportRank" aria-hidden="true" style="background-position:'+(idx%4*100/3)+'% '+(idx>=4?100:0)+'%"></div><div><small>Level '+(idx+1)+'</small><h3>'+levelNames[idx]+'</h3>'+
      (next?'<progress aria-label="Fortschritt bis Level '+(idx+2)+'" max="'+(next-base)+'" value="'+Math.max(0,xp-base)+'"></progress>':'')+
      '<span>'+fmt(xp,2)+' XP'+(next?' · noch '+fmt(next-xp,2)+' XP bis '+levelNames[idx+1]:' · Höchstes Clublevel')+'</span></div></section>';
  }
  const safeColor=(value,fallback='#c4a4ff')=>/^#[\da-f]{6}$/i.test(value||'')?value:fallback;
  const equipped=slot=>(week?.items||[]).find(i=>i.slot===slot&&i.aktiv&&!i.eingesetzt);
  const trailColor=()=>safeColor(equipped('trail')?.color||(offline&&d?.spurfarbe),'#d6ff41');
  const gearArt=i=>'<span class="p696-threadGear" style="--thread:'+safeColor(i.color)+'">'+emblem(({trail:'shoe',boost:'bolt',patch:'hero'})[i.slot]||'shield')+'</span>';
  function weekMission(goal,full){
    const id=goal.id,item=goal.item,count=Math.min(Number(week.fortschritt?.[id])||0,goal.ziel),done=count>=goal.ziel;
    const amount=id==='meters'?km(count)+' / '+km(goal.ziel)+' km':fmt(count)+' / '+fmt(goal.ziel)+(id==='days'?' Lauftage':' Läufe');
    const pinned=week.fokus===id;
    return '<article class="p696-week-goal'+(done?' achieved':'')+'"><div class="p696-between"><b>'+esc(weekTitles[id])+'</b><small>'+fmt(goal.xp)+' XP</small></div><p>'+amount+(done?' · Erreicht':'')+'</p>'+
      '<progress aria-label="'+esc(weekTitles[id])+'" max="'+Number(goal.ziel)+'" value="'+count+'"></progress><div class="p696-gear">'+gearArt(item)+'<div><small>'+esc(weekKinds[item.slot])+'</small><b>'+esc(item.name)+'</b></div></div>'+
      (done?action('wochenfund/'+item.key,'Im Locker ansehen'):'')+
      (full?'<button type="button" class="p696-text-action" data-go="fokus/'+esc(id)+'" aria-pressed="'+pinned+'">'+(pinned?'Vom Club lösen':'Im Club anheften')+'</button>':'')+'</article>';
  }
  function currentWeekGoals(){return (week?.ziele||[]).filter(g=>Object.hasOwn(weekTitles,g.id)&&g.item&&Object.hasOwn(weekKinds,g.item.slot));}
  function weeklyLocker(){
    const goals=currentWeekGoals();
    if(!goals.length)return '';
    const items=(week.items||[]).filter(i=>Object.hasOwn(weekKinds,i.slot));
    const gear=items.map(i=>'<article class="p696-week-item" data-owned="'+esc(i.key)+'" tabindex="-1">'+gearArt(i)+'<div><small>'+esc(weekKinds[i.slot])+' · Woche ab '+esc(niceDay(i.woche))+'</small><h4>'+esc(i.name)+'</h4><p>'+weekEffects[i.slot]+'</p>'+
      (i.eingesetzt?'<b>Bereits eingesetzt</b>':i.slot==='boost'&&!i.aktiv&&!activePeriod(d)?'<small>'+(Date.now()>Date.parse(d.ende)?'Challenge beendet':'Ab Challenge-Start einsetzbar')+'</small>':'<button type="button" class="p696-btn" data-go="ausruesten/'+esc(i.key)+'" aria-pressed="'+!!i.aktiv+'">'+(i.aktiv?'Ablegen':i.slot==='boost'?'Für nächsten Lauf einsetzen':'Anlegen')+'</button>')+'</div></article>').join('');
    return '<section class="p696-block" id="p696weeks"><h3 tabindex="-1">Deine Wochenmissionen</h3><p>Woche ab '+esc(niceDay(week.woche))+' · Bestätigte Läufe zählen.</p><div class="p696-week-grid">'+goals.map(g=>weekMission(g,true)).join('')+'</div></section>'+
      '<section class="p696-block" id="p696collection"><h3 tabindex="-1">Deine Wochenitems</h3>'+(gear||'<p>Schließe eine Wochenmission ab. Hier kannst du die Belohnung anlegen.</p>')+'</section>';
  }
  function personalWeek(){
    if(spielRunde())return '';
    const goals=currentWeekGoals();
    const focus=goals.find(g=>g.id===week.fokus)||goals.find(g=>(week.fortschritt?.[g.id]||0)<g.ziel)||goals[0];
    return levelPanel()+(focus?'<section class="p696-club-mission"><div class="p696-between"><h3>Deine Mission</h3>'+action('wochenziele','Alle Missionen')+'</div>'+weekMission(focus,false)+'</section>':'');
  }
  function weekChart(){
    const days=[],runs=verified(),today=Date.parse(day(Date.now())+'T12:00Z');
    for(let i=6;i>=0;i--){const at=new Date(today-i*864e5),key=at.toISOString().slice(0,10);
      days.push({date:at.toLocaleDateString('de-DE',{timeZone:'UTC',weekday:'short'}),key,meters:runs.reduce((total,r)=>total+(day(r.am)===key?r.meter:0),0)});}
    const largest=Math.max(1000,...days.map(x=>x.meters));
    return section('Deine letzten sieben Tage','<div class="p696-week-chart">'+days.map(x=>'<div title="'+niceDay(x.key)+'"><b>'+km(x.meters)+'<small> km</small></b><i aria-hidden="true" style="height:'+Math.max(2,Math.round(42*x.meters/largest))+'px"></i><span>'+esc(x.date)+'</span></div>').join('')+'</div>');
  }
  // Der Server liefert nur das aktuell sichtbare Ziel. Beide Anzeigen nutzen denselben Stand.
  function teamZahl(stand){
    if(!stand||!Number.isFinite(stand.meter)||!(stand.ziel>0))return '<p>Der Kilometerstand ist gerade nicht verfügbar.</p>';
    const meter=stand.meter,ziel=stand.ziel,prozent=Math.min(100,Math.floor(meter*1000/ziel)/10);
    return (stand.stufe?'<small class="p696-etappe">Stufe '+esc(stand.stufe)+'</small>':'')+
      '<div class="p696-total">'+fmt(Math.floor(meter/10)/100,2)+' <small>km</small></div>'+
      '<p>von '+km(ziel)+' Mannschaftskilometern</p><progress max="100" value="'+prozent+'" aria-label="Gemeinsames Laufziel"></progress>'+
      '<small class="p696-proz" style="--run-pct:'+prozent+'%">'+fmt(prozent,1)+' %'+(meter>=ziel?' · Ziel erreicht':'')+'</small>'+duellHtml(stand)+serieHtml(stand);
  }
  /* 0.99.293: Mannschaftsduell (ohne Namen) und eigene Wochenserie aus p696_teamstand */
  function duellHtml(stand){
    const t=Array.isArray(stand?.teams)?stand.teams.filter(x=>x&&(x.team==='1'||x.team==='2')):[];
    if(t.length<2)return '';
    const a=t.find(x=>x.team==='1')||{},b=t.find(x=>x.team==='2')||{},ma=Number(a.meter)||0,mb=Number(b.meter)||0,sum=ma+mb;
    const anteil=sum>0?Math.round(ma*1000/sum)/10:50,vorn=ma===mb?'':(ma>mb?'Erste':'Zweite');
    return '<div class="p696-duell" aria-label="Mannschaftsduell"><div class="p696-duell-kopf"><span>Erste</span><b>Mannschaftsduell</b><span>Zweite</span></div>'+
      '<div class="p696-duell-balken"><i style="width:'+anteil+'%"></i></div>'+
      '<div class="p696-duell-zahlen"><span>'+km(ma)+' km · '+fmt(Number(a.laeufer)||0)+' Läufer</span><span>'+km(mb)+' km · '+fmt(Number(b.laeufer)||0)+' Läufer</span></div>'+
      (vorn?'<small class="p696-duell-vorn">'+vorn+' liegt '+km(Math.abs(ma-mb))+' km vorn</small>':'<small class="p696-duell-vorn">Gleichstand</small>')+'</div>';
  }
  function serieHtml(stand){
    const s=stand?.serie;if(!s||!Number.isFinite(s.wochen))return '';
    const fehlt=Math.max(0,(Number(s.noetig)||2)-(Number(s.diese_woche)||0)),schutz=Number(s.schutz)||0;
    const text=fehlt>0?'Noch '+fehlt+(fehlt===1?' Lauf':' Läufe')+' diese Woche für deine Serie.':'Diese Woche ist geschafft.';
    return '<div class="p696-serie"><b>'+fmt(s.wochen)+(s.wochen===1?' Woche':' Wochen')+' in Serie</b>'+
      (schutz>0?'<span class="p696-schutz">'+schutz+'× Serienschutz</span>':'')+'<small>'+text+' Alle 3 Wochen gibt es einen Serienschutz für eine verpasste Woche.</small></div>';
  }
  function teamAnzeige(stand){return '<div class="p696-teamzahl">'+teamZahl(stand)+'</div>';}
  function farbe(el,stand){if(el)el.dataset.laufstufe=String(stand?.stufe||1);}
  let homeModel=null;
  const socialAnsichten=new WeakMap();
  function gemeinsamHtml(view,stand){
    return typeof P696Gemeinsam==='undefined'?'':P696Gemeinsam.html(view,stand);
  }
  // In Spielrunden zeigt der Club diese alten Bestenlisten nicht, und auf der Startseite im Bereich Gesundheit ist ihr Platz ausgeblendet.
  // Der Abruf ist der teuerste der App (am Ende einer vollen Runde über eine Sekunde, alle 15 Sekunden): nur holen, wenn ihn jemand sieht.
  function gemeinsamGesehen(stand){
    if(!stand?.spiel)return true;
    return !(dlg?.open&&d?.id===stand.id)&&document.getElementById('panel-home')?.dataset.bereich!=='gesundheit';
  }
  async function gemeinsamLaden(stand){
    if(!gemeinsamGesehen(stand))return;
    if(typeof P696Gemeinsam!=='undefined'&&(stand?.teilnahme&&stand.darf||stand?.admin))await P696Gemeinsam.refresh(stand);
  }
  function gemeinsamBinden(host,stand,callback){
    if(typeof P696Gemeinsam!=='undefined')P696Gemeinsam.bind(host,stand,callback,msg);
  }
  function gemeinsamAnsicht(host,view,stand,callback){
    const wrapper=host?.querySelector('[data-gemeinsam-slot]');
    if(!wrapper)return;
    const html=gemeinsamHtml(view,stand);
    if(socialAnsichten.get(wrapper)===html)return;
    socialAnsichten.set(wrapper,html);
    wrapper.innerHTML=html;gemeinsamBinden(host,stand,callback);
  }
  let teamTimer=0,teamAbfrage=false;
  async function liveKilometer(dialogOnly=false){
    if(teamAbfrage||document.hidden||!navigator.onLine)return;
    const uid=me(),entry=document.getElementById('p696entry');
    if(entry?.dataset.end&&Date.parse(entry.dataset.end)<=Date.now())entry.remove();
    const banner=!dialogOnly&&queuedHome!==uid&&uid&&entry?.isConnected&&entry.dataset.owner===uid&&entry.offsetWidth?entry:null;
    const club=uid&&dlg?.open&&viewOwner===uid&&(tab==='team'||tab==='lauf'&&T.state().active)&&!offline&&(d?.darf||d?.admin)?d:null;
    const ids=new Set([banner?.dataset.challenge,club?.id].filter(Boolean));
    if(!ids.size){if(dialogOnly||queuedHome===uid)return;clearInterval(teamTimer);teamTimer=0;return;}
    teamAbfrage=true;
    try{
      for(const id of ids){
        const model=club?.id===id?club:homeModel?.id===id?homeModel:null;
        const [stand]=await Promise.all([rpc('p696_teamstand',{c:id}),gemeinsamLaden(model).catch(()=>{})]);
        if(me()!==uid||!navigator.onLine)return;
        if(!stand){if(banner?.dataset.challenge===id)banner.remove();if(club?.id===id&&d===club&&dlg?.open)await refresh(id);continue;}
        if(!Number.isFinite(stand.meter)||!(stand.ziel>0))continue;
        if(banner?.isConnected&&banner.dataset.challenge===id&&queuedHome!==uid&&banner.dataset.role===role()){
          const n=banner.querySelector('.p696-teamzahl');if(n&&JSON.stringify(homeModel?.stand)!==JSON.stringify(stand))n.innerHTML=teamZahl(stand);
          if(homeModel)homeModel.stand=stand;
          farbe(banner,stand);
          if(model)gemeinsamAnsicht(banner,'home',model,recheckHome);
        }
        if(club?.id===id&&dlg?.open&&d===club&&viewOwner===uid){
          d.stand=stand;farbe(dlg,stand);gemeinsamAnsicht(dlg,tab,d,refresh);
          const hero=dlg.querySelector('.p696-hero .p696-teamzahl');if(hero)hero.innerHTML=teamZahl(stand);
          const rest=dlg.querySelector('[data-laufrest]');if(rest)rest.textContent=km(Math.max(0,stand.ziel-stand.meter));
          const weg=dlg.querySelector('[data-laufweg]');if(weg)weg.innerHTML=teamWeg(stand);
        }
      }
    }catch(e){/* Beim nächsten Abruf erneut versuchen. */}finally{teamAbfrage=false;}
  }
  window.addEventListener('sv-health-open',()=>{
    const entry=document.getElementById('p696entry');
    if(entry?.dataset.owner!==me()||entry.dataset.role!==role())return;
    teamTicker();
    if(Date.now()-homeAt>15000){void recheckHome();return;}
    if(entry.dataset.ranks==='pending'&&homeModel){
      delete entry.dataset.ranks;
      const model=homeModel,owner=me();
      void gemeinsamLaden(model).then(()=>{
        if(owner!==me()||!entry.isConnected||entry.dataset.role!==role()||homeModel!==model||!navigator.onLine)return;
        gemeinsamAnsicht(entry,'home',model,recheckHome);
        entry.querySelector('[data-gemeinsam-slot]')?.removeAttribute('aria-busy');
      });
    }
  });
  function teamTicker(){if(!teamTimer)teamTimer=setInterval(liveKilometer,15000);}
  function teamWeg(stand){
    if(!stand)return '';
    const meter=stand.meter,ziel=stand.ziel;
    const marken=[...new Set([100000,200000,300000,400000,500000,600000].filter(n=>n<ziel).concat(ziel))];
    return '<div class="p696-marks">'+marken.map(n=>'<span class="'+(n<=meter?'on':'')+'">'+km(n)+'</span>').join('')+'</div><p>'+
      (meter>=ziel?'Das Team hat das Ziel erreicht.':'Noch '+km(ziel-meter)+' km bis zum gemeinsamen Ziel.')+'</p>';
  }
  function dashboard(){
    const t=d.team||{},stand=d.stand,remaining=stand?km(Math.max(0,stand.ziel-stand.meter)):'…',days=Math.max(0,(Date.parse(d.ende)-Date.now())/864e5);
    let h='<article class="p696-hero"><div class="p696-kicker">SV/BSC MÖRLENBACH</div><h2>'+esc(d.name)+'</h2>'+
      ((d.darf||d.admin)?teamAnzeige(stand):'')+(d.start?'<p class="p696-frist">bis '+esc(deadline(d.ende))+'</p>':'')+'</article>';
    if((d.wahl||[]).length>1)h+=select('Challenge','challenge',d.wahl.map(k=>[k.id,k.name]),d.id)+action('wechsel','Challenge anzeigen');
    if(d.teilnahme&&!d.darf)return h+section('Deine Teilnahme','<p>Deine Teilnahme ist derzeit gesperrt. Du kannst deine eigenen Daten exportieren oder löschen.</p>'+action('export','Meine Daten exportieren')+action('austreten','Teilnahme löschen'));
    if(!d.teilnahme){
      if(clubBesuch()){
        h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>')+rewards()+
          '<div class="p696-actions">'+(d.darf&&Date.now()<Date.parse(d.ende)?action('tab/lauf','Zum Laufstart',true):'')+action('tab/puls','Zum Teamtreff')+action('tab/profil','Mein Laufprofil')+'</div>';
        return h;
      }
      h+=beitritt();
      return h;
    }
    const setup=setupMoeglich();
    if(setup)h=laufSetup()+h;
    const runAction=T.state().run?action('tab/lauf','Zum offenen Lauf',true):setup?'':Date.now()>Date.parse(d.ende)?action('tab/profil','Meine Läufe ansehen',true):action('tab/lauf','Zur Startlinie',true);
    const invites=typeof P696Club==='undefined'?0:(d.treffen||[]).filter(t=>!t.dabei&&P696Club.round?.(d,t.id)?.eingeladen).length;
    h+='<div class="p696-actions">'+runAction+(!d.jugendschutz&&activePeriod(d)?action('tab/pack',invites?'Run Club · '+invites+(invites===1?' Einladung':' Einladungen'):'Run Club · Gemeinsam laufen'):'')+'</div>'+personalWeek()+weekChart()+
      '<div class="p696-stats">'+stat(fmt(t.aktive),'aktive Spieler')+stat(fmt(t.anzahl),'bestätigte Läufe')+stat('<span data-laufrest>'+remaining+'</span>','km bis zum Ziel')+stat(fmt(Math.ceil(days)),'Tage übrig')+'</div>';
    h+=section('Unser Weg','<div data-laufweg>'+teamWeg(stand)+'</div>');
    h+=rewards()+seasonRecap();
    return h+(d.jugendschutz?'':podium());
  }
  function beitritt(){
      if(d.jugendschutz)return '';
      // 0.99.610 Stufe 3: In Spielrunden meldet man sich mit der Einwilligung 696-2 im Club an (spielschicht.js), nie über den alten Weg.
      if(spielRunde())return tab==='team'?'':section('Winterrunde','<p>Die Anmeldung findest du im Club.</p>'+action('tab/team','Zum Club',true));
      else if(d.darf&&d.start&&Date.now()<Date.parse(d.ende))return section('Mitlaufen', '<p>Die Teilnahme ist freiwillig. Nach dem Beitritt kannst du hier GPS freigeben oder deine Sportuhr verbinden. Deine bestätigten Kilometer zählen zum Teamziel.</p><p>'+(d.jugendschutz?'Die Standortdaten dienen zur Distanzmessung. Der Verein speichert keine GPS-Spur von dir.':'Die Vereinsleitung kann deine GPS-Spur bei einer offenen Laufprüfung einsehen. Für deine GPS-Spuren und die einzelnen Messwerte beim gemeinsamen Laufbandtraining gilt ab Laufende eine Frist von '+(d.tage===1?'einem Tag':esc(d.tage)+' Tagen')+'. Danach endet der Zugriff. Der nächste stündliche Löschlauf entfernt die Messdaten.')+'</p><p>Du kannst deine Daten exportieren und deine Teilnahme jederzeit löschen.</p>'+
        check('consent',d.jugendschutz?'Ich möchte an dieser Challenge teilnehmen und stimme der Verarbeitung meiner Laufdaten zu.':'Ich stimme der Verarbeitung meiner Lauf- und Standortdaten für diese Challenge zu.',false)+(d.jugendschutz?'<p>Deine Läufe bleiben für andere Spieler verborgen. Deine Kilometer zählen zum Mannschaftsziel.</p>':check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',false)+check('pack','Meine Strecke für gemeinsame Abschnitte abgleichen',false))+action('beitritt','An der Challenge teilnehmen',true));
      else return section('Teilnahme', '<p>'+(!d.start?'Die Vereinsleitung legt zuerst den Start fest.':d.darf?'Die Teilnahme ist abgeschlossen.':'Diese Challenge ist für freigeschaltete Spieler der ausgewählten Mannschaften.')+'</p>');
  }
  function clubEinstieg(id){
    const titel={lauf:'Dein Lauf',locker:'The Locker',profil:window.__SVBC_USER?.name||'Mein Laufprofil'};
    const text={lauf:'Nach dem Beitritt kannst du deinen ersten GPS-Lauf starten. Deine Sportuhr kannst du gleich hier verbinden.',
      locker:'Mit deiner Teilnahme starten die Wochenaufgaben und deine Sammlung.',
      profil:'Nach deinem Beitritt kannst du im Club kommentieren und andere anfeuern. Einen Lauf brauchst du dafür nicht.'};
    let angebot=beitritt();
    if(!d.darf&&!d.jugendschutz&&d.id==='00000000-0696-4000-8000-000000000001')
      angebot=section('Eigene Teilnahme','<p>Für den Beitritt prüft die Leitung die Kaderzuordnung oder den Leitungszugang.</p>');
    return '<div class="p696-kicker">696 RUN CLUB</div><h2>'+esc(titel[id])+'</h2><p>'+text[id]+'</p>'+angebot;
  }
  function runMap(points,options={}){
    return window.P696RunMap?.render(points,{theme:'dark',height:218,trackColor:trailColor(),...options})||'';
  }
  function courseGuide(){
    const routes=window.P696RunMap?.routes;
    if(!routes?.length)return '';
    const route=routes[course]||routes[0];
    return '<details class="p696-courses"><summary>Streckenvorschläge in Mörlenbach</summary>'+
      select('Strecke ansehen','strecke',routes.map((r,i)=>[i,r.title+' · '+km(r.meters)+' km']),course)+
      '<div class="p696-map-frame" id="p696course">'+runMap(route.points)+'</div></details>';
  }
  function uhrQuellen(){
    const os=window.Capacitor?.getPlatform?.();
    if(os==='ios')return 'Apple Health liefert Läufe, die mit der Apple Watch aufgezeichnet wurden.';
    if(os==='android')return 'Health Connect unterstützt hier Lauftrainings aus Samsung Health, Fitbit und Google Fit.';
    return 'Unterstützt werden die Apple Watch auf dem iPhone sowie Samsung Health, Fitbit und Google Fit über Health Connect ab Android 14.';
  }
  const setupKey=(uid,c)=>'sv696/einrichtung/'+uid+'/'+c;
  let gpsGeprueft='',anleitungStatus=null,setupTimer=0,stopGpsWatch;
  function setupMoeglich(){
    return !!(d?.teilnahme&&d.darf&&d.start&&Date.now()<Date.parse(d.ende)&&!T.state().run);
  }
  function anleitungOffen(){
    const key=setupKey(me(),d.id);
    if(anleitungStatus?.key===key&&anleitungStatus.seit===d.mitglied_seit)return anleitungStatus.offen;
    try{return !d.mitglied_seit||localStorage.getItem(key)!==d.mitglied_seit;}catch(e){return true;}
  }
  function anleitungSetzen(offen){
    const key=setupKey(me(),d.id);
    anleitungStatus={key,seit:d.mitglied_seit,offen};
    try{if(offen)localStorage.removeItem(key);else if(d.mitglied_seit)localStorage.setItem(key,d.mitglied_seit);}catch(e){}
  }
  function laufSetup(){
    const offen=anleitungOffen(),aktiv=!!autoOption(me(),d.id),watch=!!T.bridge('Project696Health');
    const native=T.bridge('Project696Gps')||T.bridge('BackgroundGeolocation');
    const einmal=typeof navigator.geolocation?.getCurrentPosition==='function';
    const gps=!!native||einmal&&typeof navigator.geolocation?.watchPosition==='function';
    const geprueft=gpsGeprueft===setupKey(me(),d.id);
    const start=activePeriod(d)&&gps?(gpsPending===openGeneration?'<button type="button" class="p696-btn primary" disabled>Standort wird gesucht …</button>':action('start',geprueft?'Loslaufen':'GPS aktivieren und loslaufen',true)):'';
    const uhr=aktiv?'<details data-uhr-menue="'+esc(setupKey(me(),d.id)+'/'+tab)+'"><summary>Uhrenabgleich eingeschaltet</summary>'+uhrEinstellung()+'</details>':
      action(watch?'uhrverbinden':'uhrhilfe',watch?'Sportuhr verbinden':'Sportuhr einrichten');
    const status='<p data-gps-access hidden role="status">Für die Laufstrecke in den App-Einstellungen unter Standort „Genau“ und „Bei Nutzung der App“ wählen.</p><p id="p696fix" role="status">'+esc(fixMessage)+'</p>';
    let body;
    if(offen){
      const standort=einmal?action('gpsfreigabe',geprueft?'Standort erneut prüfen':'GPS freigeben'):'';
      body='<ol class="p696-setup-list"><li><div><b>Standort freigeben</b><p>'+
        (einmal?'Erlaube den genauen Standort. Dabei startet noch kein Lauf.':gps?'Dein Handy fragt beim Laufstart nach dem genauen Standort.':'Öffne den Club auf einem Handy mit GPS.')+
        (window.Capacitor?.getPlatform?.()==='android'?' Wähle „Genau“ und „Bei Nutzung der App“.':window.Capacitor?.getPlatform?.()==='ios'?' Wähle „Beim Verwenden der App“ und aktiviere „Genauer Standort“.':'')+
        '</p>'+standort+status+'</div></li><li><div><b>Mit Sportuhr laufen <small>Optional</small></b><p>'+
        (watch?'Erlaube den Zugriff auf deine Lauftrainings.':'Für Uhrenläufe brauchst du eine Vereins-App mit Uhrenanbindung.')+'</p>'+uhr+'</div></li></ol>'+start;
    }else{
      body='<div class="p696-actions">'+start+uhr+'</div>'+status;
    }
    const hinweis=start&&!native?'<p class="p696-displayhinweis">Beim Lauf im Browser muss das Display anbleiben. Die App hält es für dich an, sperr das Handy bitte nicht. Musik und andere Apps im Hintergrund gehen mit der Store-App.</p>':'';
    return '<section class="p696-start-card p696-setup" aria-label="Lauf einrichten"><h3>'+(offen?'Vor deinem ersten Lauf':'Dein Laufstart')+'</h3>'+body+hinweis+
      '<button type="button" class="p696-setup-toggle" data-go="anleitung" aria-expanded="'+offen+'">'+(offen?'Anleitung schließen':'Einrichtung ansehen')+'</button></section>';
  }
  function uhrEinstellung(){
    const plugin=T.bridge('Project696Health');
    if(!plugin)return '<p>'+uhrQuellen()+' Dafür brauchst du eine Vereins-App mit Uhrenanbindung.</p>';
    const aktiv=!!autoOption(me(),d.id);
    const vorbei=Date.now()>=Date.parse(d.ende);
    let knoepfe=aktiv||vorbei?action('health','Frühere Läufe auswählen'):action('uhrverbinden','Sportuhr verbinden',true);
    if(aktiv)knoepfe+=action('autoaus','Uhrenabgleich ausschalten');
    return '<p>'+uhrQuellen()+'</p>'+(aktiv&&!vorbei?'<p>Neue Läufe werden beim Öffnen des Laufclubs abgeglichen.</p>':'')+knoepfe;
  }
  function tracker(){
    if(spielRunde())return spTracker();
    const {run,active,signal}=T.state();
    const same=run?.c===d.id;
    const ended=same&&!active&&Date.now()>=T.recordingLimit(run,d.ende);
    let h='<div class="p696-kicker">696 RUN CLUB</div><h2>'+(same?(active?'Unterwegs':'Lauf pausiert'):'Dein Lauf')+'</h2>';
    if(!run&&lastReceipt?.owner===me()&&lastReceipt.c===d.id){
      const match=(d.meine||[]).find(x=>x.quelle===lastReceipt.source&&Math.abs(Date.parse(x.am)-Date.parse(lastReceipt.start))<1000);
      if(match){
        const credited=match.status==='verified';
        h+='<article class="p696-result"><div class="p696-kicker">Im Ziel · '+stateLabel(match.status)+'</div><h3>'+km(match.meter)+' km</h3><p>'+esc(sources[match.quelle])+' · '+clock(match.zeit)+' in Bewegung'+(credited?' · '+fmt(Number(match.basis)+Number(match.bonus),2)+' Lauf-XP':'')+'</p>'+
          (!credited&&match.gruende?.length?'<p>'+esc(match.gruende.join(' · '))+'</p>':'')+
          (match.id?action('laufeintrag/'+match.id,'Lauf im Profil ansehen'):action('tab/profil','Zum Profil'))+'</article>';
      }else if(queue.some(r=>r.data.quelle===lastReceipt.source&&r.data.beginn===lastReceipt.start)){
        h+='<article class="p696-result"><div class="p696-kicker">Im Ziel</div><h3>Lauf gespeichert</h3><p>Die Aufzeichnung liegt auf diesem Gerät und wartet auf die Übertragung.</p></article>';
      }
    }
    if(offline)h+='<p class="p696-offline">Offline · Gespeicherte Läufe werden mit der nächsten Verbindung übertragen.</p>';
    if(same){h+='<div id="p696route" class="p696-map-frame"></div><div class="p696-instrument"><span class="p696-state" role="status">'+(active?(run.data.punkte.length?'Aufzeichnung läuft':'Warte auf Standort'):'Pausiert')+'</span><strong id="p696dist">'+km(run.preview)+'</strong> km<div id="p696live"></div></div>'+
      (active&&!T.bridge('Project696Gps')&&!T.bridge('BackgroundGeolocation')?'<p>'+(T.state().wach?'Das Display bleibt während des Laufs an.':'Lass das Display an.')+' Wechselst du die App oder sperrst das Handy, misst der Browser nicht und diese Zeit zählt nicht. Nach 15 Minuten ohne Bewegung endet dein Lauf von selbst.</p>':'')+
      '<p id="p696gps">'+esc(signal)+'</p><div class="p696-actions">'+(active?action('pausieren','Pause',true):ended?'':action('start','Fortsetzen',true))+(run.data.punkte.length>1?action('fertig',ended?'Lauf speichern':'Lauf beenden',ended):'')+(!active?action('verwerfen','Verwerfen'):'')+'</div>';
    }else if(run)h+='<p>Für eine andere Challenge ist noch ein Lauf geöffnet.</p>'+action('laufwechsel','Zum offenen Lauf',true);
    else if(!d.start||Date.now()<Date.parse(d.start)||Date.now()>Date.parse(d.ende))h+='<p>'+(!d.start?'Der Start steht noch nicht fest.':Date.now()<Date.parse(d.start)?'Start am '+date(d.start):'Der Aufzeichnungszeitraum ist beendet.')+'</p>';
    if(setupMoeglich()){
      h+=laufSetup();
      if(activePeriod(d))h+='<details class="p696-courses"><summary>Laufband</summary>'+(P696Devices.available()?'<p>Laufband mit Bluetooth: verbinden, dann misst die App mit.</p>'+action('band','Laufband verbinden'):'')+'<p>Ohne Bluetooth: Trag Strecke und Zeit selbst ein und mach ein Foto vom Display. Das zählt, sobald die Vereinsleitung es bestätigt hat.</p>'+action('handlauf','Laufband ohne Bluetooth eintragen')+'</details>'+courseGuide();
    }else if(!run&&d.teilnahme&&d.darf&&Date.now()>=Date.parse(d.ende))h+=section('Meine Sportuhr',uhrEinstellung());
    if(same||!run&&activePeriod(d))h+='<details class="p696-courses"><summary>Kilometerfeedback</summary>'+check('hoeren','Kilometer ansagen',inputCache.get('hoeren'))+check('vibrieren','Kurz vibrieren',inputCache.get('vibrieren'))+'</details>';
    return h+warteschlange();
  }
  function warteschlange(){
    if(spielRunde()){
      // Hier steht nur, was wirklich noch nicht übertragen ist. Doppeltes und zu Kurzes löscht der Abgleich selbst (tracker.js, sync).
      const offen=queue.filter(r=>!T.doppelt(r));if(!offen.length)return '';
      return '<section class="p696sp-warteliste" data-warteliste><h3>Noch nicht übertragen</h3>'+offen.map(r=>{const m=Number(r.preview||r.data.meter)||0;
        return '<div class="p696sp-k"><b>Lauf vom '+esc(date(r.data.beginn))+(m?' · '+km(m)+' km':'')+'</b><p>'+(r.abgelehnt||r.phase==='conflict'?'Der Server nimmt diesen Lauf nicht an: '+esc(r.error||'Grund unbekannt.'):'Er liegt sicher auf diesem Gerät und wird übertragen, sobald du Netz hast.')+'</p>'+
          (r.abgelehnt||r.phase==='conflict'?'<button type="button" class="p696sp-textknopf" data-go="entfernen/'+esc(r.id)+'">Von diesem Gerät löschen</button>':'')+'</div>';}).join('')+
        (offen.some(r=>r.phase==='queued')?action('sync','Jetzt übertragen'):'')+'</section>';
    }
    return !queue.length?'':section('Auf diesem Gerät',queue.map(r=>'<p>'+esc(date(r.data.beginn))+' · '+(r.phase==='conflict'?'Prüfung nötig · ':'')+esc(r.error||'Wartet auf Übertragung')+'</p>'+action('entfernen/'+r.id,'Lokalen Eintrag verwerfen')).join('')+(queue.some(r=>r.phase==='queued')?action('sync','Erneut übertragen'):''));
  }
  // Aufzeichnen in Spielrunden (510, Lukas 23.12.2026): keine Pause. Vor dem Start ein Blatt mit zwei Schaltern, unterwegs nur „Beenden“ mit Nachfrage,
  // danach das Ziel. Zeit = Ende minus Beginn, Lücken zählen mit der Luftlinie (E.strecke, maßgeblich ist p696_strecke auf dem Server).
  // Grenzen kommen aus den Spielwerten vom Server; offline gilt, was zuletzt auf diesem Gerät ankam.
  let spielwerte=null,werteHolen='';
  const werteKey=c=>'sv696/werte/'+c;
  function laufWerte(){
    if(spielwerte?.c===d.id)return spielwerte.w;
    let w={};try{w=JSON.parse(localStorage.getItem(werteKey(d.id)))||{};}catch(e){}
    const c=d.id,uid=me();
    if(!offline&&navigator.onLine&&werteHolen!==c){
      werteHolen=c;
      void rpc('p696_spiel',{c,aktion:'regeln',p:{}}).then(r=>{
        if(!r?.werte||uid!==me())return;
        spielwerte={c,w:r.werte};
        try{localStorage.setItem(werteKey(c),JSON.stringify(Object.fromEntries(['tempo_pruefen','einheit_meter','tempo_kurz_ab','tempo_lang_ab','tempo_kurz','tempo_lang','dauer_schnitt','dauer'].map(k=>[k,r.werte[k]]))));}catch(e){}
        live();vorherZeigen();
      }).catch(()=>{werteHolen='';});
    }
    return w;
  }
  const einheitMeter=()=>Number(P696Spiel.state?.(d)?.werte?.einheit_meter||laufWerte().einheit_meter)||3000;
  const messApp=()=>!!(T.bridge('Project696Gps')||T.bridge('BackgroundGeolocation'));
  // iPhone und iPad, auch die Vereins-App ohne eigenes GPS-Modul: gesperrt wird nicht gemessen
  const istIphone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||window.Capacitor?.getPlatform?.()==='ios'||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
  const displayHinweis=()=>messApp()?'':/Android/i.test(navigator.userAgent)?'Lass das Display an. Gesperrt misst das Handy im Browser nicht.':'Lass das Display an. Das iPhone misst im Hintergrund nicht.';
  const zeilenKnopf=(go,titel,text)=>'<button type="button" class="p696sp-zeilenknopf" data-go="'+esc(go)+'"><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  const schalter=(name,titel,text,an)=>'<label class="p696sp-schalter"><span><b>'+esc(titel)+'</b><small>'+esc(text)+'</small></span><input type="checkbox" role="switch" name="'+name+'" '+(an?'checked':'')+'></label>';
  function spTracker(){
    const {run,active,signal,startet}=T.state(),same=run?.c===d.id;
    let h=offline&&laedt?'<p class="p696sp-leise klein" role="status">Deine Runde wird geladen.</p>':offline?'<p class="p696-offline">Offline. Gespeicherte Läufe werden mit der nächsten Verbindung übertragen.</p>':'';
    if(!run)h+=spErgebnis();
    if(same)h+=spLauf(run,active,signal,startet);
    else if(run)h+='<p>Für eine andere Runde ist noch ein Lauf geöffnet.</p>'+action('laufwechsel','Zum offenen Lauf',true);
    else if(!activePeriod(d))h+='<p>'+(!d.start?'Der Start steht noch nicht fest.':Date.now()<Date.parse(d.start)?'Start am '+date(d.start):'Der Aufzeichnungszeitraum ist beendet.')+'</p>';
    else h+=spBereit();
    return h+warteschlange();
  }
  function spBereit(){
    const gps=messApp()||typeof navigator.geolocation?.watchPosition==='function',uhr=!!autoOption(me(),d.id);
    return '<div id="p696hier" class="p696-map-frame p696sp-laufkarte wartet" data-hier></div>'+
      '<section class="p696-setup p696sp-bereit" aria-label="Lauf starten"><div id="p696vorher" class="p696sp-vorher" aria-label="Was dieser Lauf bringt">'+spVorher()+'</div>'+
        (gps?action('start','Loslaufen',true):'<p>Zum Aufzeichnen brauchst du ein Handy mit GPS.</p>')+
        '<p data-gps-access hidden role="status">Für die Laufstrecke in den Einstellungen unter Standort „Genau“ und „Beim Verwenden der App“ wählen.</p><p id="p696fix" role="status">'+esc(fixMessage)+'</p>'+
      '</section><div data-karte-fehlt hidden></div>'+
      '<div class="p696sp-mehr"><p class="p696sp-lbl">Mehr</p><div class="p696sp-zeilen">'+zeilenKnopf(uhr?'uhrblatt':T.bridge('Project696Health')?'uhrverbinden':'uhrhilfe','Uhrenabgleich',uhr?'Eingeschaltet':T.bridge('Project696Health')?'Sportuhr verbinden':'Sportuhr einrichten')+zeilenKnopf('bandblatt','Laufband','Mit Bluetooth oder mit einem Foto vom Display')+'</div></div>';
  }
  // Vor dem Start: Warnkasten zur Testphase mit Haken (Lukas, 23.12.2026: muss unübersehbar sein), zwei Schalter, ein Hauptknopf
  const PARALLEL='sv696/parallel';
  function startBlatt(){
    const uid=me(),key='sv696/ansage/'+uid;let ansage=false;try{ansage=localStorage.getItem(key)==='1';}catch(e){}
    const iphone=istIphone()&&!messApp(),display=iphone?'':displayHinweis();  // Am iPhone steht der Satz im Warnkasten
    let parallel=false;try{parallel=localStorage.getItem(PARALLEL)==='1';}catch(e){}
    const sub=sheet('Vor dem Start','<label class="p696sp-parallel"><input type="checkbox" name="parallel" '+(parallel?'checked':'')+'><span><b>Ich nehme parallel auf</b><small>Speichere am Ende nur eines von beiden.</small></span></label>'+
      (display?'<div class="p696sp-plausi warn"><b aria-hidden="true">!</b><span>'+esc(display)+'</span></div>':'')+
      schalter('ansage','Kilometer ansagen','Mit Stimme und Vibration',ansage)+
      schalter('zeigen','Für andere sichtbar, solange ich laufe','Unter „Gerade unterwegs“, nie mit Ort oder Tempo',false),async f=>{
      if(!f.parallel)throw new Error('Setz zuerst den Haken bei „Ich nehme parallel auf“.');
      const hear=!!f.ansage;try{localStorage.setItem(key,hear?'1':'0');}catch(e){}
      // Noch im Tipp sprechen, sonst sperrt das iPhone die Stimme für den ganzen Lauf
      if(hear)T.sagen('Los geht es');
      sub.querySelector('[role=status]').textContent='Standort wird gesucht …';
      const challenge=d,seq=openGeneration,aktuell=()=>dlg.open&&seq===openGeneration&&me()===uid&&d?.id===challenge.id&&d.mitglied_seit===challenge.mitglied_seit;
      if(!activePeriod(d))throw new Error('Die Runde ist gerade nicht offen.');
      if(!messApp())await T.position();
      if(!aktuell()||!sub.open)return;
      lastReceipt=null;notice='';
      await T.start(offline?{...challenge,spiel:true}:challenge,{hear,vibrate:hear,zeigen:!!f.zeigen,grenze:laufWerte().tempo_pruefen});
    },'Loslaufen');
    // Der Warnkasten steht über allem, auch über der Überschrift. Loslaufen geht erst mit Haken, gemerkt je Gerät.
    sub.querySelector('form').insertAdjacentHTML('afterbegin','<div class="p696sp-warnung" role="note"><b>Wichtig: Nimm parallel mit Uhr oder App auf.</b><span>Die Aufzeichnung ist noch im Test.</span>'+
      (iphone?'<span data-iphone>Bildschirm beim Laufen nicht sperren, sonst fehlen Kilometer. Oder mit Uhr oder Lauf-App aufnehmen und den Screenshot eintragen.</span>':'')+'</div>');
    const haken=sub.querySelector('[name=parallel]'),los=sub.querySelector('button.primary'),stellen=()=>{los.disabled=!haken.checked;};
    haken.addEventListener('change',()=>{stellen();try{localStorage.setItem(PARALLEL,haken.checked?'1':'0');}catch(e){}});stellen();
    sub.ohneNeuladen=true;sub.addEventListener('close',()=>{render();live();},{once:true});
  }
  // Karte nach dem Speichern. „Zählt als Einheit“ nur, wenn der Server die Einheit gezählt hat.
  function spErgebnis(){
    if(lastReceipt?.owner!==me()||lastReceipt.c!==d.id)return '';
    const match=(d.meine||[]).find(x=>x.quelle===lastReceipt.source&&Math.abs(Date.parse(x.am)-Date.parse(lastReceipt.start))<1000);
    if(!match)return queue.some(r=>r.data.quelle===lastReceipt.source&&r.data.beginn===lastReceipt.start)?
      '<article class="p696-result"><div class="p696-kicker">Im Ziel</div><h3>Lauf gespeichert</h3><p>Die Aufzeichnung liegt auf diesem Gerät und wartet auf die Übertragung.</p></article>':'';
    const st=P696Spiel.state?.(d)||{},e=(st.meine||[]).find(x=>x.lauf&&x.lauf===match.id),v=(st.spielverlauf?.eintraege||[]).find(x=>x.lauf&&x.lauf===match.id),ab=einheitMeter();
    const kurz='Zählt für deine Kilometer. Als Einheit zählt ein Lauf ab '+km(ab)+' km.';
    const text=match.status==='rejected'?'Dieser Lauf zählt nicht.':match.status!=='verified'?P696Spiel.pruefText(match.gruende):
      e?.zaehlt===true?'Dein Lauf zählt als Einheit.'+(v?.pack?' Dein Pack wartet auf dem Start.':v?.pack_grund==='tageslimit'?' Dein Lauf-Pack für heute hast du schon.':v?.pack_grund==='wochenlimit'?' Für diese Woche hast du alle Lauf-Packs.':''):
      Number(match.meter)<ab?kurz:'Dein Lauf ist gespeichert und zählt für deine Kilometer.';
    return '<article class="p696-result"><div class="p696-kicker">Im Ziel · '+stateLabel(match.status)+'</div><h3>'+km(match.meter)+' km</h3><p>'+clock(match.zeit)+(match.meter>0?' · '+clock(match.zeit*1000/match.meter)+' min/km':'')+'</p>'+
      '<p>'+esc(text)+'</p>'+action('tab/team','Zum Start',true)+(match.id?'<span hidden data-go="laufeintrag/'+esc(match.id)+'"></span>':'')+'</article>';
  }
  // Ist für Läufe heute oder diese Woche schon alles vergeben? Anderer Sport hat eigene Plätze und zählt hier nicht (525).
  function laufVoll(st){
    const sp=st?.spiel||{},g=sp.grenzen?.lauf;
    return g?{heute:g.heute>=g.tag,woche:g.woche>=g.max}:{heute:(st?.meine||[]).some(x=>x.art!=='sport'&&x.zaehlt&&x.tag===st.heute&&x.status!=='gestrichen'),
      woche:sp.packs_woche_max>0&&(sp.packs_woche||[]).length>=sp.packs_woche_max};
  }
  // Vor dem Loslaufen: freie Plätze der Woche und was ein Lauf bringt. Alle Schwellen kommen vom Server und gelten „unter“ dem Schnitt.
  function spVorher(){
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{},pl=sp.plaetze||{},w=laufWerte();
    if(sp.pause)return '';
    const {heute,woche}=laufVoll(st),plaetze=P696Spiel.plaetzeHtml(sp);
    if(woche||heute)return '<b>'+(woche?'Für diese Woche hast du alle Lauf-Packs.':'Dein Lauf-Pack für heute hast du schon.')+'</b><p>Der Lauf zählt trotzdem für Kilometer, Stempel und Wochenziel.</p>'+plaetze;
    const tempo=!(pl.tempo>=pl.tempo_max),dauer=!(pl.dauer>=pl.dauer_max),kurz=w.tempo_kurz||{},lang=w.tempo_lang||{};
    if(!tempo&&!dauer)return '<b data-schwellen>Diese Woche nur noch Bronze</b>'+plaetze;
    if(!(kurz.silber>0&&w.tempo_kurz_ab>0&&w.dauer?.silber>0))return plaetze;
    const NAME={silber:'Silber',gold:'Gold',legende:'Legende'},teil=(k,ab)=>[tempo&&kurz[k]>0?'unter '+clock(kurz[k])+'/km'+(ab?' (ab\u00a0'+km(w.tempo_kurz_ab)+'\u00a0km)':''):'',dauer&&w.dauer[k]>0?'ab\u00a0'+Math.round(w.dauer[k]/60)+'\u00a0Min.':''].filter(Boolean).join(' oder ');
    const mehr=['gold','legende'].filter(k=>teil(k)).map(k=>'<span>'+NAME[k]+' '+teil(k)+'</span>').join(' ');
    const plus=['silber','gold','legende'].map(k=>lang[k]-kurz[k]),gleich=plus.every(x=>x>0&&x===plus[0]);
    const klein=[tempo&&gleich?'Ab '+km(w.tempo_lang_ab)+' km reichen '+plus[0]+' Sekunden mehr pro km.':tempo&&lang.silber>0?'Ab '+km(w.tempo_lang_ab)+' km gilt für Silber '+clock(lang.silber)+', Gold '+clock(lang.gold)+' und Legende '+clock(lang.legende)+' pro km.':'',
      dauer&&w.dauer_schnitt>0?'Die Zeit zählt bei einem Schnitt unter '+clock(w.dauer_schnitt)+'.':''].filter(Boolean).join(' ');
    return '<b data-schwellen>Silber '+teil('silber',true)+'</b>'+(mehr?'<p class="p696sp-schwellen">'+mehr+'</p>':'')+(klein?'<p class="p696sp-leise klein">'+klein+'</p>':'')+plaetze;
  }
  const vorherZeigen=()=>{const x=dlg?.querySelector('#p696vorher');if(x)x.innerHTML=spVorher();};
  // Balken unterwegs: welches Pack der Lauf gerade bringt und was bis zur nächsten Stufe fehlt. Alle Grenzen kommen vom Server (laufWerte).
  // Er steht immer da (Lukas, 23.12.2026: auf dem Handy fehlte er, weil es an dem Tag schon ein Pack gab). Ohne Pack zählt die Stufe weiter für das Squad-Gold der anderen (470, A22).
  function packZeile(m,s){
    const st=P696Spiel.state?.(d)||{},sp=st.spiel||{},pl=sp.plaetze||{};
    const satz=t=>'<p class="p696sp-packnotiz">'+esc(t)+'</p>';
    if(sp.pause)return satz('Du pausierst gerade. Der Lauf zählt nur für deine Kilometer.');
    const {heute,woche}=laufVoll(st);
    const z=E.packZiel(laufWerte(),m,s,{tempo:!(pl.tempo>=pl.tempo_max),dauer:!(pl.dauer>=pl.dauer_max)});
    if(!z)return satz(offline||!navigator.onLine?'Dein Pack-Stand kommt, sobald du wieder Netz hast.':'Dein Pack-Stand lädt …');
    const name={bronze:'Bronze',silber:'Silber',gold:'Gold',legende:'Legende'},weit=z.rest<950?Math.max(10,Math.ceil(z.rest/10)*10)+' m':fmt(Math.ceil(z.rest/100)/10,1)+' km';
    const text=z.art==='einheit'?(heute||woche?'Noch '+weit+' bis zur Einheit':'Noch '+weit+' bis zum Bronze-Pack'):z.art==='strecke'?'Noch '+weit+' bis '+name[z.naechste]:z.art==='zeit'?'Noch '+Math.ceil(z.rest/60)+' min bis '+name[z.naechste]:
      z.art==='tempo'?'Für '+name[z.naechste]+': Ø unter '+clock(z.rest)+' min/km':'Höchste Stufe erreicht';
    return '<p class="p696sp-packkopf"><span>'+(heute||woche?'Stufe dieses Laufs':'Dein Pack')+'</span><strong'+(z.jetzt?' class="'+z.jetzt+'">Jetzt '+name[z.jetzt]:'>Noch keins')+'</strong></p>'+
      '<div class="p696sp-zielbalken" aria-hidden="true"><span style="width:'+Math.round(Math.min(1,Math.max(0,z.anteil))*100)+'%"></span></div><p><b>'+esc(text)+'</b></p>'+
      (heute||woche?satz((woche?'Für diese Woche hast du alle Lauf-Packs.':'Dein Lauf-Pack für heute hast du schon.')+' Die Stufe zählt für alle, die dich im Squad haben.'):'');
  }
  const rund=(go,txt,art)=>'<button type="button" class="p696sp-rund '+art+'" data-go="'+esc(go)+'">'+esc(txt)+'</button>';
  const imZiel=run=>run.phase==='paused'||!T.state().active&&Date.now()>=T.recordingLimit(run,d.ende);
  // Bleibt der Bildschirm von selbst an, ist nur noch das Sperren ein Problem. Sonst sagt die Zeile, was am iPhone hilft. live() tauscht nur sie aus, die Karte bleibt stehen.
  function wachZeile(){
    const {wach}=T.state(),sonst=displayHinweis();if(!sonst)return '';
    return '<p class="'+(wach?'p696sp-leise klein':'p696sp-hinweis')+'" data-wach="'+(wach?'an':'aus')+'">'+esc(wach?'Dein Bildschirm bleibt an. Sperr ihn nicht, sonst fehlen Kilometer.':
      istIphone()?'Dein Bildschirm kann von selbst ausgehen, dann fehlen Kilometer. Stell am iPhone unter Einstellungen, Anzeige & Helligkeit die automatische Sperre auf „Nie“.':sonst)+'</p>';
  }
  function spLauf(run,active,signal,startet){
    const ziel=imZiel(run),b=ziel&&T.bilanz()||null,m=b?b.m:run.preview||0,s=b?b.sec:T.dauer(run),schnitt=m>50&&s>0?s*1000/m:0,ab=einheitMeter();
    const drei='<div class="p696sp-laufdrei"><div><b id="p696zeit">'+clock(s)+'</b><span>Zeit</span></div><div><b id="p696schnitt">'+(schnitt?clock(schnitt):'0:00')+'</b><span>Ø min/km</span></div>'+
      (ziel?'<div><b>'+(m>=ab?'1':'0')+'</b><span>Einheit</span></div>':'<div><b id="p696jetzt">'+(active&&run.instant?clock(run.instant):'0:00')+'</b><span>aktuell</span></div>')+'</div>';
    const zahl='<div class="p696sp-laufzahl"><strong id="p696dist">'+km(m)+'</strong><span>Kilometer</span></div>';
    const karte='<div id="p696route" class="p696-map-frame p696sp-laufkarte wartet'+(ziel?' ganz':'')+'"></div><div data-karte-fehlt hidden></div>';
    if(ziel){
      const pruef=(art,txt)=>'<div class="p696sp-plausi '+art+'"><b aria-hidden="true">'+(art==='ok'?'✓':'!')+'</b><span>'+esc(txt)+'</span></div>';
      // Fast leer: Das Handy war gesperrt und hat nicht gemessen. Der Screenshot ist dann der bessere Weg (Lukas, 24.12.2026)
      if(T.fastLeer()){
        const blind=Math.max(1,Math.round((run.blind||0)/60)),nichts=m<100||run.data.punkte.length<2;
        return karte+'<div class="p696sp-laufpanel ziel" data-fastleer><p class="p696sp-laufstatus">Im Ziel</p>'+zahl+drei+
          pruef('warn','Hier fehlt viel. '+(blind===1?'Eine Minute':blind+' Minuten')+' lang hat dein Handy nicht gemessen, vermutlich war es gesperrt.')+
          '<button type="button" class="p696-btn primary p696sp-haupt" data-go="screenshot">Screenshot deiner Uhr eintragen</button>'+
          (nichts?'<button type="button" class="p696sp-textknopf" data-go="leer">Schließen</button>':
            '<p class="p696sp-leise klein">Speichere nur eines von beiden. Der Screenshot zählt mit der ganzen Strecke.</p><button type="button" class="p696sp-textknopf" data-go="fertig">Trotzdem '+km(m)+' km speichern</button><button type="button" class="p696sp-textknopf" data-go="verwerfen">Verwerfen</button>')+'</div>';
      }
      const grenze=Number(run.grenze)||4.8,schnell=!!b&&(b.flott||b.zuSchnell>0||s>0&&m/s>grenze);
      let unten;
      if(m<100||run.data.punkte.length<2)unten=pruef('warn','Nichts aufgezeichnet. Es wird nichts gespeichert und nichts geht in die Prüfung.')+'<button type="button" class="p696-btn primary p696sp-haupt" data-go="leer">Schließen</button>'+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Stattdessen Screenshot eintragen</button>';
      else unten=(schnell?pruef('warn','Auffällig schnell. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):b&&b.gemessen<100?pruef('warn','Zu wenig am Stück gemessen. Der Lauf zählt, sobald die Spielleitung ihn bestätigt hat.'):
          m<ab?pruef('warn','Zählt für deine Kilometer. Als Einheit zählt ein Lauf ab '+km(ab)+' km.'):pruef('ok','Plausibel: Tempo und Strecke passen. Der Lauf zählt sofort.'))+
        (b?.bruecken?'<p class="p696sp-leise klein">'+(b.bruecken===1?'Eine Lücke':b.bruecken+' Lücken')+' ohne Messung, als gerade Linie gezählt.</p>':'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-go="fertig">'+(m<ab?'Trotzdem speichern':'Speichern')+'</button>'+
        '<button type="button" class="p696sp-textknopf" data-go="falsch">Falsch aufgezeichnet</button><button type="button" class="p696sp-textknopf" data-go="verwerfen">Verwerfen</button>';
      return karte+'<div class="p696sp-laufpanel ziel"><p class="p696sp-laufstatus">Im Ziel</p>'+zahl+drei+unten+'</div>';
    }
    const status='<p class="p696sp-laufstatus'+(active||startet?'':' pause')+'" role="status">'+(active?(run.data.punkte.length?'Aufzeichnung läuft':'Warte auf Standort'):startet?'Messung startet wieder':'Gerade keine Messung')+'</p>';
    const knoepfe='<div class="p696sp-laufknoepfe">'+(active||startet?'':rund('weiteraufnehmen','Weiter messen','eins'))+rund('beenden','Beenden','zwei')+'</div>';
    return karte+'<div class="p696sp-laufpanel">'+status+zahl+drei+'<div id="p696pack" class="p696sp-packziel">'+packZeile(m,s)+'</div>'+knoepfe+'<p id="p696gps" class="p696sp-leise klein">'+esc(signal)+'</p>'+wachZeile()+'<div id="p696live" hidden></div></div>';
  }
  // „Falsch aufgezeichnet“ und Laufband ohne Bluetooth: weiter zu „Einheit eintragen“, dort ist der Screenshot vorausgewählt
  function zumEintragen(){
    if(offline){msg('Ohne Netz geht das Eintragen nicht. Öffne danach auf dem Start „Einheit eintragen“, heute bis 23:59 Uhr.');return;}
    tab='team';render();dlg.querySelector('.p696-body').scrollTop=0;
    // Das Blatt öffnet erst, wenn der Schutz vor dem Doppeltipp abgelaufen ist (spielschicht.js, blattZu)
    let n=0;const auf=()=>{
      if(!dlg.open||tab!=='team'||dlg.querySelector('.p696-sheet[open]'))return;
      const b=dlg.querySelector('[data-spiel="eintragen"]');if(b)b.click();
      if(!dlg.querySelector('.p696-sheet[open]')&&++n<12)setTimeout(auf,150);
    };auf();
  }
  let sekTakt=0;
  function zeitZeigen(){
    const {run,active}=T.state(),z=dlg?.open&&tab==='lauf'?dlg.querySelector('#p696zeit'):null;
    if(!z||!run?.spiel||run.phase!=='recording'){clearInterval(sekTakt);sekTakt=0;return;}
    const s=T.dauer(run),m=run.preview||0;z.textContent=clock(s);
    dlg.querySelector('#p696schnitt').textContent=m>50&&s?clock(s*1000/m):'0:00';
    const j=dlg.querySelector('#p696jetzt'),alt=Date.now()/1000-(run.data.punkte.at(-1)?.[0]||0);if(j)j.textContent=active&&run.instant&&alt<20?clock(run.instant):'0:00';
    const pz=dlg.querySelector('#p696pack'),neu=packZeile(m,s);if(pz&&pz.dataset.stand!==neu){pz.dataset.stand=neu;pz.innerHTML=neu;}
  }
  // Nach der Anfrage steht hier kein Knopf mehr, sonst fragt man dieselbe Gegend noch einmal an
  let karteAngefragt=null;
  function karteFehlt(p){
    const da=karteAngefragt&&Math.abs(karteAngefragt[0]-p[0])<.1&&Math.abs(karteAngefragt[1]-p[1])<.15;
    return da?'<p class="p696sp-hinweis" role="status">Karte angefragt. Sie kommt meist in wenigen Minuten.</p>':
      '<button type="button" class="p696sp-zeilenknopf" data-go="karteanfragen" data-lat="'+p[0].toFixed(3)+'" data-lon="'+p[1].toFixed(3)+'"><span><b>Karte für deine Gegend anfordern</b><small>Hier gibt es noch keine Straßenkarte.</small></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }
  // Karte zeigen: eigene Laufkarte, wenn es für den Ort eine Region gibt, sonst die Ortskarte mit Spur und „Karte anfragen“
  async function karteZeigen(host,o){
    if(!host)return;
    const p=o.punkt||o.segmente?.flat().at(-1);
    if(!p)return;
    let ok=false;
    if(typeof P696Laufkarte!=='undefined'&&!host.__keineKarte){try{ok=await P696Laufkarte.zeigen(host,o);}catch(_){ok=false;}}
    if(!host.isConnected)return;
    if(!ok){
      host.__keineKarte=true;
      // Vor dem Lauf bleibt das Feld ohne Karte zu, danach nur mit einer Spur. Unterwegs und im Ziel zeichnet die Ortskarte die Spur.
      const spur=host.dataset.hier===undefined&&(!o.ganz||(o.segmente||[]).some(x=>x.length>1));
      host.innerHTML=spur?runMap([],{segments:o.segmente?.length?o.segmente:[[p]],live:!o.ganz}):'';
      const fehlt=host.parentElement?.querySelector('[data-karte-fehlt]');
      if(fehlt&&fehlt.hidden){fehlt.hidden=false;fehlt.innerHTML=karteFehlt(p);}
    }
    host.classList.toggle('wartet',!host.firstChild);
  }
  let hierLetzt=null;
  async function standortZeigen(){
    const host=dlg?.querySelector('[data-hier]');if(!host)return;
    if(hierLetzt&&Date.now()-hierLetzt.t<120000){void karteZeigen(host,{punkt:hierLetzt.p});return;}
    try{
      const st=await navigator.permissions?.query({name:'geolocation'});
      if(st?.state!=='granted'||!navigator.geolocation)return;
      const pos=await new Promise((ok,nein)=>navigator.geolocation.getCurrentPosition(ok,nein,{maximumAge:60000,timeout:8000,enableHighAccuracy:false}));
      hierLetzt={t:Date.now(),p:[pos.coords.latitude,pos.coords.longitude]};
      const h=dlg?.querySelector('[data-hier]');if(h)void karteZeigen(h,{punkt:hierLetzt.p});
    }catch(_){}
  }
  function live(){if(!dlg?.open||tab!=='lauf')return;const {run,signal}=T.state();if(!run)return;
    const set=(id,txt)=>{const el=dlg.querySelector(id);if(el)el.textContent=txt;};
    // Aktiv-XP gibt es nur außerhalb der Spielrunden
    if(!run.spiel)window.svLadeRing?.(dlg.querySelector('#p696live'),run.moving,T.state().active);
    set('#p696dist',km(run.preview));set('#p696gps',signal);
    const wz=dlg.querySelector('[data-wach]');if(wz&&(wz.dataset.wach==='an')!==T.state().wach)wz.outerHTML=wachZeile();
    if(run.spiel&&run.phase==='recording'){zeitZeigen();if(!sekTakt)sekTakt=setInterval(zeitZeigen,1000);}
    set('#p696live',clock(run.moving||0)+' in Bewegung · '+(run.instant?clock(run.instant)+' min/km aktuell':'Warte auf Tempo')+(run.preview?' · Ø '+clock(run.moving*1000/run.preview)+' min/km':''));
    const host=dlg.querySelector('#p696route'),points=run.data.punkte;
    if(host&&host.dataset.count!==String(points.length)){
      const segments=[];
      let prev=null,line;
      for(const p of points){
        if(p[3]>45){prev=null;continue;}
        const st=run.spiel&&prev?E.schritt(prev,p,run.grenze||4.8):null;
        if(!prev||(st?!st.zaehlt&&(st.luecke||st.m/st.dt>7):!E.segment(prev,p))){line=[];segments.push(line);}
        line.push([p[1],p[2]]);prev=p;
      }
      host.dataset.count=String(points.length);
      if(spielRunde()){const letzt=points.length?[points.at(-1)[1],points.at(-1)[2]]:hierLetzt?.p||null;void karteZeigen(host,{segmente:segments,punkt:host.classList.contains('ganz')?null:letzt,ganz:host.classList.contains('ganz')});}
      else host.innerHTML=runMap([],{segments,live:true})||'<p>Deine Laufspur erscheint mit dem ersten Standort.</p>';
    }
  }
  function planner(){
    return '<div class="p696-kicker">Run Club</div><h2>Wer läuft mit?</h2>'+
      ((d.treffen||[]).map(t=>{
        const extra=typeof P696Club!=='undefined'?P696Club.round?.(d,t.id):null;
        const intro=[extra?.eingeladen&&!t.dabei&&'Du bist eingeladen',extra?.privat&&'Private Runde',extra?.ziel&&'Teamziel'].filter(Boolean).join(' · ');
        return section(date(t.am),(intro?'<div class="p696-kicker">'+esc(intro)+'</div>':'')+
          '<strong>'+esc(t.ort)+'</strong><p>'+km(t.km*1000)+' km · '+esc(t.tempo)+' · von '+esc(t.name)+'</p><p>'+esc(t.personen.join(', '))+'</p>'+
          (extra?.ziel?'<p>Für den Patch müssen mindestens zwei von euch die Strecke jeweils schaffen. Dein Lauf zählt mit Zusage und bestätigtem Start bis 30 Minuten vor oder nach dem Termin.</p>':'')+
          (t.dabei?'':'<p>Mit deiner Zusage sehen alle mit Zugang zur Runde deinen Namen.</p>')+
          action((t.dabei?'absagen/':'mitlaufen/')+t.id,t.dabei?'Absagen':'Mitlaufen',!t.dabei))
      }).join('')||'<p>Noch kein Lauf geplant. Wen nimmst du mit?</p>');
  }
  function pulseEvents(){
    if(d.jugendschutz)return '';
    const released=(season.belohnungen||[]).filter(r=>r.freitag).map(r=>({art:'belohnung',am:r.freitag+'T12:00Z',detail:r.titel}));
    const events=[...(scores.ereignisse||[]).filter(r=>r.art!=='belohnung'||!released.length),...released].sort((a,b)=>Date.parse(b.am)-Date.parse(a.am));
    const title={rekord:'Persönlicher Rekord',abzeichen:'Abzeichen',teamrun:'Gemeinsamer Lauf',wochenmvp:'Weekly MVP',meilenstein:'Mannschaftsmeilenstein',belohnung:'Mannschaftsbelohnung'};
    const detail=r=>({
      rekord:km(r.wert)+' km · '+r.detail,abzeichen:(metals[r.wert]?metals[r.wert]+' · ':'')+r.detail,teamrun:'Bestätigter Wolfpack-Abschnitt',
      wochenmvp:fmt(r.wert,2)+' XP in der abgeschlossenen Woche',meilenstein:km(r.wert)+' km erreicht',belohnung:r.detail
    })[r.art];
    const rows=events.map(r=>'<li class="p696-threadEvent">'+emblem(({rekord:'trophy',abzeichen:r.detail,teamrun:'buddy',wochenmvp:'hero',meilenstein:'flag',belohnung:'gift'})[r.art]||'shield')+'<span>'+esc(day(r.am).split('-').reverse().join('.'))+' · '+esc(title[r.art])+'</span><b>'+esc(r.name?r.name+' · '+detail(r):detail(r))+'</b></li>').join('');
    let body=rows?'<ul class="p696-events">'+rows+'</ul>':'<p>Noch keine Mannschaftsmeilensteine oder freigegebenen persönlichen Erfolge.</p>';
    if(d.teilen)body+='<details><summary>Meine Erfolge im Team Pulse</summary>'+check('pulseaktiv','Neue Rekorde, Abzeichen, Wochengewinne und gemeinsame Läufe mit meinem Namen veröffentlichen',scores.aktiv)+action('pulsewahl','Freigabe speichern')+'</details>';
    else body+='<p>Die Freigabe persönlicher Ereignisse steht dir nach der Namensfreigabe in deinem Profil zur Verfügung.</p>';
    return section('Im Verein',body);
  }
  function feed(){
    const t=d.team||{};return '<div class="p696-kicker">TEAM PULSE</div><h2>Heute im Team</h2><div class="p696-stats">'+stat(fmt(t.heute_aktiv),'heute gelaufen')+stat(km(t.heute),'km heute')+stat(km(t.woche),'km diese Woche')+stat(km(t.vorwoche),'km letzte Woche')+'</div><p>'+fmt(t.dabei)+' von '+fmt(t.mitglieder)+' Teilnehmern waren diese Woche dabei, '+fmt(t.erstmals)+' erstmals.</p>'+(d.teilnahme?pulseEvents():'')+
      (clubBesuch()?'<div data-lesefeed></div>':feedCards(d.sichtbar,{portraits:photos,moderate:d.admin}));
  }
  function feedCards(rows,{portraits,readOnly=false,moderate=false}){
    if(!rows?.length)return '<p>Hier erscheinen Läufe, die Mitspieler für das Team freigeben.</p>';
    return rows.slice(0,40).map(r=>{
      const reactions=readOnly?'':'<div class="p696-actions">'+['Stark','Respekt','Feuer','Maschine','Weiter so','Teamplayer'].map(a=>action('reagiere/'+r.id+'/'+a,a)).join('')+'</div>';
      const comments=r.kommentare.map(x=>'<p><b>'+esc(x.name)+'</b> '+esc(x.text)+(moderate&&!readOnly?action('moderieren/'+x.id,'Entfernen'):'')+'</p>').join('');
      const reply=readOnly?'':field('Kommentar','text'+r.id,'','text','maxlength="450"')+action('kommentar/'+r.id,'Kommentieren');
      return section(r.name,'<div data-p696-feedfoto="'+esc(r.id)+'"></div><div class="p696-row">'+photo(r,portraits)+'<b>'+km(r.meter)+' km</b><span>'+esc(date(r.am))+'</span></div><p>'+clock(r.zeit)+' · '+clock(r.zeit*1000/Math.max(1,r.meter))+' min/km · '+fmt(r.reaktionen)+' Reaktionen</p>'+reactions+comments+reply);
    }).join('');
  }

  let preview=null;
  function showFeed(c){
    const uid=me();
    if(!uid)return;
    preview?.close();
    const sheet=document.createElement('dialog');
    preview=sheet;
    sheet.className='p696';sheet.setAttribute('aria-label','Mannschaftsfeed aus Spielersicht');
    sheet.innerHTML='<header><span class="p696-brand"><i aria-hidden="true"></i>696 RUN CLUB</span><div class="p696-tools">'+action('leitung','Leitung')+'<button type="button" class="p696-close" aria-label="Schließen">×</button></div></header>'+
      '<div class="p696-body"><div class="p696-kicker">Spieleransicht · Nur lesen</div><h2>Heute im Team</h2><p role="status">Mannschaftsfeed wird geladen …</p><div data-beitraege></div></div>';
    const body=sheet.querySelector('.p696-body'),status=body.querySelector('[role=status]'),list=body.querySelector('[data-beitraege]');
    const current=()=>sheet.open&&preview===sheet&&me()===uid;
    sheet.querySelector('.p696-close').onclick=()=>sheet.close();
    sheet.querySelector('[data-go="leitung"]').onclick=()=>{
      if(!current())return;
      sheet.close();
      if(!(dlg?.open&&d?.id===c&&tab==='admin'))void open(c,'admin');
    };
    sheet.addEventListener('close',()=>{
      if(preview===sheet){stopLesefeed();preview=null;}
      sheet.remove();
    },{once:true});
    document.body.append(sheet);sheet.showModal();
    lesefeed(list,c,status);
  }
  let leseGeneration=0,leseObserver=[];
  function stopLesefeed(){
    leseGeneration++;
    leseObserver.forEach(o=>o.disconnect());leseObserver=[];
  }
  function lesefeed(list,c,status){
    if(!list)return;
    const sheet=list.closest('dialog'),body=list.closest('.p696-body'),uid=me();
    if(!status){status=document.createElement('p');status.setAttribute('role','status');list.before(status);}
    stopLesefeed();
    const generation=leseGeneration;
    const current=()=>generation===leseGeneration&&sheet.open&&list.isConnected&&uid===me();
    const read=lauf=>rpc('p696_spieleransicht',{c,lauf});
    async function load(){
      status.textContent='Mannschaftsfeed wird geladen …';
      try{
        const data=await read(null);
        if(!current())return;
        const teams=(data.teams||[]).map(t=>({'1':'Erste','2':'Zweite'})[t]||t);
        status.textContent=[data.name,teams.join(' und ')].filter(Boolean).join(' · ');
        list.innerHTML=feedCards(data.sichtbar,{readOnly:true,portraits:data.fotos||{}});
        P696Laufpost.feedPhotos(list,id=>!!data.bilder?.[id],{body,current,observers:leseObserver,readImage:read});
      }catch(error){
        if(!current())return;
        status.textContent=error.message||'Der Mannschaftsfeed konnte nicht geladen werden.';
        list.innerHTML=action('erneut','Erneut versuchen');
        list.querySelector('button').onclick=()=>{list.replaceChildren();void load();};
      }
    }
    void load();
  }
  function podium(){
    const mitMannschaft=new Set([...(d.sichtbar||[]),...(scores.rang||[])].map(r=>String(r.mannschaft)));
    const mehrereTeams=mitMannschaft.has('1')&&mitMannschaft.has('2');
    if(!mehrereTeams)teamFilter='alle';
    const spielWertungen=[['meter','Laufkilometer'],['five','5-km-Zeit'],['ten','10-km-Zeit']];
    if(spielRunde()&&!spielWertungen.some(([v])=>v===filter))filter='meter';
    const extended=['xp','comeback','hype','mvp'].includes(filter);
    const selectedPeriod=filter==='mvp'&&period==='alle'?'woche':period;
    const showMode=!extended||filter==='comeback';
    const selectedMode=filter==='comeback'&&mode==='uhr'?'alle':mode;
    const rows=new Map(), now=new Date(), weekday=(new Date(day(now)+'T12:00Z').getUTCDay()+6)%7;
    const monday=Date.parse(day(now)+'T12:00Z')-weekday*864e5;
    for(const r of extended?[]:d.sichtbar||[]){
      const diff=(Date.parse(day(r.am)+'T12:00Z')-monday)/864e5;
      if(period==='woche'&&diff<0||period==='letzte'&&(diff< -7||diff>=0)||mode==='innen'&&!r.indoor||mode==='aussen'&&r.indoor||mode==='uhr'&&!['healthkit','healthconnect'].includes(r.quelle)||teamFilter!=='alle'&&teamFilter!==String(r.mannschaft))continue;
      if(filter==='pace'&&r.meter<3000)continue;
      let timed=null;
      if(filter==='five'||filter==='ten'){
        const target=filter==='five'?5:10;
        if(r.meter<target*1000)continue;
        const split=new Map([[0,0],...(r.splits||[])]);
        for(const [n,t] of split)if(n*1000<=r.meter&&split.has(n-target)){
          const seconds=t-split.get(n-target);
          if(seconds>0&&(timed===null||seconds<timed))timed=seconds;
        }
        if(timed===null&&r.meter===target*1000)timed=r.zeit;
        if(!timed)continue;
      }
      const s=rows.get(r.pid)||{...r,m:0,sec:0,pack:0,xp:0,tage:new Set(),best:Infinity};
      s.m+=r.meter;s.sec+=r.zeit;s.pack+=Number(r.packmeter||0);s.xp+=Number(r.basis||0)+Number(r.bonus||0);s.tage.add(day(r.am));
      if(timed)s.best=Math.min(s.best,timed);
      rows.set(r.pid,s);
    }
    if(extended)for(const r of scores.rang||[]){
      if(r.art!==filter||r.zeit!==selectedPeriod||teamFilter!=='alle'&&teamFilter!==String(r.mannschaft))continue;
      if(filter==='comeback'&&(selectedMode==='innen'&&!r.indoor||selectedMode==='aussen'&&r.indoor))continue;
      const previous=rows.get(r.pid);
      if(!previous||r.wert>previous.wert)rows.set(r.pid,r);
    }
    const val=x=>extended?x.wert:({meter:x.m,xp:x.xp,pack:x.pack,tage:x.tage.size,pace:-x.sec*1000/x.m,five:-x.best,ten:-x.best})[filter];
    const label=x=>extended?fmt(x.wert,2)+(filter==='comeback'?' % · '+(x.indoor?'Indoor':'Outdoor'):filter==='hype'?'':' XP'):['pace','five','ten'].includes(filter)?clock(-val(x))+(filter==='pace'?' min/km':''):['meter','pack'].includes(filter)?km(val(x))+' km':fmt(val(x));
    const a=Array.from(rows.values()).sort((x,y)=>val(y)-val(x)||x.name.localeCompare(y.name,'de'));
    const info={
      comeback:'Je drei ältere und drei jüngere Trainingstage mit bestätigten Läufen von 3 bis 8 km. Die Verbesserung ergibt sich aus der mittleren Pace (Median). Indoor und Outdoor werden getrennt verglichen.',
      hype:'Jeder andere freigegebene Mitspieler, den du mit einer Reaktion oder einem Kommentar unterstützt, zählt einmal pro Kalenderwoche.',
      xp:'Alle verbuchten Challenge-XP zählen, auch aus Missionen, Items und Abzeichen.',
      mvp:'Weekly MVP ist, wer in einer Berliner Kalenderwoche die meisten verbuchten Challenge-XP gesammelt hat. Gleichstände teilen den Platz.'
    };
    const periods=[...(filter==='mvp'?[]:[['alle','Gesamte Challenge']]),['woche','Diese Woche'],['letzte','Letzte Woche']];
    const modes=[['alle','Alle'],['innen','Indoor'],['aussen','Outdoor'],...(extended?[]:[['uhr','Sportuhr']])];
    let place=0;
    const buddy=x=>{
      const score=x.pid&&(scores.rang||[]).find(r=>r.pid===x.pid&&r.art==='xp'&&r.zeit==='alle');
      const idx=score&&Number.isFinite(score.wert)?levelSteps.filter(v=>v<=score.wert).length-1:-1;
      const text=idx<0?'Kein Gesamtstand geteilt':'Level '+(idx+1)+' · '+esc(levelNames[idx])+' · '+fmt(score.wert,2)+' XP';
      return '<details class="svBuddy"><summary aria-label="Laufprofil von '+esc(x.name)+'">'+photo(x)+'</summary><div>'+
        (idx<0?'':'<i aria-hidden="true" style="background-position:'+idx%4*100/3+'% '+(idx>=4?100:0)+'%"></i>')+
        '<strong>'+esc(x.name)+'</strong><small>'+text+'</small></div></details>';
    };
    return section('Rangliste','<div class="p696-filters">'+select('Wertung','rang',spielRunde()?spielWertungen:[['meter','Laufkilometer'],['xp','Gesamt-XP'],['pack','Wolfpack-Kilometer'],['tage','Aktive Tage'],['pace','Pace ab 3 km'],['five','5-km-Zeit'],['ten','10-km-Zeit'],['comeback','Comeback'],['hype','Hype-Man'],['mvp','Weekly MVP']],filter)+select('Zeitraum','zeit',periods,selectedPeriod)+(showMode?select('Läufe','modus',modes,selectedMode):'')+(mehrereTeams?select('Mannschaft','mannschaft',[['alle','Beide'],['1','Erste'],['2','Zweite']],teamFilter):'')+'</div>'+(info[filter]?'<p>'+esc(info[filter])+'</p>':'')+
    (['five','ten'].includes(filter)?'<p>Gewertet wird der schnellste Abschnitt zwischen vollen Kilometern. Ein Lauf über exakt diese Distanz zählt auch mit seiner Gesamtzeit.</p>':'')+'<ol class="p696-ranks">'+a.map((x,i)=>'<li><span class="p696-position">'+(i&&val(a[i-1])===val(x)?place:(place=i+1))+'</span>'+buddy(x)+'<span>'+esc(x.name)+(x.meins?' · du':'')+'</span><b>'+label(x)+'</b></li>').join('')+'</ol>'+(!a.length?'<p>Für diese Auswahl gibt es noch keinen freigegebenen Lauf.</p>':''));
  }
  const monthLabel=stamp=>new Date(stamp+'-01T12:00Z').toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'});
  const moveMonth=(value,by)=>{const t=new Date(value+'-01T12:00Z');t.setUTCMonth(t.getUTCMonth()+by);return t.toISOString().slice(0,7);};
  function calendar(runs){
    if(!d.start)return '';
    const begin=day(d.start).slice(0,7),end=day(d.ende).slice(0,7);
    if(!month||month<begin||month>end){const today=day(Date.now()).slice(0,7);month=today<begin?begin:today>end?end:today;}
    const days=new Map();
    for(const run of runs){const key=day(run.am);days.set(key,(days.get(key)||0)+run.meter);}
    const first=new Date(month+'-01T12:00Z');
    const blanks=(first.getUTCDay()+6)%7,total=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    let cells='<span aria-hidden="true"></span>'.repeat(blanks);
    for(let i=1;i<=total;i++){
      const key=month+'-'+pad(i),value=days.get(key)||0;
      cells+='<span class="p696-day '+(value?'trained':'')+'" title="'+key+' · '+km(value)+' km"><b>'+i+'</b>'+(value?'<small>'+km(value)+' km</small>':'')+'</span>';
    }
    const nav=(dir,txt,disabled)=>'<button type="button" class="p696-btn" data-go="monat/'+dir+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
    return '<section class="p696-block" id="p696calendar"><h3>Trainingskalender</h3><div class="p696-between">'+nav('zurueck','Zurück',month<=begin)+'<b>'+monthLabel(month)+'</b>'+nav('weiter','Weiter',month>=end)+'</div><div class="p696-calendar">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(t=>'<small>'+t+'</small>').join('')+cells+'</div></section>';
  }
  function splitsTable(splits){
    if(!splits?.length)return '';
    return '<table class="p696-splits"><caption>Kilometerzeiten</caption><thead><tr><th>km</th><th>Abschnitt</th><th>Gesamt</th></tr></thead><tbody>'+splits.map(([n,s],i)=>'<tr><th>'+n+'</th><td>'+clock(s-(i?splits[i-1][1]:0))+'</td><td>'+clock(s)+'</td></tr>').join('')+'</tbody></table>';
  }
  const trophyTier=b=>b.titel==='PROJECT 696 GOLD'?'Gold':metals[b.stufe];
  function trophiesForSeason(){return (locker?.trophaeen||[]).filter(t=>t.challenge_id?t.challenge_id===d.id:t.challenge===d.name);}
  function showcase(){
    const choices=locker?.option?.liebling||[],awards=trophiesForSeason();
    return choices.map(name=>{const t=awards.filter(x=>x.titel===name).sort((a,b)=>b.stufe-a.stufe)[0];
      return t?'<div class="p696-show">'+emblem(name,trophyTier(t))+'<span>'+esc(name)+'</span></div>':'';}).join('');
  }
  function profile(){
    const runs=verified(),m=runs.reduce((a,r)=>a+r.meter,0),s=runs.reduce((a,r)=>a+r.zeit,0),xp=(locker?.konto||[]).reduce((a,r)=>a+Number(r.xp),0);
    const aktiv=runs.reduce((n,r)=>n+(window.svAktivXP?.(r.zeit).xp||0),0);
    const show=showcase(),patch=spielRunde()?null:equipped('patch');
    const monday=new Date(day(Date.now())+'T12:00Z');monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
    const week=runs.filter(r=>day(r.am)>=monday.toISOString().slice(0,10)).reduce((sum,r)=>sum+r.meter,0)/1000;
    const goal=d.wochenziel?section('Dein Wochenziel','<p>'+fmt(week,2)+' von '+fmt(d.wochenziel)+' km seit Montag.</p><progress aria-label="Dein Wochenziel" value="'+Math.min(week,d.wochenziel)+'" max="'+d.wochenziel+'"></progress>'):'';
    const name=window.__SVBC_USER?.name||window.SVBC?.user?.name||'Mein Laufprofil';
    const card='<article class="p696-player"><div class="p696-kicker">Dein Logbuch</div><h2>'+esc(name)+'</h2>'+
      (patch?'<div class="p696-gear p696-profile-patch">'+gearArt(patch)+'<div><b>'+esc(patch.name)+'</b><small>Woche ab '+esc(niceDay(patch.woche))+'</small></div></div>':'')+
      (show?'<div class="p696-showcase" aria-label="Meine Abzeichen">'+show+'</div>':'')+'</article>'+levelPanel()+
      (spielRunde()?'':'<details><summary>'+aktiv+' Aktiv-XP · Level '+(1+Math.floor(aktiv/100))+'</summary><p>Pro voller Bewegungsminute gibt es 1 XP. Nach zehn Minuten zählen fünf Minuten doppelt. Alle 100 Aktiv-XP steigt dein persönliches Level. Nur bestätigte Läufe zählen hier. Die Teamwertung bleibt gleich.</p></details>');
    const history=(d.meine||[]).map(r=>{
      const groups=Object.entries(r.gruppen||{}).map(([n,m])=>km(m)+' km mit '+esc(n)+' Läufern').join(' · ');
      return '<details data-run-id="'+esc(r.id)+'"><summary>'+esc(date(r.am))+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(sources[r.quelle]||r.quelle)+' · '+(r.indoor?'Indoor':'Outdoor')+' · '+clock(r.zeit)+' in Bewegung</p>'+(spielRunde()?(groups?'<p>'+groups+'</p>':''):'<p>'+fmt(r.basis)+' Basis-XP · '+fmt(r.bonus)+' Wolfpack-XP'+(groups?' · '+groups:'')+'</p>')+(r.gruppenhinweis||r.gruppe_status==='abgelehnt'?'<p>'+esc(groupLabel(r.gruppe_status))+' · '+esc(r.gruppenhinweis||'')+'</p>':'')+((r.gruende||[]).length?'<p>'+esc(r.gruende.join(' · '))+'</p>':'')+splitsTable(r.splits)+action('loeschen/'+r.id,'Lauf löschen')+'</details>';
    }).join('');
    const categories={basis:'Laufkilometer',wolfpack:'Wolfpack',mission:'Missionen',achievement:'Abzeichen',item:'Items',distanzitem:'Distanzbooster'};
    const ledger=new Map();
    for(const entry of locker?.konto||[])ledger.set(entry.art,(ledger.get(entry.art)||0)+Number(entry.xp));
    const breakdown=ledger.size?'<details><summary>Wie sich meine XP zusammensetzen</summary><dl class="p696-ledger">'+Array.from(ledger,([key,x])=>'<dt>'+esc(categories[key]||'Weitere Buchungen')+'</dt><dd>'+fmt(x,2)+' XP</dd>').join('')+'</dl></details>':'';
    const sharing=d.jugendschutz?'<p>Deine Laufdaten und dein Foto bleiben für andere Teilnehmer verborgen.</p>':check('teilen','Meine bestätigten Läufe mit Namen für das Team und die Vereinsleitung anzeigen',d.teilen)+check('foto','Mein Spielerfoto anzeigen und eigene Laufbilder ermöglichen',d.foto)+check('pack','Gemeinsame Strecken abgleichen',d.pack);
    return card+section('Meine Sportuhr',uhrEinstellung())+'<div class="p696-stats">'+stat(km(m),'km gelaufen')+stat(runs.length,'bestätigte Läufe')+stat(m?clock(s*1000/m):'–','Ø min/km')+(spielRunde()?'':stat(fmt(xp,2),'Challenge-XP'))+'</div>'+(spielRunde()?'':breakdown)+goal+calendar(runs)+
      section('Meine Läufe',history||'<p>Dein erster gespeicherter Lauf erscheint hier.</p>')+
      personalRecap()+section('Persönliche Grafik',check('grafikname','Meinen Namen in die Grafik aufnehmen',false)+action('recap/9:16','Story 9:16')+action('recap/4:5','Beitrag 4:5')+action('recap/1:1','Quadrat 1:1'))+
      section('Deine Einstellungen',sharing+field('Freiwilliges Wochenziel in km · 0 schaltet es aus','wochenziel',d.wochenziel||0,'number','min="0" max="200"')+action('einstellungen','Einstellungen speichern')+action('export','Meine Daten exportieren')+action('austreten','Teilnahme und Daten löschen'));
  }
  function inventory(){
    if(!locker)return '<p>Das Inventar ist mit Verbindung zum Vereinsserver verfügbar.</p>';
    const boxes=locker.boxen||[], trophies=locker.trophaeen||[], picks=locker.option?.liebling||[];
    const next=9600-verified().reduce((a,r)=>a+r.meter,0)%9600;
    const boxCard=b=>{
      const reason=b.herkunft||({distanz:'Kilometerbox',woche:'Trainingsserie',wichteln:'Geschenk',key:'Golden Key'})[String(b.grund).split('/')[0]]||'Vereinschallenge';
      const moves=!b.gueltig?'Nach einer Laufkorrektur zurückgenommen':!b.offen?action('oeffnen/'+b.id,'Box öffnen',true):b.aktiv?'Ausgerüstet':b.aktiviert?'Eingesetzt am '+date(b.aktiviert):Date.now()>Date.parse(d.ende)?'Challenge beendet':action('item/'+b.id,'Item einsetzen')+(!d.jugendschutz?action('geben/'+b.id,'Verschenken'):'');
      return '<article class="p696-item">'+emblem(b.item?.code||'box',b.stufe)+'<small>'+esc(b.stufe)+' · '+esc(reason)+'</small><h3>'+esc(b.item?.titel||'Mystery Box')+'</h3>'+(b.item?'<p>'+esc(b.item.zweck)+'</p>':'')+'<div class="p696-item-actions">'+moves+'</div></article>';
    };
    const active=boxes.filter(b=>b.gueltig&&b.aktiv);
    const equipped=active.length?section('Ausgerüstete Booster','<div class="p696-equipped">'+active.map(b=>'<article>'+emblem(b.item?.code||'bolt',b.stufe)+'<div><b>'+esc(b.item?.titel)+'</b><p>'+esc(b.item?.zweck)+'</p></div></article>').join('')+'</div>'):'';
    const missionCard=m=>'<article class="p696-mission"><h4>'+esc(m.titel)+'</h4><p>'+fmt(m.stand)+' von '+fmt(m.ziel)+' · '+fmt(m.xp)+' XP · bis '+date(m.ende)+'</p><progress aria-label="'+esc(m.titel)+'" value="'+Math.min(m.stand,m.ziel)+'" max="'+m.ziel+'"></progress></article>';
    const brief=(v,metric)=>['meter','laengster','indoor','outdoor','pack_meter'].includes(metric)?km(v)+' km':fmt(v);
    const awards=(d.abzeichen||[]).map(b=>{
      const secret=b.stufe==='Secret'&&!b.merkmal,earned=b.stand>=b.ziel;
      return '<article class="p696-medal '+(earned?'earned':'')+'">'+emblem(secret?'lock':b.merkmal,b.stufe)+'<small>'+esc(b.stufe)+'</small><h4>'+esc(b.titel)+'</h4>'+(secret?'<p>Wird beim Erreichen enthüllt.</p>':'<p>'+brief(b.stand,b.merkmal)+' / '+brief(b.ziel,b.merkmal)+(earned?' · Erreicht':'')+'</p><progress aria-label="'+esc(b.titel)+'" value="'+b.stand+'" max="'+b.ziel+'"></progress>')+'</article>';
    }).join('');
    const suggestions=(locker.partner_vorschlaege||[]).map(v=>{
      const open=v.status==='offen';
      const response=v.empfangen&&open?action('partner_annehmen/'+v.id,'Vorschlag annehmen')+action('partner_ablehnen/'+v.id,'Ablehnen'):'';
      return '<article><b>'+esc(v.name)+'</b><p>'+date(v.ab)+' bis '+date(v.bis)+' · '+esc(v.status)+'</p>'+response+'</article>';
    }).join('');
    const favorites=[...new Set(trophiesForSeason().map(b=>b.titel))];
    const tierRows=(locker.stufen||[]).map(t=>'<article class="p696-medal '+(t.stand>=t.ziel?'earned':'')+'">'+emblem(t.titel,metals[t.stufe])+'<small>'+esc(metals[t.stufe])+'</small><h4>'+esc(t.titel)+'</h4><p>'+(['ROAD WARRIOR','INDOOR ENGINE'].includes(t.titel)?km(t.stand)+' / '+km(t.ziel)+' km':fmt(t.stand)+' / '+fmt(t.ziel))+' · '+fmt(t.xp)+' XP</p><progress aria-label="'+esc(t.titel)+'" value="'+Math.min(t.stand,t.ziel)+'" max="'+t.ziel+'"></progress></article>').join('');
    const archive=trophies.map(b=>'<li>'+emblem(b.titel,trophyTier(b))+'<span><b>'+esc(b.titel)+'</b><br>'+esc(trophyTier(b))+' · '+esc(b.challenge)+' · '+date(b.am)+'</span></li>').join('');
    return '<div class="p696-kicker">696 RUN CLUB</div><h2>The Locker</h2>'+(globalThis.svSportRewards?.('lauf',d)||'')+(typeof P696Club!=='undefined'?P696Club.patch?.(d)||'':'')+'<article class="p696-boxrun">'+emblem('box','Gold')+'<div><b>Nächste Kilometerbox</b><p>Noch '+km(next)+' km. Bestätigte Läufe zählen zusammen.</p><progress aria-label="Nächste Kilometerbox" value="'+(9600-next)+'" max="9600"></progress></div></article>'+
      '<div class="p696-actions p696-lock-links" role="group" aria-label="Im Locker">'+(currentWeekGoals().length?action('lockerbereich/collection','Wochenitems'):'')+action('lockerbereich/boxes','Boxen')+action('lockerbereich/trophies','Trophäen')+'</div>'+
      weeklyLocker()+equipped+(suggestions?section('Vorgeschlagene Laufpartner',suggestions):'')+section('Mein Inventar',boxes.length?'<div class="p696-items">'+boxes.map(boxCard).join('')+'</div>':'<p>Nach deinen ersten 9,6 km kannst du hier deine Kilometerbox öffnen.</p>','p696boxes')+
      section('Missionen des Vereins',(locker.missionen||[]).map(missionCard).join('')||'<p>Der Verein hat gerade keine zusätzliche Mission ausgeschrieben.</p>')+
      section('Trophy Room','<div class="p696-items">'+awards+'</div>'+(tierRows?'<details><summary>Bronze-, Silber- und Goldserien</summary><div class="p696-items">'+tierRows+'</div></details>':'')+
        (archive?'<details><summary>Gewonnene Trophäen · '+trophies.length+'</summary><ul class="p696-archive">'+archive+'</ul></details>':'')+
        (favorites.length?'<fieldset><legend>Showcase im Profil · bis zu drei Trophäen</legend>'+favorites.map((t,i)=>'<label class="p696-check"><input type="checkbox" name="fav'+i+'" value="'+esc(t)+'" '+(picks.includes(t)?'checked':'')+'>'+esc(t)+'</label>').join('')+action('favoriten','Showcase speichern')+'</fieldset>':''),'p696trophies')+
      (d.jugendschutz?section('Deine Kilometerboxen','<p>Deine Boxen enthalten feste Items. In der ersten Kilometerbox steckt Extra Mile.</p>'):section('Boxen nach deinem Geschmack',check('zufall','Zufällige Inhalte einschalten',locker.option?.zufall)+'<p>Standardmäßig bekommst du feste Items. In deiner ersten Kilometerbox steckt dann Extra Mile.</p>'+action('option','Auswahl speichern')+
        '<details><summary>Chancen für Bronze, Silber und Gold</summary>'+Object.entries(locker.chancen||{}).map(([k,v])=>'<p>'+esc(({neutral:'Neue und kleine Gruppen',vorn:'Führungsgruppe',mitte:'Mittelfeld',aufholen:'Unteres Viertel'})[k])+' · '+v.map(n=>n+' %').join(' / ')+'</p>').join('')+'</details>'));
  }
  // Ausschließlich lokale Vorschau. Keine Übernahme von Mitgliedern oder Trainingsdaten.
  function winterProbe(host){
    if(!host||host.dataset.ready)return;
    host.dataset.ready='1';
    const tabs=['Start','Einheit','Pack','Squad','Karten','Tabelle'];
    const marks=['rocket','magnet','captain','shield','bolt','sun','pass','newyear','key','hero','trophy'];
    const squad=['Alex','Kim','Sam','Robin'];
    const state={page:0,opened:false,used:false,other:false,slot:0,corrected:false,proof:false};
    const button=(to,text,active=false)=>'<button type="button" data-winter="'+to+'" aria-pressed="'+active+'">'+text+'</button>';
    function paint(focus){
      const {page,opened,used,other,slot}=state;
      // Ein fiktiver Lauf, zwei mögliche Belege. Keine Wertungsformel für die echte Runde.
      const entry=state.corrected?{meters:9200,bonus:250,pace:'5:08'}:{meters:10200,bonus:400,pace:'4:37'};
      const distance=(entry.meters/1000).toLocaleString('de-DE')+' km';
      const total=(357000+(opened?entry.meters:0))/1000;
      const km=total.toLocaleString('de-DE');
      const gold=2340+(opened?entry.bonus:0);
      const proof=state.proof?'Uhr und Screenshot · ein Lauf':'Uhr · ein Lauf';
      const controls='<p>'+proof+'</p><div class="wrChoice">'+
        (state.proof?'':button('proof','Screenshot ergänzen'))+
        button('correct',state.corrected?'Auf 10,2 km zurück':'Auf 9,2 km korrigieren')+'</div>'+
        (state.corrected?'<small>Beispielkorrektur · 250 statt 400 Gold</small>':'');
      const rang=[['Du',gold],['Alex',2890],['Kim',2670],['Sam',2520],['Robin',2380],['Charlie',2090]].sort((a,b)=>b[1]-a[1]);
      const platz=rang.findIndex(r=>r[0]==='Du')+1;
      const tabelle='<h3>Goldtabelle</h3><ol class="wrRank">'+rang.map(([name,gold],j)=>
        '<li'+(name==='Du'?' class="wrMe"':'')+'><span>'+(j+1)+'</span><b>'+name+'</b><span>'+gold.toLocaleString('de-DE')+' Gold</span></li>').join('')+'</ol>'+button(opened?3:2,opened?'Zum Squad':'Zum Gold-Pack');
      const pack=opened?'<div class="wrPrize">'+emblem('trophy','Gold')+'<strong>+'+entry.bonus+'</strong>Gold</div><p>Eine Sonderkarte für deinen Squad.</p>'+button(4,'Karte ansehen'):
        '<div class="wrPrize">'+emblem('box','Gold')+'<strong>Gold-Pack</strong>'+distance+' · 47:10 min</div>'+button('open','Pack öffnen');
      const pages=[
        '<div class="wrTop">'+emblem('flag','Gold')+'<small>28.12. bis 24.01. · Woche 2 von 4</small><strong>'+gold.toLocaleString('de-DE')+'</strong>Gold</div><p>Gemeinsam zum Ziel</p><progress value="'+total+'" max="696" aria-label="'+km+' von 696 Kilometern"></progress><p>'+km+' von 696 km</p>'+button(1,opened?'Einheit ansehen':'Einheit eintragen')+'<button type="button" class="wrPlace" data-winter="5">Platz '+platz+' von 6 · Tabelle ansehen</button>',
        '<h3>Deine Einheit</h3><div class="wrChoice">'+button('run','Lauf',!other)+button('other','Anderer Sport',other)+'</div>'+(other?'<p>Vorschlag: anderer Sport ab 30 Minuten. Die Wertung ist noch offen.</p>':'<div class="wrResult">'+emblem('shoe')+'<strong>'+distance+'</strong><br>47:10 min · '+entry.pace+' min/km</div>'+controls+button(2,opened?'Ergebnis ansehen':'Zum Gold-Pack')),
        pack,
        '<h3>Dein Squad</h3><p>'+(used?'Die Karte ist aktiv. Du kannst sie verschieben.':'Wähle einen Platz für deine Sonderkarte.')+'</p><div class="wrGrid">'+squad.map((name,i)=>'<button type="button" data-winter="slot'+i+'" aria-pressed="'+(slot===i)+'">'+emblem(i===slot&&used?'rocket':['shoe','bolt','shield','flag'][i])+'<b>'+name+'</b><small>'+(i===slot&&used?'Karte aktiv':'Platz '+(i+1))+'</small></button>').join('')+'</div>'+button(4,used?'Karten ansehen':'Karte für '+squad[slot]+' wählen'),
        '<h3>Sonderkarten · '+(opened?1:0)+'/11</h3><div class="wrCards">'+marks.map((m,i)=>'<span class="'+(!i&&opened?'wrWon':'')+'">'+emblem(!i&&opened?m:'lock')+'</span>').join('')+'</div>'+(opened?used?'<p>Die Karte ist bei '+squad[slot]+' aktiv.</p>'+button(3,'Squad ansehen'):button('use','Bei '+squad[slot]+' einsetzen'):button(2,'Zum Beispielpack')),
        tabelle
      ];
      host.innerHTML='<small>Vorschau · Beispieldaten</small><nav aria-label="Winterrunde">'+tabs.map((t,i)=>button(i,t,i===page)).join('')+'</nav><div class="wrStage" tabindex="-1" aria-live="polite">'+pages[page]+'</div><footer>Nur in dieser Vorschau. Keine Wertung.'+button('reset','Zurücksetzen')+'</footer>';
      if(focus)host.querySelector('.wrStage').focus({preventScroll:true});
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-winter]');if(!b||!host.contains(b))return;
      const v=b.dataset.winter;
      if(v==='reset')Object.assign(state,{page:0,opened:false,used:false,other:false,slot:0,corrected:false,proof:false});
      else if(v==='proof')state.proof=true;
      else if(v==='correct')state.corrected=!state.corrected;
      else if(v==='open')state.opened=true;
      else if(v==='use'&&state.opened){state.used=true;state.page=3}
      else if(v==='other'||v==='run')state.other=v==='other';
      else if(/^slot[0-3]$/.test(v))state.slot=Number(v[4]);
      else if(/^[0-5]$/.test(v))state.page=Number(v);
      else return;
      paint(true);
      if(v.startsWith('slot'))host.querySelector('[data-winter="'+v+'"]').focus({preventScroll:true});
    };
    let start;
    host.onpointerdown=e=>{start=e.isPrimary&&e.pointerType==='touch'&&e.target.closest('.wrStage')&&!e.target.closest('button')?[e.clientX,e.clientY]:null};
    host.onpointercancel=()=>{start=null};
    host.onpointerup=e=>{
      if(!start||!e.isPrimary)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)<48||Math.abs(dx)<2*Math.abs(dy))return;
      const next=state.page-Math.sign(dx);
      if(next>=0&&next<tabs.length){state.page=next;paint(true)}
    };
    paint(false);
  }
  function management(){
    if(!admin)return '<p>Vereinsverwaltung wird geladen.</p>';
    const k=admin.challenge, winter=k.id==='00000000-0696-4000-8000-000000000001';return '<div class="p696-kicker">VEREINSLEITUNG</div><h2>Challenge verwalten</h2>'+
      // Alter Mannschaftsfeed und alte Vorschau nur außerhalb von Spielrunden (0.99.732)
      (k.spiel?'':action('spieleransicht','Mannschaftsfeed ansehen')+'<details class="p696-block"><summary>Winterrunde · Vorschau</summary><div class="wrDemo"></div></details>')+
      section('Zeitraum und Ziel',field('Name','name',k.name)+field('Start, lokale Zeit','start',local(k.start_am),'datetime-local')+
      field('Ende, lokale Zeit','ende',local(k.ende),'datetime-local')+field(winter?'Festes Startziel in km':'Teamziel in km','ziel',k.ziel/1000,'number',winter?'readonly':'step="0.1"')+
      select('Mannschaften','team',[['beide','Erste und Zweite'],['1','Erste'],['2','Zweite']],k.teams.length>1?'beide':k.teams[0])+
      field('GPS-Spuren aufbewahren, Tage','tage',k.aufbewahrung,'number','min="1" max="30"')+
      (k.spiel?'<p>Spielschicht an: Diese Runde läuft mit Packs, Gold und Karten. Anmeldung '+(k.anmeldung_offen?'offen':'noch geschlossen')+'.</p>':'')+
      (Array.isArray(k.multiplikatoren)&&!k.spiel?'<fieldset><legend>Wolfpack-Multiplikator</legend>'+k.multiplikatoren.map((v,i)=>field(i===3?'Ab fünf Läufern':(i+2)+' Läufer','faktor'+i,v,'number','min="1" max="1.5" step="0.01"')).join('')+'</fieldset>':'')+action('konfigurieren','Challenge speichern',true)+action('neu','Weitere Challenge anlegen'))+
      section('Mannschaftsbelohnungen',(admin.stufen||[]).map(r=>'<div class="p696-between"><span>'+esc(r.titel||'Mannschaftsbelohnung')+' · '+km(r.meter)+' km</span>'+action('reward/'+(r.id||'haupt'),'Bearbeiten')+(!r.haupt?action('rewardweg/'+r.id,'Entfernen'):'')+'</div>').join('')+((admin.stufen||[]).some(r=>r.haupt)?'':action('reward/haupt','Mannschaftsbelohnung anlegen'))+action('reward/neu','Zwischenbelohnung anlegen'))+
      section('Läufe prüfen',admin.pruefen.map(r=>'<details><summary>'+esc(r.name)+' · '+km(r.meter)+' km · '+stateLabel(r.status)+'</summary><p>'+esc(r.gruende.join(', ')||'Plausible Aufzeichnung')+'</p>'+
        action('detail/'+r.id,'Messungen und Entscheidung öffnen')+(!k.spiel&&r.gruppe_status&&(r.gruppenhinweis||r.gruppe_status!=='freigegeben')?action('gruppe/'+r.id,'Gruppenbonus prüfen'):'')+'</details>').join('')||'<p>Hier erscheint jeder eingereichte Lauf mit seinem Prüfstand.</p>')+
      (k.spiel?'':section('Wochenmission anlegen',field('Titel','mtitel')+select('Aufgabe','mart',[['tage','Aktive Tage'],['pack','Gemeinsame Läufe'],['teammeter','Mannschaftsmeter'],['beteiligung','Aktive Spieler'],['wochenende','Wochenendläufe'],['partner','Verschiedene Laufpartner']])+
        select('Box bei dieser Aktion','boxquelle',[['mission','Wochenmission'],['verein','Vereinsaktion'],['weihnachten','Weihnachtsaktion (1. bis 26. Dezember)'],['neujahr','Neujahrsaktion (1. bis 7. Januar)']],'mission')+field('Zielwert','mziel',1,'number')+field('Beginn','mstart','','datetime-local')+field('Ende','mende','','datetime-local')+field('Prämie in XP','mxp',3,'number','min="0" max="15"')+action('mission','Mission veröffentlichen'))+
      section('Box-Chancen',Object.entries(k.chancen).map(([n,v])=>field(n+' (Bronze, Silber, Gold)','chance'+n,v.join(','))).join('')+action('chancen','Chancen speichern')))+
      (!k.spiel&&admin.itemregeln?.regeln?.length?section('Werte für neu verdiente Items','<p>Gespeicherte Regeln gelten ab der nächsten Vergabe.</p>'+admin.itemregeln.regeln.map(r=>'<div class="p696-between"><b>'+esc(r.titel)+'</b>'+action('itemregel/'+r.code,'Regel bearbeiten')+'</div>').join('')):'')+approvals();
  }
  function approvals(){
    const list=(rows,actionName)=>rows.map(x=>'<div class="p696-between"><span>'+esc(x.name)+' · '+(x.freigegeben?'Freigegeben':'Offen')+'</span>'+action(actionName+'/'+x.person+'/'+(x.freigegeben?'nein':'ja'),x.freigegeben?'Freigabe widerrufen':'Freigabe eintragen')+'</div>').join('');
    const old=(admin.jugend||[]).filter(x=>x.freigegeben);
    return (old.length?section('Frühere Jugendfreigaben','<p>Diese Freigaben erlauben keine Teilnahme mehr.</p>'+list(old,'jugendfreigabe')):'')+
      (admin.alterspruefung?.length?section('Alter prüfen',list(admin.alterspruefung,'altersfreigabe'),'p696altersfreigabe'):'');
  }
  function sheet(title,body,save,accept='Speichern'){
    const sub=document.createElement('dialog');sub.className='p696-sheet';sub.setAttribute('aria-label',title);
    // In Spielrunden im selben Blatt wie die Spielschicht: unten am Rand, Hauptknopf, darunter „Zurück“ (Lukas, 23.12.2026: Verwerfen sprang ins alte Design)
    if(dlg.classList.contains('p696spiel')){
      sub.className='p696-sheet p696sp';
      sub.innerHTML='<form novalidate><div class="p696sp-kopf"><h3>'+esc(title)+'</h3></div>'+body+'<p role="status" class="p696sp-status"></p>'+(save?'<button class="p696-btn primary p696sp-haupt">'+esc(accept)+'</button>':'')+
        '<div class="p696sp-blattfuss"><button type="button" class="p696sp-neben" data-zu>Zurück</button></div></form>';
    }else sub.innerHTML='<form><h3>'+esc(title)+'</h3>'+body+'<p role="status"></p><div class="p696-actions"><button type="button" class="p696-btn" data-zu>Schließen</button>'+(save?'<button class="p696-btn primary">'+esc(accept)+'</button>':'')+'</div></form>';
    dlg.append(sub);sub.showModal();sub.querySelector('[data-zu]').onclick=()=>sub.close();
    sub.onclose=()=>{sub.remove();if(typeof P696Spiel!=="undefined")P696Spiel.blattZu?.();};sub.querySelector('form').onsubmit=async e=>{e.preventDefault();const btn=sub.querySelector('button.primary');if(!btn||btn.disabled)return;btn.disabled=true;
      try{if(viewOwner!==me())throw new Error('Das Konto wurde gewechselt.');await save(Object.fromEntries(new FormData(e.target)));}catch(err){sub.querySelector('[role=status]').textContent=err.message;btn.disabled=false;return;}sub.close();if(sub.ohneNeuladen)return;try{await refresh();}catch(err){msg(err.message);}};
    return sub;
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async function rewardPhoto(file){
    if(!file?.size)return null;
    if(file.size>8*1024*1024||!['image/jpeg','image/webp','image/png'].includes(file.type))throw new Error('Bitte ein JPG-, PNG- oder WebP-Bild bis 8 MB wählen.');
    const src=URL.createObjectURL(file),img=new Image();
    try{
      img.src=src;await img.decode();
      if(img.naturalWidth*img.naturalHeight>32000000)throw new Error('Bitte das Bild zuerst verkleinern.');
      let scale=Math.min(1,960/img.naturalWidth,720/img.naturalHeight);
      for(let attempt=0;attempt<5;attempt++){
        const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const jpeg=canvas.toDataURL('image/jpeg',.78);
        if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=260000)return jpeg;
        scale*=.75;
      }
      throw new Error('Dieses Bild lässt sich nicht passend verkleinern.');
    }finally{URL.revokeObjectURL(src);}
  }
  function editReward(r){
    const hints=(r.hinweise||[]).map(h=>(h.meter/1000).toLocaleString('de-DE',{useGrouping:false})+' | '+h.text).join('\n');
    const body=field('Titel der Belohnung','titel',r.titel||'','text','required maxlength="140"')+
      field('Beschreibung','beschreibung',r.beschreibung||'','text','maxlength="600"')+
      (r.haupt?'<p>Die Hauptbelohnung wird am Mannschaftsziel freigeschaltet.</p>':field('Freischaltung bei Mannschaftskilometern','meter',(r.meter||100000)/1000,'number','min="0.001" max="100000" step="0.001" required'))+
      check('vorab','Titel, Beschreibung und Bild schon vor dem Erreichen zeigen',r.vorab)+
      '<label>Hinweise vor der Freischaltung · je Zeile Kilometer | Hinweis<textarea name="hinweise" rows="3" maxlength="1600" placeholder="100 | Der erste Hinweis"></textarea></label>'+
      picture(r.bild)+'<label>Eigenes Vereinsbild (optional)<input name="bild" type="file" accept="image/jpeg,image/png,image/webp"></label>'+
      (r.bild?check('bildweg','Vorhandenes Bild entfernen',false):'');
    const sub=sheet(r.haupt?'Mannschaftsbelohnung bearbeiten':'Zwischenbelohnung',body,async f=>{
      const rows=f.hinweise.split('\n').map(l=>l.trim()).filter(Boolean);
      if(rows.length>6)throw new Error('Bis zu sechs Hinweise sind möglich.');
      const hinweise=rows.map(l=>{const i=l.indexOf('|'),km=l.slice(0,i).trim().replace(',','.'),text=l.slice(i+1).trim();
        if(i<1||!/^\d+(?:\.\d{1,3})?$/.test(km)||!text)throw new Error('Jede Zeile benötigt Kilometer | Hinweis.');
        return {meter:Math.round(Number(km)*1000),text};});
      const data={id:r.id||null,haupt:!!r.haupt,titel:f.titel,beschreibung:f.beschreibung,
        meter:r.haupt?d.ziel:Math.round(Number(f.meter)*1000),vorab:!!f.vorab,hinweise};
      if(f.bild?.size)data.bild=await rewardPhoto(f.bild);else if(f.bildweg)data.bild=null;
      return rpc('p696_abschluss',{c:d.id,aktion:'speichern',p:data});
    });
    sub.querySelector('textarea').value=hints;
  }
  async function recap(format,includeName){
    const [w,h]=format.split(':').map(Number),team=w===16;
    const cv=document.createElement('canvas');cv.width=team?1920:1080;cv.height=Math.round(cv.width*h/w);
    const ctx=cv.getContext('2d'),t=d.team||{},own=ownHighlights(),width=cv.width,height=cv.height,margin=Math.round(width*.065);
    const img=new Image();img.src=team?'project696/media/winterstart.webp':'project696/media/ziel.webp';await img.decode();
    const scale=Math.max(width/img.width,height/img.height);ctx.drawImage(img,(width-img.width*scale)/2,(height-img.height*scale)/2,img.width*scale,img.height*scale);
    const cover=ctx.createLinearGradient(0,0,width,height);cover.addColorStop(0,'rgba(10,13,16,.85)');cover.addColorStop(1,'rgba(10,13,16,.64)');ctx.fillStyle=cover;ctx.fillRect(0,0,width,height);
    const write=(text,x,y,size,color='#fff',bold=false,max=width-2*margin)=>{ctx.fillStyle=color;ctx.font=size+'px '+(bold?'Anton, sans-serif':'InterV, sans-serif');ctx.fillText(String(text),x,y,max);};
    write('SV/BSC MÖRLENBACH',margin,height*.105,Math.round(width*.024),'#d6ff41');ctx.fillStyle='#d6ff41';ctx.fillRect(margin,height*.135,width*.10,6);
    write(team?'SEASON RECAP':season.beendet?'YOUR PROJECT 696 RECAP':'PLAYER CARD',margin,height*.225,Math.round(width*.047),'#f4f3ed',true);
    write(d.name,margin,height*.29,Math.round(width*.029),'#d0dbe7');
    write(km(team?t.meter:own.distance)+' KM',margin,height*.50,Math.round(width*.108),'#fff',true);
    const rows=team?[[fmt(t.anzahl),'bestätigte Läufe'],[fmt((t.zeit||0)/60,0),'Trainingsminuten'],[fmt(t.aktive),'aktive Teilnehmer'],[fmt(t.teamlaeufe),'Läufe im Wolfpack']]:
      [[own.runs.length,'bestätigte Läufe'],[own.activeDays,'Lauftage'],[km(own.longest?.meter||0)+' km','längster Lauf'],[own.bestPace?clock(own.bestPace)+' /km':'–','beste Pace ab 3 km']];
    for(const [i,[v,label]] of rows.entries()){
      const x=margin+(i%2)*(width*.47),y=height*(.62+Math.floor(i/2)*.13);ctx.fillStyle='#7892aa';ctx.fillRect(x,y-height*.05,width*.37,2);
      write(v,x,y,Math.round(width*.038),'#dff4bd',true,width*.38);write(label,x,y+height*.032,Math.round(width*.020),'#eff4f9',false,width*.38);
    }
    const footer=team?'Unsere Mannschaft':includeName?String(window.__SVBC_USER?.name||'Mein Laufprofil'):'Mein Laufprofil';
    write(footer,margin,height*.93,Math.round(width*.026),'#fff',true);
    const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));if(!blob)throw new Error('Die Grafik konnte nicht gespeichert werden.');
    download(blob,'PROJECT-696-'+w+'x'+h+'.png');
  }
  const act=(art,p={})=>rpc('p696_aktion',{c:d.id,art,p});
  const lockAct=(aktion,p={})=>rpc('p696_locker',{c:d.id,aktion,p});
