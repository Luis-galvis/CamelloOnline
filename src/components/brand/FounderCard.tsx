import { ExternalLink, ShieldCheck, Code2 } from 'lucide-react';

export const FOUNDER_URL = 'https://luisgalvisde.vercel.app/';

export function FounderCard() {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-600 text-white font-black text-base flex items-center justify-center shrink-0 shadow-xs">
            LG
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Creado por Luis Galvis
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                <Code2 className="w-3 h-3" />
                <span>Data Engineer · Automatización & Educación</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Camello Online es un proyecto independiente creado en Colombia para democratizar el acceso a vacantes verificadas en tecnología, trabajo remoto en USD y primer empleo. Cada revisión de CV y vacante destacada la gestiono personalmente para asegurar calidad real.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Proyecto real, 100% transparente</span>
              </span>
            </div>
          </div>
        </div>

        <a
          href={FOUNDER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition-colors whitespace-nowrap"
        >
          <span>Conoce mi portafolio</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
