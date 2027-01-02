(function(){const SVB=window.SVBC,svModal=SVB.fitModal,SVU=new Proxy({},{get:(_,key)=>SVB.profile?.[key]});
function fiAbsageVorlage(vorname,team){
  const anrede=vorname?'Hallo '+vorname+',':'Hallo,';
  const grund=team==='f'
    ? 'Wir haben uns deinen Antrag angesehen. Im Moment können wir ihn aus folgendem Grund noch nicht bestätigen. [Grund ergänzen]'
    : 'Die Mitgliedschaft beim Fit-Inn ist für aktive Spieler unserer ersten und zweiten Mannschaft gedacht. Das haben wir mit dem Studio so vereinbart. Weil du zuletzt nur selten beim Mannschaftstraining dabei warst, können wir deinen Antrag im Moment noch nicht bestätigen.';
  const weiter=team==='f'?'Melde dich gern bei uns, wenn du Fragen dazu hast.':'Wir würden uns freuen, dich wieder öfter auf dem Platz zu sehen. Sobald du wieder regelmäßig mittrainierst, melde dich bei uns. Dann machen wir deine Fit-Inn-Mitgliedschaft gern mit dir klar.';
  return [anrede,'schön, dass du bei uns im Verein bist. Danke für deine Anmeldung beim Fit-Inn.',grund,weiter,'Viele Grüße\nDeine Fußballabteilung des SV/BSC Mörlenbach'].join('\n\n');
}

// 601: Datum, ab dem wieder ein Antrag möglich ist (YYYY-MM-DD). Steht unter der Nachricht der Leitung, nie darin.
function fiWiederAbText(wiederAb){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(wiederAb||''));
  return m?'Einen neuen Antrag kannst du ab dem '+m[3]+'.'+m[2]+'.'+m[1]+' in der App stellen.':'';
}

function fiAbsageBrief(text,wiederAb){
  const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const ab=fiWiederAbText(wiederAb);
  const absatz=text.trim().split(/\n\s*\n/).map(s=>'<p style="margin:0 0 16px">'+e(s).replace(/\r?\n/g,'<br>')+'</p>').join('')
    +(ab?'<p style="margin:8px 0 0;padding:12px 14px;background-color:#eef4fb;border-left:4px solid #2483cd;font-size:15px">'+e(ab)+'</p>':'');
  if(ab)text=text.trim()+'\n\n'+ab;
  const betreff='Dein Antrag auf die Fit-Inn-Mitgliedschaft';
  const html='<table role="presentation" width="100%" bgcolor="#f4f3ef" style="background-color:#f4f3ef;padding:16px 8px;font-family:Arial,sans-serif"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td bgcolor="#102142" style="background-color:#102142;padding:22px 24px;color:white;font-size:15px;font-weight:bold">SV/BSC Mörlenbach · Fußballabteilung</td></tr><tr><td bgcolor="#ffffff" style="background-color:#ffffff;border-top:4px solid #2483cd;padding:24px;color:#192637;font-size:16px;line-height:1.55"><h1 style="font-size:23px;margin:0 0 20px">'+betreff+'</h1>'+absatz+'</td></tr></table></td></tr></table>';
  return {betreff,text,html};
}

/* Entscheidung zum Fit-Inn-Antrag. Dieselbe Briefvorlage läuft auch im Mailversand. */
async function fiAbsageRpc(name,args){
  const {data,error}=await fiSb().rpc(name,args);
  if(error)throw error;
  return data;
}

/* 601: Nach einer Absage vier Wochen Pause. Das Datum kommt vom Server (fitinn_sperre), gesperrt wird dort. */
function fiWiederAb(d){const ab=d&&d.wieder_ab;return /^\d{4}-\d{2}-\d{2}$/.test(ab||'')?ab.slice(8,10)+'.'+ab.slice(5,7)+'.'+ab.slice(0,4):'';}
function fiSperreHtml(d){const ab=fiWiederAb(d);return ab?'<p class="fi-sperre" role="note">Einen neuen Antrag kannst du ab dem <b>'+fiE(ab)+'</b> stellen. Bis dahin zählt dein Training.</p>':'';}
function fiAbsageLesen(d){
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Dein Antrag wurde abgelehnt</h2><p class="fi-brieftext">'+fiE(d.teilnahme.grund||'Bei Fragen melde dich gern bei der Fußballabteilung.')+'</p>'+
    (fiWiederAb(d)?fiSperreHtml(d):d.darf&&d.offen?'<button class="btn ghost" type="button" data-neuantrag>Erneut anmelden</button>':'')+'</div>');
  const neu=M.querySelector('[data-neuantrag]');
  if(neu)neu.onclick=()=>fiAnmelden(true);
}

function fiAbsageSichtbar(el){
  const overlay=el?.closest('#overlay');
  return !!el?.isConnected&&(!overlay||overlay.classList.contains('open'));
}

// Android kann die Tastatur über den Layout-Viewport legen. Der sichtbare Ausschnitt
// gilt nur für dieses Blatt, auch wenn der Nutzer die Vorschau aufklappt.
function fiAbsageBildschirm(box){
  const rahmen=box.closest('#overlay,#gate'), fenster=window.visualViewport;
  if(!rahmen||!fenster)return;
  const blatt=box.querySelector('.fi-absage');
  const messen=()=>{
    rahmen.style.setProperty('--fi-sichtbar',fenster.height+'px');
    rahmen.style.setProperty('--fi-oben',fenster.offsetTop+'px');
  };
  const ende=new MutationObserver(()=>{
    if(blatt.isConnected&&(rahmen.id==='gate'? !rahmen.classList.contains('done'):rahmen.classList.contains('open')))return;
    fenster.removeEventListener('resize',messen);
    fenster.removeEventListener('scroll',messen);
    ende.disconnect();
    if(!rahmen.querySelector('.fi-absage-aktionen')||rahmen.contains(blatt)){
      rahmen.style.removeProperty('--fi-sichtbar');
      rahmen.style.removeProperty('--fi-oben');
    }
  });
  ende.observe(rahmen,{attributes:true,attributeFilter:['class']});
  ende.observe(box.closest('#gcard')||box,{childList:true});
  fenster.addEventListener('resize',messen);
  fenster.addEventListener('scroll',messen);
  messen();
}

/* Vorschau: dasselbe Datum, das die Mail nennt (heute plus 28 Tage, Berlin). */
function fiAbsageAb(jetzt=Date.now()){return new Date(jetzt+28*864e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});}

async function fiAbsageOeffnen(x){
  const M=svModal('<div class="fi-blatt"><h2>Fit-Inn-Antrag</h2><p role="status">Die Anmeldedaten werden geladen …</p></div>');
  const blatt=M.querySelector('.fi-blatt');
  try{
    const post=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});
    if(!fiAbsageSichtbar(blatt))return;
    if(post.status==='abgelehnt')return fiAbsageStand(x,post);
    if(post.status!=='spieler')return fiGegen(x.id);
    const vorname=String(x.angaben?.vorname||'').trim();
    const box=svModal('<div class="fi-blatt fi-form fi-absage"><div class="fi-absage-inhalt"><p class="fi-auge">Fit-Inn · Fußballabteilung</p><h2>Antrag ablehnen</h2><p>E-Mail an <strong>'+fiE(x.name)+'</strong><br>'+fiE(post.an||'Es fehlt eine bestätigte E-Mail-Adresse.')+'</p>'+
      (post.team==='f'?'<label>Grund für diesen Antrag<input data-grund maxlength="350" required></label><p class="note small">Der Grund erscheint an der markierten Stelle im Brief.</p>':'')+
      '<label>Deine Nachricht<textarea id="fiAbsageText" rows="12" maxlength="1800"></textarea></label><p class="note small">Passe den Grund an, bevor du die Nachricht abschickst.</p>'+
      '<label><input type="checkbox" data-geprueft> Ich habe den Grund geprüft und die Nachricht für diesen Antrag gelesen.</label><details><summary>E-Mail-Vorschau</summary><div data-brief></div></details></div><p role="alert" data-fehler></p><div class="btnrow fi-absage-aktionen"><button class="btn" type="button" data-senden>Ablehnen und E-Mail senden</button><button class="btn ghost" type="button" data-zurueck>Zurück zum Antrag</button></div></div>');
    fiAbsageBildschirm(box);
    const feld=box.querySelector('textarea'), send=box.querySelector('[data-senden]'), fehler=box.querySelector('[data-fehler]'), back=box.querySelector('[data-zurueck]');
    const grund=box.querySelector('[data-grund]'), gelesen=box.querySelector('[data-geprueft]');
    let sendet=false;
    const brieftext=()=>grund?feld.value.replace('[Grund ergänzen]',()=>grund.value.trim()):feld.value;
    const vorschau=()=>{
      const inhalt=brieftext();
      send.disabled=sendet||!post.an||inhalt.trim().length<12||inhalt.length>1800||inhalt.includes('[Grund ergänzen]')||(grund&&(grund.value.trim().length<12||!inhalt.includes(grund.value.trim())))||!gelesen.checked;
      box.querySelector('[data-brief]').innerHTML=fiAbsageBrief(inhalt,fiAbsageAb()).html;
    };
    feld.value=fiAbsageVorlage(vorname,post.team); feld.oninput=()=>{gelesen.checked=false;vorschau();};if(grund)grund.oninput=feld.oninput;gelesen.onchange=vorschau;vorschau();
    back.onclick=()=>fiGegen(x.id);
    send.onclick=async()=>{
      if(sendet||send.disabled)return;
      sendet=true;send.disabled=true;feld.disabled=true;back.disabled=true;gelesen.disabled=true;
      if(grund)grund.disabled=true;
      fehler.textContent='';
      try{
        const stand=await fiAbsageRpc('fitinn_absage_senden',{p_id:x.id,p_text:brieftext().trim(),p_an:post.an,p_grund:grund?.value.trim()||null});
        FI.am=0;FI.l=null;void fiKarten(true);
        if(fiAbsageSichtbar(send))fiAbsageStand(x,stand);
      }catch(e){fehler.textContent=e.message||'Die Entscheidung konnte nicht bestätigt werden. Bitte prüfe deine Verbindung.';sendet=false;feld.disabled=false;back.disabled=false;gelesen.disabled=false;if(grund)grund.disabled=false;vorschau();}
    };
  }catch(e){
    if(!fiAbsageSichtbar(blatt))return;
    blatt.innerHTML='<h2>Fit-Inn-Antrag</h2><p role="alert">'+fiE(e.message||'Die Anmeldedaten konnten nicht geladen werden.')+'</p><button type="button" class="btn">Erneut versuchen</button>';
    blatt.querySelector('button').onclick=()=>fiAbsageOeffnen(x);
  }
}

function fiAbsageStand(x,p,versuch=0){
  const texte={
    wartet:'Die E-Mail wartet auf den Versand aus dem Vereinspostfach.',
    sendet:'Die E-Mail wird an Microsoft übergeben.',
    angenommen:'Microsoft hat die E-Mail aus dem Vereinspostfach zum Versand angenommen.',
    offen:'Die E-Mail wurde noch nicht verschickt.',
    unklar:'Der Versand ist unklar. Prüfe in Outlook unter „Gesendete Elemente“, ob die Nachricht vorliegt.',
    outlook:'Der Brief ist für den Versand im Vereins-Outlook vorbereitet.',
    vergeben:'Jemand aus der Leitung hat den Versand in Outlook übernommen.',
    adresse:'Die bestätigte Kontoadresse hat sich geändert oder fehlt. Prüfe den Empfänger vor dem Versand.',
    manuell:'Du oder jemand aus der Leitung hat den Versand in Outlook bestätigt.'
  };
  const manuell=p.stand==='outlook', bereit=['offen','wartet'].includes(p.stand);
  const nachversand=bereit&&Date.parse(p.automatisch_bis)>Date.now();
  const hinweis=nachversand?' Die App versucht den Versand bis zu sieben Tage lang erneut.':bereit?' Für den Versand kannst du den Brief in Outlook übernehmen.':'';
  const M=svModal('<div class="fi-blatt fi-absage"><p class="fi-auge">Fit-Inn · Entscheidung</p><h2>Antrag abgelehnt</h2><p><strong>'+fiE(x.name)+'</strong></p><p role="status">'+fiE(texte[p.stand]||'Diese frühere Absage wurde in der App hinterlegt. Ihr E-Mail-Versand wurde damals nicht erfasst.')+hinweis+'</p>'+
    (p.an?'<p class="note small">Empfänger: '+fiE(p.an)+(p.entscheidung?'<br>Entschieden am '+fiE(new Date(p.entscheidung).toLocaleString('de-DE',{timeZone:'Europe/Berlin'})):'')+'</p>':'')+
    (p.text?'<details><summary>Nachricht ansehen</summary>'+fiAbsageBrief(p.text).html+'</details>':'')+
    (manuell?'<p>Öffne den Brief als Entwurf in Outlook und sende ihn aus dem Vereinspostfach. Bestätige den Versand anschließend hier.</p><div class="btnrow"><button class="btn" data-entwurf>Outlook-Entwurf laden</button><button class="btn ghost" data-kopieren>Für Outlook im Browser kopieren</button></div><p class="note" data-kopie role="status"></p><button class="btn ghost" data-erledigt>Ich habe die E-Mail in Outlook gesendet</button><button class="btn ghost" data-frei>Ungesendeten Entwurf verwerfen und freigeben</button>':'')+
    (p.pruefen?'<p>Suche im Vereinspostfach unter „Gesendete Elemente“ nach dem Betreff und dem Empfänger.</p><div class="btnrow"><button class="btn ghost" data-da>Gesendete E-Mail gefunden</button><button class="btn ghost" data-fehlt>Ausgang geprüft, E-Mail fehlt. In Outlook übernehmen</button></div>':'')+
    (p.stand==='adresse'&&p.an?'<button class="btn ghost" data-adresse>Empfänger '+fiE(p.an)+' bestätigen und in Outlook übernehmen</button>':'')+
    (bereit?'<button class="btn ghost" data-outlook>Selbst über Outlook senden</button>':'')+
    (p.stand&& !['angenommen','manuell'].includes(p.stand)?'<button class="btn ghost" data-stand>Versandstand prüfen</button>':'')+
    '<p role="alert" data-fehler></p><button class="btn ghost" data-liste>Zur Übersicht</button></div>');
  const aktuelleAnsicht=M.querySelector('[data-liste]');
  const wechseln=async(aktion)=>{
    try{
      const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:aktion,p_an:aktion==='adresse'?p.an:null});
      if(fiAbsageSichtbar(aktuelleAnsicht))fiAbsageStand(x,neu);
    }catch(e){if(fiAbsageSichtbar(aktuelleAnsicht))M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Versandstand erneut prüfen.';}
  };
  M.querySelector('[data-liste]').onclick=fiListe;
  const verbinden=(s,fn)=>{const b=M.querySelector(s);if(b)b.onclick=fn;};
  verbinden('[data-da]',()=>wechseln('geprueft_da'));
  verbinden('[data-fehlt]',()=>wechseln('geprueft_fehlt'));
  verbinden('[data-adresse]',()=>wechseln('adresse'));
  verbinden('[data-frei]',()=>wechseln('freigeben'));
  verbinden('[data-stand]',()=>wechseln('lesen'));
  verbinden('[data-outlook]',()=>wechseln('outlook'));
  verbinden('[data-erledigt]',()=>wechseln('gesendet'));
  if(manuell){
    const brief=fiAbsageBrief(p.text);
    const aktuell=async()=>{
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id,p_aktion:'outlook'});if(!fiAbsageSichtbar(aktuelleAnsicht))return false;if(neu.an!==p.an||neu.stand!=='outlook'){fiAbsageStand(x,neu);return false;}return true;}
      catch(e){M.querySelector('[data-fehler]').textContent=e.message||'Bitte den Empfänger prüfen.';return false;}
    };
    verbinden('[data-entwurf]',async()=>{
      if(!await aktuell())return;
      const kodieren=s=>btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''));
      const zeilen=kodieren(brief.html).match(/.{1,76}/g).join('\r\n');
      const inhalt=['X-Unsent: 1','From: albert.klee@sv-moerlenbach.de','To: '+p.an.replace(/[\r\n]/g,''),'Subject: =?UTF-8?B?'+kodieren(brief.betreff)+'?=','MIME-Version: 1.0','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',zeilen,''].join('\r\n');
      const url=URL.createObjectURL(new Blob([inhalt],{type:'message/rfc822'}));const a=document.createElement('a');a.href=url;a.download='Fit-Inn-Antwort.eml';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });
    verbinden('[data-kopieren]',async()=>{
      const hilfe=M.querySelector('[data-kopie]');
      try{
        if(!await aktuell())return;
        await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([brief.html],{type:'text/html'}),'text/plain':new Blob([brief.text],{type:'text/plain'})})]);
        hilfe.textContent='Brief kopiert. Öffne in Outlook eine neue E-Mail an '+p.an+' mit dem Betreff „'+brief.betreff+'“ und füge ihn ein.';
      }catch{hilfe.textContent='Dieser Browser kann den formatierten Brief nicht kopieren. Nutze „Outlook-Entwurf laden“.';}
    });
  }
  if(versuch<6&&['wartet','sendet'].includes(p.stand)){
    const knopf=M.querySelector('[data-stand]');
    async function pruefe(){
      if(!knopf.isConnected||M.closest('#overlay')&&!M.closest('#overlay').classList.contains('open'))return;
      try{const neu=await fiAbsageRpc('fitinn_absage_post',{p_id:x.id});if(knopf.isConnected&&M.contains(knopf)){if(neu.stand!==p.stand||neu.pruefen!==p.pruefen)fiAbsageStand(x,neu);else if(++versuch<6)setTimeout(pruefe,3000);}}catch{}
    }
    setTimeout(pruefe,2400);
  }
}

/* =====================================================================
   Beta 0.99.223 · Kostenlos im Fit-Inn trainieren (299_fitinn_teilnahme.sql)
   Albert, 09.12.2026: „Die Spieler kriegen eine Push-Nachricht, unterschreiben es einmal, dann kriegen wir von allen, die sich anmelden
   wollen, eine Push, wo wir gegenzeichnen können. Dann geht an das Fit-Inn eine E-Mail, wo die es gegenzeichnen können, so wie bei den
   Partnern. Dann werden die Spieler automatisch eingetragen. Das Fit-Inn braucht Name, Anschrift, Geburtsdatum in der E-Mail.
   Es muss dann erst einen Termin zur Ersteinweisung geben. Dafür soll sich der Spieler beim Fit-Inn melden.“
   - Spieler der Ersten und Zweiten: Karte #fiHome auf der Startseite, Anmeldung mit Text, Angaben und Unterschrift (fiAnmelden).
   - Benannte Personen (fitinn_cfg.unterzeichner): Karte #fiLeit, Gegenzeichnen (fiGegen), Übersicht mit Abmelden (fiListe).
   - Adressen: #fitinn (eigene Anmeldung), #fitinn=<id> (Gegenzeichnen). Mitteilungen mit data.typ 'fitinn' bekommen einen Knopf.
   0.99.228 (300): Anmeldung in Schritten (Leistungen, Zusatzpakete mit Bankverbindung, Gruppentermin, Unterschrift), danach Kontakt zum Fit-Inn
   mit fertiger Nachricht, Zusatzpakete jederzeit, Gruppentermin für die benannten Personen (steht oder fällt aus).
   0.99.237 (304): Schritt „Deine Zusagen“ vor der Unterschrift (Daten ans Fit-Inn, regelmäßig trainieren, ohne Zusatzpaket nicht in die Sauna),
   je Punkt eine Erklärung zum Aufklappen. Wer die Sauna abbestellt, sagt vorher zu, den Saunabereich nicht mehr zu nutzen.
   Präfix fi, FI. Text der Vereinbarung nur mit textContent.
   ===================================================================== */
