import { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

const inferRole = (parsedUser, storedRole) => {
  if (storedRole) return storedRole;
  if (parsedUser?.role) return parsedUser.role;
  if (parsedUser?.email && parsedUser?.username && parsedUser?.farm_size === undefined && !parsedUser?.contact) {
    return 'admin';
  }
  if (parsedUser?.farm_size !== undefined) return 'farmer';
  return 'owner';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Keep each tab's login independent so a farmer and owner can use the app
    // side by side without replacing each other's API credentials.
    const storedToken = sessionStorage.getItem('token') || localStorage.getItem('token');
    const storedUser = sessionStorage.getItem('user') || localStorage.getItem('user');
    const storedRole = sessionStorage.getItem('role') || localStorage.getItem('role');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        sessionStorage.setItem('token', storedToken);
        sessionStorage.setItem('user', storedUser);
        if (storedRole) sessionStorage.setItem('role', storedRole);
        setToken(storedToken);
        setUser(parsedUser);
        setRole(inferRole(parsedUser, storedRole));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('role');
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken, userData, userRole) => {
    setToken(newToken);
    setUser(userData);
    setRole(userRole);
    sessionStorage.setItem('token', newToken);
    sessionStorage.setItem('user', JSON.stringify(userData));
    sessionStorage.setItem('role', userRole);
    // Remove credentials written by older builds; new logins are tab-scoped.
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  };

  const updateUser = (userData) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('role');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated: !!token,
        login,
        logout,
        updateUser,
        loading,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
