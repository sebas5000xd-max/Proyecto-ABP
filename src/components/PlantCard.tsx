import React from 'react';
import { Plant } from '../types';
import { 
  Flower, 
  Leaf, 
  Sprout, 
  Compass, 
  Zap, 
  Sun, 
  Flame, 
  Activity,
  AlertCircle
} from 'lucide-react';

interface PlantCardProps {
  plant: Plant;
  isSelected: boolean;
  onSelect: () => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Flower,
  Leaf,
  Sprout,
  Compass,
  Zap,
  Sun,
  Flame,
  Activity,
};

export const PlantCard: React.FC<PlantCardProps> = ({ plant, isSelected, onSelect }) => {
  const IconComponent = iconMap[plant.iconName] || Sprout;

  const difficultyColors = {
    'Fácil': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'Medio': 'bg-amber-50 text-amber-700 border-amber-100',
    'Difícil': 'bg-rose-50 text-rose-700 border-rose-100',
  };

  return (
    <button
      id={`plant-btn-${plant.id}`}
      onClick={onSelect}
      className={`relative w-full text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-full group ${
        isSelected
          ? 'bg-emerald-800 text-white border-emerald-950 shadow-md ring-2 ring-emerald-600 ring-offset-2'
          : 'bg-white hover:bg-emerald-50/50 text-gray-800 border-gray-150 hover:border-emerald-200 hover:shadow-sm'
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className={`p-2.5 rounded-xl transition-colors duration-300 ${
            isSelected ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-800 group-hover:bg-emerald-100'
          }`}>
            <IconComponent className="w-6 h-6" />
          </div>
          <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
            isSelected ? 'bg-emerald-900 border-emerald-950 text-emerald-100' : difficultyColors[plant.difficulty]
          }`}>
            {plant.difficulty}
          </span>
        </div>

        <h3 className="font-sans font-bold text-lg leading-tight transition-colors">
          {plant.name}
        </h3>
        <p className={`font-mono text-xs italic mt-1 ${isSelected ? 'text-emerald-200' : 'text-gray-500'}`}>
          {plant.scientificName}
        </p>

        <p className={`text-xs mt-3 line-clamp-3 leading-relaxed ${isSelected ? 'text-emerald-100' : 'text-gray-600'}`}>
          {plant.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-dashed w-full flex flex-wrap gap-1.5 align-bottom">
        {plant.benefits.map((benefit, i) => (
          <span
            key={i}
            className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
              isSelected 
                ? 'bg-emerald-900/50 text-emerald-100' 
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {benefit}
          </span>
        ))}
      </div>
      
      {/* Small bullet indicator on card bottom-right for active focus */}
      {isSelected && (
        <span className="absolute bottom-3 right-3 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
        </span>
      )}
    </button>
  );
};
