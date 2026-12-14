import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, UserRound, Wrench } from 'lucide-react';
export default function LandingPage() {
  return <div className="landing">
    <nav><Link className="brand" to="/">Civic<span>Track</span></Link><div><Link to="/login">Sign in</Link><Link className="btn primary" to="/register">Report an issue</Link></div></nav>
    <section className="hero"><div><span className="eyebrow">SMART CIVIC MANAGEMENT</span><h1>Better communities start with one report.</h1><p>Report local infrastructure issues, follow progress, and help authorities deliver accountable resolutions.</p><div className="hero-actions"><Link className="btn primary" to="/register">Report a problem</Link><Link className="btn secondary" to="/login">Track my complaint</Link></div></div>
    <div className="hero-card"><div className="mini-title">Resolution workspace</div><div className="mini-stat"><b>3</b><span>Clear user roles</span></div><div className="progress-line"><i></i></div><div className="mini-row"><span>One connected platform</span><b>Transparent</b></div></div></section>
    <section className="roles-section"><div className="section-heading"><span>ONE PLATFORM. THREE EXPERIENCES.</span><h2>Built for every part of the civic response team</h2></div><div className="role-grid">
      <article><div className="role-art citizen-art"><UserRound /></div><h3>Citizens</h3><p>Report concerns, upload evidence, follow progress, and share feedback after resolution.</p><Link to="/register">Become a citizen <ArrowRight size={16}/></Link></article>
      <article><div className="role-art admin-art"><ShieldCheck /></div><h3>Administrators</h3><p>Verify complaints, coordinate departments, assign staff, and monitor real-time outcomes.</p><Link to="/login">Admin sign in <ArrowRight size={16}/></Link></article>
      <article><div className="role-art worker-art"><Wrench /></div><h3>Field Workers</h3><p>Review assigned work, update progress, attach resolution evidence, and close tasks.</p><Link to="/login">Worker sign in <ArrowRight size={16}/></Link></article>
    </div></section>
  </div>;
}