const FI = { d: null, am: 0, l: null };
const fiE = s => (typeof svEsc === 'function' ? svEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])));
const fiTag = d => { const m=/^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(String(d||''));return m?m[3]+'.'+m[2]+'.'+m[1]:''; };
const fiSb = () => (typeof SVB !== 'undefined' && SVB.sb) ? SVB.sb : null;
function fiJugend(){
 return (typeof SVU!=='undefined'&&!!SVU?.jugend_spieler)||(typeof jkIstKind==='function'&&jkIstKind());
}
const fiDialogKonten=new WeakMap();
function fiDialog(html){
  const modal=svModal(html),blatt=modal.querySelector('.fi-blatt');
  if(blatt)fiDialogKonten.set(blatt,SVU?.id);
  return modal;
}
async function fiLaden(neu){
  const sb=fiSb(),owner=typeof SVU!=='undefined'&&SVU?.id;
  const blatt=document.querySelector('#modal > .fi-blatt');
  if(blatt&&fiDialogKonten.has(blatt)&&(!owner||fiDialogKonten.get(blatt)!==owner||fiJugend())){
    blatt.remove();
    if(document.querySelector('#overlay.open'))closeOverlay();
  }
  if(!owner||FI.owner!==owner||fiJugend()){
    clearTimeout(fiWahlTimer);
    for(const id of ['fiHome','fiLeit'])document.getElementById(id)?.remove();
    FI.fristVon=null;FI.frist=null;
  }
  if(!owner||fiJugend()){
    Object.assign(FI,{owner:null,d:null,p:null,l:null,am:0,job:null});
    return null;
  }
  if(!sb||!owner)return null;
  if(FI.owner!==owner)Object.assign(FI,{owner,d:null,p:null,l:null,am:0});
  if(!neu&&FI.d&&Date.now()-FI.am<60000)return FI.d;
  const job=FI.job={};
  const lauf=(async()=>{
    const valid=()=>FI.job===job&&FI.owner===owner&&SVU?.id===owner&&!fiJugend();
    /* Überholt ein neuerer Abruf desselben Kontos, gilt dessen Ergebnis. Vorher kam hier null zurück
       und fiPlanBlatt meldete „kein Trainingsplan“, obwohl einer da war. */
    const neuer=()=>FI.owner===owner&&SVU?.id===owner&&!fiJugend()&&FI.job!==job&&FI.job?.lauf?FI.job.lauf:null;
    let d=null,p=null;
    try{const r=await sb.rpc('fitinn_stand');if(!r.error)d=r.data}catch{}
    if(!valid())return neuer();
    if(d&&d.teilnahme?.status==='abgelehnt'){try{const r=await sb.rpc('fitinn_sperre');if(!r.error&&r.data)d.wieder_ab=r.data.wieder_ab||null}catch{}
      if(!valid())return neuer();}
    try{const r=await sb.rpc('fitinn_plan');if(!r.error)p=r.data}catch{}
    if(!valid())return neuer();
    Object.assign(FI,{d,p,am:Date.now()});
    return FI.d;
  })();
  job.lauf=lauf;
  return lauf;
}
const FI_STAND = {
  spieler: ['Unterschrieben', 'Jetzt zeichnet die Fußballabteilung gegen. Danach findest du hier Telefon und Mail fürs Fit-Inn.'],
  verein: ['Termin zur Einweisung ausmachen', 'Der Verein hat unterschrieben. Melde dich beim Fit-Inn für deine Einweisung, danach zeichnet das Fit-Inn gegen und es geht los.'],
  aktiv: ['Du bist dabei', 'Alle haben unterschrieben, du kannst trainieren. Denk an dein Handtuch und deine Trinkflasche.'],
  abgelehnt: ['Nicht bestätigt', ''], beendet: ['Teilnahme beendet', ''], zurueck: ['Zurückgezogen', '']
};
const fiTerminAn = d => !!(d && d.termin && d.termin.status !== 'abgesagt');
const fiBenannt={einweisung:'Einweisung mit Trainingsplan',athletik:'Athletikkurs mit Niklas'};
const FI_SLOT={'18':'ab 18 Uhr','19':'ab 19 Uhr','20':'ab 20 Uhr','selbst':'Selbst Termin ausmachen'};
/* Mitteilungen sind Pflicht für Anmeldung und Termine (Albert, 14.12.2026). In automatischen Tests nur mit FI_PUSH_TEST. */
const fiPushPflicht=()=>!navigator.webdriver||!!window.FI_PUSH_TEST;
async function fiPushStand(){
  if(!fiPushPflicht())return 'on';
  if(window.FI_PUSH_TEST)return window.FI_PUSH_TEST==='an'?'on':window.FI_PUSH_TEST==='aus'?'off':window.FI_PUSH_TEST;
  let timer;
  try{
    return await Promise.race([svPushState(),new Promise(resolve=>{timer=setTimeout(()=>resolve('unknown'),12000)})]);
  }catch{return 'unknown'}finally{clearTimeout(timer)}
}
async function fiPushSchritt(box,fertig){
  const owner=typeof SVU!=='undefined'&&SVU?.id;
  const marker=document.createElement('p');
  marker.className='note';marker.textContent='Mitteilungen werden geprüft …';
  box.replaceChildren(marker);
  const aktuell=el=>box.isConnected&&box.contains(el)&&owner===SVU?.id&&!fiJugend();
  const hinweise={
    off:['Mitteilungen erlauben','Über Mitteilungen erfährst du von Kursen und deiner Freischaltung. Ohne sie geht es nicht weiter.'],
    denied:['Mitteilungen gesperrt','Erlaube Mitteilungen in den Einstellungen für diese App oder Website. Prüfe danach hier erneut.'],
    'ios-install':['Vom Home-Bildschirm öffnen','Füge die App über „Teilen“ zum Home-Bildschirm hinzu und öffne sie von dort.'],
    unsupported:['Mitteilungen nicht verfügbar','Öffne die SVBSC-App auf einem Gerät, das Mitteilungen unterstützt.'],
    unknown:['Prüfung nicht möglich','Prüfe deine Verbindung und versuche es noch einmal.']
  };
  function zeigen(status,erneut=false){
    if(status==='on'){fertig();return}
    const [titel,text]=hinweise[status]||hinweise.unknown;
    box.innerHTML='<div class="fi-push" data-fi-push><b>'+titel+'</b><p>'+text+'</p><button type="button" class="btn" data-fi-push-an>'+
      (status==='off'?'Mitteilungen erlauben':'Erneut prüfen')+'</button><p class="fi-msg" data-fi-push-msg role="status" aria-live="polite"></p></div>';
    const b=box.querySelector('button'),m=box.querySelector('[data-fi-push-msg]');
    if(erneut&&status==='off')m.textContent='Die Mitteilungen sind noch nicht an.';
    b.onclick=async()=>{
      if(!aktuell(b)||b.disabled)return;
      b.disabled=true;m.textContent='Einen Moment …';
      if(status==='off'&&!window.FI_PUSH_TEST&&typeof svPushOn==='function'){
        let timer;
        try{await Promise.race([svPushOn(true),new Promise(resolve=>{timer=setTimeout(resolve,20000)})]);}
        catch{}finally{clearTimeout(timer)}
      }
      if(!aktuell(b))return;
      const neu=await fiPushStand();
      if(aktuell(b))zeigen(neu,true);
    };
  }
  const stand=await fiPushStand();
  if(aktuell(marker))zeigen(stand);
}
const fiSlotText=k=>({interesse:'Interesse',nein:'Diesmal nicht'}[k]||FI_SLOT[k]);
const fiTerminZeit=iso=>new Date(iso).toLocaleString('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const fiVersand=d=>d.versand_ok?'Deine Anmeldedaten wurden an das Fit-Inn geschickt.':'Der Versand deiner Anmeldedaten an das Fit-Inn ist noch offen.';
function fiOffeneAntworten(wahl){
  return Object.values(wahl || {}).filter(e => e && ('fehlt' in e ? e.fehlt : e.offen && e.dabei == null)).length;
}
function fiKalender(e,jetzt=Date.now()){
 const start=Date.parse(e?.beginn);
 if(!e?.offen||e.status==='abgesagt'||e.stand!=='platz'||e.dabei!==true||!e.verstanden||!(start>jetzt))return null;
 const zeit=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const stamp=zeit(start),minuten=start-jetzt>3600000?60:start-jetzt>900000?15:0,alarm=minuten>0;
 const titel='Athletiktraining im Fit-Inn',ort='Fit-Inn, Schmittgasse 13, 69509 Mörlenbach';
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SVBSC//Fit-Inn//DE','BEGIN:VEVENT',
 'UID:athletik-'+stamp+'@sv-moerlenbach.de','DTSTAMP:'+zeit(jetzt),'DTSTART:'+stamp,
 'CLASS:PRIVATE','SUMMARY:'+titel,'LOCATION:'+ort.replaceAll(',', '\\,'),...(alarm?['BEGIN:VALARM','ACTION:DISPLAY',minuten===60?'TRIGGER:-PT1H':'TRIGGER:-PT15M',minuten===60?'DESCRIPTION:Athletiktraining in einer Stunde':'DESCRIPTION:Athletiktraining in 15 Minuten','END:VALARM']:[]),
 'END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:titel,location:ort,dates:stamp+'/'+stamp});
 return {ics,google,alarm,minuten};
}
function fiAppleKalender(){
 const cap=globalThis.Capacitor;
 return cap?.getPlatform?.()==='ios'&&cap.isPluginAvailable?.('SVFitCalendar')?cap.Plugins?.SVFitCalendar:null;
}
function fiKalenderLinks(e){
 const k=fiKalender(e);if(!k)return '';
 if(fiAppleKalender()?.openCourse)return '<div class="fi-kalender"><button type="button" class="btn" data-fi-apple>In Apple Kalender öffnen</button><small role="status">Dauer vorgeschlagen · 60 Min.</small><details><summary>Weitere Kalender</summary><div class="btnrow"><button type="button" class="btn ghost" data-fi-ics>Kalenderdatei</button><a class="btn ghost" rel="noopener noreferrer" target="_blank" href="'+fiE(k.google)+'">Google Kalender</a></div></details></div>';
 const zeit=k.minuten===60?'1 Stunde':'15 Minuten';
 return '<div class="fi-kalender"><b>In Kalender eintragen</b><div class="btnrow"><button type="button" class="btn" data-fi-ics>Kalenderdatei</button><a class="btn ghost" rel="noopener noreferrer" target="_blank" href="'+fiE(k.google)+'">Google Kalender</a></div><small>'+(k.alarm?'Die Datei erinnert '+zeit+' vorher. Bei Google bitte „'+zeit+' vorher“ auswählen.':'Noch höchstens 15 Minuten. Die Datei enthält keinen Alarm.')+' Änderungen bitte selbst im Kalender anpassen.</small></div>';
}
const fiZeitAnzeige=e=>e.interesse?new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})+' · Uhrzeit folgt':fiTerminZeit(e.beginn)+' Uhr';
function fiAntwortText(e,art){
  if(!e)return 'Antwort offen';
  if(e.status==='abgesagt')return 'Termin abgesagt';
  if(art==='einweisung'&&e.einzelzeit&&e.dabei===false)return 'Diesmal nicht dabei.';
  if(art==='einweisung'&&e.interesse)return e.dabei===true?'Interesse vorgemerkt.':e.dabei===false?'Diesmal nicht dabei.':'Antwort offen';
  if(art==='einweisung'&&e.slot==='nein')return 'Diesmal nicht dabei.';
  if(art==='einweisung'&&['18','19','20'].includes(e.slot)&&e.stand!=='warteliste')return 'Du kommst '+FI_SLOT[e.slot]+'.';
  if(art==='einweisung'&&e.slot==='selbst')return 'Du machst selbst einen Termin aus.';
  if(art==='athletik'&&e.dabei&&!e.verstanden&&e.stand!=='warteliste')return 'Bitte bestätige die Uhrzeit.';
  if(e.stand==='platz')return 'Du hast einen Platz.';
  if(e.stand==='warteliste'){
    const platz=e.rang-e.plaetze;
    return Number.isInteger(e.rang)&&Number.isInteger(e.plaetze)&&e.plaetze>=0&&platz>0?'Warteliste · Platz '+platz:'Warteliste';
  }
  if(e.stand==='nein')return art==='einweisung'?'Einzeltermin vereinbaren':'Abgesagt';
  return e.offen?'Antwort offen':'Anmeldung geschlossen';
}
function fiTerminstandLeitung(x){
  if(!['spieler','verein','aktiv'].includes(x.status))return '';
  const zeilen=Object.entries(fiBenannt).map(([art,name])=>{
    const e=x.terminwahl?.[art];
    if(!e)return '';
    let antwort=fiAntwortText(e,art);
    if(e.status!=='abgesagt'){
      if(art==='einweisung'&&e.slot)antwort=fiSlotText(e.slot)+(e.stand==='warteliste'?' (Warteliste)':'');
      else if(art==='athletik'&&e.dabei&&!e.verstanden)antwort='Zugesagt, Uhrzeit noch nicht bestätigt';
      else if(e.stand==='platz')antwort='Verbindlich zugesagt';
      else if(e.stand==='nein')antwort=art==='einweisung'?'Einzeltermin gewählt':'Teilnahme abgesagt';
      else if(e.stand==='offen')antwort='Keine Rückmeldung';
    }
    return '<div><dt>'+fiE(name)+'<br><small>'+fiE(fiZeitAnzeige(e))+'</small></dt><dd>'+fiE(antwort)+'</dd></div>';
  }).join('');
  return zeilen?'<section aria-label="Terminantworten"><h3>Terminantworten</h3><dl class="fi-dl">'+zeilen+'</dl></section>':'';
}
const fiWahlGesehen=new Set();
let fiWahlTimer;
function fiEingewiesen(t){return !!t?.einweisung_am||t?.status==='aktiv';}
function fiTeilnahmeStand(t){
  return t?.status==='verein'&&fiEingewiesen(t)
    ? ['Einweisung erledigt','Die Bestätigung vom Fit-Inn steht noch aus.']
    : FI_STAND[t?.status];
}
function fiEigeneTermine(t,w){
  if(!w)return w;
  const termine={...w};
  if(fiEingewiesen(t))delete termine.einweisung;
  for(const art of ['einweisung','athletik']){
    const e=termine[art];
    if(!e){delete termine[art];continue}
    // Eine Absage hat Vorrang vor früheren Angaben zur Teilnahme und freien Plätzen.
    if(e.status==='abgesagt')termine[art]={...e,offen:false,fehlt:false,dabei:null,slot:null,rang:null,verstanden:false,stand:'abgesagt'};
    else if(!e.offen&&e.fehlt)termine[art]={...e,fehlt:false};
  }
  return termine;
}
function fiUmfrage(d,kopf){
  if(document.querySelector('.i1-blatt.auf')&&typeof i1Zu==='function')i1Zu();
  const st=d.teilnahme?.status, mit=(d.mitbringen||[]).length?d.mitbringen.join(' und '):'Handtuch und Trinkflasche';
  const titel=kopf||(fiEingewiesen(d.teilnahme)?'Dein Athletikkurs':st==='spieler'?'Wähle deine Termine':'Dein Verein hat zugestimmt.');
  const vorab=fiEingewiesen(d.teilnahme)?'Bist du beim Athletiktraining dabei?':st==='spieler'?'Der Verein zeichnet deine Anmeldung noch gegen. Deine Termine wählst du schon jetzt.':fiVersand(d);
  const M=fiDialog('<div class="fi-blatt" data-fi-wahl><p class="fi-auge">Fit-Inn</p><h2>'+fiE(titel)+'</h2><p data-fi-vorab>'+fiE(vorab)+'</p><div data-fi-pushbox></div><div data-fi-antworten></div>'+
    '<p class="fi-mit"><b>Mitbringen</b><span>'+fiE(mit)+'. Getränke im Fit-Inn sind für dich kostenlos.</span></p>'+
    '<p data-fi-fehlt></p><p role="status" aria-live="polite" data-fi-feedback></p><button class="btn ghost" type="button" data-fi-schluss>Schließen</button></div>');
  const box=M.querySelector('[data-fi-antworten]'), feedback=M.querySelector('[data-fi-feedback]'), pbox=M.querySelector('[data-fi-pushbox]');
  const dialog=box.closest('[data-fi-wahl]'),owner=typeof SVU!=='undefined'&&SVU?.id;
  let veraltet=false;
  const kontoPasst=()=>!!owner&&!window.__svbcOut&&owner===SVU?.id&&!fiJugend()&&
    [window.__SVBC_USER,window.SVBC?.user,window.SVBC?.profile].every(x=>!x?.id||x.id===owner);
  const aktuell=()=>!veraltet&&dialog.isConnected&&!!dialog.closest('#overlay.open')&&kontoPasst();
  // Auch ohne weiteren Klick dürfen alte Termine und Kalenderlinks nicht stehen bleiben.
  let beiNetz=null;
  function netzAus(){
    if(beiNetz){
      window.removeEventListener('online',beiNetz);
      document.removeEventListener('visibilitychange',beiNetz);
    }
    beiNetz=null;
  }
  let anfrage;
  const guard=setInterval(()=>{
    if(dialog.isConnected&&kontoPasst()&&dialog.closest('#overlay.open'))return;
    clearInterval(guard);netzAus();
    veraltet=true;
    if(!kontoPasst())anfrage?.abort();
    if(!dialog.isConnected)return;
    const overlay=dialog.closest('#overlay.open');
    dialog.remove();
    if(overlay&&!M.querySelector(':scope > :not(#svClose)'))closeOverlay();
  },250);
  // Auch native Linkaktionen abfangen, bevor der Browser einen Kalender öffnet.
  const pruefeKonto=ev=>{
    if(aktuell()||ev.target.closest('[data-fi-schluss]'))return;
    ev.preventDefault();ev.stopImmediatePropagation();
    box.replaceChildren();pbox.replaceChildren();
    feedback.textContent='Bitte öffne den Termin mit deinem aktuellen Konto erneut.';
  };
  for(const name of ['click','auxclick','contextmenu'])dialog.addEventListener(name,pruefeKonto,true);
  let teilnahme=d.teilnahme;
  let daten=fiEigeneTermine(teilnahme,d.terminwahl)||{}, pushAn=!fiPushPflicht();
  function zeichnen(fokus){
    if(!aktuell())return;
    if(!pushAn){ box.innerHTML=''; M.querySelector('[data-fi-fehlt]').textContent=''; return; }
    const kurs=daten.athletik;
    const keinTermin=Object.values(daten).every(e=>!e?.offen);
    M.querySelector('.fi-mit').hidden=keinTermin;
    M.querySelector('[data-fi-vorab]').hidden=keinTermin||!!(fiEingewiesen(teilnahme)&&kurs&&(!kurs.offen||kurs.dabei===false||kurs.verstanden&&kurs.dabei));
    box.innerHTML=Object.entries(fiBenannt).sort(([a],[b])=>Number(!!daten[b]?.offen)-Number(!!daten[a]?.offen)).map(([art,name])=>{
      const e=daten[art];if(!e)return '';
      if(!e.offen)return '<details class="fi-vergangen"><summary>'+fiE(name)+' · '+(e.status==='abgesagt'?'abgesagt':'geschlossen')+'</summary><p>'+fiE(fiZeitAnzeige(e))+' · '+fiE(fiAntwortText(e,art))+'</p></details>';
      const zu='';
      if(art==='einweisung'){
        if(e.interesse||e.einzelzeit){
          const tag=new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long',day:'numeric',month:'long'});
          return '<fieldset class="fi-termin"><legend>'+name+'</legend><span>'+fiE(tag)+(e.einzelzeit?' · ab 18 Uhr</span><small>Bist du dabei?</small>':' · Uhrzeit folgt</span><small>Hast du Interesse?</small>')+'<div class="btnrow">'+
            [true,false].map(ja=>'<button type="button" class="btn '+(e.dabei===ja?'fi-an':'ghost')+'" data-fi-slot="'+(ja?(e.einzelzeit?'18':'interesse'):'nein')+'" aria-pressed="'+(e.dabei===ja)+'">'+(ja?'Ja, gerne':'Diesmal nicht')+'</button>').join('')+'</div></fieldset>';
        }
        const knoepfe=Object.entries(FI_SLOT).map(([k,txt])=>{const an=e.slot===k;
          return '<button type="button" class="btn '+(an?'':'ghost')+'" data-fi-slot="'+k+'" aria-pressed="'+an+'"'+zu+'>'+fiE(txt)+'</button>';}).join('');
        return '<fieldset class="fi-termin"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' bis 21 Uhr · die Trainer machen mit dir deinen Trainingsplan</span>'+
          '<small><b>Nur mit Einweisung wirst du im Fit-Inn freigeschaltet.</b> Wann kommst du?</small><small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow fi-slots">'+knoepfe+'</div></fieldset>';
      }
      const ja=e.dabei===true, nein=e.dabei===false, offenVerst=ja&&!e.verstanden;
      const wartet=ja&&e.stand==='warteliste';
      return '<fieldset class="fi-termin'+(offenVerst?' fi-achtung':'')+'" data-fi-kurs="'+(wartet?'warteliste':ja?'platz':nein?'nein':'offen')+'"><legend>'+name+'</legend><span>'+fiE(fiTerminZeit(e.beginn))+' Uhr</span>'+
        (offenVerst?(wartet?'<small>'+fiE(fiAntwortText(e,art))+'</small>':'')+'<small><b>Der Kurs ist am '+fiE(new Date(e.beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'})+' um '+new Date(e.beginn).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}))+' Uhr.</b> Bitte bestätige, dass du das so verstanden hast.</small><div class="btnrow"><button type="button" class="btn" data-fi-wert="athletik:0"'+zu+'>Verstanden</button><button type="button" class="btn ghost" data-fi-wert="athletik:1"'+zu+'>Ich komme doch nicht</button></div>'
          :wartet?'<div class="fi-warteplatz"><strong tabindex="-1" data-fi-rang>'+fiE(fiAntwortText(e,art))+'</strong><button type="button" class="btn ghost" data-fi-wert="athletik:1">Austragen</button></div>'
          :'<small>'+fiE(fiAntwortText(e,art))+'</small><div class="btnrow"><button type="button" class="btn fi-ja'+(ja?' fi-an':'')+'" data-fi-wert="athletik:0" aria-pressed="'+ja+'"'+zu+'>Ich bin dabei</button><button type="button" class="btn ghost fi-nein'+(nein?' fi-an':'')+'" data-fi-wert="athletik:1" aria-pressed="'+nein+'"'+zu+'>Ich komme nicht</button></div>')+
        fiKalenderLinks(e)+'</fieldset>';
    }).join('');
    const fehlt=fiOffeneAntworten(daten);
    M.querySelector('[data-fi-fehlt]').textContent=fehlt===2?'Für Einweisung und Athletikkurs fehlt deine Antwort.':fehlt===1?'Ein Punkt fehlt noch.':'';
    M.querySelector('[data-fi-schluss]').textContent=fehlt?'Später antworten':'Fertig';
    if(fokus==='athletik:0'&&box.querySelector('[data-fi-rang]'))box.querySelector('[data-fi-rang]').focus();
    else if(fokus)box.querySelector('[data-fi-slot="'+fokus+'"],[data-fi-wert="'+fokus+'"]')?.focus();
  }
  let speichert=false;
  async function terminRpc(name,args,ms){
    const controller=new AbortController();
    anfrage=controller;
    let uhr;
    try{
      const rpc=fiSb().rpc(name,args);
      const antwort=await Promise.race([
        typeof rpc.abortSignal==='function'?rpc.abortSignal(controller.signal):rpc,
        new Promise((_,reject)=>{uhr=setTimeout(()=>{controller.abort();reject(Error('Zeitüberschreitung'));},ms);})
      ]);
      if(antwort.error)throw antwort.error;
      return antwort.data;
    }finally{clearTimeout(uhr);if(anfrage===controller)anfrage=null;}
  }
  let pruefen=null;
  async function senden(art,dabei,slot,fokus,nurLesen=false){
    if(!aktuell()||speichert||fiJugend())return;
    speichert=true;netzAus();
    pruefen?.remove();
    pruefen=null;
    let leseFehler=false;
    FI.am=0;
    const beginn=Date.parse(daten[art]?.beginn);
    const passt=w=>Number.isFinite(beginn)&&Date.parse(w?.[art]?.beginn)===beginn&&w[art].dabei===dabei&&
      (!slot||w[art].slot===slot)&&w[art].status!=='abgesagt'&&
      (dabei?(art!=='athletik'||w[art].verstanden===true)&&['platz','warteliste'].includes(w[art].stand):w[art].stand==='nein');
    box.querySelectorAll('button').forEach(x=>x.disabled=true);
    if(art==='athletik')box.querySelector('.fi-kalender')?.remove();
    feedback.textContent=nurLesen?'Antwort wird geprüft …':'Wird gespeichert …';
    try{
      let w;
      if(!nurLesen)try{
        if(!Number.isFinite(beginn)||!d.teilnahme?.id)throw Error('Termin prüfen');
        w=await terminRpc('fitinn_termin_gebunden',{p_art:art,p_dabei:dabei,p_slot:slot||null,
          p_beginn:daten[art].beginn,p_teilnahme:d.teilnahme.id},10000);
        if(!passt(w))w=null;
      }catch{w=null;}
      if(!w){
        if(!aktuell()||fiJugend())return;
        feedback.textContent='Antwort wird geprüft …';
        leseFehler=true;
        const stand=await terminRpc('fitinn_stand',{},5000);
        if(!aktuell()||fiJugend())return;
        if(stand?.darf===false||stand?.ok&&(!stand.teilnahme?.id||stand.teilnahme.id!==d.teilnahme?.id)){
          veraltet=true;
          box.replaceChildren();pbox.replaceChildren();
          for(const node of dialog.querySelectorAll('[data-fi-vorab],[data-fi-fehlt],.fi-mit'))node.hidden=true;
          dialog.querySelector('h2').textContent='Fit-Inn';
          feedback.textContent='Antwort nicht bestätigt. Bitte öffne Fit-Inn erneut.';
          dialog.querySelector('[data-fi-schluss]').focus();
          return;
        }
        if(!stand?.ok||!stand.darf||!stand.terminwahl)throw Error('Teilnahme prüfen');
        teilnahme=stand.teilnahme;
        w=stand.terminwahl;
        if(art==='athletik'&&(!w.athletik||!Number.isFinite(Date.parse(w.athletik.beginn))))throw Error('Kursstatus fehlt');
        if(art==='einweisung'&&fiEingewiesen(stand.teilnahme)){
          daten=fiEigeneTermine(stand.teilnahme,w);
          feedback.textContent='Einweisung bereits erledigt.';
          return;
        }
        if(art==='einweisung'&&!Number.isFinite(Date.parse(w.einweisung?.beginn)))throw Error('Einweisung fehlt');
        leseFehler=false;
        w=fiEigeneTermine(stand.teilnahme,w);
        daten=w;
        if(daten[art]?.status==='abgesagt'){
          feedback.textContent='Termin abgesagt.';
          return;
        }
        if(Date.parse(daten[art]?.beginn)!==beginn){
          feedback.textContent='Termin geändert. Bitte wähle erneut.';
          return;
        }
        if(!passt(daten))throw Error('Antwort offen');
      }
      if(!aktuell()||fiJugend())return;
      daten=fiEigeneTermine(teilnahme,w);
      feedback.textContent=art==='athletik'&&daten[art].stand==='warteliste'?'':('Gespeichert. '+fiAntwortText(daten[art],art));
    }catch{
      if(aktuell()&&!fiJugend()){
        feedback.textContent='Antwort nicht bestätigt. Bitte prüfe deine Auswahl erneut.';
        if(leseFehler){
          // Bis zur Rücklese ist weder der alte Platz noch die neue Antwort sicher.
          daten={...daten,[art]:{...daten[art],dabei:null,slot:null,stand:'offen',fehlt:true,rang:null,verstanden:false}};
          const b=document.createElement('button');
          b.type='button';
          b.className='btn ghost';
          b.dataset.fiPruefen='';
          b.textContent='Antwort prüfen';
          b.onclick=()=>{if(b.isConnected&&pruefen===b)void senden(art,dabei,slot,fokus,true);};
          pruefen=b;
          beiNetz=()=>{
            if(!document.hidden&&navigator.onLine!==false&&aktuell()&&!fiJugend()&&pruefen===b&&b.isConnected&&!speichert)
              void senden(art,dabei,slot,fokus,true);
          };
          window.addEventListener('online',beiNetz);
          document.addEventListener('visibilitychange',beiNetz);
          feedback.after(b);
        }
      }
    }finally{
      speichert=false;
      if(aktuell()&&!fiJugend()){FI.am=0;zeichnen(fokus);pruefen?.focus();}
    }
  }
  box.onclick=ev=>{
    const apple=ev.target.closest('[data-fi-apple]');
    if(apple){
      if(apple.disabled||!aktuell()||fiJugend()||!fiKalender(daten.athletik))return;
      const panel=apple.closest('.fi-kalender'),status=panel.querySelector('[role=status]');
      apple.disabled=true;
      void (async()=>{
        try{
          const result=await fiAppleKalender().openCourse({start:Date.parse(daten.athletik.beginn)/1000});
          if(aktuell()&&apple.isConnected)status.textContent=result?.saved?'Im Kalender gespeichert.':'Dauer vorgeschlagen · 60 Min.';
        }catch(_){
          if(aktuell()&&apple.isConnected){
            status.textContent='Apple Kalender ist gerade nicht verfügbar.';
            panel.querySelector('details').open=true;
          }
        }finally{apple.disabled=false}
      })();
      return;
    }
    if(ev.target.closest('[data-fi-ics]')){
      const k=aktuell()&&fiKalender(daten.athletik);if(!k)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([k.ics],{type:'text/calendar;charset=utf-8'}));
      link.download='Fit-Inn-Athletik.ics';document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);return;
    }
    const s=ev.target.closest('[data-fi-slot]'); if(s&&!s.disabled)return senden('einweisung',!['selbst','nein'].includes(s.dataset.fiSlot),s.dataset.fiSlot,s.dataset.fiSlot);
    const b=ev.target.closest('[data-fi-wert]'); if(!b||b.disabled)return;
    const [art,i]=b.dataset.fiWert.split(':'); senden(art,i==='0',null,b.dataset.fiWert);
  };
  zeichnen();
  if(!pushAn)fiPushSchritt(pbox,()=>{if(aktuell()){pushAn=true;pbox.replaceChildren();zeichnen()}});
  M.querySelector('[data-fi-schluss]').onclick=()=>{closeOverlay();fiKarten(true);};
}
function fiUmfrageAnstossen(d){
  clearTimeout(fiWahlTimer);
  const t=d.teilnahme,w=fiEigeneTermine(t,d.terminwahl);
  if(!t||!fiOffeneAntworten(w))return;
  const owner=SVU?.id,key=[owner,t.id,d.versand_ok,w?.einweisung?.beginn,w?.athletik?.beginn].join(':'), ende=Date.now()+120000;
  function zeigen(){
    if(!owner||owner!==SVU?.id||owner!==FI.owner||fiJugend()||fiWahlGesehen.has(key)||FI.d!==d||document.visibilityState!=='visible'||!document.querySelector('#panel-home.active'))return;
    if(!document.querySelector('#gate.done')||document.querySelector('#overlay.open, #gw, #w94, .i1-blatt.auf')){
      if(Date.now()<ende)fiWahlTimer=setTimeout(zeigen,900);
      return;
    }
    fiWahlGesehen.add(key);fiUmfrage(d);
  }
  fiWahlTimer=setTimeout(zeigen,650);
}
function fiKarteSpieler(home, d){
  let k = document.getElementById('fiHome'); const t = d && d.teilnahme;
  const eigene=fiEigeneTermine(t,d?.terminwahl);
  const wahl=eigene&&Object.values(eigene).some(e=>e.offen)&&t&&['spieler','verein','aktiv'].includes(t.status);
  const zeigen = d && d.offen && d.darf && (wahl || !t || ['spieler', 'verein'].includes(t.status) || (t.status === 'aktiv' && (fiPlanDa() || Date.now() - new Date(t.fitinn_am || 0) < 21 * 864e5))
    || (['abgelehnt', 'zurueck'].includes(t.status) && Date.now() - new Date(t.spieler_am || 0) < 7 * 864e5));
  if(!zeigen){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiHome'; k.className = 'card fi-karte'; k.setAttribute('aria-label', 'Fit-Inn'); home.appendChild(k); }
  const st = t && fiTeilnahmeStand(t);
  const grp = t && !fiEingewiesen(t) && !d.wahl_im_verein && t.gruppe && fiTerminAn(d) && ['spieler', 'verein'].includes(t.status);
  const html = !t || ['zurueck'].includes(t.status)
    ? `<div class="fi-kopf"><span class="fi-tag">Gesundheitspartner</span><h3>Kostenlos im Fit-Inn trainieren</h3></div>
       <p>Geräte, Kurse und Getränke im Fit-Inn, den Beitrag zahlt der Verein. Hol dir deine Mitgliedschaft, einmal unterschreiben, fertig.</p>
       ${fiTerminAn(d) ? `<p class="fi-hl">Erster Termin: ${fiE(d.termin.kurz || '')}</p>` : ''}
       <div class="btnrow"><button type="button" class="btn" data-fi-an>Jetzt anmelden</button></div>`
    : `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${fiE(grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h3></div>
       ${grp ? `<p class="fi-hl">${fiE(d.termin.kurz || '')}</p>` : st[1] ? `<p>${fiE(st[1])}</p>` : ''}${t.status === 'abgelehnt' && t.grund ? `<p>${fiE(t.grund)}</p>` : ''}${t.status === 'abgelehnt' ? fiSperreHtml(d) : ''}
       ${t.status === 'aktiv' && fiPlanDa() ? fiPlanKurz() : fiSchritte(t.status,fiEingewiesen(t))}<div class="btnrow">${t.status === 'aktiv' && fiPlanDa() ? '<button type="button" class="btn" data-fi-plan>Trainingsplan</button>' : ''}<button type="button" class="btn${t.status === 'verein' && !fiEingewiesen(t) && !grp ? '' : ' ghost'}" data-fi-st>${t.status === 'verein' && !fiEingewiesen(t) && !grp ? 'Termin ausmachen' : 'Details'}</button></div>`;
  const fehlt=fiOffeneAntworten(eigene);
  const einweisung=eigene?.einweisung?.fehlt;
  const beginn=eigene?.[einweisung?'einweisung':'athletik']?.beginn;
  const letzter=(einweisung?'die Einweisung':'den Athletikkurs')+(beginn?' am '+new Date(beginn).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin',weekday:'long'}):'');
  const aufforderung=fehlt===2?'Sag uns kurz, ob du zur Einweisung und zum Athletikkurs kommst.':fehlt===1?'Für '+letzter+' fehlt noch deine Antwort.':'';
  const kurs=fiEingewiesen(t)&&eigene?.athletik?.offen?eigene.athletik:null;
  const anzeige0=wahl?'<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>'+(kurs?'Dein Athletikkurs':fehlt?'Deine Termine fehlen noch':t.status==='spieler'?'Deine Termine stehen':'Dein Verein hat zugestimmt.')+'</h3></div><p>'+fiE(kurs?fiZeitAnzeige(kurs)+' · '+fiAntwortText(kurs,'athletik'):aufforderung || fiVersand(d))+'</p><div class="btnrow"><button class="btn" type="button" data-fi-termine>'+(fehlt?'Jetzt antworten':'Meine Termine')+'</button>'+(t.status==='aktiv'&&fiPlanDa()?'<button class="btn ghost" type="button" data-fi-plan>Trainingsplan</button>':'')+'<button class="btn ghost" type="button" data-fi-st>Mitgliedschaft</button></div>':html;
  /* 502: Ohne Einweisung läuft der Zugang nach drei Erinnerungen aus. Die Frist kommt vom Server (fitinn_einweisung_frist). */
  const frist=t&&t.status==='verein'&&!fiEingewiesen(t)&&FI.frist?new Date(FI.frist+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const anzeige=frist?anzeige0.replace('</div>','</div><p class="fi-achtung" role="alert"><b>Achtung:</b> Ohne Einweisung bis zum '+fiE(frist)+' wird deine Fit-Inn Mitgliedschaft widerrufen. Mach jetzt deinen Termin aus.</p>'):anzeige0;
  if(k.dataset.h !== anzeige){ k.dataset.h = anzeige; k.innerHTML = anzeige;
    const w=k.querySelector('[data-fi-termine]');if(w)w.onclick=async()=>{const owner=SVU?.id,aktuell=await fiLaden(true);if(!owner||owner!==SVU?.id||owner!==FI.owner||fiJugend()||!w.isConnected)return;if(aktuell?.terminwahl)fiUmfrage(aktuell);else fiStatus();};
    const a = k.querySelector('[data-fi-an]'); if(a) a.onclick = () => fiAnmelden();
    const s = k.querySelector('[data-fi-st]'); if(s) s.onclick = () => fiStatus();
    const pb = k.querySelector('[data-fi-plan]'); if(pb) pb.onclick = () => fiPlanBlatt(); }
  if(wahl)fiUmfrageAnstossen(d);
}
function fiSchritte(st,eingewiesen=false){
  const n = { spieler: 1, verein: eingewiesen?3:2, aktiv: 4 }[st]; if(!n) return '';
  return `<ol class="fi-weg" aria-label="Stand">${['Du', 'Verein', 'Einweisung', 'Los'].map((x, i) => `<li class="${i < n ? 'ok' : ''}">${x}</li>`).join('')}</ol>`;
}
function fiKarteLeit(home, d){
  let k = document.getElementById('fiLeit');
  if(!(d && d.unterzeichner && d.offen)){ if(k) k.remove(); return; }
  if(!k){ k = document.createElement('section'); k.id = 'fiLeit'; k.className = 'card fi-karte fi-leit'; k.setAttribute('aria-label', 'Fit-Inn Anmeldungen'); home.appendChild(k); }
  const n = +d.offene_gegen || 0;
  const html = `<div class="fi-kopf"><span class="fi-tag">Fit-Inn</span><h3>${n ? (n === 1 ? 'Eine Anmeldung wartet auf dich' : n + ' Anmeldungen warten auf dich') : 'Anmeldungen der Spieler'}</h3></div>
    <p>${n ? 'Bitte für die Fußballabteilung gegenzeichnen. Danach geht die Anmeldung von selbst an das Fit-Inn.' : 'Wer sich angemeldet hat, wer wartet und wer schon trainiert.'}</p>
    ${d.termin && d.termin_zahl != null ? `<p class="fi-hl">${fiE(d.termin.kurz || 'Gruppentermin')}: ${+d.termin_zahl} ${+d.termin_zahl === 1 ? 'Spieler' : 'Spieler'} gemeldet${d.termin.status === 'fix' ? ', Termin steht' : d.termin.status === 'abgesagt' ? ', abgesagt' : ''}</p>` : ''}
    <div class="btnrow"><button type="button" class="btn${n ? '' : ' ghost'}" data-fi-liste>${n ? 'Gegenzeichnen' : 'Übersicht'}</button></div>`;
  if(k.dataset.h !== html){ k.dataset.h = html; k.innerHTML = html; k.querySelector('[data-fi-liste]').onclick = () => fiListe(); }
  if(!n && !(FI.l && FI.l.length) && !(d.termin && +d.termin_zahl)) { k.remove(); }
}
async function fiKarten(neu){
  if(window.SVBC?.fitinnDirekt)return;
  const home = document.getElementById('panel-home'); if(!home) return;
  const owner=SVU?.id;
  const d = await fiLaden(neu); if(owner!==SVU?.id||d!==FI.d)return;
  if(!d || !d.ok){ ['fiHome', 'fiLeit'].forEach(i => { const x = document.getElementById(i); if(x) x.remove(); }); return; }
  if(typeof fwWiederStart==='function')fwWiederStart(owner,d);
  if(d.unterzeichner && !FI.l){
    let list=[];
    try{const {data}=await fiSb().rpc('fitinn_liste');list=data?.liste||[]}catch{}
    if(owner!==SVU?.id||d!==FI.d)return;
    FI.l=list;
  }
  if(d.teilnahme&&d.teilnahme.status==='verein'&&!fiEingewiesen(d.teilnahme)){
    if(FI.fristVon!==d){ let frist=null;
      try{const {data}=await fiSb().rpc('fitinn_einweisung_frist');frist=data||null;}catch{}
      if(owner!==SVU?.id||d!==FI.d||fiJugend())return;
      FI.fristVon=d;FI.frist=frist;
     }
  }else FI.frist=null;
  if(owner!==SVU?.id||d!==FI.d)return;
  fiKarteSpieler(home, d); fiKarteLeit(home, d);
  if(typeof hzOrdnen==='function')hzOrdnen();
}
function fiSicht(){ try{ for(const s of Object.keys(HZ_SICHT)){ const a = HZ_SICHT[s].a; if(Array.isArray(a)){ if(!a.includes('fiLeit')) a.unshift('fiLeit'); if(!a.includes('fiHome')) a.push('fiHome'); } } }catch(e){} }
fiSicht();
if(typeof renderHome === 'function'){ const _rh151 = renderHome; renderHome = function(){ const r = _rh151.apply(this, arguments); try{ fiKarten(false); }catch(e){} return r; }; }

/* ---------- Text der Vereinbarung (Bausteine wie 298) ---------- */
function fiText(box, text){
  const bl = (text && text.bloecke) || [];
  for(const b of bl){ const s = document.createElement('section'); s.className = 'fi-block'; const h = document.createElement('h4');
    if(b.nr){ const x = document.createElement('b'); x.textContent = b.nr + ' '; h.appendChild(x); } h.appendChild(document.createTextNode(b.titel || '')); s.appendChild(h);
    for(const a of (b.absaetze || [])){ const p = document.createElement('div'); p.className = 'fi-abs';
      if(a.n){ const n = document.createElement('span'); n.className = 'fi-n'; n.textContent = a.n; p.appendChild(n); }
      const w = document.createElement('div'); if(a.t != null){ const t = document.createElement('p'); t.textContent = (a.b ? a.b + ' ' : '') + a.t; w.appendChild(t); }
      if(a.liste){ const ul = document.createElement('ul'); for(const x of a.liste){ const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); } w.appendChild(ul); }
      p.appendChild(w); s.appendChild(p); }
    box.appendChild(s); }
}
/* ---------- Unterschriftsfeld ---------- */
function fiFeld(cv, wenn){
  const r = cv.getBoundingClientRect(), dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const cx = cv.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#0f1a44';
  const F = { leer: true, zieht: false, last: null };
  const p = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.onpointerdown = e => { F.zieht = true; F.last = p(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} cx.beginPath(); cx.arc(F.last.x, F.last.y, 1.2, 0, 7); cx.fillStyle = '#0f1a44'; cx.fill(); F.leer = false; wenn(); e.preventDefault(); };
  cv.onpointermove = e => { if(!F.zieht) return; const q = p(e); cx.beginPath(); cx.moveTo(F.last.x, F.last.y); cx.lineTo(q.x, q.y); cx.stroke(); F.last = q; e.preventDefault(); };
  cv.onpointerup = cv.onpointercancel = () => { F.zieht = false; };
  F.weg = () => { cx.clearRect(0, 0, cv.width, cv.height); F.leer = true; wenn(); };
  F.png = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0); return c.toDataURL('image/png'); };
  return F;
}
const fiFeldHtml = id => `<div class="fi-feld"><canvas id="${id}" aria-label="Feld für deine Unterschrift"></canvas><i></i><em>Hier mit dem Finger unterschreiben</em></div>`;

