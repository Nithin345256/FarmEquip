import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { formatDate, formatMoney } from '../../utils/constants';

const LocationShare = ({ booking, onError }) => {
  const [sharing, setSharing] = useState(Boolean(booking.tracking_active));
  const [busy, setBusy] = useState(false);

  useEffect(() => setSharing(Boolean(booking.tracking_active)), [booking.tracking_active]);

  const sendPosition = (position) => api.put(`/bookings/${booking._id}/location`, {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  }).catch((err) => onError(err.response?.data?.message || 'Could not update machine location.'));

  useEffect(() => {
    if (!sharing || !navigator.geolocation) return undefined;
    const watchId = navigator.geolocation.watchPosition(sendPosition, (err) => {
      if (err.code === 1) onError('Location permission was denied. Allow location access in your browser to continue sharing.');
      else if (err.code === 2) onError('The device cannot determine its location right now. Sharing stays on and will retry when GPS is available.');
      // A watch timeout only means there was no newer fix in this interval.
    }, { enableHighAccuracy: false, maximumAge: 15000, timeout: 60000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharing, booking._id]);

  const toggle = async () => {
    setBusy(true);
    if (sharing) {
      try {
        await api.put(`/bookings/${booking._id}/tracking`, { active: false });
        setSharing(false);
        onError('');
      } catch (err) { onError(err.response?.data?.message || 'Could not stop sharing.'); }
      finally { setBusy(false); }
      return;
    }
    if (!navigator.geolocation) {
      onError('This browser does not support GPS location.');
      setBusy(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        await api.put(`/bookings/${booking._id}/tracking`, {
          active: true,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setSharing(true);
      } catch (err) { onError(err.response?.data?.message || 'Could not start sharing.'); }
      finally { setBusy(false); }
    }, (err) => {
      onError(err.code === 1
        ? 'Location permission was denied. Allow location access in your browser to start sharing.'
        : err.code === 3
          ? 'Your browser did not return a location within 60 seconds. Check browser and device location settings, or try a phone with GPS. You can still stop sharing anytime.'
          : 'The device cannot determine its location. Check location settings and try again.');
      setBusy(false);
    }, { enableHighAccuracy: false, maximumAge: 30000, timeout: 60000 });
  };

  return <button type="button" className={`btn ${sharing ? 'btn-danger' : 'btn-info'} btn-sm`} disabled={busy} onClick={toggle}>
    {busy ? 'Updating…' : sharing ? 'Stop live location' : 'Share live location'}
  </button>;
};

const OwnerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/owner');
      setBookings(res.data);
    } catch {
      setError('Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status.');
    }
  };

  const visible = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Rental requests</h1>
          <p>Accept or reject incoming bookings and mark completed jobs.</p>
        </div>
      </div>
      {error && <div className="error-msg">{error}</div>}
      <div className="tabs">
        {['All', 'Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'].map((status) => (
          <button
            type="button"
            key={status}
            className={`tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>
      {loading ? (
        <Loader />
      ) : visible.length === 0 ? (
        <EmptyState title="Nothing here" text="New farmer requests will appear in this list." />
      ) : (
        <div className="content-grid">
          {visible.map((booking) => (
            <div key={booking._id} className="booking-card">
              <div className="booking-card-header">
                <div className="booking-card-machine">{booking.machine_id?.name}</div>
                <span className={`badge badge-${booking.status}`}>{booking.status}</span>
              </div>
              <div className="booking-card-details">
                <p className="booking-detail">Farmer: <strong>{booking.farmer_id?.username}</strong></p>
                <p className="booking-detail">Phone: <strong>{booking.farmer_id?.phone}</strong></p>
                <p className="booking-detail">Farm: <strong>{booking.farmer_id?.location}</strong></p>
                <p className="booking-detail">Task: <strong>{booking.farming_task}</strong></p>
                <p className="booking-detail">{formatDate(booking.required_date)} → {formatDate(booking.end_date)}</p>
                <p className="booking-detail">Total: <strong>{formatMoney(booking.total_price || booking.price)}</strong></p>
              </div>
              <div className="booking-card-actions">
                {booking.status === 'Pending' && (
                  <>
                    <button type="button" className="btn btn-success btn-sm" onClick={() => updateStatus(booking._id, 'Accepted')}>Accept</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => updateStatus(booking._id, 'Rejected')}>Reject</button>
                  </>
                )}
                {booking.status === 'Accepted' && (
                  <>
                    <LocationShare booking={booking} onError={setError} />
                    <button type="button" className="btn btn-info btn-sm" onClick={() => updateStatus(booking._id, 'Completed')}>
                      Mark completed
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerBookings;
