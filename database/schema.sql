CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  cj_id TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'LV1',
  wallet_balance REAL NOT NULL DEFAULT 0.00,
  points INTEGER NOT NULL DEFAULT 0,
  cj_skills INTEGER NOT NULL DEFAULT 5,
  ai_credits INTEGER NOT NULL DEFAULT 0,
  avatar_letter TEXT NOT NULL DEFAULT 'N'
);

CREATE TABLE IF NOT EXISTS checklist_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_count INTEGER NOT NULL DEFAULT 0,
  disputes_count INTEGER NOT NULL DEFAULT 0,
  undelivered_count INTEGER NOT NULL DEFAULT 0,
  bills_count INTEGER NOT NULL DEFAULT 0,
  store_purchases_count INTEGER NOT NULL DEFAULT 0,
  todo_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  bio TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  price REAL NOT NULL DEFAULT 500.00,
  avatar_url TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS hot_ads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  handle TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  likes TEXT NOT NULL,
  views TEXT NOT NULL,
  thumb_url TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  lists_count INTEGER NOT NULL DEFAULT 0,
  warehouse TEXT NOT NULL DEFAULT 'China Warehouse',
  shipping_time TEXT NOT NULL DEFAULT '5-9 days',
  image_url TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS stores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Shopify',
  domain TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Connected'
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  store_order_no TEXT NOT NULL,
  cj_order_no TEXT NOT NULL,
  store_id INTEGER REFERENCES stores(id) ON DELETE SET NULL,
  store_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'imported',
  sub_status TEXT NOT NULL DEFAULT 'orders',
  your_order_time TEXT NOT NULL,
  cj_time TEXT NOT NULL,
  product_title TEXT NOT NULL,
  variant_sku TEXT NOT NULL,
  product_image TEXT NOT NULL DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 1,
  product_cost REAL NOT NULL DEFAULT 0,
  shipping_cost REAL NOT NULL DEFAULT 0,
  total_cost REAL NOT NULL DEFAULT 0,
  warehouse TEXT NOT NULL DEFAULT 'China Warehouse',
  country TEXT NOT NULL DEFAULT 'United States',
  shipping_method TEXT NOT NULL DEFAULT 'CJPacket Ordinary',
  store_shipping_method TEXT NOT NULL DEFAULT 'Standard Shipping',
  tracking_number TEXT NOT NULL DEFAULT '',
  abnormal_type TEXT NOT NULL DEFAULT '',
  is_presale INTEGER NOT NULL DEFAULT 0,
  exclude_packaging INTEGER NOT NULL DEFAULT 1,
  fulfillment_assignment TEXT NOT NULL DEFAULT 'CJ Fulfillment',
  remark TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_name);
CREATE INDEX IF NOT EXISTS idx_orders_cj_no ON orders(cj_order_no);
