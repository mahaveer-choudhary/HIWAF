import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Shield, Mail, Lock, User, ArrowRight, AlertTriangle } from 'lucide-react';
import './Login.css';

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [mode, setMode] = useState('login'); // 'login' or 'register'
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get('mode') === 'register') {
            setMode('register');
        } else {
            setMode('login');
        }
    }, [location]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
            const url = `http://localhost:8000${endpoint}`;

            const payload = mode === 'register'
                ? { name: formData.name, email: formData.email, password: formData.password }
                : { email: formData.email, password: formData.password };

            const response = await axios.post(url, payload);

            if (response.data.token) {
                // Save token and user info
                localStorage.setItem('auth_token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user || { email: formData.email }));

                // Set default axios header
                axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

                // Redirect to dashboard
                navigate('/dashboard');
            } else {
                setError('Login succeeded but no token was provided by the server.');
            }
        } catch (err) {
            console.error('Auth error:', err);
            setError(err.response?.data?.error || 'Authentication failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-bg">
                <div className="orb-auth" />
            </div>

            <div className="auth-wrapper">
                <div className="auth-brand" onClick={() => navigate('/')}>
                    <Shield size={32} className="brand-icon" />
                    <span className="brand-text">HIWAF</span>
                </div>

                <div className="auth-card">
                    <div className="auth-header">
                        <h2>{mode === 'register' ? 'Create an Account' : 'Welcome Back'}</h2>
                        <p>{mode === 'register' ? 'Deploy your first web application firewall.' : 'Sign in to access your dashboard.'}</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        {mode === 'register' && (
                            <div className="input-group">
                                <User size={18} className="input-icon" />
                                <input
                                    type="text"
                                    name="name"
                                    className="auth-input"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                name="email"
                                className="auth-input"
                                placeholder="admin@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                name="password"
                                className="auth-input"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && (
                            <div style={{ color: '#fca5a5', background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                                <AlertTriangle size={16} />
                                <span>{error}</span>
                            </div>
                        )}

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? (
                                <div className="loading-spinner"></div>
                            ) : (
                                <>
                                    {mode === 'register' ? 'Create Account' : 'Sign In'}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        {mode === 'login' ? (
                            <p>Don't have an account? <span onClick={() => navigate('/login?mode=register')}>Sign up</span></p>
                        ) : (
                            <p>Already have an account? <span onClick={() => navigate('/login')}>Sign in</span></p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
