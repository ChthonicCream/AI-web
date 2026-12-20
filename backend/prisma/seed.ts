import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD || "Admin123!",
    10,
  );
  const studentPassword = await bcrypt.hash("Student123!", 10);

  const instructor = await prisma.user.upsert({
    where: { email: "admin@ai-hub.ap.vn" },
    update: {},
    create: {
      email: "admin@ai-hub.ap.vn",
      username: "aihub_instructor",
      passwordHash: adminPassword,
      type: "instructor",
      fullName: "AI Study Hub Instructor",
      firstName: "AI",
      lastName: "Instructor",
      bio: "Giảng viên lập trình & Trí tuệ nhân tạo tại AI Study Hub.",
      expertise: "Python, Java, Machine Learning",
      isVerified: true,
      isEmailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "student@ai-hub.ap.vn" },
    update: {},
    create: {
      email: "student@ai-hub.ap.vn",
      username: "aihub_student",
      passwordHash: studentPassword,
      type: "learner",
      fullName: "Học Viên Demo",
      firstName: "Học Viên",
      lastName: "Demo",
      isEmailVerified: true,
    },
  });

  const categoriesData = [
    { title: "Lập trình AI", slug: "lap-trinh-ai", shortDescription: "Khóa học AI & Machine Learning thực chiến", order: 1 },
    { title: "Java Cơ Bản", slug: "java-co-ban", shortDescription: "Tư duy lập trình Java từ số 0", order: 2 },
    { title: "Python cho Học Sinh", slug: "python-cho-hoc-sinh", shortDescription: "Lập trình Python trực quan, dễ hiểu", order: 3 },
    { title: "Web Development", slug: "web-development", shortDescription: "Xây dựng web hiện đại với TypeScript & Next.js", order: 4 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { title: cat.title, shortDescription: cat.shortDescription, order: cat.order },
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  const coursesData = [
    {
      title: "Python & AI Thực Chiến Cho Người Mới Bắt Đầu",
      slug: "python-ai-thuc-chien",
      categoryId: categories["lap-trinh-ai"],
      shortDescription: "Làm chủ Python và xây dựng ứng dụng AI đầu tiên qua dự án thực tế.",
      description: "<p>Khóa học giúp bạn nắm vững Python cơ bản, làm việc với dữ liệu và tích hợp mô hình AI hiện đại.</p>",
      difficulty: "BEGINNER",
      label: "BEST_SELLER",
      regularPrice: 1200000,
      discountedPrice: 599000,
      isFree: false,
      overview: [
        "Nắm chắc cú pháp Python và tư duy giải quyết vấn đề",
        "Xây dựng chatbot và công cụ phân tích dữ liệu với AI",
        "Hoàn thành 3 dự án portfolio thực tế",
      ],
    },
    {
      title: "Java Cơ Bản Đến Nâng Cao (OOP & Thuật Toán)",
      slug: "java-co-ban-oop",
      categoryId: categories["java-co-ban"],
      shortDescription: "Học Java bài bản từ biến, vòng lặp đến lập trình hướng đối tượng và cấu trúc dữ liệu.",
      description: "<p>Phù hợp cho học sinh, sinh viên muốn xây nền tảng vững chắc về Java và thuật toán.</p>",
      difficulty: "INTERMEDIATE",
      label: "HOT",
      regularPrice: 990000,
      discountedPrice: 499000,
      isFree: false,
      overview: [
        "Hiểu sâu OOP: Class, Object, Inheritance, Polymorphism",
        "Thực hành code trực tiếp trên trình biên dịch Java tích hợp",
      ],
    },
    {
      title: "Nhập Môn Tư Duy Lập Trình Với Python",
      slug: "nhap-mon-python",
      categoryId: categories["python-cho-hoc-sinh"],
      shortDescription: "Khóa học miễn phí giúp bạn làm quen với lập trình Python chỉ trong 7 ngày.",
      description: "<p>Bắt đầu hành trình lập trình với các bài giảng video ngắn gọn và bài tập trắc nghiệm tương tác.</p>",
      difficulty: "BEGINNER",
      label: "NEW",
      regularPrice: 0,
      discountedPrice: 0,
      isFree: true,
      overview: [
        "Cài đặt môi trường và viết chương trình đầu tiên",
        "Hiểu biến, điều kiện, vòng lặp và hàm",
      ],
    },
    {
      title: "Xây Dựng Web App Hiện Đại Với Next.js & TypeScript",
      slug: "nextjs-typescript-fullstack",
      categoryId: categories["web-development"],
      shortDescription: "Thiết kế giao diện React/Tailwind và kết nối REST API chuyên nghiệp.",
      description: "<p>Hướng dẫn từng bước từ UI/UX đến triển khai sản phẩm thực tế trên Vercel.</p>",
      difficulty: "ADVANCED",
      label: "FEATURED",
      regularPrice: 1500000,
      discountedPrice: 799000,
      isFree: false,
      overview: [
        "App Router, Server Components và React Query",
        "Authentication, giỏ hàng và thanh toán QR tự động",
      ],
    },
  ];

  for (const c of coursesData) {
    const course = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        ...c,
        ownerId: instructor.id,
        status: "PUBLISHED",
        thumbnail: "/images/home/course-placeholder.png",
        previewImg: "/images/home/course-placeholder.png",
        previewVideo: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        requirements: "<ul><li>Máy tính có kết nối Internet</li><li>Không yêu cầu kinh nghiệm trước</li></ul>",
        learningOutcomes: "<ul><li>Hiểu rõ kiến thức nền tảng và tự làm được dự án</li></ul>",
        duration: 180,
      },
    });

    const existingModules = await prisma.module.count({ where: { courseId: course.id } });
    if (existingModules === 0) {
      const mod1 = await prisma.module.create({
        data: {
          courseId: course.id,
          title: "Chương 1: Giới thiệu & Làm quen",
          shortDescription: "Tổng quan lộ trình và cài đặt công cụ",
          order: 1,
          status: "PUBLISHED",
        },
      });

      await prisma.lesson.createMany({
        data: [
          {
            moduleId: mod1.id,
            title: "Bài 1: Tổng quan khóa học",
            shortDescription: "Giới thiệu mục tiêu và cách học hiệu quả",
            description: "<p>Chào mừng bạn đến với khóa học tại AI Study Hub.</p>",
            order: 1,
            type: "VIDEO",
            status: "PUBLISHED",
            duration: 10,
            isPreviewable: true,
            videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          },
          {
            moduleId: mod1.id,
            title: "Bài 2: Tài liệu hướng dẫn cài đặt",
            shortDescription: "Các bước chuẩn bị môi trường học tập",
            description: "<p>Xem chi tiết hướng dẫn cài đặt công cụ.</p>",
            htmlContent: "<h2>Hướng dẫn chuẩn bị</h2><p>Cài đặt VS Code và runtime cần thiết trước khi bắt đầu thực hành.</p>",
            order: 2,
            type: "ARTICLE",
            status: "PUBLISHED",
            duration: 15,
            isPreviewable: true,
          },
        ],
      });

      await prisma.faq.create({
        data: {
          productId: course.id,
          question: "Người chưa từng học lập trình có theo học được không?",
          answer: "Có, lộ trình được thiết kế từ cơ bản nhất kèm bài tập thực hành từng bước.",
          order: "1",
          status: "PUBLISHED",
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
