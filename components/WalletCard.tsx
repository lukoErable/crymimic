'use client';

import { ScoringService } from '@/lib/scoring-service';
import { WalletData } from '@/types';
import { useState } from 'react';

interface WalletCardProps {
  wallet: WalletData;
  rank: number;
  onRemove: (address: string) => void;
}

export default function WalletCard({ wallet, rank, onRemove }: WalletCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const scoringService = new ScoringService();
  const grade = scoringService.getWalletGrade(wallet.score);

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-green-400';
    if (grade.startsWith('B')) return 'text-cyan-400';
    if (grade.startsWith('C')) return 'text-yellow-400';
    if (grade.startsWith('D')) return 'text-orange-400';
    return 'text-red-400';
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'from-green-500 to-emerald-500';
    if (score >= 50) return 'from-cyan-500 to-blue-500';
    if (score >= 30) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-pink-500';
  };

  return (
    <div className="bg-gray-900/80 border border-purple-500/30 overflow-hidden backdrop-blur-sm hover:border-purple-500/50 transition-all">
      {/* Header */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            {/* Rank */}
            <div className="text-2xl font-bold text-purple-400 w-12">
              {getRankEmoji(rank)}
            </div>

            {/* Wallet Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-gray-300">{formatAddress(wallet.address)}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(wallet.address);
                  }}
                  className="text-gray-500 hover:text-cyan-400 transition-colors"
                  title="Copy address"
                >
                  📋
                </button>
                <a
                  href={`https://solscan.io/account/${wallet.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-gray-500 hover:text-cyan-400 transition-colors"
                  title="View on Solscan"
                >
                  🔗
                </a>
              </div>
              <div className="text-xs text-gray-500">
                Updated {new Date(wallet.lastUpdated).toLocaleString()}
              </div>
            </div>

            {/* Score */}
            <div className="text-center">
              <div className={`text-3xl font-bold bg-gradient-to-r ${getScoreColor(wallet.score)} bg-clip-text text-transparent`}>
                {wallet.score.toFixed(1)}
              </div>
              <div className={`text-sm font-semibold ${getGradeColor(grade)}`}>
                Grade {grade}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="hidden md:grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-gray-500">Volume</div>
                <div className="text-sm font-semibold text-cyan-400">
                  {formatCurrency(wallet.metrics.totalVolume)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Win Rate</div>
                <div className="text-sm font-semibold text-green-400">
                  {wallet.metrics.winRate.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Trades</div>
                <div className="text-sm font-semibold text-purple-400">
                  {wallet.metrics.totalTrades}
                </div>
              </div>
            </div>

            {/* Expand Arrow */}
            <div className="text-gray-500">
              {isExpanded ? '▼' : '▶'}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-purple-500/20 p-4 space-y-4">
          {/* Detailed Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Total Volume</div>
              <div className="text-lg font-bold text-cyan-400">
                {formatCurrency(wallet.metrics.totalVolume)}
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Win Rate</div>
              <div className="text-lg font-bold text-green-400">
                {wallet.metrics.winRate.toFixed(1)}%
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Total Trades</div>
              <div className="text-lg font-bold text-purple-400">
                {wallet.metrics.totalTrades}
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Avg Profit</div>
              <div className="text-lg font-bold text-green-400">
                {formatCurrency(wallet.metrics.averageProfit)}
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Largest Win</div>
              <div className="text-lg font-bold text-emerald-400">
                {formatCurrency(wallet.metrics.largestWin)}
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Largest Loss</div>
              <div className="text-lg font-bold text-red-400">
                {formatCurrency(wallet.metrics.largestLoss)}
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Consistency</div>
              <div className="text-lg font-bold text-blue-400">
                {wallet.metrics.consistency}/100
              </div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">Risk Score</div>
              <div className="text-lg font-bold text-orange-400">
                {wallet.metrics.riskScore}/100
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-2">
              Recent Transactions
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {wallet.recentTransactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.signature}
                  className="bg-gray-800/50 rounded p-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">
                        {tx.type === 'swap' ? '🔄' : '❓'}
                      </span>
                      <span className="font-mono text-gray-400">
                        {tx.signature.slice(0, 8)}...
                      </span>
                      <a
                        href={`https://solscan.io/tx/${tx.signature}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        🔗
                      </a>
                    </div>
                    <div className="text-cyan-400 font-semibold">
                      {formatCurrency(tx.volumeUSD)}
                    </div>
                  </div>
                  <div className="text-gray-600 mt-1">
                    {new Date(tx.timestamp * 1000).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => {/* TODO: Implement copy trading */}}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-2 rounded-lg transition-all"
            >
              🎯 Copy This Wallet
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(wallet.address);
              }}
              className="px-4 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-lg transition-all"
            >
              🗑️
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

