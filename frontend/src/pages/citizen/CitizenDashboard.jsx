import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock3, CheckCircle2, Plus, MapPin, ArrowRight } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/dashboard.css';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints,setComplaints]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(() => {
    complaintService.getMyComplaints()
      .then(({data}) => setComplaints(data.content || []))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load your complaints'))
      .finally(() => setLoading(false));
  }, []);
  const stats={
    total:complaints.length,
    open:complaints.filter((item)=>item.status==='SUBMITTED'||item.status==='VERIFIED').length,
    progress:complaints.filter((item)=>item.status==='IN_PROGRESS'||item.status==='ASSIGNED').length,
    resolved:complaints.filter((item)=>item.status==='RESOLVED').length
  };
  return (
    <div className="citizen-page">
      <header className="role-page-header citizen-header"><div><small>CITIZEN PORTAL</small><h1>Good morning, {user?.name?.split(' ')[0] || 'Citizen'}</h1><p>Track your civic reports and community progress.</p></div><Link className="new-complaint" to="/complaints/new"><Plus size={17}/> Report an issue</Link></header>
      {error && <div className="alert error">{error}</div>}
      {loading && <div className="loading">Loading your complaints...</div>}
      <section className="citizen-metrics">
        <article><div className="worker-icon blue"><AlertTriangle/></div><div><span>Total reports</span><strong>{stats.total}</strong></div></article>
        <article><div className="worker-icon amber"><Clock3/></div><div><span>Under review</span><strong>{stats.open}</strong></div></article>
        <article><div className="worker-icon violet"><Clock3/></div><div><span>In progress</span><strong>{stats.progress}</strong></div></article>
        <article><div className="worker-icon green"><CheckCircle2/></div><div><span>Resolved</span><strong>{stats.resolved}</strong></div></article>
      </section>
      <section className="citizen-recent">
        <div className="panel-header"><div><h2>Recent complaints</h2><p>Your latest submissions</p></div><Link to="/complaints">View all <ArrowRight size={15}/></Link></div>
        <div className="citizen-grid">{complaints.slice(0,6).map((item)=><Link className="citizen-card" key={item.id} to={`/complaints/${item.id}`}><div className="citizen-card-top"><span>{item.complaintCode || `CT-${String(item.id).padStart(4,'0')}`}</span><div className={`status-badge status-${item.status.toLowerCase()}`}>{item.status.replaceAll('_',' ')}</div></div><h3>{item.title}</h3><p>{item.description}</p><small><MapPin size={14}/>{item.location}</small></Link>)}</div>
      </section>
    </div>
  );
}
