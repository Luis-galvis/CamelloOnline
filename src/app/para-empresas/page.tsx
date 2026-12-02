import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { PublishJobForm } from '@/components/jobs/PublishJobForm';
import { MercadoPagoButton } from '@/components/monetization/MercadoPagoButton';
import { MERCADO_PAGO_PRODUCTS } from '@/lib/monetization';

export const metadata: Metadata = {
  title: 'Para Empresas — Publica o Destaca tus Vacantes | Camello Online',
  description: 'Publica tus vacantes gratis o destácalas 7 días + Newsletter con Mercado Pago y llega a talento junior, tech y remoto en Colombia.',
  alternates: { canonical: 'https://www.camelloonline.com/para-empresas' },
};

export default function ParaEmpresasPage() {
  const featured = MERCADO_PAGO_PRODUCTS.featured_job;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <header className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Publicación gratis o destacada con Mercado Pago</span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Contrata talento <span className="text-amber-600">junior y remoto</span> en Colombia
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Publica tus vacantes gratis o destácalas en nuestro Ranking y Newsletter Semanal para recibir postulantes cualificados en menos de 48 horas.
        </p>
        <div className="pt-1">
          <Link href="/claim-job" className="inline-block px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-colors">
            ¿Tu empresa ya aparece? Reclama tu perfil →
          </Link>
        </div>
      </header>

      {/* Planes: Gratis vs Destacada (Mercado Pago) */}
      <section className="grid md:grid-cols-2 gap-5 items-stretch">
        {/* Plan Estándar Gratis */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
              Publicación Estándar
            </span>
            <div>
              <div className="text-3xl font-black text-slate-900">$0 COP</div>
              <p className="text-xs text-slate-500">100% gratis para siempre</p>
            </div>
            <p className="text-sm text-slate-600">
              Ideal para publicar una vacante abierta en nuestro portal y aparecer en los filtros de búsqueda.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              {[
                'Listado en el tablero principal por 30 días',
                'Indexación automática en Google for Jobs',
                'Postulación directa sin intermediarios',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href="#publicar-vacante"
            className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm transition-colors"
          >
            Publicar gratis abajo ↓
          </a>
        </div>

        {/* Plan Vacante Destacada — Mercado Pago */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 rounded-2xl border-2 border-amber-400/70 p-6 text-white flex flex-col justify-between space-y-5 shadow-lg">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
              {featured.badge}
            </span>
            <div>
              <div className="text-3xl font-black text-white">{featured.priceCop}</div>
              <p className="text-xs text-slate-300">{featured.period} · PSE, Nequi o Tarjeta</p>
            </div>
            <p className="text-sm text-slate-200">
              {featured.description}
            </p>
            <ul className="space-y-2 text-sm text-slate-100 pt-2">
              {featured.features.map(item => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-2">
            <MercadoPagoButton
              productId="featured_job"
              variant="amber"
              label={`Destacar vacante (${featured.priceCop})`}
            />
            <p className="text-[11px] text-slate-300 text-center">
              Después de pagar, llena el formulario abajo con el mismo correo y la activamos como <strong>Destacada</strong> en menos de 2 horas.
            </p>
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: '🎯', title: 'Foco junior y sin experiencia', text: 'El único portal colombiano especializado en talento de entrada.' },
          { icon: '🌎', title: 'Vacantes remotas', text: 'Llega a candidatos que buscan remoto en COP y USD.' },
          { icon: '✅', title: 'Verificado', text: 'Vacantes verificadas para evitar postulaciones basura.' },
        ].map(b => (
          <div key={b.title} className="bg-white rounded-2xl border border-slate-200 p-5 text-center space-y-2">
            <div className="text-3xl">{b.icon}</div>
            <h3 className="font-bold text-slate-900">{b.title}</h3>
            <p className="text-xs text-slate-500">{b.text}</p>
          </div>
        ))}
      </section>

      <div id="publicar-vacante" className="max-w-2xl mx-auto space-y-3 scroll-mt-24">
        <h2 className="text-xl font-black text-slate-900 text-center">Publica tu vacante ahora</h2>
        <PublishJobForm />
      </div>

      {/* Respaldo del creador */}
      <section className="bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-extrabold text-slate-900">
            👨‍💻 Operado directamente por Luis Galvis — Data Engineer, automatización y educación
          </p>
          <p className="text-xs text-slate-600">
            Trato directo sin agencias intermediarias. Si necesitas publicar varias vacantes o una campaña a medida, contáctame.
          </p>
        </div>
        <a
          href="https://luisgalvisde.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-900 text-xs font-bold transition-colors"
        >
          Ver perfil de Luis Galvis →
        </a>
      </section>
    </div>
  );
}
