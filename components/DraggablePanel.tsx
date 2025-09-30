'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface DraggablePanelProps {
  children: React.ReactNode;
  title: string;
  icon: string;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  currentPosition?: { x: number; y: number };
  currentSize?: { width: number; height: number };
  isCollapsible?: boolean;
  className?: string;
  zIndex?: number;
  isActive?: boolean;
  isFreeMode?: boolean;
  autoSize?: boolean;
  minHeight?: number;
  maxHeight?: number;
  isVisible?: boolean;
  isCollapsed?: boolean;
  onPositionChange?: (position: { x: number; y: number }) => void;
  onSizeChange?: (size: { width: number; height: number }) => void;
  onVisibilityChange?: (isVisible: boolean) => void;
  onCollapsedChange?: (isCollapsed: boolean) => void;
  onFocus?: () => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onToggleFreeMode?: () => void;
}

export default function DraggablePanel({
  children,
  title,
  icon,
  defaultPosition = { x: 0, y: 0 },
  defaultSize = { width: 400, height: 500 },
  currentPosition,
  currentSize,
  isCollapsible = true,
  className = '',
  zIndex = 10,
  isActive = false,
  isFreeMode = false,
  autoSize = false,
  minHeight = 200,
  maxHeight = 800,
  isVisible = true,
  isCollapsed = false,
  onPositionChange,
  onSizeChange,
  onVisibilityChange,
  onCollapsedChange,
  onFocus,
  onDragStart,
  onDragEnd,
  onToggleFreeMode,
}: DraggablePanelProps) {
  const [position, setPosition] = useState(defaultPosition);
  const [size, setSize] = useState(defaultSize);
  const [localIsCollapsed, setLocalIsCollapsed] = useState(isCollapsed);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isSnapping, setIsSnapping] = useState(false);
  const [isClosed, setIsClosed] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isUpdatingFromExternal = useRef(false);
  const onVisibilityChangeRef = useRef(onVisibilityChange);
  onVisibilityChangeRef.current = onVisibilityChange;

  // Synchroniser avec les props externes
  useEffect(() => {
    if (currentPosition && !isUpdatingFromExternal.current) {
      setPosition(currentPosition);
    }
  }, [currentPosition]);

  useEffect(() => {
    if (currentSize && !isUpdatingFromExternal.current) {
      setSize(currentSize);
    }
  }, [currentSize]);

  // Synchroniser l'état de fermeture avec la prop isVisible
  useEffect(() => {
    if (isVisible === false) {
      setIsClosed(true);
    } else if (isVisible === true) {
      setIsClosed(false);
    }
  }, [isVisible]);

  // Synchroniser l'état collapsed avec la prop externe
  useEffect(() => {
    setLocalIsCollapsed(isCollapsed);
  }, [isCollapsed]);

  // Auto-sizing logic avec ref pour éviter les boucles
  const onSizeChangeRef = useRef(onSizeChange);
  onSizeChangeRef.current = onSizeChange;
  
  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;

  useLayoutEffect(() => {
    if (!autoSize || !contentRef.current || localIsCollapsed) return;

    let isCalculating = false;

    const calculateSize = () => {
      if (isCalculating || !contentRef.current) return;
      
      isCalculating = true;
      
      // Calculer la hauteur du contenu en prenant en compte le scroll
      const contentElement = contentRef.current.querySelector('div');
      const contentHeight = contentElement ? contentElement.scrollHeight : contentRef.current.scrollHeight;
      const headerHeight = 60; // Header height
      const padding = 32; // Panel padding (16px * 2)
      const newHeight = Math.max(minHeight, Math.min(maxHeight, contentHeight + headerHeight + padding));
      
      setSize(prevSize => {
        // Vérifier si la taille a vraiment changé pour éviter les boucles
        if (Math.abs(newHeight - prevSize.height) > 5) {
          const newSize = { width: prevSize.width, height: newHeight };
          // Délayer l'appel onSizeChange pour éviter le setState pendant le render
          setTimeout(() => {
            onSizeChangeRef.current?.(newSize);
          }, 0);
          return newSize;
        }
        return prevSize;
      });
      
      setTimeout(() => { isCalculating = false; }, 50);
    };

    const resizeObserver = new ResizeObserver(calculateSize);
    resizeObserver.observe(contentRef.current);

    // Initial size calculation avec un délai
    const timeoutId = setTimeout(calculateSize, 100);

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeoutId);
    };
  }, [autoSize, localIsCollapsed, minHeight, maxHeight]);

  // Fonction de snap-to-grid pour un alignement fluide
  const snapToGrid = useCallback((pos: { x: number; y: number }, gridSize: number = 20) => {
    return {
      x: Math.round(pos.x / gridSize) * gridSize,
      y: Math.round(pos.y / gridSize) * gridSize,
    };
  }, []);

  // Gestion du drag optimisée
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target !== headerRef.current && !headerRef.current?.contains(e.target as Node)) return;
    
    // Mettre le panel en avant-plan
    onFocus?.();
    
    setIsDragging(true);
    onDragStart?.();
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  // Gestion du double-clic sur le header
  const handleHeaderDoubleClick = () => {
    if (isCollapsible) {
      const newCollapsedState = !localIsCollapsed;
      setLocalIsCollapsed(newCollapsedState);
      onCollapsedChange?.(newCollapsedState);
    }
  };

  // Effet pour le drag optimisé
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const rawPosition = {
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        };
        
        // Limiter aux bords de l'écran avec marges
        const margin = 20;
        const navbarHeight = 80;
        const maxX = window.innerWidth - size.width - margin;
        const maxY = window.innerHeight - (localIsCollapsed ? 60 : size.height) - margin;
        
        const constrainedPosition = {
          x: Math.max(margin, Math.min(rawPosition.x, maxX)),
          y: Math.max(navbarHeight + margin, Math.min(rawPosition.y, maxY)),
        };
        
        // Appliquer le snap-to-grid pour un alignement fluide
        const snappedPosition = snapToGrid(constrainedPosition);
        
        setPosition(prevPosition => {
          // Éviter les mises à jour inutiles
          if (Math.abs(prevPosition.x - snappedPosition.x) < 1 && 
              Math.abs(prevPosition.y - snappedPosition.y) < 1) {
            return prevPosition;
          }
          
          // Marquer qu'on met à jour depuis le drag pour éviter la boucle
          isUpdatingFromExternal.current = true;
          
          // Délayer l'appel onPositionChange pour éviter les boucles infinies
          setTimeout(() => {
            onPositionChangeRef.current?.(snappedPosition);
            // Réinitialiser le flag après un court délai
            setTimeout(() => {
              isUpdatingFromExternal.current = false;
            }, 50);
          }, 0);
          
          return snappedPosition;
        });
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        setIsSnapping(true);
        onDragEnd?.();
        
        // Animation de snap finale
        setTimeout(() => {
          setIsSnapping(false);
        }, 150);
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, size, localIsCollapsed, snapToGrid]);

  // Ne pas rendre le panel s'il est fermé
  if (isClosed) {
    return null;
  }

  return (
    <div
      ref={panelRef}
      className={`fixed bg-gray-900/95 backdrop-blur-sm border rounded-lg shadow-2xl panel-enter ${className} ${
        isActive 
          ? 'border-cyan-400/40' 
          : isFreeMode 
            ? 'border-yellow-500/40' 
            : 'border-cyan-500/20'
      } ${isDragging ? 'panel-drag-transition' : ''} ${isSnapping ? 'panel-snap-transition' : ''}`}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: localIsCollapsed ? 60 : size.height,
        zIndex: zIndex,
        transition: isDragging ? 'none' : isSnapping ? 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'all 0.3s ease',
        transform: isDragging ? 'scale(1.02) translateY(-2px)' : 'scale(1) translateY(0)',
      }}
      onClick={onFocus}
    >
      {/* Header */}
      <div
        ref={headerRef}
        className={`flex items-center justify-between p-4 cursor-move select-none ${
          !localIsCollapsed ? 'border-b border-cyan-500/20' : ''
        }${
          isActive 
            ? 'bg-cyan-500/5' 
            : ''
        }`}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleHeaderDoubleClick}
        title="Double-click to toggle"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{icon}</span>
          <h3 className={`text-lg font-semibold ${isActive ? 'text-cyan-300' : 'text-cyan-400'}`}>
            {title}
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleFreeMode}
            className={`transition-colors p-1 ${
              isFreeMode 
                ? 'text-yellow-400 hover:text-yellow-300' 
                : 'text-gray-400 hover:text-yellow-400'
            }`}
            title={isFreeMode ? 'Mode Libre (désactiver)' : 'Mode Libre (activer)'}
          >
            {isFreeMode ? '🆓' : '🔒'}
          </button>
          {isCollapsible && (
            <button
              onClick={() => {
                const newCollapsedState = !localIsCollapsed;
                setLocalIsCollapsed(newCollapsedState);
                onCollapsedChange?.(newCollapsedState);
              }}
              className="text-gray-400 hover:text-cyan-400 transition-colors p-1"
              title={localIsCollapsed ? 'Expand' : 'Collapse'}
            >
              {localIsCollapsed ? '▼' : '▲'}
            </button>
          )}
          <button
            onClick={() => {
              setIsClosed(true);
              onVisibilityChangeRef.current?.(false);
            }}
            className="text-gray-400 hover:text-red-400 transition-colors p-1"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Content */}
      {!localIsCollapsed && (
        <div 
          ref={contentRef}
          className="overflow-y-auto overflow-x-hidden"
          style={{ 
            height: size.height - 60,
            minHeight: 200,
            maxHeight: size.height - 60
          }}
        >
          <div className="p-4">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
