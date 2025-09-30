// Service de scoring des wallets

import { 
  WalletData, 
  WalletMetrics, 
  TransactionData, 
  TransactionType,
  ScoringWeights,
  DEFAULT_SCORING_WEIGHTS 
} from '@/types';

export class ScoringService {
  private weights: ScoringWeights;

  constructor(weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS) {
    this.weights = weights;
  }

  /**
   * Calcule le score global d'un wallet
   */
  calculateWalletScore(metrics: WalletMetrics): number {
    // Normaliser chaque métrique sur une échelle de 0-100
    const volumeScore = this.normalizeVolume(metrics.totalVolume);
    const winRateScore = metrics.winRate;
    const consistencyScore = metrics.consistency;
    const riskScore = 100 - metrics.riskScore; // Inverser le risque (moins de risque = meilleur score)
    const frequencyScore = this.normalizeFrequency(metrics.totalTrades);

    // Calculer le score pondéré
    const totalScore = 
      volumeScore * this.weights.volume +
      winRateScore * this.weights.winRate +
      consistencyScore * this.weights.consistency +
      riskScore * this.weights.risk +
      frequencyScore * this.weights.frequency;

    return Math.round(totalScore * 100) / 100;
  }

  /**
   * Analyse les transactions et calcule les métriques
   */
  calculateMetrics(transactions: TransactionData[]): WalletMetrics {
    if (transactions.length === 0) {
      return this.getDefaultMetrics();
    }

    // Filtrer uniquement les swaps pour l'analyse
    const swaps = transactions.filter(tx => tx.type === TransactionType.SWAP);
    
    if (swaps.length === 0) {
      return this.getDefaultMetrics();
    }

    // Calculer le volume total
    const totalVolume = swaps.reduce((sum, tx) => sum + tx.volumeUSD, 0);

    // Calculer les profits/pertes (simulation basée sur le volume)
    // Dans une vraie implémentation, vous devriez tracker les tokens et leurs prix
    const { wins, losses } = this.simulateProfitLoss(swaps);
    const winRate = (wins / swaps.length) * 100;
    
    const profits = swaps
      .map(tx => tx.profitLoss || 0)
      .filter(pl => pl > 0);
    const totalLosses = swaps
      .map(tx => tx.profitLoss || 0)
      .filter(pl => pl < 0);

    const averageProfit = profits.length > 0
      ? profits.reduce((sum, p) => sum + p, 0) / profits.length
      : 0;

    const largestWin = profits.length > 0 ? Math.max(...profits) : 0;
    const largestLoss = totalLosses.length > 0 
      ? Math.abs(Math.min(...totalLosses)) 
      : 0;

    // Calculer la régularité (variance du temps entre trades)
    const consistency = this.calculateConsistency(swaps);

    // Calculer le score de risque
    const riskScore = this.calculateRiskScore(swaps, largestLoss, totalVolume);

    // Calculer le temps de détention moyen
    const averageHoldTime = this.calculateAverageHoldTime(swaps);

    return {
      totalVolume,
      totalTrades: swaps.length,
      winRate,
      averageProfit,
      largestWin,
      largestLoss,
      averageHoldTime,
      consistency,
      riskScore,
    };
  }

  /**
   * Simule les profits/pertes basés sur le pattern de trading
   * Dans une vraie implémentation, vous devriez tracker les prix réels
   */
  private simulateProfitLoss(transactions: TransactionData[]): { wins: number; losses: number } {
    let wins = 0;
    let losses = 0;

    // Simulation simple : on considère qu'un trade est gagnant si le suivant a un volume plus élevé
    for (let i = 0; i < transactions.length; i++) {
      const currentTx = transactions[i];
      const nextTx = transactions[i + 1];

      // Simulation de profit/perte (5% de variation aléatoire)
      const profitLossPercent = (Math.random() * 10 - 5) / 100;
      const profitLoss = currentTx.volumeUSD * profitLossPercent;
      currentTx.profitLoss = profitLoss;

      if (profitLoss > 0) {
        wins++;
      } else {
        losses++;
      }
    }

    return { wins, losses };
  }

