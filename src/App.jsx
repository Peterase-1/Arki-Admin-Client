import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, Database, Server, Github, Layout, Terminal, 
  RefreshCw, Play, Clock, Box, HardDrive, Cpu, 
  ChevronRight, ExternalLink, Shield, LogOut, Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_URL || 'https://nahomwm36-monitoring-service.hf.space/api';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('monitor_token'));
  const [snapshot, setSnapshot] = useState(null);
  const [system, setSystem] = useState(null);
  const [spaces, setSpaces] = useState({});
  const [workflows, setWorkflows] = useState([]);
  const [activeLogs, setActiveLogs] = useState(null); // { key, type, title }
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── Authentication ──
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const resp = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await resp.json();
      if (resp.ok) {
        localStorage.setItem('monitor_token', data.access_token);
        setToken(data.access_token);
        setError('');
      } else {
        setError(data.detail || 'Login failed');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('monitor_token');
    setToken(null);
  };

  // ── Data Fetching ──
  const fetchData = useCallback(async () => {
    if (!token) return;
    setIsRefreshing(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [snapRes, sysRes, spaceRes, wfRes] = await Promise.all([
        fetch(`${API_BASE}/status/`, { headers }),
        fetch(`${API_BASE}/system/`, { headers }),
        fetch(`${API_BASE}/spaces/`, { headers }),
        fetch(`${API_BASE}/workflows/`, { headers })
      ]);
      
      if (snapRes.status === 401) return handleLogout();
      
      setSnapshot(await snapRes.json());
      setSystem(await sysRes.json());
      setSpaces(await spaceRes.json());
      const wfData = await wfRes.json();
      setWorkflows(wfData.workflows || []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, [fetchData]);

  if (!token) {
    return (
      <div className="login-screen">
        <div className="bg-glow" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="login-card"
        >
          <div className="logo-section">
            <Activity size={48} color="#00f2ff" className="pulse" />
            <h1>Ethiopia 360</h1>
            <p>Infrastructure Observability</p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Username</label>
              <input 
                type="text" 
                value={loginForm.username} 
                onChange={e => setLoginForm({...loginForm, username: e.target.value})}
                placeholder="admin"
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                value={loginForm.password} 
                onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                placeholder="••••••••"
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
              Access Dashboard
            </button>
          </form>
        </motion.div>
        <style>{`
          .login-screen {
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .login-card {
            width: 400px;
            background: rgba(255,255,255,0.03);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255,255,255,0.1);
            padding: 40px;
            border-radius: 24px;
          }
          .logo-section {
            text-align: center;
            margin-bottom: 40px;
          }
          .logo-section h1 {
            margin: 15px 0 5px;
            font-size: 28px;
            letter-spacing: -0.5px;
          }
          .logo-section p {
            color: var(--text-secondary);
            font-size: 14px;
          }
          .input-group {
            margin-bottom: 20px;
          }
          .input-group label {
            display: block;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            margin-bottom: 8px;
            color: var(--text-secondary);
          }
          .input-group input {
            width: 100%;
            background: rgba(0,0,0,0.3);
            border: 1px solid rgba(255,255,255,0.1);
            padding: 12px 16px;
            border-radius: 10px;
            color: white;
            outline: none;
            transition: border 0.2s;
          }
          .input-group input:focus {
            border-color: var(--accent-primary);
          }
          .error-text {
            color: var(--danger);
            font-size: 13px;
            text-align: center;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="bg-glow" />
      
      {/* ── Sidebar / Header ── */}
      <header className="header">
        <div className="header-left">
          <Activity size={24} color="#00f2ff" />
          <span className="brand-name">ETHIOPIA 360 MONITOR</span>
        </div>
        <div className="header-right">
          <div className="system-brief">
            {system && (
              <>
                <div className="metric">
                  <Cpu size={14} /> <span>{system.cpu_percent}%</span>
                </div>
                <div className="metric">
                  <Box size={14} /> <span>{system.ram_usage_gb}GB</span>
                </div>
              </>
            )}
          </div>
          <button className="btn" onClick={fetchData} disabled={isRefreshing}>
            <RefreshCw size={16} className={isRefreshing ? 'pulse' : ''} />
          </button>
          <button className="btn" onClick={handleLogout}>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="content">
        <div className="grid-layout">
          {/* ── Infrastructure Summary ── */}
          <section className="section">
            <h2 className="section-title"><Database size={18} /> INFRASTRUCTURE</h2>
            <div className="infra-grid">
              {snapshot?.results?.map(res => (
                <InfraCard key={res.name} data={res} />
              ))}
            </div>
          </section>

          {/* ── HF Spaces ── */}
          <section className="section">
            <h2 className="section-title"><Layout size={18} /> HUGGING FACE SPACES</h2>
            <div className="spaces-list">
              {Object.entries(spaces).map(([key, data]) => (
                <SpaceItem 
                  key={key} 
                  spaceKey={key} 
                  data={data} 
                  onViewLogs={(type) => setActiveLogs({ key, type, title: `${data.label} - ${type.toUpperCase()} LOGS` })}
                />
              ))}
            </div>
          </section>

          {/* ── GitHub Workflows ── */}
          <section className="section">
            <h2 className="section-title"><Github size={18} /> GITHUB AUTOMATION</h2>
            <div className="workflow-grid">
              {workflows.map(wf => (
                <WorkflowCard key={wf.key} wf={wf} token={token} onRefresh={fetchData} />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* ── Log Modal ── */}
      <AnimatePresence>
        {activeLogs && (
          <LogModal 
            config={activeLogs} 
            token={token} 
            onClose={() => setActiveLogs(null)} 
          />
        )}
      </AnimatePresence>

      <style>{`
        .header {
          height: 70px;
          padding: 0 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--card-border);
          backdrop-filter: blur(10px);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-left {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .brand-name {
          font-weight: 700;
          letter-spacing: 0.1em;
          font-size: 14px;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .system-brief {
          display: flex;
          gap: 20px;
          margin-right: 20px;
          font-size: 13px;
          color: var(--text-secondary);
        }
        .metric {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .content {
          max-width: 1600px;
          margin: 0 auto;
          padding: 20px;
        }
        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-secondary);
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          letter-spacing: 0.1em;
        }
        .infra-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
        .spaces-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .workflow-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 20px;
        }
      `}</style>
    </div>
  );
}

function InfraCard({ data }) {
  const isUp = data.status === 'up';
  return (
    <motion.div whileHover={{ y: -5 }} className="card infra-card">
      <div className="card-header">
        <span className={`status-dot ${isUp ? 'up' : 'down'}`} />
        <h3>{data.name.toUpperCase()}</h3>
        <span className={`status-badge status-${data.status}`}>{data.status}</span>
      </div>
      <div className="card-body">
        {data.extra && Object.entries(data.extra).map(([k, v]) => (
          <div key={k} className="infra-stat">
            <span className="stat-label">{k.replace('_', ' ')}</span>
            <span className="stat-value">{typeof v === 'object' ? JSON.stringify(v).slice(0,20) : v}</span>
          </div>
        ))}
      </div>
      <style>{`
        .infra-card { position: relative; overflow: hidden; }
        .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; margin-right: 10px; }
        .status-dot.up { background: var(--success); box-shadow: 0 0 10px var(--success); }
        .status-dot.down { background: var(--danger); box-shadow: 0 0 10px var(--danger); }
        .infra-stat { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
        .stat-label { color: var(--text-secondary); text-transform: capitalize; }
        .stat-value { font-family: var(--font-mono); color: var(--accent-primary); }
      `}</style>
    </motion.div>
  );
}

function SpaceItem({ data, onRefresh, onViewLogs }) {
  return (
    <div className="card space-item">
      <div className="space-info">
        <Box size={20} className="space-icon" />
        <div className="space-meta">
          <h4>{data.label}</h4>
          <code>{data.space_id}</code>
        </div>
      </div>
      <div className="space-details">
        <div className="badge-group">
          <span className={`status-badge status-${data.status}`}>{data.stage}</span>
          <span className="hw-badge">{data.hardware}</span>
        </div>
        <div className="action-group">
          <button className="btn btn-sm" onClick={() => onViewLogs('run')}>
            <Terminal size={14} /> Run
          </button>
          <button className="btn btn-sm" onClick={() => onViewLogs('build')}>
            <Box size={14} /> Build
          </button>
          <a href={data.url} target="_blank" className="btn btn-sm">
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
      <style>{`
        .space-item { 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          padding: 16px 24px;
        }
        .space-info { display: flex; align-items: center; gap: 15px; }
        .space-meta h4 { margin: 0; font-size: 15px; }
        .space-meta code { font-size: 11px; color: var(--text-secondary); }
        .space-details { display: flex; align-items: center; gap: 30px; }
        .badge-group { display: flex; gap: 10px; }
        .hw-badge { font-size: 10px; background: rgba(255,255,255,0.05); padding: 4px 8px; border-radius: 4px; color: var(--text-secondary); }
        .action-group { display: flex; gap: 8px; }
        .btn-sm { padding: 6px 12px; font-size: 12px; }
      `}</style>
    </div>
  );
}

function WorkflowCard({ wf, token, onRefresh }) {
  const [loading, setLoading] = useState(false);
  
  const trigger = async () => {
    setLoading(true);
    try {
      const resp = await fetch(`${API_BASE}/workflows/${wf.key}/trigger`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resp.ok) {
        alert('Workflow dispatched successfully');
        onRefresh();
      }
    } catch (e) { alert(e.message); }
    finally { setLoading(false); }
  };

  const latest = wf.latest_run;
  
  return (
    <div className="card workflow-card">
      <div className="wf-header">
        <Github size={20} />
        <div className="wf-title">
          <h3>{wf.name}</h3>
          <p>{wf.repo}</p>
        </div>
        <button className="btn btn-primary" onClick={trigger} disabled={loading}>
          {loading ? <RefreshCw className="pulse" size={16} /> : <Play size={16} />}
        </button>
      </div>
      
      {latest ? (
        <div className="wf-latest">
          <div className="wf-row">
            <span className={`wf-status ${latest.conclusion || latest.status}`}>
              {latest.conclusion || latest.status}
            </span>
            <span className="wf-time">{new Date(latest.updated_at).toLocaleString()}</span>
          </div>
          <div className="wf-row">
            <span className="wf-actor">By {latest.actor}</span>
            <a href={latest.html_url} target="_blank" className="wf-link">View Run <ChevronRight size={14} /></a>
          </div>
        </div>
      ) : (
        <p className="no-runs">No recent runs found</p>
      )}
      
      <style>{`
        .wf-header { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; }
        .wf-title { flex: 1; }
        .wf-title h3 { margin: 0; font-size: 15px; }
        .wf-title p { margin: 0; font-size: 11px; color: var(--text-secondary); }
        .wf-latest { background: rgba(0,0,0,0.2); border-radius: 12px; padding: 15px; }
        .wf-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 12px; }
        .wf-status { text-transform: capitalize; font-weight: 600; padding: 2px 8px; border-radius: 4px; }
        .wf-status.success { color: var(--success); background: rgba(0,255,136,0.1); }
        .wf-status.failure { color: var(--danger); background: rgba(255,77,77,0.1); }
        .wf-status.in_progress { color: var(--warning); background: rgba(255,184,0,0.1); }
        .wf-link { color: var(--accent-primary); text-decoration: none; display: flex; align-items: center; }
        .no-runs { font-size: 12px; color: var(--text-secondary); text-align: center; }
      `}</style>
    </div>
  );
}

function LogModal({ config, token, onClose }) {
  const [logs, setLogs] = useState([]);
  
  useEffect(() => {
    const url = `${API_BASE}/spaces/${config.key}/logs/${config.type}/?token=${token}`;
    const evSource = new EventSource(url);
    
    evSource.addEventListener('log', (e) => {
      const data = JSON.parse(e.data);
      setLogs(prev => [...prev.slice(-200), data]); // keep last 200
    });
    
    return () => evSource.close();
  }, [config, token]);

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="modal-overlay"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
        className="modal-content log-modal"
      >
        <div className="modal-header">
          <Terminal size={18} />
          <h3>{config.title}</h3>
          <button className="btn-close" onClick={onClose}>&times;</button>
        </div>
        <div className="log-viewer" id="log-container">
          {logs.map((log, i) => (
            <div key={i} className={`log-line ${log.level}`}>
              <span className="log-ts">[{new Date(log.ts).toLocaleTimeString()}]</span>
              <span className="log-text">{log.line}</span>
            </div>
          ))}
          {logs.length === 0 && <p className="waiting">Waiting for logs...</p>}
        </div>
      </motion.div>
      <style>{`
        .modal-overlay {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: rgba(0,0,0,0.8); backdrop-filter: blur(5px);
          z-index: 1000; display: flex; align-items: center; justify-content: center;
        }
        .modal-content {
          width: 90vw; height: 80vh; max-width: 1200px;
          background: #0a0a0a; border: 1px solid var(--card-border);
          border-radius: 20px; display: flex; flex-direction: column; overflow: hidden;
        }
        .modal-header {
          padding: 20px 30px; border-bottom: 1px solid var(--card-border);
          display: flex; align-items: center; justify-content: space-between;
        }
        .modal-header h3 { margin: 0; font-size: 16px; }
        .btn-close { background: none; border: none; color: white; font-size: 30px; cursor: pointer; opacity: 0.5; }
        .btn-close:hover { opacity: 1; }
        .log-viewer {
          flex: 1; padding: 20px; overflow-y: auto; font-family: var(--font-mono); font-size: 12px; line-height: 1.6;
        }
        .log-line { margin-bottom: 4px; display: flex; gap: 10px; }
        .log-ts { color: var(--text-secondary); min-width: 85px; }
        .log-text { color: #ccc; white-space: pre-wrap; }
        .log-line.error .log-text { color: var(--danger); }
        .log-line.warn .log-text { color: var(--warning); }
        .waiting { text-align: center; color: var(--text-secondary); margin-top: 40px; }
      `}</style>
    </motion.div>
  );
}
