import React, { useState, useEffect } from 'react';
import { bookAppointment, getAllDoctors } from '../utils/api';

const DEPARTMENTS = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Dermatology', 'ENT', 'Gynecology'];
const GENDERS = ['Male', 'Female', 'Other'];

const initialForm = {
  patientName: '', patientAge: '', patientGender: 'Male',
  department: '', doctorName: '', appointmentDate: '',
  appointmentTime: '', symptoms: '',
};

export default function BookAppointment() {
  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllDoctors().then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (form.department) {
      setFilteredDoctors(doctors.filter(d => d.department === form.department));
      setForm(f => ({ ...f, doctorName: '' }));
    } else {
      setFilteredDoctors(doctors);
    }
  }, [form.department, doctors]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setResult(null); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await bookAppointment(form);
      setResult(res.data);
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 32px' }}>

      {/* Header */}
      <div className="animate-fade" style={{ marginBottom: 40 }}>
        <p className="section-subtitle">Patient Registration</p>
        <h1 className="section-title">Book Appointment</h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
          ML-powered wait time prediction • MongoDB cloud storage
        </p>
      </div>

      {/* Success result */}
      {result && (
        <div className="animate-fade" style={{ marginBottom: 32 }}>
          <div className="card" style={{ borderColor: 'rgba(0,229,160,0.4)', background: 'rgba(0,229,160,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--green)', marginBottom: 8 }}>
                  Appointment Confirmed!
                </p>
                <div className="grid-2" style={{ gap: 12, marginTop: 12 }}>
                  {[
                    { label: 'Queue Number', value: `#${result.data?.queuePosition}` },
                    { label: 'Predicted Wait', value: result.data?.formattedWaitTime },
                    { label: 'ML Wait Time', value: `${result.data?.mlPredictedWaitTime} min` },
                    { label: 'Prediction Source', value: result.data?.predictionSource?.toUpperCase() },
                    { label: 'Doctor', value: result.data?.doctorName },
                    { label: 'Time', value: result.data?.appointmentTime },
                  ].map(({ label, value }) => (
                    <div key={label} className="card-sm">
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 600, color: 'var(--green)' }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card animate-fade" style={{ borderColor: 'rgba(255,71,87,0.3)', background: 'rgba(255,71,87,0.05)', marginBottom: 24 }}>
          <p style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>⚠ {error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card animate-fade">
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
          Patient Information
        </h2>

        <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Patient Name *</label>
            <input name="patientName" value={form.patientName} onChange={handleChange} placeholder="Full name" required />
          </div>
          <div>
            <label style={labelStyle}>Age *</label>
            <input name="patientAge" type="number" min="1" max="120" value={form.patientAge} onChange={handleChange} placeholder="Age in years" required />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Gender *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {GENDERS.map(g => (
              <button key={g} type="button"
                onClick={() => setForm(f => ({ ...f, patientGender: g }))}
                style={{
                  padding: '8px 20px', fontFamily: 'var(--font-mono)', fontSize: 12,
                  background: form.patientGender === g ? 'var(--green)' : 'var(--surface2)',
                  color: form.patientGender === g ? '#000' : 'var(--text-muted)',
                  border: `1px solid ${form.patientGender === g ? 'var(--green)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)', cursor: 'pointer', transition: 'all 0.2s',
                }}>
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>
          Appointment Details
        </h2>

        <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Department *</label>
            <select name="department" value={form.department} onChange={handleChange} required>
              <option value="">Select Department</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Doctor *</label>
            <select name="doctorName" value={form.doctorName} onChange={handleChange} required disabled={!form.department}>
              <option value="">{form.department ? 'Select Doctor' : 'Select Department First'}</option>
              {filteredDoctors.map(d => <option key={d._id} value={d.name}>{d.name} — {d.specialization}</option>)}
            </select>
          </div>
        </div>

        <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Appointment Date *</label>
            <input name="appointmentDate" type="date" min={today} value={form.appointmentDate} onChange={handleChange} required />
          </div>
          <div>
            <label style={labelStyle}>Appointment Time *</label>
            <select name="appointmentTime" value={form.appointmentTime} onChange={handleChange} required>
              <option value="">Select Time Slot</option>
              {['09:00','09:15','09:30','09:45','10:00','10:15','10:30','10:45','11:00','11:15','11:30','11:45',
                '14:00','14:15','14:30','14:45','15:00','15:15','15:30','15:45','16:00','16:15','16:30','16:45']
                .map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Symptoms / Notes</label>
          <textarea name="symptoms" value={form.symptoms} onChange={handleChange} rows={3}
            placeholder="Describe symptoms or reason for visit…"
            style={{ resize: 'vertical' }} />
        </div>

        {/* ML info banner */}
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 16px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} className="animate-pulse" />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            ML model will predict wait time using queue length, time of day, day of week & patient age via Linear Regression
          </p>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: 13 }}>
          {loading ? 'BOOKING & PREDICTING WAIT TIME…' : 'BOOK APPOINTMENT →'}
        </button>
      </form>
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
