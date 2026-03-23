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

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookForm, setBookForm] = useState({ department:'', doctorName:'', appointmentDate:'', appointmentTime:'', symptoms:'' });
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [booking, setBooking] = useState(false);
  const [bookResult, setBookResult] = useState(null);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    fetchMyAppointments();
    axios.get(`${API}/doctors`).then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (bookForm.department) setFilteredDoctors(doctors.filter(d => d.department === bookForm.department));
    else setFilteredDoctors(doctors);
  }, [bookForm.department, doctors]);

  const fetchMyAppointments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/appointments/my`);
      setAppointments(res.data.data);
    } catch { } finally { setLoading(false); }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBooking(true); setBookError(''); setBookResult(null);
    try {
      const res = await axios.post(`${API}/appointments/book`, {
        ...bookForm,
        patientName: user.name,
        patientAge: user.age || 25,
        patientGender: user.gender || 'Male',
      });
      setBookResult(res.data);
      setBookForm({ department:'', doctorName:'', appointmentDate:'', appointmentTime:'', symptoms:'' });
      fetchMyAppointments();
      setTimeout(() => setTab('appointments'), 3000);
    } catch (err) {
      setBookError(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  const today = new Date().toISOString().split('T')[0];
  const upcomingCount = appointments.filter(a => a.status === 'Waiting' || a.status === 'In Progress').length;

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,229,160,0.15)', border: '1px solid rgba(0,229,160,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--green)', fontWeight: 600 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>{user?.name}</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green)', letterSpacing: '0.1em' }}>PATIENT PORTAL</p>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 4, cursor: 'pointer' }}>
          Sign Out
        </button>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 32px' }}>
        {/* Welcome */}
        <div style={{ marginBottom: 32 }}>
          <p className="section-subtitle">Welcome back</p>
          <h1 className="section-title">{user?.name}</h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            {upcomingCount > 0 ? `You have ${upcomingCount} active appointment${upcomingCount > 1 ? 's' : ''}` : 'No active appointments'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid-3" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Visits', value: appointments.length, color: 'var(--text)' },
            { label: 'Active', value: upcomingCount, color: 'var(--green)' },
            { label: 'Completed', value: appointments.filter(a => a.status === 'Completed').length, color: 'var(--teal)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card">
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
          {[
            { key: 'appointments', label: 'My Appointments' },
            { key: 'book', label: '+ Book New' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
              padding: '10px 20px', background: 'transparent', cursor: 'pointer',
              color: tab === t.key ? 'var(--green)' : 'var(--text-muted)',
              borderBottom: tab === t.key ? '2px solid var(--green)' : '2px solid transparent',
              border: 'none', borderBottom: tab === t.key ? '2px solid var(--green)' : '2px solid transparent',
              transition: 'all 0.2s', marginBottom: -1,
            }}>{t.label}</button>
          ))}
        </div>

        {/* My Appointments tab */}
        {tab === 'appointments' && (
          <div className="card animate-fade">
            {loading ? (
              <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '40px 0' }} className="animate-pulse">Loading your appointments…</p>
            ) : appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text-dim)', fontWeight: 700 }}>No appointments yet</p>
                <button onClick={() => setTab('book')} className="btn-primary" style={{ marginTop: 20 }}>Book Your First Appointment →</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {appointments.map(apt => (
                  <div key={apt._id} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,229,160,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--green)', fontWeight: 600, flexShrink: 0 }}>
                      #{apt.queueNumber}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500 }}>{apt.doctorName}</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', marginTop: 2 }}>{apt.department}</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{apt.appointmentDate}</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{apt.appointmentTime}</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--amber)', fontWeight: 500 }}>{apt.mlPredictedWaitTime || apt.predictedWaitTime} min</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>wait time</p>
                    </div>
                    <span className={statusBadge(apt.status)}>{apt.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Book tab */}
        {tab === 'book' && (
          <div className="card animate-fade">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Book New Appointment</h2>

            {bookResult && (
              <div style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.3)', borderRadius: 6, padding: '16px 20px', marginBottom: 20 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>✅ Booked! Queue #{bookResult.data?.queuePosition} — Wait: {bookResult.data?.formattedWaitTime}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Redirecting to your appointments…</p>
              </div>
            )}
            {bookError && (
              <div style={{ background: 'rgba(255,71,87,0.06)', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 6, padding: '12px 16px', marginBottom: 20 }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--red)' }}>⚠ {bookError}</p>
              </div>
            )}

            <form onSubmit={handleBook}>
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
                    <option value="">{bookForm.department ? 'Select Doctor' : 'Select Department First'}</option>
                    {filteredDoctors.map(d => <option key={d._id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Date *</label>
                  <input type="date" min={today} value={bookForm.appointmentDate} onChange={e => setBookForm(f => ({ ...f, appointmentDate: e.target.value }))} required />
                </div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <select value={bookForm.appointmentTime} onChange={e => setBookForm(f => ({ ...f, appointmentTime: e.target.value }))} required>
                    <option value="">Select Time</option>
                    {['09:00','09:15','09:30','09:45','10:00','10:15','10:30','10:45','11:00','11:15','11:30','11:45','14:00','14:15','14:30','14:45','15:00','15:15','15:30','15:45','16:00','16:15','16:30','16:45'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Symptoms / Notes</label>
                <textarea rows={3} value={bookForm.symptoms} onChange={e => setBookForm(f => ({ ...f, symptoms: e.target.value }))} placeholder="Describe your symptoms…" style={{ resize: 'vertical' }} />
              </div>
              <button type="submit" className="btn-primary" disabled={booking} style={{ width: '100%', padding: 14 }}>
                {booking ? 'Booking & Predicting Wait Time…' : 'Book Appointment →'}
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
