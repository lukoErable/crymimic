'use client';

import { DEFAULT_FILTER_CONFIG, FilterConfig, WalletData } from '@/types';
import { useEffect, useState } from 'react';
import ConfigPanel from './ConfigPanel';
import DiscoveryPanel from './DiscoveryPanel';
import DraggablePanel from './DraggablePanel';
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
  isFreeMode?: boolean;
  zoneId?: string;
}

// Configuration par défaut des panels
const DEFAULT_PANELS: PanelConfig[] = [
  {
    id: 'wallet-scanner',
    title: 'Wallet Scanner',
    icon: '🔍',
    component: 'WalletScanner',
    position: { x: 20, y: 100 },
    size: { width: 380, height: 250 },
    isVisible: true,
    isCollapsed: false,
    isFreeMode: false,
  },
  {
    id: 'auto-discovery',
    title: 'Auto Discovery',
    icon: '🚀',
    component: 'DiscoveryPanel',
    position: { x: 420, y: 100 },
    size: { width: 380, height: 350 },
    isVisible: true,
    isCollapsed: false,
    isFreeMode: false,
  },
  {
    id: 'filter-config',
    title: 'Filter Config',
    icon: '⚙️',
    component: 'ConfigPanel',
    position: { x: 820, y: 100 },
    size: { width: 380, height: 450 },
    isVisible: true,
    isCollapsed: false,
    isFreeMode: false,
  },
  {
    id: 'wallet-dashboard',
    title: 'Wallet Dashboard',
    icon: '📊',
    component: 'WalletDashboard',
    position: { x: 20, y: 500 },
    size: { width: 780, height: 400 },
    isVisible: true,
    isCollapsed: false,
    isFreeMode: false,
  },
];

