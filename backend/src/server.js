import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dicemasterpro';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Simple in-memory game classes (No external imports needed)
class Player {
  constructor(id, name, socketId) {
    this.id = id;
    this.name = name;
    this.socketId = socketId;
    this.isAI = false;
    this.stats = {
      gamesPlayed: 0,
      gamesWon: 0,
      totalScore: 0,
      averageScore: 0
    };
    this.createdAt = new Date();
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      isAI: this.isAI,
      stats: this.stats
    };
  }
}

class AIPlayer extends Player {
  constructor(id, name, difficulty = 'medium') {
    super(id, name);
    this.isAI = true;
    this.difficulty = difficulty;
  }

  makeDecision() {
    // Simple AI decision making
    const powers = ['double', 'shield', 'lucky', 'freeze'];
    const shouldUsePower = Math.random() < 0.3; // 30% chance to use power
    
    if (shouldUsePower) {
      const randomPower = powers[Math.floor(Math.random() * powers.length)];
      return { power: randomPower };
    }
    
    return { power: null };
  }
}

class GameRoom {
  constructor(roomCode, settings) {
    this.roomCode = roomCode;
    this.settings = settings;
    this.players = [];
    this.gameState = {
      status: 'waiting',
      currentPlayerIndex: 0,
      scores: {},
      dice: [1, 1],
      gameLog: [],
      turn: 0,
      winner: null
    };
    this.maxScore = 30; // Reduced for faster single player games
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
    if (this.players.length < 1) {
      throw new Error('Need at least 1 player to start');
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
    
    let scoreChange = total;
    let powerMessage = '';
    
    if (power === 'double') {
      scoreChange *= 2;
      powerMessage = 'used Double Roll!';
    } else if (power === 'lucky') {
      scoreChange = Math.max(scoreChange, 8);
      powerMessage = 'used Lucky Star!';
    }

    this.gameState.scores[playerId] += scoreChange;
    
    if (powerMessage) {
      this.gameLog(`${this.getCurrentPlayer().name} ${powerMessage}`);
    }
    this.gameLog(`${this.getCurrentPlayer().name} rolled ${dice1} + ${dice2} = ${total}`);

    // Check for winner
    if (this.gameState.scores[playerId] >= this.maxScore) {
      this.gameState.status = 'finished';
      this.gameState.winner = this.getCurrentPlayer();
      this.gameLog(`🎉 ${this.getCurrentPlayer().name} wins the game!`);
    } else {
      this.nextTurn();
    }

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
      gameLog: this.gameState.gameLog.slice(-10),
      turn: this.gameState.turn,
      winner: this.gameState.winner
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
    return this.players.length >= 1 && this.gameState.status === 'waiting';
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
    return this.gameState.status === 'finished';
  }

  getWinner() {
    return this.gameState.winner;
  }

  gameLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    this.gameState.gameLog.push(`[${timestamp}] ${message}`);
  }
}

// In-memory storage
const gameRooms = new Map();
const players = new Map();

