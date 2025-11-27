import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Users, ArrowLeft, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const QuickJoin = ({ onViewChange, socket }) => {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const quickJoinRoom = () => {
    if (!playerName.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setIsJoining(true);
    socket.emit('joinRoom', { roomCode, playerName }, (response) => {
      setIsJoining(false);
      if (response.success) {
        toast.success(`Joined room ${roomCode}!`);
        onViewChange('game');
      } else {
        toast.error(response.message);
      }
    });
  };

  const joinRandomRoom = () => {
    if (!playerName.trim()) {
      toast.error('Please enter your name');
      return;
    }

    setIsJoining(true);
    // For now, create a random room and join it
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(randomCode);
    
    socket.emit('joinRoom', { roomCode: randomCode, playerName }, (response) => {
      setIsJoining(false);
      if (response.success) {
        toast.success(`Joined random room ${randomCode}!`);
        onViewChange('game');
      } else {
        toast.error(response.message);
      }
    });
  };

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
      <div className="max-w-md mx-auto">
        <motion.div
          className="glass-card p-8"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.button
              onClick={() => onViewChange('main-menu')}
              className="btn-secondary mb-4 flex items-center gap-2 mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </motion.button>
            <div className="flex items-center justify-center gap-3 mb-4">
              <Zap className="w-8 h-8 text-primary-400" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                Quick Join
              </h1>
            </div>
            <p className="text-gray-400">Join existing games instantly</p>
          </div>

          {/* Player Name */}
          <div className="mb-6">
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

          {/* Room Code */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Room Code (Optional)
            </label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent uppercase font-mono"
              maxLength={6}
            />
            <p className="text-gray-400 text-sm mt-2">
              Leave empty to join a random room
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <motion.button
              onClick={quickJoinRoom}
              disabled={!playerName.trim() || isJoining}
              className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={!isJoining ? { scale: 1.02 } : {}}
              whileTap={!isJoining ? { scale: 0.98 } : {}}
            >
              {isJoining ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Joining Room...
                </div>
              ) : roomCode ? (
                `Join ${roomCode}`
              ) : (
                'Join Any Room'
              )}
            </motion.button>

            <motion.button
              onClick={joinRandomRoom}
              disabled={!playerName.trim() || isJoining}
              className="w-full btn-secondary py-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              whileHover={!isJoining ? { scale: 1.02 } : {}}
              whileTap={!isJoining ? { scale: 0.98 } : {}}
            >
              <Search className="w-4 h-4" />
              Find Random Room
            </motion.button>
          </div>

          {/* Features List */}
          <div className="mt-8 p-4 bg-gray-800/50 rounded-xl">
            <h3 className="font-semibold mb-3 text-gray-300">Quick Join Features:</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                Join existing games instantly
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                Play with random players
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                No waiting for players
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                Auto-matchmaking
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QuickJoin;