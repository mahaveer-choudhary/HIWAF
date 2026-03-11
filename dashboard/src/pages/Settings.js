import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ShieldAlert, FileText, Save, DownloadCloud, Trash2, Power, Activity, Bell, Server, ChevronRight, Shield, LogOut, Check, AlertTriangle } from 'lucide-react';
import Payloads from './Payloads';
import './Settings.css';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('account');

    const tabs = [
        { id: 'account', label: 'Account Profile', icon: User, color: '#06b6d4' },
        { id: 'firewall', label: 'Firewall Rules', icon: ShieldAlert, color: '#f59e0b' },
        { id: 'rate_limit', label: 'Rate Limiting', icon: Activity, color: '#10b981' },
        { id: 'payloads', label: 'Custom Payloads', icon: FileText, color: '#8b5cf6' },
        { id: 'alerts', label: 'Alerts & Webhooks', icon: Bell, color: '#ec4899' },
        { id: 'management', label: 'System Management', icon: Server, color: '#3b82f6' },
    ];

    return (
        <div className="settings-container">
            {/* Background Ambient Glows */}
            <div className="settings-ambient-glow glow-1" />
            <div className="settings-ambient-glow glow-2" />
            <div className="settings-noise" />

            <div className="settings-header">
                <div className="header-content">
                    <h1 className="settings-title">Configuration</h1>
                    <p className="settings-subtitle">Manage system preferences, fine-tune security modules, and customize your HIWAF engine.</p>
                </div>
                <div className="header-badge">
                    <Shield size={16} />
                    <span>Admin Console</span>
                </div>
            </div>

            <div className="settings-layout">
                {/* Sidebar Nav */}
                <div className="settings-sidebar">
                    <div className="sidebar-label">Settings</div>
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                className={`settings-tab ${isActive ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                                style={{ '--tab-color': tab.color }}
                            >
                                <div className="tab-icon-wrapper">
                                    <Icon size={18} className="tab-icon" />
                                </div>
                                <span className="tab-label">{tab.label}</span>
                                <ChevronRight size={16} className="tab-arrow" />
                                {isActive && (
                                    <>
                                        <div className="tab-active-indicator" />
                                        <div className="tab-active-glow" />
                                    </>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Content Area */}
                <div className="settings-content-area glass-panel">
                    {activeTab === 'account' && <AccountTab />}
                    {activeTab === 'firewall' && <FirewallTab />}
                    {activeTab === 'rate_limit' && <RateLimitingTab />}
                    {activeTab === 'payloads' && <PayloadsTab />}
                    {activeTab === 'alerts' && <AlertsTab />}
                    {activeTab === 'management' && <ManagementTab />}
                </div>
            </div>
        </div>
    );
};

// --- Tab Components ---

const AccountTab = () => {
    const navigate = useNavigate();

    // Load user from localStorage instead of static data
    const [user] = useState(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : { name: 'Admin', email: 'admin@hiwaf.local' };
    });

    const [passwordData, setPasswordData] = useState({ old: '', new: '', confirm: '' });
    const [message, setMessage] = useState('');
    const [msgType, setMsgType] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!passwordData.old || !passwordData.new || !passwordData.confirm) {
            setMsgType('error');
            setMessage('Please fill in all password fields.');
            return;
        }

        if (passwordData.new !== passwordData.confirm) {
            setMsgType('error');
            setMessage('New passwords do not match.');
            return;
        }

        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setMsgType('success');
            setMessage('Password updated successfully!');
            setPasswordData({ old: '', new: '', confirm: '' });
            setLoading(false);
        }, 1000);
    };

    return (
        <div className="tab-section slide-up">
            <div className="section-header">
                <h2>Profile & Access</h2>
                <p className="section-desc">Manage administrative credentials and session control.</p>
            </div>

            <div className="settings-card avatar-card">
                <div className="profile-header">
                    <div className="profile-avatar">
                        <User size={40} />
                        <div className="avatar-ring" />
                        <div className="avatar-status online" />
                    </div>
                    <div className="profile-info">
                        <h3 className="profile-name">{user.name}</h3>
                        <span className="profile-badge">
                            <Shield size={12} />
                            Administrator
                        </span>
                        <p className="profile-meta">{user.email}</p>
                    </div>
                    <button onClick={handleLogout} className="btn-logout">
                        <LogOut size={16} /> Sign Out
                    </button>
                </div>

                <form className="settings-form" onSubmit={handlePasswordUpdate}>
                    <div className="form-section-title">
                        <span>Account Information</span>
                    </div>

                    <div className="form-row">
                        <div className="form-group flex-1">
                            <label>Display Name</label>
                            <input type="text" defaultValue={user.name} className="glass-input" disabled />
                        </div>
                        <div className="form-group flex-1">
                            <label>Email Address</label>
                            <input type="email" defaultValue={user.email} className="glass-input" disabled />
                        </div>
                    </div>

                    <div className="form-section-title">
                        <span>Change Password</span>
                    </div>

                    <div className="form-row triple">
                        <div className="form-group">
                            <label>Current Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="glass-input"
                                value={passwordData.old}
                                onChange={(e) => setPasswordData({ ...passwordData, old: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="glass-input"
                                value={passwordData.new}
                                onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="glass-input"
                                value={passwordData.confirm}
                                onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`message-toast ${msgType}`}>
                            {msgType === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
                            {message}
                        </div>
                    )}

                    <div className="form-actions">
                        <button type="submit" className="btn-primary glow-btn" disabled={loading}>
                            {loading ? 'Updating...' : <><Save size={16} /> Save Changes</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const FirewallTab = () => {
    const [configs, setConfigs] = useState({
        strictMode: true,
        autoBlock: true,
        deepInspection: false,
        machineLearning: true,
        torBlock: true
    });

    const toggle = (key) => {
        setConfigs(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="tab-section slide-up">
            <div className="section-header">
                <h2>Global Defense Modes</h2>
                <p className="section-desc">Toggle core engine capabilities and heuristics globally.</p>
            </div>

            <div className="settings-card grid-card">
                <ToggleRow
                    label="Strict Mitigation Mode"
                    desc="Instantly drop malformed headers and unverified user-agents without deep inspection."
                    active={configs.strictMode}
                    onToggle={() => toggle('strictMode')}
                    color="#ef4444"
                    icon={ShieldAlert}
                />
                <ToggleRow
                    label="Autonomous IP Blocking"
                    desc="Ban IPs automatically for 24h after detecting 5 high-severity payloads."
                    active={configs.autoBlock}
                    onToggle={() => toggle('autoBlock')}
                    color="#f59e0b"
                    icon={Shield}
                />
                <ToggleRow
                    label="Deep Packet Inspection (DPI)"
                    desc="Inspect entire request bodies including multi-part forms. Impacts proxy latency."
                    active={configs.deepInspection}
                    onToggle={() => toggle('deepInspection')}
                    color="#06b6d4"
                    icon={Activity}
                />
                <ToggleRow
                    label="Machine Learning Heuristics"
                    desc="Enable the AI-based anomaly detection engine alongside signature matching."
                    active={configs.machineLearning}
                    onToggle={() => toggle('machineLearning')}
                    color="#8b5cf6"
                    icon={Server}
                />
                <ToggleRow
                    label="Known Tor Exit Nodes"
                    desc="Block incoming requests originating from known Tor network relays."
                    active={configs.torBlock}
                    onToggle={() => toggle('torBlock')}
                    color="#3b82f6"
                    icon={Shield}
                />
            </div>
        </div>
    );
};

const RateLimitingTab = () => {
    const [requestRate, setRequestRate] = useState(120);
    const [burstTolerance, setBurstTolerance] = useState(20);

    return (
        <div className="tab-section slide-up">
            <div className="section-header">
                <h2>DDoS & Rate Limiting</h2>
                <p className="section-desc">Throttle abusive endpoints to sustain availability.</p>
            </div>

            <div className="settings-card">
                <div className="slider-group">
                    <div className="slider-header">
                        <label>Global Request Rate (per IP)</label>
                        <span className="slider-value">{requestRate} req / min</span>
                    </div>
                    <input
                        type="range"
                        min="10"
                        max="1000"
                        value={requestRate}
                        onChange={(e) => setRequestRate(e.target.value)}
                        className="cyber-slider"
                    />
                    <div className="slider-markers">
                        <span>10</span>
                        <span>500</span>
                        <span>1000</span>
                    </div>
                    <p className="slider-desc">Maximum allowed requests from a single IP before issuing a 429 Too Many Requests response.</p>
                </div>

                <div className="slider-group">
                    <div className="slider-header">
                        <label>Burst Tolerance</label>
                        <span className="slider-value">{burstTolerance} requests</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={burstTolerance}
                        onChange={(e) => setBurstTolerance(e.target.value)}
                        className="cyber-slider"
                    />
                    <div className="slider-markers">
                        <span>1</span>
                        <span>50</span>
                        <span>100</span>
                    </div>
                    <p className="slider-desc">Allow temporary sudden spikes in traffic above the regular threshold.</p>
                </div>

                <div className="form-group">
                    <label>Rate Limit Action</label>
                    <select className="glass-select">
                        <option>Return 429 Too Many Requests</option>
                        <option>Drop Connection Silently (Tarpit)</option>
                        <option>Serve JS Challenge (Turnstile)</option>
                    </select>
                </div>

                <div className="form-actions">
                    <button className="btn-primary glow-btn"><Save size={16} /> Update Thresholds</button>
                </div>
            </div>
        </div>
    );
};

const PayloadsTab = () => (
    <div className="tab-section slide-up">
        <div className="section-header">
            <h2>Custom Payloads</h2>
            <p className="section-desc">Manage custom detection signatures and payload patterns.</p>
        </div>

        <div className="settings-card embedded-payloads">
            <Payloads />
        </div>
    </div>
);

const AlertsTab = () => {
    const [activeSeverity, setActiveSeverity] = useState(['high', 'critical']);

    const toggleSeverity = (level) => {
        setActiveSeverity(prev =>
            prev.includes(level)
                ? prev.filter(l => l !== level)
                : [...prev, level]
        );
    };

    return (
        <div className="tab-section slide-up">
            <div className="section-header">
                <h2>Notifications & Webhooks</h2>
                <p className="section-desc">Integrate HIWAF alerts directly into your team's workflow tools.</p>
            </div>

            <div className="settings-card integration-card">
                <div className="integration-row">
                    <div className="integration-icon slack">#</div>
                    <div className="integration-details">
                        <h4>Slack Notification Hook</h4>
                        <input type="text" placeholder="https://hooks.slack.com/services/T000.../B000..." className="glass-input" />
                    </div>
                    <button className="btn-secondary">Test Push</button>
                </div>

                <div className="integration-row">
                    <div className="integration-icon discord">D</div>
                    <div className="integration-details">
                        <h4>Discord Webhook URL</h4>
                        <input type="text" placeholder="https://discord.com/api/webhooks/..." className="glass-input" />
                    </div>
                    <button className="btn-secondary">Test Push</button>
                </div>

                <div className="severity-section">
                    <label>Minimum Severity for Alerts</label>
                    <div className="severity-selector">
                        {['low', 'medium', 'high', 'critical'].map(level => (
                            <button
                                key={level}
                                className={`severity-btn ${level} ${activeSeverity.includes(level) ? 'active' : ''}`}
                                onClick={() => toggleSeverity(level)}
                            >
                                {activeSeverity.includes(level) && <Check size={14} />}
                                {level.charAt(0).toUpperCase() + level.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ManagementTab = () => (
    <div className="tab-section slide-up">
        <div className="section-header">
            <h2>System & Architecture</h2>
            <p className="section-desc">Low-level overrides, engine reboots, and configuration backups.</p>
        </div>

        <div className="settings-card action-card-container">
            <div className="action-row">
                <div className="action-icon export">
                    <DownloadCloud size={22} />
                </div>
                <div className="action-info">
                    <h4>Export Configuration JSON</h4>
                    <p>Download your complete WAF state, including custom rules & payload hashes.</p>
                </div>
                <button className="btn-secondary">
                    Export State
                </button>
            </div>

            <div className="action-row warning">
                <div className="action-icon purge">
                    <Trash2 size={22} />
                </div>
                <div className="action-info">
                    <h4>Purge Redis Cache</h4>
                    <p>Clear temporary session tokens, active rate-limit counters, and cached analytics.</p>
                </div>
                <button className="btn-warning">
                    Purge Cache
                </button>
            </div>

            <div className="action-row danger-zone">
                <div className="action-icon danger">
                    <Power size={22} />
                </div>
                <div className="action-info">
                    <h4>Restart Proxy Engine</h4>
                    <p>Perform a soft-restart of the Python WAF proxy. Expect ~3 seconds of downtime.</p>
                </div>
                <button className="btn-danger glow-danger">
                    Execute Restart
                </button>
            </div>
        </div>
    </div>
);

// --- Sub-components ---

const ToggleRow = ({ label, desc, active, onToggle, color = '#06b6d4', icon: Icon }) => (
    <div className="toggle-row" onClick={onToggle}>
        <div className="toggle-icon-wrapper" style={{ '--toggle-color': color }}>
            {Icon && <Icon size={18} />}
        </div>
        <div className="toggle-text">
            <h4>{label}</h4>
            <p>{desc}</p>
        </div>
        <div className={`cyber-switch ${active ? 'active' : ''}`} style={{ '--switch-color': color }}>
            <div className="switch-track" />
            <div className="switch-thumb">
                {active && <div className="thumb-glow" />}
            </div>
        </div>
    </div>
);

export default Settings;
