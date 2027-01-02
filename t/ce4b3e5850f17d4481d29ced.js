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
        offen.map(p=>'<button type="button" class="p696sp-packknopf" data-spiel="oeffnen" data-pack="'+e(p.id)+'">'+H.packSvg(p.stufe,false,H.lookArt(p))+'<span><b>'+e(H.packName(p))+'</b><br>'+e(p.text||'')+'</span></button>').join('')+'</div></div>':'')+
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

  // ===== Angriffe: 09 Blutgrätsche, 18 Abwerbung, 20 Abstauber =====
  const ANG={blutgraetsche:{frage:'Wen grätschst du?',text:'Du nimmst einem Spieler über dir bis zu 100 Gold ab. Alle sehen es im Verlauf.',knopf:n=>n+' grätschen',leer:'Grätschen'},
    abwerbung:{frage:'Bei wem wirbst du ab?',text:'Du holst dir eine Karte aus dem Squad auf deine Bank. Wer dort steht, siehst du nach dem Angriff.',knopf:n=>n+' angreifen',leer:'Angreifen'},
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
    const von=wer(a.von),ab=a.ergebnis==='abgewehrt',was={blutgraetsche:'wollte dich grätschen',abwerbung:'wollte dir eine Karte abwerben',abstauber:'wollte bei dir abstauben'}[a.art];
    if(ab)return '<div class="p696es-schild" aria-hidden="true">'+H.itemPatch('schienbeinschoner')+'</div>'+stempel('Abgewehrt','blau')+'<p class="p696sp-mitte">'+e(von)+' '+was+'. Dein <b>Schienbeinschoner</b> hat gehalten.</p>'+
      '<div class="p696sp-karte p696es-zeile"><span>Dein Gold bleibt</span><b class="p696sp-heim">'+g(sp.gold)+'</b></div><p class="p696sp-hinweis p696sp-mitte">Der Schienbeinschoner ist verbraucht, die Angriffskarte auch. Es war kein Treffer, deshalb gibt es keine Schonfrist.</p>';
    const kopf={blutgraetsche:'Gegrätscht',abwerbung:'Abgeworben',abstauber:'Abstauber'}[a.art];
    const text={blutgraetsche:e(von)+' hat dir <b>'+g(a.gold)+' Gold</b> abgenommen. Du stehst jetzt auf Platz '+e(sp.platz)+'.',
      abwerbung:e(von)+' hat dir <b>'+e(a.spieler||'eine Karte')+'</b> aus dem Squad geholt. Du hast einen freien Platz.',
      abstauber:e(von)+' staubt bei dir ab: dasselbe Gold wie aus deinem nächsten Pack. Du verlierst nichts.'}[a.art];
    const rev=a.von_ueber_mir&&sp.angriffe_an?(sp.hand||[]).find(x=>H.ANGRIFF.has(x.sonder)):null;
    return stempel(kopf)+(a.art==='blutgraetsche'&&a.von?paar({name:'Du',gold:sp.gold,diff:-a.gold,art:'minus'},{name:von,gold:a.von_gold,diff:a.gold,art:'plus'}):'')+'<p class="p696sp-mitte">'+text+'</p>'+
      (a.schutz_bis&&new Date(a.schutz_bis)>new Date()?'<div class="p696sp-karte p696es-schutz">'+H.ikon('schild')+'<div><b>'+Math.round((new Date(a.schutz_bis)-new Date(a.am))/36e5)+' Stunden Schonfrist</b><br><span>Bis '+zeit(a.schutz_bis)+' kann dich niemand angreifen.</span></div></div>':'')+
      (rev?'<div class="p696sp-karte"><span class="p696sp-klein">REVANCHE</span><br>'+e(von)+' steht über dir. Du hast eine Karte „'+e(H.SONDER[rev.sonder][0])+'“ auf der Hand.</div>':'');
  }
  function meldungen(dlg,d,s,refresh){
    const sp=s.spiel;if(!sp?.teilnahme||!dlg.open||dlg.querySelector('dialog[open]')||P696Tracker.state?.()?.run)return;
    const eins=(sp.angriffe||[]).find(a=>H.SONDER[a.art]&&!gezeigt.has(a.id)),ab=eins?null:(sp.abgestaubt||[]).find(a=>!gezeigt.has(a.id));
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
  function verlaufKarte(x,kopfz){
    if(!H.SONDER[x.art])return '';  // Angriffsart, die es nicht mehr gibt (543)
    const von=e(wer(x.name)),ziel=x.ziel_ich?'dich':e(x.ziel),bei=x.ziel_ich?'dir':e(x.ziel),ab=x.ergebnis==='abgewehrt';
    const t=ab?von+' greift '+ziel+' mit '+e(H.SONDER[x.art][0])+' an. Der Schienbeinschoner hält.':
      x.art==='blutgraetsche'?von+' grätscht '+ziel+': '+g(x.gold)+' Gold wandern.':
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
  return {werkzeug:h=>{H=h;},endstandHtml,doppelpassWahl,doppelpassFeld,startZeilen,verlaufKarte,regelTeil,meldungen,tun};
})();

