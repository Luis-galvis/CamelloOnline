export interface MercadoPagoProduct {
  id: 'featured_job' | 'cv_review' | 'vip_alerts';
  name: string;
  priceCop: string;
  period: string;
  badge: string;
  description: string;
  features: string[];
  checkoutUrl: string;
  envVarName: string;
}

export const PAYMENT_CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_PAYMENT_EMAIL || 'contacto@camelloonline.com';

export const MERCADO_PAGO_PRODUCTS: Record<MercadoPagoProduct['id'], MercadoPagoProduct> = {
  featured_job: {
    id: 'featured_job',
    name: 'Vacante Destacada 7 días + Newsletter',
    priceCop: '$49.000 COP',
    period: 'pago único por vacante',
    badge: '🔥 Más popular para empresas',
    description:
      'Multiplica tus postulantes cualificados fijando tu oferta en los primeros lugares y enviándola directo a nuestra comunidad activa.',
    features: [
      'Fijada en el Top durante 7 días con badge "Destacada"',
      'Mención principal en el Newsletter Semanal',
      'Prioridad en el Ranking de Mejores Camellos',
      'Soporte directo para edición y difusión',
    ],
    checkoutUrl: (process.env.NEXT_PUBLIC_MP_FEATURED_JOB_URL || 'https://mpago.li/29P2BWd').trim(),
    envVarName: 'NEXT_PUBLIC_MP_FEATURED_JOB_URL',
  },
  cv_review: {
    id: 'cv_review',
    name: 'Revisión de CV (ATS) + Top 10 Vacantes',
    priceCop: '$19.000 COP',
    period: 'pago único',
    badge: '⚡ Resultados rápidos',
    description:
      'Optimizamos tu hoja de vida para pasar filtros automáticos (ATS) y te enviamos las 10 vacantes con mayor probabilidad de entrevista para tu perfil.',
    features: [
      'Auditoría completa de tu CV en formato ATS (español o inglés)',
      'Correcciones accionables para destacar sin mucha experiencia',
      'Revisión de titular y perfil de LinkedIn',
      'Lista curada de 10 vacantes reales que hacen match contigo',
    ],
    checkoutUrl: (process.env.NEXT_PUBLIC_MP_CV_REVIEW_URL || 'https://mpago.li/1kdEKZM').trim(),
    envVarName: 'NEXT_PUBLIC_MP_CV_REVIEW_URL',
  },
  vip_alerts: {
    id: 'vip_alerts',
    name: 'Alertas VIP Camello Pro',
    priceCop: '$12.000 COP',
    period: 'al mes',
    badge: '🚀 Ventaja competitiva',
    description:
      'Sé de los primeros en postularte. Recibe vacantes sin experiencia y remotas en USD antes de que se llenen de aplicantes.',
    features: [
      'Alertas prioritarias de vacantes Sin Experiencia y Remoto USD',
      'Acceso anticipado al Ranking Semanal antes del envío masivo',
      'Selección filtrada de ofertas con menos de 25 postulantes',
      'Cancela cuando quieras sin permanencia',
    ],
    checkoutUrl: (process.env.NEXT_PUBLIC_MP_VIP_ALERTS_URL || 'https://mpago.li/2gt9b97').trim(),
    envVarName: 'NEXT_PUBLIC_MP_VIP_ALERTS_URL',
  },
};

export interface UsdPartner {
  name: string;
  tagline: string;
  benefit: string;
  cta: string;
  url: string;
}

export const USD_PARTNERS: UsdPartner[] = [
  {
    name: 'DolarApp',
    tagline: 'Cuenta en USD desde Colombia',
    benefit: 'Recibe pagos de EE.UU. con cuenta bancaria americana y retira a pesos sin comisiones ocultas.',
    cta: 'Conocer DolarApp',
    url: process.env.NEXT_PUBLIC_AFFILIATE_DOLARAPP_URL || 'https://www.dolarapp.com',
  },
  {
    name: 'Global66',
    tagline: 'Transferencias internacionales',
    benefit: 'Cobra en dólares o euros desde Latinoamérica y convierte a COP con tasa competitiva.',
    cta: 'Conocer Global66',
    url: process.env.NEXT_PUBLIC_AFFILIATE_GLOBAL66_URL || 'https://global66.com/co',
  },
  {
    name: 'Payoneer',
    tagline: 'Pagos de empresas globales',
    benefit: 'Aceptada por la mayoría de startups y plataformas remotas en Estados Unidos y Europa.',
    cta: 'Conocer Payoneer',
    url: process.env.NEXT_PUBLIC_AFFILIATE_PAYONEER_URL || 'https://www.payoneer.com',
  },
];
