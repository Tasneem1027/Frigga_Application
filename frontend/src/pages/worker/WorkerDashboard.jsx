import { useEffect, useState } from 'react';
import { MapPin, Clock3, CheckCircle2, Wrench, Search, Bell, ChevronRight, X } from 'lucide-react';
import { workerService } from '../../services/workerService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/dashboard.css';

export default function WorkerDashboard(){
  const {user}=useAuth();
  const [data,setData]=useState(null);
  const [search,setSearch]=useState('');
  const [selected,setSelected]=useState(null);
  const [notifications,setNotifications]=useState([]);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [tab,setTab]=useState('assignments');
  const [profileForm,setProfileForm]=useState({name:user?.name||'',phoneNumber:user?.phoneNumber||''});
  const [passwordForm,setPasswordForm]=useState({currentPassword:'',newPassword:''});
  const [workForm,setWorkForm]=useState({remarks:'',beforeEvidenceUrl:'',afterEvidenceUrl:''});

  const load=async()=>{
    setLoading(true);setError('');
    try{
      const [dashboard,notificationResult]=await Promise.all([workerService.dashboard(),workerService.notifications()]);
      setData(dashboard.data);
      setNotifications(notificationResult.data||[]);
    }catch(e){setError(e.response?.data?.message||'Unable to load worker tasks');}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[]);

  const openTask=async(complaint)=>{
    try{const {data}=await workerService.detail(complaint.id);setSelected(data);}catch(e){setError(e.response?.data?.message||'Unable to open task');}
  };
  const accept=async()=>{
    const {data}=await workerService.accept(selected.id,{remarks:'Worker accepted and started work',beforeEvidenceUrl:workForm.beforeEvidenceUrl});
    setSelected(data);await load();
  };
  const progress=async()=>{
    const {data}=await workerService.progress(selected.id,workForm);
    setSelected(data);await load();
  };
  const complete=async()=>{
    if(!workForm.afterEvidenceUrl.trim())return setError('After-work evidence URL is required');
    const {data}=await workerService.complete(selected.id,workForm);
    setSelected(data);await load();
  };
  const updateProfile=async(e)=>{
    e.preventDefault();
    try{await workerService.updateProfile(profileForm);setError('');}catch(e){setError(e.response?.data?.message||'Unable to update profile');}
  };
  const updatePassword=async(e)=>{
    e.preventDefault();
    try{await workerService.updatePassword(passwordForm);setPasswordForm({currentPassword:'',newPassword:''});setError('');}catch(e){setError(e.response?.data?.message||'Unable to change password');}
  };
  if(loading&&!data)return <div className="worker-page"><div className="loading">Loading worker dashboard...</div></div>;
  const visible=(data?.recentAssignments||[]).filter(item=>!search||`${item.title} ${item.location}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="worker-page">
      <header className="role-page-header">
        <div><small>FIELD OPERATIONS</small><h1>{tab==='profile'?'Worker Profile':tab==='notifications'?'Notifications':'Assigned Complaints'}</h1><p>{user?.name}</p></div>
        <div className="header-tools">
          {tab==='assignments'&&<label><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assigned work"/></label>}
          <button className="icon-button" onClick={()=>setTab(tab==='notifications'? 'assignments':'notifications')}><Bell size={18}/><span>{notifications.filter(n=>!n.read).length}</span></button>
        </div>
      </header>
      {error&&<div className="alert error">{error}</div>}
      {tab==='assignments'&&<>
        <section className="worker-metrics">
          <article><div className="worker-icon blue"><Wrench/></div><div><span>Total assigned</span><strong>{data?.assigned||0}</strong></div></article>
          <article><div className="worker-icon amber"><Clock3/></div><div><span>Pending tasks</span><strong>{data?.pending||0}</strong></div></article>
          <article><div className="worker-icon violet"><Clock3/></div><div><span>In progress</span><strong>{data?.inProgress||0}</strong></div></article>
          <article><div className="worker-icon green"><CheckCircle2/></div><div><span>Completed</span><strong>{data?.completed||0}</strong></div></article>
        </section>
        <section className="worker-list">{visible.map(item=><article className="worker-task" key={item.id}>
          <div className="task-main"><span className="task-code">{item.complaintCode||`CT-${item.id}`}</span><h2>{item.title}</h2><p>{item.description}</p><span className="task-location"><MapPin size={15}/>{item.location}</span></div>
          <div className="task-side"><div className={`status-badge status-${item.status.toLowerCase()}`}>{item.status.replaceAll('_',' ')}</div><span className={`priority-badge priority-${item.priority.toLowerCase()}`}>{item.priority}</span><button onClick={()=>openTask(item)}>Open task <ChevronRight size={15}/></button></div>
        </article>)}</section>
        {!visible.length&&<div className="empty">No assigned complaints found.</div>}
      </>}
      {tab==='notifications'&&<section className="worker-list">{notifications.map(n=><article className="worker-task" key={n.id}><div className="task-main"><h2>{n.title}</h2><p>{n.message}</p></div><div className="task-side"><div className={`status-badge ${n.read?'status-resolved':'status-assigned'}`}>{n.read?'Read':'Unread'}</div>{!n.read&&<button onClick={async()=>{await workerService.markRead(n.id);await load();}}>Mark read</button>}</div></article>)}</section>}
      <nav className="worker-tabs"><button className={tab==='assignments'? 'active':''} onClick={()=>setTab('assignments')}>Tasks</button><button className={tab==='notifications'? 'active':''} onClick={()=>setTab('notifications')}>Notifications</button><button className={tab==='profile'? 'active':''} onClick={()=>setTab('profile')}>Profile</button></nav>
      {tab==='profile'&&<section className="worker-profile"><form onSubmit={updateProfile}><h2>Profile</h2><label>Full name<input value={profileForm.name} onChange={e=>setProfileForm({...profileForm,name:e.target.value})}/></label><label>Phone number<input value={profileForm.phoneNumber} onChange={e=>setProfileForm({...profileForm,phoneNumber:e.target.value})}/></label><button className="btn primary">Save profile</button></form><form onSubmit={updatePassword}><h2>Change password</h2><label>Current password<input type="password" value={passwordForm.currentPassword} onChange={e=>setPasswordForm({...passwordForm,currentPassword:e.target.value})}/></label><label>New password<input type="password" value={passwordForm.newPassword} onChange={e=>setPasswordForm({...passwordForm,newPassword:e.target.value})}/></label><button className="btn primary">Change password</button></form></section>}
      {selected&&<div className="worker-modal-backdrop"><section className="worker-modal"><button className="modal-close" onClick={()=>setSelected(null)}><X size={18}/></button><span className="task-code">{selected.complaintCode||`CT-${selected.id}`}</span><h2>{selected.title}</h2><p>{selected.description}</p><div className="complaint-meta"><span><MapPin size={14}/>{selected.location}</span><span>{selected.category?.replaceAll('_',' ')}</span><span>{selected.priority} priority</span></div><label>Remarks<textarea rows="3" value={workForm.remarks} onChange={e=>setWorkForm({...workForm,remarks:e.target.value})}/></label><label>Before-work evidence URL<input value={workForm.beforeEvidenceUrl} onChange={e=>setWorkForm({...workForm,beforeEvidenceUrl:e.target.value})}/></label><label>After-work evidence URL<input value={workForm.afterEvidenceUrl} onChange={e=>setWorkForm({...workForm,afterEvidenceUrl:e.target.value})}/></label><div className="form-actions">{selected.status==='ASSIGNED'&&<button className="btn primary" onClick={accept}>Accept & Start</button>}<button className="btn secondary" onClick={progress}>Save progress</button>{selected.status==='IN_PROGRESS'&&<button className="btn primary" onClick={complete}>Submit completion</button>}</div></section></div>}
    </div>
  );
}
