import { FiMapPin, FiTwitter, FiInstagram, FiGithub } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border)',
      padding: '48px 0 24px',
      marginTop: 80,
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 40 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 7,
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <FiMapPin size={13} color="#fff" />
              </div>
              <span style={{ fontWeight: 800, fontSize: 16 }}>
                Local<span className="gradient-text">Lens</span>
              </span>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, lineHeight: 1.7 }}>
              Your trusted guide to discovering the best local places — doctors, restaurants, attractions and more.
            </p>
          </div>

          {/* Discover */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: 'var(--color-text)' }}>Discover</h4>
            {[
              { to: '/search?category=Restaurants', label: 'Restaurants' },
              { to: '/search?category=Doctors', label: 'Doctors' },
              { to: '/search?category=Tourist Attractions', label: 'Tourist Attractions' },
              { to: '/search?category=Cafés', label: 'Cafés' },
            ].map(({ to, label }) => (
              <Link key={label} to={to} style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 8, textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
                onMouseOut={e => e.target.style.color = 'var(--color-text-muted)'}
              >{label}</Link>
            ))}
          </div>

          {/* Account */}
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: 'var(--color-text)' }}>Account</h4>
            {[
              { to: '/register', label: 'Create Account' },
              { to: '/login', label: 'Log In' },
              { to: '/profile', label: 'My Profile' },
              { to: '/favorites', label: 'Saved Places' },
            ].map(({ to, label }) => (
              <Link key={label} to={to} style={{ display: 'block', color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 8, textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
                onMouseOut={e => e.target.style.color = 'var(--color-text-muted)'}
              >{label}</Link>
            ))}
          </div>
        </div>

        <div className="divider" style={{ margin: '0 0 20px' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
            © {new Date().getFullYear()} LocalLens. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            {[FiTwitter, FiInstagram, FiGithub].map((Icon, i) => (
              <a key={i} href="#" style={{
                color: 'var(--color-text-muted)', transition: 'color 0.2s',
                display: 'flex', alignItems: 'center',
              }}
                onMouseOver={e => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseOut={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
