export class ExportManager {
  exportMarkdown(result) {
    if (!result) return;
    
    const now = new Date().toISOString().split('T')[0];
    
    let report = `# BÁO CÁO PHÂN TÍCH DỮ LIỆU SHOPIFY PRODUCTS\n\n`;
    report += `**Ngày tạo:** ${now}\n`;
    report += `**Công cụ:** Shopify Product Data Tester\n\n`;
    report += `---\n\n`;
    
    report += `## 📊 TỔNG QUAN\n\n`;
    report += `### Original Data\n`;
    report += `- Tổng số dòng: ${result.original.totalRows}\n`;
    report += `- Số lượng products: ${result.original.uniqueProducts}\n`;
    report += `- Số lượng cột: ${result.original.totalCols}\n\n`;
    
    report += `### New Data\n`;
    report += `- Tổng số dòng: ${result.new.totalRows}\n`;
    report += `- Số lượng products: ${result.new.uniqueProducts}\n`;
    report += `- Số lượng cột: ${result.new.totalCols}\n\n`;
    
    report += `---\n\n`;
    report += `## ⚠️ VẤN ĐỀ PHÁT HIỆN\n\n`;
    result.issues.forEach((issue, i) => {
      report += `${i + 1}. **${issue.icon} ${issue.message}**\n`;
    });
    
    report += `\n---\n\n`;
    
    if (result.missingProducts.length > 0) {
      report += `## ❌ PRODUCTS BỊ THIẾU (${result.missingProducts.length})\n\n`;
      report += `| STT | Handle | Title | Vendor | Variants |\n`;
      report += `|-----|--------|-------|--------|----------|\n`;
      result.missingProducts.forEach((p, i) => {
        report += `| ${i + 1} | \`${p.handle}\` | ${p.title} | ${p.vendor} | ${p.variantCount} |\n`;
      });
      report += `\n`;
    }
    
    if (result.variantMismatches.length > 0) {
      report += `## ⚠️ PRODUCTS CÓ VARIANTS KHÔNG KHỚP (${result.variantMismatches.length})\n\n`;
      report += `| STT | Handle | Title | Vendor | Original | New | Chênh lệch |\n`;
      report += `|-----|--------|-------|--------|----------|-----|------------|\n`;
      result.variantMismatches.forEach((p, i) => {
        report += `| ${i + 1} | \`${p.handle}\` | ${p.title} | ${p.vendor} | ${p.originalVariants} | ${p.newVariants} | ${p.difference > 0 ? '-' : '+'}${Math.abs(p.difference)} |\n`;
      });
      report += `\n`;
    }
    
    if (result.extraProducts.length > 0) {
      report += `## ➕ PRODUCTS MỚI (${result.extraProducts.length})\n\n`;
      report += `| STT | Handle | Title | Variants |\n`;
      report += `|-----|--------|-------|----------|\n`;
      result.extraProducts.forEach((p, i) => {
        report += `| ${i + 1} | \`${p.handle}\` | ${p.title} | ${p.variantCount} |\n`;
      });
      report += `\n`;
    }
    
    if (result.missingColumns.length > 0) {
      report += `## 📋 CỘT BỊ THIẾU (${result.missingColumns.length})\n\n`;
      result.missingColumns.forEach((col, i) => {
        report += `${i + 1}. ${col}\n`;
      });
      report += `\n`;
    }
    
    this.downloadFile(report, 'shopify-product-analysis-report.md', 'text/markdown');
  }
  
  exportCSV(result) {
    if (!result) return;
    
    let csv = 'Type,Handle,Title,Vendor,Original Variants,New Variants,Difference\n';
    
    result.missingProducts.forEach(p => {
      csv += `Missing,"${p.handle}","${this.escapeCsv(p.title)}","${this.escapeCsv(p.vendor)}",${p.variantCount},0,-${p.variantCount}\n`;
    });
    
    result.variantMismatches.forEach(p => {
      csv += `Mismatch,"${p.handle}","${this.escapeCsv(p.title)}","${this.escapeCsv(p.vendor)}",${p.originalVariants},${p.newVariants},${p.difference}\n`;
    });
    
    result.extraProducts.forEach(p => {
      csv += `New,"${p.handle}","${this.escapeCsv(p.title)}",N/A,0,${p.variantCount},+${p.variantCount}\n`;
    });
    
    this.downloadFile(csv, 'shopify-product-issues.csv', 'text/csv');
  }
  
  exportJSON(result) {
    if (!result) return;
    
    const exportData = {
      timestamp: new Date().toISOString(),
      summary: {
        original: {
          totalRows: result.original.totalRows,
          totalProducts: result.original.uniqueProducts,
          totalColumns: result.original.totalCols
        },
        new: {
          totalRows: result.new.totalRows,
          totalProducts: result.new.uniqueProducts,
          totalColumns: result.new.totalCols
        }
      },
      issues: result.issues,
      missingProducts: result.missingProducts,
      variantMismatches: result.variantMismatches,
      extraProducts: result.extraProducts,
      missingColumns: result.missingColumns,
      extraColumns: result.extraColumns
    };
    
    const json = JSON.stringify(exportData, null, 2);
    this.downloadFile(json, 'shopify-product-analysis.json', 'application/json');
  }
  
  downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  
  escapeCsv(text) {
    if (typeof text !== 'string') return text;
    return text.replace(/"/g, '""');
  }
}
