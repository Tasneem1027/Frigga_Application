import { useState } from 'react';
import api from '../../services/api';
import '../../styles/dashboard.css';

export default function CreateAdminAccount() {
  const [form,setForm]=useState({name:'',email:'',phoneNumber:'',password:'',confirmPassword:''});
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');
  const [loading,setLoading]=useState(false);
  const submit=async(event)=>{
    event.preventDefault();
    setError('');
    setSuccess('');
    if(form.password!==form.confirmPassword){
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try{
      await api.post('/admin/create-account',{
        name:form.name,
        email:form.email,
        phoneNumber:form.phoneNumber,
        password:form.password
      });
      setSuccess('Admin account created successfully');
      setForm({name:'',email:'',phoneNumber:'',password:'',confirmPassword:''});
    }catch(err){
      setError(err.response?.data?.message||err.response?.data?.detail||'Unable to create admin account');
    }finally{
      setLoading(false);
    }
  };
  return <div className="manage-page"><header className="manage-header"><div><small>AUTHORIZED ACCOUNT CREATION</small><h1>Create Admin Account</h1></div></header>
    <div className="panel" style={{maxWidth:620}}>{error&&<div className="alert error">{error}</div>}{success&&<div className="alert" style={{background:'#e8f8ef',color:'#188456'}}>{success}</div>}
      <form className="form" onSubmit={submit}>
        <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
        <label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
        <label>Phone number<input value={form.phoneNumber} onChange={e=>setForm({...form,phoneNumber:e.target.value})}/></label>
        <label>Password<input type="password" required minLength="8" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
        <label>Confirm password<input type="password" required value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})}/></label>
        <button className="btn primary" disabled={loading}>{loading?'Creating...':'Create administrator'}</button>
      </form>
    </div></div>;
}
