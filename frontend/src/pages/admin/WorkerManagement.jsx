import { useEffect, useState } from 'react';
import { Plus, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { adminService } from '../../services/adminService';
import '../../styles/dashboard.css';

export default function WorkerManagement() {
  const [workers,setWorkers]=useState([]);
  const [departments,setDepartments]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');

  const load=async()=>{
    setLoading(true);
    try{const [w,d]=await Promise.all([adminService.workers(),adminService.departments()]);
      setWorkers(w.data||[]);setDepartments(d.data||[]);
    }catch(e){setError(e.response?.data?.message||'Unable to load workers');}finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  const addWorker=async()=>{
    const name=window.prompt('Worker name'); if(!name?.trim())return;
    const email=window.prompt('Worker email'); if(!email?.trim())return;
    const phoneNumber=window.prompt('Phone number')||'';
    const departmentId=departments[0]?.id;
    await adminService.createWorker({name:name.trim(),email:email.trim(),phoneNumber,departmentId,active:true,password:'Worker123!'});
    await load();
  };
  const toggle=async(worker)=>{await adminService.setWorkerActive(worker.id,!worker.active);await load();};
  const filtered=workers.filter(w=>`${w.name} ${w.email} ${w.departmentName||''}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="manage-page">
    <header className="manage-header"><div><small>ADMIN OPERATIONS</small><h1>Worker Management</h1></div><button className="export-button" onClick={addWorker}><Plus size={16}/>Add worker</button></header>
    {error&&<div className="alert error">{error}</div>}
    <section className="worker-metrics"><article><div><span>Active workers</span><strong>{workers.filter(w=>w.active).length}</strong></div></article><article><div><span>Inactive workers</span><strong>{workers.filter(w=>!w.active).length}</strong></div></article></section>
    <div className="manage-toolbar"><label><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search worker, email or department"/></label></div>
    {loading?<div className="loading">Loading workers...</div>:<div className="table-wrap"><table><thead><tr><th>Worker</th><th>Email</th><th>Phone</th><th>Department</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(worker=><tr key={worker.id}><td><strong>{worker.name}</strong></td><td>{worker.email}</td><td>{worker.phoneNumber||'-'}</td><td>{worker.departmentName||'-'}</td><td><span className={`status-badge ${worker.active?'status-resolved':'status-rejected'}`}>{worker.active?'Active':'Inactive'}</span></td><td><button className="row-action" onClick={()=>toggle(worker)}>{worker.active?<ToggleRight size={17}/>:<ToggleLeft size={17}/>} {worker.active?'Deactivate':'Activate'}</button></td></tr>)}</tbody></table></div>}
  </div>;
}
