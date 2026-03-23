import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const STATS = [
  { value: '8+', label: 'Specialist Doctors' },
  { value: '24/7', label: 'AI Queue Management' },
  { value: '< 1s', label: 'ML Wait Prediction' },
  { value: '100%', label: 'Secure & Private' },
];

const FEATURES = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-4M9 3a2 2 0 012-2h2a2 2 0 012 2M9 3h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 11v6M9 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Smart Appointment Booking',
    desc: 'Book appointments online in seconds. Select your doctor, date, and time — no phone calls needed.',
    color: 'var(--green)',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'ML Wait Time Prediction',
    desc: 'Our Linear Regression model predicts your exact wait time using queue length, time of day, and more.',
    color: 'var(--teal)',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Real-Time Doctor Chat',
    desc: 'Message your doctor directly. Ask questions, get clarity — all within the hospital platform.',
    color: 'var(--amber)',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Role-Based Access',
    desc: 'Patients, doctors, and receptionists each get their own secure portal with tailored features.',
    color: '#a78bfa',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Live Queue Monitor',
    desc: 'Watch the queue update in real time. Know exactly when it is your turn before you even arrive.',
    color: 'var(--green)',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M12 7v10M7 9.5l5 2.5 5-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Cloud MongoDB Database',
    desc: 'All your records stored securely on MongoDB Atlas cloud — accessible from anywhere, always.',
    color: 'var(--teal)',
  },
];

