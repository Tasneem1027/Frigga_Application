import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import '../../styles/dashboard.css';

export default function Reports() {
  const [dashboard,setDashboard]=useState(null);
  const [error,setError]=useState('');
  useEffect(()=>{adminService.dashboard().then(({data})=>setDashboard(data)).catch((e)=>setError(e.response?.data?.message||'Unable to load reports'));},[]);
  if(error)return <div className="manage-page"><div className="alert error">{error}</div></div>;
  if(!dashboard)return <div className="manage-page"><div className="loading">Loading reports...</div></div>;
  const s=dashboard.summary;
  return <div className="manage-page">
    <header className="manage-header"><div><small>ADMIN ANALYTICS</small><h1>Reports & Performance</h1></div></header>
    <section className="metric-grid">
      {[
        ['Total received',s.totalComplaints],['Pending',s.pendingComplaints],['Verified',s.verifiedComplaints],
        ['In progress',s.inProgressComplaints],['Resolved',s.resolvedComplaints],['Rejected',s.rejectedComplaints]
      ].map(([label,value])=><article className="metric-card blue" key={label}><div className="metric-copy"><span>{label}</span><strong>{value}</strong></div></article>)}
    </section>
    <section className="admin-grid">
      <article className="admin-panel"><div className="panel-header"><div><h2>Category-wise complaints</h2></div></div><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={dashboard.categories||[]} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90}>{(dashboard.categories||[]).map((_,i)=><Cell key={i} fill={['#3979db','#16b981','#f59e0b','#38bdf8','#8b5cf6','#ef6b6b'][i%6]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></article>
      <article className="admin-panel"><div className="panel-header"><div><h2>Status distribution</h2></div></div><ResponsiveContainer width="100%" height={260}><BarChart data={dashboard.statuses||[]}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name" tick={{fontSize:9}}/><YAxis/><Tooltip/><Bar dataKey="count" fill="#3979db" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></article>
    </section>
    <section className="admin-panel"><div className="panel-header"><div><h2>Monthly complaints</h2></div></div><ResponsiveContainer width="100%" height={280}><LineChart data={dashboard.monthly||[]}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Line type="monotone" dataKey="count" stroke="#16b981" strokeWidth={3}/></LineChart></ResponsiveContainer></section>
  </div>;
}
