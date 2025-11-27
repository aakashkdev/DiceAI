import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Users, Dice5, Shield, Zap, Star, Clock, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const GameLobby = ({ onViewChange, socket }) => {
  const [roomCode, setRoomCode] = useState('')
  const [players, setPlayers] = useState([])
  const [gameSettings, setGameSettings] = useState({
    mode: 'classic',
    maxPlayers: 4,
    enablePowers: true
  })

  useEffect(() => {
    socket.emit('createRoom', gameSettings, (response) => {
      if (response.success) {
        setRoomCode(response.roomCode)
        setPlayers(response.players)
      } else {
        toast.error(response.message)
      }
    })

    socket.on('playerJoined', (updatedPlayers) => {
      setPlayers(updatedPlayers)
    })

    socket.on('playerLeft', (updatedPlayers) => {
      setPlayers(updatedPlayers)
    })

    socket.on('gameStarting', () => {
      onViewChange('game')
    })

    return () => {
      socket.off('playerJoined')
      socket.off('playerLeft')
      socket.off('gameStarting')
    }
  }, [socket, onViewChange, gameSettings])

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode)
    toast.success('Room code copied!')
  }

  const startGame = () => {
    if (players.length < 2) {
      toast.error('Need at least 2 players to start')
      return
    }
    socket.emit('startGame')
  }

  const gameModes = [
    { id: 'classic', name: 'Classic Mode', desc: 'Traditional dice rolling' },
    { id: 'risky', name: 'Risky Business', desc: 'High-risk special events' },
    { id: 'ultimate', name: 'Ultimate Challenge', desc: 'Powers & eliminations' }
  ]

  const powers = [
    { icon: Zap, name: 'Double Roll', desc: 'Roll twice in one turn' },
    { icon: Shield, name: 'Shield', desc: 'Protect your points' },
    { icon: Star, name: 'Lucky Star', desc: 'Guaranteed high roll' },
    { icon: Clock, name: 'Time Freeze', desc: 'Extra time to decide' }
  ]

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <button
            onClick={() => onViewChange('main-menu')}
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
            Game Lobby
          </h1>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Room Info */}
          <motion.div
            className="lg:col-span-1 space-y-6"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* Room Code */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Room Code</h3>
              <div className="flex items-center gap-3">
                <code className="flex-1 bg-gray-800 px-4 py-3 rounded-lg text-xl font-mono text-center">
                  {roomCode}
                </code>
                <button
                  onClick={copyRoomCode}
                  className="btn-primary p-3"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-3">
                Share this code with friends to join your game
              </p>
            </div>

            {/* Game Settings */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Game Settings</h3>
              
              {/* Game Mode */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Game Mode
                </label>
                <select
                  value={gameSettings.mode}
                  onChange={(e) => setGameSettings(prev => ({ ...prev, mode: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {gameModes.map(mode => (
                    <option key={mode.id} value={mode.id}>
                      {mode.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Max Players */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Max Players: {gameSettings.maxPlayers}
                </label>
                <input
                  type="range"
                  min="2"
                  max="6"
                  value={gameSettings.maxPlayers}
                  onChange={(e) => setGameSettings(prev => ({ ...prev, maxPlayers: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              {/* Powers Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Enable Powers</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gameSettings.enablePowers}
                    onChange={(e) => setGameSettings(prev => ({ ...prev, enablePowers: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                </label>
              </div>
            </div>

            {/* Available Powers */}
            {gameSettings.enablePowers && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4">Available Powers</h3>
                <div className="grid grid-cols-2 gap-3">
                  {powers.map((Power, index) => (
                    <div key={index} className="bg-gray-800/50 rounded-lg p-3 text-center">
                      <Power.icon className="w-6 h-6 text-primary-400 mx-auto mb-1" />
                      <div className="text-xs font-medium">{Power.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Middle Column - Players */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {/* Players List */}
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Players ({players.length}/6)
                </h3>
                <button
                  onClick={startGame}
                  disabled={players.length < 2}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Dice5 className="w-4 h-4" />
                  Start Game
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {players.map((player, index) => (
                  <motion.div
                    key={player.id}
                    className={`player-card ${index === 0 ? 'border-l-4 border-l-primary-400' : ''}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center font-semibold">
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold">{player.name}</div>
                        <div className="text-sm text-gray-400">
                          {index === 0 ? 'Host' : 'Player'}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Empty player slots */}
                {Array.from({ length: 6 - players.length }).map((_, index) => (
                  <div
                    key={`empty-${index}`}
                    className="player-card opacity-50 border-2 border-dashed border-gray-600"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-gray-500" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-500">Waiting...</div>
                        <div className="text-sm text-gray-500">Empty Slot</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Box */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Chat</h3>
              <div className="bg-gray-800/50 rounded-lg p-4 h-32 mb-4 overflow-y-auto">
                <div className="text-gray-400 text-center py-8">
                  Chat feature coming soon!
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled
                />
                <button className="btn-primary px-4" disabled>
                  Send
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default GameLobby