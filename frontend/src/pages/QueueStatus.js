import React, { useState, useEffect, useCallback } from 'react';
import { getAllDoctors, getQueueStatus } from '../utils/api';

function statusBadge(status) {
  const map = { Waiting: 'badge-waiting', 'In Progress': 'badge-progress', Completed: 'badge-done', Cancelled: 'badge-cancel' };
  return `badge ${map[status] || 'badge-waiting'}`;
}

export default function QueueStatus() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    getAllDoctors().then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  const fetchQueue = useCallback(async () => {
    if (!selectedDoctor || !selectedDate) return;
    setLoading(true); setError('');
    try {
      const res = await getQueueStatus(selectedDoctor, selectedDate);
      setQueue(res.data.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch queue');
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor, selectedDate]);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => { if (selectedDoctor) fetchQueue(); }, 30000);
    return () => clearInterval(interval);
  }, [fetchQueue, selectedDoctor]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 32px' }}>

      {/* Header */}
      <div className="animate-fade" style={{ marginBottom: 40 }}>
        <p className="section-subtitle">Live Monitor</p>
        <h1 className="section-title">Queue Status</h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
          Auto-refreshes every 30 seconds
          {lastUpdated && ` • Last updated: ${lastUpdated.toLocaleTimeString()}`}
        </p>
      </div>

      {/* Controls */}
      <div className="card animate-fade" style={{ marginBottom: 32 }}>
        <div className="grid-2" style={{ gap: 16 }}>
          <div>
            <label style={labelStyle}>Select Doctor</label>
            <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}>
              <option value="">Choose a doctor…</option>
              {doctors.map(d => <option key={d._id} value={d.name}>{d.name} — {d.department}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Date</label>
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
          </div>
        </div>
        <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
          <button className="btn-primary" onClick={fetchQueue} disabled={!selectedDoctor || loading} style={{ padding: '10px 24px' }}>
            {loading ? 'Loading…' : 'View Queue →'}
          </button>
          <button className="btn-secondary" onClick={fetchQueue} disabled={!selectedDoctor || loading} style={{ padding: '10px 20px' }}>
            ↻ Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: 'rgba(255,71,87,0.3)', background: 'rgba(255,71,87,0.05)', marginBottom: 24 }}>
          <p style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {queue && (
        <div className="animate-fade">
          {/* Summary stats */}
          <div className="grid-4" style={{ marginBottom: 24 }}>
            {[
              { label: 'Waiting', value: queue.waitingCount, color: 'var(--amber)' },
              { label: 'In Progress', value: queue.inProgressCount, color: 'var(--green)' },
              { label: 'Total Active', value: queue.totalActive, color: 'var(--text)' },
              { label: 'Est. Wait', value: `${queue.estimatedWaitTime}m`, color: 'var(--teal)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card">
                <div className="stat-value" style={{ color, fontSize: 28 }}>{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>

          {/* Wait time bar */}
          <div className="card" style={{ marginBottom: 24, borderColor: 'rgba(0,229,160,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>
                  {queue.doctorName}
                </p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 600, color: 'var(--text)' }}>
                  {queue.formattedWaitTime}
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8, fontWeight: 400 }}>estimated wait</span>
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{queue.date}</p>
              </div>
            </div>
            {/* Progress bar */}
            <div style={{ background: 'var(--surface2)', height: 4, borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, (queue.totalActive / 20) * 100)}%`,
                background: queue.totalActive > 15 ? 'var(--red)' : queue.totalActive > 8 ? 'var(--amber)' : 'var(--green)',
                borderRadius: 2,
                transition: 'width 0.5s ease',
              }} />
            </div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 6 }}>
              Queue load: {queue.totalActive}/20 capacity
            </p>
          </div>

          {/* Queue list */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 20 }}>
              Live Queue — {queue.queue.length} Patient{queue.queue.length !== 1 ? 's' : ''}
            </h2>

            {queue.queue.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13 }}>No active patients in queue</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {queue.queue.map((patient, idx) => (
                  <div key={patient.id} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '14px 16px',
                    background: idx === 0 ? 'rgba(0,229,160,0.06)' : 'var(--surface2)',
                    border: `1px solid ${idx === 0 ? 'rgba(0,229,160,0.3)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    transition: 'all 0.2s',
                  }}>
                    {/* Position */}
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: idx === 0 ? 'var(--green)' : 'var(--surface3)',
                      border: `1px solid ${idx === 0 ? 'var(--green)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600,
                      color: idx === 0 ? '#000' : 'var(--text-muted)',
                    }}>
                      {patient.position}
                    </div>

                    {/* Name */}
                    <div style={{ flex: 1 }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500, color: idx === 0 ? 'var(--green)' : 'var(--text)' }}>
                        {patient.patientName}
                        {idx === 0 && <span style={{ fontSize: 10, color: 'var(--green)', marginLeft: 10, letterSpacing: '0.1em' }}>◀ CURRENT</span>}
                      </p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        Slot: {patient.appointmentTime}
                      </p>
                    </div>

                    {/* Wait time */}
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--amber)', fontWeight: 500 }}>
                        ~{patient.mlPredictedWaitTime || patient.predictedWaitTime} min
                      </p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>wait time</p>
                    </div>

                    {/* Status badge */}
                    <span className={(() => { const m = { Waiting: 'badge-waiting', 'In Progress': 'badge-progress' }; return `badge ${m[patient.status] || 'badge-waiting'}`; })()}>
                      {patient.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {!selectedDoctor && !loading && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--text-dim)', fontWeight: 700 }}>
            Select a doctor to view queue
          </p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', marginTop: 12 }}>
            Live queue updates every 30 seconds
          </p>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  marginBottom: 6,
};
