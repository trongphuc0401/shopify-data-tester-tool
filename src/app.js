export function createApp() {
  return `
    <div class="app-header">
      <div class="container">
        <div class="app-logo">🛍️</div>
        <div>
          <h1>Shopify Product Data Tester</h1>
          <p>Công cụ kiểm tra và so sánh dữ liệu sản phẩm Shopify</p>
        </div>
      </div>
    </div>

    <div class="container">
      <!-- Help Guide -->
      <div class="card" style="background: linear-gradient(135deg, #F6F6F7 0%, #FFFFFF 100%); border: 2px solid var(--shopify-teal);">
        <div class="card-header">
          <h2>📖 Hướng dẫn sử dụng</h2>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
          <div style="padding: 20px; background: white; border-radius: 12px; border-left: 4px solid var(--shopify-green);">
            <div style="font-size: 32px; margin-bottom: 12px;">1️⃣</div>
            <h3 style="color: var(--shopify-teal); margin-bottom: 8px; font-size: 16px;">Upload Files</h3>
            <p style="color: var(--shopify-text-subdued); font-size: 14px;">Tải lên 2 files Excel: <strong>OriginalProductData.xlsx</strong> (dữ liệu gốc) và <strong>NewProductData.xlsx</strong> (dữ liệu sau khi import)</p>
          </div>
          
          <div style="padding: 20px; background: white; border-radius: 12px; border-left: 4px solid var(--shopify-blue);">
            <div style="font-size: 32px; margin-bottom: 12px;">2️⃣</div>
            <h3 style="color: var(--shopify-teal); margin-bottom: 8px; font-size: 16px;">Phân tích</h3>
            <p style="color: var(--shopify-text-subdued); font-size: 14px;">Click nút <strong>"Phân tích dữ liệu"</strong>. Hệ thống sẽ tự động so sánh và tìm các vấn đề</p>
          </div>
          
          <div style="padding: 20px; background: white; border-radius: 12px; border-left: 4px solid var(--shopify-yellow);">
            <div style="font-size: 32px; margin-bottom: 12px;">3️⃣</div>
            <h3 style="color: var(--shopify-teal); margin-bottom: 8px; font-size: 16px;">Xem kết quả</h3>
            <p style="color: var(--shopify-text-subdued); font-size: 14px;">Xem các tab: <strong>Duplicates, Products thiếu, Variants không khớp, Quality Checklist</strong>...-</p>
          </div>
          
          <div style="padding: 20px; background: white; border-radius: 12px; border-left: 4px solid var(--shopify-red);">
            <div style="font-size: 32px; margin-bottom: 12px;">4️⃣</div>
            <h3 style="color: var(--shopify-teal); margin-bottom: 8px; font-size: 16px;">Tải báo cáo</h3>
            <p style="color: var(--shopify-text-subdued); font-size: 14px;">Download báo cáo chi tiết dạng <strong>Markdown, CSV hoặc JSON</strong> để chia sẻ với team</p>
          </div>
        </div>
        
        <div style="margin-top: 20px; padding: 16px; background: #E3F2FF; border-radius: 8px;">
          <strong style="color: var(--shopify-blue);">💡 Tips:</strong>
          <ul style="margin: 8px 0 0 20px; color: var(--shopify-text-subdued);">
            <li><strong>Duplicates (🔴):</strong> CRITICAL - Phải xóa ngay các products/SKUs trùng lặp</li>
            <li><strong>Quality Checklist (✅):</strong> Kiểm tra tổng quan - cần đạt ít nhất 70% để deploy</li>
            <li><strong>Empty Data:</strong> Điền đầy đủ thông tin Handle, Title, Vendor, Price...</li>
          </ul>
        </div>
      </div>

      <!-- Upload Section -->
      <div class="card">
        <div class="card-header">
          <h2>📁 Tải lên dữ liệu</h2>
        </div>
        
        <div class="upload-grid">
          <div class="file-upload-box" id="originalBox">
            <div class="upload-icon">📊</div>
            <h3>File dữ liệu gốc</h3>
            <p>OriginalProductData.xlsx</p>
            <label for="originalFile" class="btn btn-primary">Chọn file</label>
            <input type="file" id="originalFile" accept=".xlsx,.xls,.csv">
            <div class="file-name" id="originalFileName">Chưa chọn file</div>
          </div>
          
          <div class="file-upload-box" id="newBox">
            <div class="upload-icon">📈</div>
            <h3>File dữ liệu mới</h3>
            <p>NewProductData.xlsx</p>
            <label for="newFile" class="btn btn-primary">Chọn file</label>
            <input type="file" id="newFile" accept=".xlsx,.xls,.csv">
            <div class="file-name" id="newFileName">Chưa chọn file</div>
          </div>
        </div>
        
        <div class="analyze-section">
          <button class="btn analyze-btn" id="analyzeBtn" disabled>
            🔍 Phân tích dữ liệu
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading" id="loading">
        <div class="spinner"></div>
        <p>Đang phân tích dữ liệu...</p>
      </div>

      <!-- Results -->
      <div class="results" id="results">
        <!-- Statistics -->
        <div class="card">
          <div class="card-header">
            <h2>📊 Tổng quan</h2>
          </div>
          <div class="stat-grid" id="statGrid"></div>
        </div>

        <!-- Tabs -->
        <div class="card">
          <div class="tab-container">
            <div class="tab-buttons">
              <button class="tab-btn active" data-tab="comparison">So sánh tổng quan</button>
              <button class="tab-btn" data-tab="duplicates">🔴 Duplicates</button>
              <button class="tab-btn" data-tab="missing">Products thiếu</button>
              <button class="tab-btn" data-tab="variants">Variants không khớp</button>
              <button class="tab-btn" data-tab="empty">Dữ liệu trống</button>
              <button class="tab-btn" data-tab="new">Products mới</button>
              <button class="tab-btn" data-tab="columns">Cột dữ liệu</button>
              <button class="tab-btn" data-tab="checklist">✅ Quality Checklist</button>
            </div>
          </div>

          <!-- Tab: Comparison -->
          <div class="tab-content active" id="tab-comparison">
            <table class="data-table" id="comparisonTable"></table>
          </div>

          <!-- Tab: Duplicates -->
          <div class="tab-content" id="tab-duplicates">
            <div id="duplicatesContent"></div>
          </div>

          <!-- Tab: Missing Products -->
          <div class="tab-content" id="tab-missing">
            <div id="missingProductsContent"></div>
          </div>

          <!-- Tab: Variant Mismatches -->
          <div class="tab-content" id="tab-variants">
            <div id="variantMismatchesContent"></div>
          </div>

          <!-- Tab: Empty Data -->
          <div class="tab-content" id="tab-empty">
            <div id="emptyDataContent"></div>
          </div>

          <!-- Tab: New Products -->
          <div class="tab-content" id="tab-new">
            <div id="newProductsContent"></div>
          </div>

          <!-- Tab: Columns -->
          <div class="tab-content" id="tab-columns">
            <div id="columnsContent"></div>
          </div>

          <!-- Tab: Quality Checklist -->
          <div class="tab-content" id="tab-checklist">
            <div id="checklistContent"></div>
          </div>
        </div>

        <!-- Issues Summary -->
        <div class="card">
          <div class="card-header">
            <h2>⚠️ Vấn đề phát hiện</h2>
          </div>
          <div class="issue-section" id="issueSection"></div>
          
          <div class="export-buttons">
            <button class="btn btn-success" id="exportPDF">📄 Tải báo cáo PDF</button>
            <button class="btn btn-success" id="exportMarkdown">💾 Tải báo cáo Markdown</button>
            <button class="btn btn-success" id="exportCSV">📊 Tải báo cáo CSV</button>
            <button class="btn btn-success" id="exportJSON">📋 Tải báo cáo JSON</button>
          </div>
        </div>
      </div>
    </div>
  `;
}
