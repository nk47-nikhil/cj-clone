import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search, Trash2, Plus, Download } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { api } from '../services/api';

const PRIMARY_TABS = [
  { key: 'imported', label: 'Imported', hasCount: true },
  { key: 'orders_picking', label: 'Orders Picking', hasCount: true },
  { key: 'all', label: 'All', hasCount: true },
  { key: 'awaiting_payment', label: 'Awaiting Payment', hasCount: true },
  { key: 'pending', label: 'Pending', hasCount: true },
  { key: 'processing', label: 'Processing', hasCount: true },
  { key: 'dispatched', label: 'Dispatched', hasCount: true },
  { key: 'completed', label: 'Completed', hasHelp: true },
  { key: 'closed', label: 'Closed', hasHelp: true },
  { key: 'abnormal', label: 'Abnormal Orders', hasCount: true },
  { key: 'trash', label: 'Trash', hasCount: true }
];

const MORE_MENU_ITEMS = [
  'Update Shipping Method',
  'Combine Orders',
  'Split Orders',
  'Update Packaging',
  "Update Store Products' Connection",
  'Recover Abnormal Orders',
  'Update Store Orders',
  'Update Store Warehouse Connection',
  'Bulk Delete',
  'Update Products',
  'Export',
  'US Warehouses Preference',
  'IOSS Settings',
  'Importing Failed',
  'Recheck Fulfillment Location'
];