/* ---------- Spieler: anmelden in Schritten (0.99.228) ----------
   Albert, 09.12.2026: Vor dem Unterschreiben muss klar sein, was der Spieler bekommt (Basismitgliedschaft, Kurse, Getränke), was er mitbringt
   (Handtuch, Trinkflasche), welche Zusatzpakete es gibt (zahlt er selbst, dafür Bankverbindung) und ob er zum ersten Gruppentermin kommt. */
const fiIbanOk = v => { const x = String(v || '').replace(/\s/g, '').toUpperCase(); if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(x)) return false;
  const r = (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55)); let m = 0; for(const ch of r) m = (m * 10 + +ch) % 97; return m === 1; };
const fiBankHtml = (pre, titel) => `<div class="fi-bank" id="${pre}Bank"><h4>${fiE(titel || 'Bankverbindung für die Zusatzpakete')}</h4>
  <p class="note small">Zusatzpakete zahlst du selbst, das Fit-Inn bucht sie von deinem Konto ab. Die Bankverbindung sieht nur das Fit-Inn, nicht der Verein.</p>
  <label>Kontoinhaber<input id="${pre}Inh" maxlength="80" autocomplete="name"></label>
  <label>IBAN<input id="${pre}Iban" maxlength="42" autocomplete="off" inputmode="text" placeholder="DE00 0000 0000 0000 0000 00"></label>
  <label class="fi-hak"><input type="checkbox" id="${pre}BankZu"><span>Das Fit-Inn darf meine Zusatzpakete von diesem Konto abbuchen. Das Lastschriftmandat bekomme ich direkt vom Fit-Inn.</span></label></div>`;
