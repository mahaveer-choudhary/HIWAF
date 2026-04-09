import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { createPortal } from 'react-dom';
import { RefreshCw, Plus, Trash2, CheckCircle, AlertCircle, Power, Edit2, Search, ChevronDown, X, ShieldAlert } from 'lucide-react';
import '../Dashboard.css';

// --- NEW COMPONENT: DETAIL MODAL ---
const DetailModal = ({ log, onClose }) => {
  if (!log) return null;
  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)", zIndex: 1000,
        display: "flex", justifyContent: "center", alignItems: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "rgba(15, 23, 42, 0.95)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)",
          width: "900px", maxWidth: "95vw", borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0, 212, 255, 0.1)",
          display: "flex", flexDirection: "column", maxHeight: "90vh",
          animation: "modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
            padding: "24px 28px", borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            background: "linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, transparent 100%)",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{
                background: "linear-gradient(135deg, #f59e0b, #ef4444)", color: "#fff", fontWeight: "700",
                padding: "6px 14px", borderRadius: "8px", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em",
              }}
            >
              {log.rule_name || log.type || "Event"}
            </span>
            <span style={{
                color: "#f0f4f8", fontWeight: "600", fontFamily: "JetBrains Mono, monospace", fontSize: "14px",
                maxWidth: "500px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}
            >
              {log.url || "N/A"}
            </span>
          </div>
          <div onClick={onClose} style={{
              cursor: "pointer", color: "#8892a4", padding: "10px", borderRadius: "10px",
              background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.08)", transition: "all 0.2s",
            }}
          >
            <X size={18} />
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "28px", overflowY: "auto", color: "#c1c9d4", fontSize: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px", marginBottom: "28px" }}>
            <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(255, 255, 255, 0.06)" }}>
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Source IP</div>
              <div style={{ color: "#f0f4f8", fontWeight: "700", fontSize: "16px", fontFamily: "JetBrains Mono, monospace" }}>{log.ip}</div>
            </div>
            <div style={{ background: "rgba(255, 255, 255, 0.02)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(255, 255, 255, 0.06)" }}>
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Time</div>
              <div style={{ color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "15px" }}>{log.time}</div>
            </div>
            <div style={{ background: "rgba(239, 68, 68, 0.06)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(239, 68, 68, 0.15)" }}>
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Action</div>
              <div style={{ color: log.action === 'Allowed' ? "#10b981" : "#ef4444", fontWeight: "700", fontSize: "16px" }}>{log.action}</div>
            </div>
          </div>

          <div style={{ background: "rgba(239, 68, 68, 0.04)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(239, 68, 68, 0.1)", marginBottom: "24px" }}>
            <div style={{ color: "#ef4444", fontWeight: "600", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
              <ShieldAlert size={18} /> Match Content
            </div>
            <code style={{
                whiteSpace: "pre-wrap", wordBreak: "break-all", color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace",
                display: "block", background: "rgba(0, 0, 0, 0.3)", padding: "14px 18px", borderRadius: "10px", fontSize: "13px", lineHeight: "1.6",
              }}
            >
              {log.payload || "Match triggered by Request Headers or IP condition."}
            </code>
          </div>

          {log.headers && (
            <div style={{
                background: "rgba(255, 255, 255, 0.02)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(255, 255, 255, 0.06)",
                fontFamily: "JetBrains Mono, monospace", color: "#8892a4", fontSize: "12px", lineHeight: "1.8",
              }}
            >
              <div style={{ marginBottom: "14px", color: "#00d4ff", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Request Headers</div>
              <div>
                <span style={{ color: "#ec4899" }}>{log.method || "GET"}</span> <span style={{ color: "#f0f4f8" }}>{log.url}</span> HTTP/1.1
              </div>
              {Object.entries(log.headers).map(([k, v]) => (
                <div key={k}>{k}: <span style={{ color: "#f0f4f8" }}>{v}</span></div>
              ))}
            </div>
          )}
        </div>

        <div style={{
            padding: "20px 28px", borderTop: "1px solid rgba(255, 255, 255, 0.06)", background: "rgba(0, 0, 0, 0.2)",
            display: "flex", justifyContent: "flex-end",
          }}
        >
          <button onClick={onClose} style={{
              background: "linear-gradient(135deg, #00d4ff, #3b82f6)", border: "none", padding: "12px 32px", borderRadius: "12px",
              color: "white", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 20px rgba(0, 212, 255, 0.3)", transition: "all 0.2s",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- NEW COMPONENT: CUSTOM DROPDOWN (Replaces native <select>) ---
// const CustomDropdown = ({ options, value, onChange, placeholder }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const ref = useRef(null);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (ref.current && !ref.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   return (
//     <div ref={ref} style={{ position: 'relative', width: '100%' }}>
//       <div
//         onClick={() => setIsOpen(!isOpen)}
//         style={{
//           width: '100%',
//           padding: '12px 14px',
//           border: isOpen ? '1px solid #00d4ff' : '1px solid rgba(255, 255, 255, 0.1)',
//           borderRadius: '10px',
//           background: 'rgba(255, 255, 255, 0.02)',
//           color: value ? '#f0f4f8' : '#8892a4',
//           fontSize: '14px',
//           cursor: 'pointer',
//           display: 'flex',
//           justifyContent: 'space-between',
//           alignItems: 'center',
//           transition: 'all 0.2s',
//           boxShadow: isOpen ? '0 0 0 3px rgba(0, 212, 255, 0.1)' : 'none'
//         }}
//       >
//         <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
//             {value || placeholder}
//         </span>
//         <ChevronDown size={16} color="#5a6478" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
//       </div>
      
//       {isOpen && (
//         <div style={{
//           position: 'absolute',
//           top: 'calc(100% + 6px)',
//           left: 0,
//           width: '100%',
//           background: '#141b2d', // Solid dark background for readability
//           border: '1px solid rgba(255, 255, 255, 0.1)',
//           borderRadius: '10px',
//           zIndex: 100,
//           maxHeight: '220px',
//           overflowY: 'auto',
//           boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
//           animation: 'fadeIn 0.1s ease-out'
//         }}>
//           {options.map((opt) => (
//             <div
//               key={opt}
//               onClick={() => { onChange(opt); setIsOpen(false); }}
//               style={{
//                 padding: '10px 14px',
//                 color: value === opt ? '#00d4ff' : '#c1c9d4',
//                 fontSize: '13px',
//                 cursor: 'pointer',
//                 borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
//                 background: value === opt ? 'rgba(0, 212, 255, 0.08)' : 'transparent',
//                 transition: 'all 0.1s'
//               }}
//               onMouseEnter={(e) => { if(value !== opt) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)' }}
//               onMouseLeave={(e) => { if(value !== opt) e.currentTarget.style.background = 'transparent' }}
//             >
//               {opt}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// --- NEW COMPONENT: CUSTOM DROPDOWN (Portal Version) ---
const CustomDropdown = ({ options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef(null);
  const menuRef = useRef(null);

  // Toggle Dropdown & Calculate Screen Position
  const toggleDropdown = (e) => {
    e.stopPropagation();
    if (isOpen) {
      setIsOpen(false);
    } else {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCoords({
          top: rect.bottom + 6, // 6px gap below the button
          left: rect.left,
          width: rect.width
        });
      }
      setIsOpen(true);
    }
  };

  // Close when scrolling or clicking outside
  useEffect(() => {
    // Close if user scrolls the page (keeps menu attached visually), but ignore internal item scrolling
    const handleScroll = (e) => { 
        if (menuRef.current && menuRef.current.contains(e.target)) return;
        if (isOpen) setIsOpen(false); 
    };
    
    // Close if window resizes
    const handleResize = () => { if (isOpen) setIsOpen(false); };

    // Close if clicking outside the button
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', handleResize);
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {/* Trigger Button */}
      <div
        onClick={toggleDropdown}
        style={{
          width: '100%',
          padding: '12px 14px',
          border: isOpen ? '1px solid #00d4ff' : '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '10px',
          background: 'rgba(255, 255, 255, 0.02)',
          color: value ? '#f0f4f8' : '#8892a4',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s',
          boxShadow: isOpen ? '0 0 0 3px rgba(0, 212, 255, 0.1)' : 'none'
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {value || placeholder}
        </span>
        <ChevronDown size={16} color="#5a6478" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </div>
      
      {/* PORTAL MENU: Renders directly into document.body
          This breaks it out of the Modal's "transform" and "overflow", fixing the positioning issues.
      */}
      {isOpen && createPortal(
        <div
          ref={menuRef}
          // Stop clicks inside the menu from closing it
          onMouseDown={(e) => e.stopPropagation()} 
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: coords.width,
            background: '#0f172a', // Solid dark background
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '10px',
            zIndex: 99999, // Ensure it's above the modal
            maxHeight: '220px',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.6), 0 0 20px rgba(0, 212, 255, 0.1)',
            animation: 'fadeIn 0.1s ease-out'
          }}
        >
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => { onChange(opt); setIsOpen(false); }}
              style={{
                padding: '10px 14px',
                color: value === opt ? '#00d4ff' : '#c1c9d4',
                fontSize: '13px',
                cursor: 'pointer',
                borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                background: value === opt ? 'rgba(0, 212, 255, 0.08)' : 'transparent',
                transition: 'all 0.1s'
              }}
              onMouseEnter={(e) => { if(value !== opt) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)' }}
              onMouseLeave={(e) => { if(value !== opt) e.currentTarget.style.background = 'transparent' }}
            >
              {opt}
            </div>
          ))}
        </div>,
        document.body // <--- Renders here
      )}
    </div>
  );
};

// --- 1. MODAL: ADD/EDIT RULE ---
// const RuleModal = ({ onClose, onSave, initialData }) => {
//   const [name, setName] = useState('');
//   const [type, setType] = useState('deny');
//   const [conditions, setConditions] = useState([
//     { target: 'Source IP', operator: 'Equals', content: '' }
//   ]);

//   useEffect(() => {
//     if (initialData) {
//       setName(initialData.name);
//       setType(initialData.type);
//       setConditions(initialData.conditions || []);
//     } else {
//       setName('');
//       setType('deny');
//       setConditions([{ target: 'Source IP', operator: 'Equals', content: '' }]);
//     }
//   }, [initialData]);

//   const TARGETS = ["Source IP", "URL", "URL Path", "Method", "Req Headers", "Req Body", "Host", "User Agent"];
//   const OPERATORS = ["Equals", "Does Not Equal", "Contains", "Start With"];

//   const handleConditionChange = (index, field, val) => {
//     const newConds = [...conditions];
//     newConds[index][field] = val;
//     setConditions(newConds);
//   };

//   const addCondition = () => {
//     setConditions([...conditions, { target: 'Source IP', operator: 'Equals', content: '' }]);
//   };

//   const removeCondition = (index) => {
//     if (conditions.length > 1) {
//       setConditions(conditions.filter((_, i) => i !== index));
//     }
//   };

//   const handleSubmit = () => {
//     if (!name) return alert("Rule Name is required");
//     for (let c of conditions) {
//       if (!c.content) return alert("All condition fields must be filled");
//     }
//     onSave({
//       id: initialData ? initialData.id : null,
//       name,
//       type,
//       conditions
//     });
//   };

//   const selectStyle = {
//     width: '100%',
//     padding: '12px 14px',
//     border: '1px solid rgba(255, 255, 255, 0.1)',
//     borderRadius: '10px',
//     background: 'rgba(255, 255, 255, 0.02)',
//     color: '#f0f4f8',
//     fontSize: '14px',
//     outline: 'none',
//     cursor: 'pointer',
//     appearance: 'none',
//     backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%235a6478' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
//     backgroundRepeat: 'no-repeat',
//     backgroundPosition: 'right 12px center',
//     backgroundSize: '16px',
//   };

//   const inputStyle = {
//     width: '100%',
//     padding: '12px 14px',
//     border: '1px solid rgba(255, 255, 255, 0.1)',
//     borderRadius: '10px',
//     background: 'rgba(255, 255, 255, 0.02)',
//     color: '#f0f4f8',
//     fontSize: '14px',
//     outline: 'none',
//     transition: 'all 0.2s',
//   };

//   return (
//     <div style={{
//       position: 'fixed',
//       top: 0,
//       left: 0,
//       right: 0,
//       bottom: 0,
//       background: 'rgba(0,0,0,0.8)',
//       backdropFilter: 'blur(8px)',
//       display: 'flex',
//       justifyContent: 'center',
//       alignItems: 'center',
//       zIndex: 1000
//     }}>
//       <div style={{
//         background: 'rgba(15, 23, 42, 0.95)',
//         backdropFilter: 'blur(40px)',
//         WebkitBackdropFilter: 'blur(40px)',
//         borderRadius: '24px',
//         width: '720px',
//         maxWidth: '95vw',
//         border: '1px solid rgba(255, 255, 255, 0.1)',
//         boxShadow: '0 25px 80px rgba(0,0,0,0.5), 0 0 40px rgba(0, 212, 255, 0.1)',
//         overflow: 'hidden',
//         animation: 'modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
//       }}>
//         {/* Header */}
//         <div style={{
//           padding: '24px 32px',
//           borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
//           background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, transparent 100%)',
//           display: 'flex',
//           justifyContent: 'space-between',
//           alignItems: 'center'
//         }}>
//           <h3 style={{ margin: 0, color: '#f0f4f8', fontSize: '20px', fontWeight: '700' }}>
//             {initialData ? 'Edit Rule' : 'Add Rule'}
//           </h3>
//           <div
//             onClick={onClose}
//             style={{
//               cursor: 'pointer',
//               color: '#8892a4',
//               padding: '10px',
//               borderRadius: '10px',
//               background: 'rgba(255, 255, 255, 0.05)',
//               border: '1px solid rgba(255, 255, 255, 0.08)',
//               transition: 'all 0.2s'
//             }}
//           >
//             <X size={20} />
//           </div>
//         </div>

//         {/* Body */}
//         <div style={{ padding: '32px', maxHeight: '60vh', overflowY: 'auto' }}>
//           {/* Type Toggle */}
//           <div style={{ display: 'flex', gap: '16px', marginBottom: '28px' }}>
//             <label
//               onClick={() => setType('allow')}
//               style={{
//                 flex: 1,
//                 padding: '16px 20px',
//                 border: type === 'allow' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.1)',
//                 borderRadius: '14px',
//                 background: type === 'allow' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.02)',
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '12px',
//                 cursor: 'pointer',
//                 color: type === 'allow' ? '#10b981' : '#8892a4',
//                 transition: 'all 0.2s',
//               }}
//             >
//               <div style={{
//                 width: '20px',
//                 height: '20px',
//                 borderRadius: '50%',
//                 border: type === 'allow' ? '6px solid #10b981' : '2px solid rgba(255, 255, 255, 0.2)',
//                 background: type === 'allow' ? '#10b981' : 'transparent',
//               }} />
//               <span style={{ fontWeight: '600', fontSize: '15px' }}>Allow List</span>
//             </label>
//             <label
//               onClick={() => setType('deny')}
//               style={{
//                 flex: 1,
//                 padding: '16px 20px',
//                 border: type === 'deny' ? '2px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
//                 borderRadius: '14px',
//                 background: type === 'deny' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.02)',
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '12px',
//                 cursor: 'pointer',
//                 color: type === 'deny' ? '#ef4444' : '#8892a4',
//                 transition: 'all 0.2s',
//               }}
//             >
//               <div style={{
//                 width: '20px',
//                 height: '20px',
//                 borderRadius: '50%',
//                 border: type === 'deny' ? '6px solid #ef4444' : '2px solid rgba(255, 255, 255, 0.2)',
//                 background: type === 'deny' ? '#ef4444' : 'transparent',
//               }} />
//               <span style={{ fontWeight: '600', fontSize: '15px' }}>Deny Rule</span>
//             </label>
//           </div>

//           {/* Name */}
//           <div style={{ marginBottom: '28px' }}>
//             <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
//               Rule Name <span style={{ color: '#ef4444' }}>*</span>
//             </label>
//             <input
//               placeholder="Enter rule name"
//               value={name}
//               onChange={e => setName(e.target.value)}
//               style={inputStyle}
//             />
//           </div>

//           {/* Conditions Builder */}
//           <div style={{
//             background: 'rgba(255, 255, 255, 0.02)',
//             border: '1px solid rgba(255, 255, 255, 0.06)',
//             padding: '24px',
//             borderRadius: '16px'
//           }}>
//             <div style={{ fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '20px' }}>
//               Conditions
//             </div>
//             {conditions.map((cond, i) => (
//               <div key={i} style={{ marginBottom: '20px' }}>
//                 <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end' }}>
//                   <div style={{ flex: 1 }}>
//                     <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
//                       Match Target
//                     </div>
//                     <select
//                       value={cond.target}
//                       onChange={e => handleConditionChange(i, 'target', e.target.value)}
//                       style={selectStyle}
//                     >
//                       {TARGETS.map(t => <option key={t} value={t} style={{ background: '#1a2744', color: '#f0f4f8' }}>{t}</option>)}
//                     </select>
//                   </div>
//                   <div style={{ flex: 1 }}>
//                     <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
//                       Operator
//                     </div>
//                     <select
//                       value={cond.operator}
//                       onChange={e => handleConditionChange(i, 'operator', e.target.value)}
//                       style={selectStyle}
//                     >
//                       {OPERATORS.map(o => <option key={o} value={o} style={{ background: '#1a2744', color: '#f0f4f8' }}>{o}</option>)}
//                     </select>
//                   </div>
//                   <div style={{ flex: 2 }}>
//                     <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
//                       Content <span style={{ color: '#ef4444' }}>*</span>
//                     </div>
//                     <input
//                       value={cond.content}
//                       onChange={e => handleConditionChange(i, 'content', e.target.value)}
//                       placeholder="e.g. 192.168.1.1"
//                       style={inputStyle}
//                     />
//                   </div>
//                   {conditions.length > 1 && (
//                     <button
//                       onClick={() => removeCondition(i)}
//                       style={{
//                         background: 'rgba(239, 68, 68, 0.1)',
//                         border: '1px solid rgba(239, 68, 68, 0.2)',
//                         color: '#ef4444',
//                         padding: '10px',
//                         borderRadius: '10px',
//                         cursor: 'pointer',
//                         marginBottom: '2px',
//                         transition: 'all 0.2s',
//                       }}
//                     >
//                       <Trash2 size={18} />
//                     </button>
//                   )}
//                 </div>
//                 {i < conditions.length - 1 && (
//                   <div style={{
//                     marginTop: '14px',
//                     color: '#00d4ff',
//                     fontSize: '11px',
//                     fontWeight: '700',
//                     letterSpacing: '0.1em',
//                   }}>
//                     AND
//                   </div>
//                 )}
//               </div>
//             ))}
//             <button
//               onClick={addCondition}
//               style={{
//                 marginTop: '10px',
//                 color: '#00d4ff',
//                 background: 'rgba(0, 212, 255, 0.1)',
//                 border: '1px dashed rgba(0, 212, 255, 0.3)',
//                 padding: '12px 20px',
//                 borderRadius: '10px',
//                 cursor: 'pointer',
//                 fontWeight: '600',
//                 fontSize: '13px',
//                 width: '100%',
//                 transition: 'all 0.2s',
//               }}
//             >
//               + Add Condition
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div style={{
//           padding: '24px 32px',
//           display: 'flex',
//           justifyContent: 'flex-end',
//           gap: '14px',
//           background: 'rgba(0, 0, 0, 0.2)',
//           borderTop: '1px solid rgba(255, 255, 255, 0.06)'
//         }}>
//           <button
//             onClick={onClose}
//             style={{
//               background: 'rgba(255, 255, 255, 0.05)',
//               border: '1px solid rgba(255, 255, 255, 0.1)',
//               color: '#8892a4',
//               padding: '12px 28px',
//               borderRadius: '12px',
//               cursor: 'pointer',
//               fontWeight: '600',
//               transition: 'all 0.2s',
//             }}
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             style={{
//               background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
//               border: 'none',
//               color: '#fff',
//               padding: '12px 36px',
//               borderRadius: '12px',
//               cursor: 'pointer',
//               fontWeight: '700',
//               boxShadow: '0 4px 20px rgba(0, 212, 255, 0.35)',
//               transition: 'all 0.2s',
//             }}
//           >
//             Save Rule
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// --- 1. MODAL: ADD/EDIT RULE (UPDATED) ---
const RuleModal = ({ onClose, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('deny');
  const [conditions, setConditions] = useState([
    { target: 'Source IP', operator: 'Equals', content: '' }
  ]);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setType(initialData.type);
      setConditions(initialData.conditions || []);
    } else {
      setName('');
      setType('deny');
      setConditions([{ target: 'Source IP', operator: 'Equals', content: '' }]);
    }
  }, [initialData]);

  const TARGETS = ["Source IP", "URL", "URL Path", "Method", "Req Headers", "Req Body", "Host", "User Agent"];
  const OPERATORS = ["Equals", "Does Not Equal", "Contains", "Start With"];

  const handleConditionChange = (index, field, val) => {
    const newConds = [...conditions];
    newConds[index][field] = val;
    setConditions(newConds);
  };

  const addCondition = () => {
    setConditions([...conditions, { target: 'Source IP', operator: 'Equals', content: '' }]);
  };

  const removeCondition = (index) => {
    if (conditions.length > 1) {
      setConditions(conditions.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = () => {
    if (!name) return alert("Rule Name is required");
    for (let c of conditions) {
      if (!c.content) return alert("All condition fields must be filled");
    }
    onSave({
      id: initialData ? initialData.id : null,
      name,
      type,
      status: initialData ? initialData.status : 'enabled',
      conditions
    });
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    background: 'rgba(255, 255, 255, 0.02)',
    color: '#f0f4f8',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s',
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)',
        borderRadius: '24px', width: '720px', maxWidth: '95vw',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 80px rgba(0,0,0,0.5), 0 0 40px rgba(0, 212, 255, 0.1)',
        overflow: 'hidden', animation: 'modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 32px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, transparent 100%)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, color: '#f0f4f8', fontSize: '20px', fontWeight: '700' }}>
            {initialData ? 'Edit Rule' : 'Add Rule'}
          </h3>
          <div onClick={onClose} style={{
            cursor: 'pointer', color: '#8892a4', padding: '10px', borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)', transition: 'all 0.2s'
          }}>
            <X size={20} />
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '32px', maxHeight: '60vh', overflowY: 'auto' }}>
          {/* Type Toggle */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '28px' }}>
            <label onClick={() => setType('allow')} style={{
              flex: 1, padding: '16px 20px',
              border: type === 'allow' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px', background: type === 'allow' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
              color: type === 'allow' ? '#10b981' : '#8892a4', transition: 'all 0.2s',
            }}>
              <div style={{
                width: '20px', height: '20px', borderRadius: '50%',
                border: type === 'allow' ? '6px solid #10b981' : '2px solid rgba(255, 255, 255, 0.2)',
                background: type === 'allow' ? '#10b981' : 'transparent',
              }} />
              <span style={{ fontWeight: '600', fontSize: '15px' }}>Allow List</span>
            </label>
            <label onClick={() => setType('deny')} style={{
              flex: 1, padding: '16px 20px',
              border: type === 'deny' ? '2px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px', background: type === 'deny' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.02)',
              display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
              color: type === 'deny' ? '#ef4444' : '#8892a4', transition: 'all 0.2s',
            }}>
              <div style={{
                width: '20px', height: '20px', borderRadius: '50%',
                border: type === 'deny' ? '6px solid #ef4444' : '2px solid rgba(255, 255, 255, 0.2)',
                background: type === 'deny' ? '#ef4444' : 'transparent',
              }} />
              <span style={{ fontWeight: '600', fontSize: '15px' }}>Deny Rule</span>
            </label>
          </div>

          {/* Name */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '10px' }}>
              Rule Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              placeholder="Enter rule name"
              value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Conditions Builder */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            padding: '24px', borderRadius: '16px'
          }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#8892a4', marginBottom: '20px' }}>
              Conditions
            </div>
            {conditions.map((cond, i) => (
              <div key={i} style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', position: 'relative', zIndex: conditions.length - i }}> 
                  {/* Z-Index is crucial here so dropdowns float over items below them */}
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Match Target
                    </div>
                    {/* CUSTOM DROPDOWN REPLACING SELECT */}
                    <CustomDropdown 
                      options={TARGETS} 
                      value={cond.target} 
                      onChange={(val) => handleConditionChange(i, 'target', val)} 
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Operator
                    </div>
                    {/* CUSTOM DROPDOWN REPLACING SELECT */}
                    <CustomDropdown 
                      options={OPERATORS} 
                      value={cond.operator} 
                      onChange={(val) => handleConditionChange(i, 'operator', val)} 
                    />
                  </div>

                  <div style={{ flex: 2 }}>
                    <div style={{ fontSize: '11px', color: '#5a6478', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Content <span style={{ color: '#ef4444' }}>*</span>
                    </div>
                    <input
                      value={cond.content}
                      onChange={e => handleConditionChange(i, 'content', e.target.value)}
                      placeholder="e.g. 192.168.1.1"
                      style={inputStyle}
                    />
                  </div>

                  {conditions.length > 1 && (
                    <button onClick={() => removeCondition(i)} style={{
                      background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)',
                      color: '#ef4444', padding: '10px', borderRadius: '10px', cursor: 'pointer',
                      marginBottom: '2px', transition: 'all 0.2s',
                    }}>
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
                
                {i < conditions.length - 1 && (
                  <div style={{ marginTop: '14px', color: '#00d4ff', fontSize: '11px', fontWeight: '700', letterSpacing: '0.1em' }}>
                    AND
                  </div>
                )}
              </div>
            ))}
            <button onClick={addCondition} style={{
              marginTop: '10px', color: '#00d4ff', background: 'rgba(0, 212, 255, 0.1)',
              border: '1px dashed rgba(0, 212, 255, 0.3)', padding: '12px 20px', borderRadius: '10px',
              cursor: 'pointer', fontWeight: '600', fontSize: '13px', width: '100%', transition: 'all 0.2s',
            }}>
              + Add Condition
            </button>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '24px 32px', display: 'flex', justifyContent: 'flex-end', gap: '14px',
          background: 'rgba(0, 0, 0, 0.2)', borderTop: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <button onClick={onClose} style={{
            background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#8892a4', padding: '12px 28px', borderRadius: '12px', cursor: 'pointer', fontWeight: '600',
            transition: 'all 0.2s',
          }}>
            Cancel
          </button>
          <button onClick={handleSubmit} style={{
            background: 'linear-gradient(135deg, #00d4ff, #3b82f6)', border: 'none', color: '#fff',
            padding: '12px 36px', borderRadius: '12px', cursor: 'pointer', fontWeight: '700',
            boxShadow: '0 4px 20px rgba(0, 212, 255, 0.35)', transition: 'all 0.2s',
          }}>
            Save Rule
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 2. MAIN PAGE COMPONENT ---
const AllowDeny = () => {
  const [view, setView] = useState('RULES');
  const [rules, setRules] = useState([]);
  const [data, setData] = useState({ logs: [], events: [] });
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [filters, setFilters] = useState({ ip: '', rule: '' });
  const [ruleFilterType, setRuleFilterType] = useState('All');
  const [ruleSearch, setRuleSearch] = useState('');
  const [showRuleTypeMenu, setShowRuleTypeMenu] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  const loadData = async () => {
    try {
      const r = await axios.get('http://localhost:8000/api/rules');
      setRules(r.data);

      const l = await axios.get('http://localhost:8000/api/allowdeny/logs');
      if (l.data) setData(l.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadData(); }, []);

  const handleSaveRule = async (ruleData) => {
    try {
      if (ruleData.id) {
        await axios.put('http://localhost:8000/api/rules', ruleData);
      } else {
        await axios.post('http://localhost:8000/api/rules', ruleData);
      }
      setShowModal(false);
      setEditingRule(null);
      loadData();
    } catch (e) {
      alert("Error saving rule. Ensure backend supports PUT for edits.");
      console.error(e);
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this rule?")) {
      await axios.delete(`http://localhost:8000/api/rules?id=${id}`);
      loadData();
    }
  };

  const handleToggleStatus = async (rule) => {
    const newStatus = rule.status === 'enabled' ? 'disabled' : 'enabled';
    try {
      const updatedRules = rules.map(r => r.id === rule.id ? { ...r, status: newStatus } : r);
      setRules(updatedRules);
      await axios.put('http://localhost:8000/api/rules', { ...rule, status: newStatus });
    } catch (e) {
      console.error("Failed to toggle status", e);
      loadData();
    }
  };

  const getFilteredLogs = () => {
    const list = view === 'LOGS' ? (data.logs || []) : (data.events || []);
    return list.filter(item => {
      const itemIP = item.ip || "";
      const itemRule = item.rule_name || "";
      const matchIP = filters.ip ? itemIP.includes(filters.ip) : true;
      const matchRule = filters.rule ? itemRule.toLowerCase().includes(filters.rule.toLowerCase()) : true;
      return matchIP && matchRule;
    });
  };

  const getFilteredRules = () => {
    return rules.filter(r => {
      const matchType = ruleFilterType === 'All' ? true : r.type === ruleFilterType;
      const matchName = ruleSearch ? r.name.toLowerCase().includes(ruleSearch.toLowerCase()) : true;
      return matchType && matchName;
    });
  };

  const displayList = getFilteredLogs();
  const displayRules = getFilteredRules();

  const dropdownStyle = {
    position: 'absolute',
    top: '100%',
    left: 0,
    width: '100%',
    background: 'rgba(15, 23, 42, 0.95)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    zIndex: 20,
    marginTop: '8px',
    overflow: 'hidden',
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
  };

  const dropdownItemStyle = {
    padding: '12px 16px',
    color: '#c1c9d4',
    cursor: 'pointer',
    fontSize: '13px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    transition: 'all 0.15s',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div className="waf-bg-grid" />

      {/* HEADER TABS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(20px)',
            padding: '6px',
            borderRadius: '12px',
            display: 'flex',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {['EVENTS', 'LOGS'].map((tab) => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              style={{
                background: view === tab ? 'linear-gradient(135deg, #00d4ff, #3b82f6)' : 'transparent',
                color: view === tab ? '#fff' : '#8892a4',
                border: 'none',
                padding: '10px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13px',
                transition: 'all 0.2s',
                boxShadow: view === tab ? '0 4px 15px rgba(0, 212, 255, 0.3)' : 'none',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={() => setView('RULES')}
          style={{
            background: view === 'RULES' ? 'linear-gradient(135deg, #00d4ff, #3b82f6)' : 'rgba(0, 212, 255, 0.1)',
            border: view === 'RULES' ? 'none' : '1px solid rgba(0, 212, 255, 0.3)',
            color: view === 'RULES' ? '#fff' : '#00d4ff',
            padding: '10px 20px',
            borderRadius: '10px',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: view === 'RULES' ? '0 4px 15px rgba(0, 212, 255, 0.3)' : 'none',
          }}
        >
          Custom Rules
        </button>
      </div>

      {/* RULES MANAGEMENT VIEW */}
      {view === 'RULES' && (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            overflow: 'visible',
          }}
        >
          {/* Rules Filter Bar */}
          <div
            style={{
              padding: '20px 24px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(0, 0, 0, 0.15)',
              borderRadius: '16px 16px 0 0',
            }}
          >
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              {/* Type Filter Dropdown */}
              <div style={{ position: 'relative', width: '160px' }}>
                <div
                  style={{
                    fontSize: '10px',
                    color: '#00d4ff',
                    position: 'absolute',
                    top: '-8px',
                    left: '14px',
                    background: 'rgba(15, 23, 42, 0.9)',
                    padding: '0 8px',
                    zIndex: 10,
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  Type
                </div>
                <div
                  onClick={() => setShowRuleTypeMenu(!showRuleTypeMenu)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    color: '#f0f4f8',
                    fontSize: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {ruleFilterType === 'allow' ? 'Allow List' : ruleFilterType === 'deny' ? 'Deny Rule' : 'All'}
                  <ChevronDown size={16} style={{ color: '#5a6478' }} />
                </div>
                {showRuleTypeMenu && (
                  <div style={dropdownStyle}>
                    {['All', 'allow', 'deny'].map((t) => (
                      <div
                        key={t}
                        onClick={() => { setRuleFilterType(t); setShowRuleTypeMenu(false) }}
                        style={dropdownItemStyle}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 212, 255, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        {t === 'allow' ? 'Allow List' : t === 'deny' ? 'Deny Rule' : 'All'}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Search Input */}
              <div style={{ position: 'relative', width: '240px' }}>
                <Search size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: '#5a6478' }} />
                <input
                  placeholder="Search rule name..."
                  value={ruleSearch}
                  onChange={(e) => setRuleSearch(e.target.value)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#f0f4f8',
                    padding: '12px 12px 12px 44px',
                    borderRadius: '12px',
                    width: '100%',
                    outline: 'none',
                    fontSize: '14px',
                    transition: 'all 0.2s',
                  }}
                />
              </div>
            </div>

            <button
              onClick={() => { setEditingRule(null); setShowModal(true); }}
              style={{
                background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
                border: 'none',
                color: '#fff',
                padding: '12px 24px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13px',
                boxShadow: '0 4px 15px rgba(0, 212, 255, 0.3)',
                transition: 'all 0.2s',
              }}
            >
              <Plus size={18} /> Add Rule
            </button>
          </div>

          {/* Rules Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{
                background: 'rgba(0, 0, 0, 0.15)',
                color: '#8892a4',
                textAlign: 'left',
              }}>
                <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</th>
                <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name</th>
                <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Detail</th>
                <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Updated At</th>
                <th style={{ padding: '18px 24px', textAlign: 'right', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {displayRules.map((r, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 212, 255, 0.03)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '18px 24px' }}>
                    <span style={{
                      background: r.status === 'enabled' ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255, 255, 255, 0.1)',
                      color: r.status === 'enabled' ? '#fff' : '#8892a4',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                    }}>
                      {r.status === 'enabled' ? 'Enabled' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    {r.type === 'allow' ? (
                      <span style={{ color: '#10b981', display: 'flex', gap: '6px', alignItems: 'center', fontWeight: '500' }}>
                        <CheckCircle size={16} /> Allow
                      </span>
                    ) : (
                      <span style={{ color: '#ef4444', display: 'flex', gap: '6px', alignItems: 'center', fontWeight: '500' }}>
                        <AlertCircle size={16} /> Deny
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '18px 24px', color: '#f0f4f8', fontWeight: '600' }}>{r.name}</td>
                  <td style={{ padding: '18px 24px', color: '#8892a4', maxWidth: '300px', fontSize: '13px' }}>
                    {Array.isArray(r.conditions) ? r.conditions.map(c => `[${c.target} ${c.operator} ${c.content}]`).join(" AND ") : "Complex Rule"}
                  </td>
                  <td style={{ padding: '18px 24px', color: '#5a6478', fontSize: '13px' }}>{r.date}</td>
                  <td style={{ padding: '18px 24px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                      <div
                        title="Edit"
                        onClick={() => handleEdit(r)}
                        style={{
                          cursor: 'pointer',
                          color: '#00d4ff',
                          padding: '8px',
                          borderRadius: '8px',
                          background: 'rgba(0, 212, 255, 0.1)',
                          transition: 'all 0.2s',
                        }}
                      >
                        <Edit2 size={16} />
                      </div>
                      <div
                        title={r.status === 'enabled' ? "Disable" : "Enable"}
                        onClick={() => handleToggleStatus(r)}
                        style={{
                          cursor: 'pointer',
                          color: r.status === 'enabled' ? '#10b981' : '#5a6478',
                          padding: '8px',
                          borderRadius: '8px',
                          background: r.status === 'enabled' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                          transition: 'all 0.2s',
                        }}
                      >
                        <Power size={16} />
                      </div>
                      <div
                        title="Delete"
                        onClick={() => handleDelete(r.id)}
                        style={{
                          cursor: 'pointer',
                          color: '#ef4444',
                          padding: '8px',
                          borderRadius: '8px',
                          background: 'rgba(239, 68, 68, 0.1)',
                          transition: 'all 0.2s',
                        }}
                      >
                        <Trash2 size={16} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
              {displayRules.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#5a6478' }}>
                    No custom rules found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* LOGS & EVENTS VIEW */}
      {(view === 'LOGS' || view === 'EVENTS') && (
        <>
          {/* Filter Bar */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '20px 28px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              gap: '28px',
              alignItems: 'center',
            }}
          >
            {/* IP Address Input */}
            <div style={{ position: 'relative', width: '260px' }}>
              <label
                style={{
                  fontSize: '10px',
                  color: '#00d4ff',
                  position: 'absolute',
                  top: '-8px',
                  left: '14px',
                  background: 'rgba(15, 23, 42, 0.9)',
                  padding: '0 8px',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  zIndex: 20,
                }}
              >
                IP Address
              </label>
              <input
                value={filters.ip}
                onChange={e => setFilters({ ...filters, ip: e.target.value })}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  color: '#f0f4f8',
                  outline: 'none',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              />
            </div>

            {/* Rule Name Input */}
            <div style={{ position: 'relative', width: '260px' }}>
              <label
                style={{
                  fontSize: '10px',
                  color: '#8892a4',
                  position: 'absolute',
                  top: '-8px',
                  left: '14px',
                  background: 'rgba(15, 23, 42, 0.9)',
                  padding: '0 8px',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  zIndex: 20,
                }}
              >
                Rule Name
              </label>
              <input
                value={filters.rule}
                onChange={e => setFilters({ ...filters, rule: e.target.value })}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  color: '#f0f4f8',
                  outline: 'none',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              />
            </div>

            <div style={{ flex: 1 }} />

            {/* Refresh Button */}
            <button
              onClick={loadData}
              style={{
                background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
                border: 'none',
                color: '#fff',
                padding: '12px 24px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13px',
                boxShadow: '0 4px 15px rgba(0, 212, 255, 0.3)',
                transition: 'all 0.2s',
              }}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {/* Logs Table */}
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              overflow: 'hidden',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{
                  background: 'rgba(0, 0, 0, 0.15)',
                  color: '#8892a4',
                  textAlign: 'left',
                }}>
                  {view === 'LOGS' ? (
                    <>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>URL</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rule Name</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Source IP</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time</th>
                      <th style={{ padding: '18px 24px' }}></th>
                    </>
                  ) : (
                    <>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Source IP</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rule Name</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hit Count</th>
                      <th style={{ padding: '18px 24px', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Last Seen</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {displayList.map((item, i) => (
                  <tr
                    key={i}
                    style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', transition: 'all 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 212, 255, 0.03)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    {view === 'LOGS' ? (
                      <>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{
                            background: item.action === 'Blocked' ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #10b981, #059669)',
                            color: '#fff',
                            padding: '5px 12px',
                            borderRadius: '8px',
                            fontSize: '11px',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                          }}>
                            {item.action}
                          </span>
                        </td>
                        <td style={{
                          padding: '16px 24px',
                          color: '#e2e8f0',
                          fontFamily: 'JetBrains Mono, monospace',
                          maxWidth: '300px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontSize: '13px',
                        }}>
                          {item.url}
                        </td>
                        <td style={{ padding: '16px 24px', color: '#f0f4f8', fontWeight: '500' }}>{item.rule_name}</td>
                        <td style={{ padding: '16px 24px', color: '#8892a4', fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>{item.ip}</td>
                        <td style={{ padding: '16px 24px', color: '#5a6478', fontSize: '13px' }}>{item.time}</td>
                        <td style={{ padding: "16px 24px", textAlign: "right" }}>
                            <span 
                            onClick={() => setSelectedLog(item)} 
                            style={{ color: "#00d4ff", fontSize: "13px", cursor: "pointer", fontWeight: "600", transition: "all 0.2s" }}
                            >
                            Detail
                            </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ padding: '16px 24px', fontWeight: '600', color: '#f0f4f8', fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>{item.ip}</td>
                        <td style={{ padding: '16px 24px', color: '#00d4ff', fontWeight: '600' }}>{item.rule_name}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ color: item.action === 'Blocked' ? '#ef4444' : '#10b981' }}>
                            {item.type}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            padding: '5px 14px',
                            borderRadius: '8px',
                            color: '#f0f4f8',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '13px',
                          }}>
                            {item.count}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px', color: '#5a6478', fontSize: '13px' }}>{item.last_time}</td>
                      </>
                    )}
                  </tr>
                ))}
                {displayList.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#5a6478' }}>
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showModal && <RuleModal onClose={() => setShowModal(false)} onSave={handleSaveRule} initialData={editingRule} />}
      {selectedLog && <DetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />}
    </div>
  );
};

export default AllowDeny;
