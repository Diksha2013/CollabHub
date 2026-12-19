import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import { Login, Register } from './pages/AuthPages';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import ProjectForm from './pages/ProjectForm';
import MyProjects from './pages/MyProjects';
import ManageProject from './pages/ManageProject';
import Internships from './pages/Internships';
import InternshipDetail from './pages/InternshipDetail';
import InternshipForm from './pages/InternshipForm';
import MyApplications from './pages/MyApplications';
import RecruiterDashboard from './pages/RecruiterDashboard';
import InternshipApplicants from './pages/InternshipApplicants';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Profile from './pages/Profile';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/new" element={<ProtectedRoute role="student"><ProjectForm /></ProtectedRoute>} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/projects/:id/edit" element={<ProtectedRoute role="student"><ProjectForm /></ProtectedRoute>} />
          <Route path="/projects/:id/manage" element={<ProtectedRoute role="student"><ManageProject /></ProtectedRoute>} />
          <Route path="/my-projects" element={<ProtectedRoute role="student"><MyProjects /></ProtectedRoute>} />
          <Route path="/internships" element={<Internships />} />
          <Route path="/internships/:id" element={<InternshipDetail />} />
          <Route path="/my-applications" element={<ProtectedRoute role="student"><MyApplications /></ProtectedRoute>} />
          <Route path="/recruiter" element={<ProtectedRoute role="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
          <Route path="/recruiter/internships/new" element={<ProtectedRoute role="recruiter"><InternshipForm /></ProtectedRoute>} />
          <Route path="/recruiter/internships/:id/edit" element={<ProtectedRoute role="recruiter"><InternshipForm /></ProtectedRoute>} />
          <Route path="/recruiter/internships/:id" element={<ProtectedRoute role="recruiter"><InternshipApplicants /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
