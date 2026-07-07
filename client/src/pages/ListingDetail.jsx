import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiPhone, FiGlobe, FiClock, FiHeart, FiShare2, FiChevronLeft, FiStar, FiMaximize2, FiX } from 'react-icons/fi';
import { listingAPI, reviewAPI, favoriteAPI } from '../services/api';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import MapView from '../components/MapView';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const PRICE_LABELS = { 1: '$', 2: '$$', 3: '$$$', 4: '$$$$' };
const FALLBACK = 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80';

const CATEGORY_IMAGES = {
  'restaurants': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
  'cafés': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80',
  'cafes': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&q=80',
  'takeout places': 'https://images.unsplash.com/photo-1562802378-063ec186a863?w=800&q=80',
  'doctors': 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80',
  'hospitals': 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80',
  'clinics': 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&q=80',
  'pharmacies': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&q=80',
  'tourist attractions': 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80',
  'grocery stores': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
  'banks': 'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=800&q=80',
};

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [reviewPage, setReviewPage] = useState(1);
  const [mapFullscreen, setMapFullscreen] = useState(false);
  const [reviewTotal, setReviewTotal] = useState(0);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [listingRes, reviewRes] = await Promise.all([
          listingAPI.getOne(id),
          reviewAPI.getForListing(id, { page: 1, limit: 5 }),
        ]);
        setListing(listingRes.data.listing);
        setReviews(reviewRes.data.reviews || []);
        setReviewTotal(reviewRes.data.pagination?.total || 0);

        if (user) {
          const favRes = await favoriteAPI.check(id);
          setSaved(favRes.data.saved);
        }
      } catch { toast.error('Failed to load listing.'); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [id, user]);

  const handleSave = async () => {
    if (!user) { toast.error('Please log in to save places.'); return; }
    try {
      const { data } = await favoriteAPI.toggle(id);
      setSaved(data.saved);
      toast.success(data.saved ? 'Saved!' : 'Removed from favorites');
    } catch { toast.error('Failed to update favorites.'); }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please log in to leave a review.'); return; }
    if (!reviewRating) { toast.error('Please select a rating.'); return; }
    setSubmitting(true);
    try {
      const { data } = await reviewAPI.create(id, { rating: reviewRating, comment: reviewText });
      setReviews((r) => [data.review, ...r]);
      setReviewTotal((t) => t + 1);
      setReviewText(''); setReviewRating(0);
      // Update listing rating
      setListing((l) => ({ ...l, ratingAverage: data.review.listing?.ratingAverage || l.ratingAverage }));
      toast.success('Review published!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review.');
    } finally { setSubmitting(false); }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewAPI.delete(reviewId);
      setReviews((r) => r.filter((rv) => rv.id !== reviewId));
      setReviewTotal((t) => t - 1);
      toast.success('Review deleted.');
    } catch { toast.error('Failed to delete review.'); }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: 64 }}>
        <div className="skeleton" style={{ height: 360 }} />
        <div className="container" style={{ paddingTop: 32 }}>
          <div className="skeleton" style={{ height: 32, width: '40%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 16, width: '30%' }} />
        </div>
      </div>
    );
  }

  if (!listing) return (
    <div style={{ paddingTop: 100, textAlign: 'center' }}>
      <p style={{ fontSize: 48 }}>😕</p>
      <p style={{ color: 'var(--color-text-muted)' }}>Listing not found.</p>
      <button onClick={() => navigate('/search')} className="btn btn-primary" style={{ marginTop: 20 }}>Browse Listings</button>
    </div>
  );

  const categoryFallback = CATEGORY_IMAGES[listing.category?.name?.toLowerCase()] || FALLBACK;
  const images = listing.images?.length > 0 ? listing.images : [{ imageUrl: categoryFallback }];
  const todayKey = DAYS[new Date().getDay()];

  return (
    <div style={{ paddingTop: 64, minHeight: '100vh' }}>
      {/* Back button */}
      <div className="container" style={{ paddingTop: 20, paddingBottom: 12 }}>
        <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
          <FiChevronLeft size={15} /> Back
        </button>
      </div>

      {/* ─── Image Gallery ──────────────────────────────────────────────────── */}
      <div style={{ position: 'relative', height: 400, overflow: 'hidden', background: 'var(--color-surface)' }}>
        <img
          src={images[activeImage]?.imageUrl || FALLBACK}
          alt={listing.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => { e.target.src = FALLBACK; }}
        />
        {/* Open/Closed overlay */}
        {listing.isOpen !== null && (
          <div style={{
            position: 'absolute', top: 20, left: 20,
            background: listing.isOpen ? 'rgba(34,197,94,0.9)' : 'rgba(239,68,68,0.9)',
            color: '#fff', fontSize: 13, fontWeight: 600, padding: '6px 14px',
            borderRadius: 999, backdropFilter: 'blur(8px)',
          }}>
            {listing.isOpen ? '● Open Now' : '○ Closed'}
          </div>
        )}
        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div style={{
            position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', gap: 8, background: 'rgba(0,0,0,0.5)', padding: '8px 12px',
            borderRadius: 12, backdropFilter: 'blur(8px)',
          }}>
            {images.slice(0, 6).map((img, i) => (
              <div
                key={i}
                onClick={() => setActiveImage(i)}
                style={{
                  width: 44, height: 44, borderRadius: 8, overflow: 'hidden',
                  cursor: 'pointer', border: i === activeImage ? '2px solid #F97316' : '2px solid transparent',
                  transition: 'border-color 0.2s',
                }}
              >
                <img src={img.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = FALLBACK; }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 80 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 40, alignItems: 'start' }}>
          {/* ─── Main Content ──────────────────────────────────────────────── */}
          <div>
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-teal">{listing.category?.icon} {listing.category?.name}</span>
                    <span className="badge badge-yellow">{PRICE_LABELS[listing.priceLevel]}</span>
                  </div>
                  <h1 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 900, marginBottom: 8 }}>{listing.name}</h1>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <StarRating rating={listing.ratingAverage} size={18} showValue />
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
                      {listing.reviewCount} review{listing.reviewCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={handleSave} className={`btn ${saved ? 'btn-primary' : 'btn-ghost'}`} style={{ gap: 6 }} id="save-listing-btn">
                    <FiHeart size={15} fill={saved ? '#fff' : 'none'} />
                    {saved ? 'Saved' : 'Save'}
                  </button>
                  <button onClick={() => navigator.share?.({ title: listing.name, url: window.location.href })} className="btn btn-ghost" style={{ gap: 6 }}>
                    <FiShare2 size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Description */}
            {listing.description && (
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>About</h2>
                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: 15 }}>{listing.description}</p>
              </div>
            )}

            {/* Reviews Section */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>Reviews ({reviewTotal})</h2>
              </div>

              {/* Write review form */}
              {user ? (
                <form onSubmit={handleSubmitReview} style={{
                  background: 'var(--color-surface-2)', borderRadius: 12,
                  border: '1px solid var(--color-border)', padding: 20, marginBottom: 20,
                }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Write a Review</h3>
                  <div style={{ marginBottom: 12 }}>
                    <label className="input-label">Your Rating</label>
                    <StarRating rating={reviewRating} onChange={setReviewRating} size={24} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Comment (optional)</label>
                    <textarea
                      id="review-comment"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your experience..."
                      rows={3}
                      className="input"
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  <button type="submit" disabled={submitting || !reviewRating} className="btn btn-primary btn-sm">
                    {submitting ? 'Publishing…' : 'Publish Review'}
                  </button>
                </form>
              ) : (
                <div style={{
                  background: 'var(--color-surface-2)', borderRadius: 12,
                  border: '1px solid var(--color-border)', padding: '16px 20px',
                  marginBottom: 20, textAlign: 'center',
                }}>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 10 }}>Log in to leave a review.</p>
                  <a href="/login" className="btn btn-primary btn-sm">Log In</a>
                </div>
              )}

              {/* Review list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reviews.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>No reviews yet. Be the first!</p>
                ) : (
                  reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      onDelete={handleDeleteReview}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ─── Sidebar Info ──────────────────────────────────────────────── */}
          <div style={{ position: 'sticky', top: 100 }}>
            <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Information</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <FiMapPin size={16} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    {(() => {
                      // De-duplicate parts and skip address if it's just the listing name
                      const rawAddress = listing.address === listing.name ? '' : listing.address;
                      const parts = [rawAddress, listing.city, listing.state, listing.country]
                        .filter(Boolean)
                        .map(s => s.trim())
                        // Remove consecutive duplicates (e.g. "Lucknow, Lucknow")
                        .filter((val, i, arr) => i === 0 || val.toLowerCase() !== arr[i - 1].toLowerCase());
                      return (
                        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.6, margin: 0 }}>
                          {parts.length > 0 ? parts.join(', ') : 'Address not available'}
                        </p>
                      );
                    })()}
                    {listing.zipCode && (
                      <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, opacity: 0.7 }}>
                        PIN: {listing.zipCode}
                      </p>
                    )}
                  </div>
                </div>


                {listing.phone && (
                  <a href={`tel:${listing.phone}`} style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none' }}>
                    <FiPhone size={16} color="var(--color-accent)" />
                    <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{listing.phone}</span>
                  </a>
                )}

                {listing.website && (
                  <a href={listing.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', gap: 12, alignItems: 'center', textDecoration: 'none' }}>
                    <FiGlobe size={16} color="var(--color-accent)" />
                    <span style={{ fontSize: 14, color: 'var(--color-accent)' }}>Visit Website</span>
                  </a>
                )}

                {listing.openingHours && (
                  <div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                      <FiClock size={16} color="var(--color-accent)" />
                      <span style={{ fontSize: 14, fontWeight: 600 }}>Opening Hours</span>
                    </div>
                    <div style={{ paddingLeft: 28, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {DAYS.map((day) => {
                        const hours = listing.openingHours[day];
                        const isToday = day === todayKey;
                        return (
                          <div key={day} style={{
                            display: 'flex', justifyContent: 'space-between',
                            fontSize: 13,
                            color: isToday ? 'var(--color-text)' : 'var(--color-text-muted)',
                            fontWeight: isToday ? 600 : 400,
                          }}>
                            <span>{DAY_LABELS[day].slice(0, 3)}</span>
                            <span>{hours || 'Closed'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Map */}
            <div style={{ position: 'relative', height: 240, borderRadius: 12, overflow: 'hidden' }}>
              <MapView
                listings={[listing]}
                center={{ lat: listing.latitude, lng: listing.longitude }}
                zoom={15}
                selectedId={listing.id}
              />
              {/* Fullscreen expand button */}
              <button
                onClick={() => setMapFullscreen(true)}
                title="View fullscreen map"
                style={{
                  position: 'absolute', bottom: 10, right: 10, zIndex: 1000,
                  width: 34, height: 34, borderRadius: 8,
                  background: 'rgba(11,17,32,0.85)', backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(249,115,22,0.85)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(11,17,32,0.85)'}
              >
                <FiMaximize2 size={15} />
              </button>
            </div>

            {/* Fullscreen Map Modal — rendered via portal into document.body
                so it escapes all ancestor stacking contexts (position:sticky, etc.) */}
            {mapFullscreen && createPortal(
              <div style={{ position: 'fixed', inset: 0, zIndex: 99999 }}>
                {/* Map fills full screen */}
                <div style={{ width: '100%', height: '100%' }}>
                  <MapView
                    listings={[listing]}
                    center={{ lat: listing.latitude, lng: listing.longitude }}
                    zoom={16}
                    selectedId={listing.id}
                  />
                </div>
                {/* Close button — sits in portal root, above everything */}
                <button
                  onClick={() => setMapFullscreen(false)}
                  title="Close fullscreen map (Esc)"
                  style={{
                    position: 'absolute', top: 16, right: 16,
                    zIndex: 99999,
                    width: 44, height: 44, borderRadius: 10,
                    background: 'rgba(11,17,32,0.92)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#fff', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.92)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(11,17,32,0.92)'}
                >
                  <FiX size={22} />
                </button>
              </div>,
              document.body
            )}

          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
