export class DataAnalyzer {
  analyze(originalData, newData) {
    const result = {
      original: this.analyzeSheet(originalData, 'Original'),
      new: this.analyzeSheet(newData, 'New'),
      comparison: {},
      issues: [],
      missingProducts: [],
      extraProducts: [],
      variantMismatches: [],
      missingColumns: [],
      extraColumns: [],
      duplicateProducts: [],        // NEW
      duplicateSKUs: [],             // NEW
      emptyDataIssues: [],           // NEW
      qualityChecklist: {}           // NEW
    };
    
    // Basic comparison
    result.comparison.rowDiff = result.original.totalRows - result.new.totalRows;
    result.comparison.colDiff = result.original.totalCols - result.new.totalCols;
    result.comparison.productDiff = result.original.uniqueProducts - result.new.uniqueProducts;
    
    // Detailed product analysis
    const originalHeaders = originalData[0] || [];
    const newHeaders = newData[0] || [];
    
    const handleIndex = this.findColumnIndex(originalHeaders, 'handle');
    const titleIndex = this.findColumnIndex(originalHeaders, 'title');
    const vendorIndex = this.findColumnIndex(originalHeaders, 'vendor');
    const skuIndex = this.findColumnIndex(originalHeaders, 'sku');
    
    const newHandleIndex = this.findColumnIndex(newHeaders, 'handle');
    const newTitleIndex = this.findColumnIndex(newHeaders, 'title');
    const newVendorIndex = this.findColumnIndex(newHeaders, 'vendor');
    const newSKUIndex = this.findColumnIndex(newHeaders, 'sku');
    
    // Build product maps
    const originalProducts = this.buildProductMap(originalData.slice(1), handleIndex, titleIndex, vendorIndex);
    const newProducts = this.buildProductMap(newData.slice(1), newHandleIndex, newTitleIndex, newVendorIndex);
    
    // NEW: Find duplicate products in NewData
    result.duplicateProducts = this.findDuplicateProducts(newData.slice(1), newHandleIndex, newTitleIndex, newVendorIndex);
    
    // NEW: Find duplicate SKUs in NewData
    result.duplicateSKUs = this.findDuplicateSKUs(newData.slice(1), newSKUIndex, newHandleIndex, newTitleIndex);
    
    // NEW: Find empty/missing critical data
    result.emptyDataIssues = this.findEmptyDataIssues(newData, newHeaders);
    
    // Find missing products
    Object.keys(originalProducts).forEach(handle => {
      if (!newProducts[handle]) {
        result.missingProducts.push({
          handle: handle,
          title: originalProducts[handle].title,
          vendor: originalProducts[handle].vendor,
          variantCount: originalProducts[handle].variants.length
        });
      }
    });
    
    // Find extra products
    Object.keys(newProducts).forEach(handle => {
      if (!originalProducts[handle]) {
        result.extraProducts.push({
          handle: handle,
          title: newProducts[handle].title,
          variantCount: newProducts[handle].variants.length
        });
      }
    });
    
    // Find variant mismatches
    Object.keys(originalProducts).forEach(handle => {
      if (newProducts[handle]) {
        const origCount = originalProducts[handle].variants.length;
        const newCount = newProducts[handle].variants.length;
        
        if (origCount !== newCount) {
          result.variantMismatches.push({
            handle: handle,
            title: originalProducts[handle].title,
            vendor: originalProducts[handle].vendor,
            originalVariants: origCount,
            newVariants: newCount,
            difference: origCount - newCount
          });
        }
      }
    });
    
    // Column comparison
    const originalCols = new Set(result.original.columns);
    const newCols = new Set(result.new.columns);
    
    result.missingColumns = [...originalCols].filter(col => !newCols.has(col));
    result.extraColumns = [...newCols].filter(col => !originalCols.has(col));
    
    // NEW: Generate comprehensive quality checklist
    result.qualityChecklist = this.generateQualityChecklist(result, originalData, newData);
    
    // Generate issues
    this.generateIssues(result);
    
    return result;
  }
  
