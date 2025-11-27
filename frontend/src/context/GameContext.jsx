import React, { createContext, useContext, useState } from 'react'

const GameContext = createContext()

export const useGame = () => {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}

export const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState(null)
  const [player, setPlayer] = useState(null)
  const [roomCode, setRoomCode] = useState('')

  const value = {
    gameState,
    setGameState,
    player,
    setPlayer,
    roomCode,
    setRoomCode
  }

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  )
}