import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatMoney, formatDate } from '../../utils/constants';
import Loader from '../../components/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats')
      .then((res) => setStats(res.data))
      .catch(() => setError('Could not load admin stats.'));
  }, []);

  if (!stats && !error) return <div className="dashboard-container"><Loader /></div>;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Admin overview</h1>
          <p>Users, listings, bookings, verification and revenue in one console.</p>
        </div>
      </div>
      {error && <div className="error-msg">{error}</div>}
      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card green"><h3>Farmers</h3><div className="stat-value">{stats.totalFarmers}</div></div>
            <div className="stat-card blue"><h3>Owners</h3><div className="stat-value">{stats.totalOwners}</div></div>
            <div className="stat-card amber"><h3>Machines</h3><div className="stat-value">{stats.totalMachines}</div></div>
            <div className="stat-card red"><h3>Bookings</h3><div className="stat-value">{stats.totalBookings}</div></div>
            <div className="stat-card"><h3>Pending</h3><div className="stat-value">{stats.pendingBookings}</div></div>
            <div className="stat-card"><h3>Completed</h3><div className="stat-value">{stats.completedBookings}</div></div>
            <div className="stat-card green"><h3>Revenue</h3><div className="stat-value">{formatMoney(stats.totalRevenue)}</div></div>
          </div>
          <div className="actions-grid">
            <Link to="/admin/users" className="action-card"><span className="action-card-icon">👥</span><div className="action-card-text">Verify users</div></Link>
            <Link to="/admin/machines" className="action-card"><span className="action-card-icon">🚜</span><div className="action-card-text">Listings & categories</div></Link>
            <Link to="/admin/bookings" className="action-card"><span className="action-card-icon">📋</span><div className="action-card-text">All bookings</div></Link>
            <Link to="/admin/demand" className="action-card"><span className="action-card-icon">📈</span><div className="action-card-text">Demand reports</div></Link>
          </div>
          <h2 className="section-title">Recent bookings</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Machine</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentBookings || []).map((b) => (
                  <tr key={b._id}>
                    <td>{b.farmer_id?.username || '—'}</td>
                    <td>{b.machine_id?.name || '—'}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                    <td>{formatDate(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
