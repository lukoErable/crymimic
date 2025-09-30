'use client';

import { getFreeEndpoints } from '@/lib/rpc-endpoints';
import { ScoringService } from '@/lib/scoring-service';
import { SolanaService } from '@/lib/solana-service';
import { FilterConfig, WalletData } from '@/types';
import { useState } from 'react';

interface WalletScannerProps {
  config: FilterConfig;
  onWalletScanned: (wallet: WalletData) => void;
  onScanningChange: (isScanning: boolean) => void;
}

export default function WalletScanner({
  config,
  onWalletScanned,
  onScanningChange,
}: WalletScannerProps) {
  const [walletAddress, setWalletAddress] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [rpcUrl, setRpcUrl] = useState('https://api.devnet.solana.com');
  const [selectedEndpoint, setSelectedEndpoint] = useState('https://api.devnet.solana.com');

  const handleScan = async () => {
    if (!walletAddress.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    if (!SolanaService.isValidAddress(walletAddress)) {
      setError('Invalid Solana address');
      return;
    }

    setIsScanning(true);
    onScanningChange(true);
    setError('');

    try {
      const solanaService = new SolanaService(rpcUrl);
      const scoringService = new ScoringService();

      // Récupérer les transactions
      const transactions = await solanaService.getWalletTransactions(
        walletAddress,
        config
      );

      if (transactions.length === 0) {
        setError('No transactions found matching the filter criteria');
        setIsScanning(false);
        onScanningChange(false);
        return;
      }

      // Calculer les métriques
      const metrics = scoringService.calculateMetrics(transactions);
      const score = scoringService.calculateWalletScore(metrics);

      const walletData: WalletData = {
        address: walletAddress,
        score,
        metrics,
        recentTransactions: transactions.slice(0, 10),
        lastUpdated: new Date(),
      };

      onWalletScanned(walletData);
      setWalletAddress('');
    } catch (err) {
      console.error('Scan error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to scan wallet';
      setError(errorMessage);
      
      // Suggestions d'erreur
      if (errorMessage.includes('403') || errorMessage.includes('Accès refusé')) {
        setError('❌ Accès refusé à l\'API RPC. Essayez un autre endpoint dans la liste déroulante.');
      } else if (errorMessage.includes('429') || errorMessage.includes('Limite')) {
        setError('⏳ Limite de taux dépassée. Attendez quelques secondes avant de réessayer.');
      } else if (errorMessage.includes('Invalid address')) {
        setError('❌ Adresse de wallet invalide. Vérifiez le format de l\'adresse.');
      } else {
        setError(`❌ ${errorMessage}`);
      }
    } finally {
      setIsScanning(false);
      onScanningChange(false);
    }
  };

  return (
    <div className="h-full overflow-hidden bg-gray-900/80 p-6 backdrop-blur-sm border-glow-cyan">
     

      <div className="space-y-4">
        {/* RPC Endpoint */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            RPC Endpoint
          </label>
          <select
            value={selectedEndpoint}
            onChange={(e) => {
              setSelectedEndpoint(e.target.value);
              setRpcUrl(e.target.value);
            }}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-cyan-500 focus:outline-none transition-colors"
          >
            {getFreeEndpoints().map((endpoint) => (
              <option key={endpoint.url} value={endpoint.url}>
                {endpoint.name} - {endpoint.description}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Utilisez Devnet pour les tests (gratuit)
          </p>
        </div>

        {/* Wallet Address */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Wallet Address
          </label>
          <input
            type="text"
            value={walletAddress}
            onChange={(e) => {
              setWalletAddress(e.target.value);
              setError('');
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleScan()}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-cyan-500 focus:outline-none transition-colors font-mono text-sm"
            placeholder="Enter Solana wallet address..."
            disabled={isScanning}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Scan Button */}
        <button
          onClick={handleScan}
          disabled={isScanning}
          className={`w-full py-3 rounded-lg font-semibold text-white transition-all ${
            isScanning
              ? 'bg-gray-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 border-glow-cyan'
          }`}
        >
          {isScanning ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⚡</span>
              Scanning Blockchain...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>🚀</span>
              Analyze Wallet
            </span>
          )}
        </button>

        {/* Info */}
        <div className="text-xs text-gray-500 space-y-1">
          <p>• Detection: Find profitable wallets</p>
          <p>• Scoring: AI-powered metrics analysis</p>
          <p>• Filtering: Auto-exclude LP & low volume</p>
        </div>
      </div>
    </div>
  );
}

