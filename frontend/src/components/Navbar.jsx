import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, role, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = user?.username || user?.name || 'Account';

  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-brand">FarmEquip</NavLink>

      <div className="nav-links">
        {!isAuthenticated ? (
          <>
            <NavLink to="/" className="nav-link" end>Home</NavLink>
            <NavLink to="/farmer/login" className="nav-link">Farmer</NavLink>
            <NavLink to="/owner/login" className="nav-link">Owner</NavLink>
            <NavLink to="/admin/login" className="nav-link">Admin</NavLink>
          </>
        ) : role === 'farmer' ? (
          <>
            <NavLink to="/farmer/dashboard" className="nav-link">Dashboard</NavLink>
            <NavLink to="/farmer/machines" className="nav-link">Find machines</NavLink>
            <NavLink to="/farmer/recommendations" className="nav-link">Recommend</NavLink>
            <NavLink to="/farmer/bookings" className="nav-link">Bookings</NavLink>
            <NavLink to="/farmer/profile" className="nav-link">Profile</NavLink>
          </>
        ) : role === 'owner' ? (
          <>
            <NavLink to="/owner/dashboard" className="nav-link">Dashboard</NavLink>
            <NavLink to="/owner/machines" className="nav-link">Machines</NavLink>
            <NavLink to="/owner/bookings" className="nav-link">Bookings</NavLink>
            <NavLink to="/owner/demand" className="nav-link">Demand</NavLink>
            <NavLink to="/owner/profile" className="nav-link">Profile</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/admin/dashboard" className="nav-link">Overview</NavLink>
            <NavLink to="/admin/users" className="nav-link">Users</NavLink>
            <NavLink to="/admin/machines" className="nav-link">Listings</NavLink>
            <NavLink to="/admin/bookings" className="nav-link">Bookings</NavLink>
            <NavLink to="/admin/demand" className="nav-link">Analytics</NavLink>
          </>
        )}
        {isAuthenticated && (
          <>
            <span className="nav-user">{displayName}</span>
            <button type="button" onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
