import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import { LoginPage, RoleLoginPage, RegisterPage } from './pages/AuthPages';
import { MyComplaintsPage, ReportComplaintPage, ComplaintDetailsPage } from './pages/ComplaintPages';
import { AdminUsersPage } from './pages/AdminPages';
import ProfilePage from './pages/ProfilePage';
import PremiumAdminDashboard from './pages/admin/AdminDashboard';
import ManageComplaints from './pages/admin/ManageComplaints';
import Reports from './pages/admin/Reports';
import PremiumCitizenDashboard from './pages/citizen/CitizenDashboard';
import PremiumWorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerManagement from './pages/admin/WorkerManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import AdminLayout from './layouts/AdminLayout';
import CreateAdminAccount from './pages/admin/CreateAdminAccount';
import './App.css';

export default function App(){return <AuthProvider><BrowserRouter><Routes>
  <Route path="/" element={<LandingPage/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/>
  <Route path="/login/citizen" element={<RoleLoginPage role="CITIZEN"/>}/>
  <Route path="/login/admin" element={<RoleLoginPage role="ADMIN"/>}/>
  <Route path="/login/worker" element={<RoleLoginPage role="WORKER"/>}/>
  <Route path="/register/citizen" element={<RegisterPage/>}/>
  <Route element={<ProtectedRoute/>}><Route element={<Layout/>}>
    <Route path="/profile" element={<ProfilePage/>}/><Route path="/complaints/:id" element={<ComplaintDetailsPage/>}/>
  </Route></Route>
  <Route element={<ProtectedRoute role="CITIZEN"/>}><Route element={<Layout/>}>
    <Route path="/dashboard" element={<Navigate to="/citizen/dashboard" replace/>}/><Route path="/complaints" element={<MyComplaintsPage/>}/>
    <Route path="/complaints/new" element={<ReportComplaintPage/>}/><Route path="/complaints/:id/edit" element={<ReportComplaintPage/>}/>
  </Route></Route>
  <Route element={<ProtectedRoute role="CITIZEN"/>}>
    <Route path="/citizen/dashboard" element={<PremiumCitizenDashboard/>}/>
  </Route>
  <Route element={<ProtectedRoute role="ADMIN"/>}>
    <Route path="/admin/dashboard" element={<PremiumAdminDashboard/>}/>
  </Route>
  <Route element={<ProtectedRoute role="ADMIN"/>}><Route element={<AdminLayout/>}>
    <Route path="/admin/complaints" element={<ManageComplaints/>}/>
    <Route path="/admin/departments" element={<DepartmentManagement/>}/>
    <Route path="/admin/workers" element={<WorkerManagement/>}/>
    <Route path="/admin/reports" element={<Reports/>}/>
    <Route path="/admin/assignments" element={<ManageComplaints/>}/>
    <Route path="/admin/users" element={<AdminUsersPage/>}/>
    <Route path="/admin/create-account" element={<CreateAdminAccount/>}/>
  </Route></Route>
  <Route element={<ProtectedRoute role="WORKER"/>}>
    <Route path="/worker/dashboard" element={<PremiumWorkerDashboard/>}/>
    <Route path="/worker/complaints" element={<PremiumWorkerDashboard/>}/>
    <Route path="/worker/profile" element={<PremiumWorkerDashboard/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
</Routes></BrowserRouter></AuthProvider>}
