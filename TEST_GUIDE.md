# Quick Test Guide - Metafield Analysis

## ✅ Đã hoàn thành

### 1. Tính năng Metafield Analysis
- ✅ Phân tích metafield columns (thiếu/thêm)
- ✅ Phân loại products theo status (Active/Draft/Thiếu/Dư)
- ✅ So sánh metafield từng variant
- ✅ Click để xem chi tiết variant-level comparison
- ✅ UI với tabs và expandable rows

### 2. Tính năng PDF Export
- ✅ Export toàn bộ analysis ra PDF
- ✅ 8 sections chi tiết
- ✅ Professional layout với tables
- ⚠️ **FIXING**: Lỗi import jsPDF - đã sửa

## 🔧 Cách test

### Test Metafield Analysis

1. **Upload files**:
   - Original: File có metafield columns
   - New: File có một số metafield columns bị thiếu

2. **Click "Phân tích dữ liệu"**

3. **Scroll xuống section "🏷️ Phân Tích Metafield"**

4. **Kiểm tra**:
   - Statistics cards (Active/Draft/Thiếu/Dư)
   - Metafield columns comparison (Original vs New)
   - List metafield columns bị thiếu (màu đỏ)
   - List metafield columns mới (màu xanh)

5. **Click vào tabs**:
   - Tab "❌ THIẾU" - Xem products không có trong New
   - Tab "✅ Active" - Xem products active
   - Tab "📝 Draft" - Xem products draft
   - Tab "➕ DƯ" - Xem products mới

6. **Click button "🔍 Xem"** trên product có metafield issues:
   - Xem chi tiết từng metafield bị thiếu
   - Xem table so sánh variant-by-variant
   - Original Value vs New Value
   - Status: THIẾU

### Test PDF Export

1. **Sau khi phân tích xong**, scroll xuống phần cuối

2. **Click nút "📄 Tải báo cáo PDF"**

3. **Đợi**:
   - Button hiển thị "⏳ Đang tạo PDF..."
   - Sau vài giây: "✅ Đã tải xuống!"
   - PDF file sẽ được download

4. **Mở PDF** và kiểm tra:
   - Trang 1: Tổng quan + Metafield summary
   - Trang 2+: Missing metafield columns, Products thiếu
   - Products active/draft có metafield issues
   - Products dư, Variant mismatches
   - Footer: Page numbers

## ⚠️ Lỗi đã fix

### Issue 1: PDF Export Error
**Lỗi**: "Có lỗi khi xuất PDF. Vui lòng thử lại!"

**Nguyên nhân**: Import jsPDF không đúng cách

**Fix**: 
```javascript
// Before
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// After  
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
```

**Status**: ✅ ĐÃ SỬA

## 🐛 Nếu vẫn có lỗi

### Check Console Log

1. Mở browser console (F12)
2. Click nút "📄 Tải báo cáo PDF"
3. Xem lỗi trong console
4. Copy lỗi và báo lại

### Common Issues

**Lỗi 1**: "jsPDF is not a constructor"
- Fix: Đảm bảo đã restart dev server

**Lỗi 2**: "autoTable is not defined"
- Fix: Import đúng: `import autoTable from 'jspdf-autotable'`

**Lỗi 3**: Tiếng Việt bị lỗi font
- Note: jsPDF support tiếng Việt limited, đã dùng Helvetica

**Lỗi 4**: File PDF quá lớn
- Giải pháp: Truncate text dài, limit số rows

## ✨ Features Summary

### Metafield Analysis
- Tự động phát hiện ALL metafield columns
- So sánh Original vs New
- Categorize products: Active/Draft/Thiếu/Dư
- Variant-level metafield comparison
- Click để expand chi tiết
- Color-coded table (Green/Yellow/Red)

### PDF Export
- 8 sections comprehensive
- Professional tables
- Auto pagination
- Page numbers
- Shopify-themed colors
- File name: `Shopify_Analysis_YYYY-MM-DD.pdf`

## 📝 Test Data Example

### Original File (should have):
- Column: `Metafield: custom.designer [single_line_text_field]`
- Column: `Metafield: custom.collection [single_line_text_field]`
- Column: `Metafield: custom.material [single_line_text_field]`
- Some products with metafield values

### New File (some missing):
- ✅ Column: `Metafield: custom.designer`
- ❌ Missing: `Metafield: custom.collection`
- ✅ Column: `Metafield: custom.material`
- Some products missing metafield values

### Expected Result:
- "THIẾU 1 metafield columns"
- Red alert: `Metafield: custom.collection`
- Products with missing collection metafield shown in table
- Click "🔍 Xem" → See which variants missing what

---

**Last Updated**: 2025-12-29 15:58
**Status**: Ready for testing (PDF import fixed)
