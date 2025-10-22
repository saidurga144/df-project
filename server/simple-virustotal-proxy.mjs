import http from 'http';
import https from 'https';
import { URL } from 'url';
import querystring from 'querystring';

const VIRUSTOTAL_API_KEY = 'e26277b7bf1f5da574518bf3f52f59645566287e6caa96d3e97c683d6b922dbe';
const VIRUSTOTAL_BASE_URL = 'https://www.virustotal.com/vtapi/v2';

// Rate limiting
let lastRequestTime = 0;
const RATE_LIMIT_DELAY = 15000; // 15 seconds for free tier

const rateLimitCheck = () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
    const waitTime = RATE_LIMIT_DELAY - timeSinceLastRequest;
    throw new Error(`Rate limit: Please wait ${Math.ceil(waitTime / 1000)} seconds before making another request`);
  }
  
  lastRequestTime = now;
};

// Helper function to make HTTPS requests
const makeHttpsRequest = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve(jsonData);
        } catch (error) {
          resolve(data);
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    if (options.body) {
      req.write(options.body);
    }
    
    req.end();
  });
};

// Helper function to parse multipart form data (simplified)
const parseMultipartData = (body, boundary) => {
  const parts = body.split(`--${boundary}`);
  const result = {};
  
  for (const part of parts) {
    if (part.includes('Content-Disposition')) {
      const nameMatch = part.match(/name="([^"]+)"/);
      if (nameMatch) {
        const name = nameMatch[1];
        const valueStart = part.indexOf('\r\n\r\n') + 4;
        const valueEnd = part.lastIndexOf('\r\n');
        if (valueStart > 3 && valueEnd > valueStart) {
          result[name] = part.substring(valueStart, valueEnd);
        }
      }
    }
  }
  
  return result;
};

const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  
  console.log(`${req.method} ${pathname}`);
  
  try {
    // Health check endpoint
    if (pathname === '/api/virustotal/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        status: 'ok',
        message: 'VirusTotal proxy server is running',
        rateLimit: {
          lastRequest: lastRequestTime,
          nextAllowedRequest: lastRequestTime + RATE_LIMIT_DELAY
        }
      }));
      return;
    }
    
    // File report endpoint
    if (pathname === '/api/virustotal/file/report' && req.method === 'GET') {
      rateLimitCheck();
      
      const resource = url.searchParams.get('resource');
      if (!resource) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Resource parameter required' }));
        return;
      }
      
      const vtUrl = `${VIRUSTOTAL_BASE_URL}/file/report?apikey=${VIRUSTOTAL_API_KEY}&resource=${encodeURIComponent(resource)}`;
      const data = await makeHttpsRequest(vtUrl);
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
      return;
    }
    
    // URL report endpoint
    if (pathname === '/api/virustotal/url/report' && req.method === 'GET') {
      rateLimitCheck();
      
      const resource = url.searchParams.get('resource');
      if (!resource) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Resource parameter required' }));
        return;
      }
      
      const vtUrl = `${VIRUSTOTAL_BASE_URL}/url/report?apikey=${VIRUSTOTAL_API_KEY}&resource=${encodeURIComponent(resource)}`;
      const data = await makeHttpsRequest(vtUrl);
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
      return;
    }
    
    // URL scan endpoint
    if (pathname === '/api/virustotal/url/scan' && req.method === 'POST') {
      rateLimitCheck();
      
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      
      req.on('end', async () => {
        try {
          const { url: targetUrl } = JSON.parse(body);
          if (!targetUrl) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'URL parameter required' }));
            return;
          }
          
          const postData = querystring.stringify({
            apikey: VIRUSTOTAL_API_KEY,
            url: targetUrl
          });
          
          const options = {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Content-Length': Buffer.byteLength(postData),
              'User-Agent': 'Mobile-Device-Forensics-Tool/1.0'
            },
            body: postData
          };
          
          const data = await makeHttpsRequest(`${VIRUSTOTAL_BASE_URL}/url/scan`, options);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(data));
        } catch (error) {
          console.error('URL scan error:', error);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }
    
    // File scan endpoint (simplified - doesn't handle actual file uploads)
    if (pathname === '/api/virustotal/file/scan' && req.method === 'POST') {
      res.writeHead(501, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        error: 'File upload not implemented in simple proxy. Use hash lookup instead.' 
      }));
      return;
    }
    
    // 404 for unknown endpoints
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint not found' }));
    
  } catch (error) {
    console.error('Server error:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.message }));
  }
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🛡️  Simple VirusTotal Proxy Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/virustotal/health`);
  console.log(`⚠️  Rate limit: ${RATE_LIMIT_DELAY / 1000} seconds between requests`);
  console.log(`📝 Note: File upload not supported in simple proxy - use hash lookup instead`);
});

export default server;