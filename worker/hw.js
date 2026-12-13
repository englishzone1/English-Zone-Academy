// نتائج الواجبات وإجاباتها في Cloudflare D1 (حصة مجانية 5 ملايين قراءة يوميًا بدل 50 ألفًا في Firestore)
// كل طلب يحتاج رمز دخول Firebase صالحًا، والصلاحيات تطابق قواعد Firestore السابقة.
import { verifyIdToken } from './index.js';

const SUPER_EMAIL = 'amalalhasan2006@gmail.com';
const COLS = new Set(['homework_results', 'homework_answers']);
const MAX_BODY = 4_000_000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const okId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(id);

async function roleOf(env, user) {
  if (user.email && user.email.toLowerCase() === SUPER_EMAIL && user.email_verified) return 'admin';
  const r = await env.DB.prepare('SELECT role FROM staff WHERE uid = ?').bind(user.sub).first();
  return r ? r.role : 'student';
}

async function getDoc(env, col, id) {
  const r = await env.DB.prepare('SELECT data FROM docs WHERE col = ? AND id = ?').bind(col, id).first();
  return r ? JSON.parse(r.data) : null;
}

async function putDoc(env, col, id, data) {
  await env.DB.prepare(
    'INSERT INTO docs (col, id, student_id, teacher_id, created_at, data) VALUES (?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT(col, id) DO UPDATE SET student_id = excluded.student_id, teacher_id = excluded.teacher_id, created_at = excluded.created_at, data = excluded.data'
  )
    .bind(col, id, data.studentId || null, data.teacherId || null, data.createdAt || null, JSON.stringify(data))
    .run();
}

const canRead = (role, uid, d) => role === 'admin' || d.studentId === uid || (role === 'teacher' && d.teacherId === uid);

