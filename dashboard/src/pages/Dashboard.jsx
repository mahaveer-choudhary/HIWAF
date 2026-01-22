import { useEffect, useState, useRef, useMemo } from "react";
import axios from "axios";
import Globe from "react-globe.gl";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import {
  Users, Activity, Globe as GlobeIcon, Shield, X, AlertTriangle, Zap, ServerCrash
} from "lucide-react";
import { StatCard, DonutWidget, ListWidget } from "../components/Widgets";
import API_BASE from "../config";
// import "../waf-styles/Dashboard.css";
import '../Dashboard.css';

// --- HELPERS ---
const SERVER_LOC = { lat: 20.5937, lng: 78.9629 };
const toArray = (d) => {
  if (!d) return [];
  if (Array.isArray(d)) return d;
  return Object.keys(d).map((k) => ({ name: k, value: d[k] })).sort((a, b) => b.value - a.value);
};

// --- IMPROVED MODAL ---
const DetailsModal = ({ title, data, onClose }) => {
  if (!data) return null;
  const list = Array.isArray(data) ? data : [];
  const maxValue = Math.max(...list.map(i => i.value || 0), 1);

  return (
    <div className="waf-modal-bg" onClick={onClose}>
      <div className="waf-modal-enhanced" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="waf-modal-head-enhanced">
          <div className="waf-modal-title-group">
            <div className="waf-modal-icon">
              <Activity size={18} />
            </div>
            <h3 className="waf-modal-title">{title}</h3>
          </div>
          <button className="waf-modal-close-enhanced" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="waf-modal-body-enhanced">
          {list.length === 0 ? (
            <div className="waf-modal-empty">No data available</div>
          ) : (
            list.map((item, i) => {
              const percent = ((item.value / maxValue) * 100).toFixed(0);
              return (
                <div key={i} className="waf-modal-row">
                  <div className="waf-modal-row-content">
                    <span className="waf-modal-row-name">{item.name}</span>
                    <span className="waf-modal-row-value">{item.value.toLocaleString()}</span>
                  </div>
                  <div className="waf-modal-bar-bg">
                    <div 
                      className="waf-modal-bar-fill" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="waf-modal-footer">
          <span className="waf-modal-count">{list.length} items</span>
          <button className="waf-modal-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};


// --- MAIN DASHBOARD ---
const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [apps, setApps] = useState([]);
  const [globeSize, setGlobeSize] = useState({ w: 580, h: 500 });
  const [modal, setModal] = useState({ show: false, title: "", data: [] });
  const globeEl = useRef();

  // 1. Fetch Stats AND Apps Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          axios.get(`${API_BASE}/api/stats`),
          axios.get(`${API_BASE}/api/apps`)
        ]);
        
        if (statsRes.data) setStats(statsRes.data);
        if (appsRes.data) setApps(appsRes.data);
      } catch (e) {
        console.error("Data Fetch Error:", e);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  // 2. Handle Resize & Zoom
  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById("globe-container");
      if (container) setGlobeSize({ w: container.offsetWidth, h: container.offsetHeight || 480 });
    };
    window.addEventListener("resize", handleResize);
    setTimeout(handleResize, 500);
    
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
      globeEl.current.controls().enableZoom = true;
    }
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Data processing
  const trafficData = stats.traffic_data || [];
  const totalReq = stats.total_requests || 0;
  
  // Safe Error Calculation
  const statusArray = toArray(stats.status_stats);
  const errors4xx = statusArray.filter(i => String(i.name).startsWith('4')).reduce((a,b)=>a+b.value,0);
  const errors5xx = statusArray.filter(i => String(i.name).startsWith('5')).reduce((a,b)=>a+b.value,0);
  
  // Map Data
  const pointsData = useMemo(() => {
    return stats.map_points || [];
  }, [stats.map_points]);

  const arcsData = useMemo(() => {
    return pointsData
      .filter((p) => p.lat !== 0 && p.lng !== 0)
      .map((point) => ({
        startLat: point.lat,
        startLng: point.lng,
        endLat: SERVER_LOC.lat,
        endLng: SERVER_LOC.lng,
        color: ["#00d4ff", "#10b981"],
      }));
  }, [pointsData]);

  const showModal = (title, data) => setModal({ show: true, title, data: data || [] });

  return (
    <div className="waf-dashboard">
      {/* Background Grid */}
      <div className="waf-bg-grid" />
      
      {/* 1. METRICS ROW */}
      <div className="grid-4">
        <StatCard label="Total Requests" value={totalReq} icon={<Activity size={20}/>} />
        <StatCard label="Page Views" value={totalReq} icon={<Activity size={20}/>} />
        <StatCard label="Unique Visitors" value={Math.floor(totalReq * 0.8)} icon={<Users size={20}/>} />
        <StatCard label="Unique IP" value={1} icon={<GlobeIcon size={20}/>} />
      </div>

      {/* 2. SECURITY ROW */}
      <div className="grid-4">
        <StatCard label="4xx Errors" value={errors4xx} icon={<AlertTriangle size={20}/>} isError={errors4xx > 0} />
        <StatCard label="5xx Errors" value={errors5xx} icon={<ServerCrash size={20}/>} isError={errors5xx > 0} />
        <StatCard label="Blocked" value={trafficData.length > 0 ? trafficData.at(-1).block : 0} icon={<Shield size={20}/>} isError />
        <StatCard label="QPS" value={trafficData.length > 0 ? trafficData.at(-1).req : 0} icon={<Zap size={20}/>} />
      </div>

      {/* 3. MAP + CHARTS */}
      <div className="main-split">
        
        {/* MAP CARD */}
        <div className="waf-card waf-map-card">
          <div className="waf-map-header-float">Live Threat Map</div>
          <div className="waf-map-content">
            <div id="globe-container" className="waf-map-globe">
              <Globe
                ref={globeEl} 
                width={globeSize.w} 
                height={globeSize.h}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundColor="rgba(0,0,0,0)"
                pointsData={pointsData} 
                pointColor={() => "#ef4444"} 
                pointAltitude={0.1} 
                pointRadius={0.6}
                arcsData={arcsData} 
                arcColor="color" 
                arcDashLength={0.5} 
                arcDashGap={0.3} 
                arcDashAnimateTime={1500} 
                arcStroke={0.8}
                arcsTransitionDuration={0}
                atmosphereColor="#00d4ff" 
                atmosphereAltitude={0.15}
              />
            </div>
            <div className="waf-map-sidebar">
              {(stats.top_countries || []).map((c, i) => (
                <div key={i}>
                  <div className="waf-geo-row">
                    <span>{c.name}</span>
                    <span className="waf-geo-val">{c.value}</span>
                  </div>
                  <div className="waf-geo-bar-bg">
                    <div 
                      className="waf-geo-bar-fill" 
                      style={{ 
                        width: `${(c.value/(totalReq||1))*100}%`, 
                        background: i === 0 
                          ? 'linear-gradient(90deg, #00d4ff, #3b82f6)' 
                          : 'linear-gradient(90deg, #334155, #475569)' 
                      }}
                    />
                  </div>
                </div>
              ))}
              {(stats.top_countries || []).length === 0 && (
                <div style={{textAlign:'center', color:'#5a6478', fontSize:13}}>No Geo Data</div>
              )}
            </div>
          </div>
        </div>

        {/* CHARTS */}
        <div className="waf-charts-col">
          <div className="waf-card waf-chart-card">
            <div className="waf-card-header">
              <span className="waf-card-title">Request Traffic</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    background: 'rgba(15, 23, 42, 0.95)', 
                    backdropFilter: 'blur(20px)',
                    color: '#fff' 
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="req" 
                  stroke="#00d4ff" 
                  fill="url(#cyanGradient)" 
                  strokeWidth={2} 
                />
                <defs>
                  <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#00d4ff" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="waf-card waf-chart-card">
            <div className="waf-card-header">
              <span className="waf-card-title">Blocked Attacks</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    background: 'rgba(15, 23, 42, 0.95)', 
                    backdropFilter: 'blur(20px)',
                    color: '#fff' 
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="block" 
                  stroke="#ef4444" 
                  fill="url(#redGradient)" 
                  strokeWidth={2} 
                />
                <defs>
                  <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. LISTS */}
      <div className="grid-2">
        <DonutWidget 
          title="User Clients (OS)" 
          data={stats.os_stats} 
          onMore={() => showModal('User Clients', toArray(stats.os_stats))} 
        />
        <DonutWidget 
          title="Response Status" 
          data={stats.status_stats} 
          onMore={() => showModal('Status Codes', toArray(stats.status_stats))} 
        />
        <ListWidget 
          title="Top Browsers" 
          data={stats.browser_stats} 
          color="#f59e0b" 
          onMore={() => showModal('Browsers', stats.browser_stats)}
        />
        <ListWidget 
          title="Popular Pages" 
          data={stats.path_stats} 
          color="#00d4ff" 
          onMore={() => showModal('Pages', stats.path_stats)}
        />
      </div>
        
      {/* 5. TRAFFIC SPLIT & ATTACK TYPES */}
      <div className="grid-2">
        <DonutWidget 
          title="Traffic Split" 
          data={stats.traffic_split} 
          customColors={['#10b981', '#ef4444']} 
        />
        <ListWidget 
          title="Attack Types" 
          data={stats.attack_types} 
          color="#ef4444" 
          onMore={() => showModal('Attack Types', stats.attack_types)} 
        />
      </div>

      {/* 6. PER-APPLICATION RESPONSE STATUS */}
      <div className="waf-card" style={{ gridColumn: '1 / -1', minHeight: 'auto' }}>
        <div className="waf-card-header">
          <div className="waf-card-title">Per-Application Response Status</div>
        </div>
        
        <div className="waf-app-grid">
          {apps.map((app, i) => {
            const statusDetail = (stats.per_app_status || []).find(s => s.app === app.name) || {};
            const finalCodes = { ...statusDetail };
            delete finalCodes.app;

            if (app.blocked > 0) {
              finalCodes['403'] = (finalCodes['403'] || 0) + app.blocked;
            }

            const totalLogged = Object.values(finalCodes).reduce((a, b) => a + b, 0);
            const totalRequests = app.requests || 0;
            const connectionErrors = Math.max(0, totalRequests - totalLogged);

            if (connectionErrors > 0) {
              finalCodes['502'] = (finalCodes['502'] || 0) + connectionErrors;
            }

            const sortedKeys = Object.keys(finalCodes).sort((a, b) => parseInt(a) - parseInt(b));

            return (
              <div key={i} className="waf-app-row">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="waf-app-name">{app.name}</span>
                  <span className="waf-app-sub">{app.domain}:{app.port}</span>
                </div>
                
                <div className="waf-app-badges">
                  {sortedKeys.length > 0 ? (
                    sortedKeys.map((code) => {
                      const val = finalCodes[code];
                      const c = String(code);
                      let badgeClass = 'status-neutral';
                      
                      if (c.startsWith('2')) badgeClass = 'status-2xx';
                      else if (c === '403') badgeClass = 'status-403';
                      else if (c.startsWith('4')) badgeClass = 'status-404';
                      else if (c.startsWith('5')) badgeClass = 'status-5xx';

                      return (
                        <span key={code} className={`waf-status-badge ${badgeClass}`}>
                          {code}: {val.toLocaleString()}
                        </span>
                      );
                    })
                  ) : (
                    <span className="waf-status-badge status-neutral" style={{ opacity: 0.5 }}>
                      Waiting for Traffic...
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          
          {apps.length === 0 && (
            <div className="waf-empty-state">No Applications Configured</div>
          )}
        </div>
      </div>

      {modal.show && (
        <DetailsModal 
          title={modal.title} 
          data={modal.data} 
          onClose={() => setModal({ ...modal, show: false })} 
        />
      )}
    </div>
  );
};

export default Dashboard;
