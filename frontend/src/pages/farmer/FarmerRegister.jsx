import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { CROP_TYPES } from '../../utils/constants';

const FarmerRegister = () => {
  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    password: '',
    location: '',
    farm_size: '',
    crop_type: '',
    latitude: '',
    longitude: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.phone || !formData.password || !formData.location || !formData.farm_size) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/farmer/register', {
        ...formData,
        farm_size: Number(formData.farm_size)
      });
      setSuccess('Registration successful');
      setTimeout(() => {
        navigate('/farmer/login');
      }, 1500);
    } catch (err) {
      const errorMsg = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Farmer already registered with this phone number';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Create farmer account</h2>
      <p className="auth-subtitle">Farm size, crop and location power better matches.</p>
      {success && <div className="success-msg">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username</label>
          <input type="text" name="username" value={formData.username} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Location</label>
          <input type="text" name="location" value={formData.location} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Farm size (acres)</label>
          <input type="number" name="farm_size" value={formData.farm_size} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Crop type</label>
          <select name="crop_type" value={formData.crop_type} onChange={handleChange}>
            <option value="">Optional</option>
            {CROP_TYPES.map((crop) => (
              <option key={crop} value={crop}>{crop}</option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Latitude</label>
            <input name="latitude" value={formData.latitude} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input name="longitude" value={formData.longitude} onChange={handleChange} />
          </div>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="btn btn-primary form-submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Account'}
        </button>
      </form>
      <div className="auth-link">
        Already have an account? <Link to="/farmer/login">Login</Link>
      </div>
    </div>
  );
};

export default FarmerRegister;
