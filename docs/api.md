# CJ-Clone REST API

- `GET /api/health` — Health check
- `GET /api/home` — Profile, checklist, order analysis, agents, hot ads, recommended products, notifications
- `GET /api/products/search?q=&warehouse=` — Filter products
- `POST /api/agents/connect` — Request dedicated sourcing agent
- `GET /api/orders` — List orders with status tabs, sub-tabs, search, date range, warehouse, country, shipping method, and sort
- `POST /api/orders` — Create manual order
- `POST /api/orders/sync` — Simulate syncing a Shopify store order into `imported`
- `POST /api/orders/bulk` — Bulk actions (`move_to_picking`, `pay`, `delete`, `update_warehouse`, `update_shipping`)
- `PATCH /api/orders/:id/remark` — Update order remark
- `DELETE /api/orders/:id` — Move order to `trash`
