import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, Search, LayoutDashboard, MapPinned, BarChart3, Building2,
  Users, UserRoundCog, Settings, LogOut, AlertTriangle, Clock3,
  CheckCircle2, ArrowUpRight
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import '../../styles/dashboard.css';

const statusClass = (status) => status.toLowerCase().replaceAll('_', '-');

export default function AdminDashboard() {
  const [dashboard,setDashboard]=useState(null);
  const [error,setError]=useState('');
  useEffect(() => {
    adminService.dashboard().then(({data})=>setDashboard(data)).catch((err)=>setError(err.response?.data?.message||'Unable to load dashboard'));
  }, []);
  if (error) return <div className="admin-content"><div className="alert error">{error}</div></div>;
  if (!dashboard) return <div className="admin-content"><div className="loading">Loading dashboard...</div></div>;
  const stats=dashboard.summary;
  const categoryData=(dashboard.categories||[]).map((item)=>({name:item.name,count:item.count}));
  const statusData=(dashboard.statuses||[]).map((item)=>({name:item.name,count:item.count}));

  return (
    <div className="dashboard-admin">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/"><span className="brand-mark">CT</span><div><b>CivicTrack</b><small>Administration</small></div></Link>
        <nav>
          <NavItem icon={<LayoutDashboard />} label="Overview" to="/admin/dashboard" active />
          <NavItem icon={<MapPinned />} label="Issues Map" to="/admin/complaints" />
          <NavItem icon={<AlertTriangle />} label="Complaints" to="/admin/complaints" />
          <NavItem icon={<BarChart3 />} label="Analytics" to="/admin/dashboard" />
          <NavItem icon={<Building2 />} label="Departments" to="/admin/departments" />
          <NavItem icon={<UserRoundCog />} label="Workers" to="/admin/users" />
          <NavItem icon={<Users />} label="Users" to="/admin/users" />
        </nav>
        <div className="sidebar-footer">
          <NavItem icon={<Settings />} label="Settings" to="/profile" />
          <NavItem icon={<LogOut />} label="Logout" to="/login" />
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><small>ADMIN WORKSPACE</small><h1>Dashboard Overview</h1></div>
          <div className="topbar-actions">
            <label className="admin-search"><Search size={17}/><input placeholder="Search complaints, locations..." /></label>
            <button className="icon-button" aria-label="Notifications"><Bell size={18}/><span>3</span></button>
            <div className="profile-chip"><b>AS</b><div><strong>Admin</strong><small>Administrator</small></div></div>
          </div>
        </header>

        <div className="admin-content">
          <section className="metric-grid">
            <MetricCard icon={<AlertTriangle />} tone="blue" label="Total complaints" value={stats.totalComplaints} />
            <MetricCard icon={<AlertTriangle />} tone="rose" label="Pending" value={stats.pendingComplaints} />
            <MetricCard icon={<CheckCircle2 />} tone="green" label="Verified" value={stats.verifiedComplaints} />
            <MetricCard icon={<Clock3 />} tone="amber" label="In progress" value={stats.inProgressComplaints} />
            <MetricCard icon={<CheckCircle2 />} tone="green" label="Resolved" value={stats.resolvedComplaints} />
            <MetricCard icon={<AlertTriangle />} tone="rose" label="Rejected" value={stats.rejectedComplaints} />
            <MetricCard icon={<UserRoundCog />} tone="blue" label="Active workers" value={stats.activeWorkers} />
            <MetricCard icon={<Building2 />} tone="amber" label="Active departments" value={stats.activeDepartments} />
          </section>

          <section className="admin-grid">
            <article className="admin-panel trend-panel">
              <PanelHeader title="Complaint Trend" subtitle="All registered complaints" />
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={[
                  {name:'Total',count:stats.totalComplaints},{name:'Verified',count:stats.verifiedComplaints},
                  {name:'Progress',count:stats.inProgressComplaints},{name:'Resolved',count:stats.resolvedComplaints},
                  {name:'Rejected',count:stats.rejectedComplaints}
                ]}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/><Bar dataKey="count" fill="#3979dd" radius={[6,6,0,0]}/></BarChart>
              </ResponsiveContainer>
            </article>

            <article className="admin-panel category-panel">
              <PanelHeader title="Complaints by Category" subtitle="Top categories" />
              <ResponsiveContainer width="100%" height={230}>
                <PieChart><Pie data={categoryData} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {categoryData.map((_,index)=><Cell key={index} fill={['#3979dd','#16b981','#f59e0b','#38bdf8','#8b5cf6','#ef6b6b'][index%6]}/>)}
                </Pie><Tooltip/><Legend/></PieChart>
              </ResponsiveContainer>
            </article>
          </section>

          <section className="admin-grid">
            <article className="admin-panel">
              <PanelHeader title="Complaint Progress" subtitle="Current status distribution" />
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={statusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false}/>
                  <XAxis type="number" tick={{fontSize:11}}/><YAxis type="category" dataKey="name" width={95} tick={{fontSize:10}}/>
                  <Tooltip/><Bar dataKey="count" fill="#16b981" radius={[0,6,6,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </article>
            <article className="admin-panel">
              <PanelHeader title="Monthly Complaints" subtitle="Last 12 months" />
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={dashboard.monthly||[]}>
                  <CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/>
                  <Line type="monotone" dataKey="count" stroke="#3979dd" strokeWidth={3} dot={{r:4}}/>
                </LineChart>
              </ResponsiveContainer>
            </article>
          </section>

          <section className="admin-panel recent-panel">
            <PanelHeader title="Recent Complaints" subtitle={`${stats.totalComplaints} complaints in the system`} action={<Link to="/admin/complaints">View all <ArrowUpRight size={15}/></Link>} />
            <div className="complaint-table">
              <div className="table-head"><span>Date</span><span>Complaint</span><span>Category</span><span>Priority</span><span>Status</span><span>Action</span></div>
              {(dashboard.recentComplaints||[]).map((item) => (
                <div className="table-row" key={item.complaint_code||item.id}>
                  <span>{formatDate(item.created_at)}</span>
                  <div><b>{item.title}</b><small>{item.location}</small></div>
                  <span>{item.category}</span>
                  <span><PriorityBadge priority={item.priority}/></span>
                  <span><StatusBadge status={item.status}/></span>
                  <Link className="row-action" to="/admin/complaints">Review</Link>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function NavItem({icon, label, to, active=false}) {
  return <Link className={`admin-nav-item${active ? ' active' : ''}`} to={to}>{icon}<span>{label}</span></Link>;
}
function MetricCard({icon, tone, label, value, trend, progress=false}) {
  return <article className={`metric-card ${tone}`}><div className="metric-icon">{icon}</div><div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{trend} <b>from last month</b></small></div>{progress && <div className="metric-ring"><span>{value}</span></div>}</article>;
}
function PanelHeader({title, subtitle, action}) {
  return <div className="panel-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{action}</div>;
}
export function StatusBadge({status}) { return <span className={`status-badge status-${statusClass(status)}`}>{status.replaceAll('_',' ')}</span>; }
function PriorityBadge({priority}) { return <span className={`priority-badge priority-${priority.toLowerCase()}`}>{priority}</span>; }
function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
}
