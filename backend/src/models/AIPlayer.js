import Player from './Player.js';

class AIPlayer extends Player {
  constructor(id, name, difficulty = 'medium') {
    super(id, name);
    this.isAI = true;
    this.difficulty = difficulty;
    this.personality = this.generatePersonality();
  }

  generatePersonality() {
    const personalities = ['aggressive', 'cautious', 'balanced', 'random'];
    return personalities[Math.floor(Math.random() * personalities.length)];
  }

  makeDecision(gameState) {
    const riskTolerance = this.getRiskTolerance();
    const shouldUsePower = this.shouldUsePower(gameState, riskTolerance);
    
    let power = null;
    if (shouldUsePower) {
      power = this.choosePower(gameState, riskTolerance);
    }

    return { power };
  }

  getRiskTolerance() {
    switch (this.difficulty) {
      case 'easy':
        return 0.3;
      case 'medium':
        return 0.6;
      case 'hard':
        return 0.8;
      default:
        return 0.5;
    }
  }

  shouldUsePower(gameState, riskTolerance) {
    // Simple decision making based on current score and risk tolerance
    const currentScore = gameState.scores[this.id] || 0;
    const maxScore = Math.max(...Object.values(gameState.scores));
    
    // More likely to use power when behind or when risk tolerance is high
    if (currentScore < maxScore * 0.7) {
      return Math.random() < riskTolerance * 0.8;
    }
    
    return Math.random() < riskTolerance * 0.5;
  }

  choosePower(gameState, riskTolerance) {
    const powers = ['double', 'shield', 'lucky', 'freeze'];
    const weights = this.getPowerWeights(gameState, riskTolerance);
    
    // Weighted random selection
    let random = Math.random();
    let weightSum = 0;
    
    for (let i = 0; i < powers.length; i++) {
      weightSum += weights[i];
      if (random <= weightSum) {
        return powers[i];
      }
    }
    
    return null;
  }

  getPowerWeights(gameState, riskTolerance) {
    const currentScore = gameState.scores[this.id] || 0;
    const maxScore = Math.max(...Object.values(gameState.scores));
    
    // Base weights
    let weights = [0.25, 0.25, 0.25, 0.25];
    
    // Adjust based on situation and personality
    if (currentScore < maxScore * 0.7) {
      // Behind - prefer offensive powers
      weights = [0.4, 0.1, 0.4, 0.1];
    } else if (currentScore >= maxScore * 0.9) {
      // Ahead - prefer defensive powers
      weights = [0.1, 0.4, 0.1, 0.4];
    }
    
    // Adjust for personality
    if (this.personality === 'aggressive') {
      weights = [0.5, 0.1, 0.3, 0.1];
    } else if (this.personality === 'cautious') {
      weights = [0.1, 0.5, 0.1, 0.3];
    }
    
    // Adjust for risk tolerance
    weights = weights.map(w => w * riskTolerance);
    
    // Normalize
    const sum = weights.reduce((a, b) => a + b, 0);
    return weights.map(w => w / sum);
  }
}

export default AIPlayer;