'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Building2, X, ArrowRight, CreditCard } from 'lucide-react';
import { MERCADO_PAGO_PRODUCTS } from '@/lib/monetization';

interface InlinePromoCardProps {
  variant: 'candidate' | 'company';
}

export function InlinePromoCard({ variant }: InlinePromoCardProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  if (variant === 'company') {
    const featured = MERCADO_PAGO_PRODUCTS.featured_job;
    return (
      <div className="relative rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-indigo-400/30 text-white shadow-sm">
        <button
          onClick={() => setDismissed(true)}
          aria-label="Cerrar sugerencia"
          className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                <span>🏢 Para Empresas y Reclutadores</span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white leading-snug">
                Destaca tu vacante 7 días en el Top + Newsletter ({featured.priceCop})
              </h3>
              <p className="text-xs text-slate-300 max-w-xl">
                Llega directo a nuestra comunidad de talento junior, tech y remoto en Colombia. Pago rápido con PSE, Nequi o Tarjeta vía Mercado Pago.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <a
              href={featured.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#009EE3] hover:bg-[#0082BC] text-white text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Destacar ahora</span>
            </a>
            <Link
              href="/para-empresas"
              className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 transition-colors whitespace-nowrap"
            >
              <span>Ver planes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cv = MERCADO_PAGO_PRODUCTS.cv_review;
  const vip = MERCADO_PAGO_PRODUCTS.vip_alerts;

  return (
    <div className="relative rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 border border-amber-300/80 shadow-xs">
      <button
        onClick={() => setDismissed(true)}
        aria-label="Cerrar sugerencia"
        className="absolute top-3 right-3 p-1 rounded-lg text-amber-700/60 hover:text-amber-900 hover:bg-amber-200/50 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
              <span>⚡ Camello Pro · Impulsa tu búsqueda</span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
              ¿Te postulas y no te llaman? Mejora tu CV ATS ({cv.priceCop}) o activa Alertas VIP ({vip.priceCop}/mes)
            </h3>
            <p className="text-xs text-slate-600 max-w-xl">
              Postularse siempre será gratis. Si quieres pasar los filtros automáticos o recibir vacantes sin experiencia y en USD antes que el resto, paga fácil con PSE o Nequi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <Link
            href="/servicios"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-extrabold transition-colors whitespace-nowrap shadow-xs"
          >
            <span>Ver Camello Pro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
