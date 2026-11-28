import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getCoords } from '../../utils/constants';

const OwnerProfile = () => {
  const { user, updateUser } = useAuth();
  const coords = getCoords(user);
  const [form, setForm] = useState({
    name: user?.name || '',
    location: user?.location || '',
    latitude: coords.lat || '',
    longitude: coords.lng || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const useCurrentLocation = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      setForm((prev) => ({
        ...prev,
        latitude: pos.coords.latitude.toFixed(6),
        longitude: pos.coords.longitude.toFixed(6),
      }));
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.put('/owner/profile', form);
      updateUser(res.data.owner);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Owner profile</h1>
          <p>Keep contact location and GPS current so farmers can find you nearby.</p>
        </div>
      </div>
      <div className="auth-container" style={{ margin: 0, maxWidth: 560 }}>
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input name="location" value={form.location} onChange={handleChange} />
          </div>
          <div className="form-row">
            {/* <div className="form-group">
              <label>Latitude</label>
              <input name="latitude" value={form.latitude} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input name="longitude" value={form.longitude} onChange={handleChange} />
            </div> */}
          </div>
          <button type="button" className="location-btn" onClick={useCurrentLocation}>Use current GPS</button>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            Contact: {user?.contact}
          </p>
          <button className="btn btn-primary form-submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OwnerProfile;
