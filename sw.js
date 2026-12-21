/* SV/BSC Scout v3 – Service Worker (speichert nur die App-Hülle, nie Spielerdaten)
   - Die App startet mit der vollständigen installierten Fassung, auch im Funkloch
   - Icons/Wappen/Chart-Bibliothek: aus dem Speicher, im Hintergrund aufgefrischt
   - Sync (Make) und version.json laufen NIE über den Speicher */
const BUILD = 'beta-0.99.523';
const CACHE = 'svbc-scout-' + BUILD;
const TEILE = /*__TEILE__*/{"app":{"sha":"d29aaabf4e1c7cd40012453d13212dbb1924c1ff0029548a664fa88ddf72ea8e","n":9064884,"teile":[["1eeee513b7e3f9993c1da8fc",119605],["cb0527198428c95931f4854a",73865],["bb52c96f9ec0fc8ca45820c9",171328],["32d068bab6f20e6465911f90",63294],["89274c0a9a6a00db4cf5c193",135222],["66e75b50fd550243a8ddaa30",66297],["6558276562890cf25f259a35",100510],["c01909b296f06f45cb8e235d",82508],["d93630c4ddbc746669dfae88",132422],["c1c4bc4b972ebfe3db50e421",55922],["01dfa892d8bc217b8013cf2e",155733],["b0713f9e80c1dcd91ba8f662",71441],["d367b63bc991016290e70f5c",90809],["645dbe0d94a80a5dc291eb6d",212865],["85e7053de435053cb71a38ee",99186],["381465b70abb486ef9e0126a",80810],["68d707800bcdd76f220fe8d4",133580],["87001f403eeb0718f1951f31",60653],["7bd0a1b21a1e724c4f1e28f2",79777],["ba017f236a64fb76f1d730b5",69348],["cb9c0b3cded68851e394d670",262703],["ed2e6b210c5b6296ab2bc66c",266116],["5bcda3e4750b8f5ca4fe81a7",80694],["ac96be9623fac98b725d833f",81464],["7257d4182479d2b19faa6935",123534],["40a0378c289bea72a80fdeb8",96659],["af0d079965ab9324deaa01b4",75843],["c4af669ef5057ad282435bd6",98563],["c1ab200b1d5402aa2ab7cded",69078],["60dd1840326c74ce251bc01f",60982],["711d4a4f0b71cf939df96a3a",210372],["c95c2afbe4344d023c6294c9",59548],["a8997aa0ab88e48a023b0473",82663],["8392596e2130964549424aed",107992],["7b1d27dd3e42cd8e90611c48",80331],["fba017bca78ac9a8ec3013d3",119180],["9e6df82054ccef1736db34e8",55867],["890ec4e337a18bb9dc9436d6",89333],["d99cb05176474c55feade561",50672],["bec21f674914559d50e4c1fc",80697],["d36da601111dad64bb18d607",219579],["15e368d5e942503beed9dd5b",104782],["634df4f915e59e66f6cd324c",60142],["a76f77b248772bcc36b8ad1d",95794],["763cf3aecaee54ced6f26ef4",51194],["d6b6bced0fa4fe9c31a001ab",77877],["99306f445ded67afaeb234bc",61569],["cdfa0cabd75f5b16271d23de",187610],["6dbc3781d9d1e0103bbd5712",262153],["cdbd5d6219dd6d710aee2f44",84343],["972b46b119712556ace96925",330482],["06c30844f1957d1c0d2ca4b0",49194],["275498548a9ecb683c32b736",139922],["b584f0b4bf73e36c9e8a6edb",115000],["681a83eee35a2046c62c47f9",49699],["747b63c7111b05bab31c11d2",101313],["a9ed133e02bb44b156eb6118",108749],["5ead6d87360d585f3772041b",69798],["40a3d0bc022b95a44eeba6ed",228526],["15b8067b813ddb5b44794ba4",55579],["58dc1ee54fd7ff6f91d74161",264996],["37fd2ae5c5b86beff6920043",60383],["8a1d2f42303b9483fa1270f8",78151],["dda15fa3fc93f9328c36b773",105592],["118985a51cb93ca37d616eae",206056],["20ab0272ba6fc4623a74e803",82767],["789e70dd24e1b1c317943a39",64949],["487db43a2e66974330e09eed",168421],["447faaa43b436af0b862ed2d",165585],["b9a3670673b6faff0ffef04b",77079],["5a6c5b19a91d06e9af63ade8",255303],["8541b29c8429f7e3d9f7e433",180777],["01e4539f721f8bca537e59f6",69851],["7424d53f3257feadb071286a",605085],["ef477779b43c368e375d191c",19118]]},"fest":{"vendor/supabase.js":"dff1e545f4f35bd42895cd6f","icons.js":"6bd060ae68307c07a25580e5","boot.js":"2254929b86168cdf13515ad5","vendor/chart.umd.min.js":"81ffafe13c37e1b25793b020"},"fitinn":"ed0373dc0443aaef15293099ebfb62e06a964ca65166c6d07ca17bacef2782f0","seite":"f22acf5636f97c22de01ff7525fe3db2441279fec2cf7315378a0f883e92c5e2"}/*__ENDE__*/;   /* vom Build: Prüfsummen, siehe „Update in Teilen“ unten */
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
