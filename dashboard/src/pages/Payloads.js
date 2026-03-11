import React, { useState, useEffect } from 'react';
import { FileText, Upload, Trash2, RefreshCw, AlertCircle, CheckCircle2, Search, ChevronDown, ChevronRight, Database } from 'lucide-react';

const Payloads = () => {
    const [payloads, setPayloads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [filter, setFilter] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    const fetchPayloads = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8000/api/payloads');
            if (res.ok) {
                const data = await res.json();
                setPayloads(data);
            } else {
                showMessage('error', 'Failed to fetch payloads from the server.');
            }
        } catch (err) {
            showMessage('error', 'Cannot connect to the WAF server.');
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPayloads();
    }, []);

    const showMessage = (type, text) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.name.endsWith('.txt')) {
            showMessage('error', 'Only .txt files are allowed for payloads.');
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('http://localhost:8000/api/payloads', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('success', `Successfully uploaded ${data.filename}`);
                fetchPayloads();
            } else {
                showMessage('error', data.error || 'Failed to upload file');
            }
        } catch (err) {
            showMessage('error', 'Error connecting to server during upload');
        }
        setUploading(false);
        e.target.value = null; // Reset file input
    };

    const handleDelete = async (filename) => {
        if (!window.confirm(`Are you sure you want to delete ${filename}?`)) return;

        try {
            const res = await fetch(`http://localhost:8000/api/payloads?filename=${encodeURIComponent(filename)}`, {
                method: 'DELETE',
            });
            const data = await res.json();

            if (res.ok) {
                showMessage('success', `Deleted ${filename}`);
                fetchPayloads();
            } else {
                showMessage('error', data.error || 'Failed to delete file');
            }
        } catch (err) {
            showMessage('error', 'Error connecting to server during deletion');
        }
    };

    const handleReload = async () => {
        try {
            const res = await fetch(`http://localhost:8000/api/payloads/reload`, {
                method: 'POST',
            });
            if (res.ok) {
                showMessage('success', `Payloads successfully reloaded into memory`);
            } else {
                showMessage('error', 'Failed to reload payloads');
            }
        } catch (err) {
            showMessage('error', 'Error connecting to server to reload payload');
        }
    };

    const filteredPayloads = payloads.filter(p => p.toLowerCase().includes(filter.toLowerCase()));

    return (
        <div className="payloads-container">

            {message.text && (
                <div className={`message-toast payloads-toast ${message.type}`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                    {message.text}
                </div>
            )}

            {/* Accordion Toggle Header */}
            <div
                className={`payloads-accordion-header ${isExpanded ? 'expanded' : ''}`}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="accordion-title-group">
                    <div className="accordion-icon-wrap">
                        <Database size={20} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '16px', color: '#f8fafc' }}>Active Pattern Database</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                            {loading ? 'Checking signatures...' : `${payloads.length} detection files loaded`}
                        </p>
                    </div>
                </div>

                <div className="accordion-chevron">
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </div>
            </div>

            {/* Expandable Content */}
            <div className={`payloads-accordion-content ${isExpanded ? 'open' : ''}`}>

                {/* Toolbar Area */}
                <div className="payloads-actions-bar">
                    <div className="payloads-search">
                        <Search size={16} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search payload files..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="glass-input search-input"
                        />
                    </div>

                    <div className="payloads-buttons">
                        <button onClick={handleReload} className="btn-secondary glow-btn reload-btn">
                            <RefreshCw size={16} /> Force Reload
                        </button>

                        <label className={`btn-primary glow-btn upload-btn ${uploading ? 'disabled' : ''}`}>
                            <Upload size={16} />
                            {uploading ? 'Uploading...' : 'Upload Payload (.txt)'}
                            <input
                                type="file"
                                accept=".txt"
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                                disabled={uploading}
                            />
                        </label>
                    </div>
                </div>

                {/* Main Table Area */}
                <div className="payloads-table-container">
                    {loading ? (
                        <div className="payloads-empty">
                            <RefreshCw size={32} className="spinning-icon" />
                            <p>Loading payloads from engine...</p>
                        </div>
                    ) : filteredPayloads.length === 0 ? (
                        <div className="payloads-empty">
                            <div className="empty-icon-wrapper">
                                <FileText size={48} />
                            </div>
                            <h3>No payload files found</h3>
                            <p>Upload a .txt file containing line-by-line malicious signatures to enhance detection.</p>
                        </div>
                    ) : (
                        <table className="payloads-table">
                            <thead>
                                <tr>
                                    <th>Signature File / Path</th>
                                    <th style={{ textAlign: 'right', width: '120px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayloads.map((filename, index) => (
                                    <tr key={index}>
                                        <td>
                                            <div className="filename-cell">
                                                <div className="file-icon bg-blue-glow">
                                                    <FileText size={16} />
                                                </div>
                                                <span>{filename}</span>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <button
                                                onClick={() => handleDelete(filename)}
                                                className="btn-danger-icon"
                                                title="Delete Payload Signature"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Payloads;
