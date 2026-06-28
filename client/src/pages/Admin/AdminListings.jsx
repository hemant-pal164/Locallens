import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiCheck, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', address: '', city: '', state: '',
  latitude: '', longitude: '', phone: '', website: '',
  priceLevel: '2', categoryId: '',
};

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [listingRes, catRes] = await Promise.all([
        adminAPI.getListings({ q, page, limit: 15 }),
        adminAPI.getCategories(),
      ]);
      setListings(listingRes.data.listings);
      setTotal(listingRes.data.pagination.total);
      setTotalPages(listingRes.data.pagination.totalPages);
      setCategories(catRes.data.categories);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [q, page]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const openCreate = () => { setEditId(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (l) => {
    setEditId(l.id);
    setForm({
      name: l.name || '', description: l.description || '', address: l.address || '',
      city: l.city || '', state: l.state || '', latitude: l.latitude || '',
      longitude: l.longitude || '', phone: l.phone || '', website: l.website || '',
      priceLevel: String(l.priceLevel || 2), categoryId: l.categoryId || '',
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.address || !form.city || !form.latitude || !form.longitude || !form.categoryId) {
      toast.error('Fill required fields: name, address, city, coordinates, category.'); return;
    }
    setSaving(true);
    try {
      if (editId) {
        const { data } = await adminAPI.updateListing(editId, form);
        setListings((l) => l.map((x) => x.id === editId ? { ...x, ...data.listing } : x));
        toast.success('Listing updated!');
      } else {
        const { data } = await adminAPI.createListing(form);
        setListings((l) => [data.listing, ...l]);
        toast.success('Listing created!');
      }
      setShowForm(false);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await adminAPI.deleteListing(id);
      setListings((l) => l.filter((x) => x.id !== id));
      setTotal((t) => t - 1);
      toast.success('Listing deleted.');
    } catch { toast.error('Failed to delete listing.'); }
  };

  const PRICE = { 1: '$', 2: '$$', 3: '$$$', 4: '$$$$' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Listings</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{total} total listings</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '0 12px', minWidth: 200 }}>
            <FiSearch size={14} color="var(--color-text-muted)" />
            <input id="listings-search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search listings..." style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--color-text)', fontSize: 13, padding: '9px 0', fontFamily: 'inherit', width: '100%' }} />
          </div>
          <button onClick={openCreate} className="btn btn-primary btn-sm" style={{ gap: 6 }}>
            <FiPlus size={15} /> Add Listing
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 600, maxHeight: '90vh', overflow: 'auto', padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{editId ? 'Edit Listing' : 'Create Listing'}</h2>
              <button onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm"><FiX size={16} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="input-group" style={{ gridColumn: '1/-1' }}>
                <label className="input-label">Name *</label>
                <input value={form.name} onChange={set('name')} className="input" />
              </div>
              <div className="input-group" style={{ gridColumn: '1/-1' }}>
                <label className="input-label">Description</label>
                <textarea value={form.description} onChange={set('description')} className="input" rows={3} style={{ resize: 'vertical' }} />
              </div>
              <div className="input-group">
                <label className="input-label">Category *</label>
                <select value={form.categoryId} onChange={set('categoryId')} className="input">
                  <option value="">Select…</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Price Level</label>
                <select value={form.priceLevel} onChange={set('priceLevel')} className="input">
                  {[1,2,3,4].map((p) => <option key={p} value={p}>{PRICE[p]}</option>)}
                </select>
              </div>
              <div className="input-group" style={{ gridColumn: '1/-1' }}>
                <label className="input-label">Address *</label>
                <input value={form.address} onChange={set('address')} className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">City *</label>
                <input value={form.city} onChange={set('city')} className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">State *</label>
                <input value={form.state} onChange={set('state')} className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">Latitude *</label>
                <input value={form.latitude} onChange={set('latitude')} type="number" step="any" className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">Longitude *</label>
                <input value={form.longitude} onChange={set('longitude')} type="number" step="any" className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">Phone</label>
                <input value={form.phone} onChange={set('phone')} className="input" />
              </div>
              <div className="input-group">
                <label className="input-label">Website</label>
                <input value={form.website} onChange={set('website')} type="url" className="input" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ gap: 6 }}>
                <FiCheck size={15} /> {saving ? 'Saving…' : (editId ? 'Update' : 'Create')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}>{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 50, marginBottom: 8, borderRadius: 8 }} />)}</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                {['Name', 'Category', 'City', 'Rating', 'Price', ''].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid var(--color-border)' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-surface-2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {l.images?.[0] && <img src={l.images[0].imageUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} />}
                      <span style={{ fontWeight: 600 }}>{l.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}><span className="badge badge-teal">{l.category?.name}</span></td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{l.city}</td>
                  <td style={{ padding: '12px 16px', color: '#FBBF24' }}>★ {l.ratingAverage.toFixed(1)}</td>
                  <td style={{ padding: '12px 16px', color: '#FBBF24' }}>{PRICE[l.priceLevel]}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(l)} className="btn btn-ghost btn-sm" style={{ padding: '5px 10px' }}><FiEdit2 size={13} /></button>
                      <button onClick={() => handleDelete(l.id, l.name)} className="btn btn-danger btn-sm" style={{ padding: '5px 10px' }}><FiTrash2 size={13} /></button>
                    </div>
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
