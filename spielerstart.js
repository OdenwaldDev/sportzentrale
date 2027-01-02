(async function(){
'use strict';
const $=id=>document.getElementById(id), cfg=window.SPIELERSTART_CFG, schluessel='svbc_spielerstart_1', zugangsschluessel='svbc_spielerstart_zugang';
const sb=window.supabase.createClient(cfg.url,cfg.anon,{auth:{storageKey:'svbc-auth',detectSessionInUrl:false}});
const zumPack=new URLSearchParams(location.search).get('pack')==='696';
if(zumPack&&$('zweiter')){$('zweiter').href='./?pack=696#project696';$('zweiter').textContent='Im Browser zum Run Club';}
const fehler=t=>{
 const status=$('fehler');status.textContent=t||'';
 if(t&&!$('leitung').hidden)status.scrollIntoView({block:'nearest'});
};
const ua=navigator.userAgent,android=/Android/i.test(ua),samsung=/SamsungBrowser/i.test(ua),nativ=!!window.Capacitor?.isNativePlatform?.(),eigenstaendig=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const element=(tag,inhalt)=>{const el=document.createElement(tag);el.textContent=inhalt;return el;};
function lesen(key,storage=localStorage){try{return JSON.parse(storage.getItem(key));}catch{return null;}}
function aufrufen(aktion,daten={}){
return fetch(cfg.url+'/functions/v1/admin-users',{method:'POST',headers:{apikey:cfg.anon,Authorization:'Bearer '+cfg.anon,'Content-Type':'application/json'},
body:JSON.stringify({action:'spielerstart_'+aktion,...daten}),signal:AbortSignal.timeout(25000)}).then(async r=>{
const j=await r.json();if(!r.ok)throw Error(j.error||'Bitte versuche es erneut.');return j;});
}
function frist(arbeit){let timer;return Promise.race([arbeit,new Promise((_,no)=>{timer=setTimeout(()=>no(Error('Das Handy hat die Mitteilungen noch nicht eingerichtet. Bitte versuche es erneut.')),12000);})]).finally(()=>clearTimeout(timer));}
async function push(){
const cap=window.Capacitor,P=cap?.Plugins?.PushNotifications;
if(cap?.isNativePlatform?.()&&P){
const status=await P.requestPermissions();
if(status.receive!=='granted') throw Error('Erlaube Mitteilungen in den App-Einstellungen und versuche es erneut.');
const handles=[];
try{
return await frist(new Promise((ja,nein)=>{(async()=>{
handles.push(await P.addListener('registration',t=>ja({art:cap.getPlatform(),token:t.value})));
handles.push(await P.addListener('registrationError',()=>nein(Error('Das Handy konnte sich nicht für Mitteilungen anmelden.'))));
await P.register();
})().catch(nein);}));
}finally{for(const h of handles)await h.remove();}
}
if(!('serviceWorker' in navigator)||!('PushManager' in window)||!window.Notification)
throw Error('Öffne die Vereins-App auf deinem Handy. Auf dem iPhone in Safari „Teilen“ und „Zum Home-Bildschirm“ wählen. Öffne danach das neue App-Symbol.');
const erlaubt=await Notification.requestPermission();
if(erlaubt==='default')throw Error('Das Fenster für Mitteilungen wurde geschlossen. Tippe noch einmal auf den Knopf und wähle „Zulassen“.');
if(erlaubt!=='granted')throw Error(android?'Mitteilungen sind gesperrt. Tippe in der Adresszeile auf das Symbol links neben dem Seitennamen, öffne die Einstellungen für diese Seite, erlaube „Benachrichtigungen“ und lade die Seite neu.':'Mitteilungen sind gesperrt. Erlaube sie in den Einstellungen für diese App und kehre hierher zurück.');
await navigator.serviceWorker.register('./sw.js');const reg=await frist(navigator.serviceWorker.ready);
let abo=await reg.pushManager.getSubscription();
if(!abo){const {pub}=await aufrufen('schluessel');const bytes=Uint8Array.from(atob(pub.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
abo=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});}
const j=abo.toJSON();return {art:'web',endpoint:j.endpoint,...j.keys};
}
let beleg=lesen(schluessel),timer,anmeldeLauf=false;
function speichern(b){localStorage.setItem(schluessel,JSON.stringify(b));beleg=b;}
function ansicht(id){document.body.classList.toggle('ss-leitung',id==='leitung');for(const x of ['antrag','warten','leitung','installation','zugang','vergessen'])$(x).hidden=x!==id;}
const FREI_TEXT='Melde dich jetzt mit deiner E-Mail und deinem selbst gewählten Passwort an.';
// Abschlussbild nach dem Absenden. Derselbe Satz steht auf der Anmeldeseite (boot.js, ANFRAGE_OFFEN), wenn sich jemand von diesem Gerät vor der Freigabe anmelden will.
const EINGANG_TITEL='Deine Anmeldung ist eingegangen',EINGANG_TEXT='Die Vereinsleitung schaltet dich frei, meist noch am selben Tag. Danach meldest du dich mit dieser E-Mail und deinem Passwort an.';
// Das Passwort liegt nur bis zur Freigabe in diesem Tab (sessionStorage) und wird nach der Anmeldung gelöscht.
async function selbstAnmelden(){
const z=lesen(zugangsschluessel,sessionStorage);if(!z?.mail||!z?.pass||anmeldeLauf)return;
anmeldeLauf=true;$('stand').textContent='Du bist freigegeben. Einen Moment, du wirst angemeldet …';
try{
const {error}=await sb.auth.signInWithPassword({email:z.mail,password:z.pass});
if(error)throw error;
sessionStorage.removeItem(zugangsschluessel);localStorage.removeItem(schluessel);
if('caches' in window)await caches.delete('svbc-spielerstart').catch(()=>{});
location.replace(new URLSearchParams(location.search).get('pack')==='696'?'./?pack=696#project696':'./');
}catch{anmeldeLauf=false;$('stand').textContent=FREI_TEXT+' Falls es nicht klappt, tippe auf „Nochmal anmelden“.';$('aktualisieren').hidden=false;$('aktualisieren').textContent='Nochmal anmelden';$('aktualisieren').onclick=()=>selbstAnmelden();}
}
async function wartestand(){
if(!beleg)return;const j=await aufrufen('stand',{beleg:beleg.beleg});fehler();
if(j.stand==='unbekannt'&&!beleg.abgesendet){ansicht('antrag');return;}
ansicht('warten');const offen=j.stand==='offen',frei=j.stand==='frei';
const eingang=offen&&!beleg.erneuern;
$('titel').textContent=eingang?EINGANG_TITEL:offen?'Dein Antrag ist da':frei?'Du bist freigeschaltet':j.stand==='abgelehnt'?'Dein Antrag wurde abgelehnt':'Dein Antrag ist abgelaufen';
$('stand').textContent=eingang?EINGANG_TEXT:offen?'Die Vereinsleitung prüft deinen Antrag. Lass diese Seite offen, dann wirst du gleich automatisch angemeldet. Du kannst auch die App schließen und über die Mitteilung zurückkehren.':frei?FREI_TEXT:'Melde dich bei der Vereinsleitung, wenn du Fragen dazu hast.';
$('eingang').hidden=!eingang;$('eingangmail').textContent=beleg.mail||'';$('eingangmailzeile').hidden=!beleg.mail;
$('pruefcode').hidden=!(offen&&beleg.erneuern);$('code').textContent=beleg.code;$('aktualisieren').hidden=!offen;$('anmelden').hidden=!frei;
clearTimeout(timer);
if(offen)timer=setTimeout(()=>{if(!document.hidden)wartestand().catch(()=>fehler('Der Stand konnte nicht aktualisiert werden.'));},3000);
else if(frei)selbstAnmelden();
else{sessionStorage.removeItem(zugangsschluessel);$('aktualisieren').hidden=false;$('aktualisieren').textContent='Neue Anfrage';$('aktualisieren').onclick=()=>{localStorage.removeItem(schluessel);location.reload();};}
}
$('anmelden').onclick=()=>{localStorage.removeItem(schluessel);if('caches' in window)caches.delete('svbc-spielerstart').catch(()=>{});};
$('aktualisieren').onclick=()=>wartestand().catch(e=>fehler(e.message));
let portraitData='',auswahlNr=0;
function fotoReset(){
 auswahlNr++;portraitData='';
 $('profilbild').value='';$('teamfoto').checked=false;
 $('profilwahl').hidden=$('erneuern').checked;
 $('fototext').textContent='Profilbild auswählen';
 const ctx=$('portrait').getContext('2d');
 ctx.clearRect(0,0,480,480);ctx.fillStyle='#ceeeb9';
 ctx.beginPath();ctx.arc(240,175,82,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(240,472,169,Math.PI,2*Math.PI);ctx.fill();
}
$('erneuern').addEventListener('change',fotoReset);
fotoReset();
$('profilbild').onchange=async()=>{
 const file=$('profilbild').files[0],nr=++auswahlNr;
 portraitData='';fehler();$('fototext').textContent='Foto wird vorbereitet …';
 try{
  if(!file||!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>20000000)throw Error();
  const img=new Image(),url=URL.createObjectURL(file);
  try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
  if(nr!==auswahlNr)return;
  const w=img.naturalWidth,h=img.naturalHeight,d=Math.min(w,h),canvas=$('portrait');
  if(d<80)throw Error();
  canvas.getContext('2d').clearRect(0,0,480,480);canvas.getContext('2d').drawImage(img,(w-d)/2,(h-d)/2,d,d,0,0,480,480);
  for(const q of [.9,.78,.62,.45]){
   const jpeg=canvas.toDataURL('image/jpeg',q);
   if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=150000){portraitData=jpeg;break}
  }
  if(!portraitData)throw Error();
  $('fototext').textContent='Foto ändern';
 }catch{if(nr===auswahlNr){fotoReset();fehler('Wähle ein JPG, PNG oder WebP mit mindestens 80 × 80 Pixeln und höchstens 20 MB.');}}
};
function eingabePruefen(){
const fall=(id,text)=>{const el=$(id);el.setAttribute('aria-invalid','true');el.focus();throw Error(text);};
for(const id of ['name','mail','tel','geb','team','pass'])$(id).removeAttribute('aria-invalid');
const name=$('name').value.trim(),mail=$('mail').value.trim(),tel=$('tel').value.replace(/[^\d+ ()\/-]/g,' ').replace(/\s+/g,' ').trim(),geb=$('geb').value,team=$('team').value.trim(),pw=$('pass').value;
if(name.length<3||!/\s/.test(name))fall('name','Bitte gib Vor- und Nachname ein, zum Beispiel „Max Mustermann“.');
if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail))fall('mail','Bitte prüfe deine E-Mail-Adresse. Sie braucht ein @ und eine Endung wie .de oder .com.');
if(tel.replace(/\D/g,'').length>0&&tel.replace(/\D/g,'').length<6)fall('tel','Die Nummer ist zu kurz. Bitte gib deine ganze Handynummer ein, zum Beispiel 0176 1234567.');
if(!/^\+?[\d ()\/-]{6,25}$/.test(tel))fall('tel','Bitte gib deine Handynummer nur mit Ziffern ein, zum Beispiel 0176 1234567.');
if(!geb)fall('geb','Bitte wähle dein Geburtsdatum aus.');
const grenze=new Date();grenze.setFullYear(grenze.getFullYear()-18);
if(geb>grenze.toISOString().slice(0,10))fall('geb','Für Jugendspieler richtet die Jugendleitung den Vereinszugang mit den Eltern ein. Melde dich bei deinem Trainer.');
if(!team)fall('team','Bitte trage deine Mannschaft ein, zum Beispiel „2. Mannschaft“.');
if(pw.length<10)fall('pass','Dein Passwort hat erst '+pw.length+' Zeichen. Es braucht mindestens 10.');
$('tel').value=tel;
}
$('formular').onsubmit=async ev=>{
ev.preventDefault();const knopf=$('senden');knopf.disabled=true;fehler();
try{
eingabePruefen();
if(!$('erneuern').checked&&!portraitData){$('profilbild').focus();throw Error('Bitte wähle dein Profilbild aus.');}
const bilddaten=$('erneuern').checked?{}:{foto:portraitData,teamfoto:$('teamfoto').checked};
$('erneuern').disabled=$('profilbild').disabled=$('teamfoto').disabled=true;
if(new TextEncoder().encode($('pass').value).length>72)throw Error('Dein Passwort darf höchstens 72 Bytes lang sein. Bitte kürze es etwas.');
const geraet=await push();
if(!beleg){const bytes=crypto.getRandomValues(new Uint8Array(32));speichern({beleg:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),
code:String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')});}
if(geraet.art==='web'){const c=await caches.open('svbc-spielerstart');await c.put(new URL('./__wartend',location.href),new Response('1'));}
await aufrufen('anmelden',{beleg:beleg.beleg,code:beleg.code,name:$('name').value,email:$('mail').value,tel:$('tel').value,
geb:$('geb').value,team:$('team').value,passwort:$('pass').value,erneuern:$('erneuern').checked,geraet,...bilddaten});
const einladung=sessionStorage.getItem('svbc_start_einladung');
if(einladung){const {error}=await sb.rpc('app_einladung_fertig',{p_token:einladung});if(!error)sessionStorage.removeItem('svbc_start_einladung');}
if(!$('erneuern').checked)sessionStorage.setItem(zugangsschluessel,JSON.stringify({mail:$('mail').value.trim(),pass:$('pass').value}));
speichern({...beleg,abgesendet:true,erneuern:$('erneuern').checked,mail:$('mail').value.trim().toLowerCase(),seit:Date.now()});fotoReset();$('pass').value='';await wartestand();
}catch(e){let t=e.message||'Die Anfrage ist noch nicht bestätigt. Bitte erneut versuchen.';
if(e instanceof TypeError||e.name==='TimeoutError')t='Die Verbindung hat nicht geklappt. Prüfe dein Internet und tippe noch einmal auf den Knopf.';
else if(t==='Prüfe deine Angaben, das Passwort und die Mitteilungen.')t='Die Anfrage wurde nicht angenommen. Prüfe, ob die Mitteilungen erlaubt sind und ob dein Geburtsdatum stimmt. '+(android?'Öffne diese Seite am besten in Chrome. ':'')+'Dann tippe noch einmal auf den Knopf.';
fehler(t);}finally{$('erneuern').disabled=$('profilbild').disabled=$('teamfoto').disabled=knopf.disabled=false;}
};
// Gleiche Schreibweise wie private.hp_nm. Nur Vorschlag, niemals automatische Freigabe.
const klein=t=>String(t||'').normalize('NFC').toLowerCase()
.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
.normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]+/g)||[];
function kaderVorschlag(a,kader){
if(a.spieler)return a.spieler;
const w=klein(a.name);if(w.length<2)return '';
const treffer=kader.filter(k=>{
  const n=klein(k.name);
  return w.every(x=>{const i=n.indexOf(x);if(i<0)return false;n.splice(i,1);return true;});
});
return treffer.length===1?treffer[0].id:'';
}
// Persönlicher Zugangslink: Die Leitung erstellt ihn für freigegebene Spieler ohne Passwort. Der Link steht nur hier im Browser, gespeichert wird nur sein Prüfwert.
let linkStand=0;
const laufendeLinks=new Set();
let leitungGesperrt=false;
function leitungSperren(){
 if(leitungGesperrt)return;
 leitungGesperrt=true;++linkStand;
 for(const id of ['liste','linkliste']){$(id).inert=true;$(id).replaceChildren();}
 $('leitung').querySelector('[data-liste-neu]')?.remove();
 fehler('Die Anmeldung hat sich geändert. Öffne die Spieleranfragen erneut.');
}
function zugriffVerweigert(r){
 return [401,403].includes(r?.status)||['42501','PGRST301','PGRST303'].includes(r?.error?.code??r?.code);
}
async function leitungsAbruf(rpc,parameter){
 if(leitungGesperrt)throw Error('Anmeldung geändert');
 let timer;
 try{
  const result=await Promise.race([
   sb.rpc(rpc,parameter),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),15000)})
  ]);
  if(zugriffVerweigert(result))leitungSperren();
  if(leitungGesperrt)throw Error('Anmeldung geändert');
  return result;
 }catch(error){
  if(zugriffVerweigert(error))leitungSperren();
  throw error;
 }finally{clearTimeout(timer)}
}
async function zugangslinks(){
const stand=++linkStand,box=$('linkliste');box.replaceChildren();
const {data,error}=await leitungsAbruf('spielerstart_link_liste2').catch(()=>({error:true}));
if(stand!==linkStand)return;
if(error){const retry=element('button','Linkstatus prüfen');retry.onclick=()=>void zugangslinks();box.append(element('p','Die Liste konnte nicht geladen werden.'),retry);return;}
if(!(data||[]).length){box.append(element('p','Gerade gibt es niemanden, für den du einen Link erstellen kannst.'));return;}
for(const k of data){
const karte=element('article','');const pw=k.art==='neu';karte.append(element('h2',k.name),element('p',k.email+(pw?' · hat schon ein Passwort':'')+(k.offen?' · Link erstellt, noch nicht genutzt':'')));
const neu=element('button',k.offen?'Neuen Link erstellen':pw?'Link für neues Passwort':'Zugangslink erstellen'),feld=element('input',''),teilen=element('button','Link teilen');
feld.readOnly=true;feld.hidden=true;feld.setAttribute('aria-label','Zugangslink für '+k.name);feld.onfocus=()=>feld.select();
teilen.className='leise';teilen.hidden=true;
let offen=!!k.offen;
const warAktiv=laufendeLinks.has(k.id);
if(warAktiv)neu.textContent='Linkstatus prüfen';
const erstellen=async(ersatz=false)=>{
if(stand!==linkStand||laufendeLinks.has(k.id))return;
if(warAktiv){void zugangslinks();return;}
if(offen&&!ersatz){
 const frage=element('div',''),bleibt=element('button','Abbrechen'),wechsel=element('button','Link ersetzen');
 bleibt.className='leise';neu.hidden=true;
 frage.append(element('p','Der bisherige Link für '+k.name+' wird ungültig.'),bleibt,wechsel);
 neu.after(frage);bleibt.focus();
 bleibt.onclick=()=>{frage.remove();neu.hidden=false;neu.focus()};
 wechsel.onclick=()=>{if(!frage.isConnected)return;frage.remove();neu.hidden=false;void erstellen(true)};
 return;
}
laufendeLinks.add(k.id);neu.disabled=true;feld.hidden=teilen.hidden=true;feld.value='';fehler('');
try{
const r=await leitungsAbruf('spielerstart_link_anlegen2',{p_konto:k.id});
if(stand!==linkStand)return;
if(r.error||typeof r.data!=='string'||!/^[a-f0-9]{64}$/.test(r.data))throw Error();
offen=true;feld.value=location.origin+location.pathname+'#z='+r.data;feld.hidden=false;teilen.hidden=false;neu.textContent='Neuen Link erstellen';
try{await navigator.clipboard.writeText(feld.value);if(stand===linkStand)fehler('Link für '+k.name+' kopiert. Er gilt '+(pw?'3':'7')+' Tage und nur einmal.');}catch{if(stand===linkStand)fehler('Link erstellt. Tippe auf „Link teilen“ oder kopiere ihn aus dem Feld.');}
}catch{
if(stand!==linkStand)return;
fehler('Keine Bestätigung erhalten. Prüfe zuerst, ob der Link erstellt wurde.');
neu.textContent='Linkstatus prüfen';neu.onclick=()=>void zugangslinks();
}finally{
laufendeLinks.delete(k.id);neu.disabled=false;

}
};
teilen.onclick=async()=>{const text=(pw?'Hier ist dein Link für ein neues Passwort in der SV/BSC App. Öffne ihn, gib deine E-Mail ein und tipp dir ein neues Passwort selbst ein. Schreib es dir auf. ':'Hier ist dein persönlicher Zugang zur SV/BSC App. Öffne den Link, wähle dein Passwort und du bist drin: ')+feld.value;
try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(feld.value);fehler('Link kopiert.');}}catch{}};
neu.onclick=()=>erstellen();
karte.append(neu,feld,teilen);box.append(karte);
}
}
// Seite hinter dem persönlichen Zugangslink: E-Mail, eigenes Passwort zweimal, danach direkt angemeldet.
function zugangsseite(token,mitGeb){
ansicht('zugang');
if(mitGeb){$('zgebbox').hidden=false;$('ztitel').textContent='Dein neues Passwort';$('zgeb').max=new Date().toISOString().slice(0,10);}
const sagen=t=>{$('zfehler').textContent=t||'';if(t)$('zfehler').scrollIntoView({block:'center'});};
const feldfehler=(id,t)=>{$(id).setAttribute('aria-invalid','true');$(id).focus();sagen(t);};
$('zzeigen').onchange=()=>{$('zpass').type=$('zpass2').type=$('zzeigen').checked?'text':'password';};
$('zform').onsubmit=async ev=>{
ev.preventDefault();sagen();for(const id of ['zmail','zgeb','zpass','zpass2'])$(id).removeAttribute('aria-invalid');
const mail=$('zmail').value.trim(),pw=$('zpass').value,knopf=$('zsenden');
if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail))return feldfehler('zmail','Bitte gib deine E-Mail-Adresse ein. Sie braucht ein @ und eine Endung wie .de oder .com.');
if(mitGeb&&!/^\d{4}-\d{2}-\d{2}$/.test($('zgeb').value))return feldfehler('zgeb','Bitte gib dein Geburtsdatum ein.');
if(pw.length<10)return feldfehler('zpass','Dein Passwort hat erst '+pw.length+' Zeichen. Es braucht mindestens 10.');
if(new TextEncoder().encode(pw).length>72)return feldfehler('zpass','Dein Passwort ist zu lang. Bitte kürze es etwas.');
if(pw!==$('zpass2').value)return feldfehler('zpass2','Die beiden Passwörter sind nicht gleich. Tippe das Passwort noch einmal ein.');
knopf.disabled=true;knopf.textContent='Einen Moment …';
try{
let gespeichert=false,grund=null;
try{await aufrufen('einloesen',{token,email:mail,passwort:pw,...(mitGeb?{geb:$('zgeb').value}:{})});gespeichert=true;}catch(e){grund=e;}
// Wurde der Link schon genutzt, kann das Passwort trotzdem schon gespeichert sein (zum Beispiel nach einem Funkloch).
if(!gespeichert&&!/nicht mehr gültig/.test(grund.message||''))throw grund;
const {error}=await sb.auth.signInWithPassword({email:mail,password:pw});
if(error)throw gespeichert?Error('Dein Passwort ist gespeichert. Melde dich jetzt in der Vereins-App mit deiner E-Mail-Adresse und diesem Passwort an.'):grund;
try{localStorage.removeItem(schluessel);sessionStorage.removeItem(zugangsschluessel);}catch{}
if(android&&!nativ){$('zform').hidden=true;$('zkopf').hidden=true;$('zfertig').hidden=false;$('zfertig').scrollIntoView();}
else location.replace(new URLSearchParams(location.search).get('pack')==='696'?'./?pack=696#project696':'./');
}catch(e){sagen(e instanceof TypeError||e?.name==='TimeoutError'?'Die Verbindung hat nicht geklappt. Prüfe dein Internet und tippe noch einmal auf den Knopf.':(e.message||'Bitte versuche es erneut.'));}
finally{knopf.disabled=false;knopf.textContent='Passwort speichern und anmelden';}
};
}
// „Passwort vergessen“ für Spieler (361): Link per Mail, die Antwort ist immer gleich.
function vergessenseite(){
ansicht('vergessen');
try{const m=lesen(schluessel)?.mail;if(m&&!$('vmail').value)$('vmail').value=m;}catch{}
$('vform').onsubmit=async ev=>{
ev.preventDefault();const mail=$('vmail').value.trim(),knopf=$('vsenden');$('vfehler').textContent='';
if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)){$('vmail').setAttribute('aria-invalid','true');$('vfehler').textContent='Bitte gib deine E-Mail-Adresse ein.';return;}
$('vmail').removeAttribute('aria-invalid');knopf.disabled=true;knopf.textContent='Einen Moment …';
try{await aufrufen('pw_mail',{email:mail,app_url:location.origin+location.pathname.replace(/spielerstart\.html$/,'')});$('vform').hidden=true;$('vfertig').hidden=false;}
catch(e){$('vfehler').textContent=e instanceof TypeError||e?.name==='TimeoutError'?'Die Verbindung hat nicht geklappt. Prüfe dein Internet und tippe noch einmal.':(e.message||'Bitte versuche es erneut.');}
finally{knopf.disabled=false;knopf.textContent='Link per Mail schicken';}
};
}
// Erst nach bestätigtem Listenstand darf die nächste Entscheidung starten.
let entscheidungAktiv=false;
async function listePruefen(ziel=null){
 const liste=$('liste');
 liste.inert=true;
 const alt=$('leitung').querySelector('[data-liste-neu]');
 if(alt)alt.remove();
 try{
  if(leitungGesperrt)return;
  await verwaltung(ziel);
  if(leitungGesperrt)return;
  liste.inert=false;
 }catch(e){
  if(leitungGesperrt)return;
  liste.inert=true;
  const block=element('div','');
  block.dataset.listeNeu='';
  const info=element('p',e?.zugriff?'Bitte melde dich mit deinem Leitungskonto an.':'Die Liste ist nicht aktuell. Bitte prüfe die Verbindung.');
  info.setAttribute('role','status');
  const neu=element('button','Liste erneut laden');
  neu.type='button';
  neu.onclick=()=>{neu.disabled=true;void listePruefen(ziel);};
  block.append(info,neu);$('fehler').after(block);neu.focus();
 }
}
async function verwaltung(ziel=null){
ansicht('leitung');
$('liste').before($('fehler'));
++linkStand;$('linkliste').replaceChildren();
const {data,error}=await leitungsAbruf('spielerstart_liste');if(leitungGesperrt)return;if(error)throw Object.assign(Error(),{zugriff:['42501','PGRST301'].includes(error.code)});
if(!Array.isArray(data?.anfragen))throw Error('Liste konnte nicht geladen werden.');
$('leitung').querySelectorAll('[data-liste-neu]').forEach(b=>b.remove());
const liste=$('liste');liste.replaceChildren();liste.inert=false;
if($('fehler').textContent)$('fehler').scrollIntoView({block:'nearest'});
const offen=data.anfragen.slice();
const index=ziel?offen.findIndex(a=>a.id===ziel):-1;
if(index>0)offen.unshift(...offen.splice(index,1));
if(ziel&&index<0){
 const info=element('p','Diese Anfrage ist nicht mehr offen.');
 info.tabIndex=-1;info.setAttribute('role','status');
 const weiter=element('button','Zur Übersicht');
 liste.append(info,weiter);info.focus();
 const rest=[];for(let n=liste.nextElementSibling;n;n=n.nextElementSibling)rest.push(n);
 for(const n of rest)n.hidden=true;
 weiter.onclick=async()=>{
  weiter.disabled=true;
  try{
   await verwaltung();
   history.replaceState(null,'','#leitung');
   for(const n of rest)n.hidden=false;
   const titel=$('leitung').querySelector('h1');titel.tabIndex=-1;titel.focus();
  }catch(e){fehler(e.message);weiter.disabled=false;}
 };
 return;
}
else if(!data.anfragen.length)liste.append(element('p','Alle Spieleranfragen sind bearbeitet.'));
for(const a of offen){
const karte=element('article','');karte.append(element('h2',a.name),element('p',[a.team,a.geb].filter(Boolean).join(' · ')),element('p',[a.email,a.tel].filter(Boolean).join('\n')));
const auswahl=element('select','');auswahl.setAttribute('aria-label','Kaderplatz für '+a.name);auswahl.append(new Option('Kaderplatz auswählen',''));
for(const k of data.kader)auswahl.append(new Option(k.name+' · '+k.team,k.id));
auswahl.value=kaderVorschlag(a,data.kader);
if(!a.erneuern)karte.append(element('p','Daten mit dem Kader abgleichen. Die Freigabe meldet den Spieler sofort an.'));
let code=null;
if(a.erneuern){
karte.append(element('strong','Passwort erneuern'),element('p','Rufe den Spieler über seine bisherige Nummer '+(a.bisher_tel||'(nicht hinterlegt)')+' an und lass dir den Code nennen.'));
const label=element('label','Prüfcode vom Handy des Spielers');code=element('input','');code.inputMode='numeric';code.maxLength=6;label.append(code);karte.append(label);
}
const ok=element('button',a.erneuern?'Passwortwechsel bestätigen':'Freigeben'),nein=element('button','Ablehnen');nein.className='leise';
karte.addEventListener('input',()=>{delete nein.dataset.sicher;nein.textContent='Ablehnen';});
const hinweis=element('output','');hinweis.setAttribute('role','alert');
function korrigieren(feld,text){
 hinweis.textContent=text;feld.before(hinweis);feld.setAttribute('aria-invalid','true');feld.focus();
 feld.addEventListener('input',()=>{feld.removeAttribute('aria-invalid');if(hinweis.nextSibling===feld)hinweis.remove();},{once:true});
}
function sperren(wert){
 for(const feld of karte.querySelectorAll('button,select,input'))feld.disabled=wert;
}
async function speichern(rpc,parameter,bestaetigung){
 if(entscheidungAktiv||liste.inert||!karte.isConnected||ok.disabled)return;
 entscheidungAktiv=true;liste.inert=true;sperren(true);
 try{
  const r=await leitungsAbruf(rpc,parameter);
  if(leitungGesperrt)return;
  if(r.error)throw r.error;
  karte.remove();
  fehler(bestaetigung);
 }catch(e){
  if(leitungGesperrt)return;
  fehler(e?.code==='P0001'&&e.message?e.message:'Keine Bestätigung erhalten. Prüfe den aktuellen Stand in der Liste.');
 }finally{
  await listePruefen();
  entscheidungAktiv=false;
 }
}
async function entscheiden(annehmen){
if(annehmen&&(!auswahl.value||(a.erneuern&&!/^\d{6}$/.test(code.value)))){korrigieren(auswahl.value?code:auswahl,a.erneuern?'Wähle den Kaderplatz und gib den sechsstelligen Code vom Spieler ein.':'Wähle den passenden Kaderplatz aus.');return;}
if(!annehmen && nein.dataset.sicher!=='1'){nein.dataset.sicher='1';nein.textContent='Ablehnung bestätigen';return;}
await speichern('spielerstart_pruefen',{p_id:a.id,p_spieler:auswahl.value,p_code:a.erneuern?code.value:null,p_annehmen:annehmen},annehmen?'Spieler freigegeben.':'Anfrage abgelehnt.');
}
ok.onclick=()=>entscheiden(true);nein.onclick=()=>entscheiden(false);karte.append(auswahl,ok,document.createTextNode(' '),nein);
// Neuzugang (368): steht noch nicht im Kader, kam meist über die Kabine. Legt den Spieler im Kader an und gibt ihn frei.
if(!a.erneuern){
const nz=element('div','');nz.className='neuzugang';
const neuIst=/neuzugang/i.test(a.team||'')&&!auswahl.value;
nz.append(element('strong',neuIst?'Neuzugang':'Noch nicht im Kader?'),element('p',neuIst?'Steht noch nicht im Kader. Wähle die Mannschaft, Erste oder Zweite. Die App legt ihn mit Name und Geburtsdatum an und schaltet ihn frei.':'Mannschaft wählen und direkt freischalten.'));
const mannschaft=element('select','');mannschaft.setAttribute('aria-label','Mannschaft für den Neuzugang '+a.name);
// Die Mannschaft legt immer die Leitung fest, nie der Spieler (Albert, 15.12.2026): nichts vorgewählt.
mannschaft.append(new Option('Mannschaft wählen',''),new Option('1. Mannschaft','1'),new Option('2. Mannschaft','2'));mannschaft.value='';
const nzKnopf=element('button','Als Neuzugang aufnehmen');if(!neuIst)nzKnopf.className='leise';
nzKnopf.onclick=async()=>{
if(!mannschaft.value){korrigieren(mannschaft,'Bitte wähle zuerst die Mannschaft für '+a.name+'.');return;}
if(nzKnopf.dataset.sicher!=='1'){nzKnopf.dataset.sicher='1';nzKnopf.textContent=a.name+' in die '+(mannschaft.value==='2'?'Zweite':'Erste')+' aufnehmen?';return;}
await speichern('spielerstart_neuzugang',{p_id:a.id,p_team:mannschaft.value},a.name+' ist als Neuzugang im Kader und freigeschaltet.');
};
mannschaft.onchange=()=>{delete nzKnopf.dataset.sicher;nzKnopf.textContent='Als Neuzugang aufnehmen';};
nz.append(mannschaft,nzKnopf);karte.append(nz);
nz.hidden=!!auswahl.value;
auswahl.addEventListener('change',()=>{nz.hidden=!!auswahl.value;mannschaft.onchange();});
}
liste.append(karte);
if(a.id===ziel){
 karte.tabIndex=-1;
 karte.focus({preventScroll:true});
 if(karte.getBoundingClientRect().bottom<=innerHeight-12)window.scrollTo(0,0);
 else karte.scrollIntoView({block:'start'});
}
}
void zugangslinks();
}
try{
const leitung=/^#leitung(?:\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}))?$/i.exec(location.hash);
if(leitung){
 let konto;
 sb.auth?.onAuthStateChange?.((art,sitzung)=>{
  const id=sitzung?.user?.id;
  if(art==='SIGNED_OUT'||(konto&&id!==konto))leitungSperren();
  else if(id)konto=id;
 });
 window.addEventListener('pagehide',e=>{if(e.persisted)leitungSperren()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 await listePruefen(leitung[1]?.toLowerCase());return;
}
const zugang=new URLSearchParams(location.hash.slice(1)).get('z')||'';
if(/^[0-9a-f]{64}$/.test(zugang)){zugangsseite(zugang,new URLSearchParams(location.hash.slice(1)).get('m')==='1');return;}
if(location.hash==='#vergessen'){vergessenseite();return;}
$('zuvergessen').onclick=ev=>{ev.preventDefault();history.replaceState(null,'','#vergessen');vergessenseite();};
const kennung=new URLSearchParams(location.hash.slice(1)).get('e')||'';
const gueltig=x=>/^[0-9a-f]{20,80}$/.test(x);
async function einladen(token){
if(!gueltig(token))throw Error('Bitte füge deinen persönlichen Einladungslink ein.');
const {data,error}=await sb.rpc('app_einladung_start',{p_token:token});
if(error||!data?.ok||data.erledigt||data.art!=='spieler')throw Error('Diese Einladung ist nicht mehr offen. Du kannst direkt mit dem Formular weitermachen.');
sessionStorage.setItem('svbc_start_einladung',token);
$('name').value=data.name||'';$('team').value=data.team||'';$('transfer').hidden=true;
}
$('uebernehmen').onclick=async()=>{try{const u=new URL($('einladungslink').value);if(u.origin!==location.origin)throw Error('Bitte verwende die Vereinseinladung.');await einladen(u.searchParams.get('e')||new URLSearchParams(u.hash.slice(1)).get('e'));fehler();}catch(e){fehler(e.message);}};
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(!beleg&&ios&&!window.Capacitor?.isNativePlatform?.()&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone){ansicht('installation');
if(gueltig(kennung)){
$('einladung-mitnehmen').hidden=false;
$('kopieren').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);fehler('Kopiert. Jetzt kannst du die App installieren.');}catch{fehler('Kopiere den ursprünglichen Einladungslink aus deiner Nachricht.');}};
}return;}
if(location.hash==='#passwort'){$('erneuern').checked=true;fotoReset();$('erneuern').closest('details').open=true;}
$('zeigen').onchange=()=>{$('pass').type=$('zeigen').checked?'text':'password';};
if(samsung&&!nativ)$('samsung').hidden=false;
$('linkkopieren').onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+(zumPack?'?pack=696':''));fehler('Link kopiert. Öffne jetzt Chrome und füge ihn in die Adresszeile ein.');}catch{fehler('Kopieren hat nicht geklappt. Öffne Chrome und gib dort die Adresse dieser Seite ein.');}};
if(android&&!nativ&&!eigenstaendig)$('androidhilfe').hidden=false;
$('geb').max=new Date().toISOString().slice(0,10);
const vor=lesen('svbc_start_vor',sessionStorage);if(vor){if(vor.einladung)sessionStorage.setItem('svbc_start_einladung',vor.einladung);for(const f of ['name','mail','tel','geb','team'])$(f).value=vor[f]||'';sessionStorage.removeItem('svbc_start_vor');}
if(gueltig(kennung)&&!beleg){try{await einladen(kennung);}catch(e){fehler(e.message);}}
if(beleg){ansicht('warten');$('titel').textContent='Anfrage wird geladen';await wartestand();}else ansicht('antrag');
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&beleg)wartestand().catch(e=>fehler(e.message));});
}catch(e){fehler(e.message);}
})();
