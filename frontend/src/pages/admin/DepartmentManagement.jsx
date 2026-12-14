import { useEffect, useState } from 'react';
import { Plus, Building2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import '../../styles/dashboard.css';

export default function DepartmentManagement() {
  const [departments,setDepartments]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const load=async()=>{setLoading(true);try{const {data}=await adminService.departments();setDepartments(data||[]);}catch(e){setError(e.response?.data?.message||'Unable to load departments');}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  const addDepartment=async()=>{const name=window.prompt('Department name');if(!name?.trim())return;const description=window.prompt('Department description')||'';await adminService.createDepartment({name:name.trim(),description,active:true});await load();};
  const toggle=async(department)=>{await adminService.setDepartmentActive(department.id,!department.active);await load();};
  return <div className="manage-page"><header className="manage-header"><div><small>ADMIN OPERATIONS</small><h1>Department Management</h1></div><button className="export-button" onClick={addDepartment}><Plus size={16}/>Add department</button></header>{error&&<div className="alert error">{error}</div>}{loading?<div className="loading">Loading departments...</div>:<div className="report-grid">{departments.map(d=><article className="report-card" key={d.id}><div className="role-art citizen-art"><Building2/></div><h2>{d.name}</h2><p>{d.description||'No department description'}</p><span className={`status-badge ${d.active?'status-resolved':'status-rejected'}`}>{d.active?'Active':'Inactive'}</span><button className="row-action" onClick={()=>toggle(d)}>{d.active?'Deactivate':'Activate'}</button></article>)}</div>}</div>;
}