// Reine Vorschau der Winterrunde. Kein Schreiben von Ergebnissen oder Prämien.
const P696Turnier=(()=>{
  function baum(rows,startMs){
    if(!Array.isArray(rows)||!Number.isFinite(startMs))return [];
    const liste=rows.filter(x=>x?.id&&Number.isFinite(+x.meter)&&+x.meter>0)
      .sort((a,b)=>b.meter-a.meter||(a.id<b.id?-1:a.id>b.id?1:0));
    const ids=new Set(),feld=[];
    for(const x of liste){
      if(ids.has(x.id))continue;
      ids.add(x.id);feld.push({...x,platz:feld.length+1});
      if(feld.length===16)break;
    }
    if(feld.length<16)return [];
    const seeds=[1,8,4,5,2,7,3,6],dauer=3*86400000;
    return ['Achtelfinale','Viertelfinale','Halbfinale','Finale'].map((titel,i)=>({
      titel,start:startMs+i*dauer,ende:startMs+(i+1)*dauer,
      duelle:Array.from({length:8>>i},(_,n)=>i?{links:null,rechts:null,von:[2*n+1,2*n+2]}:
        {links:feld[seeds[n]-1],rechts:feld[16-seeds[n]]})
    }));
  }
  const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const datum=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'2-digit',month:'2-digit'});
  const tag=t=>Number.isFinite(+new Date(t))?datum.format(new Date(t)):'';
  const km=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
  function html(data){
    if(!Array.isArray(data?.feld))return '';
    const preview=data.phase===0||data.phase==='vorschau'||(data.phase==null&&Date.now()<Date.parse(data.start));
    const rounds=data.runden?.length?data.runden:baum(data.feld,Date.parse(data.start));
    const title=['Achtelfinale','Viertelfinale','Halbfinale','Finale'];
    const side=(x,winner,no,bye)=>{
      if(!x)return '<div class="cup-empty">'+(bye?'Freilos':no?'Sieger Duell '+no:'Platz offen')+'</div>';
      const best=winner!=null&&winner===x.id;
      return '<div class="cup-side'+(best?' cup-win':'')+'"><i>'+esc(x.platz)+'</i><span>'+esc(x.name)+'</span>'+
        (best?'<b aria-label="Gewonnen">✓</b>':'')+(!preview&&Number.isFinite(x.meter)?'<strong>'+km.format(x.meter/1000)+' km</strong>':'')+'</div>';
    };
    return '<details class="rc-cup"><summary><small>'+ (preview?'Vorschau · '+Math.min(data.feld.length,16)+'/16':'K.-o. · 696 Run Club')+
      '</small><strong>Turnierbaum</strong><span aria-hidden="true">⌄</span></summary>'+
      '<p><b>3 Legenden-Packs für den Sieger</b><br>Ausgabe nach der Prüfung am 25. Januar ab 12 Uhr.</p>'+
      (data.siegerpacks?.length?'<div class="cup-prizes">'+data.siegerpacks.map((pack,i)=>'<button type="button" data-cup-pack="'+esc(pack.id)+'">Legenden-Pack '+(i+1)+' · '+(pack.geoeffnet?'Ansehen':'Öffnen')+'</button>').join('')+'<span role="status"></span></div>':'')+
      '<p>'+(preview?'Top 16 nach Laufkilometern. Freie Plätze werden unter aktiven Läufern verlost, zuerst in der Ersten. ':'')+'Vier Runden à drei Tage. Bei Gleichstand zählt die bessere Setzung.</p>'+
      (rounds.length?'<div class="cup-track" tabindex="0" aria-label="Turnierrunden zum Durchblättern">'+rounds.map((r,i)=>
        '<section><header><b>'+title[i]+'</b><time>'+tag(r.start)+' bis '+tag(+new Date(r.ende)-1)+'</time></header>'+
        r.duelle.map((d,j)=>'<article aria-label="Duell '+(j+1)+'">'+side(d.links,d.sieger,i?j*2+1:0,!preview&&!i)+side(d.rechts,d.sieger,i?j*2+2:0,!preview&&!i)+'</article>').join('')+'</section>').join('')+'</div>':'<p>Die Auslosung steht noch aus.</p>')+'</details>';
  }
  return {baum,html};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=P696Turnier;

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
  const api2=(d,aktion,p={})=>P696Tracker.rpc('p696_spiel',{c:d.id,aktion,p:aktion==='verlauf'&&['team','fotos'].includes(p?.filter)?{...p,filter:'alle'}:p});
  const api3=(d,aktion,p={})=>P696Tracker.rpc('p696_spielerfotos',{c:d.id,aktion,p});
  const STUFE={bronze:'Bronze',silber:'Silber',gold:'Gold',legende:'Legende'};
  const RANG={bronze:1,silber:2,gold:3,legende:4};
  // Garnfarben aus dem UI-Konzept (AUFTRAG 6), bis echte Patch-Bilder kommen
  const GARN={bronze:'#d9925f',silber:'#c5d6e2',gold:'#e6c15a',legende:'#c4a4ff'};
  const SONDER={joker:['Joker','Doppeltes Gold aus dem Pack deines Laufs. Der Schatz zählt einfach.'],doppelpack:['Doppelpack','Dein nächster Lauf bringt zwei Packs.'],
    elfmeter:['Elfmeter','Gold oder Legende: Pack doppelt. Sonst keins.'],doppelpass:['Doppelpass','Dein nächster gemeinsamer Lauf zählt für dich und einen Mitläufer doppelt: ihr zieht dafür beide ein zweites Pack derselben Art.'],
    videobeweis:['Videobeweis','Du ziehst ein geöffnetes Pack einmal neu. Das neue Ergebnis gilt, auch wenn es schlechter ist. Kein Neuziehen beim Schatz, beim Startpack und beim Tagespack.'],vorlage:['Vorlage','Du verschenkst ein Bronze-Pack.'],schienbeinschoner:['Schienbeinschoner','Wehrt den nächsten Angriff auf dich ab. Wirkt von selbst.'],
    blutgraetsche:['Blutgrätsche','100 Gold von einem Spieler über dir.'],abwerbung:['Abwerbung','Du holst eine Karte aus einem fremden Squad.'],
    abstauber:['Abstauber','Du bekommst so viel Gold wie dein Ziel aus seinem nächsten Pack. Es behält sein Gold. Schatz und Tagespack zählen nicht.']};
  const ANGRIFF=new Set(['blutgraetsche','abwerbung','abstauber']);
  const EX=typeof P696Endspiel!=='undefined'?P696Endspiel:null;  // Stufen 6 bis 8: endspiel.js
  const goldTxt=n=>Number(n||0).toLocaleString('de-DE');
  const prozent=n=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:2})+' %';
  const ruhig=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // 696-Folienpacks mit Originalwappen
  // Eigenes Aussehen je Quelle (Lukas, 23.12.2026): Vorfreude im Weihnachtslook, Geschenk an Silvester und Neujahr, Tagespack kleiner. Die Folie der Stufe bleibt darunter.
  // Weihnachtspack (522): ein Geschenk-Pack vom 25. oder 26.12., Weihnachtslook in Silber. lookArt(pk) sagt, welches Aussehen ein Pack hat.
  const LOOK={vorfreude:['weihnacht','Vorfreude-Pack','#ff8f86'],weihnacht:['weihnacht','Weihnachtspack','#e4ecf2'],geschenk:['silvester','Geschenk-Pack','#f6d777'],tag:['tag','Tagespack','#c7dfbb']};
  const lookVon=q=>typeof q==='string'&&Object.hasOwn(LOOK,q)?LOOK[q]:null;
  const istWeihnacht=pk=>pk?.quelle==='geschenk'&&/-12-2[56]$/.test(pk.tag||'');
  const lookArt=pk=>istWeihnacht(pk)?'weihnacht':pk?.quelle;
  const packName=pk=>['tag','vorfreude','weihnacht'].includes(lookArt(pk))?lookVon(lookArt(pk))[1]:(STUFE[pk?.stufe]||'Bronze')+'-Pack';
  // Packs verfallen am Ende des Folgetags (524). Den letzten Tag und die Uhrzeit nennt der Server (ablauf, ablauf_zeit), ohne beides läuft das Pack nicht ab.
  const folgetag=t=>{const x=new Date(t+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10);};
  const laeuftHeute=(pk,sp)=>!!pk?.ablauf&&pk.ablauf===sp?.heute;
  const ablaufTxt=(pk,sp)=>!pk?.ablauf||!sp?.heute?'':laeuftHeute(pk,sp)?'Läuft heute um '+(pk.ablauf_zeit||'23:59')+' ab':pk.ablauf===folgetag(sp.heute)?'Läuft morgen um '+(pk.ablauf_zeit||'23:59')+' ab':'';
  const ablaufHtml=(pk,sp)=>{const t=ablaufTxt(pk,sp);return t?'<span class="p696sp-ablauf'+(laeuftHeute(pk,sp)?' heute':'')+'">'+esc(t)+'</span>':'';};
  // Liegen mehrere Packs da, kommt zuerst, was zuerst abläuft
  const zuerst=l=>[...l].sort((a,b)=>(a.ablauf||'9')<(b.ablauf||'9')?-1:(a.ablauf||'9')>(b.ablauf||'9')?1:0);
  const heuteAb=sp=>sp?.pause?[]:(sp?.packs_offen||[]).filter(p=>laeuftHeute(p,sp));
  const ablaufBand=sp=>{const n=heuteAb(sp).length;return n?'<div class="p696sp-ablaufband" data-ablaufband><b>'+(n===1?'Ein Pack läuft heute ab':n+' Packs laufen heute ab')+'</b>'+
    '<button type="button" class="p696sp-gross-knopf" data-spiel="ablauf">Jetzt öffnen</button></div>':'';};
  // Sonderkarten verfallen (543): Den letzten Tag nennt der Server (ablauf). Ohne ihn läuft die Karte nicht ab, zum Beispiel der Schienbeinschoner oder eine aktive Karte.
  const kartenAblauf=(x,sp)=>{
    if(!x?.ablauf||!sp?.heute||x.aktiviert)return '';
    if(sp.pause)return '<span class="p696sp-ablauf" data-kartenablauf>Frist steht still, solange du pausierst</span>';
    const n=Math.round((Date.parse(x.ablauf+'T12:00:00Z')-Date.parse(sp.heute+'T12:00:00Z'))/864e5);
    return n<0?'':'<span class="p696sp-ablauf'+(n?'':' heute')+'" data-kartenablauf>Läuft '+(n>1?'in '+n+' Tagen':n?'morgen':'heute um 23:59')+' ab</span>';
  };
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
  // Überall nur die Galerie, nie die Kamera (Lukas, 24.12.2026): Die Store-App hat dafür noch keine Erlaubnis und stürzt ab, bis ein Store-Build mit NSCameraUsageDescription
  // draußen ist. Kein capture, kein „Foto aufnehmen“ in unseren Texten. Das Auswahlmenü des iPhones selbst bietet die Kamera trotzdem an, darum dort der Hinweis.
  const nurGalerie=()=>{try{const c=window.Capacitor;return !!c&&(c.isNativePlatform?.()??true)&&c.getPlatform?.()==='ios';}catch(e){return false;}};
  const GALERIE_IPHONE='In dieser App-Version das Bild aus der Fotomediathek kopieren und hier einfügen.';
  const galerieHinweis=()=>nurGalerie()&&!(typeof P696!=="undefined"&&P696.fotoDirekt?.())?'<p class="p696sp-hinweis" data-nurgalerie>'+GALERIE_IPHONE+'</p>':'';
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
    return (g.length?g.join(' ')+' ':'')+'Die Spielleitung prüft den Lauf. Erst nach Freigabe zählt er. Bitte nicht erneut senden.';
  }
  const inPruefung=e=>e.meins!==false&&e.status==='offen'&&e.lauf_status==='review';
  // schritt() meldet jeden fertigen Abruf an den Ladebildschirm (ui.js); SCHRITTE ist die Zahl der Abrufe
  const SCHRITTE=13;
  async function refresh(d,schritt,preview,feedBereit,aktuellNoch=()=>true){
    if(!d?.spiel){states.delete(d);return;}
    const deskOwner=P696Tracker.owner();
    // Jeder Abruf zählt einmal, auch wenn er entfällt oder scheitert. Fehlt einer, bleibt der Rest nutzbar.
    const lade=(an,f)=>(an?Promise.resolve().then(f).catch(()=>null):Promise.resolve(null)).finally(()=>schritt?.());
    // 11 Anmeldung: Wer noch nicht dabei ist, bekommt Text und Vorschau der Einwilligung vom Server
    if(!d.teilnahme){
      // Die Spielleitung muss nicht mitspielen: Prüfliste und Foto-Aufgabe gibt es auch ohne Anmeldung
      const [an,st]=await Promise.all([lade(true,()=>api2(d,'einwilligung')),lade(true,()=>api(d,'stand'))]);
      if(!aktuellNoch())return;
      if(st?.spielleitung){
        const [leitung,aufgabe]=await Promise.all([lade(true,()=>api(d,'pruefliste')),lade(true,()=>api2(d,'aufgabe'))]);
        if(!aktuellNoch())return;
        const view={...st,leitung,aufgabe,anmeldung:an||{}};
        if(darfProben(d,an,view)&&!(an.darf&&an.erwachsen&&an.offen)){
          const vor=Date.now()<Date.parse(d.start),vorbei=Date.now()>Date.parse(d.ende);
          const [tabelle,spielverlauf,woche,endstand,duell,gesamt]=await Promise.all([
            lade(true,()=>api2(d,'tabelle')),lade(true,()=>api2(d,'verlauf',{filter:'alle'})),
            lade(!vor,()=>api2(d,'woche')),lade(vorbei,()=>api2(d,'endstand')),lade(!vor,()=>api2(d,'duell')),lade(!vor&&wahl[d.id]?.wsicht==='gesamt',()=>api2(d,'woche',{gesamt:true})),lade(true,()=>fotosLaden(d,true))]);
          if(!aktuellNoch())return;
          const tage=Math.round((Date.parse(berlinTag(d.start))-Date.parse(heute()))/86400000);
          Object.assign(view,{tabTab:wahl[d.id]?.tab||"gold",wsicht:wahl[d.id]?.wsicht,vorschau:true,tabelle,spielverlauf,woche,endstand,duell,gesamt,filter:'alle',squad:{squad:[],bank:[],offen:false},
            spiel:{teilnahme:false,vor_start:vor,vorbei,tage_bis_start:tage,heute:heute(),teilnehmer:tabelle?.zeilen?.length,
              woche_nr:Math.floor(-tage/7)+1,wochen:Math.ceil((Date.parse(d.ende)-Date.parse(d.start))/604800000)}});
        }
        if(view.vorschau)ghostStand(d,view);
        states.set(d,view);
      }else if(an)states.set(d,{anmeldung:an});else states.delete(d);
      return;
    }
    const w0=wahl[d.id]||(wahl[d.id]={filter:'alle'}),filter=w0.filter;
    // Alles gleichzeitig, damit die Runde auch im langsamen Netz schnell steht. Nur die Prüfliste wartet auf den Stand.
    // Der Verlauf der Einheiten ist ein Rückfall: geholt wird er nur, wenn der Spielverlauf nicht lädt (beide sind am Ende der Runde über 100 KB groß).
    const standP=lade(true,()=>api(d,'stand')),pulsP=lade(true,()=>api2(d,'verlauf',{filter}));
    // Das Tagespack (511) legt der Server beim Abruf „start“ an, einmal am Tag. Gold gibt es erst beim Öffnen.
    const startP=lade(true,()=>api2(d,'start'));
    const feedP=Promise.all([pulsP,lade(true,async()=>Array.isArray((await pulsP)?.eintraege)||!aktuellNoch()?null:api(d,'verlauf'))]);
    const nebenP=Promise.all([lade(true,async()=>(await standP)?.spielleitung&&aktuellNoch()?api(d,'pruefliste'):null),
      lade(true,()=>api2(d,'tabelle')).then(table=>{
        if(preview&&Array.isArray(table?.zeilen)&&table.zeilen.length)preview(clubSpitze(table.zeilen.map(({spieler,...rang})=>rang))); // Erst die aktuelle Fotofreigabe abwarten.
        return table;
      }),lade(true,()=>api2(d,'squad'))]);
    // Der große Feed darf Fotoaufgabe und Wochenwertung nicht aufhalten.
    const [s,spiel]=await Promise.all([standP,startP]);
    if(!aktuellNoch())return;
    if(!s){await nebenP;states.delete(d);return;}
    // Stufe 5: Duell, Foto-Aufgabe, Wochenabschluss und die Wochenwertung (Server rechnet und bucht vorher nach)
    // Nur ein bestätigter Vorstart darf die noch unsichtbaren Wochenansichten auslassen.
    // Bei einem fehlgeschlagenen Startabruf bleiben alle Daten für die Wiederherstellung verfügbar.
    const mit=s.teilnahme||s.spielleitung,wertung=mit&&spiel?.vor_start!==true,
      wsicht=w0.wsicht==='gesamt'?'gesamt':'woche',
      [duell,aufgabe,abschluss,woche,gesamt,fotos]=await Promise.all([lade(wertung,()=>api2(d,'duell')),lade(mit,()=>api2(d,'aufgabe')),
        lade(wertung&&s.teilnahme,()=>api2(d,'abschluss')),lade(wertung,()=>api2(d,'woche',w0.woche?{woche:w0.woche}:{})),
        lade(wertung&&wsicht==='gesamt',()=>api2(d,'woche',{gesamt:true})),lade(s.teilnahme,()=>fotosLaden(d))]);
    if(!aktuellNoch())return;
    const endstand=EX&&mit&&(spiel?.vorbei||Date.now()>Date.parse(d.ende))?await api2(d,'endstand').catch(()=>null):null;
    const [leitung,tabelle,squad]=await nebenP;
    const [spielverlauf,verlauf]=feedBereit?[]:await feedP;
    if(!aktuellNoch())return;
    if(deskOwner!==P696Tracker.owner())return;
    states.set(d,{...s,deskOwner,endstand,verlauf,leitung,spiel,spielverlauf,tabelle,squad,filter,duell,aufgabe,abschluss:abschluss?.abschluss||null,woche,gesamt,wsicht,meinFoto:fotos?.mein||null,tabTab:w0.tab||'gold'});
    if(feedBereit){
      const view=states.get(d);
      view.feedLaedt=true;
      void feedP.then(([aktuell,ersatz])=>{
        if(states.get(d)!==view)return;
        view.feedLaedt=false;
        if(!aktuellNoch()){feedBereit();return;}
        if(view.filter!==filter||view.spielverlauf)return;
        view.spielverlauf=aktuell;
        view.verlauf=ersatz;
        feedStand.get(view)?.malen();
        feedBereit();
      });
    }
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

  const nachweisText=()=>'Aufzeichnung oder Foto aus der Galerie';
  function aehnlicherLauf(eintraege,tag,meter,sekunden){
    if(!(meter>=100&&sekunden>=60))return;
    return (eintraege||[]).find(e=>e.art==='lauf'&&e.meins!==false&&e.tag===tag&&e.status!=='gestrichen'&&
      e.meter>0&&e.sekunden>0&&Math.abs(e.meter-meter)<=Math.min(150,meter*0.02)&&
      Math.abs(e.sekunden-sekunden)<=Math.min(90,sekunden*0.03));
  }
  // 02 Einheit eintragen: Lauf in der App aufzeichnen (Hauptweg, 0.99.631), Lauf per Screenshot oder anderer Sport
  function eintragen(dlg,d,refresh,msg){
    // Nie zwei Blätter übereinander (Doppeltipp, Neuzeichnen während des Tippens)
    if(document.querySelector('dialog.p696sp[open][aria-label="Einheit eintragen"]'))return;
    const s=states.get(d),w=s.werte||{},min=Number(w.sport_min)||30,client=crypto.randomUUID();
    const uid=P696Tracker.owner();
    let gespeichert=null,gruppeOffen=null,stand=null,holt=false;
    const gueltig=()=>sub.open&&dlg.open&&uid===P696Tracker.owner();
    async function gruppeSpeichern(){
      if(!gueltig())return false;
      const status=form.querySelector('.p696sp-status');
      status.textContent='Lauf gespeichert. Gruppe wird eingetragen …';
      try{
        if(gruppeOffen.tag!==heute())throw Error('Der Lauftag ist vorbei.');
        const g=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'gemeinsam',p:gruppeOffen.p},uid);
        if(!gueltig())return false;
        if(!gruppeOffen.p.mit.every(id=>g?.mein?.mit?.includes(id))||(gruppeOffen.p.foto&&!g.mein.foto))throw Error('Bestätigung fehlt.');
        const fehlen=gruppeOffen.p.mit.some(id=>g.mitspieler?.find(x=>x.id===id)?.laeuft_heute===false);
        gruppeOffen=null;
        msg(fehlen?'Gruppe gespeichert. Für die Wertung fehlen noch Läufe.':'Lauf und Gruppe gespeichert.');
      }catch(err){
        if(!gueltig())return false;
        const kopf=form.querySelector('.p696sp-kopf'),fuss=form.querySelector('.p696sp-blattfuss');
        kopf.querySelector('h3').textContent='Lauf gespeichert';
        const weiter=document.createElement('button');
        weiter.type='button';weiter.className='p696sp-neben';weiter.textContent='Nur Lauf-Pack prüfen';
        weiter.onclick=()=>{if(!haupt.disabled){gruppeOffen=null;form.requestSubmit();}};
        form.replaceChildren(kopf,status,haupt,weiter,fuss);
        haupt.textContent='Gruppe erneut speichern';
        status.textContent='Gruppe nicht bestätigt. '+(err?.message||'Bitte erneut versuchen.');
        return false;
      }
      return packPruefen();
    }
    async function packPruefen(){
      if(!gueltig())return false;
      const x=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'einheit',p:{id:gespeichert}},uid).catch(()=>null);
      if(!sub.open||uid!==P696Tracker.owner())return;
      if(x){
        sub.danach=()=>{if(uid===P696Tracker.owner()&&dlg.open)nachEintrag(dlg,d,x,refresh,msg);};
        return;
      }
      const kopf=form.querySelector('.p696sp-kopf'),status=form.querySelector('.p696sp-status'),btn=form.querySelector('.p696sp-haupt');
      kopf.querySelector('h3').textContent='Einheit gespeichert';
      sub.setAttribute('aria-label','Einheit gespeichert');
      form.replaceChildren(kopf,status,btn,form.querySelector('.p696sp-blattfuss'));
      status.textContent='Pack-Status gerade nicht verfügbar. Deine Einheit ist gespeichert.';
      btn.textContent='Pack erneut prüfen';
      return false;
    }
    let shot=null,foto=null,shotNr=0,fotoNr=0,leseAuftrag=null;
    const bearbeitet=new Set();
    const arten=(w.sportarten||Object.keys(SPORT)).filter(k=>k!=='kraft'&&k!=='kurs').map(k=>'<label class="p696sp-chip"><input type="radio" name="sport" value="'+esc(k)+'"><span>'+esc(SPORT[k]||k)+'</span></label>').join('');
    // Aufzeichnen führt zum Reiter Laufen; die Aufzeichnung wird dort ohne Nachweis zur Einheit (467, p696_einheit_aus_lauf).
    const aufzeichnen=!!dlg.querySelector('[data-go="tab/lauf"]');
    const sub=blatt(dlg,'Einheit eintragen',
      (aufzeichnen?'<div class="p696sp-aufzeichnen" data-aufzeichnen-block><div><b>Lauf in der App aufzeichnen</b><span>Zählt von selbst, ganz ohne Screenshot. Alle sehen nur Strecke und Zeit, nie deine Route.</span></div>'+
        '<button type="button" class="p696-btn primary" data-aufzeichnen>Lauf aufzeichnen</button></div><p class="p696sp-klein p696sp-oder">ODER NACHTRAGEN</p>':'')+
      '<div class="p696sp-seg" role="radiogroup" aria-label="Art der Einheit"><label><input type="radio" name="weg" value="screenshot" checked><span>Screenshot</span></label><label><input type="radio" name="weg" value="sport"><span>Anderer Sport</span></label></div>'+
      '<div data-teil="screenshot"><div class="p696sp-seg" role="radiogroup" aria-label="Laufart"><label><input type="radio" name="mitlaufen" value="allein" checked><span>Allein</span></label><label><input type="radio" name="mitlaufen" value="gruppe"><span>In der Gruppe</span></label></div>'+
      '<p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="shot" accept="image/*"><span data-shotname>Screenshot auswählen</span></label>'+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p><button type="button" class="p696-btn" hidden data-lesen>Mit Anthropic auslesen</button><p class="p696sp-hinweis" data-auslesen aria-live="polite"></p>'+
      '<div class="p696sp-zwei"><label>Strecke in km<input name="km" inputmode="decimal" autocomplete="off" placeholder="10,2"></label><label>Zeit<input name="dauer" inputmode="text" maxlength="8" autocomplete="off" placeholder="47:10"></label></div>'+
      ((s.spiel?.hand||[]).some(x=>x?.aktiviert&&x.meins!==false&&(!x.besitzer||x.besitzer===uid))?'<p class="p696sp-hinweis" data-aktivekarte>Deine aktive Karte gilt nur für Läufe, die nach dem Aktivieren begonnen haben.</p>':'')+
      '<label><span data-startlabel>Startzeit (optional)</span><input type="time" name="uhrzeit" step="60" aria-describedby="laufstart-info"></label>'+
      '<p id="laufstart-info" class="p696sp-hinweis">Für eine aktive Laufkarte und für ein gemeinsames Foto brauchen wir deine Startzeit. Ohne Uhrzeit bleibt die Karte aktiv, und das Foto zählt nicht für dich.</p>'+
      '<div data-gruppe hidden>'+
      '<label class="p696sp-drop"><input type="file" name="gruppenfoto" accept="image/*"><span data-gruppenbild>Gemeinsames Foto (optional)</span></label>'+
      '<label class="p696sp-suche">Mitläufer<input name="suche" type="search" autocomplete="off" placeholder="Namen suchen"></label>'+
      '<div class="p696sp-chips" style="max-height:28dvh;overflow-y:auto" data-auswahl></div><button type="button" class="p696sp-neben" data-neuladen hidden>Mitläufer neu laden</button>'+
      '<p class="p696sp-hinweis">Das Foto sieht die ganze Runde. Für das Gruppenpack brauchen alle einen passenden Lauf und ihr ein gemeinsames Foto oder einen Streckenabgleich.</p></div>'+
      '<p class="p696sp-schnitt" data-schnitt></p><div data-laufvergleich hidden><p role="status" data-vergleichstext></p><label class="p696-check"><input type="checkbox" data-zweitlauf><span>Das ist ein anderer Lauf</span></label></div><label class="p696-check"><input type="checkbox" name="laufband"><span>Auf dem Laufband gelaufen</span></label></div>'+
      '<div data-teil="sport" hidden><p class="p696sp-klein">SPORTART</p><div class="p696sp-chips">'+arten+'</div>'+
      '<p class="p696sp-klein">NACHWEIS</p><label class="p696sp-drop"><input type="file" name="foto" accept="image/*"><span data-fotoname>'+nachweisText()+'</span></label>'+galerieHinweis()+
      '<p class="p696sp-hinweis">Alle in der Runde sehen das Bild. Bitte Karten und private Angaben vorher ausschneiden.</p>'+
      '<label>Minuten<input name="minuten" type="number" min="1" max="'+esc(w.sport_max||600)+'" inputmode="numeric" autocomplete="off"></label><p class="p696sp-hinweis" data-min>Zählt ab '+min+' Minuten.</p></div>',
      async f=>{
        if(s.vorschau)throw Error('Ghost: keine Übertragung.');
        if(uid!==P696Tracker.owner())throw Error('Das Konto hat gewechselt. Bitte öffne den Eintrag erneut.');
        if(gespeichert)return gruppeOffen?gruppeSpeichern():packPruefen();
        gruppeOffen=null;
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
          if(!laufPruefen(p.tag,meter,sekunden)){
            zweiter.focus();
            return false;
          }
          p.uhrzeit=f.get('uhrzeit')||null;
          if(f.get('mitlaufen')==='gruppe'){
            if(!p.uhrzeit)throw Error('Bitte gib eure Startzeit ein.');
            if(!stand||stand.tag&&stand.tag!==p.tag)throw Error('Bitte die Mitläufer für heute neu laden.');
            const mit=f.getAll('mit');
            if(!mit.length||mit.length>40)throw Error('Bitte 1 bis 40 Mitläufer wählen.');
            gruppeOffen={tag:p.tag,p:{mit,komplett:true}};
          }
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
          if(weg==='screenshot'){
            status.textContent='Läufe werden abgeglichen …';
            const frisch=await P696Tracker.rpc('p696_einheit',{c:d.id,aktion:'stand',p:{}},uid);
            if(!gueltig())return false;
            if(p.tag!==heute())throw Error('Der Lauftag hat gewechselt. Bitte öffne den Eintrag erneut.');
            if(Array.isArray(frisch?.meine))letzteLaeufe=frisch.meine;
            if(!laufPruefen(p.tag,p.meter,p.sekunden)){
              zweiter.disabled=false;zweiter.focus();
              return false;
            }
            status.textContent='Einheit wird gespeichert …';
          }
          if(gruppeOffen&&form.gruppenfoto.files.length){
            const bild=await bildVorbereiten(form.gruppenfoto.files[0]);
            if(!bild?.bild)throw Error('Bitte ein lesbares Gruppenfoto wählen.');
            gruppeOffen.p.foto=bild.bild;
          }
          if(uid!==P696Tracker.owner())throw Error('Das Konto hat gewechselt. Bitte öffne den Eintrag erneut.');
          if(!gueltig())return false;
          const r=await P696Tracker.rpc('p696_einheit',{c:d.id,aktion:'eintragen',p},uid);
          if(uid!==P696Tracker.owner()||!sub.open)return;
          if(!r?.id)throw Error('Der Lauf wurde noch nicht bestätigt.');
          gespeichert=r.id;
          const gruppeSpaeter=gruppeOffen&&(r.wiederholt||r.lauf_status==='review');
          if(gruppeSpaeter)gruppeOffen=null;
          if(gruppeSpaeter)msg('Lauf gespeichert. Sobald er zählt, bitte Foto und Mitläufer unter „Gemeinsamer Lauf“ ergänzen.');
          else if(!gruppeOffen)msg(r.wiederholt?'Schon gespeichert. Es gilt dein erster Eintrag. Bitte prüfe ihn im Verlauf.':r.lauf_status==='review'?'Eingetragen. '+pruefText(r.markiert):(r.markiert||[]).length?'Eingetragen und gezählt. Die Spielleitung schaut sich den Eintrag noch an.':'Eingetragen.');
        }finally{
          form.removeAttribute('aria-busy');
          controls.forEach(el=>el.disabled=false);
          status.textContent='';
        }
        if(s.vorschau)throw Error('Ghost: keine Übertragung.');
        if(uid!==P696Tracker.owner())throw Error('Das Konto hat gewechselt. Bitte öffne den Eintrag erneut.');
        if(gespeichert)return gruppeOffen?gruppeSpeichern():packPruefen();
      },'Eintragen',refresh);
    if(s.vorschau){
      sub.querySelectorAll('input,select,textarea,[data-aufzeichnen],.p696sp-haupt').forEach(el=>el.disabled=true);
      sub.querySelector('.p696sp-status').textContent='Superview · keine Übertragung';
      return;
    }
    sub.querySelector('[data-aufzeichnen]')?.addEventListener('click',()=>{
      sub.danach=()=>{
        // Immer zum Reiter Laufen, auch wenn das Blatt aus dem Club geöffnet wurde (dort steht „Loslaufen“)
        dlg.querySelector('[data-go="tab/lauf"]')?.click();
        let n=0;const fokus=()=>{const st=dlg.querySelector('[data-go="start"]');if(st){st.scrollIntoView({block:'center'});st.focus({preventScroll:true});}else if(++n<20)setTimeout(fokus,50);};fokus();
      };
      sub.ohneNeuladen=true;sub.close();
    });
    const form=sub.querySelector('form'),haupt=sub.querySelector('.p696sp-haupt');
    const vergleich=form.querySelector('[data-laufvergleich]'),zweiter=vergleich.querySelector('[data-zweitlauf]');
    let vergleichKey='',letzteLaeufe=null;
    function laufPruefen(tag,meter,sekunden){
      const e=aehnlicherLauf(letzteLaeufe||(states.get(d)||s).meine,tag,meter,sekunden);
      const key=e?JSON.stringify([e.id,tag,meter,sekunden,shotNr,form.uhrzeit.value]):'';
      if(key!==vergleichKey){
        vergleichKey=key;zweiter.checked=false;vergleich.hidden=!e;
        vergleich.querySelector('[data-vergleichstext]').textContent=e?
          'Schon erfasst? '+km(e.meter)+' km in '+dauer(e.sekunden)+'. Für denselben Lauf brauchst du keinen Screenshot.':'';
      }
      return !e||zweiter.checked;
    }
    form.insertAdjacentHTML('beforeend','<p class="p696sp-fuss">Eintragen geht nur am selben Tag bis 23:59 Uhr.</p>');
    const auswahl=form.querySelector('[data-auswahl]'),neu=form.querySelector('[data-neuladen]');
    const filter=()=>{
      const q=form.suche.value.trim().toLocaleLowerCase('de');
      for(const row of auswahl.querySelectorAll('label')){
        const sichtbar=row.querySelector('input').checked||row.textContent.toLocaleLowerCase('de').includes(q);
        if(sichtbar)row.style.removeProperty('display');else row.style.setProperty('display','none','important');
      }
    };
    form.suche.oninput=filter;auswahl.onchange=filter;
    form.suche.onkeydown=e=>{if(e.key==='Enter')e.preventDefault();};
    form.gruppenfoto.onchange=()=>{form.querySelector('[data-gruppenbild]').textContent=form.gruppenfoto.files.length?'Gruppenfoto ändern':'Gemeinsames Foto (optional)';};
    async function laden(){
      if(holt||stand||!gueltig())return;
      holt=true;neu.hidden=true;auswahl.textContent='Mitläufer werden geladen …';
      try{
        const g=await P696Tracker.rpc('p696_spiel',{c:d.id,aktion:'gemeinsam_stand',p:{}},uid);
        if(!gueltig())return;
        if(!Array.isArray(g?.mitspieler)||g.tag&&g.tag!==heute())throw Error();
        const leute=g.mitspieler.filter(x=>x.id&&x.id!==uid).sort((a,b)=>a.name.localeCompare(b.name,'de'));
        auswahl.innerHTML=leute.map(x=>'<label class="p696sp-chip"><input type="checkbox" name="mit" value="'+esc(x.id)+'"'+(g.mein?.mit?.includes(x.id)?' checked':'')+'><span>'+esc(x.name)+'</span></label>').join('')||'Keine Mitläufer verfügbar.';
        stand=g;filter();
      }catch{if(gueltig()){auswahl.textContent='Mitläufer gerade nicht verfügbar.';neu.hidden=false;}}
      finally{holt=false;}
    }
    neu.onclick=laden;
    const zeigen=()=>{
      if(gespeichert)return;
      const weg=form.weg.value,gruppe=weg==='screenshot'&&form.mitlaufen.value==='gruppe';
      form.querySelector('[data-gruppe]').hidden=!gruppe;
      const karte=weg==='screenshot'&&!!form.querySelector('[data-aktivekarte]');
      form.uhrzeit.required=gruppe;
      form.querySelector('[data-startlabel]').textContent=gruppe?'Startzeit':karte?'Startzeit für deine Karte':'Startzeit (optional)';
      if(gruppe&&!stand&&neu.hidden)void laden();
      haupt.textContent=gruppe?'Gruppenlauf eintragen':karte&&!form.uhrzeit.value?'Ohne Karte eintragen':'Eintragen';
      form.querySelectorAll('[data-teil]').forEach(x=>x.hidden=x.dataset.teil!==weg);
      const m=Number(form.minuten.value)||0;
      haupt.disabled=form.hasAttribute('aria-busy')||(weg==='sport'&&m<min);
      form.querySelector('[data-min]').textContent=weg==='sport'&&m>0&&m<min?'Noch '+(min-m)+(min-m===1?' Minute':' Minuten')+' bis zur Einheit. Zählt ab '+min+' Minuten.':'Zählt ab '+min+' Minuten.';
      const meter=metersLesen(form.km.value),sek=zeitLesen(form.dauer.value);
      laufPruefen(weg==='screenshot'?heute():null,meter,sek);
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

  // Packs für Läufe und anderen Sport haben eigene Plätze (525). Stand vom Server: start.grenzen = {lauf|sport:{heute,tag,woche,max}}
  const PACKART={lauf:'Lauf-Pack',sport:'Sport-Pack'},packZahl=(n,art)=>n+'\u00a0'+PACKART[art]+(n===1?'':'s');
  const platzHeute=(sp,art)=>{const g=sp?.grenzen?.[art];return !!g&&g.heute<g.tag&&g.woche<g.max;};
  const grenzSatz=(sp,art,tag)=>{const n=Number(sp?.grenzen?.[art]?.[tag?'tag':'max']),x=PACKART[art];
    return tag&&!(n>1)?'Dein '+x+' für diesen Tag hast du schon.':(tag?'Für diesen Tag':'Für diese Woche')+' hast du alle '+(n>1?n+' ':'')+x+'s.';};
  // „Diese Woche noch 4 Lauf-Packs und 5 Sport-Packs“
  function wochenSatz(sp){
    const g=sp?.grenzen;if(!g?.lauf||!g.sport)return '';
    const l=Math.max(0,g.lauf.max-g.lauf.woche),s=Math.max(0,g.sport.max-g.sport.woche);
    return l&&s?'Diese Woche noch '+packZahl(l,'lauf')+' und '+packZahl(s,'sport'):l?'Diese Woche noch '+packZahl(l,'lauf')+', keine Sport-Packs mehr':s?'Diese Woche noch '+packZahl(s,'sport')+', keine Lauf-Packs mehr':'Diese Woche hast du alle Packs für Einheiten';
  }
  // „Tempo-Plätze diese Woche: 1 von 2 frei · Dauer-Plätze: 2 von 2 frei“, auf dem Start und vor dem Aufzeichnen. Ohne Lauf-Pack zählt kein Platz mehr, dann leer.
  function plaetzeHtml(sp,compact=false){
    const pl=sp?.plaetze,g=sp?.grenzen?.lauf;if(pl?.tempo_max==null||pl.dauer_max==null||g&&g.woche>=g.max)return '';
    const x=(a,max)=>'<b>'+Math.max(0,max-(a||0))+' von '+max+' frei</b>';
    if(compact)return '<p class="p696sp-plaetze rc-week-slots" data-plaetze role="group" aria-label="Freie Plätze diese Woche"><span>Tempo '+x(pl.tempo,pl.tempo_max)+'</span><span>Dauer '+x(pl.dauer,pl.dauer_max)+'</span></p>';
    return '<p class="p696sp-plaetze" data-plaetze><span>Tempo-Plätze diese\u00a0Woche: '+x(pl.tempo,pl.tempo_max)+'</span><span>Dauer-Plätze: '+x(pl.dauer,pl.dauer_max)+'</span></p>';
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
    const wz=st.wochenziel||{},sport=e.art==='sport',art=sport?'sport':'lauf',tag=x.pack_grund==='tageslimit';
    const sub=blatt(dlg,'Eingetragen','<p class="p696sp-gross">Zählt. '+(tag?'Tageslimit':'Wochenlimit')+(sport?' für anderen Sport':' für Läufe')+' erreicht.</p>'+
      '<p>'+grenzSatz(st,art,tag)+(tag&&e.tag===st.heute&&platzHeute(st,sport?'lauf':'sport')?sport?' Für einen Lauf gibt es heute noch ein eigenes Pack.':' Für anderen Sport gibt es heute noch ein eigenes Pack.':'')+'</p>'+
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
  const geschenkSatz=(pk,tag)=>'Ein '+esc(STUFE[pk.stufe]||'Silber')+'-Pack für alle.'+(istWeihnacht(pk)?(/-12-2[56]$/.test(tag||pk.tag)?' Frohe Weihnachten.':''):/Neujahr/.test(pk.text||'')?' Frohes neues Jahr.':pk.tag===tag?' Guten Rutsch.':'');
  const tagespackSatz=sp=>(sp?.tagespack?.gold?goldTxt(sp.tagespack.gold)+' Gold'+(sp.tagespack.karte_chance>0?' und mit '+prozent(sp.tagespack.karte_chance)+' Chance eine Sonderkarte.':'.'):'Jeden Tag eins.');
  // Stufen beim gemeinsamen Lauf (512): zu zweit, ab drei, ab vier das Trainingslager
  const zuZweit=n=>({2:'zweit',3:'drei',4:'vier',5:'fünf'})[n]||n;
  const gemStufen=g=>({stufe:STUFE[g?.stufe]||'Bronze',ab:zuZweit(Number(g?.gross_ab)||3),gross:STUFE[g?.gross_stufe]||'Silber',lagerAb:zuZweit(Number(g?.lager_ab)||4),lager:STUFE[g?.lager_stufe]||'Gold'});

  // 03 Pack öffnen, 08 Schatz, 31 Startpack: aufreißen, dann liegt alles auf einmal da (R1, Punkt 6). Gold, Schatz, Spieler- und Sonderkarten sind je eine Karte.
  // 696 · Lichttunnel. Die Szene kennt weder Konto noch Gewinnlogik.
  function packWert(k){
    return k?Math.max(1,Number(k.stufe)||0,({silber:1,gold:2,legende:3})[k.farbe]||0):0;
  }
  function packFinale(sub,r){
    const rank=Number(sub.dataset.effekt);
    if(!rank||!sub.open||ruhig()||document.hidden)return;
    const cards=[r.spielerkarte,...(r.karten||[])].filter(Boolean).sort((a,b)=>packWert(b)-packWert(a));
    const player=cards[0],treasure=r.schatz_gold>0;
    const bonus=r.sonderkarte&&(!player||(['joker','videobeweis'].includes(r.sonderkarte)&&packWert(player)<2));
    if(!treasure&&!bonus&&!player)return;
    const name=treasure?'+'+goldTxt(r.schatz_gold):bonus?(SONDER[r.sonderkarte]?.[0]||r.sonderkarte):player.name;
    const title=treasure?'DER SCHATZ':bonus?'SONDERKARTE':'SPIELERKARTE';
    if(player&&!treasure&&!bonus)sub.dataset.rcplayer='1';
    const detail=treasure?'GOLD':bonus?'696  /  RUN CLUB':'STUFE '+(Number(player.stufe)||1);
    const art=treasure?MUENZE:bonus?heimdruck(r.sonderkarte):kartenBild(player);
    const layer=document.createElement('button');
    layer.dataset.face=treasure?'coin':bonus?r.sonderkarte:'';layer.type='button';layer.className='rc696-final';layer.setAttribute('aria-label','Alle Gewinne anzeigen');
    layer.style.setProperty('--tone',treasure?'#ffcd72':rank===3?'#ddb3ff':rank===2?'#a6d9fc':'#b8e4d7');
    layer.style.setProperty('--hold',[0,1080,1350,1670][rank]+'ms');
    layer.innerHTML='<span aria-hidden="true" class="rc696-flare"></span><span class="rc696-prize" aria-hidden="true"><span class="rc696-trim"></span><span class="rc696-type"></span><span class="rc696-art">'+art+'</span><span class="rc696-value"></span><span class="rc696-unit"></span></span>';
    for(const [key,value] of [['type',title],['value',name],['unit',detail]])layer.querySelector('.rc696-'+key).dataset.label=value;
    let guard;
    const done=()=>{clearTimeout(guard);layer.remove();sub.classList.remove('rc696-wait');if(sub.open&&!document.hidden)sub.fundStart?.();sub.fundStart=null;sub.removeEventListener('close',done);document.removeEventListener('visibilitychange',done)};
    layer.addEventListener('animationend',e=>{if(e.target===layer)done()});
    layer.onclick=()=>{sub.stopTon?.();done()};
    sub.addEventListener('close',done);document.addEventListener('visibilitychange',done);
    sub.classList.add('rc696-wait');sub.append(layer);guard=setTimeout(done,2100);
  }
  function packKino(host,folie,result){
    // Inszenierung nach tatsächlichem Inhalt, ohne die Ziehung zu ändern.
    const cards=[result.spielerkarte,...(result.karten||[])].filter(Boolean);
    const level=Math.max(0,...cards.map(packWert));
    const rank=result.schatz_gold>0||level>=3?3:level>=2||['joker','videobeweis'].includes(result.sonderkarte)?2:level||result.sonderkarte?1:0;
    host.dataset.effekt=rank;
    const duration=[2200,2500,2850,3100][rank];
    if(!folie||!host.open||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve(false);
    const film=document.createElement('dialog');
    film.className='rc696-film';film.setAttribute('aria-label','Pack öffnet sich');
    film.innerHTML='<div class="rc696-world" aria-hidden="true"><div class="rc696-floor"></div><div class="rc696-stage"><div class="rc696-back"><strong>696</strong><small>RUN CLUB</small></div></div></div><button type="button">Überspringen</button>';
    const stage=film.querySelector('.rc696-stage');
    for(let i=0;i<2;i++){
      const side=document.createElement('div');side.className='rc696-half '+(i?'rc696-seal':'rc696-pouch');
      const pack=folie.cloneNode(true);pack.classList.remove('reisst');side.append(pack);stage.append(side);
    }
    film.style.setProperty('--time',duration+'ms');
    film.style.setProperty('--glow',['.16','.34','.58','.86'][rank]);
    for(let i=0;i<[4,12,24,40][rank];i++){
      const bit=document.createElement('i');bit.style.setProperty('--angle',(i*137.5%140-70)+'deg');
      bit.style.setProperty('--radius',(20+i*13%36)+'vmin');bit.style.left=(7+i*19%86)+'%';bit.style.animationDelay=duration*(.32+(i*19%86)/1000)+'ms';stage.append(bit);
    }
    host.append(film);
    return new Promise(resolve=>{
      let finished=false,timer;
      const end=play=>{
        if(finished)return;finished=true;clearTimeout(timer);if(!play)host.stopTon?.();
        document.removeEventListener('visibilitychange',skip);host.removeEventListener('close',skip);
        if(film.open)film.close();film.remove();resolve(play);
      };
      const skip=()=>end(false);
      film.oncancel=e=>{e.preventDefault();skip()};film.querySelector('button').onclick=skip;
      host.addEventListener('close',skip);document.addEventListener('visibilitychange',skip);
      try{film.showModal();timer=setTimeout(()=>end(true),duration);packTon(host,rank)}catch{skip()}
    });
  }
  // Nur fertige Audiomischungen. Laden erst nach dem Tippen, kein Warten auf das Netz.
  let packAudio=null;
  function packTonAn(){try{return localStorage.getItem('rc696-ton')!=='aus'}catch{return true}}
  function packTonStart(){
    if(!packTonAn()||ruhig())return;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      if(!packAudio||packAudio.state==='closed')packAudio=new AC();
      packAudio.resume().catch(()=>{});
    }catch{/* Stumm weiterspielen */}
  }
  function packTon(host,rank,karte=false){
    const ctx=packAudio;
    if(!ctx||!packTonAn())return;
    const start=performance.now(),abort=new AbortController();
    let source=null;
    const stop=()=>{
      abort.abort();host.removeEventListener('close',stop);
      document.removeEventListener('visibilitychange',stop);
      if(source){try{source.stop();source.disconnect()}catch{}source=null}
      if(host.stopTon===stop)delete host.stopTon;
    };
    host.stopTon=stop;host.addEventListener('close',stop);document.addEventListener('visibilitychange',stop);
    fetch(karte?'./partner/696-karte.wav':'./partner/696-open-'+rank+'.mp3',{signal:abort.signal}).then(response=>{
      if(!response.ok)throw Error('audio');return response.arrayBuffer();
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
      const offset=karte?0:(performance.now()-start)/1000;
      if(abort.signal.aborted||(karte&&(!packTonAn()||performance.now()-start>650))||document.hidden||!host.open||ctx.state!=='running'||offset>=buffer.duration||offset>1.1){stop();return}
      source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
      source.onended=stop;source.start(0,offset);
    }).catch(stop);
  }
  function kartenErfolg(dlg,name){
    if(!dlg.open||document.hidden||ruhig())return;
    const chip=document.createElement('span');
    chip.setAttribute('aria-hidden','true');
    chip.style.cssText='position:fixed;left:50%;top:33%;translate:-50% -50%;pointer-events:none;z-index:9999;background:linear-gradient(125deg,#203536,#10191f 58%,#253b39);border:1px solid #aff6cf;border-radius:12px;padding:18px 12px;color:#ceffe5;text-align:center;box-shadow:0 12px 40px #0008,0 0 24px #87efb532;font:bold 16px system-ui;max-width:70vw';
    chip.textContent='✓ '+name;
    if(chip.showPopover){chip.popover='manual';chip.style.inset='33% auto auto 50%';chip.style.margin='0';document.body.append(chip);try{chip.showPopover()}catch{chip.removeAttribute('popover');dlg.append(chip)}}else dlg.append(chip);
    const clear=()=>{chip.remove();dlg.removeEventListener('close',clear)};
    dlg.addEventListener('close',clear);setTimeout(clear,1150);
    chip.animate?.([{opacity:0,transform:'perspective(500px) rotateY(-60deg) translateY(36px) scale(.8)'},{opacity:1,transform:'none',offset:.27},{opacity:1,transform:'none',offset:.72},{opacity:0,transform:'translateY(-28px) scale(.94)'}],{duration:1080,easing:'ease-out',fill:'both'});
    packTon(dlg,0,true);
  }
  // Nur die bestätigte Buchung zeigen, nie den Kontostand im Client ändern.
  function packGoldZaehlen(sub,r,gleich){
    const von=r.gold_vorher,bis=r.gold_jetzt,stand=sub.querySelector('[data-pack-stand]');
    if(!stand||r.neu!==true||!Number.isSafeInteger(von)||!Number.isSafeInteger(bis)||bis<=von||
       ruhig()||document.hidden||!window.requestAnimationFrame||stand.dataset.gezaehlt)return;
    stand.dataset.gezaehlt='1';
    stand.style.fontVariantNumeric='tabular-nums';
    stand.setAttribute('aria-label',goldTxt(bis)+' Gold');
    const plus=sub.querySelector('.goldkarte:not(.schatz) .p696sp-plus');
    // Die Ziffern rollen auf den bestätigten Kontostand. Keine eigene Buchung.
    const rollen=()=>{
      if(!stand.animate||!document.createElement)return;
      const end=goldTxt(bis),alt=goldTxt(von).padStart(end.length);
      const teile=[...end].map((z,i)=>{
        if(z===alt[i]||!/[0-9]/.test(z))return z;
        const fenster=document.createElement('span'),band=document.createElement('span');
        fenster.className='rc-gold-digit';fenster.setAttribute('aria-hidden','true');
        band.textContent=[(Number(z)+8)%10,(Number(z)+9)%10,z].join('\n');
        fenster.append(band);
        band.animate([{transform:'translateY(0)'},{transform:'translateY(-66.6667%)'}],
          {duration:240+Math.min(i,6)*28,easing:'cubic-bezier(.16,.76,.25,1)',fill:'forwards'});
        return fenster;
      });
      stand.replaceChildren(...teile,' Gold');
      setTimeout(()=>{if(stand.isConnected&&gleich())stand.textContent=goldTxt(bis)+' Gold'},440);
    };
    let start;
    const frame=jetzt=>{
      if(!sub.open||!stand.isConnected||!gleich())return;
      if(sub.classList.contains('rc696-wait')&&!document.hidden&&!ruhig()){requestAnimationFrame(frame);return}
      start??=jetzt;
      const t=ruhig()||document.hidden?1:Math.min(1,(jetzt-start)/760);
      const fortschritt=1-(1-t)**3;
      stand.textContent=goldTxt(von+Math.floor((bis-von)*fortschritt))+' Gold';
      if(plus&&Number.isSafeInteger(r.gold)&&r.gold>0)plus.textContent='+'+goldTxt(Math.floor(r.gold*fortschritt));
      if(t<1)requestAnimationFrame(frame);
      else if(!ruhig()&&!document.hidden){rollen();stand.animate?.([{color:'#ffcf69',textShadow:'0 0 13px #ffc14a99'},{color:'inherit',textShadow:'none'}],{duration:280,easing:'ease-out'});}
    };
    requestAnimationFrame(frame);
  }
  function packOeffnen(dlg,d,pk,refresh,msg,extra,probe){
    const sub=document.createElement('dialog');sub.className='p696-sheet p696sp p696sp-packblatt';sub.setAttribute('aria-label','Pack öffnen');sub.style.setProperty('--licht',lookVon(lookArt(pk))?.[2]||GARN[pk.stufe]||GARN.bronze);
    if(lookVon(lookArt(pk)))sub.classList.add('look-'+lookVon(lookArt(pk))[0]);
    dlg.append(sub);sub.showModal();
    const konto=P696Tracker.owner();
    const gleich=()=>konto===P696Tracker.owner();
    const aktuell=()=>{
      if(gleich())return true;
      sub.stopTon?.();
      if(sub.open)sub.close();
      return false;
    };
    let r=null;
    sub.onclose=()=>{blattZu=Date.now();sub.remove();if(!r||!gleich())return;if(probe){refresh();return;}
      // Bis die Runde neu geladen ist, stand das geöffnete Pack noch zum Öffnen da
      dlg.querySelectorAll('[data-pack="'+pk.id+'"]').forEach(x=>{x.disabled=true;x.setAttribute('aria-busy','true');});
      const p=Promise.resolve(refresh?.()).catch(()=>dlg.querySelectorAll('[data-pack="'+pk.id+'"]').forEach(x=>{x.disabled=false;x.removeAttribute('aria-busy');}));if(sub.zumSquad)p.finally(()=>{if(gleich()&&dlg.open)gehe(dlg,'squad')});};
    const show=st=>st==='gold'||st==='legende';
    const zeig=(html,klasse)=>{sub.innerHTML='<div class="p696sp-schritt '+(klasse||'')+(ruhig()?'':' rein')+'">'+html+'</div><p role="status" class="p696sp-status"></p>';
      sub.querySelector('[data-zu]')?.addEventListener('click',()=>sub.close());sub.querySelector('.p696sp-haupt')?.focus();};
    const verdient=pk.quelle==='einheit'?'verdient mit '+esc(pk.text||''):pk.quelle==='vorfreude'?(states.get(d)?.spiel?.vor_start===false?'':'Bis zum Start jeden Tag eins. ')+'Ohne Spielerkarten, ohne Schatz.':esc(pk.text||'Bonus-Pack');
    const titel=pk.quelle==='tag'?'Dein Tagespack':pk.quelle==='vorlage'?'Vorlage aus deinem Team':pk.quelle==='vorfreude'?'Dein Vorfreude-Pack':istWeihnacht(pk)?'Dein Weihnachtspack':pk.quelle==='geschenk'?esc(pk.text||'Geschenk-Pack'):pk.quelle==='start'?'Dein Startpack':
      pk.quelle==='sonntag'?'Bronze-Pack für '+esc(pk.fuer||'dein Squad'):pk.quelle==='lager'?'Trainingslager':pk.quelle==='gemeinsam'?'Gemeinsam gelaufen':pk.quelle==='doppelpass'?'Doppelpass':
      pk.quelle==='aufgabe'?'Foto-Aufgabe geschafft':pk.quelle==='ziel'?'Mannschaftsziel geschafft':'Dein '+esc(STUFE[pk.stufe])+'-Pack';
    const unter=pk.quelle==='vorlage'?'Jemand hat dir ein Bronze-Pack geschenkt.':pk.quelle==='ziel'?esc(String(pk.text||'').replace(/^Mannschaftsziel geschafft\.?\s*/,'')||'Ein Gold-Pack für jeden.'):pk.quelle==='geschenk'?geschenkSatz(pk,states.get(d)?.spiel?.heute):pk.quelle==='tag'?tagespackSatz(states.get(d)?.spiel):pk.quelle==='start'?esc(datumLang(pk.tag))+' · es geht los<br>Gold und vier zufällige Mitspieler für dein erstes Squad.':
      pk.quelle==='sonntag'?'Wochenziel im Squad geschafft':verdient;
    const schritt1=()=>zeig('<p class="p696sp-mitte">'+titel+'<br><span>'+unter+'</span>'+ablaufHtml(pk,states.get(d)?.spiel)+'</p><div class="p696sp-packbuehne '+esc(pk.stufe)+'">'+packSvg(pk.stufe,true,lookArt(pk))+'</div>'+
      '<button type="button" class="p696-btn primary p696sp-haupt" data-weiter>Pack aufreißen</button><button type="button" class="p696sp-neben" data-zu>Später öffnen</button>');
    const vorStart=(pk.quelle==='vorfreude'||istWeihnacht(pk))&&states.get(d)?.spiel?.vor_start!==false||pk.quelle==='aufgabe'&&states.get(d)?.spiel?.vor_start===true;  // liegen geblieben: Nach dem Start sind die Karten spielbar
