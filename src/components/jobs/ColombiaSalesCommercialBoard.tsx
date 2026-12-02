'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Search, 
  MapPin, 
  DollarSign, 
  Sparkles, 
  ExternalLink, 
  CheckCircle2, 
  Layers, 
  Store, 
  Building2, 
  Calculator, 
  Compass, 
  TrendingUp, 
  RotateCcw,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Award,
  Trophy,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppStore } from '@/lib/store';
import rawColombiaJobs from '@/lib/scraped-colombia-jobs.json';
import { detectContractType, getContractTypeLabel } from '@/lib/services/scrapers/contract-detector';
import { detectExperience, ExperienceTier } from '@/lib/services/scrapers/experience-detector';
import { calculateJobAgeHours } from '@/lib/services/scrapers/date-extractor';
import { normalizeLocation } from '@/lib/services/scrapers/location-normalizer';
import { JobPostingJsonLd } from '@/components/seo/JsonLdSchemas';
import { InlinePromoCard } from '@/components/monetization/InlinePromoCard';

type SortOption = 'newest' | 'highest_salary' | 'lowest_salary' | 'ibague_first';
type SalesSubCategory = 'all' | 'tat_mixto' | 'punto_venta' | 'contabilidad_finanzas' | 'gerencia_proyectos' | 'b2b_empresarial';
type LocationFilter = 'all' | 'ibague' | 'remoto' | 'bogota' | 'medellin' | 'cali';
type ModalityFilter = 'all' | 'on_site' | 'hybrid' | 'remote';
type ContractFilter = 'all' | 'indefinido' | 'fijo' | 'prestacion_servicios' | 'obra_labor' | 'aprendizaje' | 'no_especificado';
type ExperienceFilter = 'all' | ExperienceTier;

const SALES_CATEGORIES = [
  { id: 'all', label: 'Todos los Cargos', icon: Layers },
  { id: 'tat_mixto', label: '🛒 Canal TAT & Mixto', icon: Store },
  { id: 'punto_venta', label: '🏬 Supervisión PDV & Autoservicios', icon: Building2 },
  { id: 'contabilidad_finanzas', label: '💰 Contabilidad, Costos & Finanzas', icon: Calculator },
  { id: 'gerencia_proyectos', label: '📊 Gerencia de Proyectos & Gestión', icon: Compass },
  { id: 'b2b_empresarial', label: '🤝 Ventas B2B & Corporativo', icon: TrendingUp },
];

