import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatMoney } from '../../utils/constants';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get('/bookings/farmer').then((res) => setBookings(res.data)).catch(() => {});
  }, []);

  const pending = bookings.filter((b) => b.status === 'Pending').length;
  const active = bookings.filter((b) => b.status === 'Accepted').length;

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.username}</h1>
          <p>Manage your farm profile, find machines, and track bookings.</p>
        </div>
        <Link to="/farmer/recommendations" className="btn btn-primary">Get recommendations</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-card-icon">🌾</div>
          <h3>Farm size</h3>
          <div className="stat-value">{user?.farm_size ?? '—'} acres</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-card-icon">🌱</div>
          <h3>Crop</h3>
          <div className="stat-value">{user?.crop_type || 'Not set'}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-card-icon">⏳</div>
          <h3>Pending requests</h3>
          <div className="stat-value">{pending}</div>
        </div>
        <div className="stat-card red">
          <div className="stat-card-icon">🚜</div>
          <h3>Active rentals</h3>
          <div className="stat-value">{active}</div>
        </div>
      </div>

      <h2 className="section-title">Quick actions</h2>
      <div className="actions-grid">
        <Link to="/farmer/machines" className="action-card">
          <span className="action-card-icon">🗺️</span>
          <div>
            <div className="action-card-text">Find nearby machines</div>
            <div className="action-card-sub">Map, filters, booking</div>
          </div>
        </Link>
        <Link to="/farmer/recommendations" className="action-card">
          <span className="action-card-icon">🎯</span>
          <div>
            <div className="action-card-text">Smart recommendations</div>
            <div className="action-card-sub">Weighted match score</div>
          </div>
        </Link>
        <Link to="/farmer/bookings" className="action-card">
          <span className="action-card-icon">📋</span>
          <div>
            <div className="action-card-text">My bookings</div>
            <div className="action-card-sub">Status, cancel, rate</div>
          </div>
        </Link>
        <Link to="/farmer/profile" className="action-card">
          <span className="action-card-icon">👤</span>
          <div>
            <div className="action-card-text">Farm profile</div>
            <div className="action-card-sub">{user?.location || 'Set location'}</div>
          </div>
        </Link>
      </div>

      <h2 className="section-title">Recent bookings</h2>
      {bookings.slice(0, 3).length === 0 ? (
        <p style={{ color: 'var(--text-light)' }}>No bookings yet. Search machines to get started.</p>
      ) : (
        <div className="content-grid">
          {bookings.slice(0, 3).map((booking) => (
            <div key={booking._id} className="booking-card">
              <div className="booking-card-header">
                <div className="booking-card-machine">{booking.machine_id?.name || 'Machine'}</div>
                <span className={`badge badge-${booking.status}`}>{booking.status}</span>
              </div>
              <p className="booking-detail">Task: <strong>{booking.farming_task}</strong></p>
              <p className="booking-detail">Total: <strong>{formatMoney(booking.total_price || booking.price)}</strong></p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;
