import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface MonthlyActivityItem {
  id: string;
  date: string;
  developerName: string;
  projectOrTicket: string;
  description: string;
  hours: number;
}

interface GenerateMonthlyPdfParams {
  clientName: string;
  monthValue: string; // Formato "YYYY-MM"
  activities: MonthlyActivityItem[];
}

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function formatMonthLabel(monthValue: string): string {
  const [yearStr, monthStr] = monthValue.split('-');
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  if (!year || monthIndex < 0 || monthIndex > 11) return monthValue;
  return `${MONTHS_ES[monthIndex]} ${year}`;
}

function formatDateDdMmYyyy(isoDate: string): string {
  if (!isoDate) return '';
  const cleanDate = isoDate.slice(0, 10);
  const [year, month, day] = cleanDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export function generateMonthlyClientPdf({
  clientName,
  monthValue,
  activities,
}: GenerateMonthlyPdfParams) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const periodLabel = formatMonthLabel(monthValue);
  const totalHours = activities.reduce((acc, item) => acc + item.hours, 0);

  // Encabezado del informe
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORME MENSUAL DE HORAS', 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Cliente: ${clientName}`, 14, 23);
  doc.text(`Período: ${periodLabel}`, 14, 29);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-CL')}`, 196, 23, {
    align: 'right',
  });

  // Resumen rápido del período
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Resumen del período', 14, 44);

  autoTable(doc, {
    startY: 47,
    head: [['Cliente', 'Período', 'Total Registros', 'Total Horas']],
    body: [
      [
        clientName,
        periodLabel,
        String(activities.length),
        totalHours.toFixed(1),
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [31, 41, 55],
    },
    margin: { left: 14, right: 14 },
  });

  // Detalle diario de actividades
  const afterSummaryY = (doc as any).lastAutoTable?.finalY
    ? (doc as any).lastAutoTable.finalY + 10
    : 72;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Detalle registro diario de actividades', 14, afterSummaryY);

  autoTable(doc, {
    startY: afterSummaryY + 3,
    head: [['Fecha', 'Usuario', 'Ticket / Proyecto', 'Descripción', 'Horas']],
    body: activities.map((act) => [
      formatDateDdMmYyyy(act.date),
      act.developerName,
      act.projectOrTicket,
      act.description,
      act.hours.toFixed(1),
    ]),
    foot: [
      [
        '',
        '',
        '',
        'Total',
        totalHours.toFixed(1),
      ],
    ],
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: 255,
      fontSize: 9,
    },
    footStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [55, 65, 81],
    },
    columnStyles: {
      0: { cellWidth: 24 },
      1: { cellWidth: 34 },
      2: { cellWidth: 34 },
      3: { cellWidth: 70 },
      4: { cellWidth: 20, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  const safeClient = clientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');
  doc.save(`informe_horas_${safeClient || 'cliente'}_${monthValue}.pdf`);
}