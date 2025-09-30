'use client';

import { FilterConfig, KNOWN_PROGRAMS } from '@/types';
import { useState } from 'react';

interface ConfigPanelProps {
  config: FilterConfig;
  onConfigChange: (config: FilterConfig) => void;
}

export default function ConfigPanel({ config, onConfigChange }: ConfigPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [localConfig, setLocalConfig] = useState<FilterConfig>(config);

  const handleUpdate = () => {
    onConfigChange(localConfig);
  };

  const handleReset = () => {
    const defaultConfig: FilterConfig = {
      minVolume: 100,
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
    setLocalConfig(defaultConfig);
    onConfigChange(defaultConfig);
  };

  const toggleProgram = (programId: string) => {
    const newPrograms = localConfig.whitelistedPrograms.includes(programId)
      ? localConfig.whitelistedPrograms.filter(p => p !== programId)
      : [...localConfig.whitelistedPrograms, programId];
    
    setLocalConfig({ ...localConfig, whitelistedPrograms: newPrograms });
  };

  const knownProgramsList = [
    { id: KNOWN_PROGRAMS.ORCA, name: 'Orca', emoji: '🐋' },
    { id: KNOWN_PROGRAMS.RAYDIUM_V4, name: 'Raydium V4', emoji: '⚡' },
    { id: KNOWN_PROGRAMS.RAYDIUM_CLMM, name: 'Raydium CLMM', emoji: '💧' },
    { id: KNOWN_PROGRAMS.JUPITER_V4, name: 'Jupiter V4', emoji: '🪐' },
    { id: KNOWN_PROGRAMS.JUPITER_V6, name: 'Jupiter V6', emoji: '🚀' },
  ];

  return (
    <div className="h-full overflow-hidden bg-gray-900/80 border border-pink-500/30 rounded-lg backdrop-blur-sm border-glow-pink">
  

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-pink-500/20 p-4 space-y-4">
          {/* Minimum Volume */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Minimum Volume (USD)
            </label>
            <input
              type="number"
              value={localConfig.minVolume}
              onChange={(e) => setLocalConfig({ ...localConfig, minVolume: parseFloat(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-pink-500 focus:outline-none"
              min="0"
              step="10"
            />
            <p className="text-xs text-gray-600 mt-1">
              Ignore trades below this threshold
            </p>
          </div>

          {/* Max Days History */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              History Period (Days)
            </label>
            <input
              type="number"
              value={localConfig.maxDaysHistory}
              onChange={(e) => setLocalConfig({ ...localConfig, maxDaysHistory: parseInt(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-pink-500 focus:outline-none"
              min="1"
              max="365"
            />
            <p className="text-xs text-gray-600 mt-1">
              Analyze transactions from last N days
            </p>
          </div>

          {/* Max Transactions */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Max Transactions
            </label>
            <input
              type="number"
              value={localConfig.maxTransactions}
              onChange={(e) => setLocalConfig({ ...localConfig, maxTransactions: parseInt(e.target.value) })}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:border-pink-500 focus:outline-none"
              min="10"
              max="1000"
              step="10"
            />
            <p className="text-xs text-gray-600 mt-1">
              Maximum number of transactions to fetch
            </p>
          </div>

          {/* Exclude LP Operations */}
          <div className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
            <div>
              <div className="text-sm font-medium text-gray-300">
                Exclude LP Operations
              </div>
              <div className="text-xs text-gray-600 mt-1">
                Filter out liquidity pool deposits/withdrawals
              </div>
            </div>
            <button
              onClick={() => setLocalConfig({ ...localConfig, excludeLPOperations: !localConfig.excludeLPOperations })}
              className={`w-12 h-6 rounded-full transition-colors ${
                localConfig.excludeLPOperations ? 'bg-green-500' : 'bg-gray-700'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                localConfig.excludeLPOperations ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Whitelisted Programs */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Whitelisted DEXs
            </label>
            <div className="space-y-2">
              {knownProgramsList.map((program) => (
                <button
                  key={program.id}
                  onClick={() => toggleProgram(program.id)}
                  className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-all ${
                    localConfig.whitelistedPrograms.includes(program.id)
                      ? 'bg-pink-500/20 border border-pink-500/50'
                      : 'bg-gray-800/50 border border-gray-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{program.emoji}</span>
                    <span className="text-sm text-gray-300">{program.name}</span>
                  </span>
                  <span className="text-xs">
                    {localConfig.whitelistedPrograms.includes(program.id) ? '✓' : ''}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Only analyze swaps from selected DEXs
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleUpdate}
              className="flex-1 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-semibold py-2 rounded-lg transition-all"
            >
              💾 Apply Config
            </button>
            <button
              onClick={handleReset}
              className="px-4 bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold rounded-lg transition-all"
            >
              🔄
            </button>
          </div>

          {/* Info */}
          <div className="text-xs text-gray-600 bg-gray-800/30 rounded-lg p-3">
            <p className="font-semibold text-gray-500 mb-1">🛡️ Risk Management:</p>
            <p>• Frontrunning detection: Monitor mempool activity</p>
            <p>• Gas optimization: Use priority fees strategically</p>
            <p>• Position sizing: Scale based on wallet score</p>
          </div>
        </div>
      )}
    </div>
  );
}

