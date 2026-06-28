import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { FiTrash2, FiEdit2, FiSearch, FiPlus, FiX, FiStar } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getReviews({ page, limit: 15 });
      setReviews(data.reviews);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await adminAPI.deleteReview(id);
      setReviews((r) => r.filter((x) => x.id !== id));
      setTotal((t) => t - 1);
      toast.success('Review deleted.');
    } catch { toast.error('Failed to delete review.'); }
  };

  const STARS = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Reviews</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{total} total reviews</p>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 8, borderRadius: 8 }} />)}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                {['User', 'Listing', 'Rating', 'Comment', 'Date', ''].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-surface-2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{r.user?.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.listing?.name}</td>
                  <td style={{ padding: '12px 16px', color: '#FBBF24', letterSpacing: 1 }}>{STARS(r.rating)}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.comment || '—'}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => handleDelete(r.id)} className="btn btn-danger btn-sm" style={{ padding: '5px 10px' }}>
                      <FiTrash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: 16, borderTop: '1px solid var(--color-border)' }}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm">← Prev</button>
            <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>Page {page} of {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-ghost btn-sm">Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
