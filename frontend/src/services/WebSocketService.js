import { useAppStore } from '@/stores/app';

class WebSocketService {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.store = useAppStore();
    this.manualClose = false;   // true si ens desconnectem nosaltres (no cal reconnectar)
    this.reconnectTimer = null;
  }

  connect() {
    this.manualClose = false;
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('WebSocket connectat');
    };

    // El servidor ens envia l'array de vots i el guardem al store
    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.store.setVotos(data);
    };

    this.socket.onclose = () => {
      console.log('WebSocket tancat');
      if (!this.manualClose) {
        this.reconnectTimer = setTimeout(() => this.connect(), 5000);
      }
    };

    this.socket.onerror = (error) => {
      console.error('Error WebSocket:', error);
    };
  }

  // Retorna true si el vot s'ha enviat, false si no hi ha connexió
  sendVote(optionIndex) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ vote: optionIndex }));
      return true;
    }
    console.warn('WebSocket no connectat, vot no enviat');
    return false;
  }

  disconnect() {
    this.manualClose = true;
    clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
    }
  }
}

export default WebSocketService;
