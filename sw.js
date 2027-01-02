/* SV/BSC Scout v3 – Service Worker (speichert nur die App-Hülle, nie Spielerdaten)
   - Die App startet mit der vollständigen installierten Fassung, auch im Funkloch
   - Icons/Wappen/Chart-Bibliothek: aus dem Speicher, im Hintergrund aufgefrischt
   - Sync (Make) und version.json laufen NIE über den Speicher */
const BUILD = 'beta-0.99.1314';
const CACHE = 'svbc-scout-' + BUILD;
const TEILE = /*__TEILE__*/{"app":{"sha":"4aaae12ab5a2d908311fe99c85f026b20c632249428367d6957ce522d5f89363","n":10734864,"teile":[["d4717a271ebc1920b97a16f5",119798],["4d37fdf3f5f15187cf49bbe3",75204],["26390f1fe5c78756c4bfceee",183420],["c9f522c5f317ebc703ca135c",63405],["a812bc154f85f6ee18d55a71",137342],["b1315d0d81662454a25df2a6",70102],["512addf125b77f211b91a273",79913],["fe4a3cc6c2c8acbe6671180b",101760],["29b03e530d9e6aef7fa4af35",56292],["11411fc94bbe017241aa9bf7",99724],["d9eab15ac04f04650de922d5",55183],["95e53bbc9ef542e3d020eb2d",158969],["a84e42d69d3f2399d6c79ee9",50363],["b9b71d6114456ea607bbb2c1",114405],["183036e2a5eb9b4a2d1c84a6",173694],["edc892b73d03e06c7c93d63d",55378],["7652fdc0d82675ce8f540c4e",104750],["4bf275e2248a83eb905744c9",83328],["4b82458c02e6d76d18d66bdc",138379],["49096c62b87c7368d394c033",65160],["3c8ba4df33d2a2a6f6d41e5c",79782],["3da5985f010792b596b12b89",70873],["f6923574b52f6975fa765f31",136469],["903c20a5e4fd76ec62e5dcdf",54851],["9e1b16390c03800b7ce1e22b",262744],["33adf0969837b64d4fb27e32",266403],["c5a2f4aa0944f69b82db0577",80996],["ef193574b2be04e5490b66da",86410],["de91207c8fc991ea4a194f16",131731],["203e9a03341a20292290751a",99122],["407687bd81a301d011e8b33a",81601],["61ceb1f7515d12a21a955d75",146825],["70daedbd27bd4cddca59c6e0",72163],["2820128a21e282a060b5a327",66401],["c433fb822f44a4db1ef97a3e",214797],["9013f23cddb4a9ddde6ee2f8",63706],["447ce2c84858385e6d683d35",91581],["3f95c3d2041d4b10f3e5b5da",213475],["fba017bca78ac9a8ec3013d3",119180],["9e6df82054ccef1736db34e8",55867],["593643c11c489bbabd1ea56c",91354],["d24b5cc9c69624a9dbb184bd",56713],["99c64142badaf98a68567744",89972],["5cb93912c67ebbadf73892dc",180239],["24861a2892b0ecf2fc8830f1",51901],["1a506ed57c71cd069cafd1e5",111780],["a8f31b166ca2c9246ce5efcf",61337],["672ed516839cee33b11bd280",95896],["517cf8f704f4b39e55dc2257",89776],["756dd6e2a9e026b64f38e1e7",83397],["88f787cd585c48a073c86932",69617],["ac130ef944c3a1eb8981dd68",58550],["4578a5367c882b603ee86b35",85719],["d6183197f216def1efb6469d",190179],["ea1e0e780efcabbb53b450e0",64307],["41ee004bc09f093693ff3b00",69033],["358c084662a9e92cf2cadfaa",182716],["71ca9a1ebc07436125cea452",71120],["22192fd721ae39e576730bc3",332587],["06c30844f1957d1c0d2ca4b0",49194],["f9874d01c1a15c4980ff7e8a",143343],["7e1214fa3e48f4d5116a48fc",128306],["681a83eee35a2046c62c47f9",49699],["eed4d7dc55e4afdbe543ecfa",144492],["3e30be59edc1ba734f7614db",131142],["8cabb60788533d7f8c8373d1",70425],["08f325a77c6c961b0756f4f5",220362],["007fc79c30e4d282fd347ba8",58166],["ebc683ccde062e0a8d3b0003",50345],["24ff26dfbdea7deef05ce081",286225],["cc2641808c8542539b6444c1",69425],["5b5fc665c19e007ca0f02b9a",63044],["7e8efbe4642afb70eee6030f",70023],["9c2d43c080d03fdaf710f0c7",106113],["e09b2fff59d1533693ba1df3",63184],["f27735c9337dda066b617ee0",175454],["f952fce962b74b6a10d3167e",73731],["789e70dd24e1b1c317943a39",64949],["b4513a3fa7eff0948b637726",111235],["5d6c85657c99dad3ccb679d5",102947],["470bffab30796b7fe6550246",195802],["251bccf7e90d8d6a519f06be",60450],["fa9425432e8e0a7ddbd505b0",59206],["37c4083b0120322ca2b8fc4d",262245],["129b6a7fae228b02ba02d711",431828],["273f9fb966aad7ffc57b9b81",150696],["285bd7050346a20d78d70d32",64099],["ce4b3e5850f17d4481d29ced",88992],["ac68a66b5b93995de73ef1ab",66153],["a9eb32d8db4d54dc4ccfa61b",116494],["3358686d808e66b2660b01e2",109047],["b1030e8b5b436aab192b7ff7",124155],["cd85154b278523a15c1bd42e",96535],["ef4d5601e555ee7185017e28",100761],["ba483ac6e50aedb059902906",102234],["b39511de8f1bddec5e5030d3",56624]]},"fest":{"vendor/supabase.js":"dff1e545f4f35bd42895cd6f","icons.js":"6bd060ae68307c07a25580e5","boot.js":"5e7c04501b4a9386a5524b64","vendor/chart.umd.min.js":"81ffafe13c37e1b25793b020"},"fitinn":"c36b59d631ba716bf6ec383bbf8f602201aa5c44cdeaddd1b0bba28869bc2879","seite":"c62674c00d53b98ca2b09ffc442c591be80a8ab194c934032e6dc011c380ea48"}/*__ENDE__*/;   /* vom Build: Prüfsummen, siehe „Update in Teilen“ unten */
const fv = p => './' + p + '?v=' + (TEILE && TEILE.fest && TEILE.fest[p] ? TEILE.fest[p].slice(0, 12) : BUILD);   /* feste Datei: Prüfsumme statt Version in der Adresse */
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-64.png', './push-m-96.png', './crest.svg', './logo.png',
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
        icon:'./icon-192.png',badge:'./push-m-96.png',tag:'svbc-spielerstart',data:{spielerstart:true}});
    })());return;
  }
  const title = String(d.title || 'SV/BSC Sportzentrale').slice(0, 120);
  const opts = { body: String(d.body || '').slice(0, 400), icon: './icon-192.png', badge: './push-m-96.png', tag: d.tag || 'svbc-scout',
    renotify: true, data: { url: d.url || './#kandidaten', frage: d.frage || null }, lang: 'de' };
  // Frage mit zwei Knöpfen direkt in der Mitteilung (Beta 0.99.4, siehe 138_fragen.sql)
  if (d.frage) opts.actions = [{ action: 'ja', title: String(d.ja || 'Ja').slice(0, 30) }, { action: 'nein', title: String(d.nein || 'Nein').slice(0, 30) }];
  e.waitUntil((async () => {
    const m=await svPushFreigabe();if(!m)return;
    const neutral=m.alt||(m.wechsel&&d.svbc_empfaenger!==m.uid);
    if(d.svbc_empfaenger&&m.uid&&d.svbc_empfaenger!==m.uid)return;
    const anzeige=neutral?{icon:'./icon-192.png',badge:'./push-m-96.png',tag:'svbc-hinweis',lang:'de',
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
