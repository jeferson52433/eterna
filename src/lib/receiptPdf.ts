import { jsPDF } from 'jspdf';
import { formatPrice } from '../config/pricing';
import { Locale } from '../types/eterna';

export interface ReceiptPdfData {
  orderId: string;
  dateFormatted: string;
  planName: string;
  bouquetName: string;
  recipientName: string;
  subtotalCents: number;
  discountCode?: string | null;
  discountCents?: number | null;
  totalCents: number;
  currency: 'EUR';
  statusLabel: string;
  paymentMode: 'stripe' | 'demo' | 'stripe_test';
  giftUrl?: string | null;
  locale: Locale;
}

const PDF_LABELS: Record<
  Locale,
  {
    subtitle: string;
    orderRef: string;
    date: string;
    plan: string;
    bouquet: string;
    recipient: string;
    subtotal: string;
    discount: string;
    total: string;
    status: string;
    giftLink: string;
    footerNote: string;
    filePrefix: string;
  }
> = {
  es: {
    subtitle: 'Tique de compra digital',
    orderRef: 'Numero de pedido',
    date: 'Fecha',
    plan: 'Plan',
    bouquet: 'Ramo',
    recipient: 'Destinatario',
    subtotal: 'Subtotal',
    discount: 'Descuento',
    total: 'Total',
    status: 'Estado',
    giftLink: 'Enlace privado del regalo',
    footerNote: 'ETERNA - Regalos florales digitales. No se envian flores fisicas.',
    filePrefix: 'ETERNA-tique',
  },
  en: {
    subtitle: 'Digital Purchase Receipt',
    orderRef: 'Order number',
    date: 'Date',
    plan: 'Plan',
    bouquet: 'Bouquet',
    recipient: 'Recipient',
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Total',
    status: 'Status',
    giftLink: 'Private gift link',
    footerNote: 'ETERNA - Digital floral gifts only. No physical flowers are shipped.',
    filePrefix: 'ETERNA-receipt',
  },
  de: {
    subtitle: 'Digitaler Kaufbeleg',
    orderRef: 'Bestellnummer',
    date: 'Datum',
    plan: 'Tarif',
    bouquet: 'Strauss',
    recipient: 'Empfaenger',
    subtotal: 'Zwischensumme',
    discount: 'Rabatt',
    total: 'Gesamt',
    status: 'Status',
    giftLink: 'Privater Geschenklink',
    footerNote: 'ETERNA - Nur digitale Blumengeschenke. Kein physischer Versand.',
    filePrefix: 'ETERNA-beleg',
  },
};

export function downloadReceiptPdf(data: ReceiptPdfData): void {
  const L = PDF_LABELS[data.locale] || PDF_LABELS.es;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 52;
  let y = 64;

  // Brand header
  doc.setFillColor(10, 6, 8);
  doc.rect(0, 0, pageW, 118, 'F');
  doc.setTextColor(212, 175, 122);
  doc.setFont('times', 'normal');
  doc.setFontSize(26);
  doc.text('ETERNA', margin, 60);
  doc.setTextColor(245, 239, 232);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(L.subtitle, margin, 84);

  y = 158;

  const drawRow = (label: string, value: string, bold = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(110, 98, 92);
    doc.text(label, margin, y);

    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 12 : 10.5);
    doc.setTextColor(20, 14, 16);
    doc.text(value, pageW - margin, y, { align: 'right' });

    y += 10;
    doc.setDrawColor(232, 224, 218);
    doc.line(margin, y, pageW - margin, y);
    y += 24;
  };

  drawRow(L.orderRef, data.orderId);
  drawRow(L.date, data.dateFormatted);
  drawRow(L.plan, data.planName);
  drawRow(L.bouquet, data.bouquetName);
  drawRow(L.recipient, data.recipientName);
  drawRow(L.status, data.statusLabel);

  if (data.discountCode && (data.discountCents || 0) > 0) {
    drawRow(L.subtotal, formatPrice(data.subtotalCents, data.currency, data.locale));
    drawRow(
      `${L.discount} (${data.discountCode})`,
      `-${formatPrice(data.discountCents || 0, data.currency, data.locale)}`
    );
  }

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(10, 6, 8);
  doc.text(L.total, margin, y);
  doc.setTextColor(156, 114, 52);
  doc.text(formatPrice(data.totalCents, data.currency, data.locale), pageW - margin, y, {
    align: 'right',
  });
  y += 38;

  if (data.giftUrl) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(110, 98, 92);
    doc.text(L.giftLink, margin, y);
    y += 16;
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(40, 30, 34);
    const wrapped = doc.splitTextToSize(data.giftUrl, pageW - margin * 2);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 14 + 20;
  }

  // Footer note
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(135, 122, 116);
  doc.text(L.footerNote, pageW / 2, 780, { align: 'center' });

  const safeOrderId = data.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'order';
  doc.save(`${L.filePrefix}-${safeOrderId}.pdf`);
}
