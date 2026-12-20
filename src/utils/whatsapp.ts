import type { CartItem, StoreProduct, TripPackage } from '../types';
import { formatIqd } from '../data/appData';

export function sanitizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '9647838879999';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `964${digits.slice(1)}`;
  return digits;
}

export function buildTripWhatsappUrl(params: {
  whatsappNumber: string;
  officeName: string;
  trip: TripPackage;
  customerName?: string;
  customerPhone?: string;
  passengers?: number;
  notes?: string;
}): string {
  const phone = sanitizeWhatsappNumber(params.whatsappNumber);
  const count = params.passengers && params.passengers > 0 ? params.passengers : 1;
  const total = params.trip.priceIqd * count;
  const lines = [
    `السلام عليكم ورحمة الله وبركاته`,
    `أرغب بحجز رحلة عبر ${params.officeName}:`,
    ``,
    `• الرحلة: ${params.trip.title}`,
    `• التاريخ الهجري: ${params.trip.hijriDate}`,
    `• المدة: ${params.trip.duration}`,
    `• عدد المسافرين: ${count}`,
    `• السعر الإجمالي التقديري: ${formatIqd(total)}`,
  ];

  if (params.customerName?.trim()) {
    lines.push(`• الاسم: ${params.customerName.trim()}`);
  }
  if (params.customerPhone?.trim()) {
    lines.push(`• رقم التواصل: ${params.customerPhone.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`• ملاحظات: ${params.notes.trim()}`);
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildStoreWhatsappUrl(params: {
  whatsappNumber: string;
  officeName: string;
  cart: CartItem[];
  products: StoreProduct[];
  customerName?: string;
  customerPhone?: string;
  city?: string;
  notes?: string;
}): string {
  const phone = sanitizeWhatsappNumber(params.whatsappNumber);
  let total = 0;

  const itemLines = params.cart
    .map((item) => {
      const product = params.products.find((p) => p.id === item.productId);
      if (!product) return null;
      const lineTotal = product.priceIqd * item.quantity;
      total += lineTotal;
      return `• ${product.name} × ${item.quantity} = ${formatIqd(lineTotal)}`;
    })
    .filter(Boolean) as string[];

  const lines = [
    `السلام عليكم ورحمة الله وبركاته`,
    `طلب جديد من متجر ${params.officeName}:`,
    ``,
    ...itemLines,
    ``,
    `• المجموع الكلي: ${formatIqd(total)}`,
  ];

  if (params.customerName?.trim()) {
    lines.push(`• الاسم: ${params.customerName.trim()}`);
  }
  if (params.customerPhone?.trim()) {
    lines.push(`• رقم التواصل: ${params.customerPhone.trim()}`);
  }
  if (params.city?.trim()) {
    lines.push(`• المدينة / العنوان: ${params.city.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`• ملاحظات: ${params.notes.trim()}`);
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
