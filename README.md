# AI Study Hub

Nền tảng học lập trình & AI (LMS) — giúp học viên học từ nền tảng đến chuyên sâu, thực hành qua dự án thực tế và chủ động theo tốc độ của riêng mình..

> *Chúng tôi không chỉ dạy code. Chúng tôi kiến tạo tương lai.*

## Tính năng chính

- **Trang chủ & giới thiệu** — Hero, về chúng tôi, khóa học nổi bật, feedback, đăng ký nhận tin
- **Khóa học** — Danh sách, danh mục, chi tiết khóa học, wishlist.
- **Học tập** — Bài giảng, bài tập, chấm điểm, CodeMirror / Sandpack
- **Tài khoản** — Đăng ký / đăng nhập (email + Google), quên mật khẩu, xác thực OTP
- **Học viên** — Dashboard, khóa đã mua, yêu thích, lịch sử thanh toán, hồ sơ
- **Giảng viên / Admin** — Quản lý khóa học, danh mục, bài tập, thông báo
- **Thanh toán** — Giỏ hàng, checkout, VietQR
- **Chatbot** — Gợi ý & hỗ trợ học tập (API riêng)

## Tech stack

| Layer | Công nghệ |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router) + React 19 |
| Styling | Tailwind CSS 4, Radix UI, Ant Design |
| State / Data | Zustand, TanStack Query, Axios |
| Form | React Hook Form + Zod |
| Auth | Cookie / JWT + Google OAuth |
| Fonts | Space Grotesk (heading), Public Sans (body) |
| Package manager | Yarn |

## Yêu cầu

- Node.js 18+
- Yarn
- Backend API (NestJS hoặc tương thích) đang chạy

## Cài đặt

```bash
yarn install
```

Tạo file `.env.local` ở thư mục gốc:

```env
# Bắt buộc
NEXT_PUBLIC_API_URL=https://your-api.example.com
NEST_API_BASE_URL=https://your-api.example.com

# Google OAuth
NEXT_PUBLIC_GOOGLE_CLIENT_ID=

# Chatbot (tuỳ chọn)
NEXT_PUBLIC_CHATBOT_API_URL=

# VietQR thanh toán (tuỳ chọn)
NEXT_PUBLIC_VIETQR_BANK=
NEXT_PUBLIC_VIETQR_ACCOUNT=
NEXT_PUBLIC_VIETQR_ACCOUNT_NAME=
```

## Chạy dự án

```bash
# Development (Turbopack)
yarn dev

# Production build
yarn build
yarn start

# Lint
yarn lint
```

Mở [http://localhost:3000](http://localhost:3000).

## Cấu trúc thư mục

```
src/
├── app/                 # Next.js App Router
│   ├── (auth)/          # Login, register, forgot/reset password, verify
│   ├── (main)/          # Home, about, courses, cart, checkout, FAQ…
│   ├── (student)/       # Dashboard học viên / giảng viên
│   ├── (admin)/         # Tạo khóa học
│   └── api/             # Route handlers (chatbot, auth proxy…)
├── components/          # UI theo domain (home, courses, checkout, layout…)
├── hooks/               # React Query hooks
├── api/                 # Axios clients & endpoints
├── store/               # Zustand slices
├── lib/                 # Routes, utilities
└── contants/            # Nội dung tĩnh (about, FAQ, policy…)
public/
├── images/              # Logo, banner, asset marketing
└── icons/               # Icon SVG theo section
```

## Routes chính

| Path | Mô tả |
| --- | --- |
| `/` | Trang chủ |
| `/about` | Giới thiệu |
| `/course` | Danh sách khóa học |
| `/course/[id]` | Chi tiết khóa học |
| `/login`, `/register` | Đăng nhập / Đăng ký |
| `/dashboard` | Dashboard học viên |
| `/cart`, `/checkout` | Giỏ hàng & thanh toán |
| `/faq`, `/contact`, `/terms-of-use`, `/policy` | Thông tin & chính sách |

## Ghi chú phát triển

- UI marketing (home, about, auth) bám design Figma **AI Study Hub**.
- Chỉ chỉnh giao diện khi sync Figma; giữ nguyên logic auth / khóa học / thanh toán.
- Brand color chính: `#19BFCE` (`primary-main`).

## License

Private — nội bộ dự án AI Study Hub.
