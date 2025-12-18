import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminUploadVerdict from './pages/AdminUploadVerdict';
import LawyerDashboard from './pages/LawyerDashboard';
import ClientCaseForm from './pages/ClientCaseForm';
import ClientResults from './pages/ClientResults';
import ClientMyCases from './pages/ClientMyCases';
import ClientAllLawyers from './pages/ClientAllLawyers';
import LawyerDetails from './pages/LawyerDetails';
import NotFound from './pages/NotFound';
import './styles/globals.css';

const AppContent = () => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center premium-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/30 via-purple-900/20 to-slate-900/30"></div>
        <div className="absolute top-20 right-20 w-40 h-40 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-20 w-32 h-32 bg-gradient-to-r from-indigo-400/15 to-cyan-400/15 rounded-full blur-2xl animate-bounce-subtle"></div>
        
        <div className="text-center animate-fade-in relative z-10">
          <div className="w-24 h-24 mx-auto mb-8 luxury-gradient rounded-3xl flex items-center justify-center shadow-2xl animate-glow">
            <span className="text-white font-bold text-3xl animate-bounce">⚖</span>
          </div>
          <div className="w-20 h-20 mx-auto mb-6">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-white/20 border-t-white shadow-2xl"></div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Loading LegalEase</h2>
          <p className="text-xl text-white/90 font-medium">Preparing your premium legal experience...</p>
        </div>
      </div>
    );
  }

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    
    switch (role) {
      case 'admin':
        return '/admin/upload-verdict';
      case 'lawyer':
        return '/lawyer/dashboard';
      case 'client':
        return '/client/submit-case';
      default:
        return '/login';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="animate-fade-in">
        <Routes>
        {/* Public routes */}
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <Login />} 
        />
        <Route 
          path="/signup" 
          element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <Signup />} 
        />

        {/* Admin routes */}
        <Route
          path="/admin/upload-verdict"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUploadVerdict />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/verdicts"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUploadVerdict />
            </ProtectedRoute>
          }
        />

        {/* Lawyer routes */}
        <Route
          path="/lawyer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['lawyer']}>
              <LawyerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lawyer/profile"
          element={
            <ProtectedRoute allowedRoles={['lawyer']}>
              <LawyerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Client routes */}
        <Route
          path="/client/submit-case"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientCaseForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/results"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/my-cases"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientMyCases />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/lawyers"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientAllLawyers />
            </ProtectedRoute>
          }
        />

        {/* Shared routes */}
        <Route
          path="/lawyer/:id/details"
          element={
            <ProtectedRoute allowedRoles={['client', 'lawyer', 'admin']}>
              <LawyerDetails />
            </ProtectedRoute>
          }
        />

        {/* Default route */}
        <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
        
        {/* Unauthorized route */}
        <Route 
          path="/unauthorized" 
          element={
            <div className="min-h-screen flex items-center justify-center bg-background px-4">
              <div className="text-center max-w-md w-full animate-slide-up">
                <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                  <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-3xl">🚫</span>
                  </div>
                  <h1 className="text-2xl font-bold text-red-600 mb-4">Unauthorized Access</h1>
                  <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
                  <button
                    onClick={() => window.history.back()}
                    className="btn-primary w-full"
                  >
                    Go Back
                  </button>
                </div>
              </div>
            </div>
          } 
        />

        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;