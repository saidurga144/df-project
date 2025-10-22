import express from "express";
import http from "http";
import { Server } from "socket.io";
import wifi from "node-wifi";

wifi.init({ iface: null }); // auto-detect interface

const app = express();
const server = http.createServer(app);
const io = new Server(server, { 
  cors: { 
    origin: "*" 
  } 
});

async function scanWifi() {
  try {
    const networks = await wifi.scan();
    // networks: [{ ssid, bssid, mac, channel, frequency, signal_level, quality, security }, ...]
    return networks;
  } catch (err) {
    console.error("wifi scan error:", err);
    return [];
  }
}

// REST endpoint (one-time)
app.get("/api/wifi/scan", async (req, res) => {
  const results = await scanWifi();
  res.json({ success: true, results });
});

// WebSocket: emit every 10s
setInterval(async () => {
  const results = await scanWifi();
  io.emit("wifiScan", { 
    timestamp: new Date().toISOString(), 
    results 
  });
}, 10_000);

io.on("connection", (socket) => {
  console.log("client connected:", socket.id);
  
  // send immediate scan on connect
  scanWifi().then(results => 
    socket.emit("wifiScan", { 
      timestamp: new Date().toISOString(), 
      results 
    })
  );
});

const PORT = process.env.PORT || 4100;
server.listen(PORT, () => console.log(`Wi-Fi server running on ${PORT}`));