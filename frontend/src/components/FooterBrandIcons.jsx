import React from 'react';

export function PaymentBadges() {
  return (
    <div className="cj-pay-badges">
      <span className="cj-pay-badge" style={{ color: '#1a1f71', fontStyle: 'italic', fontWeight: 800 }}>VISA</span>
      <span className="cj-pay-badge" style={{ background: '#1f2329', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
        <svg width="26" height="16" viewBox="0 0 26 16"><circle cx="9" cy="8" r="6" fill="#eb001b" /><circle cx="17" cy="8" r="6" fill="#f79e1b" fillOpacity="0.88" /></svg>
      </span>
      <span className="cj-pay-badge" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="26" height="16" viewBox="0 0 26 16"><circle cx="9" cy="8" r="6" fill="#eb001b" /><circle cx="17" cy="8" r="6" fill="#0099df" fillOpacity="0.88" /></svg>
      </span>
      <span className="cj-pay-badge" style={{ color: '#0b4ea2', fontWeight: 800 }}>JCB</span>
      <span className="cj-pay-badge" style={{ background: '#ffb3c7', color: '#0b051d', fontWeight: 800 }}>Klarna.</span>
      <span className="cj-pay-badge" style={{ background: '#2e77bc', color: '#ffffff', fontWeight: 800 }}>AMEX</span>
      <span className="cj-pay-badge" style={{ color: '#004c97', fontWeight: 800 }}>Diners</span>
      <span className="cj-pay-badge" style={{ color: '#ff6000', fontWeight: 800 }}>DISCOVER</span>
      <span className="cj-pay-badge" style={{ background: '#1e60a6', color: '#ffffff', fontSize: 10 }}>Wire</span>
      <span className="cj-pay-badge" style={{ color: '#003087', fontWeight: 800 }}>PayPal</span>
      <span className="cj-pay-badge" style={{ color: '#e11d48', fontWeight: 700, fontSize: 10 }}>WorldFirst</span>
    </div>
  );
}

export function SocialIcons({ onSelect }) {
  const icons = [
    {
      name: 'Discord',
      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.2a18.2 18.2 0 0 0-5.6 0L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9-.2 13.5.2 18a19.9 19.9 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-.9l.5-.4a14 14 0 0 0 12 0l.5.4a12.8 12.8 0 0 1-2 .9L17.8 21a19.9 19.9 0 0 0 6-3c.5-5.2-.8-9.6-3.5-13.6zM8.5 14.8c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3zm7 0c-1.1 0-2-1-2-2.3s.9-2.3 2-2.3 2 1 2 2.3-.9 2.3-2 2.3z"/></svg>
    },
    {
      name: 'WhatsApp',
      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1.1.1-1.8-.1a16.4 16.4 0 0 1-5.8-3.7 7.1 7.1 0 0 1-1.5-3.8c0-1 .5-1.5.8-1.8.2-.2.5-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.6c-.2.2-.3.4-.1.7.2.3.8 1.3 1.8 2.1 1.2 1.1 2.2 1.4 2.6 1.6.3.1.5.1.7-.1l.8-.9c.2-.2.4-.2.6-.1l1.9.9c.2.1.4.2.5.4 0 .2 0 .9-.3 1.4z"/></svg>
    },
    {
      name: 'Facebook',
      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1 0-2 2-2h1.5V2.1C17.2 2 16 2 14.6 2 11.9 2 10 3.7 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>
    },
    {
      name: 'X',
      svg: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2.25h3.3l-7.2 8.23L22.8 21.75h-6.6l-5.2-6.77-5.9 6.77H1.8l7.7-8.8L1.3 2.25h6.8l4.7 6.2 5.4-6.2zm-1.2 17.5h1.8L7.1 4.15H5.2l11.8 15.6z"/></svg>
    },
    {
      name: 'YouTube',
      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>
    },
    {
      name: 'Instagram',
      svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
    },
    {
      name: 'LinkedIn',
      svg: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M6.9 8.5H3.3V20h3.6V8.5zM5.1 3a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2zM20.7 13.4c0-3.2-1.7-5-4.3-5-1.9 0-2.8 1-3.3 1.8V8.5H9.6V20h3.5v-6.1c0-1.6.3-3.1 2.2-3.1s2 1.8 2 3.2V20h3.4v-6.6z"/></svg>
    },
    {
      name: 'TikTok',
      svg: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.6a4.8 4.8 0 0 1-3.8-3.8V2h-3.4v13.6a2.9 2.9 0 1 1-2.1-2.8V9.3a6.3 6.3 0 1 0 5.5 6.3V8.7a8.1 8.1 0 0 0 4.7 1.5V6.8c-.3 0-.6-.1-.9-.2z"/></svg>
    }
  ];

  return (
    <div className="cj-social-row">
      {icons.map((ic) => (
        <button
          key={ic.name}
          type="button"
          className="cj-social-btn"
          title={ic.name}
          aria-label={ic.name}
          onClick={() => onSelect?.(ic.name)}
        >
          {ic.svg}
        </button>
      ))}
    </div>
  );
}

export function AppStoreBadges({ onSelect }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
      <button
        type="button"
        onClick={() => onSelect?.('App Store')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: '#ffffff',
          color: '#111827',
          border: 'none',
          borderRadius: 6,
          padding: '6px 12px',
          cursor: 'pointer',
          textAlign: 'left'
        }}
      >
        <svg width="18" height="22" viewBox="0 0 24 24" fill="#111827">
          <path d="M18.7 19.5c-.8 1.2-1.7 2.4-3 2.4-1.3 0-1.7-.8-3.2-.8s-2 .8-3.2.8c-1.3 0-2.3-1.3-3.1-2.5-1.7-2.5-3-7-1.2-10 .9-1.5 2.4-2.5 4.1-2.5 1.3 0 2.5.9 3.2.9.8 0 2.2-1.1 3.7-.9.6 0 2.4.3 3.6 2-.1.1-2.1 1.3-2.1 3.8 0 3 2.6 4 2.7 4-.1.1-.4 1.4-1.7 2.7zM15.4 5.2c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.7-1.3z" />
        </svg>
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: 'block', fontSize: 9, fontWeight: 500 }}>Download on the</span>
          <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700 }}>App Store</span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelect?.('Google Play')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: '#ffffff',
          color: '#111827',
          border: 'none',
          borderRadius: 6,
          padding: '6px 12px',
          cursor: 'pointer',
          textAlign: 'left'
        }}
      >
        <svg width="18" height="20" viewBox="0 0 24 24">
          <path d="M3 2.5l11 9.5L3 21.5V2.5z" fill="#34a853" />
          <path d="M3 2.5l14.5 7.5-3.5 2L3 2.5z" fill="#4285f4" />
          <path d="M17.5 10l3.5 2-3.5 2-3.5-2 3.5-2z" fill="#fbbc05" />
          <path d="M3 21.5l11-9.5 3.5 2L3 21.5z" fill="#ea4335" />
        </svg>
        <span style={{ lineHeight: 1.1 }}>
          <span style={{ display: 'block', fontSize: 9, fontWeight: 500 }}>GET IT ON</span>
          <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700 }}>Google Play</span>
        </span>
      </button>
    </div>
  );
}
