import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CalculationResult, SimulationCondition } from '@/types';

// フォントの代わりにシンプルなテキストでPDFを生成
export async function generatePDF(
  condition: SimulationCondition,
  result: CalculationResult
): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  let yPosition = 20;

  // タイトル
  pdf.setFontSize(18);
  pdf.text('Care Facility Revenue Simulation Report', pageWidth / 2, yPosition, {
    align: 'center',
  });
  yPosition += 15;

  // 施設情報
  pdf.setFontSize(14);
  pdf.text('Facility Information', 20, yPosition);
  yPosition += 10;

  pdf.setFontSize(10);
  pdf.text(`Facility Name: ${condition.facilityName}`, 25, yPosition);
  yPosition += 7;
  pdf.text(
    `Total Capacity: ${condition.totalCapacity} beds`,
    25,
    yPosition
  );
  yPosition += 7;
  pdf.text(
    `Occupancy Rate: ${condition.occupancyRate.toFixed(1)}%`,
    25,
    yPosition
  );
  yPosition += 10;

  // 居室情報
  pdf.setFontSize(14);
  pdf.text('Room Information', 20, yPosition);
  yPosition += 10;

  pdf.setFontSize(10);
  condition.rooms.forEach((room, index) => {
    const roomTypeName =
      room.roomType === 'multi_bed'
        ? 'Multi-bed'
        : room.roomType === 'private'
          ? 'Private'
          : 'Unit-type';
    pdf.text(`Room ${index + 1}: ${roomTypeName}`, 25, yPosition);
    yPosition += 7;
    pdf.text(`  Capacity: ${room.capacity}`, 25, yPosition);
    yPosition += 7;

    const careLevels = Object.entries(room.careLevelDistribution)
      .filter(([_, count]) => count > 0)
      .map(([level, count]) => `Level ${level}: ${count}`)
      .join(', ');
    pdf.text(`  Care Levels: ${careLevels}`, 25, yPosition);
    yPosition += 10;

    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }
  });

  // 収益サマリー
  if (yPosition > 200) {
    pdf.addPage();
    yPosition = 20;
  }

  pdf.setFontSize(14);
  pdf.text('Monthly Revenue Summary', 20, yPosition);
  yPosition += 10;

  pdf.setFontSize(10);
  const revenueItems = [
    ['Basic Remuneration', result.monthlyRevenue.basicRemuneration],
    ['Additions', result.monthlyRevenue.additions],
    ['Treatment Improvement', result.monthlyRevenue.treatmentImprovement],
    [
      'Specific Treatment Improvement',
      result.monthlyRevenue.specificTreatmentImprovement,
    ],
    ['Base-Up Support', result.monthlyRevenue.baseUpSupport],
    [
      'Treatment Improvement Support (2026/6)',
      result.monthlyRevenue.treatmentImprovementSupport,
    ],
  ];

  revenueItems.forEach(([label, amount]) => {
    pdf.text(`${label}:`, 25, yPosition);
    pdf.text(`JPY ${(amount as number).toLocaleString()}`, 120, yPosition);
    yPosition += 7;
  });

  yPosition += 5;
  pdf.setFontSize(12);
  pdf.text('Total Monthly Revenue:', 25, yPosition);
  pdf.text(
    `JPY ${result.monthlyRevenue.total.toLocaleString()}`,
    120,
    yPosition
  );
  yPosition += 15;

  // 加算詳細
  if (result.breakdown.additionDetails.length > 0) {
    if (yPosition > 200) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.text('Addition Details', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    result.breakdown.additionDetails.forEach((addition) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(addition.additionName, 25, yPosition);
      pdf.text(`JPY ${addition.amount.toLocaleString()}`, 120, yPosition);
      yPosition += 7;
    });
  }

  // フッター
  const pageCount = (pdf as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.text(
      `Generated on ${new Date().toLocaleDateString()} - Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pdf.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
    pdf.text(
      'Care Facility Revenue Simulator',
      pageWidth / 2,
      pdf.internal.pageSize.getHeight() - 5,
      { align: 'center' }
    );
  }

  // PDFを保存
  pdf.save(
    `revenue-simulation-${new Date().toISOString().split('T')[0]}.pdf`
  );
}

// HTMLエレメントからPDFを生成（グラフを含む場合）
export async function generatePDFFromElement(
  elementId: string,
  filename: string
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error('Element not found');
    return;
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    logging: false,
    useCORS: true,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidth = pageWidth - 20;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 10;

  pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}
