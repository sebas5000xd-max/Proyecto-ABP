import React from 'react';
import { WeatherCondition } from '../types';
import { LUNAR_PHASES } from '../data';
import { Thermometer, Droplets, Sun, Cloud, CloudRain, MapPin, Sparkles } from 'lucide-react';

interface WeatherSelectorsProps {
  condition: WeatherCondition;
  onChange: (updates: Partial<WeatherCondition>) => void;
}

const sunlightConfigs = [
  { id: 'Muy soleado', label: 'Soleado', icon: Sun, color: 'text-amber-500 bg-amber-50 border-amber-200' },
  { id: 'Parcialmente nublado', label: 'Parcial', icon: Cloud, color: 'text-sky-600 bg-sky-50 border-sky-100' },
  { id: 'Nublado', label: 'Nublado', icon: Cloud, color: 'text-gray-500 bg-gray-50 border-gray-200' },
  { id: 'Lluvioso', label: 'Lluvioso', icon: CloudRain, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
] as const;

export const WeatherSelectors: React.FC<WeatherSelectorsProps> = ({ condition, onChange }) => {
  
  // Custom presets for easy testing
  const applyPreset = (preset: 'primavera' | 'desierto' | 'invierno' | 'tropico') => {
    switch (preset) {
      case 'primavera':
        onChange({ temperature: 19, humidity: 55, sunlight: 'Parcialmente nublado' });
        break;
      case 'desierto':
        onChange({ temperature: 34, humidity: 20, sunlight: 'Muy soleado' });
        break;
      case 'invierno':
        onChange({ temperature: 5, humidity: 80, sunlight: 'Nublado' });
        break;
      case 'tropico':
        onChange({ temperature: 28, humidity: 85, sunlight: 'Lluvioso' });
        break;
    }
  };

  const activeLunarPhase = LUNAR_PHASES.find(p => p.id === condition.lunarPhase) || LUNAR_PHASES[1];

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-150 shadow-sm space-y-6">
      
      {/* City Location */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-emerald-700" />
          Ciudad, Región o Microclima
        </label>
        <div className="relative">
          <input
            id="location-input"
            type="text"
            value={condition.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="Ej: Madrid, Sevilla, Huerto Balcón..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-250 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-gray-50/50"
          />
          <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Climate Presets */}
      <div>
        <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
          Ajustes Rápidos de Clima
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            id="preset-primavera"
            onClick={() => applyPreset('primavera')}
            className="text-[11px] py-1.5 px-1 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-100 text-emerald-800 rounded-lg transition-colors font-medium text-center"
          >
            Spring 🌱
          </button>
          <button
            id="preset-desierto"
            onClick={() => applyPreset('desierto')}
            className="text-[11px] py-1.5 px-1 bg-amber-50 hover:bg-amber-100/70 border border-amber-100 text-amber-800 rounded-lg transition-colors font-medium text-center"
          >
            Desert ☀️
          </button>
          <button
            id="preset-invierno"
            onClick={() => applyPreset('invierno')}
            className="text-[11px] py-1.5 px-1 bg-blue-50 hover:bg-blue-100/70 border border-blue-100 text-blue-800 rounded-lg transition-colors font-medium text-center"
          >
            Winter ❄️
          </button>
          <button
            id="preset-tropico"
            onClick={() => applyPreset('tropico')}
            className="text-[11px] py-1.5 px-1 bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-100 text-indigo-800 rounded-lg transition-colors font-medium text-center"
          >
            Tropic 🌧️
          </button>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* 2 Sliders Side-by-Side or Stacked */}
      <div className="space-y-4">
        {/* Temperature */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-rose-500" />
              Temperatura Ambiente
            </label>
            <span className="font-mono text-sm font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-lg">
              {condition.temperature} °C
            </span>
          </div>
          <input
            id="temp-slider"
            type="range"
            min="-5"
            max="45"
            value={condition.temperature}
            onChange={(e) => onChange({ temperature: Number(e.target.value) })}
            className="w-full h-2 rounded-lg bg-gray-200 appearance-none cursor-pointer accent-emerald-700"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-medium px-1 mt-1">
            <span>Helada (-5°C)</span>
            <span>Templado (20°C)</span>
            <span>Canícula (45°C)</span>
          </div>
        </div>

        {/* Humidity */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-blue-500" />
              Humedad del Suelo / Aire
            </label>
            <span className="font-mono text-sm font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-lg">
              {condition.humidity} %
            </span>
          </div>
          <input
            id="humidity-slider"
            type="range"
            min="10"
            max="100"
            value={condition.humidity}
            onChange={(e) => onChange({ humidity: Number(e.target.value) })}
            className="w-full h-2 rounded-lg bg-gray-200 appearance-none cursor-pointer accent-emerald-700"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-medium px-1 mt-1">
            <span>Árido (10%)</span>
            <span>Óptimo (55%)</span>
            <span>Saturado (100%)</span>
          </div>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Sunlight Selectors */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Brillo Solar y Clima Actual
        </label>
        <div className="grid grid-cols-4 gap-2">
          {sunlightConfigs.map((cfg) => {
            const SunlightIcon = cfg.icon;
            const isActive = condition.sunlight === cfg.id;
            return (
              <button
                id={`sunlight-btn-${cfg.id.replace(/\s+/g, '')}`}
                key={cfg.id}
                onClick={() => onChange({ sunlight: cfg.id })}
                className={`py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                  isActive
                    ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm scale-[1.03]'
                    : `bg-white hover:bg-gray-50 border-gray-200 text-gray-700`
                }`}
              >
                <SunlightIcon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                <span className="text-[10px] font-medium leading-none">{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Lunar Selector Wheel */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Fase Lunar Seleccionada
        </label>
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {LUNAR_PHASES.map((phase) => {
            const isActive = condition.lunarPhase === phase.id;
            return (
              <button
                id={`lunar-btn-${phase.id}`}
                key={phase.id}
                onClick={() => onChange({ lunarPhase: phase.id as any })}
                className={`py-2 rounded-xl border text-center transition-all ${
                  isActive
                    ? 'bg-emerald-950 text-white border-emerald-950 ring-2 ring-emerald-600'
                    : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                }`}
                title={phase.name}
              >
                <div className="text-lg leading-none">{phase.icon}</div>
                <div className="text-[9px] mt-0.5 truncate px-1">{phase.name}</div>
              </button>
            );
          })}
        </div>
        
        {/* Active Lunar Description banner */}
        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 flex gap-2.5 items-start">
          <span className="text-2xl mt-0.5">{activeLunarPhase.icon}</span>
          <div>
            <h4 className="text-xs font-bold text-emerald-950">{activeLunarPhase.name}</h4>
            <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">
              {activeLunarPhase.description}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
