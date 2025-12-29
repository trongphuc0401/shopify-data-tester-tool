# Shopify Data Tester - Metafield Analysis & PDF Export

## 📋 Tóm tắt Update

Đã thêm 2 tính năng chính:
1. **🏷️ Metafield Analysis** - Phân tích chi tiết metafield
2. **📄 PDF Export** - Xuất báo cáo PDF chuyên nghiệp

---

## 🏷️ METAFIELD ANALYSIS

### Tính năng

#### 1. Metafield Columns Comparison
- **Tự động phát hiện** tất cả metafield columns trong cả 2 files
- **So sánh** metafield columns giữa Original và New
- **Hiển thị**:
  - ⚠️ Metafield columns BỊ THIẾU trong NewData
  - ➕ Metafield columns MỚI thêm vào
  - ✅ Metafield columns khớp

#### 2. Product Categorization theo Status
Tự động phân loại products thành 4 categories:

- **✅ ACTIVE** - Products đang active trong NewData
  - Hiển thị số lượng products active
  - Đánh dấu products active có metafield issues
  
- **📝 DRAFT** - Products ở chế độ draft
  - Hiển thị số lượng products draft  
  - Đánh dấu products draft có metafield issues
  
- **❌ THIẾU** - Products có trong Original nhưng KHÔNG có trong NewData
  - Liệt kê tất cả products bị thiếu
  - Tất cả metafields của products này đều bị thiếu
  
- **➕ DƯ** - Products có trong NewData nhưng KHÔNG có trong Original
  - Liệt kê products mới
  - Không có metafield issues (vì không có gì để compare)

#### 3. Variant-Level Metafield Comparison

**So sánh CHI TIẾT từng variant:**

Với mỗi product, hệ thống sẽ:
1. Lấy tất cả variants từ Original
2. Lấy tất cả variants từ New
3. So sánh TỪNG VARIANT theo index
4. Kiểm tra từng metafield column:
   - Nếu Original có value nhưng New không có → **MISSING**
   - Nếu variant bị xóa hoàn toàn → **VARIANT_MISSING**

**Kết quả hiển thị:**
- Số lượng metafields bị thiếu
- Button "🔍 Xem" để xem chi tiết
- Click button → Mở expandable row

#### 4. Chi Tiết Metafield Issues

Khi click vào button "🔍 Xem", sẽ hiển thị:

**Loại 1: Column Missing**
```
🚫 CỘT BỊ THIẾU
Cột metafield này HOÀN TOÀN BỊ THIẾU trong NewProductData.
Tất cả X variants đều bị ảnh hưởng.
```

**Loại 2: Data Missing (Chi tiết từng variant)**
```
📊 So sánh từng variant (X variants bị thiếu data):

| Variant # | Original Value | New Value | Status |
|-----------|---------------|-----------|--------|
| #1        | value123      | (trống)   | THIẾU  |
| #2        | value456      | ❌ VARIANT BỊ XÓA | THIẾU |
```

**Màu sắc phân biệt:**
- 🟢 Original Value: Nền xanh lá
- 🟡 New Value (trống): Nền vàng
- 🔴 Variant bị xóa: Nền đỏ

### UI/UX

#### Tab System
4 tabs để xem từng category:
- **❌ THIẾU (X)** - Tab màu đỏ, hiển thị đầu tiên
- **✅ Active (X)** - Tab màu xanh
- **📝 Draft (X)** - Tab màu cam
- **➕ DƯ (X)** - Tab màu xanh dương

#### Table View
Mỗi tab hiển thị table với columns:
- **STT** - Số thứ tự
- **Handle** - Product handle (code format)
- **Title** - Tên product
- **Vendor** - Nhà cung cấp
- **Status** - Badge với màu tương ứng
- **Variants** - Số lượng variants
- **Metafield Issues** - Số metafields bị thiếu
- **Chi tiết** - Button "🔍 Xem"

#### Expandable Details
- Click "🔍 Xem" → Mở row chi tiết
- Button đổi thành "🔼 Đóng"
- Row chi tiết hiển thị:
  - Header với tên product
  - List các metafield issues
  - Table so sánh variant-by-variant

### Statistics Summary
Hiển thị ở đầu section:
- **Products THIẾU**: X products
- **Products Active**: X (Y có issues)
- **Products Draft**: X (Y có issues)  
- **Products DƯ**: X products
- **Metafield Issues**: X products bị ảnh hưởng

