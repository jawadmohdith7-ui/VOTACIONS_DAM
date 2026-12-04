
import { useAppStore } from '@/stores/app';

class WebSocketService {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.store = useAppStore();
    this.manualClose = false; // Flag to indicate if the close was manual
    this.reconnectTimer = null; // Timer for reconnection attempts
    this.pendingVotes = []; // Votes sent before the socket was open
  }

  connect() {
    this.manualClose = false; // Reset the manual close flag
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('WebSocket connection established');
      while (this.pendingVotes.length > 0) {
        this.socket.send(JSON.stringify({ vote: this.pendingVotes.shift() }));
      }
    };

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // Assuming the server sends the array of votes directly
      this.store.setVotos(data);
    };

    this.socket.onclose = () => {
      console.log('WebSocket connection closed');
      if (!this.manualClose) {
        this.reconnectTimer = setTimeout(() => this.connect(), 5000);
      }
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  sendVote(optionIndex) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      // The message format will depend on the backend implementation
      this.socket.send(JSON.stringify({ vote: optionIndex }));
    } else {
      console.warn('WebSocket not open yet, vote queued.');
      this.pendingVotes.push(optionIndex);
    }
  }

  disconnect() {
    this.manualClose = true; // Set the manual close flag
    clearTimeout(this.reconnectTimer); // Clear any pending reconnection attempts
    if (this.socket) {
      this.socket.close();
    }
  }
}

export default WebSocketService;
