import { useAuth } from '../context/AuthContext';

export default function WorkerDashboard() {
  const { user } = useAuth();
  return (
    <div className="content">
      <div className="page-header"><h1>Field worker dashboard</h1></div>
      <div className="worker-welcome">
        <div><span>WORKSPACE READY</span><h2>Welcome, {user?.name}</h2><p>Your assigned complaint operations will appear here after the worker assignment module is connected.</p></div>
        <div className="worker-seal">W</div>
      </div>
      <div className="stats">
        <div className="stat"><span>Assigned</span><strong>0</strong></div>
        <div className="stat"><span>In progress</span><strong>0</strong></div>
        <div className="stat"><span>Completed</span><strong>0</strong></div>
      </div>
    </div>
  );
}
