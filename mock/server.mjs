// Mock server — Family Travel Co-Pilot. Nol dependency, state in-memory (restart = reset).
// Kontrak: docs/MOCK-API.md
import http from 'node:http';
import { randomUUID, randomBytes } from 'node:crypto';

const PORT = Number(process.env.PORT || 4001);
const MAX_BODY = 2 * 1024 * 1024;
const EVENT_RING = 200;
const PHASES = [
  'DRAFT', 'PRE_DEPARTURE', 'TRANSIT', 'ARRIVAL_OFFLOADING',
  'STAY', 'PRE_CHECKOUT', 'FINAL_SWEEP', 'COMPLETED',
];
const ACTION_STATUS = { DONE: 'PACKED', LATER: 'PENDING' };
const FAMILY_KEY = 'demo-family';

const db = {
  trips: new Map(), members: new Map(), items: new Map(), stops: new Map(),
  memories: new Map(), scans: new Map(), debriefs: new Map(),
  pushSubs: new Map(), alerts: new Map(),
  actions: new Map(), // `${tripId}:${clientActionId}` -> response body
  events: new Map(),  // tripId -> [{id,event,data}]
  seq: new Map(),     // tripId -> last event id
  tokens: new Map(),  // token -> {tripId, memberId}
  subs: new Map(),    // tripId -> Set<res>
};

const nowIso = () => new Date().toISOString();
const uid = (p) => `${p}_${randomUUID()}`;
const token = () => randomBytes(24).toString('base64url');
const round2 = (n) => Math.round(n * 100) / 100;

