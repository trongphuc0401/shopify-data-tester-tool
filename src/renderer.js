import { displayDuplicates, displayEmptyData, displayQualityChecklist } from './rendererExtensions.js';
import { displayMetafieldAnalysis, initializeMetafieldTabs } from './rendererMetafields.js';


export class UIRenderer {
  displayResults(result) {
    this.displayStatistics(result);
    this.displayComparisonTable(result);
    displayDuplicates(result);              // NEW
    this.displayMissingProducts(result);
    this.displayVariantMismatches(result);
    displayEmptyData(result);                // NEW
    this.displayNewProducts(result);
    this.displayColumnComparison(result);
    displayMetafieldAnalysis(result);        // NEW: Metafield Analysis
    displayQualityChecklist(result);         // NEW
    this.displayIssues(result);
    
    // Initialize tabs after rendering
    initializeMetafieldTabs();
  }
  
  displayStatistics(result) {
    const statGrid = document.getElementById('statGrid');
    
    const stats = [
      {
        title: 'Original - Dòng dữ liệu',
        value: result.original.totalRows,
        class: ''
      },
      {
        title: 'New - Dòng dữ liệu',
        value: result.new.totalRows,
        class: ''
      },
      {
        title: 'Original - Products',
        value: result.original.uniqueProducts,
        class: ''
      },
      {
        title: 'New - Products',
        value: result.new.uniqueProducts,
        class: ''
      },
      {
        title: 'Products BỊ THIẾU',
        value: result.missingProducts.length,
        class: result.missingProducts.length > 0 ? 'error' : 'success'
      },
      {
        title: 'Variants KHÔNG KHỚP',
        value: result.variantMismatches.length,
        class: result.variantMismatches.length > 0 ? 'warning' : 'success'
      }
    ];
    
    statGrid.innerHTML = stats.map(stat => `
      <div class="stat-card ${stat.class}">
        <h3>${stat.title}</h3>
        <div class="value">${stat.value}</div>
      </div>
    `).join('');
  }
  
  displayComparisonTable(result) {
    const table = document.getElementById('comparisonTable');
    
    table.innerHTML = `
      <thead>
        <tr>
          <th>Tiêu chí</th>
          <th>Original</th>
          <th>New</th>
          <th>Chênh lệch</th>
          <th>Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Tổng số dòng (Variants)</strong></td>
          <td>${result.original.totalRows}</td>
          <td>${result.new.totalRows}</td>
          <td class="diff-cell ${result.comparison.rowDiff > 0 ? 'negative' : result.comparison.rowDiff < 0 ? 'positive' : ''}">${result.comparison.rowDiff >= 0 ? '+' : ''}${result.comparison.rowDiff}</td>
          <td><span class="status-badge ${result.comparison.rowDiff === 0 ? 'success' : 'error'}">${result.comparison.rowDiff === 0 ? '✓ Khớp' : '✗ Không khớp'}</span></td>
        </tr>
        <tr>
          <td><strong>Số lượng Products</strong></td>
          <td>${result.original.uniqueProducts}</td>
          <td>${result.new.uniqueProducts}</td>
          <td class="diff-cell ${result.comparison.productDiff > 0 ? 'negative' : result.comparison.productDiff < 0 ? 'positive' : ''}">${result.comparison.productDiff >= 0 ? '+' : ''}${result.comparison.productDiff}</td>
          <td><span class="status-badge ${result.comparison.productDiff === 0 ? 'success' : 'error'}">${result.comparison.productDiff === 0 ? '✓ Khớp' : '✗ Không khớp'}</span></td>
        </tr>
        <tr>
          <td><strong>Số lượng cột</strong></td>
          <td>${result.original.totalCols}</td>
          <td>${result.new.totalCols}</td>
          <td class="diff-cell">${result.comparison.colDiff >= 0 ? '+' : ''}${result.comparison.colDiff}</td>
          <td><span class="status-badge ${result.comparison.colDiff === 0 ? 'success' : 'warning'}">${result.comparison.colDiff === 0 ? '✓ Khớp' : '⚠ Khác biệt'}</span></td>
        </tr>
      </tbody>
    `;
  }
  
  displayMissingProducts(result) {
    const container = document.getElementById('missingProductsContent');
    
    if (result.missingProducts.length === 0) {
      container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--shopify-text-subdued);">✅ Không có products bị thiếu</p>';
      return;
    }
    
