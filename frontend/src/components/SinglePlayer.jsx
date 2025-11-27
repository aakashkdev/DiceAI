import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dice5, Cpu, ArrowLeft, Star, Shield, Zap, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const SinglePlayer = ({ onViewChange, socket }) => {
  const [playerName, setPlayerName] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [selectedMode, setSelectedMode] = useState('classic');
  const [isStarting, setIsStarting] = useState(false);

  const difficulties = [
    { id: 'easy', name: 'Easy', desc: 'Perfect for beginners', color: 'from-green-500 to-emerald-500' },
    { id: 'medium', name: 'Medium', desc: 'Balanced challenge', color: 'from-yellow-500 to-orange-500' },
    { id: 'hard', name: 'Hard', desc: 'For experienced players', color: 'from-red-500 to-pink-500' }
  ];

  const gameModes = [
    { id: 'classic', name: 'Classic', desc: 'Traditional dice rolling' },
    { id: 'risky', name: 'Risky Business', desc: 'High-risk special events' },
    { id: 'ultimate', name: 'Ultimate Challenge', desc: 'Powers & eliminations' }
  ];

  const powers = [
    { icon: Zap, name: 'Double Roll', desc: 'Roll twice in one turn' },
    { icon: Shield, name: 'Shield', desc: 'Protect your points' },
    { icon: Star, name: 'Lucky Star', desc: 'Guaranteed high roll' },
    { icon: Clock, name: 'Time Freeze', desc: 'Extra time to decide' }
  ];

  const startSinglePlayer = () => {
  if (!playerName.trim()) {
    toast.error('Please enter your name');
    return;
  }

  setIsStarting(true);
  socket.emit('joinSinglePlayer', { 
    playerName,
    difficulty: selectedDifficulty,
    mode: selectedMode
  }, (response) => {
    setIsStarting(false);
    if (response.success) {
      toast.success(`Starting ${selectedMode} game vs ${selectedDifficulty} AI!`);
      onViewChange('game');
    } else {
      toast.error(response.message || 'Failed to start game');
    }
  });
};

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center gap-4 mb-8"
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
          <div className="text-center flex-1">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              Single Player
            </h1>
            <p className="text-gray-400">Challenge AI opponents</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Settings */}
          <motion.div
            className="space-y-6"
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* Player Name */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Dice5 className="w-5 h-5 text-primary-400" />
                Player Settings
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    maxLength={20}
                  />
                </div>
              </div>
            </div>

            {/* Game Mode */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Game Mode</h3>
              <div className="grid grid-cols-1 gap-3">
                {gameModes.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setSelectedMode(mode.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedMode === mode.id
                        ? 'border-primary-400 bg-primary-400/20'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                  >
                    <div className="font-semibold">{mode.name}</div>
                    <div className="text-sm text-gray-400">{mode.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column - AI Selection */}
          <motion.div
            className="space-y-6"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {/* AI Difficulty */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-primary-400" />
                AI Difficulty
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {difficulties.map((difficulty) => (
                  <motion.button
                    key={difficulty.id}
                    onClick={() => setSelectedDifficulty(difficulty.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all transform hover:scale-105 ${
                      selectedDifficulty === difficulty.id
                        ? 'border-primary-400 bg-primary-400/20 scale-105'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className={`text-lg font-bold bg-gradient-to-r ${difficulty.color} bg-clip-text text-transparent`}>
                      {difficulty.name}
                    </div>
                    <div className="text-sm text-gray-400 mt-1">{difficulty.desc}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Available Powers */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Available Powers</h3>
              <div className="grid grid-cols-2 gap-3">
                {powers.map((Power, index) => (
                  <div key={index} className="bg-gray-800/50 rounded-lg p-3 text-center border border-gray-600">
                    <Power.icon className="w-6 h-6 text-primary-400 mx-auto mb-1" />
                    <div className="text-xs font-medium">{Power.name}</div>
                    <div className="text-xs text-gray-400">{Power.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <motion.button
              onClick={startSinglePlayer}
              disabled={!playerName.trim() || isStarting}
              className="w-full btn-primary text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={!isStarting ? { scale: 1.02 } : {}}
              whileTap={!isStarting ? { scale: 0.98 } : {}}
            >
              {isStarting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Starting Game...
                </div>
              ) : (
                `Start ${selectedMode} Game vs ${selectedDifficulty} AI`
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default SinglePlayer;