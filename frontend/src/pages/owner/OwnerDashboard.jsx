import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatMoney } from '../../utils/constants';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [machines, setMachines] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get('/machines/owner').then((res) => setMachines(res.data)).catch(() => {});
    api.get('/bookings/owner').then((res) => setBookings(res.data)).catch(() => {});
  }, []);

  const pending = bookings.filter((b) => b.status === 'Pending').length;
  const completed = bookings.filter((b) => b.status === 'Completed');
  const earnings = completed.reduce((sum, b) => sum + (b.total_price || b.price || 0), 0);
  const available = machines.filter((m) => m.availability).length;
  const utilization = machines.length
    ? Math.round((bookings.filter((b) => ['Accepted', 'Completed'].includes(b.status)).length / Math.max(machines.length, 1)) * 10) / 10
    : 0;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name}</h1>
          <p>Listings, requests, earnings and utilization at a glance.</p>
        </div>
        <Link to="/owner/machines" className="btn btn-primary">Add machine</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-card-icon">🚜</div>
          <h3>Machines</h3>
          <div className="stat-value">{machines.length}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-card-icon">📬</div>
          <h3>Pending requests</h3>
          <div className="stat-value">{pending}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-card-icon">💰</div>
          <h3>Completed earnings</h3>
          <div className="stat-value">{formatMoney(earnings)}</div>
        </div>
        <div className="stat-card red">
          <div className="stat-card-icon">📊</div>
          <h3>Available now</h3>
          <div className="stat-value">{available}</div>
        </div>
      </div>

      <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
        Utilization index (accepted + completed per listing): <strong>{utilization}</strong>
      </p>

      <h2 className="section-title">Quick actions</h2>
      <div className="actions-grid">
        <Link to="/owner/machines" className="action-card">
          <span className="action-card-icon">🛠️</span>
          <div>
            <div className="action-card-text">Manage machines</div>
            <div className="action-card-sub">Specs, photos, availability</div>
          </div>
        </Link>
        <Link to="/owner/bookings" className="action-card">
          <span className="action-card-icon">📥</span>
          <div>
            <div className="action-card-text">Booking requests</div>
            <div className="action-card-sub">Accept, reject, complete</div>
          </div>
        </Link>
        <Link to="/owner/demand" className="action-card">
          <span className="action-card-icon">📈</span>
          <div>
            <div className="action-card-text">Demand insights</div>
            <div className="action-card-sub">Season and location</div>
          </div>
        </Link>
        <Link to="/owner/profile" className="action-card">
          <span className="action-card-icon">📍</span>
          <div>
            <div className="action-card-text">Owner profile</div>
            <div className="action-card-sub">{user?.location}</div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default OwnerDashboard;
