// Metafield Analysis Renderer
export function displayMetafieldAnalysis(result) {
  if (!result.metafieldAnalysis) return;
  
  const container = document.getElementById('metafieldAnalysisContent');
  if (!container) {
    // Create a new section if it doesn't exist
    const resultsContainer = document.getElementById('results');
    if (resultsContainer) {
      const section = document.createElement('div');
      section.className = 'section';
      section.innerHTML = `
        <h2>🏷️ Phân Tích Metafield</h2>
        <div id="metafieldAnalysisContent"></div>
      `;
      // Insert before quality checklist
      const qualitySection = document.getElementById('qualityChecklistSection');
      if (qualitySection) {
        resultsContainer.insertBefore(section, qualitySection);
      } else {
        resultsContainer.appendChild(section);
      }
    }
  }
  
  const metaContainer = document.getElementById('metafieldAnalysisContent') || container;
  if (!metaContainer) return;
  
  const analysis = result.metafieldAnalysis;
  
  metaContainer.innerHTML = `
    ${displayMetafieldStatistics(analysis.statistics)}
    ${displayMetafieldColumns(analysis.metafieldColumns)}
    ${displayProductCategories(analysis.productCategories)}
  `;
}

function displayMetafieldStatistics(stats) {
  return `
    <div class="metafield-stats" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="stat-card ${stats.totalMissing > 0 ? 'error' : 'success'}">
        <h3>Products THIẾU</h3>
        <div class="value">${stats.totalMissing}</div>
        <p style="font-size: 12px; margin-top: 8px; opacity: 0.8;">Không có trong NewData</p>
      </div>
      
      <div class="stat-card ${stats.totalActive > 0 ? 'success' : ''}">
        <h3>Products Active</h3>
        <div class="value">${stats.totalActive}</div>
        <p style="font-size: 12px; margin-top: 8px; opacity: 0.8;">${stats.activeWithIssues > 0 ? `${stats.activeWithIssues} có metafield issues` : 'Tất cả OK'}</p>
      </div>
      
      <div class="stat-card ${stats.totalDraft > 0 ? 'warning' : ''}">
        <h3>Products Draft</h3>
        <div class="value">${stats.totalDraft}</div>
        <p style="font-size: 12px; margin-top: 8px; opacity: 0.8;">${stats.draftWithIssues > 0 ? `${stats.draftWithIssues} có metafield issues` : 'Tất cả OK'}</p>
      </div>
      
      <div class="stat-card ${stats.totalExtra > 0 ? 'info' : ''}">
        <h3>Products DƯ</h3>
        <div class="value">${stats.totalExtra}</div>
        <p style="font-size: 12px; margin-top: 8px; opacity: 0.8;">Không có trong Original</p>
      </div>
      
      <div class="stat-card ${stats.totalProductsWithMetafieldIssues > 0 ? 'warning' : 'success'}">
        <h3>Metafield Issues</h3>
        <div class="value">${stats.totalProductsWithMetafieldIssues}</div>
        <p style="font-size: 12px; margin-top: 8px; opacity: 0.8;">Products có vấn đề</p>
      </div>
    </div>
  `;
}

