import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ChatButton from '../../components/ChatButton';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';
const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','General Medicine','Dermatology','ENT','Gynecology'];

function statusBadge(status) {
  const map = { Waiting:'badge-waiting','In Progress':'badge-progress',Completed:'badge-done',Cancelled:'badge-cancel' };
  return `badge ${map[status]||'badge-waiting'}`;
}

export default function ReceptionistDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterDoctor, setFilterDoctor] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  // Book form
  const [bookForm, setBookForm] = useState({ patientName:'', patientAge:'', patientGender:'Male', department:'', doctorName:'', appointmentDate:'', appointmentTime:'', symptoms:'' });
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [booking, setBooking] = useState(false);
  const [bookResult, setBookResult] = useState(null);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    fetchStats();
    axios.get(`${API}/doctors`).then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchAppointments(); }, [filterDate, filterDoctor, filterStatus]);

  useEffect(() => {
    if (bookForm.department) setFilteredDoctors(doctors.filter(d => d.department === bookForm.department));
    else setFilteredDoctors(doctors);
  }, [bookForm.department, doctors]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/appointments/dashboard`);
      setStats(res.data.data);
    } catch { }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterDate) params.date = filterDate;
      if (filterDoctor) params.doctorName = filterDoctor;
      if (filterStatus !== 'All') params.status = filterStatus;
      const res = await axios.get(`${API}/appointments`, { params });
      setAppointments(res.data.data);
    } catch { } finally { setLoading(false); }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await axios.patch(`${API}/appointments/${id}/status`, { status: newStatus });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: newStatus } : a));
      fetchStats();
    } catch { } finally { setUpdatingId(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await axios.delete(`${API}/appointments/${id}`);
      setAppointments(prev => prev.filter(a => a._id !== id));
      fetchStats();
    } catch { }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBooking(true); setBookError(''); setBookResult(null);
    try {
      const res = await axios.post(`${API}/appointments/book`, bookForm);
      setBookResult(res.data);
      setBookForm({ patientName:'', patientAge:'', patientGender:'Male', department:'', doctorName:'', appointmentDate:'', appointmentTime:'', symptoms:'' });
      fetchAppointments(); fetchStats();
    } catch (err) {
      setBookError(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--amber)', fontWeight: 600 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>{user?.name}</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.1em' }}>RECEPTIONIST PORTAL</p>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 4, cursor: 'pointer' }}>
          Sign Out
        </button>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 32px' }}>
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Receptionist Portal</p>
          <h1 className="section-title">Hospital Control Panel</h1>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid-4" style={{ marginBottom: 32 }}>
            {[
              { label: 'Total Today', value: stats.totalToday, color: 'var(--text)' },
              { label: 'Waiting', value: stats.waiting, color: 'var(--amber)' },
              { label: 'In Progress', value: stats.inProgress, color: 'var(--green)' },
              { label: 'Completed', value: stats.completed, color: 'var(--teal)' },
            ].map(({ label, value, color }) => (
              <div key={label} className="stat-card">
                <div className="stat-value" style={{ color }}>{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
          {[
            { key: 'dashboard', label: 'All Appointments' },
            { key: 'book', label: '+ Book Appointment' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '10px 20px', background: 'transparent', cursor: 'pointer',
              color: tab === t.key ? 'var(--amber)' : 'var(--text-muted)',
              border: 'none', borderBottom: tab === t.key ? '2px solid var(--amber)' : '2px solid transparent',
              transition: 'all 0.2s', marginBottom: -1,
            }}>{t.label}</button>
          ))}
        </div>

        {/* All Appointments tab */}
        {tab === 'dashboard' && (
          <div className="animate-fade">
            {/* Filters */}
            <div className="card" style={{ marginBottom: 20, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div>
                <label style={labelStyle}>Date</label>
                <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: 170 }} />
              </div>
              <div>
                <label style={labelStyle}>Doctor</label>
                <select value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)} style={{ width: 200 }}>
                  <option value="">All Doctors</option>
                  {doctors.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 150 }}>
                  {['All','Waiting','In Progress','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <button className="btn-secondary" onClick={() => { setFilterDate(today); setFilterDoctor(''); setFilterStatus('All'); }} style={{ padding: '8px 14px', fontSize: 10 }}>Clear</button>
              <button className="btn-secondary" onClick={fetchAppointments} style={{ padding: '8px 14px', fontSize: 10 }}>↻ Refresh</button>
            </div>

            <div className="card">
              {loading ? (
                <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '40px 0' }} className="animate-pulse">Loading…</p>
              ) : appointments.length === 0 ? (
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-dim)', fontWeight: 700, textAlign: 'center', padding: '60px 0' }}>No appointments found</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['Q#','Patient','Doctor','Date','Time','Wait','Status','Actions'].map(h => (
                          <th key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '10px 12px', textAlign: 'left', fontWeight: 500 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map(apt => (
                        <tr key={apt._id} style={{ borderBottom: '1px solid var(--border)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={tdStyle}><span style={{ color: 'var(--amber)', fontWeight: 600 }}>#{apt.queueNumber}</span></td>
                          <td style={tdStyle}>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{apt.patientName}</p>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>{apt.patientAge}y • {apt.patientGender}</p>
                          </td>
                          <td style={{ ...tdStyle, fontSize: 12 }}>{apt.doctorName}</td>
                          <td style={{ ...tdStyle, fontSize: 12 }}>{apt.appointmentDate}</td>
                          <td style={{ ...tdStyle, color: 'var(--green)', fontSize: 12 }}>{apt.appointmentTime}</td>
                          <td style={{ ...tdStyle, color: 'var(--amber)', fontSize: 12 }}>{apt.mlPredictedWaitTime || apt.predictedWaitTime}m</td>
                          <td style={tdStyle}><span className={statusBadge(apt.status)}>{apt.status}</span></td>
                          <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                            {apt.status === 'Waiting' && <button onClick={() => handleStatusChange(apt._id, 'In Progress')} disabled={updatingId === apt._id} style={{ marginRight: 6, padding: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10, background: 'rgba(0,229,160,0.1)', color: 'var(--green)', border: '1px solid rgba(0,229,160,0.3)', borderRadius: 4, cursor: 'pointer' }}>Start</button>}
                            {apt.status === 'In Progress' && <button onClick={() => handleStatusChange(apt._id, 'Completed')} disabled={updatingId === apt._id} style={{ marginRight: 6, padding: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10, background: 'rgba(0,201,212,0.1)', color: 'var(--teal)', border: '1px solid rgba(0,201,212,0.3)', borderRadius: 4, cursor: 'pointer' }}>Done</button>}
                            {apt.status !== 'Cancelled' && apt.status !== 'Completed' && <button className="btn-danger" onClick={() => handleDelete(apt._id)}>Cancel</button>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Book tab */}
        {tab === 'book' && (
          <div className="card animate-fade">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Book Appointment for Patient</h2>

            {bookResult && (
              <div style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.3)', borderRadius: 6, padding: '16px', marginBottom: 20 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
                  ✅ Booked! Queue #{bookResult.data?.queuePosition} — ML Wait: {bookResult.data?.formattedWaitTime}
                </p>
              </div>
            )}
            {bookError && (
              <div style={{ background: 'rgba(255,71,87,0.06)', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 6, padding: '12px', marginBottom: 16 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--red)' }}>⚠ {bookError}</p>
              </div>
            )}

            <form onSubmit={handleBook}>
              <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
                <div><label style={labelStyle}>Patient Name *</label><input value={bookForm.patientName} onChange={e => setBookForm(f => ({ ...f, patientName: e.target.value }))} placeholder="Full name" required /></div>
                <div><label style={labelStyle}>Age *</label><input type="number" min="1" max="120" value={bookForm.patientAge} onChange={e => setBookForm(f => ({ ...f, patientAge: e.target.value }))} placeholder="Age" required /></div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Gender *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Male','Female','Other'].map(g => (
                    <button key={g} type="button" onClick={() => setBookForm(f => ({ ...f, patientGender: g }))} style={{ padding: '7px 18px', fontFamily: 'var(--font-mono)', fontSize: 11, background: bookForm.patientGender === g ? 'var(--amber)' : 'var(--surface2)', color: bookForm.patientGender === g ? '#000' : 'var(--text-muted)', border: `1px solid ${bookForm.patientGender === g ? 'var(--amber)' : 'var(--border)'}`, borderRadius: 4, cursor: 'pointer', transition: 'all 0.2s' }}>{g}</button>
                  ))}
                </div>
              </div>
              <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Department *</label>
                  <select value={bookForm.department} onChange={e => setBookForm(f => ({ ...f, department: e.target.value, doctorName: '' }))} required>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Doctor *</label>
                  <select value={bookForm.doctorName} onChange={e => setBookForm(f => ({ ...f, doctorName: e.target.value }))} required disabled={!bookForm.department}>
                    <option value="">{bookForm.department ? 'Select Doctor' : 'Select Dept First'}</option>
                    {filteredDoctors.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
                <div><label style={labelStyle}>Date *</label><input type="date" min={today} value={bookForm.appointmentDate} onChange={e => setBookForm(f => ({ ...f, appointmentDate: e.target.value }))} required /></div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <select value={bookForm.appointmentTime} onChange={e => setBookForm(f => ({ ...f, appointmentTime: e.target.value }))} required>
                    <option value="">Select Time</option>
                    {['09:00','09:15','09:30','09:45','10:00','10:15','10:30','10:45','11:00','11:15','11:30','11:45','14:00','14:15','14:30','14:45','15:00','15:15','15:30','15:45','16:00','16:15','16:30','16:45'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: 24 }}><label style={labelStyle}>Symptoms</label><textarea rows={3} value={bookForm.symptoms} onChange={e => setBookForm(f => ({ ...f, symptoms: e.target.value }))} placeholder="Patient symptoms…" style={{ resize: 'vertical' }} /></div>
              <button type="submit" disabled={booking} style={{ width: '100%', padding: '13px', background: 'var(--amber)', color: '#000', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', border: 'none', borderRadius: 4, cursor: 'pointer', opacity: booking ? 0.7 : 1 }}>
                {booking ? 'Booking…' : 'Book Appointment →'}
              </button>
            </form>
          </div>
        )}
      </div>
      <ChatButton />
    </div>
  );
}

const labelStyle = { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 };
const tdStyle = { padding: '12px', fontFamily: 'var(--font-mono)', fontSize: 13, verticalAlign: 'middle' };
