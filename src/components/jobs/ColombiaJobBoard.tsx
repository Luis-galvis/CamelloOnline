'use client';

import { useState, useMemo, Fragment } from 'react';
import Link from 'next/link';
import { 
  Search, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  ExternalLink, 
  X, 
  ArrowUpDown,
  Database,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  Sparkles,
  ArrowRight,
  Mail,
  MessageSquare,
  UserCheck,
  Trophy
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useAuth } from '@/lib/context/AuthContext';
import { JobPost } from '@/types';
import { detectJobCategory, detectTechCategory } from '@/lib/services/scrapers/category-detector';
import { isTechJob } from '@/lib/services/scrapers/tech-filter';
import { detectExperience } from '@/lib/services/scrapers/experience-detector';
import { normalizeLocation } from '@/lib/services/scrapers/location-normalizer';
import { detectContractType, getContractTypeLabel } from '@/lib/services/scrapers/contract-detector';
import { calculateJobAgeHours } from '@/lib/services/scrapers/date-extractor';
import { JobPostingJsonLd } from '@/components/seo/JsonLdSchemas';
import { InlinePromoCard } from '@/components/monetization/InlinePromoCard';

export function ColombiaJobBoard() {
  const { jobs, appliedJobIds, viewedJobIds, markJobAsViewed } = useAppStore();
  const { user, openAuthModal, signInWithGoogle } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' | 'software_dev' | 'data_ai' | 'qa_testing' | 'it_support' | 'ui_ux_product'
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedEnglish, setSelectedEnglish] = useState('all');
  const [selectedModality, setSelectedModality] = useState('all');
  const [selectedContract, setSelectedContract] = useState('all');
  const [selectedSalary, setSelectedSalary] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [selectedApplicantTier, setSelectedApplicantTier] = useState('all'); // 'all' | 'low' | 'medium' | 'high'
  const [selectedFreshness, setSelectedFreshness] = useState('all');
  const [selectedPostType, setSelectedPostType] = useState('all'); // 'all' | 'posts_only' | 'boards_only'
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest' | 'salary_desc' | 'salary_asc' | 'zero_exp_first'
  
  const [selectedJobModal, setSelectedJobModal] = useState<JobPost | null>(null);
  const [displayCount, setDisplayCount] = useState(20);

  // Helper functions for classification
  const isJobLinkedInPost = (job: JobPost): boolean => {
    if (!job) return false;
    if (job.isLinkedInPost) return true;
    const url = (job.sourceUrl || '').toLowerCase();
    if (url.includes('linkedin.com/posts/') || url.includes('linkedin.com/feed/update/') || url.includes('linkedin.com/search/results/content')) return true;
    if (job.sourceAts === 'linkedin_post') return true;
    return false;
  };

  const getJobLocInfo = (job: JobPost) => {
    return normalizeLocation(job.locationCity || job.displayLocation || 'Colombia', `${job.title || ''} ${job.description || ''}`);
  };

  const isJobRemote = (job: JobPost): boolean => {
    return getJobLocInfo(job).isRemote;
  };

  const isJobZeroExp = (job: JobPost): boolean => {
    const exp = detectExperience(job.title || '', job.description || '');
    return exp.isZeroExperience;
  };

  const getJobCategory = (job: JobPost): string => {
    if (job.category) return job.category;
    return detectJobCategory(job.title, job.description || '').category;
  };

  const getJobExperienceTier = (job: JobPost): string => {
    const exp = detectExperience(job.title || '', job.description || '');
    return exp.experienceTier;
  };

  const getJobExperienceLabel = (job: JobPost): string => {
    const exp = detectExperience(job.title || '', job.description || '');
    return exp.experienceLabel;
  };

  const getJobContractLabel = (job: JobPost): string => {
    const detected = detectContractType(job.title || '', job.description || '');
    const cType = detected.contractType !== 'no_especificado' ? detected.contractType : (job.contractType || 'no_especificado');
    return getContractTypeLabel(cType);
  };

  const getResilientJobUrl = (job: JobPost): string => {
    const url = (job.sourceUrl || '').trim();
    if (!url || url.includes('{{') || url.includes('undefined')) {
      return `https://www.google.com/search?q=${encodeURIComponent((job.companyName || '') + ' ' + (job.title || '') + ' vacante empleo Colombia')}`;
    }
    // Clean recruiter post search URLs on LinkedIn to ensure matches
    if (url.includes('linkedin.com/search/results/')) {
      const cleanKeywords = (job.postAuthor ? `${job.postAuthor} ${job.companyName}` : `${job.companyName} ${job.title}`)
        .replace(/[&()#|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(cleanKeywords)}&origin=GLOBAL_SEARCH_HEADER`;
    }
    // Standardize co.linkedin.com to www.linkedin.com for max compatibility
    if (url.includes('co.linkedin.com/jobs/view/')) {
      return url.replace('co.linkedin.com', 'www.linkedin.com');
    }
    return url;
  };

  const getJobAgeHours = (job: JobPost): number => {
    return calculateJobAgeHours(job.postedDateText, job.createdAt);
  };

  // 1. Filtrar vacantes
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const isRemote = isJobRemote(job);
      const isZero = isJobZeroExp(job);
      const cat = getJobCategory(job);

      // 1. Filtro de Categoría / Especialidad Tech (Data, AI, QA, Dev, etc.) y No-Tech
      const TECH_CATEGORIES = new Set(['data_ai', 'software_dev', 'qa_testing', 'it_support', 'ui_ux_product']);
      if (selectedCategory === 'all') {
        // En este portal Tech, por defecto mostramos estrictamente vacantes del sector Tech
        const isTech = isTechJob(job.title, job.description || '') && TECH_CATEGORIES.has(cat);
        if (!isTech) return false;
      } else if (selectedCategory === 'all_inclusive') {
        // Opción explícita para explorar todas las vacantes de Colombia (Tech + Ventas + Remoto + Prácticas)
      } else if (selectedCategory === 'general_remote') {
        const isSena = cat === 'general_remote' || /\b(aprendiz|sena|practicante|pasante|semillero|auxiliar)\b/i.test(`${job.title} ${job.description || ''}`);
        if (!isSena) return false;
      } else {
        if (cat !== selectedCategory) return false;
      }

      const locInfo = getJobLocInfo(job);

      // 2. Filtro de Modalidad
      if (selectedModality === 'remote' && !locInfo.isRemote) return false;
      if (selectedModality === 'hybrid' && locInfo.workModality !== 'hybrid') return false;
      if (selectedModality === 'on_site' && locInfo.workModality !== 'on_site') return false;

      // 3. Filtro de Ubicación
      if (selectedLocation !== 'all') {
        if (selectedLocation === 'remoto_colombia') {
          if (!locInfo.isRemote) return false;
        } else {
          const key = (locInfo.filterKey || job.locationFilterKey || '').toLowerCase();
          const city = (locInfo.city || job.locationCity || '').toLowerCase();
          const display = (locInfo.displayLocation || job.displayLocation || '').toLowerCase();

          if (selectedLocation === 'bogota' && !key.includes('bogota') && !city.includes('bogot') && !display.includes('bogot')) return false;
          if (selectedLocation === 'medellin' && !key.includes('medellin') && !city.includes('medell') && !display.includes('medell')) return false;
          if (selectedLocation === 'cali' && !key.includes('cali') && !city.includes('cali') && !display.includes('cali')) return false;
          if (selectedLocation === 'barranquilla' && !key.includes('barranquilla') && !city.includes('barranquilla') && !display.includes('barranquilla')) return false;
          if (selectedLocation === 'bucaramanga' && !key.includes('bucaramanga') && !city.includes('bucaramanga') && !display.includes('bucaramanga')) return false;
          if (selectedLocation === 'ibague' && !key.includes('ibague') && !city.includes('ibag') && !display.includes('ibag') && !city.includes('tolima')) return false;
          if (selectedLocation === 'eje_cafetero' && !key.includes('eje_cafetero') && !city.includes('pereira') && !city.includes('manizales') && !city.includes('armenia')) return false;
        }
      }

      // 4. Filtro de Experiencia Granular (0 exp, 6 meses, 1 año, 2-3 años, 3-4 años, 5+ años)
      if (selectedExperience !== 'all') {
        if (selectedExperience === 'zero_exp') {
          if (!isZero) return false;
        } else {
          const tier = getJobExperienceTier(job);
          if (selectedExperience !== tier) return false;
        }
      }

      // 5. Filtro de Tipo de Contrato
      if (selectedContract !== 'all') {
        const detected = detectContractType(job.title || '', job.description || '');
        const cType = detected.contractType !== 'no_especificado' ? detected.contractType : (job.contractType || 'no_especificado');
        if (selectedContract === 'indefinido') {
          if (cType !== 'indefinido') return false;
        } else if (selectedContract === 'no_especificado') {
          if (cType !== 'no_especificado') return false;
        } else {
          if (selectedContract !== cType) return false;
        }
      }

      // 6. Filtro de Salario
      if (selectedSalary === 'disclosed_only' && !job.salaryDisclosed) {
        return false;
      }

      // 7. Filtro de Idioma
      if (selectedEnglish === 'no_english' && job.requiresEnglish) return false;
      if (selectedEnglish === 'requires_english' && !job.requiresEnglish) return false;

      // 8. Filtro de Postulaciones / Demanda
      if (selectedApplicantTier !== 'all') {
        const tier = job.applicantTier || 'low';
        if (selectedApplicantTier !== tier) return false;
      }

      // 9. Filtro de Fecha de publicación
      if (selectedFreshness !== 'all') {
        const ageHours = getJobAgeHours(job);
        if (selectedFreshness === 'today' && ageHours > 24) return false;
        if (selectedFreshness === '3days' && ageHours > 72) return false;
        if (selectedFreshness === '7days' && ageHours > 168) return false;
      }

      // 10. Filtro de Tipo de Publicación (Posts de Reclutadores / LinkedIn vs Tableros Tradicionales)
      if (selectedPostType === 'posts_only') {
        const isPost = isJobLinkedInPost(job);
        if (!isPost) return false;
      } else if (selectedPostType === 'boards_only') {
        const isPost = isJobLinkedInPost(job);
        if (isPost) return false;
      }

      // 11. Búsqueda por texto
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (job.title || '').toLowerCase().includes(q);
        const matchComp = (job.companyName || '').toLowerCase().includes(q);
        const matchLoc = ((job.displayLocation || '') + ' ' + (job.locationCity || '')).toLowerCase().includes(q);
        const matchDesc = (job.description || '').toLowerCase().includes(q);
        const matchAuthor = (job.postAuthor || '').toLowerCase().includes(q);
        const matchSkill = job.requiredSkills?.some(s => s.toLowerCase().includes(q));
        if (!matchTitle && !matchComp && !matchLoc && !matchDesc && !matchSkill && !matchAuthor) return false;
      }

      return true;
    });
  }, [
    jobs, 
    selectedCategory, 
    selectedLocation, 
    selectedEnglish, 
    selectedModality, 
    selectedContract, 
    selectedSalary, 
    selectedExperience, 
    selectedApplicantTier,
    selectedFreshness, 
    selectedPostType,
    searchQuery
  ]);

  // 2. Ordenamiento riguroso por frescura relativa, ranking o salario
  const computeWeeklyScore = (job: JobPost): number => {
    let s = 0;
    if (isJobZeroExp(job)) s += 40;
    if (isJobRemote(job)) s += 25;
    const sal = Number(job.salaryMinUsd) || 0;
    if (job.salaryDisclosed || (sal > 0 && sal !== 700 && sal !== 1500)) s += 20;
    if (job.currency === 'USD' || sal >= 1000) s += 15;
    const ageHours = getJobAgeHours(job);
    if (ageHours < 168) s += 10;
    if (ageHours < 48) s += 5;
    const src = (job.sourceUrl || '').toLowerCase();
    if (src.includes('himalayas') || src.includes('greenhouse') || src.includes('lever') || src.includes('ashby')) s += 5;
    return s;
  };

  const isGenericCompany = (name: string): boolean => {
    const n = (name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (!n || n === 'empresa' || n === 'compania' || n === 'confidencial') return true;
    return /^(empresa verificada|empresa confidencial|empresa remota|importante empresa|reconocida)/.test(n);
  };

  const weeklyTopJobs = useMemo(() => {
    return jobs
      .filter(j => !isGenericCompany(j.companyName))
      .map(job => ({ job, score: computeWeeklyScore(job) }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return getJobAgeHours(a.job) - getJobAgeHours(b.job);
      })
      .slice(0, 6);
  }, [jobs]);

  const sortedJobs = useMemo(() => {
    return [...filteredJobs].sort((a, b) => {
      if (sortOrder === 'weekly_ranking') {
        const diff = computeWeeklyScore(b) - computeWeeklyScore(a);
        if (diff !== 0) return diff;
        return getJobAgeHours(a) - getJobAgeHours(b);
      }
      if (sortOrder === 'newest') {
        const ageA = getJobAgeHours(a);
        const ageB = getJobAgeHours(b);
        if (Math.abs(ageA - ageB) > 0.1) {
          return ageA - ageB; // Menor edad en horas = más reciente primero
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortOrder === 'oldest') {
        const ageA = getJobAgeHours(a);
        const ageB = getJobAgeHours(b);
        if (Math.abs(ageA - ageB) > 0.1) {
          return ageB - ageA; // Mayor edad = más antigua primero
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortOrder === 'salary_desc') {
        const salA = a.salaryDisclosed ? (a.salaryMaxUsd || 0) : -1;
        const salB = b.salaryDisclosed ? (b.salaryMaxUsd || 0) : -1;
        return salB - salA;
      }
      if (sortOrder === 'salary_asc') {
        const salA = a.salaryDisclosed ? (a.salaryMinUsd || 0) : 999999;
        const salB = b.salaryDisclosed ? (b.salaryMinUsd || 0) : 999999;
        return salA - salB;
      }
      if (sortOrder === 'zero_exp_first') {
        const zeroA = isJobZeroExp(a);
        const zeroB = isJobZeroExp(b);
        if (zeroA && !zeroB) return -1;
        if (!zeroA && zeroB) return 1;
        return getJobAgeHours(a) - getJobAgeHours(b);
      }
      return getJobAgeHours(a) - getJobAgeHours(b);
    });
  }, [filteredJobs, sortOrder]);

  const visibleJobs = sortedJobs.slice(0, displayCount);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLocation('all');
    setSelectedEnglish('all');
    setSelectedModality('all');
    setSelectedContract('all');
    setSelectedSalary('all');
    setSelectedExperience('all');
    setSelectedApplicantTier('all');
    setSelectedFreshness('all');
    setSortOrder('newest');
  };

  const hasActiveFilters = 
    searchQuery || 
    selectedCategory !== 'all' ||
    selectedLocation !== 'all' || 
    selectedEnglish !== 'all' || 
    selectedModality !== 'all' || 
    selectedContract !== 'all' ||
    selectedSalary !== 'all' || 
    selectedExperience !== 'all' || 
    selectedApplicantTier !== 'all' ||
    selectedFreshness !== 'all';

  const TECH_CATEGORIES = useMemo(() => new Set(['data_ai', 'software_dev', 'qa_testing', 'it_support', 'ui_ux_product']), []);

  const techJobs = useMemo(() => {
    return jobs.filter(j => {
      const cat = getJobCategory(j);
      return isTechJob(j.title, j.description || '') && TECH_CATEGORIES.has(cat);
    });
  }, [jobs, TECH_CATEGORIES]);

  const totalTechCount = techJobs.length;
  const totalRemoteCount = useMemo(() => techJobs.filter(isJobRemote).length, [techJobs]);
  const totalZeroExpCount = useMemo(() => techJobs.filter(j => getJobExperienceTier(j) === 'zero_exp').length, [techJobs]);
  const totalSixMonthsCount = useMemo(() => techJobs.filter(j => getJobExperienceTier(j) === 'six_months').length, [techJobs]);
  const totalOneYearCount = useMemo(() => techJobs.filter(j => getJobExperienceTier(j) === 'one_year').length, [techJobs]);
  const totalTwoToThreeCount = useMemo(() => techJobs.filter(j => getJobExperienceTier(j) === 'two_to_three').length, [techJobs]);
  const totalSalaryDisclosedCount = useMemo(() => techJobs.filter(j => j.salaryDisclosed).length, [techJobs]);
  const totalNoEnglishCount = useMemo(() => techJobs.filter(j => !j.requiresEnglish).length, [techJobs]);
  const totalDataAiCount = useMemo(() => techJobs.filter(j => getJobCategory(j) === 'data_ai').length, [techJobs]);
  const totalQaCount = useMemo(() => techJobs.filter(j => getJobCategory(j) === 'qa_testing').length, [techJobs]);
  const totalSoftwareDevCount = useMemo(() => techJobs.filter(j => getJobCategory(j) === 'software_dev').length, [techJobs]);
  const totalLinkedInPostsCount = useMemo(() => techJobs.filter(isJobLinkedInPost).length, [techJobs]);
  const totalSalesCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'sales_commercial').length, [jobs]);
  const totalCustomerCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'customer_service').length, [jobs]);
  const totalFinanceCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'finance_accounting').length, [jobs]);
  const totalLogisticsCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'logistics_operations').length, [jobs]);
  const totalHealthCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'health_nursing').length, [jobs]);
  const totalSenaCount = useMemo(() => jobs.filter(j => getJobCategory(j) === 'general_remote' || /\b(aprendiz|sena|practicante|pasante|semillero|auxiliar)\b/i.test(`${j.title} ${j.description || ''}`)).length, [jobs]);

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto pt-2">
      <JobPostingJsonLd jobs={sortedJobs} />

      {/* SEO Hero Header */}
      <header className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                Camello Online <span className="text-amber-600">Colombia</span>
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                🇨🇴 Bolsa Oficial
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-medium leading-relaxed">
              Encuentra camello real y verificado en Colombia y el exterior: Tecnología, Inteligencia Artificial, Ventas y Trabajo Remoto en USD y COP. Sin intermediarios y 100% gratuito.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto w-full sm:w-auto">
            <Link
              href="/mejores-de-la-semana"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-extrabold shadow-xs transition-all whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-white shrink-0" />
              <span>Ranking de la Semana</span>
            </Link>
            <Link
              href="/servicios"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 text-xs font-extrabold shadow-xs transition-all whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Revisión CV · Pro</span>
            </Link>
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-left sm:text-right shrink-0">
              <div className="text-xs font-bold text-slate-900">+{jobs.length} vacantes</div>
              <div className="text-[10px] text-emerald-600 font-semibold">Verificadas a diario</div>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Weekly Top Jobs Showcase */}
      {weeklyTopJobs.length > 0 && (
        <section className="rounded-2xl p-4 sm:p-6 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-amber-500/30 shadow-md text-white space-y-4 overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Destacadas de esta semana</span>
              </div>
              <h2 className="text-base sm:text-xl font-black tracking-tight text-white">
                🏆 Los Mejores <span className="text-amber-400">Camellos</span> de la Semana
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                Top seleccionado por nuestro algoritmo: prioriza ofertas sin experiencia, 100% remotas, con salario publicado y recién salidas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setSortOrder(sortOrder === 'weekly_ranking' ? 'newest' : 'weekly_ranking')}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border whitespace-nowrap ${
                  sortOrder === 'weekly_ranking'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
                }`}
              >
                {sortOrder === 'weekly_ranking' ? '✓ Ordenado por Ranking' : 'Ordenar por Score'}
              </button>
              <Link
                href="/mejores-de-la-semana"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs font-extrabold shadow-sm transition-all whitespace-nowrap"
              >
                <span>Ver Top 15 completo</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {weeklyTopJobs.map(({ job, score }, idx) => {
              const locInfo = getJobLocInfo(job);
              const isZero = isJobZeroExp(job);
              return (
                <div
                  key={job.id}
                  onClick={() => {
                    markJobAsViewed(job.id);
                    setSelectedJobModal(job);
                  }}
                  className="group relative rounded-xl p-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/50 transition-all cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`shrink-0 w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shadow-xs ${
                          idx === 0
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-900'
                            : idx === 2
                            ? 'bg-amber-700 text-amber-100'
                            : 'bg-slate-800 text-amber-400 border border-slate-700'
                        }`}>
                          #{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-300 truncate">
                          {job.companyName}
                        </span>
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] font-black">
                        ⚡ {score} pts
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                      {job.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {isZero && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                        🌱 Sin exp
                      </span>
                    )}
                    {locInfo.isRemote && (
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 text-[10px] font-bold">
                        🏠 Remoto
                      </span>
                    )}
                    {job.salaryDisclosed && job.salaryDisplayText ? (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30 text-[10px] font-bold truncate max-w-[170px]">
                        💰 {job.salaryDisplayText}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 truncate">
                        📍 {locInfo.displayLocation}
                      </span>
                    )}
                  </div>
                </div>
                {idx === 3 && <InlinePromoCard variant="candidate" />}
                {idx === 9 && <InlinePromoCard variant="company" />}
                {idx > 9 && (idx - 9) % 12 === 0 && (
                  <InlinePromoCard variant={((idx - 9) / 12) % 2 === 1 ? 'candidate' : 'company'} />
                )}
                </Fragment>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Comprehensive Filters */}
      <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
        
        {/* Search Bar + Sort Order Dropdown */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por cargo (Analista de Datos, QA, React, Python, Machine Learning), tecnología o empresa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="sm:w-64">
            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3 pointer-events-none" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer truncate"
              >
                <option value="newest">Más recientes primero</option>
                <option value="weekly_ranking">🏆 Ranking de la semana (Score)</option>
                <option value="oldest">Más antiguas primero</option>
                <option value="salary_desc">Mayor salario primero</option>
                <option value="salary_asc">Menor salario primero</option>
                <option value="zero_exp_first">0 Años / Trainee primero</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dropdown Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          
          {/* Especialidad / Área Tech */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Área Tech
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedCategory !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">💻 Todas las áreas Tech ({totalTechCount})</option>
              <option value="all_inclusive">🌐 Ver Todas las Vacantes ({jobs.length})</option>
              <option value="general_remote">🎓 Aprendices SENA & Prácticas ({totalSenaCount})</option>
              <option value="software_dev">💻 Desarrollo Software ({totalSoftwareDevCount})</option>
              <option value="data_ai">📊 Datos & IA ({totalDataAiCount})</option>
              <option value="qa_testing">🧪 QA & Testing ({totalQaCount})</option>
              <option value="it_support">☁️ Soporte TI & Cloud</option>
              <option value="ui_ux_product">🎨 UI/UX & Producto</option>
              <option value="sales_commercial">💼 Ventas & Comercial ({totalSalesCount})</option>
              <option value="customer_service">📞 Servicio al Cliente & BPO ({totalCustomerCount})</option>
              <option value="finance_accounting">📑 Contabilidad & Finanzas ({totalFinanceCount})</option>
              <option value="logistics_operations">📦 Logística & Operaciones ({totalLogisticsCount})</option>
              <option value="health_nursing">🏥 Salud & Enfermería ({totalHealthCount})</option>
            </select>
          </div>

          {/* Experiencia */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Experiencia
            </label>
            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedExperience !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Cualquier experiencia</option>
              <option value="zero_exp">0 Años (Sin experiencia / Trainee)</option>
              <option value="six_months">6 Meses de experiencia</option>
              <option value="one_year">1 Año de experiencia</option>
              <option value="two_to_three">2 a 3 Años de experiencia</option>
              <option value="three_to_four">3 a 4 Años de experiencia</option>
              <option value="more_than_five">Más de 5 Años de experiencia</option>
            </select>
          </div>

          {/* Modalidad */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Modalidad
            </label>
            <select
              value={selectedModality}
              onChange={(e) => setSelectedModality(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedModality !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Todas</option>
              <option value="remote">Remoto 100%</option>
              <option value="hybrid">Híbrido</option>
              <option value="on_site">Presencial</option>
            </select>
          </div>

          {/* Tipo de Contrato */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Tipo de Contrato
            </label>
            <select
              value={selectedContract}
              onChange={(e) => setSelectedContract(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedContract !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Todos los contratos</option>
              <option value="indefinido">Término Indefinido</option>
              <option value="fijo">Término Fijo</option>
              <option value="obra_labor">Obra o Labor</option>
              <option value="prestacion_servicios">Prestación de Servicios</option>
              <option value="aprendizaje">Aprendizaje / Prácticas</option>
              <option value="no_especificado">A convenir / No especificado</option>
            </select>
          </div>

          {/* Ubicación */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Ubicación
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedLocation !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Toda Colombia</option>
              <option value="remoto_colombia">Remoto (Colombia)</option>
              <option value="bogota">Bogotá, D.C.</option>
              <option value="medellin">Medellín, Antioquia</option>
              <option value="cali">Cali, Valle</option>
              <option value="barranquilla">Barranquilla, Atlántico</option>
              <option value="bucaramanga">Bucaramanga, Santander</option>
              <option value="ibague">Ibagué, Tolima</option>
              <option value="eje_cafetero">Eje Cafetero</option>
            </select>
          </div>

          {/* Postulaciones / Demanda */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Postulaciones
            </label>
            <select
              value={selectedApplicantTier}
              onChange={(e) => setSelectedApplicantTier(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedApplicantTier !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Todas</option>
              <option value="low">⚡ &lt; 25 postulaciones</option>
              <option value="medium">👥 25 a 100</option>
              <option value="high">🔥 &gt; 100 postulaciones</option>
            </select>
          </div>

          {/* Salario */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Salario
            </label>
            <select
              value={selectedSalary}
              onChange={(e) => setSelectedSalary(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedSalary !== 'all' 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Todos los salarios</option>
              <option value="disclosed_only">Solo con salario visible</option>
            </select>
          </div>

          {/* Idioma */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Idioma
            </label>
            <select
              value={selectedEnglish}
              onChange={(e) => setSelectedEnglish(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer truncate ${
                selectedEnglish !== 'all' 
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold' 
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="all">Todos los idiomas</option>
              <option value="no_english">Español (Sin inglés)</option>
              <option value="requires_english">Requiere inglés</option>
            </select>
          </div>

        </div>

        {/* Quick Filter Buttons & Active Count */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs">
          
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-medium mr-1 text-[11px]">Accesos directos:</span>

            {/* Quick Filter: Ranking de la semana */}
            <button
              onClick={() => setSortOrder(sortOrder === 'weekly_ranking' ? 'newest' : 'weekly_ranking')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                sortOrder === 'weekly_ranking'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                  : 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>🏆 Ranking de la Semana</span>
            </button>

            {/* Quick Filter: Posts de Reclutadores */}
            <button
              onClick={() => setSelectedPostType(selectedPostType === 'posts_only' ? 'all' : 'posts_only')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedPostType === 'posts_only' 
                  ? 'bg-indigo-700 text-white shadow-sm' 
                  : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Posts de Reclutadores ({totalLinkedInPostsCount})</span>
            </button>

            {/* Datos & IA */}
            <button
              onClick={() => setSelectedCategory(selectedCategory === 'data_ai' ? 'all' : 'data_ai')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === 'data_ai' 
                  ? 'bg-sky-700 text-white' 
                  : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
              }`}
            >
              Datos & IA ({totalDataAiCount})
            </button>

            {/* QA & Testing */}
            <button
              onClick={() => setSelectedCategory(selectedCategory === 'qa_testing' ? 'all' : 'qa_testing')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === 'qa_testing' 
                  ? 'bg-amber-700 text-white' 
                  : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              QA & Testing ({totalQaCount})
            </button>

            {/* Remoto */}
            <button
              onClick={() => setSelectedModality(selectedModality === 'remote' ? 'all' : 'remote')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedModality === 'remote' 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Remoto ({totalRemoteCount})
            </button>

            {/* Sin experiencia */}
            <button
              onClick={() => setSelectedExperience(selectedExperience === 'zero_exp' ? 'all' : 'zero_exp')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedExperience === 'zero_exp' 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Sin exp ({totalZeroExpCount})
            </button>

            {/* Sin inglés */}
            <button
              onClick={() => setSelectedEnglish(selectedEnglish === 'no_english' ? 'all' : 'no_english')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedEnglish === 'no_english' 
                  ? 'bg-emerald-700 text-white' 
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Sin inglés ({totalNoEnglishCount})
            </button>

            {/* 6 Meses */}
            <button
              onClick={() => setSelectedExperience(selectedExperience === 'six_months' ? 'all' : 'six_months')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedExperience === 'six_months' 
                  ? 'bg-orange-700 text-white' 
                  : 'bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100'
              }`}
            >
              6 Meses ({totalSixMonthsCount})
            </button>

            {/* 1 Año */}
            <button
              onClick={() => setSelectedExperience(selectedExperience === 'one_year' ? 'all' : 'one_year')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedExperience === 'one_year' 
                  ? 'bg-emerald-700 text-white' 
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              1 Año ({totalOneYearCount})
            </button>

            {/* 2 a 3 Años */}
            <button
              onClick={() => setSelectedExperience(selectedExperience === 'two_to_three' ? 'all' : 'two_to_three')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedExperience === 'two_to_three' 
                  ? 'bg-indigo-700 text-white' 
                  : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              2 a 3 Años ({totalTwoToThreeCount})
            </button>

            {/* Con salario */}
            <button
              onClick={() => setSelectedSalary(selectedSalary === 'disclosed_only' ? 'all' : 'disclosed_only')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedSalary === 'disclosed_only' 
                  ? 'bg-emerald-800 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Con salario ({totalSalaryDisclosedCount})
            </button>

            {/* Prácticas / Aprendiz */}
            <button
              onClick={() => setSelectedContract(selectedContract === 'aprendizaje' ? 'all' : 'aprendizaje')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedContract === 'aprendizaje' 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Prácticas / Aprendiz
            </button>
          </div>

          {/* Active Results Summary & Reset */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium text-xs">
              {filteredJobs.length} ofertas encontradas
            </span>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline transition-colors cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>

        </div>

      </section>

      {/* Main Jobs Listing */}
      <section className="space-y-4">
        
        {visibleJobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              No encontramos ofertas con los filtros seleccionados
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Intenta ampliando la ubicación, ajustando la experiencia requerida o limpiando la búsqueda.
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleJobs.map((job, idx) => {
              const locInfo = getJobLocInfo(job);
              const isRem = locInfo.isRemote;
              const cat = getJobCategory(job);
              const isLiPost = isJobLinkedInPost(job);
              const isApplied = appliedJobIds?.includes(job.id);
              const isViewed = viewedJobIds?.includes(job.id);
              const contractLabel = getJobContractLabel(job);

              return (
                <Fragment key={job.id}>
                <div
                  className={`rounded-xl p-5 border transition-all duration-150 flex flex-col justify-between gap-4 ${
                    isApplied
                      ? 'border-emerald-300 bg-emerald-50/40 hover:border-emerald-400 hover:shadow-md'
                      : isViewed
                      ? 'border-emerald-200/90 bg-emerald-50/25 hover:border-emerald-300 hover:shadow-sm'
                      : isLiPost 
                      ? 'bg-white border-indigo-200/80 bg-gradient-to-r from-white via-indigo-50/20 to-white hover:border-indigo-300 hover:shadow-md' 
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="space-y-3">
                    
                    {/* Header Row: Company, Location, Date & Badges */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 shadow-xs ${
                          isApplied ? 'bg-emerald-600 text-white' : isLiPost ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                        }`}>
                          {job.companyName ? job.companyName.charAt(0).toUpperCase() : 'E'}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-slate-800">
                              {job.companyName}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>
                                {locInfo.displayLocation}
                              </span>
                            </span>
                          </div>
                          {isLiPost && job.postAuthor && (
                            <div className="flex items-center gap-1 text-[11px] text-indigo-700 font-medium mt-0.5">
                              <UserCheck className="w-3 h-3 text-indigo-600" />
                              <span>Post de: <strong>{job.postAuthor}</strong> {job.postAuthorHeadline ? `(${job.postAuthorHeadline.slice(0, 45)}...)` : ''}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Tag Badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        
                        {/* Status Badge: Postulado / Ya Revisada */}
                        {isApplied ? (
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Postulado</span>
                          </span>
                        ) : isViewed ? (
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100/70 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Revisada</span>
                          </span>
                        ) : null}

                        {/* LinkedIn Post Distinct Badge */}
                        {isLiPost && (
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 flex items-center gap-1 shadow-2xs">
                            <MessageSquare className="w-3 h-3 text-indigo-700" />
                            <span>Post de LinkedIn</span>
                          </span>
                        )}

                        {/* Category Tag */}
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          cat === 'data_ai'
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : cat === 'qa_testing'
                            ? 'bg-amber-50 text-amber-900 border-amber-200'
                            : cat === 'it_support'
                            ? 'bg-purple-50 text-purple-900 border-purple-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {cat === 'data_ai' ? 'Datos & IA' : cat === 'qa_testing' ? 'QA & Testing' : cat === 'it_support' ? 'Soporte & Cloud' : 'Desarrollo'}
                        </span>

                        {/* Contract Type Badge */}
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          contractLabel === 'Término Indefinido'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : contractLabel.includes('Aprendizaje')
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : contractLabel === 'Obra o Labor'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : contractLabel.includes('Servicios')
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {contractLabel}
                        </span>

                        {/* Modality Badge */}
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          locInfo.isRemote 
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80' 
                            : locInfo.workModality === 'hybrid'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          {locInfo.isRemote ? 'Remoto' : (locInfo.workModality === 'hybrid' ? 'Híbrido' : 'Presencial')}
                        </span>

                        {/* Experience Badge */}
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          getJobExperienceTier(job) === 'zero_exp' 
                            ? 'bg-amber-50 text-amber-800 border-amber-200' 
                            : getJobExperienceTier(job) === 'six_months'
                            ? 'bg-orange-50 text-orange-800 border-orange-200'
                            : getJobExperienceTier(job) === 'one_year'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : getJobExperienceTier(job) === 'two_to_three'
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          {getJobExperienceLabel(job)}
                        </span>

                        {/* English Requirement */}
                        <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                          job.requiresEnglish 
                            ? 'bg-blue-50 text-blue-800 border-blue-200' 
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}>
                          {job.requiresEnglish ? 'Requiere inglés' : 'Español'}
                        </span>

                        {/* Applicant Count / Demanda Badge - ONLY IF PRESENT */}
                        {job.applicantCountText && (
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            {job.applicantCountText}
                          </span>
                        )}

                        {/* Date indicator */}
                        <span className="text-[11px] text-slate-400 font-medium ml-1">
                          {job.postedDateText || 'Reciente'}
                        </span>

                      </div>

                    </div>

                    {/* Job Title */}
                    <div>
                      <h2 
                        onClick={() => {
                          markJobAsViewed(job.id);
                          setSelectedJobModal(job);
                        }}
                        className="text-base sm:text-lg font-bold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors"
                      >
                        {job.title}
                      </h2>
                    </div>

                    {/* Salary Information */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500 font-medium">Salario:</span>
                      {job.salaryDisclosed ? (
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {job.salaryDisplayText}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">
                          No especificado en la oferta
                        </span>
                      )}
                    </div>

                    {/* Description Snippet */}
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed font-normal">
                      {job.description}
                    </p>

                    {/* Skills Tags */}
                    {job.requiredSkills && job.requiredSkills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {job.requiredSkills.slice(0, 6).map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      {isLiPost ? (
                        <span className="text-indigo-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Post verificado de reclutador
                        </span>
                      ) : (
                        'Oferta verificada para Colombia'
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          markJobAsViewed(job.id);
                          setSelectedJobModal(job);
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                      >
                        Ver detalle
                      </button>

                      {/* Direct Mail Application for Posts */}
                      {job.contactEmail && (
                        <a
                          href={`mailto:${job.contactEmail}?subject=${encodeURIComponent(`[Postulación RealJobs] ${job.title} - Hoja de Vida`)}`}
                          onClick={() => markJobAsViewed(job.id)}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Enviar CV</span>
                        </a>
                      )}

                      {job.sourceUrl && (
                        <a
                          href={getResilientJobUrl(job)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => markJobAsViewed(job.id)}
                          className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <span>
                            {isLiPost 
                              ? 'Ver Post en LinkedIn' 
                              : ((job.sourceUrl || '').toLowerCase().includes('takealuk') || (job.sourceUrl || '').toLowerCase().includes('luk')
                                ? 'Ver en Luk'
                                : ((job.sourceUrl || '').toLowerCase().includes('linkedin.com') 
                                  ? 'Ver en LinkedIn' 
                                  : ((job.sourceUrl || '').toLowerCase().includes('computrabajo') 
                                    ? 'Ver en Computrabajo' 
                                    : ((job.sourceUrl || '').toLowerCase().includes('elempleo') 
                                      ? 'Ver en ElEmpleo' 
                                      : ((job.sourceUrl || '').toLowerCase().includes('torre.ai') 
                                        ? 'Ver en Torre' 
                                        : ((job.sourceUrl || '').toLowerCase().includes('getonbrd') 
                                          ? 'Ver en Get on Board' 
                                          : 'Postularme'))))))}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                </div>
                {idx === 3 && <InlinePromoCard variant="candidate" />}
                {idx === 9 && <InlinePromoCard variant="company" />}
                {idx > 9 && (idx - 9) % 12 === 0 && (
                  <InlinePromoCard variant={((idx - 9) / 12) % 2 === 1 ? 'candidate' : 'company'} />
                )}
                </Fragment>
              );
            })}
          </div>
        )}

        {/* Subtle Visibility Banner for Non-Logged In Users */}
        {!user && (
          <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-indigo-900/90 via-slate-900/95 to-indigo-950/90 text-white border border-indigo-500/30 shadow-lg flex flex-col md:flex-row items-center justify-between gap-5 my-6 backdrop-blur-sm">
            <div className="flex items-center gap-4 text-left">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 text-indigo-300">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded-md border border-indigo-400/20">
                    Impulsa tu carrera
                  </span>
                  <span className="text-xs text-slate-400 font-medium">100% Opcional & Gratuito</span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  ¿Quieres que te ayudemos a tener más visibilidad con empresas contratantes?
                </h4>
                <p className="text-xs sm:text-sm text-slate-300">
                  Regístrate gratis para que reclutadores verificados puedan encontrar tu perfil, ver tu CV y contactarte directamente.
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
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all cursor-pointer whitespace-nowrap"
              >
                Crear Perfil Gratis
              </button>
            </div>
          </div>
        )}

        {/* Load More Pagination for all users */}
        {sortedJobs.length > displayCount && (
          <div className="text-center pt-4 pb-2">
            <button
              onClick={() => setDisplayCount(prev => prev + 25)}
              className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 font-semibold text-xs shadow-xs transition-all cursor-pointer"
            >
              Cargar más ofertas (+25) · Mostrando {visibleJobs.length} de {sortedJobs.length}
            </button>
          </div>
        )}

      </section>

      {/* Clean Detailed Job Modal */}
      {selectedJobModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-7 space-y-5 shadow-xl border border-slate-200">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-800">{selectedJobModal.companyName}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs text-slate-500">{getJobLocInfo(selectedJobModal).displayLocation}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {selectedJobModal.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedJobModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* LinkedIn Post Recruiter Direct Info Box */}
            {(isJobLinkedInPost(selectedJobModal) || selectedJobModal.contactEmail) && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50 via-sky-50 to-indigo-50 border border-indigo-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-600 text-white">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-indigo-950">Publicación Directa en LinkedIn / Red de Reclutadores</h3>
                    {selectedJobModal.postAuthor && (
                      <p className="text-[11px] text-indigo-700 font-medium">
                        Publicado por: <strong>{selectedJobModal.postAuthor}</strong> {selectedJobModal.postAuthorHeadline ? `· ${selectedJobModal.postAuthorHeadline}` : ''}
                      </p>
                    )}
                  </div>
                </div>

                {selectedJobModal.contactEmail && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-indigo-200/60 text-xs">
                    <div className="flex items-center gap-1.5 text-indigo-900">
                      <Mail className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Correo de postulación: <strong>{selectedJobModal.contactEmail}</strong></span>
                    </div>
                    <a
                      href={`mailto:${selectedJobModal.contactEmail}?subject=${encodeURIComponent(`[Postulación RealJobs] ${selectedJobModal.title} - Hoja de Vida`)}`}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 shadow-xs"
                    >
                      <Mail className="w-3 h-3" />
                      <span>Redactar correo</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Badges Information Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Área Tech</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">
                  {selectedJobModal.categoryLabel || 'Desarrollo'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Tipo de Contrato</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">
                  {getJobContractLabel(selectedJobModal)}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Modalidad</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">
                  {getJobLocInfo(selectedJobModal).isRemote ? 'Remoto' : (getJobLocInfo(selectedJobModal).workModality === 'hybrid' ? 'Híbrido' : 'Presencial')}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Experiencia</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">
                  {getJobExperienceLabel(selectedJobModal)}
                </span>
              </div>

            </div>

            {/* Job Description */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-600">Descripción de la vacante</h4>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed max-h-64 overflow-y-auto whitespace-pre-wrap">
                {selectedJobModal.description}
              </div>
            </div>

            {/* Skills */}
            {selectedJobModal.requiredSkills && selectedJobModal.requiredSkills.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-600">Habilidades y tecnologías</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJobModal.requiredSkills.map((sk, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
              <button
                onClick={() => setSelectedJobModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cerrar
              </button>

              {selectedJobModal.contactEmail && (
                <a
                  href={`mailto:${selectedJobModal.contactEmail}?subject=${encodeURIComponent(`[Postulación RealJobs] ${selectedJobModal.title} - Hoja de Vida`)}`}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Enviar CV por Correo</span>
                </a>
              )}

              {selectedJobModal.sourceUrl && (
                selectedJobModal.sourceUrl.startsWith('mailto:') || selectedJobModal.contactEmail ? (
                  <a
                    href={selectedJobModal.sourceUrl.startsWith('mailto:') ? selectedJobModal.sourceUrl : `mailto:${selectedJobModal.contactEmail}?subject=${encodeURIComponent(`Postulación: ${selectedJobModal.title} - ${selectedJobModal.companyName}`)}`}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
                  >
                    <span>✉️ Enviar CV por Correo ({selectedJobModal.contactEmail || selectedJobModal.sourceUrl.replace('mailto:', '').split('?')[0]})</span>
                  </a>
                ) : (
                  <a
                    href={getResilientJobUrl(selectedJobModal)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Postularme en la fuente oficial</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
