import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { complaintService } from '../services/complaintService';
import StatusBadge from '../components/StatusBadge';

export function CitizenDashboard() {
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/complaints/my').then(({ data }) => setItems(data.content || [])).finally(() => setLoading(false)).catch(() => setLoading(false)); }, []);
  const counts = ['Reported','Under Inspection','Conservation Started','Resolved'].map((status) => [status, items.filter((item) => item.status === status).length]);
  return <div className="content"><PageHeader title="Citizen dashboard" action={<Link className="btn primary" to="/complaints/new">Report issue</Link>}/>
    <div className="stats">{counts.map(([label, count]) => <div className="stat" key={label}><span>{label}</span><strong>{loading ? '-' : count}</strong></div>)}</div>
    <Section title="Recent complaints"><ComplaintTable items={items.slice(0,5)} loading={loading}/></Section></div>;
}
export function MyComplaintsPage() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [search,setSearch]=useState(''); const [category,setCategory]=useState(''); const [error,setError]=useState('');
  const load=async()=>{setLoading(true);setError('');try{const {data}=await complaintService.getMyComplaints();setItems(data.content || []);}catch(err){setError(err.response?.data?.message || 'Unable to load your complaints');}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  const filteredItems=items.filter((item)=>{
    const matchesCategory=!category || item.category===category;
    const haystack=`${item.complaintCode||''} ${item.title||''} ${item.location||''}`.toLowerCase();
    return matchesCategory && (!search || haystack.includes(search.toLowerCase()));
  });
  const remove=async(id)=>{if(!window.confirm('Delete this complaint?'))return;await api.delete(`/complaints/${id}`);load();};
  return <div className="content"><PageHeader title="My complaints" action={<Link className="btn primary" to="/complaints/new">New complaint</Link>}/>
    {error&&<div className="alert error">{error}</div>}
    <div className="filters"><input placeholder="Search complaint number, title or location" value={search} onChange={(e)=>setSearch(e.target.value)}/><select value={category} onChange={(e)=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(v=><option key={v} value={v.value}>{v.label}</option>)}</select><button className="btn secondary" onClick={load}>Refresh</button></div>
    <ComplaintTable items={filteredItems} loading={loading} onDelete={remove}/></div>;
}
export function ReportComplaintPage() {
  const navigate=useNavigate(); const {id}=useParams(); const [form,setForm]=useState({title:'',description:'',category:'',location:''}); const [error,setError]=useState(''); const [loading,setLoading]=useState(false);
  useEffect(()=>{if(id)api.get(`/complaints/${id}`).then(({data})=>{setForm({title:data.title,description:data.description,category:data.category,location:data.location})}).catch(()=>setError('Unable to load complaint'));},[id]);
  const submit=async(e)=>{e.preventDefault();setLoading(true);setError('');try{if(id)await api.put(`/complaints/${id}`,form);else await api.post('/complaints',form);navigate('/complaints');}catch(err){setError(err.response?.data?.message||'Unable to save complaint');}finally{setLoading(false);}};
  return <div className="content narrow"><PageHeader title={id?'Edit complaint':'Report a civic issue'} /><form className="panel form" onSubmit={submit}>
    {error&&<div className="alert error">{error}</div>}<label>Issue title<input required minLength="5" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
    <label>Category<select required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="">Select category</option>{categories.map(v=><option key={v.value} value={v.value}>{v.label}</option>)}</select></label>
    <label>Location<input required minLength="3" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label>
    <label>Description<textarea required minLength="10" rows="5" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
    <div className="form-actions"><Link className="btn secondary" to="/complaints">Cancel</Link><button className="btn primary" disabled={loading}>{loading?'Saving...':id?'Save changes':'Submit complaint'}</button></div></form></div>;
}
export function ComplaintDetailsPage() {
  const {id}=useParams(); const [complaint,setComplaint]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get(`/complaints/${id}`).then(({data})=>setComplaint(data)).finally(()=>setLoading(false)).catch(()=>setLoading(false));},[id]);
  if(loading)return <div className="content"><p className="loading">Loading complaint...</p></div>; if(!complaint)return <div className="content"><div className="empty">Complaint not found</div></div>;
  const editable=complaint.status==='SUBMITTED';
  return <div className="content"><PageHeader title="Complaint details" action={editable?<Link className="btn secondary" to={`/complaints/${id}/edit`}>Edit</Link>:null}/>
    <div className="detail-grid"><section className="panel"><StatusBadge status={complaint.status}/><h2>{complaint.title}</h2><p className="muted">{formatCategory(complaint.category)} · {complaint.location}</p><hr/><p>{complaint.description}</p><small>Submitted {new Date(complaint.createdAt).toLocaleString()}</small></section>
    <section className="panel"><h3>Status timeline</h3><div className="timeline">{complaint.history?.map((h,i)=><div className="timeline-item" key={h._id||i}><i/><div><strong>{h.newStatus}</strong><p>{h.remarks||'Status updated'}</p><small>{new Date(h.timestamp).toLocaleString()}</small></div></div>)||<p className="muted">The complaint is awaiting its first update.</p>}</div></section></div></div>;
}
function ComplaintTable({items,loading,onDelete}) {
  if(loading)return <div className="loading">Loading...</div>; if(!items.length)return <div className="empty">No complaints found.</div>;
  return <div className="table-wrap"><table><thead><tr><th>Complaint</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(c=><tr key={c.id}><td><Link to={`/complaints/${c.id}`}><strong>{c.complaintCode || `CT-${String(c.id).padStart(4,'0')}`}</strong></Link><br/><Link to={`/complaints/${c.id}`}><strong>{c.title}</strong></Link><small>{new Date(c.createdAt).toLocaleDateString()}</small></td><td>{formatCategory(c.category)}</td><td>{c.location}</td><td>{c.priority}</td><td><StatusBadge status={c.status}/></td><td className="actions"><Link to={`/complaints/${c.id}`}>View</Link>{onDelete&&c.status==='SUBMITTED'&&<><Link to={`/complaints/${c.id}/edit`}>Edit</Link><button onClick={()=>onDelete(c.id)}>Delete</button></>}</td></tr>)}</tbody></table></div>;
}
function PageHeader({title,action}){return <div className="page-header"><h1>{title}</h1>{action}</div>}
function Section({title,children}){return <section className="section"><h2>{title}</h2>{children}</section>}
const categories=[
  {value:'ROAD_DAMAGE',label:'Road Damage'},
  {value:'GARBAGE_OVERFLOW',label:'Garbage Overflow'},
  {value:'WATER_SUPPLY',label:'Water Supply'},
  {value:'DRAINAGE_PROBLEMS',label:'Drainage Problems'},
  {value:'STREETLIGHT_ISSUES',label:'Streetlight Issues'},
  {value:'PUBLIC_SANITATION',label:'Public Sanitation'},
  {value:'OTHER_CIVIC_ISSUES',label:'Other Civic Issues'}
];
function formatCategory(category){return categories.find((item)=>item.value===category)?.label||category?.replaceAll('_',' ')||'-'}
