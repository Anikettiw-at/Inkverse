// Features found on similar platforms (Webtoon, Tapas, Wattpad, Pratilipi):
//   daily update schedule, ranking charts, creator profile pages, liked "top comments".
const { db } = require('./db');
const IST = 5.5 * 3600 * 1000; // weekdays are counted in India time
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

db.exec(`CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (comment_id, user_id)
)`);

function mount(app, { seriesSelect, shapeSeries, needAuth, fail, now }) {
  const visible = list => list.filter(s => s.status !== 'removed').map(shapeSeries);

  // Webtoon-style "Daily": weekly series land on the weekday they usually update; batch releases are "binge".
  app.get('/api/schedule', (req, res) => {
    const all = visible(db.prepare(`${seriesSelect} WHERE s.status!='removed'`).all({ now: now() }));
    const days = Object.fromEntries(DAYS.map(d => [d, []])); const binge = [];
    for (const s of all) {
      const next = db.prepare('SELECT MIN(publish_at) t FROM chapters WHERE series_id=? AND publish_at>?').get(s.id, now()).t;
      const at = next || s.updated_at;
      if (s.schedule !== 'weekly' || !at) { binge.push(s); continue; }
      days[DAYS[new Date(at + IST).getUTCDay()]].push({ ...s, next_at: next || null });
    }
    res.json({ today: DAYS[new Date(now() + IST).getUTCDay()], days, binge });
  });

  // Ranking charts: top 20 by views, rating, followers or newest, optionally per format.
  app.get('/api/rankings', (req, res) => {
    const order = { views: 's.views DESC', rating: 'rating IS NULL, rating DESC, s.views DESC', followers: 'followers DESC, s.views DESC', likes: 'likes DESC, s.views DESC' }[req.query.by] || 's.views DESC';
    const type = ['comic', 'novel', 'magazine', 'poetry'].includes(req.query.type) ? req.query.type : null;
    const rows = db.prepare(`${seriesSelect} WHERE s.status!='removed' ${type ? 'AND s.type=@type' : ''} ORDER BY ${order} LIMIT 20`).all({ now: now(), type });
    res.json(rows.map((s, i) => ({ ...shapeSeries(s), rank: i + 1 })));
  });

  // Public creator / reader profile.
  app.get('/api/users/:name', (req, res) => {
    const u = db.prepare('SELECT id,username,role,bio,created_at FROM users WHERE username=? AND banned=0').get(String(req.params.name));
    if (!u) return fail(res, 404, 'User not found.');
    const series = visible(db.prepare(`${seriesSelect} WHERE s.creator_id=@u AND s.status!='removed' ORDER BY s.views DESC`).all({ now: now(), u: u.id }));
    const stats = {
      series: series.length,
      views: series.reduce((a, s) => a + s.views, 0),
      followers: series.reduce((a, s) => a + s.followers, 0),
      likes: series.reduce((a, s) => a + s.likes, 0),
      comments: db.prepare("SELECT COUNT(*) n FROM comments WHERE user_id=? AND status='visible'").get(u.id).n,
    };
    res.json({ ...u, stats, series });
  });

  // Like / unlike a comment (Webtoon "top comments").
  app.post('/api/comments/:id/like', needAuth, (req, res) => {
    const c = db.prepare("SELECT id FROM comments WHERE id=? AND status='visible'").get(Number(req.params.id));
    if (!c) return fail(res, 404, 'Comment not found.');
    const had = db.prepare('DELETE FROM comment_likes WHERE comment_id=? AND user_id=?').run(c.id, req.user.id).changes;
    if (!had) db.prepare('INSERT INTO comment_likes VALUES(?,?)').run(c.id, req.user.id);
    res.json({ liked: !had, likes: db.prepare('SELECT COUNT(*) n FROM comment_likes WHERE comment_id=?').get(c.id).n });
  });
}

// adds likes / liked / top to a list of comments
function withLikes(list, userId) {
  if (!list.length) return list;
  const ids = list.map(c => c.id), q = ids.map(() => '?').join(',');
  const counts = Object.fromEntries(db.prepare(`SELECT comment_id, COUNT(*) n FROM comment_likes WHERE comment_id IN (${q}) GROUP BY comment_id`).all(...ids).map(r => [r.comment_id, r.n]));
  const mine = new Set(userId ? db.prepare(`SELECT comment_id FROM comment_likes WHERE user_id=? AND comment_id IN (${q})`).all(userId, ...ids).map(r => r.comment_id) : []);
  const out = list.map(c => ({ ...c, likes: counts[c.id] || 0, liked: mine.has(c.id) }));
  const top = new Set(out.filter(c => c.likes > 0).sort((a, b) => b.likes - a.likes).slice(0, 3).map(c => c.id));
  return out.map(c => ({ ...c, top: top.has(c.id) }));
}

module.exports = { mount, withLikes };