// ---------- SSE ----------
function emit(tripId, event, data) {
  const id = (db.seq.get(tripId) || 0) + 1;
  db.seq.set(tripId, id);
  if (!db.events.has(tripId)) db.events.set(tripId, []);
  const ring = db.events.get(tripId);
  ring.push({ id, event, data });
  if (ring.length > EVENT_RING) ring.shift();
  const frame = `id: ${id}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of db.subs.get(tripId) || []) res.write(frame);
}

// ---------- HTTP helpers ----------
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Last-Event-ID');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function send(res, status, body) {
  cors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const fail = (res, status, code, message) => send(res, status, { error: { code, message } });

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      if (!tooLarge) chunks.push(c);
    });
    req.on('end', () => {
      if (tooLarge) {
        return reject(Object.assign(new Error('body too large'), { status: 413, code: 'PAYLOAD_TOO_LARGE' }));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(Object.assign(new Error('body must be a JSON object'), { status: 400, code: 'VALIDATION' }));
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('invalid JSON body'), { status: 400, code: 'VALIDATION' }));
      }
    });
    req.on('error', reject);
  });
}

function auth(req, res) {
  const header = req.headers.authorization || '';
  const url = new URL(req.url, 'http://x');
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const t = bearer || url.searchParams.get('token') || '';
  if (!t) return fail(res, 401, 'NO_TOKEN', 'Header Authorization: Bearer <token> wajib diisi.');
  const sess = db.tokens.get(t);
  if (!sess) return fail(res, 401, 'INVALID_TOKEN', 'Token tidak dikenal atau sudah kedaluwarsa.');
  if (sess.expiresAt && Date.parse(sess.expiresAt) < Date.now()) return fail(res, 401, 'INVALID_TOKEN', 'Sesi demo kedaluwarsa.');
  const trip = db.trips.get(sess.tripId);
  const member = db.members.get(sess.memberId);
  if (!trip || !member) return fail(res, 401, 'INVALID_TOKEN', 'Sesi menunjuk trip/anggota yang sudah tidak ada.');
  return { trip, member, token: t };
}

// Sesi opsional: tanpa token / token mati = tidak ada sesi, bukan error.
// includeExpired: reset-demo path — an expired demo token must still resolve.
function optionalAuth(req, includeExpired = false) {
  const header = req.headers.authorization || '';
  const url = new URL(req.url, 'http://x');
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const t = bearer || url.searchParams.get('token') || '';
  if (!t) return null;
  const sess = db.tokens.get(t);
  if (!sess) return null;
  if (!includeExpired && sess.expiresAt && Date.parse(sess.expiresAt) < Date.now()) return null;
  const trip = db.trips.get(sess.tripId);
  const member = db.members.get(sess.memberId);
  if (!trip || !member) return null;
  return { trip, member, token: t };
}

const requireTrip = (res, tripId) => {
  const trip = db.trips.get(tripId);
  if (!trip) fail(res, 404, 'TRIP_NOT_FOUND', `Trip ${tripId} tidak ditemukan.`);
  return trip;
};

const requireOwnership = (res, sess, trip) => {
  if (sess.trip.id !== trip.id) {
    fail(res, 403, 'FORBIDDEN', 'Token bukan milik trip ini.');
    return false;
  }
  return true;
};

const itemsOf = (tripId) => [...db.items.values()].filter((i) => i.tripId === tripId);

function addItem(tripId, memberId, o) {
  const item = {
    id: uid('item'), tripId, assignedTo: memberId, quantity: 1, isPerishable: false,
    priority: 'NORMAL', status: 'PENDING', locationNote: null, remindCount: 0,
    isCoreMustHave: false, fromPastTrip: false, updatedAt: nowIso(), ...o,
  };
  db.items.set(item.id, item);
  return item;
}

const PLAN_TEMPLATE = [
  { name: 'Koper keluarga', category: 'ESSENTIAL', storageZone: 'TRUNK', offloadPolicy: 'MUST_OFFLOAD', priority: 'CRITICAL', iconKey: 'luggage', isCoreMustHave: true },
  { name: 'Tas obat', category: 'HEALTH_MEDICINE', storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD', priority: 'CRITICAL', iconKey: 'pill', isCoreMustHave: true, locationNote: 'Jok tengah' },
  { name: 'Dokumen & STNK', category: 'DOCUMENT', storageZone: 'CABIN', offloadPolicy: 'STAY_IN_VEHICLE', priority: 'CRITICAL', iconKey: 'document', isCoreMustHave: true },
  { name: 'Susu & buah', category: 'SNACK_DRINK', storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD', priority: 'HIGH', iconKey: 'milk', isCoreMustHave: true, isPerishable: true },
  { name: 'Charger HP', category: 'ESSENTIAL', storageZone: 'PERSONAL_BAG', offloadPolicy: 'MUST_OFFLOAD', priority: 'HIGH', iconKey: 'charger', isCoreMustHave: true },
  { name: 'Botol minum anak', category: 'KID_GEAR', storageZone: 'CABIN', offloadPolicy: 'STAY_IN_VEHICLE', iconKey: 'bottle', isCoreMustHave: true },
  { name: 'Lampu emergency', category: 'ESSENTIAL', storageZone: 'TRUNK', offloadPolicy: 'STAY_IN_VEHICLE', iconKey: 'lamp', fromPastTrip: true },
  { name: 'Baju ganti', category: 'ESSENTIAL', storageZone: 'TRUNK', offloadPolicy: 'MUST_OFFLOAD', iconKey: 'shirt', quantity: 3 },
  { name: 'Perlengkapan mandi', category: 'ESSENTIAL', storageZone: 'ROOM', offloadPolicy: 'CHECKOUT_ONLY', iconKey: 'toiletries' },
  { name: 'Jas hujan', category: 'WEATHER', storageZone: 'TRUNK', offloadPolicy: 'STAY_IN_VEHICLE', iconKey: 'raincoat' },
];
const stopsOf = (tripId) => [...db.stops.values()].filter((s) => s.tripId === tripId)
  .sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
const membersOf = (tripId) => [...db.members.values()].filter((m) => m.tripId === tripId);
const memoriesOf = (tripId) => [...db.memories.values()].filter((m) => m.tripId === tripId);

function progressOf(tripId) {
  const items = itemsOf(tripId);
  const done = items.filter((i) => i.status === 'PACKED').length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
}

function similarityFor(content, base, q) {
  if (!q) return base;
  const words = new Set(q.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const hay = content.toLowerCase();
  let hit = 0;
  for (const w of words) if (hay.includes(w)) hit++;
  const overlap = words.size ? hit / words.size : 0;
  return round2(Math.max(0.05, Math.min(0.99, base * (0.6 + 0.4 * overlap) + 0.25 * overlap)));
}

// ---------- place ----------
const slugify = (s) => String(s || '').toLowerCase().replace(/^keluarga\s+/, '').replace(/[^a-z0-9]+/g, '');
const KNOWN_COORDS = {
  jakarta: [-6.2088, 106.8456], lembang: [-6.8118, 107.6175],
  bandung: [-6.9175, 107.6191], garut: [-7.2279, 107.9087], bali: [-8.4095, 115.1889],
  restareakm57: [-6.7000, 107.3000], spbukm88: [-6.7500, 107.4000],
};
const pseudoCoords = (slug) => {
  const s = [...slug].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [-8 + (s % 300) / 100, 106 + (s % 400) / 100];
};
function makePlace(input) {
  const name = typeof input === 'string' ? input.trim() : String(input?.name || '').trim();
  const slug = slugify(name) || 'unknown';
  const base = KNOWN_COORDS[slug] || pseudoCoords(slug);
  const lat = Number.isFinite(input?.lat) ? input.lat : base[0];
  const lng = Number.isFinite(input?.lng) ? input.lng : base[1];
  return { id: `plc_${slug}`, name, lat, lng };
}

// ---------- seed ----------
function seed() {
  const createdAt = '2026-12-12T07:00:00.000Z';
  const pastTrip = {
    id: uid('trip'), familyKey: FAMILY_KEY, familyName: 'Keluarga Pratama',
    code: '771204', origin: makePlace('Jakarta'), destination: makePlace('Lembang'),
    departureAt: '2026-11-14T05:00:00.000Z', checkoutAt: '2026-11-16T04:00:00.000Z',
    vehicleType: 'MPV', phase: 'COMPLETED', distanceKm: 154, createdAt: '2026-11-10T10:00:00.000Z',
    completedAt: '2026-11-16T05:30:00.000Z',
  };
  db.trips.set(pastTrip.id, pastTrip);

  const trip = {
    id: uid('trip'), familyKey: FAMILY_KEY, familyName: 'Keluarga Pratama',
    code: '482910', origin: makePlace('Jakarta'), destination: makePlace('Lembang'),
    departureAt: '2026-12-12T06:00:00.000Z', checkoutAt: '2026-12-13T04:00:00.000Z',
    vehicleType: 'MPV', phase: 'ARRIVAL_OFFLOADING', distanceKm: 154, createdAt,
    telegramConnected: false, mibandEnabled: false,
  };
  db.trips.set(trip.id, trip);

  const mk = (tripId, displayName, role, ageGroup, roleTag) => {
    const m = { id: uid('mem'), tripId, displayName, role, ageGroup, roleTag };
    db.members.set(m.id, m);
    return m;
  };
  const ayah = mk(trip.id, 'Ayah', 'ayah', 'ADULT', 'DRIVER');
  const ibu = mk(trip.id, 'Ibu', 'ibu', 'ADULT', 'COPILOT');
  const anak = mk(trip.id, 'Anak', 'anak', 'KID', 'PASSENGER');
  mk(pastTrip.id, 'Ayah', 'ayah', 'ADULT', 'DRIVER');

  const mkItem = (tripId, o) => {
    const item = {
      id: uid('item'), tripId, quantity: 1, isPerishable: false, priority: 'NORMAL',
      status: 'PENDING', locationNote: null, remindCount: 0, updatedAt: createdAt,
      isCoreMustHave: false, fromPastTrip: false, ...o,
    };
    db.items.set(item.id, item);
    return item;
  };
  mkItem(trip.id, { name: 'Koper keluarga', assignedTo: ayah.id, category: 'ESSENTIAL', storageZone: 'TRUNK', offloadPolicy: 'MUST_OFFLOAD', priority: 'HIGH', iconKey: 'luggage' });
  mkItem(trip.id, { name: 'Tas obat', assignedTo: ibu.id, category: 'HEALTH_MEDICINE', storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD', priority: 'CRITICAL', iconKey: 'pill', locationNote: 'Jok tengah' });
  mkItem(trip.id, { name: 'Susu kotak & buah', assignedTo: ibu.id, category: 'SNACK_DRINK', storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD', priority: 'HIGH', isPerishable: true, iconKey: 'milk' });
  mkItem(trip.id, { name: 'Charger HP', assignedTo: ayah.id, category: 'ESSENTIAL', storageZone: 'PERSONAL_BAG', offloadPolicy: 'MUST_OFFLOAD', iconKey: 'charger' });
  mkItem(trip.id, { name: 'Botol minum anak', assignedTo: anak.id, category: 'KID_GEAR', storageZone: 'CABIN', offloadPolicy: 'STAY_IN_VEHICLE', iconKey: 'bottle' });
  mkItem(trip.id, { name: 'Jas hujan', assignedTo: ayah.id, category: 'WEATHER', storageZone: 'TRUNK', offloadPolicy: 'STAY_IN_VEHICLE', iconKey: 'raincoat' });
  mkItem(trip.id, { name: 'Dokumen & STNK', assignedTo: ayah.id, category: 'DOCUMENT', storageZone: 'CABIN', offloadPolicy: 'STAY_IN_VEHICLE', priority: 'CRITICAL', status: 'PACKED', iconKey: 'document' });
  mkItem(trip.id, { name: 'Perlengkapan mandi', assignedTo: ibu.id, category: 'ESSENTIAL', storageZone: 'ROOM', offloadPolicy: 'CHECKOUT_ONLY', status: 'PACKED', iconKey: 'toiletries' });

  const mkStop = (o) => {
    const { name, ...rest } = o;
    const stop = {
      id: uid('stop'), tripId: trip.id, place: makePlace(name),
      plannedDurationMin: 20, startedAt: null, completedAt: null, ...rest,
    };
    db.stops.set(stop.id, stop);
    return stop;
  };
  mkStop({ name: 'Rest Area KM 57', stopType: 'REST_AREA', status: 'COMPLETED', plannedDurationMin: 25, startedAt: '2026-12-12T07:15:00.000Z', completedAt: '2026-12-12T07:40:00.000Z' });
  mkStop({ name: 'SPBU KM 88', stopType: 'FUEL', status: 'ACTIVE', plannedDurationMin: 15, startedAt: '2026-12-12T08:30:00.000Z' });

  const mkMemory = (o) => {
    const m = { id: uid('memory'), familyKey: FAMILY_KEY, memberId: null, tags: [], similarity: 0.5, createdAt, ...o };
    db.memories.set(m.id, m);
    return m;
  };
  mkMemory({ tripId: trip.id, memberId: ibu.id, scope: 'TRIP_ACTIVE', content: 'Tas obat ada di jok tengah, di samping botol minum anak.', tags: ['obat', 'jok tengah'], similarity: 0.88 });
  mkMemory({ tripId: trip.id, memberId: ayah.id, scope: 'TRIP_ACTIVE', content: 'Charger HP Ayah di tas selempang hitam, bukan di koper.', tags: ['charger', 'tas'], similarity: 0.84 });
  const episode = mkMemory({
    tripId: pastTrip.id, memberId: ayah.id, scope: 'FAMILY_EPISODE',
    content: 'Trip Lembang Nov 2026: hujan deras turun di KM 88 dan kami lupa jas hujan di bagasi, jadi berhenti 20 menit di SPBU. Susu anak sempat basi karena tertinggal di kabin semalaman. Pelajaran: taruh jas hujan di kabin, bawa cooler kecil untuk susu, dan cek jok tengah sebelum check-out.',
    tags: ['lembang', 'gunung', 'hujan', 'susu'], similarity: 0.81,
  });

  db.debriefs.set(trip.id, {
    distanceKm: 154, durationMin: 210, stopsCount: 2, readinessScore: 87,
    savedItems: ['Tas obat', 'Susu kotak & buah', 'Charger HP'],
    learnings: [
      'Simpan susu di cooler, bukan kabin belakang.',
      'Jas hujan lebih sering dipakai kalau disimpan di kabin.',
      'Cek jok tengah sebelum check-out.',
    ],
    route: { origin: trip.origin, destination: trip.destination, stops: [makePlace('Rest Area KM 57'), makePlace('SPBU KM 88')] },
    phases: PHASES.slice(0, 4).map((phase, i) => ({ phase, completedAt: new Date(Date.parse(createdAt) + i * 3_600_000).toISOString() })),
  });

  db.tokens.set(token(), { tripId: trip.id, memberId: ayah.id }); // token demo Ayah
  db.tokens.set('demo-ayah-token', { tripId: trip.id, memberId: ayah.id });

  return { trip, ayah, ibu, anak, episode };
}

const DEMO = seed();

// ---------- route handlers ----------
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, pattern, handler });

route('GET', /^\/api\/health$/, (req, res) => send(res, 200, { ok: true, ts: nowIso() }));

const normName = slugify;

const SNACKS = {
  susu: { name: 'Susu & MPASI', isPerishable: true },
  buah: { name: 'Buah potong', isPerishable: true },
  snack_gurih: { name: 'Snack gurih', isPerishable: false },
};

// Cuaca deterministik dari asal+tujuan (tanpa API key).
route('GET', /^\/api\/weather$/, (req, res) => {
  const url = new URL(req.url, 'http://x');
  const origin = (url.searchParams.get('origin') || '').trim();
  const destination = (url.searchParams.get('destination') || '').trim();
  const seed = [...(origin + destination)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const conditions = ['Cerah', 'Berawan', 'Hujan ringan'];
  const condition = conditions[seed % conditions.length];
  const tempC = 22 + (seed % 8);
  send(res, 200, {
    origin: origin ? { ...makePlace(origin), tempC, condition } : null,
    destination: destination ? { ...makePlace(destination), tempC: tempC - 1 + (seed % 3), condition } : null,
    summary: `${condition} · ${tempC}°C`,
    fetchedAt: nowIso(),
  });
});

// Flashback sebelum trip dibuat: dicocokkan lewat nama keluarga + tujuan.
route('GET', /^\/api\/flashback$/, (req, res) => {
  const url = new URL(req.url, 'http://x');
  const familyName = normName(url.searchParams.get('familyName'));
  const destination = normName(url.searchParams.get('destination'));
  if (!familyName) return fail(res, 400, 'VALIDATION', 'familyName wajib diisi.');
  const famTrip = [...db.trips.values()].find((t) => normName(t.familyName) === familyName);
  const episodes = [...db.memories.values()]
    .filter((m) => m.scope === 'FAMILY_EPISODE' && (!famTrip || m.familyKey === famTrip.familyKey));
  let best = null;
  for (const m of episodes) {
    const hay = normName(`${m.content} ${(m.tags || []).join(' ')}`);
    const destOk = destination && hay.includes(destination);
    const score = famTrip ? (destOk ? m.similarity : round2(m.similarity * 0.6)) : round2(m.similarity * 0.4);
    if (!best || score > best.score) best = { memory: m, score };
  }
  if (!best) return send(res, 200, { matched: false, similarity: 0, tripId: null, story: null });
  const matched = best.score >= 0.72;
  send(res, 200, {
    matched, similarity: best.score,
    tripId: matched ? best.memory.tripId : null,
    story: matched ? best.memory.content : null,
  });
});

// Deprecated: shared global demo trip — kept during transition.
route('GET', /^\/api\/demo\/trip$/, (req, res) => {
  const sess = [...db.tokens.entries()].find(([, s]) => s.memberId === DEMO.ayah.id && s.tripId === DEMO.trip.id);
  send(res, 200, { tripId: DEMO.trip.id, token: sess[0], member: DEMO.ayah });
});

// Isolated demo session: deep-clone the template trip (members/items/stops).
function cloneDemoSession() {
  const src = DEMO.trip;
  const srcMembers = membersOf(src.id);
  const hostSrc = srcMembers.find((m) => m.id === DEMO.ayah.id) || srcMembers[0];
  let code = '';
  for (let i = 0; i < 20; i++) {
    code = String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
    if (![...db.trips.values()].some((t) => t.code === code)) break;
  }
  const tripId = uid('trip');
  const trip = {
    ...src, id: tripId, code, phase: src.phase, createdAt: nowIso(),
    departureAt: src.departureAt, checkoutAt: src.checkoutAt,
  };
  db.trips.set(tripId, trip);
  const memberIdOf = new Map();
  for (const m of srcMembers) {
    const copy = { ...m, id: uid('mem'), tripId };
    db.members.set(copy.id, copy);
    memberIdOf.set(m.id, copy.id);
  }
  for (const i of itemsOf(src.id)) {
    const copy = { ...i, id: uid('item'), tripId, assignedTo: memberIdOf.get(i.assignedTo) || memberIdOf.get(hostSrc.id) };
    db.items.set(copy.id, copy);
  }
  for (const s of stopsOf(src.id)) {
    const copy = { ...s, id: uid('stop'), tripId };
    db.stops.set(copy.id, copy);
  }
  const tok = token();
  const expiresAt = new Date(Date.parse(nowIso()) + 24 * 3600_000).toISOString();
  db.tokens.set(tok, { tripId, memberId: memberIdOf.get(hostSrc.id), expiresAt });
  return { tripId, code, token: tok, member: db.members.get(memberIdOf.get(hostSrc.id)), expiresAt };
}

route('POST', /^\/api\/demo\/start$/, (req, res) => {
  readBody(req).then(() => send(res, 201, cloneDemoSession()));
});

route('POST', /^\/api\/demo\/reset$/, (req, res) => {
  readBody(req).then(() => {
    const sess = optionalAuth(req, true);
    if (!sess) return send(res, 401, { error: { code: 'INVALID_TOKEN', message: 'Token sesi demo tidak dikenal.' } });
    const trip = sess.trip;
    if (!trip || trip.familyKey !== FAMILY_KEY || trip.id === DEMO.trip.id) {
      return send(res, 403, { error: { code: 'FORBIDDEN', message: 'Bukan sesi demo yang bisa direset.' } });
    }
    for (const [k, v] of [...db.tokens.entries()]) if (v.tripId === trip.id) db.tokens.delete(k);
    for (const m of membersOf(trip.id)) db.members.delete(m.id);
    for (const i of itemsOf(trip.id)) db.items.delete(i.id);
    for (const s of stopsOf(trip.id)) db.stops.delete(s.id);
    db.trips.delete(trip.id);
    send(res, 200, cloneDemoSession());
  });
});

route('GET', /^\/api\/session$/, (req, res) => {
  const sess = optionalAuth(req);
  if (!sess) {
    cors(res);
    res.writeHead(204);
    return res.end();
  }
  send(res, 200, { tripId: sess.trip.id, member: sess.member, phase: sess.trip.phase });
});

route('GET', /^\/api\/trips\/([^/]+)$/, (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  send(res, 200, {
    trip,
    me: { id: sess.member.id, displayName: sess.member.displayName, role: sess.member.role, ageGroup: sess.member.ageGroup },
    members: membersOf(trip.id).map((m) => ({
      ...m,
      joined: [...db.tokens.values()].some((s) => s.tripId === trip.id && s.memberId === m.id),
    })),
    items: itemsOf(trip.id),
    stops: stopsOf(trip.id), progress: progressOf(trip.id),
  });
});

route('GET', /^\/api\/trips\/([^/]+)\/memories$/, (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const q = new URL(req.url, 'http://x').searchParams.get('q') || '';
  const rows = [...db.memories.values()]
    .filter((m) => m.tripId === trip.id || m.familyKey === trip.familyKey)
    .map((m) => ({ ...m, similarity: similarityFor(m.content, m.similarity, q) }))
    .sort((a, b) => b.similarity - a.similarity)
    .map(({ id, content, scope, similarity, createdAt }) => ({ id, content, scope, similarity, createdAt }));
  send(res, 200, { memories: rows });
});

route('GET', /^\/api\/trips\/([^/]+)\/debrief$/, (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const stored = db.debriefs.get(trip.id);
  if (stored) return send(res, 200, stored);
  send(res, 200, {
    distanceKm: trip.distanceKm ?? 0, durationMin: 0, stopsCount: stopsOf(trip.id).length,
    readinessScore: progressOf(trip.id).percent, savedItems: [], learnings: [],
    route: { origin: trip.origin, destination: trip.destination, stops: stopsOf(trip.id).map((s) => s.place) },
    phases: PHASES.slice(0, PHASES.indexOf(trip.phase) + 1).map((phase) => ({ phase, completedAt: trip.createdAt })),
  });
});

route('GET', /^\/api\/families\/([^/]+)\/flashback$/, (req, res, [familyKey]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const destination = (new URL(req.url, 'http://x').searchParams.get('destination') || '').toLowerCase();
  const episodes = [...db.memories.values()]
    .filter((m) => m.familyKey === familyKey && m.scope === 'FAMILY_EPISODE');
  let best = null;
  for (const m of episodes) {
    const hay = `${m.content} ${(m.tags || []).join(' ')}`.toLowerCase();
    const score = destination && hay.includes(destination) ? m.similarity : round2(m.similarity * 0.5);
    if (!best || score > best.score) best = { memory: m, score };
  }
  if (!best) return send(res, 200, { matched: false, similarity: 0, tripId: null, story: null });
  const matched = best.score >= 0.72;
  send(res, 200, {
    matched, similarity: best.score,
    tripId: matched ? best.memory.tripId : null,
    story: matched ? best.memory.content : null,
  });
});

route('POST', /^\/api\/trips$/, async (req, res) => {
  const body = await readBody(req);
  const member = body.member || {};
  const missing = ['familyName', 'origin', 'destination', 'departureAt', 'checkoutAt', 'vehicleType']
    .filter((k) => !body[k]);
  if (missing.length || !member.displayName || !member.role || !member.ageGroup) {
    return fail(res, 400, 'VALIDATION', `Field wajib hilang/ kosong: ${[...missing, ...(member.displayName ? [] : ['member.displayName']), ...(member.role ? [] : ['member.role']), ...(member.ageGroup ? [] : ['member.ageGroup'])].join(', ')}.`);
  }
  const origin = makePlace(body.origin);
  const destination = makePlace(body.destination);
  if (!origin.name || !destination.name) {
    return fail(res, 400, 'VALIDATION', 'origin dan destination wajib punya name (string atau {name,lat,lng}).');
  }
  let code;
  do code = String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
  while ([...db.trips.values()].some((t) => t.code === code));
  const trip = {
    id: uid('trip'), familyKey: `family-${code}`, familyName: String(body.familyName),
    code, origin, destination,
    departureAt: body.departureAt, checkoutAt: body.checkoutAt,
    vehicleType: body.vehicleType, phase: 'DRAFT',
    distanceKm: Number(body.distanceKm) || 0, createdAt: nowIso(),
  };
  db.trips.set(trip.id, trip);
  const host = {
    id: uid('mem'), tripId: trip.id, displayName: String(member.displayName),
    role: String(member.role), ageGroup: String(member.ageGroup),
    roleTag: String(member.roleTag || 'DRIVER'),
  };
  db.members.set(host.id, host);
  const extra = Array.isArray(body.members) ? body.members : [];
  if (extra.length > 7) return fail(res, 400, 'TOO_MANY_MEMBERS', 'Maksimal 8 anggota per trip (host + 7).');
  const extras = [];
  for (const m of extra) {
    if (!m || !m.displayName || !m.role || !m.ageGroup) {
      return fail(res, 400, 'VALIDATION', 'Setiap anggota butuh displayName, role, dan ageGroup.');
    }
    const mem = {
      id: uid('mem'), tripId: trip.id, displayName: String(m.displayName),
      role: String(m.role), ageGroup: String(m.ageGroup),
      roleTag: String(m.roleTag || 'PASSENGER'),
      specialNeeds: Array.isArray(m.specialNeeds) ? m.specialNeeds.map(String) : [],
    };
    db.members.set(mem.id, mem);
    extras.push(mem);
  }
  trip.telegramConnected = Boolean(body.telegram);
  const snackKeys = Array.isArray(body.snacks) ? body.snacks.filter((k) => SNACKS[k]) : [];
  const snackItems = snackKeys.map((k) => {
    const s = SNACKS[k];
    const item = {
      id: uid('item'), tripId: trip.id, name: s.name, assignedTo: host.id,
      category: 'SNACK_DRINK', storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD',
      isPerishable: s.isPerishable, priority: 'NORMAL', iconKey: 'snack',
      quantity: 1, status: 'PENDING', locationNote: null, remindCount: 0, updatedAt: nowIso(),
    };
    db.items.set(item.id, item);
    return item;
  });
  const t = token();
  db.tokens.set(t, { tripId: trip.id, memberId: host.id });
  send(res, 201, { tripId: trip.id, code, token: t, member: host, members: [host, ...extras], items: snackItems });
});

// Lookup kode publik: dipakai /join untuk menampilkan roster sebelum token ada.
route('GET', /^\/api\/trips\/by-code\/([^/]+)$/, (req, res, [code]) => {
  const c = String(code).replace(/\D/g, '');
  const trip = [...db.trips.values()].find((t) => t.code === c);
  if (!trip) return fail(res, 404, 'CODE_NOT_FOUND', `Kode ${code} tidak cocok dengan trip mana pun.`);
  send(res, 200, {
    tripId: trip.id, code: trip.code, phase: trip.phase,
    origin: trip.origin, destination: trip.destination,
    members: membersOf(trip.id).map((m) => ({
      id: m.id, displayName: m.displayName, role: m.role, ageGroup: m.ageGroup,
    })),
  });
});

route('PATCH', /^\/api\/trips\/([^/]+)\/connect$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') {
    return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah koneksi.');
  }
  const body = await readBody(req);
  if (typeof body.telegram === 'boolean') trip.telegramConnected = body.telegram;
  if (typeof body.miband === 'boolean') trip.mibandEnabled = body.miband;
  emit(trip.id, 'trip.connect', { tripId: trip.id, telegram: Boolean(trip.telegramConnected), miband: Boolean(trip.mibandEnabled) });
  send(res, 200, { telegram: Boolean(trip.telegramConnected), miband: Boolean(trip.mibandEnabled) });
});

route('POST', /^\/api\/trips\/join$/, async (req, res) => {
  const body = await readBody(req);
  if (!body.code) return fail(res, 400, 'VALIDATION', 'Field code wajib diisi.');
  const code = String(body.code).replace(/\D/g, '');
  const trip = [...db.trips.values()].find((t) => t.code === code);
  if (!trip) return fail(res, 404, 'CODE_NOT_FOUND', `Kode ${body.code} tidak cocok dengan trip mana pun.`);
  let member;
  if (body.memberId) {
    member = db.members.get(String(body.memberId));
    if (!member || member.tripId !== trip.id) return fail(res, 404, 'MEMBER_NOT_FOUND', 'memberId tidak ada di roster trip ini.');
  } else {
    // Self-onboarding: guest from /join?join=<code> is not in the roster yet.
    const displayName = String(body.displayName ?? '').trim();
    if (displayName.length < 2 || displayName.length > 40) return fail(res, 400, 'VALIDATION', 'Nama wajib 2–40 karakter.');
    const ageGroup = ['ADULT', 'KID', 'TODDLER', 'SENIOR'].includes(String(body.ageGroup)) ? String(body.ageGroup) : 'ADULT';
    member = { id: `mem_${crypto.randomUUID()}`, tripId: trip.id, displayName, role: String(body.role || 'lainnya'), ageGroup, roleTag: 'PASSENGER', specialNeeds: [], joined: false };
    db.members.set(member.id, member);
  }
  const t = token();
  db.tokens.set(t, { tripId: trip.id, memberId: member.id });
  emit(trip.id, 'member.joined', { tripId: trip.id, member, at: nowIso() });
  send(res, 200, { tripId: trip.id, token: t, member, phase: trip.phase });
});

route('PATCH', /^\/api\/trips\/([^/]+)\/phase$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const body = await readBody(req);
  if (sess.member.ageGroup !== 'ADULT') {
    return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh memindahkan fase.');
  }
  const to = String(body.to || '');
  if (!PHASES.includes(to) || PHASES.indexOf(to) <= PHASES.indexOf(trip.phase)) {
    return fail(res, 409, 'INVALID_TRANSITION', `Tidak bisa pindah dari ${trip.phase} ke ${to || '(kosong)'}; fase hanya maju satu arah.`);
  }
  const previous = trip.phase;
  trip.phase = to;
  emit(trip.id, 'trip.phase', { tripId: trip.id, phase: to, previous, by: { id: sess.member.id, displayName: sess.member.displayName }, at: nowIso() });
  send(res, 200, { phase: to });
});

route('POST', /^\/api\/trips\/([^/]+)\/actions$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const body = await readBody(req);
  const { itemId, action, clientActionId } = body;
  if (!itemId || !ACTION_STATUS[action] || !clientActionId) {
    return fail(res, 400, 'VALIDATION', 'itemId, clientActionId, dan action (DONE|LATER) wajib diisi.');
  }
  const key = `${trip.id}:${clientActionId}`;
  const prior = db.actions.get(key);
  if (prior) return send(res, 200, { ...prior, deduped: true });
  const item = db.items.get(String(itemId));
  if (!item || item.tripId !== trip.id) return fail(res, 404, 'ITEM_NOT_FOUND', `Item ${itemId} tidak ada di trip ini.`);
  item.status = ACTION_STATUS[action];
  if (action === 'LATER') item.remindCount += 1;
  item.updatedAt = nowIso();
  const payload = { item, deduped: false };
  db.actions.set(key, payload);
  emit(trip.id, 'item.updated', { tripId: trip.id, item, action, by: { id: sess.member.id, displayName: sess.member.displayName }, at: item.updatedAt });
  send(res, 200, payload);
});

// Voice agent tiruan: teks atau audioBase64 → aksi.
route('POST', /^\/api\/trips\/([^/]+)\/voice$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const body = await readBody(req);
  const lang = body.lang === 'en' ? 'en' : 'id';
  const fallbackText = body.audioBase64
    ? (lang === 'en' ? 'put medicine bag in middle seat' : 'taruh tas obat di jok tengah')
    : '';
  const text = String(body.text || fallbackText).trim();
  if (text.length < 2) return fail(res, 400, 'VALIDATION', 'text atau audioBase64 wajib diisi.');
  const items = itemsOf(trip.id);
  const findItem = (needle) => items.find((i) => i.name.toLowerCase().includes(needle.toLowerCase()));
  const actions = [];
  let reply = lang === 'en' ? "Sorry, I didn't catch that." : 'Maaf, belum aku pahami.';

  if (/(^|\s)(taruh|simpan|letak|put)\s+(.+?)\s+(di|in|at)\s+(.+)/i.test(text)) {
    const m = text.match(/(taruh|simpan|letak|put)\s+(.+?)\s+(di|in|at)\s+(.+)/i);
    const memory = {
      id: uid('memory'), familyKey: trip.familyKey, tripId: trip.id, memberId: sess.member.id,
      scope: 'TRIP_ACTIVE', tags: ['voice'], content: `${m[2]} di ${m[4]}`, similarity: 0.9, createdAt: nowIso(),
    };
    db.memories.set(memory.id, memory);
    emit(trip.id, 'memory.created', { tripId: trip.id, memory });
    actions.push({ type: 'memory.created', memoryId: memory.id });
    reply = lang === 'en' ? `Saved: ${m[2]} is at ${m[4]}.` : `Tercatat: ${m[2]} ada di ${m[4]}.`;
  } else if (/(tambah|add)\s+(.+)/i.test(text)) {
    const m = text.match(/(tambah|add)\s+(.+)/i);
    const item = addItem(trip.id, sess.member.id, {
      name: m[2].trim().slice(0, 40), category: 'ESSENTIAL', storageZone: 'CABIN',
      offloadPolicy: 'MUST_OFFLOAD', iconKey: 'box',
    });
    emit(trip.id, 'item.created', { tripId: trip.id, item, by: sess.member });
    actions.push({ type: 'item.created', itemId: item.id });
    reply = lang === 'en' ? `Added ${item.name}.` : `${item.name} sudah ditambahkan.`;
  } else {
    const done = text.match(/(sudah|done|packed)\s+(.+)/i);
    const later = text.match(/(nanti|later|tunda)\s+(.+)/i);
    const pick = done ? findItem(done[2].trim()) : later ? findItem(later[2].trim()) : null;
    if (pick) {
      pick.status = done ? 'PACKED' : 'PENDING';
      if (!done) pick.remindCount += 1;
      pick.updatedAt = nowIso();
      emit(trip.id, 'item.updated', { tripId: trip.id, item: pick, action: done ? 'DONE' : 'LATER', by: sess.member });
      actions.push({ type: 'item.updated', itemId: pick.id, status: pick.status });
      reply = lang === 'en'
        ? `${pick.name} marked ${done ? 'done' : 'for later'}.`
        : `${pick.name} ditandai ${done ? 'sudah' : 'nanti'}.`;
    }
  }
  send(res, 200, { transcript: text, reply, actions, lang });
});

// Pre-trip voice auto-fill untuk onboarding wizard (/setup/1–4) tanpa perlu sesi.
route('POST', /^\/api\/voice$/, async (req, res) => {
  const body = await readBody(req);
  const lang = body.lang === 'en' ? 'en' : 'id';
  const hasInput = Boolean((body.text && String(body.text).trim().length >= 2) || body.audioBase64);
  if (!hasInput) return fail(res, 400, 'VALIDATION', 'text atau audioBase64 wajib diisi.');
  const transcript = String(body.text || (lang === 'en'
    ? 'Pratama family, I am Dad, going to Lembang with Mom and our 6-year-old by MPV'
    : 'Keluarga Pratama, saya Ayah, berangkat ke Lembang bersama Ibu dan anak 6 tahun naik MPV')).trim();
  const draft = {
    familyName: 'Keluarga Pratama',
    displayName: 'Ayah',
    role: 'ayah',
    members: [
      { displayName: 'Ibu', role: 'ibu', ageGroup: 'ADULT', specialNeeds: [] },
      { displayName: 'Anak', role: 'anak', ageGroup: 'KID', specialNeeds: ['mabuk-darat'] },
    ],
    origin: { name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
    destination: { name: 'Lembang', lat: -6.8115, lng: 107.6177 },
    vehicleType: 'MPV',
    snacks: ['susu', 'buah', 'snack_gurih'],
  };
  const reply = lang === 'en'
    ? 'Filled Pratama family trip to Lembang. Adjust anything you like.'
    : 'Data Keluarga Pratama ke Lembang sudah diisi. Ubah bila perlu.';
  send(res, 200, { transcript, draft, reply, lang });
});

// Tambah & perbarui Stop (Rest Area / SPBU) di /map atau /trip.
route('POST', /^\/api\/trips\/([^/]+)\/stops$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh menambah Stop.');
  const body = await readBody(req);
  const name = String(body.name || body.place?.name || '').trim();
  if (!name) return fail(res, 400, 'VALIDATION', 'name wajib diisi.');
  const place = makePlace(body.place || { name, lat: body.lat, lng: body.lng });
  const stop = {
    id: uid('stop'), tripId: trip.id, name: place.name, place,
    stopType: ['REST_AREA', 'FUEL', 'FOOD', 'OTHER'].includes(body.stopType) ? body.stopType : 'REST_AREA',
    lat: place.lat, lng: place.lng,
    plannedDurationMin: Number(body.plannedDurationMin) || 20,
    startedAt: body.status === 'ACTIVE' ? nowIso() : null,
    completedAt: null,
    status: ['PLANNED', 'ACTIVE', 'COMPLETED'].includes(body.status) ? body.status : 'PLANNED',
  };
  db.stops.set(stop.id, stop);
  emit(trip.id, 'stop.created', { tripId: trip.id, stop, by: { id: sess.member.id, displayName: sess.member.displayName }, at: nowIso() });
  send(res, 201, { stop });
});

route('PATCH', /^\/api\/trips\/([^/]+)\/stops\/([^/]+)$/, async (req, res, [tripId, stopId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah Stop.');
  const stop = db.stops.get(stopId);
  if (!stop || stop.tripId !== trip.id) return fail(res, 404, 'STOP_NOT_FOUND', `Stop ${stopId} tidak ada di trip ini.`);
  const body = await readBody(req);
  if (body.status && ['PLANNED', 'ACTIVE', 'COMPLETED'].includes(body.status)) {
    stop.status = body.status;
    if (body.status === 'ACTIVE' && !stop.startedAt) stop.startedAt = nowIso();
    if (body.status === 'COMPLETED') stop.completedAt = nowIso();
  }
  if (body.plannedDurationMin) stop.plannedDurationMin = Number(body.plannedDurationMin);
  emit(trip.id, 'stop.updated', { tripId: trip.id, stop, by: { id: sess.member.id, displayName: sess.member.displayName }, at: nowIso() });
  send(res, 200, { stop });
});

// Langganan Web Push (VAPID) untuk /settings & /connect.
route('POST', /^\/api\/push\/subscribe$/, async (req, res) => {
  const body = await readBody(req);
  if (!body.endpoint || typeof body.endpoint !== 'string') {
    return fail(res, 400, 'VALIDATION', 'endpoint push subscription wajib diisi.');
  }
  const sess = optionalAuth(req);
  const sub = {
    id: uid('push'),
    tripId: sess ? sess.trip.id : null,
    memberId: sess ? sess.member.id : null,
    endpoint: body.endpoint,
    keys: body.keys || {},
    createdAt: nowIso(),
  };
  db.pushSubs.set(sub.id, sub);
  send(res, 201, { subscribed: true, id: sub.id });
});

// Pemicu Alert Level 1/2/3 + emit SSE alert.triggered (untuk /settings & Demo Controls).
route('POST', /^\/api\/trips\/([^/]+)\/alerts\/trigger$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh memicu Alert.');
  const body = await readBody(req);
  const level = Number(body.level);
  if (![1, 2, 3].includes(level)) return fail(res, 400, 'VALIDATION', 'level harus 1, 2, atau 3.');
  const alert = {
    id: uid('alert'),
    tripId: trip.id,
    level,
    alertKey: String(body.alertKey || `manual_l${level}_${Date.now()}`),
    title: String(body.title || (level === 3 ? 'T-5m Check-Out: Barang Kritis Tertinggal' : level === 2 ? 'T-15m Persiapan Check-Out' : 'Info Cuaca & Ritme Perjalanan')),
    message: String(body.message || 'Charger HP milik Ayah masih di jok tengah.'),
    itemId: body.itemId || null,
    triggeredBy: sess.member.displayName,
    createdAt: nowIso(),
  };
  db.alerts.set(alert.id, alert);
  emit(trip.id, 'alert.triggered', { tripId: trip.id, alert, at: alert.createdAt });
  send(res, 201, { alert });
});

route('POST', /^\/api\/trips\/([^/]+)\/plan\/generate$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah rencana.');
  if (trip.phase !== 'DRAFT') return fail(res, 409, 'NOT_DRAFT', 'Rencana hanya bisa dibuat saat fase DRAFT.');
  if (trip.planGenerated) return fail(res, 409, 'ALREADY_GENERATED', 'Draft sudah pernah dibuat.');
  trip.planGenerated = true;
  const items = PLAN_TEMPLATE.map((t) => addItem(trip.id, sess.member.id, t));
  emit(trip.id, 'plan.generated', { tripId: trip.id, count: items.length });
  send(res, 201, { items });
});

route('POST', /^\/api\/trips\/([^/]+)\/plan\/brain-dump$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah rencana.');
  const body = await readBody(req);
  const text = String(body.text || '').trim();
  if (text.length < 2) return fail(res, 400, 'VALIDATION', 'text wajib diisi minimal 2 karakter.');
  const RULES = [
    { re: /colok|charger|cas/i, name: 'Charger cadangan', iconKey: 'charger' },
    { re: /obat/i, name: 'Obat tambahan', iconKey: 'pill', category: 'HEALTH_MEDICINE' },
    { re: /popok/i, name: 'Popok', iconKey: 'diaper', category: 'KID_GEAR', quantity: 8 },
    { re: /susu/i, name: 'Susu UHT', iconKey: 'milk', category: 'SNACK_DRINK', isPerishable: true, quantity: 4 },
  ];
  const hits = RULES.filter((r) => r.re.test(text));
  const specs = hits.length
    ? hits.map((h) => ({ name: h.name, iconKey: h.iconKey, category: h.category || 'ESSENTIAL', quantity: h.quantity || 1, isPerishable: Boolean(h.isPerishable) }))
    : [{ name: text.slice(0, 40), iconKey: 'box', category: 'ESSENTIAL', quantity: 1, isPerishable: false }];
  const items = specs.map((s) => addItem(trip.id, sess.member.id, {
    ...s, storageZone: 'CABIN', offloadPolicy: 'MUST_OFFLOAD',
  }));
  for (const item of items) emit(trip.id, 'item.created', { tripId: trip.id, item });
  send(res, 201, { items });
});

route('PATCH', /^\/api\/trips\/([^/]+)\/items\/([^/]+)$/, async (req, res, [tripId, itemId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah rencana.');
  const item = db.items.get(itemId);
  if (!item || item.tripId !== trip.id) return fail(res, 404, 'ITEM_NOT_FOUND', `Item ${itemId} tidak ada di trip ini.`);
  const body = await readBody(req);
  if (body.name !== undefined) item.name = String(body.name);
  if (body.quantity !== undefined) {
    const q = Number(body.quantity);
    if (!Number.isInteger(q) || q < 1 || q > 99) return fail(res, 400, 'VALIDATION', 'quantity harus bilangan bulat 1–99.');
    item.quantity = q;
  }
  if (body.assignedTo !== undefined) {
    if (!membersOf(trip.id).some((m) => m.id === body.assignedTo)) {
      return fail(res, 400, 'VALIDATION', 'assignedTo harus member di trip ini.');
    }
    item.assignedTo = body.assignedTo;
  }
  if (body.storageZone !== undefined) {
    if (!['CABIN', 'TRUNK', 'PERSONAL_BAG', 'ROOM'].includes(body.storageZone)) {
      return fail(res, 400, 'VALIDATION', 'storageZone tidak dikenal.');
    }
    item.storageZone = body.storageZone;
  }
  if (body.offloadPolicy !== undefined) {
    if (!['MUST_OFFLOAD', 'STAY_IN_VEHICLE', 'CHECKOUT_ONLY'].includes(body.offloadPolicy)) {
      return fail(res, 400, 'VALIDATION', 'offloadPolicy tidak dikenal.');
    }
    item.offloadPolicy = body.offloadPolicy;
  }
  if (body.priority !== undefined) item.priority = String(body.priority);
  item.updatedAt = nowIso();
  emit(trip.id, 'item.updated', { tripId: trip.id, item, action: 'UPDATED', by: { id: sess.member.id, displayName: sess.member.displayName }, at: item.updatedAt });
  send(res, 200, { item });
});

route('DELETE', /^\/api\/trips\/([^/]+)\/items\/([^/]+)$/, (req, res, [tripId, itemId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah rencana.');
  const item = db.items.get(itemId);
  if (!item || item.tripId !== trip.id) return fail(res, 404, 'ITEM_NOT_FOUND', `Item ${itemId} tidak ada di trip ini.`);
  db.items.delete(itemId);
  emit(trip.id, 'item.deleted', { tripId: trip.id, itemId });
  cors(res);
  res.writeHead(204);
  res.end();
});

route('POST', /^\/api\/trips\/([^/]+)\/items$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh mengubah rencana.');
  const body = await readBody(req);
  const missing = ['name', 'assignedTo', 'category', 'storageZone', 'offloadPolicy'].filter((k) => !body[k]);
  if (missing.length) return fail(res, 400, 'VALIDATION', `Field wajib hilang: ${missing.join(', ')}.`);
  const item = {
    id: uid('item'), tripId: trip.id, name: String(body.name), assignedTo: String(body.assignedTo),
    category: body.category, storageZone: body.storageZone, offloadPolicy: body.offloadPolicy,
    isPerishable: Boolean(body.isPerishable), priority: body.priority || 'NORMAL',
    iconKey: body.iconKey || 'box', quantity: Number(body.quantity) || 1, status: 'PENDING',
    locationNote: body.locationNote || null, remindCount: 0, updatedAt: nowIso(),
    isCoreMustHave: Boolean(body.isCoreMustHave), fromPastTrip: Boolean(body.fromPastTrip),
  };
  db.items.set(item.id, item);
  emit(trip.id, 'item.created', { tripId: trip.id, item, by: { id: sess.member.id, displayName: sess.member.displayName }, at: item.updatedAt });
  send(res, 201, { item });
});

route('POST', /^\/api\/trips\/([^/]+)\/memories$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  const body = await readBody(req);
  if (!body.content || !['TRIP_ACTIVE', 'FAMILY_EPISODE'].includes(body.scope)) {
    return fail(res, 400, 'VALIDATION', 'content wajib, scope harus TRIP_ACTIVE atau FAMILY_EPISODE.');
  }
  const memory = {
    id: uid('memory'), familyKey: trip.familyKey, tripId: trip.id,
    memberId: sess.member.id, scope: body.scope, content: String(body.content),
    tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
    similarity: 0.9, createdAt: nowIso(),
  };
  db.memories.set(memory.id, memory);
  send(res, 201, { memory });
});

route('POST', /^\/api\/trips\/([^/]+)\/vision$/, async (req, res, [tripId]) => {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;
  if (sess.member.ageGroup !== 'ADULT') return fail(res, 403, 'ROLE_LOCKED', 'Hanya anggota ADULT yang boleh menjalankan Vision Sweep.');
  const body = await readBody(req);
  if (!['VEHICLE_OFFLOAD', 'ROOM_CHECKOUT'].includes(body.context)) {
    return fail(res, 400, 'VALIDATION', 'context harus VEHICLE_OFFLOAD atau ROOM_CHECKOUT.');
  }
  const vehicle = body.context === 'VEHICLE_OFFLOAD';
  const detections = [
    {
      label: vehicle ? 'Charger HP' : 'Kacamata',
      owner: vehicle ? 'Ayah' : 'Ibu',
      confidence: 0.86, area: vehicle ? 'jok tengah' : 'dekat TV',
      box_2d: vehicle ? [180, 300, 420, 610] : [240, 160, 380, 520],
      action: 'WARNING_FOUND',
      matchedItemId: null,
    },
    {
      label: vehicle ? 'Botol susu anak' : 'Botol minum',
      owner: vehicle ? 'Anak' : 'Anak',
      confidence: 0.62, area: vehicle ? 'kolong kursi belakang' : 'meja nakas',
      box_2d: vehicle ? [510, 90, 700, 340] : [600, 400, 760, 640],
      action: 'NEEDS_CONFIRMATION',
      matchedItemId: null,
    },
  ];
  for (const d of detections) {
    const hit = itemsOf(trip.id).find((i) => i.name.toLowerCase().includes(d.label.toLowerCase()));
    d.matchedItemId = hit ? hit.id : null;
  }
  const max = Math.max(...detections.map((d) => d.confidence));
  const status = max >= 0.8 ? 'WARNING' : max >= 0.5 ? 'NEEDS_CONFIRMATION' : 'CLEAN';
  const scan = {
    id: uid('scan'), scanId: null, tripId: trip.id, scanContext: body.context,
    status, detections, createdAt: nowIso(),
  };
  scan.scanId = scan.id;
  db.scans.set(scan.id, scan);
  send(res, 200, { scanId: scan.id, status, detections });
});

// ---------- SSE ----------
function eventsHandler(req, res, tripId) {
  const sess = auth(req, res);
  if (!sess) return;
  const trip = requireTrip(res, tripId);
  if (!trip || !requireOwnership(res, sess, trip)) return;

  cors(res);
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 3000\n\n');

  const lastRaw = req.headers['last-event-id']
    || new URL(req.url, 'http://x').searchParams.get('lastEventId');
  const last = Number(lastRaw) || 0;
  for (const e of db.events.get(trip.id) || []) {
    if (e.id > last) res.write(`id: ${e.id}\nevent: ${e.event}\ndata: ${JSON.stringify(e.data)}\n\n`);
  }

  if (!db.subs.has(trip.id)) db.subs.set(trip.id, new Set());
  const subs = db.subs.get(trip.id);
  subs.add(res);
  const heartbeat = setInterval(() => res.write(': ping\n\n'), 20_000);
  const cleanup = () => {
    clearInterval(heartbeat);
    subs.delete(res);
  };
  req.on('close', cleanup);
  res.on('close', cleanup);
  req.on('error', cleanup);
}

// ---------- server ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const path = url.pathname;

  if (req.method === 'OPTIONS') {
    cors(res);
    res.writeHead(204);
    return res.end();
  }

  try {
    if (req.method === 'GET' && /^\/api\/trips\/[^/]+\/events$/.test(path)) {
      const tripId = path.split('/')[3];
      return eventsHandler(req, res, tripId);
    }
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = path.match(r.pattern);
      if (m) return await r.handler(req, res, m.slice(1));
    }
    const known = routes.some((r) => r.pattern.test(path));
    if (known) return fail(res, 405, 'METHOD_NOT_ALLOWED', `${req.method} tidak didukung untuk ${path}.`);
    fail(res, 404, 'NOT_FOUND', `Endpoint ${req.method} ${path} tidak ada.`);
  } catch (err) {
    if (err.status === 413) return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Body JSON maksimum 2 MB.');
    if (err.status === 400) return fail(res, 400, 'VALIDATION', err.message);
    console.error('[mock] unhandled', err);
    if (!res.headersSent) fail(res, 500, 'INTERNAL', 'Kesalahan internal mock server.');
    else res.end();
  }
});

server.listen(PORT, () => {
  console.log(`[mock] Family Travel Co-Pilot API listening on http://localhost:${PORT}`);
  console.log(`[mock] demo trip ${DEMO.trip.id} code ${DEMO.trip.code} phase ${DEMO.trip.phase} token demo-ayah-token`);
});
