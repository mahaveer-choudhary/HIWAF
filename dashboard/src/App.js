import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Attacks from './pages/Attacks';
import AllowDeny from './pages/AllowDeny';
import Applications from './pages/Application';
import ApplicationDetail from './pages/ApplicationDetail';
import AntiBot from './pages/AntiBot';

// Simple placeholder for empty pages
const Placeholder = ({ title }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#666' }}>
    <h2>{title} - Coming Soon</h2>
  </div>
);

function App() {
  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0b0c15' }}>
        <Sidebar />
        <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/attacks" element={<Attacks />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/application/:id" element={<ApplicationDetail />} />
            <Route path="/allow" element={<AllowDeny />} />
            <Route path="/AntiBot" element={<AntiBot />} />
            {/* <Route path="/antibot" element={<Placeholder title="Anti-Bot" />} /> */}
            <Route path="/settings" element={<Placeholder title="Settings" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;