'use client';

import { ExternalLink, ShieldCheck, CreditCard } from 'lucide-react';
import { MERCADO_PAGO_PRODUCTS, PAYMENT_CONTACT_EMAIL, MercadoPagoProduct } from '@/lib/monetization';

interface MercadoPagoButtonProps {
  productId: MercadoPagoProduct['id'];
  label?: string;
  variant?: 'primary' | 'amber' | 'dark';
  className?: string;
}

export function MercadoPagoButton({
  productId,
  label,
  variant = 'primary',
  className = '',
}: MercadoPagoButtonProps) {
  const product = MERCADO_PAGO_PRODUCTS[productId];
  const hasCheckoutUrl = Boolean(product.checkoutUrl && product.checkoutUrl.startsWith('http'));

  const fallbackMailto = `mailto:${PAYMENT_CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Quiero activar: ${product.name} (${product.priceCop})`
  )}&body=${encodeURIComponent(
    `Hola equipo Camello Online,\n\nQuiero adquirir "${product.name}" (${product.priceCop}) por Mercado Pago. Por favor envíenme el link de pago.\n\nNombre / Empresa:\nCorreo:\n`
  )}`;

  const href = hasCheckoutUrl ? product.checkoutUrl : fallbackMailto;

  const variantClasses =
    variant === 'amber'
      ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-sm'
      : variant === 'dark'
      ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
      : 'bg-[#009EE3] hover:bg-[#0082BC] text-white shadow-sm';

  return (
    <div className="space-y-2 w-full">
      <a
        href={href}
        target={hasCheckoutUrl ? '_blank' : undefined}
        rel={hasCheckoutUrl ? 'noopener noreferrer' : undefined}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold transition-all ${variantClasses} ${className}`}
      >
        <CreditCard className="w-4 h-4 shrink-0" />
        <span>{label || `Pagar ${product.priceCop} con Mercado Pago`}</span>
        {hasCheckoutUrl && <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />}
      </a>
      <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>Pago seguro con PSE, Nequi, Daviplata o Tarjeta vía Mercado Pago</span>
      </p>
    </div>
  );
}
