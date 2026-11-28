import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';

const AdminUsers = () => {
  const [tab, setTab] = useState('farmers');
  const [farmers, setFarmers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [f, o] = await Promise.all([api.get('/admin/farmers'), api.get('/admin/owners')]);
      setFarmers(f.data);
      setOwners(o.data);
    } catch {
      setError('Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (kind, id) => {
    await api.put(`/admin/verify/${kind}/${id}`);
    load();
  };

  const remove = async (type, id) => {
    if (!window.confirm('Delete this user?')) return;
    await api.delete(`/admin/user/${type}/${id}`);
    load();
  };

  const rows = tab === 'farmers' ? farmers : owners;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Users & verification</h1>
          <p>Review farmers and owners, verify accounts, or remove records.</p>
        </div>
      </div>
      {error && <div className="error-msg">{error}</div>}
      <div className="tabs">
        <button type="button" className={`tab ${tab === 'farmers' ? 'active' : ''}`} onClick={() => setTab('farmers')}>Farmers</button>
        <button type="button" className={`tab ${tab === 'owners' ? 'active' : ''}`} onClick={() => setTab('owners')}>Owners</button>
      </div>
      {loading ? <Loader /> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  <td>{row.username || row.name}</td>
                  <td>{row.phone || row.contact}</td>
                  <td>{row.location}</td>
                  <td>
                    <span className={`badge ${row.verified ? 'badge-verified' : 'badge-unverified'}`}>
                      {row.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td>
                    {!row.verified && (
                      <button type="button" className="btn btn-success btn-sm" onClick={() => verify(tab === 'farmers' ? 'farmer' : 'owner', row._id)}>
                        Verify
                      </button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: '0.4rem' }} onClick={() => remove(tab === 'farmers' ? 'farmer' : 'owner', row._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
