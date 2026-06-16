import React, { useState, useRef, useEffect } from 'react';
import { OracleMessage } from '../types';
import { Sparkles, Send, Trash2, Sprout, MessageSquare, BrainCircuit } from 'lucide-react';

interface HerbalistChatProps {
  chatHistory: OracleMessage[];
  onSubmitMessage: (msg: string) => void;
  onClearChat: () => void;
  isPending: boolean;
  activePlantName?: string;
}

const presetQuestions = [
  '¿Cómo podar el Romero sin dañar el arbusto?',
  '¿Qué plagas atacan a la Menta y cómo combatirlas orgánicamente?',
  '¿Cómo influye la Luna en el secado de hierbas medicinales?',
  'Mi planta tiene puntas de hojas café u oscuras, ¿por qué?'
];

export const HerbalistChat: React.FC<HerbalistChatProps> = ({
  chatHistory,
  onSubmitMessage,
  onClearChat,
  isPending,
  activePlantName
}) => {
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest chat message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isPending) return;
    onSubmitMessage(inputText);
    setInputText('');
  };

  const handlePresetClick = (q: string) => {
    if (isPending) return;
    onSubmitMessage(q);
  };

  return (
    <div className="bg-stone-50 border border-stone-200/80 rounded-3xl p-5 shadow-xs flex flex-col h-[520px]">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-stone-200/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-stone-800 text-stone-200 rounded-xl relative">
            <MessageSquare className="w-4 h-4" />
            <span className="absolute -top-1.5 -right-1.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <h3 className="font-sans font-extrabold text-sm text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              Asesoría Botánica Integral
            </h3>
            <p className="text-[11px] text-stone-500 leading-none mt-0.5 font-medium">
              Pregunta lo que desees {activePlantName ? `sobre ${activePlantName}` : 'de herbolaria'}
            </p>
          </div>
        </div>

        {chatHistory.length > 0 && (
          <button
            onClick={onClearChat}
            className="text-stone-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
            title="Borrar chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1 scrollbar-thin">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="w-12 h-12 bg-stone-200 rounded-full flex items-center justify-center text-stone-500 text-xl">
              🌿
            </div>
            <div className="max-w-xs">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-widest">Consejo del Boticario</h4>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                Escribe tu inquietud sobre plagas, preparación de tés, épocas de abono o cuidados de tus hierbas medicinales.
              </p>
            </div>
          </div>
        ) : (
          chatHistory.map((msg, i) => {
            const isUser = msg.sender === 'user';
            return (
              <div 
                key={i} 
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs shadow-xs leading-relaxed ${
                    isUser 
                      ? 'bg-emerald-800 text-white rounded-br-none' 
                      : 'bg-white text-stone-800 border border-stone-200/60 rounded-bl-none'
                  }`}
                >
                  {/* Handle line breaks nicely */}
                  <p className="whitespace-pre-line font-sans font-medium">{msg.text}</p>
                </div>
                <span className="text-[9px] text-stone-400 font-mono mt-1 px-1">
                  {msg.timestamp}
                </span>
              </div>
            );
          })
        )}
        
        {/* Pending / Typing state */}
        {isPending && (
          <div className="flex flex-col items-start">
            <div className="bg-white border border-stone-200/60 text-stone-800 rounded-2xl px-4 py-2.5 rounded-bl-none shadow-xs text-xs flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-[10px] text-stone-400 italic">Extrayendo sabiduría botánica...</span>
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Preset click suggestions */}
      <div className="pb-3 pt-2">
        <span className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">
          Preguntas sugeridas
        </span>
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
          {presetQuestions.map((pq, idx) => (
            <button
              id={`preset-q-${idx}`}
              key={idx}
              onClick={() => handlePresetClick(pq)}
              disabled={isPending}
              className="text-[10px] bg-white border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50 text-stone-600 hover:text-emerald-900 py-1 px-2.5 rounded-lg text-left transition-colors font-sans truncate max-w-full"
            >
              {pq}
            </button>
          ))}
        </div>
      </div>

      {/* Chat sender input form */}
      <form onSubmit={handleSend} className="relative mt-2">
        <input
          id="chat-input-text"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escribe tu duda sobre plantas..."
          disabled={isPending}
          className="w-full pl-4 pr-12 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 bg-white text-stone-800 text-xs shadow-inner"
        />
        <button
          id="chat-submit-btn"
          type="submit"
          disabled={!inputText.trim() || isPending}
          className={`absolute right-1.5 top-1.5 p-2 rounded-lg transition-colors ${
            inputText.trim() && !isPending 
              ? 'bg-emerald-800 hover:bg-emerald-900 text-white' 
              : 'bg-stone-100 text-stone-400'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
};
