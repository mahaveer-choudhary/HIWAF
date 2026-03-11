import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Attacks from './pages/Attacks';
import AllowDeny from './pages/AllowDeny';
import Applications from './pages/Application';
import ApplicationDetail from './pages/ApplicationDetail';
import AntiBot from './pages/AntiBot';
import Settings from './pages/Settings';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';

// Protected Route Wrapper
const ProtectedRoute = () => {
  const token = localStorage.getItem('auth_token');

  // Check for proper token and explicitly reject 'undefined' or 'null' strings
  if (!token || token === 'undefined' || token === 'null') {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  // Synchronous Token Validation (Format & Expiry Check)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && (payload.exp * 1000 < Date.now())) {
      // Token is expired
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }
  } catch (e) {
    // Token is malformed or forged (e.g. 'fake_token')
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

// Public Route Wrapper (redirects to dashboard if already logged in)
const PublicRoute = () => {
  const token = localStorage.getItem('auth_token');
  if (token && token !== 'undefined' && token !== 'null') {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (!payload.exp || (payload.exp * 1000 > Date.now())) {
        return <Navigate to="/dashboard" replace />;
      }
    } catch (e) {
      // Token is invalid, let them stay on the public page
    }
  }
  return <Outlet />;
};


// Dashboard Layout Wrapper (includes Sidebar)
const DashboardLayout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0b0c15' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '40px' }}>
        <Outlet />
      </main>
    </div>
  );
};

// Axios Interceptor Setup
const AxiosInterceptor = ({ children }) => {
  const navigate = useNavigate();

  // We set up the interceptors once per mount, but we must be careful 
  // not to let child components render before the interceptors are attached.
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token && token !== 'undefined' && token !== 'null') {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      return config;
    }, (error) => Promise.reject(error));

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );

    setIsReady(true);

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [navigate]);

  if (!isReady) return null; // Wait until interceptors are registered

  return children;
};

function App() {
  return (
    <Router>
      <AxiosInterceptor>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/attacks" element={<Attacks />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/application/:id" element={<ApplicationDetail />} />
              <Route path="/allow" element={<AllowDeny />} />
              <Route path="/AntiBot" element={<AntiBot />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AxiosInterceptor>
    </Router>
  );
}

export default App;