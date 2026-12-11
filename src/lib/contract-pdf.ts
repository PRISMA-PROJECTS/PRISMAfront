import { SIP_TIERS, type SipTier } from './sip-catalog.ts';

export interface PrintableContractData {
  folio: string;
  sipTier: SipTier;
  status: string;
  termsSnapshot: string;
  signatureData: string | null;
  signedByName: string | null;
  signedAt: string | null;
  createdAt: string;
  memberName: string;
  memberEmail: string;
  companyName: string;
  documentId: string;
}

export async function downloadVirtualContractPdf(
  data: PrintableContractData
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;
  const tierMeta = SIP_TIERS[data.sipTier] ?? SIP_TIERS.plus;

  // Header band
  doc.setFillColor(11, 11, 13);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Accent bar
  doc.setFillColor(255, 47, 168);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('PRISMA', margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 200, 208);
  doc.text('Sistema Integral PRISMA (SIP) · Contrato Virtual', margin, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Folio: ${data.folio}`, pageWidth - margin, 15, { align: 'right' });

  const statusLabel =
    data.status === 'firmado'
      ? 'ESTADO: FIRMADO Y ACTIVO'
      : data.status === 'anulado'
        ? 'ESTADO: ANULADO'
        : 'ESTADO: PENDIENTE DE FIRMA';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 160, 214);
  doc.text(statusLabel, pageWidth - margin, 22, { align: 'right' });

  let y = 46;

  // Summary card block
  doc.setFillColor(245, 245, 247);
  doc.roundedRect(margin, y, maxWidth, 32, 3, 3, 'F');

  doc.setTextColor(110, 110, 115);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('TITULAR / ASOCIADO', margin + 5, y + 7);
  doc.text('NIVEL SIP', margin + 96, y + 7);

  doc.setTextColor(11, 11, 13);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(data.memberName || 'Por confirmar', margin + 5, y + 13);
  doc.text(tierMeta.name, margin + 96, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(66, 66, 69);
  const subInfo = [
    data.companyName ? `Empresa: ${data.companyName}` : null,
    data.documentId ? `ID/NIT: ${data.documentId}` : null,
    data.memberEmail,
  ]
    .filter(Boolean)
    .join(' · ');
  doc.text(doc.splitTextToSize(subInfo, 85), margin + 5, y + 19);
  doc.text(tierMeta.rhythmLabel, margin + 96, y + 19);

  y += 42;

  // Terms snapshot
  doc.setTextColor(11, 11, 13);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CLÁUSULAS Y CONDICIONES DE VINCULACIÓN', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(45, 45, 48);

  const paragraphs = data.termsSnapshot.split('\n');
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      y += 3.5;
      continue;
    }
    const wrapped = doc.splitTextToSize(paragraph, maxWidth);
    const blockHeight = wrapped.length * 4.7;
    if (y + blockHeight > pageHeight - 55) {
      doc.addPage();
      y = 22;
    }
    doc.text(wrapped, margin, y);
    y += blockHeight + 1.5;
  }

  // Signature block
  if (y > pageHeight - 62) {
    doc.addPage();
    y = 26;
  } else {
    y += 6;
  }

  doc.setDrawColor(232, 232, 237);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 11, 13);
  doc.text('ACEPTACIÓN Y FIRMA DIGITAL', margin, y);
  doc.text('EMISIÓN PRISMA STUDIO', margin + 95, y);
  y += 4;

  if (data.signatureData && data.signatureData.startsWith('data:image/png')) {
    try {
      doc.addImage(data.signatureData, 'PNG', margin, y, 64, 24);
    } catch {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.text('[Firma digital verificada en sistema]', margin, y + 12);
    }
  } else {
    doc.setDrawColor(200, 200, 205);
    doc.rect(margin, y, 64, 24);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 145);
    doc.text('Pendiente de firma en portal', margin + 10, y + 13);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(66, 66, 69);
  doc.text(
    `Firmante: ${data.signedByName || data.memberName}`,
    margin,
    y + 29
  );
  const formattedSignedDate = data.signedAt
    ? new Date(data.signedAt).toLocaleString('es-CO')
    : 'Pendiente';
  doc.text(`Fecha de firma: ${formattedSignedDate}`, margin, y + 34);

  doc.text('PRISMA · Tecnología, Automatización y Diseño', margin + 95, y + 10);
  doc.text(
    `Emitido: ${new Date(data.createdAt).toLocaleDateString('es-CO')}`,
    margin + 95,
    y + 16
  );

  doc.save(`Contrato-SIP-${data.folio}.pdf`);
}
