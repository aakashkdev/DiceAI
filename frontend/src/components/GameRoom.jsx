import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dice5, Users, Zap, Shield, Star, Clock, RotateCcw, Home, Trophy, Crown } from 'lucide-react';
import toast from 'react-hot-toast';

const GameRoom = ({ onViewChange, socket }) => {
  const [gameState, setGameState] = useState(null);
  const [diceValues, setDiceValues] = useState([1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [selectedPower, setSelectedPower] = useState(null);
  const [showWinner, setShowWinner] = useState(false);

  useEffect(() => {
    const handleGameStateUpdate = (state) => {
      console.log('Game state updated:', state);
      setGameState(state);
    };

    const handleDiceRolled = ({ dice, player, total }) => {
      setDiceValues(dice);
      setIsRolling(false);
      toast.success(`${player} rolled ${total}!`);
    };

    const handleGameOver = (winner) => {
      setShowWinner(true);
      toast.success(`🎉 ${winner.name} wins the game!`, { duration: 5000 });
      
      // Auto redirect to main menu after 5 seconds
      setTimeout(() => {
        setShowWinner(false);
        onViewChange('main-menu');
      }, 5000);
    };

    socket.on('gameStateUpdate', handleGameStateUpdate);
    socket.on('diceRolled', handleDiceRolled);
    socket.on('gameOver', handleGameOver);

    return () => {
      socket.off('gameStateUpdate', handleGameStateUpdate);
      socket.off('diceRolled', handleDiceRolled);
      socket.off('gameOver', handleGameOver);
    };
  }, [socket, onViewChange]);

  const rollDice = () => {
    if (isRolling || !gameState?.isMyTurn || gameState?.status === 'finished') return;
    
    setIsRolling(true);
    socket.emit('rollDice', { power: selectedPower }, (response) => {
      if (!response.success) {
        setIsRolling(false);
        toast.error(response.message);
      }
    });
    setSelectedPower(null);
  };

  const usePower = (power) => {
    if (!gameState?.isMyTurn || selectedPower === power || gameState?.status === 'finished') return;
    setSelectedPower(selectedPower === power ? null : power);
  };

  const leaveGame = () => {
    socket.emit('leaveGame');
    onViewChange('main-menu');
  };

  const playAgain = () => {
    setShowWinner(false);
    onViewChange('main-menu');
  };

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Dice5 className="w-16 h-16 text-primary-400 mx-auto mb-4 animate-spin" />
          <div className="text-xl">Loading game...</div>
        </motion.div>
      </div>
    );
  }

  const { players, currentPlayer, isMyTurn, scores, gameMode, status, winner } = gameState;

  const powers = [
    { id: 'double', icon: Zap, name: 'Double Roll', cost: 10, color: 'from-yellow-500 to-orange-500' },
    { id: 'shield', icon: Shield, name: 'Shield', cost: 15, color: 'from-blue-500 to-cyan-500' },
    { id: 'lucky', icon: Star, name: 'Lucky Star', cost: 20, color: 'from-purple-500 to-pink-500' },
    { id: 'freeze', icon: Clock, name: 'Time Freeze', cost: 25, color: 'from-green-500 to-emerald-500' }
  ];

  // Winner Modal
  if (showWinner && winner) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <motion.div
          className="glass-card p-8 max-w-md w-full mx-4 text-center"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="mb-6">
            <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-2">Game Over!</h2>
            <div className="text-xl text-primary-400 font-semibold mb-4">
              {winner.name} Wins! 🎉
            </div>
            <div className="text-gray-300">
              Final Score: {scores[winner.id] || 0}
            </div>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={playAgain}
              className="flex-1 btn-primary"
            >
              Play Again
            </button>
            <button
              onClick={leaveGame}
              className="flex-1 btn-secondary"
            >
              Main Menu
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8 flex-wrap gap-4"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <button
            onClick={leaveGame}
            className="btn-secondary flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            Leave
          </button>
          
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              {gameMode === 'classic' ? 'Classic Mode' : 
               gameMode === 'risky' ? 'Risky Business' : 'Ultimate Challenge'}
            </h1>
            <p className="text-gray-400">
              {status === 'finished' ? 'Game Finished' : 
               isMyTurn ? 'Your Turn!' : `${players.find(p => p.id === currentPlayer)?.name}'s Turn`}
            </p>
          </div>

          <div className="flex items-center gap-2 btn-secondary">
            <Users className="w-4 h-4" />
            <span>{players.length}/6</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Players */}
          <div className="lg:col-span-1 space-y-4">
            {players.map((player, index) => (
              <motion.div
                key={player.id}
                className={`player-card ${player.id === currentPlayer && status !== 'finished' ? 'active-player' : ''} ${
                  player.id === gameState.myPlayerId ? 'ring-2 ring-secondary-400' : ''
                } ${status === 'finished' && player.id === winner?.id ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20' : ''}`}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold ${
                      player.id === currentPlayer && status !== 'finished'
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500' 
                        : status === 'finished' && player.id === winner?.id
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gray-700'
                    }`}>
                      {player.isAI ? '🤖' : player.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold flex items-center gap-2">
                        {player.name} 
                        {player.id === gameState.myPlayerId && '(You)'}
                        {player.isAI && '🤖'}
                        {status === 'finished' && player.id === winner?.id && <Crown className="w-4 h-4 text-yellow-400" />}
                      </div>
                      <div className="text-sm text-gray-400">
                        Score: {scores[player.id] || 0}
                      </div>
                    </div>
                  </div>
                  
                  {player.id === currentPlayer && status !== 'finished' && (
                    <motion.div
                      className="w-3 h-3 bg-primary-400 rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Middle Column - Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dice Area */}
            <motion.div
              className="glass-card p-6 md:p-8 text-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex justify-center gap-4 md:gap-8 mb-6 md:mb-8">
                {diceValues.map((value, index) => (
                  <motion.div
                    key={index}
                    className="dice-face text-2xl md:text-3xl font-bold text-gray-800 relative"
                    animate={isRolling ? {
                      rotate: [0, 180, 360],
                      scale: [1, 1.2, 1]
                    } : {}}
                    transition={{ duration: 0.6 }}
                  >
                    {value}
                    {/* Dice dots */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3 h-3 md:w-4 md:h-4 bg-gray-800 rounded-full"></div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                onClick={rollDice}
                disabled={!isMyTurn || isRolling || status === 'finished'}
                className="btn-primary text-lg px-6 md:px-8 py-3 md:py-4 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
                whileHover={(!isRolling && isMyTurn && status !== 'finished') ? { scale: 1.05 } : {}}
                whileTap={(!isRolling && isMyTurn && status !== 'finished') ? { scale: 0.95 } : {}}
              >
                {isRolling ? (
                  <div className="flex items-center gap-2 justify-center">
                    <RotateCcw className="w-5 h-5 animate-spin" />
                    Rolling...
                  </div>
                ) : (
                  <div className="flex items-center gap-2 justify-center">
                    <Dice5 className="w-5 h-5" />
                    {status === 'finished' ? 'Game Finished' : 
                     isMyTurn ? 'Roll Dice!' : 'Waiting...'}
                  </div>
                )}
              </motion.button>

              {diceValues[0] > 0 && !isRolling && (
                <motion.div
                  className="mt-4 text-lg md:text-xl font-semibold"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  Total: <span className="text-primary-400">{diceValues[0] + diceValues[1]}</span>
                </motion.div>
              )}
            </motion.div>

            {/* Powers */}
            {gameState.enablePowers && (
              <motion.div
                className="glass-card p-6"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-lg font-semibold mb-4">Special Powers</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {powers.map((power) => (
                    <motion.button
                      key={power.id}
                      onClick={() => usePower(power.id)}
                      disabled={!isMyTurn || status === 'finished'}
                      className={`p-3 md:p-4 rounded-xl border-2 transition-all ${
                        selectedPower === power.id
                          ? 'border-primary-400 bg-primary-400/20 scale-105'
                          : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      whileHover={(isMyTurn && status !== 'finished') ? { scale: 1.05 } : {}}
                    >
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${power.color} mb-2`}>
                        <power.icon className="w-4 h-4 md:w-5 md:h-5 text-white mx-auto" />
                      </div>
                      <div className="text-xs md:text-sm font-medium">{power.name}</div>
                      <div className="text-xs text-gray-400">{power.cost} pts</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Game Log */}
            <motion.div
              className="glass-card p-6"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <h3 className="text-lg font-semibold mb-4">Game Log</h3>
              <div className="bg-gray-800/50 rounded-lg p-4 h-32 overflow-y-auto">
                {gameState.gameLog?.map((log, index) => (
                  <div key={index} className="text-sm text-gray-300 py-1">
                    {log}
                  </div>
                )) || (
                  <div className="text-gray-400 text-center py-8">
                    Game events will appear here...
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameRoom;