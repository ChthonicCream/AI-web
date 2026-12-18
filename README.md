# 🤖 **AI Study Hub – Nền tảng học tập Trí tuệ Nhân tạo & Lập trình tương tác**

## 📌 **Giới thiệu tổng quan**

AI Study Hub là nền tảng quản lý học tập (LMS) và thực hành lập trình trực tuyến dành cho học sinh và người mới bắt đầu, kết hợp bài giảng đa phương tiện, trình biên dịch code tương tác, trợ lý AI hỗ trợ học tập và quy trình thanh toán VietQR tự động.

> 🎯 "Làm chủ công nghệ AI & lập trình từ sớm – Học qua thực hành, sáng tạo qua dự án!"

## [LINK-WEBSITE](https://ai-web-eight-swart.vercel.app/)

## [LINK-DEMO](#) <!-- TODO: Thay # bằng link video demo -->

---

## 🎯 **Mục tiêu chính**

- Xây dựng lộ trình học Trí tuệ Nhân tạo (AI) và lập trình bài bản từ cơ bản đến nâng cao.
- Rèn luyện tư duy logic, kỹ năng lập trình và khả năng giải quyết vấn đề qua bài tập thực tế.
- Tích hợp trợ lý AI và công cụ viết/chạy code ngay trên trình duyệt để tăng tốc độ tiếp thu.
- Cung cấp hệ thống quản lý khóa học, theo dõi tiến trình và thanh toán tự động hoàn chỉnh cho cả học viên lẫn giảng viên.

---

## 🧩 **Tính năng chính**

### ✅ 1. **Hệ thống đăng ký & xác thực**

- Đăng ký và đăng nhập bằng email/mật khẩu với JWT và cookie phiên an toàn.
- Đăng nhập nhanh qua **Google OAuth 2.0**.
- Xác thực tài khoản qua email, quên mật khẩu và đặt lại/đổi mật khẩu.

---

### 📚 2. **Hệ thống khóa học & bài học đa định dạng**

