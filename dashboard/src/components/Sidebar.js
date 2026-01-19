import React, { useCallback, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Layout, 
  AlertTriangle, 
  Lock, 
  Users, 
  Settings,
  Shield 
} from 'lucide-react';

// --- Configuration ---
const navItems = [
  { label: "Statistics", path: "/", icon: Zap },
  { label: "Applications", path: "/applications", icon: Layout },
  { label: "Attacks", path: "/attacks", icon: AlertTriangle },
  { label: "Allow & Deny", path: "/allow", icon: Lock },
  { label: "Anti-Bot", path: "/AntiBot", icon: Users },
  { label: "Settings", path: "/settings", icon: Settings },
];

// --- Individual Nav Item Component ---
const NavItem = ({ item, isActive }) => {
  const navigate = useNavigate();
  const itemRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // Calculates mouse position relative to the item for the "flashlight" glow
  const handleMouseMove = useCallback((e) => {
    if (!itemRef.current) return;
    const rect = itemRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Set CSS variables for this specific element
    itemRef.current.style.setProperty('--mouse-x', `${x}%`);
    itemRef.current.style.setProperty('--mouse-y', `${y}%`);
  }, []);

  const Icon = item.icon;

  return (
    <div 
      ref={itemRef}
      className={`waf-nav-item ${isActive ? 'active' : ''}`}
      onClick={() => navigate(item.path)}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. Cursor-tracking Glow (The flashlight effect) */}
      <div className="waf-nav-glow" />

      {/* 2. Active Indicator Line */}
      {isActive && <div className="waf-nav-active-line" />}

      {/* 3. Content */}
      <div className="waf-nav-content">
        <Icon size={20} className={`waf-nav-icon ${isActive ? 'active-icon' : ''}`} />
        <span className="waf-nav-label">{item.label}</span>
      </div>

      {/* 4. Shine/Sweep Effect on Hover */}
      <div className="waf-nav-shine" />
    </div>
  );
};

// --- Main Sidebar Component ---
const Sidebar = () => {
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Tracks mouse over the whole sidebar for the large ambient background glow
  const handleSidebarMouseMove = useCallback((e) => {
    if (!sidebarRef.current) return;
    const rect = sidebarRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  }, []);

  return (
    <>
      {/* STYLES INJECTED HERE 
         This ensures the layout uses 'sticky' (fixing the overlap)
         while keeping all the advanced visual effects.
      */}
      <style>{`
        /* LAYOUT & STRUCTURE (Prevents Overlap) */
        .waf-sidebar {
          width: 260px;
          height: 100vh;
          background: #141620; /* Matches your Dashboard theme */
          border-right: 1px solid #222;
          display: flex;
          flex-direction: column;
          position: sticky; /* CRITICAL: Keeps it in flow but pinned */
          top: 0;
          flex-shrink: 0;
          overflow: hidden;
          z-index: 50;
        }

        /* Ambient Glow behind the sidebar */
        .waf-sidebar-ambient-glow {
          position: absolute;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%);
          border-radius: 50%;
          pointer-events: none;
          transform: translate(-50%, -50%);
          transition: transform 0.1s;
          left: var(--sidebar-glow-x);
          top: var(--sidebar-glow-y);
          z-index: 0;
        }

        /* Logo Section */
        .waf-sidebar-logo {
          padding: 30px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          z-index: 2;
        }
        
        .waf-logo-text {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #fff;
          font-family: 'Inter', sans-serif;
        }

        /* Navigation Container */
        .waf-nav {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 0;
          position: relative;
          z-index: 2;
        }

        /* Individual Nav Item */
        .waf-nav-item {
          position: relative;
          display: flex;
          align-items: center;
          padding: 14px 20px;
          cursor: pointer;
          overflow: hidden;
          transition: color 0.2s;
          color: #94a3b8;
        }

        .waf-nav-item:hover {
          color: #e2e8f0;
        }

        /* Active State */
        .waf-nav-item.active {
          background: linear-gradient(90deg, rgba(6,182,212,0.1) 0%, transparent 100%);
          color: #fff;
        }

        /* The Cyan Line on the left for active items */
        .waf-nav-active-line {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: #06b6d4;
          box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
          animation: lineFadeIn 0.3s ease;
        }

        /* The Content (Icon + Text) */
        .waf-nav-content {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          z-index: 2; /* Keeps text above the glow */
        }

        .waf-nav-label {
          font-size: 14px;
          font-weight: 500;
        }

        /* Mouse-tracking Glow (The Flashlight) */
        .waf-nav-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            circle at var(--mouse-x) var(--mouse-y),
            rgba(255, 255, 255, 0.06),
            transparent 50%
          );
          opacity: 0;
          transition: opacity 0.3s;
          z-index: 1;
          pointer-events: none;
        }

        .waf-nav-item:hover .waf-nav-glow {
          opacity: 1;
        }

        /* The "Sheen" or "Shine" passing through on hover */
        .waf-nav-shine {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            105deg,
            transparent 40%,
            rgba(255, 255, 255, 0.05) 45%,
            rgba(255, 255, 255, 0.1) 50%,
            rgba(255, 255, 255, 0.05) 55%,
            transparent 60%
          );
          transform: translateX(-100%);
          transition: transform 0.6s ease;
          z-index: 1;
          pointer-events: none;
        }

        .waf-nav-item:hover .waf-nav-shine {
          transform: translateX(100%);
        }

        /* Icon Animation */
        .waf-nav-icon {
          transition: all 0.2s;
        }
        .waf-nav-icon.active-icon {
          stroke: #06b6d4;
          filter: drop-shadow(0 0 5px rgba(6,182,212,0.6));
        }

        @keyframes lineFadeIn {
          from { height: 0; opacity: 0; top: 50%; }
          to { height: 100%; opacity: 1; top: 0; }
        }
      `}</style>

      <aside 
        ref={sidebarRef}
        className="waf-sidebar"
        onMouseMove={handleSidebarMouseMove}
        style={{
          '--sidebar-glow-x': `${mousePos.x}px`,
          '--sidebar-glow-y': `${mousePos.y}px`
        }}
      >
        {/* Ambient background glow */}
        <div className="waf-sidebar-ambient-glow" />

        {/* Logo */}
        <div className="waf-sidebar-logo">
          <Shield size={32} color="#06b6d4" fill="rgba(6,182,212,0.2)" />
          <span className="waf-logo-text">HIWAF</span>
        </div>

        {/* Navigation Items */}
        <nav className="waf-nav">
          {navItems.map((item) => (
            <NavItem 
              key={item.path} 
              item={item} 
              isActive={location.pathname === item.path}
            />
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;