# CJ-Clone Workflows

1. **Product Search & Warehouse Filtering (`/home`)**: Search by keyword/SKU or filter via Global Products (`China Warehouse`) / Ready to Ship (`US Warehouse`).
2. **Agent Connection (`/home`)**: Cycle agents (`Amber Yao`, `Soya Su`, `Christine Yu`) and send connection requests via `POST /api/agents/connect`.
3. **Store Orders Lifecycle (`/orders`)**:
   - Sync new orders (`POST /api/orders/sync`) -> `Imported`
   - Create manual order (`POST /api/orders`) -> current status tab
   - Select orders & click `Add to Orders Picking` (`POST /api/orders/bulk`) -> `Orders Picking`
   - Pay `Awaiting Payment` orders -> `Pending`
   - Edit inline remarks (`PATCH /api/orders/:id/remark`) & delete to `Trash` (`DELETE /api/orders/:id`)
   - Export filtered rows to CSV
