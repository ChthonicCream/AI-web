"use client";

import { useEffect, useState } from "react";
import { UILocale, useLanguageStore } from "@/store/slices/language.slice";

export const translations = {
  vi: {
    nav: {
      explore: "Khám phá",
      login: "Đăng nhập",
      startFree: "Bắt đầu miễn phí",
      promoHot: "Hot",
      promoText: "Nhanh tay nhận ưu đãi đến",
      endsIn: "KẾT THÚC TRONG",
    },
    hero: {
      titleLine1: "Làm Chủ",
      titleLine2: "Công Nghệ AI",
      subtitleLine1: "Chúng tôi không chỉ dạy code.",
      subtitleLine2: "Chúng tôi kiến tạo tương lai.",
      check1: "Học từ nền tảng đến chuyên sâu",
      check2: "Thực hành qua dự án thực tế",
      check3: "Chủ động học theo tốc độ của bạn",
      cta: "Bắt đầu miễn phí",
      statText: "Học viên tự tin hơn khi học và ứng dụng lập trình.",
    },
    courseIntro: {
      titlePrefix: "Khóa Học Dành Cho ",
      titleAccent: "Hành Trình AI Của Bạn.",
      subtitle:
        "Từ những dòng code Python đầu tiên đến xây dựng ứng dụng trí tuệ nhân tạo, khám phá các khóa học giúp bạn từng bước phát triển kỹ năng lập trình AI.",
    },
    footer: {
      description:
        "AI Study Hub là nền tảng học tập trực tuyến hiện đại, mang đến trải nghiệm giáo dục AI & lập trình linh hoạt, song ngữ và thực tiễn cho mọi lứa tuổi.",
      accountHeading: "Tài khoản",
      explore: "Khám phá",
      cart: "Giỏ hàng",
      wishlist: "Yêu thích",
      brandHeading: "AI Study Hub",
      about: "Giới thiệu",
      contact: "Liên hệ",
      instructors: "Giảng viên",
      faq: "FAQS",
      location: "Hà Nội, Việt Nam",
      copyright: "©2026 AI Study Hub.",
      terms: "Điều khoản & Điều kiện",
      privacy: "Chính sách bảo mật",
    },
    home: {
      whyLabel: "TẠI SAO CHỌN CHÚNG TÔI?",
      whyTitle: "Học AI Dễ Tiếp Cận Hơn",
      whySubtitle:
        "AI Study Hub giúp bạn tiếp cận lập trình AI một cách có hệ thống, tập trung phát triển kiến thức nền tảng, kỹ năng thực hành và khả năng ứng dụng công nghệ vào các bài toán thực tế.",
      whyCards: [
        {
          title: "Lộ trình học tập rõ ràng",
          description:
            "Nội dung được sắp xếp theo từng cấp độ, giúp bạn biết nên bắt đầu từ đâu và cần học gì tiếp theo để đạt được mục tiêu.",
          icon: "/icons/home/routing.svg",
          number: "01",
        },
        {
          title: "Kiến thức gắn liền với thực hành",
          description:
            "Không chỉ tìm hiểu lý thuyết, bạn còn có cơ hội vận dụng kiến thức thông qua bài tập lập trình và những dự án AI cụ thể.",
          icon: "/icons/home/code-circle.svg",
          number: "02",
        },
        {
          title: "Nội dung tập trung vào công nghệ AI",
          description:
            "Khám phá các chủ đề quan trọng như Python, Machine Learning, Deep Learning, Computer Vision và Generative AI.",
          icon: "/icons/home/data.svg",
          number: "03",
        },
        {
          title: "Học tập linh hoạt",
          description:
            "Chủ động xây dựng kế hoạch học tập phù hợp với thời gian, trình độ và mục tiêu phát triển kỹ năng của bản thân.",
          icon: "/icons/home/clock.svg",
          number: "04",
        },
      ],
      howLabel: "HỌC TẬP NHƯ THẾ NÀO?",
      howTitle1: "Hành Trình Học AI",
      howTitle2: "Chỉ Với 4 Bước",
      howSubtitle:
        "Dù bạn là người mới bắt đầu hay đã có kinh nghiệm lập trình, AI Study Hub giúp bạn định hướng quá trình học tập theo mục tiêu của mình.",
      steps: [
        {
          number: "01",
          numberColor: "text-[rgba(3,169,244,0.24)]",
          title: "Khám phá khóa học",
          description:
            "Tìm kiếm và lựa chọn khóa học phù hợp với sở thích, trình độ và mục tiêu học tập của bạn.",
        },
        {
          number: "02",
          numberColor: "text-[rgba(244,67,54,0.24)]",
          title: "Bắt đầu học tập",
          description:
            "Tiếp cận bài giảng và tài liệu học tập được tổ chức theo từng chương, từng bài học với nội dung rõ ràng.",
        },
        {
          number: "03",
          numberColor: "text-[rgba(76,175,80,0.24)]",
          title: "Thực hành kiến thức",
          description:
            "Củng cố kỹ năng thông qua bài tập lập trình, thử nghiệm thuật toán và xây dựng các ứng dụng AI.",
        },
        {
          number: "04",
          numberColor: "text-[rgba(255,152,0,0.24)]",
          title: "Theo dõi tiến độ",
          description:
            "Quan sát quá trình học tập, hoàn thành các nội dung trong khóa học và tiếp tục phát triển kiến thức ở cấp độ cao hơn.",
        },
      ],
      audienceLabel: "ĐỐI TƯỢNG PHÙ HỢP",
      audienceTitle1: "AI Study Hub",
      audienceTitle2: "Phù Hợp với Những Ai?",
      audiences: [
        {
          title: "Sinh viên ngành công nghệ",
          description:
            "Củng cố kiến thức lập trình, tìm hiểu AI và phát triển các kỹ năng phục vụ học tập, nghiên cứu và đồ án.",
        },
        {
          title: "Người mới bắt đầu",
          description:
            "Bước vào lĩnh vực trí tuệ nhân tạo với những kiến thức nền tảng và một lộ trình học tập có hệ thống.",
        },
        {
          title: "Lập trình viên",
          description:
            "Mở rộng kỹ năng phát triển phần mềm, khám phá Machine Learning và tích hợp AI vào ứng dụng.",
        },
        {
          title: "Người muốn chuyển sang AI",
          description:
            "Xây dựng nền tảng kiến thức và kỹ năng cần thiết để từng bước tiếp cận lĩnh vực trí tuệ nhân tạo.",
        },
      ],
      feedbackTitleAccent: "Học Viên của Chúng Tôi ",
      feedbackTitleRest: "Nói Gì",
      feedbackSubtitle:
        "Cùng lắng nghe những phản hồi tích cực từ học viên của chúng tôi",
      reviews: [
        {
          name: "Minh Anh (10 tuổi)",
          handle: "@minhanh",
          image: "/images/home/figma/avatar-1.png",
          content:
            "Em thích AI Study Hub lắm! Mấy bài học Python & AI dễ hiểu kinh khủng, lại còn được tự tay chạy code ngay trên trình duyệt.",
        },
        {
          name: "Khôi Nguyên (12 tuổi)",
          handle: "@khoinguyen",
          image: "/images/home/figma/avatar-2.png",
          content:
            "Thầy cô ở AI Study Hub siêu nhiệt tình luôn, có gì không hiểu hỏi Trợ lý AI là được giải đáp ngay. Em thích nhất là mấy dự án thực tế!",
        },
        {
          name: "Đức Kiên (14 tuổi)",
          handle: "@duckien",
          image: "/images/home/figma/avatar-3.png",
          content:
            "Lộ trình học song ngữ Việt - Anh rất rõ ràng, đi từ cơ bản đến nâng cao. Giờ em tự tin code và đọc tài liệu AI tiếng Anh hơn hẳn.",
        },
        {
          name: "Thanh Mai (11 tuổi)",
          handle: "@thanhmai",
          image: "/images/home/figma/avatar-4.png",
          content:
            "Mấy bài giảng có sơ đồ trực quan và bài quiz chấm điểm ngay lập tức, không bị buồn ngủ tí nào!",
        },
        {
          name: "Quang Huy (13 tuổi)",
          handle: "@quanghuy",
          image: "/images/home/figma/avatar-5.png",
          content:
            "Cộng đồng của AI Study Hub rất hay ho, em được thực hành các dự án Machine Learning và nhận chứng chỉ điện tử sau khi hoàn thành.",
        },
      ],
      newsletterTitle: "Đăng ký nhận bản tin của chúng tôi",
      newsletterSubtitle: "Nhận ưu đãi độc quyền & thông tin mới nhất mỗi tuần!",
      newsletterPlaceholder: "Nhập địa chỉ email",
      newsletterCta: "Đăng ký",
    },
    about: {
      visionLabel: "Tầm nhìn của chúng tôi",
      visionTitle:
        "Chúng tôi hình dung một thế giới mà bất kỳ ai, ở bất kỳ đâu cũng có khả năng thay đổi cuộc sống của mình thông qua việc học.",
      visionCta: "Xem thêm về chúng tôi",
      understandLabel: "Hiểu về chúng tôi",
      understandTitle: "Tìm hiểu về nền tảng học tập AI Study Hub",
      understandBody:
        'AI Study Hub là nền tảng học tập trực tuyến hiện đại, mang đến trải nghiệm giáo dục linh hoạt và hiệu quả cho học viên ở mọi lứa tuổi. Với triết lý "học mọi lúc, mọi nơi", AI Study Hub nổi bật với những tính năng sau:',
      foundations: [
        {
          title: "Lớp học linh hoạt",
          description:
            "Các khóa học được thiết kế phù hợp với nhiều đối tượng và lịch trình, cho phép học viên tự do lựa chọn thời gian và tiến độ học tập phù hợp với bản thân.",
        },
        {
          title: "Học ở bất cứ đâu",
          description:
            "Chỉ cần có thiết bị kết nối internet, học viên có thể truy cập kho bài giảng song ngữ của AI Study Hub mọi lúc, mọi nơi, đảm bảo quá trình học tập không bị gián đoạn.",
        },
        {
          title: "Đội ngũ giảng viên giàu kinh nghiệm",
          description:
            "AI Study Hub quy tụ những giảng viên xuất sắc, có nhiều năm kinh nghiệm trong giảng dạy và nghiên cứu, cam kết mang đến những bài giảng chất lượng cao, dễ hiểu và truyền cảm hứng.",
        },
      ],
      startNowCta: "Học ngay hôm nay",
      howWeWorkLabel: "Chúng tôi làm việc thế nào",
      howWeWorkTitle: "Xây dựng sự nghiệp và nâng cao cuộc sống của bạn",
      howWeWorkBody:
        "Tại AI Study Hub, chúng tôi kết hợp công nghệ hiện đại, phương pháp giảng dạy tiên tiến và sự tận tâm của đội ngũ giảng viên để mang đến trải nghiệm học tập linh hoạt, cá nhân hóa và hiệu quả cho từng học viên.",
    },
    faq: {
      home: "Trang chủ",
      title: "FAQS",
      heading: "Những câu hỏi thường gặp",
      items: [
        {
          question: "AI Study Hub là gì?",
          answer:
            "AI Study Hub là nền tảng giáo dục trực tuyến song ngữ Việt - Anh chuyên về Trí tuệ Nhân tạo, Python, Machine Learning và LLM Engineering với phương pháp học tương tác trực tiếp trên trình duyệt.",
        },
        {
          question: "Các khóa học phù hợp với độ tuổi và trình độ nào?",
          answer:
            "Các khóa học được thiết kế theo 3 cấp độ (Beginner, Intermediate, Advanced), phù hợp từ học sinh mới bắt đầu đến sinh viên và lập trình viên muốn làm chủ AI.",
        },
        {
          question: "Học theo hình thức nào?",
          answer:
            "Bạn học trực tuyến qua bài giảng song ngữ VI + EN, sơ đồ trực quan, bài quiz tự chấm điểm, Python Playground (Pyodide) chạy ngay trên trình duyệt và bài tập thực hành.",
        },
        {
          question: "Mua khóa học một lần có học mãi mãi được không?",
          answer:
            "Đúng vậy! Sau khi đăng ký hoặc thanh toán khóa học, bạn có quyền truy cập vĩnh viễn vào toàn bộ nội dung và cập nhật mới nhất của khóa học.",
        },
        {
          question: "Có khóa học miễn phí để học thử không?",
          answer:
            "Có! AI Study Hub có sẵn 4 khóa học miễn phí (bao gồm cả tiếng Việt song ngữ và tiếng Anh) để bạn trải nghiệm trước khi nâng cấp.",
        },
        {
          question: "Có cấp chứng chỉ sau khi hoàn thành không?",
          answer:
            "Có! Khi hoàn thành 100% bài học trong khóa, bạn nhận được chứng chỉ điện tử có mã xác thực công khai tại ai-hub.ap.vn/verify/<mã>.",
        },
        {
          question: "Chuyển đổi ngôn ngữ Việt - Anh hoạt động thế nào?",
          answer:
            "Bạn có thể chuyển đổi toàn bộ giao diện bằng nút VI / EN trên thanh menu, và trong từng bài giảng song ngữ có thể chọn xem Song ngữ (VI + EN), chỉ Tiếng Việt hoặc chỉ English.",
        },
        {
          question: "Mỗi khóa học kéo dài bao lâu?",
          answer:
            "Tùy độ khó và tiến độ cá nhân, mỗi khóa học thường gồm 3 chương với các bài đọc, thực hành và kiểm tra ngắn gọn để bạn hoàn thành trong vài ngày đến vài tuần.",
        },
        {
          question: "Nếu có thắc mắc khi học thì làm sao?",
          answer:
            "Bạn có thể mở nút AI Tutor ngay trong trang bài học để hỏi đáp trích dẫn trực tiếp từ giáo trình, hoặc gửi email về contact@ai-hub.ap.vn.",
        },
        {
          question: "Các khóa học bao gồm những lĩnh vực nào?",
          answer:
            "AI cơ bản, Tư duy logic, Robotics, Lập trình Python, Phân tích dữ liệu, Machine Learning, Generative AI, Prompt Engineering, AI Agents và xây dựng Web App AI với Next.js & LLM API.",
        },
      ],
    },
    contact: {
      visionLabel: "Tầm nhìn của chúng tôi",
      visionTitle:
        "Chúng tôi hình dung một thế giới mà bất kỳ ai, ở bất kỳ đâu cũng có khả năng thay đổi cuộc sống của mình thông qua việc học.",
      addressTitle: "Địa chỉ",
      formBadge: "Giáo dục cho mọi người",
      formTitle: "Liên hệ với chúng tôi để nhận khóa học miễn phí",
      namePlaceholder: "Họ và tên",
      emailPlaceholder: "Email",
      topicPlaceholder: "Chủ đề",
      messagePlaceholder: "Tin nhắn",
      submitBtn: "Gửi tin nhắn",
      sentToast:
        "Đã ghi nhận tin nhắn! Bạn cũng có thể gửi trực tiếp tới contact@ai-hub.ap.vn.",
    },
    instructors: {
      home: "Trang chủ",
      title: "Giảng viên",
      subtitle: "Giảng viên của chúng tôi",
      heading: "Đội ngũ giảng viên chuyên nghiệp",
    },
    legal: {
      home: "Trang chủ",
      privacyTitle: "Chính sách bảo mật",
      privacyItems: [
        {
          title: "1. Thông tin thu thập",
          paragraphs: [
            "Chúng tôi có thể thu thập:",
            "• Thông tin cá nhân của học viên và phụ huynh: tên, email, số điện thoại, thông tin thanh toán.",
            "• Dữ liệu học tập, tiến độ bài học và kết quả quiz trong quá trình sử dụng dịch vụ.",
          ],
        },
        {
          title: "2. Mục đích sử dụng",
          paragraphs: [
            "• Cung cấp, cá nhân hóa và quản lý khóa học.",
            "• Hỗ trợ học viên và cấp chứng chỉ hoàn thành.",
            "• Cải thiện chất lượng bài giảng và trải nghiệm người dùng.",
          ],
        },
        {
          title: "3. Bảo mật thông tin",
          paragraphs: [
            "• AI Study Hub bảo vệ tài khoản bằng mã hóa mật khẩu, cookie HttpOnly xoay vòng, phân quyền RBAC và kiểm tra bảo mật định kỳ.",
            "• Chỉ nhân sự được ủy quyền mới được tiếp cận dữ liệu cần thiết.",
          ],
        },
        {
          title: "4. Chia sẻ với bên thứ ba",
          paragraphs: [
            "Chúng tôi không bán hoặc chia sẻ thông tin cá nhân cho bên thứ ba ngoại trừ khi:",
            "• Có sự đồng ý của học viên/người giám hộ.",
            "• Phục vụ xử lý thanh toán hoặc theo yêu cầu của pháp luật.",
          ],
        },
        {
          title: "5. Quyền của người dùng",
          paragraphs: [
            "• Có quyền truy cập, chỉnh sửa hoặc yêu cầu xóa thông tin cá nhân.",
            "• Có quyền rút lại sự đồng ý xử lý dữ liệu bất kỳ lúc nào qua contact@ai-hub.ap.vn.",
          ],
        },
        {
          title: "6. Cookies và công nghệ lưu trữ",
          paragraphs: [
            "Chúng tôi sử dụng cookies bảo mật để duy trì phiên đăng nhập và lưu tùy chọn ngôn ngữ (VI/EN). Bạn có thể quản lý cookies trong cài đặt trình duyệt.",
          ],
        },
      ],
      termsTitle: "Điều khoản & Điều kiện",
      termsItems: [
        {
          title: "1. Giới thiệu",
          paragraphs: [
            "Chào mừng bạn đến với AI Study Hub! Bằng cách truy cập và sử dụng trang web https://ai-hub.ap.vn, bạn đồng ý với các điều khoản và điều kiện dưới đây.",
          ],
        },
        {
          title: "2. Đối tượng sử dụng",
          paragraphs: [
            "Nền tảng cung cấp các khóa học AI và lập trình trực tuyến song ngữ dành cho học sinh, sinh viên và người mới bắt đầu. Đối với học viên dưới 16 tuổi, việc đăng ký nên có sự đồng ý của phụ huynh hoặc người giám hộ.",
          ],
        },
        {
          title: "3. Tài khoản người dùng",
          paragraphs: [
            "• Người dùng cam kết cung cấp thông tin chính xác và tự bảo mật thông tin đăng nhập.",
            "• AI Study Hub có quyền tạm ngưng tài khoản nếu phát hiện hành vi lạm dụng hoặc vi phạm điều khoản.",
          ],
        },
        {
          title: "4. Thanh toán & Hoàn tiền",
          paragraphs: [
            "Tất cả khoản thanh toán được thực hiện qua các phương thức hợp lệ hiển thị trên website (bao gồm chuyển khoản VietQR).",
            "Mọi thắc mắc về thanh toán hoặc hoàn tiền xin liên hệ contact@ai-hub.ap.vn.",
          ],
        },
        {
          title: "5. Nội dung khóa học & Bản quyền",
          paragraphs: [
            "• Mọi nội dung khóa học thuộc quyền sở hữu của AI Study Hub.",
            "• Không được sao chép, tái phân phối hoặc thương mại hóa lại nếu không có sự đồng ý bằng văn bản.",
          ],
        },
        {
          title: "6. Hành vi bị cấm",
          paragraphs: [
            "• Sử dụng website cho mục đích trái pháp luật.",
            "• Gây rối, làm gián đoạn hoặc cố gắng truy cập trái phép vào hệ thống.",
          ],
        },
        {
          title: "7. Giới hạn trách nhiệm",
          paragraphs: [
            "AI Study Hub không chịu trách nhiệm đối với gián đoạn phát sinh do đường truyền Internet, phần cứng hoặc phần mềm phía người dùng ngoài phạm vi kiểm soát.",
          ],
        },
        {
          title: "8. Thay đổi điều khoản",
          paragraphs: [
            "Chúng tôi có quyền cập nhật điều khoản bất cứ lúc nào. Các thay đổi sẽ được công bố công khai trên website.",
          ],
        },
      ],
    },
    courseSidebar: {
      learners: "học viên",
      free: "Miễn phí",
      startLearning: "Vào học ngay",
      addToCart: "Thêm vào giỏ hàng",
      buyNow: "Mua ngay",
      moneyBack: "Đảm bảo hoàn tiền trong 30 ngày",
    },
    authExtra: {
      registerTitle: "Tạo tài khoản",
      hasAccount: "Đã có tài khoản?",
      registerNamePlaceholder: "Họ và tên",
      registerSubmit: "Tạo tài khoản",
      registering: "Đang tạo tài khoản...",
      agreePrefix: "Bằng cách đăng ký, tôi đồng ý với",
      and: "và",
      termsLink: "Điều khoản dịch vụ",
      privacyLink: "Chính sách bảo mật",
      forgotTitle: "Quên mật khẩu",
      forgotSubtitle:
        "Vui lòng nhập địa chỉ email được liên kết với tài khoản của bạn và chúng tôi sẽ gửi cho bạn liên kết để đặt lại mật khẩu.",
      forgotSubmit: "Gửi yêu cầu",
      backToLogin: "Quay lại đăng nhập",
    },
    catalog: {
      title: "Tất cả khoá học",
      coursesBadge: "Khóa học",
      homeBreadcrumb: "Trang chủ",
      exploreBreadcrumb: "Khám phá khoá học",
      featuredTitle: "Các khóa học giúp bạn bắt đầu",
      featuredSubtitle:
        "Khám phá các khóa học từ các chuyên gia giàu kinh nghiệm thực tế.",
      resultsFound: "kết quả được tìm thấy",
      searchPlaceholder: "Tìm kiếm...",
      filterLabel: "Lọc",
      sortLabel: "Sắp xếp",
      all: "Tất cả",
      free: "Miễn phí",
      paid: "Trả phí",
      loading: "Đang tải khóa học...",
      emptyTitle: "Không tìm thấy khóa học nào",
      emptySubtitle: "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm",
      prev: "Trước",
      next: "Sau",
      lessons: "Bài học",
      students: "Người học",
      instructorPrefix: "Giảng viên",
      freeBadge: "Miễn phí / Free",
      langAll: "Tất cả / All",
      langBilingual: "Song ngữ (VI + EN)",
      langEn: "English (EN)",
    },
    courseDetail: {
      tabOverview: "Tổng quan",
      tabContent: "Nội dung",
      tabDetails: "Chi tiết",
      tabInstructor: "Người hướng dẫn",
      tabReviews: "Đánh giá",
      whatYouLearn: "Những gì bạn sẽ học được",
      curriculum: "Nội dung khóa học",
      chapters: "chương",
      lessonsCount: "bài học",
      expandAll: "Mở rộng tất cả",
      collapseAll: "Thu gọn tất cả",
      requirements: "Yêu cầu đầu vào",
      description: "Mô tả chi tiết khóa học",
      outcomes: "Kết quả đạt được sau khóa học",
      faq: "Câu hỏi thường gặp",
    },
    auth: {
      signInTitle: "Đăng nhập",
      noAccount: "Bạn chưa phải là thành viên?",
      signUp: "Đăng ký",
      tabPassword: "Mật khẩu",
      tabOtp: "Mã Email (OTP)",
      passwordPlaceholder: "Mật khẩu",
      forgotPassword: "Quên mật khẩu?",
      submitLogin: "Đăng nhập",
      sendOtp: "Gửi mã 6 số",
      verifyOtp: "Xác nhận & Đăng nhập",
      otpPlaceholder: "Nhập mã 6 số từ email",
      orContinueWith: "Hoặc đăng nhập bằng",
      googleBtn: "Tiếp tục với Google",
      githubBtn: "Tiếp tục với GitHub",
      demoBtn: "Dùng thử nhanh (Học viên Demo)",
    },
    dashboard: {
      welcome: "CHÀO MỪNG",
      overview: "Tổng quan",
      profile: "Hồ sơ",
      enrolledCourses: "Khóa học đã đăng ký",
      favorites: "Yêu thích",
      reviews: "Đánh giá",
      testScores: "Điểm kiểm tra",
      purchaseHistory: "Lịch sử mua hàng",
      instructorSection: "GIÁO VIÊN",
      myCourses: "Khoá học của tôi",
      categories: "Chủ đề bài học",
      notifications: "Thông báo",
      quizzes: "Bài kiểm tra",
      exercises: "Bài tập",
      paymentApprove: "Phê duyệt thanh toán",
      personalSection: "CÁ NHÂN",
      settings: "Cài đặt",
      logout: "Đăng xuất",
      createCourse: "Tạo khoá học mới",
      coursesCount: "Khóa học",
      studentsCount: "Người học",
    },
    lesson: {
      markComplete: "Đánh dấu hoàn thành",
      completed: "Đã hoàn thành",
      courseProgress: "Tiến độ khóa học",
      downloadCert: "Tải chứng chỉ (SVG)",
      noContent: "Bài học này chưa có nội dung văn bản.",
      passingNote: "Bạn cần ít nhất",
      passingSuffix: "% điểm để vượt qua.",
      maxScore: "Điểm tối đa",
      duration: "Thời gian",
      minutes: "phút",
      points: "điểm",
      start: "Bắt đầu",
      retry: "Thử lại",
      startPractice: "Bắt đầu làm bài",
      viewRetry: "Xem / Làm lại",
      practicePromptTitle: "Đề bài thực hành",
      hint: "Gợi ý",
    },
  },
  en: {
    nav: {
      explore: "Explore",
      login: "Sign In",
      startFree: "Start Free",
      promoHot: "Hot",
      promoText: "Limited offer up to",
      endsIn: "ENDS IN",
    },
    hero: {
      titleLine1: "Master",
      titleLine2: "AI Technology",
      subtitleLine1: "We don't just teach code.",
      subtitleLine2: "We build the future.",
      check1: "Learn from fundamentals to mastery",
      check2: "Build real-world AI projects",
      check3: "Self-paced interactive learning",
      cta: "Start Learning Free",
      statText: "Learners feel more confident building and applying AI.",
    },
    courseIntro: {
      titlePrefix: "Courses Designed For ",
      titleAccent: "Your AI Journey.",
      subtitle:
        "From your very first Python script to production LLM apps and AI agents, explore structured courses to level up step by step.",
    },
    footer: {
      description:
        "AI Study Hub is a modern bilingual learning platform offering flexible, hands-on AI & programming education for learners of all ages.",
      accountHeading: "Account",
      explore: "Explore",
      cart: "Cart",
      wishlist: "Wishlist",
      brandHeading: "AI Study Hub",
      about: "About Us",
      contact: "Contact",
      instructors: "Instructors",
      faq: "FAQs",
      location: "Hanoi, Vietnam",
      copyright: "©2026 AI Study Hub.",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
    },
    home: {
      whyLabel: "WHY CHOOSE US?",
      whyTitle: "Make Learning AI Accessible",
      whySubtitle:
        "AI Study Hub gives you a structured path into AI and programming—focusing on fundamentals, hands-on labs, and real-world applications.",
      whyCards: [
        {
          title: "Clear learning roadmaps",
          description:
            "Every course is organized by difficulty so you always know where to start and what to master next.",
          icon: "/icons/home/routing.svg",
          number: "01",
        },
        {
          title: "Hands-on practical labs",
          description:
            "Go beyond theory with interactive quizzes, a browser-based Python Playground, and real AI mini-projects.",
          icon: "/icons/home/code-circle.svg",
          number: "02",
        },
        {
          title: "Focused on modern AI",
          description:
            "Explore Python, Machine Learning, Deep Learning, Computer Vision, Generative AI, Prompt Engineering, and AI Agents.",
          icon: "/icons/home/data.svg",
          number: "03",
        },
        {
          title: "Flexible self-paced study",
          description:
            "Learn on your own schedule in Vietnamese, English, or side-by-side bilingual mode.",
          icon: "/icons/home/clock.svg",
          number: "04",
        },
      ],
      howLabel: "HOW IT WORKS",
      howTitle1: "Your AI Learning Journey",
      howTitle2: "In 4 Simple Steps",
      howSubtitle:
        "Whether you are just starting out or already coding, AI Study Hub guides your progress toward your goals.",
      steps: [
        {
          number: "01",
          numberColor: "text-[rgba(3,169,244,0.24)]",
          title: "Explore courses",
          description:
            "Search and filter courses by language, topic, and skill level to match your goals.",
        },
        {
          number: "02",
          numberColor: "text-[rgba(244,67,54,0.24)]",
          title: "Start learning",
          description:
            "Dive into cleanly structured modules with bilingual lessons, visual diagrams, and clear takeaways.",
        },
        {
          number: "03",
          numberColor: "text-[rgba(76,175,80,0.24)]",
          title: "Practice by doing",
          description:
            "Reinforce your skills with auto-graded quizzes, coding labs, and grounded AI Tutor Q&A.",
        },
        {
          number: "04",
          numberColor: "text-[rgba(255,152,0,0.24)]",
          title: "Track & certify",
          description:
            "Monitor lesson completion and earn verifiable digital certificates at 100% completion.",
        },
      ],
      audienceLabel: "WHO IT'S FOR",
      audienceTitle1: "Who Is AI Study Hub",
      audienceTitle2: "Built For?",
      audiences: [
        {
          title: "CS & STEM students",
          description:
            "Strengthen programming foundations, explore AI concepts, and build impressive coursework projects.",
        },
        {
          title: "Complete beginners",
          description:
            "Enter artificial intelligence with clear explanations, zero jargon overload, and guided paths.",
        },
        {
          title: "Software developers",
          description:
            "Expand into Machine Learning, LLM APIs, RAG, and agentic workflows integrated into web apps.",
        },
        {
          title: "Career switchers",
          description:
            "Build practical, portfolio-ready AI skills step by step in both English and Vietnamese.",
        },
      ],
      feedbackTitleAccent: "What Our Learners ",
      feedbackTitleRest: "Say",
      feedbackSubtitle: "Hear real feedback from students learning with AI Study Hub",
      reviews: [
        {
          name: "Minh Anh (Age 10)",
          handle: "@minhanh",
          image: "/images/home/figma/avatar-1.png",
          content:
            "I love AI Study Hub! The Python & AI lessons are super easy to follow, and I can run code right inside my browser.",
        },
        {
          name: "Khoi Nguyen (Age 12)",
          handle: "@khoinguyen",
          image: "/images/home/figma/avatar-2.png",
          content:
            "Whenever I get stuck, the AI Study Tutor points me straight to the right lesson. The hands-on projects are my favorite part!",
        },
        {
          name: "Duc Kien (Age 14)",
          handle: "@duckien",
          image: "/images/home/figma/avatar-3.png",
          content:
            "The side-by-side Vietnamese & English track makes it so much easier to read global AI docs while learning to code.",
        },
        {
          name: "Thanh Mai (Age 11)",
          handle: "@thanhmai",
          image: "/images/home/figma/avatar-4.png",
          content:
            "Visual diagrams and instant-feedback quizzes make every lesson engaging and fun!",
        },
        {
          name: "Quang Huy (Age 13)",
          handle: "@quanghuy",
          image: "/images/home/figma/avatar-5.png",
          content:
            "Awesome structured courses—I completed my first ML project and downloaded my verifiable certificate right away.",
        },
      ],
      newsletterTitle: "Subscribe to our newsletter",
      newsletterSubtitle: "Get exclusive offers & new AI course updates every week!",
      newsletterPlaceholder: "Enter your email address",
      newsletterCta: "Subscribe",
    },
    about: {
      visionLabel: "Our Vision",
      visionTitle:
        "We envision a world where anyone, anywhere has the power to transform their life through learning.",
      visionCta: "Learn more about us",
      understandLabel: "About Us",
      understandTitle: "Discover the AI Study Hub learning platform",
      understandBody:
        'AI Study Hub is a modern online learning platform delivering a flexible, practical education experience for learners of all ages. Guided by "learn anytime, anywhere," AI Study Hub stands out with:',
      foundations: [
        {
          title: "Flexible classrooms",
          description:
            "Courses are structured for diverse schedules and skill levels, letting learners choose their own pace and study routine.",
        },
        {
          title: "Learn from anywhere",
          description:
            "With any internet-connected device, access our bilingual AI curriculum anytime without interrupting your progress.",
        },
        {
          title: "Experienced educators",
          description:
            "Crafted by engineers and educators with deep practical experience to deliver clear, inspiring, hands-on lessons.",
        },
      ],
      startNowCta: "Start learning today",
      howWeWorkLabel: "How We Work",
      howWeWorkTitle: "Build your career and elevate your future",
      howWeWorkBody:
        "At AI Study Hub, we combine modern web technology, interactive pedagogy, and bilingual content to deliver a personalized, effective AI learning experience for every student.",
    },
    faq: {
      home: "Home",
      title: "FAQs",
      heading: "Frequently Asked Questions",
      items: [
        {
          question: "What is AI Study Hub?",
          answer:
            "AI Study Hub is a bilingual Vietnamese–English online learning platform specializing in AI, Python, Machine Learning, and LLM Engineering with interactive browser-based labs.",
        },
        {
          question: "What ages and skill levels are the courses for?",
          answer:
            "Courses span three levels—Beginner, Intermediate, and Advanced—designed for curious beginners, students, and developers mastering AI.",
        },
        {
          question: "How do I learn on the platform?",
          answer:
            "You learn online via bilingual VI + EN lessons, visual diagrams, auto-graded quizzes, an in-browser Python Playground (Pyodide), and hands-on practice exercises.",
        },
        {
          question: "Do I get lifetime access after enrolling?",
          answer:
            "Yes! Once enrolled in a course, you keep permanent access to all its modules, quizzes, and future curriculum updates.",
        },
        {
          question: "Are there free courses to try first?",
          answer:
            "Yes! AI Study Hub offers 4 free flagship courses (in both bilingual Vietnamese and full English) so you can explore before upgrading.",
        },
        {
          question: "Do I receive a certificate upon completion?",
          answer:
            "Yes! Completing 100% of lessons in a course unlocks a downloadable digital certificate with a public verification code at ai-hub.ap.vn/verify/<code>.",
        },
        {
          question: "How does the Vietnamese–English toggle work?",
          answer:
            "Switch the entire site UI with the VI / EN toggle in the navbar. Inside any bilingual lesson, choose Bilingual (VI + EN), Vietnamese only, or English only.",
        },
        {
          question: "How long does each course take?",
          answer:
            "Courses are organized into 3 focused modules with concise articles, quizzes, and practice tasks—most learners complete a course in a few days to a couple of weeks.",
        },
        {
          question: "How can I get help when I am stuck?",
          answer:
            "Click the floating AI Tutor button on any lesson page for grounded answers cited from the curriculum, or email us at contact@ai-hub.ap.vn.",
        },
        {
          question: "What topics are covered?",
          answer:
            "AI Fundamentals, Logic & Reasoning, Robotics, Python Programming, Data Analysis, Machine Learning, Generative AI, Prompt Engineering, AI Agents, and Next.js + LLM Web Apps.",
        },
      ],
    },
    contact: {
      visionLabel: "Our Vision",
      visionTitle:
        "We envision a world where anyone, anywhere has the power to transform their life through learning.",
      addressTitle: "Location",
      formBadge: "Education for everyone",
      formTitle: "Get in touch to claim a free starter course",
      namePlaceholder: "Full name",
      emailPlaceholder: "Email",
      topicPlaceholder: "Topic",
      messagePlaceholder: "Message",
      submitBtn: "Send message",
      sentToast:
        "Message received! You can also email us directly at contact@ai-hub.ap.vn.",
    },
    instructors: {
      home: "Home",
      title: "Instructors",
      subtitle: "Our Educators",
      heading: "Dedicated Teaching Team",
    },
    legal: {
      home: "Home",
      privacyTitle: "Privacy Policy",
      privacyItems: [
        {
          title: "1. Information We Collect",
          paragraphs: [
            "We may collect:",
            "• Account details provided by learners or guardians: name, email, phone number, and payment references.",
            "• Learning progress, completed lessons, and quiz attempt records.",
          ],
        },
        {
          title: "2. How We Use Information",
          paragraphs: [
            "• To deliver, personalize, and manage your enrolled courses.",
            "• To support learners and issue verifiable completion certificates.",
            "• To improve curriculum quality and platform reliability.",
          ],
        },
        {
          title: "3. Security Measures",
          paragraphs: [
            "• AI Study Hub protects accounts with hashed passwords, rotating HttpOnly session cookies, role-based access control (RBAC), and security headers.",
            "• Access to personal records is strictly limited to authorized personnel.",
          ],
        },
        {
          title: "4. Third-Party Sharing",
          paragraphs: [
            "We do not sell or share personal data with third parties except:",
            "• With explicit consent from the learner or legal guardian.",
            "• To process payments or comply with applicable law.",
          ],
        },
        {
          title: "5. Your Rights",
          paragraphs: [
            "• You may access, update, or request deletion of your personal data.",
            "• You may withdraw consent at any time by contacting contact@ai-hub.ap.vn.",
          ],
        },
        {
          title: "6. Cookies & Local Preferences",
          paragraphs: [
            "We use secure cookies for authentication and local storage for your VI/EN language preference. You can control cookies via your browser settings.",
          ],
        },
      ],
      termsTitle: "Terms & Conditions",
      termsItems: [
        {
          title: "1. Introduction",
          paragraphs: [
            "Welcome to AI Study Hub! By accessing and using https://ai-hub.ap.vn, you agree to the terms and conditions below.",
          ],
        },
        {
          title: "2. Eligibility",
          paragraphs: [
            "Our platform provides bilingual AI and programming courses for students, developers, and beginners. Learners under 16 should enroll with a parent or legal guardian's consent.",
          ],
        },
        {
          title: "3. User Accounts",
          paragraphs: [
            "• You agree to provide accurate account information and keep your credentials secure.",
            "• AI Study Hub may suspend accounts involved in abuse or violation of these terms.",
          ],
        },
        {
          title: "4. Payments & Refunds",
          paragraphs: [
            "All payments are processed through the supported methods listed on the website (including VietQR bank transfer).",
            "For billing or refund inquiries, please contact contact@ai-hub.ap.vn.",
          ],
        },
        {
          title: "5. Course Content & Copyright",
          paragraphs: [
            "• All course materials remain the intellectual property of AI Study Hub.",
            "• Unauthorized copying, redistribution, or commercial resale is prohibited.",
          ],
        },
        {
          title: "6. Prohibited Conduct",
          paragraphs: [
            "• Using the platform for unlawful purposes.",
            "• Disrupting, attacking, or attempting unauthorized access to platform systems.",
          ],
        },
        {
          title: "7. Limitation of Liability",
          paragraphs: [
            "AI Study Hub is not liable for interruptions caused by internet connections, hardware, or third-party software outside our control.",
          ],
        },
        {
          title: "8. Updates to Terms",
          paragraphs: [
            "We may update these terms periodically; updates will be published directly on this page.",
          ],
        },
      ],
    },
    courseSidebar: {
      learners: "learners",
      free: "Free",
      startLearning: "Start Learning",
      addToCart: "Add to Cart",
      buyNow: "Buy Now",
      moneyBack: "30-day money-back guarantee",
    },
    authExtra: {
      registerTitle: "Create Account",
      hasAccount: "Already have an account?",
      registerNamePlaceholder: "Full name",
      registerSubmit: "Create Account",
      registering: "Creating account...",
      agreePrefix: "By signing up, I agree to the",
      and: "and",
      termsLink: "Terms of Service",
      privacyLink: "Privacy Policy",
      forgotTitle: "Forgot Password",
      forgotSubtitle:
        "Enter the email address associated with your account and we will send you a password reset link.",
      forgotSubmit: "Send Reset Link",
      backToLogin: "Back to Sign In",
    },
    catalog: {
      title: "All Courses",
      coursesBadge: "Courses",
      homeBreadcrumb: "Home",
      exploreBreadcrumb: "Explore courses",
      featuredTitle: "Courses to get you started",
      featuredSubtitle:
        "Explore hands-on AI & programming courses crafted for real-world mastery.",
      resultsFound: "results found",
      searchPlaceholder: "Search courses...",
      filterLabel: "Filter",
      sortLabel: "Sort",
      all: "All",
      free: "Free",
      paid: "Paid",
      loading: "Loading courses...",
      emptyTitle: "No courses found",
      emptySubtitle: "Try adjusting your search query or filters",
      prev: "Previous",
      next: "Next",
      lessons: "Lessons",
      students: "Learners",
      instructorPrefix: "Instructor",
      freeBadge: "Free",
      langAll: "All Languages",
      langBilingual: "Bilingual (VI + EN)",
      langEn: "English (EN)",
    },
    courseDetail: {
      tabOverview: "Overview",
      tabContent: "Curriculum",
      tabDetails: "Details",
      tabInstructor: "Instructor",
      tabReviews: "Reviews",
      whatYouLearn: "What you will learn",
      curriculum: "Course curriculum",
      chapters: "modules",
      lessonsCount: "lessons",
      expandAll: "Expand all",
      collapseAll: "Collapse all",
      requirements: "Prerequisites",
      description: "Detailed course description",
      outcomes: "Learning outcomes",
      faq: "Frequently asked questions",
    },
    auth: {
      signInTitle: "Sign In",
      noAccount: "Don't have an account yet?",
      signUp: "Sign Up",
      tabPassword: "Password",
      tabOtp: "Email OTP",
      passwordPlaceholder: "Password",
      forgotPassword: "Forgot password?",
      submitLogin: "Sign In",
      sendOtp: "Send 6-digit code",
      verifyOtp: "Verify & Sign In",
      otpPlaceholder: "Enter 6-digit code from email",
      orContinueWith: "Or continue with",
      googleBtn: "Continue with Google",
      githubBtn: "Continue with GitHub",
      demoBtn: "Try Demo Student (1-Click)",
    },
    dashboard: {
      welcome: "WELCOME",
      overview: "Overview",
      profile: "Profile",
      enrolledCourses: "Enrolled Courses",
      favorites: "Wishlist",
      reviews: "Reviews",
      testScores: "Quiz Scores",
      purchaseHistory: "Order History",
      instructorSection: "INSTRUCTOR",
      myCourses: "My Courses",
      categories: "Categories",
      notifications: "Notifications",
      quizzes: "Quizzes",
      exercises: "Assignments",
      paymentApprove: "Payment Approvals",
      personalSection: "ACCOUNT",
      settings: "Settings",
      logout: "Sign Out",
      createCourse: "Create New Course",
      coursesCount: "Courses",
      studentsCount: "Learners",
    },
    lesson: {
      markComplete: "Mark as Complete",
      completed: "Completed",
      courseProgress: "Course Progress",
      downloadCert: "Download Certificate (SVG)",
      noContent: "This lesson has no written content yet.",
      passingNote: "You need at least",
      passingSuffix: "% to pass.",
      maxScore: "Max Score",
      duration: "Duration",
      minutes: "min",
      points: "pts",
      start: "Start",
      retry: "Retry",
      startPractice: "Start Exercise",
      viewRetry: "View / Retry",
      practicePromptTitle: "Exercise Instructions",
      hint: "Hint",
    },
  },
} as const;

export function useT() {
  const locale = useLanguageStore((s) => s.locale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const effectiveLocale: UILocale = mounted ? locale : "vi";
  return {
    t: translations[effectiveLocale],
    locale: effectiveLocale,
    mounted,
  };
}
