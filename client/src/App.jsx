import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';

// Layout
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Search from './pages/Search';
import ListingDetail from './pages/ListingDetail';
import Profile from './pages/Profile';

// Auth
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';

// Admin
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard, { AdminLayout } from './pages/Admin/Dashboard';
import AdminListings from './pages/Admin/AdminListings';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminReviews from './pages/Admin/AdminReviews';
import AdminCategories from './pages/Admin/AdminCategories';

// ─── Guards ───────────────────────────────────────────────────────────────────
const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%' }} /></div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

const GuestRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? <Outlet /> : <Navigate to="/" replace />;
};

const AdminRoute = () => {
  const { admin, loading } = useAdminAuth();
  if (loading) return null;
  return admin
    ? <AdminLayout><Outlet /></AdminLayout>
    : <Navigate to="/admin/login" replace />;
};

// ─── Public layout ────────────────────────────────────────────────────────────
const PublicLayout = () => (
  <>
    <Navbar />
    <Outlet />
    <Footer />
  </>
);

// ─── 404 ──────────────────────────────────────────────────────────────────────
const NotFound = () => (
  <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: 64 }}>
    <p style={{ fontSize: 72, marginBottom: 16 }}>🗺️</p>
    <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Page Not Found</h1>
    <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>This location doesn't exist on the map.</p>
    <a href="/" className="btn btn-primary">← Go Home</a>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminAuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1A2236',
                color: '#F1F5F9',
                border: '1px solid #1F2D47',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
              },
              success: { iconTheme: { primary: '#F97316', secondary: '#fff' } },
              error: { iconTheme: { primary: '#DC2626', secondary: '#fff' } },
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/listings/:id" element={<ListingDetail />} />

              {/* Guest only */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ForgotPassword />} />
              </Route>

              {/* Protected */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<Profile />} />
                <Route path="/favorites" element={<Profile />} />
              </Route>
            </Route>

            {/* Admin */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<AdminDashboard />} />
              <Route path="listings" element={<AdminListings />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="categories" element={<AdminCategories />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