export async function handleHw(request, env, verify = verifyIdToken) {
  if (!env.DB) return json({ error: 'no_db' }, 503);
  const url = new URL(request.url);
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'origin' }, 403);

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json({ error: 'too_large' }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const op = body && body.op;

  if (op === 'status') {
    const r = await env.DB.prepare("SELECT v FROM meta WHERE k = 'migrated'").first();
    return json({ migrated: !!(r && r.v === '1') });
  }

  let user;
  try {
    user = await verify((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  } catch {
    return json({ error: 'unauthorized' }, 401);
  }
  const uid = user.sub;
  const role = await roleOf(env, user);
  const col = body.col;
  if (['get', 'query', 'set', 'patch', 'del', 'import'].includes(op) && !COLS.has(col)) return json({ error: 'bad_col' }, 400);

  if (op === 'get') {
    if (!okId(body.id)) return json({ error: 'bad_id' }, 400);
    const d = await getDoc(env, col, body.id);
    if (!d) return json({ doc: null });
    if (!canRead(role, uid, d)) return json({ error: 'denied' }, 403);
    return json({ doc: d });
  }

  if (op === 'query') {
    const sid = typeof body.studentId === 'string' ? body.studentId : '';
    const tid = typeof body.teacherId === 'string' ? body.teacherId : '';
    let sql = 'SELECT data FROM docs WHERE col = ?';
    const args = [col];
    if (role === 'student') {
      if (sid !== uid) return json({ error: 'denied' }, 403);
    } else if (role === 'teacher') {
      if (tid && tid !== uid) return json({ error: 'denied' }, 403);
      sql += ' AND teacher_id = ?';
      args.push(uid);
    } else if (tid) {
      sql += ' AND teacher_id = ?';
      args.push(tid);
    }
    if (sid) {
      sql += ' AND student_id = ?';
      args.push(sid);
    }
    if (!sid && !tid && role !== 'admin' && role !== 'teacher') return json({ error: 'denied' }, 403);
    const rs = await env.DB.prepare(sql).bind(...args).all();
    return json({ docs: (rs.results || []).map((r) => JSON.parse(r.data)) });
  }

  if (op === 'set') {
    if (!okId(body.id) || !body.data || typeof body.data !== 'object') return json({ error: 'bad' }, 400);
    const d = body.data;
    if (role === 'student') {
      if (d.studentId !== uid) return json({ error: 'denied' }, 403);
      const old = await getDoc(env, col, body.id);
      // الطالبة تنشئ حلًّا جديدًا، أو تحدّث حلّها غير المكتمل فقط
      if (old && (old.studentId !== uid || (col === 'homework_results' && !old.partial) || (col === 'homework_answers' && !body.id.startsWith('PART_'))))
        return json({ error: 'denied' }, 403);
      if (col === 'homework_results') {
        const s = Number(d.score), t = Number(d.total);
        if (!(t > 0 && t <= 500 && s >= 0 && s <= t)) return json({ error: 'bad_score' }, 400);
        if (d.partial && !body.id.startsWith('PART_')) return json({ error: 'bad_partial' }, 400);
      }
    }
    await putDoc(env, col, body.id, d);
    return json({ ok: true });
  }

  if (op === 'patch') {
    if (!okId(body.id) || !body.fields || typeof body.fields !== 'object') return json({ error: 'bad' }, 400);
    const old = await getDoc(env, col, body.id);
    if (!old) return json({ error: 'not_found' }, 404);
    const allowed = role === 'admin' || (role === 'teacher' && old.teacherId === uid);
    if (!allowed) return json({ error: 'denied' }, 403);
    const d = { ...old };
    for (const [k, v] of Object.entries(body.fields)) {
      if (v === null) delete d[k];
      else d[k] = v;
    }
    if (col === 'homework_results') {
      const s = Number(d.score), t = Number(d.total);
      if (t !== Number(old.total) || !(s >= 0 && s <= t)) return json({ error: 'bad_score' }, 400);
    }
    await putDoc(env, col, body.id, d);
    return json({ ok: true });
  }

  if (op === 'del') {
    if (!okId(body.id)) return json({ error: 'bad_id' }, 400);
    const old = await getDoc(env, col, body.id);
    if (!old) return json({ ok: true });
    const own = old.studentId === uid && body.id.startsWith('PART_');
    if (!(role === 'admin' || own)) return json({ error: 'denied' }, 403);
    await env.DB.prepare('DELETE FROM docs WHERE col = ? AND id = ?').bind(col, body.id).run();
    return json({ ok: true });
  }

  // ---------- الإدارة فقط ----------
  if (role !== 'admin') return json({ error: 'denied' }, 403);

  if (op === 'staff') {
    const list = Array.isArray(body.list) ? body.list.filter((x) => okId(x.uid) && ['admin', 'teacher'].includes(x.role)) : [];
    const stmts = [env.DB.prepare('DELETE FROM staff')];
    for (const x of list) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO staff (uid, role) VALUES (?, ?)').bind(x.uid, x.role));
    await env.DB.batch(stmts);
    return json({ ok: true, n: list.length });
  }

  if (op === 'import') {
    const docs = Array.isArray(body.docs) ? body.docs.filter((x) => okId(x.id) && x.data && typeof x.data === 'object') : [];
    const stmts = docs.map((x) =>
      env.DB.prepare(
        'INSERT OR REPLACE INTO docs (col, id, student_id, teacher_id, created_at, data) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(col, x.id, x.data.studentId || null, x.data.teacherId || null, x.data.createdAt || null, JSON.stringify(x.data))
    );
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true, n: stmts.length });
  }

  if (op === 'meta') {
    if (!['migrated'].includes(body.k)) return json({ error: 'bad_key' }, 400);
    await env.DB.prepare('INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)').bind(body.k, String(body.v)).run();
    return json({ ok: true });
  }

  if (op === 'count') {
    const rs = await env.DB.prepare('SELECT col, COUNT(*) AS n FROM docs GROUP BY col').all();
    return json({ counts: rs.results || [] });
  }

  return json({ error: 'bad_op' }, 400);
}