export default function OrdersPage({ selectedStore = '', onSelectStore }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'imported';

  const [status, setStatus] = useState(initialStatus);
  const [subStatus, setSubStatus] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({});
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [orderNoType, setOrderNoType] = useState('store_order_no');
  const [orderNo, setOrderNo] = useState('');
  const [timeType, setTimeType] = useState('cj_time');
  const [startDate, setStartDate] = useState('2026-09-17');
  const [endDate, setEndDate] = useState('2026-12-20');
  const [shippingMethod, setShippingMethod] = useState('');
  const [storeShippingMethod, setStoreShippingMethod] = useState('');
  const [abnormalType, setAbnormalType] = useState('');
  const [qtyOp, setQtyOp] = useState('gt');
  const [qtyVal, setQtyVal] = useState('');
  const [excludePackaging, setExcludePackaging] = useState(true);
  const [presaleOnly, setPresaleOnly] = useState(false);
  const [storeFilter, setStoreFilter] = useState(selectedStore);
  const [warehouseFilter, setWarehouseFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [showCost, setShowCost] = useState(true);
  const [sort, setSort] = useState('latest');
  const [showIossNotice, setShowIossNotice] = useState(true);

  // Selection & UI
  const [selectedIds, setSelectedIds] = useState([]);
  const [expandedIds, setExpandedIds] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState('');

  // Create order form
  const [newOrder, setNewOrder] = useState({
    store_order_no: '',
    store_name: 'ApexGoods US',
    product_title: 'Magnetic Wireless 3-in-1 Fast Charging Station Foldable',
    variant_sku: 'CJYD1982301-BLK',
    quantity: 1,
    product_cost: 14.85,
    shipping_cost: 5.40,
    warehouse: 'US Warehouse',
    country: 'United States',
    shipping_method: 'CJPacket US',
    customer_name: 'Taylor Brooks',
    customer_address: '410 Congress Ave, Austin, TX 78701'
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    setStoreFilter(selectedStore);
  }, [selectedStore]);

  useEffect(() => {
    const st = searchParams.get('status');
    if (st && st !== status) setStatus(st);
  }, [searchParams]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listOrders({
        status,
        subStatus: status === 'imported' ? subStatus : '',
        orderNoType,
        orderNo,
        timeType,
        startDate,
        endDate,
        shippingMethod,
        storeShippingMethod,
        abnormalType,
        storeName: storeFilter,
        warehouse: warehouseFilter,
        country: countryFilter,
        qtyOp,
        qtyVal,
        presaleOnly: presaleOnly ? 'true' : 'false',
        sort
      });
      setOrders(res.orders || []);
      setCounts(res.counts || {});
      setStores(res.stores || []);
    } catch (e) {
      notify(e.message);
    } finally {
      setLoading(false);
    }
  }, [
    status, subStatus, orderNoType, orderNo, timeType, startDate, endDate,
    shippingMethod, storeShippingMethod, abnormalType, storeFilter,
    warehouseFilter, countryFilter, qtyOp, qtyVal, presaleOnly, sort
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleTabClick = (key) => {
    setStatus(key);
    setSelectedIds([]);
    setSearchParams({ status: key });
  };

  const handleClearFilters = () => {
    setOrderNo('');
    setStartDate('2026-09-17');
    setEndDate('2026-12-17');
    setShippingMethod('');
    setStoreShippingMethod('');
    setAbnormalType('');
    setQtyVal('');
    setPresaleOnly(false);
    setStoreFilter('');
    setWarehouseFilter('');
    setCountryFilter('');
  };

  const handleSyncOrders = async () => {
    try {
      const res = await api.syncStoreOrders();
      notify(`Synced ${res.synced} new order (${res.order.store_order_no}) to Imported`);
      fetchOrders();
    } catch (e) {
      notify(e.message);
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newOrder,
        store_order_no: newOrder.store_order_no.trim() || `#${Math.floor(10600 + Math.random() * 900)}`,
        status
      };
      const res = await api.createOrder(payload);
      setShowCreateModal(false);
      notify(`Created order ${res.order.store_order_no}`);
      fetchOrders();
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleSelectAll = (checked) => {
    if (checked) setSelectedIds(orders.map((o) => o.id));
    else setSelectedIds([]);
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleExpandOne = (id) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkAction = async (action, extra = {}) => {
    if (!selectedIds.length) {
      notify('Please select at least one order first');
      return;
    }
    try {
      await api.bulkUpdateOrders({ ids: selectedIds, action, ...extra });
      notify(`Updated ${selectedIds.length} order(s)`);
      setSelectedIds([]);
      fetchOrders();
    } catch (e) {
      notify(e.message);
    }
  };

  const handleExportCsv = () => {
    const header = 'StoreOrderNo,CJOrderNo,Store,Status,Product,SKU,Qty,TotalCost,Warehouse,Country,ShippingMethod\n';
    const rows = orders.map((o) =>
      [o.store_order_no, o.cj_order_no, o.store_name, o.status, `"${o.product_title}"`, o.variant_sku, o.quantity, o.total_cost, o.warehouse, o.country, o.shipping_method].join(',')
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cj-orders-${status}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${orders.length} order(s) to CSV`);
  };

  const totalVariants = selectedIds.length;
  const totalPieces = orders
    .filter((o) => selectedIds.includes(o.id))
    .reduce((sum, o) => sum + (o.quantity || 1), 0);

  return (
    <MainLayout toastMessage={toast} selectedStore={selectedStore} onSelectStore={onSelectStore}>
      {/* DARK #3A3B42 TOP TABS + FILTERS */}
      <section className="cj-orders-dark-panel">
        <div className="cj-status-tabs" role="tablist" aria-label="Order statuses">
          {PRIMARY_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={status === t.key}
              className={`cj-status-tab ${status === t.key ? 'active' : ''}`}
              onClick={() => handleTabClick(t.key)}
            >
              <span>{t.label}</span>
              {t.hasHelp ? (
                <HelpCircle size={13} color="#d1d5db" />
              ) : (
                <span className="cj-count-pill">{(counts[t.key] ?? 0).toLocaleString()}</span>
              )}
            </button>
          ))}
        </div>

        {status === 'imported' && (
          <div className="cj-subtabs-row">
            <button
              type="button"
              className={`cj-subtab-pill ${subStatus === 'orders' ? 'active' : ''}`}
              onClick={() => setSubStatus('orders')}
            >
              Orders ({counts.imported ?? 0})
            </button>
            <button
              type="button"
              className={`cj-subtab-pill ${subStatus === 'invalid' ? 'active' : ''}`}
              onClick={() => setSubStatus('invalid')}
            >
              Invalid Orders (0) ?
            </button>
          </div>
        )}

        {showIossNotice && (
          <div className="cj-notice-bar">
            <span>
              ⓘ According to the new European VAT e-commerce rules, the recipient will be required to pay VAT upon declaration without IOSS ID, with ...
            </span>
            <span style={{ color: 'var(--cj-orange)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
              <span onClick={() => notify('IOSS Settings opened')}>IOSS Setting</span>
              {' | '}
              <span onClick={() => setShowIossNotice(false)}>No More Reminder</span>
            </span>
          </div>
        )}

        {/* Filter Row 1 */}
        <div className="cj-filter-grid" style={{ marginTop: showIossNotice ? 0 : 12 }}>
          <select
            className="cj-dark-control"
            value={orderNoType}
            onChange={(e) => setOrderNoType(e.target.value)}
          >
            <option value="store_order_no">Order No.</option>
            <option value="cj_order_no">CJ Order No.</option>
          </select>

          <input
            type="text"
            className="cj-dark-control"
            placeholder="Please enter order number"
            value={orderNo}
            onChange={(e) => setOrderNo(e.target.value)}
          />

          <select
            className="cj-dark-control"
            value={timeType}
            onChange={(e) => setTimeType(e.target.value)}
          >
            <option value="cj_time">CJ Time</option>
            <option value="your_order_time">Your Order Time</option>
          </select>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              type="date"
              className="cj-dark-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <span>→</span>
            <input
              type="date"
              className="cj-dark-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        {/* Filter Row 2 */}
        <div className="cj-filter-grid">
          <select
            className="cj-dark-control"
            value={shippingMethod}
            onChange={(e) => setShippingMethod(e.target.value)}
          >
            <option value="">Select a shipping method</option>
            <option value="CJPacket Ordinary">CJPacket Ordinary</option>
            <option value="CJPacket US">CJPacket US</option>
            <option value="USPS Priority">USPS Priority</option>
            <option value="CJPacket Middle East">CJPacket Middle East</option>
          </select>

          <select
            className="cj-dark-control"
            value={storeShippingMethod}
            onChange={(e) => setStoreShippingMethod(e.target.value)}
          >
            <option value="">Select Store Shipping Method</option>
            <option value="Standard Shipping">Standard Shipping</option>
            <option value="Express Shipping">Express Shipping</option>
            <option value="COD Express">COD Express</option>
          </select>

          <select
            className="cj-dark-control"
            value={abnormalType}
            onChange={(e) => setAbnormalType(e.target.value)}
          >
            <option value="">Select the type of abnormal order</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Address Invalid">Address Invalid</option>
          </select>

          <select className="cj-dark-control" defaultValue="">
            <option value="">Please select the COGS range for your order.</option>
            <option value="0-20">$0 - $20</option>
            <option value="20-50">$20 - $50</option>
          </select>
        </div>

        {/* Filter Row 3 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 6, width: 220 }}>
            <select
              className="cj-dark-control"
              style={{ width: 66 }}
              value={qtyOp}
              onChange={(e) => setQtyOp(e.target.value)}
            >
              <option value="gt">&gt;</option>
              <option value="lt">&lt;</option>
              <option value="eq">=</option>
            </select>
            <input
              type="number"
              className="cj-dark-control"
              placeholder="Item Qty (PCS)"
              value={qtyVal}
              onChange={(e) => setQtyVal(e.target.value)}
            />
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}>
            <button
              type="button"
              className={`cj-switch ${excludePackaging ? 'on' : ''}`}
              onClick={() => setExcludePackaging((v) => !v)}
              aria-label="Exclude Packaging"
            />
            <span>Exclude Packaging</span>
          </label>

          <select className="cj-dark-control" style={{ width: 190 }} defaultValue="">
            <option value="">Fulfillment Assignment</option>
            <option value="CJ Fulfillment">CJ Fulfillment</option>
          </select>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={presaleOnly}
              onChange={(e) => setPresaleOnly(e.target.checked)}
            />
            <span>Pre-sale Orders</span>
          </label>
        </div>

        {/* Search Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="cj-btn-orange" onClick={fetchOrders}>
            Search
          </button>
          <button type="button" className="cj-btn-dark-outline" onClick={handleClearFilters}>
            Clear
          </button>
          <button
            type="button"
            className="cj-btn-dark-outline"
            onClick={() => handleTabClick('all')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <Search size={13} />
            <span>Search All</span>
          </button>
        </div>
      </section>

      {/* WHITE ACTION TOOLBAR */}
      <section className="cj-orders-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', position: 'relative' }}>
          <button type="button" className="cj-btn-orange-outline" onClick={handleSyncOrders}>
            Sync Store Orders
          </button>
          <button type="button" className="cj-btn-orange-outline" onClick={() => setShowCreateModal(true)}>
            <Plus size={13} /> Create Orders
          </button>
          <button
            type="button"
            className="cj-btn-orange-outline"
            onClick={() => notify('Excel Import modal ready — use Create Orders or Sync Store Orders')}
          >
            Import Orders
          </button>
          <button
            type="button"
            className="cj-btn-orange-outline"
            disabled={!selectedIds.length}
            onClick={() => handleBulkAction('update_warehouse', { warehouse: 'US Warehouse' })}
          >
            Bulk Edit Warehouse
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="cj-btn-orange-outline"
              onClick={() => setShowMoreMenu((v) => !v)}
            >
              More <ChevronDown size={13} />
            </button>
            {showMoreMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 34,
                  left: 0,
                  width: 240,
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 6,
                  boxShadow: 'var(--shadow-popover)',
                  padding: '6px 0',
                  zIndex: 55
                }}
              >
                {MORE_MENU_ITEMS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '7px 14px',
                      background: 'none',
                      border: 'none',
                      fontSize: 12.5,
                      cursor: 'pointer',
                      color: '#1f2329'
                    }}
                    onClick={() => {
                      setShowMoreMenu(false);
                      if (item === 'Export') handleExportCsv();
                      else if (item === 'Bulk Delete') handleBulkAction('delete');
                      else notify(`${item} executed`);
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              height: 32,
              border: '1px solid #d1d5db',
              borderRadius: 4,
              padding: '0 10px',
              fontSize: 12,
              background: '#fff'
            }}
          >
            <option value="latest">Your Order Time: Latest to Earliest</option>
            <option value="earliest">Your Order Time: Earliest to Latest</option>
          </select>
          <button
            type="button"
            className="cj-btn-orange-outline"
            onClick={handleExportCsv}
            title="Export CSV"
          >
            <Download size={14} />
          </button>
        </div>
      </section>

      {/* ORDERS TABLE */}
      <section className="cj-orders-table-wrap">
        <table className="cj-orders-table">
          <thead>
            <tr>
              <th style={{ width: 34 }}>
                <input
                  type="checkbox"
                  checked={orders.length > 0 && selectedIds.length === orders.length}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                  aria-label="Select all orders"
                />
              </th>
              <th style={{ width: 34 }}>-</th>
              <th>Your Order No.<br />CJ Order No.</th>
              <th>
                <select
                  className="cj-th-pill"
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                >
                  <option value="">All Stores</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </th>
              <th>Your Order Time<br />CJ Time</th>
              <th>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span>Cost</span>
                  <button
                    type="button"
                    className={`cj-switch ${showCost ? 'on' : ''}`}
                    onClick={() => setShowCost((v) => !v)}
                    aria-label="Toggle Cost"
                  />
                </div>
              </th>
              <th>
                <select
                  className="cj-th-pill"
                  value={warehouseFilter}
                  onChange={(e) => setWarehouseFilter(e.target.value)}
                >
                  <option value="">All Warehouses</option>
                  <option value="US Warehouse">US Warehouse</option>
                  <option value="China Warehouse">China Warehouse</option>
                </select>
              </th>
              <th>
                <select
                  className="cj-th-pill"
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                >
                  <option value="">All Countries/Regions</option>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </th>
              <th>
                <select
                  className="cj-th-pill"
                  value={shippingMethod}
                  onChange={(e) => setShippingMethod(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="CJPacket Ordinary">CJPacket Ordinary</option>
                  <option value="CJPacket US">CJPacket US</option>
                  <option value="USPS Priority">USPS Priority</option>
                  <option value="USPS Ground">USPS Ground</option>
                </select>
              </th>
              <th>Remark</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={11} style={{ textAlign: 'center', padding: 48, color: '#646a73' }}>
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ padding: '36px 24px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <img src="/images/empty-orders.svg" alt="No data found" style={{ width: 190, height: 150, marginBottom: 8 }} />
                    <div style={{ color: '#646a73', fontSize: 13, marginBottom: 14 }}>No data found.</div>
                    <div style={{ textAlign: 'left', maxWidth: 680, width: '100%', fontSize: 12.5, color: '#1f2329' }}>
                      <p style={{ marginBottom: 6 }}>
                        1. Please change the filter. For unpaid orders that have been created for more than 3 months, please search via order numbers, or by clicking &quot;<span style={{ color: 'var(--cj-orange)', cursor: 'pointer' }} onClick={handleExportCsv}>Export</span>&quot; to export.
                      </p>
                      <p style={{ marginBottom: 12 }}>2. Three ways of importing orders:</p>
                      <div style={{ background: '#f8f9fb', borderRadius: 6, padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>• Sync orders from your authorized stores.</span>
                          <button type="button" onClick={handleSyncOrders} style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', cursor: 'pointer', fontWeight: 500 }}>
                            Sync Store Orders
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>• Search products and create orders manually.</span>
                          <button type="button" onClick={() => setShowCreateModal(true)} style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', cursor: 'pointer', fontWeight: 500 }}>
                            Create Manual Orders
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>• Import orders via Excel.</span>
                          <button type="button" onClick={() => notify('Excel template downloaded')} style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', cursor: 'pointer', fontWeight: 500 }}>
                            Excel Orders
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const isSelected = selectedIds.includes(o.id);
                const isExpanded = expandedIds.includes(o.id);
                return (
                  <React.Fragment key={o.id}>
                    <tr>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(o.id)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleExpandOne(o.id)}
                          style={{
                            width: 20,
                            height: 20,
                            border: '1px solid #d1d5db',
                            background: '#fff',
                            borderRadius: 3,
                            cursor: 'pointer'
                          }}
                        >
                          {isExpanded ? '−' : '+'}
                        </button>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#1f2329' }}>{o.store_order_no}</div>
                        <div style={{ color: '#646a73', fontSize: 11.5 }}>{o.cj_order_no}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                          <img src={o.product_image || '/images/prod-grip.png'} alt="" style={{ width: 28, height: 28, borderRadius: 4, objectFit: 'cover', border: '1px solid #e5e7eb' }} />
                          <span style={{ fontSize: 11, color: '#4b5563', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.product_title}</span>
                        </div>
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: 4,
                            padding: '1px 6px',
                            borderRadius: 4,
                            background: '#fff3e6',
                            color: '#c2410c',
                            fontSize: 10.5,
                            textTransform: 'capitalize'
                          }}
                        >
                          {o.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{o.store_name}</td>
                      <td>
                        <div>{o.your_order_time}</div>
                        <div style={{ color: '#8f959e', fontSize: 11 }}>{o.cj_time}</div>
                      </td>
                      <td>
                        {showCost ? (
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--cj-orange)' }}>
                              ${Number(o.total_cost).toFixed(2)}
                            </div>
                            <div style={{ fontSize: 11, color: '#8f959e' }}>
                              Prod: ${Number(o.product_cost).toFixed(2)} | Ship: ${Number(o.shipping_cost).toFixed(2)}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: '#8f959e' }}>Hidden</span>
                        )}
                      </td>
                      <td>{o.warehouse}</td>
                      <td>
                        <div>{o.country}</div>
                        <div style={{ fontSize: 11, color: '#8f959e' }}>{o.customer_name}</div>
                      </td>
                      <td>
                        <div>{o.shipping_method}</div>
                        {o.tracking_number && (
                          <div style={{ fontSize: 11, color: '#2563eb' }}>{o.tracking_number}</div>
                        )}
                      </td>
                      <td>
                        <input
                          type="text"
                          defaultValue={o.remark}
                          placeholder="Add remark..."
                          onBlur={(e) => {
                            if (e.target.value !== o.remark) {
                              api.updateOrderRemark(o.id, e.target.value).then(() => notify('Remark saved'));
                            }
                          }}
                          style={{
                            width: 110,
                            border: '1px solid #e5e7eb',
                            borderRadius: 4,
                            padding: '3px 6px',
                            fontSize: 11.5
                          }}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {o.status === 'imported' && (
                            <button
                              type="button"
                              className="cj-btn-orange"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              onClick={() => api.bulkUpdateOrders({ ids: [o.id], action: 'move_to_picking' }).then(fetchOrders)}
                            >
                              Pick
                            </button>
                          )}
                          {o.status === 'awaiting_payment' && (
                            <button
                              type="button"
                              className="cj-btn-orange"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              onClick={() => api.bulkUpdateOrders({ ids: [o.id], action: 'pay' }).then(() => { notify('Payment simulated'); fetchOrders(); })}
                            >
                              Pay Now
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => api.deleteOrder(o.id).then(() => { notify('Moved to Trash'); fetchOrders(); })}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11 }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={11} style={{ background: '#f8fafc', padding: '12px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <img src={o.product_image || '/images/prod-charger.svg'} alt={o.product_title} style={{ width: 52, height: 52, borderRadius: 6 }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600 }}>{o.product_title}</div>
                              <div style={{ fontSize: 11.5, color: '#646a73' }}>
                                SKU: {o.variant_sku} • Qty: {o.quantity} • Ship To: {o.customer_address}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      {/* STICKY BOTTOM FOOTER */}
      <footer className="cj-orders-sticky-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={orders.length > 0 && selectedIds.length === orders.length}
              onChange={(e) => toggleSelectAll(e.target.checked)}
            />
            <span>Page</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={orders.length > 0 && selectedIds.length === orders.length}
              onChange={(e) => toggleSelectAll(e.target.checked)}
            />
            <span>All Orders</span>
          </label>
          <span>
            Selected: <b style={{ color: 'var(--cj-orange)' }}>{selectedIds.length}</b>
          </span>
          <span>
            Total: <b style={{ color: 'var(--cj-orange)' }}>{totalVariants}</b> Variant{' '}
            <b style={{ color: 'var(--cj-orange)' }}>{totalPieces}</b> Piece
          </span>
        </div>

        <button
          type="button"
          className="cj-btn-orange"
          onClick={() => handleBulkAction('move_to_picking')}
        >
          Add to Orders Picking
        </button>
      </footer>

      {/* CREATE ORDER MODAL */}
      {showCreateModal && (
        <div className="cj-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="cj-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Create Manual Order</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  placeholder="Store Order No (e.g. #10599)"
                  value={newOrder.store_order_no}
                  onChange={(e) => setNewOrder({ ...newOrder, store_order_no: e.target.value })}
                  style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
                />
                <select
                  value={newOrder.store_name}
                  onChange={(e) => setNewOrder({ ...newOrder, store_name: e.target.value })}
                  style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <input
                required
                placeholder="Product Title"
                value={newOrder.product_title}
                onChange={(e) => setNewOrder({ ...newOrder, product_title: e.target.value })}
                style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <input
                  type="number"
                  min={1}
                  placeholder="Qty"
                  value={newOrder.quantity}
                  onChange={(e) => setNewOrder({ ...newOrder, quantity: Number(e.target.value) })}
                  style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Product Cost ($)"
                  value={newOrder.product_cost}
                  onChange={(e) => setNewOrder({ ...newOrder, product_cost: Number(e.target.value) })}
                  style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
                />
                <select
                  value={newOrder.warehouse}
                  onChange={(e) => setNewOrder({ ...newOrder, warehouse: e.target.value })}
                  style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
                >
                  <option value="US Warehouse">US Warehouse</option>
                  <option value="China Warehouse">China Warehouse</option>
                </select>
              </div>
              <input
                placeholder="Customer Name"
                value={newOrder.customer_name}
                onChange={(e) => setNewOrder({ ...newOrder, customer_name: e.target.value })}
                style={{ padding: 8, border: '1px solid #d1d5db', borderRadius: 6 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="cj-btn-orange-outline" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="cj-btn-orange">Save Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
