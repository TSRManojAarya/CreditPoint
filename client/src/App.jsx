import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import './App.css';

// Dashboard components
import StudentDashboard from './pages/student/StudentDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Page components
import Achievements from './pages/student/Achievements';
import UploadAchievement from './pages/student/UploadAchievement';
import VerificationPanel from './pages/teacher/VerificationPanel';
import UserManagement from './pages/admin/UserManagement';
import AdminLeaderboard from './pages/admin/AdminLeaderboard';
import Leaderboard from './pages/common/Leaderboard';
const Settings = () => <div className="page-title">Settings</div>;

import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Role-based dashboard component
const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'student':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <div>Invalid role</div>;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="upload" element={<UploadAchievement />} />
            <Route path="verification" element={<VerificationPanel />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="admin-leaderboard" element={<AdminLeaderboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
