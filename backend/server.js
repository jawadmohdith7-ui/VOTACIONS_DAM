import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = Number(process.env.PORT) || 3000;
const VOTOS_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'votos.json');

// Carreguem els vots del fitxer (si existeix i és vàlid)
let votos = [0, 0, 0, 0];
if (fs.existsSync(VOTOS_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(VOTOS_FILE, 'utf8'));
    if (Array.isArray(data) && data.length === votos.length) {
      votos = data;
    } else {
      console.warn('votos.json no té el format esperat, comencem a zero');
    }
  } catch (err) {
    console.error('Error llegint votos.json:', err);
  }
} else {
  // Només el creem si no existia, així no sobreescrivim mai un fitxer existent
  fs.writeFileSync(VOTOS_FILE, JSON.stringify(votos));
}

const wss = new WebSocketServer({ port: PORT });
console.log(`Servidor WebSocket iniciat al port ${PORT}`);

wss.on('connection', ws => {
  console.log('Client connectat');

  // Enviem l'estat actual perquè la pantalla no comenci a zero
  ws.send(JSON.stringify(votos));

  ws.on('message', message => {
    try {
      const parsedMessage = JSON.parse(message);
      const voteIndex = parsedMessage.vote;

      if (Number.isInteger(voteIndex) && voteIndex >= 0 && voteIndex < votos.length) {
        votos[voteIndex]++;
        console.log(`Vot rebut per a l'opció ${voteIndex + 1}. Vots: ${votos}`);

        // Desem els vots al fitxer
        fs.writeFileSync(VOTOS_FILE, JSON.stringify(votos));

        // Enviem el resultat nou a TOTS els clients connectats
        const updateMessage = JSON.stringify(votos);
        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(updateMessage);
          }
        });
      }
    } catch (error) {
      console.error('Missatge no vàlid:', error);
    }
  });

  ws.on('close', () => console.log('Client desconnectat'));
  ws.on('error', error => console.error('Error WebSocket:', error));
});

