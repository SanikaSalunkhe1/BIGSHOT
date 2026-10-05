import { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import LoadingState from '../../components/ui/LoadingState';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('bs_admin_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const adminToken = localStorage.getItem('bs_admin_token');
      if (!adminToken) {
        setUser(null);
        localStorage.removeItem('bs_admin_user');
        return;
      }

      const data = await apiClient('/auth/me', {
        method: 'GET',
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      const isHostOrAdmin = data?.actorType === 'HOST' || data?.actorType === 'ADMIN' || data?.role === 'HOST' || data?.role === 'ADMIN' || !!data?.organizer || !!data?.admin;
      if (isHostOrAdmin) {
        const resolvedUser = data?.organizer || data?.admin || data?.details || (data?.actorType ? data : null);
        setUser(resolvedUser);
        localStorage.setItem('bs_admin_user', JSON.stringify(resolvedUser));
      } else {
        localStorage.removeItem('bs_admin_token');
        localStorage.removeItem('bs_admin_user');
        setUser(null);
      }
    } catch (err) {
      localStorage.removeItem('bs_admin_token');
      localStorage.removeItem('bs_admin_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const data = await apiClient('/auth/login', { method: 'POST', body: { email, password } });
    if (data?.token) {
      localStorage.setItem('bs_admin_token', data.token);
    }
    const resolvedUser = data?.organizer || data?.details || data;
    setUser(resolvedUser);
    localStorage.setItem('bs_admin_user', JSON.stringify(resolvedUser));
    return data;
  };

  const loginWithAdminKey = async (adminKey) => {
    const data = await apiClient('/auth/admin-login', { method: 'POST', body: { adminKey } });
    if (data?.token) {
      localStorage.setItem('bs_admin_token', data.token);
    }
    const resolvedUser = data?.admin || data?.details || data;
    setUser(resolvedUser);
    localStorage.setItem('bs_admin_user', JSON.stringify(resolvedUser));
    return data;
  };

  const logout = async () => {
    const adminToken = localStorage.getItem('bs_admin_token');
    await apiClient('/auth/logout', {
      method: 'POST',
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {}
    }).catch(() => {});
    localStorage.removeItem('bs_admin_token');
    localStorage.removeItem('bs_admin_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithAdminKey, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthGuard({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user && !location.pathname.endsWith('/login')) {
      navigate('/admin/login', { replace: true, state: { from: location } });
    }
  }, [user, loading, location, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <LoadingState text="Authenticating..." />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return children;
}
