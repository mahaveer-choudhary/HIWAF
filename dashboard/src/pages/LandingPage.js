import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Zap, Activity, Globe, ChevronRight, Cpu, Server, Lock, Database, Network, Eye, ArrowRight, CheckCircle2 } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="landing-container">
            {/* Interactive Background */}
            <div className="landing-bg">
                <div className="bg-orb orb-1" />
                <div className="bg-orb orb-2" />
                <div className="bg-orb orb-3" />
                <div className="grid-overlay" />
                <div className="noise-overlay" />
                <div
                    className="cursor-glow"
                    style={{
                        left: mousePosition.x,
                        top: mousePosition.y
                    }}
                />
            </div>

            {/* Navigation */}
            <nav className={`landing-nav ${scrolled ? 'nav-scrolled' : ''}`}>
                <div className="nav-content">
                    <div className="nav-logo">
                        <div className="logo-icon-wrapper">
                            <Shield size={28} className="logo-icon" />
                        </div>
                        <span className="logo-text">HIWAF</span>
                    </div>
                    <div className="nav-links">
                        <a href="#features">Features</a>
                        <a href="#architecture">Architecture</a>
                        <a href="#technology">Technology</a>
                        <div className="nav-divider" />
                        <button className="nav-btn-login" onClick={() => navigate('/login')}>
                            Sign In
                        </button>
                        <button className="nav-btn-get-started" onClick={() => navigate('/login?mode=register')}>
                            Get Started <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="hero-section">
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="badge-dot" />
                        Next-Generation Security Platform
                    </div>
                    <h1 className="hero-title">
                        Intelligent Web Application
                        <br />
                        <span className="text-gradient">Firewall Protection</span>
                    </h1>
                    <p className="hero-subtitle">
                        Secure your infrastructure with AI-driven threat detection, real-time analytics,
                        and deep packet inspection. Designed for absolute resilience against modern cyber attacks.
                    </p>
                    <div className="hero-stats">
                        <div className="stat-item">
                            <span className="stat-value">99.9%</span>
                            <span className="stat-label">Uptime SLA</span>
                        </div>
                        <div className="stat-divider" />
                        <div className="stat-item">
                            <span className="stat-value">&lt;1ms</span>
                            <span className="stat-label">Latency</span>
                        </div>
                        <div className="stat-divider" />
                        <div className="stat-item">
                            <span className="stat-value">1M+</span>
                            <span className="stat-label">Req/sec</span>
                        </div>
                    </div>
                    <div className="hero-cta">
                        <button className="cta-primary" onClick={() => navigate('/login?mode=register')}>
                            Deploy HIWAF <ChevronRight size={20} />
                        </button>
                        <button className="cta-secondary" onClick={() => navigate('/login')}>
                            Access Dashboard
                        </button>
                    </div>
                </div>

                {/* Hero Dashboard Preview */}
                <div className="hero-graphic">
                    <div className="glass-mockup">
                        <div className="mockup-header">
                            <div className="header-dots">
                                <span className="dot red"></span>
                                <span className="dot yellow"></span>
                                <span className="dot green"></span>
                            </div>
                            <span className="mockup-title">HIWAF Dashboard</span>
                        </div>
                        <div className="mockup-body">
                            <div className="mockup-sidebar">
                                <div className="sidebar-item active"></div>
                                <div className="sidebar-item"></div>
                                <div className="sidebar-item"></div>
                                <div className="sidebar-item"></div>
                            </div>
                            <div className="mockup-content">
                                <div className="content-header">
                                    <div className="header-line"></div>
                                    <div className="header-line short"></div>
                                </div>
                                <div className="cyber-chart">
                                    <div className="bar b1"></div>
                                    <div className="bar b2"></div>
                                    <div className="bar b3"></div>
                                    <div className="bar b4"></div>
                                    <div className="bar b5"></div>
                                    <div className="bar b6"></div>
                                    <div className="bar b7"></div>
                                </div>
                                <div className="chart-line"></div>
                            </div>
                        </div>
                    </div>

                    <div className="floating-badge badge-1">
                        <CheckCircle2 size={16} className="badge-icon-success" />
                        <span>0-Day Mitigated</span>
                    </div>
                    <div className="floating-badge badge-2">
                        <Activity size={16} className="badge-icon-info" />
                        <span>2.4K Threats Blocked</span>
                    </div>
                    <div className="floating-badge badge-3">
                        <Shield size={16} className="badge-icon-primary" />
                        <span>OWASP Compliant</span>
                    </div>
                </div>
            </header>

            {/* Trusted By Section */}
            <section className="trusted-section">
                <div className="trusted-content">
                    <span className="trusted-label">Protecting enterprises worldwide</span>
                    <div className="trusted-logos">
                        <div className="logo-placeholder">Enterprise</div>
                        <div className="logo-placeholder">TechCorp</div>
                        <div className="logo-placeholder">SecureNet</div>
                        <div className="logo-placeholder">CloudSys</div>
                        <div className="logo-placeholder">DataFlow</div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <div className="section-header center">
                    <span className="section-badge">Capabilities</span>
                    <h2>Enterprise-Grade Defense</h2>
                    <p>Everything you need to secure your endpoints without compromising performance.</p>
                </div>

                <div className="features-grid">
                    <FeatureCard
                        icon={Zap}
                        title="Real-time Mitigation"
                        desc="Identify and neutralize DDoS attempts, SQLi, and XSS payloads within milliseconds at the edge."
                        color="#f59e0b"
                    />
                    <FeatureCard
                        icon={Globe}
                        title="Global Rate Limiting"
                        desc="Control API usage and throttle abusive IPs intelligently before they impact your origin servers."
                        color="#06b6d4"
                    />
                    <FeatureCard
                        icon={Activity}
                        title="Live Telemetry"
                        desc="Deep visibility into all traffic flows, allowing you to trace attack patterns and anomalies visually."
                        color="#10b981"
                    />
                    <FeatureCard
                        icon={Lock}
                        title="Zero-Trust Architecture"
                        desc="Every request is verified, authenticated, and authorized before reaching your applications."
                        color="#8b5cf6"
                    />
                    <FeatureCard
                        icon={Cpu}
                        title="ML-Powered Detection"
                        desc="Machine learning models continuously adapt to new attack patterns and zero-day vulnerabilities."
                        color="#ec4899"
                    />
                    <FeatureCard
                        icon={Database}
                        title="Audit Logging"
                        desc="Complete audit trail of all security events with searchable logs and compliance reports."
                        color="#3b82f6"
                    />
                </div>
            </section>

            {/* Architecture Section */}
            <section id="architecture" className="tech-section">
                <div className="section-header center">
                    <span className="section-badge">Architecture</span>
                    <h2>How HIWAF Protects You</h2>
                    <p>Inline, transparent proxy architecture designed to stop threats before they reach your application.</p>
                </div>

                <div className="architecture-diagram">
                    <div className="arch-step">
                        <div className="arch-icon-wrapper"><Globe size={32} /></div>
                        <h4>Public Internet</h4>
                        <p>Incoming Malicious & Legitimate Traffic</p>
                    </div>

                    <div className="arch-connector">
                        <div className="connector-line">
                            <div className="connector-pulse"></div>
                        </div>
                        <ChevronRight size={24} className="connector-arrow" />
                    </div>

                    <div className="arch-step highlight">
                        <div className="arch-icon-wrapper pulse"><Shield size={40} /></div>
                        <h4>HIWAF Engine</h4>
                        <ul className="arch-list">
                            <li><Lock size={14} /> TLS Termination</li>
                            <li><Zap size={14} /> Bot Challenge (JS)</li>
                            <li><Cpu size={14} /> Semantic Analysis</li>
                            <li><Activity size={14} /> Rate Limiting</li>
                        </ul>
                    </div>

                    <div className="arch-connector">
                        <div className="connector-line safe">
                            <div className="connector-pulse safe"></div>
                        </div>
                        <ChevronRight size={24} className="connector-arrow safe" />
                    </div>

                    <div className="arch-step safe">
                        <div className="arch-icon-wrapper safe"><Server size={32} /></div>
                        <h4>Origin Server</h4>
                        <p>Clean, Sanitized Traffic Only</p>
                    </div>
                </div>
            </section>

            {/* Technology Deep Dive */}
            <section id="technology" className="features-section tech-grid-bg">
                <div className="section-header center">
                    <span className="section-badge">Technology</span>
                    <h2>Advanced Detection Capabilities</h2>
                    <p>Powered by deterministic signatures and heuristic analysis to identify zero-day payloads.</p>
                </div>

                <div className="cyber-grid">
                    <div className="cyber-card">
                        <Database className="cyber-icon" size={28} />
                        <h3>OWASP Top 10 Coverage</h3>
                        <p>Immediate mitigation against SQL Injection, Cross-Site Scripting (XSS), Local File Inclusion (LFI), and Remote Code Execution (RCE) attempts.</p>
                    </div>
                    <div className="cyber-card">
                        <Network className="cyber-icon" size={28} />
                        <h3>L7 DDoS Mitigation</h3>
                        <p>Intelligent rate-limiting drops repeated volumetric HTTP floods without impacting legitimate user connections.</p>
                    </div>
                    <div className="cyber-card">
                        <Eye className="cyber-icon" size={28} />
                        <h3>Automated Bot Defense</h3>
                        <p>Identifies automated scraping tools and sophisticated zombie nets by serving cryptographic JavaScript challenges dynamically.</p>
                    </div>
                    <div className="cyber-card">
                        <Cpu className="cyber-icon" size={28} />
                        <h3>Real-time Semantic Engine</h3>
                        <p>Decodes Base64, Hex, and Unicode encapsulated payloads to inspect nested malicious behavior hidden in JSON and XML bodies.</p>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="cta-content">
                    <h2>Ready to Secure Your Infrastructure?</h2>
                    <p>Deploy HIWAF in minutes and protect your applications from the most sophisticated threats.</p>
                    <div className="cta-buttons">
                        <button className="cta-primary large" onClick={() => navigate('/login?mode=register')}>
                            Start Free Trial <ArrowRight size={20} />
                        </button>
                        <button className="cta-ghost" onClick={() => navigate('/login')}>
                            Contact Sales
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <Shield size={24} className="logo-icon" />
                        <span className="logo-text">HIWAF</span>
                    </div>
                    <div className="footer-links">
                        <a href="#features">Features</a>
                        <a href="#architecture">Architecture</a>
                        <a href="#technology">Technology</a>
                        <a href="#docs">Documentation</a>
                    </div>
                    <p className="footer-copy">© 2026 HIWAF Security Systems. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon: Icon, title, desc, color = '#06b6d4' }) => (
    <div className="feature-card" style={{ '--accent-color': color }}>
        <div className="feature-icon-wrapper">
            <Icon size={24} className="feature-icon" />
        </div>
        <h3>{title}</h3>
        <p>{desc}</p>
        <div className="feature-glow" />
    </div>
);

export default LandingPage;
