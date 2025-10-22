import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import FormData from 'form-data';
import multer from 'multer';

const app = express();
const upload = multer();

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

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

// File scan endpoint
app.post('/api/virustotal/file/scan', upload.single('file'), async (req, res) => {
  try {
    rateLimitCheck();
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const formData = new FormData();
    formData.append('apikey', VIRUSTOTAL_API_KEY);
    formData.append('file', req.file.buffer, req.file.originalname);

    const response = await fetch(`${VIRUSTOTAL_BASE_URL}/file/scan`, {
      method: 'POST',
      body: formData,
      headers: {
        'User-Agent': 'Mobile-Device-Forensics-Tool/1.0'
      }
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('File scan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// File report endpoint
app.get('/api/virustotal/file/report', async (req, res) => {
  try {
    rateLimitCheck();
    
    const { resource } = req.query;
    if (!resource) {
      return res.status(400).json({ error: 'Resource parameter required' });
    }

    const url = new URL(`${VIRUSTOTAL_BASE_URL}/file/report`);
    url.searchParams.append('apikey', VIRUSTOTAL_API_KEY);
    url.searchParams.append('resource', resource);

    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'Mobile-Device-Forensics-Tool/1.0'
      }
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('File report error:', error);
    res.status(500).json({ error: error.message });
  }
});

// URL scan endpoint
app.post('/api/virustotal/url/scan', async (req, res) => {
  try {
    rateLimitCheck();
    
    const { url: targetUrl } = req.body;
    if (!targetUrl) {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    const formData = new FormData();
    formData.append('apikey', VIRUSTOTAL_API_KEY);
    formData.append('url', targetUrl);

    const response = await fetch(`${VIRUSTOTAL_BASE_URL}/url/scan`, {
      method: 'POST',
      body: formData,
      headers: {
        'User-Agent': 'Mobile-Device-Forensics-Tool/1.0'
      }
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('URL scan error:', error);
    res.status(500).json({ error: error.message });
  }
});

// URL report endpoint
app.get('/api/virustotal/url/report', async (req, res) => {
  try {
    rateLimitCheck();
    
    const { resource } = req.query;
    if (!resource) {
      return res.status(400).json({ error: 'Resource parameter required' });
    }

    const url = new URL(`${VIRUSTOTAL_BASE_URL}/url/report`);
    url.searchParams.append('apikey', VIRUSTOTAL_API_KEY);
    url.searchParams.append('resource', resource);

    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'Mobile-Device-Forensics-Tool/1.0'
      }
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('URL report error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/api/virustotal/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'VirusTotal proxy server is running',
    rateLimit: {
      lastRequest: lastRequestTime,
      nextAllowedRequest: lastRequestTime + RATE_LIMIT_DELAY
    }
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🛡️  VirusTotal Proxy Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/virustotal/health`);
  console.log(`⚠️  Rate limit: ${RATE_LIMIT_DELAY / 1000} seconds between requests`);
});

export default app;