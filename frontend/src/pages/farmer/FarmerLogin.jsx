import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const FarmerLogin = () => {
  const [formData, setFormData] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.phone || !formData.password) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/farmer/login', formData);
      const { token, farmer, message } = response.data;
      if (token) {
        login(token, farmer, 'farmer');
        navigate('/farmer/dashboard');
      } else {
        setError(message || 'Login failed');
      }
    } catch (err) {
      const errorMsg = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Invalid phone number or password';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Farmer login</h2>
      <p className="auth-subtitle">Access search, recommendations and bookings.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Phone</label>
          <input 
            type="text" 
            name="phone" 
            value={formData.phone} 
            onChange={handleChange} 
            placeholder="Enter your phone number"
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            name="password" 
            value={formData.password} 
            onChange={handleChange} 
            placeholder="Enter your password"
          />
        </div>
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="btn btn-primary form-submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <div className="auth-link">
        Don't have an account? <Link to="/farmer/register">Register</Link>
      </div>
    </div>
  );
};

export default FarmerLogin;
