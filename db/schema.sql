CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS blocks (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, sort INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS questions (id INTEGER PRIMARY KEY AUTOINCREMENT, block_id INTEGER NOT NULL, sort INTEGER DEFAULT 0, text TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'mc', options TEXT NOT NULL, correct INTEGER NOT NULL DEFAULT 0, icon TEXT DEFAULT 'pellets', fact TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS games (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, event_name TEXT, block_id INTEGER, block_name TEXT, time_limit INTEGER, question_count INTEGER, status TEXT DEFAULT 'lobby', player_count INTEGER DEFAULT 0, winner_name TEXT, created_at TEXT DEFAULT (datetime('now')), ended_at TEXT);
CREATE TABLE IF NOT EXISTS game_players (game_id INTEGER NOT NULL, player_id TEXT NOT NULL, name TEXT, avatar TEXT, score INTEGER DEFAULT 0, correct INTEGER DEFAULT 0, total_ms INTEGER DEFAULT 0, rank INTEGER, PRIMARY KEY (game_id, player_id));
CREATE TABLE IF NOT EXISTS game_answers (game_id INTEGER NOT NULL, player_id TEXT NOT NULL, q_index INTEGER NOT NULL, question_id INTEGER, choice INTEGER, is_correct INTEGER, ms INTEGER, points INTEGER, PRIMARY KEY (game_id, player_id, q_index));
CREATE INDEX IF NOT EXISTS idx_q_block ON questions(block_id, sort);
CREATE INDEX IF NOT EXISTS idx_games_created ON games(created_at);
CREATE TABLE IF NOT EXISTS map_items (id INTEGER PRIMARY KEY AUTOINCREMENT, sort INTEGER DEFAULT 0, name TEXT NOT NULL, advantage TEXT DEFAULT '', risk TEXT DEFAULT '', card TEXT DEFAULT '', zones TEXT DEFAULT '[]', active INTEGER DEFAULT 1);
