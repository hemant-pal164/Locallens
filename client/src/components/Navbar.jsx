import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FiSearch, FiMapPin, FiHeart, FiUser, FiLogOut, FiMenu, FiX, FiShield
} from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(!!localStorage.getItem('adminToken'));

  // Re-check admin token whenever location changes (e.g. after admin login/logout)
  useEffect(() => {
    setIsAdmin(!!localStorage.getItem('adminToken'));
  }, [location]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        transition: 'all 0.3s ease',
        background: scrolled ? 'rgba(11, 17, 32, 0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(31, 45, 71, 0.8)' : 'none',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FiMapPin size={16} color="#fff" />
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--color-text)' }}>
            Local<span className="gradient-text">Lens</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
          <Link to="/search" className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
            <FiSearch size={15} /> Explore
          </Link>
          {user ? (
            <>
              <Link to="/favorites" className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
                <FiHeart size={15} /> Saved
              </Link>
              <Link to="/profile" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: user.profileImage ? `url(${user.profileImage}) center/cover` : 'linear-gradient(135deg, #F97316, #EA580C)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', border: '2px solid rgba(249, 115, 22, 0.3)',
                }}>
                  {!user.profileImage && <FiUser size={16} color="#fff" />}
                </div>
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
                <FiLogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}

          {/* Admin Portal button — always visible, routes to dashboard or login */}
          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            className="btn btn-sm"
            style={{
              gap: 6,
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.4)',
              color: '#A78BFA',
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 12,
              transition: 'all 0.2s',
            }}
            id="admin-portal-btn"
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.3)'; e.currentTarget.style.borderColor = '#A78BFA'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.15)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)'; }}
          >
            <FiShield size={13} />
            {isAdmin ? 'Admin Panel' : 'Admin'}
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="btn btn-ghost btn-sm mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'none' }}
          id="mobile-menu-toggle"
        >
          {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
          padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <Link to="/search" className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 8 }}>
            <FiSearch size={16} /> Explore
          </Link>
          {user ? (
            <>
              <Link to="/favorites" className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 8 }}>
                <FiHeart size={16} /> Saved
              </Link>
              <Link to="/profile" className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 8 }}>
                <FiUser size={16} /> Profile
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 8 }}>
                <FiLogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
          {/* Admin Portal — mobile */}
          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', borderRadius: 10, textDecoration: 'none',
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.4)',
              color: '#A78BFA', fontWeight: 600, fontSize: 14,
            }}
          >
            <FiShield size={16} />
            {isAdmin ? 'Admin Panel' : 'Admin Portal'}
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          #mobile-menu-toggle { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
