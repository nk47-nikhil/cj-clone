import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 4099;
const BASE = `http://127.0.0.1:${PORT}/api`;

const server = spawn('node', ['backend/server.js'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'pipe'
});

async function waitReady() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${BASE}/health`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Backend failed to start');
}

try {
  await waitReady();

  // 1. Home dashboard
  const home = await fetch(`${BASE}/home`).then((r) => r.json());
  assert.equal(home.profile.username, 'nishant');
  assert.equal(home.profile.cj_id, 'CJ5247062');
  assert.ok(home.products.length >= 8, 'Expected >= 8 seeded products');
  assert.ok(home.agents.length >= 3, 'Expected >= 3 seeded agents');

  // 2. Product search
  const search = await fetch(`${BASE}/products/search?q=espresso`).then((r) => r.json());
  assert.equal(search.products.length, 1);

  // 3. Orders listing
  const allOrders = await fetch(`${BASE}/orders?status=all`).then((r) => r.json());
  assert.ok(allOrders.orders.length >= 7, 'Expected >= 7 seeded orders');

  // 4. Create manual order
  const created = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      store_order_no: '#TEST-9001',
      product_title: 'Test Product',
      status: 'imported',
      quantity: 2,
      product_cost: 10,
      shipping_cost: 5
    })
  }).then((r) => r.json());
  assert.equal(created.order.store_order_no, '#TEST-9001');
  assert.equal(created.order.total_cost, 25);

  // 5. Move to picking & verify persistence
  await fetch(`${BASE}/orders/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: [created.order.id], action: 'move_to_picking' })
  });
  const picking = await fetch(`${BASE}/orders?status=orders_picking`).then((r) => r.json());
  assert.ok(picking.orders.some((o) => o.id === created.order.id));

  // 6. Update remark & delete to trash
  await fetch(`${BASE}/orders/${created.order.id}/remark`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ remark: 'E2E verified' })
  });
  await fetch(`${BASE}/orders/${created.order.id}`, { method: 'DELETE' });

  console.log('ALL E2E API & SQLITE PERSISTENCE TESTS PASSED!');
} finally {
  server.kill();
}
