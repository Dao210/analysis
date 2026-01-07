import React from 'react';
import { Template } from '../types';

interface TemplateSelectorProps {
  onSelect: (url: string) => void;
}

const TEMPLATES: Template[] = [
  { id: '1', name: 'Confused Cat', url: 'https://picsum.photos/seed/catmeme/500/500' },
  { id: '2', name: 'Success Kid', url: 'https://picsum.photos/seed/success/500/500' },
  { id: '3', name: 'Distracted', url: 'https://picsum.photos/seed/distracted/500/500' },
  { id: '4', name: 'Thinking', url: 'https://picsum.photos/seed/thinking/500/500' },
  { id: '5', name: 'Dog', url: 'https://picsum.photos/seed/doge/500/500' },
  { id: '6', name: 'Tech', url: 'https://picsum.photos/seed/tech/500/500' },
];

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onSelect }) => {
  
  const handleSelect = async (url: string) => {
    // Convert URL to base64 to avoid CORS issues in canvas later
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onSelect(reader.result);
        }
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error("Failed to load template", e);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          onClick={() => handleSelect(t.url)}
          className="relative group overflow-hidden rounded-xl border border-slate-700 hover:border-purple-500 transition-all duration-300"
        >
          <img 
            src={t.url} 
            alt={t.name} 
            className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <span className="text-white font-bold text-sm">Use Template</span>
          </div>
        </button>
      ))}
    </div>
  );
};
