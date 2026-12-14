import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, UserRound, ShieldCheck, Wrench } from 'lucide-react';

export function LoginPage() {
  const accounts=[
    {role:'CITIZEN',path:'/login/citizen',icon:<UserRound />,title:'Citizen',note:'Report and track civic issues'},
    {role:'ADMIN',path:'/login/admin',icon:<ShieldCheck />,title:'Admin',note:'Manage operations and services'},
    {role:'WORKER',path:'/login/worker',icon:<Wrench />,title:'Field Worker',note:'Complete assigned field work'}
  ];
  return <AuthCard title="Choose account type" subtitle="Select the portal you want to sign in to">
    <div className="role-selector" aria-label="Login role">
      {accounts.map((account)=><Link key={account.role} className="role-option role-option-link" to={account.path}><span className="role-icon">{account.icon}</span><span><strong>{account.title}</strong><small>{account.note}</small></span></Link>)}
    </div>
    <p className="auth-link">Citizen user? <Link to="/register/citizen">Create a citizen account</Link></p>
  </AuthCard>;
}

export function RoleLoginPage({ role }) {
  const definitions={
    CITIZEN:{title:'Citizen Login',subtitle:'Report and track civic complaints',button:'Citizen Sign In',register:'/register/citizen'},
    ADMIN:{title:'Admin Login',subtitle:'Manage CivicTrack operations',button:'Admin Sign In'},
    WORKER:{title:'Field Worker Login',subtitle:'View and complete assigned work',button:'Worker Sign In'}
  };
  const config=definitions[role]||definitions.CITIZEN;
  const [form,setForm]=useState({email:'',password:'',selectedRole:role});
  const [error,setError]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const {login,loading}=useAuth();
  const navigate=useNavigate();
  const submit=async(event)=>{
    event.preventDefault();setError('');
    if(!form.email||!form.password){setError('Email and password are required');return;}
    try{
      const user=await login(form);
      navigate(user.role==='ADMIN'?'/admin/dashboard':user.role==='WORKER'?'/worker/dashboard':'/citizen/dashboard',{replace:true});
    }catch(err){
      setError(err.response?.data?.message||err.response?.data?.detail||`${config.title} failed. Check your credentials.`);
    }
  };
  return <AuthCard title={config.title} subtitle={config.subtitle}>
    {error&&<div className="alert error">{error}</div>}
    <form onSubmit={submit}>
      <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})}/></label>
      <label>Password<div className="password-field"><input type={showPassword?'text':'password'} required autoComplete="current-password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
      <button className="btn primary" disabled={loading}>{loading?'Signing in...':config.button}</button>
    </form>
    {config.register&&<p className="auth-link">New citizen? <Link to={config.register}>Create Citizen Account</Link></p>}
    <p className="auth-link"><Link to="/login">← Back to Account Selection</Link></p>
  </AuthCard>;
}
export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phoneNumber: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => { event.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    try { await register(form); navigate('/citizen/dashboard', { replace: true }); }
    catch (err) { setError(err.response?.data?.message || err.response?.data?.detail || 'Registration failed. Please check your details.'); }
  };
  return <AuthCard title="Create citizen account" subtitle="Report and track public issues">
    {error && <div className="alert error">{error}</div>}
    <div className="citizen-note"><span>C</span><div><strong>Citizen account</strong><small>Public registration creates citizen access only</small></div></div>
    <form onSubmit={submit}><label>Full name<input required minLength="2" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></label>
    <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/></label>
    <label>Phone number<input type="tel" maxLength="20" autoComplete="tel" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}/></label>
    <label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} required minLength="8" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
    <label>Confirm password<div className="password-field"><input type={showPassword ? 'text' : 'password'} required autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}/></div></label>
    <button className="btn primary" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button></form>
    <p className="auth-link">Already registered? <Link to="/login">Sign in</Link></p>
  </AuthCard>;
}
function AuthCard({ title, subtitle, children }) { return <div className="auth-page"><Link className="auth-brand" to="/">Civic<span>Track</span></Link><div className="auth-panel"><h1>{title}</h1><p>{subtitle}</p>{children}</div></div>; }
