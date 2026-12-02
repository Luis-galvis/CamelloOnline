import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

if (!supabaseUrl || !supabasePublishableKey) {
  if (typeof window !== 'undefined') {
    console.warn('Configuración de Supabase incompleta: NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY no están definidas.');
  }
}

/**
 * Cliente público de Supabase para el frontend del navegador.
 * Seguro contra exposición: ÚNICAMENTE utiliza la publishable key (sb_publishable_...) y está protegido por RLS.
 * NUNCA debe contener ni importar credenciales secret (sb_secret_...).
 */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabasePublishableKey || 'placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    }
  }
);
