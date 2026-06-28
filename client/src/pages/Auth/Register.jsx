import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiMapPin } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to LocalLens.');
      navigate('/profile?onboarding=true');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(249,115,22,0.06) 0%, transparent 70%)',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #F97316, #EA580C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiMapPin size={20} color="#fff" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800 }}>Local<span className="gradient-text">Lens</span></span>
          </Link>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 20, marginBottom: 6 }}>Create Account</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Start discovering trusted local places</p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: '28px 28px' }}>
          <div className="input-group">
            <label htmlFor="reg-name" className="input-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <FiUser size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input id="reg-name" type="text" value={form.name} onChange={set('name')} placeholder="Your full name" required className="input" style={{ paddingLeft: 38 }} />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="reg-email" className="input-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <FiMail size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input id="reg-email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required className="input" style={{ paddingLeft: 38 }} />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="reg-password" className="input-label">Password</label>
            <div style={{ position: 'relative' }}>
              <FiLock size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input id="reg-password" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Min. 8 characters" required className="input" style={{ paddingLeft: 38, paddingRight: 42 }} />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            {form.password.length > 0 && (
              <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                {[1,2,3,4].map((i) => (
                  <div key={i} style={{
                    flex: 1, height: 3, borderRadius: 2,
                    background: form.password.length >= i * 2
                      ? i <= 2 ? '#F97316' : '#0D9488'
                      : 'var(--color-border)',
                    transition: 'background 0.3s',
                  }} />
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: 15, marginTop: 8 }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--color-text-muted)', fontSize: 13 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
