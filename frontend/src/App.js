import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import PatientDashboard from './components/Patient/PatientDashboard';
import DoctorDashboard from './components/Doctor/DoctorDashboard';
import AdminDashboard from './components/Admin/AdminDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function PrivateRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" />;
  }
  
  return children;
}

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={`/${user?.role?.toLowerCase()}/dashboard`} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={`/${user?.role?.toLowerCase()}/dashboard`} /> : <Register />} />
      <Route path="/forgot-password" element={isAuthenticated ? <Navigate to={`/${user?.role?.toLowerCase()}/dashboard`} /> : <ForgotPassword />} />
      
      <Route 
        path="/patient/dashboard/*" 
        element={
          <PrivateRoute allowedRoles={['Patient']}>
            <PatientDashboard />
          </PrivateRoute>
        } 
      />
      
      <Route 
        path="/doctor/dashboard/*" 
        element={
          <PrivateRoute allowedRoles={['Doctor']}>
            <DoctorDashboard />
          </PrivateRoute>
        } 
      />
      
      <Route 
        path="/admin/dashboard/*" 
        element={
          <PrivateRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </PrivateRoute>
        } 
      />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