    container.innerHTML = `
      <p style="margin-bottom: 16px; color: var(--shopify-text-subdued);">Tìm thấy ${result.missingProducts.length} products bị thiếu trong NewProductData:</p>
      <table class="data-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Handle</th>
            <th>Title</th>
            <th>Vendor</th>
            <th>Số Variants</th>
          </tr>
        </thead>
        <tbody>
          ${result.missingProducts.map((p, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><code>${this.escapeHtml(p.handle)}</code></td>
              <td>${this.escapeHtml(p.title)}</td>
              <td>${this.escapeHtml(p.vendor)}</td>
              <td>${p.variantCount}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  
  displayVariantMismatches(result) {
    const container = document.getElementById('variantMismatchesContent');
    
    if (result.variantMismatches.length === 0) {
      container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--shopify-text-subdued);">✅ Tất cả products có số lượng variants khớp</p>';
      return;
    }
    
    container.innerHTML = `
      <p style="margin-bottom: 16px; color: var(--shopify-text-subdued);">Tìm thấy ${result.variantMismatches.length} products có số lượng variants không khớp:</p>
      <table class="data-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Handle</th>
            <th>Title</th>
            <th>Vendor</th>
            <th>Original</th>
            <th>New</th>
            <th>Chênh lệch</th>
          </tr>
        </thead>
        <tbody>
          ${result.variantMismatches.map((p, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><code>${this.escapeHtml(p.handle)}</code></td>
              <td>${this.escapeHtml(p.title)}</td>
              <td>${this.escapeHtml(p.vendor)}</td>
              <td>${p.originalVariants}</td>
              <td>${p.newVariants}</td>
              <td class="diff-cell ${p.difference > 0 ? 'negative' : 'positive'}">${p.difference > 0 ? '-' : '+'}${Math.abs(p.difference)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  
  displayNewProducts(result) {
    const container = document.getElementById('newProductsContent');
    
    if (result.extraProducts.length === 0) {
      container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--shopify-text-subdued);">ℹ️ Không có products mới</p>';
      return;
    }
    
    container.innerHTML = `
      <p style="margin-bottom: 16px; color: var(--shopify-text-subdued);">Tìm thấy ${result.extraProducts.length} products mới (không có trong Original):</p>
      <table class="data-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Handle</th>
            <th>Title</th>
            <th>Số Variants</th>
          </tr>
        </thead>
        <tbody>
          ${result.extraProducts.map((p, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><code>${this.escapeHtml(p.handle)}</code></td>
              <td>${this.escapeHtml(p.title)}</td>
              <td>${p.variantCount}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  
  displayColumnComparison(result) {
    const container = document.getElementById('columnsContent');
    
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
        <div>
          <h3 style="margin-bottom: 16px; color: var(--shopify-text);">📊 Cột trong Original (${result.original.totalCols})</h3>
          <div style="background: #FAFBFB; padding: 16px; border-radius: 8px; max-height: 400px; overflow-y: auto;">
            ${result.original.columns.map((col, i) => `
              <div style="padding: 8px; margin: 4px 0; background: white; border-radius: 4px; ${result.missingColumns.includes(col) ? 'border-left: 3px solid var(--shopify-red);' : ''}">
                ${i + 1}. ${this.escapeHtml(col)} ${result.missingColumns.includes(col) ? '<span style="color: var(--shopify-red); font-weight: 600;">⚠️ Thiếu</span>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
        <div>
          <h3 style="margin-bottom: 16px; color: var(--shopify-text);">📈 Cột trong New (${result.new.totalCols})</h3>
          <div style="background: #FAFBFB; padding: 16px; border-radius: 8px; max-height: 400px; overflow-y: auto;">
            ${result.new.columns.map((col, i) => `
              <div style="padding: 8px; margin: 4px 0; background: white; border-radius: 4px; ${result.extraColumns.includes(col) ? 'border-left: 3px solid var(--shopify-blue);' : ''}">
                ${i + 1}. ${this.escapeHtml(col)} ${result.extraColumns.includes(col) ? '<span style="color: var(--shopify-blue); font-weight: 600;">➕ Mới</span>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      
      ${result.missingColumns.length > 0 ? `
        <div style="margin-top: 24px; padding: 16px; background: #FFE0DC; border-radius: 8px; border-left: 4px solid var(--shopify-red);">
          <strong>⚠️ ${result.missingColumns.length} cột bị thiếu:</strong> ${result.missingColumns.slice(0, 5).map(c => this.escapeHtml(c)).join(', ')}${result.missingColumns.length > 5 ? '...' : ''}
        </div>
      ` : ''}
      
      ${result.extraColumns.length > 0 ? `
        <div style="margin-top: 16px; padding: 16px; background: #E3F2FF; border-radius: 8px; border-left: 4px solid var(--shopify-blue);">
          <strong>ℹ️ ${result.extraColumns.length} cột mới:</strong> ${result.extraColumns.slice(0, 5).map(c => this.escapeHtml(c)).join(', ')}${result.extraColumns.length > 5 ? '...' : ''}
        </div>
      ` : ''}
    `;
  }
  
  displayIssues(result) {
    const container = document.getElementById('issueSection');
    
    container.innerHTML = result.issues.map(issue => `
      <div class="issue-item ${issue.type}">
        <div class="issue-title">
          <span>${issue.icon}</span>
          <span>${this.escapeHtml(issue.message)}</span>
        </div>
      </div>
    `).join('');
  }
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
