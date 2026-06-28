import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { adminAPI } from '../../services/api';
import { FiUsers, FiGrid, FiStar, FiTag, FiTrendingUp, FiLogOut, FiMapPin } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiTrendingUp },
  { to: '/admin/listings', label: 'Listings', icon: FiGrid },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/reviews', label: 'Reviews', icon: FiStar },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
];

export function AdminLayout({ children }) {
  const { admin, adminLogout } = useAdminAuth();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 100,
      }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg, #F97316, #EA580C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiMapPin size={13} color="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 14 }}>LocalLens <span style={{ color: 'var(--color-accent)', fontSize: 11 }}>Admin</span></span>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {ADMIN_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 8, textDecoration: 'none',
                color: 'var(--color-text-muted)', fontSize: 13, fontWeight: 500,
                transition: 'all 0.15s',
                marginBottom: 2,
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = 'var(--color-surface-2)'; e.currentTarget.style.color = 'var(--color-text)'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
            >
              <Icon size={15} /> {label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ padding: '8px 12px', fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
            Signed in as<br /><strong style={{ color: 'var(--color-text)' }}>{admin?.name}</strong>
          </div>
          <button
            onClick={adminLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, width: '100%',
              padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--color-text-muted)', fontSize: 13, fontFamily: 'inherit',
              borderRadius: 8, transition: 'all 0.15s',
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(220,38,38,0.1)'; e.currentTarget.style.color = '#DC2626'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}
          >
            <FiLogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 220, flex: 1, padding: '32px 32px', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(({ data }) => setStats(data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = stats ? [
    { label: 'Total Users', value: stats.stats.users, icon: FiUsers, color: '#60A5FA' },
    { label: 'Listings', value: stats.stats.listings, icon: FiGrid, color: '#F97316' },
    { label: 'Reviews', value: stats.stats.reviews, icon: FiStar, color: '#FBBF24' },
    { label: 'Categories', value: stats.stats.categories, icon: FiTag, color: '#0D9488' },
    { label: 'Weekly Interactions', value: stats.stats.weeklyInteractions, icon: FiTrendingUp, color: '#EC4899' },
  ] : [];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 28 }}>Platform overview</p>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
          {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 12 }} />)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
          {STAT_CARDS.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>{label}</p>
                <Icon size={16} color={color} />
              </div>
              <p style={{ fontSize: 28, fontWeight: 800, color }}>{value.toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Recent Users */}
          <div className="card" style={{ padding: '20px' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Users</h2>
            {stats.recentUsers.map((u) => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{u.email}</p>
                </div>
                <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}</p>
              </div>
            ))}
          </div>

          {/* Recent Reviews */}
          <div className="card" style={{ padding: '20px' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Reviews</h2>
            {stats.recentReviews.map((r) => (
              <div key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{r.user.name}</p>
                  <span style={{ fontSize: 12, color: '#FBBF24' }}>{'★'.repeat(r.rating)}</span>
                </div>
                <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>on <em>{r.listing.name}</em></p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
