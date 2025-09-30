'use client';

import { useEffect, useState } from 'react';

interface PlacementGuideProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function PlacementGuide({ isVisible, onClose }: PlacementGuideProps) {
  const [currentTip, setCurrentTip] = useState(0);

  const tips = [
    {
      title: '🎯 Placement Optimal',
      content: 'Placez le Dashboard au centre, les contrôles sur les côtés',
      example: 'Dashboard: centre | Scanner: gauche | Discovery: droite'
    },
    {
      title: '📐 Zones de Drop',
      content: 'Les zones de drop vous aident à aligner les panels',
      example: 'Activez le mode édition pour voir les zones'
    },
    {
      title: '⚡ Raccourcis',
      content: 'Utilisez les raccourcis clavier pour une navigation rapide',
      example: 'Ctrl+E: édition | Ctrl+1-4: panels | Double-clic: replier'
    },
    {
      title: '💾 Sauvegarde',
      content: 'Vos layouts sont automatiquement sauvegardés',
      example: 'Créez des layouts personnalisés pour différents workflows'
    },
    {
      title: '🔧 Personnalisation',
      content: 'Redimensionnez et déplacez selon vos besoins',
      example: 'Drag: déplacer | Coin: redimensionner | Header: double-clic'
    }
  ];

  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setCurrentTip(prev => (prev + 1) % tips.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isVisible, tips.length]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-900/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-2xl max-w-2xl w-full mx-4">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-cyan-400">Guide de Placement</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors text-2xl"
            >
              ✕
            </button>
          </div>

          {/* Current Tip */}
          <div className="mb-6 p-4 bg-gray-800/50 rounded-lg border border-cyan-500/20">
            <h3 className="text-lg font-semibold text-cyan-300 mb-2">
              {tips[currentTip].title}
            </h3>
            <p className="text-gray-300 mb-2">
              {tips[currentTip].content}
            </p>
            <div className="text-sm text-cyan-400 font-mono">
              💡 {tips[currentTip].example}
            </div>
          </div>

          {/* All Tips */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-purple-400 mb-3">Tous les Conseils</h4>
            {tips.map((tip, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg transition-colors cursor-pointer ${
                  index === currentTip
                    ? 'bg-cyan-500/20 border border-cyan-500/40'
                    : 'bg-gray-800/30 hover:bg-gray-700/30'
                }`}
                onClick={() => setCurrentTip(index)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tip.title.split(' ')[0]}</span>
                  <div>
                    <div className="font-medium text-gray-300">{tip.title}</div>
                    <div className="text-sm text-gray-400">{tip.content}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 pt-4 border-t border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                💡 Astuce: Double-cliquez sur un header pour replier/déplier
              </div>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors"
              >
                Compris !
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
