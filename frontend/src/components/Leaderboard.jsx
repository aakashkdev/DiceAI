import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Star, Award, ArrowLeft, TrendingUp } from 'lucide-react';

const Leaderboard = ({ onViewChange }) => {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('overall');

  useEffect(() => {
    // Mock data - replace with actual API call
    const mockData = [
      { id: 1, name: 'DiceMaster', score: 1250, wins: 45, games: 67, avatar: '🎲' },
      { id: 2, name: 'RollingStone', score: 1180, wins: 42, games: 71, avatar: '⚡' },
      { id: 3, name: 'LuckyDice', score: 1120, wins: 38, games: 59, avatar: '🍀' },
      { id: 4, name: 'ProGamer', score: 1050, wins: 35, games: 62, avatar: '👑' },
      { id: 5, name: 'DiceKing', score: 980, wins: 32, games: 58, avatar: '🎯' },
      { id: 6, name: 'RollExpert', score: 920, wins: 28, games: 51, avatar: '⭐' },
      { id: 7, name: 'Champion', score: 870, wins: 25, games: 47, avatar: '🏆' },
      { id: 8, name: 'MasterPlayer', score: 810, wins: 22, games: 43, avatar: '🔥' },
      { id: 9, name: 'DiceQueen', score: 760, wins: 19, games: 39, avatar: '👑' },
      { id: 10, name: 'Beginner', score: 700, wins: 15, games: 35, avatar: '🎮' }
    ];
    setLeaderboardData(mockData);
  }, []);

  const categories = [
    { id: 'overall', name: 'Overall', icon: Trophy },
    { id: 'wins', name: 'Most Wins', icon: Crown },
    { id: 'winrate', name: 'Win Rate', icon: TrendingUp },
    { id: 'score', name: 'High Score', icon: Star }
  ];

  const getRankColor = (rank) => {
    switch (rank) {
      case 1: return 'from-yellow-400 to-orange-400';
      case 2: return 'from-gray-400 to-gray-300';
      case 3: return 'from-orange-600 to-orange-500';
      default: return 'from-gray-600 to-gray-500';
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="w-5 h-5" />;
      case 2: return <Award className="w-5 h-5" />;
      case 3: return <Star className="w-5 h-5" />;
      default: return <span className="text-sm font-bold">{rank}</span>;
    }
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
            <div className="flex items-center justify-center gap-3 mb-2">
              <Trophy className="w-8 h-8 text-yellow-400" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Leaderboard
              </h1>
            </div>
            <p className="text-gray-400">Top players worldwide</p>
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div
          className="glass-card p-6 mb-6"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedCategory === category.id
                      ? 'border-primary-400 bg-primary-400/20'
                      : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                  }`}
                >
                  <Icon className="w-6 h-6 text-primary-400 mx-auto mb-2" />
                  <div className="text-sm font-medium text-center">{category.name}</div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Leaderboard List */}
        <motion.div
          className="glass-card p-6"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="space-y-3">
            {leaderboardData.map((player, index) => (
              <motion.div
                key={player.id}
                className={`flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r ${getRankColor(index + 1)} border-2 border-white/20`}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                {/* Rank */}
                <div className="flex items-center justify-center w-12 h-12 bg-white/20 rounded-full text-white font-bold">
                  {getRankIcon(index + 1)}
                </div>

                {/* Player Avatar & Name */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-2xl">{player.avatar}</div>
                  <div>
                    <div className="font-semibold text-white">{player.name}</div>
                    <div className="text-sm text-white/80">
                      {player.wins} wins • {player.games} games
                    </div>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div className="text-xl font-bold text-white">{player.score}</div>
                  <div className="text-sm text-white/80">points</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* User Stats (if logged in) */}
        <motion.div
          className="glass-card p-6 mt-6"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold mb-4 text-gray-300">Your Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-gray-800/50 rounded-xl">
              <div className="text-2xl font-bold text-primary-400">-</div>
              <div className="text-sm text-gray-400">Your Rank</div>
            </div>
            <div className="p-4 bg-gray-800/50 rounded-xl">
              <div className="text-2xl font-bold text-primary-400">0</div>
              <div className="text-sm text-gray-400">Games Won</div>
            </div>
            <div className="p-4 bg-gray-800/50 rounded-xl">
              <div className="text-2xl font-bold text-primary-400">0</div>
              <div className="text-sm text-gray-400">Total Score</div>
            </div>
            <div className="p-4 bg-gray-800/50 rounded-xl">
              <div className="text-2xl font-bold text-primary-400">0%</div>
              <div className="text-sm text-gray-400">Win Rate</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Leaderboard;