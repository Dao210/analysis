import React, { useRef, useEffect } from 'react';
import { MemeText } from '../types';

interface MemeCanvasProps {
  imageSrc: string;
  texts: MemeText[];
  onTextUpdate: (id: string, newText: Partial<MemeText>) => void;
  onRemoveText: (id: string) => void;
  canvasRef: React.RefObject<HTMLDivElement>;
}

export const MemeCanvas: React.FC<MemeCanvasProps> = ({ 
  imageSrc, 
  texts, 
  onTextUpdate,
  onRemoveText,
  canvasRef
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle dragging (simplified)
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onTextUpdate(id, { isDragging: true });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const draggingText = texts.find(t => t.isDragging);
    if (!draggingText || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    onTextUpdate(draggingText.id, { x, y });
  };

  const handleMouseUp = () => {
    const draggingText = texts.find(t => t.isDragging);
    if (draggingText) {
      onTextUpdate(draggingText.id, { isDragging: false });
    }
  };

  return (
    <div 
      className="relative w-full h-full bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center border border-slate-700 shadow-2xl"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div 
        ref={canvasRef}
        className="relative inline-block max-w-full max-h-[70vh]"
      >
        <img 
          ref={containerRef as any}
          src={imageSrc} 
          alt="Meme Canvas" 
          className="max-w-full max-h-[70vh] object-contain select-none pointer-events-none"
        />
        
        {texts.map((text) => (
          <div
            key={text.id}
            style={{
              left: `${text.x}%`,
              top: `${text.y}%`,
              transform: 'translate(-50%, -50%)',
              color: text.color,
              fontSize: `${text.fontSize}px`,
              cursor: 'move',
            }}
            className="absolute meme-text font-bold uppercase text-center leading-tight whitespace-pre-wrap select-none hover:ring-2 ring-purple-500 rounded p-1 group z-10"
            onMouseDown={(e) => handleMouseDown(e, text.id)}
          >
            {text.content}
            <button 
              onClick={(e) => { e.stopPropagation(); onRemoveText(text.id); }}
              className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
