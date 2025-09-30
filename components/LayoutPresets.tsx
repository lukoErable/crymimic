'use client';

import { useState } from 'react';

interface LayoutPreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  layout: {
    zones: Array<{
      id: string;
      name: string;
      x: number;
      y: number;
      width: number;
      height: number;
      panels: string[];
      isVisible: boolean;
    }>;
    panels: Array<{
      id: string;
      title: string;
      icon: string;
      component: string;
      position: { x: number; y: number };
      size: { width: number; height: number };
      isVisible: boolean;
      isCollapsed: boolean;
      zoneId?: string;
    }>;
  };
}

const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'default',
    name: 'Standard',
    description: 'Layout équilibré',
    icon: '🏠',
    layout: {
      zones: [
        {
          id: 'left-panel',
          name: 'Control Panel',
          x: 0,
          y: 60,
          width: 400,
          height: 600,
          panels: ['wallet-scanner', 'auto-discovery', 'filter-config'],
          isVisible: true,
        },
        {
          id: 'main-panel',
          name: 'Dashboard',
          x: 440,
          y: 80,
          width: 1200,
          height: 800,
          panels: ['wallet-dashboard'],
          isVisible: true,
        },
      ],
      panels: [
        {
          id: 'wallet-scanner',
          title: 'Wallet Scanner',
          icon: '🔍',
          component: 'WalletScanner',
          position: { x: 0, y: 80 },
          size: { width: 400, height: 430 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'left-panel',
        },
        {
          id: 'auto-discovery',
          title: 'Auto Discovery',
          icon: '🚀',
          component: 'DiscoveryPanel',
          position: { x: 1220, y: 80 },
          size: { width: 400, height: 700 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'right-panel',
        },
        {
          id: 'filter-config',
          title: 'Filter Config',
          icon: '⚙️',
          component: 'ConfigPanel',
          position: { x: 0, y: 520 },
          size: { width: 400, height: 400 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'left-panel',
        },
        {
          id: 'wallet-dashboard',
          title: 'Wallet Dashboard',
          icon: '📊',
          component: 'WalletDashboard',
          position: { x: 410, y: 80 },
          size: { width: 800, height: 400 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'main-panel',
        },
      ],
    },
  },
  {
    id: 'focused',
    name: 'Trading',
    description: 'Focus sur le trading',
    icon: '🎯',
    layout: {
      zones: [
        {
          id: 'main-panel',
          name: 'Trading Dashboard',
          x: 20,
          y: 20,
          width: 300,
          height: 900,
          panels: ['wallet-dashboard'],
          isVisible: true,
        },
        {
          id: 'control-panel',
          name: 'Quick Controls',
          x: 1640,
          y: 20,
          width: 300,
          height: 400,
          panels: ['wallet-scanner', 'auto-discovery'],
          isVisible: true,
        },
      ],
      panels: [
        {
          id: 'wallet-dashboard',
          title: 'Wallet Dashboard',
          icon: '📊',
          component: 'WalletDashboard',
          position: { x: 20, y: 20 },
          size: { width: 1600, height: 900 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'main-panel',
        },
        {
          id: 'wallet-scanner',
          title: 'Wallet Scanner',
          icon: '🔍',
          component: 'WalletScanner',
          position: { x: 1640, y: 20 },
          size: { width: 300, height: 180 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'control-panel',
        },
        {
          id: 'auto-discovery',
          title: 'Auto Discovery',
          icon: '🚀',
          component: 'DiscoveryPanel',
          position: { x: 1640, y: 220 },
          size: { width: 300, height: 180 },
          isVisible: true,
          isCollapsed: false,
          zoneId: 'control-panel',
        },
        {
          id: 'filter-config',
          title: 'Filter Config',
          icon: '⚙️',
          component: 'ConfigPanel',
          position: { x: 1640, y: 420 },
          size: { width: 300, height: 200 },
          isVisible: false,
          isCollapsed: false,
          zoneId: 'control-panel',
        },
      ],
    },
  },
];

interface LayoutPresetsProps {
  onPresetSelect: (preset: LayoutPreset) => void;
  currentPreset?: string;
}

export default function LayoutPresets({ onPresetSelect, currentPreset }: LayoutPresetsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm hover:bg-purple-500/30 transition-colors border border-purple-500/30"
      >
        🎨 Layout Presets
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-gray-900/95 backdrop-blur-sm border border-purple-500/30 rounded-lg shadow-2xl z-50">
          <div className="p-4">
            <h3 className="text-purple-400 font-semibold mb-3">Choose Layout</h3>
            <div className="space-y-2">
              {LAYOUT_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => {
                    onPresetSelect(preset);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    currentPreset === preset.id
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                      : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{preset.icon}</span>
                    <div>
                      <div className="font-medium">{preset.name}</div>
                      <div className="text-xs text-gray-400">{preset.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { LAYOUT_PRESETS };
export type { LayoutPreset };