const fiBankWert = (M, pre) => ({ inhaber: (M.querySelector('#' + pre + 'Inh').value || '').trim(), iban: (M.querySelector('#' + pre + 'Iban').value || '').trim(), zustimmung: M.querySelector('#' + pre + 'BankZu').checked });
const fiBankFehler = b => b.inhaber.length < 3 ? 'Bitte den Kontoinhaber eintragen.' : !fiIbanOk(b.iban) ? 'Die IBAN stimmt nicht. Bitte noch einmal prüfen.' : !b.zustimmung ? 'Bitte bestätige die Abbuchung durch das Fit-Inn.' : '';
function fiLeistHtml(d){
  const l = Array.isArray(d.leistungen) ? d.leistungen : [], m = Array.isArray(d.mitbringen) ? d.mitbringen : [];
  return `<ul class="fi-leist">${l.map(x => `<li>${fiE(x)}</li>`).join('')}</ul><p class="fi-zahlt">Das zahlt alles der Verein. Für dich kostenlos.</p>
    ${m.length ? `<div class="fi-mit"><b>Bring selbst mit</b><span>${fiE(m.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></div>` : ''}`;
}
/* ---------- Zusagen vor der Unterschrift (0.99.237, 304) ----------
   Albert, 10.12.2026: Vor der Unterschrift abhaken: Daten gehen ans Fit-Inn, regelmäßig hingehen (der Verein zahlt dafür), und wer die Sauna
   nicht gebucht hat, nutzt den Saunabereich auf keinen Fall (Tarif auf Vertrauensbasis, sonst ist die ganze Kooperation in Gefahr).
   Die Punkte und ihre Erklärungen kommen vom Server (fitinn_stand.zusagen), abgehakt wird je Punkt, geprüft wird auch am Server. */
const fiZusPunkte = (d, gebucht) => ((d && d.zusagen && d.zusagen.punkte) || []).filter(z => !z.nur_ohne || !(gebucht || []).includes(z.nur_ohne));
const fiZusHtml = (punkte, an) => `<div class="fi-zus">${punkte.map(z => `<div class="fi-zu">${z.titel ? `<div class="fi-zuk"><b>${fiE(z.titel)}</b><span class="fi-zust" aria-hidden="true"></span></div>` : ''}<label class="fi-hak"><input type="checkbox" data-fi-zu="${fiE(z.key)}"${an && an.has(z.key) ? ' checked' : ''}><span>${fiE(z.text)}</span></label>
  <details class="fi-info"><summary><i class="fi-i" aria-hidden="true">i</i><span>${fiE(z.frage || 'Mehr dazu')}</span></summary><div class="fi-infot">${(z.info || []).map(x => `<p>${fiE(x)}</p>`).join('')}</div></details></div>`).join('')}</div>`;
// Anschrift prüfen, bevor sie zum Server geht (Server verlangt „12345 Ort“). Jeder Wohnort ist erlaubt.
function fiAdresseFehler(str, plz, ort){
  if(String(str||'').trim().length < 4) return 'Bitte trag deine Straße und Hausnummer ein.';
  if(!/^\d{5}$/.test(String(plz||'').trim())) return 'Bitte trag deine Postleitzahl mit fünf Ziffern ein.';
  if(String(ort||'').trim().length < 2) return 'Bitte trag deinen Wohnort ein.';
  return '';
}
function fiKursHeute(d,now=Date.now()){
  const e=d?.terminwahl?.athletik,start=Date.parse(e?.beginn);
  return !!(d?.ok&&d.darf&&['verein','aktiv'].includes(d.teilnahme?.status)&&
    e?.stand==='platz'&&e.dabei===true&&['fix','geplant'].includes(e.status)&&
    Number.isFinite(start)&&d.offen!==false&&e.verstanden!==false&&now>=start-1800000&&now<start+7200000);
}
async function fiAnmelden(neuerAntrag=false,kurs=false){
  const kursOwner=typeof SVU!=='undefined'&&SVU?.id;
  const d = await fiLaden(true);
  if(!d?.ok||!kursOwner||kursOwner!==SVU?.id||fiJugend()||FI.d!==d)return;
  if(d.teilnahme?.status==='abgelehnt'&&!neuerAntrag)return fiAbsageLesen(d);
  if(d.teilnahme?.status==='abgelehnt'&&fiWiederAb(d))return svModal('<div class="fi-blatt"><p class="fi-auge">Fit-Inn</p><h2>Noch etwas Geduld</h2>'+fiSperreHtml(d)+'</div>');
  if(!d.offen) return svModal(`<h2>Fit-Inn</h2><p class="note">Die Anmeldung ist noch nicht offen. Du bekommst Bescheid, sobald es losgeht.</p>`);
  if(!d.darf) return svModal(`<h2>Fit-Inn</h2><p class="note">Teilnehmen können die Spieler der Ersten und Zweiten. Dein Konto ist keinem Spieler zugeordnet. Bitte melde dich bei der Abteilung.</p>`);
  if(d.teilnahme && ['spieler', 'verein', 'aktiv'].includes(d.teilnahme.status)){
    if(kurs&&fiKursHeute(d)&&typeof fwKursDirekt==='function'&&fwKursDirekt(kursOwner,d))return;
    if(kurs&&d.terminwahl?.athletik)return fiUmfrage(d,'Deine Termine');
    return fiStatus();
  }
  const v = d.vorschlag || {}, pk = Array.isArray(d.pakete) ? d.pakete : [], tm = !fiEingewiesen(d.teilnahme) && !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const zus = fiZusPunkte(d, []), zuOk = new Set();
  const schritte = ['leist'].concat(fiPushPflicht() ? ['push'] : [], pk.length ? ['pakete'] : [], tm ? ['termin'] : [], zus.length ? ['zusagen'] : [], ['unterschrift']);
  const NAMEN = { push: 'Mitteilungen', leist: 'Das bekommst du', pakete: 'Zusatzpakete', termin: 'Erster Termin', zusagen: 'Zusagen', unterschrift: 'Unterschreiben' };
  const M = fiDialog(`<div class="fi-blatt fi-onb"><header class="fi-studio"><p class="fi-auge">Fit-Inn</p><h2>Deine Anmeldung</h2></header>
    <div class="fi-stand"><small role="status"></small><progress max="${schritte.length}" value="1" aria-label="Anmeldefortschritt"></progress></div>
    <ol class="fi-pfad" aria-label="Schritte">${schritte.map((x, i) => `<li data-fi-pf="${i}">${fiE(NAMEN[x])}</li>`).join('')}</ol>
    <section class="fi-schritt" data-fi-s="leist"><h3>Das bekommst du</h3>${fiLeistHtml(d)}
      <div class="fi-ablauf"><b>So läuft es</b><ol><li>Du unterschreibst hier in der App.</li><li>Die Fußballabteilung zeichnet gegen.</li><li>${d.wahl_im_verein ? 'Du wählst deine Termine in der App' : 'Du machst deinen Termin zur Einweisung beim Fit-Inn aus'}${tm ? ' oder kommst zum Gruppentermin' : ''}.</li><li>Nach der Einweisung zeichnet das Fit-Inn gegen, dann geht es los.</li></ol></div></section>
    <section class="fi-schritt" data-fi-s="push" hidden><h3>Mitteilungen erlauben</h3><div id="fiPushA"></div></section>
    ${pk.length ? `<section class="fi-schritt" data-fi-s="pakete" hidden><h3>Zusatzpakete</h3><p class="note">Freiwillig und auf deine Kosten, direkt mit dem Fit-Inn. Kannst du auch später jederzeit in der App dazubuchen.</p>
      <div class="fi-pks">${pk.map(p => `<label class="fi-pk"><input type="checkbox" data-fi-pk="${fiE(p.key)}"><span><b>${fiE(p.titel)}</b><em>${fiE(p.preis || '')}</em><small>${fiE(p.text || '')}</small></span></label>`).join('')}</div>
      <div id="fiBankWrap" hidden>${fiBankHtml('fiA')}</div></section>` : ''}
    ${tm ? `<section class="fi-schritt" data-fi-s="termin" hidden><h3>Dein erster Termin</h3>
      <div class="fi-termin"><b>${fiE(tm.titel || 'Einweisung in der Gruppe')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}</div>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="1"><span><b>Ja, ich bin dabei</b><small>Einweisung zusammen mit den anderen, danach direkt der erste Kurs.</small></span></label>
      <label class="fi-wahl"><input type="radio" name="fiGr" value="0"><span><b>Nein, ich mache selbst einen Termin aus</b><small>Telefon, Mail und eine fertige Nachricht bekommst du nach der Unterschrift vom Verein.</small></span></label>
      <p class="note small">${tm.status === 'fix' ? 'Der Termin steht.' : 'Der Gruppentermin findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</p></section>` : ''}
    ${zus.length ? `<section class="fi-schritt" data-fi-s="zusagen" hidden><h3>Deine Zusagen</h3>
      <p class="note">Der Verein zahlt dein Training. Dafür sind diese Punkte verbindlich. Bitte lies die Hinweise und hake jeden Punkt an, erst dann geht es zur Unterschrift.</p>
      <div id="fiZusBox"></div></section>` : ''}
    <section class="fi-schritt" data-fi-s="unterschrift" hidden><h3>Angaben und Unterschrift</h3>
      <details class="fi-doc"><summary>${fiE(d.titel || 'Teilnahmevereinbarung')} lesen</summary><div id="fiText" class="fi-text"></div></details>
      <div class="fi-form">
      <div class="fi-zwei"><label>Vorname<input id="fiVor" maxlength="60" autocomplete="given-name" value="${fiE(v.vorname || '')}"></label><label>Nachname<input id="fiNach" maxlength="60" autocomplete="family-name" value="${fiE(v.nachname || '')}"></label></div>
      <label>Geburtsdatum<input id="fiGeb" type="date" value="${fiE(v.geburtsdatum || '')}"></label>
      <label>Straße und Hausnummer<input id="fiStr" maxlength="100" autocomplete="street-address"></label>
      <div class="fi-plzort"><label>PLZ<input id="fiPlz" maxlength="5" inputmode="numeric" autocomplete="postal-code"></label><label>Wohnort<input id="fiWohnort" maxlength="70" autocomplete="address-level2" autocapitalize="words"></label></div>
      <div class="fi-zwei"><label>Handy<input id="fiMob" type="tel" maxlength="40" autocomplete="tel"></label><label>E-Mail<input id="fiMail" type="email" maxlength="120" autocomplete="email" value="${fiE(v.email || '')}"></label></div>
      <p class="note small">${v.mannschaft === 'f' ? 'Dabei als ' + fiE(v.funktion || 'Seniorenleitung') : 'Mannschaft: ' + (v.mannschaft === '2' ? '2. Mannschaft' : '1. Mannschaft')}. Deine Angaben gehen nur an die Fußballabteilung und an das Fit-Inn.</p>
      <div id="fiWahl" class="fi-wahlzeile"></div>
      <label>Ort der Unterschrift<input id="fiOrt" maxlength="80" value="Mörlenbach"></label>
      <label class="fi-hak"><input type="checkbox" id="fiZu"><span>Ich habe die Teilnahmevereinbarung gelesen und schließe sie so ab.</span></label>
      ${fiFeldHtml('fiC')}
      <div class="btnrow"><button type="button" class="btn ghost" id="fiWeg">Löschen</button><button type="button" class="btn" id="fiLos" disabled>Unterschreiben und anmelden</button></div></div></section>
    <p class="fi-msg" id="fiMsg" role="alert"></p>
    <div class="btnrow fi-nav"><button type="button" class="btn ghost" id="fiZur" hidden>Zurück</button><button type="button" class="btn" id="fiWeiter">Weiter</button></div></div>`);
  fiText(M.querySelector('#fiText'), d.text);
  let F = null, i = 0, pushOk = !fiPushPflicht(); const msg = t => { M.querySelector('#fiMsg').textContent = t || ''; };
  const gewaehlt = () => [...M.querySelectorAll('[data-fi-pk]:checked')].map(x => x.dataset.fiPk);
  const gruppe = () => { const r = M.querySelector('input[name=fiGr]:checked'); return r ? r.value === '1' : null; };
  const pruefen = () => { M.querySelector('#fiLos').disabled = !F || F.leer || !M.querySelector('#fiZu').checked; };
  M.querySelectorAll('[data-fi-pk]').forEach(x => x.onchange = () => { M.querySelector('#fiBankWrap').hidden = !gewaehlt().length; });
  const zusJetzt = () => fiZusPunkte(d, gewaehlt());
  const zusZeigen = () => { const box = M.querySelector('#fiZusBox'); if(!box) return; const pu = zusJetzt(); for(const k of [...zuOk]) if(!pu.some(z => z.key === k)) zuOk.delete(k);
    box.innerHTML = fiZusHtml(pu, zuOk); box.querySelectorAll('[data-fi-zu]').forEach(x => x.onchange = () => { x.checked ? zuOk.add(x.dataset.fiZu) : zuOk.delete(x.dataset.fiZu); msg(''); }); };
  const fehler = s => { if(s === 'push' && !pushOk) return 'Bitte erlaube zuerst die Mitteilungen.'; if(s === 'pakete' && gewaehlt().length) return fiBankFehler(fiBankWert(M, 'fiA')); if(s === 'termin' && gruppe() === null) return 'Bitte wähle, ob du beim Gruppentermin dabei bist.';
    if(s === 'zusagen' && zusJetzt().some(z => !zuOk.has(z.key))) return 'Bitte bestätige alle Punkte. Was dahinter steckt, steht jeweils unter dem Punkt.'; return ''; };
  const zeige = n => { i = n;
    M.querySelector('.fi-stand small').textContent='Schritt '+(i+1)+' von '+schritte.length;
    M.querySelector('.fi-stand progress').value=i+1;
    M.querySelector('.fi-studio').hidden=i!==0;
    M.querySelectorAll('[data-fi-s]').forEach(x => x.hidden = x.dataset.fiS !== schritte[i]);
    M.querySelectorAll('[data-fi-pf]').forEach(x => { const k = +x.dataset.fiPf; x.className = k < i ? 'ok' : k === i ? 'an' : ''; });
    M.querySelector('#fiZur').hidden = i === 0; M.querySelector('#fiWeiter').hidden = schritte[i] === 'unterschrift'; msg('');
    if(schritte[i] === 'zusagen') zusZeigen();
    if(schritte[i] === 'push'){ const pb = M.querySelector('#fiPushA'); if(pushOk){ pb.innerHTML = '<p class="fi-hl">Mitteilungen sind an.</p>'; }
      else fiPushSchritt(pb,()=>{pushOk=true;pb.innerHTML='<p class="fi-hl">Mitteilungen sind an.</p>';msg('');});
    }
    if(schritte[i] === 'unterschrift'){
      const w = gewaehlt().map(k => (pk.find(p => p.key === k) || {}).titel).filter(Boolean), g = gruppe();
      M.querySelector('#fiWahl').innerHTML = `<span>Zusatzpakete: <b>${fiE(w.length ? w.join(', ') + ' (zahlst du selbst)' : 'keine')}</b></span>${tm ? `<span>Gruppentermin: <b>${g ? 'dabei' : 'nein, eigener Termin'}</b></span>` : ''}${zus.length ? `<span>Zusagen: <b>${zusJetzt().length} bestätigt</b></span>` : ''}`;
      if(!F){ F = fiFeld(M.querySelector('#fiC'), pruefen); M.querySelector('#fiWeg').onclick = () => F.weg(); }
    }
    try{ M.scrollTop = 0; M.querySelector('.fi-pfad').scrollIntoView({ block: 'nearest' }); const pf = M.querySelector('.fi-pfad'), an = pf.querySelector('li.an'); if(an) pf.scrollLeft = Math.max(0, an.offsetLeft - pf.offsetLeft - (pf.clientWidth - an.offsetWidth) / 2); }catch(e){} };
  M.querySelector('#fiWeiter').onclick = () => { const f = fehler(schritte[i]); if(f) return msg(f); zeige(i + 1); };
  M.querySelector('#fiZur').onclick = () => zeige(Math.max(0, i - 1));
  M.querySelector('#fiZu').onchange = pruefen;
  window.fiZuSchritt = n => zeige(n);
  zeige(0);
  M.querySelector('#fiLos').onclick = async () => {
    const b = M.querySelector('#fiLos'), w = id => (M.querySelector(id).value || '').trim();
    const af = fiAdresseFehler(w('#fiStr'), w('#fiPlz'), w('#fiWohnort')); if(af) return msg(af);
    b.disabled = true; b.textContent = 'Wird gespeichert …'; msg('');
    const pks = gewaehlt();
    try{ const { error } = await fiSb().rpc('fitinn_anmelden', { p: { vorname: w('#fiVor'), nachname: w('#fiNach'), geburtsdatum: w('#fiGeb'), strasse: w('#fiStr'), plz_ort: (w('#fiPlz') + ' ' + w('#fiWohnort')).trim(),
        mobil: w('#fiMob'), email: w('#fiMail'), ort: w('#fiOrt'), gelesen: true, fassung: d.sha, unterschrift: F.png(), pakete: pks, bank: pks.length ? fiBankWert(M, 'fiA') : null, gruppe: gruppe() === true,
        zusagen: zusJetzt().filter(z => zuOk.has(z.key)).map(z => z.key), zusagen_fassung: (d.zusagen && d.zusagen.fassung) || null } });
      if(error) throw error;
      const neu = await fiLaden(true); const g = gruppe();
      if(neu?.terminwahl && Object.values(neu.terminwahl).some(e => e.offen)){ fiUmfrage(neu, 'Danke, du bist angemeldet'); fiKarten(true); return; }
      fiDialog(`<div class="fi-blatt fi-danke"><h2>Danke, du bist angemeldet</h2><p>Jetzt zeichnet die Fußballabteilung gegen. ${d.wahl_im_verein ? 'Danach wählst du in der App, ob du zur Gruppeneinweisung und zum Athletiktraining kommst.' : g && tm ? 'Du bist für den Gruppentermin eingetragen: ' + fiE(tm.kurz || '') + '.' : 'Danach findest du hier Telefon, Mail und eine fertige Nachricht, um deinen Termin zur Einweisung auszumachen.'}</p>${fiSchritte('spieler')}
        ${(d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}.</span></p>` : ''}</div>`);
      fiKarten(true);
    }catch(e){ msg((e && e.message) || 'Das hat nicht geklappt. Bitte versuch es noch einmal.'); b.textContent = 'Unterschreiben und anmelden'; pruefen(); }
  };
}

/* ---------- Kontakt zum Fit-Inn mit fertiger Nachricht ---------- */
function fiVorlage(d, t){
  const a = (t && t.angaben) || {}, vn = a.vorname || '', nm = [a.vorname, a.nachname].filter(Boolean).join(' ');
  const betreff = `Terminanfrage Einweisung: ${nm} (SV/BSC Mörlenbach)`;
  const text = `Hallo liebes Fit-Inn-Team,\n\nich bin ${nm} aus der ${a.mannschaft || 'Mannschaft'} des SV/BSC Mörlenbach. Ich habe mich über die Fußballabteilung für die Trainingsmitgliedschaft bei euch angemeldet, der Verein hat schon unterschrieben.\n\nIch würde gern einen Termin für meine Einweisung ausmachen. Am besten passt es mir:\n\n\nGeburtsdatum: ${fiTag(a.geburtsdatum)}\nHandy: ${a.mobil || ''}\n\nViele Grüße\n${vn}`;
  return { betreff, text };
}
function fiKontaktHtml(d, t){
  const mail = d.mail || '', tel = d.telefon || '', v = fiVorlage(d, t), e = encodeURIComponent;
  return `<div class="fi-kbox"><b>Termin zur Einweisung ausmachen</b>
    <div class="fi-kwege">${tel ? `<a class="btn" href="tel:${fiE(tel.replace(/[^\d+]/g, ''))}">Anrufen: ${fiE(tel)}</a>` : ''}
      ${mail ? `<a class="btn ghost" href="mailto:${fiE(mail)}?subject=${e(v.betreff)}&body=${e(v.text)}">Mail schreiben</a>
      <a class="btn ghost" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${e(mail)}&su=${e(v.betreff)}&body=${e(v.text)}">In Gmail öffnen</a>` : ''}</div>
    ${mail ? `<p class="note small">Mail an <span class="fi-kontakt">${fiE(mail)}</span>. Die Nachricht ist schon vorbereitet, trag nur noch ein, wann es dir passt.</p>` : ''}
    <details class="fi-vorlage"><summary>Nachricht ansehen und kopieren</summary><pre id="fiVorl">${fiE('Betreff: ' + v.betreff + '\n\n' + v.text)}</pre><button type="button" class="btn ghost" id="fiKopie">Text kopieren</button></details>
    ${d.kontakt ? `<p class="note small">${fiE(d.kontakt)}</p>` : ''}</div>`;
}
function fiKopieBinden(M){ const k = M.querySelector('#fiKopie'); if(!k) return; k.onclick = async () => { const txt = M.querySelector('#fiVorl').textContent;
  try{ await navigator.clipboard.writeText(txt); k.textContent = 'Kopiert'; }catch(e){ const r = document.createRange(); r.selectNodeContents(M.querySelector('#fiVorl')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); k.textContent = 'Markiert, jetzt kopieren'; } }; }
function fiPaketeHtml(d, t){
  const kat = Array.isArray(d.pakete) ? d.pakete : []; if(!kat.length) return '';
  const st = k => { const x = (t.pakete || []).filter(p => p.key === k).pop(); return x && x.status === 'gebucht'; };
  return `<div class="fi-pkbox"><b>Zusatzpakete</b><p class="note small">Zahlst du selbst direkt an das Fit-Inn. Jederzeit dazubuchen oder abbestellen, das Fit-Inn bekommt Bescheid.</p>
    ${kat.map(p => `<div class="fi-pkz"><span><b>${fiE(p.titel)}</b><small>${fiE(p.preis || '')}</small></span>${st(p.key)
      ? `<span class="fi-st fi-aktiv">gebucht</span><button type="button" class="btn ghost" data-fi-ab="${fiE(p.key)}">Abbestellen</button>`
      : `<button type="button" class="btn ghost" data-fi-dazu="${fiE(p.key)}">Dazubuchen</button>`}</div>`).join('')}
    ${t.bank ? `<p class="note small">Konto: ${fiE(t.bank_inhaber || '')} ${fiE(t.bank)}</p>` : ''}</div>`;
}
async function fiPaket(key, an){
  const d = await fiLaden(true), t = d && d.teilnahme; if(!t) return;
  const p = (d.pakete || []).find(x => x.key === key) || { titel: key };
  if(an && !t.bank){
    const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} dazubuchen</h2><p>${fiE(p.preis || '')}. ${fiE(p.text || '')}</p>${fiBankHtml('fiP')}
      <p class="fi-msg" id="fiPMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiPZur">Zurück</button><button type="button" class="btn" id="fiPGo">Verbindlich dazubuchen</button></div></div>`);
    M.querySelector('#fiPZur').onclick = () => fiStatus();
    M.querySelector('#fiPGo').onclick = async () => { const bk = fiBankWert(M, 'fiP'), f = fiBankFehler(bk); if(f) return M.querySelector('#fiPMsg').textContent = f;
      try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: true, p_bank: bk }); if(error) throw error; FI.am = 0; fiStatus(); }catch(e){ M.querySelector('#fiPMsg').textContent = (e && e.message) || 'Hat nicht geklappt'; } };
    return;
  }
  try{ const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: !!an, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
  catch(e){ svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Hat nicht geklappt')}</p>`); }
}
/* Was der Spieler zugesagt hat (zum Nachlesen) */
function fiZusStandHtml(d, t){
  const pu = (t.bestaetigt && t.bestaetigt.punkte) || {}, gebucht = (t.pakete || []).filter(p => p.status === 'gebucht').map(p => p.key);
  const L = fiZusPunkte(d, gebucht).filter(z => pu[z.key]); if(!L.length) return '';
  return `<details class="fi-doc fi-zusst"><summary>Deine Zusagen</summary><ul>${L.map(z => `<li>${fiE(z.text)}<small>bestätigt am ${fiTag(pu[z.key].am)}</small></li>`).join('')}</ul></details>`;
}
/* Zusatzpaket abbestellen, an dem eine Zusage hängt (Sauna): erst zusagen, den Bereich nicht mehr zu nutzen, dann abbestellen. */
async function fiAbMitZusage(key){
  const d = await fiLaden(true), p = ((d && d.pakete) || []).find(x => x.key === key) || { titel: key }, pu = fiZusPunkte(d, []).filter(z => z.nur_ohne === key);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Zusatzpaket</p><h2>${fiE(p.titel)} abbestellen</h2><p>Das Fit-Inn bekommt Bescheid. Ab dann gilt für dich:</p>${fiZusHtml(pu)}
    <p class="fi-msg" id="fiXMsg" role="alert"></p><div class="btnrow"><button type="button" class="btn ghost" id="fiXZur">Zurück</button><button type="button" class="btn" id="fiXGo">${fiE(p.titel)} abbestellen</button></div></div>`);
  M.querySelector('#fiXZur').onclick = () => fiStatus();
  M.querySelector('#fiXGo').onclick = async () => { const m = M.querySelector('#fiXMsg'), b = M.querySelector('#fiXGo');
    if(pu.some(z => !M.querySelector('[data-fi-zu="' + z.key + '"]').checked)) return m.textContent = 'Bitte bestätige den Punkt.';
    b.disabled = true;
    try{ const r = await fiSb().rpc('fitinn_bestaetigen', { p_punkte: pu.map(z => z.key), p_fassung: d.zusagen.fassung }); if(r.error) throw r.error;
      const { error } = await fiSb().rpc('fitinn_paket', { p_key: key, p_an: false, p_bank: null }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }
    catch(e){ b.disabled = false; m.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}
async function fiStatus(){
  const owner=SVU?.id,d=await fiLaden(true);
  if(!owner||owner!==SVU?.id||fiJugend()||d!==FI.d)return;
  const t = d && d.teilnahme; if(!t) return fiAnmelden();
  if(t.status==='abgelehnt')return fiAbsageLesen(d);
  const st = fiTeilnahmeStand(t) || ['', ''], laeuft = ['spieler', 'verein', 'aktiv'].includes(t.status), tm = !fiEingewiesen(t) && !d.wahl_im_verein && fiTerminAn(d) ? d.termin : null;
  const wahl=fiEigeneTermine(t,d.terminwahl), einweisung=wahl?.einweisung;
  const gruppenwahl=einweisung&&einweisung.status!=='abgesagt'&&einweisung.offen;
  const grp = t.gruppe && tm && ['spieler', 'verein'].includes(t.status);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn</p><h2>${fiE(gruppenwahl && t.status==='verein' ? 'Mitgliedschaft bestätigt' : grp && t.status === 'verein' ? 'Du bist beim Gruppentermin dabei' : st[0])}</h2>${st[1] && !gruppenwahl && !(grp && t.status === 'verein') ? `<p>${fiE(st[1])}</p>` : ''}${fiSchritte(t.status,fiEingewiesen(t))}
    ${grp ? `<div class="fi-termin"><b>${fiE(tm.titel || 'Gruppentermin')}</b><span>${fiE(tm.kurz || '')}</span>${tm.text ? `<small>${fiE(tm.text)}</small>` : ''}<small>${tm.status === 'fix' ? 'Der Termin steht.' : 'Findet statt, wenn genug Spieler zusammenkommen. Du bekommst Bescheid.'}</small>
      <button type="button" class="btn ghost" id="fiGrNein">Doch nicht, ich mache selbst einen Termin aus</button></div>`
      : tm && ['spieler', 'verein'].includes(t.status) ? `<div class="fi-termin leise"><span>Gruppentermin: ${fiE(tm.kurz || '')}</span><button type="button" class="btn ghost" id="fiGrJa">Ich komme doch zum Gruppentermin</button></div>` : ''}
    ${wahl ? '<p>'+fiE(fiVersand(d))+'</p><button class="btn" type="button" data-fi-termine>'+(einweisung?'Einweisung und Athletiktraining':'Athletiktraining')+'</button>' : ''}
    ${t.status === 'verein' && !fiEingewiesen(t) && !grp && (!gruppenwahl||einweisung.dabei===false) ? fiKontaktHtml(d, t) : ''}
    ${t.status === 'aktiv' ? `<p class="fi-hl">Einweisung am ${fiTag(t.einweisung_am || t.fitinn_am)}. Viel Spaß beim Training!</p>` : ''}
    ${laeuft && fiPlanDa() ? '<div class="btnrow"><button type="button" class="btn ghost" data-fi-plan>Trainingsplan ansehen</button></div>' : ''}
    ${laeuft && (d.mitbringen || []).length ? `<p class="fi-mit"><b>Bring selbst mit</b><span>${fiE(d.mitbringen.join(' und '))}. Das gibt es im Fit-Inn nicht.</span></p>` : ''}
    ${laeuft ? fiPaketeHtml(d, t) : ''}${laeuft ? fiZusStandHtml(d, t) : ''}
    <dl class="fi-dl"><div><dt>Du</dt><dd>${fiTag(t.spieler_am)}</dd></div><div><dt>Verein</dt><dd>${t.verein_am ? fiE(t.verein_name || '') + ', ' + fiTag(t.verein_am) : 'offen'}</dd></div><div><dt>Fit-Inn</dt><dd>${t.fitinn_am ? fiTag(t.fitinn_am) : 'offen'}</dd></div></dl>
    ${t.status === 'aktiv' && d.mail ? `<p class="note small">Fragen ans Fit-Inn: ${fiE(d.telefon || '')} · <span class="fi-kontakt">${fiE(d.mail)}</span></p>` : ''}
    ${t.ende_zum ? `<p class="note">Endet zum ${fiTag(t.ende_zum)}.</p>` : ''}${t.grund && t.status !== 'beendet' ? `<p class="note">${fiE(t.grund)}</p>` : ''}
    ${t.status === 'spieler' ? `<div class="btnrow"><button type="button" class="btn ghost" id="fiZurueck">Anmeldung zurückziehen</button></div>` : ''}
    ${t.status === 'abgelehnt' && fiWiederAb(d) ? fiSperreHtml(d) : ['abgelehnt', 'zurueck', 'beendet'].includes(t.status) && d.offen && d.darf ? `<div class="btnrow"><button type="button" class="btn" id="fiNeu">Neu anmelden</button></div>` : ''}</div>`);
  fiKopieBinden(M);
  const termine=M.querySelector('[data-fi-termine]');if(termine)termine.onclick=()=>fiUmfrage(d);
  const planB=M.querySelector('[data-fi-plan]');if(planB)planB.onclick=()=>fiPlanBlatt();
  M.querySelectorAll('[data-fi-dazu]').forEach(b => b.onclick = () => fiPaket(b.dataset.fiDazu, true));
  M.querySelectorAll('[data-fi-ab]').forEach(b => b.onclick = () => { if(fiZusPunkte(d, []).some(z => z.nur_ohne === b.dataset.fiAb)) return fiAbMitZusage(b.dataset.fiAb);
    if(b.dataset.sicher){ fiPaket(b.dataset.fiAb, false); } else { b.dataset.sicher = '1'; b.textContent = 'Wirklich abbestellen?'; } });
  const grSet = async ja => { try{ const { error } = await fiSb().rpc('fitinn_gruppe', { p_ja: ja }); if(error) throw error; FI.am = 0; fiStatus(); fiKarten(true); }catch(e){ svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Hat nicht geklappt')}</p>`); } };
  const gn = M.querySelector('#fiGrNein'); if(gn) gn.onclick = () => grSet(false);
  const gj = M.querySelector('#fiGrJa'); if(gj) gj.onclick = () => grSet(true);
  const z = M.querySelector('#fiZurueck'); if(z) z.onclick = async () => { z.disabled = true; try{ const { error } = await fiSb().rpc('fitinn_zurueckziehen'); if(error) throw error; closeOverlay(); fiKarten(true); }catch(e){ z.disabled = false; z.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
  const n = M.querySelector('#fiNeu'); if(n) n.onclick = () => fiAnmelden();
}

/* ---------- Trainingsplan und „Heute trainiert“ (0.99.333, 378_fitinn_trainingsplan.sql) ---------- */
const fiPlanDa = () => !!(FI.p && FI.p.darf && FI.p.plan);
const fiMal = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);
function fiPlanStand(p){
  const teile = [];
  teile.push(p.woche ? 'Diese Woche: ' + fiMal(p.woche, 'Einheit', 'Einheiten') : 'Diese Woche noch keine Einheit');
  if(p.serie > 1) teile.push(p.serie + ' Wochen in Folge');
  return teile.join(' · ');
}
function fiPlanKurz(){ const p = FI.p; return `<p class="fi-plan-t"><b>${fiE(p.plan.titel)}${p.plan.von ? ' von ' + fiE(p.plan.von) : ''}</b><span>${fiE(fiPlanStand(p))}</span></p>`; }
function fiPlanHtml(pl){
  return (pl.abschnitte || []).map(a => `<section class="fi-pa"><h3>${fiE(a.titel || '')}</h3>${a.text ? `<p>${fiE(a.text)}</p>` : ''}
    ${(a.punkte || []).length ? `<ul>${a.punkte.map(x => `<li>${fiE(x)}</li>`).join('')}</ul>` : ''}
    ${(a.paare || []).length ? `<ol class="fi-paare">${a.paare.map(x => `<li><span>${fiE(x[0])}</span>${x[1] ? `<i>im Wechsel mit</i><span>${fiE(x[1])}</span>` : ''}</li>`).join('')}</ol>` : ''}</section>`).join('');
}
// Ein Trainingslink, zwei getrennte Quellen. Keine Studio-Mitgliedschaft für Jugendkonten abrufen.
async function fiJugendTraining(owner){
  if(typeof jkIstKind!=='function'||!jkIstKind()||typeof jkLaden!=='function'||typeof JK==='undefined')return;
  const aktuell=()=>owner===SVU?.id&&!window.__svbcOut&&jkIstKind()&&!document.getElementById('fwHub');
  const d=await jkLaden();
  if(!aktuell()||JK.uid!==owner||JK.d!==d||!d?.ok||!['a','b'].includes(d.mannschaft?.id))return;
  const home=document.getElementById('panel-home');
  if(!home)return;
  if(!home.classList.contains('active')&&typeof goTab==='function')goTab('home');
  if(!aktuell()||JK.uid!==owner||JK.d!==d)return;
  const karte=()=>home.querySelector('#jkHome .jk-bewegung');
  const passt=box=>box?.jkTrainingFuer?.(owner,d.mannschaft.id);
  if(!passt(karte())&&typeof jkKarte==='function')jkKarte();
  const box=karte();
  if(!passt(box)||home.querySelector('[data-j696][open]'))return;
  if(box.open&&box.querySelector('.jk-lauf[open]:not([hidden])'))return;
  box.open=true;
  const ziel=box.querySelector('.jk-einstieg');
  ziel?.focus({preventScroll:true});ziel?.scrollIntoView({block:'start'});
}
async function fiPlanDirekt(){
  const owner=SVU?.id;
  if(!owner||document.getElementById('fwHub')||window.__svbcOut)return;
  if(fiJugend())return fiJugendTraining(owner);
  const d=await fiLaden(true);
  if(owner!==SVU?.id||owner!==FI.owner||FI.d!==d||document.getElementById('fwHub'))return;
  if(!d?.ok||!d.darf||d.teilnahme?.status!=='aktiv'||!fiPlanDa()){
    return svModal('<h2>Fit-Inn</h2><p>Kein Trainingsplan verfügbar. Prüfe deine Mitgliedschaft und die Verbindung.</p>');
  }
  if(typeof hzPartnerIntro==='function')hzPartnerIntro();
  if(typeof fwStart==='function'){
    const day=document.querySelector('#panel-home .hz-form');
    const mode=day?.trainingMode?.(owner);day?.clearDay?.();
    return fwStart(mode?{uid:owner,mode}:undefined,true);
  }
  return fiPlanBlatt();
}
async function fiPlanBlatt(){
  const owner=SVU?.id;
  if(!owner||fiJugend())return;
  if(FI.owner!==owner||!fiPlanDa())await fiLaden(true);
  if(SVU?.id!==owner||FI.owner!==owner)return;
  if(!fiPlanDa()) return svModal('<h2>Trainingsplan</h2><p class="note">Gerade ist kein Trainingsplan hinterlegt.</p>');
  const p = FI.p, pl = p.plan;
  const M = fiDialog(`<div class="fi-blatt fi-planb"><p class="fi-auge">Fit-Inn · Trainingsplan</p><h2>${fiE(pl.titel)}</h2>
    <p class="note">${pl.von ? 'Von ' + fiE(pl.von) : ''}${pl.am ? (pl.von ? ', ' : '') + 'Einheit vom ' + fiTag(pl.am) : ''}${pl.hinweis ? '. ' + fiE(pl.hinweis) : ''}</p>
    <div class="fi-zahl" id="fiPlanZ"><div><b>${p.woche}</b><span>diese Woche</span></div><div><b>${p.serie}</b><span>${p.serie === 1 ? 'Woche in Folge' : 'Wochen in Folge'}</span></div><div><b>${p.gesamt}</b><span>insgesamt</span></div></div>
    ${typeof fwStart==='function'?'<div class="btnrow"><button type="button" class="btn" id="fwEin">Training starten</button></div>':''}
    <div class="btnrow"><button type="button" class="btn${p.heute ? ' ghost' : ''}" id="fiHeute" aria-pressed="${!!p.heute}">${p.heute ? 'Heute eingetragen' : 'Heute trainiert'}</button>${!p.heute && !p.gestern ? '<button type="button" class="btn ghost" id="fiGestern">Gestern trainiert</button>' : ''}</div>
    ${p.team_woche ? `<p class="fi-hl">${fiE(fiMal(p.team_woche, 'Spieler hat', 'Spieler haben') + ' diese Woche schon eine Einheit eingetragen.')}</p>` : ''}<p class="fi-msg" id="fiPlanMsg" role="status" aria-live="polite"></p>
    ${fiPlanHtml(pl)}
    <p class="note small">Du trägst deine Einheiten selbst ein. Andere sehen nur, wie viele trainiert haben, keine Namen.</p></div>`);
  const setzen = async (an, gestern) => { try{ const { data, error } = await fiSb().rpc('fitinn_training_setzen', { p_an: an, p_gestern: !!gestern }); if(error) throw error;if(!current())return; FI.p = data; fiPlanBlatt(); const k = document.getElementById('fiHome'); if(k){ k.dataset.h = ''; } fiKarten(false); }
    catch(e){ const m = M.querySelector('#fiPlanMsg'); if(m) m.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
  const start=M.querySelector('#fwEin');
  const current=()=>M.isConnected&&!fiJugend()&&SVU?.id===owner&&FI.owner===owner&&FI.p===p;
  if(start)start.onclick=()=>{
    if(!current()||!start.isConnected||start.disabled||document.getElementById('fwHub'))return;
    start.disabled=true;
    if(typeof closeOverlay==='function')closeOverlay();
    return fiPlanDirekt();
  };
  const h = M.querySelector('#fiHeute');
  if(h&&start)h.classList.add('ghost');
  if(h)h.onclick=()=>current()&&h.isConnected&&setzen(!p.heute,false);
  const g = M.querySelector('#fiGestern'); if(g)g.onclick=()=>current()&&g.isConnected&&setzen(true,true);
}
window.fiPlanBlatt = fiPlanBlatt;

/* ---------- Verein: Übersicht, gegenzeichnen, ablehnen, abmelden ---------- */
const FI_ST_L = { spieler: 'wartet auf dich', verein: 'wartet auf Einweisung', aktiv: 'trainiert', beendet: 'beendet', abgelehnt: 'abgelehnt' };
function fiKursliste(e,L){
 const groups=[[],[],[],[]];
 const labels=['Unterschrift im Verein fehlt','Bestätigung des Fit-Inn fehlt','Status prüfen','Aktiv'];
 const wait=[],no=[];
 for(const x of e.liste){
  const name=fiE(x.name||'Ohne Namen');
  if(x.dabei===false){no.push(name);continue}
  if(x.dabei!==true||!Number.isInteger(x.rang)||x.rang<1){groups[2].push('<p>'+name+' · Platz offen</p>');continue}
  if(x.rang>e.plaetze){wait.push(name+' · Platz '+(x.rang-e.plaetze));continue}
  const entry=x.antrag&&L.find(z=>z.id===x.antrag);
  const index=entry&&entry.status===x.antrag_status?({spieler:0,verein:1,aktiv:3}[entry.status]??2):2;
  const time=x.verstanden===true?'Uhrzeit bestätigt':'Uhrzeit offen';
  const content='<b>'+name+'</b><small>'+time+'</small>'+
   (index===3&&e.status==='fix'&&!e.interesse&&Date.now()>=Date.parse(e.beginn)&&Date.now()<=Date.parse(e.beginn)+604800000?'<button type="button" data-kurspack="'+fiE(x.antrag)+'">Teilnahme bestätigen</button>':'');
  groups[index].push(entry&&index!==3?'<button type="button" data-fi-id="'+fiE(entry.id)+'">'+content+'<span>Antrag öffnen</span></button>':'<div>'+content+'</div>');
 }
 return '<section class="fi-kursliste">'+groups.map((rows,i)=>rows.length?'<h4>'+labels[i]+' · '+rows.length+'</h4>'+rows.join(''):'').join('')+
  (wait.length?'<h4>Warteliste</h4><p>'+wait.join('<br>')+'</p>':'')+
  (no.length?'<details><summary>Absagen · '+no.length+'</summary><p>'+no.join('<br>')+'</p></details>':'')+
  (!e.liste.length?'<p>Bisher hat niemand geantwortet.</p>':'')+'</section>';
}
function fiNachfrage(box,beginn,current){
 const button=box.querySelector('button'),status=box.querySelector('p'),cancel=box.querySelector('[data-abbruch]');
 let stand=null;
 const valid=()=>current()&&box.isConnected&&SVU?.role==='admin';
 function reset(){
  stand=null;cancel.hidden=true;button.textContent='Erinnerung prüfen';status.textContent='';
 }
 cancel.onclick=()=>{reset();button.focus()};
 button.onclick=async()=>{
  if(button.disabled||!valid())return;
  const sending=!!stand;
  button.disabled=true;cancel.hidden=true;
  status.textContent=sending?'Wird eingetragen …':'Offene Antworten werden geprüft …';
  try{
   const {data,error}=await fiSb().rpc('fitinn_nachfrage',{p_beginn:beginn,p_bestaetigung:stand});
   if(!valid())return;
   if(error||!Number.isInteger(data?.anzahl)||data.anzahl<0)throw error||Error('Bitte neu prüfen.');
   if(!data.anzahl||data.eingetragen===true){
    status.textContent=data.anzahl?'Erinnerung für '+data.anzahl+(data.anzahl===1?' Konto':' Konten')+' eingetragen.':'Keine weitere Erinnerung nötig.';
    button.hidden=true;stand=null;return;
   }
   if(sending||!data.stand||!data.text)throw Error('Bitte neu prüfen.');
   stand=data.stand;status.textContent=data.text;
   button.textContent='An '+data.anzahl+(data.anzahl===1?' Konto':' Konten')+' senden';cancel.hidden=false;
   // Kein versehentliches Bestätigen beim Doppeltippen auf die Vorschau.
   await new Promise(resolve=>setTimeout(resolve,900));
  }catch(e){
   if(!valid())return;
   reset();status.textContent=sending?'Versandstatus unklar oder Antworten geändert. Bitte neu prüfen.':e?.message||'Bitte später erneut prüfen.';
  }finally{if(valid())button.disabled=false}
 };
}
async function fiListe(){
  const owner=SVU?.id,job=FI.listenJob={};
  if(!owner||fiJugend())return;
  const current=()=>owner===SVU?.id&&!fiJugend()&&FI.listenJob===job;
  let r; try{ const { data, error } = await fiSb().rpc('fitinn_liste'); if(error) throw error; r = data; }catch(e){ return svModal(`<h2>Fit-Inn</h2><p class="note">${fiE((e && e.message) || 'Kein Zugriff')}</p>`); }
  if(!current())return;
  FI.l = r.liste || [];
  const L = FI.l, n = s => L.filter(x => x.status === s).length;
  let listen,listenFehler;
  try{const antwort=await fiSb().rpc('fitinn_terminlisten');listen=antwort.data;listenFehler=antwort.error;}catch(e){listenFehler=e;}
  if(!current())return;
  const belegung=listen?Object.entries(fiBenannt).map(([art,name])=>{
    const e=listen[art];if(!e)return '';
    const platz=e.liste.filter(x=>x.dabei&&x.rang<=e.plaetze),warte=e.liste.filter(x=>x.dabei&&x.rang>e.plaetze);
    const abgesagt=e.status==='abgesagt';
    const stand=abgesagt?'Termin abgesagt':e.interesse?platz.length+' interessiert':platz.length+' von '+e.plaetze+' Plätzen zugesagt';
    const namen=art==='athletik'&&e.liste.every(x=>x.antrag)?fiKursliste(e,L):e.liste.map(x=>'<p>'+fiE(x.name)+' · '+(art==='einweisung'&&x.slot?fiSlotText(x.slot):!x.dabei?(art==='einweisung'?'Einzeltermin gewählt':'Teilnahme abgesagt'):x.rang>e.plaetze?'Warteliste '+(x.rang-e.plaetze):x.verstanden===false?'Zugesagt, Uhrzeit nicht bestätigt':'Verbindlich zugesagt')+(x.freigabe===false?' · Gegenzeichnung offen':'')+'</p>').join('');
    const proSlot=art==='einweisung'&&!e.interesse&&!e.einzelzeit?'<p class="note small">'+['18','19','20'].map(k=>FI_SLOT[k]+': '+e.liste.filter(x=>x.slot===k).length).join(' · ')+' · selbst: '+e.liste.filter(x=>x.slot==='selbst').length+'</p>':'';
    const berlin=d=>new Date(d).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'});
    const frage=art==='athletik'&&SVU.role==='admin'&&!abgesagt&&new Date(e.beginn)>new Date()&&berlin(e.beginn)===berlin(Date.now())&&platz.length<e.plaetze?
      '<section class="fi-nachfrage"><h4>Offene Antworten</h4><small>Einmal nachfragen, wenn die erste Einladung noch offen ist. Push nur bei aktivierten Mitteilungen.</small><p role="status"></p><button class="btn" type="button">Erinnerung prüfen</button> <button data-abbruch type="button" class="btn ghost" hidden>Abbrechen</button></section>':'';
    return '<details class="fi-termin"><summary>'+name+' · '+fiE(fiZeitAnzeige(e))+'<br>'+stand+(!abgesagt&&warte.length?' · Warteliste '+warte.length:'')+'</summary>'+
      (abgesagt?'<p>Für diesen Termin gibt es keine gültigen Plätze.</p>':proSlot+namen||'<p>Bisher hat niemand geantwortet.</p>')+
      frage+(new Date(e.beginn)>new Date()&&e.status!=='abgesagt'?'<div class="btnrow">'+(e.status==='fix'||e.interesse?'':'<button class="btn ghost" type="button" data-fi-einheit="'+art+':fix">Termin bestätigen</button>')+'<button class="btn ghost" type="button" data-fi-einheit="'+art+':abgesagt">Termin absagen</button></div>':'')+'</details>';
  }).join(''):'';
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Gesundheitspartner</p><h2>Anmeldungen der Spieler</h2>
    <div class="fi-zahlen"><div><b>${n('spieler')}</b><span>warten auf euch</span></div><div><b>${n('verein')}</b><span>warten auf Einweisung</span></div><div><b>${n('aktiv')}</b><span>trainieren</span></div></div>
    ${r.mail_fitinn ? '' : `<p class="fi-warn">Die Mail-Adresse des Fit-Inn fehlt noch. Gegenzeichnen geht trotzdem, die Mails an das Fit-Inn gehen raus, sobald die Adresse eingetragen ist.</p>`}
    ${r.termin?fiTerminLeit(r.termin,L):''}
    ${listenFehler?'<p role="alert">Die Terminlisten konnten nicht geladen werden.</p>':belegung}
    <p class="note small">Eingeladen: ${+r.eingeladen || 0} Spielerkonten. Wer sich nicht anmeldet, bekommt bis zu drei Erinnerungen.</p>
    ${L.length ? `<ul class="fi-liste">${L.map(x => `<li><button type="button" data-fi-id="${fiE(x.id)}"><span class="fi-av" aria-hidden="true">${fiE((x.name || '?').trim()[0] || '?')}</span>
      <span class="fi-tx"><b>${fiE(x.name)}</b><small>${fiE((x.angaben && x.angaben.mannschaft) || '')} · ${fiE(FI_ST_L[x.status] || x.status)}${r.termin && x.gruppe ? ' · Gruppentermin' : ''}${x.pakete ? ' · ' + x.pakete + ' Zusatzpaket' + (x.pakete > 1 ? 'e' : '') : ''}${x.mail_fehler ? ' · Mail nicht raus' : ''}</small></span>
      <span class="fi-st fi-${fiE(x.status)}">${fiE(FI_ST_L[x.status] || x.status)}</span></button></li>`).join('')}</ul>` : '<p class="note">Noch keine Anmeldungen.</p>'}</div>`);
  M.querySelectorAll('[data-kurspack]').forEach(b=>b.onclick=()=>{
    if(!current()||!b.isConnected||b.hidden||b.disabled)return;
    const actions=document.createElement('fieldset');
    actions.className='fi-kurs-pack';
    actions.innerHTML='<legend></legend><button type="button">Pack vergeben</button><button type="button">Abbrechen</button>';
    actions.firstChild.textContent=b.parentElement.querySelector('b').textContent+' war dabei?';
    const [give,cancel]=actions.querySelectorAll('button');
    b.hidden=true;b.after(actions);cancel.focus();
    const back=()=>{actions.remove();b.hidden=false;b.focus()};
    cancel.onclick=back;
    give.onclick=async()=>{
      if(!current()||!actions.isConnected||give.disabled)return;
      give.disabled=cancel.disabled=true;give.textContent='Wird geprüft …';let deadline;
      try{
        const r=await Promise.race([fiSb().rpc('fitinn_kurs_pack',{p_antrag:b.dataset.kurspack,p_beginn:listen.athletik.beginn}),new Promise((_,reject)=>{deadline=setTimeout(reject,9000)})]);
        if(r.error||typeof r.data!=='boolean')throw r.error;
        if(!current()||!actions.isConnected)return;
        b.textContent=r.data?'Pack vergeben':'Bereits vergeben';b.disabled=true;back();
      }catch{
        if(!current()||!actions.isConnected)return;
        give.disabled=cancel.disabled=false;give.textContent='Erneut versuchen';
        actions.firstChild.textContent='Bestätigung offen. Bitte Termin und Teilnahme prüfen.';
      }finally{clearTimeout(deadline)}
    };
  });
  M.querySelectorAll('[data-fi-id]').forEach(b => b.onclick = () => current()&&b.isConnected&&fiGegen(b.dataset.fiId));
  const nachfrage=M.querySelector('.fi-nachfrage');
  if(nachfrage)fiNachfrage(nachfrage,listen.athletik.beginn,current);
  M.querySelectorAll('[data-fi-einheit]').forEach(b=>b.onclick=async()=>{
    const [art,status]=b.dataset.fiEinheit.split(':');
    if(!b.dataset.sicher){b.dataset.sicher='1';b.textContent='Bestätigen und die gemeldeten Spieler benachrichtigen';return;}
    b.disabled=true;
    try{const {error}=await fiSb().rpc('fitinn_einheit_status',{p_art:art,p_status:status});if(error)throw error;await fiListe();}
    catch(e){b.disabled=false;b.textContent=e.message||'Erneut versuchen';}
  });
  M.querySelectorAll('[data-fi-tm]').forEach(b => b.onclick = async () => { if(!b.dataset.sicher){ b.dataset.sicher = '1'; b.textContent = b.dataset.fiTm === 'fix' ? 'Wirklich? Alle gemeldeten Spieler bekommen Bescheid' : 'Wirklich absagen? Alle gemeldeten Spieler bekommen Bescheid'; return; }
    b.disabled = true; try{ const { data, error } = await fiSb().rpc('fitinn_termin_setzen', { p_status: b.dataset.fiTm }); if(error) throw error; FI.am = 0; await fiListe(); fiKarten(true);
      const h = document.getElementById('fiTmMsg'); if(h) h.textContent = (data && data.benachrichtigt != null) ? data.benachrichtigt + ' Spieler benachrichtigt.' : ''; }
    catch(e){ b.disabled = false; b.textContent = (e && e.message) || 'Hat nicht geklappt'; } });
}
function fiTerminLeit(tm, L){
  const da = L.filter(x => x.gruppe && ['spieler', 'verein', 'aktiv'].includes(x.status));
  return `<div class="fi-termin"><b>${fiE(tm.titel || 'Gruppentermin')}</b><span>${fiE(tm.kurz || '')}</span>
    <span class="fi-hl">${da.length} ${da.length === 1 ? 'Spieler gemeldet' : 'Spieler gemeldet'}${tm.status === 'fix' ? ', Termin steht' : tm.status === 'abgesagt' ? ', abgesagt' : ''}</span>
    ${da.length ? `<small>${fiE(da.map(x => x.name).join(', '))}</small>` : ''}
    ${tm.status !== 'abgesagt' ? `<div class="btnrow">${tm.status !== 'fix' ? `<button type="button" class="btn" data-fi-tm="fix">Termin steht, Spieler benachrichtigen</button>` : ''}<button type="button" class="btn ghost" data-fi-tm="abgesagt">Termin absagen</button></div>` : ''}
    <small id="fiTmMsg" role="status"></small></div>`;
}
let fiAnfrage=null;
async function fiGegen(id,meld){
  if(!fiAnfrage||fiAnfrage.id!==id){
    const anfrage={id};
    anfrage.laden=fiGegenLaden(id,meld).finally(()=>{if(fiAnfrage===anfrage)fiAnfrage=null;});
    fiAnfrage=anfrage;
  }
  const ok=await fiAnfrage.laden;
  if(ok!==false&&meld)void fiSb().rpc('meldungen_gelesen',{p_ids:[meld]}).then(()=>{},()=>{});
  return ok;
}
async function fiGegenLaden(id,meld){
  const owner=SVU?.id;
  if(!owner||fiJugend())return false;
  const M0=fiDialog('<div class="fi-blatt"><h2>Fit-Inn</h2><p data-fi-laden role="status">Teilnahme wird geöffnet …</p></div>');
  const status=M0.querySelector('[data-fi-laden]'), abbruch=new AbortController(), uhr=setTimeout(()=>abbruch.abort(),10000);
  let x;
  try{
    if(!navigator.onLine)throw new Error('offline');
    const {data,error}=await fiSb().rpc('fitinn_teilnahme',{p_id:id}).abortSignal(abbruch.signal);
    if(error)throw error;
    if(!data?.id)throw new Error('unbekannt');
    x=data;
  }catch(e){
    if(owner!==SVU?.id||fiJugend()||!status.isConnected)return false;
    const text=e?.code==='42501'?'Du hast keine Berechtigung für diese Teilnahme.':
      e?.message==='Diese Anmeldung gibt es nicht.'?'Diese Teilnahme ist nicht mehr verfügbar.':
      !navigator.onLine?'Du bist offline. Stelle eine Verbindung her und versuche es erneut.':'Die Teilnahme konnte nicht geladen werden. Prüfe deine Verbindung.';
    const box=svModal('<h2>Fit-Inn</h2><p role="alert">'+fiE(text)+'</p><button class="btn" type="button" data-fi-neu>Erneut versuchen</button>');
    box.querySelector('[data-fi-neu]').onclick=()=>fiGegen(id,meld);return false;
  }finally{clearTimeout(uhr);}
  if(owner!==SVU?.id||fiJugend()||!status.isConnected||M0.closest('#overlay')&&!M0.closest('#overlay').classList.contains('open'))return false;
  const a = x.angaben || {}, offen = x.status === 'spieler', laeuft = ['verein', 'aktiv'].includes(x.status);
  const M = fiDialog(`<div class="fi-blatt"><p class="fi-auge">Fit-Inn · Teilnahmevereinbarung</p><h2>${fiE(x.name)}</h2>
    ${offen ? '<div class="btnrow"><button type="button" class="btn ghost" id="fiAb">Antrag ablehnen</button></div>' : x.status==='abgelehnt' ? '<button type="button" class="btn ghost" id="fiAb">Nachricht und Versand ansehen</button>' : ''}
    ${fiTerminstandLeitung(x)}
    <dl class="fi-dl"><div><dt>Mannschaft</dt><dd>${fiE(a.mannschaft || '')}</dd></div><div><dt>Geboren</dt><dd>${fiTag(a.geburtsdatum)}</dd></div>
      <div><dt>Anschrift</dt><dd>${fiE([a.strasse, a.plz_ort].filter(Boolean).join(', '))}</dd></div><div><dt>Kontakt</dt><dd>${fiE([a.mobil, a.email].filter(Boolean).join(' · '))}</dd></div>
      <div><dt>Spieler</dt><dd>unterschrieben am ${fiTag(x.spieler_am)}</dd></div><div><dt>Verein</dt><dd>${x.verein_am ? fiE(x.verein_name || '') + ', ' + fiTag(x.verein_am) : 'offen'}</dd></div>
      <div><dt>Fit-Inn</dt><dd>${x.fitinn_am ? fiE(x.fitinn_name || '') + ', ' + fiTag(x.fitinn_am) : 'offen'}</dd></div>
      ${!x.terminwahl?.einweisung ? '<div><dt>Erster Termin</dt><dd>'+(x.gruppe?'Gruppentermin':'Individuelle Einweisung')+'</dd></div>':''}
      ${x.einweisung_am ? '<div><dt>Einweisung erfolgt</dt><dd>'+fiTag(x.einweisung_am)+'</dd></div>':''}
      <div><dt>Zusatzpakete</dt><dd>${fiE((x.pakete || []).filter(p => p.status === 'gebucht').map(p => p.titel).join(', ') || 'keine')}</dd></div></dl>
    <div class="fi-sigs"><figure><img alt="Unterschrift Spieler" src="${fiE(x.spieler_sig || '')}"><figcaption>Spieler</figcaption></figure>${x.verein_sig ? `<figure><img alt="Unterschrift Verein" src="${fiE(x.verein_sig)}"><figcaption>Verein</figcaption></figure>` : ''}</div>
    <details class="fi-doc"><summary>Text der Vereinbarung (Fassung ${fiE(x.fassung)})</summary><div id="fiText2" class="fi-text"></div></details>
    ${offen ? `<div class="fi-form">${x.zugangsproblem
      ? `<h3>Vereinszugang prüfen</h3><p role="status">${fiE(x.zugangsproblem)}</p>`
      : `<h3>Für die Fußballabteilung gegenzeichnen</h3><p>Der Vereinszugang ist freigegeben. ${x.kader_pausiert ? 'Im Kader ist eine Spielpause eingetragen. Kläre vor der Unterschrift mit dem Trainer, ob die Teilnahme passt.' : 'Wenn du Rücksprache halten möchtest, lass den Antrag offen.'}</p><p class="note small">Du unterschreibst als ${fiE(x.ich || '')} (benannte Person nach § 2 Abs. 3 der Kooperationsvereinbarung).</p>
      <label>Ort<input id="fiOrt2" maxlength="80" value="Mörlenbach"></label>${fiFeldHtml('fiC2')}
      <div class="btnrow"><button type="button" class="btn ghost" id="fiWeg2">Löschen</button><button type="button" class="btn" id="fiGo" disabled>Gegenzeichnen</button></div>`}
      <p class="fi-msg" id="fiMsg2" role="alert"></p>
      </div>` : ''}
    ${laeuft ? `<details class="fi-nein"><summary>Zum Monatsende abmelden</summary><label>Grund (bleibt intern)<input id="fiGrund2" maxlength="300"></label><div class="btnrow"><button type="button" class="btn ghost" id="fiEnde">Abmelden</button></div><p class="note small">${x.status === 'aktiv' ? 'Das Fit-Inn bekommt eine Mail.' : ''}</p></details>` : ''}
    <div class="btnrow"><button type="button" class="btn ghost" id="fiZurL">Zur Übersicht</button></div></div>`);
  const view=M.querySelector('.fi-blatt');
  const current=()=>view.isConnected&&owner===SVU?.id&&!fiJugend();
  fiText(M.querySelector('#fiText2'), x.text);
  M.querySelector('#fiZurL').onclick = () => fiListe();
  if(offen && !x.zugangsproblem){
    let F; const pr = () => { M.querySelector('#fiGo').disabled = !F || F.leer; };
    F = fiFeld(M.querySelector('#fiC2'), pr); M.querySelector('#fiWeg2').onclick = () => F.weg();
    M.querySelector('#fiGo').onclick = async () => { if(!current())return; const b = M.querySelector('#fiGo'); b.disabled = true; b.textContent = 'Wird gespeichert …';
      try{ const { data, error } = await fiSb().rpc('fitinn_gegenzeichnen', { p_id: id, p: { unterschrift: F.png(), ort: (M.querySelector('#fiOrt2').value || '').trim() } }); if(error) throw error;
        if(!current())return;
        if(data?.schon){ await fiGegen(id); return; }
        FI.am = 0; fiDialog(`<div class="fi-blatt fi-danke"><h2>Gegengezeichnet</h2><p>${data && data.mail_fitinn === false ? 'Die Anmeldung geht an das Fit-Inn, sobald dessen Mail-Adresse eingetragen ist.' : 'Der Verein hat die Anmeldung bestätigt. Ob die Anmeldedaten verschickt wurden, sieht der Spieler in der App.'} ${fiE(x.name)} bekommt Bescheid.</p>
          <div class="btnrow"><button type="button" class="btn ghost" id="fiWeiter">Zur Übersicht</button></div></div>`);
        document.getElementById('fiWeiter').onclick = () => fiListe(); fiKarten(true);
      }catch(e){
        if(!current())return;
        if(e?.code === 'P0251'){ await fiGegen(id); return; }
        M.querySelector('#fiMsg2').textContent = e?.message || 'Das hat nicht geklappt.'; b.textContent = 'Gegenzeichnen'; pr();
      } };
  }
  const absage=M.querySelector('#fiAb');
  if(absage)absage.onclick=()=>fiAbsageOeffnen(x);
  const en = M.querySelector('#fiEnde'); if(en) en.onclick = async () => { en.disabled = true;
    try{ const { error } = await fiSb().rpc('fitinn_beenden', { p_id: id, p_grund: (M.querySelector('#fiGrund2').value || '').trim() }); if(error) throw error; fiListe(); }catch(e){ en.disabled = false; en.textContent = (e && e.message) || 'Hat nicht geklappt'; } };
}

/* ---------- Adressen und Mitteilungen ---------- */
if(!window.SVBC?.fitinnDirekt){
  let zuletzt='',offenSeit=0;
  async function fiAbend(){
    const owner=SVU?.id;
    if(!owner)return;
    const m=svModal('<h2>Fit-Inn heute</h2><p data-abend-liste role="status">Lädt …</p>');
    const l=m.querySelector('[data-abend-liste]');
    const tag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
    const heute=tag();
    let beendet=false;
    const schliessen=()=>{
      beendet=true;l.textContent='Bitte erneut öffnen.';
      clearInterval(timer);document.removeEventListener('visibilitychange',schliessen);
    };
    const timer=setInterval(()=>{if(!l.isConnected||owner!==SVU?.id||heute!==tag())schliessen()},500);
    document.addEventListener('visibilitychange',schliessen);
    try{
      const {data}=await fiSb().rpc('fw_abend_heute');
      if(beendet||SVU?.id!==owner||!l.isConnected)return;
      l.textContent=data?.tag===tag()?(data.namen.join(' · ')||'Heute hat noch niemand einen Abschluss geteilt.'):'Übersicht nicht verfügbar.';
    }catch{if(!beendet)l.textContent='Übersicht nicht verfügbar.'}
  }
  function fiAusAdresse(h){
    const treff=/^#?fitinn-treff(?:=([a-f0-9-]{36}))?$/i.exec(h);
    if(treff){setTimeout(()=>void fwTreffpunkt(treff[1]),0);return true}
    if(/^#?fitinn-abend$/i.test(h)){void fiAbend();return true}
    if(/^#?fitinn-plan$/i.test(h)){void fiPlanDirekt();return true}
    if(/^#?fitinn-kurs$/i.test(h)){void fiAnmelden(false,true);return true}
    const m=/^#?fitinn(?:=([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}))?$/i.exec(String(h||''));if(!m)return false;
    const ziel=m[1]||'eigen';if(ziel===zuletzt&&Date.now()-offenSeit<500)return true;
    zuletzt=ziel;offenSeit=Date.now();if(m[1])void fiGegen(m[1]);else void fiAnmelden();return true;
  }
  if(typeof svZiel==='function'){
    const weiter=svZiel;
    let letzteWahl;
    svZiel=async function(){
      const wahl=letzteWahl={};
      UPD.pushLaedt=(UPD.pushLaedt||0)+1;
      if(typeof I1!=='undefined')I1.pushRevision=(I1.pushRevision||0)+1;
      // Eine bewusst geöffnete Nachricht hat Vorrang vor dem optionalen Einstieg.
      if(typeof pushDialog!=='undefined'&&pushDialog?.el?.open)pushDialog.el.close();
      if(typeof FR!=='undefined'&&!/^#?frage=/.test(String(arguments[0])))FR.ziel=null;
      const clear=typeof svzTicket==='function'?svzTicket(arguments[0]):null;
      if(clear&&typeof SVZ!=='undefined')wahl.verwerfen=SVZ.ticket?.verwerfen;
      try{
        const result=await oeffnen.call(this,wahl,...arguments);
        if(result!==false)clear?.();
        return result;
      }finally{UPD.pushLaedt--;}
    };
    async function oeffnen(wahl,h,...args){
      // Ein späteres Ergebnis darf weder eine neue Auswahl noch das andere Konto überdecken.
      const konto=typeof SVU!=='undefined'&&SVU?.id;
      const vorher=typeof SVZ!=='undefined'&&SVZ.wahl;
      const aktuell=()=>wahl===letzteWahl&&!window.__svbcOut&&
        (typeof SVZ==='undefined'||vorher===SVZ.wahl)&&
        (!konto||(konto===SVU?.id&&(!window.__SVBC_USER?.id||konto===window.__SVBC_USER.id)));
      if(fiAusAdresse(h))return true;
      const m=/^#?meldung=(\d{1,20})$/.exec(String(h||''));
      if(m&&window.SVBC.fitMeldungsziel){
        try{
          const id=await window.SVBC.fitMeldungsziel(m[1],true);
          if(!aktuell()){wahl.verwerfen?.();return false;}
          if(id?.startsWith('#fitinn-treff')&&typeof fwTreffpunkt==='function'){
            await fwTreffpunkt(id.split('=')[1],m[1]);
            return true;
          }
          if(id){await fiGegen(id,m[1]);return true;}
        }catch(e){
          if(!aktuell()){wahl.verwerfen?.();return false;}
          const box=svModal('<h2>Mitteilung</h2><p role="alert">'+(e?.message==='meldung-fehlt'?'Diese Mitteilung ist für dein Konto nicht verfügbar.':'Die Mitteilung konnte nicht geladen werden. Prüfe deine Verbindung.')+'</p><button class="btn" type="button" data-fi-neu>Erneut versuchen</button>');
          box.querySelector('[data-fi-neu]').onclick=()=>svZiel(h);return true;
        }
      }
      return weiter.call(this,h,...args);
    }
  }
  window.addEventListener('hashchange',e=>{const h=new URL(e.newURL).hash;if(fiAusAdresse(h))history.replaceState(history.state,'',location.pathname+location.search);});
  navigator.serviceWorker?.addEventListener('message',e=>{const ziel=e.data?.svbcZiel;if(typeof ziel==='string'&&fiAusAdresse(ziel.replace(/^.*#/,'')))void svzMerkzettel();});
  if(/^#fitinn/.test(location.hash))fiAusAdresse(location.hash);
}
if(typeof svzInhalt === 'function'){ const _zi151 = svzInhalt; svzInhalt = async function(m){ const x = await _zi151.apply(this, arguments);
  try{ const d = (m && m.data) || {}; if(d.typ === 'fitinn'){ const ziel = d.schritt === 'treff' ? 'treff'+(/^[a-f0-9-]{36}$/i.test(d.runde)?'='+d.runde:'') : d.schritt === 'kurs' ? 'kurs' : d.schritt === 'plan' ? 'plan' : d.schritt === 'verein' || d.schritt === 'fertig' ? d.teilnahme : '';
    x.knopf = `<button class="btn" type="button" data-fim="${fiE(ziel || '')}">${d.schritt === 'treff' ? 'Social Pump öffnen' : d.schritt === 'kurs' ? 'Zum Athletiktraining' : d.schritt === 'plan' ? 'Trainingsplan öffnen' : d.schritt === 'verein' ? 'Gegenzeichnen' : d.schritt === 'einladung' ? 'Jetzt anmelden' : d.schritt === 'spieler_info' ? 'Meine Termine' : 'Ansehen'}</button>`; } }catch(e){} return x; }; }
if(typeof svMeldungZeigen === 'function'){ const _mz151 = svMeldungZeigen; svMeldungZeigen = async function(){ const r = await _mz151.apply(this, arguments);
  try{ document.querySelectorAll('#modal [data-fim]').forEach(b => b.onclick = () => { const i = b.dataset.fim; closeOverlay(); setTimeout(() => i?.startsWith('treff') ? fwTreffpunkt(i.split('=')[1]) : i==='kurs' ? fiAnmelden(false,true) : i==='plan' ? fiPlanDirekt() : i ? fiGegen(i) : fiAnmelden(), 80); }); }catch(e){} return r; }; }

SVB.fitDetail=fiGegen;const style=document.createElement('style');style.textContent="/* Beta 0.99.223 · Fit-Inn (svm151.js) */\n.fi-karte .fi-kopf{display:flex;flex-direction:column;gap:2px;margin-bottom:6px}\n.fi-karte h3{margin:0;font-size:18px;line-height:1.2}\n.fi-karte p{margin:4px 0 8px;line-height:1.45}\n.fi-tag{display:inline-block;align-self:flex-start;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#e8741f}\n.fi-kontakt{font-weight:600;user-select:all;-webkit-user-select:all}\n.fi-weg{list-style:none;display:flex;gap:6px;margin:6px 0 10px;padding:0;counter-reset:fw}\n.fi-weg li{flex:1;text-align:center;font-size:12px;font-weight:600;padding:6px 4px;border-radius:8px;background:rgba(127,140,180,.14);color:inherit;opacity:.7}\n.fi-weg li.ok{background:rgba(31,138,76,.18);opacity:1}\n.fi-weg li.ok::before{content:'✓ '}\n.fi-blatt{display:flex;flex-direction:column;gap:10px;max-width:640px}\n.fi-blatt h2{margin:0}\n.fi-auge{margin:0;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e8741f}\n.fi-so{margin:0;padding-left:1.3em;display:grid;gap:2px}\n.fi-doc{border:1px solid rgba(127,140,180,.3);border-radius:10px;padding:8px 12px}\n.fi-doc summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}\n.fi-text{max-height:46vh;overflow:auto;padding:4px 2px 8px;font-size:14px;line-height:1.5}\n.fi-block{margin-top:12px}\n.fi-block h4{margin:0 0 4px;font-size:14px;text-transform:uppercase;letter-spacing:.03em}\n.fi-block h4 b{color:#e8741f}\n.fi-abs{display:grid;grid-template-columns:2.2em 1fr;gap:4px;margin:0 0 6px}\n.fi-abs>div{min-width:0}\n.fi-abs p{margin:0}\n.fi-abs ul{margin:2px 0 0;padding-left:1.2em}\n.fi-n{opacity:.65;font-variant-numeric:tabular-nums}\n.fi-form{display:grid;gap:10px}\n.fi-form h3{margin:6px 0 0}\n.fi-form label{display:grid;gap:4px;font-weight:600;font-size:14px}\n.fi-form input:not([type=checkbox]){width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:10px;border:1px solid rgba(127,140,180,.45);background:transparent;color:inherit;box-sizing:border-box}\n.fi-zwei{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.fi-hak{display:flex !important;grid-template-columns:none;gap:10px;align-items:flex-start;font-weight:500 !important;cursor:pointer}\n.fi-hak input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:#e8741f}\n.fi-feld{position:relative;background:#fff;border-radius:12px;touch-action:none;height:180px;border:1px solid rgba(127,140,180,.45)} /* design-ausnahme: Unterschriftsfeld */\n.fi-feld canvas{width:100%;height:100%;display:block;border-radius:12px}\n.fi-feld i{position:absolute;left:16px;right:16px;bottom:42px;border-bottom:1.5px solid #9aa6c4;pointer-events:none}\n.fi-feld em{position:absolute;left:16px;bottom:14px;font-style:normal;font-size:13px;color:#5d6889;pointer-events:none}\n.fi-msg{margin:0;min-height:1.3em;color:#d9483b;font-weight:600}\n.fi-warn{margin:0;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.14);font-size:14px}\n.fi-dl{margin:0;display:grid;gap:6px}\n.fi-dl div{display:grid;grid-template-columns:minmax(90px,30%) 1fr;gap:8px}\n.fi-dl dt{opacity:.7;font-size:14px}\n.fi-dl dd{margin:0;overflow-wrap:anywhere}\n.fi-sigs{display:flex;gap:10px;flex-wrap:wrap}\n.fi-sigs figure{margin:0;background:#fff;border-radius:10px;padding:6px;border:1px solid rgba(127,140,180,.3)} /* design-ausnahme: Unterschriftsfeld */\n.fi-sigs img{display:block;max-width:220px;max-height:80px}\n.fi-sigs figcaption{font-size:12px;color:#5d6889;text-align:center}\n.fi-nein summary{cursor:pointer;font-size:14px;opacity:.8;min-height:32px;display:flex;align-items:center}\n.fi-nein{display:grid;gap:8px}\n.fi-zahlen{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.fi-zahlen div{border-radius:10px;padding:10px;background:rgba(127,140,180,.12);display:grid;gap:2px}\n.fi-zahlen b{font-size:22px;font-variant-numeric:tabular-nums}\n.fi-zahlen span{font-size:12px;opacity:.75}\n.fi-liste{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.fi-liste button{width:100%;display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;border:1px solid rgba(127,140,180,.3);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:52px}\n.fi-av{width:32px;height:32px;border-radius:16px;display:grid;place-items:center;background:rgba(232,116,31,.2);font-weight:700;flex:none}\n.fi-tx{flex:1;min-width:0;display:grid}\n.fi-tx small{opacity:.7}\n.fi-st{font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;background:rgba(127,140,180,.18);white-space:nowrap}\n.fi-st.fi-spieler{background:rgba(232,116,31,.22)}\n.fi-st.fi-aktiv{background:rgba(31,138,76,.22)}\n.fi-danke h2{color:#1f8a4c}\n@media (max-width:520px){.fi-zwei{grid-template-columns:1fr}}\n/* 0.99.228 · Anmeldung in Schritten, Kontakt zum Fit-Inn, Zusatzpakete, Gruppentermin */\n.fi-hl{font-weight:600;color:#e8741f}\n.fi-pfad{list-style:none;margin:0;padding:0;display:flex;gap:6px;overflow-x:auto}\n.fi-pfad li{flex:1 0 auto;font-size:12px;font-weight:600;padding:6px 10px;border-radius:99px;background:rgba(127,140,180,.14);opacity:.65;white-space:nowrap}\n.fi-pfad li.an{background:#e8741f;color:#fff;opacity:1}\n.fi-pfad li.ok{background:rgba(31,138,76,.2);opacity:1}\n.fi-pfad li.ok::before{content:'✓ '}\n.fi-schritt{display:flex;flex-direction:column;gap:10px}\n.fi-schritt[hidden],.fi-blatt [hidden]{display:none !important}\n.fi-schritt h3{margin:4px 0 0}\n.fi-leist{list-style:none;margin:0;padding:0;display:grid;gap:8px}\n.fi-leist li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:rgba(31,138,76,.1);font-weight:600}\n.fi-leist li::before{content:'✓';color:#1f8a4c;font-weight:800}\n.fi-zahlt{margin:0;font-weight:600}\n.fi-mit{margin:0;display:grid;gap:2px;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.12);border-left:4px solid #e8741f}\n.fi-mit b{font-size:13px;text-transform:uppercase;letter-spacing:.06em}\n.fi-ablauf{display:grid;gap:4px;font-size:14px}\n.fi-ablauf ol{margin:0;padding-left:1.3em;display:grid;gap:2px}\n.fi-pks{display:grid;gap:8px}\n.fi-pk,.fi-wahl{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:12px;border:1.5px solid rgba(127,140,180,.35);cursor:pointer;min-height:48px}\n.fi-pk input,.fi-wahl input{width:22px;height:22px;flex:none;margin:1px 0 0;accent-color:#e8741f}\n.fi-pk span,.fi-wahl span{display:grid;gap:2px;min-width:0}\n.fi-pk em{font-style:normal;font-weight:700;color:#e8741f}\n.fi-pk small,.fi-wahl small{opacity:.75;font-size:13px}\n.fi-pk:has(input:checked),.fi-wahl:has(input:checked){border-color:#e8741f;background:rgba(232,116,31,.08)}\n.fi-bank{display:grid;gap:8px;padding:12px;border-radius:12px;background:rgba(127,140,180,.1)}\n.fi-bank h4{margin:0;font-size:15px}\n.fi-bank label{display:grid;gap:4px;font-weight:600;font-size:14px}\n.fi-bank input:not([type=checkbox]){width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:10px;border:1px solid rgba(127,140,180,.45);background:transparent;color:inherit;box-sizing:border-box}\n.fi-termin{display:grid;gap:4px;padding:12px;border-radius:12px;background:rgba(20,27,71,.08);border-left:4px solid #141b47}\n.fi-termin span{font-weight:600}\n.fi-termin small{opacity:.8;font-size:13px}\n.fi-termin.leise{border-left-color:rgba(127,140,180,.5)}\n.fi-wahlzeile{display:grid;gap:2px;font-size:14px}\n.fi-nav{justify-content:space-between}\n.fi-nav #fiWeiter{margin-left:auto}\n.fi-kbox{display:grid;gap:8px;padding:12px;border-radius:12px;border:1.5px solid #e8741f}\n.fi-kwege{display:flex;flex-wrap:wrap;gap:8px}\n.fi-kwege .btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-height:44px}\n.fi-vorlage summary{cursor:pointer;font-size:14px;min-height:32px;display:flex;align-items:center}\n.fi-vorlage pre{white-space:pre-wrap;font:inherit;font-size:13px;background:rgba(127,140,180,.1);padding:10px;border-radius:8px;margin:6px 0;user-select:text}\n.fi-pkbox{display:grid;gap:6px}\n.fi-pkz{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(127,140,180,.25)}\n.fi-pkz>span:first-child{flex:1;display:grid;min-width:120px}\n.fi-pkz small{opacity:.75}\n/* 0.99.237: Zusagen vor der Unterschrift, Erklärung zum Aufklappen */\n.fi-zus{display:grid;gap:12px}\n.fi-zu{display:grid;gap:4px;padding:12px;border-radius:12px;border:1.5px solid rgba(127,140,180,.35)}\n.fi-zu:has(input:checked){border-color:#1f8a4c;background:rgba(31,138,76,.12)}\n.fi-zu .fi-hak input{accent-color:#1f8a4c}\n.fi-zuk{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.fi-zuk b{font-size:13px;text-transform:uppercase;letter-spacing:.06em}\n.fi-zust{font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:rgba(232,116,31,.16);color:#e8741f;white-space:nowrap}\n.fi-zust::before{content:'Pflicht'}\n.fi-zu:has(input:checked) .fi-zust{background:#1f8a4c;color:#fff}\n.fi-zu:has(input:checked) .fi-zust::before{content:'Bestätigt'}\n.fi-zu .fi-hak{min-height:44px}\n.fi-info summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:14px;font-weight:600;color:#e8741f}\n.fi-info summary::-webkit-details-marker{display:none}\n.fi-info summary:focus-visible{outline:2px solid #e8741f;outline-offset:2px;border-radius:8px}\n.fi-i{width:22px;height:22px;flex:none;border-radius:50%;border:1.5px solid currentColor;display:inline-grid;place-items:center;font-size:13px;font-weight:700;font-style:normal;line-height:1}\n.fi-infot{display:grid;gap:8px;padding:2px 0 4px 30px;font-size:14px;line-height:1.45}\n.fi-infot p{margin:0}\n.fi-zusst ul{margin:8px 0 4px;padding-left:18px;display:grid;gap:8px;font-size:14px}\n.fi-zusst small{display:block;opacity:.7}\n\n[data-fi-wahl] button,.fi-blatt details.fi-termin summary,.fi-blatt [data-fi-einheit]{min-height:44px}\n\n.fi-absage textarea{box-sizing:border-box;width:100%;min-height:12rem;padding:.75rem;font:inherit;line-height:1.5;resize:vertical}\n.fi-absage button,.fi-absage summary{min-height:44px}\n.fi-absage summary{cursor:pointer;line-height:1.5;padding:.65rem 0}\n.fi-absage details{margin:1rem 0;overflow-wrap:anywhere}\n.fi-absage [role=alert]:empty{display:none}\n.fi-absage .fi-brieftext{white-space:pre-line;overflow-wrap:anywhere;line-height:1.55}\n.fi-absage-inhalt{display:flex;flex-direction:column;gap:10px;min-width:0}\n@media (max-width:760px),(max-height:520px) and (pointer:coarse){\n  #overlay:has(.fi-absage),#gate.fit-direkt:has(.fi-absage-aktionen){\n    top:var(--fi-oben,0px);bottom:auto;height:var(--fi-sichtbar,100dvh);box-sizing:border-box;\n    padding: max(8px,env(safe-area-inset-top)) 10px max(52px,calc(env(safe-area-inset-bottom) + 10px))!important;\n    overflow:hidden\n  }\n  #gate.fit-direkt:has(.fi-absage-aktionen) .g-side{display:flex;padding:0;min-height:0;overflow:hidden}\n  #gcard:has(.fi-absage-aktionen){display:flex;flex-direction:column;max-height:100%;margin:0 auto}\n  #gate.fit-direkt .fi-inhalt:has(.fi-absage-aktionen){display:flex;flex-direction:column;min-height:0;margin-top:8px}\n  #overlay .modal:has(.fi-absage){box-sizing:border-box;max-height:100%;overflow:auto;overscroll-behavior:contain}\n  #overlay .modal:has(.fi-absage-aktionen){display:flex;flex-direction:column;overflow:hidden}\n  .fi-form.fi-absage,.fi-absage-inhalt{min-height:0}\n  .fi-absage-inhalt{overflow:auto;overscroll-behavior:contain;padding-right:3px;scroll-padding-block:12px}\n  .fi-absage-inhalt>*{flex-shrink:0}\n  .fi-absage-aktionen{flex:none;display:flex;flex-wrap:wrap;gap:6px;margin:0}\n  .fi-absage-aktionen button{flex:1 1 9rem;min-height:46px;white-space:normal}\n  .fi-absage [role=alert]{margin:0;max-height:4.5em;overflow:auto}\n}\n/* 0.99.295: Mitteilungen als Pflicht, Stundenslots, Kurs bestätigen */\n.fi-push{border:2px solid #e8741f;border-radius:14px;padding:14px 16px;margin:12px 0;background:rgba(232,116,31,.08)}\n.fi-push b{display:block;font-size:1.05em;margin-bottom:4px}\n.fi-push p{margin:6px 0}\n.fi-slots{flex-wrap:wrap}\n.fi-slots .btn{flex:1 1 40%;min-width:0}\n.fi-termin.fi-achtung{border-color:#e8741f;box-shadow:0 0 0 2px rgba(232,116,31,.35)}\n\n.fi-plzort{display:grid;grid-template-columns:7.5em 1fr;gap:10px}\n.fi-plzort label{min-width:0}\n.fi-plzort input{min-width:0;width:100%;box-sizing:border-box}\n\n/* 0.99.328: Kurs. „Ich bin dabei“ ist immer der Hauptknopf. Die Absage bleibt leise, gewählt nur mit Rahmen und Haken. */\n.fi-termin .btn.fi-an::before{content:\"\";display:inline-block;width:.42em;height:.78em;margin:0 .55em .12em 0;border:solid currentColor;border-width:0 .16em .16em 0;transform:rotate(45deg)}\n.fi-termin .btn.fi-nein.fi-an{box-shadow:inset 0 0 0 2px currentColor;font-weight:700}\n\n/* Trainingsplan (0.99.333) */\n.fi-plan-t{display:flex;flex-direction:column;gap:2px}.fi-plan-t span{opacity:.8;font-size:14px}\n.fi-planb .fi-zahl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}\n.fi-planb .fi-zahl div{border:1px solid var(--line,rgba(127,127,127,.3));border-radius:12px;padding:10px 6px;text-align:center}\n.fi-planb .fi-zahl b{display:block;font-size:26px;line-height:1.1}.fi-planb .fi-zahl span{font-size:12px;opacity:.75}\n.fi-pa{margin-top:16px}.fi-pa h3{margin:0 0 4px;font-size:16px}.fi-pa p{margin:0 0 6px;line-height:1.45}\n.fi-pa ul{margin:0;padding-left:20px;line-height:1.6}\n.fi-paare{list-style:none;margin:8px 0 0;padding:0;counter-reset:fp;display:flex;flex-direction:column;gap:8px}\n.fi-paare li{counter-increment:fp;border:1px solid var(--line,rgba(127,127,127,.3));border-radius:12px;padding:10px 12px 10px 40px;position:relative;display:flex;flex-direction:column;gap:2px}\n.fi-paare li::before{content:counter(fp);position:absolute;left:12px;top:10px;font-weight:700;color:#e8741f}\n.fi-paare span{font-weight:600}.fi-paare i{font-style:normal;font-size:12px;opacity:.7}\n\n.fi-onb{--fi-ton:#c5dfbc;--fi-tusch:#14382b;--fi-feld:rgba(132,161,146,.15);width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere}\n\n.fi-onb .fi-studio{padding:42px 38% 18px 16px;border-radius:20px;background:linear-gradient(90deg,#0b1417db,transparent 90%),url('./fitness/studio.webp') 66% center/cover}\n.fi-onb .fi-studio :is(h2,.fi-auge){color:#fff;text-align:left;margin:0;text-transform:none;letter-spacing:normal}\n.fi-onb .fi-studio h2{font:650 clamp(22px,6.6vw,32px)/1.1 InterV,system-ui;letter-spacing:-.04em;margin-top:6px}\n.fi-onb .fi-pfad,.fi-onb [hidden]{display:none!important}\n.fi-onb .fi-stand{display:flex;align-items:center;gap:14px;margin:12px 0;font-variant-numeric:tabular-nums}\n.fi-onb .fi-stand progress{flex:1;min-width:0;height:6px;accent-color:var(--fi-ton)}\n.fi-onb .fi-schritt :is(input:not([type=checkbox],[type=radio]),select,textarea){background:var(--fi-feld);font-size:16px;border:0;border-radius:12px;padding:12px;width:100%;box-sizing:border-box;min-width:0;min-height:46px}\n.fi-onb :is(label,.fi-zwei>*,.fi-plzort>*){min-width:0}\n.fi-onb .btnrow .btn{min-height:48px;box-shadow:none;border:0;border-radius:15px;white-space:normal}\n.fi-onb .btnrow .btn:not(.ghost){background:var(--fi-ton)!important;color:var(--fi-tusch)!important;box-shadow:none!important}\n.fi-onb .fi-nav .btn{flex:1}\n.fi-onb .fi-ablauf{background:var(--fi-feld);border:0;border-radius:16px;padding:16px}\n@media(max-width:420px){.fi-onb .fi-zwei{display:grid;grid-template-columns:1fr}}\n\n.fi-onb .btnrow button.btn:disabled{opacity:.48!important}\n.fi-onb .fi-stand progress::-webkit-progress-value{background:var(--fi-ton)}\n.fi-onb .fi-stand progress::-webkit-progress-bar{background:var(--fi-feld);border-radius:8px;overflow:hidden}\n.fi-onb .fi-schritt .note{color:inherit;opacity:.8}\n\nhtml #modal:has(.fi-onb,[data-fi-wahl]){background:#1b2221!important;color:#f1f5ef!important;color-scheme:dark}\nhtml #modal :is(.fi-onb,[data-fi-wahl]) :is(h2,h3,label,input,select,textarea,.note,.btn.ghost){color:#f1f5ef!important}\nhtml #modal :is(.fi-onb,[data-fi-wahl]) .btn.ghost{color:#f1f5ef!important;background:#34453e!important}\n\n#modal [data-fi-wahl] .fi-termin{background:#26312e;color:#f1f5ef;border:0;border-radius:18px;padding:16px;box-shadow:none;min-width:0}\n#modal [data-fi-wahl] .fi-termin :is(legend,small,span){color:inherit}\n#modal [data-fi-wahl] .fi-termin .btn:not(.ghost){background:#c7dfbb!important;color:#17241e!important;border:0;box-shadow:none}\n#modal [data-fi-wahl] .fi-vergangen summary{padding:14px 0;color:#bed0c4;cursor:pointer}\n#modal [data-fi-wahl] .fi-vergangen p{color:#bed0c4}\n\n#modal [data-fi-wahl] .fi-auge,#modal [data-fi-wahl] .fi-termin small{color:#c7dfbb!important}\n#modal [data-fi-wahl] .fi-mit{background:#26312e;border:0;color:#f1f5ef}\n#modal [data-fi-wahl] .btn{box-shadow:none!important;border:0!important;filter:none!important}\n\n.fi-blatt .fi-kursliste{background:#1b2221;color:#f5f7f3;border-radius:16px;padding:14px;min-width:0;text-align:left}\n.fi-blatt .fi-kursliste h4{color:#c5e0bb;font:600 14px/1.4 InterV,system-ui;margin:18px 0 6px}\n.fi-blatt .fi-kursliste h4:first-child{margin-top:0}\n.fi-blatt .fi-kursliste :is(button,div){display:grid;grid-template-columns:1fr auto;width:100%;text-align:left;gap:3px 8px;padding:9px 0;background:none;color:inherit;border:0;min-height:48px;overflow-wrap:anywhere;font:500 15px/1.35 InterV,system-ui}\n.fi-blatt .fi-kursliste small{grid-column:1;color:#d0d9d4}\n.fi-blatt .fi-kursliste button span{grid-area:1/2/3/3;align-self:center;max-width:76px;color:#c5e0bb;font-size:13px}\n.fi-blatt .fi-kursliste summary{display:flex;align-items:center;min-height:44px;cursor:pointer}\n\n.fi-kalender{margin-top:16px;display:grid;gap:8px}.fi-kalender .btnrow{flex-wrap:wrap}.fi-kalender .btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}\n\n.fi-blatt .fi-nachfrage{background:#1d2726;color:#edf4ef;border-radius:16px;padding:16px;margin-block:16px;font:450 15px/1.45 InterV,system-ui}\n.fi-blatt .fi-nachfrage h4{margin:0 0 6px;color:#c5e0bb}\n.fi-blatt .fi-nachfrage small{color:#cedeD7;font-size:14px;line-height:1.45}\n.fi-blatt .fi-nachfrage button{min-height:46px;background:#c5e0bb;color:#14251c;border:0;border-radius:12px;padding:10px 14px;font:600 15px/1.3 system-ui;cursor:pointer}\n.fi-blatt .fi-nachfrage button[hidden]{display:none}\n.fi-blatt .fi-nachfrage button[data-abbruch]{background:transparent;color:#edf4ef}\n\n/* 502: Hinweis auf die Frist ohne Einweisung */\n.fi-karte .fi-achtung{margin:6px 0 10px;padding:10px 12px;border-radius:10px;background:rgba(232,116,31,.14);border:1px solid rgba(232,116,31,.55);color:inherit;line-height:1.45}\n.fi-karte .fi-achtung b{color:#e8741f}\n\n/* Fit-Inn · derselbe Plan im Profil und im Studio */\n.fi-blatt.fi-planb>h2,.fi-blatt.fi-planb .fi-pa:has(.fi-paare)>h3{display:flex;align-items:end;box-sizing:border-box;min-height:132px;padding:18px;border-radius:18px;color:#f1f5ef;font:800 clamp(30px,7vw,44px)/1.08 Heim,Impact,sans-serif;overflow-wrap:anywhere;background:linear-gradient(72deg,#0d1819f5,transparent),url('partner/fitinn-kabine.webp') 65% center/cover}\n.fi-blatt.fi-planb .fi-pa:has(.fi-paare)>h3{background-image:linear-gradient(72deg,#0d1819eb,#0d181933),url('partner/fitinn-treff.webp');min-height:90px;font-size:26px}\n.fi-blatt.fi-planb .fi-zahl{gap:6px;grid-template-columns:repeat(3,minmax(0,1fr))}\n.fi-blatt.fi-planb .fi-zahl div{background:#24302e;border:0;min-width:0;overflow-wrap:anywhere}\n.fi-blatt.fi-planb .fi-zahl b{font:800 32px Heim,Impact;color:#c7dfbb;font-variant-numeric:tabular-nums}\n.fi-blatt.fi-planb .fi-paare li{padding:14px 14px 14px 54px;gap:6px;background:#24302e;border:0;line-height:1.35;overflow-wrap:anywhere}\n.fi-blatt.fi-planb .fi-paare li:before{content:counter(fp,decimal-leading-zero);font:800 24px Heim,Impact;color:#c7dfbb;top:13px}\n.fi-blatt.fi-planb #fwEin{width:100%;min-height:52px;background:#c7dfbb;color:#17241e;border-radius:26px;font:700 16px InterV,system-ui}\n\n.fi-blatt .fi-kursliste [data-kurspack][hidden]{display:none}\n.fi-blatt .fi-kursliste [data-kurspack],.fi-blatt .fi-kursliste .fi-kurs-pack button{display:block;text-align:center;border-radius:12px;background:#c5e0bb;color:#14251d;font-weight:650;grid-column:1/-1;overflow-wrap:normal}\n.fi-blatt .fi-kursliste [data-kurspack]:disabled,.fi-blatt .fi-kursliste .fi-kurs-pack button+button{background:#293532;color:#e4eee6}\n.fi-blatt .fi-kurs-pack{grid-column:1/-1;border:0;min-width:0;margin:6px 0;padding:0;display:grid;gap:6px}\n.fi-blatt .fi-kurs-pack legend{padding:0 0 8px;line-height:1.4}\n/* 601: Vier Wochen Pause nach einer Absage. Ruhiger Hinweis in Vereinsblau, kein Knopf. */\n.fi-sperre{margin:8px 0 6px;padding:10px 12px;border-radius:10px;background:rgba(36,131,205,.14);border:1px solid rgba(36,131,205,.5);color:inherit;line-height:1.45}\n.fi-sperre b{white-space:nowrap}\n\n/* Gemeinsame Trainingsfläche. Der Jugend-Einstieg bleibt ein natives Details-Element. */\n#panel-home :is(.hz-studio[data-aktion=plan],#jkHome .jk-bewegung>summary.jk-einstieg){\n --fi-hoehe:clamp(182px,25vw,304px);min-height:var(--fi-hoehe);scroll-margin-top:96px\n}\n#panel-home #jkHome .jk-bewegung>summary.jk-einstieg{\n --hz-ink:#c5e0bb;isolation:isolate;overflow:hidden;gap:4px;justify-content:center;\n border:0;border-left:var(--hz-banner-edge,4px) solid var(--hz-ink);box-shadow:none;\n padding:16px var(--hz-banner-pad,16px);background:#16191a\n}\n#panel-home #jkHome .jk-einstieg::before{\n content:'';position:absolute;inset:0 0 0 auto;z-index:-1;pointer-events:none;width:min(100%,calc(var(--fi-hoehe)*2.4));\n background:linear-gradient(90deg,#16191a,#080f11a3 42%,transparent 84%),url(\"fitness/studio.webp\") right center/cover\n}\n#panel-home #jkHome .jk-einstieg>small{font:750 12px/1.35 InterV,system-ui;letter-spacing:.13em}\n#panel-home #jkHome .jk-einstieg>strong{font:400 clamp(23px,6.4vw,36px)/1.14 Anton,Impact,system-ui;letter-spacing:.005em;margin:0;max-width:76%;text-wrap:balance;overflow-wrap:normal}\n#panel-home #jkHome .jk-einstieg>b{\n display:flex;align-items:center;justify-content:space-between;box-sizing:border-box;width:min(var(--hz-entry-width,192px),100%);\n min-height:46px;padding:6px var(--hz-entry-pad,14px);border-radius:11px;color:#12181b;background:var(--hz-ink);\n font:700 var(--hz-entry-text,14px)/1.2 InterV,system-ui;margin-top:10px\n}\n#panel-home #jkHome .jk-einstieg>b::after{content:'→';padding-left:6px;font:600 19px/1 system-ui}\n#panel-home #jkHome .jk-bewegung[open]>.jk-einstieg>b{display:none}\n#panel-home #jkHome .jk-bewegung[open]>.jk-einstieg{min-height:108px}\n#panel-home #jkHome .jk-bewegung:not([open])>.jk-einstieg::after{display:none}\n#panel-home #jkHome .jk-einstieg:focus-visible{outline-offset:-4px}\n@media(prefers-reduced-motion:no-preference){\n #panel-home .hz-studio[data-aktion=plan]>i img,#panel-home #jkHome .jk-einstieg::before{transition:transform .28s ease-out}\n #panel-home .hz-studio[data-aktion=plan]:active>i img,#panel-home #jkHome .jk-einstieg:active::before{transform:scale(1.035)}\n}\n\n#jkHome .jk-bewegung button.jk-pump-bank{display:flex;align-items:center;gap:13px;width:100%;margin:13px 0;padding:8px 13px;border:0;border-radius:13px;color:#f5f6ef;text-align:left;background:linear-gradient(95deg,#121817eb,#171e1dde 46%,#171e1d88),url('project696/media/696-studio.webp') center 62%/cover;font:800 21px/1.1 Heim,system-ui}\n#jkHome .jk-pump-bank img{display:block;width:44px;height:55px;object-fit:contain;transform:rotate(-6deg)}\n#jkHome .jk-pump-bank small{display:block;margin-bottom:3px;color:#ffbc83;font:750 11px/1.3 InterV,system-ui;letter-spacing:.08em}\n#jkHome .jk-pump-bank span:last-child{margin-inline-start:auto}\n\n/* Kursplatz und Warteliste haben unterschiedliche Zustände. */\n#modal [data-fi-wahl] .fi-termin[data-fi-kurs]{padding:13px 13px 21px;margin-top:13px;position:relative}\n#modal [data-fi-wahl] [data-fi-kurs]>legend{float:left;width:100%;padding:0;margin:0 0 8px;font-size:1rem;font-weight:700}\n#modal [data-fi-wahl] [data-fi-kurs]>span{display:block;clear:both;font-variant-numeric:tabular-nums}\n#modal [data-fi-wahl] [data-fi-kurs]>.btnrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.5rem),1fr));gap:8px;margin-top:13px}\n#modal [data-fi-wahl] [data-fi-kurs]>.btnrow>.btn{width:100%;min-height:44px;padding:8px;white-space:normal;text-wrap:balance}\n#modal [data-fi-wahl] .fi-termin[data-fi-kurs=warteliste]>small{color:#ffcb8d!important;font-weight:700}\n#modal [data-fi-wahl] .fi-warteplatz{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}\n#modal [data-fi-wahl] .fi-warteplatz strong{color:#ffcb8d;font-size:1rem;font-variant-numeric:tabular-nums}\n#modal [data-fi-wahl] .fi-warteplatz .btn{min-height:44px;padding:8px 13px}\n#modal [data-fi-wahl] :is([data-fi-feedback],[data-fi-fehlt],[data-fi-pushbox]):empty{margin:0;padding:0;min-height:0}\n#modal [data-fi-wahl] [data-fi-vorab][hidden]{display:none!important}\n#modal [data-fi-wahl] .fi-mit{padding:0 0 0 13px;border-left:3px solid #799486;border-radius:0;background:transparent}\n";document.head.appendChild(style);})();