import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { io } from 'socket.io-client';
import GameLobby from './components/GameLobby';
import GameRoom from './components/GameRoom';
import MainMenu from './components/MainMenu';
import SinglePlayer from './components/SinglePlayer';
import Leaderboard from './components/Leaderboard';
import Settings from './components/Settings';
import QuickJoin from './components/QuickJoin';
import { GameProvider } from './context/GameContext';
import './App.css';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const socket = io(SOCKET_URL);

function App() {
  const [currentView, setCurrentView] = useState('main-menu');
  const [gameState, setGameState] = useState(null);
  const [player, setPlayer] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  useEffect(() => {
    socket.on('connect', () => {
      console.log('✅ Connected to server');
      setConnectionStatus('connected');
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      setConnectionStatus('disconnected');
    });

    socket.on('connect_error', () => {
      setConnectionStatus('error');
    });

    socket.on('gameStateUpdate', (state) => {
      setGameState(state);
    });

    socket.on('playerJoined', (playerData) => {
      setPlayer(playerData);
    });

    socket.on('gameStarting', () => {
      setCurrentView('game');
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('gameStateUpdate');
      socket.off('playerJoined');
      socket.off('gameStarting');
    };
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'main-menu':
        return <MainMenu onViewChange={setCurrentView} socket={socket} />;
      case 'single-player':
        return <SinglePlayer onViewChange={setCurrentView} socket={socket} />;
      case 'lobby':
        return <GameLobby onViewChange={setCurrentView} socket={socket} />;
      case 'quick-join':
        return <QuickJoin onViewChange={setCurrentView} socket={socket} />;
      case 'game':
        return <GameRoom onViewChange={setCurrentView} socket={socket} />;
      case 'leaderboard':
        return <Leaderboard onViewChange={setCurrentView} />;
      case 'settings':
        return <Settings onViewChange={setCurrentView} />;
      default:
        return <MainMenu onViewChange={setCurrentView} socket={socket} />;
    }
  };

  return (
    <GameProvider value={{ gameState, player, setPlayer, connectionStatus }}>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
        {/* Connection Status Indicator */}
        <div className={`fixed top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold z-50 ${
          connectionStatus === 'connected' ? 'bg-green-500 text-white' : 
          connectionStatus === 'connecting' ? 'bg-yellow-500 text-black' : 
          connectionStatus === 'error' ? 'bg-red-500 text-white' :
          'bg-gray-500 text-white'
        }`}>
          {connectionStatus === 'connected' ? '🟢 Connected' : 
           connectionStatus === 'connecting' ? '🟡 Connecting...' : 
           connectionStatus === 'error' ? '🔴 Connection Failed' :
           '⚫ Disconnected'}
        </div>

        {renderView()}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1f2937',
              color: 'white',
              border: '1px solid #374151'
            },
          }}
        />
      </div>
    </GameProvider>
  );
}

export default App;