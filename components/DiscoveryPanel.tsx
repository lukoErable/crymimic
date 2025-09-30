'use client';

import { DEFAULT_DISCOVERY_CONFIG, DiscoveryConfig, WalletDiscoveryService } from '@/lib/wallet-discovery-service';
import { WalletData } from '@/types';
import { useCallback, useEffect, useState } from 'react';

interface DiscoveryPanelProps {
  onNewWallet: (wallet: WalletData) => void;
  rpcUrl: string;
}

export default function DiscoveryPanel({ onNewWallet, rpcUrl }: DiscoveryPanelProps) {
  const [discoveryService, setDiscoveryService] = useState<WalletDiscoveryService | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [config, setConfig] = useState<DiscoveryConfig>(DEFAULT_DISCOVERY_CONFIG);
  const [stats, setStats] = useState({ totalDiscovered: 0, isScanning: false, lastScan: null as Date | null });
  const [recentDiscoveries, setRecentDiscoveries] = useState<WalletData[]>([]);

  useEffect(() => {
    const service = new WalletDiscoveryService(rpcUrl, config);
    setDiscoveryService(service);

    return () => {
      service.stopDiscovery();
    };
  }, [rpcUrl, config]);

  const startDiscovery = async () => {
    if (discoveryService && !isDiscovering) {
      setIsDiscovering(true);
      await discoveryService.startDiscovery((wallet) => {
        onNewWallet(wallet);
        setRecentDiscoveries(prev => [wallet, ...prev.slice(0, 4)]); // Garder les 5 derniers
      });
    }
  };

  const stopDiscovery = () => {
    if (discoveryService) {
      console.log('🛑 User requested to stop discovery');
      discoveryService.stopDiscovery();
      setIsDiscovering(false);
      console.log('✅ Discovery stopped and UI updated');
    }
  };

  const updateStats = useCallback(() => {
    if (discoveryService) {
      const newStats = discoveryService.getDiscoveryStats();
      setStats(prev => ({
        ...prev,
        totalDiscovered: newStats.totalDiscovered,
        isScanning: newStats.isScanning,
        lastScan: newStats.lastScan
      }));
      
      // Synchroniser isDiscovering avec isScanning
      if (newStats.isScanning !== isDiscovering) {
        setIsDiscovering(newStats.isScanning);
      }
    }
  }, [discoveryService, isDiscovering]);

  useEffect(() => {
    if (!discoveryService) return;
    
    const interval = setInterval(updateStats, 5000); // Mettre à jour toutes les 5 secondes
    return () => clearInterval(interval);
  }, [discoveryService, updateStats]);

  const formatTime = (date: Date | null) => {
    if (!date) return 'Never';
    return date.toLocaleTimeString();
  };

  return (
    <div className="h-full overflow-hidden bg-gray-900/80 border border-green-500/30 rounded-lg p-6 backdrop-blur-sm border-glow-green">
   

      {/* Status */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isDiscovering ? 'bg-green-500 pulse-glow' : 'bg-gray-500'}`}></div>
            <span className="text-sm text-gray-400">
              {isDiscovering ? 'Scanning...' : 'Stopped'}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            Last scan: {stats.lastScan ? formatTime(stats.lastScan) : 'Never'}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">Wallets Found</div>
            <div className="text-lg font-bold text-green-400">{stats.totalDiscovered}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">Scan Interval</div>
            <div className="text-lg font-bold text-cyan-400">{config.scanInterval / 1000}s</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4 mb-6">
        {!isDiscovering ? (
          <button
            onClick={startDiscovery}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3 rounded-lg transition-all border-glow-green"
          >
            🚀 Start Auto Discovery
          </button>
        ) : (
          <button
            onClick={stopDiscovery}
            className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold py-3 rounded-lg transition-all"
          >
            ⏹️ Stop Discovery
          </button>
        )}

        {/* Config */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Min Volume Threshold (USD)
            </label>
            <input
              type="number"
              value={config.minVolumeThreshold}
              onChange={(e) => setConfig({ ...config, minVolumeThreshold: parseFloat(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-green-500 focus:outline-none"
              min="1000"
              step="1000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Scan Interval (seconds)
            </label>
            <input
              type="number"
              value={config.scanInterval / 1000}
              onChange={(e) => setConfig({ ...config, scanInterval: parseInt(e.target.value) * 1000 })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-green-500 focus:outline-none"
              min="10"
              max="300"
            />
          </div>
        </div>
      </div>

      {/* Recent Discoveries */}
      {recentDiscoveries.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Recent Discoveries</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
             {recentDiscoveries.map((wallet) => (
              <div
                key={wallet.address}
                className="bg-gray-800/50 rounded-lg p-3 text-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-gray-300">
                    {wallet.address.slice(0, 8)}...
                  </span>
                  <span className="text-green-400 font-semibold">
                    Score: {wallet.score.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-500">
                  <span>Volume: ${wallet.metrics.totalVolume.toLocaleString()}</span>
                  <span>Win Rate: {wallet.metrics.winRate.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="text-xs text-gray-600 bg-gray-800/30 rounded-lg p-3 mt-4">
        <p className="font-semibold text-gray-500 mb-1">🔍 Discovery Methods:</p>
        <p>• Big Trades: Monitor high-volume transactions</p>
        <p>• DEX Scanning: Track active traders on Orca, Raydium, Jupiter</p>
        <p>• Pattern Detection: Identify profitable trading patterns</p>
        <p>• Social Signals: Analyze trending wallets</p>
      </div>
    </div>
  );
}
