import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { isAuthenticated, role } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3>FarmEquip</h3>
          <p>
            Smart agricultural machinery rental for farmers and owners. Search nearby
            machines, get weighted recommendations, and manage bookings in one place.
          </p>
        </div>

        <div>
          <h4>Platform</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            {!isAuthenticated && (
              <>
                <li><Link to="/farmer/login">Farmer login</Link></li>
                <li><Link to="/owner/login">Owner login</Link></li>
                <li><Link to="/admin/login">Admin login</Link></li>
              </>
            )}
            {role === 'farmer' && (
              <>
                <li><Link to="/farmer/machines">Find machines</Link></li>
                <li><Link to="/farmer/recommendations">Recommendations</Link></li>
              </>
            )}
            {role === 'owner' && (
              <>
                <li><Link to="/owner/machines">My machines</Link></li>
                <li><Link to="/owner/demand">Demand insights</Link></li>
              </>
            )}
            {role === 'admin' && (
              <>
                <li><Link to="/admin/dashboard">Admin console</Link></li>
                <li><Link to="/admin/demand">Analytics</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h4>Modules</h4>
          <ul>
            <li>Farmer & farm profile</li>
            <li>Machine owner listings</li>
            <li>Search, map & booking</li>
            <li>Smart recommendations</li>
            <li>Demand & scheduling</li>
          </ul>
        </div>

        <div>
          <h4>Support</h4>
          <ul>
            <li>Bookings: accept, reject, cancel</li>
            <li>Ratings after completed rentals</li>
            <li>Verification & category control</li>
            <li>Peak-season demand alerts</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} FarmEquip. Agricultural machinery rental.</span>
        <span>Distance · Availability · Crop · Task · Land size · Price</span>
      </div>
    </footer>
  );
};

export default Footer;
