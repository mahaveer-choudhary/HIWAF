import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const COLORS = ['#38bdf8', '#f43f5e', '#fbbf24', '#8b5cf6', '#22c55e', '#64748b'];

export const StatCard = ({ label, value, icon, isError = false }) => {
  const displayVal = typeof value === 'number' && value >= 1000 
    ? (value / 1000).toFixed(1) + 'k' 
    : value;

  return (
    <div className={`waf-stat-card ${isError ? 'alert' : ''}`}>
      <div className="waf-stat-label">{label}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="waf-stat-val" style={{ color: isError ? '#f43f5e' : 'inherit' }}>{displayVal}</div>
        {icon && <div style={{ color: '#94a3b8' }}>{icon}</div>}
      </div>
    </div>
  );
};

// --- DONUT WIDGET (UPDATED for Custom Colors) ---
export const DonutWidget = ({ title, data, onMore, customColors }) => {
  let chartData = [];
  if (Array.isArray(data)) chartData = data;
  else chartData = Object.keys(data || {}).map(k => ({ name: k, value: data[k] }));
  chartData.sort((a, b) => b.value - a.value);

  const hasData = chartData.length > 0 && chartData.some(d => d.value > 0);
  const palette = customColors || COLORS;

  return (
    <div className="waf-card" style={{ minHeight: '320px' }}>
      <div className="waf-card-header">
        <div className="waf-card-title">{title}</div>
        {onMore && <button className="waf-btn-more" onClick={onMore}>Details</button>}
      </div>

      {!hasData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 13 }}>Waiting for data...</div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1, padding: '0 10px' }}>
          <div style={{ width: 140, height: 140 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={chartData} innerRadius={50} outerRadius={65} paddingAngle={2} dataKey="value" stroke="none">
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={palette[i % palette.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', background: '#1e293b', color: '#fff' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {chartData.slice(0, 5).map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: palette[i % palette.length] }} />
                  {item.name}
                </div>
                <span style={{ fontWeight: 700, color: '#f8fafc' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ListWidget = ({ title, data, color = "#38bdf8", onMore }) => {
  const hasData = data && data.length > 0;
  
  return (
    <div className="waf-card" style={{ minHeight: '320px' }}>
      <div className="waf-card-header">
        <div className="waf-card-title">{title}</div>
        {onMore && <button className="waf-btn-more" onClick={onMore}>Details</button>}
      </div>

      {!hasData ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 13 }}>Waiting for data...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '10px 0' }}>
          {data.slice(0, 5).map((item, i) => {
            const max = data[0]?.value || 1;
            const percent = (item.value / max) * 100;
            return (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px', color: '#e2e8f0' }}>
                  <span>{item.name}</span>
                  <span style={{ fontWeight: 'bold', fontFamily: 'monospace' }}>{item.value}</span>
                </div>
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${percent}%`, height: '100%', background: color, borderRadius: '2px' }}></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};