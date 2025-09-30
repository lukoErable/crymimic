'use client';

import { DEFAULT_FILTER_CONFIG, FilterConfig, WalletData } from '@/types';
import { useEffect, useState } from 'react';
import ConfigPanel from './ConfigPanel';
import DiscoveryPanel from './DiscoveryPanel';
import DraggablePanel from './DraggablePanel';
import PlacementGuide from './PlacementGuide';
import WalletDashboard from './WalletDashboard';
import WalletScanner from './WalletScanner';

interface PanelConfig {
  id: string;
  title: string;
  icon: string;
  component: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isVisible: boolean;
  isCollapsed: boolean;
}

const DEFAULT_PANELS: PanelConfig[] = [
  {
    id: 'wallet-scanner',
    title: 'Wallet Scanner',
    icon: '🔍',
    component: 'WalletScanner',
    position: { x: 20, y: 100 },
    size: { width: 380, height: 280 }, // Réduit pour le contenu (input + select + bouton)
    isVisible: true,
    isCollapsed: false,
  },
  {
    id: 'auto-discovery',
    title: 'Auto Discovery',
    icon: '🚀',
    component: 'DiscoveryPanel',
    position: { x: 420, y: 100 },
    size: { width: 380, height: 380 }, // Augmenté pour stats + config + récentes
    isVisible: true,
    isCollapsed: false,
  },
  {
    id: 'filter-config',
    title: 'Filter Config',
    icon: '⚙️',
    component: 'ConfigPanel',
    position: { x: 820, y: 100 },
    size: { width: 380, height: 500 }, // Augmenté pour tous les paramètres
    isVisible: true,
    isCollapsed: false,
  },
  {
    id: 'wallet-dashboard',
    title: 'Wallet Dashboard',
    icon: '📊',
    component: 'WalletDashboard',
    position: { x: 20, y: 500 }, // Ajusté pour éviter les chevauchements
    size: { width: 1180, height: 400 },
    isVisible: true,
    isCollapsed: false,
  },
];

