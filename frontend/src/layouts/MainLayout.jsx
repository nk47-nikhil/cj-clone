import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Globe2,
  Bell,
  HelpCircle,
  Camera,
  Volume2,
  CalendarCheck2,
  Clapperboard,
  ChevronDown,
  MessageSquareText,
  Warehouse,
  Zap
} from 'lucide-react';
import {
  CjHomeIcon,
  CjSourceIcon,
  CjCommunityIcon,
  CjProductsIcon,
  CjCartIcon,
  CjOrdersIcon,
  CjServiceIcon,
  CjAuthIcon,
  CjMyCjIcon
} from '../components/SidebarIcons';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', path: '/home', icon: CjHomeIcon, submenu: [] },
  {
    key: 'source',
    label: 'Source',
    path: '/home',
    icon: CjSourceIcon,
    submenu: [
      { label: 'Products', path: '/home' },
      { label: 'Factories', path: '/home' },
      { label: 'Brands', path: '/home' },
      { label: 'Sourcing', path: '/home' },
      { label: 'Stores', path: '/home' }
    ]
  },
  {
    key: 'community',
    label: 'Community',
    path: '/home',
    icon: CjCommunityIcon,
    submenu: [
      { label: 'Agents', path: '/home' },
      { label: 'Mentors', path: '/home' },
      { label: 'Elites', path: '/home' }
    ]
  },
  {
    key: 'my-products',
    label: 'My Products',
    path: '/home',
    icon: CjProductsIcon,
    submenu: [
      { label: 'Favorite Products', path: '/home' },
      { label: 'Store Products', path: '/home' },
      { label: 'My Inventory', path: '/home' },
      { label: 'Packaging', path: '/home' },
      { label: 'Customization', path: '/home' }
    ]
  },
  { key: 'cart', label: 'Cart', path: '/orders?status=awaiting_payment', icon: CjCartIcon, submenu: [] },
  {
    key: 'orders',
    label: 'Orders',
    path: '/orders',
    icon: CjOrdersIcon,
    submenu: [
      { label: 'Store Orders', path: '/orders?status=imported' },
      { label: 'Sample Orders', path: '/orders?status=all' },
      { label: 'Wholesale Orders', path: '/orders?status=all' },
      { label: 'Inventory Orders', path: '/orders?status=all' },
      { label: 'Order Fulfillment', path: '/orders?status=processing' },
      { label: 'Undelivered Orders', path: '/orders?status=abnormal' },
      { label: 'Disputes', path: '/orders?status=closed' }
    ]
  },
  {
    key: 'service',
    label: 'Service',
    path: '/home',
    icon: CjServiceIcon,
    submenu: [
      { label: 'Subscribe Service', path: '/home' },
      { label: '3PL Fulfillment', path: '/home' }
    ]
  },
  {
    key: 'authorization',
    label: 'Authorization',
    path: '/orders',
    icon: CjAuthIcon,
    submenu: [{ label: 'Install App (Shopify)', path: '/orders' }]
  },
  {
    key: 'my-cj',
    label: 'My CJ',
    path: '/home',
    icon: CjMyCjIcon,
    submenu: [
      { label: 'Settings', path: '/home' },
      { label: 'Wallet', path: '/home' },
      { label: 'Ticket', path: '/home' },
      { label: 'CJ Prime', path: '/home' },
      { label: 'Shipping Calculation', path: '/home' },
      { label: 'Recent Activity', path: '/home' }
    ]
  }
];

