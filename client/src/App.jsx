import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';

import Login from './pages/Login';
import Register from './pages/Register';

import Dashboard from './pages/Dashboard';
import NewDiagnosis from './pages/NewDiagnosis';
import DiagnosisResults from './pages/DiagnosisResults';
import Consultation from './pages/Consultation';

import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import UsersTable from './pages/admin/UsersTable';
import DiagnosesTable from './pages/admin/DiagnosesTable';
import FeedbackTable from './pages/admin/FeedbackTable';
import Analytics from './pages/admin/Analytics';
import PromptsManager from './pages/admin/PromptsManager';
import TemplatesManager from './pages/admin/TemplatesManager';
import SettingsManager from './pages/admin/SettingsManager';
import SecurityLogs from './pages/admin/SecurityLogs';

function App() {
  return (
    <Router>
        <Routes>
          {/* Public / User Routes */}
          <Route element={<Layout><Outlet /></Layout>}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/diagnosis/new" element={<ProtectedRoute><NewDiagnosis /></ProtectedRoute>} />
            <Route path="/diagnosis/:id" element={<ProtectedRoute><DiagnosisResults /></ProtectedRoute>} />
            <Route path="/consultation" element={<ProtectedRoute><Consultation /></ProtectedRoute>} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="diagnoses" element={<DiagnosesTable />} />
            <Route path="users" element={<UsersTable />} />
            <Route path="feedback" element={<FeedbackTable />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="prompts" element={<PromptsManager />} />
            <Route path="templates" element={<TemplatesManager />} />
            <Route path="settings" element={<SettingsManager />} />
            <Route path="security" element={<SecurityLogs />} />
          </Route>
        </Routes>
    </Router>
  );
}

export default App;
