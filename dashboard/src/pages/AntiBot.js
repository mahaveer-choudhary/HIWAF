import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Calendar, Settings, Globe, Shield, 
  CheckCircle, X, Power, ChevronDown, 
  Layout, Activity, Users, AlertTriangle, RefreshCw, List, Clock, Bot, Zap, Eye
} from 'lucide-react';
import '../Dashboard.css';

// --- CONFIGURATION MODAL ---
const SettingsModal = ({ onClose, app, onBlockAutomation, blockAutomation }) => {
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000
    }}>
      <div style={{
        background: '#1e293b', width: '520px', borderRadius: '16px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.5)', overflow: 'hidden',
        fontFamily: 'sans-serif', color: '#f0f4f8', border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield size={20} color="#00d4ff" /> Anti-Bot Configuration
          </h3>
          <X size={20} color="#8892a4" style={{ cursor: 'pointer' }} onClick={onClose} />
        </div>
        <div style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', color: '#8892a4', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Profile</div>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#00d4ff' }}>{app ? app.name : 'None Selected'}</div>
          </div>
          
          <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#f0f4f8' }}>Protection Features</div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#e2e8f0' }}>Browser Challenge</div>
                <div style={{ fontSize: '12px', color: '#8892a4' }}>Requires JavaScript execution to verify humans</div>
              </div>
              <div style={{ 
                padding: '4px 12px', 
                borderRadius: '20px', 
                background: app?.antibot_mode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: app?.antibot_mode ? '#10b981' : '#ef4444',
                fontSize: '12px', fontWeight: '600'
              }}>
                {app?.antibot_mode ? 'ACTIVE' : 'DISABLED'}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#e2e8f0' }}>Block Automation Tools</div>
                <div style={{ fontSize: '12px', color: '#8892a4' }}>Block curl, wget, Postman, Scrapy, etc.</div>
              </div>
              <div style={{ 
                padding: '4px 12px', 
                borderRadius: '20px', 
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#10b981',
                fontSize: '12px', fontWeight: '600'
              }}>
                ALWAYS ON
              </div>
            </div>
          </div>

          <div style={{ 
            padding: '16px', 
            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(0, 255, 136, 0.05) 100%)', 
            borderRadius: '12px', 
            border: '1px solid rgba(0, 212, 255, 0.2)'
          }}>
            <div style={{ fontSize: '13px', color: '#00d4ff', fontWeight: '600', marginBottom: '8px' }}>How It Works</div>
            <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#8892a4', lineHeight: '1.8' }}>
              <li>Visitor makes a request to your site</li>
              <li>WAF checks User-Agent for known bots</li>
              <li>If enabled, serves JavaScript challenge page</li>
              <li>Browser executes JS to decrypt token</li>
              <li>Valid token grants 1-hour access</li>
            </ol>
          </div>

          <div style={{ padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', fontSize: '13px', color: '#f59e0b', marginTop: '20px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            ⚡ Advanced features (CAPTCHA, Rate Limiting, IP Reputation) coming in v2.0
          </div>
        </div>
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.08)', gap: '12px' }}>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#f0f4f8', fontWeight: '600', cursor: 'pointer', padding: '10px 24px', borderRadius: '8px' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- STAT CARD ---
const BotStatCard = ({ label, value, icon: Icon, color, subtext, trend }) => (
  <div style={{
    background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(20px)',
    borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)',
    padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '200px',
    transition: 'all 0.3s ease',
  }}>
    <div style={{
      width: '52px', height: '52px', borderRadius: '14px',
      background: `linear-gradient(135deg, ${color}25, ${color}10)`,
      color: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: `1px solid ${color}30`, boxShadow: `0 4px 20px ${color}15`
    }}>
      <Icon size={24} />
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: '11px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '28px', color: '#f0f4f8', fontWeight: '700', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>{value}</div>
      {subtext && <div style={{ fontSize: '12px', color: color, marginTop: '6px', fontWeight: '500' }}>{subtext}</div>}
    </div>
    {trend && (
      <div style={{ 
        fontSize: '12px', 
        color: trend > 0 ? '#10b981' : '#ef4444',
        fontWeight: '600'
      }}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
      </div>
    )}
  </div>
);

const AntiBot = () => {
  const navigate = useNavigate();
  
  // State for Data
  const [sessions, setSessions] = useState([]);
  const [rawLogs, setRawLogs] = useState([]);
  const [apps, setApps] = useState([]);
  const [antiBotStats, setAntiBotStats] = useState({
    total_challenges: 0,
    total_passed: 0,
    total_blocked: 0,
    pass_rate: 0,
    bot_types: []
  });
  
  // State for UI
  const [selectedAppId, setSelectedAppId] = useState('');
  const [view, setView] = useState('SESSIONS');
  const [loading, setLoading] = useState(false);
  const [filterIp, setFilterIp] = useState('');
  const [showBanner, setShowBanner] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [togglingProtection, setTogglingProtection] = useState(false);

  // --- FETCH DATA ---
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Apps
      const appsRes = await axios.get('http://localhost:8000/api/apps');
      setApps(appsRes.data);
      if (appsRes.data.length > 0 && !selectedAppId) {
        setSelectedAppId(appsRes.data[0].id);
      }

      // 2. Fetch Anti-Bot specific logs (separate endpoint)
      const antiBotLogsRes = await axios.get('http://localhost:8000/api/antibot/logs');
      
      if (antiBotLogsRes.data) {
        setRawLogs(antiBotLogsRes.data.logs || []);
        setSessions(antiBotLogsRes.data.sessions || []);
      }

      // 3. Fetch Anti-Bot Stats
      const statsRes = await axios.get('http://localhost:8000/api/antibot/stats');
      if (statsRes.data) {
        setAntiBotStats(statsRes.data);
      }

    } catch (e) { 
      console.error("Fetch error:", e);
      // Fallback to legacy endpoint if new ones don't exist
      try {
        const logsRes = await axios.get('http://localhost:8000/api/allowdeny/logs');
        if (logsRes.data && logsRes.data.logs) {
          const antiBotLogs = logsRes.data.logs.filter(log => log.type === 'Anti-Bot');
          setRawLogs(antiBotLogs);
          
          // Build sessions from logs
          const sessionMap = {};
          antiBotLogs.forEach(log => {
            if (!sessionMap[log.ip]) {
              sessionMap[log.ip] = {
                ip: log.ip,
                app: log.app,
                hits: 0,
                verified: 0,
                blocked: 0,
                startTime: log.time,
                duration: 'Active'
              };
            }
            if (log.rule_name === 'Bot Challenge') sessionMap[log.ip].hits++;
            else if (log.rule_name === 'Challenge Passed') sessionMap[log.ip].verified++;
            else if (log.rule_name === 'Bot Blocked') sessionMap[log.ip].blocked++;
          });
          setSessions(Object.values(sessionMap));
        }
      } catch (e2) {
        console.error("Fallback fetch error:", e2);
      }
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [selectedAppId]);

  // --- TOGGLE PROTECTION (Real-time) ---
  const handleToggle = async () => {
    const activeApp = apps.find(a => a.id === parseInt(selectedAppId));
    if (!activeApp || togglingProtection) return;

    setTogglingProtection(true);
    const currentMode = activeApp.antibot_mode ? 1 : 0;
    const newMode = currentMode === 1 ? 0 : 1;
    
    // Optimistic Update
    const updatedApps = apps.map(a => 
      a.id === activeApp.id ? { ...a, antibot_mode: newMode } : a
    );
    setApps(updatedApps);

    try {
      await axios.put('http://localhost:8000/api/apps', {
        id: activeApp.id,
        name: activeApp.name,
        domain: activeApp.domain,
        port: activeApp.port,
        upstream: activeApp.upstream,
        defense_mode: activeApp.defense_mode || 1,
        antibot_mode: newMode
      });
      
      // stop showing updating... immediately
      setTogglingProtection(false);
      
      // wait for backend to commit, then sync once more
      setTimeout(fetchData, 1000);


    } catch (e) { 
      console.error("Toggle failed:", e);
      // Revert on failure
      setApps(apps);
      setTogglingProtection(false);
      alert("Failed to toggle protection. Please try again.");
    }
  };

  const currentApp = apps.find(a => a.id === parseInt(selectedAppId));
  
  // --- FILTERING ---
  const filteredLogs = useMemo(() => {
    return rawLogs.filter(item => {
      const matchApp = currentApp ? item.app === currentApp.name : true;
      const matchIp = filterIp ? item.ip?.includes(filterIp) : true;
      return matchApp && matchIp;
    });
  }, [rawLogs, filterIp, currentApp]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(item => {
      const matchApp = currentApp ? item.app === currentApp.name : true;
      const matchIp = filterIp ? item.ip?.includes(filterIp) : true;
      return matchApp && matchIp;
    });
  }, [sessions, filterIp, currentApp]);

  const activeData = view === 'SESSIONS' ? filteredSessions : filteredLogs;

  // --- STATS CALCULATION ---
  const totalHits = antiBotStats.total_challenges || sessions.reduce((acc, l) => acc + (l.hits || 0), 0);
  const totalVerified = antiBotStats.total_passed || sessions.reduce((acc, l) => acc + (l.verified || 0), 0);
  const totalBlocked = antiBotStats.total_blocked || sessions.reduce((acc, l) => acc + (l.blocked || 0), 0);
  const passRate = antiBotStats.pass_rate || (totalHits > 0 ? Math.round((totalVerified / totalHits) * 100) : 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div className="waf-bg-grid" />

      {/* BANNER */}
      {showBanner && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.08) 0%, rgba(0, 255, 136, 0.04) 100%)',
          borderRadius: '20px', padding: '32px', border: '1px solid rgba(0, 212, 255, 0.15)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ 
            position: 'absolute', top: '-50%', right: '-10%', width: '400px', height: '400px',
            background: 'radial-gradient(circle, rgba(0, 212, 255, 0.1) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h1 style={{ margin: '0 0 12px 0', fontSize: '28px', color: '#f0f4f8', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Bot size={32} color="#00d4ff" />
              Anti-Bot Protection
            </h1>
            <div style={{ color: '#8892a4', fontSize: '15px', maxWidth: '500px', lineHeight: '1.6' }}>
              Intelligently distinguishes real humans from automated programs using JavaScript challenges. 
              Blocks curl, wget, scrapy, and other automation tools automatically.
            </div>
            <div onClick={() => setShowBanner(false)} style={{ marginTop: '20px', color: '#00d4ff', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <X size={14} /> DISMISS
            </div>
          </div>
          <div style={{ 
            background: 'rgba(0,0,0,0.3)', 
            padding: '24px', 
            borderRadius: '16px', 
            border: '1px solid rgba(0, 212, 255, 0.2)', 
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(0, 212, 255, 0.1)'
          }}>
            <Shield size={56} color="#00d4ff" style={{ filter: 'drop-shadow(0 0 20px rgba(0, 212, 255, 0.5))' }} />
            <div style={{ fontSize: '12px', color: '#8892a4', marginTop: '12px', fontWeight: '500' }}>Dynamic JS Challenge</div>
          </div>
        </div>
      )}

      {/* STATS ROW */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <BotStatCard 
          label="Challenge Hits" 
          value={totalHits.toLocaleString()} 
          icon={Zap} 
          color="#3b82f6" 
          subtext="Challenges Served"
        />
        <BotStatCard 
          label="Verified Humans" 
          value={totalVerified.toLocaleString()} 
          icon={Users} 
          color="#10b981" 
          subtext="Passed Challenge"
        />
        <BotStatCard 
          label="Bots Blocked" 
          value={totalBlocked.toLocaleString()} 
          icon={Bot} 
          color="#ef4444" 
          subtext="Automation Detected"
        />
        <BotStatCard 
          label="Pass Rate" 
          value={`${passRate}%`} 
          icon={CheckCircle} 
          color="#f59e0b"
          subtext={passRate >= 80 ? "Healthy" : passRate >= 50 ? "Moderate" : "Under Attack"}
        />
      </div>

      {/* CONTROL TOOLBAR */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(20px)',
        padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap'
      }}>
        
        {/* VIEW TOGGLE */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '4px' }}>
          <button 
            onClick={() => setView('SESSIONS')}
            style={{
              background: view === 'SESSIONS' ? 'rgba(0, 212, 255, 0.15)' : 'transparent',
              color: view === 'SESSIONS' ? '#00d4ff' : '#8892a4',
              border: view === 'SESSIONS' ? '1px solid rgba(0, 212, 255, 0.3)' : '1px solid transparent',
              padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px',
              display: 'flex', gap: '6px', alignItems: 'center', transition: 'all 0.2s'
            }}
          >
            <Users size={14} /> Sessions
          </button>
          <button 
            onClick={() => setView('EVENTS')}
            style={{
              background: view === 'EVENTS' ? 'rgba(0, 212, 255, 0.15)' : 'transparent',
              color: view === 'EVENTS' ? '#00d4ff' : '#8892a4',
              border: view === 'EVENTS' ? '1px solid rgba(0, 212, 255, 0.3)' : '1px solid transparent',
              padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px',
              display: 'flex', gap: '6px', alignItems: 'center', transition: 'all 0.2s'
            }}
          >
            <List size={14} /> Events
          </button>
        </div>

        <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />

        {/* IP Search */}
        <div style={{ position: 'relative', width: '200px' }}>
          <input 
            placeholder="Filter by IP..." 
            value={filterIp} 
            onChange={(e) => setFilterIp(e.target.value)}
            style={{ 
              width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', 
              background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', 
              color: '#f0f4f8', outline: 'none', fontSize: '13px',
              transition: 'border-color 0.2s'
            }} 
          />
          <Search size={14} color="#5a6478" style={{ position: 'absolute', left: 12, top: 12 }} />
        </div>

        {/* App Selector */}
        <div style={{ position: 'relative', width: '220px' }}>
          <Globe size={14} color="#5a6478" style={{ position: 'absolute', left: 12, top: 12, zIndex: 10 }} />
          <select 
            value={selectedAppId} 
            onChange={(e) => setSelectedAppId(e.target.value)}
            style={{ 
              width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', 
              background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', 
              color: '#f0f4f8', outline: 'none', fontSize: '13px', appearance: 'none', cursor: 'pointer' 
            }}
          >
            {apps.map(a => <option key={a.id} value={a.id} style={{ background: '#0f172a' }}>{a.name}</option>)}
            {apps.length === 0 && <option value="">No Apps Found</option>}
          </select>
          <ChevronDown size={14} color="#5a6478" style={{ position: 'absolute', right: 12, top: 12, pointerEvents: 'none' }} />
        </div>

        <div style={{ flex: 1 }} />
        
        {/* Refresh Button */}
        <button 
          onClick={fetchData} 
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(0, 212, 255, 0.1)', border: '1px solid rgba(0, 212, 255, 0.3)',
            color: '#00d4ff', padding: '10px 16px', borderRadius: '10px', 
            cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '600', fontSize: '13px',
            opacity: loading ? 0.6 : 1, transition: 'all 0.2s'
          }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} style={{ transition: 'transform 0.3s' }} /> 
          {loading ? 'Loading...' : 'Refresh'}
        </button>

        {/* Protection Toggle */}
        {currentApp && (
          <button 
            onClick={handleToggle}
            disabled={togglingProtection}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: currentApp.antibot_mode 
                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%)' 
                : 'rgba(255, 255, 255, 0.05)',
              border: currentApp.antibot_mode 
                ? '1px solid rgba(16, 185, 129, 0.4)' 
                : '1px solid rgba(255, 255, 255, 0.15)',
              color: currentApp.antibot_mode ? '#10b981' : '#8892a4',
              padding: '10px 20px', borderRadius: '10px', 
              cursor: togglingProtection ? 'not-allowed' : 'pointer', 
              fontWeight: '700', fontSize: '13px', 
              transition: 'all 0.3s ease',
              boxShadow: currentApp.antibot_mode ? '0 4px 20px rgba(16, 185, 129, 0.2)' : 'none',
              opacity: togglingProtection ? 0.7 : 1
            }}
          >
            <Power size={16} style={{ 
              filter: currentApp.antibot_mode ? 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))' : 'none'
            }} /> 
            {togglingProtection ? 'Updating...' : (currentApp.antibot_mode ? 'Protection ON' : 'Protection OFF')}
          </button>
        )}

        {/* Overview Button */}
        <button 
          onClick={() => currentApp && navigate(`/application/${currentApp.id}`)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#f0f4f8', padding: '10px 20px', borderRadius: '10px',
            cursor: currentApp ? 'pointer' : 'not-allowed', opacity: currentApp ? 1 : 0.5,
            fontWeight: '600', fontSize: '13px', transition: 'all 0.2s'
          }}
        >
          <Eye size={16} /> Overview
        </button>

        {/* Settings Button */}
        <button 
          onClick={() => setShowSettings(true)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: '1px solid rgba(0, 212, 255, 0.3)',
            color: '#00d4ff', padding: '10px', borderRadius: '10px', cursor: 'pointer',
            width: '42px', height: '42px', transition: 'all 0.2s'
          }}
        >
          <Settings size={18} />
        </button>
      </div>

      {/* TABLE AREA */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(20px)',
        borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)',
        overflow: 'hidden', flex: 1
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
              {view === 'SESSIONS' ? (
                <>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>IP Address</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Application</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Stats</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>First Seen</th>
                </>
              ) : (
                <>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Action</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Time</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Source IP</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Application</th>
                  <th style={{ textAlign: 'left', padding: '18px 24px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.05em' }}>Details</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {activeData.map((item, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', transition: 'background 0.2s' }}>
                {view === 'SESSIONS' ? (
                  <>
                    <td style={{ padding: '20px 24px', color: '#f0f4f8', fontWeight: '700', fontFamily: 'JetBrains Mono, monospace' }}>{item.ip}</td>
                    <td style={{ padding: '20px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Globe size={16} color="#00d4ff" />
                        <span style={{ color: '#f0f4f8', fontWeight: '500' }}>{item.app}</span>
                      </div>
                    </td>
                    <td style={{ padding: '20px 24px' }}>
                      <div style={{ display: 'flex', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Zap size={12} color="#3b82f6" />
                          <span style={{ color: '#8892a4', fontSize: '12px' }}>Hits</span>
                          <span style={{ color: '#f0f4f8', fontWeight: '600' }}>{item.hits || 0}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <CheckCircle size={12} color="#10b981" />
                          <span style={{ color: '#8892a4', fontSize: '12px' }}>Verified</span>
                          <span style={{ color: item.verified > 0 ? '#10b981' : '#f0f4f8', fontWeight: '600' }}>{item.verified || 0}</span>
                        </div>
                        {(item.blocked || 0) > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Bot size={12} color="#ef4444" />
                            <span style={{ color: '#8892a4', fontSize: '12px' }}>Blocked</span>
                            <span style={{ color: '#ef4444', fontWeight: '600' }}>{item.blocked}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '20px 24px' }}>
                      <span style={{
                        background: item.verified > 0 ? 'rgba(16, 185, 129, 0.15)' : item.blocked > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                        border: item.verified > 0 ? '1px solid rgba(16, 185, 129, 0.3)' : item.blocked > 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
                        color: item.verified > 0 ? '#10b981' : item.blocked > 0 ? '#ef4444' : '#f59e0b',
                        padding: '5px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase'
                      }}>
                        {item.verified > 0 ? 'HUMAN' : item.blocked > 0 ? 'BOT' : 'PENDING'}
                      </span>
                    </td>
                    <td style={{ padding: '20px 24px', color: '#8892a4', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}>
                      {item.startTime || 'N/A'}
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{
                        background: item.action === 'Challenge Passed' || item.rule_name === 'Challenge Passed'
                          ? 'rgba(16, 185, 129, 0.15)' 
                          : item.action === 'Bot Blocked' || item.rule_name === 'Bot Blocked'
                            ? 'rgba(239, 68, 68, 0.15)'
                            : 'rgba(245, 158, 11, 0.15)',
                        border: item.action === 'Challenge Passed' || item.rule_name === 'Challenge Passed'
                          ? '1px solid rgba(16, 185, 129, 0.3)' 
                          : item.action === 'Bot Blocked' || item.rule_name === 'Bot Blocked'
                            ? '1px solid rgba(239, 68, 68, 0.3)'
                            : '1px solid rgba(245, 158, 11, 0.3)',
                        color: item.action === 'Challenge Passed' || item.rule_name === 'Challenge Passed'
                          ? '#10b981' 
                          : item.action === 'Bot Blocked' || item.rule_name === 'Bot Blocked'
                            ? '#ef4444'
                            : '#f59e0b',
                        padding: '5px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase'
                      }}>
                        {item.action === 'Challenge Passed' || item.rule_name === 'Challenge Passed' 
                          ? 'VERIFIED' 
                          : item.action === 'Bot Blocked' || item.rule_name === 'Bot Blocked'
                            ? 'BLOCKED'
                            : 'CHALLENGE'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', color: '#8892a4', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} /> {item.time}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', color: '#f0f4f8', fontFamily: 'JetBrains Mono, monospace' }}>{item.ip}</td>
                    <td style={{ padding: '16px 24px', color: '#e2e8f0' }}>{item.app}</td>
                    <td style={{ padding: '16px 24px', color: '#5a6478', fontSize: '13px', maxWidth: '300px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                      {item.reason || item.url || 'N/A'}
                    </td>
                  </>
                )}
              </tr>
            ))}
            {activeData.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#5a6478' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <Shield size={48} color="#3b4861" />
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: '500' }}>No bot activity recorded yet</div>
                  <div style={{ fontSize: '13px', marginTop: '8px' }}>
                    {currentApp?.antibot_mode 
                      ? "Anti-bot protection is active. Logs will appear when bots are detected."
                      : "Enable anti-bot protection to start monitoring bot traffic."}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* SETTINGS MODAL */}
      {showSettings && (
        <SettingsModal 
          onClose={() => setShowSettings(false)} 
          app={currentApp}
        />
      )}

      {/* Spin animation style */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default AntiBot;
