  const off = hvOffeneAnzeigen(); if(off.length) L.push({ i:null, t:(off.length === 1 ? '1 Anzeige steht' : off.length + ' Anzeigen stehen') + ' noch nicht im Plan: ' + off.slice(0, 6).map(a => shpKurz(a.firma)).join(', ') + (off.length > 6 ? ' und weitere' : '') + '.' });
  return L; }
function hvHinweise(B){ const H = B.querySelector('#hvHin'); if(!H) return; const L = hvHinweisListe(), fehlt = (HV.d.anzeigen || []).filter(a => !a.bild).length, darf = !!HV.d.planen;
  H.innerHTML = `<section class="card hv-hin"><h3 class="sh-k">Vor dem Druck</h3>${L.length ? `<p class="sh-sub">${L.length === 1 ? 'Ein Punkt ist' : L.length + ' Punkte sind'} noch offen. Antippen springt zur Seite.</p><div class="hv-hl">${L.slice(0, 60).map(x => x.i == null ? `<div class="hv-hz"><span class="sh-pill gr">Heft</span><span>${hvE(x.t)}</span></div>` : `<button type="button" class="hv-hz" data-hv-hin="${x.i}"><span class="sh-pill warn">Seite ${x.i + 1}</span><span>${hvE(x.t)}</span></button>`).join('')}</div>` : '<p class="sh-sub">Alles da. Das Heft kann in den Druck.</p>'}
    ${darf && fehlt ? `<div class="sh-akt"><button type="button" class="btn ghost" id="hvViele">Druckvorlagen einlesen</button><input type="file" id="hvVieleF" accept="image/jpeg,image/png,image/webp" multiple hidden></div><p class="note">Mehrere Bilder auf einmal: Der Dateiname beginnt mit dem Namen der Firma. Was sich nicht zuordnen lässt, wird genannt.</p>` : ''}</section>`;
  H.querySelectorAll('[data-hv-hin]').forEach(b => b.onclick = () => (HV.d.planen ? hvWaehlen(+b.dataset.hvHin) : hvGeh(+b.dataset.hvHin)));
  const v = H.querySelector('#hvViele'), f = H.querySelector('#hvVieleF'); if(v && f){ v.onclick = () => f.click(); f.onchange = () => hvVieleVorlagen([...f.files]); }
  B.querySelectorAll('#hvLeiste [data-hv-geh]').forEach(b => b.classList.toggle('hin', hvWarn(+b.dataset.hvGeh).length > 0)); }

/* ---------- Druckvorlagen und Fotos hochladen ---------- */
function hvHochFehler(e){ const m = String((e && e.message) || e); return /row-level security|not authorized|unauthorized|403/i.test(m) ? 'Zum Hochladen fehlt dir das Recht. Das können die Leitung im Bereich Partner und die Redaktion.' : 'Hochladen hat nicht geklappt: ' + m; }
async function hvVorlageHoch(a, file){ const v = await hsBildKlein(file, 2600), pfad = 'anzeigen/' + a.id + '-' + Date.now().toString(36) + '.jpg';
  const up = await SVB.sb.storage.from('stadionheft').upload(pfad, v.blob, { contentType:'image/jpeg', upsert:false }); if(up.error) throw new Error(hvHochFehler(up.error));
  await shRpc('stadionheft_anzeige_bild', { p_id:a.id, p_pfad:pfad }); a.bild = pfad; await hsBildLaden('az:' + a.id, v.blob); HV.pf['az:' + a.id] = pfad; }
async function hvFotoHoch(file){ const v = await hsBildKlein(file, 2600), pfad = 'seiten/' + HV.heft + '/' + Date.now().toString(36) + '.jpg';
  const up = await SVB.sb.storage.from('stadionheft').upload(pfad, v.blob, { contentType:'image/jpeg', upsert:false }); if(up.error) throw new Error(hvHochFehler(up.error));
  await hsBildLaden('f:' + pfad, v.blob); HV.pf['f:' + pfad] = pfad; return pfad; }
async function hvVieleVorlagen(F){ const A = HV.d.anzeigen || [], ohne = [], B = shOrt(); let n = 0; if(!F.length) return;
  const finde = name => { const roh = name.replace(/\.[^.]+$/, ''), id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(roh); if(id){ const a = A.find(x => x.id === id[0].toLowerCase()); if(a) return a; }
    const k = hsNorm(roh); return A.filter(a => { const f = hsNorm(shpKurz(a.firma)); return f.length >= 4 && (k.startsWith(f) || k.includes(f)); }).sort((x, y) => hsNorm(shpKurz(y.firma)).length - hsNorm(shpKurz(x.firma)).length)[0] || null; };
  for(let i = 0; i < F.length; i++){ const a = finde(F[i].name); kToast(`Lese ein: ${i + 1} von ${F.length}`); if(!a){ ohne.push(F[i].name); continue; }
    try{ await hvVorlageHoch(a, F[i]); n++; }catch(e){ ohne.push(F[i].name + ' (' + e.message + ')'); } }
  hvNeuZeichnen(); if(B) hvLeiste(B);
  svModal(`<div class="mhead"><div><h2 style="margin:0">Druckvorlagen eingelesen</h2><div class="msub">${n} von ${F.length} zugeordnet</div></div></div>${ohne.length ? `<p class="note">Nicht zugeordnet:</p><ul class="hv-ul">${ohne.slice(0, 40).map(x => `<li>${hvE(x)}</li>`).join('')}</ul>` : '<p class="note">Alle Bilder haben ihre Anzeige gefunden.</p>'}<div class="pz-tc-dlgk"><button type="button" class="btn" id="hvVOk">Fertig</button></div>`).querySelector('#hvVOk').onclick = () => closeOverlay(); }

/* ---------- Seite bearbeiten ---------- */
function hvGeaendert(){ if(HV.ed == null || !HV.entwurf) return false; return JSON.stringify(hvSauber(HV.entwurf)) !== JSON.stringify(hvSauber(HV.d.seiten[HV.ed].daten || {})); }
// Vor dem Weggehen sichern. false heißt: es hat nicht geklappt, hierbleiben.
async function hvVerlassen(){ if(HV.ed == null) return true; if(hvGeaendert() && !(await hvSpeichern(true))) return false; HV.ed = null; HV.entwurf = null; return true; }
async function hvWaehlen(i){ if(!HV.d.planen){ return hvGeh(i); } if(HV.ed === i) return; if(!(await hvVerlassen())) return;
  const s = HV.d.seiten[i]; HV.vAuto = (HV.C && HV.C.V || [])[i] || null; HV.ed = i; HV.i = i; HV.entwurf = JSON.parse(JSON.stringify(s.daten || {}));
  // Dauerseiten fangen mit dem Stand aus dem letzten Heft an
  if(!Object.keys(HV.entwurf).length && (s.typ === 'training' || s.typ === 'impressum') && (HV.auto.vorlage || {})[s.typ]) HV.entwurf = JSON.parse(JSON.stringify(HV.auto.vorlage[s.typ]));
  hvSetzen(); const B = shOrt(); if(!B) return; hvBuch(B); hvEditor(B); hvBilder();
  const ed = B.querySelector('#hvEd'); if(ed && innerWidth < 900) try{ B.querySelector('.hv-buehne').scrollIntoView({ block:'start', behavior:'smooth' }); }catch(e){} }
async function hvSpeichern(still){ const i = HV.ed, s = HV.d.seiten[i], d = hvSauber(HV.entwurf); if(!d.text) delete d.ki;
  try{ await shRpc('stadionheft_seite_inhalt', { p_id:s.id, p_daten:d }); s.daten = d; HV.entwurf = JSON.parse(JSON.stringify(d)); if(!still) kToast('Seite ist gespeichert.'); hvSetzen(); HV.vAuto = (HV.C.V || [])[i] || null; return true; }
  catch(e){ kToast(e.message); return false; } }
function hvEdZu(){ HV.ed = null; HV.entwurf = null; hvSetzen(); const B = shOrt(); if(B){ const ed = B.querySelector('#hvEd'); if(ed){ ed.hidden = true; ed.innerHTML = ''; } B.querySelector('#hvHaupt').classList.remove('mit'); hvBuch(B); hvLeiste(B); hvHinweise(B); } }
function hvSpielText(g){ return hsTagKurz(g.d) + ' ' + g.heim + ' - ' + g.gast + ' ' + g.th + ':' + g.tg; }
function hvZeilenText(Z){ return (Z || []).map(z => [z.m, z.z, z.o, z.t].map(x => String(x || '').replace(/\s*\n\s*/g, ', ')).join('; ').replace(/(; )+$/, '')).join('\n'); }
function hvZeilenLesen(t){ return String(t || '').split('\n').map(l => l.split(';').map(x => x.trim())).filter(p => p[0]).map(p => ({ m:p[0], z:p[1] || '', o:p[2] || '', t:p.slice(3).join('; ') })); }
function hvExtraText(E){ return (E || []).map(e => [hsDatum(e.d), e.t, e.u].filter(Boolean).join('; ')).join('\n'); }
function hvExtraLesen(t){ return String(t || '').split('\n').map(l => l.split(';').map(x => x.trim())).map(p => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(p[0] || ''); return m && p[1] ? { d:`${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`, t:p[1], u:p.slice(2).join('; ') } : null; }).filter(Boolean); }

