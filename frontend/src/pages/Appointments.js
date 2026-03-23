import React, { useState, useEffect, useCallback } from 'react';
import { getAllAppointments, updateAppointmentStatus, deleteAppointment, getAllDoctors } from '../utils/api';

const STATUSES = ['All', 'Waiting', 'In Progress', 'Completed', 'Cancelled'];

function statusBadge(status) {
  const map = { Waiting: 'badge-waiting', 'In Progress': 'badge-progress', Completed: 'badge-done', Cancelled: 'badge-cancel' };
  return `badge ${map[status] || 'badge-waiting'}`;
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    getAllDoctors().then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  const fetchAppointments = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = {};
      if (filterStatus !== 'All') params.status = filterStatus;
      if (filterDate) params.date = filterDate;
      if (filterDoctor) params.doctorName = filterDoctor;
      const res = await getAllAppointments(params);
      setAppointments(res.data.data);
    } catch {
      setError('Failed to fetch appointments.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterDate, filterDoctor]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await updateAppointmentStatus(id, newStatus);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: newStatus } : a));
    } catch {
      alert('Status update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await deleteAppointment(id);
      setAppointments(prev => prev.filter(a => a._id !== id));
    } catch {
      alert('Delete failed');
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 32px' }}>

      {/* Header */}
      <div className="animate-fade" style={{ marginBottom: 40 }}>
        <p className="section-subtitle">Records</p>
        <h1 className="section-title">All Appointments</h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
          {appointments.length} record{appointments.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Filters */}
      <div className="card animate-fade" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '0 0 auto' }}>
            <label style={labelStyle}>Status</label>
            <div style={{ display: 'flex', gap: 4 }}>
              {STATUSES.map(s => (
                <button key={s} type="button"
                  onClick={() => setFilterStatus(s)}
                  style={{
                    padding: '6px 14px',
                    fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
                    background: filterStatus === s ? 'var(--green)' : 'var(--surface2)',
                    color: filterStatus === s ? '#000' : 'var(--text-muted)',
                    border: `1px solid ${filterStatus === s ? 'var(--green)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)', cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Date</label>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: 160 }} />
          </div>
          <div>
            <label style={labelStyle}>Doctor</label>
            <select value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)} style={{ width: 220 }}>
              <option value="">All Doctors</option>
              {doctors.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <button className="btn-secondary" onClick={() => { setFilterStatus('All'); setFilterDate(''); setFilterDoctor(''); }} style={{ padding: '8px 16px', fontSize: 10 }}>
            Clear Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: 'rgba(255,71,87,0.3)', background: 'rgba(255,71,87,0.05)', marginBottom: 24 }}>
          <p style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13 }} className="animate-pulse">FETCHING RECORDS…</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--text-dim)', fontWeight: 700 }}>No appointments found</p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', marginTop: 12 }}>Try adjusting filters</p>
        </div>
      ) : (
        <div className="card animate-fade" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Q#', 'Patient', 'Age', 'Doctor', 'Dept', 'Date', 'Time', 'Wait (ML)', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em',
                    textTransform: 'uppercase', color: 'var(--text-muted)',
                    padding: '10px 12px', textAlign: 'left', fontWeight: 500, whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.map(apt => (
                <tr key={apt._id}
                  style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={tdStyle}><span style={{ color: 'var(--green)', fontWeight: 600 }}>#{apt.queueNumber}</span></td>
                  <td style={tdStyle}>
                    <div>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>{apt.patientName}</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>{apt.patientGender}</p>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>{apt.patientAge}</td>
                  <td style={{ ...tdStyle, fontSize: 12 }}>{apt.doctorName}</td>
                  <td style={{ ...tdStyle, color: 'var(--teal)', fontSize: 11 }}>{apt.department}</td>
                  <td style={{ ...tdStyle, fontSize: 12 }}>{apt.appointmentDate}</td>
                  <td style={{ ...tdStyle, color: 'var(--green)', fontSize: 12 }}>{apt.appointmentTime}</td>
                  <td style={tdStyle}>
                    <span style={{ color: 'var(--amber)', fontSize: 12, fontWeight: 500 }}>
                      {apt.mlPredictedWaitTime || apt.predictedWaitTime} min
                    </span>
                  </td>
                  <td style={{ ...tdStyle }}>
                    <span className={statusBadge(apt.status)}>{apt.status}</span>
                  </td>
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    {apt.status === 'Waiting' && (
                      <button
                        onClick={() => handleStatusChange(apt._id, 'In Progress')}
                        disabled={updatingId === apt._id}
                        style={{
                          marginRight: 6, padding: '4px 10px',
                          fontFamily: 'var(--font-mono)', fontSize: 10, cursor: 'pointer',
                          background: 'rgba(0,229,160,0.1)', color: 'var(--green)',
                          border: '1px solid rgba(0,229,160,0.3)', borderRadius: 'var(--radius)',
                          transition: 'all 0.2s',
                        }}>
                        Start
                      </button>
                    )}
                    {apt.status === 'In Progress' && (
                      <button
                        onClick={() => handleStatusChange(apt._id, 'Completed')}
                        disabled={updatingId === apt._id}
                        style={{
                          marginRight: 6, padding: '4px 10px',
                          fontFamily: 'var(--font-mono)', fontSize: 10, cursor: 'pointer',
                          background: 'rgba(0,201,212,0.1)', color: 'var(--teal)',
                          border: '1px solid rgba(0,201,212,0.3)', borderRadius: 'var(--radius)',
                          transition: 'all 0.2s',
                        }}>
                        Complete
                      </button>
                    )}
                    {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                      <button className="btn-danger" onClick={() => handleDelete(apt._id)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

const tdStyle = {
  padding: '12px',
  fontFamily: 'var(--font-mono)',
  fontSize: 13,
  verticalAlign: 'middle',
};
