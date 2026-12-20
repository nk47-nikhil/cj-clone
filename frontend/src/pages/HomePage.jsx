import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  AlertCircle,
  ClipboardCheck,
  Receipt,
  Store,
  CheckSquare,
  ChevronRight,
  RefreshCw,
  Heart,
  Eye,
  Ticket
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { PaymentBadges, SocialIcons, AppStoreBadges } from '../components/FooterBrandIcons';
import { api } from '../services/api';

const STRATEGY_CARDS = {
  strategy: [
    {
      img: '/images/strategy-guide.png',
      tag: "CJDROPSHIPPING Beginner's Guide",
      title: 'What is CJdropshipping? Complete Guide for Beginners',
      duration: '08:15'
    },
    {
      img: '/images/strategy-llc.png',
      tag: 'How to Start Your LLC in 7 Steps',
      title: 'How to Start Your LLC in 7 Steps to Set Up A Business',
      duration: '06:40'
    },
    {
      img: '/images/prod-charger.svg',
      tag: 'Q4 Winning Product Research',
      title: 'How to Scale US Warehouse Products with 3-Day Delivery',
      duration: '05:22'
    }
  ],
  videos: [
    {
      img: '/images/strategy-guide.png',
      tag: 'Video Tutorial • 06:42',
      title: 'How to Connect Your Shopify Store & Auto-Sync Orders',
      duration: '06:42'
    },
    {
      img: '/images/strategy-llc.png',
      tag: 'Video Tutorial • 04:18',
      title: 'Using CJPacket Ordinary & US Domestic Warehouses',
      duration: '04:18'
    },
    {
      img: '/images/prod-espresso.svg',
      tag: 'Video Tutorial • 05:10',
      title: 'Bulk Order Picking & Express Fulfillment Walkthrough',
      duration: '05:10'
    }
  ],
  services: [
    {
      img: '/images/prod-printer.svg',
      tag: 'CJ 3PL Fulfillment',
      title: 'Private Inventory Storage in US, EU & UK Warehouses',
      duration: '03:50'
    },
    {
      img: '/images/prod-diffuser.svg',
      tag: 'Custom Packaging',
      title: 'Branded Inserts, Poly Mailers & Private Label POD',
      duration: '04:30'
    },
    {
      img: '/images/prod-pet.svg',
      tag: 'Quality Inspection',
      title: 'Pre-Dispatch Photo/Video QC & Sourcing Verification',
      duration: '03:15'
    }
  ]
};