  // NEW: Find duplicate products
  findDuplicateProducts(rows, handleIndex, titleIndex, vendorIndex) {
    if (handleIndex === -1) return [];
    
    const handleCounts = {};
    const duplicates = [];
    
    rows.forEach((row, index) => {
      const handle = row[handleIndex];
      if (handle) {
        if (!handleCounts[handle]) {
          handleCounts[handle] = {
            handle,
            title: titleIndex !== -1 ? row[titleIndex] : 'N/A',
            vendor: vendorIndex !== -1 ? row[vendorIndex] : 'N/A',
            count: 0,
            rows: []
          };
        }
        handleCounts[handle].count++;
        handleCounts[handle].rows.push(index + 2); // +2 because of header and 0-index
      }
    });
    
    Object.values(handleCounts).forEach(item => {
      if (item.count > 1) {
        duplicates.push(item);
      }
    });
    
    return duplicates;
  }
  
  // NEW: Find duplicate SKUs
  findDuplicateSKUs(rows, skuIndex, handleIndex, titleIndex) {
    if (skuIndex === -1) return [];
    
    const skuCounts = {};
    const duplicates = [];
    
    rows.forEach((row, index) => {
      const sku = row[skuIndex];
      if (sku && sku.toString().trim()) {
        if (!skuCounts[sku]) {
          skuCounts[sku] = {
            sku,
            handle: handleIndex !== -1 ? row[handleIndex] : 'N/A',
            title: titleIndex !== -1 ? row[titleIndex] : 'N/A',
            count: 0,
            rows: []
          };
        }
        skuCounts[sku].count++;
        skuCounts[sku].rows.push(index + 2);
      }
    });
    
    Object.values(skuCounts).forEach(item => {
      if (item.count > 1) {
        duplicates.push(item);
      }
    });
    
    return duplicates;
  }
  
  // NEW: Find empty/missing critical data
  findEmptyDataIssues(data, headers) {
    const issues = [];
    const rows = data.slice(1);
    
    // Critical fields that shouldn't be empty
    const criticalFields = ['handle', 'title', 'vendor', 'type', 'price'];
    
    criticalFields.forEach(field => {
      const index = this.findColumnIndex(headers, field);
      if (index !== -1) {
        let emptyCount = 0;
        const emptyRows = [];
        
        rows.forEach((row, i) => {
          const value = row[index];
          if (!value || value.toString().trim() === '') {
            emptyCount++;
            if (emptyRows.length < 10) { // Limit to first 10
              emptyRows.push(i + 2); // +2 for header and 0-index
            }
          }
        });
        
        if (emptyCount > 0) {
          issues.push({
            field,
            emptyCount,
            totalRows: rows.length,
            percentage: ((emptyCount / rows.length) * 100).toFixed(2),
            sampleRows: emptyRows
          });
        }
      }
    });
    
    return issues;
  }
  
  // NEW: Generate comprehensive quality checklist
  generateQualityChecklist(result, originalData, newData) {
    const checklist = {};
    
    // 1. Products completeness
    checklist.productsComplete = {
      status: result.missingProducts.length === 0,
      message: result.missingProducts.length === 0 
        ? 'Tất cả products đã được import'
        : `Thiếu ${result.missingProducts.length} products`,
      priority: 'high'
    };
    
    // 2. Variants accuracy
    checklist.variantsAccurate = {
      status: result.variantMismatches.length === 0,
      message: result.variantMismatches.length === 0
        ? 'Số lượng variants của tất cả products đều khớp'
        : `${result.variantMismatches.length} products có variants không khớp`,
      priority: 'high'
    };
    
    // 3. No duplicate products
    checklist.noDuplicates = {
      status: result.duplicateProducts.length === 0,
      message: result.duplicateProducts.length === 0
        ? 'Không có products bị trùng lặp'
        : `${result.duplicateProducts.length} products bị trùng lặp`,
      priority: 'critical'
    };
    
    // 4. No duplicate SKUs
    checklist.noDuplicateSKUs = {
      status: result.duplicateSKUs.length === 0,
      message: result.duplicateSKUs.length === 0
        ? 'Không có SKU bị trùng lặp'
        : `${result.duplicateSKUs.length} SKUs bị trùng lặp`,
      priority: 'critical'
    };
    
    // 5. Critical columns present
    checklist.criticalColumnsPresent = {
      status: result.missingColumns.length === 0,
      message: result.missingColumns.length === 0
        ? 'Tất cả cột quan trọng đều có'
        : `Thiếu ${result.missingColumns.length} cột`,
      priority: 'high'
    };
    
    // 6. No empty critical data
    checklist.noEmptyData = {
      status: result.emptyDataIssues.length === 0,
      message: result.emptyDataIssues.length === 0
        ? 'Không có dữ liệu trống trong các trường quan trọng'
        : `${result.emptyDataIssues.length} trường có dữ liệu trống`,
      priority: 'medium'
    };
    
    // 7. Row count matches
    checklist.rowCountMatches = {
      status: result.comparison.rowDiff === 0,
      message: result.comparison.rowDiff === 0
        ? 'Số lượng dòng khớp hoàn toàn'
        : `Chênh lệch ${Math.abs(result.comparison.rowDiff)} dòng`,
      priority: 'medium'
    };
    
    // Calculate overall score
    const checks = Object.values(checklist);
    const passed = checks.filter(c => c.status).length;
    checklist.overallScore = {
      passed,
      total: checks.length,
      percentage: ((passed / checks.length) * 100).toFixed(0)
    };
    
    return checklist;
  }
  
