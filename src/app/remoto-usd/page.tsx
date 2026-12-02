import type { Metadata } from 'next';
import Link from 'next/link';
import { getJobsByFilter } from '@/lib/services/market-stats';
import { ServerJobList } from '@/components/jobs/ServerJobList';
import { USD_PARTNERS } from '@/lib/monetization';

export const metadata: Metadata = {
  title: 'Trabajo Remoto en Dólares (USD) desde Colombia | Camello Online',
  description: 'Vacantes 100% remotas que pagan en dólares (USD) para talento en Colombia y Latinoamérica. Tech, ventas, soporte y más. Verificadas y gratis.',
  keywords: ['trabajo remoto en dolares', 'remoto usd colombia', 'trabajo remoto latam', 'ganar en dolares desde colombia', 'vacantes remotas usd'],
  alternates: { canonical: 'https://www.camelloonline.com/remoto-usd' },
};

export const dynamic = 'force-dynamic';

export default async function RemotoUsdPage() {
  const jobs = await getJobsByFilter('remoto-usd', 40);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          💵 Trabajo <span className="text-indigo-600">remoto en dólares</span> desde Colombia
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Cobra en USD trabajando remoto desde Colombia o Latinoamérica. Empresas globales que contratan talento de la región.
          Verificadas y 100% gratis.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link href="/sin-experiencia" className="text-xs font-bold text-emerald-700 hover:underline">🌱 Ver sin experiencia →</Link>
          <Link href="/primer-empleo" className="text-xs font-bold text-amber-700 hover:underline">🎓 Ver primer empleo →</Link>
        </div>
      </header>

      <p className="text-xs text-slate-400 font-semibold">{jobs.length} vacantes destacadas</p>
      <ServerJobList jobs={jobs} />

      {/* Bloque de afiliados / herramientas para cobrar en USD */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-5 sm:p-6 text-white space-y-4">
        <div className="space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
            💵 Guía práctica para talento remoto
          </span>
          <h2 className="text-lg font-black">¿Cómo cobrar tu salario en dólares desde Colombia?</h2>
          <p className="text-xs text-slate-300">
            Herramientas recomendadas por la comunidad para recibir pagos internacionales con mejores tasas y menores comisiones.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {USD_PARTNERS.map(p => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/40 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="font-extrabold text-sm text-amber-300">{p.name}</div>
                <div className="text-[11px] font-semibold text-white">{p.tagline}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{p.benefit}</p>
              </div>
              <span className="text-xs font-bold text-amber-400">{p.cta} →</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
