import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiNavigation, FiChevronRight, FiTrendingUp } from 'react-icons/fi';
import ListingCard from '../components/ListingCard';
import { searchAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { name: 'Restaurants',        icon: '🍽️' },
  { name: 'Doctors',            icon: '🩺' },
  { name: 'Cafés',              icon: '☕' },
  { name: 'Tourist Attractions',icon: '🏛️' },
  { name: 'Hospitals',          icon: '🏥' },
  { name: 'Pharmacies',         icon: '💊' },
  { name: 'Grocery Stores',     icon: '🛒' },
  { name: 'Banks',              icon: '🏦' },
  { name: 'Clinics',            icon: '🏨' },
  { name: 'Takeout Places',     icon: '🥡' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get geolocation
  const handleLocate = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success('Location detected!');
      },
      () => { setLocating(false); toast.error('Could not get location.'); }
    );
  };

  // Fetch recommendations
  useEffect(() => {
    const fetchRecs = async () => {
      setLoading(true);
      try {
        const params = { limit: 12, radius: 50 };
        if (location) { params.lat = location.lat; params.lng = location.lng; }
        const { data } = await searchAPI.recommendations(params);
        setRecommendations(data.listings || []);
      } catch { setRecommendations([]); }
      finally { setLoading(false); }
    };
    fetchRecs();
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div style={{ minHeight: '100vh', paddingTop: 64 }}>
      {/* ─── Hero ──────────────────────────────────────────────────────────── */}
      <section style={{
        minHeight: '88vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', position: 'relative',
        padding: '80px 24px 60px', textAlign: 'center',
        background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(249,115,22,0.08) 0%, transparent 70%)',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(249,115,22,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '5%', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Pill badge */}
        <div className="badge badge-orange" style={{ marginBottom: 20, padding: '6px 16px', fontSize: 12 }}>
          🌍 Discover your city like never before
        </div>

        <h1 style={{ fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20, maxWidth: 800 }}>
          Find Trusted Places
          <br />
          <span className="gradient-text">Near You</span>
        </h1>

        <p style={{ fontSize: 'clamp(15px, 2vw, 18px)', color: 'var(--color-text-muted)', maxWidth: 560, marginBottom: 40, lineHeight: 1.7 }}>
          Personalized recommendations for doctors, restaurants, attractions and more — wherever you are.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ width: '100%', maxWidth: 640, position: 'relative' }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'var(--color-surface)', borderRadius: 16,
            border: '1px solid var(--color-border)', padding: '6px 6px 6px 20px',
            boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
            onFocus={() => {}}
          >
            <FiSearch size={18} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
            <input
              id="hero-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants, doctors, attractions..."
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--color-text)', fontSize: 15, padding: '8px 12px',
                fontFamily: 'inherit',
              }}
            />
            <button
              type="button"
              onClick={handleLocate}
              disabled={locating}
              className="btn btn-ghost btn-sm"
              style={{ marginRight: 6, gap: 6, flexShrink: 0 }}
              title="Use my location"
            >
              <FiNavigation size={14} color={location ? 'var(--color-accent)' : undefined} />
              {locating ? 'Locating…' : location ? 'Located' : 'Near me'}
            </button>
            <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
              Search
            </button>
          </div>
        </form>

        {/* Quick category chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 24, maxWidth: 600 }}>
          {['Restaurants', 'Doctors', 'Cafés', 'Attractions'].map((cat) => (
            <button
              key={cat}
              onClick={() => navigate(`/search?category=${encodeURIComponent(cat)}`)}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 999 }}
            >
              {CATEGORIES.find(c => c.name.includes(cat))?.icon} {cat}
            </button>
          ))}
        </div>
      </section>

      {/* ─── Categories Grid ───────────────────────────────────────────────── */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <p className="section-subtitle">Discover trusted places across every category</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => navigate(`/search?category=${encodeURIComponent(cat.name)}`)}
                className="card"
                style={{
                  padding: '20px 12px', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 8, border: 'none', cursor: 'pointer',
                  textAlign: 'center', background: 'var(--color-surface)',
                }}
              >
                <span style={{ fontSize: 28 }}>{cat.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text)' }}>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Recommendations Feed ──────────────────────────────────────────── */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiTrendingUp style={{ color: 'var(--color-accent)' }} />
              {user ? 'Recommended for You' : 'Top Picks'}
            </h2>
            <button onClick={() => navigate('/search')} className="btn btn-ghost btn-sm" style={{ gap: 4 }}>
              View all <FiChevronRight size={14} />
            </button>
          </div>
          <p className="section-subtitle">
            {user ? 'Personalized to your tastes and location' : 'Highest-rated places near you'}
          </p>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i} style={{ borderRadius: 16, overflow: 'hidden' }}>
                  <div className="skeleton" style={{ height: 180 }} />
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="skeleton" style={{ height: 16, width: '60%' }} />
                    <div className="skeleton" style={{ height: 14, width: '80%' }} />
                    <div className="skeleton" style={{ height: 12, width: '40%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
              <p style={{ fontSize: 48, marginBottom: 12 }}>🔍</p>
              <p>No listings found yet. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {recommendations.map((listing) => (
                <ListingCard key={listing.id} listing={listing} showLabels />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── CTA Banner ────────────────────────────────────────────────────── */}
      {!user && (
        <section style={{ padding: '0 0 80px' }}>
          <div className="container">
            <div style={{
              borderRadius: 20, padding: '48px 40px', textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(13,148,136,0.15))',
              border: '1px solid rgba(249,115,22,0.2)',
              position: 'relative', overflow: 'hidden',
            }}>
              <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>
                Get Personalized Recommendations
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 15, marginBottom: 28, maxWidth: 440, margin: '0 auto 28px' }}>
                Create a free account to save your preferences and get recommendations tailored just for you.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a href="/register" className="btn btn-primary btn-lg">Get Started Free</a>
                <a href="/search" className="btn btn-secondary btn-lg">Explore First</a>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
