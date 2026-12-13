// K-Padel Arena Studio — shared realtime state on Supabase (Postgres).
// One row in public.kpa_app_state holds the whole kpa3_* state for this app,
// so the Studio trial app (id 'studio') and v3 (id 'v3') never share data.

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
// Prefer a service/secret key when one is set (it bypasses RLS);
// otherwise fall back to the publishable key, which the RLS policies
// in kpa_app_state allow to read and to merge the two app rows.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
  || process.env.SUPABASE_SECRET_KEY
  || process.env.SUPABASE_PUBLISHABLE_KEY
  || process.env.SUPABASE_ANON_KEY
  || '';
const TABLE = 'kpa_app_state';
const STATE_ID = 'studio';
const KEY_PREFIX = 'kpa3_';

export const config = { api: { bodyParser: false } };

function dbHeaders() {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json'
  };
}

function ready() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

async function readMeta(id) {
  const url = `${SUPABASE_URL}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}&select=version,updated_at`;
  const r = await fetch(url, { headers: dbHeaders(), cache: 'no-store' });
  if (!r.ok) throw new Error(`supabase read meta ${r.status}: ${await r.text()}`);
  const rows = await r.json();
  if (!rows.length) return { version: 0, updatedAt: 0 };
  return {
    version: Number(rows[0].version || 0),
    updatedAt: rows[0].updated_at ? Date.parse(rows[0].updated_at) || Date.now() : Date.now()
  };
}

async function readState(id) {
  const url = `${SUPABASE_URL}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(id)}&select=version,data,updated_at`;
  const r = await fetch(url, { headers: dbHeaders(), cache: 'no-store' });
  if (!r.ok) throw new Error(`supabase read ${r.status}: ${await r.text()}`);
  const rows = await r.json();
  if (!rows.length) return { version: 0, updatedAt: 0, data: {} };
  const row = rows[0];
  return {
    version: Number(row.version || 0),
    updatedAt: row.updated_at ? Date.parse(row.updated_at) || Date.now() : Date.now(),
    data: row.data && typeof row.data === 'object' ? row.data : {}
  };
}

// Atomic merge: one UPDATE per call, so two courts scoring at the same moment
// no longer overwrite each other the way a read-modify-write blob did.
async function mergeState(id, patch) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/kpa_merge_state`, {
    method: 'POST',
    headers: dbHeaders(),
    body: JSON.stringify({ p_id: id, p_patch: patch })
  });
  if (!r.ok) throw new Error(`supabase merge ${r.status}: ${await r.text()}`);
  const rows = await r.json();
  const row = Array.isArray(rows) ? rows[0] : rows;
  return {
    version: Number((row && row.version) || 0),
    updatedAt: row && row.updated_at ? Date.parse(row.updated_at) || Date.now() : Date.now()
  };
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.length) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (!ready()) {
    return res.status(500).json({ ok: false, error: 'SUPABASE_URL and a Supabase API key (SUPABASE_PUBLISHABLE_KEY or SUPABASE_SERVICE_ROLE_KEY) are not configured' });
  }
  try {
    if (req.method === 'GET') {
      const sinceRaw = req.query && req.query.v;
      if (sinceRaw !== undefined && sinceRaw !== '') {
        const meta = await readMeta(STATE_ID);
        if (Number(sinceRaw) === meta.version) {
          // Nothing changed: answer the 5s poll without shipping the whole state.
          return res.status(200).json({ ok: true, version: meta.version, updatedAt: meta.updatedAt, unchanged: true });
        }
      }
      const state = await readState(STATE_ID);
      return res.status(200).json({ ok: true, ...state });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const patch = {};
      if (body.patch && typeof body.patch === 'object') {
        for (const [k, v] of Object.entries(body.patch)) {
          if (k.startsWith(KEY_PREFIX)) patch[k] = v;
        }
      } else if (body.key && typeof body.key === 'string' && body.key.startsWith(KEY_PREFIX)) {
        patch[body.key] = body.value;
      }
      if (!Object.keys(patch).length) {
        const meta = await readMeta(STATE_ID);
        return res.status(200).json({ ok: true, version: meta.version, updatedAt: meta.updatedAt, saved: 0 });
      }
      const result = await mergeState(STATE_ID, patch);
      return res.status(200).json({ ok: true, ...result, saved: Object.keys(patch).length });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
