  'use strict';
  let H=null;                       // Werkzeuge aus spielschicht.js (esc, blatt, kopf …)
  const gezeigt=new Set();          // Angriffe, deren Blatt auf diesem Gerät schon offen war
  const e=v=>H.esc(v), g=n=>H.goldTxt(n);
  const zeit=t=>{const x=new Date(t);return x.toLocaleDateString('de-DE',{weekday:'long',timeZone:'Europe/Berlin'})+', '+x.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})+' Uhr';};
  const tagUhr=t=>{const x=new Date(t);return x.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',timeZone:'Europe/Berlin'})+', '+x.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'})+' Uhr';};
  const und=l=>l.length>1?l.slice(0,-1).join(', ')+' und '+l[l.length-1]:l.join('');
  const wer=n=>n||'Ein ausgetretener Spieler';
  const stempel=(t,art)=>'<p class="p696es-stempel '+(art||'')+(H.ruhig()?'':' rein')+'">'+t+'</p>';

  // ===== 23 Endstand =====
  const EHRE={duelle:['Duellkönig',w=>w===1?'1 Duell gewonnen':g(w)+' Duelle gewonnen'],einheiten:['Meiste Einheiten',w=>g(w)+(w===1?' Einheit':' Einheiten')],
    dauer:['Bester Dauerläufer',w=>g(w)+' Minuten in Dauerläufen'],gemeinsam:['Teamplayer',w=>w===1?'1 gemeinsamer Lauf':g(w)+' gemeinsame Läufe']};
  function endstandHtml(d,s){
    const x=s.endstand,sp=s.spiel,ich=x.ich,pod=x.podest||[],sieger=pod.filter(p=>p.platz===1);
    const drei=pod.slice(0,3),podest=[drei[1],drei[0],drei[2]].filter(Boolean),name=p=>p.meins?'<b>Du</b>':e(p.name);
    const offen=x.fest?[]:(sp.packs_offen||[]);
    const ehre=(x.ehrungen||[]).map(a=>{const [t,w]=EHRE[a.art]||[a.art,g];
      return '<li class="'+(a.meins?'ich':'')+'"><b class="p696sp-heim">'+t+'</b><span class="p696es-wer">'+(a.namen.length?e(und(a.namen)):'niemand')+'</span>'+(a.namen.length?'<span class="p696sp-leise klein">'+w(a.wert)+'</span>':'')+'</li>';}).join('');
    const listen=H.LISTEN.map(([k,t])=>{const l=x.listen?.[k]||[];return '<div class="p696sp-karte"><span>'+t+'</span>'+(l.length?'<ol class="p696sp-podest">'+l.map(p=>
      '<li><span class="p696sp-pos">'+e(p.platz)+'</span><span class="p696sp-name">'+name(p)+'</span><b>'+H.wertTxt(k,p.wert)+'</b></li>').join('')+'</ol>':'<b>niemand</b>')+'</div>';}).join('');
    return '<div class="p696sp p696sp-seite p696sp-start p696es-endstand" data-spiel-start data-endstand="'+(x.fest?'fest':'vorlaeufig')+'">'+
      H.kopf('696 Run Club',x.fest?'Endstand':'Vorläufiger Endstand',H.ichKnopf)+H.gestrichenHtml(d,s)+H.leitHinweis(s)+
      (x.fest?'':'<p class="p696sp-hinweis" data-frist>Die Spielleitung prüft noch. Fest ist der Stand am '+tagUhr(x.fest_ab)+'.</p>')+
      '<section class="p696es-buehne"><h2 class="p696es-sieger">'+(sieger.length?e(und(sieger.map(p=>p.meins?'Du':p.name))):'Niemand')+'</h2>'+
        (sieger.length?'<p>'+(sieger.length>1?'gewinnen':sieger[0].meins?'gewinnst':'gewinnt')+' mit <b>'+g(sieger[0].gold)+' Gold</b></p><span class="p696es-marke">PLATZ 1</span>':'')+
        '<div class="p696sp-podest2">'+podest.map(p=>'<div class="p696sp-stufe '+(p===drei[0]?'gold':p===drei[1]?'silber':'bronze')+(p.meins?' ich':'')+'"><span class="p696sp-pname">'+name(p)+'</span><div class="p696sp-sockel"><b>'+e(p.platz)+'</b><span>'+g(p.gold)+'</span></div></div>').join('')+'</div></section>'+
      (offen.length?'<div class="p696sp-k"><p class="p696sp-lbl orange">'+(offen.length===1?'Ein Pack wartet noch':offen.length+' Packs warten noch')+'</p><span class="p696sp-leise">Öffne sie bis '+tagUhr(x.fest_ab)+'. Danach verfallen sie.</span><div class="p696sp-offen">'+
        offen.map(p=>'<button type="button" class="p696sp-packknopf" data-spiel="oeffnen" data-pack="'+e(p.id)+'">'+H.packSvg(p.stufe,false,p.quelle)+'<span><b>'+e(H.packName(p))+'</b><br>'+e(p.text||'')+'</span></button>').join('')+'</div></div>':'')+
      (ich?'<div class="p696es-ich" data-ich><span><b>Du</b> · Platz '+e(ich.platz)+' von '+e(x.teilnehmer)+'</span><b class="p696sp-heim">'+g(ich.gold)+' Gold</b></div>'+
        '<p class="p696sp-lbl">Deine vier Wochen</p><div class="p696es-drei"><div><b class="p696sp-heim">'+g(ich.einheiten)+'</b><span>'+(ich.einheiten===1?'Einheit':'Einheiten')+'</span></div><div><b class="p696sp-heim">'+H.kmKurz(ich.meter)+'</b><span>Laufkilometer</span></div><div><b class="p696sp-heim">'+g(ich.packs)+'</b><span>Packs</span></div></div>':'')+
      '<p class="p696sp-lbl">Ehrungen</p><ul class="p696es-ehrungen">'+ehre+'</ul>'+
      '<details class="p696es-listen"><summary>Die ersten drei jeder Liste</summary><div class="p696sp-wochenkarten">'+listen+'</div></details>'+
      '<p class="p696sp-leise klein mitte">Das Gold verfällt mit dem Ende der Challenge.</p>'+
      '<button type="button" class="p696sp-gross-knopf" data-go="tab/tabelle">Ganze Tabelle ansehen</button></div>';
  }

  // ===== 32 Doppelpass: Mitläufer wählen =====
  function doppelpassWahl(sub,stand){
    const p=stand?.doppelpass;if(!p)return;
    const kasten=document.createElement('div');kasten.className='p696sp-karte p696es-pass';kasten.dataset.doppelpass='';
    if(!p.aktiv){kasten.innerHTML='<b>Dein Doppelpass ist gespielt.</b><br><span>Der Lauf zählt für dich'+(p.name?' und '+e(p.name):'')+' doppelt.</span>';}
    else{
      const malen=()=>{
        const alt=kasten.querySelector('select')?.value||p.mit||'';
        const leute=[...sub.querySelectorAll('input[name="mit"]')].filter(i=>i.type!=='checkbox'||i.checked).map(i=>(stand.mitspieler||[]).find(m=>m.id===i.value)).filter(Boolean);
        const an=leute.length===1?leute[0].id:leute.some(m=>m.id===alt)?alt:'';
        kasten.innerHTML='<b>Dein Doppelpass ist aktiv.</b><br><span>'+(!leute.length?'Wähl zuerst, mit wem du gelaufen bist. Für einen davon zählt der Lauf auch doppelt.':leute.length===1?'Der Lauf zählt für dich und '+e(leute[0].name)+' doppelt.':'Für wen soll der Lauf auch doppelt zählen?')+'</span>'+
          (leute.length===1?'<input type="hidden" name="doppelpass" value="'+e(an)+'">':leute.length?'<label class="p696sp-ohne">Mitläufer<select name="doppelpass" required><option value="">Bitte auswählen</option>'+leute.map(m=>'<option value="'+e(m.id)+'"'+(m.id===an?' selected':'')+'>'+e(m.name)+'</option>').join('')+'</select></label>':'');
      };
      sub.addEventListener('change',ev=>{if(ev.target.name==='mit')malen();});
      // Auswahl über Suche oder Chips baut die Liste neu, ohne ein change auszulösen
      const liste=sub.querySelector('form');if(liste&&window.MutationObserver)new MutationObserver(l=>{if(l.some(m=>!kasten.contains(m.target)&&m.target!==kasten&&[...m.addedNodes,...m.removedNodes].some(n=>n!==kasten&&n.querySelector?.('input[name="mit"]')||n.name==='mit')))malen();}).observe(liste,{childList:true,subtree:true});
      malen();
    }
    const vor=sub.querySelector('.p696sp-lager')||sub.querySelector('.p696sp-status');vor.before(kasten);
  }
  const doppelpassFeld=f=>{const w=f.get('doppelpass');if(w===null)return {};if(!w)throw new Error('Wähl den Mitläufer für deinen Doppelpass.');return {doppelpass:w};};

  // ===== Angriffe: 09 Blutgrätsche, 18 Abwerbung, 19 Rote Karte, 20 Abstauber =====
  const ANG={blutgraetsche:{frage:'Wen grätschst du?',text:'Du nimmst einem Spieler über dir bis zu 100 Gold ab. Alle sehen es im Verlauf.',knopf:n=>n+' grätschen',leer:'Grätschen'},
    abwerbung:{frage:'Bei wem wirbst du ab?',text:'Du holst dir eine Karte aus dem Squad auf deine Bank. Wer dort steht, siehst du nach dem Angriff.',knopf:n=>n+' angreifen',leer:'Angreifen'},
    rotekarte:{frage:'Wem zeigst du Rot?',text:'Das Squad zahlt drei Tage nichts: kein Gold und keine Sonntags-Packs. Eigene Packs laufen weiter.',knopf:n=>n+' Rot zeigen',leer:'Rot zeigen'},
    abstauber:{frage:'Bei wem staubst du ab?',text:'Du bekommst dasselbe Gold wie dein Ziel aus dem nächsten Pack. Das Ziel verliert nichts, ein Schatz zählt nicht mit.',knopf:n=>'Bei '+n+' abstauben',leer:'Abstauben'}};
  const zielListe=(l,ich)=>l.length?'<div class="p696sp-wahl p696es-ziele">'+l.map(z=>{const zu=z.pausiert||z.geschuetzt_bis;
    return '<label class="'+(zu?'zu':'')+'"><input type="radio" name="ziel" value="'+e(z.id)+'"'+(zu?' disabled':'')+'><span><b class="p696es-pl">'+e(z.platz)+'</b><i class="p696sp-wahltext"><b>'+e(z.name)+'</b>'+
      (z.pausiert?'<small>pausiert gerade</small>':z.geschuetzt_bis?'<small>geschützt bis '+zeit(z.geschuetzt_bis)+'</small>':ich&&z.gold>ich.gold?'<small class="p696es-vor">'+g(z.gold-ich.gold)+' Gold vor dir</small>':'')+'</i><b class="p696es-gold">'+g(z.gold)+'</b></span></label>';}).join('')+'</div>':
    '<div class="p696sp-karte"><b>Niemand steht über dir.</b><br><span>Angreifen kannst du nur Spieler, die in der Tabelle vor dir sind. Deine Karte bleibt auf der Hand.</span></div>';
  const schutzTxt=(n,t)=>'<p class="p696sp-hinweis p696sp-mitte">'+e(n)+' ist jetzt bis '+zeit(t)+' vor Angriffen geschützt.</p>';
  const paar=(a,b)=>'<div class="p696es-paar">'+[a,b].map(x=>'<div class="'+(x.art||'')+'"><span class="p696sp-klein">'+e(x.name)+'</span><b class="p696sp-heim">'+g(x.gold)+'</b><span class="p696es-diff">'+(x.diff>0?'+':'−')+g(Math.abs(x.diff))+' Gold</span></div>').join('')+'</div>';
  // Ergebnis in dasselbe Blatt schreiben. knopf: [Text, Funktion] oder nichts
  function ergebnis(sub,html,knopf){
    const f=sub.querySelector('form'),kopfz=f.querySelector('.p696sp-kopf'),fuss=f.querySelector('.p696sp-blattfuss');
    [...f.children].forEach(c=>{if(c!==kopfz&&c!==fuss)c.remove();});
    fuss.insertAdjacentHTML('beforebegin','<div class="p696es-ergebnis" tabindex="-1">'+html+'</div><p role="status" class="p696sp-status"></p>'+(knopf?'<button type="button" class="p696-btn primary p696sp-haupt" data-weiter>'+knopf[0]+'</button>':''));
    fuss.querySelector('[data-zu]').textContent='Fertig';
    const b=f.querySelector('[data-weiter]');if(b)b.onclick=()=>knopf[1](b);
    f.querySelector('.p696es-ergebnis').focus({preventScroll:true});sub.scrollTop=0;
  }
  const zumVerlauf=(sub,dlg)=>['Im Verlauf ansehen',()=>{sub.danach=()=>H.gehe(dlg,'puls');sub.close();}];
  function treffer(sub,dlg,d,art,r,refresh,msg){
    const n=r.ziel.name;
    if(r.ergebnis==='abgewehrt')return ergebnis(sub,'<div class="p696es-schild" aria-hidden="true">'+H.itemPatch('schienbeinschoner')+'</div>'+stempel('Abgewehrt','blau')+
      '<p class="p696sp-mitte"><b>'+e(n)+'</b> hatte einen Schienbeinschoner.</p><p class="p696sp-hinweis p696sp-mitte">Beide Karten sind verbraucht. Es war kein Treffer, deshalb gibt es keine Schonfrist.</p>',zumVerlauf(sub,dlg));
    if(art==='blutgraetsche')return ergebnis(sub,stempel('Treffer')+paar({name:n,gold:r.ziel.gold,diff:-r.gold,art:'minus'},{name:'Du',gold:r.ich.gold,diff:r.gold,art:'plus'})+
      '<p class="p696sp-mitte">'+(r.ich.platz<r.ich.platz_vorher?'Du springst auf <b>Platz '+e(r.ich.platz)+'</b>.':'Du bleibst auf Platz '+e(r.ich.platz)+'.')+(r.naechster?' Bis Platz '+e(r.naechster.platz)+' fehlen dir <b>'+g(r.naechster.fehlt)+' Gold</b>.':'')+'</p>'+schutzTxt(n,r.schutz_bis),zumVerlauf(sub,dlg));
    if(art==='rotekarte')return ergebnis(sub,'<div class="p696es-rot'+(H.ruhig()?'':' rein')+'" aria-hidden="true"></div><p class="p696es-wort">Platzverweis</p><div class="p696sp-karte"><span class="p696sp-klein">SQUAD VON '+e(n).toUpperCase()+'</span><br>zahlt bis <b>'+zeit(r.sperre_bis)+'</b> nichts.</div>'+
      '<p class="p696sp-hinweis p696sp-mitte">Kein Squad-Gold und keine Sonntags-Packs in dieser Zeit. Eigene Packs gibt es weiter.</p>'+schutzTxt(n,r.schutz_bis),zumVerlauf(sub,dlg));
    if(art==='abstauber')return ergebnis(sub,H.MUENZE+'<p class="p696es-wort hell">Du lauerst.</p><p class="p696sp-mitte">Sobald <b>'+e(n)+'</b> das nächste Pack öffnet, bekommst du dasselbe Gold.</p>'+
      '<p class="p696sp-hinweis p696sp-mitte">Die Karte gilt für genau ein Pack. Alle sehen im Verlauf, dass du lauerst.</p>'+schutzTxt(n,r.schutz_bis),zumVerlauf(sub,dlg));
    kartenWahl(sub,dlg,d,{id:r.id,ziel:n,karten:r.karten,schutz_bis:r.schutz_bis},refresh,msg);
  }
  // 18, Schritt 2 und 3: Karte aus dem fremden Squad wählen
  function kartenWahl(sub,dlg,d,a,refresh,msg){
    const karten=a.karten||[];
    ergebnis(sub,'<h4 class="p696sp-heim">Das Squad von '+e(a.ziel)+'</h4><p>Kein Schienbeinschoner. Such dir eine Karte aus.</p><div class="p696sp-skgitter p696es-wahl" role="radiogroup" aria-label="Karte wählen">'+karten.map(k=>'<label class="'+(k.eigen?'zu':'')+'"><input type="radio" name="karte" value="'+e(k.id)+'"'+(k.eigen?' disabled':'')+'>'+
      H.karteHtml(k,{nurAnsicht:true,status:k.eigen?'Das bist du':k.habe?'Hast du, steigt auf':'Zum Mitnehmen'})+'</label>').join('')+'</div><p class="p696sp-hinweis">Deine eigene Karte kannst du nicht holen. Hast du eine Karte schon, steigt sie eine Stufe auf.'+(a.schutz_bis?' Wählen kannst du bis '+zeit(a.schutz_bis)+'.':'')+'</p>',
      ['Karte wählen',async b=>{
        const id=sub.querySelector('[name="karte"]:checked')?.value,st=sub.querySelector('.p696sp-status');if(!id||b.disabled)return;
        b.disabled=true;b.setAttribute('aria-busy','true');
        try{
          const r=await H.api2(d,'abwerben',{angriff:a.id,spieler:id}),k=r.karte;
          const frei=!r.aufgestellt&&r.plaetze_frei>0;
          ergebnis(sub,stempel('Abgeworben')+'<div class="p696sp-mitte p696es-eine">'+H.karteHtml(k,{nurAnsicht:true,ohneStatus:true})+'</div><p class="p696sp-mitte">'+(r.aufgestellt?'<b>'+e(k.name)+'</b> steht schon in deinem Squad und zahlt jetzt mehr.':'<b>'+e(k.name)+'</b> liegt jetzt auf deiner Bank. Gold gibt es ab dem Aufstellen.')+'</p>'+schutzTxt(a.ziel,r.schutz_bis),
            frei?['Ins Squad stellen',async c=>{c.disabled=true;try{await H.api2(d,'aufstellen',{spieler:k.id});msg(k.name+' steht in deinem Squad.');sub.close();}catch(err){c.disabled=false;sub.querySelector('.p696sp-status').textContent=err.message;}}]:
              ['Zum Squad',()=>{sub.danach=()=>H.gehe(dlg,'squad');sub.close();}]);
        }catch(err){b.disabled=false;b.removeAttribute('aria-busy');st.textContent=err.message;}
      }]);
    const b=sub.querySelector('[data-weiter]');b.disabled=true;b.classList.add('p696es-angriff');
    sub.querySelector('[data-zu]').textContent='Später wählen';
    sub.querySelectorAll('[name="karte"]').forEach(i=>i.onchange=()=>{b.disabled=false;b.scrollIntoView({block:'nearest',behavior:H.ruhig()?'auto':'smooth'});b.textContent=(karten.find(k=>k.id===i.value)?.name||'Karte')+' mitnehmen';});
  }
  async function angriff(dlg,d,karte,refresh,msg){
    const A=ANG[karte?.sonder],uid=P696Tracker.owner();if(!A||!uid)return;
    const antwort=await H.api2(d,'ziele'),ich=antwort.ich;let liste=antwort.ziele||[];
    if(!dlg.open||uid!==P696Tracker.owner())return;
    const [titel]=H.SONDER[karte.sonder];
    const sub=H.blatt(dlg,titel,'<div class="p696es-kartekopf">'+H.itemPatch(karte.sonder)+'<div><b>'+A.frage+'</b><span>'+A.text+'</span></div></div>'+(liste.length?'<p class="p696sp-klein">ÜBER DIR IN DER TABELLE</p>':'')+'<div data-liste>'+zielListe(liste,ich)+'</div>'+
      (liste.length?'<p class="p696sp-hinweis">Ob jemand einen Schienbeinschoner hat, siehst du nicht. Dann verpufft die Karte. Nach dem Angriff ist sie verbraucht. Nur wenn die App ihn ablehnt, bleibt sie auf deiner Hand.</p>':''),
      liste.length?async(f,s)=>{
        const ziel=f.get('ziel');if(!ziel)throw new Error('Wähl zuerst einen Spieler.');
        if(uid!==P696Tracker.owner())throw new Error('Bitte öffne deine Karten neu.');
        let r;
        try{r=await H.api2(d,'angreifen',{id:karte.id,ziel});}
        catch(err){ // Die Lage hat sich geändert: Liste neu holen, die Meldung bleibt stehen
          const neu=await H.api2(d,'ziele').catch(()=>null);if(neu&&s.isConnected){liste=neu.ziele||[];s.querySelector('[data-liste]').innerHTML=zielListe(liste,neu.ich);knopf();}
          throw err;
        }
        if(!s.isConnected)return false;
        if(!['treffer','abgewehrt'].includes(r?.ergebnis))throw new Error('Der Angriff ist nicht bestätigt. Geh zurück und öffne deine Karten neu, dort siehst du, ob die Karte noch da ist.');
        // Die Karte ist verbraucht. Bis die Runde neu geladen ist, soll niemand sie noch einmal antippen
        dlg.querySelectorAll('.p696-body [data-id="'+karte.id+'"]').forEach(x=>{x.disabled=true;x.setAttribute('aria-busy','true');});
        treffer(s,dlg,d,karte.sonder,r,refresh,msg);return false;
      }:null,A.leer,refresh);
    const haupt=sub.querySelector('.p696sp-haupt');
    function knopf(){if(!haupt?.isConnected)return;const z=liste.find(x=>x.id===sub.querySelector('[name="ziel"]:checked')?.value);haupt.textContent=z?A.knopf(z.name):A.leer;haupt.toggleAttribute('data-leer',!z);}
    if(haupt){haupt.classList.add('p696es-angriff');sub.addEventListener('change',knopf);knopf();}
  }

  // ===== 24 und 25: Angriff auf dich, dazu das Ergebnis eines Abstaubers =====
  function aufDich(a,sp){
    const von=wer(a.von),ab=a.ergebnis==='abgewehrt',was={blutgraetsche:'wollte dich grätschen',abwerbung:'wollte dir eine Karte abwerben',rotekarte:'wollte dir Rot zeigen',abstauber:'wollte bei dir abstauben'}[a.art];
    if(ab)return '<div class="p696es-schild" aria-hidden="true">'+H.itemPatch('schienbeinschoner')+'</div>'+stempel('Abgewehrt','blau')+'<p class="p696sp-mitte">'+e(von)+' '+was+'. Dein <b>Schienbeinschoner</b> hat gehalten.</p>'+
      '<div class="p696sp-karte p696es-zeile"><span>Dein Gold bleibt</span><b class="p696sp-heim">'+g(sp.gold)+'</b></div><p class="p696sp-hinweis p696sp-mitte">Der Schienbeinschoner ist verbraucht, die Angriffskarte auch. Es war kein Treffer, deshalb gibt es keine Schonfrist.</p>';
    const kopf={blutgraetsche:'Gegrätscht',abwerbung:'Abgeworben',rotekarte:'Platzverweis',abstauber:'Abstauber'}[a.art];
    const text={blutgraetsche:e(von)+' hat dir <b>'+g(a.gold)+' Gold</b> abgenommen. Du stehst jetzt auf Platz '+e(sp.platz)+'.',
      abwerbung:e(von)+' hat dir <b>'+e(a.spieler||'eine Karte')+'</b> aus dem Squad geholt. Du hast einen freien Platz.',
      rotekarte:e(von)+' hat dir Rot gezeigt. Dein Squad zahlt bis <b>'+zeit(a.sperre_bis||a.am)+'</b> nichts. Deine eigenen Packs laufen weiter.',
      abstauber:e(von)+' staubt bei dir ab: dasselbe Gold wie aus deinem nächsten Pack. Du verlierst nichts.'}[a.art];
    const rev=a.von_ueber_mir&&sp.angriffe_an?(sp.hand||[]).find(x=>H.ANGRIFF.has(x.sonder)):null;
    return stempel(kopf)+(a.art==='blutgraetsche'&&a.von?paar({name:'Du',gold:sp.gold,diff:-a.gold,art:'minus'},{name:von,gold:a.von_gold,diff:a.gold,art:'plus'}):'')+'<p class="p696sp-mitte">'+text+'</p>'+
      (a.schutz_bis&&new Date(a.schutz_bis)>new Date()?'<div class="p696sp-karte p696es-schutz">'+H.ikon('schild')+'<div><b>'+Math.round((new Date(a.schutz_bis)-new Date(a.am))/36e5)+' Stunden Schonfrist</b><br><span>Bis '+zeit(a.schutz_bis)+' kann dich niemand angreifen.</span></div></div>':'')+
      (rev?'<div class="p696sp-karte"><span class="p696sp-klein">REVANCHE</span><br>'+e(von)+' steht über dir. Du hast eine Karte „'+e(H.SONDER[rev.sonder][0])+'“ auf der Hand.</div>':'');
  }
  function meldungen(dlg,d,s,refresh){
    const sp=s.spiel;if(!sp?.teilnahme||!dlg.open||dlg.querySelector('dialog[open]')||P696Tracker.state?.()?.run)return;
    const eins=(sp.angriffe||[]).find(a=>!gezeigt.has(a.id)),ab=eins?null:(sp.abgestaubt||[]).find(a=>!gezeigt.has(a.id));
    const x=eins||ab;if(!x)return;
    gezeigt.add(x.id);
    const zumKarten=eins&&eins.ergebnis==='treffer';
    const sub=H.blatt(dlg,eins?'Angriff auf dich':'Abstauber',eins?aufDich(eins,sp):stempel('Abgestaubt')+'<p class="p696sp-plus">+'+g(ab.gold)+'</p><p class="p696sp-goldwort">GOLD</p><p class="p696sp-mitte">'+e(ab.ziel)+' hat ein '+e(H.STUFE[ab.stufe]||'')+'-Pack geöffnet: '+g(ab.gold)+' Gold. Du bekommst dasselbe.</p><p class="p696sp-mitte">Neuer Stand: <b>'+g(sp.gold)+' Gold</b> · Platz '+e(sp.platz)+'</p>',
      async()=>{sub.danach=()=>H.gehe(dlg,zumKarten?'karten':eins?'puls':'tabelle');},zumKarten?'Zu deinen Karten':eins?'Im Verlauf ansehen':'Zur Tabelle',null);
    sub.classList.add('p696es-blatt');sub.tabIndex=-1;sub.focus({preventScroll:true});sub.ohneNeuladen=true;sub.dataset.angriff=x.id;
    if(zumKarten){sub.querySelector('[data-zu]').insertAdjacentHTML('beforebegin','<button type="button" class="p696sp-neben" data-verlauf>Im Verlauf ansehen</button>');
      sub.querySelector('[data-verlauf]').onclick=()=>{sub.danach=()=>H.gehe(dlg,'puls');sub.close();};}
    H.api2(d,'angriff_gesehen',{ids:[x.id]}).catch(()=>{});
    sub.addEventListener('close',()=>{sp.angriffe=(sp.angriffe||[]).filter(a=>a.id!==x.id);sp.abgestaubt=(sp.abgestaubt||[]).filter(a=>a.id!==x.id);if(!sub.danach)setTimeout(()=>meldungen(dlg,d,s,refresh),0);});
  }

  // Zeilen auf Start und Karten: offene Abwerbung, lauernder Abstauber
  function startZeilen(sp){
    const o=sp.abwerbung_offen,l=sp.lauert||[];
    return (o?'<div class="p696sp-k p696sp-zeile p696sp-packkarte" data-abwerbung><div><p class="p696sp-lbl orange">Abwerbung bei '+e(o.ziel)+'</p><b>Such dir noch eine Karte aus</b></div><button type="button" class="p696sp-knopf" data-spiel="ex-abwerben">Wählen</button></div>':'')+
      (l.length?'<div class="p696sp-k p696sp-zeile" data-lauert>'+H.itemPatch('abstauber')+'<div><p class="p696sp-lbl">Abstauber läuft</p><b>'+e(und(l))+' · wartet auf das nächste Pack</b></div></div>':'');
  }
  const squadHinweis=q=>q?.gesperrt_bis?'<div class="p696sp-k p696es-sperre" data-gesperrt><b>Rote Karte: Dein Squad zahlt gerade nichts.</b><span class="p696sp-leise">Ab '+zeit(q.gesperrt_bis)+' geht es weiter. Deine eigenen Packs laufen normal.</span></div>':'';
  function verlaufKarte(x,kopfz){
    const von=e(wer(x.name)),ziel=x.ziel_ich?'dich':e(x.ziel),bei=x.ziel_ich?'dir':e(x.ziel),ab=x.ergebnis==='abgewehrt';
    const t=ab?von+' greift '+ziel+' mit '+e(H.SONDER[x.art][0])+' an. Der Schienbeinschoner hält.':
      x.art==='blutgraetsche'?von+' grätscht '+ziel+': '+g(x.gold)+' Gold wandern.':
      x.art==='rotekarte'?von+' zeigt '+(x.ziel_ich?'dir':e(x.ziel))+' Rot. Das Squad zahlt bis '+zeit(x.sperre_bis)+' nichts.':
      x.art==='abwerbung'?(x.spieler?von+' holt '+e(x.spieler)+' aus '+(x.ziel_ich?'deinem Squad.':'dem Squad von '+e(x.ziel)+'.'):von+' wirbt bei '+bei+' ab.'):
      x.gestrichen?von+' hat bei '+bei+' abgestaubt. Das Pack wurde gestrichen, das Gold ist zurück.':x.erledigt?von+' staubt bei '+bei+' ab: '+g(x.gold)+' Gold.':von+' lauert bei '+bei+' auf das nächste Pack.';
    return '<li class="p696sp-k p696sp-ev p696es-ev'+(ab?' ab':'')+'">'+H.itemPatch(ab?'schienbeinschoner':x.art)+'<div>'+kopfz(ab?'Angriff abgewehrt':e(H.SONDER[x.art][0]),x)+'<p class="p696sp-evtext">'+t+'</p></div></li>';
  }
  const regelTeil=(w,karte)=>w?.angriff?karte('Angriffe','Angreifen kannst du nur Spieler, die in der Gold-Tabelle über dir stehen. Nach einem Treffer ist das Ziel '+e(w.angriff.schutz_stunden)+' Stunden geschützt. Wer pausiert, wird nicht angegriffen. In den letzten '+e(w.angriff.ende_stunden)+' Stunden der Challenge gibt es keine Angriffe. Lehnt die App einen Angriff ab, bleibt deine Karte auf der Hand.')+
    karte('Wird ein Lauf gestrichen','Ein Angriff bleibt bestehen, auch wenn der Lauf hinter der Karte gestrichen wird. Eine Spielerkarte aus einem gestrichenen Pack verschwindet überall, auch nach einer Abwerbung.')+
    karte('Am Ende','Karten, die du nicht gespielt hast, verfallen mit der Runde. Packs öffnest du bis zum Tag danach um 12:00 Uhr, dann steht der Endstand fest.'):'';
  async function tun(art,b,dlg,d,s,refresh,msg){
    if(art==='ex-angriff')return angriff(dlg,d,s.spiel?.hand?.find(x=>x.id===b.dataset.id),refresh,msg);
    if(art==='ex-abwerben'){const o=s.spiel?.abwerbung_offen;if(!o)return;const sub=H.blatt(dlg,'Abwerbung','',null,'',refresh);kartenWahl(sub,dlg,d,o,refresh,msg);}
  }
  return {werkzeug:h=>{H=h;},endstandHtml,doppelpassWahl,doppelpassFeld,startZeilen,squadHinweis,verlaufKarte,regelTeil,meldungen,tun};
})();