  analyzeSheet(data, name) {
    const headers = data[0] || [];
    const rows = data.slice(1);
    
    const handleIndex = this.findColumnIndex(headers, 'handle');
    
    let uniqueProducts = 0;
    if (handleIndex !== -1) {
      const handles = new Set(rows.map(row => row[handleIndex]).filter(h => h));
      uniqueProducts = handles.size;
    }
    
    return {
      name,
      totalRows: rows.length,
      totalCols: headers.length,
      columns: headers,
      uniqueProducts,
      data: rows
    };
  }
  
  findColumnIndex(headers, keyword) {
    return headers.findIndex(h => 
      h && h.toString().toLowerCase().includes(keyword)
    );
  }
  
  buildProductMap(rows, handleIndex, titleIndex, vendorIndex) {
    const products = {};
    
    if (handleIndex !== -1) {
      rows.forEach(row => {
        const handle = row[handleIndex];
        if (handle) {
          if (!products[handle]) {
            products[handle] = {
              handle: handle,
              title: titleIndex !== -1 ? row[titleIndex] : 'N/A',
              vendor: vendorIndex !== -1 ? row[vendorIndex] : 'N/A',
              variants: []
            };
          }
          products[handle].variants.push(row);
        }
      });
    }
    
    return products;
  }
  
  generateIssues(result) {
    // Critical issues first
    if (result.duplicateProducts.length > 0) {
      result.issues.push({
        type: 'error',
        icon: '🔴',
        message: `${result.duplicateProducts.length} products BỊ TRÙNG LẶP (DUPLICATE) - Cần xóa ngay`
      });
    }
    
    if (result.duplicateSKUs.length > 0) {
      result.issues.push({
        type: 'error',
        icon: '🔴',
        message: `${result.duplicateSKUs.length} SKUs BỊ TRÙNG LẶP - Vi phạm unique constraint`
      });
    }
    
    if (result.missingProducts.length > 0) {
      result.issues.push({
        type: 'error',
        icon: '❌',
        message: `${result.missingProducts.length} products BỊ THIẾU trong NewProductData`
      });
    }
    
    if (result.variantMismatches.length > 0) {
      result.issues.push({
        type: 'warning',
        icon: '⚠️',
        message: `${result.variantMismatches.length} products có SỐ LƯỢNG VARIANTS KHÔNG KHỚP`
      });
    }
    
    if (result.emptyDataIssues.length > 0) {
      const totalEmpty = result.emptyDataIssues.reduce((sum, issue) => sum + issue.emptyCount, 0);
      result.issues.push({
        type: 'warning',
        icon: '⚠️',
        message: `${totalEmpty} dòng có DỮ LIỆU TRỐNG trong ${result.emptyDataIssues.length} trường quan trọng`
      });
    }
    
    if (result.extraProducts.length > 0) {
      result.issues.push({
        type: 'info',
        icon: 'ℹ️',
        message: `${result.extraProducts.length} products MỚI (không có trong Original)`
      });
    }
    
    if (result.missingColumns.length > 0) {
      result.issues.push({
        type: 'error',
        icon: '📋',
        message: `Thiếu ${result.missingColumns.length} cột quan trọng`
      });
    }
    
    if (result.extraColumns.length > 0) {
      result.issues.push({
        type: 'info',
        icon: '➕',
        message: `Thêm ${result.extraColumns.length} cột mới`
      });
    }
    
    if (result.issues.length === 0) {
      result.issues.push({
        type: 'success',
        icon: '✅',
        message: 'Dữ liệu đã được import hoàn chỉnh'
      });
    }
  }
}
