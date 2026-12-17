import { getDb } from '../db/database.js';

const STATUS_TABS = [
  'imported',
  'orders_picking',
  'all',
  'awaiting_payment',
  'pending',
  'processing',
  'dispatched',
  'completed',
  'closed',
  'abnormal',
  'trash'
];

export function listOrders(req, res) {
  const db = getDb();
  const {
    status = 'imported',
    subStatus = 'orders',
    orderNoType = 'store_order_no',
    orderNo = '',
    timeType = 'cj_time',
    startDate = '',
    endDate = '',
    shippingMethod = '',
    storeShippingMethod = '',
    abnormalType = '',
    storeName = '',
    warehouse = '',
    country = '',
    qtyOp = 'gt',
    qtyVal = '',
    presaleOnly = 'false',
    sort = 'latest'
  } = req.query;

  const allRows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();

  const counts = {};
  for (const s of STATUS_TABS) counts[s] = 0;
  for (const r of allRows) {
    if (r.status !== 'trash') counts.all++;
    if (counts[r.status] !== undefined) counts[r.status]++;
  }

  let filtered = allRows.filter((r) => {
    if (status === 'all') {
      if (r.status === 'trash') return false;
    } else if (r.status !== status) {
      return false;
    }
    if (status === 'imported' && subStatus && r.sub_status !== subStatus) return false;
    if (orderNo.trim()) {
      const q = orderNo.trim().toLowerCase();
      const field = orderNoType === 'cj_order_no' ? r.cj_order_no : r.store_order_no;
      if (!String(field).toLowerCase().includes(q) && !String(r.cj_order_no).toLowerCase().includes(q)) return false;
    }
    if (startDate && endDate) {
      const tVal = (timeType === 'your_order_time' ? r.your_order_time : r.cj_time).slice(0, 10);
      if (tVal < startDate || tVal > endDate) return false;
    }
    if (shippingMethod && r.shipping_method !== shippingMethod) return false;
    if (storeShippingMethod && r.store_shipping_method !== storeShippingMethod) return false;
    if (abnormalType && r.abnormal_type !== abnormalType) return false;
    if (storeName && r.store_name !== storeName) return false;
    if (warehouse && r.warehouse !== warehouse) return false;
    if (country && r.country !== country) return false;
    if (qtyVal !== '' && !isNaN(Number(qtyVal))) {
      const qv = Number(qtyVal);
      if (qtyOp === 'gt' && !(r.quantity > qv)) return false;
      if (qtyOp === 'lt' && !(r.quantity < qv)) return false;
      if (qtyOp === 'eq' && !(r.quantity === qv)) return false;
    }
    if (presaleOnly === 'true' && r.is_presale !== 1) return false;
    return true;
  });

  if (sort === 'earliest') {
    filtered.sort((a, b) => a.your_order_time.localeCompare(b.your_order_time));
  } else {
    filtered.sort((a, b) => b.your_order_time.localeCompare(a.your_order_time));
  }

  const stores = db.prepare('SELECT * FROM stores ORDER BY id').all();
  res.json({ orders: filtered, counts, stores });
}

