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

  updateStats(score, won = false) {
    this.stats.gamesPlayed++;
    if (won) this.stats.gamesWon++;
    this.stats.totalScore += score;
    this.stats.averageScore = this.stats.totalScore / this.stats.gamesPlayed;
  }
}

export default Player;