import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navLinks = [
  { path: '/', label: 'Dashboard' },
  { path: '/book', label: 'Book Appointment' },
  { path: '/queue', label: 'Queue Status' },
  { path: '/appointments', label: 'All Appointments' },
];

export default function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(9,13,15,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 32px',
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
        <div style={{
          width: 32, height: 32,
          background: 'var(--green)',
          borderRadius: '4px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M12 7v10M7 9.5l5 2.5 5-2.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>
          Smart<span style={{ color: 'var(--green)' }}>Hospital</span>
        </span>
      </Link>

      {/* Desktop Nav */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {navLinks.map((link) => {
          const active = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: active ? 'var(--green)' : 'var(--text-muted)',
                padding: '8px 16px',
                borderRadius: 'var(--radius)',
                background: active ? 'var(--green-glow)' : 'transparent',
                border: active ? '1px solid rgba(0,229,160,0.2)' : '1px solid transparent',
                transition: 'all 0.2s ease',
                textDecoration: 'none',
              }}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Live indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} className="animate-pulse" />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
          SYSTEM ONLINE
        </span>
      </div>
    </nav>
  );
}