---

## 📄 PDF EXPORT

### Tính năng

#### 1. Comprehensive Report
File PDF bao gồm tất cả sections:

**Section 1: TỔNG QUAN**
- Table so sánh Original vs New
- Metrics: Total Rows, Products, Columns
- Difference calculation

**Section 2: PHÂN TÍCH METAFIELD**
- Summary statistics
- Products theo category (Active/Draft/Thiếu/Dư)
- Số lượng metafield issues

**Section 3: METAFIELD COLUMNS BỊ THIẾU**
- List tất cả metafield columns bị thiếu
- Table với 2 columns: # và Metafield Column Name
- Nếu không có: "Không có metafield columns bị thiếu"

**Section 4: PRODUCTS BỊ THIẾU**
- Table: #, Handle, Title, Vendor, Variants
- Font size nhỏ để fit nhiều data
- Truncate text dài để fit page

**Section 5: PRODUCTS ACTIVE CÓ METAFIELD ISSUES**
- Chỉ hiển thị products active có issues
- Table: #, Handle, Title, Status, Metafields Thiếu
- List metafields với format: `metafield_name (X variants)`

**Section 6: PRODUCTS DRAFT CÓ METAFIELD ISSUES**
- Tương tự section 5 nhưng cho draft products
- Màu header khác (gray)

**Section 7: PRODUCTS DƯ**
- Products không có trong Original
- Table: #, Handle, Title, Variants

**Section 8: PRODUCTS CÓ VARIANTS KHÔNG KHỚP**
- Table: #, Handle, Title, Original, New, Diff
- Màu orange cho warning

#### 2. Professional Layout

**Header:**
- Title màu Shopify green (0, 128, 96)
- Font size 20pt
- Centered
- Timestamp bên dưới

**Tables:**
- Auto-table với styling đẹp
- Theme: grid / striped tùy section
- Header có màu sắc phân biệt:
  - Green: Overview
  - Blue: Metafield analysis
  - Red: Missing/Issues
  - Orange: Warnings

**Pagination:**
- Tự động new page khi hết space
- Footer: "Trang X / Y" ở giữa bottom
- Margin: 15mm

**Font:**
- Helvetica
- Size phù hợp: 14pt (headers), 10pt (content), 8pt (tables)

#### 3. User Experience

**Loading State:**
- Button text: "⏳ Đang tạo PDF..."
- Disable button khi đang generate
- Prevent multiple clicks

**Success State:**
- Button: "✅ Đã tải xuống!"
- Hiển thị 2 giây
- Auto reset về text gốc

**Error Handling:**
- Try-catch cho toàn bộ process
- Alert message nếu có lỗi
- Console.error để debug
- Reset button state

**File Naming:**
```
Shopify_Analysis_YYYY-MM-DD.pdf
```
Example: `Shopify_Analysis_2025-12-29.pdf`

### Technical Implementation

**Libraries:**
- `jspdf` - PDF generation
- `jspdf-autotable` - Auto table creation

**Helper Functions:**
- `checkNewPage()` - Auto pagination
- `getMetafieldIssuesList()` - Format metafield issues
- String truncation để fit columns

**Data Processing:**
- Loop through all analysis results
- Format data for tables
- Handle missing/null values
- Truncate long strings (30-50 chars)

---

## 🔧 FILES MODIFIED/CREATED

### Created Files
1. **`src/rendererMetafields.js`** (NEW)
   - Metafield analysis rendering
   - Tab system
   - Product detail expansion
   - Variant-level comparison display

2. **`src/exportPDF.js`** (NEW)
   - PDF generation logic
   - All 8 sections
   - Professional styling
   - Auto pagination

3. **`METAFIELD_FEATURES.md`** (THIS FILE)
   - Documentation
   - Feature explanation

### Modified Files
1. **`src/analyzer.js`**
   - Added `metafieldAnalysis` to result
   - New method: `analyzeMetafields()`
   - Helper: `getMetafieldColumns()`
   - Helper: `getProductStatus()`
   - Helper: `compareProductMetafields()` - ENHANCED for variant-level
   - Updated `generateIssues()` for metafield issues

2. **`src/renderer.js`**
   - Import `displayMetafieldAnalysis` and `initializeMetafieldTabs`
   - Call metafield display in `displayResults()`
   - Initialize tabs

3. **`src/app.js`**
   - Added PDF export button in export-buttons div

