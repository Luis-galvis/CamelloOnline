import 'server-only';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'https://tapusiqdotxhtnyxavta.supabase.co').trim();
const supabaseSecretKey = (
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  ''
).trim();
const supabasePublicKey = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''
).trim();

if (!supabaseSecretKey && process.env.NODE_ENV !== 'production') {
  console.warn('[SECURITY] SUPABASE_SECRET_KEY no está configurada en las variables de entorno del servidor.');
}

const serverClientOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
  global: {
    fetch: (url: RequestInfo | URL, options: RequestInit = {}) => fetch(url, { ...options, cache: 'no-store' }),
  },
};

/**
 * Cliente administrativo de Supabase con privilegios elevados (sb_secret_...).
 * Prioriza SUPABASE_SECRET_KEY (nueva API key) con fallback a SUPABASE_SERVICE_ROLE_KEY.
 * AISLADO ESTRICTAMENTE AL ENTORNO DEL SERVIDOR (Node.js / Next Server Actions / Route Handlers).
 * El import 'server-only' bloquea en tiempo de compilación cualquier intento de incluir este archivo en bundles de cliente.
 */
export const supabaseAdmin = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseSecretKey || supabasePublicKey || 'placeholder',
  serverClientOptions
);

/**
 * Cliente de lectura pública en servidor usando la Publishable key (protegido por RLS).
 * Se usa como respaldo automático para páginas públicas (/termometro, /empresas, /mejores-de-la-semana)
 * en caso de rotación de la Secret key.
 */
export const supabaseServerPublic = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabasePublicKey || supabaseSecretKey || 'placeholder',
  serverClientOptions
);
