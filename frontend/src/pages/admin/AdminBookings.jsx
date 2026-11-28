import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import { formatDate, formatMoney } from '../../utils/constants';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/all')
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>All bookings</h1>
          <p>Platform-wide rental history and current status.</p>
        </div>
      </div>
      {loading ? <Loader /> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Farmer</th>
                <th>Machine</th>
                <th>Task</th>
                <th>Dates</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.farmer_id?.username}</td>
                  <td>{b.machine_id?.name}</td>
                  <td>{b.farming_task}</td>
                  <td>{formatDate(b.required_date)} – {formatDate(b.end_date)}</td>
                  <td>{formatMoney(b.total_price || b.price)}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
