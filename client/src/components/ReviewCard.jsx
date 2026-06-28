import { formatDistanceToNow } from 'date-fns';
import StarRating from './StarRating';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function ReviewCard({ review, onDelete, onEdit }) {
  const { user } = useAuth();
  const isOwner = user?.id === review.userId;
  const initials = review.user?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <div style={{
      background: 'var(--color-surface-2)', borderRadius: 12,
      border: '1px solid var(--color-border)', padding: '16px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Avatar */}
          <div style={{
            width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
            background: review.user?.profileImage
              ? `url(${review.user.profileImage}) center/cover`
              : 'linear-gradient(135deg, #F97316, #EA580C)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 15,
          }}>
            {!review.user?.profileImage && initials}
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-text)' }}>{review.user?.name || 'User'}</p>
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarRating rating={review.rating} size={14} />
          {isOwner && (
            <div style={{ display: 'flex', gap: 4 }}>
              {onEdit && (
                <button onClick={() => onEdit(review)} className="btn btn-ghost btn-sm" style={{ padding: '4px 8px' }}>
                  <FiEdit2 size={13} />
                </button>
              )}
              {onDelete && (
                <button onClick={() => onDelete(review.id)} className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }}>
                  <FiTrash2 size={13} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {review.comment && (
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{review.comment}</p>
      )}
    </div>
  );
}
