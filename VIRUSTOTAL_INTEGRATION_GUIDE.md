# VirusTotal Integration Guide

## 🛡️ Overview

The Mobile Device Forensics Application now includes comprehensive VirusTotal integration for advanced malware analysis. This integration provides cloud-based threat intelligence using VirusTotal's extensive database of security engines.

## 🔑 API Key Configuration

### Current API Key
```
e26277b7bf1f5da574518bf3f52f59645566287e6caa96d3e97c683d6b922dbe
```

### API Key Features
- **Free Tier**: 4 requests per minute
- **File Upload**: Up to 32MB per file
- **Hash Lookup**: Unlimited hash queries
- **URL Scanning**: Supported
- **Detailed Reports**: Full engine results

## 🚀 Features Implemented

### 1. File Analysis
- **Local Hash Calculation**: SHA-256, MD5 hashing
- **VirusTotal Lookup**: Check files against VT database
- **File Upload**: Upload unknown files for analysis
- **Real-time Results**: Live scanning with progress updates

### 2. Malware Detection
- **Multi-Engine Scanning**: 70+ antivirus engines
- **Threat Classification**: Clean, Suspicious, Malicious
- **Detection Ratios**: X/Y positive detections
- **Engine Details**: Version, update status, detection methods

### 3. Mobile-Specific Analysis
- **APK Analysis**: Android application scanning
- **Device App Extraction**: Pull APKs from connected devices
- **Package Analysis**: Installed app security assessment
- **Behavioral Analysis**: App permission and behavior review

## 📱 Mobile Forensics Integration

### Device App Analysis Workflow

1. **Connect Android Device**
   ```bash
   # Device must have USB debugging enabled
   adb devices
   ```

2. **List Installed Apps**
   ```
   GET /api/adb/device/{deviceId}/apps
   ```

3. **Extract APK for Analysis**
   ```
   POST /api/adb/device/{deviceId}/extract-apk
   Body: { "packageName": "com.example.app" }
   ```

4. **Analyze with VirusTotal**
   - Upload extracted APK to VirusTotal
   - Get comprehensive security analysis
   - Review detection results from multiple engines

### API Endpoints

#### File Analysis
- `POST /api/virustotal/scan-file` - Upload file for scanning
- `GET /api/virustotal/file-report/{hash}` - Get file analysis report
- `POST /api/virustotal/scan-url` - Scan URL for threats
- `GET /api/virustotal/url-report/{resource}` - Get URL analysis report

#### Device Integration
- `GET /api/adb/device/{id}/apps` - List installed applications
- `POST /api/adb/device/{id}/extract-apk` - Extract APK from device
- `POST /api/adb/device/{id}/analyze-app` - Analyze specific app

## 🔍 Analysis Capabilities

### File Types Supported
- **Android APK**: Android application packages
- **Executables**: .exe, .msi, .bat, .cmd, .ps1
- **Scripts**: .vbs, .scr, .js, .jar
- **Archives**: .zip, .rar, .7z, .tar
- **Documents**: .pdf, .doc, .xls, .ppt
- **Any File**: Up to 32MB size limit

### Detection Methods
- **Signature-based**: Known malware signatures
- **Heuristic Analysis**: Behavioral pattern detection
- **Machine Learning**: AI-powered threat detection
- **Sandboxing**: Dynamic analysis in isolated environment
- **Reputation Analysis**: File and URL reputation scoring

## 📊 Results Interpretation

### Threat Levels
- **🟢 Clean (0 detections)**: No threats detected
- **🟡 Suspicious (1-3 detections)**: Potential false positives
- **🔴 Malicious (4+ detections)**: Confirmed threats

### Engine Categories
- **Malicious**: Confirmed threat detection
- **Suspicious**: Potential threat or unwanted behavior
- **Harmless**: Safe file, no threats
- **Undetected**: No analysis result
- **Timeout**: Analysis timed out
- **Failure**: Engine analysis failed

### Detection Results
```json
{
  "threatLevel": "malicious",
  "summary": "High threat level - 15 engine(s) detected malware",
  "detectionRatio": "15/70",
  "engines": [
    {
      "name": "Kaspersky",
      "detected": true,
      "result": "Trojan.AndroidOS.Agent.a",
      "version": "21.0.1.45",
      "update": "20241022"
    }
  ]
}
```

## 🛠️ Usage Instructions

### 1. File Analysis via Web Interface

1. **Access Malware Analysis Tool**
   ```
   http://localhost:8000/app/analysis
   ```

2. **Select File for Analysis**
   - Click "Select a file"
   - Choose file from local system
   - Supported formats: Any file up to 32MB

3. **Run Analysis**
   - **Local Analysis**: Click "Analyze" for basic heuristics
   - **VirusTotal Scan**: Click "VirusTotal Scan" for cloud analysis

4. **Review Results**
   - View threat level and detection ratio
   - Examine individual engine results
   - Access full VirusTotal report

