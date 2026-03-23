import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_CONFIG = {
  patient: {
    title: 'Patient Portal',
    color: 'var(--green)',
    glow: 'rgba(0,229,160,0.1)',
    border: 'rgba(0,229,160,0.3)',
    icon: '🧑‍⚕️',
    extraRegisterFields: ['age', 'gender', 'phone', 'bloodGroup'],
  },
  doctor: {
    title: 'Doctor Portal',
    color: 'var(--teal)',
    glow: 'rgba(0,201,212,0.1)',
    border: 'rgba(0,201,212,0.3)',
    icon: '👨‍⚕️',
    extraRegisterFields: ['department', 'specialization'],
  },
  receptionist: {
    title: 'Receptionist Portal',
    color: 'var(--amber)',
    glow: 'rgba(245,166,35,0.1)',
    border: 'rgba(245,166,35,0.3)',
    icon: '🏥',
    extraRegisterFields: ['employeeId'],
  },
};

const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','General Medicine','Dermatology','ENT','Gynecology'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function LoginPage() {
  const { role } = useParams();
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const config = ROLE_CONFIG[role];

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    age: '', gender: 'Male', phone: '', bloodGroup: 'A+',
    department: '', specialization: '', employeeId: '',
  });

  if (!config) {
    navigate('/');
    return null;
  }

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const redirectByRole = (role) => {
    const routes = { patient: '/patient', doctor: '/doctor', receptionist: '/receptionist' };
    navigate(routes[role] || '/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      if (isLogin) {
        const user = await login(form.email, form.password, role);
        redirectByRole(user.role);
      } else {
        if (form.password !== form.confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        const user = await register({ ...form, role });
        redirectByRole(user.role);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '32px',
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>

        {/* Back */}
        <Link to="/" style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: 32 }}>
          ← Back to Portals
        </Link>

        {/* Card */}
        <div className="card animate-fade" style={{ borderColor: config.border }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: config.glow, border: `1px solid ${config.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', fontSize: 24,
            }}>
              {config.icon}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: config.color }}>
              {config.title}
            </h1>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
              {isLogin ? 'Sign in to your account' : 'Create a new account'}
            </p>
          </div>

          {/* Toggle */}
          <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 4, padding: 3, marginBottom: 28 }}>
            {['Login', 'Register'].map(tab => (
              <button key={tab} type="button"
                onClick={() => { setIsLogin(tab === 'Login'); setError(''); }}
                style={{
                  flex: 1, padding: '9px', fontFamily: 'var(--font-mono)',
                  fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
                  background: (isLogin ? tab === 'Login' : tab === 'Register') ? config.color : 'transparent',
                  color: (isLogin ? tab === 'Login' : tab === 'Register') ? '#000' : 'var(--text-muted)',
                  border: 'none', borderRadius: 2, cursor: 'pointer', transition: 'all 0.2s',
                }}>
                {tab}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.3)', borderRadius: 4, padding: '10px 14px', marginBottom: 20 }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--red)' }}>⚠ {error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>

            {/* Register-only: Name */}
            {!isLogin && (
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required />
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" required />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Password *</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required minLength={6} />
            </div>

            {!isLogin && (
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Confirm Password *</label>
                <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" required />
              </div>
            )}

            {/* Patient extra fields */}
            {!isLogin && role === 'patient' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={labelStyle}>Age</label>
                    <input name="age" type="number" min="1" max="120" value={form.age} onChange={handleChange} placeholder="Your age" />
                  </div>
                  <div>
                    <label style={labelStyle}>Gender</label>
                    <select name="gender" value={form.gender} onChange={handleChange}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={labelStyle}>Phone</label>
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" />
                  </div>
                  <div>
                    <label style={labelStyle}>Blood Group</label>
                    <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                      {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Doctor extra fields */}
            {!isLogin && role === 'doctor' && (
              <>
                <div style={{ marginBottom: 14 }}>
                  <label style={labelStyle}>Department *</label>
                  <select name="department" value={form.department} onChange={handleChange} required>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={labelStyle}>Specialization *</label>
                  <input name="specialization" value={form.specialization} onChange={handleChange} placeholder="e.g. Heart Specialist" required />
                </div>
              </>
            )}

            {/* Receptionist extra fields */}
            {!isLogin && role === 'receptionist' && (
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Employee ID</label>
                <input name="employeeId" value={form.employeeId} onChange={handleChange} placeholder="e.g. EMP001" />
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px',
              background: config.color, color: '#000',
              fontFamily: 'var(--font-mono)', fontSize: 12,
              fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase',
              border: 'none', borderRadius: 4, cursor: 'pointer',
              marginTop: 8, transition: 'opacity 0.2s',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Please wait…' : isLogin ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontFamily: 'var(--font-mono)', fontSize: 10,
  letterSpacing: '0.15em', textTransform: 'uppercase',
  color: 'var(--text-muted)', marginBottom: 6,
};
