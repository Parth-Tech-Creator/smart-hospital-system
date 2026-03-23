import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats, seedDoctors } from '../utils/api';

const STAT_DEFS = [
  { key: 'totalToday',  label: 'Total Today',   color: 'var(--text)' },
  { key: 'waiting',     label: 'Waiting',        color: 'var(--amber)' },
  { key: 'inProgress',  label: 'In Progress',    color: 'var(--green)' },
  { key: 'completed',   label: 'Completed',      color: 'var(--teal)' },
];

function statusBadge(status) {
  const map = { Waiting: 'badge-waiting', 'In Progress': 'badge-progress', Completed: 'badge-done', Cancelled: 'badge-cancel' };
  return `badge ${map[status] || 'badge-waiting'}`;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStats();
      setStats(res.data.data);
    } catch {
      setError('Failed to connect to backend. Make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleSeedDoctors = async () => {
    setSeeding(true);
    setSeedMsg('');
    try {
      const res = await seedDoctors();
      setSeedMsg(`✅ ${res.data.message}`);
    } catch {
      setSeedMsg('❌ Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 32px' }}>

      {/* Header */}
      <div className="animate-fade" style={{ marginBottom: 48 }}>
        <p className="section-subtitle">Command Center</p>
        <h1 className="section-title" style={{ fontSize: 42 }}>Hospital Dashboard</h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Setup banner */}
      <div className="card animate-fade" style={{ marginBottom: 32, borderColor: 'rgba(0,229,160,0.25)', background: 'rgba(0,229,160,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>First Time Setup</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)' }}>Seed 8 doctors into MongoDB to get started</p>
            {seedMsg && <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green)', marginTop: 6 }}>{seedMsg}</p>}
          </div>
          <button className="btn-primary" onClick={handleSeedDoctors} disabled={seeding}>
            {seeding ? 'Seeding…' : 'Seed Doctors →'}
          </button>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13 }} className="animate-pulse">
            LOADING SYSTEM DATA…
          </p>
        </div>
      ) : error ? (
        <div className="card" style={{ borderColor: 'rgba(255,71,87,0.3)', background: 'rgba(255,71,87,0.04)', marginBottom: 32 }}>
          <p style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>⚠ {error}</p>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid-4 animate-fade" style={{ marginBottom: 32 }}>
            {STAT_DEFS.map(({ key, label, color }) => (
              <div key={key} className="stat-card">
                <div className="stat-value" style={{ color }}>{stats?.[key] ?? 0}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>

          {/* Recent appointments */}
          <div className="card animate-fade">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Recent Appointments</h2>
              <Link to="/appointments">
                <button className="btn-secondary" style={{ padding: '6px 16px', fontSize: 11 }}>View All →</button>
              </Link>
            </div>

            {stats?.recentAppointments?.length === 0 ? (
              <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '32px 0' }}>
                No appointments today. <Link to="/book">Book the first one →</Link>
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Queue #', 'Patient', 'Doctor', 'Department', 'Time', 'Wait Time', 'Status'].map(h => (
                        <th key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 12px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recentAppointments?.map((apt) => (
                      <tr key={apt._id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--green)' }}>#{apt.queueNumber}</td>
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{apt.patientName}</td>
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{apt.doctorName}</td>
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)' }}>{apt.department}</td>
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{apt.appointmentTime}</td>
                        <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--amber)' }}>
                          {apt.mlPredictedWaitTime || apt.predictedWaitTime} min
                        </td>
                        <td style={{ padding: '12px' }}>
                          <span className={statusBadge(apt.status)}>{apt.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="grid-2 animate-fade" style={{ marginTop: 24 }}>
            <Link to="/book" style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', borderColor: 'rgba(0,229,160,0.2)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--green)'; e.currentTarget.style.background = 'rgba(0,229,160,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,229,160,0.2)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Quick Action</p>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Book Appointment →</h3>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Register a new patient with ML wait time prediction</p>
              </div>
            </Link>
            <Link to="/queue" style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', borderColor: 'rgba(0,201,212,0.2)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--teal)'; e.currentTarget.style.background = 'rgba(0,201,212,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,201,212,0.2)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Real-Time</p>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Queue Monitor →</h3>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Live queue status with estimated waiting times</p>
              </div>
            </Link>
          </div>
        </>
      )}

      {/* Refresh */}
      <div style={{ textAlign: 'right', marginTop: 24 }}>
        <button className="btn-secondary" onClick={fetchStats} style={{ fontSize: 10, padding: '6px 14px' }}>↻ Refresh</button>
      </div>
    </div>
  );
}
