import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Sparkles, ArrowLeft } from 'lucide-react';
import { MercadoPagoButton } from '@/components/monetization/MercadoPagoButton';
import { MERCADO_PAGO_PRODUCTS } from '@/lib/monetization';

export const metadata: Metadata = {
  title: 'Camello Pro & Revisión de CV ATS | Camello Online Colombia',
  description: 'Aumenta tus probabilidades de entrevista en Colombia y trabajo remoto en USD: Revisión de CV para filtros ATS y Alertas VIP con Mercado Pago.',
  alternates: { canonical: 'https://www.camelloonline.com/servicios' },
};

export default function ServiciosPage() {
  const cvReview = MERCADO_PAGO_PRODUCTS.cv_review;
  const vipAlerts = MERCADO_PAGO_PRODUCTS.vip_alerts;
  const featuredJob = MERCADO_PAGO_PRODUCTS.featured_job;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex items-center">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a las vacantes</span>
        </Link>
      </div>

      <header className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Postularse en Camello Online siempre será 100% gratis</span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Planes <span className="text-amber-600">Camello Pro</span> para Candidatos y Empresas
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Paga directo desde la web con PSE, Nequi, Daviplata o Tarjeta vía Mercado Pago: acelera tu búsqueda de empleo o destaca tus vacantes frente a nuestra comunidad en Colombia.
        </p>
      </header>

      <section className="grid lg:grid-cols-3 gap-5 items-stretch">
        {/* Revisión de CV ATS */}
        <div className="bg-white rounded-2xl border-2 border-amber-300 p-6 flex flex-col justify-between space-y-6 shadow-sm">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              {cvReview.badge}
            </span>
            <h2 className="text-lg font-black text-slate-900">{cvReview.name}</h2>
            <div>
              <span className="text-3xl font-black text-slate-900">{cvReview.priceCop}</span>
              <span className="text-xs text-slate-500 ml-1.5">{cvReview.period}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{cvReview.description}</p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-2">
              {cvReview.features.map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <MercadoPagoButton productId="cv_review" variant="amber" />
        </div>

        {/* Alertas VIP Camello Pro */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 rounded-2xl border border-indigo-500/40 p-6 text-white flex flex-col justify-between space-y-6 shadow-md">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-xs font-extrabold">
              {vipAlerts.badge}
            </span>
            <h2 className="text-lg font-black text-white">{vipAlerts.name}</h2>
            <div>
              <span className="text-3xl font-black text-white">{vipAlerts.priceCop}</span>
              <span className="text-xs text-slate-300 ml-1.5">{vipAlerts.period}</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{vipAlerts.description}</p>
            <ul className="space-y-2.5 text-sm text-slate-100 pt-2">
              {vipAlerts.features.map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <MercadoPagoButton productId="vip_alerts" variant="primary" />
        </div>

        {/* Vacante Destacada para Empresas */}
        <div className="bg-white rounded-2xl border-2 border-indigo-200 p-6 flex flex-col justify-between space-y-6 shadow-sm">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold">
              🏢 Para Empresas · {featuredJob.badge}
            </span>
            <h2 className="text-lg font-black text-slate-900">{featuredJob.name}</h2>
            <div>
              <span className="text-3xl font-black text-slate-900">{featuredJob.priceCop}</span>
              <span className="text-xs text-slate-500 ml-1.5">{featuredJob.period}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{featuredJob.description}</p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-2">
              {featuredJob.features.map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <MercadoPagoButton productId="featured_job" variant="dark" />
            <Link
              href="/para-empresas"
              className="block text-center text-xs font-bold text-indigo-700 hover:underline pt-1"
            >
              ¿Prefieres publicar gratis? Ir a Para Empresas →
            </Link>
          </div>
        </div>
      </section>

      {/* Quién está detrás — Confianza / Autoridad */}
      <section className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
            👨‍💻 Creador de Camello Online
          </span>
          <h2 className="text-lg font-black text-white">
            Hola, soy Luis Galvis — Data Engineer, automatización y educación
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Construí Camello Online como una plataforma abierta para ayudar al talento colombiano a encontrar empleo real sin muros de pago. Cada revisión de CV y selección de vacantes la hago con criterio técnico real de la industria.
          </p>
        </div>
        <a
          href="https://luisgalvisde.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white hover:bg-amber-50 text-slate-900 text-xs sm:text-sm font-extrabold transition-colors"
        >
          Conoce mi portafolio →
        </a>
      </section>

      {/* Cómo funciona */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base sm:text-lg font-black text-slate-900">¿Cómo funciona después de pagar con Mercado Pago?</h2>
        <div className="grid sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-600">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="font-extrabold text-slate-900">1. Pago fácil y seguro</div>
            <p>Pagas con PSE, Nequi, Daviplata o tarjeta débito/crédito directamente en la plataforma de Mercado Pago.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="font-extrabold text-slate-900">2. Confirmación automática</div>
            <p>Recibimos tu comprobante con tu correo de Mercado Pago y te contactamos en menos de 24 horas.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="font-extrabold text-slate-900">3. Entrega personalizada</div>
            <p>Te enviamos tu diagnóstico de CV + 10 vacantes curadas o activamos tus Alertas VIP prioritarias.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
