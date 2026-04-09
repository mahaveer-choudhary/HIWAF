import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Globe, Plus, Shield, Trash2, 
  Search, ExternalLink, Activity, Server, Zap, Settings, X, Hash, Type 
} from 'lucide-react';
// import '../waf-styles/Dashboard.css';
import '../Dashboard.css';

// --- COMPONENT: STAT WIDGET ---
const StatWidget = ({ title, value, subtext, icon: Icon, color }) => (
  <div style={{
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '16px',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    flex: 1,
    minWidth: '220px',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  }}>
    <div style={{
      width: '52px',
      height: '52px',
      borderRadius: '14px',
      background: `linear-gradient(135deg, ${color}25, ${color}10)`,
      color: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: `0 0 20px ${color}15`
    }}>
      <Icon size={24} />
    </div>
    <div>
      <div style={{ color: '#8892a4', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>{title}</div>
      <div style={{ color: '#f0f4f8', fontSize: '26px', fontWeight: '700', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>{value}</div>
      {subtext && <div style={{ color: color, fontSize: '12px', fontWeight: '600', marginTop: '6px' }}>{subtext}</div>}
    </div>
  </div>
);

// --- COMPONENT: APP CARD ---
const AppCard = ({ app, onDelete, onEdit }) => {
  const navigate = useNavigate();
  const statusColor = app.defense ? '#10b981' : '#f59e0b';

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: '20px',
      padding: '0',
      overflow: 'hidden',
      position: 'relative',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.2)';
      e.currentTarget.style.boxShadow = '0 8px 40px rgba(0, 212, 255, 0.1)';
      e.currentTarget.style.transform = 'translateY(-4px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.transform = 'translateY(0)';
    }}
    >
      {/* Status Strip */}
      <div style={{ height: '4px', background: `linear-gradient(90deg, ${statusColor}, ${statusColor}88)`, width: '100%' }} />

      <div style={{ padding: '28px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(59, 130, 246, 0.1))',
              color: '#00d4ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(0, 212, 255, 0.2)'
            }}>
              <Globe size={26} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#f0f4f8' }}>{app.name}</h3>
              <a href={`http://${app.domain}`} target="_blank" rel="noreferrer" style={{
                color: '#8892a4',
                fontSize: '13px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                marginTop: '6px',
                transition: 'color 0.2s'
              }}>
                {app.domain} <ExternalLink size={11} />
              </a>
            </div>
          </div>
          <div
            onClick={() => onEdit(app)}
            style={{
              cursor: 'pointer',
              padding: '10px',
              borderRadius: '10px',
              color: '#8892a4',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              transition: 'all 0.2s'
            }}
          >
            <Settings size={18} />
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '14px 16px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div style={{ fontSize: '11px', color: '#8892a4', fontWeight: '600', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Requests</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#f0f4f8', fontFamily: 'JetBrains Mono, monospace' }}>{(app.requests || 0).toLocaleString()}</div>
          </div>
          <div style={{
            background: 'rgba(239, 68, 68, 0.06)',
            padding: '14px 16px',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.15)'
          }}>
            <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: '600', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blocked</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#ef4444', fontFamily: 'JetBrains Mono, monospace' }}>{(app.blocked || 0).toLocaleString()}</div>
          </div>
        </div>

        {/* Info Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#8892a4', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={14} color="#5a6478" />
            <span style={{ fontFamily: 'JetBrains Mono, monospace', background: 'rgba(255, 255, 255, 0.04)', padding: '3px 8px', borderRadius: '6px' }}>{app.upstream}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontWeight: '600' }}>{app.port}</span> / {app.protocol || 'HTTP'}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '20px' }}>
          <button
            onClick={() => navigate(`/application/${app.id}`)}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(255, 255, 255, 0.03)',
              color: '#f0f4f8',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Overview
          </button>
          <button
            onClick={() => navigate('/attacks')}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(255, 255, 255, 0.03)',
              color: '#f0f4f8',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Logs
          </button>
          <button
            onClick={() => onDelete(app.id)}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              background: 'rgba(239, 68, 68, 0.08)',
              color: '#ef4444',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- ADD/EDIT APP MODAL ---
const AddAppModal = ({ onClose, onSave, initialData }) => {
  const [focusedField, setFocusedField] = useState(null);
  const [app, setApp] = useState({ name: '', domain: '', port: '80', protocol: 'HTTP', upstream: '', id: null });

  useEffect(() => { if (initialData) setApp(initialData); }, [initialData]);

  const handleSubmit = () => {
    if (!app.name || !app.domain || !app.upstream) return alert("Please fill in required fields.");
    onSave(app);
  };

  const getInputContainerStyle = (fieldName) => ({
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.02)',
    border: focusedField === fieldName ? '2px solid #00d4ff' : '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '2px 16px',
    transition: 'all 0.2s ease',
    boxShadow: focusedField === fieldName ? '0 0 20px rgba(0, 212, 255, 0.15)' : 'none'
  });

  const inputStyle = {
    border: 'none',
    background: 'transparent',
    width: '100%',
    padding: '14px 10px',
    fontSize: '14px',
    outline: 'none',
    color: '#f0f4f8',
    fontWeight: '500'
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(8px)',
      zIndex: 2000,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        width: '580px',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5), 0 0 40px rgba(0, 212, 255, 0.1)',
        overflow: 'hidden',
        animation: 'modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}>
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, transparent 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '20px', color: '#f0f4f8', fontWeight: '700' }}>
              {initialData ? 'Edit Application' : 'New Application'}
            </h3>
          </div>
          <div
            onClick={onClose}
            style={{
              cursor: 'pointer',
              color: '#8892a4',
              padding: '10px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s'
            }}
          >
            <X size={20} />
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
              Domain <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={getInputContainerStyle('domain')}>
              <Globe size={18} color={focusedField === 'domain' ? '#00d4ff' : '#5a6478'} />
              <input
                placeholder="e.g. app.example.com"
                value={app.domain}
                onChange={e => setApp({ ...app, domain: e.target.value })}
                onFocus={() => setFocusedField('domain')}
                onBlur={() => setFocusedField(null)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
                Port <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <div style={getInputContainerStyle('port')}>
                <Hash size={18} color={focusedField === 'port' ? '#00d4ff' : '#5a6478'} />
                <input
                  value={app.port}
                  onChange={e => setApp({ ...app, port: e.target.value })}
                  onFocus={() => setFocusedField('port')}
                  onBlur={() => setFocusedField(null)}
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>Protocol</label>
              <div style={{
                display: 'flex',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '12px',
                padding: '4px',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                {['HTTP', 'HTTPS'].map(proto => (
                  <div
                    key={proto}
                    onClick={() => setApp({ ...app, protocol: proto })}
                    style={{
                      padding: '10px 22px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '700',
                      background: app.protocol === proto ? 'linear-gradient(135deg, #00d4ff, #3b82f6)' : 'transparent',
                      color: app.protocol === proto ? '#fff' : '#8892a4',
                      boxShadow: app.protocol === proto ? '0 4px 15px rgba(0, 212, 255, 0.3)' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {proto}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
              Upstream IP <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={getInputContainerStyle('upstream')}>
              <Server size={18} color={focusedField === 'upstream' ? '#00d4ff' : '#5a6478'} />
              <input
                placeholder="e.g. 192.168.1.50:8080"
                value={app.upstream}
                onChange={e => setApp({ ...app, upstream: e.target.value })}
                onFocus={() => setFocusedField('upstream')}
                onBlur={() => setFocusedField(null)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
              Name <span style={{ color: '#5a6478', fontWeight: 'normal' }}>(Optional)</span>
            </label>
            <div style={getInputContainerStyle('name')}>
              <Type size={18} color={focusedField === 'name' ? '#00d4ff' : '#5a6478'} />
              <input
                placeholder="My Web Service"
                value={app.name}
                onChange={e => setApp({ ...app, name: e.target.value })}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        <div style={{
          padding: '24px 32px',
          background: 'rgba(0, 0, 0, 0.2)',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#8892a4',
              padding: '12px 28px',
              borderRadius: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
              border: 'none',
              color: '#fff',
              padding: '12px 36px',
              borderRadius: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(0, 212, 255, 0.35)',
              transition: 'all 0.2s'
            }}
          >
            {initialData ? 'Save Changes' : 'Create App'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
const Applications = () => {
  const [apps, setApps] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [search, setSearch] = useState('');

  const loadApps = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/apps');
      setApps(res.data);
    } catch (e) { console.error("Error loading apps:", e); }
  };

  useEffect(() => { loadApps(); }, []);

  const totalReq = apps.reduce((acc, curr) => acc + (curr.requests || 0), 0);
  const totalBlk = apps.reduce((acc, curr) => acc + (curr.blocked || 0), 0);

  const handleSaveApp = async (appData) => {
    try {
      let cleanUpstream = appData.upstream;
      if (!cleanUpstream.startsWith('http')) {
        const prefix = appData.protocol === 'HTTPS' ? 'https://' : 'http://';
        cleanUpstream = `${prefix}${cleanUpstream}`;
      }
      const payload = { ...appData, upstream: cleanUpstream };

      if (appData.id) {
        await axios.put('http://localhost:8000/api/apps', payload);
      } else {
        await axios.post('http://localhost:8000/api/apps', payload);
      }

      setShowModal(false);
      setEditingApp(null);
      loadApps();
    } catch (e) { alert("Failed to save application"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this protection?")) {
      await axios.delete(`http://localhost:8000/api/apps?id=${id}`);
      loadApps();
    }
  };

  const filteredApps = apps.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.domain.includes(search));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '32px', paddingBottom: '40px' }}>
      
      {/* Background Grid */}
      <div className="waf-bg-grid" />

      {/* 1. TOP SUMMARY WIDGETS */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <StatWidget title="Total Apps" value={apps.length} icon={Server} color="#00d4ff" />
        <StatWidget title="Total Requests" value={totalReq} icon={Activity} color="#10b981" subtext="All Time" />
        <StatWidget title="Threats Blocked" value={totalBlk} icon={Shield} color="#ef4444" subtext={`${Math.round((totalBlk / (totalReq || 1)) * 100)}% Rate`} />
        <StatWidget title="System Health" value="Healthy" icon={Zap} color="#f59e0b" subtext="All Systems Operational" />
      </div>

      {/* 2. HEADER & SEARCH */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, color: '#f0f4f8', fontSize: '26px', fontWeight: '700' }}>Applications</h2>
          <div style={{ color: '#8892a4', fontSize: '14px', marginTop: '6px' }}>Manage your protected web services.</div>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} color="#5a6478" style={{ position: 'absolute', left: '14px', top: '13px' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search domains..."
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#f0f4f8',
                padding: '12px 12px 12px 44px',
                borderRadius: '12px',
                width: '260px',
                outline: 'none',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
            />
          </div>
          <button
            onClick={() => { setEditingApp(null); setShowModal(true); }}
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
              border: 'none',
              color: '#fff',
              padding: '12px 28px',
              borderRadius: '12px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(0, 212, 255, 0.3)',
              transition: 'all 0.2s'
            }}
          >
            <Plus size={20} /> New App
          </button>
        </div>
      </div>

      {/* 3. APP GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '24px' }}>
        {filteredApps.map(app => (
          <AppCard key={app.id} app={app} onDelete={handleDelete} onEdit={(a) => { setEditingApp(a); setShowModal(true); }} />
        ))}
        {filteredApps.length === 0 && (
          <div style={{
            gridColumn: '1/-1',
            textAlign: 'center',
            padding: '80px',
            color: '#5a6478',
            border: '2px dashed rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            background: 'rgba(15, 23, 42, 0.4)'
          }}>
            <Globe size={52} color="#3a4558" style={{ marginBottom: '20px', opacity: 0.5 }} />
            <div style={{ fontSize: '17px', fontWeight: '600', color: '#8892a4' }}>No applications found.</div>
            <div style={{ fontSize: '14px', marginTop: '10px' }}>Add a new application to start protecting your traffic.</div>
          </div>
        )}
      </div>

      {showModal && <AddAppModal initialData={editingApp} onClose={() => setShowModal(false)} onSave={handleSaveApp} />}
    </div>
  );
};

export default Applications;
