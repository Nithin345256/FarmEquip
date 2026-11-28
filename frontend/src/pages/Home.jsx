import { Link } from 'react-router-dom';

const Home = () => (
  <div>
    <section className="hero">
      <div className="hero-content">
        <h1>Rent the right machine for every farm task</h1>
        <p className="hero-subtitle">
          FarmEquip connects farmers with nearby machinery owners. Search on the map,
          compare by crop, land size and price, then book with live availability and
          demand insights.
        </p>
        <div className="hero-actions">
          <Link to="/farmer/register" className="btn btn-primary btn-lg">Start as farmer</Link>
          <Link to="/owner/register" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.7)' }}>
            List machinery
          </Link>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <span className="hero-stat-value">6</span>
            <span className="hero-stat-label">Core modules</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">Map</span>
            <span className="hero-stat-label">Nearby search</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">AI</span>
            <span className="hero-stat-label">Weighted scoring</span>
          </div>
        </div>
      </div>
    </section>

    <section className="role-cards-section">
      <div className="role-card">
        <span className="role-card-icon">👨‍🌾</span>
        <h2>Farmer</h2>
        <p>Create a farm profile, request machines by crop and task, compare scores, book, track status, and rate completed rentals.</p>
        <Link to="/farmer/login" className="btn btn-primary">Continue as farmer</Link>
      </div>
      <div className="role-card">
        <span className="role-card-icon">🚜</span>
        <h2>Machine owner</h2>
        <p>Register listings with specs and photos, set price and availability, respond to requests, and review utilization.</p>
        <Link to="/owner/login" className="btn btn-primary">Continue as owner</Link>
      </div>
      <div className="role-card">
        <span className="role-card-icon">🛡️</span>
        <h2>Admin</h2>
        <p>Verify users and machines, manage categories and bookings, and view demand and utilization analytics.</p>
        <Link to="/admin/login" className="btn btn-secondary">Admin console</Link>
      </div>
    </section>

    <section className="features-section">
      <h2>Built around real farm operations</h2>
      <p>Every screen maps to a backend module already in place.</p>
      <div className="features-grid">
        <div className="feature-card">
          <span className="feature-icon">🗺️</span>
          <h3>Search & booking</h3>
          <p>Filter by type, distance, price and availability. Date selection, accept/reject, cancel, and status tracking.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">🎯</span>
          <h3>Smart recommendation</h3>
          <p>Weighted score on distance, availability, crop suitability, task fit, land size, and price — plus alternatives.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">📈</span>
          <h3>Demand & scheduling</h3>
          <p>Historical demand by month, season and location classified as High, Medium or Low for peak-season planning.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon">⭐</span>
          <h3>Ratings & verification</h3>
          <p>Farmers rate completed jobs. Admins verify farmers, owners and listings before they scale on the platform.</p>
        </div>
      </div>
    </section>
  </div>
);

export default Home;
