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
      qualityChecklist: {},          // NEW
      metafieldAnalysis: {}          // NEW: Metafield comparison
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
    
    // NEW: Analyze metafields comparison
    result.metafieldAnalysis = this.analyzeMetafields(
      originalData, 
      newData, 
      originalProducts, 
      newProducts
    );
    
    // NEW: Generate comprehensive quality checklist
    result.qualityChecklist = this.generateQualityChecklist(result, originalData, newData);
    
    // Generate issues
    this.generateIssues(result);
    
    return result;
  }

  
  // NEW: Comprehensive Metafield Analysis
  analyzeMetafields(originalData, newData, originalProducts, newProducts) {
    const originalHeaders = originalData[0] || [];
    const newHeaders = newData[0] || [];
    
    // Find all metafield columns (columns containing 'metafield')
    const originalMetafieldCols = this.getMetafieldColumns(originalHeaders);
    const newMetafieldCols = this.getMetafieldColumns(newHeaders);
    
    // Analyze metafield columns
    const missingMetafieldCols = originalMetafieldCols.filter(col => 
      !newMetafieldCols.some(newCol => newCol.name === col.name)
    );
    const extraMetafieldCols = newMetafieldCols.filter(col => 
      !originalMetafieldCols.some(origCol => origCol.name === col.name)
    );
    
    // Get product status columns
    const originalStatusIndex = this.findColumnIndex(originalHeaders, 'status');
    const newStatusIndex = this.findColumnIndex(newHeaders, 'status');
    const handleIndex = this.findColumnIndex(originalHeaders, 'handle');
    const newHandleIndex = this.findColumnIndex(newHeaders, 'handle');
    const titleIndex = this.findColumnIndex(originalHeaders, 'title');
    const newTitleIndex = this.findColumnIndex(newHeaders, 'title');
    
    // Categorize products
    const productCategories = {
      active: [],           // Products that are active in new file
      draft: [],            // Products that are draft in new file
      missing: [],          // Products in original but NOT in new (THIẾU)
      extra: []             // Products in new but NOT in original (DƯ)
    };
    
    // Analyze each product from original
    Object.keys(originalProducts).forEach(handle => {
      const originalProduct = originalProducts[handle];
      const newProduct = newProducts[handle];
      
      if (!newProduct) {
        // Product missing in new file
        productCategories.missing.push({
          handle: handle,
          title: originalProduct.title,
          vendor: originalProduct.vendor,
          status: this.getProductStatus(originalProduct.variants, originalStatusIndex),
          variantCount: originalProduct.variants.length,
          metafieldIssues: originalMetafieldCols.map(col => col.name) // All metafields missing
        });
      } else {
        // Product exists, check status
        const status = this.getProductStatus(newProduct.variants, newStatusIndex);
        const metafieldIssues = this.compareProductMetafields(
          originalProduct.variants,
          newProduct.variants,
          originalMetafieldCols,
          newMetafieldCols
        );
        
        const productInfo = {
          handle: handle,
          title: newProduct.title,
          vendor: newProduct.vendor,
          status: status,
          variantCount: newProduct.variants.length,
          metafieldIssues: metafieldIssues
        };
        
        if (status.toLowerCase() === 'active') {
          productCategories.active.push(productInfo);
        } else if (status.toLowerCase() === 'draft') {
          productCategories.draft.push(productInfo);
        } else {
          productCategories.active.push(productInfo); // Default to active if unknown
        }
      }
    });
    
    // Find extra products (in new but not in original)
    Object.keys(newProducts).forEach(handle => {
      if (!originalProducts[handle]) {
        const newProduct = newProducts[handle];
        const status = this.getProductStatus(newProduct.variants, newStatusIndex);
        
        productCategories.extra.push({
          handle: handle,
          title: newProduct.title,
          vendor: newProduct.vendor || 'N/A',
          status: status,
          variantCount: newProduct.variants.length,
          metafieldIssues: [] // Extra products don't have metafield issues
        });
      }
    });
    
    // Calculate statistics
    const totalProductsWithMetafieldIssues = 
      productCategories.active.filter(p => p.metafieldIssues.length > 0).length +
      productCategories.draft.filter(p => p.metafieldIssues.length > 0).length +
      productCategories.missing.length;
    
    return {
      metafieldColumns: {
        original: originalMetafieldCols,
        new: newMetafieldCols,
        missing: missingMetafieldCols,
        extra: extraMetafieldCols
      },
      productCategories: productCategories,
      statistics: {
        totalActive: productCategories.active.length,
        totalDraft: productCategories.draft.length,
        totalMissing: productCategories.missing.length,
        totalExtra: productCategories.extra.length,
        totalProductsWithMetafieldIssues: totalProductsWithMetafieldIssues,
        activeWithIssues: productCategories.active.filter(p => p.metafieldIssues.length > 0).length,
        draftWithIssues: productCategories.draft.filter(p => p.metafieldIssues.length > 0).length
      }
    };
  }
  
  // Helper: Get all metafield columns
  getMetafieldColumns(headers) {
    const metafieldCols = [];
    headers.forEach((header, index) => {
      if (header && header.toString().toLowerCase().includes('metafield')) {
        metafieldCols.push({
          name: header,
          index: index
        });
      }
    });
    return metafieldCols;
  }
  
  // Helper: Get product status from variants
  getProductStatus(variants, statusIndex) {
    if (statusIndex === -1 || !variants || variants.length === 0) {
      return 'Unknown';
    }
    // Get status from first variant (usually the product row)
    const status = variants[0][statusIndex];
    return status || 'Unknown';
  }
  
  // Helper: Compare metafields for a specific product (DETAILED VARIANT LEVEL)
  compareProductMetafields(originalVariants, newVariants, originalMetafieldCols, newMetafieldCols) {
    const issues = [];
    const detailedComparison = {
      summary: [],
      variantDetails: []
    };
    
    // Check each metafield column from original
    originalMetafieldCols.forEach(origCol => {
      // Find corresponding column in new data
      const newCol = newMetafieldCols.find(nc => nc.name === origCol.name);
      
      if (!newCol) {
        // Metafield column missing entirely in new data
        issues.push({
          metafield: origCol.name,
          type: 'COLUMN_MISSING',
          affectedVariants: originalVariants.length
        });
      } else {
        // Compare variant by variant
        const variantIssues = [];
        
        originalVariants.forEach((origVariant, index) => {
          const origValue = origVariant[origCol.index];
          const hasOrigValue = origValue && origValue.toString().trim() !== '';
          
          // Find corresponding new variant (by index)
          const newVariant = newVariants[index];
          if (newVariant) {
            const newValue = newVariant[newCol.index];
            const hasNewValue = newValue && newValue.toString().trim() !== '';
            
            // Check if original has value but new doesn't
            if (hasOrigValue && !hasNewValue) {
              variantIssues.push({
                variantIndex: index,
                originalValue: origValue,
                newValue: newValue || '',
                metafield: origCol.name
              });
            }
          } else if (hasOrigValue) {
            // Variant missing entirely in new data
            variantIssues.push({
              variantIndex: index,
              originalValue: origValue,
              newValue: 'VARIANT_MISSING',
              metafield: origCol.name
            });
          }
        });
        
        if (variantIssues.length > 0) {
          issues.push({
            metafield: origCol.name,
            type: 'DATA_MISSING',
            affectedVariants: variantIssues.length,
            details: variantIssues
          });
        }
      }
    });
    
    return issues;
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
    
    // NEW: Metafield analysis issues
    if (result.metafieldAnalysis && result.metafieldAnalysis.metafieldColumns) {
      const metaMissing = result.metafieldAnalysis.metafieldColumns.missing.length;
      const metaExtra = result.metafieldAnalysis.metafieldColumns.extra.length;
      const productsWithIssues = result.metafieldAnalysis.statistics.totalProductsWithMetafieldIssues;
      
      if (metaMissing > 0) {
        result.issues.push({
          type: 'error',
          icon: '🏷️',
          message: `THIẾU ${metaMissing} metafield columns trong NewProductData`
        });
      }
      
      if (productsWithIssues > 0) {
        result.issues.push({
          type: 'warning',
          icon: '⚠️',
          message: `${productsWithIssues} products có METAFIELD bị thiếu hoặc trống`
        });
      }
      
      if (metaExtra > 0) {
        result.issues.push({
          type: 'info',
          icon: '🏷️',
          message: `Thêm ${metaExtra} metafield columns mới`
        });
      }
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
