import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Layout from './components/Layout';
import Calculators from './components/Calculators';
import ReportsView from './components/ReportsView';
import ReportHistory from './components/ReportHistory';
import AdminView from './components/AdminView';
import ProfileSetup from './components/ProfileSetup';
import StatusScreen from './components/StatusScreen';
import AnalysisDashboard from './pages/AnalysisDashboard';
import SettingsView from './components/SettingsView';
import ErrorModal from './components/ErrorModal';
import LandingPage from './pages/LandingPage';

// ── Role constants ─────────────────────────────────────────────────────────────
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN:   'org_admin',
  EDITOR:      'editor',
  VIEWER:      'viewer',
};

// ── Protected Route ────────────────────────────────────────────────────────────
function ProtectedRoute({ allowedRoles, children, user, fallback = '/' }) {
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={fallback} replace />;
  }
  return children;
}

// ── App ────────────────────────────────────────────────────────────────────────
function App() {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Fetch the full user profile from NestJS.
   * The /auth/profile endpoint returns the JWT payload (userId, email, role, organization_id).
   * After login, localStorage also stores the full user object from the login response, so
   * we merge both to have full_name, organization, etc.
   */
  const fetchUserProfile = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Try to restore the full user object that was stored at login time
    const storedUser = (() => {
      try {
        const raw = localStorage.getItem('user_data');
        return raw ? JSON.parse(raw) : null;
      } catch { return null; }
    })();

    // Also verify token is still valid via /auth/profile
    fetch('/auth/profile', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Token invalid');
        return res.json();
      })
      .then(jwtData => {
        // Merge JWT payload (userId, email, role, organization_id) with stored full profile
        const merged = storedUser
          ? { ...storedUser, ...jwtData, id: jwtData.userId || storedUser.id }
          : { ...jwtData, id: jwtData.userId };
        setUser(merged);
      })
      .catch(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  const handleLoginSuccess = (userData) => {
    // userData comes from the login response: { access_token, user }
    // Store the full user object for profile re-hydration on refresh
    if (userData?.user) {
      localStorage.setItem('user_data', JSON.stringify(userData.user));
      setUser(userData.user);
    } else {
      // If passed the user directly (legacy)
      setUser(userData);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    setUser(null);
    window.history.replaceState({}, '', '/login');
  };

  const handleResubmit = async () => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch('/profile/resubmit', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {}
    fetchUserProfile();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const userStatus = user ? (user.profile_status || user.status || 'approved') : null;

  return (
    <BrowserRouter>
      <ErrorModal />
      <Routes>
        {!user ? (
          <>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : userStatus === 'pending_setup' || userStatus === 'new' ? (
          <Route path="*" element={<ProfileSetup user={user} onComplete={fetchUserProfile} onLogout={handleLogout} />} />
        ) : userStatus === 'pending_approval' || userStatus === 'pending' ? (
          <Route path="*" element={<StatusScreen status="pending" onLogout={handleLogout} />} />
        ) : userStatus === 'rejected' ? (
          <Route path="*" element={<StatusScreen status="rejected" onLogout={handleLogout} onResubmit={handleResubmit} />} />
        ) : (
          <Route path="/" element={<Layout user={user} onLogout={handleLogout} onProfileUpdate={fetchUserProfile} />}>
            <Route index element={<Navigate to="reports" replace />} />
            <Route
              path="admin"
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN]} user={user}>
                  <AdminView currentUser={user} />
                </ProtectedRoute>
              }
            />
            <Route path="reports" element={<ReportsView />} />
            <Route path="history" element={<ReportHistory />} />
            <Route path="calculators" element={<Calculators />} />
            <Route path="analysis" element={<AnalysisDashboard />} />
            <Route path="settings" element={<SettingsView user={user} onProfileUpdate={fetchUserProfile} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
