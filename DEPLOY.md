# 🚀 HƯỚNG DẪN DEPLOY NHANH

## 🌐 Option 1: Deploy lên Vercel (KHUYÊN DÙNG - Dễ nhất)

### Cách 1: Từ GitHub
1. Push code lên GitHub repository
2. Vào [vercel.com](https://vercel.com) và đăng nhập
3. Click "New Project"
4. Import repository từ GitHub
5. Vercel tự động detect Vite và deploy
6. ✅ Xong! Bạn sẽ có URL như: `https://shopify-data-tester.vercel.app`

### Cách 2: Từ CLI
\`\`\`bash
# Cài Vercel CLI
npm i -g vercel

# Deploy (chạy trong thư mục shopify-data-tester)
vercel

# Follow prompts và nhận URL ngay lập tức
\`\`\`

**Vercel Features:**
- ✅ Tự động deploy khi push code
- ✅ Free SSL certificate
- ✅ CDN toàn cầu
- ✅ Preview deployments
- ✅ Hoàn toàn miễn phí

---

## 🎯 Option 2: Deploy lên Netlify

### Cách 1: Drag & Drop (Siêu nhanh)
1. Build project:
   \`\`\`bash
   npm run build
   \`\`\`
2. Vào [app.netlify.com/drop](https://app.netlify.com/drop)
3. Kéo thả thư mục `dist/` vào
4. ✅ Xong! Nhận URL ngay

### Cách 2: Từ GitHub
1. Push code lên GitHub
2. Vào [netlify.com](https://netlify.com) và đăng nhập
3. "Add new site" > "Import from Git"
4. Chọn repository
5. Netlify tự động config:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. ✅ Deploy!

### Cách 3: Netlify CLI
\`\`\`bash
# Cài Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
\`\`\`

---

## 📘 Option 3: Deploy lên GitHub Pages

1. **Cập nhật `vite.config.js`:**
   \`\`\`javascript
   import { defineConfig } from 'vite'

   export default defineConfig({
     base: '/shopify-data-tester/'  // Thay bằng tên repo của bạn
   })
   \`\`\`

2. **Install gh-pages:**
   \`\`\`bash
   npm install -D gh-pages
   \`\`\`

3. **Thêm vào `package.json`:**
   \`\`\`json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   \`\`\`

4. **Deploy:**
   \`\`\`bash
   npm run deploy
   \`\`\`

5. **Enable GitHub Pages:**
   - Vào Settings > Pages
   - Source: Deploy from branch
   - Branch: `gh-pages` / root
   - Save

6. ✅ URL: `https://<username>.github.io/shopify-data-tester/`

---

## ⚡ Option 4: Deploy lên Cloudflare Pages

1. Push code lên GitHub
2. Vào [pages.cloudflare.com](https://pages.cloudflare.com)
3. "Create a project" > Connect GitHub
4. Chọn repository
5. Build settings:
   - Framework: Vite
   - Build command: `npm run build`
   - Build output: `dist`
6. ✅ Deploy!

**Cloudflare Features:**
- ✅ Miễn phí unlimited bandwidth
- ✅ CDN cực nhanh
- ✅ Auto SSL

---

## 🏃‍♂️ DEPLOY NHANH NHẤT (1 phút)

\`\`\`bash
# 1. Cài Vercel CLI
npm i -g vercel

# 2. Chạy lệnh này trong thư mục shopify-data-tester
vercel

# 3. Làm theo prompts:
# - Set up and deploy? Y
# - Which scope? (chọn account của bạn)
# - Link to existing project? N
# - Project name? (enter để dùng tên mặc định)
# - Directory? (enter để dùng ./)
# - Override settings? N

# 4. Nhận URL ngay lập tức!
# Production: https://shopify-data-tester-xxx.vercel.app
\`\`\`

---

## 📊 So sánh các nền tảng

| Platform | Tốc độ Deploy | Dễ sử dụng | Free Plan | Auto Deploy | CDN |
|----------|---------------|------------|-----------|-------------|-----|
| **Vercel** | ⚡⚡⚡ | ⭐⭐⭐ | Unlimited | ✅ | ✅ |
| **Netlify** | ⚡⚡⚡ | ⭐⭐⭐ | 100GB/month | ✅ | ✅ |
| **GitHub Pages** | ⚡⚡ | ⭐⭐ | Unlimited | ✅ | ✅ |
| **Cloudflare** | ⚡⚡⚡ | ⭐⭐⭐ | Unlimited | ✅ | ✅ |

**Khuyến nghị:** Dùng **Vercel** hoặc **Netlify** cho trải nghiệm tốt nhất!

---

## 🔧 Troubleshooting

### Lỗi: "Module not found"
\`\`\`bash
npm install
npm run build
\`\`\`

### Lỗi: "Cannot find module vite"
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

###404 khi deploy
- Kiểm tra `base` trong `vite.config.js`
- Đảm bảo publish directory là `dist`

---

## ✅ Checklist sau khi deploy

- [ ] Test upload file Excel
- [ ] Test analyze data
- [ ] Test xuất báo cáo (Markdown, CSV, JSON) 
- [ ] Test trên mobile
- [ ] Chia sẻ URL với team

---

**💡 Tip:** Sau khi deploy, bạn có thể custom domain miễn phí trên tất cả các platform!
