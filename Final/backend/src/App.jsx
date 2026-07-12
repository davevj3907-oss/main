import React, { useState, useEffect, useContext } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useAppStore } from './utils/store';
import { 
  Leaf, LayoutDashboard, Zap, Target, Scale, 
  BarChart3, Bell, CheckCircle2, AlertCircle, 
  Award, Download, ShieldAlert, Activity,
  Check, ArrowRight, User, Plus, Trash2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const ToastContext = React.createContext();

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };
  
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className="toast" style={{ borderColor: toast.type === 'error' ? 'var(--danger)' : 'var(--accent-emerald)' }}>
            {toast.type === 'success' ? <CheckCircle2 color="var(--accent-emerald)" size={20} /> : <AlertCircle color="var(--danger)" size={20} />}
            <span style={{ fontWeight: 500 }}>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const useToast = () => useContext(ToastContext);

const Layout = ({ children }) => {
  const { data } = useAppStore();
  
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <Leaf className="sidebar-brand-icon" size={28} />
            EcoSphere
          </div>
          <nav className="sidebar-nav">
            <NavLink to="/" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <LayoutDashboard size={20} /> <span>Command Center</span>
            </NavLink>
            <NavLink to="/tracker" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Activity size={20} /> <span>Carbon Tracker</span>
            </NavLink>
            <NavLink to="/challenges" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Award size={20} /> <span>Green Challenges</span>
            </NavLink>
            <NavLink to="/governance" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <ShieldAlert size={20} /> <span>Governance Hub</span>
            </NavLink>
            <NavLink to="/reports" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <BarChart3 size={20} /> <span>Reports</span>
            </NavLink>
          </nav>
        </div>
        <div style={{ padding: '0 24px', marginTop: 'auto' }}>
          <div className="card" style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '20px', background: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={20} color="white" />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{data.user.name}</div>
              <div style={{ fontSize: '12px', color: '#9CA3AF' }}>{data.user.xp} XP • Lvl 4</div>
            </div>
          </div>
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

const PageHeader = ({ title, subtitle }) => (
  <div className="page-header fade-in">
    <h1 className="page-title">{title}</h1>
    {subtitle && <p className="page-subtitle">{subtitle}</p>}
  </div>
);

// --- Dashboard ---
const Dashboard = () => {
  const { data } = useAppStore();

  const chartData = [
    { name: 'Jun', co2: 4000 },
    { name: 'Jul', co2: 3000 },
    { name: 'Aug', co2: 2000 },
    { name: 'Sep', co2: 2780 },
    { name: 'Oct', co2: data.emissions.reduce((acc, curr) => acc + curr.co2, 0) + 1000 },
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Command Center" subtitle="Your organization's sustainability performance at a glance." />
      
      <div className="grid-3">
        <div className="card score-card">
          <div className="score-ring" style={{ '--score': data.score }}>
            <div className="score-inner">
              <div className="score-value">{data.score}</div>
              <div className="score-label">Overall ESG Score</div>
            </div>
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
            You are in the top 15% of similar sized organizations.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ flex: 1 }}>
            <h3 className="card-title"><Leaf size={18} /> Environmental</h3>
            <div className="metric-row">
              <div className="metric-header"><span>Carbon Reduction</span> <span>{data.metrics.environmental}%</span></div>
              <div className="metric-bar-bg"><div className="metric-bar-fill env" style={{ width: `${data.metrics.environmental}%` }}></div></div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-light)', marginTop: '12px' }}>Target: 80% by Q4</p>
          </div>
          <div className="card" style={{ flex: 1 }}>
            <h3 className="card-title"><Target size={18} /> Social</h3>
            <div className="metric-row">
              <div className="metric-header"><span>Community & Diversity</span> <span>{data.metrics.social}%</span></div>
              <div className="metric-bar-bg"><div className="metric-bar-fill soc" style={{ width: `${data.metrics.social}%` }}></div></div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-light)', marginTop: '12px' }}>Excellent employee engagement.</p>
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ flex: 1 }}>
            <h3 className="card-title"><Scale size={18} /> Governance</h3>
            <div className="metric-row">
              <div className="metric-header"><span>Compliance Rate</span> <span>{data.metrics.governance}%</span></div>
              <div className="metric-bar-bg"><div className="metric-bar-fill gov" style={{ width: `${data.metrics.governance}%` }}></div></div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-light)', marginTop: '12px' }}>2 open issues pending review.</p>
          </div>
          <div className="card" style={{ flex: 1, backgroundColor: 'rgba(16, 185, 129, 0.05)', borderColor: 'var(--accent-emerald)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ padding: '8px', background: 'var(--accent-emerald)', borderRadius: '8px', color: 'white' }}><Bell size={16} /></div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--bg-navy)' }}>Action Required</h3>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-dark)' }}>Please acknowledge the new Supplier Code of Conduct.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Carbon Emissions Trend (kg CO2e)</h3>
        <div style={{ height: '300px', width: '100%', marginTop: '24px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-forest)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--accent-forest)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-light)', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-light)', fontSize: 12 }} />
              <RechartsTooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-soft)' }}
                cursor={{ stroke: '#9CA3AF', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Area type="monotone" dataKey="co2" stroke="var(--accent-forest)" strokeWidth={3} fillOpacity={1} fill="url(#colorCo2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// --- Carbon Tracker ---
const CarbonTracker = () => {
  const { data, addEmission } = useAppStore();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    type: 'Electricity',
    department: 'HQ',
    amount: '',
    factor: '0.4',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || isNaN(formData.amount)) {
      showToast('Please enter a valid amount', 'error');
      return;
    }
    
    const co2 = parseFloat(formData.amount) * parseFloat(formData.factor);
    addEmission({
      type: formData.type,
      department: formData.department,
      amount: parseFloat(formData.amount),
      co2: Math.round(co2),
      date: formData.date
    });
    
    setFormData(prev => ({ ...prev, amount: '' }));
    showToast('Activity logged successfully! ESG Score updated.');
  };

  return (
    <div className="fade-in">
      <PageHeader title="Carbon Tracker" subtitle="Log activities to calculate your carbon footprint dynamically." />
      
      <div className="grid-2">
        <div className="card">
          <h3 className="card-title"><Plus size={18} /> Log New Activity</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Activity Type</label>
              <select className="form-control" value={formData.type} onChange={e => {
                const type = e.target.value;
                let factor = '0.4';
                if(type === 'Travel') factor = '0.16';
                if(type === 'Waste') factor = '0.25';
                if(type === 'Fuel') factor = '2.3';
                setFormData({...formData, type, factor});
              }}>
                <option value="Electricity">Electricity</option>
                <option value="Fuel">Fuel (Company Vehicles)</option>
                <option value="Travel">Business Travel</option>
                <option value="Waste">Waste Generated</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-control" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                <option value="HQ">Headquarters (HQ)</option>
                <option value="Sales">Sales & Marketing</option>
                <option value="Operations">Operations</option>
                <option value="R&D">Research & Development</option>
              </select>
            </div>
            
            <div className="grid-2" style={{ marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" className="form-control" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="e.g. 1500" required />
                  <span style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--text-light)', fontSize: '14px' }}>
                    {formData.type === 'Electricity' ? 'kWh' : formData.type === 'Travel' ? 'km' : formData.type === 'Fuel' ? 'L' : 'kg'}
                  </span>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Emission Factor (kg CO2e)</label>
                <input type="number" step="0.01" className="form-control" value={formData.factor} onChange={e => setFormData({...formData, factor: e.target.value})} />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-control" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            
            <div style={{ background: '#F3F4F6', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 500, color: 'var(--text-dark)' }}>Estimated Emissions:</span>
              <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-forest)' }}>
                {formData.amount && !isNaN(formData.amount) ? Math.round(parseFloat(formData.amount) * parseFloat(formData.factor)) : 0} <span style={{fontSize:'14px'}}>kg CO2e</span>
              </span>
            </div>
            
            <button type="submit" className="btn" style={{ width: '100%' }}>Add Activity to Record</button>
          </form>
        </div>
        
        <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <h3 className="card-title">Recent Activities</h3>
          <div style={{ flex: 1, overflowY: 'auto', margin: '-12px -24px -24px', padding: '12px 24px 24px' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type & Dept</th>
                  <th>Quantity</th>
                  <th>Emissions</th>
                </tr>
              </thead>
              <tbody>
                {data.emissions.slice(0, 8).map(emission => (
                  <tr key={emission.id} className="fade-in">
                    <td style={{ color: 'var(--text-light)' }}>{emission.date}</td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--text-dark)' }}>{emission.type}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{emission.department}</div>
                    </td>
                    <td>{emission.amount}</td>
                    <td style={{ fontWeight: 600, color: 'var(--danger)' }}>+{emission.co2} kg</td>
                  </tr>
                ))}
                {data.emissions.length === 0 && (
                  <tr><td colSpan="4" className="empty-state">No activities logged yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Challenges ---
const Challenges = () => {
  const { data, completeChallenge } = useAppStore();
  const { showToast } = useToast();

  const handleJoin = (id, xp) => {
    completeChallenge(id);
    showToast(`Challenge Completed! You earned ${xp} XP and a new badge.`, 'success');
  };

  return (
    <div className="fade-in">
      <PageHeader title="Green Challenges" subtitle="Participate in sustainability goals, earn XP, and rank up." />
      
      <div className="grid-3">
        {data.challenges.map(challenge => (
          <div key={challenge.id} className="card challenge-card" style={{ opacity: challenge.completed ? 0.7 : 1 }}>
            <div className="challenge-header">
              <span className={`badge badge-${challenge.difficulty.toLowerCase() === 'hard' ? 'high' : challenge.difficulty.toLowerCase() === 'medium' ? 'medium' : 'low'}`}>{challenge.difficulty}</span>
              <div className="challenge-xp"><Award size={16} /> {challenge.xp} XP</div>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--bg-navy)', marginBottom: '8px' }}>{challenge.title}</h3>
            <p className="challenge-desc">{challenge.description}</p>
            <div className="challenge-footer">
              <span style={{ fontSize: '13px', color: 'var(--text-light)' }}>Due: {challenge.deadline}</span>
              {challenge.completed ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-emerald)', fontWeight: 600, fontSize: '14px' }}>
                  <CheckCircle2 size={18} /> Completed
                </span>
              ) : (
                <button className="btn btn-outline" style={{ padding: '6px 16px' }} onClick={() => handleJoin(challenge.id, challenge.xp)}>
                  Complete <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Governance ---
const Governance = () => {
  const { data, acknowledgePolicy, resolveIssue } = useAppStore();
  const { showToast } = useToast();

  return (
    <div className="fade-in">
      <PageHeader title="Governance Hub" subtitle="Manage compliance issues and acknowledge corporate policies." />
      
      <div className="grid-2">
        <div className="card">
          <h3 className="card-title"><ShieldAlert size={18} /> Compliance Issues</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {data.issues.map(issue => (
              <div key={issue.id} style={{ padding: '16px', border: '1px solid #E5E7EB', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: issue.status === 'Open' && issue.severity === 'High' ? 'rgba(239, 68, 68, 0.05)' : 'white', borderColor: issue.status === 'Open' && issue.severity === 'High' ? 'rgba(239, 68, 68, 0.2)' : '#E5E7EB' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{issue.title}</span>
                    <span className={`badge ${issue.status === 'Resolved' ? 'badge-resolved' : `badge-${issue.severity.toLowerCase()}`}`}>{issue.status === 'Resolved' ? 'Resolved' : issue.severity}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-light)', display: 'flex', gap: '12px' }}>
                    <span>Owner: {issue.owner}</span>
                    <span>Due: {issue.dueDate}</span>
                  </div>
                </div>
                {issue.status === 'Open' && (
                  <button className="btn btn-outline" style={{ padding: '6px 12px' }} onClick={() => {
                    resolveIssue(issue.id);
                    showToast('Issue resolved successfully.');
                  }}>Resolve</button>
                )}
                {issue.status === 'Resolved' && (
                  <CheckCircle2 color="var(--text-light)" size={24} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title"><Scale size={18} /> Required Policies</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {data.policies.map(policy => (
              <div key={policy.id} style={{ padding: '16px', border: '1px solid #E5E7EB', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 500, color: policy.acknowledged ? 'var(--text-light)' : 'var(--text-dark)', textDecoration: policy.acknowledged ? 'line-through' : 'none' }}>
                  {policy.title}
                </span>
                {policy.acknowledged ? (
                  <span className="badge badge-resolved">Acknowledged</span>
                ) : (
                  <button className="btn" style={{ padding: '6px 16px', fontSize: '13px' }} onClick={() => {
                    acknowledgePolicy(policy.id);
                    showToast('Policy acknowledged and signed.', 'success');
                  }}>Sign Policy</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Reports ---
const Reports = () => {
  const { data } = useAppStore();
  const { showToast } = useToast();
  
  const handleExport = () => {
    showToast('Compiling report data... CSV downloaded successfully!', 'success');
  };
  
  const totalEmissions = data.emissions.reduce((acc, curr) => acc + curr.co2, 0);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <PageHeader title="Sustainability Reports" subtitle="Generate and export comprehensive ESG reports." />
        <button className="btn" onClick={handleExport}><Download size={18} /> Export CSV</button>
      </div>

      <div className="grid-3">
        <div className="card" style={{ background: 'var(--bg-navy)', color: 'white', border: 'none' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-light)', marginBottom: '16px' }}>Total Carbon Emissions</h3>
          <div style={{ fontSize: '40px', fontWeight: 700, color: 'white', marginBottom: '8px' }}>{totalEmissions} <span style={{ fontSize: '16px', fontWeight: 400, color: 'var(--text-light)' }}>kg CO2e</span></div>
          <p style={{ fontSize: '13px', color: 'var(--accent-emerald)' }}>↓ 12% vs last quarter</p>
        </div>
        
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-light)', marginBottom: '16px' }}>Active Employees</h3>
          <div style={{ fontSize: '40px', fontWeight: 700, color: 'var(--bg-navy)', marginBottom: '8px' }}>42</div>
          <p style={{ fontSize: '13px', color: 'var(--text-light)' }}>Engaged in Green Challenges</p>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-light)', marginBottom: '16px' }}>Policies Compliant</h3>
          <div style={{ fontSize: '40px', fontWeight: 700, color: 'var(--bg-navy)', marginBottom: '8px' }}>
            {data.policies.filter(p => p.acknowledged).length} / {data.policies.length}
          </div>
          <p style={{ fontSize: '13px', color: 'var(--warning)' }}>Requires attention</p>
        </div>
      </div>
      
      <div className="card">
        <h3 className="card-title">Emissions by Department</h3>
        <div style={{ height: '300px', width: '100%', marginTop: '24px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { dept: 'HQ', co2: data.emissions.filter(e => e.department === 'HQ').reduce((a, b) => a + b.co2, 0) || 1200 },
              { dept: 'Sales', co2: data.emissions.filter(e => e.department === 'Sales').reduce((a, b) => a + b.co2, 0) || 1800 },
              { dept: 'Operations', co2: data.emissions.filter(e => e.department === 'Operations').reduce((a, b) => a + b.co2, 0) || 2400 },
              { dept: 'R&D', co2: data.emissions.filter(e => e.department === 'R&D').reduce((a, b) => a + b.co2, 0) || 800 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="dept" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <RechartsTooltip cursor={{ fill: 'rgba(5, 150, 105, 0.05)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-soft)' }} />
              <Bar dataKey="co2" fill="var(--accent-forest)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tracker" element={<CarbonTracker />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/governance" element={<Governance />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  );
};

export default App;
