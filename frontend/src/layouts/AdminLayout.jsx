import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MapPinned, AlertTriangle, Building2, UserRoundCog, BarChart3, Bell, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';

export default function AdminLayout() {
  const {logout}=useAuth();
  const navigate=useNavigate();
  const links=[
    ['/admin/dashboard','Overview',LayoutDashboard],
    ['/admin/complaints','Complaints',AlertTriangle],
    ['/admin/assignments','Assignments',MapPinned],
    ['/admin/workers','Workers',UserRoundCog],
    ['/admin/departments','Departments',Building2],
    ['/admin/reports','Reports',BarChart3],
  ];
  const signOut=async()=>{await logout();navigate('/login');};
  return <div className="dashboard-admin">
    <aside className="admin-sidebar">
      <Link className="admin-brand" to="/admin/dashboard"><span className="brand-mark">CT</span><div><b>CivicTrack</b><small>Administration</small></div></Link>
      <nav>{links.map(([to,label,Icon])=><NavLink key={to} to={to} className={({isActive})=>`admin-nav-item${isActive?' active':''}`}><Icon/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-footer"><NavLink to="/profile" className="admin-nav-item"><Settings/><span>Profile</span></NavLink><button className="admin-nav-item admin-signout" onClick={signOut}><LogOut/><span>Logout</span></button></div>
    </aside>
    <main className="admin-main"><header className="admin-topbar"><div><small>ADMIN WORKSPACE</small><h1>CivicTrack Operations</h1></div><div className="topbar-actions"><button className="icon-button"><Bell size={18}/><span>3</span></button></div></header><Outlet/></main>
  </div>;
}
