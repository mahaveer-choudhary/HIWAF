import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { RefreshCw, ChevronDown, ShieldAlert, X, Download } from "lucide-react";
import API_BASE from "../config";
// import "../waf-styles/Dashboard.css";
import '../Dashboard.css';

// --- 1. POPUP MODAL (Detail View) ---
const DetailModal = ({ log, onClose }) => {
  if (!log) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.8)",
        backdropFilter: "blur(8px)",
        zIndex: 1000,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(40px)",
          WebkitBackdropFilter: "blur(40px)",
          width: "900px",
          maxWidth: "95vw",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(0, 212, 255, 0.1)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh",
          animation: "modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px 28px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            background: "linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, transparent 100%)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span
              style={{
                background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                color: "#fff",
                fontWeight: "700",
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {log.type || "Event"}
            </span>
            <span
              style={{
                color: "#f0f4f8",
                fontWeight: "600",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "14px",
                maxWidth: "500px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {log.url || "N/A"}
            </span>
          </div>
          <div
            style={{
              cursor: "pointer",
              color: "#8892a4",
              padding: "10px",
              borderRadius: "10px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              transition: "all 0.2s",
            }}
            onClick={onClose}
          >
            <X size={18} />
          </div>
        </div>

        {/* Content */}
        <div
          style={{
            padding: "28px",
            overflowY: "auto",
            color: "#c1c9d4",
            fontSize: "14px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: "24px",
              marginBottom: "28px",
            }}
          >
            <div
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                padding: "20px",
                borderRadius: "14px",
                border: "1px solid rgba(255, 255, 255, 0.06)",
              }}
            >
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Source IP
              </div>
              <div style={{ color: "#f0f4f8", fontWeight: "700", fontSize: "16px", fontFamily: "JetBrains Mono, monospace" }}>
                {log.ip}
              </div>
              <div style={{ color: "#8892a4", fontSize: "12px", marginTop: "4px" }}>
                {log.country || "Unknown"}
              </div>
            </div>
            <div
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                padding: "20px",
                borderRadius: "14px",
                border: "1px solid rgba(255, 255, 255, 0.06)",
              }}
            >
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Time</div>
              <div style={{ color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "15px" }}>
                {log.time || log.last_time}
              </div>
            </div>
            <div
              style={{
                background: "rgba(239, 68, 68, 0.06)",
                padding: "20px",
                borderRadius: "14px",
                border: "1px solid rgba(239, 68, 68, 0.15)",
              }}
            >
              <div style={{ color: "#5a6478", marginBottom: "8px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Action</div>
              <div style={{ color: "#ef4444", fontWeight: "700", fontSize: "16px" }}>
                Blocked
              </div>
            </div>
          </div>

          <div
            style={{
              background: "rgba(239, 68, 68, 0.04)",
              padding: "20px",
              borderRadius: "14px",
              border: "1px solid rgba(239, 68, 68, 0.1)",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                color: "#ef4444",
                fontWeight: "600",
                marginBottom: "12px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
              }}
            >
              <ShieldAlert size={18} /> Payload Detected
            </div>
            <code
              style={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                color: "#e2e8f0",
                fontFamily: "JetBrains Mono, monospace",
                display: "block",
                background: "rgba(0, 0, 0, 0.3)",
                padding: "14px 18px",
                borderRadius: "10px",
                fontSize: "13px",
                lineHeight: "1.6",
              }}
            >
              {log.payload || "Aggregation Event - Multiple attacks detected."}
            </code>
          </div>

          {log.headers && (
            <div
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                padding: "20px",
                borderRadius: "14px",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                fontFamily: "JetBrains Mono, monospace",
                color: "#8892a4",
                fontSize: "12px",
                lineHeight: "1.8",
              }}
            >
              <div
                style={{
                  marginBottom: "14px",
                  color: "#00d4ff",
                  fontWeight: "600",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Request Headers
              </div>
              <div>
                <span style={{ color: "#ec4899" }}>{log.method || "GET"}</span>{" "}
                <span style={{ color: "#f0f4f8" }}>{log.url}</span> HTTP/1.1
              </div>
              {Object.entries(log.headers).map(([k, v]) => (
                <div key={k}>
                  {k}: <span style={{ color: "#f0f4f8" }}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "20px 28px",
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            background: "rgba(0, 0, 0, 0.2)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: "linear-gradient(135deg, #00d4ff, #3b82f6)",
              border: "none",
              padding: "12px 32px",
              borderRadius: "12px",
              color: "white",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(0, 212, 255, 0.3)",
              transition: "all 0.2s",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 2. SEMANTIC ANALYSIS VIEW ---
const SemanticView = ({ onBack }) => {
  const [config, setConfig] = useState({
    "SQL Inj": "strict",
    "XSS": "strict",
    "CMD Inj": "strict",
    "File Include": "strict",
    "File Uploading": "strict",
    "Java Code Inj": "strict",
    "PHP Code Inj": "strict",
    "SSTI": "strict",
    "CSRF": "strict",
    "SSRF": "strict",
    "Mal HTTP": "strict"
  });
  const [showBatch, setShowBatch] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/config`)
      .then((res) => {
        setConfig(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Config Fetch Error", err);
        setLoading(false);
      });
  }, []);

  const updateMode = (key, mode) => {
    const newConfig = { ...config, [key]: mode };
    setConfig(newConfig);
    axios
      .post(`${API_BASE}/api/config`, newConfig)
      .catch((err) => console.error("Update failed", err));
  };

  const batchUpdate = (mode) => {
    const newConfig = {};
    Object.keys(config).forEach((k) => (newConfig[k] = mode));
    setConfig(newConfig);
    axios.post(`${API_BASE}/api/config`, newConfig);
    setShowBatch(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div className="waf-bg-grid" />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ color: "#f0f4f8", margin: 0, fontSize: "24px", fontWeight: "700" }}>Semantic Analysis Engine</h2>
          <p style={{ color: "#8892a4", fontSize: "14px", margin: "8px 0 0 0" }}>
            Configure detection sensitivity levels.
          </p>
        </div>

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowBatch(!showBatch)}
            style={{
              background: "rgba(0, 212, 255, 0.1)",
              border: "1px solid rgba(0, 212, 255, 0.3)",
              color: "#00d4ff",
              padding: "10px 20px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            Batch Edit
          </button>
          {showBatch && (
            <div
              style={{
                position: "absolute",
                top: "45px",
                right: 0,
                background: "rgba(15, 23, 42, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "12px",
                zIndex: 10,
                width: "140px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
                overflow: "hidden",
              }}
            >
              {["strict", "balance", "audit", "disabled"].map((m) => (
                <div
                  key={m}
                  onClick={() => batchUpdate(m)}
                  style={{
                    padding: "12px 16px",
                    color: "#f0f4f8",
                    cursor: "pointer",
                    fontSize: "13px",
                    textTransform: "capitalize",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 212, 255, 0.1)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  {m} Mode
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "16px",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="2" style={{ padding: "40px", textAlign: "center", color: "#5a6478" }}>
                  Loading Configuration...
                </td>
              </tr>
            ) : (
              Object.keys(config).map((key, index) => (
                <tr
                  key={key}
                  style={{
                    borderBottom: index < Object.keys(config).length - 1 ? "1px solid rgba(255, 255, 255, 0.06)" : "none",
                    background: "transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <td style={{ padding: "20px 28px", color: "#f0f4f8", fontWeight: "500" }}>
                    {key}
                  </td>
                  <td style={{ padding: "20px 28px", display: "flex", justifyContent: "flex-end", gap: "36px" }}>
                    {["disabled", "audit", "balance", "strict"].map((mode) => (
                      <label
                        key={mode}
                        onClick={() => updateMode(key, mode)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          cursor: "pointer",
                          color: config[key] === mode ? "#f0f4f8" : "#5a6478",
                          transition: "color 0.2s",
                        }}
                      >
                        <div
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            border: config[key] === mode ? "5px solid #00d4ff" : "2px solid rgba(255, 255, 255, 0.15)",
                            background: config[key] === mode ? "#00d4ff" : "transparent",
                            boxShadow: config[key] === mode ? "0 0 10px rgba(0, 212, 255, 0.4)" : "none",
                            transition: "all 0.2s",
                          }}
                        />
                        <span style={{ textTransform: "capitalize", fontSize: "13px", fontWeight: config[key] === mode ? "600" : "400" }}>
                          {mode}
                        </span>
                      </label>
                    ))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <button
        onClick={onBack}
        style={{
          alignSelf: "flex-start",
          background: "transparent",
          border: "none",
          color: "#8892a4",
          cursor: "pointer",
          padding: "12px 0",
          fontSize: "14px",
          fontWeight: "500",
          transition: "color 0.2s",
        }}
      >
        ← Back to Logs
      </button>
    </div>
  );
};

// --- OPTIMIZATION: MEMOIZED TABLE ROW ---
// This prevents the entire table from re-rendering when you open a dropdown
const AttackRow = React.memo(({ item, view, onDetail }) => {
  return (
    <tr
      style={{
        borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
        transition: "background 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0, 212, 255, 0.03)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {view === "LOGS" ? (
        <>
          <td style={{ padding: "16px 24px" }}>
            <span
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                color: "white",
                padding: "5px 12px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: "600",
                textTransform: "uppercase",
              }}
            >
              Blocked
            </span>
          </td>
          <td
            style={{
              padding: "16px 24px",
              color: "#e2e8f0",
              fontFamily: "JetBrains Mono, monospace",
              maxWidth: "300px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: "13px",
            }}
          >
            {item.url}
          </td>
          <td style={{ padding: "16px 24px", fontWeight: "500", color: "#c1c9d4" }}>{item.type}</td>
          <td style={{ padding: "16px 24px" }}>
            <div style={{ fontWeight: "600", color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
              {item.ip}
            </div>
            <div style={{ fontSize: "12px", color: "#8892a4", marginTop: "2px" }}>{item.country}</div>
          </td>
          <td style={{ padding: "16px 24px", color: "#8892a4", fontSize: "13px" }}>{item.time}</td>
          <td style={{ padding: "16px 24px", textAlign: "right" }}>
            <span
              onClick={() => onDetail(item)}
              style={{
                color: "#00d4ff",
                fontSize: "13px",
                cursor: "pointer",
                fontWeight: "600",
                transition: "all 0.2s",
              }}
            >
              Detail
            </span>
          </td>
        </>
      ) : (
        <>
          <td style={{ padding: "16px 24px" }}>
            <div style={{ fontWeight: "600", color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
              {item.ip}
            </div>
            <div style={{ fontSize: "12px", color: "#8892a4", marginTop: "2px" }}>{item.country}</div>
          </td>
          <td style={{ padding: "16px 24px", color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
            {item.sample_url}
          </td>
          <td style={{ padding: "16px 24px" }}>
            <span
              style={{
                border: "1px solid rgba(239, 68, 68, 0.3)",
                background: "rgba(239, 68, 68, 0.1)",
                color: "#ef4444",
                padding: "5px 14px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "700",
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              {item.count}
            </span>
          </td>
          <td style={{ padding: "16px 24px", color: "#8892a4", fontSize: "13px" }}>{item.last_time}</td>
          <td style={{ padding: "16px 24px", color: "#5a6478", fontSize: "13px" }}>{item.start_time}</td>
        </>
      )}
    </tr>
  );
});


// --- 3. MAIN ATTACKS COMPONENT ---
const Attacks = () => {
  const [apps, setApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState("");
  const [view, setView] = useState("LOGS");
  const [data, setData] = useState({ logs: [], events: [] });
  const [filters, setFilters] = useState({ ip: "", domain: "", action: "All" });
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [showAppMenu, setShowAppMenu] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/apps`);
        if (res.data && res.data.length > 0) {
          setApps(res.data);
          if (!selectedApp) setSelectedApp(res.data[0].name);
        }
      } catch (e) {
        console.error("Failed to fetch apps", e);
      }
    };
    fetchApps();
  }, []);

  const fetchLogs = useCallback(async () => {
    if (!selectedApp) return;
    setRefreshing(true);
    try {
      const res = await axios.get(`${API_BASE}/api/attacks?app=${selectedApp}`);
      if (res.data) {
        setData({
          logs: res.data.logs || [],
          events: res.data.events || [],
        });
      }
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => setRefreshing(false), 500);
  }, [selectedApp]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // const getFilteredList = () => {
  //   const rawList = view === "LOGS" ? data.logs : data.events;
  //   if (!rawList) return [];

  //   return rawList.filter((item) => {
  //     const itemIP = item.ip || "";
  //     const itemUrl = item.url || item.sample_url || "";
  //     const itemAction = item.action || "Blocked";

  //     const matchIP = filters.ip ? itemIP.includes(filters.ip) : true;
  //     const matchDomain = filters.domain ? itemUrl.includes(filters.domain) : true;
  //     let matchAction = true;
  //     if (filters.action !== "All") {
  //       matchAction = itemAction === filters.action;
  //     }

  //     return matchIP && matchDomain && matchAction;
  //   });
  // };

  // --- OPTIMIZATION: CACHE THE FILTERED LIST ---
  // This ensures we only re-calculate filters when data/filters actually change
  const filteredList = useMemo(() => {
    const rawList = view === "LOGS" ? data.logs : data.events;
    if (!rawList) return [];

    return rawList.filter((item) => {
      const itemIP = item.ip || "";
      const itemUrl = item.url || item.sample_url || "";
      const itemAction = item.action || "Blocked";

      const matchIP = filters.ip ? itemIP.includes(filters.ip) : true;
      const matchDomain = filters.domain ? itemUrl.includes(filters.domain) : true;
      let matchAction = true;
      if (filters.action !== "All") {
        matchAction = itemAction === filters.action;
      }

      return matchIP && matchDomain && matchAction;
    });
  }, [view, data, filters]);

  const handleExport = () => {
    // const filteredList = getFilteredList();
    // if (filteredList.length === 0) {
    //   alert("No data to export!");
    //   return;
    // }
    // NEW LOGIC: We just use the variable we created above
    if (filteredList.length === 0) {
      alert("No data to export!");
      return;
    }
    const headers = Object.keys(filteredList[0]).join(",");
    const rows = filteredList.map((item) =>
      Object.values(item)
        .map((val) => {
          if (typeof val === "object") return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
          if (typeof val === "string") return `"${val}"`;
          return val;
        })
        .join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `waf_${view.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // const filteredList = getFilteredList();

  if (view === "SEMANTIC") return <SemanticView onBack={() => setView("LOGS")} />;

  const dropdownStyle = {
    background: "rgba(15, 23, 42, 0.95)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
    marginTop: "8px",
    overflow: "hidden",
    boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
  };

  const dropdownItemStyle = {
    padding: "12px 16px",
    color: "#c1c9d4",
    fontSize: "13px",
    cursor: "pointer",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
    transition: "all 0.15s",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", height: "100%" }}>
      <div className="waf-bg-grid" />

      {/* HEADER TABS */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(20px)",
            padding: "6px",
            borderRadius: "12px",
            display: "flex",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {["EVENTS", "LOGS"].map((tab) => (
            <button
              key={tab}
              onClick={() => setView(tab)}
              style={{
                background: view === tab ? "linear-gradient(135deg, #00d4ff, #3b82f6)" : "transparent",
                color: view === tab ? "#fff" : "#8892a4",
                border: "none",
                padding: "10px 24px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "13px",
                transition: "all 0.2s",
                boxShadow: view === tab ? "0 4px 15px rgba(0, 212, 255, 0.3)" : "none",
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={() => setView("SEMANTIC")}
          style={{
            background: "rgba(0, 212, 255, 0.1)",
            border: "1px solid rgba(0, 212, 255, 0.3)",
            color: "#00d4ff",
            padding: "10px 20px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          Semantic Analysis
        </button>
      </div>

      {/* FILTER BAR */}
      <div
        style={{
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "16px",
          padding: "20px 24px",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          gap: "20px",
          alignItems: "center",
          flexWrap: "wrap",
          zIndex: 50,  // <--- ADD THIS LINE (Fixes the dropdown hiding behind table)
          position: "relative" // <--- AND THIS (Ensures z-index applies correctly)
        }}
      >
        {/* App Dropdown */}
        <div style={{ width: "180px", position: "relative" }}>
          <div
            style={{
              fontSize: "10px",
              color: "#00d4ff",
              position: "absolute",
              top: "-8px",
              left: "14px",
              background: "rgba(15, 23, 42, 0.9)",
              padding: "0 8px",
              zIndex: 10,
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Application
          </div>
          <div
            onClick={() => setShowAppMenu(!showAppMenu)}
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "12px",
              padding: "12px 16px",
              color: "#f0f4f8",
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "14px",
              transition: "all 0.2s",
            }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {selectedApp || "Select App"}
            </span>
            <ChevronDown size={16} style={{ color: "#5a6478" }} />
          </div>
          {showAppMenu && (
            <div style={{ position: "absolute", top: "100%", left: 0, width: "100%", zIndex: 20, ...dropdownStyle }}>
              {apps.length > 0 ? (
                apps.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => { setSelectedApp(app.name); setShowAppMenu(false); }}
                    style={dropdownItemStyle}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 212, 255, 0.1)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    {app.name}
                  </div>
                ))
              ) : (
                <div style={{ ...dropdownItemStyle, color: "#5a6478" }}>No Apps Found</div>
              )}
            </div>
          )}
        </div>

        {/* Action Dropdown */}
        <div style={{ width: "150px", position: "relative" }}>
          <div
            style={{
              fontSize: "10px",
              color: "#8892a4",
              position: "absolute",
              top: "-8px",
              left: "14px",
              background: "rgba(15, 23, 42, 0.9)",
              padding: "0 8px",
              zIndex: 10,
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Action
          </div>
          <div
            onClick={() => setShowActionMenu(!showActionMenu)}
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "12px",
              padding: "12px 16px",
              color: "#f0f4f8",
              fontSize: "14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {filters.action} <ChevronDown size={16} style={{ color: "#5a6478" }} />
          </div>
          {showActionMenu && (
            <div style={{ position: "absolute", top: "100%", left: 0, width: "100%", zIndex: 20, ...dropdownStyle }}>
              {["All", "Blocked", "Audited"].map((opt) => (
                <div
                  key={opt}
                  onClick={() => { setFilters({ ...filters, action: opt }); setShowActionMenu(false); }}
                  style={dropdownItemStyle}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 212, 255, 0.1)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  {opt}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* IP Input */}
        <div style={{ width: "200px", position: "relative" }}>
          <div
            style={{
              fontSize: "10px",
              color: "#5a6478",
              position: "absolute",
              top: "-8px",
              left: "14px",
              background: "rgba(15, 23, 42, 0.9)",
              padding: "0 8px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            IP Address
          </div>
          <input
            type="text"
            value={filters.ip}
            onChange={(e) => setFilters({ ...filters, ip: e.target.value })}
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "12px",
              padding: "12px 16px",
              color: "#f0f4f8",
              width: "100%",
              outline: "none",
              fontSize: "14px",
              transition: "all 0.2s",
            }}
          />
        </div>

        {/* Domain Input */}
        <div style={{ width: "200px", position: "relative" }}>
          <div
            style={{
              fontSize: "10px",
              color: "#5a6478",
              position: "absolute",
              top: "-8px",
              left: "14px",
              background: "rgba(15, 23, 42, 0.9)",
              padding: "0 8px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Domain
          </div>
          <input
            type="text"
            value={filters.domain}
            onChange={(e) => setFilters({ ...filters, domain: e.target.value })}
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "12px",
              padding: "12px 16px",
              color: "#f0f4f8",
              width: "100%",
              outline: "none",
              fontSize: "14px",
              transition: "all 0.2s",
            }}
          />
        </div>

        <div style={{ flex: 1 }} />

        {/* Export Button */}
        <button
          onClick={handleExport}
          style={{
            background: "rgba(0, 212, 255, 0.1)",
            border: "1px solid rgba(0, 212, 255, 0.3)",
            color: "#00d4ff",
            padding: "12px 20px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "13px",
            transition: "all 0.2s",
          }}
        >
          <Download size={16} /> Export
        </button>

        {/* Refresh Button */}
        <button
          onClick={fetchLogs}
          style={{
            background: "linear-gradient(135deg, #00d4ff, #3b82f6)",
            border: "none",
            color: "#fff",
            padding: "12px 20px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "13px",
            opacity: refreshing ? 0.7 : 1,
            boxShadow: "0 4px 15px rgba(0, 212, 255, 0.3)",
            transition: "all 0.2s",
          }}
        >
          <RefreshCw size={16} className={refreshing ? "spin" : ""} /> Refresh
        </button>
      </div>

      {/* TABLE VIEW */}
      <div
        style={{
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "16px",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          flex: 1,
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr
              style={{
                background: "rgba(0, 0, 0, 0.2)",
                color: "#8892a4",
                textAlign: "left",
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              {view === "LOGS" ? (
                <>
                  <th style={{ padding: "18px 24px", width: "100px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Action</th>
                  <th style={{ padding: "18px 24px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>URL</th>
                  <th style={{ padding: "18px 24px", width: "160px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Type</th>
                  <th style={{ padding: "18px 24px", width: "220px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Source IP</th>
                  <th style={{ padding: "18px 24px", width: "160px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Time</th>
                  <th style={{ padding: "18px 24px", width: "80px" }}></th>
                </>
              ) : (
                <>
                  <th style={{ padding: "18px 24px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>IP Address</th>
                  <th style={{ padding: "18px 24px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Applications</th>
                  <th style={{ padding: "18px 24px", width: "140px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Attack Count</th>
                  <th style={{ padding: "18px 24px", width: "140px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Last Seen</th>
                  <th style={{ padding: "18px 24px", width: "160px", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Start At</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: "60px", textAlign: "center", color: "#5a6478" }}>
                  No records found matching filters.
                </td>
              </tr>
            )}

            {/* USE THE OPTIMIZED ROW COMPONENT */}
            {filteredList.map((item, i) => (
              <AttackRow
                key={i}
                item={item}
                view={view}
                onDetail={setSelectedLog}
              />
            ))}

            {filteredList.map((item, i) => (
              <tr
                key={i}
                style={{
                  borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 212, 255, 0.03)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              >
                {view === "LOGS" ? (
                  <>
                    <td style={{ padding: "16px 24px" }}>
                      <span
                        style={{
                          background: "linear-gradient(135deg, #ef4444, #dc2626)",
                          color: "white",
                          padding: "5px 12px",
                          borderRadius: "8px",
                          fontSize: "11px",
                          fontWeight: "600",
                          textTransform: "uppercase",
                        }}
                      >
                        Blocked
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "16px 24px",
                        color: "#e2e8f0",
                        fontFamily: "JetBrains Mono, monospace",
                        maxWidth: "300px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontSize: "13px",
                      }}
                    >
                      {item.url}
                    </td>
                    <td style={{ padding: "16px 24px", fontWeight: "500", color: "#c1c9d4" }}>
                      {item.type}
                    </td>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ fontWeight: "600", color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
                        {item.ip}
                      </div>
                      <div style={{ fontSize: "12px", color: "#8892a4", marginTop: "2px" }}>
                        {item.country}
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px", color: "#8892a4", fontSize: "13px" }}>
                      {item.time}
                    </td>
                    <td style={{ padding: "16px 24px", textAlign: "right" }}>
                      <span
                        onClick={() => setSelectedLog(item)}
                        style={{
                          color: "#00d4ff",
                          fontSize: "13px",
                          cursor: "pointer",
                          fontWeight: "600",
                          transition: "all 0.2s",
                        }}
                      >
                        Detail
                      </span>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ fontWeight: "600", color: "#f0f4f8", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
                        {item.ip}
                      </div>
                      <div style={{ fontSize: "12px", color: "#8892a4", marginTop: "2px" }}>
                        {item.country}
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px", color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace", fontSize: "13px" }}>
                      {item.sample_url}
                    </td>
                    <td style={{ padding: "16px 24px" }}>
                      <span
                        style={{
                          border: "1px solid rgba(239, 68, 68, 0.3)",
                          background: "rgba(239, 68, 68, 0.1)",
                          color: "#ef4444",
                          padding: "5px 14px",
                          borderRadius: "8px",
                          fontSize: "13px",
                          fontWeight: "700",
                          fontFamily: "JetBrains Mono, monospace",
                        }}
                      >
                        {item.count}
                      </span>
                    </td>
                    <td style={{ padding: "16px 24px", color: "#8892a4", fontSize: "13px" }}>
                      {item.last_time}
                    </td>
                    <td style={{ padding: "16px 24px", color: "#5a6478", fontSize: "13px" }}>
                      {item.start_time}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedLog && <DetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />}
    </div>
  );
};

export default Attacks;
