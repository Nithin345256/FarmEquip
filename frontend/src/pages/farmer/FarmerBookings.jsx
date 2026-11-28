import { useEffect, useState } from 'react';
import api from '../../services/api';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { formatDate, formatMoney } from '../../utils/constants';
import BookingTrackingMap from '../../components/BookingTrackingMap';

const FarmerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingForm, setRatingForm] = useState({ bookingId: '', rating: 5, review: '' });
  const [message, setMessage] = useState('');

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/farmer');
      setBookings(res.data);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;
      if (status === 403) setError('Access denied. Sign in as a farmer in this tab, then reload your bookings.');
      else if (status === 401) setError('Your session expired. Sign in again to view your bookings.');
      else setError(message || 'Could not reach the bookings service. Check that the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (!bookings.some((booking) => booking.status === 'Accepted')) return undefined;
    const timer = window.setInterval(async () => {
      try {
        const res = await api.get('/bookings/farmer');
        setBookings(res.data);
      } catch { /* Keep the latest known position while temporarily offline. */ }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [bookings]);

  const cancelBooking = async (id) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: 'Cancelled' });
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel.');
    }
  };

  const submitRating = async (machineId) => {
    try {
      await api.post('/ratings', {
        machine_id: machineId,
        rating: Number(ratingForm.rating),
        review: ratingForm.review,
      });
      setMessage('Rating saved.');
      setRatingForm({ bookingId: '', rating: 5, review: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit rating.');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>My bookings</h1>
          <p>Monitor status, cancel pending requests, and rate completed rentals.</p>
        </div>
      </div>
      {message && <div className="success-msg">{message}</div>}
      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" text="Use Find machines or Recommendations to submit a request." />
      ) : (
        <div className="content-grid">
          {bookings.map((booking) => (
            <div key={booking._id} className="booking-card">
              <div className="booking-card-header">
                <div className="booking-card-machine">{booking.machine_id?.name || 'Machine'}</div>
                <span className={`badge badge-${booking.status}`}>{booking.status}</span>
              </div>
              <div className="booking-card-details">
                <p className="booking-detail">Task: <strong>{booking.farming_task}</strong></p>
                <p className="booking-detail">Crop: <strong>{booking.crop_type || '—'}</strong></p>
                <p className="booking-detail">Start: <strong>{formatDate(booking.required_date)}</strong></p>
                <p className="booking-detail">End: <strong>{formatDate(booking.end_date)}</strong></p>
                <p className="booking-detail">Days: <strong>{booking.num_days}</strong></p>
                <p className="booking-detail">Total: <strong>{formatMoney(booking.total_price || booking.price)}</strong></p>
              </div>
              <div className="booking-card-actions">
                {booking.status === 'Pending' && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => cancelBooking(booking._id)}>
                    Cancel
                  </button>
                )}
                {booking.status === 'Completed' && ratingForm.bookingId !== booking._id && (
                  <button
                    type="button"
                    className="btn btn-warning btn-sm"
                    onClick={() => setRatingForm({ bookingId: booking._id, rating: 5, review: '' })}
                  >
                    Rate machine
                  </button>
                )}
              </div>
              {booking.status === 'Accepted' && <BookingTrackingMap booking={booking} />}
              {booking.status === 'Completed' && ratingForm.bookingId === booking._id && (
                <div style={{ marginTop: '1rem' }}>
                  <div className="form-group">
                    <label>Rating (1–5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={ratingForm.rating}
                      onChange={(e) => setRatingForm({ ...ratingForm, rating: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Review</label>
                    <textarea
                      value={ratingForm.review}
                      onChange={(e) => setRatingForm({ ...ratingForm, review: e.target.value })}
                    />
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => submitRating(booking.machine_id?._id || booking.machine_id)}>
                    Submit rating
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FarmerBookings;
