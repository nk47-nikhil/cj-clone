const QUERY_ENDPOINT = '/api/query';

function toArg(v) {
  if (v === null || v === undefined) return { type: 'null' };
  if (typeof v === 'number') {
    return Number.isInteger(v) ? { type: 'integer', value: String(v) } : { type: 'float', value: v };
  }
  return { type: 'text', value: String(v) };
}

function parseRows(result) {
  const cols = (result.cols || []).map((c) => c.name);
  return (result.rows || []).map((row) => {
    const obj = {};
    row.forEach((cell, i) => {
      if (cell.type === 'integer') obj[cols[i]] = Number(cell.value);
      else if (cell.type === 'float') obj[cols[i]] = Number(cell.value);
      else obj[cols[i]] = cell.value;
    });
    return obj;
  });
}

async function tursoBatch(stmts) {
  const body = {
    requests: [
      ...stmts.map((s) => ({
        type: 'execute',
        stmt: { sql: s.sql, args: (s.args || []).map(toArg) }
      })),
      { type: 'close' }
    ]
  };
  const res = await fetch(QUERY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return (data.results || [])
    .filter((r) => r.type === 'ok' && r.response?.type === 'execute')
    .map((r) => ({
      rows: parseRows(r.response.result),
      lastInsertRowid: Number(r.response.result.last_insert_rowid || 0)
    }));
}

async function tursoExec(sql, args = []) {
  const [res] = await tursoBatch([{ sql, args }]);
  return res;
}

const STATUS_TABS = [
  'imported', 'orders_picking', 'all', 'awaiting_payment', 'pending',
  'processing', 'dispatched', 'completed', 'closed', 'abnormal', 'trash'
];

export const api = {
  getHome: async (storeName = '') => {
    const [pRes, cRes, aRes, hRes, prRes, nRes, oRes, sumRes] = await tursoBatch([
      { sql: 'SELECT * FROM cj_user_profile LIMIT 1' },
      { sql: 'SELECT * FROM cj_checklist_stats LIMIT 1' },
      { sql: 'SELECT * FROM cj_agents ORDER BY id' },
      { sql: 'SELECT * FROM cj_hot_ads ORDER BY id' },
      { sql: 'SELECT * FROM cj_products ORDER BY id' },
      { sql: 'SELECT * FROM cj_notifications ORDER BY id DESC' },
      { sql: "SELECT store_name, your_order_time, product_cost, total_cost, status FROM cj_orders WHERE status != 'trash'" },
      { sql: 'SELECT * FROM cj_store_summary ORDER BY id' }
    ]);

    const today = '2026-12-20';
    const monthPrefix = '2026-12';
    let dailyOrders = 0;
    let dailyTotalAmount = 0;
    let monthCogs = 0;

    const filteredOrders = oRes.rows.filter((o) => !storeName || o.store_name === storeName);
    for (const o of filteredOrders) {
      if (String(o.your_order_time || '').slice(0, 10) === today) {
        dailyOrders++;
        dailyTotalAmount += Number(o.total_cost || 0);
      }
      if (
        String(o.your_order_time || '').slice(0, 7) === monthPrefix &&
        ['pending', 'processing', 'dispatched', 'completed', 'closed'].includes(o.status)
      ) {
        monthCogs += Number(o.product_cost || 0);
      }
    }

    const storeSummaries = sumRes.rows || [];
    const activeSummaries = storeSummaries.filter((r) => !storeName || r.store_name === storeName);
    const totalStoreOrders = activeSummaries.reduce((s, r) => s + Number(r.total_orders || 0), 0);
    const ratio = storeSummaries.length && totalStoreOrders > 0
      ? totalStoreOrders / storeSummaries.reduce((s, r) => s + Number(r.total_orders || 0), 0)
      : 1;
    const totalSaleEstimate = totalStoreOrders > 0 ? totalStoreOrders * 33.4 : dailyTotalAmount;

    const baseChecklist = cRes.rows[0] || {};
    const checklist = storeName
      ? {
          ...baseChecklist,
          store_purchases_count: totalStoreOrders,
          todo_count: activeSummaries.reduce((s, r) => s + Number(r.imported_count || 0), 0),
          bills_count: activeSummaries.reduce((s, r) => s + Number(r.awaiting_payment_count || 0), 0)
        }
      : baseChecklist;

    return {
      profile: pRes.rows[0] || null,
      checklist,
      stores: storeSummaries,
      agents: aRes.rows.map((a) => ({ ...a, tags: JSON.parse(a.tags_json || '[]') })),
      hotAds: hRes.rows,
      products: prRes.rows,
      notifications: nRes.rows,
      unreadNotificationCount: 61,
      orderAnalysis: {
        dateLabel: 'Dec. 20, 2026',
        saleAmount: totalSaleEstimate,
        dailyOrders: dailyOrders || Math.max(1, Math.round(42 * ratio)),
        dailyTotalAmount: dailyTotalAmount || Number((1386.4 * ratio).toFixed(2)),
        dailyAverageAmount: dailyOrders > 0 ? dailyTotalAmount / dailyOrders : 33.01,
        monthCogs: monthCogs > 0 ? monthCogs * 185 : null
      }
    };
  },

  searchProducts: async (q = '', warehouse = '') => {
    const res = await tursoExec('SELECT * FROM cj_products ORDER BY id');
    let rows = res.rows;
    const ql = q.trim().toLowerCase();
    if (ql) {
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(ql) ||
          p.sku.toLowerCase().includes(ql) ||
          p.category.toLowerCase().includes(ql)
      );
    }
    if (warehouse) rows = rows.filter((p) => p.warehouse === warehouse);
    return { products: rows };
  },

  connectAgent: async (agentId) => {
    const res = await tursoExec('SELECT name FROM cj_agents WHERE id = ?', [agentId]);
    const agent = res.rows[0];
    return { ok: true, message: `Connection request sent to ${agent ? agent.name : 'Agent'}` };
  },

  listOrders: async (params = {}) => {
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
    } = params;

    const [oRes, sRes, sumRes] = await tursoBatch([
      { sql: 'SELECT * FROM cj_orders ORDER BY id DESC' },
      { sql: 'SELECT * FROM cj_stores ORDER BY id' },
      { sql: 'SELECT * FROM cj_store_summary ORDER BY id' }
    ]);

    const allRows = oRes.rows;
    const counts = {};
    for (const s of STATUS_TABS) counts[s] = 0;

    const sumRows = (sumRes.rows || []).filter((r) => !storeName || r.store_name === storeName);
    if (sumRows.length > 0) {
      for (const r of sumRows) {
        counts.all += Number(r.total_orders || 0);
        counts.imported += Number(r.imported_count || 0);
        counts.orders_picking += Number(r.picking_count || 0);
        counts.awaiting_payment += Number(r.awaiting_payment_count || 0);
        counts.pending += Number(r.pending_count || 0);
        counts.processing += Number(r.processing_count || 0);
        counts.dispatched += Number(r.dispatched_count || 0);
        counts.completed += Number(r.completed_count || 0);
        counts.closed += Number(r.closed_count || 0);
      }
    } else {
      for (const r of allRows) {
        if (r.status !== 'trash') counts.all++;
        if (counts[r.status] !== undefined) counts[r.status]++;
      }
    }

    const filtered = allRows.filter((r) => {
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
        const tVal = String(timeType === 'your_order_time' ? r.your_order_time : r.cj_time).slice(0, 10);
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
      if (presaleOnly === 'true' && Number(r.is_presale) !== 1) return false;
      return true;
    });

    if (sort === 'earliest') filtered.sort((a, b) => String(a.your_order_time).localeCompare(String(b.your_order_time)));
    else filtered.sort((a, b) => String(b.your_order_time).localeCompare(String(a.your_order_time)));

    return { orders: filtered, counts, stores: sRes.rows };
  },

  createOrder: async (b) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const cjNo = b.cj_order_no || ('CJ' + Date.now().toString().slice(-12));
    const qty = Math.max(1, parseInt(b.quantity, 10) || 1);
    const pCost = Number(b.product_cost || 12.5);
    const sCost = Number(b.shipping_cost || 5.5);
    const totalCost = Number((pCost * qty + sCost).toFixed(2));

    const ins = await tursoExec(
      `INSERT INTO cj_orders (store_order_no, cj_order_no, store_id, store_name, status, sub_status, your_order_time, cj_time, product_title, variant_sku, product_image, quantity, product_cost, shipping_cost, total_cost, warehouse, country, shipping_method, store_shipping_method, tracking_number, abnormal_type, is_presale, exclude_packaging, fulfillment_assignment, remark, customer_name, customer_address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        b.store_order_no, cjNo, 1, b.store_name || 'ApexGoods US', b.status || 'imported', 'orders',
        b.your_order_time || nowStr, b.cj_time || nowStr, b.product_title, b.variant_sku || 'CJ-SKU-1001',
        b.product_image || '/images/prod-charger.png', qty, pCost, sCost, totalCost,
        b.warehouse || 'US Warehouse', b.country || 'United States', b.shipping_method || 'CJPacket US',
        b.store_shipping_method || 'Standard Shipping', '', '', b.is_presale ? 1 : 0, 1, 'CJ Fulfillment',
        b.remark || '', b.customer_name || 'Alex Morgan', b.customer_address || '100 Main St, Austin, TX'
      ]
    );
    const created = await tursoExec('SELECT * FROM cj_orders WHERE id = ?', [ins.lastInsertRowid]);
    return { order: created.rows[0] };
  },

  syncStoreOrders: async () => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const randNum = Math.floor(10500 + Math.random() * 900);
    const cjNo = 'CJ' + Date.now().toString().slice(-12);
    const ins = await tursoExec(
      `INSERT INTO cj_orders (store_order_no, cj_order_no, store_id, store_name, status, sub_status, your_order_time, cj_time, product_title, variant_sku, product_image, quantity, product_cost, shipping_cost, total_cost, warehouse, country, shipping_method, store_shipping_method, customer_name, customer_address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        `#${randNum}`, cjNo, 1, 'ApexGoods US', 'imported', 'orders', nowStr, nowStr,
        'Magnetic Wireless 3-in-1 Fast Charging Station Foldable', 'CJYD1982301-BLK', '/images/prod-charger.png',
        1, 14.85, 5.4, 20.25, 'US Warehouse', 'United States', 'CJPacket US', 'Standard Shipping',
        'Jordan Taylor', '550 Market St, San Francisco, CA'
      ]
    );
    const created = await tursoExec('SELECT * FROM cj_orders WHERE id = ?', [ins.lastInsertRowid]);
    return { synced: 1, order: created.rows[0] };
  },

  bulkUpdateOrders: async ({ ids = [], action, warehouse, shipping_method, status }) => {
    if (!ids.length) return { ok: true, updated: 0 };
    const ph = ids.map(() => '?').join(',');
    if (action === 'move_to_picking') {
      await tursoExec(`UPDATE cj_orders SET status = 'orders_picking' WHERE id IN (${ph})`, ids);
    } else if (action === 'pay') {
      await tursoExec(`UPDATE cj_orders SET status = 'pending' WHERE id IN (${ph})`, ids);
    } else if (action === 'delete') {
      await tursoExec(`UPDATE cj_orders SET status = 'trash' WHERE id IN (${ph})`, ids);
    } else if (action === 'update_warehouse' && warehouse) {
      await tursoExec(`UPDATE cj_orders SET warehouse = ? WHERE id IN (${ph})`, [warehouse, ...ids]);
    } else if (action === 'update_shipping' && shipping_method) {
      await tursoExec(`UPDATE cj_orders SET shipping_method = ? WHERE id IN (${ph})`, [shipping_method, ...ids]);
    } else if (action === 'set_status' && status) {
      await tursoExec(`UPDATE cj_orders SET status = ? WHERE id IN (${ph})`, [status, ...ids]);
    }
    return { ok: true, updated: ids.length };
  },

  updateOrderRemark: async (id, remark) => {
    await tursoExec('UPDATE cj_orders SET remark = ? WHERE id = ?', [remark, id]);
    return { ok: true };
  },

  deleteOrder: async (id) => {
    await tursoExec("UPDATE cj_orders SET status = 'trash' WHERE id = ?", [id]);
    return { ok: true };
  }
};