export default function MainLayout({
  children,
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  onWarehouseFilter,
  notifications = [],
  unreadCount = 61,
  toastMessage,
  selectedStore = '',
  onSelectStore
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const isOrdersPage = location.pathname.startsWith('/orders');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);
  const [lang, setLang] = useState(isOrdersPage ? 'English' : 'English-USD');

  const storeOptions = [
    { code: 'ALL', name: '', label: 'All Stores', orders: '11,446' },
    { code: 'S1', name: 'Veloce Goods', label: 'Veloce Goods (S1)', orders: '2,392' },
    { code: 'S2', name: 'UrbanNest USA', label: 'UrbanNest USA (S2)', orders: '3,596' },
    { code: 'S3', name: 'PeakStyle Co', label: 'PeakStyle Co (S3)', orders: '5,458' }
  ];

  return (
    <div className="cj-layout">
      {/* Full-Width Top Header */}
      <header className="cj-header">
        <button
          type="button"
          className="cj-logo-btn"
          title="CJdropshipping Home"
          onClick={() => navigate('/home')}
          style={{ background: 'transparent', padding: 0, overflow: 'hidden', boxShadow: 'none' }}
        >
          <img src="/images/cj-logo.png" alt="CJdropshipping" style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 8 }} />
        </button>

        {!isOrdersPage ? (
            <div className="cj-header-left">
              <div className="cj-split-pills-wrap">
                <div className="cj-split-pills">
                  <button
                    type="button"
                    className="cj-pill-global"
                    onClick={() => onWarehouseFilter?.('China Warehouse')}
                  >
                    <svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 12L14 4.5L24 12" />
                      <path d="M6.5 10.5V22.5H12.5" />
                      <rect x="9" y="17.5" width="2.2" height="2.2" fill="currentColor" stroke="none" />
                      <rect x="9" y="20.5" width="2.2" height="2.2" fill="currentColor" stroke="none" />
                      <rect x="12" y="20.5" width="2.2" height="2.2" fill="currentColor" stroke="none" />
                      <circle cx="19.5" cy="18.5" r="4.8" />
                      <path d="M16.5 16.5c1.2.6 1.5 2 0.8 3.4M22 16c-1 .8-1.2 2.4-.2 3.8" strokeWidth="1.4" />
                    </svg>
                    <span>Global<br />Products</span>
                  </button>
                  <button
                    type="button"
                    className="cj-pill-ready"
                    onClick={() => onWarehouseFilter?.('US Warehouse')}
                  >
                    <svg width="20" height="22" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="13 2 4 14 11 14 10 24 20 11 13 11 13 2" />
                    </svg>
                    <span>Ready<br />to Ship</span>
                  </button>
                </div>
              </div>
              <form
                className="cj-search-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit?.();
                }}
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder="Search winning products by keyword, SKU, 1688/Taobao/Aliexpress URL"
                  aria-label="Search products"
                />
                <button type="button" className="cj-search-cam" title="Visual Search">
                  <Camera size={19} />
                </button>
                <button type="submit" className="cj-search-btn" aria-label="Search">
                  <Search size={19} />
                </button>
                <button
                  type="button"
                  className="cj-search-ai-btn"
                  title="AI Product Search"
                  onClick={() => setShowAiChat(true)}
                >
                  AI+
                </button>
              </form>
            </div>
          ) : (
            <div className="cj-header-left">
              <div className="cj-ticker">
                <Volume2 size={16} style={{ flexShrink: 0 }} />
                <span>
                  Christmas Rush Is Here! Stock Up Locally, Ship Faster &amp; Maximize Your Holiday Sales with CJ Global Warehouses...
                </span>
              </div>
            </div>
          )}

          <div className="cj-header-right">
            {isOrdersPage && (
              <>
                <button type="button" className="cj-icon-btn" title="Tutorials">
                  <Clapperboard size={18} />
                </button>
                <button type="button" className="cj-icon-btn" title="To-do List">
                  <CalendarCheck2 size={18} />
                </button>
              </>
            )}

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="cj-icon-btn"
                title="Notifications"
                onClick={() => setShowNotifs((v) => !v)}
              >
                <Bell size={20} />
                <span className="cj-badge-red">{unreadCount}</span>
              </button>
              {showNotifs && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 34,
                    width: 310,
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 10,
                    boxShadow: 'var(--shadow-popover)',
                    padding: 12,
                    zIndex: 70
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>Notifications ({unreadCount})</div>
                  {notifications.slice(0, 3).map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: '8px 0',
                        borderTop: '1px solid #f2f3f5',
                        fontSize: 12
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{n.title}</div>
                      <div style={{ color: '#646a73', marginTop: 2 }}>{n.message}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className="cj-icon-btn" title="Help Center">
              <HelpCircle size={20} />
              <ChevronDown size={14} />
            </button>

            <button
              type="button"
              className="cj-icon-btn"
              onClick={() => setLang((l) => (l === 'English-USD' ? 'English' : 'English-USD'))}
            >
              <Globe2 size={19} />
              <span style={{ fontSize: 13.5 }}>{lang}</span>
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="cj-avatar-pill"
                onClick={() => setShowProfileMenu((v) => !v)}
                title="Switch Store / Profile"
              >
                <span className="cj-avatar-circle">N</span>
                {selectedStore && (
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1f2329' }}>
                    {selectedStore}
                  </span>
                )}
                <ChevronDown size={13} color="#646a73" />
              </button>

              {showProfileMenu && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 40,
                    width: 265,
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 10,
                    boxShadow: 'var(--shadow-popover)',
                    padding: 10,
                    zIndex: 80
                  }}
                >
                  <div style={{ padding: '4px 8px 8px', borderBottom: '1px solid #f2f3f5', marginBottom: 6 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>nishant</div>
                    <div style={{ fontSize: 11.5, color: '#8f959e' }}>ID: CJ5247062 · Switch Store</div>
                  </div>

                  {storeOptions.map((st) => {
                    const active = selectedStore === st.name;
                    return (
                      <button
                        key={st.code}
                        type="button"
                        onClick={() => {
                          onSelectStore?.(st.name);
                          setShowProfileMenu(false);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 10px',
                          borderRadius: 7,
                          border: 'none',
                          cursor: 'pointer',
                          background: active ? '#fff3e6' : 'transparent',
                          color: active ? '#ff7700' : '#1f2329',
                          fontWeight: active ? 700 : 500,
                          fontSize: 12.5,
                          textAlign: 'left'
                        }}
                      >
                        <span>{st.label}</span>
                        <span style={{ fontSize: 11, color: active ? '#ff7700' : '#8f959e' }}>
                          {st.orders}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

      {/* Left 65px Icon Sidebar (below full-width header) */}
      <aside className="cj-sidebar" aria-label="Main navigation">
        <nav className="cj-nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              (item.key === 'home' && !isOrdersPage) ||
              (item.key === 'orders' && isOrdersPage);

            return (
              <div key={item.key} className="cj-nav-item-wrap">
                <button
                  type="button"
                  className={`cj-nav-item ${active ? 'active' : ''}`}
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => navigate(item.path)}
                >
                  <Icon size={26} strokeWidth={1.7} />
                </button>
                {item.submenu.length > 0 && (
                  <div className="cj-nav-submenu">
                    <div className="cj-nav-submenu-title">{item.label}</div>
                    {item.submenu.map((sub) => (
                      <button
                        key={sub.label}
                        type="button"
                        className="cj-nav-sublink"
                        onClick={() => navigate(sub.path)}
                      >
                        <span>{sub.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="cj-main-wrap">
        <main style={{ flex: 1 }}>{children}</main>
      </div>

      {/* Floating AI Assistant */}
      <button
        type="button"
        className="cj-ai-fab"
        title="CJ AI Assistant"
        onClick={() => setShowAiChat((v) => !v)}
      >
        <MessageSquareText size={20} />
      </button>

      {showAiChat && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 120,
            width: 320,
            background: '#fff',
            borderRadius: 12,
            border: '1px solid #e5e7eb',
            boxShadow: 'var(--shadow-popover)',
            zIndex: 80,
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              background: 'var(--cj-orange-grad)',
              color: '#fff',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700
            }}
          >
            <span>CJ AI Sourcing Assistant</span>
            <button
              type="button"
              onClick={() => setShowAiChat(false)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
          <div style={{ padding: 14, fontSize: 12.5, color: '#4b5563' }}>
            Hi <b>nishant</b>! Ask me to find winning products, check US warehouse stock, or inspect your Store Orders status.
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#1f2329',
            color: '#fff',
            padding: '8px 18px',
            borderRadius: 8,
            fontSize: 12.5,
            zIndex: 120,
            boxShadow: 'var(--shadow-popover)'
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
