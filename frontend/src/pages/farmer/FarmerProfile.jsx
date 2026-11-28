import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CROP_TYPES, getCoords } from '../../utils/constants';

const FarmerProfile = () => {
  const { user, updateUser } = useAuth();
  const coords = getCoords(user);

  const [form, setForm] = useState({
    username: user?.username || '',
    location: user?.location || '',
    farm_size: user?.farm_size || '',
    crop_type: user?.crop_type || '',
    latitude: coords.lat || '',
    longitude: coords.lng || '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not available in this browser.');
      return;
    }

    setError('');
    setMessage('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));

        setMessage('Current location detected. Click "Save profile" to save it.');
      },
      (err) => {
        console.error('Geolocation error:', err);

        setError(
          'Could not read current location. Please allow location access in your browser.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.latitude || !form.longitude) {
      setError('Please use "Use current GPS" before saving your profile.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await api.put('/farmer/profile', {
        username: form.username,
        location: form.location,
        farm_size: Number(form.farm_size),
        crop_type: form.crop_type,

        // These are sent to backend but NOT displayed
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      });

      updateUser(res.data.farmer);

      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Update failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="page-header">
        <div>
          <h1>Farm profile</h1>
          <p>
            Keep crop type, land size and location accurate so recommendations
            stay useful.
          </p>
        </div>
      </div>

      <div
        className="auth-container"
        style={{ margin: 0, maxWidth: 640 }}
      >
        {message && <div className="success-msg">{message}</div>}
        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Farm size (acres)</label>
              <input
                type="number"
                name="farm_size"
                value={form.farm_size}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Crop type</label>

            <select
              name="crop_type"
              value={form.crop_type}
              onChange={handleChange}
            >
              <option value="">Select crop</option>

              {CROP_TYPES.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </div>

          {/* Latitude and longitude are intentionally NOT displayed */}

          <button
            type="button"
            className="location-btn"
            onClick={useCurrentLocation}
          >
            📍 Use current GPS
          </button>

          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginTop: '0.75rem',
            }}
          >
            Your GPS location is used to find nearby agricultural machines.
          </p>

          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginTop: '0.75rem',
            }}
          >
            Phone: {user?.phone}
          </p>

          <button
            type="submit"
            className="btn btn-primary form-submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FarmerProfile;