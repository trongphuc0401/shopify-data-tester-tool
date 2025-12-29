// Extended rendering methods for duplicates and checklist

export function displayDuplicates(result) {
  const container = document.getElementById('duplicatesContent');
  
  const hasDuplicateProducts = result.duplicateProducts.length > 0;
  const hasDuplicateSKUs = result.duplicateSKUs.length > 0;
  
  if (!hasDuplicateProducts && !hasDuplicateSKUs) {
    container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--shopify-green); font-weight: 600; font-size: 18px;">✅ Không có dữ liệu bị trùng lặp!</p>';
    return;
  }
  
  let html = '';
  
  // Duplicate Products
  if (hasDuplicateProducts) {
    html += `
      <div style="background: #FFE0DC; padding: 20px; border-radius: 12px; border-left: 4px solid var(--shopify-red); margin-bottom: 24px;">
        <h3 style="color: var(--shopify-red); margin-bottom: 16px; font-size: 18px;">
          🔴 ${result.duplicateProducts.length} Products BỊ TRÙNG LẶP (CRITICAL)
        </h3>
        <p style="color: var(--shopify-text); margin-bottom: 16px;">
          Các products này có cùng Handle - cần xóa bản duplicate ngay lập tức để tránh lỗi khi import lên Shopify.
        </p>
        <table class="data-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Handle (Bị trùng)</th>
              <th>Title</th>
              <th>Vendor</th>
              <th>Số lần xuất hiện</th>
              <th>Dòng (Rows)</th>
            </tr>
          </thead>
          <tbody>
            ${result.duplicateProducts.map((p, i) => `
              <tr style="background: #FFF1F0;">
                <td>${i + 1}</td>
                <td><code style="background: #FFE0DC; color: var(--shopify-red);">${escapeHtml(p.handle)}</code></td>
                <td>${escapeHtml(p.title)}</td>
                <td>${escapeHtml(p.vendor)}</td>
                <td><strong style="color: var(--shopify-red);">${p.count}</strong></td>
                <td>${p.rows.join(', ')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  
  // Duplicate SKUs
  if (hasDuplicateSKUs) {
    html += `
      <div style="background: #FFE0DC; padding: 20px; border-radius: 12px; border-left: 4px solid var(--shopify-red);">
        <h3 style="color: var(--shopify-red); margin-bottom: 16px; font-size: 18px;">
          🔴 ${result.duplicateSKUs.length} SKUs BỊ TRÙNG LẶP (CRITICAL)
        </h3>
        <p style="color: var(--shopify-text); margin-bottom: 16px;">
          SKU phải là duy nhất cho mỗi variant. Các SKU trùng lặp sẽ gây lỗi inventory tracking và fulfillment.
        </p>
        <table class="data-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>SKU (Bị trùng)</th>
              <th>Handle</th>
              <th>Title</th>
              <th>Số lần xuất hiện</th>
              <th>Dòng (Rows)</th>
            </tr>
          </thead>
          <tbody>
            ${result.duplicateSKUs.map((s, i) => `
              <tr style="background: #FFF1F0;">
                <td>${i + 1}</td>
                <td><code style="background: #FFE0DC; color: var(--shopify-red);">${escapeHtml(s.sku)}</code></td>
                <td><code>${escapeHtml(s.handle)}</code></td>
                <td>${escapeHtml(s.title)}</td>
                <td><strong style="color: var(--shopify-red);">${s.count}</strong></td>
                <td>${s.rows.join(', ')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

export function displayEmptyData(result) {
  const container = document.getElementById('emptyDataContent');
  
  if (result.emptyDataIssues.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--shopify-green); font-weight: 600; font-size: 18px;">✅ Không có dữ liệu trống trong các trường quan trọng!</p>';
    return;
  }
  
  const totalEmpty = result.emptyDataIssues.reduce((sum, issue) => sum + issue.emptyCount, 0);
  
  container.innerHTML = `
    <div style="background: #FFF4D3; padding: 20px; border-radius: 12px; border-left: 4px solid var(--shopify-yellow); margin-bottom: 24px;">
      <h3 style="color: #916A00; margin-bottom: 16px; font-size: 18px;">
        ⚠️ Phát hiện ${totalEmpty} dòng có dữ liệu trống
      </h3>
      <p style="color: var(--shopify-text); margin-bottom: 16px;">
        Các trường quan trọng không nên để trống để đảm bảo chất lượng dữ liệu trên Shopify store.
      </p>
    </div>
    
    <table class="data-table">
      <thead>
        <tr>
          <th>Trường dữ liệu</th>
          <th>Số dòng trống</th>
          <th>Tổng dòng</th>
          <th>Tỷ lệ (%)</th>
          <th>Mẫu dòng trống (10 dòng đầu)</th>
        </tr>
      </thead>
      <tbody>
        ${result.emptyDataIssues.map(issue => `
          <tr>
            <td><strong>${issue.field}</strong></td>
            <td style="color: var(--shopify-red);">${issue.emptyCount}</td>
            <td>${issue.totalRows}</td>
            <td><strong>${issue.percentage}%</strong></td>
            <td style="font-size: 12px;">${issue.sampleRows.join(', ')}${issue.emptyCount > 10 ? '...' : ''}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

export function displayQualityChecklist(result) {
  const container = document.getElementById('checklistContent');
  const checklist = result.qualityChecklist;
  
  if (!checklist || !checklist.overallScore) {
    container.innerHTML = '<p style="text-align: center; padding: 40px;">Không có dữ liệu checklist</p>';
    return;
  }
  
  const score = parseInt(checklist.overallScore.percentage);
  const scoreColor = score >= 90 ? 'var(--shopify-green)' : score >= 70 ? 'var(--shopify-yellow)' : 'var(--shopify-red)';
  const scoreEmoji = score >= 90 ? '🎉' : score >= 70 ? '⚠️' : '❌';
  
  container.innerHTML = `
    <div style="text-align: center; padding: 40px; background: linear-gradient(135deg, ${scoreColor} 0%, ${scoreColor}dd 100%); border-radius: 12px; margin-bottom: 24px;">
      <div style="font-size: 72px; margin-bottom: 16px;">${scoreEmoji}</div>
      <div style="font-size: 52px; font-weight: 700; color: white; margin-bottom: 8px;">${score}%</div>
      <div style="font-size: 18px; color: white; opacity: 0.9;">Quality Score</div>
      <div style="font-size: 14px; color: white; opacity: 0.8; margin-top: 8px;">
        ${checklist.overallScore.passed} / ${checklist.overallScore.total} checks passed
      </div>
    </div>
    
    <h3 style="margin-bottom: 20px; color: var(--shopify-text);">📋 Checklist chi tiết</h3>
    
    <div style="display: grid; gap: 16px;">
      ${Object.entries(checklist).filter(([key]) => key !== 'overallScore').map(([key, check]) => {
        const priorityColors = {
          critical: 'var(--shopify-red)',
          high: '#FF6B35',
          medium: 'var(--shopify-yellow)',
          low: '#666'
        };
        const priorityLabels = {
          critical: 'CRITICAL',
          high: 'High',
          medium: 'Medium',
          low: 'Low'
        };
        
        return `
          <div style="padding: 20px; border-radius: 12px; border: 2px solid ${check.status ? 'var(--shopify-green)' : priorityColors[check.priority]}; background: ${check.status ? '#F4F8F1' : '#FAFBFB'};">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-size: 28px; margin-bottom: 8px;">${check.status ? '✅' : '❌'}</div>
                <div style="font-size: 16px; font-weight: 600; color: var(--shopify-text); margin-bottom: 4px;">
                  ${check.message}
                </div>
                <div style="font-size: 12px; color: var(--shopify-text-subdued);">
                  <span style="background: ${priorityColors[check.priority]}; color: white; padding: 2px 8px; border-radius: 4px; font-weight: 600;">
                    ${priorityLabels[check.priority]}
                  </span>
                </div>
              </div>
              <div style="font-size: 48px;">
                ${check.status ? '✓' : '✗'}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
    
    <div style="margin-top: 32px; padding: 24px; background: #E3F2FF; border-radius: 12px; border-left: 4px solid var(--shopify-blue);">
      <h4 style="color: var(--shopify-blue); margin-bottom: 12px;">💡 Khuyến nghị</h4>
      ${score >= 90 ? `
        <p>✅ Dữ liệu của bạn đạt chất lượng cao (${score}%). Store mới có thể sử dụng ngay.</p>
      ` : score >= 70 ? `
        <p>⚠️ Dữ liệu đạt ${score}%. Nên khắc phục các vấn đề trước khi sử dụng production.</p>
        <ul style="margin-top: 12px; padding-left: 24px;">
          ${!checklist.noDuplicates.status ? '<li>Xóa các products/SKUs trùng lặp (CRITICAL)</li>' : ''}
          ${!checklist.productsComplete.status ? '<li>Import các products bị thiếu</li>' : ''}
          ${!checklist.variantsAccurate.status ? '<li>Kiểm tra và sửa variants không khớp</li>' : ''}
        </ul>
      ` : `
        <p style="color: var(--shopify-red); font-weight: 600;">❌ Dữ liệu chỉ đạt ${score}%. CẦN sửa các vấn đề nghiêm trọng trước khi deploy!</p>
        <ul style="margin-top: 12px; padding-left: 24px; color: var(--shopify-red);">
          ${!checklist.noDuplicates.status ? '<li><strong>CRITICAL:</strong> Xóa ${result.duplicateProducts.length} products trùng lặp</li>' : ''}
          ${!checklist.noDuplicateSKUs.status ? '<li><strong>CRITICAL:</strong> Sửa ${result.duplicateSKUs.length} SKUs trùng lặp</li>' : ''}
          ${!checklist.productsComplete.status ? '<li><strong>HIGH:</strong> Import ${result.missingProducts.length} products bị thiếu</li>' : ''}
          ${!checklist.variantsAccurate.status ? '<li><strong>HIGH:</strong> Sửa ${result.variantMismatches.length} products có variants sai</li>' : ''}
        </ul>
      `}
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
