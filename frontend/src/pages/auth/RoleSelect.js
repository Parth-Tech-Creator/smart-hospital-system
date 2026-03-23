import React from 'react';
import { useNavigate } from 'react-router-dom';

const portals = [
  {
    role: 'patient',
    title: 'Patient Portal',
    subtitle: 'Book appointments, view your history, track queue',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    color: 'var(--green)',
    glow: 'rgba(0,229,160,0.12)',
    border: 'rgba(0,229,160,0.25)',
  },
  {
    role: 'doctor',
    title: 'Doctor Portal',
    subtitle: 'Manage your appointments, view patient details, update status',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    color: 'var(--teal)',
    glow: 'rgba(0,201,212,0.12)',
    border: 'rgba(0,201,212,0.25)',
  },
  {
    role: 'receptionist',
    title: 'Receptionist Portal',
    subtitle: 'Book on behalf of patients, manage all appointments, view dashboard',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 9h18M8 4v5M16 4v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M7 13h4M7 16h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    color: 'var(--amber)',
    glow: 'rgba(245,166,35,0.12)',
    border: 'rgba(245,166,35,0.25)',
  },
];

export default function RoleSelect() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '32px',
    }}>
      {/* Logo */}
      <div className="animate-fade" style={{ textAlign: 'center', marginBottom: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--green)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M12 7v10M7 9.5l5 2.5 5-2.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 900, color: 'var(--text)' }}>
            Smart<span style={{ color: 'var(--green)' }}>Hospital</span>
          </span>
        </div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
          Select Your Portal to Continue
        </p>
      </div>

      {/* Portal cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, maxWidth: 900, width: '100%' }}>
        {portals.map((portal, i) => (
          <div
            key={portal.role}
            className="animate-fade"
            style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}
            onClick={() => navigate(`/login/${portal.role}`)}
          >
            <div style={{
              background: 'var(--surface)',
              border: `1px solid ${portal.border}`,
              borderRadius: 12,
              padding: '36px 28px',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              textAlign: 'center',
            }}
              onMouseEnter={e => {
                e.currentTarget.style.background = portal.glow;
                e.currentTarget.style.borderColor = portal.color;
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'var(--surface)';
                e.currentTarget.style.borderColor = portal.border;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{ color: portal.color, marginBottom: 20, display: 'flex', justifyContent: 'center' }}>
                {portal.icon}
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: portal.color, marginBottom: 12 }}>
                {portal.title}
              </h2>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
                {portal.subtitle}
              </p>
              <div style={{
                marginTop: 28, padding: '10px 0',
                border: `1px solid ${portal.border}`,
                borderRadius: 4, fontFamily: 'var(--font-mono)',
                fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
                color: portal.color,
              }}>
                Enter Portal →
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{ marginTop: 48, textAlign: 'center' }}>
        <button onClick={() => navigate('/')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer', letterSpacing: '0.08em', marginBottom: 12, display: 'block', margin: '0 auto 12px' }}>
          ← Back to Home
        </button>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
          Smart Hospital System • Powered by ML Wait Time Prediction
        </p>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: 'repeat(3"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
