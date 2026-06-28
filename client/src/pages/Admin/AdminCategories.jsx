import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '' });
  const [showAdd, setShowAdd] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getCategories();
      setCategories(data.categories);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.name) { toast.error('Name is required.'); return; }
    try {
      const { data } = await adminAPI.createCategory(form);
      setCategories((c) => [...c, data.category]);
      setForm({ name: '', description: '', icon: '' });
      setShowAdd(false);
      toast.success('Category created!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed.'); }
  };

  const handleUpdate = async (id) => {
    try {
      const { data } = await adminAPI.updateCategory(id, form);
      setCategories((c) => c.map((cat) => cat.id === id ? { ...cat, ...data.category } : cat));
      setEditId(null);
      toast.success('Category updated!');
    } catch { toast.error('Failed to update.'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await adminAPI.deleteCategory(id);
      setCategories((c) => c.filter((cat) => cat.id !== id));
      toast.success('Category deleted.');
    } catch { toast.error('Category may have listings.'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Categories</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{categories.length} categories</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary btn-sm" style={{ gap: 6 }}>
          <FiPlus size={15} /> Add Category
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="card fade-in" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>New Category</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Name *" className="input" style={{ flex: '1 1 160px' }} />
            <input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} placeholder="Icon (emoji)" className="input" style={{ flex: '0 0 120px' }} />
            <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" className="input" style={{ flex: '1 1 200px' }} />
            <button onClick={handleCreate} className="btn btn-primary btn-sm" style={{ gap: 6 }}><FiCheck size={14} /> Save</button>
            <button onClick={() => setShowAdd(false)} className="btn btn-ghost btn-sm"><FiX size={14} /></button>
          </div>
        </div>
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8, borderRadius: 8 }} />)}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
                {['Icon', 'Name', 'Description', 'Listings', ''].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} style={{ borderBottom: '1px solid var(--color-border)' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-surface-2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {editId === cat.id ? (
                    <>
                      <td style={{ padding: '8px 16px' }}>
                        <input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className="input" style={{ width: 60 }} />
                      </td>
                      <td style={{ padding: '8px 16px' }}>
                        <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input" />
                      </td>
                      <td style={{ padding: '8px 16px' }}>
                        <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input" />
                      </td>
                      <td style={{ padding: '8px 16px' }}>{cat._count?.listings || 0}</td>
                      <td style={{ padding: '8px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => handleUpdate(cat.id)} className="btn btn-primary btn-sm" style={{ padding: '5px 10px' }}><FiCheck size={13} /></button>
                          <button onClick={() => setEditId(null)} className="btn btn-ghost btn-sm" style={{ padding: '5px 10px' }}><FiX size={13} /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '12px 16px', fontSize: 20 }}>{cat.icon || '📍'}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 600 }}>{cat.name}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>{cat.description || '—'}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}><span className="badge badge-teal">{cat._count?.listings || 0}</span></td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => { setEditId(cat.id); setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '' }); }} className="btn btn-ghost btn-sm" style={{ padding: '5px 10px' }}><FiEdit2 size={13} /></button>
                          <button onClick={() => handleDelete(cat.id, cat.name)} className="btn btn-danger btn-sm" style={{ padding: '5px 10px' }}><FiTrash2 size={13} /></button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