### 2. Device App Analysis

1. **Connect Android Device**
   - Enable USB debugging
   - Connect via USB cable
   - Accept debugging authorization

2. **Access Professional ADB Dashboard**
   ```
   http://localhost:8000/app/adb-pro
   ```

3. **Extract and Analyze Apps**
   - View installed applications
   - Extract APK files
   - Submit to VirusTotal for analysis

### 3. API Integration

```javascript
// File analysis example
const analyzeFile = async (file) => {
  // Calculate file hash
  const hash = await virusTotalService.calculateFileHash(file);
  
  // Check VirusTotal database
  const report = await virusTotalService.getFileReport(hash);
  
  if (report.response_code === 0) {
    // File not in database, upload for analysis
    const scanResult = await virusTotalService.scanFile(file);
    // Wait for analysis completion...
  }
  
  // Format results
  const formatted = virusTotalService.formatScanResults(report);
  return formatted;
};
```

## ⚡ Performance Optimization

### Rate Limiting
- **Free API**: 4 requests per minute
- **Automatic Throttling**: 15-second delays between requests
- **Queue Management**: Request queuing for bulk analysis
- **Retry Logic**: Automatic retry on rate limit errors

### Caching Strategy
- **Hash-based Caching**: Cache results by file hash
- **Local Storage**: Store recent analysis results
- **Expiration Policy**: 24-hour cache validity
- **Memory Management**: Efficient result storage

### Batch Processing
- **Multiple Files**: Queue multiple file analyses
- **Background Processing**: Non-blocking analysis
- **Progress Tracking**: Real-time analysis status
- **Error Handling**: Graceful failure recovery

## 🔒 Security Considerations

### Data Privacy
- **Local Processing**: Hash calculation performed locally
- **Secure Transmission**: HTTPS for all API calls
- **No File Storage**: Files not stored on servers
- **Audit Trail**: All analysis activities logged

### API Security
- **Key Protection**: API key stored securely
- **Request Validation**: Input sanitization
- **Error Handling**: Secure error messages
- **Rate Limiting**: Prevent API abuse

### Legal Compliance
- **Terms of Service**: Comply with VirusTotal ToS
- **Data Retention**: Follow data retention policies
- **Privacy Policy**: Respect user privacy
- **Forensic Standards**: Maintain evidence integrity

## 📈 Advanced Features

### Threat Intelligence
- **IOC Extraction**: Indicators of Compromise
- **Attribution Analysis**: Malware family identification
- **Campaign Tracking**: Threat actor attribution
- **Trend Analysis**: Emerging threat patterns

### Reporting
- **Detailed Reports**: Comprehensive analysis results
- **Executive Summaries**: High-level threat assessments
- **Technical Details**: Engine-specific findings
- **Export Options**: PDF, JSON, CSV formats

### Integration Options
- **SIEM Integration**: Security Information and Event Management
- **Threat Feeds**: Real-time threat intelligence
- **Automated Workflows**: Scripted analysis pipelines
- **Custom Dashboards**: Tailored security views

## 🔧 Troubleshooting

### Common Issues

1. **API Rate Limit Exceeded**
   - **Error**: "VirusTotal API rate limit exceeded"
   - **Solution**: Wait 15 seconds between requests
   - **Prevention**: Use built-in rate limiting

2. **File Too Large**
   - **Error**: "File too large for VirusTotal upload"
   - **Solution**: Files must be under 32MB
   - **Alternative**: Use hash lookup for large files

3. **API Key Invalid**
   - **Error**: "VirusTotal API error: 403 Forbidden"
   - **Solution**: Verify API key is correct
   - **Check**: Test with known file hash

4. **Network Connectivity**
   - **Error**: "Failed to connect to VirusTotal"
   - **Solution**: Check internet connection
   - **Firewall**: Ensure HTTPS access allowed

### Debug Information
- **API Endpoint**: https://www.virustotal.com/vtapi/v2
- **Request Headers**: User-Agent, Content-Type
- **Response Codes**: 200 (success), 204 (queued), 403 (forbidden)
- **Rate Limits**: 4 requests/minute (free tier)

## 🔮 Future Enhancements

### Planned Features
- **Real-time Monitoring**: Continuous threat monitoring
- **Behavioral Analysis**: Dynamic malware analysis
- **Custom Rules**: User-defined detection rules
- **Threat Hunting**: Proactive threat discovery
- **Integration APIs**: Third-party security tools

### Advanced Capabilities
- **Memory Analysis**: Runtime malware detection
- **Network Analysis**: Communication pattern analysis
- **Sandbox Integration**: Automated dynamic analysis
- **Machine Learning**: Custom threat models
- **Threat Intelligence**: Contextual threat information

The VirusTotal integration provides comprehensive malware analysis capabilities for mobile device forensics, combining local heuristics with cloud-based threat intelligence for accurate threat detection and analysis.