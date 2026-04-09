# HIWAF - High Integrated Web Application Firewall

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-19.2.3-blue.svg)](https://reactjs.org/)
[![Flask](https://img.shields.io/badge/Flask-2.0+-blue.svg)](https://flask.palletsprojects.com/)

HIWAF is a comprehensive, high-performance Web Application Firewall (WAF) designed to protect web applications from common cyber threats including SQL injection, XSS, command injection, and automated bot attacks. Built with Python Flask backend and React dashboard, HIWAF provides real-time monitoring, per-application configuration, and advanced anti-bot protection.

## 🚀 Features

### Core Security Protections
- **Advanced Engine Core**: Multi-layered Regex, **Semantic Analysis** (`sqlparse`), and weighted **Anomaly Scoring** models reducing False Positives
- **Nitro Payload Engine**: Sub-second matching using C-based `pyahocorasick` libraries loading 2M+ triggers in seconds
- **Anti-Bot Protection**: Cryptographic challenges that force JavaScript execution to distinguish humans from bots
- **Real-time Threat Blocking**: Immediate response to detected threats with configurable defense modes
- **Per-Application Configuration**: Individual settings for each protected application

### Monitoring & Analytics
- **Live Dashboard**: Real-time traffic visualization with interactive charts and globe view
- **Comprehensive Logging**: Detailed attack logs with geolocation, user-agent analysis, and threat classification
- **Traffic Statistics**: Requests, blocks, OS/browser distribution, country stats, and path analysis
- **Attack Details**: In-depth analysis of blocked attacks with payload inspection

### User Interface
- **Modern React Dashboard**: Intuitive web interface for configuration and monitoring
- **Interactive Visualizations**: Charts powered by Recharts and 3D globe with react-globe.gl
- **Responsive Design**: Works seamlessly across desktop and mobile devices

### Testing & Development
- **Traffic Generator**: Automated testing tool with geo-diverse IP simulation and attack payloads
- **Mock Backend**: Sample application for testing WAF functionality
- **Extensible Architecture**: Modular design for easy addition of new detection rules

## 🏗️ Architecture

```
HIWAF/
├── waf_proxy.py              # Main Flask WAF engine
├── antibot.py                # Anti-bot challenge system
├── test_website.py           # Test backend application
├── traffic_generator.py      # Automated testing tool
├── utils/                    # Utility functions and shared logic
│   └── auth.py               # Authentication and JWT handling
├── detection_engine/
│   └── signatures.py         # Signature-based detection rules
├── dashboard/                # React web dashboard
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   └── pages/           # Dashboard pages
│   └── public/              # Static assets
└── database/                # SQLite databases for logs and config
    └── apps/                # Per-application databases
```

## 📋 Prerequisites

- **Python 3.8+**
- **Node.js 16+** (for dashboard)
- **pip** (Python package manager)
- **npm** or **yarn** (Node package manager)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/mahaveer-choudhary/HIWAF.git
cd HIWAF
```

### 2. Backend Setup
```bash
# Install Python dependencies
pip install flask flask-cors requests pywin32 cryptography 

# Initialize database
python waf_proxy.py
# The database will be created automatically on first run
```

### 3. Dashboard Setup
```bash
cd dashboard

# Install Node.js dependencies
npm install

# Start the development server
npm start
```

### 4. (Optional) Mock Backend for Testing
```bash
# In a separate terminal
python test_website.py
```

## 🚀 Usage

### Starting the WAF
```bash
python waf_proxy.py
```
The WAF will start on `http://localhost:8000`

### Accessing the Dashboard
Open `http://localhost:3000` in your browser (dashboard development server)

### Basic Configuration
1. **Add an Application**: Use the dashboard to configure protected applications
2. **Set Upstream URL**: Point to your actual web application
3. **Configure Defense Mode**: Choose from Monitor/Low/Medium/High/Strict
4. **Enable Anti-Bot**: Activate per-application bot protection

### Testing with Traffic Generator
```bash
python traffic_generator.py
```
This will simulate various attack patterns and legitimate traffic.

## 🔧 Configuration

### WAF Rules Configuration
Edit `waf_config` in `waf_proxy.py`:
```python
waf_config = {
    "SQL Inj": "strict",      # SQL Injection protection level
    "XSS": "strict",          # Cross-Site Scripting
    "CMD Inj": "strict",      # Command Injection
    "File Include": "strict", # File Inclusion attacks
    # ... other rules
}
```

### Anti-Bot Settings
- **Secret Key**: Change `WAF_SECRET` in production (use environment variables)
- **Token Expiry**: Default 1 hour, configurable in `generate_antibot_token()`
- **User-Agent Patterns**: Extend `BOT_USER_AGENTS` list for custom bot detection

### Database Configuration
- **Main DB**: `database/waf_logs.db` - Global logs and configuration
- **App DBs**: `database/apps/{app_name}.db` - Per-application statistics

## 📊 API Endpoints

### Statistics
- `GET /api/stats` - Global traffic statistics
- `GET /api/antibot/stats` - Anti-bot specific statistics

### Management
- `GET/POST/PUT/DELETE /api/apps` - Application management
- `GET/POST /api/config` - WAF configuration
- `GET/POST/PUT/DELETE /api/rules` - Custom rules

### Logs
- `GET /api/attacks` - Attack logs
- `GET /api/antibot/logs` - Anti-bot event logs
- `GET /api/allowdeny/logs` - Allow/deny decision logs

## 🧪 Testing

### Automated Testing
```bash
# Run traffic generator with attacks
python traffic_generator.py

# Test specific attacks
curl -X POST http://localhost:8000/api/test \
  -d "payload=<script>alert('xss')</script>"
```

### Manual Testing
1. Start mock backend on port 5000
2. Configure HIWAF to proxy to `http://localhost:5000`
3. Send test requests through HIWAF

## 🔍 Detection Engine

The detection engine uses signature-based pattern matching with:

- **Double URL Decoding**: Catches encoding bypass attempts
- **Context-Aware Rules**: Different patterns for URL vs body detection
- **Semantic Analysis (`sqlparse`)**: Accurately differentiates composite SQL instructions from normal text phrasing 
- **Anomaly Score System**: Sums weighted points structure triggers over a dynamic slider threshold to assess risk accurately
- **OWASP Inspired**: Based on OWASP Core Rule Set patterns
- **Extensible Design**: Easy to add new signatures

Supported attack types:
- SQL Injection (Union, Boolean, Time-based)
- Cross-Site Scripting (Script tags, Event handlers)
- Command Injection (OS commands)
- File Inclusion (LFI/RFI)
- Server-Side Template Injection
- CSRF, SSRF, Malicious HTTP

## 🤖 Anti-Bot System

### How It Works
1. **Detection**: Identifies potential bots via User-Agent patterns
2. **Challenge**: Presents JavaScript-based cryptographic challenge
3. **Verification**: Validates client-side execution and cookie integrity
4. **Access**: Grants time-limited access token

### Security Features
- **HMAC Signing**: Prevents token forgery
- **IP Binding**: Tokens tied to client IP address
- **Time-Limited**: Automatic expiry (configurable)
- **JavaScript Required**: Forces browser execution

## 📈 Dashboard Features

### Real-Time Monitoring
- Live traffic charts
- Geographic attack visualization
- **Live Console Feed**: Colored log terminal mirroring background streams in real-time
- **Threat Slider controls**: Calibrate triggers sensitivity limits (5 - 25 pts) per modules dynamically
- Browser/OS statistics
- Request status distribution

### Application Management
- Add/remove protected applications
- Configure per-app settings
- View application-specific statistics

### Attack Analysis
- Detailed attack logs
- Payload inspection
- Threat classification
- Response actions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow PEP 8 for Python code
- Use ESLint for React/JavaScript
- Add tests for new features
- Update documentation

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Security Notice

- **Production Use**: Change the default `WAF_SECRET` and use environment variables
- **Regular Updates**: Keep signatures updated against new threats
- **Monitoring**: Enable logging and monitor for false positives
- **Backup**: Regularly backup configuration and logs

## 🙏 Acknowledgments

- Inspired by OWASP Core Rule Set
- Built with Flask, React, and modern web technologies
- Icons and UI elements from Lucide React

## 📞 Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Check the documentation
- Review existing issues for similar problems

---

**HIWAF** - Protecting web applications with intelligence and integration.