export default function HomePage({ selectedStore = '', onSelectStore }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [analysisTab, setAnalysisTab] = useState('analysis');
  const [strategyTab, setStrategyTab] = useState('strategy');
  const [agentIdx, setAgentIdx] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    api.getHome(selectedStore).then((res) => {
      setData(res);
      setProducts(res.products || []);
    }).catch((err) => showToast(err.message));
  }, [selectedStore]);

  const handleSearch = async () => {
    try {
      const res = await api.searchProducts(searchQuery);
      setProducts(res.products || []);
    } catch (e) {
      showToast(e.message);
    }
  };

  const handleWarehouseFilter = async (wh) => {
    try {
      const res = await api.searchProducts(searchQuery, wh);
      setProducts(res.products || []);
      showToast(`Filtered products: ${wh}`);
    } catch (e) {
      showToast(e.message);
    }
  };

  const handleConnectAgent = async (agent) => {
    try {
      const res = await api.connectAgent(agent.id);
      showToast(res.message);
    } catch (e) {
      showToast(e.message);
    }
  };

  const profile = data?.profile || {
    username: 'nishant',
    cj_id: 'CJ5247062',
    level: 'LV1',
    wallet_balance: 0,
    points: 0,
    cj_skills: 5,
    ai_credits: 0,
    avatar_letter: 'N'
  };
  const checklist = data?.checklist || {};
  const oa = data?.orderAnalysis || {
    dateLabel: 'Dec. 17, 2026',
    saleAmount: 0,
    dailyOrders: 0,
    dailyTotalAmount: 0,
    dailyAverageAmount: 0,
    monthCogs: null
  };
  const agents = data?.agents || [];
  const currentAgent = agents[agentIdx] || null;
  const hotAds = data?.hotAds || [];

  const checklistItems = [
    { label: 'Ticket', val: checklist.ticket_count ?? 0, icon: FileText, bg: '#fff3e6', color: '#ff7700', to: '/orders' },
    { label: 'Disputes', val: checklist.disputes_count ?? 0, icon: AlertCircle, bg: '#fef2f2', color: '#ef4444', to: '/orders?status=closed' },
    { label: 'Undelivered Orders', val: checklist.undelivered_count ?? 0, icon: ClipboardCheck, bg: '#eff6ff', color: '#3b82f6', to: '/orders?status=abnormal' },
    { label: 'Bills', val: checklist.bills_count ?? 0, icon: Receipt, bg: '#ecfdf5', color: '#10b981', to: '/orders?status=awaiting_payment' },
    { label: 'Store Purchases', val: checklist.store_purchases_count ?? 0, icon: Store, bg: '#fff7ed', color: '#f97316', to: '/orders?status=all' },
    { label: 'To-do List', val: checklist.todo_count ?? 0, icon: CheckSquare, bg: '#f5f3ff', color: '#8b5cf6', to: '/orders?status=orders_picking' }
  ];

  return (
    <MainLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={handleSearch}
      onWarehouseFilter={handleWarehouseFilter}
      notifications={data?.notifications || []}
      unreadCount={data?.unreadNotificationCount ?? 61}
      toastMessage={toast}
      selectedStore={selectedStore}
      onSelectStore={onSelectStore}
    >
      <div className="cj-home-wrap">
        <div className="cj-home-grid">
          {/* LEFT COLUMN */}
          <div className="cj-col">
            {/* Check List Card */}
            <section className="cj-card">
              <h2 className="cj-card-title">Check List</h2>
              <div className="cj-checklist-grid">
                {checklistItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="cj-check-item"
                      onClick={() => navigate(item.to)}
                    >
                      <div className="cj-check-icon" style={{ background: item.bg, color: item.color }}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="cj-check-label">{item.label}</div>
                        <div className="cj-check-val">{item.val}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Order Analysis / Delivery Statistics */}
            <section className="cj-card">
              <div className="cj-tabs">
                <button
                  type="button"
                  className={`cj-tab-btn ${analysisTab === 'analysis' ? 'active' : ''}`}
                  onClick={() => setAnalysisTab('analysis')}
                >
                  Order Analysis
                </button>
                <button
                  type="button"
                  className={`cj-tab-btn ${analysisTab === 'delivery' ? 'active' : ''}`}
                  onClick={() => setAnalysisTab('delivery')}
                >
                  Delivery Statistics
                </button>
              </div>

              <div style={{ fontSize: 12, color: 'var(--cj-text-muted)', marginBottom: 10 }}>
                {oa.dateLabel}
              </div>

              {analysisTab === 'analysis' ? (
                <div className="cj-analysis-grid">
                  <div className="cj-sale-box">
                    <div>
                      <div style={{ fontSize: 12.5, color: 'var(--cj-text-secondary)' }}>Sale Amount</div>
                      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                        ${Number(oa.saleAmount).toFixed(2)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 6, height: 54 }}>
                      {[16, 26, 36, 46].map((h, i) => (
                        <div
                          key={i}
                          style={{
                            width: 10,
                            height: h,
                            borderRadius: '3px 3px 0 0',
                            background: 'rgba(255, 119, 0, 0.18)'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="cj-kpi-grid">
                    <div className="cj-kpi-box">
                      <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>Daily Orders</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>{oa.dailyOrders}</div>
                      <span className="cj-kpi-line" style={{ background: '#ff7700' }} />
                    </div>
                    <div className="cj-kpi-box">
                      <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>Daily Total Amount</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>${Number(oa.dailyTotalAmount).toFixed(2)}</div>
                      <span className="cj-kpi-line" style={{ background: '#8b5cf6' }} />
                    </div>
                    <div className="cj-kpi-box">
                      <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>Daily Average Amount</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>${Number(oa.dailyAverageAmount).toFixed(2)}</div>
                      <span className="cj-kpi-line" style={{ background: '#3b82f6' }} />
                    </div>
                    <div className="cj-kpi-box">
                      <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>COGS of This Month</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>
                        {oa.monthCogs !== null ? `$${Number(oa.monthCogs).toFixed(2)}` : 'N/A'}
                      </div>
                      <span className="cj-kpi-line" style={{ background: '#10b981' }} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="cj-kpi-grid">
                  <div className="cj-kpi-box">
                    <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>In Transit</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>1</div>
                    <span className="cj-kpi-line" style={{ background: '#3b82f6' }} />
                  </div>
                  <div className="cj-kpi-box">
                    <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>Delivered (30D)</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>2</div>
                    <span className="cj-kpi-line" style={{ background: '#10b981' }} />
                  </div>
                  <div className="cj-kpi-box">
                    <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>Avg Delivery Time</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>6.2 Days</div>
                    <span className="cj-kpi-line" style={{ background: '#ff7700' }} />
                  </div>
                  <div className="cj-kpi-box">
                    <div style={{ fontSize: 12, color: 'var(--cj-text-secondary)' }}>On-Time Rate</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>98.4%</div>
                    <span className="cj-kpi-line" style={{ background: '#8b5cf6' }} />
                  </div>
                </div>
              )}
            </section>

            {/* Operation Strategy / Videos / Our Services */}
            <section className="cj-card">
              <div className="cj-tabs">
                <button
                  type="button"
                  className={`cj-tab-btn ${strategyTab === 'strategy' ? 'active' : ''}`}
                  onClick={() => setStrategyTab('strategy')}
                >
                  Operation Strategy
                </button>
                <button
                  type="button"
                  className={`cj-tab-btn ${strategyTab === 'videos' ? 'active' : ''}`}
                  onClick={() => setStrategyTab('videos')}
                >
                  Videos
                </button>
                <button
                  type="button"
                  className={`cj-tab-btn ${strategyTab === 'services' ? 'active' : ''}`}
                  onClick={() => setStrategyTab('services')}
                >
                  Our Services
                </button>
              </div>

              <div className="cj-strategy-grid">
                {STRATEGY_CARDS[strategyTab].map((c, idx) => (
                  <div
                    key={idx}
                    className="cj-strategy-card"
                    onClick={() => setActiveVideo(c)}
                  >
                    <div
                      className="cj-strategy-thumb"
                      style={{ padding: 0, position: 'relative', overflow: 'hidden', background: '#1e293b' }}
                    >
                      <img
                        src={c.img}
                        alt={c.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.55) 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <span
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            background: 'rgba(255, 119, 0, 0.92)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            paddingLeft: 2,
                            boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
                          }}
                        >
                          ▶
                        </span>
                      </div>
                      <span
                        style={{
                          position: 'absolute',
                          right: 8,
                          bottom: 8,
                          background: 'rgba(0,0,0,0.7)',
                          color: '#fff',
                          fontSize: 11,
                          padding: '2px 6px',
                          borderRadius: 4
                        }}
                      >
                        {c.duration}
                      </span>
                    </div>
                    <div className="cj-strategy-title">{c.title}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Dropshipping Knowledge:</span>
                  {['Getting Started', 'Product Sourcing', 'Store Integration', 'Fulfillment'].map((pill) => (
                    <span
                      key={pill}
                      style={{
                        padding: '3px 10px',
                        borderRadius: 999,
                        background: '#f3f4f6',
                        fontSize: 11.5,
                        color: '#4b5563',
                        cursor: 'pointer'
                      }}
                      onClick={() => showToast(`Knowledge Topic: ${pill}`)}
                    >
                      {pill}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => navigate('/orders')}
                >
                  View More &gt;
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="cj-col">
            {/* Profile & Wallet Card */}
            <section className="cj-card">
              <div className="cj-profile-top">
                <div className="cj-profile-avatar">{profile.avatar_letter}</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{profile.username}</div>
                  <div style={{ fontSize: 12, color: 'var(--cj-text-muted)' }}>ID: {profile.cj_id}</div>
                </div>
              </div>

              <div className="cj-lv-track">
                {['LV1', 'LV2', 'LV3', 'LV4', 'LV5', 'VIP'].map((lv) => (
                  <span key={lv} className={lv === profile.level ? 'active' : ''}>
                    {lv}{lv === profile.level ? ' >' : ''}
                  </span>
                ))}
              </div>

              <div className="cj-wallet-row">
                <div>
                  <div className="cj-wallet-label">Wallet &gt;</div>
                  <div className="cj-wallet-val">${Number(profile.wallet_balance).toFixed(2)}</div>
                </div>
                <div>
                  <div className="cj-wallet-label">Points &gt;</div>
                  <div className="cj-wallet-val">{profile.points}</div>
                </div>
                <div>
                  <div className="cj-wallet-label">CJ Skills &gt;</div>
                  <div className="cj-wallet-val">{profile.cj_skills}</div>
                </div>
                <div>
                  <div className="cj-wallet-label">AI Credits &gt;</div>
                  <div className="cj-wallet-val">{profile.ai_credits}</div>
                </div>
              </div>

              <button
                type="button"
                className="cj-coupons-btn"
                onClick={() => showToast('No active coupons available')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ticket size={16} color="#ff7700" />
                  <span>Coupons and Cards</span>
                </span>
                <ChevronRight size={15} color="#8f959e" />
              </button>
            </section>

            {/* Agent Selection Card */}
            {currentAgent && (
              <section className="cj-agent-card">
                <div className="cj-agent-tab">Agent Selection</div>
                <div className="cj-agent-inner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <img
                      src={currentAgent.avatar_url}
                      alt={currentAgent.name}
                      style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{currentAgent.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--cj-text-muted)' }}>{currentAgent.title}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {agents.map((ag, i) => (
                        <button
                          key={ag.id}
                          type="button"
                          onClick={() => setAgentIdx(i)}
                          aria-label={`Select agent ${ag.name}`}
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            border: 'none',
                            cursor: 'pointer',
                            background: i === agentIdx ? '#2563eb' : '#cbd5e1'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <p style={{ fontSize: 12, color: '#4b5563', marginBottom: 10 }}>
                    {currentAgent.bio}
                  </p>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {(currentAgent.tags || []).slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        style={{
                          padding: '2px 8px',
                          borderRadius: 4,
                          background: '#fff3e6',
                          color: '#c2410c',
                          fontSize: 11
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                    {currentAgent.tags?.length > 2 && (
                      <span style={{ padding: '2px 8px', borderRadius: 4, background: '#f3f4f6', fontSize: 11 }}>
                        +{currentAgent.tags.length - 2}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>
                    ${Number(currentAgent.price).toFixed(2)}
                  </div>

                  <div style={{ fontSize: 11.5, color: 'var(--cj-text-muted)', textAlign: 'center', borderTop: '1px solid #f2f3f5', paddingTop: 10 }}>
                    You haven&apos;t been connected with a dedicated agent yet.{' '}
                    <button
                      type="button"
                      onClick={() => handleConnectAgent(currentAgent)}
                      style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Find an Agent Now
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Today's Recommended Hot Ads */}
            <section className="cj-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>Today&apos;s Recommended Hot Ads</h3>
                <button
                  type="button"
                  onClick={() => showToast('Refreshed hot ads feed')}
                  style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: 6, padding: 4, cursor: 'pointer', color: '#646a73' }}
                  title="Refresh"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {hotAds.map((ad) => (
                  <div
                    key={ad.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 8,
                      borderRadius: 8,
                      border: '1px solid #eff1f4',
                      cursor: 'pointer'
                    }}
                    onClick={() => showToast(`Viewing ${ad.platform} Ad: ${ad.title}`)}
                  >
                    <img
                      src={ad.thumb_url}
                      alt={ad.title}
                      style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: 4,
                            background: ad.platform === 'TikTok' ? '#111827' : '#2563eb',
                            color: '#fff'
                          }}
                        >
                          {ad.platform}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{ad.handle}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--cj-text-muted)', marginTop: 2 }}>{ad.category}</div>
                      <div style={{ display: 'flex', gap: 10, fontSize: 11, color: '#646a73', marginTop: 3 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Heart size={11} /> {ad.likes}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Eye size={11} /> {ad.views}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Recommended Products */}
        <section className="cj-products-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Recommended Products</h2>
            <button
              type="button"
              style={{ background: 'none', border: 'none', color: 'var(--cj-orange)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              onClick={() => {
                setSearchQuery('');
                api.searchProducts('').then((r) => setProducts(r.products || []));
              }}
            >
              View More &gt;
            </button>
          </div>

          <div className="cj-products-grid">
            {products.map((p) => (
              <article key={p.id} className="cj-product-card">
                <div style={{ position: 'relative' }}>
                  <img src={(p.image_url || '').replace(/\.svg$/, '.png')} alt={p.title} className="cj-product-img" />
                  {p.badge && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        background: 'var(--cj-orange)',
                        color: '#fff',
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 4
                      }}
                    >
                      {p.badge}
                    </span>
                  )}
                </div>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1f2329', lineHeight: 1.35 }}>
                      {p.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#8f959e', marginTop: 4 }}>
                      {p.warehouse} • {p.shipping_time}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, borderTop: '1px solid #f2f3f5' }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--cj-orange)' }}>
                      ${Number(p.price).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      className="cj-btn-orange-outline"
                      onClick={() => navigate('/orders')}
                    >
                      List / Order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Full-Bleed Dark 5-Column CJ Footer */}
      <footer className="cj-footer-dark">
          <div className="cj-footer-cols">
            <div>
              <div className="cj-footer-group">
                <h4>About CJdropshipping</h4>
                <ul>
                  <li>Our Offers</li>
                  <li>Overview</li>
                  <li>About Us</li>
                  <li>Contact Us</li>
                  <li>Careers</li>
                  <li>Payment Methods</li>
                  <li>CJdropshipping vs Others</li>
                </ul>
              </div>
              <div className="cj-footer-group">
                <h4>Community</h4>
                <ul>
                  <li>Mentors</li>
                  <li>Elites</li>
                  <li>Agents</li>
                  <li>Partners</li>
                  <li>CJEC <span style={{ color: '#ff7700' }}>✦</span></li>
                </ul>
              </div>
            </div>

            <div>
              <div className="cj-footer-group">
                <h4>Solutions</h4>
                <ul>
                  <li>3PL Fulfillment</li>
                  <li>Custom Packaging</li>
                  <li>Fulfillment Fees</li>
                  <li>Quality Inspection</li>
                  <li>Tracking Orders</li>
                  <li>Shipping Cost and Delivery Time</li>
                </ul>
              </div>
              <div className="cj-footer-group">
                <h4>Support</h4>
                <ul>
                  <li>Improper Products Report</li>
                  <li>24/7 Support</li>
                  <li>Help Center</li>
                  <li>Ticket</li>
                </ul>
              </div>
            </div>

            <div>
              <h4>Sourcing</h4>
              <ul>
                <li>Product Sourcing Request</li>
                <li>Sourcing Agent</li>
                <li>Print on Demand <span style={{ color: '#ff7700' }}>✦</span></li>
                <li>ODM</li>
                <li>Quality Assurance</li>
                <li>Global Products</li>
                <li>Bulk Purchase</li>
                <li>CJ Supplier</li>
                <li>Ready to Ship</li>
              </ul>
            </div>

            <div>
              <h4>Programs</h4>
              <ul>
                <li>Credit Service</li>
                <li>Affiliate</li>
                <li>CJ Prime</li>
                <li>Payment Agency</li>
                <li>CJ Ads</li>
                <li>Blog</li>
                <li>Google Chrome Extension</li>
                <li>API</li>
                <li>CJ MCP ⌄</li>
              </ul>
            </div>

            <div>
              <h4>Integrations</h4>
              <ul>
                <li>Shopify <span style={{ color: '#ff7700' }}>✦</span></li>
                <li>WED2C <span style={{ color: '#ff7700' }}>✦</span></li>
                <li>WooCommerce</li>
                <li>TikTok Shop</li>
                <li>Temu</li>
                <li>Amazon</li>
                <li>Shoplazza</li>
                <li>Nuvemshop</li>
                <li>AliExpress</li>
                <li>eBay</li>
                <li>Etsy</li>
                <li>Mercado</li>
                <li>Lazada</li>
                <li>Shopee</li>
              </ul>
            </div>
          </div>

          <div className="cj-footer-bottom">
            <div style={{ paddingTop: 18 }}>
              <PaymentBadges />
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600, color: '#ffffff', marginBottom: 8 }}>Follow CJdropshipping</div>
              <SocialIcons onSelect={(name) => showToast(`Opened CJ ${name}`)} />
              <div style={{ fontSize: 12.5, color: '#d1d5db', marginTop: 12 }}>
                Source &amp; Manage Anywhere - Get the CJdropshipping App
              </div>
              <AppStoreBadges onSelect={(store) => showToast(`Opening CJ on ${store}`)} />
            </div>
          </div>

          <div className="cj-footer-legal">
            <div className="cj-footer-legal-links">
              {[
                'User Agreement',
                'Store Authorization Agreement',
                'Refund, Resend and Returns',
                'Whistleblower Policy',
                'Privacy Policy',
                'Cookie Policy'
              ].map((item) => (
                <span key={item} onClick={() => showToast(item)}>{item}</span>
              ))}
            </div>
            <div style={{ color: '#9ca3af' }}>
              © 2026 CJdropshipping.com All Rights Reserved &nbsp;|&nbsp; 浙ICP备2020040134号-1
            </div>
          </div>
        </footer>

      {activeVideo && (
        <div className="cj-modal-backdrop" onClick={() => setActiveVideo(null)}>
          <div className="cj-modal" style={{ width: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{activeVideo.title}</h3>
              <button type="button" onClick={() => setActiveVideo(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            <div style={{ borderRadius: 8, overflow: 'hidden', background: '#0f172a', position: 'relative' }}>
              <img src={activeVideo.img} alt={activeVideo.title} style={{ width: '100%', height: 320, objectFit: 'cover', opacity: 0.85 }} />
              <div style={{ padding: '12px 14px', color: '#fff', display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span>▶ Playing Tutorial ({activeVideo.duration})</span>
                <span style={{ color: '#ff9a2e' }}>CJdropshipping Academy</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
