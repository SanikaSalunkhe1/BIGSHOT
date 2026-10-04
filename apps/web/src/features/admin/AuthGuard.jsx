import { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import LoadingState from '../../components/ui/LoadingState';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const data = await apiClient('/auth/me', { method: 'GET' });
      const resolvedUser = data?.organizer || data?.admin || data?.details || (data?.actorType ? data : null);
      setUser(resolvedUser);
    } catch (err) {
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
    setUser(data?.organizer || data?.details || data);
    return data;
  };

  const loginWithAdminKey = async (adminKey) => {
    const data = await apiClient('/auth/admin-login', { method: 'POST', body: { adminKey } });
    setUser(data?.admin || data?.details || data);
    return data;
  };

  const logout = async () => {
    await apiClient('/auth/logout', { method: 'POST' });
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
