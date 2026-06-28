import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FiSearch, FiFilter, FiMap, FiGrid, FiX, FiNavigation } from 'react-icons/fi';
import ListingCard from '../components/ListingCard';
import MapView from '../components/MapView';
import { searchAPI, listingAPI } from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Restaurants', 'Doctors', 'Cafés', 'Tourist Attractions', 'Hospitals',
  'Pharmacies', 'Grocery Stores', 'Banks', 'Clinics', 'Takeout Places',
];

const RATING_OPTIONS = [
  { label: 'Any', value: '' },
  { label: '4+ Stars', value: '4' },
  { label: '3+ Stars', value: '3' },
  { label: '2+ Stars', value: '2' },
];

const PRICE_OPTIONS = [
  { label: 'Any', value: '' },
  { label: '$', value: '1' },
  { label: '$$', value: '2' },
  { label: '$$$', value: '3' },
  { label: '$$$$', value: '4' },
];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [showFilters, setShowFilters] = useState(false);
  const [location, setLocation] = useState(null);

  // Filters
  const [filters, setFilters] = useState({
    category: params.get('category') || '',
    minRating: '',
    priceLevel: '',
    openNow: false,
  });

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const searchParams = {
        q: query,
        ...(filters.category && { category: filters.category }),
        ...(filters.minRating && { minRating: filters.minRating }),
        ...(filters.priceLevel && { priceLevel: filters.priceLevel }),
        ...(filters.openNow && { openNow: 'true' }),
        ...(location && { lat: location.lat, lng: location.lng }),
        page,
        limit: 12,
      };

      const { data } = await searchAPI.search(searchParams);
      setListings(data.listings || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch { setListings([]); }
    finally { setLoading(false); }
  }, [query, filters, location, page]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleLocate = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); toast.success('Location detected!'); },
      () => toast.error('Could not get location.')
    );
  };

  const clearFilters = () => {
    setFilters({ category: '', minRating: '', priceLevel: '', openNow: false });
    setPage(1);
  };

  const activeFilterCount = [filters.category, filters.minRating, filters.priceLevel, filters.openNow].filter(Boolean).length;

  return (
    <div style={{ minHeight: '100vh', paddingTop: 64 }}>
      {/* ─── Search Header ─────────────────────────────────────────────────── */}
      <div style={{
        position: 'sticky', top: 64, zIndex: 50,
        background: 'rgba(11, 17, 32, 0.95)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--color-border)', padding: '12px 0',
      }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Search input */}
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', gap: 10,
              background: 'var(--color-surface)', borderRadius: 12,
              border: '1px solid var(--color-border)', padding: '0 16px',
            }}>
              <FiSearch size={16} color="var(--color-text-muted)" />
              <input
                id="search-input"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search places, categories, cuisines..."
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: 'var(--color-text)', fontSize: 14, padding: '10px 0', fontFamily: 'inherit',
                }}
              />
              {query && (
                <button onClick={() => { setQuery(''); setPage(1); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                  <FiX size={14} />
                </button>
              )}
            </div>

            {/* Locate */}
            <button onClick={handleLocate} className="btn btn-ghost btn-sm" style={{ gap: 6, flexShrink: 0 }}>
              <FiNavigation size={14} color={location ? 'var(--color-accent)' : undefined} />
              <span style={{ display: 'none' }} className="hide-mobile">Near me</span>
            </button>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn btn-sm ${activeFilterCount > 0 ? 'btn-primary' : 'btn-ghost'}`}
              style={{ gap: 6, flexShrink: 0 }}
              id="filter-toggle"
            >
              <FiFilter size={14} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            {/* View toggle */}
            <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
              <button onClick={() => setViewMode('grid')} className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '7px 10px' }}>
                <FiGrid size={14} />
              </button>
              <button onClick={() => setViewMode('map')} className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '7px 10px' }}>
                <FiMap size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
        {/* ─── Filter Panel ──────────────────────────────────────────────── */}
        {showFilters && (
          <div className="card fade-in" style={{ padding: '20px 24px', marginBottom: 20 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-end' }}>
              {/* Category */}
              <div style={{ minWidth: 180, flex: '1 1 180px' }}>
                <label className="input-label">Category</label>
                <select
                  id="filter-category"
                  value={filters.category}
                  onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                  className="input"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Rating */}
              <div style={{ minWidth: 140, flex: '1 1 140px' }}>
                <label className="input-label">Minimum Rating</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {RATING_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFilters((f) => ({ ...f, minRating: opt.value }))}
                      className={`btn btn-sm ${filters.minRating === opt.value ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ flex: 1, fontSize: 12 }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div style={{ minWidth: 140, flex: '1 1 140px' }}>
                <label className="input-label">Price Level</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {PRICE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setFilters((f) => ({ ...f, priceLevel: opt.value }))}
                      className={`btn btn-sm ${filters.priceLevel === opt.value ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ flex: 1, fontSize: 12 }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Open Now */}
              <div>
                <label className="input-label">Status</label>
                <button
                  onClick={() => setFilters((f) => ({ ...f, openNow: !f.openNow }))}
                  className={`btn btn-sm ${filters.openNow ? 'btn-teal' : 'btn-ghost'}`}
                  style={{ gap: 6 }}
                  id="open-now-toggle"
                >
                  {filters.openNow ? '● Open Now' : '○ Any Status'}
                </button>
              </div>

              {/* Clear */}
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="btn btn-ghost btn-sm" style={{ gap: 4 }}>
                  <FiX size={13} /> Clear all
                </button>
              )}
            </div>
          </div>
        )}

        {/* ─── Results count ─────────────────────────────────────────────── */}
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            {loading ? 'Searching…' : `${total} place${total !== 1 ? 's' : ''} found`}
            {query && <> for "<strong style={{ color: 'var(--color-text)' }}>{query}</strong>"</>}
          </p>
        </div>

        {/* ─── Grid / Map ────────────────────────────────────────────────── */}
        {viewMode === 'map' ? (
          loading ? (
            <div style={{ height: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-surface)', borderRadius: 16, border: '1px solid var(--color-border)' }}>
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>🗺️</p>
                <p>Loading map…</p>
              </div>
            </div>
          ) : listings.length === 0 ? (
            <div style={{ height: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-surface)', borderRadius: 16, border: '1px solid var(--color-border)' }}>
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>📍</p>
                <p>No places found. Try adjusting your search.</p>
              </div>
            </div>
          ) : (
            <div style={{ height: '65vh', minHeight: 400, width: '100%', borderRadius: 16, overflow: 'hidden' }}>
              <MapView key={viewMode} listings={listings} />
            </div>
          )
        ) : loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {Array(9).fill(0).map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: 180 }} />
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 16, width: '60%' }} />
                  <div className="skeleton" style={{ height: 14, width: '80%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--color-text-muted)' }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
            <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No results found</p>
            <p style={{ fontSize: 14 }}>Try adjusting your search or clearing filters.</p>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="btn btn-primary" style={{ marginTop: 20 }}>Clear Filters</button>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn btn-ghost btn-sm"
                >← Prev</button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, page - 2) + i;
                  if (pageNum > totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`btn btn-sm ${page === pageNum ? 'btn-primary' : 'btn-ghost'}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn btn-ghost btn-sm"
                >Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
