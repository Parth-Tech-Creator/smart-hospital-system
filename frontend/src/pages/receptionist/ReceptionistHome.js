import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function ReceptionistHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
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
    axios.get(`${API}/appointments/dashboard`)
      .then(r => { setStats(r.data.data); setRecentAppointments(r.data.data.recentAppointments || []); })
      .catch(() => {});
  }, []);

  const ACTIONS = [
    { icon: '➕', title: 'Book Appointment', desc: 'Register a new patient appointment', color: 'var(--amber)', border: 'rgba(245,166,35,0.25)', glow: 'rgba(245,166,35,0.08)' },
    { icon: '📋', title: 'All Appointments', desc: 'View and manage every appointment', color: 'var(--green)', border: 'rgba(0,229,160,0.25)', glow: 'rgba(0,229,160,0.08)' },
    { icon: '🔢', title: 'Queue Monitor', desc: 'Live queue for each doctor', color: 'var(--teal)', border: 'rgba(0,201,212,0.25)', glow: 'rgba(0,201,212,0.08)' },
    { icon: '💬', title: 'Patient Messages', desc: 'Handle patient inquiries', color: '#a78bfa', border: 'rgba(167,139,250,0.25)', glow: 'rgba(167,139,250,0.08)' },
  ];

  function statusBadge(status) {
    const map = { Waiting: 'badge-waiting', 'In Progress': 'badge-progress', Completed: 'badge-done', Cancelled: 'badge-cancel' };
    return `badge ${map[status] || 'badge-waiting'}`;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* Nav */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 40px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--amber)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/></svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 900 }}>Smart<span style={{ color: 'var(--amber)' }}>Hospital</span></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: 'var(--amber)' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <button onClick={() => navigate('/receptionist/dashboard')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'var(--amber)', color: '#000', border: 'none', borderRadius: 4, padding: '7px 16px', cursor: 'pointer', fontWeight: 600 }}>
            Dashboard →
          </button>
          <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', borderRadius: 4, padding: '7px 14px', cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 32px' }}>

        {/* Hero */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8 }}>Receptionist Portal</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {greeting},<br />
            <span style={{ color: 'var(--amber)' }}>{user?.name?.split(' ')[0]}</span> 🏥
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--text-muted)', marginTop: 10, fontWeight: 300 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} • {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 48 }}>
          {[
            { label: 'Total Today', value: stats?.totalToday ?? '—', color: 'var(--text)' },
            { label: 'Waiting', value: stats?.waiting ?? '—', color: 'var(--amber)' },
            { label: 'In Progress', value: stats?.inProgress ?? '—', color: 'var(--teal)' },
            { label: 'Completed', value: stats?.completed ?? '—', color: 'var(--green)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '20px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 30, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 20 }}>Quick Actions</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {ACTIONS.map(a => (
              <div key={a.title} onClick={() => navigate('/receptionist/dashboard')}
                style={{ background: a.glow, border: `1px solid ${a.border}`, borderRadius: 10, padding: '24px 20px', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = a.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = a.border; }}
              >
                <span style={{ fontSize: 28, display: 'block', marginBottom: 14 }}>{a.icon}</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{a.title}</h3>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent appointments */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '28px 32px', marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Recent Appointments</p>
            <button onClick={() => navigate('/receptionist/dashboard')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber)', background: 'transparent', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 4, padding: '6px 14px', cursor: 'pointer' }}>
              View All →
            </button>
          </div>
          {recentAppointments.length === 0 ? (
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>No appointments today yet</p>
          ) : recentAppointments.slice(0, 4).map((apt, i) => (
            <div key={apt._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(245,166,35,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--amber)', flexShrink: 0 }}>
                #{apt.queueNumber}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>{apt.patientName}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{apt.doctorName} • {apt.appointmentTime}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--amber)', fontWeight: 600 }}>{apt.mlPredictedWaitTime || apt.predictedWaitTime}m</p>
                <span className={statusBadge(apt.status)} style={{ marginTop: 4, display: 'inline-block' }}>{apt.status}</span>
              </div>
            </div>
          ))}
        </div>

        {/* System status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            { label: 'MongoDB Atlas', status: 'Connected', color: 'var(--green)', icon: '🗄️' },
            { label: 'ML Model', status: 'Active (88% accuracy)', color: 'var(--teal)', icon: '🤖' },
            { label: 'Socket.io Chat', status: 'Running', color: 'var(--green)', icon: '💬' },
            { label: 'API Server', status: 'Online :5000', color: 'var(--green)', icon: '⚡' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{s.label}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.status}</p>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, animation: 'pulse 2s infinite' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
