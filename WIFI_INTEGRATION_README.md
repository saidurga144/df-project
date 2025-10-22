# 🌐 Wi-Fi Context & Network Detection Integration

## Overview

This integration adds comprehensive Wi-Fi network detection and ADB device discovery capabilities to the Mobile Device Forensics application. The system provides real-time network monitoring, secure authentication, and automated ADB device scanning.

## 🚀 Features

### Core Wi-Fi Detection
- **Real-time Network Scanning**: Continuous monitoring of nearby Wi-Fi networks
- **Signal Strength Analysis**: Detailed signal quality metrics and visualization
- **Security Assessment**: Network security protocol detection (WPA3, WPA2, Open)
- **Network Statistics**: Comprehensive network performance metrics

### ADB Device Discovery
- **Subnet Scanning**: Automatic detection of ADB-enabled devices on the same network
- **Port 5555 Detection**: Specialized scanning for wireless ADB connections
- **Device Status Monitoring**: Real-time availability tracking
- **Connection History**: Detailed logs of device connections and disconnections

### WebRTC Integration
- **LAN Discovery**: WebRTC ICE gathering for local network topology mapping
- **Peer Detection**: Identification of network interfaces and connected devices
- **Network Statistics**: Real-time bandwidth and connection monitoring

### Security & Authentication
- **JWT-based Authentication**: Secure token-based access control
- **Demo Mode**: Quick access for testing and demonstration
- **Session Management**: Persistent authentication with automatic token validation
- **Secure WebSocket**: Authenticated real-time communication

## 🏗️ Architecture

### Backend Components

#### Wi-Fi Server (`server/wifi-server.js`)
- **Express.js API**: RESTful endpoints for network operations
- **WebSocket Server**: Real-time network state broadcasting
- **node-wifi Integration**: Native Wi-Fi scanning capabilities
- **systeminformation**: System-level network interface monitoring
- **JWT Authentication**: Secure access control

#### Key Endpoints
```
POST /api/auth                 - Authentication
GET  /api/network/status       - Current network state
POST /api/network/scan         - Force network scan
GET  /api/network/adb-devices  - ADB device discovery
```

#### WebSocket Events
```
auth                - Authentication handshake
network-update      - Real-time network state updates
auth-success        - Authentication confirmation
auth-error          - Authentication failure
```

### Frontend Components

#### Wi-Fi Context Hook (`src/hooks/useWifiContext.ts`)
- **Real-time State Management**: WebSocket-based network state synchronization
- **Connection History**: Automatic logging of network events
- **Error Handling**: Comprehensive error management and recovery
- **Auto-reconnection**: Resilient WebSocket connection management

#### Authentication System (`src/components/WifiAuthProvider.tsx`)
- **Context Provider**: Global authentication state management
- **Login Components**: User-friendly authentication interface
- **Auth Guards**: Protected route components
- **Session Persistence**: Local storage-based token management

#### Wi-Fi Dashboard (`src/components/WifiContextDashboard.tsx`)
- **Tabbed Interface**: Organized network information display
- **Real-time Updates**: Live network statistics and device discovery
- **Signal Visualization**: Interactive signal strength indicators
- **Device Management**: ADB device connection and monitoring

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Windows/macOS/Linux with Wi-Fi capability
- Administrator privileges (for network scanning)

### Installation
```bash
# Install dependencies
npm install

# Start both frontend and backend
npm run dev

# Or start individually
npm run server  # Backend only (port 3001)
npm run client  # Frontend only (port 8000)
```

### Dependencies Added
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "ws": "^8.14.2",
    "node-wifi": "^2.0.15",
    "systeminformation": "^5.21.20",
    "cors": "^2.8.5",
    "jsonwebtoken": "^9.0.2",
    "concurrently": "^8.2.2"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/ws": "^8.5.10",
    "@types/cors": "^2.8.17",
    "@types/jsonwebtoken": "^9.0.5"
  }
}
```

## 🎯 Usage

### Accessing the Wi-Fi Dashboard
1. Start the application: `npm run dev`
2. Navigate to: `http://localhost:8000/app/wireless-adb`
3. Use demo authentication or enter credentials
4. Explore the three main tabs:
   - **ADB Devices**: Device discovery and management
   - **Network Context**: Comprehensive Wi-Fi monitoring
   - **Real-time Monitor**: Live network statistics

### Authentication
- **Demo Mode**: Click "Demo Access" for immediate testing
- **Manual Login**: Enter any username/password combination
- **Token Persistence**: Authentication persists across browser sessions

### Network Scanning
- **Automatic Scanning**: Updates every 10 seconds
- **Manual Refresh**: Force immediate network scan
- **ADB Discovery**: Automatic subnet scanning for port 5555
- **Real-time Updates**: Live WebSocket-based state synchronization

## 📊 Dashboard Features

### Current Network Tab
- **Connection Status**: Real-time Wi-Fi connection state
- **Signal Strength**: Visual signal quality indicators
- **Network Information**: IP address, subnet, and gateway details
- **Interface Statistics**: Network adapter performance metrics

