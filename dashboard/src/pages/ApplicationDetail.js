import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Shield, Globe, Activity, FileText, Lock, CheckCircle, Edit2, Zap } from 'lucide-react';
// import '../waf-styles/Dashboard.css';
import '../Dashboard.css';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);

  useEffect(() => {
    const fetchApp = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/apps');
        const found = res.data.find(a => a.id === parseInt(id));
        setApp(found);
      } catch (e) { console.error(e); }
    };
    fetchApp();
  }, [id]);

  if (!app) return (
    <div style={{
      color: '#8892a4',
      padding: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      fontSize: '15px'
    }}>
      Loading Application...
    </div>
  );

  // --- PASTE THIS NEW FUNCTION HERE ---
  const toggleMode = async (modeType) => {
    if (!app) return;
    const newApp = { ...app };
    
    if (modeType === 'defense') {
      newApp.defense_mode = app.defense_mode ? 0 : 1;
    } else if (modeType === 'antibot') {
      newApp.antibot_mode = app.antibot_mode ? 0 : 1;
    }

    setApp(newApp); // Optimistic Update

    try {
      await axios.put('http://localhost:8000/api/apps', {
        ...newApp,
        defense: undefined, 
        defense_mode: newApp.defense_mode,
        antibot_mode: newApp.antibot_mode
      });
    } catch (e) {
      console.error("Update failed", e);
      setApp(app); // Revert on failure
    }
  };
  // ------------------------------------

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Background Grid */}
      <div className="waf-bg-grid" />

      {/* 1. HEADER CARD */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '28px 32px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <button
            onClick={() => navigate('/applications')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              cursor: 'pointer',
              color: '#8892a4',
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              borderRadius: '12px',
              transition: 'all 0.2s'
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div style={{
            width: '56px',
            height: '56px',
            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(59, 130, 246, 0.1))',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#00d4ff',
            border: '1px solid rgba(0, 212, 255, 0.2)'
          }}>
            <Globe size={26} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '22px', color: '#f0f4f8', fontWeight: '700' }}>{app.name}</h2>
            <div style={{ color: '#8892a4', fontSize: '14px', marginTop: '4px' }}>{app.domain}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '28px', alignItems: 'center' }}>
          {/* 1. Request Stats (Kept same) */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#8892a4', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Requests</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f0f4f8', fontFamily: 'JetBrains Mono, monospace' }}>{(app.requests || 0).toLocaleString()}</div>
          </div>

          {/* 2. Blocked Stats (Kept same) */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Blocked</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444', fontFamily: 'JetBrains Mono, monospace' }}>{(app.blocked || 0).toLocaleString()}</div>
          </div>

          {/* Separator Line */}
          <div style={{ height: '40px', width: '1px', background: 'rgba(255, 255, 255, 0.08)' }} />

          {/* 3. NEW: Anti-Bot Toggle Button */}
          <button 
            onClick={() => toggleMode('antibot')}
            style={{
              background: app.antibot_mode ? 'rgba(0, 212, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: app.antibot_mode ? '1px solid rgba(0, 212, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
              color: app.antibot_mode ? '#00d4ff' : '#8892a4',
              padding: '10px 20px',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {app.antibot_mode ? 'Anti-Bot On' : 'Anti-Bot Off'} 
            <Zap size={16} />
          </button>

          {/* 4. UPDATED: Defense Toggle Button */}
          <button 
            onClick={() => toggleMode('defense')}
            style={{
              background: app.defense_mode ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: app.defense_mode ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
              color: app.defense_mode ? '#10b981' : '#8892a4',
              padding: '10px 20px',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {app.defense_mode ? 'Defense On' : 'Defense Off'} 
            <Shield size={16} />
          </button>
        </div>
      </div>

      {/* 2. INFO CARD */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '36px',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <h3 style={{
          margin: '0 0 28px 0',
          fontSize: '16px',
          color: '#f0f4f8',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          fontWeight: '600'
        }}>
          Basic Info
          <Edit2 size={14} color="#5a6478" style={{ cursor: 'pointer' }} />
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '180px 1fr',
          gap: '24px',
          fontSize: '14px',
          marginBottom: '40px'
        }}>
          <div style={{ color: '#8892a4' }}>Application Domain</div>
          <div style={{ color: '#f0f4f8', fontWeight: '600' }}>{app.domain}</div>

          <div style={{ color: '#8892a4' }}>Listening Port</div>
          <div>
            <span style={{
              background: 'rgba(0, 212, 255, 0.1)',
              color: '#00d4ff',
              padding: '4px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              border: '1px solid rgba(0, 212, 255, 0.2)'
            }}>
              {app.port}/HTTP
            </span>
          </div>

          <div style={{ color: '#8892a4' }}>Access Method</div>
          <div>
            <span style={{
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#8892a4',
              padding: '4px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              Reverse Proxy
            </span>
          </div>

          <div style={{ color: '#8892a4' }}>Upstream Target</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f0f4f8', fontWeight: '600' }}>
            {app.upstream}
            <CheckCircle size={16} color="#10b981" />
          </div>
        </div>

        <h3 style={{ margin: '0 0 24px 0', fontSize: '16px', color: '#f0f4f8', fontWeight: '600' }}>Security Modules</h3>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '40px', flexWrap: 'wrap' }}>
          <div style={{
            border: '1px solid rgba(0, 212, 255, 0.3)',
            background: 'rgba(0, 212, 255, 0.08)',
            color: '#00d4ff',
            padding: '12px 24px',
            borderRadius: '12px',
            fontWeight: '600',
            fontSize: '13px',
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <Activity size={18} /> HTTP Flood
          </div>
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            color: '#5a6478',
            padding: '12px 24px',
            borderRadius: '12px',
            fontWeight: '600',
            fontSize: '13px',
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <Lock size={18} /> Bot Protect
          </div>
          <div style={{
            border: '1px solid rgba(0, 212, 255, 0.3)',
            background: 'rgba(0, 212, 255, 0.08)',
            color: '#00d4ff',
            padding: '12px 24px',
            borderRadius: '12px',
            fontWeight: '600',
            fontSize: '13px',
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <Shield size={18} /> WAF Attacks
          </div>
        </div>

        <h3 style={{ margin: '0 0 24px 0', fontSize: '16px', color: '#f0f4f8', fontWeight: '600' }}>Actions</h3>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            onClick={() => navigate('/attacks')}
            style={{
              border: '1px solid rgba(0, 212, 255, 0.3)',
              background: 'rgba(0, 212, 255, 0.08)',
              color: '#00d4ff',
              padding: '12px 28px',
              borderRadius: '12px',
              display: 'flex',
              gap: '10px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px',
              transition: 'all 0.2s'
            }}
          >
            <FileText size={18} /> View Access Logs
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;
