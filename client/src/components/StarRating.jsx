import { FiStar } from 'react-icons/fi';

/**
 * StarRating component
 * @param {number} rating - current rating value (0-5)
 * @param {function} onChange - if provided, renders interactive stars
 * @param {number} size - star icon size
 * @param {boolean} showValue - show numeric value next to stars
 */
export default function StarRating({ rating = 0, onChange, size = 16, showValue = false }) {
  const interactive = !!onChange;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <div style={{ display: 'flex', gap: 2 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => interactive && onChange(star)}
            style={{
              cursor: interactive ? 'pointer' : 'default',
              color: star <= Math.round(rating) ? 'var(--color-star)' : 'var(--color-border)',
              transition: 'color 0.15s, transform 0.15s',
              display: 'inline-flex',
            }}
            onMouseOver={(e) => {
              if (interactive) e.currentTarget.style.transform = 'scale(1.2)';
            }}
            onMouseOut={(e) => {
              if (interactive) e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <FiStar
              size={size}
              fill={star <= Math.round(rating) ? 'var(--color-star)' : 'none'}
              stroke={star <= Math.round(rating) ? 'var(--color-star)' : 'var(--color-border)'}
            />
          </span>
        ))}
      </div>
      {showValue && (
        <span style={{ fontSize: size - 2, fontWeight: 600, color: 'var(--color-text-muted)' }}>
          {rating > 0 ? rating.toFixed(1) : 'New'}
        </span>
      )}
    </div>
  );
}
