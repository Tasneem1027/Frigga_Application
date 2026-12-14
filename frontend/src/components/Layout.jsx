import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'ADMIN'
    ? [['/admin/dashboard', 'Dashboard'], ['/admin/complaints', 'Manage complaints'], ['/admin/users', 'Registered users'], ['/profile', 'Profile']]
    : user?.role === 'WORKER'
      ? [['/worker/dashboard', 'Dashboard'], ['/worker/complaints', 'Assigned complaints'], ['/profile', 'Profile']]
      : [['/citizen/dashboard', 'Dashboard'], ['/complaints/new', 'Report issue'], ['/complaints', 'My complaints'], ['/profile', 'Profile']];
  const doLogout = async () => { await logout(); navigate('/login'); };
  return <div className="app-shell">
    <aside className="sidebar">
      <Link className="brand" to="/">Civic<span>Track</span></Link>
      <nav>{links.map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}</nav>
      <button className="logout" onClick={doLogout}>Sign out</button>
    </aside>
    <main className="main"><header className="topbar"><div><strong>{user?.name}</strong><small>{user?.role}</small></div></header><Outlet /></main>
  </div>;
}
