// Tooling Management Trivia — Cloudflare Worker + Durable Object (live game rooms) + D1 (history & questions)

const READ_MS = 3500;          // time the question is shown before answers open
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function getSettings(env) {
  const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
  const s = {};
  for (const r of results) s[r.key] = r.value;
  return s;
}

async function checkPin(env, pin) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key='pin_hash'").first();
  if (!row) return false;
  return row.value === await sha256('tmtrivia:' + String(pin || ''));
}

function parseQ(r) {
  return { ...r, options: JSON.parse(r.options || '[]') };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // ---------- live game websocket ----------
    const ws = path.match(/^\/ws\/([A-Z]{4})$/);
    if (ws) {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected websocket', { status: 426 });
      const stub = env.ROOMS.get(env.ROOMS.idFromName(ws[1]));
      return stub.fetch(request);
    }

    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      // ---------- public endpoints ----------
      if (path === '/api/status') {
        const s = await getSettings(env);
        return json({ hasPin: !!s.pin_hash, event_name: s.event_name || '', event_subtitle: s.event_subtitle || '' });
      }
      if (path === '/api/room' && request.method === 'GET') {
        const code = (url.searchParams.get('c') || '').toUpperCase();
        const g = await env.DB.prepare("SELECT id, event_name, status FROM games WHERE code=? ORDER BY id DESC LIMIT 1").bind(code).first();
        return json(g ? { ok: true, ...g } : { ok: false });
      }
      if (path === '/api/setup' && request.method === 'POST') {
        const body = await request.json();
        const s = await getSettings(env);
        if (s.pin_hash && !(await checkPin(env, body.oldPin))) return json({ error: 'PIN incorrecto' }, 403);
        if (!body.pin || String(body.pin).length < 4) return json({ error: 'El PIN debe tener al menos 4 caracteres' }, 400);
        await env.DB.prepare("INSERT INTO settings(key,value) VALUES('pin_hash',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
          .bind(await sha256('tmtrivia:' + body.pin)).run();
        return json({ ok: true });
      }

      // ---------- admin endpoints ----------
      if (!(await checkPin(env, request.headers.get('x-admin-pin')))) return json({ error: 'No autorizado' }, 401);

      if (path === '/api/login') return json({ ok: true });

      if (path === '/api/settings') {
        if (request.method === 'PUT') {
          const body = await request.json();
          const allowed = ['event_name', 'event_subtitle', 'time_limit', 'shuffle', 'sound'];
          const stmts = Object.entries(body).filter(([k]) => allowed.includes(k)).map(([k, v]) =>
            env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, String(v)));
          if (stmts.length) await env.DB.batch(stmts);
        }
        const s = await getSettings(env); delete s.pin_hash;
        return json(s);
      }

      if (path === '/api/blocks' && request.method === 'GET') {
        const blocks = (await env.DB.prepare('SELECT * FROM blocks ORDER BY sort, id').all()).results;
        const qs = (await env.DB.prepare('SELECT * FROM questions ORDER BY block_id, sort, id').all()).results.map(parseQ);
        const plays = (await env.DB.prepare("SELECT block_id, COUNT(*) n FROM games WHERE status='finished' GROUP BY block_id").all()).results;
        for (const b of blocks) {
          b.questions = qs.filter(q => q.block_id === b.id);
          b.plays = plays.find(p => p.block_id === b.id)?.n || 0;
        }
        return json(blocks);
      }
      if (path === '/api/blocks' && request.method === 'POST') {
        const body = await request.json();
        const max = await env.DB.prepare('SELECT COALESCE(MAX(sort),0)+1 s FROM blocks').first();
        const r = await env.DB.prepare('INSERT INTO blocks(name, sort) VALUES(?,?)').bind(body.name || 'Nuevo grupo', max.s).run();
        return json({ id: r.meta.last_row_id });
      }
      let m = path.match(/^\/api\/blocks\/(\d+)$/);
      if (m) {
        const id = +m[1];
        if (request.method === 'PUT') {
          const body = await request.json();
          await env.DB.prepare('UPDATE blocks SET name=? WHERE id=?').bind(body.name, id).run();
          return json({ ok: true });
        }
        if (request.method === 'DELETE') {
          await env.DB.batch([
            env.DB.prepare('DELETE FROM questions WHERE block_id=?').bind(id),
            env.DB.prepare('DELETE FROM blocks WHERE id=?').bind(id)]);
          return json({ ok: true });
        }
      }
      if (path === '/api/questions' && request.method === 'POST') {
        const q = await request.json();
        const max = await env.DB.prepare('SELECT COALESCE(MAX(sort),0)+1 s FROM questions WHERE block_id=?').bind(q.block_id).first();
        const r = await env.DB.prepare('INSERT INTO questions(block_id, sort, text, type, options, correct, icon, fact) VALUES(?,?,?,?,?,?,?,?)')
          .bind(q.block_id, max.s, q.text || '', q.type || 'mc', JSON.stringify(q.options || []), +q.correct || 0, q.icon || 'pellets', q.fact || '').run();
        return json({ id: r.meta.last_row_id });
      }
      m = path.match(/^\/api\/questions\/(\d+)$/);
      if (m) {
        const id = +m[1];
        if (request.method === 'PUT') {
          const q = await request.json();
          await env.DB.prepare('UPDATE questions SET text=?, type=?, options=?, correct=?, icon=?, fact=?, sort=COALESCE(?, sort) WHERE id=?')
            .bind(q.text, q.type, JSON.stringify(q.options), +q.correct, q.icon, q.fact || '', q.sort ?? null, id).run();
          return json({ ok: true });
        }
        if (request.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM questions WHERE id=?').bind(id).run();
          return json({ ok: true });
        }
      }

      // create a new game room
      if (path === '/api/games' && request.method === 'POST') {
        const body = await request.json();
        const block = await env.DB.prepare('SELECT * FROM blocks WHERE id=?').bind(body.block_id).first();
        if (!block) return json({ error: 'Grupo no encontrado' }, 404);
        const qs = (await env.DB.prepare('SELECT * FROM questions WHERE block_id=? ORDER BY sort, id').bind(block.id).all()).results.map(parseQ);
        if (!qs.length) return json({ error: 'Este grupo no tiene preguntas' }, 400);
        let code = '';
        for (let i = 0; i < 4; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
        const timeLimit = Math.max(5, Math.min(120, +body.time_limit || 10));
        const r = await env.DB.prepare('INSERT INTO games(code, event_name, block_id, block_name, time_limit, question_count, status) VALUES(?,?,?,?,?,?,?)')
          .bind(code, body.event_name || '', block.id, block.name, timeLimit, qs.length, 'lobby').run();
        const gameId = r.meta.last_row_id;
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        await stub.fetch('https://room/init', {
          method: 'POST',
          body: JSON.stringify({ gameId, code, eventName: body.event_name || '', eventSubtitle: body.event_subtitle || '', blockName: block.name, timeLimit, shuffle: !!body.shuffle, questions: qs })
        });
        return json({ id: gameId, code });
      }
      // ---------- map game ("Búsqueda en el mapa") ----------
      if (path === '/api/map/items' && request.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM map_items ORDER BY sort, id').all();
        return json(results.map(r => ({ ...r, zones: JSON.parse(r.zones || '[]') })));
      }
      m = path.match(/^\/api\/map\/items\/(\d+)$/);
      if (m && request.method === 'PUT') {
        const it = await request.json();
        await env.DB.prepare('UPDATE map_items SET name=COALESCE(?,name), advantage=COALESCE(?,advantage), risk=COALESCE(?,risk), zones=COALESCE(?,zones), active=COALESCE(?,active) WHERE id=?')
          .bind(it.name ?? null, it.advantage ?? null, it.risk ?? null, it.zones ? JSON.stringify(it.zones) : null, it.active ?? null, +m[1]).run();
        return json({ ok: true });
      }
      if (path === '/api/map/games' && request.method === 'POST') {
        const body = await request.json();
        const ids = (body.item_ids || []).map(Number);
        const all = (await env.DB.prepare('SELECT * FROM map_items ORDER BY sort, id').all()).results.map(r => ({ ...r, zones: JSON.parse(r.zones || '[]') }));
        const items = ids.map(id => all.find(a => a.id === id)).filter(a => a && a.zones.length);
        if (!items.length) return json({ error: 'Elige al menos un dispositivo con zona marcada' }, 400);
        let code = '';
        for (let i = 0; i < 4; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
        const timeLimit = Math.max(10, Math.min(180, +body.time_limit || 45));
        await env.DB.prepare("INSERT INTO settings(key,value) VALUES('map_time',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(String(timeLimit)).run();
        const r = await env.DB.prepare('INSERT INTO games(code, event_name, block_id, block_name, time_limit, question_count, status) VALUES(?,?,?,?,?,?,?)')
          .bind(code, body.event_name || '', null, 'Búsqueda en el mapa', timeLimit, items.length, 'lobby').run();
        const gameId = r.meta.last_row_id;
        const questions = items.map(it => ({ id: it.id, text: it.name, type: 'map', card: it.card, advantage: it.advantage, risk: it.risk, zones: it.zones, options: [], correct: -1 }));
        await env.ROOMS.get(env.ROOMS.idFromName(code)).fetch('https://room/init', {
          method: 'POST',
          body: JSON.stringify({ mode: 'map', gameId, code, eventName: body.event_name || '', eventSubtitle: body.event_subtitle || '', blockName: 'Búsqueda en el mapa', timeLimit, shuffle: false, questions })
        });
        return json({ id: gameId, code });
      }

      if (path === '/api/games' && request.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT * FROM games ORDER BY id DESC LIMIT 300').all();
        return json(results);
      }
      m = path.match(/^\/api\/games\/(\d+)$/);
      if (m) {
        const id = +m[1];
        if (request.method === 'DELETE') {
          await env.DB.batch([
            env.DB.prepare('DELETE FROM game_answers WHERE game_id=?').bind(id),
            env.DB.prepare('DELETE FROM game_players WHERE game_id=?').bind(id),
            env.DB.prepare('DELETE FROM games WHERE id=?').bind(id)]);
          return json({ ok: true });
        }
        const game = await env.DB.prepare('SELECT * FROM games WHERE id=?').bind(id).first();
        if (!game) return json({ error: 'No encontrado' }, 404);
        const players = (await env.DB.prepare('SELECT * FROM game_players WHERE game_id=? ORDER BY COALESCE(rank, 999), score DESC').bind(id).all()).results;
        const answers = (await env.DB.prepare('SELECT a.*, q.text AS q_text FROM game_answers a LEFT JOIN questions q ON q.id=a.question_id WHERE a.game_id=? ORDER BY q_index').bind(id).all()).results;
        return json({ game, players, answers });
      }
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  }
};

// ======================================================================
//  Durable Object: one live room per game code
// ======================================================================
export class TriviaRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.sockets = new Set();   // {ws, role, pid}
    this.g = null;
    this.timer = null;
    this.loaded = this.state.storage.get('g').then(g => { if (g) this.g = g; });
  }

  async fetch(request) {
    await this.loaded;
    const url = new URL(request.url);
    if (url.pathname === '/init') {
      const cfg = await request.json();
      this.g = {
        ...cfg,
        phase: 'lobby',
        qIndex: -1,
        players: {},   // pid -> player
        order: [],     // per question display order (array of original indexes)
        openedAt: 0, deadline: 0,
        answers: {},   // qIndex -> {pid: {choice(original idx), ms, correct, points}}
        lastRanks: {}
      };
      clearTimeout(this.timer);
      await this.save();
      return new Response('ok');
    }
    if (request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      server.accept();
      const conn = { ws: server, role: null, pid: null };
      this.sockets.add(conn);
      server.addEventListener('message', ev => this.onMessage(conn, ev.data).catch(err => this.send(conn, { t: 'error', msg: String(err.message || err) })));
      const drop = () => { this.sockets.delete(conn); if (conn.pid && this.g?.players[conn.pid]) { this.g.players[conn.pid].connected = this.isConnected(conn.pid); this.broadcast(); } };
      server.addEventListener('close', drop);
      server.addEventListener('error', drop);
      return new Response(null, { status: 101, webSocket: client });
    }
    return new Response('not found', { status: 404 });
  }

  isConnected(pid) { for (const c of this.sockets) if (c.pid === pid) return true; return false; }
  save() { return this.state.storage.put('g', this.g); }
  send(conn, msg) { try { conn.ws.send(JSON.stringify(msg)); } catch (e) { } }

  async onMessage(conn, raw) {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.t === 'ping') return this.send(conn, { t: 'pong' });
    const g = this.g;
    if (!g) return this.send(conn, { t: 'error', code: 'noroom', msg: 'Este juego ya no existe. Revisa el código.' });

    if (msg.t === 'host') {
      const row = await this.env.DB.prepare("SELECT value FROM settings WHERE key='pin_hash'").first();
      if (!row || row.value !== await sha256('tmtrivia:' + String(msg.pin || ''))) return this.send(conn, { t: 'error', code: 'auth', msg: 'PIN incorrecto' });
      conn.role = 'host';
      return this.sendState(conn);
    }

    if (msg.t === 'join') {
      const pid = String(msg.pid || '').slice(0, 40);
      if (!pid) return;
      const existing = g.players[pid];
      if (!existing && g.phase === 'final') return this.send(conn, { t: 'error', code: 'over', msg: 'Este juego ya terminó.' });
      if (!existing && !msg.name) { conn.role = 'player'; conn.pid = pid; return this.send(conn, { t: 'need_profile', phase: g.phase }); }
      conn.role = 'player'; conn.pid = pid;
      if (!existing) {
        g.players[pid] = { id: pid, name: String(msg.name).trim().slice(0, 16) || 'Jugador', avatar: msg.avatar || {}, score: 0, correct: 0, totalMs: 0, lastPoints: 0, lastCorrect: null, joinedAt: Date.now(), connected: true };
      } else {
        if (msg.name) existing.name = String(msg.name).trim().slice(0, 16) || existing.name;
        if (msg.avatar) existing.avatar = msg.avatar;
        existing.connected = true;
      }
      await this.save();
      return this.broadcast();
    }

    if (msg.t === 'tap' && conn.role === 'player' && g.mode === 'map') return this.onTap(conn, msg);

    if (msg.t === 'answer' && conn.role === 'player') {
      if (g.phase !== 'answer' || msg.q !== g.qIndex) return;
      const p = g.players[conn.pid]; if (!p) return;
      const bucket = g.answers[g.qIndex] = g.answers[g.qIndex] || {};
      if (bucket[conn.pid]) return;
      const disp = +msg.choice;
      const original = g.order[disp];
      if (original === undefined) return;
      const q = g.questions[g.qIndex];
      const limit = g.timeLimit * 1000;
      const ms = Math.max(0, Math.min(limit, Date.now() - g.openedAt));
      const correct = original === q.correct;
      const points = correct ? Math.round(500 + 500 * (1 - ms / limit)) : 0;
      bucket[conn.pid] = { choice: original, ms, correct, points };
      this.send(conn, { t: 'ack', q: g.qIndex, choice: disp });
      const playerIds = Object.keys(g.players);
      if (playerIds.every(id => bucket[id])) return this.reveal();
      return this.broadcast();
    }

    if (conn.role !== 'host') return;
    switch (msg.t) {
      case 'start': if (g.phase === 'lobby') await this.openQuestion(0); break;
      case 'next':
        if (g.phase === 'reveal') { g.phase = 'podium'; await this.save(); this.broadcast(); }
        else if (g.phase === 'podium') {
          if (g.qIndex + 1 < g.questions.length) await this.openQuestion(g.qIndex + 1);
          else await this.finish();
        }
        else if (g.phase === 'read' || g.phase === 'answer') await this.reveal();
        break;
      case 'reveal': if (g.phase === 'answer' || g.phase === 'read') await this.reveal(); break;
      case 'finish': await this.finish(); break;
      case 'kick':
        delete g.players[msg.pid];
        for (const c of this.sockets) if (c.pid === msg.pid) { this.send(c, { t: 'kicked' }); try { c.ws.close(); } catch { } }
        await this.save(); this.broadcast(); break;
    }
  }

  async openQuestion(i) {
    const g = this.g;
    clearTimeout(this.timer);
    g.qIndex = i;
    const q = g.questions[i];
    const idx = (q.options || []).map((_, k) => k);
    if (g.shuffle && q.type !== 'tf') for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    g.order = idx;
    g.phase = 'read';
    g.lastRanks = Object.fromEntries(this.ranking().map((p, k) => [p.id, k + 1]));
    g.readUntil = Date.now() + READ_MS;
    await this.save();
    this.broadcast();
    this.timer = setTimeout(() => this.openAnswers().catch(() => { }), READ_MS);
  }

  async openAnswers() {
    const g = this.g;
    if (g.phase !== 'read') return;
    g.phase = 'answer';
    g.openedAt = Date.now();
    g.deadline = g.openedAt + g.timeLimit * 1000;
    await this.save();
    this.broadcast();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.reveal().catch(() => { }), g.timeLimit * 1000 + 300);
  }

  async reveal() {
    const g = this.g;
    if (g.phase !== 'answer' && g.phase !== 'read') return;
    clearTimeout(this.timer);
    g.phase = 'reveal';
    const bucket = g.answers[g.qIndex] = g.answers[g.qIndex] || {};
    if (g.mode === 'map') {
      const total = g.questions[g.qIndex].zones.length;
      for (const p of Object.values(g.players)) {
        const h = bucket[p.id];
        const found = h ? h.found.length : 0;
        const done = !!(h && h.doneMs != null);
        const pts = done ? h.points : found * 150;
        if (h) { h.correct = done; h.points = pts; h.ms = done ? h.doneMs : null; h.choice = found; }
        p.lastPoints = pts; p.lastCorrect = done; p.lastAnswered = found > 0; p.lastFound = found; p.lastTotal = total;
        p.score += pts; if (done) { p.correct++; p.totalMs += h.doneMs; }
      }
      await this.save();
      this.broadcast();
      this.persistQuestion(g.qIndex).catch(() => { });
      return;
    }
    for (const p of Object.values(g.players)) {
      const a = bucket[p.id];
      p.lastPoints = a ? a.points : 0;
      p.lastCorrect = a ? a.correct : false;
      p.lastAnswered = !!a;
      if (a) { p.score += a.points; if (a.correct) { p.correct++; p.totalMs += a.ms; } }
    }
    await this.save();
    this.broadcast();
    this.persistQuestion(g.qIndex).catch(() => { });
  }

  async persistQuestion(i) {
    const g = this.g, db = this.env.DB;
    const q = g.questions[i];
    const bucket = g.answers[i] || {};
    const stmts = [];
    for (const p of Object.values(g.players)) {
      stmts.push(db.prepare('INSERT INTO game_players(game_id, player_id, name, avatar, score, correct, total_ms) VALUES(?,?,?,?,?,?,?) ON CONFLICT(game_id, player_id) DO UPDATE SET name=excluded.name, avatar=excluded.avatar, score=excluded.score, correct=excluded.correct, total_ms=excluded.total_ms')
        .bind(g.gameId, p.id, p.name, JSON.stringify(p.avatar), p.score, p.correct, p.totalMs));
      const a = bucket[p.id];
      stmts.push(db.prepare('INSERT OR REPLACE INTO game_answers(game_id, player_id, q_index, question_id, choice, is_correct, ms, points) VALUES(?,?,?,?,?,?,?,?)')
        .bind(g.gameId, p.id, i, q.id, a ? a.choice : null, a && a.correct ? 1 : 0, a ? a.ms : null, a ? a.points : 0));
    }
    stmts.push(db.prepare("UPDATE games SET status='playing', player_count=? WHERE id=?").bind(Object.keys(g.players).length, g.gameId));
    await db.batch(stmts);
  }

  async finish() {
    const g = this.g;
    clearTimeout(this.timer);
    g.phase = 'final';
    await this.save();
    this.broadcast();
    const ranking = this.ranking();
    const db = this.env.DB;
    const stmts = ranking.map((p, k) => db.prepare('INSERT INTO game_players(game_id, player_id, name, avatar, score, correct, total_ms, rank) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(game_id, player_id) DO UPDATE SET score=excluded.score, correct=excluded.correct, total_ms=excluded.total_ms, rank=excluded.rank, name=excluded.name, avatar=excluded.avatar')
      .bind(g.gameId, p.id, p.name, JSON.stringify(p.avatar), p.score, p.correct, p.totalMs, k + 1));
    stmts.push(db.prepare("UPDATE games SET status='finished', player_count=?, winner_name=?, ended_at=datetime('now') WHERE id=?")
      .bind(ranking.length, ranking[0]?.name || null, g.gameId));
    await db.batch(stmts);
  }

  async onTap(conn, msg) {
    const g = this.g;
    if (g.phase !== 'answer' || msg.r !== g.qIndex) return;
    const p = g.players[conn.pid]; if (!p) return;
    const bucket = g.answers[g.qIndex] = g.answers[g.qIndex] || {};
    const h = bucket[conn.pid] = bucket[conn.pid] || { found: [], doneMs: null, lockUntil: 0, points: 0 };
    const now = Date.now();
    if (h.doneMs != null) return;
    if (h.lockUntil > now) return this.send(conn, { t: 'tap', res: 'locked', ms: h.lockUntil - now });
    const x = +msg.x, y = +msg.y;
    if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return;
    const q = g.questions[g.qIndex];
    const AR = 820 / 1672;   // map height / width — distances measured in width units
    let hit = -1;
    q.zones.forEach((z, k) => { if (hit < 0 && !h.found.includes(k) && Math.hypot(x - z.x, (y - z.y) * AR) <= (z.r || 0.03)) hit = k; });
    if (hit < 0) {
      h.lockUntil = now + 3000;
      this.send(conn, { t: 'tap', res: 'miss', x, y, ms: 3000 });
      return;
    }
    h.found.push(hit);
    const z = q.zones[hit];
    if (h.found.length === q.zones.length) {
      h.doneMs = Math.max(0, now - g.openedAt);
      const limit = g.timeLimit * 1000;
      const place = Object.values(bucket).filter(b => b.doneMs != null).length;   // 1 = first
      h.points = Math.round(600 + 400 * (1 - h.doneMs / limit)) + (place === 1 ? 300 : 0);
      h.place = place;
    }
    this.send(conn, { t: 'tap', res: 'hit', x: z.x, y: z.y, kind: z.kind, found: h.found.length, total: q.zones.length, done: h.doneMs != null, place: h.place || null });
    await this.save();
    const ids = Object.keys(g.players);
    if (ids.every(id => bucket[id] && bucket[id].doneMs != null)) return this.reveal();
    this.broadcast();
  }

  ranking() {
    return Object.values(this.g.players).sort((a, b) => b.score - a.score || b.correct - a.correct || a.totalMs - b.totalMs || a.joinedAt - b.joinedAt);
  }

  publicQuestion(withAnswer) {
    const g = this.g;
    if (g.qIndex < 0 || g.phase === 'lobby') return null;
    const q = g.questions[g.qIndex];
    if (g.mode === 'map') {
      const out = { index: g.qIndex, text: q.text, type: 'map', card: q.card, total: q.zones.length };
      if (withAnswer) { out.zones = q.zones; out.advantage = q.advantage; out.risk = q.risk; }
      return out;
    }
    const out = { index: g.qIndex, text: q.text, type: q.type, icon: q.icon, options: g.order.map(k => q.options[k]) };
    if (withAnswer) { out.correct = g.order.indexOf(q.correct); out.fact = q.fact || ''; }
    return out;
  }

  sendState(conn) {
    const g = this.g;
    const now = Date.now();
    const showAnswer = ['reveal', 'podium', 'final'].includes(g.phase);
    const ranking = this.ranking();
    const rankOf = Object.fromEntries(ranking.map((p, k) => [p.id, k + 1]));
    const bucket = g.answers[g.qIndex] || {};
    const base = {
      t: 'state', mode: g.mode || 'trivia', phase: g.phase, code: g.code, eventName: g.eventName, eventSubtitle: g.eventSubtitle, blockName: g.blockName,
      qIndex: g.qIndex, total: g.questions.length, timeLimit: g.timeLimit,
      remainingMs: g.phase === 'answer' ? Math.max(0, g.deadline - now) : g.phase === 'read' ? Math.max(0, g.readUntil - now) : 0,
      question: this.publicQuestion(showAnswer)
    };
    if (conn.role === 'host') {
      const counts = (base.question?.options || []).map(() => 0);
      if (showAnswer) for (const a of Object.values(bucket)) { const d = g.order.indexOf(a.choice); if (d >= 0) counts[d]++; }
      return this.send(conn, {
        ...base, counts,
        answeredCount: Object.keys(bucket).length,
        players: ranking.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score, correct: p.correct, connected: this.isConnected(p.id), answered: g.mode === 'map' ? !!(bucket[p.id] && bucket[p.id].doneMs != null) : !!bucket[p.id], found: g.mode === 'map' ? (bucket[p.id]?.found.length || 0) : undefined, doneMs: g.mode === 'map' ? (bucket[p.id]?.doneMs ?? null) : undefined, lastPoints: p.lastPoints, lastCorrect: p.lastCorrect, lastFound: p.lastFound, lastTotal: p.lastTotal, rank: rankOf[p.id], prevRank: g.lastRanks?.[p.id] || null }))
      });
    }
    if (conn.role === 'player') {
      const p = g.players[conn.pid];
      if (!p) return this.send(conn, { t: 'need_profile', phase: g.phase });
      const a = bucket[conn.pid];
      const top = ranking.slice(0, 3).map(x => ({ name: x.name, avatar: x.avatar, score: x.score }));
      return this.send(conn, {
        ...base,
        me: g.mode === 'map'
          ? { id: p.id, name: p.name, avatar: p.avatar, score: p.score, correct: p.correct, rank: rankOf[p.id], players: ranking.length, answered: !!(a && a.doneMs != null), found: a ? a.found.map(k => ({ x: g.questions[g.qIndex].zones[k].x, y: g.questions[g.qIndex].zones[k].y })) : [], doneMs: a?.doneMs ?? null, lockMs: a && a.lockUntil > now ? a.lockUntil - now : 0, lastPoints: p.lastPoints, lastCorrect: p.lastCorrect, lastFound: p.lastFound, lastTotal: p.lastTotal, finishers: Object.values(bucket).filter(x => x.doneMs != null).length }
          : { id: p.id, name: p.name, avatar: p.avatar, score: p.score, correct: p.correct, rank: rankOf[p.id], players: ranking.length, answered: !!a, choice: a ? g.order.indexOf(a.choice) : null, lastPoints: p.lastPoints, lastCorrect: p.lastCorrect },
        top: (g.phase === 'podium' || g.phase === 'final') ? top : undefined
      });
    }
  }

  broadcast() { for (const c of this.sockets) if (c.role) this.sendState(c); }
}
