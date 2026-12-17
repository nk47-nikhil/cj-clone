import { getDb } from '../db/database.js';

export function getHomeDashboard(req, res) {
  const db = getDb();
  const profile = db.prepare('SELECT * FROM user_profile LIMIT 1').get();
  const checklist = db.prepare('SELECT * FROM checklist_stats LIMIT 1').get();
  const agents = db.prepare('SELECT * FROM agents ORDER BY id').all().map((a) => ({
    ...a,
    tags: JSON.parse(a.tags_json || '[]')
  }));
  const hotAds = db.prepare('SELECT * FROM hot_ads ORDER BY id').all();
  const products = db.prepare('SELECT * FROM products ORDER BY id').all();
  const notifications = db.prepare('SELECT * FROM notifications ORDER BY id DESC').all();

  const today = new Date().toISOString().slice(0, 10);
  const dailyAgg = db.prepare(`
    SELECT
      COUNT(*) as dailyOrders,
      COALESCE(SUM(total_cost), 0) as dailyTotalAmount
    FROM orders
    WHERE substr(your_order_time, 1, 10) = ?
      AND status NOT IN ('trash')
  `).get(today);

  const monthPrefix = today.slice(0, 7);
  const monthAgg = db.prepare(`
    SELECT COALESCE(SUM(product_cost), 0) as monthCogs
    FROM orders
    WHERE substr(your_order_time, 1, 7) = ?
      AND status IN ('pending', 'processing', 'dispatched', 'completed', 'closed')
  `).get(monthPrefix);

  const dailyOrders = dailyAgg?.dailyOrders || 0;
  const dailyTotalAmount = Number(dailyAgg?.dailyTotalAmount || 0);
  const dailyAverageAmount = dailyOrders > 0 ? dailyTotalAmount / dailyOrders : 0;

  res.json({
    profile,
    checklist,
    orderAnalysis: {
      dateLabel: 'Dec. 17, 2026',
      saleAmount: dailyTotalAmount,
      dailyOrders,
      dailyTotalAmount,
      dailyAverageAmount,
      monthCogs: monthAgg?.monthCogs > 0 ? Number(monthAgg.monthCogs) : null
    },
    agents,
    hotAds,
    products,
    notifications,
    unreadNotificationCount: 61
  });
}

export function searchProducts(req, res) {
  const db = getDb();
  const q = (req.query.q || '').trim().toLowerCase();
  const warehouse = (req.query.warehouse || '').trim();
  let rows = db.prepare('SELECT * FROM products ORDER BY id').all();
  if (q) {
    rows = rows.filter((p) =>
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  if (warehouse) {
    rows = rows.filter((p) => p.warehouse === warehouse);
  }
  res.json({ products: rows });
}

export function connectAgent(req, res) {
  const db = getDb();
  const { agentId } = req.body;
  const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentId);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });
  res.json({ ok: true, message: `Connection request sent to ${agent.name}` });
}
