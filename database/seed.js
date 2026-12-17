import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.resolve(__dirname, 'cj_clone.db');
const isReset = process.argv.includes('--reset');

if (isReset && fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('[Seed] Removed existing database:', dbPath);
}

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
const schema = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

export function seedDatabase(targetDb = db) {
  const existingUser = targetDb.prepare('SELECT COUNT(*) as cnt FROM user_profile').get();
  if (existingUser.cnt > 0 && !isReset) {
    console.log('[Seed] Database already seeded.');
    return;
  }

  targetDb.exec('DELETE FROM orders; DELETE FROM stores; DELETE FROM products; DELETE FROM hot_ads; DELETE FROM agents; DELETE FROM checklist_stats; DELETE FROM user_profile; DELETE FROM notifications;');

  targetDb.prepare(
    'INSERT INTO user_profile (username, cj_id, level, wallet_balance, points, cj_skills, ai_credits, avatar_letter) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run('nishant', 'CJ5247062', 'LV1', 0.00, 0, 5, 0, 'N');

  targetDb.prepare(
    'INSERT INTO checklist_stats (ticket_count, disputes_count, undelivered_count, bills_count, store_purchases_count, todo_count) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(0, 0, 0, 0, 0, 0);

  const insertAgent = targetDb.prepare(
    'INSERT INTO agents (name, title, bio, tags_json, price, avatar_url) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertAgent.run('Amber Yao', 'Mid-Level Sourcing Agent', 'I specialize in optimizing international sales and streamlining order management for fast scaling stores.', JSON.stringify(['Precision', 'Dedication', 'Fast Sourcing', 'QA']), 500.00, '/images/agent-amber.png');
  insertAgent.run('Soya Su', 'Senior Sourcing Agent', 'Experienced in US & EU warehouse fulfillment, custom branding, and high-volume COD order routing.', JSON.stringify(['US Fulfillment', 'Branding', 'VIP Support']), 800.00, '/images/agent-soya.svg');
  insertAgent.run('Christine Yu', 'Dedicated Account Manager', 'Helping dropshippers reduce shipping times with 48h processing and private supplier sourcing.', JSON.stringify(['48h Dispatch', 'Private Label', 'Cost Saving']), 600.00, '/images/agent-christine.svg');

  const insertAd = targetDb.prepare(
    'INSERT INTO hot_ads (platform, handle, category, title, likes, views, thumb_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertAd.run('TikTok', 'lojakr br', 'Toys & Hobbies', 'Magnetic Levitating Moon Lamp 3D', '24.8K', '1.4M', '/images/prod-lamp.png');
  insertAd.run('Facebook', 'StyleHub US', 'Home & Garden', 'Portable Espresso Maker Travel Mini', '18.2K', '890K', '/images/prod-espresso.png');
  insertAd.run('TikTok', 'TechNest Gear', 'Consumer Electronics', 'MagSafe Foldable 3-in-1 Charger', '41.5K', '2.7M', '/images/prod-charger.png');

  const insertProduct = targetDb.prepare(
    'INSERT INTO products (sku, title, category, price, lists_count, warehouse, shipping_time, image_url, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const sampleProducts = [
    ['CJYD1982301', 'Magnetic Wireless 3-in-1 Fast Charging Station Foldable', 'Consumer Electronics', 14.85, 3420, 'US Warehouse', '3-5 days', '/images/prod-charger.png', 'US Stock'],
    ['CJJJ1849202', 'Portable Electric Mini Espresso Coffee Maker USB-C', 'Home & Garden', 19.40, 2190, 'China Warehouse', '6-10 days', '/images/prod-espresso.png', 'Hot'],
    ['CJJT1720194', 'LED Sunset Projection Lamp App Controlled RGB', 'Lighting', 6.95, 5810, 'US Warehouse', '3-6 days', '/images/prod-lamp.png', 'Top Seller'],
    ['CJMY1654008', 'Posture Corrector Smart Vibration Sensor Brace', 'Health & Beauty', 8.20, 4120, 'China Warehouse', '5-9 days', '/images/prod-brace.png', 'Trending'],
    ['CJDZ1920411', 'Mini Thermal Pocket Printer Wireless Bluetooth', 'Office & Tech', 12.60, 2940, 'US Warehouse', '4-7 days', '/images/prod-printer.png', 'US Stock'],
    ['CJWY1583920', 'Self-Stirring Stainless Steel Magnetic Mug 400ml', 'Kitchen', 7.45, 1875, 'China Warehouse', '6-10 days', '/images/prod-mug.png', 'Fast Ship'],
    ['CJSP1748201', 'Ultrasonic Aromatherapy Diffuser Flame Effect', 'Home Decor', 11.30, 3650, 'US Warehouse', '3-5 days', '/images/prod-diffuser.png', 'US Stock'],
    ['CJPT1892304', 'Automatic Pet Water Fountain Ultra Quiet Filter', 'Pet Supplies', 13.75, 2510, 'China Warehouse', '5-9 days', '/images/prod-pet.png', 'Hot']
  ];
  for (const p of sampleProducts) insertProduct.run(...p);

  const insertStore = targetDb.prepare('INSERT INTO stores (name, platform, domain, status) VALUES (?, ?, ?, ?)');
  const s1 = insertStore.run('ApexGoods US', 'Shopify', 'apexgoods-us.myshopify.com', 'Connected').lastInsertRowid;
  const s2 = insertStore.run('NovaCart USA', 'Shopify', 'novacart-usa.myshopify.com', 'Connected').lastInsertRowid;
  const s3 = insertStore.run('Al-Noor Luxe', 'Shopify', 'alnoor-luxe.myshopify.com', 'Connected').lastInsertRowid;
  const s4 = insertStore.run('DesiCart India', 'Shopify', 'desicart-in.myshopify.com', 'Connected').lastInsertRowid;

  const insertOrder = targetDb.prepare(`
    INSERT INTO orders (
      store_order_no, cj_order_no, store_id, store_name, status, sub_status,
      your_order_time, cj_time, product_title, variant_sku, product_image,
      quantity, product_cost, shipping_cost, total_cost, warehouse, country,
      shipping_method, store_shipping_method, tracking_number, abnormal_type,
      is_presale, exclude_packaging, fulfillment_assignment, remark, customer_name, customer_address
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `);

  const sampleOrders = [
    ['#10482', 'CJ261217009182', s1, 'ApexGoods US', 'awaiting_payment', 'orders', '2026-12-16 14:22:10', '2026-12-16 14:25:00', 'Magnetic Wireless 3-in-1 Fast Charging Station Foldable', 'CJYD1982301-BLK', '/images/prod-charger.svg', 1, 14.85, 5.40, 20.25, 'US Warehouse', 'United States', 'USPS Priority', 'Standard Shipping', '', '', 0, 1, 'CJ Fulfillment', '', 'Liam Carter', '742 Evergreen Ave, Austin, TX 78701'],
    ['#10483', 'CJ261217009195', s2, 'NovaCart USA', 'awaiting_payment', 'orders', '2026-12-16 16:05:44', '2026-12-16 16:09:12', 'LED Sunset Projection Lamp App Controlled RGB', 'CJJT1720194-RGB', '/images/prod-lamp.svg', 2, 13.90, 6.20, 20.10, 'US Warehouse', 'United States', 'CJPacket US', 'Express Shipping', '', '', 0, 1, 'CJ Fulfillment', 'Gift wrap requested', 'Sophia Martinez', '188 Sunset Blvd, Miami, FL 33139'],
    ['#10479', 'CJ261215008811', s1, 'ApexGoods US', 'pending', 'orders', '2026-12-15 11:18:30', '2026-12-15 11:20:05', 'Portable Electric Mini Espresso Coffee Maker USB-C', 'CJJJ1849202-BLK', '/images/prod-espresso.svg', 1, 19.40, 7.10, 26.50, 'China Warehouse', 'United States', 'CJPacket Ordinary', 'Standard Shipping', '', '', 0, 1, 'CJ Fulfillment', '', 'Ethan Brooks', '905 Pine St, Seattle, WA 98101'],
    ['#10475', 'CJ261214008402', s2, 'NovaCart USA', 'processing', 'orders', '2026-12-14 09:42:18', '2026-12-14 09:45:00', 'Mini Thermal Pocket Printer Wireless Bluetooth', 'CJDZ1920411-WHT', '/images/prod-printer.svg', 1, 12.60, 4.90, 17.50, 'US Warehouse', 'Canada', 'CJPacket CA', 'Standard Shipping', 'CJCA991827361', '', 0, 1, 'CJ Fulfillment', '', 'Noah Tremblay', '412 Rue Saint-Paul, Montreal, QC'],
    ['#10468', 'CJ261212007910', s3, 'Al-Noor Luxe', 'dispatched', 'orders', '2026-12-12 18:10:02', '2026-12-12 18:14:20', 'Ultrasonic Aromatherapy Diffuser Flame Effect', 'CJSP1748201-WHT', '/images/prod-diffuser.svg', 1, 11.30, 8.50, 19.80, 'China Warehouse', 'United Arab Emirates', 'CJPacket Middle East', 'COD Express', 'CJAE441928374', '', 0, 1, 'CJ Fulfillment', '', 'Fatima Al-Zahra', 'Villa 14, Jumeirah 2, Dubai, UAE'],
    ['#10451', 'CJ261208007120', s1, 'ApexGoods US', 'completed', 'orders', '2026-12-08 10:15:33', '2026-12-08 10:18:00', 'Automatic Pet Water Fountain Ultra Quiet Filter', 'CJPT1892304-GRY', '/images/prod-pet.svg', 1, 13.75, 6.00, 19.75, 'US Warehouse', 'United States', 'USPS Ground', 'Standard Shipping', '9400111899223456781234', '', 0, 1, 'CJ Fulfillment', 'Delivered safely', 'Olivia Bennett', '210 Oak Rd, Denver, CO 80203'],
    ['#10440', 'CJ261201006401', s4, 'DesiCart India', 'closed', 'orders', '2026-12-01 13:50:19', '2026-12-01 13:55:00', 'Posture Corrector Smart Vibration Sensor Brace', 'CJMY1654008-M', '/images/prod-brace.svg', 1, 8.20, 4.30, 12.50, 'China Warehouse', 'United Kingdom', 'CJPacket YT Ordinary', 'Standard Shipping', 'CJUK772819002', '', 0, 1, 'CJ Fulfillment', '', 'Oliver Grant', '19 Baker St, London, UK']
  ];
  for (const o of sampleOrders) insertOrder.run(...o);

  const insertNotif = targetDb.prepare('INSERT INTO notifications (title, message, is_read) VALUES (?, ?, ?)');
  insertNotif.run('Christmas Rush Is Here!', 'Stock Up Locally, Ship Faster & Maximize Your Holiday Sales with CJ Global Warehouses.', 0);
  insertNotif.run('AppLovin New Advertiser Offer', 'Spend $5K, Get $5K in Ad Credit for your dropshipping campaigns.', 0);
  insertNotif.run('US Warehouse Restocked', 'Top 50 winning Q4 electronics are now available for 3-5 day US domestic dispatch.', 0);

  console.log('[Seed] Seeded CJ Clone SQLite database successfully.');
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase(db);
}