export function createOrder(req, res) {
  const db = getDb();
  const b = req.body || {};
  if (!b.store_order_no || !b.product_title) {
    return res.status(400).json({ error: 'store_order_no and product_title are required' });
  }
  const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const cjNo = b.cj_order_no || ('CJ' + Date.now().toString().slice(-12));
  const qty = Math.max(1, parseInt(b.quantity, 10) || 1);
  const pCost = Number(b.product_cost || 12.50);
  const sCost = Number(b.shipping_cost || 5.50);
  const totalCost = Number((pCost * qty + sCost).toFixed(2));

  const store = b.store_name
    ? db.prepare('SELECT * FROM stores WHERE name = ?').get(b.store_name)
    : db.prepare('SELECT * FROM stores LIMIT 1').get();

  const result = db.prepare(`
    INSERT INTO orders (
      store_order_no, cj_order_no, store_id, store_name, status, sub_status,
      your_order_time, cj_time, product_title, variant_sku, product_image,
      quantity, product_cost, shipping_cost, total_cost, warehouse, country,
      shipping_method, store_shipping_method, tracking_number, abnormal_type,
      is_presale, exclude_packaging, fulfillment_assignment, remark, customer_name, customer_address
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    b.store_order_no,
    cjNo,
    store?.id || null,
    b.store_name || store?.name || 'ApexGoods US',
    b.status || 'imported',
    'orders',
    b.your_order_time || nowStr,
    b.cj_time || nowStr,
    b.product_title,
    b.variant_sku || 'CJ-SKU-1001',
    b.product_image || '/images/prod-charger.svg',
    qty,
    pCost,
    sCost,
    totalCost,
    b.warehouse || 'US Warehouse',
    b.country || 'United States',
    b.shipping_method || 'CJPacket US',
    b.store_shipping_method || 'Standard Shipping',
    b.tracking_number || '',
    '',
    b.is_presale ? 1 : 0,
    1,
    'CJ Fulfillment',
    b.remark || '',
    b.customer_name || 'Alex Morgan',
    b.customer_address || '100 Main St, Austin, TX 78701'
  );

  const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ order: created });
}

export function syncStoreOrders(req, res) {
  const db = getDb();
  const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const store = db.prepare('SELECT * FROM stores ORDER BY id LIMIT 1').get();
  const randNum = Math.floor(10500 + Math.random() * 900);
  const cjNo = 'CJ' + Date.now().toString().slice(-12);

  const result = db.prepare(`
    INSERT INTO orders (
      store_order_no, cj_order_no, store_id, store_name, status, sub_status,
      your_order_time, cj_time, product_title, variant_sku, product_image,
      quantity, product_cost, shipping_cost, total_cost, warehouse, country,
      shipping_method, store_shipping_method, customer_name, customer_address
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    `#${randNum}`, cjNo, store?.id || null, store?.name || 'ApexGoods US',
    'imported', 'orders', nowStr, nowStr,
    'Magnetic Wireless 3-in-1 Fast Charging Station Foldable',
    'CJYD1982301-BLK', '/images/prod-charger.svg',
    1, 14.85, 5.40, 20.25, 'US Warehouse', 'United States',
    'CJPacket US', 'Standard Shipping', 'Jordan Taylor', '550 Market St, San Francisco, CA'
  );

  const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
  res.json({ synced: 1, order: created });
}

export function bulkUpdateOrders(req, res) {
  const db = getDb();
  const { ids = [], action, warehouse, shipping_method, status } = req.body || {};
  if (!Array.isArray(ids) || !ids.length) {
    return res.status(400).json({ error: 'No order ids provided' });
  }
  const placeholders = ids.map(() => '?').join(',');
  if (action === 'move_to_picking') {
    db.prepare(`UPDATE orders SET status = 'orders_picking' WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'pay') {
    db.prepare(`UPDATE orders SET status = 'pending' WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'delete') {
    db.prepare(`UPDATE orders SET status = 'trash' WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'update_warehouse' && warehouse) {
    db.prepare(`UPDATE orders SET warehouse = ? WHERE id IN (${placeholders})`).run(warehouse, ...ids);
  } else if (action === 'update_shipping' && shipping_method) {
    db.prepare(`UPDATE orders SET shipping_method = ? WHERE id IN (${placeholders})`).run(shipping_method, ...ids);
  } else if (action === 'set_status' && status) {
    db.prepare(`UPDATE orders SET status = ? WHERE id IN (${placeholders})`).run(status, ...ids);
  }
  res.json({ ok: true, updated: ids.length });
}

export function updateOrderRemark(req, res) {
  const db = getDb();
  const { id } = req.params;
  const { remark = '' } = req.body || {};
  db.prepare('UPDATE orders SET remark = ? WHERE id = ?').run(remark, id);
  res.json({ ok: true });
}

export function deleteOrder(req, res) {
  const db = getDb();
  const { id } = req.params;
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('trash', id);
  res.json({ ok: true });
}