- **Danh mục & bộ lọc thông minh**: Tìm kiếm và lọc khóa học theo chủ đề, độ khó (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`), nhãn nổi bật, mức giá và đánh giá.
- **Chi tiết khóa học**: Hiển thị tổng quan, yêu cầu đầu vào, kết quả đạt được, video giới thiệu, mục lục chương/bài học dạng accordion, FAQ và đánh giá từ học viên.
- **Bài học Video**: Trình phát video hỗ trợ YouTube/Vimeo và file video trực tiếp, chuyển bài mượt mà và ghi chú theo mốc thời gian.
- **Bài học Tài liệu & Quiz**: Nội dung HTML/Markdown chuẩn hóa kèm công thức toán KaTeX, bài kiểm tra trắc nghiệm chấm điểm tự động và lưu lịch sử làm bài.

---

### 💻 3. **Thực hành lập trình & Trợ lý AI học tập**

- **Trình soạn thảo CodeMirror & Sandbox**: Hỗ trợ viết và thực hành lập trình trực tiếp trên giao diện bài học.
- **Nộp bài đa dạng**: Hỗ trợ nộp bài code, bài tự luận (writing) và tệp đính kèm, cập nhật kết quả theo thời gian thực qua **SSE**.
- **Trợ lý AI Chatbot**: Tích hợp gợi ý câu hỏi và giải thích bài học ngay trong màn hình học tập, hiển thị công thức toán học bằng `react-markdown` + `remark-math` + `rehype-katex`.

---

### 💳 4. **Giỏ hàng, Thanh toán VietQR & Duyệt đơn tự động**

- **Giỏ hàng & Checkout**: Thêm khóa học vào giỏ hàng, tạo đơn hàng và sinh mã **VietQR** động kèm nội dung chuyển khoản định danh (`AISH...`).
- **Tự động duyệt thanh toán**: Webhook `/api/webhooks/payment` hỗ trợ **SePay / Casso / PayOS** với xác thực chữ ký/secret, tự động đối chiếu đơn hàng, mở khóa khóa học qua `polling` thời gian thực và gửi email xác nhận qua **Resend**.

---

### 👨‍🎓 5. **Dashboard học viên**

- **Tổng quan**: Thống kê số khóa học đã đăng ký, đang học và đã hoàn thành.
- **Khóa học của tôi & Yêu thích**: Truy cập nhanh khóa học đã mở khóa và danh sách quan tâm (`wishlist`).
- **Lịch sử mua hàng & Thành tích**: Theo dõi trạng thái đơn hàng, điểm bài kiểm tra và kết quả bài nộp thực hành.
- **Hồ sơ cá nhân**: Cập nhật thông tin học viên, ảnh đại diện, ảnh bìa và mật khẩu.

---

### 🔧 6. **Hệ thống quản trị & Giảng viên (CMS)**

- **Dashboard giảng viên**: Thống kê tổng học viên, khóa học, đánh giá và biểu đồ doanh thu theo tháng với **Recharts**.
- **Quản lý khóa học & bài học**: Tạo, chỉnh sửa, xuất bản, lưu nháp, lưu trữ hoặc xóa khóa học; soạn nội dung bằng **CKEditor 5**.
- **Quản lý danh mục & Duyệt đơn**: CRUD danh mục khóa học và duyệt/hủy đơn thanh toán thủ công.
- **Thông báo thời gian thực**: Tạo và gửi thông báo trên giao diện kèm gửi email trực tiếp tới học viên qua **Resend**.

---

## 🏗️ **Kiến trúc dự án**

Dự án được tổ chức theo cấu trúc monorepo gồm **Frontend (Next.js App Router)** và **Backend API (NestJS + Prisma)**:

```text
AI web/
├── src/                        # Next.js 16 Frontend & API Routes
│   ├── app/                    # App Router pages ((main), (auth), (student), (admin), lesson, api/)
│   ├── api/                    # Axios client, endpoints & TypeScript types
│   ├── components/             # UI components (courses, checkout, lesson, dashboard, ui/)
│   ├── context/                # AuthProvider & React Query builder
│   ├── hooks/                  # React Query hooks & custom hooks
│   ├── lib/                    # Resend email service & VietQR webhook parser
│   └── store/                  # Zustand state stores (auth, cart)
├── public/                     # Static assets & migrated course cover images
└── backend/                    # NestJS 12 + Prisma 6 + PostgreSQL Backend
    ├── prisma/                 # schema.prisma (19 models) & seed.ts
    ├── src/modules/            # auth, categories, courses, carts, orders, enrollments, dashboards, tracking, attachments, health
    ├── Dockerfile              # Multi-stage Node 22 production container
    ├── docker-compose.yml      # PostgreSQL 16 + NestJS API stack
    └── DEPLOY.md               # Hướng dẫn deploy Railway, Render & VPS
```

---

## ⚙️ **Yêu cầu kỹ thuật**

| Hạng mục | Công nghệ sử dụng |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript 5 |
| UI Framework | Tailwind CSS v4, Radix UI (shadcn/ui), Ant Design v5, Swiper, Framer Motion |
| State & Form | Zustand, TanStack React Query v5, React Hook Form, Zod v4 |
| Editor & Content | CKEditor 5, CodeMirror, React Markdown, KaTeX, React Player, Recharts |
| Backend | NestJS 12, Prisma ORM 6 |
| Database | PostgreSQL 16 |
| Authentication | JWT, Google OAuth 2.0 |
| Email & Payment | Resend, VietQR Webhook (SePay / Casso / PayOS) |
| Deployment | Vercel (Frontend), Railway / Render / Docker VPS (Backend) |

---

## 🚀 **Tính năng nổi bật**

- **Full-stack tách biệt rõ ràng**: Frontend Next.js 16 trên Vercel kết nối REST API NestJS 12 + PostgreSQL trên Railway.
- **Trải nghiệm học tập liền mạch**: Kết hợp video, tài liệu chuẩn hóa, bài quiz, code editor và chatbot AI trong một giao diện thống nhất.
- **Thanh toán & mở khóa tự động**: Hỗ trợ VietQR động kèm webhook xác nhận và email thông báo tức thì.
- **An toàn & hiện đại**: Kiểm tra bảo mật `npm audit` với 0 lỗ hổng, xác thực JWT và kiểm tra chữ ký webhook an toàn.
- **Responsive Design**: Hoạt động mượt mà trên máy tính, máy tính bảng và điện thoại.

---

## 📱 **Đối tượng sử dụng**

- **Học sinh & người mới bắt đầu**: Tiếp cận AI và lập trình một cách trực quan, dễ hiểu.
- **Phụ huynh**: Theo dõi lộ trình và tiến độ học tập của con.
- **Giảng viên**: Xây dựng khóa học, quản lý bài tập, học viên và doanh thu dễ dàng.
- **Trường học & trung tâm đào tạo**: Triển khai hệ thống LMS trọn gói với hạ tầng tự chủ.
