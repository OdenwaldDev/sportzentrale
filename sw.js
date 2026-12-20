/* SV/BSC Scout v3 – Service Worker (speichert nur die App-Hülle, nie Spielerdaten)
   - Die App startet mit der vollständigen installierten Fassung, auch im Funkloch
   - Icons/Wappen/Chart-Bibliothek: aus dem Speicher, im Hintergrund aufgefrischt
   - Sync (Make) und version.json laufen NIE über den Speicher */
const BUILD = 'beta-0.99.488';
const CACHE = 'svbc-scout-' + BUILD;
const TEILE = /*__TEILE__*/{"app":{"sha":"e03e645ca315c7f06b22d3686a6e26e80684208050da08c16e65c21234ebac21","n":8919712,"teile":[["1eeee513b7e3f9993c1da8fc",119605],["a207956d586ea78038d1065a",73865],["338204f89e6507b151c6eb9a",166070],["32d068bab6f20e6465911f90",63294],["36ed258af70507f2e7a2f238",135088],["071db950d6d75aec7af7d70c",64623],["6558276562890cf25f259a35",100510],["c01909b296f06f45cb8e235d",82508],["d93630c4ddbc746669dfae88",132422],["c1c4bc4b972ebfe3db50e421",55922],["01dfa892d8bc217b8013cf2e",155733],["b0713f9e80c1dcd91ba8f662",71441],["d367b63bc991016290e70f5c",90809],["1cb726b062022f9853312d29",212418],["85e7053de435053cb71a38ee",99186],["381465b70abb486ef9e0126a",80810],["6f742315d8ffac80f3c1c311",133432],["560434ed8a38b2f8ae751d69",60581],["c7b0fa1db7758704692dc956",79725],["2fc96a601d2fb14c587401f0",69602],["6176178b8cdb810a63ed1827",262434],["4747bd21cab387ae516fc06a",262297],["fdb83870f2adbf9539709421",72331],["ac96be9623fac98b725d833f",81464],["7257d4182479d2b19faa6935",123534],["40a0378c289bea72a80fdeb8",96659],["25bfe3b45ce17cdb5a897b27",75578],["00636c575039fa8becad42f2",88186],["c1ab200b1d5402aa2ab7cded",69078],["820087d6a6f13f95ad4061b8",60645],["711d4a4f0b71cf939df96a3a",210372],["c95c2afbe4344d023c6294c9",59548],["5e3ce74ad19b42716cda0a1e",82568],["5cb35704219c3723d2d3eaad",182893],["fba017bca78ac9a8ec3013d3",119180],["9e6df82054ccef1736db34e8",55867],["f2aaaeef51764f49114b8fc6",79696],["d99cb05176474c55feade561",50672],["47efcfb2e80949244205065f",69180],["619c56028eb641159135c07f",215453],["da94f76b69e88eb8d70cbf8c",104759],["727e05994aef7e27523b4095",60024],["87db4b64c35fa535224ac8ed",95698],["a53d72d451ea231232c953d0",51122],["d6b6bced0fa4fe9c31a001ab",77877],["99306f445ded67afaeb234bc",61569],["bb949d0e910a48da61e97fbe",179190],["2affa5bd4e0f323dcf594b2e",261726],["f2346c3265ea669ec3d48d5c",71020],["54215a5e912d788b2eb5da0a",330390],["06c30844f1957d1c0d2ca4b0",49194],["275498548a9ecb683c32b736",139922],["a712bf4f99d0ae5c0b5c832e",114876],["681a83eee35a2046c62c47f9",49699],["1563c77d2d9e8f63876b141b",101213],["a9ed133e02bb44b156eb6118",108749],["5ead6d87360d585f3772041b",69798],["40a3d0bc022b95a44eeba6ed",228526],["15b8067b813ddb5b44794ba4",55579],["dca97906f5124efb3c144ec7",262252],["eda14d078e5f55f80d189428",52877],["ccfe36c6dcb9bd42dbc1a032",78129],["dda15fa3fc93f9328c36b773",105592],["ff5c91c59ade3a7bc81332b0",196453],["9f3ac4b393fb351df91b71e8",82502],["789e70dd24e1b1c317943a39",64949],["cd10d1d63a46e7b11a1ba7f9",168405],["98d738bb05badd99b926a881",165555],["b9a3670673b6faff0ffef04b",77079],["315d2fd2e91232e116b2967b",247608],["3a073257ad535b0f68608d70",174139],["968cd53772791a7b24ae707b",69740],["4fe9e7e7717620be9eadff87",579104],["ef477779b43c368e375d191c",19118]]},"fest":{"vendor/supabase.js":"dff1e545f4f35bd42895cd6f","icons.js":"4e8b7d861289247d459c4de6","boot.js":"dabec7819cfc24edaee372b3","vendor/chart.umd.min.js":"81ffafe13c37e1b25793b020"},"fitinn":"ed0373dc0443aaef15293099ebfb62e06a964ca65166c6d07ca17bacef2782f0","seite":"3bba8a841f30bbb96830cad4faaebf1950cb7621a0a5a35ca082b03b439005cf"}/*__ENDE__*/;   /* vom Build: Prüfsummen, siehe „Update in Teilen“ unten */
const fv = p => './' + p + '?v=' + (TEILE && TEILE.fest && TEILE.fest[p] ? TEILE.fest[p].slice(0, 12) : BUILD);   /* feste Datei: Prüfsumme statt Version in der Adresse */
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-64.png', './crest.svg', './logo.png',
  './fonts/inter-var.woff2', './fonts/barlowc-700.woff2', fv('vendor/supabase.js'), fv('icons.js'), fv('boot.js'), './app.js?v=' + BUILD, fv('vendor/chart.umd.min.js')];
