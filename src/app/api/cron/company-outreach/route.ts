import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BASE = 'https://www.camelloonline.com';

export async function GET(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'RESEND_API_KEY no configurada' }, { status: 500 });

  // Empresas con email de contacto (las que reclamaron/publicaron).
  // Las auto-ingestadas no tienen email todavía; se van sumando a medida que reclaman.
  const { data: companies } = await supabaseAdmin
    .from('companies')
    .select('id, name, contact_email')
    .not('contact_email', 'is', null);

  if (!companies || companies.length === 0) {
    return NextResponse.json({ sent: 0, companies: 0, message: 'Sin emails de empresas recolectados aún' });
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Camello Online <newsletter@camelloonline.com>';
  let sent = 0;

  for (const c of companies) {
    const email = (c.contact_email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) continue;

    // Generar token fresco de reclamo para esta empresa
    const { data } = await supabaseAdmin.rpc('request_company_claim', {
      p_email: email,
      p_company_name: c.name,
    });
    const token = data?.token;
    const link = token ? `${BASE}/para-empresas?token=${token}` : `${BASE}/para-empresas`;

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: 'Publica o destaca tus vacantes en Camello Online Colombia',
          html: `<div style="max-width:560px;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#0f172a;">
            <p>Hola${c.name ? ` equipo de <strong>${c.name}</strong>` : ''},</p>
            <p>En <strong>Camello Online</strong> conectamos a empresas con talento junior, tech y remoto en Colombia (sin intermediarios).</p>
            <p>Tienes dos opciones para recibir postulantes hoy mismo:</p>
            <ul>
              <li><strong>Gratis ($0 COP):</strong> Publica tu vacante en el tablero general.</li>
              <li><strong>Destacada 7 días + Newsletter ($49.000 COP):</strong> Fijamos tu vacante en el Top y la enviamos directo a nuestra comunidad suscrita (pago fácil con PSE, Nequi o tarjeta).</li>
            </ul>
            <p style="margin:20px 0;">
              <a href="${link}" style="background:#d97706;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;margin-right:8px;">Publicar vacante →</a>
              <a href="https://mpago.li/29P2BWd" style="background:#009EE3;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">Destacar ($49.000 COP) →</a>
            </p>
            <p style="font-size:12px;color:#64748b;">El enlace de publicación expira en 7 días.</p>
          </div>`,
        }),
      });
      if (res.ok) sent++;
    } catch {
      // continuar
    }
  }

  return NextResponse.json({ sent, companies: companies.length });
}
