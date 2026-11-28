import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const OwnerLogin = () => {
  const [formData, setFormData] = useState({ contact: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.contact || !formData.password) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/owner/login', formData);
      const { token, owner, message } = response.data;
      if (token) {
        login(token, owner, 'owner');
        navigate('/owner/dashboard');
      } else {
        setError(message || 'Login failed');
      }
    } catch (err) {
      const errorMsg = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Invalid contact number or password';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Owner login</h2>
      <p className="auth-subtitle">Manage listings, requests and earnings.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Contact Number</label>
          <input 
            type="text" 
            name="contact" 
            value={formData.contact} 
            onChange={handleChange} 
            placeholder="Enter your contact number"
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
        Don't have an account? <Link to="/owner/register">Register</Link>
      </div>
    </div>
  );
};

export default OwnerLogin;
