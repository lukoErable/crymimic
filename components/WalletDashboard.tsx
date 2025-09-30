'use client';

import { WalletData } from '@/types';
import WalletCard from './WalletCard';

interface WalletDashboardProps {
  wallets: WalletData[];
  onRemoveWallet: (address: string) => void;
}

export default function WalletDashboard({
  wallets,
  onRemoveWallet,
}: WalletDashboardProps) {
  // Trier par score décroissant
  const sortedWallets = [...wallets].sort((a, b) => b.score - a.score);

  if (wallets.length === 0) {
    return (
      <div className="h-full overflow-hidden bg-gray-900/80 border border-indigo-500/30 p-12 backdrop-blur-sm border-glow-purple text-center">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-xl font-bold text-purple-400 mb-2">No Wallets Tracked Yet</h3>
        <p className="text-gray-400">
          Start by scanning a Solana wallet address to analyze its trading performance
        </p>
        <div className="mt-6 text-sm text-gray-500">
          <p>✨ AI-Powered Scoring System</p>
          <p>🎯 Real-time Blockchain Analysis</p>
          <p>⚡ Advanced Risk Management</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <span className="text-xl">📊</span>
          </div>
          <h2 className="text-2xl font-bold text-purple-400">Wallet Dashboard</h2>
        </div>
        <div className="text-sm text-gray-400">
          {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} tracked
        </div>
      </div>

      {/* Leaderboard */}
      <div className="grid gap-4">
        {sortedWallets.map((wallet, index) => (
          <WalletCard
            key={wallet.address}
            wallet={wallet}
            rank={index + 1}
            onRemove={onRemoveWallet}
          />
        ))}
      </div>
    </div>
  );
}