4. **`src/main.js`**
   - Import `exportToPDF`
   - Event listener for PDF button
   - Loading states và error handling

5. **`README.md`**
   - Updated features section
   - Added metafield analysis docs
   - Added PDF export docs
   - Updated usage instructions

6. **`package.json`** (via npm install)
   - Added `jspdf`
   - Added `jspdf-autotable`

---

## 📊 DATA FLOW

### Metafield Analysis Flow

```
1. User uploads Original + New files
2. Click "Phân tích dữ liệu"
3. analyzer.js:
   - Build product maps (Original + New)
   - Call analyzeMetafields()
   - Get all metafield columns
   - Compare columns
   - Categorize products by status
   - For each product:
     - If missing → Add to missing category
     - If exists:
       - Get status from New data
       - Compare metafields variant-by-variant
       - Add to active/draft category
   - Calculate statistics
4. renderer.js:
   - Display metafield statistics
   - Display metafield columns comparison
   - Display product categories with tabs
   - Render products in tables
   - Add expand buttons for details
5. User interactions:
   - Switch tabs
   - Click "🔍 Xem" to expand
   - View variant-level comparison
```

### PDF Export Flow

```
1. User clicks "📄 Tải báo cáo PDF"
2. main.js:
   - Check if analysisResult exists
   - Show loading state
   - Call exportToPDF(analysisResult)
3. exportPDF.js:
   - Create new jsPDF instance
   - Add title + timestamp
   - Section 1: Overview table
   - Section 2: Metafield summary
   - Section 3: Missing metafield columns
   - Section 4-8: Products tables
   - Add page numbers
   - Save PDF file
4. main.js:
   - Show success message
   - Reset button after 2s
   - Or show error if failed
```

---

## 🎯 KEY BENEFITS

### For Users

1. **Metafield Visibility**
   - Không bao giờ miss metafield data nữa
   - Xem chính xác variant nào thiếu gì
   - So sánh trực quan Original vs New

2. **Product Status Tracking**
   - Biết products nào active, draft  
   - Phát hiện products bị xóa
   - Identify products thêm mới

3. **Actionable Insights**
   - Click để xem chi tiết
   - Variant-level granularity
   - Clear indication of issues

4. **Professional Reports**
   - Export PDF để share với team
   - Archive phân tích
   - Professional presentation

### For Development

1. **Modular Architecture**
   - Separate file cho metafield rendering
   - Separate file cho PDF export
   - Easy to maintain and extend

2. **Reusable Components**
   - Tab system
   - Table rendering
   - Expand/collapse functionality

3. **Error Handling**
   - Try-catch blocks
   - User-friendly error messages
   - Graceful degradation

4. **Performance**
   - Efficient data processing
   - Lazy rendering (expandable rows)
   - Optimized PDF generation

---

## 🚀 NEXT STEPS

### Possible Enhancements

1. **Metafield Features**
   - [ ] Filter products by metafield issue type
   - [ ] Search/filter products
   - [ ] Export only metafield analysis to CSV
   - [ ] Metafield diff highlighting (show exact changes)

2. **PDF Features**
   - [ ] Customize PDF sections to include/exclude
   - [ ] Add charts/graphs
   - [ ] Multi-language support
   - [ ] Email PDF directly

3. **Performance**
   - [ ] Virtualize long product lists
   - [ ] Progressive loading
   - [ ] Web worker for PDF generation

4. **UI/UX**
   - [ ] Dark mode
   - [ ] Responsive mobile view
   - [ ] Keyboard shortcuts
   - [ ] Print view

---

## ✅ TESTING CHECKLIST

- [ ] Upload Original + New files with metafields
- [ ] Verify metafield columns detection
- [ ] Check product categorization (Active/Draft/Missing/Extra)
- [ ] Test variant-level comparison
- [ ] Expand/collapse product details
- [ ] Switch between tabs
- [ ] Export PDF
- [ ] Verify PDF content
- [ ] Test error cases (no data, missing metafields)
- [ ] Cross-browser testing

---

## 📝 NOTES

- Metafield detection: Any column containing "metafield" (case-insensitive)
- Status detection: From "status" column in data
- Variant matching: By index (Original[0] vs New[0])
- PDF file size: ~ 50-200KB depending on data volume
- Browser support: Modern browsers with jsPDF support

---

**Version**: 2.0.0
**Date**: 2025-12-29
**Author**: Shopify Data Tester Team
