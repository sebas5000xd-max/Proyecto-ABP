import { createClient } from '@supabase/supabase-js';

// User credentials provided as defaults to ensure the preview works out-of-the-box,
// while also supporting dotenv variables if populated.
const SUPABASE_URL = (((import.meta as any).env?.VITE_SUPABASE_URL || 'https://qrpqvoaxipiiqkxvgrmd.supabase.co') as string).replace(/\/rest\/v1\/?$/, '');
const SUPABASE_ANON_KEY = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_9wVuz8pSlKnRf3YxkK5k9w_q_GQzzY_') as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// SQL script to create tables in Supabase SQL Editor
export const SUPABASE_SQL_SCHEMA = `-- Copia y ejecuta este script en la pestaña "SQL Editor" de tu panel de Supabase:

-- 1. Tabla para el historial de análisis de siembra biodinámica
CREATE TABLE IF NOT EXISTS public.siembra_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    plant_id TEXT NOT NULL,
    plant_name TEXT NOT NULL,
    location TEXT NOT NULL,
    temperature NUMERIC NOT NULL,
    humidity NUMERIC NOT NULL,
    sunlight TEXT NOT NULL,
    lunar_phase TEXT NOT NULL,
    score INTEGER NOT NULL,
    is_good_to_sow TEXT NOT NULL,
    title TEXT,
    reason TEXT,
    weekly_outlook JSONB,
    gardening_actions JSONB,
    botanical_fact TEXT
);

-- Habilitar RLS y permitir acceso público para lectura y escritura (anon)
ALTER TABLE public.siembra_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir lectura anónima" ON public.siembra_logs FOR SELECT USING (true);
CREATE POLICY "Permitir inserción anónima" ON public.siembra_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir eliminación anónima" ON public.siembra_logs FOR DELETE USING (true);

-- 2. Tabla para el chat interactivo del Boticario
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    sender TEXT NOT NULL, -- 'user' o 'assistant'
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    plant_id TEXT NOT NULL
);

-- Habilitar RLS y permitir acceso público para chat
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir lectura de chat" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "Permitir inserción de chat" ON public.chat_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir eliminación de chat" ON public.chat_messages FOR DELETE USING (true);
`;

/**
 * Robust database check and helpers with fallback to localStorage on schema absence.
 */
export async function saveSowingLog(log: {
  plant_id: string;
  plant_name: string;
  location: string;
  temperature: number;
  humidity: number;
  sunlight: string;
  lunar_phase: string;
  score: number;
  is_good_to_sow: 'SI' | 'PRECAUCION' | 'NO';
  title: string;
  reason: string;
  weekly_outlook: any;
  gardening_actions: any;
  botanical_fact: string;
}) {
  try {
    const { error } = await supabase.from('siembra_logs').insert([log]);
    if (error) {
      console.warn('Supabase insert failed, possibly schema not executed yet:', error);
      return { success: false, error: error.message, isSchemaMissing: error.code === '42P01' };
    }
    return { success: true };
  } catch (err: any) {
    console.error('Network or unknown error connecting to Supabase:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchSowingLogs() {
  try {
    const { data, error } = await supabase
      .from('siembra_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      return { success: false, data: [], error: error.message, isSchemaMissing: error.code === '42P01' };
    }
    return { success: true, data };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
}

export async function deleteSowingLogs() {
  try {
    const { error } = await supabase.from('siembra_logs').delete().neq('plant_id', '');
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function saveChatMessage(message: {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  plant_id: string;
}) {
  try {
    const { error } = await supabase.from('chat_messages').insert([message]);
    if (error) {
      console.warn('Supabase chat insert failed, possibly schema not executed yet:', error);
      return { success: false, error: error.message, isSchemaMissing: error.code === '42P01' };
    }
    return { success: true };
  } catch (err: any) {
    console.error('Supabase chat connection error:', err);
    return { success: false, error: err.message };
  }
}

export async function fetchChatMessages(plantId: string) {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('plant_id', plantId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) {
      return { success: false, data: [], error: error.message, isSchemaMissing: error.code === '42P01' };
    }
    return { success: true, data };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
}

export async function deleteChatMessages(plantId: string) {
  try {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('plant_id', plantId);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
