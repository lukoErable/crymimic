// Service pour interagir avec la blockchain Solana

import { FilterConfig, KNOWN_PROGRAMS, TransactionData, TransactionType } from '@/types';
import {
    ConfirmedSignatureInfo,
    Connection,
    ParsedTransactionWithMeta,
    PublicKey
} from '@solana/web3.js';

export class SolanaService {
  private connection: Connection;

  constructor(rpcUrl: string = 'https://api.devnet.solana.com') {
    this.connection = new Connection(rpcUrl, 'confirmed');
  }

  /**
   * Récupère les signatures de transactions pour un wallet
   */
  async getWalletSignatures(
    walletAddress: string,
    limit: number = 100
  ): Promise<ConfirmedSignatureInfo[]> {
    try {
      const publicKey = new PublicKey(walletAddress);
      const signatures = await this.connection.getSignaturesForAddress(
        publicKey,
        { limit }
      );
      return signatures;
    } catch (error: any) {
      console.error(`Erreur lors de la récupération des signatures pour ${walletAddress}:`, error);
      
      // Gestion spécifique des erreurs RPC
      if (error?.code === 403) {
        throw new Error('Accès refusé à l\'API RPC. Essayez un autre endpoint.');
      } else if (error?.code === 429) {
        throw new Error('Limite de taux dépassée. Attendez un moment avant de réessayer.');
      } else if (error?.message?.includes('Invalid address')) {
        throw new Error('Adresse de wallet invalide.');
      }
      
      throw new Error(`Erreur de connexion: ${error?.message || 'Erreur inconnue'}`);
    }
  }

  /**
   * Récupère et parse les transactions d'un wallet
   */
  async getWalletTransactions(
    walletAddress: string,
    config: FilterConfig
  ): Promise<TransactionData[]> {
    try {
      const signatures = await this.getWalletSignatures(
        walletAddress,
        config.maxTransactions
      );

      const cutoffTime = Date.now() - (config.maxDaysHistory * 24 * 60 * 60 * 1000);
      const recentSignatures = signatures.filter(
        sig => sig.blockTime && sig.blockTime * 1000 > cutoffTime
      );

      const transactions: TransactionData[] = [];

      // Récupérer les transactions par batch pour optimiser
      for (const sigInfo of recentSignatures.slice(0, config.maxTransactions)) {
        if (!sigInfo.signature) continue;

        try {
          const tx = await this.connection.getParsedTransaction(
            sigInfo.signature,
            {
              maxSupportedTransactionVersion: 0,
            }
          );

          if (tx) {
            const parsedTx = this.parseTransaction(tx, sigInfo, config);
            if (parsedTx && this.shouldIncludeTransaction(parsedTx, config)) {
              transactions.push(parsedTx);
            }
          }
        } catch (error) {
          console.error(`Erreur lors du parsing de la transaction ${sigInfo.signature}:`, error);
        }
      }

      return transactions;
    } catch (error) {
      console.error(`Erreur lors de la récupération des transactions pour ${walletAddress}:`, error);
      return [];
    }
  }

  /**
   * Parse une transaction Solana
   */
  private parseTransaction(
    tx: ParsedTransactionWithMeta,
    sigInfo: ConfirmedSignatureInfo,
    config: FilterConfig
  ): TransactionData | null {
    if (!tx.meta || !tx.transaction) return null;

    // Extraire les program IDs
    const programIds = tx.transaction.message.instructions
      .map(ix => {
        if ('programId' in ix) {
          return ix.programId.toString();
        }
        return null;
      })
      .filter(Boolean) as string[];

    // Déterminer le type de transaction
    const txType = this.determineTransactionType(programIds);

    // Calculer le volume approximatif (en se basant sur les changements de balance SOL)
    const preBalance = tx.meta.preBalances[0] || 0;
    const postBalance = tx.meta.postBalances[0] || 0;
    const volumeSOL = Math.abs(preBalance - postBalance) / 1e9; // Convertir lamports en SOL
    
    // Pour une vraie implémentation, vous devriez utiliser une API de prix
    // Ici on fait une approximation simple
    const volumeUSD = volumeSOL * 150; // Prix approximatif du SOL

    return {
      signature: sigInfo.signature,
      timestamp: sigInfo.blockTime || 0,
      type: txType,
      volumeUSD,
      programId: programIds[0] || 'unknown',
    };
  }

  /**
   * Détermine le type de transaction en fonction des program IDs
   */
  private determineTransactionType(programIds: string[]): TransactionType {
    // Vérifier si c'est une opération LP
    if (
      programIds.includes(KNOWN_PROGRAMS.ORCA_WHIRLPOOL) ||
      programIds.some(id => id.toLowerCase().includes('pool'))
    ) {
      return TransactionType.LP_DEPOSIT; // Simplification
    }

    // Vérifier si c'est un swap sur un AMM connu
    const isSwap = programIds.some(id => 
      id === KNOWN_PROGRAMS.ORCA ||
      id === KNOWN_PROGRAMS.RAYDIUM_V4 ||
      id === KNOWN_PROGRAMS.RAYDIUM_CLMM ||
      id === KNOWN_PROGRAMS.JUPITER_V4 ||
      id === KNOWN_PROGRAMS.JUPITER_V6
    );

    if (isSwap) {
      return TransactionType.SWAP;
    }

    return TransactionType.UNKNOWN;
  }

  /**
   * Vérifie si une transaction doit être incluse selon la config
   */
  private shouldIncludeTransaction(
    tx: TransactionData,
    config: FilterConfig
  ): boolean {
    // Vérifier le volume minimal
    if (tx.volumeUSD < config.minVolume) {
      return false;
    }

    // Exclure les opérations LP si configuré
    if (
      config.excludeLPOperations &&
      (tx.type === TransactionType.LP_DEPOSIT ||
       tx.type === TransactionType.LP_WITHDRAW)
    ) {
      return false;
    }

    // Vérifier la whitelist des programmes
    if (
      config.whitelistedPrograms.length > 0 &&
      !config.whitelistedPrograms.includes(tx.programId)
    ) {
      return false;
    }

    return true;
  }

  /**
   * Vérifie si une adresse est valide
   */
  static isValidAddress(address: string): boolean {
    try {
      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Change l'endpoint RPC
   */
  setRpcEndpoint(rpcUrl: string) {
    this.connection = new Connection(rpcUrl, 'confirmed');
  }

  /**
   * Récupère le solde SOL d'un wallet
   */
  async getWalletBalance(walletAddress: string): Promise<number> {
    try {
      const publicKey = new PublicKey(walletAddress);
      const balance = await this.connection.getBalance(publicKey);
      return balance / 1e9; // Convertir lamports en SOL
    } catch (error) {
      console.error(`Erreur lors de la récupération du solde pour ${walletAddress}:`, error);
      return 0;
    }
  }
}

