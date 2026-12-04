import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = Number(process.env.PORT) || 3000;
const BACKEND_DIR = path.dirname(fileURLToPath(import.meta.url));
const VOTOS_FILE = path.join(BACKEND_DIR, 'votos.json');

// Initialize votes
let votos = [0, 0, 0, 0];
if (fs.existsSync(VOTOS_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(VOTOS_FILE, 'utf8'));
    if (Array.isArray(data) && data.length === votos.length && data.every(vote => Number.isInteger(vote) && vote >= 0)) {
      votos = data;
    } else {
      console.warn('votos.json contiene datos inválidos; se restablece a cero');
    }
  } catch (err) {
    console.error('Error reading votos.json:', err);
  }
}

function saveVotes() {
  fs.writeFileSync(VOTOS_FILE, JSON.stringify(votos));
}

saveVotes();

const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server started on port ${PORT}`);

wss.on('connection', ws => {
  console.log('Client connected');

  // Send the initial voting data
  ws.send(JSON.stringify(votos));

  ws.on('message', message => {
    try {
      const parsedMessage = JSON.parse(String(message));
      const voteIndex = parsedMessage.vote;

      if (Number.isInteger(voteIndex) && voteIndex >= 0 && voteIndex < votos.length) {
        votos[voteIndex]++;
        console.log(`Vote received for option ${voteIndex + 1}. New votes: ${votos}`);

        saveVotes();

        const updateMessage = JSON.stringify(votos);
        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(updateMessage);
          }
        });
      }
    } catch (error) {
      console.error('Failed to parse message or process vote:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });

  ws.on('error', error => {
    console.error('WebSocket error:', error);
  });
});

