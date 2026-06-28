import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) { setLoading(false); return; }
        const { data } = await adminAPI.getMe();
        setAdmin(data.admin);
      } catch (_) {
        localStorage.removeItem('adminToken');
      } finally {
        setLoading(false);
      }
    };
    fetchAdmin();
  }, []);

  const adminLogin = async (email, password) => {
    const { data } = await adminAPI.login({ email, password });
    localStorage.setItem('adminToken', data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
};
