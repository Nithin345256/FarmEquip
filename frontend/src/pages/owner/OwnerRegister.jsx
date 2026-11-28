import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const OwnerRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    password: '',
    location: '',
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
    if (!formData.name || !formData.contact || !formData.password || !formData.location) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/owner/register', formData);
      setSuccess('Registration successful');
      setTimeout(() => {
        navigate('/owner/login');
      }, 1500);
    } catch (err) {
      const errorMsg = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Owner already registered with this contact';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Create owner account</h2>
      <p className="auth-subtitle">List machinery with specs, photos, price and location.</p>
      {success && <div className="success-msg">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Contact Number</label>
          <input type="text" name="contact" value={formData.contact} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} />
        </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} />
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
        Already have an account? <Link to="/owner/login">Login</Link>
      </div>
    </div>
  );
};

export default OwnerRegister;
