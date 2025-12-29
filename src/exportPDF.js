import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export async function exportToPDF(result) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  // Setup font
  doc.setFont('helvetica');
  
  let yPosition = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  
  // Helper function to check if we need a new page
  const checkNewPage = (requiredSpace = 20) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPosition = 20;
      return true;
    }
    return false;
  };
  
  // Title
  doc.setFontSize(20);
  doc.setTextColor(0, 128, 96); // Shopify green
  doc.text('Shopify Product Data Analysis Report', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 10;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const date = new Date().toLocaleString('vi-VN');
  doc.text(`Generated: ${date}`, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 15;
  
  // 1. OVERVIEW STATISTICS
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('1. TONG QUAN', margin, yPosition);
  yPosition += 7;
  
  const statsData = [
    ['Metric', 'Original', 'New', 'Difference'],
    ['Total Rows', result.original.totalRows, result.new.totalRows, result.comparison.rowDiff],
    ['Total Products', result.original.uniqueProducts, result.new.uniqueProducts, result.comparison.productDiff],
    ['Total Columns', result.original.totalCols, result.new.totalCols, result.comparison.colDiff]
  ];
  
  doc.autoTable({
    startY: yPosition,
    head: [statsData[0]],
    body: statsData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [0, 128, 96], textColor: 255 },
    margin: { left: margin, right: margin }
  });
  
  yPosition = doc.lastAutoTable.finalY + 10;
  
  // 2. METAFIELD ANALYSIS SUMMARY
  checkNewPage(30);
  doc.setFontSize(14);
  doc.text('2. PHAN TICH METAFIELD', margin, yPosition);
  yPosition += 7;
  
  if (result.metafieldAnalysis && result.metafieldAnalysis.statistics) {
    const metaStats = result.metafieldAnalysis.statistics;
    const metaSummaryData = [
      ['Category', 'Count', 'Details'],
      ['Products ACTIVE', metaStats.totalActive, `${metaStats.activeWithIssues} co metafield issues`],
      ['Products DRAFT', metaStats.totalDraft, `${metaStats.draftWithIssues} co metafield issues`],
      ['Products THIEU', metaStats.totalMissing, 'Khong co trong NewData'],
      ['Products DU', metaStats.totalExtra, 'Khong co trong Original'],
      ['Total Metafield Issues', metaStats.totalProductsWithMetafieldIssues, 'Products bi anh huong']
    ];
    
    doc.autoTable({
      startY: yPosition,
      head: [metaSummaryData[0]],
      body: metaSummaryData.slice(1),
      theme: 'striped',
      headStyles: { fillColor: [63, 81, 181] },
      margin: { left: margin, right: margin }
    });
    
    yPosition = doc.lastAutoTable.finalY + 10;
  }
  
  // 3. MISSING METAFIELD COLUMNS
  checkNewPage(30);
  doc.setFontSize(14);
  doc.text('3. METAFIELD COLUMNS BI THIEU', margin, yPosition);
  yPosition += 7;
  
  if (result.metafieldAnalysis && result.metafieldAnalysis.metafieldColumns.missing.length > 0) {
    const missingCols = result.metafieldAnalysis.metafieldColumns.missing;
    const missingColsData = [
      ['#', 'Metafield Column Name'],
      ...missingCols.map((col, idx) => [idx + 1, col.name])
    ];
    
    doc.autoTable({
      startY: yPosition,
      head: [missingColsData[0]],
      body: missingColsData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [244, 67, 54] },
      margin: { left: margin, right: margin }
    });
    
    yPosition = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Khong co metafield columns bi thieu', margin + 5, yPosition);
    yPosition += 10;
  }
  
  // 4. PRODUCTS MISSING (THIEU)
  checkNewPage(30);
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('4. PRODUCTS BI THIEU TRONG NEWDATA', margin, yPosition);
  yPosition += 7;
  
  if (result.missingProducts.length > 0) {
    const missingProdsData = [
      ['#', 'Handle', 'Title', 'Vendor', 'Variants'],
      ...result.missingProducts.map((p, idx) => [
        idx + 1,
        p.handle.substring(0, 30),
        p.title.substring(0, 30),
        p.vendor.substring(0, 20),
        p.variantCount
      ])
    ];
    
    doc.autoTable({
      startY: yPosition,
      head: [missingProdsData[0]],
      body: missingProdsData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [244, 67, 54] },
      styles: { fontSize: 8 },
      margin: { left: margin, right: margin }
    });
    
    yPosition = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Khong co products bi thieu', margin + 5, yPosition);
    yPosition += 10;
  }
  
  // 5. PRODUCTS WITH METAFIELD ISSUES (ACTIVE)
  if (result.metafieldAnalysis && result.metafieldAnalysis.productCategories) {
    const activeWithIssues = result.metafieldAnalysis.productCategories.active.filter(p => 
      p.metafieldIssues && p.metafieldIssues.length > 0
    );
    
    if (activeWithIssues.length > 0) {
      checkNewPage(30);
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('5. PRODUCTS ACTIVE CO METAFIELD ISSUES', margin, yPosition);
      yPosition += 7;
      
      const activeIssuesData = [
        ['#', 'Handle', 'Title', 'Status', 'Metafields Thieu'],
        ...activeWithIssues.map((p, idx) => [
          idx + 1,
          p.handle.substring(0, 25),
          p.title.substring(0, 30),
          p.status,
          getMetafieldIssuesList(p.metafieldIssues)
        ])
      ];
      
      doc.autoTable({
        startY: yPosition,
        head: [activeIssuesData[0]],
        body: activeIssuesData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [255, 152, 0] },
        styles: { fontSize: 8 },
        margin: { left: margin, right: margin },
        columnStyles: {
          4: { cellWidth: 50 }
        }
      });
      
      yPosition = doc.lastAutoTable.finalY + 10;
    }
  }
  
  // 6. PRODUCTS WITH METAFIELD ISSUES (DRAFT)
  if (result.metafieldAnalysis && result.metafieldAnalysis.productCategories) {
    const draftWithIssues = result.metafieldAnalysis.productCategories.draft.filter(p => 
      p.metafieldIssues && p.metafieldIssues.length > 0
    );
    
    if (draftWithIssues.length > 0) {
      checkNewPage(30);
      doc.setFontSize(14);
      doc.text('6. PRODUCTS DRAFT CO METAFIELD ISSUES', margin, yPosition);
      yPosition += 7;
      
      const draftIssuesData = [
        ['#', 'Handle', 'Title', 'Status', 'Metafields Thieu'],
        ...draftWithIssues.map((p, idx) => [
          idx + 1,
          p.handle.substring(0, 25),
          p.title.substring(0, 30),
          p.status,
          getMetafieldIssuesList(p.metafieldIssues)
        ])
      ];
      
      doc.autoTable({
        startY: yPosition,
        head: [draftIssuesData[0]],
        body: draftIssuesData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [158, 158, 158] },
        styles: { fontSize: 8 },
        margin: { left: margin, right: margin },
        columnStyles: {
          4: { cellWidth: 50 }
        }
      });
      
      yPosition = doc.lastAutoTable.finalY + 10;
    }
  }
  
  // 7. EXTRA PRODUCTS (DU)
  checkNewPage(30);
  doc.setFontSize(14);
  doc.text('7. PRODUCTS DU (KHONG CO TRONG ORIGINAL)', margin, yPosition);
  yPosition += 7;
  
  if (result.extraProducts.length > 0) {
    const extraProdsData = [
      ['#', 'Handle', 'Title', 'Variants'],
      ...result.extraProducts.map((p, idx) => [
        idx + 1,
        p.handle.substring(0, 35),
        p.title.substring(0, 35),
        p.variantCount
      ])
    ];
    
    doc.autoTable({
      startY: yPosition,
      head: [extraProdsData[0]],
      body: extraProdsData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [33, 150, 243] },
      styles: { fontSize: 8 },
      margin: { left: margin, right: margin }
    });
    
    yPosition = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Khong co products du', margin + 5, yPosition);
    yPosition += 10;
  }
  
  // 8. VARIANT MISMATCHES
  checkNewPage(30);
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text('8. PRODUCTS CO VARIANTS KHONG KHOP', margin, yPosition);
  yPosition += 7;
  
  if (result.variantMismatches.length > 0) {
    const variantMismatchData = [
      ['#', 'Handle', 'Title', 'Original', 'New', 'Diff'],
      ...result.variantMismatches.map((p, idx) => [
        idx + 1,
        p.handle.substring(0, 30),
        p.title.substring(0, 35),
        p.originalVariants,
        p.newVariants,
        p.difference
      ])
    ];
    
    doc.autoTable({
      startY: yPosition,
      head: [variantMismatchData[0]],
      body: variantMismatchData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [255, 152, 0] },
      styles: { fontSize: 8 },
      margin: { left: margin, right: margin }
    });
    
    yPosition = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Tat ca products co so luong variants khop', margin + 5, yPosition);
    yPosition += 10;
  }
  
  // Footer on last page
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Trang ${i} / ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }
  
  // Save the PDF
  const filename = `Shopify_Analysis_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  
  return filename;
}

// Helper function to get metafield issues as a string
function getMetafieldIssuesList(issues) {
  if (!issues || issues.length === 0) return 'None';
  
  const metafields = issues.map(issue => {
    if (typeof issue === 'string') {
      return issue;
    } else if (issue.metafield) {
      return `${issue.metafield} (${issue.affectedVariants || 0})`;
    }
    return '';
  }).filter(Boolean);
  
  return metafields.join(', ').substring(0, 80) + (metafields.join(', ').length > 80 ? '...' : '');
}
