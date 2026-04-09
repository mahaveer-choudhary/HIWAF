import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Zap,
  Layout,
  AlertTriangle,
  Lock,
  Users,
  Settings,
  Shield,
  Activity,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// --- Configuration ---
const navItems = [
  { label: "Statistics", path: "/dashboard", icon: Zap },
  { label: "Applications", path: "/applications", icon: Layout },
  { label: "Attacks", path: "/attacks", icon: AlertTriangle },
  { label: "Allow & Deny", path: "/allow", icon: Lock },
  { label: "Anti-Bot", path: "/AntiBot", icon: Users },
  { label: "Settings", path: "/settings", icon: Settings },
];

const SidebarTest = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      <style>{`
        /* LAYOUT & STRUCTURE (Floating Glassmorphism) */
        .waf-sidebar-test {
          width: 270px;
          height: calc(100vh - 40px);
          margin: 20px; /* Floating effect margin */
          background: rgba(15, 20, 30, 0.65); /* Sleek translucent dark */
          border: 1px solid rgba(255, 255, 255, 0.08); /* Subtle glass edge */
          border-radius: 24px;
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 20px;
          flex-shrink: 0;
          overflow: visible; /* to allow tooltip popouts if needed */
          z-index: 50;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.1);
          transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .waf-sidebar-test.collapsed {
          width: 88px;
        }

        /* Ambient Glow behind the sidebar */
        .sidebar-glow-blob {
          position: absolute;
          width: 200px;
          height: 200px;
          background: rgba(6, 182, 212, 0.15);
          filter: blur(60px);
          border-radius: 50%;
          top: -50px;
          left: -50px;
          z-index: 0;
          pointer-events: none;
        }

        /* Logo Section */
        .waf-sidebar-logo-container {
          padding: 32px 24px 28px;
          display: flex;
          align-items: center;
          gap: 14px;
          position: relative;
          z-index: 2;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          margin-bottom: 16px;
          cursor: pointer;
        }
        
        .waf-logo-icon-box {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(59, 130, 246, 0.2));
          border: 1px solid rgba(6, 182, 212, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.2);
        }

        .waf-logo-text-new {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: 0.5px;
          background: linear-gradient(to right, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          font-family: 'Inter', sans-serif;
          white-space: nowrap;
          transition: opacity 0.3s, width 0.3s;
        }
        
        .waf-sidebar-test.collapsed .waf-logo-text-new {
          opacity: 0;
          width: 0;
          pointer-events: none;
        }

        /* Navigation Container */
        .waf-nav-new {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 0 12px; /* Margin from edges to create pills */
          flex: 1; /* Pushes bottom items down */
          position: relative;
          z-index: 2;
          overflow-y: auto;
        }

        .waf-nav-new::-webkit-scrollbar {
          width: 4px;
        }
        .waf-nav-new::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
        }

        /* Individual Nav Item (Pill style) */
        .waf-nav-item-new {
          position: relative;
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-radius: 14px;
          cursor: pointer;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          color: #94a3b8;
          border: 1px solid transparent;
        }

        .waf-nav-item-new:hover {
          color: #e2e8f0;
          background: rgba(255, 255, 255, 0.04);
          transform: translateX(4px);
        }

        /* Active State */
        .waf-nav-item-new.active {
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(59, 130, 246, 0.05) 100%);
          border: 1px solid rgba(6, 182, 212, 0.2);
          color: #fff;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          transform: translateX(4px);
        }
        
        .waf-sidebar-test.collapsed .waf-nav-item-new {
             padding: 12px;
             justify-content: center;
        }
        
        .waf-sidebar-test.collapsed .waf-nav-item-new:hover,
        .waf-sidebar-test.collapsed .waf-nav-item-new.active {
             transform: translateX(0px); /* stop the right-shift when collapsed to keep icons centered */
        }

        /* The Content (Icon + Text) */
        .waf-nav-content-new {
          display: flex;
          align-items: center;
          gap: 14px;
          position: relative;
          z-index: 2;
        }

        .waf-nav-label-new {
          font-size: 14.5px;
          font-weight: 500;
          letter-spacing: 0.2px;
          white-space: nowrap;
          transition: opacity 0.3s, transform 0.3s;
        }

        .waf-sidebar-test.collapsed .waf-nav-label-new {
            opacity: 0;
            position: absolute;
            pointer-events: none;
            transform: translateX(-10px);
        }

        /* Small Active Dot Indicator */
        .nav-active-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #06b6d4;
          box-shadow: 0 0 10px #06b6d4;
          margin-left: auto; /* Pushes to the right */
          opacity: 0;
          transform: scale(0);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .waf-nav-item-new.active .nav-active-dot {
          opacity: 1;
          transform: scale(1);
        }

        .waf-sidebar-test.collapsed .nav-active-dot {
          display: none;
        }

        /* Icon Animation */
        .waf-nav-icon-new {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          color: #64748b;
        }
        
        .waf-nav-item-new:hover .waf-nav-icon-new {
          color: #cbd5e1;
        }

        .waf-nav-item-new.active .waf-nav-icon-new {
          color: #06b6d4;
          filter: drop-shadow(0 0 6px rgba(6,182,212,0.6));
        }

        /* Bottom System Status */
        .waf-sidebar-footer {
          padding: 24px;
          position: relative;
          z-index: 2;
          background: linear-gradient(to top, rgba(0,0,0,0.2), transparent);
          border-top: 1px solid rgba(255, 255, 255, 0.03);
        }

        .system-status-card {
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 12px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .status-pulse-ring {
          position: relative;
          width: 8px;
          height: 8px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          background-color: #10b981;
          border-radius: 50%;
          position: absolute;
        }

        .status-ping {
          width: 100%;
          height: 100%;
          background-color: #10b981;
          border-radius: 50%;
          position: absolute;
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .status-text {
          font-size: 13px;
          color: #94a3b8;
          font-weight: 500;
          white-space: nowrap;
          transition: opacity 0.3s;
        }

        .waf-sidebar-test.collapsed .status-text {
            opacity: 0;
            width: 0;
            overflow: hidden;
            display: none;
        }
        
        .waf-sidebar-test.collapsed .system-status-card {
            justify-content: center;
            padding: 12px 0;
        }

        .status-text span {
          color: #fff;
          font-weight: 600;
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 2px;
        }

        @keyframes ping {
          75%, 100% {
            transform: scale(2.5);
            opacity: 0;
          }
        }
        
        /* Toggle Collapse Button */
        .sidebar-toggle-btn {
            position: absolute;
            right: -16px;
            top: 40px;
            width: 32px;
            height: 32px;
            background: #0f141e;
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #94a3b8;
            cursor: pointer;
            z-index: 100;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            transition: all 0.3s;
        }
        .sidebar-toggle-btn:hover {
            color: #fff;
            background: rgba(6,182,212,0.2);
            border-color: rgba(6,182,212,0.5);
            transform: scale(1.1);
        }

      `}</style>

      <aside className={`waf-sidebar-test ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-glow-blob" />

        <button
          className="sidebar-toggle-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Logo */}
        <div
          className="waf-sidebar-logo-container"
          onClick={() => navigate('/dashboard')}
          title="Go to Dashboard"
        >
          <div className="waf-logo-icon-box">
            <Shield size={22} color="#06b6d4" strokeWidth={2.5} />
          </div>
          <span className="waf-logo-text-new">HIWAF</span>
        </div>

        {/* Navigation Items */}
        <nav className="waf-nav-new">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <div
                key={item.path}
                className={`waf-nav-item-new ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <div className="waf-nav-content-new">
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className="waf-nav-icon-new" />
                  <span className="waf-nav-label-new">{item.label}</span>
                </div>
                <div className="nav-active-dot" />
              </div>
            );
          })}
        </nav>

        {/* Footer Status */}
        <div className="waf-sidebar-footer">
          <div className="system-status-card">
            <div className="status-pulse-ring">
              <div className="status-ping"></div>
              <div className="status-dot"></div>
            </div>
            <div className="status-text">
              <span>Engine Status</span>
              Active & Mitigating
            </div>
          </div>
        </div>

      </aside>
    </>
  );
};

export default SidebarTest;
