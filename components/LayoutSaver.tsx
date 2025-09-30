'use client';

import { useState } from 'react';

interface LayoutSaverProps {
  onSaveLayout: (name: string) => void;
  onLoadLayout: (layoutData: any) => void;
  onDeleteLayout: (layoutId: string) => void;
}

interface SavedLayout {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  layout: any;
}

export default function LayoutSaver({ onSaveLayout, onLoadLayout, onDeleteLayout }: LayoutSaverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [savedLayouts, setSavedLayouts] = useState<SavedLayout[]>([]);
  const [saveName, setSaveName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Charger les layouts sauvegardés
  const loadSavedLayouts = () => {
    const saved = localStorage.getItem('crymimic-saved-layouts');
    if (saved) {
      try {
        setSavedLayouts(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading saved layouts:', error);
      }
    }
  };

  // Sauvegarder un layout
  const handleSaveLayout = async () => {
    if (!saveName.trim()) return;
    
    setIsSaving(true);
    try {
      const layoutData = {
        zones: JSON.parse(localStorage.getItem('crymimic-layout') || '[]'),
        panels: JSON.parse(localStorage.getItem('crymimic-panels') || '[]'),
      };
      
      const newLayout: SavedLayout = {
        id: Date.now().toString(),
        name: saveName,
        description: 'Layout personnalisé',
        createdAt: new Date().toISOString(),
        layout: layoutData,
      };
      
      const updatedLayouts = [...savedLayouts, newLayout];
      setSavedLayouts(updatedLayouts);
      localStorage.setItem('crymimic-saved-layouts', JSON.stringify(updatedLayouts));
      
      setSaveName('');
      setIsOpen(false);
    } catch (error) {
      console.error('Error saving layout:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Charger un layout
  const handleLoadLayout = (layout: SavedLayout) => {
    onLoadLayout(layout.layout);
    setIsOpen(false);
  };

  // Supprimer un layout
  const handleDeleteLayout = (layoutId: string) => {
    const updatedLayouts = savedLayouts.filter(l => l.id !== layoutId);
    setSavedLayouts(updatedLayouts);
    localStorage.setItem('crymimic-saved-layouts', JSON.stringify(updatedLayouts));
    onDeleteLayout(layoutId);
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          loadSavedLayouts();
          setIsOpen(!isOpen);
        }}
        className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm hover:bg-blue-500/30 transition-colors border border-blue-500/30"
      >
        💾 Save/Load
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-96 bg-gray-900/95 backdrop-blur-sm border border-blue-500/30 rounded-lg shadow-2xl z-50">
          <div className="p-4">
            <h3 className="text-blue-400 font-semibold mb-3">Layout Manager</h3>
            
            {/* Save Section */}
            <div className="mb-6 p-3 bg-gray-800/50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Sauvegarder Layout</h4>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Nom du layout..."
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 text-gray-300 rounded text-sm border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={handleSaveLayout}
                  disabled={!saveName.trim() || isSaving}
                  className="w-full px-3 py-2 bg-blue-500/20 text-blue-400 rounded text-sm hover:bg-blue-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? 'Sauvegarde...' : '💾 Sauvegarder'}
                </button>
              </div>
            </div>

            {/* Load Section */}
            <div>
              <h4 className="text-sm font-medium text-gray-300 mb-2">Layouts Sauvegardés</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {savedLayouts.length === 0 ? (
                  <div className="text-center text-gray-500 text-sm py-4">
                    Aucun layout sauvegardé
                  </div>
                ) : (
                  savedLayouts.map(layout => (
                    <div key={layout.id} className="flex items-center justify-between p-2 bg-gray-800/50 rounded hover:bg-gray-700/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-300 truncate">
                          {layout.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {layout.description}
                        </div>
                        <div className="text-xs text-gray-600">
                          {new Date(layout.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={() => handleLoadLayout(layout)}
                          className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs hover:bg-green-500/30 transition-colors"
                          title="Load layout"
                        >
                          📂
                        </button>
                        <button
                          onClick={() => handleDeleteLayout(layout.id)}
                          className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30 transition-colors"
                          title="Delete layout"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