const PAGE_KEY = './';

/* ---------- Update in Teilen (Beta 0.99.44, v3/tools/teile.py) ----------
   Der Build schreibt oben (TEILE) die Prüfsummen hinein: app.js zerlegt in Stücke, dazu die festen Dateien der Hülle.
   Beim Update holt dieser Service Worker nur die Stücke, die es in der Vorversion nicht gab, setzt app.js aus
   der alten Datei und den neuen Stücken zusammen, prüft die Prüfsumme der ganzen Datei und legt sie in den
   Speicher. Die Seite lädt weiter genau eine Datei app.js. Geht dabei irgendetwas schief, wird wie früher die
   ganze Datei geladen. */
const APP_KEY = './app.js?v=' + BUILD;
const TEILE_KEY = './__teile.json';
const LESER_KEY = './__appfenster.json';
const FITINN_KEY = './fitinn-intern.js?v=' + BUILD;

async function teileAlt() {                     /* Speicher der Vorversion mit ihrer Teileliste */
  if (!TEILE) return null;
  try {
    for (const k of (await caches.keys()).reverse()) {
      if (k === CACHE || !k.startsWith('svbc-scout-')) continue;
      const c = await caches.open(k), m = await c.match(TEILE_KEY); if (!m) continue;
      const j = await m.json(); if (j && typeof j.build === 'string') return { c, j };
    }
  } catch (_) {}
  return null;
}
async function pruefsumme(blob) {
  const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join('');
}
async function teileApp(c, alt, signal) {               /* true: app.js liegt geprüft im Speicher */
  if (!TEILE || !TEILE.app || !self.crypto || !crypto.subtle) return false;
  let blob = null; const wo = {};
  if (alt && alt.j.app && Array.isArray(alt.j.app.teile)) {
    const r = await alt.c.match('./app.js?v=' + alt.j.build);
    if (r) { blob = await r.blob(); let p = 0; alt.j.app.teile.forEach(t => { wo[t[0]] = [p, p + t[1]]; p += t[1]; }); if (p !== blob.size) blob = null; }
  }
  let ganz;
  if (blob) {
    const st = await Promise.all(TEILE.app.teile.map(async t => {
      const w = wo[t[0]]; if (w && w[1] - w[0] === t[1]) return blob.slice(w[0], w[1]);
      const r = await fetch(new Request('./t/' + t[0] + '.js', { cache: 'no-store', signal })); if (!r.ok) throw new Error('Teil fehlt');
      const b = await r.blob(); if (b.size !== t[1]) throw new Error('Teil hat die falsche Größe'); return b;
    }));
    ganz = new Blob(st, { type: 'text/javascript' });
  } else {                                      /* keine verwendbare Vorversion: die vollständige Datei frisch laden und prüfen */
    const r = await fetch(new Request(APP_KEY, { cache: 'no-store', signal })); if (!r.ok) throw new Error('App fehlt');
    ganz = await r.blob();
  }
  if (ganz.size !== TEILE.app.n) throw new Error('Größe passt nicht');
  const h = await pruefsumme(ganz);
  if (h !== TEILE.app.sha) throw new Error('Prüfsumme passt nicht');
  await c.put(APP_KEY, new Response(ganz, { status: 200, headers: { 'content-type': 'text/javascript; charset=utf-8', 'content-length': String(ganz.size) } }));
  return true;
}
async function geprueftSpeichern(cache, key, hash, signal) {
  // Auch eine HTTP-200-Antwort kann beim Ausrollen noch den vorigen Dateistand enthalten.
  const passt = async r => r && r.ok && (await pruefsumme(await r.clone().blob())).startsWith(hash);
  if (key !== PAGE_KEY) {
    const bisher = await caches.match(key);
    if (await passt(bisher)) { await cache.put(key, bisher); return; }
  }
  const r = await fetch(new Request(key, { cache: 'no-store', signal }));
  if (!await passt(r)) throw new Error('Dateistand passt nicht: ' + key);
  await cache.put(key, r);
}
function teileSicher(url) {                     /* Adresse, deren Inhalt die Prüfsumme festlegt: aus dem Speicher, ohne Nachfrage im Netz */
  if (!TEILE) return false;
  const sc = new URL(self.registration.scope); if (url.origin !== sc.origin || !url.pathname.startsWith(sc.pathname)) return false;
  const p = url.pathname.slice(sc.pathname.length), v = url.searchParams.get('v');
  if (p === 'app.js') return !!TEILE.app && v === BUILD;
  if (p === 'fitinn-intern.js') return !!TEILE.fitinn && v === BUILD;
  return !!(TEILE.fest && TEILE.fest[p]) && v === TEILE.fest[p].slice(0, 12);
}
async function ausSpeicher(req) {
  const c = await caches.open(CACHE);
  const p = new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length);
  const key = p === 'app.js' ? APP_KEY : p === 'fitinn-intern.js' ? FITINN_KEY : fv(p);
  const hit = await c.match(key); if (hit) return hit;
  const hash = p === 'app.js' ? TEILE.app.sha : p === 'fitinn-intern.js' ? TEILE.fitinn : TEILE.fest[p];
  await geprueftSpeichern(c, key, hash);
  return (await c.match(key)) || Response.error();
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const alt = await teileAlt();
    if (!TEILE || !TEILE.seite || !TEILE.app) throw new Error('Teileliste unvollständig');
    // Nur ein vollständig nutzbarer Kern darf die bisherige Fassung ablösen.
    const abruf = new AbortController();
    const timeout = setTimeout(() => abruf.abort(), 120000);
    try {
      await Promise.all([
        geprueftSpeichern(c, PAGE_KEY, TEILE.seite, abruf.signal),
        TEILE.fitinn && geprueftSpeichern(c, FITINN_KEY, TEILE.fitinn, abruf.signal),
        ...Object.entries(TEILE.fest).map(([p, hash]) => geprueftSpeichern(c, fv(p), hash, abruf.signal)),
        (async () => {
          let fertig = false;
          if (alt) try { fertig = await teileApp(c, alt, abruf.signal); } catch (_) {}
          if (!fertig && !await teileApp(c, null, abruf.signal)) throw new Error('App konnte nicht geprüft werden');
        })()
      ]);
    } catch (fehler) {
      abruf.abort();
      if (!await c.match(TEILE_KEY) && !await c.match(LESER_KEY)) await caches.delete(CACHE);
      throw fehler;
    } finally { clearTimeout(timeout); }
    await c.put(TEILE_KEY, new Response(JSON.stringify({ build: BUILD, app: TEILE.app, fest: TEILE.fest })));
    // Schriften und Bilder werden zusätzlich für den Offline-Einstieg gespeichert.
    const optional = new AbortController();
    const frist = setTimeout(() => optional.abort(), 1500);
    try {
      await Promise.all(SHELL.filter(u => u !== PAGE_KEY && u !== APP_KEY && !u.includes('?v=')).map(async u => {
        try {
          const r = await caches.match(u) || await fetch(new Request(u, { cache: 'reload', signal: optional.signal }));
          if (r.ok) await c.put(u, r);
        } catch (_) {}
      }));
    } finally { clearTimeout(frist); }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const vorher = (await caches.keys()).filter(k => k.startsWith('svbc-scout-') && k !== CACHE).reverse();
    // Ein altes Fenster kann seine app.js erst nach dem Login anfordern. Behalte genau seine Fassung,
    // auch wenn es bei einer weiteren Veröffentlichung immer noch offen ist.
    const fenster = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .filter(f => istAppSeite(new URL(f.url))).map(f => f.id);
    const zugeordnet = new Set(), behalten = new Map();
    let bisher, vorversion, ohneTeile;
    for (const key of vorher) {
      const c = await caches.open(key);
      const leser = await c.match(LESER_KEY);
      if (!bisher && leser) bisher = key;
      if (!vorversion && await c.match(TEILE_KEY)) vorversion = key;
      if (!ohneTeile && await c.match(PAGE_KEY) && await c.match('./app.js?v=' + key.slice('svbc-scout-'.length))) ohneTeile = key;
      const ids = leser ? (await leser.json()).filter(id => fenster.includes(id)) : [];
      behalten.set(key, ids);
      ids.forEach(id => zugeordnet.add(id));
    }
    // Neue Fenster wurden vom zuvor aktiven Worker bedient. Dazu gehören ältere Versionen ohne Leserliste.
    bisher = bisher || vorversion || ohneTeile;
    if (bisher) behalten.get(bisher).push(...fenster.filter(id => !zugeordnet.has(id)));
    for (const [key, ids] of behalten) {
      if (ids.length) await (await caches.open(key)).put(LESER_KEY, new Response(JSON.stringify(ids)));
      else await caches.delete(key);
    }
    await (await caches.open(CACHE)).put(LESER_KEY, new Response('[]'));
    await self.clients.claim();
    /* 0.33: offenen Fenstern sagen, dass eine neue Version da ist, sie laden dann von selbst neu */
    try { const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); list.forEach(c => { try { c.postMessage({ svbcNeu: BUILD }); } catch (_) {} }); } catch (_) {}
  })());
});