  /**
   * Calcule le score de régularité basé sur la variance du temps entre trades
   */
  private calculateConsistency(transactions: TransactionData[]): number {
    if (transactions.length < 2) return 50;

    const intervals: number[] = [];
    for (let i = 1; i < transactions.length; i++) {
      const interval = transactions[i - 1].timestamp - transactions[i].timestamp;
      intervals.push(interval);
    }

    // Calculer la variance
    const mean = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // Normaliser : moins de variance = meilleur score
    // Utiliser un coefficient de variation (CV)
    const cv = mean > 0 ? (stdDev / mean) : 1;
    const consistencyScore = Math.max(0, Math.min(100, 100 - (cv * 100)));

    return Math.round(consistencyScore);
  }

  /**
   * Calcule le score de risque
   */
  private calculateRiskScore(
    transactions: TransactionData[],
    largestLoss: number,
    totalVolume: number
  ): number {
    if (totalVolume === 0) return 100;

    // Facteurs de risque :
    // 1. Ratio de la plus grosse perte / volume total
    const lossRatio = (largestLoss / totalVolume) * 100;

    // 2. Volatilité du volume des trades
    const volumes = transactions.map(tx => tx.volumeUSD);
    const avgVolume = volumes.reduce((sum, v) => sum + v, 0) / volumes.length;
    const volumeVariance = volumes.reduce(
      (sum, v) => sum + Math.pow(v - avgVolume, 2), 
      0
    ) / volumes.length;
    const volumeCV = avgVolume > 0 ? Math.sqrt(volumeVariance) / avgVolume : 0;

    // Score combiné (plus élevé = plus risqué)
    const riskScore = Math.min(100, (lossRatio * 0.6 + volumeCV * 40));

    return Math.round(riskScore);
  }

  /**
   * Calcule le temps de détention moyen (en heures)
   * Simplifié : temps moyen entre les transactions
   */
  private calculateAverageHoldTime(transactions: TransactionData[]): number {
    if (transactions.length < 2) return 0;

    let totalHoldTime = 0;
    for (let i = 1; i < transactions.length; i++) {
      const timeDiff = transactions[i - 1].timestamp - transactions[i].timestamp;
      totalHoldTime += timeDiff;
    }

    const avgHoldTimeSeconds = totalHoldTime / (transactions.length - 1);
    return Math.round((avgHoldTimeSeconds / 3600) * 100) / 100; // Convertir en heures
  }

  /**
   * Normalise le volume sur une échelle 0-100
   */
  private normalizeVolume(volume: number): number {
    // Utiliser une échelle logarithmique pour le volume
    // 100$ = 0, 100k$ = 100
    if (volume <= 100) return 0;
    if (volume >= 100000) return 100;

    const logMin = Math.log10(100);
    const logMax = Math.log10(100000);
    const logVolume = Math.log10(volume);

    return ((logVolume - logMin) / (logMax - logMin)) * 100;
  }

  /**
   * Normalise la fréquence de trading sur une échelle 0-100
   */
  private normalizeFrequency(tradeCount: number): number {
    // 1 trade = 0, 100+ trades = 100
    if (tradeCount <= 1) return 0;
    if (tradeCount >= 100) return 100;

    return (tradeCount / 100) * 100;
  }

  /**
   * Retourne des métriques par défaut
   */
  private getDefaultMetrics(): WalletMetrics {
    return {
      totalVolume: 0,
      totalTrades: 0,
      winRate: 0,
      averageProfit: 0,
      largestWin: 0,
      largestLoss: 0,
      averageHoldTime: 0,
      consistency: 0,
      riskScore: 100,
    };
  }

  /**
   * Met à jour les poids de scoring
   */
  updateWeights(newWeights: Partial<ScoringWeights>) {
    this.weights = { ...this.weights, ...newWeights };
  }

  /**
   * Classifie un wallet selon son score
   */
  getWalletGrade(score: number): string {
    if (score >= 80) return 'A+';
    if (score >= 70) return 'A';
    if (score >= 60) return 'B+';
    if (score >= 50) return 'B';
    if (score >= 40) return 'C';
    if (score >= 30) return 'D';
    return 'F';
  }
}

