import React from 'react';
import { PlantForecastResult } from '../types';
import { 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Droplet, 
  Sun, 
  ShieldAlert, 
  Leaf, 
  BookOpen, 
  ChevronRight,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';

interface ForecastResultsProps {
  forecast: PlantForecastResult;
  isSimulated: boolean;
}

export const ForecastResults: React.FC<ForecastResultsProps> = ({ forecast, isSimulated }) => {
  const isGood = forecast.isGoodTimeToSow === 'SI';
  const isCaution = forecast.isGoodTimeToSow === 'PRECAUCION';

  // Config based on status
  const statusConfig = {
    SI: {
      colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      badgeClass: 'bg-emerald-600 text-white',
      label: 'Momento Propicio para Sembrar',
      description: 'Condiciones sumamente favorables. La planta responderá con una alta tasa de germinación y fuerte arraigo.',
      Icon: CheckCircle
    },
    PRECAUCION: {
      colorClass: 'text-amber-700 bg-amber-50 border-amber-200',
      badgeClass: 'bg-amber-500 text-white',
      label: 'Proceder con Cautela',
      description: 'Condiciones marginales o variables. Puede sembrar en semilleros controlados de interior o añadiendo protecciones extras.',
      Icon: AlertTriangle
    },
    NO: {
      colorClass: 'text-rose-700 bg-rose-50 border-rose-200',
      badgeClass: 'bg-rose-600 text-white',
      label: 'Época de Evitar Siembra',
      description: 'Condiciones severas o fases agrícolas adversas. Se recomienda esperar u orientar esfuerzos a la fertilización y deshierbe.',
      Icon: XCircle
    }
  }[forecast.isGoodTimeToSow || 'PRECAUCION'];

  const StatusIcon = statusConfig.Icon;

  return (
    <div className="space-y-6">
      
      {/* Sowing Traffic Light Banner */}
      <div 
        id="forecast-traffic-light"
        className={`rounded-3xl p-6 border transition-all ${statusConfig.colorClass} shadow-sm relative overflow-hidden`}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex gap-4 items-start">
            <div className={`p-3 rounded-2xl ${isGood ? 'bg-emerald-600 text-white' : isCaution ? 'bg-amber-500 text-white' : 'bg-rose-600 text-white'}`}>
              <StatusIcon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full ${statusConfig.badgeClass}`}>
                  {forecast.isGoodTimeToSow}
                </span>
                
                {isSimulated && (
                  <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-sans font-medium flex items-center gap-1">
                    <BrainCircuit className="w-3 h-3 text-emerald-800" />
                    Bio-Simulado
                  </span>
                )}
                {!isSimulated && (
                  <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Oráculo IA
                  </span>
                )}

              </div>
              <h2 className="font-sans font-black text-2xl mt-1.5 leading-tight text-gray-900">
                {forecast.title}
              </h2>
              <p className="text-xs text-gray-700 mt-2 leading-relaxed max-w-xl">
                {forecast.reason}
              </p>
            </div>
          </div>

          {/* Sowing Score Metric Ring */}
          <div className="flex items-center gap-3 bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-white/40 self-start md:self-auto shrink-0 shadow-xs">
            <div className="relative flex items-center justify-center">
              {/* Radial Score gauge */}
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="28" className="stroke-gray-100 fill-none" strokeWidth="6" />
                <circle 
                  cx="32" 
                  cy="32" 
                  r="28" 
                  className={`fill-none transition-all duration-1000 ${
                    isGood ? 'stroke-emerald-600' : isCaution ? 'stroke-amber-500' : 'stroke-rose-600'
                  }`} 
                  strokeWidth="6" 
                  strokeDasharray={2 * Math.PI * 28}
                  strokeDashoffset={2 * Math.PI * 28 * (1 - (forecast.score || 0) / 100)}
                />
              </svg>
              <span className="absolute text-base font-extrabold text-gray-900 tracking-tight font-mono">
                {forecast.score}%
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Viabilidad</p>
              <p className="text-sm font-black text-gray-800 leading-none mt-1">Sustrato & Luna</p>
            </div>
          </div>
        </div>

        {/* Dynamic decorative organic shapes */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-6 translate-x-6 text-9xl font-bold">
          🌿
        </div>
      </div>

      {/* 3 Grid Compatibility items */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Lunar Factor */}
        <div className="bg-slate-50 border border-gray-150 rounded-2xl p-5 hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between gap-2.5 mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Factor Lunar</span>
            <span className="text-xl">🌙</span>
          </div>
          <h4 className="font-bold text-sm text-gray-800 mb-1">Biodinámica Tradicional</h4>
          <p className="text-xs text-gray-600 leading-relaxed pr-1 font-sans">
            {forecast.lunarImpactDescription}
          </p>
        </div>

        {/* Climate Temperature Factor */}
        <div className="bg-slate-50 border border-gray-150 rounded-2xl p-5 hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between gap-2.5 mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Compatibilidad Térmica</span>
            <span className="text-xl">🌡️</span>
          </div>
          <h4 className="font-bold text-sm text-gray-800 mb-1">Presión Calor / Frío</h4>
          <p className="text-xs text-gray-600 leading-relaxed pr-1 font-sans">
            {forecast.temperatureCompatibility}
          </p>
        </div>

        {/* Climate Humidity Factor */}
        <div className="bg-slate-50 border border-gray-150 rounded-2xl p-5 hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between gap-2.5 mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Condición Hídrica</span>
            <span className="text-xl">💧</span>
          </div>
          <h4 className="font-bold text-sm text-gray-800 mb-1">Riesgos Planta & Raíz</h4>
          <p className="text-xs text-gray-600 leading-relaxed pr-1 font-sans">
            {forecast.humidityCompatibility}
          </p>
        </div>

      </div>

      {/* 4 Quadrants: Urgent Botanical Sowing Care */}
      <div>
        <h3 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-800" />
          Guía de Cuidado Inmediato de Siembra
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Watering card */}
          <div className="bg-white border border-gray-150 rounded-2xl p-4.5 flex gap-4 items-start shadow-xs">
            <div className="p-2.5 bg-blue-50 text-blue-800 rounded-xl">
              <Droplet className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Riego Recomendado</h4>
              <p className="text-xs text-gray-700 font-medium mt-1 leading-relaxed">{forecast.gardeningActions.watering}</p>
            </div>
          </div>

          {/* Sunlight Exposure card */}
          <div className="bg-white border border-gray-150 rounded-2xl p-4.5 flex gap-4 items-start shadow-xs">
            <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Exposición Lumínica</h4>
              <p className="text-xs text-gray-700 font-medium mt-1 leading-relaxed">{forecast.gardeningActions.sunExposure}</p>
            </div>
          </div>

          {/* Frost/Heat Protection card */}
          <div className="bg-white border border-gray-150 rounded-2xl p-4.5 flex gap-4 items-start shadow-xs">
            <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Protección & Refugio</h4>
              <p className="text-xs text-gray-700 font-medium mt-1 leading-relaxed">{forecast.gardeningActions.protection}</p>
            </div>
          </div>

          {/* Organic Fertilizers card */}
          <div className="bg-white border border-gray-150 rounded-2xl p-4.5 flex gap-4 items-start shadow-xs">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Nutrición & Sustrato</h4>
              <p className="text-xs text-gray-700 font-medium mt-1 leading-relaxed">{forecast.gardeningActions.fertilizer}</p>
            </div>
          </div>

        </div>
      </div>

      {/* 5-Day Weekly Evolution Bar Chart (D3 inspired custom React representation) */}
      <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-xs">
        <h3 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider mb-4 flex items-center justify-between">
          <span>Biorritmo de Siembra: Próximos 5 Periodos</span>
          <span className="text-[10px] text-gray-400 font-sans tracking-normal font-normal">Cambios según microclima</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {forecast.weeklyOutlook.map((dayData, idx) => {
            const index = dayData.sowIndex || 0;
            const barGood = index >= 75;
            const barCaution = index >= 40 && index < 75;

            return (
              <div 
                key={idx} 
                className={`border rounded-2xl p-4 flex sm:flex-col justify-between items-center gap-3 transition-all ${
                  barGood 
                    ? 'bg-emerald-50/40 border-emerald-100 hover:bg-emerald-50' 
                    : barCaution 
                      ? 'bg-amber-50/40 border-amber-100 hover:bg-amber-50' 
                      : 'bg-rose-50/30 border-rose-100 hover:bg-rose-50/50'
                }`}
              >
                <div className="text-left sm:text-center w-full">
                  <span className="block text-[10px] text-gray-400 uppercase font-black">{dayData.day}</span>
                  <span className="block text-xs font-bold text-gray-800 truncate mt-0.5" title={dayData.condition}>
                    {dayData.condition}
                  </span>
                </div>

                {/* Sowing evolution bar chart */}
                <div className="w-32 sm:w-full h-8 sm:h-24 bg-gray-100 rounded-xl overflow-hidden relative flex flex-col justify-end items-center px-1">
                  {/* Fill progress */}
                  <div 
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      barGood ? 'bg-emerald-600' : barCaution ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ height: `${index}%` }}
                  />
                  {/* Index badge floating inside/above item */}
                  <span className="absolute bottom-1.5 text-[11px] font-mono font-bold text-white shadow-xs bg-black/30 px-1.5 py-0.2 rounded">
                    {index}%
                  </span>
                </div>

                <div className="text-right sm:text-center w-full">
                  <p className="text-[10px] text-gray-500 italic leading-snug line-clamp-2">
                    {dayData.recommendation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Parchment scroll for Ancient Folklore Fact */}
      <div className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 text-amber-200 pointer-events-none text-2xl select-none">
          📜
        </div>
        <div className="flex gap-3 items-start relative z-10">
          <BookOpen className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-amber-800 uppercase tracking-widest">Secretos del Herborista Ancestral</h4>
            <p className="text-xs text-amber-900 leading-relaxed mt-1 font-sans italic">
              "{forecast.botanicalFact}"
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