function istAppSeite(url) {
  const scope = new URL(self.registration.scope);
  return url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html');
}

async function installierteSeite() {
  const c = await caches.open(CACHE);
  const seite = await c.match(PAGE_KEY); if (seite) return seite;
  await geprueftSpeichern(c, PAGE_KEY, TEILE.seite);
  return (await c.match(PAGE_KEY)) || Response.error();
}

async function assetStaleWhileRevalidate(req, key) {
  const c = await caches.open(CACHE);
  const hit = await c.match(key || req);            /* exakt (inkl. ?v=Build): neue Version holt sich neuen Code */
  const upd = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(key || req, r.clone()); return r; }).catch(() => null);
  return hit || (await upd) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('make.com') || url.hostname.endsWith('supabase.co') || url.pathname.includes('/rest/v1/') || url.pathname.includes('/auth/v1/') || url.pathname.includes('/functions/v1/')) return;  /* Daten & Anmeldung nie speichern */
  if (url.pathname.endsWith('/version.json')) return;         /* Update-Prüfung immer live */
  if (url.pathname.includes('/formulare/')) return;          /* Vereinsformulare (PDF) nie in den App-Speicher */
  if (url.pathname.endsWith('/team.html') || url.pathname.endsWith('/portal.js') || /\/(b-)?[A-Za-z0-9]{8,40}$/.test(url.pathname)) return;  /* Spielerseite + kurze Links immer frisch */
  const scope = new URL(self.registration.scope);
  if (istAppSeite(url)) { e.respondWith(installierteSeite()); return; }
  if (req.mode === 'navigate') return; /* Eigenständige Formulare gehören nicht auf den Cacheplatz der Vereins-App. */
  if (teileSicher(url)) { e.respondWith(ausSpeicher(req)); return; }   /* 0.99.44: sonst lädt die Nachfrage im Hintergrund doch wieder die ganze Datei */
  const pfad = url.pathname.slice(scope.pathname.length);
  const version = url.searchParams.get('v');
  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname) && version &&
      (pfad === 'app.js' || pfad === 'fitinn-intern.js' || Object.prototype.hasOwnProperty.call(TEILE.fest, pfad))) {
    // Separate Einstiegsseiten verwenden beim Supabase-Skript teils noch die Buildnummer.
    if (version === BUILD && TEILE.fest[pfad]) { e.respondWith(ausSpeicher(req)); return; }
    e.respondWith((async () => {
      const key = './' + pfad + '?v=' + encodeURIComponent(version);
      const alt = await caches.match(key); if (alt) return alt;
      const name = 'svbc-scout-' + version;
      if (!(await caches.has(name))) {
        if (pfad === 'vendor/supabase.js' && req.referrer && !istAppSeite(new URL(req.referrer))) return fetch(req);
        return Response.error();
      }
      const c = await caches.open(name), plan = await c.match(TEILE_KEY);
      const hash = plan && (await plan.json()).fest?.[pfad];
      return (hash && await c.match('./' + pfad + '?v=' + hash.slice(0, 12))) || Response.error();
    })()); return;
  }
  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname + 't/')) return;   /* Stücke holt nur dieser Service Worker selbst */
  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname)) { e.respondWith(assetStaleWhileRevalidate(req)); return; }
  if (url.hostname === 'cdnjs.cloudflare.com') { e.respondWith(assetStaleWhileRevalidate(req)); return; }
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  if (e.data?.svbcStand && e.ports[0]) e.ports[0].postMessage({ svbcNeu: BUILD });
});

