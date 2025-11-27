import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dice5, Users, Cpu, Trophy, Settings, UserPlus, Sparkles, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const MainMenu = ({ onViewChange, socket }) => {
  const [playerName, setPlayerName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const menuItems = [
    {
      id: 'single-player',
      icon: Cpu,
      title: 'Single Player',
      description: 'Play against AI opponents',
      color: 'from-green-500 to-emerald-500',
      action: () => {
        if (!playerName.trim()) {
          toast.error('Please enter your name');
          return;
        }
        onViewChange('single-player');
      }
    },
    {
      id: 'multiplayer',
      icon: Users,
      title: 'Multiplayer',
      description: 'Create or join rooms',
      color: 'from-blue-500 to-cyan-500',
      action: () => {
        if (!playerName.trim()) {
          toast.error('Please enter your name');
          return;
        }
        onViewChange('lobby');
      }
    },
    {
      id: 'quick-join',
      icon: UserPlus,
      title: 'Quick Join',
      description: 'Join games instantly',
      color: 'from-purple-500 to-pink-500',
      action: () => {
        if (!playerName.trim()) {
          toast.error('Please enter your name');
          return;
        }
        onViewChange('quick-join');
      }
    },
    {
      id: 'leaderboard',
      icon: Trophy,
      title: 'Leaderboard',
      description: 'Top players worldwide',
      color: 'from-yellow-500 to-orange-500',
      action: () => onViewChange('leaderboard')
    },
    {
      id: 'settings',
      icon: Settings,
      title: 'Settings',
      description: 'Game preferences',
      color: 'from-gray-500 to-gray-400',
      action: () => onViewChange('settings')
    }
  ];

  const quickPlay = () => {
    if (!playerName.trim()) {
      toast.error('Please enter your name');
      return;
    }
    
    setIsConnecting(true);
    socket.emit('joinSinglePlayer', { 
      playerName,
      difficulty: 'medium',
      mode: 'classic'
    }, (response) => {
      setIsConnecting(false);
      if (response.success) {
        toast.success('Starting quick game!');
        onViewChange('game');
      } else {
        toast.error(response.message);
      }
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-8 pt-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-center mb-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
            >
              <Dice5 className="w-16 h-16 text-primary-400 mr-3" />
            </motion.div>
            <div>
              <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                DiceMaster Pro
              </h1>
              <p className="text-gray-300 text-lg mt-2">Ultimate Dice Gaming Experience</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Player Info & Quick Play */}
          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Player Name Input */}
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-400" />
                Player Profile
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
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    maxLength={20}
                  />
                </div>
                
                {/* Quick Play Button */}
                <motion.button
                  onClick={quickPlay}
                  disabled={!playerName.trim() || isConnecting}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  whileHover={!isConnecting ? { scale: 1.05 } : {}}
                  whileTap={!isConnecting ? { scale: 0.95 } : {}}
                >
                  <Star className="w-5 h-5" />
                  {isConnecting ? 'Starting Game...' : 'Quick Play'}
                </motion.button>
              </div>
            </motion.div>

            {/* Features Highlight */}
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Why Play DiceMaster Pro?</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                  <span>Multiple game modes & AI difficulties</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                  <span>Special powers & abilities</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                  <span>Real-time multiplayer</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                  <span>Beautiful animations & effects</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Menu Items */}
          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.id}
                  variants={itemVariants}
                  onClick={item.action}
                  className="w-full glass-card p-6 text-left transition-all duration-300 transform hover:scale-105 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${item.color} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-primary-400 group-hover:to-secondary-400 group-hover:bg-clip-text">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">{item.description}</p>
                    </div>
                    <div className="text-gray-400 group-hover:text-primary-400 transition-colors">
                      →
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          className="text-center mt-12 text-gray-400 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p>Experience the ultimate dice rolling adventure with stunning visuals and smooth gameplay!</p>
        </motion.div>
      </div>
    </div>
  );
};

export default MainMenu;