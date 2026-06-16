import { useState, useEffect } from 'react';
import { MEDICINAL_PLANTS } from './data';
import { Plant, WeatherCondition, PlantForecastResult, OracleMessage } from './types';
import { PlantCard } from './components/PlantCard';
import { WeatherSelectors } from './components/WeatherSelectors';
import { ForecastResults } from './components/ForecastResults';
import { HerbalistChat } from './components/HerbalistChat';
import { 
  supabase, 
  SUPABASE_SQL_SCHEMA, 
  fetchSowingLogs, 
  deleteSowingLogs,
  saveSowingLog,
  saveChatMessage,
  fetchChatMessages,
  deleteChatMessages
} from './lib/supabase';
import { 
  Sprout, 
  Sparkles, 
  RefreshCw, 
  CloudSun, 
  HelpCircle, 
  Compass, 
  BookOpen,
  Calendar,
  Layers,
  ThermometerSun,
  History,
  CheckCircle2,
  Search,
  X,
  Database,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

export default function App() {
  // Initialize states with default values or localStorage for seamless persistence
  const [selectedPlantId, setSelectedPlantId] = useState<string>(() => {
    return localStorage.getItem('sowing_plant_id') || 'manzanilla';
  });

  const [searchQuery, setSearchQuery] = useState('');

  const [weatherCondition, setWeatherCondition] = useState<WeatherCondition>(() => {
    try {
      const saved = localStorage.getItem('sowing_weather');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      location: 'Huerto Urbano',
      temperature: 20,
      humidity: 55,
      sunlight: 'Parcialmente nublado',
      lunarPhase: 'FirstQuarter',
    };
  });

  const [forecast, setForecast] = useState<PlantForecastResult | null>(() => {
    try {
      const saved = localStorage.getItem('sowing_forecast');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  const [chatHistory, setChatHistory] = useState<OracleMessage[]>([]);

  // Supabase Syncing States
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'connected' | 'missing_schema' | 'error'>('checking');
  const [supabaseErrorMsg, setSupabaseErrorMsg] = useState<string | null>(null);
  const [showSqlSchema, setShowSqlSchema] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [sowingHistory, setSowingHistory] = useState<any[]>(() => {
    try {
      const local = localStorage.getItem('sowing_logs_local');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });

  const loadLogsFromSupabase = async () => {
    try {
      const { success, data, error, isSchemaMissing } = await fetchSowingLogs();
      if (success) {
        setSowingHistory(data || []);
        localStorage.setItem('sowing_logs_local', JSON.stringify(data || []));
      } else if (isSchemaMissing) {
        setSupabaseStatus('missing_schema');
      }
    } catch (e) {
      console.error('Error loading logs:', e);
    }
  };

  const checkSupabaseConnection = async () => {
    setSupabaseStatus('checking');
    setSupabaseErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('siembra_logs')
        .select('id')
        .limit(1);

      if (error) {
        console.warn('Supabase initial connection check:', error);
        if (error.code === '42P01') {
          setSupabaseStatus('missing_schema');
          setSupabaseErrorMsg('Las tablas necesarias no existen aún en tu proyecto de Supabase.');
        } else {
          setSupabaseStatus('error');
          setSupabaseErrorMsg(error.message);
        }
      } else {
        setSupabaseStatus('connected');
        // Load logs
        try {
          const { data: logsData } = await supabase
            .from('siembra_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20);
          if (logsData) {
            setSowingHistory(logsData);
            localStorage.setItem('sowing_logs_local', JSON.stringify(logsData));
          }
        } catch (e) {}
      }
    } catch (err: any) {
      setSupabaseStatus('error');
      setSupabaseErrorMsg(err.message || 'Error de conexión de red o configuraciones.');
    }
  };

  const handleClearLogs = async () => {
    try {
      localStorage.removeItem('sowing_logs_local');
      if (supabaseStatus === 'connected') {
        const { success, error } = await deleteSowingLogs();
        if (success) {
          setSowingHistory([]);
        } else {
          console.warn('No se pudo borrar remotamente, limpiando localmente:', error);
          setSowingHistory([]);
        }
      } else {
        setSowingHistory([]);
      }
    } catch (e) {
      setSowingHistory([]);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // Run Supabase connection checker on initial mount
  useEffect(() => {
    checkSupabaseConnection();
  }, []);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isChatPending, setIsChatPending] = useState(false);
  const [isSimulatedResponse, setIsSimulatedResponse] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  const activePlant = MEDICINAL_PLANTS.find(p => p.id === selectedPlantId) || MEDICINAL_PLANTS[0];

  // Filter plants based on search query
  const filteredPlants = MEDICINAL_PLANTS.filter((plant) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      plant.name.toLowerCase().includes(query) ||
      plant.scientificName.toLowerCase().includes(query) ||
      plant.description.toLowerCase().includes(query) ||
      plant.type.toLowerCase().includes(query) ||
      plant.benefits.some(benefit => benefit.toLowerCase().includes(query))
    );
  });

  // Save changes to local storage & load from Supabase if connected
  useEffect(() => {
    localStorage.setItem('sowing_plant_id', selectedPlantId);
  }, [selectedPlantId]);

  useEffect(() => {
    localStorage.setItem('sowing_weather', JSON.stringify(weatherCondition));
  }, [weatherCondition]);

  useEffect(() => {
    if (forecast) {
      localStorage.setItem('sowing_forecast', JSON.stringify(forecast));
    } else {
      localStorage.removeItem('sowing_forecast');
    }
  }, [forecast]);

  useEffect(() => {
    localStorage.setItem('sowing_chat', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Load chat history for the active plant from Supabase or fallback to localStorage
  useEffect(() => {
    const loadChatForActivePlant = async () => {
      if (supabaseStatus === 'connected') {
        try {
          const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('plant_id', activePlant.id)
            .order('created_at', { ascending: true });

          if (!error && data) {
            setChatHistory(data.map(item => ({
              sender: item.sender as 'user' | 'assistant',
              text: item.text,
              timestamp: item.timestamp
            })));
            return; // Skip loading from localStorage on success
          }
        } catch (e) {
          console.warn('Failed to load chat from Supabase, falling back to localStorage', e);
        }
      }

      // Local storage fallback per plant
      try {
        const saved = localStorage.getItem(`sowing_chat_${activePlant.id}`);
        if (saved) {
          setChatHistory(JSON.parse(saved));
        } else {
          setChatHistory([]);
        }
      } catch (e) {
        setChatHistory([]);
      }
    };

    loadChatForActivePlant();
  }, [selectedPlantId, supabaseStatus]);

  // Request prediction from AI Oracle API and Sync to Supabase
  const handleEvaluate = async () => {
    setIsEvaluating(true);
    setEvalError(null);
    try {
      const response = await fetch('/api/clima-siembra', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plantId: activePlant.id,
          plantName: activePlant.name,
          location: weatherCondition.location,
          temperature: weatherCondition.temperature,
          humidity: weatherCondition.humidity,
          sunlight: weatherCondition.sunlight,
          lunarPhase: weatherCondition.lunarPhase
        })
      });

      if (!response.ok) {
        throw new Error('No se pudo establecer comunicación con el oráculo botánico.');
      }

      const data = await response.json();
      if (data.result) {
        setForecast(data.result);
        setIsSimulatedResponse(!!data.simulated);

        // SYNC LOG WITH SUPABASE & LOCAL STORAGE FALLBACK
        const newLog = {
          id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).substring(2),
          created_at: new Date().toISOString(),
          plant_id: activePlant.id,
          plant_name: activePlant.name,
          location: weatherCondition.location,
          temperature: Number(weatherCondition.temperature),
          humidity: Number(weatherCondition.humidity),
          sunlight: weatherCondition.sunlight,
          lunar_phase: weatherCondition.lunarPhase,
          score: data.result.score,
          is_good_to_sow: data.result.isGoodTimeToSow,
          title: data.result.title,
          reason: data.result.reason,
          weekly_outlook: data.result.weeklyOutlook,
          gardening_actions: data.result.gardeningActions,
          botanical_fact: data.result.botanicalFact
        };

        // Guardar localmente para disponibilidad instantánea
        setSowingHistory(prev => {
          const updated = [newLog, ...prev.filter(l => l.plant_id !== activePlant.id || l.location !== weatherCondition.location)].slice(0, 20);
          localStorage.setItem('sowing_logs_local', JSON.stringify(updated));
          return updated;
        });

        if (supabaseStatus === 'connected') {
          try {
            await saveSowingLog({
              plant_id: activePlant.id,
              plant_name: activePlant.name,
              location: weatherCondition.location,
              temperature: Number(weatherCondition.temperature),
              humidity: Number(weatherCondition.humidity),
              sunlight: weatherCondition.sunlight,
              lunar_phase: weatherCondition.lunarPhase,
              score: data.result.score,
              is_good_to_sow: data.result.isGoodTimeToSow,
              title: data.result.title,
              reason: data.result.reason,
              weekly_outlook: data.result.weeklyOutlook,
              gardening_actions: data.result.gardeningActions,
              botanical_fact: data.result.botanicalFact
            });
            // Sincronizar desde la base de datos de ser posible
            loadLogsFromSupabase();
          } catch (e) {
            console.warn('Error uploading log to Supabase:', e);
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setEvalError(err.message || 'Error técnico desconocido');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Trigger evaluation on initial render if there wasn't one computed
  useEffect(() => {
    if (!forecast) {
      handleEvaluate();
    }
  }, [selectedPlantId]);

  // Advisor Chat Handler
  const handleSendChatMessage = async (msg: string) => {
    if (!msg.trim()) return;

    const userMsg: OracleMessage = {
      sender: 'user',
      text: msg,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setIsChatPending(true);

    // Save User Chat Message to Supabase if connected
    if (supabaseStatus === 'connected') {
      try {
        await saveChatMessage({
          sender: 'user',
          text: msg,
          timestamp: userMsg.timestamp,
          plant_id: activePlant.id
        });
      } catch (e) {
        console.warn('Error saving user chat to Supabase:', e);
      }
    }

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          history: newHistory,
          plantId: activePlant.name
        })
      });

      if (!res.ok) {
        throw new Error('Servidor botánico saturado.');
      }

      const data = await res.json();
      const assistantMsg: OracleMessage = {
        sender: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(current => {
        const next = [...current, assistantMsg];
        localStorage.setItem(`sowing_chat_${activePlant.id}`, JSON.stringify(next));
        return next;
      });

      // Save Assistant Response to Supabase if connected
      if (supabaseStatus === 'connected') {
        try {
          await saveChatMessage({
            sender: 'assistant',
            text: data.text,
            timestamp: assistantMsg.timestamp,
            plant_id: activePlant.id
          });
        } catch (e) {
          console.warn('Error saving assistant response to Supabase:', e);
        }
      }

    } catch (err: any) {
      console.error(err);
      const errorMsg: OracleMessage = {
        sender: 'assistant',
        text: 'Mis raíces se han entrelazado y he perdido la señal de la tierra. Intenta consultarme de nuevo en un instante.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(current => {
        const next = [...current, errorMsg];
        localStorage.setItem(`sowing_chat_${activePlant.id}`, JSON.stringify(next));
        return next;
      });
    } finally {
      setIsChatPending(false);
    }
  };

  const handleClearChat = async () => {
    setChatHistory([]);
    localStorage.removeItem(`sowing_chat_${activePlant.id}`);
    localStorage.removeItem('sowing_chat');
    
    if (supabaseStatus === 'connected') {
      try {
        await deleteChatMessages(activePlant.id);
      } catch (e) {
        console.warn('Error clearing chats in Supabase:', e);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-gray-800 antialiased selection:bg-emerald-200">
      
      {/* Visual Organic Background Shapes */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-50 rounded-full blur-3xl opacity-30 select-none pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-amber-50 rounded-full blur-3xl opacity-30 select-none pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 py-8 relative z-10">
        
        {/* Header Block */}
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-gray-200/80">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-900 border border-emerald-950 text-emerald-100 rounded-3xl shrink-0 shadow-md transform hover:rotate-3 transition-transform">
              <Sprout className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-900" />
                  Siembre Sabio
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                  Biodinámica & IA
                </span>
              </div>
              <h1 className="font-sans font-black text-3xl tracking-tight text-emerald-950 mt-1 leading-none">
                Planificador de Plantas Medicinales
              </h1>
              <p className="text-sm text-gray-500 mt-1.5 max-w-xl font-medium">
                Predicción climática e impacto de fases lunares para optimizar la germinación y el valor medicinal de tus hierbas de herbolaria.
              </p>
            </div>
          </div>

          <button
            id="global-evaluate-btn"
            onClick={handleEvaluate}
            disabled={isEvaluating}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm bg-emerald-900 hover:bg-emerald-950 text-white transition-all shadow-md focus:ring-4 focus:ring-emerald-200 hover:scale-[1.02] disabled:opacity-75 disabled:pointer-events-none shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
            {isEvaluating ? 'Interrogando al Oráculo...' : 'Actualizar Calificaciones'}
          </button>
        </header>

        {/* Informative Biodynamic Legend Box */}
        <div className="bg-emerald-50/40 border border-emerald-100/80 rounded-3xl p-5 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 hover:border-emerald-200 transition-colors">
          <div className="flex gap-3 items-start">
            <span className="text-xl">🌑</span>
            <div>
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Luna Nueva</h4>
              <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">La savia desciende. Cuidado de suelo, poda, fertilizar raíces, abono.</p>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-xl">🌓</span>
            <div>
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Luna Creciente</h4>
              <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">La savia sube. Ideal para sembrar plantas de hoja y tallos tiernos (Menta, Albahaca).</p>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-xl">🌕</span>
            <div>
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Luna Llena</h4>
              <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">Savia concentrada arriba. Cosecha óptima de parte medicinal aérea para mayor potencia.</p>
            </div>
          </div>
          <div className="flex gap-3 items-start">
            <span className="text-xl">🌗</span>
            <div>
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Luna Menguante</h4>
              <p className="text-[11px] text-emerald-800 leading-normal mt-0.5">Savia baja a raíces. Fase ideal para medicinales leñosas (Romero, Lavanda) y raíces.</p>
            </div>
          </div>
        </div>

        {/* Master App Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 5 COLUMNS: Plant Selection & Weather Simulator parameters */}
          <div className="lg:col-span-5 space-y-8">

            {/* Supabase Status and Management Panel */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-50 text-emerald-900 rounded-xl">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm text-emerald-950">Conexión a Supabase</h3>
                    <p className="text-[11px] text-gray-500">ID del Proyecto: <span className="font-mono font-bold">qrpqvoaxipiiqkxvgrmd</span></p>
                  </div>
                </div>
                
                {/* Status badge */}
                {supabaseStatus === 'checking' && (
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full animate-pulse flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Comprobando...
                  </span>
                )}
                {supabaseStatus === 'connected' && (
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-150 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-700" /> Sincronizado
                  </span>
                )}
                {supabaseStatus === 'missing_schema' && (
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-250 px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse">
                    <AlertCircle className="w-3.5 h-3.5" /> Tablas Pendientes
                  </span>
                )}
                {supabaseStatus === 'error' && (
                  <span className="text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Error
                  </span>
                )}
              </div>

              {/* Status specific details */}
              {supabaseStatus === 'connected' && (
                <div className="space-y-3">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Tus planificaciones de siembra climáticas y las consultas al chat del Boticario se sincronizan en la nube automáticamente.
                  </p>
                  
                  {/* Historic records from database */}
                  {sowingHistory.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Historial Sincronizado ({sowingHistory.length})</span>
                        <button 
                          onClick={handleClearLogs}
                          className="text-[10px] flex items-center gap-1 text-rose-600 hover:text-rose-800 font-bold hover:underline transition-all"
                        >
                          <Trash2 className="w-3 h-3" /> Limpiar
                        </button>
                      </div>
                      
                      <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-xl text-left bg-[#faf9f5]/50">
                        {sowingHistory.map((log) => {
                          const dateObj = new Date(log.created_at);
                          const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                          return (
                            <div 
                              key={log.id} 
                              onClick={() => {
                                // Load selected plant from history
                                setSelectedPlantId(log.plant_id);
                                setWeatherCondition({
                                  location: log.location,
                                  temperature: Number(log.temperature),
                                  humidity: Number(log.humidity),
                                  sunlight: log.sunlight,
                                  lunarPhase: log.lunar_phase
                                });
                                
                                // Recompile forecast
                                setForecast({
                                  plantId: log.plant_id,
                                  plantName: log.plant_name,
                                  isGoodTimeToSow: log.is_good_to_sow,
                                  score: log.score,
                                  title: log.title,
                                  reason: log.reason,
                                  lunarImpactDescription: log.lunar_phase, 
                                  temperatureCompatibility: '', 
                                  humidityCompatibility: '',
                                  gardeningActions: log.gardening_actions,
                                  weeklyOutlook: log.weekly_outlook,
                                  botanicalFact: log.botanical_fact
                                });
                              }}
                              className="p-2.5 text-[11px] hover:bg-emerald-50/50 cursor-pointer transition-colors flex items-center justify-between gap-2"
                              title="Haz clic para cargar esta simulación en los calibradores"
                            >
                              <div className="truncate">
                                <span className="font-bold text-emerald-950 block truncate">{log.plant_name} · <span className="font-normal text-gray-500">{log.location}</span></span>
                                <span className="text-[9px] text-gray-400">{formattedDate}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                                log.is_good_to_sow === 'SI' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' :
                                log.is_good_to_sow === 'PRECAUCION' ? 'bg-amber-100 text-amber-900 border border-amber-200' :
                                'bg-rose-100 text-rose-900 border border-rose-200'
                              }`}>
                                {log.score}%
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-gray-400 italic bg-[#faf9f5] border border-dashed border-gray-200 rounded-xl p-3 text-center">
                      No hay simulaciones cargadas aún. Califica un clima arriba para subir tu primera muestra.
                    </p>
                  )}
                </div>
              )}

              {supabaseStatus === 'missing_schema' && (
                <div className="bg-amber-50/55 border border-amber-100 rounded-2xl p-4 text-left space-y-3">
                  <p className="text-xs text-amber-900 leading-normal">
                    <strong>¡Conexión establecida con éxito!</strong> Sin embargo, no hemos encontrado las tablas necesarias (<span className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">siembra_logs</span> y <span className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">chat_messages</span>).
                  </p>
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowSqlSchema(!showSqlSchema)}
                      className="w-full flex items-center justify-between text-xs text-amber-900 font-extrabold bg-amber-100/50 hover:bg-amber-100 border border-amber-200 px-3 py-2 rounded-xl transition-all"
                    >
                      <span>{showSqlSchema ? 'Ocultar Código de Tablas SQL' : 'Ver Código SQL para crear Tablas'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    
                    {showSqlSchema && (
                      <div className="space-y-2">
                        <p className="text-[11px] text-amber-800">
                          Copia el siguiente código SQL y pégalo en el editor SQL de tu Supabase Dashboard para inicializar las tablas con seguridad:
                        </p>
                        <div className="relative">
                          <pre className="text-[9px] font-mono bg-stone-900 text-stone-100 p-3 rounded-xl overflow-x-auto max-h-48 leading-relaxed">
                            {SUPABASE_SQL_SCHEMA}
                          </pre>
                          <button
                            onClick={handleCopySql}
                            className="absolute top-2 right-2 p-1.5 bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-300 rounded-lg border border-stone-700 transition-all flex items-center gap-1 text-[10px]"
                          >
                            {copiedSql ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" /> ¡Copiado!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copiar SQL
                              </>
                            )}
                          </button>
                        </div>
                        <button
                          onClick={checkSupabaseConnection}
                          className="w-full py-2 bg-emerald-900 hover:bg-emerald-950 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Confirmar ejecución del SQL
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {supabaseStatus === 'error' && (
                <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 text-left space-y-2">
                  <p className="text-xs text-rose-900">
                    Error de credenciales o de conexión con Supabase.
                  </p>
                  {supabaseErrorMsg && (
                    <pre className="text-[9px] font-mono text-rose-700 bg-rose-100/30 p-2 rounded-lg break-words whitespace-pre-wrap">
                      {supabaseErrorMsg}
                    </pre>
                  )}
                  <button
                    onClick={checkSupabaseConnection}
                    className="text-[11px] font-bold text-rose-800 bg-rose-100/55 px-3 py-1.5 rounded-lg border border-rose-100 hover:bg-rose-100/80 transition-all text-center inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Reintentar Conexión
                  </button>
                </div>
              )}
            </div>

            {/* Step 1: Specific Herb Selection */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                  <span>1. Selecciona Planta Medicinal</span>
                </h2>
                <span className="text-[11px] font-sans text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 self-start sm:self-auto">
                  {filteredPlants.length === MEDICINAL_PLANTS.length 
                    ? `${MEDICINAL_PLANTS.length} listas`
                    : `${filteredPlants.length} encontradas`
                  }
                </span>
              </div>

              {/* Plant Search Bar Input */}
              <div className="mb-4 relative">
                <input
                  id="plant-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, usos, tipo o beneficio..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-250 bg-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 transition-all shadow-xs"
                />
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                {searchQuery && (
                  <button
                    id="clear-search-btn"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 p-0.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {filteredPlants.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredPlants.map((plant) => (
                    <PlantCard
                      key={plant.id}
                      plant={plant}
                      isSelected={selectedPlantId === plant.id}
                      onSelect={() => {
                        setSelectedPlantId(plant.id);
                        setForecast(null); // Clear active forecast to trigger fresh AI oracle evaluation
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-dashed border-gray-250 rounded-2xl p-8 text-center space-y-3">
                  <div className="text-2xl">🌱</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-650 uppercase tracking-wider">No hay plantas que coincidan</h4>
                    <p className="text-xs text-gray-400 mt-1">Prueba con palabras clave como "digestiva", "relajante", "flor" o limpia el filtro.</p>
                  </div>
                  <button
                    id="search-retry-btn"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-extrabold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-100 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    Reiniciar Búsqueda
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Weather & Environmental Simulators */}
            <div>
              <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-4">
                2. Simula Microclima & Luna Actual
              </h2>
              <WeatherSelectors
                condition={weatherCondition}
                onChange={(updates) => {
                  setWeatherCondition(prev => ({ ...prev, ...updates }));
                }}
              />
            </div>

            {/* Re-eval button for manual update */}
            <div className="pt-2">
              <button
                id="evaluate-bottom-btn"
                onClick={handleEvaluate}
                disabled={isEvaluating}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold text-sm bg-stone-900 hover:bg-stone-950 text-white transition-all shadow-md active:scale-[0.99] disabled:opacity-75 disabled:pointer-events-none"
              >
                <RefreshCw className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
                {isEvaluating ? 'Oráculo Calculando...' : `Confirmar Clima para ${activePlant.name}`}
              </button>
              {evalError && (
                <p className="text-xs text-rose-600 mt-2 text-center font-medium bg-rose-50 p-2 rounded-lg border border-rose-100">
                  ⚠️ Error de conexión: {evalError}. Cambiando a simulación integrada.
                </p>
              )}
            </div>

          </div>

          {/* RIGHT 7 COLUMNS: Dynamic Forecast Panels & AI Boticario Advisor */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Sowing Predictor dashboard outputs */}
            <div>
              <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-4 flex items-center justify-between">
                <span>Resultado del Planificador</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded">
                  Evaluando: {activePlant.name}
                </span>
              </h2>

              {isEvaluating ? (
                // Beautiful organic loading panel
                <div className="bg-white border border-gray-150 rounded-3xl p-16 text-center space-y-4 shadow-xs">
                  <div className="relative inline-flex items-center justify-center">
                    {/* Pulsing rings */}
                    <span className="absolute inline-flex h-16 w-16 rounded-full bg-emerald-100 animate-ping opacity-75"></span>
                    <div className="p-5 bg-emerald-900 text-white rounded-full relative">
                      <Sprout className="w-8 h-8 animate-bounce" />
                    </div>
                  </div>
                  <div className="max-w-sm mx-auto">
                    <h3 className="font-sans font-bold text-lg text-emerald-950">Interrogando al Boticario IA...</h3>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                      Sintetizando variables climáticas, fases agrícolas tradicionales, compatibilidad de suelo e impulsando las recomendaciones bio-energéticas.
                    </p>
                  </div>
                  <div className="w-32 h-1.5 bg-gray-150 rounded-full mx-auto overflow-hidden">
                    <div className="h-full bg-emerald-700 animate-pulse rounded-full w-2/3" />
                  </div>
                </div>
              ) : forecast ? (
                // Real output from the Oracle Server API
                <ForecastResults 
                  forecast={forecast} 
                  isSimulated={isSimulatedResponse} 
                />
              ) : (
                // Onboarding state
                <div className="bg-white border border-gray-150 rounded-3xl p-12 text-center space-y-2.5 shadow-xs">
                  <p className="text-gray-500 text-sm">No hay análisis cargado.</p>
                  <button 
                    onClick={handleEvaluate} 
                    className="text-xs text-emerald-800 font-bold underline"
                  >
                    Calcular ahora
                  </button>
                </div>
              )}
            </div>

            {/* Herbalist Chat bot advice */}
            <div>
              <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-4">
                3. Consulta del Boticario: Chat Interactivo
              </h2>
              <HerbalistChat
                chatHistory={chatHistory}
                onSubmitMessage={handleSendChatMessage}
                onClearChat={handleClearChat}
                isPending={isChatPending}
                activePlantName={activePlant.name}
              />
            </div>

          </div>

        </main>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-gray-200/60 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-950" />
            <span className="font-sans font-bold text-xs text-emerald-950 tracking-tight">
              Siembra y Clima de Plantas Medicinales
            </span>
          </div>
          <p className="text-[11px] text-gray-500 text-center sm:text-right">
            Desarrollado en cumplimiento ético biodinámico. Las guías no sustituyen el juicio técnico agrícola o la consulta médica para tratamientos de salud.
          </p>
        </footer>

      </div>
    </div>
  );
}
