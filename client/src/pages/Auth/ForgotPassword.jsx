import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { FiMail, FiMapPin, FiLock, FiEye, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token');

  // ─── Forgot flow ─────────────────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };

  // ─── Reset flow ──────────────────────────────────────────────────────────
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match.'); return; }
    if (password.length < 8) { toast.error('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(resetToken, password);
      setResetDone(true);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed. Token may have expired.');
    } finally { setLoading(false); }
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
        </div>

        <div className="card" style={{ padding: '28px' }}>
          {resetToken ? (
            resetDone ? (
              <div style={{ textAlign: 'center' }}>
                <FiCheckCircle size={48} color="var(--color-accent)" style={{ marginBottom: 16 }} />
                <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Password Reset!</h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 20 }}>Your password has been updated successfully.</p>
                <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex' }}>Sign In</Link>
              </div>
            ) : (
              <>
                <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Set New Password</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 20 }}>Enter your new password below.</p>
                <form onSubmit={handleReset}>
                  <div className="input-group">
                    <label htmlFor="new-password" className="input-label">New Password</label>
                    <div style={{ position: 'relative' }}>
                      <FiLock size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                      <input id="new-password" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 characters" required className="input" style={{ paddingLeft: 38, paddingRight: 42 }} />
                      <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                        {showPw ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                      </button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label htmlFor="confirm-password" className="input-label">Confirm Password</label>
                    <div style={{ position: 'relative' }}>
                      <FiLock size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                      <input id="confirm-password" type={showPw ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password" required className="input" style={{ paddingLeft: 38 }} />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                    {loading ? 'Resetting…' : 'Reset Password'}
                  </button>
                </form>
              </>
            )
          ) : sent ? (
            <div style={{ textAlign: 'center' }}>
              <FiMail size={48} color="var(--color-accent)" style={{ marginBottom: 16 }} />
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Check Your Inbox</h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 20 }}>
                If <strong>{email}</strong> is registered, you'll receive a reset link shortly. Check your spam folder if you don't see it.
              </p>
              <Link to="/login" style={{ color: 'var(--color-accent)', fontSize: 14, textDecoration: 'none' }}>← Back to Login</Link>
            </div>
          ) : (
            <>
              <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Forgot Password?</h1>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 20 }}>Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleForgot}>
                <div className="input-group">
                  <label htmlFor="forgot-email" className="input-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <FiMail size={15} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                    <input id="forgot-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="input" style={{ paddingLeft: 38 }} />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  {loading ? 'Sending…' : 'Send Reset Link'}
                </button>
              </form>
              <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--color-text-muted)' }}>
                <Link to="/login" style={{ color: 'var(--color-accent)', textDecoration: 'none' }}>← Back to Login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