/* ---------- Erinnerungen (Push) ---------- */
// Freigabe und Konto liegen getrennt vom Versionscache. Ohne bestätigte Zuordnung
// bleiben private Inhalte auch dann geschlossen, wenn das Netz beim Abmelden abbricht.
async function svPushFreigabe(){
  try{const c=await caches.open('svbc-push-freigabe');
    const r=await c.match(new URL('./__push_freigabe',self.registration.scope).href);
    if(!r)return {alt:true};const m=await r.json();return m?.an&&m.uid&&m.id?m:null;
  }catch(e){return null;}
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  if(d.spielerstart===true){
    e.waitUntil((async()=>{
      const c=await caches.open('svbc-spielerstart'), marke=await c.match(new URL('./__wartend',self.registration.scope).href);
      if(!marke)return;
      await self.registration.showNotification('Du bist freigeschaltet',{body:'Öffne die Vereins-App und melde dich an.',
        icon:'./icon-192.png',tag:'svbc-spielerstart',data:{spielerstart:true}});
    })());return;
  }
  const title = String(d.title || 'SV/BSC Sportzentrale').slice(0, 120);
  const opts = { body: String(d.body || '').slice(0, 400), icon: './icon-192.png', badge: './favicon-64.png', tag: d.tag || 'svbc-scout',
    renotify: true, data: { url: d.url || './#kandidaten', frage: d.frage || null }, lang: 'de' };
  // Frage mit zwei Knöpfen direkt in der Mitteilung (Beta 0.99.4, siehe 138_fragen.sql)
  if (d.frage) opts.actions = [{ action: 'ja', title: String(d.ja || 'Ja').slice(0, 30) }, { action: 'nein', title: String(d.nein || 'Nein').slice(0, 30) }];
  e.waitUntil((async () => {
    const m=await svPushFreigabe();if(!m)return;
    const neutral=m.alt||(m.wechsel&&d.svbc_empfaenger!==m.uid);
    if(d.svbc_empfaenger&&m.uid&&d.svbc_empfaenger!==m.uid)return;
    const anzeige=neutral?{icon:'./icon-192.png',badge:'./favicon-64.png',tag:'svbc-hinweis',lang:'de',
      body:'Öffne die Vereins-App, um deine Mitteilungen zu sehen.',data:{neutral:true}}:opts;
    anzeige.data.geraet=m.id||'alt';
    await self.registration.showNotification(neutral?'SV/BSC Mörlenbach':title,anzeige);
    const jetzt=await svPushFreigabe();if(!jetzt||(jetzt.id||'alt')!==anzeige.data.geraet){for(const n of await self.registration.getNotifications({tag:anzeige.tag}))if(n.data?.geraet===anzeige.data.geraet)n.close();return;}
    if(neutral)return;

    try { if (self.navigator && self.navigator.setAppBadge) { if (d.n > 0) await self.navigator.setAppBadge(d.n); else await self.navigator.clearAppBadge(); } } catch (_) {}
  })());
});
self.addEventListener('notificationclick', e => {
  if(e.notification.data?.spielerstart){e.notification.close();e.waitUntil(clients.openWindow(new URL('./spielerstart.html', self.registration.scope).href));return;}

  e.notification.close();
  const scope = self.registration.scope;
  let target = scope;
  const nd = e.notification.data || {};
  const roh = (e.action === 'ja' || e.action === 'nein') && nd.frage ? './#frage=' + nd.frage + ':' + e.action : (nd.url || './#kandidaten');
  try { const u = new URL(roh, scope); if (u.origin === new URL(scope).origin) target = u.href; } catch (_) {}
  const ziel = target.split('#')[1] || 'kandidaten';
  e.waitUntil((async () => {
    const m=await svPushFreigabe();if(!m)return;
    if(nd.geraet&&nd.geraet!==(m.id||'alt'))return;
    if(m.alt||nd.neutral||!nd.geraet){await self.clients.openWindow(scope);return;}
    // Merkzettel: falls das Handy die Adresse beim Öffnen verliert (iPhone-App), holt die App das Ziel beim Start ab
    try { const c = await caches.open('svbc-ziel'); await c.put(new Request(new URL('./__ziel', scope).href), new Response(JSON.stringify({ ziel, t: Date.now() }), { headers: { 'content-type': 'application/json' } })); } catch (_) {}
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (istAppSeite(new URL(target))) for (const c of list) {
      if (!istAppSeite(new URL(c.url))) continue;
      try {
        await c.focus();
        c.postMessage(/^[a-z]+$/.test(ziel) ? { svbcGo: ziel } : { svbcZiel: ziel });
        return;
      } catch (_) { /* Das Fenster kann inzwischen geschlossen sein. */ }
    }
    await self.clients.openWindow(target);
  })());
});