function hvEditor(B){ const ed = B.querySelector('#hvEd'), i = HV.ed, s = HV.d.seiten[i], d = HV.entwurf, T = SHP_TYP[s.typ] || SHP_TYP.frei, v = (HV.C.V || [])[i] || {}, fort = (HV.C.fort || {})[i]; if(!ed) return;
  B.querySelector('#hvHaupt').classList.add('mit'); ed.hidden = false;
  const feld = (k, name, opt) => { opt = opt || {}; return `<label class="field${opt.cls ? ' ' + opt.cls : ''}"><span>${name}${opt.hilfe ? ` <small>${opt.hilfe}</small>` : ''}</span>${opt.lang ? `<textarea data-hv-f="${k}" rows="${opt.lang}" maxlength="${opt.max || 12000}">${hvE(opt.wert != null ? opt.wert : d[k])}</textarea>` : `<input data-hv-f="${k}" maxlength="${opt.max || 160}" value="${hvE(d[k])}" autocomplete="off">`}</label>`; };
  const foto = name => `<div class="hv-foto"><span class="hv-fl">${name}</span>${d.foto ? `<span class="sh-pill ok">Foto ist da</span><button type="button" class="btn ghost sh-kn" id="hvFotoWeg">Foto entfernen</button>` : ''}<button type="button" class="btn ghost sh-kn" id="hvFotoB">${d.foto ? 'Anderes Foto' : 'Foto wählen'}</button><input type="file" id="hvFotoF" accept="image/jpeg,image/png,image/webp" hidden></div>${d.foto && s.typ !== 'titel' ? feld('bu', 'Bildunterschrift', { max:200 }) : ''}`;
  const anz = id => { const a = id && (HV.d.anzeigen || []).find(x => x.id === id); return a ? `<div class="hv-foto"><span class="hv-fl">${hvE(shpKurz(a.firma))}<small>${a.groesse === '1/1' ? 'ganze Seite' : 'halbe Seite'}</small></span><span class="sh-pill ${a.bild ? 'ok' : 'warn'}">${a.bild ? 'Druckvorlage ist da' : 'Druckvorlage fehlt'}</span><button type="button" class="btn ghost sh-kn" data-hv-vl="${a.id}">${a.bild ? 'Ersetzen' : 'Hochladen'}</button></div>` : ''; };
  let innen = '';
  if(fort != null && !Object.keys(hvSauber(d)).length) innen += `<p class="note">Hier läuft der Text von Seite ${fort.von + 1} weiter. Wenn du hier selbst etwas einträgst, wird es eine eigene Seite.</p>`;
  if(s.typ === 'titel') innen += `<p class="note">Von selbst steht hier das nächste Heimspiel. Mit einer eigenen Zeile ersetzt du es.</p>` + feld('kopf', 'Eigene Zeile', { hilfe:'statt des Heimspiels' }) + feld('dach', 'Kleine Zeile darüber') + feld('vorspann', 'Zeile darunter', { lang:2, max:300 }) + foto('Titelbild');
  else if(s.typ === 'inhalt') innen += `<p class="note">Das Verzeichnis baut sich aus den Überschriften der Seiten.</p>` + feld('kopf', 'Überschrift', { hilfe:'sonst: In diesem Heft' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + feld('text', 'Begrüßung', { lang:7, hilfe:'steht rechts im Kasten' });
  else if(s.typ === 'erste' || s.typ === 'zweite'){ const G = ((HV.auto.spiele || {})[v.sub || (s.typ === 'erste' ? 'A' : 'D2')] || []), jetzt = v.auto ? (v.art === 'bericht' && v.g ? 'Spielbericht ' + hvSpielText(v.g) : v.art === 'ergebnisse' ? 'Ergebnisse im Überblick' : v.art === 'vorschau' ? 'Die nächsten Spiele' : 'freie Seite') : '';
    innen += `<label class="field"><span>Was zeigt die Seite?</span><select data-hv-f="art"><option value="">Von selbst${jetzt ? ' (jetzt: ' + hvE(jetzt) + ')' : ''}</option><option value="bericht"${d.art === 'bericht' ? ' selected' : ''}>Spielbericht</option><option value="ergebnisse"${d.art === 'ergebnisse' ? ' selected' : ''}>Ergebnisse im Überblick</option><option value="vorschau"${d.art === 'vorschau' ? ' selected' : ''}>Die nächsten Spiele</option><option value="text"${d.art === 'text' ? ' selected' : ''}>Freier Beitrag</option></select></label>`
      + `<label class="field" id="hvSpielF"${d.art === 'bericht' ? '' : ' hidden'}><span>Welches Spiel?</span><select data-hv-f="spiel"><option value="">bitte wählen</option>${G.map(g => `<option value="${hvE(g.id)}"${d.spiel === g.id ? ' selected' : ''}>${hvE(hvSpielText(g))}</option>`).join('')}</select>${G.length ? '' : '<small>Seit dem letzten Heft gibt es noch keine Spiele mit Ergebnis.</small>'}</label>`
      + feld('dach', 'Kleine Zeile darüber') + feld('kopf', 'Überschrift') + feld('vorspann', 'Vorspann', { lang:2, max:500 }) + feld('text', 'Text', { lang:10, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + foto('Foto')
      + ((d.art || v.art) === 'bericht' ? `<label class="sh-schalter"><input type="checkbox" data-hv-c="zeigen"${d.zeigen === 'ohne' ? '' : ' checked'}><span><b>Aufstellung zeigen</b><small>steht unten auf der Seite, kommt aus dem Spielbericht</small></span></label>` : ''); }
  else if(s.typ === 'tabelle') innen += `<label class="field"><span>Welche Tabellen?</span><select data-hv-f="welche"><option value="">Beide</option><option value="A"${d.welche === 'A' ? ' selected' : ''}>Nur ${HS_LIGA.A}</option><option value="D2"${d.welche === 'D2' ? ' selected' : ''}>Nur ${HS_LIGA.D2}</option></select></label>` + feld('text', 'Anmerkung unter der Tabelle', { lang:3, max:600 }) + `<p class="note">Die Tabellen kommen aus dem Daten-Update${HV.auto.tabelle_stand ? ', Stand ' + hvE(hsDatum(HV.auto.tabelle_stand)) : ''}.</p>`;
  else if(s.typ === 'termine'){ const E = HV.auto.termine || [], weg = new Set(d.weg || []);
    innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Termine' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + `<p class="note">Heimspiele und öffentliche Termine aus dem Kalender stehen von selbst da. Sitzungen und Internes kommen nicht ins Heft.</p>`
      + (E.length ? `<div class="hv-liste">${E.map(e => `<label class="sh-schalter"><input type="checkbox" data-hv-weg="${hvE(e.id)}"${weg.has(e.id) ? '' : ' checked'}><span><b>${hvE(e.titel)}</b><small>${hvE(hsTagKurz(e.d))}${e.ort ? ' · ' + hvE(e.ort) : ''}</small></span></label>`).join('')}</div>` : '')
      + feld('extra', 'Weitere Termine', { lang:4, wert:hvExtraText(d.extra), hilfe:'je Zeile: 24.12.2026; Titel; Zusatz' }); }
  else if(s.typ === 'training') innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Trainingszeiten' }) + feld('vorspann', 'Vorspann', { lang:2, max:400 }) + feld('zeilen', 'Zeiten', { lang:12, wert:hvZeilenText(d.zeilen), hilfe:'je Zeile: Mannschaft; Zeiten; Ort; Trainer' }) + feld('text', 'Hinweis darunter', { lang:2, max:500 }) + `<p class="note">Das nächste Heft übernimmt diese Liste.</p>`;
  else if(s.typ === 'impressum') innen += feld('kopf', 'Überschrift', { hilfe:'sonst: Impressum' }) + feld('text', 'Text', { lang:12, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + `<p class="note">Die Liste der Partner im Heft steht von selbst daneben. Das nächste Heft übernimmt den Text.</p>`;
  else if(s.typ === 'anzeige' || s.typ === 'anzeigen') innen += (anz(s.a) + anz(s.b) || '<p class="note">Für diese Seite ist noch keine Anzeige gewählt.</p>') + `<p class="note">Welche Anzeige hier steht, legst du unter „Seiten planen“ fest.</p>`;
  else innen += feld('dach', 'Kleine Zeile darüber') + feld('kopf', 'Überschrift') + feld('vorspann', 'Vorspann', { lang:2, max:500 }) + feld('text', 'Text', { lang:10, hilfe:'Jede Zeile ist ein Absatz. ## davor macht eine Zwischenüberschrift.' }) + foto('Foto') + (s.a ? anz(s.a) : '');
  const text = s.typ !== 'anzeige' && s.typ !== 'anzeigen';
  // Vorschlag der KI: Spielbericht, Vorschau, Begrüßung aus den Daten der App; freie Beiträge werden nur geglättet
  const kiSorte = s.typ === 'inhalt' ? 'gruss' : (s.typ === 'erste' || s.typ === 'zweite') ? 'spiel' : HS_TEXT.includes(s.typ) ? 'frei' : null;
  if(kiSorte) innen += `<div class="hv-ki" id="hvKiB"><b>${kiSorte === 'frei' ? 'Text glätten lassen' : 'Text vorschlagen lassen'}</b><small>${kiSorte === 'frei' ? 'Die KI bringt deinen Text sprachlich in Ordnung. Inhalt, Namen und Zahlen bleiben.' : kiSorte === 'gruss' ? 'Die KI schreibt eine Begrüßung aus dem Heimspiel und den letzten Ergebnissen.' : 'Die KI schreibt aus Ergebnis, Toren, Aufstellung und Tabelle. Mehr weiß sie nicht. Was du dazuschreibst, kommt in den Text.'}</small>
      ${kiSorte === 'frei' ? '' : `<label class="field"><span>Stichworte <small>${kiSorte === 'gruss' ? 'was in die Begrüßung soll' : 'Wetter, Szenen, Stimmen, Besonderes'}</small></span><textarea id="hvStich" rows="2" maxlength="1500">${hvE(HV.stich[s.id] || '')}</textarea></label>`}
      ${kiSorte === 'spiel' ? '<label class="field"><span>Länge</span><select id="hvLaenge"><option value="kurz">kurz</option><option value="mittel" selected>mittel</option><option value="lang">lang</option></select></label>' : ''}
      <button type="button" class="btn ghost" id="hvKi">${kiSorte === 'frei' ? 'Text glätten' : 'Text vorschlagen'}</button></div>`;
  if(d.ki && d.text) innen += `<label class="sh-schalter hv-kip"><input type="checkbox" id="hvKiOk"${d.ki === 'ok' ? ' checked' : ''}><span><b>Text geprüft</b><small>Der Text stammt aus einem Vorschlag der KI. Hake ab, wenn du ihn gelesen und wo nötig geändert hast.</small></span></label>`;
  ed.innerHTML = `<div class="card hv-edk"><div class="hv-edh"><div><h3>Seite ${i + 1}</h3><span class="sh-pill gr">${hvE(T[0])}</span></div><button type="button" class="btn ghost sh-kn" id="hvEdZu">Schließen</button></div>
    <div class="sh-form hv-form">${innen}</div><input type="file" id="hvVlF" accept="image/jpeg,image/png,image/webp" hidden>
    <div class="hv-warn" id="hvEdWarn"></div>
    <div class="sh-akt">${text ? '<button type="button" class="btn" id="hvEdOk">Speichern</button>' : ''}<button type="button" class="btn ghost" id="hvEdVor"${i <= 0 ? ' disabled' : ''}>Seite davor</button><button type="button" class="btn ghost" id="hvEdNach"${i >= HV.d.seiten.length - 1 ? ' disabled' : ''}>Nächste Seite</button></div></div>`;
  const frisch = (neuBauen) => { clearTimeout(HV.zeit); HV.zeit = setTimeout(() => { hvSetzen(); hvBuch(B); hvEdWarn(B); hvHinweise(B); if(neuBauen) hvEditor(B); }, neuBauen ? 0 : 220); };
  // Schreibt jemand auf eine Seite, die von selbst ein Spiel zeigt, bleibt die Seite bei diesem Spiel
  const fest = () => { const va = HV.vAuto; if(d.art || !va || !va.auto || va.leer) return; d.art = va.art; if(va.art === 'bericht' && va.g) d.spiel = va.g.id;
    const sa = ed.querySelector('[data-hv-f="art"]'), ss = ed.querySelector('[data-hv-f="spiel"]'), sf = ed.querySelector('#hvSpielF'); if(sa) sa.value = d.art; if(ss && d.spiel) ss.value = d.spiel; if(sf) sf.hidden = d.art !== 'bericht'; };
  ed.querySelectorAll('[data-hv-f]').forEach(el => { const k = el.dataset.hvF, tun = () => { if(k !== 'art' && k !== 'spiel') fest();
      if(k === 'zeilen') d.zeilen = hvZeilenLesen(el.value); else if(k === 'extra') d.extra = hvExtraLesen(el.value); else d[k] = el.value; if(k === 'art' && d.art !== 'bericht') delete d.spiel; frisch(k === 'art'); };
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', tun); });
  ed.querySelectorAll('[data-hv-c]').forEach(el => el.onchange = () => { if(el.checked) delete d.zeigen; else d.zeigen = 'ohne'; frisch(); });
  ed.querySelectorAll('[data-hv-weg]').forEach(el => el.onchange = () => { const W = new Set(d.weg || []); if(el.checked) W.delete(el.dataset.hvWeg); else W.add(el.dataset.hvWeg); d.weg = [...W]; frisch(); });
  const fb = ed.querySelector('#hvFotoB'), ff = ed.querySelector('#hvFotoF'); if(fb && ff){ fb.onclick = () => ff.click();
    ff.onchange = async () => { const f = ff.files[0]; if(!f) return; fb.disabled = true; fb.textContent = 'Lädt hoch …'; try{ d.foto = await hvFotoHoch(f); fest(); }catch(e){ kToast(e.message); } frisch(true); }; }
  const fw = ed.querySelector('#hvFotoWeg'); if(fw) fw.onclick = () => { delete d.foto; delete d.bu; frisch(true); };
  const vf = ed.querySelector('#hvVlF'); let ziel = null; ed.querySelectorAll('[data-hv-vl]').forEach(b => b.onclick = () => { ziel = (HV.d.anzeigen || []).find(a => a.id === b.dataset.hvVl); vf.click(); });
  vf.onchange = async () => { const f = vf.files[0]; if(!f || !ziel) return; kToast('Lädt hoch …'); try{ await hvVorlageHoch(ziel, f); kToast('Druckvorlage ist da.'); }catch(e){ kToast(e.message); } hvSetzen(); hvBuch(B); hvHinweise(B); hvEditor(B); };
  const st = ed.querySelector('#hvStich'); if(st) st.oninput = () => { HV.stich[s.id] = st.value; };
  const kok = ed.querySelector('#hvKiOk'); if(kok) kok.onchange = () => { d.ki = kok.checked ? 'ok' : 'offen'; frisch(); };
  const kb = ed.querySelector('#hvKi'); if(kb) kb.onclick = () => hvKiHolen(B, kiSorte, fest, frisch);
  ed.querySelector('#hvEdZu').onclick = () => hvVerlassen().then(ok => { if(ok) hvEdZu(); });
  const ok = ed.querySelector('#hvEdOk'); if(ok) ok.onclick = async () => { ok.disabled = true; if(await hvSpeichern()){ hvBuch(B); hvLeiste(B); hvHinweise(B); hvEditor(B); } else ok.disabled = false; };
  ed.querySelector('#hvEdVor').onclick = () => hvWaehlen(i - 1); ed.querySelector('#hvEdNach').onclick = () => hvWaehlen(i + 1);
  hvEdWarn(B); }
function hvEdWarn(B){ const w = B.querySelector('#hvEdWarn'); if(!w || HV.ed == null) return; const L = hvWarn(HV.ed), lang = L.some(t => /zu lang/.test(t));
  w.innerHTML = L.map(t => `<p class="hv-wz">${hvE(t)}</p>`).join('') + (lang ? '<button type="button" class="btn ghost sh-kn" id="hvRest">Leere Seite dahinter einfügen</button>' : '');
  const r = w.querySelector('#hvRest'); if(r) r.onclick = () => hvSeiteDahinter(); }
// Eine leere Seite derselben Sorte hinter die aktuelle: dort läuft der Text weiter
async function hvSeiteDahinter(){ const i = HV.ed; if(i == null || !(await hvSpeichern(true))) return; const S = HV.d.seiten, L = S.map(s => ({ id:s.id, typ:s.typ, titel:s.titel || '', a:s.a || '', b:s.b || '', fest:!!s.fest }));
  L.splice(i + 1, 0, { id:'', typ:S[i].typ, titel:'', a:'', b:'', fest:false });
  try{ await shRpc('stadionheft_plan_setzen', { p_heft:HV.heft, p_seiten:L }); HV.ed = null; HV.entwurf = null; HV.d = null; await hvLaden(); const B = shOrt(); if(B){ hvMalen(B); hvWaehlen(i); } kToast('Seite ist dazu. Der Text läuft dort weiter.'); }
  catch(e){ kToast(e.message); } }

/* ---------- Vorschlag der KI ---------- */
// Was die Seite gerade zeigt, entscheidet über die Aufgabe: Spielbericht, Vorschau, Begrüßung oder Glätten
function hvKiAuftrag(sorte){ const i = HV.ed, s = HV.d.seiten[i], d = HV.entwurf, v = HV.vAuto || {}, B = { heft:HV.heft, titel:HV.d.heft.titel, stichworte:HV.stich[s.id] || '' };
  if(sorte === 'gruss') return Object.assign(B, { art:'gruss' });
  if(sorte === 'spiel'){ const a = d.art || (v.auto && !v.leer ? v.art : ''), spiel = d.spiel || (v.auto && v.g ? v.g.id : '');
    if(a === 'bericht' && spiel) return Object.assign(B, { art:'bericht', spiel, laenge:(document.getElementById('hvLaenge') || {}).value || 'mittel' });
    if(a === 'bericht') return { fehler:'Wähle erst das Spiel, zu dem der Text gehört.' };
    if(a === 'vorschau') return Object.assign(B, { art:'vorschau', team:s.typ === 'zweite' ? 'D2' : 'A' }); }
  if(String(d.text || '').trim().length < 40) return { fehler:sorte === 'spiel' ? 'Für einen freien Beitrag schreibst du erst selbst. Die KI glättet ihn dann.' : 'Schreib erst deinen Text. Die KI glättet ihn dann.' };
  return { heft:HV.heft, art:'glaetten', text:d.text, kopf:d.kopf || '' }; }
async function hvKiHolen(B, sorte, fest, frisch){ const auf = hvKiAuftrag(sorte), kb = B.querySelector('#hvKi'); if(auf.fehler){ kToast(auf.fehler); return; } if(!kb || kb.disabled) return;
  const alt = kb.textContent; kb.disabled = true; kb.textContent = 'Schreibt …';
  try{ const { data, error } = await SVB.sb.functions.invoke('heft-ki', { body:auf }); let r = data;
    if(error){ try{ r = await error.context.json(); }catch(e){ r = null; } }
    if(!r || !r.ok){ kToast((r && r.error) || 'Der KI-Assistent ist gerade nicht erreichbar.'); return; }
    hvKiDialog(B, r, sorte, fest, frisch); }
  catch(e){ kToast('Der KI-Assistent ist gerade nicht erreichbar.'); }
  finally{ const k = B.querySelector('#hvKi'); if(k){ k.disabled = false; k.textContent = alt; } } }
function hvKiDialog(B, r, sorte, fest, frisch){ const d = HV.entwurf, i = HV.ed, glatt = r.art === 'glaetten', ersetzt = !glatt && String(d.text || '').trim().length > 0;
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">${glatt ? 'Dein Text, geglättet' : 'Vorschlag der KI'}</h2><div class="msub">Seite ${i + 1}</div></div></div>
    <div class="hv-kiv" id="hvKiV">${r.kopf ? `<h3>${hvE(r.kopf)}</h3>` : ''}${r.vorspann ? `<p class="hv-kivs">${hvE(r.vorspann)}</p>` : ''}${String(r.text).split('\n').filter(Boolean).map(z => /^## /.test(z) ? `<h4>${hvE(z.slice(3))}</h4>` : `<p>${hvE(z)}</p>`).join('')}</div>
    ${r.hinweis ? `<p class="note"><b>Hinweis der KI:</b> ${hvE(r.hinweis)}</p>` : ''}
    <p class="note">${glatt ? 'Inhalt, Namen und Zahlen sollten gleich geblieben sein. Lies bitte gegen.' : 'Der Vorschlag nutzt nur, was in der App steht, und deine Stichworte. Lies ihn, bevor er ins Heft geht.'}${ersetzt ? ' Übernehmen ersetzt deinen bisherigen Text.' : ''}</p>
    <div class="pz-tc-dlgk"><button type="button" class="btn" id="hvKiJa">Übernehmen</button><button type="button" class="btn ghost" id="hvKiNeu">Noch einmal</button><button type="button" class="btn ghost" id="hvKiNein">Verwerfen</button></div>`);
  M.querySelector('#hvKiNein').onclick = () => closeOverlay();
  M.querySelector('#hvKiNeu').onclick = () => { closeOverlay(); hvKiHolen(B, sorte, fest, frisch); };
  M.querySelector('#hvKiJa').onclick = () => { closeOverlay(); if(HV.ed !== i) return; fest();
    if(r.kopf && !(glatt && d.kopf)) d.kopf = r.kopf; if(r.vorspann) d.vorspann = r.vorspann; d.text = r.text; d.ki = 'offen'; frisch(true); kToast('Übernommen. Bitte lesen und „Text geprüft“ abhaken.'); }; }

/* ---------- Druckdatei ---------- */
function hvDateiName(){ const m = /^(\d{4})-(\d{2})/.exec(HV.d.heft.monat || HV.d.heft.erscheint || ''); return 'Doppelpass_' + (m ? m[1] + '-' + m[2] : 'Heft') + '.pdf'; }
function hvDruckDialog(){ const L = hvHinweisListe(), h = HV.d.heft, n = HV.d.seiten.length;
  const M = svModal(`<div class="mhead"><div><h2 style="margin:0">Druckdatei</h2><div class="msub">${hvE(h.titel)} · ${n} Seiten</div></div></div>
    ${h.status !== 'freigegeben' && h.status !== 'gedruckt' ? '<p class="note">Das Heft ist noch nicht freigegeben. Zum Ansehen und Prüfen kannst du die Datei trotzdem schreiben.</p>' : ''}
    ${L.length ? `<p class="note"><b>${L.length === 1 ? 'Ein Punkt ist' : L.length + ' Punkte sind'} noch offen:</b></p><ul class="hv-ul">${L.slice(0, 8).map(x => `<li>${x.i == null ? '' : 'Seite ' + (x.i + 1) + ': '}${hvE(x.t)}</li>`).join('')}${L.length > 8 ? `<li>und ${L.length - 8} weitere</li>` : ''}</ul>` : '<p class="note">Alles da. Das Heft kann in den Druck.</p>'}
    <label class="sh-schalter"><input type="checkbox" id="hvBeschnitt"><span><b>Mit 3 mm Beschnitt rundum</b><small>für randlosen Druck. Die Druckerei sagt, ob sie das braucht.</small></span></label>
    <p class="note" id="hvDStand" aria-live="polite">Die Datei hat das Format A4, alle Schriften sind eingebettet.</p>
    <div class="pz-tc-dlgk"><button type="button" class="btn" id="hvDOk">Druckdatei schreiben</button><button type="button" class="btn ghost" id="hvDAb">Abbrechen</button></div>`);
  M.querySelector('#hvDAb').onclick = () => closeOverlay();
  M.querySelector('#hvDOk').onclick = async () => { const b = M.querySelector('#hvDOk'), st = M.querySelector('#hvDStand'), rand = M.querySelector('#hvBeschnitt').checked; b.disabled = true;
    try{ st.textContent = 'Lade die Bilder …'; await hvBilder(); hvSetzen(); const blob = await hsPdf(HV.P, { beschnitt:rand, titel:h.titel, schritt:(a, z) => { st.textContent = `Schreibe Seite ${a} von ${z} …`; } });
      closeOverlay(); await svdSichern(blob, hvDateiName()); }
    catch(e){ st.textContent = 'Das hat nicht geklappt: ' + (e.message || e); b.disabled = false; } }; }

(function(){ try{ const s=document.createElement('style'); s.id='svm106css'; s.textContent="/* 0.99.31: Stadionheft, Vorschau zum Blättern und Seiten bearbeiten (svm105.js, svm106.js) */\n.hs-svg{display:block;width:100%;height:auto;}\n.hs-svg text{font-kerning:none;font-variant-ligatures:none;white-space:pre;}\n.hv-kopf h2{margin:0 0 2px;font-size:20px;font-weight:800;letter-spacing:-.02em;color:var(--ink);}\n.hv-haupt{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start;margin:14px 0;}\n.hv-buehne{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:8px;align-items:center;}\n.hv-nav{width:44px;height:64px;border-radius:12px;border:1px solid var(--line);background:rgba(148,163,196,.1);color:var(--ink);font-size:30px;line-height:1;font-family:inherit;cursor:pointer;display:grid;place-items:center;padding:0 0 4px;}\n.hv-nav:disabled{opacity:.3;cursor:default;}\n.hv-nav:focus-visible,.hv-seite:focus-visible,.hv-ch:focus-visible,.hv-hz:focus-visible{outline:3px solid var(--brand);outline-offset:2px;}\n.hv-buch{position:relative;display:grid;grid-template-columns:1fr 1fr;max-width:min(1040px,calc((100vh - 250px) * 1.414));min-width:280px;width:100%;margin:0 auto;perspective:2400px;touch-action:pan-y;-webkit-user-select:none;user-select:none;\n  filter:drop-shadow(0 18px 30px rgba(6,10,26,.45));}\n.hv-buch.einzel{grid-template-columns:1fr;max-width:min(560px,max(300px,calc((100vh - 190px) * .707)));}\n.hv-seite{position:relative;aspect-ratio:210/297;background:#fff;overflow:hidden;min-width:0;}\n.hv-seite[data-i]{cursor:pointer;}\n.hv-seite.leer{background:transparent;}\n.hv-seite.li::after,.hv-seite.re::after{content:\"\";position:absolute;top:0;bottom:0;width:5%;pointer-events:none;}\n.hv-seite.li::after{right:0;background:linear-gradient(to right,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hv-buch:not(.einzel) .hv-seite.re::after{left:0;background:linear-gradient(to left,rgba(20,24,40,0),rgba(20,24,40,.16));}\n.hv-seite.leer::after{display:none;}\n.hv-seite.wahl{outline:3px solid var(--brand);outline-offset:3px;}\n.hv-blatt{position:absolute;top:0;bottom:0;width:50%;transform-style:preserve-3d;z-index:3;}\n.hv-blatt.vor{left:50%;transform-origin:left center;}\n.hv-blatt.rueck{left:0;transform-origin:right center;}\n.hv-bv,.hv-bh{position:absolute;inset:0;background:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;}\n.hv-bh{transform:rotateY(180deg);}\n.hv-bh:empty{background:transparent;}\n.hv-wo{text-align:center;font-size:13.5px;font-weight:650;color:var(--ink2);margin:12px 0 8px;font-variant-numeric:tabular-nums;}\n.hv-leiste{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;}\n.hv-ch{position:relative;min-width:34px;height:40px;border-radius:7px;border:1.5px solid #cfd3dc;background:#fff;color:#2a3146;font:inherit;font-size:12.5px;font-weight:750;font-variant-numeric:tabular-nums;cursor:pointer;padding:0 4px;}\n.hv-ch.ti{background:#1b2235;border-color:#1b2235;color:#fff;}\n.hv-ch.be{background:#eaf0fd;border-color:#a9bdf0;}\n.hv-ch.ju{background:#e4f5ea;border-color:#9fd3b0;}\n.hv-ch.az{background:#fdeede;border-color:#e3a36c;color:#8f3d0a;}\n.hv-ch.on{outline:3px solid var(--brand);outline-offset:1px;}\n.hv-ch.hin::after{content:\"\";position:absolute;right:-4px;top:-4px;width:10px;height:10px;border-radius:50%;background:#e8930c;border:2px solid var(--bg,#05070c);}\n.hv-hin .sh-sub{margin-bottom:10px!important;}\n.hv-hl{display:flex;flex-direction:column;gap:2px;}\n.hv-hz{display:grid;grid-template-columns:86px minmax(0,1fr);gap:10px;align-items:center;min-height:44px;padding:6px 8px;border-radius:10px;border:0;background:none;color:var(--ink);font:inherit;font-size:14px;line-height:1.35;text-align:left;}\nbutton.hv-hz{cursor:pointer;}\nbutton.hv-hz:hover{background:rgba(148,163,196,.1);}\n.hv-hz .sh-pill{justify-self:start;}\n.hv-ul{margin:0 0 12px;padding-left:20px;font-size:14px;line-height:1.5;color:var(--ink2);}\n.hv-edk{margin:0;}\n.hv-edh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;}\n.hv-edh h3{margin:0 0 4px;font-size:19px;font-weight:800;color:var(--ink);}\n.hv-form{grid-template-columns:minmax(0,1fr)!important;}\n.hv-form textarea{resize:vertical;line-height:1.45;padding-top:10px;padding-bottom:10px;}\n.hv-form .note{margin:0;}\n.hv-foto{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line);}\n.hv-fl{flex:1 1 130px;font-size:14px;font-weight:700;color:var(--ink);}\n.hv-fl small{display:block;font-size:12.5px;font-weight:500;color:var(--ink2);}\n.hv-liste{border-top:1px solid var(--line);}\n.hv-wz{margin:0 0 8px;padding:9px 12px;border-radius:10px;background:rgba(245,158,11,.14);color:var(--warn);font-size:13.5px;line-height:1.4;}\n.hv-ki{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;border:1px dashed var(--line);background:rgba(148,163,196,.07);}\n.hv-ki > b{font-size:14.5px;color:var(--ink);}\n.hv-ki > small{font-size:12.5px;line-height:1.45;color:var(--ink2);}\n.hv-ki .btn{min-height:46px;}\n.hv-kip{border-top:1px solid var(--line);}\n.hv-kiv{max-height:46vh;overflow:auto;padding:14px 16px;margin:0 0 12px;border-radius:12px;background:#fff;color:#15171c;border:1px solid #d3d8e3;}\n.hv-kiv h3{margin:0 0 8px;font-size:19px;line-height:1.2;font-weight:800;color:#15171c;}\n.hv-kiv h4{margin:12px 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#263d8f;}\n.hv-kiv p{margin:0 0 8px;font-size:14.5px;line-height:1.5;color:#15171c;}\n.hv-kiv p.hv-kivs{font-weight:700;}\n@media (min-width:900px){\n  .hv-haupt.mit{grid-template-columns:minmax(0,1fr) minmax(340px,400px);}\n  .hv-haupt.mit .hv-ed{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;border-radius:16px;}\n}\n@media (max-width:560px){\n  .hv-buehne{grid-template-columns:minmax(0,1fr);}\n  .hv-buehne .hv-nav{display:none;}\n  .hv-hz{grid-template-columns:minmax(0,1fr);gap:4px;}\n}\n@media (prefers-reduced-motion:reduce){ .hv-blatt{display:none;} }\n/* Das Stadionheft auf einem eigenen Blatt über der App (für die Redaktion ohne den Bereich Partner).\n   Liegt über Leiste und Seitenmenü (45, 50), aber unter den Dialogen (.overlay hat 60), sonst wären die nicht zu sehen. */\n.sh-voll{position:fixed;inset:0;z-index:55;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#05070c);padding:calc(10px + env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));}\n.sh-vollk{display:flex;justify-content:space-between;align-items:center;gap:12px;max-width:1180px;margin:0 auto 12px;}\n.sh-vollk b{font-size:17px;font-weight:800;color:var(--ink);}\n.sh-vollk .btn{min-height:44px;}\n.sh-vollb{max-width:1180px;margin:0 auto;}\nhtml.sh-vollan{overflow:hidden;}\n"; document.head.appendChild(s); }catch(e){} })();
/* =====================================================================
   Beta 0.99.33 · Startseite nach dringend und wichtig
   Albert, 14.11.2026: „Die erste Seite ist vor allem für die Abteilungsleitung zu voll. Für jede Rolle prüfen, was dort dringend
   und wichtig ist, der Rest weg oder nach unten. Die Abteilungsleitung braucht keine neuen Scouting-Berichte und Scores, das gehört
   zur Seniorenabteilung und zur Kaderentwicklung.“
   Ordnung für alle Rollen, von oben nach unten:
     1. Wartet auf dich   dringend und wichtig: offene Fragen, Freigaben, überfällige To-dos, eigene Einsätze
     2. Als Nächstes      wichtig mit Termin: nächste Termine, das nächste Spiel, der eigene Spieltag
     3. Deine Bereiche    die häufigsten Wege (die Liste aus svm58.js)
     4. Im Blick          wichtig, aber nicht dringend: eigene Aufgaben, Hinweise, Stand der Mannschaft
     5. darunter          erste Schritte, App aufs Handy, lange Listen zum Aufklappen
   Was eine Rolle nicht braucht, steht nicht auf ihrer Startseite (HZ_SICHT, „weg“). Es bleibt über die Bereiche erreichbar.
   Die Karten bauen weiter die Module, die sie schon immer gebaut haben. Diese Datei ordnet sie nur und blendet aus: Sie fasst keine
   Karte an und verschiebt nichts in andere Behälter, damit die Module ihre Karten weiter finden. Neue Karten, die hier noch niemand
   kennt, bleiben sichtbar (unter „Im Blick“), bis sie einen Platz bekommen.
   ===================================================================== */
const HZ = { beob:null, t:null, laeuft:false };
const HZ_TITEL = { a:'Aufgaben', b:'Termine', d:'Im Verein' };
const HZ_LISTEN = ['htFeedBtn', 'vrHome', 'homeTiles', 'homeKand', 'svAct', 'homeCrm', 'homeFocus', 'homeWechsel', 'homeGems', 'homePress'];   // Scouting, Radar, Kader
// Je Sicht: welche Karte in welche Gruppe gehört (in dieser Reihenfolge) und was gar nicht auf die Startseite gehört.
// Ausgeblendet wird nur, was für die Sicht klar nicht auf die Startseite gehört. Karten, die es nur gibt, wenn sie die Person selbst betreffen
// (eigene To-dos, eigene Einsätze, das eigene Spielerkonto, eigene Mannschaften), blendet keine Sicht aus.
const HZ_SICHT = {
  leitung: { a:['zgHome', 'ssHome', 'frKarte', 'shHome', 'prioHeute', 'sc2Home', 'svRemind', 'e95Karte'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'svCockpit', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['trHome', 'kbHome'], listen:false },   // To-dos gleich unter der Begrüßung (Vorstand, 04.11.2026)
  bereich: { a:['frKarte', 'shHome', 'prioHeute', 'sc2Home', 'svRemind', 'e95Karte'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'kbHome'], listen:false },
  planer:  { a:['frKarte', 'svRemind', 'prioHeute', 'e95Karte', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svCockpit', 'sc2Home', 'ogHome', 'trHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true },
  trainer: { a:['frKarte', 'svRemind', 'e95Karte', 'sc2Home', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['trHome', 'svCockpit', 'ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true },
  jugend:  { a:['frKarte', 'svRemind', 'e95Karte', 'prioHeute', 'sc2Home', 'shHome'], b:['szHome', 'kalHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svrMeine', 'ogHome', 'sk96Karte'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'kbHome', 'spHome'], listen:false },
  spieler: { a:['frKarte', 'e95Karte', 'svRemind', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'kbHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['sk96Karte', 'ogHome', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'sc2Home'], listen:false },
  helfer:  { a:['frKarte', 'e95Karte', 'svRemind', 'prioHeute', 'shHome'], b:['szHome', 'kalHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:['svCockpit', 'trHome', 'sc2Home', 'kbHome', 'spHome'], listen:false },
  gast:    { a:['frKarte', 'shHome', 'e95Karte', 'svRemind', 'prioHeute'], b:['szHome', 'kalHome', 'spHome', 'sptHome'], c:['ablHeute', 'svHeute'], d:['svCockpit', 'sc2Home', 'ogHome', 'sk96Karte', 'svrMeine'], e:['appStore', 'o1karte', 'appInstall'],
             weg:[], listen:true } };

// Wer Scouting oder Kader leitet, vertritt oder dort mithilft (Funktion im Bereich), sieht die Startseite der Kaderplanung
function hzKaderFunktion(){ try{ return ((typeof FR100 !== 'undefined' && FR100.ich) || []).some(x => x && x.stufe && x.stufe !== 'aus' && /^(scouting|kader)(:|$)/.test(x.bereich || '')); }catch(e){ return false; } }
function hzSicht(){ const r = svRole(); if(r === 'admin' || r === 'vorstand') return 'leitung'; if(HZ_SICHT[r]) return r;
  try{ if(r === 'viewer' && hzKaderFunktion()) return 'planer'; if(r === 'viewer' && window.__SV_ROLLE_T) return 'bereich'; }catch(e){} return 'gast'; }
// Wer in der Abteilungsleitung auch mit Scouting und Kader arbeitet, holt sich beides selbst auf die Startseite zurück
function hzScoutDarf(){ try{ return hzSicht() === 'leitung' && svTabAllowed('scout'); }catch(e){ return false; } }
function hzScoutAn(){ try{ return hzScoutDarf() && localStorage.getItem('sv_hz_scout') === '1'; }catch(e){ return false; } }
function hzPlan(){ const k = hzSicht(), S = HZ_SICHT[k]; if(!hzScoutAn()) return Object.assign({ k }, S);
  return { k, a:S.a, b:S.b, c:S.c, d:[...new Set(S.d.concat(['svCockpit', 'trHome']))], e:S.e, weg:S.weg.filter(i => !['svCockpit', 'trHome'].includes(i)), listen:true, scout:true }; }

// Hinweise im Cockpit: Die Leitung bekommt nur die aus dieser Liste. Raus sind damit Radar, Kandidaten, Bindungsrisiko, Verletzte,
// Spielergespräche, Bedarf und offene Abstimmungen: Das gehört zur Kaderplanung und zum Trainerteam.
// Ein neuer Hinweis, den die Leitung sehen soll, muss hier eingetragen werden, sonst sieht sie ihn nicht.
const HZ_HINWEIS_LEITUNG = [/^⚠️ Co-Trainer: auffällige Nutzung/, /seit 14\+ Tagen nicht in der App/,          // Nutzung der App
  /^Form:/, /^🎉/, /^(Sieg|Remis|Niederlage):/, /^[^:]{2,12}: (gegen|bei) /,                                     // Ergebnis, nächstes Spiel, Jubiläen
  /noch nie geholfen/];                                                                                           // Helfer
function hzHinweisFuerLeitung(x){ const t = (x && x.t) || ''; if(HZ_HINWEIS_LEITUNG.some(re => re.test(t))) return true;
  try{ if(/^Kasse:/.test(t)) return !!(typeof KB !== 'undefined' && KB.ich && KB.ich.kassenwart); }catch(e){} return false; }
if(typeof svInsights === 'function'){ const _i = svInsights; svInsights = function(){ const L = _i.apply(this, arguments);
  try{ if(hzSicht() === 'leitung' && !hzScoutAn()) return L.filter(hzHinweisFuerLeitung); }catch(e){} return L; }; }

// „Deine Bereiche“: Das Spielerkonto steht nur bei denen vorn, die selbst spielen oder trainieren. Alle anderen finden es am Ende der Liste.
if(typeof htZiele === 'function'){ const _z = htZiele; htZiele = function(){ const Z = _z.apply(this, arguments);
  try{ const k = hzSicht(), i = Z.indexOf('spielerkonto'); if(i >= 0 && k !== 'spieler' && !(typeof MT100 !== 'undefined' && MT100.d && MT100.d.ok)){ Z.splice(i, 1); Z.push('spielerkonto'); }   /* seit 0.99.39 auch beim Trainer hinten: Für ihn steht die Mannschaft vorn (Rollenkatalog 3.2), außer er spielt selbst */ }catch(e){} return Z; }; }

// Karte „Neue Meldungen“: Sie zählte bisher alles Ungelesene, auch Radar, Scouting und Trainings-Scores. Die Leitung bekommt dort nur noch,
// was sie betrifft (Organisation, Zugänge, Partner, System), das Trainerteam alles außer Scouting. Die Meldungen selbst bleiben, wo sie sind (Glocke).
const HZ_MELD_AUS = { leitung:/^(scout_|radar|training|kontakte|brief)/, trainer:/^(scout_|radar|kontakte)/ };
if(typeof sc2HomeCard === 'function' && typeof SC2 !== 'undefined'){ const _m = sc2HomeCard; sc2HomeCard = function(){ let re = null; try{ re = hzScoutAn() ? null : HZ_MELD_AUS[hzSicht()]; }catch(e){}
  if(!re) return _m.apply(this, arguments); const alle = SC2.meld; SC2.meld = alle.filter(m => !re.test(m.art || ''));
  try{ return _m.apply(this, arguments); } finally { SC2.meld = alle; } }; }

function hzDa(el){ if(!el || el.hasAttribute('data-hz-weg')) return false; if(el.hidden || el.style.display === 'none') return false; if(!el.childElementCount && !(el.textContent || '').trim()) return false;
  return true; }
function hzStill(el){ if(!el) return false; if(el.id === 'sptHome') return /Gerade kein Heimspiel/.test(el.textContent || '');
  if(el.id === 'prioHeute') return !!el.querySelector('.prio-hl > .prio-hin');   // To-dos: nichts fällig
  return false; }
// Umgekehrt: Eine Karte aus „Im Blick“, auf der gerade etwas offen ist, gehört nach oben. Spielerkonto: offene Strafen oder ein Einspruch, den man entscheiden muss.
function hzDringt(el){ if(!el) return false;
  try{ if(el.id === 'sk96Karte' && typeof SK96 !== 'undefined' && SK96.d){ const d = SK96.d; return !!((d.ich && d.offen && +d.offen.eur > 0) || (d.pruefer && +d.einsprueche_offen)); } }catch(e){}
  return false; }
function hzTitel(home, z, text, ruhig){ let t = home.querySelector(':scope > .hz-k[data-hz="' + z + '"]');
  if(!t){ t = document.createElement('h2'); t.className = 'hz-k'; t.dataset.hz = z; }
  if(t.textContent !== text) t.textContent = text; t.classList.toggle('ruhig', !!ruhig); return t; }

// Filtert nur bereits freigegebene Karten. Die Leitung behält ihre Verwaltungsaufgaben in Orga.
// Nur Tageswerte im Speicher der geöffneten Ansicht, niemals in Profil oder Teamdaten.
function hzBewegung(row,uid){
  const box=document.createElement('section');
  box.className='hz-week';box.setAttribute('aria-label','Deine Bewegung');
  const cap=window.Capacitor,os=cap?.getPlatform?.();
  const native=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
  if(!native||!['ios','android'].includes(os))return;
  const source=os==='ios'?'Apple Health':'Health Connect';
  const drawer=document.createElement('details'),head=document.createElement('summary');
  drawer.className='hz-sync';head.textContent=source;drawer.append(head,box);
  row.append(drawer);row.hzSync=drawer;
  const autoKey='sv-step-refresh:'+uid;
  const auto=document.createElement('label');
  auto.className='hz-auto';
  auto.innerHTML='<input type="checkbox">Schritte beim Öffnen dieser Ansicht aktualisieren';
  const opt=auto.firstChild;
  try{opt.checked=localStorage.getItem(autoKey)==='1'}catch{}
  auto.hidden=!opt.checked;drawer.append(auto);
  opt.onchange=()=>{
    if(!current())return;
    try{
      if(opt.checked)localStorage.setItem(autoKey,'1');
      else localStorage.removeItem(autoKey);
    }catch{opt.checked=false;box.querySelector('[role=status]').textContent='Einstellung konnte nicht gespeichert werden.'}
    if(!opt.checked)reset();
  };
  drawer.refresh=()=>{
    if(!current()||!drawer.open||document.hidden||!opt.checked||!drawer.getClientRects().length)return;
    if(box.querySelector('input,button:disabled'))return;
    reset();void read(true);
  };
  drawer.ontoggle=()=>{if(!drawer.open)reset();else drawer.refresh()};
  const fmt=n=>n.toLocaleString('de-DE');
  const current=()=>!window.__svbcOut&&box.isConnected&&SVU?.id===uid&&HZ.bereichUid===uid;
  let seq=0,days=[],values=[];
  const goalKey='sv-step-goal:'+uid;
  function savedGoal(){
    try{const n=Number(localStorage.getItem(goalKey));return Number.isSafeInteger(n)&&n>0&&n<=200000?n:null;}
    catch{return null;}
  }
  let goal=null,selected=6,stamp='';
  function reset(){
    seq++;box.manualRequest=null;goal=savedGoal();selected=6;stamp='';
    days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i-6);return d});
    values=Array(7).fill(null);
    box.innerHTML=(goal?'<button data-goal>Tagesziel '+fmt(goal)+' bearbeiten</button>':'')+
      '<div class="hz-actions"><button data-read>Schritte abrufen</button></div><small>Letzte sieben Tage · nur auf diesem Gerät</small><p role="status"></p>';
  }
  box.clearWeek=reset;
  reset();
  function draw(i){
    const value=values[i],max=Math.max(1,...values.filter(Number.isFinite));
    const label=j=>days[j].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
    selected=i;
    const full=values.slice(0,6).filter((v,j)=>j!==i&&Number.isFinite(v));
    const avg=full.length>=3?Math.round(full.reduce((a,b)=>a+b,0)/full.length):null;
    const delta=value-avg;
    const insight=value==null?'Für diesen Tag fehlt ein Eintrag. Er zählt nicht als null Schritte.':
      avg===null?'Vergleich ab drei weiteren vergangenen Tagen mit Messwerten.':
      'Ø '+fmt(avg)+' Schritte an '+full.length+' '+(i===6?'vergangenen':'anderen vergangenen')+' Tagen. '+
      (delta===0?'Genau im Schnitt.':i===6&&delta<0?'Der Tag läuft noch.':fmt(Math.abs(delta))+' '+(delta>0?'mehr.':'weniger.'));
    const pct=goal&&value!=null?Math.floor(value*100/goal):null;
    const ring=pct==null?'':'<div class="hz-progress" role="img" aria-label="'+fmt(value)+' von '+fmt(goal)+' Schritten">'+
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="'+Math.min(100,value*100/goal)+' 100"/></svg>'+
      '<b>'+(pct>999?'999+':pct)+'%</b></div>';
    const total=values.reduce((sum,n)=>sum+(n??0),0),count=values.filter(Number.isFinite).length;
    box.innerHTML='<div class="hz-score"><div><h3>'+(i===6?'Heute':label(i))+' · Schritte</h3><strong aria-live="polite">'+(value==null?'Kein Wert':fmt(value))+'</strong>'+
      '<button data-goal>'+(goal?'Tagesziel '+fmt(goal):'Tagesziel setzen')+'</button></div>'+ring+'</div>'+
      '<div class="hz-bars">'+days.map((d,j)=>'<button data-day="'+j+'" aria-pressed="'+(j===i)+'" aria-label="'+label(j)+', '+(values[j]==null?'kein Wert':fmt(values[j])+' Schritte')+'"><i class="'+(values[j]==null?'gap':'')+'" style="height:'+(values[j]==null?0:Math.max(3,Math.round(85*values[j]/max)))+'px"></i>'+d.toLocaleDateString('de-DE',{weekday:'short'}).replace('.','')+'</button>').join('')+'</div>'+
      '<p>'+insight+'</p><small>'+fmt(total)+' Schritte · '+count+' von 7 Tagen erfasst<br>'+(source+' · Stand '+stamp)+' · Nur auf diesem Gerät</small><div class="hz-actions"><button data-read>Aktualisieren</button><button data-clear>Anzeige leeren</button></div><p role="status"></p>';

  }
  box.onclick=async e=>{
    const b=e.target.closest('button');if(!b||!current())return;
    if(new Date().toDateString()!==days[6].toDateString()){reset();return;}
    if(b.hasAttribute('data-goal')){
      box.innerHTML='<h3>Dein Tagesziel</h3><label>Schritte pro Tag<input type="number" inputmode="numeric" min="1" max="200000" required></label><small>Gilt zum Vergleich für alle sieben Tage.</small><label class="hz-remember"><input type="checkbox" '+(savedGoal()?'checked':'')+'>Ziel auf diesem Gerät merken</label><small>Schrittwerte werden dabei nicht gespeichert.</small><div class="hz-actions"><button data-apply>Übernehmen</button><button data-cancel>Abbrechen</button>'+(goal?'<button data-unset>Ziel entfernen</button>':'')+'</div>';
      const input=box.querySelector('input');input.value=goal??'';input.focus();return;
    }
    if(b.matches('[data-apply],[data-unset],[data-cancel]')){
      const input=box.querySelector('input');
      if(b.hasAttribute('data-apply')){
        if(!input.reportValidity())return;
        goal=input.valueAsNumber;
      }else if(b.hasAttribute('data-unset'))goal=null;
      if(!b.hasAttribute('data-cancel')){
        try{
          if(goal&&box.querySelector('[type=checkbox]').checked)localStorage.setItem(goalKey,String(goal));
          else localStorage.removeItem(goalKey);
        }catch{box.querySelector('small').textContent='Speicher nicht verfügbar. Bitte prüfe die Geräteeinstellungen.';return;}
      }
      if(values.some(Number.isFinite))draw(selected);else reset();
      box.querySelector('[data-goal]')?.focus({preventScroll:true});return;
    }
    if(b.hasAttribute('data-clear'))return reset();
    if(b.hasAttribute('data-day')){
      draw(+b.dataset.day);
      box.querySelector('[aria-pressed=true]').focus({preventScroll:true});return;
    }
    if(!b.hasAttribute('data-read')||!native)return;
    await read(false);
  };
  async function read(silent){
    const ticket=++seq;
    box.manualRequest=silent?null:ticket;
    box.querySelectorAll('button').forEach(x=>x.disabled=true);
    box.querySelector('[role=status]').textContent='Schritte werden gelesen …';
    try{
      const data=silent?await native.refreshWeek({account:uid}):await native.week({account:uid});
      if(!current()||seq!==ticket)return;
      if(data.start!==days[0].getTime()||data.days?.length!==7||!data.days.every(v=>v===null||(Number.isSafeInteger(v)&&v>=0)))throw Error();
      if(!data.days.some(Number.isFinite))throw Error();
      stamp=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
      box.manualRequest=null;
      if(document.hidden||!drawer.open){reset();return}
      values=data.days;auto.hidden=false;draw(6);
    }catch(err){
      if(!current()||seq!==ticket)return;
      reset();box.querySelector('[role=status]').textContent=fwZugriffHinweis(os,err,'Schritte');
    }
  };
}
document.addEventListener('visibilitychange',()=>{
  for(const d of document.querySelectorAll('.hz-sync[open]')){
    const box=d.querySelector('.hz-week');
    if(document.hidden){if(!box?.manualRequest)box?.clearWeek?.()}
    else d.refresh?.();
  }
});
async function hzFoto(row,uid,onboarding=false){
  if(typeof SVB==='undefined'||!SVB?.sb)return;
  const valid=()=>!window.__svbcOut&&row.isConnected&&SVU?.id===uid&&(onboarding||HZ.bereichUid===uid);
  const target=document.createElement('div');target.className='hz-photo';row.append(target);
  const show=data=>{
    if(!valid()||!data)return;
    target.replaceChildren();
    if(data.foto){
      if(typeof svEigenBild==='function')svEigenBild(uid,data.foto);
      const img=new Image();img.alt='Dein Spielerfoto';img.src=data.foto;
      const host=row.classList.contains('konto-foto')?row.parentElement.querySelector('.konto-bild'):onboarding?target:row.parentElement.querySelector(':scope > div:first-child');
      if(!host)return;
      host.querySelector('.hz-portrait')?.remove();host.append(img);img.className='hz-portrait';
      if(data.privat&&row.classList.contains('konto-foto')){
        const toggle=document.createElement('button');toggle.type='button';
        const sync=async an=>{
          toggle.disabled=true;
          try{
            const r=await SVB.sb.rpc('kontofoto_online',{p_an:an});
            if(!valid()||r.error||typeof r.data!=='boolean')throw Error();
            toggle.setAttribute('aria-pressed',String(r.data));
            toggle.textContent=r.data?'Online-Foto ausblenden':'Foto mit Kurzname für alle Vereinskonten außer Jugendspielern anzeigen';
            toggle.onclick=()=>sync(!r.data);
          }catch{toggle.textContent='Sichtbarkeit erneut prüfen';toggle.onclick=()=>sync(null)}
          finally{toggle.disabled=false}
        };
        target.append(toggle);sync(null);
      }
      if(!data.privat||!row.classList.contains('konto-foto'))return;
    }
    const add=document.createElement('button');add.dataset.fotoWahl='';add.textContent=data.foto?'Profilbild ändern':'+ Profilbild hinzufügen';target.prepend(add);
    function open(){
      if(!valid())return;
      const dlg=document.createElement('dialog');dlg.className='hz-photo-dialog';dlg.setAttribute('aria-label','Dein Spielerfoto');
      dlg.innerHTML='<h2>Dein Spielerfoto</h2><p>Dein Foto erscheint im Spielerprofil, im Team und in der Online-Liste deines Teams und der berechtigten Vereinsleitung. Vor einer Veröffentlichung fragen wir dich.</p><input aria-label="Foto auswählen" type="file" accept="image/jpeg,image/png,image/webp"><img hidden tabindex="0" alt="Ausschnitt"><div class="hz-crop" hidden>Bild verschieben und zoomen<input aria-label="Zoom" type="range" min="1" max="3" step=".05" value="1"></div><p role="status"></p><div class="hz-actions"><button disabled>Foto speichern</button><button>Später</button></div>';
      if(data.privat){
        dlg.setAttribute('aria-label','Dein Kontofoto');
        dlg.querySelector('h2').textContent='Dein Kontofoto';
        dlg.querySelector('p').textContent='Dein Bild bleibt zunächst privat. Unter „Mein Konto“ kannst du es für die Online-Liste freigeben oder wieder ausblenden.';
      }
      target.append(dlg);dlg.onclose=()=>{dlg.remove();if(valid()&&add.isConnected)add.focus({preventScroll:true})};dlg.showModal();
      const f=dlg.querySelector('input'),img=dlg.querySelector('img'),msg=dlg.querySelector('[role=status]'),[save,later]=dlg.querySelectorAll('button');
      const crop=dlg.querySelector('.hz-crop'),zoom=crop.querySelector('input');
      let source,x,y,drag;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=320;
      function draw(dx=0,dy=0){
        if(!source||f.disabled)return;
        const w=source.naturalWidth,h=source.naturalHeight,size=Math.min(w,h)/Number(zoom.value);
        x=Math.max(size/2,Math.min(w-size/2,x-dx*size));
        y=Math.max(size/2,Math.min(h-size/2,y-dy*size));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#19201f';ctx.fillRect(0,0,320,320);
        ctx.drawImage(source,x-size/2,y-size/2,size,size,0,0,320,320);
        let q=.9,url=canvas.toDataURL('image/jpeg',q);
        while(url.length>150000&&q>.4)url=canvas.toDataURL('image/jpeg',q-=.1);
        img.src=url;save.disabled=url.length>150000;
        msg.textContent=save.disabled?'Wähle ein weniger detailreiches Foto.':'';
      }
      zoom.oninput=()=>draw();img.draggable=false;
      img.onpointerdown=e=>{img.setPointerCapture(e.pointerId);drag=e};
      img.onlostpointercapture=()=>drag=null;
      img.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){
        draw((e.clientX-drag.clientX)/img.clientWidth,(e.clientY-drag.clientY)/img.clientHeight);drag=e;
      }};
      img.onkeydown=e=>{
        const dir={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key];
        if(dir){e.preventDefault();draw(...dir)}
      };
      later.onclick=()=>dlg.close();
      f.onchange=async()=>{
        source=drag=null;save.disabled=true;img.hidden=crop.hidden=true;
        const file=f.files[0];if(!file)return;
        if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){msg.textContent='Bitte JPG, PNG oder WebP bis 12 MB wählen.';return;}
        const url=URL.createObjectURL(file);
        try{
          const pic=new Image();pic.src=url;await pic.decode();
          if(!valid()||!dlg.open||file!==f.files[0])return;
          source=pic;zoom.value='1';x=pic.naturalWidth/2;y=pic.naturalHeight/2;
          draw();img.hidden=crop.hidden=false;
        }catch{if(file===f.files[0])msg.textContent='Dieses Bild lässt sich nicht öffnen.'}
        finally{URL.revokeObjectURL(url)}
      };
      save.onclick=async()=>{
        if(!valid()||img.hidden)return;
        save.disabled=f.disabled=zoom.disabled=true;add.disabled=true;later.textContent='Schließen';msg.textContent='Foto wird gespeichert …';
        try{
          const r=data.privat&&data.foto
            ?await SVB.sb.rpc('kontofoto_wechseln',{p_foto:img.src,p_bisher:data.foto})
            :await SVB.sb.rpc(data.privat?'mein_kontofoto':'mein_vereinsfoto',{p_foto:img.src});
          if(!valid())return;
          if(data.foto&&!r.error&&!r.data){msg.textContent='Das Foto hat sich geändert. Öffne dein Konto erneut.';add.disabled=false;return}
          if(r.error||!r.data?.foto)throw Error();
          dlg.close();show(r.data);
        }catch{add.disabled=false;later.textContent='Später';save.disabled=f.disabled=zoom.disabled=false;msg.textContent='Speichern nicht möglich. Bitte erneut versuchen.';}
      };
    }
    add.onclick=open;
  };
  try{let r=await SVB.sb.rpc('mein_vereinsfoto');
    if(onboarding&&valid()&&!r.error&&!r.data&&!SVU.jugend_spieler)r=await SVB.sb.rpc('mein_kontofoto');
    if(!r.error)show(r.data);}catch{}
}
// Ausschließlich die bereits freigegebene Liste der vereinfachten Spieleransicht.
function hzTag(row,home,minimal){
  let strip=row.querySelector('.hz-day');
  const question=home.querySelector(':scope > #frKarte');
  const count=hzDa(question)?question.querySelectorAll('[data-fr]').length:0;
  let next=null;
  if(minimal&&typeof min153Liste==='function'&&typeof kalDetail==='function'){
    const now=new Date().toTimeString().slice(0,5);
    next=min153Liste().find(x=>!x.erg&&(x.d>kalHeute()||
      (x.d===kalHeute()&&(!x.z||String(x.z).slice(0,5)>=now))));
  }
  if(!next&&!count){strip?.remove();return;}
  if(!strip){
    strip=document.createElement('div');strip.className='hz-day';
    row.querySelector('.hz-switch').after(strip);
  }
  const title=next&&(next.k==='spiel'?(next.heim===false?'Bei ':'Gegen ')+(next.gegner||'Gegner offen'):next.t||'Termin');
  const when=next&&[kalRel(next.d)||kalLang(next.d),next.z?next.z+' Uhr':''].filter(Boolean).join(' · ');
  const key=JSON.stringify([next?.id,title,when,count]);
  if(strip.dataset.state===key)return;
  strip.dataset.state=key;strip.replaceChildren();
  function link(top,main,action){
    const button=document.createElement('button'),small=document.createElement('small'),strong=document.createElement('b');
    button.type='button';small.textContent=top;strong.textContent=main;
    button.append(small,strong);button.onclick=action;strip.append(button);
  }
  if(next)link(when,title,()=>kalDetail(String(next.id)));
  if(count)link(count===1?'Eine offene Frage':count+' offene Fragen','Antworten',()=>{
    row.querySelector('[data-bereich=orga]').click();
    const card=home.querySelector(':scope > #frKarte');
    card?.scrollIntoView({block:'center'});
    card?.querySelector('button')?.focus({preventScroll:true});
  });
}
function hzEquipment(home,uid){
  const card=document.createElement('details');
  card.className='hz-gear';
  const shop='https://www.11teamsports.com/de-de/clubshop/sv-bsc-moerlenbach/';
  card.innerHTML=`<summary><small>11teamsports</small><strong>Equipment</strong><span>Mindestens 15 % auf die UVP</span><b>Zum Shop</b></summary>
    <dialog class="hz-club" aria-labelledby="hzClubTitle">
      <div class="hz-shop">
        <header><button type="button" data-zurueck autofocus>‹ Zurück</button><span>11teamsports</span></header>
        <h2 id="hzClubTitle">Equipment</h2>
        <div data-sortiment hidden>
          <a class="hz-shopcard" data-shop href="${shop}" target="_blank" rel="noopener noreferrer"><img src="kit/clubshop-stadion.webp" alt=""><span><small>11teamsports</small>Clubshop</span><b aria-hidden="true">↗</b></a>
          <a class="hz-shopcard hz-drop" data-kollektion href="${shop}merlebaescher-jungs-lifestyle-collection/" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="kit/lifestyle-stadion.webp" alt=""><span><small>Merlebäscher Jungs &amp; Mädels</small>Lifestyle</span><b aria-hidden="true">↗</b></a>
          <button type="button" data-aendern>Clubstatus ändern</button>
        </div>
        <section data-frage hidden>
          <div class="hz-fragebild"></div>
          <h3>Bist du schon beim SV/BSC Clubshop registriert?</h3>
          <p>Nur mit deinem verknüpften 11teamsports-Konto zählt dein Einkauf für den Verein.</p>
          <div data-antwort><button type="button" value="ja">Ja</button><button type="button" value="nein">Noch nicht</button></div>
          <small>Deine Angabe sehen die Vereinsadmins.</small>
        </section>
        <section data-hilfe hidden>
          <h3>So trittst du dem SV/BSC bei</h3>
          <ol><li>Öffne den Vereinslink und melde dich bei 11teamsports an. Neu dabei? Erstelle dort ein Konto.<div data-link></div></li>
          <li>Bestätige den Beitritt zum SV/BSC.<div data-beitritt role="status"></div></li>
          <li>Prüfe in deinem Konto, ob der SV/BSC Mörlenbach als dein Club angezeigt wird.</li></ol>
          <button type="button" data-fertig>Ich bin jetzt verbunden</button>
          <small>Vereinsadmins sehen deine Antwort, ob du den Link angetippt und ob du den Code kopiert hast.</small>
        </section>
        <p data-meldung role="status"></p>
        <div data-liste hidden><button type="button" aria-expanded="false">Clubstatus im Team</button><div></div></div>
      </div>
    </dialog>`;
  const page=card.querySelector('dialog'),entry=card.querySelector('summary');
  entry.setAttribute('aria-haspopup','dialog');
  const el=k=>page.querySelector('[data-'+k+']');
  let generation=0;
  let lifestyle=false;
  function showAnswer(value){
    const connected=value===true;
    el('sortiment').hidden=!connected;
    el('frage').hidden=value!==null;
    el('hilfe').hidden=value!==false;
    el('liste').hidden=!connected||SVU.role!=='admin';
    el('liste').querySelector('button').setAttribute('aria-expanded','false');
    el('liste').querySelector('div').replaceChildren();
    el('sortiment').classList.toggle('hz-first-drop',lifestyle);
    seq++;target.replaceChildren();el('link').replaceChildren();
    if(value===false)load();
    page.scrollTop=0;
  }
  async function record(step){
    if(!valid())return;
    try{
      const {error}=await SVB.sb.rpc('clubshop_schritt',{p_schritt:step});
      if(error)throw error;
    }catch{if(valid())el('meldung').textContent='Der Schritt konnte nicht gespeichert werden.'}
  }
  async function status(value=null){
    const token=++generation;
    const buttons=page.querySelectorAll('[data-antwort] button,[data-fertig]');
    buttons.forEach(b=>b.disabled=true);
    el('meldung').textContent=value===null?'Clubstatus wird geladen …':'';
    if(value!==null)showAnswer(value);
    try{
      const {data,error}=await SVB.sb.rpc('clubshop_status',{p_antwort:value});
      if(!valid()||generation!==token)return;
      if(error||!(data===null||typeof data==='boolean')||(value!==null&&data!==value))throw Error();
      if(value===null){el('meldung').textContent='';showAnswer(data)}
    }catch{
      if(valid()&&generation===token){
        if(value===null)showAnswer(null);
        el('meldung').textContent=value===null?'Status gerade nicht verfügbar.':'Deine Auswahl gilt nur für diesen Besuch. Speichern fehlgeschlagen.';
      }
    }finally{if(generation===token)buttons.forEach(b=>b.disabled=false)}
  }
  el('liste').querySelector('button').onclick=async e=>{
    if(!valid()||SVU.role!=='admin')return;
    const open=e.currentTarget.getAttribute('aria-expanded')!=='true';
    e.currentTarget.setAttribute('aria-expanded',String(open));
    generation++;
    if(!open){el('liste').querySelector('div').replaceChildren();return}
    const area=el('liste').querySelector('div'),token=generation;
    area.textContent='Wird geladen …';
    try{
      const {data,error}=await SVB.sb.rpc('clubshop_uebersicht');
      if(!valid()||token!==generation||SVU.role!=='admin')return;
      if(error||!Array.isArray(data))throw Error();
      area.replaceChildren();
      for(const row of data){
        const line=document.createElement('p');
        line.textContent=row.name+' · '+row.team+' · '+(row.verbunden===true?'Verbunden':row.verbunden===false?'Noch nicht':'Keine Angabe');
        if(row.kopiert)line.textContent+=' · Code kopiert';
        if(row.link)line.textContent+=' · Link angetippt';
        area.append(line);
      }
    }catch{if(valid()&&token===generation)area.textContent='Übersicht nicht verfügbar.'}
  };
  el('antwort').onclick=e=>{if(valid()&&e.target.matches('button'))status(e.target.value==='ja')};
  el('aendern').onclick=()=>{generation++;showAnswer(null);el('meldung').textContent='';el('antwort').querySelectorAll('button').forEach(b=>b.disabled=false)};
  el('fertig').onclick=()=>{if(valid())status(true)};
  el('zurueck').onclick=()=>{if(!el('hilfe').hidden)el('aendern').click();else page.close()};
  card.openDrop=()=>{lifestyle=true;el('sortiment').classList.add('hz-first-drop');card.open=true};
  page.onclose=()=>{
    card.open=false;lifestyle=false;seq++;generation++;el('link').replaceChildren();target.replaceChildren();el('liste').querySelector('div').replaceChildren();
    if(card.isConnected&&SVU?.id===uid)entry.focus({preventScroll:true});
  };
  const target=card.querySelector('[data-beitritt]');
  let seq=0;
  const valid=()=>!window.__svbcOut&&card.isConnected&&card.open&&SVU?.id===uid&&HZ.bereichUid===uid&&home.dataset.bereich==='gesundheit';
  async function load(){
    const n=++seq;target.replaceChildren();
    if(!valid())return;
    target.textContent='Vereinslink wird geladen …';
    try{
      const view=HZ.view;
      const {data,error}=view?.ready&&view.uid===uid&&SVU.role==='admin'&&view.elf
        ?{data:{ok:true,elf:view.elf}}:await SVB.sb.rpc('onboarding_laden');
      if(!valid()||seq!==n)return;
      if(error||!data?.ok)throw Error();
      const {code,link}=data.elf||{};
      const direct=typeof link==='string'&&/^https:\/\/(?:www\.)?11teamsports\.com\/de-de\/l\/join-club\?club=[a-f0-9]{32}$/i.test(link);
      const manual=typeof code==='string'&&/^[A-Za-z0-9 _.-]{3,40}$/.test(code);
      if(!direct&&!manual)throw Error();
      target.innerHTML=direct?'<a target="_blank" rel="noopener noreferrer">Dem SV/BSC beitreten</a>':'';
      if(direct){target.firstChild.href=link;target.firstChild.onclick=()=>record('link');el('link').replaceChildren(target.firstChild)}else{el('link').innerHTML='<a href="'+shop+'" target="_blank" rel="noopener noreferrer">11teamsports öffnen ↗</a>'}
      if(manual){
        const p=document.createElement('p'),btn=document.createElement('button');
        p.textContent=(direct?'Oder in deinem Konto':'In deinem Konto')+' „Club beitreten“ wählen und den Code einfügen.';
        btn.type='button';btn.textContent=code+' · Kopieren';
        btn.onclick=async()=>{
          if(!valid()||seq!==n)return;
          try{await navigator.clipboard.writeText(code);if(!valid()||seq!==n)return;btn.textContent=code+' · Kopiert';record('kopiert')}
          catch{btn.textContent=code+' · Bitte abschreiben'}
        };
        target.append(p,btn);
      }
    }catch{
      if(!valid()||seq!==n)return;
      target.innerHTML='<b>Vereinslink nicht verfügbar</b><p>Bitte warte mit der ersten Bestellung, bis dein Konto verbunden ist.</p><button type="button">Erneut versuchen</button>';
      target.querySelector('button').onclick=load;
    }
  }
  /* Rückkehr aus dem Clubshop (Albert, 19.12.2026): Nach „Zurück“ aus 11teamsports stand das Fenster am Handy
     als dunkler Block über der Startseite, ohne Inhalt, und sperrte die App. Kommt die App wieder in den
     Vordergrund oder wird die Seite aus dem Verlauf geholt, wird das Fenster neu aufgebaut und der Stand neu geladen. */
  let weg=false;
  const neuAufbauen=()=>{
    if(!card.isConnected){document.removeEventListener('visibilitychange',sicht);removeEventListener('pageshow',zurueck);return}
    if(!page.open)return;
    page.close();
    requestAnimationFrame(()=>{if(card.isConnected&&SVU?.id===uid&&!window.__svbcOut)card.open=true});
  };
  const sicht=()=>{
    if(document.visibilityState==='hidden'){weg=!!page.open;return}
    if(weg){weg=false;neuAufbauen()}
  };
  const zurueck=e=>{if(e.persisted)neuAufbauen()};
  document.addEventListener('visibilitychange',sicht);
  addEventListener('pageshow',zurueck);
  card.ontoggle=()=>{
    if(!valid()){if(page.open)page.close();return}
    if(!page.open){for(const k of ['sortiment','frage','hilfe','liste'])el(k).hidden=true;
      page.showModal();page.scrollTop=0;status()}
  };
  return card;
}
function hzPartnerIntro(){
 document.querySelector('.hz-intro')?.remove();
 const box=document.createElement('div');
 box.className='hz-intro';
 box.setAttribute('aria-hidden','true');
 box.innerHTML='<div class="hz-orbit"><img alt="" src="partner/fitinn-logo.png"></div><span>Gesundheitspartner des<br><b>SV/BSC Mörlenbach</b></span>';
 const img=box.querySelector('img');
 img.onerror=()=>box.remove();
 document.body.append(box);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const begun=performance.now();
 // Mittelpunkt des weißen Punkts im Original mit 273 × 273 Pixeln.
 function reveal(now){
  if(!box.isConnected||reduce)return;
  const rect=img.getBoundingClientRect(),screen=box.getBoundingClientRect();
  const x=rect.left-screen.left+rect.width*139/273,y=rect.top-screen.top+rect.height*126/273;
  const dot=rect.width*26/273;
  const limit=Math.hypot(Math.max(x,screen.width-x),Math.max(y,screen.height-y))+4;
  const rim=document.createElement('i');rim.className='hz-iris';
  rim.style.left=x+'px';rim.style.top=y+'px';box.append(rim);
  function open(time){
   if(!box.isConnected)return;
   const t=Math.min(1,Math.max(0,(time-now)/180));
   box.querySelector('span').style.opacity=String(Math.max(0,1-t*1.6));
   const r=t<.18?dot*t/.18:dot+(limit-dot)*Math.pow((t-.18)/.82,1.8);
   const mask='radial-gradient(circle at '+x+'px '+y+'px,transparent '+Math.max(0,r-1)+'px,black '+r+'px)';
   box.style.webkitMaskImage=mask;box.style.maskImage=mask;
   rim.style.width=rim.style.height=(r*2+5)+'px';
   if(t<1)requestAnimationFrame(open);else box.remove();
  }
  open(now);
 }
 function paint(now){
  if(!box.isConnected)return;
  const t=reduce?1:Math.min(1,Math.max(0,(now-begun)/220));
  // Zwei feste Ausschnitte halten Wortmarke und Punkt sichtbar.
  // Nur der Originalbogen wird vom linken Ende aus freigelegt.
  const angle=144*t*t*(3-2*t)+'deg';
  const mask=t===1?'none':'conic-gradient(from 267deg at 60% 73%,black 0deg '+angle+',transparent '+angle+'),linear-gradient(black,black),linear-gradient(black,black)';
  img.style.webkitMaskImage=mask;img.style.maskImage=mask;
  if(t<1)requestAnimationFrame(paint);
  else{
   box.dataset.complete='1';
   if(!reduce)setTimeout(()=>requestAnimationFrame(reveal),75);
  }
 }
 paint(begun);
 setTimeout(()=>box.remove(),reduce?500:570);
}
// Wo das Tagebuch liegt: nur im Gerät oder mit Einwilligung zusätzlich dauerhaft im Verein (svm161, 432). Texte hängen daran.
function hzJournalOrt(uid){
 const dauer=typeof tbDauer==='function'&&tbDauer(uid);
 return dauer?{dauer,kurz:'Mit deinem Tagebuch dauerhaft im Verein gespeichert.',
  text:'Mit dem Speichern bleiben deine Einträge auf diesem Gerät und dauerhaft im Verein. Hier siehst du die letzten sieben Tage, ältere Tage bleiben im Verein erhalten. In der App siehst nur du sie.',
  loeschen:'Letzte sieben Tage löschen, hier und im Verein'}
 :{dauer,kurz:'Nur auf diesem Gerät.',
  text:'Mit dem Speichern bleiben deine Einträge für dieses Konto auf diesem Gerät. Beim Öffnen werden Tage vor den letzten sieben Kalendertagen entfernt. Kein Versand an den Verein.',
  loeschen:'Alle sieben Tage und Körperwerte löschen'};
}
function hzTagesform(home,uid){
 const box=document.createElement('section');
 box.className='hz-form';
 const key=uid+'-'+new Date().toDateString();
 box.innerHTML='<header><button type="button">Tagescheck</button><button type="button">Meine Werte</button></header>'+
 '<article><h3 tabindex="-1">Wie geht’s dir heute?</h3><div role="group" aria-label="Tagesform"><button><canvas aria-hidden="true"></canvas>Gut</button><button><canvas aria-hidden="true"></canvas>Nicht so gut</button></div>'+
 '<section hidden><button>Nicht fit</button><button>Anstrengende Woche</button><button>Erkältet</button><button>Erschöpft</button><button>Was anderes</button></section><button class="hz-pass">Überspringen</button></article><p role="status"></p>';
 const [check,metrics]=box.querySelectorAll('header button'),question=box.querySelector('h3'),faces=box.querySelector('[role=group]'),why=box.querySelector('section'),pass=box.querySelector('.hz-pass'),note=box.querySelector('p');
 let clearOverview=()=>{};
 const screen=view=>{
  if(view==='start')clearOverview();
  box.dataset.view=view;
  if(metrics.textContent!=='Tagescheck')metrics.textContent=view==='werte'?'Zurück':'Meine Werte';
  if(view!=='werte'&&home.querySelector('.hz-sync')?.open)home.querySelector('.hz-sync').open=false;
  faces.hidden=view==='grund';why.hidden=!faces.hidden;
  question.textContent=faces.hidden?'Oh je, was ist los?':'Wie geht’s dir heute?';
  pass.textContent=faces.hidden?'Ohne Angabe weiter':'Überspringen';
 };
 screen(HZ.view?.ready||HZ.checkedToday===key?'menü':'start');
 check.onclick=()=>{screen('start');question.focus()};
 metrics.onclick=()=>screen(box.dataset.view==='werte'?'menü':'werte');
 const answers=['','Lass es heute ruhig angehen.','Pausiere heute mit dem Training.'];
 let selected=-1,until=0,expiry;
 box.trainingMode=(owner=SVU?.id)=>box.isConnected&&!document.hidden&&owner===uid&&SVU?.id===uid&&
  HZ.bereichUid===uid&&!SVU.jugend_spieler&&Date.now()<until?(selected===2?'rest':selected===1?'easy':null):null;
 const choose=i=>{
  selected=i;
  const midnight=new Date();midnight.setHours(24,0,0,0);
  until=Math.min(+midnight,Date.now()+900000);
  clearTimeout(expiry);
  if(i>=0)expiry=setTimeout(()=>choose(-1),Math.max(0,until-Date.now()));

  note.textContent=answers[i]||'';
  if(i<0)box.querySelector('.hz-recovery')?.refresh?.();
 };
 choose(-1);
 const done=i=>{
  HZ.checkedToday=key;choose(i);screen('menü');
  queueMicrotask(()=>box.resumeOverview?.());
  (home.querySelector('.hz-studio')||check).focus({preventScroll:true});
 };
 pass.onclick=()=>done(-1);
 [...why.children].forEach((btn,i)=>btn.onclick=()=>done([1,1,2,1,-1][i]));
 box.querySelectorAll('article button').forEach(b=>b.type='button');
 [...faces.children].forEach((btn,i)=>{
  const frame=document.createElement('span'),base=btn.firstChild;
  btn.prepend(frame);frame.append(base,base.cloneNode());
  [...frame.children].forEach((c,on)=>{
   c.width=c.height=360;
   const g=c.getContext('2d');g.scale(3.6,3.6);g.translate(50,50);
   const disk=g.createLinearGradient(-18,-48,20,48);
   disk.addColorStop(0,on?(i?'#86c6ff':'#ffb969'):'rgba(120,142,135,.33)');
   disk.addColorStop(1,on?(i?'#408ffc':'#ff7b28'):'rgba(12,17,19,.58)');
   g.fillStyle=disk;g.beginPath();g.arc(0,0,47,0,Math.PI*2);g.fill();
   const edge=g.createLinearGradient(0,-47,0,47);
   edge.addColorStop(0,'rgba(233,250,242,.42)');edge.addColorStop(1,'rgba(233,250,242,.09)');
   g.strokeStyle=edge;g.lineWidth=1;g.stroke();
   g.rotate(i ? .09 : -.11);
   g.fillStyle=g.strokeStyle=on?'#151d1e':'#d3dfd7';g.lineCap='round';g.lineWidth=4.5;
   for(const x of [-14,14]){g.beginPath();g.ellipse(x,-8,3.3,6,0,0,Math.PI*2);g.fill()}
   g.beginPath();g.moveTo(-18,i?21:10);g.quadraticCurveTo(0,i?4:34,18,i?21:10);g.stroke();
  });
  btn.onclick=()=>{
   if(box.dataset.view!=='start'||faces.dataset.busy)return;
   faces.dataset.busy='1';btn.classList.add('hz-picked');
   setTimeout(()=>{
    delete faces.dataset.busy;btn.classList.remove('hz-picked');
    if(!box.isConnected||document.hidden||SVU?.id!==uid||box.dataset.view!=='start')return;
    if(i){screen('grund');question.focus()}else done(0);
   },matchMedia('(prefers-reduced-motion: reduce)').matches?140:290);
  };
 });
 let seq=0,cancel,retryTimer;
 const cap=window.Capacitor,os=cap?.getPlatform?.(),api=cap?.isPluginAvailable?.('SVSteps')&&cap.Plugins?.SVSteps;
 const out=document.createElement('div'),menu=document.createElement('div');
 const reset=()=>{
  box.sleepAuto=false;seq++;clearTimeout(retryTimer);cancel?.();clearOverview();out.replaceChildren();
  for(const b of menu.querySelectorAll('button')){b.disabled=false;b.setAttribute('aria-pressed','false')}
 };
 box.clearDay=()=>{
  // pagehide may precede visibilitychange. Remove both nested dialogs before a cached return.
  for(const selector of ['.hz-journal','.hz-help-local']){
   const modal=box.querySelector(selector);
   if(modal){modal.close();modal.remove()}
  }
  reset();choose(-1);
 };
 const trainingTypes=new Map([['team','Teamtraining'],['match','Spiel'],['run','Laufen'],['strength','Krafttraining'],['cardio','Cardio'],['technique','Technik'],['mobility','Beweglichkeit']]);
 // Gleiche Dauer und Anstrengung sind kein Nachweis für dieselbe Einheit.
 function journalSessions(book,keys){
  const first=new Map(),duplicates=new Map(),byDay=new Map();
  for(const key of keys){
   const rows=book[key]?.sessions,items=[];
   byDay.set(key,items);
   if(!Array.isArray(rows))continue;
   for(const row of rows){
    if(!Number.isInteger(row?.min)||row.min<1||row.min>999||!Number.isInteger(row.rpe)||row.rpe<1||row.rpe>10)continue;
    if(typeof row.id==='string'&&/^(plan|zeit)-.+/.test(row.id)){
     if(first.has(row.id)){duplicates.set(row,first.get(row.id));continue}
     first.set(row.id,key);
    }
    items.push(row);
   }
  }
  return {byDay,duplicates};
 }
 function sessionLabel(item){
  if(typeof item.id==='string'&&item.id.startsWith('plan-eigen-'))return 'Fit-Inn · Individuell';
  if(typeof item.id==='string'&&item.id.startsWith('plan-'))return 'Fit-Inn · Krafttraining';
  if(typeof item.id==='string'&&item.id.startsWith('zeit-')){
   const names=new Map([['treadmill','Laufband'],['cardio','Cardio'],['combined','Cardio und Kurs'],['course','Athletikkurs']]);
   return 'Fit-Inn · '+(names.get(item.kind)||'Zeittraining');
  }
  return !item.id?'Selbst eingetragen'+(trainingTypes.has(item.kind)?' · '+trainingTypes.get(item.kind):''):'Training';
 }
 // Nur im Arbeitsspeicher dieser persönlichen Ansicht, getrennt nach Kalendertag.
 const mealDrafts=new Map();
 function journalButton(){
  const button=document.createElement('button');
  button.type='button';button.className='hz-journal-link';button.textContent='Mein Tagebuch';
  button.onclick=(requestedDay)=>{
   const owner=()=>!!uid&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&!window.__svbcOut&&
    button.isConnected&&button.closest('dialog')?.open&&!document.hidden&&home.dataset.bereich==='gesundheit';
   if(!owner()||box.querySelector('.hz-journal'))return;
   const sheet=document.createElement('dialog'),storage='sv-journal-v1:'+uid;
   sheet.className='hz-help-page hz-journal';sheet.setAttribute('aria-label','Mein Tagebuch');
   sheet.innerHTML='<div class="hz-help-content"><div class="hz-help-head"><button type="button">‹ Zurück</button><strong>Health</strong></div>'+
    '<details><summary>Körperwerte</summary><form><label>Größe in cm<input name="cm" type="number" inputmode="decimal" min="1" max="300" step="0.1"></label><label>Gewicht in kg<input name="kg" type="number" inputmode="decimal" min="1" max="500" step="0.1"></label><button>Werte speichern</button></form></details>'+
    '<div class="hz-journal-date"><button aria-label="Tag zurück">‹</button><strong></strong><button aria-label="Tag vor">›</button></div>'+
    '<button type="button" class="hz-new-session" hidden>Training eintragen</button>'+
    '<section class="hz-load" hidden><h3>Trainingslast</h3><strong></strong><div class="hz-meals"></div><p>Minuten × eigene Anstrengung. Nur gespeicherte Einheiten, ohne Aktivkalorien.</p></section>'+
    '<h2></h2><p>Nur eigene Einträge. Werte aus deiner Gesundheits-App werden separat angezeigt.</p>'+
    '<details class="hz-food-week"><summary>Die letzten 7 Tage</summary><p></p><div></div><small>Nur eingetragene Mahlzeiten. Tage ohne Eintrag zählen nicht zum Schnitt. Auch an erfassten Tagen können Mahlzeiten fehlen.</small></details>'+
    '<div class="hz-meals"></div><form><label>Mahlzeit<input name="meal" maxlength="60" required placeholder="z. B. Haferflocken"></label><label>kcal<input name="kcal" type="number" inputmode="numeric" min="1" max="99999" required></label><button>Eintragen</button></form>'+
    '<p role="status"></p><p class="hz-journal-ort">'+hzJournalOrt(uid).text+'</p>'+
    '<details><summary>Tagebuch löschen</summary><button type="button">'+hzJournalOrt(uid).loeschen+'</button></details></div>';
   box.append(sheet);
   const get=q=>sheet.querySelector(q),[profile,meal]=sheet.querySelectorAll('form'),status=get('[role=status]');
   const nav=get('.hz-journal-date'),list=get('.hz-journal>.hz-help-content>.hz-meals'),today=new Date();
   const dates=Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+i-6,12));
   const keys=dates.map(d=>d.toLocaleDateString('sv-SE'));
   let index=typeof requestedDay==='string'?keys.indexOf(requestedDay):6,raw,book;
   if(index<0){sheet.remove();return}
   for(const day of mealDrafts.keys())if(!keys.includes(day))mealDrafts.delete(day);
   const discard=document.createElement('button');
   discard.type='button';discard.textContent='Entwurf verwerfen';discard.hidden=true;
   meal.after(discard);
   function clearMeal(){
    mealDrafts.delete(keys[index]);meal.reset();discard.hidden=true;
   }
   discard.onclick=()=>{clearMeal();meal.elements.meal.focus()};
   meal.oninput=()=>{
    if(!owner())return;
    const name=meal.elements.meal.value,kcal=meal.elements.kcal.value;
    if(name||kcal)mealDrafts.set(keys[index],{name,kcal});
    else mealDrafts.delete(keys[index]);
    discard.hidden=!(name||kcal);
    status.textContent='';
   };
   function restoreMeal(){
    const draft=mealDrafts.get(keys[index]);
    meal.elements.meal.value=draft?.name||'';
    meal.elements.kcal.value=draft?.kcal||'';
    discard.hidden=!draft;
    if(draft)status.textContent='Mahlzeit noch nicht gespeichert.';
   }
   const close=()=>{sheet.close();sheet.remove()};
   get('button').onclick=close;
   const guard=()=>{if(!owner()||today.toDateString()!==new Date().toDateString()){close();return false}return true};
   const need=document.createElement('details');
   need.className='hz-need';
   need.innerHTML='<summary>Energiebedarf schätzen</summary>'+
    '<p>Ab 18 Jahren. Mit 18 berücksichtigt die Formel auch Wachstum. Nicht für Schwangerschaft oder Stillzeit. Wähle deine übliche Aktivität einschließlich Training.</p>'+
    '<div><label>Alter<input type="number" min="18" max="110" step="1" inputmode="numeric" autocomplete="off"></label>'+
    '<label>Formel<select><option value="">Wählen</option><option value="m">Männlich</option><option value="w">Weiblich</option></select></label>'+
    '<label>Alltag und Sport<select><option value="">Aktivität wählen</option><option value="0">Kaum aktiv</option><option value="1">Wenig aktiv</option><option value="2">Aktiv</option><option value="3">Sehr aktiv</option></select></label></div>'+
    '<output aria-live="polite"></output><p>Grobe Tagesorientierung. Aktivkalorien sind bereits berücksichtigt. Alter und Auswahl bleiben nur in dieser Ansicht.</p>'+
    '<a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html" target="_blank" rel="noopener noreferrer">Berechnungsgrundlage bei Health Canada</a>';
   get('details:last-child').before(need);
   const [age,formula,activity]=need.querySelectorAll('input,select'),estimate=need.querySelector('output');
   function calculate(){
    estimate.textContent='';
    if(!guard())return;
    const history=keys.slice(0,index+1).reverse().map(k=>book?.[k]);
    const cm=history.find(d=>d?.cm)?.cm,kg=history.find(d=>d?.kg)?.kg;
    if(!Number.isFinite(cm)||!Number.isFinite(kg)){estimate.textContent='Ergänze oben deine Größe und dein Gewicht.';return}
    if(!age.value||!age.validity.valid){estimate.textContent='Bitte gib dein Alter in ganzen Jahren ab 18 ein.';return}
    if(!formula.value||!activity.value)return;
    const result=hzEnergiebedarf(cm,kg,age.valueAsNumber,formula.value,Number(activity.value));
    estimate.textContent=result===null?'Bitte prüfe deine Körperwerte.':'Etwa '+result.toLocaleString('de-DE')+' kcal pro Tag';
   }
   need.oninput=calculate;
   need.ontoggle=()=>{if(need.open)calculate()};
   const timer=setInterval(guard,1000);
   document.addEventListener('visibilitychange',guard);
   sheet.onclose=()=>{clearInterval(timer);document.removeEventListener('visibilitychange',guard);sheet.remove()};
   sheet.showModal();
   function save(next){
    if(!guard())return false;
    try{
     if(localStorage.getItem(storage)!==raw){status.textContent='Einträge haben sich geändert. Öffne das Tagebuch erneut.';return false}
     const updated=Object.keys(next).length?JSON.stringify(next):null;
     if(updated)localStorage.setItem(storage,updated);else localStorage.removeItem(storage);
     raw=updated;book=next;status.textContent='Gespeichert.';return true;
    }catch{status.textContent='Speichern nicht möglich. Prüfe deinen Gerätespeicher.';return false}
   }
   function pendingFoodEdit(except){
    const open=list.querySelector('.hz-edit-food');
    if(!open||open===except)return false;
    open.querySelector('output').textContent='Speichere die Änderung oder brich sie ab.';
    open.elements.meal.focus();return true;
   }
   function change(patch,except){
    if(pendingFoodEdit(except))return false;
    const k=keys[index],next={...book,[k]:{...book[k],...patch}};
    if(save(next)){render();return true}
   }
   function render(){
    const day=book[keys[index]]||{},items=day.items||[];
    const previous=keys.slice(0,index+1).reverse().map(k=>book[k]);
    const cm=previous.find(d=>d?.cm)?.cm,kg=previous.find(d=>d?.kg)?.kg;
    get('summary').textContent=[cm?cm+' cm':'Größe ergänzen',kg?String(kg).replace('.',',')+' kg':'Gewicht ergänzen'].join(' · ');
    if(need.open)calculate();
    profile.elements.cm.value=cm||'';profile.elements.kg.value=day.kg||'';
    profile.elements.kg.placeholder=kg?'Zuletzt '+kg:'';
    nav.firstChild.disabled=index===0;nav.lastChild.disabled=index===6;
    nav.children[1].textContent=index===6?'Heute':dates[index].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
    const sessions=day.sessions||[],load=get('.hz-load'),loads=get('.hz-load .hz-meals');
    const add=get('.hz-new-session');
    get('.hz-edit-session')?.remove();
    add.hidden=false;
    const editSession=i=>{
     if(!guard()||!add.isConnected||get('.hz-edit-session'))return;
     const form=document.createElement('form'),entry=sessions[i];
     form.className='hz-edit-session';
     form.innerHTML='<label>Minuten<input name="minutes" type="number" inputmode="numeric" min="1" max="999" required></label><label>Anstrengung (1 bis 10)<input name="effort" type="number" inputmode="numeric" min="1" max="10" required></label><output></output><button type="submit">Speichern</button><button type="button">Abbrechen</button>';
     if(!entry?.id){
      const label=document.createElement('label'),select=document.createElement('select');
      label.className='hz-training-type';label.textContent='Trainingsart';select.name='kind';
      select.add(new Option('Ohne Angabe',''));
      for(const [key,name] of trainingTypes)select.add(new Option(name,key));
      if(trainingTypes.has(entry?.kind))select.value=entry.kind;
      label.append(select);form.prepend(label);
     }
     const {minutes,effort}=form.elements;
     minutes.value=entry?.min??'';effort.value=entry?.rpe??'';
     form.oninput=()=>{form.querySelector('output').textContent=minutes.validity.valid&&effort.validity.valid?(minutes.valueAsNumber*effort.valueAsNumber).toLocaleString('de-DE')+' BE':''};
     form.oninput();
     form.lastChild.onclick=()=>{form.remove();add.hidden=false;add.focus()};
     form.onsubmit=e=>{
      e.preventDefault();
      if(!form.isConnected||!form.checkValidity()||!guard())return;
      const next=sessions.slice();
      next[i]={...entry,min:minutes.valueAsNumber,rpe:effort.valueAsNumber};
      if(!entry?.id){
       const kind=form.elements.kind.value;
       if(trainingTypes.has(kind))next[i].kind=kind;else delete next[i].kind;
      }
      if(change({sessions:next}))add.focus();
      else form.querySelector('output').textContent=status.textContent;
     };
     add.hidden=true;add.after(form);minutes.focus();
    };
    add.onclick=()=>editSession(sessions.length);
    load.hidden=!sessions.length;loads.replaceChildren();
    const counted=journalSessions(book,keys);
    get('.hz-load strong').textContent=counted.byDay.get(keys[index]).reduce((sum,s)=>sum+s.min*s.rpe,0).toLocaleString('de-DE')+' Belastungseinheiten';
    sessions.forEach((s,i)=>{
     const row=document.createElement('div'),label=document.createElement('span'),del=document.createElement('button');
     label.textContent=sessionLabel(s)+' · '+s.min+' Min. × '+s.rpe+' = '+(s.min*s.rpe);
     if(counted.duplicates.has(s))label.textContent+=' · Bereits am '+counted.duplicates.get(s).split('-').reverse().join('.')+' gezählt';
     del.textContent='Entfernen';del.setAttribute('aria-label','Training '+(i+1)+' entfernen');
     del.onclick=()=>change({sessions:sessions.filter((_,j)=>j!==i)});
     const edit=document.createElement('button');edit.type='button';edit.textContent='Ändern';
     edit.setAttribute('aria-label','Training '+(i+1)+' ändern');
     edit.onclick=()=>editSession(i);
     row.className='hz-session-line';row.append(label,edit,del);loads.append(row);
    });
    get('h2').textContent=items.length?items.reduce((sum,m)=>sum+m.kcal,0).toLocaleString('de-DE')+' kcal':'Noch kein Eintrag';
    const week=get('.hz-food-week'),rows=week.querySelector('div');
    const totals=keys.map(k=>{
     const entries=book[k]?.items;
     return Array.isArray(entries)&&entries.length&&entries.every(m=>Number.isInteger(m?.kcal)&&m.kcal>0&&m.kcal<=99999)
      ?entries.reduce((sum,m)=>sum+m.kcal,0):null;
    });
    const recorded=totals.filter(Number.isFinite);
    week.hidden=!recorded.length;
    week.querySelector('p').textContent=recorded.length>1?'Ø '+Math.round(recorded.reduce((a,b)=>a+b,0)/recorded.length).toLocaleString('de-DE')+' kcal · '+recorded.length+' erfasste Tage':'Ein Tag erfasst';
    rows.replaceChildren();
    totals.forEach((total,j)=>{
     const btn=document.createElement('button'),value=document.createElement('strong');
     btn.type='button';btn.textContent=j===6?'Heute':dates[j].toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
     value.textContent=total===null?'Kein Eintrag':total.toLocaleString('de-DE')+' kcal';
     btn.append(value);if(j===index)btn.setAttribute('aria-current','date');
     btn.onclick=()=>{if(!btn.isConnected||!guard()||pendingFoodEdit())return;week.open=false;jump(j);week.querySelector('summary').focus()};
     rows.append(btn);
    });
    list.replaceChildren();
    items.forEach((m,i)=>{
     const row=document.createElement('div'),label=document.createElement('span'),del=document.createElement('button');
     label.textContent=m.name+' · '+m.kcal+' kcal';del.textContent='Entfernen';del.setAttribute('aria-label',m.name+' entfernen');
     del.onclick=()=>change({items:items.filter((_,j)=>j!==i)});
     const edit=document.createElement('button');edit.type='button';edit.textContent='Ändern';
     edit.setAttribute('aria-label',m.name+' ändern');row.className='hz-food-line';
     edit.onclick=()=>{
      if(!edit.isConnected||!guard())return;
      if(pendingFoodEdit())return;
      const form=meal.cloneNode(true);form.className='hz-edit-food';
      form.elements.meal.value=m.name;form.elements.kcal.value=m.kcal;
      form.querySelector('button').textContent='Änderung speichern';
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Abbrechen';
      const finish=()=>{form.remove();row.hidden=false;edit.focus()};
      cancel.onclick=finish;form.append(cancel,document.createElement('output'));
      form.onsubmit=e=>{
       e.preventDefault();
       const name=form.elements.meal.value.trim(),kcal=form.elements.kcal.valueAsNumber;
       if(!form.isConnected||!name||!Number.isInteger(kcal)||kcal<1||kcal>99999)return;
       const next=items.slice();next[i]={name,kcal};
       if(change({items:next},form))list.children[i].querySelector('button').focus();
      };
      row.hidden=true;row.after(form);form.elements.meal.focus();
     };
     row.append(label,edit,del);list.append(row);
    });
   }
   try{
    raw=localStorage.getItem(storage);book=JSON.parse(raw||'{}');
    if(!book||typeof book!=='object'||Array.isArray(book))throw Error();
    const recent=Object.fromEntries(Object.entries(book).filter(([k])=>keys.includes(k)));
    if(Object.keys(recent).length!==Object.keys(book).length&&!save(recent))return;
    render();restoreMeal();
   }catch{status.textContent='Tagebuch kann nicht geöffnet werden.';sheet.querySelectorAll('form button,.hz-journal-date button').forEach(b=>b.disabled=true)}
   const jump=i=>{if(i<0||i>6||!guard()||pendingFoodEdit())return;index=i;status.textContent='';render();restoreMeal()};
   nav.firstChild.onclick=()=>jump(index-1);nav.lastChild.onclick=()=>jump(index+1);
   profile.onsubmit=e=>{
    e.preventDefault();const {cm,kg}=profile.elements;
    if(!cm.value&&!kg.value)return;
    if(change({...(cm.value?{cm:cm.valueAsNumber}:{}),...(kg.value?{kg:kg.valueAsNumber}:{})}))get('details').open=false;
   };
   meal.onsubmit=e=>{
    e.preventDefault();const name=meal.elements.meal.value.trim(),kcal=meal.elements.kcal.valueAsNumber;
    if(!name||!Number.isInteger(kcal)||kcal<1)return;
    if(change({items:[...(book[keys[index]]?.items||[]),{name,kcal}]}))clearMeal();
   };
   get('details:last-child button').onclick=()=>{if(save({})){mealDrafts.clear();close()}};
  };
  return button;
 }
 const demo=hzWerteBeispiel();
 box.querySelector('header').after(demo);
 function linkLoad(local,week,diary,current){
  const progress=document.createElement('details');
  progress.className='hz-routine';
  progress.innerHTML='<summary><span>Deine Trainingswoche</span><b></b><span aria-hidden="true"><i></i><i></i><i></i></span><small></small></summary><p>Pro Tag mit Trainingseintrag bekommst du 10 XP, höchstens 30 in den letzten sieben Tagen. Dauer und Intensität ändern die Punkte nicht. Die Wochenpunkte zählen nur auf diesem Gerät.</p>';
  week.after(progress);
  const reflection=document.createElement('section');
  reflection.className='hz-week-feedback';
  reflection.innerHTML='<strong>Wie war deine Trainingswoche?</strong><small>'+hzJournalOrt(uid).kurz+' Bei „Zu viel“ schlägt der Fit-Inn-Coach bis zu sieben Tage keine Steigerung vor. Erneut tippen löscht die Antwort.</small><div></div><p role="status"></p>';
  progress.append(reflection);
  const choices=['Zu viel','Passt für mich','Luft für mehr'];
  const feedback=reflection.querySelector('p');
  const buttons=choices.map(label=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;
   reflection.querySelector('div').append(b);return b;
  });
  const review=document.createElement('details');
  let mixMode='min';
  review.className='hz-session-review';
  week.append(review);
  const refresh=(keepOpen=false)=>{
   if(!current()||!local.open)return;
   const today=new Date(),graph=week.querySelector('div'),heading=week.querySelector('strong'),note=week.querySelector('p');
   week.journalDay=today.toDateString();
   const expanded=keepOpen===true&&review.open;
   graph.replaceChildren();progress.hidden=true;
   review.replaceChildren();review.hidden=true;review.open=false;
   try{
    const book=JSON.parse(localStorage.getItem('sv-journal-v1:'+uid)||'{}');
    const calendar=Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+i-6,12));
    const counted=journalSessions(book,calendar.map(date=>date.toLocaleDateString('sv-SE')));
    const days=calendar.map(date=>{
     const items=book[date.toLocaleDateString('sv-SE')]?.sessions;
     const duplicate=Array.isArray(items)&&items.some(s=>counted.duplicates.has(s));
     const valid=counted.byDay.get(date.toLocaleDateString('sv-SE'));
     return {date,duplicate,items:valid,n:valid.length,sum:valid.reduce((a,s)=>a+s.min*s.rpe,0)};
    });
    const total=days.reduce((a,d)=>a+d.sum,0),count=days.reduce((a,d)=>a+d.n,0);
    const dates=days.map(d=>d.date.toLocaleDateString('sv-SE')),key=dates[6];
    const answer=book[key]?.weekFeeling;
    const known=x=>Number.isInteger(x)&&x>=0&&x<choices.length;
    const earlier=dates.slice(0,6).reverse().find(k=>known(book[k]?.weekFeeling));
    const activeDays=days.filter(d=>d.n).length;
    const context=activeDays===1?'Ein Trainingstag eingetragen.':activeDays+' Trainingstage eingetragen.';
    const responses=['Was würdest du nächste Woche kürzer halten? Sprich mit deinem Trainer über die Belastung.',
     'Was hat gut in deinen Alltag gepasst? Halte dir diesen Zeitraum wieder frei.',
     'Welche Technik möchtest du üben? Wähle eine Aufgabe aus dem Technikjahr, wenn dein Teamplan Platz lässt.'];
    feedback.textContent=known(answer)?context+' '+responses[answer]:context+' Tage ohne Eintrag bleiben offen.';
    if(earlier)feedback.textContent+=' Am '+earlier.split('-').reverse().join('.')+' war deine Antwort „'+choices[book[earlier].weekFeeling]+'“.';
    buttons.forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(answer===i));
     b.onclick=()=>{
      if(!current()||!local.open||!progress.open||progress.hidden||!count||!b.isConnected)return;
      if(new Date().toLocaleDateString('sv-SE')!==key){refresh(true);return}
      try{
       const storage='sv-journal-v1:'+uid;
       const fresh=JSON.parse(localStorage.getItem(storage)||'{}');
       if(JSON.stringify(fresh)!==JSON.stringify(book)){
        refresh(true);feedback.textContent='Einträge geändert. Prüfe deine Woche und wähle erneut.';return;
       }
       const entry={...fresh[key]};
       if(answer===i)delete entry.weekFeeling;else entry.weekFeeling=i;
       if(Object.keys(entry).length)fresh[key]=entry;else delete fresh[key];
       localStorage.setItem(storage,JSON.stringify(Object.fromEntries(dates.filter(k=>Object.hasOwn(fresh,k)).map(k=>[k,fresh[k]]))));
       refresh(true);
      }catch{feedback.textContent='Antwort nicht gespeichert. Prüfe deinen Gerätespeicher.'}
     };
    });
    if(count){
     const minutes=days.flatMap(d=>d.items).reduce((sum,s)=>sum+s.min,0);
     const title=document.createElement('summary');
     title.textContent=minutes.toLocaleString('de-DE')+' Min. · Einheiten ansehen';
     review.append(title);
     const byType=new Map();
     for(const item of days.flatMap(d=>d.items)){
      const name=sessionLabel(item).split(' · ').at(-1);
      const group=byType.get(name)||{min:0,n:0,load:0};
      group.min+=item.min;group.load+=item.min*item.rpe;group.n++;byType.set(name,group);
     }
     if(byType.size>1){
      const mix=document.createElement('section');
      mix.className='hz-training-mix';
      const modes=document.createElement('div'),distribution=document.createElement('section');
      modes.setAttribute('role','group');modes.setAttribute('aria-label','Aufteilung nach Trainingsart');
      distribution.setAttribute('aria-live','polite');
      function drawMix(){
       const time=mixMode==='min',base=time?minutes:total;
       mix.setAttribute('aria-label',time?'Trainingszeit nach Art':'Trainingslast nach Art');
       for(const control of modes.children)control.setAttribute('aria-pressed',String(control.dataset.mode===mixMode));
       distribution.replaceChildren();
       for(const [name,group] of [...byType].sort((a,b)=>b[1][mixMode]-a[1][mixMode])){
        const line=document.createElement('p'),bar=document.createElement('i');
        line.textContent=name+' · '+group[mixMode].toLocaleString('de-DE')+(time?' Min.':' BE')+' · '+group.n+(group.n===1?' Einheit':' Einheiten');
        bar.style.setProperty('--share',group[mixMode]/base*100+'%');bar.setAttribute('aria-hidden','true');
        line.append(bar);distribution.append(line);
       }
      }
      for(const [key,text] of [['min','Dauer'],['load','Trainingslast']]){
       const control=document.createElement('button');
       control.type='button';control.textContent=text;control.dataset.mode=key;
       control.onclick=()=>{if(current()&&local.open&&review.open&&control.isConnected){mixMode=key;drawMix()}};
       modes.append(control);
      }
      mix.append(modes,distribution);drawMix();
      review.append(mix);
     }
     for(const d of days.slice().reverse()){
      if(!d.n)continue;
      const date=document.createElement('strong');
      date.textContent=d.date.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
      const edit=document.createElement('button');
      edit.type='button';edit.textContent='Tag öffnen';
      edit.setAttribute('aria-label',date.textContent+' im Tagebuch öffnen');
      edit.onclick=()=>{if(current()&&local.open&&edit.isConnected)openJournal(d.date.toLocaleDateString('sv-SE'))};
      date.append(edit);review.append(date);
      for(const item of d.items){
       const line=document.createElement('div'),load=document.createElement('b');
       load.textContent=(item.min*item.rpe).toLocaleString('de-DE')+' BE';
       const origin=document.createElement('span');
       origin.textContent=sessionLabel(item);
       line.append(origin,item.min+' Min. × '+item.rpe,load);
       review.append(line);
      }
     }
     const explanation=document.createElement('p');
     explanation.textContent='Die Zahl nach den Minuten ist deine Anstrengung auf einer Skala von 1 bis 10. Tage ohne Eintrag bleiben offen.';
     review.append(explanation);review.hidden=false;review.open=expanded;
    }
    const routine=hzRoutine(days);
    progress.hidden=!count;
    progress.querySelector('b').textContent=routine.xp+' / 30 XP';
    progress.querySelector('small').textContent=routine.label;
    progress.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('earned',i<routine.xp/10));
    const max=Math.max(1,...days.map(d=>d.sum));
    heading.textContent=count?total.toLocaleString('de-DE')+' BE':'Noch keine Einträge';
    note.textContent=count?count+(count===1?' Einheit':' Einheiten')+' · Minuten × Anstrengung ergeben deine Belastungseinheiten (BE).':'Speichere nach dem Training Dauer und Anstrengung in Health. Dafür brauchst du keine Uhr.';
    if(counted.duplicates.size)note.textContent+=' Doppelte Fit-Inn-Einträge zählen einmal. Prüfe die markierten Tage im Tagebuch.';
    week.hidden=!count&&!local.classList.contains('hz-help-local');
    graph.hidden=!count;
    if(count)for(const d of days){
     const day=document.createElement('button'),bar=document.createElement('i'),label=document.createElement('small');
     day.type='button';
     day.textContent=d.n?d.sum.toLocaleString('de-DE'):'+';
     if(d.duplicate)day.textContent=(d.n?day.textContent:'')+'*';
     if(!d.n)day.className='hz-unlogged';
     bar.style.setProperty('--ratio',String(d.sum/max));
     label.textContent=d.date.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2);
     day.setAttribute('aria-label',d.date.toLocaleDateString('de-DE')+' · '+(d.n?d.sum+' BE':d.duplicate?'Schon gezählt':'Kein Eintrag')+(d.duplicate?' · Doppeleintrag':'')+' · Im Tagebuch öffnen');
     day.setAttribute('aria-haspopup','dialog');
     day.onclick=()=>{if(current()&&local.open&&day.isConnected)openJournal(d.date.toLocaleDateString('sv-SE'))};
     day.append(bar,label);graph.append(day);
    }
   }catch{heading.textContent='Tagebuch nicht verfügbar';note.textContent='Prüfe den Speicher auf deinem Gerät.'}
  };
  const launch=diary.onclick;
  const openJournal=day=>{
   launch(day);
   const sheet=box.querySelector('.hz-journal');
   if(!sheet){refresh();return}
   sheet.addEventListener('close',refresh,{once:true});
  };
  week.refreshJournal=()=>refresh(true);
  diary.onclick=()=>openJournal();
  return refresh;
 }
 const offlineHelp=document.createElement('button');
 offlineHelp.className='hz-local-launch';offlineHelp.type='button';
 offlineHelp.textContent='Health öffnen';offlineHelp.setAttribute('aria-haspopup','dialog');
 demo.after(offlineHelp);
 offlineHelp.onclick=()=>{
  if(['start','grund'].includes(box.dataset.view))screen('menü');
  const current=()=>uid&&box.isConnected&&uid===SVU?.id&&uid===HZ.bereichUid&&!SVU.jugend_spieler&&
   !document.hidden&&!window.__svbcOut&&home.dataset.bereich==='gesundheit'&&['menü','werte'].includes(box.dataset.view);
  if(!current()||box.querySelector('.hz-help-local')||box.querySelector('.hz-vitals .hz-help-open'))return;
  const local=document.createElement('dialog');
  local.className='hz-help-page hz-help-local';local.setAttribute('aria-label','Health');
  local.innerHTML='<div class="hz-help-content"><div class="hz-help-head"><button type="button">‹ Zurück</button><strong>Health</strong></div>'+
   '<h2>Deine letzten 7 Tage</h2><section class="hz-own-load"><span>Trainingslast</span><strong></strong><div></div><p></p></section></div>';
  const content=local.firstChild,week=content.querySelector('.hz-own-load'),back=local.querySelector('button');
  const diary=journalButton(),planner=hzSchlafplan();
  content.append(diary,planner,hzTrackerHilfe(os));
  const refresh=linkLoad(local,week,diary,current);
  back.onclick=()=>local.close();
  box.append(local);local.showModal();refresh();
  const guard=()=>{
   if(!current())local.close();
   else if(week.journalDay!==new Date().toDateString())week.refreshJournal();
  };
  const timer=setInterval(guard,1000);
  document.addEventListener('visibilitychange',guard);
  local.onclose=()=>{clearInterval(timer);document.removeEventListener('visibilitychange',guard);local.remove()};
 };

 const native=['ios','android'].includes(os);
 const plugin=cap?.PluginHeaders?.find?.(h=>h.name==='SVSteps');
 const supportsWeek=typeof api?.fitnessWeek==='function'&&
  (!Array.isArray(plugin?.methods)||plugin.methods.some(m=>m.name==='fitnessWeek'));
 if(!native||!supportsWeek||typeof fwGeraeteLesen!=='function'){
  if(native){
   const connect=demo.querySelector('.hz-connect'),info=demo.lastElementChild;
   delete connect.dataset.activate;connect.textContent=os==='android'?'Geräteinfo':'Update nötig';
   connect.setAttribute('aria-expanded','false');
   const title=document.createElement('strong'),body=document.createElement('span'),build=document.createElement('span');
   info.className='hz-device-help';
   title.textContent=os==='ios'?'Apple Health':'Health Connect';
   body.textContent=os==='android'?'Diese App-Version kann keine Trainingswerte aus Health Connect lesen. Dafür brauchst du eine kompatible SVBSC-Version und Android 14 oder neuer.':'In deiner installierten App fehlt der Zugriff auf Trainingswerte. Ein Update der Webansicht allein reicht dafür nicht.';
