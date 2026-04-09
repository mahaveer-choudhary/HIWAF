# HIWAF Dashboard

[![React](https://img.shields.io/badge/React-19.2.3-blue.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)

The HIWAF Dashboard is the React-based web interface component of the HIWAF (High Integrated Web Application Firewall) system. This dashboard provides real-time monitoring and configuration capabilities for the WAF backend.

## 🚀 Features

- **Real-Time Monitoring**: Live traffic charts and geographic attack visualization
- **Application Management**: Configure and monitor protected web applications
- **Attack Analysis**: Detailed logs and payload inspection for security events
- **Anti-Bot Analytics**: Bot detection statistics and challenge monitoring
- **Responsive UI**: Modern dark theme optimized for monitoring environments

## 🛠️ Quick Start

### Prerequisites
- Node.js 16+
- HIWAF backend running on port 8000

### Installation
```bash
cd dashboard
npm install
npm start
```

The dashboard will be available at `http://localhost:3000`

## 🔧 Configuration

### Backend Connection
Configure the API endpoint in `src/config.js`:

```javascript
const API_BASE =
  process.env.REACT_APP_API || "http://localhost:8000";
```

Override with environment variable:
```bash
REACT_APP_API=http://your-waf-server:8000 npm start
```

## 📊 Scripts

```bash
npm start      # Development server
npm run build  # Production build
npm test       # Run tests
```

## 🏗️ Project Structure

```
dashboard/
├── src/
│   ├── components/     # UI components (Sidebar, Widgets)
│   ├── pages/         # Dashboard pages (Dashboard, Attacks, etc.)
│   ├── App.js         # Main app component
│   ├── config.js      # API configuration
│   └── index.js       # Entry point
├── public/            # Static assets
└── package.json
```

## 🔗 Dependencies

- React 19.2.3
- React Router DOM
- Axios (API calls)
- Recharts (charts)
- React Globe.GL (3D globe)
- Lucide React (icons)

## 📝 Notes

This is a component of the larger HIWAF project. For complete setup instructions, API documentation, and project overview, see the main [HIWAF README](../README.md).

---

**Part of HIWAF** - Web Application Firewall with Integrated Dashboard

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
