const express = require('express');
const { ExpressPeerServer } = require('peer');
const http = require('http');

const app = express();
const server = http.createServer(app);

const peerServer = ExpressPeerServer(server, {
  debug: true,
  allow_discovery: true,
});

app.use('/peerjs', peerServer);

server.listen(9000, () => {
  console.log('✅ PeerJS Server running on http://localhost:9000');
  console.log('📡 WebSocket endpoint: ws://localhost:9000/peerjs');
});

// Handle errors
peerServer.on('error', (error) => {
  console.error('❌ PeerJS Server Error:', error);
});

peerServer.on('connection', (client) => {
  console.log('✅ Peer connected:', client.id);
});

peerServer.on('disconnect', (client) => {
  console.log('❌ Peer disconnected:', client.id);
});