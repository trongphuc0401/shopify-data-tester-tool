# 🛍️ Shopify Product Data Tester

Công cụ chuyên nghiệp để kiểm tra và so sánh dữ liệu sản phẩm Shopify. Hỗ trợ phân tích chi tiết products, variants và xuất báo cáo đa dạng.

![Shopify Data Tester](https://img.shields.io/badge/Shopify-95BF47?style=for-the-badge&logo=shopify&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## ✨ Tính năng

- ✅ **So sánh dữ liệu**: So sánh OriginalProductData với NewProductData
- 📊 **Phân tích chi tiết**: Phát hiện products thiếu, variants không khớp
- 📋 **Danh sách cụ thể**: Xem từng product có vấn đề với Handle, Title, Vendor
- 🎨 **UI đẹp mắt**: Thiết kế theo Shopify brand colors
- 📤 **Xuất báo cáo**: Hỗ trợ 3 định dạng (Markdown, CSV, JSON)
- 📱 **Responsive**: Hoạt động tốt trên mọi thiết bị

## 🚀 Cài đặt

### Prerequisites

- Node.js >= 18
- npm hoặc yarn

### Clone và cài đặt

\`\`\`bash
# Clone repository (hoặc mở thư mục project)
cd shopify-data-tester

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
\`\`\`

Server sẽ chạy tại `http://localhost:5173`

## 📦 Build Production

\`\`\`bash
# Build cho production
npm run build

# Preview build
npm run preview
\`\`\`

Files build sẽ được tạo trong thư mục `dist/`

## 🌐 Deploy

### Deploy lên Vercel

1. Tạo tài khoản tại [vercel.com](https://vercel.com)
2. Cài đặt Vercel CLI:
   \`\`\`bash
   npm i -g vercel
   \`\`\`
3. Deploy:
   \`\`\`bash
   vercel
   \`\`\`

Hoặc đơn giản hơn:
1. Push code lên GitHub
2. Import project trên Vercel dashboard
3. Vercel tự động detect Vite và deploy

### Deploy lên Netlify

1. Build project:
   \`\`\`bash
   npm run build
   \`\`\`
2. Kéo thả thư mục `dist/` vào [netlify.com/drop](https://app.netlify.com/drop)

Hoặc sử dụng Netlify CLI:
\`\`\`bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
\`\`\`

### Deploy lên GitHub Pages

1. Cập nhật `vite.config.js`:
   \`\`\`javascript
   export default {
     base: '/shopify-data-tester/'  // Tên repository của bạn
   }
   \`\`\`

2. Build và deploy:
   \`\`\`bash
   npm run build
   
   # Deploy dist/ lên gh-pages branch
   npx gh-pages -d dist
   \`\`\`

3. Bật GitHub Pages trong Settings > Pages

## 📖 Sử dụng

1. **Upload 2 files Excel**:
   - `OriginalProductData.xlsx` - Dữ liệu gốc trước khi import
   - `NewProductData.xlsx` - Dữ liệu sau khi import vào Shopify

2. **Click "Phân tích dữ liệu"**

3. **Xem kết quả** trong các tab:
   - So sánh tổng quan
   - 🔴 Duplicates (CRITICAL - phải fix ngay!)
   - Products thiếu
   - Variants không khớp
   - Dữ liệu trống
   - Products mới
   - Cột dữ liệu
   - ✅ Quality Checklist

4. **🏷️ Metafield Analysis** (Tab riêng):
   - Xem statistics về products theo status
   - Kiểm tra metafield columns bị thiếu
   - Click vào từng product để xem chi tiết:
     - Variant nào thiếu metafield nào
     - So sánh giá trị Original vs New
     - Xem metafield column bị thiếu hoàn toàn

5. **📄 Download PDF Report**:
   - Click nút "📄 Tải báo cáo PDF"
   - Nhận file PDF professional với tất cả thông tin
   - Chia sẻ với team hoặc lưu trữ

6. **Export báo cáo** (Markdown/CSV/JSON/PDF)
 định dạng mong muốn

## 🎯 Các trường hợp sử dụng

- ✅ Kiểm tra sau khi import products từ Original sang store mới
- ✅ Validate dữ liệu trước khi upload lên Shopify
- ✅ So sánh giữa hai phiên bản dữ liệu
- ✅ Quality assurance cho team tester
- ✅ Tracking changes trong quá trình migration

## 🛠️ Tech Stack

- **Vite** - Build tool siêu nhanh
- **Vanilla JavaScript** - Module-based architecture
- **SheetJS (xlsx)** - Đọc Excel files
- **CSS Variables** - Shopify brand colors
- **Inter Font** - Typography chuyên nghiệp

## 📁 Cấu trúc Project

\`\`\`
shopify-data-tester/
├── public/              # Static assets
├── src/
│   ├── main.js         # Entry point
│   ├── app.js          # HTML template
│   ├── style.css       # Shopify-themed styles
│   ├── analyzer.js     # Data analysis logic
│   ├── renderer.js     # UI rendering
│   ├── fileHandler.js  # Excel file handling
│   └── export.js       # Export reports
├── index.html
├── package.json
├── vite.config.js
└── README.md
\`\`\`

## 🎨 Customization

### Thay đổi màu sắc

Chỉnh sửa CSS variables trong `src/style.css`:

\`\`\`css
:root {
  --shopify-green: #95BF47;
  --shopify-teal: #008060;
  /* ... */
}
\`\`\`

### Thêm logic phân tích

Chỉnh sửa `src/analyzer.js` để thêm các kiểm tra mới.

## 🐛 Báo lỗi

Nếu gặp vấn đề, vui lòng tạo issue với thông tin:
- Mô tả lỗi
- Steps to reproduce
- Screenshots (nếu có)
- Browser và OS

## 📝 License

MIT License - Free to use for any purpose

## 👨‍💻 Author

Created with ❤️ for Shopify testers and developers

---

**Made with Vite + Shopify Brand Colors** 🛍️✨
