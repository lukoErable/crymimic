'use client';

import { useEffect, useState } from 'react';

interface KeyboardShortcutsProps {
  onToggleEditMode: () => void;
  onResetLayout: () => void;
  onTogglePanel: (panelId: string) => void;
  panels: Array<{ id: string; title: string; isVisible: boolean }>;
}

export default function KeyboardShortcuts({
  onToggleEditMode,
  onResetLayout,
  onTogglePanel,
  panels,
}: KeyboardShortcutsProps) {
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignorer si on est dans un input
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Ctrl/Cmd + E : Toggle edit mode
      if ((event.ctrlKey || event.metaKey) && event.key === 'e') {
        event.preventDefault();
        onToggleEditMode();
      }

      // Ctrl/Cmd + R : Reset layout
      if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
        event.preventDefault();
        onResetLayout();
      }

      // Ctrl/Cmd + H : Toggle help
      if ((event.ctrlKey || event.metaKey) && event.key === 'h') {
        event.preventDefault();
        setShowHelp(!showHelp);
      }

      // Ctrl/Cmd + 1-4 : Toggle panels
      if ((event.ctrlKey || event.metaKey) && event.key >= '1' && event.key <= '4') {
        event.preventDefault();
        const panelIndex = parseInt(event.key) - 1;
        if (panels[panelIndex]) {
          onTogglePanel(panels[panelIndex].id);
        }
      }

      // Escape : Close help
      if (event.key === 'Escape') {
        setShowHelp(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onToggleEditMode, onResetLayout, onTogglePanel, panels, showHelp]);

  return (
    <>
      {/* Help Button */}
      <button
        onClick={() => setShowHelp(!showHelp)}
        className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors"
        title="Keyboard Shortcuts (Ctrl+H)"
      >
        ⌨️ Help
      </button>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-gray-900/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-2xl max-w-2xl w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-cyan-400">Keyboard Shortcuts</h2>
                <button
                  onClick={() => setShowHelp(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Layout Controls */}
                <div>
                  <h3 className="text-lg font-semibold text-purple-400 mb-3">Layout Controls</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Toggle Edit Mode</span>
                      <kbd className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm">Ctrl + E</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Reset Layout</span>
                      <kbd className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm">Ctrl + R</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Show Help</span>
                      <kbd className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm">Ctrl + H</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Close Help</span>
                      <kbd className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm">Esc</kbd>
                    </div>
                  </div>
                </div>

                {/* Panel Controls */}
                <div>
                  <h3 className="text-lg font-semibold text-green-400 mb-3">Panel Controls</h3>
                  <div className="space-y-2">
                    {panels.slice(0, 4).map((panel, index) => (
                      <div key={panel.id} className="flex items-center justify-between">
                        <span className="text-gray-300">Toggle {panel.title}</span>
                        <kbd className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-sm">
                          Ctrl + {index + 1}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Panel Actions */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-pink-400 mb-3">Panel Actions</h3>
                <div className="space-y-2 text-sm text-gray-300">
                  <div>• <strong>Drag</strong> panels by their header to move them</div>
                  <div>• <strong>Resize</strong> panels using the bottom-right corner</div>
                  <div>• <strong>Click</strong> ▲/▼ to collapse/expand panels</div>
                  <div>• <strong>Click</strong> ✕ to close panels</div>
                  <div>• <strong>Use</strong> panel controls to show/hide panels</div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-700">
                <div className="text-center text-sm text-gray-500">
                  <p>💡 Tip: Your layout is automatically saved and restored on reload</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
