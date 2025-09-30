// Types pour le bot de copytrading Solana

export interface WalletData {
  address: string;
  score: number;
  metrics: WalletMetrics;
  recentTransactions: TransactionData[];
  lastUpdated: Date;
}

export interface WalletMetrics {
  totalVolume: number; // Volume total en USD
  totalTrades: number;
  winRate: number; // Pourcentage de trades gagnants
  averageProfit: number; // Profit moyen par trade
  largestWin: number;
  largestLoss: number;
  averageHoldTime: number; // Temps de détention moyen en heures
  consistency: number; // Score de régularité (0-100)
  riskScore: number; // Score de risque (0-100, plus bas = moins risqué)
}

export interface TransactionData {
  signature: string;
  timestamp: number;
  type: TransactionType;
  tokenIn?: string;
  tokenOut?: string;
  amountIn?: number;
  amountOut?: number;
  volumeUSD: number;
  programId: string;
  profitLoss?: number;
  signerAddress?: string; // Adresse du signataire de la transaction
}

export enum TransactionType {
  SWAP = 'swap',
  LP_DEPOSIT = 'lp_deposit',
  LP_WITHDRAW = 'lp_withdraw',
  STAKE = 'stake',
  UNSTAKE = 'unstake',
  UNKNOWN = 'unknown',
}

export interface FilterConfig {
  minVolume: number; // Volume minimal en USD
  maxDaysHistory: number; // Nombre de jours à analyser
  maxTransactions: number; // Nombre maximum de transactions à récupérer
  excludeLPOperations: boolean;
  whitelistedPrograms: string[]; // Program IDs autorisés
}

export interface ScoringWeights {
  volume: number;
  winRate: number;
  consistency: number;
  risk: number;
  frequency: number;
}

// Program IDs connus sur Solana
export const KNOWN_PROGRAMS = {
  // AMMs
  ORCA: '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP',
  RAYDIUM_V4: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  RAYDIUM_CLMM: 'CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK',
  JUPITER_V4: 'JUP4Fb2cqiRUcaTHdrPC8h2gNsA2ETXiPDD33WcGuJB',
  JUPITER_V6: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
  
  // Lending
  SOLEND: 'So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo',
  
  // Liquidity Pools (à exclure si excludeLPOperations = true)
  ORCA_WHIRLPOOL: 'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',
  RAYDIUM_LIQUIDITY: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
};

export const DEFAULT_FILTER_CONFIG: FilterConfig = {
  minVolume: 100, // 100 USD minimum
  maxDaysHistory: 30,
  maxTransactions: 100,
  excludeLPOperations: true,
  whitelistedPrograms: [
    KNOWN_PROGRAMS.ORCA,
    KNOWN_PROGRAMS.RAYDIUM_V4,
    KNOWN_PROGRAMS.RAYDIUM_CLMM,
    KNOWN_PROGRAMS.JUPITER_V4,
    KNOWN_PROGRAMS.JUPITER_V6,
  ],
};

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  volume: 0.25,
  winRate: 0.30,
  consistency: 0.20,
  risk: 0.15,
  frequency: 0.10,
};