export default function LayoutManager() {
  const [panels, setPanels] = useState<PanelConfig[]>(DEFAULT_PANELS);
  const [wallets, setWallets] = useState<WalletData[]>([]);
  const [config, setConfig] = useState<FilterConfig>(DEFAULT_FILTER_CONFIG);
  const [isScanning, setIsScanning] = useState(false);
  const [rpcUrl] = useState('https://api.devnet.solana.com');
  const [isDraggingAnyPanel, setIsDraggingAnyPanel] = useState(false);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [panelZIndex, setPanelZIndex] = useState<Record<string, number>>({});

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

  // Sauvegarder automatiquement à chaque modification
  const savePanels = (newPanels: PanelConfig[]) => {
    setPanels(newPanels);
    localStorage.setItem('crymimic-panels', JSON.stringify(newPanels));
  };

  // Mettre à jour la position d'un panel avec détection de collision améliorée
  const updatePanelPosition = (panelId: string, position: { x: number; y: number }) => {
    const movingPanel = panels.find(p => p.id === panelId);
    if (!movingPanel) return;

    // Contraintes : respecter la navbar et les bords d'écran
    const navbarHeight = 80;
    const margin = 20;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    let constrainedPosition = {
      x: Math.max(margin, Math.min(position.x, screenWidth - movingPanel.size.width - margin)),
      y: Math.max(navbarHeight + margin, Math.min(position.y, screenHeight - movingPanel.size.height - margin))
    };

    // Si le panel est en mode libre, ne pas vérifier les collisions
    if (movingPanel.isFreeMode) {
      const newPanels = panels.map(panel =>
        panel.id === panelId ? { ...panel, position: constrainedPosition } : panel
      );
      savePanels(newPanels);
      return;
    }

    // Vérifier les collisions avec les autres panels visibles (sauf ceux en mode libre)
    const otherVisiblePanels = panels.filter(p => p.id !== panelId && p.isVisible && !p.isFreeMode);
    let finalPosition = constrainedPosition;

    for (const panel of otherVisiblePanels) {
      // Vérifier les collisions seulement pour les headers (60px de hauteur)
      const headerHeight = 60;
      if (isColliding(
        { x: finalPosition.x, y: finalPosition.y, width: movingPanel.size.width, height: headerHeight },
        { x: panel.position.x, y: panel.position.y, width: panel.size.width, height: headerHeight }
      )) {
        // Essayer de trouver une position alternative non-collision
        const alternativePosition = findAlternativePosition(
          movingPanel,
          panel,
          { x: movingPanel.position.x, y: movingPanel.position.y },
          finalPosition
        );
        finalPosition = alternativePosition;
        break;
      }
    }

    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, position: finalPosition } : panel
    );

    // Sauvegarde automatique après le déplacement
    savePanels(updatedPanels);
  };


  // Fonction pour trouver une position alternative en cas de collision
  const findAlternativePosition = (
    movingPanel: PanelConfig,
    collidingPanel: PanelConfig,
    originalPosition: { x: number; y: number },
    attemptedPosition: { x: number; y: number }
  ): { x: number; y: number } => {
    const snapGrid = 20;
    const headerHeight = 60;
    
    // Essayer de placer le panel à droite du panel en collision (header only)
    let alternativeX = collidingPanel.position.x + collidingPanel.size.width + snapGrid;
    let alternativeY = collidingPanel.position.y;
    
    // Vérifier si cette position est valide (header collision only)
    if (alternativeX + movingPanel.size.width <= window.innerWidth - 20) {
      return { x: alternativeX, y: alternativeY };
    }
    
    // Essayer de placer le panel en dessous du panel en collision (header only)
    alternativeX = collidingPanel.position.x;
    alternativeY = collidingPanel.position.y + headerHeight + snapGrid;
    
    if (alternativeY + movingPanel.size.height <= window.innerHeight - 20) {
      return { x: alternativeX, y: alternativeY };
    }
    
    // Si aucune position alternative n'est trouvée, retourner la position originale
    return originalPosition;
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

  // Gérer le début du déplacement d'un panel
  const handlePanelDragStart = (panelId: string) => {
    setIsDraggingAnyPanel(true);
    // Mettre le panel en focus quand on commence à le déplacer
    handlePanelFocus(panelId);
  };

  // Gérer la fin du déplacement d'un panel
  const handlePanelDragEnd = (panelId: string) => {
    setIsDraggingAnyPanel(false);
  };

  // Basculer le mode libre d'un panel
  const togglePanelFreeMode = (panelId: string) => {
    const newPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isFreeMode: !panel.isFreeMode } : panel
    );
    savePanels(newPanels);
  };

  // Basculer la visibilité d'un panel avec optimisation automatique
  const togglePanelVisibility = (panelId: string) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isVisible: !panel.isVisible } : panel
    );
    
    // Sauvegarde automatique après changement de visibilité
    savePanels(updatedPanels);
  };

  // Basculer l'état collapsed d'un panel
  const togglePanelCollapsed = (panelId: string) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, isCollapsed: !panel.isCollapsed } : panel
    );
    
    // Sauvegarde automatique après changement d'état collapsed
    savePanels(updatedPanels);
  };


  // Mettre à jour la taille d'un panel
  const updatePanelSize = (panelId: string, size: { width: number; height: number }) => {
    const updatedPanels = panels.map(panel =>
      panel.id === panelId ? { ...panel, size } : panel
    );
    
    // Sauvegarde automatique après changement de taille
    savePanels(updatedPanels);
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
      
      
      {/* Top Control Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-cyan-500/30 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">
              <span className="neon-cyan">Cry</span>
              <span className="neon-purple">Mimic</span>
            </h1>
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full pulse-glow"></span>
              <span className="text-gray-400">Wallets: {wallets.length}</span>
              <span className="text-gray-400">|</span>
              <span className="text-gray-400">Status: {isScanning ? '🔍 Scanning' : '✓ Ready'}</span>
            </div>
          </div>
          
        </div>
      </div>

     


      {/* Draggable Panels */}
      {panels.map(panel => (
        <DraggablePanel
          key={panel.id}
          title={panel.title}
          icon={panel.icon}
          defaultPosition={panel.position}
          defaultSize={panel.size}
          currentPosition={panel.position}
          currentSize={panel.size}
          isFreeMode={panel.isFreeMode || false}
          isVisible={panel.isVisible}
          isCollapsed={panel.isCollapsed}
          zIndex={panelZIndex[panel.id] || 10}
          isActive={activePanel === panel.id}
          autoSize={panel.id !== 'wallet-dashboard'} // Auto-size pour tous sauf dashboard
          minHeight={200}
          maxHeight={600}
          onPositionChange={(pos) => updatePanelPosition(panel.id, pos)}
          onSizeChange={(size) => updatePanelSize(panel.id, size)}
          onVisibilityChange={(isVisible) => {
            const updatedPanels = panels.map(p =>
              p.id === panel.id ? { ...p, isVisible } : p
            );
            savePanels(updatedPanels);
          }}
          onCollapsedChange={(isCollapsed) => {
            const updatedPanels = panels.map(p =>
              p.id === panel.id ? { ...p, isCollapsed } : p
            );
            savePanels(updatedPanels);
          }}
          onFocus={() => handlePanelFocus(panel.id)}
          onDragStart={() => handlePanelDragStart(panel.id)}
          onDragEnd={() => handlePanelDragEnd(panel.id)}
          onToggleFreeMode={() => togglePanelFreeMode(panel.id)}
          className="border-glow-cyan"
        >
          {renderComponent(panel.component)}
        </DraggablePanel>
      ))}

      {/* Panel Control Menu - Bottom Right */}
      <div className="fixed bottom-6 right-6 z-50 bg-gray-900/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-cyan-400 font-semibold text-sm">Panels</span>
          <div className="text-xs text-gray-400">
            <span className="text-green-400">{panels.filter(p => p.isVisible).length}/{panels.length}</span>
            <span className="ml-1">👁️</span>
          </div>
        </div>
        
        {/* Panel icons en ligne horizontale */}
        <div className="flex gap-2">
          {panels.map(panel => (
            <button
              key={panel.id}
              onClick={() => togglePanelVisibility(panel.id)}
              className={`w-10 h-10 rounded-lg text-lg transition-all duration-200 flex items-center justify-center ${
                panel.isVisible
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600 border border-gray-600/30'
              }`}
              title={`${panel.isVisible ? 'Masquer' : 'Afficher'} ${panel.title}`}
            >
              {panel.icon}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
