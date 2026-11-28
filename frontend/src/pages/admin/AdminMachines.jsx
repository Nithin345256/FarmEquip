import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import { formatMoney } from '../../utils/constants';

const AdminMachines = () => {
  const [tab, setTab] = useState('listings');
  const [machines, setMachines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', icon: '🚜', suitable_tasks: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [m, c] = await Promise.all([api.get('/admin/machines'), api.get('/machine-categories')]);
      setMachines(m.data);
      setCategories(c.data);
    } catch {
      setMsg('Could not load listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (id) => {
    await api.put(`/admin/verify/machine/${id}`);
    load();
  };

  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/machine-categories', {
        name: form.name,
        description: form.description,
        icon: form.icon,
        suitable_tasks: form.suitable_tasks.split(',').map((t) => t.trim()).filter(Boolean),
      });
      setForm({ name: '', description: '', icon: '🚜', suitable_tasks: '' });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not create category.');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Listings & categories</h1>
          <p>Verify machinery and maintain the category catalog used in search and recommendations.</p>
        </div>
      </div>
      {msg && <div className="error-msg">{msg}</div>}
      <div className="tabs">
        <button type="button" className={`tab ${tab === 'listings' ? 'active' : ''}`} onClick={() => setTab('listings')}>Machines</button>
        <button type="button" className={`tab ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>Categories</button>
      </div>
      {loading ? <Loader /> : tab === 'listings' ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Owner</th>
                <th>Type</th>
                <th>Price</th>
                <th>Verified</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr key={m._id}>
                  <td>{m.name}</td>
                  <td>{m.owner_id?.name}</td>
                  <td>{m.type?.name}</td>
                  <td>{formatMoney(m.price)}</td>
                  <td>
                    <span className={`badge ${m.verified ? 'badge-verified' : 'badge-unverified'}`}>
                      {m.verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    {!m.verified && (
                      <button type="button" className="btn btn-success btn-sm" onClick={() => verify(m._id)}>Verify</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <form className="analytics-card" onSubmit={createCategory} style={{ marginBottom: '1.5rem', maxWidth: 560 }}>
            <h3 className="section-title">Add category</h3>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Icon</label>
                <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Tasks (comma separated)</label>
                <input value={form.suitable_tasks} onChange={(e) => setForm({ ...form, suitable_tasks: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary">Create category</button>
          </form>
          <div className="content-grid">
            {categories.map((cat) => (
              <div key={cat._id} className="analytics-card">
                <h3>{cat.icon} {cat.name}</h3>
                <p style={{ color: 'var(--text-light)' }}>{cat.description}</p>
                <div className="tag-chips" style={{ marginTop: '0.75rem' }}>
                  {(cat.suitable_tasks || []).map((t) => <span key={t} className="tag-chip">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminMachines;