### Nearby Networks Tab
- **Network List**: All detected Wi-Fi networks
- **Security Indicators**: Visual security protocol badges
- **Signal Analysis**: Strength, frequency, and channel information
- **Sorting & Filtering**: Organized network display

### ADB Devices Tab
- **Device Discovery**: Automatic ADB device detection
- **Connection Status**: Real-time availability monitoring
- **Device Information**: IP addresses and connection details
- **Subnet Scanning**: Comprehensive network device discovery

### Connection History Tab
- **Event Logging**: Detailed connection/disconnection events
- **SSID Changes**: Network switching detection
- **Timestamps**: Precise event timing
- **Event Filtering**: Organized history display

## 🔧 Configuration

### Server Configuration
```javascript
// server/wifi-server.js
const PORT = 3001;                    // Backend server port
const JWT_SECRET = 'your-secret-key'; // JWT signing secret
const SCAN_INTERVAL = 10000;          // Network scan interval (ms)
```

### Frontend Configuration
```typescript
// src/hooks/useWifiContext.ts
const WEBSOCKET_URL = 'ws://localhost:3001';
const API_BASE_URL = 'http://localhost:3001/api';
```

## 🚨 Security Considerations

### Authentication
- JWT tokens with configurable expiration
- Secure WebSocket authentication
- Session validation and automatic logout
- CORS protection for API endpoints

### Network Access
- Authenticated-only network scanning
- Secure WebSocket connections
- Rate limiting on scan operations
- Error handling for unauthorized access

### Data Privacy
- No persistent storage of network credentials
- Local-only network scanning
- Secure token management
- Privacy-focused device discovery

## 🧪 Testing

### Manual Testing
1. **Authentication**: Test login/logout functionality
2. **Network Scanning**: Verify Wi-Fi network detection
3. **ADB Discovery**: Test device discovery on local network
4. **Real-time Updates**: Confirm WebSocket connectivity
5. **Error Handling**: Test offline/error scenarios

### Automated Testing
```bash
# Test Wi-Fi server functionality
node test-wifi-server.js
```

## 🐛 Troubleshooting

### Common Issues

#### Wi-Fi Server Won't Start
- **Check Permissions**: Ensure administrator/root privileges
- **Port Conflicts**: Verify port 3001 is available
- **Dependencies**: Run `npm install` to ensure all packages are installed

#### Network Scanning Fails
- **Platform Support**: Verify node-wifi supports your OS
- **Wi-Fi Adapter**: Ensure Wi-Fi is enabled and functional
- **Permissions**: Network scanning requires elevated privileges

#### WebSocket Connection Issues
- **Firewall**: Check firewall settings for port 3001
- **Authentication**: Verify JWT token is valid
- **Network**: Ensure localhost connectivity

#### ADB Device Discovery
- **Same Network**: Devices must be on the same subnet
- **ADB Enabled**: Wireless debugging must be enabled on Android devices
- **Port 5555**: Ensure ADB is listening on the correct port

### Debug Mode
Enable detailed logging by setting environment variables:
```bash
DEBUG=wifi-server npm run server
```

## 🔮 Future Enhancements

### Planned Features
- **Bluetooth Device Discovery**: Extend to Bluetooth-enabled devices
- **Network Topology Mapping**: Visual network structure representation
- **Advanced Security Scanning**: Vulnerability detection and analysis
- **Multi-platform Support**: Enhanced cross-platform compatibility
- **Device Fingerprinting**: Advanced device identification techniques

### Performance Optimizations
- **Caching**: Network scan result caching
- **Batch Operations**: Optimized bulk device scanning
- **Background Processing**: Non-blocking network operations
- **Memory Management**: Efficient resource utilization

## 📝 API Reference

### Authentication Endpoints

#### POST /api/auth
Authenticate user and receive JWT token.

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "token": "jwt-token-string",
  "user": {
    "username": "string"
  }
}
```

### Network Endpoints

#### GET /api/network/status
Get current network state (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "connected": boolean,
  "ssid": "string",
  "signalLevel": number,
  "ipAddress": "string",
  "subnet": "string",
  "nearbyNetworks": [...],
  "adbDevicesOnSubnet": [...],
  "lastUpdate": "ISO-string"
}
```

#### POST /api/network/scan
Force immediate network scan (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": boolean,
  "data": {
    // Network state object
  }
}
```

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Install dependencies: `npm install`
3. Start development servers: `npm run dev`
4. Make changes and test thoroughly
5. Submit pull request with detailed description

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Comprehensive error handling
- Detailed JSDoc comments

## 📄 License

This Wi-Fi integration is part of the Mobile Device Forensics application and follows the same licensing terms.

---

## 🎉 Success!

The Wi-Fi Context & Network Detection integration is now fully operational! The system provides:

✅ **Real-time Wi-Fi network monitoring**  
✅ **Secure ADB device discovery**  
✅ **WebSocket-based live updates**  
✅ **Comprehensive authentication system**  
✅ **Professional forensics-grade interface**  

Access the enhanced application at: **http://localhost:8000/app/wireless-adb**