export function ColombiaSalesCommercialBoard() {
  const { user, signInWithGoogle, openAuthModal } = useAuth();
  const { jobs: storeJobs, appliedJobIds, viewedJobIds, markJobAsViewed } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SalesSubCategory>('all');
  const [selectedLocation, setSelectedLocation] = useState<LocationFilter>('all');
  const [selectedModality, setSelectedModality] = useState<ModalityFilter>('all');
  const [selectedContract, setSelectedContract] = useState<ContractFilter>('all');
  const [selectedExp, setSelectedExp] = useState<ExperienceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('ibague_first');
  const [displayCount, setDisplayCount] = useState<number>(24);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Clasificador de subcategoría
  const getSubCategory = (job: any): SalesSubCategory => {
    const text = `${job.title || ''} ${job.description || ''} ${job.categoryLabel || ''} ${job.category || ''}`.toLowerCase();
    
    // Contabilidad & Finanzas
    if (text.includes('contad') || text.includes('costo') || text.includes('presupuesto') || text.includes('auditor') || text.includes('niif') || text.includes('financier') || text.includes('tesorer') || text.includes('cartera') || text.includes('factura') || text.includes('tributari')) {
      return 'contabilidad_finanzas';
    }
    // Canal TAT & Mixto
    if (text.includes('tat') || text.includes('tienda a tienda') || text.includes('mixto') || text.includes('distributivo') || text.includes('distribuid') || text.includes('mayorista') || text.includes('preventa') || text.includes('autoventa') || text.includes('rutero') || text.includes('ruteo') || text.includes('colocación de portafolio')) {
      return 'tat_mixto';
    }
    // Supervisión PDV & Autoservicios
    if (text.includes('supervisor') || text.includes('supervisión') || text.includes('punto de venta') || text.includes('pdv') || text.includes('autoservicio') || text.includes('supermercado') || text.includes('mercaderista') || text.includes('impulso') || text.includes('retail') || text.includes('tienda') || text.includes('cadenas') || text.includes('almacén') || text.includes('trade marketing')) {
      return 'punto_venta';
    }
    // Gerencia de Proyectos & Gestión
    if (text.includes('director') || text.includes('gerente') || text.includes('gerencia') || text.includes('project') || text.includes('proyecto') || text.includes('gestion empresarial') || text.includes('estrategia') || text.includes('coordinador regional') || text.includes('jefe de')) {
      return 'gerencia_proyectos';
    }
    // Ventas B2B & Corporativo
    return 'b2b_empresarial';
  };

  const isSalesCommercialTarget = (job: any): boolean => {
    const cat = job.category || '';
    if (cat === 'sales_commercial' || cat === 'finance_accounting') return true;
    const text = `${job.title || ''} ${job.description || ''} ${job.categoryLabel || ''}`.toLowerCase();
    return (
      text.includes('ventas') ||
      text.includes('comercial') ||
      text.includes('asesor') ||
      text.includes('vendedor') ||
      text.includes('tat') ||
      text.includes('punto de venta') ||
      text.includes('pdv') ||
      text.includes('contador') ||
      text.includes('contable') ||
      text.includes('cajero') ||
      text.includes('ejecutivo de cuenta') ||
      text.includes('servicio al cliente') ||
      text.includes('supervisor') ||
      text.includes('coordinador')
    );
  };

  // Base list from live store or fresh scraped JSON
  const allBaseSalesJobs = useMemo(() => {
    const sourceList = storeJobs && storeJobs.length > 0 ? storeJobs : (rawColombiaJobs as any[]);
    return sourceList.filter(isSalesCommercialTarget).map(job => {
      const locRes = normalizeLocation(job.locationCity || job.displayLocation || 'Colombia', `${job.title || ''} ${job.description || ''}`);
      const expRes = detectExperience(job.title || '', job.description || '');
      const contractRes = detectContractType(job.title || '', job.description || '');
      const cType = contractRes.contractType !== 'no_especificado' ? contractRes.contractType : (job.contractType || 'no_especificado');

      return {
        ...job,
        experienceTier: expRes.experienceTier,
        experienceLabel: expRes.experienceLabel,
        isZeroExperience: expRes.isZeroExperience,
        maxYearsExperience: expRes.maxYearsExperience,
        contractType: cType,
        contractTypeLabel: getContractTypeLabel(cType),
        isRemote: locRes.isRemote,
        workModality: locRes.workModality,
        displayLocation: locRes.displayLocation,
        locationCity: locRes.city,
        locationFilterKey: locRes.filterKey
      };
    });
  }, [storeJobs]);

  // Filtrado reactivo
  const filteredJobs = useMemo(() => {
    return allBaseSalesJobs.filter((job) => {
      const subCat = getSubCategory(job);
      const loc = ((job.displayLocation || '') + ' ' + (job.locationCity || '')).toLowerCase();
      const isRem = job.isRemote;

      // 1. Subcategoría
      if (selectedCategory !== 'all' && subCat !== selectedCategory) return false;

      // 2. Ubicación
      if (selectedLocation === 'ibague') {
        if (!loc.includes('ibag') && !loc.includes('tolima')) return false;
      } else if (selectedLocation === 'remoto') {
        if (!isRem) return false;
      } else if (selectedLocation === 'bogota') {
        if (!loc.includes('bogot')) return false;
      } else if (selectedLocation === 'medellin') {
        if (!loc.includes('medell')) return false;
      } else if (selectedLocation === 'cali') {
        if (!loc.includes('cali')) return false;
      }

      // 3. Modalidad
      if (selectedModality === 'remote' && !job.isRemote) return false;
      if (selectedModality === 'hybrid' && job.workModality !== 'hybrid') return false;
      if (selectedModality === 'on_site' && job.workModality !== 'on_site') return false;

      // 4. Experiencia
      if (selectedExp !== 'all' && job.experienceTier !== selectedExp) {
        return false;
      }

      // 5. Tipo de Contrato
      if (selectedContract !== 'all') {
        const cType = job.contractType;
        if (selectedContract === 'indefinido') {
          if (cType !== 'indefinido') return false;
        } else if (selectedContract === 'no_especificado') {
          if (cType !== 'no_especificado') return false;
        } else {
          if (selectedContract !== cType) return false;
        }
      }

      // 6. Búsqueda por texto libre
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mTitle = (job.title || '').toLowerCase().includes(q);
        const mComp = (job.companyName || '').toLowerCase().includes(q);
        const mLoc = loc.includes(q);
        const mDesc = (job.description || '').toLowerCase().includes(q);
        const mSkills = (job.requiredSkills || []).some((s: string) => s.toLowerCase().includes(q));
        if (!mTitle && !mComp && !mLoc && !mDesc && !mSkills) return false;
      }

      return true;
    });
  }, [allBaseSalesJobs, selectedCategory, selectedLocation, selectedModality, selectedExp, selectedContract, searchQuery]);

  // Ordenamiento
  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      const locA = ((a.displayLocation || '') + ' ' + (a.locationCity || '')).toLowerCase();
      const locB = ((b.displayLocation || '') + ' ' + (b.locationCity || '')).toLowerCase();
      const isIbagueA = locA.includes('ibag') || locA.includes('tolima');
      const isIbagueB = locB.includes('ibag') || locB.includes('tolima');

      if (sortBy === 'ibague_first') {
        if (isIbagueA && !isIbagueB) return -1;
        if (!isIbagueA && isIbagueB) return 1;
        return calculateJobAgeHours(a.postedDateText, a.createdAt || a.scrapedAt) - calculateJobAgeHours(b.postedDateText, b.createdAt || b.scrapedAt);
      }
      if (sortBy === 'newest') {
        const ageA = calculateJobAgeHours(a.postedDateText, a.createdAt || a.scrapedAt);
        const ageB = calculateJobAgeHours(b.postedDateText, b.createdAt || b.scrapedAt);
        if (Math.abs(ageA - ageB) > 0.1) return ageA - ageB;
        return new Date(b.createdAt || b.scrapedAt || 0).getTime() - new Date(a.createdAt || a.scrapedAt || 0).getTime();
      }
      if (sortBy === 'highest_salary') {
        const salA = a.salaryMax || (a.salaryMaxUsdEquivalent ? a.salaryMaxUsdEquivalent * 4000 : 0);
        const salB = b.salaryMax || (b.salaryMaxUsdEquivalent ? b.salaryMaxUsdEquivalent * 4000 : 0);
        return salB - salA;
      }
      if (sortBy === 'lowest_salary') {
        const salA = a.salaryMin || (a.salaryMinUsdEquivalent ? a.salaryMinUsdEquivalent * 4000 : 99999999);
        const salB = b.salaryMin || (b.salaryMinUsdEquivalent ? b.salaryMinUsdEquivalent * 4000 : 99999999);
        return salA - salB;
      }
      return 0;
    });
  }, [filteredJobs, sortBy]);

  const totalIbagueCount = useMemo(() => {
    return allBaseSalesJobs.filter(j => {
      const l = ((j.displayLocation || '') + ' ' + (j.locationCity || '')).toLowerCase();
      return l.includes('ibag') || l.includes('tolima');
    }).length;
  }, [allBaseSalesJobs]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLocation('all');
    setSelectedModality('all');
    setSelectedExp('all');
    setSelectedContract('all');
    setSortBy('ibague_first');
  };

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto pt-2">
      <JobPostingJsonLd jobs={sortedJobs} />

      {/* Featured Weekly Ranking Callout */}
      <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-amber-500/30 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 font-black">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-white">
              🏆 ¿Buscas los mejores <span className="text-amber-400">camellos de esta semana</span>?
            </h2>
            <p className="text-xs text-slate-300">
              Revisa el Top 15 semanal: vacantes sin experiencia, 100% remotas y con salario publicado.
            </p>
          </div>
        </div>
        <Link
          href="/mejores-de-la-semana"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs font-extrabold shrink-0 transition-all shadow-xs"
        >
          <span>Ver Ranking Semanal</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Subcategory Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SALES_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as SalesSubCategory)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por cargo o empresa (ej: Landers, Universal, Postobón, Gente Útil, TAT, Mixto, Ibagué)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Location Selector */}
          <div className="w-full md:w-56">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value as LocationFilter)}
              className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all cursor-pointer ${
                selectedLocation === 'ibague'
                  ? 'bg-amber-50 border-amber-300 text-amber-950 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <option value="all">📍 Toda Colombia</option>
              <option value="ibague">📍 Ibagué / Tolima ({totalIbagueCount})</option>
              <option value="remoto">🏠 Remoto / Híbrido</option>
              <option value="bogota">📍 Bogotá, D.C.</option>
              <option value="medellin">📍 Medellín</option>
              <option value="cali">📍 Cali</option>
            </select>
          </div>

          {/* Modality Selector */}
          <div className="w-full md:w-36">
            <select
              value={selectedModality}
              onChange={(e) => setSelectedModality(e.target.value as ModalityFilter)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none transition-all cursor-pointer"
            >
              <option value="all">🏢 Modalidad</option>
              <option value="on_site">Presencial</option>
              <option value="hybrid">Híbrido / Casa</option>
              <option value="remote">Remoto 100%</option>
            </select>
          </div>

          {/* Experience Selector */}
          <div className="w-full md:w-40">
            <select
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value as ExperienceFilter)}
              className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all cursor-pointer ${
                selectedExp !== 'all' ? 'bg-indigo-50 border-indigo-300 text-indigo-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <option value="all">🎯 Experiencia</option>
              <option value="zero_exp">🌱 0 años (Sin exp)</option>
              <option value="six_months">⚡ 6 meses de exp</option>
              <option value="one_year">🎯 1 año de exp</option>
              <option value="two_to_three">🚀 2 a 3 años</option>
              <option value="three_to_four">💼 3 a 4 años</option>
              <option value="more_than_five">⭐ 5+ años (Senior/Líder)</option>
            </select>
          </div>

          {/* Contract Selector */}
          <div className="w-full md:w-40">
            <select
              value={selectedContract}
              onChange={(e) => setSelectedContract(e.target.value as ContractFilter)}
              className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all cursor-pointer ${
                selectedContract !== 'all' ? 'bg-amber-50 border-amber-300 text-amber-950 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <option value="all">📝 Todos Contratos</option>
              <option value="indefinido">Término Indefinido</option>
              <option value="fijo">Término Fijo</option>
              <option value="prestacion_servicios">Prestación Servicios</option>
              <option value="obra_labor">Obra o Labor</option>
              <option value="aprendizaje">Aprendizaje</option>
              <option value="no_especificado">A convenir / No especificado</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="w-full md:w-44">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none transition-all cursor-pointer"
            >
              <option value="ibague_first">📍 Ibagué / Tolima 1°</option>
              <option value="highest_salary">💰 Mayor salario</option>
              <option value="lowest_salary">💵 Menor salario</option>
              <option value="newest">⚡ Más recientes</option>
            </select>
          </div>
        </div>

        {/* Filter State Count & Reset */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">{sortedJobs.length}</span>
            <span>ofertas de empleo verificadas</span>
          </div>

          {(searchQuery || selectedCategory !== 'all' || selectedLocation !== 'all' || selectedModality !== 'all' || selectedExp !== 'all' || selectedContract !== 'all') && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle Native Camello Pro Banner */}
      <InlinePromoCard variant="candidate" />

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedJobs.slice(0, displayCount).map((job) => {
          const isIbague = ((job.displayLocation || '') + ' ' + (job.locationCity || '')).toLowerCase().includes('ibag') ||
                           ((job.displayLocation || '') + ' ' + (job.locationCity || '')).toLowerCase().includes('tolima');
          const isRem = job.isRemote || (job.workModality === 'remote_country' || job.workModality === 'remote_worldwide');
          const isApplied = appliedJobIds?.includes(job.id);
          const isViewed = isApplied || viewedJobIds?.includes(job.id);

          return (
            <article
              key={job.id}
              onClick={() => {
                markJobAsViewed(job.id);
                setSelectedJob(job);
              }}
              className={`bg-white rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between group ${
                isViewed
                  ? 'border-emerald-300 bg-emerald-50/40 shadow-xs'
                  : 'border-slate-200/90 hover:border-indigo-400 hover:shadow-md'
              }`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isApplied ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold">
                          ✨ Postulado
                        </span>
                      ) : isViewed ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                          ✅ Revisada
                        </span>
                      ) : null}
                      {isIbague && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                          📍 Ibagué / Tolima
                        </span>
                      )}
                      {job.categoryLabel && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          {job.categoryLabel}
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                      {job.title}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{job.companyName}</span>
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 font-bold text-sm shrink-0">
                    {job.companyName.charAt(0).toUpperCase()}
                  </div>
                </div>

                {/* Badges Grid */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{job.displayLocation || job.locationCity}</span>
                  </span>

                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-slate-400" />
                    <span>{job.contractTypeLabel || 'No especificado'}</span>
                  </span>

                  {job.isRemote ? (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold">
                      🏠 Remoto
                    </span>
                  ) : job.workModality === 'hybrid' ? (
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">
                      🏠 Híbrido
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200 text-[11px] font-medium">
                      🏢 Presencial
                    </span>
                  )}

                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                    {job.experienceLabel || (job.isZeroExperience ? 'Sin experiencia previa' : `${job.maxYearsExperience || 1} años de exp`)}
                  </span>
                </div>

                {/* Salary Tag */}
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-800 font-bold">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{job.salaryDisplayText || 'Salario a convenir'}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0">
                    {job.postedDateText || 'Reciente'}
                  </span>
                </div>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1">
                  {(job.requiredSkills || []).slice(0, 4).map((skill: string, idx: number) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-indigo-600 font-bold flex items-center gap-1 group-hover:underline">
                  <span>Ver detalles y postulación</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>

                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {job.source}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Subtle Candidate Visibility Banner */}
      {!user && (
        <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-amber-950/90 via-slate-900/95 to-indigo-950/90 text-white border border-amber-500/30 shadow-lg flex flex-col md:flex-row items-center justify-between gap-5 my-6 backdrop-blur-sm">
          <div className="flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-400/20">
                  Ventas, TAT & Proyectos
                </span>
                <span className="text-xs text-slate-400 font-medium">100% Opcional & Gratuito</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
                ¿Quieres que te ayudemos a tener más visibilidad con empresas comerciales?
              </h4>
              <p className="text-xs sm:text-sm text-slate-300">
                Crea tu perfil gratis para que empresas de consumo masivo, retail y distribución encuentren tu hoja de vida.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow transition-all cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Destacar con Google</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
            >
              Crear Perfil Gratis
            </button>
          </div>
        </div>
      )}

      {/* Load More Pagination */}
      {filteredJobs.length > displayCount && (
        <div className="text-center pt-4 pb-2">
          <button
            onClick={() => setDisplayCount(prev => prev + 24)}
            className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-amber-400 hover:text-amber-800 font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            Cargar más ofertas comerciales (+24) · Mostrando {Math.min(displayCount, filteredJobs.length)} de {filteredJobs.length}
          </button>
        </div>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-extrabold uppercase">
                    {selectedJob.categoryLabel || 'Ventas & Comercial'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    🇨🇴 100% Español
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 leading-tight">
                  {selectedJob.title}
                </h2>
                <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedJob.companyName}</span>
                  <span className="text-slate-300">·</span>
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedJob.displayLocation}</span>
                </p>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-slate-700 text-xs sm:text-sm leading-relaxed">
              
              {/* Highlight Box */}
              <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-950 text-xs">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>Oferta Verificada & Condiciones</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-amber-900">
                  <div><strong>Salario:</strong> {selectedJob.salaryDisplayText}</div>
                  <div><strong>Contrato:</strong> {selectedJob.contractTypeLabel || 'No especificado'}</div>
                  <div><strong>Experiencia:</strong> {selectedJob.experienceLabel || (selectedJob.isZeroExperience ? 'Sin experiencia' : '1+ años')}</div>
                  <div><strong>Modalidad:</strong> {selectedJob.isRemote ? 'Remoto' : (selectedJob.workModality === 'hybrid' ? 'Híbrido' : 'Presencial')}</div>
                  <div className="col-span-2"><strong>Ubicación:</strong> {selectedJob.displayLocation}</div>
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Habilidades y Competencias
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedJob.requiredSkills || []).map((skill: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Descripción del Puesto
                </h3>
                <p className="whitespace-pre-line text-slate-600 leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              {/* Source Origin & Provenance Box */}
              <div className="p-3.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>Origen de la Vacante:</span>
                  <span className="capitalize font-semibold text-indigo-700">
                    {selectedJob.isLinkedInPost 
                      ? `Convocatoria Directa de Reclutador (${selectedJob.postAuthor || 'Equipo de Selección'})` 
                      : selectedJob.source === 'computrabajo' ? 'Computrabajo Colombia' 
                      : selectedJob.source === 'elempleo' ? 'ElEmpleo Colombia' 
                      : selectedJob.source === 'linkedin' ? 'LinkedIn Jobs Colombia' 
                      : 'Portal de Carreras de la Empresa'}
                  </span>
                </div>
                {selectedJob.contactEmail && (
                  <p className="text-[11px] text-slate-500">
                    📌 <strong>Canal de aplicación:</strong> Envío directo de hoja de vida al buzón de talento <code>{selectedJob.contactEmail}</code>.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                Cerrar
              </button>

              {selectedJob.sourceUrl?.startsWith('mailto:') || selectedJob.contactEmail ? (
                <a
                  href={selectedJob.sourceUrl?.startsWith('mailto:') ? selectedJob.sourceUrl : `mailto:${selectedJob.contactEmail}?subject=${encodeURIComponent(`Postulación: ${selectedJob.title} - ${selectedJob.companyName}`)}`}
                  onClick={() => markJobAsViewed(selectedJob.id)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>✉️ Enviar HV por Correo ({selectedJob.contactEmail || selectedJob.sourceUrl?.replace('mailto:', '').split('?')[0]})</span>
                </a>
              ) : (
                <a
                  href={selectedJob.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => markJobAsViewed(selectedJob.id)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  <span>Postularme en la fuente oficial</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
