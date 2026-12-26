# 🤖 **AI Study Hub – Nền tảng học tập Trí tuệ Nhân tạo & Lập trình tương tác (VI / EN)**

## 📌 **Giới thiệu tổng quan**

**AI Study Hub** là nền tảng quản lý học tập (LMS) và thực hành lập trình **song ngữ Việt – Anh** trực tuyến dành cho học sinh, sinh viên và người mới bắt đầu, kết hợp **21 khóa học chuẩn hóa**, **Python Playground (Pyodide)** chạy ngay trên trình duyệt, **Trợ lý AI Study Tutor** trích dẫn giáo trình (`gemini-3.5-flash-lite`), **chứng chỉ xác thực công khai** và thanh toán **VietQR** tự động.

> 🎯 "Làm chủ công nghệ AI & lập trình từ sớm – Học qua thực hành, sáng tạo qua dự án!"

## [LINK-WEBSITE](https://ai-hub.ap.vn/)

## 🎬 **Demo Video: AI Study Hub — Bilingual AI & Python Learning Platform (Full Live Demo)**

[![AI Study Hub — Bilingual AI & Python Learning Platform (Full Live Demo)](public/images/demo-thumbnail.png)](https://res.cloudinary.com/ur5ljv15/video/upload/v1798251257/ai-study-hub/ai_study_hub_demo_final.mp4)

▶ **[Watch full narrated demo video (`02:21` · HD 1920×960)](https://res.cloudinary.com/ur5ljv15/video/upload/v1798251257/ai-study-hub/ai_study_hub_demo_final.mp4)**

---

## 🎯 **Mục tiêu chính**

- Xây dựng lộ trình học Trí tuệ Nhân tạo (AI), Python, Machine Learning và LLM Engineering bài bản từ cơ bản đến nâng cao.
- Hỗ trợ chuyển đổi mượt mà **Tiếng Việt / English** trên toàn bộ giao diện và bên trong từng bài học song ngữ.
- Rèn luyện tư duy logic và kỹ năng lập trình qua **Python Playground (Pyodide)**, quiz tự chấm điểm và bài tập thực hành ngay trên trình duyệt.
- Cung cấp hệ thống quản lý khóa học, phân tích dữ liệu giảng viên (CSV), xác thực bảo mật hiện đại và thanh toán tự động hoàn chỉnh.

---

## 🧩 **Tính năng chính**

### ✅ 1. **Hệ thống xác thực đa phương thức & Bảo mật**

- Đăng nhập bằng **Email / Mật khẩu**, **Google OAuth 2.0**, **Email OTP (6 số)**, **Magic Link** không mật khẩu và nút **Dùng thử nhanh (Học viên Demo)**.
- Sẵn sàng tích hợp **GitHub OAuth** và **Cloudflare Turnstile** chống bot (tự động kích hoạt khi điền biến môi trường).
- **Bảo mật sản xuất**: JWT kèm **HttpOnly refresh token xoay vòng**, thu hồi phiên trên server khi đăng xuất, phân quyền **RBAC (`RolesGuard`)**, kiểm tra quyền sở hữu dữ liệu, `helmet`, `sanitize-html`, rate limiter chống brute-force và `0` lỗ hổng `npm audit`.

---

### 📚 2. **21 khóa học chuẩn hóa song ngữ Việt – Anh**

- **Danh mục phong phú**: **`21`** khóa học xuất bản (**`18`** khóa song ngữ `VI + EN`, **`3`** khóa 100% tiếng Anh chuyên sâu, **`4`** khóa miễn phí) với bộ ảnh bìa SVG chuẩn hóa **`1200×675`**.
- **Giao diện VI / EN toàn trang**: Chuyển đổi tức thì trên thanh menu (`/` → `/course`, `/about`, `/faq`, `/contact`, `/instructors`, `/privacy-policy`, `/terms-of-use`, `/login`, `/dashboard`).
- **Bộ lọc & SEO động**: Lọc theo ngôn ngữ, chủ đề, độ khó (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`), mức giá; tích hợp `sitemap.xml` động, `robots.txt`, SSR metadata và **JSON-LD `Course` schema** cho Google Search.
- **Chi tiết khóa học responsive**: Thẻ khóa học sticky tỷ lệ chuẩn `16:9`, mục lục chương/bài học, FAQ và đánh giá từ học viên.

---

### 💻 3. **Học tập tương tác, Python Playground & AI Study Tutor**

- **Bài giảng song ngữ**: Chuyển đổi chế độ **Song ngữ (VI + EN)** / **Tiếng Việt** / **English** ngay trong từng bài học, hiển thị công thức toán học **KaTeX**.
- **Python Playground (Pyodide)**: Chạy và thử nghiệm code Python trực tiếp trên trình duyệt không cần cài đặt.
- **AI Study Tutor trích dẫn bài giảng**: Nút **`AI Tutor`** nổi ngay trên màn hình bài học, trả lời câu hỏi dựa trên chính giáo trình khóa học bằng **`gemini-3.5-flash-lite` RAG** kèm thẻ trích dẫn bài học.
- **Quiz, Thực hành & Chứng chỉ**: Tự chấm điểm trắc nghiệm kèm giải thích, trình soạn thảo Rich HTML/Markdown gọn nhẹ (thay thế CKEditor), thanh tiến độ từng bài học và **chứng chỉ điện tử xác thực công khai** tại `/verify/[code]`.

---

### 💳 4. **Giỏ hàng, Thanh toán VietQR & Email giao dịch (Resend)**

- **Giỏ hàng & Checkout**: Tạo đơn hàng và sinh mã **VietQR** động kèm nội dung chuyển khoản định danh (`AISH...`).
- **Tự động duyệt thanh toán**: Webhook `/api/webhooks/payment` hỗ trợ **SePay / Casso / PayOS** với xác thực secret, tự động mở khóa khóa học qua polling thời gian thực.
- **Email giao dịch Resend (`mail.ai-hub.ap.vn`)**: Xác thực SPF/DKIM/DMARC đầy đủ, hỗ trợ `Idempotency-Key` và retry tự động cho **Welcome**, **Password Recovery**, **Email OTP**, **Magic Link**, **Hóa đơn thanh toán** và **Thông báo khóa học** (`Reply-To: contact@ai-hub.ap.vn`).

---

### 👨‍🎓 5. **Dashboard học viên**

- **Tổng quan & Khóa học đã đăng ký**: Theo dõi phần trăm hoàn thành từng bài học và chứng chỉ đã đạt được.
- **Yêu thích, Điểm kiểm tra & Lịch sử mua hàng**: Quản lý wishlist, xem lại điểm quiz, bài nộp thực hành và đơn hàng.
- **Hồ sơ cá nhân**: Cập nhật thông tin học viên, ảnh đại diện, ảnh bìa và mật khẩu.

---

### 🔧 6. **Hệ thống quản trị & Giảng viên (CMS)**

- **Thống kê giảng viên (`/dashboard/analytics`)**: 6 KPI tổng quan (khóa học, học viên, tỷ lệ hoàn thành TB, điểm quiz TB, chứng chỉ, doanh thu), bảng chi tiết từng khóa học và **xuất file CSV (UTF-8 BOM)**.
- **Quản lý khóa học & bài học**: Tạo, chỉnh sửa, xuất bản, lưu nháp, lưu trữ hoặc xóa khóa học bằng trình soạn thảo Rich HTML/Markdown tích hợp sẵn chế độ xem trước.
- **Quản lý danh mục, Duyệt đơn & Thông báo**: CRUD danh mục, phê duyệt/hủy đơn thủ công và gửi thông báo email hàng loạt qua **Resend**.

---

## 🏗️ **Kiến trúc dự án**

Dự án được tổ chức theo cấu trúc monorepo gồm **Frontend (Next.js App Router)** và **Backend API (NestJS + Prisma)**:

```text
AI web/
├── .github/workflows/ci.yml    # GitHub Actions CI (build & unit tests)
├── src/                        # Next.js 16 Frontend & API Routes
│   ├── app/                    # App Router ((main), (auth), (student), (admin), lesson, verify, api/)
│   ├── api/                    # Axios client (auto refresh cookie), endpoints & types
│   ├── components/             # UI (auth, courses, checkout, lesson, dashboard, ui/)
│   ├── context/                # AuthProvider & React Query builder
│   ├── hooks/                  # React Query hooks & custom hooks
│   ├── lib/                    # i18n dictionary (VI/EN), Resend email helper, webhook parser, tests
│   └── store/                  # Zustand state stores (auth, cart, language)
├── public/                     # Standardized 1200×675 SVG course covers & demo thumbnail
└── backend/                    # NestJS 12 + Prisma 6 + PostgreSQL 16 Backend
    ├── prisma/                 # schema.prisma (RefreshToken, Certificate, LessonProgress, ...) & seed.ts
    ├── src/modules/            # auth, categories, courses, carts, orders, enrollments, dashboards, tracking, attachments, health
    ├── test/                   # Automated security guard & helper tests
    ├── Dockerfile              # Multi-stage Node 22 production container
    ├── docker-compose.yml      # PostgreSQL 16 + NestJS API stack
    └── DEPLOY.md               # Hướng dẫn deploy Railway, Render & VPS
```

---

## ⚙️ **Yêu cầu kỹ thuật**

| Hạng mục | Công nghệ sử dụng |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5 |
| UI & i18n | Tailwind CSS v4, Radix UI (shadcn/ui), Ant Design v5, Framer Motion, Swiper, Custom VI/EN `useT()` |
| State & Form | Zustand, TanStack React Query v5, React Hook Form, Zod v4 |
| Learning & Labs | Pyodide (Browser Python), CodeMirror, React Markdown, KaTeX, Recharts, Rich HTML/Markdown Editor |
| Backend | NestJS 12, Prisma ORM 6, `helmet`, RBAC `RolesGuard` |
| Database | PostgreSQL 16 |
| Auth & Security | JWT + HttpOnly Rotating Refresh Cookies, Server-side Revocation, Google OAuth 2.0, Email OTP, Magic Links, GitHub OAuth & Turnstile (ready) |
| AI & Email | Gemini (`gemini-3.5-flash-lite` RAG), Resend (`mail.ai-hub.ap.vn`, idempotency + retries), VietQR Webhook (SePay / Casso / PayOS) |
| Infrastructure | Railway (Frontend + Backend + Postgres 16), Cloudflare (Proxy SSL, Email Routing, DMARC), GitHub Actions CI |

---

## 🚀 **Tính năng nổi bật**

- **Full-stack tách biệt & production-ready**: Frontend Next.js 16 và Backend NestJS 12 + PostgreSQL 16 trên Railway, bảo vệ và tăng tốc qua Cloudflare Proxy SSL.
- **Trải nghiệm học tập song ngữ liền mạch**: Chuyển đổi VI/EN toàn trang, 21 khóa học chuẩn hóa SVG, chạy code Python trực tiếp bằng Pyodide, AI Tutor trích dẫn giáo trình và chứng chỉ xác thực công khai.
- **Bảo mật & độ tin cậy cao**: HttpOnly refresh cookie xoay vòng, thu hồi token khi đăng xuất, RBAC chặt chẽ, `sanitize-html`, `0` lỗ hổng `npm audit`, CI + unit tests tự động.
- **Thanh toán & email tự động**: VietQR động, webhook đối chiếu tự động và hệ thống email Resend chuẩn SPF/DKIM/DMARC.

---

## 📱 **Đối tượng sử dụng**

- **Học sinh & người mới bắt đầu**: Tiếp cận AI và lập trình một cách trực quan, song ngữ, dễ hiểu.
- **Sinh viên & lập trình viên**: Học Python, Machine Learning, Prompt Engineering, AI Agents và xây dựng Web App AI thực chiến.
- **Giảng viên**: Tạo khóa học, theo dõi KPI/tiến độ học viên, xuất CSV và gửi thông báo email nhanh chóng.
- **Trường học & trung tâm đào tạo**: Triển khai hệ thống LMS trọn gói với hạ tầng tự chủ.
