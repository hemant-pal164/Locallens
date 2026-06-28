import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { FiTrash2, FiSearch, FiUser, FiMail } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getUsers({ q, page, limit: 15 });
      setUsers(data.users);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [q, page]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This is irreversible.`)) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers((u) => u.filter((x) => x.id !== id));
      setTotal((t) => t - 1);
      toast.success('User deleted.');
    } catch { toast.error('Failed to delete user.'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Users</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{total} total users</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '0 12px', minWidth: 240 }}>
          <FiSearch size={14} color="var(--color-text-muted)" />
          <input
            id="users-search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search users..."
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--color-text)', fontSize: 13, padding: '9px 0', fontFamily: 'inherit', width: '100%' }}
          />
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8, borderRadius: 8 }} />)}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                {['Name', 'Email', 'Reviews', 'Favorites', 'Joined', ''].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-surface-2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: u.profileImage ? `url(${u.profileImage}) center/cover` : 'linear-gradient(135deg, #F97316, #EA580C)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontSize: 12, fontWeight: 700,
                      }}>
                        {!u.profileImage && u.name.charAt(0)}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>{u._count?.reviews || 0}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>{u._count?.favorites || 0}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => handleDelete(u.id, u.name)} className="btn btn-danger btn-sm" style={{ padding: '5px 10px' }}>
                      <FiTrash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '16px', borderTop: '1px solid var(--color-border)' }}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm">← Prev</button>
            <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>Page {page} of {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