/* 696 Spielschicht. Nur in Spielrunden (d.spiel, 465).
   Stufe 1 (0.99.590): Einheit eintragen, Nachweise, Melden, Spielleitung. Server: public.p696_einheit (467), Edge Function laufclub-auslesen.
   Stufe 2 (0.99.600): Packs, Gold, Tabelle, Verlauf mit Daumen, Regeln und Chancen, Krank melden. Server: public.p696_spiel (468).
   Stufe 3 (0.99.610): Anmeldung mit Einwilligung 696-2, Vorfreude-Packs vor dem Start, Geschenk-Packs an Silvester und Neujahr (469).
   Bildschirme 11 Anmeldung, 30 Vor dem Start, 35 Start an Silvester.
   Stufe 4 (0.99.620): Startpack, Squad mit Sofort-Gold, Wechsel, Aufstieg, Kartenwert, Sonntags-Packs (470).
   Bildschirme 05 Squad, 10 Sonntags-Packs, 14 Spielerkarte, 26 Karte wechseln, 31 Startpack.
   Stufe 5 (0.99.630): Wochenwertung, Endwertung, Duell, gemeinsamer Lauf, Trainingslager, Foto-Aufgabe, Mannschaftsziel (472).
   Bildschirme 06 Tabelle mit Woche und Duell, 10 Wochenabschluss, 13 Duell fordern, 29 Foto-Aufgabe, 32 Gemeinsamer Lauf.
   Bildschirme aus docs/696-spielschicht/ui-konzept: 01 Start, 02 Einheit eintragen, 03 Pack öffnen, 04 Verlauf, 06 Tabelle, 08 Schatz,
   R1 aus FAHRPLAN.md (23.12.2026, 504): Pack mit allem auf einmal, Wechsel ohne Neuladen, Suche beim gemeinsamen Lauf, Melden als Knopf,
   Grund bei „Wird geprüft“, Pflichtprüfung in der Liste der Spielleitung.
   0.99.732 (511, 512): Tagespack statt Tagesgold, Geschenk in Silber, Schallmauern 10 km, gemeinsam ab drei Silber, Weihnachts- und Silvesterlook, Teamfeed als Blatt.
   Spielerfotos (520): Block „Spielerfotos“ weiter unten. Ohne Haken oder ohne Foto bleiben die Anfangsbuchstaben.
   12 Spielleitung, 15 Regeln und Chancen, 16 Krank melden, 27 Eintrag melden, 28 Eintrag gestrichen, 33 Tageslimit, Stempel und Schallmauern aus 07. */