export default function PanelManager() {
  const [panels, setPanels] = useState<PanelConfig[]>(DEFAULT_PANELS);
  const [wallets, setWallets] = useState<WalletData[]>([]);
  const [config, setConfig] = useState<FilterConfig>(DEFAULT_FILTER_CONFIG);
  const [isScanning, setIsScanning] = useState(false);
  const [rpcUrl] = useState('https://api.devnet.solana.com');
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [panelZIndex, setPanelZIndex] = useState<Record<string, number>>({});
  const [showPlacementGuide, setShowPlacementGuide] = useState(false);

  // Charger la configuration depuis localStorage
  useEffect(() => {
    const savedPanels = localStorage.getItem('crymimic-panels');
    if (savedPanels) {
      try {
        setPanels(JSON.parse(savedPanels));
      } catch (error) {
        console.error('Error loading panel configuration:', error);
      }
    }
  }, []);

  // Sauvegarder la configuration dans localStorage
  const savePanels = (newPanels: PanelConfig[]) => {
    setPanels(newPanels);
    localStorage.setItem('crymimic-panels', JSON.stringify(newPanels));
  };

  // Mettre à jour la position d'un panel avec détection de collision simple
  const updatePanelPosition = (panelId: string, position: { x: number; y: number }) => {
    const movingPanel = panels.find(p => p.id === panelId);
    if (!movingPanel) return;

    // Contraintes simples : respecter la navbar et les bords d'écran
    const navbarHeight = 80;
    const margin = 0;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    let constrainedPosition = {
      x: Math.max(margin, Math.min(position.x, screenWidth - movingPanel.size.width - margin)),
      y: Math.max(navbarHeight + margin, Math.min(position.y, screenHeight - movingPanel.size.height - margin))
    };

    // Vérifier les collisions avec les autres panels
    const otherPanels = panels.filter(p => p.id !== panelId);
    for (const panel of otherPanels) {
      if (isColliding(
        { x: constrainedPosition.x, y: constrainedPosition.y, width: movingPanel.size.width, height: movingPanel.size.height },
        { x: panel.position.x, y: panel.position.y, width: panel.size.width, height: panel.size.height }
      )) {
        // Si collision, garder la position actuelle (empêcher le mouvement)
        constrainedPosition = movingPanel.position;
        break;
      }
    }

    const newPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, position: constrainedPosition } : panel
    );
    savePanels(newPanels);
  };

  // Fonction simple pour détecter les collisions
  const isColliding = (panel1: any, panel2: any): boolean => {
    return !(
      panel1.x + panel1.width <= panel2.x ||
      panel2.x + panel2.width <= panel1.x ||
      panel1.y + panel1.height <= panel2.y ||
      panel2.y + panel2.height <= panel1.y
    );
  };

  // Mettre à jour la taille d'un panel
  const updatePanelSize = (panelId: string, size: { width: number; height: number }) => {
    const newPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, size } : panel
    );
    savePanels(newPanels);
  };

  // Basculer la visibilité d'un panel
  const togglePanelVisibility = (panelId: string) => {
    const newPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isVisible: !panel.isVisible } : panel
    );
    savePanels(newPanels);
  };

  // Réinitialiser la disposition
  const resetLayout = () => {
    setPanels(DEFAULT_PANELS);
    localStorage.removeItem('crymimic-panels');
  };

  // Gestionnaire pour les wallets scannés
  const handleWalletScanned = (wallet: WalletData) => {
    setWallets(prev => {
      const existing = prev.findIndex(w => w.address === wallet.address);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = wallet;
        return updated;
      }
      return [...prev, wallet];
    });
  };

  // Gestionnaire pour supprimer un wallet
  const handleRemoveWallet = (address: string) => {
    setWallets(prev => prev.filter(w => w.address !== address));
  };

  // Gérer le focus d'un panel
  const handlePanelFocus = (panelId: string) => {
    setActivePanel(panelId);
    
    // Calculer le nouveau z-index (plus élevé que tous les autres)
    const maxZIndex = Math.max(...Object.values(panelZIndex), 10);
    const newZIndex = maxZIndex + 1;
    
    setPanelZIndex(prev => ({
      ...prev,
      [panelId]: newZIndex
    }));
  };

  // Rendu des composants
  const renderComponent = (component: string) => {
    switch (component) {
      case 'WalletScanner':
        return (
          <WalletScanner
            config={config}
            onWalletScanned={handleWalletScanned}
            onScanningChange={setIsScanning}
          />
        );
      case 'DiscoveryPanel':
        return (
          <DiscoveryPanel
            onNewWallet={handleWalletScanned}
            rpcUrl={rpcUrl}
          />
        );
      case 'ConfigPanel':
        return (
          <ConfigPanel
            config={config}
            onConfigChange={setConfig}
          />
        );
      case 'WalletDashboard':
        return (
          <WalletDashboard
            wallets={wallets}
            onRemoveWallet={handleRemoveWallet}
          />
        );
      default:
        return <div>Component not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 relative overflow-hidden">
      {/* Background Grid */}
      <div className="cyber-grid absolute inset-0 opacity-20" />
      
       {/* Control Panel */}
       <div className="fixed top-4 right-4 z-50 bg-gray-900/90 backdrop-blur-sm border border-purple-500/30 rounded-lg p-4">
         <h3 className="text-purple-400 font-semibold mb-3">Panel Controls</h3>
         
         <button
           onClick={() => setShowPlacementGuide(true)}
           className="w-full mb-3 px-3 py-2 bg-yellow-500/20 text-yellow-400 rounded text-sm hover:bg-yellow-500/30 transition-colors"
           title="Guide de placement"
         >
           💡 Aide au placement
         </button>
         <div className="space-y-2">
           {panels.map(panel => (
             <div key={panel.id} className="flex items-center gap-2">
               <button
                 onClick={() => togglePanelVisibility(panel.id)}
                 className={`px-3 py-1 rounded text-sm transition-colors ${
                   panel.isVisible 
                     ? 'bg-green-500/20 text-green-400' 
                     : 'bg-gray-700 text-gray-400'
                 }`}
               >
                 {panel.isVisible ? '👁️' : '🙈'}
               </button>
               <button
                 onClick={() => handlePanelFocus(panel.id)}
                 className={`px-2 py-1 rounded text-xs transition-colors ${
                   activePanel === panel.id
                     ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                     : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                 }`}
                 title="Focus panel"
               >
                 {activePanel === panel.id ? '⭐' : '☆'}
               </button>
               <span className="text-xs text-gray-300">{panel.title}</span>
             </div>
           ))}
          <button
            onClick={resetLayout}
            className="w-full mt-3 px-3 py-2 bg-red-500/20 text-red-400 rounded text-sm hover:bg-red-500/30 transition-colors"
          >
            🔄 Reset Layout
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="fixed top-4 left-4 z-50 bg-gray-900/90 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4">
        <div className="text-cyan-400 font-bold text-lg mb-2">CryMimic</div>
        <div className="text-sm text-gray-400 space-y-1">
          <div>Wallets: {wallets.length}</div>
          <div>Status: {isScanning ? '🔍 Scanning' : '✓ Ready'}</div>
          <div>RPC: Devnet</div>
        </div>
      </div>

       {/* Draggable Panels */}
       {panels.map(panel => (
         panel.isVisible && (
           <DraggablePanel
             key={panel.id}
             title={panel.title}
             icon={panel.icon}
             defaultPosition={panel.position}
             defaultSize={panel.size}
             currentPosition={panel.position}
             currentSize={panel.size}
             zIndex={panelZIndex[panel.id] || 10}
             isActive={activePanel === panel.id}
             onPositionChange={(pos) => updatePanelPosition(panel.id, pos)}
             onFocus={() => handlePanelFocus(panel.id)}
             className="border-glow-cyan"
           >
             {renderComponent(panel.component)}
           </DraggablePanel>
         )
       ))}


  

       {/* Placement Guide */}
       <PlacementGuide
         isVisible={showPlacementGuide}
         onClose={() => setShowPlacementGuide(false)}
       />
    </div>
  );
}
