import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:5000/api';

const QUICK_ACTIONS = [
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 9h18M8 4v5M16 4v5M8 13h4M8 16h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Book Appointment',
    desc: 'Schedule a visit with any specialist',
    color: 'var(--green)',
    glow: 'rgba(0,229,160,0.1)',
    border: 'rgba(0,229,160,0.25)',
    action: 'book',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'My Appointments',
    desc: 'View history and upcoming visits',
    color: 'var(--teal)',
    glow: 'rgba(0,201,212,0.1)',
    border: 'rgba(0,201,212,0.25)',
    action: 'appointments',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Chat with Doctor',
    desc: 'Message your doctor directly',
    color: 'var(--amber)',
    glow: 'rgba(245,166,35,0.1)',
    border: 'rgba(245,166,35,0.25)',
    action: 'chat',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Find a Doctor',
    desc: 'Browse specialists by department',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.1)',
    border: 'rgba(167,139,250,0.25)',
    action: 'doctors',
  },
];

const DEPARTMENTS = [
  { name: 'Cardiology', icon: '❤️', desc: 'Heart & Blood Vessels' },
  { name: 'Neurology', icon: '🧠', desc: 'Brain & Nervous System' },
  { name: 'Orthopedics', icon: '🦴', desc: 'Bones & Joints' },
  { name: 'Pediatrics', icon: '👶', desc: 'Child Healthcare' },
  { name: 'General Medicine', icon: '💊', desc: 'Primary Care' },
  { name: 'Dermatology', icon: '🔬', desc: 'Skin & Hair' },
  { name: 'ENT', icon: '👂', desc: 'Ear, Nose & Throat' },
  { name: 'Gynecology', icon: '🏥', desc: "Women's Health" },
];

export default function PatientHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [greeting, setGreeting] = useState('');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    axios.get(`${API}/appointments/my`).then(r => setAppointments(r.data.data)).catch(() => {});
    axios.get(`${API}/doctors`).then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  const upcoming = appointments.filter(a => a.status === 'Waiting' || a.status === 'In Progress');
  const nextAppt = upcoming[0];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* ── Top Nav ─────────────────────────────────────────────────── */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 40px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--green)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="#000" strokeWidth="2" strokeLinejoin="round"/></svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 900 }}>Smart<span style={{ color: 'var(--green)' }}>Hospital</span></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(0,229,160,0.15)', border: '1px solid rgba(0,229,160,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: 'var(--green)' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <button onClick={() => navigate('/patient/dashboard')} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'var(--green)', color: '#000', border: 'none', borderRadius: 4, padding: '7px 16px', cursor: 'pointer', fontWeight: 600 }}>
            Dashboard →
          </button>
          <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', borderRadius: 4, padding: '7px 14px', cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 32px' }}>

        {/* ── Hero greeting ──────────────────────────────────────────── */}
        <div style={{ marginBottom: 48, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8 }}>
              Patient Portal
            </p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {greeting},<br />
              <span style={{ color: 'var(--green)' }}>{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 17, color: 'var(--text-muted)', marginTop: 10, fontWeight: 300 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          {/* Next appointment card */}
          {nextAppt && (
            <div style={{ background: 'rgba(0,229,160,0.07)', border: '1px solid rgba(0,229,160,0.25)', borderRadius: 10, padding: '20px 24px', minWidth: 260 }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Next Appointment</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>{nextAppt.doctorName}</p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--teal)', marginTop: 4 }}>{nextAppt.department}</p>
              <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>DATE</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{nextAppt.appointmentDate}</p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>TIME</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{nextAppt.appointmentTime}</p>
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>WAIT</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--amber)', fontWeight: 600 }}>{nextAppt.mlPredictedWaitTime || nextAppt.predictedWaitTime}m</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Stats row ──────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 48 }}>
          {[
            { label: 'Total Visits', value: appointments.length, color: 'var(--text)' },
            { label: 'Upcoming', value: upcoming.length, color: 'var(--green)' },
            { label: 'Completed', value: appointments.filter(a => a.status === 'Completed').length, color: 'var(--teal)' },
            { label: 'Doctors Available', value: doctors.length, color: 'var(--amber)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '20px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 30, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── Quick actions ──────────────────────────────────────────── */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 20 }}>Quick Actions</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {QUICK_ACTIONS.map(q => (
              <div key={q.title} onClick={() => navigate(q.action === 'book' || q.action === 'appointments' || q.action === 'doctors' ? '/patient/dashboard' : '/patient/dashboard')}
                style={{ background: q.glow, border: `1px solid ${q.border}`, borderRadius: 10, padding: '24px 20px', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = q.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = q.border; }}
              >
                <div style={{ color: q.color, marginBottom: 14 }}>{q.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{q.title}</h3>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>{q.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Departments ────────────────────────────────────────────── */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 20 }}>Our Departments</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {DEPARTMENTS.map(dept => (
              <div key={dept.name} onClick={() => navigate('/patient/dashboard')}
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '18px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green)'; e.currentTarget.style.background = 'rgba(0,229,160,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >
                <span style={{ fontSize: 22 }}>{dept.icon}</span>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{dept.name}</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{dept.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Health tips ────────────────────────────────────────────── */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '28px 32px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>Health Tips</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {[
              { tip: 'Drink at least 8 glasses of water daily to stay hydrated and support kidney function.', icon: '💧' },
              { tip: 'Regular exercise of 30 minutes a day reduces risk of heart disease by up to 35%.', icon: '🏃' },
              { tip: 'Adequate sleep of 7–9 hours strengthens your immune system and improves memory.', icon: '😴' },
            ].map(({ tip, icon }) => (
              <div key={icon} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 22, flexShrink: 0, marginTop: 2 }}>{icon}</span>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
