import { useEffect, useState } from 'react';
import api from '../services/api';
import Loader from './Loader';
import { formatMoney } from '../utils/constants';

const DemandPanel = () => {
  const [seasonal, setSeasonal] = useState([]);
  const [locations, setLocations] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [s, l, a] = await Promise.all([
          api.get('/demand/seasonal'),
          api.get('/demand/by-location'),
          api.get('/demand/analytics'),
        ]);
        setSeasonal(s.data);
        setLocations(l.data);
        setAnalytics(a.data);
      } catch {
        setError('Could not load demand analytics.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader text="Loading demand data..." />;
  if (error) return <div className="error-msg">{error}</div>;

  return (
    <div>
      <h2 className="section-title">Seasonal demand</h2>
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {seasonal.length === 0 && <p style={{ color: 'var(--text-light)' }}>No booking history yet.</p>}
        {seasonal.map((item) => (
          <div key={`${item.month}-${item.monthNumber}`} className="stat-card">
            <h3>{item.month} · {item.season}</h3>
            <div className="stat-value">{item.totalBookings}</div>
            <span className={`demand-badge demand-${item.demandLevel}`}>{item.demandLevel}</span>
            <p className="booking-detail" style={{ marginTop: '0.5rem' }}>{formatMoney(item.totalRevenue)}</p>
          </div>
        ))}
      </div>

      <h2 className="section-title">Demand by location</h2>
      <div className="table-wrap" style={{ marginBottom: '2rem' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Location</th>
              <th>Bookings</th>
              <th>Revenue</th>
              <th>Demand</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((row) => (
              <tr key={row.location}>
                <td>{row.location}</td>
                <td>{row.totalBookings}</td>
                <td>{formatMoney(row.totalRevenue)}</td>
                <td><span className={`demand-badge demand-${row.demandLevel}`}>{row.demandLevel}</span></td>
              </tr>
            ))}
            {locations.length === 0 && (
              <tr><td colSpan="4">No location data yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">Category × month</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Year</th>
              <th>Category</th>
              <th>Season</th>
              <th>Bookings</th>
              <th>Demand</th>
            </tr>
          </thead>
          <tbody>
            {analytics.slice(0, 24).map((row, idx) => (
              <tr key={idx}>
                <td>{row.month}</td>
                <td>{row.year}</td>
                <td>{row.categoryName}</td>
                <td>{row.season}</td>
                <td>{row.totalBookings}</td>
                <td><span className={`demand-badge demand-${row.demandLevel}`}>{row.demandLevel}</span></td>
              </tr>
            ))}
            {analytics.length === 0 && (
              <tr><td colSpan="6">No category analytics yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DemandPanel;
