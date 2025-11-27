class GameRoom {
  constructor(roomCode, settings) {
    this.roomCode = roomCode;
    this.settings = settings;
    this.players = [];
    this.gameState = {
      status: 'waiting', // waiting, playing, finished
      currentPlayerIndex: 0,
      scores: {},
      dice: [1, 1],
      gameLog: [],
      turn: 0
    };
    this.maxScore = 100;
    this.createdAt = new Date();
  }

  addPlayer(player) {
    if (this.players.length >= this.settings.maxPlayers) {
      throw new Error('Room is full');
    }

    this.players.push(player);
    this.gameState.scores[player.id] = 0;
    
    if (this.players.length === 1) {
      this.gameLog(`${player.name} created the room`);
    } else {
      this.gameLog(`${player.name} joined the game`);
    }
  }

  removePlayer(playerId) {
    const playerIndex = this.players.findIndex(p => p.id === playerId);
    if (playerIndex !== -1) {
      const player = this.players[playerIndex];
      this.players.splice(playerIndex, 1);
      delete this.gameState.scores[playerId];
      this.gameLog(`${player.name} left the game`);
      
      // Adjust current player index if needed
      if (this.gameState.status === 'playing') {
        if (playerIndex <= this.gameState.currentPlayerIndex) {
          this.gameState.currentPlayerIndex = Math.max(0, this.gameState.currentPlayerIndex - 1);
        }
        if (this.gameState.currentPlayerIndex >= this.players.length) {
          this.gameState.currentPlayerIndex = 0;
        }
      }
    }
  }

  startGame() {
    if (this.players.length < 2) {
      throw new Error('Need at least 2 players to start');
    }

    this.gameState.status = 'playing';
    this.gameState.currentPlayerIndex = 0;
    this.gameState.turn = 1;
    this.gameLog('Game started!');
  }

  rollDice(playerId, power = null) {
    if (!this.isPlayerTurn(playerId)) {
      throw new Error('Not your turn');
    }

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2;

    this.gameState.dice = [dice1, dice2];
    
    // Apply power effects
    let scoreChange = total;
    let powerMessage = '';
    
    if (power === 'double') {
      scoreChange *= 2;
      powerMessage = 'used Double Roll!';
    } else if (power === 'lucky') {
      scoreChange = Math.max(scoreChange, 8); // Minimum 8 with lucky star
      powerMessage = 'used Lucky Star!';
    } else if (power === 'shield') {
      // Shield protects from negative effects (future implementation)
      powerMessage = 'used Shield!';
    } else if (power === 'freeze') {
      // Time freeze gives extra turn (future implementation)
      powerMessage = 'used Time Freeze!';
    }

    // Update score
    this.gameState.scores[playerId] += scoreChange;
    
    if (powerMessage) {
      this.gameLog(`${this.getCurrentPlayer().name} ${powerMessage}`);
    }
    this.gameLog(`${this.getCurrentPlayer().name} rolled ${dice1} + ${dice2} = ${total}`);

    // Move to next player
    this.nextTurn();

    return {
      dice: [dice1, dice2],
      total: scoreChange,
      powerUsed: power
    };
  }

  nextTurn() {
    this.gameState.currentPlayerIndex = (this.gameState.currentPlayerIndex + 1) % this.players.length;
    this.gameState.turn++;
  }

  getCurrentPlayer() {
    return this.players[this.gameState.currentPlayerIndex];
  }

  isPlayerTurn(playerId) {
    const currentPlayer = this.getCurrentPlayer();
    return currentPlayer && currentPlayer.id === playerId;
  }

  getGameState(socketId = null) {
    const currentPlayer = this.getCurrentPlayer();
    const myPlayer = socketId ? this.getPlayerBySocketId(socketId) : null;
    
    return {
      roomCode: this.roomCode,
      players: this.players.map(p => p.getInfo()),
      currentPlayer: currentPlayer ? currentPlayer.id : null,
      isMyTurn: myPlayer ? this.isPlayerTurn(myPlayer.id) : false,
      myPlayerId: myPlayer ? myPlayer.id : null,
      scores: this.gameState.scores,
      dice: this.gameState.dice,
      status: this.gameState.status,
      gameMode: this.settings.mode,
      enablePowers: this.settings.enablePowers,
      gameLog: this.gameState.gameLog.slice(-10), // Last 10 entries
      turn: this.gameState.turn
    };
  }

  getPlayerBySocketId(socketId) {
    return this.players.find(p => p.socketId === socketId);
  }

  getPlayers() {
    return this.players.map(p => p.getInfo());
  }

  isFull() {
    return this.players.length >= this.settings.maxPlayers;
  }

  isEmpty() {
    return this.players.length === 0;
  }

  canStartGame() {
    return this.players.length >= 2 && this.gameState.status === 'waiting';
  }

  hasAIPlayers() {
    return this.players.some(p => p.isAI);
  }

  isAITurn() {
    const currentPlayer = this.getCurrentPlayer();
    return currentPlayer && currentPlayer.isAI;
  }

  handleAITurn() {
    if (!this.isAITurn()) return null;

    const aiPlayer = this.getCurrentPlayer();
    const decision = aiPlayer.makeDecision(this.gameState);
    
    return this.rollDice(aiPlayer.id, decision.power);
  }

  isGameOver() {
    return Object.values(this.gameState.scores).some(score => score >= this.maxScore);
  }

  getWinner() {
    let maxScore = -1;
    let winner = null;

    for (const player of this.players) {
      const score = this.gameState.scores[player.id] || 0;
      if (score > maxScore) {
        maxScore = score;
        winner = player;
      }
    }

    return winner ? winner.getInfo() : null;
  }

  gameLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    this.gameState.gameLog.push(`[${timestamp}] ${message}`);
  }
}

export default GameRoom;