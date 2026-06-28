import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FiHeart, FiMapPin, FiDollarSign } from 'react-icons/fi';
import StarRating from './StarRating';
import RecommendationBadge from './RecommendationBadge';
import { useAuth } from '../context/AuthContext';
import { favoriteAPI } from '../services/api';
import toast from 'react-hot-toast';

const PRICE_LABELS = { 1: '$', 2: '$$', 3: '$$$', 4: '$$$$' };

// Category-specific fallback images (Unsplash, 600px wide)
const CATEGORY_IMAGES = {
  'restaurants':          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
  'restaurant':           'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
  'cafés':                'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80',
  'cafes':                'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80',
  'café':                 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80',
  'cafe':                 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&q=80',
  'takeout places':       'https://images.unsplash.com/photo-1562802378-063ec186a863?w=600&q=80',
  'takeout':              'https://images.unsplash.com/photo-1562802378-063ec186a863?w=600&q=80',
  'fast food':            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
  'doctors':              'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&q=80',
  'doctor':               'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&q=80',
  'hospitals':            'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=80',
  'hospital':             'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=80',
  'clinics':              'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=600&q=80',
  'clinic':               'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=600&q=80',
  'pharmacies':           'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&q=80',
  'pharmacy':             'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&q=80',
  'tourist attractions':  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80',
  'tourist attraction':   'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80',
  'attractions':          'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80',
  'grocery stores':       'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
  'grocery store':        'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
  'grocery':              'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
  'supermarket':          'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
  'banks':                'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=600&q=80',
  'bank':                 'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=600&q=80',
  'atm':                  'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=600&q=80',
};

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=80';

function getCategoryImage(categoryName) {
  if (!categoryName) return FALLBACK_IMAGE;
  return CATEGORY_IMAGES[categoryName.toLowerCase()] || FALLBACK_IMAGE;
}

export default function ListingCard({ listing, showLabels = false }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const image = listing.images?.[0]?.imageUrl || getCategoryImage(listing.category?.name);
  const isOpen = listing.isOpen;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please log in to save places.'); return; }
    setSaving(true);
    try {
      const { data } = await favoriteAPI.toggle(listing.id);
      setSaved(data.saved);
      toast.success(data.saved ? 'Saved to favorites!' : 'Removed from favorites');
    } catch {
      toast.error('Failed to update favorites.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Link to={`/listings/${listing.id}`} style={{ textDecoration: 'none' }}>
      <div className="card fade-in" style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Image */}
        <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
          <img
            src={image}
            alt={listing.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
          />

          {/* Open/Closed Badge */}
          {isOpen !== null && (
            <div style={{
              position: 'absolute', top: 10, left: 10,
              background: isOpen ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)',
              color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 8px',
              borderRadius: 999, backdropFilter: 'blur(8px)',
            }}>
              {isOpen ? '● Open' : '○ Closed'}
            </div>
          )}

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              position: 'absolute', top: 10, right: 10,
              width: 34, height: 34, borderRadius: '50%',
              background: 'rgba(11, 17, 32, 0.7)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: saved ? '#F97316' : '#fff',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
            }}
            id={`save-btn-${listing.id}`}
          >
            <FiHeart size={15} fill={saved ? '#F97316' : 'none'} />
          </button>

          {/* Price Level */}
          <div style={{
            position: 'absolute', bottom: 10, right: 10,
            background: 'rgba(11, 17, 32, 0.75)', backdropFilter: 'blur(8px)',
            color: '#FBBF24', fontSize: 12, fontWeight: 700, padding: '2px 8px',
            borderRadius: 6,
          }}>
            {PRICE_LABELS[listing.priceLevel] || '$$'}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {/* Category */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="badge badge-teal" style={{ fontSize: 10 }}>
              {listing.category?.icon} {listing.category?.name}
            </span>
            {listing.distanceKm !== undefined && listing.distanceKm !== null && (
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                <FiMapPin size={11} /> {listing.distanceKm < 1 ? `${(listing.distanceKm * 1000).toFixed(0)}m` : `${listing.distanceKm.toFixed(1)}km`}
              </span>
            )}
          </div>

          {/* Name */}
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.3 }}>
            {listing.name}
          </h3>

          {/* Location */}
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <FiMapPin size={11} /> {listing.city}, {listing.state}
          </p>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
            <StarRating rating={listing.ratingAverage} size={13} />
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              {listing.ratingAverage > 0 ? listing.ratingAverage.toFixed(1) : 'New'}
              {listing.reviewCount > 0 && ` (${listing.reviewCount})`}
            </span>
          </div>

          {/* Recommendation labels */}
          {showLabels && listing.recommendationLabels?.length > 0 && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
              {listing.recommendationLabels.map((label) => (
                <RecommendationBadge key={label} label={label} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