// Utility functions
const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const generatePlayerId = () => {
  return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  // Create a new room
  socket.on('createRoom', (settings, callback) => {
    try {
      const roomCode = generateRoomCode();
      const gameRoom = new GameRoom(roomCode, settings);
      
      gameRooms.set(roomCode, gameRoom);
      
      console.log(`🎮 Room created: ${roomCode}`);
      
      callback({
        success: true,
        roomCode,
        players: gameRoom.getPlayers()
      });
    } catch (error) {
      console.error('❌ Room creation error:', error);
      callback({
        success: false,
        message: error.message
      });
    }
  });

  // Join single player game - SIMPLIFIED VERSION
  socket.on('joinSinglePlayer', ({ playerName, difficulty = 'medium', mode = 'classic' }, callback) => {
    try {
      const roomCode = `AI_${generateRoomCode()}`;
      const gameRoom = new GameRoom(roomCode, {
        mode: mode,
        maxPlayers: 2,
        enablePowers: true
      });

      // Create human player
      const humanPlayer = new Player(generatePlayerId(), playerName, socket.id);
      gameRoom.addPlayer(humanPlayer);

      // Create AI player
      const aiPlayer = new AIPlayer(generatePlayerId(), `${difficulty} AI`, difficulty);
      gameRoom.addPlayer(aiPlayer);

      // Start game immediately for single player
      gameRoom.startGame();

      gameRooms.set(roomCode, gameRoom);
      players.set(socket.id, { player: humanPlayer, roomCode });

      socket.join(roomCode);

      console.log(`🤖 Single player game started: ${roomCode} - ${playerName} vs ${difficulty} AI`);

      callback({
        success: true,
        roomCode,
        gameState: gameRoom.getGameState(socket.id)
      });
    } catch (error) {
      console.error('❌ Single player error:', error);
      callback({
        success: false,
        message: error.message
      });
    }
  });

  // Join an existing room
  socket.on('joinRoom', ({ roomCode, playerName }, callback) => {
    try {
      const gameRoom = gameRooms.get(roomCode);
      if (!gameRoom) {
        return callback({
          success: false,
          message: 'Room not found'
        });
      }

      if (gameRoom.isFull()) {
        return callback({
          success: false,
          message: 'Room is full'
        });
      }

      const player = new Player(generatePlayerId(), playerName, socket.id);
      gameRoom.addPlayer(player);
      players.set(socket.id, { player, roomCode });

      socket.join(roomCode);

      console.log(`👤 Player ${playerName} joined room: ${roomCode}`);

      // Notify all players in the room
      io.to(roomCode).emit('playerJoined', gameRoom.getPlayers());
      io.to(roomCode).emit('gameStateUpdate', gameRoom.getGameState());

      callback({
        success: true,
        player: player.getInfo(),
        gameState: gameRoom.getGameState()
      });
    } catch (error) {
      console.error('❌ Join room error:', error);
      callback({
        success: false,
        message: error.message
      });
    }
  });

  // Start the game
  socket.on('startGame', () => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const { roomCode } = playerData;
    const gameRoom = gameRooms.get(roomCode);

    if (gameRoom && gameRoom.canStartGame()) {
      gameRoom.startGame();
      console.log(`🚀 Game started in room: ${roomCode}`);
      io.to(roomCode).emit('gameStarting');
      io.to(roomCode).emit('gameStateUpdate', gameRoom.getGameState());
    }
  });

  // Roll dice
  socket.on('rollDice', ({ power }, callback) => {
    try {
      const playerData = players.get(socket.id);
      if (!playerData) {
        return callback({ success: false, message: 'Player not found' });
      }

      const { player, roomCode } = playerData;
      const gameRoom = gameRooms.get(roomCode);

      if (!gameRoom) {
        return callback({ success: false, message: 'Game room not found' });
      }

      if (!gameRoom.isPlayerTurn(player.id)) {
        return callback({ success: false, message: 'Not your turn' });
      }

      const result = gameRoom.rollDice(player.id, power);
      
      console.log(`🎲 ${player.name} rolled ${result.dice[0]} + ${result.dice[1]} = ${result.total}`);

      // Broadcast to all players in the room
      io.to(roomCode).emit('diceRolled', {
        dice: result.dice,
        player: player.name,
        total: result.total
      });

      const updatedGameState = gameRoom.getGameState();
      io.to(roomCode).emit('gameStateUpdate', updatedGameState);

      // Handle AI turn if it's a single player game
      if (gameRoom.hasAIPlayers() && gameRoom.isAITurn() && !gameRoom.isGameOver()) {
        setTimeout(() => {
          try {
            const aiAction = gameRoom.handleAITurn();
            if (aiAction) {
              io.to(roomCode).emit('diceRolled', {
                dice: aiAction.dice,
                player: aiAction.player.name,
                total: aiAction.total
              });
              io.to(roomCode).emit('gameStateUpdate', gameRoom.getGameState());
            }
          } catch (error) {
            console.error('AI turn error:', error);
          }
        }, 1500); // Reduced delay for faster gameplay
      }

      // Check for game over
      if (gameRoom.isGameOver()) {
        const winner = gameRoom.getWinner();
        console.log(`🏆 Game over! Winner: ${winner.name}`);
        setTimeout(() => {
          io.to(roomCode).emit('gameOver', winner);
        }, 1000);
      }

      callback({ success: true, result });
    } catch (error) {
      console.error('❌ Dice roll error:', error);
      callback({ success: false, message: error.message });
    }
  });

  // Quick play - simple single player
  socket.on('quickPlay', ({ playerName }, callback) => {
    try {
      const roomCode = `QUICK_${generateRoomCode()}`;
      const gameRoom = new GameRoom(roomCode, {
        mode: 'classic',
        maxPlayers: 2,
        enablePowers: true
      });

      // Create human player
      const humanPlayer = new Player(generatePlayerId(), playerName, socket.id);
      gameRoom.addPlayer(humanPlayer);

      // Create AI player
      const aiPlayer = new AIPlayer(generatePlayerId(), 'AI Opponent', 'medium');
      gameRoom.addPlayer(aiPlayer);

      // Start game immediately
      gameRoom.startGame();

      gameRooms.set(roomCode, gameRoom);
      players.set(socket.id, { player: humanPlayer, roomCode });

      socket.join(roomCode);

      console.log(`⚡ Quick play started: ${roomCode}`);

      callback({
        success: true,
        roomCode,
        gameState: gameRoom.getGameState(socket.id)
      });
    } catch (error) {
      console.error('❌ Quick play error:', error);
      callback({
        success: false,
        message: error.message
      });
    }
  });

  // Leave game
  socket.on('leaveGame', () => {
    const playerData = players.get(socket.id);
    if (!playerData) return;

    const { player, roomCode } = playerData;
    const gameRoom = gameRooms.get(roomCode);

    if (gameRoom) {
      gameRoom.removePlayer(player.id);
      players.delete(socket.id);

      socket.leave(roomCode);

      console.log(`👋 Player ${player.name} left room: ${roomCode}`);

      if (gameRoom.isEmpty()) {
        gameRooms.delete(roomCode);
        console.log(`🗑️ Room deleted: ${roomCode}`);
      } else {
        io.to(roomCode).emit('playerLeft', gameRoom.getPlayers());
        io.to(roomCode).emit('gameStateUpdate', gameRoom.getGameState());
      }
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
    
    const playerData = players.get(socket.id);
    if (playerData) {
      const { player, roomCode } = playerData;
      const gameRoom = gameRooms.get(roomCode);

      if (gameRoom) {
        gameRoom.removePlayer(player.id);
        players.delete(socket.id);

        if (gameRoom.isEmpty()) {
          gameRooms.delete(roomCode);
          console.log(`🗑️ Room deleted: ${roomCode}`);
        } else {
          io.to(roomCode).emit('playerLeft', gameRoom.getPlayers());
          io.to(roomCode).emit('gameStateUpdate', gameRoom.getGameState());
        }
      }
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    activeRooms: gameRooms.size,
    activePlayers: players.size
  });
});

// Game rooms endpoint
app.get('/api/rooms', (req, res) => {
  const rooms = Array.from(gameRooms.entries()).map(([code, room]) => ({
    code,
    players: room.players.length,
    maxPlayers: room.settings.maxPlayers,
    mode: room.settings.mode,
    status: room.gameState.status
  }));
  res.json(rooms);
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🎲 DiceMaster Pro server running on port ${PORT}`);
  console.log(`🚀 Server ready at http://localhost:${PORT}`);
  console.log(`📊 MongoDB: ${MONGODB_URI}`);
  console.log(`🎮 Single Player Mode: READY`);
  console.log(`👥 Multiplayer Mode: READY`);
  console.log(`⚡ Quick Play: READY`);
});