const P696Spiel = (() => {
  const states=new WeakMap(),wahl=Object.create(null);  // wahl: Filter und offene Reiter je Runde, überlebt neue d-Objekte
  const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
  const api=(d,aktion,p={})=>P696Tracker.rpc('p696_einheit',{c:d.id,aktion,p});
  const api2=(d,aktion,p={})=>P696Tracker.rpc('p696_spiel',{c:d.id,aktion,p});
  const api3=(d,aktion,p={})=>P696Tracker.rpc('p696_spielerfotos',{c:d.id,aktion,p});
  const STUFE={bronze:'Bronze',silber:'Silber',gold:'Gold',legende:'Legende'};
  const RANG={bronze:1,silber:2,gold:3,legende:4};
  // Garnfarben aus dem UI-Konzept (AUFTRAG 6), bis echte Patch-Bilder kommen
  const GARN={bronze:'#d9925f',silber:'#c5d6e2',gold:'#e6c15a',legende:'#c4a4ff'};
  const SONDER={joker:['Joker','Doppeltes Gold aus dem Pack deines Laufs. Der Schatz zählt einfach.'],doppelpack:['Doppelpack','Dein nächster Lauf bringt zwei Packs.'],
    elfmeter:['Elfmeter','Gold oder Legende: Pack doppelt. Sonst keins.'],doppelpass:['Doppelpass','Dein nächster gemeinsamer Lauf zählt für dich und einen Mitläufer doppelt: ihr zieht dafür beide ein zweites Pack derselben Art.'],
    videobeweis:['Videobeweis','Du ziehst ein geöffnetes Pack einmal neu. Das neue Ergebnis gilt, auch wenn es schlechter ist. Kein Neuziehen beim Schatz, beim Startpack und beim Tagespack.'],vorlage:['Vorlage','Du verschenkst ein Bronze-Pack.'],schienbeinschoner:['Schienbeinschoner','Wehrt den nächsten Angriff auf dich ab. Wirkt von selbst.'],
    blutgraetsche:['Blutgrätsche','100 Gold von einem Spieler über dir.'],abwerbung:['Abwerbung','Du holst eine Karte aus einem fremden Squad.'],
    rotekarte:['Rote Karte','Ein Squad zahlt drei Tage nichts.'],abstauber:['Abstauber','Du bekommst so viel Gold wie dein Ziel aus seinem nächsten Pack. Es behält sein Gold. Schatz und Tagespack zählen nicht.']};
  const ANGRIFF=new Set(['blutgraetsche','abwerbung','rotekarte','abstauber']);
  const EX=typeof P696Endspiel!=='undefined'?P696Endspiel:null;  // Stufen 6 bis 8: endspiel.js
  const goldTxt=n=>Number(n||0).toLocaleString('de-DE');
  const prozent=n=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:1})+' %';
  const ruhig=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // 696-Folienpacks mit Originalwappen
  // Eigenes Aussehen je Quelle (Lukas, 23.12.2026): Vorfreude im Weihnachtslook, Geschenk an Silvester und Neujahr, Tagespack kleiner. Die Folie der Stufe bleibt darunter.
  const LOOK={vorfreude:['weihnacht','Vorfreude-Pack','#ff8f86'],geschenk:['silvester','Geschenk-Pack','#f6d777'],tag:['tag','Tagespack','#c7dfbb']};
  const lookVon=q=>typeof q==='string'&&Object.hasOwn(LOOK,q)?LOOK[q]:null;
  const packName=pk=>pk?.quelle==='tag'||pk?.quelle==='vorfreude'?lookVon(pk.quelle)[1]:(STUFE[pk?.stufe]||'Bronze')+'-Pack';
  function packSvg(stufe,gross,quelle){
    const tier=Object.hasOwn(GARN,stufe)?stufe:'bronze',look=lookVon(quelle);
    return '<span role="img" aria-label="'+esc(look?look[1]:STUFE[tier]+'-Pack')+'" class="p696sp-pack p696sp-foil '+tier+(look?' '+look[0]:'')+(gross?' gross':'')+'"></span>';
  }
  const daumenSvg='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 21H4V10h3zm2 0h8.2a2 2 0 0 0 2-1.6l1.3-6.5A2 2 0 0 0 18.5 10H14l.8-4.2A2 2 0 0 0 12.9 3L9 10z"/></svg>';
  const SPORT={kraft:'Kraft',rad:'Rad',schwimmen:'Schwimmen',hallenfussball:'Hallenfußball',kurs:'Kurs',ski:'Ski',mannschaftstraining:'Mannschaftstraining',hallenturnier:'Hallenturnier'};
  const MELDEN=[['bergab','Die Strecke geht bergab'],['laufband','Das war ein Laufband'],['passt_nicht','Zeit oder Strecke passen nicht zum Screenshot'],['nicht_heute','Der Screenshot ist nicht von heute'],['anderes','Etwas anderes']];
  const km=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:2});
  const dauer=s=>{s=Math.max(0,Math.round(Number(s)||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
  const schnitt=(m,s)=>m>0&&s>0?dauer(Math.floor(s*1000/m)):'';  // abgerundet wie beim Aufzeichnen (clock in ui.js)
  // „Foto aufnehmen“ beendet die iPhone-App, bis ein Store-Build mit NSCameraUsageDescription draußen ist: dort nur aus der Galerie (R1, Punkt 2)
  const nurGalerie=()=>{try{const c=window.Capacitor;return !!c&&(c.isNativePlatform?.()??true)&&c.getPlatform?.()==='ios';}catch(e){return false;}};
  const galerieHinweis=()=>nurGalerie()?'<p class="p696sp-hinweis" data-nurgalerie>Wähle ein Foto aus deiner Galerie. Direkt aufnehmen geht in der iPhone-App noch nicht: Mach das Foto vorher mit der Kamera.</p>':'';
  // Ein Datumsformat für alle: je Zeile neu angelegt kostete es im langen Verlauf eine Zehntelsekunde
  const TAG_BERLIN=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}),WOCHENTAG=new Intl.DateTimeFormat('de-DE',{weekday:'long'});
  const heute=()=>TAG_BERLIN.format(new Date());
  const wann=t=>new Date(t).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const tagName=t=>{const x=new Date(t+'T12:00:00');return isNaN(x)?'':WOCHENTAG.format(x);};
  const datumLang=t=>t?new Date(String(t).slice(0,10)+'T12:00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long'}):'';
  const kuerzel=n=>String(n||'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  // Zeit aus „47:10“, „1:02:30“ oder „47“ (Minuten) in Sekunden
  function zeitLesen(t){
    const s=String(t||'').trim().replace(',','.');
    if(/^\d{1,3}(\.\d+)?$/.test(s))return Math.round(parseFloat(s)*60);
    const m=s.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
    return m&&+m[3]<60&&(!m[1]||+m[2]<60)?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):NaN;
  }
  const metersLesen=t=>Math.round(parseFloat(String(t||'').replace(',','.'))*1000);
  function zeile(e){
    const was=e.art==='sport'?esc(SPORT[e.sport]||e.sport)+' · '+esc(e.minuten)+' Min.':(e.laufband?'Laufband · ':'Lauf · ')+km(e.meter)+' km in '+dauer(e.sekunden);
    return was;
  }
  function marke(e){
    if(e.status==='gestrichen')return '<span class="p696sp-marke weg">Gestrichen</span>';
    if(e.status==='geprueft')return '<span class="p696sp-marke ok">Geprüft</span>';
    // Nur beim eigenen Eintrag: ein kleines Schild, der Grund erst auf Antippen. Für andere schickt der Server den Stand nicht mit (518).
    if(e.meins&&inPruefung(e))return '<details class="p696sp-pruefschild"><summary><span class="p696sp-marke offen">Wird geprüft</span></summary><p class="p696sp-prueftext">'+esc(pruefText(e.pruefgrund))+'</p></details>';
    return '';
  }
  // „Wird geprüft“ erklären: der Grund kommt nur beim eigenen Eintrag vom Server (504)
  const PRUEFGRUND={'Längere schnelle Abschnitte':'Ein Teil des Laufs war ungewöhnlich schnell.','Ungewöhnlich hohe Durchschnittsgeschwindigkeit':'Der Schnitt ist ungewöhnlich schnell.',
    'Zu wenig zusammenhängende Bewegung':'Die App hat zu wenig zusammenhängende Bewegung erkannt.','Ungewöhnlich langer Lauf':'Der Lauf ist ungewöhnlich lang.',
    'Laufband per Hand, Foto prüfen':'Das Laufband ist von Hand eingetragen.','Gerätetraining zur Bestätigung':'Der Lauf kommt vom Laufband.','Importierte Trainingsdatei':'Der Lauf kommt aus einer Trainingsdatei.',
    'Gleicher Nachweis wie bei einem anderen Eintrag':'Derselbe Nachweis steckt schon in einem anderen Eintrag.','Werte gegenüber dem Screenshot geändert':'Strecke oder Zeit weichen vom Screenshot ab.',
    'Screenshot nicht von heute':'Auf dem Screenshot steht ein anderes Datum.','Sehr schnell, bitte prüfen':'Das Tempo ist sehr schnell.','Überschneidet sich mit einem anderen Lauf':'Zur selben Zeit gibt es schon einen anderen Lauf.'};
  const WEICH=['Laufstart offline oder unbestätigt','Mehrere GPS-Lücken oder Sprünge','Von Hand eingetragen','Datum auf dem Screenshot nicht erkennbar','GPS-Lücken überbrückt'];
  function pruefText(gruende){
    const g=(Array.isArray(gruende)?gruende:[]).filter(x=>!WEICH.includes(x)).map(x=>PRUEFGRUND[x]||(String(x).replace(/[.\s]+$/,'')+'.'));
    return (g.join(' ')||'An diesem Lauf ist etwas aufgefallen.')+' Die Spielleitung schaut drauf, danach zählen Kilometer, Minuten und Bestzeiten.';
  }
  const inPruefung=e=>e.meins!==false&&e.status==='offen'&&e.lauf_status==='review';
  // schritt() meldet jeden fertigen Abruf an den Ladebildschirm (ui.js); SCHRITTE ist die Zahl der Abrufe
  const SCHRITTE=13;
  async function refresh(d,schritt){
    if(!d?.spiel){states.delete(d);return;}
    // Jeder Abruf zählt einmal, auch wenn er entfällt oder scheitert. Fehlt einer, bleibt der Rest nutzbar.
    const lade=(an,f)=>(an?Promise.resolve().then(f).catch(()=>null):Promise.resolve(null)).finally(()=>schritt?.());
    // 11 Anmeldung: Wer noch nicht dabei ist, bekommt Text und Vorschau der Einwilligung vom Server
    if(!d.teilnahme){
      // Die Spielleitung muss nicht mitspielen: Prüfliste und Foto-Aufgabe gibt es auch ohne Anmeldung
      const [an,st]=await Promise.all([lade(true,()=>api2(d,'einwilligung')),lade(true,()=>api(d,'stand'))]);
      if(st?.spielleitung){
        const [leitung,aufgabe]=await Promise.all([lade(true,()=>api(d,'pruefliste')),lade(true,()=>api2(d,'aufgabe'))]);
        states.set(d,{...st,leitung,aufgabe,anmeldung:an||{}});
      }else if(an)states.set(d,{anmeldung:an});else states.delete(d);
      return;
    }
    const w0=wahl[d.id]||(wahl[d.id]={filter:'alle'}),filter=w0.filter;
    // Alles gleichzeitig, damit die Runde auch im langsamen Netz schnell steht. Nur die Prüfliste wartet auf den Stand.
    // Der Verlauf der Einheiten ist ein Rückfall: geholt wird er nur, wenn der Spielverlauf nicht lädt (beide sind am Ende der Runde über 100 KB groß).
    const standP=lade(true,()=>api(d,'stand')),pulsP=lade(true,()=>api2(d,'verlauf',{filter}));
    // Das Tagespack (511) legt der Server beim Abruf „start“ an, einmal am Tag. Gold gibt es erst beim Öffnen.
    const [s,verlauf,leitung,spiel,spielverlauf,tabelle,squad]=await Promise.all([standP,lade(true,async()=>Array.isArray((await pulsP)?.eintraege)?null:api(d,'verlauf')),lade(true,async()=>(await standP)?.spielleitung?api(d,'pruefliste'):null),
      lade(true,()=>api2(d,'start')),pulsP,lade(true,()=>api2(d,'tabelle')),lade(true,()=>api2(d,'squad'))]);
    if(!s){states.delete(d);return;}
    // Stufe 5: Duell, Foto-Aufgabe, Wochenabschluss und die Wochenwertung (Server rechnet und bucht vorher nach)
    const mit=s.teilnahme||s.spielleitung,
      wsicht=w0.wsicht==='gesamt'?'gesamt':'woche',
      [duell,aufgabe,abschluss,woche,gesamt,fotos]=await Promise.all([lade(mit,()=>api2(d,'duell')),lade(mit,()=>api2(d,'aufgabe')),
        lade(s.teilnahme,()=>api2(d,'abschluss')),lade(mit,()=>api2(d,'woche',w0.woche?{woche:w0.woche}:{})),
        lade(mit&&wsicht==='gesamt',()=>api2(d,'woche',{gesamt:true})),lade(s.teilnahme,()=>fotosLaden(d))]);
    const endstand=EX&&mit&&(spiel?.vorbei||Date.now()>Date.parse(d.ende))?await api2(d,'endstand').catch(()=>null):null;
    states.set(d,{...s,endstand,verlauf,leitung,spiel,spielverlauf,tabelle,squad,filter,duell,aufgabe,abschluss:abschluss?.abschluss||null,woche,gesamt,wsicht,meinFoto:fotos?.mein||null,tabTab:w0.tab||'gold'});
  }

  // Bild im Gerät verkleinern (JPEG, lange Seite höchstens 1568 Pixel) und die Originaldatei prüfsummen (doppelte Nachweise)
  async function bildVorbereiten(file){
    if(!file?.size)return null;
    if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type||'image/jpeg'))throw new Error('Bitte ein Bild als JPG oder PNG wählen.');
    const roh=await file.arrayBuffer();
    const datei_hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',roh))).map(b=>b.toString(16).padStart(2,'0')).join('');
    const src=URL.createObjectURL(file),img=new Image();
    try{
      img.src=src;await img.decode();
      let scale=Math.min(1,1568/Math.max(img.naturalWidth,img.naturalHeight)),q=.82;
      for(let i=0;i<7;i++){
        const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*scale));cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
        const bild=cv.toDataURL('image/jpeg',q);
        if(bild.length<2000)throw new Error('Das Bild ist zu klein. Bitte den ganzen Screenshot wählen.');
        if(bild.startsWith('data:image/jpeg;base64,')&&bild.length<=600000)return {bild,datei_hash};
        if(q>.6)q-=.1;else scale*=.8;
      }
      throw new Error('Das Bild ist zu groß. Bitte einen Ausschnitt wählen.');
    }finally{URL.revokeObjectURL(src);}
  }
  async function auslesen(d,bild,uid){
    const sb=window.SVBC?.sb;
    if(!sb?.functions)return null;
    const {data:{session}}=await sb.auth.getSession();
    if(!uid||uid!==P696Tracker.owner()||uid!==session?.user?.id||!session.access_token)return null;
    const {data,error}=await sb.functions.invoke('laufclub-auslesen',{
      headers:{Authorization:'Bearer '+session.access_token},body:{c:d.id,bild}});
    if(uid!==P696Tracker.owner())return null;
    if(error||!data?.ok)return null;
    return data.werte||null;
  }

  // Ein schneller Doppeltipp auf „Eintragen“ soll nach dem Schließen nicht gleich das nächste Blatt öffnen (der Knopf darunter liegt am Handy an derselben Stelle)
  let blattZu=0,letzterTipp=null;
  // Wechselt den Reiter der Hülle (ui.js hört auf data-go)
  function gehe(dlg,ziel){const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.go='tab/'+ziel;dlg.append(b);b.click();b.remove();}
  function blatt(dlg,title,body,save,accept,refresh,danach){
    const sub=document.createElement('dialog');sub.className='p696-sheet p696sp';sub.setAttribute('aria-label',title);
    // Blätter stehen unten am Rand, „Zurück“ immer unten in Daumennähe (Lukas, 23.12.2026)
    sub.innerHTML='<form novalidate><div class="p696sp-kopf"><h3>'+esc(title)+'</h3></div>'+body+
      '<p role="status" class="p696sp-status"></p>'+(save?'<button class="p696-btn primary p696sp-haupt">'+esc(accept)+'</button>':'')+
      '<div class="p696sp-blattfuss"><button type="button" class="p696sp-neben" data-zu>Zurück</button></div></form>';
    dlg.append(sub);sub.showModal();
    {const zu=sub.close.bind(sub);sub.close=(...a)=>{blattZu=Date.now();return zu(...a);};}
    sub.querySelector('[data-zu]').onclick=()=>sub.close();
    // Nur wenn sich etwas geändert hat, lädt die Runde neu; Wege wie „Lauf aufzeichnen“ gehen sofort weiter (Lukas, 23.12.2026: dauerte zu lange)
    sub.onclose=()=>{blattZu=Date.now();sub.remove();if(sub.ohneNeuladen||(sub.nurBeiAenderung&&!sub.geaendert)){sub.danach?.();return;}Promise.resolve(refresh?.()).catch(()=>{}).finally(()=>{if(sub.danach)sub.danach();});};
    if(danach)sub.danach=danach;
    let sendet=false;
    sub.querySelector('form').onsubmit=async e=>{
      e.preventDefault();const btn=sub.querySelector('.p696sp-haupt');if(sendet||!btn||btn.disabled)return;
      sendet=true;btn.disabled=true;btn.setAttribute('aria-busy','true');
      try{const fertig=await save(new FormData(e.target),sub);sub.geaendert=true;if(fertig!==false)sub.close();}
      catch(err){sub.querySelector('.p696sp-status').textContent=err.message;}
      finally{sendet=false;if(sub.isConnected){btn.disabled=false;btn.removeAttribute('aria-busy');}}
    };
    return sub;
  }

  const nachweisText=()=>nurGalerie()?'Aufzeichnung oder Foto aus Galerie':'Aufzeichnung oder Foto hochladen';
  // 02 Einheit eintragen: Lauf in der App aufzeichnen (Hauptweg, 0.99.631), Lauf per Screenshot oder anderer Sport
  function eintragen(dlg,d,refresh,msg){
    // Nie zwei Blätter übereinander (Doppeltipp, Neuzeichnen während des Tippens)
    if(document.querySelector('dialog.p696sp[open][aria-label="Einheit eintragen"]'))return;
    const s=states.get(d),w=s.werte||{},min=Number(w.sport_min)||30,client=crypto.randomUUID();
    const uid=P696Tracker.owner();
    let shot=null,foto=null,shotNr=0,fotoNr=0,leseAuftrag=null;
    const bearbeitet=new Set();
    const arten=(w.sportarten||Object.keys(SPORT)).map(k=>'<label class="p696sp-chip"><input type="radio" name="sport" value="'+esc(k)+'"><span>'+esc(SPORT[k]||k)+'</span></label>').join('');
    // Aufzeichnen führt zum Reiter Laufen; die Aufzeichnung wird dort ohne Nachweis zur Einheit (467, p696_einheit_aus_lauf).
    const aufzeichnen=!!dlg.querySelector('[data-go="tab/lauf"]');
    const sub=blatt(dlg,'Einheit eintragen',
      (aufzeichnen?'<div class="p696sp-aufzeichnen" data-aufzeichnen-block><div><b>Lauf in der App aufzeichnen</b><span>Zählt von selbst, ganz ohne Screenshot. Alle sehen nur Strecke und Zeit, nie deine Route.</span></div>'+
        '<button type="button" class="p696-btn primary" data-aufzeichnen>Lauf aufzeichnen</button></div><p class="p696sp-klein p696sp-oder">ODER NACHTRAGEN</p>':'')+
      '<div class="p696sp-seg" role="radiogroup" aria-label="Art der Einheit"><label><input type="radio" name="weg" value="screenshot" checked><span>Screenshot</span></label><label><input type="radio" name="weg" value="sport"><span>Anderer Sport</span></label></div>'+
      '<div data-teil="screenshot"><p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="shot" accept="image/*"><span data-shotname>Screenshot auswählen</span></label>'+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p><button type="button" class="p696-btn" hidden data-lesen>Mit Anthropic auslesen</button><p class="p696sp-hinweis" data-auslesen aria-live="polite"></p>'+
      '<div class="p696sp-zwei"><label>Strecke in km<input name="km" inputmode="decimal" autocomplete="off" placeholder="10,2"></label><label>Zeit<input name="dauer" inputmode="text" maxlength="8" autocomplete="off" placeholder="47:10"></label></div>'+
      '<label>Startzeit (optional)<input type="time" name="uhrzeit" step="60" aria-describedby="laufstart-info"></label>'+
      '<p id="laufstart-info" class="p696sp-hinweis">Für eine aktive Laufkarte und für ein gemeinsames Foto brauchen wir deine Startzeit. Ohne Uhrzeit bleibt die Karte aktiv, und das Foto zählt nicht für dich.</p>'+
      '<p class="p696sp-schnitt" data-schnitt></p><label class="p696-check"><input type="checkbox" name="laufband"><span>Auf dem Laufband gelaufen</span></label></div>'+
      '<div data-teil="sport" hidden><p class="p696sp-klein">SPORTART</p><div class="p696sp-chips">'+arten+'</div>'+
      '<p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+nachweisText()+'</span></label>'+galerieHinweis()+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p>'+
      '<label>Minuten<input name="minuten" type="number" min="1" max="'+esc(w.sport_max||600)+'" inputmode="numeric" autocomplete="off"></label><p class="p696sp-hinweis" data-min>Zählt ab '+min+' Minuten.</p></div>',
      async f=>{
        const weg=f.get('weg'),p={client,weg,tag:heute()};
        if(weg==='sport'){
          if(!f.get('sport'))throw new Error('Bitte eine Sportart wählen.');
          if(!foto)throw new Error('Ohne Nachweis geht es nicht. Bitte ein Foto hochladen.');
          Object.assign(p,{sport:f.get('sport'),minuten:Number(f.get('minuten')),bild:foto.bild,datei_hash:foto.datei_hash});
        }else{
          if(!shot)throw new Error('Ohne Nachweis geht es nicht. Bitte den Screenshot auswählen.');
          const meter=metersLesen(f.get('km')),sekunden=zeitLesen(f.get('dauer'));
          if(!Number.isFinite(meter)||meter<100)throw new Error('Bitte die Strecke in km eintragen.');
          if(!Number.isFinite(sekunden)||sekunden<60)throw new Error('Bitte die Zeit eintragen, zum Beispiel 47:10.');
          p.uhrzeit=f.get('uhrzeit')||null;
          Object.assign(p,{meter,sekunden,laufband:f.get('laufband')==='on',bild:shot.bild,datei_hash:shot.datei_hash});
        }
        if(leseAuftrag!==null){
          // Ein verspätetes Ergebnis darf auch nach einem Netzfehler die Eingabe nicht ersetzen.
          leseAuftrag=null;
          lesen.hidden=false;
          form.querySelector('[data-auslesen]').textContent='Deine Eingaben bleiben erhalten.';
        }
        const controls=[...form.querySelectorAll('input:enabled,select:enabled,button[data-lesen]:enabled,button[data-aufzeichnen]:enabled')];
        controls.forEach(el=>el.disabled=true);
        form.setAttribute('aria-busy','true');
        const status=sub.querySelector('.p696sp-status');
        status.textContent='Einheit wird gespeichert …';
        try{
          const r=await P696Tracker.rpc('p696_einheit',{c:d.id,aktion:'eintragen',p},uid);
          msg(r.wiederholt?'Schon gespeichert. Es gilt dein erster Eintrag. Bitte prüfe ihn im Verlauf.':r.lauf_status==='review'?'Eingetragen. '+pruefText(r.markiert):(r.markiert||[]).length?'Eingetragen und gezählt. Die Spielleitung schaut sich den Eintrag noch an.':'Eingetragen.');
          const x=r.id?await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'einheit',p:{id:r.id}},uid).catch(()=>null):null;
          if(uid!==P696Tracker.owner())return;
          if(x&&sub.open)sub.danach=()=>nachEintrag(dlg,d,x,refresh,msg);
        }finally{
          form.removeAttribute('aria-busy');
          controls.forEach(el=>el.disabled=false);
          status.textContent='';
        }
      },'Eintragen',refresh);
    sub.querySelector('[data-aufzeichnen]')?.addEventListener('click',()=>{
      sub.danach=()=>{
        // Immer zum Reiter Laufen, auch wenn das Blatt aus dem Club geöffnet wurde (dort steht „Loslaufen“)
        dlg.querySelector('[data-go="tab/lauf"]')?.click();
        let n=0;const fokus=()=>{const st=dlg.querySelector('[data-go="start"]');if(st){st.scrollIntoView({block:'center'});st.focus({preventScroll:true});}else if(++n<20)setTimeout(fokus,50);};fokus();
      };
      sub.ohneNeuladen=true;sub.close();
    });
    const form=sub.querySelector('form'),haupt=sub.querySelector('.p696sp-haupt');
    form.insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Eintragen geht nur am selben Tag bis 23:59 Uhr.</p>');
    const zeigen=()=>{
      const weg=form.weg.value;
      form.querySelectorAll('[data-teil]').forEach(x=>x.hidden=x.dataset.teil!==weg);
      const m=Number(form.minuten.value)||0;
      haupt.disabled=form.hasAttribute('aria-busy')||(weg==='sport'&&m<min);
      form.querySelector('[data-min]').textContent=weg==='sport'&&m>0&&m<min?'Noch '+(min-m)+(min-m===1?' Minute':' Minuten')+' bis zur Einheit. Zählt ab '+min+' Minuten.':'Zählt ab '+min+' Minuten.';
      const meter=metersLesen(form.km.value),sek=zeitLesen(form.dauer.value);
      form.querySelector('[data-schnitt]').innerHTML=meter>0&&sek>0?'Schnitt: <b>'+schnitt(meter,sek)+' pro km</b>':'';
    };
    form.addEventListener('input',zeigen);form.addEventListener('change',zeigen);zeigen();
    form.addEventListener('input',e=>{
      if(['km','dauer','laufband','uhrzeit'].includes(e.target.name))bearbeitet.add(e.target.name);
    });
    const lesen=form.querySelector('[data-lesen]');
    form.shot.addEventListener('change',async()=>{
      const nr=++shotNr;leseAuftrag=null;
      lesen.hidden=true;
      if(nr>1){
        bearbeitet.clear();
        form.km.value='';form.dauer.value='';form.uhrzeit.value='';form.laufband.checked=false;
      }
      form.querySelector('[data-shotname]').textContent='Screenshot auswählen';
      zeigen();
      const st=form.querySelector('[data-auslesen]');st.textContent='Bild wird vorbereitet …';shot=null;sub.querySelector('.p696sp-status').textContent='';
      try{
        const bild=await bildVorbereiten(form.shot.files[0]);
        if(!sub.open||nr!==shotNr)return;
        shot=bild;
        form.querySelector('[data-shotname]').textContent=shot?'Screenshot gewählt · ändern':'Screenshot auswählen';
        if(!shot){st.textContent='';return;}
        if(!s.auslesen){st.textContent='Trag Strecke und Zeit bitte selbst ein.';return;}
        lesen.hidden=false;
        st.textContent='Optional eine Bildkopie senden oder Werte selbst eintragen.';
      }catch(err){if(sub.open&&nr===shotNr)st.textContent=err.message;}
    });
    lesen.addEventListener('click',async()=>{
      if(!s.auslesen||!shot||lesen.hidden||!sub.open||form.weg.value!=='screenshot')return;
      const nr=shotNr,auftrag=Symbol(),st=form.querySelector('[data-auslesen]');
      leseAuftrag=auftrag;
      lesen.hidden=true;
      try{
        st.textContent='Wird ausgelesen …';
        const w2=await auslesen(d,shot.bild,uid).catch(()=>null);
        if(!sub.open||nr!==shotNr||leseAuftrag!==auftrag)return;
        if(!uid||uid!==P696Tracker.owner()){st.textContent='Konto gewechselt. Öffne den Run Club erneut.';return;}
        if(w2?.lesbar){
          if(!bearbeitet.has('km'))form.km.value=(w2.meter/1000).toLocaleString('de-DE',{maximumFractionDigits:2});
          if(!bearbeitet.has('dauer'))form.dauer.value=dauer(w2.sekunden);
          if(!bearbeitet.has('uhrzeit')&&/^([01]\d|2[0-3]):[0-5]\d$/.test(w2.uhrzeit))form.uhrzeit.value=w2.uhrzeit;
          if(!bearbeitet.has('laufband'))form.laufband.checked=!!w2.laufband;
          st.textContent='Ausgelesen. Bitte prüfen und bei Bedarf korrigieren.'+(w2.datum&&w2.datum!==heute()?' Der Screenshot scheint nicht von heute zu sein.':'');
        }else st.textContent='Trag Strecke und Zeit bitte selbst ein.';
        zeigen();
      }catch(err){if(sub.open&&leseAuftrag===auftrag)st.textContent=err.message;}
      finally{if(leseAuftrag===auftrag)leseAuftrag=null;}
    });
    form.foto.addEventListener('change',async()=>{
      const nr=++fotoNr;
      foto=null;
      form.querySelector('[data-fotoname]').textContent=nachweisText();
      try{
        const bild=await bildVorbereiten(form.foto.files[0]);
        if(!sub.open||nr!==fotoNr)return;
        foto=bild;sub.querySelector('.p696sp-status').textContent='';form.querySelector('[data-fotoname]').textContent=foto?'Nachweis gewählt · ändern':nachweisText();}
      catch(err){if(sub.open&&nr===fotoNr)sub.querySelector('.p696sp-status').textContent=err.message;}
    });
  }

  // 33 Nach dem Eintragen: Pack öffnen oder „Zählt. Heute aber kein Pack mehr.“
  function nachEintrag(dlg,d,x,refresh,msg){
    if(x.pack&&!x.pack.geoeffnet)return packOeffnen(dlg,d,x.pack,refresh,msg);
    const st=x.start||{},e=x.einheit||{},bonus=(x.bonus||[])[0];
    if(x.pack_grund==='elfmeter'){
      msg('Elfmeter verschossen. Dein Lauf zählt für Stempel und Wochenziel.');
      if(bonus)packOeffnen(dlg,d,bonus,refresh,msg);
      return;
    }
    if(!['tageslimit','wochenlimit'].includes(x.pack_grund)){if(bonus)packOeffnen(dlg,d,bonus,refresh,msg);return;}
    const wz=st.wochenziel||{};
    const sub=blatt(dlg,'Eingetragen','<p class="p696sp-gross">Zählt. '+(x.pack_grund==='tageslimit'?'Tageslimit erreicht.':'Wochenlimit erreicht.')+'</p>'+
      '<p>'+(x.pack_grund==='tageslimit'?'Für diesen Tag':'Für diese Woche')+' hast du alle Einheiten-Packs erhalten.</p>'+
      '<div class="p696sp-karte"><span class="p696sp-klein">'+(e.art==='sport'?'DEIN TRAINING':'DEIN LAUF')+'</span><br><b>'+zeile(e)+'</b></div><p class="p696sp-klein">DAS ZÄHLT TROTZDEM</p><ul class="p696sp-zurueck plus">'+
      (e.art==='lauf'?'<li><b>+'+km(e.meter)+' km</b> für Kilometer und Mannschaftsziel</li>':'<li><b>+'+esc(e.minuten)+' Minuten</b> Training</li>')+
      '<li>ein Stempel auf der <b>Stempelkarte</b>: '+esc(st.stempel?.n??0)+' von 16</li>'+
      '<li>eine Einheit für dein <b>Wochenziel</b>'+(wz.erreicht?': geschafft':'')+'</li></ul>'+
      '<p class="p696sp-hinweis">'+(bonus?'Dein Bonus-Pack wartet auf dich.':'Bonus-Packs zählen extra.')+'</p>',
      bonus?async()=>{sub.danach=()=>packOeffnen(dlg,d,bonus,refresh,msg);}:null,bonus?'Bonus-Pack öffnen':'',refresh);
    if(!bonus)sub.querySelector('.p696sp-blattfuss').insertAdjacentHTML('beforebegin','<button type="button" class="p696-btn primary p696sp-haupt" data-fertig>Fertig</button>');
    sub.querySelector('[data-fertig]')?.addEventListener('click',()=>sub.close());
  }

  // Sätze zu den besonderen Packs. Gold und Chance des Tagespacks kommen vom Server.
  const geschenkSatz=(pk,tag)=>'Ein '+esc(STUFE[pk.stufe]||'Silber')+'-Pack für alle.'+(/Neujahr/.test(pk.text||'')?' Frohes neues Jahr.':pk.tag===tag?' Guten Rutsch.':'');
  const tagespackSatz=sp=>(sp?.tagespack?.gold?goldTxt(sp.tagespack.gold)+' Gold'+(sp.tagespack.karte_chance>0?' und mit '+prozent(sp.tagespack.karte_chance)+' Chance eine Sonderkarte.':'.'):'Jeden Tag eins.');
  // Stufen beim gemeinsamen Lauf (512): zu zweit, ab drei, ab vier das Trainingslager
  const zuZweit=n=>({2:'zweit',3:'drei',4:'vier',5:'fünf'})[n]||n;
  const gemStufen=g=>({stufe:STUFE[g?.stufe]||'Bronze',ab:zuZweit(Number(g?.gross_ab)||3),gross:STUFE[g?.gross_stufe]||'Silber',lagerAb:zuZweit(Number(g?.lager_ab)||4),lager:STUFE[g?.lager_stufe]||'Gold'});

  // 03 Pack öffnen, 08 Schatz, 31 Startpack: aufreißen, dann liegt alles auf einmal da (R1, Punkt 6). Gold, Schatz, Spieler- und Sonderkarten sind je eine Karte.
  function packOeffnen(dlg,d,pk,refresh,msg,extra){
    const sub=document.createElement('dialog');sub.className='p696-sheet p696sp p696sp-packblatt';sub.setAttribute('aria-label','Pack öffnen');sub.style.setProperty('--licht',lookVon(pk.quelle)?.[2]||GARN[pk.stufe]||GARN.bronze);
    if(lookVon(pk.quelle))sub.classList.add('look-'+lookVon(pk.quelle)[0]);
    dlg.append(sub);sub.showModal();
    let r=null;
    sub.onclose=()=>{blattZu=Date.now();sub.remove();if(!r)return;
      // Bis die Runde neu geladen ist, stand das geöffnete Pack noch zum Öffnen da
      dlg.querySelectorAll('[data-pack="'+pk.id+'"]').forEach(x=>{x.disabled=true;x.setAttribute('aria-busy','true');});
      const p=Promise.resolve(refresh?.()).catch(()=>dlg.querySelectorAll('[data-pack="'+pk.id+'"]').forEach(x=>{x.disabled=false;x.removeAttribute('aria-busy');}));if(sub.zumSquad)p.finally(()=>gehe(dlg,'squad'));};
    const show=st=>st==='gold'||st==='legende';
    const zeig=(html,klasse)=>{sub.innerHTML='<div class="p696sp-schritt '+(klasse||'')+(ruhig()?'':' rein')+'">'+html+'</div><p role="status" class="p696sp-status"></p>';
      sub.querySelector('[data-zu]')?.addEventListener('click',()=>sub.close());sub.querySelector('.p696sp-haupt')?.focus();};
    const verdient=pk.quelle==='einheit'?'verdient mit '+esc(pk.text||''):pk.quelle==='vorfreude'?(states.get(d)?.spiel?.vor_start===false?'':'Bis zum Start jeden Tag eins. ')+'Ohne Spielerkarten, ohne Schatz.':esc(pk.text||'Bonus-Pack');
    const titel=pk.quelle==='tag'?'Dein Tagespack':pk.quelle==='vorlage'?'Vorlage aus deinem Team':pk.quelle==='vorfreude'?'Dein Vorfreude-Pack':pk.quelle==='geschenk'?esc(pk.text||'Geschenk-Pack'):pk.quelle==='start'?'Dein Startpack':
      pk.quelle==='sonntag'?'Bronze-Pack für '+esc(pk.fuer||'dein Squad'):pk.quelle==='lager'?'Trainingslager':pk.quelle==='gemeinsam'?'Gemeinsam gelaufen':pk.quelle==='doppelpass'?'Doppelpass':
      pk.quelle==='aufgabe'?'Foto-Aufgabe geschafft':pk.quelle==='ziel'?'Mannschaftsziel geschafft':'Dein '+esc(STUFE[pk.stufe])+'-Pack';
    const unter=pk.quelle==='vorlage'?'Jemand hat dir ein Bronze-Pack geschenkt.':pk.quelle==='ziel'?esc(String(pk.text||'').replace(/^Mannschaftsziel geschafft\.?\s*/,'')||'Ein Gold-Pack für jeden.'):pk.quelle==='geschenk'?geschenkSatz(pk,states.get(d)?.spiel?.heute):pk.quelle==='tag'?tagespackSatz(states.get(d)?.spiel):pk.quelle==='start'?esc(datumLang(pk.tag))+' · es geht los<br>Gold und bis zu vier zufällige Mitspieler für dein erstes Squad.':
      pk.quelle==='sonntag'?'Wochenziel im Squad geschafft':verdient;
    const schritt1=()=>zeig('<p class="p696sp-mitte">'+titel+'<br><span>'+unter+'</span></p><div class="p696sp-packbuehne '+esc(pk.stufe)+'">'+packSvg(pk.stufe,true,pk.quelle)+'</div>'+
      '<button type="button" class="p696-btn primary p696sp-haupt" data-weiter>Pack aufreißen</button><button type="button" class="p696sp-neben" data-zu>Später öffnen</button>');
    const vorStart=pk.quelle==='vorfreude'&&states.get(d)?.spiel?.vor_start!==false;  // liegen geblieben: Nach dem Start sind die Karten spielbar
    const goldKarte=(n,oben,art)=>'<div class="p696sp-spielkarte sonder goldkarte'+(art?' '+art:'')+'">'+(oben?'<span class="p696sp-klein">'+oben+'</span>':'')+MUENZE+'<b class="p696sp-plus">+'+goldTxt(n)+'</b><span class="p696sp-goldwort">GOLD</span></div>';
    const standTxt=()=>'<p class="p696sp-mitte">Neuer Stand: <b>'+goldTxt(r.gold_jetzt)+' Gold</b>'+
      (r.platz_jetzt?' · Platz '+esc(r.platz_jetzt)+(r.platz_vorher&&r.platz_jetzt<r.platz_vorher?', '+(r.platz_vorher-r.platz_jetzt===1?'einen Platz':(r.platz_vorher-r.platz_jetzt)+'\u00a0Plätze')+' hoch':''):'')+'</p>';
    const inhalt=()=>{
      const start=pk.quelle==='start',k=[],leute=start?(r.karten||[]):[];
      if(r.schatz_gold>0)k.push(goldKarte(r.schatz_gold,'DER SCHATZ','schatz'));
      if(r.gold>0||!leute.length)k.push(goldKarte(r.gold,r.schatz_gold>0?'AUS DEM PACK':''));
      if(r.spielerkarte){const c=r.spielerkarte;k.push('<div class="p696sp-spielkarte '+esc(pk.stufe)+'"><span class="p696sp-klein">SPIELERKARTE</span><div class="p696sp-foto" aria-hidden="true">'+kartenBild(c)+'</div><b>'+esc(c.name)+'</b>'+
        '<span>'+km(c.meter)+' KM · '+esc(c.einheiten||0)+' EINH.'+(c.fuenf?' · 5 KM '+dauer(c.fuenf):'')+'</span></div>');}
      if(r.sonderkarte){const [n,t]=SONDER[r.sonderkarte]||[r.sonderkarte,''];k.push('<div class="p696sp-spielkarte sonder '+patchTon(r.sonderkarte)+'">'+itemPatch(r.sonderkarte)+'<span class="p696sp-klein">'+(ANGRIFF.has(r.sonderkarte)?'ANGRIFF':r.sonderkarte==='schienbeinschoner'?'SCHUTZ':'BONUS')+'</span><b>'+esc(n)+'</b><span>'+esc(t)+'</span></div>');}
      leute.forEach(x=>k.push(karteHtml(x,{nurAnsicht:true,status:'Neu'})));
      const kopfText=start?['Dein erstes Squad',leute.length?'Trägt einer von ihnen eine Einheit ein, bekommst du Gold.':'Noch keine Mitspieler in der Runde. Karten kommen mit den Packs.']:
        r.schatz_gold>0?['Du hast ihn gefunden',(r.platz_vorher&&r.platz_jetzt&&r.platz_jetzt<r.platz_vorher?'Von Platz '+esc(r.platz_vorher)+' auf Platz '+esc(r.platz_jetzt)+'. ':'')+'Alle sehen den Schatz im Verlauf.']:
        ['Das ist drin','aus dem '+esc(pk.quelle==='geschenk'?STUFE[pk.stufe]+'-Pack zum Jahreswechsel':packName(pk))];
      const hinweis=start?(leute.length?'Der Kartenwert wächst mit ihren Einheiten. Bessere Karten ziehst du aus Gold- und Legenden-Packs.':''):
        !r.spielerkarte&&!r.sonderkarte?'':vorStart?'Noch nicht spielbar. Deine Karten bleiben auf der Hand.':
        r.spielerkarte?(r.spielerkarte.stufe>1?'Die Karte hattest du schon: Sie steigt auf Stufe '+esc(r.spielerkarte.stufe)+' und zahlt mehr.':'Die Spielerkarte liegt auf deiner Bank. Im Squad bringt sie dir Gold.'):
        states.get(d)?.spiel?.vorbei?'Die Runde ist vorbei. Sonderkarten lassen sich nicht mehr spielen.':'Sonderkarten spielst du unter „Karten“ aus.';
      zeig('<div class="p696sp-packkopf"><h2>'+kopfText[0]+'</h2><p>'+kopfText[1]+'</p></div>'+
        '<div class="p696sp-inhalt'+(k.length===1?' eine':k.length%2?' oben':'')+'" data-inhalt="'+k.length+'">'+k.map((x,i)=>x.replace('class="','style="--i:'+i+'" class="')).join('')+'</div>'+
        (hinweis?'<p class="p696sp-hinweis p696sp-mitte">'+hinweis+'</p>':'')+(start&&!(r.gold_jetzt>0)?'':standTxt())+(extra||'')+
        '<button type="button" class="p696-btn primary p696sp-haupt" data-zu2>'+(start?'Zum Squad':'Fertig')+'</button>',(r.schatz_gold>0||show(pk.stufe)?'show':'')+(start?' start':''));
      // „Zum Squad“ führt wirklich hin (Lukas, 23.12.2026)
      sub.querySelector('[data-zu2]').onclick=()=>{if(start)sub.zumSquad=true;sub.close();};
      sub.scrollTop=0;
    };
    schritt1();
    sub.addEventListener('click',async e=>{
      if(!e.target.closest('[data-weiter]')||r)return;
      const b=e.target.closest('[data-weiter]');b.disabled=true;b.setAttribute('aria-busy','true');
      // Das Pack wackelt und reißt auf, während der Server öffnet (Lukas, 23.12.2026: beim Gold-Pack fehlte jeder Effekt)
      sub.querySelector('.p696sp-pack.gross')?.classList.add('reisst');sub.querySelector('[data-zu]')?.setAttribute('hidden','');
      try{[r]=await Promise.all([api2(d,'oeffnen',{id:pk.id}),new Promise(ok=>setTimeout(ok,ruhig()?0:pk.stufe==='gold'||pk.stufe==='legende'?900:600))]);inhalt();}
      catch(err){b.disabled=false;b.removeAttribute('aria-busy');sub.querySelector('.p696sp-pack.gross')?.classList.remove('reisst');sub.querySelector('[data-zu]')?.removeAttribute('hidden');sub.querySelector('.p696sp-status').textContent=err.message;}
    });
    return sub;
  }

  // 15 Regeln und Chancen: alle Werte kommen vom Server, nichts steht fest in der App
  // 3600 heißt hier 60:00, nicht 1:00:00
  const mauerTxt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const aufzaehlung=l=>l.length>1?l.slice(0,-1).join(', ')+' und '+l[l.length-1]:l.join('');
  async function regeln(dlg,d,offen){
    const w=(await api2(d,'regeln').catch(()=>null))?.werte;
    if(!w)return;
    const tk=w.tempo_kurz||{},tl=w.tempo_lang||{},du=w.dauer||{},mm=x=>dauer(x);
    const zeilen=[['bronze','Lauf ab '+km(w.einheit_meter)+' km oder '+esc(w.sport_min)+' Minuten anderer Sport'],
      ['silber',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km mit Schnitt unter '+mm(tk.silber)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.silber)+', oder Dauerlauf ab '+Math.round(du.silber/60)+' Minuten'],
      ['gold',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km unter '+mm(tk.gold)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.gold)+', oder Dauerlauf ab '+Math.round(du.gold/60)+' Minuten'],
      ['legende',km(w.tempo_kurz_ab)+' bis '+km(w.tempo_lang_ab)+' km unter '+mm(tk.legende)+', ab '+km(w.tempo_lang_ab)+' km unter '+mm(tl.legende)]];
    const ch=w.pack_chancen||[],sk=(w.spielerkarte||{}),gem=gemStufen({stufe:w.gemeinsam_stufe,gross_ab:w.gemeinsam_gross_ab,gross_stufe:w.gemeinsam_gross_stufe,lager_ab:w.lager_ab,lager_stufe:w.lager_stufe});
    const mauerListe=l=>(l||[]).map(mauerTxt),mauerStufe=esc(STUFE[w.mauer_stufe]||'Gold');
    const karte=(t,x)=>'<div class="p696sp-karte"><b>'+t+'</b><br><span>'+x+'</span></div>';
    // Aufklappbare Abschnitte, der erste ist offen (Lukas, 23.12.2026: strukturierter und ausführlicher)
    const teil=(k,titel,inhalt)=>'<details class="p696sp-regelteil" data-regel="'+k+'"'+((offen||'kurz')===k?' open':'')+'><summary>'+titel+'</summary><div>'+inhalt+'</div></details>';
    blatt(dlg,'Regeln und Chancen',
      teil('kurz','Kurz erklärt','<ol class="p696sp-drei"><li>Trainieren bringt Packs.</li><li>Gewinnen bringt Gold.</li><li>Karten sind zum Ausspielen.</li></ol>'+
        '<p>Jede Einheit, die du einträgst oder aufzeichnest, bringt ein Pack. Im Pack steckt Gold und manchmal eine Karte. Wer am Ende der Runde das meiste Gold hat, gewinnt. Gleichstand entscheiden die Laufkilometer.</p>'+
        '<p>Eintragen geht nur am selben Tag bis 23:59 Uhr.'+(w.einheit_meter&&w.sport_min?' Ein Lauf zählt ab '+km(w.einheit_meter)+' km als Einheit, anderer Sport ab '+esc(w.sport_min)+' Minuten.':'')+'</p>'+
        (w.einheit_meter?'<p>Ein kürzerer Lauf zählt trotzdem für deine Kilometer in der Tabelle, im Duell und beim Mannschaftsziel. Er bringt nur kein Pack und keinen Stempel und steht nicht im Verlauf.</p>':''))+
      teil('packs','Welches Pack für welche Einheit','<ul class="p696sp-regeln">'+zeilen.map(([k,t])=>'<li>'+packSvg(k)+'<div><b>'+STUFE[k]+'</b><br><span>'+t+'</span></div></li>').join('')+'</ul>'+
        '<p class="p696sp-hinweis">Pro Woche zählen '+esc(w.plaetze?.tempo)+' Tempoläufe und '+esc(w.plaetze?.dauer)+' Dauerläufe für die besseren Packs. Für Einheiten gibt es bis zu '+esc(w.packs_tag)+' '+(Number(w.packs_tag)===1?'Pack':'Packs')+' pro Tag und '+esc(w.packs_woche)+' pro Woche. Bonus-Packs zählen extra. Weitere Einheiten zählen für Stempel, Wochenziel, Wertungen und Duell. Der Dauerlauf braucht einen Schnitt unter '+mm(w.dauer_schnitt)+' pro km. Bei einer Aufzeichnung läuft die Zeit vom Start bis zum Ende durch, auch an der Ampel. Auf dem Laufband zählt kein Tempo.</p>'+
        (w.tagespack?karte('Tagespack','Jeden Tag ein kleines Pack, sobald du den Run Club öffnest: '+goldTxt(w.tagesgold)+' Gold und mit '+prozent(w.tagespack.karte_chance)+' Chance eine Sonderkarte, aber nie eine Angriffskarte. Schatz und Spielerkarten stecken nicht drin.'):'')+
        karte('Vorfreude und Geschenke','Vor dem Start gibt es jeden Tag ein Vorfreude-Pack in Bronze, ohne Schatz und ohne Spielerkarten. An Silvester und Neujahr bekommt jeder ein Geschenk-Pack in '+esc(STUFE[w.geschenk_stufe]||'Bronze')+'.'))+
      teil('gold','Gold, Schatz und Spielerkarten','<table class="p696sp-tab"><thead><tr><th>Chance</th>'+ch.map(c=>'<th>'+prozent(c)+'</th>').join('')+'</tr></thead><tbody>'+
        ['bronze','silber','gold','legende'].map(k=>'<tr><th>'+STUFE[k]+'</th>'+(w.pack_gold?.[k]||[]).map(g=>'<td>'+goldTxt(g)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
        karte('Der Schatz: '+goldTxt(w.schatz_gold)+' Gold',prozent(w.schatz_chance)+' Chance in jedem anderen Pack, auch im Bronze-Pack. Im Startpack, im Tagespack und in Vorfreude-Packs steckt er nie. Alle sehen den Schatz im Verlauf.')+
        karte('Spielerkarte','Im Gold-Pack '+prozent(sk.gold)+', im Legenden-Pack '+prozent(sk.legende)+', im Silber-Pack '+prozent(sk.silber)+'. Nie deine eigene Karte.')+
        '<p class="p696sp-hinweis">Die Chancen sind für alle gleich und hängen nicht vom Tabellenplatz ab. Der Inhalt eines Packs steht fest, sobald es entsteht.</p>')+
      teil('squad','Dein Squad',karte('Bis zu vier Spielerkarten','Trägt ein Aufgestellter eine Einheit ein, bekommst du sofort Gold: '+
          ['bronze','silber','gold','legende'].map(k=>STUFE[k]+' '+goldTxt(w.squad_gold?.[k])).join(', ')+'. Gebucht wird es, sobald du in der Woche selbst trainiert hast oder pausierst. Sonst verfällt es am Sonntag.')+
        karte('Aufstieg','Ziehst du eine Karte noch einmal, steigt sie eine Stufe und zahlt '+esc(w.aufstieg_prozent)+' % mehr, bis Stufe '+(Number(w.aufstieg_max)+1)+'.')+
        karte('Sonntag','Für jede aufgestellte Karte, deren Spieler sein Wochenziel geschafft hat, ein Bronze-Pack. Es zählt dein Squad am Sonntag um 23:59 Uhr. Ein Wechsel pro Tag.')+
        karte('Startpack','Zum Start bekommst du Gold und bis zu vier zufällige Mitspieler. Sind noch nicht genug in der Runde, kommen Spielerkarten später mit den Packs.'))+
      teil('woche','Jede Woche, 5 und 10 km',karte('Wochenwertung','Vier Listen: Laufkilometer, Trainingsminuten, schnellste 5 km, schnellste 10 km. Die besten '+(w.wertung_gold||[]).length+' jeder Liste bekommen '+(w.wertung_gold||[]).map(goldTxt).join(', ')+' Gold. Am Ende der Runde zählen die schnellsten 5 und 10 km über alle Wochen noch einmal, mit '+esc(w.ende_faktor)+'-fachem Gold.')+
        karte('Schnellste 5 und 10 km','Es zählen deine schnellsten 5 oder 10 km am Stück, von Kilometermarke zu Kilometermarke. Sie dürfen mitten im Lauf liegen.')+
        karte('Aufzeichnung oder Screenshot','Bei einer Aufzeichnung sucht die App die schnellste Strecke aus deinen Kilometerzeiten. Bei einem Screenshot kennt sie nur die ganze Strecke und rechnet aus deinem Schnitt hoch. Laufband zählt hier nie.')+
        karte('Schallmauern','5 km unter '+esc(aufzaehlung(mauerListe(w.mauern)))+' und 10 km unter '+esc(aufzaehlung(mauerListe(w.mauern_zehn)))+' Minuten: für jede Marke einmal ein '+mauerStufe+'-Pack.')+
        karte('Duell','Jeder hat pro Woche ein Duell über Laufkilometer. Ab Woche 2 forderst du am Montag selbst, sonst wird gelost. Sieg '+goldTxt(w.duell?.sieg)+' Gold, Gleichstand je '+goldTxt(w.duell?.gleich)+', Freilos '+goldTxt(w.duell?.freilos)+'. Wer pausiert, gibt sein Duell ab.')+
        karte('Gemeinsam laufen','Zu zweit gibt es ein '+gem.stufe+'-Pack, ab '+gem.ab+' ein '+gem.gross+'-Pack, für jeden eins und höchstens eins am Tag. Ab '+gem.lagerAb+' wird es zum Trainingslager: Dann ist es ein '+gem.lager+'-Pack, für jeden einmal pro Woche.'+
          (w.gemeinsam_start_min?' Ein gemeinsames Foto zählt nur, wenn ihr zur selben Zeit gelaufen seid: Eure Läufe überschneiden sich, und zwischen den Starts liegen höchstens '+esc(w.gemeinsam_start_min)+' Minuten. Trag beim Screenshot deine Startzeit ein. Ohne Foto zählt es, wenn eure Aufzeichnungen dieselbe Strecke zeigen.':''))+
        karte('Foto-Aufgabe','Jede Woche ein Ort oder Motiv. Wer ein Foto hochlädt, bekommt ein '+esc(STUFE[w.aufgabe_stufe]||'')+'-Pack. Alle in der Runde sehen das Foto.')+
        karte('Mannschaftsziel','Schafft ihr zusammen das Ziel der Runde, bekommt jeder ein '+esc(STUFE[w.ziel_stufe]||'')+'-Pack.'))+
      teil('sonder','Alle Sonderkarten','<p class="p696sp-hinweis">Pro Lauf gilt eine Karte. Aktiviere sie vor dem Start, zurücknehmen geht nicht.</p><ul class="p696sp-regeln sonder">'+(w.sonderkarten||[]).map(([k,c])=>'<li><span class="p696sp-klein">'+prozent(c)+(ANGRIFF.has(k)?' · ANGRIFF':k==='schienbeinschoner'?' · SCHUTZ':'')+'</span><b>'+esc((SONDER[k]||[k])[0])+'</b><span>'+esc((SONDER[k]||[0,''])[1])+'</span></li>').join('')+'</ul>'+(EX?EX.regelTeil(w,karte):''))+
      teil('fair','Fair Play und Nachweise','<p>Jede Einheit braucht einen Nachweis: die Aufzeichnung in der App, einen Screenshot deiner Lauf-App oder ein Foto. Alle in der Runde sehen die Nachweise, nie deine Route.</p>'+
        '<p>Wirkt ein Eintrag komisch, tippst du im Verlauf auf „Melden“. Nur die Spielleitung sieht, wer gemeldet hat. Sie prüft, bestätigt oder streicht mit Grund. Gestrichenes nimmt Packs und Gold zurück.</p>'+
        '<p>Bist du krank oder verletzt, meldest du dich in deinem Bereich krank. Dann pausieren Duell und Wochenziel. „Wieder fit“ gilt immer ab dem nächsten Tag.</p>'),
      null,'',null);
  }

  // 16 Krank melden: Pause über die bestehende Pause der Laufchallenge (315), offen bis „Ich bin wieder fit“
  // „Wieder fit“ gilt ab dem nächsten Tag (509, Lukas, 23.12.2026): bis endet dann heute, am letzten Tag der Runde ändert es nichts mehr
  const fitAbMorgen=(sp,d)=>!!sp?.pause&&sp.pause.bis<=berlinTag(new Date())&&sp.pause.bis<berlinTag(new Date(d.ende));
  function krank(dlg,d,refresh,msg){
    const sp=states.get(d)?.spiel||{},ende=berlinTag(new Date(d.ende));
    const pausiert=!!sp.pause,morgen=fitAbMorgen(sp,d),fit=pausiert&&!morgen;
    const sub=blatt(dlg,morgen?'Ab morgen wieder dabei':pausiert?'Gute Besserung':'Krank melden',morgen?
      '<p class="p696sp-gross">Du bist wieder fit gemeldet.</p><p>Ab morgen kannst du eintragen, Packs öffnen und deine Karten spielen. Heute pausierst du noch.</p><p class="p696sp-hinweis">Geht es doch noch nicht, pausierst du einfach weiter.</p>':
      pausiert?
      '<p class="p696sp-gross">Du pausierst seit '+esc(tagName(sp.pause.ab))+'.</p><p>Meldest du dich fit, bist du <b>ab morgen</b> wieder dabei. Heute kannst du noch nichts eintragen und keine Packs öffnen.</p><p class="p696sp-hinweis">Willst du morgen laufen, melde dich heute fit. Aber erst, wenn es wirklich geht.</p>':
      '<p class="p696sp-gross">Krank oder verletzt?</p><p>Dann pausierst du. Niemand trainiert krank für ein Pack.</p><ul class="p696sp-zurueck plus"><li>Du kannst nichts eintragen und keine Packs öffnen, bis du dich wieder fit meldest.</li><li>Im Verlauf steht, dass du pausierst.</li><li>Verlauf und Tabelle kannst du weiter ansehen.</li></ul><p class="p696sp-hinweis">Du pausierst mindestens bis heute Abend. „Wieder fit“ gilt immer ab dem nächsten Tag.</p>',
      async()=>{await P696Tracker.rpc('p696_locker',{c:d.id,aktion:'pause',p:{bis:fit?'':ende}});msg(fit?'Schön. Ab morgen bist du wieder dabei.':'Gute Besserung.');},
      morgen?'Doch weiter pausieren':pausiert?'Ich bin wieder fit':'Ich pausiere',refresh);
    return sub;
  }

  // ===== 0.99.680: eigene Hülle nach dem UI-Konzept (docs/696-spielschicht/ui-konzept). Kein Kopf und keine Reiter der alten Laufchallenge. =====
  const berlinTag=t=>TAG_BERLIN.format(new Date(t));
  const tagPunkt=t=>{const x=berlinTag(t).split('-');return x[2]+'.'+x[1]+'.';};
  const patchKeys=['joker','doppelpack','elfmeter','doppelpass','videobeweis','vorlage','schienbeinschoner','blutgraetsche','abwerbung','rotekarte','abstauber','gold'];
  function patchTon(key){
    if(key==='joker'||key==='videobeweis')return 'violett';
    if(key==='vorlage'||key==='elfmeter')return 'mint';
    if(key==='abstauber'||key==='abwerbung')return 'bernstein';
    return ANGRIFF.has(key)?'koralle':'eis';
  }
  function itemPatch(key){
    const i=patchKeys.indexOf(key);
    return i<0?'':'<span aria-hidden="true" class="p696sp-item p696sp-col'+(i%4)+' p696sp-row'+Math.floor(i/4)+(key==='gold'?' p696sp-muenze':'')+'"></span>';
  }
  const MUENZE=itemPatch('gold');
  const minipack=(stufe,leer,quelle)=>leer?'<svg class="p696sp-mp" aria-hidden="true" viewBox="0 0 24 34"><path fill="none" stroke="#9db0a5" stroke-width="1.5" stroke-dasharray="3 2" d="M1 4l2-2 3 3 3-3 3 3 3-3 3 3 3-3 2 2v26l-2 2-3-3-3 3-3-3-3 3-3-3-3 3-2-2z"/></svg>':packSvg(stufe,false,quelle).replace('p696sp-pack ','p696sp-mp ');
  const ICON={team:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',puls:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    squad:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    tabelle:'<path d="M6 20V10M12 20V4M18 20v-6"/>',karten:'<rect x="3" y="5" width="13" height="16" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',kamera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
    blitz:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',schild:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
  const ikon=(k,w)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round">'+ICON[k]+'</svg>';
  const zuKnopf='<button type="button" class="p696sp-zu" data-go="zu" aria-label="Schließen">×</button>';
  // Kopf jeder Seite: links Bereich, Titel und eine leise Zeile darunter (unter), rechts nur Knöpfe (Lukas, 23.12.2026: keine Angaben mehr oben rechts)
  function kopf(lbl,titel,rechts,unter){
    return '<header class="p696sp-seitenkopf"><div>'+(lbl?'<p class="p696sp-lbl">'+lbl+'</p>':'')+'<h1>'+titel+'</h1>'+(unter?'<p class="p696sp-unter">'+unter+'</p>':'')+'</div><div class="p696sp-kopfrechts">'+(rechts||'')+zuKnopf+'</div></header>';
  }
  // Eigener Bereich für alles rund um die Person: Profil, Regeln, Krank melden, Daten (Lukas, 23.12.2026)
  const ichKnopf='<button type="button" class="p696sp-ich" data-go="tab/profil" aria-label="Dein Profil, Regeln und Krank melden">'+
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></button>';
  // Zeile zum Antippen statt unterstrichener Links (Lukas, 23.12.2026: Links passen nicht zum Design)
  const zeilenKnopf=(art,titel,text,mehr)=>'<button type="button" class="p696sp-zeilenknopf" '+(art.startsWith('tab/')?'data-go':'data-spiel')+'="'+art+'"'+(mehr||'')+'><span><b>'+esc(titel)+'</b>'+(text?'<small>'+esc(text)+'</small>':'')+'</span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  const vorTxt=t=>{const m=(Date.now()-new Date(t).getTime())/6e4;if(m<1)return 'gerade eben';if(m<60)return 'vor '+Math.floor(m)+' Min.';if(m<12*60)return 'vor '+Math.floor(m/60)+' Std.';
    const tg=berlinTag(t),h=heute();if(tg===h)return 'heute';if(tageBis(tg,h)===1)return 'gestern';return tagName(tg).replace(/^./,c=>c.toUpperCase());};
  const kmKurz=m=>(Number(m||0)/1000).toLocaleString('de-DE',{maximumFractionDigits:1});

  // 11 Anmeldung: drei Sätze, Einverständnis (Pflicht und freiwillig vom Server), Vorfreude-Packs, ein Knopf
  function anmeldungHtml(d,a,s){
    if(!a)return '';
    const kick='696 Run Club · '+tagPunkt(d.start)+' bis '+tagPunkt(d.ende);
    const sek=(t,inh)=>'<div class="p696sp p696sp-seite p696sp-anmeldung" data-spiel-anmeldung>'+kopf(esc(kick),t)+(s?.spielleitung?leitHinweis(s):'')+inh+'</div>';
    if(a.mitglied)return '';
    // Bei fehlender Berechtigung liefert der Server nur darf und erwachsen.
    if(a.erwachsen===false)return sek('Ab 18 Jahren','<div class="p696sp-k"><p>Deine Kilometer kannst du weiter im Jugendbereich festhalten.</p></div>');
    if(a.darf===false && a.offen!==false)return sek('Kader fehlt','<div class="p696sp-k"><p>Für die Anmeldung braucht es einen Platz im Kader der Ersten oder Zweiten.</p></div>');
    if(a.offen===false){
      if(Date.parse(d.ende)<Date.now())return sek('Runde beendet','<div class="p696sp-k"><p>Die Anmeldung ist abgeschlossen.</p></div>');
      return sek('Noch zu','<div class="p696sp-k"><p>Wenn die Anmeldung öffnet, kannst du hier mitmachen.</p></div>');
    }
    if(a.offen!==true||a.erwachsen!==true||a.darf!==true)return sek('Bitte neu laden','<div class="p696sp-k"><p>Bitte öffne die Runde später erneut.</p></div>');
    const box=(x,pflicht)=>'<label class="p696sp-haken'+(pflicht?' pflicht':'')+'"><input type="checkbox" name="'+esc(x.key)+'"'+(pflicht?' required':'')+'><span>'+esc(x.text)+(pflicht?'':' <em>freiwillig</em>')+
      (x.key==='foto'?'<small class="p696sp-hakeninfo">Das Foto kommt aus dem Bestand des Vereins. Nur Teilnehmer der Runde sehen es, auch im Squad und in der Tabelle.</small>':'')+'</span></label>';
    const n=Number(a.vorfreude_packs)||0;
    return sek('Bist du dabei?','<ol class="p696sp-drei2"><li><b>1</b><span>Trainieren bringt Packs.</span></li><li><b>2</b><span>Gewinnen bringt Gold.</span></li><li><b>3</b><span>Karten sind zum Ausspielen.</span></li></ol>'+
      '<p class="p696sp-leise">Wer am '+esc(tagPunkt(d.ende))+' das meiste Gold hat, gewinnt.</p><p class="p696sp-lbl">Dein Einverständnis</p><div class="p696sp-haken-liste">'+
      (a.pflicht||[]).map(x=>box(x,true)).join('')+(a.freiwillig||[]).map(x=>box(x,false)).join('')+'</div>'+
      (a.hinweis?'<p class="p696sp-leise klein">'+esc(a.hinweis)+' Mehr dazu in der <a class="p696sp-textlink" href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>':'')+
      (n>0?'<div class="p696sp-frueh2 p696sp-winter">'+minipack('bronze',false,'vorfreude')+'<div><b>Früh dran: '+n+(n===1?' Vorfreude-Pack':' Vorfreude-Packs')+'</b><span>'+(n===1?'Heute gibt es eins.':'Ab heute jeden Tag eins bis zum Start. Das erste gibt es sofort.')+'</span></div></div>':'')+
      '<p role="status" class="p696sp-status" data-anmeldung-status></p>'+
      '<button type="button" class="p696sp-gross-knopf" data-spiel="anmelden">'+(n>0?'Anmelden und erstes Pack öffnen':'Anmelden')+'</button>');
  }
  async function anmelden(dlg,d,b,refresh,msg){
    const a=states.get(d)?.anmeldung,sec=b.closest('[data-spiel-anmeldung]'),st=sec.querySelector('[data-anmeldung-status]');
    const haken={};sec.querySelectorAll('.p696sp-haken input').forEach(i=>haken[i.name]=i.checked);
    const fehlt=(a.pflicht||[]).find(x=>!haken[x.key]);
    if(fehlt){
      st.textContent='Bitte bestätige alle Punkte ohne „freiwillig“.';
      // Der Hinweis steht am Handy unter dem sichtbaren Teil, darum zeigen es auch die Haken selbst
      sec.querySelectorAll('.p696sp-haken.pflicht').forEach(l=>{const i=l.querySelector('input'),zeig=()=>{l.classList.toggle('fehlt',!i.checked);if(!sec.querySelector('.fehlt'))st.textContent='';};zeig();i.onchange=zeig;});
      sec.querySelector('input[name="'+fehlt.key+'"]')?.focus();return;
    }
    b.disabled=true;st.textContent='';
    try{
      const r=await api2(d,'beitreten',{fassung:a.fassung,text_sha:a.text_sha,haken});
      msg('Du bist dabei.');
      await refresh();
      if(r.pack){
        const tage=Number(r.tage_bis_start)||0,v=r.vorfreude||{};
        packOeffnen(dlg,d,r.pack,refresh,msg,'<div class="p696sp-zwei p696sp-danach"><div class="p696sp-karte"><span class="p696sp-klein">START DER CHALLENGE</span><br><b>'+(tage===1?'morgen':tage>1?'in '+tage+' Tagen':esc(tagPunkt(r.start_tag||d.start)))+'</b></div>'+
          (v.morgen?'<div class="p696sp-karte"><span class="p696sp-klein">NÄCHSTES VORFREUDE-PACK</span><br><b>morgen</b></div>':'')+'</div>');
      }
    }catch(err){b.disabled=false;st.textContent=err.message;if(/geändert/.test(err.message))await refresh().catch(()=>{});}
  }

  // 30 Vor dem Start: Countdown, heutiges Vorfreude-Pack, Gesammeltes, Startpack, Angemeldete
  function vorStartHtml(d,s){
    const sp=s.spiel,v=sp.vorfreude||{},offen=(sp.packs_offen||[]).filter(p=>p.quelle==='vorfreude'),n=Number(v.gesammelt)||0,ges=Number(v.gesamt)||n;
    const heuteLang=datumLang(sp.heute||heute());
    const t=sp.tage_bis_start;
    return '<div class="p696sp p696sp-seite p696sp-start" data-spiel-start data-vorstart>'+kopf('696 Run Club · '+esc(heuteLang),t===1?'Morgen geht es los':t===0?'Heute geht es los':Number.isInteger(t)&&t>1?'Noch '+esc(t)+' Tage':'Vor dem Start',ichKnopf)+
      gestrichenHtml(d,s)+leitHinweis(s)+
      (offen.length?'<div class="p696sp-vorpack p696sp-winter"><p class="p696sp-lbl">Vorfreude-Pack · '+Math.max(1,n-offen.length+1)+' von '+esc(ges)+'</p>'+packSvg('bronze',true,'vorfreude')+
        '<button type="button" class="p696sp-gross-knopf" data-spiel="oeffnen" data-pack="'+esc(offen[0].id)+'">'+(offen.length>1?offen.length+' Packs öffnen':'Heutiges Pack öffnen')+'</button>'+
        '<p class="p696sp-leise">Bis zum Start jeden Tag eins. Ohne Spielerkarten, ohne Schatz.</p></div>':
        '<div class="p696sp-k p696sp-zeile p696sp-winter">'+minipack('bronze',false,'vorfreude')+'<b>'+(v.morgen?'Das nächste Vorfreude-Pack kommt morgen.':'Alle Vorfreude-Packs sind offen.')+'</b></div>')+
      '<div class="p696sp-zwei"><div class="p696sp-k"><p class="p696sp-lbl">Schon gesammelt</p><span class="p696sp-zahlzeile">'+MUENZE+'<b class="p696sp-heim">'+goldTxt(v.gold)+'</b></span></div>'+
      '<div class="p696sp-k"><p class="p696sp-lbl">Sonderkarten</p><b class="p696sp-heim">'+esc(v.sonderkarten||0)+'</b><span class="p696sp-leise klein">Noch nicht spielbar</span></div></div>'+
      '<div class="p696sp-k p696sp-zeile"><svg class="p696sp-mp blau" aria-hidden="true" viewBox="0 0 24 34"><path fill="#2F8BEF" d="M0 3l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3v28l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3z"/></svg><div><b>Am '+esc(tagPunkt(sp.start_tag||d.start))+': dein Startpack</b><span class="p696sp-leise">Gold und bis zu vier Spielerkarten für dein erstes Squad.</span></div></div>'+
      '<div class="p696sp-k p696sp-zeile zwischen"><span>Angemeldet</span><b class="p696sp-heim">'+esc(sp.teilnehmer)+(sp.berechtigt?' von '+esc(sp.berechtigt):'')+'</b></div></div>';
  }
  // Hinweis für die Spielleitung auf dem Start: mit offenen Prüfungen oben und warm, sonst unten als Link
  function leitHinweis(s){
    if(!s.spielleitung)return '';
    const n=Number(s.leitung?.zahlen?.zu_pruefen)||0;
    // Die Spielleitung erreicht ihre Seite immer über den Start; warm nur, wenn etwas zu prüfen ist
    return '<button type="button" class="p696sp-k p696sp-leitkarte'+(n?'':' ruhig')+'" data-go="tab/admin"><span><span class="p696sp-lbl">Spielleitung</span><b>'+(n?n+(n===1?' Eintrag zu prüfen':' Einträge zu prüfen'):'Nichts zu prüfen')+'</b></span><span class="p696sp-pfeil2" aria-hidden="true">›</span></button>';
  }

  // Tracker.state() filtert bereits nach dem angemeldeten Konto.
  function laufZurueck(d){
    return d?.darf&&d.teilnahme&&d.id&&P696Tracker.state?.()?.run?.c===d.id
      ?'<button type="button" class="p696sp-gross-knopf" data-go="tab/lauf">Zurück zu deinem Lauf</button>':'';
  }
  // Eigene Einträge, die auf die Spielleitung warten: eine Zeile auf dem Start, sie führt in den eigenen Verlauf (Lukas, 23.12.2026). Kurze Läufe stehen dort nicht (512).
  const meineOffenen=s=>(s.meine||[]).filter(e=>inPruefung(e)&&(e.art!=='lauf'||Number(e.meter)>=(Number(s.werte?.einheit_meter)||3000)));
  function pruefKarte(s){
    const n=meineOffenen(s).length;
    return n?zeilenKnopf('meine',n===1?'1 Eintrag wird geprüft':n+' Einträge werden geprüft','',' data-inpruefung'):'';
  }
  const gemSatz=g=>{const x=gemStufen(g);return 'Zu zweit ein '+x.stufe+'-Pack, ab '+x.ab+' '+x.gross+', ab '+x.lagerAb+' einmal pro Woche das Trainingslager.';};
  // 01 Start
  function startHtml(d,s){
    const sp=s.spiel;if(!sp?.teilnahme)return '';
    if(sp.vor_start)return vorStartHtml(d,s);
    if(sp.vorbei&&EX&&s.endstand&&!laufZurueck(d))return EX.endstandHtml(d,s);
    const wz=sp.wochenziel||{},pl=sp.plaetze||{},pw=sp.packs_woche||[],max=sp.packs_woche_max||5;
    const fehlE=Math.max(0,(wz.ziel_einheiten||3)-(wz.einheiten||0)),fehlL=Math.max(0,(wz.ziel_laeufe||2)-(wz.laeufe||0)),fehl=Math.max(fehlE,fehlL);
    const wzTxt=wz.erreicht?'Gold-Pack verdient':fehlL===fehl?'noch '+fehl+(fehl===1?' Lauf':' Läufe')+' bis zum Gold-Pack':fehlL?'noch '+fehl+' Einheiten, davon '+fehlL+(fehlL===1?' Lauf':' Läufe'):'noch '+fehl+(fehl===1?' Einheit':' Einheiten')+' bis zum Gold-Pack';
    const zielE=wz.ziel_einheiten||3,balken=Array.from({length:zielE},(_,i)=>'<span class="'+(i<Math.min(wz.einheiten||0,zielE)?'voll':'')+'"></span>').join('');
    const slots=Array.from({length:max},(_,i)=>pw[i]?minipack(pw[i].stufe):minipack('',true)).join('');
    const geschenk=(sp.packs_offen||[]).find(p=>p.quelle==='geschenk'),tages=(sp.packs_offen||[]).filter(p=>p.quelle==='tag'),startpack=(sp.packs_offen||[]).find(p=>p.quelle==='start'),
      sonntag=(sp.packs_offen||[]).filter(p=>p.quelle==='sonntag'),offen=(sp.packs_offen||[]).filter(p=>p!==geschenk&&p!==startpack&&p.quelle!=='sonntag'&&p.quelle!=='tag');
    const haupt=laufZurueck(d)||(sp.vorbei?'<button type="button" class="p696sp-gross-knopf" data-go="tab/tabelle">Vorläufige Tabelle ansehen</button>':fitAbMorgen(sp,d)?'<div class="p696sp-k p696sp-pause" data-fit-morgen><b>Ab morgen bist du wieder dabei.</b><span class="p696sp-leise">Heute pausierst du noch.</span></div>':sp.pause?'<div class="p696sp-k p696sp-pause"><b>Du pausierst.</b><span class="p696sp-leise">Eintragen und Packs öffnen gehen wieder am Tag nach deiner Fitmeldung.</span></div><button type="button" class="p696sp-gross-knopf" data-spiel="krank">Ich bin wieder fit</button>':
      sp.offen?'<button type="button" class="p696sp-gross-knopf" data-spiel="eintragen">'+ikon('plus',3)+'Einheit eintragen</button>':
      '<div class="p696sp-k"><b>Eintragen ist gerade geschlossen.</b><span class="p696sp-leise">Den aktuellen Stand findest du in der Tabelle.</span></div>');
    const packKarte=(pk,titel,text,extra)=>'<div class="p696sp-k p696sp-zeile p696sp-packkarte'+(lookVon(pk.quelle)?' '+lookVon(pk.quelle)[0]:'')+'" '+extra+'>'+minipack(pk.stufe||'bronze',false,pk.quelle)+'<div><b>'+titel+'</b><span class="p696sp-leise">'+text+'</span></div>'+
      '<button type="button" class="p696sp-knopf" data-spiel="oeffnen" data-pack="'+esc(pk.id)+'">Öffnen</button></div>';
    // Squad- und Duell-Kachel
