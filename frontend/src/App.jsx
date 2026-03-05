import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import RequireAuth from './components/RequireAuth';
import RoleGuard from './components/RoleGuard';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import AuthCallback from './pages/AuthCallback';
import CompleteProfile from './pages/CompleteProfile';
import ShopkeeperDashboard from './pages/ShopkeeperDashboard';
import ShopkeeperProfile from './pages/ShopkeeperProfile';
import CustomerUpload from './pages/CustomerUpload';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import QZTestPage from './pages/QZTestPage';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#1e293b',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: '500',
            maxWidth: '400px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
          success: { 
            duration: 2500,
            style: {
              color: '#059669',
              border: '1px solid #34d399',
            },
            icon: null, // Remove default icon
          },
          error: { 
            duration: 3000,
            style: {
              color: '#dc2626',
              border: '1px solid #f87171',
            },
            icon: null, // Remove default icon
          },
          loading: {
            style: {
              color: '#475569',
              border: '1px solid #cbd5e1',
            },
            icon: null, // Remove default icon
          },
        }}
        containerStyle={{
          top: 80,
          right: 20,
        }}
        gutter={8}
        reverseOrder={false}
      />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/scan/:shopId" element={<CustomerUpload />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/qz-test" element={<QZTestPage />} />

        {/* Protected shopkeeper routes */}
        <Route
          path="/complete-profile"
          element={
            <RequireAuth>
              <CompleteProfile />
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuth requireVerified>
              <ShopkeeperDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth requireVerified>
              <ShopkeeperProfile />
            </RequireAuth>
          }
        />

        {/* Protected admin routes */}
        <Route
          path="/admin"
          element={
            <RoleGuard role="admin">
              <AdminDashboard />
            </RoleGuard>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
