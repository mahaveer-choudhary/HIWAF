import React, { useCallback } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// ============================================
// WAF WIDGETS - GLASSMORPHISM THEME
// ============================================

const CHART_COLORS = ['#00d4ff', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

// --- STAT CARD WITH CURSOR-TRACKING GLOW ---
export const StatCard = ({ label, value, icon, isError = false, subtext }) => {
  // Handle mouse move for cursor-tracking glow effect
  const handleMouseMove = useCallback((e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  }, []);

  return (
    <div
      className={`waf-stat-card ${isError ? 'alert' : ''}`}
      onMouseMove={handleMouseMove}
    >
      <div className={`waf-stat-icon ${isError ? 'error' : ''}`}>
        {icon}
      </div>
      <div className="waf-stat-content">
        <div className="waf-stat-label">{label}</div>
        <div className="waf-stat-val">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {subtext && <div className="waf-stat-sub">{subtext}</div>}
      </div>
    </div>
  );
};

// --- DONUT WIDGET ---
export const DonutWidget = ({ title, data, onMore, customColors }) => {
  const chartData = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return Object.keys(data)
      .map(k => ({ name: k, value: data[k] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [data]);

  const colors = customColors || CHART_COLORS;

  if (chartData.length === 0) {
    return (
      <div className="waf-card">
        <div className="waf-card-header">
          <span className="waf-card-title">{title}</span>
        </div>
        <div className="waf-empty-state">No data available</div>
      </div>
    );
  }

  return (
    <div className="waf-card">
      <div className="waf-card-header">
        <span className="waf-card-title">{title}</span>
        {onMore && (
          <button className="waf-btn-more" onClick={onMore}>View All</button>
        )}
      </div>
      <div className="waf-donut-container">
        <ResponsiveContainer width={160} height={160}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={72}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '12px 16px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              }}
              itemStyle={{
                color: '#f0f4f8',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '12px'
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="waf-donut-legend">
          {chartData.slice(0, 5).map((item, i) => (
            <div key={i} className="waf-legend-item">
              <div className="waf-legend-dot" style={{ background: colors[i % colors.length] }} />
              <span className="waf-legend-label">{item.name}</span>
              <span className="waf-legend-value">{item.value.toLocaleString()}</span>
            </div>
          ))}
          {chartData.length > 5 && (
            <div className="waf-legend-item" style={{ opacity: 0.6 }}>
              <span className="waf-legend-label">+{chartData.length - 5} more</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- LIST WIDGET ---
export const ListWidget = ({ title, data, color = '#00d4ff', onMore }) => {
  const listData = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    return Object.keys(data)
      .map(k => ({ name: k, value: data[k] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [data]);

  const maxValue = Math.max(...listData.map(i => i.value || 0), 1);

  if (listData.length === 0) {
    return (
      <div className="waf-card">
        <div className="waf-card-header">
          <span className="waf-card-title">{title}</span>
        </div>
        <div className="waf-empty-state">No data available</div>
      </div>
    );
  }

  return (
    <div className="waf-card">
      <div className="waf-card-header">
        <span className="waf-card-title">{title}</span>
        {onMore && (
          <button className="waf-btn-more" onClick={onMore}>View All</button>
        )}
      </div>
      <div style={{ flex: 1 }}>
        {listData.map((item, i) => {
          const percent = ((item.value / maxValue) * 100).toFixed(0);
          return (
            <div key={i} className="waf-list-item">
              <div className="waf-list-row">
                <span className="waf-list-name" title={item.name}>{item.name}</span>
                <span className="waf-list-val">{item.value.toLocaleString()}</span>
              </div>
              <div className="waf-list-bar-bg">
                <div
                  className="waf-list-bar-fill"
                  style={{
                    width: `${percent}%`,
                    background: `linear-gradient(90deg, ${color}, ${color}88)`,
                    boxShadow: `0 0 10px ${color}40`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- MINI STAT (for other pages) ---
export const MiniStatWidget = ({ title, value, subtext, icon: Icon, color }) => (
  <div style={{
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '16px',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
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
      flexShrink: 0,
      boxShadow: `0 0 20px ${color}20`
    }}>
      <Icon size={24} />
    </div>
    <div>
      <div style={{
        color: '#8892a4',
        fontSize: '11px',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        marginBottom: '6px'
      }}>
        {title}
      </div>
      <div style={{
        color: '#f0f4f8',
        fontSize: '26px',
        fontWeight: '700',
        fontFamily: 'JetBrains Mono, monospace',
        lineHeight: '1'
      }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      {subtext && (
        <div style={{ color: color, fontSize: '12px', fontWeight: '600', marginTop: '6px' }}>
          {subtext}
        </div>
      )}
    </div>
  </div>
);

const Widgets = { StatCard, DonutWidget, ListWidget, MiniStatWidget };
export default Widgets;