function displayMetafieldColumns(metafieldColumns) {
  const { original, new: newCols, missing, extra } = metafieldColumns;
  
  return `
    <div style="margin-bottom: 32px;">
      <h3 style="margin-bottom: 16px; color: var(--shopify-text);">📊 So Sánh Metafield Columns</h3>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
        <div>
          <h4 style="margin-bottom: 12px; color: var(--shopify-text-subdued);">Original (${original.length} columns)</h4>
          <div style="background: #FAFBFB; padding: 16px; border-radius: 8px; max-height: 300px; overflow-y: auto;">
            ${original.length > 0 ? original.map((col, i) => `
              <div style="padding: 8px; margin: 4px 0; background: white; border-radius: 4px; font-size: 13px; ${missing.some(m => m.name === col.name) ? 'border-left: 3px solid var(--shopify-red); background: #FFE0DC;' : ''}">
                ${i + 1}. <code>${escapeHtml(col.name)}</code>
                ${missing.some(m => m.name === col.name) ? '<span style="color: var(--shopify-red); font-weight: 600; margin-left: 8px;">⚠️ THIẾU</span>' : ''}
              </div>
            `).join('') : '<p style="text-align: center; padding: 20px; color: var(--shopify-text-subdued);">Không có metafield</p>'}
          </div>
        </div>
        
        <div>
          <h4 style="margin-bottom: 12px; color: var(--shopify-text-subdued);">New (${newCols.length} columns)</h4>
          <div style="background: #FAFBFB; padding: 16px; border-radius: 8px; max-height: 300px; overflow-y: auto;">
            ${newCols.length > 0 ? newCols.map((col, i) => `
              <div style="padding: 8px; margin: 4px 0; background: white; border-radius: 4px; font-size: 13px; ${extra.some(e => e.name === col.name) ? 'border-left: 3px solid var(--shopify-blue); background: #E3F2FF;' : ''}">
                ${i + 1}. <code>${escapeHtml(col.name)}</code>
                ${extra.some(e => e.name === col.name) ? '<span style="color: var(--shopify-blue); font-weight: 600; margin-left: 8px;">➕ MỚI</span>' : ''}
              </div>
            `).join('') : '<p style="text-align: center; padding: 20px; color: var(--shopify-text-subdued);">Không có metafield</p>'}
          </div>
        </div>
      </div>
      
      ${missing.length > 0 ? `
        <div style="padding: 16px; background: #FFE0DC; border-radius: 8px; border-left: 4px solid var(--shopify-red); margin-bottom: 16px;">
          <strong style="color: var(--shopify-red);">⚠️ THIẾU ${missing.length} Metafield Columns:</strong>
          <div style="margin-top: 8px; font-size: 13px;">
            ${missing.map(m => `<code style="background: white; padding: 4px 8px; margin: 4px; display: inline-block; border-radius: 4px;">${escapeHtml(m.name)}</code>`).join('')}
          </div>
        </div>
      ` : ''}
      
      ${extra.length > 0 ? `
        <div style="padding: 16px; background: #E3F2FF; border-radius: 8px; border-left: 4px solid var(--shopify-blue);">
          <strong style="color: var(--shopify-blue);">ℹ️ THÊM ${extra.length} Metafield Columns:</strong>
          <div style="margin-top: 8px; font-size: 13px;">
            ${extra.map(e => `<code style="background: white; padding: 4px 8px; margin: 4px; display: inline-block; border-radius: 4px;">${escapeHtml(e.name)}</code>`).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function displayProductCategories(categories) {
  return `
    <div>
      <h3 style="margin-bottom: 16px; color: var(--shopify-text);">🏪 Phân Loại Products</h3>
      
      <!-- Tabs -->
      <div class="product-tabs" style="display: flex; gap: 8px; margin-bottom: 16px; border-bottom: 2px solid #E3E3E3;">
        <button class="product-tab active" data-tab="missing" style="padding: 12px 20px; background: none; border: none; cursor: pointer; border-bottom: 2px solid var(--shopify-red); font-weight: 600; color: var(--shopify-red);">
          ❌ THIẾU (${categories.missing.length})
        </button>
        <button class="product-tab" data-tab="active" style="padding: 12px 20px; background: none; border: none; cursor: pointer; font-weight: 600; color: var(--shopify-text-subdued);">
          ✅ Active (${categories.active.length})
        </button>
        <button class="product-tab" data-tab="draft" style="padding: 12px 20px; background: none; border: none; cursor: pointer; font-weight: 600; color: var(--shopify-text-subdued);">
          📝 Draft (${categories.draft.length})
        </button>
        <button class="product-tab" data-tab="extra" style="padding: 12px 20px; background: none; border: none; cursor: pointer; font-weight: 600; color: var(--shopify-text-subdued);">
          ➕ DƯ (${categories.extra.length})
        </button>
      </div>
      
      <!-- Tab Content -->
      <div class="product-tab-content">
        ${displayProductList('missing', categories.missing, true)}
        ${displayProductList('active', categories.active, false)}
        ${displayProductList('draft', categories.draft, false)}
        ${displayProductList('extra', categories.extra, false)}
      </div>
    </div>
  `;
}

function displayProductList(tabId, products, isActive) {
  const isEmpty = products.length === 0;
  
  return `
    <div class="product-list" data-tab-content="${tabId}" style="${isActive ? '' : 'display: none;'}">
      ${isEmpty ? `
        <p style="text-align: center; padding: 40px; color: var(--shopify-text-subdued);">
          ${getEmptyMessage(tabId)}
        </p>
      ` : `
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 40px;">STT</th>
              <th>Handle</th>
              <th>Title</th>
              <th>Vendor</th>
              <th>Status</th>
              <th style="width: 80px;">Variants</th>
              <th>Metafield Issues</th>
              <th style="width: 100px;">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            ${products.map((p, i) => {
              const hasIssues = p.metafieldIssues && p.metafieldIssues.length > 0;
              const rowId = `product-row-${tabId}-${i}`;
              const detailId = `product-detail-${tabId}-${i}`;
              
              return `
                <tr id="${rowId}">
                  <td>${i + 1}</td>
                  <td><code>${escapeHtml(p.handle)}</code></td>
                  <td>${escapeHtml(p.title)}</td>
                  <td>${escapeHtml(p.vendor)}</td>
                  <td>
                    <span class="status-badge ${getStatusClass(p.status)}">
                      ${p.status}
                    </span>
                  </td>
                  <td>${p.variantCount}</td>
                  <td>
                    ${hasIssues ? `
                      <span style="color: var(--shopify-red); font-weight: 600;">
                        ${getMetafieldIssueCount(p.metafieldIssues)} metafield${getMetafieldIssueCount(p.metafieldIssues) > 1 ? 's' : ''} thiếu
                      </span>
                    ` : `
                      <span style="color: var(--shopify-green);">✓ OK</span>
                    `}
                  </td>
                  <td>
                    ${hasIssues ? `
                      <button 
                        class="detail-btn" 
                        onclick="toggleProductDetail('${detailId}', '${rowId}')"
                        style="padding: 6px 12px; background: var(--shopify-blue); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                        🔍 Xem
                      </button>
                    ` : `
                      <span style="color: var(--shopify-text-subdued); font-size: 12px;">-</span>
                    `}
                  </td>
                </tr>
                ${hasIssues ? `
                  <tr id="${detailId}" class="product-detail-row" style="display: none;">
                    <td colspan="8" style="background: #F9FAFB; padding: 20px;">
                      ${renderProductMetafieldDetails(p)}
                    </td>
                  </tr>
                ` : ''}
              `;
            }).join('')}
          </tbody>
        </table>
      `}
    </div>
  `;
}

function getMetafieldIssueCount(issues) {
  if (!issues || issues.length === 0) return 0;
  
  // Count unique metafields with issues
  const uniqueMetafields = new Set();
  issues.forEach(issue => {
    if (typeof issue === 'string') {
      uniqueMetafields.add(issue);
    } else if (issue.metafield) {
      uniqueMetafields.add(issue.metafield);
    }
  });
  
  return uniqueMetafields.size;
}

function renderProductMetafieldDetails(product) {
  const issues = product.metafieldIssues || [];
  
  if (issues.length === 0) {
    return '<p>Không có metafield issues</p>';
  }
  
  return `
    <div style="background: white; border-radius: 8px; padding: 16px;">
      <h4 style="margin: 0 0 16px 0; color: var(--shopify-text); display: flex; align-items: center; gap: 8px;">
        <span>🔍</span>
        <span>Chi Tiết Metafield Issues - ${escapeHtml(product.title)}</span>
      </h4>
      
      ${issues.map((issue, idx) => {
        // Handle both old format (string) and new format (object)
        if (typeof issue === 'string') {
          return `
            <div style="margin-bottom: 16px; padding: 12px; background: #FFF4E6; border-left: 4px solid var(--shopify-orange); border-radius: 4px;">
              <strong style="color: var(--shopify-text);">📋 Metafield: <code>${escapeHtml(issue)}</code></strong>
              <p style="margin: 8px 0 0 0; font-size: 13px; color: var(--shopify-text-subdued);">Cột metafield này bị thiếu hoặc không có dữ liệu trong NewData</p>
            </div>
          `;
        } else {
          // New detailed format with variant information
          const { metafield, type, affectedVariants, details } = issue;
          
          return `
            <div style="margin-bottom: 20px; border: 1px solid #E3E3E3; border-radius: 8px; overflow: hidden;">
              <div style="background: #FFE0DC; padding: 12px; border-bottom: 1px solid #E3E3E3;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <strong style="color: var(--shopify-red);">
                    🏷️ Metafield: <code style="background: white; padding: 4px 8px; border-radius: 4px;">${escapeHtml(metafield)}</code>
                  </strong>
                  <span style="background: var(--shopify-red); color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">
                    ${type === 'COLUMN_MISSING' ? '🚫 CỘT BỊ THIẾU' : `⚠️ ${affectedVariants} variant${affectedVariants > 1 ? 's' : ''} bị thiếu`}
                  </span>
                </div>
              </div>
              
              ${type === 'COLUMN_MISSING' ? `
                <div style="padding: 12px; background: #FFF;">
                  <p style="margin: 0; color: var(--shopify-text-subdued); font-size: 13px;">
                    ❌ Cột metafield này HOÀN TOÀN BỊ THIẾU trong NewProductData. 
                    Tất cả ${affectedVariants} variant${affectedVariants > 1 ? 's' : ''} đều bị ảnh hưởng.
                  </p>
                </div>
              ` : details && details.length > 0 ? `
                <div style="padding: 12px; background: #FFF;">
                  <p style="margin: 0 0 12px 0; color: var(--shopify-text-subdued); font-size: 13px;">
                    📊 So sánh từng variant (${details.length} variant${details.length > 1 ? 's' : ''} bị thiếu data):
                  </p>
                  
                  <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                      <tr style="background: #F9FAFB;">
                        <th style="padding: 8px; text-align: left; border: 1px solid #E3E3E3; width: 80px;">Variant #</th>
                        <th style="padding: 8px; text-align: left; border: 1px solid #E3E3E3;">Original Value</th>
                        <th style="padding: 8px; text-align: left; border: 1px solid #E3E3E3;">New Value</th>
                        <th style="padding: 8px; text-align: center; border: 1px solid #E3E3E3; width: 100px;">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${details.map(detail => `
                        <tr>
                          <td style="padding: 8px; border: 1px solid #E3E3E3; font-weight: 600;">#${detail.variantIndex + 1}</td>
                          <td style="padding: 8px; border: 1px solid #E3E3E3; background: #E8F5E9;">
                            <code style="color: var(--shopify-green); font-weight: 600;">${escapeHtml(detail.originalValue || '')}</code>
                          </td>
                          <td style="padding: 8px; border: 1px solid #E3E3E3; background: ${detail.newValue === 'VARIANT_MISSING' ? '#FFEBEE' : '#FFF9C4'};">
                            <code style="color: ${detail.newValue === 'VARIANT_MISSING' ? 'var(--shopify-red)' : 'var(--shopify-orange)'}; font-weight: 600;">
                              ${detail.newValue === 'VARIANT_MISSING' ? '❌ VARIANT BỊ XÓA' : (detail.newValue || '(trống)')}
                            </code>
                          </td>
                          <td style="padding: 8px; border: 1px solid #E3E3E3; text-align: center;">
                            <span style="background: var(--shopify-red); color: white; padding: 2px 8px; border-radius: 8px; font-size: 11px;">
                              THIẾU
                            </span>
                          </td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : ''}
            </div>
          `;
        }
      }).join('')}
    </div>
  `;
}


function getEmptyMessage(tabId) {
  const messages = {
    missing: '✅ Không có products bị thiếu',
    active: 'ℹ️ Không có products active',
    draft: 'ℹ️ Không có products draft',
    extra: '✅ Không có products dư'
  };
  return messages[tabId] || 'Không có dữ liệu';
}

function getStatusClass(status) {
  const statusLower = status.toLowerCase();
  if (statusLower === 'active') return 'success';
  if (statusLower === 'draft') return 'warning';
  return '';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize tab switching
export function initializeMetafieldTabs() {
  // Add toggle function to window for onclick handlers
  window.toggleProductDetail = function(detailId, rowId) {
    const detailRow = document.getElementById(detailId);
    const mainRow = document.getElementById(rowId);
    
    if (detailRow) {
      const isHidden = detailRow.style.display === 'none';
      detailRow.style.display = isHidden ? 'table-row' : 'none';
      
      // Update button text
      if (mainRow) {
        const button = mainRow.querySelector('.detail-btn');
        if (button) {
          button.innerHTML = isHidden ? '🔼 Đóng' : '🔍 Xem';
        }
      }
    }
  };
  
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('product-tab')) {
      const tabName = e.target.getAttribute('data-tab');
      
      // Update active tab
      document.querySelectorAll('.product-tab').forEach(tab => {
        tab.classList.remove('active');
        tab.style.borderBottom = 'none';
        tab.style.color = 'var(--shopify-text-subdued)';
      });
      
      e.target.classList.add('active');
      e.target.style.borderBottom = `2px solid ${getTabColor(tabName)}`;
      e.target.style.color = getTabColor(tabName);
      
      // Show corresponding content
      document.querySelectorAll('.product-list').forEach(content => {
        content.style.display = 'none';
      });
      
      const activeContent = document.querySelector(`[data-tab-content="${tabName}"]`);
      if (activeContent) {
        activeContent.style.display = 'block';
      }
    }
  });
}

function getTabColor(tabName) {
  const colors = {
    missing: 'var(--shopify-red)',
    active: 'var(--shopify-green)',
    draft: 'var(--shopify-orange)',
    extra: 'var(--shopify-blue)'
  };
  return colors[tabName] || 'var(--shopify-text)';
}
