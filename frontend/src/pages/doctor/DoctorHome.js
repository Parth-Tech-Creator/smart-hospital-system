import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function DoctorHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [time, setTime] = useState(new Date());
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    axios.get(`${API}/appointments/dashboard`).then(r => setStats(r.data.data)).catch(() => {});
    const today = new Date().toISOString().split('T')[0];
    axios.get(`${API}/appointments`, { params: { date: today } }).then(r => setAppointments(r.data.data)).catch(() => {});
  }, []);

  const waiting = appointments.filter(a => a.status === 'Waiting');
  const inProgress = appointments.filter(a => a.status === 'In Progress');
  const completed = appointments.filter(a => a.status === 'Completed');

  const FEATURES = [
    { icon: '📋', title: 'Today\'s Queue', desc: `${appointments.length} patients scheduled`, color: 'var(--teal)', border: 'rgba(0,201,212,0.25)', glow: 'rgba(0,201,212,0.08)' },
    { icon: '⏳', title: 'Waiting Patients', desc: `${waiting.length} patients waiting`, color: 'var(--amber)', border: 'rgba(245,166,35,0.25)', glow: 'rgba(245,166,35,0.08)' },
    { icon: '✅', title: 'Completed Today', desc: `${completed.length} consultations done`, color: 'var(--green)', border: 'rgba(0,229,160,0.25)', glow: 'rgba(0,229,160,0.08)' },
    { icon: '💬', title: 'Patient Messages', desc: 'Chat with your patients', color: '#a78bfa', border: 'rgba(167,139,250,0.25)', glow: 'rgba(167,139,250,0.08)' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* Nav */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 40px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--teal)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/></svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 900 }}>Smart<span style={{ color: 'var(--teal)' }}>Hospital</span></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(0,201,212,0.15)', border: '1px solid rgba(0,201,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: 'var(--teal)' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <button onClick={() => navigate('/doctor/dashboard')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'var(--teal)', color: '#000', border: 'none', borderRadius: 4, padding: '7px 16px', cursor: 'pointer', fontWeight: 600 }}>
            Dashboard →
          </button>
          <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', borderRadius: 4, padding: '7px 14px', cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 32px' }}>

        {/* Hero */}
        <div style={{ marginBottom: 48, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8 }}>Doctor Portal</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {greeting},<br />
              <span style={{ color: 'var(--teal)' }}>Dr. {user?.name?.split(' ').slice(-1)[0]}</span> 🩺
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--text-muted)', marginTop: 10, fontWeight: 300 }}>
              {user?.specialization} • {user?.department}
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          {/* Status card */}
          <div style={{ background: 'rgba(0,201,212,0.07)', border: '1px solid rgba(0,201,212,0.25)', borderRadius: 10, padding: '20px 28px', minWidth: 240 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 2s infinite' }} />
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Available</p>
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Today's Summary</p>
            {[
              { label: 'Waiting', val: waiting.length, color: 'var(--amber)' },
              { label: 'In Progress', val: inProgress.length, color: 'var(--teal)' },
              { label: 'Completed', val: completed.length, color: 'var(--green)' },
            ].map(({ label, val, color }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feature cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 48 }}>
          {FEATURES.map(f => (
            <div key={f.title} onClick={() => navigate('/doctor/dashboard')}
              style={{ background: f.glow, border: `1px solid ${f.border}`, borderRadius: 10, padding: '24px 20px', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = f.color; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = f.border; }}
            >
              <span style={{ fontSize: 28, display: 'block', marginBottom: 14 }}>{f.icon}</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Next patients preview */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '28px 32px', marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Next Patients</p>
            <button onClick={() => navigate('/doctor/dashboard')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', background: 'transparent', border: '1px solid rgba(0,201,212,0.3)', borderRadius: 4, padding: '6px 14px', cursor: 'pointer' }}>
              View All →
            </button>
          </div>
          {waiting.slice(0, 3).length === 0 ? (
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>No waiting patients right now</p>
          ) : waiting.slice(0, 3).map((apt, i) => (
            <div key={apt._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: i === 0 ? 'var(--teal)' : 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: i === 0 ? '#000' : 'var(--text-muted)', flexShrink: 0 }}>
                #{apt.queueNumber}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>{apt.patientName}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Age {apt.patientAge} • {apt.patientGender} • {apt.appointmentTime}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--amber)', fontWeight: 600 }}>{apt.mlPredictedWaitTime || apt.predictedWaitTime} min wait</p>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--amber)', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 2, padding: '2px 8px' }}>Waiting</span>
              </div>
            </div>
          ))}
        </div>

        {/* ML info banner */}
        <div style={{ background: 'rgba(0,201,212,0.05)', border: '1px solid rgba(0,201,212,0.2)', borderRadius: 10, padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, background: 'rgba(0,201,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22 }}>🤖</div>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>ML Wait Time Active</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>Linear Regression model predicts patient wait times using queue length, hour of day, day of week, and patient age. Average accuracy: 88%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
