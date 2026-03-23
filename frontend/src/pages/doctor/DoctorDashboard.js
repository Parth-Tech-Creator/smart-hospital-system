import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ChatButton from '../../components/ChatButton';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';

function statusBadge(status) {
  const map = { Waiting:'badge-waiting','In Progress':'badge-progress',Completed:'badge-done',Cancelled:'badge-cancel' };
  return `badge ${map[status]||'badge-waiting'}`;
}

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [updatingId, setUpdatingId] = useState(null);
  const [tab, setTab] = useState('today');

  useEffect(() => { fetchAppointments(); }, [filterDate]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      const res = await axios.get(`${API}/appointments`, { params });
      setAppointments(res.data.data);
    } catch { } finally { setLoading(false); }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await axios.patch(`${API}/appointments/${id}/status`, { status: newStatus });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: newStatus } : a));
    } catch { alert('Status update failed'); } finally { setUpdatingId(null); }
  };

  const waiting = appointments.filter(a => a.status === 'Waiting');
  const inProgress = appointments.filter(a => a.status === 'In Progress');
  const completed = appointments.filter(a => a.status === 'Completed');
  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,201,212,0.15)', border: '1px solid rgba(0,201,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--teal)', fontWeight: 600 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>{user?.name}</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', letterSpacing: '0.1em' }}>
              DOCTOR PORTAL • {user?.department}
            </p>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 4, cursor: 'pointer' }}>
          Sign Out
        </button>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 32px' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Doctor Dashboard</p>
          <h1 className="section-title">{user?.name}</h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            {user?.specialization} • {user?.department}
          </p>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Today', value: appointments.length, color: 'var(--text)' },
            { label: 'Waiting', value: waiting.length, color: 'var(--amber)' },
            { label: 'In Progress', value: inProgress.length, color: 'var(--teal)' },
            { label: 'Completed', value: completed.length, color: 'var(--green)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card">
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Date filter */}
        <div className="card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Viewing Appointments For</label>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: 200 }} />
          </div>
          <button className="btn-secondary" onClick={() => setFilterDate(today)} style={{ marginTop: 20, padding: '8px 16px', fontSize: 11 }}>Today</button>
          <button className="btn-secondary" onClick={fetchAppointments} style={{ marginTop: 20, padding: '8px 16px', fontSize: 11 }}>↻ Refresh</button>
        </div>

        {/* Appointments list */}
        <div className="card animate-fade">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
              Patient Queue — {filterDate}
            </h2>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)' }}>
              {appointments.length} patient{appointments.length !== 1 ? 's' : ''}
            </span>
          </div>

          {loading ? (
            <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '40px 0' }} className="animate-pulse">Loading patients…</p>
          ) : appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text-dim)', fontWeight: 700 }}>No patients for this date</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {appointments.map((apt, idx) => (
                <div key={apt._id} style={{
                  background: apt.status === 'In Progress' ? 'rgba(0,201,212,0.05)' : 'var(--surface2)',
                  border: `1px solid ${apt.status === 'In Progress' ? 'rgba(0,201,212,0.3)' : 'var(--border)'}`,
                  borderRadius: 6, padding: '16px 20px',
                  display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
                }}>
                  {/* Queue number */}
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: idx === 0 && apt.status === 'Waiting' ? 'var(--teal)' : 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: idx === 0 && apt.status === 'Waiting' ? '#000' : 'var(--text-muted)', flexShrink: 0 }}>
                    #{apt.queueNumber}
                  </div>

                  {/* Patient info */}
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500 }}>{apt.patientName}</p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      Age: {apt.patientAge} • {apt.patientGender}
                      {apt.symptoms && ` • ${apt.symptoms.substring(0, 40)}${apt.symptoms.length > 40 ? '…' : ''}`}
                    </p>
                  </div>

                  {/* Time */}
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>{apt.appointmentTime}</p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>slot</p>
                  </div>

                  {/* Wait time */}
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--amber)', fontWeight: 500 }}>
                      {apt.mlPredictedWaitTime || apt.predictedWaitTime} min
                    </p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>wait</p>
                  </div>

                  {/* Status */}
                  <span className={statusBadge(apt.status)}>{apt.status}</span>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {apt.status === 'Waiting' && (
                      <button onClick={() => handleStatusChange(apt._id, 'In Progress')} disabled={updatingId === apt._id} style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(0,201,212,0.1)', color: 'var(--teal)', border: '1px solid rgba(0,201,212,0.3)', borderRadius: 4, cursor: 'pointer', transition: 'all 0.2s' }}>
                        Call In
                      </button>
                    )}
                    {apt.status === 'In Progress' && (
                      <button onClick={() => handleStatusChange(apt._id, 'Completed')} disabled={updatingId === apt._id} style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(0,229,160,0.1)', color: 'var(--green)', border: '1px solid rgba(0,229,160,0.3)', borderRadius: 4, cursor: 'pointer', transition: 'all 0.2s' }}>
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <ChatButton />
    </div>
  );
}

const labelStyle = { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 };
