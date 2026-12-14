import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, MapPin, UserRound, Building2, Check, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import '../../styles/dashboard.css';

export default function ManageComplaints() {
  const [items,setItems]=useState([]);
  const [workers,setWorkers]=useState([]);
  const [departments,setDepartments]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');
  const [status,setStatus]=useState('ALL');

  const load=async()=>{
    setLoading(true); setError('');
    try {
      const [complaints, workerResult, departmentResult]=await Promise.all([
        adminService.complaints(), adminService.workers({active:true}), adminService.departments()
      ]);
      setItems(complaints.data.content||[]);
      setWorkers(workerResult.data||[]);
      setDepartments(departmentResult.data||[]);
    } catch(err) { setError(err.response?.data?.message||'Unable to load complaints'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{load();},[]);

  const filtered=useMemo(()=>items.filter((item)=>{
    const matchesStatus=status==='ALL'||item.status===status;
    const haystack=`${item.complaintCode||''} ${item.citizenName||''} ${item.title||''} ${item.location||''}`.toLowerCase();
    return matchesStatus&&(!search||haystack.includes(search.toLowerCase()));
  }),[items,status,search]);

  const verify=async(item)=>{
    if(!window.confirm(`Verify complaint ${item.complaintCode||item.id}?`))return;
    await adminService.verifyComplaint(item.id,'Accepted by administrator');
    await load();
  };
  const reject=async(item)=>{
    const reason=window.prompt('Enter rejection reason');
    if(!reason?.trim())return;
    await adminService.rejectComplaint(item.id,reason.trim());
    await load();
  };
  const assign=async(item,departmentId,workerId)=>{
    if(!departmentId||!workerId)return;
    await adminService.assignComplaint(item.id,{departmentId:Number(departmentId),workerId:Number(workerId),remarks:'Assigned by administrator'});
    await load();
  };
  const priority=async(item,value)=>{await adminService.changePriority(item.id,value);await load();};

  return <div className="manage-page">
    <header className="manage-header"><div><small>ADMIN OPERATIONS</small><h1>Complaint Management</h1></div><button className="export-button" onClick={load}><SlidersHorizontal size={16}/> Refresh</button></header>
    {error&&<div className="alert error">{error}</div>}
    <div className="manage-toolbar">
      <label><Search size={17}/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search complaint, citizen, title or location"/></label>
      <select value={status} onChange={(e)=>setStatus(e.target.value)}><option value="ALL">All complaints</option>{['SUBMITTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','REJECTED'].map(v=><option key={v} value={v}>{v.replaceAll('_',' ')}</option>)}</select>
    </div>
    {loading?<div className="loading">Loading complaints...</div>:<div className="manage-list">{filtered.map((item)=><article className="manage-card" key={item.id}>
      <div className="manage-card-main">
        <div className="complaint-code">{item.complaintCode||`CT-${String(item.id).padStart(4,'0')}`}</div>
        <h2>{item.title}</h2><p>{item.description}</p>
        <div className="complaint-meta"><span><MapPin size={14}/>{item.location}</span><span><UserRound size={14}/>{item.citizenName}</span><span><Building2 size={14}/>{departments.find(d=>d.active)?.name||'Department pending'}</span></div>
      </div>
      <div className="manage-card-actions">
        <span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status.replaceAll('_',' ')}</span>
        <select value={item.priority} onChange={(e)=>priority(item,e.target.value)} className="priority-select">{['LOW','MEDIUM','HIGH','CRITICAL'].map(v=><option key={v}>{v}</option>)}</select>
        {item.status==='SUBMITTED'&&<div className="decision-buttons"><button className="accept" onClick={()=>verify(item)}><Check size={15}/>Verify</button><button className="reject" onClick={()=>reject(item)}><X size={15}/>Reject</button></div>}
        {item.status==='VERIFIED'&&<AssignmentControl workers={workers} departments={departments} onAssign={(departmentId,workerId)=>assign(item,departmentId,workerId)}/>}
        {item.status==='ASSIGNED'&&<div className="status-badge status-assigned">Awaiting worker</div>}
        {item.status==='IN_PROGRESS'&&<div className="status-badge status-in-progress">Work in progress</div>}
      </div>
    </article>)}</div>}
  </div>;
}

function AssignmentControl({workers,departments,onAssign}) {
  const [departmentId,setDepartmentId]=useState('');
  const [workerId,setWorkerId]=useState('');
  return <div className="assignment-controls">
    <label><span>Department</span><select value={departmentId} onChange={(e)=>setDepartmentId(e.target.value)}><option value="">Select department</option>{departments.filter(d=>d.active).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
    <label><span>Active worker</span><select value={workerId} onChange={(e)=>setWorkerId(e.target.value)}><option value="">Select worker</option>{workers.filter(w=>w.active).map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
    <button className="accept" disabled={!departmentId||!workerId} onClick={()=>onAssign(departmentId,workerId)}>Assign worker</button>
  </div>;
}
