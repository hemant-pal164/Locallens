import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import ListingCard from '../components/ListingCard';
import { FiUser, FiEdit2, FiHeart, FiSettings, FiCamera, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CUISINES = ['Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'Thai', 'American', 'Mediterranean', 'French', 'Korean'];
const DIETARY = ['Vegetarian', 'Vegan', 'Halal', 'Kosher', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'];
const MEDICAL = ['General Practice', 'Cardiology', 'Dermatology', 'Orthopedics', 'Pediatrics', 'Dentistry', 'Ophthalmology'];

const TABS = [
  { id: 'profile', label: 'Profile', icon: FiUser },
  { id: 'preferences', label: 'Preferences', icon: FiSettings },
  { id: 'favorites', label: 'Saved Places', icon: FiHeart },
];

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('onboarding') ? 'preferences' : 'profile');

  // Profile state
  const [profile, setProfile] = useState({ name: user?.name || '' });
  const [profileLoading, setProfileLoading] = useState(false);

  // Preferences
  const [prefs, setPrefs] = useState(null);
  const [prefsLoading, setPrefsLoading] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);

  // Favorites
  const [favorites, setFavorites] = useState([]);
  const [favLoading, setFavLoading] = useState(false);
  const [favPage, setFavPage] = useState(1);
  const [favTotal, setFavTotal] = useState(0);
  const [favTotalPages, setFavTotalPages] = useState(1);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    setProfile({ name: user.name });
  }, [user, navigate]);

  useEffect(() => {
    if (tab === 'preferences' && !prefs) {
      setPrefsLoading(true);
      userAPI.getPreferences().then(({ data }) => {
        setPrefs(data.preference || {
          preferredCuisines: [], budgetRange: '', maxDistanceKm: 5,
          dietaryPreferences: [], medicalPreferences: [],
        });
      }).catch(() => {}).finally(() => setPrefsLoading(false));
    }
  }, [tab]);

  useEffect(() => {
    if (tab === 'favorites') {
      setFavLoading(true);
      userAPI.getFavorites({ page: favPage, limit: 12 }).then(({ data }) => {
        setFavorites(data.favorites || []);
        setFavTotal(data.pagination?.total || 0);
        setFavTotalPages(data.pagination?.totalPages || 1);
      }).catch(() => {}).finally(() => setFavLoading(false));
    }
  }, [tab, favPage]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const formData = new FormData(e.target);
      const { data } = await userAPI.updateProfile(formData);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile.'); }
    finally { setProfileLoading(false); }
  };

  const handlePrefsSave = async () => {
    setPrefsSaving(true);
    try {
      await userAPI.updatePreferences(prefs);
      toast.success('Preferences saved!');
    } catch { toast.error('Failed to save preferences.'); }
    finally { setPrefsSaving(false); }
  };

  const toggleArrayPref = (field, value) => {
    setPrefs((p) => ({
      ...p,
      [field]: p[field]?.includes(value)
        ? p[field].filter((x) => x !== value)
        : [...(p[field] || []), value],
    }));
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', paddingTop: 64 }}>
      {/* Profile Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(13,148,136,0.1))',
        borderBottom: '1px solid var(--color-border)', padding: '40px 0 0',
      }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: user.profileImage ? `url(${user.profileImage}) center/cover` : 'linear-gradient(135deg, #F97316, #EA580C)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '3px solid var(--color-border)',
              }}>
                {!user.profileImage && <FiUser size={32} color="#fff" />}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{user.name}</h1>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>{user.email}</p>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, borderBottom: 'none' }}>
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                style={{
                  padding: '12px 20px', background: 'none', border: 'none',
                  cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: 14,
                  color: tab === id ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  borderBottom: tab === id ? '2px solid var(--color-accent)' : '2px solid transparent',
                  transition: 'color 0.2s, border-color 0.2s',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
                id={`tab-${id}`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        {/* ─── Profile Tab ──────────────────────────────────────────────────── */}
        {tab === 'profile' && (
          <div style={{ maxWidth: 480 }}>
            <form onSubmit={handleProfileSave} className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Edit Profile</h2>

              {/* Profile image upload */}
              <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: user.profileImage ? `url(${user.profileImage}) center/cover` : 'linear-gradient(135deg, #F97316, #EA580C)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {!user.profileImage && <FiUser size={24} color="#fff" />}
                </div>
                <div>
                  <label htmlFor="profile-image-input" className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', gap: 6 }}>
                    <FiCamera size={14} /> Change Photo
                  </label>
                  <input id="profile-image-input" type="file" name="profileImage" accept="image/*" style={{ display: 'none' }} />
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>JPG, PNG up to 5MB</p>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="profile-name" className="input-label">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="input"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input type="email" value={user.email} disabled className="input" style={{ opacity: 0.5, cursor: 'not-allowed' }} />
              </div>

              <button type="submit" disabled={profileLoading} className="btn btn-primary" style={{ gap: 6 }}>
                <FiSave size={15} /> {profileLoading ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* ─── Preferences Tab ──────────────────────────────────────────────── */}
        {tab === 'preferences' && (
          <div style={{ maxWidth: 640 }}>
            {prefsLoading || !prefs ? (
              <div className="skeleton" style={{ height: 400, borderRadius: 16 }} />
            ) : (
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Your Preferences</h2>

                {/* Budget */}
                <div style={{ marginBottom: 24 }}>
                  <label className="input-label" style={{ marginBottom: 10 }}>Budget Range</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['low', 'medium', 'high'].map((b) => (
                      <button
                        key={b}
                        onClick={() => setPrefs((p) => ({ ...p, budgetRange: p.budgetRange === b ? '' : b }))}
                        className={`btn btn-sm ${prefs.budgetRange === b ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ flex: 1, textTransform: 'capitalize' }}
                      >
                        {b === 'low' ? '$ Low' : b === 'medium' ? '$$ Medium' : '$$$ High'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Max Distance */}
                <div style={{ marginBottom: 24 }}>
                  <label className="input-label">Max Distance: <strong style={{ color: 'var(--color-accent)' }}>{prefs.maxDistanceKm} km</strong></label>
                  <input
                    type="range" min="0.5" max="50" step="0.5"
                    value={prefs.maxDistanceKm}
                    onChange={(e) => setPrefs((p) => ({ ...p, maxDistanceKm: parseFloat(e.target.value) }))}
                    style={{ width: '100%', accentColor: 'var(--color-accent)' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-text-muted)' }}>
                    <span>0.5 km</span><span>50 km</span>
                  </div>
                </div>

                {/* Cuisines */}
                <div style={{ marginBottom: 24 }}>
                  <label className="input-label" style={{ marginBottom: 10 }}>Preferred Cuisines</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {CUISINES.map((c) => (
                      <button
                        key={c}
                        onClick={() => toggleArrayPref('preferredCuisines', c)}
                        className={`btn btn-sm ${prefs.preferredCuisines?.includes(c) ? 'btn-teal' : 'btn-ghost'}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dietary */}
                <div style={{ marginBottom: 24 }}>
                  <label className="input-label" style={{ marginBottom: 10 }}>Dietary Preferences</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {DIETARY.map((d) => (
                      <button
                        key={d}
                        onClick={() => toggleArrayPref('dietaryPreferences', d)}
                        className={`btn btn-sm ${prefs.dietaryPreferences?.includes(d) ? 'btn-teal' : 'btn-ghost'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Medical */}
                <div style={{ marginBottom: 28 }}>
                  <label className="input-label" style={{ marginBottom: 10 }}>Medical Specialties of Interest</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {MEDICAL.map((m) => (
                      <button
                        key={m}
                        onClick={() => toggleArrayPref('medicalPreferences', m)}
                        className={`btn btn-sm ${prefs.medicalPreferences?.includes(m) ? 'btn-teal' : 'btn-ghost'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={handlePrefsSave} disabled={prefsSaving} className="btn btn-primary" style={{ gap: 6 }}>
                  <FiSave size={15} /> {prefsSaving ? 'Saving…' : 'Save Preferences'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ─── Favorites Tab ────────────────────────────────────────────────── */}
        {tab === 'favorites' && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>
              Saved Places ({favTotal})
            </h2>
            {favLoading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} style={{ borderRadius: 16, overflow: 'hidden' }}>
                    <div className="skeleton" style={{ height: 180 }} />
                    <div style={{ padding: 16 }}>
                      <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
                      <div className="skeleton" style={{ height: 12, width: '50%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : favorites.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
                <p style={{ fontSize: 40, marginBottom: 12 }}>💾</p>
                <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No saved places yet</p>
                <p style={{ fontSize: 14, marginBottom: 20 }}>Tap the heart icon on any listing to save it here.</p>
                <a href="/search" className="btn btn-primary">Explore Places</a>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                  {favorites.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
                {favTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                    <button onClick={() => setFavPage((p) => Math.max(1, p - 1))} disabled={favPage === 1} className="btn btn-ghost btn-sm">← Prev</button>
                    <button onClick={() => setFavPage((p) => Math.min(favTotalPages, p + 1))} disabled={favPage === favTotalPages} className="btn btn-ghost btn-sm">Next →</button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
