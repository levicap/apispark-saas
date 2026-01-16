import React, { useState, useRef, useEffect } from 'react';
import Icon from '../AppIcon';

const DraggableModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  width = 'max-w-4xl',
  height = 'max-h-[90vh]',
  initialPosition = null 
}) => {
  const [position, setPosition] = useState(initialPosition || { x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const modalRef = useRef(null);
  const headerRef = useRef(null);

  // Center modal on mount if no initial position
  useEffect(() => {
    if (isOpen && !initialPosition && modalRef.current) {
      const rect = modalRef.current.getBoundingClientRect();
      setPosition({
        x: (window.innerWidth - rect.width) / 2,
        y: Math.max(40, (window.innerHeight - rect.height) / 2)
      });
    }
  }, [isOpen, initialPosition]);

  const handleMouseDown = (e) => {
    // Only start drag if clicking on the header
    if (!headerRef.current?.contains(e.target)) return;
    
    // Don't drag if clicking on close button
    if (e.target.closest('button')) return;

    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;

    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;

    // Keep modal within viewport bounds
    const rect = modalRef.current?.getBoundingClientRect();
    const maxX = window.innerWidth - (rect?.width || 0);
    const maxY = window.innerHeight - (rect?.height || 0);

    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4">
      <div
        ref={modalRef}
        className={`bg-surface border border-border rounded-lg shadow-2xl w-full ${width} ${height} overflow-hidden flex flex-col ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: 'none'
        }}
      >
        {/* Draggable Header */}
        <div
          ref={headerRef}
          className={`flex items-center justify-between p-6 border-b border-border bg-muted/30 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name="Move" size={16} className="text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">{title}</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              Drag to move
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-muted rounded-lg"
          >
            <Icon name="X" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DraggableModal;