const PORTALS = [
  { role: 'patient', label: 'Patient', desc: 'Book appointments, chat with doctor', color: 'var(--green)', bg: 'rgba(0,229,160,0.08)', border: 'rgba(0,229,160,0.25)' },
  { role: 'doctor', label: 'Doctor', desc: 'Manage patients, update queue', color: 'var(--teal)', bg: 'rgba(0,201,212,0.08)', border: 'rgba(0,201,212,0.25)' },
  { role: 'receptionist', label: 'Receptionist', desc: 'Full hospital control panel', color: 'var(--amber)', bg: 'rgba(245,166,35,0.08)', border: 'rgba(245,166,35,0.25)' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  const [counters, setCounters] = useState({ a: 0, b: 0, c: 0, d: 0 });

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Animate counters on load
  useEffect(() => {
    const timer = setTimeout(() => {
      setCounters({ a: 8, b: 247, c: 1, d: 100 });
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>

      {/* ── Navbar ───────────────────────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: scrollY > 60 ? 'rgba(9,13,15,0.96)' : 'transparent',
        backdropFilter: scrollY > 60 ? 'blur(16px)' : 'none',
        borderBottom: scrollY > 60 ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'all 0.3s ease',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 48px', height: 70,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, background: 'var(--green)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M12 7v10M7 9.5l5 2.5 5-2.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 900, color: 'var(--text)' }}>
            Smart<span style={{ color: 'var(--green)' }}>Hospital</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate('/select-portal')}
            style={{ padding: '9px 24px', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => e.target.style.borderColor = 'var(--green)'}
            onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
          >Sign In</button>
          <button onClick={() => navigate('/select-portal')}
            style={{ padding: '9px 24px', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'var(--green)', color: '#000', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
            onMouseEnter={e => e.target.style.background = 'var(--green-dim)'}
            onMouseLeave={e => e.target.style.background = 'var(--green)'}
          >Get Started</button>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section ref={heroRef} style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '100px 32px 60px',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,229,160,0.09) 0%, transparent 65%)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Animated grid lines */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.3,
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%)',
        }} />

        {/* Floating orbs */}
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,229,160,0.04)', top: '10%', left: '-5%', filter: 'blur(60px)', animation: 'float1 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(0,201,212,0.04)', bottom: '10%', right: '-5%', filter: 'blur(60px)', animation: 'float2 10s ease-in-out infinite' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 860 }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.25)', borderRadius: 999, padding: '6px 18px', marginBottom: 36 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>ML-Powered Hospital System</span>
          </div>

          {/* Headline */}
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 7vw, 76px)', fontWeight: 900, lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 28, color: 'var(--text)' }}>
            Healthcare That Moves<br />
            <span style={{ color: 'var(--green)', position: 'relative' }}>
              At Your Speed
              <svg style={{ position: 'absolute', bottom: -6, left: 0, width: '100%' }} viewBox="0 0 400 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 8C80 2 180 10 398 4" stroke="var(--green)" strokeWidth="3" strokeLinecap="round" opacity="0.5"/>
              </svg>
            </span>
          </h1>

          <p style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(16px, 2vw, 20px)', color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: 600, margin: '0 auto 44px', fontWeight: 300 }}>
            Book appointments, predict wait times with ML, chat with your doctor in real-time — all in one intelligent hospital platform.
          </p>

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/select-portal')} style={{
              padding: '14px 40px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600,
              letterSpacing: '0.1em', textTransform: 'uppercase',
              background: 'var(--green)', color: '#000', border: 'none', borderRadius: 4,
              cursor: 'pointer', transition: 'all 0.25s',
            }}
              onMouseEnter={e => { e.target.style.background = 'var(--green-dim)'; e.target.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.target.style.background = 'var(--green)'; e.target.style.transform = 'translateY(0)'; }}
            >
              Enter Portal →
            </button>
            <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} style={{
              padding: '14px 40px', fontFamily: 'var(--font-mono)', fontSize: 13,
              letterSpacing: '0.1em', textTransform: 'uppercase',
              background: 'transparent', color: 'var(--text-muted)',
              border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer', transition: 'all 0.25s',
            }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.color = 'var(--green)'; }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-muted)'; }}
            >
              See Features
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats bar ────────────────────────────────────────────────────── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--surface)', padding: '40px 48px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, textAlign: 'center' }}>
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 900, color: 'var(--green)', lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: 8 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section id="features" style={{ padding: '100px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>What We Offer</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 900, letterSpacing: '-0.02em' }}>
            Everything Your Hospital Needs
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={f.title} style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12, padding: '32px 28px',
              transition: 'all 0.25s', cursor: 'default',
              animationDelay: `${i * 0.05}s`,
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = f.color; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ color: f.color, marginBottom: 18 }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <section style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '100px 48px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>The Process</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 60 }}>
            How It Works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0, position: 'relative' }}>
            {/* Connector line */}
            <div style={{ position: 'absolute', top: 28, left: '12.5%', right: '12.5%', height: 1, background: 'linear-gradient(90deg, var(--green), var(--teal))', zIndex: 0 }} />
            {[
              { step: '01', title: 'Register', desc: 'Create your account as patient, doctor, or receptionist' },
              { step: '02', title: 'Book', desc: 'Select doctor, date, and time slot for your appointment' },
              { step: '03', title: 'Predict', desc: 'ML model instantly calculates your expected wait time' },
              { step: '04', title: 'Chat', desc: 'Message your doctor directly with any questions' },
            ].map(({ step, title, desc }) => (
              <div key={step} style={{ position: 'relative', zIndex: 1, padding: '0 16px' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--bg)', border: '2px solid var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>
                  {step}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, fontWeight: 300 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Portal cards ─────────────────────────────────────────────────── */}
      <section style={{ padding: '100px 48px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>Choose Your Role</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, letterSpacing: '-0.02em' }}>Select Your Portal</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {PORTALS.map(p => (
            <div key={p.role} onClick={() => navigate(`/login/${p.role}`)} style={{
              background: p.bg, border: `1px solid ${p.border}`, borderRadius: 12,
              padding: '36px 28px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.25s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = p.color; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = p.border; }}
            >
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: p.color, marginBottom: 12 }}>{p.label}</h3>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginBottom: 24 }}>{p.desc}</p>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: p.color, border: `1px solid ${p.border}`, borderRadius: 4, padding: '8px 0' }}>
                Enter →
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '32px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, background: 'var(--green)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/></svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>Smart<span style={{ color: 'var(--green)' }}>Hospital</span></span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>SYSTEM ONLINE • MongoDB Atlas • ML Active</span>
        </div>
      </footer>

      <style>{`
        @keyframes float1 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-30px)} }
        @keyframes float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(20px)} }
        @media(max-width:768px){
          section[style*="gridTemplateColumns: 'repeat(4"]{grid-template-columns:1fr 1fr !important}
          section[style*="gridTemplateColumns: 'repeat(3"]{grid-template-columns:1fr !important}
        }
      `}</style>
    </div>
  );
}
